import { calculate, pairs, delta, at, actors, probe } from "./service.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function esc(s: string): string {
  return s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;");
}

function title(b: string): string {
  if (b === "B") {
    return "第二十七至二十八回";
  } else {
    if (b === "C") {
      return "第四十至四十二回";
    } else {
      return "第二十四至二十六回";
    }
  }
}

function pick(xs: string[], val: string): string {
  return xs.map((x: string) => {
  return "<option" + ((val === x ? " selected" : "")) + ">" + x + "</option>";
}).join("");
}

function qid(idx: string[], id: string): string {
  return __ladeAt(idx, Number(id.slice(1)) - 1);
}

function span(t: string[]): string {
  return __ladeAt(t, 1) + ((__ladeAt(t, 2) !== __ladeAt(t, 1) ? " – " + __ladeAt(t, 2) : ""));
}

function line(raw: string, row: string, role: string): string {
  const t = row.split("\t");
  const part = at(raw, row);
  const exact = __ladeAt(t, 3) + __ladeAt(t, 4) + "：「" + __ladeAt(t, 5) + "」";
  const idx = part.indexOf(exact);
  const detail = esc(part.slice(0, idx)) + "<mark>" + esc(exact) + "</mark>" + esc(part.slice(idx + exact.length));
  return "<article><div class='meta'><span>" + role + "</span><strong>" + __ladeAt(t, 3) + __ladeAt(t, 4) + "</strong><code>" + __ladeAt(t, 0) + " · " + span(t) + "</code></div><p>「" + esc(__ladeAt(t, 5)) + "」</p><details><summary>对照底本</summary><section>" + detail + "</section></details></article>";
}

function tab(id: string, current: string, caption: string): string {
  return "<button data-tab='" + id + "' aria-pressed='" + String(id === current) + "'>" + caption + "</button>";
}

export function header(): string {
  return "<header><strong><i>西</i> 西游记 <em> / </em> 对白校勘台</strong><div>章回选读　·　繁体底本</div></header>";
}

export function controls(): string {
  return "<div class='controls'><label>回目<select id='book'><option value='A'>24 – 26 回</option><option value='B' selected>27 – 28 回</option><option value='C'>40 – 42 回</option></select></label><label>校勘口径<select id='edition'><option value='1'>第一版</option><option value='2'>第二版</option><option value='3' selected>第三版</option></select></label><label>起话组<select id='starter'>" + pick(actors(), "悟空") + "</select></label><label>应话组<select id='reply'>" + pick(actors(), "师父") + "</select></label><label>向后查几条<select id='gap'>" + pick(["1", "2", "3", "4", "5", "6", "7", "8", "10", "15", "30"], "5") + "</select></label><button id='download'>导出引文 TSV ↓</button></div>";
}

export type View = {
  readonly __typename: "View";
  readonly list: string;
  readonly detail: string;
  readonly summary: string;
  readonly exportText: string;
  readonly selected: string;
};

export const View = Object.assign(function View(fields: Omit<View, "__typename">): View {
  return { ...fields, __typename: "View" as const };
}, { __tag: "View" as const });

export function view(raw: string, index: string[], b: string, v: number, x: string, y: string, k: string, mode: string, target: string): View {
  const jobs = [["1", String(index.length), x, y, k].join("\t")];
  const ev = __ladeAt(calculate(index, v, jobs), 0);
  const prev = __ladeAt(calculate(index, Math.max(1, v - 1), jobs), 0);
  const diff = delta(prev, ev);
  const all = pairs(ev);
  const shown = mode === "added" ? diff.added : mode === "removed" ? diff.removed : all;
  const selected = shown.includes(target) ? target : shown.length === 0 ? "" : __ladeAt(shown, 0);
  const old = mode === "removed";
  const list: string[] = [];
  const tsv = ["回目\t口径版本\t起话ID\t起块\t末块\t起话人\t动词\t起话\t应话ID\t起块\t末块\t应话人\t动词\t应话"];
  let detail = "<p class='empty'>这组条件下没有配对。可调整人物或向后查找的条数。</p>";
  for (const p of shown) {
    const ids = p.split("-");
    const a = qid(index, __ladeAt(ids, 0));
    const z = qid(index, __ladeAt(ids, 1));
    const ta = a.split("\t");
    const tz = z.split("\t");
    const marker = old ? "<b class='lost'>移除</b>" : diff.added.includes(p) ? "<b>新增</b>" : "";
    list.push("<button data-pair='" + p + "' aria-pressed='" + String(selected === p) + "'><small>" + __ladeAt(ids, 0) + " → " + __ladeAt(ids, 1) + marker + "</small><strong>" + __ladeAt(ta, 3) + "　→　" + __ladeAt(tz, 3) + "</strong><span>" + esc(__ladeAt(ta, 5)) + "</span></button>");
    if (selected === p) {
      const distance = Number(__ladeAt(ids, 1).slice(1)) - Number(__ladeAt(ids, 0).slice(1));
      detail = "<div class='sub'>" + title(b) + "　 / 　" + ((old ? "旧版记录" : "当前记录")) + "　 / 　相距 " + String(distance) + " 条" + marker + "</div>" + line(raw, a, "起话") + line(raw, z, "应话");
    }
    tsv.push([title(b), String(old ? v - 1 : v), a, z].join("\t"));
  }
  const tabs = tab("all", mode, "当前 " + String(all.length)) + ((v > 1 ? tab("added", mode, "新增 " + String(diff.added.length)) + tab("removed", mode, "移除 " + String(diff.removed.length)) : ""));
  const summary = "<div class='tabs'>" + tabs + "</div><div class='note'>本卷组 " + String(index.length) + " 条署名引语" + ((v > 1 ? "　·　增删相对上一版" : "")) + "</div>";
  return { __typename: "View" as const, summary, list: list.length === 0 ? "<div class='empty'>没有匹配记录</div>" : list.join(""), detail, exportText: tsv.join("\n"), selected };
}

export function example(raw: string, index: string[]): string {
  const jobs = probe(index);
  if (jobs.length === 0) {
    return "窗口内未找到符合条件的反例。";
  }
  const t = __ladeAt(jobs, 0).split("\t");
  const parts = ["<p>第 " + __ladeAt(t, 0) + " 至 " + __ladeAt(t, 1) + " 条，" + __ladeAt(t, 2) + " 起话，" + __ladeAt(t, 3) + " 应话，最多向后 " + __ladeAt(t, 4) + " 条。</p>"];
  for (const v of [1, 2, 3]) {
    const e = __ladeAt(calculate(index, v, jobs), 0);
    parts.push("<div>第 " + String(v) + " 版　" + ((e.pairs === "-" ? "无配对" : pairs(e).join("、"))) + "</div>");
  }
  parts.push("<p>第二版和第三版的数量相同，配对却变了。只核对总数会漏掉这次更正。</p>");
  for (const s of index.slice(Number(__ladeAt(t, 0)) - 1, Number(__ladeAt(t, 1)))) {
    parts.push(line(raw, s, "原文"));
  }
  return parts.join("");
}
