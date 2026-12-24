import { materialize } from "./bridge.js";
import { origin, judge } from "./chain.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function validAt(row: string): boolean {
  return materialize(row).summary.includes("前綴庫存通過=true");
}

export function control(row: string): string {
  const f = row.split("\t");
  const extended = __ladeAt(f, 0) + "\t" + __ladeAt(f, 1) + "\t" + __ladeAt(f, 2) + " " + __ladeAt(f, 3);
  if (!validAt(row)) {
    return "X";
  }
  if (!validAt(extended)) {
    return "A";
  }
  if (!validAt(extended + " " + __ladeAt(f, 4))) {
    return "B";
  }
  return "Y";
}

export type Score = {
  readonly __typename: "Score";
  readonly hit: number;
  readonly x: number;
  readonly accept: number;
  readonly falseX: number;
  readonly falseY: number;
  readonly flip: number;
  readonly flipHit: number;
  readonly items: string[];
};

export const Score = Object.assign(function Score(fields: Omit<Score, "__typename">): Score {
  return { ...fields, __typename: "Score" as const };
}, { __tag: "Score" as const });

export function grade(rows: string[], answers: string[]): Score {
  let x = 0;
  let hit = 0;
  let accept = 0;
  let falseX = 0;
  let falseY = 0;
  let flip = 0;
  let flipHit = 0;
  const items: string[] = [];
  if (rows.length !== answers.length) {
    throw Error("wrong number of lines");
  }
  for (const row of rows) {
    const a = row.split("\t");
    const key = judge(row);
    if (key !== control(row)) {
      throw Error("mismatched oracles");
    }
    const m = answers.filter((ans: string) => {
  return ans.startsWith(__ladeAt(a, 0) + " ");
});
    if (m.length !== 1) {
      throw Error("duplicate or missing " + __ladeAt(a, 0));
    }
    const ans = __ladeAt(m, 0).slice(5).trim();
    if (!["X", "A", "B", "Y"].includes(ans)) {
      throw Error("bad answer " + ans);
    }
    if (ans === key) {
      hit = ((hit + 1) | 0);
    }
    if (key === "X" && ans === key) {
      x = ((x + 1) | 0);
    }
    if (key === "Y" && ans === key) {
      accept = ((accept + 1) | 0);
    }
    if (ans === "X" && key !== ans) {
      falseX = ((falseX + 1) | 0);
    }
    if (ans === "Y" && key !== ans) {
      falseY = ((falseY + 1) | 0);
    }
    let switched = false;
    if (key === "B" || key === "Y") {
      let s = origin(__ladeAt(a, 1));
      for (const op of __ladeAt(a, 2).split(" ")) {
        s = s.call(op);
      }
      switched = s.can(__ladeAt(a, 4)) !== s.call(__ladeAt(a, 3)).can(__ladeAt(a, 4));
      if (switched) {
        flip = ((flip + 1) | 0);
        if (ans === key) {
          flipHit = ((flipHit + 1) | 0);
        }
      }
    }
    items.push([__ladeAt(a, 0), key, ans, String(switched)].join("\t"));
  }
  return { __typename: "Score" as const, hit, x, accept, falseX, falseY, flip, flipHit, items };
}

export function won(c: number, f: number, ct: number, ft: number): boolean {
  return c > f || (c === f && 4 * ct <= 3 * ft);
}
