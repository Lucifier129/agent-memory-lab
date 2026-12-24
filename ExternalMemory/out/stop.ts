import { mean } from "./cost.js";
import type { Use } from "./cost.js";

export function stopAt(xs: Use[], i: number): number {
  let k: number = 6;
  for (const x of xs) {
    if (x.i === i && x.a === "B" && x.same === 1) {
      k = Math.min(k, x.k + 1);
    }
  }
  return k;
}

export type StopRecord = {
  readonly __typename: "StopRecord";
  readonly i: number;
  readonly k: number;
  readonly base: number;
  readonly full: number;
  readonly candidate: number;
  readonly current: number;
  readonly output: number;
  readonly uncached: number;
  readonly inputs: number;
  readonly ms: number;
};

export const StopRecord = Object.assign(function StopRecord(fields: Omit<StopRecord, "__typename">): StopRecord {
  return { ...fields, __typename: "StopRecord" as const };
}, { __tag: "StopRecord" as const });

export function compare(cs: Use[], rs: StopRecord[], label: string): string {
  let cost: number = 0;
  let ref: number = 0;
  let input: number = 0;
  let un: number = 0;
  let ms: number = 0;
  for (const r of rs) {
    ref = ref + r.current;
    cost = cost + r.output;
    input = input + r.inputs;
    un = un + r.uncached;
    ms = ms + r.ms;
  }
  const a = mean(rs.map((x: StopRecord) => {
  return x.base;
}));
  const b = mean(rs.map((x: StopRecord) => {
  return x.full;
}));
  const c = mean(rs.map((x: StopRecord) => {
  return x.candidate;
}));
  return [label, rs.map((x: StopRecord) => {
  return String(x.k);
}).join(","), String(a), String(b), String(c), String(c - b), String(ref), String(cost), String(1 - cost / ref), String(input), String(un), String(ms)].join("\t");
}

export function stopTable(cs: Use[], rs: StopRecord[]): string[] {
  const table = ["orders\tpaidWindows\tA\tB\tstop\tvsB\toutputB\toutputStop\tsavingVsB\tinputStop\tuncachedStop\tmsStop"];
  table.push(compare(cs, rs, "all"));
  for (const r of rs) {
    table.push(compare(cs, [r], String(r.i)));
  }
  return table;
}
