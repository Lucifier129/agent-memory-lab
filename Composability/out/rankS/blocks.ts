function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function containsAny(body: string, terms: string[]): boolean {
  for (const t of terms) {
    if (t !== "" && body.includes(t)) {
      return true;
    }
  }
  return false;
}

export function hasAll(body: string, groups: string[]): boolean {
  for (const g of groups) {
    if (!containsAny(body, g.split("|"))) {
      return false;
    }
  }
  return true;
}

export function windowIds(raw: string, lo: number, hi: number, here: string[], exclude: string, there: string[], avoid: string, left: number, right: number, minimum: number, maximum: number): string[] {
  const rows = raw.trim().split("\n");
  const ids: string[] = [];
  const bad = exclude.split("|");
  const skip = avoid.split("|");
  let i = lo - 1;
  while (i < hi) {
    const body = __ladeAt(rows, i).slice(5);
    if (hasAll(body, here) && !containsAny(body, bad)) {
      let j = i + left;
      if (j < lo - 1) {
        j = lo - 1;
      }
      let n = 0;
      while (j <= i + right && j < hi) {
        const other = __ladeAt(rows, j).slice(5);
        if (hasAll(other, there) && !containsAny(other, skip)) {
          n = ((n + 1) | 0);
        }
        j = j + 1;
      }
      if (n >= minimum && ((maximum < 0 || n <= maximum))) {
        ids.push(__ladeAt(rows, i).slice(0, 4));
      }
    }
    i = i + 1;
  }
  return ids;
}

export function allIds(raw: string, lo: number, hi: number, groups: string[], exclude: string): string[] {
  const empty: string[] = [];
  return windowIds(raw, lo, hi, groups, exclude, empty, "", 1, 0, 0, 0);
}

export function sameIds(raw: string, lo: number, hi: number, a: string, b: string, c: string): string[] {
  return allIds(raw, lo, hi, [a, b], c);
}

export function followingIds(raw: string, lo: number, hi: number, a: string, b: string, c: string, width: number): string[] {
  return windowIds(raw, lo, hi, [a], c, [b], "", 1, width, 1, ((-1) | 0));
}

export function adjacentIds(raw: string, lo: number, hi: number, a: string, b: string, c: string): string[] {
  return windowIds(raw, lo, hi, [a, b], "", [c], "", 1, 1, 1, ((-1) | 0));
}

export function stats(ids: string[]): string {
  if (ids.length === 0) {
    return "0\t-\t-";
  }
  return String(ids.length) + "\t" + __ladeAt(ids, 0) + "\t" + __ladeAt(ids, ((ids.length - 1) | 0));
}

export function rankedIds(ids: string[], first: number, step: number): string[] {
  const out: string[] = [];
  if (first < 1 || step < 1 || first % 1 !== 0 || step % 1 !== 0) {
    return out;
  }
  let i = first - 1;
  while (i < ids.length) {
    out.push(__ladeAt(ids, i));
    i = i + step;
  }
  return out;
}
