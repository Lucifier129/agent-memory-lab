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
  readonly i: number;
  readonly book: string;
  readonly worlds: number;
  readonly left: number;
  readonly known: number;
  readonly reads: number;
  readonly active: number;
  readonly automatic: number;
  readonly correct: number;
  readonly calls: number;
  readonly fail: number;
  readonly input: number;
  readonly uncached: number;
  readonly output: number;
  readonly ms: number;
};

export const Row = Object.assign(function Row(fields: Omit<Row, "__typename">): Row {
  return { ...fields, __typename: "Row" as const };
}, { __tag: "Row" as const });

function sum(xs: Row[], k: string): number {
  let n: number = 0;
  for (const x of xs) {
    if (k === "reads") {
      n = n + x.reads;
    }
    if (k === "active") {
      n = n + x.active;
    }
    if (k === "automatic") {
      n = n + x.automatic;
    }
    if (k === "correct") {
      n = n + x.correct;
    }
    if (k === "calls") {
      n = n + x.calls;
    }
    if (k === "fail") {
      n = n + x.fail;
    }
    if (k === "input") {
      n = n + x.input;
    }
    if (k === "uncached") {
      n = n + x.uncached;
    }
    if (k === "output") {
      n = n + x.output;
    }
    if (k === "ms") {
      n = n + x.ms;
    }
  }
  return n;
}

export function totals(rows: Row[]): string[] {
  const cols = ["reads", "active", "automatic", "correct", "calls", "fail", "input", "uncached", "output", "ms"];
  const out = ["group\tarm\tn\t" + cols.join("\t")];
  for (const section of ["all", "holdout", "wave1", "wave2", "wave3", "overlap", "transfer", "afterFirst", "withSetup"]) {
    for (const a of ["train", "reuse", "T", "1", "3", "6", "W", "all"]) {
      if (((a === "train" || a === "reuse" || a === "all")) && section !== "all") {
        continue;
      }
      const part = rows.filter((x: Row) => {
  if (section === "withSetup" && ((a === "6" || a === "W")) && ((x.arm === "train" || (x.arm === "reuse" && a === "W")))) {
    return true;
  }
  if (section !== "all" && a === "W" && x.arm === "6" && x.i <= 12 && ((section === "wave1" || section === "holdout" || section === "withSetup"))) {
    return true;
  }
  if (a !== "all" && x.arm !== a) {
    return false;
  }
  if (section === "overlap") {
    return x.i >= 13 && x.i <= 16;
  }
  if (section === "transfer") {
    return x.i >= 17;
  }
  if (section === "afterFirst") {
    return x.i >= 13;
  }
  if (section === "wave1") {
    return x.i === 11 || x.i === 12;
  }
  if (section === "wave2") {
    return x.i === 13 || x.i === 14;
  }
  if (section === "wave3") {
    return x.i === 15 || x.i === 16;
  }
  return true;
});
      if (part.length > 0) {
        out.push([section, a, String(part.length), cols.map((k: string) => {
  return String(sum(part, k));
}).join("\t")].join("\t"));
      }
    }
  }
  return out;
}

export function test(rows: Row[], first: number[]): string[] {
  const out = ["arm\tbaseline\tmeasure\tbase\tnew\twins\tsetup\tnetSaved\tpass"];
  for (const comparison of ["6-first", "6-1", "6-T", "W-6"]) {
    const a = __ladeAt(comparison.split("-"), 0);
    const b = __ladeAt(comparison.split("-"), 1);
    const last = a === "W" ? 16 : 18;
    const lo = a === "W" ? 13 : 11;
    const x = rows.filter((r: Row) => {
  return r.arm === a && r.i >= lo && r.i <= last;
});
    if (x.length !== ((((last - lo) | 0) + 1) | 0)) {
      continue;
    }
    const y = rows.filter((r: Row) => {
  return r.arm === b && r.i >= lo && r.i <= last;
});
    if (b !== "first" && x.length !== y.length) {
      continue;
    }
    const actual = rows.filter((r: Row) => {
  return r.arm === "6" && r.i >= lo && r.i <= last;
});
    const used = ["B", "C"].filter((book: string) => {
  return sum(actual.filter((r: Row) => {
  return r.book === book;
}), "automatic") > 0;
}).length === 2;
    for (const key of ["reads", "output"]) {
      if (b === "first" && key === "output") {
        continue;
      }
      const prep = key === "reads" || b === "first" ? 0 : sum(rows.filter((r: Row) => {
  return a === "W" ? r.arm === "reuse" : r.arm === "train" && ((b === "T" || r.i >= 2));
}), key);
      let total: number = 0;
      let wins = 0;
      let left: number = 0;
      let right: number = 0;
      for (const r of x) {
        const old = b === "first" ? __ladeAt(first, r.i - 11) : sum(y.filter((z: Row) => {
  return z.i === r.i;
}), key);
        const gain = old - sum([r], key);
        total = total + old;
        if (gain > 0) {
          wins = ((wins + 1) | 0);
        }
        if (r.book === "B") {
          left = left + gain;
        } else {
          right = right + gain;
        }
      }
      const current = sum(x, key);
      const gap = total - current;
      const mid = sum(rows.filter((r: Row) => {
  return r.arm === "3";
}), key);
      const threshold = a === "W" ? 25 : b === "1" && key === "reads" ? 10 : 15;
      const ok = sum(x, "correct") === x.length && gap * 100 >= threshold * total && gap - prep > 0 && ((a === "W" ? left > 0 && right > 0 : b === "1" ? wins >= 6 && used && total >= mid && mid >= current : wins >= 6 && left > 0 && right > 0));
      out.push([a, b, key, String(total), String(current), String(wins), String(prep), String(gap - prep), String(ok)].join("\t"));
    }
  }
  return out;
}

export function breakdown(data: string[][]): string[] {
  const out = ["leaf\tstrategy\tcache\tfirst\tsecond\tthird\tchangedName\ttotal"];
  for (const leaf of ["small light", "large dense", "small dense", "large light"]) {
    for (const v of ["first", "balanced", "1", "6"]) {
      for (const mode of ["none", "raw", "facts", "both", "last", "firstCard"]) {
        const rs = data.filter((r: string[]) => {
  return __ladeAt(r, 0) === leaf && __ladeAt(r, 4) === v && __ladeAt(r, 5) === mode;
});
        let total: number = 0;
        const cols = [leaf, v, mode];
        for (const n of [11, 13, 15, 17]) {
          let c: number = 0;
          for (const r of rs) {
            if (Number(__ladeAt(r, 1)) === n || Number(__ladeAt(r, 1)) === ((n + 1) | 0)) {
              c = c + Number(__ladeAt(r, 10));
            }
          }
          total = total + c;
          cols.push(String(c));
        }
        cols.push(String(total));
        out.push(cols.join("\t"));
      }
    }
  }
  return out;
}
