import { enumerate, bit, keep, possibilities } from "./index.js";
import type { Task } from "./index.js";
import type { State, Step } from "./state.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function subset(bad: string[], facts: number[], truth: string, n: number, p: number, sofar: number[]): number[] {
  if (bad.length === 0) {
    return sofar;
  }
  if (n === 0 || facts.length - p < n) {
    return [];
  }
  let k = p;
  while (k <= facts.length - n) {
    const j = __ladeAt(facts, k);
    const smaller = keep(bad, j, bit(truth, j));
    if (smaller.length < bad.length) {
      const got = subset(smaller, facts, truth, n - 1, k + 1, sofar.concat([j]));
      if (got.length > 0) {
        return got;
      }
    }
    k = k + 1;
  }
  return [];
}

function fixed(xs: string[], j: number): boolean {
  const a = possibilities(xs, j);
  return a === 0 || a === xs.length;
}

export function prove(t: Task, id: string, known: string[], s: State): string[] {
  const base = enumerate(t.card);
  const out: string[] = [];
  let local = base;
  let history = base;
  const facts: number[] = [];
  const labels: string[] = [];
  let j = 0;
  for (const block of t.card.ids) {
    const prev = known.length > 0 && __ladeAt(known, j) !== "?";
    const read = s.log.filter((x: Step) => {
  return x.id === block;
}).length > 0;
    if (prev) {
      history = keep(history, j, __ladeAt(known, j));
    }
    if (read) {
      local = keep(local, j, bit(s.answer, j));
    }
    if (prev || read) {
      facts.push(j);
    }
    labels.push(prev ? "memory" : read ? "read" : "deduced");
    j = ((j + 1) | 0);
  }
  j = 0;
  for (const block of t.card.ids) {
    const target = j;
    let parents: number[] = [];
    const existing = __ladeAt(labels, j) !== "deduced";
    const wrong = keep(base, j, bit(s.answer, j) === "0" ? "1" : "0");
    if (!existing && wrong.length > 0) {
      let n = 1;
      while (n <= facts.length && parents.length === 0) {
        parents = subset(wrong, facts, s.answer, n, 0, []);
        n = ((n + 1) | 0);
      }
      if (parents.length === 0) {
        throw Error("missing premises");
      }
      let check = wrong;
      for (const p of parents) {
        check = keep(check, p, bit(s.answer, p));
      }
      if (check.length !== 0) {
        throw Error("counterexample");
      }
    }
    const kind = existing ? __ladeAt(labels, j) : fixed(base, j) ? "counts" : fixed(local, j) ? "current" : fixed(history, j) ? "history" : "joint";
    out.push([id, t.book, t.card.name, block, bit(s.answer, j), kind, parents.map((k: number) => {
  return __ladeAt(t.card.ids, k) + "=" + bit(s.answer, k) + "(" + __ladeAt(labels, k) + ")";
}).join(",")].join("\t"));
    j = ((j + 1) | 0);
  }
  return out;
}
