function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function hasAny(row: string, terms: string): boolean {
  for (const t of terms.split("|")) {
    if (t !== "" && row.includes(t)) {
      return true;
    }
  }
  return false;
}

export function following(rows: string[], a: string, b: string, d: number): string[] {
  return followingExcept(rows, a, b, "", d);
}

export function followingExcept(rows: string[], a: string, b: string, exclude: string, d: number): string[] {
  const ids: string[] = [];
  let i = 0;
  for (const row of rows) {
    if (hasAny(row.slice(5), a) && !hasAny(row.slice(5), exclude)) {
      let j = ((i + 1) | 0);
      let found = false;
      while (j < rows.length && j <= i + d) {
        if (hasAny(__ladeAt(rows, j).slice(5), b)) {
          found = true;
        }
        j = ((j + 1) | 0);
      }
      if (found) {
        ids.push(row.slice(0, 4));
      }
    }
    i = ((i + 1) | 0);
  }
  return ids;
}

export function sameBlock(rows: string[], a: string, b: string, exclude: string): string[] {
  const ids: string[] = [];
  for (const row of rows) {
    const body = row.slice(5);
    if (hasAny(body, a) && hasAny(body, b) && !hasAny(body, exclude)) {
      ids.push(row.slice(0, 4));
    }
  }
  return ids;
}
