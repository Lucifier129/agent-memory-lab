function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export type Fact = {
  readonly __typename: "Fact";
  readonly id: string;
  readonly action: string;
  readonly actor: string;
  readonly ref: string;
};

export const Fact = Object.assign(function Fact(fields: Omit<Fact, "__typename">): Fact {
  return { ...fields, __typename: "Fact" as const };
}, { __tag: "Fact" as const });

export function facts(): Fact[] {
  return [{ __typename: "Fact" as const, id: "K01", action: "放下行李上前解开绳索救人", actor: "沙僧", ref: "B002" }, { __typename: "Fact" as const, id: "K02", action: "嘱咐清风和明月好生接待故人", actor: "镇元子", ref: "B011" }, { __typename: "Fact" as const, id: "K03", action: "在天地二字前用左手拈香入炉", actor: "唐僧", ref: "B019" }, { __typename: "Fact" as const, id: "K04", action: "在厨房做饭时听见隔壁说要取金击子", actor: "猪八戒", ref: "B028" }, { __typename: "Fact" as const, id: "K05", action: "隐身进入道房取下窗棂上的金击子", actor: "孙悟空", ref: "B032" }, { __typename: "Fact" as const, id: "K06", action: "发现金击子落在地上后提议去园里查看", actor: "明月", ref: "B047" }, { __typename: "Fact" as const, id: "K07", action: "用金箍棒击打人参果树后将树推倒", actor: "孙悟空", ref: "B057" }, { __typename: "Fact" as const, id: "K08", action: "吃饭前摆放桌椅", actor: "沙僧", ref: "B064" }, { __typename: "Fact" as const, id: "K09", action: "念咒喷水解了两个道童的睡魔", actor: "镇元子", ref: "B075" }, { __typename: "Fact" as const, id: "K10", action: "在云端施展袖里乾坤收走四僧和马", actor: "镇元子", ref: "B083" }, { __typename: "Fact" as const, id: "K11", action: "用嘴拱起崖边的柳树并抱回来", actor: "猪八戒", ref: "B091" }, { __typename: "Fact" as const, id: "K12", action: "在福星和禄星对弈时观棋", actor: "寿星", ref: "B116" }, { __typename: "Fact" as const, id: "K13", action: "扯住福星翻找衣袖讨果子吃", actor: "猪八戒", ref: "B129" }, { __typename: "Fact" as const, id: "K14", action: "听帝君吩咐进屋取茶", actor: "东方朔", ref: "B137" }, { __typename: "Fact" as const, id: "K15", action: "用杨柳枝蘸甘露在悟空掌心画起死回生符", actor: "观音菩萨", ref: "B155" }];
}

export function at(id: string, cutoff: number, changes: string[]): Fact {
  let book = facts();
  for (const original of book) {
    if (original.id === id) {
      let actor = original.actor;
      let ref = original.ref;
      for (const change of changes) {
        let parts = change.split(" ");
        if (__ladeAt(parts, 1) === id && Number(__ladeAt(parts, 0).slice(1)) <= cutoff) {
          actor = __ladeAt(parts, 2);
          if (actor === "RESET") {
            actor = original.actor;
          }
          ref = __ladeAt(parts, 0);
        }
      }
      return { __typename: "Fact" as const, id: id, action: original.action, actor: actor, ref: ref };
    }
  }
  throw "Unknown fact";
}
