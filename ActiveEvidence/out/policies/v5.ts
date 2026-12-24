export function choose(ids: string[], worlds: string[]): number {
  let best = ((-1) | 0);
  let gap: number = worlds.length;
  let i = 0;
  while (i < ids.length) {
    const j = i;
    const ones = worlds.filter((w: string) => {
  return w.slice(j, ((j + 1) | 0)) === "1";
}).length;
    const diff = Math.abs(((worlds.length - Math.imul(2, ones)) | 0));
    if (diff < gap) {
      gap = diff;
      best = i;
    }
    i = ((i + 1) | 0);
  }
  return best;
}
