import { materialize, readText } from "./bridge.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function read(arm: string, rows: string[]): string {
  const header = __ladeAt(readText().split("原著變動表"), 1);
  if (arm === "F") {
    return header;
  }
  const out = [header, "歷史試算（不含 f 和 g），樹/土/已摘。"];
  for (const row of rows) {
    const m = materialize(row).summary;
    if (arm === "C") {
      out.push(m);
    } else {
      if (arm === "E") {
        out.push(__ladeAt(m.split(" 前綴"), 0));
      } else {
        throw Error(arm);
      }
    }
  }
  return out.join("\n");
}
