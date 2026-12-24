// out/lib.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function rankBits(bits, start, step2) {
  if (!(start >= 1 && step2 >= 1 && start % 1 === 0 && step2 % 1 === 0)) {
    return "ERR rank";
  }
  let i = 0;
  let rank = 0;
  let out = "";
  while (i < bits.length) {
    const hit = bits.slice(i, i + 1 | 0) === "1";
    if (hit) {
      rank = rank + 1 | 0;
    }
    if (hit && rank >= start && (rank - start) % step2 === 0) {
      out = out + "1";
    } else {
      out = out + "0";
    }
    i = i + 1 | 0;
  }
  return out;
}
function windowBits(bits, left, right, minHits) {
  const sums = [0];
  let i = 0;
  while (i < bits.length) {
    sums.push(__ladeAt(sums, i) + Number(bits.slice(i, i + 1 | 0)));
    i = i + 1 | 0;
  }
  i = 0;
  let out = "";
  while (i < bits.length) {
    let a = i + left;
    let b = i + right + 1;
    if (a < 0) {
      a = 0;
    }
    if (b > bits.length) {
      b = bits.length;
    }
    if (b > a && __ladeAt(sums, b) - __ladeAt(sums, a) >= minHits) {
      out = out + "1";
    } else {
      out = out + "0";
    }
    i = i + 1 | 0;
  }
  return out;
}
function combine(a, b, op) {
  let i = 0;
  let out = "";
  while (i < a.length) {
    const x = a.slice(i, i + 1 | 0) === "1";
    const y = b.slice(i, i + 1 | 0) === "1";
    if (op === "!" && !x || op === "&" && x && y || op === "+" && (x || y) || op === "-" && x && !y || op === "^" && x !== y) {
      out = out + "1";
    } else {
      out = out + "0";
    }
    i = i + 1 | 0;
  }
  return out;
}

// out/core.ts
function __ladeArrayIndex2(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt2(xs, index) {
  return __ladeArrayIndex2(index) ? xs[index] : void 0;
}
function ops() {
  return ["A &", "A -", "C &", "C -", "#1:2", "#2:2", "@1:2", "@1:3", "@-2:-1", "@1:3:2"];
}
function pieces(code) {
  let s = "B";
  let i = 0;
  while (i < code.length) {
    s = s + " " + __ladeAt2(ops(), Number(code.slice(i, i + 1 | 0)));
    i = i + 1 | 0;
  }
  return s;
}
var Example = Object.assign(function Example2(fields) {
  return { ...fields, __typename: "Example" };
}, { __tag: "Example" });
function step(s, d, e) {
  if (d < 4) {
    return combine(s, d < 2 ? e.a : e.c, d % 2 === 0 ? "&" : "-");
  }
  if (d < 6) {
    return rankBits(s, d - 3, 2);
  }
  if (d === 8) {
    return windowBits(s, -2 | 0, -1 | 0, 1);
  }
  return windowBits(s, 1, d === 6 ? 2 : 3, d === 9 ? 2 : 1);
}
function fits(code, es) {
  for (const e of es) {
    let s = e.b;
    let i = 0;
    while (i < code.length) {
      s = step(s, Number(code.slice(i, i + 1 | 0)), e);
      i = i + 1 | 0;
    }
    if (s !== e.y) {
      return false;
    }
  }
  return true;
}

// out/engine.ts
var Pool = Object.assign(function Pool2(fields) {
  return { ...fields, __typename: "Pool" };
}, { __tag: "Pool" });
function indexed(w, plans) {
  return plans.trim().split("\n").filter((c) => {
    return c.length === w + 3;
  });
}
function shorten(expr, history) {
  let s = " " + expr + " ";
  let k = 0;
  for (const h of history) {
    k = k + 1 | 0;
    s = s.split(" " + h + " ").join(" ~" + String(k) + " ");
  }
  return s.trim();
}
function candidates(es, codes, history) {
  const a = [];
  const b = [];
  for (const code of codes) {
    if (fits(code, es)) {
      const s = pieces(code);
      const t = shorten(s, history);
      if (s !== t) {
        a.push(t);
      } else {
        b.push(s);
      }
    }
  }
  return a.concat(b);
}

// out/bag.ts
function bag(code) {
  let s = "";
  let d = 0;
  while (d < 10) {
    let n = code.split(String(d)).length - 1 | 0;
    while (n > 0) {
      s = s + String(d);
      n = n - 1 | 0;
    }
    d = d + 1 | 0;
  }
  return s;
}
function discover(b, es, plans) {
  const codes = indexed(b.length - 3 | 0, plans).filter((c) => {
    return bag(c) === b;
  });
  return candidates(es, codes, []);
}
export {
  bag,
  discover
};
