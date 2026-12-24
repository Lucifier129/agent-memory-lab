// out/text.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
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
          hits.push([tag(hits.length + 1 | 0), __ladeAt(locations, (i - k.length | 0) + 1 | 0), __ladeAt(locations, stop), k, text.slice(q, stop)].join("	"));
        }
      }
    }
    i = i + 1 | 0;
  }
  return hits;
}
export {
  names,
  tag,
  turns,
  verbs
};
