import type {
  EpochNumber,
  GeneControlState,
  SimulationRun,
} from './types';
import type { MonumentArchetype } from '../scene/scrollChoreographer';
import type { CulturalEvolutionProfile } from '../scene/culturalEvolutionModel';

// ============================================================
// 1. PURE AMORAL 6-AXIS STRUCTURAL TRAIT GENOME
// ============================================================

export type TopologyTraitId =
  | 'point_core'
  | 'capillary_mesh'
  | 'nested_shell'
  | 'nomadic_spores'
  | 'vertical_spire';

export type MetabolismTraitId =
  | 'flash_burn'
  | 'minimal_hibernation'
  | 'waste_scavenger'
  | 'parasitic_siphon'
  | 'tidal_pulse';

export type MediumTraitId =
  | 'optical_prism'
  | 'acoustic_resonance'
  | 'chemical_biofilm'
  | 'somatic_pain'
  | 'mechanical_rack'
  | 'em_lattice';

export type MembraneTraitId =
  | 'semipermeable_filter'
  | 'absolute_shell'
  | 'engulf_assimilate'
  | 'spore_diffuse';

export type RhythmTraitId =
  | 'slow_crystallize'
  | 'pulse_fission'
  | 'mimetic_drift'
  | 'atavistic_wake';

export type WildcardAnomalyId =
  | 'neural_resonance'
  | 'living_epidermis'
  | 'non_euclidean_acoustics'
  | 'bloodline_craft_memory'
  | 'non_diurnal_star_calendar'
  | 'tensegrity_levitation';

export interface TraitAxisValue<T extends string = string> {
  id: T;
  label: string;
  shortTag: string;
}

export interface TraitGenome {
  topology: TraitAxisValue<TopologyTraitId>;
  metabolism: TraitAxisValue<MetabolismTraitId>;
  medium: TraitAxisValue<MediumTraitId>;
  membrane: TraitAxisValue<MembraneTraitId>;
  rhythm: TraitAxisValue<RhythmTraitId>;
  wildcard: TraitAxisValue<WildcardAnomalyId> | null;
}

export const TOPOLOGY_POOL: TraitAxisValue<TopologyTraitId>[] = [
  { id: 'point_core', label: '点状圣核', shortTag: '圣核' },
  { id: 'capillary_mesh', label: '毛细网格', shortTag: '毛细' },
  { id: 'nested_shell', label: '层叠壳层', shortTag: '层壳' },
  { id: 'nomadic_spores', label: '游牧孢群', shortTag: '孢群' },
  { id: 'vertical_spire', label: '垂直尖塔', shortTag: '尖塔' },
];

export const METABOLISM_POOL: TraitAxisValue<MetabolismTraitId>[] = [
  { id: 'flash_burn', label: '暴燃提取', shortTag: '暴燃' },
  { id: 'minimal_hibernation', label: '极简休眠', shortTag: '休眠' },
  { id: 'waste_scavenger', label: '废债食腐', shortTag: '食腐' },
  { id: 'parasitic_siphon', label: '寄生虹吸', shortTag: '虹吸' },
  { id: 'tidal_pulse', label: '周期潮汐', shortTag: '潮汐' },
];

export const MEDIUM_POOL: TraitAxisValue<MediumTraitId>[] = [
  { id: 'optical_prism', label: '光学棱镜', shortTag: '棱镜' },
  { id: 'acoustic_resonance', label: '声波共振', shortTag: '声律' },
  { id: 'chemical_biofilm', label: '化学菌膜', shortTag: '菌膜' },
  { id: 'somatic_pain', label: '躯体痛觉', shortTag: '体魄' },
  { id: 'mechanical_rack', label: '机械齿轨', shortTag: '齿轨' },
  { id: 'em_lattice', label: '电磁晶格', shortTag: '晶格' },
];

export const MEMBRANE_POOL: TraitAxisValue<MembraneTraitId>[] = [
  { id: 'semipermeable_filter', label: '半透过滤', shortTag: '半透' },
  { id: 'absolute_shell', label: '绝对硬壳', shortTag: '硬壳' },
  { id: 'engulf_assimilate', label: '吞噬同化', shortTag: '吞噬' },
  { id: 'spore_diffuse', label: '孢子溢散', shortTag: '溢散' },
];

export const RHYTHM_POOL: TraitAxisValue<RhythmTraitId>[] = [
  { id: 'slow_crystallize', label: '缓慢结晶', shortTag: '缓晶' },
  { id: 'pulse_fission', label: '脉冲裂变', shortTag: '裂变' },
  { id: 'mimetic_drift', label: '拟态演化', shortTag: '拟态' },
  { id: 'atavistic_wake', label: '返祖苏醒', shortTag: '返祖' },
];

export const WILDCARD_POOL: TraitAxisValue<WildcardAnomalyId>[] = [
  { id: 'neural_resonance', label: '群体神经谐振', shortTag: '神经谐振' },
  { id: 'living_epidermis', label: '活体自愈表皮', shortTag: '活体表皮' },
  { id: 'non_euclidean_acoustics', label: '非欧声学拓扑', shortTag: '非欧声腔' },
  { id: 'bloodline_craft_memory', label: '技艺血脉遗传', shortTag: '血脉铭艺' },
  { id: 'non_diurnal_star_calendar', label: '星轨非日夜历法', shortTag: '星轨历法' },
  { id: 'tensegrity_levitation', label: '张拉反重浮空', shortTag: '张拉浮空' },
];

// ============================================================
// 2. CHAOS REGIMES, 5 DEEP-TIME OPERATORS & STRUCTURES
// ============================================================

export type ChaosRegime = 'laminar_stasis' | 'edge_of_chaos' | 'chaotic_cascade';

export type ChaosOperator =
  | 'spawn'
  | 'collision_fusion'
  | 'hypertrophic_takeover'
  | 'fission'
  | 'atavism'
  | 'dissolution';

export interface BoundedEffectDsl {
  negentropyDelta: number;
  complexityDelta: number;
  plasticityDelta: number;
  affinityNote: string;
}

export interface ChaoticStructureEvent {
  id: string;
  epoch: EpochNumber;
  sequenceIndex: number;
  operator: ChaosOperator;
  operatorLabel: string;
  name: string;
  shortName: string;
  mechanism: string;
  traits: TraitGenome;
  sourceIds: string[];
  sourceEpochs: EpochNumber[];
  accentColor: string;
  effectDsl: BoundedEffectDsl;
  enrichedByLlm?: boolean;
}

export interface ChaosEpochState {
  epoch: EpochNumber;
  chaosIndex: number;
  sandpileTension: number;
  regime: ChaosRegime;
  regimeLabel: string;
  events: ChaoticStructureEvent[];
}

// ============================================================
// 3. 4-AXIS AMORAL CULTURAL FORCE VECTOR & 4 EQUAL ANTI-ENTROPY TRACKS
// ============================================================

export interface CulturalForceVector {
  /** -100 向内修持 <-> +100 向外扩张 */
  inwardOutward: number;
  /** -100 密室秘传 <-> +100 开放实证 */
  empiricalEsoteric: number;
  /** -100 刚性秩序 <-> +100 柔性共生 */
  rigidElastic: number;
  /** -100 低熵节律 <-> +100 高燃耗散 */
  burnRhythm: number;
  hybridLabel: string | null;
}

export type AntiEntropyTrackId =
  | 'aerobic_circulation'
  | 'low_entropy_ascetic'
  | 'crystalline_freeze'
  | 'substrate_shift';

export interface AntiEntropyTrack {
  id: AntiEntropyTrackId;
  name: string;
  shortTag: string;
  principle: string;
  color: string;
}

export const ANTI_ENTROPY_TRACKS: Record<AntiEntropyTrackId, AntiEntropyTrack> = {
  aerobic_circulation: {
    id: 'aerobic_circulation',
    name: '有氧循环流',
    shortTag: '有氧循环',
    principle: '以高通量物质代谢匹配闭环排毒网络，将高燃熵债转化为持续负熵做功。',
    color: '#34D399',
  },
  low_entropy_ascetic: {
    id: 'low_entropy_ascetic',
    name: '低熵内观流',
    shortTag: '低熵内观',
    principle: '主动收缩高耗散外扩，将秩序沉淀进肉体耐受、呼吸节律与极低熵心智网络。',
    color: '#FDE68A',
  },
  crystalline_freeze: {
    id: 'crystalline_freeze',
    name: '晶格冻存流',
    shortTag: '晶格冻存',
    principle: '以精密齿轨、契约锁死或绝对边界压低热噪声与结构磨损，换取千年稳态。',
    color: '#94A3B8',
  },
  substrate_shift: {
    id: 'substrate_shift',
    name: '载体脱壳流',
    shortTag: '载体脱壳',
    principle: '跳过传统碳铁重工基底，将文明算力与建材迁移至光子、生漆、白陶或生物媒介。',
    color: '#38BDF8',
  },
};

export interface CosmicMetrics {
  /** 0..100 净抗熵力（四赛道等价热力学评估，零工业偏见） */
  negentropyScore: number;
  /** 0..100 结构复杂度（特质维度、碰撞代际、异构层深） */
  morphologicalDepth: number;
  /** 0..100 形态可塑性（高=流动可塑，低=晶格锁死，纯中性观测） */
  plasticityIndex: number;
  /** 0..100 0号地球偏离度 */
  earthDivergence: number;
  /** 首次与 0号地球分岔的纪元 */
  divergenceEpoch: EpochNumber | null;
}

export interface MirrorEpitaph {
  earthLine: string;
  mirrorLine: string;
  shortComparison: string;
  source: 'local_chaos' | 'qwen_live';
}

export interface ChaosMirrorModel {
  seed: number;
  chaosEnabled: boolean;
  culturalVector: CulturalForceVector;
  antiEntropyTrack: AntiEntropyTrack;
  epochs: ChaosEpochState[];
  activeEventsUpToEpoch: ChaoticStructureEvent[];
  latestEvent: ChaoticStructureEvent | null;
  metrics: CosmicMetrics;
  mirrorEpitaph: MirrorEpitaph;
  civilizationTitleOverride: string | null;
}

export interface QwenStructureEnrichment {
  eventId: string;
  name: string;
  mechanism: string;
  effectDsl?: {
    negentropyDelta?: number;
    complexityDelta?: number;
    plasticityDelta?: number;
    affinityNote?: string;
  };
}

export interface QwenMirrorEnrichment {
  civilizationEpithet?: string | null;
  earthMirrorEpitaph?: {
    earthLine: string;
    mirrorLine: string;
    shortComparison?: string;
  } | null;
  structureEnrichments?: QwenStructureEnrichment[];
}

// ============================================================
// 4. DETERMINISTIC SEEDED PRNG + COUPLED CHAOS MAP
// ============================================================

function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function pickFrom<T>(arr: readonly T[], u: number): T {
  const idx = Math.floor(clamp(u, 0, 0.999999) * arr.length);
  return arr[idx];
}

// ============================================================
// 5. 4-AXIS AMORAL CULTURAL VECTOR COMPUTATION
// ============================================================

export function computeCulturalForceVector(
  overrides: Record<string, GeneControlState>,
  run: SimulationRun,
  revealedEpoch: EpochNumber,
): CulturalForceVector {
  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';
  const isInj = (id: string) => overrides[id]?.mode === 'injected';

  // Baseline Earth reference sits near moderately outward (+32), empirical (+42), slightly elastic (+10), moderately high-burn (+28)
  let inwardOutward = 32;
  let empiricalEsoteric = 42;
  let rigidElastic = 10;
  let burnRhythm = 28;

  if (isOut('willow') || isOut('antibiotics')) {
    inwardOutward -= 68;
    empiricalEsoteric -= 14;
    rigidElastic += 16;
    burnRhythm -= 54;
  }
  if (isOut('compass')) {
    inwardOutward -= 58;
    empiricalEsoteric += 12;
    rigidElastic -= 8;
    burnRhythm -= 32;
  }
  if (isOut('glass')) {
    empiricalEsoteric -= 76;
    inwardOutward -= 12;
    rigidElastic -= 18;
    burnRhythm -= 8;
  }
  if (isOut('rubber')) {
    rigidElastic -= 78;
    inwardOutward += 10;
    burnRhythm += 16;
  }
  if (isOut('gunpowder')) {
    inwardOutward -= 26;
    rigidElastic -= 34;
    burnRhythm -= 28;
  }
  if (isOut('ceramic')) {
    rigidElastic += 44;
    empiricalEsoteric -= 12;
    burnRhythm -= 22;
  }
  if (isOut('copper') || isOut('silicon')) {
    empiricalEsoteric += 18;
    rigidElastic += 24;
    burnRhythm -= 40;
  }
  if (isOut('fossil') || isOut('nitrogen')) {
    inwardOutward -= 28;
    rigidElastic += 38;
    burnRhythm -= 68;
  }
  if (isOut('steel')) {
    rigidElastic += 36;
    inwardOutward -= 14;
    burnRhythm -= 24;
  }
  if (isOut('paper')) {
    empiricalEsoteric -= 48;
    rigidElastic -= 12;
  }
  if (isInj('superconductor')) {
    inwardOutward += 22;
    burnRhythm -= 26;
    rigidElastic += 14;
  }
  if (isInj('abs_weapon')) {
    inwardOutward -= 42;
    rigidElastic -= 54;
    burnRhythm -= 30;
  }
  if (isOut('agriculture')) {
    inwardOutward += 22;
    rigidElastic += 38;
    burnRhythm -= 34;
  }
  if (isOut('wheel')) {
    inwardOutward -= 26;
    rigidElastic += 18;
    burnRhythm -= 20;
  }
  if (isOut('writing')) {
    empiricalEsoteric -= 54;
    rigidElastic += 14;
  }
  if (isOut('clockwork')) {
    rigidElastic += 34;
    burnRhythm -= 22;
  }
  if (isOut('steam')) {
    burnRhythm -= 46;
    inwardOutward -= 18;
    rigidElastic += 20;
  }
  if (isOut('electricity')) {
    empiricalEsoteric -= 22;
    burnRhythm -= 36;
    rigidElastic -= 14;
  }
  if (isOut('nuclear')) {
    burnRhythm -= 18;
    inwardOutward -= 12;
    rigidElastic += 16;
  }
  if (isOut('spaceflight')) {
    inwardOutward -= 32;
    empiricalEsoteric -= 10;
  }
  if (isOut('internet')) {
    empiricalEsoteric -= 28;
    inwardOutward -= 18;
  }
  if (isOut('crispr')) {
    rigidElastic -= 14;
  }
  if (isOut('ai_neural') || isOut('quantum')) {
    empiricalEsoteric += 12;
    rigidElastic += 18;
    burnRhythm -= 24;
  }
  if (isOut('fusion')) {
    burnRhythm -= 14;
  }

  // Subtle underlying physiological noise modulation from active snapshot (purely physical background)
  const snap = run.epochs[revealedEpoch - 1] ?? run.finalEpoch;
  burnRhythm += Math.round((snap.hormones.adr - 50) * 0.22 - (snap.hormones.mel - 50) * 0.2);
  empiricalEsoteric += Math.round((snap.hormones.ser - 50) * 0.18);

  const knockedList = Object.entries(overrides)
    .filter(([id, ov]) => ov.mode === 'knocked_out' && id !== 'superconductor' && id !== 'abs_weapon' && id !== 'bio_resin')
    .map(([id]) => id);

  let hybridLabel: string | null = null;
  if (knockedList.length >= 2) {
    if (isOut('willow') && isOut('glass')) {
      hybridLabel = '盲眼听诊苦修复合态';
    } else if (isOut('willow') && isOut('compass')) {
      hybridLabel = '雪峰星轨内观复合态';
    } else if (isOut('compass') && isOut('gunpowder')) {
      hybridLabel = '大陆星象发条复合态';
    } else if (isOut('glass') && isOut('rubber')) {
      hybridLabel = '无光零曲双断复合态';
    } else if (isOut('ceramic') && (isOut('fossil') || isOut('nitrogen'))) {
      hybridLabel = '生漆潮汐低熵复合态';
    } else {
      hybridLabel = `${knockedList.length}维断口耦合态`;
    }
  }

  return {
    inwardOutward: clamp(Math.round(inwardOutward), -100, 100),
    empiricalEsoteric: clamp(Math.round(empiricalEsoteric), -100, 100),
    rigidElastic: clamp(Math.round(rigidElastic), -100, 100),
    burnRhythm: clamp(Math.round(burnRhythm), -100, 100),
    hybridLabel,
  };
}

// ============================================================
// 6. TRAIT-BIASED PROCEDURAL STRUCTURE SYNTHESIZER
// ============================================================

function synthesizeTraitGenome(
  overrides: Record<string, GeneControlState>,
  vector: CulturalForceVector,
  rand: () => number,
  parentA?: TraitGenome,
  parentB?: TraitGenome,
): TraitGenome {
  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';

  // If colliding two parents, inherit orthogonal traits from both + mutate one axis!
  if (parentA && parentB) {
    const mutateAxis = Math.floor(rand() * 5);
    const wildcard =
      parentA.wildcard ??
      parentB.wildcard ??
      (rand() < 0.42 ? pickFrom(WILDCARD_POOL, rand()) : null);
    return {
      topology: mutateAxis === 0 ? pickFrom(TOPOLOGY_POOL, rand()) : rand() < 0.5 ? parentA.topology : parentB.topology,
      metabolism: mutateAxis === 1 ? pickFrom(METABOLISM_POOL, rand()) : rand() < 0.5 ? parentA.metabolism : parentB.metabolism,
      medium: mutateAxis === 2 ? pickFrom(MEDIUM_POOL, rand()) : rand() < 0.5 ? parentA.medium : parentB.medium,
      membrane: mutateAxis === 3 ? pickFrom(MEMBRANE_POOL, rand()) : rand() < 0.5 ? parentA.membrane : parentB.membrane,
      rhythm: mutateAxis === 4 ? pickFrom(RHYTHM_POOL, rand()) : rand() < 0.5 ? parentA.rhythm : parentB.rhythm,
      wildcard,
    };
  }

  // Weighted physics-first sampling biased by material knockouts & cultural vector, while keeping wild randomness open
  let topology = pickFrom(TOPOLOGY_POOL, rand());
  if (rand() < 0.48) {
    if (isOut('compass')) topology = TOPOLOGY_POOL[0]; // 点状圣核
    else if (isOut('rubber')) topology = TOPOLOGY_POOL[2]; // 层叠壳层
    else if (isOut('steel')) topology = TOPOLOGY_POOL[1]; // 毛细网格
    else if (vector.inwardOutward < -20) topology = TOPOLOGY_POOL[4]; // 垂直尖塔
  }

  let metabolism = pickFrom(METABOLISM_POOL, rand());
  if (rand() < 0.52) {
    if (isOut('willow') || isOut('fossil') || vector.burnRhythm < -20) metabolism = METABOLISM_POOL[1]; // 极简休眠
    else if (isOut('ceramic') || isOut('nitrogen')) metabolism = METABOLISM_POOL[2]; // 废债食腐
    else if (vector.burnRhythm > 45) metabolism = METABOLISM_POOL[0]; // 暴燃提取
    else if (isOut('gunpowder')) metabolism = METABOLISM_POOL[4]; // 周期潮汐
  }

  let medium = pickFrom(MEDIUM_POOL, rand());
  if (rand() < 0.58) {
    if (isOut('willow') || isOut('antibiotics')) medium = MEDIUM_POOL[3]; // 躯体痛觉
    else if (isOut('glass') || isOut('paper')) medium = MEDIUM_POOL[1]; // 声波共振
    else if (isOut('copper') || isOut('silicon')) medium = MEDIUM_POOL[0]; // 光学棱镜
    else if (isOut('ceramic')) medium = MEDIUM_POOL[2]; // 化学菌膜
    else if (isOut('rubber') || isOut('gunpowder')) medium = MEDIUM_POOL[4]; // 机械齿轨
  }

  let membrane = pickFrom(MEMBRANE_POOL, rand());
  if (rand() < 0.45) {
    if (vector.rigidElastic < -25) membrane = MEMBRANE_POOL[1]; // 绝对硬壳
    else if (vector.rigidElastic > 25) membrane = MEMBRANE_POOL[0]; // 半透过滤
    else if (vector.inwardOutward > 35) membrane = MEMBRANE_POOL[2]; // 吞噬同化
  }

  let rhythm = pickFrom(RHYTHM_POOL, rand());
  if (rand() < 0.42) {
    if (vector.rigidElastic < -30) rhythm = RHYTHM_POOL[0]; // 缓慢结晶
    else if (vector.burnRhythm > 35) rhythm = RHYTHM_POOL[1]; // 脉冲裂变
  }

  // 26% probability of a wild cosmic-observatory anomaly affix!
  const wildcard = rand() < 0.26 ? pickFrom(WILDCARD_POOL, rand()) : null;

  return { topology, metabolism, medium, membrane, rhythm, wildcard };
}

const OPERATOR_META: Record<ChaosOperator, { label: string; color: string }> = {
  spawn: { label: '涌现', color: '#5EEAD4' },
  collision_fusion: { label: '碰撞杂交', color: '#FDE68A' },
  hypertrophic_takeover: { label: '代偿夺舍', color: '#FB923C' },
  fission: { label: '自我裂变', color: '#38BDF8' },
  atavism: { label: '返祖苏醒', color: '#C084FC' },
  dissolution: { label: '解体残骸', color: '#94A3B8' },
};

function composeStructureName(traits: TraitGenome, operator: ChaosOperator): { name: string; shortName: string } {
  const prefix = traits.medium.shortTag;
  const mid = traits.metabolism.shortTag;
  const suffix = traits.topology.shortTag;
  if (operator === 'collision_fusion') {
    const name = `${prefix}${mid}融合${suffix}`;
    return { name, shortName: `${prefix}×${suffix}` };
  }
  if (operator === 'hypertrophic_takeover') {
    const name = `${traits.membrane.shortTag}${prefix}巨构`;
    return { name, shortName: `${prefix}巨构` };
  }
  if (operator === 'fission') {
    const name = `${prefix}裂枝${suffix}`;
    return { name, shortName: `${prefix}裂枝` };
  }
  if (operator === 'atavism') {
    const name = `返祖${prefix}${suffix}`;
    return { name, shortName: `返祖${prefix}` };
  }
  if (operator === 'dissolution') {
    const name = `${mid}残骸${traits.membrane.shortTag}`;
    return { name, shortName: `${mid}残骸` };
  }
  const name = `${prefix}${mid}${suffix}`;
  return { name, shortName: `${prefix}${suffix}` };
}

function composeStructureMechanism(
  traits: TraitGenome,
  operator: ChaosOperator,
  parentNames: string[],
): string {
  const wildNote = traits.wildcard ? `并携带奇点词缀「${traits.wildcard.label}」` : '';
  const spec = `${traits.topology.label} / ${traits.metabolism.label} / ${traits.medium.label} / ${traits.membrane.label}`;
  switch (operator) {
    case 'collision_fusion':
      return `「${parentNames.join('」与「')}」在混沌相变中碰撞重排，杂交为【${spec}】复合体${wildNote}。`;
    case 'hypertrophic_takeover':
      return `局部缺口压强突破临界，【${spec}】结构反向接管社会主干代谢通道${wildNote}。`;
    case 'fission':
      return `母体「${parentNames[0] ?? '旧构'}」沿边界裂变为独立子形态【${spec}】，开启双轨演化${wildNote}。`;
    case 'atavism':
      return `早期沉寂的「${parentNames[0] ?? '古构'}」结构记忆在系统震荡中返祖苏醒，重组为【${spec}】${wildNote}。`;
    case 'dissolution':
      return `旧刚性壳层发生热力学解体，离散为【${spec}】碎屑网络并释放可塑性冗余${wildNote}。`;
    default:
      return `在临界涨落中自发凝结出【${spec}】异构体，按「${traits.rhythm.label}」节律重塑秩序${wildNote}。`;
  }
}

function computeEffectDsl(traits: TraitGenome, operator: ChaosOperator): BoundedEffectDsl {
  let negentropyDelta = 0;
  let complexityDelta = 6;
  let plasticityDelta = 0;

  if (traits.metabolism.id === 'minimal_hibernation' || traits.metabolism.id === 'waste_scavenger') {
    negentropyDelta += 5;
  } else if (traits.metabolism.id === 'tidal_pulse') {
    negentropyDelta += 3;
  } else if (traits.metabolism.id === 'flash_burn' || traits.metabolism.id === 'parasitic_siphon') {
    negentropyDelta -= 3;
  }

  if (traits.membrane.id === 'absolute_shell') {
    plasticityDelta -= 9;
  } else if (traits.membrane.id === 'spore_diffuse' || traits.membrane.id === 'semipermeable_filter') {
    plasticityDelta += 7;
  }

  if (operator === 'collision_fusion') {
    negentropyDelta += 4;
    complexityDelta += 10;
    plasticityDelta += 4;
  } else if (operator === 'hypertrophic_takeover') {
    complexityDelta += 6;
    plasticityDelta -= 8;
  } else if (operator === 'fission') {
    complexityDelta += 8;
    plasticityDelta += 6;
  } else if (operator === 'dissolution') {
    negentropyDelta -= 2;
    plasticityDelta += 12;
  } else if (operator === 'atavism') {
    complexityDelta += 7;
    negentropyDelta += 2;
  }

  if (traits.wildcard) {
    negentropyDelta += 3;
    complexityDelta += 5;
  }

  const affinityNote =
    traits.wildcard
      ? `${traits.wildcard.shortTag} · ${traits.rhythm.shortTag}`
      : `${traits.metabolism.shortTag} · ${traits.membrane.shortTag}`;

  return {
    negentropyDelta: clamp(negentropyDelta, -12, 15),
    complexityDelta: clamp(complexityDelta, 0, 20),
    plasticityDelta: clamp(plasticityDelta, -15, 15),
    affinityNote,
  };
}

// ============================================================
// 7. COUPLED CHAOS MAP + SOC SANDPILE TIMELINE ENGINE
// ============================================================

export function computeChaosTimeline(
  run: SimulationRun,
  overrides: Record<string, GeneControlState>,
  vector: CulturalForceVector,
  seed: number,
  chaosEnabled: boolean,
): ChaosEpochState[] {
  const overrideKey = Object.entries(overrides)
    .filter(([, ov]) => ov.mode !== 'default')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, ov]) => `${id}:${ov.mode}${ov.mode === 'injected' ? `@${ov.epoch}` : ''}`)
    .join('|');

  const knockedOutCount = Object.entries(overrides).filter(
    ([id, ov]) => ov.mode === 'knocked_out' && id !== 'superconductor' && id !== 'abs_weapon' && id !== 'bio_resin',
  ).length;
  const injectedCount = Object.values(overrides).filter((ov) => ov.mode === 'injected').length;

  const initialHash = hashString(`CIV-CHAOS:${seed}:${overrideKey}`);
  const rand = createMulberry32(initialHash);

  // Coupled Logistic-Tent chaotic orbit initial point x in (0.07, 0.93) — sensitive to 1-gene perturbation!
  let x = 0.07 + ((initialHash % 8600) / 10000);
  // SOC Sandpile Tension T in [0..100]: starts higher when material knockouts create immediate structural shear
  let tension = clamp(18 + knockedOutCount * 14 + injectedCount * 18 + Math.round(rand() * 14), 8, 72);

  const activePool: ChaoticStructureEvent[] = [];
  const archivedPool: ChaoticStructureEvent[] = [];
  const epochStates: ChaosEpochState[] = [];

  for (let i = 0; i < 5; i++) {
    const ep = (i + 1) as EpochNumber;
    const snap = run.epochs[i] ?? run.finalEpoch;

    if (!chaosEnabled) {
      epochStates.push({
        epoch: ep,
        chaosIndex: 0.12,
        sandpileTension: Math.round(clamp(12 + knockedOutCount * 8, 8, 34)),
        regime: 'laminar_stasis',
        regimeLabel: '层流稳态',
        events: [],
      });
      continue;
    }

    // Iterate Coupled Logistic-Tent Map 3 micro-steps per epoch so small initial differences diverge chaotically
    const peakDebt = Math.max(snap.debts.eco, snap.debts.ali, snap.debts.cog, snap.debts.vio);
    const gapStress = snap.maxGap.value / 100;
    const r = 3.86 + clamp(gapStress * 0.09 + (peakDebt / 100) * 0.04, 0, 0.13);

    for (let k = 0; k < 3; k++) {
      const logistic = r * x * (1 - x);
      const tent = x < 0.5 ? 1.94 * x : 1.94 * (1 - x);
      x = clamp(0.68 * logistic + 0.32 * tent, 0.015, 0.985);
    }

    // Accumulate SOC Sandpile Tension from material gap pressure, oxidation debt, and enzyme phase flips
    const tensionGain =
      14 +
      gapStress * 26 +
      (peakDebt > 55 ? (peakDebt - 55) * 0.55 : 0) +
      snap.enzymeEvents.length * 16 +
      knockedOutCount * 5;
    tension = clamp(tension + tensionGain, 5, 100);

    // Combine chaotic orbit x with normalized SOC sandpile criticality to determine regime!
    // Designed so across E1..E5 timelines genuinely alternate between calm laminar plateaus (0 events)
    // and sudden chaotic cascades (2-3 chained structural reconfigurations)!
    const rawChaos = clamp(0.56 * x + 0.44 * (tension / 100) + (rand() - 0.5) * 0.12, 0.04, 0.99);
    const chaosIndex = Number(rawChaos.toFixed(2));

    let regime: ChaosRegime = 'laminar_stasis';
    let regimeLabel = '层流稳态';
    let targetMutations = 0;

    if (chaosIndex >= 0.72) {
      regime = 'chaotic_cascade';
      regimeLabel = '混沌雪崩';
      targetMutations = chaosIndex >= 0.84 ? 3 : 2;
    } else if (chaosIndex >= 0.35) {
      regime = 'edge_of_chaos';
      regimeLabel = '临界边缘';
      targetMutations = 1;
    }

    const events: ChaoticStructureEvent[] = [];

    for (let seq = 0; seq < targetMutations; seq++) {
      // Choose operator based on history & regime
      let operator: ChaosOperator = 'spawn';
      const opRoll = rand();

      if (activePool.length === 0) {
        operator = knockedOutCount > 0 && opRoll < 0.42 ? 'hypertrophic_takeover' : 'spawn';
      } else if (regime === 'chaotic_cascade') {
        if (seq === 0 && activePool.length >= 2 && opRoll < 0.46) {
          operator = 'collision_fusion';
        } else if (seq === 0 && opRoll < 0.75) {
          operator = 'fission';
        } else if (seq === 1 && activePool.length >= 2 && opRoll < 0.58) {
          operator = 'collision_fusion';
        } else if (archivedPool.length > 0 && opRoll < 0.78) {
          operator = 'atavism';
        } else if (opRoll < 0.9) {
          operator = 'hypertrophic_takeover';
        } else {
          operator = 'dissolution';
        }
      } else {
        // edge_of_chaos: 1 focused evolution
        if (activePool.length >= 2 && opRoll < 0.36) {
          operator = 'collision_fusion';
        } else if (knockedOutCount > 0 && opRoll < 0.62) {
          operator = 'hypertrophic_takeover';
        } else if (opRoll < 0.82) {
          operator = 'spawn';
        } else {
          operator = 'fission';
        }
      }

      let sourceIds: string[] = [];
      let sourceEpochs: EpochNumber[] = [];
      let parentNames: string[] = [];
      let traits: TraitGenome;

      if (operator === 'collision_fusion' && activePool.length >= 2) {
        const idxA = Math.floor(rand() * activePool.length);
        const pA = activePool.splice(idxA, 1)[0];
        const idxB = Math.floor(rand() * activePool.length);
        const pB = activePool.splice(idxB, 1)[0];
        archivedPool.push(pA, pB);
        sourceIds = [pA.id, pB.id];
        sourceEpochs = [pA.epoch, pB.epoch];
        parentNames = [pA.shortName, pB.shortName];
        traits = synthesizeTraitGenome(overrides, vector, rand, pA.traits, pB.traits);
      } else if (operator === 'fission' && activePool.length >= 1) {
        const parent = activePool[activePool.length - 1];
        sourceIds = [parent.id];
        sourceEpochs = [parent.epoch];
        parentNames = [parent.shortName];
        traits = synthesizeTraitGenome(overrides, vector, rand, parent.traits, synthesizeTraitGenome(overrides, vector, rand));
      } else if (operator === 'atavism' && archivedPool.length >= 1) {
        const idx = Math.floor(rand() * archivedPool.length);
        const ancient = archivedPool[idx];
        sourceIds = [ancient.id];
        sourceEpochs = [ancient.epoch];
        parentNames = [ancient.shortName];
        traits = {
          ...ancient.traits,
          rhythm: RHYTHM_POOL[3], // 返祖苏醒
          wildcard: ancient.traits.wildcard ?? (rand() < 0.45 ? pickFrom(WILDCARD_POOL, rand()) : null),
        };
      } else if (operator === 'dissolution' && activePool.length >= 1) {
        const dissolved = activePool.shift()!;
        archivedPool.push(dissolved);
        sourceIds = [dissolved.id];
        sourceEpochs = [dissolved.epoch];
        parentNames = [dissolved.shortName];
        traits = {
          ...dissolved.traits,
          membrane: MEMBRANE_POOL[3], // 孢子溢散
          metabolism: METABOLISM_POOL[2], // 废债食腐
        };
      } else {
        traits = synthesizeTraitGenome(overrides, vector, rand);
      }

      const { name, shortName } = composeStructureName(traits, operator);
      const mechanism = composeStructureMechanism(traits, operator, parentNames);
      const effectDsl = computeEffectDsl(traits, operator);
      const opMeta = OPERATOR_META[operator];

      const ev: ChaoticStructureEvent = {
        id: `chaos-e${ep}-${seq}`,
        epoch: ep,
        sequenceIndex: seq,
        operator,
        operatorLabel: opMeta.label,
        name,
        shortName,
        mechanism,
        traits,
        sourceIds,
        sourceEpochs,
        accentColor: opMeta.color,
        effectDsl,
      };

      events.push(ev);
      if (operator !== 'dissolution') {
        activePool.push(ev);
      }
      if (activePool.length > 4) {
        const oldest = activePool.shift();
        if (oldest) archivedPool.push(oldest);
      }
    }

    // Vent SOC sandpile tension after eruption so subsequent eras can fall back into laminar stillness!
    if (regime === 'chaotic_cascade') {
      tension = clamp(tension - (44 + targetMutations * 9), 8, 60);
    } else if (regime === 'edge_of_chaos') {
      tension = clamp(tension - 20, 10, 75);
    } else {
      // Laminar stasis slowly banks tension without mutating
      tension = clamp(tension + 4, 12, 86);
    }

    epochStates.push({
      epoch: ep,
      chaosIndex,
      sandpileTension: Math.round(tension),
      regime,
      regimeLabel,
      events,
    });
  }

  return epochStates;
}

// ============================================================
// 8. 4 EQUAL ANTI-ENTROPY TRACKS & AMORAL COSMIC METRICS
// ============================================================

export function resolveAntiEntropyTrack(
  overrides: Record<string, GeneControlState>,
  vector: CulturalForceVector,
  activeArchetype: MonumentArchetype,
  cultural: CulturalEvolutionProfile,
): AntiEntropyTrack {
  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';

  if (
    isOut('willow') ||
    isOut('antibiotics') ||
    isOut('fossil') ||
    isOut('nitrogen') ||
    cultural.ethosId === 'somatic_ascetic' ||
    cultural.ethosId === 'bio_tidal' ||
    (vector.burnRhythm <= -26 && vector.inwardOutward <= -18)
  ) {
    return ANTI_ENTROPY_TRACKS.low_entropy_ascetic;
  }

  if (
    activeArchetype === 'iron_fossil_wall' ||
    activeArchetype === 'cold_hive_rail' ||
    isOut('gunpowder') ||
    isOut('rubber') ||
    vector.rigidElastic <= -34
  ) {
    return ANTI_ENTROPY_TRACKS.crystalline_freeze;
  }

  if (
    isOut('copper') ||
    isOut('silicon') ||
    isOut('ceramic') ||
    isOut('steel') ||
    cultural.ethosId === 'photonic_mind' ||
    cultural.ethosId === 'lacquer_alchemy' ||
    cultural.ethosId === 'ceramic_sail'
  ) {
    return ANTI_ENTROPY_TRACKS.substrate_shift;
  }

  return ANTI_ENTROPY_TRACKS.aerobic_circulation;
}

function buildLocalMirrorEpitaph(
  overrides: Record<string, GeneControlState>,
  cultural: CulturalEvolutionProfile,
  track: AntiEntropyTrack,
  latestEvent: ChaoticStructureEvent | null,
  earthDivergence: number,
): MirrorEpitaph {
  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';
  const isInj = (id: string) => overrides[id]?.mode === 'injected';

  if (earthDivergence <= 8 && !latestEvent) {
    return {
      earthLine: '0号地球：五脉基石齐备，沿实证科学、化石暴燃与硅基互联爬升。',
      mirrorLine: '本镜像：与现实地球轨迹高度重合，正以有氧循环稳态消化代谢熵债。',
      shortComparison: '与0号地球基准轨同步演进',
      source: 'local_chaos',
    };
  }

  if (isOut('willow') && isOut('glass')) {
    return {
      earthLine: '0号地球：光学显微与化学药理联手外包躯体病痛，走向高耗工业医疗。',
      mirrorLine: '本镜像：失明且无药，文明转向声学听诊与肉体自律，在极低熵内观中重塑心智。',
      shortComparison: '地球外包医药视觉 ↔ 镜像听诊炼体',
      source: 'local_chaos',
    };
  }

  if (isOut('willow') || isOut('antibiotics')) {
    return {
      earthLine: '0号地球：柳树水杨酸与抗生素将生存外包给化学药片，推高人口与物质耗散。',
      mirrorLine: '本镜像：无化学止痛托底，文明把肉体锻炼与神经呼吸锻造成低熵活体神殿。',
      shortComparison: '地球化学医疗外扩 ↔ 镜像灵肉低熵内观',
      source: 'local_chaos',
    };
  }

  if (isOut('compass')) {
    return {
      earthLine: '0号地球：指南针开启大航海与海权殖民，以跨洋掠夺加速全球资本汇流。',
      mirrorLine: '本镜像：远洋沦为禁忌，文明向大陆运河与青铜浑天星象深耕低战乱几何秩序。',
      shortComparison: '地球海权跨洋扩张 ↔ 镜像大陆星穹定疆',
      source: 'local_chaos',
    };
  }

  if (isOut('gunpowder')) {
    return {
      earthLine: '0号地球：黑火药夷平城堡，催生民族国家总动员与热兵器工业化浪潮。',
      mirrorLine: '本镜像：无爆轰破城，城邦在扭簧飞轮与骑士契约中结晶出精密发条联邦。',
      shortComparison: '地球热兵器破城 ↔ 镜像发条契约稳态',
      source: 'local_chaos',
    };
  }

  if (isOut('glass')) {
    return {
      earthLine: '0号地球：廉价玻璃普及镜片与试管，平民实证科学与民主化观测随之诞生。',
      mirrorLine: '本镜像：无透明容器引发青铜听诊黑盒与金镜垄断，直至早产树脂金缮破暗。',
      shortComparison: '地球玻璃平权实证 ↔ 镜像黑盒听诊金缮',
      source: 'local_chaos',
    };
  }

  if (isOut('rubber')) {
    return {
      earthLine: '0号地球：橡胶轮胎与柔性密封缓冲震荡，支撑起高容错的自由公路城市。',
      mirrorLine: '本镜像：零弹性容错迫使文明沿刚性齿轨高度结晶，以零公差纪律对抗热磨损。',
      shortComparison: '地球柔性公路自由 ↔ 镜像刚性齿轨冻存',
      source: 'local_chaos',
    };
  }

  if (isOut('ceramic')) {
    return {
      earthLine: '0号地球：高温硬瓷与耐酸烧窑成为化学容器与绝缘体基座。',
      mirrorLine: '本镜像：无硬瓷可烧，文明转以层叠活漆与生物菌膜脱壳重构有机器物生态。',
      shortComparison: '地球硬瓷窑火工业 ↔ 镜像活漆有机脱壳',
      source: 'local_chaos',
    };
  }

  if (isOut('copper') || isOut('silicon')) {
    return {
      earthLine: '0号地球：铜缆电网与硅晶体管引爆高发热电子算力与电磁互联时代。',
      mirrorLine: '本镜像：绕开焦耳热墙，文明以棱镜光波与微流控载体完成零电阻脱壳跃迁。',
      shortComparison: '地球铜硅高热电网 ↔ 镜像纯光波导脱壳',
      source: 'local_chaos',
    };
  }

  if (isInj('superconductor') || isInj('abs_weapon')) {
    return {
      earthLine: '0号地球：技术按能源与冶金阶梯渐进解锁，在反复摩擦中试错演化。',
      mirrorLine: `本镜像：超前奇点物质击穿自然阶梯，社会以「${track.name}」重构热力学稳态。`,
      shortComparison: `地球渐进阶梯 ↔ 镜像奇点${track.shortTag}`,
      source: 'local_chaos',
    };
  }

  if (isOut('agriculture')) {
    return {
      earthLine: '0号地球：驯化谷物与梯田灌溉锁定定居城邦，并催生高密度农业帝国。',
      mirrorLine: '本镜像：无定居农耕束缚，文明以游牧穹帐、迁徙菌牧与低密度孢群维持生态弹性。',
      shortComparison: '地球定居农耕帝国 ↔ 镜像游牧孢群迁徙',
      source: 'local_chaos',
    };
  }

  if (isOut('wheel')) {
    return {
      earthLine: '0号地球：轮轴与车舆铺平大道，催生平原轮式物流与旋转机械工业。',
      mirrorLine: '本镜像：缺乏轮式传动，文明筑起石阶山城、高空索道与密织水运舟楫网。',
      shortComparison: '地球轮轴平原公路 ↔ 镜像阶梯山城水网',
      source: 'local_chaos',
    };
  }

  if (isOut('writing')) {
    return {
      earthLine: '0号地球：文字账本把经验固化为文献，撑起官僚文书与跨代科学积累。',
      mirrorLine: '本镜像：无书面符号，知识全部编织进声律剧场、结绳器物与师徒体悟口诀。',
      shortComparison: '地球文书符号帝国 ↔ 镜像声律结绳口传',
      source: 'local_chaos',
    };
  }

  if (isOut('steam')) {
    return {
      earthLine: '0号地球：蒸汽机将热能直接变为机械动力，引爆烟囱工厂与铁路狂潮。',
      mirrorLine: '本镜像：跳过黑烟热机，大陆竖起巨型风帆水车塔阵与潮汐储能工坊。',
      shortComparison: '地球蒸汽黑烟重工 ↔ 镜像风水潮汐工坊',
      source: 'local_chaos',
    };
  }

  if (isOut('electricity')) {
    return {
      earthLine: '0号地球：交流电网点亮黑夜，将能源与电磁波瞬间覆盖全球聚落。',
      mirrorLine: '本镜像：无高压电网，城市依赖黄铜气动管网、蓄力飞轮与日光反射镜塔。',
      shortComparison: '地球高压交流电网 ↔ 镜像气动飞轮光塔',
      source: 'local_chaos',
    };
  }

  if (isOut('spaceflight') || isOut('internet')) {
    return {
      earthLine: '0号地球：近地卫星与全球光纤织成行星级实时神经网，空间距离被压平。',
      mirrorLine: '本镜像：缺乏轨道视野或全球光缆，文明深耕地方自治城邦与深海潜航走廊。',
      shortComparison: '地球卫星光纤互联 ↔ 镜像孤岛自治深潜',
      source: 'local_chaos',
    };
  }

  if (isOut('quantum') || isOut('ai_neural')) {
    return {
      earthLine: '0号地球：深度神经网络与量子纠缠算力接管分子模拟与超高维认知推演。',
      mirrorLine: '本镜像：算力止步于经典边界，人类保留手艺心智与慢节奏直觉工坊抵抗异化。',
      shortComparison: '地球量子智能外包 ↔ 镜像人类直觉工坊',
      source: 'local_chaos',
    };
  }

  const structBit = latestEvent ? `并在混沌涨落中涌现「${latestEvent.shortName}」` : '';
  return {
    earthLine: '0号地球：沿标准工业五脉路径扩张，以高燃能量覆盖热力学耗散。',
    mirrorLine: `本镜像：以「${cultural.displayCivilizationName}」走入${track.name}${structBit}。`,
    shortComparison: `地球标准工业轨 ↔ 镜像${track.shortTag}分支`,
    source: 'local_chaos',
  };
}

// ============================================================
// 9. MASTER ENTRYPOINT & QWEN ENRICHMENT MERGER
// ============================================================

export function buildChaosMirrorModel(params: {
  run: SimulationRun;
  baselineRun: SimulationRun;
  overrides: Record<string, GeneControlState>;
  revealedEpoch: EpochNumber;
  activeArchetype: MonumentArchetype;
  cultural: CulturalEvolutionProfile;
  baseAntiEntropyScore: number;
  seed: number;
  chaosEnabled: boolean;
}): ChaosMirrorModel {
  const {
    run,
    baselineRun,
    overrides,
    revealedEpoch,
    activeArchetype,
    cultural,
    baseAntiEntropyScore,
    seed,
    chaosEnabled,
  } = params;

  const culturalVector = computeCulturalForceVector(overrides, run, revealedEpoch);
  const epochs = computeChaosTimeline(run, overrides, culturalVector, seed, chaosEnabled);
  const antiEntropyTrack = resolveAntiEntropyTrack(overrides, culturalVector, activeArchetype, cultural);

  const activeEventsUpToEpoch = epochs
    .filter((e) => e.epoch <= revealedEpoch)
    .flatMap((e) => e.events);
  const latestEvent = activeEventsUpToEpoch[activeEventsUpToEpoch.length - 1] ?? null;

  // Compute fair Track-Aware Negentropy Score (0..100) — no industrial bias!
  const snap = run.epochs[revealedEpoch - 1] ?? run.finalEpoch;
  const peakDebt = Math.max(snap.debts.eco, snap.debts.ali, snap.debts.cog, snap.debts.vio);
  const dslNegDelta = activeEventsUpToEpoch.reduce((sum, ev) => sum + ev.effectDsl.negentropyDelta, 0);

  let trackAdjustment = 0;
  if (antiEntropyTrack.id === 'low_entropy_ascetic') {
    // Low-dissipation ascetic civilizations earn substantial thermodynamic credit for low burn & low debt!
    const lowBurnBonus = Math.max(0, Math.round((-culturalVector.burnRhythm) * 0.22));
    const lowDebtBonus = Math.max(0, Math.round((68 - peakDebt) * 0.25));
    trackAdjustment = 10 + lowBurnBonus + lowDebtBonus;
  } else if (antiEntropyTrack.id === 'substrate_shift') {
    trackAdjustment = 8 + Math.max(0, Math.round((72 - snap.debts.eco) * 0.22));
  } else if (antiEntropyTrack.id === 'crystalline_freeze') {
    trackAdjustment = 4 + Math.max(0, Math.round((65 - snap.debts.vio) * 0.18));
  } else {
    trackAdjustment = snap.oxidationEvents.some((o) => o.fork === 'aerobic_leap') ? 6 : 0;
  }

  const negentropyScore = clamp(
    Math.round(baseAntiEntropyScore + trackAdjustment + clamp(dslNegDelta, -14, 18)),
    12,
    99,
  );

  // Morphological Depth (0..100): trait diversity + chaos fusion generations + institutional richness
  const uniqueMedia = new Set(activeEventsUpToEpoch.map((e) => e.traits.medium.id)).size;
  const uniqueTopos = new Set(activeEventsUpToEpoch.map((e) => e.traits.topology.id)).size;
  const fusionCount = activeEventsUpToEpoch.filter((e) => e.operator === 'collision_fusion').length;
  const wildcardCount = activeEventsUpToEpoch.filter((e) => e.traits.wildcard !== null).length;
  const dslCompDelta = activeEventsUpToEpoch.reduce((sum, ev) => sum + ev.effectDsl.complexityDelta, 0);
  const morphologicalDepth = clamp(
    Math.round(
      26 +
        revealedEpoch * 7 +
        uniqueMedia * 6 +
        uniqueTopos * 5 +
        fusionCount * 9 +
        wildcardCount * 8 +
        (cultural.isHybrid ? 12 : 0) +
        Math.min(20, dslCompDelta * 0.45),
    ),
    18,
    99,
  );

  // Plasticity Index (0..100): high = fluid & adaptive, low = crystallized & locked (strictly amoral!)
  const dslPlastDelta = activeEventsUpToEpoch.reduce((sum, ev) => sum + ev.effectDsl.plasticityDelta, 0);
  const silencedPenalty = snap.silencedGeneIds.length * 10;
  const plasticityIndex = clamp(
    Math.round(
      52 +
        culturalVector.rigidElastic * 0.34 +
        (activeArchetype === 'iron_fossil_wall' ? -32 : 0) +
        (activeArchetype === 'cold_hive_rail' ? -22 : 0) +
        dslPlastDelta -
        silencedPenalty,
    ),
    6,
    98,
  );

  // 0号地球偏离度 (0..100%) & exact first divergence epoch
  const knockedOutEntries = Object.entries(overrides).filter(
    ([id, ov]) => ov.mode === 'knocked_out' && id !== 'superconductor' && id !== 'abs_weapon' && id !== 'bio_resin',
  );
  const injectedEntries = Object.entries(overrides).filter(([, ov]) => ov.mode === 'injected');
  const baseVector = { inwardOutward: 32, empiricalEsoteric: 42, rigidElastic: 10, burnRhythm: 28 };
  const vectorDistance =
    (Math.abs(culturalVector.inwardOutward - baseVector.inwardOutward) +
      Math.abs(culturalVector.empiricalEsoteric - baseVector.empiricalEsoteric) +
      Math.abs(culturalVector.rigidElastic - baseVector.rigidElastic) +
      Math.abs(culturalVector.burnRhythm - baseVector.burnRhythm)) /
    4;

  const baseSnap = baselineRun.epochs[revealedEpoch - 1] ?? baselineRun.finalEpoch;
  const craftDivergence =
    Math.abs((snap.crafts.sensing ?? 0) - (baseSnap.crafts.sensing ?? 0)) +
    Math.abs((snap.crafts.metallurgy ?? 0) - (baseSnap.crafts.metallurgy ?? 0)) +
    Math.abs((snap.crafts.chemistry ?? 0) - (baseSnap.crafts.chemistry ?? 0));

  const hasMaterialChange = knockedOutEntries.length > 0 || injectedEntries.length > 0;
  const hasEnzymeChange = run.epochs.some(
    (e) => e.epoch <= revealedEpoch && e.enzymeEvents.length > 0,
  );

  let earthDivergence = 0;
  if (!hasMaterialChange && !hasEnzymeChange && !chaosEnabled) {
    earthDivergence = 0;
  } else {
    earthDivergence = clamp(
      Math.round(
        knockedOutEntries.length * 24 +
          injectedEntries.length * 34 +
          (hasEnzymeChange ? 18 : 0) +
          (hasMaterialChange ? vectorDistance * 0.42 : 0) +
          Math.min(18, craftDivergence * 0.2) +
          activeEventsUpToEpoch.length * (hasMaterialChange ? 4 : 3),
      ),
      0,
      99,
    );
  }

  // First divergence epoch vs Earth 0
  let divergenceEpoch: EpochNumber | null = null;
  if (hasMaterialChange) {
    // Earliest knocked out or injected epoch
    let minEp: EpochNumber = 5;
    for (const [id, ov] of injectedEntries) {
      if (ov.mode === 'injected' && ov.epoch < minEp) minEp = ov.epoch;
      void id;
    }
    for (const [id] of knockedOutEntries) {
      const unlockBase = (baselineRun.unlockedAtEpoch[id] ?? 1) as EpochNumber;
      if (unlockBase < minEp) minEp = unlockBase;
    }
    divergenceEpoch = minEp <= revealedEpoch ? minEp : null;
  } else if (hasEnzymeChange) {
    const firstEz = run.epochs.find((e) => e.epoch <= revealedEpoch && e.enzymeEvents.length > 0);
    divergenceEpoch = firstEz ? firstEz.epoch : null;
  } else if (activeEventsUpToEpoch.length > 0) {
    divergenceEpoch = activeEventsUpToEpoch[0].epoch;
  }

  const mirrorEpitaph = buildLocalMirrorEpitaph(
    overrides,
    cultural,
    antiEntropyTrack,
    latestEvent,
    earthDivergence,
  );

  return {
    seed,
    chaosEnabled,
    culturalVector,
    antiEntropyTrack,
    epochs,
    activeEventsUpToEpoch,
    latestEvent,
    metrics: {
      negentropyScore,
      morphologicalDepth,
      plasticityIndex,
      earthDivergence,
      divergenceEpoch,
    },
    mirrorEpitaph,
    civilizationTitleOverride: null,
  };
}

/**
 * Pure merger that safely applies bounded Qwen LLM enrichments on top of the local Chaos Mirror Model.
 */
export function applyQwenMirrorEnrichment(
  model: ChaosMirrorModel,
  enrichment: QwenMirrorEnrichment | null | undefined,
): ChaosMirrorModel {
  if (!enrichment) return model;

  const structMap = new Map<string, QwenStructureEnrichment>();
  if (Array.isArray(enrichment.structureEnrichments)) {
    for (const item of enrichment.structureEnrichments) {
      if (item && typeof item.eventId === 'string' && typeof item.name === 'string') {
        structMap.set(item.eventId, item);
      }
    }
  }

  let extraNegDelta = 0;
  let extraCompDelta = 0;
  let extraPlastDelta = 0;

  const nextEpochs: ChaosEpochState[] = model.epochs.map((epState) => ({
    ...epState,
    events: epState.events.map((ev) => {
      const patch = structMap.get(ev.id);
      if (!patch) return ev;
      const cleanName = patch.name.trim().slice(0, 14) || ev.name;
      const cleanMech = (patch.mechanism || ev.mechanism).trim().slice(0, 120);
      const negD =
        typeof patch.effectDsl?.negentropyDelta === 'number'
          ? clamp(Math.round(patch.effectDsl.negentropyDelta), -12, 15)
          : ev.effectDsl.negentropyDelta;
      const compD =
        typeof patch.effectDsl?.complexityDelta === 'number'
          ? clamp(Math.round(patch.effectDsl.complexityDelta), 0, 20)
          : ev.effectDsl.complexityDelta;
      const plastD =
        typeof patch.effectDsl?.plasticityDelta === 'number'
          ? clamp(Math.round(patch.effectDsl.plasticityDelta), -15, 15)
          : ev.effectDsl.plasticityDelta;

      extraNegDelta += negD - ev.effectDsl.negentropyDelta;
      extraCompDelta += compD - ev.effectDsl.complexityDelta;
      extraPlastDelta += plastD - ev.effectDsl.plasticityDelta;

      return {
        ...ev,
        name: cleanName,
        shortName: cleanName.slice(0, 7),
        mechanism: cleanMech,
        effectDsl: {
          negentropyDelta: negD,
          complexityDelta: compD,
          plasticityDelta: plastD,
          affinityNote: (patch.effectDsl?.affinityNote || ev.effectDsl.affinityNote).trim().slice(0, 24),
        },
        enrichedByLlm: true,
      };
    }),
  }));

  const activeIds = new Set(model.activeEventsUpToEpoch.map((e) => e.id));
  const nextActiveEvents = nextEpochs.flatMap((ep) => ep.events).filter((ev) => activeIds.has(ev.id));
  const nextLatest = nextActiveEvents[nextActiveEvents.length - 1] ?? null;

  const nextEpitaph: MirrorEpitaph =
    enrichment.earthMirrorEpitaph?.earthLine && enrichment.earthMirrorEpitaph?.mirrorLine
      ? {
          earthLine: enrichment.earthMirrorEpitaph.earthLine.trim().slice(0, 90),
          mirrorLine: enrichment.earthMirrorEpitaph.mirrorLine.trim().slice(0, 90),
          shortComparison: (
            enrichment.earthMirrorEpitaph.shortComparison ||
            model.mirrorEpitaph.shortComparison
          )
            .trim()
            .slice(0, 42),
          source: 'qwen_live',
        }
      : model.mirrorEpitaph;

  const nextTitle =
    typeof enrichment.civilizationEpithet === 'string' && enrichment.civilizationEpithet.trim().length >= 3
      ? enrichment.civilizationEpithet.trim().slice(0, 16)
      : model.civilizationTitleOverride;

  return {
    ...model,
    epochs: nextEpochs,
    activeEventsUpToEpoch: nextActiveEvents,
    latestEvent: nextLatest,
    metrics: {
      ...model.metrics,
      negentropyScore: clamp(Math.round(model.metrics.negentropyScore + extraNegDelta), 12, 99),
      morphologicalDepth: clamp(Math.round(model.metrics.morphologicalDepth + extraCompDelta * 0.5), 18, 99),
      plasticityIndex: clamp(Math.round(model.metrics.plasticityIndex + extraPlastDelta * 0.5), 6, 98),
    },
    mirrorEpitaph: nextEpitaph,
    civilizationTitleOverride: nextTitle,
  };
}
