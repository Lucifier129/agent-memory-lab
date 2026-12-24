// out/lib.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function rankBits(bits, start, step2) {
  if (!(start >= 1 && step2 >= 1 && start % 1 === 0 && step2 % 1 === 0)) {
    return "ERR rank";
  }
  let i = 0;
  let rank = 0;
  let out = "";
  while (i < bits.length) {
    const hit = bits.slice(i, i + 1 | 0) === "1";
    if (hit) {
      rank = rank + 1 | 0;
    }
    if (hit && rank >= start && (rank - start) % step2 === 0) {
      out = out + "1";
    } else {
      out = out + "0";
    }
    i = i + 1 | 0;
  }
  return out;
}
function blocks(raw, lo, hi) {
  const rows = [];
  for (const line of raw.split("\n")) {
    if (line !== "") {
      const n = Number(line.slice(1, 4));
      if (n >= lo && n <= hi) {
        rows.push(line);
      }
    }
  }
  return rows;
}
function words(s) {
  return s.split("	").join(" ").split(" ").filter((x) => {
    return x !== "";
  });
}
function literals(rows, group) {
  const terms = group.split("|");
  let bits = "";
  for (const row of rows) {
    const body = row.slice(5);
    let bit = "0";
    for (const t of terms) {
      if (t !== "" && body.includes(t)) {
        bit = "1";
      }
    }
    bits = bits + bit;
  }
  return bits;
}
function windowBits(bits, left, right, minHits) {
  const sums = [0];
  let i = 0;
  while (i < bits.length) {
    sums.push(__ladeAt(sums, i) + Number(bits.slice(i, i + 1 | 0)));
    i = i + 1 | 0;
  }
  i = 0;
  let out = "";
  while (i < bits.length) {
    let a = i + left;
    let b = i + right + 1;
    if (a < 0) {
      a = 0;
    }
    if (b > bits.length) {
      b = bits.length;
    }
    if (b > a && __ladeAt(sums, b) - __ladeAt(sums, a) >= minHits) {
      out = out + "1";
    } else {
      out = out + "0";
    }
    i = i + 1 | 0;
  }
  return out;
}
function combine(a, b, op) {
  let i = 0;
  let out = "";
  while (i < a.length) {
    const x = a.slice(i, i + 1 | 0) === "1";
    const y = b.slice(i, i + 1 | 0) === "1";
    if (op === "!" && !x || op === "&" && x && y || op === "+" && (x || y) || op === "-" && x && !y || op === "^" && x !== y) {
      out = out + "1";
    } else {
      out = out + "0";
    }
    i = i + 1 | 0;
  }
  return out;
}
function evaluate(rows, expr, cols) {
  const names = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let stack = [];
  for (const token of words(expr)) {
    const n = stack.length;
    const head = token.slice(0, 1);
    if (token === "&" || token === "+" || token === "-" || token === "^") {
      if (n < 2) {
        return "ERR " + token;
      }
      const merged = combine(__ladeAt(stack, n - 2 | 0), __ladeAt(stack, n - 1 | 0), token);
      stack = stack.slice(0, n - 2 | 0);
      stack.push(merged);
    } else {
      if (token === "!" || head === "@" || head === "#") {
        if (n < 1) {
          return "ERR " + token;
        }
        const top = __ladeAt(stack, n - 1 | 0);
        stack = stack.slice(0, n - 1 | 0);
        if (token === "!") {
          stack.push(combine(top, "", "!"));
        } else {
          if (head === "#") {
            const parts = token.slice(1).split(":");
            if (parts.length !== 2) {
              return "ERR " + token;
            }
            const picked = rankBits(top, Number(__ladeAt(parts, 0)), Number(__ladeAt(parts, 1)));
            if (picked.slice(0, 3) === "ERR") {
              return picked;
            }
            stack.push(picked);
          } else {
            const p = token.slice(1).split(":");
            if (p.length > 3 || p.filter((x) => {
              return x === "";
            }).length > 0) {
              return "ERR " + token;
            }
            const l = Number(__ladeAt(p, 0));
            let r = l;
            let k = 1;
            if (p.length > 1) {
              r = Number(__ladeAt(p, 1));
            }
            if (p.length > 2) {
              k = Number(__ladeAt(p, 2));
            }
            if (!(l <= r && k >= 1 && l % 1 === 0 && r % 1 === 0 && k % 1 === 0)) {
              return "ERR " + token;
            }
            stack.push(windowBits(top, l, r, k));
          }
        }
      } else {
        if (token === "*") {
          stack.push(combine(literals(rows, ""), "", "!"));
        } else {
          if (head === "=") {
            stack.push(literals(rows, token.slice(1)));
          } else {
            let j = 0;
            while (j < names.length && names.slice(j, j + 1 | 0) !== token) {
              j = j + 1 | 0;
            }
            if (j >= 26 || j >= cols.length) {
              return "ERR " + token;
            }
            stack.push(literals(rows, __ladeAt(cols, j)));
          }
        }
      }
    }
  }
  if (stack.length !== 1) {
    return "ERR stack";
  }
  return __ladeAt(stack, 0);
}
function select(rows, bits, full) {
  const result = [];
  if (bits.slice(0, 3) === "ERR") {
    result.push(bits);
    return result;
  }
  let i = 0;
  for (const row of rows) {
    if (bits.slice(i, i + 1 | 0) === "1") {
      if (full) {
        result.push(row);
      } else {
        result.push(row.slice(0, 4));
      }
    }
    i = i + 1 | 0;
  }
  return result;
}
function stats(ids) {
  if (ids.length === 0) {
    return "0	-	-";
  }
  if (__ladeAt(ids, 0).slice(0, 3) === "ERR") {
    return __ladeAt(ids, 0);
  }
  return String(ids.length) + "	" + __ladeAt(ids, 0) + "	" + __ladeAt(ids, ids.length - 1 | 0);
}

// out/core.ts
function __ladeArrayIndex2(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt2(xs, index) {
  return __ladeArrayIndex2(index) ? xs[index] : void 0;
}
function ops() {
  return ["A &", "A -", "C &", "C -", "#1:2", "#2:2", "@1:2", "@1:3", "@-2:-1", "@1:3:2"];
}
function pieces(code) {
  let s = "B";
  let i = 0;
  while (i < code.length) {
    s = s + " " + __ladeAt2(ops(), Number(code.slice(i, i + 1 | 0)));
    i = i + 1 | 0;
  }
  return s;
}
var Example = Object.assign(function Example2(fields) {
  return { ...fields, __typename: "Example" };
}, { __tag: "Example" });
function step(s, d, e) {
  if (d < 4) {
    return combine(s, d < 2 ? e.a : e.c, d % 2 === 0 ? "&" : "-");
  }
  if (d < 6) {
    return rankBits(s, d - 3, 2);
  }
  if (d === 8) {
    return windowBits(s, -2 | 0, -1 | 0, 1);
  }
  return windowBits(s, 1, d === 6 ? 2 : 3, d === 9 ? 2 : 1);
}
function example(lines, row, y) {
  const w = words(row);
  return { __typename: "Example", a: literals(lines, __ladeAt2(w, 0)), b: literals(lines, __ladeAt2(w, 1)), c: literals(lines, __ladeAt2(w, 2)), y };
}
function fits(code, es) {
  for (const e of es) {
    let s = e.b;
    let i = 0;
    while (i < code.length) {
      s = step(s, Number(code.slice(i, i + 1 | 0)), e);
      i = i + 1 | 0;
    }
    if (s !== e.y) {
      return false;
    }
  }
  return true;
}
function check(raw, expr, table, lo, hi) {
  const lines = blocks(raw, lo, hi);
  const out = [];
  for (const row of table) {
    const s = evaluate(lines, expr, words(row));
    if (s.startsWith("ERR")) {
      return [s];
    }
    out.push(stats(select(lines, s, false)));
  }
  return out;
}

// out/engine.ts
function __ladeArrayIndex3(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt3(xs, index) {
  return __ladeArrayIndex3(index) ? xs[index] : void 0;
}
var Pool = Object.assign(function Pool2(fields) {
  return { ...fields, __typename: "Pool" };
}, { __tag: "Pool" });
function extend(prefix, a, c, r, w, early, out) {
  if (a + c + r + w === 0) {
    if (a === 0 && c === 0 && r === 0 && w === 0) {
      out.push(prefix);
    }
    return 1;
  }
  let nodes = 1;
  let d = 0;
  while (d < 10) {
    const na = d < 2 ? a - 1 : a;
    const nc = d >= 2 && d < 4 ? c - 1 : c;
    const nr = d >= 4 && d < 6 ? r - 1 : r;
    const nw = d >= 6 ? w - 1 : w;
    if (!early || na >= 0 && nc >= 0 && nr >= 0 && nw >= 0) {
      nodes = nodes + extend(prefix + String(d), na, nc, nr, nw, early, out);
    }
    d = d + 1 | 0;
  }
  return nodes;
}
function pool(w, early) {
  const codes = [];
  const visits = extend("", 1, 1, 1, w, early, codes);
  return { __typename: "Pool", codes, visits };
}
function indexed(w, plans) {
  return plans.trim().split("\n").filter((c) => {
    return c.length === w + 3;
  });
}
function expand(expr, history) {
  let s = expr;
  let k = 0;
  for (const h of history) {
    k = k + 1 | 0;
    s = s.split("~" + String(k)).join(h);
  }
  return words(s).join(" ");
}
function shorten(expr, history) {
  let s = " " + expr + " ";
  let k = 0;
  for (const h of history) {
    k = k + 1 | 0;
    s = s.split(" " + h + " ").join(" ~" + String(k) + " ");
  }
  return s.trim();
}
function candidates(es, codes, history) {
  const a = [];
  const b = [];
  for (const code of codes) {
    if (fits(code, es)) {
      const s = pieces(code);
      const t = shorten(s, history);
      if (s !== t) {
        a.push(t);
      } else {
        b.push(s);
      }
    }
  }
  return a.concat(b);
}
function cli(src, table, plans, history, args, backend) {
  const t = table.trim().split("\n--\n");
  const lo = Number(__ladeAt3(t, 0));
  const hi = Number(__ladeAt3(t, 1));
  const w = Number(__ladeAt3(t, 2));
  const rows = __ladeAt3(t, 3).split("\n");
  const demo = __ladeAt3(t, 4).split("\n");
  const ys = __ladeAt3(t, 5).split("\n");
  const lines = blocks(src, lo, hi);
  let j = 0;
  const es = [];
  for (const row of demo) {
    es.push(example(lines, row, __ladeAt3(ys, j)));
    j = j + 1 | 0;
  }
  if (__ladeAt3(args, 0) === "find" && backend !== "manual") {
    const codes = backend === "simple" ? pool(w, false).codes : indexed(w, plans);
    const found = candidates(es, codes, history);
    const skip = args.length > 1 ? Number(__ladeAt3(args, 1)) : 0;
    return String(found.length) + " candidates. Page from " + String(skip) + "\n" + found.slice(skip, skip + 10).join("\n");
  }
  if (__ladeAt3(args, 0) === "run" && args.length === 2) {
    const expr = expand(__ladeAt3(args, 1), history);
    let matches = 0;
    let k = 0;
    for (const row of demo) {
      if (evaluate(lines, expr, words(row)) === __ladeAt3(ys, k)) {
        matches = matches + 1 | 0;
      }
      k = k + 1 | 0;
    }
    return "examples " + String(matches) + "/" + String(demo.length) + "\n" + check(src, expr, rows, lo, hi).join("\n");
  }
  return "usage: ./kb run 'expression'";
}
export {
  Pool,
  candidates,
  cli,
  expand,
  indexed,
  pool,
  shorten
};
