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

// out/cache.ts
var Roll = Object.assign(function Roll2(fields) {
  return { ...fields, __typename: "Roll" };
}, { __tag: "Roll" });
function line(group, rs) {
  const f = mean(rs.map((r) => {
    return r.script;
  }));
  const c = mean(rs.map((r) => {
    return r.cache;
  }));
  const g = mean(rs.map((r) => {
    return r.allScript;
  }));
  const h = mean(rs.map((r) => {
    return r.allCache;
  }));
  const up = rs.filter((r) => {
    return r.script > r.cache + 1e-7;
  }).length;
  const down = rs.filter((r) => {
    return r.cache > r.script + 1e-7;
  }).length;
  return [group, String(rs.length), String(f), String(c), String(f - c), String(up), String(down), String((rs.length - up | 0) - down | 0), String(g), String(h), String(mean(rs.map((r) => {
    return r.diff;
  })))].join("	");
}
function curves(rs, selected) {
  const rows = ["group	n	program	repeat	delta	better	worse	equal	fullProgram	fullRepeat	fractionChanged"];
  const held = rs.filter((r) => {
    return r.i >= 3 && r.arm + String(r.k) === selected;
  });
  rows.push(line("held_" + selected, held));
  for (const r of held) {
    rows.push(line("held_order_" + String(r.i), [r]));
  }
  for (const k of [1, 2, 3, 4, 5]) {
    const z = rs.filter((r) => {
      return r.k === k;
    });
    rows.push(line("cut_" + String(Math.imul(15, k)), z));
    if (k > 1) {
      for (const arm of ["A", "B"]) {
        rows.push(line(arm + String(k), z.filter((r) => {
          return r.arm === arm;
        })));
      }
    }
  }
  for (const r of rs) {
    rows.push(line(String(r.i) + r.arm + String(r.k), [r]));
  }
  return rows;
}
export {
  Roll,
  curves
};
