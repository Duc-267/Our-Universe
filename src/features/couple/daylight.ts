export type YardPeriod = "morning" | "afternoon" | "sunset" | "night";

export function yardPeriod(hour: number): YardPeriod {
  if (hour < 5 || hour >= 19) return "night";
  if (hour < 11) return "morning";
  if (hour < 17) return "afternoon";
  return "sunset";
}

export function wallClock(instant: number, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(instant);
}

export function effectiveYardZone(personal: string | null | undefined, shared: string): string {
  for (const zone of [personal, shared]) {
    if (!zone) continue;
    try {
      return new Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone;
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
    }
  }
  return "UTC";
}

export function previewClock(value: string | undefined): string | undefined {
  return value && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : undefined;
}

export function currentMinute() {
  return Math.floor(Date.now() / 60_000) * 60_000;
}
