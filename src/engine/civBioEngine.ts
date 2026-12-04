import {
  BASE_GENES,
  CRAFT_META,
  DEBT_META,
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

const CROWDING_GAMMA = 2.5;
const HORMONE_REGRESSION_ALPHA = 0.7;

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

/**
 * 物理硬上限惩罚 λ_ceil(i, k) — 规格书第 5 章 Step 2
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
  if (epoch >= 3 && tags.includes('NO_ELASTIC') && demand === 'seal') {
    penalty = Math.max(penalty, 0.35);
  }
  return penalty;
}

/**
 * 7 类文明表型诊断（严格对齐规格书第 4.3 节）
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
    (triggeredEnzymesCumulative.has('iron_unifier') && hormones.cor >= 80 && hormones.adr <= 35)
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

  // 7. 有氧跃迁共生体（健康演进稳态：三难 26% ~ 40% + 无失控熵债 + 无严重双极病理失控）
  const extremePathologyCount = HORMONE_KEYS.filter(
    (k) => hormones[k] >= 84 || hormones[k] <= 26,
  ).length;
  if (
    trilemma.sur >= 26 &&
    trilemma.sur <= 40 &&
    trilemma.exp >= 26 &&
    trilemma.exp <= 40 &&
    trilemma.sym >= 26 &&
    trilemma.sym <= 40 &&
    maxDebt < 72 &&
    extremePathologyCount === 0
  ) {
    return { id: 'aerobic_symbiosis', ...PHENOTYPE_META.aerobic_symbiosis };
  }

  return { id: 'evolving_transition', ...PHENOTYPE_META.evolving_transition };
}

function collectPathologies(hormones: Record<HormoneKey, number>): PathologyWarning[] {
  const warnings: PathologyWarning[] = [];
  for (const key of HORMONE_KEYS) {
    const val = hormones[key];
    const meta = HORMONE_META[key];
    if (val < 35) {
      warnings.push({
        hormone: key,
        state: 'low',
        value: val,
        label: `${meta.label}缺乏 · ${meta.lowLabel}`,
        description: meta.lowDesc,
      });
    } else if (val > 75) {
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

function applyEnzymeTransform(
  enzymeId: EnzymeId,
  manual: boolean,
  crafts: Record<CraftKey, number>,
  body: Record<BodyKey, number>,
  hormones: Record<HormoneKey, number>,
  debts: Record<DebtKey, number>,
  maxGapDemand: DemandKey,
  carryover: {
    ironCurtainNext: boolean;
    sealedAbsWeapon: boolean;
    theocracyHoldEpochs: number;
    usurperHoldEpochs: number;
  },
): EnzymeEvent {
  const meta = ENZYME_META[enzymeId];

  if (enzymeId === 'iron_unifier') {
    hormones.adr = clamp(Math.min(hormones.adr - 42, 32));
    hormones.cor = clamp(Math.max(hormones.cor + 24, 88));
    hormones.mel = clamp(hormones.mel + 24);
    hormones.ser = clamp(hormones.ser - 16);
    debts.vio = clamp(debts.vio - 35);
    carryover.ironCurtainNext = true;
    carryover.sealedAbsWeapon = true;
    return {
      enzymeId,
      name: meta.name,
      archetype: meta.archetype,
      polarityShift: meta.polarity,
      manual,
      summary: '社会止血渴求达到极值，暴力被收归唯一中枢并实施销锋镝、统度量与严法秩序。',
      epigeneticAftermath: '永久封存毁灭武器基因，并在后续纪元强制沉默民间武装与高自由去中心化传播基因。',
    };
  }

  if (enzymeId === 'predator_usurper') {
    hormones.ser = clamp(hormones.ser - 45);
    hormones.oxy = clamp(hormones.oxy - 35);
    hormones.adr = clamp(Math.max(hormones.adr + 40, 76));
    hormones.cor = clamp(Math.max(hormones.cor + 32, 48));
    debts.vio = clamp(debts.vio + 28);
    carryover.usurperHoldEpochs = 2;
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
    hormones.oxy = 20;
    hormones.dop = clamp(Math.min(hormones.dop - 35, 38));
    hormones.cor = clamp(Math.max(hormones.cor + 35, 74));
    hormones.ser = clamp(hormones.ser - 22);
    debts.vio = clamp(debts.vio + 30);
    body.cognition = clamp(body.cognition * 0.75);
    carryover.theocracyHoldEpochs = 2;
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

  // enlightenment_breaker
  const affinityCraft = DEMAND_META[maxGapDemand].craftAffinity;
  crafts[affinityCraft] = clamp(crafts[affinityCraft] + 25);
  hormones.ser = clamp(hormones.ser + 15);
  hormones.dop = clamp(hormones.dop + 8);
  debts.cog = clamp(debts.cog + 15);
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
 * CIV-BIO v1.0 核心确定性 5 纪元推演引擎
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

  const carryover = {
    ironCurtainNext: false,
    sealedAbsWeapon: false,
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
    // STEP 1: 表观遗传门控（上一纪元激素 H(t-1) 开关当前 DNA）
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
      const ov: GeneControlState = overrides[gene.id] ?? { mode: 'default' };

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

      // 铁血整合酶表观沉默后遗症（绝对武力被永久封存；民间武装与高自由传播在次纪元及高压铁幕期受封禁）
      if (
        (carryover.sealedAbsWeapon && gene.id === 'abs_weapon') ||
        (carryover.ironCurtainNext &&
          (gene.id === 'gunpowder' || gene.social_props.concentration < -0.5))
      ) {
        ironSealedIds.push(gene.id);
        geneEvals.push({
          geneId: gene.id,
          name: gene.name,
          status: 'silenced_full',
          mEpi: 0,
          reqDelta: 99,
          usage: 0,
          reason:
            gene.id === 'abs_weapon'
              ? '铁血整合酶永久封存毁灭武器基因（销锋镝效应）'
              : '铁血整合酶表观封存（刀狩/封禁效应）',
        });
        continue;
      }

      let mEpi = 1.0;
      let reqDelta = 0;
      const reasons: string[] = [];

      // 基因沉默（甲基化）
      if (methylationActive && gene.social_props.concentration < -0.3) {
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

      // 基因激活（乙酰化）
      if (
        dopAcetylActive &&
        (gene.id === 'polymer' ||
          gene.id === 'silicon' ||
          gene.id === 'antibiotics' ||
          (gene.craft_feedback.sensing ?? 0) >= 0.45)
      ) {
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
        reason: reasons.length > 0 ? reasons.join('；') : isInjected ? `E${effectiveOrigin} 奇点突变注入` : undefined,
      });
    }

    if ((carryover.ironCurtainNext || carryover.sealedAbsWeapon) && ironSealedIds.length > 0) {
      epigeneticEvents.push({
        type: 'iron_curtain_seal',
        title: '铁幕表观封存生效',
        detail: `受铁血整合酶后遗症影响，已强制沉默 ${ironSealedIds.length} 项武装与高自由去中心化传播基因。`,
        affectedGeneIds: ironSealedIds,
      });
    }
    carryover.ironCurtainNext = false;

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
    let gapSum = 0;
    let maxGap: { demand: DemandKey; value: number } = { demand: 'optics', value: 0 };

    for (const k of DEMAND_KEYS) {
      const required = epochMeta.demandReq[k];
      const candidates = activeGenes
        .map(({ gene, mEpi }) => {
          const baseSupply = gene.supply[k] ?? 0;
          if (baseSupply <= 0) return null;
          const ceilPen = getHardCeilingPenalty(gene, k, t);
          const U = baseSupply * gene.accessibility * mEpi * (1 - ceilPen);
          return { gene, U, ceilPen };
        })
        .filter((x): x is { gene: GeneNode; U: number; ceilPen: number } => x !== null && x.U > 0);

      const denom = candidates.reduce((acc, c) => acc + Math.pow(c.U, CROWDING_GAMMA), 0) + 1e-6;
      let weightedUtility = 0;
      const shares = candidates
        .map((c) => {
          const w = Math.pow(c.U, CROWDING_GAMMA) / denom;
          weightedUtility += w * c.U;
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
    // STEP 3: 缺口压强与底层工艺代偿肥大
    // =========================================================================
    const nextCrafts: Record<CraftKey, number> = { ...crafts };
    const demandByKey = Object.fromEntries(demands.map((d) => [d.demand, d])) as Record<
      DemandKey,
      DemandBidResult
    >;

    for (const m of CRAFT_KEYS) {
      let craftGain = 0;
      for (const { gene } of activeGenes) {
        const fb = gene.craft_feedback[m] ?? 0;
        if (fb <= 0) continue;
        const u = usageMap[gene.id] ?? 0;
        const gBarI =
          geneWeightSum[gene.id] > 0 ? geneGapAccum[gene.id] / geneWeightSum[gene.id] : meanGap;
        // 规格书公式: Usage(i) * feedback(i, m) * (12 + 0.45 * G_bar(i))
        // 加权倍率映射至 5 纪元跨度，保证基准线 E4 解锁半导体，同时代偿压强可提前 1 纪元突破树脂
        craftGain += u * fb * (28 + 1.25 * gBarI);
      }

      // 针对性缺口重定向压强：光学/耐蚀容器高缺口直接强力肥大冶金、高压化工与过程传感（黑盒工程代偿）
      const opticsVesselGap = Math.max(demandByKey.optics.gap, demandByKey.vessel.gap);
      const sealGap = demandByKey.seal.gap;
      if (m === 'sensing' && opticsVesselGap > 14) {
        craftGain += opticsVesselGap * 0.65;
      }
      if (m === 'chemistry' && (opticsVesselGap > 14 || sealGap > 18)) {
        craftGain += Math.max(opticsVesselGap, sealGap) * 0.62;
      }
      if (m === 'metallurgy' && (sealGap > 16 || opticsVesselGap > 14)) {
        craftGain += Math.max(sealGap, opticsVesselGap) * 0.52;
      }

      nextCrafts[m] = round1(clamp(crafts[m] + craftGain));
    }

    const craftDeltas = {} as Record<CraftKey, number>;
    for (const m of CRAFT_KEYS) {
      craftDeltas[m] = round1(nextCrafts[m] - prevCrafts[m]);
    }
    crafts = nextCrafts;

    // =========================================================================
    // STEP 4: 双轨蛋白表达（社会躯体 5 维硬件 B(t) + 六大激素 H(t)）
    // =========================================================================
    const activeTotalUsage =
      activeGenes.reduce((acc, { gene }) => acc + (usageMap[gene.id] ?? 0), 0) || 1;

    // 加权社会属性
    let wConc = 0;
    let wRig = 0;
    let wSurp = 0;
    let wVer = 0;
    let wOff = 0;
    for (const { gene } of activeGenes) {
      const normU = (usageMap[gene.id] ?? 0) / activeTotalUsage;
      wConc += normU * gene.social_props.concentration;
      wRig += normU * gene.social_props.rigidity;
      wSurp += normU * gene.social_props.surplus;
      wVer += normU * gene.social_props.verifiability;
      wOff += normU * gene.social_props.offense_ratio;
    }

    // 无橡胶刚性放大（失去柔性缓冲层迫使全社会进入零公差轨道刚性体制）
    const rubberActive = activeGenes.some((a) => a.gene.id === 'rubber');
    const glassActive = activeGenes.some((a) => a.gene.id === 'glass');
    if (t >= 2 && !rubberActive) {
      wRig = clamp(wRig + 0.42, -1, 1);
      wConc = clamp(wConc + 0.14, -1, 1);
    }
    if (!glassActive && t <= 2) {
      // 早期天然水晶垄断观测权
      wConc = clamp(wConc + 0.28, -1, 1);
      wVer = clamp(wVer - 0.18, -1, 1);
    }

    const body: Record<BodyKey, number> = {
      metabolism: round1(
        clamp(
          0.45 * demandByKey.energy.satisfied +
            0.25 * demandByKey.vessel.satisfied +
            0.3 * crafts.bioenergy +
            (activeGenes.some((a) => a.gene.id === 'coldchain') ? 10 : 0) +
            (activeGenes.some((a) => a.gene.id === 'antibiotics') ? 8 : 0),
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
          0.62 * demandByKey.deterrence.satisfied +
            0.2 * crafts.chemistry +
            0.18 * crafts.metallurgy +
            (activeGenes.some((a) => a.gene.id === 'abs_weapon') ? 22 : 0),
        ),
      ),
    };

    // 六大激素自然回归 + 5 条物理-社会转化律
    const reg = (prev: number) => HORMONE_REGRESSION_ALPHA * prev + (1 - HORMONE_REGRESSION_ALPHA) * 50;

    let dop = reg(hormones.dop) + 18 * wVer + 0.08 * (crafts.sensing + crafts.electromagnetics - 60);
    let oxy = reg(hormones.oxy) + 21 * wSurp - 22 * Math.max(0, wRig) - 18 * Math.max(0, wOff);
    let cor = reg(hormones.cor) + 34 * wRig + 14 * Math.max(0, wConc);
    let adr = reg(hormones.adr) + 34 * wOff + 10 * Math.max(0, -wSurp);
    let ser = reg(hormones.ser) - 34 * wConc + 10 * wVer;
    let mel = reg(hormones.mel) - 24 * Math.max(0, wOff) + 12 * Math.max(0, -wOff);

    // 应激副作用：高平均缺口压强 > 35 时推高焦虑秩序与粗暴扩张（规格书 Step 3）
    if (meanGap > 35) {
      cor += 0.25 * meanGap;
      adr += 0.2 * meanGap;
      oxy -= 0.14 * (meanGap - 30);
    }

    // 零压强免疫萎缩效应（如完美上帝材料 / 廉价室温超导带来的无限充沛无摩擦社会）
    const hasSupercondActive = activeGenes.some((a) => a.gene.id === 'superconductor');
    const hasCustomSurplus = activeGenes.some(
      (a) => a.gene.category === 'custom' && a.gene.social_props.surplus >= 0.85,
    );
    if ((meanGap <= 18 && wSurp >= 0.48 && wRig <= 0.05) || hasSupercondActive || hasCustomSurplus) {
      const relief = Math.max(meanGap <= 18 ? 18 - meanGap : 0, hasCustomSurplus ? 22 : hasSupercondActive ? 20 : 0);
      cor -= relief * 1.45;
      oxy += relief * 1.05;
      ser += relief * 0.92;
      mel -= relief * 0.95;
      if (hasSupercondActive || hasCustomSurplus) {
        adr -= 10;
        body.deterrence = round1(clamp(body.deterrence - (hasCustomSurplus ? 26 : 18)));
      }
    }

    // 绝对武力低门槛扩散冲击：攻防比拉满(+1.0)令全社会陷入存亡威慑恐慌（规格书案例 5）
    const hasAbsWeaponActive = activeGenes.some((a) => a.gene.id === 'abs_weapon');
    if (hasAbsWeaponActive) {
      adr += 26;
      mel -= 24;
      oxy -= 14;
      body.deterrence = round1(clamp(Math.max(body.deterrence, 82)));
    }

    // 巨婴效应：物理威慑或代谢功率陡增远超前代均值时，敬畏褪黑素锐减（规格书 Step 4）
    const prevBodyMean =
      (prevBody.metabolism + prevBody.precision + prevBody.reach + prevBody.cognition + prevBody.deterrence) / 5;
    if (
      (body.deterrence - prevBodyMean > 22 || body.deterrence - body.cognition > 28) &&
      (wOff > 0.16 || hasAbsWeaponActive)
    ) {
      mel -= 18;
      adr += 14;
    }
    if (body.metabolism - prevBodyMean > 20 && wSurp >= 0.5) {
      mel -= 14;
      cor -= 8;
    }

    // 无橡胶黑盒刚性社会额外精密实证补偿（压榨出高智商反人格冷血蚁巢趋势）
    if (t >= 2 && !rubberActive) {
      dop += 10;
      cor += 14;
      oxy -= 14;
    }

    // 无玻璃早期黑盒传感倒逼极度务实硬核实证与适度秩序，同时早期寡头化持续压低平权血清素
    if (!glassActive && t >= 2) {
      dop += 10;
      cor += 5;
      ser -= 10;
    }

    // 铁血整合后持续维持铁幕和平锁死惯性（销锋镝后不再轻易回弹为战乱）
    if (carryover.sealedAbsWeapon && !hasAbsWeaponActive) {
      cor = Math.max(cor, 84);
      adr = Math.min(adr, 32);
      mel = Math.max(mel, 62);
    }

    // 纯化清洗神权体制惯性（避免下一纪元被超导/上帝材料瞬间洗回低秩序）
    if (carryover.theocracyHoldEpochs > 0) {
      cor = Math.max(cor, 74);
      dop = Math.min(dop, 40);
      oxy = Math.min(oxy, 28);
      carryover.theocracyHoldEpochs -= 1;
    }

    // 铁腕捕食夺舍后的暴君扩张体制惯性（承接高硬件躯体但保持扩张暴政与低平权）
    if (carryover.usurperHoldEpochs > 0) {
      adr = Math.max(adr, 78);
      cor = Math.max(cor, 46);
      ser = Math.min(ser, 38);
      oxy = Math.min(oxy, 42);
      carryover.usurperHoldEpochs -= 1;
    }

    hormones = {
      dop: round1(clamp(dop)),
      oxy: round1(clamp(oxy)),
      cor: round1(clamp(cor)),
      adr: round1(clamp(adr)),
      ser: round1(clamp(ser)),
      mel: round1(clamp(mel)),
    };

    // =========================================================================
    // STEP 5: 代谢熵债累积与「大氧化危机」三选一分叉
    // =========================================================================
    const nextDebts: Record<DebtKey, number> = { ...debts };
    for (const d of DEBT_KEYS) {
      let emit = 0;
      let consume = 0;
      for (const { gene } of activeGenes) {
        const u = usageMap[gene.id] ?? 0;
        emit += u * (gene.debt_emission[d] ?? 0);
        consume += u * (gene.debt_consumer?.[d] ?? 0);
      }
      // 放大系数使极端高排放基因（煤油、绝对武力、高纯硅）在多纪元中能真实触及 80 大氧化线
      const detoxBonus = carryover.aerobicDetoxDebts.has(d) ? 18 : 0;
      // 绝对武力早期直接注入极强暴力反噬熵债
      const absWeaponVioBoost =
        d === 'vio' && activeGenes.some((a) => a.gene.id === 'abs_weapon') ? 44 : 0;
      const rawDebt =
        0.75 * debts[d] + 78 * emit - 48 * consume - detoxBonus + absWeaponVioBoost;
      nextDebts[d] = round1(clamp(rawDebt));
    }
    debts = nextDebts;

    // =========================================================================
    // STEP 5.5: 演化过程中的随机异构体涌现 + 历史随机扰动叠加（仅 stochastic=true）
    // =========================================================================
    let emergentStructure: EmergentStructure | null = null;
    let stochasticEvent: StochasticEvent | null = null;
    if (rng) {
      // 1) 先继承前期已涌现异构结构的持续演化漂移
      if (accumulatedStructures.length > 0) {
        applyPersistentStructuresDrift(accumulatedStructures, crafts, body, hormones, debts);
      }

      const glassActive = activeGenes.some((a) => a.gene.id === 'glass');
      const rubberActive = activeGenes.some((a) => a.gene.id === 'rubber');
      const rollCtx = {
        epoch: t,
        glassActive,
        rubberActive,
        maxGapDemand: maxGap.demand,
        crafts,
        body,
        hormones,
        debts,
      };

      // 2) 演化过程中随机涌现新的异常结构
      emergentStructure = rollEpochEmergentStructure(rollCtx, rng, usedStructureIds);
      if (emergentStructure) {
        accumulatedStructures.push(emergentStructure);
      }

      // 3) 叠加外部历史偶然事件
      stochasticEvent = rollEpochStochasticEvent(rollCtx, rng, usedStochasticIds);
    }

    const oxidationEvents: GreatOxidationEvent[] = [];
    for (const d of DEBT_KEYS) {
      if (debts[d] >= 80) {
        const peakLevel = debts[d];
        const debtLabel = DEBT_META[d].label;
        if (hormones.dop >= 65 && hormones.oxy + hormones.mel >= 115) {
          // 分叉 A: 修己跃迁（有氧呼吸）
          debts[d] = round1(debts[d] * 0.5);
          body.cognition = round1(clamp(body.cognition + 10));
          hormones.oxy = round1(clamp(hormones.oxy + 8));
          hormones.mel = round1(clamp(hormones.mel + 6));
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
          debts.vio = round1(clamp(debts.vio + 35));
          hormones.cor = round1(clamp(hormones.cor + 6));
          hormones.oxy = round1(clamp(hormones.oxy - 8));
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
          hormones.mel = round1(clamp(hormones.mel + 12));
          hormones.adr = round1(clamp(hormones.adr - 10));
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

    // 1) 检查用户手动空投的上帝模式变构酶
    const manualEnzymes = interventions
      .filter((iv) => iv.epoch === t && iv.enzymeId)
      .map((iv) => iv.enzymeId as EnzymeId);

    for (const eid of manualEnzymes) {
      triggeredEnzymesCumulative.add(eid);
      enzymeEvents.push(
        applyEnzymeTransform(eid, true, crafts, body, hormones, debts, maxGap.demand, carryover),
      );
    }

    // 2) 自动红线检测（每纪元最多触发 1 个未手动触发的主导变构酶，避免同纪元相互抵消）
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

    // ① 铁血整合酶（规格书第 6 章：H_adr ≥ 78 且 (B_威慑 ≥ 55 或 E_vio ≥ 70)）
    tryAutoEnzyme(
      'iron_unifier',
      hormones.adr >= 78 && (body.deterrence >= 55 || debts.vio >= 70),
    );
    // ② 铁腕捕食酶（规格书第 6 章：H_oxy ≥ 72 且 H_cor ≤ 32 且 B_威慑 ≤ 40；于 E3+ 或长期无防卫温室成熟后爆发夺舍）
    tryAutoEnzyme(
      'predator_usurper',
      t >= 3 && hormones.oxy >= 72 && hormones.cor <= 32 && body.deterrence <= 40,
    );
    // ③ 纯化清洗酶（规格书第 6 章：H_oxy ≥ 70 且 H_ser ≥ 68 且 H_mel ≤ 35 且 (max(E_t) ≥ 55 或 E3+ 零压强道德狂热)）
    tryAutoEnzyme(
      'purification_purge',
      hormones.oxy >= 70 &&
        hormones.ser >= 68 &&
        hormones.mel <= 35 &&
        (maxDebtVal >= 55 || (t >= 3 && meanGap <= 10)),
    );
    // ④ 破壁启蒙酶（规格书第 6 章：H_dop ≥ 68 且 max(G_k) ≥ 55）
    tryAutoEnzyme('enlightenment_breaker', hormones.dop >= 68 && maxGap.value >= 55);

    // =========================================================================
    // STEP 7: 存在三难罗盘归一化映射与 7 类人格诊断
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

    // 生成精炼的单纪元因果头条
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
