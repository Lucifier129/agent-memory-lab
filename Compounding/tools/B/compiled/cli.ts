import { sameIds, followingIds } from "./window.js";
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

export function main(raw: string, args: string[]): string {
  const usage = "usage: ./ask LO HI WIDTH A B EXCLUDE [A B EXCLUDE ...]";
  if (args.length < 6) {
    return usage;
  }
  const lo = blockNumber(__ladeAt(args, 0));
  const hi = blockNumber(__ladeAt(args, 1));
  const w = Number(__ladeAt(args, 2));
  if (lo % 1 !== 0 || hi % 1 !== 0 || w % 1 !== 0) {
    return usage;
  }
  if (!((lo >= 1 && hi >= lo && hi <= raw.trim().split("\n").length && w >= 0))) {
    return usage;
  }
  const out: string[] = [];
  let i = 3;
  while (i < args.length) {
    if (((i + 2) | 0) >= args.length) {
      return usage;
    }
    const a = __ladeAt(args, i);
    const b = __ladeAt(args, ((i + 1) | 0));
    const c = __ladeAt(args, ((i + 2) | 0));
    if (a === "") {
      return usage;
    }
    let ids: string[] = [];
    if (w === 0) {
      if (b === "") {
        ids = sameIds(raw, lo, hi, a, a, c);
      } else {
        ids = sameIds(raw, lo, hi, a, b, c);
      }
    } else {
      if (b === "") {
        return usage;
      }
      ids = followingIds(raw, lo, hi, a, b, c, w);
    }
    if (ids.length === 0) {
      out.push("0\t-\t-");
    } else {
      out.push(String(ids.length) + "\t" + __ladeAt(ids, 0) + "\t" + __ladeAt(ids, ((ids.length - 1) | 0)));
    }
    i = ((i + 3) | 0);
  }
  return out.join("\n");
}
