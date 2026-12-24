// out/index.ts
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
function observe(line, name) {
  if (line.slice(5).includes(name + "\u9053\uFF1A\u300C")) {
    return "1";
  } else {
    return "0";
  }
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

// out/state.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
var Step = Object.assign(function Step2(fields) {
  return { ...fields, __typename: "Step" };
}, { __tag: "Step" });
var State = Object.assign(function State2(fields) {
  return { ...fields, __typename: "State" };
}, { __tag: "State" });
function start(card) {
  const values = enumerate(card);
  const log = [];
  return { __typename: "State", values, log, answer: values.length === 1 ? __ladeAt(values, 0) : "" };
}
function add(t, s, j, line) {
  if (j < 0 || j >= t.ids.length || j % 1 !== 0 || !line.startsWith(__ladeAt(t.ids, j) + " ")) {
    throw Error("block");
  }
  const pre = s.values.length;
  const yes = possibilities(s.values, j);
  if (yes === 0 || yes === pre) {
    throw Error("not disputed");
  }
  const b = observe(line, t.name);
  const values = keep(s.values, j, b);
  const post = values.length;
  const log = s.log.concat([{ __typename: "Step", j, id: __ladeAt(t.ids, j), pre, yes, post, b, quote: line }]);
  return { __typename: "State", values, log, answer: post === 1 ? __ladeAt(values, 0) : "" };
}
function show(t, s, full) {
  const out = ["target " + t.name + "\u9053\uFF1A\u300C   alternatives " + String(s.values.length)];
  if (full) {
    for (const r of t.counts) {
      out.push(__ladeAt(t.ids, r.lo) + ".." + __ladeAt(t.ids, r.hi - 1) + "=" + String(r.n));
    }
    let j = 0;
    const split = [];
    for (const id of t.ids) {
      split.push(id + ":" + String(possibilities(s.values, j)));
      j = j + 1 | 0;
    }
    out.push("positive counts " + split.join(" "));
    if (s.values.length <= 16) {
      out.push(s.values.join(" "));
    }
  }
  if (s.answer !== "") {
    out.push("answer " + s.answer);
  }
  return out.join("\n");
}
function summary(step, name) {
  const row = step.quote;
  const k = row.indexOf(name + "\u9053\uFF1A\u300C");
  const at = k >= 0 ? k : row.indexOf(name);
  return [step.id, step.b, String(step.pre) + ">" + String(step.post), row.slice(Math.max(5, at - 5), at + 15)].join(" ");
}
export {
  State,
  Step,
  add,
  show,
  start,
  summary
};
