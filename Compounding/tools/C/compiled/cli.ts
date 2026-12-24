import { sameBlock, followingExcept } from "./lib.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function blockNumber(s: string): number {
  if (s.slice(0, 1) === "B") {
    return Number(s.slice(1));
  }
  return Number(s);
}

function matches(rows: string[], fields: string[]): string[] {
  const a = __ladeAt(fields, 0);
  if (fields.length === (1 as number)) {
    return sameBlock(rows, a, a, "");
  }
  if (fields.length === (2 as number)) {
    return sameBlock(rows, a, __ladeAt(fields, 1), "");
  }
  if (fields.length === (4 as number)) {
    return followingExcept(rows, a, __ladeAt(fields, 1), __ladeAt(fields, 2), Number(__ladeAt(fields, 3)));
  }
  if (__ladeAt(fields, 1) === "") {
    return sameBlock(rows, a, a, __ladeAt(fields, 2));
  }
  return sameBlock(rows, a, __ladeAt(fields, 1), __ladeAt(fields, 2));
}

export function main(raw: string, args: string[]): string {
  const usage = "Usage: ./ask L R [--ids] 'A[:B[:X[:D]]]' ...";
  if (args.length < 3) {
    return usage;
  }
  const all = raw.trim().split("\n");
  const l = blockNumber(__ladeAt(args, 0));
  const r = blockNumber(__ladeAt(args, 1));
  if (!((l >= 1 && r >= l && r <= all.length && l % 1 === 0 && r % 1 === 0))) {
    return usage;
  }
  const rows = all.slice(l - 1, r);
  const list = __ladeAt(args, 2) === "--ids";
  let i = 2;
  if (list) {
    i = 3;
  }
  if (i >= args.length) {
    return usage;
  }
  const out: string[] = [];
  while (i < args.length) {
    const query = __ladeAt(args, i);
    const f = query.split(":");
    if (f.length > 4 || __ladeAt(f, 0) === "") {
      return usage;
    }
    if (f.length === 4) {
      const d = Number(__ladeAt(f, 3));
      if (__ladeAt(f, 1) === "" || !((d >= 1 && d % 1 === 0))) {
        return usage;
      }
    }
    const ids = matches(rows, f);
    let span = "- -";
    if (ids.length > 0) {
      span = __ladeAt(ids, 0) + " " + __ladeAt(ids, ((ids.length - 1) | 0));
    }
    let line = query + " " + String(ids.length) + " " + span;
    if (list && ids.length > 0) {
      line = line + " " + ids.join(",");
    }
    out.push(line);
    i = ((i + 1) | 0);
  }
  return out.join("\n");
}
