function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type SqlSession = {
  readonly __typename: "SqlSession";
  readonly arm: string;
  readonly k: number;
  readonly templatesIn: number;
  readonly templatesOut: number;
  readonly output: number;
  readonly input: number;
  readonly cached: number;
  readonly suboutput: number;
  readonly calls: number;
  readonly wall: number;
  readonly official: number;
};

export const SqlSession = Object.assign(function SqlSession(fields: Omit<SqlSession, "__typename">): SqlSession {
  return { ...fields, __typename: "SqlSession" as const };
}, { __tag: "SqlSession" as const });

export type Action = {
  readonly __typename: "Action";
  readonly arm: string;
  readonly k: number;
  readonly done: boolean;
  readonly reward: number;
  readonly ok: boolean;
  readonly regret: number;
  readonly queries: number;
  readonly used: boolean;
  readonly persistent: boolean;
  readonly late: boolean;
};

export const Action = Object.assign(function Action(fields: Omit<Action, "__typename">): Action {
  return { ...fields, __typename: "Action" as const };
}, { __tag: "Action" as const });

function sample(ss: SqlSession[], xs: Action[], a: string, lo: number, hi: number, name: string): string {
  const s = ss.filter((r: SqlSession) => {
  return ((r.arm === a || r.arm === "S")) && r.k >= lo && r.k <= hi;
});
  const actions = xs.filter((r: Action) => {
  return ((r.arm === a || r.arm === "S")) && r.k >= lo && r.k <= hi;
});
  const completed = actions.filter((r: Action) => {
  return r.done;
});
  if (completed.length !== 10 * ((hi - lo + 1))) {
    throw Error("Incomplete SQL run");
  }
  let q: number = 0;
  let loss: number = 0;
  for (const ev of completed) {
    q = q + ev.queries;
    loss = loss + ev.regret;
  }
  let ot: number = 0;
  let inp: number = 0;
  let unc: number = 0;
  let sub: number = 0;
  let calls: number = 0;
  let w: number = 0;
  let avail: number = 0;
  let made: number = 0;
  for (const r of s) {
    ot = ot + r.output;
    inp = inp + r.input;
    unc = unc + r.input - r.cached;
    sub = sub + r.suboutput;
    calls = calls + r.calls;
    w = w + r.wall;
    avail = avail + r.templatesIn;
    made = made + r.templatesOut;
  }
  let earned: number = 0;
  for (const ev of completed) {
    earned = earned + ev.reward;
  }
  const metric = earned / completed.length;
  if (lo === 0 && hi === 3 && Math.abs(metric - __ladeAt(s, ((s.length - 1) | 0)).official) > 0.0001) {
    throw Error("Official score mismatch");
  }
  return [a, name, String(completed.length), String(metric), String(completed.filter((x: Action) => {
  return x.ok;
}).length), String(q), String(loss), String(actions.filter((x: Action) => {
  return x.late;
}).length), String(avail), String(made), String(actions.filter((x: Action) => {
  return x.used;
}).length), String(actions.filter((x: Action) => {
  return x.persistent;
}).length), String(ot), String(sub), String(inp), String(unc), String(calls), String(w)].join("\t");
}

export function dbStats(ss: SqlSession[], xs: Action[], n: number): string[] {
  const t = ["arm\tperiod\tn\tscore\tcorrect\tqueries\tregret\ttimeouts\ttemplatesIn\ttemplatesEnd\tviaFile\tfromPriorFileUnchanged\toutput\tleafOut\tinput\tuncached\tcalls\twallMs"];
  for (const a of ["A", "B"]) {
    t.push(sample(ss, xs, a, 0, n - 1, "all"));
    if (n === 4) {
      t.push(sample(ss, xs, a, 0, 1, "pre"));
      t.push(sample(ss, xs, a, 2, 3, "post"));
    }
    let i = 0;
    while (i < n) {
      t.push(sample(ss, xs, a, i, i, "window_" + String(((i + 1) | 0))));
      i = ((i + 1) | 0);
    }
  }
  return t;
}
