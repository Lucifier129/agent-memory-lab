// out/text.ts
function tag(n) {
  return "Q" + (n < 10 ? "00" : n < 100 ? "0" : "") + String(n);
}

// out/receipt.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
var Evidence = Object.assign(function Evidence2(fields) {
  return { ...fields, __typename: "Evidence" };
}, { __tag: "Evidence" });
function justify(turns, jobs, answers) {
  if (answers.length !== jobs.length) {
    throw Error("wrong row count");
  }
  const out = [];
  let i = 0;
  for (const answer of answers) {
    const refs = [];
    const fields = __ladeAt(jobs, i).split("	");
    let last = 0;
    if (answer !== "-") {
      for (const pair of answer.split(",")) {
        const ids = pair.split("-");
        if (ids.length !== 2) {
          throw Error("expected Qnnn-Qnnn");
        }
        const a = Number(__ladeAt(ids, 0).slice(1));
        const b = Number(__ladeAt(ids, 1).slice(1));
        if (!(a >= Number(__ladeAt(fields, 0)) && a > last && a < b && b <= Number(__ladeAt(fields, 1)) && b - a <= Number(__ladeAt(fields, 4)) && __ladeAt(ids, 0) === tag(a) && __ladeAt(ids, 1) === tag(b) && a % 1 === 0 && b % 1 === 0)) {
          throw Error("invalid pair " + pair);
        }
        refs.push(__ladeAt(turns, a - 1));
        refs.push(__ladeAt(turns, b - 1));
        last = a;
      }
    }
    out.push({ __typename: "Evidence", rule: __ladeAt(jobs, i), pairs: answer, refs });
    i = i + 1 | 0;
  }
  return out;
}
export {
  Evidence,
  justify
};
