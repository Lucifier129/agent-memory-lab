function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function groupOf(name: string): string {
  if (name === "行者" || name === "大聖") {
    return "悟空";
  }
  if (name === "三藏" || name === "唐僧" || name === "長老") {
    return "师父";
  }
  if (name === "八戒" || name === "沙僧") {
    return name;
  }
  return "外客";
}

function belongs(name: string, group: string): boolean {
  const g = groupOf(name);
  return g === group || (group === "师徒" && g !== "外客");
}

export function solve(turns: string[], jobs: string[]): string[] {
  const ids: string[] = [];
  const names: string[] = [];
  for (const line of turns) {
    const t = line.split("\t");
    ids.push(__ladeAt(t, 0));
    names.push(__ladeAt(t, 3));
  }
  const out: string[] = [];
  for (const line of jobs) {
    const job = line.split("\t");
    let i: number = Number(__ladeAt(job, 0)) - 1;
    const end = Number(__ladeAt(job, 1));
    const k = Number(__ladeAt(job, 4));
    const pairs: string[] = [];
    while (i < end) {
      if (belongs(__ladeAt(names, i), __ladeAt(job, 2))) {
        let j: number = i + 1;
        while (j < end && j - i <= k) {
          if (__ladeAt(names, j) === __ladeAt(names, i)) {
            break;
          }
          if (belongs(__ladeAt(names, j), __ladeAt(job, 3))) {
            pairs.push(__ladeAt(ids, i) + "-" + __ladeAt(ids, j));
            break;
          }
          j = j + 1;
        }
      }
      i = i + 1;
    }
    if (pairs.length === 0) {
      out.push("-");
    } else {
      out.push(pairs.join(","));
    }
  }
  return out;
}
