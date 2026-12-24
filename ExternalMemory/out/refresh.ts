import { mean } from "./cost.js";

export type Revision = {
  readonly __typename: "Revision";
  readonly i: number;
  readonly arm: string;
  readonly k: number;
  readonly same: boolean;
  readonly prior: number[];
  readonly current: number[];
  readonly reported: number[];
  readonly cost: number;
};

export const Revision = Object.assign(function Revision(fields: Omit<Revision, "__typename">): Revision {
  return { ...fields, __typename: "Revision" as const };
}, { __tag: "Revision" as const });

export function summary(xs: Revision[], name: string): string {
  if (name === "") {
    return "scope\tn\tsameSource\tbetter\tworse\tunchangedReward\tmeanPrior\tmeanCurrent\tmeanTimed\tmeanLift\toutput";
  }
  const after = xs.map((x: Revision) => {
  return mean(x.current);
});
  const before = xs.map((x: Revision) => {
  return mean(x.prior);
});
  const timed = xs.map((x: Revision) => {
  return mean(x.reported);
});
  const improved = xs.filter((x: Revision) => {
  return mean(x.current) > mean(x.prior);
}).length;
  const worse = xs.filter((x: Revision) => {
  return mean(x.current) < mean(x.prior);
}).length;
  const unchanged = xs.filter((x: Revision) => {
  return x.same;
}).length;
  let total: number = 0;
  for (const x of xs) {
    total = total + x.cost;
  }
  return [name, String(xs.length), String(unchanged), String(improved), String(worse), String(((((xs.length - improved) | 0) - worse) | 0)), String(mean(before)), String(mean(after)), String(mean(timed)), String(mean(after) - mean(before)), String(total)].join("\t");
}

export function breakdown(xs: Revision[]): string[] {
  const t = [summary([], "")];
  for (const a of ["A", "B"]) {
    const slice = xs.filter((x: Revision) => {
  return x.arm === a;
});
    t.push(summary(slice, a));
    const edited = slice.filter((x: Revision) => {
  return !x.same;
});
    if (edited.length > 0) {
      t.push(summary(edited, a + "-changed"));
    }
    for (const w of [1, 2, 3, 4, 5]) {
      const part = slice.filter((x: Revision) => {
  return x.k === w;
});
      if (part.length > 0) {
        t.push(summary(part, a + "-at-" + String(((1 + Math.imul(w, 15)) | 0))));
      }
    }
    for (const x of slice) {
      t.push(summary([x], String(x.i) + a + String(x.k)));
    }
  }
  return t;
}
