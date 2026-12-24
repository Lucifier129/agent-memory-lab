import { make, encode, fold, expected } from "./trial.js";
import type { Kernel } from "./trial.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Saved = {
  readonly __typename: "Saved";
  readonly file: string;
  readonly body: string;
};

export const Saved = Object.assign(function Saved(fields: Omit<Saved, "__typename">): Saved {
  return { ...fields, __typename: "Saved" as const };
}, { __tag: "Saved" as const });

export function files(k: Kernel, n: number, seed: number): Saved[] {
  const base = make(k, seed, n - 2);
  const tail = base.labels.join(" ");
  const good = "落BE2 復EB2 " + tail;
  const bad = "復EB2 落BE2 " + tail;
  const state = expected(base.end);
  const alt = state === "21/2/7" ? "22/1/7" : "21/2/7";
  const result: Saved[] = [];
  for (const mode of ["R", "I", "P"]) {
    const labels = good.split(" ");
    const live = fold(k, mode === "P", labels.map((t: string) => {
  return encode(k, t);
}), n);
    if (k.show(live) !== state) {
      throw Error("export mismatch");
    }
    const id = mode + "-" + String(n) + "-" + String(seed) + "-";
    result.push({ __typename: "Saved" as const, file: id + "clean", body: state + "\n" + good });
    result.push({ __typename: "Saved" as const, file: id + "altered", body: state + "\n" + bad });
    result.push({ __typename: "Saved" as const, file: id + "stale", body: alt + "\n" + good });
  }
  return result;
}

export function openFile(k: Kernel, mode: string, body: string): string {
  const parts = body.split("\n");
  const ops: unknown[] = [];
  for (const label of __ladeAt(parts, 1).split(" ")) {
    const verb = label.slice(0, 3);
    const q = Number(label.slice(3));
    if (!["落BE", "摘BS", "復EB"].includes(verb) || q < 1 || q > 30 || String(q) !== label.slice(3) || q % 1 !== 0) {
      return "bad-encoding";
    }
    ops.push(encode(k, label));
  }
  const x = fold(k, mode === "P", ops, ops.length);
  if (k.blocked(x)) {
    return "bad-history";
  }
  if (k.show(x) !== __ladeAt(parts, 0)) {
    return "bad-stock";
  }
  return "ok";
}

export function fileExpected(kind: string): string {
  if (kind === "clean") {
    return "ok";
  }
  if (kind === "altered") {
    return "bad-history";
  }
  if (kind === "stale") {
    return "bad-stock";
  }
  throw Error(kind);
}
