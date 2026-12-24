// out/cost.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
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
function money(xs, label) {
  const fields = ["input", "uncached", "output", "subout", "late", "same", "errors", "fixed", "calls", "ms"];
  if (label === "") {
    return "group	decisions	" + fields.join("	");
  } else {
    return [label, String(xs.length), fields.map((k) => {
      return String(count(xs, k));
    }).join("	")].join("	");
  }
}
function included(xs, a, i, k) {
  return xs.filter((x) => {
    return (x.a === a || x.a === "S") && (i < 0 || x.i === i) && x.k < k;
  });
}
function decision(a, b, oa, ob) {
  let quality = 0;
  let cheap = 0;
  let totalA = 0;
  let totalB = 0;
  let i = 0;
  while (i < a.length) {
    if (__ladeAt(b, i) > __ladeAt(a, i)) {
      quality = quality + 1 | 0;
    }
    if (__ladeAt(ob, i) < __ladeAt(oa, i)) {
      cheap = cheap + 1 | 0;
    }
    totalA = totalA + __ladeAt(oa, i);
    totalB = totalB + __ladeAt(ob, i);
    i = i + 1 | 0;
  }
  const d = mean(b) - mean(a);
  const q = d >= 0.03 && totalB <= 1.05 * totalA && quality >= 4;
  const c = d >= -0.01 && totalB <= 0.8 * totalA && cheap >= 4;
  return ["scoreA", "scoreB", "delta", "outputA", "outputB", "saved", "scoreWins", "outputWins", "qualityPass", "costPass"].join("	") + "\n" + [String(mean(a)), String(mean(b)), String(d), String(totalA), String(totalB), String(1 - totalB / totalA), String(quality), String(cheap), String(q), String(c)].join("	");
}
export {
  Use,
  count,
  decision,
  included,
  mean,
  money
};
