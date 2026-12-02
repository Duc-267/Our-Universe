import type { DuckPose } from "@/features/checkin/weather";

export type DuckCheer = "memory" | "checkin";

export function Duck({ pose, cheer }: { pose: DuckPose | "still"; cheer: DuckCheer | null }) {
  return (
    <div className="duck-motion" data-pose={pose} data-cheer={cheer ?? ""}>
      <svg className="duck-art" viewBox="0 0 240 200" aria-hidden="true">
        <defs>
          <linearGradient id="duck-body-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe04f" />
            <stop offset="0.6" stopColor="#f9c62a" />
            <stop offset="1" stopColor="#e39a18" />
          </linearGradient>
          <radialGradient id="duck-head-shade" cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#ffec70" />
            <stop offset="0.55" stopColor="#fcd232" />
            <stop offset="1" stopColor="#eaa91c" />
          </radialGradient>
          <linearGradient id="duck-wing-shade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffe866" />
            <stop offset="1" stopColor="#f7bf1f" />
          </linearGradient>
          <linearGradient id="duck-beak-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffa23a" />
            <stop offset="1" stopColor="#f2741a" />
          </linearGradient>
        </defs>
        <g className="duck-bob">
          <path
            className="duck-body"
            d="M178 116c14 20 6 54-34 60l-54 0c-34 0-52-20-50-46 1-14 3-28-6-46 16 0 30 10 38 22 20-12 52-14 76-6z"
          />
          <path className="duck-belly-shine" d="M150 160c10-4 18-12 20-22" />
          <g className="duck-wing">
            <path
              className="duck-wing-shape"
              d="M82 122c10-16 40-18 52 0 7 12-1 30-22 32-12 1-22-2-28-8-6 2-12-2-11-8-6-2-7-10 1-13-3-2-1-3 8-3z"
            />
            <path className="duck-line" d="M90 138c8 3 18 2 26-3" />
            <path className="duck-line" d="M94 128c9 2 18 1 26-4" />
          </g>
          <g className="duck-head">
            <circle className="duck-head-shape" cx="150" cy="78" r="44" />
            <ellipse className="duck-head-shine" cx="130" cy="52" rx="10" ry="6" transform="rotate(-28 130 52)" />
            <ellipse className="duck-blush" cx="128" cy="94" rx="9" ry="6" />
            <ellipse className="duck-blush" cx="176" cy="94" rx="6" ry="4.5" />
            <path className="duck-brow duck-brow-near" d="M131 57c6-5 13-5 18-1" />
            <path className="duck-brow duck-brow-far" d="M164 55c5-4 11-4 15 0" />
            <path className="duck-tear" d="M134 88c-3 5-4 8-1 10 3 2 6-1 5-4-1-2-2-4-4-6z" />
            <g className="duck-eye">
              <ellipse cx="140" cy="74" rx="8.5" ry="10.5" />
              <circle className="duck-shine" cx="143" cy="69" r="3.4" />
              <circle className="duck-shine" cx="137.5" cy="79" r="1.5" />
              <ellipse cx="171" cy="72" rx="7.5" ry="9.5" />
              <circle className="duck-shine" cx="173.5" cy="67.5" r="3" />
              <circle className="duck-shine" cx="168.5" cy="76.5" r="1.3" />
            </g>
            <path className="duck-shut" d="M132 76c5 5 12 5 17 0M164 74c4 4 10 4 14 0" />
            <path className="duck-beak" d="M174 84c14-11 38-11 52 2-9 13-34 17-52 10-6-4-6-8 0-12z" />
            <path className="duck-beak-line" d="M180 92c12 3 26 2 40-5" />
          </g>
        </g>
      </svg>
      <span className="duck-heart" aria-hidden="true">♥</span>
    </div>
  );
}
