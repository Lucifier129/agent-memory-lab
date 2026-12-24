import { facts, at } from "./roles.js";
import type { Fact } from "./roles.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Request = {
  readonly __typename: "Request";
  readonly name: string;
  readonly id: string;
  readonly atV: number;
};

export const Request = Object.assign(function Request(fields: Omit<Request, "__typename">): Request {
  return { ...fields, __typename: "Request" as const };
}, { __tag: "Request" as const });

export type SetOfQuestions = {
  readonly __typename: "SetOfQuestions";
  readonly history: string[];
  readonly tasks: Request[];
};

export const SetOfQuestions = Object.assign(function SetOfQuestions(fields: Omit<SetOfQuestions, "__typename">): SetOfQuestions {
  return { ...fields, __typename: "SetOfQuestions" as const };
}, { __tag: "SetOfQuestions" as const });

type Seed = {
  readonly __typename: "Seed";
  x: number;
};

function pad(x: number): string {
  if (x < 10) {
    return "00" + String(x);
  }
  if (x < 100) {
    return "0" + String(x);
  }
  return String(x);
}

export function batch(seed: number): SetOfQuestions {
  const s: Seed = { __typename: "Seed" as const, x: seed * 7919 + 3571 };
  const rand = (n: number): number => {
  s.x = (s.x * 48271) % 2147483647;
  return Math.floor(n * s.x / 2147483647);
};
  const names = ["孙悟空", "沙僧", "猪八戒", "唐僧", "清风", "明月", "镇元子", "寿星", "福星", "禄星", "东方朔", "观音菩萨"];
  const orig = facts();
  const history: string[] = [];
  for (const day of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const shuffled = orig.map((f: Fact) => {
  return f.id;
});
    while (shuffled.length > 0) {
      const i = rand(shuffled.length);
      const slot = __ladeAt(shuffled, i);
      __ladeSet(shuffled, i, __ladeAt(shuffled, ((shuffled.length - 1) | 0)));
      shuffled.pop();
      const who = rand(5) === 0 ? "RESET" : __ladeAt(names, rand(names.length));
      history.push(["V" + pad(((history.length + 1) | 0)), slot, who].join(" "));
    }
  }
  const tasks: Request[] = [];
  let t = 0;
  while (t < 12) {
    const id = __ladeAt(orig, ((Math.imul(t, 7) + seed)) % 15).id;
    const atV = t === 0 ? rand(10) : t === 1 ? 120 : 12 + rand(109);
    tasks.push({ __typename: "Request" as const, name: "Q" + pad(((t + 1) | 0)), id, atV });
    t = ((t + 1) | 0);
  }
  return { __typename: "SetOfQuestions" as const, history, tasks };
}

function snapshot(history: string[], limit: number): string[] {
  const last: string[] = [];
  for (const item of history) {
    const f = item.split(" ");
    if (Number(__ladeAt(f, 0).slice(1)) <= limit) {
      const i = Number(__ladeAt(f, 1).slice(1)) - 1;
      while (last.length <= i) {
        last.push("");
      }
      __ladeSet(last, i, item);
    }
  }
  const survivors = last.filter((x: string) => {
  return x !== "";
});
  survivors.sort((a: string, b: string) => {
  return Number(a.slice(1, 4)) - Number(b.slice(1, 4));
});
  return survivors;
}

export function rendered(arm: string, changes: string[], queries: Request[], wiki: string): string {
  const result = [wiki, "以下为此改编本的变更。RESET 表示恢复原书人物，证据仍是该次 V 编号。"];
  const checkpoint: string[][] = [];
  if (arm === "C") {
    let t = 0;
    while (t <= changes.length) {
      checkpoint.push(snapshot(changes, t));
      t = ((t + 16) | 0);
    }
  }
  for (const f of facts()) {
    const q = queries.filter((r: Request) => {
  return r.id === f.id;
});
    if (q.length > 0) {
      const r = __ladeAt(q, 0);
      if (arm === "W") {
        const seq = changes.filter((a: string) => {
  return __ladeAt(a.split(" "), 1) === f.id;
});
        result.push(f.id + " " + seq.map((a: string) => {
  return a.slice(0, 4) + "=" + __ladeAt(a.split(" "), 2);
}).join(" "));
      } else {
        if (arm === "C" || arm === "R") {
          const cp = Math.floor(r.atV / 16);
          const seq = arm === "C" ? __ladeAt(checkpoint, cp).concat(changes.slice(cp * 16, r.atV)) : changes;
          const current = at(f.id, r.atV, seq);
          result.push([f.id, "截至V" + pad(r.atV), current.actor, current.ref].join(" "));
        } else {
          if (arm === "T") {
            const seq = changes.filter((a: string) => {
  return __ladeAt(a.split(" "), 1) === f.id && Number(a.slice(1, 4)) <= r.atV;
});
            result.push(f.id + " 截至V" + pad(r.atV) + " " + seq.map((a: string) => {
  return a.slice(0, 4) + "=" + __ladeAt(a.split(" "), 2);
}).join(" "));
          } else {
            throw Error(arm);
          }
        }
      }
    }
  }
  return result.join("\n");
}

export function prompts(tasks: Request[]): string {
  return tasks.map((r: Request) => {
  return [r.name, "V" + pad(r.atV), __ladeAt(facts().filter((f: Fact) => {
  return f.id === r.id;
}), 0).action].join(" ");
}).join("\n");
}
