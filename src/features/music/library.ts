const audioTypes: Record<string, string> = {
  flac: "audio/flac",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  wav: "audio/wav",
  ogg: "audio/ogg",
  opus: "audio/ogg",
};

export function audioType(name: string) {
  const extension = /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase() ?? "";
  return Object.hasOwn(audioTypes, extension) ? audioTypes[extension] : "";
}

export function trackTitle(name: string) {
  return name.replace(/\.[^.]+$/, "").replace(/^\d+\s+-\s+/, "").replace(/LK_\s*/, "Liên khúc: ");
}

export function playlistFiles<T extends { name: string; size: number }>(files: T[]) {
  return files.filter(({ name, size }) => audioType(name) && size > 0)
    .sort((a, b) => a.name.localeCompare(b.name, "vi", { numeric: true }));
}

export type LibraryTrack = { id: string; title: string };
