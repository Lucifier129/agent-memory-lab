import { make, encode, fold, request, seeds, lengths, expected } from "./trial.js";
import type { Kernel } from "./trial.js";
import { origin } from "./chain.js";
function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function checks(k: Kernel): string[] {
  const log = ["length\tseed\tmode\tallowed\tblocked\tfalse_accept\tfalse_reject\twrong_state\twrong_next\tsurvived_bad_ingest\tstale_after_silent_edit\twrong_after_rebuild\twrong_after_valid_edit"];
  for (const n of lengths()) {
    for (const seed of seeds()) {
      const c = make(k, seed, n);
      const s = c.end;
      const tail = c.ops.slice(0, n - 2);
      const clean = [encode(k, "落BE2"), encode(k, "復EB2")].concat(tail);
      const corrupt = [encode(k, "復EB2"), encode(k, "落BE2")].concat(tail);
      const validEdit = [encode(k, "落BE1"), encode(k, "復EB1")].concat(tail);
      for (const mode of ["R", "I", "P"]) {
        const p = mode === "P";
        const live = fold(k, p, c.ops, n);
        if (k.show(live) !== expected(s)) {
          throw Error("setup mismatch");
        }
        let allowed = 0;
        let blocked = 0;
        let fa = 0;
        let fr = 0;
        let wrong = 0;
        let nextBad = 0;
        for (const action of ["復EB", "落BE", "摘BS"]) {
          let q = 0;
          while (q <= 24) {
            const label = action + String(q);
            const a = encode(k, label);
            const x = request(k, mode, c.ops, n, live, a);
            if (s.can(label)) {
              allowed = ((allowed + 1) | 0);
              const next = s.call(label);
              if (k.blocked(x)) {
                fr = ((fr + 1) | 0);
              } else {
                if (k.show(x) !== expected(next)) {
                  wrong = ((wrong + 1) | 0);
                }
                const f = next.b > 0 ? "摘BS1" : "復EB1";
                const g = encode(k, f);
                const y = mode === "R" ? request(k, "R", c.ops.concat([a]), n + 1, x, g) : request(k, mode, c.ops, n, x, g);
                const expectedNext = next.can(f) ? expected(next.call(f)) : "X";
                if (k.show(y) !== expectedNext) {
                  nextBad = ((nextBad + 1) | 0);
                }
              }
            } else {
              blocked = ((blocked + 1) | 0);
              if (!k.blocked(x)) {
                fa = ((fa + 1) | 0);
              }
            }
            q = ((q + 1) | 0);
          }
        }
        if (k.show(live) !== expected(s)) {
          throw Error("branch changed parent");
        }
        const old = fold(k, p, clean, n);
        const bad = fold(k, p, corrupt, n);
        const edited = fold(k, p, validEdit, n);
        const f = Number(__ladeAt(k.show(old).split("/"), 0)) > 0 ? "落BE1" : "復EB1";
        const a = encode(k, f);
        const stale = request(k, mode, corrupt, n, old, a);
        const restored = fold(k, p, corrupt, n);
        const wrongAfter = !k.blocked(restored);
        if (k.blocked(old) || k.blocked(edited)) {
          throw Error("bad baseline");
        }
        log.push([String(n), String(seed), mode, String(allowed), String(blocked), String(fa), String(fr), String(wrong), String(nextBad), String(!k.blocked(bad)), String(!k.blocked(stale)), String(wrongAfter), String(k.show(edited) !== k.show(old))].join("\t"));
      }
    }
  }
  return log;
}

export function allPrefixes(k: Kernel): string[] {
  const out = ["seed\tmode\tsteps\terrors"];
  for (const seed of seeds()) {
    const c = make(k, seed, 65536);
    for (const mode of ["I", "P"]) {
      let x = mode === "P" ? k.root : k.initial;
      let state = origin("查數");
      let errors = 0;
      let i = 0;
      for (const a of c.ops) {
        x = request(k, mode, c.ops, i, x, a);
        state = state.call(__ladeAt(c.labels, i));
        if (k.show(x) !== expected(state)) {
          errors = ((errors + 1) | 0);
        }
        i = ((i + 1) | 0);
      }
      out.push([String(seed), mode, String(i), String(errors)].join("\t"));
    }
  }
  return out;
}
