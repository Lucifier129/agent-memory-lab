import { moves, facts, states, valid } from "./book.js";
import type { Move, Fact } from "./book.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function readText(): string {
  const rows = facts().map((f: Fact) => {
  return f.ref + " " + f.event + " [" + f.kind + "] " + f.note;
});
  rows.push("原著變動表，依次為樹上/入土/摘走 的增量");
  for (const x of moves()) {
    rows.push(x.id + " " + x.ref + " " + String(x.branch) + "/" + String(x.earth) + "/" + String(x.spent));
  }
  return rows.join("\n");
}

function lookupStage(label: string): string {
  if (label === "落地") {
    return "drop";
  }
  if (label === "查數") {
    return "take";
  }
  if (label === "倒樹") {
    return "fell";
  }
  if (label === "復樹") {
    return "heal";
  }
  if (label === "會後") {
    return "feast";
  }
  throw Error("bad stage");
}

function constructor(c: string): string {
  if (c === "B") {
    return ".branch";
  }
  if (c === "E") {
    return ".earth";
  }
  if (c === "S") {
    return ".spent";
  }
  if (c === "摘") {
    return ".pick";
  }
  if (c === "復") {
    return ".revive";
  }
  if (c === "落") {
    return ".bury";
  }
  throw Error("unknown literal");
}

function change(slot: string, op: string, count: number): number {
  if (op.charAt(1) === slot) {
    return 0 - count;
  }
  if (op.charAt(2) === slot) {
    return count;
  }
  return 0;
}

function triple(mx: Move, sep: string): string {
  return String(mx.branch) + sep + String(mx.earth) + sep + String(mx.spent);
}

export type Test = {
  readonly __typename: "Test";
  readonly id: string;
  readonly summary: string;
  readonly term: string;
  readonly expr: string;
};

export const Test = Object.assign(function Test(fields: Omit<Test, "__typename">): Test {
  return { ...fields, __typename: "Test" as const };
}, { __tag: "Test" as const });

export function materialize(row: string): Test {
  const fields = row.split("\t");
  const xs: Move[] = [];
  const key = lookupStage(__ladeAt(fields, 1));
  let done = false;
  for (const m of moves()) {
    if (!done) {
      xs.push(m);
    }
    if (m.id === key) {
      done = true;
    }
  }
  if (!done) {
    throw Error("unknown source state");
  }
  const start = __ladeAt(states(xs), ((xs.length - 1) | 0));
  const terms: string[] = [];
  for (const token of __ladeAt(fields, 2).split(" ")) {
    const n = Number(token.slice(3));
    if (n < 0 || n % 1 !== 0 || String(n) !== token.slice(3)) {
      throw Error("bad count");
    }
    xs.push({ __typename: "Move" as const, id: token, ref: __ladeAt(fields, 0), branch: change("B", token, n), earth: change("E", token, n), spent: change("S", token, n) });
    terms.push("mkMove " + constructor(token.charAt(0)) + " " + constructor(token.charAt(1)) + " " + constructor(token.charAt(2)) + " " + String(n) + " rfl");
  }
  const end = __ladeAt(states(xs), ((xs.length - 1) | 0));
  const summary = __ladeAt(fields, 0) + " " + triple(start, "/") + "→" + triple(end, "/") + " 前綴庫存通過=" + String(valid(xs));
  return { __typename: "Test" as const, id: __ladeAt(fields, 0), summary, term: "def proposed : List Move := [" + terms.join(", ") + "]\n", expr: "valid " + triple(start, " ") + " proposed" };
}
