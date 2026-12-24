function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function summaries(data: string): string {
  const lines = data.trim().split("\n");
  const out = ["stage\tbook\tarm\tbatches\tn\tactor\tref\texact\tfalseClaim\tabstain\tstale\tinputs\tcached\toutputs\tthinking\tms\tuncached\tnonReasoningOut"];
  const rows = lines.slice(1).map((s: string) => {
  return s.split("\t");
});
  for (const stage of ["explore", "confirm", "extension", "transfer", "all"]) {
    for (const name of ["all", "A", "B", "C"]) {
      for (const arm of ["W", "C", "S", "M", "T", "all"]) {
        const slice = rows.filter((x: string[]) => {
  return ((stage === "all" || __ladeAt(x, 0) === stage)) && ((name === "all" || __ladeAt(x, 2) === name)) && ((arm === "all" || __ladeAt(x, 5) === arm));
});
        if (slice.length === 0) {
          continue;
        }
        const sums: number[] = [];
        let i = 6;
        while (i <= 16) {
          let sum: number = 0;
          for (const x of slice) {
            sum = sum + Number(__ladeAt(x, i));
          }
          sums.push(sum);
          i = ((i + 1) | 0);
        }
        out.push([stage, name, arm, String(slice.length), String(Math.imul(12, slice.length)), sums.map((x: number) => {
  return String(x);
}).join("\t"), String(__ladeAt(sums, 6) - __ladeAt(sums, 7)), String(__ladeAt(sums, 8) - __ladeAt(sums, 9))].join("\t"));
      }
    }
  }
  return out.join("\n") + "\n";
}

export function paired(data: string): string {
  const rows = data.trim().split("\n").slice(1).map((s: string) => {
  return s.split("\t");
});
  const out = ["stage\tround\tbook\tbase\tCminusBaseExact\tinputsSaved\tuncachedSaved\toutputsSaved\treasoningSaved\tmsSaved\toutputSavingPercent\tatLeast25"];
  for (const x of rows.filter((a: string[]) => {
  return __ladeAt(a, 5) === "C";
})) {
    const y = __ladeAt(rows.filter((a: string[]) => {
  return __ladeAt(a, 1) === __ladeAt(x, 1) && ((__ladeAt(a, 5) === "W" || __ladeAt(a, 5) === "T"));
}), 0);
    const diff = (i: number): number => {
  return Number(__ladeAt(y, i)) - Number(__ladeAt(x, i));
};
    out.push([__ladeAt(x, 0), __ladeAt(x, 1), __ladeAt(x, 2), __ladeAt(y, 5), String(0 - diff(8)), String(diff(12)), String(diff(12) - diff(13)), String(diff(14)), String(diff(15)), String(diff(16)), String(diff(14) * 100 / Number(__ladeAt(y, 14))), String(4 * diff(14) >= Number(__ladeAt(y, 14)))].join("\t"));
  }
  return out.join("\n") + "\n";
}
