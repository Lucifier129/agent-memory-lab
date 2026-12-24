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

// out/plot.ts
function sum(values) {
  let n = 0;
  for (const x of values) {
    n = n + x;
  }
  return n;
}
function pct(x) {
  return String(Math.round(x * 1e4) / 100) + "%";
}
function change(x) {
  return (x > 0 ? "+" : "") + String(Math.round(x * 1e4) / 100);
}
function title(a) {
  if (a === "A") {
    return "RLM";
  }
  if (a === "B") {
    return "\u6301\u4E45\u4EE3\u7801";
  }
  if (a === "rule") {
    return "\u7A33\u5B9A\u540E\u505C\u66F4";
  }
  if (a === "repeat") {
    return "\u7A33\u5B9A\u540E\u91CD\u590D\u7B54\u6848";
  }
  if (a === "A_evidence") {
    return "RLM + \u8BC1\u636E\u68C0\u67E5";
  }
  if (a === "B_evidence") {
    return "\u6301\u4E45\u4EE3\u7801 + \u8BC1\u636E\u68C0\u67E5";
  }
  return a;
}
function show(v, mode) {
  if (mode === 1) {
    return v.inner;
  }
  return v.score;
}
function name(a, mode) {
  if (mode === 2) {
    return a + "_noDeadline";
  } else {
    return a;
  }
}
function curve(ys, a, mode, idx) {
  let pts = [];
  let dots = [];
  const h = title(a);
  const all = ys.filter((x) => {
    return x.label === name(a, mode);
  });
  for (const k of [0, 1, 2, 3, 4, 5]) {
    const z = all.filter((x2) => {
      return x2.scan > Math.imul(k, 15) && x2.scan <= Math.imul(k + 1 | 0, 15) && (mode !== 1 || x2.scan % 15 !== 1);
    });
    const q = mean(z.map((x2) => {
      return x2.reward;
    }));
    const x = String(65 + Math.imul(k, 118) | 0);
    const y = String(217 - q * 194);
    pts.push(x + "," + y);
    dots.push("<circle cx='" + x + "' cy='" + y + "' r='5'><title>" + h + " \xB7 " + String(Math.imul(15, k) + 1 | 0) + "\u2013" + String(Math.imul(15, k) + 15 | 0) + " \xB7 " + pct(q) + "</title></circle>");
  }
  return "<g class='c" + String(idx) + "'><polyline points='" + pts.join(" ") + "'/>" + dots.join("") + "</g>";
}
function chart(ys, mode) {
  let s = "<svg viewBox='0 0 690 253' aria-label='\u6309\u7A97\u53E3\u7684\u5206\u6570'>";
  for (const n of [0, 25, 50, 75, 100]) {
    const y = String(217 - 1.94 * n);
    s = s + "<path class='grid' d='M52," + y + "h618'/><text x='43' text-anchor='end' y='" + y + "' dy='4'>" + String(n) + "%</text>";
  }
  for (const k of [0, 1, 2, 3, 4, 5]) {
    s = s + "<text x='" + String(65 + Math.imul(118, k) | 0) + "' y='240' text-anchor='middle'>" + String(Math.imul(15, k) + 1 | 0) + "\u2013" + String(Math.imul(15, k) + 15 | 0) + "</text>";
  }
  return s + curve(ys, "A", mode, 0) + curve(ys, "B", mode, 1) + curve(ys, "rule", mode, 2) + "</svg>";
}
function section(data, ys, i, mode) {
  const xs = data.filter((x) => {
    return i < 0 || x.i === i;
  });
  const reference = xs.filter((x) => {
    return x.label === name("B", mode);
  });
  const baseline = mean(reference.map((x) => {
    return show(x, mode);
  }));
  const budget = sum(reference.map((x) => {
    return x.output;
  }));
  let body = "";
  const labels = mode === 2 ? ["A", "B", "rule"] : ["A", "B", "rule", "repeat", "A_evidence", "B_evidence"];
  for (const a of labels) {
    const group = xs.filter((x) => {
      return x.label === name(a, mode);
    });
    const score = mean(group.map((x) => {
      return show(x, mode);
    }));
    const out = sum(group.map((x) => {
      return x.output;
    }));
    const calls = sum(group.map((x) => {
      return x.calls;
    }));
    const saved = 1 - out / budget;
    const cls = a === "rule" ? "highlight" : "";
    body = body + "<tr class='" + cls + "'><td>" + title(a) + "</td><td>" + pct(score) + "</td><td>" + change(score - baseline) + "</td><td>" + String(out) + "</td><td>" + pct(saved) + "</td><td>" + String(calls) + "</td></tr>";
  }
  const stops = xs.filter((x) => {
    return x.label === "rule";
  }).map((x) => {
    return String(15 * x.k);
  });
  return "<section id='s" + String(i) + "m" + String(mode) + "' hidden>" + chart(ys.filter((x) => {
    return i < 0 || i === x.i;
  }), mode) + "<p>\u505C\u6B62\u8C03\u7528\u6A21\u578B\u65F6\u5DF2\u5904\u7406\u7684\u626B\u63CF\u6570\u3000<b>" + stops.join(" \xB7 ") + "</b></p><div class='wrap'><table><thead><tr><th>\u7B56\u7565</th><th>\u5E73\u5747 IoU</th><th>\u0394 \u767E\u5206\u70B9</th><th>\u8F93\u51FA token</th><th>\u8282\u7701</th><th>\u6A21\u578B\u8C03\u7528</th></tr></thead><tbody>" + body + "</tbody></table></div></section>";
}
export {
  section
};
