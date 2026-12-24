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

// out/controller.ts
function __ladeArrayIndex2(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt2(xs, index) {
  return __ladeArrayIndex2(index) ? xs[index] : void 0;
}
var ObservedScan = Object.assign(function ObservedScan2(fields) {
  return { ...fields, __typename: "ObservedScan" };
}, { __tag: "ObservedScan" });
var HaltOption = Object.assign(function HaltOption2(fields) {
  return { ...fields, __typename: "HaltOption" };
}, { __tag: "HaltOption" });
function space() {
  let xs = [];
  for (const k of [3, 4, 5]) {
    xs.push({ __typename: "HaltOption", family: "fixed", n: k });
  }
  for (const f of ["stable", "supported"]) {
    for (const k of [5, 10, 14]) {
      xs.push({ __typename: "HaltOption", family: f, n: k });
    }
  }
  return xs;
}
function name(c) {
  return c.family + String(c.n);
}
function near(a, b) {
  const scale = Math.min(a.bandwidth, b.bandwidth);
  return scale > 0 && Math.abs(a.center_freq - b.center_freq) + 0.5 * Math.abs(a.bandwidth - b.bandwidth) <= 0.05 * scale;
}
function matches(xs, ys) {
  for (const x of xs) {
    if (ys.filter((y) => {
      return near(x, y);
    }).length === 0) {
      return false;
    }
  }
  return true;
}
function agrees(xs, ys) {
  return xs.length === ys.length && xs.length > 0 && matches(xs, ys) && matches(ys, xs);
}
function covered(es, xs) {
  if (restrict(es, xs).length !== es.length) {
    return false;
  }
  for (const s of xs) {
    const f = Number(__ladeAt2(s.split("	"), 1));
    if (es.filter((e) => {
      return Math.abs(e.center_freq - f) <= 0.5 * e.bandwidth;
    }).length === 0) {
      let last = "";
      let n = 0;
      for (const p of xs) {
        const row = p.split("	");
        if (__ladeAt2(row, 0) !== last && Math.abs(Number(__ladeAt2(row, 1)) - f) <= 1) {
          last = __ladeAt2(row, 0);
          n = n + 1 | 0;
          if (n >= 3) {
            return false;
          }
        }
      }
    }
  }
  return true;
}
function terminate(c, paid, rs, prefix) {
  if (paid < 2) {
    return false;
  }
  if (c.family === "fixed") {
    return paid >= c.n;
  }
  if (rs.length !== 15) {
    return false;
  }
  const current = __ladeAt2(rs, 14).transmitters;
  let h = 15 - c.n;
  while (h < 14) {
    if (!agrees(current, __ladeAt2(rs, h).transmitters)) {
      return false;
    }
    h = h + 1;
  }
  if (c.family === "supported") {
    return covered(current, prefix);
  } else {
    return true;
  }
}
var Rollout = Object.assign(function Rollout2(fields) {
  return { ...fields, __typename: "Rollout" };
}, { __tag: "Rollout" });
function utility(rs) {
  return mean(rs.map((r) => {
    return r.score - 0.08 * r.cost / r.ref;
  }));
}
function ucb(rs, visits) {
  if (rs.length === 0) {
    return 100;
  } else {
    return utility(rs) + 0.1 * Math.sqrt(Math.log(Math.max(1, visits)) / rs.length);
  }
}
function next(rs) {
  const xs = space();
  if (rs.length < 18) {
    return __ladeAt2(xs, rs.length % 9 | 0);
  }
  let best = -10 | 0;
  let chosen = __ladeAt2(xs, 0);
  for (const f of ["fixed", "stable", "supported"]) {
    const parent = rs.filter((r) => {
      return r.family === f;
    });
    const v = ucb(parent, rs.length);
    if (parent.length < 15 && v > best) {
      best = v;
      let hi = -10 | 0;
      for (const c of xs) {
        if (c.family === f) {
          const s = parent.filter((r) => {
            return r.n === c.n;
          });
          const u = ucb(s, parent.length);
          if (s.length < 5 && u > hi) {
            hi = u;
            chosen = c;
          }
        }
      }
    }
  }
  return chosen;
}
function passes(s) {
  const g = mean(s.map((r) => {
    return r.score - r.base;
  }));
  const cheaper = s.filter((r) => {
    return r.cost < r.ref;
  }).length;
  return s.length === 5 && cheaper >= 4 && g >= -0.01 && mean(s.map((r) => {
    return r.cost;
  })) <= 0.8 * mean(s.map((r) => {
    return r.ref;
  }));
}
function rank(rs) {
  const t = ["candidate	n	score	change	saving	utility	passes	paidWindows"];
  let best = -100;
  let winner = "";
  for (const c of space()) {
    const s = rs.filter((r) => {
      return r.family === c.family && r.n === c.n;
    });
    const gate = passes(s);
    const gain = mean(s.map((r) => {
      return r.score - r.base;
    }));
    const v = utility(s);
    const merit = gate ? v + 10 : v;
    const saving = 1 - mean(s.map((r) => {
      return r.cost;
    })) / mean(s.map((r) => {
      return r.ref;
    }));
    t.push([name(c), String(s.length), String(mean(s.map((r) => {
      return r.score;
    }))), String(gain), String(saving), String(v), String(gate), s.map((r) => {
      return String(r.k);
    }).join(",")].join("	"));
    if (s.length === 5 && merit > best) {
      best = merit;
      winner = name(c);
    }
  }
  t.push(winner);
  return t;
}
export {
  HaltOption,
  ObservedScan,
  Rollout,
  name,
  next,
  passes,
  rank,
  space,
  terminate
};
