export const ANIMALS = ["duck", "frog"] as const;

export type Animal = (typeof ANIMALS)[number];

export const ANIMAL_LABELS: Record<Animal, string> = {
  duck: "Duck",
  frog: "Frog",
};

export function isAnimal(value: unknown): value is Animal {
  return typeof value === "string" && (ANIMALS as readonly string[]).includes(value);
}

/** Until someone chooses, the creator is a duck and the partner is a frog. */
export function resolveAnimal(animal: string | null | undefined, role: string | null | undefined): Animal {
  if (isAnimal(animal)) return animal;
  return role === "partner" ? "frog" : "duck";
}
