// out/input.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function rows(prompts) {
  const out = [];
  let scan = 0;
  for (const p of prompts) {
    scan = scan + 1 | 0;
    for (const s of p.split("\n")) {
      if (s.includes(" | freq: ") && s.includes(" | width: ")) {
        const f = __ladeAt(__ladeAt(s.split(" | freq: "), 1).split(" MHz"), 0);
        const w = __ladeAt(__ladeAt(s.split(" | width: "), 1).split(" MHz"), 0);
        const power = __ladeAt(__ladeAt(s.split(" | power: "), 1).split(" dBm"), 0);
        out.push([String(scan), f, w, power].join("	"));
      }
    }
  }
  return out;
}
var Entry = Object.assign(function Entry2(fields) {
  return { ...fields, __typename: "Entry" };
}, { __tag: "Entry" });
function decode(lines) {
  const out = [];
  for (const s of lines) {
    const f = s.split("	");
    if (f.length !== 4 || !(__ladeAt(f, 2) === "1" || __ladeAt(f, 2) === "0") || !(Math.abs(Number(__ladeAt(f, 0))) < 1e5 && Math.abs(Number(__ladeAt(f, 1))) < 1e5 && Math.abs(Number(__ladeAt(f, 3))) < 1e5)) {
      throw Error("need tab separated center width 1/0 power");
    }
    out.push({ __typename: "Entry", center_freq: Number(__ladeAt(f, 0)), bandwidth: Number(__ladeAt(f, 1)), currently_active: __ladeAt(f, 2) === "1", estimated_power: Number(__ladeAt(f, 3)) });
  }
  return out;
}
export {
  Entry,
  decode,
  rows
};
