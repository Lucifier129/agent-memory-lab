// out/tree.ts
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
function bound(ts, parent, lambda) {
  if (ts.length === 0) {
    return 100;
  } else {
    return avg(ts, lambda) + 0.1 * Math.sqrt(Math.log(Math.max(1, parent)) / ts.length);
  }
}
function pick(ts, lambda) {
  let best = -100 | 0;
  let action = "";
  for (const a of ["A", "B"]) {
    const branch = ts.filter((t) => {
      return t.arm === a;
    });
    const options = a === "A" ? [1, 2, 3, 4, 5] : [2, 3, 4, 5];
    const viable = branch.length < Math.imul(3, options.length);
    const val = bound(branch, ts.length, lambda);
    if (viable && val > best) {
      best = val;
      let leaf = -100 | 0;
      for (const k of options) {
        const group = branch.filter((t) => {
          return t.k === k;
        });
        const u = bound(group, branch.length, lambda);
        if (group.length < 3 && u > leaf) {
          leaf = u;
          action = [a, String(k), String(group.length), String(val), String(u)].join("	");
        }
      }
    }
  }
  return action;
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
function weight(a, b) {
  if (b < a - 0.01) {
    return 0.02;
  } else {
    return 0.08;
  }
}
export {
  Trial,
  choose,
  pick,
  weight
};
