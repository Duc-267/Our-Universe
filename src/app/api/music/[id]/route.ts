import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { developmentTracks } from "@/features/music/development-library";
import { canAccessHostedMusic, signMusicTrack } from "@/features/music/hosted-library";
import { audioType } from "@/features/music/library";
import { byteRange } from "@/features/music/range";
import { currentCoupleId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string }> };
const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" };

function unavailable(status = 404) {
  return new Response(null, { status, headers: PRIVATE_HEADERS });
}

async function serveHostedTrack(request: Request, id: string) {
  if (!process.env.MUSIC_COUPLE_ID) return unavailable();
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub;
    if (error || !userId || !canAccessHostedMusic(await currentCoupleId(supabase, userId))) {
      return unavailable();
    }

    const url = await signMusicTrack(id, request.method === "HEAD" ? "head" : "get");
    return new Response(null, { status: 307, headers: { ...PRIVATE_HEADERS, Location: url } });
  } catch {
    console.error("Could not authorize the private music stream.");
    return unavailable(503);
  }
}

async function serve(request: Request, { params }: Context) {
  const { id } = await params;
  if (!/^[a-f0-9]{64}$/.test(id)) return unavailable();
  if (process.env.NODE_ENV !== "development") return serveHostedTrack(request, id);
  const track = (await developmentTracks()).find((entry) => entry.id === id);
  if (!track) return unavailable();

  const headers = new Headers({
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "Content-Type": audioType(track.name),
    "X-Content-Type-Options": "nosniff",
  });
  const value = request.headers.get("Range");
  const range = value === null ? null : byteRange(value, track.size);
  if (value !== null && !range) {
    headers.set("Content-Range", `bytes */${track.size}`);
    return new Response(null, { status: 416, headers });
  }
  if (range) headers.set("Content-Range", `bytes ${range.start}-${range.end}/${track.size}`);
  headers.set("Content-Length", String(range ? range.end - range.start + 1 : track.size));
  const body = request.method === "HEAD"
    ? null
    : Readable.toWeb(createReadStream(track.path, range ?? undefined)) as ReadableStream<Uint8Array>;
  return new Response(body, { status: range ? 206 : 200, headers });
}

export const GET = serve;
export const HEAD = serve;
