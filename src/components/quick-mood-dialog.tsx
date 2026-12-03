"use client";

import { useState } from "react";
import { CHECKIN_MOODS, moodEmoji, moodLabel } from "@/features/checkin/moods";
import { ModalDialog } from "./modal-dialog";

export function QuickMoodDialog({ mood, onSave, onClose, onFullCheckin }: {
  mood: string | null;
  onSave: (mood: string) => Promise<{ error: string | null }>;
  onClose: () => void;
  onFullCheckin: (mood?: string) => void;
}) {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function pick(value: string) {
    if (pending) return;
    if (value === "need_space") {
      onFullCheckin(value);
      return;
    }
    setPending(value);
    setError(null);
    try {
      const result = await onSave(value);
      if (result.error) setError(result.error);
      else onClose();
    } catch {
      setError("Could not save your mood. Please try again.");
    } finally {
      setPending(null);
    }
  }

  return (
    <ModalDialog labelledBy="quick-mood-title" onClose={onClose}>
      <div className="memory-dialog-body">
        <div className="memory-dialog-head">
          <h2 id="quick-mood-title">How do you feel today?</h2>
          <button type="button" className="text-button" onClick={onClose}>Close</button>
        </div>
        <div className="mood-picker" role="group" aria-label="Today's mood">
          {CHECKIN_MOODS.map((value) => (
            <button type="button" className="quick-mood-choice" key={value}
              aria-pressed={mood === value} disabled={pending !== null} aria-busy={pending === value}
              onClick={() => void pick(value)}>
              <span aria-hidden="true">{moodEmoji(value)}</span> {pending === value ? "Saving…" : moodLabel(value)}
            </button>
          ))}
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="button" className="text-button" disabled={pending !== null} onClick={() => onFullCheckin()}>
          Add a note or photo
        </button>
      </div>
    </ModalDialog>
  );
}
