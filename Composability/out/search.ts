function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Roll = {
  readonly __typename: "Roll";
  readonly leaf: string;
  readonly reward: number;
};

export const Roll = Object.assign(function Roll(fields: Omit<Roll, "__typename">): Roll {
  return { ...fields, __typename: "Roll" as const };
}, { __tag: "Roll" as const });

export function mark(answer: string): string[] {
  return answer.trim().split("\n").map((s: string) => {
  return s.trim().split("\t").join(" ").split(" ").filter((x: string) => {
  return x !== "";
}).join(" ");
}).filter((s: string) => {
  return s !== "" && !s.startsWith("```");
});
}

export function score(answer: string, key: string[]): number {
  const rows = mark(answer);
  if (rows.length !== 5) {
    return 0;
  }
  let n = 0;
  let i = 0;
  for (const gold of key) {
    if (gold === __ladeAt(rows, i)) {
      n = ((n + 1) | 0);
    }
    i = ((i + 1) | 0);
  }
  return n;
}

export function update(leaf: string, ok: number[], out: number[]): Roll {
  const best = Math.min(__ladeAt(out, 1), __ladeAt(out, 2));
  const acc = __ladeAt(ok, 0) - Math.max(__ladeAt(ok, 1), __ladeAt(ok, 2));
  return { __typename: "Roll" as const, leaf, reward: 0.5 + 0.30 * acc / 5 + 0.20 * ((best - __ladeAt(out, 0))) / Math.max(best, __ladeAt(out, 0)) };
}

function mean(xs: Roll[]): number {
  let s: number = 0;
  for (const x of xs) {
    s = s + x.reward;
  }
  return s / Math.max(1, xs.length);
}

function ucb(xs: Roll[], parent: number): number {
  if (xs.length === 0) {
    return 100;
  }
  return mean(xs) + 0.32 * Math.sqrt(Math.log(parent) / xs.length);
}

export function select(xs: Roll[], leaves: string[]): string {
  if (xs.length < 4) {
    return __ladeAt(leaves, xs.length);
  }
  const f = xs.filter((x: Roll) => {
  return x.leaf.startsWith("fork");
});
  const c = xs.filter((x: Roll) => {
  return x.leaf.startsWith("chain");
});
  const family = xs.length === 6 ? "" : ucb(f, xs.length) >= ucb(c, xs.length) ? "fork" : "chain";
  const active = xs.filter((x: Roll) => {
  return x.leaf.startsWith(family);
});
  let best: number = ((-1) | 0);
  let name = "";
  for (const l of leaves) {
    if (l.startsWith(family)) {
      const matches = active.filter((x: Roll) => {
  return x.leaf === l;
});
      const v = xs.length === 6 ? mean(matches) : ucb(matches, active.length);
      if (v > best) {
        best = v;
        name = l;
      }
    }
  }
  return name;
}

export function tree(xs: Roll[], leaves: string[]): string[] {
  const rows: string[] = [];
  for (const l of ["fork", "chain"].concat(leaves)) {
    const subset = xs.filter((x: Roll) => {
  return x.leaf.startsWith(l);
});
    const parent = l.includes(" ") ? xs.filter((x: Roll) => {
  return x.leaf.startsWith(__ladeAt(l.split(" "), 0));
}).length : xs.length;
    rows.push([String(xs.length), l, String(subset.length), String(mean(subset)), String(ucb(subset, parent)), select(xs, leaves)].join("\t"));
  }
  return rows;
}
