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
function original(raw, id) {
  for (const line of raw.split("\n")) {
    if (line.startsWith(id + " ")) {
      return line;
    }
  }
  throw Error("missing " + id);
}
function observe(line, name) {
  if (line.slice(5).includes(name + "\u9053\uFF1A\u300C")) {
    return "1";
  } else {
    return "0";
  }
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
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
var Step = Object.assign(function Step2(fields) {
  return { ...fields, __typename: "Step" };
}, { __tag: "Step" });
var State = Object.assign(function State2(fields) {
  return { ...fields, __typename: "State" };
}, { __tag: "State" });
function start(card) {
  const values = enumerate(card);
  const log = [];
  return { __typename: "State", values, log, answer: values.length === 1 ? __ladeAt(values, 0) : "" };
}
function add(t, s, j, line) {
  if (j < 0 || j >= t.ids.length || j % 1 !== 0 || !line.startsWith(__ladeAt(t.ids, j) + " ")) {
    throw Error("block");
  }
  const pre = s.values.length;
  const yes = possibilities(s.values, j);
  if (yes === 0 || yes === pre) {
    throw Error("not disputed");
  }
  const b = observe(line, t.name);
  const values = keep(s.values, j, b);
  const post = values.length;
  const log = s.log.concat([{ __typename: "Step", j, id: __ladeAt(t.ids, j), pre, yes, post, b, quote: line }]);
  return { __typename: "State", values, log, answer: post === 1 ? __ladeAt(values, 0) : "" };
}

// out/memory.ts
function __ladeArrayIndex2(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt2(xs, index) {
  return __ladeArrayIndex2(index) ? xs[index] : void 0;
}
function resume(t, known) {
  const s = start(t);
  if (known.length === 0) {
    return s;
  }
  if (known.length !== t.ids.length) {
    throw Error("width");
  }
  let values = s.values;
  let j = 0;
  for (const b of known) {
    if (b !== "?") {
      values = keep(values, j, b);
    }
    j = j + 1 | 0;
  }
  if (values.length === 0) {
    throw Error("inconsistent evidence");
  }
  return { __typename: "State", values, log: s.log, answer: values.length === 1 ? __ladeAt2(values, 0) : "" };
}
function support(t, known, old) {
  let j = 0;
  const rows = [];
  for (const id of t.card.ids) {
    const k = j;
    if (known.length > 0 && __ladeAt2(known, j) !== "?") {
      const usable = old.filter((x) => {
        return __ladeAt2(x.split("	"), 0) === t.book && __ladeAt2(x.split("	"), 2) === id;
      });
      if (usable.length === 0 || __ladeAt2(known, k) !== bit(t.truth, k)) {
        throw Error("stale " + id);
      }
      rows.push(id + "=" + __ladeAt2(known, k) + (usable.filter((x) => {
        return __ladeAt2(x.split("	"), 4) !== "";
      }).length > 0 ? " directly seen" : " inferred"));
    }
    j = j + 1 | 0;
  }
  return rows;
}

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
var Value = Object.assign(function Value2(fields) {
  return { ...fields, __typename: "Value" };
}, { __tag: "Value" });
function entropy(n, k) {
  if (k === 0 || k === n) {
    return 0;
  }
  const p = k / n;
  return (0 - p * Math.log(p) - (1 - p) * Math.log(1 - p)) / Math.log(2);
}

// out/replay.ts
function __ladeArrayIndex3(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt3(xs, index) {
  return __ladeArrayIndex3(index) ? xs[index] : void 0;
}
function replay(t, raw, known, strategy, mode) {
  let s = resume(t.card, known);
  while (s.answer === "") {
    const j = mode === "balanced" || mode === "first" ? plan(s.values, t.card.ids.length, mode) : strategy(t.card.ids, s.values);
    s = add(t.card, s, j, original(raw, __ladeAt3(t.card.ids, j)));
  }
  if (s.answer !== t.truth) {
    throw Error("wrong index");
  }
  return s;
}
function counterexamples(id, t, known, solution) {
  const out = [];
  let s = resume(t.card, known);
  let i = 0;
  for (const e of solution.log) {
    const opposite = e.b === "1" ? "0" : "1";
    const falseOnes = keep(s.values, e.j, opposite);
    let best = 0;
    let j = 0;
    for (const col of t.card.ids) {
      best = Math.max(best, entropy(e.pre, possibilities(s.values, j)));
      j = j + 1 | 0;
    }
    const score = entropy(e.pre, e.yes);
    if (falseOnes.length !== e.pre - e.post || falseOnes.length === 0) {
      throw Error("no refutation");
    }
    s = add(t.card, s, e.j, e.quote);
    if (s.values.includes(__ladeAt3(falseOnes, 0)) || !s.values.includes(t.truth)) {
      throw Error("bad refutation");
    }
    i = i + 1 | 0;
    out.push([id, String(i), t.book, t.card.name, e.id, String(e.pre), String(e.yes), String(score), String(best), String(Math.abs(score - best) < 1e-6), __ladeAt3(falseOnes, 0), opposite, e.b, String(e.post), String(e.pre - e.post), e.quote].join("	"));
  }
  return out;
}
function metrics(t, mode, version, known, history, s) {
  const sources = support(t, known, history);
  const initial = resume(t.card, []);
  const remaining = resume(t.card, known);
  const r = remaining.values.length;
  const old = initial.values.length;
  return [t.leaf, String(t.id), t.book, t.card.name, version, mode, String(old), String(r), String(sources.length), String(sources.filter((x) => {
    return x.includes("directly");
  }).length), String(s.log.length), s.log.map((x) => {
    return x.id;
  }).join(","), s.answer].join("	");
}
export {
  counterexamples,
  metrics,
  replay
};
