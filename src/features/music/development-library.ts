import { createHash } from "node:crypto";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { audioType, playlistFiles, trackTitle } from "./library";

export async function developmentTracks() {
  if (process.env.NODE_ENV !== "development") return [];
  const root = join(/* turbopackIgnore: true */ process.cwd(), "music");
  const entries = await readdir(root, { withFileTypes: true }).catch(() => []);
  const tracks = await Promise.all(entries.filter((entry) => entry.isFile() && audioType(entry.name))
    .map(async ({ name }) => {
      const path = join(root, name);
      const info = await stat(path).catch(() => null);
      return {
        id: createHash("sha256").update(name).digest("hex"),
        name,
        path,
        size: info?.size ?? 0,
        title: trackTitle(name),
      };
    }));
  return playlistFiles(tracks);
}

export async function developmentPlaylist() {
  return (await developmentTracks()).map(({ id, title }) => ({ id, title }));
}
