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

// out/control.ts
function __ladeArrayIndex2(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt2(xs, index) {
  return __ladeArrayIndex2(index) ? xs[index] : void 0;
}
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
function simulate(t, raw, mode) {
  let s = start(t.card);
  while (s.answer === "") {
    const j = plan(s.values, t.card.ids.length, mode);
    s = add(t.card, s, j, original(raw, __ladeAt2(t.card.ids, j)));
  }
  return s.log.length;
}
function reward(t, initial, used, valid) {
  const y = valid ? 0.5 + 0.5 * (initial - used) / Math.max(initial, used) : 0;
  return { __typename: "Roll", leaf: t.leaf, reward: y };
}
export {
  plan,
  reward,
  simulate
};
