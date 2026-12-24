function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Question = {
  readonly __typename: "Question";
  readonly id: string;
  readonly start: number;
  readonly links: number[];
  readonly edit: number;
  readonly target: number;
};

export const Question = Object.assign(function Question(fields: Omit<Question, "__typename">): Question {
  return { ...fields, __typename: "Question" as const };
}, { __tag: "Question" as const });

export type Article = {
  readonly __typename: "Article";
  readonly actors: string[];
  readonly refs: string[];
  readonly actions: string[];
};

export const Article = Object.assign(function Article(fields: Omit<Article, "__typename">): Article {
  return { ...fields, __typename: "Article" as const };
}, { __tag: "Article" as const });

export function article(wiki: string): Article {
  const actors: string[] = [];
  const refs: string[] = [];
  const actions: string[] = [];
  for (const row of wiki.split("\n")) {
    const v = row.split("|").map((x: string) => {
  return x.trim();
});
    if (v.length >= 6 && __ladeAt(v, 1).startsWith("K")) {
      if (Number(__ladeAt(v, 1).slice(1)) !== ((actors.length + 1) | 0)) {
        throw Error("table order");
      }
      actors.push(__ladeAt(v, 3));
      refs.push(__ladeAt(v, 4));
      actions.push(__ladeAt(v, 2));
    }
  }
  if (actors.length !== 15) {
    throw Error("article");
  }
  return { __typename: "Article" as const, actors, refs, actions };
}

type State = {
  readonly __typename: "State";
  x: number;
};

export function key(i: number): string {
  if (i === ((-1) | 0)) {
    return "原";
  }
  if (i === ((-2) | 0)) {
    return "缺";
  }
  return "K" + ((i < 9 ? "0" : "")) + String(i + 1);
}

export function trial(seed: number, kind: string, depth: string): Question[] {
  const s: State = { __typename: "State" as const, x: seed * 1009 + 2909 };
  const rand = (n: number): number => {
  s.x = (s.x * 48271) % 2147483647;
  return Math.floor(n * s.x / 2147483647);
};
  const rows: Question[] = [];
  const tags = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 2];
  while (rows.length < 12) {
    const pool: number[] = [];
    const links: number[] = [];
    const walk: number[] = [];
    let i: number = 0;
    while (i < 15) {
      pool.push(i);
      links.push(((-1) | 0));
      i = i + 1;
    }
    while (pool.length > 0) {
      const p = rand(pool.length);
      walk.push(__ladeAt(pool, p));
      __ladeSet(pool, p, __ladeAt(pool, ((pool.length - 1) | 0)));
      pool.pop();
    }
    const len = depth === "short" ? 2 + rand(2) : 7 + rand(4);
    const slot = rand(tags.length);
    const tag = __ladeAt(tags, slot);
    __ladeSet(tags, slot, __ladeAt(tags, ((tags.length - 1) | 0)));
    tags.pop();
    i = 0;
    while (i < len) {
      __ladeSet(links, __ladeAt(walk, i), __ladeAt(walk, i + 1));
      i = i + 1;
    }
    if (tag === 1) {
      __ladeSet(links, __ladeAt(walk, len), __ladeAt(walk, rand(len)));
    }
    if (tag === 2) {
      __ladeSet(links, __ladeAt(walk, len), ((-2) | 0));
    }
    i = len + 1;
    while (i < 14) {
      if (rand(3) !== 0) {
        __ladeSet(links, __ladeAt(walk, i), __ladeAt(walk, i + 1));
      }
      i = i + 1;
    }
    let edit: number = ((-1) | 0);
    let target: number = ((-1) | 0);
    if (kind === "delta") {
      edit = __ladeAt(walk, rand(len));
      target = __ladeAt(links, edit);
      __ladeSet(links, edit, __ladeAt(walk, len + 1));
    }
    rows.push({ __typename: "Question" as const, id: "Q" + String(((101 + rows.length) | 0)), start: __ladeAt(walk, 0), links, edit, target });
  }
  return rows;
}

export function linksAfter(q: Question): number[] {
  const result = q.links.slice(0);
  if (q.edit >= 0) {
    __ladeSet(result, q.edit, q.target);
  }
  return result;
}

export function path(start: number, map: number[]): number[] {
  const route: number[] = [];
  let next = start;
  while (next >= 0 && !route.includes(next)) {
    route.push(next);
    next = __ladeAt(map, next);
  }
  route.push(next);
  return route;
}

export function show(arm: string, book: string, qs: Question[]): string {
  const lines = [book, "每行先给起点，接着是按编号排序的索引。最后如有修订，以修订为准。"];
  for (const q of qs) {
    const parts = [q.id, key(q.start), "｜"];
    let i: number = 0;
    for (const to of q.links) {
      parts.push(key(i) + "=" + key(to));
      i = i + 1;
    }
    if (q.edit >= 0) {
      parts.push("｜修订 " + key(q.edit) + "=" + key(q.target));
    }
    const route = path(q.start, linksAfter(q));
    if (arm === "C") {
      parts.push("｜生效路径 " + route.map((k: number) => {
  return key(k);
}).join("→"));
    }
    if (arm === "T") {
      const live = linksAfter(q);
      const subset: string[] = [];
      i = 0;
      for (const to of live) {
        if (route.includes(i)) {
          subset.push(key(i) + "=" + key(to));
        }
        i = i + 1;
      }
      parts.push("｜生效相关项 " + subset.join(" "));
    }
    lines.push(parts.join(" "));
  }
  return lines.join("\n");
}

export function oracle(q: Question, orig: boolean): number {
  const known: number[] = [];
  let i: number = 0;
  while (i < 15) {
    known.push(((-1) | 0));
    i = i + 1;
  }
  let t = 0;
  while (t < 15) {
    i = 0;
    for (const x of q.links) {
      const to = !orig && q.edit === i ? q.target : x;
      if (to === ((-1) | 0)) {
        __ladeSet(known, i, i);
      }
      if (to >= 0) {
        __ladeSet(known, i, __ladeAt(known, to));
      }
      i = i + 1;
    }
    t = ((t + 1) | 0);
  }
  return __ladeAt(known, q.start);
}

export function byPath(q: Question): number {
  const p = path(q.start, linksAfter(q));
  if (__ladeAt(p, ((p.length - 1) | 0)) === ((-1) | 0)) {
    return __ladeAt(p, ((p.length - 2) | 0));
  }
  return ((-1) | 0);
}
