"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { defaultSpaceInput, hasPassed, parseSpaceUntil, toLocalInputValue } from "@/features/care/rules";
import { saveCheckin } from "@/features/checkin/actions";
import { CHECKIN_MOODS, moodEmoji, moodLabel } from "@/features/checkin/moods";
import { poseForMood } from "@/features/checkin/weather";
import { preparePhoto } from "@/features/media/prepare";
import type { Animal } from "@/features/pets/animals";
import { uploadCheckinPhoto } from "@/features/media/upload";
import { createClient } from "@/lib/supabase/client";
import { Pet } from "./pet";
import { PhotoField } from "./photo-field";

export type CheckinRow = {
  id: string;
  authorUserId: string;
  authorName: string;
  localDate: string;
  mood: string;
  note: string | null;
  isMine: boolean;
  thumbUrl: string | null;
  fullPath: string | null;
  /** When a "need space" window ends. Null for every other mood. */
  spaceUntil: string | null;
};

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function CheckInPanel({
  coupleId,
  today,
  checkins,
  animals,
  initialMood,
}: {
  coupleId: string;
  today: string;
  checkins: CheckinRow[];
  animals: { me: Animal; them: Animal | null };
  initialMood?: string;
}) {
  const router = useRouter();
  const todays = checkins.filter((row) => row.localDate === today);
  const mine = todays.find((row) => row.isMine) ?? null;
  const partner = todays.find((row) => !row.isMine) ?? null;
  const earlier = checkins.filter((row) => row.localDate !== today).slice(0, 12);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [fullUrl, setFullUrl] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(initialMood ?? null);
  // The end time starts from a window already saved, and otherwise from two hours out once chosen.
  const [spaceValue, setSpaceValue] = useState(() =>
    mine?.spaceUntil && !hasPassed(mine.spaceUntil)
      ? toLocalInputValue(new Date(mine.spaceUntil))
      : initialMood === "need_space" ? defaultSpaceInput() : "",
  );
  const activeMood = picked ?? mine?.mood ?? null;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const data = new FormData(event.currentTarget);
    if (activeMood === "need_space") {
      const parsed = parseSpaceUntil(spaceValue);
      if ("error" in parsed) {
        setError(parsed.error);
        setPending(false);
        return;
      }
      data.set("space_until", parsed.iso);
    }
    const saved = await saveCheckin({ error: null, checkinId: null }, data);
    if (saved.error || !saved.checkinId) {
      setError(saved.error ?? "Could not save today's check-in.");
      setPending(false);
      return;
    }
    if (files[0]) {
      try {
        const prepared = await preparePhoto(files[0]);
        await uploadCheckinPhoto(createClient(), coupleId, saved.checkinId, prepared);
        setFiles([]);
      } catch (uploadError) {
        setError(uploadError instanceof Error ? uploadError.message : "Could not attach this photo.");
        setPending(false);
        return;
      }
    }
    setPending(false);
    setPicked(null);
    router.refresh();
  }

  return (
    <section className="checkin-panel" aria-labelledby="checkin-heading">
      <div className="checkin-today">
        <h2 id="checkin-heading">How is today?</h2>
        <div className="checkin-pair">
          <div className="checkin-person">
            <span className="checkin-pet" aria-hidden="true">
              <Pet animal={animals.me} pose={poseForMood(mine?.mood)} cheer={null} />
            </span>
            <span className="checkin-face" aria-hidden="true">{mine ? moodEmoji(mine.mood) : "·"}</span>
            <span className="checkin-who">You</span>
            <span className="checkin-mood">{mine ? moodLabel(mine.mood) : "Not yet"}</span>
            {mine?.thumbUrl && (
              <button
                type="button"
                className="checkin-photo"
                onClick={async () => {
                  if (!mine.fullPath) return;
                  const { data } = await createClient().storage.from("universe-media").createSignedUrl(mine.fullPath, 120);
                  if (data?.signedUrl) setFullUrl(data.signedUrl);
                }}
              >
                <img src={mine.thumbUrl} alt="Your check-in photo" />
              </button>
            )}
          </div>
          <span className="checkin-link" aria-hidden="true">♥</span>
          <div className="checkin-person">
            {animals.them && (
              <span className="checkin-pet" aria-hidden="true">
                <Pet animal={animals.them} pose={poseForMood(partner?.mood)} cheer={null} />
              </span>
            )}
            <span className="checkin-face" aria-hidden="true">{partner ? moodEmoji(partner.mood) : "·"}</span>
            <span className="checkin-who">{partner?.authorName ?? "Your partner"}</span>
            <span className="checkin-mood">{partner ? moodLabel(partner.mood) : "Not yet"}</span>
            {partner?.thumbUrl && (
              <button
                type="button"
                className="checkin-photo"
                onClick={async () => {
                  if (!partner.fullPath) return;
                  const { data } = await createClient().storage.from("universe-media").createSignedUrl(partner.fullPath, 120);
                  if (data?.signedUrl) setFullUrl(data.signedUrl);
                }}
              >
                <img src={partner.thumbUrl} alt="Partner check-in photo" />
              </button>
            )}
          </div>
        </div>
        {mine?.mood === "need_space" && mine.spaceUntil && !hasPassed(mine.spaceUntil) && (
          <p className="checkin-space" role="status">Taking space until {formatTime(mine.spaceUntil)}.</p>
        )}
        {partner?.note && <p className="checkin-partner">“{partner.note}”</p>}
        <form key={`${mine?.mood ?? "new"}:${mine?.note ?? ""}:${mine?.thumbUrl ?? ""}`} onSubmit={onSubmit} className="checkin-form">
          <fieldset className="mood-picker">
            <legend className="sr-only">Mood</legend>
            {CHECKIN_MOODS.map((mood) => (
              <label key={mood} className="mood-option">
                <input type="radio" name="mood" value={mood} checked={activeMood === mood} onChange={(event) => {
                  setPicked(event.target.value);
                  if (mood === "need_space" && !spaceValue) setSpaceValue(defaultSpaceInput());
                }} required />
                <span><span aria-hidden="true">{moodEmoji(mood)}</span> {moodLabel(mood)}</span>
              </label>
            ))}
          </fieldset>
          {activeMood === "need_space" && (
            <div className="checkin-space-field">
              <label htmlFor="checkin-space-until">Your space ends at</label>
              <input
                id="checkin-space-until"
                type="datetime-local"
                autoFocus={initialMood === "need_space"}
                value={spaceValue}
                suppressHydrationWarning
                onChange={(event) => setSpaceValue(event.target.value)}
                required
              />
              <p className="field-help">Up to 24 hours. A message from your partner will wait until then.</p>
            </div>
          )}
          <label className="sr-only" htmlFor="checkin-note">Note</label>
          <input
            id="checkin-note"
            name="note"
            maxLength={280}
            placeholder="A short note, if you want"
            defaultValue={mine?.note ?? ""}
          />
          <PhotoField files={files} onFiles={setFiles} multiple={false} max={1} />
          <button className="primary-button checkin-save" type="submit" disabled={pending}>
            {pending ? "Saving…" : mine ? "Update today" : "Share today"}
          </button>
        </form>
        {(error) && <p className="form-error" role="alert">{error}</p>}
        {fullUrl && (
          <div className="photo-full-wrap">
            <button type="button" className="text-button" onClick={() => setFullUrl(null)}>Close photo</button>
            <img className="photo-full" src={fullUrl} alt="Check-in photo" />
          </div>
        )}
      </div>
      {earlier.length > 0 && (
        <details className="checkin-history">
          <summary>Earlier check-ins</summary>
          <ul>
            {earlier.map((row) => (
              <li key={row.id}>
                <span>{formatDate(row.localDate)}</span>
                <span>{row.authorName} · <span aria-hidden="true">{moodEmoji(row.mood)}</span> {moodLabel(row.mood)}</span>
                {row.note && <span className="checkin-note">{row.note}</span>}
                {row.thumbUrl && <img className="checkin-history-thumb" src={row.thumbUrl} alt="" />}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
