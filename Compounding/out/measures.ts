function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function compact(s: string): string {
  return s.split(" ").join("").split("\n").join("").split("\t").join("");
}

export function reused(old: string, current: string, query: string, commands: string[], outputs: string[]): string {
  const inv = compact(query);
  const live = compact(current);
  let evidence = false;
  let k = 0;
  for (const call of commands) {
    if (call.includes("./run") && __ladeAt(outputs, k).includes("B0")) {
      evidence = true;
    }
    if (call.includes("./run") && __ladeAt(outputs, k).includes("B1")) {
      evidence = true;
    }
    k = ((k + 1) | 0);
  }
  if (!evidence || !inv.includes("mem/")) {
    return "";
  }
  const names: string[] = [];
  for (const part of old.split("export fn ").slice(1)) {
    const fnName = __ladeAt(part.split("("), 0).trim();
    let depth = 0;
    let j = 0;
    let done = false;
    while (j < part.length && !done) {
      const c = part.slice(j, ((j + 1) | 0));
      if (c === "{") {
        depth = ((depth + 1) | 0);
      }
      if (c === "}") {
        depth = ((depth - 1) | 0);
        if (depth === 0) {
          done = true;
        }
      }
      j = ((j + 1) | 0);
    }
    if (done && live.includes(compact(part.slice(0, j))) && inv.includes(fnName + "(")) {
      names.push(fnName);
    }
  }
  return names.join(",");
}

export type Cost = {
  readonly __typename: "Cost";
  readonly b: string;
  readonly i: number;
  readonly a: string;
  readonly exact: number;
  readonly out: number;
  readonly inputs: number;
  readonly uncached: number;
  readonly ms: number;
  readonly think: number;
  readonly calls: number;
  readonly reuse: string;
};

export const Cost = Object.assign(function Cost(fields: Omit<Cost, "__typename">): Cost {
  return { ...fields, __typename: "Cost" as const };
}, { __tag: "Cost" as const });

function sum(rows: Cost[], name: string): number {
  let total: number = 0;
  for (const x of rows) {
    if (name === "out") {
      total = total + x.out;
    }
    if (name === "inputs") {
      total = total + x.inputs;
    }
    if (name === "uncached") {
      total = total + x.uncached;
    }
    if (name === "ms") {
      total = total + x.ms;
    }
    if (name === "think") {
      total = total + x.think;
    }
    if (name === "calls") {
      total = total + x.calls;
    }
    if (name === "exact") {
      total = total + x.exact;
    }
    if (name === "full" && x.exact === 8) {
      total = total + 1;
    }
    if (name === "reuse" && x.reuse !== "") {
      total = total + 1;
    }
  }
  return total;
}

export function tables(data: Cost[]): string[] {
  const totals = ["window\tbook\tarm\tn\texactRows\texactBatches\toutput\tinput\tuncached\tms\treasoning\tcalls\tused"];
  for (const name of ["authors", "train", "early", "late", "confirm", "probe", "transfer", "production", "all"]) {
    const rows = data.filter((r: Cost) => {
  return name === "authors" ? r.i === 0 : name === "train" ? r.i >= 1 && r.i <= 6 : name === "early" ? r.i === 2 || r.i === 4 : name === "late" ? r.i >= 9 && r.i <= 10 : name === "confirm" ? r.i >= 7 && r.i <= 10 : name === "probe" ? r.i === 7 || r.i === 10 : name === "transfer" ? r.i === 11 : name === "production" ? r.i > 0 && ((r.a === "T" || r.a === "P")) : true;
});
    for (const b of ["both", "B", "C"]) {
      for (const a of ["P", "T", "F", "D", "build", "total"]) {
        const filtered = rows.filter((r: Cost) => {
  return ((b === "both" || r.b === b)) && ((a === "total" || r.a === a));
});
        if (filtered.length > 0) {
          const vals = ["exact", "full", "out", "inputs", "uncached", "ms", "think", "calls", "reuse"].map((k: string) => {
  return String(sum(filtered, k));
});
          totals.push([name, b, a, String(filtered.length), vals.join("\t")].join("\t"));
        }
      }
    }
  }
  return totals;
}

export function paired(rows: Cost[]): string[] {
  const lines = ["book\tstep\tT\tP\tF\tD\tTminusP\tFminusP\tcumTwithBuild\tcumPwithBuild\tPcheaperBoth\treused"];
  for (const b of ["B", "C"]) {
    const group = rows.filter((x: Cost) => {
  return x.b === b;
});
    for (const i of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) {
      const now = group.filter((x: Cost) => {
  return x.i === i;
});
      const before = group.filter((x: Cost) => {
  return x.i <= i;
});
      const arm = (a: string): Cost[] => {
  return now.filter((x: Cost) => {
  return x.a === a;
});
};
      if (arm("P").length === 0 || arm("T").length === 0) {
        continue;
      }
      const t = sum(arm("T"), "out");
      const p = sum(arm("P"), "out");
      const f = sum(arm("F"), "out");
      const d = sum(arm("D"), "out");
      const total = (a: string): number => {
  return sum(before.filter((x: Cost) => {
  return x.a === a || x.i === 0;
}), "out");
};
      lines.push([b, String(i), String(t), String(p), f > 0 ? String(f) : "", d > 0 ? String(d) : "", String(t - p), f > 0 ? String(f - p) : "", String(total("T")), String(total("P")), f > 0 ? String(p < t && p < f) : "", __ladeAt(arm("P"), 0).reuse].join("\t"));
    }
  }
  return lines;
}
