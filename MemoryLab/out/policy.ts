import type { Dag, Change } from "./model.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function edit(g: Dag, pos: string, seed: number): Change {
  const w = g.width;
  const hub = (seed % 8) * 8;
  const lane = hub + 1 + seed % 7;
  const ids: number[] = [];
  if (pos === "root") {
    ids.push(0);
  } else {
    if (pos === "shared") {
      ids.push(hub * w + 1 + g.fork - 2);
    } else {
      if (pos === "middle") {
        ids.push(lane * w + 1 + g.fork);
      } else {
        if (pos === "tail") {
          ids.push(((lane + 1)) * w);
        } else {
          if (pos === "near") {
            ids.push(((lane + 1)) * w - 2 * ((1 + seed % 4)));
          } else {
            if (pos === "multi") {
              let j = 0;
              while (j < 8) {
                ids.push(((((Math.imul(8, j) + 2) | 0))) * w - 2 * ((1 + seed % 7)));
                j = ((j + 1) | 0);
              }
            } else {
              throw Error(pos);
            }
          }
        }
      }
    }
  }
  const labels = ids.map((i: number): string => {
  return i === 0 ? "落BE2" : i % w === 0 ? "摘BS6" : "落BE10";
});
  const before = ids.map((i: number) => {
  return __ladeAt(g.vertices, i).label;
});
  return { __typename: "Change" as const, ids, labels, before, name: pos };
}

export function choose(n: number, gap: number, cost: number, pos: string, horizon: number): string {
  if (pos === "root") {
    return "F";
  }
  const width = n / 64 - 1;
  const penalty = pos === "multi" ? 8 : 1;
  const late = pos === "tail" || pos === "near" || pos === "multi";
  const touched = late ? Math.imul(12, penalty) : pos === "shared" ? 7.5 * width : width / 2;
  const saved = late ? Math.max(0, ((width % gap - 6)) * penalty) + 55 : pos === "middle" ? 55 + (n / 128) % gap : 55;
  const unit = 118 + cost * 34;
  const index = n * 83 / horizon;
  if (saved * unit > index + touched * 70 + 1500) {
    return "D";
  }
  return "K";
}
