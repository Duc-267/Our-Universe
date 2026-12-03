begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
select test.reject_sql('select public.set_personal_timezone(''Not/AZone'')');
select test.reject_sql('update public.profiles set personal_timezone = ''UTC''');
select public.set_personal_timezone('Pacific/Auckland');
select public.save_checkin('need_space', 'Keep this', now() + interval '2 hours') as checkin \gset
select test.reject_sql('select public.save_quick_mood(''need_space'')');
select test.reject_sql('select public.save_quick_mood(''not_a_mood'')');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
select test.assert_true(
  (select personal_timezone = 'Pacific/Auckland' from public.profiles where id = '00000000-0000-0000-0000-000000000001'),
  'partner can read the saved zone');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000003', true);
select test.assert_true(
  not exists (select 1 from public.profiles where id = '00000000-0000-0000-0000-000000000001'),
  'another couple cannot read the zone');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
select test.assert_true(public.save_quick_mood('calm') = :'checkin'::uuid, 'quick mood updates the existing check-in');
select test.assert_true(
  (select c.note = 'Keep this' and c.space_until is null and c.mood = 'calm'
      and c.local_date = (now() at time zone s.timezone)::date
    from public.daily_checkins c join public.couple_settings s using (couple_id) where c.id = :'checkin'),
  'quick mood preserves notes, clears the space, and stays on the shared day');
rollback;
