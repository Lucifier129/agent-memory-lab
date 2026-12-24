import { mean, count } from "./cost.js";
import type { Use } from "./cost.js";

export type Obs = {
  readonly __typename: "Obs";
  readonly i: number;
  readonly a: string;
  readonly scan: number;
  readonly reward: number;
};

export const Obs = Object.assign(function Obs(fields: Omit<Obs, "__typename">): Obs {
  return { ...fields, __typename: "Obs" as const };
}, { __tag: "Obs" as const });

function score(xs: Obs[], arm: string, id: number): number {
  const t = xs.filter((x: Obs) => {
  return x.a === arm && ((id < 0 || x.i === id));
});
  if (t.length === 0) {
    throw Error("Empty selection");
  }
  return mean(t.map((x: Obs) => {
  return x.reward;
}));
}

function pair(xs: Obs[], cs: Use[], label: string, lo: number, hi: number, drop: boolean, omit: number, id: number): string {
  const t = xs.filter((x: Obs) => {
  return x.scan >= lo && x.scan <= hi && ((!drop || x.scan % 15 !== 1)) && x.i !== omit && ((x.i === id || id < 0));
});
  const u = cs.filter((x: Use) => {
  return 15 * x.k + 1 >= lo && 15 * x.k + 1 <= hi && x.i !== omit && ((x.i === id || id < 0));
});
  const a = u.filter((x: Use) => {
  return x.a !== "B";
});
  const b = u.filter((x: Use) => {
  return x.a !== "A";
});
  const x = score(t, "A", ((-1) | 0));
  const y = score(t, "B", ((-1) | 0));
  let wins = 0;
  for (const i of [0, 1, 2, 3, 4]) {
    if (i !== omit && ((id < 0 || i === id)) && score(t, "B", i) > score(t, "A", i)) {
      wins = ((wins + 1) | 0);
    }
  }
  const oa = count(a, "output");
  const ob = count(b, "output");
  return [label, String(((t.length / 2) | 0)), String(x), String(y), String(y - x), String(wins), String(oa), String(ob), String(1 - ob / Math.max(1, oa)), String(count(a, "uncached")), String(count(b, "uncached")), String(count(a, "late")), String(count(b, "late")), String(count(b, "same"))].join("\t");
}

export function paired(xs: Obs[], cs: Use[], n: number): string[] {
  const end = 15 * n;
  const lines = ["scope\tpaired\tA\tB\tB-A\twinsB\toutputA\toutputB\tsaving\tuncachedA\tuncachedB\tlateA\tlateB\texactReuseB"];
  lines.push(pair(xs, cs, "all", 1, end, false, ((-1) | 0), ((-1) | 0)));
  lines.push(pair(xs, cs, "without_window_starts", 1, end, true, ((-1) | 0), ((-1) | 0)));
  lines.push(pair(xs, cs, "after_shared", 16, end, false, ((-1) | 0), ((-1) | 0)));
  lines.push(pair(xs, cs, "after_shared_inner", 16, end, true, ((-1) | 0), ((-1) | 0)));
  if (n === 6) {
    lines.push(pair(xs, cs, "last_half", 46, 90, false, ((-1) | 0), ((-1) | 0)));
    lines.push(pair(xs, cs, "without_interrupted_block", 61, 90, false, ((-1) | 0), ((-1) | 0)));
  }
  let k = 0;
  while (k < n) {
    lines.push(pair(xs, cs, "window_" + String(((k + 1) | 0)), ((1 + Math.imul(15, k)) | 0), Math.imul(15, (((k + 1) | 0))), false, ((-1) | 0), ((-1) | 0)));
    lines.push(pair(xs, cs, "prefix_" + String(((k + 1) | 0)), 1, Math.imul(15, (((k + 1) | 0))), false, ((-1) | 0), ((-1) | 0)));
    k = ((k + 1) | 0);
  }
  for (const i of [0, 1, 2, 3, 4]) {
    lines.push(pair(xs, cs, "order_" + String(i), 1, end, false, ((-1) | 0), i));
    lines.push(pair(xs, cs, "omit_" + String(i), 1, end, false, i, ((-1) | 0)));
  }
  return lines;
}
