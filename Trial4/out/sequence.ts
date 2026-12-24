import { build, empty, indexGraph, rebuild, apply } from "./model.js";
import type { Kernel, Dag, Change } from "./model.js";
import { audit } from "./audit.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function update(g: Dag, j: number): Change {
  const group = Math.floor(j / 6);
  const phase = j % 6;
  const hub = 1 + 8 * group * g.width;
  const child = hub + 3 * g.width;
  const pivot = hub + g.fork - 2;
  let name = "invalidate-hub";
  let ids = [pivot, pivot + 1];
  let labels = ["復EB3", "落BE3"];
  if (phase === 1) {
    name = "edit-behind-failure";
    ids = [child + g.width - 1];
    labels = ["摘BS7"];
  } else {
    if (phase === 2) {
      name = "replace-independent-pair";
      const other = 1 + ((((group + 3)) % 8 * 8 + 7)) * g.width;
      ids = [other, other + 1];
      labels = ["落BE10", "復EB10"];
    } else {
      if (phase === 3) {
        name = "second-failure";
        ids = [child, child + 1];
        labels = ["復EB3", "落BE3"];
      } else {
        if (phase === 4) {
          name = "repair-hub-only";
          labels = ["落BE10", "復EB10"];
        } else {
          if (phase === 5) {
            name = "repair-child";
            ids = [child, child + 1];
            labels = ["落BE11", "復EB11"];
          }
        }
      }
    }
  }
  const before = ids.map((id: number) => {
  return __ladeAt(g.vertices, id).label;
});
  let i = 0;
  for (const label of labels) {
    if (label === __ladeAt(before, i)) {
      throw Error("empty edit");
    }
    i = ((i + 1) | 0);
  }
  return { __typename: "Change" as const, ids, labels, before, name };
}

export function successive(k: Kernel, mode: string): string[] {
  const g = build(k, 65536, 9217);
  const c = empty(k, g);
  if (mode === "D") {
    indexGraph(g, c);
  }
  rebuild(k, g, c);
  const rows: string[] = [];
  let j = 0;
  while (j < 48) {
    const change = update(g, j);
    const old = c.cells.slice(0);
    const t = apply(k, g, c, mode, change, false);
    const a = audit(k, g, c, change, old);
    if (a.missed !== 0 || a.wrong !== 0 || (mode === "D" && a.extra !== 0)) {
      throw Error("stale proof");
    }
    const ans = k.text(c.cells[65535]);
    if ((ans === "X") === ((((j % 6) | 0) === 5))) {
      throw Error("unexpected recovery point");
    }
    rows.push([mode, String(((j + 1) | 0)), change.name, change.ids.join(","), change.labels.join(","), String(t.checked), String(a.dirty), String(a.reused), String(a.missed), String(a.wrong), String(a.different), ans].join("\t"));
    j = ((j + 1) | 0);
  }
  return rows;
}

export function session(k: Kernel, mode: string): string {
  const g = build(k, 65536, 9217);
  const c = empty(k, g);
  rebuild(k, g, c);
  const start = k.now();
  if (mode === "D") {
    indexGraph(g, c);
  }
  const index = mode === "D" ? k.now() - start : 0;
  let elapsed: number = 0;
  let checked: number = 0;
  let j = 0;
  while (j < 48) {
    const change = update(g, j);
    const t = apply(k, g, c, mode, change, false);
    elapsed = elapsed + t.elapsed;
    checked = checked + t.checked;
    const ans = k.text(c.cells[65535]);
    if ((ans === "X") === ((((j % 6) | 0) === 5))) {
      throw Error("unexpected observation");
    }
    j = ((j + 1) | 0);
  }
  return [mode, String(checked), String(index), String(elapsed), String(elapsed + index)].join("\t");
}
