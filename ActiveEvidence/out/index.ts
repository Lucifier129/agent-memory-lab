function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Count = {
  readonly __typename: "Count";
  readonly lo: number;
  readonly hi: number;
  readonly n: number;
};

export const Count = Object.assign(function Count(fields: Omit<Count, "__typename">): Count {
  return { ...fields, __typename: "Count" as const };
}, { __tag: "Count" as const });

export type Card = {
  readonly __typename: "Card";
  readonly name: string;
  readonly ids: string[];
  readonly counts: Count[];
};

export const Card = Object.assign(function Card(fields: Omit<Card, "__typename">): Card {
  return { ...fields, __typename: "Card" as const };
}, { __tag: "Card" as const });

export type Task = {
  readonly __typename: "Task";
  readonly card: Card;
  readonly book: string;
  readonly truth: string;
  readonly leaf: string;
  readonly id: number;
};

export const Task = Object.assign(function Task(fields: Omit<Task, "__typename">): Task {
  return { ...fields, __typename: "Task" as const };
}, { __tag: "Task" as const });

export function bit(v: string, j: number): string {
  return v.slice(j, j + 1);
}

export function ones(v: string): number {
  return ((v.split("1").length - 1) | 0);
}

function walk(v: string, t: Card, out: string[]): void {
  const k = v.length;
  for (const r of t.counts) {
    const seen = ones(v.slice(r.lo, r.hi));
    if (seen > r.n || seen + Math.max(0, r.hi - Math.max(k, r.lo)) < r.n) {
      return;
    }
  }
  if (k === t.ids.length) {
    out.push(v);
    return;
  }
  walk(v + "0", t, out);
  walk(v + "1", t, out);
}

export function enumerate(t: Card): string[] {
  const out: string[] = [];
  walk("", t, out);
  return out;
}

export function original(raw: string, id: string): string {
  for (const line of raw.split("\n")) {
    if (line.startsWith(id + " ")) {
      return line;
    }
  }
  throw Error("missing " + id);
}

export function observe(line: string, name: string): string {
  if (line.slice(5).includes(name + "道：「")) {
    return "1";
  } else {
    return "0";
  }
}

export function make(raw: string, id: number, leaf: string): Task {
  const book = id < 10 ? "A" : id % 2 === 1 ? "B" : "C";
  const term = id < 10 ? __ladeAt(["行者", "八戒", "三藏", "行者", "八戒", "行者"], id - 1) : id === 17 || id === 18 ? "八戒" : id === 19 || id === 20 ? "沙僧" : "行者";
  const size = leaf.startsWith("small") ? 12 : 16;
  const n = leaf.includes("light") ? 3 : 5;
  const all = raw.trim().split("\n").filter((x: string) => {
  return x.slice(5).includes(term);
});
  const fraction = id < 10 ? __ladeAt([0, 0.1, 0.25, 0.55, 0.6, 0.84], id - 1) : id <= 16 ? (book === "B" ? 0.15 : 0.33) : 0.22;
  const start = Math.floor(fraction * ((((all.length - size) | 0)))) + ((id >= 11 && id <= 16 ? Math.floor(((id - 11)) / 2) * 3 : 0));
  const part = all.slice(start, start + size);
  if (part.length !== size) {
    throw Error("short");
  }
  const ids = part.map((x: string) => {
  return x.slice(0, 4);
});
  const truth = part.map((x: string) => {
  return observe(x, term);
}).join("");
  let seed: number = 2123 + id * 109;
  const counts = [{ __typename: "Count" as const, lo: 0, hi: size, n: ones(truth) }];
  let it = 0;
  while (counts.length < ((n + 1) | 0)) {
    it = ((it + 1) | 0);
    if (it > 100) {
      throw Error("counts");
    }
    seed = seed * 48271 % 2147483647;
    const lo = seed % ((((size - 2) | 0)));
    seed = seed * 48271 % 2147483647;
    const hi = lo + 2 + (seed % ((size - lo - 1)));
    if (counts.filter((r: Count) => {
  return r.lo === lo && r.hi === hi;
}).length === 0) {
      counts.push({ __typename: "Count" as const, lo, hi, n: ones(truth.slice(lo, hi)) });
    }
  }
  return { __typename: "Task" as const, book, id, leaf, truth, card: { __typename: "Card" as const, name: term, ids, counts } };
}

export function keep(vs: string[], j: number, b: string): string[] {
  return vs.filter((v: string) => {
  return bit(v, j) === b;
});
}

export function possibilities(vs: string[], j: number): number {
  let n = 0;
  for (const v of vs) {
    if (bit(v, j) === "1") {
      n = ((n + 1) | 0);
    }
  }
  return n;
}

export function open(vs: string[], j: number): boolean {
  const n = possibilities(vs, j);
  return n > 0 && n < vs.length;
}
