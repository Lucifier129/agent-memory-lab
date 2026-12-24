function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function containsAny(body: string, terms: string[]): boolean {
  for (const term of terms) {
    if (term !== "" && body.includes(term)) {
      return true;
    }
  }
  return false;
}

export function followingIds(raw: string, lo: number, hi: number, a: string, b: string, c: string, width: number): string[] {
  const rows = raw.trim().split("\n");
  const ids: string[] = [];
  let i = lo - 1;
  while (i < hi) {
    const body = __ladeAt(rows, i).slice(5);
    if (containsAny(body, a.split("|")) && !containsAny(body, c.split("|"))) {
      let j = i + 1;
      while (j < hi && j <= i + width) {
        if (containsAny(__ladeAt(rows, j).slice(5), b.split("|"))) {
          ids.push(__ladeAt(rows, i).slice(0, 4));
          j = hi;
        }
        j = j + 1;
      }
    }
    i = i + 1;
  }
  return ids;
}

export function sameIds(raw: string, lo: number, hi: number, a: string, b: string, c: string): string[] {
  const rows = raw.trim().split("\n");
  const ids: string[] = [];
  const aa = a.split("|");
  const bb = b.split("|");
  const cc = c.split("|");
  let i = lo - 1;
  while (i < hi) {
    const body = __ladeAt(rows, i).slice(5);
    if (containsAny(body, aa) && containsAny(body, bb) && !containsAny(body, cc)) {
      ids.push(__ladeAt(rows, i).slice(0, 4));
    }
    i = i + 1;
  }
  return ids;
}
