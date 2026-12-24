# 按块查原文

先用 `wc -l source.txt`、`tail -1 source.txt` 确认范围。情节描述可能是意译，用 `rg -n -F -e '短词' -e '另一写法' source.txt` 找线索，再用 `sed -n '10,16p' source.txt` 核对动作所在块。下列数字和词仅示范，换成当次题目。

## 批量粘贴

`./ask 任务 起 终 [ids或text] [距离] '查询行…'`。默认 TSV 首行是两端块号，之后每项输出块数、首号、末号，零命中为 `0 - -`（制表符分隔）。加 ids 改为每行一组升序块号，空集为 -。加 text 则逐项显示查询、统计和原文。

```sh
./ask same B002 B074 '八戒|獃子 去|來
妖精|妖怪 道|說 山|嶺'
./ask after 2 74 2 '師父|師傅 三藏|唐僧 見|看
沙僧 吃|飯'
./ask adj 2 74 ids '行者 棒 八戒' '唐僧 馬 山'
./ask all 1 74 text '松林|松樹'
```

每行一项，也可每项一个带引号的参数。空行忽略，列用空格或 Tab 分开。组内 | 表任一非空字面子串，不扩展繁简、异体或同义词。CLI 词内不能含分隔符。方括号表示可省略。

|任务|距离参数|查询列|计入的本块|
|---|---|---|---|
|same|无|A B [X]|同时含 A、B|
|all|无|A [B C …]|所有列都含，单列就是找词|
|after / before|N|A B [X]|含 A，后 / 前 1 至 N 块至少一块含 B|
|offset|K|A B [X]|含 A，偏移 K 块含 B，负数向前，0 同块|
|none / once|N|A B [X]|含 A，后 1 至 N 块含 B 的块数为零 / 恰一|
|adj|无|A B C [X]|同时含 A、B，下一块含 C|
|pair|N|A B C [X]|同时含 A、B，后 1 至 N 块至少一块含 C|

X 只排除本块。N 为正整数。按 B001 起连续三位编号，一行一块，空块占距离。只查正文，所有位置限于闭区间，窗口越界部分截掉（末块的后窗为空，满足 none）。多次出现、多块佐证都只计本块一次。组间可重叠，不要求顺序。

## 临时 q.lade

```ts
import {windowIds,stats} from "./mem/blocks";
export fn main(raw:string,args:string[]):string {
  const ids=windowIds(raw,2,74,["行者|悟空","棒"],"雨",["八戒"],"山",-3,-1,2,-1);
  stats(ids) ++ "\n" ++ ids.join(" ")
}
```

执行 `./run`。例中本块两组共现且无雨，前三块至少两块含八戒且无山。以下函数均从 ./mem/blocks 导入，前五种以 raw,lo,hi 开头，边界传有效数字，返回 string[] 块号。

- `allIds(raw,lo,hi,groups,exclude)`，groups 为字符串数组，每元素一组，空数组不限。排除组字符串传 "" 表示不排除。
- `sameIds(raw,lo,hi,a,b,x)`
- `followingIds(raw,lo,hi,a,b,x,width)`
- `adjacentIds(raw,lo,hi,a,b,c)`，c 是下一块必含组。
- `windowIds(raw,lo,hi,本块必含组数组,本块排除组,目标必含组数组,目标排除组,最小偏移,最大偏移,最少目标块数,最多目标块数)`。偏移闭区间含 0 时检查本块，上限 -1 不限。目标各组须在同一目标块满足。
- `stats(ids)` 对已有升序去重数组输出一行 TSV。`hasAll(body,groups)` 检查全部组，`containsAny(body,terms)` 检查任一字面词，后者传拆好的词数组。

`./ask even 1 74 '松|柏' '雨 山'` 每项先按 all 找出区间内全部匹配块，再取第 2、4、6… 项。odd 取第 1、3、5… 项。可从 blocks 导入 rankedIds(ids,first,step)，按传入顺序从第 first 项起每隔 step 个位置取一项，返回块号数组。若先取偶位再检查后窗，应先对 allIds 结果取位，再与窗口结果求交。
