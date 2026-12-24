import { mean } from "./cost.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type EvalRow = {
  readonly __typename: "EvalRow";
  readonly i: number;
  readonly label: string;
  readonly k: number;
  readonly score: number;
  readonly inner: number;
  readonly last: number;
  readonly output: number;
  readonly child: number;
  readonly input: number;
  readonly uncached: number;
  readonly ms: number;
  readonly late: number;
  readonly calls: number;
  readonly same: number;
};

export const EvalRow = Object.assign(function EvalRow(fields: Omit<EvalRow, "__typename">): EvalRow {
  return { ...fields, __typename: "EvalRow" as const };
}, { __tag: "EvalRow" as const });

export type Outcome = {
  readonly __typename: "Outcome";
  readonly i: number;
  readonly label: string;
  readonly k: number;
  readonly scan: number;
  readonly reward: number;
};

export const Outcome = Object.assign(function Outcome(fields: Omit<Outcome, "__typename">): Outcome {
  return { ...fields, __typename: "Outcome" as const };
}, { __tag: "Outcome" as const });

function total(v: number[]): number {
  let t: number = 0;
  for (const n of v) {
    t = t + n;
  }
  return t;
}

function row(xs: EvalRow[], label: string, ref: string): string {
  const z = xs.filter((x: EvalRow) => {
  return x.label === label;
});
  const b = xs.filter((x: EvalRow) => {
  return x.label === ref;
});
  if (z.length !== 5 || b.length !== 5) {
    throw Error("Five schedules required");
  }
  const base = mean(b.map((x: EvalRow) => {
  return x.score;
}));
  const score = mean(z.map((x: EvalRow) => {
  return x.score;
}));
  const out = total(z.map((x: EvalRow) => {
  return x.output;
}));
  const sent = total(z.map((x: EvalRow) => {
  return x.input;
}));
  const uncached = total(z.map((x: EvalRow) => {
  return x.uncached;
}));
  const saved = 1 - out / total(b.map((x: EvalRow) => {
  return x.output;
}));
  let wins = 0;
  let cheaper = 0;
  for (const e of z) {
    const orig = __ladeAt(b.filter((x: EvalRow) => {
  return x.i === e.i;
}), 0);
    if (e.score > orig.score + 0.00000001) {
      wins = ((wins + 1) | 0);
    }
    if (e.output < orig.output) {
      cheaper = ((cheaper + 1) | 0);
    }
  }
  const avgInner = mean(z.map((x: EvalRow) => {
  return x.inner;
}));
  const avgLast = mean(z.map((x: EvalRow) => {
  return x.last;
}));
  const sub = total(z.map((x: EvalRow) => {
  return x.child;
}));
  const calls = total(z.map((x: EvalRow) => {
  return x.calls;
}));
  const paid = total(z.map((x: EvalRow) => {
  return x.k;
}));
  const late = total(z.map((x: EvalRow) => {
  return x.late;
}));
  const ms = total(z.map((x: EvalRow) => {
  return x.ms;
}));
  return [label, ref, String(score), String(score - base), String(wins), String(cheaper), String(out), String(saved), String(out - sub), String(sub), String(sent), String(uncached), String(paid), String(calls - paid), String(ms), String(late), String(avgInner), String(avgLast), z.map((x: EvalRow) => {
  return String(x.k);
}).join(",")].join("\t");
}

export function overview(xs: EvalRow[]): string[] {
  const lines = ["case\treference\tIoU\tdelta\twins\tcheaper\toutput\tfractionSaved\trootOut\tchildOut\tinput\tuncached\trootCalls\tchildCalls\ttotalAgentMs\tlate\tinnerIoU\tlast45IoU\tpaidWindows"];
  for (const name of ["A", "B", "rule", "A_evidence"]) {
    lines.push(row(xs, name, "A"));
  }
  for (const name of ["rule", "B3", "B4", "B5", "B_evidence"]) {
    lines.push(row(xs, name, "B"));
  }
  lines.push(row(xs, "repeat", "rule"));
  lines.push(row(xs, "B_noDeadline", "A_noDeadline"));
  lines.push(row(xs, "rule_noDeadline", "B_noDeadline"));
  return lines;
}

export function stages(xs: Outcome[]): string[] {
  const t = ["scope\tA\tB\trule\trepeat\tA_checked\tB_checked\tA_noDeadline\tB_noDeadline\trule_noDeadline"];
  for (const i of [((-1) | 0), 5, 6, 7, 8, 9]) {
    for (const k of [0, 1, 2, 3, 4, 5, 6]) {
      const s = xs.filter((x: Outcome) => {
  return ((i < 0 || x.i === i)) && ((k === 0 || (x.scan > Math.imul(15, (((k - 1) | 0))) && x.scan <= Math.imul(15, k))));
});
      const fields = [((i < 0 ? "all" : String(i))) + "/" + ((k === 0 ? "all" : String(k)))];
      for (const a of ["A", "B", "rule", "repeat", "A_evidence", "B_evidence", "A_noDeadline", "B_noDeadline", "rule_noDeadline"]) {
        const y = s.filter((x: Outcome) => {
  return x.label === a;
});
        if (y.length === 0) {
          throw Error("Missing scan block");
        }
        fields.push(String(mean(y.map((x: Outcome) => {
  return x.reward;
}))));
      }
      t.push(fields.join("\t"));
    }
  }
  return t;
}

export type Clock = {
  readonly __typename: "Clock";
  readonly i: number;
  readonly ms: number;
  readonly visited: number;
};

export const Clock = Object.assign(function Clock(fields: Omit<Clock, "__typename">): Clock {
  return { ...fields, __typename: "Clock" as const };
}, { __tag: "Clock" as const });

export function clockLine(rows: Clock[], extra: number[], already: number[]): string {
  return ["checks", "decisionMs", "originalCompileAndRunMs", "continuationMs"].join("\t") + "\n" + [String(total(rows.map((r: Clock) => {
  return r.visited;
}))), String(total(rows.map((r: Clock) => {
  return r.ms;
}))), String(total(already)), String(total(extra))].join("\t");
}
