// out/admit/E3.ts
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
  return group === requested || requested === "\u5E08\u5F92" && group !== "\u5916\u5BA2";
}
function solve(turns, jobs) {
  let results = [];
  for (const job of jobs) {
    const args = job.split("	");
    let i = Number(__ladeAt(args, 0)) - 1;
    if (i < 0) {
      i = 0;
    }
    const end = Number(__ladeAt(args, 1));
    const gap = Number(__ladeAt(args, 4));
    let pairs = [];
    let latest = -1 | 0;
    let startId = "";
    while (i < end && i < turns.length) {
      const fields = __ladeAt(turns, i).split("	");
      const group = groupOf(__ladeAt(fields, 3));
      if (latest >= 0 && accepts(group, __ladeAt(args, 3)) && !__ladeAt(fields, 5).includes("\u5E2B\u7236")) {
        if (i - latest <= gap) {
          pairs.push(startId + "-" + __ladeAt(fields, 0));
        }
        latest = -1 | 0;
      }
      if (accepts(group, __ladeAt(args, 2)) && (__ladeAt(fields, 4) === "\u9053" || __ladeAt(fields, 4) === "\u7B11\u9053")) {
        latest = i;
        startId = __ladeAt(fields, 0);
      }
      i = i + 1;
    }
    if (pairs.length === 0) {
      results.push("-");
    } else {
      results.push(pairs.join(","));
    }
  }
  return results;
}
export {
  solve
};
