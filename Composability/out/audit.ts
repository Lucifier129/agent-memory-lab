import type { Test } from "./cases.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function expression(q: Test): string {
  const g = q.shape;
  if (g === 7) {
    return "A @1:3:2";
  }
  if (g === 8) {
    return "A B C & @1:3:2 &";
  }
  if (g === 9) {
    return "A B C @1:3:2 & @1:2 &";
  }
  if (g === 10) {
    return "A D - B C @1:2 & @1:3:2 &";
  }
  if (g === 11) {
    return "A #2:2";
  }
  if (g === 12) {
    return "A B & #2:2 C -";
  }
  if (g === 13) {
    return "A #2:2 C - B @1:2 &";
  }
  if (g === 14) {
    return "A B C @1:2 & #2:2 @1:2 &";
  }
  const alpha = __ladeAt(["A", "A", "A", "A E &", "A", "A", "A E &"], g) + ((q.leaf.includes("negative") ? " D -" : ""));
  const beta = __ladeAt(["B", "B E &", "B", "B F -", "B E &", "B F -", "B"], g);
  const gamma = __ladeAt(["C", "C", "C E &", "C", "C F -", "C E &", "C F &"], g);
  if (q.leaf.startsWith("chain")) {
    return alpha + " " + beta + " " + gamma + " @1:3 & @1:2 &";
  }
  return alpha + " " + beta + " @1:2 & " + gamma + " @1:3 &";
}

export function verifyRun(q: Test, ids: string): boolean {
  const groups = ids.trim().split("\n");
  if (groups.length !== 5) {
    return false;
  }
  let i = 0;
  for (const row of groups) {
    const actual = row === "-" ? "" : row.trim();
    if (actual !== __ladeAt(q.witnesses, i)) {
      return false;
    }
    const seq = actual.split(" ");
    const check = actual === "" ? "0 - -" : String(seq.length) + " " + __ladeAt(seq, 0) + " " + __ladeAt(seq, ((seq.length - 1) | 0));
    if (check !== __ladeAt(q.key, i)) {
      return false;
    }
    i = ((i + 1) | 0);
  }
  return true;
}

export function interchanged(q: Test): string {
  return __ladeAt(["A #2:2 B & C -", "A C - #2:2 B @1:2 &", "A B #2:2 C @1:2 & @1:2 &"], q.shape - 12);
}
