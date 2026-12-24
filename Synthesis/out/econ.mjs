// out/econ.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
var Sample = Object.assign(function Sample2(fields) {
  return { ...fields, __typename: "Sample" };
}, { __tag: "Sample" });
function total(xs, key) {
  let n = 0;
  for (const x of xs) {
    if (key === "output") {
      n = n + x.output;
    }
    if (key === "input") {
      n = n + x.input;
    }
    if (key === "uncached") {
      n = n + x.uncached;
    }
    if (key === "thinking") {
      n = n + x.thinking;
    }
    if (key === "ms") {
      n = n + x.ms;
    }
    if (key === "correct") {
      n = n + x.correct;
    }
    if (key === "full") {
      n = n + x.full;
    }
    if (key === "find") {
      n = n + x.find;
    }
    if (key === "macro") {
      n = n + x.macro;
    }
    if (key === "calls") {
      n = n + x.calls;
    }
    if (key === "failed") {
      n = n + x.failed;
    }
    if (key === "ran") {
      n = n + x.ran;
    }
  }
  return n;
}
function totals(rows) {
  const cols = ["correct", "ran", "full", "find", "macro", "calls", "failed", "input", "uncached", "output", "thinking", "ms"];
  const out = ["phase	arm	sessions	" + cols.join("	")];
  for (const phase of ["pilot", "learn", "given", "hidden", "all"]) {
    for (const a of ["M", "T", "S", "D", "H", "P", "all"]) {
      const part = rows.filter((r) => {
        return (phase === "all" || r.phase === phase) && (a === "all" || r.arm === a);
      });
      if (part.length > 0) {
        out.push([phase, a, String(part.length), cols.map((key) => {
          return String(total(part, key));
        }).join("	")].join("	"));
      }
    }
  }
  return out;
}
function compare(rows, path) {
  const out = [path ? "phase	vs	step	book	saving	incrementalSetup	cumulativeNet	baseCorrect	newCorrect" : "phase	vs	saved	baseline	wins	B	C	quality	usedBoth	setup	net	pass"];
  for (const phase of ["given", "hidden"]) {
    const pairs = phase === "given" ? ["TM", "ST", "DS", "DM", "HD"] : ["DT", "PT", "DP"];
    for (const pair of pairs) {
      const a = pair.slice(0, 1);
      const b = pair.slice(1);
      const x = rows.filter((r) => {
        return r.phase === phase && r.arm === a;
      });
      const y = rows.filter((r) => {
        return r.phase === phase && r.arm === b;
      });
      if (x.length !== 6 || y.length !== 6) {
        continue;
      }
      const prep = total(rows.filter((r) => {
        return r.phase === "learn" && r.arm === a;
      }), "output");
      const savings = total(y, "output") - total(x, "output");
      const quality = total(x, "correct") >= total(y, "correct") && total(x, "full") >= total(y, "full");
      let wins = 0;
      let net = 0 - prep;
      let bookB = 0;
      let bookC = 0;
      for (const r of x) {
        const old = __ladeAt(y.filter((u) => {
          return u.i === r.i;
        }), 0);
        const gain = old.output - r.output;
        if (gain > 0) {
          wins = wins + 1 | 0;
        }
        net = net + gain;
        if (r.book === "B") {
          bookB = bookB + gain;
        } else {
          bookC = bookC + gain;
        }
        if (path) {
          out.push([phase, pair, String(r.i), r.book, String(gain), String(prep), String(net), String(old.correct), String(r.correct)].join("	"));
        }
      }
      const key = a === "H" ? "macro" : "find";
      const both = ["B", "C"].filter((v) => {
        return total(x.filter((r) => {
          return r.book === v && r.full === 1;
        }), key) > 0;
      }).length === 2;
      const passed = quality && wins >= 5 && 100 * savings >= 15 * total(y, "output") && bookB > 0 && bookC > 0 && (a === "T" || both) && net > 0;
      if (!path) {
        out.push([phase, pair, String(savings), String(total(y, "output")), String(wins), String(bookB), String(bookC), String(quality), String(both), String(prep), String(net), String(passed)].join("	"));
      }
    }
  }
  return out;
}
function repayment(rows) {
  const out = ["batches	subsets	repaid	minNet	maxNet"];
  const ds = rows.filter((r) => {
    return r.phase === "hidden" && r.arm === "P";
  });
  const setup = total(rows.filter((r) => {
    return r.phase === "learn" && r.arm === "P";
  }), "output");
  if (ds.length !== 6) {
    return out;
  }
  for (const size of [1, 2, 3, 4, 5, 6]) {
    let n = 0;
    let paid = 0;
    let lo = 1e8;
    let hi = -1e8 | 0;
    let bits = 1;
    while (bits < 64) {
      let b = bits;
      let count = 0;
      let gain = 0 - setup;
      for (const d of ds) {
        if (b % 2 === 1) {
          count = count + 1 | 0;
          gain = gain + total(rows.filter((r) => {
            return r.phase === "hidden" && r.arm === "T" && r.i === d.i;
          }), "output") - d.output;
        }
        b = Math.floor(b / 2);
      }
      if (count === size) {
        n = n + 1 | 0;
        if (gain > 0) {
          paid = paid + 1 | 0;
        }
        lo = Math.min(lo, gain);
        hi = Math.max(hi, gain);
      }
      bits = bits + 1 | 0;
    }
    out.push([String(size), String(n), String(paid), String(lo), String(hi)].join("	"));
  }
  return out;
}
export {
  Sample,
  compare,
  repayment,
  totals
};
