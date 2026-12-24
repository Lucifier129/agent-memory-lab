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

export function render(s: string[][], p: string[][]): string {
  const ink = "#163042";
  const muted = "#546b7e";
  const teal = "#007566";
  const blue = "#43659c";
  const out = ["<svg xmlns='http://www.w3.org/2000/svg' width='1024' height='1024' viewBox='0 0 1024 1024' font-family='Helvetica Neue, PingFang SC, sans-serif'>", rect(0, 0, 1024, 1024, "#f3f6f8"), label(45, 52, "西游记   /   AGENT MEMORY      02", 19, teal, 700), label(44, 107, "只有操作顺序丢失时，Agent 才主动搜索", 39, ink, 700), label(46, 151, "相同的 6 批任务，每批核对 5 个完整结果集。条形表示作答输出 token，短者更省。", 20, muted, 400)];
  let y = 184;
  for (const phase of ["given", "hidden"]) {
    const first = phase === "given";
    const title = first ? "01    给出全部步骤" : "02    只给操作清单和 3 组示例";
    out.push(rect(32, y, 960, 261, "white"));
    out.push(label(58, ((y + 44) | 0), title, 24, ink, 700));
    out.push(label(60, ((y + 84) | 0), "策略", 17, muted, 500));
    out.push(label(266, ((y + 84) | 0), "输出 token", 17, muted, 500));
    out.push(label(767, ((y + 84) | 0), "调用搜索", 17, muted, 500));
    out.push(label(881, ((y + 84) | 0), "答对行", 17, muted, 500));
    let k = 0;
    for (const a of (first ? ["M", "T", "D"] : ["T", "D", "P"])) {
      const row = __ladeAt(s.filter((r: string[]) => {
  return __ladeAt(r, 0) === phase && __ladeAt(r, 1) === a;
}), 0);
      const line = ((((y + 128) | 0) + Math.imul(48, k)) | 0);
      const name = a === "M" ? "文字说明" : a === "T" ? "普通签名" : a === "D" ? "依赖类型搜索" : "Agent 写的搜索";
      const c = a === "D" ? blue : a === "P" ? teal : "#64788b";
      out.push(label(60, line, name, 20, ink, 600));
      out.push(rect(266, ((line - 20) | 0), 360 * Number(__ladeAt(row, 12)) / Math.max(2200, Number(__ladeAt(__ladeAt(s.filter((r: string[]) => {
  return __ladeAt(r, 0) === "hidden" && __ladeAt(r, 1) === "T";
}), 0), 12))), 24, c));
      out.push(label(658, line, __ladeAt(row, 12), 21, c, 700));
      out.push(label(779, line, a === "M" || a === "T" ? "—" : __ladeAt(row, 6) + " / 6", 19, ink, 500));
      out.push(label(881, line, __ladeAt(row, 3) + " / 30", 19, ink, 500));
      k = ((k + 1) | 0);
    }
    y = ((y + 279) | 0);
  }
  const rows = p.filter((r: string[]) => {
  return __ladeAt(r, 0) === "hidden" && __ladeAt(r, 1) === "PT";
});
  out.push(rect(32, 742, 960, 229, "white"));
  out.push(label(59, 785, "03    Agent 写一次搜索函数后，累计省下的输出 token", 24, ink, 700));
  out.push(label(59, 819, "相对普通签名组，已扣除编写函数的 " + __ladeAt(__ladeAt(rows, 0), 5) + " 个输出 token，按题号累计。", 18, muted, 400));
  let j = 0;
  for (const r of rows) {
    const x = ((63 + Math.imul(150, j)) | 0);
    const n = Number(__ladeAt(r, 6));
    const h = 52 * Math.abs(n) / Math.max(1, Number(__ladeAt(__ladeAt(rows, 5), 6)));
    out.push(rect(x, 914 - h, 101, h, n < 0 ? "#bc4328" : teal));
    out.push(label(((x + 22) | 0), 904 - h, ((n > 0 ? "+" : "")) + String(n), 19, ink, 600));
    out.push(label(((x + 15) | 0), 947, "第 " + String(((j + 1) | 0)) + " 批", 18, muted, 500));
    j = ((j + 1) | 0);
  }
  out.push(label(45, 1004, "两种搜索使用相同命令入口。未折算输入、缓存、运行时间或公共工具的研发成本。", 17, muted, 400));
  out.push("</svg>");
  return out.join("\n");
}
