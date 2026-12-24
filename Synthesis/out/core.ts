import { literals, blocks, words, evaluate, select, stats, rankBits, windowBits, combine } from "./lib.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function ops(): string[] {
  return ["A &", "A -", "C &", "C -", "#1:2", "#2:2", "@1:2", "@1:3", "@-2:-1", "@1:3:2"];
}

export function pieces(code: string): string {
  let s = "B";
  let i = 0;
  while (i < code.length) {
    s = s + " " + __ladeAt(ops(), Number(code.slice(i, ((i + 1) | 0))));
    i = ((i + 1) | 0);
  }
  return s;
}

export function desc(d: number): string {
  return __ladeAt(["保留含 A 的块", "去掉含 A 的块", "保留含 C 的块", "去掉含 C 的块", "取当前命中列表的第 1、3、5……项", "取当前命中列表的第 2、4、6……项", "改取后两块内存在当前命中的所有起点", "改取后三块内存在当前命中的所有起点", "改取前两块内存在当前命中的所有起点", "改取后三块内至少两块属于当前集合的所有起点"], d);
}

export type Example = {
  readonly __typename: "Example";
  readonly a: string;
  readonly b: string;
  readonly c: string;
  readonly y: string;
};

export const Example = Object.assign(function Example(fields: Omit<Example, "__typename">): Example {
  return { ...fields, __typename: "Example" as const };
}, { __tag: "Example" as const });

export function step(s: string, d: number, e: Example): string {
  if (d < 4) {
    return combine(s, d < 2 ? e.a : e.c, d % 2 === 0 ? "&" : "-");
  }
  if (d < 6) {
    return rankBits(s, d - 3, 2);
  }
  if (d === 8) {
    return windowBits(s, ((-2) | 0), ((-1) | 0), 1);
  }
  return windowBits(s, 1, d === 6 ? 2 : 3, d === 9 ? 2 : 1);
}

export function example(lines: string[], row: string, y: string): Example {
  const w = words(row);
  return { __typename: "Example" as const, a: literals(lines, __ladeAt(w, 0)), b: literals(lines, __ladeAt(w, 1)), c: literals(lines, __ladeAt(w, 2)), y };
}

export function fits(code: string, es: Example[]): boolean {
  for (const e of es) {
    let s = e.b;
    let i = 0;
    while (i < code.length) {
      s = step(s, Number(code.slice(i, ((i + 1) | 0))), e);
      i = ((i + 1) | 0);
    }
    if (s !== e.y) {
      return false;
    }
  }
  return true;
}

export function check(raw: string, expr: string, table: string[], lo: number, hi: number): string[] {
  const lines = blocks(raw, lo, hi);
  const out: string[] = [];
  for (const row of table) {
    const s = evaluate(lines, expr, words(row));
    if (s.startsWith("ERR")) {
      return [s];
    }
    out.push(stats(select(lines, s, false)));
  }
  return out;
}
