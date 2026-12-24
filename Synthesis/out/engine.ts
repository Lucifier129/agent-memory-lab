import { example, pieces, check, fits } from "./core.js";
import type { Example } from "./core.js";
import { blocks, evaluate, words } from "./lib.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Pool = {
  readonly __typename: "Pool";
  readonly codes: string[];
  readonly visits: number;
};

export const Pool = Object.assign(function Pool(fields: Omit<Pool, "__typename">): Pool {
  return { ...fields, __typename: "Pool" as const };
}, { __tag: "Pool" as const });

function extend(prefix: string, a: number, c: number, r: number, w: number, early: boolean, out: string[]): number {
  if (a + c + r + w === 0) {
    if (a === 0 && c === 0 && r === 0 && w === 0) {
      out.push(prefix);
    }
    return 1;
  }
  let nodes: number = 1;
  let d = 0;
  while (d < 10) {
    const na = d < 2 ? a - 1 : a;
    const nc = d >= 2 && d < 4 ? c - 1 : c;
    const nr = d >= 4 && d < 6 ? r - 1 : r;
    const nw = d >= 6 ? w - 1 : w;
    if (!early || (na >= 0 && nc >= 0 && nr >= 0 && nw >= 0)) {
      nodes = nodes + extend(prefix + String(d), na, nc, nr, nw, early, out);
    }
    d = ((d + 1) | 0);
  }
  return nodes;
}

export function pool(w: number, early: boolean): Pool {
  const codes: string[] = [];
  const visits = extend("", 1, 1, 1, w, early, codes);
  return { __typename: "Pool" as const, codes, visits };
}

export function indexed(w: number, plans: string): string[] {
  return plans.trim().split("\n").filter((c: string) => {
  return c.length === w + 3;
});
}

export function expand(expr: string, history: string[]): string {
  let s = expr;
  let k = 0;
  for (const h of history) {
    k = ((k + 1) | 0);
    s = s.split("~" + String(k)).join(h);
  }
  return words(s).join(" ");
}

export function shorten(expr: string, history: string[]): string {
  let s = " " + expr + " ";
  let k = 0;
  for (const h of history) {
    k = ((k + 1) | 0);
    s = s.split(" " + h + " ").join(" ~" + String(k) + " ");
  }
  return s.trim();
}

export function candidates(es: Example[], codes: string[], history: string[]): string[] {
  const a: string[] = [];
  const b: string[] = [];
  for (const code of codes) {
    if (fits(code, es)) {
      const s = pieces(code);
      const t = shorten(s, history);
      if (s !== t) {
        a.push(t);
      } else {
        b.push(s);
      }
    }
  }
  return a.concat(b);
}

export function cli(src: string, table: string, plans: string, history: string[], args: string[], backend: string): string {
  const t = table.trim().split("\n--\n");
  const lo = Number(__ladeAt(t, 0));
  const hi = Number(__ladeAt(t, 1));
  const w = Number(__ladeAt(t, 2));
  const rows = __ladeAt(t, 3).split("\n");
  const demo = __ladeAt(t, 4).split("\n");
  const ys = __ladeAt(t, 5).split("\n");
  const lines = blocks(src, lo, hi);
  let j = 0;
  const es: Example[] = [];
  for (const row of demo) {
    es.push(example(lines, row, __ladeAt(ys, j)));
    j = ((j + 1) | 0);
  }
  if (__ladeAt(args, 0) === "find" && backend !== "manual") {
    const codes = backend === "simple" ? pool(w, false).codes : indexed(w, plans);
    const found = candidates(es, codes, history);
    const skip = args.length > 1 ? Number(__ladeAt(args, 1)) : 0;
    return String(found.length) + " candidates. Page from " + String(skip) + "\n" + found.slice(skip, skip + 10).join("\n");
  }
  if (__ladeAt(args, 0) === "run" && args.length === 2) {
    const expr = expand(__ladeAt(args, 1), history);
    let matches = 0;
    let k = 0;
    for (const row of demo) {
      if (evaluate(lines, expr, words(row)) === __ladeAt(ys, k)) {
        matches = ((matches + 1) | 0);
      }
      k = ((k + 1) | 0);
    }
    return "examples " + String(matches) + "/" + String(demo.length) + "\n" + check(src, expr, rows, lo, hi).join("\n");
  }
  return "usage: ./kb run 'expression'";
}
