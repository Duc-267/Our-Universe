import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { developmentTracks } from "@/features/music/development-library";
import { audioType } from "@/features/music/library";
import { byteRange } from "@/features/music/range";

type Context = { params: Promise<{ id: string }> };

async function serve(request: Request, { params }: Context) {
  const { id } = await params;
  if (process.env.NODE_ENV !== "development" || !/^[a-f0-9]{64}$/.test(id)) {
    return new Response(null, { status: 404 });
  }
  const track = (await developmentTracks()).find((entry) => entry.id === id);
  if (!track) return new Response(null, { status: 404 });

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
