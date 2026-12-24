import { mean, count } from "./cost.js";
import type { Use } from "./cost.js";
import type { Obs } from "./summary.js";

function pc(x: number): string {
  return String(Math.round(x * 10000) / 100) + "%";
}

function move(x: number): string {
  if (x > 0) {
    return "+" + String(Math.round(x * 10000) / 100);
  } else {
    return String(Math.round(x * 10000) / 100);
  }
}

function bars(a: number, b: number, span: number, labelA: string, labelB: string): string {
  return "<div class='bar'><span style='width:" + pc(a / span) + "'></span><b>" + labelA + "</b></div><div class='bar alt'><span style='width:" + pc(b / span) + "'></span><b>" + labelB + "</b></div>";
}

function row(xs: Obs[], cs: Use[], lo: number, hi: number, id: number, drop: boolean): string {
  const t = xs.filter((x: Obs) => {
  return x.scan >= lo && x.scan <= hi && ((id < 0 || x.i === id)) && ((!drop || x.scan % 15 !== 1));
});
  const a = mean(t.filter((x: Obs) => {
  return x.a === "A";
}).map((x: Obs) => {
  return x.reward;
}));
  const b = mean(t.filter((x: Obs) => {
  return x.a === "B";
}).map((x: Obs) => {
  return x.reward;
}));
  const u = cs.filter((x: Use) => {
  return ((id < 0 || x.i === id)) && x.k * 15 + 1 >= lo && x.k * 15 + 1 <= hi;
});
  const ca = u.filter((x: Use) => {
  return x.a !== "B";
});
  const cb = u.filter((x: Use) => {
  return x.a !== "A";
});
  const oa = count(ca, "output");
  const ob = count(cb, "output");
  const span = Math.max(oa, ob);
  const m = hi - lo > 14 ? "<strong>全程</strong>" : String(lo) + "–" + String(hi);
  const cost = oa === 0 ? "—" : pc(1 - ob / oa);
  return "<tr><td>" + m + "</td><td>" + bars(a, b, 1, pc(a), pc(b)) + "</td><td>" + move(b - a) + "</td><td>" + bars(oa, ob, span, String(oa), String(ob)) + "</td><td>" + cost + "</td><td>" + String(count(cb, "same")) + "</td></tr>";
}

export function panel(xs: Obs[], cs: Use[], id: number, drop: boolean): string {
  let html = "<table><thead><tr><th>扫描</th><th>可用频谱 IoU</th><th>Δ 百分点</th><th>输出 token</th><th>节省</th><th>原样沿用</th></tr></thead><tbody>";
  let i = 1;
  while (i <= 90) {
    html = html + row(xs, cs, i, ((i + 14) | 0), id, drop);
    i = ((i + 15) | 0);
  }
  return html + "</tbody><tfoot>" + row(xs, cs, 1, 90, id, drop) + "</tfoot></table>";
}

export function legend(id: number): string {
  if (id < 0) {
    return "全部顺序";
  } else {
    return "顺序 " + String(id);
  }
}
