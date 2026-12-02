"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Mode = "idle" | "starting" | "live" | "taken" | "unavailable";

/**
 * Takes one photo with the device camera. The camera starts only when the person asks for it.
 * If it cannot start (no camera, or access is blocked), the same control lets them choose a
 * photo from the device instead, so nothing depends on the camera working.
 */
export function CameraCapture({
  onPhoto,
  disabled = false,
}: {
  onPhoto: (file: File | null) => void;
  disabled?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function start() {
    setNote(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMode("unavailable");
      setNote("This device cannot open a camera here.");
      return;
    }
    setMode("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setMode("live");
      // The video element exists after the state change.
      window.requestAnimationFrame(() => {
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          void video.play().catch(() => undefined);
        }
      });
    } catch {
      stop();
      setMode("unavailable");
      setNote("The camera is not available or access was blocked.");
    }
  }

  function take() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setNote("Could not take the photo. Try again.");
          return;
        }
        stop();
        const file = new File([blob], "moment.jpg", { type: "image/jpeg" });
        setPreviewUrl(URL.createObjectURL(file));
        setMode("taken");
        onPhoto(file);
      },
      "image/jpeg",
      0.9,
    );
  }

  function retake() {
    setPreviewUrl(null);
    onPhoto(null);
    void start();
  }

  function chosen(file: File | undefined) {
    if (!file) return;
    stop();
    setPreviewUrl(URL.createObjectURL(file));
    setMode("taken");
    setNote(null);
    onPhoto(file);
  }

  return (
    <div className="camera-capture">
      {mode === "live" && (
        <video ref={videoRef} className="camera-video" playsInline muted aria-label="Camera preview" />
      )}
      {mode === "taken" && previewUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="camera-video" src={previewUrl} alt="The photo you will send" />
      )}
      {note && <p className="camera-note" role="status">{note}</p>}
      <div className="camera-actions">
        {(mode === "idle" || mode === "unavailable") && (
          <button type="button" className="primary-button camera-button" disabled={disabled} onClick={start}>
            Open camera
          </button>
        )}
        {mode === "starting" && <span className="camera-note">Starting the camera…</span>}
        {mode === "live" && (
          <button type="button" className="primary-button camera-button" disabled={disabled} onClick={take}>
            Take photo
          </button>
        )}
        {mode === "taken" && (
          <button type="button" className="text-button" disabled={disabled} onClick={retake}>
            Retake
          </button>
        )}
        <label className={`text-button camera-choose${disabled ? " is-disabled" : ""}`}>
          Choose a photo instead
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            disabled={disabled}
            onChange={(event) => chosen(event.target.files?.[0])}
          />
        </label>
      </div>
    </div>
  );
}
