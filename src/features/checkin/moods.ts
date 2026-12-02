export const CHECKIN_MOODS = [
  "happy",
  "calm",
  "tired",
  "stressed",
  "sad",
  "excited",
  "need_space",
  "miss_you",
  "angry",
  "sulky",
  "playful",
  "cozy",
  "thankful",
] as const;

export type CheckinMood = (typeof CHECKIN_MOODS)[number];

const LABELS: Record<CheckinMood, string> = {
  happy: "Happy",
  calm: "Calm",
  tired: "Tired",
  stressed: "Stressed",
  sad: "Sad",
  excited: "Excited",
  need_space: "Need space",
  miss_you: "Miss you",
  angry: "Angry",
  sulky: "Sulky",
  playful: "Playful",
  cozy: "Cozy",
  thankful: "Thankful",
};

const EMOJI: Record<CheckinMood, string> = {
  happy: "😊",
  calm: "😌",
  tired: "😴",
  stressed: "😣",
  sad: "🥲",
  excited: "🤩",
  need_space: "🫧",
  miss_you: "🥺",
  angry: "😠",
  sulky: "😒",
  playful: "😜",
  cozy: "🧣",
  thankful: "🌼",
};

export function moodEmoji(mood: string): string {
  return isCheckinMood(mood) ? EMOJI[mood] : "✨";
}

export function isCheckinMood(value: string): value is CheckinMood {
  return (CHECKIN_MOODS as readonly string[]).includes(value);
}

export function moodLabel(mood: string): string {
  return isCheckinMood(mood) ? LABELS[mood] : mood;
}
