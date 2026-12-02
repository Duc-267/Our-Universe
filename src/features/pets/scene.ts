import { isCheckinMood } from "@/features/checkin/moods";
import { poseForMood, type PetPose } from "@/features/checkin/weather";

export type PairAct = "solo" | "idle" | "swim" | "comfort" | "chase" | "sulk" | "space" | "gift" | "snuggle" | "play";
export type Who = "me" | "them";

export type PairScene = {
  act: PairAct;
  /** The animal the act is about; the other one reacts. */
  primary: Who;
  poses: Record<Who, PetPose>;
};

const CHEERFUL = new Set(["happy", "excited", "calm"]);

function known(mood: string | null | undefined): string | null {
  return mood && isCheckinMood(mood) ? mood : null;
}

/**
 * Decide how the two animals behave from today's two moods. The first rule that
 * matches wins. Every reaction is affectionate: nobody is blamed or ranked, and
 * no check-in is just a curious animal.
 */
export function directPair(meMood: string | null | undefined, themMood: string | null | undefined): PairScene {
  const mood: Record<Who, string | null> = { me: known(meMood), them: known(themMood) };
  const own: Record<Who, PetPose> = { me: poseForMood(mood.me), them: poseForMood(mood.them) };

  const who = (test: (value: string | null) => boolean): Who | null =>
    test(mood.me) ? "me" : test(mood.them) ? "them" : null;
  const is = (...values: string[]) => (value: string | null) => value !== null && values.includes(value);

  const focus = (act: PairAct, primary: Who, reaction: PetPose): PairScene => {
    const other: Who = primary === "me" ? "them" : "me";
    const poses = { ...own };
    // The other animal reacts, unless it shares the same mood and simply mirrors it.
    poses[other] = mood[other] !== null && mood[other] === mood[primary] ? own[other] : reaction;
    return { act, primary, poses };
  };

  if (mood.me === "angry" && mood.them === "angry") return { act: "idle", primary: "me", poses: { ...own } };
  if (mood.me === "sulky" && mood.them === "sulky") return { act: "idle", primary: "me", poses: { ...own } };

  const hot = who(is("angry"));
  if (hot) return focus("chase", hot, "offer");

  const pouting = who(is("sulky"));
  if (pouting) return focus("sulk", pouting, "offer");

  const space = who(is("need_space"));
  if (space) return focus("space", space, "look");

  const low = who(is("sad", "stressed"));
  if (low) return focus("comfort", low, "lean");

  const tired = who(is("tired"));
  if (tired) return focus("comfort", tired, "rest");

  const giver = who(is("thankful"));
  if (giver) return focus("gift", giver, "bounce");

  const close = who(is("cozy", "miss_you"));
  if (close) return focus("snuggle", close, "snuggle");

  const player = who(is("playful"));
  if (player) return focus("play", player, "bounce");

  if (mood.me !== null && mood.them !== null && CHEERFUL.has(mood.me) && CHEERFUL.has(mood.them)) {
    return { act: "swim", primary: "me", poses: { ...own } };
  }
  return { act: "idle", primary: "me", poses: { ...own } };
}

/** Before the partner joins, one animal floats alone. */
export function directSolo(meMood: string | null | undefined): PairScene {
  return { act: "solo", primary: "me", poses: { me: poseForMood(meMood), them: "look" } };
}

/** One short sentence for screen readers. It never says who is upset. */
export function describePair(scene: PairScene, names: Record<Who, string>): string {
  const primary = names[scene.primary];
  const other = names[scene.primary === "me" ? "them" : "me"];
  switch (scene.act) {
    case "solo":
      return `${names.me} is floating on the pond.`;
    case "swim":
      return `${names.me} and ${names.them} are swimming together.`;
    case "play":
      return `${primary} and ${other} are playing in the pond.`;
    case "snuggle":
      return `${names.me} and ${names.them} are snuggled up.`;
    case "gift":
      return `${primary} is giving ${other} a flower.`;
    case "comfort":
      return `${other} is sitting close to ${primary}.`;
    case "space":
      return `${other} is giving ${primary} some room.`;
    case "sulk":
      return `${other} is sitting nearby with a flower for ${primary}.`;
    case "chase":
      return `${other} is following ${primary} with a flower.`;
    default:
      return `${names.me} and ${names.them} are floating on the pond.`;
  }
}
