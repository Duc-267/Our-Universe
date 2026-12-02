import { Pet } from "@/components/pet";
import { CHECKIN_MOODS, isCheckinMood, moodEmoji, moodLabel } from "@/features/checkin/moods";
import { poseForMood } from "@/features/checkin/weather";
import { ANIMALS, ANIMAL_LABELS } from "@/features/pets/animals";

/**
 * Public fixture: every check-in mood on every animal, for visual checks of the expressions.
 * `?moods=angry,tired` limits it to some moods and `?size=14` makes the animals larger (rem).
 */
export default async function PreviewPets({
  searchParams,
}: {
  searchParams: Promise<{ moods?: string; size?: string }>;
}) {
  const { moods, size } = await searchParams;
  const wanted = moods ? moods.split(",").filter(isCheckinMood) : [...CHECKIN_MOODS];
  const width = Math.min(Math.max(Number(size) || 9, 4), 20);
  return (
    <main style={{ padding: "1.5rem", background: "#fff7ec", minHeight: "100vh" }}>
      <h1 style={{ margin: "0 0 1rem" }}>Animal expressions</h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(auto-fill, minmax(${width + 2}rem, 1fr))`,
          gap: "0.8rem",
        }}
      >
        {wanted.flatMap((mood) =>
          ANIMALS.map((animal) => (
            <figure
              key={`${mood}-${animal}`}
              style={{
                margin: 0,
                padding: "0.6rem",
                border: "2px solid rgba(61, 43, 31, 0.15)",
                borderRadius: "1rem",
                background: "#fff",
                textAlign: "center",
              }}
            >
              <div style={{ width: `${width}rem`, margin: "0 auto" }}>
                <Pet animal={animal} pose={poseForMood(mood)} cheer={null} />
              </div>
              <figcaption style={{ fontWeight: 800 }}>
                {moodEmoji(mood)} {moodLabel(mood)} · {ANIMAL_LABELS[animal]}
              </figcaption>
            </figure>
          )),
        )}
      </div>
    </main>
  );
}
