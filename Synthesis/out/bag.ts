import type { Example } from "./core.js";
import { indexed, candidates } from "./engine.js";

export function bag(code: string): string {
  let s = "";
  let d = 0;
  while (d < 10) {
    let n = ((code.split(String(d)).length - 1) | 0);
    while (n > 0) {
      s = s + String(d);
      n = ((n - 1) | 0);
    }
    d = ((d + 1) | 0);
  }
  return s;
}

export function discover(b: string, es: Example[], plans: string): string[] {
  const codes = indexed(((b.length - 3) | 0), plans).filter((c: string) => {
  return bag(c) === b;
});
  return candidates(es, codes, []);
}
