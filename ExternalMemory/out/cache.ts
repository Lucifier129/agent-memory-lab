import { mean } from "./cost.js";

export type Roll = {
  readonly __typename: "Roll";
  readonly i: number;
  readonly arm: string;
  readonly k: number;
  readonly script: number;
  readonly cache: number;
  readonly allScript: number;
  readonly allCache: number;
  readonly diff: number;
};

export const Roll = Object.assign(function Roll(fields: Omit<Roll, "__typename">): Roll {
  return { ...fields, __typename: "Roll" as const };
}, { __tag: "Roll" as const });

function line(group: string, rs: Roll[]): string {
  const f = mean(rs.map((r: Roll) => {
  return r.script;
}));
  const c = mean(rs.map((r: Roll) => {
  return r.cache;
}));
  const g = mean(rs.map((r: Roll) => {
  return r.allScript;
}));
  const h = mean(rs.map((r: Roll) => {
  return r.allCache;
}));
  const up = rs.filter((r: Roll) => {
  return r.script > r.cache + 0.0000001;
}).length;
  const down = rs.filter((r: Roll) => {
  return r.cache > r.script + 0.0000001;
}).length;
  return [group, String(rs.length), String(f), String(c), String(f - c), String(up), String(down), String(((((rs.length - up) | 0) - down) | 0)), String(g), String(h), String(mean(rs.map((r: Roll) => {
  return r.diff;
})))].join("\t");
}

export function curves(rs: Roll[], selected: string): string[] {
  const rows = ["group\tn\tprogram\trepeat\tdelta\tbetter\tworse\tequal\tfullProgram\tfullRepeat\tfractionChanged"];
  const held = rs.filter((r: Roll) => {
  return r.i >= 3 && r.arm + String(r.k) === selected;
});
  rows.push(line("held_" + selected, held));
  for (const r of held) {
    rows.push(line("held_order_" + String(r.i), [r]));
  }
  for (const k of [1, 2, 3, 4, 5]) {
    const z = rs.filter((r: Roll) => {
  return r.k === k;
});
    rows.push(line("cut_" + String(Math.imul(15, k)), z));
    if (k > 1) {
      for (const arm of ["A", "B"]) {
        rows.push(line(arm + String(k), z.filter((r: Roll) => {
  return r.arm === arm;
})));
      }
    }
  }
  for (const r of rs) {
    rows.push(line(String(r.i) + r.arm + String(r.k), [r]));
  }
  return rows;
}
