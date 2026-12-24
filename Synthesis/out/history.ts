import { ops } from "./core.js";
import { words } from "./lib.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function encode(expr: string): string {
  const ws = words(expr);
  let out = "";
  let i = 0;
  while (i < ws.length) {
    const size = __ladeAt(ws, i) === "A" || __ladeAt(ws, i) === "C" ? 2 : 1;
    const op = ws.slice(i, ((i + size) | 0)).join(" ");
    let k = 0;
    for (const x of ops()) {
      if (x === op) {
        break;
      }
      k = ((k + 1) | 0);
    }
    if (k >= 10) {
      return "";
    }
    out = out + String(k);
    i = ((i + size) | 0);
  }
  return out;
}

export function accept(past: string[], answer: string): string[] {
  const out: string[] = [];
  for (const row of answer.trim().split("\n")) {
    const h = words(row.trim()).join(" ");
    const e = encode(h);
    if (e.length >= 2 && past.filter((x: string) => {
  return ((" " + x + " ")).includes(" " + h + " ");
}).length > 0 && out.length < 4 && !out.includes(h)) {
      out.push(h);
    }
  }
  return out;
}
