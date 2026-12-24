// out/text.ts
function tag(n) {
  return "Q" + (n < 10 ? "00" : n < 100 ? "0" : "") + String(n);
}

// out/oracle.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function member(label, key, v) {
  const g = label === "\u884C\u8005" || label === "\u5927\u8056" ? "\u609F\u7A7A" : label === "\u516B\u6212" || label === "\u6C99\u50E7" ? label : label === "\u4E09\u85CF" || label === "\u5510\u50E7" || v === 2 && label === "\u9577\u8001" ? "\u5E08\u7236" : "\u5916\u5BA2";
  if (key === "\u5E08\u5F92") {
    return g !== "\u5916\u5BA2";
  } else {
    return key === g;
  }
}
function gold(lines, tasks, v) {
  const who = lines.map((s) => {
    return __ladeAt(s.split("	"), 3);
  });
  const how = lines.map((s) => {
    return __ladeAt(s.split("	"), 4);
  });
  const speech = lines.map((s) => {
    return __ladeAt(s.split("	"), 5);
  });
  const out = [];
  for (const t of tasks) {
    const fields = t.split("	");
    const low = Number(__ladeAt(fields, 0)) - 1;
    const high = Number(__ladeAt(fields, 1)) - 1;
    const k = Number(__ladeAt(fields, 4));
    const final = [];
    const used = [];
    let i = high - 1;
    while (i >= low) {
      const entry = v === 2 ? true : v === 1 ? __ladeAt(how, i) === "\u9053" : __ladeAt(how, i) === "\u9053" || __ladeAt(how, i) === "\u7B11\u9053";
      if (member(__ladeAt(who, i), __ladeAt(fields, 2), v) && entry) {
        let found = -1 | 0;
        let j = Math.min(high, i + k);
        while (j > i) {
          if (v === 2 && __ladeAt(who, j) === __ladeAt(who, i)) {
            found = -1 | 0;
          } else {
            if (member(__ladeAt(who, j), __ladeAt(fields, 3), v) && (v !== 1 || __ladeAt(how, j) === "\u9053") && (v !== 3 || !__ladeAt(speech, j).includes("\u5E2B\u7236"))) {
              found = j;
            }
          }
          j = j - 1;
        }
        if (found >= 0 && (v !== 3 || !used.includes(found))) {
          used.push(found);
          final.push(tag(i + 1) + "-" + tag(found + 1));
        }
      }
      i = i - 1;
    }
    const sorted = [];
    let n = final.length;
    while (n > 0) {
      n = n - 1 | 0;
      sorted.push(__ladeAt(final, n));
    }
    out.push(sorted.length === 0 ? "-" : sorted.join(","));
  }
  return out;
}
function generate(i, leaf, max) {
  const size = leaf.startsWith("small") ? 4 : 9;
  const span = leaf.includes("local") ? 29 : 66;
  const groups = ["\u609F\u7A7A", "\u5E08\u7236", "\u516B\u6212", "\u6C99\u50E7", "\u5E08\u5F92", "\u5916\u5BA2"];
  let seed = 7919 + i * 2341;
  const tasks = [];
  while (tasks.length < size) {
    seed = seed * 48271 % 2147483647;
    const start = 1 + seed % (max - span + 1);
    seed = seed * 48271 % 2147483647;
    const end = start + span - 1 - seed % 7;
    seed = seed * 48271 % 2147483647;
    let x = __ladeAt(groups, seed % 6);
    seed = seed * 48271 % 2147483647;
    let y = __ladeAt(groups, seed % 6);
    if (tasks.length === 0) {
      x = "\u5E08\u5F92";
      y = "\u5E08\u5F92";
    }
    if (tasks.length === 1) {
      x = "\u609F\u7A7A";
      y = "\u5E08\u5F92";
    }
    if (tasks.length === 2) {
      x = "\u5E08\u5F92";
      y = "\u609F\u7A7A";
    }
    seed = seed * 48271 % 2147483647;
    const row = [String(start), String(end), x, y, String(2 + seed % 6)].join("	");
    if (!tasks.includes(row)) {
      tasks.push(row);
    }
  }
  return tasks;
}
function reward(leaf, m, t, okM, okT) {
  const quality = okM === okT ? 0 : okM ? 1 : -1 | 0;
  return 0.5 + 0.3 * quality + 0.2 * (t - m) / Math.max(t, m);
}
export {
  generate,
  gold,
  reward
};
