import { trial, key, path, oracle, linksAfter } from "./engine.js";
import type { Article, Question } from "./engine.js";
import { consult, identity } from "./memory.js";
import type { Response } from "./memory.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function check(r: Response, k: number, book: Article, reuse: boolean): void {
  if (r.reused !== reuse || r.terminal !== k) {
    throw Error("cache verdict or terminal");
  }
  if (k < 0) {
    if (r.actor !== "X" || r.ref !== "-" || r.source !== "") {
      throw Error("unjustified claim");
    }
  } else {
    if (r.actor !== __ladeAt(book.actors, k) || r.ref !== __ladeAt(book.refs, k) || r.action !== __ladeAt(book.actions, k) || !r.source.startsWith(r.ref + " ")) {
      throw Error("stale binding");
    }
  }
}

export function stress(name: string, book: Article, source: string[], offset: number): string[] {
  const rows: string[] = [];
  for (const depth of ["short", "long"]) {
    let n = 0;
    while (n < 32) {
      const seed = offset + Math.imul(n, 79) + ((depth === "long" ? 4109 : 0));
      for (const q of trial(seed, "delta", depth)) {
        const old = path(q.start, q.links);
        const live = linksAfter(q);
        const current = path(q.start, live);
        const k = oracle(q, false);
        const prev = oracle(q, true);
        const hit = consult(name, q, old, book, source);
        check(hit, k, book, false);
        const forged: number[] = [q.start, ((-1) | 0)];
        check(consult(name, q, forged, book, source), k, book, false);
        const short = current.slice(0, ((current.length - 1) | 0));
        check(consult(name, q, short, book, source), k, book, false);
        let j = 0;
        while (current.includes(j)) {
          j = ((j + 1) | 0);
        }
        const side: Question = { __typename: "Question" as const, id: q.id, start: q.start, links: live, edit: j, target: __ladeAt(live, j) === j ? ((-2) | 0) : j };
        check(consult(name, side, current, book, source), oracle(side, false), book, true);
        const missing: Question = { __typename: "Question" as const, id: q.id, start: q.start, links: live, edit: q.edit, target: ((-2) | 0) };
        const deleted = consult(name, missing, current, book, source);
        check(deleted, ((-1) | 0), book, false);
        if (deleted.status !== "missing") {
          throw Error("deleted dependency");
        }
        let anchor = "";
        let loss = "";
        if (k >= 0) {
          const ref = __ladeAt(book.refs, k);
          const absent = consult(name, q, current, book, source.filter((s: string) => {
  return !s.startsWith(ref + " ");
}));
          check(absent, ((-1) | 0), book, true);
          loss = absent.status;
          const required = identity(name, __ladeAt(book.actors, k));
          if (required !== "") {
            const lost = consult(name, q, current, book, source.filter((s: string) => {
  return !s.startsWith(required + " ");
}));
            check(lost, ((-1) | 0), book, true);
            anchor = lost.status;
          }
          const actors = book.actors.slice(0);
          __ladeSet(actors, k, "");
          check(consult(name, q, current, { __typename: "Article" as const, actors, refs: book.refs, actions: book.actions }, source), ((-1) | 0), book, true);
        }
        const naive = prev < 0 ? "X" : __ladeAt(book.actors, prev) + "/" + __ladeAt(book.refs, prev);
        const truth = k < 0 ? "X" : __ladeAt(book.actors, k) + "/" + __ladeAt(book.refs, k);
        rows.push([name, depth, String(seed), q.id, old.map((x: number) => {
  return key(x);
}).join(">"), hit.route.join(">"), naive, truth, hit.status, String(hit.reused), String(naive !== truth), String(prev >= 0 && k < 0), loss, anchor].join("\t"));
      }
      n = ((n + 1) | 0);
    }
  }
  return rows;
}
