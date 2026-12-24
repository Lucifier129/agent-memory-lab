function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Trial = {
  readonly __typename: "Trial";
  readonly leaf: string;
  readonly reward: number;
};

export const Trial = Object.assign(function Trial(fields: Omit<Trial, "__typename">): Trial {
  return { ...fields, __typename: "Trial" as const };
}, { __tag: "Trial" as const });

export type Mark = {
  readonly __typename: "Mark";
  readonly ok: number;
  readonly count: number;
  readonly normalized: string[];
};

export const Mark = Object.assign(function Mark(fields: Omit<Mark, "__typename">): Mark {
  return { ...fields, __typename: "Mark" as const };
}, { __tag: "Mark" as const });

export function score(raw: string, key: string[]): Mark {
  const rows = raw.trim().split("\n").filter((x: string) => {
  return x.trim() !== "" && !x.trim().startsWith("```");
});
  const normalized = rows.map((s: string) => {
  return s.trim().split("\t").join(" ").split(" ").filter((x: string) => {
  return x !== "";
}).join(" ");
});
  let ok = 0;
  let i = 0;
  for (const gold of key) {
    if (i < normalized.length && __ladeAt(normalized, i) === gold) {
      ok = ((ok + 1) | 0);
    }
    i = ((i + 1) | 0);
  }
  if (normalized.length > key.length) {
    ok = 0;
  }
  return { __typename: "Mark" as const, ok, count: key.length, normalized };
}

export function rollout(leaf: string, pOK: number, tOK: number, p: number, t: number): Trial {
  return { __typename: "Trial" as const, leaf, reward: 0.5 + 0.32 * ((pOK - tOK)) / 8 + 0.18 * ((t - p)) / Math.max(p, t) };
}

function value(list: Trial[], n: number, explore: boolean): number {
  if (list.length === 0) {
    return 100;
  }
  let s: number = 0;
  for (const row of list) {
    s = s + row.reward;
  }
  return s / list.length + ((explore ? 0.32 * Math.sqrt(Math.log(n) / list.length) : 0));
}

export function choose(all: Trial[], explore: boolean): string {
  const same = all.filter((r: Trial) => {
  return r.leaf.startsWith("same");
});
  const next = all.filter((r: Trial) => {
  return r.leaf.startsWith("next");
});
  let family = "";
  if (explore) {
    family = value(same, all.length, true) >= value(next, all.length, true) ? "same" : "next";
  }
  const prefix = family;
  const pool = all.filter((r: Trial) => {
  return r.leaf.startsWith(prefix);
});
  let best: number = ((-1) | 0);
  let selected = "";
  for (const leaf of ["same plain", "same minus", "next plain", "next minus"]) {
    if (leaf.startsWith(family)) {
      const m = value(pool.filter((r: Trial) => {
  return r.leaf === leaf;
}), pool.length, explore);
      if (m > best) {
        best = m;
        selected = leaf;
      }
    }
  }
  return selected;
}

export function tree(all: Trial[]): string[] {
  const out: string[] = [];
  for (const family of ["same", "next"]) {
    const subset = all.filter((r: Trial) => {
  return r.leaf.startsWith(family);
});
    for (const leaf of [family, family + " plain", family + " minus"]) {
      const part = subset.filter((r: Trial) => {
  return r.leaf.startsWith(leaf);
});
      const n = leaf === family ? all.length : subset.length;
      out.push([leaf, String(part.length), String(value(part, n, false)), String(value(part, n, true))].join("\t"));
    }
  }
  return out;
}
