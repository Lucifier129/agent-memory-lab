function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function rankBits(bits: string, start: number, step: number): string {
  if (!((start >= 1 && step >= 1 && start % 1 === 0 && step % 1 === 0))) {
    return "ERR rank";
  }
  let i = 0;
  let rank = 0;
  let out = "";
  while (i < bits.length) {
    const hit = bits.slice(i, ((i + 1) | 0)) === "1";
    if (hit) {
      rank = ((rank + 1) | 0);
    }
    if (hit && rank >= start && ((rank - start)) % step === 0) {
      out = out + "1";
    } else {
      out = out + "0";
    }
    i = ((i + 1) | 0);
  }
  return out;
}

export function blocks(raw: string, lo: number, hi: number): string[] {
  const rows: string[] = [];
  for (const line of raw.split("\n")) {
    if (line !== "") {
      const n = Number(line.slice(1, 4));
      if (n >= lo && n <= hi) {
        rows.push(line);
      }
    }
  }
  return rows;
}

export function words(s: string): string[] {
  return s.split("\t").join(" ").split(" ").filter((x: string) => {
  return x !== "";
});
}

export function literals(rows: string[], group: string): string {
  const terms = group.split("|");
  let bits = "";
  for (const row of rows) {
    const body = row.slice(5);
    let bit = "0";
    for (const t of terms) {
      if (t !== "" && body.includes(t)) {
        bit = "1";
      }
    }
    bits = bits + bit;
  }
  return bits;
}

export function windowBits(bits: string, left: number, right: number, minHits: number): string {
  const sums: number[] = [0];
  let i = 0;
  while (i < bits.length) {
    sums.push(__ladeAt(sums, i) + Number(bits.slice(i, ((i + 1) | 0))));
    i = ((i + 1) | 0);
  }
  i = 0;
  let out = "";
  while (i < bits.length) {
    let a = i + left;
    let b = i + right + 1;
    if (a < 0) {
      a = 0;
    }
    if (b > bits.length) {
      b = bits.length;
    }
    if (b > a && __ladeAt(sums, b) - __ladeAt(sums, a) >= minHits) {
      out = out + "1";
    } else {
      out = out + "0";
    }
    i = ((i + 1) | 0);
  }
  return out;
}

export function combine(a: string, b: string, op: string): string {
  let i = 0;
  let out = "";
  while (i < a.length) {
    const x = a.slice(i, ((i + 1) | 0)) === "1";
    const y = b.slice(i, ((i + 1) | 0)) === "1";
    if ((op === "!" && !x) || (op === "&" && x && y) || (op === "+" && ((x || y))) || (op === "-" && x && !y) || (op === "^" && x !== y)) {
      out = out + "1";
    } else {
      out = out + "0";
    }
    i = ((i + 1) | 0);
  }
  return out;
}

export function evaluate(rows: string[], expr: string, cols: string[]): string {
  const names = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let stack: string[] = [];
  for (const token of words(expr)) {
    const n = stack.length;
    const head = token.slice(0, 1);
    if (token === "&" || token === "+" || token === "-" || token === "^") {
      if (n < 2) {
        return "ERR " + token;
      }
      const merged = combine(__ladeAt(stack, ((n - 2) | 0)), __ladeAt(stack, ((n - 1) | 0)), token);
      stack = stack.slice(0, ((n - 2) | 0));
      stack.push(merged);
    } else {
      if (token === "!" || head === "@" || head === "#") {
        if (n < 1) {
          return "ERR " + token;
        }
        const top = __ladeAt(stack, ((n - 1) | 0));
        stack = stack.slice(0, ((n - 1) | 0));
        if (token === "!") {
          stack.push(combine(top, "", "!"));
        } else {
          if (head === "#") {
            const parts = token.slice(1).split(":");
            if (parts.length !== 2) {
              return "ERR " + token;
            }
            const picked = rankBits(top, Number(__ladeAt(parts, 0)), Number(__ladeAt(parts, 1)));
            if (picked.slice(0, 3) === "ERR") {
              return picked;
            }
            stack.push(picked);
          } else {
            const p = token.slice(1).split(":");
            if (p.length > 3 || p.filter((x: string) => {
  return x === "";
}).length > 0) {
              return "ERR " + token;
            }
            const l = Number(__ladeAt(p, 0));
            let r = l;
            let k: number = 1;
            if (p.length > 1) {
              r = Number(__ladeAt(p, 1));
            }
            if (p.length > 2) {
              k = Number(__ladeAt(p, 2));
            }
            if (!((l <= r && k >= 1 && l % 1 === 0 && r % 1 === 0 && k % 1 === 0))) {
              return "ERR " + token;
            }
            stack.push(windowBits(top, l, r, k));
          }
        }
      } else {
        if (token === "*") {
          stack.push(combine(literals(rows, ""), "", "!"));
        } else {
          if (head === "=") {
            stack.push(literals(rows, token.slice(1)));
          } else {
            let j = 0;
            while (j < names.length && names.slice(j, ((j + 1) | 0)) !== token) {
              j = ((j + 1) | 0);
            }
            if (j >= 26 || j >= cols.length) {
              return "ERR " + token;
            }
            stack.push(literals(rows, __ladeAt(cols, j)));
          }
        }
      }
    }
  }
  if (stack.length !== 1) {
    return "ERR stack";
  }
  return __ladeAt(stack, 0);
}

export function select(rows: string[], bits: string, full: boolean): string[] {
  const result: string[] = [];
  if (bits.slice(0, 3) === "ERR") {
    result.push(bits);
    return result;
  }
  let i = 0;
  for (const row of rows) {
    if (bits.slice(i, ((i + 1) | 0)) === "1") {
      if (full) {
        result.push(row);
      } else {
        result.push(row.slice(0, 4));
      }
    }
    i = ((i + 1) | 0);
  }
  return result;
}

export function query(raw: string, lo: number, hi: number, expr: string, cols: string[]): string[] {
  const rows = blocks(raw, lo, hi);
  return select(rows, evaluate(rows, expr, cols), false);
}

export function stats(ids: string[]): string {
  if (ids.length === 0) {
    return "0\t-\t-";
  }
  if (__ladeAt(ids, 0).slice(0, 3) === "ERR") {
    return __ladeAt(ids, 0);
  }
  return String(ids.length) + "\t" + __ladeAt(ids, 0) + "\t" + __ladeAt(ids, ((ids.length - 1) | 0));
}
