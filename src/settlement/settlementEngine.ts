import { BOWL_SKY_CONTROLLING_IDEA } from '../engine/bowlSkyStoryEngine';

export const GRID_SIZE = 14;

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
  | 'a_prime_stake';

export type BuildToolId =
  | 'inspect'
  | 'clay_vault'
  | 'kiln'
  | 'sky_corridor'
  | 'segregation_wall'
  | 'lime_brush'
  | 'bio_leaf_dome'
  | 'a_prime_tower'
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
    shortDesc: '透天光提士气 · 寒夜漏风耗柴',
    woodCost: 5,
    clayCost: 3,
    minGen: 1,
    accentHex: '#E2E8F0',
  },
  {
    id: 'segregation_wall',
    hotkey: '4',
    name: '隔离高墙',
    shortDesc: '内侧挡风省柴 · 外侧寒风积怨',
    woodCost: 0,
    clayCost: 4,
    minGen: 1,
    accentHex: '#64748B',
  },
  {
    id: 'lime_brush',
    hotkey: '5',
    name: '生石灰刷',
    shortDesc: '刷净墙缝湿苔 · 立刻整洁 +秩序',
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
    id: 'demolish',
    hotkey: 'X',
    name: '拆除 / 拆桩',
    shortDesc: '拆除建筑或拔除商团施工桩',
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
  /** Glowing mutation phase 0..1 */
  glow: number;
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

export interface SettlementSnapshot {
  gen: 2 | 3;
  tiles: SettlementTile[][];
  citizens: CitizenAgent[];
  wood: number;
  clay: number;
  mossUnlockedMutationD: boolean;
  mossEverPurgedAll: boolean;
  xiaoheSpoke: boolean;
  aPrimeAccepted: boolean;
  aPrimeDemolished: boolean;
  orderScore: number;
  cleanlinessScore: number;
}

export interface SettlementState {
  generation: SettlementGeneration;
  yearsElapsed: number;
  playerName: string;
  playerRole: string;
  playerMotto: string;
  surname: string;
  wood: number;
  clay: number;
  ambientTemp: number;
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
  aliveCount: number;
  lastBuildFeedback: { x: number; y: number; text: string; untilSec: number } | null;
  snapshots: Partial<Record<2 | 3, SettlementSnapshot>>;
  mossSpawnTimer: number;
  resourceTickTimer: number;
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
  if (state.eventsLog.length > 24) {
    state.eventsLog.shift();
  }
}

export function getSettlementLeaderName(state: SettlementState): string {
  if (state.generation === 1) return state.playerName;
  return `${state.surname}${GEN_GIVEN_NAMES[state.generation]}`;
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
      return tile.ancient ? '老红陶火窑 · 持续供暖' : '红陶火窑 · 持续供暖';
    case 'clay_vault':
      return tile.ancient
        ? '老城厚壁陶拱 · 锁温无窗'
        : '厚壁陶拱 · 锁温 +14°C / 遮天光';
    case 'sky_corridor':
      return '天窗连廊 · 透光 +士气 / 微漏风';
    case 'segregation_wall':
      return '隔离高墙 · 挡风 / 遮挡外侧';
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
        temperature: -18,
        skyOpen: 1,
        richness: 1,
        variant: rand(),
        glow: 0,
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
    isChild: opts?.isChild,
    isEnvoy: opts?.isEnvoy,
  };
}

export function createInitialSettlementState(input?: {
  playerName?: string;
  playerRole?: string;
  playerMotto?: string;
  seed?: number;
}): SettlementState {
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
      .slice(0, 12) || '掌灶人';
  const playerMotto =
    String(input?.playerMotto || '')
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .slice(0, 28) || '先活过今晚再说';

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

  // Starting hearth kiln in the center + 2 starter clay vaults + 1 humble damp moss in drainage crack
  tiles[6][6].kind = 'kiln';
  tiles[6][7].kind = 'clay_vault';
  tiles[7][6].kind = 'clay_vault';
  tiles[7][7].kind = 'moss_patch';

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

  citizens[0].bubbleText = '暴雪来了，快往火窑边砌陶拱！';
  citizens[0].bubbleUntilSec = 6.5;

  const state: SettlementState = {
    generation: 1,
    yearsElapsed: 0,
    playerName,
    playerRole,
    playerMotto,
    surname,
    wood: 42,
    clay: 46,
    ambientTemp: -18,
    genElapsedSec: 0,
    totalElapsedSec: 0,
    genMinDurationSec: 12,
    paused: false,
    speed: 1,
    tiles,
    citizens,
    particles: [],
    eventsLog: [],
    mossEverSpawned: true,
    mossUnlockedMutationD: false,
    mossEverPurgedAll: false,
    aPrimeStakePlaced: false,
    aPrimeAccepted: false,
    aPrimeDemolished: false,
    xiaoheSpoke: false,
    orderScore: 52,
    cleanlinessScore: 58,
    citySkyRatio: 0.9,
    xiaoheSkyRatio: 0.9,
    vaultCount: 2,
    ancientVaultCount: 0,
    leafDomeCount: 0,
    mossCount: 1,
    limeCount: 0,
    wallCount: 0,
    corridorCount: 0,
    towerCount: 0,
    kilnCount: 1,
    aliveCount: citizens.length,
    lastBuildFeedback: null,
    snapshots: {},
    mossSpawnTimer: 6.5,
    resourceTickTimer: 0,
    rngState: input?.seed ?? 4821,
    mutationFlashSec: 0,
    closingStatement: '',
  };

  pushLog(state, `第 1 代 · ${playerName}（${playerRole}）点燃第一座窑火，口头禅：「${playerMotto}」`, 'info');
  recomputeSettlementFields(state);
  return state;
}

export function createEarth0ShowcaseState(): SettlementState {
  const s = createInitialSettlementState({
    playerName: '0号地球',
    playerRole: '工业标准线',
    playerMotto: '效率与洁净优先',
    seed: 9001,
  });
  s.generation = 5;
  s.yearsElapsed = 120;
  s.ambientTemp = -8;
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

  const heatSources: Array<{ x: number; y: number; power: number; radius: number }> = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const t = state.tiles[y][x];
      if (t.kind === 'kiln') {
        kilnCount += 1;
        heatSources.push({ x, y, power: 36, radius: 4.4 });
      } else if (t.kind === 'clay_vault') {
        vaultCount += 1;
        if (t.ancient) ancientVaultCount += 1;
        heatSources.push({ x, y, power: 14, radius: 1.8 });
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
      }
    }
  }

  let livingSkySum = 0;
  let livingCount = 0;

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const t = state.tiles[y][x];
      let temp = state.ambientTemp;
      for (const src of heatSources) {
        const d = Math.hypot(x - src.x, y - src.y);
        if (d <= src.radius) {
          temp += src.power * (1 - d / (src.radius + 0.6));
        }
      }
      if (t.kind === 'sky_corridor') {
        temp -= 3.5; // open sky drafts slightly in winter
      }
      t.temperature = Math.round(clamp(temp, -35, 38));

      // Sky openness: vaults & walls & towers block the sky above you; leaf domes & corridors & snow keep sky open
      if (t.kind === 'clay_vault' || t.kind === 'segregation_wall' || t.kind === 'a_prime_tower') {
        t.skyOpen = 0;
      } else {
        t.skyOpen = 1;
      }

      // Compute city core living-area sky ratio (3..10)
      if (x >= 3 && x <= 10 && y >= 3 && y <= 10) {
        livingSkySum += t.skyOpen;
        livingCount += 1;
      }

      if (t.kind === 'moss_patch' && state.mossUnlockedMutationD) {
        t.glow = 1;
      } else if (t.kind === 'bio_leaf_dome') {
        t.glow = 1;
      } else {
        t.glow = 0;
      }
    }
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
  state.citySkyRatio = livingCount > 0 ? livingSkySum / livingCount : 1;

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
          sSum += state.tiles[ny][nx].skyOpen;
          sCnt += 1;
        }
      }
    }
    state.xiaoheSkyRatio = sCnt > 0 ? sSum / sCnt : state.citySkyRatio;
  } else {
    state.xiaoheSkyRatio = state.citySkyRatio;
  }

  state.aliveCount = state.citizens.length;
}

export function isToolAvailable(state: SettlementState, toolId: BuildToolId): boolean {
  const spec = BUILD_TOOLS.find((b) => b.id === toolId);
  if (!spec) return false;
  if (state.generation < spec.minGen) return false;
  if (spec.requiresMutationD && !state.mossUnlockedMutationD) return false;
  if (spec.requiresGen4Stake && !state.aPrimeStakePlaced) return false;
  return true;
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
        envoy.bubbleText = '你们迟早会为放弃十倍效率后悔的！';
        envoy.bubbleUntilSec = state.totalElapsedSec + 6;
        envoy.bubbleTone = 'warn';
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
    if (tile.kind === 'kiln' && state.kilnCount <= 1) {
      return { ok: false, reason: '至少保留一座火窑' };
    }
    tile.kind = 'snow';
    tile.ancient = false;
    state.wood += 1;
    state.clay += 2;
    state.lastBuildFeedback = { x, y, text: '已拆除 +2陶 +1柴', untilSec: state.totalElapsedSec + 1.8 };
    recomputeSettlementFields(state);
    return { ok: true, changedKind: 'snow' };
  }

  if (toolId === 'lime_brush') {
    if (tile.kind !== 'moss_patch') {
      return { ok: false, reason: '只可刷洗墙缝湿苔' };
    }
    if (state.clay < spec.clayCost) {
      return { ok: false, reason: '陶土不足' };
    }
    state.clay -= spec.clayCost;
    tile.kind = 'lime_washed';
    tile.glow = 0;
    state.orderScore = clamp(state.orderScore + 6, 0, 100);
    state.cleanlinessScore = clamp(state.cleanlinessScore + 9, 0, 100);
    state.lastBuildFeedback = { x, y, text: '石灰净洗 +整洁 +秩序', untilSec: state.totalElapsedSec + 2.2 };
    recomputeSettlementFields(state);
    if (state.mossCount === 0 && !state.mossUnlockedMutationD) {
      state.mossEverPurgedAll = true;
      pushLog(state, '整座聚落的青苔已被生石灰彻底烧净，墙面洁白无菌。', 'info');
    }
    return { ok: true, changedKind: 'lime_washed' };
  }

  // Standard build tools
  if (tile.kind !== 'snow' && tile.kind !== 'lime_washed' && tile.kind !== 'moss_patch' && tile.kind !== 'a_prime_stake') {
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
  tile.kind = toolId;
  tile.builtGen = state.generation;
  tile.ancient = false;

  if (toolId === 'clay_vault') {
    state.orderScore = clamp(state.orderScore + 2, 0, 100);
    state.lastBuildFeedback = { x, y, text: '砌成厚壁陶拱 · 保温 +14°C', untilSec: state.totalElapsedSec + 1.8 };
  } else if (toolId === 'kiln') {
    state.lastBuildFeedback = { x, y, text: '点燃红陶火窑', untilSec: state.totalElapsedSec + 1.8 };
    pushLog(state, `新点一座红陶火窑（消耗 6陶 4柴）。`, 'info');
  } else if (toolId === 'sky_corridor') {
    state.lastBuildFeedback = { x, y, text: '架设天窗连廊 · 透光 +士气', untilSec: state.totalElapsedSec + 1.8 };
  } else if (toolId === 'segregation_wall') {
    state.orderScore = clamp(state.orderScore + 4, 0, 100);
    state.lastBuildFeedback = { x, y, text: '筑起隔离高墙', untilSec: state.totalElapsedSec + 1.8 };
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
  }

  recomputeSettlementFields(state);
  if (builtOverMoss && state.mossCount === 0 && !state.mossUnlockedMutationD) {
    state.mossEverPurgedAll = true;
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
      kind: toolId === 'bio_leaf_dome' ? 'spore' : 'dust',
      color: toolId === 'bio_leaf_dome' ? '#34D399' : '#FDE68A',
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
      c.bubbleText = '爹，快看！墙缝里的绿苔自己在发光！';
      c.bubbleUntilSec = state.totalElapsedSec + 8;
      c.bubbleTone = 'wonder';
    } else if (c.id === 'c_potter') {
      c.bubbleText = '当年差点一铲子埋掉的东西，居然亮起来了……';
      c.bubbleUntilSec = state.totalElapsedSec + 7.5;
      c.bubbleTone = 'wonder';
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

export function stepSettlementTick(state: SettlementState, rawDtSec: number): void {
  if (state.paused) return;
  const dt = Math.min(0.1, Math.max(0, rawDtSec)) * state.speed;
  if (dt <= 0) return;

  state.genElapsedSec += dt;
  state.totalElapsedSec += dt;
  if (state.mutationFlashSec > 0) {
    state.mutationFlashSec = Math.max(0, state.mutationFlashSec - dt);
  }

  // Ambient temperature shifts per generation
  const targetAmbient =
    state.generation === 1 ? -18 : state.generation === 2 ? -15 : state.generation === 3 ? -12 : state.generation === 4 ? -10 : -8;
  state.ambientTemp += (targetAmbient - state.ambientTemp) * Math.min(1, dt * 0.2);

  // Subtle moss creeping in Gen 1 & Gen 2 near warm kilns/vaults
  state.mossSpawnTimer -= dt;
  if (state.mossSpawnTimer <= 0) {
    state.mossSpawnTimer = state.generation === 2 ? 7.5 : 11;
    if (state.generation <= 2 && !state.mossEverPurgedAll) {
      trySpawnMoss(state);
    }
  }

  // Periodic kiln fuel burn + passive economy
  state.resourceTickTimer += dt;
  if (state.resourceTickTimer >= 3.2) {
    state.resourceTickTimer = 0;
    const burn = Math.max(0.5, state.kilnCount * 0.9 + state.corridorCount * 0.35 - state.leafDomeCount * 0.35);
    state.wood = Math.max(0, Math.round((state.wood - burn) * 10) / 10);
    if (state.towerCount > 0) {
      state.wood = Math.min(200, state.wood + state.towerCount * 2.5);
      state.clay = Math.min(200, state.clay + state.towerCount * 2.5);
    }
    recomputeSettlementFields(state);
  }

  // Gen 3 dramatic beats: Xiaohe asks about the bowl-sized sky + Chekhov moss trigger
  if (state.generation === 3 && !state.xiaoheSpoke && (state.genElapsedSec >= 2.8 || state.xiaoheSkyRatio < 0.65)) {
    state.xiaoheSpoke = true;
    const xiaohe = state.citizens.find((c) => c.id === 'c_xiaohe');
    if (xiaohe) {
      xiaohe.bubbleText = '爹，外面的天，本来就只有碗口大吗？';
      xiaohe.bubbleUntilSec = state.totalElapsedSec + 10;
      xiaohe.bubbleTone = 'wonder';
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
  if (state.generation === 3 && state.mossCount > 0 && !state.mossUnlockedMutationD && state.genElapsedSec >= 4.2) {
    triggerMutationD(state);
  }

  // Gen 4 dramatic beat: Envoy quotes motto verbatim
  if (state.generation === 4 && state.aPrimeStakePlaced && state.genElapsedSec >= 1.6 && state.genElapsedSec < 1.9 + dt) {
    const envoy = state.citizens.find((c) => c.isEnvoy);
    if (envoy && !envoy.bubbleText) {
      envoy.bubbleText = `你祖宗自己都说「${state.playerMotto}」，建高塔才够快！`;
      envoy.bubbleUntilSec = state.totalElapsedSec + 11;
      envoy.bubbleTone = 'warn';
    }
  }

  // Step autonomous RimWorld-style citizens
  for (const c of state.citizens) {
    const gx = clamp(Math.round(c.x), 0, GRID_SIZE - 1);
    const gy = clamp(Math.round(c.y), 0, GRID_SIZE - 1);
    const tile = state.tiles[gy][gx];

    // Warmth & mood physics
    const warmthDelta = (tile.temperature - 2) * 0.16;
    c.warmth = clamp(c.warmth + warmthDelta * dt, 5, 100);
    const skyBonus = (tile.skyOpen - 0.5) * 1.4;
    c.mood = clamp(c.mood + ((c.warmth > 40 ? 0.8 : -1.8) + skyBonus) * dt, 8, 100);

    // Expire speech bubbles
    if (c.bubbleText && state.totalElapsedSec > c.bubbleUntilSec) {
      c.bubbleText = null;
    }

    // Choose task when idle or arrived
    const dist = Math.hypot(c.targetX - c.x, c.targetY - c.y);
    if (dist < 0.18) {
      if (c.carry !== 'none') {
        if (c.carry === 'wood') state.wood = Math.min(200, state.wood + 3);
        if (c.carry === 'clay') state.clay = Math.min(200, state.clay + 3);
        c.carry = 'none';
      }

      if (c.isEnvoy) {
        c.targetX = 7.4 + (nextRand(state) - 0.5) * 1.6;
        c.targetY = 5.4 + (nextRand(state) - 0.5) * 1.6;
      } else if (c.warmth < 48) {
        c.task = 'warm_up';
        // Walk to kiln or bio dome or vault
        const warmSpot = findNearestTile(state, c.x, c.y, (t) => t.kind === 'kiln' || t.kind === 'bio_leaf_dome' || t.kind === 'clay_vault');
        if (warmSpot) {
          c.targetX = clamp(warmSpot.x + (nextRand(state) - 0.5) * 0.9, 0.5, GRID_SIZE - 1.5);
          c.targetY = clamp(warmSpot.y + (nextRand(state) - 0.5) * 0.9, 0.5, GRID_SIZE - 1.5);
          c.thought = '手脚冻僵了，往暖窑/陶拱边挤一挤。';
        }
        if (c.warmth < 28 && !c.bubbleText && nextRand(state) < 0.25) {
          c.bubbleText = '太冷了，再不围墙暖和一下撑不住！';
          c.bubbleUntilSec = state.totalElapsedSec + 4.5;
          c.bubbleTone = 'cold';
        }
      } else if (!c.isChild && state.wood < 65 && nextRand(state) < 0.45) {
        c.task = 'chop_wood';
        const f = findNearestTile(state, c.x, c.y, (t) => t.kind === 'forest');
        if (f) {
          c.targetX = f.x + 0.2;
          c.targetY = f.y + 0.2;
          c.carry = 'wood';
          c.thought = '趁雪没封死路，去砍捆柴回来。';
        }
      } else if (!c.isChild && state.clay < 65 && nextRand(state) < 0.45) {
        c.task = 'dig_clay';
        const cp = findNearestTile(state, c.x, c.y, (t) => t.kind === 'clay_pit');
        if (cp) {
          c.targetX = cp.x;
          c.targetY = cp.y;
          c.carry = 'clay';
          c.thought = '去河岸挖点泥坯好砌拱。';
        }
      } else if (state.mossCount > 0 && nextRand(state) < 0.35) {
        c.task = 'inspect_moss';
        const mp = findNearestTile(state, c.x, c.y, (t) => t.kind === 'moss_patch');
        if (mp) {
          c.targetX = mp.x + (nextRand(state) - 0.5) * 0.8;
          c.targetY = mp.y + (nextRand(state) - 0.5) * 0.8;
          c.thought = state.mossUnlockedMutationD
            ? '墙缝里的绿光暖融融的，真奇了！'
            : '这撮湿苔滑腻腻的，不知道该留还是该刷掉。';
        }
      } else {
        c.task = 'idle';
        c.targetX = clamp(4 + nextRand(state) * 6, 1, GRID_SIZE - 2);
        c.targetY = clamp(4 + nextRand(state) * 6, 1, GRID_SIZE - 2);
      }
    } else {
      const speedCells = c.isChild ? 1.1 : 0.82;
      const step = Math.min(dist, speedCells * dt);
      c.x += ((c.targetX - c.x) / dist) * step;
      c.y += ((c.targetY - c.y) / dist) * step;
      c.walkPhase += dt * (c.isChild ? 8.5 : 6.5);
    }
  }

  // Update snow / glowing spore particles
  if (state.particles.length < 48 && nextRand(state) < 0.55) {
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
      state.particles.push({
        x: nextRand(state) * GRID_SIZE,
        y: nextRand(state) * GRID_SIZE,
        z: 3.4 + nextRand(state) * 1.4,
        vx: -0.35 + (nextRand(state) - 0.5) * 0.2,
        vy: 0.18 + (nextRand(state) - 0.5) * 0.2,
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

export function advanceSettlementGeneration(state: SettlementState): SettlementState {
  if (state.generation >= 5) return state;

  const nextGen = (state.generation + 1) as SettlementGeneration;
  // Solidify all player-built structures into ancient masonry so you live inside your ancestors' walls!
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const t = state.tiles[y][x];
      if (t.kind === 'clay_vault' || t.kind === 'segregation_wall' || t.kind === 'kiln' || t.kind === 'sky_corridor') {
        t.ancient = true;
      }
    }
  }

  state.generation = nextGen;
  state.yearsElapsed = (nextGen - 1) * 30;
  state.genElapsedSec = 0;
  state.wood = Math.min(180, state.wood + 24);
  state.clay = Math.min(180, state.clay + 28);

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
    inspector.bubbleText = '生石灰车到巷口了！刷净青苔，整洁又安稳。';
    inspector.bubbleUntilSec = state.totalElapsedSec + 9;
    inspector.bubbleTone = 'warn';
    state.citizens.push(inspector);
    pushLog(state, `30 年后 · 第 2 代「${getSettlementLeaderName(state)}」掌事，前代陶拱已固化成老城砖；解锁「生石灰刷」。`, 'info');
    // Save clean snapshot at the start of Gen 2 for rewind
    state.snapshots[2] = {
      gen: 2,
      tiles: cloneTiles(state.tiles),
      citizens: cloneCitizens(state.citizens),
      wood: state.wood,
      clay: state.clay,
      mossUnlockedMutationD: state.mossUnlockedMutationD,
      mossEverPurgedAll: state.mossEverPurgedAll,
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
      mossUnlockedMutationD: state.mossUnlockedMutationD,
      mossEverPurgedAll: state.mossEverPurgedAll,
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
    envoy.bubbleText = `「${state.playerMotto}」——这可是你们先祖亲口说的！`;
    envoy.bubbleUntilSec = state.totalElapsedSec + 10;
    envoy.bubbleTone = 'warn';
    state.citizens.push(envoy);
    pushLog(state, `90 年后 · A′ 商团闯进广场立下施工桩，搬出了你当年的「${state.playerMotto}」。`, 'warn');
  } else if (nextGen === 5) {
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
  state.tiles = cloneTiles(snap.tiles);
  state.citizens = cloneCitizens(snap.citizens);
  state.wood = snap.wood;
  state.clay = snap.clay;
  state.mossUnlockedMutationD = snap.mossUnlockedMutationD;
  state.mossEverPurgedAll = snap.mossEverPurgedAll;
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
    { label: '青苔与石灰结局', value: state.mossUnlockedMutationD ? '爆发突变 D' : state.mossEverPurgedAll ? '生石灰刷净' : '残存未爆发' },
    { label: 'A′ 商团施工桩', value: state.aPrimeAccepted ? '已建成高塔' : state.aPrimeDemolished ? '已亲手拔除' : '僵持未决' },
  ];

  if (state.mossUnlockedMutationD && !state.aPrimeAccepted) {
    return {
      verdict: 'breakthrough',
      verdictTitle: '破壁之城 · 头顶是一整片会呼吸的银河',
      verdictSubtitle: '你没有在第二代把那几格看似脏污的青苔全部刷净',
      controllingIdea: BOWL_SKY_CONTROLLING_IDEA,
      descendantName,
      descendantWords: `${state.playerName}，我是你 120 年后的后人${descendantName}。今天城里有 ${state.leafDomeCount} 座发光叶膜穹顶，小禾的孙女抬头就能看到 ${skyPct}% 的天空。左边 0 号地球把所有「多余的东西」都刷得干干净净，所以他们只剩下了玻璃高塔与隔离墙。`,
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
      descendantWords: `${state.playerName}，我是${descendantName}。当年你把墙缝刷得太干净，我们没能等来发光叶膜；冬夜确实更冷、更费柴，但至少你拆掉了 A′ 商团的桩子。若回到第二代留住一格湿苔，这里本该完全不同。`,
      stats,
    };
  }

  return {
    verdict: 'converged',
    verdictTitle: '宿命闭环 · 你亲手把天砌成了碗口大',
    verdictSubtitle: '每一步都情有可原，连起来却把后代锁进了窄墙',
    controllingIdea: BOWL_SKY_CONTROLLING_IDEA,
    descendantName,
    descendantWords: `${state.playerName}，我是${descendantName}。你亲手砌下的 ${state.vaultCount} 格厚壁陶拱早已变成老城砖，核心区天空只剩 ${skyPct}%。城门上刻着你当年的话：「${state.playerMotto}」——现在没人再问外面有多大了。`,
    stats,
  };
}
