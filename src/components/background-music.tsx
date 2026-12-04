"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { LibraryTrack } from "@/features/music/library";
import { MusicPlayer } from "./music-player";

export function BackgroundMusic() {
  const pathname = usePathname();
  const [library, setLibrary] = useState<LibraryTrack[]>([]);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/music", { credentials: "same-origin" })
      .then((response) => (response.ok ? response.json() : { tracks: [] }))
      .then((body: { tracks?: LibraryTrack[] }) => {
        if (!cancelled) setLibrary(Array.isArray(body.tracks) ? body.tracks : []);
      })
      .catch(() => {
        if (!cancelled) setLibrary([]);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return <MusicPlayer library={library} />;
}
