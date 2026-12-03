import type { YardPeriod } from "../couple/daylight";

export type GardenPetMode = "chase" | "lounge" | "nap";

/** Minutes the poodle and cat keep doing one thing before they may switch. */
export const GARDEN_PET_WINDOW = 20;

const ROTATION: Record<YardPeriod, readonly GardenPetMode[]> = {
  morning: ["chase", "lounge"],
  afternoon: ["lounge", "nap", "chase"],
  sunset: ["chase", "lounge"],
  night: ["nap"],
};

/** One activity per 20-minute window of the viewer's local time, so the pets never flip between moods. */
export function gardenPetMode(period: YardPeriod, wallTime: string): GardenPetMode {
  const [hours, minutes] = wallTime.split(":").map(Number);
  const choices = ROTATION[period];
  return choices[Math.floor((hours * 60 + minutes) / GARDEN_PET_WINDOW) % choices.length];
}
