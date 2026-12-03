"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { playlistFiles, trackTitle, type LibraryTrack } from "@/features/music/library";
import styles from "./music-player.module.css";

type Track = { title: string; source: string | File };

export function MusicPlayer({ library }: { library: LibraryTrack[] }) {
  const [picked, setPicked] = useState<Track[] | null>(null);
  const tracks = picked ?? library.map(({ id, title }) => ({ title, source: `/api/music/${id}` }));
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const folder = useRef<HTMLInputElement>(null);
  const files = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);
  const revision = useRef(0);

  useEffect(() => () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  function releaseUrl() {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
  }

  function play(media: HTMLAudioElement) {
    const request = ++revision.current;
    setError("");
    void media.play().catch(() => {
      if (request === revision.current) setError("Không phát được bài này. Hãy thử bài khác.");
    });
  }

  function select(next: number) {
    const media = audio.current;
    const track = tracks[next];
    if (!media || !track) return;
    const previousUrl = objectUrl.current;
    const url = typeof track.source === "string" ? track.source : URL.createObjectURL(track.source);
    objectUrl.current = typeof track.source === "string" ? null : url;
    media.src = url;
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    setIndex(next);
    play(media);
  }

  function pick(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const selected = playlistFiles(Array.from(input.files ?? []));
    input.value = "";
    if (!selected.length) {
      setError("Không tìm thấy file nhạc hỗ trợ trong lựa chọn này.");
      return;
    }

    ++revision.current;
    audio.current?.pause();
    audio.current?.removeAttribute("src");
    audio.current?.load();
    releaseUrl();
    setIndex(-1);
    setPlaying(false);
    setError("");
    setPicked(selected.map((file) => ({ title: trackTitle(file.name), source: file })));
  }

  return (
    <details className={styles.player}>
      <summary className={styles.toggle}>
        <span aria-hidden="true">♫</span> {playing ? "Đang phát nhạc" : "Nhạc"}
      </summary>
      <section className={styles.panel} aria-label="Trình phát nhạc">
        <div className={styles.head}>
          <strong>Nhạc ở nhà</strong>
          <small>{tracks.length} bài</small>
        </div>
        {index >= 0 && <p className={styles.now} aria-live="polite">{tracks[index]?.title}</p>}
        <audio
          ref={audio}
          className={styles.audio}
          hidden={index < 0}
          controls
          preload="none"
          aria-label="Phát, tạm dừng và tua nhạc"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            if (index + 1 < tracks.length) select(index + 1);
          }}
          onError={() => {
            if (audio.current?.getAttribute("src")) {
              setPlaying(false);
              setError("Trình duyệt không đọc được file nhạc này.");
            }
          }}
        />
        {tracks.length > 0 && (
          <div className={styles.actions}>
            {index < 0 ? (
              <button type="button" onClick={() => select(0)}>Phát nhạc</button>
            ) : (
              <>
                <button type="button" disabled={index === 0} onClick={() => select(index - 1)}>Bài trước</button>
                <button type="button" disabled={index + 1 === tracks.length} onClick={() => select(index + 1)}>Bài sau</button>
              </>
            )}
          </div>
        )}
        {error && <p role="status" className={styles.message}>{error}</p>}
        {tracks.length ? (
          <ol className={styles.queue} aria-label="Danh sách bài hát">
            {tracks.map(({ title }, i) => (
              <li key={i}>
                <button type="button" aria-current={index === i ? "true" : undefined} onClick={() => select(i)}>
                  {title}
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p className={styles.message}>Chọn thư mục music hoặc các file nhạc trên thiết bị để nghe. File không bị tải lên.</p>
        )}
        <div className={styles.actions}>
          <button type="button" onClick={() => folder.current?.click()}>Chọn thư mục</button>
          <button type="button" onClick={() => files.current?.click()}>Chọn file</button>
        </div>
        <input ref={(node) => { folder.current = node; node?.setAttribute("webkitdirectory", ""); }} type="file" multiple hidden onChange={pick} />
        <input ref={files} type="file" accept=".flac,.mp3,.m4a,.aac,.wav,.ogg,.opus" multiple hidden onChange={pick} />
      </section>
    </details>
  );
}
