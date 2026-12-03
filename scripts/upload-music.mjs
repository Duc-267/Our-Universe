import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { list, put } from "@vercel/blob";

const prefix = "little-home-music/";

async function main() {
  const directory = process.argv[2] ?? "music";
  if (process.argv.length > 3) throw new Error("Usage: node scripts/upload-music.mjs [directory]");
  const files = (await readdir(directory, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && /\.flac$/i.test(entry.name));
  if (!files.length) throw new Error(`No FLAC files in ${directory}`);

  const existing = new Map((await list({ prefix })).blobs.map((blob) => [blob.pathname, blob.size]));
  for (const { name } of files) {
    const file = join(directory, name);
    const { size } = await stat(file);
    if (!size) throw new Error(`Empty audio file: ${name}`);

    // Include both the name and the exact bytes so distinct copies stay distinct
    // and interrupted uploads can be retried without overwriting an object.
    const hash = createHash("sha256").update(name).update("\0");
    for await (const chunk of createReadStream(file)) hash.update(chunk);
    const pathname = `${prefix}${hash.digest("hex")}.flac`;
    if (existing.get(pathname) === size) {
      console.log(`Already uploaded: ${name}`);
      continue;
    }

    await put(pathname, createReadStream(file), {
      access: "private",
      contentType: "audio/flac",
      cacheControlMaxAge: 1800,
      multipart: true,
    });
    console.log(`Uploaded: ${name}`);
  }
  console.log(`Verified upload or existing copy for ${files.length} original FLAC files.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Music upload failed.");
  process.exitCode = 1;
});
