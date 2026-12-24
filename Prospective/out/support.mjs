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

// out/support.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function witness(e, peaks) {
  for (const f of peaks) {
    if (Math.abs(e.center_freq - f) <= e.bandwidth / 2) {
      return true;
    }
  }
  return false;
}
function restrict(es, prefix) {
  const peaks = prefix.map((s) => {
    return Number(__ladeAt(s.split("	"), 1));
  });
  return es.filter((e) => {
    return witness(e, peaks);
  });
}
var MatchPair = Object.assign(function MatchPair2(fields) {
  return { ...fields, __typename: "MatchPair" };
}, { __tag: "MatchPair" });
function portion(xs, a, name) {
  const s = xs.filter((x2) => {
    return x2.a === a;
  });
  const x = mean(s.map((r) => {
    return r.base;
  }));
  const y = mean(s.map((r) => {
    return r.ablation;
  }));
  return [a, name, String(s.length), String(x), String(y), String(y - x), String(s.filter((r) => {
    return r.removed > 0;
  }).length), String(s.filter((r) => {
    return r.ablation > r.base;
  }).length), String(s.filter((r) => {
    return r.ablation < r.base;
  }).length)].join("	");
}
function contrast(xs) {
  const z = ["arm	scope	n	asReported	observedOnly	delta	changed	better	worse"];
  for (const a of ["A", "B"]) {
    z.push(portion(xs, a, "all"));
    for (const k of [1, 2, 3, 4, 5, 6]) {
      z.push(portion(xs.filter((r) => {
        return r.t > Math.imul(15, k - 1 | 0) && r.t <= Math.imul(k, 15);
      }), a, "window_" + String(k)));
    }
    for (const i of [0, 1, 2, 3, 4]) {
      z.push(portion(xs.filter((r) => {
        return r.i === i && r.t > 75;
      }), a, "last_order_" + String(i)));
    }
  }
  return z;
}
export {
  MatchPair,
  contrast,
  restrict
};
