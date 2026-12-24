(() => {
  // out/app/view.mjs
  function __ladeArrayIndex(index) {
    return index >= 0 && index < 4294967295 && Number.isInteger(index);
  }
  function __ladeAt(xs, index) {
    return __ladeArrayIndex(index) ? xs[index] : void 0;
  }
  function groupOf(name) {
    if (name === "\u884C\u8005" || name === "\u5927\u8056") {
      return "\u609F\u7A7A";
    }
    if (name === "\u4E09\u85CF" || name === "\u5510\u50E7") {
      return "\u5E08\u7236";
    }
    if (name === "\u516B\u6212" || name === "\u6C99\u50E7") {
      return name;
    }
    return "\u5916\u5BA2";
  }
  function accepts(group, requested) {
    return group !== "" && (group === requested || requested === "\u5E08\u5F92" && group !== "\u5916\u5BA2");
  }
  function solve(turns2, jobs) {
    let ids = [];
    let groups = [];
    for (const row of turns2) {
      const fields = row.split("	");
      ids.push(__ladeAt(fields, 0));
      if (__ladeAt(fields, 4) === "\u9053") {
        groups.push(groupOf(__ladeAt(fields, 3)));
      } else {
        groups.push("");
      }
    }
    let results = [];
    for (const job of jobs) {
      const args = job.split("	");
      let i = Number(__ladeAt(args, 0)) - 1;
      const end = Number(__ladeAt(args, 1));
      const gap = Number(__ladeAt(args, 4));
      let pairs2 = [];
      while (i < end && i < turns2.length) {
        if (i >= 0 && accepts(__ladeAt(groups, i), __ladeAt(args, 2))) {
          let j = i + 1;
          while (j < end && j < turns2.length && j <= i + gap) {
            if (accepts(__ladeAt(groups, j), __ladeAt(args, 3))) {
              pairs2.push(__ladeAt(ids, i) + "-" + __ladeAt(ids, j));
              break;
            }
            j = j + 1;
          }
        }
        i = i + 1;
      }
      if (pairs2.length === 0) {
        results.push("-");
      } else {
        results.push(pairs2.join(","));
      }
    }
    return results;
  }
  function __ladeArrayIndex2(index) {
    return index >= 0 && index < 4294967295 && Number.isInteger(index);
  }
  function __ladeAt2(xs, index) {
    return __ladeArrayIndex2(index) ? xs[index] : void 0;
  }
  function groupOf2(name) {
    if (name === "\u884C\u8005" || name === "\u5927\u8056") {
      return "\u609F\u7A7A";
    }
    if (name === "\u4E09\u85CF" || name === "\u5510\u50E7" || name === "\u9577\u8001") {
      return "\u5E08\u7236";
    }
    if (name === "\u516B\u6212" || name === "\u6C99\u50E7") {
      return name;
    }
    return "\u5916\u5BA2";
  }
  function accepts2(group, requested) {
    return group === requested || requested === "\u5E08\u5F92" && group !== "\u5916\u5BA2";
  }
  function solve2(turns2, jobs) {
    let ids = [];
    let names2 = [];
    let groups = [];
    for (const row of turns2) {
      const fields = row.split("	");
      ids.push(__ladeAt2(fields, 0));
      names2.push(__ladeAt2(fields, 3));
      groups.push(groupOf2(__ladeAt2(fields, 3)));
    }
    let results = [];
    for (const job of jobs) {
      const args = job.split("	");
      let i = Number(__ladeAt2(args, 0)) - 1;
      const end = Number(__ladeAt2(args, 1));
      const gap = Number(__ladeAt2(args, 4));
      let pairs2 = [];
      while (i < end && i < turns2.length) {
        if (i >= 0 && accepts2(__ladeAt2(groups, i), __ladeAt2(args, 2))) {
          let j = i + 1;
          while (j < end && j < turns2.length && j <= i + gap) {
            if (__ladeAt2(names2, j) === __ladeAt2(names2, i)) {
              break;
            }
            if (accepts2(__ladeAt2(groups, j), __ladeAt2(args, 3))) {
              pairs2.push(__ladeAt2(ids, i) + "-" + __ladeAt2(ids, j));
              break;
            }
            j = j + 1;
          }
        }
        i = i + 1;
      }
      if (pairs2.length === 0) {
        results.push("-");
      } else {
        results.push(pairs2.join(","));
      }
    }
    return results;
  }
  function __ladeArrayIndex3(index) {
    return index >= 0 && index < 4294967295 && Number.isInteger(index);
  }
  function __ladeAt3(xs, index) {
    return __ladeArrayIndex3(index) ? xs[index] : void 0;
  }
  function groupOf3(name) {
    if (name === "\u884C\u8005" || name === "\u5927\u8056") {
      return "\u609F\u7A7A";
    }
    if (name === "\u4E09\u85CF" || name === "\u5510\u50E7") {
      return "\u5E08\u7236";
    }
    if (name === "\u516B\u6212" || name === "\u6C99\u50E7") {
      return name;
    }
    return "\u5916\u5BA2";
  }
  function accepts3(group, requested) {
    return group === requested || requested === "\u5E08\u5F92" && group !== "\u5916\u5BA2";
  }
  function solve3(turns2, jobs) {
    let results = [];
    for (const job of jobs) {
      const args = job.split("	");
      let i = Number(__ladeAt3(args, 0)) - 1;
      if (i < 0) {
        i = 0;
      }
      const end = Number(__ladeAt3(args, 1));
      const gap = Number(__ladeAt3(args, 4));
      let pairs2 = [];
      let latest = -1 | 0;
      let startId = "";
      while (i < end && i < turns2.length) {
        const fields = __ladeAt3(turns2, i).split("	");
        const group = groupOf3(__ladeAt3(fields, 3));
        if (latest >= 0 && accepts3(group, __ladeAt3(args, 3)) && !__ladeAt3(fields, 5).includes("\u5E2B\u7236")) {
          if (i - latest <= gap) {
            pairs2.push(startId + "-" + __ladeAt3(fields, 0));
          }
          latest = -1 | 0;
        }
        if (accepts3(group, __ladeAt3(args, 2)) && (__ladeAt3(fields, 4) === "\u9053" || __ladeAt3(fields, 4) === "\u7B11\u9053")) {
          latest = i;
          startId = __ladeAt3(fields, 0);
        }
        i = i + 1;
      }
      if (pairs2.length === 0) {
        results.push("-");
      } else {
        results.push(pairs2.join(","));
      }
    }
    return results;
  }
  function tag(n) {
    return "Q" + (n < 10 ? "00" : n < 100 ? "0" : "") + String(n);
  }
  function __ladeArrayIndex4(index) {
    return index >= 0 && index < 4294967295 && Number.isInteger(index);
  }
  function __ladeAt4(xs, index) {
    return __ladeArrayIndex4(index) ? xs[index] : void 0;
  }
  var Evidence = Object.assign(function Evidence2(fields) {
    return { ...fields, __typename: "Evidence" };
  }, { __tag: "Evidence" });
  function justify(turns2, jobs, answers) {
    if (answers.length !== jobs.length) {
      throw Error("wrong row count");
    }
    const out = [];
    let i = 0;
    for (const answer of answers) {
      const refs = [];
      const fields = __ladeAt4(jobs, i).split("	");
      let last = 0;
      if (answer !== "-") {
        for (const pair of answer.split(",")) {
          const ids = pair.split("-");
          if (ids.length !== 2) {
            throw Error("expected Qnnn-Qnnn");
          }
          const a = Number(__ladeAt4(ids, 0).slice(1));
          const b = Number(__ladeAt4(ids, 1).slice(1));
          if (!(a >= Number(__ladeAt4(fields, 0)) && a > last && a < b && b <= Number(__ladeAt4(fields, 1)) && b - a <= Number(__ladeAt4(fields, 4)) && __ladeAt4(ids, 0) === tag(a) && __ladeAt4(ids, 1) === tag(b) && a % 1 === 0 && b % 1 === 0)) {
            throw Error("invalid pair " + pair);
          }
          refs.push(__ladeAt4(turns2, a - 1));
          refs.push(__ladeAt4(turns2, b - 1));
          last = a;
        }
      }
      out.push({ __typename: "Evidence", rule: __ladeAt4(jobs, i), pairs: answer, refs });
      i = i + 1 | 0;
    }
    return out;
  }
  function __ladeArrayIndex5(index) {
    return index >= 0 && index < 4294967295 && Number.isInteger(index);
  }
  function __ladeAt5(xs, index) {
    return __ladeArrayIndex5(index) ? xs[index] : void 0;
  }
  function actors() {
    return ["\u609F\u7A7A", "\u5E08\u7236", "\u516B\u6212", "\u6C99\u50E7", "\u5E08\u5F92", "\u5916\u5BA2"];
  }
  function validate(tasks, count) {
    if (tasks.length === 0) {
      throw Error("Missing request");
    }
    for (const job of tasks) {
      const t = job.split("	");
      if (t.length !== 5 || !actors().includes(__ladeAt5(t, 2)) || !actors().includes(__ladeAt5(t, 3))) {
        throw Error("Expected lo hi starter responder gap");
      }
      const a = Number(__ladeAt5(t, 0));
      const b = Number(__ladeAt5(t, 1));
      const k = Number(__ladeAt5(t, 4));
      if (!(a >= 1 && a <= b && b <= count && k >= 1 && k <= 999 && a % 1 === 0 && b % 1 === 0 && k % 1 === 0)) {
        throw Error("Bad inclusive interval or gap");
      }
    }
  }
  function calculate(index, v, tasks) {
    if (v !== 1 && v !== 2 && v !== 3) {
      throw Error("Unknown edition");
    }
    validate(tasks, index.length);
    const answers = v === 1 ? solve(index, tasks) : v === 2 ? solve2(index, tasks) : solve3(index, tasks);
    return justify(index, tasks, answers);
  }
  function pairs(e) {
    const empty = [];
    if (e.pairs === "-") {
      return empty;
    } else {
      return e.pairs.split(",");
    }
  }
  var Delta = Object.assign(function Delta2(fields) {
    return { ...fields, __typename: "Delta" };
  }, { __tag: "Delta" });
  function delta(before, after) {
    const a = pairs(before);
    const b = pairs(after);
    return { __typename: "Delta", removed: a.filter((x) => {
      return !b.includes(x);
    }), added: b.filter((x) => {
      return !a.includes(x);
    }), unchanged: b.filter((x) => {
      return a.includes(x);
    }) };
  }
  function at(source, row) {
    const p = row.split("	");
    const start = Number(__ladeAt5(p, 1).slice(1));
    const end = Number(__ladeAt5(p, 2).slice(1));
    const passage = source.split("\n").filter((x) => {
      return x !== "";
    }).slice(start - 1, end).map((x) => {
      return x.slice(5);
    }).join("");
    const focus = __ladeAt5(p, 3) + __ladeAt5(p, 4) + "\uFF1A\u300C" + __ladeAt5(p, 5) + "\u300D";
    if (!passage.includes(focus)) {
      throw Error("Stale citation " + __ladeAt5(p, 0));
    }
    return passage;
  }
  function probe(index) {
    let width = 3;
    while (width <= Math.min(index.length, 8)) {
      let lo = 1;
      while (((lo + width | 0) - 1 | 0) <= index.length) {
        const jobs = [];
        for (const x of actors()) {
          for (const y of actors()) {
            jobs.push([String(lo), String((lo + width | 0) - 1 | 0), x, y, String(width - 1 | 0)].join("	"));
          }
        }
        const a = calculate(index, 1, jobs);
        const b = calculate(index, 2, jobs);
        const c = calculate(index, 3, jobs);
        let j = 0;
        while (j < jobs.length) {
          if (__ladeAt5(b, j).refs.length === __ladeAt5(c, j).refs.length && __ladeAt5(b, j).pairs !== __ladeAt5(c, j).pairs && __ladeAt5(a, j).pairs !== __ladeAt5(b, j).pairs && __ladeAt5(a, j).pairs !== __ladeAt5(c, j).pairs) {
            return [__ladeAt5(jobs, j)];
          }
          j = j + 1 | 0;
        }
        lo = lo + 1 | 0;
      }
      width = width + 1 | 0;
    }
    const empty = [];
    return empty;
  }
  function __ladeArrayIndex6(index) {
    return index >= 0 && index < 4294967295 && Number.isInteger(index);
  }
  function __ladeAt6(xs, index) {
    return __ladeArrayIndex6(index) ? xs[index] : void 0;
  }
  function esc(s) {
    return s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;");
  }
  function title(b) {
    if (b === "B") {
      return "\u7B2C\u4E8C\u5341\u4E03\u81F3\u4E8C\u5341\u516B\u56DE";
    } else {
      if (b === "C") {
        return "\u7B2C\u56DB\u5341\u81F3\u56DB\u5341\u4E8C\u56DE";
      } else {
        return "\u7B2C\u4E8C\u5341\u56DB\u81F3\u4E8C\u5341\u516D\u56DE";
      }
    }
  }
  function pick(xs, val) {
    return xs.map((x) => {
      return "<option" + (val === x ? " selected" : "") + ">" + x + "</option>";
    }).join("");
  }
  function qid(idx, id) {
    return __ladeAt6(idx, Number(id.slice(1)) - 1);
  }
  function span(t) {
    return __ladeAt6(t, 1) + (__ladeAt6(t, 2) !== __ladeAt6(t, 1) ? " \u2013 " + __ladeAt6(t, 2) : "");
  }
  function line(raw, row, role) {
    const t = row.split("	");
    const part = at(raw, row);
    const exact = __ladeAt6(t, 3) + __ladeAt6(t, 4) + "\uFF1A\u300C" + __ladeAt6(t, 5) + "\u300D";
    const idx = part.indexOf(exact);
    const detail = esc(part.slice(0, idx)) + "<mark>" + esc(exact) + "</mark>" + esc(part.slice(idx + exact.length));
    return "<article><div class='meta'><span>" + role + "</span><strong>" + __ladeAt6(t, 3) + __ladeAt6(t, 4) + "</strong><code>" + __ladeAt6(t, 0) + " \xB7 " + span(t) + "</code></div><p>\u300C" + esc(__ladeAt6(t, 5)) + "\u300D</p><details><summary>\u5BF9\u7167\u5E95\u672C</summary><section>" + detail + "</section></details></article>";
  }
  function tab(id, current, caption) {
    return "<button data-tab='" + id + "' aria-pressed='" + String(id === current) + "'>" + caption + "</button>";
  }
  function header() {
    return "<header><strong><i>\u897F</i> \u897F\u6E38\u8BB0 <em> / </em> \u5BF9\u767D\u6821\u52D8\u53F0</strong><div>\u7AE0\u56DE\u9009\u8BFB\u3000\xB7\u3000\u7E41\u4F53\u5E95\u672C</div></header>";
  }
  function controls() {
    return "<div class='controls'><label>\u56DE\u76EE<select id='book'><option value='A'>24 \u2013 26 \u56DE</option><option value='B' selected>27 \u2013 28 \u56DE</option><option value='C'>40 \u2013 42 \u56DE</option></select></label><label>\u6821\u52D8\u53E3\u5F84<select id='edition'><option value='1'>\u7B2C\u4E00\u7248</option><option value='2'>\u7B2C\u4E8C\u7248</option><option value='3' selected>\u7B2C\u4E09\u7248</option></select></label><label>\u8D77\u8BDD\u7EC4<select id='starter'>" + pick(actors(), "\u609F\u7A7A") + "</select></label><label>\u5E94\u8BDD\u7EC4<select id='reply'>" + pick(actors(), "\u5E08\u7236") + "</select></label><label>\u5411\u540E\u67E5\u51E0\u6761<select id='gap'>" + pick(["1", "2", "3", "4", "5", "6", "7", "8", "10", "15", "30"], "5") + "</select></label><button id='download'>\u5BFC\u51FA\u5F15\u6587 TSV \u2193</button></div>";
  }
  var View = Object.assign(function View2(fields) {
    return { ...fields, __typename: "View" };
  }, { __tag: "View" });
  function view(raw, index, b, v, x, y, k, mode, target) {
    const jobs = [["1", String(index.length), x, y, k].join("	")];
    const ev = __ladeAt6(calculate(index, v, jobs), 0);
    const prev = __ladeAt6(calculate(index, Math.max(1, v - 1), jobs), 0);
    const diff = delta(prev, ev);
    const all = pairs(ev);
    const shown = mode === "added" ? diff.added : mode === "removed" ? diff.removed : all;
    const selected = shown.includes(target) ? target : shown.length === 0 ? "" : __ladeAt6(shown, 0);
    const old = mode === "removed";
    const list = [];
    const tsv = ["\u56DE\u76EE	\u53E3\u5F84\u7248\u672C	\u8D77\u8BDDID	\u8D77\u5757	\u672B\u5757	\u8D77\u8BDD\u4EBA	\u52A8\u8BCD	\u8D77\u8BDD	\u5E94\u8BDDID	\u8D77\u5757	\u672B\u5757	\u5E94\u8BDD\u4EBA	\u52A8\u8BCD	\u5E94\u8BDD"];
    let detail = "<p class='empty'>\u8FD9\u7EC4\u6761\u4EF6\u4E0B\u6CA1\u6709\u914D\u5BF9\u3002\u53EF\u8C03\u6574\u4EBA\u7269\u6216\u5411\u540E\u67E5\u627E\u7684\u6761\u6570\u3002</p>";
    for (const p of shown) {
      const ids = p.split("-");
      const a = qid(index, __ladeAt6(ids, 0));
      const z = qid(index, __ladeAt6(ids, 1));
      const ta = a.split("	");
      const tz = z.split("	");
      const marker = old ? "<b class='lost'>\u79FB\u9664</b>" : diff.added.includes(p) ? "<b>\u65B0\u589E</b>" : "";
      list.push("<button data-pair='" + p + "' aria-pressed='" + String(selected === p) + "'><small>" + __ladeAt6(ids, 0) + " \u2192 " + __ladeAt6(ids, 1) + marker + "</small><strong>" + __ladeAt6(ta, 3) + "\u3000\u2192\u3000" + __ladeAt6(tz, 3) + "</strong><span>" + esc(__ladeAt6(ta, 5)) + "</span></button>");
      if (selected === p) {
        const distance = Number(__ladeAt6(ids, 1).slice(1)) - Number(__ladeAt6(ids, 0).slice(1));
        detail = "<div class='sub'>" + title(b) + "\u3000 / \u3000" + (old ? "\u65E7\u7248\u8BB0\u5F55" : "\u5F53\u524D\u8BB0\u5F55") + "\u3000 / \u3000\u76F8\u8DDD " + String(distance) + " \u6761" + marker + "</div>" + line(raw, a, "\u8D77\u8BDD") + line(raw, z, "\u5E94\u8BDD");
      }
      tsv.push([title(b), String(old ? v - 1 : v), a, z].join("	"));
    }
    const tabs = tab("all", mode, "\u5F53\u524D " + String(all.length)) + (v > 1 ? tab("added", mode, "\u65B0\u589E " + String(diff.added.length)) + tab("removed", mode, "\u79FB\u9664 " + String(diff.removed.length)) : "");
    const summary = "<div class='tabs'>" + tabs + "</div><div class='note'>\u672C\u5377\u7EC4 " + String(index.length) + " \u6761\u7F72\u540D\u5F15\u8BED" + (v > 1 ? "\u3000\xB7\u3000\u589E\u5220\u76F8\u5BF9\u4E0A\u4E00\u7248" : "") + "</div>";
    return { __typename: "View", summary, list: list.length === 0 ? "<div class='empty'>\u6CA1\u6709\u5339\u914D\u8BB0\u5F55</div>" : list.join(""), detail, exportText: tsv.join("\n"), selected };
  }
  function example(raw, index) {
    const jobs = probe(index);
    if (jobs.length === 0) {
      return "\u7A97\u53E3\u5185\u672A\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u53CD\u4F8B\u3002";
    }
    const t = __ladeAt6(jobs, 0).split("	");
    const parts = ["<p>\u7B2C " + __ladeAt6(t, 0) + " \u81F3 " + __ladeAt6(t, 1) + " \u6761\uFF0C" + __ladeAt6(t, 2) + " \u8D77\u8BDD\uFF0C" + __ladeAt6(t, 3) + " \u5E94\u8BDD\uFF0C\u6700\u591A\u5411\u540E " + __ladeAt6(t, 4) + " \u6761\u3002</p>"];
    for (const v of [1, 2, 3]) {
      const e = __ladeAt6(calculate(index, v, jobs), 0);
      parts.push("<div>\u7B2C " + String(v) + " \u7248\u3000" + (e.pairs === "-" ? "\u65E0\u914D\u5BF9" : pairs(e).join("\u3001")) + "</div>");
    }
    parts.push("<p>\u7B2C\u4E8C\u7248\u548C\u7B2C\u4E09\u7248\u7684\u6570\u91CF\u76F8\u540C\uFF0C\u914D\u5BF9\u5374\u53D8\u4E86\u3002\u53EA\u6838\u5BF9\u603B\u6570\u4F1A\u6F0F\u6389\u8FD9\u6B21\u66F4\u6B63\u3002</p>");
    for (const s of index.slice(Number(__ladeAt6(t, 0)) - 1, Number(__ladeAt6(t, 1)))) {
      parts.push(line(raw, s, "\u539F\u6587"));
    }
    return parts.join("");
  }

  // out/app/service.mjs
  function __ladeArrayIndex42(index) {
    return index >= 0 && index < 4294967295 && Number.isInteger(index);
  }
  function __ladeAt42(xs, index) {
    return __ladeArrayIndex42(index) ? xs[index] : void 0;
  }
  function names() {
    return ["\u884C\u8005", "\u516B\u6212", "\u4E09\u85CF", "\u5510\u50E7", "\u6C99\u50E7", "\u5927\u8056", "\u9577\u8001", "\u83E9\u85A9", "\u5996\u738B", "\u5C0F\u5996", "\u8001\u5996", "\u5996\u7CBE", "\u5996\u602A", "\u90A3\u602A", "\u5927\u4ED9", "\u6E05\u98A8", "\u660E\u6708", "\u9F8D\u738B", "\u7FA4\u7334", "\u7AE5\u5B50", "\u571F\u5730", "\u773E\u795E"];
  }
  function verbs() {
    return ["\u9053", "\u7B11\u9053", "\u559D\u9053", "\u53EB\u9053", "\u554F\u9053", "\u8AAA\u9053", "\u5927\u9A5A\u9053", "\u6012\u9053", "\u53C8\u9053", "\u5FD9\u9053", "\u805E\u8A00\u9053"];
  }
  function tag2(n) {
    return "Q" + (n < 10 ? "00" : n < 100 ? "0" : "") + String(n);
  }
  function suffix(s) {
    for (const v of verbs()) {
      for (const a of names()) {
        const key = a + v;
        if (s.length >= key.length && s.slice(s.length - key.length | 0) === key) {
          return a + "	" + v;
        }
      }
    }
    return "";
  }
  function turns(raw) {
    let text = "";
    const locations = [];
    for (const row of raw.split("\n")) {
      if (row === "") {
        continue;
      }
      if (row.slice(0, 1) !== "B" || row.slice(4, 5) !== " " || row.includes("	")) {
        throw Error("Expected Bnnn followed by a space");
      }
      const body = row.slice(5);
      text = text + body;
      let j = 0;
      while (j < body.length) {
        locations.push(row.slice(0, 4));
        j = j + 1 | 0;
      }
    }
    const hits = [];
    let i = 0;
    while (i < text.length) {
      if (text.slice(i, i + 2 | 0) === "\uFF1A\u300C") {
        const k = suffix(text.slice(Math.max(0, i - 9 | 0), i));
        if (k !== "") {
          const q = i + 2 | 0;
          let stop = q;
          while (stop < text.length && text.slice(stop, stop + 1 | 0) !== "\u300D") {
            stop = stop + 1 | 0;
          }
          if (stop < text.length) {
            hits.push([tag2(hits.length + 1 | 0), __ladeAt42(locations, (i - k.length | 0) + 1 | 0), __ladeAt42(locations, stop), k, text.slice(q, stop)].join("	"));
          }
        }
      }
      i = i + 1 | 0;
    }
    return hits;
  }
  var Evidence3 = Object.assign(function Evidence22(fields) {
    return { ...fields, __typename: "Evidence" };
  }, { __tag: "Evidence" });
  function prepare(raw) {
    const ids = [];
    for (const r of raw.split("\n")) {
      if (r === "") {
        continue;
      }
      const id = r.slice(0, 4);
      if (id !== "B" + tag2(ids.length + 1 | 0).slice(1)) {
        throw Error("Expected consecutive B001 ... B999 lines");
      }
      ids.push(id);
    }
    if (ids.length === 0 || ids.length > 999) {
      throw Error("Expected 1..999 source blocks");
    }
    const index = turns(raw);
    if (index.length > 999) {
      throw Error("Split corpus at 999 indexed utterances");
    }
    return index;
  }
  var Delta3 = Object.assign(function Delta22(fields) {
    return { ...fields, __typename: "Delta" };
  }, { __tag: "Delta" });

  // app/page.js
  var el = (id) => document.getElementById(id);
  var { books, rules } = JSON.parse(el("archive").textContent);
  el("head").innerHTML = header() + controls();
  var docs = Object.fromEntries(Object.entries(books).map(([b, raw]) => [b, prepare(raw)]));
  var state;
  var tab2 = "all";
  function render(target = "", focus = false) {
    const book = el("book").value, version = +el("edition").value;
    state = view(books[book], docs[book], book, version, el("starter").value, el("reply").value, el("gap").value, tab2, target);
    const pos = target ? el("list").scrollTop : 0, scroll = target ? el("list").scrollLeft : 0;
    el("list").innerHTML = state.list;
    el("list").scrollTop = pos;
    el("list").scrollLeft = scroll;
    el("summary").innerHTML = state.summary;
    el("detail").innerHTML = state.detail;
    el("detail").scrollTop = 0;
    el("rule").textContent = rules[version - 1];
    if (focus) el("list").querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
  }
  el("head").onchange = () => {
    tab2 = "all";
    render();
  };
  el("summary").onclick = (e) => {
    const b = e.target.closest("[data-tab]");
    if (b) {
      tab2 = b.dataset.tab;
      render();
      el("summary").querySelector("[aria-pressed=true]").focus({ preventScroll: true });
    }
  };
  el("list").onclick = (e) => {
    const p = e.target.closest("[data-pair]");
    if (p) render(p.dataset.pair, true);
  };
  el("download").onclick = () => {
    const u = URL.createObjectURL(new Blob(["\uFEFF", state.exportText], { type: "text/tab-separated-values;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = u;
    a.download = "\u897F\u6E38\u8BB0-" + el("book").value + "-v" + el("edition").value + "-" + tab2 + ".tsv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 2e3);
  };
  render();
  function showProbe() {
    const b = el("book").value;
    if (el("probe").open) el("example").innerHTML = example(books[b], docs[b]);
  }
  el("probe").ontoggle = showProbe;
  el("book").onchange = showProbe;
})();
