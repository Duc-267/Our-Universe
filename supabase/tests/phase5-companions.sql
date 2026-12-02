-- Phase 5 animal companions. Runs after phase2.sql.
-- Users 1 and 2 are the couple; user 3 is outside it.

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);

update public.profiles set animal = 'frog' where id = '00000000-0000-0000-0000-000000000001';
select test.assert_true(
  (select animal = 'frog' from public.profiles where id = '00000000-0000-0000-0000-000000000001'),
  'a member can choose their own animal');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', false);
select test.assert_true(
  (select animal = 'frog' from public.profiles where id = '00000000-0000-0000-0000-000000000001'),
  'the partner can read the animal');

update public.profiles set animal = 'duck' where id = '00000000-0000-0000-0000-000000000001';
select test.assert_true(
  (select animal = 'frog' from public.profiles where id = '00000000-0000-0000-0000-000000000001'),
  'a member cannot change the partner animal');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000003', false);
select test.assert_true(
  (select count(*) = 0 from public.profiles where id = '00000000-0000-0000-0000-000000000001'),
  'an outside user cannot read the animal');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
do $$
begin
  begin
    update public.profiles set animal = 'dragon' where id = '00000000-0000-0000-0000-000000000001';
    raise exception 'expected the animal check to reject dragon';
  exception when check_violation then
    null;
  end;
end $$;
update public.profiles set animal = null where id = '00000000-0000-0000-0000-000000000001';
select test.assert_true(
  (select animal is null from public.profiles where id = '00000000-0000-0000-0000-000000000001'),
  'the animal can be cleared back to the default');

select public.save_checkin('angry', null) as angry_id \gset
select public.save_checkin('sulky', null) as sulky_id \gset
select public.save_checkin('playful', null) as playful_id \gset
select public.save_checkin('cozy', null) as cozy_id \gset
select public.save_checkin('thankful', null) as thankful_id \gset
select test.assert_true(
  :'angry_id' = :'thankful_id',
  'the new moods update the same day check-in');
select test.assert_true(
  (select mood = 'thankful' from public.daily_checkins where id = :'thankful_id'),
  'a new mood is stored');

do $$
begin
  begin
    perform public.save_checkin('furious', null);
    raise exception 'expected an unknown mood to be rejected';
  exception when others then
    if sqlerrm = 'expected an unknown mood to be rejected' then
      raise;
    end if;
  end;
end $$;

reset role;
select test.assert_true(
  not has_column_privilege('authenticated', 'public.profiles', 'id', 'UPDATE'),
  'only display name, avatar, and animal are updatable on a profile');
select test.assert_true(
  has_column_privilege('authenticated', 'public.profiles', 'animal', 'UPDATE'),
  'the animal column is updatable by members');
