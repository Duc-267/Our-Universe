export type CareKind = "comfort" | "photo" | "space";

/** Which kind of answer a check-in mood invites. The database applies the same mapping. */
export function careKindForMood(mood: string | null | undefined): CareKind | null {
  switch (mood) {
    case "sad":
    case "tired":
    case "stressed":
      return "comfort";
    case "miss_you":
      return "photo";
    case "need_space":
      return "space";
    default:
      return null;
  }
}

export const CARE_MAX_LENGTH = 280;

/** The longest "need space" window, in milliseconds. */
export const SPACE_MAX_MS = 24 * 60 * 60 * 1000;
export const SPACE_MIN_MS = 60 * 1000;
export const SPACE_DEFAULT_MS = 2 * 60 * 60 * 1000;

/** A value for an `<input type="datetime-local">` in the viewer's own time zone. */
export function toLocalInputValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * True once the instant has passed. These two clock reads live here, not in components, so a
 * component's render does not call the clock directly.
 */
export function hasPassed(iso: string): boolean {
  return new Date(iso).getTime() <= Date.now();
}

/** The starting value for the end-time field: two hours from now, in the viewer's own time zone. */
export function defaultSpaceInput(): string {
  return toLocalInputValue(new Date(Date.now() + SPACE_DEFAULT_MS));
}

/** Checks the end time against the same limits as the database. Returns an ISO instant or an error. */
export function parseSpaceUntil(value: string, now: number = Date.now()): { iso: string } | { error: string } {
  const time = new Date(value).getTime();
  if (!value || Number.isNaN(time)) return { error: "Choose when your space ends." };
  if (time <= now + SPACE_MIN_MS) return { error: "Choose an end time at least a minute from now." };
  if (time > now + SPACE_MAX_MS) return { error: "Space can last up to 24 hours." };
  return { iso: new Date(time).toISOString() };
}
