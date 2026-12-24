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
function record(t, s, scope) {
  if (s.values.length !== 1 || s.answer !== t.truth) {
    throw Error("uncertified");
  }
  const out = [];
  let k = 0;
  for (const id of t.card.ids) {
    const hits = s.log.filter((q) => {
      return q.id === id;
    });
    const text = hits.length > 0 && scope !== "facts" ? __ladeAt2(hits, 0).quote.slice(5) : "";
    if (scope !== "raw" || hits.length > 0) {
      out.push([t.book, t.card.name, id, bit(s.answer, k), text].join("	"));
    }
    k = k + 1 | 0;
  }
  return out;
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
export {
  record,
  resume,
  support
};
