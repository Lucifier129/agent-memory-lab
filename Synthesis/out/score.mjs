// out/lib.ts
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

// out/core.ts
var Example = Object.assign(function Example2(fields) {
  return { ...fields, __typename: "Example" };
}, { __tag: "Example" });

// out/engine.ts
var Pool = Object.assign(function Pool2(fields) {
  return { ...fields, __typename: "Pool" };
}, { __tag: "Pool" });
function expand(expr, history) {
  let s = expr;
  let k = 0;
  for (const h of history) {
    k = k + 1 | 0;
    s = s.split("~" + String(k)).join(h);
  }
  return words(s).join(" ");
}

// out/score.ts
function __ladeArrayIndex2(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt2(xs, index) {
  return __ladeArrayIndex2(index) ? xs[index] : void 0;
}
function prompt(t, arm, common, info, find, history) {
  let s = common + info;
  if (arm === "S" || arm === "D" || arm === "H") {
    s = s + find;
  }
  let j = 0;
  for (const h of history) {
    j = j + 1 | 0;
    s = s + "\u53EF\u9009 ~" + String(j) + " \u7B49\u4EF7\u4E8E " + h + "\u3002\n";
  }
  return s + "\u672C\u9898\u7A97\u53E3\u64CD\u4F5C\u5171 " + String(t.code.length - 3 | 0) + " \u6B21\u3002\u89C4\u5219\u4E3A" + t.rule + "\u3002";
}
function score(t, raw, expr, history) {
  if (expr.trim().includes("\n") || expr.length > 220) {
    return 0;
  }
  const lines = blocks(raw, t.lo, t.hi);
  let k = 0;
  let correct = 0;
  for (const row of t.rows) {
    if (evaluate(lines, expand(expr.trim(), history), words(row)) === __ladeAt2(t.answers, k)) {
      correct = correct + 1 | 0;
    }
    k = k + 1 | 0;
  }
  return correct;
}
export {
  prompt,
  score
};
