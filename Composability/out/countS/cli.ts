import { futureAtLeastIds, allIds, windowIds, stats } from "./blocks.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function main(raw: string, args: string[]): string {
  if (args.length < 4) {
    return "ask same|all|after|before|adj|pair|none|once|future|offset lo hi [ids|text] [distance] 'rows'";
  }
  const mode = __ladeAt(args, 0);
  const rows = raw.trim().split("\n");
  const lo = Number(__ladeAt(args, 1).split("B").join(""));
  const hi = Number(__ladeAt(args, 2).split("B").join(""));
  if (!((lo >= 1 && hi >= lo && hi <= rows.length && lo % 1 === 0 && hi % 1 === 0))) {
    return "invalid range";
  }
  const out: string[] = [];
  let k = 3;
  const fmt = __ladeAt(args, k);
  if (fmt === "ids" || fmt === "text") {
    k = ((k + 1) | 0);
  } else {
    out.push(__ladeAt(rows, lo - 1).slice(0, 4) + "\t" + __ladeAt(rows, hi - 1).slice(0, 4));
  }
  let left: number = 1;
  let right: number = 2;
  let least: number = 1;
  let most = ((-1) | 0);
  if (mode === "adj") {
    right = 1;
  } else {
    if (mode === "future") {
      if (((k + 2) | 0) >= args.length) {
        return "expected width minimum queries";
      }
      right = Number(__ladeAt(args, k));
      least = Number(__ladeAt(args, ((k + 1) | 0)));
      k = ((k + 2) | 0);
      if (!((right > 0 && right % 1 === 0 && least >= 0 && least % 1 === 0))) {
        return "invalid width or minimum";
      }
    } else {
      if (mode === "after" || mode === "before" || mode === "pair" || mode === "none" || mode === "once" || mode === "offset") {
        if (((k + 1) | 0) >= args.length) {
          return "missing distance or queries";
        }
        right = Number(__ladeAt(args, k));
        k = ((k + 1) | 0);
        if (!((right % 1 === 0 && ((right > 0 || mode === "offset"))))) {
          return "invalid distance";
        }
        if (mode === "before") {
          left = 0 - right;
          right = ((-1) | 0);
        }
        if (mode === "offset") {
          left = right;
        }
        if (mode === "none") {
          least = 0;
          most = 0;
        }
        if (mode === "once") {
          most = 1;
        }
      } else {
        if (mode !== "same" && mode !== "all") {
          return "unknown task";
        }
      }
    }
  }
  let count = 0;
  while (k < args.length) {
    for (const line of __ladeAt(args, k).split("\n")) {
      const g = line.trim().split("\t").join(" ").split(" ").filter((x: string) => {
  return x !== "";
});
      const n = g.length;
      if (n > 0) {
        count = ((count + 1) | 0);
        let ids: string[] = [];
        if (mode === "all") {
          ids = allIds(raw, lo, hi, g, "");
        } else {
          if (mode === "future") {
            if (n !== 1) {
              return "expected A";
            }
            ids = futureAtLeastIds(raw, lo, hi, __ladeAt(g, 0), right, least);
          } else {
            if (mode === "adj" || mode === "pair") {
              if (n < 3 || n > 4) {
                return "expected A B C [exclude]";
              }
              let d = "";
              if (n === 4) {
                d = __ladeAt(g, 3);
              }
              ids = windowIds(raw, lo, hi, [__ladeAt(g, 0), __ladeAt(g, 1)], d, [__ladeAt(g, 2)], "", left, right, least, most);
            } else {
              if (n < 2 || n > 3) {
                return "expected A B [exclude]";
              }
              let c = "";
              if (n === 3) {
                c = __ladeAt(g, 2);
              }
              if (mode === "same") {
                ids = allIds(raw, lo, hi, [__ladeAt(g, 0), __ladeAt(g, 1)], c);
              } else {
                ids = windowIds(raw, lo, hi, [__ladeAt(g, 0)], c, [__ladeAt(g, 1)], "", left, right, least, most);
              }
            }
          }
        }
        if (fmt === "ids") {
          if (ids.length === 0) {
            out.push("-");
          } else {
            out.push(ids.join(" "));
          }
        } else {
          if (fmt === "text") {
            out.push(line + "\t" + stats(ids));
            for (const id of ids) {
              out.push(__ladeAt(rows, Number(id.slice(1)) - 1));
            }
          } else {
            out.push(stats(ids));
          }
        }
      }
    }
    k = ((k + 1) | 0);
  }
  if (count === 0) {
    return "missing queries";
  }
  return out.join("\n");
}
