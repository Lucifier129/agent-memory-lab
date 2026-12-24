function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function postings(lines: string[], col: string): number[] {
  const ids: number[] = [];
  for (const token of col.split("|")) {
    let j = 0;
    for (const text of lines) {
      if (text.slice(5).split(token).length > 1 && !ids.includes(j)) {
        ids.push(j);
      }
      j = ((j + 1) | 0);
    }
  }
  return ids;
}

export function check(raw: string, body: string, gold: string[]): boolean {
  const nums = __ladeAt(gold, 0).split(" ");
  const lines = raw.split("\n").slice(Number(__ladeAt(nums, 0).slice(1)) - 1, Number(__ladeAt(nums, 1).slice(1)));
  const blocks = body.trim().split("\n");
  const queries = blocks.slice(1, ((blocks.length - 1) | 0));
  const next = body.includes("第1或第2");
  const mix = body.includes("紧接着");
  const minus = body.includes("排除词组");
  let i = 1;
  for (const row of queries) {
    const col = row.trim().split(" ");
    const left = postings(lines, __ladeAt(col, 0));
    const right = postings(lines, __ladeAt(col, 1));
    const third = col.length === 3 ? postings(lines, __ladeAt(col, 2)) : [];
    const eligible: number[] = [];
    for (const j of right) {
      if (next) {
        eligible.push(j - 1);
        eligible.push(j - 2);
      } else {
        eligible.push(j);
      }
    }
    const chosen = left.filter((x: number) => {
  return eligible.includes(x) && ((!minus || !third.includes(x))) && ((!mix || third.includes(x + 1)));
});
    const refs: string[] = [];
    let k = 0;
    for (const block of lines) {
      if (chosen.includes(k)) {
        refs.push(block.slice(0, 4));
      }
      k = ((k + 1) | 0);
    }
    const correct = refs.length === 0 ? "0 - -" : [String(refs.length), __ladeAt(refs, 0), __ladeAt(refs, ((refs.length - 1) | 0))].join(" ");
    if (__ladeAt(gold, i) !== correct) {
      return false;
    }
    i = ((i + 1) | 0);
  }
  return i === gold.length;
}
