// out/cost.ts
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

// out/view.ts
function pc(x) {
  return String(Math.round(x * 1e4) / 100) + "%";
}
function move(x) {
  if (x > 0) {
    return "+" + String(Math.round(x * 1e4) / 100);
  } else {
    return String(Math.round(x * 1e4) / 100);
  }
}
function bars(a, b, span, labelA, labelB) {
  return "<div class='bar'><span style='width:" + pc(a / span) + "'></span><b>" + labelA + "</b></div><div class='bar alt'><span style='width:" + pc(b / span) + "'></span><b>" + labelB + "</b></div>";
}
function row(xs, cs, lo, hi, id, drop) {
  const t = xs.filter((x) => {
    return x.scan >= lo && x.scan <= hi && (id < 0 || x.i === id) && (!drop || x.scan % 15 !== 1);
  });
  const a = mean(t.filter((x) => {
    return x.a === "A";
  }).map((x) => {
    return x.reward;
  }));
  const b = mean(t.filter((x) => {
    return x.a === "B";
  }).map((x) => {
    return x.reward;
  }));
  const u = cs.filter((x) => {
    return (id < 0 || x.i === id) && x.k * 15 + 1 >= lo && x.k * 15 + 1 <= hi;
  });
  const ca = u.filter((x) => {
    return x.a !== "B";
  });
  const cb = u.filter((x) => {
    return x.a !== "A";
  });
  const oa = count(ca, "output");
  const ob = count(cb, "output");
  const span = Math.max(oa, ob);
  const m = hi - lo > 14 ? "<strong>\u5168\u7A0B</strong>" : String(lo) + "\u2013" + String(hi);
  const cost = oa === 0 ? "\u2014" : pc(1 - ob / oa);
  return "<tr><td>" + m + "</td><td>" + bars(a, b, 1, pc(a), pc(b)) + "</td><td>" + move(b - a) + "</td><td>" + bars(oa, ob, span, String(oa), String(ob)) + "</td><td>" + cost + "</td><td>" + String(count(cb, "same")) + "</td></tr>";
}
function panel(xs, cs, id, drop) {
  let html = "<table><thead><tr><th>\u626B\u63CF</th><th>\u53EF\u7528\u9891\u8C31 IoU</th><th>\u0394 \u767E\u5206\u70B9</th><th>\u8F93\u51FA token</th><th>\u8282\u7701</th><th>\u539F\u6837\u6CBF\u7528</th></tr></thead><tbody>";
  let i = 1;
  while (i <= 90) {
    html = html + row(xs, cs, i, i + 14 | 0, id, drop);
    i = i + 15 | 0;
  }
  return html + "</tbody><tfoot>" + row(xs, cs, 1, 90, id, drop) + "</tfoot></table>";
}
function legend(id) {
  if (id < 0) {
    return "\u5168\u90E8\u987A\u5E8F";
  } else {
    return "\u987A\u5E8F " + String(id);
  }
}
export {
  legend,
  panel
};
