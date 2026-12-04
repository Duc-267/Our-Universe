"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LibraryTrack } from "@/features/music/library";
import { shuffleTracks } from "@/features/music/shuffle";
import styles from "./music-player.module.css";

const VOLUME = 0.15;

function sourceList(library: LibraryTrack[]) {
  return library.map(({ id }) => `/api/music/${id}`);
}

export function MusicPlayer({ library }: { library: LibraryTrack[] }) {
  const libraryKey = library.map(({ id }) => id).join(",");
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const context = useRef<AudioContext | null>(null);
  const queue = useRef<number[]>([]);
  const previous = useRef(-1);
  const failures = useRef(0);
  const enabled = useRef(false);
  const playAttempt = useRef(0);
  const sourcesRef = useRef(sourceList(library));

  const stop = useCallback((media: HTMLAudioElement | null) => {
    ++playAttempt.current;
    enabled.current = false;
    media?.pause();
  }, []);

  const play = useCallback((media: HTMLAudioElement, gesture: boolean) => {
    media.volume = context.current ? 1 : VOLUME;
    // Some mobile browsers leave media.volume at 1. Never start at full volume.
    if (media.volume !== VOLUME && !context.current) {
      if (!gesture) return;
      let ctx: AudioContext | undefined;
      try {
        ctx = new AudioContext();
        const gain = ctx.createGain();
        gain.gain.value = VOLUME;
        media.volume = 1;
        ctx.createMediaElementSource(media).connect(gain).connect(ctx.destination);
        context.current = ctx;
      } catch {
        if (ctx) void ctx.close().catch(() => {});
        setError("Trình duyệt không hỗ trợ phát nhạc nền ở âm lượng nhỏ.");
        return;
      }
    }

    if (context.current?.state === "suspended") void context.current.resume().catch(() => {});
    enabled.current = true;
    const attempt = ++playAttempt.current;
    void media.play().catch((reason: unknown) => {
      // A rejected autoplay attempt can be retried from the music button.
      if (playAttempt.current === attempt && reason instanceof DOMException && reason.name === "NotAllowedError") {
        enabled.current = false;
        setPlaying(false);
      }
    });
  }, []);

  const next = useCallback((list: string[], gesture = false) => {
    const media = audio.current;
    if (!media || !list.length) return;
    if (!queue.current.length) queue.current = shuffleTracks(list.length, previous.current);
    const index = queue.current.shift();
    if (index === undefined) return;
    previous.current = index;
    media.src = list[index]!;
    play(media, gesture);
  }, [play]);

  useEffect(() => {
    const media = audio.current;
    return () => {
      stop(media);
      media?.removeAttribute("src");
      media?.load();
      if (context.current) void context.current.close().catch(() => {});
      context.current = null;
    };
  }, [stop]);

  useEffect(() => {
    previous.current = -1;
    queue.current = [];
    failures.current = 0;
    const list = libraryKey ? libraryKey.split(",").map((id) => `/api/music/${id}`) : [];
    sourcesRef.current = list;
    if (!list.length) {
      stop(audio.current);
      audio.current?.removeAttribute("src");
      audio.current?.load();
      return;
    }
    // Keep the current track going when the same library is re-fetched on navigation.
    if (audio.current?.src && enabled.current && !audio.current.paused) return;
    next(list);
  }, [libraryKey, next, stop]);

  function toggle() {
    const media = audio.current;
    if (!media) return;
    if (!media.paused) {
      stop(media);
    } else {
      setError("");
      failures.current = 0;
      if (media.error || !media.hasAttribute("src")) next(sourcesRef.current, true);
      else play(media, true);
    }
  }

  if (!libraryKey) return null;

  return (
    <div className={styles.player}>
      <audio
        ref={audio}
        hidden
        crossOrigin="anonymous"
        preload="none"
        onPlaying={() => { failures.current = 0; setPlaying(true); }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          if (enabled.current) next(sourcesRef.current);
        }}
        onError={() => {
          if (!enabled.current) return;
          setPlaying(false);
          if (++failures.current < sourcesRef.current.length) next(sourcesRef.current);
          else {
            enabled.current = false;
            setError("Không phát được nhạc nền.");
          }
        }}
      />
      <button type="button" aria-pressed={playing} onClick={toggle}>
        <span aria-hidden="true">♫ </span>Nhạc nền
      </button>
      {error && <small role="status">{error}</small>}
    </div>
  );
}
