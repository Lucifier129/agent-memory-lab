import { build, empty, indexGraph, rebuild, apply, validate, scenarios } from "./model.js";
import type { Kernel, Dag, Change, Cache } from "./model.js";
import { audit } from "./audit.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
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

export function stream(k: Kernel, mode: string, n: number, seed: number, lock: (c: Cache) => void): string[] {
  const g = build(k, n, seed);
  const c = empty(k, g);
  if (mode === "D") {
    indexGraph(g, c);
    if (!validate(g, c)) {
      throw Error("invalid clean graph");
    }
    lock(c);
  }
  rebuild(k, g, c);
  const before = k.text(c.cells[n - 1]);
  const history: Change[] = [];
  const rows: string[] = [];
  let i = 0;
  while (i < 96) {
    const undo = i >= 48;
    const change = undo ? __ladeAt(history, ((95 - i) | 0)) : update(g, i);
    if (!undo) {
      history.push(change);
    }
    const old = c.cells.slice(0);
    const t = apply(k, g, c, mode, change, undo);
    const a = audit(k, g, c, change, old);
    if (a.missed > 0 || a.wrong > 0 || (mode === "D" && a.extra > 0)) {
      throw Error("stale");
    }
    rows.push([mode, String(n), String(seed), String(i), String(undo), String(t.checked), String(a.dirty), String(a.wrong), String(a.missed), k.text(c.cells[n - 1])].join("\t"));
    i = ((i + 1) | 0);
  }
  if (before !== k.text(c.cells[n - 1])) {
    throw Error("bad rollback");
  }
  return rows;
}

export function fault(k: Kernel, n: number, seed: number, f: string, lock: (c: Cache) => void): string {
  const g = build(k, n, seed);
  const c = empty(k, g);
  indexGraph(g, c);
  rebuild(k, g, c);
  const change = __ladeAt(scenarios(g).filter((q: Change) => {
  return q.name === "overdraft";
}), 0);
  const i = __ladeAt(change.ids, 1);
  if (f === "missing" || f === "unchecked") {
    __ladeSet(c.children, i, []);
  }
  if (f === "duplicate") {
    __ladeAt(c.children, i).push(i + 1);
  }
  if (f === "wrong") {
    __ladeSet(__ladeAt(c.children, i), 0, i + 2);
  }
  if (f === "right") {
    __ladeSet(c.children, n - 2, []);
  }
  if (f === "loop") {
    __ladeSet(__ladeAt(c.children, i), 0, i);
  }
  const trusted = validate(g, c);
  if (trusted !== ((f === "clean"))) {
    throw Error("wrong trust decision");
  }
  if (f === "unchecked") {
    c.trusted = true;
  }
  lock(c);
  const old = c.cells.slice(0);
  const t = apply(k, g, c, "D", change, false);
  const a = audit(k, g, c, change, old);
  if (f === "unchecked") {
    if (a.wrong === 0) {
      throw Error("no failure exposed");
    }
  } else {
    if (a.missed > 0 || a.wrong > 0 || k.text(c.cells[n - 1]) !== "X" || (!trusted && t.checked !== n)) {
      throw Error("failed to recover");
    }
  }
  return [String(n), String(seed), f, String(trusted), String(t.checked), String(a.missed), String(a.wrong), k.text(c.cells[n - 1])].join("\t");
}
