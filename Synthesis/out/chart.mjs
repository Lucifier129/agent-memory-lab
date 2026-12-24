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
function render(s, p) {
  const ink = "#163042";
  const muted = "#546b7e";
  const teal = "#007566";
  const blue = "#43659c";
  const out = ["<svg xmlns='http://www.w3.org/2000/svg' width='1024' height='1024' viewBox='0 0 1024 1024' font-family='Helvetica Neue, PingFang SC, sans-serif'>", rect(0, 0, 1024, 1024, "#f3f6f8"), label(45, 52, "\u897F\u6E38\u8BB0   /   AGENT MEMORY      02", 19, teal, 700), label(44, 107, "\u53EA\u6709\u64CD\u4F5C\u987A\u5E8F\u4E22\u5931\u65F6\uFF0CAgent \u624D\u4E3B\u52A8\u641C\u7D22", 39, ink, 700), label(46, 151, "\u76F8\u540C\u7684 6 \u6279\u4EFB\u52A1\uFF0C\u6BCF\u6279\u6838\u5BF9 5 \u4E2A\u5B8C\u6574\u7ED3\u679C\u96C6\u3002\u6761\u5F62\u8868\u793A\u4F5C\u7B54\u8F93\u51FA token\uFF0C\u77ED\u8005\u66F4\u7701\u3002", 20, muted, 400)];
  let y = 184;
  for (const phase of ["given", "hidden"]) {
    const first = phase === "given";
    const title = first ? "01    \u7ED9\u51FA\u5168\u90E8\u6B65\u9AA4" : "02    \u53EA\u7ED9\u64CD\u4F5C\u6E05\u5355\u548C 3 \u7EC4\u793A\u4F8B";
    out.push(rect(32, y, 960, 261, "white"));
    out.push(label(58, y + 44 | 0, title, 24, ink, 700));
    out.push(label(60, y + 84 | 0, "\u7B56\u7565", 17, muted, 500));
    out.push(label(266, y + 84 | 0, "\u8F93\u51FA token", 17, muted, 500));
    out.push(label(767, y + 84 | 0, "\u8C03\u7528\u641C\u7D22", 17, muted, 500));
    out.push(label(881, y + 84 | 0, "\u7B54\u5BF9\u884C", 17, muted, 500));
    let k = 0;
    for (const a of first ? ["M", "T", "D"] : ["T", "D", "P"]) {
      const row = __ladeAt(s.filter((r) => {
        return __ladeAt(r, 0) === phase && __ladeAt(r, 1) === a;
      }), 0);
      const line = (y + 128 | 0) + Math.imul(48, k) | 0;
      const name = a === "M" ? "\u6587\u5B57\u8BF4\u660E" : a === "T" ? "\u666E\u901A\u7B7E\u540D" : a === "D" ? "\u4F9D\u8D56\u7C7B\u578B\u641C\u7D22" : "Agent \u5199\u7684\u641C\u7D22";
      const c = a === "D" ? blue : a === "P" ? teal : "#64788b";
      out.push(label(60, line, name, 20, ink, 600));
      out.push(rect(266, line - 20 | 0, 360 * Number(__ladeAt(row, 12)) / Math.max(2200, Number(__ladeAt(__ladeAt(s.filter((r) => {
        return __ladeAt(r, 0) === "hidden" && __ladeAt(r, 1) === "T";
      }), 0), 12))), 24, c));
      out.push(label(658, line, __ladeAt(row, 12), 21, c, 700));
      out.push(label(779, line, a === "M" || a === "T" ? "\u2014" : __ladeAt(row, 6) + " / 6", 19, ink, 500));
      out.push(label(881, line, __ladeAt(row, 3) + " / 30", 19, ink, 500));
      k = k + 1 | 0;
    }
    y = y + 279 | 0;
  }
  const rows = p.filter((r) => {
    return __ladeAt(r, 0) === "hidden" && __ladeAt(r, 1) === "PT";
  });
  out.push(rect(32, 742, 960, 229, "white"));
  out.push(label(59, 785, "03    Agent \u5199\u4E00\u6B21\u641C\u7D22\u51FD\u6570\u540E\uFF0C\u7D2F\u8BA1\u7701\u4E0B\u7684\u8F93\u51FA token", 24, ink, 700));
  out.push(label(59, 819, "\u76F8\u5BF9\u666E\u901A\u7B7E\u540D\u7EC4\uFF0C\u5DF2\u6263\u9664\u7F16\u5199\u51FD\u6570\u7684 " + __ladeAt(__ladeAt(rows, 0), 5) + " \u4E2A\u8F93\u51FA token\uFF0C\u6309\u9898\u53F7\u7D2F\u8BA1\u3002", 18, muted, 400));
  let j = 0;
  for (const r of rows) {
    const x = 63 + Math.imul(150, j) | 0;
    const n = Number(__ladeAt(r, 6));
    const h = 52 * Math.abs(n) / Math.max(1, Number(__ladeAt(__ladeAt(rows, 5), 6)));
    out.push(rect(x, 914 - h, 101, h, n < 0 ? "#bc4328" : teal));
    out.push(label(x + 22 | 0, 904 - h, (n > 0 ? "+" : "") + String(n), 19, ink, 600));
    out.push(label(x + 15 | 0, 947, "\u7B2C " + String(j + 1 | 0) + " \u6279", 18, muted, 500));
    j = j + 1 | 0;
  }
  out.push(label(45, 1004, "\u4E24\u79CD\u641C\u7D22\u4F7F\u7528\u76F8\u540C\u547D\u4EE4\u5165\u53E3\u3002\u672A\u6298\u7B97\u8F93\u5165\u3001\u7F13\u5B58\u3001\u8FD0\u884C\u65F6\u95F4\u6216\u516C\u5171\u5DE5\u5177\u7684\u7814\u53D1\u6210\u672C\u3002", 17, muted, 400));
  out.push("</svg>");
  return out.join("\n");
}
export {
  render
};
