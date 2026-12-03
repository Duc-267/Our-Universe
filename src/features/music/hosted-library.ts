import { issueSignedToken, list, presignUrl } from "@vercel/blob";
import type { LibraryTrack } from "./library";

const PREFIX = "little-home-music/";
const TRACK_PATH = /^little-home-music\/([a-f0-9]{64})\.flac$/;

export function canAccessHostedMusic(coupleId: string | null) {
  return Boolean(
    coupleId && coupleId === process.env.MUSIC_COUPLE_ID &&
    (process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN),
  );
}

export async function hostedPlaylist(coupleId: string): Promise<LibraryTrack[]> {
  if (!canAccessHostedMusic(coupleId)) return [];
  try {
    const { blobs } = await list({ prefix: PREFIX });
    return blobs.flatMap(({ pathname, size }) => {
      const id = TRACK_PATH.exec(pathname)?.[1];
      return id && size > 0 ? [{ id }] : [];
    });
  } catch {
    console.error("Could not list the private music library.");
    return [];
  }
}

export async function signMusicTrack(id: string, operation: "get" | "head") {
  const pathname = `${PREFIX}${id}.flac`;
  const now = Date.now();
  const token = await issueSignedToken({
    pathname,
    operations: [operation],
    validUntil: now + 60 * 60 * 1000,
  });
  const { presignedUrl } = await presignUrl(token, {
    pathname,
    operation,
    access: "private",
    validUntil: now + 30 * 60 * 1000,
  });
  return presignedUrl;
}
