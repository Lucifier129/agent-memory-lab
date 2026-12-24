// out/cost.ts
var Use = Object.assign(function Use2(fields) {
  return { ...fields, __typename: "Use" };
}, { __tag: "Use" });
function mean(xs) {
  let n = 0;
  for (const x of xs) {
    n = n + x;
  }
  return n / Math.max(1, xs.length);
}

// out/stop.ts
function stopAt(xs, i) {
  let k = 6;
  for (const x of xs) {
    if (x.i === i && x.a === "B" && x.same === 1) {
      k = Math.min(k, x.k + 1);
    }
  }
  return k;
}
var StopRecord = Object.assign(function StopRecord2(fields) {
  return { ...fields, __typename: "StopRecord" };
}, { __tag: "StopRecord" });
function compare(cs, rs, label) {
  let cost = 0;
  let ref = 0;
  let input = 0;
  let un = 0;
  let ms = 0;
  for (const r of rs) {
    ref = ref + r.current;
    cost = cost + r.output;
    input = input + r.inputs;
    un = un + r.uncached;
    ms = ms + r.ms;
  }
  const a = mean(rs.map((x) => {
    return x.base;
  }));
  const b = mean(rs.map((x) => {
    return x.full;
  }));
  const c = mean(rs.map((x) => {
    return x.candidate;
  }));
  return [label, rs.map((x) => {
    return String(x.k);
  }).join(","), String(a), String(b), String(c), String(c - b), String(ref), String(cost), String(1 - cost / ref), String(input), String(un), String(ms)].join("	");
}
function stopTable(cs, rs) {
  const table = ["orders	paidWindows	A	B	stop	vsB	outputB	outputStop	savingVsB	inputStop	uncachedStop	msStop"];
  table.push(compare(cs, rs, "all"));
  for (const r of rs) {
    table.push(compare(cs, [r], String(r.i)));
  }
  return table;
}
export {
  StopRecord,
  compare,
  stopAt,
  stopTable
};
