// out/index.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
var Count = Object.assign(function Count2(fields) {
  return { ...fields, __typename: "Count" };
}, { __tag: "Count" });
var Card = Object.assign(function Card2(fields) {
  return { ...fields, __typename: "Card" };
}, { __tag: "Card" });
var Task = Object.assign(function Task2(fields) {
  return { ...fields, __typename: "Task" };
}, { __tag: "Task" });
function bit(v, j) {
  return v.slice(j, j + 1);
}
function ones(v) {
  return v.split("1").length - 1 | 0;
}
function walk(v, t, out) {
  const k = v.length;
  for (const r of t.counts) {
    const seen = ones(v.slice(r.lo, r.hi));
    if (seen > r.n || seen + Math.max(0, r.hi - Math.max(k, r.lo)) < r.n) {
      return;
    }
  }
  if (k === t.ids.length) {
    out.push(v);
    return;
  }
  walk(v + "0", t, out);
  walk(v + "1", t, out);
}
function enumerate(t) {
  const out = [];
  walk("", t, out);
  return out;
}
function original(raw, id) {
  for (const line of raw.split("\n")) {
    if (line.startsWith(id + " ")) {
      return line;
    }
  }
  throw Error("missing " + id);
}
function observe(line, name) {
  if (line.slice(5).includes(name + "\u9053\uFF1A\u300C")) {
    return "1";
  } else {
    return "0";
  }
}
function make(raw, id, leaf) {
  const book = id < 10 ? "A" : id % 2 === 1 ? "B" : "C";
  const term = id < 10 ? __ladeAt(["\u884C\u8005", "\u516B\u6212", "\u4E09\u85CF", "\u884C\u8005", "\u516B\u6212", "\u884C\u8005"], id - 1) : id === 17 || id === 18 ? "\u516B\u6212" : id === 19 || id === 20 ? "\u6C99\u50E7" : "\u884C\u8005";
  const size = leaf.startsWith("small") ? 12 : 16;
  const n = leaf.includes("light") ? 3 : 5;
  const all = raw.trim().split("\n").filter((x) => {
    return x.slice(5).includes(term);
  });
  const fraction = id < 10 ? __ladeAt([0, 0.1, 0.25, 0.55, 0.6, 0.84], id - 1) : id <= 16 ? book === "B" ? 0.15 : 0.33 : 0.22;
  const start = Math.floor(fraction * (all.length - size | 0)) + (id >= 11 && id <= 16 ? Math.floor((id - 11) / 2) * 3 : 0);
  const part = all.slice(start, start + size);
  if (part.length !== size) {
    throw Error("short");
  }
  const ids = part.map((x) => {
    return x.slice(0, 4);
  });
  const truth = part.map((x) => {
    return observe(x, term);
  }).join("");
  let seed = 2123 + id * 109;
  const counts = [{ __typename: "Count", lo: 0, hi: size, n: ones(truth) }];
  let it = 0;
  while (counts.length < (n + 1 | 0)) {
    it = it + 1 | 0;
    if (it > 100) {
      throw Error("counts");
    }
    seed = seed * 48271 % 2147483647;
    const lo = seed % (size - 2 | 0);
    seed = seed * 48271 % 2147483647;
    const hi = lo + 2 + seed % (size - lo - 1);
    if (counts.filter((r) => {
      return r.lo === lo && r.hi === hi;
    }).length === 0) {
      counts.push({ __typename: "Count", lo, hi, n: ones(truth.slice(lo, hi)) });
    }
  }
  return { __typename: "Task", book, id, leaf, truth, card: { __typename: "Card", name: term, ids, counts } };
}
function keep(vs, j, b) {
  return vs.filter((v) => {
    return bit(v, j) === b;
  });
}
function possibilities(vs, j) {
  let n = 0;
  for (const v of vs) {
    if (bit(v, j) === "1") {
      n = n + 1 | 0;
    }
  }
  return n;
}
function open(vs, j) {
  const n = possibilities(vs, j);
  return n > 0 && n < vs.length;
}
export {
  Card,
  Count,
  Task,
  bit,
  enumerate,
  keep,
  make,
  observe,
  ones,
  open,
  original,
  possibilities
};
