"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { CARE_MAX_LENGTH } from "./rules";

export type CareState = { error: string | null };

function text(value: string) {
  return value.trim();
}

function messageFor(error: { message: string }): string {
  if (error.message.includes("already_sent")) return "You already answered this one.";
  if (error.message.includes("care_not_available")) return "This check-in has changed, so there is nothing to answer.";
  if (error.message.includes("reply_not_available")) return "This message already has a reply.";
  if (error.message.includes("invalid_care")) return "Write between 1 and 280 characters.";
  return "Could not send this. Please try again.";
}

/** Answer today's check-in with a short message (comfort, or a message that waits for the end of space). */
export async function sendCareText(checkinId: string, body: string): Promise<CareState> {
  const message = text(body);
  if (!message || message.length > CARE_MAX_LENGTH) return { error: "Write between 1 and 280 characters." };
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("send_care", { p_checkin_id: checkinId, p_body: message });
  if (error) return { error: messageFor(error) };
  revalidatePath("/universe");
  return { error: null };
}

/** The recipient sends the one allowed reply. */
export async function replyCare(careId: string, body: string): Promise<CareState> {
  const message = text(body);
  if (!message || message.length > CARE_MAX_LENGTH) return { error: "Write between 1 and 280 characters." };
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("reply_care", { p_care_id: careId, p_body: message });
  if (error) return { error: messageFor(error) };
  revalidatePath("/universe");
  return { error: null };
}

export async function markCareSeen(careId: string): Promise<CareState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("mark_care_seen", { p_care_id: careId });
  if (error) return { error: "Could not close this." };
  revalidatePath("/universe");
  return { error: null };
}

export async function markReplySeen(careId: string): Promise<CareState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("mark_reply_seen", { p_care_id: careId });
  if (error) return { error: "Could not close this." };
  revalidatePath("/universe");
  return { error: null };
}
