import type { EvalRow, Outcome } from "./report.js";
import { mean } from "./cost.js";

function sum(values: number[]): number {
  let n: number = 0;
  for (const x of values) {
    n = n + x;
  }
  return n;
}

function pct(x: number): string {
  return String(Math.round(x * 10000) / 100) + "%";
}

function change(x: number): string {
  return ((x > 0 ? "+" : "")) + String(Math.round(x * 10000) / 100);
}

function title(a: string): string {
  if (a === "A") {
    return "RLM";
  }
  if (a === "B") {
    return "持久代码";
  }
  if (a === "rule") {
    return "稳定后停更";
  }
  if (a === "repeat") {
    return "稳定后重复答案";
  }
  if (a === "A_evidence") {
    return "RLM + 证据检查";
  }
  if (a === "B_evidence") {
    return "持久代码 + 证据检查";
  }
  return a;
}

function show(v: EvalRow, mode: number): number {
  if (mode === 1) {
    return v.inner;
  }
  return v.score;
}

function name(a: string, mode: number): string {
  if (mode === 2) {
    return a + "_noDeadline";
  } else {
    return a;
  }
}

function curve(ys: Outcome[], a: string, mode: number, idx: number): string {
  let pts: string[] = [];
  let dots: string[] = [];
  const h = title(a);
  const all = ys.filter((x: Outcome) => {
  return x.label === name(a, mode);
});
  for (const k of [0, 1, 2, 3, 4, 5]) {
    const z = all.filter((x: Outcome) => {
  return x.scan > Math.imul(k, 15) && x.scan <= Math.imul((((k + 1) | 0)), 15) && ((mode !== 1 || x.scan % 15 !== 1));
});
    const q = mean(z.map((x: Outcome) => {
  return x.reward;
}));
    const x = String(((65 + Math.imul(k, 118)) | 0));
    const y = String(217 - q * 194);
    pts.push(x + "," + y);
    dots.push("<circle cx='" + x + "' cy='" + y + "' r='5'><title>" + h + " · " + String(((Math.imul(15, k) + 1) | 0)) + "–" + String(((Math.imul(15, k) + 15) | 0)) + " · " + pct(q) + "</title></circle>");
  }
  return "<g class='c" + String(idx) + "'><polyline points='" + pts.join(" ") + "'/>" + dots.join("") + "</g>";
}

function chart(ys: Outcome[], mode: number): string {
  let s = "<svg viewBox='0 0 690 253' aria-label='按窗口的分数'>";
  for (const n of [0, 25, 50, 75, 100]) {
    const y = String(217 - 1.94 * n);
    s = s + "<path class='grid' d='M52," + y + "h618'/><text x='43' text-anchor='end' y='" + y + "' dy='4'>" + String(n) + "%</text>";
  }
  for (const k of [0, 1, 2, 3, 4, 5]) {
    s = s + "<text x='" + String(((65 + Math.imul(118, k)) | 0)) + "' y='240' text-anchor='middle'>" + String(((Math.imul(15, k) + 1) | 0)) + "–" + String(((Math.imul(15, k) + 15) | 0)) + "</text>";
  }
  return s + curve(ys, "A", mode, 0) + curve(ys, "B", mode, 1) + curve(ys, "rule", mode, 2) + "</svg>";
}

export function section(data: EvalRow[], ys: Outcome[], i: number, mode: number): string {
  const xs = data.filter((x: EvalRow) => {
  return i < 0 || x.i === i;
});
  const reference = xs.filter((x: EvalRow) => {
  return x.label === name("B", mode);
});
  const baseline = mean(reference.map((x: EvalRow) => {
  return show(x, mode);
}));
  const budget = sum(reference.map((x: EvalRow) => {
  return x.output;
}));
  let body = "";
  const labels = mode === 2 ? ["A", "B", "rule"] : ["A", "B", "rule", "repeat", "A_evidence", "B_evidence"];
  for (const a of labels) {
    const group = xs.filter((x: EvalRow) => {
  return x.label === name(a, mode);
});
    const score = mean(group.map((x: EvalRow) => {
  return show(x, mode);
}));
    const out = sum(group.map((x: EvalRow) => {
  return x.output;
}));
    const calls = sum(group.map((x: EvalRow) => {
  return x.calls;
}));
    const saved = 1 - out / budget;
    const cls = a === "rule" ? "highlight" : "";
    body = body + "<tr class='" + cls + "'><td>" + title(a) + "</td><td>" + pct(score) + "</td><td>" + change(score - baseline) + "</td><td>" + String(out) + "</td><td>" + pct(saved) + "</td><td>" + String(calls) + "</td></tr>";
  }
  const stops = xs.filter((x: EvalRow) => {
  return x.label === "rule";
}).map((x: EvalRow) => {
  return String(15 * x.k);
});
  return "<section id='s" + String(i) + "m" + String(mode) + "' hidden>" + chart(ys.filter((x: Outcome) => {
  return i < 0 || i === x.i;
}), mode) + "<p>停止调用模型时已处理的扫描数　<b>" + stops.join(" · ") + "</b></p><div class='wrap'><table><thead><tr><th>策略</th><th>平均 IoU</th><th>Δ 百分点</th><th>输出 token</th><th>节省</th><th>模型调用</th></tr></thead><tbody>" + body + "</tbody></table></div></section>";
}
