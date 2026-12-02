"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { markCareSeen, markReplySeen, replyCare, sendCareText } from "@/features/care/actions";
import { CARE_MAX_LENGTH, careKindForMood, hasPassed } from "@/features/care/rules";
import type { CareRow, PartnerCheckin } from "@/features/care/types";
import { preparePhoto } from "@/features/media/prepare";
import { uploadCarePhoto } from "@/features/media/upload";
import { createClient } from "@/lib/supabase/client";
import { CameraCapture } from "./camera-capture";

const SKIPPED_KEY = "care-skipped";
const SKIPPED_EVENT = "care-skipped-change";

// Invitations skipped in this session live in sessionStorage. Reading them through
// useSyncExternalStore keeps the server render and the first client render identical.
function subscribeSkipped(callback: () => void) {
  window.addEventListener(SKIPPED_EVENT, callback);
  return () => window.removeEventListener(SKIPPED_EVENT, callback);
}

function skippedSnapshot(): string {
  try {
    return window.sessionStorage.getItem(SKIPPED_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function skippedServerSnapshot(): string {
  return "[]";
}

function rememberSkipped(key: string) {
  try {
    const stored: unknown = JSON.parse(skippedSnapshot());
    const list = Array.isArray(stored) ? stored.filter((item): item is string => typeof item === "string") : [];
    if (!list.includes(key)) window.sessionStorage.setItem(SKIPPED_KEY, JSON.stringify([...list, key]));
    window.dispatchEvent(new Event(SKIPPED_EVENT));
  } catch {
    // A blocked store only means the invitation shows again.
  }
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

function feeling(mood: string): string {
  if (mood === "sad") return "feeling sad";
  if (mood === "tired") return "feeling tired";
  return "feeling stressed";
}

/** A small non-modal card. Escape does the same as its quiet button, and focus moves in only if nothing else has it. */
function Shell({
  title,
  onEscape,
  children,
}: {
  title: string;
  onEscape: () => void;
  children: ReactNode;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const active = document.activeElement;
    if (!active || active === document.body) headingRef.current?.focus();
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onEscape();
    }
  }

  return (
    <section className="care-box" aria-labelledby="care-box-title" onKeyDown={onKeyDown}>
      <h2 id="care-box-title" ref={headingRef} tabIndex={-1}>{title}</h2>
      {children}
    </section>
  );
}

function ReceiveBox({ care, onClosed }: { care: CareRow; onClosed: (id: string) => void }) {
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [fullUrl, setFullUrl] = useState<string | null>(null);

  useEffect(() => {
    if (care.kind !== "photo" || !care.fullPath) return;
    let cancelled = false;
    void createClient()
      .storage.from("universe-media")
      .createSignedUrl(care.fullPath, 300)
      .then(({ data }) => {
        if (!cancelled && data?.signedUrl) setFullUrl(data.signedUrl);
      });
    return () => {
      cancelled = true;
    };
  }, [care.fullPath, care.kind]);

  async function close() {
    setPending(true);
    await markCareSeen(care.id);
    onClosed(care.id);
    router.refresh();
  }

  async function sendReply() {
    setPending(true);
    setError(null);
    const result = await replyCare(care.id, reply);
    setPending(false);
    if (result.error) setError(result.error);
    else setSent(true);
  }

  const title =
    care.kind === "photo"
      ? `${care.senderName} sent you a photo`
      : care.kind === "space"
        ? `${care.senderName} left this for when your space ended`
        : `${care.senderName} sent you a kind word`;

  return (
    <Shell title={title} onEscape={close}>
      {care.kind === "photo" && (care.fullPath || care.thumbUrl) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="care-photo" src={fullUrl ?? care.thumbUrl ?? ""} alt="A photo from your partner" />
      )}
      {care.body && <p className="care-body">{care.body}</p>}
      {care.replyBody || sent ? (
        <p className="care-note">Your reply is on its way.</p>
      ) : (
        <div className="care-form">
          <label className="sr-only" htmlFor="care-reply">Reply</label>
          <textarea
            id="care-reply"
            value={reply}
            maxLength={CARE_MAX_LENGTH}
            rows={2}
            placeholder="Write a short reply, if you want"
            onChange={(event) => setReply(event.target.value)}
          />
          <button type="button" className="primary-button care-send" disabled={pending || !reply.trim()} onClick={sendReply}>
            Send reply
          </button>
        </div>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="care-actions">
        <button type="button" className="text-button" disabled={pending} onClick={close}>Close</button>
      </div>
    </Shell>
  );
}

function ReplyBox({ care, onClosed }: { care: CareRow; onClosed: (id: string) => void }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function close() {
    setPending(true);
    await markReplySeen(care.id);
    onClosed(care.id);
    router.refresh();
  }

  return (
    <Shell title="A reply came back" onEscape={close}>
      <p className="care-body">{care.replyBody}</p>
      <div className="care-actions">
        <button type="button" className="text-button" disabled={pending} onClick={close}>Close</button>
      </div>
    </Shell>
  );
}

function PromptBox({
  coupleId,
  partner,
  kind,
  onDone,
}: {
  coupleId: string;
  partner: PartnerCheckin;
  kind: "comfort" | "photo" | "space";
  onDone: (key: string, sent: boolean) => void;
}) {
  const router = useRouter();
  const key = `${partner.id}:${kind}`;
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function send() {
    setPending(true);
    setError(null);
    try {
      if (kind === "photo") {
        if (!file) throw new Error("Take a photo first.");
        const prepared = await preparePhoto(file);
        await uploadCarePhoto(createClient(), coupleId, partner.id, prepared, body.trim());
      } else {
        const result = await sendCareText(partner.id, body);
        if (result.error) throw new Error(result.error);
      }
      onDone(key, true);
      router.refresh();
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Could not send this.");
      setPending(false);
    }
  }

  const title =
    kind === "photo"
      ? `${partner.name} misses you`
      : kind === "space"
        ? `${partner.name} asked for some space${partner.spaceUntil ? ` until ${formatTime(partner.spaceUntil)}` : ""}`
        : `${partner.name} is ${feeling(partner.mood)}`;
  const hint =
    kind === "photo"
      ? "Take a photo of where you are right now and send it back."
      : kind === "space"
        ? `Leave a message. It will reach ${partner.name} when their space ends${partner.spaceUntil ? `, at ${formatTime(partner.spaceUntil)}` : ""}.`
        : "A kind word can help. Write whatever feels right.";
  const canSend = kind === "photo" ? file !== null : body.trim().length > 0;

  return (
    <Shell title={title} onEscape={() => onDone(key, false)}>
      <p className="care-hint">{hint}</p>
      {kind === "photo" && <CameraCapture onPhoto={setFile} disabled={pending} />}
      <div className="care-form">
        <label className="sr-only" htmlFor="care-body">
          {kind === "photo" ? "Caption" : "Message"}
        </label>
        <textarea
          id="care-body"
          value={body}
          maxLength={CARE_MAX_LENGTH}
          rows={kind === "photo" ? 1 : 3}
          placeholder={kind === "photo" ? "Add a few words, if you want" : "Write your message"}
          onChange={(event) => setBody(event.target.value)}
        />
        <button type="button" className="primary-button care-send" disabled={pending || !canSend} onClick={send}>
          {pending ? "Sending…" : "Send"}
        </button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="care-actions">
        <button type="button" className="text-button" disabled={pending} onClick={() => onDone(key, false)}>
          Later
        </button>
      </div>
    </Shell>
  );
}

/**
 * One box at a time: a message that has arrived, then a reply that came back, then an invitation to
 * answer the partner's check-in. "Later" hides an invitation until the app opens again.
 */
export function CareBox({
  coupleId,
  partner,
  cares,
}: {
  coupleId: string;
  partner: PartnerCheckin | null;
  cares: CareRow[];
}) {
  const skippedRaw = useSyncExternalStore(subscribeSkipped, skippedSnapshot, skippedServerSnapshot);
  const skipped = useMemo<string[]>(() => {
    try {
      const stored: unknown = JSON.parse(skippedRaw);
      return Array.isArray(stored) ? stored.filter((item): item is string => typeof item === "string") : [];
    } catch {
      return [];
    }
  }, [skippedRaw]);
  const [closed, setClosed] = useState<string[]>([]);
  const [sentKeys, setSentKeys] = useState<string[]>([]);

  function done(key: string, sent: boolean) {
    // Sent, the box leaves at once; skipped, it leaves now and is remembered for this session only.
    if (sent) setSentKeys((current) => [...current, key]);
    else rememberSkipped(key);
  }

  const inbox = cares.find((care) => !care.sentByMe && !care.seenAt && !closed.includes(care.id));
  const returned = cares.find(
    (care) => care.sentByMe && care.replyBody && !care.replySeenAt && !closed.includes(care.id),
  );
  const kind = careKindForMood(partner?.mood);
  const key = partner && kind ? `${partner.id}:${kind}` : null;
  // A message for the end of someone's space is pointless once that space is over.
  const spaceOver = kind === "space" && partner?.spaceUntil ? hasPassed(partner.spaceUntil) : false;
  const answered =
    partner && kind
      ? cares.some((care) => care.sentByMe && care.checkinId === partner.id && care.kind === kind)
      : false;

  const markClosed = (id: string) => setClosed((current) => [...current, id]);

  if (inbox) return <ReceiveBox key={inbox.id} care={inbox} onClosed={markClosed} />;
  if (returned) return <ReplyBox key={returned.id} care={returned} onClosed={markClosed} />;
  if (partner && kind && key && !answered && !spaceOver && !skipped.includes(key) && !sentKeys.includes(key)) {
    return <PromptBox key={key} coupleId={coupleId} partner={partner} kind={kind} onDone={done} />;
  }
  return null;
}
