import type { CareKind } from "./rules";

/** A care message the viewer is allowed to read: one they sent, or one delivered to them. */
export type CareRow = {
  id: string;
  checkinId: string;
  kind: CareKind;
  sentByMe: boolean;
  senderName: string;
  body: string | null;
  thumbUrl: string | null;
  fullPath: string | null;
  deliverAt: string;
  seenAt: string | null;
  replyBody: string | null;
  repliedAt: string | null;
  replySeenAt: string | null;
};

/** The partner's check-in for today, which decides whether a box invites an answer. */
export type PartnerCheckin = {
  id: string;
  name: string;
  mood: string;
  spaceUntil: string | null;
};
