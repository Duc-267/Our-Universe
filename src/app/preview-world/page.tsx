import { currentMinute, previewClock } from "@/features/couple/daylight";
import { AppHeader } from "@/components/app-header";
import { UniverseView, type UniverseMemory } from "@/components/universe-view";
import { skyFromMoods } from "@/features/checkin/weather";
import type { RelationshipAge } from "@/features/couple/age";
import type { CareRow, PartnerCheckin } from "@/features/care/types";
import { isAnimal, type Animal } from "@/features/pets/animals";
import { developmentPlaylist } from "@/features/music/development-library";

const CATEGORIES = ["everyday", "date", "trip", "funny", "special", "difficult", "random"];
const ICONS = ["heart", "star", "coffee", "camera", "music", "moon", "flower", "plane"];
const TITLES = [
  "First video call", "Hanoi rain walk", "Seoul tower night", "Midnight ramen", "Our first trip",
  "The long goodbye", "Sunday pancakes", "Han river picnic", "Lost in Itaewon", "Pho at 2am",
  "Matching scarves", "Airport hug",
];

function seeded(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function orbit(i: number, count: number, salt = 0) {
  const angle = (i / count) * Math.PI * 2 + salt;
  const radius = 48 + seeded(i, salt + 1) * 30;
  return {
    positionX: Math.cos(angle) * radius,
    positionY: (seeded(i, salt + 2) - 0.5) * 36,
    positionZ: Math.sin(angle) * radius,
  };
}

const IMPORTANCE = [10, 4, 2, 8, 6, 9, 3, 7, 5, 1, 8, 6];

const memories: UniverseMemory[] = TITLES.map((title, i) => ({
  id: `m${i}`,
  title,
  memoryDate: `2026-${String((i % 9) + 1).padStart(2, "0")}-1${i % 9}`,
  description: "A small moment we wanted to keep.",
  locationText: null,
  category: CATEGORIES[i % CATEGORIES.length],
  importance: IMPORTANCE[i],
  icon: ICONS[i % ICONS.length],
  photos: [],
  authorName: i % 2 ? "Minh" : "Ji-woo",
  isAuthor: i % 2 === 0,
  star: {
    type: IMPORTANCE[i] >= 8 ? "BRIGHT_STAR" : "STAR",
    ...orbit(i, TITLES.length),
    scale: IMPORTANCE[i] >= 8 ? 1.35 : 1,
    brightness: 0.6,
    gravity: 30 + (i % 5) * 10,
    rotation: seeded(i, 9),
    visualSeed: i,
  },
}));

// A fixture needs an instant a little in the future; the clock read stays out of the component.
function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

export default async function PreviewWorld({
  searchParams,
}: {
  searchParams: Promise<{
    empty?: string;
    ready?: string;
    me?: string;
    them?: string;
    mine?: string;
    theirs?: string;
    solo?: string;
    zone?: string;
    box?: string;
    time?: string;
    soon?: string;
  }>;
}) {
  const { empty, ready, me, them, mine, theirs, solo, zone, box, time, soon } = await searchParams;
  const isEmpty = empty === "1";
  const today = "2026-11-25";
  const myAnimal: Animal = isAnimal(mine) ? mine : "duck";
  const theirAnimal: Animal = isAnimal(theirs) ? theirs : "frog";
  // Fixed instants keep the fixture stable; the end of "need space" is a little over two hours out.
  const spaceEnds = hoursFromNow(2.4);
  const checkins = [
    me ? { id: "c-me", authorUserId: "u1", authorName: "Minh", localDate: today, mood: me, note: null, isMine: true, thumbUrl: null, fullPath: null, spaceUntil: me === "need_space" ? spaceEnds : null } : null,
    them ? { id: "c-them", authorUserId: "u2", authorName: "Ji-woo", localDate: today, mood: them, note: null, isMine: false, thumbUrl: null, fullPath: null, spaceUntil: them === "need_space" ? spaceEnds : null } : null,
  ].filter((row) => row !== null);
  const photo = "data:image/svg+xml;utf8," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='240'><rect width='320' height='240' fill='#bfe6ff'/><circle cx='240' cy='60' r='30' fill='#ffd23a'/><rect y='150' width='320' height='90' fill='#a6dc8c'/><text x='20' y='215' font-size='22' fill='#3d2b1f'>coffee on the balcony</text></svg>",
  );
  const base = { checkinId: "c-me", sentByMe: false, senderName: "Ji-woo", body: null, thumbUrl: null, fullPath: null, deliverAt: today, seenAt: null, replyBody: null, repliedAt: null, replySeenAt: null };
  const cares: CareRow[] =
    box === "comfort" ? [{ ...base, id: "k1", kind: "comfort", body: "I am here. Call me when you wake up." }]
    : box === "photo" ? [{ ...base, id: "k2", kind: "photo", body: "Wish you were here", thumbUrl: photo }]
    : box === "space" ? [{ ...base, id: "k3", kind: "space", body: "Take your time. I will be here when you are ready." }]
    : box === "reply" ? [{ ...base, id: "k4", kind: "comfort", sentByMe: true, senderName: "Minh", checkinId: "c-them", body: "I am here", seenAt: today, replyBody: "Thank you, I needed that.", repliedAt: today }]
    : [];
  const partnerCheckin: PartnerCheckin | null = them
    ? { id: "c-them", name: "Ji-woo", mood: them, spaceUntil: them === "need_space" ? spaceEnds : null }
    : null;
  return (
    <main className="universe-page">
      <AppHeader coupleName="Minh & Ji-woo" />
      <UniverseView
        coupleId="00000000-0000-0000-0000-000000000000"
        userId="u1"
        memories={isEmpty ? [] : memories}
        capsules={isEmpty ? [] : [{
          id: "c1",
          creatorName: "Ji-woo",
          isCreator: false,
          unlockDate: soon === "1" ? "2026-11-26" : "2026-11-20",
          unlockAt: soon === "1" ? hoursFromNow(3) : "2026-11-20T00:00:00Z",
          openedAt: null,
          canOpen: ready === "1",
          title: null,
          message: null,
          image: null,
          comet: { ...orbit(1, 3, 2.2), scale: 1, rotation: 0.4, visualSeed: 3 },
        }]}
        moments={[]}
        milestones={isEmpty ? [] : [{
          id: "ms1",
          kind: "anniversary",
          key: "1",
          reachedOn: "2026-03-14",
          title: "First anniversary",
          moon: { ...orbit(0, 2, 1.1), scale: 1.4, rotation: 0, visualSeed: 1 },
        }]}
        quests={[]}
        trips={isEmpty ? [] : [{
          id: "t1",
          destination: "Busan",
          startDate: "2026-07-01",
          endDate: "2026-07-05",
          note: null,
          significant: true,
          createdByName: "Minh",
          memories: [],
          planet: { ...orbit(2, 3, 0.6), scale: 1.4, rotation: 0.3, visualSeed: 2 },
        }]}
        dreams={isEmpty ? [] : [{
          id: "d1",
          title: "See the aurora",
          description: null,
          targetDate: null,
          category: "trip",
          status: "dream",
          createdByName: "Ji-woo",
          memoryId: null,
          distant: { positionX: 120, positionY: 30, positionZ: -60, scale: 1, rotation: 0, visualSeed: 5 },
        }]}
        constellations={isEmpty ? [] : [{
          id: "k1",
          name: "Seoul nights",
          note: null,
          createdByName: "Minh",
          memories: [memories[2], memories[3], memories[8]].map((memory) => ({
            id: memory.id,
            title: memory.title,
            memoryDate: memory.memoryDate,
            thumbUrl: null,
          })),
        }]}
        cosmicEvents={[]}
        skyEvent={null}
        age={{
          daysTogether: 612,
          yearsTogether: 1,
          nextAnniversary: { number: 2, date: "2027-03-14", daysAway: 109 },
        } satisfies RelationshipAge}
        canInvite={isEmpty}
        initialSelectedId={null}
        initialCapsuleId={null}
        initialMomentId={null}
        initialMoonId={null}
        initialQuestId={null}
        initialTripId={null}
        initialDreamId={null}
        initialConstellationId={null}
        today={today}
        checkins={checkins}
        sky={skyFromMoods(checkins.map((row) => row.mood))}
        myName="Minh"
        myAnimal={myAnimal}
        preview
        initialMinute={currentMinute()}
        viewerTimezone="Asia/Ho_Chi_Minh"
        previewTime={previewClock(time)}
        musicLibrary={await developmentPlaylist()}
        partner={solo === "1" ? null : { name: "Ji-woo", animal: theirAnimal, timezone: "Asia/Seoul" }}
        cares={cares}
        partnerCheckin={partnerCheckin}
        mySpaceUntil={me === "need_space" ? spaceEnds : null}
        initialZone={zone === "pond" || zone === "home" ? zone : null}
      />
    </main>
  );
}
