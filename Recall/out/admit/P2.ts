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

function accepts(group: string, requested: string): boolean {
  return group !== "" && ((group === requested || (requested === "师徒" && group !== "外客")));
}

export function solve(turns: string[], jobs: string[]): string[] {
  let ids: string[] = [];
  let names: string[] = [];
  let groups: string[] = [];
  for (const row of turns) {
    const fields = row.split("\t");
    ids.push(__ladeAt(fields, 0));
    names.push(__ladeAt(fields, 3));
    groups.push(groupOf(__ladeAt(fields, 3)));
  }
  let results: string[] = [];
  for (const job of jobs) {
    const args = job.split("\t");
    let i: number = Number(__ladeAt(args, 0)) - 1;
    const end = Number(__ladeAt(args, 1));
    const gap = Number(__ladeAt(args, 4));
    let pairs: string[] = [];
    while (i < end && i < turns.length) {
      if (i >= 0 && accepts(__ladeAt(groups, i), __ladeAt(args, 2))) {
        let j: number = i + 1;
        while (j < end && j < turns.length && j <= i + gap) {
          if (__ladeAt(names, j) === __ladeAt(names, i)) {
            break;
          }
          if (accepts(__ladeAt(groups, j), __ladeAt(args, 3))) {
            pairs.push(__ladeAt(ids, i) + "-" + __ladeAt(ids, j));
            break;
          }
          j = j + 1;
        }
      }
      i = i + 1;
    }
    if (pairs.length === 0) {
      results.push("-");
    } else {
      results.push(pairs.join(","));
    }
  }
  return results;
}
