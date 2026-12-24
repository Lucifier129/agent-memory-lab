import { make, encode, request, fold } from "./trial.js";
import type { Kernel } from "./trial.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function queries(k: Kernel, mode: string, kind: string): string[] {
  const rows: string[] = [];
  for (const n of [16, 256, 4096, 65536]) {
    const c = make(k, 8501, n);
    const state = c.end;
    const live = mode === "R" ? k.initial : fold(k, mode === "P", c.ops, n);
    const up = state.e > state.b;
    const dir = up ? "復EB" : "落BE";
    const rev = up ? "落BE" : "復EB";
    const source = up ? state.e : state.b;
    const left = up ? state.b : state.e;
    const fs = [dir + String(source + 1), dir + String(source), dir + String(source - 1)];
    const gs = ["摘BS1", rev + String(left + source), dir + "2"];
    let j = 0;
    while (j < 3) {
      const ix = ((((((j + (((n % 7) | 0))) | 0))) % 3) | 0);
      const f = __ladeAt(fs, ix);
      const g = __ladeAt(gs, ix);
      const id = "Q" + String(((101 + rows.length) | 0));
      if (kind === "key") {
        const answer = !state.can(f) ? "A" : state.call(f).can(g) ? "Y" : "B";
        rows.push(id + " " + answer);
      } else {
        const ans = request(k, mode, c.ops, n, live, encode(k, f));
        rows.push([id, String(n), f, k.show(ans), g].join(" "));
      }
      j = ((j + 1) | 0);
    }
  }
  return rows;
}
