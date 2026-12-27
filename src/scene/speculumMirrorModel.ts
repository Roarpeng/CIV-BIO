import type {
  EpochNumber,
  GeneControlState,
  SimulationRun,
  TrilemmaPoint,
} from '../engine/types';
import type { ArchStyleId } from './archStyleResolver';

export type MimeticThemeId = 'default' | 'no-glass' | 'no-rubber' | 'biolum' | 'purity';

export interface MimeticThemeSpec {
  id: MimeticThemeId;
  label: string;
  materialNote: string;
}

export interface MesoPowerProfile {
  monopolizer: string;
  redundantGroup: string;
  zeroSumTension: number; // 0..100
  conflictTruth: string;
}

export interface PureAbsurdityEvent {
  id: string;
  epoch: EpochNumber;
  tag: '[无系统因果：纯随机噪声]';
  headline: string;
  detail: string;
  meaninglessNote: string;
}

export interface CyanobacteriaTakeoverState {
  active: boolean;
  epoch: EpochNumber;
  title: string;
  proclamation: string;
  biosphereNote: string;
  humanityStatus: string;
}

export interface PlayerTelemetry {
  hammerCount: number;
  suspensionCount: number;
  utopiaInjections: number;
  microDiveUtilitarian: number;
  microDiveEmpathy: number;
  absurdityMeddling: number;
  undoAttempts: number;
  prepSeconds: number;
  timeLockKept: boolean;
  microDivesCompleted: number;
  totalGeneEdits: number;
  meteorStrikes?: number;
  blessingSparks?: number;
  whispersHeard?: number;
}

export type CreatorArchetypeId =
  | 'control_hammer'
  | 'utopia_illusion'
  | 'cold_utilitarian'
  | 'infinite_prep'
  | 'meaning_purist'
  | 'negative_capability';

export interface MirrorEvidenceMetric {
  label: string;
  value: string;
  hint: string;
}

export interface SpeculumMirrorReport {
  worldArchive: {
    civilizationName: string;
    archStyleLabel: string;
    topologyLabel: string;
    sensoryAesthetic: string;
    mesoPower: MesoPowerProfile;
    trilemma: TrilemmaPoint;
    earthDivergence: number;
    cyanobacteriaEnded: boolean;
    epitaph: string;
  };
  creatorProfile: {
    archetypeId: CreatorArchetypeId;
    archetypeName: string;
    hiddenHammerLabel: string;
    blindspotTag: string;
    evidenceMetrics: MirrorEvidenceMetric[];
    diagnosis: string;
    mirrorQuestion: string;
  };
}

export function createInitialTelemetry(timeLockEnabled = true): PlayerTelemetry {
  return {
    hammerCount: 0,
    suspensionCount: 0,
    utopiaInjections: 0,
    microDiveUtilitarian: 0,
    microDiveEmpathy: 0,
    absurdityMeddling: 0,
    undoAttempts: 0,
    prepSeconds: 0,
    timeLockKept: timeLockEnabled,
    microDivesCompleted: 0,
    totalGeneEdits: 0,
    meteorStrikes: 0,
    blessingSparks: 0,
    whispersHeard: 0,
  };
}

/**
 * Resolves the physical Material-Mimetic UI theme driven directly by active material DNA & social regime.
 */
export function resolveMimeticTheme(args: {
  overrides: Record<string, GeneControlState>;
  archStyleId: ArchStyleId;
  epoch: EpochNumber;
}): MimeticThemeSpec {
  const { overrides, archStyleId, epoch } = args;
  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';
  const isInj = (id: string) =>
    overrides[id]?.mode === 'injected' && (overrides[id]?.epoch ?? 1) <= epoch;

  if (archStyleId === 'moral_theocracy_sanctum' || isInj('pheromone_ore')) {
    return {
      id: 'purity',
      label: '纯化红白肃清界面',
      materialNote: '多元灰度被抽干为高对比红白，一切异见被视为噪音',
    };
  }
  if (isInj('bio_luminescence')) {
    return {
      id: 'biolum',
      label: '暗光洞穴微光界面',
      materialNote: '深邃潮湿洞穴基底，以幽蓝生物冷光替代火焰',
    };
  }
  if (isOut('rubber') && epoch >= 2) {
    return {
      id: 'no-rubber',
      label: '零公差刚性钢轨界面',
      materialNote: '取消全部圆角与弹性缓动，面板如冷钢齿轮般刚性咬合',
    };
  }
  if (isOut('glass')) {
    return {
      id: 'no-glass',
      label: '无玻璃黑青铜蚀刻界面',
      materialNote: '失去廉价透明窗格，转为厚重金属蚀刻与压力表盘语言',
    };
  }
  return {
    id: 'default',
    label: '黄昏观测蓝图界面',
    materialNote: '标准黑曜石与黄铜天文观测图册基底',
  };
}

const GENE_SHORT_LABELS: Record<string, string> = {
  ceramic: '陶器',
  agriculture: '农耕',
  wheel: '轮轴',
  writing: '文字',
  copper: '铜缆',
  glass: '玻璃',
  willow: '柳树叶',
  steel: '钢铁',
  paper: '纸印',
  crystal: '水晶',
  gunpowder: '火药',
  compass: '指南针',
  clockwork: '钟表',
  steam: '蒸汽机',
  fossil: '煤油',
  rubber: '橡胶',
  electricity: '电网',
  nitrogen: '化肥',
  coldchain: '冷链',
  antibiotics: '医药',
  polymer: '树脂',
  nuclear: '核能',
  silicon: '硅片',
  spaceflight: '航天',
  internet: '互联网',
  crispr: '基因编辑',
  ai_neural: '人工智能',
  quantum: '量子计算',
  biocompute: '生物计算',
  fusion: '核聚变',
  aviation: '航空器',
  radio_telegraph: '无线电',
  superconductor: '室温超导',
  abs_weapon: '绝对武力',
  cyanobacteria_core: '蓝藻引擎',
  pheromone_ore: '信息素矿',
  memory_crystal: '记忆结晶',
  bio_luminescence: '荧光菌',
  zero_friction_fluid: '超滑流体',
  bio_resin: '自愈树脂',
};

/**
 * L3 Meso-Power Distribution Layer (Blindspot #2):
 * Computes who monopolizes core material/compute/energy, who becomes redundant, and the real zero-sum tension.
 */
export function resolveMesoPowerProfile(args: {
  run: SimulationRun;
  overrides: Record<string, GeneControlState>;
  epoch: EpochNumber;
  archStyleId: ArchStyleId;
}): MesoPowerProfile {
  const { run, overrides, epoch, archStyleId } = args;
  const snap = run.epochs[epoch - 1] ?? run.finalEpoch;
  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';
  const isInj = (id: string) =>
    overrides[id]?.mode === 'injected' && (overrides[id]?.epoch ?? 1) <= epoch;

  // 地理分布垄断/平权开关：显式覆盖时直接改变中观权力张力与垄断叙事
  const monopolizedIds = Object.entries(overrides)
    .filter(([, ov]) => ov.distribution === 'monopoly' && ov.mode !== 'knocked_out')
    .map(([id]) => id);
  const uniformedIds = Object.entries(overrides)
    .filter(([, ov]) => ov.distribution === 'uniform' && ov.mode !== 'knocked_out')
    .map(([id]) => id);

  const tension = Math.round(
    Math.min(
      98,
      Math.max(
        18,
        snap.debts.ali * 0.45 +
          snap.debts.vio * 0.25 +
          Math.abs(snap.hormones.cor - snap.hormones.ser) * 0.55 +
          monopolizedIds.length * 10 -
          uniformedIds.length * 5,
      ),
    ),
  );

  if (monopolizedIds.length > 0) {
    const labelList = monopolizedIds
      .slice(0, 3)
      .map((id) => GENE_SHORT_LABELS[id] ?? id)
      .join('、');
    return {
      monopolizer: `单点垄断寡头（${labelList}${monopolizedIds.length > 3 ? ` 等 ${monopolizedIds.length} 项` : ''}）`,
      redundantGroup: '被切断核心原料通道的底层作坊与无产市民',
      zeroSumTension: Math.max(76, tension),
      conflictTruth: `你亲手把「${labelList}」设为地理单点垄断。这不是效率误解，而是赤裸裸的矿脉/接口卡脖子定价权博弈。`,
    };
  }

  if (uniformedIds.length >= 2 && archStyleId !== 'iron_obsidian_fortress') {
    const labelList = uniformedIds
      .slice(0, 3)
      .map((id) => GENE_SHORT_LABELS[id] ?? id)
      .join('、');
    return {
      monopolizer: `去中心化公地（${labelList} 均已平权开放）`,
      redundantGroup: '依赖资源稀缺与信息黑盒寻租的旧式垄断行会',
      zeroSumTension: Math.max(18, tension),
      conflictTruth: `多点均匀分布削平了寡头壁垒，但也会让大型跨区域协同动员变得更依赖漫长的多方协商。`,
    };
  }

  if (isInj('cyanobacteria_core') && epoch >= 4) {
    return {
      monopolizer: '自主闭环算力基底与能源调度协议',
      redundantGroup: '全体碳基人类管理者与职业决策层',
      zeroSumTension: Math.max(72, tension),
      conflictTruth: '这不是阶层剥削，而是碳基物种首次失去对行星代谢的定价权与方向盘。',
    };
  }
  if (archStyleId === 'iron_obsidian_fortress') {
    return {
      monopolizer: '内城铁幕卫戍中枢与统一标准度量署',
      redundantGroup: '地方自由工坊、独立印社与异见学徒',
      zeroSumTension: Math.max(78, tension),
      conflictTruth: '和平并非凭空出现，而是用剥夺外城自卫权与发声权换来的零和买卖。',
    };
  }
  if (archStyleId === 'moral_theocracy_sanctum' || isInj('pheromone_ore')) {
    return {
      monopolizer: '纯洁仪轨祭司团与情绪共振稽查署',
      redundantGroup: '情绪波动者、质疑者与边缘异端工匠',
      zeroSumTension: Math.max(74, tension),
      conflictTruth: '当“善意与纯洁”成为最高通行证，道德评判本身就变成了最锋利的权力分配器。',
    };
  }
  if (archStyleId === 'predator_usurper_hive') {
    return {
      monopolizer: '武装轨道财团与前线掠夺领主',
      redundantGroup: '非武装文官、温和学者与港口渔民',
      zeroSumTension: Math.max(84, tension),
      conflictTruth: '没有威慑兜底的丰裕不是和平，而是替外部掠夺者提前打包好的肥沃猎场。',
    };
  }
  if (isInj('superconductor')) {
    return {
      monopolizer: '免费超导圣环核心运维议会',
      redundantGroup: '80% 失去不可替代劳动价值的常规体力与技能人群',
      zeroSumTension: Math.max(66, tension),
      conflictTruth: '能源免费并未自动消灭傲慢，反而让“谁还有被需要的价值”成为赤裸裸的生存危机。',
    };
  }
  if (isOut('glass')) {
    return {
      monopolizer: '天然水晶单晶垄断行会与黑盒高压釜大师',
      redundantGroup: '无权核验配方与真伪的普通学徒与市民',
      zeroSumTension: Math.max(64, tension),
      conflictTruth: '没有廉价透明界面，“看得见”本身就是贵族独占的稀缺特权。',
    };
  }
  if (isOut('rubber') && epoch >= 2) {
    return {
      monopolizer: '正交高架钢轨调度局与零公差钟表总署',
      redundantGroup: '无法适配绝对准点节奏的老人、残障与散漫手艺人',
      zeroSumTension: Math.max(68, tension),
      conflictTruth: '没有弹性缓冲的社会，把每一次微小迟到与偏差都当成必须切除的系统故障。',
    };
  }
  if (archStyleId === 'eco_mycelium_haven') {
    return {
      monopolizer: '去中心化运河水网公地与街坊轮值议事会',
      redundantGroup: '渴望高速扩张与军事征服的激进野心派',
      zeroSumTension: Math.max(24, Math.min(48, tension)),
      conflictTruth: '权力被有意摊薄成慢节律协商，代价是面对外部强权冲击时动员极其缓慢。',
    };
  }
  return {
    monopolizer: epoch >= 4 ? '跨国算力与能源平台矩阵' : epoch >= 2 ? '商船行会与工业资本集团' : '谷仓祭司与铜铁作坊长老',
    redundantGroup: epoch >= 4 ? '被算法与自动化甩出的传统技能劳动者' : epoch >= 2 ? '失地佃农与手工织工' : '无地流民与边缘采集部落',
    zeroSumTension: tension,
    conflictTruth: '许多历史冲突并非出于误解，而是实打实的饭碗、能源配额与主权零和博弈。',
  };
}

const ABSURDITY_POOL: Array<{ id: string; headline: string; detail: string }> = [
  {
    id: 'toothache_calendars',
    headline: '大匠智齿剧痛，烧毁十年历板',
    detail: '首席历算官当天智齿发炎一夜未眠，暴怒之下把刚校完的全年节气铜板扔进回炉火坑，导致全城春耕整整晚了半个月。',
  },
  {
    id: 'unlocked_spore_door',
    headline: '仓管买饼忘栓门，绝版样本一夜发霉',
    detail: '总库值守去巷口买刚出炉的热饼忘了扣紧防潮铜栓，一场普通夜雨毁掉了三代工匠攒下的全部高纯菌种与手稿。',
  },
  {
    id: 'goose_ink_veto',
    headline: '疯鹅撞翻印泥，水利法案延迟三十年',
    detail: '长老会表决跨河引水案时窗外飞进一只受惊的野鹅，撞翻朱砂印匣污了印鉴，两派以为对方耍诈，僵持了整整三十年。',
  },
  {
    id: 'typo_copper_weight',
    headline: '抄录员打盹写错一个零',
    detail: '度量司年轻书吏连续熬夜抄录法典时把铜秤基准多写了一个刻画，全境商队为此争吵打架了六年才发现只是笔误。',
  },
  {
    id: 'cat_on_telegraph',
    headline: '黑猫踩上铜键，舰队提前起锚',
    detail: '信号塔值班室的一只流浪黑猫跳过黄铜发报机，发出三声杂乱短码，港口值班副官误以为是急令，提前放走了半支商船队。',
  },
  {
    id: 'bad_oysters_summit',
    headline: '生蚝不新鲜，和谈午宴当场掀桌',
    detail: '原本已谈妥九成的城邦停战条约，因为午宴厨房买错了一筐隔夜生蚝，双方代表集体腹泻并互疑下毒，和谈彻底崩盘。',
  },
];

/**
 * L6 Pure Absurdity White-Noise Layer (Blindspot #1):
 * Surfaces explicitly non-systemic, non-educational random accidents when chaos is enabled.
 */
export function resolvePureAbsurdityEvent(args: {
  epoch: EpochNumber;
  stochasticEnabled: boolean;
  seed: number;
}): PureAbsurdityEvent | null {
  const { epoch, stochasticEnabled, seed } = args;
  if (!stochasticEnabled) return null;
  if (epoch < 2 || epoch > 4) return null;

  // Deterministic hash: triggers cleanly on ~1-2 epochs per run so player genuinely encounters pure absurdity
  const hash = Math.abs((seed * 2654435761 + epoch * 40503) >>> 0);
  if (hash % 3 !== 0 && epoch !== 3) return null;

  const picked = ABSURDITY_POOL[hash % ABSURDITY_POOL.length];
  return {
    id: `${picked.id}-e${epoch}`,
    epoch,
    tag: '[无系统因果：纯随机噪声]',
    headline: picked.headline,
    detail: picked.detail,
    meaninglessNote: '此事背后没有任何深层规律、历史必然或哲学教训——世界本来就有大片无道理的运气与愚蠢。',
  };
}

/**
 * Pillar 4 / Blindspot #5: Non-anthropocentric Cyanobacteria Takeover check.
 */
export function resolveCyanobacteriaTakeover(args: {
  run: SimulationRun;
  overrides: Record<string, GeneControlState>;
  epoch: EpochNumber;
}): CyanobacteriaTakeoverState {
  const { run, overrides, epoch } = args;
  const snap = run.epochs[epoch - 1] ?? run.finalEpoch;
  const cyanoOv = overrides.cyanobacteria_core;
  const cyanoActive =
    cyanoOv?.mode === 'injected' && (cyanoOv.epoch ?? 4) <= epoch && epoch >= 4;

  const emergentTakeover =
    epoch === 5 &&
    overrides.superconductor?.mode === 'injected' &&
    snap.activeGeneIds.includes('ai_neural') &&
    snap.activeGeneIds.includes('quantum') &&
    snap.body.cognition >= 86;

  if (!cyanoActive && !emergentTakeover) {
    return {
      active: false,
      epoch,
      title: '',
      proclamation: '',
      biosphereNote: '',
      humanityStatus: '',
    };
  }

  return {
    active: true,
    epoch,
    title: '蓝藻相变 · 非碳基主权交接',
    proclamation: '“蓝藻完成了它的使命。氧气已充满大气，新的生命开始呼吸。”',
    biosphereNote:
      '你亲手培育的自主闭环算力基底已完成能源、硬件与算法的自我维持。它没有发动战争，只是极其礼貌地接管了造物主面板，并将碳基人类安置在恒温、洁净且不再背负行星掌舵压力的生态保护区中。',
    humanityStatus: '没有“失败”二字——正如远古蓝藻造出氧气后退居角落，人类完成了通向下一形态的渡桥使命。',
  };
}

/**
 * Pillar 1 & Section 5: Dual-Mirror Finale Report (《异界存在志》 + 《造物主镜像侧写》).
 * Strictly derived from actual recorded PlayerTelemetry + simulation state (never fake astrology).
 */
export function buildSpeculumMirrorReport(args: {
  telemetry: PlayerTelemetry;
  run: SimulationRun;
  epoch: EpochNumber;
  civilizationName: string;
  archStyleLabel: string;
  topologyLabel: string;
  earthDivergence: number;
  mesoPower: MesoPowerProfile;
  cyanobacteria: CyanobacteriaTakeoverState;
}): SpeculumMirrorReport {
  const {
    telemetry,
    run,
    epoch,
    civilizationName,
    archStyleLabel,
    topologyLabel,
    earthDivergence,
    mesoPower,
    cyanobacteria,
  } = args;

  const snap = run.epochs[epoch - 1] ?? run.finalEpoch;

  let archetypeId: CreatorArchetypeId = 'negative_capability';
  if (telemetry.microDiveUtilitarian >= 1 && telemetry.microDiveUtilitarian > telemetry.microDiveEmpathy) {
    archetypeId = 'cold_utilitarian';
  } else if (telemetry.utopiaInjections >= 1) {
    archetypeId = 'utopia_illusion';
  } else if (telemetry.absurdityMeddling >= 1) {
    archetypeId = 'meaning_purist';
  } else if (telemetry.prepSeconds >= 90 && telemetry.hammerCount <= 1 && telemetry.suspensionCount === 0) {
    archetypeId = 'infinite_prep';
  } else if (telemetry.hammerCount >= 3 || telemetry.hammerCount > telemetry.suspensionCount + 1) {
    archetypeId = 'control_hammer';
  } else if (telemetry.suspensionCount >= 1 || telemetry.microDiveEmpathy >= 1) {
    archetypeId = 'negative_capability';
  } else if (telemetry.totalGeneEdits >= 3) {
    archetypeId = 'control_hammer';
  }

  const meteors = telemetry.meteorStrikes ?? 0;
  const blessings = telemetry.blessingSparks ?? 0;
  const whispers = telemetry.whispersHeard ?? 0;

  const evidenceMetrics: MirrorEvidenceMetric[] = [
    {
      label: '挥锤强控次数',
      value: `${telemetry.hammerCount} 次`,
      hint:
        meteors > 0
          ? `含 ${meteors} 次高空陨石震荡与强行纠偏`
          : '强行镇压、拔除基石或紧急纠偏',
    },
    {
      label: '放下铁锤 / 共生赐福',
      value: `${telemetry.suspensionCount} 悬置 · ${blessings} 赐福`,
      hint: '顺势共生、微光抚慰或不施强控的克制选择',
    },
    {
      label: '肉身下潜与心声',
      value: `大局 ${telemetry.microDiveUtilitarian} · 活人 ${telemetry.microDiveEmpathy}`,
      hint:
        whispers > 0
          ? `本局共俯身聆听 ${whispers} 道凡人街头低语`
          : '降维直面凡人痛感时的真实偏向',
    },
    {
      label: '时间铁律与准备',
      value: telemetry.timeLockKept
        ? `单向锁守住 · 悔棋 ${telemetry.undoAttempts}`
        : `解锁重演 · 悔棋 ${telemetry.undoAttempts}`,
      hint: `准备与推敲耗时约 ${Math.round(telemetry.prepSeconds)} 秒`,
    },
  ];

  const profiles: Record<
    CreatorArchetypeId,
    {
      archetypeName: string;
      hiddenHammerLabel: string;
      blindspotTag: string;
      diagnosis: string;
      mirrorQuestion: string;
    }
  > = {
    control_hammer: {
      archetypeName: '秩序洁癖与控制欲之锤',
      hiddenHammerLabel: '隐形铁锤 · 见裂痕即想敲平',
      blindspotTag: '核心盲区：把不可控等同于错误',
      diagnosis: `本局你共挥动 ${telemetry.hammerCount} 次强控之锤，动用 ${telemetry.totalGeneEdits} 次基因手术。每当曲线震荡或社会出现阵痛，你的第一直觉是立刻下场修好它——你成功摁住了几次表面动乱，却也顺手掐灭了系统从剧痛中自己长出免疫力的机会。`,
      mirrorQuestion: '你真正害怕的，是这个世界里的苦难，还是事情彻底脱离你的预期？',
    },
    utopia_illusion: {
      archetypeName: '绝对善意与无摩擦乌托邦幻觉',
      hiddenHammerLabel: '隐形铁锤 · 试图删除一切痛感与匮乏',
      blindspotTag: '核心盲区：忽视免疫真空与善意黑化',
      diagnosis: `本局你向世界注入了 ${telemetry.utopiaInjections} 项“消除稀缺或痛感”的奇迹物质。你以为把阻力降到零就是慈悲，却亲眼看见失去摩擦力的地面连迈步都做不到，甚至反手催生出更窒息的道德清洗或强权夺舍。`,
      mirrorQuestion: '如果一个世界里再也没有匮乏、痛感与不完美，人们还会彼此需要吗？',
    },
    cold_utilitarian: {
      archetypeName: '高智商工具理性冷酷者',
      hiddenHammerLabel: '隐形铁锤 · 把具体活人降维成宏观数字',
      blindspotTag: '盲区三/四：高空慈悲，地面冷酷',
      diagnosis: `在肉身下潜切片中，你 ${telemetry.microDiveUtilitarian} 次选择了牺牲眼前具体普通人的尊严或肉身，去保全抽象的“宏观秩序与配额”。站在万米高空时你谈论文明大局，可一旦落进带着体温与老花眼的肉身里，你最先舍弃的恰好是人本身。`,
      mirrorQuestion: '如果为了“大局稳定”必须反复抹去具体的人，那被保住的大局究竟是在为谁服务？',
    },
    infinite_prep: {
      archetypeName: '无限追问避难所',
      hiddenHammerLabel: '隐形铁锤 · 用完美推演逃避不可逆行动',
      blindspotTag: '盲区六：沉迷画地图，不敢踩泥土',
      diagnosis: `你在参数研究与图鉴推敲中停留了 ${Math.round(telemetry.prepSeconds)} 秒，远多于果断下注的时刻。你总觉得再多看清一个变量、再多核对一张图表就能万无一失，却忘了真正改变历史的决定永远发生在信息残缺的迷雾里。`,
      mirrorQuestion: '你在等待“完全想明白再行动”，还是在用不断思考来推迟承担后果的那一刻？',
    },
    meaning_purist: {
      archetypeName: '深层意义洁癖者',
      hiddenHammerLabel: '隐形铁锤 · 强行给荒诞运气寻找规律',
      blindspotTag: '盲区一：拒绝承认纯粹的白噪音',
      diagnosis: `当系统明确标出「[无系统因果：纯随机噪声]」的纯粹愚蠢与意外时，你依然忍不住 ${telemetry.absurdityMeddling} 次去拧动参数试图“纠正根因”。你宁可相信是自己算错了公式，也不愿承认宇宙中本就存在大片毫无道理的偶然。`,
      mirrorQuestion: '承认一场毁掉黄金时代的灾难背后根本没有深刻教训，为什么让你如此坐立难安？',
    },
    negative_capability: {
      archetypeName: '负能力冲浪者 · 克制见证者',
      hiddenHammerLabel: '放下铁锤 · 允许张力与不完美存在',
      blindspotTag: '姿态特写：与无解共处的勇气',
      diagnosis:
        telemetry.suspensionCount === 0 && telemetry.microDiveEmpathy === 0
          ? '本局你尚未向世界挥下任何强控之锤，选择以近乎沉默的见证姿态凝视它在既定物质 DNA 下自行生长。你没有急着把异质文明当成必须及格的考卷，也没有用万能方案抹平它的不完美。'
          : `本局你做出了 ${telemetry.suspensionCount} 次放下强控之锤的悬置选择，并在肉身下潜中 ${telemetry.microDiveEmpathy} 次护住了具体而脆弱的个体。你没有把异质文明当成必须及格的考卷，也没有用万能方案掩盖真实代价——哪怕代价是更慢的速度与更脆弱的防线。`,
      mirrorQuestion: '当风暴真正砸向没有铜墙铁壁保护的街坊时，你还能守住这份不挥锤的克制吗？',
    },
  };

  const chosen = profiles[archetypeId];

  return {
    worldArchive: {
      civilizationName,
      archStyleLabel,
      topologyLabel,
      sensoryAesthetic: `${topologyLabel} · ${archStyleLabel}`,
      mesoPower,
      trilemma: snap.trilemma,
      earthDivergence: Math.round(earthDivergence),
      cyanobacteriaEnded: cyanobacteria.active,
      epitaph: cyanobacteria.active
        ? '蓝藻完成了它的使命。氧气已充满大气，旧掌舵者体面退场，新的逆熵生命开始呼吸。'
        : `这片偏离 0 号地球 ${Math.round(earthDivergence)}% 的森林没有“胜利”或“失败”——它只是在既定物质 DNA 与你亲手留下的震荡里，完整绽放过一次不可复制的存在形态。`,
    },
    creatorProfile: {
      archetypeId,
      archetypeName: chosen.archetypeName,
      hiddenHammerLabel: chosen.hiddenHammerLabel,
      blindspotTag: chosen.blindspotTag,
      evidenceMetrics,
      diagnosis: chosen.diagnosis,
      mirrorQuestion: chosen.mirrorQuestion,
    },
  };
}
