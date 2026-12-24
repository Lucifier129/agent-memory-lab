function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function belongs(name: string, group: string): boolean {
  const monkey = name === "行者" || name === "大聖";
  const master = name === "三藏" || name === "唐僧";
  const team = monkey || master || name === "八戒" || name === "沙僧";
  if (group === "悟空") {
    return monkey;
  }
  if (group === "师父") {
    return master;
  }
  if (group === "师徒") {
    return team;
  }
  if (group === "外客") {
    return !team;
  }
  return name === group;
}

export function solve(turns: string[], jobs: string[]): string[] {
  let results: string[] = [];
  for (const job of jobs) {
    const fields = job.split("\t");
    const lower = Number(__ladeAt(fields, 0)) - 1;
    const k = Number(__ladeAt(fields, 4));
    let i: number = Number(__ladeAt(fields, 1)) - 1;
    let next: number = ((-1) | 0);
    let reply: string = "";
    let reversed: string[] = [];
    while (i >= lower) {
      const row = __ladeAt(turns, i).split("\t");
      if (next > i && next - i <= k && belongs(__ladeAt(row, 3), __ladeAt(fields, 2)) && ((__ladeAt(row, 4) === "道" || __ladeAt(row, 4) === "笑道"))) {
        reversed.push(__ladeAt(row, 0) + "-" + reply);
        next = ((-1) | 0);
      }
      if (belongs(__ladeAt(row, 3), __ladeAt(fields, 3)) && !__ladeAt(row, 5).includes("師父")) {
        next = i;
        reply = __ladeAt(row, 0);
      }
      i = i - 1;
    }
    let pairs: string[] = [];
    let p: number = reversed.length;
    while (p > 0) {
      p = p - 1;
      pairs.push(__ladeAt(reversed, p));
    }
    if (pairs.length === 0) {
      results.push("-");
    } else {
      results.push(pairs.join(","));
    }
  }
  return results;
}
