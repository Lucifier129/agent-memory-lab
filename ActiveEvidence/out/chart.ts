function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function rect(x: number, y: number, w: number, h: number, c: string): string {
  return "<rect x='" + String(x) + "' y='" + String(y) + "' width='" + String(w) + "' height='" + String(h) + "' rx='4' fill='" + c + "'/>";
}

function label(x: number, y: number, t: string, size: number, c: string, b: number): string {
  return "<text x='" + String(x) + "' y='" + String(y) + "' font-size='" + String(size) + "' fill='" + c + "' font-weight='" + String(b) + "'>" + t + "</text>";
}

function metric(data: string[][], group: string, arm: string, col: number): number {
  return Number(__ladeAt(__ladeAt(data.filter((r: string[]) => {
  return __ladeAt(r, 0) === group && __ladeAt(r, 1) === arm;
}), 0), col));
}

export function chart(t: string[][], s: string[][]): string {
  const ink = "#182f43";
  const muted = "#50657a";
  const teal = "#007566";
  const blue = "#546e92";
  const out = ["<svg xmlns='http://www.w3.org/2000/svg' width='1060' height='1060' viewBox='0 0 1060 1060' font-family='Helvetica Neue, PingFang SC, sans-serif'>", rect(0, 0, 1060, 1060, "#f3f6f8"), label(50, 52, "西游记   /   AGENT MEMORY     03", 19, teal, 700), label(48, 107, "一次原文查证，如何支持两轮新推断", 38, ink, 700), label(50, 147, "第 27–28 回    ·    1 表示原文块含有“行者道：「”这一字串，0 表示没有。", 19, muted, 400), rect(36, 178, 988, 315, "#ffffff"), label(65, 224, "跨题复用的最小依据", 25, ink, 700)];
  let j = 0;
  for (const code of ["B024", "B030", "B034"]) {
    const x = ((66 + Math.imul(330, j)) | 0);
    const k = j;
    const row = __ladeAt(s.filter((r: string[]) => {
  return __ladeAt(r, 0) === __ladeAt(["q11-6", "w13", "w15"], k) && __ladeAt(r, 3) === code;
}), 0);
    out.push(rect(x, 246, 258, 118, j === 0 ? "#e7edf5" : "#e2f3ee"));
    out.push(label(((x + 19) | 0), 283, __ladeAt(["第一轮   翻开原文", "第二轮   结合区间计数", "第三轮   结合区间计数"], j), 18, muted, 500));
    out.push(label(((x + 19) | 0), 337, code + "  =  " + __ladeAt(row, 4), 35, j === 0 ? blue : teal, 700));
    if (j < 2) {
      out.push(label(((x + 274) | 0), 319, "→", 35, ink, 500));
    }
    j = ((j + 1) | 0);
  }
  out.push(label(66, 406, "第二轮有 B024 + B025 + B030 = 1，第三轮有 B030 + B034 = 1。", 21, ink, 600));
  out.push(label(66, 451, "撤回 B024 并重新推断，B030 和 B034 都回到未知。两个推断均可用底本独立核实。", 19, muted, 400));
  out.push(rect(36, 511, 988, 392, "#ffffff"));
  out.push(label(65, 559, "新读原文块数    /    两组章节合计", 25, ink, 700));
  out.push(rect(616, 542, 20, 17, blue));
  out.push(label(645, 558, "不带历史", 18, muted, 500));
  out.push(rect(778, 542, 20, 17, teal));
  out.push(label(807, 558, "携带查证结果", 18, muted, 500));
  j = 0;
  for (const group of ["wave1", "wave2", "wave3", "transfer"]) {
    const a = metric(t, group, "6", 3);
    const b = metric(t, group, "W", 3);
    const y = ((597 + Math.imul(73, j)) | 0);
    out.push(label(67, ((y + 28) | 0), __ladeAt(["第一轮   行者", "第二轮   行者", "第三轮   行者", "改查八戒"], j), 20, ink, 600));
    out.push(rect(255, y, a * 45, 17, blue));
    out.push(label(269 + a * 45, ((y + 16) | 0), String(a), 18, ink, 600));
    out.push(rect(255, ((y + 24) | 0), b * 45, 17, teal));
    out.push(label(269 + b * 45, ((y + 40) | 0), String(b), 18, teal, 600));
    j = ((j + 1) | 0);
  }
  out.push(label(48, 945, "第一轮共用同一批会话。后三轮用独立 Agent 比较。计数是新增查证次数，不含构建历史的 Token。", 18, muted, 400));
  out.push(label(48, 995, "复用组全程新读 21 块，对照组 49 块。两组均完整恢复 8 张表。", 23, ink, 600));
  out.push("</svg>");
  return out.join("\n");
}
