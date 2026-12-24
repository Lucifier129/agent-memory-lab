export type Trial = {
  readonly __typename: "Trial";
  readonly arm: string;
  readonly k: number;
  readonly index: number;
  readonly score: number;
  readonly output: number;
  readonly reference: number;
};

export const Trial = Object.assign(function Trial(fields: Omit<Trial, "__typename">): Trial {
  return { ...fields, __typename: "Trial" as const };
}, { __tag: "Trial" as const });

function avg(ts: Trial[], lambda: number): number {
  let r: number = 0;
  for (const t of ts) {
    r = r + t.score - lambda * t.output / t.reference;
  }
  return r / Math.max(1, ts.length);
}

function bound(ts: Trial[], parent: number, lambda: number): number {
  if (ts.length === 0) {
    return 100;
  } else {
    return avg(ts, lambda) + 0.10 * Math.sqrt(Math.log(Math.max(1, parent)) / ts.length);
  }
}

export function pick(ts: Trial[], lambda: number): string {
  let best: number = ((-100) | 0);
  let action = "";
  for (const a of ["A", "B"]) {
    const branch = ts.filter((t: Trial) => {
  return t.arm === a;
});
    const options = a === "A" ? [1, 2, 3, 4, 5] : [2, 3, 4, 5];
    const viable = branch.length < Math.imul(3, options.length);
    const val = bound(branch, ts.length, lambda);
    if (viable && val > best) {
      best = val;
      let leaf: number = ((-100) | 0);
      for (const k of options) {
        const group = branch.filter((t: Trial) => {
  return t.k === k;
});
        const u = bound(group, branch.length, lambda);
        if (group.length < 3 && u > leaf) {
          leaf = u;
          action = [a, String(k), String(group.length), String(val), String(u)].join("\t");
        }
      }
    }
  }
  return action;
}

export function choose(ts: Trial[], lambda: number): string {
  let best: number = ((-100) | 0);
  let a = "";
  for (const t of ts) {
    const xs = ts.filter((x: Trial) => {
  return x.arm === t.arm && x.k === t.k;
});
    if (xs.length === 3 && avg(xs, lambda) > best) {
      best = avg(xs, lambda);
      a = t.arm + String(t.k);
    }
  }
  if (a === "") {
    throw Error("No fully evaluated candidate");
  }
  return a;
}

export function weight(a: number, b: number): number {
  if (b < a - 0.01) {
    return 0.02;
  } else {
    return 0.08;
  }
}
