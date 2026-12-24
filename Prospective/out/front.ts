function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function isProgram(path: string, body: string): boolean {
  const part = path.split(".");
  const last = __ladeAt(part, ((part.length - 1) | 0));
  const ext = ["py", "js", "mjs", "cjs", "ts", "tsx", "sh", "bash", "zsh", "rb", "rs", "c", "cpp", "go", "java", "sql", "R", "lua", "pl", "jl", "lade", "lean", "agda", "ps1", "exs", "awk"];
  if (path === "MEMORY.md" || path === "memory_summary.md") {
    return false;
  }
  if (body.slice(0, 2) === "#!") {
    return true;
  }
  for (const x of ext) {
    if (last === x) {
      return true;
    }
  }
  return false;
}

export function target(path: string, body: string, arm: string): string {
  if (arm === "A" && isProgram(path, body)) {
    return path + ".source.md";
  } else {
    return path;
  }
}

export function present(path: string, body: string, arm: string): string {
  if (arm !== "A" || !isProgram(path, body)) {
    return body;
  }
  let fence = "~~~~";
  while (body.includes(fence)) {
    fence = fence + "~";
  }
  return fence + "text\n" + body + "\n" + fence + "\n";
}

export type PairedTask = {
  readonly __typename: "PairedTask";
  readonly a: number;
  readonly b: number;
};

export const PairedTask = Object.assign(function PairedTask(fields: Omit<PairedTask, "__typename">): PairedTask {
  return { ...fields, __typename: "PairedTask" as const };
}, { __tag: "PairedTask" as const });

export function screen(xs: PairedTask[], a: number, b: number): string {
  if (xs.length !== 15) {
    throw Error("Need 15 paired tasks");
  }
  let na: number = 0;
  let nb: number = 0;
  let wins = 0;
  let losses = 0;
  for (const x of xs) {
    if (x.a > x.b) {
      losses = ((losses + 1) | 0);
    }
    if (x.b > x.a) {
      wins = ((wins + 1) | 0);
    }
    na = na + x.a;
    nb = nb + x.b;
  }
  if (a <= 0 || b <= 0) {
    throw Error("Missing charge");
  }
  const q = nb >= na + 3 && wins >= 3 && b <= 1.05 * a;
  const c = nb >= na && b <= 0.8 * a;
  return ["passA", "passB", "wins", "losses", "outputA", "outputB", "saving", "quality", "cost"].join("\t") + "\n" + [String(na), String(nb), String(wins), String(losses), String(a), String(b), String(1 - b / a), String(q), String(c)].join("\t");
}
