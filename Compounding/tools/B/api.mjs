// tools/B/compiled/window.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function containsAny(body, terms) {
  for (const term of terms) {
    if (term !== "" && body.includes(term)) {
      return true;
    }
  }
  return false;
}
function followingIds(raw, lo, hi, a, b, c, width) {
  const rows = raw.trim().split("\n");
  const ids = [];
  let i = lo - 1;
  while (i < hi) {
    const body = __ladeAt(rows, i).slice(5);
    if (containsAny(body, a.split("|")) && !containsAny(body, c.split("|"))) {
      let j = i + 1;
      while (j < hi && j <= i + width) {
        if (containsAny(__ladeAt(rows, j).slice(5), b.split("|"))) {
          ids.push(__ladeAt(rows, i).slice(0, 4));
          j = hi;
        }
        j = j + 1;
      }
    }
    i = i + 1;
  }
  return ids;
}
function sameIds(raw, lo, hi, a, b, c) {
  const rows = raw.trim().split("\n");
  const ids = [];
  const aa = a.split("|");
  const bb = b.split("|");
  const cc = c.split("|");
  let i = lo - 1;
  while (i < hi) {
    const body = __ladeAt(rows, i).slice(5);
    if (containsAny(body, aa) && containsAny(body, bb) && !containsAny(body, cc)) {
      ids.push(__ladeAt(rows, i).slice(0, 4));
    }
    i = i + 1;
  }
  return ids;
}

// tools/B/compiled/cli.ts
function __ladeArrayIndex2(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt2(xs, index) {
  return __ladeArrayIndex2(index) ? xs[index] : void 0;
}
function blockNumber(s) {
  if (s.slice(0, 1) === "B") {
    return Number(s.slice(1));
  }
  return Number(s);
}
function main(raw, args) {
  const usage = "usage: ./ask LO HI WIDTH A B EXCLUDE [A B EXCLUDE ...]";
  if (args.length < 6) {
    return usage;
  }
  const lo = blockNumber(__ladeAt2(args, 0));
  const hi = blockNumber(__ladeAt2(args, 1));
  const w = Number(__ladeAt2(args, 2));
  if (lo % 1 !== 0 || hi % 1 !== 0 || w % 1 !== 0) {
    return usage;
  }
  if (!(lo >= 1 && hi >= lo && hi <= raw.trim().split("\n").length && w >= 0)) {
    return usage;
  }
  const out = [];
  let i = 3;
  while (i < args.length) {
    if ((i + 2 | 0) >= args.length) {
      return usage;
    }
    const a = __ladeAt2(args, i);
    const b = __ladeAt2(args, i + 1 | 0);
    const c = __ladeAt2(args, i + 2 | 0);
    if (a === "") {
      return usage;
    }
    let ids = [];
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
      out.push("0	-	-");
    } else {
      out.push(String(ids.length) + "	" + __ladeAt2(ids, 0) + "	" + __ladeAt2(ids, ids.length - 1 | 0));
    }
    i = i + 3 | 0;
  }
  return out.join("\n");
}

// tools/B/entry.mjs
import { readFileSync } from "node:fs";
function query(args) {
  return main(readFileSync(new URL("source.txt", import.meta.url), "utf8"), args);
}
export {
  query
};
