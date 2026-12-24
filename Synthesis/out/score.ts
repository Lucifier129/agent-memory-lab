import { blocks, evaluate, words } from "./lib.js";
import type { Problem } from "./cases.js";
import { expand } from "./engine.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function prompt(t: Problem, arm: string, common: string, info: string, find: string, history: string[]): string {
  let s = common + info;
  if (arm === "S" || arm === "D" || arm === "H") {
    s = s + find;
  }
  let j = 0;
  for (const h of history) {
    j = ((j + 1) | 0);
    s = s + "可选 ~" + String(j) + " 等价于 " + h + "。\n";
  }
  return s + "本题窗口操作共 " + String(((t.code.length - 3) | 0)) + " 次。规则为" + t.rule + "。";
}

export function score(t: Problem, raw: string, expr: string, history: string[]): number {
  if (expr.trim().includes("\n") || expr.length > 220) {
    return 0;
  }
  const lines = blocks(raw, t.lo, t.hi);
  let k = 0;
  let correct = 0;
  for (const row of t.rows) {
    if (evaluate(lines, expand(expr.trim(), history), words(row)) === __ladeAt(t.answers, k)) {
      correct = ((correct + 1) | 0);
    }
    k = ((k + 1) | 0);
  }
  return correct;
}
