import { BOWL_SKY_CONTROLLING_IDEA } from '../engine/bowlSkyStoryEngine';

export const GRID_SIZE = 14;
export const COLD_SNAP_DURATION_SEC = 35;
export const KILN_RELIGHT_WOOD_THRESHOLD = 4;
export const MIN_WORKING_RATIO_TO_ADVANCE = 0.6;

export type ScenarioId = 'bowl_sky' | 'no_money_bazaar' | 'no_fossil_pneumatic' | 'custom';

export interface ScenarioSpec {
  id: ScenarioId;
  title: string;
  subtitle: string;
  thesis: string;
  defaultRole: string;
  defaultMotto: string;
}

export const SETTLEMENT_SCENARIOS: ScenarioSpec[] = [
  {
    id: 'bowl_sky',
    title: '碗口大的天',
    subtitle: '五代主线 · 墙与青苔',
    thesis: '为了活过寒潮砌下每一堵合理的高墙，120 年后头顶还剩多少天空？',
    defaultRole: '掌灶人',
    defaultMotto: '先活过今晚再说',
  },
  {
    id: 'no_money_bazaar',
    title: '没有纸币的世界',
    subtitle: '自由反证 · 熟人赊账集市',
    thesis: '没有央行与纸币时，熟人赊账摊与声波晶柱如何重构信任与秩序？',
    defaultRole: '司秤掌柜',
    defaultMotto: '记账靠人情，不靠铜板',
  },
  {
    id: 'no_fossil_pneumatic',
    title: '没有化石燃料的世界',
    subtitle: '自由反证 · 黄铜气动城',
    thesis: '没有煤炭石油，仅靠红陶火窑与黄铜气压管网能撑起多大的暖圈？',
    defaultRole: '气压匠首',
    defaultMotto: '余压不停，街巷不断',
  },
  {
    id: 'custom',
    title: '自定义反证沙盘',
    subtitle: '自由反证 · 自定历史缺口',
    thesis: '抽掉你指定的任何一种现代发明，看活体聚落如何在寒夜中自发长出替代品。',
    defaultRole: '守火人',
    defaultMotto: '先试试别的方法',
  },
];

export type TileKind =
  | 'snow'
  | 'forest'
  | 'clay_pit'
  | 'kiln'
  | 'clay_vault'
  | 'sky_corridor'
  | 'segregation_wall'
  | 'moss_patch'
  | 'lime_washed'
  | 'bio_leaf_dome'
  | 'a_prime_tower'
  | 'a_prime_stake'
  | 'rot_spore'
  | 'market_stall'
  | 'crystal_pillar'
  | 'pneumatic_pipe';

export type BuildToolId =
  | 'inspect'
  | 'clay_vault'
  | 'kiln'
  | 'sky_corridor'
  | 'segregation_wall'
  | 'lime_brush'
  | 'bio_leaf_dome'
  | 'a_prime_tower'
  | 'market_stall'
  | 'crystal_pillar'
  | 'pneumatic_pipe'
  | 'demolish';

export type SettlementGeneration = 1 | 2 | 3 | 4 | 5;

export interface BuildToolSpec {
  id: BuildToolId;
  hotkey: string;
  name: string;
  shortDesc: string;
  woodCost: number;
  clayCost: number;
  minGen: SettlementGeneration;
  requiresMutationD?: boolean;
  requiresGen4Stake?: boolean;
  allowedScenarios?: ScenarioId[];
  requiresCrystalUnlocked?: boolean;
  accentHex: string;
}

/**
 * Plain physical descriptions ONLY — zero story spoilers!
 */
export const BUILD_TOOLS: BuildToolSpec[] = [
  {
    id: 'inspect',
    hotkey: '0',
    name: '查看',
    shortDesc: '点选居民搭话或查看地块温度',
    woodCost: 0,
    clayCost: 0,
    minGen: 1,
    accentHex: '#CBD5E1',
  },
  {
    id: 'clay_vault',
    hotkey: '1',
    name: '厚壁陶拱',
    shortDesc: '低耗锁温 +14°C · 屋顶封闭无窗',
    woodCost: 2,
    clayCost: 4,
    minGen: 1,
    accentHex: '#D97742',
  },
  {
    id: 'kiln',
    hotkey: '2',
    name: '红陶火窑',
    shortDesc: '半径 4 格供暖 · 持续消耗木柴',
    woodCost: 4,
    clayCost: 6,
    minGen: 1,
    accentHex: '#F97316',
  },
  {
    id: 'sky_corridor',
    hotkey: '3',
    name: '天窗连廊',
    shortDesc: '透天光提士气净化孢子 · 寒夜漏风',
    woodCost: 5,
    clayCost: 3,
    minGen: 1,
    accentHex: '#E2E8F0',
  },
  {
    id: 'segregation_wall',
    hotkey: '4',
    name: '隔离高墙',
    shortDesc: '真阻挡穿行与热流 · 外侧寒风积怨',
    woodCost: 0,
    clayCost: 4,
    minGen: 1,
    accentHex: '#64748B',
  },
  {
    id: 'lime_brush',
    hotkey: '5',
    name: '生石灰刷',
    shortDesc: '刷净湿苔与腐败孢子 · +整洁 +秩序',
    woodCost: 0,
    clayCost: 1,
    minGen: 2,
    accentHex: '#F8FAFC',
  },
  {
    id: 'bio_leaf_dome',
    hotkey: '6',
    name: '发光叶膜穹顶',
    shortDesc: '保温 +16°C · 100% 透星光免玻璃',
    woodCost: 2,
    clayCost: 3,
    minGen: 3,
    requiresMutationD: true,
    accentHex: '#34D399',
  },
  {
    id: 'a_prime_tower',
    hotkey: '7',
    name: '玻璃硅片高塔',
    shortDesc: '高产高温 · 周边高墙阴影隔离',
    woodCost: 6,
    clayCost: 8,
    minGen: 4,
    requiresGen4Stake: true,
    accentHex: '#38BDF8',
  },
  {
    id: 'market_stall',
    hotkey: '8',
    name: '赊账摊位',
    shortDesc: '熟人记账换物 · 提士气低耗流通',
    woodCost: 4,
    clayCost: 2,
    minGen: 1,
    allowedScenarios: ['no_money_bazaar', 'custom'],
    accentHex: '#F59E0B',
  },
  {
    id: 'crystal_pillar',
    hotkey: '9',
    name: '声波晶柱',
    shortDesc: '无纸共振传信 · 镇静腐败孢子',
    woodCost: 2,
    clayCost: 6,
    minGen: 1,
    allowedScenarios: ['no_money_bazaar', 'custom'],
    accentHex: '#06B6D4',
  },
  {
    id: 'pneumatic_pipe',
    hotkey: 'P',
    name: '黄铜气动管',
    shortDesc: '连通火窑气压扩温 · 无化石传热',
    woodCost: 1,
    clayCost: 5,
    minGen: 1,
    allowedScenarios: ['no_fossil_pneumatic', 'custom'],
    accentHex: '#D97706',
  },
  {
    id: 'demolish',
    hotkey: 'X',
    name: '拆除 / 拆桩',
    shortDesc: '拆除建筑、拔除施工桩或清理孢子',
    woodCost: 0,
    clayCost: 0,
    minGen: 1,
    accentHex: '#FB7185',
  },
];

export interface SettlementTile {
  x: number;
  y: number;
  kind: TileKind;
  builtGen: SettlementGeneration;
  /** Solidified from a previous generation */
  ancient: boolean;
  /** Computed temperature in °C */
  temperature: number;
  /** 0 = roofed/blocked sky, 1 = open sky */
  skyOpen: number;
  /** Resource remaining for forest / clay_pit */
  richness: number;
  /** Visual variant 0..1 */
  variant: number;
  /** Glowing mutation / pressurized pipe phase 0..1 */
  glow: number;
  /** For kiln tiles: whether fire is currently lit */
  lit?: boolean;
  /** For rot_spore tiles: dormant (pacified) vs actively spreading */
  dormant?: boolean;
  /** Tile age / fermentation accumulator in seconds */
  ageSec?: number;
  /** For rot_spore: spread charge 0..1 */
  sporeCharge?: number;
  /** Optional tag recording emergent cross-axis origin */
  mutatedFrom?: string;
}

export type CitizenTask = 'idle' | 'chop_wood' | 'dig_clay' | 'warm_up' | 'protest' | 'inspect_moss';

export interface CitizenAgent {
  id: string;
  name: string;
  role: string;
  robeColor: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  /** Body warmth 0..100 */
  warmth: number;
  /** Mood 0..100 */
  mood: number;
  task: CitizenTask;
  carry: 'none' | 'wood' | 'clay';
  carryTimer: number;
  walkPhase: number;
  thought: string;
  bubbleText: string | null;
  bubbleUntilSec: number;
  bubbleTone: 'normal' | 'cold' | 'wonder' | 'warn';
  /** Warmth < 15 frostbite distress state */
  frostbitten: boolean;
  /** Sustained extreme cold causes citizen to collapse and exit labor */
  downed: boolean;
  /** Continuous exposure seconds at warmth < 6 and cold ambient */
  coldExposureSec: number;
  /** Cast out behind a segregation wall */
  protesting: boolean;
  /** Time spent stuck against a wall obstacle */
  stuckSec: number;
  /** Protects live spoken thought from being overwritten by routine AI task updates */
  thoughtLockedUntilSec?: number;
  isChild?: boolean;
  isEnvoy?: boolean;
}

export interface SettlementParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  kind: 'snow' | 'spark' | 'spore' | 'dust';
  color: string;
  size: number;
}

export interface SettlementLogEntry {
  id: string;
  gen: SettlementGeneration;
  sec: number;
  text: string;
  tone: 'info' | 'cold' | 'wonder' | 'warn';
}

export type CrisisEventKind = 'kiln_out' | 'rot_spread' | 'protest' | 'frostbite' | 'mutation_d';

export interface SettlementCrisisEvent {
  kind: CrisisEventKind;
  x: number;
  y: number;
  text: string;
  seq: number;
}

export interface SettlementSnapshot {
  gen: 2 | 3;
  tiles: SettlementTile[][];
  citizens: CitizenAgent[];
  wood: number;
  clay: number;
  kilnLit: boolean;
  mossUnlockedMutationD: boolean;
  mossEverPurgedAll: boolean;
  crystalUnlocked: boolean;
  xiaoheSpoke: boolean;
  aPrimeAccepted: boolean;
  aPrimeDemolished: boolean;
  orderScore: number;
  cleanlinessScore: number;
}

export interface SettlementState {
  scenarioId: ScenarioId;
  customThing: string;
  generation: SettlementGeneration;
  yearsElapsed: number;
  playerName: string;
  playerRole: string;
  playerMotto: string;
  surname: string;
  wood: number;
  clay: number;
  ambientTemp: number;
  baseAmbientTemp: number;
  /** 0..1 progress through the 35s generation cold snap */
  coldSnapProgress: number;
  /** Peak cold snap temperature (-28°C ~ -34°C) */
  coldSnapPeakTemp: number;
  /** Whether this generation has survived through the cold snap */
  coldSnapSurvived: boolean;
  /** Whether advancing to the next generation is physically unlocked */
  canAdvanceGeneration: boolean;
  /** Whether settlement kilns are currently lit (false when wood hits 0) */
  kilnLit: boolean;
  litKilnCount: number;
  genElapsedSec: number;
  totalElapsedSec: number;
  genMinDurationSec: number;
  paused: boolean;
  speed: 1 | 2;
  tiles: SettlementTile[][];
  citizens: CitizenAgent[];
  particles: SettlementParticle[];
  eventsLog: SettlementLogEntry[];
  mossEverSpawned: boolean;
  mossUnlockedMutationD: boolean;
  mossEverPurgedAll: boolean;
  crystalUnlocked: boolean;
  aPrimeStakePlaced: boolean;
  aPrimeAccepted: boolean;
  aPrimeDemolished: boolean;
  xiaoheSpoke: boolean;
  orderScore: number;
  cleanlinessScore: number;
  citySkyRatio: number;
  xiaoheSkyRatio: number;
  vaultCount: number;
  ancientVaultCount: number;
  leafDomeCount: number;
  mossCount: number;
  limeCount: number;
  wallCount: number;
  corridorCount: number;
  towerCount: number;
  kilnCount: number;
  rotCount: number;
  marketStallCount: number;
  crystalPillarCount: number;
  pneumaticPipeCount: number;
  aliveCount: number;
  workingCitizenCount: number;
  downedCount: number;
  frostbittenCount: number;
  protestCount: number;
  lastBuildFeedback: { x: number; y: number; text: string; untilSec: number } | null;
  lastCrisisEvent: SettlementCrisisEvent | null;
  crisisSeq: number;
  snapshots: Partial<Record<2 | 3, SettlementSnapshot>>;
  mossSpawnTimer: number;
  protestSporeTimer: number;
  resourceTickTimer: number;
  crossAxisTimer: number;
  crisisCooldowns: Partial<Record<CrisisEventKind, number>>;
  rngState: number;
  mutationFlashSec: number;
  closingStatement: string;
}

export interface SettlementEpiphany {
  verdict: 'breakthrough' | 'austere_defiance' | 'converged';
  verdictTitle: string;
  verdictSubtitle: string;
  controllingIdea: string;
  descendantName: string;
  descendantWords: string;
  stats: Array<{ label: string; value: string }>;
}

const GEN_GIVEN_NAMES: Record<SettlementGeneration, string> = {
  1: '元',
  2: '青',
  3: '明',
  4: '渡',
  5: '余',
};

const GEN_BASE_TEMPS: Record<SettlementGeneration, number> = {
  1: -16,
  2: -14,
  3: -12,
  4: -10,
  5: -8,
};

const GEN_COLD_SNAP_PEAKS: Record<SettlementGeneration, number> = {
  1: -32,
  2: -30,
  3: -34,
  4: -28,
  5: -28,
};

function nextRand(state: SettlementState): number {
  let s = state.rngState >>> 0;
  s = (s * 1664525 + 1013904223) >>> 0;
  state.rngState = s;
  return s / 4294967296;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function cloneTiles(tiles: SettlementTile[][]): SettlementTile[][] {
  return tiles.map((row) => row.map((t) => ({ ...t })));
}

function cloneCitizens(citizens: CitizenAgent[]): CitizenAgent[] {
  return citizens.map((c) => ({ ...c }));
}

function isBlockingWall(kind: TileKind): boolean {
  return kind === 'segregation_wall';
}

function isSkyBlocking(kind: TileKind): boolean {
  return kind === 'clay_vault' || kind === 'segregation_wall' || kind === 'a_prime_tower';
}

function pushLog(
  state: SettlementState,
  text: string,
  tone: SettlementLogEntry['tone'] = 'info',
): void {
  state.eventsLog.push({
    id: `ev_${state.generation}_${Math.floor(state.totalElapsedSec * 10)}_${state.eventsLog.length}`,
    gen: state.generation,
    sec: Math.floor(state.totalElapsedSec),
    text,
    tone,
  });
  if (state.eventsLog.length > 28) {
    state.eventsLog.shift();
  }
}

function emitCrisisEvent(
  state: SettlementState,
  kind: CrisisEventKind,
  x: number,
  y: number,
  text: string,
  cooldownSec = 6,
): void {
  const lastAt = state.crisisCooldowns[kind];
  if (cooldownSec > 0 && lastAt !== undefined && state.totalElapsedSec - lastAt < cooldownSec) {
    return;
  }
  state.crisisCooldowns[kind] = state.totalElapsedSec;
  state.crisisSeq += 1;
  state.lastCrisisEvent = {
    kind,
    x,
    y,
    text,
    seq: state.crisisSeq,
  };
}

/**
 * Sets a citizen's live speech bubble AND persists it into citizen.thought
 * so the conversation memory survives after the 8s bubble expires.
 */
export function setCitizenLiveSpeech(
  citizen: CitizenAgent,
  line: string,
  totalElapsedSec: number,
  tone: CitizenAgent['bubbleTone'] = 'normal',
  durationSec = 8,
): void {
  const cleaned = String(line || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/^[。，、；：,.!?\s]+/, '')
    .trim();
  if (!cleaned) return;
  citizen.bubbleText = cleaned;
  citizen.bubbleUntilSec = totalElapsedSec + Math.max(1, durationSec);
  citizen.bubbleTone = tone;
  citizen.thought = cleaned;
  // Keep this conversation memory intact for at least 45s instead of letting routine tasks overwrite it
  citizen.thoughtLockedUntilSec = totalElapsedSec + Math.max(45, durationSec * 5);
}

export function getSettlementLeaderName(state: SettlementState): string {
  if (state.generation === 1) return state.playerName;
  return `${state.surname}${GEN_GIVEN_NAMES[state.generation]}`;
}

export function getAdvanceBlockReason(state: SettlementState): string | null {
  if (state.generation >= 5) return '已至第 5 代终幕';
  if (!state.coldSnapSurvived) {
    const rem = Math.max(1, Math.ceil(state.genMinDurationSec - state.genElapsedSec));
    return `寒潮峰值未过（还剩 ${rem} 秒）`;
  }
  if (!state.kilnLit || state.litKilnCount < 1) {
    return '余柴耗尽·火窑熄灭（需木柴 ≥ 4 复燃）';
  }
  const ratio = state.aliveCount > 0 ? state.workingCitizenCount / state.aliveCount : 0;
  if (ratio < MIN_WORKING_RATIO_TO_ADVANCE) {
    return `可干活居民不足 60%（当前 ${Math.round(ratio * 100)}%，需抢救冻倒者）`;
  }
  return null;
}

export function getTileHoverLabel(tile: SettlementTile, mutationDActive: boolean): string {
  switch (tile.kind) {
    case 'snow':
      return '冻雪空地';
    case 'forest':
      return '松林（可砍柴）';
    case 'clay_pit':
      return '河岸泥坑（可挖陶土）';
    case 'kiln':
      if (tile.lit === false) return '熄灭的红陶火窑（余柴耗尽 · 无供暖）';
      return tile.ancient ? '老红陶火窑 · 持续供暖' : '红陶火窑 · 持续供暖';
    case 'clay_vault':
      return tile.ancient
        ? '老城厚壁陶拱 · 锁温无窗'
        : '厚壁陶拱 · 锁温 +14°C / 遮天光';
    case 'sky_corridor':
      return '天窗连廊 · 透光净化孢子 / 微漏风';
    case 'segregation_wall':
      return '隔离高墙 · 阻断穿行与热流 / 外侧寒风积怨';
    case 'moss_patch':
      // STRICT ANTI-SPOILER: Never hint at Mutation D before it happens!
      return mutationDActive
        ? '发光菌丝苔膜 · 自发保温 +4°C / 微光透彻'
        : '墙缝湿苔 · 整洁 -2 / 微保温 +1°C';
    case 'lime_washed':
      return '石灰白灰地 · 整洁干燥';
    case 'bio_leaf_dome':
      return '发光叶膜穹顶 · 保温 +16°C / 100% 透星光';
    case 'a_prime_stake':
      return 'A′ 商团施工桩 · 可用「拆除」拔除或建高塔';
    case 'a_prime_tower':
      return '玻璃硅片高塔 · 高产高温 / 高墙阴影';
    case 'rot_spore':
      return tile.dormant
        ? '休眠腐败孢子 · 已暂缓蔓延（可用石灰刷或天窗连廊净化）'
        : '怨气腐败孢子 · 持续传染（可用石灰刷或天窗连廊净化）';
    case 'market_stall':
      return '熟人赊账摊 · 无纸币信用流通 / 提士气';
    case 'crystal_pillar':
      return '声波记忆晶柱 · 无纸共振传信 / 镇静孢子';
    case 'pneumatic_pipe':
      return tile.glow > 0
        ? '黄铜气动管（加压导热中） · 无化石暖网'
        : '黄铜气动管（未连通火窑） · 需接火窑导热';
  }
}

function makeEmptyGrid(seed = 4821): SettlementTile[][] {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const grid: SettlementTile[][] = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    const row: SettlementTile[] = [];
    for (let x = 0; x < GRID_SIZE; x += 1) {
      row.push({
        x,
        y,
        kind: 'snow',
        builtGen: 1,
        ancient: false,
        temperature: -16,
        skyOpen: 1,
        richness: 1,
        variant: rand(),
        glow: 0,
        ageSec: 0,
      });
    }
    grid.push(row);
  }
  return grid;
}

function makeCitizen(
  id: string,
  name: string,
  role: string,
  robeColor: string,
  x: number,
  y: number,
  thought: string,
  opts?: { isChild?: boolean; isEnvoy?: boolean },
): CitizenAgent {
  return {
    id,
    name,
    role,
    robeColor,
    x,
    y,
    targetX: x,
    targetY: y,
    warmth: 72,
    mood: 66,
    task: 'idle',
    carry: 'none',
    carryTimer: 0,
    walkPhase: Math.random() * Math.PI * 2,
    thought,
    bubbleText: null,
    bubbleUntilSec: 0,
    bubbleTone: 'normal',
    frostbitten: false,
    downed: false,
    coldExposureSec: 0,
    protesting: false,
    stuckSec: 0,
    isChild: opts?.isChild,
    isEnvoy: opts?.isEnvoy,
  };
}

export function createInitialSettlementState(input?: {
  playerName?: string;
  playerRole?: string;
  playerMotto?: string;
  seed?: number;
  scenarioId?: ScenarioId;
  customThing?: string;
}): SettlementState {
  const scenarioId: ScenarioId = input?.scenarioId ?? 'bowl_sky';
  const scenarioSpec =
    SETTLEMENT_SCENARIOS.find((sc) => sc.id === scenarioId) ?? SETTLEMENT_SCENARIOS[0];
  const customThing =
    String(input?.customThing || '')
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .slice(0, 18) || (scenarioId === 'custom' ? '私有货币' : '');

  const playerName =
    String(input?.playerName || '')
      .replace(/[\r\n\t]+/g, '')
      .trim()
      .slice(0, 6) || '沈元';
  const surname = playerName.slice(0, 1) || '沈';
  const playerRole =
    String(input?.playerRole || '')
      .replace(/[\r\n\t]+/g, '')
      .trim()
      .slice(0, 12) || scenarioSpec.defaultRole;
  const playerMotto =
    String(input?.playerMotto || '')
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .slice(0, 28) || scenarioSpec.defaultMotto;

  const tiles = makeEmptyGrid(input?.seed ?? 4821);

  // Outer pines (wood)
  const forestCoords = [
    [0, 1], [1, 0], [1, 1], [0, 2], [2, 0],
    [12, 0], [13, 0], [13, 1], [12, 1], [13, 2],
    [0, 12], [0, 13], [1, 13], [1, 12],
    [12, 12], [13, 12], [12, 13], [13, 13],
  ];
  for (const [x, y] of forestCoords) {
    tiles[y][x].kind = 'forest';
  }

  // Riverbank clay pits
  const clayCoords = [
    [3, 12], [4, 12], [4, 13],
    [10, 11], [11, 11], [10, 12],
    [11, 3], [12, 4],
  ];
  for (const [x, y] of clayCoords) {
    tiles[y][x].kind = 'clay_pit';
  }

  // Core starter layout per scenarioId
  tiles[6][6].kind = 'kiln';
  tiles[6][6].lit = true;

  let wood = 42;
  let clay = 46;
  let crystalUnlocked = false;
  let initialVaultCount = 2;

  if (scenarioId === 'no_money_bazaar') {
    wood = 56;
    clay = 58;
    crystalUnlocked = true;
    initialVaultCount = 0;
    tiles[6][5].kind = 'market_stall';
    tiles[6][7].kind = 'market_stall';
    tiles[5][6].kind = 'sky_corridor';
    tiles[7][7].kind = 'moss_patch';
    tiles[4][7].kind = 'rot_spore';
    tiles[4][7].dormant = false;
    tiles[4][7].sporeCharge = 0.25;
  } else if (scenarioId === 'no_fossil_pneumatic') {
    wood = 48;
    clay = 66;
    initialVaultCount = 1;
    tiles[6][5].kind = 'clay_vault';
    tiles[5][6].kind = 'pneumatic_pipe';
    tiles[4][6].kind = 'pneumatic_pipe';
    tiles[6][7].kind = 'pneumatic_pipe';
    tiles[7][7].kind = 'moss_patch';
  } else if (scenarioId === 'custom') {
    wood = 60;
    clay = 64;
    crystalUnlocked = true;
    initialVaultCount = 1;
    tiles[6][7].kind = 'clay_vault';
    tiles[6][5].kind = 'market_stall';
    tiles[5][6].kind = 'pneumatic_pipe';
    tiles[7][7].kind = 'moss_patch';
    tiles[4][8].kind = 'rot_spore';
    tiles[4][8].dormant = false;
    tiles[4][8].sporeCharge = 0.2;
  } else {
    // Classic 'bowl_sky' storyline — strictly zero spoilers!
    tiles[6][7].kind = 'clay_vault';
    tiles[7][6].kind = 'clay_vault';
    tiles[7][7].kind = 'moss_patch';
  }

  const citizens: CitizenAgent[] = [
    makeCitizen('c_potter', '老陶匠', '制陶长工', '#B45309', 5.4, 6.2, '雪越下越紧，先把窑边围暖。'),
    makeCitizen('c_boy', '窑童', '添柴学徒', '#0E7490', 7.3, 5.5, '火塘好暖，墙缝那撮绿苔湿漉漉的。'),
    makeCitizen('c_washer', '洗瓮老妇', '后勤婆子', '#7C3AED', 6.2, 8.1, '大家挤一挤，别冻着孩子。'),
    makeCitizen('c_cutter', '赵木匠', '伐木工', '#047857', 2.4, 2.2, '柴火快见底了，我去北坡砍一捆。'),
    makeCitizen('c_digger', '石泥匠', '采泥工', '#A16207', 4.6, 11.4, '冻土硬得像铁，多挖几锹泥坯。'),
    makeCitizen('c_widow', '陈婶', '缝补妇人', '#BE123C', 5.2, 7.6, '只要屋顶不漏风，暗点也认了。'),
    makeCitizen('c_youth', '阿树', '年轻泥瓦匠', '#2563EB', 8.2, 7.2, '砌厚墙最省事，抬头看不看天都行。'),
    makeCitizen('c_cook', '孙灶头', '煮粥人', '#D97706', 6.0, 5.1, '先煮热粥撑过今晚。'),
    makeCitizen('c_girl', '二丫', '拾枝孩童', '#DB2777', 7.8, 8.4, '窑边那块砖有点热乎！', { isChild: true }),
    makeCitizen('c_elder', '周大爷', '老守夜人', '#475569', 5.6, 8.8, '寒潮年年有，厚墙保命。'),
  ];

  if (scenarioId === 'no_money_bazaar') {
    setCitizenLiveSpeech(citizens[0], '没有纸币不要紧，赊账公秤挂在巷口了！', 0, 'wonder', 7.5);
    citizens[5].thought = '阿婶昨天赊了我两升热粥，今天得给她缝好棉袄。';
  } else if (scenarioId === 'no_fossil_pneumatic') {
    setCitizenLiveSpeech(citizens[0], '没煤没油，先把黄铜气动管往火窑上接！', 0, 'wonder', 7.5);
    citizens[6].thought = '管道嗡嗡响，热气真的送到巷尾去了。';
  } else if (scenarioId === 'custom') {
    setCitizenLiveSpeech(
      citizens[0],
      `抽掉了「${customThing}」，咱们看看聚落自己能长出什么！`,
      0,
      'wonder',
      7.5,
    );
  } else {
    setCitizenLiveSpeech(citizens[0], '暴雪来了，快往火窑边砌陶拱！', 0, 'normal', 6.5);
  }

  const state: SettlementState = {
    scenarioId,
    customThing,
    generation: 1,
    yearsElapsed: 0,
    playerName,
    playerRole,
    playerMotto,
    surname,
    wood,
    clay,
    ambientTemp: GEN_BASE_TEMPS[1],
    baseAmbientTemp: GEN_BASE_TEMPS[1],
    coldSnapProgress: 0,
    coldSnapPeakTemp: GEN_COLD_SNAP_PEAKS[1],
    coldSnapSurvived: false,
    canAdvanceGeneration: false,
    kilnLit: true,
    litKilnCount: 1,
    genElapsedSec: 0,
    totalElapsedSec: 0,
    genMinDurationSec: COLD_SNAP_DURATION_SEC,
    paused: false,
    speed: 1,
    tiles,
    citizens,
    particles: [],
    eventsLog: [],
    mossEverSpawned: true,
    mossUnlockedMutationD: false,
    mossEverPurgedAll: false,
    crystalUnlocked,
    aPrimeStakePlaced: false,
    aPrimeAccepted: false,
    aPrimeDemolished: false,
    xiaoheSpoke: false,
    orderScore: 52,
    cleanlinessScore: 58,
    citySkyRatio: 0.7,
    xiaoheSkyRatio: 0.7,
    vaultCount: initialVaultCount,
    ancientVaultCount: 0,
    leafDomeCount: 0,
    mossCount: 1,
    limeCount: 0,
    wallCount: 0,
    corridorCount: scenarioId === 'no_money_bazaar' ? 1 : 0,
    towerCount: 0,
    kilnCount: 1,
    rotCount: scenarioId === 'no_money_bazaar' || scenarioId === 'custom' ? 1 : 0,
    marketStallCount: scenarioId === 'no_money_bazaar' ? 2 : scenarioId === 'custom' ? 1 : 0,
    crystalPillarCount: 0,
    pneumaticPipeCount: scenarioId === 'no_fossil_pneumatic' ? 3 : scenarioId === 'custom' ? 1 : 0,
    aliveCount: citizens.length,
    workingCitizenCount: citizens.length,
    downedCount: 0,
    frostbittenCount: 0,
    protestCount: 0,
    lastBuildFeedback: null,
    lastCrisisEvent: null,
    crisisSeq: 0,
    snapshots: {},
    mossSpawnTimer: 6.5,
    protestSporeTimer: 8.5,
    resourceTickTimer: 0,
    crossAxisTimer: 2.0,
    crisisCooldowns: {},
    rngState: input?.seed ?? 4821,
    mutationFlashSec: 0,
    closingStatement: '',
  };

  if (scenarioId === 'no_money_bazaar') {
    pushLog(state, `自由反证 · 没有纸币的世界：「${playerName}」摆开熟人赊账摊，测试无货币信用如何抵御寒潮。`, 'wonder');
  } else if (scenarioId === 'no_fossil_pneumatic') {
    pushLog(state, `自由反证 · 没有化石燃料的世界：「${playerName}」架起黄铜气动管网，靠中心火窑气压供暖。`, 'wonder');
  } else if (scenarioId === 'custom') {
    pushLog(state, `自由反证 · 抽掉「${customThing}」：「${playerName}」点燃第一座窑火，观察跨轴涌现。`, 'wonder');
  } else {
    pushLog(state, `第 1 代 · ${playerName}（${playerRole}）点燃第一座窑火，口头禅：「${playerMotto}」`, 'info');
  }
  recomputeSettlementFields(state);
  return state;
}

export function createEarth0ShowcaseState(): SettlementState {
  const s = createInitialSettlementState({
    playerName: '0号地球',
    playerRole: '工业标准线',
    playerMotto: '效率与洁净优先',
    seed: 9001,
    scenarioId: 'bowl_sky',
  });
  s.generation = 5;
  s.yearsElapsed = 120;
  s.ambientTemp = -8;
  s.baseAmbientTemp = -8;
  s.coldSnapProgress = 1;
  s.coldSnapSurvived = true;
  // Earth-0: rigid grid of glass/silicon towers + segregation walls + lime-washed sterile ground
  for (let y = 3; y <= 10; y += 1) {
    for (let x = 3; x <= 10; x += 1) {
      if (x === 3 || x === 10 || y === 3 || y === 10) {
        s.tiles[y][x].kind = 'segregation_wall';
      } else if ((x === 5 || x === 8) && (y === 5 || y === 8)) {
        s.tiles[y][x].kind = 'a_prime_tower';
      } else if ((x + y) % 2 === 0 && x >= 4 && x <= 9 && y >= 4 && y <= 9) {
        s.tiles[y][x].kind = 'clay_vault';
        s.tiles[y][x].ancient = true;
      } else {
        s.tiles[y][x].kind = 'lime_washed';
      }
    }
  }
  s.tiles[6][6].kind = 'a_prime_tower';
  s.mossEverPurgedAll = true;
  recomputeSettlementFields(s);
  return s;
}

/**
 * Counts how many segregation_wall tiles lie strictly between (x0,y0) and (x1,y1).
 * Used to physically block heat flow across walls.
 */
function countWallBlocksBetween(
  tiles: SettlementTile[][],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): number {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy)) * 2;
  if (steps <= 1) return 0;
  const seen = new Set<string>();
  let blocks = 0;
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const gx = Math.round(x0 + dx * t);
    const gy = Math.round(y0 + dy * t);
    if ((gx === x0 && gy === y0) || (gx === x1 && gy === y1)) continue;
    if (gx < 0 || gx >= GRID_SIZE || gy < 0 || gy >= GRID_SIZE) continue;
    const key = `${gx},${gy}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (isBlockingWall(tiles[gy][gx].kind)) {
      blocks += 1;
    }
  }
  return blocks;
}

/**
 * Computes which non-wall tiles are reachable from any lit kiln without crossing a segregation_wall.
 */
function computeReachableFromKilns(state: SettlementState): boolean[][] {
  const visited: boolean[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => false),
  );
  const queue: Array<[number, number]> = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (state.tiles[y][x].kind === 'kiln') {
        visited[y][x] = true;
        queue.push([x, y]);
      }
    }
  }
  if (queue.length === 0) {
    // Fallback if no kilns (e.g., Earth-0 showcase)
    visited[6][6] = true;
    queue.push([6, 6]);
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let head = 0;
  while (head < queue.length) {
    const [cx, cy] = queue[head++];
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) continue;
      if (visited[ny][nx]) continue;
      if (isBlockingWall(state.tiles[ny][nx].kind)) continue;
      visited[ny][nx] = true;
      queue.push([nx, ny]);
    }
  }
  return visited;
}

/**
 * Returns true if tile (gx, gy) is physically shielded out in the cold wind behind a segregation wall.
 */
function isTileOutsideSegregation(
  state: SettlementState,
  gx: number,
  gy: number,
  reachable?: boolean[][],
): boolean {
  if (state.wallCount === 0) return false;
  if (isBlockingWall(state.tiles[gy][gx].kind)) return false;
  const reach = reachable ?? computeReachableFromKilns(state);
  if (!reach[gy][gx]) return true;
  // Also catch residents stranded on the cold side of a partial dividing wall
  const nearestKiln = findNearestTile(state, gx, gy, (t) => t.kind === 'kiln');
  if (!nearestKiln) return false;
  const blocks = countWallBlocksBetween(state.tiles, nearestKiln.x, nearestKiln.y, gx, gy);
  return blocks > 0 && state.tiles[gy][gx].temperature < 2;
}

export function recomputeSettlementFields(state: SettlementState): void {
  let vaultCount = 0;
  let ancientVaultCount = 0;
  let leafDomeCount = 0;
  let mossCount = 0;
  let limeCount = 0;
  let wallCount = 0;
  let corridorCount = 0;
  let towerCount = 0;
  let kilnCount = 0;
  let litKilnCount = 0;
  let rotCount = 0;
  let marketStallCount = 0;
  let crystalPillarCount = 0;
  let pneumaticPipeCount = 0;

  const heatSources: Array<{ x: number; y: number; power: number; radius: number }> = [];
  const kilnCoords: Array<{ x: number; y: number }> = [];

  // First pass: counts & pressurized pneumatic pipe BFS from lit kilns
  const pipeVisited = new Set<string>();
  const pipeQueue: Array<[number, number]> = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const t = state.tiles[y][x];
      if (t.kind === 'kiln') {
        kilnCount += 1;
        kilnCoords.push({ x, y });
        const isLit = state.kilnLit && t.lit !== false;
        t.lit = isLit;
        if (isLit) {
          litKilnCount += 1;
          heatSources.push({ x, y, power: 36, radius: 4.4 });
          pipeQueue.push([x, y]);
        }
      } else if (t.kind === 'clay_vault') {
        vaultCount += 1;
        if (t.ancient) ancientVaultCount += 1;
        // Vaults insulate their own interior (+14°C). Outward bleed only occurs weakly when kiln is lit.
        if (state.kilnLit) {
          heatSources.push({ x, y, power: 4, radius: 1.5 });
        }
      } else if (t.kind === 'bio_leaf_dome') {
        leafDomeCount += 1;
        heatSources.push({ x, y, power: 19, radius: 2.8 });
      } else if (t.kind === 'moss_patch') {
        mossCount += 1;
        heatSources.push({ x, y, power: state.mossUnlockedMutationD ? 7 : 2, radius: 1.5 });
      } else if (t.kind === 'lime_washed') {
        limeCount += 1;
      } else if (t.kind === 'segregation_wall') {
        wallCount += 1;
      } else if (t.kind === 'sky_corridor') {
        corridorCount += 1;
      } else if (t.kind === 'a_prime_tower') {
        towerCount += 1;
        heatSources.push({ x, y, power: 26, radius: 3.4 });
      } else if (t.kind === 'rot_spore') {
        rotCount += 1;
      } else if (t.kind === 'market_stall') {
        marketStallCount += 1;
        heatSources.push({ x, y, power: 5, radius: 1.5 });
      } else if (t.kind === 'crystal_pillar') {
        crystalPillarCount += 1;
        heatSources.push({ x, y, power: 6, radius: 1.8 });
      } else if (t.kind === 'pneumatic_pipe') {
        pneumaticPipeCount += 1;
        t.glow = 0;
      }
    }
  }

  // BFS: mark pneumatic pipes orthogonally connected to lit kilns as pressurized heat relays
  const pressurizedPipes = new Set<string>();
  const dirs4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let pHead = 0;
  while (pHead < pipeQueue.length) {
    const [cx, cy] = pipeQueue[pHead++];
    for (const [dx, dy] of dirs4) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) continue;
      const key = `${nx},${ny}`;
      if (pipeVisited.has(key)) continue;
      if (state.tiles[ny][nx].kind === 'pneumatic_pipe') {
        pipeVisited.add(key);
        pressurizedPipes.add(key);
        pipeQueue.push([nx, ny]);
        heatSources.push({ x: nx, y: ny, power: 20, radius: 2.5 });
      }
    }
  }

  // Second pass: temperature field (with segregation_wall heat attenuation) & skyOpen
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const t = state.tiles[y][x];
      let temp = state.ambientTemp;
      for (const src of heatSources) {
        const d = Math.hypot(x - src.x, y - src.y);
        if (d <= src.radius) {
          let contrib = src.power * (1 - d / (src.radius + 0.6));
          if (wallCount > 0 && d > 0.5) {
            const wallBlocks = countWallBlocksBetween(state.tiles, src.x, src.y, x, y);
            if (wallBlocks > 0) {
              contrib *= Math.pow(0.22, wallBlocks);
            }
          }
          temp += contrib;
        }
      }
      if (t.kind === 'clay_vault') {
        // Thick clay vault retains +14°C inside its own roofed chamber even in deep wind
        temp += state.kilnLit ? 14 : 9;
      } else if (t.kind === 'sky_corridor') {
        temp -= 3.5; // open sky drafts slightly in winter
      } else if (t.kind === 'rot_spore' && !t.dormant) {
        temp -= 2.5; // clammy chill from active rot
      }
      t.temperature = Math.round(clamp(temp, -38, 38));

      // Sky openness: vaults & walls & towers block the sky above you; leaf domes & corridors & snow keep sky open
      if (isSkyBlocking(t.kind)) {
        t.skyOpen = 0;
      } else {
        t.skyOpen = 1;
      }

      if (t.kind === 'moss_patch' && state.mossUnlockedMutationD) {
        t.glow = 1;
      } else if (t.kind === 'bio_leaf_dome' || t.kind === 'crystal_pillar') {
        t.glow = 1;
      } else if (t.kind === 'pneumatic_pipe' && pressurizedPipes.has(`${x},${y}`)) {
        t.glow = 1;
      } else if (t.kind === 'rot_spore') {
        t.glow = t.dormant ? 0 : 1;
      } else {
        t.glow = 0;
      }
    }
  }

  // Helper: sky-view factor accounting for adjacent towering vaults/walls narrowing the overhead cone
  const computeLocalSkyView = (tx: number, ty: number): number => {
    const t = state.tiles[ty][tx];
    if (t.skyOpen === 0) return 0;
    if (t.kind === 'bio_leaf_dome' || t.kind === 'sky_corridor') return 1;
    let blocked8 = 0;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (dx === 0 && dy === 0) continue;
        const nx = tx + dx;
        const ny = ty + dy;
        if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) continue;
        if (isSkyBlocking(state.tiles[ny][nx].kind)) {
          blocked8 += 1;
        }
      }
    }
    return Math.max(0.15, 1 - blocked8 * 0.1);
  };

  // Core living thermal circle: 3x3 around every kiln (where citizens actually live & warm up).
  // Fallback when no kilns exist (e.g. Earth-0 showcase): 4..9 central district.
  const coreCoords = new Set<string>();
  if (kilnCoords.length > 0) {
    for (const k of kilnCoords) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = k.x + dx;
          const ny = k.y + dy;
          if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
            coreCoords.add(`${nx},${ny}`);
          }
        }
      }
    }
  } else {
    for (let y = 4; y <= 9; y += 1) {
      for (let x = 4; x <= 9; x += 1) {
        coreCoords.add(`${x},${y}`);
      }
    }
  }

  let livingSkySum = 0;
  let livingCount = 0;
  for (const key of coreCoords) {
    const [xs, ys] = key.split(',');
    livingSkySum += computeLocalSkyView(Number(xs), Number(ys));
    livingCount += 1;
  }

  state.vaultCount = vaultCount;
  state.ancientVaultCount = ancientVaultCount;
  state.leafDomeCount = leafDomeCount;
  state.mossCount = mossCount;
  state.limeCount = limeCount;
  state.wallCount = wallCount;
  state.corridorCount = corridorCount;
  state.towerCount = towerCount;
  state.kilnCount = kilnCount;
  state.litKilnCount = litKilnCount;
  state.kilnLit = state.kilnLit && litKilnCount > 0;
  state.rotCount = rotCount;
  state.marketStallCount = marketStallCount;
  state.crystalPillarCount = crystalPillarCount;
  state.pneumaticPipeCount = pneumaticPipeCount;
  state.citySkyRatio = livingCount > 0 ? clamp(livingSkySum / livingCount, 0, 1) : 1;

  // Compute Xiaohe's immediate 3x3 sky openness
  const xiaohe = state.citizens.find((c) => c.id === 'c_xiaohe') ?? state.citizens[0];
  if (xiaohe) {
    const cx = clamp(Math.round(xiaohe.x), 0, GRID_SIZE - 1);
    const cy = clamp(Math.round(xiaohe.y), 0, GRID_SIZE - 1);
    let sSum = 0;
    let sCnt = 0;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
          sSum += computeLocalSkyView(nx, ny);
          sCnt += 1;
        }
      }
    }
    state.xiaoheSkyRatio = sCnt > 0 ? clamp(sSum / sCnt, 0, 1) : state.citySkyRatio;
  } else {
    state.xiaoheSkyRatio = state.citySkyRatio;
  }

  let downedCount = 0;
  let frostbittenCount = 0;
  let protestCount = 0;
  for (const c of state.citizens) {
    if (c.downed) downedCount += 1;
    if (c.frostbitten) frostbittenCount += 1;
    if (c.protesting || c.task === 'protest') protestCount += 1;
  }
  state.aliveCount = state.citizens.length;
  state.downedCount = downedCount;
  state.workingCitizenCount = Math.max(0, state.aliveCount - downedCount);
  state.frostbittenCount = frostbittenCount;
  state.protestCount = protestCount;

  const workingRatio = state.aliveCount > 0 ? state.workingCitizenCount / state.aliveCount : 0;
  state.canAdvanceGeneration =
    state.generation < 5 &&
    state.coldSnapSurvived &&
    state.kilnLit &&
    state.litKilnCount >= 1 &&
    workingRatio >= MIN_WORKING_RATIO_TO_ADVANCE;
}

export function isToolAvailable(state: SettlementState, toolId: BuildToolId): boolean {
  const spec = BUILD_TOOLS.find((b) => b.id === toolId);
  if (!spec) return false;
  if (spec.allowedScenarios && !spec.allowedScenarios.includes(state.scenarioId)) {
    // Allow crystal_pillar only if unlocked via cross-axis emergence in another mode
    if (toolId === 'crystal_pillar' && state.crystalUnlocked) {
      return true;
    }
    return false;
  }
  if (spec.requiresCrystalUnlocked && !state.crystalUnlocked) return false;
  // In sandbox counterfactual modes, lime_brush is usable from Gen 1 to manage rot spores
  const effectiveMinGen =
    state.scenarioId !== 'bowl_sky' && toolId === 'lime_brush' ? 1 : spec.minGen;
  if (state.generation < effectiveMinGen) return false;
  if (spec.requiresMutationD && !state.mossUnlockedMutationD) return false;
  if (spec.requiresGen4Stake && !state.aPrimeStakePlaced) return false;
  return true;
}

function pushCitizensOffWall(state: SettlementState, wx: number, wy: number): void {
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const c of state.citizens) {
    if (Math.round(c.x) === wx && Math.round(c.y) === wy) {
      for (const [dx, dy] of dirs) {
        const nx = wx + dx;
        const ny = wy + dy;
        if (
          nx >= 0 &&
          nx < GRID_SIZE &&
          ny >= 0 &&
          ny < GRID_SIZE &&
          !isBlockingWall(state.tiles[ny][nx].kind)
        ) {
          c.x = nx;
          c.y = ny;
          c.targetX = nx;
          c.targetY = ny;
          break;
        }
      }
    }
  }
}

function purifyNearbyRotWithSkyCorridor(state: SettlementState, cx: number, cy: number): number {
  let purified = 0;
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = cx + dx;
    const ny = cy + dy;
    if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) continue;
    const t = state.tiles[ny][nx];
    if (t.kind === 'rot_spore') {
      if (dx === 0 && dy === 0) {
        // Built directly on top — handled by caller
        purified += 1;
      } else {
        t.kind = 'snow';
        t.dormant = false;
        t.glow = 0;
        t.sporeCharge = 0;
        purified += 1;
      }
    }
  }
  return purified;
}

/**
 * Checks adjacent cross-axis seeds/buildings for nonlinear emergent mutations.
 */
function checkCrossAxisMutations(state: SettlementState, originX?: number, originY?: number): boolean {
  let mutated = false;
  const dirs4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const startY = originY !== undefined ? Math.max(0, originY - 1) : 0;
  const endY = originY !== undefined ? Math.min(GRID_SIZE - 1, originY + 1) : GRID_SIZE - 1;
  const startX = originX !== undefined ? Math.max(0, originX - 1) : 0;
  const endX = originX !== undefined ? Math.min(GRID_SIZE - 1, originX + 1) : GRID_SIZE - 1;

  for (let y = startY; y <= endY; y += 1) {
    for (let x = startX; x <= endX; x += 1) {
      const tile = state.tiles[y][x];

      // 1) market_stall + sky_corridor -> emerge crystal_pillar in an adjacent open tile
      if (tile.kind === 'market_stall') {
        const hasCorridor = dirs4.some(([dx, dy]) => {
          const nx = x + dx;
          const ny = y + dy;
          return nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE && state.tiles[ny][nx].kind === 'sky_corridor';
        });
        if (hasCorridor && state.crystalPillarCount < 4) {
          const hasNearbyCrystal = dirs4.some(([dx, dy]) => {
            const nx = x + dx;
            const ny = y + dy;
            return nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE && state.tiles[ny][nx].kind === 'crystal_pillar';
          });
          if (!hasNearbyCrystal) {
            for (const [dx, dy] of dirs4) {
              const nx = x + dx;
              const ny = y + dy;
              if (
                nx >= 0 &&
                nx < GRID_SIZE &&
                ny >= 0 &&
                ny < GRID_SIZE &&
                (state.tiles[ny][nx].kind === 'snow' || state.tiles[ny][nx].kind === 'lime_washed')
              ) {
                state.tiles[ny][nx].kind = 'crystal_pillar';
                state.tiles[ny][nx].glow = 1;
                state.tiles[ny][nx].builtGen = state.generation;
                state.tiles[ny][nx].mutatedFrom = 'market_stall+sky_corridor';
                state.crystalUnlocked = true;
                state.mutationFlashSec = 3.0;
                pushLog(
                  state,
                  '⚡ 跨轴涌现：熟人赊账摊与天窗连廊共鸣，凝出一座「声波记忆晶柱」！',
                  'wonder',
                );
                emitCrisisEvent(state, 'mutation_d', nx, ny, '赊账摊与天窗连廊共鸣，长出了声波晶柱！', 3);
                mutated = true;
                break;
              }
            }
          }
        }
      }

      // 2) Non-story sandbox: moss_patch + clay_vault OR moss_patch + pneumatic_pipe -> Mutation D
      if (state.scenarioId !== 'bowl_sky' && tile.kind === 'moss_patch' && !state.mossUnlockedMutationD) {
        const hasVaultOrPipe = dirs4.some(([dx, dy]) => {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) return false;
          const nk = state.tiles[ny][nx].kind;
          return nk === 'clay_vault' || nk === 'pneumatic_pipe';
        });
        if (hasVaultOrPipe) {
          tile.glow = 1;
          tile.mutatedFrom = 'moss_patch+thermal_structure';
          triggerMutationD(state);
          mutated = true;
        }
      }

      // 3) crystal_pillar adjacent to rot_spore -> pacify spore into dormant state
      if (tile.kind === 'crystal_pillar') {
        for (const [dx, dy] of dirs4) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) continue;
          const nt = state.tiles[ny][nx];
          if (nt.kind === 'rot_spore' && !nt.dormant) {
            nt.dormant = true;
            nt.glow = 0;
            nt.sporeCharge = 0;
            pushLog(state, '声波晶柱共振镇静了一格活跃的腐败孢子。', 'info');
            mutated = true;
          }
        }
      }
    }
  }

  return mutated;
}

export function applySettlementTool(
  state: SettlementState,
  x: number,
  y: number,
  toolId: BuildToolId,
): { ok: boolean; reason?: string; changedKind?: TileKind } {
  if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) {
    return { ok: false, reason: '超出地块范围' };
  }
  const spec = BUILD_TOOLS.find((b) => b.id === toolId);
  if (!spec || !isToolAvailable(state, toolId)) {
    return { ok: false, reason: '当前代数尚不可用' };
  }
  const tile = state.tiles[y][x];
  if (toolId === 'inspect') {
    return { ok: true };
  }

  if (toolId === 'demolish') {
    if (tile.kind === 'a_prime_stake') {
      tile.kind = 'snow';
      state.aPrimeDemolished = true;
      state.aPrimeAccepted = false;
      state.wood += 4;
      state.clay += 4;
      pushLog(state, '你亲手拔掉了 A′ 商团施工桩，拒绝把城墙再砌高。', 'wonder');
      state.lastBuildFeedback = { x, y, text: '已拔除施工桩', untilSec: state.totalElapsedSec + 2.2 };
      const envoy = state.citizens.find((c) => c.isEnvoy);
      if (envoy) {
        setCitizenLiveSpeech(envoy, '你们迟早会为放弃十倍效率后悔的！', state.totalElapsedSec, 'warn', 6);
      }
      recomputeSettlementFields(state);
      return { ok: true, changedKind: 'snow' };
    }
    if (tile.kind === 'forest' || tile.kind === 'clay_pit' || tile.kind === 'snow') {
      return { ok: false, reason: '无建筑可拆' };
    }
    if (tile.kind === 'moss_patch') {
      tile.kind = 'snow';
      state.cleanlinessScore = clamp(state.cleanlinessScore + 3, 0, 100);
      recomputeSettlementFields(state);
      if (state.mossCount === 0 && !state.mossUnlockedMutationD) {
        state.mossEverPurgedAll = true;
      }
      state.lastBuildFeedback = { x, y, text: '铲除湿苔', untilSec: state.totalElapsedSec + 1.8 };
      return { ok: true, changedKind: 'snow' };
    }
    if (tile.kind === 'rot_spore') {
      tile.kind = 'snow';
      tile.dormant = false;
      tile.glow = 0;
      tile.sporeCharge = 0;
      state.cleanlinessScore = clamp(state.cleanlinessScore + 4, 0, 100);
      state.lastBuildFeedback = { x, y, text: '清理腐败孢子', untilSec: state.totalElapsedSec + 1.8 };
      recomputeSettlementFields(state);
      return { ok: true, changedKind: 'snow' };
    }
    if (tile.kind === 'kiln' && state.kilnCount <= 1) {
      return { ok: false, reason: '至少保留一座火窑' };
    }
    tile.kind = 'snow';
    tile.ancient = false;
    tile.lit = undefined;
    tile.glow = 0;
    state.wood += 1;
    state.clay += 2;
    state.lastBuildFeedback = { x, y, text: '已拆除 +2陶 +1柴', untilSec: state.totalElapsedSec + 1.8 };
    recomputeSettlementFields(state);
    return { ok: true, changedKind: 'snow' };
  }

  if (toolId === 'lime_brush') {
    if (tile.kind !== 'moss_patch' && tile.kind !== 'rot_spore') {
      return { ok: false, reason: '只可刷洗湿苔或腐败孢子' };
    }
    if (state.clay < spec.clayCost) {
      return { ok: false, reason: '陶土不足' };
    }
    state.clay -= spec.clayCost;
    const wasRot = tile.kind === 'rot_spore';
    tile.kind = 'lime_washed';
    tile.glow = 0;
    tile.dormant = false;
    tile.sporeCharge = 0;
    state.orderScore = clamp(state.orderScore + 6, 0, 100);
    state.cleanlinessScore = clamp(state.cleanlinessScore + (wasRot ? 11 : 9), 0, 100);
    state.lastBuildFeedback = {
      x,
      y,
      text: wasRot ? '生石灰净化孢子 +整洁' : '石灰净洗 +整洁 +秩序',
      untilSec: state.totalElapsedSec + 2.2,
    };
    recomputeSettlementFields(state);
    if (!wasRot && state.mossCount === 0 && !state.mossUnlockedMutationD) {
      state.mossEverPurgedAll = true;
      pushLog(state, '整座聚落的青苔已被生石灰彻底烧净，墙面洁白无菌。', 'info');
    } else if (wasRot) {
      pushLog(state, '生石灰刷净了一格怨气腐败孢子，空气清爽了许多。', 'info');
    }
    return { ok: true, changedKind: 'lime_washed' };
  }

  // Standard build tools
  if (
    tile.kind !== 'snow' &&
    tile.kind !== 'lime_washed' &&
    tile.kind !== 'moss_patch' &&
    tile.kind !== 'a_prime_stake' &&
    !(toolId === 'sky_corridor' && tile.kind === 'rot_spore')
  ) {
    return { ok: false, reason: '此地块已有建筑' };
  }
  if (tile.kind === 'a_prime_stake' && toolId !== 'a_prime_tower') {
    return { ok: false, reason: '先用「拆除」拔除施工桩' };
  }
  if (state.wood < spec.woodCost || state.clay < spec.clayCost) {
    return { ok: false, reason: `资源不足（需 ${spec.clayCost}陶 ${spec.woodCost}柴）` };
  }

  state.wood -= spec.woodCost;
  state.clay -= spec.clayCost;

  const builtOverMoss = tile.kind === 'moss_patch';
  const builtOverRot = tile.kind === 'rot_spore';
  tile.kind = toolId;
  tile.builtGen = state.generation;
  tile.ancient = false;
  tile.dormant = false;
  tile.sporeCharge = 0;
  tile.ageSec = 0;

  if (toolId === 'clay_vault') {
    state.orderScore = clamp(state.orderScore + 2, 0, 100);
    state.lastBuildFeedback = { x, y, text: '砌成厚壁陶拱 · 保温 +14°C', untilSec: state.totalElapsedSec + 1.8 };
  } else if (toolId === 'kiln') {
    const canLight = state.wood >= 1;
    tile.lit = canLight;
    if (canLight) state.kilnLit = true;
    state.lastBuildFeedback = {
      x,
      y,
      text: canLight ? '点燃红陶火窑' : '建好火窑（待补柴点燃）',
      untilSec: state.totalElapsedSec + 1.8,
    };
    pushLog(state, `新点一座红陶火窑（消耗 6陶 4柴）。`, 'info');
  } else if (toolId === 'sky_corridor') {
    const purified = purifyNearbyRotWithSkyCorridor(state, x, y);
    if (purified > 0 || builtOverRot) {
      state.cleanlinessScore = clamp(state.cleanlinessScore + 6, 0, 100);
      state.lastBuildFeedback = { x, y, text: '架设天窗连廊 · 净化孢子', untilSec: state.totalElapsedSec + 2.0 };
      pushLog(state, '天窗连廊引入清朗天光，驱散了附近怨气腐败孢子。', 'wonder');
    } else {
      state.lastBuildFeedback = { x, y, text: '架设天窗连廊 · 透光 +士气', untilSec: state.totalElapsedSec + 1.8 };
    }
  } else if (toolId === 'segregation_wall') {
    state.orderScore = clamp(state.orderScore + 4, 0, 100);
    pushCitizensOffWall(state, x, y);
    state.lastBuildFeedback = { x, y, text: '筑起隔离高墙 · 阻断风与穿行', untilSec: state.totalElapsedSec + 1.8 };
  } else if (toolId === 'bio_leaf_dome') {
    state.lastBuildFeedback = { x, y, text: '铺设发光叶膜穹顶 · 透星光', untilSec: state.totalElapsedSec + 2.2 };
    pushLog(state, '你铺下一座发光叶膜穹顶——没有玻璃，头顶却亮如晴夜。', 'wonder');
  } else if (toolId === 'a_prime_tower') {
    state.aPrimeAccepted = true;
    state.orderScore = clamp(state.orderScore + 10, 0, 100);
    state.wood += 8;
    state.clay += 6;
    state.lastBuildFeedback = { x, y, text: '竖起玻璃硅片高塔 +效率', untilSec: state.totalElapsedSec + 2.4 };
    pushLog(state, 'A′ 玻璃硅片高塔拔地而起——效率暴涨，阴影也重新划分了贵贱。', 'warn');
  } else if (toolId === 'market_stall') {
    state.lastBuildFeedback = { x, y, text: '摆开熟人赊账摊 · +士气流通', untilSec: state.totalElapsedSec + 2.0 };
    pushLog(state, '新开一座熟人赊账摊，邻居们开始用人情与木筹记账。', 'info');
  } else if (toolId === 'crystal_pillar') {
    state.crystalUnlocked = true;
    state.lastBuildFeedback = { x, y, text: '竖起声波记忆晶柱 · 镇静孢子', untilSec: state.totalElapsedSec + 2.0 };
    pushLog(state, '声波记忆晶柱发出清越共鸣，替代纸张保存街坊口信。', 'wonder');
  } else if (toolId === 'pneumatic_pipe') {
    state.lastBuildFeedback = { x, y, text: '铺设黄铜气动管 · 接入火窑导热', untilSec: state.totalElapsedSec + 2.0 };
  }

  recomputeSettlementFields(state);
  if (builtOverMoss && state.mossCount === 0 && !state.mossUnlockedMutationD) {
    state.mossEverPurgedAll = true;
  }

  if (checkCrossAxisMutations(state, x, y)) {
    recomputeSettlementFields(state);
  }

  // Spawn quick dust / spark particles
  for (let i = 0; i < 6; i += 1) {
    state.particles.push({
      x: x + (nextRand(state) - 0.5) * 0.6,
      y: y + (nextRand(state) - 0.5) * 0.6,
      z: 0.25 + nextRand(state) * 0.4,
      vx: (nextRand(state) - 0.5) * 1.1,
      vy: (nextRand(state) - 0.5) * 1.1,
      vz: 0.8 + nextRand(state) * 1.0,
      life: 0,
      maxLife: 0.55 + nextRand(state) * 0.35,
      kind: toolId === 'bio_leaf_dome' || toolId === 'crystal_pillar' ? 'spore' : 'dust',
      color:
        toolId === 'bio_leaf_dome'
          ? '#34D399'
          : toolId === 'crystal_pillar'
            ? '#06B6D4'
            : '#FDE68A',
      size: 2.5,
    });
  }

  return { ok: true, changedKind: toolId };
}

function triggerMutationD(state: SettlementState): void {
  if (state.mossUnlockedMutationD || state.mossCount === 0) return;
  state.mossUnlockedMutationD = true;
  state.mutationFlashSec = 4.5;
  pushLog(
    state,
    '⚡ 深夜异变：当年未清净的墙缝湿苔突然绽放冷绿荧光，解锁「发光叶膜穹顶」！',
    'wonder',
  );
  emitCrisisEvent(state, 'mutation_d', 7, 7, '墙缝湿苔突然绽放冷绿荧光！', 1);
  // Let existing moss gently glow and spawn 1 neighbor sprout
  const mossList: SettlementTile[] = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (state.tiles[y][x].kind === 'moss_patch') {
        state.tiles[y][x].glow = 1;
        mossList.push(state.tiles[y][x]);
      }
    }
  }
  const src = mossList[0];
  if (src) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dy] of dirs) {
      const nx = src.x + dx;
      const ny = src.y + dy;
      if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE && state.tiles[ny][nx].kind === 'snow') {
        state.tiles[ny][nx].kind = 'moss_patch';
        state.tiles[ny][nx].glow = 1;
        break;
      }
    }
  }

  for (const c of state.citizens) {
    if (c.id === 'c_xiaohe') {
      setCitizenLiveSpeech(c, '爹，快看！墙缝里的绿苔自己在发光！', state.totalElapsedSec, 'wonder', 8);
    } else if (c.id === 'c_potter') {
      setCitizenLiveSpeech(c, '当年差点一铲子埋掉的东西，居然亮起来了……', state.totalElapsedSec, 'wonder', 7.5);
    }
  }
  recomputeSettlementFields(state);
}

function trySpawnMoss(state: SettlementState): void {
  if (state.generation >= 3 || state.mossCount >= 4) return;
  const candidates: Array<{ x: number; y: number }> = [];
  for (let y = 2; y < GRID_SIZE - 2; y += 1) {
    for (let x = 2; x < GRID_SIZE - 2; x += 1) {
      if (state.tiles[y][x].kind !== 'snow') continue;
      let nearWarmBrick = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nk = state.tiles[y + dy][x + dx].kind;
        if (nk === 'kiln' || nk === 'clay_vault' || nk === 'moss_patch') {
          nearWarmBrick = true;
          break;
        }
      }
      if (nearWarmBrick) candidates.push({ x, y });
    }
  }
  if (candidates.length === 0) return;
  const pick = candidates[Math.floor(nextRand(state) * candidates.length)];
  state.tiles[pick.y][pick.x].kind = 'moss_patch';
  state.tiles[pick.y][pick.x].builtGen = state.generation;
  state.mossEverSpawned = true;
  state.cleanlinessScore = clamp(state.cleanlinessScore - 2, 0, 100);
  recomputeSettlementFields(state);
}

function trySpawnRotSporeNear(state: SettlementState, ox: number, oy: number): boolean {
  if (state.rotCount >= 10) return false;
  const candidates: Array<{ x: number; y: number }> = [];
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const nx = clamp(Math.round(ox) + dx, 0, GRID_SIZE - 1);
      const ny = clamp(Math.round(oy) + dy, 0, GRID_SIZE - 1);
      const t = state.tiles[ny][nx];
      if (t.kind === 'snow' || t.kind === 'lime_washed') {
        candidates.push({ x: nx, y: ny });
      }
    }
  }
  if (candidates.length === 0) return false;
  const pick = candidates[Math.floor(nextRand(state) * candidates.length)];
  const target = state.tiles[pick.y][pick.x];
  target.kind = 'rot_spore';
  target.builtGen = state.generation;
  target.dormant = false;
  target.glow = 1;
  target.sporeCharge = 0;
  state.cleanlinessScore = clamp(state.cleanlinessScore - 4, 0, 100);
  pushLog(state, '墙外怨气凝结，滋生了一格暗紫「腐败孢子」！', 'warn');
  emitCrisisEvent(state, 'rot_spread', pick.x, pick.y, '墙外怨气滋生了腐败孢子！', 8);
  recomputeSettlementFields(state);
  return true;
}

function stepRotSpores(state: SettlementState, dt: number): void {
  if (state.rotCount === 0) return;
  const dirs4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const toSpread: Array<{ x: number; y: number }> = [];
  let changed = false;

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const t = state.tiles[y][x];
      if (t.kind !== 'rot_spore') continue;
      t.ageSec = (t.ageSec ?? 0) + dt;

      // Nearby sky_corridor, bio_leaf_dome, or crystal_pillar calms/pacifies rot spores
      const nearPurifier = dirs4.some(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) return false;
        const nk = state.tiles[ny][nx].kind;
        return nk === 'sky_corridor' || nk === 'bio_leaf_dome' || nk === 'crystal_pillar';
      });
      if (nearPurifier) {
        if (!t.dormant) {
          t.dormant = true;
          t.glow = 0;
          t.sporeCharge = 0;
          changed = true;
        }
        continue;
      }

      if (t.dormant) continue;

      // Active spores charge faster in cold wind or beside segregation walls
      const rate = t.temperature < 2 ? 0.085 : 0.04;
      t.sporeCharge = (t.sporeCharge ?? 0) + rate * dt;
      if (t.sporeCharge >= 1) {
        t.sporeCharge = 0;
        if (state.rotCount < 10) {
          toSpread.push({ x, y });
        }
      }
    }
  }

  for (const src of toSpread) {
    const targets: Array<{ x: number; y: number }> = [];
    for (const [dx, dy] of dirs4) {
      const nx = src.x + dx;
      const ny = src.y + dy;
      if (nx < 0 || nx >= GRID_SIZE || ny < 0 || ny >= GRID_SIZE) continue;
      const nt = state.tiles[ny][nx];
      if (nt.kind === 'snow' || nt.kind === 'lime_washed') {
        targets.push({ x: nx, y: ny });
      }
    }
    if (targets.length > 0 && state.rotCount < 10) {
      const pick = targets[Math.floor(nextRand(state) * targets.length)];
      const dest = state.tiles[pick.y][pick.x];
      dest.kind = 'rot_spore';
      dest.builtGen = state.generation;
      dest.dormant = false;
      dest.glow = 1;
      dest.sporeCharge = 0;
      state.rotCount += 1;
      state.cleanlinessScore = clamp(state.cleanlinessScore - 3, 0, 100);
      emitCrisisEvent(state, 'rot_spread', pick.x, pick.y, '腐败孢子向相邻格蔓延了！', 8);
      changed = true;
    }
  }

  if (changed) {
    recomputeSettlementFields(state);
  }
}

function moveCitizenWithWallCollision(
  state: SettlementState,
  c: CitizenAgent,
  dist: number,
  speedCells: number,
  dt: number,
): boolean {
  const step = Math.min(dist, speedCells * dt);
  const dx = ((c.targetX - c.x) / dist) * step;
  const dy = ((c.targetY - c.y) / dist) * step;

  const isWallAt = (px: number, py: number): boolean => {
    const gx = clamp(Math.round(px), 0, GRID_SIZE - 1);
    const gy = clamp(Math.round(py), 0, GRID_SIZE - 1);
    return isBlockingWall(state.tiles[gy][gx].kind);
  };

  // Try direct move
  const nextX = clamp(c.x + dx, 0.3, GRID_SIZE - 1.3);
  const nextY = clamp(c.y + dy, 0.3, GRID_SIZE - 1.3);
  if (!isWallAt(nextX, nextY)) {
    c.x = nextX;
    c.y = nextY;
    c.stuckSec = 0;
    return true;
  }

  // Axis slide detour around segregation_wall
  const slideX = clamp(c.x + dx, 0.3, GRID_SIZE - 1.3);
  const slideY = clamp(c.y + dy, 0.3, GRID_SIZE - 1.3);
  if (Math.abs(dx) > 0.001 && !isWallAt(slideX, c.y)) {
    c.x = slideX;
    c.stuckSec = Math.max(0, c.stuckSec - dt * 0.5);
    return true;
  }
  if (Math.abs(dy) > 0.001 && !isWallAt(c.x, slideY)) {
    c.y = slideY;
    c.stuckSec = Math.max(0, c.stuckSec - dt * 0.5);
    return true;
  }

  // Perpendicular detour nudge along wall face
  const perpX = clamp(c.x - dy * 1.1, 0.3, GRID_SIZE - 1.3);
  const perpY = clamp(c.y + dx * 1.1, 0.3, GRID_SIZE - 1.3);
  if (!isWallAt(perpX, perpY)) {
    c.x = perpX;
    c.y = perpY;
    c.stuckSec += dt * 0.7;
    return true;
  }
  const perpX2 = clamp(c.x + dy * 1.1, 0.3, GRID_SIZE - 1.3);
  const perpY2 = clamp(c.y - dx * 1.1, 0.3, GRID_SIZE - 1.3);
  if (!isWallAt(perpX2, perpY2)) {
    c.x = perpX2;
    c.y = perpY2;
    c.stuckSec += dt * 0.7;
    return true;
  }

  c.stuckSec += dt;
  return false;
}

export function stepSettlementTick(state: SettlementState, rawDtSec: number): void {
  if (state.paused) return;
  const dt = Math.min(0.1, Math.max(0, rawDtSec)) * state.speed;
  if (dt <= 0) return;

  state.genElapsedSec += dt;
  state.totalElapsedSec += dt;
  if (state.mutationFlashSec > 0) {
    state.mutationFlashSec = Math.max(0, state.mutationFlashSec - dt);
  }

  // Cold snap 35s peak-and-trough temperature curve
  const baseTemp = GEN_BASE_TEMPS[state.generation];
  const peakTemp = GEN_COLD_SNAP_PEAKS[state.generation];
  state.baseAmbientTemp = baseTemp;
  state.coldSnapPeakTemp = peakTemp;
  state.coldSnapProgress = clamp(state.genElapsedSec / state.genMinDurationSec, 0, 1);

  if (state.coldSnapProgress >= 1) {
    if (!state.coldSnapSurvived) {
      state.coldSnapSurvived = true;
      pushLog(state, `第 ${state.generation} 代熬过了 ${peakTemp}°C 寒潮峰谷！`, 'wonder');
    }
    state.ambientTemp += (baseTemp - state.ambientTemp) * Math.min(1, dt * 0.45);
  } else {
    // Brutal sine wave peaking around ~58% through the 35s cold snap
    const wave = Math.pow(Math.sin(Math.PI * Math.pow(state.coldSnapProgress, 0.85)), 1.25);
    const targetTemp = baseTemp + (peakTemp - baseTemp) * wave;
    state.ambientTemp += (targetTemp - state.ambientTemp) * Math.min(1, dt * 0.9);
  }

  // Subtle moss creeping in Gen 1 & Gen 2 near warm kilns/vaults
  state.mossSpawnTimer -= dt;
  if (state.mossSpawnTimer <= 0) {
    state.mossSpawnTimer = state.generation === 2 ? 7.5 : 11;
    if (state.generation <= 2 && !state.mossEverPurgedAll) {
      trySpawnMoss(state);
    }
  }

  // Periodic kiln fuel burn, extinguishment/relight, and passive economy
  state.resourceTickTimer += dt;
  if (state.resourceTickTimer >= 3.2) {
    state.resourceTickTimer = 0;
    const burn = state.kilnLit
      ? Math.max(0.5, state.kilnCount * 0.9 + state.corridorCount * 0.35 - state.leafDomeCount * 0.35)
      : 0;
    state.wood = Math.max(0, Math.round((state.wood - burn) * 10) / 10);

    // Kiln extinguishes when wood hits 0!
    if (state.wood <= 0 && state.kilnLit) {
      state.kilnLit = false;
      for (let y = 0; y < GRID_SIZE; y += 1) {
        for (let x = 0; x < GRID_SIZE; x += 1) {
          if (state.tiles[y][x].kind === 'kiln') state.tiles[y][x].lit = false;
        }
      }
      pushLog(state, '🔥 余柴耗尽，红陶火窑熄灭！全城供暖归零，亟待砍柴补到 4 复燃。', 'cold');
      const k = findNearestTile(state, 6, 6, (t) => t.kind === 'kiln');
      emitCrisisEvent(state, 'kiln_out', k?.x ?? 6, k?.y ?? 6, '余柴耗尽，红陶火窑熄灭！', 6);
    } else if (state.wood >= KILN_RELIGHT_WOOD_THRESHOLD && !state.kilnLit) {
      state.kilnLit = true;
      for (let y = 0; y < GRID_SIZE; y += 1) {
        for (let x = 0; x < GRID_SIZE; x += 1) {
          if (state.tiles[y][x].kind === 'kiln') state.tiles[y][x].lit = true;
        }
      }
      pushLog(state, `木柴回补至 ${Math.floor(state.wood)}，红陶火窑重新燃起暖橙火光！`, 'wonder');
    }

    if (state.towerCount > 0) {
      state.wood = Math.min(200, state.wood + state.towerCount * 2.5);
      state.clay = Math.min(200, state.clay + state.towerCount * 2.5);
    }
    recomputeSettlementFields(state);
  } else if (state.wood >= KILN_RELIGHT_WOOD_THRESHOLD && !state.kilnLit) {
    // Immediate relight once citizens bring back wood >= 4
    state.kilnLit = true;
    for (let y = 0; y < GRID_SIZE; y += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        if (state.tiles[y][x].kind === 'kiln') state.tiles[y][x].lit = true;
      }
    }
    pushLog(state, `木柴回补至 ${Math.floor(state.wood)}，红陶火窑重新燃起暖橙火光！`, 'wonder');
    recomputeSettlementFields(state);
  } else if (state.wood <= 0 && state.kilnLit) {
    state.kilnLit = false;
    for (let y = 0; y < GRID_SIZE; y += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        if (state.tiles[y][x].kind === 'kiln') state.tiles[y][x].lit = false;
      }
    }
    pushLog(state, '🔥 余柴耗尽，红陶火窑熄灭！全城供暖归零。', 'cold');
    const k = findNearestTile(state, 6, 6, (t) => t.kind === 'kiln');
    emitCrisisEvent(state, 'kiln_out', k?.x ?? 6, k?.y ?? 6, '余柴耗尽，红陶火窑熄灭！', 6);
    recomputeSettlementFields(state);
  }

  // Periodic cross-axis fermentation check & rot spore growth
  state.crossAxisTimer -= dt;
  if (state.crossAxisTimer <= 0) {
    state.crossAxisTimer = 2.0;
    if (checkCrossAxisMutations(state)) {
      recomputeSettlementFields(state);
    }
  }
  stepRotSpores(state, dt);

  // Gen 3 dramatic beats (mainline bowl_sky): Xiaohe asks about bowl-sized sky + Chekhov moss trigger
  if (
    state.scenarioId === 'bowl_sky' &&
    state.generation === 3 &&
    !state.xiaoheSpoke &&
    (state.genElapsedSec >= 2.8 || state.xiaoheSkyRatio < 0.65)
  ) {
    state.xiaoheSpoke = true;
    const xiaohe = state.citizens.find((c) => c.id === 'c_xiaohe');
    if (xiaohe) {
      setCitizenLiveSpeech(
        xiaohe,
        '爹，外面的天，本来就只有碗口大吗？',
        state.totalElapsedSec,
        'wonder',
        10,
      );
      xiaohe.thought = `我抬头数了数，周围头顶只有 ${Math.round(state.xiaoheSkyRatio * 100)}% 看得见天。`;
    }
    pushLog(state, '小禾仰着头问：「爹，外面的天，本来就只有碗口大吗？」', 'wonder');

    if (state.mossCount > 0) {
      triggerMutationD(state);
    } else {
      pushLog(state, '墙面洁白无菌，没有任何一撮青苔留下来……夜空依旧安静得像死局。', 'cold');
    }
  }

  // Gen 3 secondary safeguard: if moss exists and Mutation D hasn't fired yet after 4.2s
  if (
    state.scenarioId === 'bowl_sky' &&
    state.generation === 3 &&
    state.mossCount > 0 &&
    !state.mossUnlockedMutationD &&
    state.genElapsedSec >= 4.2
  ) {
    triggerMutationD(state);
  }

  // Gen 4 dramatic beat: Envoy quotes motto verbatim
  if (state.generation === 4 && state.aPrimeStakePlaced && state.genElapsedSec >= 1.6 && state.genElapsedSec < 1.9 + dt) {
    const envoy = state.citizens.find((c) => c.isEnvoy);
    if (envoy && !envoy.bubbleText) {
      setCitizenLiveSpeech(
        envoy,
        `你祖宗自己都说「${state.playerMotto}」，建高塔才够快！`,
        state.totalElapsedSec,
        'warn',
        11,
      );
    }
  }

  // Precompute reachability map for wall-outer protest detection
  const reachable = state.wallCount > 0 ? computeReachableFromKilns(state) : undefined;
  let activeProtesters: CitizenAgent[] = [];

  // Step autonomous RimWorld-style citizens
  for (const c of state.citizens) {
    const gx = clamp(Math.round(c.x), 0, GRID_SIZE - 1);
    const gy = clamp(Math.round(c.y), 0, GRID_SIZE - 1);
    const tile = state.tiles[gy][gx];

    // Warmth & mood physics
    const warmthDelta = (tile.temperature - 2) * 0.16;
    c.warmth = clamp(c.warmth + warmthDelta * dt, 0, 100);
    const skyBonus = (tile.skyOpen - 0.5) * 1.4;
    const stallBonus = state.marketStallCount > 0 ? 0.25 : 0;
    c.mood = clamp(c.mood + ((c.warmth > 40 ? 0.8 : -1.8) + skyBonus + stallBonus) * dt, 8, 100);

    // Frostbite & collapse/rescue mechanics
    if (c.warmth < 15) {
      if (!c.frostbitten) {
        c.frostbitten = true;
        setCitizenLiveSpeech(c, '手脚全冻僵了！快救救我……', state.totalElapsedSec, 'cold', 5.5);
        emitCrisisEvent(state, 'frostbite', gx, gy, `${c.name} 体温过低出现冻伤！`, 7);
      }
    } else if (c.warmth >= 28 && c.frostbitten) {
      c.frostbitten = false;
    }

    const shelteredWarm =
      tile.temperature >= 2 ||
      tile.kind === 'clay_vault' ||
      tile.kind === 'bio_leaf_dome' ||
      (tile.kind === 'kiln' && tile.lit !== false);

    if (c.warmth < 6 && !shelteredWarm) {
      c.coldExposureSec += dt;
      if (c.coldExposureSec >= 4.0 && !c.downed) {
        c.downed = true;
        c.task = 'idle';
        c.carry = 'none';
        pushLog(state, `⚠ ${c.name} 冻倒在风雪里！在身边补建陶拱/叶膜或点起火窑即可抢救苏醒。`, 'cold');
        setCitizenLiveSpeech(c, '不行了……我动不了了……', state.totalElapsedSec, 'cold', 6.5);
        emitCrisisEvent(state, 'frostbite', gx, gy, `${c.name} 冻倒失温，亟待抢救！`, 5);
      }
    } else {
      c.coldExposureSec = Math.max(0, c.coldExposureSec - dt * 1.4);
      if (c.downed && (c.warmth >= 22 || (shelteredWarm && c.warmth >= 16))) {
        c.downed = false;
        c.frostbitten = c.warmth < 28;
        pushLog(state, `${c.name} 在暖墙庇护下苏醒过来，重新站起了身。`, 'wonder');
        setCitizenLiveSpeech(c, '多亏这片暖地，总算缓过气来了！', state.totalElapsedSec, 'wonder', 6);
      }
    }

    // Expire speech bubbles (citizen.thought stays persisted!)
    if (c.bubbleText && state.totalElapsedSec > c.bubbleUntilSec) {
      c.bubbleText = null;
    }

    // Downed citizens cannot move or work
    if (c.downed) {
      continue;
    }

    // Detect if cast out behind a segregation_wall
    const outsideWall =
      !c.isEnvoy && isTileOutsideSegregation(state, gx, gy, reachable);
    if (outsideWall) {
      if (!c.protesting) {
        c.protesting = true;
        emitCrisisEvent(state, 'protest', gx, gy, `${c.name} 被隔在墙外寒风中抗议！`, 8);
      }
      c.task = 'protest';
      c.mood = clamp(c.mood - 2.2 * dt, 5, 100);
      activeProtesters.push(c);
    } else if (c.protesting) {
      c.protesting = false;
    }

    // Choose task when idle or arrived or stuck against wall
    const dist = Math.hypot(c.targetX - c.x, c.targetY - c.y);
    if (dist < 0.18 || c.stuckSec > 1.8) {
      if (dist < 0.18 && c.carry !== 'none') {
        if (c.carry === 'wood') state.wood = Math.min(200, state.wood + 3);
        if (c.carry === 'clay') state.clay = Math.min(200, state.clay + 3);
        c.carry = 'none';
      }
      c.stuckSec = 0;

      const canUpdateRoutineThought =
        c.thoughtLockedUntilSec === undefined || state.totalElapsedSec >= c.thoughtLockedUntilSec;

      if (c.protesting) {
        // Gather outside the nearest segregation wall in protest
        const nearestWall = findNearestTile(state, c.x, c.y, (t) => isBlockingWall(t.kind));
        if (nearestWall) {
          c.targetX = clamp(nearestWall.x + (c.x >= nearestWall.x ? 1.1 : -1.1), 0.5, GRID_SIZE - 1.5);
          c.targetY = clamp(nearestWall.y + (nextRand(state) - 0.5) * 1.2, 0.5, GRID_SIZE - 1.5);
        }
        if (canUpdateRoutineThought) c.thought = '凭什么把我们隔在风口里！开墙！';
        if (!c.bubbleText && nextRand(state) < 0.35) {
          setCitizenLiveSpeech(c, '凭什么把我们隔在墙外挨冻！', state.totalElapsedSec, 'warn', 5.5);
        }
      } else if (c.isEnvoy) {
        c.targetX = 7.4 + (nextRand(state) - 0.5) * 1.6;
        c.targetY = 5.4 + (nextRand(state) - 0.5) * 1.6;
      } else if (!c.isChild && !state.kilnLit && state.wood < KILN_RELIGHT_WOOD_THRESHOLD) {
        // Emergency wood chopping so settlement can relight extinguished kiln
        c.task = 'chop_wood';
        const f = findNearestTile(state, c.x, c.y, (t) => t.kind === 'forest');
        if (f) {
          c.targetX = f.x + 0.2;
          c.targetY = f.y + 0.2;
          c.carry = 'wood';
          if (canUpdateRoutineThought) c.thought = '火窑灭了！赶紧砍捆柴回来点火！';
        }
      } else if (c.warmth < 48) {
        c.task = 'warm_up';
        // Walk to lit kiln or bio dome or vault
        const warmSpot = findNearestTile(
          state,
          c.x,
          c.y,
          (t) =>
            (t.kind === 'kiln' && t.lit !== false) ||
            t.kind === 'bio_leaf_dome' ||
            t.kind === 'clay_vault',
        );
        if (warmSpot) {
          c.targetX = clamp(warmSpot.x + (nextRand(state) - 0.5) * 0.9, 0.5, GRID_SIZE - 1.5);
          c.targetY = clamp(warmSpot.y + (nextRand(state) - 0.5) * 0.9, 0.5, GRID_SIZE - 1.5);
          if (canUpdateRoutineThought) c.thought = '手脚冻僵了，往暖窑/陶拱边挤一挤。';
        }
        if (c.warmth < 28 && !c.bubbleText && nextRand(state) < 0.25) {
          setCitizenLiveSpeech(
            c,
            '太冷了，再不围墙暖和一下撑不住！',
            state.totalElapsedSec,
            'cold',
            4.5,
          );
        }
      } else if (!c.isChild && state.wood < 65 && nextRand(state) < 0.45) {
        c.task = 'chop_wood';
        const f = findNearestTile(state, c.x, c.y, (t) => t.kind === 'forest');
        if (f) {
          c.targetX = f.x + 0.2;
          c.targetY = f.y + 0.2;
          c.carry = 'wood';
          if (canUpdateRoutineThought) c.thought = '趁雪没封死路，去砍捆柴回来。';
        }
      } else if (!c.isChild && state.clay < 65 && nextRand(state) < 0.45) {
        c.task = 'dig_clay';
        const cp = findNearestTile(state, c.x, c.y, (t) => t.kind === 'clay_pit');
        if (cp) {
          c.targetX = cp.x;
          c.targetY = cp.y;
          c.carry = 'clay';
          if (canUpdateRoutineThought) c.thought = '去河岸挖点泥坯好砌拱。';
        }
      } else if (state.mossCount > 0 && nextRand(state) < 0.35) {
        c.task = 'inspect_moss';
        const mp = findNearestTile(state, c.x, c.y, (t) => t.kind === 'moss_patch');
        if (mp) {
          c.targetX = mp.x + (nextRand(state) - 0.5) * 0.8;
          c.targetY = mp.y + (nextRand(state) - 0.5) * 0.8;
          // STRICT ANTI-SPOILER: Never mention lime-brushing ("刷掉") in Generation 1!
          if (canUpdateRoutineThought) {
            c.thought = state.mossUnlockedMutationD
              ? '墙缝里的绿光暖融融的，真奇了！'
              : state.generation >= 2
                ? '这撮湿苔滑腻腻的，不知道该留还是用石灰刷掉。'
                : '墙缝里渗着这撮湿苔，滑腻腻的，摸着倒比雪地软些。';
          }
        }
      } else {
        c.task = 'idle';
        c.targetX = clamp(4 + nextRand(state) * 6, 1, GRID_SIZE - 2);
        c.targetY = clamp(4 + nextRand(state) * 6, 1, GRID_SIZE - 2);
      }
    } else {
      const baseSpeed = c.isChild ? 1.1 : 0.82;
      const speedCells = c.frostbitten ? baseSpeed * 0.45 : baseSpeed;
      moveCitizenWithWallCollision(state, c, dist, speedCells, dt);
      c.walkPhase += dt * (c.isChild ? 8.5 : 6.5);
    }
  }

  // Wall-outer protesters periodically spawn rot_spore outside the wall
  if (activeProtesters.length > 0) {
    state.protestSporeTimer -= dt;
    if (state.protestSporeTimer <= 0) {
      state.protestSporeTimer = 9.0;
      const p = activeProtesters[Math.floor(nextRand(state) * activeProtesters.length)];
      trySpawnRotSporeNear(state, p.x, p.y);
    }
  } else {
    state.protestSporeTimer = Math.min(9.0, state.protestSporeTimer + dt * 0.3);
  }

  let downedCount = 0;
  let frostbittenCount = 0;
  let protestCount = 0;
  for (const c of state.citizens) {
    if (c.downed) downedCount += 1;
    if (c.frostbitten) frostbittenCount += 1;
    if (c.protesting || c.task === 'protest') protestCount += 1;
  }
  state.aliveCount = state.citizens.length;
  state.downedCount = downedCount;
  state.workingCitizenCount = Math.max(0, state.aliveCount - downedCount);
  state.frostbittenCount = frostbittenCount;
  state.protestCount = protestCount;

  const workingRatio = state.aliveCount > 0 ? state.workingCitizenCount / state.aliveCount : 0;
  state.canAdvanceGeneration =
    state.generation < 5 &&
    state.coldSnapSurvived &&
    state.kilnLit &&
    state.litKilnCount >= 1 &&
    workingRatio >= MIN_WORKING_RATIO_TO_ADVANCE;

  // Update snow / glowing spore particles (heavier blizzard near cold snap peak!)
  const maxParticles = state.ambientTemp <= -24 ? 72 : 48;
  const snowChance = state.ambientTemp <= -24 ? 0.85 : 0.55;
  if (state.particles.length < maxParticles && nextRand(state) < snowChance) {
    const isSpore = state.mossUnlockedMutationD && nextRand(state) < 0.35;
    if (isSpore) {
      const mp = findNearestTile(state, 6.5, 6.5, (t) => t.kind === 'moss_patch' || t.kind === 'bio_leaf_dome');
      if (mp) {
        state.particles.push({
          x: mp.x + (nextRand(state) - 0.5) * 0.7,
          y: mp.y + (nextRand(state) - 0.5) * 0.7,
          z: 0.25,
          vx: (nextRand(state) - 0.5) * 0.25,
          vy: (nextRand(state) - 0.5) * 0.25,
          vz: 0.45 + nextRand(state) * 0.35,
          life: 0,
          maxLife: 2.2,
          kind: 'spore',
          color: '#34D399',
          size: 2.4,
        });
      }
    } else {
      const windPush = state.ambientTemp <= -24 ? -0.75 : -0.35;
      state.particles.push({
        x: nextRand(state) * GRID_SIZE,
        y: nextRand(state) * GRID_SIZE,
        z: 3.4 + nextRand(state) * 1.4,
        vx: windPush + (nextRand(state) - 0.5) * 0.2,
        vy: 0.22 + (nextRand(state) - 0.5) * 0.2,
        vz: -0.9 - nextRand(state) * 0.4,
        life: 0,
        maxLife: 3.8,
        kind: 'snow',
        color: '#E2E8F0',
        size: 1.8 + nextRand(state) * 1.2,
      });
    }
  }

  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (p.life >= p.maxLife || p.z < 0) {
      state.particles.splice(i, 1);
    }
  }
}

function findNearestTile(
  state: SettlementState,
  x: number,
  y: number,
  pred: (t: SettlementTile) => boolean,
): SettlementTile | null {
  let best: SettlementTile | null = null;
  let bestD = Infinity;
  for (let gy = 0; gy < GRID_SIZE; gy += 1) {
    for (let gx = 0; gx < GRID_SIZE; gx += 1) {
      const t = state.tiles[gy][gx];
      if (!pred(t)) continue;
      const d = Math.hypot(gx - x, gy - y);
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
  }
  return best;
}

export function advanceSettlementGeneration(
  state: SettlementState,
  options?: { force?: boolean },
): SettlementState {
  if (state.generation >= 5) return state;

  recomputeSettlementFields(state);
  if (!options?.force && !state.canAdvanceGeneration) {
    const reason = getAdvanceBlockReason(state) ?? '尚未满足推进条件';
    pushLog(state, `无法推进下一代：${reason}`, 'warn');
    return state;
  }

  const nextGen = (state.generation + 1) as SettlementGeneration;
  // Solidify all player-built structures into ancient masonry so you live inside your ancestors' walls!
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const t = state.tiles[y][x];
      if (
        t.kind === 'clay_vault' ||
        t.kind === 'segregation_wall' ||
        t.kind === 'kiln' ||
        t.kind === 'sky_corridor'
      ) {
        t.ancient = true;
      }
    }
  }

  state.generation = nextGen;
  state.yearsElapsed = (nextGen - 1) * 30;
  state.genElapsedSec = 0;
  state.baseAmbientTemp = GEN_BASE_TEMPS[nextGen];
  state.ambientTemp = GEN_BASE_TEMPS[nextGen];
  state.coldSnapPeakTemp = GEN_COLD_SNAP_PEAKS[nextGen];
  state.coldSnapProgress = 0;
  state.coldSnapSurvived = false;
  state.canAdvanceGeneration = false;
  state.wood = Math.min(180, state.wood + 24);
  state.clay = Math.min(180, state.clay + 28);
  state.kilnLit = true;
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (state.tiles[y][x].kind === 'kiln') state.tiles[y][x].lit = true;
    }
  }

  if (nextGen === 2) {
    if (!state.mossEverSpawned || state.mossCount === 0) {
      trySpawnMoss(state);
    }
    const inspector = makeCitizen(
      'c_inspector',
      '洁净巡查官',
      '市政管事',
      '#E2E8F0',
      8.6,
      6.4,
      '这面老墙缝长满湿苔，该用生石灰刷干净了！',
    );
    setCitizenLiveSpeech(
      inspector,
      '生石灰车到巷口了！刷净青苔，整洁又安稳。',
      state.totalElapsedSec,
      'warn',
      9,
    );
    state.citizens.push(inspector);
    pushLog(state, `30 年后 · 第 2 代「${getSettlementLeaderName(state)}」掌事，前代陶拱已固化成老城砖；解锁「生石灰刷」。`, 'info');
    // Save clean snapshot at the start of Gen 2 for rewind
    state.snapshots[2] = {
      gen: 2,
      tiles: cloneTiles(state.tiles),
      citizens: cloneCitizens(state.citizens),
      wood: state.wood,
      clay: state.clay,
      kilnLit: state.kilnLit,
      mossUnlockedMutationD: state.mossUnlockedMutationD,
      mossEverPurgedAll: state.mossEverPurgedAll,
      crystalUnlocked: state.crystalUnlocked,
      xiaoheSpoke: state.xiaoheSpoke,
      aPrimeAccepted: state.aPrimeAccepted,
      aPrimeDemolished: state.aPrimeDemolished,
      orderScore: state.orderScore,
      cleanlinessScore: state.cleanlinessScore,
    };
  } else if (nextGen === 3) {
    const xiaohe = makeCitizen(
      'c_xiaohe',
      '小禾',
      '7岁孩童',
      '#34D399',
      6.8,
      7.1,
      '为什么屋顶上的光只有一点点？',
      { isChild: true },
    );
    state.citizens.push(xiaohe);
    pushLog(state, `60 年后 · 第 3 代「${getSettlementLeaderName(state)}」掌事，7 岁的小禾长大了。`, 'wonder');
    state.snapshots[3] = {
      gen: 3,
      tiles: cloneTiles(state.tiles),
      citizens: cloneCitizens(state.citizens),
      wood: state.wood,
      clay: state.clay,
      kilnLit: state.kilnLit,
      mossUnlockedMutationD: state.mossUnlockedMutationD,
      mossEverPurgedAll: state.mossEverPurgedAll,
      crystalUnlocked: state.crystalUnlocked,
      xiaoheSpoke: state.xiaoheSpoke,
      aPrimeAccepted: state.aPrimeAccepted,
      aPrimeDemolished: state.aPrimeDemolished,
      orderScore: state.orderScore,
      cleanlinessScore: state.cleanlinessScore,
    };
  } else if (nextGen === 4) {
    // Place A' stake in a free spot near center
    let stakePos = { x: 8, y: 5 };
    if (state.tiles[stakePos.y][stakePos.x].kind !== 'snow') {
      const free = findNearestTile(state, 7, 5, (t) => t.kind === 'snow' && t.x >= 3 && t.x <= 10 && t.y >= 3 && t.y <= 10);
      if (free) stakePos = { x: free.x, y: free.y };
    }
    state.tiles[stakePos.y][stakePos.x].kind = 'a_prime_stake';
    state.aPrimeStakePlaced = true;
    const envoy = makeCitizen(
      'c_envoy',
      'A′ 商团总办',
      '使者',
      '#38BDF8',
      stakePos.x + 0.3,
      stakePos.y + 0.3,
      `你先祖都说「${state.playerMotto}」，不如建高塔！`,
      { isEnvoy: true },
    );
    setCitizenLiveSpeech(
      envoy,
      `「${state.playerMotto}」——这可是你们先祖亲口说的！`,
      state.totalElapsedSec,
      'warn',
      10,
    );
    state.citizens.push(envoy);
    pushLog(state, `90 年后 · A′ 商团闯进广场立下施工桩，搬出了你当年的「${state.playerMotto}」。`, 'warn');
  } else if (nextGen === 5) {
    state.coldSnapProgress = 1;
    state.coldSnapSurvived = true;
    pushLog(state, '120 年已至 · 双岛照见开启。', 'wonder');
  }

  recomputeSettlementFields(state);
  return state;
}

export function rewindSettlementToGeneration(state: SettlementState, targetGen: 2 | 3): boolean {
  const snap = state.snapshots[targetGen];
  if (!snap) return false;
  state.generation = targetGen;
  state.yearsElapsed = (targetGen - 1) * 30;
  state.genElapsedSec = 0;
  state.baseAmbientTemp = GEN_BASE_TEMPS[targetGen];
  state.ambientTemp = GEN_BASE_TEMPS[targetGen];
  state.coldSnapPeakTemp = GEN_COLD_SNAP_PEAKS[targetGen];
  state.coldSnapProgress = 0;
  state.coldSnapSurvived = false;
  state.canAdvanceGeneration = false;
  state.tiles = cloneTiles(snap.tiles);
  state.citizens = cloneCitizens(snap.citizens);
  state.wood = snap.wood;
  state.clay = snap.clay;
  state.kilnLit = snap.kilnLit;
  state.mossUnlockedMutationD = snap.mossUnlockedMutationD;
  state.mossEverPurgedAll = snap.mossEverPurgedAll;
  state.crystalUnlocked = snap.crystalUnlocked;
  state.xiaoheSpoke = snap.xiaoheSpoke;
  state.aPrimeAccepted = snap.aPrimeAccepted;
  state.aPrimeDemolished = snap.aPrimeDemolished;
  state.aPrimeStakePlaced = false;
  state.orderScore = snap.orderScore;
  state.cleanlinessScore = snap.cleanlinessScore;
  state.mutationFlashSec = 0;
  pushLog(state, `时光回溯至第 ${targetGen} 代 · 你可以亲手重修这座城。`, 'wonder');
  recomputeSettlementFields(state);
  return true;
}

export function buildSettlementEpiphany(state: SettlementState): SettlementEpiphany {
  const descendantName = `${state.surname}${GEN_GIVEN_NAMES[5]}`;
  const skyPct = Math.round(state.citySkyRatio * 100);
  const stats = [
    { label: '核心区天空开放率', value: `${skyPct}%` },
    { label: '亲手砌筑厚壁陶拱', value: `${state.vaultCount} 格` },
    { label: '发光叶膜穹顶', value: `${state.leafDomeCount} 座` },
    {
      label: '青苔与石灰结局',
      value: state.mossUnlockedMutationD
        ? '爆发突变 D'
        : state.mossEverPurgedAll
          ? '生石灰刷净'
          : '残存未爆发',
    },
    {
      label: 'A′ 商团施工桩',
      value: state.aPrimeAccepted ? '已建成高塔' : state.aPrimeDemolished ? '已亲手拔除' : '僵持未决',
    },
  ];

  if (state.scenarioId !== 'bowl_sky') {
    const scLabel =
      state.scenarioId === 'custom'
        ? `抽掉「${state.customThing}」`
        : SETTLEMENT_SCENARIOS.find((s) => s.id === state.scenarioId)?.title ?? '自由反证';
    stats.push(
      { label: '反证模式', value: scLabel },
      { label: '赊账摊 / 晶柱 / 气动管', value: `${state.marketStallCount} / ${state.crystalPillarCount} / ${state.pneumaticPipeCount}` },
    );
  }

  if (state.mossUnlockedMutationD && !state.aPrimeAccepted) {
    const skyLine =
      skyPct >= 65
        ? `抬头就能看见 ${skyPct}% 的整片晴夜银河`
        : skyPct >= 35
          ? `抬头望见，核心区还留着 ${skyPct}% 的透光天际`
          : `虽只留了 ${skyPct}% 的星光隙口，叶膜却透出柔和冷绿微光`;
    return {
      verdict: 'breakthrough',
      verdictTitle: '破壁之城 · 头顶是一整片会呼吸的银河',
      verdictSubtitle: '你没有在第二代把那几格看似脏污的青苔全部刷净',
      controllingIdea: BOWL_SKY_CONTROLLING_IDEA,
      descendantName,
      descendantWords: `${state.playerName}，我是你 120 年后的后人${descendantName}。今天城里有 ${state.leafDomeCount} 座发光叶膜穹顶，小禾的孙女${skyLine}。左边 0 号地球把所有「多余的东西」都刷得干干净净，所以他们只剩下了玻璃高塔与隔离墙。`,
      stats,
    };
  }

  if (!state.mossUnlockedMutationD && !state.aPrimeAccepted && state.citySkyRatio >= 0.65) {
    return {
      verdict: 'austere_defiance',
      verdictTitle: '清冷天窗 · 错失神迹却仍守住了天空',
      verdictSubtitle: '没有发光叶膜捷径，你仍靠天窗连廊与拆桩守住了尊严',
      controllingIdea: BOWL_SKY_CONTROLLING_IDEA,
      descendantName,
      descendantWords: `${state.playerName}，我是${descendantName}。当年你把墙缝刷得太干净，我们没能等来发光叶膜；冬夜确实更冷、更费柴，但头顶仍保留着 ${skyPct}% 的开阔天空。若回到第二代留住一格湿苔，这里本该完全不同。`,
      stats,
    };
  }

  // Dynamic honest wording based on actual skyPct — NEVER say "只剩 95%" when skyPct >= 65%!
  const convergedSkyClause =
    skyPct >= 65
      ? `核心区头顶虽然仍留着 ${skyPct}% 敞亮，但你砌下的高墙与规矩早已把这座城锁进了熟悉的老轨道`
      : skyPct >= 35
        ? `核心区天空已被你亲手收窄到 ${skyPct}%`
        : `核心区天空只剩 ${skyPct}%，真成了碗口大的一线`;
  const convergedEnding =
    skyPct >= 65
      ? '抬头依然看得见天，却再也没人提拆掉这些规矩。'
      : '现在没人再问外面有多大了。';

  return {
    verdict: 'converged',
    verdictTitle: skyPct >= 65 ? '隐形闭环 · 墙不在头顶，而在规矩里' : '宿命闭环 · 你亲手把天砌成了碗口大',
    verdictSubtitle: '每一步都情有可原，连起来却把后代锁进了既定轨道',
    controllingIdea: BOWL_SKY_CONTROLLING_IDEA,
    descendantName,
    descendantWords: `${state.playerName}，我是${descendantName}。你亲手砌下的 ${state.vaultCount} 格厚壁陶拱早已变成老城砖，${convergedSkyClause}。城门上刻着你当年的话：「${state.playerMotto}」——${convergedEnding}`,
    stats,
  };
}
