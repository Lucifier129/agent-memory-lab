// out/app/p1.ts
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

// out/app/p2.ts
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

// out/app/p3.ts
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

// out/app/text.ts
function __ladeArrayIndex4(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt4(xs, index) {
  return __ladeArrayIndex4(index) ? xs[index] : void 0;
}
function names() {
  return ["\u884C\u8005", "\u516B\u6212", "\u4E09\u85CF", "\u5510\u50E7", "\u6C99\u50E7", "\u5927\u8056", "\u9577\u8001", "\u83E9\u85A9", "\u5996\u738B", "\u5C0F\u5996", "\u8001\u5996", "\u5996\u7CBE", "\u5996\u602A", "\u90A3\u602A", "\u5927\u4ED9", "\u6E05\u98A8", "\u660E\u6708", "\u9F8D\u738B", "\u7FA4\u7334", "\u7AE5\u5B50", "\u571F\u5730", "\u773E\u795E"];
}
function verbs() {
  return ["\u9053", "\u7B11\u9053", "\u559D\u9053", "\u53EB\u9053", "\u554F\u9053", "\u8AAA\u9053", "\u5927\u9A5A\u9053", "\u6012\u9053", "\u53C8\u9053", "\u5FD9\u9053", "\u805E\u8A00\u9053"];
}
function tag(n) {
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
          hits.push([tag(hits.length + 1 | 0), __ladeAt4(locations, (i - k.length | 0) + 1 | 0), __ladeAt4(locations, stop), k, text.slice(q, stop)].join("	"));
        }
      }
    }
    i = i + 1 | 0;
  }
  return hits;
}

// out/app/receipt.ts
function __ladeArrayIndex5(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt5(xs, index) {
  return __ladeArrayIndex5(index) ? xs[index] : void 0;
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
    const fields = __ladeAt5(jobs, i).split("	");
    let last = 0;
    if (answer !== "-") {
      for (const pair of answer.split(",")) {
        const ids = pair.split("-");
        if (ids.length !== 2) {
          throw Error("expected Qnnn-Qnnn");
        }
        const a = Number(__ladeAt5(ids, 0).slice(1));
        const b = Number(__ladeAt5(ids, 1).slice(1));
        if (!(a >= Number(__ladeAt5(fields, 0)) && a > last && a < b && b <= Number(__ladeAt5(fields, 1)) && b - a <= Number(__ladeAt5(fields, 4)) && __ladeAt5(ids, 0) === tag(a) && __ladeAt5(ids, 1) === tag(b) && a % 1 === 0 && b % 1 === 0)) {
          throw Error("invalid pair " + pair);
        }
        refs.push(__ladeAt5(turns2, a - 1));
        refs.push(__ladeAt5(turns2, b - 1));
        last = a;
      }
    }
    out.push({ __typename: "Evidence", rule: __ladeAt5(jobs, i), pairs: answer, refs });
    i = i + 1 | 0;
  }
  return out;
}

// out/app/service.ts
function __ladeArrayIndex6(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt6(xs, index) {
  return __ladeArrayIndex6(index) ? xs[index] : void 0;
}
function actors() {
  return ["\u609F\u7A7A", "\u5E08\u7236", "\u516B\u6212", "\u6C99\u50E7", "\u5E08\u5F92", "\u5916\u5BA2"];
}
function prepare(raw) {
  const ids = [];
  for (const r of raw.split("\n")) {
    if (r === "") {
      continue;
    }
    const id = r.slice(0, 4);
    if (id !== "B" + tag(ids.length + 1 | 0).slice(1)) {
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
function validate(tasks, count) {
  if (tasks.length === 0) {
    throw Error("Missing request");
  }
  for (const job of tasks) {
    const t = job.split("	");
    if (t.length !== 5 || !actors().includes(__ladeAt6(t, 2)) || !actors().includes(__ladeAt6(t, 3))) {
      throw Error("Expected lo hi starter responder gap");
    }
    const a = Number(__ladeAt6(t, 0));
    const b = Number(__ladeAt6(t, 1));
    const k = Number(__ladeAt6(t, 4));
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
  const start = Number(__ladeAt6(p, 1).slice(1));
  const end = Number(__ladeAt6(p, 2).slice(1));
  const passage = source.split("\n").filter((x) => {
    return x !== "";
  }).slice(start - 1, end).map((x) => {
    return x.slice(5);
  }).join("");
  const focus = __ladeAt6(p, 3) + __ladeAt6(p, 4) + "\uFF1A\u300C" + __ladeAt6(p, 5) + "\u300D";
  if (!passage.includes(focus)) {
    throw Error("Stale citation " + __ladeAt6(p, 0));
  }
  return passage;
}
function quotes(raw, rows) {
  const refs = [];
  for (const e of rows) {
    for (const ref of e.refs) {
      if (!refs.includes(ref)) {
        const s = at(raw, ref);
        refs.push(ref);
      }
    }
  }
  return refs;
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
        if (__ladeAt6(b, j).refs.length === __ladeAt6(c, j).refs.length && __ladeAt6(b, j).pairs !== __ladeAt6(c, j).pairs && __ladeAt6(a, j).pairs !== __ladeAt6(b, j).pairs && __ladeAt6(a, j).pairs !== __ladeAt6(c, j).pairs) {
          return [__ladeAt6(jobs, j)];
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
export {
  Delta,
  actors,
  at,
  calculate,
  delta,
  pairs,
  prepare,
  probe,
  quotes,
  validate
};
