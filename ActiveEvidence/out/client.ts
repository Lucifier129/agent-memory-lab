import { bit, keep } from "./index.js";
import type { Card } from "./index.js";
import type { State, Step } from "./state.js";
import { entropy } from "./oracle.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Ask = {
  readonly __typename: "Ask";
  readonly id: string;
  readonly j: number;
  readonly size: number;
  readonly positive: number;
  readonly information: number;
  readonly ifYesReject: string;
  readonly ifNoReject: string;
};

export const Ask = Object.assign(function Ask(fields: Omit<Ask, "__typename">): Ask {
  return { ...fields, __typename: "Ask" as const };
}, { __tag: "Ask" as const });

export function ask(t: Card, s: State, j: number): Ask {
  if (j < 0 || j >= t.ids.length || s.answer !== "") {
    throw Error("invalid probe");
  }
  const a = keep(s.values, j, "0");
  const b = keep(s.values, j, "1");
  if (a.length === 0 || b.length === 0) {
    throw Error("probe is not discriminatory");
  }
  return { __typename: "Ask" as const, id: __ladeAt(t.ids, j), j, size: s.values.length, positive: b.length, information: entropy(s.values.length, b.length), ifYesReject: __ladeAt(a, 0), ifNoReject: __ladeAt(b, 0) };
}

export function commit(book: string, t: Card, s: State): string[] {
  if (s.values.length !== 1 || s.answer !== __ladeAt(s.values, 0)) {
    throw Error("not uniquely identified");
  }
  const rows: string[] = [];
  let j = 0;
  for (const id of t.ids) {
    const ev = s.log.filter((e: Step) => {
  return e.id === id;
});
    const text = ev.length === 0 ? "" : __ladeAt(ev, 0).quote.slice(5);
    rows.push([book, t.name, id, bit(s.answer, j), text].join("\t"));
    j = ((j + 1) | 0);
  }
  return rows;
}
