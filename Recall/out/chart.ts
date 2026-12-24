import { sum } from "./costs.js";
import type { Row } from "./costs.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function value(rows: Row[], a: string, k: string, mode: string, n: number): number {
  const part = rows.filter((r: Row) => {
  if (mode === "extra" || mode === "repeat") {
    return r.arm === a && r.stage === mode;
  }
  if (r.stage === "confirm") {
    return r.arm === a && ((mode !== "unique" || r.i !== 25));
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
    const cost = a === "F" ? 0 : sum(rows.filter((x: Row) => {
  return x.id === a + String(version);
}), k);
    return cost + sum(part.filter((x: Row) => {
  return x.v === version;
}).slice(0, n), k);
  }
  return sum(part.filter((x: Row) => {
  return x.stage === "build" || x.stage === "pilot";
}), k) + sum(part.filter((x: Row) => {
  return x.i > 6;
}).slice(0, n), k);
}

function pct(a: number, b: number): string {
  if (b === 0) {
    return "—";
  } else {
    return ((a > b ? "多 " : "少 ")) + String(Math.round(Math.abs(a - b) * 1000 / b) / 10) + "%";
  }
}

export function points(rows: Row[]): string[] {
  const out = ["mode\tmetric\tbatch\tretained\ttext\tfrozen"];
  for (const mode of ["main", "unique", "pilot", "free", "cold", "v2", "v3", "repeat", "extra"]) {
    const count = mode === "unique" ? 11 : mode === "repeat" ? 4 : mode === "extra" || mode === "v2" || mode === "v3" ? 6 : 12;
    const names = mode === "extra" ? ["E", "D", "P"] : ["M", "T", "F"];
    for (const k of ["out", "input", "uncached", "calls", "ms"]) {
      let i = 0;
      while (i <= count) {
        const n = i;
        const vals = names.map((a: string) => {
  return String(value(rows, a, k, mode, n));
});
        out.push([mode, k, String(n), vals.join("\t")].join("\t"));
        i = ((i + 1) | 0);
      }
    }
  }
  return out;
}

export function display(raw: string[], mode: string, metric: string, batch: number): string {
  const lines = raw.filter((s: string) => {
  return s.startsWith(mode + "\t" + metric + "\t");
});
  const max = ((lines.length - 1) | 0);
  const last = __ladeAt(lines, max).split("\t");
  const count = Math.min(batch, max);
  const h = Math.max(1, Math.max(Number(__ladeAt(last, 3)), Math.max(Number(__ladeAt(last, 4)), Number(__ladeAt(last, 5)))));
  const w = ((620 / max) | 0);
  const labels = mode === "extra" ? ["专门维护", "保留首份文本组脚本", "保留首份旧版修复"] : ["专门维护", "强文本", "旧版逐批修复"];
  const colors = ["#006858", "#b4502e", "#646095"];
  const scale = __ladeAt(lines, count).split("\t");
  const info: string[] = [];
  const graph: string[] = [];
  for (const j of [0, 1, 2, 3, 4]) {
    const y = ((244 - Math.imul(53, j)) | 0);
    graph.push("<path d='M62 " + String(y) + "h620' stroke='#deded8'/><text x='54' y='" + String(((y + 4) | 0)) + "' text-anchor='end'>" + String(Math.round(h * j / 4)) + "</text>");
  }
  let z = 0;
  while (z <= max) {
    if (z === count) {
      graph.push("<path d='M" + String(((62 + Math.imul(w, z)) | 0)) + " 18v230' stroke='#292d31' stroke-dasharray='3 5'/>");
    }
    graph.push("<text x='" + String(((62 + Math.imul(w, z)) | 0)) + "' y='268' text-anchor='middle'>" + String(z) + "</text>");
    z = ((z + 1) | 0);
  }
  for (const j of [1, 2, 0]) {
    const c = __ladeAt(colors, j);
    const values = lines.map((s: string) => {
  return Number(__ladeAt(s.split("\t"), ((3 + j) | 0)));
});
    const dots: string[] = [];
    const xy: string[] = [];
    let i = 0;
    for (const v of values) {
      const x = String(((62 + Math.imul(i, w)) | 0));
      const y = String(244 - 212 * v / h);
      xy.push(x + "," + y);
      dots.push("<circle cx='" + x + "' cy='" + y + "' r='" + ((i === count ? "5.8" : "2.8")) + "' fill='" + c + "' stroke='white'/>");
      i = ((i + 1) | 0);
    }
    graph.push("<polyline points='" + xy.join(" ") + "' stroke='" + c + "' fill='none' stroke-width='2.8'/>" + dots.join(""));
    const note = j === 0 ? "截至第 " + String(count) + " 批" : "专门维护比该组" + pct(Number(__ladeAt(scale, 3)), __ladeAt(values, count));
    info.push("<article style='color:" + c + "'>" + __ladeAt(labels, j) + "<strong>" + String(__ladeAt(values, count)) + "</strong><small>" + note + "</small></article>");
  }
  return "<section>" + __ladeAt(info, 2) + __ladeAt(info, 0) + __ladeAt(info, 1) + "</section><svg viewBox='0 0 710 284' aria-label='累计消耗随任务批次变化'>" + graph.join("") + "</svg>";
}
