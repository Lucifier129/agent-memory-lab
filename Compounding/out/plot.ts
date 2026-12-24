function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function label(x: number, y: number, txt: string, sz: number, color: string, where: string): string {
  return "<text x='" + String(x) + "' y='" + String(y) + "' font-size='" + String(sz) + "' fill='" + color + "' text-anchor='" + where + "'>" + txt + "</text>";
}

function line(x: number, y: number, x2: number, y2: number, color: string, w: number): string {
  return "<path d='M" + String(x) + " " + String(y) + " L" + String(x2) + " " + String(y2) + "' stroke='" + color + "' stroke-width='" + String(w) + "'/>";
}

function dot(x: number, y: number, c: string): string {
  return "<circle cx='" + String(x) + "' cy='" + String(y) + "' r='6' fill='" + c + "'/>";
}

export function plot(tab: string, pairs: string): string {
  const dark = "#14283A";
  const muted = "#465D71";
  const p = "#006E65";
  const t = "#AF4E1A";
  const data = tab.trim().split("\n").slice(1).map((r: string) => {
  return r.split("\t");
});
  const all = pairs.trim().split("\n").slice(1).map((r: string) => {
  return r.split("\t");
});
  let out = "<svg xmlns='http://www.w3.org/2000/svg' width='1050' height='1050' viewBox='0 0 1050 1050'><rect width='1050' height='1050' fill='#fff'/><g font-family='Helvetica Neue,PingFang SC,sans-serif'>";
  out = out + label(44, 50, "《西游记》记忆实验   /   每道新题的输出成本", 30, dark, "start");
  out = out + label(44, 86, "单位为输出 token，含推理和知识库维护。每题含两处情节定位与七组统计。", 18, muted, "start");
  out = out + dot(720, 46, p) + label(736, 53, "保留程序", 18, p, "start") + dot(870, 46, t) + label(886, 53, "保留文字", 18, t, "start");
  out = out + label(44, 145, "01    固定相同的四道题，只改变可用历史", 22, dark, "start");
  out = out + label(44, 505, "02    让两条历史各自连续演进，逐题比较", 22, dark, "start");
  for (const panel of [0, 1]) {
    const base = panel === 0 ? 394 : 760;
    for (const val of [0, 300, 600, 900, 1200]) {
      const y = base - val * 0.18;
      out = out + line(102, y, 989, y, "#DBE3E9", 1) + label(85, y + 6, String(val), 16, muted, "end");
    }
    for (const arm of ["P", "T"]) {
      const c = arm === "P" ? p : t;
      let prev: number = 0;
      let xi: number = 0;
      const count = panel === 0 ? 4 : 11;
      let j = 0;
      while (j < count) {
        const i = j;
        const x = panel === 0 ? ((155 + Math.imul(i, 260)) | 0) : ((131 + Math.imul(i, 82)) | 0);
        let n: number = 0;
        let caption = String(((i + 1) | 0));
        if (panel === 0) {
          const k = __ladeAt(["0", "3", "6", "full"], i);
          const v = data.filter((r: string[]) => {
  return __ladeAt(r, 0) === "both" && __ladeAt(r, 1) === arm && __ladeAt(r, 2) === k;
});
          if (v.length !== 1 || __ladeAt(__ladeAt(v, 0), 3) !== "4") {
            throw Error("incomplete checkpoint");
          }
          n = Number(__ladeAt(__ladeAt(v, 0), 4)) / 4;
          caption = __ladeAt(["初始库", "积累 3 题", "积累 6 题", "积累 8 或 9 题"], i);
        } else {
          const vals = all.filter((r: string[]) => {
  return Number(__ladeAt(r, 1)) === ((i + 1) | 0);
});
          const col = arm === "P" ? 3 : 2;
          n = ((Number(__ladeAt(__ladeAt(vals, 0), col)) + Number(__ladeAt(__ladeAt(vals, 1), col)))) / 2;
        }
        const y = base - 0.18 * n;
        if (i > 0) {
          out = out + line(xi, prev, x, y, c, 3);
        }
        out = out + dot(x, y, c);
        if (arm === "P") {
          out = out + label(x, ((base + 31) | 0), caption, 17, muted, "middle");
        }
        if (panel === 0) {
          out = out + label(x, y + ((arm === "T" ? ((-15) | 0) : 29)), String(Math.round(n)), 19, c, "middle");
        }
        xi = x;
        prev = y;
        j = ((j + 1) | 0);
      }
    }
  }
  out = out + label(44, 454, "两篇各两题取均值。每个点都用新会话重做，题目与提示在各组内保持一致。", 17, muted, "start");
  out = out + line(582, 535, 582, 760, "#AABCC6", 1) + line(910, 535, 910, 760, "#AABCC6", 1);
  out = out + label(340, 827, "1–6  探索", 18, dark, "middle") + label(746, 827, "7–10  冻结题型复核", 18, dark, "middle") + label(943, 827, "11  新组合", 17, dark, "middle");
  out = out + label(44, 879, "下图每步取两篇均值，题目难度随步数变化。曲线不包含初始建库成本，也不等于账单。", 17, muted, "start");
  out = out + line(44, 920, 990, 920, "#DBE3E9", 1) + label(44, 962, "如何解读", 21, dark, "start") + label(44, 1001, "两篇的程序模块在第 4 至 10 题结束后保持相同。后期成本下降也可能来自笔记和会话波动。", 18, muted, "start");
  return out + "</g></svg>";
}
