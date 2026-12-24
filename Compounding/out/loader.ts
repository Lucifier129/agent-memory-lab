function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function argsFor(book: string, leaf: string, start: string, end: string, body: string): string[] {
  const ahead = leaf.startsWith("next");
  const width = ahead ? "2" : "0";
  const values = [start, end];
  if (book === "B") {
    values.push(width);
  }
  const lines = body.trim().split("\n");
  for (const row of lines.slice(1, ((lines.length - 1) | 0))) {
    const p = row.split(" ");
    const ex = p.length === 3 ? __ladeAt(p, 2) : "";
    if (book === "B") {
      values.push(__ladeAt(p, 0));
      values.push(__ladeAt(p, 1));
      values.push(ex);
    } else {
      values.push([__ladeAt(p, 0), __ladeAt(p, 1), ex].join(":") + ((ahead ? ":" + width : "")));
    }
  }
  return values;
}

export function parse(book: string, s: string): string[] {
  const parts = s.trim().split("\n");
  return parts.map((x: string) => {
  return book === "B" ? x.split("\t").join(" ") : x.split(" ").slice(1).join(" ");
});
}
