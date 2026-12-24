function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export interface Chain {
  readonly b: number;
  readonly e: number;
  readonly can: (op: string) => boolean;
  readonly call: (op: string) => Chain;
}

export function chain(b: number, e: number): Chain {
  const can = (op: string): boolean => {
  const k = Number(op.slice(3));
  const verb = op.slice(0, 3);
  return k > 0 && k % 1 === 0 && (((verb === "復EB" && e >= k) || (((verb === "落BE" || verb === "摘BS")) && b >= k)));
};
  return ({
  b: b,
  e: e,
  can: can,
  call: (op: string): Chain => {
    if (!can(op)) {
      throw Error("blocked " + op);
    }
    const k = Number(op.slice(3));
    if (op.startsWith("復")) {
      return chain(b + k, e - k);
    }
    if (op.startsWith("落")) {
      return chain(b - k, e + k);
    }
    return chain(b - k, e);
  },
} satisfies Chain);
}

export function origin(stage: string): Chain {
  if (stage === "落地") {
    return chain(25, 1);
  }
  if (stage === "查數") {
    return chain(22, 1);
  }
  if (stage === "倒樹") {
    return chain(0, 23);
  }
  if (stage === "復樹") {
    return chain(23, 0);
  }
  if (stage === "會後") {
    return chain(13, 0);
  }
  throw Error(stage);
}

export function judge(row: string): string {
  const fields = row.split("\t");
  let state = origin(__ladeAt(fields, 1));
  for (const s of __ladeAt(fields, 2).split(" ")) {
    if (!state.can(s)) {
      return "X";
    }
    state = state.call(s);
  }
  if (!state.can(__ladeAt(fields, 3))) {
    return "A";
  }
  if (!state.call(__ladeAt(fields, 3)).can(__ladeAt(fields, 4))) {
    return "B";
  }
  return "Y";
}
