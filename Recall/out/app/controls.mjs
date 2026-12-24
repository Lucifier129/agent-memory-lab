// out/app/text.ts
function names() {
  return ["\u884C\u8005", "\u516B\u6212", "\u4E09\u85CF", "\u5510\u50E7", "\u6C99\u50E7", "\u5927\u8056", "\u9577\u8001", "\u83E9\u85A9", "\u5996\u738B", "\u5C0F\u5996", "\u8001\u5996", "\u5996\u7CBE", "\u5996\u602A", "\u90A3\u602A", "\u5927\u4ED9", "\u6E05\u98A8", "\u660E\u6708", "\u9F8D\u738B", "\u7FA4\u7334", "\u7AE5\u5B50", "\u571F\u5730", "\u773E\u795E"];
}
function verbs() {
  return ["\u9053", "\u7B11\u9053", "\u559D\u9053", "\u53EB\u9053", "\u554F\u9053", "\u8AAA\u9053", "\u5927\u9A5A\u9053", "\u6012\u9053", "\u53C8\u9053", "\u5FD9\u9053", "\u805E\u8A00\u9053"];
}
function tag(n) {
  return "Q" + (n < 10 ? "00" : n < 100 ? "0" : "") + String(n);
}

// out/app/receipt.ts
var Evidence = Object.assign(function Evidence2(fields) {
  return { ...fields, __typename: "Evidence" };
}, { __tag: "Evidence" });

// out/app/service.ts
function actors() {
  return ["\u609F\u7A7A", "\u5E08\u7236", "\u516B\u6212", "\u6C99\u50E7", "\u5E08\u5F92", "\u5916\u5BA2"];
}
var Delta = Object.assign(function Delta2(fields) {
  return { ...fields, __typename: "Delta" };
}, { __tag: "Delta" });

// out/app/controls.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function blockAt(ends, offset) {
  let n = 0;
  for (const e of ends) {
    n = n + 1 | 0;
    if (offset < e) {
      return "B" + tag(n).slice(1);
    }
  }
  throw Error("outside original");
}
function rescan(raw) {
  const ends = [];
  const blocks = [];
  let n = 0;
  for (const line of raw.split("\n")) {
    if (line !== "") {
      const t = line.slice(5);
      n = n + t.length | 0;
      ends.push(n);
      blocks.push(t);
    }
  }
  const passages = blocks.join("").split("\u300C");
  const out = [];
  let k = 0;
  let pos = 0;
  for (const p of passages) {
    if (k > 0 && p.includes("\u300D")) {
      const body = __ladeAt(p.split("\u300D"), 0);
      const prior = __ladeAt(passages, k - 1 | 0);
      let best = "";
      let len = 0;
      for (const a of names()) {
        for (const v of verbs()) {
          const marker = a + v + "\uFF1A";
          if (marker.length > len && prior.endsWith(marker)) {
            len = marker.length;
            best = a + "	" + v;
          }
        }
      }
      if (len > 0) {
        out.push([tag(out.length + 1 | 0), blockAt(ends, pos - len - 1), blockAt(ends, pos + body.length), best, body].join("	"));
      }
    }
    k = k + 1 | 0;
    pos = pos + p.length + 1;
  }
  return out;
}
function grid(n) {
  const jobs = [];
  for (const a of actors()) {
    for (const b of actors()) {
      for (const k of [1, 2, 5, 10, 50]) {
        for (const start of [1, 2, Math.floor(n / 3), n - 2, n]) {
          const end = start === 1 ? n : Math.min(n, start + 31);
          jobs.push([String(start), String(end), a, b, String(k)].join("	"));
        }
      }
    }
  }
  return jobs;
}
export {
  grid,
  rescan
};
