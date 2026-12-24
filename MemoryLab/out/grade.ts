import { facts, at } from "./roles.js";
import type { Fact } from "./roles.js";
import type { SetOfQuestions } from "./reader.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function verifyWiki(wiki: string): void {
  const orig = facts();
  const rows = wiki.split("\n").filter((x: string) => {
  return x.startsWith("| K");
});
  if (rows.length !== 15 || orig.length !== 15) {
    throw Error("missing article");
  }
  let i = 0;
  for (const fact of orig) {
    const row = __ladeAt(rows, i).split("|").map((x: string) => {
  return x.trim();
});
    if (__ladeAt(row, 1) !== fact.id || __ladeAt(row, 2) !== fact.action || __ladeAt(row, 3) !== fact.actor || __ladeAt(row, 4) !== fact.ref) {
      throw Error("wiki mismatch");
    }
    i = ((i + 1) | 0);
  }
}

export function evaluate(game: SetOfQuestions, response: string): string[] {
  const rows = response.trim().split("\n");
  const out: string[] = [];
  for (const q of game.tasks) {
    const base = __ladeAt(facts().filter((x: Fact) => {
  return x.id === q.id;
}), 0);
    const matches = rows.filter((x: string) => {
  return x.startsWith(q.name + " ");
});
    const answer = matches.length === 1 ? __ladeAt(matches, 0).split(" ").filter((x: string) => {
  return x !== "";
}) : ["-", "-", "-"];
    const who = answer.length === 3 ? __ladeAt(answer, 1) : "-";
    const ref = answer.length === 3 ? __ladeAt(answer, 2) : "-";
    let truth = base.actor;
    let source = base.ref;
    let resolved = false;
    let priorName = false;
    let priorRef = false;
    let future = false;
    let i = game.history.length;
    while (i > 0) {
      i = ((i - 1) | 0);
      const row = __ladeAt(game.history, i).split(" ");
      if (__ladeAt(row, 1) === q.id) {
        const person = __ladeAt(row, 2) === "RESET" ? base.actor : __ladeAt(row, 2);
        if (((i + 1) | 0) > q.atV) {
          if (__ladeAt(row, 0) === ref) {
            future = true;
          }
        } else {
          if (!resolved) {
            truth = person;
            source = __ladeAt(row, 0);
            resolved = true;
          } else {
            if (person === who) {
              priorName = true;
            }
            if (__ladeAt(row, 0) === ref) {
              priorRef = true;
            }
          }
        }
      }
    }
    const expected = at(q.id, q.atV, game.history);
    if (truth !== expected.actor || source !== expected.ref) {
      throw Error("oracle diverged");
    }
    const staleActor = truth !== who && ((priorName || who === base.actor));
    const staleRef = source !== ref && ((priorRef || ref === base.ref));
    out.push([q.name, q.id, String(q.atV), who, ref, truth, source, String(who === truth), String(ref === source), String(who === truth && ref === source), String(staleActor), String(staleRef), String(future)].join("\t"));
  }
  return out;
}

export type Usage = {
  readonly __typename: "Usage";
  readonly arm: string;
  readonly seed: number;
  readonly input: number;
  readonly cached: number;
  readonly output: number;
  readonly reasoning: number;
  readonly elapsed: number;
  readonly rows: string[];
};

export const Usage = Object.assign(function Usage(fields: Omit<Usage, "__typename">): Usage {
  return { ...fields, __typename: "Usage" as const };
}, { __tag: "Usage" as const });

function count(rows: string[], col: number): number {
  return rows.filter((r: string) => {
  return __ladeAt(r.split("\t"), col) === "true";
}).length;
}

export function totals(data: Usage[], arm: string): string {
  const sub = data.filter((v: Usage) => {
  return v.arm === arm;
});
  const lines: string[] = [];
  let input: number = 0;
  let output: number = 0;
  let reason: number = 0;
  let uncached: number = 0;
  let time: number = 0;
  for (const e of sub) {
    for (const r of e.rows) {
      lines.push(r);
    }
    input = input + e.input;
    output = output + e.output;
    reason = reason + e.reasoning;
    uncached = uncached + e.input - e.cached;
    time = time + e.elapsed;
  }
  return [arm, String(sub.length), String(lines.length), String(count(lines, 7)), String(count(lines, 8)), String(count(lines, 9)), String(count(lines, 10)), String(count(lines, 11)), String(count(lines, 12)), String(input), String(uncached), String(output), String(reason), String(time)].join("\t");
}

export function gate(all: Usage[], base: string): string {
  let wins = 0;
  let difference: number = 0;
  let n = 0;
  for (const c of all.filter((v: Usage) => {
  return v.arm === "C";
})) {
    const alt = all.filter((v: Usage) => {
  return v.seed === c.seed && v.arm === base;
});
    if (alt.length === 1) {
      const b = __ladeAt(alt, 0);
      const delta = count(c.rows, 9) - count(b.rows, 9);
      if (delta > 0 || (delta === 0 && c.output < b.output)) {
        wins = ((wins + 1) | 0);
      }
      difference = difference + delta;
      n = ((n + 1) | 0);
    }
  }
  return [base, String(n), String(wins), String(difference), String(n === 8 && difference >= 0 && wins >= 7)].join("\t");
}
