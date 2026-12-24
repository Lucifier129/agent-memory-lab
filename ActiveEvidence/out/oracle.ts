import { enumerate, keep } from "./index.js";
import type { Task } from "./index.js";
import { plan } from "./control.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function label(source: string, id: string, name: string): string {
  const lines = source.split("\n").filter((s: string) => {
  return s.slice(0, 4) === id;
});
  if (lines.length !== 1) {
    throw Error("ambiguous block");
  }
  if (__ladeAt(lines, 0).slice(5).split(name + "道：「").length >= 2) {
    return "1";
  } else {
    return "0";
  }
}

export function verify(t: Task, raw: string): number {
  const tt = t.card;
  const key = tt.ids.map((id: string) => {
  return label(raw, id, tt.name);
}).join("");
  if (key !== t.truth) {
    throw Error("false key");
  }
  const root = enumerate(tt);
  if (!root.includes(key)) {
    throw Error("missed actual index");
  }
  let count = 0;
  let masks = 1;
  for (const id of tt.ids) {
    masks = Math.imul(masks, 2);
  }
  let mask = 0;
  while (mask < masks) {
    let k: number = mask;
    let bits = "";
    let yes = 0;
    for (const id of tt.ids) {
      const b = k % 2;
      if (b === 1) {
        yes = ((yes + 1) | 0);
      }
      bits = String(b) + bits;
      k = Math.floor(k / 2);
    }
    if (yes === __ladeAt(tt.counts, 0).n) {
      let ok = true;
      for (const r of tt.counts) {
        let hits = 0;
        let j = r.lo;
        while (j < r.hi) {
          if (bits.slice(j, j + 1) === "1") {
            hits = ((hits + 1) | 0);
          }
          j = j + 1;
        }
        if (hits !== r.n) {
          ok = false;
          break;
        }
      }
      if (ok) {
        if (__ladeAt(root, count) !== bits) {
          throw Error("bad enumeration");
        }
        count = ((count + 1) | 0);
      }
    }
    mask = ((mask + 1) | 0);
  }
  if (count !== root.length) {
    throw Error("extra world");
  }
  return count;
}

export type Value = {
  readonly __typename: "Value";
  readonly total: number;
  readonly worst: number;
  readonly random: number;
};

export const Value = Object.assign(function Value(fields: Omit<Value, "__typename">): Value {
  return { ...fields, __typename: "Value" as const };
}, { __tag: "Value" as const });

function optimum(v: string[], memo: string[], vals: Value[]): Value {
  if (v.length === 1) {
    return { __typename: "Value" as const, total: 0, worst: 0, random: 0 };
  }
  const key = v.join("");
  const pos = memo.indexOf(key);
  if (pos >= 0) {
    return __ladeAt(vals, pos);
  }
  let total: number = 1000000;
  let worst: number = 1000000;
  let random: number = 0;
  let n = 0;
  let j = 0;
  while (j < __ladeAt(v, 0).length) {
    const a = keep(v, j, "0");
    const b = keep(v, j, "1");
    if (a.length > 0 && b.length > 0) {
      const x = optimum(a, memo, vals);
      const y = optimum(b, memo, vals);
      total = Math.min(total, v.length + x.total + y.total);
      worst = Math.min(worst, 1 + Math.max(x.worst, y.worst));
      random = random + v.length + x.random + y.random;
      n = ((n + 1) | 0);
    }
    j = ((j + 1) | 0);
  }
  const item: Value = { __typename: "Value" as const, total, worst, random: random / n };
  memo.push(key);
  vals.push(item);
  return item;
}

function cost(v: string[], mode: string): number {
  if (v.length === 1) {
    return 0;
  }
  const j = plan(v, __ladeAt(v, 0).length, mode);
  return v.length + cost(keep(v, j, "0"), mode) + cost(keep(v, j, "1"), mode);
}

export function bound(t: Task): string {
  const v = enumerate(t.card);
  const memo: string[] = [];
  const vals: Value[] = [];
  const best = optimum(v, memo, vals);
  return [String(t.id), t.leaf, String(v.length), String(best.total / v.length), String(best.worst), String(best.random / v.length), String(cost(v, "first") / v.length), String(cost(v, "balanced") / v.length), String(memo.length)].join("\t");
}

export function entropy(n: number, k: number): number {
  if (k === 0 || k === n) {
    return 0;
  }
  const p = k / n;
  return ((0 - p * Math.log(p) - ((1 - p)) * Math.log(1 - p))) / Math.log(2);
}
