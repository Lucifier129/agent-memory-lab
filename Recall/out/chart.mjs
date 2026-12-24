// out/costs.ts
var Row = Object.assign(function Row2(fields) {
  return { ...fields, __typename: "Row" };
}, { __tag: "Row" });
function sum(xs, k) {
  let n = 0;
  for (const x of xs) {
    if (k === "n") {
      n = n + x.n;
    }
    if (k === "correct") {
      n = n + x.correct;
    }
    if (k === "full") {
      n = n + x.full;
    }
    if (k === "changed") {
      n = n + x.changed;
    }
    if (k === "stale") {
      n = n + x.stale;
    }
    if (k === "badChange") {
      n = n + x.badChange;
    }
    if (k === "pairs") {
      n = n + x.pairs;
    }
    if (k === "same") {
      n = n + x.same;
    }
    if (k === "calls") {
      n = n + x.calls;
    }
    if (k === "failed") {
      n = n + x.failed;
    }
    if (k === "input") {
      n = n + x.input;
    }
    if (k === "cached") {
      n = n + x.cached;
    }
    if (k === "uncached") {
      n = n + x.uncached;
    }
    if (k === "out") {
      n = n + x.out;
    }
    if (k === "thinking") {
      n = n + x.thinking;
    }
    if (k === "ms") {
      n = n + x.ms;
    }
  }
  return n;
}

// out/chart.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function value(rows, a, k, mode, n) {
  const part = rows.filter((r) => {
    if (mode === "extra" || mode === "repeat") {
      return r.arm === a && r.stage === mode;
    }
    if (r.stage === "confirm") {
      return r.arm === a && (mode !== "unique" || r.i !== 25);
    }
    if (r.stage === "pilot") {
      return mode === "pilot" && r.arm === a;
    }
    if (r.stage !== "build" || mode === "cold" || mode === "v2" || mode === "v3") {
      return false;
    }
    if (a === "F") {
      return mode !== "free" && r.id === "M1";
    }
    return r.arm === a;
  });
  if (mode === "v2" || mode === "v3") {
    const version = Number(mode.slice(1));
    const cost = a === "F" ? 0 : sum(rows.filter((x) => {
      return x.id === a + String(version);
    }), k);
    return cost + sum(part.filter((x) => {
      return x.v === version;
    }).slice(0, n), k);
  }
  return sum(part.filter((x) => {
    return x.stage === "build" || x.stage === "pilot";
  }), k) + sum(part.filter((x) => {
    return x.i > 6;
  }).slice(0, n), k);
}
function pct(a, b) {
  if (b === 0) {
    return "\u2014";
  } else {
    return (a > b ? "\u591A " : "\u5C11 ") + String(Math.round(Math.abs(a - b) * 1e3 / b) / 10) + "%";
  }
}
function points(rows) {
  const out = ["mode	metric	batch	retained	text	frozen"];
  for (const mode of ["main", "unique", "pilot", "free", "cold", "v2", "v3", "repeat", "extra"]) {
    const count = mode === "unique" ? 11 : mode === "repeat" ? 4 : mode === "extra" || mode === "v2" || mode === "v3" ? 6 : 12;
    const names = mode === "extra" ? ["E", "D", "P"] : ["M", "T", "F"];
    for (const k of ["out", "input", "uncached", "calls", "ms"]) {
      let i = 0;
      while (i <= count) {
        const n = i;
        const vals = names.map((a) => {
          return String(value(rows, a, k, mode, n));
        });
        out.push([mode, k, String(n), vals.join("	")].join("	"));
        i = i + 1 | 0;
      }
    }
  }
  return out;
}
function display(raw, mode, metric, batch) {
  const lines = raw.filter((s) => {
    return s.startsWith(mode + "	" + metric + "	");
  });
  const max = lines.length - 1 | 0;
  const last = __ladeAt(lines, max).split("	");
  const count = Math.min(batch, max);
  const h = Math.max(1, Math.max(Number(__ladeAt(last, 3)), Math.max(Number(__ladeAt(last, 4)), Number(__ladeAt(last, 5)))));
  const w = 620 / max | 0;
  const labels = mode === "extra" ? ["\u4E13\u95E8\u7EF4\u62A4", "\u4FDD\u7559\u9996\u4EFD\u6587\u672C\u7EC4\u811A\u672C", "\u4FDD\u7559\u9996\u4EFD\u65E7\u7248\u4FEE\u590D"] : ["\u4E13\u95E8\u7EF4\u62A4", "\u5F3A\u6587\u672C", "\u65E7\u7248\u9010\u6279\u4FEE\u590D"];
  const colors = ["#006858", "#b4502e", "#646095"];
  const scale = __ladeAt(lines, count).split("	");
  const info = [];
  const graph = [];
  for (const j of [0, 1, 2, 3, 4]) {
    const y = 244 - Math.imul(53, j) | 0;
    graph.push("<path d='M62 " + String(y) + "h620' stroke='#deded8'/><text x='54' y='" + String(y + 4 | 0) + "' text-anchor='end'>" + String(Math.round(h * j / 4)) + "</text>");
  }
  let z = 0;
  while (z <= max) {
    if (z === count) {
      graph.push("<path d='M" + String(62 + Math.imul(w, z) | 0) + " 18v230' stroke='#292d31' stroke-dasharray='3 5'/>");
    }
    graph.push("<text x='" + String(62 + Math.imul(w, z) | 0) + "' y='268' text-anchor='middle'>" + String(z) + "</text>");
    z = z + 1 | 0;
  }
  for (const j of [1, 2, 0]) {
    const c = __ladeAt(colors, j);
    const values = lines.map((s) => {
      return Number(__ladeAt(s.split("	"), 3 + j | 0));
    });
    const dots = [];
    const xy = [];
    let i = 0;
    for (const v of values) {
      const x = String(62 + Math.imul(i, w) | 0);
      const y = String(244 - 212 * v / h);
      xy.push(x + "," + y);
      dots.push("<circle cx='" + x + "' cy='" + y + "' r='" + (i === count ? "5.8" : "2.8") + "' fill='" + c + "' stroke='white'/>");
      i = i + 1 | 0;
    }
    graph.push("<polyline points='" + xy.join(" ") + "' stroke='" + c + "' fill='none' stroke-width='2.8'/>" + dots.join(""));
    const note = j === 0 ? "\u622A\u81F3\u7B2C " + String(count) + " \u6279" : "\u4E13\u95E8\u7EF4\u62A4\u6BD4\u8BE5\u7EC4" + pct(Number(__ladeAt(scale, 3)), __ladeAt(values, count));
    info.push("<article style='color:" + c + "'>" + __ladeAt(labels, j) + "<strong>" + String(__ladeAt(values, count)) + "</strong><small>" + note + "</small></article>");
  }
  return "<section>" + __ladeAt(info, 2) + __ladeAt(info, 0) + __ladeAt(info, 1) + "</section><svg viewBox='0 0 710 284' aria-label='\u7D2F\u8BA1\u6D88\u8017\u968F\u4EFB\u52A1\u6279\u6B21\u53D8\u5316'>" + graph.join("") + "</svg>";
}
export {
  display,
  points
};
