import { sizes } from "./model.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function quantile(series: number[], pct: number): number {
  const at = pct * ((((series.length - 1) | 0)));
  const lo = Math.floor(at);
  const hi = Math.ceil(at);
  return ((__ladeAt(series, lo) + ((at - lo)) * ((__ladeAt(series, hi) - __ladeAt(series, lo))))) / 1000;
}

function us(series: number[]): string[] {
  if (series.length !== 18) {
    throw Error("expected 18 observations");
  }
  series.sort((a: number, b: number) => {
  return a - b;
});
  const cols: string[] = [];
  for (const p of [0.25, 0.5, 0.75]) {
    cols.push(String(Math.round(quantile(series, p) * 100) / 100));
  }
  return cols;
}

export function timing(lines: string[]): string[] {
  const names: string[] = [];
  const rows = lines.map((line: string) => {
  return line.split("\t");
});
  for (const cols of rows) {
    if (!names.includes(__ladeAt(cols, 2))) {
      names.push(__ladeAt(cols, 2));
    }
  }
  const out = ["n\tcase\tmode\tchecked\tedges\tp25_us\tmedian_us\tp75_us\trollback_median_us"];
  for (const n of sizes()) {
    for (const name of names) {
      for (const mode of ["F", "K", "D"]) {
        const entries = rows.filter((r: string[]) => {
  return __ladeAt(r, 0) === String(n) && __ladeAt(r, 2) === name && __ladeAt(r, 3) === mode;
});
        const forward = entries.filter((r: string[]) => {
  return __ladeAt(r, 5) === "0";
}).map((r: string[]) => {
  return Number(__ladeAt(r, 8));
});
        const rollback = entries.filter((r: string[]) => {
  return __ladeAt(r, 5) === "1";
}).map((r: string[]) => {
  return Number(__ladeAt(r, 8));
});
        const top = __ladeAt(entries, 0);
        for (const r of entries) {
          if (__ladeAt(r, 6) !== __ladeAt(top, 6) || __ladeAt(r, 7) !== __ladeAt(top, 7)) {
            throw Error("inconsistent work count");
          }
        }
        out.push([String(n), name, mode, __ladeAt(top, 6), __ladeAt(top, 7)].concat(us(forward)).concat([__ladeAt(us(rollback), 1)]).join("\t"));
      }
    }
  }
  return out;
}

export function indexStats(lines: string[]): string[] {
  const rows = lines.map((line: string) => {
  return line.split("\t");
});
  const out = ["n\tp25_us\tmedian_us\tp75_us"];
  for (const n of sizes()) {
    const ns = rows.filter((r: string[]) => {
  return __ladeAt(r, 0) === String(n);
}).map((r: string[]) => {
  return Number(__ladeAt(r, 3));
});
    out.push([String(n)].concat(us(ns)).join("\t"));
  }
  return out;
}

function medianMS(values: number[]): number {
  if (values.length !== 9) {
    throw Error("expected 9 runs");
  }
  values.sort((a: number, b: number) => {
  return a - b;
});
  return Math.round(__ladeAt(values, 4) / 1000) / 1000;
}

export function sessionStats(seq: string[], timed: string[]): string[] {
  const detail = seq.map((line: string) => {
  return line.split("\t");
});
  const perf = timed.map((line: string) => {
  return line.split("\t");
});
  const out = ["mode\tchecks\treused\treuse_percent\tmissed\twrong\tindex_ms\tupdates_ms\ttotal_ms"];
  for (const m of ["F", "K", "D"]) {
    const edits = detail.filter((r: string[]) => {
  return __ladeAt(r, 0) === m;
});
    const samples = perf.filter((r: string[]) => {
  return __ladeAt(r, 1) === m;
});
    let checked: number = 0;
    let reused: number = 0;
    let missed: number = 0;
    let wrong: number = 0;
    for (const e of edits) {
      checked = checked + Number(__ladeAt(e, 5));
      reused = reused + Number(__ladeAt(e, 7));
      missed = missed + Number(__ladeAt(e, 8));
      wrong = wrong + Number(__ladeAt(e, 9));
    }
    for (const r of samples) {
      if (Number(__ladeAt(r, 2)) !== checked) {
        throw Error("work mismatch");
      }
    }
    if (checked + reused !== Math.imul(48, 65536)) {
      throw Error("invalid coverage");
    }
    const pct = Math.round(10000 * reused / ((reused + checked))) / 100;
    const times = [3, 4, 5].map((i: number) => {
  return String(medianMS(samples.map((r: string[]) => {
  return Number(__ladeAt(r, i));
})));
});
    out.push([m, String(checked), String(reused), String(pct), String(missed), String(wrong)].concat(times).join("\t"));
  }
  return out;
}
