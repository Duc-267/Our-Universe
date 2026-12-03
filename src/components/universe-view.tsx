"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useActionState } from "react";
import { CheckInPanel, type CheckinRow } from "@/components/check-in-panel";
import { MilestonesPanel, type UniverseMilestone } from "@/components/milestones-panel";
import { QuestDialog, QuestPanel, type QuestRow } from "@/components/quest-panel";
import { SameMomentDialog, SameMomentPanel, type SameMomentRow } from "@/components/same-moment-panel";
import { TripDialog, TripPanel, type TripRow } from "@/components/trip-panel";
import {
  ConstellationDialog,
  ConstellationPanel,
  type ConstellationRow,
} from "@/components/constellation-panel";
import { CosmicEventsPanel, cosmicEventLabel, type CosmicEventRow } from "@/components/cosmic-events-panel";
import { DreamDialog, DreamPanel, type DreamRow } from "@/components/dream-panel";
import type { RelationshipAge } from "@/features/couple/age";
import type { CoupleSky } from "@/features/checkin/weather";
import { deleteCapsule, openCapsule } from "@/features/capsule/actions";
import { deleteMemory, type DeleteMemoryState } from "@/features/memory/actions";
import { memoryIcon } from "@/features/memory/icons";
import { categoryColor, STICKER_INK } from "@/features/memory/palette";
import { createClient } from "@/lib/supabase/client";
import type { Animal } from "@/features/pets/animals";
import { choosePetActivity } from "@/features/pets/activity";
import type { CareRow, PartnerCheckin } from "@/features/care/types";
import { AnimalPicker } from "./animal-picker";
import { CareBox } from "./care-box";
import { ModalDialog } from "./modal-dialog";
import { PartnerClock, useYardClock } from "./yard-clock";
import { wallClock } from "@/features/couple/daylight";
import { gardenPetMode } from "@/features/pets/garden";
import type { LibraryTrack } from "@/features/music/library";
import { MusicPlayer } from "./music-player";
import { QuickMoodDialog } from "./quick-mood-dialog";
import { saveQuickMood } from "@/features/checkin/actions";
import { GARDEN_CAPACITY, HomeScene, type BoardNote } from "./home-scene";
import type { PetCheer } from "./pet";
import { WorldDock, ZoneDrawer, type WorldZone } from "./world-zones";

export type UniverseMemory = {
  id: string;
  title: string;
  memoryDate: string;
  description: string | null;
  locationText: string | null;
  category: string;
  importance: number;
  icon: string;
  photos: { id: string; thumbUrl: string; fullPath: string }[];
  authorName: string;
  isAuthor: boolean;
  star: {
    type: "STAR" | "BRIGHT_STAR";
    positionX: number;
    positionY: number;
    positionZ: number;
    scale: number;
    brightness: number;
    gravity: number;
    rotation: number;
    visualSeed: number;
  } | null;
};

export type UniverseCapsule = {
  id: string;
  creatorName: string;
  isCreator: boolean;
  unlockDate: string;
  unlockAt: string;
  openedAt: string | null;
  canOpen: boolean;
  title: string | null;
  message: string | null;
  image: { thumbUrl: string; fullPath: string } | null;
  comet: {
    positionX: number;
    positionY: number;
    positionZ: number;
    scale: number;
    rotation: number;
    visualSeed: number;
  } | null;
};

type Selection =
  | { kind: "star" | "capsule" | "moment" | "moon" | "quest" | "trip" | "constellation" | "dream"; id: string }
  | null;

type Props = {
  coupleId: string;
  userId: string;
  memories: UniverseMemory[];
  capsules: UniverseCapsule[];
  moments: SameMomentRow[];
  milestones: UniverseMilestone[];
  quests: QuestRow[];
  trips: TripRow[];
  dreams: DreamRow[];
  constellations: ConstellationRow[];
  cosmicEvents: CosmicEventRow[];
  skyEvent: CosmicEventRow["kind"] | null;
  age: RelationshipAge;
  canInvite: boolean;
  initialSelectedId: string | null;
  initialCapsuleId: string | null;
  initialMomentId: string | null;
  initialMoonId: string | null;
  initialQuestId: string | null;
  initialTripId: string | null;
  initialDreamId: string | null;
  initialConstellationId: string | null;
  today: string;
  checkins: CheckinRow[];
  sky: CoupleSky;
  myName: string;
  myAnimal: Animal;
  preview?: boolean;
  initialMinute: number;
  viewerTimezone: string;
  previewTime?: string;
  musicLibrary: LibraryTrack[];
  partner: { name: string; animal: Animal; timezone: string } | null;
  /** Care messages the viewer may read, and the partner's check-in that may invite an answer. */
  cares: CareRow[];
  partnerCheckin: PartnerCheckin | null;
  /** When the viewer's own "need space" window ends, so a waiting message can appear then. */
  mySpaceUntil: string | null;
  /** Opens a zone drawer on load. Only the public preview page uses it. */
  initialZone?: WorldZone | null;
};

const initialDeleteState: DeleteMemoryState = { ok: false, error: null };

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20.3C7.2 16.8 3.9 13.4 3.9 9.9c0-2.6 2-4.6 4.4-4.6 1.5 0 2.9.8 3.7 2.1.8-1.3 2.2-2.1 3.7-2.1 2.4 0 4.4 2 4.4 4.6 0 3.5-3.3 6.9-8.1 10.4z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StarSticker({ id, category, bright }: { id: string; category: string; bright: boolean }) {
  const icon = memoryIcon(id);
  const rule = icon.evenodd ? "evenodd" : "nonzero";
  return (
    <svg viewBox="-2 -2 28 28" aria-hidden="true" className={`star-sticker${bright ? " is-bright" : ""}`}>
      <path d={icon.d} transform="translate(0.7 1.1)" fill="rgba(20, 10, 36, 0.38)" stroke="rgba(20, 10, 36, 0.38)" strokeWidth="3" strokeLinejoin="round" fillRule={rule} />
      <path d={icon.d} fill={categoryColor(category)} stroke={STICKER_INK} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" paintOrder="stroke" fillRule={rule} />
    </svg>
  );
}

function HouseIcon() {
  return (
    <svg viewBox="0 0 48 40" aria-hidden="true" className="universe-twin">
      <path d="M10 18h28v19H10z" fill="#fffaf0" />
      <path d="M5 20 24 5l19 15" fill="#f59c7c" />
      <path d="M20 37V27h8v10" fill="#d9a36f" />
      <path d="M24 31.5c-2-1.6-3.4-2.8-3.4-4.2 0-1 .8-1.8 1.8-1.8.7 0 1.3.4 1.6.9.3-.5.9-.9 1.6-.9 1 0 1.8.8 1.8 1.8 0 1.4-1.4 2.6-3.4 4.2z" fill="#ff6d97" stroke="none" />
    </svg>
  );
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

function ageLine(age: RelationshipAge): string {
  const days = age.daysTogether.toLocaleString("en-US");
  if (!age.nextAnniversary) return `${days} days together`;
  if (age.nextAnniversary.daysAway === 0) {
    const years = age.nextAnniversary.number;
    return `${days} days together — happy anniversary, ${years} ${years === 1 ? "year" : "years"} today`;
  }
  const daysAway = age.nextAnniversary.daysAway;
  return `${days} days together · next anniversary in ${daysAway} ${daysAway === 1 ? "day" : "days"}`;
}

function categoryLabel(category: string): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

function capsuleLabel(capsule: UniverseCapsule): string {
  if (capsule.title) return capsule.title;
  if (capsule.canOpen) return "Ready to open";
  return `Locked until ${formatDate(capsule.unlockDate)}`;
}

export function UniverseView({
  coupleId,
  userId,
  memories,
  capsules,
  moments,
  milestones,
  quests,
  trips,
  dreams,
  constellations,
  cosmicEvents,
  skyEvent,
  age,
  canInvite,
  initialSelectedId,
  initialCapsuleId,
  initialMomentId,
  initialMoonId,
  initialQuestId,
  initialTripId,
  initialDreamId,
  initialConstellationId,
  today,
  checkins,
  sky,
  myName,
  myAnimal,
  preview = false,
  initialMinute,
  viewerTimezone,
  previewTime,
  musicLibrary,
  partner,
  cares,
  partnerCheckin,
  mySpaceUntil,
  initialZone,
}: Props) {
  const router = useRouter();
  const initialSelection: Selection = initialSelectedId
    ? { kind: "star", id: initialSelectedId }
    : initialCapsuleId
      ? { kind: "capsule", id: initialCapsuleId }
      : initialMomentId
        ? { kind: "moment", id: initialMomentId }
        : initialMoonId
          ? { kind: "moon", id: initialMoonId }
          : initialQuestId
            ? { kind: "quest", id: initialQuestId }
            : initialTripId
              ? { kind: "trip", id: initialTripId }
              : initialDreamId
                ? { kind: "dream", id: initialDreamId }
                : initialConstellationId
                ? { kind: "constellation", id: initialConstellationId }
                : null;
  const [selected, setSelected] = useState<Selection>(initialSelection);
  const [seenSelection, setSeenSelection] = useState(initialSelection?.id ?? null);
  const [bornId, setBornId] = useState<string | null>(initialSelection?.id ?? null);
  const [cheer, setCheer] = useState<PetCheer | null>(initialSelectedId ? "memory" : null);
  const [chosenAnimal, setChosenAnimal] = useState<Animal | null>(null);
  const myCurrentAnimal = chosenAnimal ?? myAnimal;
  const knownIds = useRef<Set<string> | null>(null);
  const seenCheckins = useRef<string | null>(null);
  const [zone, setZone] = useState<WorldZone | null>(initialZone ?? null);
  const zoneTrigger = useRef<HTMLElement | null>(null);
  const [quickMoodOpen, setQuickMoodOpen] = useState(false);
  const [checkinPreset, setCheckinPreset] = useState<string>();
  const [previewMood, setPreviewMood] = useState<string>();

  const toggleZone = (next: WorldZone) => {
    if (zone === next) {
      closeZone();
      return;
    }
    if (document.activeElement instanceof HTMLElement) zoneTrigger.current = document.activeElement;
    setZone(next);
  };

  const closeZone = () => {
    setZone(null);
    setCheckinPreset(undefined);
    const trigger = zoneTrigger.current;
    zoneTrigger.current = null;
    if (trigger?.isConnected) window.requestAnimationFrame(() => trigger.focus());
  };

  const openDetail = (next: Exclude<Selection, null>) => {
    setSelected(next);
    setZone(null);
  };

  const selectionKey = initialSelection?.id ?? null;
  // A new ?star= or ?capsule= target opens its dialog without waiting for an effect.
  if (selectionKey !== seenSelection) {
    setSeenSelection(selectionKey);
    if (initialSelection) setSelected(initialSelection);
  }

  useEffect(() => {
    const ids = [
      ...memories.map((memory) => memory.id),
      ...capsules.map((capsule) => capsule.id),
      ...moments.filter((moment) => moment.status === "complete").map((moment) => moment.id),
      ...milestones.filter((milestone) => milestone.kind === "anniversary").map((milestone) => milestone.id),
      ...quests.filter((quest) => quest.status === "complete").map((quest) => quest.id),
      ...trips.filter((trip) => trip.significant).map((trip) => trip.id),
    ];
    if (knownIds.current) {
      const fresh = ids.find((id) => !knownIds.current?.has(id));
      if (fresh) {
        setBornId(fresh);
        setCheer("memory");
      }
    }
    knownIds.current = new Set(ids);
  }, [memories, capsules, moments, milestones, quests, trips]);

  useEffect(() => {
    if (!bornId) return;
    const timer = window.setTimeout(() => setBornId(null), 1500);
    return () => window.clearTimeout(timer);
  }, [bornId]);

  useEffect(() => {
    const signature = checkins
      .filter((row) => row.localDate === today)
      .map((row) => `${row.authorUserId}:${row.mood}:${row.note ?? ""}`)
      .join("|");
    if (seenCheckins.current !== null && seenCheckins.current !== signature) setCheer("checkin");
    seenCheckins.current = signature;
  }, [checkins, today]);

  useEffect(() => {
    if (!cheer) return;
    const timer = window.setTimeout(() => setCheer(null), 1600);
    return () => window.clearTimeout(timer);
  }, [cheer]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`universe-${coupleId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "cosmic_objects", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "daily_checkins", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "capsules", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "memory_photos", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "same_moments", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "same_moment_submissions", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "milestones", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "quests", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "quest_submissions", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "trips", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "trip_memories", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "constellations", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "constellation_members",
          filter: `couple_id=eq.${coupleId}`,
        },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "cosmic_events", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "future_dreams", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "checkin_cares", filter: `couple_id=eq.${coupleId}` },
        () => router.refresh(),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [coupleId, router]);

  // A message left for the end of my space does not exist for me until then, and nothing announces
  // it. When the window ends, load the page again so it can appear.
  useEffect(() => {
    if (!mySpaceUntil) return;
    const wait = new Date(mySpaceUntil).getTime() - Date.now();
    if (wait <= 0 || wait > 25 * 60 * 60 * 1000) return;
    const timer = window.setTimeout(() => router.refresh(), wait + 1500);
    return () => window.clearTimeout(timer);
  }, [mySpaceUntil, router]);

  const selectedMemory = selected?.kind === "star"
    ? memories.find((memory) => memory.id === selected.id) ?? null
    : null;
  const selectedCapsule = selected?.kind === "capsule"
    ? capsules.find((capsule) => capsule.id === selected.id) ?? null
    : null;
  const selectedMoment = selected?.kind === "moment"
    ? moments.find((moment) => moment.id === selected.id) ?? null
    : null;
  const selectedMilestone = selected?.kind === "moon"
    ? milestones.find((milestone) => milestone.id === selected.id) ?? null
    : null;
  const selectedQuest = selected?.kind === "quest"
    ? quests.find((quest) => quest.id === selected.id) ?? null
    : null;
  const selectedTrip = selected?.kind === "trip"
    ? trips.find((trip) => trip.id === selected.id) ?? null
    : null;
  const selectedDream = selected?.kind === "dream"
    ? dreams.find((dream) => dream.id === selected.id) ?? null
    : null;
  const selectedConstellation = selected?.kind === "constellation"
    ? constellations.find((row) => row.id === selected.id) ?? null
    : null;
  const isAnniversary = age.nextAnniversary?.daysAway === 0;

  const closeDetail = () => {
    setSelected(null);
    if (
      window.location.search.includes("star=")
      || window.location.search.includes("capsule=")
      || window.location.search.includes("moment=")
      || window.location.search.includes("moon=")
      || window.location.search.includes("quest=")
      || window.location.search.includes("trip=")
      || window.location.search.includes("dream=")
      || window.location.search.includes("constellation=")
    ) {
      window.history.replaceState(null, "", "/universe");
    }
  };

  const flowers = memories.slice(0, GARDEN_CAPACITY).map((memory) => ({
    memoryId: memory.id,
    title: memory.title,
    category: memory.category,
    icon: memory.icon,
    importance: memory.importance,
    bright: memory.importance >= 8,
  }));
  const boardNotes: BoardNote[] = [
    ...trips.filter((trip) => trip.significant).map(() => "trip" as const),
    ...dreams.filter((dream) => dream.status !== "completed").map(() => "dream" as const),
    ...quests.filter((quest) => quest.status === "open").map(() => "quest" as const),
  ];

  const openMoment = moments.some((moment) => moment.status === "open");
  const openQuest = quests.some((quest) => quest.status === "open");
  const readyCapsules = capsules.filter((capsule) => capsule.canOpen && !capsule.openedAt).length;
  const dots: Partial<Record<WorldZone, string>> = {};
  if (openMoment) dots.pond = "a Same Moment is open";
  if (openQuest) dots.plans = "a quest is open";
  if (readyCapsules > 0) dots.mailbox = readyCapsules === 1 ? "a capsule is ready" : `${readyCapsules} capsules are ready`;
  const isEmpty = memories.length === 0 && capsules.length === 0;
  const todaysCheckins = checkins.filter((row) => row.localDate === today);
  const { minute, period, activityTime } = useYardClock(initialMinute, viewerTimezone, previewTime);
  const activity = choosePetActivity(period, activityTime, minute, capsules);
  const me = {
    name: myName,
    animal: myCurrentAnimal,
    mood: previewMood ?? todaysCheckins.find((row) => row.isMine)?.mood ?? null,
  };
  const them = partner
    ? {
        name: partner.name,
        animal: partner.animal,
        mood: todaysCheckins.find((row) => !row.isMine)?.mood ?? null,
      }
    : null;
  const gardenPets = gardenPetMode(period, previewTime ?? wallClock(minute, viewerTimezone));

  return (
    <div className="universe-shell" data-zone={zone ?? "none"}>
      <h1 className="sr-only">Our home</h1>
      <div className="universe-stage">
        <HomeScene
          period={period}
          activity={activity}
          flowers={flowers}
          extraMemories={Math.max(0, memories.length - flowers.length)}
          boardNotes={boardNotes}
          sky={sky}
          me={me}
          them={them}
          celebration={skyEvent}
          activeZone={zone}
          selectedMemoryId={selected?.kind === "star" ? selected.id : null}
          bornId={bornId}
          cheer={cheer}
          mailReady={readyCapsules > 0}
          gardenPets={gardenPets}
          onZone={toggleZone}
          onMood={() => setQuickMoodOpen(true)}
          onMemory={(id) => openDetail({ kind: "star", id })}
        />
      </div>

      <div className="world-hud">
        <button
          type="button"
          className={`universe-age-chip${isAnniversary ? " is-anniversary" : ""}`}
          onClick={() => toggleZone("home")}
        >
          <HeartIcon />
          {ageLine(age)}
        </button>
        {partner && <PartnerClock minute={minute} name={partner.name} timeZone={partner.timezone} />}
        <MusicPlayer library={musicLibrary} />
        {skyEvent && (
          <p className="cosmic-event-banner">
            {cosmicEventLabel(skyEvent)} at home today
          </p>
        )}
      </div>

      {isEmpty && !zone && (
        <section className="universe-empty-overlay" aria-labelledby="universe-title">
          <div className="universe-empty-card">
            <HouseIcon />
            <h2 id="universe-title">Your little home begins here.</h2>
            {canInvite ? (
              <Link className="primary-button universe-action" href="/couple/invite">Invite your partner</Link>
            ) : (
              <p className="universe-note">Plant a first memory and watch your garden start to bloom.</p>
            )}
          </div>
        </section>
      )}

      <CareBox coupleId={coupleId} partner={partnerCheckin} cares={cares} />

      <div className="world-dock-wrap">
        <WorldDock activeZone={zone} dots={dots} onZone={toggleZone} />
      </div>

      {zone && (
        <ZoneDrawer zone={zone} onClose={closeZone}>
          {zone === "pond" && (
            <>
              <CheckInPanel
                key={checkinPreset ?? "checkin"}
                coupleId={coupleId}
                today={today}
                checkins={checkins}
                animals={{ me: myCurrentAnimal, them: partner?.animal ?? null }}
                initialMood={checkinPreset}
              />
              <SameMomentPanel
                coupleId={coupleId}
                userId={userId}
                moments={moments}
                selectedId={selected?.kind === "moment" ? selected.id : null}
                onSelect={(id) => (id ? openDetail({ kind: "moment", id }) : setSelected(null))}
              />
            </>
          )}
          {zone === "garden" && (
            <>
              <Link className="primary-button zone-action" href="/memory/new">
                <span aria-hidden="true">✿</span> Plant a memory
              </Link>
              <section className="zone-section" aria-labelledby="garden-memories-heading">
                <div className="zone-section-head">
                  <h3 id="garden-memories-heading">Our memories</h3>
                  <span className="zone-count">{memories.length}</span>
                </div>
                {memories.length === 0 ? (
                  <p className="zone-empty">Nothing planted yet. Your first memory grows the first flower.</p>
                ) : (
                  <ul className="star-list">
                    {memories.map((memory) => (
                      <li key={memory.id}>
                        <button
                          type="button"
                          className="star-option"
                          aria-current={selected?.kind === "star" && memory.id === selected.id ? "true" : undefined}
                          onClick={() => openDetail({ kind: "star", id: memory.id })}
                        >
                          <StarSticker
                            id={memory.icon}
                            category={memory.category}
                            bright={memory.star?.type === "BRIGHT_STAR"}
                          />
                          <span className="star-option-text">
                            <span className="star-option-title">{memory.title}</span>
                            <span className="star-option-meta">
                              {formatDate(memory.memoryDate)} · {categoryLabel(memory.category)}
                              {memory.photos.length > 0 ? ` · ${memory.photos.length} ${memory.photos.length === 1 ? "photo" : "photos"}` : ""}
                            </span>
                          </span>
                          {memory.photos[0]?.thumbUrl && (
                            <img className="star-thumb" src={memory.photos[0].thumbUrl} alt="" />
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <ConstellationPanel
                constellations={constellations}
                selectedId={selected?.kind === "constellation" ? selected.id : null}
                onSelect={(id) => (id ? openDetail({ kind: "constellation", id }) : setSelected(null))}
              />
            </>
          )}
          {zone === "plans" && (
            <>
              <QuestPanel
                coupleId={coupleId}
                userId={userId}
                quests={quests}
                selectedId={selected?.kind === "quest" ? selected.id : null}
                onSelect={(id) => (id ? openDetail({ kind: "quest", id }) : setSelected(null))}
              />
              <TripPanel
                trips={trips}
                selectedId={selected?.kind === "trip" ? selected.id : null}
                onSelect={(id) => (id ? openDetail({ kind: "trip", id }) : setSelected(null))}
              />
              <DreamPanel
                dreams={dreams}
                selectedId={selected?.kind === "dream" ? selected.id : null}
                onSelect={(id) => (id ? openDetail({ kind: "dream", id }) : setSelected(null))}
              />
              <MilestonesPanel
                milestones={milestones}
                selectedId={selected?.kind === "moon" ? selected.id : null}
                onSelect={(id) => (id ? openDetail({ kind: "moon", id }) : setSelected(null))}
              />
              <CosmicEventsPanel events={cosmicEvents} />
            </>
          )}
          {zone === "home" && (
            <section className="home-card" aria-label="Our days">
              <p className="home-days">
                <span className="home-days-number">{age.daysTogether.toLocaleString("en-US")}</span>
                <span className="home-days-label">{age.daysTogether === 1 ? "day together" : "days together"}</span>
              </p>
              <p className="home-next">
                {!age.nextAnniversary
                  ? "Your story is just starting."
                  : age.nextAnniversary.daysAway === 0
                    ? `Happy anniversary — ${age.nextAnniversary.number} ${age.nextAnniversary.number === 1 ? "year" : "years"} today.`
                    : `Anniversary ${age.nextAnniversary.number} in ${age.nextAnniversary.daysAway} ${age.nextAnniversary.daysAway === 1 ? "day" : "days"}.`}
              </p>
              <AnimalPicker initial={myCurrentAnimal} onChange={setChosenAnimal} />
              <div className="home-links">
                {canInvite && (
                  <Link className="primary-button zone-action" href="/couple/invite">Invite your partner</Link>
                )}
                <Link className="zone-link" href="/couple/settings">Couple settings</Link>
              </div>
            </section>
          )}
          {zone === "mailbox" && (
            <>
              <Link className="primary-button zone-action" href="/capsule/new">
                <span aria-hidden="true">✉</span> Seal a time capsule
              </Link>
              <section className="zone-section" aria-labelledby="mailbox-capsules-heading">
                <div className="zone-section-head">
                  <h3 id="mailbox-capsules-heading">Time capsules</h3>
                  <span className="zone-count">{capsules.length}</span>
                </div>
                {capsules.length === 0 ? (
                  <p className="zone-empty">No capsules yet. A sealed message waits here until its day.</p>
                ) : (
                  <ul className="star-list">
                    {capsules.map((capsule) => (
                      <li key={capsule.id}>
                        <button
                          type="button"
                          className="star-option"
                          aria-current={selected?.kind === "capsule" && capsule.id === selected.id ? "true" : undefined}
                          onClick={() => openDetail({ kind: "capsule", id: capsule.id })}
                        >
                          <span className={`capsule-mark is-${capsule.openedAt ? "open" : capsule.canOpen ? "ready" : "locked"}`} aria-hidden="true" />
                          <span className="star-option-text">
                            <span className="star-option-title">{capsuleLabel(capsule)}</span>
                            <span className="star-option-meta">
                              {capsule.openedAt ? `Opened ${formatDate(capsule.openedAt.slice(0, 10))}` : `Unlocks ${formatDate(capsule.unlockDate)}`}
                              {" · "}sealed by {capsule.creatorName}
                            </span>
                          </span>
                          {capsule.image?.thumbUrl && <img className="star-thumb" src={capsule.image.thumbUrl} alt="" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </ZoneDrawer>
      )}

      {quickMoodOpen && (
        <QuickMoodDialog mood={me.mood} onClose={() => setQuickMoodOpen(false)}
          onSave={preview ? async (mood) => {
            setPreviewMood(mood);
            return { error: null };
          } : saveQuickMood}
          onFullCheckin={(mood) => {
            setCheckinPreset(mood);
            setQuickMoodOpen(false);
            setZone("pond");
          }} />
      )}
      {selectedMemory && <MemoryDialog memory={selectedMemory} onClose={closeDetail} />}
      {selectedCapsule && <CapsuleDialog capsule={selectedCapsule} onClose={closeDetail} />}
      {selectedMoment && <SameMomentDialog moment={selectedMoment} onClose={closeDetail} />}
      {selectedMilestone && <MoonDialog milestone={selectedMilestone} onClose={closeDetail} />}
      {selectedQuest && <QuestDialog quest={selectedQuest} onClose={closeDetail} />}
      {selectedTrip && (
        <TripDialog
          trip={selectedTrip}
          availableMemories={memories.map((memory) => ({
            id: memory.id,
            title: memory.title,
            memoryDate: memory.memoryDate,
          }))}
          onClose={closeDetail}
        />
      )}
      {selectedDream && (
        <DreamDialog
          dream={selectedDream}
          onClose={closeDetail}
          onOpenMemory={(memoryId) => openDetail({ kind: "star", id: memoryId })}
        />
      )}
      {selectedConstellation && (
        <ConstellationDialog
          constellation={selectedConstellation}
          availableMemories={memories.map((memory) => ({
            id: memory.id,
            title: memory.title,
            memoryDate: memory.memoryDate,
          }))}
          onClose={closeDetail}
        />
      )}
    </div>
  );
}

function MoonDialog({
  milestone,
  onClose,
}: {
  milestone: UniverseMilestone;
  onClose: () => void;
}) {
  const copy =
    milestone.kind === "anniversary"
      ? `Year ${milestone.key} together, kept here at home.`
      : `${milestone.key} days written into your shared history.`;
  return (
    <ModalDialog onClose={onClose}>
      <div className="memory-dialog-body">
        <div className="memory-dialog-head">
          <span className={`milestones-mark is-${milestone.kind} moon-dialog-mark`} aria-hidden="true" />
          <h2>{milestone.title}</h2>
        </div>
        <p className="memory-dialog-meta">Reached {formatDate(milestone.reachedOn)}</p>
        <p className="memory-dialog-description">{copy}</p>
        <div className="memory-dialog-actions">
          <button type="button" className="primary-button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}

function PhotoStrip({ photos }: { photos: UniverseMemory["photos"] }) {
  const [fullUrl, setFullUrl] = useState<string | null>(null);
  const [fullError, setFullError] = useState<string | null>(null);

  if (photos.length === 0) return null;
  return (
    <>
      <ul className="photo-grid">
        {photos.map((photo, index) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={async () => {
                setFullError(null);
                const { data, error } = await createClient()
                  .storage.from("universe-media")
                  .createSignedUrl(photo.fullPath, 120);
                if (error || !data?.signedUrl) setFullError("Could not open this photo.");
                else setFullUrl(data.signedUrl);
              }}
            >
              {photo.thumbUrl ? <img src={photo.thumbUrl} alt={`Photo ${index + 1} from this memory`} /> : <span>Photo</span>}
            </button>
          </li>
        ))}
      </ul>
      {fullError && <p className="form-error" role="alert">{fullError}</p>}
      {fullUrl && (
        <div className="photo-full-wrap">
          <button type="button" className="text-button" onClick={() => setFullUrl(null)}>Close photo</button>
          <img src={fullUrl} alt="Full size memory photo" />
        </div>
      )}
    </>
  );
}

function MemoryDialog({ memory, onClose }: { memory: UniverseMemory; onClose: () => void }) {
  const [state, formAction, pending] = useActionState(deleteMemory, initialDeleteState);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (state.ok) onClose();
  }, [state.ok, onClose]);

  return (
    <ModalDialog labelledBy="memory-dialog-title" onClose={onClose}>
      <article className="memory-dialog-body">
        <div className="memory-dialog-head">
          <StarSticker id={memory.icon} category={memory.category} bright={memory.star?.type === "BRIGHT_STAR"} />
          <h2 id="memory-dialog-title">{memory.title}</h2>
          <button type="button" className="text-button" onClick={onClose}>
            Close
          </button>
        </div>
        <p className="memory-dialog-meta">
          {formatDate(memory.memoryDate)} · saved by {memory.authorName}
          <HeartIcon />
        </p>
        <div className="memory-chip-row">
          <span className="memory-chip">{categoryLabel(memory.category)}</span>
          <span className="memory-chip">Importance {memory.importance}/10</span>
          {memory.star?.type === "BRIGHT_STAR" && <span className="memory-chip is-bright">Favorite</span>}
          <span className="memory-chip">{memoryIcon(memory.icon).label}</span>
        </div>
        {memory.description && <p className="memory-dialog-description">{memory.description}</p>}
        <PhotoStrip photos={memory.photos} />
        {memory.locationText && (
          <p className="memory-dialog-location">Location: {memory.locationText}</p>
        )}
        {memory.isAuthor && (
          <div className="memory-dialog-actions">
            <Link className="text-button" href={`/memory/${memory.id}/edit`}>Edit memory</Link>
            {confirming ? (
              <form action={formAction}>
                <input type="hidden" name="memory_id" value={memory.id} />
                <button type="submit" className="text-button danger-button" disabled={pending}>
                  {pending ? "Deleting…" : "Confirm delete"}
                </button>
                <button type="button" className="text-button" onClick={() => setConfirming(false)}>
                  Keep it
                </button>
              </form>
            ) : (
              <button type="button" className="text-button danger-button" onClick={() => setConfirming(true)}>
                Delete memory
              </button>
            )}
          </div>
        )}
        {state.error && <p className="form-error" role="alert">{state.error}</p>}
      </article>
    </ModalDialog>
  );
}

function CapsuleDialog({ capsule, onClose }: { capsule: UniverseCapsule; onClose: () => void }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [fullUrl, setFullUrl] = useState<string | null>(null);

  const locked = !capsule.title;
  return (
    <ModalDialog labelledBy="capsule-dialog-title" onClose={onClose}>
      <article className="memory-dialog-body">
        <div className="memory-dialog-head">
          <span className={`capsule-mark is-${capsule.openedAt ? "open" : capsule.canOpen ? "ready" : "locked"}`} aria-hidden="true" />
          <h2 id="capsule-dialog-title">{locked ? `Locked until ${formatDate(capsule.unlockDate)}` : capsule.title}</h2>
          <button type="button" className="text-button" onClick={onClose}>Close</button>
        </div>
        <p className="memory-dialog-meta">Sealed by {capsule.creatorName}</p>
        {locked ? (
          <p className="memory-dialog-description">Locked until {formatDate(capsule.unlockDate)}.</p>
        ) : (
          <>
            <p className="memory-dialog-description">{capsule.message}</p>
            {capsule.image?.thumbUrl && (
              <button
                type="button"
                className="photo-open"
                onClick={async () => {
                  const { data } = await createClient().storage.from("universe-media").createSignedUrl(capsule.image!.fullPath, 120);
                  if (data?.signedUrl) setFullUrl(data.signedUrl);
                  else setError("Could not open this photo.");
                }}
              >
                <img src={capsule.image.thumbUrl} alt="Capsule photo" />
              </button>
            )}
            {fullUrl && <img className="photo-full" src={fullUrl} alt="Full size capsule photo" />}
          </>
        )}
        <div className="memory-dialog-actions">
          {capsule.canOpen && (
            <button
              type="button"
              className="primary-button"
              disabled={pending}
              onClick={async () => {
                setPending(true);
                const opened = await openCapsule(capsule.id);
                setPending(false);
                if (opened.error) setError(opened.error);
                else router.refresh();
              }}
            >
              {pending ? "Opening…" : "Open capsule"}
            </button>
          )}
          {capsule.isCreator && !capsule.openedAt && (
            <button
              type="button"
              className="text-button danger-button"
              disabled={pending}
              onClick={async () => {
                setPending(true);
                const removed = await deleteCapsule(capsule.id);
                if (removed.error) {
                  setError(removed.error);
                  setPending(false);
                } else onClose();
              }}
            >
              {pending ? "Removing…" : "Remove sealed capsule"}
            </button>
          )}
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
      </article>
    </ModalDialog>
  );
}
