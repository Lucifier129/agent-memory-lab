// out/dsl.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function rankBits(bits, start, step) {
  if (!(start >= 1 && step >= 1 && start % 1 === 0 && step % 1 === 0)) {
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
    if (hit && rank >= start && (rank - start) % step === 0) {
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
function query(raw, lo, hi, expr, cols) {
  const rows = blocks(raw, lo, hi);
  return select(rows, evaluate(rows, expr, cols), false);
}

// out/special.ts
function __ladeArrayIndex2(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt2(xs, index) {
  return __ladeArrayIndex2(index) ? xs[index] : void 0;
}
function containsAny(body, terms) {
  for (const t of terms) {
    if (t !== "" && body.includes(t)) {
      return true;
    }
  }
  return false;
}
function hasAll(body, groups) {
  for (const g of groups) {
    if (!containsAny(body, g.split("|"))) {
      return false;
    }
  }
  return true;
}
function windowIds(raw, lo, hi, here, exclude, there, avoid, left, right, minimum, maximum) {
  const rows = raw.trim().split("\n");
  const ids = [];
  const bad = exclude.split("|");
  const skip = avoid.split("|");
  let i = lo - 1;
  while (i < hi) {
    const body = __ladeAt2(rows, i).slice(5);
    if (hasAll(body, here) && !containsAny(body, bad)) {
      let j = i + left;
      if (j < lo - 1) {
        j = lo - 1;
      }
      let n = 0;
      while (j <= i + right && j < hi) {
        const other = __ladeAt2(rows, j).slice(5);
        if (hasAll(other, there) && !containsAny(other, skip)) {
          n = n + 1 | 0;
        }
        j = j + 1;
      }
      if (n >= minimum && (maximum < 0 || n <= maximum)) {
        ids.push(__ladeAt2(rows, i).slice(0, 4));
      }
    }
    i = i + 1;
  }
  return ids;
}
function allIds(raw, lo, hi, groups, exclude) {
  const empty = [];
  return windowIds(raw, lo, hi, groups, exclude, empty, "", 1, 0, 0, 0);
}
function followingIds(raw, lo, hi, a, b, c, width) {
  return windowIds(raw, lo, hi, [a], c, [b], "", 1, width, 1, -1 | 0);
}
function rankedIds(ids, first, step) {
  const out = [];
  if (first < 1 || step < 1 || first % 1 !== 0 || step % 1 !== 0) {
    return out;
  }
  let i = first - 1;
  while (i < ids.length) {
    out.push(__ladeAt2(ids, i));
    i = i + step;
  }
  return out;
}

// out/Equivalence.ts
function __ladeArrayIndex3(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt3(xs, index) {
  return __ladeArrayIndex3(index) ? xs[index] : void 0;
}
function next(i, targets) {
  for (const t of targets) {
    const n = Number(t.slice(1));
    if (n > i && n <= i + 2) {
      return true;
    }
  }
  return false;
}
function specialized(raw, lo, hi, g, p) {
  if (g === 12) {
    const matches = allIds(raw, lo, hi, [__ladeAt3(p, 0), __ladeAt3(p, 1)], "");
    const exclude = allIds(raw, lo, hi, [__ladeAt3(p, 2)], "");
    return rankedIds(matches, 2, 2).filter((id) => {
      return !exclude.includes(id);
    });
  }
  if (g === 13) {
    const start = allIds(raw, lo, hi, [__ladeAt3(p, 0)], "");
    const eligible = followingIds(raw, lo, hi, __ladeAt3(p, 0), __ladeAt3(p, 1), __ladeAt3(p, 2), 2);
    return rankedIds(start, 2, 2).filter((id) => {
      return eligible.includes(id);
    });
  }
  const target = rankedIds(followingIds(raw, lo, hi, __ladeAt3(p, 1), __ladeAt3(p, 2), "", 2), 2, 2);
  return allIds(raw, lo, hi, [__ladeAt3(p, 0)], "").filter((id) => {
    return next(Number(id.slice(1)), target);
  });
}
function small() {
  const lines = ["length	corpora	agreements	differentOrder"];
  let n = 1;
  let count = 8;
  while (n <= 4) {
    let z = 0;
    let different = 0;
    let checks = 0;
    while (z < count) {
      let k = z;
      let i = 1;
      const raw = [];
      while (i <= n) {
        const letters = ["\u65E0", "\u7532", "\u4E59", "\u7532\u4E59", "\u4E19", "\u7532\u4E19", "\u4E59\u4E19", "\u7532\u4E59\u4E19"];
        raw.push("B00" + String(i) + " " + __ladeAt3(letters, k % 8));
        k = Math.floor(k / 8);
        i = i + 1 | 0;
      }
      const corpus = raw.join("\n");
      const cols = ["\u7532", "\u4E59", "\u4E19"];
      let g = 12;
      for (const expr of ["A B & #2:2 C -", "A #2:2 C - B @1:2 &", "A B C @1:2 & #2:2 @1:2 &"]) {
        if (query(corpus, 1, n, expr, cols).join(" ") !== specialized(corpus, 1, n, g, cols).join(" ")) {
          throw Error("operators disagree");
        }
        g = g + 1 | 0;
        checks = checks + 1 | 0;
      }
      if (query(corpus, 1, n, "A B & #2:2", cols).join(" ") !== query(corpus, 1, n, "A #2:2 B &", cols).join(" ")) {
        different = different + 1 | 0;
      }
      z = z + 1 | 0;
    }
    lines.push([String(n), String(count), String(checks), String(different)].join("	"));
    count = Math.imul(count, 8);
    n = n + 1 | 0;
  }
  return lines;
}
export {
  small,
  specialized
};
