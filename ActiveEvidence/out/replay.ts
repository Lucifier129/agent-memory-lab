import { keep, original, possibilities } from "./index.js";
import type { Task } from "./index.js";
import { add } from "./state.js";
import type { State, Step } from "./state.js";
import { support, resume } from "./memory.js";
import { plan } from "./control.js";
import { entropy } from "./oracle.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function replay(t: Task, raw: string, known: string[], strategy: (ids: string[], worlds: string[]) => number, mode: string): State {
  let s = resume(t.card, known);
  while (s.answer === "") {
    const j = mode === "balanced" || mode === "first" ? plan(s.values, t.card.ids.length, mode) : strategy(t.card.ids, s.values);
    s = add(t.card, s, j, original(raw, __ladeAt(t.card.ids, j)));
  }
  if (s.answer !== t.truth) {
    throw Error("wrong index");
  }
  return s;
}

export function counterexamples(id: string, t: Task, known: string[], solution: State): string[] {
  const out: string[] = [];
  let s = resume(t.card, known);
  let i = 0;
  for (const e of solution.log) {
    const opposite = e.b === "1" ? "0" : "1";
    const falseOnes = keep(s.values, e.j, opposite);
    let best: number = 0;
    let j = 0;
    for (const col of t.card.ids) {
      best = Math.max(best, entropy(e.pre, possibilities(s.values, j)));
      j = ((j + 1) | 0);
    }
    const score = entropy(e.pre, e.yes);
    if (falseOnes.length !== e.pre - e.post || falseOnes.length === 0) {
      throw Error("no refutation");
    }
    s = add(t.card, s, e.j, e.quote);
    if (s.values.includes(__ladeAt(falseOnes, 0)) || !s.values.includes(t.truth)) {
      throw Error("bad refutation");
    }
    i = ((i + 1) | 0);
    out.push([id, String(i), t.book, t.card.name, e.id, String(e.pre), String(e.yes), String(score), String(best), String(Math.abs(score - best) < 0.000001), __ladeAt(falseOnes, 0), opposite, e.b, String(e.post), String(e.pre - e.post), e.quote].join("\t"));
  }
  return out;
}

export function metrics(t: Task, mode: string, version: string, known: string[], history: string[], s: State): string {
  const sources = support(t, known, history);
  const initial = resume(t.card, []);
  const remaining = resume(t.card, known);
  const r = remaining.values.length;
  const old = initial.values.length;
  return [t.leaf, String(t.id), t.book, t.card.name, version, mode, String(old), String(r), String(sources.length), String(sources.filter((x: string) => {
  return x.includes("directly");
}).length), String(s.log.length), s.log.map((x: Step) => {
  return x.id;
}).join(","), s.answer].join("\t");
}
