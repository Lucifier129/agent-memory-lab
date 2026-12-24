// out/admit/D2.ts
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
  if (name === "\u4E09\u85CF" || name === "\u5510\u50E7" || name === "\u9577\u8001") {
    return "\u5E08\u7236";
  }
  if (name === "\u516B\u6212" || name === "\u6C99\u50E7") {
    return name;
  }
  return "\u5916\u5BA2";
}
function belongs(name, group) {
  const g = groupOf(name);
  return g === group || group === "\u5E08\u5F92" && g !== "\u5916\u5BA2";
}
function solve(turns, jobs) {
  const ids = [];
  const names = [];
  for (const line of turns) {
    const t = line.split("	");
    ids.push(__ladeAt(t, 0));
    names.push(__ladeAt(t, 3));
  }
  const out = [];
  for (const line of jobs) {
    const job = line.split("	");
    let i = Number(__ladeAt(job, 0)) - 1;
    const end = Number(__ladeAt(job, 1));
    const k = Number(__ladeAt(job, 4));
    const pairs = [];
    while (i < end) {
      if (belongs(__ladeAt(names, i), __ladeAt(job, 2))) {
        let j = i + 1;
        while (j < end && j - i <= k) {
          if (__ladeAt(names, j) === __ladeAt(names, i)) {
            break;
          }
          if (belongs(__ladeAt(names, j), __ladeAt(job, 3))) {
            pairs.push(__ladeAt(ids, i) + "-" + __ladeAt(ids, j));
            break;
          }
          j = j + 1;
        }
      }
      i = i + 1;
    }
    if (pairs.length === 0) {
      out.push("-");
    } else {
      out.push(pairs.join(","));
    }
  }
  return out;
}
export {
  solve
};
