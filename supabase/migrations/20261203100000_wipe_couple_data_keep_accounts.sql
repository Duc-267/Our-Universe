-- One-time wipe for real-user testing: remove every couple and all derived rows,
-- keep Supabase Auth accounts and public.profiles (display name, avatar, animal).
-- Photos in storage.objects for bucket universe-media are not deleted here; empty that
-- bucket in the Supabase Dashboard (Storage) after running this migration.

create or replace function private.wipe_couple_data_keep_accounts()
returns table (
  couples_removed bigint,
  profiles_kept bigint,
  auth_users_kept bigint
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_couples bigint;
  v_profiles bigint;
  v_users bigint;
begin
  select pg_catalog.count(*) into v_couples from public.couples;

  truncate table public.couples restart identity cascade;

  select pg_catalog.count(*) into v_profiles from public.profiles;
  select pg_catalog.count(*) into v_users from auth.users;

  couples_removed := v_couples;
  profiles_kept := v_profiles;
  auth_users_kept := v_users;
  return next;
end;
$$;

revoke all on function private.wipe_couple_data_keep_accounts() from public, anon, authenticated;

select couples_removed, profiles_kept, auth_users_kept
from private.wipe_couple_data_keep_accounts();