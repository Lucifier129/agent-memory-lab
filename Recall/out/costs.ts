function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Row = {
  readonly __typename: "Row";
  readonly id: string;
  readonly arm: string;
  readonly stage: string;
  readonly book: string;
  readonly i: number;
  readonly v: number;
  readonly n: number;
  readonly correct: number;
  readonly full: number;
  readonly changed: number;
  readonly stale: number;
  readonly badChange: number;
  readonly pairs: number;
  readonly same: number;
  readonly calls: number;
  readonly failed: number;
  readonly input: number;
  readonly cached: number;
  readonly uncached: number;
  readonly out: number;
  readonly thinking: number;
  readonly ms: number;
};

export const Row = Object.assign(function Row(fields: Omit<Row, "__typename">): Row {
  return { ...fields, __typename: "Row" as const };
}, { __tag: "Row" as const });

export function sum(xs: Row[], k: string): number {
  let n: number = 0;
  for (const x of xs) {
    if (k === "n") {
      n = n + x.n;
    }
    if (k === "correct") {
      n = n + x.correct;
    }
    if (k === "full") {
      n = n + x.full;
    }
    if (k === "changed") {
      n = n + x.changed;
    }
    if (k === "stale") {
      n = n + x.stale;
    }
    if (k === "badChange") {
      n = n + x.badChange;
    }
    if (k === "pairs") {
      n = n + x.pairs;
    }
    if (k === "same") {
      n = n + x.same;
    }
    if (k === "calls") {
      n = n + x.calls;
    }
    if (k === "failed") {
      n = n + x.failed;
    }
    if (k === "input") {
      n = n + x.input;
    }
    if (k === "cached") {
      n = n + x.cached;
    }
    if (k === "uncached") {
      n = n + x.uncached;
    }
    if (k === "out") {
      n = n + x.out;
    }
    if (k === "thinking") {
      n = n + x.thinking;
    }
    if (k === "ms") {
      n = n + x.ms;
    }
  }
  return n;
}

function subset(rows: Row[], a: string, s: string): Row[] {
  return rows.filter((r: Row) => {
  if (s === "observed") {
    return true;
  }
  if (s === "primaryObserved") {
    return r.stage !== "extra";
  }
  if (r.stage === "build") {
    if (s === "build" || s === "main" || s === "withPilot" || s === "all") {
      return a === "F" ? r.id === "M1" : r.arm === a;
    }
    return false;
  }
  if (r.arm !== a) {
    return false;
  }
  if (s === "all") {
    return true;
  }
  if (s === "withPilot") {
    return r.stage === "pilot" || r.stage === "confirm";
  }
  if (s === "main") {
    return r.stage === "confirm";
  }
  if (s === "B" || s === "C") {
    return r.stage === "confirm" && r.book === s;
  }
  if (s === "v2" || s === "v3") {
    return r.stage === "confirm" && ("v" + String(r.v)) === s;
  }
  return r.stage === s;
});
}

export function totals(rows: Row[]): string[] {
  const cols = ["n", "correct", "full", "changed", "stale", "badChange", "pairs", "same", "calls", "failed", "input", "cached", "uncached", "out", "thinking", "ms"];
  const out = ["group\tarm\tsessions\t" + cols.join("\t")];
  for (const s of ["build", "pilot", "confirm", "v2", "v3", "B", "C", "main", "withPilot", "repeat", "all", "extra", "primaryObserved", "observed"]) {
    const names = s === "primaryObserved" || s === "observed" ? ["*"] : s === "extra" ? ["E", "D", "P"] : ["M", "T", "F"];
    for (const a of names) {
      const part = subset(rows, a, s);
      if (part.length > 0) {
        out.push([s, a, String(part.length), cols.map((k: string) => {
  return String(sum(part, k));
}).join("\t")].join("\t"));
      }
    }
  }
  return out;
}

export function pairs(rows: Row[]): string[] {
  const out = ["stage\ti\tbook\tv\tarm\tbase\tnewOut\tbaseOut\tnetCumulativeNew\tnetCumulativeBase\tnewFull\tbaseFull"];
  for (const a of ["T", "F", "D", "P"]) {
    const m = a === "T" || a === "F" ? "M" : "E";
    for (const s of ["confirm", "repeat", "extra"]) {
      const x = subset(rows, m, s);
      const y = subset(rows, a, s);
      let left = s === "confirm" ? sum(subset(rows, m, "build"), "out") : 0;
      let right = s === "confirm" ? sum(subset(rows, a, "build"), "out") : 0;
      for (const r of x) {
        const matches = y.filter((z: Row) => {
  return z.i === r.i;
});
        if (matches.length === 1) {
          const b = __ladeAt(matches, 0);
          left = left + r.out;
          right = right + b.out;
          out.push([s, String(r.i), r.book, String(r.v), m, a, String(r.out), String(b.out), String(left), String(right), String(r.full), String(b.full)].join("\t"));
        }
      }
    }
  }
  return out;
}

export function gates(rows: Row[]): string[] {
  const out = ["base\tgate\tM\tbaseline\tpass"];
  for (const a of ["T", "F"]) {
    const x = subset(rows, "M", "confirm");
    const y = subset(rows, a, "confirm");
    const left = sum(subset(rows, "M", "main"), "out");
    const right = sum(subset(rows, a, "main"), "out");
    out.push([a, "mainOutput", String(left), String(right), String(left * 10 <= right * 7)].join("\t"));
    const exact = sum(x, "correct") === sum(x, "n") && sum(x, "full") === 12 && sum(x, "stale") === 0;
    out.push([a, "confirmedExact", String(sum(x, "correct")), String(sum(y, "correct")), String(exact && sum(x, "correct") >= sum(y, "correct") && sum(x, "full") >= sum(y, "full"))].join("\t"));
    const wins = x.filter((r: Row) => {
  return r.out < sum(y.filter((z: Row) => {
  return z.i === r.i;
}), "out");
}).length;
    out.push([a, "pairedWins", String(wins), "12", String(wins >= 9)].join("\t"));
    for (const s of ["B", "C", "v2", "v3", "repeat"]) {
      const m = subset(rows, "M", s);
      const b = subset(rows, a, s);
      const u = sum(m, "out");
      const v = sum(b, "out");
      const valid = s === "repeat" ? m.length === (4 as number) && b.length === (4 as number) && sum(m, "full") === 4 && sum(m, "stale") === 0 : m.length === (6 as number) && b.length === (6 as number);
      out.push([a, s, String(u), String(v), String(valid && u < v)].join("\t"));
    }
  }
  return out;
}
