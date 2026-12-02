-- Phase 5 care boxes: the other partner can answer a sad, tired, stressed, miss-you, or
-- need-space check-in with a message or a photo. A message left for someone who asked for
-- space stays hidden from them until the space is over; row security enforces that.

alter table public.daily_checkins
  add column space_until timestamptz,
  add constraint daily_checkins_space_until_mood check (space_until is null or mood = 'need_space');

create table public.checkin_cares (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  checkin_id uuid not null references public.daily_checkins(id) on delete cascade,
  kind text not null check (kind in ('comfort', 'photo', 'space')),
  sender_user_id uuid not null references auth.users(id),
  recipient_user_id uuid not null references auth.users(id),
  body text check (body is null or char_length(body) between 1 and 280),
  image_full_path text unique,
  image_thumb_path text unique,
  image_width integer,
  image_height integer,
  deliver_at timestamptz not null default now(),
  seen_at timestamptz,
  reply_body text check (reply_body is null or char_length(reply_body) between 1 and 280),
  replied_at timestamptz,
  reply_seen_at timestamptz,
  created_at timestamptz not null default now(),
  unique (checkin_id, kind),
  check (sender_user_id <> recipient_user_id),
  check (kind = 'photo' or body is not null),
  check ((kind = 'photo') = (image_full_path is not null)),
  check (
    (image_full_path is null) = (image_thumb_path is null)
    and (image_full_path is null) = (image_width is null)
    and (image_full_path is null) = (image_height is null)
    and (image_width is null or image_width between 1 and 1600)
    and (image_height is null or image_height between 1 and 1600)
  ),
  check ((reply_body is null) = (replied_at is null))
);

create index checkin_cares_recipient_idx on public.checkin_cares (recipient_user_id, deliver_at);
create index checkin_cares_sender_idx on public.checkin_cares (sender_user_id, created_at desc);

alter table public.checkin_cares enable row level security;
revoke all on public.checkin_cares from anon, authenticated;
grant select on public.checkin_cares to authenticated;

-- The sender reads what they sent. The recipient reads only what has been delivered, so a
-- message that waits for the end of someone's space does not exist for them until then.
create policy "sender or delivered recipient reads care" on public.checkin_cares
  for select to authenticated
  using (
    private.is_couple_member(couple_id)
    and (
      sender_user_id = (select auth.uid())
      or (recipient_user_id = (select auth.uid()) and deliver_at <= now())
    )
  );

-- save_checkin gains an end time for "need space".
drop function public.save_checkin(text, text);
drop function private.save_checkin(text, text);

create function private.save_checkin(p_mood text, p_note text, p_space_until timestamptz default null)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_couple_id uuid;
  v_timezone text;
  v_today date;
  v_note text;
  v_space timestamptz := null;
  v_id uuid;
begin
  if v_user_id is null then
    raise exception 'not_couple_member';
  end if;
  select couple_id into v_couple_id
  from public.couple_members
  where user_id = v_user_id;
  if not found or not private.is_couple_member(v_couple_id) then
    raise exception 'not_couple_member';
  end if;

  select timezone into v_timezone
  from public.couple_settings
  where couple_id = v_couple_id;
  v_today := (now() at time zone v_timezone)::date;
  v_note := nullif(pg_catalog.btrim(coalesce(p_note, '')), '');

  if p_mood is null
    or p_mood not in (
      'happy', 'calm', 'tired', 'stressed', 'sad', 'excited', 'need_space', 'miss_you',
      'angry', 'sulky', 'playful', 'cozy', 'thankful'
    )
    or char_length(coalesce(v_note, '')) > 280 then
    raise exception 'invalid_checkin';
  end if;

  if p_mood = 'need_space' then
    if p_space_until is null
      or p_space_until <= now() + interval '1 minute'
      or p_space_until > now() + interval '24 hours' then
      raise exception 'invalid_checkin';
    end if;
    v_space := p_space_until;
  end if;

  insert into public.daily_checkins (couple_id, author_user_id, local_date, mood, note, space_until)
  values (v_couple_id, v_user_id, v_today, p_mood, v_note, v_space)
  on conflict (author_user_id, local_date) do update
    set mood = excluded.mood,
        note = excluded.note,
        space_until = excluded.space_until,
        updated_at = now()
  returning id into v_id;

  -- A waiting message follows the space window: a new end time moves it, and leaving
  -- "need space" delivers it at once.
  update public.checkin_cares
  set deliver_at = case when p_mood = 'need_space' then v_space else now() end
  where checkin_id = v_id and kind = 'space' and deliver_at > now();

  insert into public.relationship_events (
    couple_id, event_type, source_entity_id, actor_user_id, event_date, metadata
  )
  values (
    v_couple_id, 'CHECKIN_CREATED', v_id, v_user_id, v_today,
    jsonb_build_object('mood', p_mood)
  )
  on conflict (event_type, source_entity_id) do update
    set metadata = excluded.metadata,
        event_date = excluded.event_date;

  return v_id;
end;
$$;

create function public.save_checkin(p_mood text, p_note text, p_space_until timestamptz default null)
returns uuid
language sql security invoker
set search_path = ''
as $$ select private.save_checkin(p_mood, p_note, p_space_until); $$;

revoke execute on function private.save_checkin(text, text, timestamptz) from public, anon, authenticated;
grant execute on function private.save_checkin(text, text, timestamptz) to authenticated;
revoke execute on function public.save_checkin(text, text, timestamptz) from public, anon;
grant execute on function public.save_checkin(text, text, timestamptz) to authenticated;

-- The other member answers today's check-in. The kind follows the mood.
create function private.send_care(
  p_checkin_id uuid,
  p_body text,
  p_extension text default null,
  p_width integer default null,
  p_height integer default null
)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_row public.daily_checkins%rowtype;
  v_timezone text;
  v_kind text;
  v_body text := nullif(pg_catalog.btrim(coalesce(p_body, '')), '');
  v_base text;
  v_deliver timestamptz := now();
  v_id uuid;
begin
  if v_user_id is null then
    raise exception 'not_couple_member';
  end if;
  select * into v_row from public.daily_checkins where id = p_checkin_id;
  if not found or not private.is_couple_member(v_row.couple_id) or v_row.author_user_id = v_user_id then
    raise exception 'care_not_available';
  end if;
  select timezone into v_timezone from public.couple_settings where couple_id = v_row.couple_id;
  if v_row.local_date <> (now() at time zone v_timezone)::date then
    raise exception 'care_not_available';
  end if;

  v_kind := case
    when v_row.mood in ('sad', 'tired', 'stressed') then 'comfort'
    when v_row.mood = 'miss_you' then 'photo'
    when v_row.mood = 'need_space' then 'space'
    else null
  end;
  if v_kind is null then
    raise exception 'care_not_available';
  end if;
  if char_length(coalesce(v_body, '')) > 280 then
    raise exception 'invalid_care';
  end if;

  if v_kind = 'photo' then
    if coalesce(p_extension, '') not in ('webp', 'jpg')
      or coalesce(p_width, 0) not between 1 and 1600
      or coalesce(p_height, 0) not between 1 and 1600 then
      raise exception 'invalid_photo';
    end if;
    v_base := v_row.couple_id::text || '/care/' || p_checkin_id::text || '/';
    if not private.uploaded_pair_exists(v_base, p_extension, v_user_id) then
      raise exception 'photo_files_missing';
    end if;
  else
    if v_body is null or p_extension is not null then
      raise exception 'invalid_care';
    end if;
    if v_kind = 'space' and v_row.space_until is not null and v_row.space_until > now() then
      v_deliver := v_row.space_until;
    end if;
  end if;

  begin
    insert into public.checkin_cares (
      couple_id, checkin_id, kind, sender_user_id, recipient_user_id, body,
      image_full_path, image_thumb_path, image_width, image_height, deliver_at
    )
    values (
      v_row.couple_id, p_checkin_id, v_kind, v_user_id, v_row.author_user_id, v_body,
      case when v_kind = 'photo' then v_base || 'full.' || p_extension end,
      case when v_kind = 'photo' then v_base || 'thumb.' || p_extension end,
      case when v_kind = 'photo' then p_width end,
      case when v_kind = 'photo' then p_height end,
      v_deliver
    )
    returning id into v_id;
  exception when unique_violation then
    raise exception 'already_sent';
  end;
  return v_id;
end;
$$;

-- The recipient has seen a delivered message.
create function private.mark_care_seen(p_care_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.checkin_cares
  set seen_at = now()
  where id = p_care_id
    and recipient_user_id = auth.uid()
    and deliver_at <= now()
    and seen_at is null;
end;
$$;

-- One reply per message, from the recipient, after delivery.
create function private.reply_care(p_care_id uuid, p_body text)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_body text := nullif(pg_catalog.btrim(coalesce(p_body, '')), '');
  v_updated integer;
begin
  if v_body is null or char_length(v_body) > 280 then
    raise exception 'invalid_care';
  end if;
  update public.checkin_cares
  set reply_body = v_body,
      replied_at = now(),
      seen_at = coalesce(seen_at, now())
  where id = p_care_id
    and recipient_user_id = auth.uid()
    and deliver_at <= now()
    and reply_body is null;
  get diagnostics v_updated = row_count;
  if v_updated <> 1 then
    raise exception 'reply_not_available';
  end if;
end;
$$;

-- The sender has seen the reply.
create function private.mark_reply_seen(p_care_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.checkin_cares
  set reply_seen_at = now()
  where id = p_care_id
    and sender_user_id = auth.uid()
    and replied_at is not null
    and reply_seen_at is null;
end;
$$;

create function public.send_care(
  p_checkin_id uuid, p_body text, p_extension text default null,
  p_width integer default null, p_height integer default null
)
returns uuid language sql security invoker set search_path = ''
as $$ select private.send_care(p_checkin_id, p_body, p_extension, p_width, p_height); $$;

create function public.mark_care_seen(p_care_id uuid)
returns void language sql security invoker set search_path = ''
as $$ select private.mark_care_seen(p_care_id); $$;

create function public.reply_care(p_care_id uuid, p_body text)
returns void language sql security invoker set search_path = ''
as $$ select private.reply_care(p_care_id, p_body); $$;

create function public.mark_reply_seen(p_care_id uuid)
returns void language sql security invoker set search_path = ''
as $$ select private.mark_reply_seen(p_care_id); $$;

revoke execute on function
  private.send_care(uuid, text, text, integer, integer),
  private.mark_care_seen(uuid),
  private.reply_care(uuid, text),
  private.mark_reply_seen(uuid)
  from public, anon, authenticated;
grant execute on function
  private.send_care(uuid, text, text, integer, integer),
  private.mark_care_seen(uuid),
  private.reply_care(uuid, text),
  private.mark_reply_seen(uuid)
  to authenticated;

revoke execute on function
  public.send_care(uuid, text, text, integer, integer),
  public.mark_care_seen(uuid),
  public.reply_care(uuid, text),
  public.mark_reply_seen(uuid)
  from public, anon;
grant execute on function
  public.send_care(uuid, text, text, integer, integer),
  public.mark_care_seen(uuid),
  public.reply_care(uuid, text),
  public.mark_reply_seen(uuid)
  to authenticated;

-- Photo paths: <couple>/care/<check-in>/{full,thumb}.<ext>. Only the other member may upload,
-- once, for a miss-you check-in of today. Only the two members read it, after delivery.
create or replace function private.can_write_media(p_name text)
returns boolean
language plpgsql stable security definer
set search_path = ''
as $$
declare
  v_uuid constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
  v_files constant text[] := array['full.webp', 'full.jpg', 'thumb.webp', 'thumb.jpg'];
  v_parts text[] := pg_catalog.string_to_array(coalesce(p_name, ''), '/');
  v_length integer := coalesce(pg_catalog.array_length(v_parts, 1), 0);
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null or v_length < 4
    or coalesce(v_parts[1], '') !~ v_uuid or coalesce(v_parts[3], '') !~ v_uuid
    or not (v_parts[v_length] = any (v_files)) then
    return false;
  end if;
  if not private.is_couple_member(v_parts[1]::uuid) then
    return false;
  end if;
  if v_length = 5 and v_parts[2] = 'memories' and coalesce(v_parts[4], '') ~ v_uuid then
    return exists (
      select 1 from public.memories m
      where m.id = v_parts[3]::uuid and m.couple_id = v_parts[1]::uuid
        and m.author_user_id = v_user_id
    ) and not exists (
      select 1 from public.memory_photos p where p.id = v_parts[4]::uuid
    );
  end if;
  if v_length = 4 and v_parts[2] = 'capsules' then
    return exists (
      select 1 from public.capsules c
      join public.capsule_contents cc on cc.capsule_id = c.id
      where c.id = v_parts[3]::uuid and c.couple_id = v_parts[1]::uuid
        and c.creator_user_id = v_user_id and c.opened_at is null
        and cc.image_full_path is null
    );
  end if;
  if v_length = 4 and v_parts[2] = 'checkins' then
    return exists (
      select 1 from public.daily_checkins c
      join public.couple_settings s on s.couple_id = c.couple_id
      where c.id = v_parts[3]::uuid and c.couple_id = v_parts[1]::uuid
        and c.author_user_id = v_user_id
        and c.local_date = (now() at time zone s.timezone)::date
    );
  end if;
  if v_length = 4 and v_parts[2] = 'care' then
    return exists (
      select 1 from public.daily_checkins c
      join public.couple_settings s on s.couple_id = c.couple_id
      where c.id = v_parts[3]::uuid and c.couple_id = v_parts[1]::uuid
        and c.author_user_id <> v_user_id
        and c.mood = 'miss_you'
        and c.local_date = (now() at time zone s.timezone)::date
    ) and not exists (
      select 1 from public.checkin_cares k
      where k.checkin_id = v_parts[3]::uuid and k.kind = 'photo'
    );
  end if;
  if v_length = 5 and v_parts[2] = 'moments' and v_parts[4] = v_user_id::text then
    return exists (
      select 1 from public.same_moments m
      where m.id = v_parts[3]::uuid and m.couple_id = v_parts[1]::uuid
        and m.status = 'open' and m.window_ends_at > now()
    ) and not exists (
      select 1 from public.same_moment_submissions s
      where s.same_moment_id = v_parts[3]::uuid and s.author_user_id = v_user_id
    );
  end if;
  if v_length = 5 and v_parts[2] = 'quests' and v_parts[4] = v_user_id::text then
    return exists (
      select 1 from public.quests q
      where q.id = v_parts[3]::uuid and q.couple_id = v_parts[1]::uuid
        and q.status = 'open' and q.expires_at > now()
        and q.response_type in ('photo', 'photo_text')
    ) and not exists (
      select 1 from public.quest_submissions s
      where s.quest_id = v_parts[3]::uuid and s.author_user_id = v_user_id
    );
  end if;
  return false;
end;
$$;

create or replace function private.can_read_media(p_name text)
returns boolean
language plpgsql stable security definer
set search_path = ''
as $$
declare
  v_uuid constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
  v_parts text[] := pg_catalog.string_to_array(coalesce(p_name, ''), '/');
  v_length integer := coalesce(pg_catalog.array_length(v_parts, 1), 0);
begin
  if v_length < 4 or coalesce(v_parts[1], '') !~ v_uuid or coalesce(v_parts[3], '') !~ v_uuid then
    return false;
  end if;
  if not private.is_couple_member(v_parts[1]::uuid) then
    return false;
  end if;
  if v_length = 5 and v_parts[2] = 'memories' then
    return exists (
      select 1 from public.memories m
      where m.id = v_parts[3]::uuid and m.couple_id = v_parts[1]::uuid
    );
  end if;
  if v_length = 4 and v_parts[2] = 'capsules' then
    return exists (
      select 1 from public.capsules c
      where c.id = v_parts[3]::uuid and c.couple_id = v_parts[1]::uuid
        and (c.creator_user_id = (select auth.uid()) or c.opened_at is not null)
    );
  end if;
  if v_length = 4 and v_parts[2] = 'checkins' then
    return exists (
      select 1 from public.daily_checkins c
      where c.id = v_parts[3]::uuid and c.couple_id = v_parts[1]::uuid
    );
  end if;
  if v_length = 4 and v_parts[2] = 'care' then
    return exists (
      select 1 from public.checkin_cares k
      where k.checkin_id = v_parts[3]::uuid and k.couple_id = v_parts[1]::uuid
        and k.kind = 'photo'
        and (
          k.sender_user_id = (select auth.uid())
          or (k.recipient_user_id = (select auth.uid()) and k.deliver_at <= now())
        )
    );
  end if;
  if v_length = 5 and v_parts[2] = 'moments' and coalesce(v_parts[4], '') ~ v_uuid then
    return private.can_read_same_submission(v_parts[3]::uuid, v_parts[4]::uuid);
  end if;
  if v_length = 5 and v_parts[2] = 'quests' and coalesce(v_parts[4], '') ~ v_uuid then
    return exists (
      select 1 from public.quests q
      where q.id = v_parts[3]::uuid and q.couple_id = v_parts[1]::uuid
        and private.is_couple_member(q.couple_id)
    );
  end if;
  return false;
end;
$$;

do $$
begin
  if exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.checkin_cares;
    exception when duplicate_object then
      null;
    end;
  end if;
end $$;
