function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Use = {
  readonly __typename: "Use";
  readonly id: string;
  readonly i: number;
  readonly k: number;
  readonly a: string;
  readonly input: number;
  readonly cached: number;
  readonly output: number;
  readonly subout: number;
  readonly late: number;
  readonly same: number;
  readonly fixed: number;
  readonly errors: number;
  readonly calls: number;
  readonly ms: number;
};

export const Use = Object.assign(function Use(fields: Omit<Use, "__typename">): Use {
  return { ...fields, __typename: "Use" as const };
}, { __tag: "Use" as const });

export function count(xs: Use[], name: string): number {
  let n: number = 0;
  for (const x of xs) {
    if (name === "input") {
      n = n + x.input;
    }
    if (name === "uncached") {
      n = n + x.input - x.cached;
    }
    if (name === "output") {
      n = n + x.output;
    }
    if (name === "subout") {
      n = n + x.subout;
    }
    if (name === "late") {
      n = n + x.late;
    }
    if (name === "same") {
      n = n + x.same;
    }
    if (name === "errors") {
      n = n + x.errors;
    }
    if (name === "fixed") {
      n = n + x.fixed;
    }
    if (name === "calls") {
      n = n + x.calls;
    }
    if (name === "ms") {
      n = n + x.ms;
    }
  }
  return n;
}

export function mean(xs: number[]): number {
  let n: number = 0;
  for (const x of xs) {
    n = n + x;
  }
  return n / Math.max(1, xs.length);
}

export function money(xs: Use[], label: string): string {
  const fields = ["input", "uncached", "output", "subout", "late", "same", "errors", "fixed", "calls", "ms"];
  if (label === "") {
    return "group\tdecisions\t" + fields.join("\t");
  } else {
    return [label, String(xs.length), fields.map((k: string) => {
  return String(count(xs, k));
}).join("\t")].join("\t");
  }
}

export function included(xs: Use[], a: string, i: number, k: number): Use[] {
  return xs.filter((x: Use) => {
  return ((x.a === a || x.a === "S")) && ((i < 0 || x.i === i)) && x.k < k;
});
}

export function decision(a: number[], b: number[], oa: number[], ob: number[]): string {
  let quality = 0;
  let cheap = 0;
  let totalA: number = 0;
  let totalB: number = 0;
  let i = 0;
  while (i < a.length) {
    if (__ladeAt(b, i) > __ladeAt(a, i)) {
      quality = ((quality + 1) | 0);
    }
    if (__ladeAt(ob, i) < __ladeAt(oa, i)) {
      cheap = ((cheap + 1) | 0);
    }
    totalA = totalA + __ladeAt(oa, i);
    totalB = totalB + __ladeAt(ob, i);
    i = ((i + 1) | 0);
  }
  const d = mean(b) - mean(a);
  const q = d >= 0.03 && totalB <= 1.05 * totalA && quality >= 4;
  const c = d >= -0.01 && totalB <= 0.8 * totalA && cheap >= 4;
  return ["scoreA", "scoreB", "delta", "outputA", "outputB", "saved", "scoreWins", "outputWins", "qualityPass", "costPass"].join("\t") + "\n" + [String(mean(a)), String(mean(b)), String(d), String(totalA), String(totalB), String(1 - totalB / totalA), String(quality), String(cheap), String(q), String(c)].join("\t");
}
