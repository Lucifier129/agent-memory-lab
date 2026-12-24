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
  return x.leaf.startsWith("small");
});
  const c = xs.filter((x: Roll) => {
  return x.leaf.startsWith("large");
});
  const family = xs.length === 6 ? "" : ucb(f, xs.length) >= ucb(c, xs.length) ? "small" : "large";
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
  for (const l of ["small", "large"].concat(leaves)) {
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
