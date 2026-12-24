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
  return [{ __typename: "Fact" as const, id: "K01", action: "在马前横担棒子开辟山路", actor: "孙悟空", ref: "B002" }, { __typename: "Fact" as const, id: "K02", action: "变作少女后左手提着青砂罐", actor: "白骨精", ref: "B009" }, { __typename: "Fact" as const, id: "K03", action: "埋怨师父不肯吃饭后用嘴拱倒罐子", actor: "猪八戒", ref: "B018" }, { __typename: "Fact" as const, id: "K04", action: "在前山坡下变作老妇人", actor: "白骨精", ref: "B027" }, { __typename: "Fact" as const, id: "K05", action: "在山坡下变作老公公", actor: "白骨精", ref: "B035" }, { __typename: "Fact" as const, id: "K06", action: "念咒召唤当地土地和山神", actor: "孙悟空", ref: "B040" }, { __typename: "Fact" as const, id: "K07", action: "下马后叫沙僧从包袱里取纸笔", actor: "唐僧", ref: "B046" }, { __typename: "Fact" as const, id: "K08", action: "把贬书折好藏在袖中", actor: "孙悟空", ref: "B047" }, { __typename: "Fact" as const, id: "K09", action: "吩咐小猴把烧酥的碎石堆起来", actor: "孙悟空", ref: "B065" }, { __typename: "Fact" as const, id: "K10", action: "朝巽地吸气后吹起狂风", actor: "孙悟空", ref: "B068" }, { __typename: "Fact" as const, id: "K11", action: "用钉耙开路领唐僧进入松林", actor: "猪八戒", ref: "B074" }, { __typename: "Fact" as const, id: "K12", action: "独坐松林后起身把行李拢到一处", actor: "唐僧", ref: "B078" }, { __typename: "Fact" as const, id: "K13", action: "揪住猪八戒的耳朵把他叫醒", actor: "沙僧", ref: "B092" }, { __typename: "Fact" as const, id: "K14", action: "出洞询问门前吆喝的和尚来自何方", actor: "黄袍怪", ref: "B099" }, { __typename: "Fact" as const, id: "K15", action: "在洞门前一把拉住正要进去的猪八戒", actor: "沙僧", ref: "B100" }];
}

export function at(id: string, cutoff: number, changes: string[]): Fact {
  let book = facts();
  let original: Fact = { __typename: "Fact" as const, id: id, action: "", actor: "", ref: "" };
  for (const row of book) {
    if ((row.id === id)) {
      original = row;
    }
  }
  let actor = original.actor;
  let ref = original.ref;
  for (const change of changes) {
    let parts = change.split(" ");
    if ((__ladeAt(parts, 1) === id && Number(__ladeAt(parts, 0).slice(1)) <= cutoff)) {
      actor = __ladeAt(parts, 2);
      if ((actor === "RESET")) {
        actor = original.actor;
      }
      ref = __ladeAt(parts, 0);
    }
  }
  return { __typename: "Fact" as const, id: id, action: original.action, actor: actor, ref: ref };
}
