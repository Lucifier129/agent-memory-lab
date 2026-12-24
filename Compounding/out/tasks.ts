function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Task = {
  readonly __typename: "Task";
  readonly body: string;
  readonly key: string[];
};

export const Task = Object.assign(function Task(fields: Omit<Task, "__typename">): Task {
  return { ...fields, __typename: "Task" as const };
}, { __tag: "Task" as const });

function id(x: number): string {
  return "B" + ((x < 10 ? "00" : x < 100 ? "0" : "")) + String(x);
}

function hit(s: string, terms: string): boolean {
  for (const t of terms.split("|")) {
    if (s.includes(t)) {
      return true;
    }
  }
  return false;
}

export function task(i: number, leaf: string, template: string, events: string, terms: string, raw: string): Task {
  const e = events.trim().split("\n").map((x: string) => {
  return x.split("\t");
});
  const t = terms.trim().split("\n");
  const lines = raw.trim().split("\n");
  const a = __ladeAt(e, __ladeAt([0, 2, 1, 3, 4, 0, 5, 1, 2, 3, 0, 6], i - 1));
  const b = __ladeAt(e, __ladeAt([12, 14, 11, 15, 16, 10, 14, 16, 13, 12, 15, 16], i - 1));
  const lo = Number(__ladeAt(a, 0));
  const hi = Number(__ladeAt(b, 0));
  const ahead = leaf.startsWith("next");
  const neg = leaf.endsWith("minus");
  const mix = leaf === "mix";
  const rule = mix ? "A B C 三列。统计本块同时命中 A 和 B 且紧接着的下一块命中 C 的本块。" : ((ahead ? "统计命中 A 且随后的第1或第2块中至少一块命中 B 的本块，不含同块匹配。" : "统计本块同时命中 A 和 B 的块。")) + ((neg ? "第三列为排除词组，命中第三列的本块不计。" : ""));
  const list: string[] = [];
  const key = [id(lo) + " " + id(hi)];
  let j = 0;
  while (j < 7) {
    const m = ((j + i * 2)) % 9;
    let n = ((i * 7 + Math.imul(j, 4) + 2)) % 15;
    if (n === m) {
      n = ((n + 5)) % 15;
    }
    let z = ((i * 5 + Math.imul(j, 7) + 4)) % 15;
    while (z === m || z === n) {
      z = ((z + 1)) % 15;
    }
    const row = __ladeAt(t, m) + " " + __ladeAt(t, n) + ((neg || mix ? " " + __ladeAt(t, z) : ""));
    list.push(row);
    const hits: string[] = [];
    let x = lo;
    while (x <= hi) {
      const line = __ladeAt(lines, x - 1);
      let ok = hit(line, __ladeAt(t, n));
      if (ahead) {
        ok = (x < hi && hit(__ladeAt(lines, x), __ladeAt(t, n))) || (x + 1 < hi && hit(__ladeAt(lines, x + 1), __ladeAt(t, n)));
      }
      if (mix) {
        ok = ok && x < hi && hit(__ladeAt(lines, x), __ladeAt(t, z));
      }
      if (hit(line, __ladeAt(t, m)) && ok && ((!neg || !hit(line, __ladeAt(t, z))))) {
        hits.push(id(x));
      }
      x = x + 1;
    }
    key.push(hits.length === 0 ? "0 - -" : String(hits.length) + " " + __ladeAt(hits, 0) + " " + __ladeAt(hits, ((hits.length - 1) | 0)));
    j = ((j + 1) | 0);
  }
  const body = template.replace("START", __ladeAt(a, 1)).replace("END", __ladeAt(b, 1)).replace("RULE", rule + " 列按 A B C 顺序。所有匹配块均须在区间内，每个本块至多计一次。").replace("ROWS", list.join("\n"));
  return { __typename: "Task" as const, body, key };
}
