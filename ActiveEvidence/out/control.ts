import { original, possibilities } from "./index.js";
import type { Task } from "./index.js";
import { start, add } from "./state.js";
import type { Roll } from "./uct.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function plan(worlds: string[], n: number, mode: string): number {
  let j = 0;
  let best: number = ((-1) | 0);
  let k = ((-1) | 0);
  while (j < n) {
    const a = possibilities(worlds, j);
    const v = Math.min(a, worlds.length - a);
    if (v > 0 && ((best < 0 || mode === "balanced" && v > best))) {
      best = v;
      k = j;
    }
    j = ((j + 1) | 0);
  }
  return k;
}

export function simulate(t: Task, raw: string, mode: string): number {
  let s = start(t.card);
  while (s.answer === "") {
    const j = plan(s.values, t.card.ids.length, mode);
    s = add(t.card, s, j, original(raw, __ladeAt(t.card.ids, j)));
  }
  return s.log.length;
}

export function reward(t: Task, initial: number, used: number, valid: boolean): Roll {
  const y = valid ? 0.5 + 0.5 * ((initial - used)) / Math.max(initial, used) : 0;
  return { __typename: "Roll" as const, leaf: t.leaf, reward: y };
}
