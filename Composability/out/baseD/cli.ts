import { blocks, words, evaluate, select, stats } from "./lib.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

function bound(s: string): number {
  if (s.slice(0, 1) === "B") {
    return Number(s.slice(1));
  }
  return Number(s);
}

export function main(raw: string, args: string[]): string {
  if (args.length < 4) {
    return "usage: ./ask tsv|stat|ids|text LO HI 'expr' 'row' ...";
  }
  const mode = __ladeAt(args, 0);
  const rows = blocks(raw, bound(__ladeAt(args, 1)), bound(__ladeAt(args, 2)));
  if (rows.length === 0) {
    return "ERR range";
  }
  const out: string[] = [];
  if (mode === "tsv") {
    out.push(__ladeAt(rows, 0).slice(0, 4) + "\t" + __ladeAt(rows, ((rows.length - 1) | 0)).slice(0, 4));
  }
  const lines = args.slice(4).join("\n").split("\n").filter((x: string) => {
  return x.trim() !== "";
});
  if (lines.length === 0) {
    lines.push("");
  }
  for (const line of lines) {
    const bits = evaluate(rows, __ladeAt(args, 3), words(line.trim()));
    if (bits.slice(0, 3) === "ERR") {
      return bits + " in " + line;
    }
    const ids = select(rows, bits, mode === "text");
    if (mode === "tsv" || mode === "stat") {
      out.push(stats(ids));
    } else {
      if (mode === "ids") {
        if (ids.length === 0) {
          out.push("-");
        } else {
          out.push(ids.join(" "));
        }
      } else {
        if (mode === "text") {
          out.push(ids.join("\n"));
        } else {
          return "ERR mode";
        }
      }
    }
  }
  return out.join("\n");
}
