import { build, empty, indexGraph, rebuild, apply, scenarios } from "./model.js";
import type { Kernel } from "./model.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function query(k: Kernel, mode: string, answer: boolean): string[] {
  const g = build(k, 65536, 1901);
  const c = empty(k, g);
  if (mode === "D") {
    indexGraph(g, c);
  }
  rebuild(k, g, c);
  const rows: string[] = [];
  let i = 1;
  for (const change of scenarios(g)) {
    for (const undo of [false, true]) {
      const prev = k.text(c.cells[((g.vertices.length - 1) | 0)]);
      apply(k, g, c, mode, change, undo);
      const current = k.text(c.cells[((g.vertices.length - 1) | 0)]);
      const id = "Q" + String(((100 + i) | 0));
      const wanted = ((10 + (((Math.imul(i, 31)) % 9) | 0)) | 0);
      if (answer) {
        const flag = current === "X" ? "X" : Number(__ladeAt(current.split("/"), 0)) < wanted ? "N" : "Y";
        rows.push(id + " " + flag);
      } else {
        rows.push([id, prev, current, String(wanted)].join(" "));
      }
      i = ((i + 1) | 0);
    }
  }
  return rows;
}
