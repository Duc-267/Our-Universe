import type { YardPeriod } from "../couple/daylight";
import type { PairAct } from "./scene";

export type PetActivity = "sleep" | "fireflies" | "moon" | "book" | "water" | "pond" | "window" | "mail";

const ROTATION: Record<YardPeriod, readonly PetActivity[]> = {
  morning: ["water", "pond"],
  afternoon: ["book", "pond"],
  sunset: ["window", "book"],
  night: ["sleep", "fireflies", "moon"],
};

type ActivityCapsule = {
  isCreator: boolean;
  openedAt: string | null;
  canOpen: boolean;
  unlockAt: string;
};

export function choosePetActivity(period: YardPeriod, rotationTime: number, now: number, capsules: readonly ActivityCapsule[]): PetActivity {
  const incoming = capsules.filter((capsule) => !capsule.isCreator && !capsule.openedAt);
  if (incoming.some((capsule) => capsule.canOpen)) return "mail";
  if (incoming.some((capsule) => {
    const remaining = Date.parse(capsule.unlockAt) - now;
    return remaining > 0 && remaining <= 86_400_000;
  })) return "window";

  const choices = ROTATION[period];
  return choices[Math.floor(rotationTime / 900_000) % choices.length];
}

export function canShowPetActivity(act: PairAct, primaryMood: string | null, cheering: boolean) {
  if (cheering || primaryMood === "angry" || primaryMood === "sulky" || primaryMood === "need_space" ||
    primaryMood === "sad" || primaryMood === "stressed") return false;
  return (
    act === "idle" || act === "solo" || act === "swim" ||
    (act === "comfort" && primaryMood === "tired")
  );
}

const CAPTIONS: Record<PetActivity, string> = {
  sleep: "sleeping under a little quilt",
  fireflies: "watching fireflies",
  moon: "looking up at the moon",
  book: "reading a book",
  water: "watering the plants",
  pond: "playing by the pond",
  window: "sitting by the window",
  mail: "reading by the mailbox",
};

export function activityStyle(activity: PetActivity, mood: string | null) {
  if (activity === "sleep" || (mood === "tired" && (activity === "book" || activity === "mail"))) return "doze";
  if (activity === "water" && (mood === "happy" || mood === "excited")) return "bob";
  return "none";
}

export function describeActivity(name: string, activity: PetActivity, mood: string | null) {
  const action = activity !== "sleep" && activityStyle(activity, mood) === "doze"
    ? `dozing off while ${CAPTIONS[activity]}`
    : CAPTIONS[activity];
  return `${name} is ${action}.`;
}
