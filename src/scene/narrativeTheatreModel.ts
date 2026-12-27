import type { ChaosMirrorModel } from '../engine/chaosMirrorEngine';
import type {
  EnzymeId,
  EpochNumber,
  GeneControlState,
  GeneNode,
  GodIntervention,
  SimulationRun,
} from '../engine/types';
import type { ArchStyleId } from './archStyleResolver';
import type { MorphogenesisTreeModel, UnifiedWonderArtworkKey } from './morphogenesisTreeModel';
import type { MonumentArchetype } from './scrollChoreographer';

export interface MysteryExperimentMeta {
  presetId: string;
  shortTitle: string;
  hookQuestion: string;
  hookSubtitle: string;
  eraTag: string;
  featuredOnTitle?: boolean;
  startEpoch: EpochNumber;
}

export interface HumanTestimony {
  sourceTitle: string;
  eraStamp: string;
  artifactType: '石碑铭文' | '工匠遗书' | '市民广播' | '议会密档' | '行旅手记' | '星象刻辞';
  quote: string;
}

export interface EarthMirrorLesson {
  realHistoryAnchor: string;
  realWorldOutcome: string;
  mirrorWorldOutcome: string;
  reflectionQuestion: string;
}

export interface NarrativeTheatrePacket {
  epoch: EpochNumber;
  civilizationName: string;
  headline: string;
  dominoSteps: string[];
  testimony: HumanTestimony;
  lesson: EarthMirrorLesson;
  wonderKey: WonderVisualKey;
  crisisSeverity: 'calm' | 'tense' | 'critical';
}

export type WonderVisualKey =
  | MonumentArchetype
  | NonNullable<UnifiedWonderArtworkKey>;

export type CrossroadsApproachMode = 'hammer' | 'non_hammer' | 'catalyst';

export interface CrossroadsOption {
  id: string;
  label: string;
  stanceTag: string;
  approachMode: CrossroadsApproachMode;
  visualPreviewHint: string;
  promise: string;
  hiddenPrice: string;
  intervention: GodIntervention;
  overridePatch?: Record<string, GeneControlState>;
}

export interface CrossroadsDilemma {
  id: string;
  epoch: EpochNumber;
  title: string;
  dispatch: string;
  witnessQuote: string;
  options: [CrossroadsOption, CrossroadsOption, CrossroadsOption];
}

export interface DecisionMetricDelta {
  label: string;
  before: number;
  after: number;
  delta: number;
  tone: 'positive' | 'negative' | 'warning';
}

export interface DecisionAftermath {
  epoch: EpochNumber;
  optionId: string;
  optionLabel: string;
  stanceTag: string;
  approachMode: CrossroadsApproachMode;
  enzymeId: EnzymeId;
  beforeTopologyLabel: string;
  afterTopologyLabel: string;
  topologyChanged: boolean;
  beforeArchLabel: string;
  afterArchLabel: string;
  archChanged: boolean;
  phenomenonLabel: string | null;
  metricDeltas: DecisionMetricDelta[];
  visibleShiftSummary: string;
  unintendedBackfire: string;
  citizenReaction: string;
}

export const MYSTERY_EXPERIMENTS: MysteryExperimentMeta[] = [
  {
    presetId: 'no-glass',
    shortTitle: '失明之境',
    hookQuestion: '假如人类从未造出透明之物？',
    hookSubtitle: '没有透镜、烧瓶与玻璃窗——看不见微尘与星海的文明，会靠什么建立秩序？',
    eraTag: '敲除 · 玻璃',
    featuredOnTitle: true,
    startEpoch: 1,
  },
  {
    presetId: 'supercond-e2',
    shortTitle: '免费奇点',
    hookQuestion: '假如能源从大航海时代起完全免费？',
    hookSubtitle: '零阻力超导提前降临——当丰裕抹平了一切生存压力，人类会迎来天堂还是清洗？',
    eraTag: '注入 · 室温超导',
    featuredOnTitle: true,
    startEpoch: 1,
  },
  {
    presetId: 'no-rubber',
    shortTitle: '零公差帝国',
    hookQuestion: '假如世界没有柔软的弹性？',
    hookSubtitle: '失去橡胶垫片与减震轮胎后，高压工业如何逼出一个冷酷的正交钢轨社会？',
    eraTag: '敲除 · 橡胶',
    featuredOnTitle: true,
    startEpoch: 1,
  },
  {
    presetId: 'baseline',
    shortTitle: '0 号地球',
    hookQuestion: '沿着真实人类史线，见证一万年的走钢丝',
    hookSubtitle: '从陶器与农耕到量子圣殿，看人类如何一次次擦着热力学危机红线活下来。',
    eraTag: '完整基准史线',
    startEpoch: 1,
  },
  {
    presetId: 'dual-knockout',
    shortTitle: '双盲深渊',
    hookQuestion: '假如既没有透明容器，也没有弹性缓冲？',
    hookSubtitle: '两块不起眼的日常材料同时缺席，看看工艺代偿会把文明推向何等极限形态。',
    eraTag: '双敲除 · 玻璃+橡胶',
    startEpoch: 1,
  },
  {
    presetId: 'weapon-e1',
    shortTitle: '天降神罚',
    hookQuestion: '假如石器时代就坠落了绝对武力？',
    hookSubtitle: '当毁灭的开关早于道德与制度出现，和平会不会变成一座永恒冻结的铁幕？',
    eraTag: 'E1 注入 · 绝对武力',
    startEpoch: 1,
  },
  {
    presetId: 'god-material',
    shortTitle: '全能圣材',
    hookQuestion: '假如造物主赐下无所不能的“上帝材料”？',
    hookSubtitle: '一种材料包办全部需求后，文明是否会因为失去多样性而在风暴前夜瞬间反转？',
    eraTag: '注入 · 全能材料',
    startEpoch: 1,
  },
  {
    presetId: 'no-medicine',
    shortTitle: '无药长夜',
    hookQuestion: '假如人类从未发现柳树皮与青霉素？',
    hookSubtitle: '在无法靠药片镇痛的世界里，人类如何把肉身修炼与建筑节律推向极致？',
    eraTag: '敲除 · 柳树叶+医药',
    startEpoch: 1,
  },
  {
    presetId: 'no-compass',
    shortTitle: '迷雾之海',
    hookQuestion: '假如大洋永远吞没迷途的船只？',
    hookSubtitle: '没有指南针的文明被迫放弃远海殖民，转向深陆运河、星象巨塔与地下网络。',
    eraTag: '敲除 · 指南针',
    startEpoch: 1,
  },
  {
    presetId: 'no-gunpowder',
    shortTitle: '无硝石纪元',
    hookQuestion: '假如黑火药从未被炼丹师点燃？',
    hookSubtitle: '城堡永不被火炮轰碎——发条、弩机与精密钟表行会如何接管战争与城市？',
    eraTag: '敲除 · 火药',
    startEpoch: 1,
  },
  {
    presetId: 'low-consumption',
    shortTitle: '无燃蛰伏',
    hookQuestion: '假如人类拒绝挖开地底的黑金煤油？',
    hookSubtitle: '放弃高燃化石暴冲，以潮汐、风帆与生物菌膜走出一条慢节奏的低熵长路。',
    eraTag: '敲除 · 煤油+化肥',
    startEpoch: 1,
  },
  {
    presetId: 'cyanobacteria-takeover',
    shortTitle: '蓝藻交接',
    hookQuestion: '假如我们造出的非碳基生命不再需要人类掌舵？',
    hookSubtitle: '注入自主闭环算力基底——当氧气已充满大气、蓝藻完成使命，你敢接受被礼貌接管吗？',
    eraTag: '注入 · 蓝藻引擎',
    startEpoch: 1,
  },
  {
    presetId: 'pheromone-purity',
    shortTitle: '极善反噬',
    hookQuestion: '假如每个人都能强制感受到他人的痛苦与羞耻？',
    hookSubtitle: '注入情绪共振信息素矿——当暴力被彻底抹除，剩下的会是天堂，还是最窒息的道德清洗？',
    eraTag: '注入 · 信息素矿',
    startEpoch: 1,
  },
  {
    presetId: 'bio-resin-eden',
    shortTitle: '自愈伊甸',
    hookQuestion: '假如建筑与器物都能像植物一样自己愈合？',
    hookSubtitle: 'E2 注入生物自愈合发酵树脂——告别一次性消耗与高碳烟囱，会走向共生还是停滞？',
    eraTag: '注入 · 自愈树脂',
    startEpoch: 1,
  },
];

export function getMysteryExperimentMeta(presetId: string): MysteryExperimentMeta {
  return (
    MYSTERY_EXPERIMENTS.find((m) => m.presetId === presetId) ?? {
      presetId: 'custom',
      shortTitle: '自由实验',
      hookQuestion: '造物主亲手改写的平行世界线',
      hookSubtitle: '每一项被拔除或提前投入的技术，都在悄悄弯曲人类对世界与自身的理解。',
      eraTag: '自定义演化',
      startEpoch: 1,
    }
  );
}

interface GeneNarrativeSpec {
  dominoSteps: string[];
  testimony: HumanTestimony;
  lesson: EarthMirrorLesson;
}

const GENE_KNOCKOUT_STORIES: Record<string, GeneNarrativeSpec> = {
  glass: {
    dominoSteps: [
      '玻璃缺席，世界失去廉价透明与耐酸容器',
      '光学透镜与化学烧瓶同时断代，微生物与木星卫星永不可见',
      '化学退入密封铜釜，实验过程变成“只能听、不能看”的黑盒',
      '验证权被垄断，社会演化出青铜听诊工匠寡头帝国',
    ],
    testimony: {
      sourceTitle: '《盲眼铸釜师遗嘱 · 铜板刻辞》',
      eraStamp: '纪元三 · 约 1642 年',
      artifactType: '工匠遗书',
      quote:
        '“外人总问我药液为何在丑时沸腾。我答不出，也没人见过它的颜色。唯有将耳骨贴在三寸青铜壁上，听出那声像蜂鸣般的轻颤——听得懂的人，才配掌管城邦。”',
    },
    lesson: {
      realHistoryAnchor: '1609 伽利略望远镜 & 1665 胡克显微镜',
      realWorldOutcome:
        '廉价透明玻璃让任何人都能亲眼复现实验，打破了秘传垄断，直接催生了现代科学共同体与医学革命。',
      mirrorWorldOutcome:
        '看不见反应内部，科学便无法公开验证；声学与盲摸冶金被逼到极致，但知识沦为少数行会的特权黑盒。',
      reflectionQuestion: '如果真理无法被普通人的眼睛直接看见，社会权力会自然落入谁的手中？',
    },
  },
  rubber: {
    dominoSteps: [
      '天然橡胶与弹性密封件缺席，高压蒸汽与流体处处漏泄',
      '无法依靠柔软缓冲吸收震动，工程师被迫追求微米级纯金属硬咬合',
      '没有充气轮胎与自由公路，交通锁定在 90° 正交冷钢齿轨网络',
      '零容错的工程文化外溢成社会纪律，催生冷酷高效的蜂巢蚁巢',
    ],
    testimony: {
      sourceTitle: '《零公差钢轨法典 · 第七条广播》',
      eraStamp: '纪元四 · 铁轨城 09 区',
      artifactType: '市民广播',
      quote:
        '“任何偏离正交线半毫米的私人转弯，都会震碎整条街区的密封法兰。温柔与弹性是童话里的词——在这里，精准咬合就是唯一的仁慈。”',
    },
    lesson: {
      realHistoryAnchor: '1839 固特异硫化橡胶发明',
      realWorldOutcome:
        '橡胶用“柔软”解决了工业时代的震动、密封与绝缘难题，让汽车、柔性管网和现代个人出行成为可能。',
      mirrorWorldOutcome:
        '没有弹性作为缓冲，任何误差都会演变成结构断裂，社会不得不以极高纪律和标准化来替补材料的冷硬。',
      reflectionQuestion: '我们今天享有的自由与容错空间，有多少其实是被“柔软的材料”默默托住的？',
    },
  },
  willow: {
    dominoSteps: [
      '柳树皮与早期止痛草药缺席，文明无法靠吞服药片快速压制疼痛',
      '面对疫病与慢性伤痛，社会被迫把全部精力转向呼吸、体能与卫生建筑',
      '高代谢扩张因肉身损耗受阻，演化出极度自律的苦修禅院体系',
      '痛苦被升华为集体修行的试金石，诞生高耐受的灵肉内观文明',
    ],
    testimony: {
      sourceTitle: '《无药山堂 · 百日闭息录》',
      eraStamp: '纪元二 · 南岭禅院',
      artifactType: '石碑铭文',
      quote:
        '“世间既无一叶可止骨痛，便把呼吸炼成第二副骨架。城中无药铺，唯每坊必建铜磬与风廊，令千人同频吐纳。”',
    },
    lesson: {
      realHistoryAnchor: '古埃及柳皮止痛 → 1899 阿司匹林 → 1928 青霉素',
      realWorldOutcome:
        '化学医药把人类从疼痛和感染中解放出来，大幅拉长平均寿命，支撑起高密度现代城市。',
      mirrorWorldOutcome:
        '缺少外源化学救赎，文明转向“改造自身与环境节律”，诞生了惊人的低熵耐受力，却也付出极高的早夭代价。',
      reflectionQuestion: '如果无法向外寻找解药，人类会更敬畏自然，还是更严苛地规训自己的身体？',
    },
  },
  antibiotics: {
    dominoSteps: [
      '抗生素与现代化学医药缺席，高密度工业都市一再遭遇瘟疫反扑',
      '超级大都市无法存续，建筑被迫分散为通风采光的阶梯疗养聚落',
      '医疗权转向体魄锻造与社区隔离礼法，抑制盲目外扩冲动',
      '形成敬畏肉身边界、低热低耗的静谧圣域文明',
    ],
    testimony: {
      sourceTitle: '《净风城·入城七日验息令》',
      eraStamp: '纪元三 · 1931 年冬',
      artifactType: '议会密档',
      quote:
        '“一根生锈的铁钉就能夺走最好的工程师。从今夜起，所有超过三层的密闭工厂一律拆除，让山风穿过每一张工桌。”',
    },
    lesson: {
      realHistoryAnchor: '1928 弗莱明发现青霉素',
      realWorldOutcome:
        '抗生素让外科手术、密闭工厂和千万级超大城市变得安全可行，改写了现代人口曲线。',
      mirrorWorldOutcome:
        '没有抗生素托底，人类无法承受拥挤污浊的工业化，被迫在城市规划与生活节奏上主动降速。',
      reflectionQuestion: '现代巨型城市究竟是建筑学的胜利，还是微生物学和抗生素借给我们的时间？',
    },
  },
  compass: {
    dominoSteps: [
      '磁罗盘缺席，船队一旦驶入阴雨迷雾海域便有去无回',
      '大航海与跨洋殖民从未发生，文明目光彻底收束回广袤内陆',
      '工程师用运河网连结山川，用巨型青铜浑天观星塔在夜间定位',
      '诞生极度精密的内陆星象运河联邦与地下生态城',
    ],
    testimony: {
      sourceTitle: '《雾海禁航碑 · 钦天监刻》',
      eraStamp: '纪元二 · 运河总署',
      artifactType: '星象刻辞',
      quote:
        '“海面无路，云层藏星，唯大地与运河从不欺人。凡私造越礁大船者，没收其帆，改筑北疆观星阶梯。”',
    },
    lesson: {
      realHistoryAnchor: '11 世纪宋代指南针应用于航海',
      realWorldOutcome:
        '一根小小的磁针打破了白昼与晴空的限制，引爆大航海、全球贸易与物种大交换。',
      mirrorWorldOutcome:
        '没有全天候导航，外洋沦为不可逾越的迷雾高墙，文明将原本用于海外扩张的能量全部倾注进内陆水利与天文历法。',
      reflectionQuestion: '如果大航海从未发生，今天的世界会更破碎安宁，还是更封闭迟缓？',
    },
  },
  gunpowder: {
    dominoSteps: [
      '黑火药从未被点燃，冷兵器与厚重石城墙迎来了长达千年的黄金期',
      '为了攻破坚城，工匠把扭簧、配重、杠杆与发条机械逼至神乎其技',
      '骑士城堡没有被炮火夷平，反而与精密钟表行会融为一体',
      '演化出高度礼仪化、齿轮驱动的发条重甲城邦联邦',
    ],
    testimony: {
      sourceTitle: '《黑钢钟楼行会 · 攻城弩校准手记》',
      eraStamp: '纪元二 · 1584 年秋',
      artifactType: '行旅手记',
      quote:
        '“战争不是瞬间的灰烬，而是七十二枚黄铜齿轮同时咬合的精准算术。能把扭力误差控制在百分之一内的匠师，比国王更受敬畏。”',
    },
    lesson: {
      realHistoryAnchor: '9 世纪中国炼丹师发现黑火药',
      realWorldOutcome:
        '火药一举击碎了封建骑士与石砌城堡的垄断，迫使欧洲与亚洲走向中央集权民族国家与近代弹道学。',
      mirrorWorldOutcome:
        '没有化学爆轰，动能只能靠精密机械一点点蓄积，无意中把钟表学、材料弹性与封建契约制度推向巅峰。',
      reflectionQuestion: '摧毁旧城堡的火药，究竟带来了更多毁灭，还是意外打开了平民平等的大门？',
    },
  },
  fossil: {
    dominoSteps: [
      '地底煤炭与石油未被大规模点燃，高燃烟囱工业时代彻底缺席',
      '文明无法透支亿万年沉积的远古阳光，必须靠风帆、水车与潮汐实时取能',
      '生态熵债始终处于低位，建筑演化出轻盈的白色陶瓷张拉与活体菌膜结构',
      '走出一条低速、长寿、与潮汐共振的“低耗蛰伏”文明路线',
    ],
    testimony: {
      sourceTitle: '《潮汐历书 · 慢城守夜人笔记》',
      eraStamp: '纪元四 · 第七百次大潮',
      artifactType: '行旅手记',
      quote:
        '“我们没有烧焦过一片天空。城里的织机只在涨潮与季风来临时轰鸣，风停了，全城便熄灯读诗。”',
    },
    lesson: {
      realHistoryAnchor: '18–19 世纪煤炭与石油驱动工业革命',
      realWorldOutcome:
        '化石能源像一针亿万年浓缩的强心剂，在两百年内把人类送入现代盛世，也留下巨大的碳排放熵债。',
      mirrorWorldOutcome:
        '拒绝透支化石能源让文明永远无法爆发式增长，但也避开了生态毒爆，迫使人类早早学会与自然节律共生。',
      reflectionQuestion: '更慢但几乎不破坏家园的文明，和狂飙突进却濒临生态红线的文明，哪一种更“成功”？',
    },
  },
  agriculture: {
    dominoSteps: [
      '定居农耕从未普及，人类拒绝被捆绑在固定田垄与粮仓旁边',
      '城墙与固定地权失去意义，建筑演化为可拆装的毡骨穹帐与移动驿站',
      '社会沿着草原风道与候鸟迁徙线流动，信息靠口耳与马蹄高速传递',
      '诞生无边界、极低生态负荷的逐草穹帐游牧联邦',
    ],
    testimony: {
      sourceTitle: '《迁徙歌者 · 羊皮帐铭》',
      eraStamp: '纪元三 · 霜降北迁',
      artifactType: '行旅手记',
      quote:
        '“把房子钉死在泥土里的人，终将被自己筑起的墙关进牢笼。我们的首都随水草而走，风暴永远追不上会折叠的城市。”',
    },
    lesson: {
      realHistoryAnchor: '约 9000 BCE 新石器农业革命',
      realWorldOutcome:
        '农耕带来粮食剩余与人口暴增，催生文字、国家与城市，但也带来了土地兼并、瘟疫与繁重劳役。',
      mirrorWorldOutcome:
        '没有农耕就没有固定超级帝国，人类保持了惊人的机动性与平等，却难以积累超大规模的重工业底座。',
      reflectionQuestion: '历史学家常问：究竟是人类驯化了小麦，还是小麦把人类固定在了土地上？',
    },
  },
  writing: {
    dominoSteps: [
      '书面文字从未诞生，法律、史诗与技术无法写在纸页或泥板上',
      '为了对抗遗忘，文明修建巨大的环形巨石声学剧场作为“活体图书馆”',
      '记忆力与吟唱律法成为最高权威，长老声律议会取代官僚档案库',
      '演化出以声波共鸣与仪式记忆维系的巨石口述联邦',
    ],
    testimony: {
      sourceTitle: '《第三百代记诵师 · 铜钟口谕》',
      eraStamp: '纪元二 · 回声石环',
      artifactType: '石碑铭文',
      quote:
        '“刻在死石头上的符号会说谎，只有一代代活人用喉咙传唱的律法才带温度。若我死前忘了第三章水文歌，下游三城便会在春汛中消失。”',
    },
    lesson: {
      realHistoryAnchor: '约 3200 BCE 苏美尔楔形文字与甲骨文',
      realWorldOutcome:
        '文字让知识得以脱离人脑跨千年复制，使跨代科学积累与庞大法治帝国成为可能。',
      mirrorWorldOutcome:
        '没有文字，每一次代际断层都意味着文明失忆，迫使社会把全部艺术、建筑与声学都投入到“群体集体记忆”之中。',
      reflectionQuestion: '如果今天所有书面记录一夜消失，我们靠口口相传能守住人类知识的几分之一？',
    },
  },
  steel: {
    dominoSteps: [
      '钢铁冶炼缺席，沉重刚硬的摩天钢架与铁甲舰无从建起',
      '结构工程被迫转向极致轻盈：蜂窝高岭白陶、碳纤维丝与张拉膜穹顶',
      '矿脉中的铁层沉睡未动，城市宛如一片漂浮在阳光里的象牙骨架构群',
      '催生超轻量化、高抗震的白陶蜂窝张拉圣城',
    ],
    testimony: {
      sourceTitle: '《白陶工坊 · 窑温守则》',
      eraStamp: '纪元四 · 象牙穹顶城',
      artifactType: '工匠遗书',
      quote:
        '“铁会生锈，铁会沉重得压垮大地。你看这片三毫米厚的蜂窝白陶翼，风吹过它时会像骨笛一样歌唱。”',
    },
    lesson: {
      realHistoryAnchor: '约 1200 BCE 铁器时代 → 1856 贝塞麦炼钢法',
      realWorldOutcome:
        '钢铁撑起了铁路、巨轮、摩天大楼和重型机床，是现代工业世界的物理骨架。',
      mirrorWorldOutcome:
        '没有钢铁并不等于没有高文明，而是逼出了截然不同的材料范式——用陶瓷、张拉结构与复合轻材重新定义建筑。',
      reflectionQuestion: '我们以为现代城市必须是“钢筋水泥”，这究竟是物理必然，还是历史惯性？',
    },
  },
  ceramic: {
    dominoSteps: [
      '陶器烧制缺席，人类失去廉价耐火煮食与储粮容器',
      '储存技术绕道生漆、竹木编织与天然树脂发酵，孕育出活体器物工艺',
      '红陶矿层原封未动，建筑改以漆木层檐与琥珀树脂罩防潮避腐',
      '演化出精巧温润的生漆活体器物文明',
    ],
    testimony: {
      sourceTitle: '《百漆阁 · 取汁铭》',
      eraStamp: '纪元二 · 漆树林城',
      artifactType: '工匠遗书',
      quote:
        '“泥土易碎，唯有树液经过七十道阴干，才能长出像甲壳一样越用越亮的器皿。它不是死的碗，它是树活着的第二层皮肤。”',
    },
    lesson: {
      realHistoryAnchor: '约 10000 BCE 新石器陶器发明',
      realWorldOutcome:
        '陶器让人类能煮沸谷物、储存余粮并掌握高温窑炉技术，直接为后来的青铜冶炼铺平了道路。',
      mirrorWorldOutcome:
        '没有高温泥陶，文明更早深度绑定植物化学与生物聚合物，走出一条以生漆、树脂和有机材料为核心的异质科技树。',
      reflectionQuestion: '一万年前泥巴进火的那一刻，是否悄悄决定了后来几千年的人类工业形态？',
    },
  },
  wheel: {
    dominoSteps: [
      '轮轴缺席，陆地重物无法靠马车与公路远距离滚动运输',
      '人类把全部基建力倾注进运河、船闸与阶梯水渠，水路成为唯一动脉',
      '山坡被修筑成宏伟的阶梯梯田与抬轿石道，陆上车队彻底绝迹',
      '成长为如印加与威尼斯合体般的阶梯运河水网文明',
    ],
    testimony: {
      sourceTitle: '《七十二闸水吏日志》',
      eraStamp: '纪元三 · 梯田水城',
      artifactType: '行旅手记',
      quote:
        '“陆地生满碎石与泥泞，只有水愿意托起百吨巨石。只要把河水引上山腰，船就能开进云里。”',
    },
    lesson: {
      realHistoryAnchor: '约 3500 BCE 美索不达米亚轮轴发明（对比无轮的印加帝国）',
      realWorldOutcome:
        '轮轴开启了陆地交通与机械齿轮时代，但也极度依赖平坦道路与畜力。',
      mirrorWorldOutcome:
        '就像真实历史中的印加文明一样，没有轮子并非文明停滞，而是让水运、阶梯建筑与人力物流演化出惊人高度。',
      reflectionQuestion: '真实历史中的印加帝国没有轮子却建出了空中石城——技术进步真的只有一条标准路线吗？',
    },
  },
  copper: {
    dominoSteps: [
      '铜缆导电网络缺席，大功率远距离输电难以用金属导线铺满大地',
      '信息与能量传导被迫跳过电线，直接攻关水晶棱镜导光与无线谐振',
      '城市里没有杂乱电线杆，取而代之的是矗立街头的多面体光导水晶塔',
      '意外提前跨入澄澈透明的光子无铜文明',
    ],
    testimony: {
      sourceTitle: '《棱镜城 · 追光人观测录》',
      eraStamp: '纪元四 · 光导中枢',
      artifactType: '市民广播',
      quote:
        '“当黄昏第一束讯号从塔尖折射进千家万户的水晶窗时，整座城市像一块被点亮的琥珀，安静得听不见一丝电流杂音。”',
    },
    lesson: {
      realHistoryAnchor: '1880s 铜缆电网与电报铺设全球',
      realWorldOutcome:
        '低电阻铜缆让电力和电报像血管一样遍布全球，但也把现代社会深度锁死在铜矿供应链上。',
      mirrorWorldOutcome:
        '缺少导电铜脉，迫使文明提前把光学和无线波段推到极限——绕开弯路有时反而会撞见截然不同的未来。',
      reflectionQuestion: '某种廉价资源的唾手可得，会不会反而让我们错过了另一条更优雅的技术路线？',
    },
  },
  superconductor: {
    dominoSteps: [
      '室温超导提前降临，能源传输与磁悬浮几乎实现“零损耗、零门槛”',
      '最初呈现梦幻般的悬浮温室智者盛世，生存压力一夜归零',
      '但零压强环境让社会免疫机制萎缩，少数掌控核心超导环的人不再需要多数劳动力',
      '一旦触发清洗或夺舍相变，天堂瞬间反转为道德神权或铁腕捕食体',
    ],
    testimony: {
      sourceTitle: '《悬空环城 · 冗余人口清退通告》',
      eraStamp: '纪元三 · 零阻圣历 41 年',
      artifactType: '议会密档',
      quote:
        '“能源已无穷无尽，劳动已不再必要。既然不再需要双手维持圣环运转，下城区那些喧闹而低效的欲望，理应被温柔地净化。”',
    },
    lesson: {
      realHistoryAnchor: '历史规律：过早的绝对丰裕与“资源诅咒”',
      realWorldOutcome:
        '人类在匮乏与摩擦中被迫建立契约、分工与互赖——正因为强者依然需要弱者的劳动，平权才拥有筹码。',
      mirrorWorldOutcome:
        '提前赐予零损耗神级能源，反而打破了社会相互依存的平衡：当极少数人独占奇点机器，其余人就失去了议价权。',
      reflectionQuestion: '如果一种完美技术让 1% 的人不再需要另外 99% 的人，那会是解放，还是危险的开始？',
    },
  },
  abs_weapon: {
    dominoSteps: [
      '绝对威慑武力过早坠落，任何局部冲突都面临瞬间同归于尽的威胁',
      '为了确保无人误触末日开关，社会迅速将一切权力与信息收归绝对中央',
      '铁血整合锁死了战争，却也同步冻结了思想异见、流动与技术冒险',
      '文明化身万年不变的玄铁活化石——绝对安全，也绝对静止',
    ],
    testimony: {
      sourceTitle: '《玄铁穹盖 · 永固和平铭》',
      eraStamp: '纪元三 · 第两百个无战之年',
      artifactType: '石碑铭文',
      quote:
        '“这里两百年没有流过一滴战血，也没有诞生过一首新诗。孩童不再抬头看云，因为头顶只有那道保护我们永不毁灭的铁幕。”',
    },
    lesson: {
      realHistoryAnchor: '1945 核威慑时代与“恐怖平衡”悖论',
      realWorldOutcome:
        '真实人类直到制度、法律与全球沟通网络成形后才接触核武器，依然数次与毁灭擦肩而过。',
      mirrorWorldOutcome:
        '当毁灭之力远超文明心智成熟度，唯一能活下来的机制就是彻底锁死自由——用窒息的静止换取不被毁灭。',
      reflectionQuestion: '用绝对的秩序和停滞换来永不爆发战争的和平，你愿意生活在那座铁穹之下吗？',
    },
  },
};

function resolveWonderVisualKey(
  archStyleId: ArchStyleId,
  treeModel: MorphogenesisTreeModel,
): WonderVisualKey {
  if (treeModel.wonder.wonderArtworkKey) {
    return treeModel.wonder.wonderArtworkKey;
  }
  switch (archStyleId) {
    case 'bronze_acoustic_labyrinth':
      return 'blackbox_oligarch';
    case 'cold_steel_honeycomb':
      return 'cold_hive_rail';
    case 'martial_zen_pagoda':
      return 'somatic_ascetic';
    case 'canal_astral_dome':
    case 'terraced_step_ziggurat':
    case 'oral_megalith_amphitheater':
      return 'celestial_inland';
    case 'clockwork_gothic_castle':
    case 'heliostat_brass_pneumatic':
      return 'clockwork_chivalry';
    case 'lacquer_organic_sanctuary':
      return 'lacquer_alchemy';
    case 'photonic_crystal_citadel':
      return 'photonic_crystal';
    case 'white_ceramic_tensile':
    case 'aeolian_hydro_timber':
    case 'nomadic_steppe_yurts':
      return 'bio_ceramic_spire';
    case 'iron_obsidian_fortress':
      return 'iron_fossil_wall';
    case 'moral_theocracy_sanctum':
      return 'purification_spire';
    case 'predator_usurper_hive':
      return 'predator_citadel';
    case 'supercond_levitation_utopia':
      return 'fragile_garden';
    case 'eco_mycelium_haven':
    case 'classical_humanist_atelier':
      return 'kintsugi_reborn';
    default:
      return treeModel.wonder.archetype;
  }
}

export function buildNarrativeTheatrePacket(args: {
  simulation: SimulationRun;
  overrides: Record<string, GeneControlState>;
  allGenes: GeneNode[];
  epoch: EpochNumber;
  archStyleId: ArchStyleId;
  treeModel: MorphogenesisTreeModel;
  chaosMirror: ChaosMirrorModel;
}): NarrativeTheatrePacket {
  const { simulation, overrides, allGenes, epoch, archStyleId, treeModel, chaosMirror } = args;
  const snap = simulation.epochs.find((e) => e.epoch === epoch) ?? simulation.finalEpoch;
  const civName = treeModel.culturalEvolution.displayCivilizationName;
  const maxDebt = Math.max(snap.debts.eco, snap.debts.ali, snap.debts.cog, snap.debts.vio);

  const crisisSeverity: 'calm' | 'tense' | 'critical' =
    maxDebt >= 78 || snap.enzymeEvents.length > 0 || snap.oxidationEvents.length > 0
      ? 'critical'
      : maxDebt >= 55 || chaosMirror.metrics.earthDivergence >= 35
        ? 'tense'
        : 'calm';

  const knockedOutBase = allGenes.filter(
    (g) => g.category === 'base' && overrides[g.id]?.mode === 'knocked_out',
  );
  const injectedGenes = allGenes.filter((g) => overrides[g.id]?.mode === 'injected');

  const activeInjectedGenes = injectedGenes.filter((g) => {
    const ov = overrides[g.id];
    const injectEp = ov?.mode === 'injected' ? ov.epoch : 1;
    return epoch >= injectEp;
  });

  const wonderKey = resolveWonderVisualKey(archStyleId, treeModel);

  const syncEraStamp = (stamp: string): string => {
    const cleaned = stamp.replace(/^纪元[一二三四五1-5]\s*[·•]\s*/, '');
    return `E${epoch} ${snap.epochName} · ${cleaned}`;
  };

  const manualEnzymesUpToEpoch = simulation.epochs
    .slice(0, epoch)
    .flatMap((epSnap) => epSnap.enzymeEvents.filter((e) => e.manual));
  const latestManualEvent = manualEnzymesUpToEpoch[manualEnzymesUpToEpoch.length - 1] ?? null;

  const applyManualDecreeOverlay = (packet: NarrativeTheatrePacket): NarrativeTheatrePacket => {
    if (!latestManualEvent) return packet;
    const isSymbiotic = latestManualEvent.enzymeId === 'symbiotic_accord';
    const decreeStep = isSymbiotic
      ? `造物主放下强控之锤，选择「${latestManualEvent.name}」：城邦改建运河共生水网，以更慢的速度换取长期自愈`
      : `造物主在十字路口降下「${latestManualEvent.name}」：${latestManualEvent.epigeneticAftermath}`;
    return {
      ...packet,
      headline: isSymbiotic
        ? `去锤化转向 · ${latestManualEvent.name}`
        : `裁决余波 · ${latestManualEvent.name}`,
      dominoSteps: [...packet.dominoSteps.slice(0, 3), decreeStep],
    };
  };

  // 1. Check for active injected singularity stories (only once epoch >= injectEpoch!)
  for (const g of activeInjectedGenes) {
    if (GENE_KNOCKOUT_STORIES[g.id]) {
      const story = GENE_KNOCKOUT_STORIES[g.id];
      return applyManualDecreeOverlay({
        epoch,
        civilizationName: civName,
        headline: snap.enzymeEvents[0]
          ? `相变爆发：${snap.enzymeEvents[0].name}`
          : `${g.shortName}提前改写纪元 ${epoch}`,
        dominoSteps: story.dominoSteps,
        testimony: {
          ...story.testimony,
          eraStamp: syncEraStamp(story.testimony.eraStamp),
        },
        lesson: story.lesson,
        wonderKey,
        crisisSeverity,
      });
    }
  }

  // 2. Check curated knockout story for primary missing gene
  for (const g of knockedOutBase) {
    if (GENE_KNOCKOUT_STORIES[g.id]) {
      const story = GENE_KNOCKOUT_STORIES[g.id];
      const latestChaos = chaosMirror.latestEvent;
      return applyManualDecreeOverlay({
        epoch,
        civilizationName: civName,
        headline:
          latestChaos && latestChaos.epoch === epoch
            ? `混沌奇点涌现：${latestChaos.shortName}`
            : `缺少「${g.shortName}」后的第 ${epoch} 纪元`,
        dominoSteps:
          latestChaos && latestChaos.epoch === epoch
            ? [...story.dominoSteps.slice(0, 3), `混沌突变：${latestChaos.shortName}接管社会结构`]
            : story.dominoSteps,
        testimony: {
          ...story.testimony,
          eraStamp: syncEraStamp(story.testimony.eraStamp),
        },
        lesson: story.lesson,
        wonderKey,
        crisisSeverity,
      });
    }
  }

  // 3. Dynamic first-principles fallback for ANY of the other 20+ base genes or active custom genes!
  if (knockedOutBase.length > 0 || activeInjectedGenes.length > 0) {
    const focusGene = knockedOutBase[0] ?? activeInjectedGenes[0];
    const isKnockout = knockedOutBase.length > 0;
    const culturalEv = treeModel.culturalEvolution.activeEvent;
    const latestChaos = chaosMirror.latestEvent;

    const dominoSteps = isKnockout
      ? [
          `「${focusGene.shortName}」在历史长河中缺席（原属 ${focusGene.historicalYear ?? `E${focusGene.origin_epoch}`}）`,
          `物理需求缺口倒逼替代工艺疯长，偏离 0 号地球 ${Math.round(chaosMirror.metrics.earthDivergence)}%`,
          `${culturalEv.heteromorphOrg}顺势崛起，重塑城市空间与社会契约`,
          latestChaos
            ? `深时混沌触发「${latestChaos.shortName}」，固化为${civName}`
            : `最终演化为独特形态：${civName}`,
        ]
      : [
          `异质物质「${focusGene.shortName}」被造物主提前投入世界`,
          `旧有技术栈被瞬间架空，能量与权力迅速向新底座集中`,
          `${culturalEv.heteromorphOrg}借奇点接管公共秩序`,
          `在 E${epoch} 结晶为偏离地球 ${Math.round(chaosMirror.metrics.earthDivergence)}% 的「${civName}」`,
        ];

    return applyManualDecreeOverlay({
      epoch,
      civilizationName: civName,
      headline: culturalEv.eventTitle,
      dominoSteps,
      testimony: {
        sourceTitle: `《${civName} · 纪元${epoch}档案残片》`,
        eraStamp: `E${epoch} · ${snap.epochName}`,
        artifactType: epoch >= 4 ? '市民广播' : '行旅手记',
        quote: isKnockout
          ? `“没有${focusGene.shortName}的日子里，我们学会了用完全不同的方式呼吸与建造。外星史官说我们走偏了路，但${culturalEv.heteromorphOrg}的灯火，依然照亮了整座孤岛。”`
          : `“自从「${focusGene.shortName}」提前降临，旧世界的尺度一夜作废。${culturalEv.heteromorphOrg}在奇迹与恐惧之间，重塑了整座孤岛的律法。”`,
      },
      lesson: {
        realHistoryAnchor: `${focusGene.historicalYear ?? `E${focusGene.origin_epoch}`} · ${focusGene.name}`,
        realWorldOutcome: focusGene.voxelEffectHint ?? focusGene.description,
        mirrorWorldOutcome: `${culturalEv.culturalShift}（当前抗熵赛道：${chaosMirror.antiEntropyTrack.name}）`,
        reflectionQuestion: isKnockout
          ? `当「${focusGene.shortName}」从人类工具箱里消失时，你以为会崩塌的东西，为什么以另一种形态活了下来？`
          : `当「${focusGene.shortName}」超越时代提前降临，人类真正掌控了它，还是被它反过来重塑了？`,
      },
      wonderKey,
      crisisSeverity,
    });
  }

  // 4. Earth-0 Baseline Epoch-by-Epoch Dramatic Chronicle!
  const baselineByEpoch: Record<EpochNumber, GeneNarrativeSpec> = {
    1: {
      dominoSteps: [
        '陶器、农耕与文字点燃火种，人类第一次把剩余粮食与记忆留给下一代',
        '青铜与铁器切开岩石，城墙与早期的观测司同时矗立',
        '玻璃与纸印让知识脱离口口相传，埋下实证科学的种子',
        '脆弱但生机勃勃的古典聚落，正在等待大洋另一端的召唤',
      ],
      testimony: {
        sourceTitle: '《红陶窑长 · 刻泥记事》',
        eraStamp: 'E1 · 约 3200 BCE',
        artifactType: '石碑铭文',
        quote:
          '“火把软泥烧成了石，麦穗在陶瓮里熬过了寒冬。今晚我把谷仓的数目刻在湿泥板上——明天就算我老去，部落也不会忘记。”',
      },
      lesson: {
        realHistoryAnchor: '10000 BCE 陶器农耕 → 3200 BCE 文字 → 105 CE 造纸术',
        realWorldOutcome: '物质储藏（陶/粮）与信息储藏（文字/纸）叠加，是文明能滚雪球的真正起点。',
        mirrorWorldOutcome: '试着拔掉其中任意一块基石（比如玻璃、农耕或文字），你会看到历史从第一纪元就开始分叉。',
        reflectionQuestion: '如果必须从 E1 的 12 项远古发明里抽走一项，哪一项会最剧烈地改写今天？',
      },
    },
    2: {
      dominoSteps: [
        '指南针撕开大洋迷雾，帆船把割裂的大陆编织成第一张全球贸易网',
        '钟表把时间切成刻度，蒸汽机首次把煤炭里的远古太阳转化为机械力',
        '橡胶密封与化肥为即将到来的工业大爆发悄然垫好缓冲垫',
        '人类走出摇篮，能量吞吐速度开始呈指数级爬升',
      ],
      testimony: {
        sourceTitle: '《远洋商船“曙光号”航海志》',
        eraStamp: 'E2 · 1768 年秋',
        artifactType: '行旅手记',
        quote:
          '“船舱里装着钟表匠的航海经度仪、磁针和一箱来自南美的弹性树胶。以前风决定我们去哪，如今齿轮与罗盘说了算。”',
      },
      lesson: {
        realHistoryAnchor: '15–18 世纪大航海与第一次工业革命',
        realWorldOutcome: '航海、钟表与蒸汽并非孤立事件，它们互相咬合，第一次把地球压缩成一个互联系统。',
        mirrorWorldOutcome: '只要抽掉罗盘或橡胶，这股向外爆发的能量就会立刻被迫改道，塑出完全不同的建筑与社会。',
        reflectionQuestion: '是思想解放推动了大航海，还是指南针和钟表这些小物件倒逼出了新世界观？',
      },
    },
    3: {
      dominoSteps: [
        '电网点亮黑夜，无线电让声音首次以光速跨越山海',
        '青霉素与冷链托住爆发的城市人口，人类第一次大规模战胜细菌与饥荒',
        '航空器冲破云层，但烟囱与战火也让热力学熵债急速逼近红线',
        '这是文明最辉煌也最危险的青春期——一步踏错便是毒爆或铁幕',
      ],
      testimony: {
        sourceTitle: '《深夜变电站值班员广播》',
        eraStamp: 'E3 · 1934 年雨夜',
        artifactType: '市民广播',
        quote:
          '“整座城市的路灯、冷库和医院青霉素培养箱都挂在我的铜闸刀上。外面的煤烟熏黑了雨水，但灯火亮起来的那一刻，人们不再害怕黑夜。”',
      },
      lesson: {
        realHistoryAnchor: '1880s 电网 · 1903 航空 · 1928 青霉素',
        realWorldOutcome: '现代生活几乎全部骨架都在短短 60 年间集中成型，同时也把人类推上了气候与战争的钢丝。',
        mirrorWorldOutcome: '在此纪元尝试拔掉医药或火药，你会见证一个截然不同的 20 世纪平行宇宙。',
        reflectionQuestion: '我们享受着电气与医药的红利，却也在偿还同一个时代签下的生态与心理账单。',
      },
    },
    4: {
      dominoSteps: [
        '晶体管与硅片把逻辑压缩进指甲盖，互联网连起数十亿颗大脑',
        '航天器冲出大气层回望蓝色弹珠，核能释放原子内部的恒星之力',
        '基因编辑开始触碰生命本身的源码，文明进入行星级自我意识',
        '信息爆炸的同时，认知撕裂与异化熵债也成为新的暗礁',
      ],
      testimony: {
        sourceTitle: '《轨道测绘站 · 首次回望地球手记》',
        eraStamp: 'E4 · 1969 年 7 月',
        artifactType: '星象刻辞',
        quote:
          '“伸出拇指就能挡住整颗星球。上面没有国界线，只有一层薄得令人发抖的蓝色大气，和夜半球闪闪发亮的电网脉络。”',
      },
      lesson: {
        realHistoryAnchor: '1947 晶体管 · 1969 阿波罗登月与互联网雏形',
        realWorldOutcome: '人类从改造物质的时代跨入编码信息与生命源码的时代，技术杠杆放大了千万倍。',
        mirrorWorldOutcome: '如果缺少铜缆或航天，信息与能源网络会退回孤岛或折向深海与光子通道。',
        reflectionQuestion: '当人类手里同时握着核能、互联网和基因剪刀，决定命运的是算力还是克制？',
      },
    },
    5: {
      dominoSteps: [
        '人工智能、量子计算与可控核聚变汇流，人类站上热力学跃迁奇点',
        '高通量生态花园与负熵循环系统试图修补前四纪元留下的熵债',
        '0 号地球走通了极其狭窄的“有氧跃迁共生体”稳态钢丝',
        '现在轮到你：拔掉任何一块历史积木，看看另一条平行宇宙会长成什么样',
      ],
      testimony: {
        sourceTitle: '《量子圣殿 · 行星史官终章广播》',
        eraStamp: 'E5 · 2048 年春分',
        artifactType: '市民广播',
        quote:
          '“回望一万年，我们之所以没有在玻璃缺口、煤烟风暴或核阴影中熄灭，不是因为每一步都聪明，而是因为每一次跌倒时，总有某种不起眼的材料与温柔托住了我们。”',
      },
      lesson: {
        realHistoryAnchor: '当代前沿：AI · 量子计算 · 核聚变 · 碳中和',
        realWorldOutcome: '0 号地球的现状并非理所当然的“默认结局”，而是一连串微小发明精准咬合后的奇迹。',
        mirrorWorldOutcome: '拉动底部“50% 对照光幕”或拔除任意一项发明，立刻亲眼对比平行宇宙的代价与奇迹。',
        reflectionQuestion: '既然文明是一张牵一发而动全身的网，今天我们最不该丢失的“隐形基石”是什么？',
      },
    },
  };

  const baseSpec = baselineByEpoch[epoch];
  return {
    epoch,
    civilizationName: civName,
    headline: `0 号地球 · E${epoch} ${snap.epochName}`,
    dominoSteps: baseSpec.dominoSteps,
    testimony: baseSpec.testimony,
    lesson: baseSpec.lesson,
    wonderKey,
    crisisSeverity,
  };
}

/**
 * Evaluates whether entering epoch 3 or 4 triggers an interactive Crossroads Crisis Dilemma.
 * Pure deterministic function so it is 100% unit-testable and never fires randomly on baseline E1/E2.
 */
export function resolveCrossroadsDilemma(args: {
  simulation: SimulationRun;
  epoch: EpochNumber;
  overrides: Record<string, GeneControlState>;
  resolvedEpochs: number[];
  chaosMirror: ChaosMirrorModel;
}): CrossroadsDilemma | null {
  const { simulation, epoch, overrides, resolvedEpochs, chaosMirror } = args;
  if (epoch !== 3 && epoch !== 4) return null;
  if (resolvedEpochs.includes(epoch)) return null;

  const snap = simulation.epochs.find((e) => e.epoch === epoch);
  if (!snap) return null;

  const hasCustomEdit = Object.entries(overrides).some(
    ([id, st]) =>
      (id !== 'superconductor' && id !== 'abs_weapon' && st.mode === 'knocked_out') ||
      st.mode === 'injected',
  );
  const maxDebt = Math.max(snap.debts.eco, snap.debts.ali, snap.debts.cog, snap.debts.vio);
  const divergence = chaosMirror.metrics.earthDivergence;
  const triggered =
    maxDebt >= 58 ||
    snap.oxidationEvents.length > 0 ||
    snap.enzymeEvents.length > 0 ||
    (hasCustomEdit && divergence >= 18 && epoch === 3);

  if (!triggered) return null;

  const isAbundanceTrap =
    overrides.superconductor?.mode === 'injected' ||
    snap.hormones.cor < 36 ||
    snap.enzymeEvents.some((e) => e.enzymeId === 'purification_purge');

  if (isAbundanceTrap) {
    return {
      id: `dilemma-abundance-e${epoch}`,
      epoch,
      title: `纪元 ${epoch} 十字路口 · 零压强温室警报`,
      dispatch:
        '超额丰裕正在瓦解社会互赖：自动化圣环让大部分劳动力失去不可替代性。面对结构失衡，你可以挥下自上而下的强控之锤，也可以尝试放下铁锤、让位于更慢的公地自组织。',
      witnessQuote: '“当我们手里只有一把铁锤，一切裂痕看起来都像该被敲平的钉子。”',
      options: [
        {
          id: 'purge',
          label: '颁布《纯化律法》',
          stanceTag: '锤子 · 神权收束',
          approachMode: 'hammer',
          visualPreviewHint: '裂岛浮空 · 白玉圣坛与磁浮电弧光幕',
          promise: '立刻平息混乱，以绝对纯洁标准锁死秩序与圣环运转',
          hiddenPrice: '道德清洗清除异见，认知带宽骤降 25%，城市冻结为排他神权体',
          intervention: { epoch, enzymeId: 'purification_purge' as EnzymeId },
        },
        {
          id: 'symbiotic_commons',
          label: '缔结《慢节律公地契约》',
          stanceTag: '去锤化 · 顺势共生',
          approachMode: 'non_hammer',
          visualPreviewHint: '运河水网 · 翠色活体水城与黄昏孔明流萤',
          promise: '放弃强行整肃，把丰裕盈余交回街坊公地与生态循环，让人们重建日常互赖',
          hiddenPrice: '没有速效奇迹：工业吞吐主动降速 10%，战略威慑下降 16%，面对外力更脆弱',
          intervention: { epoch, enzymeId: 'symbiotic_accord' as EnzymeId },
        },
        {
          id: 'usurp',
          label: '放任外域强权接管',
          stanceTag: '锤子 · 铁腕夺舍',
          approachMode: 'hammer',
          visualPreviewHint: '正交轨沟 · 黑金寄生尖塔与赤潮余烬',
          promise: '用铁血竞争瞬间唤醒扩张肾上腺素，强行击穿温室萎缩',
          hiddenPrice: '共情与平权崩塌，生态与暴力反噬暴涨，城市异化为嗜血捕食巢穴',
          intervention: { epoch, enzymeId: 'predator_usurper' as EnzymeId },
        },
      ],
    };
  }

  return {
    id: `dilemma-crisis-e${epoch}`,
    epoch,
    title: `纪元 ${epoch} 十字路口 · 文明代谢临界相变`,
    dispatch: `系统熵债已攀升至 ${Math.round(maxDebt)} 分，偏离 0 号地球 ${Math.round(divergence)}%。此刻你可以挥下铁腕重锤强行镇压危机，也可以放下锤子选择更慢的顺势共生，或掀开黑盒冒险启蒙——每条路都会立刻改写眼前的 3D 孤岛。`,
    witnessQuote: '“如果每次危机我们都只想用更重的锤子砸下去，那活下来的还是人，还是被砸扁的钉子？”',
    options: [
      {
        id: 'iron_order',
        label: '启动《铁血整合法案》',
        stanceTag: '锤子 · 铁血强控',
        approachMode: 'hammer',
        visualPreviewHint: '黑曜铁幕堡垒 · 同心棱堡高墙与绯红探照光幕',
        promise: '铁腕止血：瞬间压低暴力熵债 -35，用绝对纪律强行稳住火种',
        hiddenPrice: '锤子反噬：秩序皮质醇飙升，高墙封锁创造力，未来两纪元沉默民间自由基因',
        intervention: { epoch, enzymeId: 'iron_unifier' as EnzymeId },
      },
      {
        id: 'symbiotic_accord',
        label: '放下铁锤：缔结《在地共生契约》',
        stanceTag: '去锤化 · 顺势共生',
        approachMode: 'non_hammer',
        visualPreviewHint: '翠色运河水城 · 生态梯田水巷与孔明流萤',
        promise: '不靠强权镇压：改以协商降速与水网公地自愈，生态债 -22、异化债 -24',
        hiddenPrice: '诚实代价：工业吞吐放缓 10%、外部威慑下降 16%，必须承受慢增长与外部脆弱性',
        intervention: { epoch, enzymeId: 'symbiotic_accord' as EnzymeId },
      },
      {
        id: 'enlightenment_leap',
        label: '拆解黑盒：开放《公民议事广场》',
        stanceTag: '破壁 · 开放启蒙',
        approachMode: 'catalyst',
        visualPreviewHint: '山崖阶梯梯田 · 大理石议事柱廊与暖灯书院',
        promise: '公开技艺与配方，主导短板工艺瞬间跃升 +25，平权与探索欲抬升',
        hiddenPrice: '破壁阵痛：旧行会秩序瓦解，短期认知撕裂熵债飙升 +15',
        intervention: { epoch, enzymeId: 'enlightenment_breaker' as EnzymeId },
      },
    ],
  };
}

/**
 * Pure deterministic Before -> After consequence model computed immediately
 * when the player chooses a Crossroads decree, making the physical 3D metamorphosis
 * and honest structural trade-offs unmistakably visible.
 */
export function buildDecisionAftermath(args: {
  epoch: EpochNumber;
  option: CrossroadsOption;
  beforeRun: SimulationRun;
  afterRun: SimulationRun;
  beforeTopologyLabel: string;
  afterTopologyLabel: string;
  beforeArchLabel: string;
  afterArchLabel: string;
  phenomenonLabel: string | null;
}): DecisionAftermath {
  const {
    epoch,
    option,
    beforeRun,
    afterRun,
    beforeTopologyLabel,
    afterTopologyLabel,
    beforeArchLabel,
    afterArchLabel,
    phenomenonLabel,
  } = args;

  const bSnap = beforeRun.epochs[epoch - 1] ?? beforeRun.finalEpoch;
  const aSnap = afterRun.epochs[epoch - 1] ?? afterRun.finalEpoch;
  const enzymeId: EnzymeId = option.intervention.enzymeId ?? 'symbiotic_accord';

  const candidates: Array<{
    label: string;
    before: number;
    after: number;
    lowerIsBetter?: boolean;
  }> = [
    { label: '暴力熵债', before: bSnap.debts.vio, after: aSnap.debts.vio, lowerIsBetter: true },
    { label: '生态熵债', before: bSnap.debts.eco, after: aSnap.debts.eco, lowerIsBetter: true },
    { label: '异化熵债', before: bSnap.debts.ali, after: aSnap.debts.ali, lowerIsBetter: true },
    { label: '认知熵债', before: bSnap.debts.cog, after: aSnap.debts.cog, lowerIsBetter: true },
    { label: '秩序皮质醇', before: bSnap.hormones.cor, after: aSnap.hormones.cor },
    { label: '共情催产素', before: bSnap.hormones.oxy, after: aSnap.hormones.oxy },
    { label: '平权血清素', before: bSnap.hormones.ser, after: aSnap.hormones.ser },
    { label: '扩张肾上腺', before: bSnap.hormones.adr, after: aSnap.hormones.adr },
    { label: '战略威慑', before: bSnap.body.deterrence, after: aSnap.body.deterrence },
    { label: '工业吞吐', before: bSnap.body.metabolism, after: aSnap.body.metabolism },
    { label: '认知带宽', before: bSnap.body.cognition, after: aSnap.body.cognition },
  ];

  const metricDeltas: DecisionMetricDelta[] = candidates
    .map((c) => {
      const delta = Math.round(c.after - c.before);
      let tone: DecisionMetricDelta['tone'] = 'warning';
      if (c.lowerIsBetter) {
        tone = delta < 0 ? 'positive' : 'negative';
      } else if (c.label === '秩序皮质醇' || c.label === '扩张肾上腺') {
        tone = delta > 12 ? 'warning' : 'positive';
      } else {
        tone = delta >= 0 ? 'positive' : 'negative';
      }
      return {
        label: c.label,
        before: Math.round(c.before),
        after: Math.round(c.after),
        delta,
        tone,
      };
    })
    .filter((d) => Math.abs(d.delta) >= 2)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 4);

  const topologyChanged = beforeTopologyLabel !== afterTopologyLabel;
  const archChanged = beforeArchLabel !== afterArchLabel;

  const copyByEnzyme: Record<
    EnzymeId,
    { visibleShift: string; backfire: string; citizenReaction: string }
  > = {
    iron_unifier: {
      visibleShift: '孤岛瞬间升起黑曜石阶梯铁幕与棱堡哨塔，绯红探照光幕开始逐格扫描全城。',
      backfire: '锤子砸平了表面骚乱，却顺手把民间自由创新与独立发声一并封进了冰冷高墙。',
      citizenReaction: '“街道确实安静了，可连夜里敲打铜器的老匠人也被收走了工具——安静得让人发冷。”',
    },
    purification_purge: {
      visibleShift: '陆地裂解为悬空圣岛，雪白圣坛与黄金日轮高悬天际，磁浮电弧织成神权天网。',
      backfire: '以纯洁之名挥下的道德之锤清除了所有“杂音”，也切掉了文明四分之一的独立思考能力。',
      citizenReaction: '“所有人都穿着同样雪白的长袍微笑，但没人再敢问天穹光环背后是什么原理。”',
    },
    predator_usurper: {
      visibleShift: '整座岛屿被切割为冰冷正交轨沟，黑金六棱寄生尖塔刺破天际，赤潮余烬漫天飘落。',
      backfire: '为了击穿停滞而引入的强权之锤反噬了宿主本身，城市彻底沦为消耗人命的扩张机器。',
      citizenReaction: '“烟囱和战舰都在嘶吼着扩张，可港口外那片曾经能捕鱼的蓝海，今晚变成了暗红色。”',
    },
    enlightenment_breaker: {
      visibleShift: '高墙被拆平为山崖阶梯梯田与开放大理石柱廊，灯火书院与辩论广场取代了封闭行会。',
      backfire: '打破黑盒释放了巨大工艺潜能，但旧共识一夜崩塌，广场上争吵与认知撕裂同样剧烈。',
      citizenReaction: '“争论声吵得整条街睡不着觉，但这是三百年来第一次，学徒能当众质疑长老的图纸。”',
    },
    symbiotic_accord: {
      visibleShift: '铁壁与焦土让位于纵横交错的翠色运河与梯田水巷，黄昏孔明灯与流萤缓缓升起。',
      backfire: '放下锤子没有换来瞬间强大的帝国：产值放缓、防线变薄，你必须接受“慢而脆弱但有温度”的真实代价。',
      citizenReaction: '“工期慢了一半，城防也不再铜墙铁壁——但运河水清了，今晚孩子们重新敢在桥头放纸灯了。”',
    },
  };

  const narrative = copyByEnzyme[enzymeId];

  return {
    epoch,
    optionId: option.id,
    optionLabel: option.label,
    stanceTag: option.stanceTag,
    approachMode: option.approachMode,
    enzymeId,
    beforeTopologyLabel,
    afterTopologyLabel,
    topologyChanged,
    beforeArchLabel,
    afterArchLabel,
    archChanged,
    phenomenonLabel,
    metricDeltas,
    visibleShiftSummary: narrative.visibleShift,
    unintendedBackfire: narrative.backfire,
    citizenReaction: narrative.citizenReaction,
  };
}
