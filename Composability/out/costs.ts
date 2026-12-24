import type { Run } from "./metrics.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function expenses(rows: Run[]): string[] {
  const labels = ["set\tarm\tn\tinput\tuncached\tcached\toutput\tthinking\tms"];
  for (const scope of ["setup+confirm", "setup+search+confirm", "primary", "replication", "all"]) {
    const subset = rows.filter((r: Run) => {
  return scope === "setup+confirm" ? r.phase === "build" || r.phase === "confirm" : scope === "setup+search+confirm" ? r.phase === "build" || r.phase === "confirm" || r.phase === "explore" : scope === "primary" ? r.phase !== "replication" : scope === "replication" ? r.phase === "replication" : true;
});
    for (const a of ["D", "S", "T", "all"]) {
      const items = subset.filter((r: Run) => {
  return a === "all" || a === r.arm;
});
      let inputs: number = 0;
      let uncached: number = 0;
      let out: number = 0;
      let thinking: number = 0;
      let ms: number = 0;
      for (const r of items) {
        inputs = inputs + r.input;
        uncached = uncached + r.uncached;
        out = out + r.out;
        thinking = thinking + r.reason;
        ms = ms + r.ms;
      }
      labels.push([scope, a, String(items.length), String(inputs), String(uncached), String(inputs - uncached), String(out), String(thinking), String(ms)].join("\t"));
    }
  }
  return labels;
}

function sums(rows: Run[], mode: string): number {
  let n: number = 0;
  for (const r of rows) {
    if (mode === "out") {
      n = n + r.out;
    }
    if (mode === "ok") {
      n = n + r.ok;
    }
  }
  return n;
}

export function sensitivity(rows: Run[], invalid: number[]): string[] {
  const lines = ["phase\tanalysis\tnPairs\tarm\tpreCorrect\tpostCorrect\tpreOut\tpostOut\tsaved\tprep\tnetSaved\tdirectCLI\trankOperator"];
  for (const phase of ["count", "rank"]) {
    const chosen = phase === "count" ? 22 : 31;
    for (const kind of ["primary", "complete", "replicaOnly", "swapBatch"]) {
      for (const arm of ["D", "S", "T"]) {
        const part = rows.filter((r: Run) => {
  return r.arm === arm && (((r.phase === phase && ((kind === "primary" || (kind === "complete" && !invalid.includes(r.step)) || (kind === "swapBatch" && r.step !== chosen)))) || (r.phase === "replication" && r.step === chosen && ((kind === "replicaOnly" || kind === "swapBatch")))));
});
        const before = part.filter((r: Run) => {
  return r.state === "base";
});
        const after = part.filter((r: Run) => {
  return r.state === phase;
});
        const x = sums(before, "out");
        const y = sums(after, "out");
        const prep = sums(rows.filter((r: Run) => {
  return r.phase === "editor" && r.state === phase && r.arm === arm;
}), "out");
        lines.push([phase, kind, String(before.length), arm, String(sums(before, "ok")), String(sums(after, "ok")), String(x), String(y), String(x - y), String(prep), String(x - y - prep), String(after.filter((r: Run) => {
  return r.ask === 1;
}).length), String(after.filter((r: Run) => {
  return r.rank === 1;
}).length)].join("\t"));
      }
    }
  }
  return lines;
}

export function attribution(rows: Run[]): string[] {
  const lines = ["group\tarm\tbatches\toldCorrect\tnewCorrect\toldOut\tnewOut\tsaved\toldTemp\tnewTemp"];
  for (const group of ["operator", "bypass", "noCommand"]) {
    const selection = rows.filter((r: Run) => {
  return r.phase === "rank" && r.arm === "D" && r.state === "rank" && ((group === "operator" ? r.rank === 1 : group === "bypass" ? r.rank === 0 && r.calls > 0 : r.calls === 0));
}).map((r: Run) => {
  return r.step;
});
    for (const a of ["D", "S", "T"]) {
      const part = rows.filter((r: Run) => {
  return r.phase === "rank" && r.arm === a && selection.includes(r.step);
});
      const pre = part.filter((r: Run) => {
  return r.state === "base";
});
      const post = part.filter((r: Run) => {
  return r.state === "rank";
});
      const x = sums(pre, "out");
      const y = sums(post, "out");
      lines.push([group, a, selection.map((x: number) => {
  return String(x);
}).join(","), String(sums(pre, "ok")), String(sums(post, "ok")), String(x), String(y), String(x - y), String(pre.filter((r: Run) => {
  return r.query > 0;
}).length), String(post.filter((r: Run) => {
  return r.query > 0;
}).length)].join("\t"));
    }
  }
  return lines;
}

export function cumulative(rows: Run[]): string[] {
  const lines = ["phase\tbatch\tDout\tSout\tTout\tDcorrect\tScorrect\tTcorrect\tDnetVsS\tDnetVsT"];
  for (const phase of ["confirm", "rank"]) {
    const ids = rows.filter((r: Run) => {
  return r.phase === phase && r.arm === "D" && ((phase === "confirm" || r.state === phase));
}).map((r: Run) => {
  return r.step;
});
    const steps: number[] = [0];
    for (const step of ids) {
      steps.push(step);
    }
    for (const n of steps) {
      const p = rows.filter((r: Run) => {
  return (r.phase === phase && r.step <= n && ((phase === "confirm" || r.state === phase))) || ((phase === "confirm" ? r.phase === "build" : r.phase === "editor" && r.state === phase));
});
      const costs = ["D", "S", "T"].map((a: string) => {
  return sums(p.filter((r: Run) => {
  return r.arm === a;
}), "out");
});
      const hits = ["D", "S", "T"].map((a: string) => {
  return sums(p.filter((r: Run) => {
  return r.arm === a && r.phase === phase;
}), "ok");
});
      lines.push([phase, String(n), costs.map((x: number) => {
  return String(x);
}).join("\t"), hits.map((x: number) => {
  return String(x);
}).join("\t"), String(__ladeAt(costs, 1) - __ladeAt(costs, 0)), String(__ladeAt(costs, 2) - __ladeAt(costs, 0))].join("\t"));
    }
  }
  return lines;
}
