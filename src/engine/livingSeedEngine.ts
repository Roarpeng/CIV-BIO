import type { EpochNumber, GeneControlState } from './types';
import type { WorldSurfaceMemory } from './mirrorWebEngine';

export type HistoryAxisId = 'info' | 'energy' | 'life' | 'compute' | 'governance';

export type ParadigmTrackId =
  | 'earth0_baseline'
  | 'oral_crystal'
  | 'pneumatic_grid'
  | 'phage_symbiosis'
  | 'photonic_compute'
  | 'chemical_wetware'
  | 'verifiable_commons';

export interface ParadigmPhysicsMod {
  nutritionRate: number;
  decayRate: number;
  fossilizeThreshold: number;
  contagionBonus: number;
  mutationChanceBonus: number;
  immuneToPerformative: boolean;
}

export interface ParadigmMutationProfile {
  mutantDTitle: string;
  mutantDAxisLabel: string;
  mutantDDetail: string;
  backlashATitle: string;
  backlashADetail: string;
  backlashReviveGeneId: string | null;
  backlashMirrorQuestion: string;
}

export interface ParadigmTrackMeta {
  id: ParadigmTrackId;
  axis: HistoryAxisId;
  axisLabel: string;
  name: string;
  shortName: string;
  eraTag: string;
  accentHex: string;
  bypassedGeneId: string | null;
  bypassedGeneName: string;
  physicsPrinciple: string;
  realScienceFact: string;
  advantage: string;
  fatalFlaw: string;
  historicalQuestion: string;
  recommendedOverrides: Record<string, GeneControlState>;
  physicsMod: ParadigmPhysicsMod;
  physicsBadge: string;
  mutationProfile: ParadigmMutationProfile;
}

export const HISTORY_AXIS_META: Record<HistoryAxisId, { label: string; era: string }> = {
  info: { label: '信息与知识轴', era: 'E1–E2' },
  energy: { label: '动力与能源轴', era: 'E2–E3' },
  life: { label: '生命与医药轴', era: 'E3' },
  compute: { label: '计算与认知轴', era: 'E4' },
  governance: { label: '治理与秩序轴', era: 'E5' },
};

export const PARADIGM_TRACKS: Record<ParadigmTrackId, ParadigmTrackMeta> = {
  earth0_baseline: {
    id: 'earth0_baseline',
    axis: 'compute',
    axisLabel: '0号地球基准轴',
    name: '0号地球默认史（单轨基准）',
    shortName: '0号基准',
    eraTag: '对照镜 · 未改写',
    accentHex: '#D9B166',
    bypassedGeneId: null,
    bypassedGeneName: '无（保留主流发明链）',
    physicsPrinciple: '造纸→化石燃料→抗生素→硅基晶体管→集中算法，以商业与权力最快闭环锁定主轨。',
    realScienceFact:
      '现实地球并非每一步都选了物理最优解，而是在特定历史窗口里最先跑通了规模化成本闭环，并借路径锁定排挤了其他分支。',
    advantage: '标准化成熟、指数级扩张速度快、可作为一切平行世界的对照镜。',
    fatalFlaw: '热耗散墙、单点供应链寡头、高压暗债复利与路径依赖失明。',
    historicalQuestion: '我们今天坚信的“必然进步”，有多少只是幸存者偏差与历史锁死？',
    recommendedOverrides: {},
    physicsMod: {
      nutritionRate: 1,
      decayRate: 1,
      fossilizeThreshold: 3,
      contagionBonus: 0,
      mutationChanceBonus: 0,
      immuneToPerformative: false,
    },
    physicsBadge: '基准物理 · 3回合化石',
    mutationProfile: {
      mutantDTitle: '黑盒效率奇美拉',
      mutantDAxisLabel: '治理与秩序轴',
      mutantDDetail: '主轨效率膨胀到极致，自发突变出无人敢关停的黑盒自动调度群。',
      backlashATitle: '强制回退手工账本',
      backlashADetail: '当黑盒彻底失控时，人类反过来被迫重建最古老的纸面签字信任。',
      backlashReviveGeneId: 'paper',
      backlashMirrorQuestion: '跑得最快的那条路，最后是不是总要回头找最笨的刹车？',
    },
  },
  oral_crystal: {
    id: 'oral_crystal',
    axis: 'info',
    axisLabel: '信息与知识轴',
    name: '声纹结绳与记忆晶体',
    shortName: '结绳晶储',
    eraTag: 'E1–E2 · 绕开造纸术',
    accentHex: '#A78BFA',
    bypassedGeneId: 'paper',
    bypassedGeneName: '造纸术',
    physicsPrinciple: '以打结拓扑与晶体蚀刻保存不可篡改的契约与声纹记录，拒绝廉价易朽平面纸张。',
    realScienceFact:
      '南美印加帝国在没有文字与纸张的情况下，凭「奇普结绳（Quipu）」精准管理数百万人口的税赋与粮仓；现代五维石英玻璃存储已能保存数据十亿年。',
    advantage: '难被随意涂改或焚毁，腐败与信息篡改速度降至 ×0.7。',
    fatalFlaw: '载体门槛高、口传断层快，被忽视的种子仅 2 回合就会永久化石化。',
    historicalQuestion: '如果信息从未变得廉价易造，历史会更难伪造，还是更容易彻底失传？',
    recommendedOverrides: {
      paper: { mode: 'knocked_out' },
      memory_crystal: { mode: 'injected', epoch: 1, distribution: 'uniform' },
      crystal: { mode: 'default', distribution: 'uniform' },
    },
    physicsMod: {
      nutritionRate: 0.95,
      decayRate: 0.7,
      fossilizeThreshold: 2,
      contagionBonus: 0,
      mutationChanceBonus: 0.08,
      immuneToPerformative: false,
    },
    physicsBadge: '腐败×0.7 · 2回合易化石',
    mutationProfile: {
      mutantDTitle: '集体声纹共振仪',
      mutantDAxisLabel: '治理与心理轴',
      mutantDDetail: '为了克服口传失真，晶体结绳突然跨轴突变出同步全城情绪的声纹共振仪。',
      backlashATitle: '晶膜复写薄片',
      backlashADetail: '基层贸易急需廉价收据，共振仪被压制成可撕下的晶膜薄片——纸张换皮杀回！',
      backlashReviveGeneId: 'paper',
      backlashMirrorQuestion: '你想消灭纸上造假，最后却在石头里长出了更难撕毁的纸。',
    },
  },
  pneumatic_grid: {
    id: 'pneumatic_grid',
    axis: 'energy',
    axisLabel: '动力与能源轴',
    name: '全城气动管网与射流机械',
    shortName: '气动管网',
    eraTag: 'E2–E3 · 绕开化石燃料',
    accentHex: '#F59E0B',
    bypassedGeneId: 'fossil',
    bypassedGeneName: '化石能源',
    physicsPrinciple: '压缩空气管网、钟表发条储能与射流附壁效应（Coandă Effect）构成透明机械逻辑。',
    realScienceFact:
      '19 世纪巴黎曾运行覆盖全城的「压缩空气动力网」为钟表、升降机与印刷机供能；1960 年代军用射流计算机（Fluidics）可在核辐射与电磁脉冲下零故障运行。',
    advantage: '物理结构透明、抗电磁脉冲，生态与高压腐败 ×0.55，免疫伪善暗算。',
    fatalFlaw: '流体传输有声速与压降上限，噪音轰鸣，种子自然成长速度仅 ×0.75。',
    historicalQuestion: '人人都能听见气流、拆开修理的透明工业，会不会比黑盒化石巨兽更难腐败？',
    recommendedOverrides: {
      fossil: { mode: 'knocked_out' },
      clockwork: { mode: 'injected', epoch: 1, distribution: 'uniform' },
      steam: { mode: 'injected', epoch: 1, distribution: 'uniform' },
      ceramic: { mode: 'default', distribution: 'uniform' },
    },
    physicsMod: {
      nutritionRate: 0.75,
      decayRate: 0.55,
      fossilizeThreshold: 3,
      contagionBonus: -4,
      mutationChanceBonus: 0.06,
      immuneToPerformative: true,
    },
    physicsBadge: '腐败×0.55 · 成长×0.75 · 免疫伪善',
    mutationProfile: {
      mutantDTitle: '超压地热裂解腔',
      mutantDAxisLabel: '高压化工轴',
      mutantDDetail: '全城高压气网为追求更大功率持续升压，意外在地下管道发生热化学裂解突变！',
      backlashATitle: '人工合成烃燃料',
      backlashADetail: '绕过了挖煤钻井，却反手合成出了液态人工石油——化石熵债准时换皮归来！',
      backlashReviveGeneId: 'fossil',
      backlashMirrorQuestion: '封死了矿井，热力学依然会在最想省事的管道里偷偷找回煤炭。',
    },
  },
  phage_symbiosis: {
    id: 'phage_symbiosis',
    axis: 'life',
    axisLabel: '生命与医药轴',
    name: '噬菌体微生态与活体树脂',
    shortName: '噬菌体共生',
    eraTag: 'E3 · 绕开化学抗生素',
    accentHex: '#34D399',
    bypassedGeneId: 'antibiotics',
    bypassedGeneName: '化学抗生素',
    physicsPrinciple: '以靶向噬菌体与自愈生物树脂进行动态生态平衡，取代无差别广谱化学消杀。',
    realScienceFact:
      '早在 1917 年（早于青霉素 11 年）人类就发现了精准捕杀特定细菌的噬菌体疗法；因活体病毒难申请垄断专利且需定制，在商业竞赛中被广谱化学抗生素挤出主流。',
    advantage: '靶向不伤益生菌，真友善与共生滋养速度高达 ×1.35，具备自愈弹性。',
    fatalFlaw: '活体生态会共同进化，一旦腐败爆发，跨节点传染伤害暴涨 +35%。',
    historicalQuestion: '化学抗生素胜出，真是因为它最安全，还是因为它最容易装进瓶子收专利费？',
    recommendedOverrides: {
      antibiotics: { mode: 'knocked_out' },
      bio_resin: { mode: 'injected', epoch: 2, distribution: 'uniform' },
      biocompute: { mode: 'injected', epoch: 3, distribution: 'uniform' },
    },
    physicsMod: {
      nutritionRate: 1.35,
      decayRate: 0.9,
      fossilizeThreshold: 3,
      contagionBonus: 10,
      mutationChanceBonus: 0.12,
      immuneToPerformative: false,
    },
    physicsBadge: '滋养×1.35 · 传染伤害+35%',
    mutationProfile: {
      mutantDTitle: '军备级毒素分泌菌',
      mutantDAxisLabel: '防御威慑轴',
      mutantDDetail: '噬菌体与宿主菌疯狂军备竞赛，在某次高应激发酵中突变出无差别杀伤毒素！',
      backlashATitle: '活体广谱绝杀素',
      backlashADetail: '你拒绝建化工厂造青霉素，结果自然界自己演化出了比广谱抗生素更霸道的杀手。',
      backlashReviveGeneId: 'antibiotics',
      backlashMirrorQuestion: '温和一旦失去边界，微生物自己都会学会写下铁腕灭绝令。',
    },
  },
  photonic_compute: {
    id: 'photonic_compute',
    axis: 'compute',
    axisLabel: '计算与认知轴',
    name: '光子干涉芯片（光计算）',
    shortName: '光芯片',
    eraTag: 'E4 · 绕开硅基晶体管',
    accentHex: '#5EEAD4',
    bypassedGeneId: 'silicon',
    bypassedGeneName: '硅基芯片',
    physicsPrinciple: '玻璃与晶体波导传输光子，借马赫-曾德尔干涉与波长复用实现光速并行矩阵运算。',
    realScienceFact:
      '光计算研究早在 20 世纪 60 年代即与电子计算机并行；光互连几乎无焦耳热，真正卡住它的是早期缺少廉价的片上非线性光开关与光存储器件。',
    advantage: '近零电阻发热、光速低延迟，滋养传播速度 ×1.35。',
    fatalFlaw: '光子难以停下存储，被忽视的种子仅 2 回合即永久化石化（隐喻高速遗忘）。',
    historicalQuestion: '如果光学棱镜早于硅提纯被工业化，人类是不是会在光水晶宫殿里写出第一行代码？',
    recommendedOverrides: {
      silicon: { mode: 'knocked_out' },
      crystal: { mode: 'injected', epoch: 1, distribution: 'uniform' },
      glass: { mode: 'default', distribution: 'uniform' },
      bio_luminescence: { mode: 'injected', epoch: 2, distribution: 'uniform' },
    },
    physicsMod: {
      nutritionRate: 1.35,
      decayRate: 0.95,
      fossilizeThreshold: 2,
      contagionBonus: 2,
      mutationChanceBonus: 0.1,
      immuneToPerformative: false,
    },
    physicsBadge: '滋养×1.35 · 2回合易化石',
    mutationProfile: {
      mutantDTitle: '光子黑箱棱镜阵',
      mutantDAxisLabel: '光学控制轴',
      mutantDDetail: '光路叠加复杂度跃迁出人类肉眼无法追踪的干涉迷宫，自发变成光速黑箱！',
      backlashATitle: '固相硅光锚点芯片',
      backlashADetail: '为了留住转瞬即逝的光脉冲，文明被迫在光路里重新掺杂硅晶体锁死记忆！',
      backlashReviveGeneId: 'silicon',
      backlashMirrorQuestion: '连光速也逃不过一个宿命：想要记住过去，就得重新凝结成沉重的硅。',
    },
  },
  chemical_wetware: {
    id: 'chemical_wetware',
    axis: 'compute',
    axisLabel: '计算与认知轴',
    name: '化学湿件与分子芯片',
    shortName: '化学芯片',
    eraTag: 'E4 · 绕开硅基晶体管',
    accentHex: '#2DD4BF',
    bypassedGeneId: 'silicon',
    bypassedGeneName: '硅基芯片',
    physicsPrinciple: '酶促反应网络、DNA 链置换与 Belousov-Zhabotinsky 化学波在室温下并行求解。',
    realScienceFact:
      '图灵 1952 年提出形态发生反应-扩散方程；1994 年 Adleman 用试管 DNA 成功解出七城市哈密顿路径问题，证明约 20W 级生物并行算力真实可行。',
    advantage: '能耗逼近热力学极限、自修复极强，随机突变率额外 +18%。',
    fatalFlaw: '批间不稳定，一旦算法腐败失控，传染伤害额外 +16（化作真实生物瘟疫）。',
    historicalQuestion: '一瓦特能量能跑完的化学算力，为什么输给了千瓦级轰鸣的电子机房？',
    recommendedOverrides: {
      silicon: { mode: 'knocked_out' },
      biocompute: { mode: 'injected', epoch: 2, distribution: 'uniform' },
      bio_resin: { mode: 'injected', epoch: 2, distribution: 'uniform' },
    },
    physicsMod: {
      nutritionRate: 1.12,
      decayRate: 1.05,
      fossilizeThreshold: 3,
      contagionBonus: 16,
      mutationChanceBonus: 0.18,
      immuneToPerformative: false,
    },
    physicsBadge: '突变率+18% · 高传染风险',
    mutationProfile: {
      mutantDTitle: '生物矿化晶格神经',
      mutantDAxisLabel: '材料与算力轴',
      mutantDDetail: '湿件培养液在高负荷下自发沉积二氧化硅外壳，突变出半活体晶格神经！',
      backlashATitle: '活体硅晶芯片 A\'',
      backlashADetail: '绕开硅片整整三百年，化学芯片自己矿化长回了硅基算力——寡头与热墙再度降临！',
      backlashReviveGeneId: 'silicon',
      backlashMirrorQuestion: '你费尽心机绕开了硅，结果生命自己长出了一块会呼吸的硅芯片。',
    },
  },
  verifiable_commons: {
    id: 'verifiable_commons',
    axis: 'governance',
    axisLabel: '治理与秩序轴',
    name: '开源公地与可验证共治',
    shortName: '开源公地',
    eraTag: 'E5 · 绕开黑盒算法',
    accentHex: '#60A5FA',
    bypassedGeneId: 'internet',
    bypassedGeneName: '集中式黑盒网络',
    physicsPrinciple: '规则公开审计、分布式节点自治与透明账本，拒绝黑盒平台与零容错中心调度。',
    realScienceFact:
      '诺贝尔经济学奖得主埃莉诺·奥斯特罗姆证明，在“公地悲剧”与“全能利维坦”之外，存在真实有效的八项社区自主治理原则。',
    advantage: '完全免疫“伪友善丝绒绞索”与黑盒暗算，腐败速度 ×0.65。',
    fatalFlaw: '共识达成慢、协调成本高，每次大决策滋养速度为 ×0.85。',
    historicalQuestion: '宁愿慢一点、吵一点但人人可查，还是交给丝滑的黑盒管家替所有人决定？',
    recommendedOverrides: {
      internet: { mode: 'knocked_out' },
      radio_telegraph: { mode: 'default', distribution: 'uniform' },
      writing: { mode: 'default', distribution: 'uniform' },
    },
    physicsMod: {
      nutritionRate: 0.85,
      decayRate: 0.65,
      fossilizeThreshold: 3,
      contagionBonus: -5,
      mutationChanceBonus: 0.08,
      immuneToPerformative: true,
    },
    physicsBadge: '免疫伪善 · 腐败×0.65 · 成长×0.85',
    mutationProfile: {
      mutantDTitle: '情绪共识仲裁群',
      mutantDAxisLabel: '心理与政治轴',
      mutantDDetail: '无休止投票带来的倦怠催生出非正式意见领袖小圈子，形成情绪仲裁黑箱。',
      backlashATitle: '隐形算法祭司团',
      backlashADetail: '显性中心平台被拆除了，但人们因嫌麻烦把投票权委托出去，新黑盒准时复活！',
      backlashReviveGeneId: 'internet',
      backlashMirrorQuestion: '删掉中心服务器很容易，难的是删掉人类想把责任甩给别人的偷懒本能。',
    },
  },
};

export const PARADIGM_TRACK_LIST: ParadigmTrackMeta[] = [
  PARADIGM_TRACKS.earth0_baseline,
  PARADIGM_TRACKS.oral_crystal,
  PARADIGM_TRACKS.pneumatic_grid,
  PARADIGM_TRACKS.phage_symbiosis,
  PARADIGM_TRACKS.photonic_compute,
  PARADIGM_TRACKS.chemical_wetware,
  PARADIGM_TRACKS.verifiable_commons,
];

/** 动态敲除任意历史大发明时，生成的「缺 A → 养 B → ⚡突变 D → ↩反扑 A'」反叛种子蓝图 */
export const DYNAMIC_INVENTION_MUTATIONS: Record<
  string,
  {
    pathB: string;
    historicalEcho: string;
    mutantDTitle: string;
    mutantDAxisLabel: string;
    mutantDDetail: string;
    backlashATitle: string;
    backlashADetail: string;
  }
> = {
  paper: {
    pathB: '声纹结绳与陶板铭刻',
    historicalEcho: '印加帝国无纸张却靠结绳完成跨安第斯山脉的帝国统筹。',
    mutantDTitle: '广场声纹共振碑',
    mutantDAxisLabel: '治理与情绪轴',
    mutantDDetail: '为替代纸面抄录，人们造出全城广播共振碑，反而让集体狂热同步加速。',
    backlashATitle: '晶膜复写薄片',
    backlashADetail: '日常契约的刚需最终逼出了可撕可抄的替代纸张，信息审查也随之复活。',
  },
  fossil: {
    pathB: '风帆水轮与压缩空气网',
    historicalEcho: '19 世纪巴黎全城压缩空气网证明化石燃料并非唯一早期工业动力源。',
    mutantDTitle: '超压热化学蓄能罐',
    mutantDAxisLabel: '高压化工轴',
    mutantDDetail: '储能密度压力下，高压水汽与生物质裂解出高能液体。',
    backlashATitle: '人工合成烃燃料',
    backlashADetail: '不挖地下煤，文明自己合成出石油替代物，碳熵债换皮回归。',
  },
  antibiotics: {
    pathB: '噬菌体微生态调衡',
    historicalEcho: '1917 年噬菌体疗法早于青霉素诞生，却因专利难题一度被主流雪藏。',
    mutantDTitle: '军备级毒素分泌菌',
    mutantDAxisLabel: '防御威慑轴',
    mutantDDetail: '菌群军备竞赛突变出无差别化学杀伤武器。',
    backlashATitle: '活体广谱绝杀素',
    backlashADetail: '拒绝化学抗生素，微生物自己长出了更霸道的绝杀机制。',
  },
  silicon: {
    pathB: '光学棱镜与湿件分子算力',
    historicalEcho: '光计算与 DNA 计算早在 20 世纪就证明算力绝非硅半导体专属。',
    mutantDTitle: '生物矿化晶格神经',
    mutantDAxisLabel: '材料与认知轴',
    mutantDDetail: '高代谢培养液自发沉积二氧化硅晶格，诞生半有机算力芯片。',
    backlashATitle: '活体硅晶神经 A\'',
    backlashADetail: '绕开硅片数百年，生命自己矿化找回了硅基逻辑与热耗散墙。',
  },
  gunpowder: {
    pathB: '冷兵器发条弩阵与声波威慑',
    historicalEcho: '历史上的禁火器尝试往往迫使工匠把全部聪明才智转向更致命的机械与化学投射。',
    mutantDTitle: '高压腐蚀喷雾罐',
    mutantDAxisLabel: '化工与威慑轴',
    mutantDDetail: '没有硝磺火药，工匠在压力容器里突变出更难防护的酸雾喷射器。',
    backlashATitle: '硝基无声爆燃剂',
    backlashADetail: '暴力威慑的需求从未消失，只是绕道化工实验室重新找到了爆炸。',
  },
  wheel: {
    pathB: '滑轨浮力运河与雪橇链网',
    historicalEcho: '玛雅与印加文明在无大规模轮式货车条件下仍建造起宏大道路与梯田帝国。',
    mutantDTitle: '气压悬浮导轨',
    mutantDAxisLabel: '流体与空间轴',
    mutantDDetail: '摩擦焦虑逼出早期气垫与滚珠轴承替代方案。',
    backlashATitle: '环状滚珠圆轮 A\'',
    backlashADetail: '省力刚需让人们在导轨末端悄悄重新发明了圆轮。',
  },
  glass: {
    pathB: '抛光黑曜石与透明树脂',
    historicalEcho: '没有玻璃窗与透镜的时代，观测真相本身就是贵族垄断的特权。',
    mutantDTitle: '生物荧光折射膜',
    mutantDAxisLabel: '生命与光学轴',
    mutantDDetail: '发酵膜突变出可变焦的生物晶状体，模糊了光学与生命界线。',
    backlashATitle: '石英熔融透镜',
    backlashADetail: '天文与显微渴求最终逼出了玻璃的高温孪生体。',
  },
  rubber: {
    pathB: '金属弹簧与软木油囊缓冲',
    historicalEcho: '没有弹性密封垫圈的工业机器，刚性震动会直接撕裂工人神经与管道。',
    mutantDTitle: '记忆合金液压枕',
    mutantDAxisLabel: '冶金与控制轴',
    mutantDDetail: '无橡胶文明被迫把精密液压做到极致，成本高出十倍。',
    backlashATitle: '合成弹性聚酯膜',
    backlashADetail: '被抽走的减震需求在化工反应器里以人工弹性体姿态杀回。',
  },
  internet: {
    pathB: '开源社区广播与纸媒信鸽网',
    historicalEcho: '无中心平台的时代并非没有谣言，只是传播摩擦更大、局部共识更顽固。',
    mutantDTitle: '高频情绪传声链',
    mutantDAxisLabel: '心理与政治轴',
    mutantDDetail: '人际转述叠加情绪放大，长出比算法更狂热的线下回音室。',
    backlashATitle: '隐形总编中枢网',
    backlashADetail: '拔掉网线后，人类仍因为懒得查证而重新选出了新的信息总闸门。',
  },
  steel: {
    pathB: '烧结白陶与叠层竹木结构',
    historicalEcho: '木石与陶器文明同样创造了奇迹，却在抗剪强度与跨度极限前屡次折戟。',
    mutantDTitle: '超密碳化骨瓷梁',
    mutantDAxisLabel: '材料与建筑轴',
    mutantDDetail: '脆性恐惧逼出了极限复合陶骨梁，易碎却轻得惊人。',
    backlashATitle: '微量铁晶合金',
    backlashADetail: '跨海桥梁的野心最终让人类在炼陶炉渣里重新认出了铁的韧性。',
  },
  compass: {
    pathB: '星象水时钟与季风口诀',
    historicalEcho: '波利尼西亚航海家凭浪纹与星图横渡太平洋数千年，无需一枚磁针。',
    mutantDTitle: '听觉回声测向仪',
    mutantDAxisLabel: '声学与感知轴',
    mutantDDetail: '浓雾内陆迫使工匠发明利用风啸共振判方向的声学罗盘。',
    backlashATitle: '地磁感应微针',
    backlashADetail: '为了在阴天远航，人们在矿石静电实验中重新撞见了磁极。',
  },
};

export interface ProfessionPreset {
  id: string;
  label: string;
  blindspotHint: string;
  perspective: string;
  seedBias: SeedNutrientKind;
}

export const PROFESSION_PRESETS: ProfessionPreset[] = [
  {
    id: 'engineer',
    label: '程序员 / 算法工程师',
    blindspotHint: '把复杂的人类痛觉抽象成可优化的 KPI 与吞吐量',
    perspective: '你习惯先看系统瓶颈，却容易忽略自己正在把活人压成一行可回收的资源配置。',
    seedBias: 'stress',
  },
  {
    id: 'product',
    label: '产品经理 / 创业者',
    blindspotHint: '先追求增长与留存飞轮，再把长期熵债打包给下一代用户',
    perspective: '你深谙用即时反馈制造爽感，但延迟二十年的回旋镖最爱击中增长指标的缔造者。',
    seedBias: 'hypocrisy',
  },
  {
    id: 'doctor',
    label: '医生 / 生命科学家',
    blindspotHint: '在拯救单个生命与调控群体免疫之间反复撕裂',
    perspective: '你比常人更敬畏肉身脆弱，也更清楚“以治愈为名的强制干预”离温柔控制只有一步。',
    seedBias: 'empathy',
  },
  {
    id: 'teacher',
    label: '教师 / 学者',
    blindspotHint: '相信知识普及就能消除愚昧，却低估垄断分发渠道的冷酷',
    perspective: '你愿把火种分给所有人，可一旦历史需要速度，启蒙总被效率派嫌弃太慢。',
    seedBias: 'growth',
  },
  {
    id: 'maker',
    label: '硬件 / 制造工程师',
    blindspotHint: '坚信物理公差决定一切，对“看不见的情绪腐败”反应迟钝',
    perspective: '你能用双手摸出材料的疲劳裂纹，却未必能在制度崩塌前听见第一声脆响。',
    seedBias: 'paradigm',
  },
  {
    id: 'explorer',
    label: '学生 / 自由探索者',
    blindspotHint: '讨厌既有规则，容易在推翻旧权威时无意种下更狂热的空窗',
    perspective: '你带着未被驯化的好奇入局，但每一场“纯洁重启”都得回答：谁来清扫上一代废墟？',
    seedBias: 'growth',
  },
];

export const CORE_VALUE_OPTIONS = [
  '效率优先',
  '公平正义',
  '绝对自由',
  '安全稳健',
  '探索未知',
  '温和共情',
] as const;

export type CoreValueOption = (typeof CORE_VALUE_OPTIONS)[number];

export interface PlayerProfileInput {
  name: string;
  profession: string;
  coreValue: string;
  motto: string;
  paradigm: ParadigmTrackId;
}

export interface ParticipantPersona {
  id: string;
  name: string;
  surname: string;
  profession: string;
  coreValue: string;
  motto: string;
  paradigm: ParadigmTrackId;
  openingPerspective: string;
  blindspotTitle: string;
  blindspotExpose: string;
  voiceTone: string;
  aiSynthesized: boolean;
}

export type SeedStage =
  | 'dormant'
  | 'sprouting'
  | 'mutated'
  | 'bloomed'
  | 'fossilized'
  | 'rotting';

export type SeedNutrientKind =
  | 'growth'
  | 'hypocrisy'
  | 'stress'
  | 'empathy'
  | 'neglect'
  | 'paradigm';

export interface SeedDejaVuTrap {
  prompt: string;
  repeatMistakeLabel: string;
  repeatMistakeReveal: string;
  breakCycleLabel: string;
  breakCycleReveal: string;
}

export interface SeedLineageChain {
  missingA?: string;
  pathB: string;
  mutantD?: string;
  backlashA?: string;
  backlashGeneId?: string;
}

export interface LivingEventSeed {
  id: string;
  title: string;
  plantedEpoch: EpochNumber;
  originChoice: string;
  historicalEcho: string;
  futureFruitTitle: string;
  futureFruitDetail: string;
  dejaVuTrap: SeedDejaVuTrap;
  stage: SeedStage;
  /** 0..100 滋养度 */
  nutrition: number;
  /** 0..100 腐败度 */
  decay: number;
  /** 0..100 随机突变熵值，蓄满或骰中概率触发跨轴突变 D */
  mutationCharge: number;
  /** 连续未被滋养的回合数 */
  neglectTicks: number;
  generationAge: number;
  neighborIds: string[];
  infectedFromId?: string;
  parentSeedId?: string;
  isMutantOffspring?: boolean;
  backlashTriggered?: boolean;
  quarantined?: boolean;
  wasDamaged?: boolean;
  nutrientBias: Exclude<SeedNutrientKind, 'neglect'>;
  detonated?: boolean;
  lastEventNote?: string;
  lineageChain?: SeedLineageChain;
  worldPos: { x: number; y: number; z: number };
}

export interface SeedBacklashEvent {
  mutantSeedId: string;
  mutantTitle: string;
  revivedGeneId: string | null;
  revivedTitle: string;
  detail: string;
  mirrorQuestion: string;
}

export interface LineageGeneration {
  epoch: EpochNumber;
  genLabel: string;
  memberName: string;
  roleTitle: string;
  fateSummary: string;
  inheritedScarOrGift: string;
}

export interface SeedEvolutionOptions {
  paradigmId?: ParadigmTrackId;
  worldlineSeed?: number;
  hormoneVolatility?: number;
  /** 测试用：显式覆写突变概率判定（0..1） */
  forceMutationRoll?: number;
}

export interface SeedEvolutionResult {
  seeds: LivingEventSeed[];
  newlySprouted: LivingEventSeed[];
  newlyMutated: LivingEventSeed[];
  spawnedMutants: LivingEventSeed[];
  newlyBloomed: LivingEventSeed[];
  newlyFossilized: LivingEventSeed[];
  newlyRotted: LivingEventSeed[];
  contagionPairs: Array<{ fromTitle: string; toTitle: string; toId: string }>;
  backlashEvents: SeedBacklashEvent[];
}

function clamp100(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function deterministicWorldPos(index: number, epoch: EpochNumber): { x: number; y: number; z: number } {
  const angle = ((index * 137.5 + epoch * 47) % 360) * (Math.PI / 180);
  const radius = 3.0 + (index % 4) * 2.1;
  return {
    x: Math.round(Math.cos(angle) * radius * 10) / 10,
    y: 1.45,
    z: Math.round(Math.sin(angle) * radius * 10) / 10,
  };
}

function pseudoRandom01(seed: number, step: number): number {
  const x = Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function extractSurname(rawName: string): string {
  const clean = rawName.trim().replace(/\s+/g, '');
  if (!clean) return '镜';
  if (/^[a-zA-Z]/.test(clean)) return clean.slice(0, 6);
  return clean.slice(0, 1);
}

export function synthesizeParticipantPersona(
  input: PlayerProfileInput,
): ParticipantPersona {
  const name = input.name.trim().slice(0, 18) || '无名观测者';
  const profession = input.profession.trim().slice(0, 24) || '自由探索者';
  const coreValue = input.coreValue.trim().slice(0, 16) || '探索未知';
  const motto = input.motto.trim().slice(0, 60) || '先看看世界会怎样回应我的一个微小选择。';
  const paradigm = input.paradigm;
  const pMeta = PARADIGM_TRACKS[paradigm];
  const matchedPreset = PROFESSION_PRESETS.find(
    (p) => profession.includes(p.label.split(' / ')[0]) || p.label.includes(profession),
  );

  const blindspotMap: Record<string, { title: string; expose: string; tone: string }> = {
    效率优先: {
      title: '指标盲视症',
      expose: '你总以为今天省下的摩擦成本消失了，其实它只是被折算成 N 年后基层肉身的隐形利息。',
      tone: '冷峻精算型',
    },
    公平正义: {
      title: '纯化洁癖症',
      expose: '当“绝对公平”没有敬畏刹车时，最先挥向异见者的往往正是曾经喊着救人的双手。',
      tone: '道德审判型',
    },
    绝对自由: {
      title: '真空失守症',
      expose: '你亲手拆除了所有栅栏，却忘了捕食者从不需要邀请函就能接管一片毫无防卫的广场。',
      tone: '反叛解构型',
    },
    安全稳健: {
      title: '化石保守症',
      expose: '你用一层又一层防护锁住了风险，也顺手把下一次破壁的种子永久封成了琥珀标本。',
      tone: '防御保守型',
    },
    探索未知: {
      title: '试验傲慢症',
      expose: '只要能看到新的现象，你就愿意先按下按钮再写免责声明——哪怕代价由第五代人买单。',
      tone: '狂热实验型',
    },
    温和共情: {
      title: '丝绒窒息症',
      expose: '最难挣脱的牢笼从不是铁链，而是带着笑意递过来、却从不询问你是否同意的温柔。',
      tone: '温和劝导型',
    },
  };

  const bs = blindspotMap[coreValue] ?? blindspotMap['探索未知'];
  const openingPerspective = matchedPreset
    ? `作为「${profession}」，${matchedPreset.perspective}你切入了「${pMeta.axisLabel} · ${pMeta.shortName}」。`
    : `你以「${profession}」的眼睛降临，信奉「${coreValue}」，并将文明押注在「${pMeta.shortName}」。`;

  return {
    id: `persona_${Date.now().toString(36)}`,
    name,
    surname: extractSurname(name),
    profession,
    coreValue,
    motto,
    paradigm,
    openingPerspective,
    blindspotTitle: bs.title,
    blindspotExpose: `${bs.expose}${matchedPreset ? `（职业暗礁：${matchedPreset.blindspotHint}）` : ''}`,
    voiceTone: bs.tone,
    aiSynthesized: false,
  };
}

export function createInitialSeedEcosystem(
  persona: ParticipantPersona | null,
  paradigmId: ParadigmTrackId = persona?.paradigm ?? 'earth0_baseline',
): LivingEventSeed[] {
  const pMeta = PARADIGM_TRACKS[paradigmId];
  const actor = persona?.name ?? '无名观测者';
  const actorValue = persona?.coreValue ?? '效率优先';

  return [
    {
      id: 'seed_paradigm_bet',
      title: `${pMeta.shortName}异轨之种`,
      plantedEpoch: 1,
      originChoice: pMeta.bypassedGeneId
        ? `绕开「${pMeta.bypassedGeneName}」，将文明押注在「${pMeta.shortName}」`
        : `保留 0 号地球主轨，默认沿用主流发明闭环`,
      historicalEcho: pMeta.realScienceFact,
      futureFruitTitle: pMeta.mutationProfile.mutantDTitle,
      futureFruitDetail: pMeta.mutationProfile.mutantDDetail,
      dejaVuTrap: {
        prompt: `当「${pMeta.shortName}」出现第一次异常突变时，顾问建议“立刻压死异端分支，全额加码旧冠军”。`,
        repeatMistakeLabel: '照旧压制突变、锁死单轨',
        repeatMistakeReveal: '历史重演：你亲手掐灭了文明的变异弹性，下一次环境巨变时无路可逃。',
        breakCycleLabel: '留出 20% 异轨试验田',
        breakCycleReveal: '你承认单轨认知的局限，在未知风暴降临前保住了真正的备胎。',
      },
      stage: 'sprouting',
      nutrition: 44,
      decay: 8,
      mutationCharge: 32,
      neglectTicks: 0,
      generationAge: 0,
      neighborIds: ['seed_silent_shortcut', 'seed_memory_debt'],
      nutrientBias: 'paradigm',
      lineageChain: {
        missingA: pMeta.bypassedGeneId ? pMeta.bypassedGeneName : undefined,
        pathB: pMeta.shortName,
        mutantD: pMeta.mutationProfile.mutantDTitle,
        backlashA: pMeta.mutationProfile.backlashATitle,
        backlashGeneId: pMeta.mutationProfile.backlashReviveGeneId ?? undefined,
      },
      worldPos: deterministicWorldPos(0, 1),
    },
    {
      id: 'seed_silent_shortcut',
      title: '“先凑合用”的暗债种子',
      plantedEpoch: 1,
      originChoice: `${actor} 默许的「${actorValue}」捷径`,
      historicalEcho: '从铅水管、含氟制冷剂到算法黑盒，人类几乎每次都把已知副作用推给未来几代消化。',
      futureFruitTitle: '系统性回旋镖账单',
      futureFruitDetail: '当年省下的一点摩擦成本，在四代人之后复利膨胀成无人能拆的结构性病灶。',
      dejaVuTrap: {
        prompt: '审计官递来延迟风险报告，但今晚正值庆典，公布就会让声望骤降。',
        repeatMistakeLabel: '盖章压后“下纪元再修”',
        repeatMistakeReveal: '和历史上的每一次瞒报一模一样：你买来了今晚的掌声，把炸弹递给了曾孙。',
        breakCycleLabel: '当场公开并承担阵痛',
        breakCycleReveal: '掌声散了一半，但腐败传染链在这里断开了——这是文明史中最罕见的勇气。',
      },
      stage: 'dormant',
      nutrition: 20,
      decay: 24,
      mutationCharge: 18,
      neglectTicks: 0,
      generationAge: 0,
      neighborIds: ['seed_paradigm_bet', 'seed_empathy_ember'],
      nutrientBias: 'stress',
      lineageChain: {
        pathB: '短期效率捷径',
        mutantD: '隐性腐败暗网',
        backlashA: '全民信任大崩溃',
      },
      worldPos: deterministicWorldPos(1, 1),
    },
    {
      id: 'seed_empathy_ember',
      title: '街角微光余烬',
      plantedEpoch: 1,
      originChoice: '保留给普通个体免于被彻底折算的微小空间',
      historicalEcho: '每一次技术狂飙后幸存的文明，靠的不是更快的锤子，而是有人在底层记住了彼此的名字。',
      futureFruitTitle: '金缮互信网络',
      futureFruitDetail: '在最惨烈的灾难纪元，曾经被顺手扶起的人自发结成暗网，帮你扛过崩溃边缘。',
      dejaVuTrap: {
        prompt: '有人提议用统一情绪算法替代繁琐的宽容：“效率高十倍，没人再吵架。”',
        repeatMistakeLabel: '接受情绪标准化管控',
        repeatMistakeReveal: '伪友善开始蔓延：没人吵架了，但也没有人再真正拥抱彼此。',
        breakCycleLabel: '保留笨拙但真实的互助',
        breakCycleReveal: '它看起来慢且乱，却让文明保住了最珍贵的纠错免疫系统。',
      },
      stage: 'dormant',
      nutrition: 28,
      decay: 6,
      mutationCharge: 14,
      neglectTicks: 0,
      generationAge: 0,
      neighborIds: ['seed_silent_shortcut', 'seed_memory_debt'],
      nutrientBias: 'empathy',
      lineageChain: {
        pathB: '真实个体互助',
        mutantD: '地下金缮契约社',
      },
      worldPos: deterministicWorldPos(2, 1),
    },
    {
      id: 'seed_memory_debt',
      title: '遗忘历史的休眠孢子',
      plantedEpoch: 1,
      originChoice: '未曾主动翻阅的先人警告档案',
      historicalEcho: '每次大泡沫、大清洗与大封锁前夕，当代人都坚信“这一次不一样”。',
      futureFruitTitle: '既视感大审判',
      futureFruitDetail: '若长期置之不理，孢子将彻底化石化——文明失去记住教训的器官，只能在原地兜圈。',
      dejaVuTrap: {
        prompt: '史书上有一段与今天如出一辙的崩盘前夜，幕僚说：“时代变了，别拿旧账吓人。”',
        repeatMistakeLabel: '翻篇：“这一次不一样”',
        repeatMistakeReveal: '原封不动地踩进三百年前的同一个坑——人类从历史学到的唯一教训，就是从未吸取教训。',
        breakCycleLabel: '拉响历史警报并减速',
        breakCycleReveal: '你宁愿被嘲笑胆小，也打破了盲目自信的轮回。',
      },
      stage: 'dormant',
      nutrition: 18,
      decay: 18,
      mutationCharge: 12,
      neglectTicks: 0,
      generationAge: 0,
      neighborIds: ['seed_paradigm_bet', 'seed_empathy_ember'],
      nutrientBias: 'growth',
      lineageChain: {
        pathB: '历史警报档案',
        mutantD: '逆向复盘史观',
      },
      worldPos: deterministicWorldPos(3, 1),
    },
  ];
}

function buildMutantOffspringSeed(
  parent: LivingEventSeed,
  epoch: EpochNumber,
  index: number,
  paradigm: ParadigmTrackMeta,
): LivingEventSeed {
  const mutantTitle =
    parent.lineageChain?.mutantD ??
    (parent.id === 'seed_paradigm_bet'
      ? paradigm.mutationProfile.mutantDTitle
      : `${parent.title.slice(0, 5)}·异变体D`);

  const backlashTitle =
    parent.lineageChain?.backlashA ??
    (parent.id === 'seed_paradigm_bet'
      ? paradigm.mutationProfile.backlashATitle
      : parent.lineageChain?.missingA
        ? `反扑重现·${parent.lineageChain.missingA}`
        : '旧秩序的幽灵复辟');

  const backlashGeneId =
    parent.lineageChain?.backlashGeneId ??
    (parent.id === 'seed_paradigm_bet'
      ? paradigm.mutationProfile.backlashReviveGeneId ?? undefined
      : undefined);

  const isParadigm = parent.id === 'seed_paradigm_bet';
  const detail = isParadigm
    ? paradigm.mutationProfile.mutantDDetail
    : `「${parent.title}」在生长压力下发生不可控跨轴突变，催生出全新的未知变量「${mutantTitle}」——它很可能反扑找回被你删掉的过去！`;

  return {
    id: `mut_${parent.id}_${index}_${Date.now().toString(36).slice(-3)}`,
    title: mutantTitle.slice(0, 18),
    plantedEpoch: epoch,
    originChoice: `由「${parent.title}」在生长中随机突变分裂而出`,
    historicalEcho: isParadigm
      ? paradigm.mutationProfile.backlashADetail
      : '真实演化从不走直线：人们为了炼长生丹（B），随机突变出黑火药（D），最后反扑改写了整部热兵器史。',
    futureFruitTitle: backlashTitle,
    futureFruitDetail: isParadigm
      ? paradigm.mutationProfile.backlashADetail
      : `若「${mutantTitle}」成熟或被引爆，将触发演化反扑——${parent.lineageChain?.missingA ? `被绕开的「${parent.lineageChain.missingA}」` : '历史旧结构'}会以异形姿态杀回！`,
    dejaVuTrap: {
      prompt: `「${mutantTitle}」已超出当初设计图！所有人都在等你裁决：扼杀它，还是承认演化失控？`,
      repeatMistakeLabel: '强行掩盖，宣称“一切尽在掌握”',
      repeatMistakeReveal: '经典傲慢：反扑来得更快更猛，被你删除的 A 换了一张面具准时敲门。',
      breakCycleLabel: '承认失控，重估底层假设',
      breakCycleReveal: '你终于放下造物主的幻觉——在复杂系统里，谦卑比聪明更能保命。',
    },
    stage: 'sprouting',
    nutrition: 46,
    decay: Math.min(48, Math.round(parent.decay * 0.65) + 12),
    mutationCharge: 0,
    neglectTicks: 0,
    generationAge: 0,
    neighborIds: [parent.id],
    parentSeedId: parent.id,
    isMutantOffspring: true,
    nutrientBias: 'growth',
    lineageChain: {
      missingA: parent.lineageChain?.missingA,
      pathB: parent.lineageChain?.pathB ?? parent.title,
      mutantD: mutantTitle,
      backlashA: backlashTitle,
      backlashGeneId,
    },
    lastEventNote: `⚡ 跨轴突变源：${parent.title}`,
    worldPos: deterministicWorldPos(index + 5, epoch),
  };
}

export function buildDynamicInventionSeed(
  geneId: string,
  geneShortName: string,
  epoch: EpochNumber,
  currentCount: number,
): LivingEventSeed {
  const blueprint = DYNAMIC_INVENTION_MUTATIONS[geneId];
  const pathB = blueprint?.pathB ?? `无「${geneShortName}」替代工艺`;
  const mutantDTitle = blueprint?.mutantDTitle ?? `${geneShortName}代偿异构体`;
  const backlashATitle = blueprint?.backlashATitle ?? `异形「${geneShortName}」复辟`;

  return {
    id: `dyn_ko_${geneId}_${epoch}_${currentCount}`,
    title: `叛逆种·缺${geneShortName}`,
    plantedEpoch: epoch,
    originChoice: `你在 E${epoch} 亲手敲除了历史大发明「${geneShortName}」`,
    historicalEcho:
      blueprint?.historicalEcho ??
      `敲除「${geneShortName}」并非真空终点，需求压强会迫使文明走上意想不到的替代支线并可能随机突变。`,
    futureFruitTitle: backlashATitle,
    futureFruitDetail:
      blueprint?.backlashADetail ??
      `缺了 ${geneShortName} 后培育的替代物，最终可能在高压突变中把「${geneShortName}」重新找回来！`,
    dejaVuTrap: {
      prompt: `绕开「${geneShortName}」后长出的替代方案开始变得越来越像当年的它，众人问你是否查封？`,
      repeatMistakeLabel: '继续一刀切全面封杀',
      repeatMistakeReveal: '越封杀，黑市与替代变异体越疯狂——历史用反讽的方式证明你没赢。',
      breakCycleLabel: '接受异轨并建立透明边界',
      breakCycleReveal: '你终于不再执着于“消灭某样东西”，而是学会了约束它的代价。',
    },
    stage: 'sprouting',
    nutrition: 40,
    decay: 16,
    mutationCharge: 42,
    neglectTicks: 0,
    generationAge: 0,
    neighborIds: [],
    nutrientBias: 'paradigm',
    lineageChain: {
      missingA: geneShortName,
      pathB,
      mutantD: mutantDTitle,
      backlashA: backlashATitle,
      backlashGeneId: geneId,
    },
    lastEventNote: `缺 ${geneShortName} → 养 ${pathB}`,
    worldPos: deterministicWorldPos(currentCount + 2, epoch),
  };
}

export function plantSeedFromChoice(
  seeds: LivingEventSeed[],
  params: {
    epoch: EpochNumber;
    title: string;
    originChoice: string;
    historicalEcho: string;
    futureFruitTitle: string;
    futureFruitDetail: string;
    nutrientBias: Exclude<SeedNutrientKind, 'neglect'>;
    initialDecay?: number;
    lineageChain?: SeedLineageChain;
    customSeed?: LivingEventSeed;
  },
): LivingEventSeed[] {
  const activeNeighbors = seeds
    .filter((s) => s.stage !== 'fossilized' && s.stage !== 'bloomed')
    .slice(-2)
    .map((s) => s.id);

  const newSeed: LivingEventSeed = params.customSeed
    ? { ...params.customSeed, neighborIds: activeNeighbors }
    : {
        id: `seed_${params.epoch}_${seeds.length + 1}_${Date.now().toString(36).slice(-3)}`,
        title: params.title.slice(0, 18),
        plantedEpoch: params.epoch,
        originChoice: params.originChoice,
        historicalEcho: params.historicalEcho,
        futureFruitTitle: params.futureFruitTitle,
        futureFruitDetail: params.futureFruitDetail,
        dejaVuTrap: {
          prompt: `关于「${params.title}」的旧矛盾再次冒头，所有人都在等你做最快的选择。`,
          repeatMistakeLabel: '沿用当年的老办法',
          repeatMistakeReveal: '你亲手让曾经种下的因果完成了第二次循环：效率更熟悉，代价也更沉重。',
          breakCycleLabel: '反向刹车、重写前提',
          breakCycleReveal: '你承认当年的选择存在盲区，替下一代撕开了另一条分叉。',
        },
        stage: params.initialDecay && params.initialDecay >= 40 ? 'sprouting' : 'dormant',
        nutrition: 26,
        decay: clamp100(params.initialDecay ?? 10),
        mutationCharge: 18,
        neglectTicks: 0,
        generationAge: 0,
        neighborIds: activeNeighbors,
        nutrientBias: params.nutrientBias,
        lineageChain: params.lineageChain ?? { pathB: params.title },
        worldPos: deterministicWorldPos(seeds.length + 1, params.epoch),
      };

  const updated = seeds.map((s) =>
    activeNeighbors.includes(s.id) && !s.neighborIds.includes(newSeed.id)
      ? { ...s, neighborIds: [...s.neighborIds, newSeed.id] }
      : s,
  );
  return [...updated.slice(-11), newSeed];
}

export function nourishAndEvolveSeeds(
  seeds: LivingEventSeed[],
  event: {
    kind: SeedNutrientKind;
    intensity?: number;
    note?: string;
    epoch?: EpochNumber;
  },
  options: SeedEvolutionOptions = {},
): SeedEvolutionResult {
  const paradigm = PARADIGM_TRACKS[options.paradigmId ?? 'earth0_baseline'];
  const mod = paradigm.physicsMod;
  const basePower = Math.max(8, Math.min(45, event.intensity ?? 22));
  const worldlineSeed = options.worldlineSeed ?? 4821;
  const volatility = Math.max(0, Math.min(1, options.hormoneVolatility ?? 0.25));
  const epoch = event.epoch ?? 2;

  const newlySprouted: LivingEventSeed[] = [];
  const newlyMutated: LivingEventSeed[] = [];
  const spawnedMutants: LivingEventSeed[] = [];
  const newlyBloomed: LivingEventSeed[] = [];
  const newlyFossilized: LivingEventSeed[] = [];
  const newlyRotted: LivingEventSeed[] = [];
  const contagionPairs: Array<{ fromTitle: string; toTitle: string; toId: string }> = [];
  const backlashEvents: SeedBacklashEvent[] = [];

  // Phase 1: direct nourishment, decay modulation, fossilization, and mutation trigger
  const afterDirect: LivingEventSeed[] = seeds.map((seed, idx) => {
    if (seed.stage === 'fossilized' || seed.stage === 'bloomed') {
      return { ...seed, generationAge: seed.generationAge + 1 };
    }

    let nutrition = seed.nutrition;
    let decay = seed.decay;
    let mutationCharge = seed.mutationCharge;
    let neglectTicks = seed.neglectTicks;
    let stage: SeedStage = seed.stage;
    let lastEventNote = seed.lastEventNote;
    let wasDamaged = seed.wasDamaged;
    let backlashTriggered = seed.backlashTriggered;

    const matched =
      (event.kind === 'empathy' &&
        (seed.nutrientBias === 'empathy' || seed.nutrientBias === 'growth')) ||
      (event.kind === 'paradigm' && seed.nutrientBias === 'paradigm') ||
      (event.kind === 'growth' &&
        (seed.nutrientBias === 'growth' || seed.nutrientBias === 'paradigm')) ||
      (event.kind === 'stress' && seed.nutrientBias === 'stress') ||
      (event.kind === 'hypocrisy' &&
        (seed.nutrientBias === 'hypocrisy' || seed.nutrientBias === 'stress'));

    // Apply paradigm immunity against performative hypocrisy
    const effectiveHypocrisy = event.kind === 'hypocrisy' && mod.immuneToPerformative;

    if (event.kind === 'neglect') {
      neglectTicks += 1;
      decay = clamp100(decay + (seed.quarantined ? 2 : Math.round(6 * mod.decayRate)));
    } else if (effectiveHypocrisy) {
      neglectTicks += 1;
      lastEventNote = `「${paradigm.shortName}」机制免疫了伪善暗算`;
    } else if (matched) {
      neglectTicks = 0;
      if (event.kind === 'stress' || event.kind === 'hypocrisy') {
        const dDelta = Math.round(basePower * mod.decayRate * (seed.quarantined ? 0.35 : 1));
        decay = clamp100(decay + dDelta);
        nutrition = clamp100(nutrition + Math.round(basePower * 0.35 * mod.nutritionRate));
        mutationCharge = clamp100(mutationCharge + 22);
        if (dDelta >= 12) wasDamaged = true;
      } else {
        const nDelta = Math.round(basePower * mod.nutritionRate);
        nutrition = clamp100(nutrition + nDelta);
        decay = clamp100(decay - Math.round(basePower * 0.4));
        mutationCharge = clamp100(mutationCharge + 16);
      }
      if (event.note) lastEventNote = event.note;
    } else {
      neglectTicks += 1;
      if (event.kind === 'hypocrisy' && !seed.quarantined) {
        decay = clamp100(decay + Math.round(10 * mod.decayRate));
        mutationCharge = clamp100(mutationCharge + 10);
      } else if (event.kind === 'stress' && !seed.quarantined) {
        decay = clamp100(decay + Math.round(7 * mod.decayRate));
        mutationCharge = clamp100(mutationCharge + 8);
      }
    }

    // Random cross-axis mutation check (only for non-offspring seeds not already mutated)
    const canMutate =
      !seed.isMutantOffspring &&
      stage === 'sprouting' &&
      mutationCharge >= 62 &&
      seeds.length + spawnedMutants.length < 12;

    if (canMutate) {
      const chance = Math.min(0.85, 0.28 + mod.mutationChanceBonus + volatility * 0.22);
      const roll =
        options.forceMutationRoll !== undefined
          ? options.forceMutationRoll
          : pseudoRandom01(worldlineSeed + seed.generationAge * 19, idx + seeds.length);
      if (roll < chance) {
        stage = 'mutated';
        const child = buildMutantOffspringSeed(
          { ...seed, nutrition, decay, mutationCharge, stage },
          epoch,
          idx + spawnedMutants.length,
          paradigm,
        );
        spawnedMutants.push(child);
        lastEventNote = `⚡ 随机突变出跨轴子种「${child.title}」`;
        newlyMutated.push({
          ...seed,
          stage,
          nutrition,
          decay,
          mutationCharge,
          neglectTicks,
          wasDamaged,
          lastEventNote,
        });
      }
    }

    // Standard lifecycle transitions
    if (stage !== 'rotting' && stage !== 'mutated') {
      if (decay >= 65 && !seed.quarantined) {
        stage = 'rotting';
        wasDamaged = true;
        newlyRotted.push({ ...seed, stage, nutrition, decay, neglectTicks, mutationCharge, lastEventNote, wasDamaged });
      } else if (nutrition >= 75) {
        stage = 'bloomed';
        if (seed.isMutantOffspring && !backlashTriggered) {
          backlashTriggered = true;
          backlashEvents.push({
            mutantSeedId: seed.id,
            mutantTitle: seed.title,
            revivedGeneId: seed.lineageChain?.backlashGeneId ?? null,
            revivedTitle: seed.lineageChain?.backlashA ?? seed.futureFruitTitle,
            detail: seed.futureFruitDetail,
            mirrorQuestion: paradigm.mutationProfile.backlashMirrorQuestion,
          });
        }
        newlyBloomed.push({
          ...seed,
          stage,
          nutrition,
          decay,
          neglectTicks,
          mutationCharge,
          lastEventNote,
          wasDamaged,
          backlashTriggered,
        });
      } else if (neglectTicks >= mod.fossilizeThreshold && nutrition < 55) {
        stage = 'fossilized';
        newlyFossilized.push({
          ...seed,
          stage,
          nutrition,
          decay,
          neglectTicks,
          mutationCharge,
          lastEventNote,
          wasDamaged,
        });
      } else if (stage === 'dormant' && nutrition >= 35) {
        stage = 'sprouting';
        newlySprouted.push({
          ...seed,
          stage,
          nutrition,
          decay,
          neglectTicks,
          mutationCharge,
          lastEventNote,
          wasDamaged,
        });
      }
    }

    return {
      ...seed,
      stage,
      nutrition,
      decay,
      mutationCharge,
      neglectTicks,
      generationAge: seed.generationAge + 1,
      lastEventNote,
      wasDamaged,
      backlashTriggered,
    };
  });

  // Phase 2: Contagious rot spreads from rotting seeds to un-quarantined neighbors
  const byId = new Map(afterDirect.map((s) => [s.id, s]));
  const rottingSources = afterDirect.filter((s) => s.stage === 'rotting' && !s.quarantined);
  const spreadDamage = new Map<string, { delta: number; fromId: string; fromTitle: string }>();
  const baseContagionDmg = Math.max(10, 28 + mod.contagionBonus);

  for (const src of rottingSources) {
    for (const nId of src.neighborIds) {
      const target = byId.get(nId);
      if (!target) continue;
      if (
        target.stage === 'fossilized' ||
        target.stage === 'bloomed' ||
        target.stage === 'rotting' ||
        target.quarantined
      ) {
        continue;
      }
      const existing = spreadDamage.get(nId);
      spreadDamage.set(nId, {
        delta: (existing?.delta ?? 0) + baseContagionDmg,
        fromId: src.id,
        fromTitle: src.title,
      });
    }
  }

  const afterContagion = afterDirect.map((s) => {
    const hit = spreadDamage.get(s.id);
    if (!hit) return s;
    const nextDecay = clamp100(s.decay + hit.delta);
    const nextMutCharge = clamp100(s.mutationCharge + 24);
    contagionPairs.push({ fromTitle: hit.fromTitle, toTitle: s.title, toId: s.id });
    if (nextDecay >= 65) {
      const rotted: LivingEventSeed = {
        ...s,
        decay: nextDecay,
        mutationCharge: nextMutCharge,
        stage: 'rotting',
        wasDamaged: true,
        infectedFromId: hit.fromId,
        lastEventNote: `被「${hit.fromTitle}」腐败传染`,
      };
      newlyRotted.push(rotted);
      return rotted;
    }
    return {
      ...s,
      decay: nextDecay,
      mutationCharge: nextMutCharge,
      wasDamaged: true,
      infectedFromId: hit.fromId,
      lastEventNote: `正被「${hit.fromTitle}」侵蚀（突变率飙升）`,
    };
  });

  // Append newly spawned mutant offspring linked to parents
  const finalSeeds =
    spawnedMutants.length > 0
      ? [
          ...afterContagion.map((s) => {
            const spawnedForParent = spawnedMutants.filter((m) => m.parentSeedId === s.id);
            if (spawnedForParent.length === 0) return s;
            return {
              ...s,
              neighborIds: [...s.neighborIds, ...spawnedForParent.map((m) => m.id)],
            };
          }),
          ...spawnedMutants,
        ].slice(-12)
      : afterContagion;

  return {
    seeds: finalSeeds,
    newlySprouted,
    newlyMutated,
    spawnedMutants,
    newlyBloomed,
    newlyFossilized,
    newlyRotted,
    contagionPairs,
    backlashEvents,
  };
}

export function interactWithSeed(
  seeds: LivingEventSeed[],
  seedId: string,
  action: 'detonate' | 'nourish' | 'quarantine',
  options: { paradigmId?: ParadigmTrackId; epoch?: EpochNumber } = {},
): {
  seeds: LivingEventSeed[];
  target: LivingEventSeed | null;
  spawnedMutant: LivingEventSeed | null;
  backlashEvent: SeedBacklashEvent | null;
} {
  const paradigm = PARADIGM_TRACKS[options.paradigmId ?? 'earth0_baseline'];
  const epoch = options.epoch ?? 2;
  let target: LivingEventSeed | null = null;
  let spawnedMutant: LivingEventSeed | null = null;
  let backlashEvent: SeedBacklashEvent | null = null;

  const next = seeds.map((s, idx) => {
    if (s.id !== seedId) return s;
    if (s.stage === 'fossilized' && action !== 'quarantine') {
      target = s;
      return s;
    }

    if (action === 'detonate') {
      // Detonating a non-mutated seed carrying a lineage chain & mutationCharge >= 28 first spawns Mutant D!
      if (!s.isMutantOffspring && s.stage !== 'mutated' && s.mutationCharge >= 28 && s.lineageChain?.mutantD) {
        const child = buildMutantOffspringSeed(s, epoch, idx + seeds.length, paradigm);
        spawnedMutant = child;
        const updated: LivingEventSeed = {
          ...s,
          stage: 'mutated',
          nutrition: clamp100(s.nutrition + 25),
          detonated: true,
          neglectTicks: 0,
          neighborIds: [...s.neighborIds, child.id],
          lastEventNote: `玩家强行引爆 → 突变分裂出「${child.title}」`,
        };
        target = updated;
        return updated;
      }

      // Detonating mutant D (or matured seed) blooms it and triggers convergent backlash A'!
      const triggersBacklash = Boolean(s.isMutantOffspring && !s.backlashTriggered);
      if (triggersBacklash) {
        backlashEvent = {
          mutantSeedId: s.id,
          mutantTitle: s.title,
          revivedGeneId: s.lineageChain?.backlashGeneId ?? null,
          revivedTitle: s.lineageChain?.backlashA ?? s.futureFruitTitle,
          detail: s.futureFruitDetail,
          mirrorQuestion: paradigm.mutationProfile.backlashMirrorQuestion,
        };
      }
      const updated: LivingEventSeed = {
        ...s,
        stage: 'bloomed',
        nutrition: 100,
        detonated: true,
        neglectTicks: 0,
        backlashTriggered: triggersBacklash ? true : s.backlashTriggered,
        lastEventNote: triggersBacklash
          ? `↩ 演化反扑：${s.lineageChain?.backlashA ?? s.futureFruitTitle}`
          : '由玩家亲自提前引爆结算',
      };
      target = updated;
      return updated;
    }

    if (action === 'quarantine') {
      const isCurrentlyRotting = s.stage === 'rotting';
      const nextDecay = clamp100(s.decay - 35);
      const updated: LivingEventSeed = {
        ...s,
        quarantined: true,
        wasDamaged: s.wasDamaged || isCurrentlyRotting,
        decay: nextDecay,
        stage: isCurrentlyRotting && nextDecay < 65 ? 'dormant' : s.stage,
        infectedFromId: undefined,
        lastEventNote: '已隔离净化，阻断腐败传染链（金缮止损）',
      };
      target = updated;
      return updated;
    }

    // nourish
    const nextNut = clamp100(s.nutrition + Math.round(30 * paradigm.physicsMod.nutritionRate));
    const nextDecay = clamp100(s.decay - 15);
    const nextMut = clamp100(s.mutationCharge + 18);
    let nextStage: SeedStage = s.stage;
    if (nextNut >= 75) {
      nextStage = 'bloomed';
      if (s.isMutantOffspring && !s.backlashTriggered) {
        backlashEvent = {
          mutantSeedId: s.id,
          mutantTitle: s.title,
          revivedGeneId: s.lineageChain?.backlashGeneId ?? null,
          revivedTitle: s.lineageChain?.backlashA ?? s.futureFruitTitle,
          detail: s.futureFruitDetail,
          mirrorQuestion: paradigm.mutationProfile.backlashMirrorQuestion,
        };
      }
    } else if (s.stage === 'dormant' && nextNut >= 35) {
      nextStage = 'sprouting';
    }
    const updated: LivingEventSeed = {
      ...s,
      nutrition: nextNut,
      decay: nextDecay,
      mutationCharge: nextMut,
      neglectTicks: 0,
      stage: nextStage,
      backlashTriggered: backlashEvent ? true : s.backlashTriggered,
      lastEventNote: '获玩家定向浇灌滋养（突变熵值上升）',
    };
    target = updated;
    return updated;
  });

  const finalSeeds = spawnedMutant ? [...next, spawnedMutant].slice(-12) : next;
  return { seeds: finalSeeds, target, spawnedMutant, backlashEvent };
}

export function deriveSeedSurfaceMemories(seeds: LivingEventSeed[]): WorldSurfaceMemory[] {
  const out: WorldSurfaceMemory[] = [];
  for (const s of seeds) {
    if (s.stage === 'rotting') {
      out.push({
        id: `sm_${s.id}`,
        kind: 'rot_blight',
        x: s.worldPos.x,
        y: s.worldPos.y,
        z: s.worldPos.z,
        label: s.title,
        epoch: s.plantedEpoch,
      });
    } else if (s.stage === 'mutated') {
      out.push({
        id: `sm_${s.id}`,
        kind: 'seed_mutation',
        x: s.worldPos.x,
        y: s.worldPos.y,
        z: s.worldPos.z,
        label: s.title,
        epoch: s.plantedEpoch,
      });
    } else if (s.stage === 'bloomed' && s.backlashTriggered) {
      out.push({
        id: `sm_${s.id}`,
        kind: 'backlash_return',
        x: s.worldPos.x,
        y: s.worldPos.y,
        z: s.worldPos.z,
        label: s.title,
        epoch: s.plantedEpoch,
      });
    } else if (s.stage === 'bloomed') {
      out.push({
        id: `sm_${s.id}`,
        kind: 'seed_bloom',
        x: s.worldPos.x,
        y: s.worldPos.y,
        z: s.worldPos.z,
        label: s.title,
        epoch: s.plantedEpoch,
      });
    } else if (s.quarantined && s.wasDamaged) {
      out.push({
        id: `sm_${s.id}`,
        kind: 'kintsugi_healed',
        x: s.worldPos.x,
        y: s.worldPos.y,
        z: s.worldPos.z,
        label: s.title,
        epoch: s.plantedEpoch,
      });
    }
  }
  return out;
}

export function buildFiveGenLineage(
  persona: ParticipantPersona | null,
  seeds: LivingEventSeed[],
  currentEpoch: EpochNumber,
  paradigmId: ParadigmTrackId = persona?.paradigm ?? 'earth0_baseline',
): LineageGeneration[] {
  const surname = persona?.surname ?? '镜';
  const prof = persona?.profession ?? '观测者';
  const pMeta = PARADIGM_TRACKS[paradigmId];

  const bloomed = seeds.filter((s) => s.stage === 'bloomed');
  const mutated = seeds.filter((s) => s.stage === 'mutated' || s.isMutantOffspring);
  const backlashed = seeds.filter((s) => s.backlashTriggered);
  const rotting = seeds.filter((s) => s.stage === 'rotting');
  const fossilized = seeds.filter((s) => s.stage === 'fossilized');

  const firstNames = ['元', '衡', '明', '渡', '余'];
  const roles = [
    `初代 ${prof} · 播种者`,
    `二代 ${pMeta.shortName}学徒`,
    `三代 突变观测官`,
    `四代 反扑清偿人`,
    `五代 终局见证者`,
  ];

  const templates: Array<{ fate: string; legacy: string }> = [
    {
      fate: `在「${pMeta.axisLabel}」选定「${pMeta.shortName}」，亲手种下第一批因果种子。`,
      legacy: persona ? `座右铭：${persona.motto}` : '留下未拆封的原始蓝图。',
    },
    {
      fate:
        currentEpoch >= 2
          ? `接手了初代留下的「${seeds[0]?.title ?? '异轨种子'}」，开始感受物理规则的约束（${pMeta.physicsBadge}）。`
          : '尚未降生，仍在等待第一纪元的回音。',
      legacy: `继承 ${pMeta.shortName} 与「${persona?.blindspotTitle ?? '认知盲区'}」。`,
    },
    {
      fate:
        mutated.length > 0
          ? `亲眼目睹「${mutated[0].title}」跨轴随机突变爆发，先祖图纸瞬间作废！`
          : rotting.length > 0
            ? `在「${rotting[0].title}」腐败传染的阴影里疲于奔命。`
            : '在平静的惯性中度日，以为历史曲线只会温和上涨。',
      legacy:
        mutated.length > 0 ? `见证突变体 D：${mutated.length} 枚` : `尚无失控突变`,
    },
    {
      fate:
        backlashed.length > 0
          ? `惊恐发现被绕开的旧物通过「${backlashed[0].lineageChain?.backlashA ?? backlashed[0].futureFruitTitle}」反扑杀回！`
          : fossilized.length > 0
            ? `试图唤醒已经化石化的「${fossilized[0].title}」，却发现那扇门再也打不开。`
            : `仍在「${pMeta.shortName}」的物理边界里偿还上一代延迟的账单。`,
      legacy:
        backlashed.length > 0
          ? `演化反扑命中 ${backlashed.length} 次`
          : fossilized.length > 0
            ? `永久遗失：${fossilized.length} 颗化石`
            : `维持跨代信用`,
    },
    {
      fate:
        backlashed.length > 0
          ? `站在反扑重现的旧物前苦笑：原来删掉 A 从不是终点，B 的突变早已把路弯回了原点。`
          : rotting.length >= 2
            ? `站在腐败传染的废墟前，终于明白当年那个“先凑合用”的选择就是今天的果。`
            : bloomed.length >= 2
              ? `替先祖签下终局判决书，将 ${bloomed.length} 枚开花果实写进五代碑文。`
              : `仰望被改写过的天空，反问自己：下一个 N 年，我又会种下什么？`,
      legacy: `开花 ${bloomed.length} · 突变 ${mutated.length} · 腐败 ${rotting.length} · 化石 ${fossilized.length}`,
    },
  ];

  return ([1, 2, 3, 4, 5] as EpochNumber[]).map((ep, idx) => ({
    epoch: ep,
    genLabel: `E${ep} · 第${idx + 1}代`,
    memberName: `${surname}${firstNames[idx]}`,
    roleTitle: roles[idx],
    fateSummary: templates[idx].fate,
    inheritedScarOrGift: templates[idx].legacy,
  }));
}

export function getSeedCounts(seeds: LivingEventSeed[]) {
  return {
    total: seeds.length,
    dormant: seeds.filter((s) => s.stage === 'dormant').length,
    sprouting: seeds.filter((s) => s.stage === 'sprouting').length,
    mutated: seeds.filter((s) => s.stage === 'mutated' || s.isMutantOffspring).length,
    bloomed: seeds.filter((s) => s.stage === 'bloomed').length,
    fossilized: seeds.filter((s) => s.stage === 'fossilized').length,
    rotting: seeds.filter((s) => s.stage === 'rotting').length,
    backlashed: seeds.filter((s) => s.backlashTriggered).length,
  };
}
