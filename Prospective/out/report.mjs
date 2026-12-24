// out/cost.ts
var Use = Object.assign(function Use2(fields) {
  return { ...fields, __typename: "Use" };
}, { __tag: "Use" });
function mean(xs) {
  let n = 0;
  for (const x of xs) {
    n = n + x;
  }
  return n / Math.max(1, xs.length);
}

// out/report.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
var EvalRow = Object.assign(function EvalRow2(fields) {
  return { ...fields, __typename: "EvalRow" };
}, { __tag: "EvalRow" });
var Outcome = Object.assign(function Outcome2(fields) {
  return { ...fields, __typename: "Outcome" };
}, { __tag: "Outcome" });
function total(v) {
  let t = 0;
  for (const n of v) {
    t = t + n;
  }
  return t;
}
function row(xs, label, ref) {
  const z = xs.filter((x) => {
    return x.label === label;
  });
  const b = xs.filter((x) => {
    return x.label === ref;
  });
  if (z.length !== 5 || b.length !== 5) {
    throw Error("Five schedules required");
  }
  const base = mean(b.map((x) => {
    return x.score;
  }));
  const score = mean(z.map((x) => {
    return x.score;
  }));
  const out = total(z.map((x) => {
    return x.output;
  }));
  const sent = total(z.map((x) => {
    return x.input;
  }));
  const uncached = total(z.map((x) => {
    return x.uncached;
  }));
  const saved = 1 - out / total(b.map((x) => {
    return x.output;
  }));
  let wins = 0;
  let cheaper = 0;
  for (const e of z) {
    const orig = __ladeAt(b.filter((x) => {
      return x.i === e.i;
    }), 0);
    if (e.score > orig.score + 1e-8) {
      wins = wins + 1 | 0;
    }
    if (e.output < orig.output) {
      cheaper = cheaper + 1 | 0;
    }
  }
  const avgInner = mean(z.map((x) => {
    return x.inner;
  }));
  const avgLast = mean(z.map((x) => {
    return x.last;
  }));
  const sub = total(z.map((x) => {
    return x.child;
  }));
  const calls = total(z.map((x) => {
    return x.calls;
  }));
  const paid = total(z.map((x) => {
    return x.k;
  }));
  const late = total(z.map((x) => {
    return x.late;
  }));
  const ms = total(z.map((x) => {
    return x.ms;
  }));
  return [label, ref, String(score), String(score - base), String(wins), String(cheaper), String(out), String(saved), String(out - sub), String(sub), String(sent), String(uncached), String(paid), String(calls - paid), String(ms), String(late), String(avgInner), String(avgLast), z.map((x) => {
    return String(x.k);
  }).join(",")].join("	");
}
function overview(xs) {
  const lines = ["case	reference	IoU	delta	wins	cheaper	output	fractionSaved	rootOut	childOut	input	uncached	rootCalls	childCalls	totalAgentMs	late	innerIoU	last45IoU	paidWindows"];
  for (const name of ["A", "B", "rule", "A_evidence"]) {
    lines.push(row(xs, name, "A"));
  }
  for (const name of ["rule", "B3", "B4", "B5", "B_evidence"]) {
    lines.push(row(xs, name, "B"));
  }
  lines.push(row(xs, "repeat", "rule"));
  lines.push(row(xs, "B_noDeadline", "A_noDeadline"));
  lines.push(row(xs, "rule_noDeadline", "B_noDeadline"));
  return lines;
}
function stages(xs) {
  const t = ["scope	A	B	rule	repeat	A_checked	B_checked	A_noDeadline	B_noDeadline	rule_noDeadline"];
  for (const i of [-1 | 0, 5, 6, 7, 8, 9]) {
    for (const k of [0, 1, 2, 3, 4, 5, 6]) {
      const s = xs.filter((x) => {
        return (i < 0 || x.i === i) && (k === 0 || x.scan > Math.imul(15, k - 1 | 0) && x.scan <= Math.imul(15, k));
      });
      const fields = [(i < 0 ? "all" : String(i)) + "/" + (k === 0 ? "all" : String(k))];
      for (const a of ["A", "B", "rule", "repeat", "A_evidence", "B_evidence", "A_noDeadline", "B_noDeadline", "rule_noDeadline"]) {
        const y = s.filter((x) => {
          return x.label === a;
        });
        if (y.length === 0) {
          throw Error("Missing scan block");
        }
        fields.push(String(mean(y.map((x) => {
          return x.reward;
        }))));
      }
      t.push(fields.join("	"));
    }
  }
  return t;
}
var Clock = Object.assign(function Clock2(fields) {
  return { ...fields, __typename: "Clock" };
}, { __tag: "Clock" });
function clockLine(rows, extra, already) {
  return ["checks", "decisionMs", "originalCompileAndRunMs", "continuationMs"].join("	") + "\n" + [String(total(rows.map((r) => {
    return r.visited;
  }))), String(total(rows.map((r) => {
    return r.ms;
  }))), String(total(already)), String(total(extra))].join("	");
}
export {
  Clock,
  EvalRow,
  Outcome,
  clockLine,
  overview,
  stages
};
