function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Obs = {
  readonly __typename: "Obs";
  readonly b: string;
  readonly i: number;
  readonly arm: string;
  readonly k: string;
  readonly out: number;
  readonly ok: number;
  readonly inputs: number;
  readonly uncached: number;
  readonly ms: number;
  readonly called: number;
};

export const Obs = Object.assign(function Obs(fields: Omit<Obs, "__typename">): Obs {
  return { ...fields, __typename: "Obs" as const };
}, { __tag: "Obs" as const });

export function summary(points: Obs[]): string[] {
  const rows = ["book\tarm\tdepth\tn\toutput\trows\tfull\tinput\tuncached\tms\tCLIcalls"];
  for (const b of ["both", "B", "C"]) {
    for (const arm of ["P", "T"]) {
      for (const k of ["0", "3", "6", "full", "edit", "package"]) {
        const found = points.filter((x: Obs) => {
  return ((b === "both" || x.b === b)) && x.k === k && x.arm === arm;
});
        if (found.length === 0) {
          continue;
        }
        let out: number = 0;
        let ok: number = 0;
        let count: number = 0;
        let inputs: number = 0;
        let uncached: number = 0;
        let ms: number = 0;
        let calls: number = 0;
        for (const r of found) {
          out = out + r.out;
          ok = ok + r.ok;
          inputs = inputs + r.inputs;
          uncached = uncached + r.uncached;
          ms = ms + r.ms;
          calls = calls + r.called;
          if (r.ok === 8) {
            count = count + 1;
          }
        }
        rows.push([b, arm, k, String(found.length), String(out), String(ok), String(count), String(inputs), String(uncached), String(ms), String(calls)].join("\t"));
      }
    }
  }
  return rows;
}

export function trajectories(points: Obs[]): string[] {
  const rows = ["book\tquery\tarm\tinitial\tafter3\tafter6\tfull\tconsolidated6\tfullMinusInitial\tstrictlyDeclining"];
  for (const b of ["B", "C"]) {
    for (const i of [9, 10]) {
      for (const arm of ["P", "T"]) {
        const matched = points.filter((x: Obs) => {
  return x.b === b && x.arm === arm && x.i === i;
});
        if (matched.length !== 5) {
          continue;
        }
        const p = ["0", "3", "6", "full", "package"].map((k: string) => {
  return __ladeAt(matched.filter((x: Obs) => {
  return x.k === k;
}), 0).out;
});
        rows.push([b, String(i), arm, p.map((x: number) => {
  return String(x);
}).join("\t"), String(__ladeAt(p, 3) - __ladeAt(p, 0)), String(__ladeAt(p, 0) > __ladeAt(p, 1) && __ladeAt(p, 1) > __ladeAt(p, 2) && __ladeAt(p, 2) > __ladeAt(p, 3))].join("\t"));
      }
    }
  }
  return rows;
}
