"use server";

import { revalidatePath } from "next/cache";
import { parseSpaceUntil } from "@/features/care/rules";
import { currentCoupleId, requireUser } from "@/lib/auth";
import { isCheckinMood } from "./moods";

export type CheckinState = { error: string | null; checkinId: string | null };

export async function saveQuickMood(mood: string): Promise<{ error: string | null }> {
  if (!isCheckinMood(mood) || mood === "need_space") {
    return { error: "Choose a mood or set an end time for taking space." };
  }
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("save_quick_mood", { p_mood: mood });
  if (error) return { error: "Could not save your mood. Please try again." };
  revalidatePath("/universe");
  return { error: null };
}

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function saveCheckin(
  _previous: CheckinState,
  formData: FormData,
): Promise<CheckinState> {
  const mood = field(formData, "mood");
  const note = field(formData, "note");
  if (!isCheckinMood(mood)) {
    return { error: "Choose how today feels.", checkinId: null };
  }
  if (note.length > 280) {
    return { error: "Notes are limited to 280 characters.", checkinId: null };
  }

  let spaceUntil: string | null = null;
  if (mood === "need_space") {
    const parsed = parseSpaceUntil(field(formData, "space_until"));
    if ("error" in parsed) return { error: parsed.error, checkinId: null };
    spaceUntil = parsed.iso;
  }

  const { supabase, userId } = await requireUser();
  const coupleId = await currentCoupleId(supabase, userId);
  if (!coupleId) return { error: "Join a home before checking in.", checkinId: null };

  const { data, error } = await supabase.rpc("save_checkin", {
    p_mood: mood,
    p_note: note || null,
    p_space_until: spaceUntil,
  });
  if (error || typeof data !== "string") {
    console.error("save_checkin failed:", error?.message ?? "unexpected rpc result");
    return { error: "Could not save today's check-in. Please try again.", checkinId: null };
  }

  revalidatePath("/universe");
  return { error: null, checkinId: data };
}
