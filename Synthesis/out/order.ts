import { fits, pieces } from "./core.js";
import type { Example } from "./core.js";

function search(code: string, rest: string, es: Example[], out: string[]): void {
  if (rest.length === 0 && fits(code, es)) {
    out.push(pieces(code));
  }
  let i = 0;
  while (i < rest.length) {
    const d = rest.slice(i, ((i + 1) | 0));
    const left = rest.slice(0, i);
    if (!left.includes(d)) {
      search(code + d, left + rest.slice(((i + 1) | 0), rest.length), es, out);
    }
    i = ((i + 1) | 0);
  }
}

export function discover(bag: string, es: Example[]): string[] {
  const out: string[] = [];
  search("", bag, es, out);
  return out;
}
