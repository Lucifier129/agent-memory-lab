import { empty, indexGraph, validate, apply, build, rebuild, probes } from "./model.js";
import type { Kernel, Cache } from "./model.js";
import { edit, choose } from "./policy.js";
import { audit } from "./audit.js";
import { facts, at } from "./roles.js";
import type { Fact } from "./roles.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function demonstrate(k: Kernel, pos: string, gap: number, cost: number, h: number, lock: (c: Cache) => void): string {
  if (!["root", "shared", "middle", "tail", "near", "multi"].includes(pos) || ![16, 64, 256].includes(gap) || ![1, 64].includes(h) || cost < 0 || cost > 48 || cost % 1 !== 0) {
    throw Error("use root/shared/middle/near/tail/multi, 16/64/256, 0..48, 1/64");
  }
  const n = 16384;
  const mode = choose(n, gap, cost, pos, h);
  const g = build(k, n, 41789);
  const c = empty(k, g);
  c.gap = gap;
  c.probes = probes(k, cost);
  if (mode === "D") {
    indexGraph(g, c);
    validate(g, c);
    lock(c);
  }
  rebuild(k, g, c);
  const change = edit(g, pos, 41789);
  const old = c.cells.slice(0);
  const t = apply(k, g, c, mode, change, false);
  const a = audit(k, g, c, change, old);
  if (a.wrong !== 0 || a.missed !== 0) {
    throw Error("bad update");
  }
  return ["mode=" + mode, "checked=" + String(t.checked), "reused=" + String(a.reused), "mismatches=" + String(a.wrong), "before=" + k.text(old[((n - 1) | 0)]), "after=" + k.text(c.cells[((n - 1) | 0)])].join(" ");
}

export function query(lines: string[], id: string, v: number): string {
  if (v < 0 || v % 1 !== 0 || !facts().some((f: Fact) => {
  return f.id === id;
})) {
    throw Error("invalid version or id");
  }
  let last: number = 0;
  for (const item of lines) {
    const row = item.split(" ");
    const q = Number(__ladeAt(row, 0).slice(1));
    if (row.length !== 3 || __ladeAt(row, 0).charAt(0) !== "V" || __ladeAt(row, 0).length !== 4 || q <= last || q > 999 || q % 1 !== 0 || !facts().some((f: Fact) => {
  return f.id === __ladeAt(row, 1);
})) {
      throw Error("invalid amendment");
    }
    last = q;
  }
  const f = at(id, v, lines);
  return [f.id, f.action, f.actor, f.ref].join(" ");
}
