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

// out/cases.ts
function __ladeArrayIndex3(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt3(xs, index) {
  return __ladeArrayIndex3(index) ? xs[index] : void 0;
}
var Problem = Object.assign(function Problem2(fields) {
  return { ...fields, __typename: "Problem" };
}, { __tag: "Problem" });
function has(row, w) {
  for (const x of w.split("|")) {
    if (row.slice(5).includes(x)) {
      return true;
    }
  }
  return false;
}
function oracle(lines, code, row) {
  const cols = words(row);
  let hits = [];
  let n = 0;
  for (const l of lines) {
    if (has(l, __ladeAt3(cols, 1))) {
      hits.push(n);
    }
    n = n + 1 | 0;
  }
  let j = 0;
  while (j < code.length) {
    const d = Number(code.slice(j, j + 1 | 0));
    let next = [];
    let k2 = 0;
    if (d < 6) {
      for (const h of hits) {
        if (d < 4) {
          if (has(__ladeAt3(lines, h), __ladeAt3(cols, d < 2 ? 0 : 2)) === (d % 2 === 0)) {
            next.push(h);
          }
        } else {
          if ((k2 % 2 | 0) === d - 4) {
            next.push(h);
          }
        }
        k2 = k2 + 1 | 0;
      }
    } else {
      while (k2 < lines.length) {
        let cnt = 0;
        for (const h of hits) {
          const gap = d === 8 ? k2 - h : h - k2;
          if (gap > 0 && gap <= (d === 6 || d === 8 ? 2 : 3)) {
            cnt = cnt + 1 | 0;
          }
        }
        if (cnt >= (d === 9 ? 2 : 1)) {
          next.push(k2);
        }
        k2 = k2 + 1 | 0;
      }
    }
    hits = next;
    j = j + 1 | 0;
  }
  let bits = "";
  let k = 0;
  for (const l of lines) {
    bits = bits + (hits.includes(k) ? "1" : "0");
    k = k + 1 | 0;
  }
  return bits;
}

// out/diagnose.ts
function __ladeArrayIndex4(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt4(xs, index) {
  return __ladeArrayIndex4(index) ? xs[index] : void 0;
}
function predict(s, e) {
  let y = e.b;
  let k = 0;
  while (k < s.length) {
    y = step(y, Number(s.slice(k, k + 1 | 0)), e);
    k = k + 1 | 0;
  }
  return y;
}
function bench(n) {
  const xs = [];
  let seed = 1031 + n * 9061;
  let i = 0;
  while (i < 16) {
    seed = seed * 48271 % 2147483647;
    xs.push("B000 " + __ladeAt4(["\u7A7A", "\u7532", "\u4E59", "\u7532\u4E59", "\u4E19", "\u7532\u4E19", "\u4E59\u4E19", "\u7532\u4E59\u4E19"], seed % 8));
    i = i + 1 | 0;
  }
  return xs;
}
function errors(codes, test) {
  return codes.filter((c) => {
    return !fits(c, test);
  }).length;
}
function probe(t, raw, pool) {
  const codes = pool.filter((c) => {
    return fits(c, t.examples);
  });
  if (!codes.includes(t.code)) {
    throw Error("lost gold");
  }
  const lines = blocks(raw, t.lo, t.hi);
  const test = [];
  let k = 0;
  for (const row of t.rows) {
    test.push(example(lines, row, __ladeAt4(t.answers, k)));
    k = k + 1 | 0;
  }
  if (!fits(t.code, test)) {
    throw Error("oracle conflict");
  }
  let best = 0;
  let pick = 0;
  if (codes.length > 1) {
    let n = 1;
    while (n <= 64) {
      const x = example(bench(n), "\u7532 \u4E59 \u4E19", "");
      const groups = [];
      for (const code of codes) {
        const s = predict(code, x);
        if (!groups.includes(s)) {
          groups.push(s);
        }
      }
      if (groups.length > best) {
        best = groups.length;
        pick = n;
      }
      if (groups.length === codes.length) {
        break;
      }
      n = n + 1 | 0;
    }
  }
  let left = codes;
  let witness = "-";
  let y = "-";
  if (best > 1) {
    const seq = bench(pick);
    y = oracle(seq, t.code, "\u7532 \u4E59 \u4E19");
    const e = example(seq, "\u7532 \u4E59 \u4E19", y);
    left = codes.filter((c) => {
      return fits(c, [e]);
    });
    witness = [e.a, e.b, e.c].join("/");
  }
  if (!left.includes(t.code)) {
    throw Error("lost after query");
  }
  const falseOnes = codes.filter((c) => {
    return !fits(c, test);
  });
  return [String(t.i), t.book, t.leaf, t.code, String(codes.length), String(falseOnes.length), String(errors(codes.slice(0, 1), test)), String(best), String(left.length), String(errors(left, test)), witness, y, falseOnes.length > 0 ? pieces(__ladeAt4(falseOnes, 0)) : "-"];
}
function summary(records) {
  const out = ["group	n	unique	unsafe	firstWrong	unsafeAfterProbe	multipleAfterProbe"];
  for (const l of ["one few", "one rich", "two few", "two rich", "all"]) {
    const rows = records.filter((r) => {
      return __ladeAt4(r, 2) === l || l === "all";
    });
    out.push([l, String(rows.length), String(rows.filter((r) => {
      return __ladeAt4(r, 4) === "1";
    }).length), String(rows.filter((r) => {
      return Number(__ladeAt4(r, 5)) > 0;
    }).length), String(rows.filter((r) => {
      return __ladeAt4(r, 6) === "1";
    }).length), String(rows.filter((r) => {
      return Number(__ladeAt4(r, 9)) > 0;
    }).length), String(rows.filter((r) => {
      return Number(__ladeAt4(r, 8)) > 1;
    }).length)].join("	"));
  }
  return out;
}
function audit(t, raw) {
  const lines = blocks(raw, t.lo, t.hi);
  let i = 0;
  const out = [];
  for (const r of t.rows) {
    out.push([String(t.i), t.leaf, t.book, pieces(t.code), r, select(lines, __ladeAt4(t.answers, i), false).join(" ")].join("	"));
    i = i + 1 | 0;
  }
  return out;
}
function paired(t, raw, pool) {
  const base = pool.filter((c) => {
    return fits(c, t.examples.slice(0, 1));
  });
  const lines = blocks(raw, t.lo, t.hi);
  const test = [];
  let k = 0;
  for (const row of t.rows) {
    test.push(example(lines, row, __ladeAt4(t.answers, k)));
    k = k + 1 | 0;
  }
  const num = errors(base, test);
  let best = 0;
  let pick = 0;
  let first = 0;
  let n = 1;
  while (n <= 64 && base.length > 1) {
    const x = example(bench(n), "\u7532 \u4E59 \u4E19", "");
    const groups = [];
    for (const code of base) {
      const s = predict(code, x);
      if (!groups.includes(s)) {
        groups.push(s);
      }
    }
    if (groups.length > best) {
      best = groups.length;
      pick = n;
    }
    n = n + 1 | 0;
  }
  const unsafe = (j) => {
    if (j === 0) {
      return num;
    }
    const seq = bench(j);
    const e = example(seq, "\u7532 \u4E59 \u4E19", oracle(seq, t.code, "\u7532 \u4E59 \u4E19"));
    return errors(base.filter((c) => {
      return fits(c, [e]);
    }), test);
  };
  const two = base.filter((c) => {
    return fits(c, t.examples.slice(1, 2));
  });
  const three = two.filter((c) => {
    return fits(c, t.examples.slice(2, 3));
  });
  return [String(t.i), t.book, t.leaf, t.code, String(num), String(errors(two, test)), String(errors(three, test)), String(unsafe(1)), String(unsafe(pick)), String(pick), String(best)];
}
function unsafeCounts(data) {
  const out = ["set	n	one	plusSecondReal	plusTwoReal	plusFixedSynthetic	plusSelectedSynthetic"];
  for (const label of ["all", "pilot", "heldout"]) {
    const part = data.filter((r) => {
      return label === "all" || label === "pilot" && Number(__ladeAt4(r, 0)) < 10 || label === "heldout" && Number(__ladeAt4(r, 0)) > 10;
    });
    const counts = [4, 5, 6, 7, 8].map((i) => {
      return String(part.filter((r) => {
        return Number(__ladeAt4(r, i)) > 0;
      }).length);
    });
    out.push([label, String(part.length), counts.join("	")].join("	"));
  }
  return out;
}
export {
  audit,
  paired,
  probe,
  summary,
  unsafeCounts
};
