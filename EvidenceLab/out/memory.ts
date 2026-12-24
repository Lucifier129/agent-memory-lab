import { key, path, linksAfter } from "./engine.js";
import type { Article, Question } from "./engine.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function index(s: string): number {
  let i = 0;
  while (i < 15) {
    if (key(i) === s) {
      return i;
    }
    i = ((i + 1) | 0);
  }
  throw Error("expected K01..K15");
}

export function query(start: string, updates: string[]): Question {
  const links: number[] = [];
  while (links.length < 15) {
    links.push(((-1) | 0));
  }
  for (const row of updates) {
    const p = row.split("=");
    if (p.length !== 2) {
      throw Error("expected K01=K02, K01=缺 or K01=原");
    }
    __ladeSet(links, index(__ladeAt(p, 0)), __ladeAt(p, 1) === "原" ? ((-1) | 0) : __ladeAt(p, 1) === "缺" ? ((-2) | 0) : index(__ladeAt(p, 1)));
  }
  return { __typename: "Question" as const, id: "cli", start: index(start), links, edit: ((-1) | 0), target: ((-1) | 0) };
}

export function valid(start: number, map: number[], walk: number[]): boolean {
  if (walk.length < 2 || __ladeAt(walk, 0) !== start) {
    return false;
  }
  const seen: number[] = [];
  let i = 0;
  while (i < ((walk.length - 1) | 0)) {
    const x = __ladeAt(walk, i);
    if (x < 0 || seen.includes(x) || __ladeAt(map, x) !== __ladeAt(walk, ((i + 1) | 0))) {
      return false;
    }
    seen.push(x);
    i = ((i + 1) | 0);
  }
  const end = __ladeAt(walk, i);
  return end === ((-1) | 0) || end === ((-2) | 0) || seen.includes(end);
}

export type Response = {
  readonly __typename: "Response";
  readonly route: string[];
  readonly reused: boolean;
  readonly status: string;
  readonly terminal: number;
  readonly action: string;
  readonly actor: string;
  readonly ref: string;
  readonly source: string;
};

export const Response = Object.assign(function Response(fields: Omit<Response, "__typename">): Response {
  return { ...fields, __typename: "Response" as const };
}, { __tag: "Response" as const });

export function resolve(q: Question, cache: number[], book: Article, source: string[]): Response {
  const map = linksAfter(q);
  const reused = valid(q.start, map, cache);
  const proof = reused ? cache : path(q.start, map);
  const route = proof.map((i: number) => {
  return key(i);
});
  const end = __ladeAt(proof, ((proof.length - 1) | 0));
  const k = __ladeAt(proof, ((proof.length - 2) | 0));
  if (end === ((-1) | 0) && k >= 0 && k < book.actors.length && k < book.refs.length && k < book.actions.length) {
    const actor = __ladeAt(book.actors, k);
    const ref = __ladeAt(book.refs, k);
    const action = __ladeAt(book.actions, k);
    const lines = source.filter((s: string) => {
  return s.startsWith(ref + " ");
});
    if (actor.trim() !== "" && action.trim() !== "" && ref !== "" && lines.length === 1 && __ladeAt(lines, 0).trim() !== ref) {
      return { __typename: "Response" as const, route, reused, status: "bound", terminal: k, action, actor, ref, source: __ladeAt(lines, 0) };
    }
  }
  const status = end === ((-2) | 0) ? "missing" : end >= 0 ? "cycle" : "no-evidence";
  return { __typename: "Response" as const, route, reused, status, terminal: ((-1) | 0), action: "", actor: "X", ref: "-", source: "" };
}

export function identity(book: string, actor: string): string {
  if (book === "B" && actor === "白骨精") {
    return "B042";
  }
  if (book === "C" && actor === "红孩儿") {
    return "B050";
  }
  if (book === "C" && actor === "观音菩萨") {
    return "B166";
  }
  return "";
}

export function consult(name: string, q: Question, cache: number[], book: Article, source: string[]): Response {
  const hit = resolve(q, cache, book, source);
  const id = identity(name, hit.actor);
  if (id === "") {
    return hit;
  }
  const anchor = source.filter((s: string) => {
  return s.startsWith(id + " ");
});
  if (anchor.length !== 1 || __ladeAt(anchor, 0).trim() === id) {
    return { __typename: "Response" as const, route: hit.route, reused: hit.reused, status: "no-context", terminal: ((-1) | 0), action: "", actor: "X", ref: "-", source: "" };
  }
  return { __typename: "Response" as const, route: hit.route, reused: hit.reused, status: hit.status, terminal: hit.terminal, action: hit.action, actor: hit.actor, ref: hit.ref, source: hit.source + "\n" + __ladeAt(anchor, 0) };
}
