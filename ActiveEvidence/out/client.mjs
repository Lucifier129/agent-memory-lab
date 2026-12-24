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
function keep(vs, j, b) {
  return vs.filter((v) => {
    return bit(v, j) === b;
  });
}

// out/state.ts
var Step = Object.assign(function Step2(fields) {
  return { ...fields, __typename: "Step" };
}, { __tag: "Step" });
var State = Object.assign(function State2(fields) {
  return { ...fields, __typename: "State" };
}, { __tag: "State" });

// out/oracle.ts
var Value = Object.assign(function Value2(fields) {
  return { ...fields, __typename: "Value" };
}, { __tag: "Value" });
function entropy(n, k) {
  if (k === 0 || k === n) {
    return 0;
  }
  const p = k / n;
  return (0 - p * Math.log(p) - (1 - p) * Math.log(1 - p)) / Math.log(2);
}

// out/client.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
var Ask = Object.assign(function Ask2(fields) {
  return { ...fields, __typename: "Ask" };
}, { __tag: "Ask" });
function ask(t, s, j) {
  if (j < 0 || j >= t.ids.length || s.answer !== "") {
    throw Error("invalid probe");
  }
  const a = keep(s.values, j, "0");
  const b = keep(s.values, j, "1");
  if (a.length === 0 || b.length === 0) {
    throw Error("probe is not discriminatory");
  }
  return { __typename: "Ask", id: __ladeAt(t.ids, j), j, size: s.values.length, positive: b.length, information: entropy(s.values.length, b.length), ifYesReject: __ladeAt(a, 0), ifNoReject: __ladeAt(b, 0) };
}
function commit(book, t, s) {
  if (s.values.length !== 1 || s.answer !== __ladeAt(s.values, 0)) {
    throw Error("not uniquely identified");
  }
  const rows = [];
  let j = 0;
  for (const id of t.ids) {
    const ev = s.log.filter((e) => {
      return e.id === id;
    });
    const text = ev.length === 0 ? "" : __ladeAt(ev, 0).quote.slice(5);
    rows.push([book, t.name, id, bit(s.answer, j), text].join("	"));
    j = j + 1 | 0;
  }
  return rows;
}
export {
  Ask,
  ask,
  commit
};
