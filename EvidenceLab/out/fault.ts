import { path, key, show } from "./engine.js";
import type { Question } from "./engine.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function faulty(book: string, qs: Question[]): string {
  const lines = show("W", book, qs).split("\n");
  let i = ((lines.length - qs.length) | 0);
  for (const q of qs) {
    __ladeSet(lines, i, __ladeAt(lines, i) + " ｜生效路径 " + path(q.start, q.links).map((k: number) => {
  return key(k);
}).join("→"));
    i = ((i + 1) | 0);
  }
  return lines.join("\n");
}
