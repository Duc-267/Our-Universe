/** Shuffle one round of track indices, avoiding an immediate repeat across rounds. */
export function shuffleTracks(count: number, previous = -1, random = Math.random): number[] {
  const queue = Array.from({ length: count }, (_, index) => index);
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  if (queue.length > 1 && queue[0] === previous) {
    const j = 1 + Math.floor(random() * (queue.length - 1));
    [queue[0], queue[j]] = [queue[j], queue[0]];
  }
  return queue;
}
