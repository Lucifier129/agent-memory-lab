import { enumerate, observe, possibilities, keep } from "./index.js";
import type { Card } from "./index.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Step = {
  readonly __typename: "Step";
  readonly j: number;
  readonly id: string;
  readonly b: string;
  readonly pre: number;
  readonly yes: number;
  readonly post: number;
  readonly quote: string;
};

export const Step = Object.assign(function Step(fields: Omit<Step, "__typename">): Step {
  return { ...fields, __typename: "Step" as const };
}, { __tag: "Step" as const });

export type State = {
  readonly __typename: "State";
  readonly values: string[];
  readonly log: Step[];
  readonly answer: string;
};

export const State = Object.assign(function State(fields: Omit<State, "__typename">): State {
  return { ...fields, __typename: "State" as const };
}, { __tag: "State" as const });

export function start(card: Card): State {
  const values = enumerate(card);
  const log: Step[] = [];
  return { __typename: "State" as const, values, log, answer: values.length === 1 ? __ladeAt(values, 0) : "" };
}

export function add(t: Card, s: State, j: number, line: string): State {
  if (j < 0 || j >= t.ids.length || j % 1 !== 0 || !line.startsWith(__ladeAt(t.ids, j) + " ")) {
    throw Error("block");
  }
  const pre = s.values.length;
  const yes = possibilities(s.values, j);
  if (yes === 0 || yes === pre) {
    throw Error("not disputed");
  }
  const b = observe(line, t.name);
  const values = keep(s.values, j, b);
  const post = values.length;
  const log = s.log.concat([{ __typename: "Step" as const, j, id: __ladeAt(t.ids, j), pre, yes, post, b, quote: line }]);
  return { __typename: "State" as const, values, log, answer: post === 1 ? __ladeAt(values, 0) : "" };
}

export function show(t: Card, s: State, full: boolean): string {
  const out = ["target " + t.name + "道：「   alternatives " + String(s.values.length)];
  if (full) {
    for (const r of t.counts) {
      out.push(__ladeAt(t.ids, r.lo) + ".." + __ladeAt(t.ids, r.hi - 1) + "=" + String(r.n));
    }
    let j = 0;
    const split: string[] = [];
    for (const id of t.ids) {
      split.push(id + ":" + String(possibilities(s.values, j)));
      j = ((j + 1) | 0);
    }
    out.push("positive counts " + split.join(" "));
    if (s.values.length <= 16) {
      out.push(s.values.join(" "));
    }
  }
  if (s.answer !== "") {
    out.push("answer " + s.answer);
  }
  return out.join("\n");
}

export function summary(step: Step, name: string): string {
  const row = step.quote;
  const k = row.indexOf(name + "道：「");
  const at = k >= 0 ? k : row.indexOf(name);
  return [step.id, step.b, String(step.pre) + ">" + String(step.post), row.slice(Math.max(5, at - 5), at + 15)].join(" ");
}
