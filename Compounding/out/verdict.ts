function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function total(rows: string[][], column: number): number {
  let s: number = 0;
  for (const r of rows) {
    s = s + Number(__ladeAt(r, column));
  }
  return s;
}

export function gate(table: string, paired: string): string[] {
  const results = table.trim().split("\n").slice(1).map((s: string) => {
  return s.split("\t");
});
  const pairs = paired.trim().split("\n").slice(1).map((s: string) => {
  return s.split("\t");
}).filter((r: string[]) => {
  return Number(__ladeAt(r, 1)) >= 7 && Number(__ladeAt(r, 1)) <= 10;
});
  const n = pairs.filter((r: string[]) => {
  return __ladeAt(r, 10) === "true";
}).length;
  const out = ["criterion\tobserved\tpass"];
  let pass = true;
  for (const a of ["T", "F"]) {
    for (const b of ["B", "C", "both"]) {
      const cols = results.filter((r: string[]) => {
  return __ladeAt(r, 0) === "confirm" && __ladeAt(r, 1) === b;
});
      const p = __ladeAt(cols.filter((r: string[]) => {
  return __ladeAt(r, 2) === "P";
}), 0);
      const control = __ladeAt(cols.filter((r: string[]) => {
  return __ladeAt(r, 2) === a;
}), 0);
      const gain = Number(__ladeAt(control, 6)) - Number(__ladeAt(p, 6));
      const ok = b === "both" ? Number(__ladeAt(p, 4)) >= Number(__ladeAt(control, 4)) && Number(__ladeAt(p, 5)) >= Number(__ladeAt(control, 5)) && ((a !== "T" || gain * 5 >= Number(__ladeAt(control, 6)))) : gain > 0 && Number(__ladeAt(p, 12)) > 0;
      out.push(["vs " + a + " " + b, String(gain), String(ok)].join("\t"));
      pass = pass && ok;
    }
  }
  const removed = results.filter((r: string[]) => {
  return __ladeAt(r, 0) === "probe" && __ladeAt(r, 1) === "both";
});
  const d = __ladeAt(removed.filter((r: string[]) => {
  return __ladeAt(r, 2) === "D";
}), 0);
  const p = __ladeAt(removed.filter((r: string[]) => {
  return __ladeAt(r, 2) === "P";
}), 0);
  const ok = Number(__ladeAt(d, 6)) > Number(__ladeAt(p, 6)) && Number(__ladeAt(d, 4)) <= Number(__ladeAt(p, 4));
  out.push(["D minus P", String(Number(__ladeAt(d, 6)) - Number(__ladeAt(p, 6))), String(ok)].join("\t"));
  out.push(["cheaper than both", String(n), String(n >= 7)].join("\t"));
  out.push(["local reuse", "8 held-out pairs", String(pass && n >= 7 && ok)].join("\t"));
  return out;
}

export function ledger(data: string): string[] {
  const rows = data.trim().split("\n").slice(1).map((s: string) => {
  return s.split("\t");
});
  const lines = ["category\tsessions\tusagePresent\tinput\toutput\tuncached\treasoning"];
  for (const tag of ["author", "P", "T", "D", "F", "fork", "consolidate", "packaged", "valid", "excluded", "all"]) {
    const group = rows.filter((x: string[]) => {
  return __ladeAt(x, 1) === tag || tag === "all" || (tag === "valid" && __ladeAt(x, 1) !== "excluded");
});
    const priced = group.filter((r: string[]) => {
  return r.length === 6 && __ladeAt(r, 2) !== "";
});
    lines.push([tag, String(group.length), String(priced.length), String(total(priced, 2)), String(total(priced, 3)), String(total(priced, 4)), String(total(priced, 5))].join("\t"));
  }
  return lines;
}
