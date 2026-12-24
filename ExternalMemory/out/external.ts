import { mean } from "./cost.js";

export type External = {
  readonly __typename: "External";
  readonly system: string;
  readonly phase: string;
  readonly idx: number;
  readonly raw: number;
  readonly filtered: number;
  readonly changed: number;
  readonly better: number;
  readonly worse: number;
};

export const External = Object.assign(function External(fields: Omit<External, "__typename">): External {
  return { ...fields, __typename: "External" as const };
}, { __tag: "External" as const });

function result(name: string, rs: External[]): string {
  const a = mean(rs.map((r: External) => {
  return r.raw;
}));
  const b = mean(rs.map((r: External) => {
  return r.filtered;
}));
  let plus: number = 0;
  let minus: number = 0;
  let modified: number = 0;
  for (const r of rs) {
    plus = plus + r.better;
    minus = minus + r.worse;
    modified = modified + r.changed;
  }
  return [name, String(rs.length), String(a), String(b), String(b - a), String(modified), String(plus), String(minus)].join("\t");
}

export function overall(xs: External[], systems: string[]): string[] {
  const t = ["system\tn\tasPublished\tobservedOnly\tdelta\tchangedScans\tbetterScans\tworseScans"];
  for (const phase of ["run", "baseline"]) {
    const av: External[] = [];
    for (const system of systems) {
      const s = xs.filter((r: External) => {
  return r.system === system && r.phase === phase;
});
      if (s.length > 0) {
        t.push(result(phase + "/" + system, s));
        const a = mean(s.map((r: External) => {
  return r.raw;
}));
        const b = mean(s.map((r: External) => {
  return r.filtered;
}));
        av.push({ __typename: "External" as const, system: system, phase: phase, idx: 0, raw: a, filtered: b, changed: 0, better: 0, worse: 0 });
      }
    }
    if (av.length > 0) {
      t.push(result(phase + "/pooled", xs.filter((r: External) => {
  return r.phase === phase;
})));
      const y = av.filter((r: External) => {
  return r.filtered > r.raw + 0.0000001;
}).length;
      const n = av.filter((r: External) => {
  return r.filtered < r.raw - 0.0000001;
}).length;
      const pass = mean(av.map((r: External) => {
  return r.filtered - r.raw;
})) > 0 && Math.imul(y, 2) > av.length;
      t.push(result(phase + "/macro:+" + String(y) + "/-" + String(n) + "/pass=" + String(pass), av).split("\t").slice(0, 5).join("\t") + "\t-\t-\t-");
    }
  }
  return t;
}
