function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Test = {
  readonly __typename: "Test";
  readonly book: string;
  readonly shape: number;
  readonly lo: number;
  readonly hi: number;
  readonly leaf: string;
  readonly rule: string;
  readonly rows: string[];
  readonly body: string;
  readonly key: string[];
  readonly witnesses: string[];
};

export const Test = Object.assign(function Test(fields: Omit<Test, "__typename">): Test {
  return { ...fields, __typename: "Test" as const };
}, { __tag: "Test" as const });

function block(n: number): string {
  return "B" + ((n < 10 ? "00" : n < 100 ? "0" : "")) + String(n);
}

function hit(s: string, t: string): boolean {
  for (const x of t.split("|")) {
    if (s.includes(x)) {
      return true;
    }
  }
  return false;
}

function description(g: number, fork: boolean, negative: boolean): string {
  if (g === 7) {
    return "统计起点，要求后3块中至少有两个不同的块命中 A。不要求起点本身出现任何词。";
  }
  if (g === 8) {
    return "统计命中 A 的起点，要求后3块中至少有两个不同的块各自同时命中 B 与 C。";
  }
  if (g === 9) {
    return "统计命中 A 的起点，要求其后2块中存在一个命中 B 的中间块，从该中间块算起的后3块中至少有两个不同的块命中 C。";
  }
  if (g === 10) {
    return "统计命中 A 且不含 D 的起点，要求其后3块中至少有两个不同的块满足下述条件：本块命中 B，且它后2块中存在一块命中 C。";
  }
  const rel = fork ? "从起点算的后2块中须有一块 j 命中 B，另从起点算的后3块中须有一块 k 命中 C。j 和 k 可以是同一块。" : "从起点算的后2块中须有一块 j 命中 B，从 j 算的后3块中须有一块 k 命中 C。";
  const extra = negative ? "排除命中 D 的起点。" : "";
  const add = g === 0 ? "" : g === 1 ? "j 还须命中 E。" : g === 2 ? "k 还须命中 E。" : g === 3 ? "起点还须命中 E，j 不可命中 F。" : g === 4 ? "j 还须命中 E，k 不可命中 F。" : g === 5 ? "k 还须命中 E，j 不可命中 F。" : "起点还须命中 E，k 还须命中 F。";
  return "统计命中 A 的起点。" + extra + rel + add + "对每个起点只需有一组符合全部条件的 j、k。";
}

function any2(bits: boolean[], x: number): boolean {
  return (x + 1 < bits.length && __ladeAt(bits, x + 1)) || (x + 2 < bits.length && __ladeAt(bits, x + 2));
}

function oracle(lines: string[], lo: number, g: number, fork: boolean, negative: boolean, cols: string[]): string[] {
  const flags = cols.map((c: string) => {
  return lines.map((s: string) => {
  return hit(s, c);
});
});
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    let matchOK = false;
    if (g < 7) {
      if (__ladeAt(__ladeAt(flags, 0), i) && ((!negative || !__ladeAt(__ladeAt(flags, 3), i))) && (((g !== 3 && g !== 6) || __ladeAt(__ladeAt(flags, 4), i)))) {
        let j = ((i + 1) | 0);
        while (j <= ((i + 2) | 0) && j < lines.length) {
          if (__ladeAt(__ladeAt(flags, 1), j) && (((g !== 1 && g !== 4) || __ladeAt(__ladeAt(flags, 4), j))) && (((g !== 3 && g !== 5) || !__ladeAt(__ladeAt(flags, 5), j)))) {
            const base = fork ? i : j;
            let k = ((base + 1) | 0);
            while (k <= ((base + 3) | 0) && k < lines.length) {
              if (__ladeAt(__ladeAt(flags, 2), k) && (((g !== 2 && g !== 5) || __ladeAt(__ladeAt(flags, 4), k))) && ((g !== 4 || !__ladeAt(__ladeAt(flags, 5), k))) && ((g !== 6 || __ladeAt(__ladeAt(flags, 5), k)))) {
                matchOK = true;
              }
              k = ((k + 1) | 0);
            }
          }
          j = ((j + 1) | 0);
        }
      }
    } else {
      if (g === 7 || (__ladeAt(__ladeAt(flags, 0), i) && ((g !== 10 || !__ladeAt(__ladeAt(flags, 3), i))))) {
        let base = i;
        const stop = g === 9 ? ((i + 2) | 0) : i;
        if (g === 9) {
          base = ((i + 1) | 0);
        }
        while (base <= stop && base < lines.length) {
          let j = ((base + 1) | 0);
          let n = 0;
          while (j <= ((base + 3) | 0) && j < lines.length) {
            if ((g === 7 && __ladeAt(__ladeAt(flags, 0), j)) || (g === 8 && __ladeAt(__ladeAt(flags, 1), j) && __ladeAt(__ladeAt(flags, 2), j)) || (g === 9 && __ladeAt(__ladeAt(flags, 1), base) && __ladeAt(__ladeAt(flags, 2), j)) || (g === 10 && __ladeAt(__ladeAt(flags, 1), j) && any2(__ladeAt(flags, 2), j))) {
              n = ((n + 1) | 0);
            }
            j = ((j + 1) | 0);
          }
          if (n >= 2) {
            matchOK = true;
          }
          base = ((base + 1) | 0);
        }
      }
    }
    if (matchOK) {
      out.push(block(lo + i));
    }
    i = ((i + 1) | 0);
  }
  return out;
}

export function makeTest(i: number, leaf: string, template: string, source: string, terms: string): Test {
  const book = i < 10 || i % 2 === 1 ? "B" : "C";
  const lo = 1 + (13 * i) % 17;
  const hi = ((book === "B" ? 102 : 177)) - ((7 * i) % 13);
  const lines = source.trim().split("\n").slice(lo - 1, hi).map((s: string) => {
  return s.slice(5);
});
  const g = i === 0 ? 7 : i <= 4 ? 0 : i <= 6 ? i - 4 : i <= 18 ? 3 + Math.floor(((i - 11)) / 2) : 8 + Math.floor(((i - 21)) / 2);
  const fork = leaf.startsWith("fork");
  const negative = leaf.endsWith("negative");
  const rule = description(g, fork, negative);
  const t = terms.trim().split("\n");
  const rows: string[] = [];
  const key: string[] = [];
  const witnesses: string[] = [];
  let seed: number = 55091 + i * 1597;
  let attempts = 0;
  while (rows.length < 5) {
    const group: string[] = [];
    const size = g === 7 ? 1 : g === 8 || g === 9 ? 3 : g === 10 ? 4 : g === 0 ? negative ? 4 : 3 : g < 3 ? 5 : 6;
    while (group.length < size) {
      seed = (seed * 48271) % 2147483647;
      const x = __ladeAt(t, Math.floor(t.length * seed / 2147483647));
      if (!group.includes(x)) {
        group.push(x);
      }
    }
    let ids = oracle(lines, lo, g, fork, negative, group);
    attempts = ((attempts + 1) | 0);
    if (attempts > 400) {
      throw Error("no nontrivial group");
    }
    if (rows.length < 4 && ids.length < 2) {
      continue;
    }
    if (g >= 1 && g <= 6 && !negative) {
      __ladeSet(group, 3, "*");
    }
    rows.push(group.join(" "));
    witnesses.push(ids.join(" "));
    key.push(ids.length === 0 ? "0 - -" : String(ids.length) + " " + __ladeAt(ids, 0) + " " + __ladeAt(ids, ((ids.length - 1) | 0)));
  }
  const body = template.replace("LO", block(lo)).replace("HI", block(hi)).replace("RULE", rule + ((!negative && g >= 1 && g <= 6 ? "第4列 D 为 * 占位，不参与条件。" : ""))).replace("ROWS", rows.join("\n"));
  return { __typename: "Test" as const, book, shape: g, lo, hi, leaf, rule, rows, body, key, witnesses };
}
