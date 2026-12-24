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

// out/suffix.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function row(xs, ids, name) {
  const values = [];
  const stale = [];
  const live = [];
  let up = 0;
  let down = 0;
  let used = 0;
  for (const i of ids) {
    const t = xs.filter((x) => {
      return x.i === i;
    });
    const start = __ladeAt(t.filter((x) => {
      return x.label === "rule";
    }), 0).k * 15;
    const a = t.filter((x) => {
      return x.label === "rule";
    });
    const b = t.filter((x) => {
      return x.label === "repeat";
    });
    const c = t.filter((x) => {
      return x.label === "B";
    });
    if (a.length !== 90 || b.length !== 90 || c.length !== 90) {
      throw Error("Incomplete pair");
    }
    let gain = 0;
    for (const r of a) {
      const j = r.scan - 1;
      if (j < start) {
        if (r.reward !== __ladeAt(b, j).reward || r.reward !== __ladeAt(c, j).reward) {
          throw Error("History mismatch");
        }
      } else {
        gain = gain + r.reward - __ladeAt(b, j).reward;
        values.push(r.reward);
        stale.push(__ladeAt(b, j).reward);
        live.push(__ladeAt(c, j).reward);
      }
    }
    if (start < 90) {
      used = used + 1 | 0;
    }
    if (gain > 1e-6) {
      up = up + 1 | 0;
    }
    if (gain < -1e-6) {
      down = down + 1 | 0;
    }
  }
  return [name, String(values.length), String(mean(stale)), String(mean(values)), String(mean(live)), String(mean(values) - mean(stale)), String(mean(live) - mean(values)), String(up), String(down), String((used - up | 0) - down | 0)].join("	");
}
function suffix(xs) {
  const ids = [5, 6, 7, 8, 9];
  const out = ["order	postCutScans	repeat	runProgram	refresh	runMinusRepeat	refreshMinusRun	wins	losses	ties", row(xs, ids, "pooled")];
  for (const i of ids) {
    out.push(row(xs, [i], String(i)));
  }
  return out;
}
export {
  suffix
};
