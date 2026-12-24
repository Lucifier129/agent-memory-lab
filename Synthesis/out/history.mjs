// out/lib.ts
function words(s) {
  return s.split("	").join(" ").split(" ").filter((x) => {
    return x !== "";
  });
}

// out/core.ts
function ops() {
  return ["A &", "A -", "C &", "C -", "#1:2", "#2:2", "@1:2", "@1:3", "@-2:-1", "@1:3:2"];
}
var Example = Object.assign(function Example2(fields) {
  return { ...fields, __typename: "Example" };
}, { __tag: "Example" });

// out/history.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function encode(expr) {
  const ws = words(expr);
  let out = "";
  let i = 0;
  while (i < ws.length) {
    const size = __ladeAt(ws, i) === "A" || __ladeAt(ws, i) === "C" ? 2 : 1;
    const op = ws.slice(i, i + size | 0).join(" ");
    let k = 0;
    for (const x of ops()) {
      if (x === op) {
        break;
      }
      k = k + 1 | 0;
    }
    if (k >= 10) {
      return "";
    }
    out = out + String(k);
    i = i + size | 0;
  }
  return out;
}
function accept(past, answer) {
  const out = [];
  for (const row of answer.trim().split("\n")) {
    const h = words(row.trim()).join(" ");
    const e = encode(h);
    if (e.length >= 2 && past.filter((x) => {
      return (" " + x + " ").includes(" " + h + " ");
    }).length > 0 && out.length < 4 && !out.includes(h)) {
      out.push(h);
    }
  }
  return out;
}
export {
  accept,
  encode
};
