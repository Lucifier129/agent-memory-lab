import { origin } from "./chain.js";
import type { Chain } from "./chain.js";

export interface Kernel {
  readonly initial: unknown;
  readonly root: unknown;
  readonly encode: (name: string, n: number) => unknown;
  readonly plain: (x: unknown, a: unknown) => unknown;
  readonly push: (x: unknown, a: unknown) => unknown;
  readonly show: (x: unknown) => string;
  readonly blocked: (x: unknown) => boolean;
  readonly value: (x: unknown) => number;
  readonly time: () => number;
}

export interface Corpus {
  readonly ops: unknown[];
  readonly labels: string[];
  readonly end: Chain;
}

export function encode(k: Kernel, label: string): unknown {
  const name = label.startsWith("復") ? "rise" : label.startsWith("落") ? "drop" : "pick";
  return k.encode(name, Number(label.slice(3)));
}

export function make(k: Kernel, seed: number, n: number): Corpus {
  let r: number = seed;
  let state = origin("查數");
  const ops: unknown[] = [];
  const labels: string[] = [];
  while (ops.length < n) {
    r = (r * 48271) % 2147483647;
    const pick = state.b > 1 && state.b + state.e > 15 && r % 11 === 0;
    const rise = !pick && ((state.b === 0 || (state.e > 0 && r % 2 === 0)));
    const available = rise ? state.e : state.b;
    const qty = pick ? 1 : 1 + Math.floor(r / 23) % Math.min(available, 9);
    const label = ((rise ? "復EB" : pick ? "摘BS" : "落BE")) + String(qty);
    state = state.call(label);
    ops.push(encode(k, label));
    labels.push(label);
  }
  return ({
  ops: ops,
  labels: labels,
  end: state,
} satisfies Corpus);
}

export function expected(state: Chain): string {
  return [String(state.b), String(state.e), String(30 - state.b - state.e)].join("/");
}

export function fold(k: Kernel, p: boolean, ops: unknown[], n: number): unknown {
  let x = p ? k.root : k.initial;
  const step = p ? k.push : k.plain;
  let i = 0;
  while (i < n) {
    x = step(x, ops[i]);
    if (k.blocked(x)) {
      return x;
    }
    i = ((i + 1) | 0);
  }
  return x;
}

export function request(k: Kernel, mode: string, xs: unknown[], n: number, live: unknown, a: unknown): unknown {
  if (mode === "P") {
    return k.push(live, a);
  }
  if (mode === "I") {
    return k.plain(live, a);
  }
  const x = fold(k, false, xs, n);
  if (k.blocked(x)) {
    return x;
  }
  return k.plain(x, a);
}

export function lengths(): number[] {
  return [16, 64, 256, 1024, 4096, 16384, 65536];
}

export function seeds(): number[] {
  return [107, 859, 2027];
}

export function choices(s: Chain): string[] {
  const labels: string[] = [];
  let j = 0;
  while (j < 16) {
    const rise = s.b === 0 || (s.e > 0 && ((j % 2) | 0) === 0);
    const amount = 1 + j % ((rise ? s.e : s.b));
    labels.push(((rise ? "復EB" : ((j % 3) | 0) === 0 ? "摘BS" : "落BE")) + String(amount));
    j = ((j + 1) | 0);
  }
  return labels;
}

export type Timing = {
  readonly __typename: "Timing";
  readonly count: number;
  readonly nanos: number;
  readonly checksum: number;
};

export const Timing = Object.assign(function Timing(fields: Omit<Timing, "__typename">): Timing {
  return { ...fields, __typename: "Timing" as const };
}, { __tag: "Timing" as const });

export function measure(k: Kernel, mode: string, task: string, c: Corpus, live: unknown, inputs: unknown[], count: number): Timing {
  const n = c.ops.length;
  let check: number = 0;
  let i = 0;
  const start = k.time();
  if (task === "append") {
    while (i < count) {
      const x = request(k, mode, c.ops, n, live, inputs[((i % inputs.length) | 0)]);
      check = check + k.value(x);
      i = ((i + 1) | 0);
    }
  } else {
    while (i < count) {
      const x = fold(k, mode === "P", c.ops, n);
      check = check + k.value(x);
      i = ((i + 1) | 0);
    }
  }
  const elapsed = k.time() - start;
  return { __typename: "Timing" as const, count, nanos: elapsed, checksum: check };
}

export function repetitions(n: number, m: string, task: string): number {
  if (task === "append" && m !== "R") {
    return 32768;
  }
  return Math.max(1, Math.floor(32768 / n));
}

export function order(i: number): string[] {
  if (i % 3 === 0) {
    return ["R", "I", "P"];
  }
  if (i % 3 === 1) {
    return ["I", "P", "R"];
  }
  return ["P", "R", "I"];
}
