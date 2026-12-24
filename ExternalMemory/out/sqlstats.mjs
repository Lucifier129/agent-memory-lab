// out/sqlstats.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
var SqlSession = Object.assign(function SqlSession2(fields) {
  return { ...fields, __typename: "SqlSession" };
}, { __tag: "SqlSession" });
var Action = Object.assign(function Action2(fields) {
  return { ...fields, __typename: "Action" };
}, { __tag: "Action" });
function sample(ss, xs, a, lo, hi, name) {
  const s = ss.filter((r) => {
    return (r.arm === a || r.arm === "S") && r.k >= lo && r.k <= hi;
  });
  const actions = xs.filter((r) => {
    return (r.arm === a || r.arm === "S") && r.k >= lo && r.k <= hi;
  });
  const completed = actions.filter((r) => {
    return r.done;
  });
  if (completed.length !== 10 * (hi - lo + 1)) {
    throw Error("Incomplete SQL run");
  }
  let q = 0;
  let loss = 0;
  for (const ev of completed) {
    q = q + ev.queries;
    loss = loss + ev.regret;
  }
  let ot = 0;
  let inp = 0;
  let unc = 0;
  let sub = 0;
  let calls = 0;
  let w = 0;
  let avail = 0;
  let made = 0;
  for (const r of s) {
    ot = ot + r.output;
    inp = inp + r.input;
    unc = unc + r.input - r.cached;
    sub = sub + r.suboutput;
    calls = calls + r.calls;
    w = w + r.wall;
    avail = avail + r.templatesIn;
    made = made + r.templatesOut;
  }
  let earned = 0;
  for (const ev of completed) {
    earned = earned + ev.reward;
  }
  const metric = earned / completed.length;
  if (lo === 0 && hi === 3 && Math.abs(metric - __ladeAt(s, s.length - 1 | 0).official) > 1e-4) {
    throw Error("Official score mismatch");
  }
  return [a, name, String(completed.length), String(metric), String(completed.filter((x) => {
    return x.ok;
  }).length), String(q), String(loss), String(actions.filter((x) => {
    return x.late;
  }).length), String(avail), String(made), String(actions.filter((x) => {
    return x.used;
  }).length), String(actions.filter((x) => {
    return x.persistent;
  }).length), String(ot), String(sub), String(inp), String(unc), String(calls), String(w)].join("	");
}
function dbStats(ss, xs, n) {
  const t = ["arm	period	n	score	correct	queries	regret	timeouts	templatesIn	templatesEnd	viaFile	fromPriorFileUnchanged	output	leafOut	input	uncached	calls	wallMs"];
  for (const a of ["A", "B"]) {
    t.push(sample(ss, xs, a, 0, n - 1, "all"));
    if (n === 4) {
      t.push(sample(ss, xs, a, 0, 1, "pre"));
      t.push(sample(ss, xs, a, 2, 3, "post"));
    }
    let i = 0;
    while (i < n) {
      t.push(sample(ss, xs, a, i, i, "window_" + String(i + 1 | 0)));
      i = i + 1 | 0;
    }
  }
  return t;
}
export {
  Action,
  SqlSession,
  dbStats
};
