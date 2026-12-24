// out/cost.ts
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

// out/summary.ts
var Obs = Object.assign(function Obs2(fields) {
  return { ...fields, __typename: "Obs" };
}, { __tag: "Obs" });
function score(xs, arm, id) {
  const t = xs.filter((x) => {
    return x.a === arm && (id < 0 || x.i === id);
  });
  if (t.length === 0) {
    throw Error("Empty selection");
  }
  return mean(t.map((x) => {
    return x.reward;
  }));
}
function pair(xs, cs, label, lo, hi, drop, omit, id) {
  const t = xs.filter((x2) => {
    return x2.scan >= lo && x2.scan <= hi && (!drop || x2.scan % 15 !== 1) && x2.i !== omit && (x2.i === id || id < 0);
  });
  const u = cs.filter((x2) => {
    return 15 * x2.k + 1 >= lo && 15 * x2.k + 1 <= hi && x2.i !== omit && (x2.i === id || id < 0);
  });
  const a = u.filter((x2) => {
    return x2.a !== "B";
  });
  const b = u.filter((x2) => {
    return x2.a !== "A";
  });
  const x = score(t, "A", -1 | 0);
  const y = score(t, "B", -1 | 0);
  let wins = 0;
  for (const i of [0, 1, 2, 3, 4]) {
    if (i !== omit && (id < 0 || i === id) && score(t, "B", i) > score(t, "A", i)) {
      wins = wins + 1 | 0;
    }
  }
  const oa = count(a, "output");
  const ob = count(b, "output");
  return [label, String(t.length / 2 | 0), String(x), String(y), String(y - x), String(wins), String(oa), String(ob), String(1 - ob / Math.max(1, oa)), String(count(a, "uncached")), String(count(b, "uncached")), String(count(a, "late")), String(count(b, "late")), String(count(b, "same"))].join("	");
}
function paired(xs, cs, n) {
  const end = 15 * n;
  const lines = ["scope	paired	A	B	B-A	winsB	outputA	outputB	saving	uncachedA	uncachedB	lateA	lateB	exactReuseB"];
  lines.push(pair(xs, cs, "all", 1, end, false, -1 | 0, -1 | 0));
  lines.push(pair(xs, cs, "without_window_starts", 1, end, true, -1 | 0, -1 | 0));
  lines.push(pair(xs, cs, "after_shared", 16, end, false, -1 | 0, -1 | 0));
  lines.push(pair(xs, cs, "after_shared_inner", 16, end, true, -1 | 0, -1 | 0));
  if (n === 6) {
    lines.push(pair(xs, cs, "last_half", 46, 90, false, -1 | 0, -1 | 0));
    lines.push(pair(xs, cs, "without_interrupted_block", 61, 90, false, -1 | 0, -1 | 0));
  }
  let k = 0;
  while (k < n) {
    lines.push(pair(xs, cs, "window_" + String(k + 1 | 0), 1 + Math.imul(15, k) | 0, Math.imul(15, k + 1 | 0), false, -1 | 0, -1 | 0));
    lines.push(pair(xs, cs, "prefix_" + String(k + 1 | 0), 1, Math.imul(15, k + 1 | 0), false, -1 | 0, -1 | 0));
    k = k + 1 | 0;
  }
  for (const i of [0, 1, 2, 3, 4]) {
    lines.push(pair(xs, cs, "order_" + String(i), 1, end, false, -1 | 0, i));
    lines.push(pair(xs, cs, "omit_" + String(i), 1, end, false, i, -1 | 0));
  }
  return lines;
}
export {
  Obs,
  paired
};
