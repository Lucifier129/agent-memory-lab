import { lengths } from "./trial.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function summarize(lines: string[]): string[] {
  const out = ["n\tmode\ttask\tmeasurements\tp25_ns\tmedian_ns\tp75_ns"];
  for (const n of lengths()) {
    for (const mode of ["R", "I", "P"]) {
      for (const task of ["append", "restore"]) {
        const values: number[] = [];
        for (const row of lines) {
          const f = row.split("\t");
          if (__ladeAt(f, 0) === String(n) && __ladeAt(f, 3) === mode && __ladeAt(f, 4) === task) {
            values.push(Number(__ladeAt(f, 6)) / Number(__ladeAt(f, 5)));
          }
        }
        if (values.length !== 27) {
          throw Error("missing timing");
        }
        values.sort((a: number, b: number) => {
  return a - b;
});
        out.push([String(n), mode, task, "27", String(Math.round(__ladeAt(values, 6) * 10) / 10), String(Math.round(__ladeAt(values, 13) * 10) / 10), String(Math.round(__ladeAt(values, 20) * 10) / 10)].join("\t"));
      }
    }
  }
  return out;
}
