import type { CSSProperties } from "react";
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

const CAT = { ink: "#7c4628", coat: "#ec9c55", stripe: "#bd6630", white: "#fff6e6" };

function CatHead({ cx, cy, sleeping }: { cx: number; cy: number; sleeping?: boolean }) {
  const { ink, coat, stripe, white } = CAT;
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <path d="M-11-4-12-17-3-10ZM11-4l1-13-9 7Z" fill={coat} stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M-9.5-7-10-13.5-5-9.5ZM9.5-7l.5-6.5-5 4Z" fill="#f0b2a6" />
      <ellipse cx="0" cy="0" rx="12.5" ry="10.5" fill={coat} stroke={ink} strokeWidth="1.6" />
      <path d="M0-10Q-2-3-6 0c-5 1-7 4-5 7 3 4 8 4 11 4s8 0 11-4c2-3 0-6-5-7Q2-3 0-10Z" fill={white} />
      <path d="M-4-9q1 2 0 4M4-9q-1 2 0 4M-11 0l-3-1M11 0l3-1" fill="none" stroke={stripe} strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="0" cy="4.2" r="3.8" fill={coat} />
      {sleeping ? (
        <path d="M-8-1q2.5 2.5 5 0M3-1q2.5 2.5 5 0" fill="none" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
      ) : (
        <>
          <ellipse cx="-5.2" cy="-1" rx="2.6" ry="3" fill="#c2ad4c" stroke={ink} strokeWidth="1.1" />
          <ellipse cx="5.2" cy="-1" rx="2.6" ry="3" fill="#c2ad4c" stroke={ink} strokeWidth="1.1" />
          <ellipse cx="-5" cy="-.8" rx="1" ry="2.2" fill="#2a1d14" />
          <ellipse cx="5.4" cy="-.8" rx="1" ry="2.2" fill="#2a1d14" />
          <circle cx="-5.8" cy="-2" r=".7" fill="#fff" />
          <circle cx="4.6" cy="-2" r=".7" fill="#fff" />
        </>
      )}
      <path d="M-1.8 3h3.6L0 5Z" fill="#d68a86" />
      <path d="M0 5q-1.5 2.4-3.2 1.4M0 5q1.5 2.4 3.2 1.4" fill="none" stroke={ink} strokeWidth="1" strokeLinecap="round" />
      <path d="M-8 4l-7-1m7 3-6 2M8 4l7-1m-7 3 6 2" stroke={ink} strokeWidth=".8" strokeLinecap="round" opacity=".6" />
    </g>
  );
}

function CatRunning() {
  const { ink, coat, stripe, white } = CAT;
  return (
    <svg viewBox="0 0 90 60" aria-hidden="true">
      <ellipse className={styles.groundShadow} cx="44" cy="57" rx="25" ry="3" />
      <g className={styles.bob}>
        <Leg hip={[27, 36]} length={15} width={4.6} color={stripe} ink={ink} phase="b" />
        <Leg hip={[54, 36]} length={15} width={4.6} color="#eedcc4" ink={ink} phase="a" />
        <g className={styles.catTail} style={{ transformOrigin: "22px 30px" } as CSSProperties}>
          <path d="M22 30C12 28 8 20 11 10" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" />
          <path d="M22 30C12 28 8 20 11 10" fill="none" stroke={coat} strokeWidth="4.4" strokeLinecap="round" />
          <path d="M13 24l3-2m-6-4 3-1m-3-5 3 .5" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <ellipse cx="40" cy="31" rx="18" ry="8.5" fill={coat} stroke={ink} strokeWidth="1.6" />
        <path d="M27 35q13 6 27 1-2 3.5-13 3.8-10 .2-14-4.8Z" fill={white} />
        <path d="M31 23.5q1 3-1 5.5M37 23q1 3.4-1 6M43 23q1 3.4-1 6M49 24q1 3-1 5" fill="none" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
        <Leg hip={[30, 37]} length={15} width={4.8} color={coat} ink={ink} phase="a" />
        <Leg hip={[51, 37]} length={15} width={4.8} color={white} ink={ink} phase="b" />
        <g className={styles.head}>
          <CatHead cx={63} cy={21} />
          <path d="M53 29q6 4 12 1" fill="none" stroke="#2c2828" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="32.5" r="2.2" fill="#e9c35a" stroke="#9c7a31" strokeWidth="1" />
        </g>
      </g>
    </svg>
  );
}

function CatSleeping() {
  const { ink, coat, stripe, white } = CAT;
  return (
    <svg viewBox="0 0 90 60" aria-hidden="true">
      <ellipse className={styles.groundShadow} cx="44" cy="57" rx="26" ry="3" />
      <g className={styles.breathe}>
        <ellipse cx="40" cy="45" rx="20" ry="9.5" fill={coat} stroke={ink} strokeWidth="1.6" />
        <path d="M30 37q1 3-1 5.5M37 36q1 3.4-1 6M44 36q1 3.4-1 6" fill="none" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M22 50C30 58 58 58 66 52" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" />
        <path d="M22 50C30 58 58 58 66 52" fill="none" stroke={coat} strokeWidth="4.4" strokeLinecap="round" />
        <path d="M34 55.5v-2.5m9 3v-2.6m9 1.6v-2.5" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="60" cy="52" rx="7" ry="3.2" fill={white} stroke={ink} strokeWidth="1.5" />
        <CatHead cx={60} cy={41} sleeping />
      </g>
      <text className={styles.zzz} x="70" y="24">z</text>
      <text className={`${styles.zzz} ${styles.zzzLate}`} x="78" y="15">z</text>
    </svg>
  );
}

export function GardenPets() {
  return (
    <div className={styles.scene} data-garden-pets="" role="img"
      aria-label="A little brown poodle and an orange tabby chasing each other around the yard, then napping together">
      <div className={`${styles.pet} ${styles.dog}`} data-garden-pet="poodle">
        <div className={styles.face}>
          <div className={styles.run}><PoodleRunning /></div>
          <div className={styles.sleep}><PoodleSleeping /></div>
        </div>
      </div>
      <div className={`${styles.pet} ${styles.cat}`} data-garden-pet="cat">
        <div className={styles.face}>
          <div className={styles.run}><CatRunning /></div>
          <div className={styles.sleep}><CatSleeping /></div>
        </div>
      </div>
    </div>
  );
}
