import { solve as one } from "./p1.js";
import { solve as two } from "./p2.js";
import { solve as three } from "./p3.js";
import { turns, tag } from "./text.js";
import { justify } from "./receipt.js";
import type { Evidence } from "./receipt.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function actors(): string[] {
  return ["悟空", "师父", "八戒", "沙僧", "师徒", "外客"];
}

export function prepare(raw: string): string[] {
  const ids: string[] = [];
  for (const r of raw.split("\n")) {
    if (r === "") {
      continue;
    }
    const id = r.slice(0, 4);
    if (id !== "B" + tag(((ids.length + 1) | 0)).slice(1)) {
      throw Error("Expected consecutive B001 ... B999 lines");
    }
    ids.push(id);
  }
  if (ids.length === 0 || ids.length > 999) {
    throw Error("Expected 1..999 source blocks");
  }
  const index = turns(raw);
  if (index.length > 999) {
    throw Error("Split corpus at 999 indexed utterances");
  }
  return index;
}

export function validate(tasks: string[], count: number): void {
  if (tasks.length === 0) {
    throw Error("Missing request");
  }
  for (const job of tasks) {
    const t = job.split("\t");
    if (t.length !== 5 || !actors().includes(__ladeAt(t, 2)) || !actors().includes(__ladeAt(t, 3))) {
      throw Error("Expected lo hi starter responder gap");
    }
    const a = Number(__ladeAt(t, 0));
    const b = Number(__ladeAt(t, 1));
    const k = Number(__ladeAt(t, 4));
    if (!((a >= 1 && a <= b && b <= count && k >= 1 && k <= 999 && a % 1 === 0 && b % 1 === 0 && k % 1 === 0))) {
      throw Error("Bad inclusive interval or gap");
    }
  }
}

export function calculate(index: string[], v: number, tasks: string[]): Evidence[] {
  if (v !== 1 && v !== 2 && v !== 3) {
    throw Error("Unknown edition");
  }
  validate(tasks, index.length);
  const answers = v === 1 ? one(index, tasks) : v === 2 ? two(index, tasks) : three(index, tasks);
  return justify(index, tasks, answers);
}

export function pairs(e: Evidence): string[] {
  const empty: string[] = [];
  if (e.pairs === "-") {
    return empty;
  } else {
    return e.pairs.split(",");
  }
}

export type Delta = {
  readonly __typename: "Delta";
  readonly removed: string[];
  readonly added: string[];
  readonly unchanged: string[];
};

export const Delta = Object.assign(function Delta(fields: Omit<Delta, "__typename">): Delta {
  return { ...fields, __typename: "Delta" as const };
}, { __tag: "Delta" as const });

export function delta(before: Evidence, after: Evidence): Delta {
  const a = pairs(before);
  const b = pairs(after);
  return { __typename: "Delta" as const, removed: a.filter((x: string) => {
  return !b.includes(x);
}), added: b.filter((x: string) => {
  return !a.includes(x);
}), unchanged: b.filter((x: string) => {
  return a.includes(x);
}) };
}

export function at(source: string, row: string): string {
  const p = row.split("\t");
  const start = Number(__ladeAt(p, 1).slice(1));
  const end = Number(__ladeAt(p, 2).slice(1));
  const passage = source.split("\n").filter((x: string) => {
  return x !== "";
}).slice(start - 1, end).map((x: string) => {
  return x.slice(5);
}).join("");
  const focus = __ladeAt(p, 3) + __ladeAt(p, 4) + "：「" + __ladeAt(p, 5) + "」";
  if (!passage.includes(focus)) {
    throw Error("Stale citation " + __ladeAt(p, 0));
  }
  return passage;
}

export function quotes(raw: string, rows: Evidence[]): string[] {
  const refs: string[] = [];
  for (const e of rows) {
    for (const ref of e.refs) {
      if (!refs.includes(ref)) {
        const s = at(raw, ref);
        refs.push(ref);
      }
    }
  }
  return refs;
}

export function probe(index: string[]): string[] {
  let width = 3;
  while (width <= Math.min(index.length, 8)) {
    let lo = 1;
    while (((((lo + width) | 0) - 1) | 0) <= index.length) {
      const jobs: string[] = [];
      for (const x of actors()) {
        for (const y of actors()) {
          jobs.push([String(lo), String(((((lo + width) | 0) - 1) | 0)), x, y, String(((width - 1) | 0))].join("\t"));
        }
      }
      const a = calculate(index, 1, jobs);
      const b = calculate(index, 2, jobs);
      const c = calculate(index, 3, jobs);
      let j = 0;
      while (j < jobs.length) {
        if (__ladeAt(b, j).refs.length === __ladeAt(c, j).refs.length && __ladeAt(b, j).pairs !== __ladeAt(c, j).pairs && __ladeAt(a, j).pairs !== __ladeAt(b, j).pairs && __ladeAt(a, j).pairs !== __ladeAt(c, j).pairs) {
          return [__ladeAt(jobs, j)];
        }
        j = ((j + 1) | 0);
      }
      lo = ((lo + 1) | 0);
    }
    width = ((width + 1) | 0);
  }
  const empty: string[] = [];
  return empty;
}
