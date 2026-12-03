"use client";

import { useState, useSyncExternalStore } from "react";
import { currentMinute, wallClock, yardPeriod } from "@/features/couple/daylight";

function subscribe(onChange: () => void) {
  let timer: number;
  const tick = () => {
    window.clearTimeout(timer);
    onChange();
    timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000));
  };
  tick();
  document.addEventListener("visibilitychange", tick);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}

export function useYardClock(initialMinute: number, timeZone: string, previewTime?: string) {
  const minute = useSyncExternalStore(subscribe, currentMinute, () => initialMinute);
  const viewerTime = previewTime ?? wallClock(minute, timeZone);
  const [hours, minutes] = viewerTime.split(":").map(Number);
  return {
    minute,
    period: yardPeriod(hours),
    activityTime: previewTime ? (hours * 60 + minutes) * 60_000 : minute,
  };
}

export function PartnerClock({ minute, name, timeZone }: {
  minute: number;
  name: string;
  timeZone: string;
}) {
  const [visible, setVisible] = useState(true);
  return (
    <button type="button" className="yard-partner-clock" aria-expanded={visible}
      onClick={() => setVisible((value) => !value)}>
      {visible ? <><span>{name} · {wallClock(minute, timeZone)}</span><span className="sr-only"> — Hide local time</span></> : "Show partner’s time"}
    </button>
  );
}
