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

// out/refresh.ts
var Revision = Object.assign(function Revision2(fields) {
  return { ...fields, __typename: "Revision" };
}, { __tag: "Revision" });
function summary(xs, name) {
  if (name === "") {
    return "scope	n	sameSource	better	worse	unchangedReward	meanPrior	meanCurrent	meanTimed	meanLift	output";
  }
  const after = xs.map((x) => {
    return mean(x.current);
  });
  const before = xs.map((x) => {
    return mean(x.prior);
  });
  const timed = xs.map((x) => {
    return mean(x.reported);
  });
  const improved = xs.filter((x) => {
    return mean(x.current) > mean(x.prior);
  }).length;
  const worse = xs.filter((x) => {
    return mean(x.current) < mean(x.prior);
  }).length;
  const unchanged = xs.filter((x) => {
    return x.same;
  }).length;
  let total = 0;
  for (const x of xs) {
    total = total + x.cost;
  }
  return [name, String(xs.length), String(unchanged), String(improved), String(worse), String((xs.length - improved | 0) - worse | 0), String(mean(before)), String(mean(after)), String(mean(timed)), String(mean(after) - mean(before)), String(total)].join("	");
}
function breakdown(xs) {
  const t = [summary([], "")];
  for (const a of ["A", "B"]) {
    const slice = xs.filter((x) => {
      return x.arm === a;
    });
    t.push(summary(slice, a));
    const edited = slice.filter((x) => {
      return !x.same;
    });
    if (edited.length > 0) {
      t.push(summary(edited, a + "-changed"));
    }
    for (const w of [1, 2, 3, 4, 5]) {
      const part = slice.filter((x) => {
        return x.k === w;
      });
      if (part.length > 0) {
        t.push(summary(part, a + "-at-" + String(1 + Math.imul(w, 15) | 0)));
      }
    }
    for (const x of slice) {
      t.push(summary([x], String(x.i) + a + String(x.k)));
    }
  }
  return t;
}
export {
  Revision,
  breakdown,
  summary
};
