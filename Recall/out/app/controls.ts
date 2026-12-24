import { names, verbs, tag } from "./text.js";
import { actors } from "./service.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function blockAt(ends: number[], offset: number): string {
  let n = 0;
  for (const e of ends) {
    n = ((n + 1) | 0);
    if (offset < e) {
      return "B" + tag(n).slice(1);
    }
  }
  throw Error("outside original");
}

export function rescan(raw: string): string[] {
  const ends: number[] = [];
  const blocks: string[] = [];
  let n = 0;
  for (const line of raw.split("\n")) {
    if (line !== "") {
      const t = line.slice(5);
      n = ((n + t.length) | 0);
      ends.push(n);
      blocks.push(t);
    }
  }
  const passages = blocks.join("").split("「");
  const out: string[] = [];
  let k = 0;
  let pos: number = 0;
  for (const p of passages) {
    if (k > 0 && p.includes("」")) {
      const body = __ladeAt(p.split("」"), 0);
      const prior = __ladeAt(passages, ((k - 1) | 0));
      let best = "";
      let len = 0;
      for (const a of names()) {
        for (const v of verbs()) {
          const marker = a + v + "：";
          if (marker.length > len && prior.endsWith(marker)) {
            len = marker.length;
            best = a + "\t" + v;
          }
        }
      }
      if (len > 0) {
        out.push([tag(((out.length + 1) | 0)), blockAt(ends, pos - len - 1), blockAt(ends, pos + body.length), best, body].join("\t"));
      }
    }
    k = ((k + 1) | 0);
    pos = pos + p.length + 1;
  }
  return out;
}

export function grid(n: number): string[] {
  const jobs: string[] = [];
  for (const a of actors()) {
    for (const b of actors()) {
      for (const k of [1, 2, 5, 10, 50]) {
        for (const start of [1, 2, Math.floor(n / 3), n - 2, n]) {
          const end = start === 1 ? n : Math.min(n, start + 31);
          jobs.push([String(start), String(end), a, b, String(k)].join("\t"));
        }
      }
    }
  }
  return jobs;
}
