import type {
  BodyKey,
  CraftKey,
  DebtKey,
  DemandKey,
  EmergentStructure,
  EmergentTraitKind,
  EpochNumber,
  HormoneKey,
  StochasticEvent,
} from './types';

/** Fast, reproducible 32-bit PRNG (Mulberry32) so every Worldline Seed is 100% replayable */
export function createSeededRng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface EventTemplate {
  id: string;
  name: string;
  shortTag: string;
  category: StochasticEvent['category'];
  minEpoch: EpochNumber;
  maxEpoch: EpochNumber;
  summary: string;
  impactTag: string;
  weight: (ctx: RollContext) => number;
  apply: (ctx: RollContext) => void;
}

export interface RollContext {
  epoch: EpochNumber;
  /** 0..1 continuous physical stress from opaque/scarce optical & vessel channels */
  opticsOpacityStress: number;
  /** 0..1 continuous physical stress from inelastic/high-rigidity sealing & mobility channels */
  sealRigidityStress: number;
  maxGapDemand: DemandKey;
  crafts: Record<CraftKey, number>;
  body: Record<BodyKey, number>;
  hormones: Record<HormoneKey, number>;
  debts: Record<DebtKey, number>;
}

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v * 10) / 10));

const EVENT_POOL: EventTemplate[] = [
  {
    id: 'genius_artisan',
    name: '天才工匠顿悟',
    shortTag: '工匠顿悟',
    category: 'breakthrough',
    minEpoch: 1,
    maxEpoch: 4,
    summary: '一名跨域奇才在材料瓶颈前偶得颠覆性工艺解法，打破了既有的代偿困局。',
    impactTag: '工艺 +11 · 实证 +9',
    weight: (ctx) => 1.2 + (ctx.hormones.dop > 55 ? 0.6 : 0),
    apply: (ctx) => {
      const targetCraft: CraftKey =
        ctx.maxGapDemand === 'optics' || ctx.maxGapDemand === 'info'
          ? 'sensing'
          : ctx.maxGapDemand === 'vessel' || ctx.maxGapDemand === 'seal'
            ? 'chemistry'
            : ctx.maxGapDemand === 'transmission'
              ? 'electromagnetics'
              : 'metallurgy';
      ctx.crafts[targetCraft] = clamp(ctx.crafts[targetCraft] + 11);
      ctx.hormones.dop = clamp(ctx.hormones.dop + 9);
    },
  },
  {
    id: 'little_ice_age',
    name: '小冰期大饥荒',
    shortTag: '小冰期饥荒',
    category: 'crisis',
    minEpoch: 1,
    maxEpoch: 3,
    summary: '连续十余年的火山灰与太阳活动低谷导致粮食骤减，迫使社会收紧秩序并争夺资源。',
    impactTag: '生态债 +13 · 秩序 +8 · 扩张 +9',
    weight: (ctx) => 1.1 + (ctx.debts.eco > 40 ? 0.9 : 0),
    apply: (ctx) => {
      ctx.debts.eco = clamp(ctx.debts.eco + 13);
      ctx.hormones.cor = clamp(ctx.hormones.cor + 8);
      ctx.hormones.adr = clamp(ctx.hormones.adr + 9);
    },
  },
  {
    id: 'monsoon_route',
    name: '跨洋季风航路',
    shortTag: '季风通航',
    category: 'breakthrough',
    minEpoch: 1,
    maxEpoch: 3,
    summary: '偶然掌握的季节性洋流打通了远洋贸易，多元思想与物产涌入，大幅稀释了封闭垄断。',
    impactTag: '通达 +10 · 平权 +10 · 实证 +6',
    weight: (ctx) => 1.0 + (ctx.hormones.ser < 55 ? 0.6 : 0),
    apply: (ctx) => {
      ctx.body.reach = clamp(ctx.body.reach + 10);
      ctx.hormones.ser = clamp(ctx.hormones.ser + 10);
      ctx.hormones.dop = clamp(ctx.hormones.dop + 6);
    },
  },
  {
    id: 'alchemy_kiln_leap',
    name: '密闭窑变奇点',
    shortTag: '窑变突破',
    category: 'breakthrough',
    minEpoch: 1,
    maxEpoch: 3,
    summary: '无透明器皿的盲试炼金意外烧结出耐压复合釉料，强行加速了化工与合成材料发育。',
    impactTag: '化工 +13 · 冶金 +8 · 实证 +7',
    weight: (ctx) => 0.4 + ctx.opticsOpacityStress * 2.2,
    apply: (ctx) => {
      ctx.crafts.chemistry = clamp(ctx.crafts.chemistry + 13);
      ctx.crafts.metallurgy = clamp(ctx.crafts.metallurgy + 8);
      ctx.hormones.dop = clamp(ctx.hormones.dop + 7);
    },
  },
  {
    id: 'palace_blackbox_coup',
    name: '密室黑盒政变',
    shortTag: '黑盒政变',
    category: 'crisis',
    minEpoch: 1,
    maxEpoch: 4,
    summary: '垄断稀缺观测权与账本的祭司官僚集团发动宫廷政变，将技术验证权彻底关入黑箱。',
    impactTag: '异化债 +13 · 平权 -11 · 秩序 +9',
    weight: (ctx) => (ctx.opticsOpacityStress > 0.45 || ctx.hormones.ser < 48 ? 2.2 : 0.6),
    apply: (ctx) => {
      ctx.debts.ali = clamp(ctx.debts.ali + 13);
      ctx.hormones.ser = clamp(ctx.hormones.ser - 11);
      ctx.hormones.cor = clamp(ctx.hormones.cor + 9);
    },
  },
  {
    id: 'clockwork_guild_lock',
    name: '精密钟表行会锁死',
    shortTag: '钟表行会',
    category: 'contingency',
    minEpoch: 2,
    maxEpoch: 4,
    summary: '缺乏柔性缓冲迫使社会全面采用齿轮时刻表管理人力，精度飙升但人与人彻底原子化。',
    impactTag: '精密 +9 · 秩序 +10 · 共情 -9',
    weight: (ctx) => 0.5 + ctx.sealRigidityStress * 2.3,
    apply: (ctx) => {
      ctx.body.precision = clamp(ctx.body.precision + 9);
      ctx.hormones.cor = clamp(ctx.hormones.cor + 10);
      ctx.hormones.oxy = clamp(ctx.hormones.oxy - 9);
    },
  },
  {
    id: 'plague_charter',
    name: '大瘟疫后平权契约',
    shortTag: '瘟疫平权',
    category: 'contingency',
    minEpoch: 1,
    maxEpoch: 4,
    summary: '一场跨大陆大流行重创旧贵族阶层，劳动力稀缺倒逼出新的社会契约与对生命的敬畏。',
    impactTag: '通达 -6 · 平权 +12 · 敬畏 +10',
    weight: () => 1.0,
    apply: (ctx) => {
      ctx.body.reach = clamp(ctx.body.reach - 6);
      ctx.hormones.ser = clamp(ctx.hormones.ser + 12);
      ctx.hormones.mel = clamp(ctx.hormones.mel + 10);
    },
  },
  {
    id: 'zealot_prophet',
    name: '狂热先知布道',
    shortTag: '狂热先知',
    category: 'crisis',
    minEpoch: 2,
    maxEpoch: 5,
    summary: '极端纯洁主义运动席卷广场，将技术危机归咎于理性傲慢，加速滑向道德审判。',
    impactTag: '秩序 +11 · 敬畏 -10 · 实证 -9',
    weight: (ctx) => 0.8 + (ctx.hormones.oxy > 62 && ctx.hormones.mel < 48 ? 2.2 : 0),
    apply: (ctx) => {
      ctx.hormones.cor = clamp(ctx.hormones.cor + 11);
      ctx.hormones.mel = clamp(ctx.hormones.mel - 10);
      ctx.hormones.dop = clamp(ctx.hormones.dop - 9);
    },
  },
  {
    id: 'nomad_incursion',
    name: '边疆铁骑叩关',
    shortTag: '铁骑叩关',
    category: 'crisis',
    minEpoch: 1,
    maxEpoch: 4,
    summary: '外部强权嗅到高盈余低防卫的真空，强行撕毁边境契约并引发全社会应激军事化。',
    impactTag: '扩张 +14 · 暴力债 +12 · 威慑 +8',
    weight: (ctx) => 0.7 + (ctx.body.deterrence < 45 ? 2.1 : 0),
    apply: (ctx) => {
      ctx.hormones.adr = clamp(ctx.hormones.adr + 14);
      ctx.debts.vio = clamp(ctx.debts.vio + 12);
      ctx.body.deterrence = clamp(ctx.body.deterrence + 8);
    },
  },
  {
    id: 'lost_codex_rediscovery',
    name: '异端手稿重现',
    shortTag: '手稿重现',
    category: 'breakthrough',
    minEpoch: 2,
    maxEpoch: 5,
    summary: '被尘封的地下观测手稿意外重见天日，实证精神复兴，撬动僵化思想铁幕。',
    impactTag: '认知 +9 · 实证 +10 · 平权 +7',
    weight: (ctx) => 0.9 + (ctx.hormones.cor > 68 ? 1.4 : 0),
    apply: (ctx) => {
      ctx.body.cognition = clamp(ctx.body.cognition + 9);
      ctx.hormones.dop = clamp(ctx.hormones.dop + 10);
      ctx.hormones.ser = clamp(ctx.hormones.ser + 7);
    },
  },
  {
    id: 'geomagnetic_storm',
    name: '超级地磁风暴',
    shortTag: '地磁风暴',
    category: 'crisis',
    minEpoch: 3,
    maxEpoch: 5,
    summary: '百年一遇的太阳耀斑击穿长距离电网与传感网络，暴露了高耦合文明的脆弱底座。',
    impactTag: '认知债 +13 · 精密 -7 · 敬畏 +8',
    weight: () => 1.3,
    apply: (ctx) => {
      ctx.debts.cog = clamp(ctx.debts.cog + 13);
      ctx.body.precision = clamp(ctx.body.precision - 7);
      ctx.hormones.mel = clamp(ctx.hormones.mel + 8);
    },
  },
  {
    id: 'biosphere_awakening',
    name: '生态共生觉醒',
    shortTag: '生态觉醒',
    category: 'breakthrough',
    minEpoch: 3,
    maxEpoch: 5,
    summary: '跨代生态修复浪潮意外促成闭环代谢共识，显著缓解累积的环境与异化熵债。',
    impactTag: '生态债 -14 · 共情 +9 · 敬畏 +8',
    weight: (ctx) => 1.0 + (ctx.debts.eco > 50 ? 1.0 : 0),
    apply: (ctx) => {
      ctx.debts.eco = clamp(ctx.debts.eco - 14);
      ctx.hormones.oxy = clamp(ctx.hormones.oxy + 9);
      ctx.hormones.mel = clamp(ctx.hormones.mel + 8);
    },
  },
];

/**
 * Rolls and applies 0 or 1 context-weighted stochastic historical contingency event for the epoch.
 */
export function rollEpochStochasticEvent(
  ctx: RollContext,
  rng: () => number,
  usedEventIds: Set<string>,
): StochasticEvent | null {
  // ~82% chance per era to experience a notable historical contingency (quiet eras happen too!)
  if (rng() > 0.82) return null;

  const candidates = EVENT_POOL.filter(
    (ev) =>
      ctx.epoch >= ev.minEpoch &&
      ctx.epoch <= ev.maxEpoch &&
      !usedEventIds.has(ev.id),
  );
  if (candidates.length === 0) return null;

  const weighted = candidates.map((ev) => ({
    ev,
    w: Math.max(0.05, ev.weight(ctx)),
  }));
  const totalW = weighted.reduce((sum, x) => sum + x.w, 0);
  let pick = rng() * totalW;
  let chosen = weighted[weighted.length - 1].ev;
  for (const item of weighted) {
    pick -= item.w;
    if (pick <= 0) {
      chosen = item.ev;
      break;
    }
  }

  usedEventIds.add(chosen.id);
  chosen.apply(ctx);

  return {
    id: chosen.id,
    epoch: ctx.epoch,
    name: chosen.name,
    shortTag: chosen.shortTag,
    category: chosen.category,
    summary: chosen.summary,
    impactTag: chosen.impactTag,
  };
}

interface StructureTemplate {
  id: string;
  name: string;
  shortName: string;
  traitKind: EmergentTraitKind;
  minEpoch: EpochNumber;
  maxEpoch: EpochNumber;
  triggerReason: string;
  summary: string;
  impactTag: string;
  persistNote: string;
  weight: (ctx: RollContext) => number;
  applyImmediate: (ctx: RollContext) => void;
  applyPersist: (ctx: Omit<RollContext, 'epoch' | 'opticsOpacityStress' | 'sealRigidityStress' | 'maxGapDemand'>) => void;
}

const EMERGENT_STRUCTURE_POOL: StructureTemplate[] = [
  {
    id: 'bronze_camera_obscura',
    name: '青铜暗箱观测廊',
    shortName: '青铜暗箱廊',
    traitKind: 'mechanical',
    minEpoch: 1,
    maxEpoch: 3,
    triggerReason: '光学与透明容器缺口催生针孔成像与抛物铜镜工坊',
    summary: '工匠群体在无玻璃条件下自发筑起巨型青铜暗箱廊道，以针孔投影和抛物面镜重构观测权。',
    impactTag: '传感 +10 · 秩序 +6 · 异化 +5',
    persistNote: '后续纪元持续提升传感精度，但微幅推高观测垄断异化。',
    weight: (ctx) => (ctx.opticsOpacityStress > 0.45 ? 3.0 : ctx.maxGapDemand === 'optics' ? 1.8 : 0.4),
    applyImmediate: (ctx) => {
      ctx.crafts.sensing = clamp(ctx.crafts.sensing + 10);
      ctx.hormones.cor = clamp(ctx.hormones.cor + 6);
      ctx.debts.ali = clamp(ctx.debts.ali + 5);
    },
    applyPersist: (ctx) => {
      ctx.crafts.sensing = clamp(ctx.crafts.sensing + 3);
      ctx.debts.ali = clamp(ctx.debts.ali + 2);
    },
  },
  {
    id: 'acoustic_resonance_array',
    name: '声学共鸣回音阵',
    shortName: '声学回音阵',
    traitKind: 'mystic',
    minEpoch: 1,
    maxEpoch: 4,
    triggerReason: '视觉与信息通道受阻，文明转向青铜声波阵列与共鸣塔传递知识',
    summary: '城市群沿河谷建起巨型青铜号角与地下共鸣腔，将声波频谱化作全境信息总线。',
    impactTag: '传感 +9 · 编码 +8 · 实证 +7',
    persistNote: '后续纪元持续滋养编码与实证直觉。',
    weight: (ctx) => (ctx.opticsOpacityStress > 0.45 || ctx.maxGapDemand === 'info' ? 2.5 : 0.7),
    applyImmediate: (ctx) => {
      ctx.crafts.sensing = clamp(ctx.crafts.sensing + 9);
      ctx.crafts.coding = clamp(ctx.crafts.coding + 8);
      ctx.hormones.dop = clamp(ctx.hormones.dop + 7);
    },
    applyPersist: (ctx) => {
      ctx.crafts.coding = clamp(ctx.crafts.coding + 3);
      ctx.hormones.dop = clamp(ctx.hormones.dop + 2);
    },
  },
  {
    id: 'mycelial_courier_net',
    name: '地下孢子真菌网',
    shortName: '孢子真菌网',
    traitKind: 'organic',
    minEpoch: 1,
    maxEpoch: 4,
    triggerReason: '缺乏柔性陆路缓冲，社会意外驯化地下荧光菌丝与生物信使廊道',
    summary: '避开刚性轮轨桎梏，聚落间培育出互惠共生的地下菌丝传感与营养物流网络。',
    impactTag: '通达 +9 · 共情 +8 · 生态债 -7',
    persistNote: '后续纪元持续缓解生态熵债并温和维持社会共情。',
    weight: (ctx) => (ctx.sealRigidityStress > 0.45 || ctx.maxGapDemand === 'mobility' ? 2.6 : 0.9),
    applyImmediate: (ctx) => {
      ctx.body.reach = clamp(ctx.body.reach + 9);
      ctx.hormones.oxy = clamp(ctx.hormones.oxy + 8);
      ctx.debts.eco = clamp(ctx.debts.eco - 7);
    },
    applyPersist: (ctx) => {
      ctx.debts.eco = clamp(ctx.debts.eco - 3);
      ctx.hormones.oxy = clamp(ctx.hormones.oxy + 2);
    },
  },
  {
    id: 'clockwork_bureaucracy',
    name: '发条差分官僚殿',
    shortName: '差分官僚殿',
    traitKind: 'mechanical',
    minEpoch: 2,
    maxEpoch: 4,
    triggerReason: '刚性纪律与精密调度压力溢出，催生巨型水力齿轮算表殿堂',
    summary: '全城政务被编入巨型青铜差分齿轮阵列，效率暴增却令个体彻底沦为时刻表刻痕。',
    impactTag: '编码 +11 · 精密 +8 · 共情 -8',
    persistNote: '后续纪元持续拉高精密与秩序，但蚕食共情。',
    weight: (ctx) => (ctx.sealRigidityStress > 0.45 || ctx.hormones.cor > 62 ? 2.8 : 0.7),
    applyImmediate: (ctx) => {
      ctx.crafts.coding = clamp(ctx.crafts.coding + 11);
      ctx.body.precision = clamp(ctx.body.precision + 8);
      ctx.hormones.oxy = clamp(ctx.hormones.oxy - 8);
      ctx.hormones.cor = clamp(ctx.hormones.cor + 6);
    },
    applyPersist: (ctx) => {
      ctx.body.precision = clamp(ctx.body.precision + 3);
      ctx.hormones.oxy = clamp(ctx.hormones.oxy - 2);
    },
  },
  {
    id: 'geothermal_salt_spire',
    name: '地热盐晶蓄能塔',
    shortName: '盐晶蓄能塔',
    traitKind: 'hypertech',
    minEpoch: 2,
    maxEpoch: 5,
    triggerReason: '能源与生态压强并存，工匠直接凿穿地壳建立熔盐热循环尖塔',
    summary: '深井熔盐相变塔意外提前成型，为高能耗工坊提供了近乎清洁的恒定底荷热流。',
    impactTag: '生能 +12 · 代谢 +7 · 生态债 -10',
    persistNote: '后续纪元持续削减生态熵债并抬升基础代谢。',
    weight: (ctx) => (ctx.debts.eco > 32 || ctx.maxGapDemand === 'energy' ? 2.2 : 0.8),
    applyImmediate: (ctx) => {
      ctx.crafts.bioenergy = clamp(ctx.crafts.bioenergy + 12);
      ctx.body.metabolism = clamp(ctx.body.metabolism + 7);
      ctx.debts.eco = clamp(ctx.debts.eco - 10);
    },
    applyPersist: (ctx) => {
      ctx.debts.eco = clamp(ctx.debts.eco - 4);
      ctx.body.metabolism = clamp(ctx.body.metabolism + 2);
    },
  },
  {
    id: 'clandestine_scriptorium',
    name: '地下修会密录库',
    shortName: '修会密录库',
    traitKind: 'mystic',
    minEpoch: 1,
    maxEpoch: 4,
    triggerReason: '高压秩序下异端学者转入地下窑洞，编纂可复现的实证密录',
    summary: '被表层禁令压制的技艺与手稿在地下修会网络中暗流涌动，默默保留着文明火种。',
    impactTag: '实证 +11 · 平权 +8 · 认知 +7',
    persistNote: '后续纪元持续对抗思想僵化，稳定输送实证与平权。',
    weight: (ctx) => (ctx.hormones.cor > 60 || ctx.hormones.ser < 46 ? 2.4 : 0.7),
    applyImmediate: (ctx) => {
      ctx.hormones.dop = clamp(ctx.hormones.dop + 11);
      ctx.hormones.ser = clamp(ctx.hormones.ser + 8);
      ctx.body.cognition = clamp(ctx.body.cognition + 7);
    },
    applyPersist: (ctx) => {
      ctx.hormones.dop = clamp(ctx.hormones.dop + 3);
      ctx.hormones.ser = clamp(ctx.hormones.ser + 2);
    },
  },
  {
    id: 'biomech_graft_foundry',
    name: '血肉义体缝合坊',
    shortName: '义体缝合坊',
    traitKind: 'organic',
    minEpoch: 2,
    maxEpoch: 5,
    triggerReason: '缺乏弹性高分子材料，高密闭需求迫使文明转向生物肌腱与软骨嫁接',
    summary: '用活性韧带与甲壳膜取代橡胶密封圈，诞生了令人敬畏又战栗的半生物机械工艺流派。',
    impactTag: '精密 +9 · 异化债 +10 · 敬畏 -6',
    persistNote: '后续纪元持续提升精密，但加深伦理异化债。',
    weight: (ctx) => (ctx.sealRigidityStress > 0.45 || ctx.maxGapDemand === 'seal' ? 2.4 : 0.5),
    applyImmediate: (ctx) => {
      ctx.body.precision = clamp(ctx.body.precision + 9);
      ctx.debts.ali = clamp(ctx.debts.ali + 10);
      ctx.hormones.mel = clamp(ctx.hormones.mel - 6);
    },
    applyPersist: (ctx) => {
      ctx.body.precision = clamp(ctx.body.precision + 2);
      ctx.debts.ali = clamp(ctx.debts.ali + 3);
    },
  },
  {
    id: 'tidal_astrolabe_observatory',
    name: '星象潮汐历算台',
    shortName: '潮汐历算台',
    traitKind: 'mystic',
    minEpoch: 1,
    maxEpoch: 3,
    triggerReason: '自然敬畏与早期实证共振，催生巨石水运天文潮汐协同仪',
    summary: '沿海城邦联手筑起巨型潮汐水钟与黄铜星盘，让整个大陆的农时与航运同频呼吸。',
    impactTag: '认知 +8 · 敬畏 +10 · 实证 +6',
    persistNote: '后续纪元持续增强对自然边界的敬畏与认知稳态。',
    weight: (ctx) => (ctx.hormones.mel >= 50 ? 1.6 : 0.8),
    applyImmediate: (ctx) => {
      ctx.body.cognition = clamp(ctx.body.cognition + 8);
      ctx.hormones.mel = clamp(ctx.hormones.mel + 10);
      ctx.hormones.dop = clamp(ctx.hormones.dop + 6);
    },
    applyPersist: (ctx) => {
      ctx.hormones.mel = clamp(ctx.hormones.mel + 3);
      ctx.body.cognition = clamp(ctx.body.cognition + 2);
    },
  },
  {
    id: 'obsidian_guild_commune',
    name: '黑曜熔炉共治会',
    shortName: '熔炉共治会',
    traitKind: 'mechanical',
    minEpoch: 1,
    maxEpoch: 3,
    triggerReason: '冶金工匠行会自发联合，以开源炉谱瓦解贵族矿脉垄断',
    summary: '独立冶金工坊结成扁平互助联盟，公开高炉配比与锻造工艺，迅速扩张了民间技术基座。',
    impactTag: '冶金 +10 · 平权 +10 · 扩张 -5',
    persistNote: '后续纪元持续滋养冶金工艺与平权土壤。',
    weight: (ctx) => 1.1 + (ctx.hormones.ser >= 48 ? 0.6 : 0.2),
    applyImmediate: (ctx) => {
      ctx.crafts.metallurgy = clamp(ctx.crafts.metallurgy + 10);
      ctx.hormones.ser = clamp(ctx.hormones.ser + 10);
      ctx.hormones.adr = clamp(ctx.hormones.adr - 5);
    },
    applyPersist: (ctx) => {
      ctx.crafts.metallurgy = clamp(ctx.crafts.metallurgy + 3);
      ctx.hormones.ser = clamp(ctx.hormones.ser + 2);
    },
  },
  {
    id: 'phantom_signal_shrine',
    name: '电离噪声神谕坛',
    shortName: '电离神谕坛',
    traitKind: 'mystic',
    minEpoch: 3,
    maxEpoch: 5,
    triggerReason: '电磁与认知过载超出集体消化能力，催生把无线电噪声奉为天启的仪轨结构',
    summary: '高耸的铜丝天线阵被改建成半科学半仪轨的神谕圣殿，民众在静噪脉冲中寻求集体意义。',
    impactTag: '认知债 +10 · 敬畏 +9 · 秩序 +6',
    persistNote: '后续纪元持续放大认知熵债，但维系敬畏边界。',
    weight: (ctx) => (ctx.debts.cog > 25 ? 2.1 : 0.9),
    applyImmediate: (ctx) => {
      ctx.debts.cog = clamp(ctx.debts.cog + 10);
      ctx.hormones.mel = clamp(ctx.hormones.mel + 9);
      ctx.hormones.cor = clamp(ctx.hormones.cor + 6);
    },
    applyPersist: (ctx) => {
      ctx.debts.cog = clamp(ctx.debts.cog + 3);
      ctx.hormones.mel = clamp(ctx.hormones.mel + 2);
    },
  },
  {
    id: 'atmospheric_kelp_towers',
    name: '大气固碳藻林塔',
    shortName: '固碳藻林塔',
    traitKind: 'organic',
    minEpoch: 3,
    maxEpoch: 5,
    triggerReason: '重工业烟霾倒逼城市外围自发演化出巨型垂直藻类固碳生物塔',
    summary: '千座透明与陶土交织的垂直蓝藻森林拔地而起，将工业废气直接转化为生物质燃料与清氧。',
    impactTag: '生态债 -14 · 生能 +10 · 共情 +7',
    persistNote: '后续纪元持续清除生态熵债，显著延长文明稳态寿命。',
    weight: (ctx) => (ctx.debts.eco > 35 ? 2.5 : 1.0),
    applyImmediate: (ctx) => {
      ctx.debts.eco = clamp(ctx.debts.eco - 14);
      ctx.crafts.bioenergy = clamp(ctx.crafts.bioenergy + 10);
      ctx.hormones.oxy = clamp(ctx.hormones.oxy + 7);
    },
    applyPersist: (ctx) => {
      ctx.debts.eco = clamp(ctx.debts.eco - 5);
      ctx.hormones.oxy = clamp(ctx.hormones.oxy + 2);
    },
  },
  {
    id: 'micro_replicator_hive',
    name: '自复制微厂蜂群',
    shortName: '自复制微厂',
    traitKind: 'hypertech',
    minEpoch: 4,
    maxEpoch: 5,
    triggerReason: '高精密与编码算力共振，意外跨过自主微组装临界点',
    summary: '无需人工干预的自组装微纳工坊在城市地下迅速繁衍，产能爆炸却令劳动价值骤然空心化。',
    impactTag: '精密 +12 · 代谢 +9 · 异化债 +12',
    persistNote: '后续纪元持续推高产能与社会异化张力。',
    weight: (ctx) => (ctx.crafts.coding > 45 || ctx.body.precision > 55 ? 2.3 : 0.9),
    applyImmediate: (ctx) => {
      ctx.body.precision = clamp(ctx.body.precision + 12);
      ctx.body.metabolism = clamp(ctx.body.metabolism + 9);
      ctx.debts.ali = clamp(ctx.debts.ali + 12);
    },
    applyPersist: (ctx) => {
      ctx.body.metabolism = clamp(ctx.body.metabolism + 3);
      ctx.debts.ali = clamp(ctx.debts.ali + 4);
    },
  },
];

const STRUCTURE_LOOKUP = new Map<string, StructureTemplate>(
  EMERGENT_STRUCTURE_POOL.map((s) => [s.id, s]),
);

/**
 * Applies ongoing gentle evolutionary drift from all previously emerged random structures.
 */
export function applyPersistentStructuresDrift(
  accumulated: EmergentStructure[],
  crafts: Record<CraftKey, number>,
  body: Record<BodyKey, number>,
  hormones: Record<HormoneKey, number>,
  debts: Record<DebtKey, number>,
): void {
  for (const st of accumulated) {
    const tpl = STRUCTURE_LOOKUP.get(st.id);
    if (tpl) {
      tpl.applyPersist({ crafts, body, hormones, debts });
    }
  }
}

/**
 * Rolls and materializes 0 or 1 context-weighted stochastic Emergent Structure in the current epoch.
 */
export function rollEpochEmergentStructure(
  ctx: RollContext,
  rng: () => number,
  usedStructureIds: Set<string>,
): EmergentStructure | null {
  // ~76% chance per era for an anomalous/emergent structure to crystallize during evolution
  if (rng() > 0.76) return null;

  const candidates = EMERGENT_STRUCTURE_POOL.filter(
    (s) =>
      ctx.epoch >= s.minEpoch &&
      ctx.epoch <= s.maxEpoch &&
      !usedStructureIds.has(s.id),
  );
  if (candidates.length === 0) return null;

  const weighted = candidates.map((s) => ({
    s,
    w: Math.max(0.05, s.weight(ctx)),
  }));
  const totalW = weighted.reduce((sum, x) => sum + x.w, 0);
  let pick = rng() * totalW;
  let chosen = weighted[weighted.length - 1].s;
  for (const item of weighted) {
    pick -= item.w;
    if (pick <= 0) {
      chosen = item.s;
      break;
    }
  }

  usedStructureIds.add(chosen.id);
  chosen.applyImmediate(ctx);

  return {
    id: chosen.id,
    epoch: ctx.epoch,
    name: chosen.name,
    shortName: chosen.shortName,
    traitKind: chosen.traitKind,
    triggerReason: chosen.triggerReason,
    summary: chosen.summary,
    impactTag: chosen.impactTag,
    persistNote: chosen.persistNote,
  };
}

