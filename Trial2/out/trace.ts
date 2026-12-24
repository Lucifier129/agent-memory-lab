import { materialize } from "./bridge.js";
import { origin } from "./chain.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function trace(row: string): string[] {
  const f = row.split("\t");
  const state = origin(__ladeAt(f, 1));
  const lines = ["position\top\traw_tree\traw_earth\traw_spent\treachable"];
  lines.push("0\t" + __ladeAt(f, 1) + "\t" + String(state.b) + "\t" + String(state.e) + "\t" + String(30 - state.b - state.e) + "\ttrue");
  const ops = __ladeAt(f, 2).split(" ");
  ops.push(__ladeAt(f, 3));
  ops.push(__ladeAt(f, 4));
  const prefix: string[] = [];
  for (const op of ops) {
    prefix.push(op);
    const report = materialize(__ladeAt(f, 0) + "\t" + __ladeAt(f, 1) + "\t" + prefix.join(" ")).summary;
    const raw = __ladeAt(__ladeAt(report.split("→"), 1).split(" "), 0).split("/").join("\t");
    const allowed = __ladeAt(report.split("="), 1);
    lines.push([String(prefix.length), op, raw, allowed].join("\t"));
  }
  return lines;
}

export function swapped(row: string): string {
  const fields = row.split("\t");
  const steps = __ladeAt(fields, 2).split(" ");
  if (__ladeAt(steps, 20) !== "復EB10" || __ladeAt(steps, 21) !== "落BE10") {
    throw Error("wrong case");
  }
  __ladeSet(steps, 20, "落BE10");
  __ladeSet(steps, 21, "復EB10");
  __ladeSet(fields, 2, steps.join(" "));
  return fields.join("\t");
}
