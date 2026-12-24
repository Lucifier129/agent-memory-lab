import { tag } from "./text.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function member(label: string, key: string, v: number): boolean {
  const g = label === "行者" || label === "大聖" ? "悟空" : label === "八戒" || label === "沙僧" ? label : label === "三藏" || label === "唐僧" || (v === 2 && label === "長老") ? "师父" : "外客";
  if (key === "师徒") {
    return g !== "外客";
  } else {
    return key === g;
  }
}

export function gold(lines: string[], tasks: string[], v: number): string[] {
  const who = lines.map((s: string) => {
  return __ladeAt(s.split("\t"), 3);
});
  const how = lines.map((s: string) => {
  return __ladeAt(s.split("\t"), 4);
});
  const speech = lines.map((s: string) => {
  return __ladeAt(s.split("\t"), 5);
});
  const out: string[] = [];
  for (const t of tasks) {
    const fields = t.split("\t");
    const low = Number(__ladeAt(fields, 0)) - 1;
    const high = Number(__ladeAt(fields, 1)) - 1;
    const k = Number(__ladeAt(fields, 4));
    const final: string[] = [];
    const used: number[] = [];
    let i = high - 1;
    while (i >= low) {
      const entry = v === 2 ? true : v === 1 ? __ladeAt(how, i) === "道" : __ladeAt(how, i) === "道" || __ladeAt(how, i) === "笑道";
      if (member(__ladeAt(who, i), __ladeAt(fields, 2), v) && entry) {
        let found: number = ((-1) | 0);
        let j = Math.min(high, i + k);
        while (j > i) {
          if (v === 2 && __ladeAt(who, j) === __ladeAt(who, i)) {
            found = ((-1) | 0);
          } else {
            if (member(__ladeAt(who, j), __ladeAt(fields, 3), v) && ((v !== 1 || __ladeAt(how, j) === "道")) && ((v !== 3 || !__ladeAt(speech, j).includes("師父")))) {
              found = j;
            }
          }
          j = j - 1;
        }
        if (found >= 0 && ((v !== 3 || !used.includes(found)))) {
          used.push(found);
          final.push(tag(i + 1) + "-" + tag(found + 1));
        }
      }
      i = i - 1;
    }
    const sorted: string[] = [];
    let n = final.length;
    while (n > 0) {
      n = ((n - 1) | 0);
      sorted.push(__ladeAt(final, n));
    }
    out.push(sorted.length === 0 ? "-" : sorted.join(","));
  }
  return out;
}

export function generate(i: number, leaf: string, max: number): string[] {
  const size = leaf.startsWith("small") ? 4 : 9;
  const span = leaf.includes("local") ? 29 : 66;
  const groups = ["悟空", "师父", "八戒", "沙僧", "师徒", "外客"];
  let seed: number = 7919 + i * 2341;
  const tasks: string[] = [];
  while (tasks.length < size) {
    seed = seed * 48271 % 2147483647;
    const start = 1 + seed % ((max - span + 1));
    seed = seed * 48271 % 2147483647;
    const end = start + span - 1 - seed % 7;
    seed = seed * 48271 % 2147483647;
    let x = __ladeAt(groups, seed % 6);
    seed = seed * 48271 % 2147483647;
    let y = __ladeAt(groups, seed % 6);
    if (tasks.length === 0) {
      x = "师徒";
      y = "师徒";
    }
    if (tasks.length === 1) {
      x = "悟空";
      y = "师徒";
    }
    if (tasks.length === 2) {
      x = "师徒";
      y = "悟空";
    }
    seed = seed * 48271 % 2147483647;
    const row = [String(start), String(end), x, y, String(2 + seed % 6)].join("\t");
    if (!tasks.includes(row)) {
      tasks.push(row);
    }
  }
  return tasks;
}

export function reward(leaf: string, m: number, t: number, okM: boolean, okT: boolean): number {
  const quality = okM === okT ? 0 : okM ? 1 : ((-1) | 0);
  return 0.5 + 0.30 * quality + 0.2 * ((t - m)) / Math.max(t, m);
}
