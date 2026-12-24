export type Fact = {
  readonly __typename: "Fact";
  readonly ref: string;
  readonly who: string;
  readonly event: string;
  readonly kind: string;
  readonly note: string;
};

export const Fact = Object.assign(function Fact(fields: Omit<Fact, "__typename">): Fact {
  return { ...fields, __typename: "Fact" as const };
}, { __tag: "Fact" as const });

export function facts(): Fact[] {
  return [{ __typename: "Fact" as const, ref: "B001 B002", who: "八戒 悟空 沙僧", event: "绷树", kind: "实", note: "八戒被绷树上，悟空笑称好女婿，八戒羞忍痛，沙僧放下行李解绳救他。" }, { __typename: "Fact" as const, ref: "B003 B004", who: "八戒 悟空 沙僧 唐僧", event: "简帖", kind: "言", note: "八戒称昏迷不识菩萨，看悟空递的颂帖更惭。沙僧笑四位菩萨做亲，八戒发誓不再妄为，愿担重随师西去，三藏称是。" }, { __typename: "Fact" as const, ref: "B004 B005 B006", who: "唐僧 悟空", event: "山景", kind: "实", note: "三藏防妖，悟空以三徒护持宽慰。山接昆仑，有千年、五福、芙蓉峰，万岁、虎牙、三天石，白鹤玄猿。" }, { __typename: "Fact" as const, ref: "B007 B008", who: "唐僧 沙僧 八戒 悟空", event: "路程", kind: "言", note: "唐僧因美景疑近雷音。悟空答沙僧十万八千里未行一成，答八戒两师弟十来日可到，自己一日五十遭尚见日色。" }, { __typename: "Fact" as const, ref: "B008", who: "悟空 唐僧 沙僧", event: "灵山", kind: "言", note: "悟空说师父老小千番也难，见性志诚念念回首即灵山。沙僧料有好人，悟空断为圣僧仙乡。" }, { __typename: "Fact" as const, ref: "B009", who: "镇元子", event: "观主", kind: "实", note: "西牛贺洲万寿山五庄观（萬壽山五莊觀）有镇元子，混名与世同君。混沌初分天地未开已产灵根，四大部洲独此有草还丹即人参果。" }, { __typename: "Fact" as const, ref: "B009 B010 B159", who: "人参果", event: "成熟", kind: "实", note: "三千年一开花、三千年一结果、再三千年熟，称短头一万年，诗作九千年一熟，一期只结三十个。" }, { __typename: "Fact" as const, ref: "B010 B040", who: "人参果 土地", event: "延寿", kind: "规则", note: "如未满三朝小孩，五官四肢俱全。有缘闻一闻活三百六十岁，吃一个活四万七千年。" }, { __typename: "Fact" as const, ref: "B010 B011 B013", who: "镇元子 元始天尊 清风 明月", event: "赴会", kind: "实", note: "元始天尊简帖邀赴上清天弥罗宫听讲混元道果。现徒48全真，带46升天，留清风1320岁、明月1200岁看家。" }, { __typename: "Fact" as const, ref: "B011 B012 B013", who: "镇元子 唐僧 清风 明月 如来", event: "故人", kind: "言", note: "二童以太乙玄门道不同质疑。镇元说大唐西行取经僧乃如来第二徒金蝉子转生，五百年前兰盆会亲手传茶故相识。" }, { __typename: "Fact" as const, ref: "B011 B013", who: "镇元子 清风 明月 唐僧", event: "嘱托", kind: "令", note: "表旧情只许打两个人参果给三藏，不许多费，防手下人啰唣，勿惊动。" }, { __typename: "Fact" as const, ref: "B013 B048", who: "清风 明月 镇元子", event: "开园", kind: "言", note: "清风报开园大众共吃2个，树余28，明月后复述同数。" }, { __typename: "Fact" as const, ref: "B014 B015 B016", who: "悟空 唐僧 沙僧", event: "山门", kind: "实", note: "悟空起初未定观寺。山门左碑十字万寿山福地五庄观洞天，三藏确认观宇，沙僧提议进去。" }, { __typename: "Fact" as const, ref: "B016 B017", who: "悟空 八戒", event: "春联", kind: "言", note: "二门长生不老神仙府，与天同寿道人家。悟空称五百年前闹天宫老君门前也没见这话，八戒说或有德行。" }, { __typename: "Fact" as const, ref: "B017 B018 B019", who: "清风 明月 唐僧", event: "天地", kind: "实", note: "丫髻道服二童迎客，正殿向南五间，挂天地二字，朱红雕漆香几、黄金炉瓶。三藏左手拈香三匝礼拜。" }, { __typename: "Fact" as const, ref: "B019 B020 B021", who: "清风 明月 唐僧 镇元子 悟空", event: "神位", kind: "言", note: "童子答天当受，地受不得香火，是师父谄佞。三清朋友、四帝故人、九曜晚辈、元辰下宾。悟空笑吹嘘，又质疑弥罗宫听讲。" }, { __typename: "Fact" as const, ref: "B021 B022", who: "唐僧 悟空 沙僧 八戒", event: "分工", kind: "实", note: "三藏怕争斗，派悟空山门放马、沙僧守行李、八戒取米借灶做饭，三徒依命。说临走给几文柴钱。" }, { __typename: "Fact" as const, ref: "B023 B024", who: "清风 明月 唐僧", event: "验客", kind: "实", note: "二童庆幸徒弟调开。清风提议核实，三藏自认身份，明月奉香茶一杯，清风催去取果。" }, { __typename: "Fact" as const, ref: "B025", who: "清风 明月 唐僧", event: "献果", kind: "实", note: "人参园清风爬树用金击子敲2个，明月树下用垫绿帕的丹盘接，前殿奉作解渴素果。" }, { __typename: "Fact" as const, ref: "B025 B026", who: "唐僧 清风 明月", event: "拒果", kind: "误认", note: "唐僧退三尺，以为拿未满三日婴儿吃，念父母苦。明月说明人参果，清风说树结，仍拒。" }, { __typename: "Fact" as const, ref: "B027", who: "清风 明月", event: "分食", kind: "实", note: "人参果久放即僵不能吃，二童带回本房坐床边各吃1个。" }, { __typename: "Fact" as const, ref: "B028 B029 B030", who: "八戒 悟空 清风 明月", event: "隔墙", kind: "实", note: "道房紧邻厨房，八戒做饭听取击子丹盘及二童自吃，身笨无心烧火，招呼拴马槐树的悟空。悟空误猜饭少。" }, { __typename: "Fact" as const, ref: "B029 B030 B031", who: "八戒 悟空", event: "唆使", kind: "言", note: "悟空自夸游历广却只闻草还丹延寿，未见实物。八戒怪童子不让，怂恿偷几个尝新，提醒金击子和保密，悟空应允。" }, { __typename: "Fact" as const, ref: "B032", who: "悟空 清风 明月", event: "取器", kind: "实", note: "二童已上殿说话，悟空隐身入道房，取窗棂挂的赤金器，约二尺指粗，蒜疙瘩头，上孔系绿绒绳，猜是金击子（金擊子）。" }, { __typename: "Fact" as const, ref: "B032 B033 B034 B035 B036", who: "悟空", event: "入园", kind: "实", note: "后门先花园有流杯亭赏月台，再菜园有四时菜蔬，悟空笑道士自种自吃，再过门见果树。" }, { __typename: "Fact" as const, ref: "B036", who: "悟空 人参果", event: "树貌", kind: "实", note: "树千尺余高，根围七八丈，叶似芭蕉，南枝果尾蒂连枝，手脚动头摇，风过似有声。" }, { __typename: "Fact" as const, ref: "B037 B038", who: "悟空 土地", event: "首落", kind: "推测", note: "悟空金击子敲落1个，跳下草中寻不着，先疑长脚走，继疑花园土地收去。" }, { __typename: "Fact" as const, ref: "B038 B039", who: "悟空 土地", event: "拘神", kind: "言", note: "悟空念唵字咒拘土地，自称贼头，偷蟠桃御酒灵丹无人分，责抽头分。土地称自己鬼仙，不敢拿地仙之物，闻也无福。" }, { __typename: "Fact" as const, ref: "B039 B040", who: "土地 人参果", event: "金", kind: "规则", note: "土地重述周期产量寿数，说果与五行相畏，遇金而落，敲须金器，盘用丝帕衬接。" }, { __typename: "Fact" as const, ref: "B040", who: "土地 人参果", event: "木", kind: "规则", note: "遇木而枯，受木器即便吃也不得延寿。" }, { __typename: "Fact" as const, ref: "B040 B041", who: "土地 人参果", event: "水", kind: "规则", note: "遇水而化，吃须用磁器（瓷器）清水化开。" }, { __typename: "Fact" as const, ref: "B041", who: "土地 人参果", event: "火", kind: "规则", note: "遇火而焦，无用。" }, { __typename: "Fact" as const, ref: "B041", who: "土地 悟空 人参果", event: "土", kind: "规则", note: "遇土而入，土地解释首果钻入土，土有四万七千年，钢钻难动，比生铁硬三四分。" }, { __typename: "Fact" as const, ref: "B041 B042", who: "悟空 土地", event: "验土", kind: "实", note: "金箍棒筑地反弹无痕，悟空说平时碎石伤铁，认错放土地回庙。" }, { __typename: "Fact" as const, ref: "B042", who: "悟空 八戒", event: "兜果", kind: "实", note: "悟空再爬树，一手击子一手锦布直裰衣襟作兜，敲接3个送厨房。" }, { __typename: "Fact" as const, ref: "B043", who: "悟空 八戒 沙僧 王母", event: "识果", kind: "言", note: "悟空提议勿背沙僧，八戒叫悟净。沙僧认果，自述卷帘大将随驾蟠桃宴见海外诸仙献王母上寿，未吃过。" }, { __typename: "Fact" as const, ref: "B044 B045", who: "悟空 八戒 沙僧", event: "吞果", kind: "实", note: "三人各吃1个，八戒嘴大又馋，先囫囵吞下，追问味道，连有核无核也不知，求再弄1个细尝。" }, { __typename: "Fact" as const, ref: "B045 B046", who: "悟空 八戒", event: "还器", kind: "实", note: "悟空说万年只结30个须知足，隔窗将金击子丢回道房，未再取果。" }, { __typename: "Fact" as const, ref: "B046 B047 B048", who: "八戒 清风 明月", event: "露馅", kind: "实", note: "二童回房取茶，清风听八戒嚷还要一个起疑，明月见击子在地，两人见花园菜园门开，清风记得关过花园门。" }, { __typename: "Fact" as const, ref: "B048", who: "明月 清风 唐僧", event: "查数", kind: "言", note: "反复数只22。明月算30减开园2余28，再减奉唐僧2应26，少4，断定那伙人偷，主张骂唐僧。" }, { __typename: "Fact" as const, ref: "B049 B050 B051", who: "清风 明月 唐僧", event: "责偷", kind: "言", note: "清风先骂唐僧偷吃，听其否认转指手下。明月称有钱也买不到，又说分不均还嚷，三藏拟查实让赔礼，仁义值千金。" }, { __typename: "Fact" as const, ref: "B051 B052", who: "沙僧 悟空 八戒", event: "串供", kind: "言", note: "沙僧觉走风，悟空怕羞叫莫认，八戒附和，三人出厨房上殿。" }, { __typename: "Fact" as const, ref: "B053 B054 B055", who: "唐僧 八戒 清风 悟空", event: "问供", kind: "言", note: "第二五回三藏问谁偷吃，八戒称未见，清风指笑者，悟空辩天生笑容。" }, { __typename: "Fact" as const, ref: "B055", who: "唐僧 悟空 八戒 沙僧", event: "认吃", kind: "言", note: "三藏戒诳语昧心食，劝赔礼。悟空称八戒想尝让他打3个，兄弟各吃1，未提首落。" }, { __typename: "Fact" as const, ref: "B056", who: "明月 八戒 悟空", event: "偏手", kind: "推测", note: "明月坚持偷4，八戒疑悟空私藏1个打偏手，二童骂更甚。" }, { __typename: "Fact" as const, ref: "B056 B057", who: "悟空 唐僧 八戒 沙僧", event: "分身", kind: "实", note: "悟空忍骂怒欲使大家都吃不成，拔脑后毫毛1根吹气变假行者陪众受骂，真身出神入园。" }, { __typename: "Fact" as const, ref: "B057 B058", who: "悟空 人参果", event: "毁树", kind: "实", note: "金箍棒（铁棒）击树后用推山移岭神力推倒，根露枝开叶落。棒两头裹金，铁亦五金，果全震落入土，枝上无果。收棒收毛无人识破。" }, { __typename: "Fact" as const, ref: "B048 B057 B058 B157", who: "悟空 人参果", event: "毁树", kind: "推算", note: "据查数22与全落，推此番22入土，合首果土中23，树上0。" }, { __typename: "Fact" as const, ref: "B059 B060", who: "清风 明月", event: "复查", kind: "实", note: "清风见挨骂不应疑误数，邀再查，见树倒果无，二人惊倒，忧断仙家苗裔难交代。" }, { __typename: "Fact" as const, ref: "B061 B062", who: "明月 清风 悟空", event: "诱锁", kind: "谋划", note: "明月断雷公嘴出神破坏，料抵赖且二敌不过四，提议诈称数错赔礼添菜，拿碗时清风左明月右锁门，等师处置免罪。" }, { __typename: "Fact" as const, ref: "B062 B063", who: "清风 明月 唐僧 八戒 悟空", event: "诈和", kind: "假话", note: "二童赔礼，清风称叶密误数仍足。八戒反责枉赖，悟空知谎却暗猜有起死回生法。" }, { __typename: "Fact" as const, ref: "B064", who: "八戒 沙僧 清风 明月", event: "饭菜", kind: "实", note: "八戒盛饭沙僧安桌椅，二童上酱瓜酱茄糟萝卜醋豆角腌窝蕖绰芥菜七八碟，茶一壶茶钟两个。" }, { __typename: "Fact" as const, ref: "B064 B065 B066", who: "清风 明月 八戒 唐僧", event: "锁门", kind: "实", note: "四人刚拿碗二童闭殿门上两錤铜锁。八戒笑风俗，明月说饭后开，清风责偷果推树。再锁前山门二山门，骂到将晚。" }, { __typename: "Fact" as const, ref: "B066 B067 B068", who: "唐僧 悟空 八戒 沙僧", event: "逃议", kind: "言", note: "三藏责推树无理，悟空拟夜走，沙僧愁锁，八戒怕他变虫独逃，三藏说若不带众便念旧话经。" }, { __typename: "Fact" as const, ref: "B068 B069", who: "悟空 唐僧 观音 八戒", event: "紧箍", kind: "规则", note: "悟空解释旧话儿经即紧箍儿咒又名紧箍儿经，观音赐师父箍，哄戴难脱，念即头疼，保证同出。" }, { __typename: "Fact" as const, ref: "B069 B070", who: "悟空 唐僧 八戒 沙僧", event: "初逃", kind: "实", note: "月上以金箍棒使解锁法一指，几层门双錤落，夸南天门也行。师骑马八戒挑担沙僧拢马向西。" }, { __typename: "Fact" as const, ref: "B070 B071", who: "悟空 唐僧 清风 明月 增长天王", event: "睡魔", kind: "实", note: "悟空说让二童睡一月，三藏戒伤命。折返隔窗弹两只瞌睡虫到脸上，系东天门与增长天王猜枚赢得，随后追队。" }, { __typename: "Fact" as const, ref: "B072", who: "唐僧 沙僧 八戒 悟空", event: "晓歇", kind: "实", note: "一夜不停，天晓三藏靠松根，沙僧歇担打盹，八戒枕石，悟空跳树玩。" }, { __typename: "Fact" as const, ref: "B073 B074", who: "镇元子 清风 明月", event: "归观", kind: "推测", note: "镇元归见门开地净先赞早起，见无香无人，众疑拐物，镇元疑忘关门。撬门扯下床仍不醒，转疑被做弄。" }, { __typename: "Fact" as const, ref: "B074 B075", who: "镇元子 清风 明月", event: "解睡", kind: "实", note: "童取半盏水，镇元念咒噀一口喷脸，二人即醒，未睡满一月。" }, { __typename: "Fact" as const, ref: "B075 B076 B077", who: "清风 明月 镇元子 悟空", event: "告状", kind: "言", note: "清风报四僧连马五口，自承各吃1，称悟空偷4吃、自己只说几句。明月答未打人，只打倒树。" }, { __typename: "Fact" as const, ref: "B077 B078", who: "镇元子 悟空 清风 明月", event: "追令", kind: "言", note: "镇元不怒，说悟空太乙散仙曾闹天宫，命认人的二童随追，众徒备刑具。" }, { __typename: "Fact" as const, ref: "B078 B079", who: "镇元子 清风 明月 唐僧", event: "追过", kind: "实", note: "一夜马行仅120里，祥云顷刻千里，向西不见，东看已多赶九百余里，二童指认后奉命回备绳。" }, { __typename: "Fact" as const, ref: "B079 B080 B081", who: "镇元子 唐僧 悟空", event: "试探", kind: "实", note: "镇元变行脚全真穿百衲袍吕公绦九阳巾，摇麈尾敲渔鼓，问可经过五庄观。悟空抢否认走上路，被揭破索树即举棒打。" }, { __typename: "Fact" as const, ref: "B082 B083", who: "镇元子 悟空", event: "初擒", kind: "实", note: "空中现本相紫金冠无忧鹤氅童貌三须，玉麈挡棒两三回合，使袖里乾坤（袖裏乾坤）一袖收四僧一马。" }, { __typename: "Fact" as const, ref: "B083 B084", who: "八戒 悟空 镇元子", event: "破袖", kind: "实", note: "八戒误作縺，悟空说是衣袖。钉钯乱筑无效，手捻软筑比铁硬。" }, { __typename: "Fact" as const, ref: "B084", who: "镇元子 唐僧 悟空 八戒 沙僧", event: "初绑", kind: "实", note: "回观四人各绑正殿檐柱，马拴庭下给草料，行李廊下。" }, { __typename: "Fact" as const, ref: "B085 B086", who: "镇元子 唐僧 悟空", event: "刑具", kind: "令", note: "出家人不用刀枪鈇钺，用水浸龙皮七星鞭，令有力小仙执鞭，因做大不尊拟先打唐僧。" }, { __typename: "Fact" as const, ref: "B086 B087", who: "悟空 唐僧 镇元子", event: "代鞭", kind: "实", note: "悟空怕师父挨坏认偷吃推树，镇元改令照果数30鞭。见打腿变两条熟铁腿，小仙打足30已近午。" }, { __typename: "Fact" as const, ref: "B087 B088 B089", who: "悟空 唐僧 镇元子", event: "代鞭", kind: "实", note: "镇元又责训教不严，悟空辩师在殿不知，愿代，获赞孝意。再受30腿亮无痛，晚收鞭浸水。唐僧只绑疼。" }, { __typename: "Fact" as const, ref: "B089 B090 B091", who: "悟空 唐僧 八戒 沙僧", event: "再逃", kind: "实", note: "夜静悟空缩身脱喷水麻绳，解救三人，备马取行李出观。" }, { __typename: "Fact" as const, ref: "B091 B092", who: "八戒 悟空 沙僧 唐僧", event: "柳替", kind: "实", note: "八戒嘴拱崖边柳树4棵，悟空折枝梢，二弟原绳绑柱。念咒喷舌尖血变四众，能对答应名。又赶整夜。" }, { __typename: "Fact" as const, ref: "B092 B093", who: "唐僧 悟空", event: "坡歇", kind: "实", note: "天明师父马上打盹，悟空自称千夜不困，劝山坡下暂歇。" }, { __typename: "Fact" as const, ref: "B093 B094 B095", who: "镇元子 唐僧 八戒 沙僧 悟空", event: "鞭柳", kind: "实", note: "早斋后打柳替依次唐僧、八戒、沙僧、行者，仅唐替明记30。悟空误料不再打自己，真身寒噤念咒收法，露柳根。" }, { __typename: "Fact" as const, ref: "B095 B096 B097", who: "镇元子 悟空 唐僧 沙僧 八戒", event: "二追", kind: "实", note: "镇元赞却恼冒名再追索树。悟空提议结果他，三藏未答，沙僧宝杖、八戒钉钯、悟空铁棒空中围攻。" }, { __typename: "Fact" as const, ref: "B097 B098", who: "镇元子 唐僧 八戒 沙僧 悟空", event: "再擒", kind: "实", note: "麈尾又称蝇帚招架，不到半时辰再一袖收四僧一马行李。唐绑阶下矮槐，八沙两边树，悟空捆倒。" }, { __typename: "Fact" as const, ref: "B099 B100", who: "镇元子 唐僧 八戒 沙僧 悟空", event: "布漆", kind: "实", note: "取长头家机布十匹、生熟漆裹漆唐八沙三人只露头脸。悟空笑做衣大殓，八戒求留孔出恭。" }, { __typename: "Fact" as const, ref: "B100 B101", who: "镇元子 悟空 八戒", event: "油刑", kind: "令", note: "悟空笑煮饭，实为阶下大锅干柴烈火烧清油炸悟空报树仇。悟空先喜可洗澡又恐仙法。" }, { __typename: "Fact" as const, ref: "B101 B102", who: "悟空", event: "狮替", kind: "实", note: "台下东日规台西石狮子，悟空滚西咬舌喷石狮变捆绑自身模样，出元神云端看。" }, { __typename: "Fact" as const, ref: "B102 B103", who: "镇元子 悟空 仙童", event: "破锅", kind: "实", note: "4人、8人、再加4均抬不动，20小仙扛狮替掼锅，油溅烫脸起泡，烧火童喊漏，锅底破油尽露石狮。" }, { __typename: "Fact" as const, ref: "B104 B105 B106", who: "镇元子 悟空 唐僧", event: "救师", kind: "实", note: "镇元谓难捉，命换锅炸三藏。刚拆布漆，悟空恐师死降云请代，借口便急怕污油，被镇元扯住。" }, { __typename: "Fact" as const, ref: "B108 B109 B110", who: "镇元子 悟空", event: "索树", kind: "言", note: "第二六回诗劝三思戒怒。镇元称即讲到西天见佛祖也得还树。" }, { __typename: "Fact" as const, ref: "B110 B111", who: "镇元子 悟空 唐僧 八戒 沙僧", event: "约定", kind: "实", note: "悟空许放人即还活树，镇元许若医活便八拜为交结兄弟，料走不脱，先释放唐八沙。" }, { __typename: "Fact" as const, ref: "B111 B112", who: "八戒 沙僧 唐僧 悟空", event: "疑逃", kind: "推测", note: "沙僧不知何计，八戒疑当面人情鬼借求医独逃，三藏信不敢丢下众人，悟空称真言。" }, { __typename: "Fact" as const, ref: "B112 B113", who: "悟空 唐僧", event: "期限", kind: "令", note: "悟空据方从海上来，拟东洋大海遍游三岛十洲，自报三日。三藏定三日内回，过期念那话儿经，悟空遵命。" }, { __typename: "Fact" as const, ref: "B113 B114", who: "悟空 镇元子 唐僧", event: "托师", kind: "言", note: "悟空要求每日三茶六饭、浆洗衣服，不许黄瘦，否则算账捣锅。镇元答不教忍饿。" }, { __typename: "Fact" as const, ref: "B114 B115 B116", who: "悟空 三星 寿星 福星 禄星", event: "蓬莱", kind: "实", note: "筋斗云到蓬莱白云洞外松阴，福星禄星围棋寿星旁观。悟空先说玩，寿星问护唐何暇，才说求助。" }, { __typename: "Fact" as const, ref: "B117 B118", who: "三星 镇元子 悟空", event: "灵根", kind: "言", note: "三老听五庄观猜偷果，称万寿草还丹闻360岁食47000年，唯一灵根，镇元易与天齐寿，自己须养精炼气存神。" }, { __typename: "Fact" as const, ref: "B118 B119 B120 B121", who: "悟空 三星", event: "述祸", kind: "言", note: "悟空自述偷3分食、因骂毁树、两逃两擒、鞭漆破锅及许医树求救，未述落地1个。" }, { __typename: "Fact" as const, ref: "B121", who: "三星 镇元子 悟空", event: "仙阶", kind: "言", note: "三星称镇元子地仙之祖，自己神仙之宗，悟空虽得天仙仍太乙散数未入真流。" }, { __typename: "Fact" as const, ref: "B121 B122", who: "三星 悟空", event: "黍米丹", kind: "规则", note: "三星黍米之丹可救被打杀走兽飞禽蜾虫鳞长，无方医仙木之根。" }, { __typename: "Fact" as const, ref: "B122 B123", who: "福星 寿星 三星 悟空 唐僧", event: "求宽", kind: "言", note: "福星劝别访，悟空愁三日期限紧箍咒。寿星提议三人访旧识上辈兼说情，不论三五日等求得方。" }, { __typename: "Fact" as const, ref: "B124 B125 B126 B127 B128", who: "三星 镇元子 唐僧 禄星 寿星", event: "迎星", kind: "实", note: "三老乘祥光鹤唳至观，镇元降阶迎，三藏整衣拜。三星以晚辈礼见大仙，禄星述来意。" }, { __typename: "Fact" as const, ref: "B126 B127", who: "八戒 寿星 福星 唐僧", event: "戏寿", kind: "实", note: "八戒套僧帽给寿星称加冠进禄，寿星掼帽，八戒以添寿添福添禄戏称奴才，三藏喝退。" }, { __typename: "Fact" as const, ref: "B128 B129", who: "寿星 唐僧 三星 悟空", event: "宽限", kind: "言", note: "寿星说明蓬莱无方代讨宽限，三藏连答不敢念，未另定天数。" }, { __typename: "Fact" as const, ref: "B129 B130", who: "八戒 福星 唐僧", event: "戏福", kind: "实", note: "八戒搜福星袖腰讨果称番番是福，遭叱后出门瞪眼称回头望福。" }, { __typename: "Fact" as const, ref: "B130", who: "八戒 镇元子", event: "戏磬", kind: "实", note: "夺童子四把茶匙敲小磬，镇元怪不尊，八戒称四时吉庆。" }, { __typename: "Fact" as const, ref: "B131 B132 B133 B134 B135", who: "悟空 东华帝君", event: "方丈", kind: "实", note: "离蓬莱到方丈仙山无心玩景，遇东华大帝君，携手入贝阙仙宫待茶。" }, { __typename: "Fact" as const, ref: "B135 B136 B137 B138", who: "东方朔 东华帝君 悟空", event: "曼倩", kind: "实", note: "翠屏后童儿是帝君徒东方朔，道名曼倩，诗称蟠桃三度摸。悟空戏小贼偷桃，朔回老贼偷丹，奉命取茶两杯。" }, { __typename: "Fact" as const, ref: "B138 B139", who: "悟空 东华帝君 镇元子", event: "求帝", kind: "言", note: "悟空述怒推树求医。帝君称与世同君地仙之祖，偷吃尚有罪，何况推树。" }, { __typename: "Fact" as const, ref: "B139 B140", who: "东华帝君", event: "还丹", kind: "规则", note: "一粒九转太乙还丹能治世间生灵不能医树。帝君另说凡间果木还可医，先天福地开辟灵根无方。" }, { __typename: "Fact" as const, ref: "B140 B141 B142 B143 B144", who: "悟空 东华帝君 九老", event: "瀛洲", kind: "实", note: "辞帝君玉液一杯，赶瀛洲。丹崖珠树下九老棋酒谈歌，听求方均说无方。" }, { __typename: "Fact" as const, ref: "B145", who: "悟空 九老", event: "辞岛", kind: "实", note: "九老留饮琼浆食碧藕，悟空不坐，立饮一杯吃一块藕，离岛转东洋大海至落伽山普陀岩。" }, { __typename: "Fact" as const, ref: "B145 B146 B147 B148", who: "观音 悟空 黑熊 木叉 龙女", event: "守山", kind: "实", note: "紫竹林观音正与诸天大神木叉龙女讲经，遣守山大神迎。黑熊得正果守普陀，悟空责直呼名提黑风山饶命，熊答君子不念旧恶。" }, { __typename: "Fact" as const, ref: "B148 B149 B150", who: "悟空 观音 镇元子 八戒", event: "求观音", kind: "言", note: "观音称地仙之祖自己也让三分。悟空说猪悟能想尝，自己偷3分吃，因骂推倒，两遭袖擒，三岛无方，求救唐僧。" }, { __typename: "Fact" as const, ref: "B150 B151", who: "观音 悟空", event: "甘露", kind: "言", note: "观音问何不早来，悟空暗猜有方。观音称净瓶底甘露水善治仙树灵苗。" }, { __typename: "Fact" as const, ref: "B151 B152", who: "观音 太上老君 悟空", event: "赌胜", kind: "言", note: "观音举老君赌胜往例，杨柳枝炼丹炉炙焦干，插瓶一昼夜青绿如旧，悟空因而相信推倒更易医。" }, { __typename: "Fact" as const, ref: "B152 B153 B154", who: "观音 悟空 三星 镇元子 唐僧", event: "赴观", kind: "实", note: "观音嘱守林，托净瓶白鹦哥在前悟空随。悟空报信众迎，观音先向镇元陪话后礼三星，再受拜。" }, { __typename: "Fact" as const, ref: "B154 B155", who: "观音 唐僧 悟空 镇元子 三星", event: "赔树", kind: "言", note: "悟空催设香案，镇元谦谢。观音称唐僧乃我弟子，悟空冲撞理当赔树。三老请入园。" }, { __typename: "Fact" as const, ref: "B155 B156", who: "观音 悟空 镇元子", event: "出泉", kind: "实", note: "设香案扫后园，树倒根露枝枯。观音杨柳枝蘸瓶中甘露画起死回生符在悟空左掌，握拳揣树根下直至清泉一汪。" }, { __typename: "Fact" as const, ref: "B156 B158", who: "观音 镇元子 悟空", event: "玉器", kind: "规则", note: "因果畏五行，根下泉禁五行之器。原要玉瓢，镇元无，观音允凡能舀水玉器，扶树从头浇。" }, { __typename: "Fact" as const, ref: "B156 B157", who: "镇元子 悟空 八戒 沙僧 观音", event: "扶树", kind: "实", note: "童取玉茶盏二三十、玉酒盏四五十舀泉，三徒扛正树拥土，一瓯瓯捧给观音。" }, { __typename: "Fact" as const, ref: "B157", who: "观音 清风 明月", event: "复生", kind: "实", note: "杨柳枝细洒并念经咒，水尽树绿，树上23个人参果，二童问原数22何以多1。" }, { __typename: "Fact" as const, ref: "B157 B158", who: "悟空 土地 八戒 清风 明月", event: "释疑", kind: "言", note: "悟空称只偷3，另1遇土而入，提八戒嚷偏手走风。先前清风实际听的是还想再吃。" }, { __typename: "Fact" as const, ref: "B037 B041 B048 B058 B157 B158", who: "悟空 人参果", event: "回枝", kind: "推算", note: "按首落1与毁树22合计，复生23视为全数从土回枝，原文未逐果追踪。" }, { __typename: "Fact" as const, ref: "B158 B159", who: "镇元子 观音 三星 唐僧", event: "果会", kind: "实", note: "镇元为谢劳开人参果会，命取金击子敲10个。宝殿铺丹盘，观音上正席、三老左、唐僧右、镇元前陪。" }, { __typename: "Fact" as const, ref: "B159 B160", who: "观音 三星 唐僧 悟空 八戒 沙僧 镇元子", event: "分配", kind: "实", note: "观音1、三老各1、唐僧始知宝也吃1、三徒各1、镇元1、本观仙众共分1。两块同一宴。" }, { __typename: "Fact" as const, ref: "B157 B158 B159 B160", who: "人参果", event: "余数", kind: "推算", note: "复生23摘10，推树余13。累计摘走开园2加献客2加兜果3加果会10共17。" }, { __typename: "Fact" as const, ref: "B160 B161", who: "悟空 镇元子 观音 三星 唐僧", event: "结义", kind: "实", note: "悟空谢观音回普陀岩，送三星返蓬莱。镇元备蔬酒与悟空结兄弟，四众天晚歇息，明日作别留待下回。" }];
}

export function canonical(name: string): string {
  if ((" 悟空 孙悟空 孙行者 行者 大圣 孙大圣 老孙 猴王 孙猴子 雷公嘴 孫悟空 孫行者 大聖 ".includes(" " + name + " "))) {
    return "悟空";
  }
  if ((" 唐僧 唐三藏 三藏 长老 唐长老 金蝉子 聖僧 金蟬子 長老 圣僧 ".includes(" " + name + " "))) {
    return "唐僧";
  }
  if ((" 八戒 猪八戒 悟能 猪悟能 呆子 獃子 老猪 二哥 豬八戒 豬悟能 ".includes(" " + name + " "))) {
    return "八戒";
  }
  if ((" 沙僧 沙和尚 悟净 沙悟净 卷帘大将 沙悟淨 悟淨 捲簾大將 ".includes(" " + name + " "))) {
    return "沙僧";
  }
  if ((" 镇元子 大仙 镇元大仙 与世同君 地仙之祖 镇元 鎮元子 鎮元大仙 與世同君 ".includes(" " + name + " "))) {
    return "镇元子";
  }
  if ((" 观音 观世音 观音菩萨 菩萨 觀音 觀世音 觀音菩薩 菩薩 ".includes(" " + name + " "))) {
    return "观音";
  }
  if ((" 三星 福禄寿三星 三老 海上三星 福禄寿 福祿壽 ".includes(" " + name + " "))) {
    return "三星";
  }
  if ((" 黑熊 熊罴 守山大神 熊羆 ".includes(" " + name + " "))) {
    return "黑熊";
  }
  if ((" 东华帝君 东华大帝君 帝君 東華大帝君 ".includes(" " + name + " "))) {
    return "东华帝君";
  }
  if ((" 东方朔 曼倩 東方朔 ".includes(" " + name + " "))) {
    return "东方朔";
  }
  if ((" 土地 花园土地 土地神 ".includes(" " + name + " "))) {
    return "土地";
  }
  if ((" 九老 瀛洲九老 ".includes(" " + name + " "))) {
    return "九老";
  }
  if ((" 清风 清風 ".includes(" " + name + " "))) {
    return "清风";
  }
  if ((" 寿星 壽星 ".includes(" " + name + " "))) {
    return "寿星";
  }
  if ((" 禄星 祿星 ".includes(" " + name + " "))) {
    return "禄星";
  }
  if ((" 如来 如来佛 如來 ".includes(" " + name + " "))) {
    return "如来";
  }
  if ((" 人参果 草还丹 万寿草还丹 人參果 草還丹 ".includes(" " + name + " "))) {
    return "人参果";
  }
  return name;
}

export function byPerson(name: string): Fact[] {
  const key = canonical(name);
  if (key === "二童" || key === "二仙童" || key === "清风明月") {
    return facts().filter((f: Fact) => {
  return f.who.includes("清风") || f.who.includes("明月");
});
  }
  if (key === "福星" || key === "禄星" || key === "寿星") {
    return facts().filter((f: Fact) => {
  return f.who.includes(key) || f.who.includes("三星");
});
  }
  return facts().filter((f: Fact) => {
  return ((" " + f.who + " ")).includes(" " + key + " ");
});
}

export function byRef(block: string): Fact[] {
  return facts().filter((f: Fact) => {
  return f.ref.includes(block);
});
}

export function byEvent(term: string): Fact[] {
  return facts().filter((f: Fact) => {
  return f.event.includes(term);
});
}

export function byKind(kind: string): Fact[] {
  return facts().filter((f: Fact) => {
  return f.kind === kind;
});
}

export function search(term: string): Fact[] {
  const key = canonical(term);
  return facts().filter((f: Fact) => {
  return f.ref.includes(term) || f.event.includes(term) || f.kind.includes(term) || f.who.includes(term) || f.who.includes(key) || f.note.includes(term) || f.note.includes(key);
});
}

export function rules(term: string): Fact[] {
  return byKind("规则").filter((f: Fact) => {
  return f.event.includes(term) || f.note.includes(term);
});
}

export type Move = {
  readonly __typename: "Move";
  readonly id: string;
  readonly branch: number;
  readonly earth: number;
  readonly spent: number;
  readonly ref: string;
};

export const Move = Object.assign(function Move(fields: Omit<Move, "__typename">): Move {
  return { ...fields, __typename: "Move" as const };
}, { __tag: "Move" as const });

export function moves(): Move[] {
  return [{ __typename: "Move" as const, id: "init", branch: 30, earth: 0, spent: 0, ref: "B010" }, { __typename: "Move" as const, id: "open", branch: ((-2) | 0), earth: 0, spent: 2, ref: "B013 B048" }, { __typename: "Move" as const, id: "offer", branch: ((-2) | 0), earth: 0, spent: 2, ref: "B025" }, { __typename: "Move" as const, id: "drop", branch: ((-1) | 0), earth: 1, spent: 0, ref: "B037 B041" }, { __typename: "Move" as const, id: "take", branch: ((-3) | 0), earth: 0, spent: 3, ref: "B042" }, { __typename: "Move" as const, id: "fell", branch: ((-22) | 0), earth: 22, spent: 0, ref: "B048 B057 B058" }, { __typename: "Move" as const, id: "heal", branch: 23, earth: ((-23) | 0), spent: 0, ref: "B157 B158" }, { __typename: "Move" as const, id: "feast", branch: ((-10) | 0), earth: 0, spent: 10, ref: "B158 B160" }];
}

export function replace(xs: Move[], id: string, branch: number, earth: number, spent: number): Move[] {
  const ys: Move[] = [];
  for (const x of xs) {
    if (x.id === id) {
      ys.push({ __typename: "Move" as const, id: x.id, branch: branch, earth: earth, spent: spent, ref: x.ref });
    } else {
      ys.push(x);
    }
  }
  return ys;
}

export function states(xs: Move[]): Move[] {
  const ys: Move[] = [];
  let b: number = 0;
  let e: number = 0;
  let s: number = 0;
  for (const x of xs) {
    b = b + x.branch;
    e = e + x.earth;
    s = s + x.spent;
    ys.push({ __typename: "Move" as const, id: x.id, branch: b, earth: e, spent: s, ref: x.ref });
  }
  return ys;
}

export function element(name: string): Fact[] {
  return byKind("规则").filter((f: Fact) => {
  return f.event === name && f.who.includes("土地");
});
}

export function valid(xs: Move[]): boolean {
  let first = true;
  for (const x of states(xs)) {
    if (first) {
      if (x.id !== "init" || x.earth !== 0 || x.spent !== 0) {
        return false;
      }
      first = false;
    }
    if (x.branch < 0 || x.earth < 0 || x.spent < 0) {
      return false;
    }
    if (x.branch + x.earth + x.spent !== 30) {
      return false;
    }
    if (x.branch % 1 !== 0 || x.earth % 1 !== 0 || x.spent % 1 !== 0) {
      return false;
    }
  }
  return !first;
}
