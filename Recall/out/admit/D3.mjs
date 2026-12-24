// out/admit/D3.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function belongs(name, group) {
  const monkey = name === "\u884C\u8005" || name === "\u5927\u8056";
  const master = name === "\u4E09\u85CF" || name === "\u5510\u50E7";
  const team = monkey || master || name === "\u516B\u6212" || name === "\u6C99\u50E7";
  if (group === "\u609F\u7A7A") {
    return monkey;
  }
  if (group === "\u5E08\u7236") {
    return master;
  }
  if (group === "\u5E08\u5F92") {
    return team;
  }
  if (group === "\u5916\u5BA2") {
    return !team;
  }
  return name === group;
}
function solve(turns, jobs) {
  let results = [];
  for (const job of jobs) {
    const fields = job.split("	");
    const lower = Number(__ladeAt(fields, 0)) - 1;
    const k = Number(__ladeAt(fields, 4));
    let i = Number(__ladeAt(fields, 1)) - 1;
    let next = -1 | 0;
    let reply = "";
    let reversed = [];
    while (i >= lower) {
      const row = __ladeAt(turns, i).split("	");
      if (next > i && next - i <= k && belongs(__ladeAt(row, 3), __ladeAt(fields, 2)) && (__ladeAt(row, 4) === "\u9053" || __ladeAt(row, 4) === "\u7B11\u9053")) {
        reversed.push(__ladeAt(row, 0) + "-" + reply);
        next = -1 | 0;
      }
      if (belongs(__ladeAt(row, 3), __ladeAt(fields, 3)) && !__ladeAt(row, 5).includes("\u5E2B\u7236")) {
        next = i;
        reply = __ladeAt(row, 0);
      }
      i = i - 1;
    }
    let pairs = [];
    let p = reversed.length;
    while (p > 0) {
      p = p - 1;
      pairs.push(__ladeAt(reversed, p));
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
