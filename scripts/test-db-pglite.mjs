import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const database = new PGlite({ extensions: { pgcrypto } });
const userIds = {
  alex: "00000000-0000-0000-0000-000000000001",
  blair: "00000000-0000-0000-0000-000000000002",
  casey: "00000000-0000-0000-0000-000000000003",
  drew: "00000000-0000-0000-0000-000000000004",
};

async function query(sql, params = []) {
  return (await database.query(sql, params)).rows;
}

async function asUser(userId) {
  await database.exec("set role authenticated;");
  await query("select set_config('request.jwt.claim.sub', $1, false)", [userId]);
}

async function asOwner() {
  await database.exec("reset role;");
}

async function rejected(action, label) {
  await assert.rejects(action, undefined, label);
}

try {
  await database.exec(readFileSync("supabase/tests/bootstrap.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261008000100_phase0_foundation.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261011145341_phase1_universe_memories.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261013231000_memory_icons.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261013233000_phase2_checkins.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261014140000_phase1_photos_capsules.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261014153000_phase2_same_moment.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261015120000_phase3_moons_milestones.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261015200000_phase3_quests.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261015210000_phase3_trips.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261015220000_phase3_constellations.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261015230000_phase3_memory_gravity.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261015240000_phase3_cosmic_events.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261015250000_phase3_future_dreams.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261202100000_phase5_animal_companions.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261202110000_phase5_care_boxes.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261203100000_wipe_couple_data_keep_accounts.sql", "utf8"));
  await database.exec(readFileSync("supabase/migrations/20261203150000_personal_time_quick_mood.sql", "utf8"));
  await query("insert into public.profiles (id, display_name) select id, raw_user_meta_data ->> 'display_name' from auth.users");
  await query(
    "insert into auth.users(id, raw_user_meta_data) values ($1, $2::jsonb)",
    ["00000000-0000-0000-0000-000000000008", JSON.stringify({ display_name: "Harper" })],
  );
  assert.equal((await query("select display_name from public.profiles where id = $1", ["00000000-0000-0000-0000-000000000008"]))[0].display_name, "Harper");

  await asUser(userIds.alex);
  const [{ create_couple: coupleA }] = await query(
    "select public.create_couple($1, $2::date, $3, $4)",
    ["Alex and Blair", "2024-01-02", null, "Asia/Bangkok"],
  );
  assert.equal((await query("select count(*)::int as n from public.universes where couple_id = $1", [coupleA]))[0].n, 1);
  await rejected(
    () => query("select public.create_couple($1, $2::date, $3, $4)",
      ["Second couple", "2024-02-03", null, "UTC"]),
    "member cannot create a second couple",
  );
  const [{ create_invitation: invitationA }] = await query(
    "select public.create_invitation($1)", [coupleA],
  );
  assert.match(invitationA.token, /^[0-9a-f]{64}$/);
  assert.equal((await query("select count(*)::int as n from public.couple_invitations where encode(token_hash, 'hex') <> $1", [invitationA.token]))[0].n, 1);

  await asUser(userIds.casey);
  const [{ create_couple: coupleC }] = await query(
    "select public.create_couple($1, $2::date, $3, $4)",
    ["Casey and Drew", "2023-04-05", null, "UTC"],
  );
  assert.equal((await query("select count(*)::int as n from public.couples where id = $1", [coupleA]))[0].n, 0);
  assert.equal((await query("select count(*)::int as n from public.couple_settings where couple_id = $1", [coupleA]))[0].n, 0);
  assert.equal((await query("select count(*)::int as n from public.couple_invitations where couple_id = $1", [coupleA]))[0].n, 0);
  await rejected(
    () => query("select public.update_couple_settings($1, $2, $3::date, $4, $5::date, $6)",
      [coupleA, "Stolen", "2024-01-02", "UTC", null, "Casey"]),
    "other couple cannot change settings",
  );
  await rejected(() => query("select public.accept_invitation($1)", [invitationA.token]), "existing member cannot join another couple");

  const [{ create_invitation: expired }] = await query("select public.create_invitation($1)", [coupleC]);
  await asOwner();
  await query("update public.couple_invitations set expires_at = now() - interval '1 second' where token_hash = extensions.digest($1, 'sha256')", [expired.token]);
  await asUser(userIds.drew);
  await rejected(() => query("select public.accept_invitation($1)", [expired.token]), "expired invitation must fail");

  await asUser(userIds.casey);
  const [{ create_invitation: revoked }] = await query("select public.create_invitation($1)", [coupleC]);
  await query("select public.revoke_invitation($1)", [revoked.id]);
  await asUser(userIds.drew);
  await rejected(() => query("select public.accept_invitation($1)", [revoked.token]), "revoked invitation must fail");
  await rejected(() => query("select public.accept_invitation($1)", ["0".repeat(64)]), "unknown invitation must fail");
  await rejected(() => query("insert into public.couple_members(couple_id, user_id, member_role) values ($1, $2, 'partner')", [coupleC, userIds.drew]), "direct membership insert must fail");

  await asUser(userIds.blair);
  const [{ accept_invitation: joinedCouple }] = await query("select public.accept_invitation($1)", [invitationA.token]);
  assert.equal(joinedCouple, coupleA);
  await query("select public.set_personal_timezone('Asia/Seoul')");
  await rejected(() => query("select public.set_personal_timezone('Invalid/Zone')"), "invalid zone is rejected");
  await rejected(() => query("update public.profiles set personal_timezone = 'UTC'"), "direct preference updates are denied");
  await asUser(userIds.alex);
  assert.equal((await query("select personal_timezone from public.profiles where id = $1", [userIds.blair]))[0].personal_timezone, "Asia/Seoul");
  assert.equal((await query("select personal_timezone from public.profiles where id = $1", [userIds.alex]))[0].personal_timezone, null);
  await query("select public.set_personal_timezone('Pacific/Auckland')");
  const [{ save_checkin: beforeQuickMood }] = await query("select public.save_checkin('happy', 'Keep my note')");
  assert.equal((await query("select public.save_quick_mood('calm')"))[0].save_quick_mood, beforeQuickMood);
  assert.deepEqual((await query("select note, mood, local_date = (now() at time zone 'Asia/Bangkok')::date as shared_day from public.daily_checkins where id = $1", [beforeQuickMood]))[0],
    { note: "Keep my note", mood: "calm", shared_day: true });
  await rejected(() => query("select public.save_quick_mood('need_space')"), "quick mood cannot bypass the space duration");
  await asUser(userIds.casey);
  assert.equal((await query("select personal_timezone from public.profiles where id = $1", [userIds.blair])).length, 0);
  await asUser(userIds.blair);
  await rejected(() => query("select public.accept_invitation($1)", [invitationA.token]), "used invitation must fail");
  await query(
    "select public.update_couple_settings($1, $2, $3::date, $4, $5::date, $6)",
    [coupleA, "Our Place", "2024-01-02", "Asia/Bangkok", "2026-12-20", "Blair"],
  );
  await asUser(userIds.alex);
  assert.equal((await query("select name from public.couples where id = $1", [coupleA]))[0].name, "Our Place");
  assert.equal((await query("select count(*)::int as n from public.profiles where id = $1", [userIds.blair]))[0].n, 1);
  assert.equal((await query("select count(*)::int as n from public.couple_members where couple_id = $1", [coupleA]))[0].n, 2);
  await rejected(
    () => query("select public.update_couple_settings($1, $2, $3::date, $4, $5::date, $6)",
      [coupleA, "Should Roll Back", "2024-01-02", "Invalid/Timezone", null, "Alex"]),
    "invalid timezone must roll back settings",
  );
  assert.equal((await query("select name from public.couples where id = $1", [coupleA]))[0].name, "Our Place");
  await rejected(() => query("select public.create_invitation($1)", [coupleA]), "full couple cannot invite");

  // ---- Phase 1: universe and memories ----
  await asUser(userIds.alex);
  const [{ create_memory: memoryWalk }] = await query(
    "select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
    [coupleA, "First evening walk", "2024-03-04", "We walked along the river.", "Riverside park", "everyday", 5],
  );
  assert.equal(
    (await query("select title, category, importance from public.memories where id = $1", [memoryWalk]))[0].title,
    "First evening walk",
  );
  assert.equal((await query("select icon from public.memories where id = $1", [memoryWalk]))[0].icon, "coffee");
  await rejected(
    () => query("select public.create_memory($1, $2, $3::date, $4, $5, $6, $7, $8)",
      [coupleA, "Nope", "2024-04-02", null, null, "random", 4, "dragon"]),
    "unknown icon must fail",
  );
  assert.equal(
    (await query(
      "select count(*)::int as n from public.relationship_events where event_type = 'MEMORY_CREATED' and source_entity_id = $1",
      [memoryWalk],
    ))[0].n,
    1,
  );
  const starWalk = (
    await query(
      "select object_type, position_x, position_y, position_z, scale, brightness from public.cosmic_objects where memory_id = $1",
      [memoryWalk],
    )
  )[0];
  assert.equal(starWalk.object_type, "STAR");
  assert.equal(starWalk.brightness, 0.55);
  const radiusWalk = Math.hypot(
    Number(starWalk.position_x),
    Number(starWalk.position_y),
    Number(starWalk.position_z),
  );
  // Stars use radius 46 + (hash % 34); allow float drift through jsonb text round-trip.
  assert.ok(radiusWalk >= 45.5 && radiusWalk <= 80.5, "star sits inside the orbit band");

  const [{ create_memory: memoryBright }] = await query(
    "select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
    [coupleA, "She said yes to the trip", "2025-12-24", null, "Da Lat", "special", 9],
  );
  const starBright = (
    await query("select object_type, brightness from public.cosmic_objects where memory_id = $1", [memoryBright])
  )[0];
  assert.equal(starBright.object_type, "BRIGHT_STAR");
  assert.ok(starBright.brightness > starWalk.brightness, "bright star is brighter");

  await asUser(userIds.blair);
  assert.equal((await query("select count(*)::int as n from public.memories where couple_id = $1", [coupleA]))[0].n, 2);
  assert.equal((await query("select count(*)::int as n from public.cosmic_objects where couple_id = $1", [coupleA]))[0].n, 2);
  await rejected(
    () => query("select public.update_memory($1, $2, $3::date, $4, $5, $6, $7)",
      [memoryWalk, "Changed by partner", "2024-03-04", null, null, "everyday", 5]),
    "partner cannot edit another author's memory",
  );
  await rejected(
    () => query("select public.delete_memory($1)", [memoryWalk]),
    "partner cannot delete another author's memory",
  );

  await asUser(userIds.casey);
  assert.equal((await query("select count(*)::int as n from public.memories where couple_id = $1", [coupleA]))[0].n, 0);
  assert.equal((await query("select count(*)::int as n from public.cosmic_objects where couple_id = $1", [coupleA]))[0].n, 0);
  assert.equal((await query("select count(*)::int as n from public.relationship_events where couple_id = $1", [coupleA]))[0].n, 0);
  await rejected(
    () => query("select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
      [coupleA, "Stolen star", "2024-03-04", null, null, "everyday", 5]),
    "outside user cannot create a memory in another couple",
  );
  await rejected(
    () => query("select public.update_memory($1, $2, $3::date, $4, $5, $6, $7)",
      [memoryWalk, "Stolen edit", "2024-03-04", null, null, "everyday", 5]),
    "outside user cannot edit another couple's memory",
  );
  await rejected(
    () => query("select public.delete_memory($1)", [memoryWalk]),
    "outside user cannot delete another couple's memory",
  );

  await asUser(userIds.alex);
  const before = (
    await query(
      "select position_x, position_y, position_z from public.cosmic_objects where memory_id = $1",
      [memoryWalk],
    )
  )[0];
  await query(
    "select public.update_memory($1, $2, $3::date, $4, $5, $6, $7)",
    [memoryWalk, "First evening walk", "2024-03-05", "We walked along the river at dusk.", "Riverside park", "special", 9],
  );
  const after = (
    await query(
      `select o.object_type, o.position_x, o.position_y, o.position_z, m.memory_date, e.event_date
       from public.cosmic_objects o
       join public.memories m on m.id = o.memory_id
       join public.relationship_events e on e.source_entity_id = m.id
       where o.memory_id = $1`,
      [memoryWalk],
    )
  )[0];
  assert.equal(after.object_type, "BRIGHT_STAR");
  assert.equal(after.position_x, before.position_x);
  assert.equal(after.position_y, before.position_y);
  assert.equal(after.position_z, before.position_z);
  assert.equal(new Date(after.memory_date).toISOString().slice(0, 10), "2024-03-05");
  assert.equal(new Date(after.event_date).toISOString().slice(0, 10), "2024-03-05");
  assert.equal((await query("select icon from public.memories where id = $1", [memoryWalk]))[0].icon, "coffee");
  await query(
    "select public.update_memory($1, $2, $3::date, $4, $5, $6, $7, $8)",
    [memoryWalk, "First evening walk", "2024-03-05", "We walked along the river at dusk.", "Riverside park", "special", 9, "heart"],
  );
  assert.equal((await query("select icon from public.memories where id = $1", [memoryWalk]))[0].icon, "heart");

  await rejected(
    () => query("select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
      [coupleA, "", "2024-03-04", null, null, "everyday", 5]),
    "empty title rejected",
  );
  await rejected(
    () => query("select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
      [coupleA, "Bad category", "2024-03-04", null, null, "nonsense", 5]),
    "unknown category rejected",
  );
  await rejected(
    () => query("select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
      [coupleA, "Too important", "2024-03-04", null, null, "everyday", 11]),
    "importance above 10 rejected",
  );
  await rejected(
    () => query("select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
      [coupleA, "Bad date", null, null, null, "everyday", 5]),
    "missing date rejected",
  );
  assert.equal((await query("select count(*)::int as n from public.memories where couple_id = $1", [coupleA]))[0].n, 2);

  await rejected(
    () => query(
      "insert into public.memories (couple_id, author_user_id, title, memory_date) values ($1, $2, 'Direct', '2024-01-01')",
      [coupleA, userIds.alex],
    ),
    "direct memory insert must fail",
  );
  await rejected(
    () => query(
      "insert into public.relationship_events (couple_id, event_type, source_entity_id, actor_user_id, event_date) values ($1, 'MEMORY_CREATED', $2, $3, '2024-01-01')",
      [coupleA, "00000000-0000-0000-0000-0000000000aa", userIds.alex],
    ),
    "direct relationship event insert must fail",
  );
  await rejected(
    () => query(
      `insert into public.cosmic_objects
         (couple_id, relationship_event_id, memory_id, object_type,
          position_x, position_y, position_z, scale, brightness, rotation, visual_seed)
       select couple_id, id, $2, 'STAR', 0, 0, 0, 1, 0.5, 0, 1
       from public.relationship_events where source_entity_id = $2`,
      [coupleA, memoryWalk],
    ),
    "direct cosmic object insert must fail",
  );

  await query("select public.delete_memory($1)", [memoryBright]);
  assert.equal((await query("select count(*)::int as n from public.memories where id = $1", [memoryBright]))[0].n, 0);
  assert.equal(
    (await query("select count(*)::int as n from public.relationship_events where source_entity_id = $1", [memoryBright]))[0].n,
    0,
  );
  assert.equal((await query("select count(*)::int as n from public.cosmic_objects where memory_id = $1", [memoryBright]))[0].n, 0);
  assert.equal((await query("select count(*)::int as n from public.cosmic_objects where memory_id = $1", [memoryWalk]))[0].n, 1);

  await asUser(userIds.alex);
  const [{ save_checkin: checkinId }] = await query("select public.save_checkin($1, $2)", ["calm", "Quiet morning"]);
  const [{ save_checkin: checkinAgain }] = await query("select public.save_checkin($1, $2)", ["happy", "Better now"]);
  assert.equal(checkinAgain, checkinId);
  assert.equal((await query("select count(*)::int as n from public.daily_checkins where author_user_id = $1", [userIds.alex]))[0].n, 1);
  assert.equal((await query("select mood from public.daily_checkins where id = $1", [checkinId]))[0].mood, "happy");
  await rejected(
    () => query("select public.save_checkin($1, $2)", ["furious", null]),
    "unknown mood rejected",
  );
  for (const mood of ["angry", "sulky", "playful", "cozy", "thankful"]) {
    await query("select public.save_checkin($1, $2)", [mood, null]);
    assert.equal((await query("select mood from public.daily_checkins where id = $1", [checkinId]))[0].mood, mood);
  }
  await query("select public.save_checkin($1, $2)", ["happy", "Better now"]);
  assert.equal((await query("select count(*)::int as n from public.daily_checkins where author_user_id = $1", [userIds.alex]))[0].n, 1);
  assert.equal((await query("select animal from public.profiles where id = $1", [userIds.alex]))[0].animal, null);
  await query("update public.profiles set animal = 'frog' where id = $1", [userIds.alex]);
  assert.equal((await query("select animal from public.profiles where id = $1", [userIds.alex]))[0].animal, "frog");
  await rejected(
    () => query("update public.profiles set animal = 'dragon' where id = $1", [userIds.alex]),
    "unknown animal rejected",
  );
  await asUser(userIds.blair);
  assert.equal((await query("select animal from public.profiles where id = $1", [userIds.alex]))[0].animal, "frog");
  await query("update public.profiles set animal = 'duck' where id = $1", [userIds.alex]);
  assert.equal((await query("select animal from public.profiles where id = $1", [userIds.alex]))[0].animal, "frog");
  await asUser(userIds.casey);
  assert.equal((await query("select count(*)::int as n from public.profiles where id = $1", [userIds.alex]))[0].n, 0);
  await asUser(userIds.alex);
  await query("update public.profiles set animal = null where id = $1", [userIds.alex]);
  // Care boxes: comfort, a message that waits for the end of someone's space, and privacy.
  const [{ save_checkin: sadId }] = await query("select public.save_checkin($1, $2)", ["sad", null]);
  await rejected(() => query("select public.send_care($1, $2)", [sadId, "to myself"]), "cannot answer your own check-in");
  await asUser(userIds.blair);
  const [{ send_care: careId }] = await query("select public.send_care($1, $2)", [sadId, "I am here"]);
  await rejected(() => query("select public.send_care($1, $2)", [sadId, "twice"]), "one comfort message per check-in");
  await rejected(() => query("select public.send_care($1, $2)", [sadId, ""]), "empty care message rejected");
  await asUser(userIds.casey);
  assert.equal((await query("select count(*)::int as n from public.checkin_cares"))[0].n, 0);
  await rejected(() => query("select public.send_care($1, $2)", [sadId, "let me in"]), "outsider cannot send care");
  await asUser(userIds.alex);
  assert.equal((await query("select body from public.checkin_cares where id = $1", [careId]))[0].body, "I am here");
  await query("select public.mark_care_seen($1)", [careId]);
  await query("select public.reply_care($1, $2)", [careId, "Thank you"]);
  await rejected(() => query("select public.reply_care($1, $2)", [careId, "again"]), "one reply only");
  await rejected(
    () => query("select public.save_checkin($1, $2)", ["need_space", null]),
    "need space needs an end time",
  );
  const [{ save_checkin: spaceId }] = await query(
    "select public.save_checkin($1, $2, now() + interval '2 hours')",
    ["need_space", null],
  );
  await asUser(userIds.blair);
  const [{ send_care: spaceCare }] = await query("select public.send_care($1, $2)", [spaceId, "Take your time"]);
  assert.equal((await query("select count(*)::int as n from public.checkin_cares where id = $1", [spaceCare]))[0].n, 1);
  await asUser(userIds.alex);
  assert.equal((await query("select count(*)::int as n from public.checkin_cares where kind = 'space'"))[0].n, 0);
  await rejected(() => query("select public.reply_care($1, $2)", [spaceCare, "peek"]), "cannot reply before delivery");
  await asOwner();
  await query("update public.checkin_cares set deliver_at = now() - interval '1 minute' where id = $1", [spaceCare]);
  await asUser(userIds.alex);
  assert.equal((await query("select body from public.checkin_cares where id = $1", [spaceCare]))[0].body, "Take your time");
  await asOwner();
  await query("update public.checkin_cares set deliver_at = now() + interval '1 hour' where id = $1", [spaceCare]);
  await asUser(userIds.alex);
  assert.equal((await query("select count(*)::int as n from public.checkin_cares where kind = 'space'"))[0].n, 0);
  await query("select public.save_checkin($1, $2)", ["calm", null]);
  assert.equal((await query("select count(*)::int as n from public.checkin_cares where kind = 'space'"))[0].n, 1);
  await query("select public.save_checkin($1, $2)", ["happy", "Better now"]);
  await asUser(userIds.blair);
  assert.equal((await query("select count(*)::int as n from public.daily_checkins where couple_id = $1", [coupleA]))[0].n, 1);
  await asUser(userIds.casey);
  assert.equal((await query("select count(*)::int as n from public.daily_checkins where couple_id = $1", [coupleA]))[0].n, 0);

  await asUser(userIds.alex);
  const unlockDate = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  const [{ create_capsule: capsuleId }] = await query(
    "select public.create_capsule($1, $2, $3, $4::date)",
    [coupleA, "Later", "secret words", unlockDate],
  );
  assert.equal(
    (await query("select object_type from public.cosmic_objects where capsule_id = $1", [capsuleId]))[0].object_type,
    "COMET",
  );
  assert.equal((await query("select title from public.capsule_contents where capsule_id = $1", [capsuleId]))[0].title, "Later");
  await rejected(
    () => query("select public.open_capsule($1)", [capsuleId]),
    "locked capsule cannot be opened",
  );
  const photoId = "00000000-0000-0000-0000-0000000000ab";
  const photoBase = `${coupleA}/memories/${memoryWalk}/${photoId}/`;
  await asOwner();
  await query(
    `insert into storage.objects (id, bucket_id, name, owner_id) values
      (gen_random_uuid(), 'universe-media', $1, $2),
      (gen_random_uuid(), 'universe-media', $3, $2)`,
    [`${photoBase}full.webp`, userIds.alex, `${photoBase}thumb.webp`],
  );
  await asUser(userIds.alex);
  await query("select public.add_memory_photo($1, $2, 'webp', 800, 600)", [memoryWalk, photoId]);
  assert.equal((await query("select count(*)::int as n from public.memory_photos where memory_id = $1", [memoryWalk]))[0].n, 1);
  await asUser(userIds.blair);
  assert.equal((await query("select count(*)::int as n from public.memory_photos where memory_id = $1", [memoryWalk]))[0].n, 1);
  assert.equal((await query("select count(*)::int as n from public.capsule_contents where capsule_id = $1", [capsuleId]))[0].n, 0);
  assert.equal((await query("select count(*)::int as n from public.capsules where id = $1", [capsuleId]))[0].n, 1);
  await asOwner();
  await query("update public.capsules set unlock_at = now() - interval '1 minute' where id = $1", [capsuleId]);
  await asUser(userIds.blair);
  await query("select public.open_capsule($1)", [capsuleId]);
  assert.equal((await query("select message from public.capsule_contents where capsule_id = $1", [capsuleId]))[0].message, "secret words");
  await asUser(userIds.casey);
  assert.equal((await query("select count(*)::int as n from public.capsules where id = $1", [capsuleId]))[0].n, 0);
  assert.equal((await query("select count(*)::int as n from public.capsule_contents where capsule_id = $1", [capsuleId]))[0].n, 0);

  await asUser(userIds.alex);
  const [{ start_same_moment: momentId }] = await query("select public.start_same_moment($1)", [true]);
  await rejected(() => query("select public.start_same_moment($1)", [true]), "only one open same moment");
  const alexMomentBase = `${coupleA}/moments/${momentId}/${userIds.alex}/`;
  await asOwner();
  await query(
    `insert into storage.objects (id, bucket_id, name, owner_id) values
      (gen_random_uuid(), 'universe-media', $1, $2),
      (gen_random_uuid(), 'universe-media', $3, $2)`,
    [`${alexMomentBase}full.webp`, userIds.alex, `${alexMomentBase}thumb.webp`],
  );
  await asUser(userIds.alex);
  await query("select public.submit_same_moment($1, 'webp', 800, 600, 'Alex side')", [momentId]);
  await asUser(userIds.blair);
  assert.equal((await query("select count(*)::int as n from public.same_moment_submissions where same_moment_id = $1", [momentId]))[0].n, 0);
  const blairMomentBase = `${coupleA}/moments/${momentId}/${userIds.blair}/`;
  await asOwner();
  await query(
    `insert into storage.objects (id, bucket_id, name, owner_id) values
      (gen_random_uuid(), 'universe-media', $1, $2),
      (gen_random_uuid(), 'universe-media', $3, $2)`,
    [`${blairMomentBase}full.webp`, userIds.blair, `${blairMomentBase}thumb.webp`],
  );
  await asUser(userIds.blair);
  await query("select public.submit_same_moment($1, 'webp', 720, 540, 'Blair side')", [momentId]);
  assert.equal((await query("select status from public.same_moments where id = $1", [momentId]))[0].status, "complete");
  assert.equal((await query("select count(*)::int as n from public.cosmic_objects where same_moment_id = $1", [momentId]))[0].n, 2);
  assert.equal((await query("select count(*)::int as n from public.same_moment_submissions where same_moment_id = $1", [momentId]))[0].n, 2);

  await rejected(
    () => query(
      "insert into public.daily_checkins (couple_id, author_user_id, local_date, mood) values ($1, $2, '2024-01-01', 'calm')",
      [coupleA, userIds.casey],
    ),
    "direct check-in insert must fail",
  );

  await asOwner();
  await query("update public.couples set relationship_start_date = current_date - 400 where id = $1", [coupleA]);
  await query("update public.couple_settings set timezone = 'UTC' where couple_id = $1", [coupleA]);
  await asUser(userIds.alex);
  await query("select public.refresh_milestones()");
  assert.equal(
    (await query(
      "select count(*)::int as n from public.milestones where couple_id = $1 and kind = 'anniversary' and key = '1'",
      [coupleA],
    ))[0].n,
    1,
  );
  assert.equal(
    (await query(
      "select count(*)::int as n from public.cosmic_objects where couple_id = $1 and object_type = 'MOON'",
      [coupleA],
    ))[0].n,
    1,
  );
  assert.equal(
    (await query(
      "select count(*)::int as n from public.milestones where couple_id = $1 and kind = 'days' and key = '100'",
      [coupleA],
    ))[0].n,
    1,
  );
  await query("select public.refresh_milestones()");
  assert.equal(
    (await query(
      "select count(*)::int as n from public.cosmic_objects where couple_id = $1 and object_type = 'MOON'",
      [coupleA],
    ))[0].n,
    1,
  );
  await asUser(userIds.casey);
  assert.equal(
    (await query(
      "select count(*)::int as n from public.milestones where couple_id = $1",
      [coupleA],
    ))[0].n,
    0,
  );

  await asOwner();
  await query("delete from public.relationship_events where couple_id = $1 and event_type in ('ANNIVERSARY_REACHED', 'MILESTONE_REACHED')", [coupleA]);
  await query("delete from public.milestones where couple_id = $1", [coupleA]);
  await query("update public.couples set relationship_start_date = '2020-02-29' where id = $1", [coupleA]);
  await asUser(userIds.alex);
  await query("select public.refresh_milestones()");
  assert.equal(
    (await query(
      "select reached_on::text as d from public.milestones where couple_id = $1 and kind = 'anniversary' and key = '1'",
      [coupleA],
    ))[0].d,
    "2021-02-28",
  );

  await asUser(userIds.alex);
  const [{ start_quest: questId }] = await query("select public.start_quest($1)", ["photograph_sky"]);
  await rejected(() => query("select public.start_quest($1)", ["favorite_song"]), "only one open quest");
  const questBaseAlex = `${coupleA}/quests/${questId}/${userIds.alex}/`;
  await asOwner();
  await query(
    `insert into storage.objects (id, bucket_id, name, owner_id) values
      (gen_random_uuid(), 'universe-media', $1, $2),
      (gen_random_uuid(), 'universe-media', $3, $2)`,
    [`${questBaseAlex}full.webp`, userIds.alex, `${questBaseAlex}thumb.webp`],
  );
  await asUser(userIds.alex);
  await query("select public.submit_quest($1, null, 'webp', 800, 600)", [questId]);
  const questBaseBlair = `${coupleA}/quests/${questId}/${userIds.blair}/`;
  await asOwner();
  await query(
    `insert into storage.objects (id, bucket_id, name, owner_id) values
      (gen_random_uuid(), 'universe-media', $1, $2),
      (gen_random_uuid(), 'universe-media', $3, $2)`,
    [`${questBaseBlair}full.webp`, userIds.blair, `${questBaseBlair}thumb.webp`],
  );
  await asUser(userIds.blair);
  await query("select public.submit_quest($1, null, 'webp', 720, 540)", [questId]);
  assert.equal((await query("select status from public.quests where id = $1", [questId]))[0].status, "complete");
  assert.equal(
    (await query(
      "select count(*)::int as n from public.cosmic_objects where quest_id = $1 and object_type = 'QUEST_REWARD'",
      [questId],
    ))[0].n,
    1,
  );

  await asUser(userIds.alex);
  const [{ create_trip: tripId }] = await query(
    "select public.create_trip($1, $2::date, $3::date, $4, true)",
    ["Hanoi", "2026-03-01", "2026-03-05", "Street food"],
  );
  assert.equal(
    (await query(
      "select count(*)::int as n from public.cosmic_objects where trip_id = $1 and object_type = 'PLANET'",
      [tripId],
    ))[0].n,
    1,
  );
  const memoryId = (await query(
    "select id from public.memories where couple_id = $1 order by created_at limit 1",
    [coupleA],
  ))[0]?.id;
  if (memoryId) {
    await query("select public.link_trip_memory($1, $2)", [tripId, memoryId]);
    assert.equal(
      (await query(
        "select count(*)::int as n from public.trip_memories where trip_id = $1",
        [tripId],
      ))[0].n,
      1,
    );
  }
  await query(
    "select public.update_trip($1, $2, $3::date, $4::date, $5, false)",
    [tripId, "Hanoi", "2026-03-01", "2026-03-05", null],
  );
  assert.equal(
    (await query(
      "select count(*)::int as n from public.cosmic_objects where trip_id = $1",
      [tripId],
    ))[0].n,
    0,
  );

  await asUser(userIds.alex);
  const [{ create_memory: constellationA }] = await query(
    "select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
    [coupleA, "Midnight snack run", "2025-06-01", null, null, "everyday", 4],
  );
  const [{ create_memory: constellationB }] = await query(
    "select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
    [coupleA, "Late call one", "2025-06-02", null, null, "everyday", 5],
  );
  const [{ create_memory: constellationC }] = await query(
    "select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
    [coupleA, "Late call two", "2025-06-03", null, null, "everyday", 5],
  );
  await rejected(
    () =>
      query("select public.create_constellation($1, null, array[$2]::uuid[])", [
        "Too few",
        constellationA,
      ]),
    "constellation needs two memories",
  );
  const [{ create_constellation: constellationId }] = await query(
    "select public.create_constellation($1, $2, array[$3, $4, $5]::uuid[])",
    ["Late Night Calls", "Whispers", constellationA, constellationB, constellationC],
  );
  assert.equal(
    (await query(
      "select count(*)::int as n from public.constellation_members where constellation_id = $1",
      [constellationId],
    ))[0].n,
    3,
  );
  await query(
    "select public.update_constellation($1, $2, null, array[$3, $4]::uuid[])",
    [constellationId, "Night Calls", constellationA, constellationB],
  );
  assert.equal(
    (await query(
      "select count(*)::int as n from public.constellation_members where constellation_id = $1",
      [constellationId],
    ))[0].n,
    2,
  );
  await asUser(userIds.casey);
  assert.equal(
    (await query(
      "select count(*)::int as n from public.constellations where couple_id = $1",
      [coupleA],
    ))[0].n,
    0,
  );
  await asUser(userIds.alex);
  await query("select public.delete_constellation($1)", [constellationId]);
  assert.equal(
    (await query("select count(*)::int as n from public.constellations where id = $1", [constellationId]))[0].n,
    0,
  );

  await asUser(userIds.alex);
  const [{ create_memory: gravityLow }] = await query(
    "select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
    [coupleA, "Quiet morning", "2025-07-01", "Tea on the balcony", null, "everyday", 4],
  );
  const [{ create_memory: gravityHigh }] = await query(
    "select public.create_memory($1, $2, $3::date, $4, $5, $6, $7)",
    [coupleA, "The proposal", "2025-07-02", null, null, "special", 9],
  );
  const beforeGravity = (
    await query(
      "select position_x, position_y, position_z, brightness, title, importance from public.cosmic_objects o join public.memories m on m.id = o.memory_id where o.memory_id = $1",
      [gravityLow],
    )
  )[0];
  await query("select public.refresh_memory_gravity()");
  assert.equal(
    (await query("select gravity from public.cosmic_objects where memory_id = $1", [gravityLow]))[0].gravity,
    24,
  );
  assert.equal(
    (await query("select gravity from public.cosmic_objects where memory_id = $1", [gravityHigh]))[0].gravity,
    54,
  );
  const afterGravity = (
    await query(
      "select position_x, position_y, position_z, brightness, title, importance from public.cosmic_objects o join public.memories m on m.id = o.memory_id where o.memory_id = $1",
      [gravityLow],
    )
  )[0];
  assert.equal(afterGravity.title, "Quiet morning");
  assert.equal(afterGravity.importance, 4);
  assert.equal(afterGravity.position_x, beforeGravity.position_x);
  assert.equal(afterGravity.position_y, beforeGravity.position_y);
  assert.equal(afterGravity.position_z, beforeGravity.position_z);
  assert.equal(afterGravity.brightness, beforeGravity.brightness);
  await asOwner();
  await query(
    `insert into public.memory_photos (id, couple_id, memory_id, uploader_user_id, full_path, thumb_path, width, height)
     values (gen_random_uuid(), $1, $2, $3, $4, $5, 800, 600)`,
    [coupleA, gravityLow, userIds.alex, `${coupleA}/gravity/full.webp`, `${coupleA}/gravity/thumb.webp`],
  );
  await asUser(userIds.alex);
  await query("select public.refresh_memory_gravity()");
  assert.equal(
    (await query("select gravity from public.cosmic_objects where memory_id = $1", [gravityLow]))[0].gravity,
    30,
  );
  await query(
    "select public.create_constellation($1, null, array[$2, $3]::uuid[])",
    ["Quiet and loud", gravityLow, gravityHigh],
  );
  await query("select public.refresh_memory_gravity()");
  assert.equal(
    (await query("select gravity from public.cosmic_objects where memory_id = $1", [gravityLow]))[0].gravity,
    36,
  );
  await asUser(userIds.casey);
  await query("select public.refresh_memory_gravity()");
  await asUser(userIds.alex);
  assert.equal(
    (await query("select gravity from public.cosmic_objects where memory_id = $1", [gravityLow]))[0].gravity,
    36,
  );

  await query("select public.refresh_milestones()");
  await query("select public.refresh_cosmic_events()");
  const milestoneCount = (
    await query("select count(*)::int as n from public.milestones where couple_id = $1", [coupleA])
  )[0].n;
  assert.equal(
    (await query("select count(*)::int as n from public.cosmic_events where couple_id = $1", [coupleA]))[0].n,
    milestoneCount,
  );
  const eventKinds = await query(
    `select m.kind, m.key, e.kind as event_kind
     from public.cosmic_events e
     join public.milestones m on m.id = e.milestone_id
     where e.couple_id = $1`,
    [coupleA],
  );
  assert.ok(eventKinds.some((row) => row.kind === "anniversary" && row.event_kind === "aurora"));
  assert.ok(eventKinds.some((row) => row.key === "100" && row.event_kind === "meteor_shower"));
  assert.ok(eventKinds.some((row) => row.key === "365" && row.event_kind === "planet_bloom"));
  await query("select public.refresh_cosmic_events()");
  assert.equal(
    (await query("select count(*)::int as n from public.cosmic_events where couple_id = $1", [coupleA]))[0].n,
    milestoneCount,
  );
  await asUser(userIds.casey);
  await query("select public.refresh_cosmic_events()");
  assert.equal(
    (await query("select count(*)::int as n from public.cosmic_events where couple_id = $1", [coupleA]))[0].n,
    0,
  );
  await asUser(userIds.alex);
  assert.equal(
    (await query("select count(*)::int as n from public.cosmic_events where couple_id = $1", [coupleA]))[0].n,
    milestoneCount,
  );

  await rejected(
    () => query("select public.create_dream($1, null, null, $2)", ["", "everyday"]),
    "empty dream title is rejected",
  );
  const [{ create_dream: dreamId }] = await query(
    "select public.create_dream($1, $2, $3::date, $4)",
    ["See the aurora", "North of the city", "2020-01-15", "special"],
  );
  const distant = (
    await query(
      "select object_type, position_x, position_y, position_z from public.cosmic_objects where dream_id = $1",
      [dreamId],
    )
  )[0];
  assert.equal(distant.object_type, "DISTANT_OBJECT");
  assert.ok(Math.hypot(Number(distant.position_x), Number(distant.position_y), Number(distant.position_z)) > 110);
  await query(
    "select public.update_dream($1, $2, $3, $4::date, $5, $6)",
    [dreamId, "See the aurora", "North of the city", "2020-01-15", "special", "planned"],
  );
  assert.equal(
    (await query("select count(*)::int as n from public.cosmic_objects where dream_id = $1", [dreamId]))[0].n,
    1,
  );
  await query(
    "select public.update_dream($1, $2, $3, $4::date, $5, $6)",
    [dreamId, "See the aurora", "North of the city", "2020-01-15", "special", "completed"],
  );
  const completed = (
    await query("select status, memory_id from public.future_dreams where id = $1", [dreamId])
  )[0];
  assert.equal(completed.status, "completed");
  const dreamMemory = (
    await query(
      "select title, category, memory_date::text as memory_date from public.memories where id = $1",
      [completed.memory_id],
    )
  )[0];
  assert.equal(dreamMemory.title, "See the aurora");
  assert.equal(dreamMemory.category, "special");
  assert.equal(dreamMemory.memory_date, "2020-01-15");
  assert.equal(
    (await query("select object_type from public.cosmic_objects where memory_id = $1", [completed.memory_id]))[0]
      .object_type,
    "STAR",
  );
  assert.equal(
    (await query("select count(*)::int as n from public.cosmic_objects where dream_id = $1", [dreamId]))[0].n,
    0,
  );
  await rejected(
    () => query(
      "select public.update_dream($1, $2, null, null, $3, $4)",
      [dreamId, "Changed", "special", "dream"],
    ),
    "completed dream cannot change",
  );
  await asUser(userIds.casey);
  assert.equal(
    (await query("select count(*)::int as n from public.future_dreams where couple_id = $1", [coupleA]))[0].n,
    0,
  );
  await asUser(userIds.alex);
  assert.equal(
    (await query("select count(*)::int as n from public.future_dreams where id = $1", [dreamId]))[0].n,
    1,
  );

  await asOwner();
  assert.equal(
    (await query("select has_table_privilege('anon', 'public.memories', 'SELECT')"))[0].has_table_privilege,
    false,
  );
  assert.equal(
    (await query("select has_table_privilege('anon', 'public.cosmic_objects', 'SELECT')"))[0].has_table_privilege,
    false,
  );
  assert.equal(
    (await query(
      "select has_function_privilege('anon', 'public.create_memory(uuid, text, date, text, text, text, smallint, text)', 'EXECUTE')",
    ))[0].has_function_privilege,
    false,
  );
  assert.equal(
    (await query("select has_table_privilege('authenticated', 'public.memories', 'INSERT')"))[0].has_table_privilege,
    false,
  );

  console.log("Phase 0 and Phase 1 PGlite checks passed.");
} finally {
  await database.close();
}
