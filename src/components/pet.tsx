import type { PetPose } from "@/features/checkin/weather";
import type { Animal } from "@/features/pets/animals";

export type PetCheer = "memory" | "checkin";

/** Overlays every animal shares. Each is hidden until a pose turns it on. */
function Extras({ head, mouth }: { head: [number, number]; mouth: [number, number] }) {
  const [hx, hy] = head;
  const [mx, my] = mouth;
  return (
    <>

      <circle className="pet-puff" cx={hx - 18} cy={hy + 20} r="9" />
      <circle className="pet-puff" cx={hx + 20} cy={hy + 20} r="9" />
      <g className="pet-steam">
        <circle cx={hx - 20} cy={hy - 52} r="6" />
        <circle cx={hx + 6} cy={hy - 62} r="7" />
        <circle cx={hx + 30} cy={hy - 50} r="5" />
      </g>
      <g className="pet-flower" transform={`translate(${mx} ${my})`}>
        <path d="M0 0 -14 22" />
        <circle cx="-3" cy="-5" r="5" fill="#ff8fab" />
        <circle cx="5" cy="-5" r="5" fill="#ff8fab" />
        <circle cx="1" cy="-11" r="5" fill="#ff8fab" />
        <circle cx="1" cy="1" r="5" fill="#ff8fab" />
        <circle cx="1" cy="-5" r="3.2" fill="#fff1c2" />
      </g>
    </>
  );
}

/**
 * Face parts a pose can switch on: lids, a frown, a yawn, eye bags, a sweat drop, and sleepy z's.
 * They are hidden by default, so a calm animal keeps its smile.
 */
function FaceExtras({ animal }: { animal: Animal }) {
  if (animal === "frog") {
    return (
      <>
        <g className="pet-lid pet-lid-near">
          <rect x="101" y="55" width="26" height="26" fill="#79d263" />
          <path d="M101 81h26" />
        </g>
        <g className="pet-lid pet-lid-far">
          <rect x="157" y="53" width="26" height="26" fill="#79d263" />
          <path d="M157 79h26" />
        </g>
        <path className="pet-bags" d="M102 84q12 7 24 0M158 82q12 7 24 0" />
        <g transform="translate(196 38)"><path className="pet-vein" d="M-7-3c4-1 6-3 7-7M7-3c-4-1-6-3-7-7M-7 3c4 1 6 3 7 7M7 3c-4 1-6 3-7 7" /></g>
        <path className="pet-frown" d="M104 126c20-12 56-12 80 2" />
        <g className="pet-yawn">
          <ellipse cx="146" cy="122" rx="22" ry="12" fill="#6b1f12" />
          <ellipse cx="146" cy="127" rx="11" ry="5" fill="#ff8fa0" />
        </g>
        <path className="pet-sweat" d="M92 50c-4 7-6 10-3 13 3 2 7-1 6-5-1-3-2-5-3-8z" />
        <g className="pet-zzz">
          <text x="196" y="42" fontSize="24">z</text>
          <text x="216" y="22" fontSize="17">z</text>
        </g>
      </>
    );
  }
  return (
    <>
      <g className="pet-lid pet-lid-near">
        <rect x="130" y="63" width="21" height="22" fill="#f8cd2f" />
        <path d="M130 85h21" />
      </g>
      <g className="pet-lid pet-lid-far">
        <rect x="163" y="62" width="19" height="20" fill="#f8cd2f" />
        <path d="M163 82h19" />
      </g>
      <path className="pet-bags" d="M131 87q9 6 18 0M163 84q8 5 16 0" />
      <g transform="translate(186 34)"><path className="pet-vein" d="M-7-3c4-1 6-3 7-7M7-3c-4-1-6-3-7-7M-7 3c4 1 6 3 7 7M7 3c-4 1-6 3-7 7" /></g>
      <path className="pet-frown" d="M180 99c10-8 28-8 40-1" />
      <g className="pet-yawn">
        <ellipse cx="203" cy="95" rx="13" ry="7" fill="#6b1f12" />
        <ellipse cx="203" cy="98" rx="7" ry="3.5" fill="#ff8fa0" />
      </g>
      <path className="pet-sweat" d="M120 44c-4 7-6 10-3 13 3 2 7-1 6-5-1-3-2-5-3-8z" />
      <g className="pet-zzz">
        <text x="196" y="36" fontSize="24">z</text>
        <text x="216" y="16" fontSize="17">z</text>
      </g>
    </>
  );
}

function DuckBody() {
  return (
    <>
      <path
        className="pet-body"
        d="M178 116c14 20 6 54-34 60l-54 0c-34 0-52-20-50-46 1-14 3-28-6-46 16 0 30 10 38 22 20-12 52-14 76-6z"
      />
      <path className="pet-belly-shine" d="M150 160c10-4 18-12 20-22" />
      <g className="pet-wing">
        <path
          className="pet-wing-shape"
          d="M82 122c10-16 40-18 52 0 7 12-1 30-22 32-12 1-22-2-28-8-6 2-12-2-11-8-6-2-7-10 1-13-3-2-1-3 8-3z"
        />
        <path className="pet-line" d="M90 138c8 3 18 2 26-3" />
        <path className="pet-line" d="M94 128c9 2 18 1 26-4" />
      </g>
      <g className="pet-head">
        <circle className="pet-head-shape" cx="150" cy="78" r="44" />
        <ellipse className="pet-fury" cx="150" cy="80" rx="41" ry="40" />
        <ellipse className="pet-head-shine" cx="130" cy="52" rx="10" ry="6" transform="rotate(-28 130 52)" />
        <ellipse className="pet-blush" cx="128" cy="94" rx="9" ry="6" />
        <ellipse className="pet-blush" cx="176" cy="94" rx="6" ry="4.5" />
        <path className="pet-brow pet-brow-near" d="M131 57c6-5 13-5 18-1" />
        <path className="pet-brow pet-brow-far" d="M164 55c5-4 11-4 15 0" />
        <path className="pet-tear" d="M134 88c-3 5-4 8-1 10 3 2 6-1 5-4-1-2-2-4-4-6z" />
        <g className="pet-eye">
          <ellipse cx="140" cy="74" rx="8.5" ry="10.5" />
          <circle className="pet-shine" cx="143" cy="69" r="3.4" />
          <circle className="pet-shine" cx="137.5" cy="79" r="1.5" />
          <ellipse cx="171" cy="72" rx="7.5" ry="9.5" />
          <circle className="pet-shine" cx="173.5" cy="67.5" r="3" />
          <circle className="pet-shine" cx="168.5" cy="76.5" r="1.3" />
        </g>
        <path className="pet-shut" d="M132 76c5 5 12 5 17 0M164 74c4 4 10 4 14 0" />
        <path className="pet-beak" d="M174 84c14-11 38-11 52 2-9 13-34 17-52 10-6-4-6-8 0-12z" />
        <path className="pet-beak-line" d="M180 92c12 3 26 2 40-5" />
        <FaceExtras animal="duck" />
        <Extras head={[150, 78]} mouth={[196, 92]} />
      </g>
    </>
  );
}

function FrogBody() {
  return (
    <>
      <path className="pet-leg" d="M62 152c-18 2-30 12-28 24 14 4 38 0 52-10z" />
      <path className="pet-toe" d="M44 170c-3 3-3 5-1 7M54 172c-2 3-2 5 0 7" />
      <path
        className="pet-body"
        d="M50 142c0-34 30-54 72-54s64 20 64 54c0 26-24 38-64 38s-72-12-72-38z"
      />
      <ellipse className="pet-belly" cx="128" cy="154" rx="38" ry="19" />
      <g className="pet-wing">
        <path
          className="pet-wing-shape"
          d="M112 150c8-12 28-10 30 3 1 9-8 13-19 11-10-2-15-6-11-14z"
        />
        <path className="pet-line" d="M126 160c3 1 7 1 10 0" />
      </g>
      <g className="pet-head">
        <ellipse className="pet-head-shape" cx="142" cy="100" rx="55" ry="37" />
        <circle className="pet-head-shape pet-bump" cx="114" cy="68" r="21" />
        <circle className="pet-head-shape pet-bump" cx="170" cy="66" r="21" />
        <g className="pet-fury">
          <ellipse cx="142" cy="102" rx="52" ry="33" />
          <circle cx="114" cy="68" r="19" />
          <circle cx="170" cy="66" r="19" />
        </g>
        <ellipse className="pet-head-shine" cx="104" cy="58" rx="7" ry="4" transform="rotate(-28 104 58)" />
        <ellipse className="pet-blush" cx="102" cy="106" rx="9" ry="6" />
        <ellipse className="pet-blush" cx="186" cy="104" rx="7" ry="5" />
        <path className="pet-brow pet-brow-near" d="M99 48c8-7 19-7 26-1" />
        <path className="pet-brow pet-brow-far" d="M156 46c7-6 16-6 22 0" />
        <path className="pet-tear" d="M104 82c-3 5-4 8-1 10 3 2 6-1 5-4-1-2-2-4-4-6z" />
        <g className="pet-eye">
          <circle className="pet-sclera" cx="114" cy="68" r="13" />
          <ellipse className="pet-pupil" cx="118" cy="69" rx="6.5" ry="8.5" />
          <circle className="pet-shine" cx="120" cy="65" r="2.6" />
          <circle className="pet-sclera" cx="170" cy="66" r="13" />
          <ellipse className="pet-pupil" cx="174" cy="67" rx="6" ry="8" />
          <circle className="pet-shine" cx="176" cy="63" r="2.4" />
        </g>
        <path className="pet-shut" d="M104 70c5 6 14 6 20 0M160 68c5 5 13 5 19 0" />
        <path className="pet-mouth" d="M104 116c20 12 56 12 80-2" />
        <FaceExtras animal="frog" />
        <Extras head={[142, 100]} mouth={[186, 114]} />
      </g>
    </>
  );
}

export function Pet({
  animal,
  pose,
  cheer,
}: {
  animal: Animal;
  pose: PetPose | "still";
  cheer: PetCheer | null;
}) {
  return (
    <div className={`pet-motion pet-${animal}`} data-pose={pose} data-cheer={cheer ?? ""}>
      <svg className="pet-art" viewBox="0 0 240 200" aria-hidden="true">
        <defs>
          <linearGradient id="pet-duck-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe04f" />
            <stop offset="0.6" stopColor="#f9c62a" />
            <stop offset="1" stopColor="#e39a18" />
          </linearGradient>
          <radialGradient id="pet-duck-head" cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#ffec70" />
            <stop offset="0.55" stopColor="#fcd232" />
            <stop offset="1" stopColor="#eaa91c" />
          </radialGradient>
          <linearGradient id="pet-duck-wing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffe866" />
            <stop offset="1" stopColor="#f7bf1f" />
          </linearGradient>
          <linearGradient id="pet-duck-beak" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffa23a" />
            <stop offset="1" stopColor="#f2741a" />
          </linearGradient>
          <linearGradient id="pet-frog-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9be57f" />
            <stop offset="0.6" stopColor="#6fcb5b" />
            <stop offset="1" stopColor="#4aa646" />
          </linearGradient>
          <radialGradient id="pet-frog-head" cx="0.4" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#b4f08f" />
            <stop offset="0.55" stopColor="#7fd566" />
            <stop offset="1" stopColor="#52ad4a" />
          </radialGradient>
        </defs>
        <g className="pet-bob">{animal === "frog" ? <FrogBody /> : <DuckBody />}</g>
      </svg>
      <span className="pet-heart" aria-hidden="true">♥</span>
    </div>
  );
}
