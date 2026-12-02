-- Phase 5 animal companions: each member picks an animal, and check-ins gain
-- five moods. The animal lives on the profile, which the existing profile
-- policies already limit to the owner and their partner.

alter table public.profiles
  add column animal text
  check (animal is null or animal in ('duck', 'frog'));

-- A member may change only their own animal; the row policy already limits
-- updates to the owner.
grant update (animal) on public.profiles to authenticated;

alter table public.daily_checkins
  drop constraint daily_checkins_mood_check;

alter table public.daily_checkins
  add constraint daily_checkins_mood_check
  check (mood in (
    'happy', 'calm', 'tired', 'stressed', 'sad', 'excited', 'need_space', 'miss_you',
    'angry', 'sulky', 'playful', 'cozy', 'thankful'
  ));

create or replace function private.save_checkin(p_mood text, p_note text)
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

  insert into public.daily_checkins (couple_id, author_user_id, local_date, mood, note)
  values (v_couple_id, v_user_id, v_today, p_mood, v_note)
  on conflict (author_user_id, local_date) do update
    set mood = excluded.mood,
        note = excluded.note,
        updated_at = now()
  returning id into v_id;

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
