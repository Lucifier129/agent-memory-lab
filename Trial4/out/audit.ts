import { empty, rebuild, indexGraph, apply, build, scenarios } from "./model.js";
import type { Kernel, Dag, Change, Cache } from "./model.js";
import { origin } from "./chain.js";
import type { Chain } from "./chain.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function expected(s: Chain): string {
  return [String(s.b), String(s.e), String(30 - s.b - s.e)].join("/");
}

export type Audit = {
  readonly __typename: "Audit";
  readonly dirty: number;
  readonly different: number;
  readonly missed: number;
  readonly extra: number;
  readonly wrong: number;
  readonly reused: number;
  readonly equalDirty: number;
};

export const Audit = Object.assign(function Audit(fields: Omit<Audit, "__typename">): Audit {
  return { ...fields, __typename: "Audit" as const };
}, { __tag: "Audit" as const });

export function audit(k: Kernel, g: Dag, c: Cache, change: Change, old: unknown[]): Audit {
  const states: Chain[] = [];
  const valid: boolean[] = [];
  const dirty: boolean[] = [];
  const base = origin("查數");
  let count = 0;
  let missed = 0;
  let extra = 0;
  let different = 0;
  let reused = 0;
  let wrong = 0;
  let equalDirty = 0;
  let i = 0;
  for (const v of g.vertices) {
    const affected = change.ids.includes(i) || (v.left >= 0 && __ladeAt(dirty, v.left)) || (v.right >= 0 && __ladeAt(dirty, v.right));
    dirty.push(affected);
    const evaluated = __ladeAt(c.checked, i) === c.epoch;
    if (evaluated === ((old[i] === c.cells[i]))) {
      throw Error("identity/work-set mismatch");
    }
    if (!evaluated) {
      reused = ((reused + 1) | 0);
    }
    if (affected) {
      count = ((count + 1) | 0);
    }
    if (affected && !evaluated) {
      missed = ((missed + 1) | 0);
    }
    if (!affected && evaluated) {
      extra = ((extra + 1) | 0);
    }
    let s = v.left < 0 ? base : __ladeAt(states, v.left);
    let ok = v.left < 0 || __ladeAt(valid, v.left);
    if (v.right < 0) {
      ok = ok && s.can(v.label);
      if (ok) {
        s = s.call(v.label);
      }
    } else {
      ok = ok && __ladeAt(valid, v.right);
      if (ok && __ladeAt(states, v.right).b < s.b) {
        s = __ladeAt(states, v.right);
      }
    }
    states.push(s);
    valid.push(ok);
    const answer = ok ? expected(s) : "X";
    if (k.text(c.cells[i]) !== answer) {
      wrong = ((wrong + 1) | 0);
    }
    if (k.text(old[i]) !== answer) {
      different = ((different + 1) | 0);
    } else {
      if (affected) {
        equalDirty = ((equalDirty + 1) | 0);
      }
    }
    i = ((i + 1) | 0);
  }
  return { __typename: "Audit" as const, dirty: count, different, missed, extra, wrong, reused, equalDirty };
}

export function experiment(k: Kernel, n: number, seed: number, mode: string, sabotage: boolean): string[] {
  const g = build(k, n, seed);
  const c = empty(k, g);
  rebuild(k, g, c);
  if (mode === "D") {
    indexGraph(g, c);
  }
  const rows: string[] = [];
  for (const change of scenarios(g)) {
    if (!sabotage || change.name === "same-balance" || change.name === "overdraft") {
      const id = __ladeAt(change.ids, 1);
      if (sabotage) {
        __ladeSet(c.children, id, []);
      }
      for (const undo of [false, true]) {
        const old = c.cells.slice(0);
        const t = apply(k, g, c, mode, change, undo);
        const a = audit(k, g, c, change, old);
        if (t.checked + a.reused !== n) {
          throw Error("size");
        }
        if (!sabotage && ((a.wrong > 0 || a.missed > 0 || (mode === "D" && a.extra > 0)))) {
          throw Error("oracle disagreement");
        }
        if (sabotage && !undo && ((a.missed === 0 || (change.name === "overdraft" && a.wrong === 0)))) {
          throw Error("missing fault");
        }
        rows.push([String(n), String(seed), change.name, mode, String(undo), String(t.checked), String(a.dirty), String(a.different), String(a.missed), String(a.extra), String(a.wrong), String(a.reused), String(a.equalDirty), k.text(c.cells[n - 1])].join("\t"));
      }
    }
  }
  return rows;
}
