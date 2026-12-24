import type { Entry } from "./input.js";
import { mean } from "./cost.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function witness(e: Entry, peaks: number[]): boolean {
  for (const f of peaks) {
    if (Math.abs(e.center_freq - f) <= e.bandwidth / 2) {
      return true;
    }
  }
  return false;
}

export function restrict(es: Entry[], prefix: string[]): Entry[] {
  const peaks = prefix.map((s: string) => {
  return Number(__ladeAt(s.split("\t"), 1));
});
  return es.filter((e: Entry) => {
  return witness(e, peaks);
});
}

export type MatchPair = {
  readonly __typename: "MatchPair";
  readonly i: number;
  readonly a: string;
  readonly t: number;
  readonly base: number;
  readonly ablation: number;
  readonly removed: number;
};

export const MatchPair = Object.assign(function MatchPair(fields: Omit<MatchPair, "__typename">): MatchPair {
  return { ...fields, __typename: "MatchPair" as const };
}, { __tag: "MatchPair" as const });

function portion(xs: MatchPair[], a: string, name: string): string {
  const s = xs.filter((x: MatchPair) => {
  return x.a === a;
});
  const x = mean(s.map((r: MatchPair) => {
  return r.base;
}));
  const y = mean(s.map((r: MatchPair) => {
  return r.ablation;
}));
  return [a, name, String(s.length), String(x), String(y), String(y - x), String(s.filter((r: MatchPair) => {
  return r.removed > 0;
}).length), String(s.filter((r: MatchPair) => {
  return r.ablation > r.base;
}).length), String(s.filter((r: MatchPair) => {
  return r.ablation < r.base;
}).length)].join("\t");
}

export function contrast(xs: MatchPair[]): string[] {
  const z = ["arm\tscope\tn\tasReported\tobservedOnly\tdelta\tchanged\tbetter\tworse"];
  for (const a of ["A", "B"]) {
    z.push(portion(xs, a, "all"));
    for (const k of [1, 2, 3, 4, 5, 6]) {
      z.push(portion(xs.filter((r: MatchPair) => {
  return r.t > Math.imul(15, (((k - 1) | 0))) && r.t <= Math.imul(k, 15);
}), a, "window_" + String(k)));
    }
    for (const i of [0, 1, 2, 3, 4]) {
      z.push(portion(xs.filter((r: MatchPair) => {
  return r.i === i && r.t > 75;
}), a, "last_order_" + String(i)));
    }
  }
  return z;
}
