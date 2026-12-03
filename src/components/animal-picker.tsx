"use client";

import { useState, useTransition } from "react";
import { setAnimal } from "@/features/pets/actions";
import { ANIMALS, ANIMAL_LABELS, type Animal } from "@/features/pets/animals";
import { Pet } from "./pet";

/** Chooses the signed-in member's own animal. Calls onChange at once so the scene updates without a reload. */
export function AnimalPicker({
  initial,
  onChange,
}: {
  initial: Animal;
  onChange?: (animal: Animal) => void;
}) {
  const [value, setValue] = useState<Animal>(initial);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function choose(next: Animal) {
    if (next === value) return;
    const previous = value;
    setValue(next);
    setError(null);
    onChange?.(next);
    startTransition(async () => {
      const result = await setAnimal(next);
      if (result.error) {
        setValue(previous);
        onChange?.(previous);
        setError(result.error);
      }
    });
  }

  return (
    <fieldset className="animal-picker">
      <legend>Your animal</legend>
      <div className="animal-picker-row">
        {ANIMALS.map((animal) => (
          <button
            key={animal}
            type="button"
            className="animal-choice"
            aria-pressed={value === animal}
            aria-busy={isPending && value === animal}
            disabled={isPending}
            onClick={() => choose(animal)}
          >
            <span className="animal-choice-art" aria-hidden="true">
              <Pet animal={animal} pose="look" cheer={null} />
            </span>
            <span>{ANIMAL_LABELS[animal]}</span>
          </button>
        ))}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </fieldset>
  );
}
