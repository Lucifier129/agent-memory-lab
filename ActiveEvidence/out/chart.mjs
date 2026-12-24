// out/chart.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function rect(x, y, w, h, c) {
  return "<rect x='" + String(x) + "' y='" + String(y) + "' width='" + String(w) + "' height='" + String(h) + "' rx='4' fill='" + c + "'/>";
}
function label(x, y, t, size, c, b) {
  return "<text x='" + String(x) + "' y='" + String(y) + "' font-size='" + String(size) + "' fill='" + c + "' font-weight='" + String(b) + "'>" + t + "</text>";
}
function metric(data, group, arm, col) {
  return Number(__ladeAt(__ladeAt(data.filter((r) => {
    return __ladeAt(r, 0) === group && __ladeAt(r, 1) === arm;
  }), 0), col));
}
function chart(t, s) {
  const ink = "#182f43";
  const muted = "#50657a";
  const teal = "#007566";
  const blue = "#546e92";
  const out = ["<svg xmlns='http://www.w3.org/2000/svg' width='1060' height='1060' viewBox='0 0 1060 1060' font-family='Helvetica Neue, PingFang SC, sans-serif'>", rect(0, 0, 1060, 1060, "#f3f6f8"), label(50, 52, "\u897F\u6E38\u8BB0   /   AGENT MEMORY     03", 19, teal, 700), label(48, 107, "\u4E00\u6B21\u539F\u6587\u67E5\u8BC1\uFF0C\u5982\u4F55\u652F\u6301\u4E24\u8F6E\u65B0\u63A8\u65AD", 38, ink, 700), label(50, 147, "\u7B2C 27\u201328 \u56DE    \xB7    1 \u8868\u793A\u539F\u6587\u5757\u542B\u6709\u201C\u884C\u8005\u9053\uFF1A\u300C\u201D\u8FD9\u4E00\u5B57\u4E32\uFF0C0 \u8868\u793A\u6CA1\u6709\u3002", 19, muted, 400), rect(36, 178, 988, 315, "#ffffff"), label(65, 224, "\u8DE8\u9898\u590D\u7528\u7684\u6700\u5C0F\u4F9D\u636E", 25, ink, 700)];
  let j = 0;
  for (const code of ["B024", "B030", "B034"]) {
    const x = 66 + Math.imul(330, j) | 0;
    const k = j;
    const row = __ladeAt(s.filter((r) => {
      return __ladeAt(r, 0) === __ladeAt(["q11-6", "w13", "w15"], k) && __ladeAt(r, 3) === code;
    }), 0);
    out.push(rect(x, 246, 258, 118, j === 0 ? "#e7edf5" : "#e2f3ee"));
    out.push(label(x + 19 | 0, 283, __ladeAt(["\u7B2C\u4E00\u8F6E   \u7FFB\u5F00\u539F\u6587", "\u7B2C\u4E8C\u8F6E   \u7ED3\u5408\u533A\u95F4\u8BA1\u6570", "\u7B2C\u4E09\u8F6E   \u7ED3\u5408\u533A\u95F4\u8BA1\u6570"], j), 18, muted, 500));
    out.push(label(x + 19 | 0, 337, code + "  =  " + __ladeAt(row, 4), 35, j === 0 ? blue : teal, 700));
    if (j < 2) {
      out.push(label(x + 274 | 0, 319, "\u2192", 35, ink, 500));
    }
    j = j + 1 | 0;
  }
  out.push(label(66, 406, "\u7B2C\u4E8C\u8F6E\u6709 B024 + B025 + B030 = 1\uFF0C\u7B2C\u4E09\u8F6E\u6709 B030 + B034 = 1\u3002", 21, ink, 600));
  out.push(label(66, 451, "\u64A4\u56DE B024 \u5E76\u91CD\u65B0\u63A8\u65AD\uFF0CB030 \u548C B034 \u90FD\u56DE\u5230\u672A\u77E5\u3002\u4E24\u4E2A\u63A8\u65AD\u5747\u53EF\u7528\u5E95\u672C\u72EC\u7ACB\u6838\u5B9E\u3002", 19, muted, 400));
  out.push(rect(36, 511, 988, 392, "#ffffff"));
  out.push(label(65, 559, "\u65B0\u8BFB\u539F\u6587\u5757\u6570    /    \u4E24\u7EC4\u7AE0\u8282\u5408\u8BA1", 25, ink, 700));
  out.push(rect(616, 542, 20, 17, blue));
  out.push(label(645, 558, "\u4E0D\u5E26\u5386\u53F2", 18, muted, 500));
  out.push(rect(778, 542, 20, 17, teal));
  out.push(label(807, 558, "\u643A\u5E26\u67E5\u8BC1\u7ED3\u679C", 18, muted, 500));
  j = 0;
  for (const group of ["wave1", "wave2", "wave3", "transfer"]) {
    const a = metric(t, group, "6", 3);
    const b = metric(t, group, "W", 3);
    const y = 597 + Math.imul(73, j) | 0;
    out.push(label(67, y + 28 | 0, __ladeAt(["\u7B2C\u4E00\u8F6E   \u884C\u8005", "\u7B2C\u4E8C\u8F6E   \u884C\u8005", "\u7B2C\u4E09\u8F6E   \u884C\u8005", "\u6539\u67E5\u516B\u6212"], j), 20, ink, 600));
    out.push(rect(255, y, a * 45, 17, blue));
    out.push(label(269 + a * 45, y + 16 | 0, String(a), 18, ink, 600));
    out.push(rect(255, y + 24 | 0, b * 45, 17, teal));
    out.push(label(269 + b * 45, y + 40 | 0, String(b), 18, teal, 600));
    j = j + 1 | 0;
  }
  out.push(label(48, 945, "\u7B2C\u4E00\u8F6E\u5171\u7528\u540C\u4E00\u6279\u4F1A\u8BDD\u3002\u540E\u4E09\u8F6E\u7528\u72EC\u7ACB Agent \u6BD4\u8F83\u3002\u8BA1\u6570\u662F\u65B0\u589E\u67E5\u8BC1\u6B21\u6570\uFF0C\u4E0D\u542B\u6784\u5EFA\u5386\u53F2\u7684 Token\u3002", 18, muted, 400));
  out.push(label(48, 995, "\u590D\u7528\u7EC4\u5168\u7A0B\u65B0\u8BFB 21 \u5757\uFF0C\u5BF9\u7167\u7EC4 49 \u5757\u3002\u4E24\u7EC4\u5747\u5B8C\u6574\u6062\u590D 8 \u5F20\u8868\u3002", 23, ink, 600));
  out.push("</svg>");
  return out.join("\n");
}
export {
  chart
};
