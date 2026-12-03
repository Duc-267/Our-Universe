import type { CSSProperties, ReactNode } from "react";
import type { GardenPetMode } from "@/features/pets/garden";
import styles from "./garden-pets.module.css";

type Point = readonly [number, number];

/** A leg that swings from its hip; `phase` picks which diagonal pair it belongs to. */
function Leg({ hip, length, width, color, ink, phase, foot }: {
  hip: Point;
  length: number;
  width: number;
  color: string;
  ink: string;
  phase: "a" | "b";
  foot?: { r: number; color: string };
}) {
  const [x, y] = hip;
  const origin = { transformOrigin: `${x}px ${y}px` } as CSSProperties;
  return (
    <g className={`${styles.leg} ${phase === "a" ? styles.legA : styles.legB}`} style={origin}>
      <path d={`M${x} ${y}v${length}`} stroke={ink} strokeWidth={width + 3} strokeLinecap="round" />
      <path d={`M${x} ${y}v${length}`} stroke={color} strokeWidth={width} strokeLinecap="round" />
      {foot && <circle cx={x + 1} cy={y + length} r={foot.r} fill={foot.color} stroke={ink} strokeWidth="1.5" />}
    </g>
  );
}

/** Fluffy outline: inked circles along an ellipse, then a plain fill that hides their inner edges. */
function Fluff({ cx, cy, rx, ry, puffs, r, fill, ink }: {
  cx: number; cy: number; rx: number; ry: number; puffs: number; r: number; fill: string; ink: string;
}) {
  const dots = Array.from({ length: puffs }, (_, i) => {
    const a = (i / puffs) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as const;
  });
  return (
    <>
      {dots.map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r} fill={fill} stroke={ink} strokeWidth="1.6" />)}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} />
    </>
  );
}

const DOG = { ink: "#4f2f22", coat: "#a8683f", dark: "#87502f", light: "#c8895f" };

function PoodleRunning() {
  const { ink, coat, dark, light } = DOG;
  return (
    <svg viewBox="0 0 90 60" aria-hidden="true">
      <ellipse className={styles.groundShadow} cx="44" cy="57" rx="27" ry="3" />
      <g className={styles.bob}>
        <Leg hip={[26, 36]} length={14} width={6} color={dark} ink={ink} phase="b" foot={{ r: 4, color: dark }} />
        <Leg hip={[56, 36]} length={14} width={6} color={dark} ink={ink} phase="a" foot={{ r: 4, color: dark }} />
        <g className={styles.dogTail} style={{ transformOrigin: "20px 30px" } as CSSProperties}>
          <path d="M20 30Q13 26 13 17" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
          <path d="M20 30Q13 26 13 17" fill="none" stroke={dark} strokeWidth="2.4" strokeLinecap="round" />
          <Fluff cx={12} cy={14} rx={3} ry={3} puffs={6} r={3} fill={coat} ink={ink} />
        </g>
        <Fluff cx={41} cy={31} rx={18} ry={8} puffs={14} r={5.4} fill={coat} ink={ink} />
        <path d="M30 28q2-3 4 0m6-4q2-3 4 0m6 3q2-3 4 0M34 35q2-3 4 0m8 0q2-3 4 0" fill="none" stroke={light} strokeWidth="1.4" strokeLinecap="round" />
        <Leg hip={[29, 37]} length={14} width={6} color={coat} ink={ink} phase="a" foot={{ r: 4.2, color: coat }} />
        <Leg hip={[53, 37]} length={14} width={6} color={coat} ink={ink} phase="b" foot={{ r: 4.2, color: coat }} />
        <g className={styles.head}>
          <Fluff cx={64} cy={17} rx={8} ry={8} puffs={10} r={4.6} fill={coat} ink={ink} />
          <Fluff cx={64} cy={7} rx={3.5} ry={2} puffs={6} r={3.2} fill={light} ink={ink} />
          <ellipse cx="75" cy="22" rx="7" ry="5" fill={light} stroke={ink} strokeWidth="1.6" />
          <circle cx="81" cy="20" r="2.8" fill="#2f201b" />
          <circle cx="80.2" cy="19.2" r=".8" fill="#fff" />
          <path d="M75 26q3 2 6 0" fill="none" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M76 27q2.5 1 5 0c0 5-5 5-5 0Z" fill="#ef95a1" stroke={ink} strokeWidth="1" />
          <ellipse cx="68" cy="15" rx="2.3" ry="2.8" fill="#2a1a15" />
          <circle cx="67.4" cy="14" r=".9" fill="#fff" />
          <g className={styles.ear} style={{ transformOrigin: "59px 13px" } as CSSProperties}>
            <Fluff cx={58} cy={22} rx={3} ry={6} puffs={8} r={3.6} fill={dark} ink={ink} />
          </g>
        </g>
      </g>
    </svg>
  );
}

function PoodleSleeping() {
  const { ink, coat, dark, light } = DOG;
  return (
    <svg viewBox="0 0 90 60" aria-hidden="true">
      <ellipse className={styles.groundShadow} cx="45" cy="57" rx="30" ry="3" />
      <g className={styles.breathe}>
        <Fluff cx={12} cy={44} rx={2.5} ry={2.5} puffs={6} r={3} fill={coat} ink={ink} />
        <Fluff cx={40} cy={45} rx={21} ry={7} puffs={16} r={5} fill={coat} ink={ink} />
        <path d="M28 42q2-3 4 0m8-2q2-3 4 0m8 2q2-3 4 0" fill="none" stroke={light} strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx="64" cy="53" rx="9" ry="3.4" fill={coat} stroke={ink} strokeWidth="1.6" />
        <Fluff cx={66} cy={41} rx={7} ry={6.5} puffs={10} r={4.3} fill={coat} ink={ink} />
        <ellipse cx="76" cy="46" rx="6" ry="4.4" fill={light} stroke={ink} strokeWidth="1.6" />
        <circle cx="81" cy="44.5" r="2.5" fill="#2f201b" />
        <path d="M65 40q2.5 2.5 5 0" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
        <Fluff cx={60} cy={45} rx={3} ry={5} puffs={8} r={3.4} fill={dark} ink={ink} />
      </g>
      <text className={styles.zzz} x="70" y="26">z</text>
      <text className={`${styles.zzz} ${styles.zzzLate}`} x="78" y="16">z</text>
    </svg>
  );
}

function PoodleSitting() {
  const { ink, coat, dark, light } = DOG;
  return (
    <svg viewBox="0 0 90 60" aria-hidden="true">
      <ellipse className={styles.groundShadow} cx="45" cy="57" rx="18" ry="3" />
      <g className={styles.sitWag} style={{ transformOrigin: "56px 46px" } as CSSProperties}>
        <path d="M55 47Q63 45 63 37" fill="none" stroke={ink} strokeWidth="4.6" strokeLinecap="round" />
        <path d="M55 47Q63 45 63 37" fill="none" stroke={dark} strokeWidth="2.2" strokeLinecap="round" />
        <Fluff cx={63} cy={34} rx={2.6} ry={2.6} puffs={6} r={3} fill={coat} ink={ink} />
      </g>
      <Fluff cx={45} cy={44} rx={10} ry={8.5} puffs={12} r={5} fill={coat} ink={ink} />
      <path d="M40 42q2-3 4 0m3 3q2-3 4 0" fill="none" stroke={light} strokeWidth="1.4" strokeLinecap="round" />
      <Fluff cx={40} cy={53} rx={2.4} ry={1.8} puffs={6} r={3} fill={coat} ink={ink} />
      <Fluff cx={50} cy={53} rx={2.4} ry={1.8} puffs={6} r={3} fill={coat} ink={ink} />
      <g className={styles.tilt} style={{ transformOrigin: "45px 32px" } as CSSProperties}>
        <Fluff cx={45} cy={22} rx={8.5} ry={8} puffs={11} r={4.8} fill={coat} ink={ink} />
        <Fluff cx={45} cy={11.5} rx={4} ry={2} puffs={6} r={3.2} fill={light} ink={ink} />
        <ellipse cx="45" cy="28" rx="6.5" ry="4.6" fill={light} stroke={ink} strokeWidth="1.6" />
        <ellipse cx="45" cy="26" rx="2.9" ry="2.1" fill="#2f201b" />
        <path d="M42 30.5q3 2 6 0" fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
        <path d="M43.2 31.4q1.8.8 3.6 0c0 4.6-3.6 4.6-3.6 0Z" fill="#ef95a1" stroke={ink} strokeWidth="1" />
        <ellipse cx="40.6" cy="20.4" rx="2.5" ry="2.9" fill="#2a1a15" />
        <ellipse cx="49.4" cy="20.4" rx="2.5" ry="2.9" fill="#2a1a15" />
        <circle cx="39.8" cy="19.2" r="1" fill="#fff" />
        <circle cx="48.6" cy="19.2" r="1" fill="#fff" />
        <ellipse cx="37.6" cy="25.4" rx="2.2" ry="1.3" fill="#ff9fae" opacity=".6" />
        <ellipse cx="52.4" cy="25.4" rx="2.2" ry="1.3" fill="#ff9fae" opacity=".6" />
        <Fluff cx={32} cy={27} rx={2.4} ry={5.5} puffs={8} r={3.3} fill={dark} ink={ink} />
        <Fluff cx={58} cy={27} rx={2.4} ry={5.5} puffs={8} r={3.3} fill={dark} ink={ink} />
      </g>
    </svg>
  );
}

const CAT = { ink: "#7a4426", coat: "#f2a35e", stripe: "#c96d34", white: "#fff7ea", blush: "#ff9fae" };

/** A round chibi head facing the viewer, with the orange spot in the middle of the muzzle. */
function CatHead({ x, y, scale = 1, sleeping }: { x: number; y: number; scale?: number; sleeping?: boolean }) {
  const { ink, coat, stripe, white, blush } = CAT;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-13-2Q-17-17-9-15.5Q-5-13-2.5-9.5ZM13-2Q17-17 9-15.5Q5-13 2.5-9.5Z" fill={coat} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M-11.6-5.5Q-14-13.5-9.2-12.8Q-7-11.2-5.4-9ZM11.6-5.5Q14-13.5 9.2-12.8Q7-11.2 5.4-9Z" fill="#f7b9b2" />
      <ellipse cx="0" cy="0" rx="15" ry="12.6" fill={coat} stroke={ink} strokeWidth="1.6" />
      <path d="M0-11.5Q-2.4-4-7.5-1.2C-13.5.8-14.4 6-10.2 9-6 12 6 12 10.2 9 14.4 6 13.5.8 7.5-1.2Q2.4-4 0-11.5Z" fill={white} />
      <path d="M-4.4-11.2q1 2.6 0 5M0-12.4v4.6M4.4-11.2q-1 2.6 0 5M-15 1.5l-3.2-.4M15 1.5l3.2-.4M-14.6 4.5l-3 .6M14.6 4.5l3 .6" fill="none" stroke={stripe} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="0" cy="4.4" r="3.4" fill={coat} />
      {sleeping ? (
        <path d="M-10 1.2q3.2 3.2 6.4 0M3.6 1.2q3.2 3.2 6.4 0" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <g className={styles.blink}>
          <ellipse cx="-6.6" cy=".4" rx="3.6" ry="4.4" fill="#3b2617" />
          <ellipse cx="6.6" cy=".4" rx="3.6" ry="4.4" fill="#3b2617" />
          <ellipse cx="-6.6" cy="1.6" rx="2.4" ry="2.6" fill="#8a6a2a" opacity=".55" />
          <ellipse cx="6.6" cy="1.6" rx="2.4" ry="2.6" fill="#8a6a2a" opacity=".55" />
          <circle cx="-7.9" cy="-1.3" r="1.5" fill="#fff" />
          <circle cx="5.3" cy="-1.3" r="1.5" fill="#fff" />
          <circle cx="-5.4" cy="2.3" r=".7" fill="#fff" />
          <circle cx="7.8" cy="2.3" r=".7" fill="#fff" />
        </g>
      )}
      <ellipse cx="-10.6" cy="5.6" rx="2.8" ry="1.6" fill={blush} opacity=".7" />
      <ellipse cx="10.6" cy="5.6" rx="2.8" ry="1.6" fill={blush} opacity=".7" />
      <path d="M-1.6 3.3h3.2L0 5Z" fill="#e48990" stroke={ink} strokeWidth=".6" strokeLinejoin="round" />
      <path d="M-3.2 6.2q1.6 1.8 3.2 0 1.6 1.8 3.2 0" fill="none" stroke={ink} strokeWidth="1.1" strokeLinecap="round" />
      <path d="M-9.5 4.5-17 3.6m7.5 2.6-6.6 2M9.5 4.5l7.5-.9m-7.5 2.6 6.6 2" stroke={ink} strokeWidth=".7" strokeLinecap="round" opacity=".45" />
    </g>
  );
}

function Collar({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <>
      <path d={`M${x - width / 2} ${y}q${width / 2} 4.4 ${width} 0`} fill="none" stroke="#2c2828" strokeWidth="3" strokeLinecap="round" />
      <circle cx={x} cy={y + 3.6} r="2.2" fill="#f0c95a" stroke="#9c7a31" strokeWidth="1" />
    </>
  );
}

function CatRunning() {
  const { ink, coat, stripe, white } = CAT;
  return (
    <svg viewBox="0 0 90 60" aria-hidden="true">
      <ellipse className={styles.groundShadow} cx="44" cy="57" rx="22" ry="3" />
      <g className={styles.bob}>
        <Leg hip={[29, 41]} length={10} width={5.8} color={stripe} ink={ink} phase="b" foot={{ r: 3.3, color: stripe }} />
        <Leg hip={[51, 41]} length={10} width={5.8} color="#efdfc8" ink={ink} phase="a" foot={{ r: 3.3, color: "#efdfc8" }} />
        <g className={styles.catTail} style={{ transformOrigin: "23px 34px" } as CSSProperties}>
          <path d="M23 34C13 33 9 25 12 16" fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" />
          <path d="M23 34C13 33 9 25 12 16" fill="none" stroke={coat} strokeWidth="5.4" strokeLinecap="round" />
          <path d="M14 27.5l3-1.6m-5.4-4.4 3-.8" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <ellipse cx="39" cy="35.5" rx="18" ry="10.8" fill={coat} stroke={ink} strokeWidth="1.6" />
        <path d="M25.5 40.5q13.5 6.4 27 .6-2 4.2-13.5 4.6-9.5.2-13.5-5.2Z" fill={white} />
        <path d="M31 25.6q1 3.2-1 5.8M37 25q1 3.4-1 6M43 25q1 3.4-1 6M49 26q1 3-1 5.4" fill="none" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
        <Leg hip={[32, 42]} length={10} width={6} color={coat} ink={ink} phase="a" foot={{ r: 3.5, color: coat }} />
        <Leg hip={[48, 42]} length={10} width={6} color={white} ink={ink} phase="b" foot={{ r: 3.5, color: white }} />
        <g className={styles.head}>
          <Collar x={56} y={30.5} width={10} />
          <CatHead x={61} y={21} scale={0.78} />
        </g>
      </g>
    </svg>
  );
}

function CatSleeping() {
  const { ink, coat, stripe, white } = CAT;
  return (
    <svg viewBox="0 0 90 60" aria-hidden="true">
      <ellipse className={styles.groundShadow} cx="44" cy="57" rx="24" ry="3" />
      <g className={styles.breathe}>
        <path d="M22 51C28 59 56 59 63 53" fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" />
        <path d="M22 51C28 59 56 59 63 53" fill="none" stroke={coat} strokeWidth="5.4" strokeLinecap="round" />
        <path d="M33 56.6v-3m9 3.4v-3m9 2v-3" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="38" cy="45" rx="20" ry="10.4" fill={coat} stroke={ink} strokeWidth="1.6" />
        <path d="M28 36.4q1 3-1 5.6M35 35.4q1 3.2-1 6M42 35.4q1 3.2-1 6M49 36.4q1 3-1 5.4" fill="none" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="55" cy="53" rx="5" ry="2.8" fill={white} stroke={ink} strokeWidth="1.4" />
        <ellipse cx="63" cy="53.4" rx="5" ry="2.8" fill={white} stroke={ink} strokeWidth="1.4" />
        <CatHead x={60} y={44} scale={0.72} sleeping />
      </g>
      <text className={styles.zzz} x="70" y="24">z</text>
      <text className={`${styles.zzz} ${styles.zzzLate}`} x="78" y="15">z</text>
    </svg>
  );
}

function CatSitting() {
  const { ink, coat, stripe, white } = CAT;
  return (
    <svg viewBox="0 0 90 60" aria-hidden="true">
      <ellipse className={styles.groundShadow} cx="45" cy="57" rx="17" ry="3" />
      <g className={styles.sway} style={{ transformOrigin: "54px 53px" } as CSSProperties}>
        <path d="M54 53C66 54 69 44 63 37" fill="none" stroke={ink} strokeWidth="7.6" strokeLinecap="round" />
        <path d="M54 53C66 54 69 44 63 37" fill="none" stroke={coat} strokeWidth="5" strokeLinecap="round" />
        <path d="M64.4 47.4l-3-1m3.6-4.8-3 .2" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <path d="M31.5 55C27.5 43 33 30.6 45 30 57 30.6 62.5 43 58.5 55Z" fill={coat} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M38.6 55C37.6 45.6 40.8 35.6 45 35 49.2 35.6 52.4 45.6 51.4 55Z" fill={white} />
      <path d="M32.8 39.5l3.2 1.2m-4.2 5 3.2.6m-2.6 4.6 3 .2M57.2 39.5l-3.2 1.2m4.2 5-3.2.6m2.6 4.6-3 .2" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="40.6" cy="54.6" rx="4.2" ry="2.8" fill={white} stroke={ink} strokeWidth="1.4" />
      <ellipse cx="49.4" cy="54.6" rx="4.2" ry="2.8" fill={white} stroke={ink} strokeWidth="1.4" />
      <g className={styles.tilt} style={{ transformOrigin: "45px 30px" } as CSSProperties}>
        <Collar x={45} y={30.4} width={12} />
        <CatHead x={45} y={20.4} scale={0.8} />
      </g>
    </svg>
  );
}

function Pet({ kind, running, sitting, sleeping }: {
  kind: "poodle" | "cat";
  running: ReactNode;
  sitting: ReactNode;
  sleeping: ReactNode;
}) {
  return (
    <div className={`${styles.pet} ${kind === "poodle" ? styles.dog : styles.cat}`} data-garden-pet={kind}>
      <div className={styles.face}>
        <div className={`${styles.pose} ${styles.run}`}>{running}</div>
        <div className={`${styles.pose} ${styles.sit}`}>{sitting}</div>
        <div className={`${styles.pose} ${styles.sleep}`}>{sleeping}</div>
      </div>
    </div>
  );
}

const LABELS: Record<GardenPetMode, string> = {
  chase: "A little brown poodle and an orange tabby chasing each other around the yard",
  lounge: "A little brown poodle and an orange tabby sitting together in the yard",
  nap: "A little brown poodle and an orange tabby napping side by side in the yard",
};

export function GardenPets({ mode }: { mode: GardenPetMode }) {
  return (
    <div className={styles.scene} data-garden-pets="" data-mode={mode} role="img" aria-label={LABELS[mode]}>
      <Pet kind="poodle" running={<PoodleRunning />} sitting={<PoodleSitting />} sleeping={<PoodleSleeping />} />
      <Pet kind="cat" running={<CatRunning />} sitting={<CatSitting />} sleeping={<CatSleeping />} />
      <span className={styles.heart} aria-hidden="true">♥</span>
    </div>
  );
}
