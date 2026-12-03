/** Parse a single HTTP byte range; null means invalid or unsatisfiable. */
export function byteRange(header: string, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header);
  if (!match || size <= 0) return null;
  const [, first, last] = match;
  if (!first && !last) return null;
  const a = Number(first);
  const b = Number(last);
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) return null;
  const start = first ? a : Math.max(0, size - b);
  const end = first && last ? Math.min(b, size - 1) : size - 1;
  return start <= end ? { start, end } : null;
}
