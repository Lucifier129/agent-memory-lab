// exp/augmented.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet(xs, index, value) {
  if (__ladeArrayIndex(index)) {
    xs[index] = value;
  }
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function pat(left, mid, words) {
  return { __typename: "Pattern", left, mid, words: words.split("|") };
}
function patterns() {
  return [pat("The name of the current head of state in ", " is ", "head of state|president|leader|ruler|governed|monarch"), pat("The name of the current head of the ", " government is ", "head|government|leader|mayor|prime minister"), pat("The headquarters of ", " is located in the city of ", "headquarters|headquartered|based|city"), pat("The type of music that ", " plays is ", "music|genre|style"), pat("The company that produced ", " is ", "company|produc|manufactur|made"), pat("The univeristy where ", " was educated is ", "universi|educat|school|study|studied|college|attend"), pat("The Prime Minister of ", " is ", "prime minister|government|leader"), pat("The origianl broadcaster of ", " is ", "network|broadcast|channel|air"), pat("The official language of ", " is ", "official|language|spoken|speak"), pat("The chief executive officer of ", " is ", "chief|executive|ceo|head"), pat("The chairperson of ", " is ", "chair|leader|head"), pat("The director of ", " is ", "director|manager|directed|head"), pat("The capital of ", " is ", "capital"), pat("The author of ", " is ", "author|wrote|writer|written"), pat("", " was founded in the city of ", "founded|established|formed|city"), pat("", " was founded by ", "founder|founded|established|establisher|started"), pat("", " was created in the country of ", "country|created|origin|come from|comes from"), pat("", " was created by ", "created|creator|invented|made"), pat("", " was born in the city of ", "born|birth|birthplace"), pat("", " died in the city of ", "died|pass away|passed away|death|die "), pat("", " is located in the continent of ", "continent"), pat("", " is a citizen of ", "citizen|nationality|country|national"), pat("", " worked in the city of ", "work|city|employed"), pat("", " speaks the language of ", "language|speak|spoken|spoke"), pat("", " is married to ", "marri|spouse|wife|husband|partner"), pat("", " was performed by ", "perform|sang|singer|recorded"), pat("", " is employed by ", "employ|work|company"), pat("", " plays the position of ", "position|role"), pat("", " is associated with the sport of ", "sport|play"), pat("", " is famous for ", "famous|known|notable|renowned|best-known"), pat("", " works in the field of ", "field|profession|job|occupation|career|work|living"), pat("", " is affiliated with the religion of ", "religio|faith|belief|belongs|follow"), pat("", " was developed by ", "develop|company|created"), pat("", " was written in the language of ", "language|written|write"), pat("", "'s child is ", "child|son|daughter")];
}
function parse(s, rules) {
  let i = 0;
  for (const r of rules) {
    if (s.startsWith(r.left)) {
      const k = s.indexOf(r.mid);
      if (k > r.left.length) {
        return { __typename: "Parsed", subject: s.slice(r.left.length, k), rel: i, at: k + r.mid.length };
      }
    }
    i = i + 1 | 0;
  }
  return { __typename: "Parsed", subject: "", rel: -1 | 0, at: 0 };
}
function replace(xs, e, first) {
  let i = 0;
  while (i < xs.length) {
    if (__ladeAt(xs, i).rel === e.rel) {
      if (!first) {
        __ladeSet(xs, i, e);
      }
      return;
    }
    i = i + 1 | 0;
  }
  xs.push(e);
}
function edge(s, p, wiki) {
  if (wiki) {
    return { __typename: "Edge", rel: p.rel, dst: s, at: p.at };
  } else {
    return { __typename: "Edge", rel: p.rel, dst: s.slice(p.at), at: 0 };
  }
}
function build(lines, mode, threshold) {
  const m = { __typename: "Index", rules: patterns(), raw: /* @__PURE__ */ new Map(), wiki: /* @__PURE__ */ new Map(), cache: /* @__PURE__ */ new Map(), seen: /* @__PURE__ */ new Map(), mode, threshold, counts: [0, 0, 0, 0, 0, 0] };
  for (const line of lines) {
    if (line.length > 0 && line.endsWith(".")) {
      const s = line.slice(line.indexOf(". ") + 2, line.length - 1 | 0);
      const p = parse(s, m.rules);
      (() => {
        const \u03BBbase_3977 = m.counts;
        const \u03BBold_3977 = __ladeAt(\u03BBbase_3977, 0);
        __ladeSet(\u03BBbase_3977, 0, \u03BBold_3977 + 1);
      })();
      if (p.rel >= 0) {
        const key = p.subject;
        if (mode === "raw") {
          const xs = m.raw.get(key);
          if (xs == null) {
            m.raw.set(key, [s]);
          } else {
            xs.push(s);
          }
        } else {
          const es = m.wiki.get(key);
          const e = edge(s, p, mode === "wiki");
          if (es == null) {
            m.wiki.set(key, [e]);
          } else {
            replace(es, e, mode === "first");
          }
        }
      } else {
        (() => {
          const \u03BBbase_4318 = m.counts;
          const \u03BBold_4318 = __ladeAt(\u03BBbase_4318, 1);
          __ladeSet(\u03BBbase_4318, 1, \u03BBold_4318 + 1);
        })();
      }
    }
  }
  return m;
}
function resolve(m, key) {
  (() => {
    const \u03BBbase_4388 = m.counts;
    const \u03BBold_4388 = __ladeAt(\u03BBbase_4388, 2);
    __ladeSet(\u03BBbase_4388, 2, \u03BBold_4388 + 1);
  })();
  if (m.mode === "code" || m.mode === "first") {
    return m.wiki.get(key) ?? [];
  }
  if (m.threshold > 0) {
    const old = m.cache.get(key);
    if (old != null) {
      (() => {
        const \u03BBbase_4540 = m.counts;
        const \u03BBold_4540 = __ladeAt(\u03BBbase_4540, 3);
        __ladeSet(\u03BBbase_4540, 3, \u03BBold_4540 + 1);
      })();
      return old;
    }
  }
  const res = [];
  if (m.mode === "raw") {
    const lines = m.raw.get(key);
    if (lines != null) {
      for (const s of lines) {
        const p = parse(s, m.rules);
        replace(res, edge(s, p, false), false);
        (() => {
          const \u03BBbase_4756 = m.counts;
          const \u03BBold_4756 = __ladeAt(\u03BBbase_4756, 4);
          __ladeSet(\u03BBbase_4756, 4, \u03BBold_4756 + 1);
        })();
      }
    }
  } else {
    const es = m.wiki.get(key);
    if (es != null) {
      for (const e of es) {
        res.push({ __typename: "Edge", rel: e.rel, dst: e.dst.slice(e.at), at: 0 });
        (() => {
          const \u03BBbase_4900 = m.counts;
          const \u03BBold_4900 = __ladeAt(\u03BBbase_4900, 4);
          __ladeSet(\u03BBbase_4900, 4, \u03BBold_4900 + 1);
        })();
      }
    }
  }
  if (m.threshold > 0 && res.length > 0) {
    let n = 1;
    if (m.threshold > 1) {
      n = (m.seen.get(key) ?? 0) + 1;
      m.seen.set(key, n);
    }
    if (n >= m.threshold) {
      m.cache.set(key, res);
      (() => {
        const \u03BBbase_5084 = m.counts;
        const \u03BBold_5084 = __ladeAt(\u03BBbase_5084, 5);
        __ladeSet(\u03BBbase_5084, 5, \u03BBold_5084 + 1);
      })();
    }
  }
  return res;
}
function has(m, s) {
  if (m.mode === "raw") {
    return m.raw.has(s);
  } else {
    return m.wiki.has(s);
  }
}
function anchor(m, q) {
  const tokens = q.split(" ");
  let best = "";
  let i = 0;
  while (i < tokens.length) {
    let j = i;
    let phrase = "";
    while (j < tokens.length) {
      if (j > i) {
        phrase = phrase + " ";
      }
      phrase = phrase + __ladeAt(tokens, j);
      let word = phrase;
      if (word.endsWith("'s")) {
        word = word.slice(0, word.length - 2 | 0);
      }
      if (word.endsWith(",") || word.endsWith("?")) {
        word = word.slice(0, word.length - 1 | 0);
      }
      if (word.startsWith('"') && word.endsWith('"')) {
        word = word.slice(1, word.length - 1 | 0);
      }
      if (word.length > best.length && has(m, word)) {
        best = word;
      }
      j = j + 1 | 0;
    }
    i = i + 1 | 0;
  }
  return best;
}
function walk(m, q, start, multi, used, path) {
  let best = { __typename: "Choice", value: "", score: -999 | 0, path };
  for (const e of resolve(m, start)) {
    if (!used.includes(e.rel)) {
      let points = -1.25;
      for (const word of __ladeAt(m.rules, e.rel).words) {
        if (q.includes(word)) {
          points = Math.max(points, 1 + Math.min(10, word.length) * 0.12);
        }
      }
      const route = path + "/" + String(e.rel);
      if ((!multi || used.length > 0) && points > best.score) {
        best = { __typename: "Choice", value: e.dst, score: points, path: route };
      }
      if (multi && used.length < 3 && has(m, e.dst)) {
        const next = used.slice(0);
        next.push(e.rel);
        const c = walk(m, q, e.dst, multi, next, route);
        if (c.value !== "" && c.score + points > best.score) {
          best = { __typename: "Choice", value: c.value, score: c.score + points, path: c.path };
        }
      }
    }
  }
  return best;
}
function solve(m, q, multi) {
  const a = anchor(m, q);
  if (a === "") {
    return { __typename: "Choice", value: "", score: -999 | 0, path: "" };
  }
  return walk(m, q.toLowerCase(), a, multi, [], "");
}
function bound(sum, count, total) {
  if (count === 0) {
    return 1e4;
  }
  return sum / count + 0.09 * Math.sqrt(Math.log(total + 1) / count);
}
function selectArm(values, visits) {
  let family = 0;
  let top = -1;
  let total = 0;
  for (const n of visits) {
    total += n;
  }
  for (const base of [0, 3]) {
    const n = __ladeAt(visits, base) + __ladeAt(visits, base + 1 | 0) + __ladeAt(visits, base + 2 | 0);
    const s = __ladeAt(values, base) + __ladeAt(values, base + 1 | 0) + __ladeAt(values, base + 2 | 0);
    const u = bound(s, n, total);
    if (u > top) {
      top = u;
      family = base;
    }
  }
  let which = family;
  let best = -1;
  const parent = __ladeAt(visits, family) + __ladeAt(visits, family + 1 | 0) + __ladeAt(visits, family + 2 | 0);
  for (const offset of [0, 1, 2]) {
    const j = family + offset | 0;
    const u = bound(__ladeAt(values, j), __ladeAt(visits, j), parent);
    if (u > best) {
      best = u;
      which = j;
    }
  }
  return which;
}
function reward(baseTime, time) {
  return baseTime / (baseTime + time);
}
function selectFinal(values, visits) {
  let i = 0;
  let j = 0;
  while (i < 6) {
    if (__ladeAt(visits, i) > 0 && __ladeAt(values, i) / __ladeAt(visits, i) > __ladeAt(values, j) / __ladeAt(visits, j)) {
      j = i;
    }
    i = i + 1 | 0;
  }
  return j;
}
function visit(m, s, d, seen, values) {
  for (const e of resolve(m, s)) {
    if (!seen.includes(e.rel)) {
      if (d >= 2 && !values.includes(e.dst)) {
        values.push(e.dst);
      }
      if (d < 4 && has(m, e.dst)) {
        const next = seen.slice(0);
        next.push(e.rel);
        visit(m, e.dst, d + 1, next, values);
      }
    }
  }
}
function inspect(m, q) {
  const out = [];
  const s = anchor(m, q);
  if (s !== "") {
    visit(m, s, 1, [], out);
  }
  return out;
}
export {
  build,
  inspect,
  reward,
  selectArm,
  selectFinal,
  solve
};
