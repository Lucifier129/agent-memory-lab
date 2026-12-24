import { start } from "./state.js";
import type { State, Step } from "./state.js";
import { bit, keep } from "./index.js";
import type { Card, Task } from "./index.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function resume(t: Card, known: string[]): State {
  const s = start(t);
  if (known.length === 0) {
    return s;
  }
  if (known.length !== t.ids.length) {
    throw Error("width");
  }
  let values = s.values;
  let j = 0;
  for (const b of known) {
    if (b !== "?") {
      values = keep(values, j, b);
    }
    j = ((j + 1) | 0);
  }
  if (values.length === (0 as number)) {
    throw Error("inconsistent evidence");
  }
  return { __typename: "State" as const, values, log: s.log, answer: values.length === (1 as number) ? __ladeAt(values, 0) : "" };
}

export function record(t: Task, s: State, scope: string): string[] {
  if (s.values.length !== 1 || s.answer !== t.truth) {
    throw Error("uncertified");
  }
  const out: string[] = [];
  let k = 0;
  for (const id of t.card.ids) {
    const hits = s.log.filter((q: Step) => {
  return q.id === id;
});
    const text = hits.length > 0 && scope !== "facts" ? __ladeAt(hits, 0).quote.slice(5) : "";
    if (scope !== "raw" || hits.length > 0) {
      out.push([t.book, t.card.name, id, bit(s.answer, k), text].join("\t"));
    }
    k = ((k + 1) | 0);
  }
  return out;
}

export function support(t: Task, known: string[], old: string[]): string[] {
  let j = 0;
  const rows: string[] = [];
  for (const id of t.card.ids) {
    const k = j;
    if (known.length > 0 && __ladeAt(known, j) !== "?") {
      const usable = old.filter((x: string) => {
  return __ladeAt(x.split("\t"), 0) === t.book && __ladeAt(x.split("\t"), 2) === id;
});
      if (usable.length === 0 || __ladeAt(known, k) !== bit(t.truth, k)) {
        throw Error("stale " + id);
      }
      rows.push(id + "=" + __ladeAt(known, k) + ((usable.filter((x: string) => {
  return __ladeAt(x.split("\t"), 4) !== "";
}).length > 0 ? " directly seen" : " inferred")));
    }
    j = ((j + 1) | 0);
  }
  return rows;
}
