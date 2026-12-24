// out/index.ts
var Count = Object.assign(function Count2(fields) {
  return { ...fields, __typename: "Count" };
}, { __tag: "Count" });
var Card = Object.assign(function Card2(fields) {
  return { ...fields, __typename: "Card" };
}, { __tag: "Card" });
var Task = Object.assign(function Task2(fields) {
  return { ...fields, __typename: "Task" };
}, { __tag: "Task" });
function bit(v, j) {
  return v.slice(j, j + 1);
}
function ones(v) {
  return v.split("1").length - 1 | 0;
}
function walk(v, t, out) {
  const k = v.length;
  for (const r of t.counts) {
    const seen = ones(v.slice(r.lo, r.hi));
    if (seen > r.n || seen + Math.max(0, r.hi - Math.max(k, r.lo)) < r.n) {
      return;
    }
  }
  if (k === t.ids.length) {
    out.push(v);
    return;
  }
  walk(v + "0", t, out);
  walk(v + "1", t, out);
}
function enumerate(t) {
  const out = [];
  walk("", t, out);
  return out;
}
function keep(vs, j, b) {
  return vs.filter((v) => {
    return bit(v, j) === b;
  });
}
function possibilities(vs, j) {
  let n = 0;
  for (const v of vs) {
    if (bit(v, j) === "1") {
      n = n + 1 | 0;
    }
  }
  return n;
}

// out/state.ts
var Step = Object.assign(function Step2(fields) {
  return { ...fields, __typename: "Step" };
}, { __tag: "Step" });
var State = Object.assign(function State2(fields) {
  return { ...fields, __typename: "State" };
}, { __tag: "State" });

// out/control.ts
function plan(worlds, n, mode) {
  let j = 0;
  let best = -1 | 0;
  let k = -1 | 0;
  while (j < n) {
    const a = possibilities(worlds, j);
    const v = Math.min(a, worlds.length - a);
    if (v > 0 && (best < 0 || mode === "balanced" && v > best)) {
      best = v;
      k = j;
    }
    j = j + 1 | 0;
  }
  return k;
}

// out/oracle.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function label(source, id, name) {
  const lines = source.split("\n").filter((s) => {
    return s.slice(0, 4) === id;
  });
  if (lines.length !== 1) {
    throw Error("ambiguous block");
  }
  if (__ladeAt(lines, 0).slice(5).split(name + "\u9053\uFF1A\u300C").length >= 2) {
    return "1";
  } else {
    return "0";
  }
}
function verify(t, raw) {
  const tt = t.card;
  const key = tt.ids.map((id) => {
    return label(raw, id, tt.name);
  }).join("");
  if (key !== t.truth) {
    throw Error("false key");
  }
  const root = enumerate(tt);
  if (!root.includes(key)) {
    throw Error("missed actual index");
  }
  let count = 0;
  let masks = 1;
  for (const id of tt.ids) {
    masks = Math.imul(masks, 2);
  }
  let mask = 0;
  while (mask < masks) {
    let k = mask;
    let bits = "";
    let yes = 0;
    for (const id of tt.ids) {
      const b = k % 2;
      if (b === 1) {
        yes = yes + 1 | 0;
      }
      bits = String(b) + bits;
      k = Math.floor(k / 2);
    }
    if (yes === __ladeAt(tt.counts, 0).n) {
      let ok = true;
      for (const r of tt.counts) {
        let hits = 0;
        let j = r.lo;
        while (j < r.hi) {
          if (bits.slice(j, j + 1) === "1") {
            hits = hits + 1 | 0;
          }
          j = j + 1;
        }
        if (hits !== r.n) {
          ok = false;
          break;
        }
      }
      if (ok) {
        if (__ladeAt(root, count) !== bits) {
          throw Error("bad enumeration");
        }
        count = count + 1 | 0;
      }
    }
    mask = mask + 1 | 0;
  }
  if (count !== root.length) {
    throw Error("extra world");
  }
  return count;
}
var Value = Object.assign(function Value2(fields) {
  return { ...fields, __typename: "Value" };
}, { __tag: "Value" });
function optimum(v, memo, vals) {
  if (v.length === 1) {
    return { __typename: "Value", total: 0, worst: 0, random: 0 };
  }
  const key = v.join("");
  const pos = memo.indexOf(key);
  if (pos >= 0) {
    return __ladeAt(vals, pos);
  }
  let total = 1e6;
  let worst = 1e6;
  let random = 0;
  let n = 0;
  let j = 0;
  while (j < __ladeAt(v, 0).length) {
    const a = keep(v, j, "0");
    const b = keep(v, j, "1");
    if (a.length > 0 && b.length > 0) {
      const x = optimum(a, memo, vals);
      const y = optimum(b, memo, vals);
      total = Math.min(total, v.length + x.total + y.total);
      worst = Math.min(worst, 1 + Math.max(x.worst, y.worst));
      random = random + v.length + x.random + y.random;
      n = n + 1 | 0;
    }
    j = j + 1 | 0;
  }
  const item = { __typename: "Value", total, worst, random: random / n };
  memo.push(key);
  vals.push(item);
  return item;
}
function cost(v, mode) {
  if (v.length === 1) {
    return 0;
  }
  const j = plan(v, __ladeAt(v, 0).length, mode);
  return v.length + cost(keep(v, j, "0"), mode) + cost(keep(v, j, "1"), mode);
}
function bound(t) {
  const v = enumerate(t.card);
  const memo = [];
  const vals = [];
  const best = optimum(v, memo, vals);
  return [String(t.id), t.leaf, String(v.length), String(best.total / v.length), String(best.worst), String(best.random / v.length), String(cost(v, "first") / v.length), String(cost(v, "balanced") / v.length), String(memo.length)].join("	");
}
function entropy(n, k) {
  if (k === 0 || k === n) {
    return 0;
  }
  const p = k / n;
  return (0 - p * Math.log(p) - (1 - p) * Math.log(1 - p)) / Math.log(2);
}
export {
  Value,
  bound,
  entropy,
  verify
};
