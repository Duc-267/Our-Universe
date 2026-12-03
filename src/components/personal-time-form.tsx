"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { savePersonalTimezone } from "@/features/couple/personal-time-actions";

const subscribe = () => () => {};
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const serverZone = () => "";

export function PersonalTimeForm({ saved, shared }: { saved: string | null; shared: string }) {
  const suggested = useSyncExternalStore(subscribe, browserZone, serverZone);
  const [draft, setValue] = useState<string | null>(null);
  const value = draft ?? saved ?? suggested;
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form className="form-stack" onSubmit={(event) => {
      event.preventDefault();
      startTransition(async () => {
        try {
          const result = await savePersonalTimezone(value);
          setMessage(result.error ? { text: result.error, error: true } : { text: "Time zone saved.", error: false });
        } catch {
          setMessage({ text: "Could not save your time zone. Try again.", error: true });
        }
      });
    }}>
      <label htmlFor="personal-timezone">Your time zone</label>
      <input id="personal-timezone" value={value} onChange={(event) => setValue(event.target.value)}
        disabled={pending} placeholder={shared} required maxLength={100} />
      <p className="field-help">{!saved && `Until you save a choice, your time zone is ${shared}. `}Your shared dates stay the same.</p>
      <button type="button" className="text-button" disabled={pending} onClick={() => {
        setValue(suggested || shared);
        setMessage(null);
      }}>Use this device’s time zone</button>
      <button className="primary-button" type="submit" disabled={pending} aria-busy={pending}>
        {pending ? "Saving…" : "Save my time zone"}
      </button>
      {message && <p className={message.error ? "form-error" : "form-success"} role={message.error ? "alert" : "status"}>{message.text}</p>}
    </form>
  );
}
