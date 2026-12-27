import {
  BASE_GENES,
  CRAFT_META,
  DEBT_DEMAND_WEIGHTS,
  DEBT_META,
  DEMAND_CRAFT_COUPLING,
  DEMAND_META,
  ENZYME_META,
  EPOCH_META,
  HORMONE_META,
  PHENOTYPE_META,
  PRESET_EXPERIMENTS,
} from './geneCatalog';
import type {
  BodyKey,
  CraftKey,
  DebtKey,
  DemandBidResult,
  DemandKey,
  EmergentStructure,
  EnzymeEvent,
  EnzymeId,
  EpigeneticEvent,
  EpochNumber,
  EpochSnapshot,
  GeneControlState,
  GeneEvaluation,
  GeneNode,
  GreatOxidationEvent,
  HormoneKey,
  PathologyWarning,
  PhenotypeDiagnosis,
  SimulationConfig,
  SimulationRun,
  StochasticEvent,
  TrilemmaPoint,
} from './types';
import {
  applyPersistentStructuresDrift,
  createSeededRng,
  rollEpochEmergentStructure,
  rollEpochStochasticEvent,
} from './stochasticEvents';

const DEMAND_KEYS: DemandKey[] = [
  'optics',
  'vessel',
  'seal',
  'energy',
  'transmission',
  'info',
  'mobility',
  'deterrence',
];

const CRAFT_KEYS: CraftKey[] = [
  'metallurgy',
  'chemistry',
  'sensing',
  'electromagnetics',
  'coding',
  'bioenergy',
];

const BODY_KEYS: BodyKey[] = ['metabolism', 'precision', 'reach', 'cognition', 'deterrence'];
const HORMONE_KEYS: HormoneKey[] = ['dop', 'oxy', 'cor', 'adr', 'ser', 'mel'];
const DEBT_KEYS: DebtKey[] = ['eco', 'ali', 'cog', 'vio'];

export const ENGINE_CONSTANTS = {
  CROWDING_GAMMA: 2.5,
  HORMONE_REGRESSION_ALPHA: 0.65,
  CRAFT_BASE_GAIN: 28,
  CRAFT_GAP_SLOPE: 1.25,
  DEBT_PERSISTENCE: 0.72,
  DEBT_EMIT_GAIN: 66,
  DEBT_CONSUME_GAIN: 46,
  HEALTHY_HORMONE_MIN: 35,
  HEALTHY_HORMONE_MAX: 75,
  OXIDATION_THRESHOLD: 80,
} as const;

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

/**
 * 第一性原理：地理分布覆盖（单点垄断 vs 均匀平权）对社会属性与普及度的连续修正
 * 未设置 distribution 时完全保持原值，确保默认基线比特级一致。
 */
function effectiveSocialProps(gene: GeneNode, ov: GeneControlState | undefined) {
  const dist = ov?.distribution;
  if (!dist) return gene.social_props;
  if (dist === 'monopoly') {
    return {
      ...gene.social_props,
      concentration: clamp(gene.social_props.concentration + 0.45, -1, 1),
      verifiability: clamp(gene.social_props.verifiability - 0.2, -1, 1),
    };
  }
  return {
    ...gene.social_props,
    concentration: clamp(gene.social_props.concentration - 0.35, -1, 1),
    verifiability: clamp(gene.social_props.verifiability + 0.2, -1, 1),
  };
}

function effectiveAccessibility(gene: GeneNode, ov: GeneControlState | undefined): number {
  const dist = ov?.distribution;
  if (!dist) return gene.accessibility;
  if (dist === 'monopoly') {
    return Math.max(0.12, gene.accessibility * 0.85);
  }
  return Math.min(1, gene.accessibility * 1.08);
}

/**
 * 平滑渐近饱和函数（激素域）：
 * 在 [25, 75] 内保持精确线性响应，超出后按双曲正切 tanh 渐近压缩至 (3, 97)，
 * 彻底避免线性硬截断把极端场景全部拍扁到 0 或 100 而丧失区分度。
 */
export function softHormone(raw: number): number {
  if (raw > 75) {
    return round1(75 + 22 * Math.tanh((raw - 75) / 26));
  }
  if (raw < 25) {
    return round1(25 - 22 * Math.tanh((25 - raw) / 26));
  }
  return round1(raw);
}

/**
 * 平滑渐近饱和函数（熵债域）：
 * 0..72 保持线性透明积累，超过 72 后平滑渐近压缩至 98，保留 80 大氧化线以上的精细区分度。
 */
export function softDebt(raw: number): number {
  if (raw <= 0) return 0;
  if (raw <= 72) return round1(raw);
  return round1(72 + 26 * Math.tanh((raw - 72) / 30));
}

/**
 * 物理硬上限惩罚 λ_ceil(i, k) — 仅由物理标签 hard_ceilings 决定
 */
function getHardCeilingPenalty(gene: GeneNode, demand: DemandKey, epoch: EpochNumber): number {
  const tags = gene.hard_ceilings;
  if (tags.length === 0) return 0;
  let penalty = 0;

  if (epoch >= 3 && (tags.includes('LOW_TEMP') || tags.includes('NO_VACUUM'))) {
    if (demand === 'optics' || demand === 'energy' || demand === 'info') {
      penalty = Math.max(penalty, epoch >= 4 ? 0.75 : 0.45);
    }
  }
  if (tags.includes('OPAQUE') && demand === 'optics') {
    penalty = Math.max(penalty, 0.85);
  }
  if (tags.includes('NO_BLOW') && demand === 'vessel') {
    penalty = Math.max(penalty, 0.75);
  }
  if (tags.includes('UNCONTROLLED') && demand === 'energy') {
    penalty = Math.max(penalty, 0.75);
  }
  if (epoch >= 4 && tags.includes('FLAMMABLE') && demand === 'info') {
    penalty = Math.max(penalty, 0.7);
  }
  if (epoch >= 2 && tags.includes('NO_ELASTIC') && demand === 'seal') {
    penalty = Math.max(penalty, epoch >= 3 ? 0.38 : 0.24);
  }
  return penalty;
}

/**
 * 统一病理告警检测（严格使用 35 / 75 健康窗）
 */
function collectPathologies(hormones: Record<HormoneKey, number>): PathologyWarning[] {
  const warnings: PathologyWarning[] = [];
  for (const key of HORMONE_KEYS) {
    const val = hormones[key];
    const meta = HORMONE_META[key];
    if (val < ENGINE_CONSTANTS.HEALTHY_HORMONE_MIN) {
      warnings.push({
        hormone: key,
        state: 'low',
        value: val,
        label: `${meta.label}缺乏 · ${meta.lowLabel}`,
        description: meta.lowDesc,
      });
    } else if (val > ENGINE_CONSTANTS.HEALTHY_HORMONE_MAX) {
      warnings.push({
        hormone: key,
        state: 'high',
        value: val,
        label: `${meta.label}亢进 · ${meta.highLabel}`,
        description: meta.highDesc,
      });
    }
  }
  return warnings;
}

/**
 * 7 类文明表型诊断（健康标准与病理告警完全统一为 35–75）
 */
export function diagnosePhenotype(
  body: Record<BodyKey, number>,
  hormones: Record<HormoneKey, number>,
  debts: Record<DebtKey, number>,
  trilemma: TrilemmaPoint,
  triggeredEnzymesCumulative: Set<EnzymeId>,
): PhenotypeDiagnosis {
  const maxDebt = Math.max(debts.eco, debts.ali, debts.cog, debts.vio);

  // 1. 道德清洗神权体（善意黑化变异：触发纯化清洗酶 且 H_cor≥70, H_dop≤45）
  if (
    triggeredEnzymesCumulative.has('purification_purge') &&
    hormones.cor >= 70 &&
    hormones.dop <= 45
  ) {
    return { id: 'moral_theocracy', ...PHENOTYPE_META.moral_theocracy };
  }

  // 2. 精密冷血蚁巢（高智商反人格：H_dop≥65, H_cor≥75, H_oxy≤35）
  if (hormones.dop >= 65 && hormones.cor >= 75 && hormones.oxy <= 35) {
    return { id: 'cold_hive', ...PHENOTYPE_META.cold_hive };
  }

  // 3. 粗暴钢铁巨婴（反社会掠夺体：B_威慑≥70, H_adr≥75, H_mel≤35）
  if (body.deterrence >= 70 && hormones.adr >= 75 && hormones.mel <= 35) {
    return { id: 'steel_infant', ...PHENOTYPE_META.steel_infant };
  }

  // 4. 铁幕和平活化石（高存续僵化体：P_sur≥44%, H_cor≥75, H_adr≤35）
  if (
    (trilemma.sur >= 44 && hormones.cor >= 75 && hormones.adr <= 35) ||
    (triggeredEnzymesCumulative.has('iron_unifier') && hormones.cor >= 76 && hormones.adr <= 35)
  ) {
    return { id: 'iron_fossil', ...PHENOTYPE_META.iron_fossil };
  }

  // 5. 高燃癌变扩张体（表达过载：P_exp≥44%, max(E_t)≥65）
  if (trilemma.exp >= 44 && maxDebt >= 65) {
    return { id: 'cancer_expansion', ...PHENOTYPE_META.cancer_expansion };
  }

  // 6. 脆弱温室智者（低应激理想国：P_sym≥44%, H_cor≤35, B_威慑≤40）
  if (trilemma.sym >= 44 && hormones.cor <= 35 && body.deterrence <= 40) {
    return { id: 'fragile_greenhouse', ...PHENOTYPE_META.fragile_greenhouse };
  }

  // 7. 有氧跃迁共生体：与 collectPathologies 完全统一——六大激素全部严格位于 [35, 75]
  const hasAnyHormonePathology = HORMONE_KEYS.some(
    (k) =>
      hormones[k] < ENGINE_CONSTANTS.HEALTHY_HORMONE_MIN ||
      hormones[k] > ENGINE_CONSTANTS.HEALTHY_HORMONE_MAX,
  );
  if (
    trilemma.sur >= 26 &&
    trilemma.sur <= 40 &&
    trilemma.exp >= 26 &&
    trilemma.exp <= 40 &&
    trilemma.sym >= 26 &&
    trilemma.sym <= 40 &&
    maxDebt < 72 &&
    !hasAnyHormonePathology
  ) {
    return { id: 'aerobic_symbiosis', ...PHENOTYPE_META.aerobic_symbiosis };
  }

  return { id: 'evolving_transition', ...PHENOTYPE_META.evolving_transition };
}

function computeTrilemma(
  body: Record<BodyKey, number>,
  hormones: Record<HormoneKey, number>,
  debts: Record<DebtKey, number>,
): TrilemmaPoint {
  const eBar = (debts.eco + debts.ali + debts.cog + debts.vio) / 4;
  const bBar = (body.metabolism + body.precision + body.reach + body.cognition + body.deterrence) / 5;

  const vSur = Math.max(1, 0.4 * hormones.cor + 0.35 * hormones.mel + 0.25 * (100 - eBar));
  const vExp = Math.max(1, 0.4 * bBar + 0.35 * hormones.dop + 0.25 * hormones.adr);
  const vSym = Math.max(1, 0.45 * hormones.oxy + 0.35 * hormones.ser + 0.2 * (100 - hormones.adr));
  const total = vSur + vExp + vSym;

  const sur = round1((vSur / total) * 100);
  const exp = round1((vExp / total) * 100);
  const sym = round1(100 - sur - exp);
  return { sur, exp, sym };
}

interface CarryoverState {
  /** 铁幕表观封存剩余纪元（有限衰减惯性，不再永久不可逆锁死） */
  ironCurtainEpochs: number;
  /** 极高攻防比毁灭武器封存剩余纪元（销锋镝效应，有限衰减） */
  extremeWeaponSealEpochs: number;
  /** 铁幕秩序体制惯性剩余纪元（随时间衰减，可被后续扰动或变构酶撬动） */
  ironPeaceHoldEpochs: number;
  /** 纯化清洗神权体制惯性剩余纪元 */
  theocracyHoldEpochs: number;
  /** 铁腕捕食夺舍暴政惯性剩余纪元 */
  usurperHoldEpochs: number;
  /** 已演化出“有氧呼吸解毒适应”的熵债类别 */
  aerobicDetoxDebts: Set<DebtKey>;
}

function applyEnzymeTransform(
  enzymeId: EnzymeId,
  manual: boolean,
  crafts: Record<CraftKey, number>,
  body: Record<BodyKey, number>,
  hormones: Record<HormoneKey, number>,
  debts: Record<DebtKey, number>,
  maxGapDemand: DemandKey,
  carryover: CarryoverState,
): EnzymeEvent {
  const meta = ENZYME_META[enzymeId];

  if (enzymeId === 'iron_unifier') {
    hormones.adr = softHormone(Math.min(hormones.adr - 42, 30));
    hormones.cor = softHormone(Math.max(hormones.cor + 28, 90));
    hormones.mel = softHormone(hormones.mel + 22);
    hormones.ser = softHormone(hormones.ser - 16);
    debts.vio = round1(clamp(debts.vio - 35));
    carryover.ironCurtainEpochs = Math.max(carryover.ironCurtainEpochs, 2);
    carryover.extremeWeaponSealEpochs = Math.max(carryover.extremeWeaponSealEpochs, 4);
    carryover.ironPeaceHoldEpochs = Math.max(carryover.ironPeaceHoldEpochs, 4);
    return {
      enzymeId,
      name: meta.name,
      archetype: meta.archetype,
      polarityShift: meta.polarity,
      manual,
      summary: '社会止血渴求达到极值，暴力被收归唯一中枢并实施销锋镝、统度量与严法秩序。',
      epigeneticAftermath: '对高攻防比毁灭武器实施多纪元表观封存，并在未来 2 纪元沉默高扩散武装与去中心化传播基因。',
    };
  }

  if (enzymeId === 'predator_usurper') {
    hormones.ser = softHormone(hormones.ser - 45);
    hormones.oxy = softHormone(hormones.oxy - 35);
    hormones.adr = softHormone(Math.max(hormones.adr + 40, 78));
    hormones.cor = softHormone(Math.max(hormones.cor + 30, 50));
    debts.vio = softDebt(debts.vio + 28);
    carryover.usurperHoldEpochs = Math.max(carryover.usurperHoldEpochs, 2);
    return {
      enzymeId,
      name: meta.name,
      archetype: meta.archetype,
      polarityShift: meta.polarity,
      manual,
      summary: '无防卫的极致温和形成捕食套利真空，强权集团撕毁契约低成本夺舍了发达物资躯体。',
      epigeneticAftermath: '平权与共情急坠，文明在继承高躯体硬件的同时被注入暴君扩张激素。',
    };
  }

  if (enzymeId === 'purification_purge') {
    hormones.oxy = round1(20);
    hormones.dop = softHormone(Math.min(hormones.dop - 35, 36));
    hormones.cor = softHormone(Math.max(hormones.cor + 35, 76));
    hormones.ser = softHormone(hormones.ser - 22);
    debts.vio = softDebt(debts.vio + 30);
    body.cognition = round1(clamp(body.cognition * 0.75));
    carryover.theocracyHoldEpochs = Math.max(carryover.theocracyHoldEpochs, 2);
    return {
      enzymeId,
      name: meta.name,
      archetype: meta.archetype,
      polarityShift: meta.polarity,
      manual,
      summary: '高善意失去敬畏刹车，将一切不完美与异见定性为“毒瘤”，以最高尚之名爆发道德清洗。',
      epigeneticAftermath: '独立理性节点遭清除，认知带宽骤降 25%，文明陷入高压神权化断层。',
    };
  }

  if (enzymeId === 'symbiotic_accord') {
    hormones.oxy = softHormone(hormones.oxy + 16);
    hormones.ser = softHormone(hormones.ser + 14);
    hormones.cor = softHormone(hormones.cor - 14);
    hormones.adr = softHormone(hormones.adr - 18);
    debts.eco = round1(clamp(debts.eco - 22));
    debts.ali = round1(clamp(debts.ali - 24));
    body.metabolism = round1(clamp(body.metabolism * 0.9));
    body.deterrence = round1(clamp(body.deterrence * 0.84));
    carryover.aerobicDetoxDebts.add('eco');
    return {
      enzymeId,
      name: meta.name,
      archetype: meta.archetype,
      polarityShift: meta.polarity,
      manual,
      summary: '放弃自上而下的“万能之锤”，改以公地协商、慢节律水网与街坊互助化解积累的熵债。',
      epigeneticAftermath: '生态债 -22、异化债 -24 并建立长期生态自愈回路；但工业吞吐下降 10%、外部威慑下降 16%，需要更漫长的耐心。',
    };
  }

  // enlightenment_breaker
  const affinityCraft = DEMAND_META[maxGapDemand].craftAffinity;
  crafts[affinityCraft] = round1(clamp(crafts[affinityCraft] + 25));
  hormones.ser = softHormone(hormones.ser + 15);
  hormones.dop = softHormone(hormones.dop + 8);
  debts.cog = softDebt(debts.cog + 15);
  return {
    enzymeId,
    name: meta.name,
    archetype: meta.archetype,
    polarityShift: meta.polarity,
    manual,
    summary: `高实证好奇心遭遇极端「${DEMAND_META[maxGapDemand].label}」缺口压强，定点撞破物理瓶颈。`,
    epigeneticAftermath: `「${CRAFT_META[affinityCraft].label}」底层工艺跃升 +25，但旧阶层瓦解带来短期认知撕裂阵痛。`,
  };
}

/**
 * CIV-BIO v2.0 第一性原理 5 纪元推演引擎
 * 全程零基因 ID 特判：一切演化结局、表观沉默、工艺代偿与相变反转均由物质物理属性涌现算出。
 */
export function runSimulation(config: SimulationConfig): SimulationRun {
  const maxEpoch: EpochNumber = config.maxEpoch ?? 5;
  const genes = config.genes;
  const overrides = config.overrides;
  const interventions = config.interventions ?? [];
  const stochasticEnabled = Boolean(config.stochastic);
  const seed = config.seed ?? 4821;
  const rng = stochasticEnabled ? createSeededRng(seed) : null;
  const usedStochasticIds = new Set<string>();
  const usedStructureIds = new Set<string>();
  const accumulatedStructures: EmergentStructure[] = [];

  // 初始基线状态（前工业黎明前夜）
  let crafts: Record<CraftKey, number> = {
    metallurgy: 16,
    chemistry: 14,
    sensing: 12,
    electromagnetics: 10,
    coding: 12,
    bioenergy: 14,
  };

  let prevBody: Record<BodyKey, number> = {
    metabolism: 28,
    precision: 24,
    reach: 24,
    cognition: 26,
    deterrence: 26,
  };

  let hormones: Record<HormoneKey, number> = {
    dop: 52,
    oxy: 52,
    cor: 50,
    adr: 50,
    ser: 50,
    mel: 54,
  };

  let debts: Record<DebtKey, number> = {
    eco: 8,
    ali: 6,
    cog: 6,
    vio: 10,
  };

  const carryover: CarryoverState = {
    ironCurtainEpochs: 0,
    extremeWeaponSealEpochs: 0,
    ironPeaceHoldEpochs: 0,
    theocracyHoldEpochs: 0,
    usurperHoldEpochs: 0,
    aerobicDetoxDebts: new Set<DebtKey>(),
  };

  const triggeredEnzymesCumulative = new Set<EnzymeId>();
  const unlockedAtEpoch: Record<string, EpochNumber | null> = {};
  for (const g of genes) unlockedAtEpoch[g.id] = null;

  const epochs: EpochSnapshot[] = [];

  for (let tNum = 1; tNum <= maxEpoch; tNum++) {
    const t = tNum as EpochNumber;
    const epochMeta = EPOCH_META[t];
    const prevCrafts = { ...crafts };
    const epigeneticEvents: EpigeneticEvent[] = [];

    // =========================================================================
    // STEP 1: 表观遗传门控（上一纪元激素 H(t-1) 与纯物理属性开关当前 DNA）
    // =========================================================================
    const methylationActive = t > 1 && hormones.cor >= 75 && hormones.ser <= 35;
    const melInhibitActive = t > 1 && hormones.mel >= 85;
    const dopAcetylActive = t > 1 && hormones.dop >= 65;
    const adrAcetylActive = t > 1 && hormones.adr >= 65;

    const methylatedIds: string[] = [];
    const acetylatedIds: string[] = [];
    const ironSealedIds: string[] = [];

    const geneEvals: GeneEvaluation[] = [];
    const activeGenes: { gene: GeneNode; mEpi: number }[] = [];
    const newlyUnlockedIds: string[] = [];

    for (const gene of genes) {
      const ov: GeneControlState =
        overrides[gene.id] ??
        (gene.category === 'mutation' ? { mode: 'knocked_out' } : { mode: 'default' });

      if (ov.mode === 'knocked_out') {
        geneEvals.push({
          geneId: gene.id,
          name: gene.name,
          status: 'knocked_out',
          mEpi: 0,
          reqDelta: 0,
          usage: 0,
          reason: '遗传敲除',
        });
        continue;
      }

      const isInjected = ov.mode === 'injected';
      const effectiveOrigin = isInjected ? ov.epoch : gene.origin_epoch;

      if (t < effectiveOrigin) {
        geneEvals.push({
          geneId: gene.id,
          name: gene.name,
          status: 'locked_epoch',
          mEpi: 0,
          reqDelta: 0,
          usage: 0,
          reason: `需至 E${effectiveOrigin} 解锁`,
        });
        continue;
      }

      // 纯物理属性铁幕表观封存：
      // 1) 极高攻防比毁灭武器 (offense_ratio >= 0.88 且 deterrence >= 88) 受销锋镝封存
      // 2) 铁幕期内高进攻武器 (offense_ratio >= 0.72) 与高去中心化信息/传播媒介 (concentration <= -0.5) 受刀狩/封禁
      const effSoc = effectiveSocialProps(gene, ov);
      const isExistentialWeapon =
        effSoc.offense_ratio >= 0.88 && (gene.supply.deterrence ?? 0) >= 88;
      const isCurtainTarget =
        effSoc.offense_ratio >= 0.72 || effSoc.concentration <= -0.5;

      if (
        (carryover.extremeWeaponSealEpochs > 0 && isExistentialWeapon) ||
        (carryover.ironCurtainEpochs > 0 && isCurtainTarget)
      ) {
        ironSealedIds.push(gene.id);
        geneEvals.push({
          geneId: gene.id,
          name: gene.name,
          status: 'silenced_full',
          mEpi: 0,
          reqDelta: 99,
          usage: 0,
          reason: isExistentialWeapon
            ? `铁血整合酶封存高攻防比毁灭基因（剩余 ${carryover.extremeWeaponSealEpochs} 纪元）`
            : `铁幕期表观封存武装与高去中心化传播基因（剩余 ${carryover.ironCurtainEpochs} 纪元）`,
        });
        continue;
      }

      let mEpi = 1.0;
      let reqDelta = 0;
      const reasons: string[] = [];

      // 基因沉默（甲基化）
      if (methylationActive && effSoc.concentration < -0.3) {
        mEpi *= 0.4;
        reqDelta += 25;
        methylatedIds.push(gene.id);
        reasons.push('高压极权甲基化沉默 (×0.4, 门槛+25)');
      }

      if (
        melInhibitActive &&
        (gene.social_props.offense_ratio > 0.3 || gene.debt_emission.eco > 0.5)
      ) {
        reqDelta += 30;
        methylatedIds.push(gene.id);
        reasons.push('极高敬畏封锁高能/高危基因 (门槛+30)');
      }

      // 基因激活（乙酰化）— 纯属性判定：凡需工艺门槛且具备高传感/化工/编码/生能反馈的合成/前沿基因
      const hasCraftReq = Object.keys(gene.craft_req).length > 0;
      const isSyntheticEpistemicGene =
        hasCraftReq &&
        ((gene.craft_feedback.sensing ?? 0) >= 0.45 ||
          (gene.craft_feedback.chemistry ?? 0) >= 0.55 ||
          (gene.craft_feedback.coding ?? 0) >= 0.55 ||
          (gene.craft_feedback.bioenergy ?? 0) >= 0.65);

      if (dopAcetylActive && isSyntheticEpistemicGene) {
        const drop = round1(0.35 * (hormones.dop - 50));
        reqDelta -= drop;
        acetylatedIds.push(gene.id);
        reasons.push(`高实证多巴胺乙酰化激活 (门槛-${drop})`);
      }

      if (
        adrAcetylActive &&
        (gene.social_props.offense_ratio > 0.2 || (gene.craft_feedback.metallurgy ?? 0) >= 0.5)
      ) {
        const drop = round1(0.4 * (hormones.adr - 50));
        reqDelta -= drop;
        acetylatedIds.push(gene.id);
        reasons.push(`高扩张肾上腺素激活重工/军工 (门槛-${drop})`);
      }

      // 奇点突变注入免前置工艺门槛
      let craftBlockedReason = '';
      if (!isInjected) {
        for (const [ck, reqVal] of Object.entries(gene.craft_req) as [CraftKey, number][]) {
          const effectiveReq = Math.max(0, reqVal + reqDelta);
          if (crafts[ck] < effectiveReq) {
            craftBlockedReason = `${CRAFT_META[ck].short}需 ${Math.round(effectiveReq)}（当前 ${Math.round(crafts[ck])}）`;
            break;
          }
        }
      }

      if (craftBlockedReason) {
        geneEvals.push({
          geneId: gene.id,
          name: gene.name,
          status: 'locked_craft',
          mEpi: 0,
          reqDelta,
          usage: 0,
          reason: craftBlockedReason,
        });
        continue;
      }

      if (unlockedAtEpoch[gene.id] === null) {
        unlockedAtEpoch[gene.id] = t;
        newlyUnlockedIds.push(gene.id);
      }

      activeGenes.push({ gene, mEpi });
      geneEvals.push({
        geneId: gene.id,
        name: gene.name,
        status: mEpi < 1 ? 'silenced_partial' : 'active',
        mEpi,
        reqDelta,
        usage: 0,
        reason:
          reasons.length > 0
            ? reasons.join('；')
            : isInjected
              ? `E${effectiveOrigin} 奇点突变注入`
              : undefined,
      });
    }

    if (ironSealedIds.length > 0) {
      epigeneticEvents.push({
        type: 'iron_curtain_seal',
        title: '铁幕表观封存生效',
        detail: `受铁血整合酶后遗症影响，已按物理攻防比与去中心化特征沉默 ${ironSealedIds.length} 项基因。`,
        affectedGeneIds: ironSealedIds,
      });
    }
    if (carryover.ironCurtainEpochs > 0) carryover.ironCurtainEpochs -= 1;
    if (carryover.extremeWeaponSealEpochs > 0) carryover.extremeWeaponSealEpochs -= 1;

    if (methylatedIds.length > 0) {
      epigeneticEvents.push({
        type: 'methylation',
        title: '高压表观甲基化沉默',
        detail: `高压秩序与低平权抑制了 ${methylatedIds.length} 项去中心化/高能基因的表达效率。`,
        affectedGeneIds: [...new Set(methylatedIds)],
      });
    }
    if (acetylatedIds.length > 0) {
      epigeneticEvents.push({
        type: 'acetylation',
        title: '高激素乙酰化激活',
        detail: `高浓度实证多巴胺或扩张肾上腺素降低了 ${acetylatedIds.length} 项合成与重工基因的解锁门槛。`,
        affectedGeneIds: [...new Set(acetylatedIds)],
      });
    }

    // =========================================================================
    // STEP 2: 刚性需求竞标与廉价挤出效应 (γ = 2.5)
    // =========================================================================
    const usageMap: Record<string, number> = {};
    const geneGapAccum: Record<string, number> = {};
    const geneWeightSum: Record<string, number> = {};
    for (const { gene } of activeGenes) {
      usageMap[gene.id] = 0;
      geneGapAccum[gene.id] = 0;
      geneWeightSum[gene.id] = 0;
    }

    const demands: DemandBidResult[] = [];
    // 按需求通道追踪赢家材料的物理-社会特征与硬上限撞墙压强（纯第一性原理，零 ID 查表）
    const demandSocial = {} as Record<
      DemandKey,
      {
        concentration: number;
        rigidity: number;
        surplus: number;
        verifiability: number;
        offense_ratio: number;
        inelasticShare: number;
        opaqueShare: number;
        firstStrikeShare: number;
      }
    >;
    const demandDebtEmit = {} as Record<DemandKey, Record<DebtKey, number>>;
    const demandDebtConsume = {} as Record<DemandKey, Record<DebtKey, number>>;

    let gapSum = 0;
    let maxGap: { demand: DemandKey; value: number } = { demand: 'optics', value: 0 };

    for (const k of DEMAND_KEYS) {
      const required = epochMeta.demandReq[k];
      const candidates = activeGenes
        .map(({ gene, mEpi }) => {
          const baseSupply = gene.supply[k] ?? 0;
          if (baseSupply <= 0) return null;
          const ov = overrides[gene.id];
          const ceilPen = getHardCeilingPenalty(gene, k, t);
          const effAcc = effectiveAccessibility(gene, ov);
          const U = baseSupply * effAcc * mEpi * (1 - ceilPen);
          return { gene, ov, U, ceilPen };
        })
        .filter(
          (x): x is { gene: GeneNode; ov: GeneControlState; U: number; ceilPen: number } =>
            x !== null && x.U > 0,
        );

      const denom =
        candidates.reduce((acc, c) => acc + Math.pow(c.U, ENGINE_CONSTANTS.CROWDING_GAMMA), 0) +
        1e-6;
      let weightedUtility = 0;

      const dSoc = {
        concentration: 0,
        rigidity: 0,
        surplus: 0,
        verifiability: 0,
        offense_ratio: 0,
        inelasticShare: 0,
        opaqueShare: 0,
        firstStrikeShare: 0,
      };
      const dEmit: Record<DebtKey, number> = { eco: 0, ali: 0, cog: 0, vio: 0 };
      const dConsume: Record<DebtKey, number> = { eco: 0, ali: 0, cog: 0, vio: 0 };

      const shares = candidates
        .map((c) => {
          const w = Math.pow(c.U, ENGINE_CONSTANTS.CROWDING_GAMMA) / denom;
          weightedUtility += w * c.U;

          const cSoc = effectiveSocialProps(c.gene, c.ov);
          dSoc.concentration += w * cSoc.concentration;
          dSoc.rigidity += w * cSoc.rigidity;
          dSoc.surplus += w * cSoc.surplus;
          dSoc.verifiability += w * cSoc.verifiability;
          dSoc.offense_ratio += w * cSoc.offense_ratio;
          if (c.gene.hard_ceilings.includes('NO_ELASTIC')) dSoc.inelasticShare += w;
          if (
            c.gene.hard_ceilings.includes('OPAQUE') ||
            c.gene.hard_ceilings.includes('NO_BLOW')
          ) {
            dSoc.opaqueShare += w;
          }
          // 首次打击毁灭兵器份额（纯物理属性：offense_ratio > 0.85 且该通道供给 >= 85）
          if (c.gene.social_props.offense_ratio > 0.85 && (c.gene.supply[k] ?? 0) >= 85) {
            const excess = (c.gene.social_props.offense_ratio - 0.85) / 0.15;
            dSoc.firstStrikeShare += w * excess;
          }

          for (const dk of DEBT_KEYS) {
            dEmit[dk] += w * (c.gene.debt_emission[dk] ?? 0);
            dConsume[dk] += w * (c.gene.debt_consumer?.[dk] ?? 0);
          }

          return {
            geneId: c.gene.id,
            geneName: c.gene.shortName,
            effectiveUtility: round1(c.U),
            share: round1(w * 100),
            rawShare: w,
            ceilingHit: c.ceilPen > 0,
          };
        })
        .sort((a, b) => b.rawShare - a.rawShare);

      demandSocial[k] = dSoc;
      demandDebtEmit[k] = dEmit;
      demandDebtConsume[k] = dConsume;

      const satisfied = clamp(weightedUtility * 1.15);
      const gap = Math.max(0, required - satisfied);
      gapSum += gap;
      if (gap > maxGap.value) {
        maxGap = { demand: k, value: round1(gap) };
      }

      for (const s of shares) {
        usageMap[s.geneId] += s.rawShare / DEMAND_KEYS.length;
        geneGapAccum[s.geneId] += s.rawShare * gap;
        geneWeightSum[s.geneId] += s.rawShare;
      }

      demands.push({
        demand: k,
        required,
        satisfied: round1(satisfied),
        gap: round1(gap),
        shares: shares.slice(0, 4).map(({ rawShare: _r, ...rest }) => rest),
      });
    }

    const meanGap = round1(gapSum / DEMAND_KEYS.length);

    // 写回每个基因的实际表达权重 Usage(i)
    for (const ev of geneEvals) {
      if (usageMap[ev.geneId] !== undefined) {
        ev.usage = round1(usageMap[ev.geneId] * 100);
      }
    }

    // =========================================================================
    // STEP 3: 缺口压强与底层工艺代偿肥大（纯通用需求-工艺耦合矩阵，零特判）
    // =========================================================================
    const nextCrafts: Record<CraftKey, number> = { ...crafts };
    const demandByKey = Object.fromEntries(demands.map((d) => [d.demand, d])) as Record<
      DemandKey,
      DemandBidResult
    >;

    for (const m of CRAFT_KEYS) {
      let craftGain = 0;

      // 3a) 在岗材料基因的使用反馈 × 该基因面临的缺口压强
      for (const { gene } of activeGenes) {
        const fb = gene.craft_feedback[m] ?? 0;
        if (fb <= 0) continue;
        const u = usageMap[gene.id] ?? 0;
        const gBarI =
          geneWeightSum[gene.id] > 0 ? geneGapAccum[gene.id] / geneWeightSum[gene.id] : meanGap;
        craftGain +=
          u * fb * (ENGINE_CONSTANTS.CRAFT_BASE_GAIN + ENGINE_CONSTANTS.CRAFT_GAP_SLOPE * gBarI);
      }

      // 3b) 通用需求缺口-工艺工程耦合代偿：任何需求出现 > 8 的硬缺口时，按物理工程相关性肥大对应工艺
      for (const dk of DEMAND_KEYS) {
        const coupling = DEMAND_CRAFT_COUPLING[dk][m] ?? 0;
        if (coupling <= 0) continue;
        const excessGap = Math.max(0, demandByKey[dk].gap - 8);
        if (excessGap > 0) {
          craftGain += excessGap * coupling;
        }
      }

      nextCrafts[m] = round1(clamp(crafts[m] + craftGain));
    }

    const craftDeltas = {} as Record<CraftKey, number>;
    for (const m of CRAFT_KEYS) {
      craftDeltas[m] = round1(nextCrafts[m] - prevCrafts[m]);
    }
    crafts = nextCrafts;

    // =========================================================================
    // STEP 4: 双轨蛋白表达（纯物理通道耦合：社会躯体 5 维硬件 B(t) + 六大激素 H(t)）
    // =========================================================================
    const activeTotalUsage =
      activeGenes.reduce((acc, { gene }) => acc + (usageMap[gene.id] ?? 0), 0) || 1;

    // 全局加权社会属性
    let wConc = 0;
    let wRig = 0;
    let wSurp = 0;
    let wVer = 0;
    let wOff = 0;
    for (const { gene } of activeGenes) {
      const normU = (usageMap[gene.id] ?? 0) / activeTotalUsage;
      const gSoc = effectiveSocialProps(gene, overrides[gene.id]);
      wConc += normU * gSoc.concentration;
      wRig += normU * gSoc.rigidity;
      wSurp += normU * gSoc.surplus;
      wVer += normU * gSoc.verifiability;
      wOff += normU * gSoc.offense_ratio;
    }

    // 关键通道物理涌现量（零基因 ID 检查！完全由各需求赢家材料的物理属性决定）：
    // ① 机械密封/移动通道刚性：当 seal/mobility 赢家从低刚性弹性体切换为高刚性/NO_ELASTIC 材料时自然飙升
    const mechRigidity = 0.55 * demandSocial.seal.rigidity + 0.45 * demandSocial.mobility.rigidity;
    const sealGapPressure = Math.max(0, demandByKey.seal.gap - 10) / 55; // 0..~1
    const inelasticStress =
      t >= 2
        ? clamp(
            Math.max(0, mechRigidity) * 0.45 +
              demandSocial.seal.inelasticShare * 0.35 +
              sealGapPressure * 0.35,
            0,
            1,
          )
        : 0;
    const effRig = clamp(0.45 * wRig + 0.55 * mechRigidity + 0.48 * inelasticStress, -1, 1);

    // ② 光学/信息/容器认知通道垄断与透明度：当 optics/vessel 赢家切换为稀缺高集中或 OPAQUE/NO_BLOW 材料时自然恶化
    const epistemicConc =
      0.5 * demandSocial.optics.concentration +
      0.3 * demandSocial.info.concentration +
      0.2 * demandSocial.vessel.concentration;
    const epistemicVer =
      0.5 * demandSocial.optics.verifiability +
      0.3 * demandSocial.info.verifiability +
      0.2 * demandSocial.vessel.verifiability;
    const opacityStress = clamp(
      0.55 * demandSocial.optics.opaqueShare +
        0.25 * demandSocial.vessel.opaqueShare +
        Math.max(0, demandByKey.optics.gap - 12) / 70,
      0,
      1,
    );
    const effConc = clamp(0.45 * wConc + 0.55 * epistemicConc + 0.22 * opacityStress, -1, 1);
    const effVer = clamp(0.45 * wVer + 0.55 * epistemicVer - 0.2 * opacityStress, -1, 1);

    // ③ 能源/容器生存盈余与代谢缓释通道（受医药、冷链、燃料、化肥等盈余供给自然驱动）
    const bioSurplus =
      0.45 * demandSocial.energy.surplus +
      0.35 * demandSocial.vessel.surplus +
      0.2 * demandSocial.mobility.surplus;
    const effSurp = clamp(0.45 * wSurp + 0.55 * bioSurplus, -1, 1);

    // ④ 威慑/机动通道攻防收益比（任何高 offense_ratio 武器自然推高，缺失热兵器则自然回落）
    const detOffense = demandSocial.deterrence.offense_ratio;
    const mobOffense = demandSocial.mobility.offense_ratio;
    const effOff = clamp(0.42 * wOff + 0.46 * detOffense + 0.12 * mobOffense, -1, 1);

    // ⑤ 零压强免疫萎缩指数（纯连续物理观测量：低缺口 × 高全局盈余 × 低全局刚性 × 低全局进攻比）
    // 无论是室温超导、上帝材料，还是用户自创的任意高盈余温和新材料，都会自动触发同一物理定律
    const gapRelief = clamp((18 - meanGap) / 18, 0, 1);
    const surplusScore = clamp((wSurp - 0.41) / 0.34, 0, 1);
    const softnessScore = clamp((-0.02 - wRig) / 0.44, 0, 1);
    const peaceScore = clamp((0.02 - wOff) / 0.42, 0, 1);
    const abundanceAtrophyIndex =
      gapRelief > 0.2 && surplusScore > 0.2 && (softnessScore > 0.15 || peaceScore > 0.15)
        ? clamp(
            gapRelief * (0.4 * surplusScore + 0.32 * softnessScore + 0.28 * peaceScore),
            0,
            1,
          )
        : 0;

    // ⑥ 极端高攻防比威慑扩散冲击（纯由威慑通道中 offense_ratio > 0.85 的首次打击份额驱动）
    const extremeOffenseShock = clamp(demandSocial.deterrence.firstStrikeShare * 2.2, 0, 1);

    // 社会躯体 5 维硬件（零基因 ID 加成！）
    const body: Record<BodyKey, number> = {
      metabolism: round1(
        clamp(
          0.42 * demandByKey.energy.satisfied +
            0.22 * demandByKey.vessel.satisfied +
            0.24 * crafts.bioenergy +
            16 * Math.max(0, effSurp),
        ),
      ),
      precision: round1(
        clamp(
          0.35 * crafts.metallurgy +
            0.3 * crafts.sensing +
            0.2 * demandByKey.seal.satisfied +
            0.15 * crafts.chemistry,
        ),
      ),
      reach: round1(
        clamp(
          0.5 * demandByKey.mobility.satisfied +
            0.3 * demandByKey.transmission.satisfied +
            0.2 * crafts.metallurgy,
        ),
      ),
      cognition: round1(
        clamp(
          0.4 * demandByKey.info.satisfied +
            0.25 * demandByKey.optics.satisfied +
            0.2 * crafts.coding +
            0.15 * crafts.electromagnetics,
        ),
      ),
      deterrence: round1(
        clamp(
          0.58 * demandByKey.deterrence.satisfied +
            0.15 * crafts.chemistry +
            0.13 * crafts.metallurgy +
            20 * Math.max(0, detOffense) +
            18 * extremeOffenseShock -
            54 * abundanceAtrophyIndex,
        ),
      ),
    };

    // 六大激素自然回归 + 5 条第一性原理物理-社会转化律
    const reg = (prev: number) =>
      ENGINE_CONSTANTS.HORMONE_REGRESSION_ALPHA * prev +
      (1 - ENGINE_CONSTANTS.HORMONE_REGRESSION_ALPHA) * 50;

    // 工艺黑盒代偿实证项：精密传感与高压化工/冶金的高强度演进会推高务实工匠多巴胺
    const craftEmpiricism =
      0.048 * (crafts.sensing + crafts.electromagnetics - 84) +
      0.042 * Math.max(0, crafts.chemistry + crafts.metallurgy - 118);

    // 基准自然偏置修正：普通工具/常规火药并不构成病态极化，只有超出自然均衡态的物理偏斜才拉动激素偏移
    const centeredOff = effOff - 0.24;
    const centeredConc = effConc + 0.14;

    let dop =
      reg(hormones.dop) +
      10 * effVer +
      craftEmpiricism +
      11 * inelasticStress +
      11 * opacityStress * (t >= 2 ? 1 : 0.4);
    let oxy =
      reg(hormones.oxy) +
      13 * (effSurp - 0.12) -
      28 * Math.max(0, effRig) -
      14 * Math.max(0, centeredOff) -
      18 * inelasticStress;
    let cor =
      reg(hormones.cor) +
      30 * effRig +
      16 * Math.max(0, centeredConc) +
      19 * inelasticStress;
    let adr =
      reg(hormones.adr) +
      34 * centeredOff +
      12 * Math.max(0, -effSurp);
    let ser =
      reg(hormones.ser) -
      30 * centeredConc +
      7 * effVer -
      18 * opacityStress;
    let mel =
      reg(hormones.mel) -
      22 * Math.max(0, centeredOff) +
      14 * Math.max(0, -centeredOff) +
      6 * Math.max(0, -effSurp);

    // 应激副作用：高平均缺口压强 > 30 时推高焦虑秩序与扩张冲动
    if (meanGap > 30) {
      cor += 0.28 * meanGap;
      adr += 0.22 * meanGap;
      oxy -= 0.15 * (meanGap - 26);
    }

    // 零压强免疫萎缩效应（纯由 abundanceAtrophyIndex 连续驱动）
    if (abundanceAtrophyIndex > 0.08) {
      const relief = abundanceAtrophyIndex * 42;
      cor -= relief * 1.48;
      oxy += relief * 1.28;
      ser += relief * 1.08;
      mel -= relief * 1.32;
      adr -= relief * 0.72;
    }

    // 极端高攻防比威慑扩散冲击（纯由首次打击武器份额驱动）
    if (extremeOffenseShock > 0.05) {
      adr += 34 * extremeOffenseShock;
      mel -= 26 * extremeOffenseShock;
      oxy -= 14 * extremeOffenseShock;
    }

    // 巨婴效应：物理威慑远超认知承载（或跨纪元陡增），且处于高攻防比武装体制时，敬畏褪黑素锐减
    const prevBodyMean =
      (prevBody.metabolism +
        prevBody.precision +
        prevBody.reach +
        prevBody.cognition +
        prevBody.deterrence) /
      5;
    const deterrenceOverhang = body.deterrence - body.cognition;
    if (
      ((t >= 2 && body.deterrence - prevBodyMean > 24) || deterrenceOverhang > 20) &&
      (detOffense >= 0.78 || extremeOffenseShock > 0.2)
    ) {
      mel -= 18;
      adr += 16;
    }
    if (t >= 2 && body.metabolism - prevBodyMean > 22 && wSurp >= 0.55 && abundanceAtrophyIndex > 0.12) {
      mel -= 14;
      cor -= 8;
    }

    // 变构酶相变后的有限周期体制惯性（渐进衰减，而非永久硬锁死）
    if (carryover.ironPeaceHoldEpochs > 0 && extremeOffenseShock < 0.2) {
      const strength = carryover.ironPeaceHoldEpochs / 4; // 1.0 -> 0.75 -> 0.5 -> 0.25
      cor = Math.max(cor, 74 + 12 * strength);
      adr = Math.min(adr, 35 - 5 * strength);
      mel = Math.max(mel, 58 + 6 * strength);
      carryover.ironPeaceHoldEpochs -= 1;
    }

    if (carryover.theocracyHoldEpochs > 0) {
      const strength = carryover.theocracyHoldEpochs / 2;
      cor = Math.max(cor, 70 + 6 * strength);
      dop = Math.min(dop, 42 - 4 * strength);
      oxy = Math.min(oxy, 30);
      carryover.theocracyHoldEpochs -= 1;
    }

    if (carryover.usurperHoldEpochs > 0) {
      const strength = carryover.usurperHoldEpochs / 2;
      adr = Math.max(adr, 74 + 6 * strength);
      cor = Math.max(cor, 48);
      ser = Math.min(ser, 38);
      oxy = Math.min(oxy, 42);
      carryover.usurperHoldEpochs -= 1;
    }

    hormones = {
      dop: softHormone(dop),
      oxy: softHormone(oxy),
      cor: softHormone(cor),
      adr: softHormone(adr),
      ser: softHormone(ser),
      mel: softHormone(mel),
    };

    // =========================================================================
    // STEP 5: 代谢熵债累积（物理通道耦合 + 平滑饱和）与「大氧化危机」三选一分叉
    // =========================================================================
    const nextDebts: Record<DebtKey, number> = { ...debts };
    for (const d of DEBT_KEYS) {
      let globalEmit = 0;
      let globalConsume = 0;
      for (const { gene } of activeGenes) {
        const u = usageMap[gene.id] ?? 0;
        globalEmit += u * (gene.debt_emission[d] ?? 0);
        globalConsume += u * (gene.debt_consumer?.[d] ?? 0);
      }

      // 物理通道加权排放/消费（如暴力债主要由威慑通道驱动，生态债主要由能源/移动/容器驱动）
      let domainEmit = 0;
      let domainConsume = 0;
      const weights = DEBT_DEMAND_WEIGHTS[d];
      for (const [dk, w] of Object.entries(weights) as [DemandKey, number][]) {
        domainEmit += w * (demandDebtEmit[dk]?.[d] ?? 0);
        domainConsume += w * (demandDebtConsume[dk]?.[d] ?? 0);
      }

      const combinedEmit = 0.42 * globalEmit + 0.58 * domainEmit;
      const combinedConsume = 0.42 * globalConsume + 0.58 * domainConsume;
      const detoxBonus = carryover.aerobicDetoxDebts.has(d) ? 18 : 0;

      let monopolyAliBoost = 0;
      if (d === 'ali') {
        for (const { gene } of activeGenes) {
          const dist = overrides[gene.id]?.distribution;
          if (dist === 'monopoly') {
            monopolyAliBoost += (usageMap[gene.id] ?? 0) * 14 + 3.5;
          } else if (dist === 'uniform') {
            monopolyAliBoost -= (usageMap[gene.id] ?? 0) * 8;
          }
        }
      }

      const rawDebt =
        ENGINE_CONSTANTS.DEBT_PERSISTENCE * debts[d] +
        ENGINE_CONSTANTS.DEBT_EMIT_GAIN * combinedEmit -
        ENGINE_CONSTANTS.DEBT_CONSUME_GAIN * combinedConsume -
        detoxBonus +
        monopolyAliBoost;

      nextDebts[d] = softDebt(rawDebt);
    }
    debts = nextDebts;

    // =========================================================================
    // STEP 5.5: 可选随机层（仅 stochastic=true；不污染 Layer 1 确定性基线）
    // =========================================================================
    let emergentStructure: EmergentStructure | null = null;
    let stochasticEvent: StochasticEvent | null = null;
    if (rng) {
      if (accumulatedStructures.length > 0) {
        applyPersistentStructuresDrift(accumulatedStructures, crafts, body, hormones, debts);
      }

      const rollCtx = {
        epoch: t,
        opticsOpacityStress: opacityStress,
        sealRigidityStress: inelasticStress,
        maxGapDemand: maxGap.demand,
        crafts,
        body,
        hormones,
        debts,
      };

      emergentStructure = rollEpochEmergentStructure(rollCtx, rng, usedStructureIds);
      if (emergentStructure) {
        accumulatedStructures.push(emergentStructure);
      }

      stochasticEvent = rollEpochStochasticEvent(rollCtx, rng, usedStochasticIds);
    }

    const oxidationEvents: GreatOxidationEvent[] = [];
    for (const d of DEBT_KEYS) {
      if (debts[d] >= ENGINE_CONSTANTS.OXIDATION_THRESHOLD) {
        const peakLevel = debts[d];
        const debtLabel = DEBT_META[d].label;
        if (hormones.dop >= 65 && hormones.oxy + hormones.mel >= 115) {
          // 分叉 A: 修己跃迁（有氧呼吸）
          debts[d] = round1(debts[d] * 0.5);
          body.cognition = round1(clamp(body.cognition + 10));
          hormones.oxy = softHormone(hormones.oxy + 8);
          hormones.mel = softHormone(hormones.mel + 6);
          carryover.aerobicDetoxDebts.add(d);
          epigeneticEvents.push({
            type: 'aerobic_detox',
            title: `有氧呼吸解毒适应（${DEBT_META[d].short}）`,
            detail: `文明合成了消化「${debtLabel}」的新代谢机制，后续纪元该类熵债持续衰减。`,
            affectedGeneIds: [],
          });
          oxidationEvents.push({
            debt: d,
            peakLevel,
            fork: 'aerobic_leap',
            title: `大氧化修己跃迁 · ${DEBT_META[d].short}`,
            summary: `面对 ${debtLabel} 冲破 80 危机线，高实证与伦理敬畏驱动文明演化出“有氧呼吸”解毒能力，熵债减半并跃升认知。`,
          });
        } else if (hormones.adr + hormones.cor >= 130) {
          // 分叉 B: 改世强控（向外转嫁）
          debts[d] = round1(clamp(debts[d] - 25));
          debts.vio = softDebt(debts.vio + 35);
          hormones.cor = softHormone(hormones.cor + 6);
          hormones.oxy = softHormone(hormones.oxy - 8);
          oxidationEvents.push({
            debt: d,
            peakLevel,
            fork: 'external_control',
            title: `大氧化改世强控 · ${DEBT_META[d].short}`,
            summary: `文明选择以高压镇压与对外掠夺强行转嫁 ${debtLabel}（暂降 25），但暴力反噬熵债暴涨 +35。`,
          });
        } else {
          // 分叉 C: 毒化崩溃（免疫衰竭）
          for (const bk of BODY_KEYS) {
            body[bk] = round1(clamp(body[bk] * 0.65));
          }
          debts[d] = 45;
          hormones.mel = softHormone(hormones.mel + 12);
          hormones.adr = softHormone(hormones.adr - 10);
          oxidationEvents.push({
            debt: d,
            peakLevel,
            fork: 'toxic_collapse',
            title: `大氧化毒化崩溃 · ${DEBT_META[d].short}`,
            summary: `${debtLabel} 突破 80 且缺乏有氧解毒或强控手段，引发断代式衰退，全部躯体硬件折损 35%。`,
          });
        }
      }
    }

    // =========================================================================
    // STEP 6: 历史变构酶相变检测（自动红线 + 上帝模式手动空投）
    // =========================================================================
    const enzymeEvents: EnzymeEvent[] = [];
    const maxDebtVal = Math.max(debts.eco, debts.ali, debts.cog, debts.vio);

    const manualEnzymes = interventions
      .filter((iv) => iv.epoch === t && iv.enzymeId)
      .map((iv) => iv.enzymeId as EnzymeId);

    for (const eid of manualEnzymes) {
      triggeredEnzymesCumulative.add(eid);
      enzymeEvents.push(
        applyEnzymeTransform(eid, true, crafts, body, hormones, debts, maxGap.demand, carryover),
      );
    }

    // 肉身下潜 / 凡人微尘蝴蝶回写：真实改变当前纪元的激素与异化债，并留痕表观事件
    const mortalRipples = interventions
      .filter((iv) => iv.epoch === t && iv.mortalRipple)
      .map((iv) => iv.mortalRipple!);
    for (const ripple of mortalRipples) {
      hormones.oxy = softHormone(hormones.oxy + ripple.oxyDelta);
      hormones.cor = softHormone(hormones.cor + ripple.corDelta);
      hormones.ser = softHormone(hormones.ser + ripple.serDelta);
      debts.ali = softDebt(debts.ali + ripple.aliDelta);
      epigeneticEvents.push({
        type: 'acetylation',
        title:
          ripple.stance === 'empathy'
            ? '肉身蝴蝶回响 · 护住个体温度'
            : '肉身蝴蝶回响 · 大局冷酷折算',
        detail: ripple.note,
        affectedGeneIds: [],
      });
    }

    const firedThisEpoch = new Set<EnzymeId>(manualEnzymes);

    const tryAutoEnzyme = (eid: EnzymeId, cond: boolean) => {
      if (cond && !firedThisEpoch.has(eid) && enzymeEvents.length < 2) {
        firedThisEpoch.add(eid);
        triggeredEnzymesCumulative.add(eid);
        enzymeEvents.push(
          applyEnzymeTransform(eid, false, crafts, body, hormones, debts, maxGap.demand, carryover),
        );
      }
    };

    // ① 铁血整合酶：H_adr ≥ 78 且 (B_威慑 ≥ 55 或 E_vio ≥ 70)
    tryAutoEnzyme(
      'iron_unifier',
      hormones.adr >= 78 && (body.deterrence >= 55 || debts.vio >= 70),
    );
    // ② 铁腕捕食酶：E3+ 且 H_oxy ≥ 72 且 H_cor ≤ 32 且 B_威慑 ≤ 40
    tryAutoEnzyme(
      'predator_usurper',
      t >= 3 && hormones.oxy >= 72 && hormones.cor <= 32 && body.deterrence <= 40,
    );
    // ③ 纯化清洗酶：H_oxy ≥ 70 且 H_ser ≥ 68 且 H_mel ≤ 35 且 (maxDebt ≥ 55 或 E3+ 零压强失衡)
    tryAutoEnzyme(
      'purification_purge',
      hormones.oxy >= 70 &&
        hormones.ser >= 68 &&
        hormones.mel <= 35 &&
        (maxDebtVal >= 55 || (t >= 3 && meanGap <= 12)),
    );
    // ④ 破壁启蒙酶：H_dop ≥ 68 且 max(G_k) ≥ 55
    tryAutoEnzyme('enlightenment_breaker', hormones.dop >= 68 && maxGap.value >= 55);

    // =========================================================================
    // STEP 7: 存在三难罗盘归一化映射与 7 类人格诊断（与 35–75 病理窗完全统一）
    // =========================================================================
    const trilemma = computeTrilemma(body, hormones, debts);
    const phenotype = diagnosePhenotype(
      body,
      hormones,
      debts,
      trilemma,
      triggeredEnzymesCumulative,
    );
    const pathologies = collectPathologies(hormones);

    const causalParts: string[] = [];
    if (enzymeEvents.length > 0) {
      causalParts.push(`触发「${enzymeEvents[0].name}」：${enzymeEvents[0].polarityShift}`);
    } else if (oxidationEvents.length > 0) {
      causalParts.push(oxidationEvents[0].title);
    } else if (newlyUnlockedIds.length > 0 && t > 1) {
      const names = newlyUnlockedIds
        .map((id) => genes.find((g) => g.id === id)?.shortName)
        .filter(Boolean)
        .slice(0, 2)
        .join('、');
      causalParts.push(`突破解锁 ${names}`);
    } else if (maxGap.value >= 35) {
      causalParts.push(`${DEMAND_META[maxGap.demand].label}缺口压强 ${maxGap.value} 驱动工艺代偿`);
    } else {
      causalParts.push(`稳态发育为「${phenotype.name}」`);
    }

    if (emergentStructure) {
      causalParts.push(`涌现结构「${emergentStructure.name}」`);
    }
    if (stochasticEvent) {
      causalParts.push(`突发「${stochasticEvent.name}」`);
    }

    epochs.push({
      epoch: t,
      epochName: epochMeta.name,
      eraSpan: epochMeta.eraSpan,
      genes: geneEvals,
      activeGeneIds: activeGenes.map((a) => a.gene.id),
      silencedGeneIds: geneEvals
        .filter((e) => e.status === 'silenced_full' || e.status === 'silenced_partial')
        .map((e) => e.geneId),
      newlyUnlockedIds,
      demands,
      meanGap,
      maxGap,
      crafts: { ...crafts },
      craftDeltas,
      body: { ...body },
      hormones: { ...hormones },
      debts: { ...debts },
      trilemma,
      oxidationEvents,
      enzymeEvents,
      epigeneticEvents,
      stochasticEvent,
      emergentStructure,
      accumulatedStructures: [...accumulatedStructures],
      pathologies,
      phenotype,
      causalHeadline: causalParts.join(' · '),
    });

    prevBody = { ...body };
  }

  const finalEpoch = epochs[epochs.length - 1];
  return {
    epochs,
    finalEpoch,
    totalOxidationEvents: epochs.reduce((s, e) => s + e.oxidationEvents.length, 0),
    totalEnzymeFlips: epochs.reduce((s, e) => s + e.enzymeEvents.length, 0),
    unlockedAtEpoch,
    stochasticEnabled,
    seed: stochasticEnabled ? seed : undefined,
  };
}

/**
 * 便捷获取人类现实基准线演化结果（用作幽灵对照组）
 */
export function runBaselineSimulation(maxEpoch: EpochNumber = 5): SimulationRun {
  const baselinePreset = PRESET_EXPERIMENTS[0];
  return runSimulation({
    genes: BASE_GENES,
    overrides: baselinePreset.overrides,
    maxEpoch,
  });
}
