alter table public.profiles add column personal_timezone text;

create function private.set_personal_timezone(p_timezone text)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from pg_catalog.pg_timezone_names
    where name = p_timezone and name !~ '^(posix|right)/'
  ) then
    raise exception 'invalid_personal_timezone';
  end if;
  update public.profiles set personal_timezone = p_timezone where id = auth.uid();
end;
$$;

create function public.set_personal_timezone(p_timezone text)
returns void language sql security invoker set search_path = ''
as $$ select private.set_personal_timezone(p_timezone); $$;

-- Update only mood-related fields, preserving notes and media even on concurrent writes.
create function private.save_quick_mood(p_mood text)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_couple_id uuid;
  v_today date;
  v_id uuid;
begin
  if p_mood is null or p_mood = 'need_space' then
    raise exception 'invalid_checkin';
  end if;

  select m.couple_id, (now() at time zone s.timezone)::date into v_couple_id, v_today
  from public.couple_members m
  join public.couple_settings s on s.couple_id = m.couple_id
  where m.user_id = v_user_id;
  if not found then
    raise exception 'not_couple_member';
  end if;

  -- The existing table constraint validates all other mood values.
  insert into public.daily_checkins (couple_id, author_user_id, local_date, mood)
  values (v_couple_id, v_user_id, v_today, p_mood)
  on conflict (author_user_id, local_date) do update
    set mood = excluded.mood, space_until = null, updated_at = now()
  returning id into v_id;

  update public.checkin_cares set deliver_at = now()
  where checkin_id = v_id and kind = 'space' and deliver_at > now();

  insert into public.relationship_events (
    couple_id, event_type, source_entity_id, actor_user_id, event_date, metadata
  ) values (v_couple_id, 'CHECKIN_CREATED', v_id, v_user_id, v_today, jsonb_build_object('mood', p_mood))
  on conflict (event_type, source_entity_id) do update
    set metadata = excluded.metadata, event_date = excluded.event_date;

  return v_id;
end;
$$;

create function public.save_quick_mood(p_mood text)
returns uuid language sql security invoker set search_path = ''
as $$ select private.save_quick_mood(p_mood); $$;

revoke execute on function private.set_personal_timezone(text), public.set_personal_timezone(text),
  private.save_quick_mood(text), public.save_quick_mood(text) from public, anon, authenticated;
grant execute on function private.set_personal_timezone(text), public.set_personal_timezone(text),
  private.save_quick_mood(text), public.save_quick_mood(text) to authenticated;
