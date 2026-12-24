// out/lib.ts
function blocks(raw, lo, hi) {
  const rows = [];
  for (const line of raw.split("\n")) {
    if (line !== "") {
      const n = Number(line.slice(1, 4));
      if (n >= lo && n <= hi) {
        rows.push(line);
      }
    }
  }
  return rows;
}
function words(s) {
  return s.split("	").join(" ").split(" ").filter((x) => {
    return x !== "";
  });
}
function literals(rows, group) {
  const terms = group.split("|");
  let bits = "";
  for (const row of rows) {
    const body = row.slice(5);
    let bit = "0";
    for (const t of terms) {
      if (t !== "" && body.includes(t)) {
        bit = "1";
      }
    }
    bits = bits + bit;
  }
  return bits;
}

// out/core.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function desc(d) {
  return __ladeAt(["\u4FDD\u7559\u542B A \u7684\u5757", "\u53BB\u6389\u542B A \u7684\u5757", "\u4FDD\u7559\u542B C \u7684\u5757", "\u53BB\u6389\u542B C \u7684\u5757", "\u53D6\u5F53\u524D\u547D\u4E2D\u5217\u8868\u7684\u7B2C 1\u30013\u30015\u2026\u2026\u9879", "\u53D6\u5F53\u524D\u547D\u4E2D\u5217\u8868\u7684\u7B2C 2\u30014\u30016\u2026\u2026\u9879", "\u6539\u53D6\u540E\u4E24\u5757\u5185\u5B58\u5728\u5F53\u524D\u547D\u4E2D\u7684\u6240\u6709\u8D77\u70B9", "\u6539\u53D6\u540E\u4E09\u5757\u5185\u5B58\u5728\u5F53\u524D\u547D\u4E2D\u7684\u6240\u6709\u8D77\u70B9", "\u6539\u53D6\u524D\u4E24\u5757\u5185\u5B58\u5728\u5F53\u524D\u547D\u4E2D\u7684\u6240\u6709\u8D77\u70B9", "\u6539\u53D6\u540E\u4E09\u5757\u5185\u81F3\u5C11\u4E24\u5757\u5C5E\u4E8E\u5F53\u524D\u96C6\u5408\u7684\u6240\u6709\u8D77\u70B9"], d);
}
var Example = Object.assign(function Example2(fields) {
  return { ...fields, __typename: "Example" };
}, { __tag: "Example" });
function example(lines, row, y) {
  const w = words(row);
  return { __typename: "Example", a: literals(lines, __ladeAt(w, 0)), b: literals(lines, __ladeAt(w, 1)), c: literals(lines, __ladeAt(w, 2)), y };
}

// out/cases.ts
function __ladeArrayIndex2(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt2(xs, index) {
  return __ladeArrayIndex2(index) ? xs[index] : void 0;
}
var Problem = Object.assign(function Problem2(fields) {
  return { ...fields, __typename: "Problem" };
}, { __tag: "Problem" });
function has(row, w) {
  for (const x of w.split("|")) {
    if (row.slice(5).includes(x)) {
      return true;
    }
  }
  return false;
}
function oracle(lines, code, row) {
  const cols = words(row);
  let hits = [];
  let n = 0;
  for (const l of lines) {
    if (has(l, __ladeAt2(cols, 1))) {
      hits.push(n);
    }
    n = n + 1 | 0;
  }
  let j = 0;
  while (j < code.length) {
    const d = Number(code.slice(j, j + 1 | 0));
    let next = [];
    let k2 = 0;
    if (d < 6) {
      for (const h of hits) {
        if (d < 4) {
          if (has(__ladeAt2(lines, h), __ladeAt2(cols, d < 2 ? 0 : 2)) === (d % 2 === 0)) {
            next.push(h);
          }
        } else {
          if ((k2 % 2 | 0) === d - 4) {
            next.push(h);
          }
        }
        k2 = k2 + 1 | 0;
      }
    } else {
      while (k2 < lines.length) {
        let cnt = 0;
        for (const h of hits) {
          const gap = d === 8 ? k2 - h : h - k2;
          if (gap > 0 && gap <= (d === 6 || d === 8 ? 2 : 3)) {
            cnt = cnt + 1 | 0;
          }
        }
        if (cnt >= (d === 9 ? 2 : 1)) {
          next.push(k2);
        }
        k2 = k2 + 1 | 0;
      }
    }
    hits = next;
    j = j + 1 | 0;
  }
  let bits = "";
  let k = 0;
  for (const l of lines) {
    bits = bits + (hits.includes(k) ? "1" : "0");
    k = k + 1 | 0;
  }
  return bits;
}
function shape(i, leaf) {
  const one = ["3506", "4603", "1528", "2517", "6034", "8412", "3560", "2461", "0563", "5630", "1527", "7315"];
  const two = ["35607", "46083", "15983", "25176", "60348", "84129", "35680", "24671", "07583", "57360", "15297", "73165"];
  const ix = i <= 6 ? i - 1 : 6 + i - 11;
  if (leaf.startsWith("one")) {
    return __ladeAt2(one, ix);
  }
  return __ladeAt2(two, ix);
}
function make(i, leaf, book, raw, terms) {
  const code = shape(i, leaf);
  const lo = 1 + i % 7;
  const hi = (book === "B" ? 102 : 177) - i % 9;
  const lines = blocks(raw, lo, hi);
  let rule = "\u4ECE\u542B B \u7684\u5757\u96C6\u5408\u5F00\u59CB";
  let j = 0;
  while (j < code.length) {
    rule = rule + "\uFF0C\u518D" + desc(Number(code.slice(j, j + 1 | 0)));
    j = j + 1 | 0;
  }
  let seed = 8039 + i * 97;
  const names = terms.trim().split("\n");
  const examples = [];
  const rows = [];
  const demo = [];
  const answers = [];
  const count = leaf.includes("few") ? 1 : 3;
  let tries = 0;
  while (rows.length < 5) {
    const group = [];
    while (group.length < 3) {
      seed = seed * 48271 % 2147483647;
      const t = __ladeAt2(names, Math.floor(names.length * seed / 2147483647));
      if (!group.includes(t)) {
        group.push(t);
      }
    }
    const r = group.join(" ");
    const y = oracle(lines, code, r);
    tries = tries + 1 | 0;
    if (tries > 2e3) {
      throw Error("insufficient cases " + String(i));
    }
    if (demo.includes(r) || rows.includes(r) || rows.length < 4 && !y.includes("1")) {
      continue;
    }
    if (demo.length < count) {
      demo.push(r);
      examples.push(example(lines, r, y));
    } else {
      rows.push(r);
      answers.push(y);
    }
  }
  const publicText = [String(lo), String(hi), String(code.length - 3 | 0), rows.join("\n"), demo.join("\n"), examples.map((e) => {
    return e.y;
  }).join("\n")].join("\n--\n");
  return { __typename: "Problem", i, book, leaf, code, lo, hi, rule, demo, examples, rows, answers, publicText };
}
export {
  Problem,
  make,
  oracle,
  shape
};
