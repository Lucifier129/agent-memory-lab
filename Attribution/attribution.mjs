// attribution.ts
var PairRow = Object.assign(function PairRow2(fields) {
  return { ...fields, __typename: "PairRow" };
}, { __tag: "PairRow" });
function frac(a, b) {
  if (b <= 0) {
    return "NA";
  } else {
    return String(a / b);
  }
}
function line(rs, label, equal) {
  let n = 0;
  let d = 0;
  let g = 0;
  let clock = 0;
  let base = 0;
  let fresh = 0;
  let always = 0;
  let repair = 0;
  let unlim = 0;
  for (const x of rs) {
    const w = equal ? 1 / x.n : 1;
    n = n + x.n;
    d = d + w * x.n;
    base = base + w * x.repeat;
    clock = clock + w * x.clock;
    fresh = fresh + w * x.full;
    always = always + w * x.refresh;
    repair = repair + w * x.repair;
    unlim = unlim + w * x.noLimits;
    g = g + w * x.programNoLimits;
  }
  return [label, String(n), String(base / d), String(clock / d), String(fresh / d), String(always / d), String((clock - base) / d), String((fresh - clock) / d), String((fresh - base) / d), frac(fresh - base, always - base), frac(fresh - base, repair - base), frac(g, unlim)].join("	");
}
function summary(rs) {
  const xs = ["scope	postCutScans	repeat	frozenInput	newInput	refresh	clockMinusRepeat	newMinusFrozen	newMinusRepeat	shareOriginal	shareWithoutRunnerTimeout	shareWithoutEitherTimeout"];
  xs.push(line(rs, "all", false));
  xs.push(line(rs, "equalOrder", true));
  for (const r of rs) {
    xs.push(line(rs.filter((q) => {
      return q.i !== r.i;
    }), "omit" + String(r.i), false));
    xs.push(line([r], "order" + String(r.i), false));
  }
  return xs;
}
export {
  PairRow,
  summary
};
