function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function names(): string[] {
  return ["行者", "八戒", "三藏", "唐僧", "沙僧", "大聖", "長老", "菩薩", "妖王", "小妖", "老妖", "妖精", "妖怪", "那怪", "大仙", "清風", "明月", "龍王", "群猴", "童子", "土地", "眾神"];
}

export function verbs(): string[] {
  return ["道", "笑道", "喝道", "叫道", "問道", "說道", "大驚道", "怒道", "又道", "忙道", "聞言道"];
}

export function tag(n: number): string {
  return "Q" + ((n < 10 ? "00" : n < 100 ? "0" : "")) + String(n);
}

function suffix(s: string): string {
  for (const v of verbs()) {
    for (const a of names()) {
      const key = a + v;
      if (s.length >= key.length && s.slice(((s.length - key.length) | 0)) === key) {
        return a + "\t" + v;
      }
    }
  }
  return "";
}

export function turns(raw: string): string[] {
  let text = "";
  const locations: string[] = [];
  for (const row of raw.split("\n")) {
    if (row === "") {
      continue;
    }
    if (row.slice(0, 1) !== "B" || row.slice(4, 5) !== " " || row.includes("\t")) {
      throw Error("Expected Bnnn followed by a space");
    }
    const body = row.slice(5);
    text = text + body;
    let j = 0;
    while (j < body.length) {
      locations.push(row.slice(0, 4));
      j = ((j + 1) | 0);
    }
  }
  const hits: string[] = [];
  let i = 0;
  while (i < text.length) {
    if (text.slice(i, ((i + 2) | 0)) === "：「") {
      const k = suffix(text.slice(Math.max(0, ((i - 9) | 0)), i));
      if (k !== "") {
        const q = ((i + 2) | 0);
        let stop = q;
        while (stop < text.length && text.slice(stop, ((stop + 1) | 0)) !== "」") {
          stop = ((stop + 1) | 0);
        }
        if (stop < text.length) {
          hits.push([tag(((hits.length + 1) | 0)), __ladeAt(locations, ((((i - k.length) | 0) + 1) | 0)), __ladeAt(locations, stop), k, text.slice(q, stop)].join("\t"));
        }
      }
    }
    i = ((i + 1) | 0);
  }
  return hits;
}
