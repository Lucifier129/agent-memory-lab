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
  if (name === "三藏" || name === "唐僧") {
    return "师父";
  }
  if (name === "八戒" || name === "沙僧") {
    return name;
  }
  return "外客";
}

function accepts(group: string, requested: string): boolean {
  return group === requested || (requested === "师徒" && group !== "外客");
}

export function solve(turns: string[], jobs: string[]): string[] {
  let results: string[] = [];
  for (const job of jobs) {
    const args = job.split("\t");
    let i: number = Number(__ladeAt(args, 0)) - 1;
    if (i < 0) {
      i = 0;
    }
    const end = Number(__ladeAt(args, 1));
    const gap = Number(__ladeAt(args, 4));
    let pairs: string[] = [];
    let latest: number = ((-1) | 0);
    let startId: string = "";
    while (i < end && i < turns.length) {
      const fields = __ladeAt(turns, i).split("\t");
      const group = groupOf(__ladeAt(fields, 3));
      if (latest >= 0 && accepts(group, __ladeAt(args, 3)) && !__ladeAt(fields, 5).includes("師父")) {
        if (i - latest <= gap) {
          pairs.push(startId + "-" + __ladeAt(fields, 0));
        }
        latest = ((-1) | 0);
      }
      if (accepts(group, __ladeAt(args, 2)) && ((__ladeAt(fields, 4) === "道" || __ladeAt(fields, 4) === "笑道"))) {
        latest = i;
        startId = __ladeAt(fields, 0);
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
