import { isCheckinMood, type CheckinMood } from "./moods";

export type SkyWeather = "quiet" | "warm" | "clear" | "rain" | "restless" | "still" | "tender";
export type PetPose =
  | "look"
  | "bounce"
  | "glide"
  | "droop"
  | "fidget"
  | "rest"
  | "tired"
  | "lean"
  | "fume"
  | "sulk"
  | "play"
  | "snuggle"
  | "bow"
  | "offer";

export type CoupleSky = {
  tints: SkyWeather[];
};

const WEATHER: Record<CheckinMood, SkyWeather> = {
  happy: "warm",
  excited: "warm",
  calm: "clear",
  sad: "rain",
  stressed: "restless",
  tired: "still",
  need_space: "still",
  miss_you: "tender",
  angry: "restless",
  sulky: "still",
  playful: "clear",
  cozy: "tender",
  thankful: "warm",
};

const POSE: Record<CheckinMood, PetPose> = {
  happy: "bounce",
  excited: "bounce",
  calm: "glide",
  sad: "droop",
  stressed: "fidget",
  tired: "tired",
  need_space: "rest",
  miss_you: "lean",
  angry: "fume",
  sulky: "sulk",
  playful: "play",
  cozy: "snuggle",
  thankful: "bow",
};

export const SKY_TINT: Record<SkyWeather, string | null> = {
  quiet: null,
  warm: "rgba(255, 168, 96, 0.13)",
  clear: "rgba(150, 210, 255, 0.06)",
  rain: "rgba(96, 128, 196, 0.2)",
  restless: "rgba(190, 120, 255, 0.08)",
  still: "rgba(20, 14, 48, 0.18)",
  tender: "rgba(255, 128, 176, 0.13)",
};

/** One person's mood picks their animal's pose. No check-in is a curious, unhurried look. */
export function poseForMood(mood: string | null | undefined): PetPose {
  return mood && isCheckinMood(mood) ? POSE[mood] : "look";
}

/** Both of today's moods shape the sky; their tints stack. No check-in leaves a quiet sky. */
export function skyFromMoods(moods: string[]): CoupleSky {
  const known = [...new Set(moods.filter(isCheckinMood))];
  if (known.length === 0) return { tints: ["quiet"] };
  return { tints: known.map((mood) => WEATHER[mood]) };
}
