function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Sample = {
  readonly __typename: "Sample";
  readonly id: string;
  readonly phase: string;
  readonly i: number;
  readonly book: string;
  readonly arm: string;
  readonly correct: number;
  readonly ran: number;
  readonly full: number;
  readonly find: number;
  readonly macro: number;
  readonly calls: number;
  readonly failed: number;
  readonly input: number;
  readonly uncached: number;
  readonly output: number;
  readonly thinking: number;
  readonly ms: number;
};

export const Sample = Object.assign(function Sample(fields: Omit<Sample, "__typename">): Sample {
  return { ...fields, __typename: "Sample" as const };
}, { __tag: "Sample" as const });

function total(xs: Sample[], key: string): number {
  let n: number = 0;
  for (const x of xs) {
    if (key === "output") {
      n = n + x.output;
    }
    if (key === "input") {
      n = n + x.input;
    }
    if (key === "uncached") {
      n = n + x.uncached;
    }
    if (key === "thinking") {
      n = n + x.thinking;
    }
    if (key === "ms") {
      n = n + x.ms;
    }
    if (key === "correct") {
      n = n + x.correct;
    }
    if (key === "full") {
      n = n + x.full;
    }
    if (key === "find") {
      n = n + x.find;
    }
    if (key === "macro") {
      n = n + x.macro;
    }
    if (key === "calls") {
      n = n + x.calls;
    }
    if (key === "failed") {
      n = n + x.failed;
    }
    if (key === "ran") {
      n = n + x.ran;
    }
  }
  return n;
}

export function totals(rows: Sample[]): string[] {
  const cols = ["correct", "ran", "full", "find", "macro", "calls", "failed", "input", "uncached", "output", "thinking", "ms"];
  const out = ["phase\tarm\tsessions\t" + cols.join("\t")];
  for (const phase of ["pilot", "learn", "given", "hidden", "all"]) {
    for (const a of ["M", "T", "S", "D", "H", "P", "all"]) {
      const part = rows.filter((r: Sample) => {
  return ((phase === "all" || r.phase === phase)) && ((a === "all" || r.arm === a));
});
      if (part.length > 0) {
        out.push([phase, a, String(part.length), cols.map((key: string) => {
  return String(total(part, key));
}).join("\t")].join("\t"));
      }
    }
  }
  return out;
}

export function compare(rows: Sample[], path: boolean): string[] {
  const out: string[] = [path ? "phase\tvs\tstep\tbook\tsaving\tincrementalSetup\tcumulativeNet\tbaseCorrect\tnewCorrect" : "phase\tvs\tsaved\tbaseline\twins\tB\tC\tquality\tusedBoth\tsetup\tnet\tpass"];
  for (const phase of ["given", "hidden"]) {
    const pairs = phase === "given" ? ["TM", "ST", "DS", "DM", "HD"] : ["DT", "PT", "DP"];
    for (const pair of pairs) {
      const a = pair.slice(0, 1);
      const b = pair.slice(1);
      const x = rows.filter((r: Sample) => {
  return r.phase === phase && r.arm === a;
});
      const y = rows.filter((r: Sample) => {
  return r.phase === phase && r.arm === b;
});
      if (x.length !== 6 || y.length !== 6) {
        continue;
      }
      const prep = total(rows.filter((r: Sample) => {
  return r.phase === "learn" && r.arm === a;
}), "output");
      const savings = total(y, "output") - total(x, "output");
      const quality = total(x, "correct") >= total(y, "correct") && total(x, "full") >= total(y, "full");
      let wins = 0;
      let net: number = 0 - prep;
      let bookB: number = 0;
      let bookC: number = 0;
      for (const r of x) {
        const old = __ladeAt(y.filter((u: Sample) => {
  return u.i === r.i;
}), 0);
        const gain = old.output - r.output;
        if (gain > 0) {
          wins = ((wins + 1) | 0);
        }
        net = net + gain;
        if (r.book === "B") {
          bookB = bookB + gain;
        } else {
          bookC = bookC + gain;
        }
        if (path) {
          out.push([phase, pair, String(r.i), r.book, String(gain), String(prep), String(net), String(old.correct), String(r.correct)].join("\t"));
        }
      }
      const key = a === "H" ? "macro" : "find";
      const both = ["B", "C"].filter((v: string) => {
  return total(x.filter((r: Sample) => {
  return r.book === v && r.full === 1;
}), key) > 0;
}).length === 2;
      const passed = quality && wins >= 5 && 100 * savings >= 15 * total(y, "output") && bookB > 0 && bookC > 0 && ((a === "T" || both)) && net > 0;
      if (!path) {
        out.push([phase, pair, String(savings), String(total(y, "output")), String(wins), String(bookB), String(bookC), String(quality), String(both), String(prep), String(net), String(passed)].join("\t"));
      }
    }
  }
  return out;
}

export function repayment(rows: Sample[]): string[] {
  const out = ["batches\tsubsets\trepaid\tminNet\tmaxNet"];
  const ds = rows.filter((r: Sample) => {
  return r.phase === "hidden" && r.arm === "P";
});
  const setup = total(rows.filter((r: Sample) => {
  return r.phase === "learn" && r.arm === "P";
}), "output");
  if (ds.length !== 6) {
    return out;
  }
  for (const size of [1, 2, 3, 4, 5, 6]) {
    let n = 0;
    let paid = 0;
    let lo: number = 100000000;
    let hi: number = ((-100000000) | 0);
    let bits = 1;
    while (bits < 64) {
      let b: number = bits;
      let count = 0;
      let gain: number = 0 - setup;
      for (const d of ds) {
        if (b % 2 === 1) {
          count = ((count + 1) | 0);
          gain = gain + total(rows.filter((r: Sample) => {
  return r.phase === "hidden" && r.arm === "T" && r.i === d.i;
}), "output") - d.output;
        }
        b = Math.floor(b / 2);
      }
      if (count === size) {
        n = ((n + 1) | 0);
        if (gain > 0) {
          paid = ((paid + 1) | 0);
        }
        lo = Math.min(lo, gain);
        hi = Math.max(hi, gain);
      }
      bits = ((bits + 1) | 0);
    }
    out.push([String(size), String(n), String(paid), String(lo), String(hi)].join("\t"));
  }
  return out;
}
