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

// out/cascade.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function reduce(t, known, omit) {
  let v = enumerate(t.card);
  let j = 0;
  for (const id of t.card.ids) {
    if (id !== omit && __ladeAt(known, j) !== "?") {
      v = keep(v, j, __ladeAt(known, j));
    }
    j = j + 1 | 0;
  }
  return v;
}
function agree(xs, j) {
  const b = bit(__ladeAt(xs, 0), j);
  if (xs.filter((x) => {
    return bit(x, j) !== b;
  }).length === 0) {
    return b;
  } else {
    return "?";
  }
}
function consequences(t, worlds, name) {
  if (worlds.length === 0 || !worlds.includes(t.truth)) {
    throw Error("unsound");
  }
  let j = 0;
  const unknown = [];
  for (const id of t.card.ids) {
    if (agree(worlds, j) === "?") {
      unknown.push(id);
    }
    j = j + 1 | 0;
  }
  return [name, String(t.id), String(worlds.length), unknown.join(","), worlds.slice(0, 3).join(" ")].join("	");
}
function chain(a, b, x, y) {
  const p = reduce(a, x, "");
  const missing = reduce(a, x, "B024");
  const q = reduce(b, y, "");
  const removed = reduce(b, y, "B030");
  const forward = [];
  for (const id of b.card.ids) {
    const j = a.card.ids.indexOf(id);
    forward.push(j < 0 ? "?" : agree(missing, j));
  }
  return ["case	task	remaining	undecided	compatibleExamples", consequences(a, p, "all + current probe"), consequences(a, missing, "remove B024"), consequences(b, q, "all"), consequences(b, removed, "remove B030"), consequences(b, reduce(b, forward, ""), "invalidate from B024")];
}
export {
  chain,
  consequences
};
