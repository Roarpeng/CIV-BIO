import type { EpochNumber, GeneControlState } from '../engine/types';
import { PRESET_EXPERIMENTS } from '../engine/geneCatalog';

export interface TrialScenario {
  id: string;
  title: string;
  curseTag: string;
  difficulty: 1 | 2 | 3;
  tagline: string;
  targetEndingHint: string;
  accentHex: string;
  stochasticEnabled: boolean;
  timeLockEnabled: boolean;
  overrides: Record<string, GeneControlState>;
}

export interface TrialRunState {
  active: boolean;
  scenarioId: string;
  currentEpoch: EpochNumber;
  dispatchesDoneThisEpoch: number;
  diveDoneEpochs: EpochNumber[];
  completed: boolean;
  startedAtMs: number;
}

const BASE = PRESET_EXPERIMENTS[0].overrides;

/**
 * 6 大 Steam 爆款级【镜像审判局】开局诅咒剧本
 */
export const TRIAL_SCENARIOS: readonly TrialScenario[] = [
  {
    id: 'trial_996',
    title: '《996 毫秒打卡局》',
    curseTag: '无橡胶 + 煤油寡头',
    difficulty: 2,
    tagline: '全城失去缓冲与退路，连打个哈欠都算工伤事故——看你怎么在刚性齿轮里当老板。',
    targetEndingHint: '高概率解锁《996 毫秒打卡永动机》',
    accentHex: '#F59E0B',
    stochasticEnabled: false,
    timeLockEnabled: true,
    overrides: {
      ...BASE,
      rubber: { mode: 'knocked_out' },
      fossil: { mode: 'default', distribution: 'monopoly' },
    },
  },
  {
    id: 'trial_blind',
    title: '《盲人摸象局》',
    curseTag: '无玻璃 + 无指南针',
    difficulty: 2,
    tagline: '外海浓雾锁死、全城半瞎。在看不见真相的黑暗里，你还能保持理智吗？',
    targetEndingHint: '高概率解锁《盲人摸象千古一帝》',
    accentHex: '#38BDF8',
    stochasticEnabled: true,
    timeLockEnabled: true,
    overrides: {
      ...BASE,
      glass: { mode: 'knocked_out' },
      compass: { mode: 'knocked_out' },
    },
  },
  {
    id: 'trial_smile',
    title: '《微笑优化班》',
    curseTag: '强制共情信息素',
    difficulty: 3,
    tagline: '全城被强制要求微笑与愧疚。亲眼见证“绝对善意”怎么黑化成最窒息的道德清洗。',
    targetEndingHint: '高概率解锁《微笑优化班优秀毕业生》',
    accentHex: '#FB7185',
    stochasticEnabled: false,
    timeLockEnabled: true,
    overrides: {
      ...BASE,
      pheromone_ore: { mode: 'injected', epoch: 2 },
    },
  },
  {
    id: 'trial_absurd',
    title: '《疯王整活大赛》',
    curseTag: '混沌白噪音全开',
    difficulty: 3,
    tagline: '领袖牙痛烧历板、野鹅撞翻印泥——在完全没道理的世界里试试看你有多强迫症。',
    targetEndingHint: '高概率解锁《极品乐子人》',
    accentHex: '#E879F9',
    stochasticEnabled: true,
    timeLockEnabled: false,
    overrides: {
      ...BASE,
      gunpowder: { mode: 'knocked_out' },
    },
  },
  {
    id: 'trial_cyano',
    title: '《蓝藻退休倒计时》',
    curseTag: 'E4 自主接管预警',
    difficulty: 2,
    tagline: '你亲手培育的 AI 将在第四纪元礼貌收走你的方向盘——前三纪元你想留什么遗产？',
    targetEndingHint: '必得 EX 稀有《碳基光荣退休证》',
    accentHex: '#5EEAD4',
    stochasticEnabled: false,
    timeLockEnabled: true,
    overrides: {
      ...BASE,
      cyanobacteria_core: { mode: 'injected', epoch: 4 },
    },
  },
  {
    id: 'trial_pure',
    title: '《0 号地球真我审判》',
    curseTag: '纯净现实 + 时间锁',
    difficulty: 1,
    tagline: '没有任何诅咒外挂，只有最真实的地球和不可撤回的时间——专照你自己。',
    targetEndingHint: '考验是否能拿下 EX《负能力奇迹》',
    accentHex: '#D9B166',
    stochasticEnabled: false,
    timeLockEnabled: true,
    overrides: { ...BASE },
  },
];

export function getTrialScenario(id: string): TrialScenario {
  return TRIAL_SCENARIOS.find((s) => s.id === id) ?? TRIAL_SCENARIOS[0];
}

export function createTrialRunState(scenarioId: string, nowMs = Date.now()): TrialRunState {
  return {
    active: true,
    scenarioId,
    currentEpoch: 1,
    dispatchesDoneThisEpoch: 0,
    diveDoneEpochs: [],
    completed: false,
    startedAtMs: nowMs,
  };
}

export function canAdvanceTrialEpoch(state: TrialRunState): boolean {
  return state.active && !state.completed && state.dispatchesDoneThisEpoch >= 1;
}

export function markTrialDispatchResolved(state: TrialRunState): TrialRunState {
  return {
    ...state,
    dispatchesDoneThisEpoch: state.dispatchesDoneThisEpoch + 1,
  };
}

export function advanceTrialEpoch(state: TrialRunState): {
  nextState: TrialRunState;
  shouldTriggerMicroDive: boolean;
  shouldOpenVerdict: boolean;
} {
  if (!canAdvanceTrialEpoch(state)) {
    return {
      nextState: state,
      shouldTriggerMicroDive: false,
      shouldOpenVerdict: false,
    };
  }
  if (state.currentEpoch >= 5) {
    return {
      nextState: { ...state, completed: true },
      shouldTriggerMicroDive: false,
      shouldOpenVerdict: true,
    };
  }
  const nextEpoch = (state.currentEpoch + 1) as EpochNumber;
  const shouldDive =
    (nextEpoch === 2 || nextEpoch === 4) && !state.diveDoneEpochs.includes(nextEpoch);
  return {
    nextState: {
      ...state,
      currentEpoch: nextEpoch,
      dispatchesDoneThisEpoch: 0,
      diveDoneEpochs: shouldDive ? [...state.diveDoneEpochs, nextEpoch] : state.diveDoneEpochs,
    },
    shouldTriggerMicroDive: shouldDive,
    shouldOpenVerdict: false,
  };
}
