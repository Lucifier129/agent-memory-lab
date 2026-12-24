function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Run = {
  readonly __typename: "Run";
  readonly id: string;
  readonly phase: string;
  readonly step: number;
  readonly book: string;
  readonly arm: string;
  readonly state: string;
  readonly ok: number;
  readonly out: number;
  readonly reason: number;
  readonly input: number;
  readonly uncached: number;
  readonly ms: number;
  readonly calls: number;
  readonly failures: number;
  readonly query: number;
  readonly ask: number;
  readonly program: number;
  readonly rank: number;
  readonly volume: number;
};

export const Run = Object.assign(function Run(fields: Omit<Run, "__typename">): Run {
  return { ...fields, __typename: "Run" as const };
}, { __tag: "Run" as const });

function sum(rows: Run[], key: string): number {
  let total: number = 0;
  for (const r of rows) {
    if (key === "ok") {
      total = total + r.ok;
    }
    if (key === "full" && r.ok === 5) {
      total = total + 1;
    }
    if (key === "out") {
      total = total + r.out;
    }
    if (key === "reason") {
      total = total + r.reason;
    }
    if (key === "in") {
      total = total + r.input;
    }
    if (key === "uncached") {
      total = total + r.uncached;
    }
    if (key === "ms") {
      total = total + r.ms;
    }
    if (key === "calls") {
      total = total + r.calls;
    }
    if (key === "fail") {
      total = total + r.failures;
    }
    if (key === "query" && r.query > 0) {
      total = total + 1;
    }
    if (key === "ask") {
      total = total + r.ask;
    }
    if (key === "direct" && r.ask === 1 && r.query === 0) {
      total = total + 1;
    }
    if (key === "rank") {
      total = total + r.rank;
    }
    if (key === "program") {
      total = total + r.program;
    }
    if (key === "bytes") {
      total = total + r.volume;
    }
  }
  return total;
}

export function aggregate(data: Run[]): string[] {
  const cols = ["ok", "full", "out", "reason", "in", "uncached", "ms", "calls", "fail", "query", "ask", "direct", "rank", "program", "bytes"];
  const rows = ["phase\tbook\tarm\tstate\tsessions\t" + cols.join("\t")];
  for (const phase of ["build", "explore", "confirm", "editor", "count", "rank", "all"]) {
    for (const book of ["both", "B", "C"]) {
      if (phase === "all" && book !== "both") {
        continue;
      }
      const pick = data.filter((r: Run) => {
  return ((phase === "all" || r.phase === phase)) && ((book === "both" || r.book === book));
});
      for (const a of ["D", "S", "T", "all"]) {
        for (const version of ["base", "count", "rank", "all"]) {
          if ((phase === "all") !== ((version === "all")) || (a === "all" && phase !== "all")) {
            continue;
          }
          const selected = pick.filter((r: Run) => {
  return ((r.arm === a || a === "all")) && ((r.state === version || version === "all"));
});
          if (selected.length === 0) {
            continue;
          }
          rows.push([phase, book, a, version, String(selected.length), cols.map((k: string) => {
  return String(sum(selected, k));
}).join("\t")].join("\t"));
        }
      }
    }
  }
  return rows;
}

export function compare(data: Run[], phase: string, ids: number[]): string[] {
  const rows: string[] = [];
  for (const i of ids) {
    const all = data.filter((r: Run) => {
  return r.step === i && r.phase === phase;
});
    const expected = phase === "confirm" ? 3 : 6;
    if (all.length !== expected) {
      continue;
    }
    const arm = (a: string, v: string): number => {
  return sum(all.filter((r: Run) => {
  return r.arm === a && r.state === v;
}), "out");
};
    const v = phase === "confirm" ? "base" : phase;
    const vals = ["D", "S", "T"].map((a: string) => {
  return arm(a, v);
});
    const initial = ["D", "S", "T"].map((a: string) => {
  return arm(a, "base");
});
    const gains = [0, 1, 2].map((j: number) => {
  return __ladeAt(initial, j) - __ladeAt(vals, j);
});
    const count = all.filter((r: Run) => {
  return r.ok === 5;
}).length;
    rows.push([phase, String(i), __ladeAt(all, 0).book, initial.map((x: number) => {
  return String(x);
}).join("\t"), vals.map((x: number) => {
  return String(x);
}).join("\t"), gains.map((x: number) => {
  return String(x);
}).join("\t"), String(__ladeAt(vals, 0) < __ladeAt(vals, 1) && __ladeAt(vals, 0) < __ladeAt(vals, 2)), String(__ladeAt(gains, 0) > 0), String(count), String(expected)].join("\t"));
  }
  return rows;
}

function by(xs: Run[], a: string, v: string): Run[] {
  return xs.filter((r: Run) => {
  return r.arm === a && r.state === v;
});
}

export function gates(data: Run[]): string[] {
  const labels = ["phase\tbook\tDout\tSout\tTout\tDgain\tSgain\tTgain\tDextra\twins\tquality\tused\tpass"];
  for (const phase of ["confirm", "count", "rank"]) {
    const confirm = phase === "confirm";
    const version = confirm ? "base" : phase;
    const xs = data.filter((r: Run) => {
  return r.phase === phase;
});
    if (xs.length !== ((confirm ? 24 : 36))) {
      continue;
    }
    let both = true;
    for (const b of ["B", "C", "both"]) {
      const part = xs.filter((r: Run) => {
  return b === "both" || r.book === b;
});
      const d = by(part, "D", version);
      const s = by(part, "S", version);
      const t = by(part, "T", version);
      const out = sum(d, "out");
      const os = sum(s, "out");
      const ot = sum(t, "out");
      const gains = ["D", "S", "T"].map((a: string) => {
  return sum(by(part, a, "base"), "out") - sum(by(part, a, version), "out");
});
      const extra = __ladeAt(gains, 0) - Math.max(__ladeAt(gains, 1), __ladeAt(gains, 2));
      let wins = 0;
      for (const job of d) {
        const pair = part.filter((r: Run) => {
  return r.step === job.step;
});
        const cheaper = confirm ? job.out < Math.min(sum(by(pair, "S", version), "out"), sum(by(pair, "T", version), "out")) : job.out < sum(by(pair, "D", "base"), "out");
        if (cheaper) {
          wins = ((wins + 1) | 0);
        }
      }
      const quality = ["ok", "full"].filter((k: string) => {
  return sum(d, k) < Math.max(sum(s, k), sum(t, k)) || sum(d, k) < sum(by(part, "D", "base"), k);
}).length === 0;
      const used = confirm ? sum(d, "ask") > 0 : phase === "rank" ? sum(d, "rank") > 0 : sum(d, "program") > 0;
      const direction = confirm ? out < Math.min(os, ot) : extra > 0;
      if (b !== "both") {
        both = both && used && direction;
      }
      const overall = quality && both && ((confirm ? wins >= 7 && 5 * out <= 4 * Math.min(os, ot) : wins >= 5 && out < Math.min(os, ot)));
      labels.push([phase, b, String(out), String(os), String(ot), gains.map((x: number) => {
  return String(x);
}).join("\t"), String(extra), String(wins), String(quality), String(used), b === "both" ? String(overall) : "-"].join("\t"));
    }
  }
  return labels;
}
