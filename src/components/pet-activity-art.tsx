import type { PetActivity } from "@/features/pets/activity";

export function PetActivityArt({ activity }: { activity: PetActivity }) {
  const art = {
    sleep: <>
      <path d="M5 22q10-15 26-10 14 2 17 20v4H5Z" fill="#b9a2e8" />
      <path d="M8 24q18-1 35 6M16 15l-1 20m12-23 2 24m9-18 2 18" fill="none" stroke="#fff1fd" />
    </>,
    fireflies: <g className="pet-activity-glimmer" fill="#ffe89b" stroke="#6b4c29">
      <circle cx="8" cy="27" r="3" /><circle cx="42" cy="11" r="3.5" /><circle cx="50" cy="25" r="2" />
    </g>,
    moon: <path d="M48 9a9 9 0 1 0 6 13A9 9 0 0 1 48 9Z" fill="#fff0b0" />,
    book: <>
      <path d="M13 21q9-3 15 3 6-6 15-3v13q-9-2-15 3-6-5-15-3Z" fill="#fff2cf" />
      <path d="M28 24v13m-11-9 7 1m8 0 7-1" fill="none" />
    </>,
    water: <>
      <path d="M13 24q-9-7-10 1 0 4 9 5m15-4 12-6 2 4-13 9" fill="#a5d6ef" />
      <path d="M11 22h18l-2 14H13Z" fill="#84c9e8" />
      <path className="pet-activity-glimmer" d="m43 27 2 2m4 0 2 3m-7 0 2 2" fill="none" stroke="#5babc9" />
    </>,
    pond: <path className="pet-activity-glimmer" d="M4 28q4-6 8 0m-6 5q6 4 12 0m23-1q6 4 12 0" fill="none" stroke="#e0fbff" />,
    window: <path d="M7 28h23l5 8H3Z" fill="#edb8bf" />,
    mail: <>
      <rect x="14" y="21" width="30" height="15" rx="3" fill="#fff2da" />
      <path d="m15 22 14 9 14-9" fill="none" />
      <path d="M29 32c-7-4-3-7 0-5 3-2 7 1 0 5Z" fill="#ec8ca2" stroke="none" />
    </>,
  }[activity];

  return (
    <svg className="pet-activity-art" viewBox="0 0 56 40" aria-hidden="true"
      stroke="#684739" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {art}
    </svg>
  );
}
