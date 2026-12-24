function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function rect(x: number, y: number, w: number, h: number, c: string): string {
  return "<rect x='" + String(x) + "' y='" + String(y) + "' width='" + String(w) + "' height='" + String(h) + "' rx='5' fill='" + c + "'/>";
}

function label(x: number, y: number, t: string, size: number, c: string, b: number): string {
  return "<text x='" + String(x) + "' y='" + String(y) + "' font-size='" + String(size) + "' fill='" + c + "' font-weight='" + String(b) + "'>" + t + "</text>";
}

export function draw(sessions: string[][], pairs: string[][], cost: string[][]): string {
  const ink = "#172c40";
  const teal = "#00796b";
  const muted = "#50657a";
  const red = "#b54129";
  const out = ["<svg xmlns='http://www.w3.org/2000/svg' width='1040' height='1040' viewBox='0 0 1040 1040' font-family='Helvetica Neue, PingFang SC, sans-serif'>", rect(0, 0, 1040, 1040, "#f6f7f9"), label(50, 56, "西游记    /    可组合性实验                                         AGENT MEMORY     01", 19, teal, 700), label(48, 119, "已有算子能省多少输出？新学的算子能回本吗？", 39, ink, 700), rect(35, 151, 970, 315, "white"), label(62, 196, "01    未见组合     4 种结构 × 2 组章节", 26, ink, 700), label(62, 232, "三组均答对 40 / 40 行。条形仅含答题输出，右栏加入从同一批历史抽象知识的成本。", 19, muted, 400), label(220, 269, "8 批答题输出 token", 17, muted, 500), label(827, 269, "含建库", 17, muted, 500)];
  let j = 0;
  for (const a of ["D", "S", "T"]) {
    let volume: number = 0;
    for (const entry of sessions.filter((x: string[]) => {
  return __ladeAt(x, 1) === "confirm" && __ladeAt(x, 4) === a;
})) {
      volume = volume + Number(__ladeAt(entry, 7));
    }
    const cs = cost.filter((x: string[]) => {
  return __ladeAt(x, 0) === "setup+confirm" && __ladeAt(x, 1) === a;
});
    const y = ((308 + Math.imul(55, j)) | 0);
    const c = j === 0 ? teal : "#627c98";
    out.push(label(62, y, __ladeAt(["算子 DSL", "专用函数", "强文本"], j), 21, ink, 600));
    out.push(rect(220, ((y - 21) | 0), volume / 10, 25, c));
    out.push(label(706, y, String(volume), 22, c, 700));
    out.push(label(827, y, __ladeAt(__ladeAt(cs, 0), 6), 22, ink, 600));
    j = ((j + 1) | 0);
  }
  out.push(rect(35, 486, 970, 493, "white"));
  out.push(label(62, 531, "02    新增按次序取样的算子     3 种结构 × 2 组章节", 26, ink, 700));
  out.push(label(62, 568, "同一道题分别交给新旧 DSL 的独立 Agent。正数表示节省输出，负数表示多花。", 19, muted, 400));
  out.push(label(62, 608, "批次 / 章节", 17, muted, 500));
  out.push(label(288, 608, "旧版 → 新版", 17, muted, 500));
  out.push(label(643, 608, "输出节省", 17, muted, 500));
  out.push(label(845, 608, "实际调用", 17, muted, 500));
  let i = 0;
  let saved: number = 0;
  for (const r of pairs.filter((x: string[]) => {
  return __ladeAt(x, 0) === "rank";
})) {
    const s = sessions.filter((x: string[]) => {
  return __ladeAt(x, 1) === "rank" && __ladeAt(x, 4) === "D" && __ladeAt(x, 5) === "rank" && __ladeAt(x, 2) === __ladeAt(r, 1);
});
    const y = ((648 + Math.imul(43, i)) | 0);
    const v = Number(__ladeAt(r, 9));
    saved = saved + v;
    const c = v < 0 ? red : teal;
    const name = __ladeAt(r, 2) === "B" ? "27–28 回" : "40–42 回";
    out.push(label(62, y, __ladeAt(r, 1) + "    " + name, 19, ink, 500));
    out.push(label(288, y, __ladeAt(r, 3) + "  →  " + __ladeAt(r, 6), 19, ink, 500));
    out.push(rect(588 + Math.min(0, v) * 0.39, ((y - 16) | 0), Math.abs(v) * 0.39, 17, c));
    out.push(label(766, y, ((v > 0 ? "+" : "")) + __ladeAt(r, 9), 18, c, 600));
    out.push(label(845, y, __ladeAt(__ladeAt(s, 0), 6) === "0" ? "无效回答" : __ladeAt(__ladeAt(s, 0), 17) === "1" ? "新算子" : "未调用", 18, __ladeAt(__ladeAt(s, 0), 6) === "0" ? red : muted, 500));
    i = ((i + 1) | 0);
  }
  out.push(rect(587, 624, 2, 254, "#abbcca"));
  const prep = Number(__ladeAt(__ladeAt(sessions.filter((x: string[]) => {
  return __ladeAt(x, 1) === "editor" && __ladeAt(x, 4) === "D" && __ladeAt(x, 5) === "rank";
}), 0), 7));
  out.push(label(62, 930, "合计节省 " + String(saved) + "   −   新算子编写 " + String(prep) + "   =   净节省 " + String(saved - prep) + " 个输出 token", 25, ink, 700));
  out.push(label(50, 1016, "保留所有失败。仅计算输出 token，未折算输入、缓存、用时和价格。两组章节均取自同一部小说。", 18, muted, 400));
  out.push("</svg>");
  return out.join("\n");
}
