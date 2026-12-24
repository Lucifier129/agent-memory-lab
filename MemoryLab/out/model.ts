function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeSet<T>(xs: T[], index: number, value: T): void {
  if (__ladeArrayIndex(index)) { xs[index] = value; }
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export interface Kernel {
  readonly base: unknown;
  readonly action: (label: string) => unknown;
  readonly step: (x: unknown, op: unknown) => unknown;
  readonly join: (x: unknown, y: unknown) => unknown;
  readonly text: (x: unknown) => string;
  readonly enabled: (x: unknown, a: unknown) => boolean;
  readonly now: () => number;
}

export type Vertex = {
  readonly __typename: "Vertex";
  readonly left: number;
  readonly right: number;
  label: string;
  op: unknown;
};

export const Vertex = Object.assign(function Vertex(fields: Omit<Vertex, "__typename">): Vertex {
  return { ...fields, __typename: "Vertex" as const };
}, { __tag: "Vertex" as const });

export type Dag = {
  readonly __typename: "Dag";
  readonly width: number;
  readonly fork: number;
  readonly firstJoin: number;
  readonly vertices: Vertex[];
};

export const Dag = Object.assign(function Dag(fields: Omit<Dag, "__typename">): Dag {
  return { ...fields, __typename: "Dag" as const };
}, { __tag: "Dag" as const });

export type Change = {
  readonly __typename: "Change";
  readonly ids: number[];
  readonly labels: string[];
  readonly before: string[];
  readonly name: string;
};

export const Change = Object.assign(function Change(fields: Omit<Change, "__typename">): Change {
  return { ...fields, __typename: "Change" as const };
}, { __tag: "Change" as const });

export type Cache = {
  readonly __typename: "Cache";
  readonly cells: unknown[];
  readonly checked: number[];
  readonly seen: number[];
  readonly children: number[][];
  epoch: number;
  gap: number;
  probes: unknown[];
  observed: number;
  trusted: boolean;
};

export const Cache = Object.assign(function Cache(fields: Omit<Cache, "__typename">): Cache {
  return { ...fields, __typename: "Cache" as const };
}, { __tag: "Cache" as const });

export type Stats = {
  readonly __typename: "Stats";
  readonly checked: number;
  readonly visitedEdges: number;
  readonly elapsed: number;
};

export const Stats = Object.assign(function Stats(fields: Omit<Stats, "__typename">): Stats {
  return { ...fields, __typename: "Stats" as const };
}, { __tag: "Stats" as const });

export function sizes(): number[] {
  return [1024, 8192, 65536];
}

export function seeds(): number[] {
  return [107, 859, 2027];
}

export function build(k: Kernel, n: number, seed: number): Dag {
  const width = n / 64 - 1;
  const fork = ((width + 1)) / 2;
  const vertices: Vertex[] = [];
  vertices.push({ __typename: "Vertex" as const, left: ((-1) | 0), right: ((-1) | 0), label: "落BE1", op: k.action("落BE1") });
  const ends: number[] = [];
  let lane = 0;
  let random: number = seed;
  while (lane < 64) {
    const hub = ((lane - (((lane % 8) | 0))) | 0);
    let parent: number = lane === hub ? 0 : hub * width + fork;
    let i = 0;
    let qty: number = 0;
    while (i < width) {
      if (((i % 2) | 0) === 0) {
        random = (random * 48271) % 2147483647;
        qty = 1 + random % 9;
      }
      const label = i === width - 1 ? "摘BS" + String(((1 + ((lane % 5) | 0)) | 0)) : ((((i % 2) | 0) === 0 ? "落BE" : "復EB")) + String(qty);
      vertices.push({ __typename: "Vertex" as const, left: parent, right: ((-1) | 0), label, op: k.action(label) });
      parent = ((vertices.length - 1) | 0);
      i = ((i + 1) | 0);
    }
    ends.push(parent);
    lane = ((lane + 1) | 0);
  }
  const firstJoin = vertices.length;
  let j = 0;
  while (j < ((ends.length - 1) | 0)) {
    vertices.push({ __typename: "Vertex" as const, left: __ladeAt(ends, j), right: __ladeAt(ends, ((j + 1) | 0)), label: "both", op: k.base });
    ends.push(((vertices.length - 1) | 0));
    j = ((j + 2) | 0);
  }
  if (vertices.length !== n) {
    throw Error("size");
  }
  return { __typename: "Dag" as const, width, fork, firstJoin, vertices };
}

function patch(g: Dag, name: string, ids: number[], labels: string[]): Change {
  const before: string[] = [];
  let j = 0;
  for (const id of ids) {
    const old = __ladeAt(g.vertices, id).label;
    if (old === __ladeAt(labels, j) || id >= g.firstJoin) {
      throw Error("bad edit");
    }
    before.push(old);
    j = ((j + 1) | 0);
  }
  return { __typename: "Change" as const, ids, labels, before, name };
}

export function scenarios(g: Dag): Change[] {
  const w = g.width;
  const a = 13 * w + 1;
  const hub = 8 * w + 1;
  const mid = a + g.fork;
  const many: number[] = [];
  const edits: string[] = [];
  let j = 1;
  while (j < 64) {
    many.push(j * w + g.fork + 1);
    edits.push("落BE10");
    j = ((j + 8) | 0);
  }
  return [patch(g, "root", [0], ["落BE2"]), patch(g, "hub-before", [hub + g.fork - 2], ["落BE10"]), patch(g, "hub-after", [hub + g.fork], ["落BE10"]), patch(g, "early", [a], ["落BE10"]), patch(g, "mid", [mid], ["落BE10"]), patch(g, "late", [a + w - 1], ["摘BS6"]), patch(g, "same-balance", [a, a + 1], ["落BE10", "復EB10"]), patch(g, "overdraft", [a, a + 1], ["復EB3", "落BE3"]), patch(g, "eight", many, edits)];
}

export function empty(k: Kernel, g: Dag): Cache {
  const cells: unknown[] = [];
  const checked: number[] = [];
  for (const v of g.vertices) {
    cells.push(k.base);
    checked.push(0);
  }
  return { __typename: "Cache" as const, cells, checked, seen: [], children: [], epoch: 0, gap: 128, probes: [], observed: 0, trusted: false };
}

export function indexGraph(g: Dag, c: Cache): void {
  c.trusted = false;
  for (const v of g.vertices) {
    c.children.push([]);
    c.seen.push(0);
  }
  let id = 0;
  for (const v of g.vertices) {
    if (v.left >= 0) {
      __ladeAt(c.children, v.left).push(id);
    }
    if (v.right >= 0) {
      __ladeAt(c.children, v.right).push(id);
    }
    id = ((id + 1) | 0);
  }
}

function compute(k: Kernel, g: Dag, c: Cache, id: number): void {
  const v = __ladeAt(g.vertices, id);
  const x = v.left < 0 ? k.base : c.cells[v.left];
  __ladeSet(c.cells, id, v.right < 0 ? k.step(x, v.op) : k.join(x, c.cells[v.right]));
  if (c.probes.length > 0) {
    for (const op of c.probes) {
      if (k.enabled(c.cells[id], op)) {
        c.observed = c.observed + 1;
      }
    }
  }
  __ladeSet(c.checked, id, c.epoch);
}

export function rebuild(k: Kernel, g: Dag, c: Cache): void {
  let id = 0;
  while (id < g.vertices.length) {
    compute(k, g, c, id);
    id = ((id + 1) | 0);
  }
}

function checkpoints(k: Kernel, g: Dag, c: Cache, ids: number[]): number {
  const begin: number[] = [];
  let lane = 0;
  while (lane < 64) {
    begin.push(g.width);
    lane = ((lane + 1) | 0);
  }
  for (const id of ids) {
    if (id === 0) {
      rebuild(k, g, c);
      return g.vertices.length;
    }
    const b = Math.floor(((id - 1)) / g.width);
    const offset = ((id - 1)) % g.width;
    __ladeSet(begin, b, Math.min(__ladeAt(begin, b), c.gap * Math.floor(offset / c.gap)));
    if (b % 8 === 0 && offset < g.fork) {
      let child = b + 1;
      while (child < b + 8) {
        __ladeSet(begin, child, 0);
        child = child + 1;
      }
    }
  }
  let total: number = 0;
  lane = 0;
  for (const pos of begin) {
    let id = lane * g.width + 1 + pos;
    const limit = ((((lane + 1) | 0))) * g.width + 1;
    while (id < limit) {
      compute(k, g, c, id);
      total = total + 1;
      id = id + 1;
    }
    lane = ((lane + 1) | 0);
  }
  let id = g.firstJoin;
  while (id < g.vertices.length) {
    compute(k, g, c, id);
    id = id + 1;
  }
  return total + g.vertices.length - g.firstJoin;
}

export function modify(k: Kernel, g: Dag, change: Change, undo: boolean): void {
  const labels = undo ? change.before : change.labels;
  let ix = 0;
  for (const id of change.ids) {
    const v = __ladeAt(g.vertices, id);
    v.label = __ladeAt(labels, ix);
    v.op = k.action(v.label);
    ix = ((ix + 1) | 0);
  }
}

export function apply(k: Kernel, g: Dag, c: Cache, mode: string, change: Change, undo: boolean): Stats {
  const start = k.now();
  c.epoch = c.epoch + 1;
  modify(k, g, change, undo);
  let checked: number = 0;
  let visitedEdges: number = 0;
  if (mode === "F" || (mode === "D" && !c.trusted)) {
    rebuild(k, g, c);
    checked = g.vertices.length;
  } else {
    if (mode === "K") {
      checked = checkpoints(k, g, c, change.ids);
    } else {
      if (mode === "D") {
        const queue: number[] = [];
        for (const id of change.ids) {
          if (__ladeAt(c.seen, id) !== c.epoch) {
            __ladeSet(c.seen, id, c.epoch);
            queue.push(id);
          }
        }
        let i = 0;
        while (i < queue.length) {
          const id = __ladeAt(queue, i);
          for (const child of __ladeAt(c.children, id)) {
            visitedEdges = visitedEdges + 1;
            if (__ladeAt(c.seen, child) !== c.epoch) {
              __ladeSet(c.seen, child, c.epoch);
              queue.push(child);
            }
          }
          i = ((i + 1) | 0);
        }
        queue.sort((a: number, b: number) => {
  return a - b;
});
        for (const id of queue) {
          compute(k, g, c, id);
        }
        checked = queue.length;
      } else {
        throw Error(mode);
      }
    }
  }
  return { __typename: "Stats" as const, checked, visitedEdges, elapsed: k.now() - start };
}

export function validate(g: Dag, c: Cache): boolean {
  const n = g.vertices.length;
  c.trusted = false;
  if (c.children.length !== n) {
    return false;
  }
  let count = 0;
  let id = 0;
  for (const edges of c.children) {
    let prev: number = id;
    for (const child of edges) {
      if (child <= prev || child >= n) {
        return false;
      }
      const v = __ladeAt(g.vertices, child);
      if (v.left !== id && v.right !== id) {
        return false;
      }
      prev = child;
      count = ((count + 1) | 0);
    }
    id = ((id + 1) | 0);
  }
  let expected = 0;
  for (const v of g.vertices) {
    if (v.left >= 0) {
      expected = ((expected + 1) | 0);
    }
    if (v.right >= 0) {
      expected = ((expected + 1) | 0);
    }
  }
  c.trusted = count === expected;
  return c.trusted;
}

export function probes(k: Kernel, n: number): unknown[] {
  const ops: unknown[] = [];
  let i = 0;
  while (i < n) {
    const label = __ladeAt(["復EB", "落BE", "摘BS"], ((i % 3) | 0)) + String(1 + Math.floor(((i / 3) | 0)));
    ops.push(k.action(label));
    i = ((i + 1) | 0);
  }
  return ops;
}
