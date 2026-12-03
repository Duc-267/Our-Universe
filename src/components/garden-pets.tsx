import styles from "./garden-pets.module.css";

function Eyes({ y }: { y: number }) {
  return (
    <>
      <g className={styles.awakeEyes} fill="#35231f" stroke="none">
        <ellipse cx="27" cy={y} rx="2.6" ry="3" />
        <ellipse cx="45" cy={y} rx="2.6" ry="3" />
        <circle cx="26.4" cy={y - 1} r="0.85" fill="#fff9ee" />
        <circle cx="44.4" cy={y - 1} r="0.85" fill="#fff9ee" />
      </g>
      <path className={styles.sleepEyes} fill="none" d={`M24 ${y}q3 3 6 0m12 0q3 3 6 0`} />
    </>
  );
}

function Poodle() {
  return (
    <svg viewBox="0 0 72 64" aria-hidden="true">
      <g stroke="#593729" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <g className={styles.dogTail}>
          <path d="M22 44Q11 42 13 31" fill="none" stroke="#874e34" strokeWidth="5" />
          <circle cx="13" cy="27" r="6" fill="#aa7150" />
        </g>
        <path d="M24 33c3-4 21-4 25 3 3 5 0 13 4 18 2 3 0 5-4 5H23c-5 0-6-4-3-6 3-4-1-13 4-20Z" fill="#a96c49" />
        <path d="M27 48q-3 8-1 10m18-10q3 7 1 10" fill="none" />
        <path d="M25 42q2-4 5-1m1 5q3-5 6-2m-5 7q3-3 6 0m3-8q3-4 6 0" fill="none" stroke="#d39a6f" />
        <g className={styles.head}>
          <path d="M25 16c-6-4-11 0-13 11-2 9 2 16 8 15 6-1 7-8 8-18Z" fill="#935b41" />
          <path d="M49 15c7-4 12 1 14 12 2 9-2 15-8 14-6-1-8-10-8-17Z" fill="#935b41" />
          <path d="M18 23q-4 4-1 7m0 2q-2 3 1 5m39-14q4 4 1 7m0 2q3 3 0 5" fill="none" stroke="#bd8360" />
          <path d="M22 17c-2-4 1-7 5-7 1-4 6-5 9-3 3-3 8-2 10 1 5-1 9 3 8 7 4 2 5 7 2 11 2 7-2 15-10 18-10 4-22 0-26-8-3-6-2-15 2-19Z" fill="#bb815c" />
          <path d="M26 16q3-5 7-2m2-3q3-3 7 0m2 3q4-3 7 2m-25 4q2-2 4 0m16-2q3-1 5 2" fill="none" stroke="#e1ae81" />
          <ellipse cx="36" cy="33" rx="12.5" ry="9.5" fill="#cc946e" stroke="none" />
          <Eyes y={24} />
          <path d="M31 29q5-3 10 0c1 3-2 5-5 5s-6-3-5-5Z" fill="#352521" stroke="none" />
          <path d="M31 37q5 4 10 0" fill="none" />
          <path className={styles.tongue} d="M32 38q4 2 9 0c0 8-9 8-9 0Z" fill="#ec99a3" />
        </g>
      </g>
    </svg>
  );
}

function Cat() {
  return (
    <svg viewBox="0 0 72 64" aria-hidden="true">
      <g stroke="#855032" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <g className={styles.catTail}>
          <path d="M48 51c18 4 22-18 15-22" fill="none" strokeWidth="7" />
          <path d="M48 51c18 4 22-18 15-22" fill="none" stroke="#dc965b" strokeWidth="4.3" />
          <path d="M64 40l3 2m-7 4 3 2" stroke="#a96038" />
        </g>
        <path d="M22 40q11-10 26-2l5 14q3 7-6 7H23q-10-2-4-7Z" fill="#df995b" />
        <path d="M27 42q10-4 17 2l1 14H24q-2-4 3-16Z" fill="#fff5df" stroke="none" />
        <path d="M29 52q7 1 13 5 4 3 8 2 4-2 2-5-2-2-6 0l-11-6" fill="#fff5df" />
        <path d="M48 54q4 0 4 3-1 2-4 1Z" fill="#df995b" stroke="none" />
        <g className={styles.head}>
          <path d="M17 25 14 7q1-3 4-1l12 10q6-2 12 0L54 6q3-2 4 1l-3 19q5 11-2 17c-8 7-26 8-34 0q-8-7-2-18Z" fill="#eda766" />
          <path d="m18 11 2 11 6-5Zm36 0-2 11-6-5Z" fill="#edb4aa" stroke="none" />
          <path d="M36 17q-2 8-7 12c-3 3-10 1-12 6 0 10 11 13 19 13s19-3 19-13c-2-5-9-3-12-6q-5-4-7-12Z" fill="#fff5e3" stroke="none" />
          <path d="m25 18 5 5m16-5-5 5m-23 4 5 2m31-2-5 2m-30 3 4 1m30-1-4 1" fill="none" stroke="#a96038" />
          <circle cx="36" cy="37" r="6.9" fill="#df9757" stroke="none" />
          <Eyes y={29} />
          <path d="M32.5 34.5q3.5-2 7 0l-3.5 3Z" fill="#bc7665" stroke="none" />
          <path d="M36 37.5q-2.5 4-5 2m5-2q2.5 4 5 2M21 36l-9-1m9 4-8 2m38-5 9-1m-9 4 8 2" fill="none" strokeWidth="1" />
        </g>
        <path d="M24 46q12 6 24 0" fill="none" stroke="#2d2b2b" strokeWidth="3" />
        <path d="M30 48q4-2 7 1l5-2v6l-5-2q-4 3-7 0Z" fill="#2d2b2b" stroke="none" />
        <circle cx="46" cy="51" r="2.7" fill="#eac85d" stroke="#a17c35" strokeWidth="1" />
      </g>
    </svg>
  );
}

export function GardenPets() {
  return (
    <div className={styles.scene} data-garden-pets="" role="img"
      aria-label="A little brown poodle and an orange tabby playing and resting together in the garden">
      <div className={`${styles.pet} ${styles.dog}`} data-garden-pet="poodle">
        <span className={styles.shadow} />
        <div className={styles.sprite}><Poodle /></div>
      </div>
      <div className={`${styles.pet} ${styles.cat}`} data-garden-pet="cat">
        <span className={styles.shadow} />
        <div className={styles.sprite}><Cat /></div>
      </div>
      <span className={styles.spark} aria-hidden="true">✦</span>
      <span className={styles.nap} aria-hidden="true">z Z</span>
    </div>
  );
}
