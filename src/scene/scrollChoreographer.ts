import { BASE_GENES, DEMAND_META, ENZYME_META, EPOCH_META } from '../engine/geneCatalog';
import type {
  EnzymeId,
  EpochNumber,
  EpochSnapshot,
  GeneControlState,
  GeneNode,
  OxidationFork,
  PhenotypeId,
  SimulationRun,
} from '../engine/types';
import { computeCausalChainVisual, type SocialTopology } from './civVisualMetrics';

export type MonumentArchetype =
  | 'aerobic_sanctuary'
  | 'blackbox_oligarch'
  | 'cold_hive_rail'
  | 'iron_fossil_wall'
  | 'purification_spire'
  | 'cancer_smokestack'
  | 'fragile_garden'
  | 'predator_citadel';

export type DomeVisualStyle =
  | 'breathing_sanctuary'
  | 'skewed_bronze'
  | 'rigid_grid'
  | 'iron_ceiling'
  | 'zealot_halo'
  | 'cracked_overheat'
  | 'fragile_bubble';

export interface ScrollSkyPalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  mountainFar: string;
  mountainNear: string;
  archLit: string;
  archMid: string;
  archShadow: string;
  accent: string;
  groundTop: string;
  groundDeep: string;
  domeColor: string;
  crowdColor: string;
}

export interface EpochScrollStage {
  epoch: EpochNumber;
  epochName: string;
  eraSpan: string;
  /** 横向归一化起止区间 [0..1]：E1-E4 占左侧 62%，E5 终态主景占右侧 38% */
  xStart: number;
  xEnd: number;
  xCenter: number;
  isFinale: boolean;
  archetype: MonumentArchetype;
  socialTopology: SocialTopology;
  palette: ScrollSkyPalette;
  /** 抗熵韧性 0..100（越高越能把宇宙熵增转化为有序负熵） */
  antiEntropyIndex: number;
  /** 外部熵增压力 0..100（maxDebt） */
  entropyPressure: number;
  /** 建筑整体高度倍率 0.45..1.15 */
  scaleFactor: number;
  /** 缺失玻璃导致的光学空洞 + 青铜黑盒代偿 */
  missingGlass: boolean;
  /** E2+ 缺失橡胶导致的柔韧断裂 + 刚性齿轨代偿 */
  missingRubber: boolean;
  /** 提前解锁合成树脂 */
  earlyPolymer: boolean;
  /** 本纪元是否存在大氧化崩溃塌陷 */
  hasToxicCollapse: boolean;
  oxidationFork: OxidationFork | null;
  enzymeFlip: {
    id: EnzymeId;
    shortTag: string;
    polarity: string;
    summary: string;
  } | null;
  /** 本纪元被表观沉默的基因 ID（绘制垂向封锁锁线） */
  silencedGeneIds: string[];
  hasMethylation: boolean;
  hasIronSeal: boolean;
  /** 极简画卷短铭文（2-6 字，仅关键异变才出现，平时留空保持留白） */
  quietTag: string | null;
  quietTagTone: 'neutral' | 'amber' | 'crimson' | 'emerald' | 'violet' | 'ice';
  /** 悬停单行因果说明 */
  hoverTitle: string;
  hoverDetail: string;
  snapshot: EpochSnapshot;
}

export type VeinEpochStatus =
  | 'locked'
  | 'active'
  | 'knocked_out'
  | 'compensated'
  | 'silenced'
  | 'injected';

export interface ScrollMaterialVein {
  geneId: string;
  gene: GeneNode;
  shortName: string;
  color: string;
  isPrimaryRow: boolean;
  isKnockedOut: boolean;
  isInjected: boolean;
  /** E1..E5 逐纪元状态 */
  epochStatuses: VeinEpochStatus[];
  /** 代偿膨胀系数（缺玻璃时陶瓷/钢铁/水晶脉发亮变粗；缺橡胶时钢铁/树脂脉发亮变粗） */
  surgeIntensity: number;
  hoverText: string;
}

export interface ScrollBlueprint {
  stages: EpochScrollStage[];
  veins: ScrollMaterialVein[];
  finalPhenotypeId: PhenotypeId;
  finalPhenotypeName: string;
  finalPhenotypeSubtitle: string;
  finalSeverity: 'healthy' | 'warning' | 'critical';
  finalDomeStyle: DomeVisualStyle;
  finalAntiEntropyScore: number;
  antiEntropyVerdict: string;
  finalSocialTopology: SocialTopology;
  finalSocialTitle: string;
  finalPalette: ScrollSkyPalette;
  /** 供画布判断是否有真实改变发生 */
  hasAnyMutation: boolean;
}

const EPOCH_X_BOUNDS: [number, number][] = [
  [0.02, 0.165], // E1 (14.5%)
  [0.165, 0.315], // E2 (15%)
  [0.315, 0.47], // E3 (15.5%)
  [0.47, 0.625], // E4 (15.5%)
  [0.625, 0.98], // E5 Finale Hero Stage (35.5%)
];

export const ARCHETYPE_PALETTES: Record<MonumentArchetype, ScrollSkyPalette> = {
  // 纪念碑谷 / Gris 式暮青暖金：清澈、高级、富有呼吸感
  aerobic_sanctuary: {
    skyTop: '#0E1C2A',
    skyMid: '#1C3B4B',
    skyHorizon: '#426B72',
    mountainFar: '#1A3442',
    mountainNear: '#132632',
    archLit: '#E9DCC3',
    archMid: '#B9C7BF',
    archShadow: '#233D47',
    accent: '#6EE7B7',
    groundTop: '#162933',
    groundDeep: '#0B141C',
    domeColor: '#5EEAD4',
    crowdColor: '#FDE68A',
  },
  // 缺玻璃：暗铜暮褐 + 顶层琥珀金镜
  blackbox_oligarch: {
    skyTop: '#171210',
    skyMid: '#31231B',
    skyHorizon: '#634631',
    mountainFar: '#2A1D16',
    mountainNear: '#1E140F',
    archLit: '#DFB072',
    archMid: '#9B6E43',
    archShadow: '#2C1D15',
    accent: '#FBBF24',
    groundTop: '#211712',
    groundDeep: '#100B08',
    domeColor: '#F59E0B',
    crowdColor: '#FCD34D',
  },
  // 缺橡胶：冰冷银灰 + 锐利冰蓝（零暖色）
  cold_hive_rail: {
    skyTop: '#0D131C',
    skyMid: '#1C293B',
    skyHorizon: '#3B526B',
    mountainFar: '#1A2535',
    mountainNear: '#111A26',
    archLit: '#C8D8E8',
    archMid: '#6E859E',
    archShadow: '#1A2433',
    accent: '#38BDF8',
    groundTop: '#141D29',
    groundDeep: '#0A0F17',
    domeColor: '#38BDF8',
    crowdColor: '#7DD3FC',
  },
  // 铁幕活化石：低矮冷硬玄铁灰（静止、封闭）
  iron_fossil_wall: {
    skyTop: '#12151A',
    skyMid: '#232830',
    skyHorizon: '#454C56',
    mountainFar: '#252A32',
    mountainNear: '#1A1E24',
    archLit: '#AEB6C2',
    archMid: '#67707D',
    archShadow: '#1D2128',
    accent: '#94A3B8',
    groundTop: '#191D24',
    groundDeep: '#0D1014',
    domeColor: '#94A3B8',
    crowdColor: '#CBD5E1',
  },
  // 道德清洗神权体：暮紫 + 炫目纯白尖塔
  purification_spire: {
    skyTop: '#1A1126',
    skyMid: '#372052',
    skyHorizon: '#704B8C',
    mountainFar: '#2D1A42',
    mountainNear: '#1E112E',
    archLit: '#F8F4FF',
    archMid: '#C4B0DC',
    archShadow: '#35224D',
    accent: '#E9D5FF',
    groundTop: '#211430',
    groundDeep: '#10091A',
    domeColor: '#D8B4FE',
    crowdColor: '#F5E8FF',
  },
  // 高燃癌变扩张体：炭黑 + 暗红焦橙沸腾
  cancer_smokestack: {
    skyTop: '#1A0D0E',
    skyMid: '#3E1615',
    skyHorizon: '#8A3324',
    mountainFar: '#331413',
    mountainNear: '#210D0D',
    archLit: '#F2A57E',
    archMid: '#A64632',
    archShadow: '#2B1110',
    accent: '#FB7185',
    groundTop: '#241010',
    groundDeep: '#120708',
    domeColor: '#F87171',
    crowdColor: '#FDA4AF',
  },
  // 脆弱温室智者：柔和粉青无风梦幻
  fragile_garden: {
    skyTop: '#132433',
    skyMid: '#284C63',
    skyHorizon: '#6FA3B0',
    mountainFar: '#264759',
    mountainNear: '#1B3645',
    archLit: '#F2F9FA',
    archMid: '#A9DCE3',
    archShadow: '#2E5666',
    accent: '#7DD3FC',
    groundTop: '#1A3440',
    groundDeep: '#0E1E26',
    domeColor: '#BAE6FD',
    crowdColor: '#E0F2FE',
  },
  // 铁腕捕食夺舍：暗红铁骑撕裂温床
  predator_citadel: {
    skyTop: '#1A1016',
    skyMid: '#421922',
    skyHorizon: '#8F323B',
    mountainFar: '#33151C',
    mountainNear: '#220E13',
    archLit: '#EAB8B2',
    archMid: '#9E464E',
    archShadow: '#2E1218',
    accent: '#F87171',
    groundTop: '#231015',
    groundDeep: '#11070A',
    domeColor: '#FB7185',
    crowdColor: '#FCA5A5',
  },
};

const PRIMARY_VEIN_IDS = ['glass', 'rubber', 'steel', 'copper', 'paper', 'fossil', 'silicon'];

const VEIN_COLORS: Record<string, string> = {
  glass: '#7DD3FC',
  rubber: '#A78BFA',
  steel: '#CBD5E1',
  copper: '#F59E0B',
  paper: '#FDE68A',
  fossil: '#FB923C',
  silicon: '#38BDF8',
  superconductor: '#2DD4BF',
  abs_weapon: '#F87171',
  ceramic: '#D97706',
  crystal: '#C4B5FD',
  polymer: '#34D399',
  gunpowder: '#EF4444',
  coldchain: '#60A5FA',
  antibiotics: '#F472B6',
};

function pickEpochArchetype(
  snap: EpochSnapshot,
  noGlass: boolean,
  noRubberActive: boolean,
  hasPredatorCumulative: boolean,
  hasPurgeCumulative: boolean,
  hasIronCurtainCumulative: boolean,
): MonumentArchetype {
  const pheno = snap.phenotype.id;
  if (
    pheno === 'iron_fossil' ||
    hasIronCurtainCumulative ||
    snap.enzymeEvents.some((e) => e.enzymeId === 'iron_unifier') ||
    snap.epigeneticEvents.some((e) => e.type === 'iron_curtain_seal')
  ) {
    return 'iron_fossil_wall';
  }
  if (
    pheno === 'moral_theocracy' ||
    hasPurgeCumulative ||
    snap.enzymeEvents.some((e) => e.enzymeId === 'purification_purge')
  ) {
    return 'purification_spire';
  }
  if (
    hasPredatorCumulative ||
    snap.enzymeEvents.some((e) => e.enzymeId === 'predator_usurper')
  ) {
    return 'predator_citadel';
  }
  if (
    pheno === 'cold_hive' ||
    noRubberActive ||
    (snap.hormones.cor >= 74 && snap.hormones.oxy <= 38)
  ) {
    return 'cold_hive_rail';
  }
  if (pheno === 'cancer_expansion' || pheno === 'steel_infant') {
    return 'cancer_smokestack';
  }
  if (pheno === 'fragile_greenhouse') {
    return 'fragile_garden';
  }
  if (noGlass || (snap.hormones.ser <= 42 && snap.hormones.cor >= 58)) {
    return 'blackbox_oligarch';
  }
  return 'aerobic_sanctuary';
}

function computeAntiEntropyIndex(snap: EpochSnapshot): number {
  const maxDebt = Math.max(snap.debts.eco, snap.debts.ali, snap.debts.cog, snap.debts.vio);
  const meanDebt = (snap.debts.eco + snap.debts.ali + snap.debts.cog + snap.debts.vio) / 4;
  // 三难均衡度：完美抗熵需要存续、表达、共生在 33.3% 附近动态螺旋平衡
  const devSur = Math.abs(snap.trilemma.sur - 33.3);
  const devExp = Math.abs(snap.trilemma.exp - 33.3);
  const devSym = Math.abs(snap.trilemma.sym - 33.3);
  const balanceScore = Math.max(0, 100 - (devSur + devExp + devSym) * 2.1);

  const debtControl = Math.max(0, 100 - maxDebt * 0.68 - meanDebt * 0.32);
  const aerobicBonus = snap.oxidationEvents.some((o) => o.fork === 'aerobic_leap') ? 14 : 0;
  const collapsePenalty = snap.oxidationEvents.some((o) => o.fork === 'toxic_collapse') ? 22 : 0;
  const pathologyPenalty = snap.pathologies.length * 6;

  return Math.round(
    Math.max(
      8,
      Math.min(
        98,
        balanceScore * 0.52 + debtControl * 0.48 + aerobicBonus - collapsePenalty - pathologyPenalty,
      ),
    ),
  );
}

function mapDomeStyle(
  finalArchetype: MonumentArchetype,
  finalPhenotype: PhenotypeId,
): DomeVisualStyle {
  if (finalPhenotype === 'aerobic_symbiosis' && finalArchetype === 'aerobic_sanctuary') {
    return 'breathing_sanctuary';
  }
  if (finalArchetype === 'iron_fossil_wall') return 'iron_ceiling';
  if (finalArchetype === 'purification_spire') return 'zealot_halo';
  if (finalArchetype === 'cold_hive_rail') return 'rigid_grid';
  if (finalArchetype === 'blackbox_oligarch') return 'skewed_bronze';
  if (finalArchetype === 'fragile_garden') return 'fragile_bubble';
  return 'cracked_overheat';
}

function buildAntiEntropyVerdict(
  score: number,
  phenotypeId: PhenotypeId,
  domeStyle: DomeVisualStyle,
): string {
  if (phenotypeId === 'aerobic_symbiosis' && score >= 68) {
    return '负熵星穹稳态 · 能消化熵债并抵抗热寂';
  }
  if (domeStyle === 'iron_ceiling') {
    return '铁幕低熵封冻 · 以停止进化换取静默止血';
  }
  if (domeStyle === 'zealot_halo') {
    return '道德高压畸变 · 善意失去敬畏引发理性断层';
  }
  if (domeStyle === 'rigid_grid') {
    return '冷血精密蚁巢 · 高秩序但共情归零的反人格稳态';
  }
  if (domeStyle === 'skewed_bronze') {
    return '黑盒代偿偏斜 · 工艺提前跃迁但观测权寡头化';
  }
  if (domeStyle === 'fragile_bubble') {
    return '免疫真空温室 · 零压强盈余随时诱发夺舍反转';
  }
  return '高燃熵债失衡 · 负熵护盾龟裂逼近大氧化毒爆';
}

/**
 * 纯函数：将 CIV-BIO 5 纪元确定性推演结果编排为「左→右极简文明演化长卷」视觉蓝图
 */
export function buildScrollBlueprint(
  run: SimulationRun,
  baselineRun: SimulationRun,
  genes: GeneNode[],
  overrides: Record<string, GeneControlState>,
): ScrollBlueprint {
  const noGlass = overrides.glass?.mode === 'knocked_out';
  const noRubber = overrides.rubber?.mode === 'knocked_out';
  const basePolymerEpoch = baselineRun.unlockedAtEpoch.polymer ?? 5;
  const curPolymerEpoch = run.unlockedAtEpoch.polymer;

  let hasPredatorCumulative = false;
  let hasPurgeCumulative = false;
  let hasIronCurtainCumulative = false;

  const stages: EpochScrollStage[] = run.epochs.map((snap, idx) => {
    const [xStart, xEnd] = EPOCH_X_BOUNDS[idx];
    const xCenter = (xStart + xEnd) / 2;
    const isFinale = snap.epoch === 5;
    const noRubberActive = noRubber && snap.epoch >= 2;

    const primaryEnzyme = snap.enzymeEvents[0] ?? null;
    if (primaryEnzyme?.enzymeId === 'predator_usurper') hasPredatorCumulative = true;
    if (primaryEnzyme?.enzymeId === 'purification_purge') hasPurgeCumulative = true;
    if (primaryEnzyme?.enzymeId === 'iron_unifier') hasIronCurtainCumulative = true;

    const archetype = pickEpochArchetype(
      snap,
      noGlass,
      noRubberActive,
      hasPredatorCumulative,
      hasPurgeCumulative,
      hasIronCurtainCumulative,
    );
    const palette = ARCHETYPE_PALETTES[archetype];
    const causal = computeCausalChainVisual(snap, genes, overrides);
    const antiEntropyIndex = computeAntiEntropyIndex(snap);
    const maxDebt = Math.max(snap.debts.eco, snap.debts.ali, snap.debts.cog, snap.debts.vio);

    const oxEvent = snap.oxidationEvents[0] ?? null;
    const hasToxicCollapse = snap.oxidationEvents.some((o) => o.fork === 'toxic_collapse');
    const hasMethylation = snap.epigeneticEvents.some((e) => e.type === 'methylation');
    const hasIronSeal = snap.epigeneticEvents.some((e) => e.type === 'iron_curtain_seal');
    const earlyPolymer =
      curPolymerEpoch !== null &&
      curPolymerEpoch === snap.epoch &&
      curPolymerEpoch < basePolymerEpoch;

    // 极度克制的 2–6 字历史短铭文：只在真正关键的断层/代偿/跃迁处出现
    let quietTag: string | null = null;
    let quietTagTone: EpochScrollStage['quietTagTone'] = 'neutral';

    if (primaryEnzyme) {
      const mapShort: Record<EnzymeId, [string, EpochScrollStage['quietTagTone']]> = {
        iron_unifier: ['铁血整合', 'neutral'],
        predator_usurper: ['铁腕捕食', 'crimson'],
        purification_purge: ['纯化清洗', 'violet'],
        enlightenment_breaker: ['破壁启蒙', 'emerald'],
        symbiotic_accord: ['顺势共生', 'emerald'],
      };
      [quietTag, quietTagTone] = mapShort[primaryEnzyme.enzymeId];
    } else if (oxEvent) {
      if (oxEvent.fork === 'aerobic_leap') {
        quietTag = '有氧跃迁';
        quietTagTone = 'emerald';
      } else if (oxEvent.fork === 'toxic_collapse') {
        quietTag = '毒化崩塌';
        quietTagTone = 'crimson';
      } else {
        quietTag = '强控转嫁';
        quietTagTone = 'crimson';
      }
    } else if (earlyPolymer) {
      quietTag = '树脂早产';
      quietTagTone = 'amber';
    } else if (hasMethylation) {
      quietTag = '表观沉默';
      quietTagTone = 'ice';
    } else if (noRubberActive && snap.epoch === 2) {
      quietTag = '缺橡胶·钢轨化';
      quietTagTone = 'ice';
    } else if (noGlass && snap.epoch === 1) {
      quietTag = '缺玻璃·黑盒代偿';
      quietTagTone = 'amber';
    } else if (snap.phenotype.id === 'fragile_greenhouse' && snap.epoch <= 2) {
      quietTag = '脆弱温室';
      quietTagTone = 'ice';
    }

    const bodyMean =
      (snap.body.metabolism +
        snap.body.precision +
        snap.body.reach +
        snap.body.cognition +
        snap.body.deterrence) /
      5;
    const scaleFactor = Number(
      Math.max(0.48, Math.min(1.12, 0.44 + (bodyMean / 100) * 0.68)).toFixed(2),
    );

    const enzymeFlip = primaryEnzyme
      ? {
          id: primaryEnzyme.enzymeId,
          shortTag: ENZYME_META[primaryEnzyme.enzymeId].name.replace('酶', ''),
          polarity: primaryEnzyme.polarityShift,
          summary: primaryEnzyme.summary,
        }
      : null;

    const hoverTitle = `E${snap.epoch} ${EPOCH_META[snap.epoch].name} · ${snap.phenotype.name}`;
    const hoverDetail = enzymeFlip
      ? `${enzymeFlip.shortTag}（${enzymeFlip.polarity}）：${enzymeFlip.summary}`
      : oxEvent
        ? `${oxEvent.title}：${oxEvent.summary}`
        : earlyPolymer
          ? `缺口压强肥大化工与传感，合成树脂提前至 E${snap.epoch} 解锁。`
          : `${causal.anomalyTitle} → ${causal.socialTitle}（抗熵 ${antiEntropyIndex} · 最大缺口 ${DEMAND_META[snap.maxGap.demand].short} ${Math.round(snap.maxGap.value)}）`;

    return {
      epoch: snap.epoch,
      epochName: snap.epochName,
      eraSpan: snap.eraSpan,
      xStart,
      xEnd,
      xCenter,
      isFinale,
      archetype,
      socialTopology: causal.socialTopology,
      palette,
      antiEntropyIndex,
      entropyPressure: Math.round(maxDebt),
      scaleFactor,
      missingGlass: noGlass,
      missingRubber: noRubberActive,
      earlyPolymer,
      hasToxicCollapse,
      oxidationFork: oxEvent?.fork ?? null,
      enzymeFlip,
      silencedGeneIds: snap.silencedGeneIds,
      hasMethylation,
      hasIronSeal,
      quietTag,
      quietTagTone,
      hoverTitle,
      hoverDetail,
      snapshot: snap,
    };
  });

  // 构建地底物质 DNA 根脉（7 条核心地脉 + 任何活跃/注入的突变或自定义基因脉）
  const veinGeneIds: string[] = [...PRIMARY_VEIN_IDS];
  for (const g of genes) {
    const ov = overrides[g.id];
    const isExtraActive =
      (g.category === 'mutation' && ov?.mode === 'injected') ||
      (g.category === 'custom' && ov?.mode !== 'knocked_out');
    if (isExtraActive && !veinGeneIds.includes(g.id)) {
      veinGeneIds.push(g.id);
    }
  }

  const geneLookup = new Map<string, GeneNode>();
  for (const g of BASE_GENES) geneLookup.set(g.id, g);
  for (const g of genes) geneLookup.set(g.id, g);

  const veins: ScrollMaterialVein[] = veinGeneIds
    .map((id) => geneLookup.get(id))
    .filter((g): g is GeneNode => Boolean(g))
    .slice(0, 8)
    .map((gene) => {
      const ov = overrides[gene.id] ?? { mode: 'default' };
      const isKnockedOut = ov.mode === 'knocked_out';
      const isInjected =
        ov.mode === 'injected' || (gene.category === 'custom' && ov.mode !== 'knocked_out');

      // 判断该基因是否因缺失其它关键物质而进入“代偿膨胀”状态
      const isCompensating =
        !isKnockedOut &&
        ((noGlass && (gene.id === 'steel' || gene.id === 'copper' || gene.id === 'ceramic')) ||
          (noRubber && (gene.id === 'steel' || gene.id === 'fossil')));

      const epochStatuses: VeinEpochStatus[] = run.epochs.map((ep) => {
        if (isKnockedOut) return 'knocked_out';
        const ev = ep.genes.find((x) => x.geneId === gene.id);
        if (!ev) return 'locked';
        if (ev.status === 'silenced_full' || ev.status === 'silenced_partial') return 'silenced';
        if (ev.status === 'locked_epoch' || ev.status === 'locked_craft') return 'locked';
        if (isInjected) return 'injected';
        if (isCompensating) return 'compensated';
        return 'active';
      });

      const surgeIntensity = isCompensating ? 1 : isInjected ? 0.9 : 0;
      const hoverText = isKnockedOut
        ? `点击重新接通「${gene.name}」地脉（当前已拔断，触发替代结构代偿）`
        : isInjected
          ? `点击剥离异变「${gene.name}」地脉`
          : `点击拔断「${gene.name}」地脉 · ${gene.description}`;

      return {
        geneId: gene.id,
        gene,
        shortName: gene.shortName,
        color: VEIN_COLORS[gene.id] ?? '#FDE68A',
        isPrimaryRow: PRIMARY_VEIN_IDS.includes(gene.id),
        isKnockedOut,
        isInjected,
        epochStatuses,
        surgeIntensity,
        hoverText,
      };
    });

  const finale = stages[stages.length - 1];
  const finalCausal = computeCausalChainVisual(run.finalEpoch, genes, overrides);
  const finalDomeStyle = mapDomeStyle(finale.archetype, run.finalEpoch.phenotype.id);
  const antiEntropyVerdict = buildAntiEntropyVerdict(
    finale.antiEntropyIndex,
    run.finalEpoch.phenotype.id,
    finalDomeStyle,
  );

  const hasAnyMutation =
    Object.entries(overrides).some(([id, ov]) => {
      const g = geneLookup.get(id);
      if (!g) return false;
      if (g.category === 'base') return ov.mode === 'knocked_out';
      return ov.mode === 'injected';
    }) || genes.some((g) => g.category === 'custom');

  return {
    stages,
    veins,
    finalPhenotypeId: run.finalEpoch.phenotype.id,
    finalPhenotypeName: run.finalEpoch.phenotype.name,
    finalPhenotypeSubtitle: run.finalEpoch.phenotype.subtitle,
    finalSeverity: run.finalEpoch.phenotype.severity,
    finalDomeStyle,
    finalAntiEntropyScore: finale.antiEntropyIndex,
    antiEntropyVerdict,
    finalSocialTopology: finalCausal.socialTopology,
    finalSocialTitle: finalCausal.socialTitle,
    finalPalette: finale.palette,
    hasAnyMutation,
  };
}
