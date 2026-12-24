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
  return [{ __typename: "Fact" as const, id: "K01", action: "向乌鸡国君臣讲述菩萨降魔收怪的经过", actor: "孙悟空", ref: "B001" }, { __typename: "Fact" as const, id: "K02", action: "见山凹冒出红云时抡起宝杖", actor: "沙僧", ref: "B010" }, { __typename: "Fact" as const, id: "K03", action: "变作顽童吊在松树梢头呼救", actor: "红孩儿", ref: "B013" }, { __typename: "Fact" as const, id: "K04", action: "招呼孩子上马随自己同行", actor: "唐僧", ref: "B032" }, { __typename: "Fact" as const, id: "K05", action: "旋风停息后伏在崖下呻吟", actor: "猪八戒", ref: "B041" }, { __typename: "Fact" as const, id: "K06", action: "趁孙悟空与红孩儿交战时举起九齿钯劈头打向红孩儿", actor: "猪八戒", ref: "B070" }, { __typename: "Fact" as const, id: "K07", action: "向赶来的龙王说明孙悟空借雨降妖的来意", actor: "敖广", ref: "B083" }, { __typename: "Fact" as const, id: "K08", action: "穿着衣服跳进急流把孙悟空抱上岸", actor: "沙僧", ref: "B096" }, { __typename: "Fact" as const, id: "K09", action: "抄近路赶到猪八戒前面变作观音等候", actor: "红孩儿", ref: "B105" }, { __typename: "Fact" as const, id: "K10", action: "在洞门外钻到路旁变成销金包袱", actor: "孙悟空", ref: "B112" }, { __typename: "Fact" as const, id: "K11", action: "飞到小妖前面变作牛魔王假装打猎", actor: "孙悟空", ref: "B120" }, { __typename: "Fact" as const, id: "K12", action: "听说妖怪冒充自己后把宝珠和净瓶摔进海里", actor: "观音菩萨", ref: "B143" }, { __typename: "Fact" as const, id: "K13", action: "到云楼宫向父王借天罡刀", actor: "木叉", ref: "B156" }, { __typename: "Fact" as const, id: "K14", action: "接过天罡刀施咒将刀化为千叶莲台", actor: "观音菩萨", ref: "B157" }, { __typename: "Fact" as const, id: "K15", action: "学菩萨盘手盘脚坐在莲台中央", actor: "红孩儿", ref: "B168" }];
}

export function at(id: string, cutoff: number, changes: string[]): Fact {
  for (const original of facts()) {
    if (original.id === id) {
      let actor = original.actor;
      let ref = original.ref;
      for (const change of changes) {
        let parts = change.split(" ");
        if (__ladeAt(parts, 1) === id && Number(__ladeAt(parts, 0).slice(1)) <= cutoff) {
          ref = __ladeAt(parts, 0);
          actor = __ladeAt(parts, 2);
          if (actor === "RESET") {
            actor = original.actor;
          }
        }
      }
      return { __typename: "Fact" as const, id: id, action: original.action, actor: actor, ref: ref };
    }
  }
  throw "Unknown fact id";
}
