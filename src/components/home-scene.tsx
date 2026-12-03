"use client";

import { useEffect, useState } from "react";
import { poseForMood, type CoupleSky, type SkyWeather } from "@/features/checkin/weather";
import type { YardPeriod } from "@/features/couple/daylight";
import { memoryIcon, type MemoryIconId } from "@/features/memory/icons";
import { categoryColor } from "@/features/memory/palette";
import { GardenPets } from "./garden-pets";
import type { Animal } from "@/features/pets/animals";
import { activityStyle, canShowPetActivity, describeActivity, type PetActivity } from "@/features/pets/activity";
import type { GardenPetMode } from "@/features/pets/garden";
import { describePair, directPair, directSolo, type PairScene, type Who } from "@/features/pets/scene";
import { Pet, type PetCheer } from "./pet";
import { PetActivityArt } from "./pet-activity-art";
import { ZONE_LABELS, type WorldZone } from "./world-zones";

const VIEW_W = 640;
const VIEW_H = 440;

type Box = { x: number; y: number; w: number; h: number };

const HOTSPOTS: Record<WorldZone, Box> = {
  plans: { x: 92, y: 84, w: 124, h: 140 },
  home: { x: 232, y: 40, w: 176, h: 182 },
  mailbox: { x: 412, y: 168, w: 56, h: 100 },
  garden: { x: 36, y: 240, w: 258, h: 124 },
  pond: { x: 344, y: 262, w: 256, h: 120 },
};

const YARD_ZONES: WorldZone[] = ["plans", "home", "mailbox", "garden", "pond"];

/** Flower slots on the garden bed, front row last so it overlaps the back row. */
const FLOWER_SLOTS = [
  [74, 286], [110, 282], [146, 280], [182, 280], [218, 282], [254, 286],
  [92, 318], [128, 316], [164, 315], [200, 316], [236, 318],
] as const;

export const GARDEN_CAPACITY = FLOWER_SLOTS.length;

const TUFTS = [
  [64, 380], [140, 398], [212, 404], [420, 402], [500, 396], [574, 372],
  [40, 250], [604, 262], [236, 236], [404, 236],
] as const;

const BLOOMS = [
  [288, 384, "#ff8fab"], [362, 396, "#ffd23a"], [586, 330, "#b9a8ff"],
  [52, 342, "#8fd3ff"], [414, 244, "#ff8fab"], [226, 230, "#ffd23a"],
] as const;

const PICKETS = Array.from({ length: 22 }, (_, i) => 52 + i * 25);

const CONFETTI = ["#ff8fab", "#ffd23a", "#8fd3ff", "#a8e6a0", "#b9a8ff"];

export type GardenFlower = {
  memoryId: string;
  title: string;
  category: string;
  icon: string;
  importance: number;
  bright: boolean;
};

const PETALS = {
  heart: { count: 5, path: "M0 1C-3-3-9-6-8-11C-7-15-2-16 0-12C2-16 7-15 8-11C9-6 3-3 0 1Z" },
  round: { count: 5, path: "M0 1C-8-2-10-12-5-15C-1-18 5-17 7-13C10-7 6-2 0 1Z" },
  pointed: { count: 7, path: "M0 1C-7-5-6-11 0-17C6-11 7-5 0 1Z" },
  spoon: { count: 9, path: "M0 1C-3-4-7-10-4-14Q0-19 4-14C7-10 3-4 0 1Z" },
  scallop: { count: 6, path: "M0 1C-6-1-11-8-7-12Q-7-17-2-16Q2-19 5-15C11-11 7-4 0 1Z" },
} as const;

const ICON_PETALS: Record<MemoryIconId, keyof typeof PETALS> = {
  heart: "heart", ring: "heart",
  coffee: "round", smile: "round", home: "round",
  plane: "pointed", star: "pointed", spark: "pointed",
  sun: "spoon", flower: "spoon", camera: "spoon",
  moon: "scallop", music: "scallop", letter: "scallop",
};

export type BoardNote = "trip" | "dream" | "quest";

function pct(value: number, total: number) {
  return `${(value / total) * 100}%`;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

export type Companion = {
  name: string;
  animal: Animal;
  /** Today's mood, or null when they have not checked in. */
  mood: string | null;
};

function PondPets({
  me,
  them,
  scene,
  activity,
  cheer,
  reduced,
  onMood,
}: {
  me: Companion;
  them: Companion | null;
  scene: PairScene;
  activity: PetActivity | null;
  cheer: PetCheer | null;
  reduced: boolean;
  onMood: () => void;
}) {
  const pets: { who: Who; companion: Companion }[] = [{ who: "me", companion: me }];
  if (them) pets.push({ who: "them", companion: them });
  const caption = activity
    ? pets.map(({ companion }) => describeActivity(companion.name, activity, companion.mood)).join(" ")
    : describePair(scene, { me: me.name, them: them?.name ?? "Your partner" });
  return (
    <div className="home-pets" data-act={activity ? "activity" : scene.act} data-activity={activity ?? undefined}>
      <p className="sr-only" role="status">{caption}</p>
      {pets.map(({ who, companion }) => {
        const style = activity ? activityStyle(activity, companion.mood) : "none";
        const moodPose = activity ? poseForMood(companion.mood) : scene.poses[who];
        const pose = style === "doze" ? "rest" : style === "bob" ? "bounce" : moodPose;
        return (
          <div
            key={who}
            className="pet-slot"
            data-who={who}
            data-slot={scene.primary === who ? "primary" : "other"}
          >
            <div className="pet-flip">
              <Pet animal={companion.animal}
                pose={reduced && pose === "look" ? "still" : pose}
                cheer={reduced ? null : cheer}
              />
            </div>
            {activity && <PetActivityArt activity={activity} />}
            {who === "me" && (
              <button type="button" className="pet-mood-trigger" aria-label="Choose today’s mood"
                aria-haspopup="dialog" onClick={onMood} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function FlowerArt({
  color,
  bright,
  iconId,
  importance,
}: {
  color: string;
  bright: boolean;
  iconId: string;
  importance: number;
}) {
  const icon = memoryIcon(iconId);
  const rule = icon.evenodd ? "evenodd" : "nonzero";
  const { count, path } = PETALS[ICON_PETALS[icon.id]];
  const bloomScale = 0.72 + (Math.max(1, Math.min(10, importance)) - 1) * 0.031;

  return (
    <svg viewBox="-20 -44 40 48" aria-hidden="true" className="flower-art">
      <ellipse cx="0" cy="2" rx="8" ry="1.8" fill="#775035" opacity=".23" />
      <path className="flower-stem" d="M0 2Q3-8 0-22" />
      <path className="flower-leaf" d="M1-4Q-9-3-11-12Q-2-13 1-4Z" />
      <path className="flower-leaf flower-leaf-b" d="M1-9Q3-16 10-16Q9-9 1-9Z" />
      <g transform={`translate(0 -23) scale(${bloomScale})`}>
        {Array.from({ length: count }, (_, i) => (
          <g key={i} transform={`rotate(${i * (360 / count)})`}>
            <path className="flower-petal" d={path} fill={color} />
            <path className="flower-gloss" d="M-2.8-11.3Q-2.2-13.2 0-13.7" />
          </g>
        ))}
        <circle className="flower-face" cy=".7" r="8" fill={bright ? "#ffedab" : "#fff8e9"} />
        <path className="flower-icon" d={icon.d} transform="translate(-7.5 -6.8) scale(.625)" fillRule={rule} />
        <g className="flower-blush">
          <ellipse cx="-5.7" cy="3.5" rx="1.3" ry=".7" />
          <ellipse cx="5.7" cy="3.5" rx="1.3" ry=".7" />
        </g>
      </g>
      {bright && <path className="flower-sparkle" d="M14-36Q17-36 17-40Q17-36 20-36Q17-36 17-32Q17-36 14-36Z" />}
    </svg>
  );
}

export function HomeScene({
  period,
  activity,
  flowers,
  extraMemories,
  boardNotes,
  sky,
  me,
  them,
  celebration,
  activeZone,
  selectedMemoryId,
  bornId,
  cheer,
  mailReady,
  gardenPets,
  onZone,
  onMemory,
  onMood,
}: {
  period: YardPeriod;
  activity: PetActivity;
  flowers: GardenFlower[];
  extraMemories: number;
  boardNotes: BoardNote[];
  sky: CoupleSky;
  me: Companion;
  them: Companion | null;
  celebration: string | null;
  activeZone: WorldZone | null;
  selectedMemoryId: string | null;
  bornId: string | null;
  cheer: PetCheer | null;
  mailReady: boolean;
  gardenPets: GardenPetMode;
  onZone: (zone: WorldZone) => void;
  onMemory: (memoryId: string) => void;
  onMood: () => void;
}) {
  const [hovered, setHovered] = useState<WorldZone | null>(null);
  const reduced = useReducedMotion();
  const scene = them ? directPair(me.mood, them.mood) : directSolo(me.mood);
  const primaryMood = scene.primary === "them" ? them?.mood ?? null : me.mood;
  const ambient = canShowPetActivity(scene.act, primaryMood, cheer !== null) ? activity : null;
  const weather: SkyWeather = sky.tints.find((tint) => tint !== "quiet") ?? "quiet";
  const lit = (zone: WorldZone) => zone === activeZone || zone === hovered;
  const zoneClass = (zone: WorldZone) => `yard-zone${lit(zone) ? " is-lit" : ""}`;

  return (
    <div className="home-scene" data-weather={weather} data-period={period} role="group" aria-label="Your home: a house with a garden, a pond with your two animals, a mailbox, and a plans board">
      <div className="home-sky" aria-hidden="true">
        {period === "night" ? <span className="home-moon" /> : <span className="home-sun" />}
        <span className="home-cloud home-cloud-a" />
        <span className="home-cloud home-cloud-b" />
        <span className="home-cloud home-cloud-c" />
        <svg className="home-hills" viewBox="0 0 1200 300" preserveAspectRatio="none">
          <path className="home-hill-far" d="M0 120C160 60 300 70 460 110s300 30 440-20 240-40 300-10V300H0z" />
          <path className="home-hill-near" d="M0 170c200-60 360-40 560 0s420 30 640-20V300H0z" />
        </svg>
        {period === "night" && <div className="home-fireflies">
          {[[18, 59], [27, 72], [70, 71], [83, 55], [87, 67], [62, 57]].map(([x, y], i) => (
            <span key={x} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.65}s` }} />
          ))}
        </div>}
        {weather === "rain" && <span className="home-rain" />}
      </div>

      {celebration && (
        <div className="home-confetti" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              style={{
                left: `${(i * 37) % 100}%`,
                background: CONFETTI[i % CONFETTI.length],
                animationDelay: `${-((i * 0.7) % 5)}s`,
                animationDuration: `${4 + (i % 4)}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="home-yard-wrap">
        <div className="home-yard" data-mail={mailReady ? "ready" : "idle"}>
          <svg className="yard-art" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden="true">
            <defs>
              <radialGradient id="yard-lawn-fill" cx="0.5" cy="0.25" r="0.85">
                <stop offset="0" stopColor="#c6ecaa" />
                <stop offset="0.6" stopColor="#a6dc8c" />
                <stop offset="1" stopColor="#86c877" />
              </radialGradient>
              <linearGradient id="yard-water-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#9fe2fb" />
                <stop offset="1" stopColor="#4fb3e6" />
              </linearGradient>
              <linearGradient id="yard-roof-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f59c7c" />
                <stop offset="1" stopColor="#e2765a" />
              </linearGradient>
            </defs>

            <ellipse className="yard-shadow" cx="320" cy="400" rx="300" ry="34" />
            <path
              className="yard-lawn"
              d="M24 240C38 178 160 150 320 150s282 28 296 90c16 92-92 180-296 184C116 420 8 332 24 240z"
            />
            <path className="yard-lawn-light" d="M90 214c60-34 160-46 230-46s170 12 230 46c-70-18-150-26-230-26s-160 8-230 26z" />

            <path className="yard-fence-rail" d="M48 172H600M48 186H600" />
            {PICKETS.map((x) => (
              <path key={x} className="yard-picket" d={`M${x - 5} 198v-32l5-6 5 6v32z`} />
            ))}

            <g className="yard-tree">
              <rect className="yard-trunk" x="552" y="132" width="16" height="70" rx="5" />
              <circle className="yard-canopy" cx="532" cy="126" r="30" />
              <circle className="yard-canopy" cx="590" cy="122" r="30" />
              <circle className="yard-canopy" cx="562" cy="92" r="38" />
              <circle className="yard-canopy-light" cx="548" cy="80" r="12" />
              <circle className="yard-apple" cx="534" cy="118" r="4.5" />
              <circle className="yard-apple" cx="584" cy="104" r="4.5" />
              <circle className="yard-apple" cx="566" cy="134" r="4.5" />
            </g>

            <g className={zoneClass("plans")}>
              <ellipse className="zone-ring" cx="154" cy="158" rx="66" ry="74" />
              <path className="yard-post" d="M124 160v58M184 160v58" />
              <rect className="yard-board" x="102" y="94" width="104" height="72" rx="8" />
              <rect className="yard-board-inner" x="110" y="102" width="88" height="56" rx="4" />
              {(boardNotes.length > 0 ? boardNotes.slice(0, 4) : (["blank"] as const)).map((note, i) => (
                <g key={i} className={`yard-note is-${note}`} transform={`translate(${126 + (i % 2) * 40} ${110 + Math.floor(i / 2) * 24}) rotate(${i % 2 ? 5 : -6})`}>
                  <rect x="-14" y="0" width="28" height={note === "trip" ? 20 : 22} rx="2" />
                  <path d={note === "trip" ? "M-8 7h10M-8 12h14" : "M-8 8h16M-8 13h12"} />
                  <circle className="yard-pin" cx="0" cy="1" r="2.6" />
                </g>
              ))}
            </g>

            <g className={zoneClass("home")}>
              <ellipse className="zone-ring" cx="320" cy="140" rx="96" ry="96" />
              <rect className="yard-chimney" x="360" y="58" width="18" height="40" rx="2" />
              <circle className="yard-smoke" cx="369" cy="48" r="7" />
              <circle className="yard-smoke yard-smoke-b" cx="374" cy="34" r="9" />
              <circle className="yard-smoke yard-smoke-c" cx="368" cy="18" r="10" />
              <rect className="yard-wall" x="250" y="110" width="140" height="104" rx="6" />
              <path className="yard-roof" d="M234 120l86-74 86 74c4 4 1 10-4 10H238c-5 0-8-6-4-10z" />
              <circle className="yard-attic" cx="320" cy="96" r="10" />
              <path className="yard-mullion" d="M320 86v20M310 96h20" />
              <rect className="yard-window" x="262" y="134" width="30" height="28" rx="4" />
              <rect className="yard-window" x="348" y="134" width="30" height="28" rx="4" />
              <g className="yard-night-lantern">
                <path d="M375 174h12v5" fill="none" stroke="#573d51" strokeWidth="2" strokeLinecap="round" />
                <rect x="381" y="179" width="12" height="16" rx="4" fill="#ffe4a0" stroke="#573d51" strokeWidth="2" />
                <path d="M387 182v10" stroke="#d99455" strokeWidth="1.5" />
              </g>
              <path className="yard-mullion" d="M277 134v28M262 148h30M363 134v28M348 148h30" />
              <path className="yard-curtain" d="M264 136c6 6 6 14 2 24M290 136c-6 6-6 14-2 24" />
              <rect className="yard-planter" x="258" y="164" width="38" height="9" rx="3" />
              <circle className="yard-planter-bloom" cx="266" cy="162" r="4" />
              <circle className="yard-planter-bloom is-b" cx="277" cy="160" r="4" />
              <circle className="yard-planter-bloom" cx="288" cy="162" r="4" />
              <path className="yard-door" d="M304 214v-40c0-9 7-16 16-16s16 7 16 16v40z" />
              <circle className="yard-knob" cx="330" cy="192" r="2.2" />
              <path className="yard-heart" d="M320 178c-3-2.6-5-4.4-5-6.6 0-1.6 1.2-2.8 2.7-2.8 1 0 1.8.5 2.3 1.3.5-.8 1.3-1.3 2.3-1.3 1.5 0 2.7 1.2 2.7 2.8 0 2.2-2 4-5 6.6z" />
              <ellipse className="yard-step" cx="320" cy="218" rx="24" ry="6" />
              <path className="yard-bush" d="M232 214c-8-12 6-24 16-17 8-10 24-3 20 9 8 2 6 12-4 12h-28c-5 0-7-2-4-4z" />
              <path className="yard-bush" d="M392 214c-6-10 6-20 14-14 8-8 22-2 18 8 7 2 5 10-3 10h-26c-4 0-6-2-3-4z" />
            </g>

            <path className="yard-stone" d="M310 236c5-5 17-5 20 0 1 5-6 8-10 8s-11-3-10-8z" />
            <path className="yard-stone" d="M300 262c5-5 19-5 22 0 1 5-7 9-11 9s-12-4-11-9z" />
            <path className="yard-stone" d="M310 292c6-6 20-6 24 0 1 6-7 10-12 10s-13-4-12-10z" />
            <path className="yard-stone" d="M300 326c6-6 22-6 26 0 1 6-8 11-13 11s-14-5-13-11z" />
            <path className="yard-stone" d="M312 362c6-6 22-6 26 0 1 6-8 11-13 11s-14-5-13-11z" />

            <g className={zoneClass("mailbox")}>
              <ellipse className="zone-ring" cx="440" cy="222" rx="30" ry="50" />
              <rect className="yard-mail-post" x="436" y="204" width="8" height="58" rx="2" />
              <path className="yard-mailbox" d="M420 210v-16c0-10 9-18 20-18s20 8 20 18v16z" />
              <path className="yard-mail-slot" d="M428 198h24" />
              <g className="yard-flag">
                <rect className="yard-flag-pole" x="460" y="182" width="3.5" height="22" rx="1" />
                <path className="yard-flag-cloth" d="M463.5 182h14l-3.5 5 3.5 5h-14z" />
              </g>
            </g>

            <g className={zoneClass("garden")}>
              <ellipse className="zone-ring" cx="165" cy="300" rx="132" ry="64" />
              <path
                className="yard-soil"
                d="M44 300c0-26 40-46 120-46s122 20 122 46-42 50-122 50S44 326 44 300z"
              />
              <path className="yard-furrow" d="M64 290c60-14 140-14 200 0" />
              <path className="yard-furrow" d="M60 312c64-12 144-12 208 0" />
              <path className="yard-furrow" d="M74 332c56-8 124-8 180 0" />
              <path className="yard-garden-fence" d="M40 352c40 16 210 16 252 0" />
              {[52, 92, 132, 172, 212, 252, 284].map((x) => (
                <path key={x} className="yard-garden-stake" d={`M${x} ${358 + Math.sin(((x - 40) / 252) * Math.PI) * 6}v-14`} />
              ))}
              <path className="yard-watering-can" d="M262 236h20l3 16h-26zM282 240l12-6M259 241c-5 0-7 6-2 8" />
            </g>

            <g className={zoneClass("pond")}>
              <ellipse className="zone-ring" cx="470" cy="322" rx="132" ry="60" />
              <ellipse className="yard-bank" cx="470" cy="326" rx="124" ry="50" />
              <ellipse className="yard-pond" cx="470" cy="322" rx="112" ry="42" />
              <ellipse className="yard-pond-light" cx="446" cy="310" rx="64" ry="12" />
              <path className="yard-ripple" d="M386 326c10 7 22 10 34 10" />
              <path className="yard-ripple yard-ripple-late" d="M520 336c12 0 24-4 34-10" />
              <path className="yard-lily" d="M392 306c7-7 21-7 26 0-5 7-19 7-26 0z" />
              <path className="yard-lily" d="M540 316c6-6 18-6 22 0-4 6-16 6-22 0z" />
              <circle className="yard-lily-bloom" cx="405" cy="303" r="3.5" />
              <path className="yard-reed" d="M574 300c-2-14 0-26 4-36M584 304c0-12 2-22 6-30M566 306c-4-10-4-20-2-28" />
            </g>

            {TUFTS.map(([x, y]) => (
              <path key={`${x}-${y}`} className="yard-tuft" d={`M${x - 6} ${y}q2-8 4-1q2-9 4 0q2-7 4 1`} />
            ))}
            {BLOOMS.map(([x, y, color]) => (
              <g key={`${x}-${y}`} className="yard-bloom" transform={`translate(${x} ${y})`}>
                <circle cx="-3" cy="0" r="3" fill={color} />
                <circle cx="3" cy="0" r="3" fill={color} />
                <circle cx="0" cy="-3" r="3" fill={color} />
                <circle cx="0" cy="3" r="3" fill={color} />
                <circle className="yard-bloom-heart" cx="0" cy="0" r="2" />
              </g>
            ))}
          </svg>

          <GardenPets mode={gardenPets} />

          {YARD_ZONES.map((zone) => {
            const box = HOTSPOTS[zone];
            return (
              <button
                key={zone}
                type="button"
                className={`yard-hotspot is-${zone}`}
                style={{
                  left: pct(box.x, VIEW_W),
                  top: pct(box.y, VIEW_H),
                  width: pct(box.w, VIEW_W),
                  height: pct(box.h, VIEW_H),
                }}
                aria-label={zone === "pond" ? "Choose mood at the pond" : `Open ${ZONE_LABELS[zone].title}`}
                aria-pressed={zone === "pond" ? undefined : activeZone === zone}
                aria-haspopup={zone === "pond" ? "dialog" : undefined}
                onClick={() => zone === "pond" ? onMood() : onZone(zone)}
                onPointerEnter={() => setHovered(zone)}
                onPointerLeave={() => setHovered((current) => (current === zone ? null : current))}
                onFocus={() => setHovered(zone)}
                onBlur={() => setHovered((current) => (current === zone ? null : current))}
              >
                <span className="yard-hotspot-label" aria-hidden="true">{ZONE_LABELS[zone].title}</span>
              </button>
            );
          })}

          {flowers.map((flower, i) => {
            const [x, y] = FLOWER_SLOTS[i];
            return (
              <button
                key={flower.memoryId}
                type="button"
                className={`garden-flower${flower.bright ? " is-bright" : ""}${flower.memoryId === bornId ? " is-born" : ""}`}
                style={{ left: pct(x, VIEW_W), top: pct(y, VIEW_H), animationDelay: `${-(i * 0.9) % 6}s` }}
                aria-label={`Memory: ${flower.title}`}
                aria-current={flower.memoryId === selectedMemoryId ? "true" : undefined}
                onClick={() => onMemory(flower.memoryId)}
              >
                <FlowerArt
                  color={categoryColor(flower.category)}
                  bright={flower.bright}
                  iconId={flower.icon}
                  importance={flower.importance}
                />
                <span className="garden-flower-label" aria-hidden="true">{flower.title}</span>
              </button>
            );
          })}
          {extraMemories > 0 && (
            <span className="garden-more" style={{ left: pct(268, VIEW_W), top: pct(344, VIEW_H) }} aria-hidden="true">
              +{extraMemories}
            </span>
          )}

          <PondPets me={me} them={them} scene={scene} activity={ambient} cheer={cheer} reduced={reduced} onMood={onMood} />
        </div>
      </div>
    </div>
  );
}
