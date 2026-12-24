// out/countS/blocks.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function containsAny(body, terms) {
  for (const t of terms) {
    if (t !== "" && body.includes(t)) {
      return true;
    }
  }
  return false;
}
function hasAll(body, groups) {
  for (const g of groups) {
    if (!containsAny(body, g.split("|"))) {
      return false;
    }
  }
  return true;
}
function windowIds(raw, lo, hi, here, exclude, there, avoid, left, right, minimum, maximum) {
  const rows = raw.trim().split("\n");
  const ids = [];
  const bad = exclude.split("|");
  const skip = avoid.split("|");
  let i = lo - 1;
  while (i < hi) {
    const body = __ladeAt(rows, i).slice(5);
    if (hasAll(body, here) && !containsAny(body, bad)) {
      let j = i + left;
      if (j < lo - 1) {
        j = lo - 1;
      }
      let n = 0;
      while (j <= i + right && j < hi) {
        const other = __ladeAt(rows, j).slice(5);
        if (hasAll(other, there) && !containsAny(other, skip)) {
          n = n + 1 | 0;
        }
        j = j + 1;
      }
      if (n >= minimum && (maximum < 0 || n <= maximum)) {
        ids.push(__ladeAt(rows, i).slice(0, 4));
      }
    }
    i = i + 1;
  }
  return ids;
}
function allIds(raw, lo, hi, groups, exclude) {
  const empty = [];
  return windowIds(raw, lo, hi, groups, exclude, empty, "", 1, 0, 0, 0);
}
function stats(ids) {
  if (ids.length === 0) {
    return "0	-	-";
  }
  return String(ids.length) + "	" + __ladeAt(ids, 0) + "	" + __ladeAt(ids, ids.length - 1 | 0);
}
function futureAtLeastIds(raw, lo, hi, a, width, minimum) {
  const empty = [];
  return windowIds(raw, lo, hi, empty, "", [a], "", 1, width, minimum, -1 | 0);
}

// out/countS/cli.ts
function __ladeArrayIndex2(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt2(xs, index) {
  return __ladeArrayIndex2(index) ? xs[index] : void 0;
}
function main(raw, args) {
  if (args.length < 4) {
    return "ask same|all|after|before|adj|pair|none|once|future|offset lo hi [ids|text] [distance] 'rows'";
  }
  const mode = __ladeAt2(args, 0);
  const rows = raw.trim().split("\n");
  const lo = Number(__ladeAt2(args, 1).split("B").join(""));
  const hi = Number(__ladeAt2(args, 2).split("B").join(""));
  if (!(lo >= 1 && hi >= lo && hi <= rows.length && lo % 1 === 0 && hi % 1 === 0)) {
    return "invalid range";
  }
  const out = [];
  let k = 3;
  const fmt = __ladeAt2(args, k);
  if (fmt === "ids" || fmt === "text") {
    k = k + 1 | 0;
  } else {
    out.push(__ladeAt2(rows, lo - 1).slice(0, 4) + "	" + __ladeAt2(rows, hi - 1).slice(0, 4));
  }
  let left = 1;
  let right = 2;
  let least = 1;
  let most = -1 | 0;
  if (mode === "adj") {
    right = 1;
  } else {
    if (mode === "future") {
      if ((k + 2 | 0) >= args.length) {
        return "expected width minimum queries";
      }
      right = Number(__ladeAt2(args, k));
      least = Number(__ladeAt2(args, k + 1 | 0));
      k = k + 2 | 0;
      if (!(right > 0 && right % 1 === 0 && least >= 0 && least % 1 === 0)) {
        return "invalid width or minimum";
      }
    } else {
      if (mode === "after" || mode === "before" || mode === "pair" || mode === "none" || mode === "once" || mode === "offset") {
        if ((k + 1 | 0) >= args.length) {
          return "missing distance or queries";
        }
        right = Number(__ladeAt2(args, k));
        k = k + 1 | 0;
        if (!(right % 1 === 0 && (right > 0 || mode === "offset"))) {
          return "invalid distance";
        }
        if (mode === "before") {
          left = 0 - right;
          right = -1 | 0;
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
    for (const line of __ladeAt2(args, k).split("\n")) {
      const g = line.trim().split("	").join(" ").split(" ").filter((x) => {
        return x !== "";
      });
      const n = g.length;
      if (n > 0) {
        count = count + 1 | 0;
        let ids = [];
        if (mode === "all") {
          ids = allIds(raw, lo, hi, g, "");
        } else {
          if (mode === "future") {
            if (n !== 1) {
              return "expected A";
            }
            ids = futureAtLeastIds(raw, lo, hi, __ladeAt2(g, 0), right, least);
          } else {
            if (mode === "adj" || mode === "pair") {
              if (n < 3 || n > 4) {
                return "expected A B C [exclude]";
              }
              let d = "";
              if (n === 4) {
                d = __ladeAt2(g, 3);
              }
              ids = windowIds(raw, lo, hi, [__ladeAt2(g, 0), __ladeAt2(g, 1)], d, [__ladeAt2(g, 2)], "", left, right, least, most);
            } else {
              if (n < 2 || n > 3) {
                return "expected A B [exclude]";
              }
              let c = "";
              if (n === 3) {
                c = __ladeAt2(g, 2);
              }
              if (mode === "same") {
                ids = allIds(raw, lo, hi, [__ladeAt2(g, 0), __ladeAt2(g, 1)], c);
              } else {
                ids = windowIds(raw, lo, hi, [__ladeAt2(g, 0)], c, [__ladeAt2(g, 1)], "", left, right, least, most);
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
            out.push(line + "	" + stats(ids));
            for (const id of ids) {
              out.push(__ladeAt2(rows, Number(id.slice(1)) - 1));
            }
          } else {
            out.push(stats(ids));
          }
        }
      }
    }
    k = k + 1 | 0;
  }
  if (count === 0) {
    return "missing queries";
  }
  return out.join("\n");
}
export {
  main
};
