import type { Entry } from "./input.js";
import { restrict } from "./support.js";
import { mean } from "./cost.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type ObservedScan = {
  readonly __typename: "ObservedScan";
  readonly transmitters: Entry[];
};

export const ObservedScan = Object.assign(function ObservedScan(fields: Omit<ObservedScan, "__typename">): ObservedScan {
  return { ...fields, __typename: "ObservedScan" as const };
}, { __tag: "ObservedScan" as const });

export type HaltOption = {
  readonly __typename: "HaltOption";
  readonly family: string;
  readonly n: number;
};

export const HaltOption = Object.assign(function HaltOption(fields: Omit<HaltOption, "__typename">): HaltOption {
  return { ...fields, __typename: "HaltOption" as const };
}, { __tag: "HaltOption" as const });

export function space(): HaltOption[] {
  let xs: HaltOption[] = [];
  for (const k of [3, 4, 5]) {
    xs.push({ __typename: "HaltOption" as const, family: "fixed", n: k });
  }
  for (const f of ["stable", "supported"]) {
    for (const k of [5, 10, 14]) {
      xs.push({ __typename: "HaltOption" as const, family: f, n: k });
    }
  }
  return xs;
}

export function name(c: HaltOption): string {
  return c.family + String(c.n);
}

function near(a: Entry, b: Entry): boolean {
  const scale = Math.min(a.bandwidth, b.bandwidth);
  return scale > 0 && Math.abs(a.center_freq - b.center_freq) + 0.5 * Math.abs(a.bandwidth - b.bandwidth) <= 0.05 * scale;
}

function matches(xs: Entry[], ys: Entry[]): boolean {
  for (const x of xs) {
    if (ys.filter((y: Entry) => {
  return near(x, y);
}).length === 0) {
      return false;
    }
  }
  return true;
}

function agrees(xs: Entry[], ys: Entry[]): boolean {
  return xs.length === ys.length && xs.length > 0 && matches(xs, ys) && matches(ys, xs);
}

function covered(es: Entry[], xs: string[]): boolean {
  if (restrict(es, xs).length !== es.length) {
    return false;
  }
  for (const s of xs) {
    const f = Number(__ladeAt(s.split("\t"), 1));
    if (es.filter((e: Entry) => {
  return Math.abs(e.center_freq - f) <= 0.5 * e.bandwidth;
}).length === 0) {
      let last = "";
      let n = 0;
      for (const p of xs) {
        const row = p.split("\t");
        if (__ladeAt(row, 0) !== last && Math.abs(Number(__ladeAt(row, 1)) - f) <= 1) {
          last = __ladeAt(row, 0);
          n = ((n + 1) | 0);
          if (n >= 3) {
            return false;
          }
        }
      }
    }
  }
  return true;
}

export function terminate(c: HaltOption, paid: number, rs: ObservedScan[], prefix: string[]): boolean {
  if (paid < 2) {
    return false;
  }
  if (c.family === "fixed") {
    return paid >= c.n;
  }
  if (rs.length !== 15) {
    return false;
  }
  const current = __ladeAt(rs, 14).transmitters;
  let h = 15 - c.n;
  while (h < 14) {
    if (!agrees(current, __ladeAt(rs, h).transmitters)) {
      return false;
    }
    h = h + 1;
  }
  if (c.family === "supported") {
    return covered(current, prefix);
  } else {
    return true;
  }
}

export type Rollout = {
  readonly __typename: "Rollout";
  readonly family: string;
  readonly n: number;
  readonly i: number;
  readonly k: number;
  readonly score: number;
  readonly base: number;
  readonly cost: number;
  readonly ref: number;
};

export const Rollout = Object.assign(function Rollout(fields: Omit<Rollout, "__typename">): Rollout {
  return { ...fields, __typename: "Rollout" as const };
}, { __tag: "Rollout" as const });

function utility(rs: Rollout[]): number {
  return mean(rs.map((r: Rollout) => {
  return r.score - 0.08 * r.cost / r.ref;
}));
}

function ucb(rs: Rollout[], visits: number): number {
  if (rs.length === 0) {
    return 100;
  } else {
    return utility(rs) + 0.1 * Math.sqrt(Math.log(Math.max(1, visits)) / rs.length);
  }
}

export function next(rs: Rollout[]): HaltOption {
  const xs = space();
  if (rs.length < 18) {
    return __ladeAt(xs, ((rs.length % 9) | 0));
  }
  let best: number = ((-10) | 0);
  let chosen = __ladeAt(xs, 0);
  for (const f of ["fixed", "stable", "supported"]) {
    const parent = rs.filter((r: Rollout) => {
  return r.family === f;
});
    const v = ucb(parent, rs.length);
    if (parent.length < 15 && v > best) {
      best = v;
      let hi: number = ((-10) | 0);
      for (const c of xs) {
        if (c.family === f) {
          const s = parent.filter((r: Rollout) => {
  return r.n === c.n;
});
          const u = ucb(s, parent.length);
          if (s.length < 5 && u > hi) {
            hi = u;
            chosen = c;
          }
        }
      }
    }
  }
  return chosen;
}

export function passes(s: Rollout[]): boolean {
  const g = mean(s.map((r: Rollout) => {
  return r.score - r.base;
}));
  const cheaper = s.filter((r: Rollout) => {
  return r.cost < r.ref;
}).length;
  return s.length === 5 && cheaper >= 4 && g >= -0.01 && mean(s.map((r: Rollout) => {
  return r.cost;
})) <= 0.8 * mean(s.map((r: Rollout) => {
  return r.ref;
}));
}

export function rank(rs: Rollout[]): string[] {
  const t = ["candidate\tn\tscore\tchange\tsaving\tutility\tpasses\tpaidWindows"];
  let best: number = -100.0;
  let winner = "";
  for (const c of space()) {
    const s = rs.filter((r: Rollout) => {
  return r.family === c.family && r.n === c.n;
});
    const gate = passes(s);
    const gain = mean(s.map((r: Rollout) => {
  return r.score - r.base;
}));
    const v = utility(s);
    const merit = gate ? v + 10 : v;
    const saving = 1 - mean(s.map((r: Rollout) => {
  return r.cost;
})) / mean(s.map((r: Rollout) => {
  return r.ref;
}));
    t.push([name(c), String(s.length), String(mean(s.map((r: Rollout) => {
  return r.score;
}))), String(gain), String(saving), String(v), String(gate), s.map((r: Rollout) => {
  return String(r.k);
}).join(",")].join("\t"));
    if (s.length === 5 && merit > best) {
      best = merit;
      winner = name(c);
    }
  }
  t.push(winner);
  return t;
}
