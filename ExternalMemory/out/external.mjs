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

// out/external.ts
var External = Object.assign(function External2(fields) {
  return { ...fields, __typename: "External" };
}, { __tag: "External" });
function result(name, rs) {
  const a = mean(rs.map((r) => {
    return r.raw;
  }));
  const b = mean(rs.map((r) => {
    return r.filtered;
  }));
  let plus = 0;
  let minus = 0;
  let modified = 0;
  for (const r of rs) {
    plus = plus + r.better;
    minus = minus + r.worse;
    modified = modified + r.changed;
  }
  return [name, String(rs.length), String(a), String(b), String(b - a), String(modified), String(plus), String(minus)].join("	");
}
function overall(xs, systems) {
  const t = ["system	n	asPublished	observedOnly	delta	changedScans	betterScans	worseScans"];
  for (const phase of ["run", "baseline"]) {
    const av = [];
    for (const system of systems) {
      const s = xs.filter((r) => {
        return r.system === system && r.phase === phase;
      });
      if (s.length > 0) {
        t.push(result(phase + "/" + system, s));
        const a = mean(s.map((r) => {
          return r.raw;
        }));
        const b = mean(s.map((r) => {
          return r.filtered;
        }));
        av.push({ __typename: "External", system, phase, idx: 0, raw: a, filtered: b, changed: 0, better: 0, worse: 0 });
      }
    }
    if (av.length > 0) {
      t.push(result(phase + "/pooled", xs.filter((r) => {
        return r.phase === phase;
      })));
      const y = av.filter((r) => {
        return r.filtered > r.raw + 1e-7;
      }).length;
      const n = av.filter((r) => {
        return r.filtered < r.raw - 1e-7;
      }).length;
      const pass = mean(av.map((r) => {
        return r.filtered - r.raw;
      })) > 0 && Math.imul(y, 2) > av.length;
      t.push(result(phase + "/macro:+" + String(y) + "/-" + String(n) + "/pass=" + String(pass), av).split("	").slice(0, 5).join("	") + "	-	-	-");
    }
  }
  return t;
}
export {
  External,
  overall
};
