import { bit, keep, enumerate } from "./index.js";
import type { Task } from "./index.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function reduce(t: Task, known: string[], omit: string): string[] {
  let v = enumerate(t.card);
  let j = 0;
  for (const id of t.card.ids) {
    if (id !== omit && __ladeAt(known, j) !== "?") {
      v = keep(v, j, __ladeAt(known, j));
    }
    j = ((j + 1) | 0);
  }
  return v;
}

function agree(xs: string[], j: number): string {
  const b = bit(__ladeAt(xs, 0), j);
  if (xs.filter((x: string) => {
  return bit(x, j) !== b;
}).length === 0) {
    return b;
  } else {
    return "?";
  }
}

export function consequences(t: Task, worlds: string[], name: string): string {
  if (worlds.length === 0 || !worlds.includes(t.truth)) {
    throw Error("unsound");
  }
  let j = 0;
  const unknown: string[] = [];
  for (const id of t.card.ids) {
    if (agree(worlds, j) === "?") {
      unknown.push(id);
    }
    j = ((j + 1) | 0);
  }
  return [name, String(t.id), String(worlds.length), unknown.join(","), worlds.slice(0, 3).join(" ")].join("\t");
}

export function chain(a: Task, b: Task, x: string[], y: string[]): string[] {
  const p = reduce(a, x, "");
  const missing = reduce(a, x, "B024");
  const q = reduce(b, y, "");
  const removed = reduce(b, y, "B030");
  const forward: string[] = [];
  for (const id of b.card.ids) {
    const j = a.card.ids.indexOf(id);
    forward.push(j < 0 ? "?" : agree(missing, j));
  }
  return ["case\ttask\tremaining\tundecided\tcompatibleExamples", consequences(a, p, "all + current probe"), consequences(a, missing, "remove B024"), consequences(b, q, "all"), consequences(b, removed, "remove B030"), consequences(b, reduce(b, forward, ""), "invalidate from B024")];
}
