// core/cost.ts
var Use = Object.assign(function Use2(fields) {
  return { ...fields, __typename: "Use" };
}, { __tag: "Use" });
function count(xs, name) {
  let n = 0;
  for (const x of xs) {
    if (name === "input") {
      n = n + x.input;
    }
    if (name === "uncached") {
      n = n + x.input - x.cached;
    }
    if (name === "output") {
      n = n + x.output;
    }
    if (name === "subout") {
      n = n + x.subout;
    }
    if (name === "late") {
      n = n + x.late;
    }
    if (name === "same") {
      n = n + x.same;
    }
    if (name === "errors") {
      n = n + x.errors;
    }
    if (name === "fixed") {
      n = n + x.fixed;
    }
    if (name === "calls") {
      n = n + x.calls;
    }
    if (name === "ms") {
      n = n + x.ms;
    }
  }
  return n;
}
function mean(xs) {
  let n = 0;
  for (const x of xs) {
    n = n + x;
  }
  return n / Math.max(1, xs.length);
}
function included(xs, a, i, k) {
  return xs.filter((x) => {
    return (x.a === a || x.a === "S") && (i < 0 || x.i === i) && x.k < k;
  });
}

// core/tree.ts
var Trial = Object.assign(function Trial2(fields) {
  return { ...fields, __typename: "Trial" };
}, { __tag: "Trial" });
function avg(ts, lambda) {
  let r = 0;
  for (const t of ts) {
    r = r + t.score - lambda * t.output / t.reference;
  }
  return r / Math.max(1, ts.length);
}
function choose(ts, lambda) {
  let best = -100 | 0;
  let a = "";
  for (const t of ts) {
    const xs = ts.filter((x) => {
      return x.arm === t.arm && x.k === t.k;
    });
    if (xs.length === 3 && avg(xs, lambda) > best) {
      best = avg(xs, lambda);
      a = t.arm + String(t.k);
    }
  }
  if (a === "") {
    throw Error("No fully evaluated candidate");
  }
  return a;
}

// sensitivity/search.ts
var Point = Object.assign(function Point2(fields) {
  return { ...fields, __typename: "Point" };
}, { __tag: "Point" });
function sensitivity(ps, us, original, lambda) {
  const extra = [];
  const selected = choose(original, lambda);
  const table = ["arm	paidWindows	visits	trainIoU	trainUtility	selected21	selected27"];
  for (const p of ps) {
    if (p.i < 3) {
      const out = count(included(us, p.arm, p.i, p.k), "output");
      const ref = count(included(us, "A", p.i, 6), "output");
      extra.push({ __typename: "Trial", arm: p.arm, k: p.k, index: p.i, score: p.value, output: out, reference: ref });
    }
  }
  if (extra.length !== 27) {
    throw Error("Need all training cells");
  }
  for (const q of original) {
    const hits = extra.filter((x) => {
      return x.index === q.index && x.arm === q.arm && x.k === q.k && x.score === q.score && x.output === q.output && x.reference === q.reference;
    });
    if (hits.length !== 1) {
      throw Error("Mismatch");
    }
  }
  const full = choose(extra, lambda);
  for (const a of ["A", "B"]) {
    for (const k of [1, 2, 3, 4, 5]) {
      const s = extra.filter((x) => {
        return x.arm === a && x.k === k;
      });
      if (s.length === 3) {
        const n = original.filter((x) => {
          return x.arm === a && x.k === k;
        }).length;
        const id = a + String(k);
        table.push([a, String(k), String(n), String(mean(s.map((x) => {
          return x.score;
        }))), String(mean(s.map((x) => {
          return x.score - lambda * x.output / x.reference;
        }))), String(id === selected), String(id === full)].join("	"));
      }
    }
  }
  return table;
}
export {
  Point,
  sensitivity
};
