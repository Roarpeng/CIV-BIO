import type { EpochNumber, GeneControlState, SimulationRun } from '../engine/types';
import type { MonumentArchetype } from './scrollChoreographer';

export type CulturalEthosId =
  | 'somatic_ascetic'
  | 'celestial_inland'
  | 'clockwork_chivalry'
  | 'lacquer_alchemy'
  | 'photonic_mind'
  | 'acoustic_blind'
  | 'rigid_hive'
  | 'bio_tidal'
  | 'ceramic_sail'
  | 'oral_monolith'
  | 'nomadic_steppe'
  | 'terraced_canal'
  | 'aeolian_craft'
  | 'heliostat_pneumatic'
  | 'frontier_divergent'
  | 'balanced_humanism';

export type CulturalOverlayKind =
  | 'none'
  | 'qi_meridian_rings'
  | 'armillary_star_rings'
  | 'clockwork_gears'
  | 'lacquer_waves'
  | 'prism_beams';

export type CulturalArtworkKey =
  | 'somatic_ascetic'
  | 'celestial_inland'
  | 'clockwork_chivalry'
  | 'lacquer_alchemy'
  | 'photonic_crystal'
  | 'bio_ceramic_spire'
  | null;

/**
 * 7 radically distinct thermodynamic Anti-Entropy Regimes:
 * Not only optimistic high-energy expansion, but also active metabolic deceleration/hibernation,
 * inward mind-dematerialization, symbiotic waste-composting, totalitarian stasis, entropy export, and ritual memory pruning!
 */
export type AntiEntropyStrategyId =
  | 'high_energy_climb'
  | 'metabolic_hibernation'
  | 'mind_ascension'
  | 'symbiotic_compost'
  | 'fossil_stasis'
  | 'entropy_export'
  | 'ritual_purification';

export interface AntiEntropyStrategyProfile {
  id: AntiEntropyStrategyId;
  /** Short crisp label (e.g. "低耗冬眠 · 慢城蛰伏") */
  name: string;
  /** Ultra-short 4-char tag for tight headers (e.g. "主动降耗") */
  shortTag: string;
  /** Polarity category describing how this regime fights the 2nd Law of Thermodynamics */
  direction: 'expand' | 'decelerate' | 'dematerialize' | 'recycle' | 'freeze' | 'export' | 'prune';
  /** One-sentence philosophical essence */
  philosophy: string;
  /** Debt multiplier applied to thermodynamic mirror reflection (<1 means lower entropy emission!) */
  debtDampening: number;
  /** Bonus anti-entropy resilience from thermodynamic efficiency */
  resilienceBonus: number;
  color: string;
}

/**
 * Cultural Reflexive Feedback (文化反身作用):
 * Once a strong cultural ethos crystallizes in E1–E2, it loops back to catalyze or taboo subsequent materials!
 */
export interface CulturalReflexiveFeedback {
  /** Epoch when the culture becomes strong enough to bend future material discovery */
  triggerEpoch: EpochNumber;
  /** Material catalyzed/accelerated by this culture (optional) */
  catalyzedGeneId: string | null;
  catalyzedGeneName: string | null;
  catalyzedTargetEpoch: EpochNumber | null;
  /** Material culturally suppressed/tabooed by this culture (optional) */
  tabooGeneId: string | null;
  tabooGeneName: string | null;
  /** Concise causal summary explaining the reverse Culture -> Material loop */
  summary: string;
  /** Short tag displayed on the SVG reflexive conduit */
  shortTag: string;
}

export interface CulturalFissionEvent {
  epoch: EpochNumber;
  ethosId: CulturalEthosId;
  /** Event chronicle title (e.g. "百草无灵·锻体立国") */
  eventTitle: string;
  /** Compact 4-6 char plaque tag rendered directly on the tech tree */
  shortCrest: string;
  /** How material presence/absence bends worldview & cultural ethos */
  culturalShift: string;
  /** Internal heteromorphic institution / guild birthed by this culture */
  heteromorphOrg: string;
  /** Reality Earth counterpart headline for Mirror World comparison */
  earthMirrorContrast: string;
  accentColor: string;
}

export interface CulturalEvolutionProfile {
  ethosId: CulturalEthosId;
  /** Secondary ethos if multi-material knockout synthesized a Hybrid Civilization */
  secondaryEthosId: CulturalEthosId | null;
  isHybrid: boolean;
  hybridTag: string | null;
  ethosName: string;
  ethosTagline: string;
  /** Material catalyst explaining why this cultural worldview emerged */
  materialCatalyst: string;
  /** Distinct end-state civilization morphology name (covers 13+ primary & hybrid branches!) */
  displayCivilizationName: string;
  /** Compact secondary subtitle for the hero Wonder plaque */
  displaySubtitle: string;
  /** Per-epoch E1..E5 cultural fission events */
  events: CulturalFissionEvent[];
  /** Active event at currently revealedEpoch */
  activeEvent: CulturalFissionEvent;
  /** Reflexive Culture -> Material feedback loop (catalysis + cultural taboo) */
  reflexiveFeedback: CulturalReflexiveFeedback | null;
  /** Thermodynamic Anti-Entropy Strategy regime */
  antiEntropyStrategy: AntiEntropyStrategyProfile;
  /** 0..100 Mirror Divergence Index measuring how far this worldline bent away from Earth reality */
  mirrorDivergenceScore: number;
  /** Bespoke cultural Wonder artwork key (or null to defer to repair/archetype artwork) */
  artworkOverride: CulturalArtworkKey;
  /** Dynamic animated SVG cultural symbol overlay */
  overlayKind: CulturalOverlayKind;
  accentColor: string;
}

const EARTH_BASELINE_MILESTONES: Record<EpochNumber, string> = {
  1: '现实地球：玻璃实证 · 远洋帆船与火药破城',
  2: '现实地球：蒸汽煤炭暴燃 · 橡胶轮与大航海殖民',
  3: '现实地球：铜缆电网 · 抗生素医药与消费大都市',
  4: '现实地球：硅基信息爆炸 · 全球互联与算力竞赛',
  5: '现实地球：高能碳中和转型 · 行星级算力博弈',
};

const ANTI_ENTROPY_STRATEGIES: Record<AntiEntropyStrategyId, AntiEntropyStrategyProfile> = {
  high_energy_climb: {
    id: 'high_energy_climb',
    name: '高燃破壁 · 奇点跃迁',
    shortTag: '发展抗熵',
    direction: 'expand',
    philosophy: '以更高密度的能源捕获与技术爆炸正面击穿熵增瓶颈，用持续增长覆盖热力学损耗。',
    debtDampening: 1.0,
    resilienceBonus: 4,
    color: '#34D399',
  },
  metabolic_hibernation: {
    id: 'metabolic_hibernation',
    name: '低耗冬眠 · 慢城蛰伏',
    shortTag: '主动降耗',
    direction: 'decelerate',
    philosophy: '既然做功必然产熵，文明便主动调低代谢体温：以慢城节律、季节蛰伏与低欲共生把熵增时钟拨慢十倍。',
    debtDampening: 0.68,
    resilienceBonus: 14,
    color: '#6EE7B7',
  },
  mind_ascension: {
    id: 'mind_ascension',
    name: '虚实折跃 · 灵肉内化',
    shortTag: '去物质化',
    direction: 'dematerialize',
    philosophy: '放弃粗重物质扩张，将文明秩序压缩进经脉呼吸、光波干涉与纯意识网络，以近乎零热废料守恒存在。',
    debtDampening: 0.74,
    resilienceBonus: 12,
    color: '#FDE68A',
  },
  symbiotic_compost: {
    id: 'symbiotic_compost',
    name: '毒债食腐 · 活体循环',
    shortTag: '闭环共生',
    direction: 'recycle',
    philosophy: '不消灭废料，而是演化出以工业毒债为食的活体漆膜与菌群器官，将排泄物直接酿成负熵建材。',
    debtDampening: 0.78,
    resilienceBonus: 10,
    color: '#2DD4BF',
  },
  fossil_stasis: {
    id: 'fossil_stasis',
    name: '绝对零度 · 锁死停滞',
    shortTag: '冻结减熵',
    direction: 'freeze',
    philosophy: '彻底封印技术突变与阶层流动，将文明浇筑为万年不变的玄铁琥珀，以放弃未来换取热力学静止。',
    debtDampening: 0.82,
    resilienceBonus: 6,
    color: '#94A3B8',
  },
  entropy_export: {
    id: 'entropy_export',
    name: '掠夺转嫁 · 吞噬外域',
    shortTag: '熵债外溢',
    direction: 'export',
    philosophy: '核心巨构维持华丽低熵，代价是疯狂向生态与边缘阶层倾倒热力学与暴力毒债，悬于总清算边缘。',
    debtDampening: 1.12,
    resilienceBonus: -8,
    color: '#FB7185',
  },
  ritual_purification: {
    id: 'ritual_purification',
    name: '记忆剪枝 · 圣仪清零',
    shortTag: '周期剪枝',
    direction: 'prune',
    philosophy: '当信息噪声与制度冗余过载，文明周期性发动道德清洗与焚书重置，强行抹去复杂度以恢复原始低熵。',
    debtDampening: 0.9,
    resilienceBonus: -4,
    color: '#D8B4FE',
  },
};

interface CulturalTrackSpec {
  ethosId: CulturalEthosId;
  ethosName: string;
  ethosTagline: string;
  materialCatalyst: string;
  displayCivilizationName: string;
  displaySubtitle: string;
  artworkOverride: CulturalArtworkKey;
  overlayKind: CulturalOverlayKind;
  defaultStrategy: AntiEntropyStrategyId;
  reflexiveFeedback: CulturalReflexiveFeedback | null;
  accentColor: string;
  epochs: Record<
    EpochNumber,
    { eventTitle: string; shortCrest: string; culturalShift: string; heteromorphOrg: string }
  >;
}

const CULTURAL_TRACKS: Record<CulturalEthosId, CulturalTrackSpec> = {
  somatic_ascetic: {
    ethosId: 'somatic_ascetic',
    ethosName: '肉身即神殿 · 苦修内观',
    ethosTagline: '无药可依，遂以体魄为盾、呼吸为丹、心智为炉',
    materialCatalyst: '缺柳树叶 / 现代医药',
    displayCivilizationName: '灵肉内观超人文明',
    displaySubtitle: '无医苦修 · 经脉自律圣域',
    artworkOverride: 'somatic_ascetic',
    overlayKind: 'qi_meridian_rings',
    defaultStrategy: 'mind_ascension',
    reflexiveFeedback: {
      triggerEpoch: 2,
      catalyzedGeneId: 'biocompute',
      catalyzedGeneName: '生物计算',
      catalyzedTargetEpoch: 4,
      tabooGeneId: 'fossil',
      tabooGeneName: '高燃暴耗',
      shortTag: '反身催生 · 生物计算',
      summary: '千年内观与神经自律文化反向催生「生物计算」提前至 E4 觉醒，同时在伦理上排斥高燃物欲消耗，压低热力学熵债。',
    },
    accentColor: '#FDE68A',
    epochs: {
      1: {
        eventTitle: '百草无灵·锻体立国',
        shortCrest: '锻体立国',
        culturalShift: '草药止痛缺位，社会将强健肉体与耐痛意志奉为最高德性，弱者淘汰转为全民武道礼教。',
        heteromorphOrg: '武道炼体院',
      },
      2: {
        eventTitle: '痛觉驯化与呼吸休眠律',
        shortCrest: '呼吸休眠律',
        culturalShift: '工匠与行脚僧发展出严苛的深呼吸镇痛法与高山冷浴律，工厂以钟磬节拍同步全员心率。',
        heteromorphOrg: '吐纳苦修会',
      },
      3: {
        eventTitle: '心智自愈与洁净圣法',
        shortCrest: '洁净圣法',
        culturalShift: '面对瘟疫与感染无抗生素可托，城市建筑演变为高山阶梯洁净道场，严行冥想免疫与孤立修持。',
        heteromorphOrg: '神经冥想修会',
      },
      4: {
        eventTitle: '群体神经共振与生理超控',
        shortCrest: '神经共振',
        culturalShift: '内观禅定反向催化生物计算早产，人类学会主动调节免疫因子与低耗呼吸休眠，告别化学药物依赖。',
        heteromorphOrg: '灵肉共鸣议会',
      },
      5: {
        eventTitle: '低熵内观飞升圣典',
        shortCrest: '内观飞升',
        culturalShift: '文明摆脱高耗能医疗巨构，以极低物质欲求与高度强韧的灵肉心智，在高山铜磬间迈入长寿超人稳态。',
        heteromorphOrg: '长寿飞升圣殿',
      },
    },
  },

  celestial_inland: {
    ethosId: 'celestial_inland',
    ethosName: '大陆向心 · 星穹几何',
    ethosTagline: '失海归陆，抬头向星穹借经纬、向地脉凿运河',
    materialCatalyst: '缺指南针',
    displayCivilizationName: '星象内陆观天城邦',
    displaySubtitle: '无海权殖民 · 浑天经纬联邦',
    artworkOverride: 'celestial_inland',
    overlayKind: 'armillary_star_rings',
    defaultStrategy: 'metabolic_hibernation',
    reflexiveFeedback: {
      triggerEpoch: 2,
      catalyzedGeneId: 'silicon',
      catalyzedGeneName: '高纯硅片',
      catalyzedTargetEpoch: 3,
      tabooGeneId: 'gunpowder',
      tabooGeneName: '远洋炮舰',
      shortTag: '反身催生 · 精密硅算',
      summary: '星象测绘与天球几何痴迷反向催化「高纯硅与精密光学」提前在 E3 突破，同时抑制跨洋军事扩张，保持大陆低战乱稳态。',
    },
    accentColor: '#38BDF8',
    epochs: {
      1: {
        eventTitle: '失海归陆·星象定疆',
        shortCrest: '星象定疆',
        culturalShift: '远洋迷航令海洋沦为禁忌深渊，文明将全部探索欲投向苍穹星象与大陆腹地测绘。',
        heteromorphOrg: '观星祭司院',
      },
      2: {
        eventTitle: '经纬石塔与内河运网',
        shortCrest: '经纬运网',
        culturalShift: '放弃跨洋掠夺后，诸邦合力修建纵横千里的阶梯运河与峡谷观天石塔，孕育精微大陆契约精神。',
        heteromorphOrg: '运河行省同盟',
      },
      3: {
        eventTitle: '巨型浑天仪与精准历法',
        shortCrest: '浑天历法',
        culturalShift: '无电磁导航倒逼纯光学与天体力学爆发，城市围绕中央旋转青铜浑天仪规划放射状街区。',
        heteromorphOrg: '星图执政团',
      },
      4: {
        eventTitle: '地脉光缆与极轨星标网',
        shortCrest: '地脉星标',
        culturalShift: '以地下运河光纤与近地星标弥补磁极缺位，形成极度内聚、低战乱的大陆学术共同体。',
        heteromorphOrg: '天穹观测会',
      },
      5: {
        eventTitle: '寰宇星象观天圣城',
        shortCrest: '观天圣城',
        culturalShift: '未曾经历海权殖民撕裂的内陆文明，以精妙的天球几何美学直接跨入深空星象文明。',
        heteromorphOrg: '寰宇星象院',
      },
    },
  },

  clockwork_chivalry: {
    ethosId: 'clockwork_chivalry',
    ethosName: '机械骑士 · 契约决斗',
    ethosTagline: '无火药轰塌城垣，荣光、齿轮与礼法主宰千年',
    materialCatalyst: '缺火药',
    displayCivilizationName: '发条钟表重甲联邦',
    displaySubtitle: '无热兵器 · 精密扭簧议会',
    artworkOverride: 'clockwork_chivalry',
    overlayKind: 'clockwork_gears',
    defaultStrategy: 'symbiotic_compost',
    reflexiveFeedback: {
      triggerEpoch: 2,
      catalyzedGeneId: 'steel',
      catalyzedGeneName: '超精钢簧',
      catalyzedTargetEpoch: 2,
      tabooGeneId: 'abs_weapon',
      tabooGeneName: '无差别爆轰',
      shortTag: '文化禁忌 · 爆轰兵器',
      summary: '骑士契约与精密钟表文化将无差别爆轰列为永久禁忌，反向推动扭簧储能与飞轮冶金登峰造极，极大压低暴力熵债。',
    },
    accentColor: '#F59E0B',
    epochs: {
      1: {
        eventTitle: '无硝之世·重甲骑士誓',
        shortCrest: '重甲骑士誓',
        culturalShift: '没有火炮轰平城堡，封建自治城邦与骑士荣誉法典得以延续，战争恪守仪式与有限伤亡。',
        heteromorphOrg: '铁甲骑士团',
      },
      2: {
        eventTitle: '扭簧巨弩与钟楼城防',
        shortCrest: '发条钟楼',
        culturalShift: '冶金与弹性蓄能极致内卷，工匠把战车与城防雕琢成巨型青铜钟表与连发扭簧机括。',
        heteromorphOrg: '精密钟表行会',
      },
      3: {
        eventTitle: '蒸汽外甲与议会决斗法',
        shortCrest: '外甲决斗法',
        culturalShift: '城邦争端由身穿精密液压机甲的荣誉代表在钟楼广场裁决，极大压低了平民暴力熵债。',
        heteromorphOrg: '发条工程院',
      },
      4: {
        eventTitle: '共振音叉与礼仪自治邦',
        shortCrest: '音叉自治邦',
        culturalShift: '电磁飞轮取代化学爆炸，算力服务于齿轮级精密自治契约，形成多中心贵族工匠联邦。',
        heteromorphOrg: '机械契约议会',
      },
      5: {
        eventTitle: '恒动发条重甲联邦',
        shortCrest: '恒动联邦',
        culturalShift: '一座没有热兵器创伤的精密机械礼法宇宙，在亿万咬合的黄铜齿轮与优雅契约中恒动运转。',
        heteromorphOrg: '恒动联邦圣殿',
      },
    },
  },

  lacquer_alchemy: {
    ethosId: 'lacquer_alchemy',
    ethosName: '器物无瓷 · 活漆炼金',
    ethosTagline: '无硬瓷可烧，遂向古树取漆、向菌群借膜',
    materialCatalyst: '缺瓷器',
    displayCivilizationName: '生漆活体器物文明',
    displaySubtitle: '漆木有机美学 · 树脂发酵城',
    artworkOverride: 'lacquer_alchemy',
    overlayKind: 'lacquer_waves',
    defaultStrategy: 'symbiotic_compost',
    reflexiveFeedback: {
      triggerEpoch: 2,
      catalyzedGeneId: 'polymer',
      catalyzedGeneName: '合成树脂',
      catalyzedTargetEpoch: 3,
      tabooGeneId: null,
      tabooGeneName: null,
      shortTag: '反身催生 · 有机树脂',
      summary: '百层生漆与松脂发酵文化直接打通有机大分子之路，反向催化「合成高分子与树脂」提前至 E3 成熟，构筑活体自愈器物生态。',
    },
    accentColor: '#FB7185',
    epochs: {
      1: {
        eventTitle: '失瓷求漆·木胎活器',
        shortCrest: '木胎活器',
        culturalShift: '缺少高温瓷窑，日用与祭祀器皿全面转向层层阴干的朱红生漆与青铜胎体，孕育温润匠魂。',
        heteromorphOrg: '生漆作坊盟',
      },
      2: {
        eventTitle: '树胶鞣制与铸铜炼丹',
        shortCrest: '活漆炼丹',
        culturalShift: '为抗酸碱腐蚀，工匠精研天然树胶、松脂与生物酶涂层，意外提前点亮有机高分子之门。',
        heteromorphOrg: '活漆炼金院',
      },
      3: {
        eventTitle: '琥珀发酵穹顶与漆艺城',
        shortCrest: '琥珀发酵穹',
        culturalShift: '建筑外立面披覆自修复生物漆膜，能随温湿度呼吸变色，整个城市宛如发光朱红漆器匣。',
        heteromorphOrg: '有机高分子社',
      },
      4: {
        eventTitle: '活体膜壁与柔性器物网',
        shortCrest: '活体膜壁',
        culturalShift: '电子线路直接印制在柔韧生漆有机基底上，器物崇尚修补传承与世代养器文化。',
        heteromorphOrg: '生物器物院',
      },
      5: {
        eventTitle: '生漆活体器物圣城',
        shortCrest: '活漆圣城',
        culturalShift: '建筑、器具与生态彻底消融边界，一切造物皆可在菌群与活漆滋养下自主愈合生长。',
        heteromorphOrg: '活漆生态议会',
      },
    },
  },

  photonic_mind: {
    ethosId: 'photonic_mind',
    ethosName: '无铜传光 · 晶棱冥算',
    ethosTagline: '无金属导流，以纯光脉冲与棱镜折射编织文明神经',
    materialCatalyst: '缺铜缆 / 高纯硅',
    displayCivilizationName: '光子无铜光脑圣域',
    displaySubtitle: '纯光波导神经 · 棱镜冥算殿',
    artworkOverride: 'photonic_crystal',
    overlayKind: 'prism_beams',
    defaultStrategy: 'mind_ascension',
    reflexiveFeedback: {
      triggerEpoch: 2,
      catalyzedGeneId: 'glass',
      catalyzedGeneName: '光学棱镜',
      catalyzedTargetEpoch: 2,
      tabooGeneId: 'fossil',
      tabooGeneName: '高热电厂',
      shortTag: '反身去热 · 纯光波导',
      summary: '纯光美学反向抑制高焦耳热的传统金属电网，迫使光学玻璃与微流控光子芯片跳过发热墙，走向低耗纯光心智文明。',
    },
    accentColor: '#38BDF8',
    epochs: {
      1: {
        eventTitle: '无铜导光·棱镜烽火',
        shortCrest: '棱镜烽火',
        culturalShift: '缺乏廉价导电金属，人类自古以抛光玻璃棱镜与日光反射塔传递远程讯息，崇尚光之清澈。',
        heteromorphOrg: '光学书院',
      },
      2: {
        eventTitle: '气压差分与全光暗渠',
        shortCrest: '气压差分局',
        culturalShift: '城市地下铺设压缩空气动力管与真空导光管，无电线杂乱，建筑呈现极简几何光殿气质。',
        heteromorphOrg: '气动差分局',
      },
      3: {
        eventTitle: '光干涉通讯与晶柱网络',
        shortCrest: '光波干涉网',
        culturalShift: '光学相位调制早熟，信息以彩虹频段在水晶中继尖碑间静默奔涌，社会推崇理性冥思。',
        heteromorphOrg: '光波通讯社',
      },
      4: {
        eventTitle: '棱镜模拟光脑与流体突触',
        shortCrest: '棱镜光脑',
        culturalShift: '绕开硅基发热墙，巨型多面体水晶殿堂以光束干涉完成并行演算，算力如教堂管风琴般奏响。',
        heteromorphOrg: '光子算力圣殿',
      },
      5: {
        eventTitle: '光子无铜光脑圣域',
        shortCrest: '纯光圣域',
        culturalShift: '零焦耳热的纯光文明与自然融为一体，思想以光速在晶体尖塔与星穹之间自由折射。',
        heteromorphOrg: '纯光共鸣院',
      },
    },
  },

  acoustic_blind: {
    ethosId: 'acoustic_blind',
    ethosName: '听诊密室 · 金镜秘传',
    ethosTagline: '失明于透明器皿，转而崇拜声学共鸣与寡头秘仪',
    materialCatalyst: '缺玻璃',
    displayCivilizationName: '盲操声学黑盒联邦',
    displaySubtitle: '听诊秘仪 · 树脂金缮破茧',
    artworkOverride: null,
    overlayKind: 'none',
    defaultStrategy: 'high_energy_climb',
    reflexiveFeedback: {
      triggerEpoch: 2,
      catalyzedGeneId: 'polymer',
      catalyzedGeneName: '合成树脂',
      catalyzedTargetEpoch: 3,
      tabooGeneId: null,
      tabooGeneName: null,
      shortTag: '反身破暗 · 树脂早产',
      summary: '黑盒盲操引发的极端传感与化工压强反向催生「合成树脂」在 E3 早产，以液态金缮撕开寡头观测垄断。',
    },
    accentColor: '#F59E0B',
    epochs: {
      1: {
        eventTitle: '失明密室·听声辨化',
        shortCrest: '听声辨化',
        culturalShift: '无透明玻璃观察反应，化学与医学沦为师徒口传的密室秘术，听诊锤声取代了肉眼实证。',
        heteromorphOrg: '青铜听诊师团',
      },
      2: {
        eventTitle: '水晶寡头与金镜观测权',
        shortCrest: '金镜寡头',
        culturalShift: '稀缺天然水晶被少数观测贵族垄断，星空与微观世界沦为特权阶层的神圣禁脔。',
        heteromorphOrg: '抛物金镜寡头会',
      },
      3: {
        eventTitle: '树脂破暗·金缮睁眼',
        shortCrest: '树脂睁眼',
        culturalShift: '高压化工催生早产透明树脂，像液态黄金般劈开千年黑盒，平民首次亲眼看见微观万物。',
        heteromorphOrg: '透光启蒙公社',
      },
      4: {
        eventTitle: '声光双感官合成文化',
        shortCrest: '声光双感',
        culturalShift: '盲操时代锻造的超高精度声学传感与重获的视觉合流，诞生独步宇宙的通感艺术与工业。',
        heteromorphOrg: '金缮通感学院',
      },
      5: {
        eventTitle: '金缮透光重生城邦',
        shortCrest: '金缮重生',
        culturalShift: '昔日断口被液态树脂黄金缝合为更璀璨的感官殿堂，伤痕本身成为文明最高的审美徽章。',
        heteromorphOrg: '金缮共生圣殿',
      },
    },
  },

  rigid_hive: {
    ethosId: 'rigid_hive',
    ethosName: '无柔尚刚 · 齿轨纪律',
    ethosTagline: '零弹性容错迫使人心与钢铁同频咬合',
    materialCatalyst: '缺天然橡胶',
    displayCivilizationName: '零公差齿轨蚁巢',
    displaySubtitle: '刚性秩序 · 人工韧带救赎',
    artworkOverride: null,
    overlayKind: 'none',
    defaultStrategy: 'fossil_stasis',
    reflexiveFeedback: {
      triggerEpoch: 2,
      catalyzedGeneId: 'steel',
      catalyzedGeneName: '精密钢轨',
      catalyzedTargetEpoch: 2,
      tabooGeneId: 'paper',
      tabooGeneName: '自由流散',
      shortTag: '文化规训 · 绝对齿轨',
      summary: '零容错纪律文化反向抑制自由个体表达，将全部工程冗余倾注于毫米级精密齿轨与冷血自动化集群。',
    },
    accentColor: '#38BDF8',
    epochs: {
      1: {
        eventTitle: '硬骨雏形·规矩成城',
        shortCrest: '规矩成城',
        culturalShift: '早年木石与金属硬接奠定方正严整的城市肌理，秩序崇拜悄然萌芽。',
        heteromorphOrg: '度量衡监院',
      },
      2: {
        eventTitle: '零曲线戒律与齿轨通衢',
        shortCrest: '零曲线戒律',
        culturalShift: '没有充气轮胎与柔性密封，任何偏离轨道的个体都会引发致命震荡，自由出行被彻底规训。',
        heteromorphOrg: '轨道调度总局',
      },
      3: {
        eventTitle: '冷血钟表学与耗材伦理',
        shortCrest: '钟表伦理',
        culturalShift: '社会效率登峰造极，但个体情绪被视为需要润滑或剔除的机械公差，共情温度跌破冰点。',
        heteromorphOrg: '零公差审计院',
      },
      4: {
        eventTitle: '人工肌腱与柔性叛逆',
        shortCrest: '人工肌腱',
        culturalShift: '合成弹性树脂作为人工韧带潜入冰冷钢骨，地下艺术与柔性生活空间开始在齿轨缝隙复苏。',
        heteromorphOrg: '柔性金缮修复团',
      },
      5: {
        eventTitle: '精密韧带共生巨构',
        shortCrest: '韧带巨构',
        culturalShift: '如果高分子金缮成功软化钢骨，蚁巢将在极致精密与微米级温柔之间寻得新的秩序平衡。',
        heteromorphOrg: '静默共振中枢',
      },
    },
  },

  bio_tidal: {
    ethosId: 'bio_tidal',
    ethosName: '慢代谢 · 潮汐冬眠共生',
    ethosTagline: '放弃暴燃透支，主动调低文明体温与潮汐同频呼吸',
    materialCatalyst: '缺煤油 / 固氮化肥',
    displayCivilizationName: '潮汐慢城冬眠联邦',
    displaySubtitle: '主动降耗 · 零碳菌群共生',
    artworkOverride: 'bio_ceramic_spire',
    overlayKind: 'none',
    defaultStrategy: 'metabolic_hibernation',
    reflexiveFeedback: {
      triggerEpoch: 2,
      catalyzedGeneId: 'biocompute',
      catalyzedGeneName: '生物计算',
      catalyzedTargetEpoch: 4,
      tabooGeneId: 'fossil',
      tabooGeneName: '黑金暴燃',
      shortTag: '主动降耗 · 慢城冬眠',
      summary: '慢城蛰伏伦理主动放弃高热暴燃，以低功耗菌群发酵与季节休眠将生态熵债压低 32%，并反向催化生物计算在 E4 觉醒。',
    },
    accentColor: '#34D399',
    epochs: {
      1: {
        eventTitle: '顺时而作·风汐历法',
        shortCrest: '风汐历法',
        culturalShift: '能源严格受限于水风日光，文明诞生出高度敬畏自然节律的生态哲思。',
        heteromorphOrg: '水力行会',
      },
      2: {
        eventTitle: '厌氧发酵塔与季节冬眠律',
        shortCrest: '季节冬眠律',
        culturalShift: '跳过煤烟暴燃期，城邦主动颁布低耗蛰伏宪章：冬季缩减工坊能耗、以发光微生物发酵塔维持温和代谢。',
        heteromorphOrg: '菌群牧养院',
      },
      3: {
        eventTitle: '活土循环与慢城宪章',
        shortCrest: '慢城宪章',
        culturalShift: '没有爆发式化肥与石油倾销，每一克碳氮皆在城邦闭环中神圣流转，生态熵债始终处于历史低谷。',
        heteromorphOrg: '绿穹生态议会',
      },
      4: {
        eventTitle: '行星潮汐微网与生物编织',
        shortCrest: '潮汐微网',
        culturalShift: '低耗文化反向催生生物计算与分布式潮汐储能，文明在极低热废料中完成静默算力跃迁。',
        heteromorphOrg: '负熵代谢网',
      },
      5: {
        eventTitle: '潮汐慢城冬眠圣域',
        shortCrest: '冬眠圣域',
        culturalShift: '以主动降耗驯服热力学第二定律的常青行星花园，虽无巨舰大炮，却拥有近乎永恒的低熵寿元。',
        heteromorphOrg: '行星共生圣殿',
      },
    },
  },

  ceramic_sail: {
    ethosId: 'ceramic_sail',
    ethosName: '去铁轻骨 · 晶陶张拉',
    ethosTagline: '无重铁压城，以白陶蜂窝与晶纤帆幕凌空造殿',
    materialCatalyst: '缺钢铁',
    displayCivilizationName: '白陶蜂窝张拉圣城',
    displaySubtitle: '无铁轻骨 · 烧结晶陶建筑',
    artworkOverride: 'bio_ceramic_spire',
    overlayKind: 'none',
    defaultStrategy: 'symbiotic_compost',
    reflexiveFeedback: {
      triggerEpoch: 2,
      catalyzedGeneId: 'polymer',
      catalyzedGeneName: '复合树脂',
      catalyzedTargetEpoch: 3,
      tabooGeneId: null,
      tabooGeneName: null,
      shortTag: '反身轻骨 · 陶晶复合',
      summary: '轻骨美学倒逼多孔白陶与有机树脂交联，提前在 E3 诞生不生锈、可循环的超轻复合生物建材。',
    },
    accentColor: '#FDE68A',
    epochs: {
      1: {
        eventTitle: '无铁造骨·陶拱飞檐',
        shortCrest: '陶拱飞檐',
        culturalShift: '缺失廉价承重钢铁，工匠从鸟骨与蜂巢汲取灵感，用烧结白陶与青铜榫卯垒起轻盈高塔。',
        heteromorphOrg: '白陶营造社',
      },
      2: {
        eventTitle: '晶纤张拉帆与风力索道',
        shortCrest: '晶纤张拉帆',
        culturalShift: '城市之间不再铺设笨重铁轨，而是架起横跨峡谷的玻璃纤维张拉风帆与空中索桥。',
        heteromorphOrg: '风帆航路盟',
      },
      3: {
        eventTitle: '树脂渗晶·复合陶骨跃迁',
        shortCrest: '复合陶骨',
        culturalShift: '合成树脂渗透多孔白陶微晶，烧结出抗腐蚀、不生锈的超轻高强活体建材，颠覆重工范式。',
        heteromorphOrg: '晶陶复合院',
      },
      4: {
        eventTitle: '无锈浮空城廓',
        shortCrest: '无锈城廓',
        culturalShift: '洁白如玉的轻质蜂窝巨构取代灰暗钢铁丛林，文明审美转向通透、抗腐与永恒洁白。',
        heteromorphOrg: '玉骨议会',
      },
      5: {
        eventTitle: '白陶蜂窝张拉圣城',
        shortCrest: '白陶圣城',
        culturalShift: '一座摆脱锈蚀宿命的虹彩白陶仙城，在风帆与翡翠光幕之间轻盈悬浮。',
        heteromorphOrg: '晶陶永恒殿',
      },
    },
  },

  oral_monolith: {
    ethosId: 'oral_monolith',
    ethosName: '无纸口诵 · 声纹碑铭',
    ethosTagline: '无轻纸可印，遂以钟楼咏唱与声纹陶轮铭记千年',
    materialCatalyst: '缺纸印',
    displayCivilizationName: '声纹碑刻口述联邦',
    displaySubtitle: '口诵仪礼 · 声光剧场记忆',
    artworkOverride: null,
    overlayKind: 'none',
    defaultStrategy: 'mind_ascension',
    reflexiveFeedback: {
      triggerEpoch: 2,
      catalyzedGeneId: 'silicon',
      catalyzedGeneName: '声纹存储',
      catalyzedTargetEpoch: 4,
      tabooGeneId: null,
      tabooGeneName: null,
      shortTag: '反身口诵 · 声光记忆',
      summary: '集体咏史与光影剧场文化绕开印刷纸媒，直接把信息编码导向声波共鸣与沉浸全息记忆库。',
    },
    accentColor: '#FDE68A',
    epochs: {
      1: {
        eventTitle: '无纸立誓·声纹陶轮',
        shortCrest: '声纹陶轮',
        culturalShift: '缺少廉价纸张，法典与史诗被刻成可旋转发声的陶轮与青铜铭碑，记忆力成为最高阶梯。',
        heteromorphOrg: '咏史歌者团',
      },
      2: {
        eventTitle: '钟楼广播与光影剧场',
        shortCrest: '光影剧场',
        culturalShift: '知识传播不靠独坐阅读而靠广场合唱与玻璃幻灯剧场，塑造出极强的集体仪式凝聚力。',
        heteromorphOrg: '大剧场学派',
      },
      3: {
        eventTitle: '声波留声塔与电波诗社',
        shortCrest: '留声诗社',
        culturalShift: '跳过漫长印刷时代直接跨入广播声波纪元，律动与语音韵律深植科学公式之中。',
        heteromorphOrg: '声波学院',
      },
      4: {
        eventTitle: '数字声纹金缮复兴',
        shortCrest: '数字声纹',
        culturalShift: '半导体全息影像与语音算力彻底解放记忆承载，古老口述传统化作沉浸式共鸣网络。',
        heteromorphOrg: '共鸣记忆库',
      },
      5: {
        eventTitle: '声纹碑刻口述联邦',
        shortCrest: '声纹联邦',
        culturalShift: '一座在群星间吟唱史诗的通感文明，每一座建筑本身都是可聆听的巨型记忆风琴。',
        heteromorphOrg: '永恒声纹院',
      },
    },
  },

  nomadic_steppe: {
    ethosId: 'nomadic_steppe',
    ethosName: '逐草而居 · 流动穹帐',
    ethosTagline: '无定居粮仓锁地，文明以马背、轻帐与季节迁徙保持极低生态负担',
    materialCatalyst: '缺驯化农耕',
    displayCivilizationName: '逐草穹帐游牧联邦',
    displaySubtitle: '流动牧群 · 轻量可迁城邦',
    artworkOverride: null,
    overlayKind: 'none',
    defaultStrategy: 'metabolic_hibernation',
    reflexiveFeedback: null,
    accentColor: '#F59E0B',
    epochs: {
      1: {
        eventTitle: '无田逐草·穹帐议会',
        shortCrest: '穹帐议会',
        culturalShift: '缺少定居农田与粮仓，族群以可拆装毛毡穹帐随季节迁徙，形成高度平等的草原契约。',
        heteromorphOrg: '牧群长老会',
      },
      2: {
        eventTitle: '驿站商道与轻装匠作',
        shortCrest: '轻装匠作',
        culturalShift: '一切器物追求折叠轻便与抗震耐用，长途商队网络取代了固化城墙帝国。',
        heteromorphOrg: '草原商旅盟',
      },
      3: {
        eventTitle: '移动工坊与风能牧车',
        shortCrest: '移动工坊',
        culturalShift: '工业化未固化为黑烟巨城，而是演化出沿铁轨与草场迁徙的模块化轻工车队。',
        heteromorphOrg: '行旅工程团',
      },
      4: {
        eventTitle: '卫星牧网与零固化聚落',
        shortCrest: '零固化聚落',
        culturalShift: '无线互联与移动能源令全人类保持季节候鸟式居住节律，大地重归广袤草原。',
        heteromorphOrg: '候鸟星网盟',
      },
      5: {
        eventTitle: '逐草穹帐游牧联邦',
        shortCrest: '游牧联邦',
        culturalShift: '一座永不沉重扎根、与行星季风同步呼吸的轻盈游牧高科技联邦。',
        heteromorphOrg: '行星迁徙议会',
      },
    },
  },

  terraced_canal: {
    ethosId: 'terraced_canal',
    ethosName: '无轮登阶 · 水陆索道',
    ethosTagline: '无车轮平道，遂向山脊凿阶梯、向河谷引运河与高空缆索',
    materialCatalyst: '缺轮轴车舆',
    displayCivilizationName: '阶梯石城水运联邦',
    displaySubtitle: '无轮山城 · 运河与缆索文明',
    artworkOverride: null,
    overlayKind: 'none',
    defaultStrategy: 'symbiotic_compost',
    reflexiveFeedback: null,
    accentColor: '#38BDF8',
    epochs: {
      1: {
        eventTitle: '无轮凿阶·水橇通渠',
        shortCrest: '凿阶通渠',
        culturalShift: '缺乏轮轴与陆路大车，聚落依山修筑壮丽阶梯石城，重物运输全面仰赖水渠与木橇。',
        heteromorphOrg: '阶梯营造匠会',
      },
      2: {
        eventTitle: '高架索桥与峡谷缆车',
        shortCrest: '峡谷缆索',
        culturalShift: '工匠将绞盘与悬索桥推向极致，城市在立体高差与纵横运河间交错生长。',
        heteromorphOrg: '悬索水运司',
      },
      3: {
        eventTitle: '气动滑轨与阶梯水都',
        shortCrest: '阶梯水都',
        culturalShift: '工业物流跳过公路卡车，直接接入内河蒸汽驳船与空中钢缆货运网。',
        heteromorphOrg: '运河缆网总局',
      },
      4: {
        eventTitle: '磁浮滑橇与步行立体城',
        shortCrest: '步行立体城',
        culturalShift: '无汽车切割街道，城市演化为高密度垂直步行花园与静谧电磁滑轨系统。',
        heteromorphOrg: '立体城邦院',
      },
      5: {
        eventTitle: '阶梯石城水运联邦',
        shortCrest: '水运联邦',
        culturalShift: '一座摆脱轮胎噪音与柏油割裂的垂直石阶水城，在星光运河与缆桥间自由流动。',
        heteromorphOrg: '立体水城议会',
      },
    },
  },

  aeolian_craft: {
    ethosId: 'aeolian_craft',
    ethosName: '风汐慢工 · 自然节律',
    ethosTagline: '无暴燃锅炉或精密发条催逼，社会随风帆、水轮与四季律动运作',
    materialCatalyst: '缺蒸汽 / 钟表 / 冷链',
    displayCivilizationName: '风帆水轮慢工城邦',
    displaySubtitle: '清洁机械 · 应季慢节律行会',
    artworkOverride: null,
    overlayKind: 'none',
    defaultStrategy: 'metabolic_hibernation',
    reflexiveFeedback: null,
    accentColor: '#34D399',
    epochs: {
      1: {
        eventTitle: '日晷水轮·顺季而作',
        shortCrest: '顺季而作',
        culturalShift: '作息严守日出潮汐与季节丰歉，乡城间保持温和松散的手艺行会联系。',
        heteromorphOrg: '风汐工坊盟',
      },
      2: {
        eventTitle: '巨型风帆与水力磨坊阵',
        shortCrest: '风帆水轮',
        culturalShift: '没有蒸汽黑烟或严苛钟表工时，巨型风帆塔与潮汐水轮成为城市最优雅的动力心脏。',
        heteromorphOrg: '风力行会院',
      },
      3: {
        eventTitle: '零黑烟清洁机械纪元',
        shortCrest: '清洁机械',
        culturalShift: '城市化拒绝拥挤贫民窟，分散式水风工坊与应季农渔市集维持了清澈天穹与高共情。',
        heteromorphOrg: '慢城协作会',
      },
      4: {
        eventTitle: '分布式清洁微网城邦',
        shortCrest: '清洁微网',
        culturalShift: '直接从风帆水力跃迁至光伏潮汐微网，避开了高碳重工业百年生态债。',
        heteromorphOrg: '自然节律议会',
      },
      5: {
        eventTitle: '风帆水轮慢工城邦',
        shortCrest: '慢工城邦',
        culturalShift: '在低噪声、零雾霾的清澈海岸线上，古老风帆智慧与现代清洁能源和谐共振。',
        heteromorphOrg: '永续风汐殿',
      },
    },
  },

  heliostat_pneumatic: {
    ethosId: 'heliostat_pneumatic',
    ethosName: '定日镜塔 · 黄铜气动',
    ethosTagline: '无高压电网或无线电翼，以压缩空气管道、定日镜与飞艇织就工业诗篇',
    materialCatalyst: '缺电力 / 无线电 / 航空',
    displayCivilizationName: '定日镜气动黄铜邦',
    displaySubtitle: '黄铜气压管网 · 飞艇与光镜都会',
    artworkOverride: null,
    overlayKind: 'none',
    defaultStrategy: 'symbiotic_compost',
    reflexiveFeedback: null,
    accentColor: '#F59E0B',
    epochs: {
      1: {
        eventTitle: '铜镜传光·力学奠基',
        shortCrest: '铜镜传光',
        culturalShift: '工匠醉心于光学反射镜与流体力学，为后来宏大的气动光镜城市埋下种子。',
        heteromorphOrg: '光学力学社',
      },
      2: {
        eventTitle: '地底铜管与巨型浮空飞艇',
        shortCrest: '浮空飞艇',
        culturalShift: '洲际往来由优雅缓慢的巨型飞艇与跨海石桥承载，地下密布黄铜气压送信管网。',
        heteromorphOrg: '飞艇港务局',
      },
      3: {
        eventTitle: '定日镜塔与压缩空气都会',
        shortCrest: '气动都会',
        culturalShift: '城市街区没有杂乱电线，取而代之的是闪耀金光的日光定日镜塔与嘶鸣的黄铜气压引擎。',
        heteromorphOrg: '黄铜气动总局',
      },
      4: {
        eventTitle: '光纤暗渠与低空浮艇网',
        shortCrest: '暗渠浮艇',
        culturalShift: '物理光缆与气压机械融合出极高抗电磁干扰能力，形成独树一帜的复古未来城邦。',
        heteromorphOrg: '光气工程院',
      },
      5: {
        eventTitle: '定日镜气动黄铜邦',
        shortCrest: '气动黄铜邦',
        culturalShift: '一座在金色定日镜光束与静谧飞艇影下运转的精密黄铜流体美学文明。',
        heteromorphOrg: '光气共和议会',
      },
    },
  },

  frontier_divergent: {
    ethosId: 'frontier_divergent',
    ethosName: '当代分叉 · 人类尺度',
    ethosTagline: '在现代科技前沿主动或被动止步于特定奇点，走出截然不同的当代路径',
    materialCatalyst: '缺当代前沿分支',
    displayCivilizationName: '经典人文尺度都会',
    displaySubtitle: '前沿分叉 · 人类尺度稳态文明',
    artworkOverride: null,
    overlayKind: 'none',
    defaultStrategy: 'metabolic_hibernation',
    reflexiveFeedback: null,
    accentColor: '#5EEAD4',
    epochs: {
      1: {
        eventTitle: '传统实证·器物齐备',
        shortCrest: '器物齐备',
        culturalShift: '早期基石完整演化，文明按古典实证与工匠行会路径稳健奠基。',
        heteromorphOrg: '古典格物院',
      },
      2: {
        eventTitle: '商港行会与经典科学',
        shortCrest: '经典科学',
        culturalShift: '航海、印刷与冶金协同成长，形成开放且重人本的市民社会。',
        heteromorphOrg: '市民皇家学会',
      },
      3: {
        eventTitle: '电气工业与公共卫生',
        shortCrest: '公共卫生',
        culturalShift: '蒸汽、电力与现代医药普及，奠定高福祉的现代都市底座。',
        heteromorphOrg: '现代工技院',
      },
      4: {
        eventTitle: '当代前沿路径分叉',
        shortCrest: '前沿分叉',
        culturalShift: '在核能、航天、互联或生物基因的十字路口转向替代路径，塑造截然不同的现代格局。',
        heteromorphOrg: '人文尺度议会',
      },
      5: {
        eventTitle: '人类尺度稳态文明',
        shortCrest: '人文稳态',
        culturalShift: '未盲目追逐每一项前沿奇点，反而以克制而深厚的人文手艺与清洁替代方案达成长期稳态。',
        heteromorphOrg: '古典未来学院',
      },
    },
  },

  balanced_humanism: {
    ethosId: 'balanced_humanism',
    ethosName: '实证开放 · 五脉共生',
    ethosTagline: '器物齐备、平权试错，在张力与伦理刹车中螺旋攀升',
    materialCatalyst: '五脉基石齐备',
    displayCivilizationName: '有氧跃迁共生文明',
    displaySubtitle: '五脉均衡 · 负熵螺旋稳态',
    artworkOverride: null,
    overlayKind: 'none',
    defaultStrategy: 'high_energy_climb',
    reflexiveFeedback: null,
    accentColor: '#5EEAD4',
    epochs: {
      1: {
        eventTitle: '透明实证·百工开物',
        shortCrest: '百工开物',
        culturalShift: '玻璃、纸印与指南针齐聚，平民可独立验证自然规律，经验手工业蜕变为开放实证科学。',
        heteromorphOrg: '开放皇家学会',
      },
      2: {
        eventTitle: '蒸汽契约与弹性工坊',
        shortCrest: '弹性工坊',
        culturalShift: '钢铁刚性与橡胶柔韧互补，工业化在标准制造与市民自由流动之间形成动态张力。',
        heteromorphOrg: '市民工程师会',
      },
      3: {
        eventTitle: '电波平权与现代医道',
        shortCrest: '电波医道',
        culturalShift: '铜缆电网与抗生素显著抬升预期寿命，共情与公共卫生制度成为现代社会基座。',
        heteromorphOrg: '公共卫生联盟',
      },
      4: {
        eventTitle: '硅基互联与开源共振',
        shortCrest: '开源共振',
        culturalShift: '全球算力网激发认知爆炸，开源协作与伦理审查共同对抗算法异化与信息茧房。',
        heteromorphOrg: '分布式开源院',
      },
      5: {
        eventTitle: '有氧代谢行星共生',
        shortCrest: '行星共生',
        culturalShift: '高实证与强伦理敬畏完成共振，大氧化热力学熵债被成功转化为负熵循环动力。',
        heteromorphOrg: '负熵共生议会',
      },
    },
  },
};

interface BespokeHybridSpec {
  pair: [CulturalEthosId, CulturalEthosId];
  civilizationName: string;
  subtitle: string;
  ethosName: string;
  strategy: AntiEntropyStrategyId;
  heteromorphSuffix: string;
}

/**
 * Curated Multi-Material Chimera Civilizations when players knock out 2+ cultural anchor genes simultaneously!
 */
const BESPOKE_HYBRIDS: BespokeHybridSpec[] = [
  {
    pair: ['somatic_ascetic', 'celestial_inland'],
    civilizationName: '雪峰观星苦修联邦',
    subtitle: '杂交镜像 · 呼吸同步星轨的极低耗隐修圣域',
    ethosName: '雪峰内观 × 星穹几何',
    strategy: 'metabolic_hibernation',
    heteromorphSuffix: '观星炼体院',
  },
  {
    pair: ['celestial_inland', 'clockwork_chivalry'],
    civilizationName: '浑天发条骑士大陆',
    subtitle: '杂交镜像 · 无海权无硝烟的精密星象钟楼联邦',
    ethosName: '大陆星穹 × 发条契约',
    strategy: 'symbiotic_compost',
    heteromorphSuffix: '浑天骑士议会',
  },
  {
    pair: ['somatic_ascetic', 'acoustic_blind'],
    civilizationName: '盲眼声律苦修圣殿',
    subtitle: '杂交镜像 · 听诊自愈与共振冥想合一的通感文明',
    ethosName: '灵肉内观 × 听诊秘仪',
    strategy: 'mind_ascension',
    heteromorphSuffix: '声律炼体修会',
  },
  {
    pair: ['lacquer_alchemy', 'bio_tidal'],
    civilizationName: '生漆潮汐活体菌城',
    subtitle: '杂交镜像 · 会自主呼吸愈合的朱红翡翠生物城邦',
    ethosName: '活漆炼金 × 慢城冬眠',
    strategy: 'symbiotic_compost',
    heteromorphSuffix: '活漆菌群议会',
  },
  {
    pair: ['photonic_mind', 'clockwork_chivalry'],
    civilizationName: '棱镜发条纯光王国',
    subtitle: '杂交镜像 · 无电线无硝烟的纯光齿轮礼法圣城',
    ethosName: '纯光冥算 × 机械骑士',
    strategy: 'mind_ascension',
    heteromorphSuffix: '光机契约院',
  },
  {
    pair: ['acoustic_blind', 'rigid_hive'],
    civilizationName: '盲盒零曲金缮巨构',
    subtitle: '杂交镜像 · 双断口极限压测下的听诊齿轨再生体',
    ethosName: '听诊黑盒 × 零曲齿轨',
    strategy: 'fossil_stasis',
    heteromorphSuffix: '黑盒轨道总局',
  },
];

const HYBRID_PREFIX: Record<CulturalEthosId, string> = {
  somatic_ascetic: '灵肉',
  celestial_inland: '观星',
  clockwork_chivalry: '发条',
  lacquer_alchemy: '生漆',
  photonic_mind: '纯光',
  acoustic_blind: '听诊',
  rigid_hive: '齿轨',
  bio_tidal: '冬眠',
  ceramic_sail: '白陶',
  oral_monolith: '声纹',
  nomadic_steppe: '游牧',
  terraced_canal: '阶梯',
  aeolian_craft: '风汐',
  heliostat_pneumatic: '气动',
  frontier_divergent: '古典',
  balanced_humanism: '五脉',
};

const HYBRID_SUFFIX: Record<CulturalEthosId, string> = {
  somatic_ascetic: '苦修圣域',
  celestial_inland: '内陆观天城',
  clockwork_chivalry: '重甲联邦',
  lacquer_alchemy: '活体器物城',
  photonic_mind: '光脑圣殿',
  acoustic_blind: '黑盒城邦',
  rigid_hive: '精密巨构',
  bio_tidal: '慢城生态邦',
  ceramic_sail: '张拉圣城',
  oral_monolith: '口述联邦',
  nomadic_steppe: '穹帐联邦',
  terraced_canal: '水运山城',
  aeolian_craft: '慢工城邦',
  heliostat_pneumatic: '黄铜都会',
  frontier_divergent: '人文都会',
  balanced_humanism: '共生文明',
};

/**
 * Pure deterministic choreographer mapping:
 * Material Presence/Absence -> Cultural Ethos (Single or Multi-Material Hybrid!) ->
 * Cultural Reflexive Feedback (Culture -> Material Catalysis/Taboo) ->
 * 7 Thermodynamic Anti-Entropy Strategies -> Per-Epoch Cultural Events & Earth Mirror Contrasts.
 */
export function buildCulturalEvolution(
  run: SimulationRun,
  overrides: Record<string, GeneControlState>,
  revealedEpoch: EpochNumber,
  activeArchetype: MonumentArchetype,
): CulturalEvolutionProfile {
  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';

  // Collect ALL triggered cultural ethos tracks in priority order so multi-knockouts synthesize genuine Hybrid Civilizations!
  const matchedTracks: CulturalEthosId[] = [];
  if (isOut('willow') || isOut('antibiotics')) matchedTracks.push('somatic_ascetic');
  if (isOut('compass')) matchedTracks.push('celestial_inland');
  if (isOut('gunpowder')) matchedTracks.push('clockwork_chivalry');
  if (isOut('ceramic')) matchedTracks.push('lacquer_alchemy');
  if (isOut('copper') || isOut('silicon')) matchedTracks.push('photonic_mind');
  if (isOut('glass')) matchedTracks.push('acoustic_blind');
  if (isOut('rubber')) matchedTracks.push('rigid_hive');
  if (isOut('fossil') || isOut('nitrogen')) matchedTracks.push('bio_tidal');
  if (isOut('steel')) matchedTracks.push('ceramic_sail');
  if (isOut('paper') || isOut('writing')) matchedTracks.push('oral_monolith');
  if (isOut('agriculture')) matchedTracks.push('nomadic_steppe');
  if (isOut('wheel')) matchedTracks.push('terraced_canal');
  if (isOut('steam') || isOut('clockwork') || isOut('coldchain')) matchedTracks.push('aeolian_craft');
  if (isOut('electricity') || isOut('radio_telegraph') || isOut('aviation')) {
    matchedTracks.push('heliostat_pneumatic');
  }
  if (
    isOut('crystal') ||
    isOut('polymer') ||
    isOut('nuclear') ||
    isOut('spaceflight') ||
    isOut('internet') ||
    isOut('crispr') ||
    isOut('ai_neural') ||
    isOut('quantum') ||
    isOut('biocompute') ||
    isOut('fusion')
  ) {
    matchedTracks.push('frontier_divergent');
  }

  const activeSnap = run.epochs[revealedEpoch - 1] ?? run.finalEpoch;

  // Physics-first fallback: even when NO historical gene was knocked out (e.g. unseen custom material),
  // strong engine hormone/debt regimes naturally crystallize matching cultural ethos tracks!
  if (matchedTracks.length === 0) {
    const h = activeSnap.hormones;
    const d = activeSnap.debts;
    if (activeSnap.phenotype.id === 'cold_hive' || (h.cor >= 74 && h.oxy <= 40)) {
      matchedTracks.push('rigid_hive');
    } else if (h.ser <= 42 && h.cor >= 58) {
      matchedTracks.push('acoustic_blind');
    } else if (h.adr <= 44 && h.mel >= 54 && d.vio <= 34) {
      matchedTracks.push('clockwork_chivalry');
    } else if (d.eco <= 22 && h.mel >= 54 && activeSnap.body.metabolism <= 62) {
      matchedTracks.push('bio_tidal');
    }
  }

  const ethosId: CulturalEthosId = matchedTracks[0] ?? 'balanced_humanism';
  const secondaryEthosId: CulturalEthosId | null = matchedTracks.length >= 2 ? matchedTracks[1] : null;
  const isHybrid = secondaryEthosId !== null;

  const track = CULTURAL_TRACKS[ethosId];
  const secondaryTrack = secondaryEthosId ? CULTURAL_TRACKS[secondaryEthosId] : null;

  // Check if the pair matches a curated Chimera Hybrid, otherwise synthesize a combinatorial hybrid!
  const curatedHybrid = secondaryEthosId
    ? BESPOKE_HYBRIDS.find(
        (h) =>
          (h.pair[0] === ethosId && h.pair[1] === secondaryEthosId) ||
          (h.pair[1] === ethosId && h.pair[0] === secondaryEthosId),
      ) ?? null
    : null;

  // Extreme enzyme lock-in archetypes override artwork & hero name so Case 4/5/6 remain unmistakable!
  const isEnzymeLock =
    activeArchetype === 'iron_fossil_wall' ||
    activeArchetype === 'purification_spire' ||
    activeArchetype === 'predator_citadel';

  // Determine active Anti-Entropy Strategy (7 distinct thermodynamic regimes!)
  let strategyId: AntiEntropyStrategyId = curatedHybrid?.strategy ?? track.defaultStrategy;
  if (activeArchetype === 'iron_fossil_wall') {
    strategyId = 'fossil_stasis';
  } else if (activeArchetype === 'purification_spire') {
    strategyId = 'ritual_purification';
  } else if (activeArchetype === 'predator_citadel' || activeArchetype === 'cancer_smokestack') {
    strategyId = 'entropy_export';
  } else if (activeArchetype === 'fragile_garden') {
    strategyId = 'metabolic_hibernation';
  } else if (
    !isHybrid &&
    ethosId === 'balanced_humanism' &&
    activeSnap.hormones.mel >= 62 &&
    activeSnap.hormones.adr <= 42
  ) {
    // Even without fossil knockout, a highly reverent, low-expansion baseline voluntarily enters low-consumption balance!
    strategyId = 'metabolic_hibernation';
  } else if (
    activeSnap.oxidationEvents.some((o) => o.fork === 'aerobic_leap') &&
    strategyId === 'high_energy_climb'
  ) {
    strategyId = 'symbiotic_compost';
  }

  const antiEntropyStrategy = ANTI_ENTROPY_STRATEGIES[strategyId];

  // Build E1..E5 Cultural Fission Events (blending secondary hybrid flavor when dual-knockout active!)
  const events: CulturalFissionEvent[] = ([1, 2, 3, 4, 5] as EpochNumber[]).map((ep) => {
    const spec = track.epochs[ep];
    const secSpec = secondaryTrack?.epochs[ep];
    const hybridOrg = curatedHybrid && ep >= 3
      ? curatedHybrid.heteromorphSuffix
      : isHybrid && secSpec && ep >= 3
        ? `${spec.heteromorphOrg.slice(0, 3)}×${secSpec.heteromorphOrg.slice(0, 3)}`
        : spec.heteromorphOrg;
    const hybridShift =
      isHybrid && secSpec && ep >= 2
        ? `${spec.culturalShift} 同时叠加「${secondaryTrack!.ethosName.split('·')[0].trim()}」支脉，催生复合制度演化。`
        : spec.culturalShift;

    return {
      epoch: ep,
      ethosId,
      eventTitle: spec.eventTitle,
      shortCrest: spec.shortCrest,
      culturalShift: hybridShift,
      heteromorphOrg: hybridOrg,
      earthMirrorContrast: EARTH_BASELINE_MILESTONES[ep],
      accentColor: track.accentColor,
    };
  });

  const activeEvent = events[revealedEpoch - 1] ?? events[4];

  // Compute display civilization name & ethos title
  let displayCivilizationName = track.displayCivilizationName;
  let displaySubtitle = track.displaySubtitle;
  let ethosName = track.ethosName;
  let hybridTag: string | null = null;

  if (isEnzymeLock) {
    displayCivilizationName = activeSnap.phenotype.name;
    displaySubtitle = `${activeSnap.phenotype.subtitle} · ${track.ethosName}`;
  } else if (isHybrid && secondaryEthosId && secondaryTrack) {
    hybridTag = `${HYBRID_PREFIX[ethosId]} × ${HYBRID_PREFIX[secondaryEthosId]} 杂交镜像`;
    if (curatedHybrid) {
      displayCivilizationName = curatedHybrid.civilizationName;
      displaySubtitle = curatedHybrid.subtitle;
      ethosName = curatedHybrid.ethosName;
    } else {
      displayCivilizationName = `${HYBRID_PREFIX[ethosId]}${HYBRID_SUFFIX[secondaryEthosId]}`;
      displaySubtitle = `杂交镜像 · ${track.materialCatalyst} + ${secondaryTrack.materialCatalyst}`;
      ethosName = `${track.ethosName.split('·')[0].trim()} × ${secondaryTrack.ethosName.split('·')[0].trim()}`;
    }
  } else if (ethosId === 'balanced_humanism') {
    displayCivilizationName = activeSnap.phenotype.name;
    displaySubtitle = activeSnap.phenotype.subtitle;
  } else if (
    ethosId === 'acoustic_blind' &&
    run.unlockedAtEpoch.polymer !== null &&
    revealedEpoch >= run.unlockedAtEpoch.polymer
  ) {
    displayCivilizationName = '金缮透光重生城邦';
    displaySubtitle = '缺玻璃黑盒 → 树脂金缮愈合';
  } else if (
    ethosId === 'rigid_hive' &&
    run.unlockedAtEpoch.polymer !== null &&
    revealedEpoch >= run.unlockedAtEpoch.polymer
  ) {
    displayCivilizationName = '精密韧带共生巨构';
    displaySubtitle = '缺橡胶齿轨 → 高分子人工韧带';
  } else if (ethosId === 'oral_monolith' && isOut('writing') && !isOut('paper')) {
    displayCivilizationName = '巨石声律口述联邦';
    displaySubtitle = '无文字铭刻 · 环状声律石阵与口传史诗';
  } else if (ethosId === 'aeolian_craft') {
    if (isOut('clockwork') && !isOut('steam')) {
      displayCivilizationName = '日晷潮汐节律城邦';
      displaySubtitle = '无机械钟表 · 自然天体与手艺节律社会';
    } else if (isOut('coldchain') && !isOut('steam')) {
      displayCivilizationName = '应季分散农渔乡城';
      displaySubtitle = '无人工冷链 · 低密度应季市集聚落';
    }
  } else if (ethosId === 'heliostat_pneumatic') {
    if (isOut('aviation') && !isOut('electricity')) {
      displayCivilizationName = '浮空飞艇跨海桥邦';
      displaySubtitle = '无动力航空 · 巨型飞艇浮空港与跨海工程';
    } else if (isOut('radio_telegraph') && !isOut('electricity')) {
      displayCivilizationName = '暗渠铜缆有线城邦';
      displaySubtitle = '无无线广播 · 地下交换机房与物理连线网络';
    }
  } else if (ethosId === 'frontier_divergent') {
    if (isOut('spaceflight')) {
      displayCivilizationName = '深海潜航内观文明';
      displaySubtitle = '无运载航天 · 放弃轨道转向海渊潜航探索';
    } else if (isOut('internet')) {
      displayCivilizationName = '孤岛局域书院联邦';
      displaySubtitle = '无全球互联 · 离散高塔局域知识社区';
    } else if (isOut('ai_neural')) {
      displayCivilizationName = '人类手艺古典智邦';
      displaySubtitle = '无深度智能 · 保留人类师徒手艺与纸库学院';
    } else if (isOut('quantum')) {
      displayCivilizationName = '经典硅算极简都会';
      displaySubtitle = '无量子计算 · 止步经典硅算力的人文城邦';
    } else if (isOut('nuclear')) {
      displayCivilizationName = '地热潮汐无核城邦';
      displaySubtitle = '无核裂变 · 广域地热与潮汐清洁能源阵列';
    } else if (isOut('fusion')) {
      displayCivilizationName = '恒星未燃节能联邦';
      displaySubtitle = '无核聚变 · 以精密节能与分布式光伏稳态运行';
    } else if (isOut('crispr')) {
      displayCivilizationName = '野生林地原生文明';
      displaySubtitle = '无基因编辑 · 守望自然演化与传统生态林地';
    } else if (isOut('biocompute')) {
      displayCivilizationName = '纯硅无机精密都会';
      displaySubtitle = '无生物计算 · 纯粹无机微电子工程文明';
    } else if (isOut('polymer')) {
      displayCivilizationName = '天然器物原质联邦';
      displaySubtitle = '无合成树脂 · 坚持陶石木金天然材质循环';
    } else if (isOut('crystal')) {
      displayCivilizationName = '无晶微镜实用城邦';
      displaySubtitle = '无天然水晶 · 靠玻璃工艺与实用光学攀登科学';
    }
  }

  // Compute Mirror Divergence Score (0..99) from BOTH real engine physics deviation and genome edits
  const knockedOutBaseCount = Object.entries(overrides).filter(
    ([id, ov]) => ov.mode === 'knocked_out' && id !== 'superconductor' && id !== 'abs_weapon',
  ).length;
  const injectedCount = Object.values(overrides).filter((ov) => ov.mode === 'injected').length;
  const enzymeCount = run.epochs.reduce(
    (sum, e) => sum + (e.epoch <= revealedEpoch ? e.enzymeEvents.length : 0),
    0,
  );
  const h = activeSnap.hormones;
  const hormoneStressDev =
    Math.abs(h.cor - 50) * 0.35 +
    Math.abs(h.oxy - 55) * 0.3 +
    Math.abs(h.ser - 60) * 0.3 +
    Math.abs(h.adr - 52) * 0.35 +
    Math.abs(h.mel - 50) * 0.3;
  const physicsDivergence = Math.max(0, Math.round(hormoneStressDev - 12));
  const rawDivergence =
    knockedOutBaseCount * 18 +
    injectedCount * 30 +
    enzymeCount * 16 +
    physicsDivergence +
    (isHybrid ? 14 : 0) +
    (ethosId !== 'balanced_humanism' ? 10 : 0);
  const mirrorDivergenceScore = Math.min(99, Math.max(0, rawDivergence));

  // Artwork resolution: if primary track has no bespoke artwork, allow secondary hybrid track artwork to shine!
  const resolvedArtwork: CulturalArtworkKey = isEnzymeLock
    ? null
    : track.artworkOverride ?? secondaryTrack?.artworkOverride ?? null;
  const resolvedOverlay: CulturalOverlayKind = isEnzymeLock
    ? 'none'
    : track.overlayKind !== 'none'
      ? track.overlayKind
      : secondaryTrack?.overlayKind ?? 'none';

  return {
    ethosId,
    secondaryEthosId,
    isHybrid,
    hybridTag,
    ethosName,
    ethosTagline: track.ethosTagline,
    materialCatalyst: secondaryTrack
      ? `${track.materialCatalyst} + ${secondaryTrack.materialCatalyst}`
      : track.materialCatalyst,
    displayCivilizationName,
    displaySubtitle,
    events,
    activeEvent,
    reflexiveFeedback: isEnzymeLock ? null : track.reflexiveFeedback,
    antiEntropyStrategy,
    mirrorDivergenceScore,
    artworkOverride: resolvedArtwork,
    overlayKind: resolvedOverlay,
    accentColor: track.accentColor,
  };
}
