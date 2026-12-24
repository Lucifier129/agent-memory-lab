// tools/C/compiled/lib.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function hasAny(row, terms) {
  for (const t of terms.split("|")) {
    if (t !== "" && row.includes(t)) {
      return true;
    }
  }
  return false;
}
function followingExcept(rows, a, b, exclude, d) {
  const ids = [];
  let i = 0;
  for (const row of rows) {
    if (hasAny(row.slice(5), a) && !hasAny(row.slice(5), exclude)) {
      let j = i + 1 | 0;
      let found = false;
      while (j < rows.length && j <= i + d) {
        if (hasAny(__ladeAt(rows, j).slice(5), b)) {
          found = true;
        }
        j = j + 1 | 0;
      }
      if (found) {
        ids.push(row.slice(0, 4));
      }
    }
    i = i + 1 | 0;
  }
  return ids;
}
function sameBlock(rows, a, b, exclude) {
  const ids = [];
  for (const row of rows) {
    const body = row.slice(5);
    if (hasAny(body, a) && hasAny(body, b) && !hasAny(body, exclude)) {
      ids.push(row.slice(0, 4));
    }
  }
  return ids;
}

// tools/C/compiled/cli.ts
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
function matches(rows, fields) {
  const a = __ladeAt2(fields, 0);
  if (fields.length === 1) {
    return sameBlock(rows, a, a, "");
  }
  if (fields.length === 2) {
    return sameBlock(rows, a, __ladeAt2(fields, 1), "");
  }
  if (fields.length === 4) {
    return followingExcept(rows, a, __ladeAt2(fields, 1), __ladeAt2(fields, 2), Number(__ladeAt2(fields, 3)));
  }
  if (__ladeAt2(fields, 1) === "") {
    return sameBlock(rows, a, a, __ladeAt2(fields, 2));
  }
  return sameBlock(rows, a, __ladeAt2(fields, 1), __ladeAt2(fields, 2));
}
function main(raw, args) {
  const usage = "Usage: ./ask L R [--ids] 'A[:B[:X[:D]]]' ...";
  if (args.length < 3) {
    return usage;
  }
  const all = raw.trim().split("\n");
  const l = blockNumber(__ladeAt2(args, 0));
  const r = blockNumber(__ladeAt2(args, 1));
  if (!(l >= 1 && r >= l && r <= all.length && l % 1 === 0 && r % 1 === 0)) {
    return usage;
  }
  const rows = all.slice(l - 1, r);
  const list = __ladeAt2(args, 2) === "--ids";
  let i = 2;
  if (list) {
    i = 3;
  }
  if (i >= args.length) {
    return usage;
  }
  const out = [];
  while (i < args.length) {
    const query2 = __ladeAt2(args, i);
    const f = query2.split(":");
    if (f.length > 4 || __ladeAt2(f, 0) === "") {
      return usage;
    }
    if (f.length === 4) {
      const d = Number(__ladeAt2(f, 3));
      if (__ladeAt2(f, 1) === "" || !(d >= 1 && d % 1 === 0)) {
        return usage;
      }
    }
    const ids = matches(rows, f);
    let span = "- -";
    if (ids.length > 0) {
      span = __ladeAt2(ids, 0) + " " + __ladeAt2(ids, ids.length - 1 | 0);
    }
    let line = query2 + " " + String(ids.length) + " " + span;
    if (list && ids.length > 0) {
      line = line + " " + ids.join(",");
    }
    out.push(line);
    i = i + 1 | 0;
  }
  return out.join("\n");
}

// tools/C/entry.mjs
import { readFileSync } from "node:fs";
function query(args) {
  return main(readFileSync(new URL("source.txt", import.meta.url), "utf8"), args);
}
export {
  query
};
