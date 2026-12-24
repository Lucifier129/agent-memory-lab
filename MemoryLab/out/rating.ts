import { choose } from "./policy.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function median(ns: number[]): number {
  ns.sort((x: number, y: number) => {
  return x - y;
});
  const i = Math.floor(((ns.length / 2) | 0));
  if (((ns.length % 2) | 0) === 1) {
    return __ladeAt(ns, i);
  }
  return ((__ladeAt(ns, i - 1) + __ladeAt(ns, i))) / 2;
}

export function assess(rows: string[]): string[] {
  const cells: string[] = [];
  const records = rows.map((r: string) => {
  return r.split("\t");
});
  for (const r of records) {
    const key = [__ladeAt(r, 0), __ladeAt(r, 2), __ladeAt(r, 3), __ladeAt(r, 4)].join("\t");
    if (!cells.includes(key)) {
      cells.push(key);
    }
  }
  const out = ["n\tposition\tgap\tprobes\thorizon\tF_ns\tK_ns\tD_ns\tchoice\tbest\tratio\tpass"];
  for (const key of cells) {
    const x = key.split("\t");
    const group = records.filter((r: string[]) => {
  return __ladeAt(r, 0) === __ladeAt(x, 0) && __ladeAt(r, 2) === __ladeAt(x, 1) && __ladeAt(r, 3) === __ladeAt(x, 2) && __ladeAt(r, 4) === __ladeAt(x, 3);
});
    for (const h of [1, 64]) {
      const nanos: number[] = [];
      const arms = ["F", "K", "D"];
      for (const a of arms) {
        const data = group.filter((r: string[]) => {
  return __ladeAt(r, 6) === a;
});
        nanos.push(median(data.map((r: string[]) => {
  return Number(__ladeAt(r, 9)) + Number(__ladeAt(r, 8)) / h;
})));
      }
      const winner = choose(Number(__ladeAt(x, 0)), Number(__ladeAt(x, 2)), Number(__ladeAt(x, 3)), __ladeAt(x, 1), h);
      const best = Math.min(__ladeAt(nanos, 0), Math.min(__ladeAt(nanos, 1), __ladeAt(nanos, 2)));
      const ratio = __ladeAt(nanos, arms.indexOf(winner)) / best;
      out.push([key, String(h), String(__ladeAt(nanos, 0)), String(__ladeAt(nanos, 1)), String(__ladeAt(nanos, 2)), winner, __ladeAt(arms, nanos.indexOf(best)), String(ratio), String(ratio <= 1.25)].join("\t"));
    }
  }
  return out;
}
