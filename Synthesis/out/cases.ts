import { desc, example } from "./core.js";
import type { Example } from "./core.js";
import { blocks, words } from "./lib.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Problem = {
  readonly __typename: "Problem";
  readonly i: number;
  readonly book: string;
  readonly leaf: string;
  readonly code: string;
  readonly rule: string;
  readonly lo: number;
  readonly hi: number;
  readonly demo: string[];
  readonly examples: Example[];
  readonly rows: string[];
  readonly answers: string[];
  readonly publicText: string;
};

export const Problem = Object.assign(function Problem(fields: Omit<Problem, "__typename">): Problem {
  return { ...fields, __typename: "Problem" as const };
}, { __tag: "Problem" as const });

function has(row: string, w: string): boolean {
  for (const x of w.split("|")) {
    if (row.slice(5).includes(x)) {
      return true;
    }
  }
  return false;
}

export function oracle(lines: string[], code: string, row: string): string {
  const cols = words(row);
  let hits: number[] = [];
  let n = 0;
  for (const l of lines) {
    if (has(l, __ladeAt(cols, 1))) {
      hits.push(n);
    }
    n = ((n + 1) | 0);
  }
  let j = 0;
  while (j < code.length) {
    const d = Number(code.slice(j, ((j + 1) | 0)));
    let next: number[] = [];
    let k = 0;
    if (d < 6) {
      for (const h of hits) {
        if (d < 4) {
          if (has(__ladeAt(lines, h), __ladeAt(cols, d < 2 ? 0 : 2)) === ((d % 2 === 0))) {
            next.push(h);
          }
        } else {
          if (((k % 2) | 0) === d - 4) {
            next.push(h);
          }
        }
        k = ((k + 1) | 0);
      }
    } else {
      while (k < lines.length) {
        let cnt = 0;
        for (const h of hits) {
          const gap = d === 8 ? k - h : h - k;
          if (gap > 0 && gap <= ((d === 6 || d === 8 ? 2 : 3))) {
            cnt = ((cnt + 1) | 0);
          }
        }
        if (cnt >= ((d === 9 ? 2 : 1))) {
          next.push(k);
        }
        k = ((k + 1) | 0);
      }
    }
    hits = next;
    j = ((j + 1) | 0);
  }
  let bits = "";
  let k = 0;
  for (const l of lines) {
    bits = bits + ((hits.includes(k) ? "1" : "0"));
    k = ((k + 1) | 0);
  }
  return bits;
}

export function shape(i: number, leaf: string): string {
  const one = ["3506", "4603", "1528", "2517", "6034", "8412", "3560", "2461", "0563", "5630", "1527", "7315"];
  const two = ["35607", "46083", "15983", "25176", "60348", "84129", "35680", "24671", "07583", "57360", "15297", "73165"];
  const ix = i <= 6 ? i - 1 : 6 + i - 11;
  if (leaf.startsWith("one")) {
    return __ladeAt(one, ix);
  }
  return __ladeAt(two, ix);
}

export function make(i: number, leaf: string, book: string, raw: string, terms: string): Problem {
  const code = shape(i, leaf);
  const lo = 1 + i % 7;
  const hi = ((book === "B" ? 102 : 177)) - i % 9;
  const lines = blocks(raw, lo, hi);
  let rule = "从含 B 的块集合开始";
  let j = 0;
  while (j < code.length) {
    rule = rule + "，再" + desc(Number(code.slice(j, ((j + 1) | 0))));
    j = ((j + 1) | 0);
  }
  let seed: number = 8039 + i * 97;
  const names = terms.trim().split("\n");
  const examples: Example[] = [];
  const rows: string[] = [];
  const demo: string[] = [];
  const answers: string[] = [];
  const count = leaf.includes("few") ? 1 : 3;
  let tries = 0;
  while (rows.length < 5) {
    const group: string[] = [];
    while (group.length < 3) {
      seed = seed * 48271 % 2147483647;
      const t = __ladeAt(names, Math.floor(names.length * seed / 2147483647));
      if (!group.includes(t)) {
        group.push(t);
      }
    }
    const r = group.join(" ");
    const y = oracle(lines, code, r);
    tries = ((tries + 1) | 0);
    if (tries > 2000) {
      throw Error("insufficient cases " + String(i));
    }
    if (demo.includes(r) || rows.includes(r) || (rows.length < 4 && !y.includes("1"))) {
      continue;
    }
    if (demo.length < count) {
      demo.push(r);
      examples.push(example(lines, r, y));
    } else {
      rows.push(r);
      answers.push(y);
    }
  }
  const publicText = [String(lo), String(hi), String(((code.length - 3) | 0)), rows.join("\n"), demo.join("\n"), examples.map((e: Example) => {
  return e.y;
}).join("\n")].join("\n--\n");
  return { __typename: "Problem" as const, i, book, leaf, code, lo, hi, rule, demo, examples, rows, answers, publicText };
}
