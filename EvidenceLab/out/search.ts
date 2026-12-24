import { oracle } from "./engine.js";
import type { Question, Article } from "./engine.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Scores = {
  readonly __typename: "Scores";
  readonly actor: number;
  readonly ref: number;
  readonly exact: number;
  readonly falseClaim: number;
  readonly abstain: number;
  readonly stale: number;
  readonly inputs: number;
  readonly cached: number;
  readonly outputs: number;
  readonly thinking: number;
  readonly ms: number;
  readonly details: string[];
};

export const Scores = Object.assign(function Scores(fields: Omit<Scores, "__typename">): Scores {
  return { ...fields, __typename: "Scores" as const };
}, { __tag: "Scores" as const });

export function score(qs: Question[], book: Article, response: string, inputs: number, cached: number, outputs: number, thinking: number, ms: number): Scores {
  const lines = response.trim().split("\n");
  const details: string[] = [];
  let actor = 0;
  let ref = 0;
  let exact = 0;
  let falseClaim = 0;
  let abstain = 0;
  let stale = 0;
  for (const q of qs) {
    const m = lines.filter((s: string) => {
  return s.startsWith(q.id + " ");
});
    const args = m.length === 1 ? __ladeAt(m, 0).trim().split(" ").filter((x: string) => {
  return x !== "";
}) : ["", "", ""];
    const a = args.length === 3 ? __ladeAt(args, 1) : "";
    const b = args.length === 3 ? __ladeAt(args, 2) : "";
    const t = oracle(q, false);
    const old = oracle(q, true);
    const truth = t < 0 ? "X" : __ladeAt(book.actors, t);
    const cite = t < 0 ? "-" : __ladeAt(book.refs, t);
    const same = a === truth && b === cite;
    const expired = old >= 0 && old !== t && a === __ladeAt(book.actors, old) && b === __ladeAt(book.refs, old) && !same;
    if (same) {
      exact = ((exact + 1) | 0);
    }
    if (a === truth) {
      actor = ((actor + 1) | 0);
    }
    if (b === cite) {
      ref = ((ref + 1) | 0);
    }
    if (t < 0 && a !== "X") {
      falseClaim = ((falseClaim + 1) | 0);
    }
    if (t >= 0 && a === "X") {
      abstain = ((abstain + 1) | 0);
    }
    if (expired) {
      stale = ((stale + 1) | 0);
    }
    details.push([q.id, a, b, truth, cite, String(same), String(expired)].join("\t"));
  }
  return { __typename: "Scores" as const, actor, ref, exact, falseClaim, abstain, stale, inputs, cached, outputs, thinking, ms, details };
}

export type Roll = {
  readonly __typename: "Roll";
  readonly i: number;
  readonly book: string;
  readonly branch: string;
  readonly c: Scores;
  readonly w: Scores;
  readonly reward: number;
};

export const Roll = Object.assign(function Roll(fields: Omit<Roll, "__typename">): Roll {
  return { ...fields, __typename: "Roll" as const };
}, { __tag: "Roll" as const });

function benefit(c: number, w: number): number {
  return ((w - c)) / Math.max(1, Math.max(c, w));
}

export function result(i: number, book: string, family: string, depth: string, c: Scores, w: Scores): Roll {
  const gain = 0.5 + 0.42 * ((c.exact - w.exact)) / 12 + 0.18 * ((w.falseClaim - c.falseClaim)) / 4 + 0.14 * benefit(c.outputs, w.outputs) + 0.04 * benefit(c.inputs, w.inputs);
  return { __typename: "Roll" as const, i, book, branch: family + " " + depth, c, w, reward: Math.min(1, Math.max(0, gain)) };
}

function mean(rows: Roll[]): number {
  let x: number = 0;
  for (const item of rows) {
    x = x + item.reward;
  }
  return x / Math.max(1, rows.length);
}

function ucb(rows: Roll[], parent: number): number {
  if (rows.length === 0) {
    return 100;
  }
  return mean(rows) + 0.32 * Math.sqrt(Math.log(Math.max(1, parent)) / rows.length);
}

export function select(history: Roll[]): string {
  const a = history.filter((r: Roll) => {
  return r.i <= 8;
});
  if (a.length < 4) {
    return __ladeAt(["one short", "delta short", "one long", "delta long"], a.length);
  }
  if (a.length === 8) {
    let best: number = ((-1) | 0);
    let pick = "";
    for (const leaf of ["one short", "one long", "delta short", "delta long"]) {
      const m = mean(a.filter((r: Roll) => {
  return r.branch === leaf;
}));
      if (m > best) {
        pick = leaf;
        best = m;
      }
    }
    return pick;
  }
  const one = a.filter((r: Roll) => {
  return r.branch.startsWith("one");
});
  const delta = a.filter((r: Roll) => {
  return r.branch.startsWith("delta");
});
  const family = ucb(one, a.length) >= ucb(delta, a.length) ? "one" : "delta";
  const part = a.filter((r: Roll) => {
  return r.branch.startsWith(family);
});
  const short = part.filter((r: Roll) => {
  return r.branch.includes("short");
});
  const long = part.filter((r: Roll) => {
  return r.branch.includes("long");
});
  const depth = ucb(short, part.length) >= ucb(long, part.length) ? "short" : "long";
  return family + " " + depth;
}

export function gate(xs: Roll[]): string {
  let correct = 0;
  let faster = 0;
  let uncertain: number = 0;
  let delta: number = 0;
  for (const r of xs) {
    if (r.c.exact > r.w.exact) {
      correct = ((correct + 1) | 0);
    }
    if (4 * r.c.outputs <= 3 * r.w.outputs) {
      faster = ((faster + 1) | 0);
    }
    uncertain = uncertain + r.c.falseClaim - r.w.falseClaim;
    delta = delta + r.c.exact - r.w.exact;
  }
  let replicatedCorrect = true;
  let replicatedCost = true;
  for (const name of ["B", "C"]) {
    let gain: number = 0;
    let saved: number = 0;
    for (const r of xs.filter((x: Roll) => {
  return x.book === name;
})) {
      gain = gain + r.c.exact - r.w.exact;
      saved = saved + r.w.outputs - r.c.outputs;
    }
    if (gain <= 0) {
      replicatedCorrect = false;
    }
    if (saved <= 0) {
      replicatedCost = false;
    }
  }
  const pass = xs.length === 8 && uncertain <= 0 && (((correct >= 7 && replicatedCorrect) || (faster >= 7 && replicatedCost && delta >= 0)));
  return [String(correct), String(faster), String(delta), String(uncertain), String(pass)].join("\t");
}
