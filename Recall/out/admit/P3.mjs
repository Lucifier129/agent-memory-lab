// out/admit/P3.ts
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
  let ids = [];
  let verbs = [];
  let bodies = [];
  let groups = [];
  for (const row of turns) {
    const fields = row.split("	");
    ids.push(__ladeAt(fields, 0));
    verbs.push(__ladeAt(fields, 4));
    bodies.push(__ladeAt(fields, 5));
    groups.push(groupOf(__ladeAt(fields, 3)));
  }
  let results = [];
  for (const job of jobs) {
    const args = job.split("	");
    let i = Number(__ladeAt(args, 0)) - 1;
    const end = Number(__ladeAt(args, 1));
    const gap = Number(__ladeAt(args, 4));
    let pairs = [];
    let pending = "";
    let target = -1 | 0;
    while (i < end && i < turns.length) {
      if (i >= 0 && (__ladeAt(verbs, i) === "\u9053" || __ladeAt(verbs, i) === "\u7B11\u9053") && accepts(__ladeAt(groups, i), __ladeAt(args, 2))) {
        let j = i + 1;
        while (j < end && j < turns.length && j <= i + gap) {
          if (accepts(__ladeAt(groups, j), __ladeAt(args, 3)) && !__ladeAt(bodies, j).includes("\u5E2B\u7236")) {
            if (target >= 0 && target !== j) {
              pairs.push(pending);
            }
            target = j;
            pending = __ladeAt(ids, i) + "-" + __ladeAt(ids, j);
            break;
          }
          j = j + 1;
        }
      }
      i = i + 1;
    }
    if (target >= 0) {
      pairs.push(pending);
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
