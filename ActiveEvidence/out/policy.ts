function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function choose(ids: string[], worlds: string[]): number {
  let i = 0;
  while (i < ids.length) {
    const j = i;
    if (worlds.filter((w: string) => {
  return w.slice(j, ((j + 1) | 0)) !== __ladeAt(worlds, 0).slice(j, ((j + 1) | 0));
}).length > 0) {
      return i;
    }
    i = ((i + 1) | 0);
  }
  return ((-1) | 0);
}
