import { BASE_GENES, DEMAND_META, ENZYME_META, EPOCH_META } from '../engine/geneCatalog';
import type {
  EmergentStructure,
  EnzymeId,
  EpochNumber,
  GeneControlState,
  GeneNode,
  OxidationFork,
  SimulationRun,
  StochasticEvent,
} from '../engine/types';
import {
  buildScrollBlueprint,
  type DomeVisualStyle,
  type MonumentArchetype,
  type ScrollBlueprint,
} from './scrollChoreographer';
import {
  buildCivilizationRepairProfile,
  type CivilizationRepairProfile,
  type WonderArtworkOverride,
} from './compensationRepairModel';
import {
  buildCulturalEvolution,
  type CulturalArtworkKey,
  type CulturalEvolutionProfile,
  type CulturalFissionEvent,
  type CulturalOverlayKind,
} from './culturalEvolutionModel';
import {
  applyQwenMirrorEnrichment,
  buildChaosMirrorModel,
  type ChaosEpochState,
  type ChaosMirrorModel,
  type QwenMirrorEnrichment,
} from '../engine/chaosMirrorEngine';

export type UnifiedWonderArtworkKey = NonNullable<WonderArtworkOverride> | NonNullable<CulturalArtworkKey> | null;

export type TechNodeStatus =
  | 'active'
  | 'knocked_out'
  | 'compensated'
  | 'early_shift'
  | 'silenced'
  | 'injected'
  | 'locked';

export interface MaterialTreeNode {
  id: string;
  gene: GeneNode;
  shortName: string;
  /** Displayed era column (1..5) — shifts left when unlocked earlier than baseline! */
  epoch: EpochNumber;
  /** Original baseline epoch if shifted earlier (renders dashed ghost node + shift arc) */
  baselineEpoch: EpochNumber | null;
  /** Vertical lane slot within the material roots stratum (0..3) */
  lane: number;
  status: TechNodeStatus;
  statusLabel: string;
  accentColor: string;
  hoverTitle: string;
  hoverDetail: string;
  isClickable: boolean;
  isRevealed: boolean;
}

export interface StructuralTreeNode {
  id: string;
  epoch: EpochNumber;
  title: string;
  subtitle: string;
  state: 'healthy' | 'compensating' | 'rigid' | 'frozen' | 'zealot' | 'predator' | 'fragile' | 'overheat';
  repairState: 'intact' | 'wounded' | 'compensating' | 'repaired';
  healingProgress: number;
  accentColor: string;
  emergentStructure: EmergentStructure | null;
  chaosEpoch: ChaosEpochState;
  hoverTitle: string;
  hoverDetail: string;
  isRevealed: boolean;
}

export interface CanopyEraNode {
  id: string;
  epoch: EpochNumber;
  epochName: string;
  eraSpan: string;
  phenotypeName: string;
  socialTitle: string;
  archetype: MonumentArchetype;
  antiEntropyIndex: number;
  accentColor: string;
  oxidationFork: OxidationFork | null;
  oxidationTag: string | null;
  stochasticEvent: StochasticEvent | null;
  culturalEvent: CulturalFissionEvent;
  enzymeFlip: {
    id: EnzymeId;
    name: string;
    shortTag: string;
    polarity: string;
    summary: string;
    color: string;
  } | null;
  hoverTitle: string;
  hoverDetail: string;
  isRevealed: boolean;
}

export type ConduitKind =
  | 'normal'
  | 'broken'
  | 'compensatory'
  | 'kintsugi_repair'
  | 'silencing_chain'
  | 'early_shift'
  | 'spine'
  | 'mutation_surge';

export interface CausalConduit {
  id: string;
  fromId: string;
  toId: string;
  fromEpoch: EpochNumber;
  toEpoch: EpochNumber;
  kind: ConduitKind;
  color: string;
  label?: string;
}

export interface ThermodynamicPoint {
  epoch: EpochNumber;
  epochLabel: string;
  /** Peak metabolic debt vs the 80-point Great Oxidation threshold (null if future unreached) */
  oxidationDebt: number | null;
  /** Civilization compensatory & anti-entropy net resilience (null if future unreached) */
  compensationNet: number | null;
  /** Net anti-entropy margin = compensationNet - oxidationDebt */
  netMargin: number | null;
  /** Kintsugi & compensatory healing power (null if future unreached) */
  repairPower: number | null;
  /** True on the exact epoch when a Kintsugi repair graft or aerobic leap fires */
  isRepairMilestone: boolean;
}

export interface WonderPresentation {
  epoch: EpochNumber;
  epochName: string;
  isFinale: boolean;
  archetype: MonumentArchetype;
  domeStyle: DomeVisualStyle;
  phenotypeName: string;
  phenotypeSubtitle: string;
  /** Cultural-morphological civilization name (reflects 13 distinct civilization branches) */
  displayCivilizationName: string;
  displaySubtitle: string;
  /** Unified bespoke Wonder artwork key (covers Kintsugi, Bio-Ceramic, and 5 Cultural Wonders) */
  wonderArtworkKey: UnifiedWonderArtworkKey;
  culturalOverlay: CulturalOverlayKind;
  culturalEvolution: CulturalEvolutionProfile;
  socialTitle: string;
  antiEntropyScore: number;
  antiEntropyVerdict: string;
  severity: 'healthy' | 'warning' | 'critical';
  accentColor: string;
  trilemma: { sur: number; exp: number; sym: number };
  debts: { eco: number; ali: number; cog: number; vio: number };
  currentStochasticEvent: StochasticEvent | null;
  currentEmergentStructure: EmergentStructure | null;
  accumulatedStructures: EmergentStructure[];
  thermodynamicSeries: ThermodynamicPoint[];
  repairProfile: CivilizationRepairProfile;
  chaosMirror: ChaosMirrorModel;
  keyDivergences: string[];
}

export interface MorphogenesisTreeModel {
  blueprint: ScrollBlueprint;
  revealedEpoch: EpochNumber;
  materialNodes: MaterialTreeNode[];
  structuralNodes: StructuralTreeNode[];
  canopyNodes: CanopyEraNode[];
  conduits: CausalConduit[];
  wonder: WonderPresentation;
  repairProfile: CivilizationRepairProfile;
  culturalEvolution: CulturalEvolutionProfile;
  chaosMirror: ChaosMirrorModel;
  activeSummary: string;
}

const GENE_COLORS: Record<string, string> = {
  glass: '#7DD3FC',
  rubber: '#A78BFA',
  steel: '#CBD5E1',
  copper: '#F59E0B',
  paper: '#FDE68A',
  fossil: '#FB923C',
  silicon: '#38BDF8',
  polymer: '#34D399',
  ceramic: '#D97706',
  crystal: '#C4B5FD',
  superconductor: '#2DD4BF',
  abs_weapon: '#F87171',
  gunpowder: '#EF4444',
  coldchain: '#60A5FA',
  antibiotics: '#F472B6',
  willow: '#86EFAC',
  compass: '#38BDF8',
  nitrogen: '#A3E635',
  biocompute: '#2DD4BF',
};

const ENZYME_COLORS: Record<EnzymeId, string> = {
  iron_unifier: '#CBD5E1',
  predator_usurper: '#FB7185',
  purification_purge: '#E9D5FF',
  enlightenment_breaker: '#5EEAD4',
  symbiotic_accord: '#6EE7B7',
};

/**
 * Pure deterministic choreographer building the CIV-BIO Living Tech-Morphogenesis Tree
 * (Material Roots -> Compensatory Structural Hubs -> Social/Era Canopy -> Final World Wonder)
 */
export function buildMorphogenesisTree(
  run: SimulationRun,
  baselineRun: SimulationRun,
  genes: GeneNode[],
  overrides: Record<string, GeneControlState>,
  revealedEpoch: EpochNumber = 5,
  chaosOptions?: {
    seed?: number;
    chaosEnabled?: boolean;
    llmEnrichment?: QwenMirrorEnrichment | null;
  },
): MorphogenesisTreeModel {
  const blueprint = buildScrollBlueprint(run, baselineRun, genes, overrides);
  const noGlass = overrides.glass?.mode === 'knocked_out';
  const noRubber = overrides.rubber?.mode === 'knocked_out';
  const noSteel = overrides.steel?.mode === 'knocked_out';
  const noPaper = overrides.paper?.mode === 'knocked_out';
  const activeStageForRepair = blueprint.stages[revealedEpoch - 1] ?? blueprint.stages[4];
  const repairProfile = buildCivilizationRepairProfile(
    run,
    baselineRun,
    overrides,
    revealedEpoch,
    activeStageForRepair.archetype,
  );
  const culturalEvolution = buildCulturalEvolution(
    run,
    overrides,
    revealedEpoch,
    activeStageForRepair.archetype,
  );
  const rawChaosMirror = buildChaosMirrorModel({
    run,
    baselineRun,
    overrides,
    revealedEpoch,
    activeArchetype: activeStageForRepair.archetype,
    cultural: culturalEvolution,
    baseAntiEntropyScore: activeStageForRepair.antiEntropyIndex,
    seed: chaosOptions?.seed ?? 4821,
    chaosEnabled: chaosOptions?.chaosEnabled ?? true,
  });
  const chaosMirror = applyQwenMirrorEnrichment(rawChaosMirror, chaosOptions?.llmEnrichment);
  const compensatingSet = new Set(repairProfile.compensatingGeneIds);

  const geneMap = new Map<string, GeneNode>();
  for (const g of BASE_GENES) geneMap.set(g.id, g);
  for (const g of genes) geneMap.set(g.id, g);

  // Determine which material nodes populate the Living Tech Tree across E1..E5
  // Core 8 iconic tech-tree materials + dynamically surfaced compensatory or injected mutation/custom genes
  const basePolymerEpoch = (baselineRun.unlockedAtEpoch.polymer ?? 5) as EpochNumber;
  const curPolymerEpoch = (run.unlockedAtEpoch.polymer ?? 5) as EpochNumber;
  const curSiliconEpoch = (run.unlockedAtEpoch.silicon ?? 4) as EpochNumber;

  interface SeedSlot {
    geneId: string;
    epoch: EpochNumber;
    baselineEpoch: EpochNumber | null;
    lane: number;
  }

  const slots: SeedSlot[] = [
    // E1 Roots
    { geneId: 'glass', epoch: 1, baselineEpoch: null, lane: 0 },
    { geneId: 'steel', epoch: 1, baselineEpoch: null, lane: 1 },
    { geneId: 'copper', epoch: 1, baselineEpoch: null, lane: 2 },
    { geneId: 'paper', epoch: 1, baselineEpoch: null, lane: 3 },
    // E2 Roots
    { geneId: 'rubber', epoch: 2, baselineEpoch: null, lane: 0 },
    { geneId: 'fossil', epoch: 2, baselineEpoch: null, lane: 1 },
    { geneId: noGlass || noSteel || noPaper ? 'ceramic' : 'gunpowder', epoch: 2, baselineEpoch: null, lane: 2 },
    // E3 Roots
    { geneId: 'coldchain', epoch: 3, baselineEpoch: null, lane: 1 },
    // E4 Roots
    { geneId: 'silicon', epoch: curSiliconEpoch, baselineEpoch: null, lane: 0 },
    { geneId: 'antibiotics', epoch: 4, baselineEpoch: null, lane: 2 },
    // Polymer: sits at E5 in baseline, physically jumps left to E3 when glass is knocked out!
    {
      geneId: 'polymer',
      epoch: curPolymerEpoch,
      baselineEpoch: curPolymerEpoch < basePolymerEpoch ? basePolymerEpoch : null,
      lane: curPolymerEpoch <= 3 ? 0 : 1,
    },
  ];

  // Surface any actively injected mutation or custom gene directly in its injection era column!
  const seenIds = new Set(slots.map((s) => s.geneId));
  for (const g of genes) {
    const ov = overrides[g.id];
    const isExtraActive =
      (g.category === 'mutation' && ov?.mode === 'injected') ||
      (g.category === 'custom' && ov?.mode !== 'knocked_out');
    if (isExtraActive && !seenIds.has(g.id)) {
      const injectEpoch: EpochNumber =
        ov?.mode === 'injected' ? ov.epoch : g.origin_epoch;
      const usedLanesInCol = slots.filter((s) => s.epoch === injectEpoch).map((s) => s.lane);
      let lane = 3;
      for (let l = 0; l <= 3; l++) {
        if (!usedLanesInCol.includes(l)) {
          lane = l;
          break;
        }
      }
      // If column already has 4 items, replace the lowest-priority ambient node in that column
      if (usedLanesInCol.length >= 4) {
        const dropIdx = slots.findIndex((s) => s.epoch === injectEpoch && s.geneId === 'paper');
        if (dropIdx >= 0) {
          lane = slots[dropIdx].lane;
          slots.splice(dropIdx, 1);
        } else {
          lane = 3;
        }
      }
      slots.push({ geneId: g.id, epoch: injectEpoch, baselineEpoch: null, lane });
      seenIds.add(g.id);
    }
  }

  // Surface any knocked-out secondary historical foundation gene directly into its epoch column on the tree!
  // This ensures knocking out willow, compass, ceramic, gunpowder, nitrogen, or biocompute shows its crimson wound + bypass tendrils!
  const secondaryFoundationIds = ['willow', 'compass', 'ceramic', 'gunpowder', 'nitrogen', 'biocompute'];
  for (const secId of secondaryFoundationIds) {
    if (overrides[secId]?.mode === 'knocked_out' && !seenIds.has(secId)) {
      const gene = geneMap.get(secId);
      if (!gene) continue;
      const targetEp = gene.origin_epoch;
      const usedLanes = slots.filter((s) => s.epoch === targetEp).map((s) => s.lane);
      let lane = 3;
      if (usedLanes.length < 4) {
        for (let l = 0; l <= 3; l++) {
          if (!usedLanes.includes(l)) {
            lane = l;
            break;
          }
        }
      } else {
        // Swap out the quietest non-knocked-out, non-compensating ambient node in that column
        const dropIdx = slots.findIndex(
          (s) =>
            s.epoch === targetEp &&
            overrides[s.geneId]?.mode !== 'knocked_out' &&
            !compensatingSet.has(s.geneId) &&
            s.geneId !== 'glass' &&
            s.geneId !== 'rubber',
        );
        if (dropIdx >= 0) {
          lane = slots[dropIdx].lane;
          seenIds.delete(slots[dropIdx].geneId);
          slots.splice(dropIdx, 1);
        } else {
          const fallbackIdx = slots.findIndex(
            (s) => s.epoch === targetEp && overrides[s.geneId]?.mode !== 'knocked_out',
          );
          if (fallbackIdx >= 0) {
            lane = slots[fallbackIdx].lane;
            seenIds.delete(slots[fallbackIdx].geneId);
            slots.splice(fallbackIdx, 1);
          }
        }
      }
      slots.push({ geneId: secId, epoch: targetEp, baselineEpoch: null, lane });
      seenIds.add(secId);
    }
  }

  // Surface biocompute at E5 if it acts as the Kintsugi healer for a knocked-out wound (e.g. willow/antibiotics/nitrogen)
  const biocomputeHeals = repairProfile.arcs.some((a) => a.healerGeneId === 'biocompute' && a.repairEpoch !== null);
  if (biocomputeHeals && !seenIds.has('biocompute')) {
    const bioEp = (run.unlockedAtEpoch.biocompute ?? 5) as EpochNumber;
    const usedLanes = slots.filter((s) => s.epoch === bioEp).map((s) => s.lane);
    const lane = [0, 1, 2, 3].find((l) => !usedLanes.includes(l)) ?? 2;
    slots.push({ geneId: 'biocompute', epoch: bioEp, baselineEpoch: null, lane });
    seenIds.add('biocompute');
  }

  // Also ensure crystal surfaces in E1/E2 if glass is knocked out and slot available
  if (noGlass && !seenIds.has('crystal')) {
    slots.push({ geneId: 'crystal', epoch: 2, baselineEpoch: null, lane: 3 });
    seenIds.add('crystal');
  }

  const materialNodes: MaterialTreeNode[] = slots
    .map((slot) => {
      const gene = geneMap.get(slot.geneId);
      if (!gene) return null;
      const ov = overrides[gene.id] ?? { mode: 'default' };
      const isKnockedOut = ov.mode === 'knocked_out';
      const isInjected =
        ov.mode === 'injected' || (gene.category === 'custom' && ov.mode !== 'knocked_out');

      // Check epigenetic silencing across any epoch from its unlock onward
      const silencedEpochs = run.epochs
        .filter((ep) => ep.epoch >= slot.epoch && ep.silencedGeneIds.includes(gene.id))
        .map((ep) => `E${ep.epoch}`);
      const isSilenced = !isKnockedOut && silencedEpochs.length > 0;

      const isEarlyShift = !isKnockedOut && slot.baselineEpoch !== null && slot.epoch < slot.baselineEpoch;
      const isCompensating =
        !isKnockedOut &&
        !isSilenced &&
        (compensatingSet.has(gene.id) ||
          (noGlass && (gene.id === 'copper' || gene.id === 'ceramic' || gene.id === 'crystal' || gene.id === 'steel')) ||
          (noRubber && (gene.id === 'steel' || gene.id === 'fossil')));

      const unlocked = run.unlockedAtEpoch[gene.id] !== null;
      const healingArcForGene = repairProfile.arcs.find(
        (arc) =>
          arc.missingGeneId !== 'oxidation_debt' &&
          arc.healerGeneId === gene.id &&
          arc.repairEpoch === slot.epoch,
      );
      const compArcForGene = repairProfile.arcs.find(
        (arc) => arc.missingGeneId !== 'oxidation_debt' && arc.compensatorGeneIds.includes(gene.id),
      );
      const woundArcForGene = repairProfile.arcs.find((arc) => arc.missingGeneId === gene.id);

      let status: TechNodeStatus = 'active';
      let statusLabel = `E${slot.epoch}`;
      if (isKnockedOut) {
        status = 'knocked_out';
        statusLabel = '缺失断口';
      } else if (isInjected && isSilenced) {
        status = 'silenced';
        statusLabel = `封锁 ${silencedEpochs[0]}`;
      } else if (isInjected) {
        status = 'injected';
        statusLabel = `E${slot.epoch} 异变`;
      } else if (isEarlyShift) {
        status = 'early_shift';
        statusLabel = healingArcForGene ? `金缮早产 E${slot.epoch}` : `早产 E${slot.epoch}`;
      } else if (isSilenced) {
        status = 'silenced';
        statusLabel = `沉默 ${silencedEpochs[0]}`;
      } else if (isCompensating) {
        status = 'compensated';
        statusLabel = '代偿肥大';
      } else if (healingArcForGene) {
        status = 'active';
        statusLabel = `金缮愈合 E${slot.epoch}`;
      } else if (!unlocked) {
        status = 'locked';
        statusLabel = '未解锁';
      }

      const accentColor =
        status === 'knocked_out'
          ? '#F87171'
          : status === 'compensated'
            ? '#F59E0B'
            : status === 'early_shift'
              ? '#34D399'
              : status === 'silenced'
                ? '#94A3B8'
                : healingArcForGene
                  ? '#FDE68A'
                  : GENE_COLORS[gene.id] ?? '#E9DCC3';

      const hoverTitle = `${gene.name} · ${statusLabel}`;
      const hoverDetail = isKnockedOut
        ? woundArcForGene
          ? `【缺失断口】${woundArcForGene.lostOrgan} → 触发「${woundArcForGene.organShortName}」代偿，后续将由「${woundArcForGene.healerShortName}」执行「${woundArcForGene.repairShortName}」金缮修复。（点击重新接通）`
          : `点击重新接通「${gene.name}」。当前缺失正迫使上层结构走异常代偿路径。`
        : healingArcForGene
          ? `【金缮修复源】${healingArcForGene.repairShortName}：${healingArcForGene.repairStory}`
          : isEarlyShift
            ? `受物质缺口压强驱动，比人类基准线（E${slot.baselineEpoch}）提前至 E${slot.epoch} 解锁并启动跨纪元金缮修复！`
            : isSilenced
              ? `在 ${silencedEpochs.join('/')} 被表观沉默封锁，下游演化分支受抑。`
              : isCompensating && compArcForGene
                ? `【器官代偿肥大】替代缺失的「${compArcForGene.missingGeneName}」演化出「${compArcForGene.organShortName}」：${compArcForGene.detourMechanism}`
                : isCompensating
                  ? `替代缺失物质发生异常肥大，重塑上层社会结构。点击可拔断该基因。`
                  : `${gene.description}（点击直接拔断或切换）`;

      return {
        id: `mat:${gene.id}`,
        gene,
        shortName: gene.shortName,
        epoch: slot.epoch,
        baselineEpoch: slot.baselineEpoch,
        lane: slot.lane,
        status,
        statusLabel,
        accentColor,
        hoverTitle,
        hoverDetail,
        isClickable: true,
        isRevealed: slot.epoch <= revealedEpoch,
      };
    })
    .filter((x): x is MaterialTreeNode => Boolean(x));

  // Build Middle Stratum: 5 Era Structural & Compensatory Craft Hubs (E1..E5)
  const structuralNodes: StructuralTreeNode[] = blueprint.stages.map((st) => {
    const ep = st.epoch;
    let title = '';
    let subtitle = '';
    let state: StructuralTreeNode['state'] = 'healthy';

    if (st.archetype === 'iron_fossil_wall') {
      state = 'frozen';
      title = ep === 1 ? '铁幕武器封库' : ep <= 3 ? '静默壁垒结构' : '低熵停滞冻层';
      subtitle = st.hasIronSeal ? '高危技术表观封印' : '零演化刚性防线';
    } else if (st.archetype === 'purification_spire') {
      state = 'zealot';
      title = ep === 3 ? '纯化清洗圣坛' : ep === 4 ? '教义审查中枢' : '道德高压尖塔';
      subtitle = '理性退潮 · 善意狂热';
    } else if (st.archetype === 'predator_citadel') {
      state = 'predator';
      title = ep === 3 ? '套利夺舍奇点' : ep === 4 ? '铁腕掠夺枢纽' : '捕食霸权要塞';
      subtitle = '强权撕毁温和温床';
    } else if (st.archetype === 'cold_hive_rail') {
      state = 'rigid';
      title = ep === 2 ? '零曲线钢轨网' : ep === 3 ? '刚性齿轨集群' : ep === 4 ? '冷血算力矩阵' : '精密蚁巢中枢';
      subtitle = '缺橡胶 · 柔韧归零';
    } else if (st.archetype === 'blackbox_oligarch') {
      state = 'compensating';
      title =
        ep === 1
          ? '青铜黑盒与铜镜'
          : ep === 2
            ? '压力釜代偿肥大'
            : ep === 3
              ? st.earlyPolymer
                ? '化工跃迁·树脂早产'
                : '密闭高压工坊'
              : ep === 4
                ? '寡头光学垄断塔'
                : '抛物金镜观测权';
      subtitle = '缺玻璃 · 透明权上移';
    } else if (st.archetype === 'fragile_garden') {
      state = 'fragile';
      title = ep === 1 ? '零压强晶阁' : '廉价超导温床';
      subtitle = '缺口清零 · 免疫真空';
    } else if (st.archetype === 'cancer_smokestack') {
      state = 'overheat';
      title = ep <= 3 ? '高燃熵债锅炉' : '失控扩张烟囱';
      subtitle = `最大熵债 ${st.entropyPressure}`;
    } else {
      state = 'healthy';
      const baseTitles: Record<EpochNumber, [string, string]> = {
        1: ['透明光学与容器', '玻璃 + 冶金均衡'],
        2: ['柔性密封与动力', '橡胶 + 能源协同'],
        3: ['电气传导与网格', '开放基础设施'],
        4: ['硅基算力与互联', '分布式认知网络'],
        5: ['负熵循环代谢核', '消化熵债 · 稳态呼吸'],
      };
      [title, subtitle] = baseTitles[ep];
    }

    const colorMap: Record<StructuralTreeNode['state'], string> = {
      healthy: '#5EEAD4',
      compensating: '#F59E0B',
      rigid: '#38BDF8',
      frozen: '#94A3B8',
      zealot: '#D8B4FE',
      predator: '#FB7185',
      fragile: '#7DD3FC',
      overheat: '#F87171',
    };

    const maxGapMeta = DEMAND_META[st.snapshot.maxGap.demand];
    const emergent = st.snapshot.emergentStructure ?? null;

    // Determine whether this era's structural hub is intact, wounded, compensating, or Kintsugi-repaired!
    const activeWoundArcs = repairProfile.arcs.filter(
      (arc) => arc.missingGeneId !== 'oxidation_debt' && ep >= arc.woundEpoch,
    );
    const repairedHere = activeWoundArcs.some(
      (arc) => arc.repairEpoch !== null && ep >= arc.repairEpoch,
    );
    const hasAerobicLeapHere = st.oxidationFork === 'aerobic_leap';
    let repairState: StructuralTreeNode['repairState'] = 'intact';
    let hubHealingProgress = 100;
    if (activeWoundArcs.length > 0) {
      const leadArc = activeWoundArcs[0];
      if (repairedHere || hasAerobicLeapHere) {
        repairState = 'repaired';
        const sinceRep = leadArc.repairEpoch !== null ? Math.max(0, ep - leadArc.repairEpoch) : 0;
        hubHealingProgress = Math.min(96, 66 + sinceRep * 12);
      } else if (leadArc.compensatorGeneIds.length > 0) {
        repairState = 'compensating';
        hubHealingProgress = Math.min(48, 22 + (ep - leadArc.woundEpoch) * 10);
      } else {
        repairState = 'wounded';
        hubHealingProgress = 12;
      }
      // If a non-glass/non-rubber material (like steel/copper/fossil) is knocked out on an otherwise healthy hub,
      // give the hub its imaginative compensatory/repaired title!
      if (state === 'healthy') {
        state = 'compensating';
        title =
          repairState === 'repaired'
            ? leadArc.repairShortName.slice(0, 8)
            : leadArc.organShortName.split('·')[0].trim().slice(0, 8);
        subtitle =
          repairState === 'repaired'
            ? `金缮愈合 ${hubHealingProgress}%`
            : `缺${leadArc.missingGeneName} · 异质代偿`;
      } else if (repairState === 'repaired') {
        subtitle = `金缮缝合 · ${leadArc.repairShortName.slice(0, 6)}`;
      }
    } else if (hasAerobicLeapHere) {
      repairState = 'repaired';
      hubHealingProgress = 92;
    }

    return {
      id: `struct:e${ep}`,
      epoch: ep,
      title,
      subtitle,
      state,
      repairState,
      healingProgress: hubHealingProgress,
      accentColor: repairState === 'repaired' && activeWoundArcs.length > 0 ? '#FDE68A' : colorMap[state],
      emergentStructure: emergent,
      chaosEpoch: chaosMirror.epochs[ep - 1],
      hoverTitle: `E${ep} 工艺结构 · ${title}`,
      hoverDetail: `${subtitle}。当前最大物质缺口：${maxGapMeta.label}（${Math.round(st.snapshot.maxGap.value)}），净抗熵 ${st.antiEntropyIndex}${activeWoundArcs[0] ? `；${repairState === 'repaired' ? activeWoundArcs[0].repairStory : activeWoundArcs[0].detourMechanism}` : ''}${emergent ? ` 本纪元额外涌现结构「${emergent.name}」。` : ''}`,
      isRevealed: ep <= revealedEpoch,
    };
  });

  // Build Top Stratum: 5 Era Social & Civilization Canopy Crests (E1..E5)
  const canopyNodes: CanopyEraNode[] = blueprint.stages.map((st) => {
    const oxTag =
      st.oxidationFork === 'aerobic_leap'
        ? '有氧跃迁'
        : st.oxidationFork === 'toxic_collapse'
          ? '毒化崩塌'
          : st.oxidationFork === 'external_control'
            ? '强控转嫁'
            : null;

    const enzymeFlip = st.enzymeFlip
      ? {
          id: st.enzymeFlip.id,
          name: ENZYME_META[st.enzymeFlip.id].name,
          shortTag: st.enzymeFlip.shortTag,
          polarity: st.enzymeFlip.polarity,
          summary: st.enzymeFlip.summary,
          color: ENZYME_COLORS[st.enzymeFlip.id],
        }
      : null;

    const socialLabels: Record<typeof st.socialTopology, string> = {
      egalitarian_web: '平权星网',
      oligarch_pyramid: '寡头金字塔',
      rigid_hive_grid: '冷血网格蚁巢',
      iron_garrison: '铁幕守备军团',
      zealot_ring: '圣光向心教团',
      warband_swarm: '铁腕掠夺战团',
      complacent_drift: '温室安逸漂浮',
    };

    const culturalEvent = culturalEvolution.events[st.epoch - 1] ?? culturalEvolution.events[0];

    return {
      id: `canopy:e${st.epoch}`,
      epoch: st.epoch,
      epochName: EPOCH_META[st.epoch].name,
      eraSpan: st.eraSpan,
      phenotypeName: st.snapshot.phenotype.name,
      socialTitle: socialLabels[st.socialTopology],
      archetype: st.archetype,
      antiEntropyIndex: st.antiEntropyIndex,
      accentColor: st.palette.accent,
      oxidationFork: st.oxidationFork,
      oxidationTag: oxTag,
      stochasticEvent: st.snapshot.stochasticEvent ?? null,
      culturalEvent,
      enzymeFlip,
      hoverTitle: st.hoverTitle,
      hoverDetail: st.hoverDetail,
      isRevealed: st.epoch <= revealedEpoch,
    };
  });

  // Build Living Causal Conduits wiring Roots -> Structural Hubs -> Era Canopy -> Final Wonder
  const conduits: CausalConduit[] = [];

  // 1. Material Nodes -> Structural Hubs (normal, broken, compensatory bypass, or mutation surge!)
  const labeledCompArcs = new Set<string>();
  for (const mn of materialNodes) {
    const targetStruct = `struct:e${mn.epoch}`;
    if (mn.status === 'knocked_out') {
      conduits.push({
        id: `c:${mn.id}->${targetStruct}`,
        fromId: mn.id,
        toId: targetStruct,
        fromEpoch: mn.epoch,
        toEpoch: mn.epoch,
        kind: 'broken',
        color: '#F87171',
      });
    } else if (mn.status === 'compensated') {
      const matchingArc = repairProfile.arcs.find(
        (arc) => arc.missingGeneId !== 'oxidation_debt' && arc.compensatorGeneIds.includes(mn.gene.id),
      );
      let detourLabel: string | undefined;
      if (matchingArc && !labeledCompArcs.has(matchingArc.id)) {
        detourLabel = `代偿 · ${matchingArc.organShortName.split('·')[0].trim()}`;
        labeledCompArcs.add(matchingArc.id);
      }
      conduits.push({
        id: `c:${mn.id}->${targetStruct}`,
        fromId: mn.id,
        toId: targetStruct,
        fromEpoch: mn.epoch,
        toEpoch: mn.epoch,
        kind: 'compensatory',
        color: '#F59E0B',
        label: detourLabel,
      });
      // Compensatory cascade also feeds forward to the next era structural hub!
      if (mn.epoch < 5) {
        const nextEp = (mn.epoch + 1) as EpochNumber;
        conduits.push({
          id: `c:${mn.id}->struct:e${nextEp}`,
          fromId: mn.id,
          toId: `struct:e${nextEp}`,
          fromEpoch: mn.epoch,
          toEpoch: nextEp,
          kind: 'compensatory',
          color: '#F59E0B',
        });
      }
    } else if (mn.status === 'injected') {
      conduits.push({
        id: `c:${mn.id}->${targetStruct}`,
        fromId: mn.id,
        toId: targetStruct,
        fromEpoch: mn.epoch,
        toEpoch: mn.epoch,
        kind: 'mutation_surge',
        color: mn.accentColor,
      });
    } else if (mn.status === 'early_shift') {
      conduits.push({
        id: `c:${mn.id}->${targetStruct}`,
        fromId: mn.id,
        toId: targetStruct,
        fromEpoch: mn.epoch,
        toEpoch: mn.epoch,
        kind: 'early_shift',
        color: '#34D399',
      });
    } else if (mn.status === 'silenced') {
      const lockEp = Math.min(5, mn.epoch + 1) as EpochNumber;
      conduits.push({
        id: `c:lock:${mn.id}`,
        fromId: `canopy:e${lockEp}`,
        toId: mn.id,
        fromEpoch: lockEp,
        toEpoch: mn.epoch,
        kind: 'silencing_chain',
        color: '#94A3B8',
      });
    } else if (mn.status === 'active') {
      conduits.push({
        id: `c:${mn.id}->${targetStruct}`,
        fromId: mn.id,
        toId: targetStruct,
        fromEpoch: mn.epoch,
        toEpoch: mn.epoch,
        kind: 'normal',
        color: mn.accentColor,
      });
    }
  }

  // 1.5 Cross-Epoch Kintsugi Repair Bridges: sweeping luminous gold-emerald suture from healer node back to wounded structural hub!
  for (const arc of repairProfile.arcs) {
    if (arc.missingGeneId === 'oxidation_debt' || arc.repairEpoch === null) continue;
    const healerMatId =
      arc.healerGeneId !== 'aerobic_detox' &&
      materialNodes.some((m) => m.id === `mat:${arc.healerGeneId}`)
        ? `mat:${arc.healerGeneId}`
        : `struct:e${arc.repairEpoch}`;
    const woundStructId = `struct:e${arc.woundEpoch}`;
    conduits.push({
      id: `c:kintsugi:${arc.missingGeneId}:${arc.repairEpoch}`,
      fromId: healerMatId,
      toId: woundStructId,
      fromEpoch: arc.repairEpoch,
      toEpoch: arc.woundEpoch,
      kind: 'kintsugi_repair',
      color: '#FDE68A',
      label: `金缮 · ${arc.repairShortName}`,
    });
  }

  // 2. Structural Hubs -> Canopy Era Nodes + Horizontal Era-to-Era Structural Progression
  for (let i = 0; i < 5; i++) {
    const ep = (i + 1) as EpochNumber;
    const st = structuralNodes[i];
    const ca = canopyNodes[i];

    conduits.push({
      id: `c:struct:e${ep}->canopy:e${ep}`,
      fromId: st.id,
      toId: ca.id,
      fromEpoch: ep,
      toEpoch: ep,
      kind: st.state === 'compensating' ? 'compensatory' : st.state === 'predator' || st.state === 'zealot' ? 'mutation_surge' : 'normal',
      color: st.accentColor,
    });

    if (ep < 5) {
      const nextEp = (ep + 1) as EpochNumber;
      conduits.push({
        id: `c:struct:e${ep}->struct:e${nextEp}`,
        fromId: `struct:e${ep}`,
        toId: `struct:e${nextEp}`,
        fromEpoch: ep,
        toEpoch: nextEp,
        kind: structuralNodes[i + 1].state === 'compensating' ? 'compensatory' : 'normal',
        color: structuralNodes[i + 1].accentColor,
      });

      conduits.push({
        id: `c:canopy:e${ep}->canopy:e${nextEp}`,
        fromId: `canopy:e${ep}`,
        toId: `canopy:e${nextEp}`,
        fromEpoch: ep,
        toEpoch: nextEp,
        kind: 'spine',
        color: canopyNodes[i + 1].accentColor,
      });
    }
  }

  // Build concise key divergences list up to currently revealedEpoch (including stochastic twists!)
  const keyDivergences: string[] = [];
  if (noGlass) keyDivergences.push('缺玻璃 → 青铜黑盒与金镜寡头代偿');
  if (noRubber && revealedEpoch >= 2) keyDivergences.push('缺橡胶 → 零曲线刚性钢轨蚁巢');
  if (curPolymerEpoch < basePolymerEpoch && revealedEpoch >= curPolymerEpoch) {
    keyDivergences.push(`合成树脂提前至 E${curPolymerEpoch} 早产`);
  }
  for (const c of canopyNodes) {
    if (!c.isRevealed) continue;
    if (c.enzymeFlip) {
      keyDivergences.push(`E${c.epoch} ${c.enzymeFlip.shortTag}（${c.enzymeFlip.polarity}）`);
    }
  }
  const revealedEmergent = structuralNodes
    .filter((s) => s.isRevealed && s.emergentStructure)
    .map((s) => s.emergentStructure!);
  if (revealedEmergent.length > 0) {
    const latestStruct = revealedEmergent[revealedEmergent.length - 1];
    keyDivergences.unshift(`E${latestStruct.epoch} 随机异构 · ${latestStruct.name}`);
  }
  const revealedStochastic = canopyNodes
    .filter((c) => c.isRevealed && c.stochasticEvent)
    .map((c) => c.stochasticEvent!);
  if (revealedStochastic.length > 0) {
    const latestStoch = revealedStochastic[revealedStochastic.length - 1];
    keyDivergences.unshift(`E${latestStoch.epoch} 随机事件 · ${latestStoch.name}`);
  }
  const anySilenced = run.epochs.some(
    (e) => e.epoch <= revealedEpoch && e.silencedGeneIds.length > 0,
  );
  if (anySilenced && keyDivergences.length < 3) {
    keyDivergences.push('触发高压表观沉默封锁');
  }
  if (keyDivergences.length === 0) {
    keyDivergences.push(
      revealedEpoch === 5
        ? '五纪元物质均衡 · 成功跨越有氧跃迁'
        : `E${revealedEpoch} 演化推进中 · 物质代谢稳态发育`,
    );
  }

  const activeStage = blueprint.stages[revealedEpoch - 1] ?? blueprint.stages[4];
  const activeCanopy = canopyNodes[revealedEpoch - 1] ?? canopyNodes[4];
  const activeStructural = structuralNodes[revealedEpoch - 1] ?? structuralNodes[4];
  const activeSnap = run.epochs[revealedEpoch - 1] ?? run.finalEpoch;

  const archetypeDomeMap: Record<MonumentArchetype, DomeVisualStyle> = {
    aerobic_sanctuary: 'breathing_sanctuary',
    blackbox_oligarch: 'skewed_bronze',
    cold_hive_rail: 'rigid_grid',
    iron_fossil_wall: 'iron_ceiling',
    purification_spire: 'zealot_halo',
    predator_citadel: 'cracked_overheat',
    cancer_smokestack: 'cracked_overheat',
    fragile_garden: 'fragile_bubble',
  };

  const wonderSeverity: WonderPresentation['severity'] =
    revealedEpoch === 5
      ? blueprint.finalSeverity
      : activeStage.antiEntropyIndex >= 68
        ? 'healthy'
        : activeStage.antiEntropyIndex >= 42
          ? 'warning'
          : 'critical';

  // Compute per-epoch thermodynamic curve: Great Oxidation Entropy Debt vs Civilization Compensation Net + Kintsugi Repair Power
  const thermodynamicSeries: ThermodynamicPoint[] = blueprint.stages.map((st, idx) => {
    const ep = st.epoch;
    if (ep > revealedEpoch) {
      return {
        epoch: ep,
        epochLabel: `E${ep}`,
        oxidationDebt: null,
        compensationNet: null,
        netMargin: null,
        repairPower: null,
        isRepairMilestone: false,
      };
    }
    const snap = run.epochs[idx] ?? st.snapshot;
    const peakDebt = Math.round(
      Math.max(snap.debts.eco, snap.debts.ali, snap.debts.cog, snap.debts.vio),
    );
    const craftValues = Object.values(snap.crafts);
    const meanCraft =
      craftValues.reduce((sum, v) => sum + v, 0) / Math.max(1, craftValues.length);
    const hasAerobicDetox = snap.epigeneticEvents.some((ev) => ev.type === 'aerobic_detox');
    const structCount = snap.accumulatedStructures?.length ?? 0;
    const compNet = Math.max(
      0,
      Math.min(
        100,
        Math.round(
          0.58 * st.antiEntropyIndex +
            0.38 * meanCraft +
            (hasAerobicDetox ? 8 : 0) +
            Math.min(6, structCount * 2),
        ),
      ),
    );
    const repairPower = repairProfile.perEpochRepairPower[idx] ?? 0;
    const isRepairMilestone =
      repairProfile.arcs.some((arc) => arc.repairEpoch === ep) ||
      snap.oxidationEvents.some((o) => o.fork === 'aerobic_leap');
    return {
      epoch: ep,
      epochLabel: `E${ep}`,
      oxidationDebt: peakDebt,
      compensationNet: compNet,
      netMargin: compNet - peakDebt,
      repairPower,
      isRepairMilestone,
    };
  });

  // Unified bespoke Wonder artwork resolution:
  // Cultural bespoke artworks (somatic_ascetic, celestial_inland, clockwork_chivalry, lacquer_alchemy, photonic_crystal)
  // take precedence for their respective material-knockout branches; otherwise defer to Kintsugi/Bio-Ceramic repair override.
  const wonderArtworkKey: UnifiedWonderArtworkKey =
    culturalEvolution.artworkOverride ?? repairProfile.artworkOverride ?? null;

  const wonder: WonderPresentation = {
    epoch: revealedEpoch,
    epochName: EPOCH_META[revealedEpoch].name,
    isFinale: revealedEpoch === 5,
    archetype: activeStage.archetype,
    domeStyle:
      revealedEpoch === 5
        ? blueprint.finalDomeStyle
        : archetypeDomeMap[activeStage.archetype],
    phenotypeName: activeSnap.phenotype.name,
    phenotypeSubtitle: activeSnap.phenotype.subtitle,
    displayCivilizationName:
      chaosMirror.civilizationTitleOverride ?? culturalEvolution.displayCivilizationName,
    displaySubtitle: culturalEvolution.displaySubtitle,
    wonderArtworkKey,
    culturalOverlay: culturalEvolution.overlayKind,
    culturalEvolution,
    socialTitle: activeCanopy.socialTitle,
    antiEntropyScore: chaosMirror.metrics.negentropyScore,
    antiEntropyVerdict:
      revealedEpoch === 5
        ? blueprint.antiEntropyVerdict
        : activeSnap.causalHeadline || `${EPOCH_META[revealedEpoch].name}阶段演化进行中`,
    severity: wonderSeverity,
    accentColor: activeStage.palette.accent,
    trilemma: {
      sur: Math.round(activeSnap.trilemma.sur),
      exp: Math.round(activeSnap.trilemma.exp),
      sym: Math.round(activeSnap.trilemma.sym),
    },
    debts: {
      eco: Math.round(activeSnap.debts.eco),
      ali: Math.round(activeSnap.debts.ali),
      cog: Math.round(activeSnap.debts.cog),
      vio: Math.round(activeSnap.debts.vio),
    },
    currentStochasticEvent: activeCanopy.stochasticEvent,
    currentEmergentStructure: activeStructural.emergentStructure,
    accumulatedStructures: revealedEmergent,
    thermodynamicSeries,
    repairProfile,
    chaosMirror,
    keyDivergences: keyDivergences.slice(0, 3),
  };

  return {
    blueprint,
    revealedEpoch,
    materialNodes,
    structuralNodes,
    canopyNodes,
    conduits,
    wonder,
    repairProfile,
    culturalEvolution,
    chaosMirror,
    activeSummary: keyDivergences[0] ?? wonder.antiEntropyVerdict,
  };
}
