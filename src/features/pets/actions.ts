"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { isAnimal } from "./animals";

export type AnimalState = { error: string | null };

/** A member chooses their own animal. Row security limits the update to their own profile. */
export async function setAnimal(animal: string): Promise<AnimalState> {
  if (!isAnimal(animal)) return { error: "Choose the duck or the frog." };
  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("profiles")
    .update({ animal })
    .eq("id", userId)
    .select("id");
  if (error || !data || data.length !== 1) return { error: "Could not save your animal." };
  revalidatePath("/universe");
  revalidatePath("/couple/settings");
  return { error: null };
}
