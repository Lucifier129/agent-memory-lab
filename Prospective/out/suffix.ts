import type { Outcome } from "./report.js";
import { mean } from "./cost.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function row(xs: Outcome[], ids: number[], name: string): string {
  const values: number[] = [];
  const stale: number[] = [];
  const live: number[] = [];
  let up = 0;
  let down = 0;
  let used = 0;
  for (const i of ids) {
    const t = xs.filter((x: Outcome) => {
  return x.i === i;
});
    const start = __ladeAt(t.filter((x: Outcome) => {
  return x.label === "rule";
}), 0).k * 15;
    const a = t.filter((x: Outcome) => {
  return x.label === "rule";
});
    const b = t.filter((x: Outcome) => {
  return x.label === "repeat";
});
    const c = t.filter((x: Outcome) => {
  return x.label === "B";
});
    if (a.length !== 90 || b.length !== 90 || c.length !== 90) {
      throw Error("Incomplete pair");
    }
    let gain: number = 0;
    for (const r of a) {
      const j = r.scan - 1;
      if (j < start) {
        if (r.reward !== __ladeAt(b, j).reward || r.reward !== __ladeAt(c, j).reward) {
          throw Error("History mismatch");
        }
      } else {
        gain = gain + r.reward - __ladeAt(b, j).reward;
        values.push(r.reward);
        stale.push(__ladeAt(b, j).reward);
        live.push(__ladeAt(c, j).reward);
      }
    }
    if (start < 90) {
      used = ((used + 1) | 0);
    }
    if (gain > 0.000001) {
      up = ((up + 1) | 0);
    }
    if (gain < -0.000001) {
      down = ((down + 1) | 0);
    }
  }
  return [name, String(values.length), String(mean(stale)), String(mean(values)), String(mean(live)), String(mean(values) - mean(stale)), String(mean(live) - mean(values)), String(up), String(down), String(((((used - up) | 0) - down) | 0))].join("\t");
}

export function suffix(xs: Outcome[]): string[] {
  const ids: number[] = [5, 6, 7, 8, 9];
  const out = ["order\tpostCutScans\trepeat\trunProgram\trefresh\trunMinusRepeat\trefreshMinusRun\twins\tlosses\tties", row(xs, ids, "pooled")];
  for (const i of ids) {
    out.push(row(xs, [i], String(i)));
  }
  return out;
}
