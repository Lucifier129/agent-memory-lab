(() => {
  // out/chart.mjs
  var Row = Object.assign(function Row2(fields) {
    return { ...fields, __typename: "Row" };
  }, { __tag: "Row" });
  function __ladeArrayIndex(index) {
    return index >= 0 && index < 4294967295 && Number.isInteger(index);
  }
  function __ladeAt(xs, index) {
    return __ladeArrayIndex(index) ? xs[index] : void 0;
  }
  function pct(a, b) {
    if (b === 0) {
      return "\u2014";
    } else {
      return (a > b ? "\u591A " : "\u5C11 ") + String(Math.round(Math.abs(a - b) * 1e3 / b) / 10) + "%";
    }
  }
  function display(raw, mode2, metric, batch) {
    const lines2 = raw.filter((s) => {
      return s.startsWith(mode2 + "	" + metric + "	");
    });
    const max = lines2.length - 1 | 0;
    const last = __ladeAt(lines2, max).split("	");
    const count = Math.min(batch, max);
    const h = Math.max(1, Math.max(Number(__ladeAt(last, 3)), Math.max(Number(__ladeAt(last, 4)), Number(__ladeAt(last, 5)))));
    const w = 620 / max | 0;
    const labels = mode2 === "extra" ? ["\u4E13\u95E8\u7EF4\u62A4", "\u4FDD\u7559\u9996\u4EFD\u6587\u672C\u7EC4\u811A\u672C", "\u4FDD\u7559\u9996\u4EFD\u65E7\u7248\u4FEE\u590D"] : ["\u4E13\u95E8\u7EF4\u62A4", "\u5F3A\u6587\u672C", "\u65E7\u7248\u9010\u6279\u4FEE\u590D"];
    const colors = ["#006858", "#b4502e", "#646095"];
    const scale = __ladeAt(lines2, count).split("	");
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
      const values = lines2.map((s) => {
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

  // app/curve.js
  var el = (s) => document.getElementById(s);
  var lines = el("data").textContent.trim().split("\n");
  var mode = el("mode");
  var k = el("k");
  var n = el("n");
  function update() {
    el("chart").innerHTML = display(lines, mode.value, k.value, +n.value);
    el("note").textContent = mode.selectedOptions[0].dataset.note;
  }
  function reset() {
    n.max = lines.filter((l) => l.startsWith(mode.value + "	" + k.value + "	")).length - 1;
    n.value = n.max;
    update();
  }
  mode.onchange = reset;
  k.onchange = update;
  n.oninput = update;
  reset();
})();
