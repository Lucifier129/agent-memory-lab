import { oracle } from "./cases.js";
import type { Problem } from "./cases.js";
import { step, fits, pieces, example } from "./core.js";
import type { Example } from "./core.js";
import { blocks, select } from "./lib.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function predict(s: string, e: Example): string {
  let y = e.b;
  let k = 0;
  while (k < s.length) {
    y = step(y, Number(s.slice(k, ((k + 1) | 0))), e);
    k = ((k + 1) | 0);
  }
  return y;
}

function bench(n: number): string[] {
  const xs: string[] = [];
  let seed: number = 1031 + n * 9061;
  let i = 0;
  while (i < 16) {
    seed = seed * 48271 % 2147483647;
    xs.push("B000 " + __ladeAt(["空", "甲", "乙", "甲乙", "丙", "甲丙", "乙丙", "甲乙丙"], seed % 8));
    i = ((i + 1) | 0);
  }
  return xs;
}

function errors(codes: string[], test: Example[]): number {
  return codes.filter((c: string) => {
  return !fits(c, test);
}).length;
}

export function probe(t: Problem, raw: string, pool: string[]): string[] {
  const codes = pool.filter((c: string) => {
  return fits(c, t.examples);
});
  if (!codes.includes(t.code)) {
    throw Error("lost gold");
  }
  const lines = blocks(raw, t.lo, t.hi);
  const test: Example[] = [];
  let k = 0;
  for (const row of t.rows) {
    test.push(example(lines, row, __ladeAt(t.answers, k)));
    k = ((k + 1) | 0);
  }
  if (!fits(t.code, test)) {
    throw Error("oracle conflict");
  }
  let best: number = 0;
  let pick: number = 0;
  if (codes.length > 1) {
    let n = 1;
    while (n <= 64) {
      const x = example(bench(n), "甲 乙 丙", "");
      const groups: string[] = [];
      for (const code of codes) {
        const s = predict(code, x);
        if (!groups.includes(s)) {
          groups.push(s);
        }
      }
      if (groups.length > best) {
        best = groups.length;
        pick = n;
      }
      if (groups.length === codes.length) {
        break;
      }
      n = ((n + 1) | 0);
    }
  }
  let left = codes;
  let witness = "-";
  let y = "-";
  if (best > 1) {
    const seq = bench(pick);
    y = oracle(seq, t.code, "甲 乙 丙");
    const e = example(seq, "甲 乙 丙", y);
    left = codes.filter((c: string) => {
  return fits(c, [e]);
});
    witness = [e.a, e.b, e.c].join("/");
  }
  if (!left.includes(t.code)) {
    throw Error("lost after query");
  }
  const falseOnes = codes.filter((c: string) => {
  return !fits(c, test);
});
  return [String(t.i), t.book, t.leaf, t.code, String(codes.length), String(falseOnes.length), String(errors(codes.slice(0, 1), test)), String(best), String(left.length), String(errors(left, test)), witness, y, falseOnes.length > 0 ? pieces(__ladeAt(falseOnes, 0)) : "-"];
}

export function summary(records: string[][]): string[] {
  const out = ["group\tn\tunique\tunsafe\tfirstWrong\tunsafeAfterProbe\tmultipleAfterProbe"];
  for (const l of ["one few", "one rich", "two few", "two rich", "all"]) {
    const rows = records.filter((r: string[]) => {
  return __ladeAt(r, 2) === l || l === "all";
});
    out.push([l, String(rows.length), String(rows.filter((r: string[]) => {
  return __ladeAt(r, 4) === "1";
}).length), String(rows.filter((r: string[]) => {
  return Number(__ladeAt(r, 5)) > 0;
}).length), String(rows.filter((r: string[]) => {
  return __ladeAt(r, 6) === "1";
}).length), String(rows.filter((r: string[]) => {
  return Number(__ladeAt(r, 9)) > 0;
}).length), String(rows.filter((r: string[]) => {
  return Number(__ladeAt(r, 8)) > 1;
}).length)].join("\t"));
  }
  return out;
}

export function audit(t: Problem, raw: string): string[] {
  const lines = blocks(raw, t.lo, t.hi);
  let i = 0;
  const out: string[] = [];
  for (const r of t.rows) {
    out.push([String(t.i), t.leaf, t.book, pieces(t.code), r, select(lines, __ladeAt(t.answers, i), false).join(" ")].join("\t"));
    i = ((i + 1) | 0);
  }
  return out;
}

export function paired(t: Problem, raw: string, pool: string[]): string[] {
  const base = pool.filter((c: string) => {
  return fits(c, t.examples.slice(0, 1));
});
  const lines = blocks(raw, t.lo, t.hi);
  const test: Example[] = [];
  let k = 0;
  for (const row of t.rows) {
    test.push(example(lines, row, __ladeAt(t.answers, k)));
    k = ((k + 1) | 0);
  }
  const num = errors(base, test);
  let best = 0;
  let pick = 0;
  let first = 0;
  let n = 1;
  while (n <= 64 && base.length > 1) {
    const x = example(bench(n), "甲 乙 丙", "");
    const groups: string[] = [];
    for (const code of base) {
      const s = predict(code, x);
      if (!groups.includes(s)) {
        groups.push(s);
      }
    }
    if (groups.length > best) {
      best = groups.length;
      pick = n;
    }
    n = ((n + 1) | 0);
  }
  const unsafe = (j: number): number => {
  if (j === 0) {
    return num;
  }
  const seq = bench(j);
  const e = example(seq, "甲 乙 丙", oracle(seq, t.code, "甲 乙 丙"));
  return errors(base.filter((c: string) => {
  return fits(c, [e]);
}), test);
};
  const two = base.filter((c: string) => {
  return fits(c, t.examples.slice(1, 2));
});
  const three = two.filter((c: string) => {
  return fits(c, t.examples.slice(2, 3));
});
  return [String(t.i), t.book, t.leaf, t.code, String(num), String(errors(two, test)), String(errors(three, test)), String(unsafe(1)), String(unsafe(pick)), String(pick), String(best)];
}

export function unsafeCounts(data: string[][]): string[] {
  const out = ["set\tn\tone\tplusSecondReal\tplusTwoReal\tplusFixedSynthetic\tplusSelectedSynthetic"];
  for (const label of ["all", "pilot", "heldout"]) {
    const part = data.filter((r: string[]) => {
  return label === "all" || (label === "pilot" && Number(__ladeAt(r, 0)) < 10) || (label === "heldout" && Number(__ladeAt(r, 0)) > 10);
});
    const counts = [4, 5, 6, 7, 8].map((i: number) => {
  return String(part.filter((r: string[]) => {
  return Number(__ladeAt(r, i)) > 0;
}).length);
});
    out.push([label, String(part.length), counts.join("\t")].join("\t"));
  }
  return out;
}
