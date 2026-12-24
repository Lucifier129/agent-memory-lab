function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function rows(prompts: string[]): string[] {
  const out: string[] = [];
  let scan = 0;
  for (const p of prompts) {
    scan = ((scan + 1) | 0);
    for (const s of p.split("\n")) {
      if (s.includes(" | freq: ") && s.includes(" | width: ")) {
        const f = __ladeAt(__ladeAt(s.split(" | freq: "), 1).split(" MHz"), 0);
        const w = __ladeAt(__ladeAt(s.split(" | width: "), 1).split(" MHz"), 0);
        const power = __ladeAt(__ladeAt(s.split(" | power: "), 1).split(" dBm"), 0);
        out.push([String(scan), f, w, power].join("\t"));
      }
    }
  }
  return out;
}

export type Entry = {
  readonly __typename: "Entry";
  readonly center_freq: number;
  readonly bandwidth: number;
  readonly currently_active: boolean;
  readonly estimated_power: number;
};

export const Entry = Object.assign(function Entry(fields: Omit<Entry, "__typename">): Entry {
  return { ...fields, __typename: "Entry" as const };
}, { __tag: "Entry" as const });

export function decode(lines: string[]): Entry[] {
  const out: Entry[] = [];
  for (const s of lines) {
    const f = s.split("\t");
    if (f.length !== 4 || !((__ladeAt(f, 2) === "1" || __ladeAt(f, 2) === "0")) || !((Math.abs(Number(__ladeAt(f, 0))) < 100000 && Math.abs(Number(__ladeAt(f, 1))) < 100000 && Math.abs(Number(__ladeAt(f, 3))) < 100000))) {
      throw Error("need tab separated center width 1/0 power");
    }
    out.push({ __typename: "Entry" as const, center_freq: Number(__ladeAt(f, 0)), bandwidth: Number(__ladeAt(f, 1)), currently_active: __ladeAt(f, 2) === "1", estimated_power: Number(__ladeAt(f, 3)) });
  }
  return out;
}
