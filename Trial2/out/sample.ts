import { origin, judge } from "./chain.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

type Seed = {
  readonly __typename: "Seed";
  x: number;
};

export function sample(n: number): string[] {
  const seed: Seed = { __typename: "Seed" as const, x: n * 3947 + 104729 };
  const rand = (m: number): number => {
  seed.x = (seed.x * 48271) % 2147483647;
  return Math.floor(seed.x * m / 2147483647);
};
  const rows: string[] = [];
  const goals = ["X", "X", "X", "X", "A", "A", "A", "B", "B", "Y", "Y", "Y"];
  const stages = ["落地", "查數", "倒樹", "復樹", "會後"];
  let tries = 0;
  while (rows.length < goals.length) {
    tries = ((tries + 1) | 0);
    if (tries > 50000) {
      throw Error("rejection");
    }
    const stage = __ladeAt(stages, rand(5));
    const st = origin(stage);
    let b = st.b;
    let e = st.e;
    const xs: string[] = [];
    let bad = 0;
    const length = 24;
    while (xs.length < length) {
      const rise = e > 0 && ((b <= 0 || rand(100) < 50));
      const max = rise ? e : b;
      const pick = !rise && b + e > 13 && rand(6) === 0;
      const k = 1 + rand(pick ? Math.min(3, max) : Math.min(11, max + 1));
      xs.push(((pick ? "摘BS" : rise ? "復EB" : "落BE")) + String(k));
      b = b + ((rise ? k : 0 - k));
      if (!pick) {
        e = e + ((rise ? 0 - k : k));
      }
      if (b < 0 || e < 0) {
        bad = ((bad + 1) | 0);
      }
    }
    if (b >= 1 && e >= 1 && bad <= 1) {
      const f = rand(2) === 0 ? "落BE" + String(1 + rand(12)) : "復EB" + String(1 + rand(12));
      const g = __ladeAt(["落BE", "復EB", "摘BS"], rand(3)) + String(1 + rand(12));
      const row = [stage, xs.join(" "), f, g].join("\t");
      if (judge("0\t" + row) === __ladeAt(goals, rows.length)) {
        rows.push(row);
      }
    }
  }
  let i = rows.length;
  while (i > 1) {
    const j = rand(i);
    i = ((i - 1) | 0);
    const tmp = __ladeAt(rows, i);
    __ladeSet(rows, i, __ladeAt(rows, j));
    __ladeSet(rows, j, tmp);
  }
  const out: string[] = [];
  for (const row of rows) {
    out.push("D" + String(((101 + out.length) | 0)) + "\t" + row);
  }
  return out;
}
