"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { playlistFiles, type LibraryTrack } from "@/features/music/library";
import { shuffleTracks } from "@/features/music/shuffle";
import styles from "./music-player.module.css";

type Source = string | File;
const VOLUME = 0.15;

export function MusicPlayer({ library }: { library: LibraryTrack[] }) {
  const [local] = useState(() => library.map(({ id }) => `/api/music/${id}`));
  const [picked, setPicked] = useState<Source[] | null>(null);
  const tracks = picked ?? local;
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const folder = useRef<HTMLInputElement>(null);
  const files = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);
  const context = useRef<AudioContext | null>(null);
  const queue = useRef<number[]>([]);
  const previous = useRef(-1);
  const failures = useRef(0);
  const enabled = useRef(false);
  const playAttempt = useRef(0);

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

  const next = useCallback((sources: Source[], gesture = false) => {
    const media = audio.current;
    if (!media || !sources.length) return;
    if (!queue.current.length) queue.current = shuffleTracks(sources.length, previous.current);
    const index = queue.current.shift();
    if (index === undefined) return;
    const source = sources[index];
    previous.current = index;
    const previousUrl = objectUrl.current;
    const url = typeof source === "string" ? source : URL.createObjectURL(source);
    objectUrl.current = typeof source === "string" ? null : url;
    media.src = url;
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    play(media, gesture);
  }, [play]);

  useEffect(() => {
    const media = audio.current;
    next(local);
    return () => {
      stop(media);
      media?.removeAttribute("src");
      media?.load();
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = null;
      if (context.current) void context.current.close().catch(() => {});
      context.current = null;
    };
  }, [local, next, stop]);

  function toggle() {
    const media = audio.current;
    if (!media) return;
    if (!media.paused) {
      stop(media);
    } else {
      setError("");
      failures.current = 0;
      if (media.error || !media.hasAttribute("src")) next(tracks, true);
      else play(media, true);
    }
  }

  function pick(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const selected = playlistFiles(Array.from(input.files ?? []));
    input.value = "";
    if (!selected.length) {
      setError("Không tìm thấy file nhạc hỗ trợ trong lựa chọn này.");
      return;
    }

    previous.current = -1;
    queue.current = [];
    failures.current = 0;
    setError("");
    setPicked(selected);
    next(selected, true);
  }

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
          if (enabled.current) next(tracks);
        }}
        onError={() => {
          if (!enabled.current) return;
          setPlaying(false);
          if (++failures.current < tracks.length) next(tracks);
          else {
            enabled.current = false;
            setError("Không phát được nhạc nền.");
          }
        }}
      />
      {tracks.length > 0 ? (
        <button type="button" aria-pressed={playing} onClick={toggle}>
          <span aria-hidden="true">♫ </span>Nhạc nền
        </button>
      ) : (
        <>
          <button type="button" onClick={() => folder.current?.click()}>
            <span aria-hidden="true">♫ </span>Chọn thư mục nhạc
          </button>
          <button type="button" onClick={() => files.current?.click()}>Chọn file</button>
        </>
      )}
      <input ref={(node) => { folder.current = node; node?.setAttribute("webkitdirectory", ""); }} type="file" multiple hidden onChange={pick} />
      <input ref={files} type="file" accept=".flac,.mp3,.m4a,.aac,.wav,.ogg,.opus" multiple hidden onChange={pick} />
      {error && <small role="status">{error}</small>}
    </div>
  );
}
