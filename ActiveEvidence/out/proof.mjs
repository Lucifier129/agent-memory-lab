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

// out/proof.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function subset(bad, facts, truth, n, p, sofar) {
  if (bad.length === 0) {
    return sofar;
  }
  if (n === 0 || facts.length - p < n) {
    return [];
  }
  let k = p;
  while (k <= facts.length - n) {
    const j = __ladeAt(facts, k);
    const smaller = keep(bad, j, bit(truth, j));
    if (smaller.length < bad.length) {
      const got = subset(smaller, facts, truth, n - 1, k + 1, sofar.concat([j]));
      if (got.length > 0) {
        return got;
      }
    }
    k = k + 1;
  }
  return [];
}
function fixed(xs, j) {
  const a = possibilities(xs, j);
  return a === 0 || a === xs.length;
}
function prove(t, id, known, s) {
  const base = enumerate(t.card);
  const out = [];
  let local = base;
  let history = base;
  const facts = [];
  const labels = [];
  let j = 0;
  for (const block of t.card.ids) {
    const prev = known.length > 0 && __ladeAt(known, j) !== "?";
    const read = s.log.filter((x) => {
      return x.id === block;
    }).length > 0;
    if (prev) {
      history = keep(history, j, __ladeAt(known, j));
    }
    if (read) {
      local = keep(local, j, bit(s.answer, j));
    }
    if (prev || read) {
      facts.push(j);
    }
    labels.push(prev ? "memory" : read ? "read" : "deduced");
    j = j + 1 | 0;
  }
  j = 0;
  for (const block of t.card.ids) {
    const target = j;
    let parents = [];
    const existing = __ladeAt(labels, j) !== "deduced";
    const wrong = keep(base, j, bit(s.answer, j) === "0" ? "1" : "0");
    if (!existing && wrong.length > 0) {
      let n = 1;
      while (n <= facts.length && parents.length === 0) {
        parents = subset(wrong, facts, s.answer, n, 0, []);
        n = n + 1 | 0;
      }
      if (parents.length === 0) {
        throw Error("missing premises");
      }
      let check = wrong;
      for (const p of parents) {
        check = keep(check, p, bit(s.answer, p));
      }
      if (check.length !== 0) {
        throw Error("counterexample");
      }
    }
    const kind = existing ? __ladeAt(labels, j) : fixed(base, j) ? "counts" : fixed(local, j) ? "current" : fixed(history, j) ? "history" : "joint";
    out.push([id, t.book, t.card.name, block, bit(s.answer, j), kind, parents.map((k) => {
      return __ladeAt(t.card.ids, k) + "=" + bit(s.answer, k) + "(" + __ladeAt(labels, k) + ")";
    }).join(",")].join("	"));
    j = j + 1 | 0;
  }
  return out;
}
export {
  prove
};
