function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function total(lines: string[], k: number): number {
  let n: number = 0;
  for (const x of lines) {
    n = n + Number(__ladeAt(x.split("\t"), k));
  }
  return n;
}

export function totals(lines: string[], stage: string, arm: string): string {
  const xs = lines.filter((row: string) => {
  return __ladeAt(row.split("\t"), 0) === stage && __ladeAt(row.split("\t"), 2) === arm;
});
  const out = [stage, arm, String(xs.length), String(Math.imul(12, xs.length))];
  for (const k of [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]) {
    out.push(String(total(xs, k)));
  }
  return out.join("\t");
}

export function advance(pairs: string[]): boolean {
  const stage = pairs.filter((r: string) => {
  return r.startsWith("1\t");
});
  return stage.length === 8 && total(stage, 13) >= 7 && total(stage, 3) >= total(stage, 4);
}

export function contrast(rows: string[], stage: string): string[] {
  const subset = rows.filter((s: string) => {
  return s.startsWith(stage + "\t");
});
  if (subset.length !== 2) {
    throw Error("missing arm");
  }
  const a = __ladeAt(subset, 0).split("\t");
  const b = __ladeAt(subset, 1).split("\t");
  const lines: string[] = [];
  const save = Number(__ladeAt(a, 14)) - Number(__ladeAt(b, 14));
  if (save <= 0) {
    throw Error("no reduction");
  }
  for (const k of [11, 12, 13, 14, 15, 16]) {
    const label = __ladeAt(__ladeAt(rows, 0).split("\t"), k);
    const x = Number(__ladeAt(a, k));
    const y = Number(__ladeAt(b, k));
    lines.push([stage, label, String(x), String(y), String(Math.round(1000 * ((y - x)) / x) / 10)].join("\t"));
  }
  const totA = Number(__ladeAt(a, 11)) + Number(__ladeAt(a, 14));
  const totB = Number(__ladeAt(b, 11)) + Number(__ladeAt(b, 14));
  lines.push([stage, "input_plus_output", String(totA), String(totB), String(Math.round(1000 * ((totB - totA)) / totA) / 10)].join("\t"));
  return lines;
}
