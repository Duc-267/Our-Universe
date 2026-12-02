-- Phase 5 care boxes. Runs after phase1-media.sql (which defines test.reject_sql).
-- Users 1 and 2 are the couple; user 3 is outside it.

select couple_id as couple_a
from public.couple_members where user_id = '00000000-0000-0000-0000-000000000001' \gset

set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);

-- Comfort ---------------------------------------------------------------
select public.save_checkin('sad', null) as sad_id \gset
select test.reject_sql(format('select public.send_care(%L, ''I am talking to myself'')', :'sad_id'));

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', false);
select public.send_care(:'sad_id', 'I am here') as care_id \gset
select test.assert_true(
  (select count(*) = 1 from public.checkin_cares where id = :'care_id' and kind = 'comfort'),
  'the sender reads their own message');
select test.reject_sql(format('select public.send_care(%L, ''twice'')', :'sad_id'));
select test.reject_sql(format('select public.send_care(%L, '''')', :'sad_id'));
select test.reject_sql(format('select public.send_care(%L, %L)', :'sad_id', repeat('x', 281)));

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000003', false);
select test.assert_true(
  (select count(*) = 0 from public.checkin_cares),
  'an outside user reads no care messages');
select test.reject_sql(format('select public.send_care(%L, ''let me in'')', :'sad_id'));
select test.reject_sql(format('select public.reply_care(%L, ''hi'')', :'care_id'));

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
select test.assert_true(
  (select body = 'I am here' from public.checkin_cares where id = :'care_id'),
  'the recipient reads the delivered message');
select public.mark_care_seen(:'care_id');
select test.assert_true(
  (select seen_at is not null from public.checkin_cares where id = :'care_id'),
  'the recipient marks it seen');
select public.reply_care(:'care_id', 'Thank you');
select test.reject_sql(format('select public.reply_care(%L, ''again'')', :'care_id'));
select test.assert_true(
  (select reply_body = 'Thank you' and replied_at is not null from public.checkin_cares where id = :'care_id'),
  'one reply is stored');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', false);
select test.reject_sql(format('select public.reply_care(%L, ''I am the sender'')', :'care_id'));
select public.mark_reply_seen(:'care_id');
select test.assert_true(
  (select reply_seen_at is not null from public.checkin_cares where id = :'care_id'),
  'the sender marks the reply seen');

-- A mood without a care box accepts none.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
select public.save_checkin('happy', null) as happy_id \gset
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', false);
select test.reject_sql(format('select public.send_care(%L, ''no reason'')', :'happy_id'));

-- Need space: a message waits until the window ends ----------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
select test.reject_sql('select public.save_checkin(''need_space'', null)');
select test.reject_sql('select public.save_checkin(''need_space'', null, now() + interval ''30 seconds'')');
select test.reject_sql('select public.save_checkin(''need_space'', null, now() + interval ''25 hours'')');
select test.reject_sql('select public.save_checkin(''need_space'', null, now() - interval ''1 hour'')');
select public.save_checkin('need_space', null, now() + interval '2 hours') as space_id \gset
select test.assert_true(
  (select space_until > now() + interval '1 hour' from public.daily_checkins where id = :'space_id'),
  'the end time is stored');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', false);
select public.send_care(:'space_id', 'Take your time') as space_care \gset
select test.assert_true(
  (select deliver_at > now() + interval '1 hour' from public.checkin_cares where id = :'space_care'),
  'the message is set to arrive when the space ends');
select test.assert_true(
  (select count(*) = 1 from public.checkin_cares where id = :'space_care'),
  'the sender can read the waiting message');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
select test.assert_true(
  (select count(*) = 0 from public.checkin_cares where kind = 'space'),
  'the person taking space cannot read the message before the window ends');
-- Marking a hidden message seen changes nothing, and replying to it is rejected.
select public.mark_care_seen(:'space_care');
select test.reject_sql(format('select public.reply_care(%L, ''peek'')', :'space_care'));
reset role;
select test.assert_true(
  (select seen_at is null and reply_body is null from public.checkin_cares where id = :'space_care'),
  'a hidden message cannot be marked seen or replied to');
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);

reset role;
update public.checkin_cares set deliver_at = now() - interval '1 minute' where id = :'space_care';
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
select test.assert_true(
  (select body = 'Take your time' from public.checkin_cares where id = :'space_care'),
  'the message appears once the window has ended');

-- Leaving need space delivers a waiting message at once.
reset role;
update public.checkin_cares set deliver_at = now() + interval '1 hour', seen_at = null where id = :'space_care';
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
select test.assert_true(
  (select count(*) = 0 from public.checkin_cares where kind = 'space'),
  'the message is hidden again while the window is open');
select public.save_checkin('calm', null);
select test.assert_true(
  (select count(*) = 1 from public.checkin_cares where kind = 'space'),
  'leaving need space delivers the waiting message');

-- Miss you: a photo through the care path --------------------------------
select public.save_checkin('miss_you', null) as miss_id \gset
select :'couple_a' || '/care/' || :'miss_id' || '/' as care_base \gset

select test.reject_sql(format(
  'insert into storage.objects (id, bucket_id, name, owner_id) values (gen_random_uuid(), ''universe-media'', %L, %L)',
  :'care_base' || 'full.webp', '00000000-0000-0000-0000-000000000001'));

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000003', false);
select test.reject_sql(format(
  'insert into storage.objects (id, bucket_id, name, owner_id) values (gen_random_uuid(), ''universe-media'', %L, %L)',
  :'care_base' || 'full.webp', '00000000-0000-0000-0000-000000000003'));

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', false);
select test.reject_sql(format('select public.send_care(%L, ''caption'', ''webp'', 800, 600)', :'miss_id'));
insert into storage.objects (id, bucket_id, name, owner_id) values
  (gen_random_uuid(), 'universe-media', :'care_base' || 'full.webp', '00000000-0000-0000-0000-000000000002'),
  (gen_random_uuid(), 'universe-media', :'care_base' || 'thumb.webp', '00000000-0000-0000-0000-000000000002');
select test.reject_sql(format('select public.send_care(%L, ''caption'', ''webp'', 5000, 600)', :'miss_id'));
select test.reject_sql(format('select public.send_care(%L, ''caption'', ''png'', 800, 600)', :'miss_id'));
select public.send_care(:'miss_id', 'Wish you were here', 'webp', 800, 600) as photo_care \gset
select test.assert_true(
  (select kind = 'photo' and image_full_path = :'care_base' || 'full.webp' from public.checkin_cares where id = :'photo_care'),
  'the photo care message points at the uploaded files');
select test.reject_sql(format(
  'insert into storage.objects (id, bucket_id, name, owner_id) values (gen_random_uuid(), ''universe-media'', %L, %L)',
  :'care_base' || 'full.jpg', '00000000-0000-0000-0000-000000000002'));

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', false);
select test.assert_true(
  (select count(*) = 2 from storage.objects where name like :'care_base' || '%'),
  'the recipient can read the photo files');
select test.assert_true(
  (select count(*) = 1 from public.checkin_cares where id = :'photo_care' and body = 'Wish you were here'),
  'the recipient reads the caption');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000003', false);
select test.assert_true(
  (select count(*) = 0 from storage.objects where name like :'care_base' || '%'),
  'an outside user cannot read the photo files');

reset role;
select test.assert_true(
  not has_table_privilege('authenticated', 'public.checkin_cares', 'INSERT')
    and not has_table_privilege('authenticated', 'public.checkin_cares', 'UPDATE'),
  'care messages cannot be written directly');
select test.assert_true(
  not has_function_privilege('anon', 'public.send_care(uuid, text, text, integer, integer)', 'EXECUTE'),
  'anon cannot send a care message');
