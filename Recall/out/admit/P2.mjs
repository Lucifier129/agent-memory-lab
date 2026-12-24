// out/admit/P2.ts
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
function accepts(group, requested) {
  return group !== "" && (group === requested || requested === "\u5E08\u5F92" && group !== "\u5916\u5BA2");
}
function solve(turns, jobs) {
  let ids = [];
  let names = [];
  let groups = [];
  for (const row of turns) {
    const fields = row.split("	");
    ids.push(__ladeAt(fields, 0));
    names.push(__ladeAt(fields, 3));
    groups.push(groupOf(__ladeAt(fields, 3)));
  }
  let results = [];
  for (const job of jobs) {
    const args = job.split("	");
    let i = Number(__ladeAt(args, 0)) - 1;
    const end = Number(__ladeAt(args, 1));
    const gap = Number(__ladeAt(args, 4));
    let pairs = [];
    while (i < end && i < turns.length) {
      if (i >= 0 && accepts(__ladeAt(groups, i), __ladeAt(args, 2))) {
        let j = i + 1;
        while (j < end && j < turns.length && j <= i + gap) {
          if (__ladeAt(names, j) === __ladeAt(names, i)) {
            break;
          }
          if (accepts(__ladeAt(groups, j), __ladeAt(args, 3))) {
            pairs.push(__ladeAt(ids, i) + "-" + __ladeAt(ids, j));
            break;
          }
          j = j + 1;
        }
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
