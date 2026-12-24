import type { Test } from "./cases.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function tag(i: number): string {
  return "B" + ((i < 10 ? "00" : i < 100 ? "0" : "")) + String(i);
}

function contains(s: string, p: string): boolean {
  for (const x of p.split("|")) {
    if (s.includes(x)) {
      return true;
    }
  }
  return false;
}

function check(g: number, raw: string[], lo: number, p: string[]): string[] {
  const a = raw.map((s: string) => {
  return contains(s, __ladeAt(p, 0));
});
  const b = raw.map((s: string) => {
  return p.length > 1 && contains(s, __ladeAt(p, 1));
});
  const c = raw.map((s: string) => {
  return p.length > 2 && contains(s, __ladeAt(p, 2));
});
  const keep: boolean[] = [];
  let rank = 0;
  let k = 0;
  for (const x of a) {
    let hit = x;
    if (g === 12) {
      hit = x && __ladeAt(b, k);
    }
    if (g === 14) {
      hit = __ladeAt(b, k) && (((((k + 1) | 0) < c.length && __ladeAt(c, ((k + 1) | 0))) || (((k + 2) | 0) < c.length && __ladeAt(c, ((k + 2) | 0)))));
    }
    if (hit) {
      rank = ((rank + 1) | 0);
    }
    keep.push(hit && ((rank % 2) | 0) === 0);
    k = ((k + 1) | 0);
  }
  const ids: string[] = [];
  k = 0;
  for (const x of keep) {
    let valid = x;
    if (g === 12) {
      valid = x && !__ladeAt(c, k);
    }
    if (g === 13) {
      valid = x && (((((k + 1) | 0) < b.length && __ladeAt(b, ((k + 1) | 0))) || (((k + 2) | 0) < b.length && __ladeAt(b, ((k + 2) | 0))))) && !__ladeAt(c, k);
    }
    if (g === 14) {
      valid = __ladeAt(a, k) && (((((k + 1) | 0) < keep.length && __ladeAt(keep, ((k + 1) | 0))) || (((k + 2) | 0) < keep.length && __ladeAt(keep, ((k + 2) | 0)))));
    }
    if (valid) {
      ids.push(tag(k + lo));
    }
    k = ((k + 1) | 0);
  }
  return ids;
}

export function rankTest(i: number, template: string, source: string, terms: string): Test {
  const book = i === 30 || i % 2 === 1 ? "B" : "C";
  const lo = 1 + (11 * i) % 13;
  const hi = ((book === "B" ? 102 : 177)) - ((5 * i) % 11);
  const lines = source.trim().split("\n").slice(lo - 1, hi).map((s: string) => {
  return s.slice(5);
});
  const g = i === 30 ? 11 : 12 + Math.floor(((i - 31)) / 2);
  const text = ["把命中 A 的所有块按原文顺序排列，取其中偶位块作为起点。", "先将同时命中 A 和 B 的块取偶位，再剔除命中 C 的块，剩余为起点。", "先把命中 A 的所有块取偶位。再保留其中不命中 C 且后2块至少有一块命中 B 的块为起点。", "先找出所有命中 B 且后2块至少有一块命中 C 的块，取这个集合的偶位块作为目标。统计命中 A 且后2块中至少有一个目标的起点。"];
  const rule = __ladeAt(text, g - 11) + " 偶位指在整个给定区间内按块号递增排成的匹配列表中取第2、4、6……项，并非按块号奇偶。先后步骤严格按上述顺序。";
  const t = terms.trim().split("\n");
  const rows: string[] = [];
  const key: string[] = [];
  const witnesses: string[] = [];
  let seed: number = 87131 + i * 1699;
  let n = 0;
  while (rows.length < 5) {
    const p: string[] = [];
    const size = g === 11 ? 1 : 3;
    while (p.length < size) {
      seed = seed * 48271 % 2147483647;
      const x = __ladeAt(t, Math.floor(t.length * seed / 2147483647));
      if (!p.includes(x)) {
        p.push(x);
      }
    }
    const ids = check(g, lines, lo, p);
    n = ((n + 1) | 0);
    if (n > 300) {
      throw Error("groups");
    }
    if ((ids.length < 2 && rows.length < 4) || rows.includes(p.join(" "))) {
      continue;
    }
    rows.push(p.join(" "));
    witnesses.push(ids.join(" "));
    key.push(ids.length === 0 ? "0 - -" : String(ids.length) + " " + __ladeAt(ids, 0) + " " + __ladeAt(ids, ((ids.length - 1) | 0)));
  }
  const body = template.replace("LO", tag(lo)).replace("HI", tag(hi)).replace("RULE", rule).replace("ROWS", rows.join("\n"));
  return { __typename: "Test" as const, book, shape: g, lo, hi, leaf: "rank", rule, rows, body, key, witnesses };
}
