export type EpochNumber = 1 | 2 | 3 | 4 | 5;

export type DemandKey =
  | 'optics'
  | 'vessel'
  | 'seal'
  | 'energy'
  | 'transmission'
  | 'info'
  | 'mobility'
  | 'deterrence';

export type CraftKey =
  | 'metallurgy'
  | 'chemistry'
  | 'sensing'
  | 'electromagnetics'
  | 'coding'
  | 'bioenergy';

export type BodyKey =
  | 'metabolism'
  | 'precision'
  | 'reach'
  | 'cognition'
  | 'deterrence';

export type HormoneKey = 'dop' | 'oxy' | 'cor' | 'adr' | 'ser' | 'mel';

export type DebtKey = 'eco' | 'ali' | 'cog' | 'vio';

export type HardCeilingTag =
  | 'FRAGILE'
  | 'NO_BLOW'
  | 'OPAQUE'
  | 'CORROSIVE'
  | 'NO_ELASTIC'
  | 'LOW_TEMP'
  | 'NO_VACUUM'
  | 'FINITE_RES'
  | 'FLAMMABLE'
  | 'UNCONTROLLED'
  | 'POLLUTING'
  | 'HIGH_POWER'
  | 'RESISTANCE'
  | 'HEAT_WALL'
  | 'MAG_INTERFERENCE'
  | 'EXTINCTION_RISK'
  | 'NO_SYNTHESIS'
  | 'MAG_DRIFT'
  | 'SOIL_RUNOFF'
  | 'BIO_DRIFT';

export type EnzymeId =
  | 'iron_unifier'
  | 'predator_usurper'
  | 'purification_purge'
  | 'enlightenment_breaker'
  | 'symbiotic_accord';

export type PhenotypeId =
  | 'cold_hive'
  | 'steel_infant'
  | 'iron_fossil'
  | 'cancer_expansion'
  | 'moral_theocracy'
  | 'fragile_greenhouse'
  | 'aerobic_symbiosis'
  | 'evolving_transition';

export interface SocialProps {
  /** +1 极度垄断 / -1 去中心化平权 */
  concentration: number;
  /** +1 零容错刚性 / -1 高柔韧宽容 */
  rigidity: number;
  /** +1 极高生存盈余 / -1 高耗人力 */
  surplus: number;
  /** +1 人人可独立验证 / -1 黑盒垄断 */
  verifiability: number;
  /** +1 进攻远易防御 / -1 防御稳态占优 */
  offense_ratio: number;
}

export interface GeneNode {
  id: string;
  code: string;
  name: string;
  shortName: string;
  category: 'base' | 'mutation' | 'custom';
  origin_epoch: EpochNumber;
  craft_req: Partial<Record<CraftKey, number>>;
  accessibility: number;
  supply: Record<DemandKey, number>;
  hard_ceilings: HardCeilingTag[];
  craft_feedback: Partial<Record<CraftKey, number>>;
  social_props: SocialProps;
  debt_emission: Record<DebtKey, number>;
  debt_consumer?: Partial<Record<DebtKey, number>>;
  description: string;
  pixelIcon: string;
  historicalYear?: string;
  voxelEffectHint?: string;
}

export type GeneControlState =
  | { mode: 'default'; distribution?: 'uniform' | 'monopoly' }
  | { mode: 'knocked_out'; distribution?: 'uniform' | 'monopoly' }
  | { mode: 'injected'; epoch: EpochNumber; distribution?: 'uniform' | 'monopoly' };

export type EpigeneticGeneStatus =
  | 'active'
  | 'silenced_partial'
  | 'knocked_out'
  | 'locked_epoch'
  | 'locked_craft'
  | 'silenced_full';

export interface GeneEvaluation {
  geneId: string;
  name: string;
  status: EpigeneticGeneStatus;
  mEpi: number;
  reqDelta: number;
  usage: number;
  reason?: string;
}

export interface DemandBidShare {
  geneId: string;
  geneName: string;
  effectiveUtility: number;
  share: number;
  ceilingHit: boolean;
}

export interface DemandBidResult {
  demand: DemandKey;
  required: number;
  satisfied: number;
  gap: number;
  shares: DemandBidShare[];
}

export type OxidationFork = 'aerobic_leap' | 'external_control' | 'toxic_collapse';

export interface GreatOxidationEvent {
  debt: DebtKey;
  peakLevel: number;
  fork: OxidationFork;
  title: string;
  summary: string;
}

export interface EnzymeEvent {
  enzymeId: EnzymeId;
  name: string;
  archetype: string;
  polarityShift: string;
  manual: boolean;
  summary: string;
  epigeneticAftermath: string;
}

export interface EpigeneticEvent {
  type: 'methylation' | 'acetylation' | 'iron_curtain_seal' | 'aerobic_detox';
  title: string;
  detail: string;
  affectedGeneIds: string[];
}

export interface TrilemmaPoint {
  sur: number;
  exp: number;
  sym: number;
}

export interface PathologyWarning {
  hormone: HormoneKey;
  state: 'low' | 'high';
  value: number;
  label: string;
  description: string;
}

export interface PhenotypeDiagnosis {
  id: PhenotypeId;
  name: string;
  subtitle: string;
  severity: 'healthy' | 'warning' | 'critical';
  summary: string;
  triggerRule: string;
}

export interface StochasticEvent {
  id: string;
  epoch: EpochNumber;
  name: string;
  shortTag: string;
  category: 'breakthrough' | 'crisis' | 'contingency';
  summary: string;
  impactTag: string;
}

export type EmergentTraitKind = 'organic' | 'mechanical' | 'mystic' | 'hypertech';

export interface EmergentStructure {
  id: string;
  epoch: EpochNumber;
  name: string;
  shortName: string;
  traitKind: EmergentTraitKind;
  triggerReason: string;
  summary: string;
  impactTag: string;
  persistNote: string;
}

export interface EpochSnapshot {
  epoch: EpochNumber;
  epochName: string;
  eraSpan: string;
  genes: GeneEvaluation[];
  activeGeneIds: string[];
  silencedGeneIds: string[];
  newlyUnlockedIds: string[];
  demands: DemandBidResult[];
  meanGap: number;
  maxGap: { demand: DemandKey; value: number };
  crafts: Record<CraftKey, number>;
  craftDeltas: Record<CraftKey, number>;
  body: Record<BodyKey, number>;
  hormones: Record<HormoneKey, number>;
  debts: Record<DebtKey, number>;
  trilemma: TrilemmaPoint;
  oxidationEvents: GreatOxidationEvent[];
  enzymeEvents: EnzymeEvent[];
  epigeneticEvents: EpigeneticEvent[];
  stochasticEvent?: StochasticEvent | null;
  emergentStructure?: EmergentStructure | null;
  accumulatedStructures?: EmergentStructure[];
  pathologies: PathologyWarning[];
  phenotype: PhenotypeDiagnosis;
  causalHeadline: string;
}

export interface MortalRipple {
  stance: 'empathy' | 'utilitarian';
  oxyDelta: number;
  corDelta: number;
  serDelta: number;
  aliDelta: number;
  note: string;
}

export interface GodIntervention {
  epoch: EpochNumber;
  enzymeId?: EnzymeId;
  mortalRipple?: MortalRipple;
}

export interface SimulationConfig {
  genes: GeneNode[];
  overrides: Record<string, GeneControlState>;
  interventions?: GodIntervention[];
  maxEpoch?: EpochNumber;
  /** 开启历史偶然随机事件叠加（默认 false 保持确定性基准数学推演） */
  stochastic?: boolean;
  /** 可复现世界线随机种子 */
  seed?: number;
}

export interface SimulationRun {
  epochs: EpochSnapshot[];
  finalEpoch: EpochSnapshot;
  totalOxidationEvents: number;
  totalEnzymeFlips: number;
  unlockedAtEpoch: Record<string, EpochNumber | null>;
  stochasticEnabled?: boolean;
  seed?: number;
}

export interface PresetExperiment {
  id: string;
  name: string;
  tag: string;
  shortDesc: string;
  overrides: Record<string, GeneControlState>;
  extraGenes?: GeneNode[];
}
