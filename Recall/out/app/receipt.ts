import { tag } from "./text.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Evidence = {
  readonly __typename: "Evidence";
  readonly rule: string;
  readonly pairs: string;
  readonly refs: string[];
};

export const Evidence = Object.assign(function Evidence(fields: Omit<Evidence, "__typename">): Evidence {
  return { ...fields, __typename: "Evidence" as const };
}, { __tag: "Evidence" as const });

export function justify(turns: string[], jobs: string[], answers: string[]): Evidence[] {
  if (answers.length !== jobs.length) {
    throw Error("wrong row count");
  }
  const out: Evidence[] = [];
  let i = 0;
  for (const answer of answers) {
    const refs: string[] = [];
    const fields = __ladeAt(jobs, i).split("\t");
    let last: number = 0;
    if (answer !== "-") {
      for (const pair of answer.split(",")) {
        const ids = pair.split("-");
        if (ids.length !== 2) {
          throw Error("expected Qnnn-Qnnn");
        }
        const a = Number(__ladeAt(ids, 0).slice(1));
        const b = Number(__ladeAt(ids, 1).slice(1));
        if (!((a >= Number(__ladeAt(fields, 0)) && a > last && a < b && b <= Number(__ladeAt(fields, 1)) && b - a <= Number(__ladeAt(fields, 4)) && __ladeAt(ids, 0) === tag(a) && __ladeAt(ids, 1) === tag(b) && a % 1 === 0 && b % 1 === 0))) {
          throw Error("invalid pair " + pair);
        }
        refs.push(__ladeAt(turns, a - 1));
        refs.push(__ladeAt(turns, b - 1));
        last = a;
      }
    }
    out.push({ __typename: "Evidence" as const, rule: __ladeAt(jobs, i), pairs: answer, refs });
    i = ((i + 1) | 0);
  }
  return out;
}
