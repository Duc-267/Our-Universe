"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

export async function savePersonalTimezone(timezone: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("set_personal_timezone", { p_timezone: timezone.trim() });
  if (error) return { error: "Enter a valid time zone, such as Asia/Seoul." };
  revalidatePath("/couple/settings");
  return { error: null };
}
