// out/uct.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
var Roll = Object.assign(function Roll2(fields) {
  return { ...fields, __typename: "Roll" };
}, { __tag: "Roll" });
function mark(answer) {
  return answer.trim().split("\n").map((s) => {
    return s.trim().split("	").join(" ").split(" ").filter((x) => {
      return x !== "";
    }).join(" ");
  }).filter((s) => {
    return s !== "" && !s.startsWith("```");
  });
}
function score(answer, key) {
  const rows = mark(answer);
  if (rows.length !== 5) {
    return 0;
  }
  let n = 0;
  let i = 0;
  for (const gold of key) {
    if (gold === __ladeAt(rows, i)) {
      n = n + 1 | 0;
    }
    i = i + 1 | 0;
  }
  return n;
}
function update(leaf, ok, out) {
  const best = Math.min(__ladeAt(out, 1), __ladeAt(out, 2));
  const acc = __ladeAt(ok, 0) - Math.max(__ladeAt(ok, 1), __ladeAt(ok, 2));
  return { __typename: "Roll", leaf, reward: 0.5 + 0.3 * acc / 5 + 0.2 * (best - __ladeAt(out, 0)) / Math.max(best, __ladeAt(out, 0)) };
}
function mean(xs) {
  let s = 0;
  for (const x of xs) {
    s = s + x.reward;
  }
  return s / Math.max(1, xs.length);
}
function ucb(xs, parent) {
  if (xs.length === 0) {
    return 100;
  }
  return mean(xs) + 0.32 * Math.sqrt(Math.log(parent) / xs.length);
}
function select(xs, leaves) {
  if (xs.length < 4) {
    return __ladeAt(leaves, xs.length);
  }
  const f = xs.filter((x) => {
    return x.leaf.startsWith("one");
  });
  const c = xs.filter((x) => {
    return x.leaf.startsWith("two");
  });
  const family = xs.length === 6 ? "" : ucb(f, xs.length) >= ucb(c, xs.length) ? "one" : "two";
  const active = xs.filter((x) => {
    return x.leaf.startsWith(family);
  });
  let best = -1 | 0;
  let name = "";
  for (const l of leaves) {
    if (l.startsWith(family)) {
      const matches = active.filter((x) => {
        return x.leaf === l;
      });
      const v = xs.length === 6 ? mean(matches) : ucb(matches, active.length);
      if (v > best) {
        best = v;
        name = l;
      }
    }
  }
  return name;
}
function tree(xs, leaves) {
  const rows = [];
  for (const l of ["one", "two"].concat(leaves)) {
    const subset = xs.filter((x) => {
      return x.leaf.startsWith(l);
    });
    const parent = l.includes(" ") ? xs.filter((x) => {
      return x.leaf.startsWith(__ladeAt(l.split(" "), 0));
    }).length : xs.length;
    rows.push([String(xs.length), l, String(subset.length), String(mean(subset)), String(ucb(subset, parent)), select(xs, leaves)].join("	"));
  }
  return rows;
}
export {
  Roll,
  mark,
  score,
  select,
  tree,
  update
};
