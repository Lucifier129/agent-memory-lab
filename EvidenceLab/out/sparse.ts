import { show, oracle } from "./engine.js";
import type { Question } from "./engine.js";
import { faulty } from "./fault.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function focal(i: number, qs: Question[]): number {
  const unknown = i % 4 === 3 || i % 4 === 0;
  let j = 0;
  for (const q of qs) {
    if ((oracle(q, false) < 0) === unknown) {
      return j;
    }
    j = ((j + 1) | 0);
  }
  throw Error("no target");
}

export function sparse(i: number, book: string, qs: Question[]): string {
  const lines = show("C", book, qs).split("\n");
  const k = ((lines.length - qs.length) | 0) + focal(i, qs);
  __ladeSet(lines, k, __ladeAt(faulty(book, qs).split("\n"), k));
  return lines.join("\n");
}
