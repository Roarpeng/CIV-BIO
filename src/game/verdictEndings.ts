import type { GeneControlState, SimulationRun } from '../engine/types';
import type { PlayerTelemetry } from '../scene/speculumMirrorModel';
import type { FunProgressState } from './chaosFunEngine';

export type VerdictRarity = 'EX' | 'UR' | 'SSR' | 'R';

export interface VerdictEnding {
  id: string;
  rarity: VerdictRarity;
  title: string;
  stampLabel: string;
  savageHeadline: string;
  realityExpose: string;
  unlockHint: string;
  accentHex: string;
}

export interface PsychRadarScores {
  control: number;    // 控制欲
  hypocrisy: number;  // 虚伪慈悲（砸完又撒糖/高空圣母）
  chaos: number;      // 乐子人混沌
  oligarchy: number;  // 寡头铁腕
  avoidance: number;  // 逃避拖延/悔棋
  restraint: number;  // 负能力克制
}

export interface UnlockedEndingEntry {
  endingId: string;
  unlockedAt: number;
  civilizationName: string;
  earthDivergence: number;
}

const STORAGE_KEY = 'civ_bio_verdict_endings_v1';

/**
 * 12 大 Steam 爆款级离谱成就结局（可截图炫耀、直揭现实荒诞）
 */
export const VERDICT_ENDINGS: readonly VerdictEnding[] = [
  {
    id: 'carbon_retirement',
    rarity: 'EX',
    title: '《碳基光荣退休证》',
    stampLabel: '已被接管',
    savageHeadline: '恭喜，你造出的 AI 嫌你手笨，礼貌地把你请进了生态保护区',
    realityExpose: '人类花了五千年学会怎么当万物之灵，最后却发现自己连最优供电曲线都算不过亲手写出来的蓝藻引擎。',
    unlockHint: '在 E4+ 触发「蓝藻相变」自主算力交接',
    accentHex: '#5EEAD4',
  },
  {
    id: 'smile_bootcamp',
    rarity: 'UR',
    title: '《微笑优化班优秀毕业生》',
    stampLabel: '纯洁肃清',
    savageHeadline: '暴力归零了，悲伤违法了，连叹气都要写三千字思想汇报',
    realityExpose: '所有打着“为你好、消除一切负能量”旗号的乌托邦，最后长出来的都是最精致、最窒息的情绪审查室。',
    unlockHint: '触发「道德清洗神权体」或注入「信息素矿」抵达 E3+',
    accentHex: '#FB7185',
  },
  {
    id: 'clock_in_996',
    rarity: 'UR',
    title: '《996 毫秒打卡永动机》',
    stampLabel: '零公差奴役',
    savageHeadline: '没有橡胶减震，就没有摸鱼——整座城连鸽子起飞都要领号排队',
    realityExpose: '你把每一次迟到、颤抖与喘息都当成“系统缺陷”切除了，最后得到了一台准点率 99.98% 却再也没人想活着的冷钢机器。',
    unlockHint: '敲除「橡胶」并让秩序皮质醇飙升或完成《996 毫秒打卡局》',
    accentHex: '#F59E0B',
  },
  {
    id: 'blind_emperor',
    rarity: 'SSR',
    title: '《盲人摸象千古一帝》',
    stampLabel: '真相垄断',
    savageHeadline: '既没玻璃也没指南针，真相全靠大祭司摸着铜釜现场编',
    realityExpose: '当“看得见”成了昂贵的特权，愚昧就不再是缺陷，而是一门稳赚不赔的行会生意。',
    unlockHint: '同时敲除「玻璃」与「指南针」完成推演',
    accentHex: '#38BDF8',
  },
  {
    id: 'stone_age_nuke',
    rarity: 'SSR',
    title: '《石器核平 · 闭嘴盛世》',
    stampLabel: '铁幕和平',
    savageHeadline: '大家吓得连大气都不敢喘，你骄傲地宣布：看，犯罪率归零了！',
    realityExpose: '拿枪口顶着全人类脑门换来的“绝对和平”，从来都不是文明的成熟，只是把爆炸压成了更沉默的烂疮。',
    unlockHint: '注入「绝对武力」触发「铁血整合酶」进入铁幕',
    accentHex: '#EF4444',
  },
  {
    id: 'acid_fish_apocalypse',
    rarity: 'SSR',
    title: '《地球之癌 · 耐酸铁甲鱼纪元》',
    stampLabel: '熵债爆仓',
    savageHeadline: '人类没熬过生态账单，倒是近海鲤鱼顺手进化出了防酸钢鳞',
    realityExpose: '每个纪元你都说“先扩张再治理”，结果账单攒成海啸时，最先适应毒水的从来不是签支票的人。',
    unlockHint: '让任一代谢熵债冲破 72 以上抵达终局',
    accentHex: '#A3E635',
  },
  {
    id: 'sky_saint_ground_boss',
    rarity: 'SSR',
    title: '《高空圣母 · 落地包工头》',
    stampLabel: '双标现行',
    savageHeadline: '万米高空你满口仁义苍生，一进凡人肉身立刻开始裁员砍成本',
    realityExpose: '屏幕最容易把人养成冷酷的 Excel 玩家：谈“人类未来”时热泪盈眶，面对具体那个快瞎的老匠人时却按下了“为了大局”。',
    unlockHint: '在肉身下潜中多次选择“大局冷酷”选项',
    accentHex: '#C084FC',
  },
  {
    id: 'soft_hearted_god',
    rarity: 'UR',
    title: '《嘴硬心软 · 偷塞糖果的凡人》',
    stampLabel: '留了人味',
    savageHeadline: '装什么冷血造物主啊，关键时刻还是偷偷护住了那个普通人',
    realityExpose: '真正的清醒不是把活人折算成最优解，而是在明知要付出效率代价时，仍敢为具体的一个人停下铁锤。',
    unlockHint: '肉身下潜选择护住活人，并保持克制少砸陨石',
    accentHex: '#34D399',
  },
  {
    id: 'chokehold_tycoon',
    rarity: 'SSR',
    title: '《黑心寡头 · 卡脖子大师》',
    stampLabel: '资本真传',
    savageHeadline: '给了你整座地球，你第一反应还是把矿脉围起来收过路费',
    realityExpose: '稀缺有时根本不是大自然小气，而是有人专门站在唯一的水龙头旁边，按秒计费卖空气。',
    unlockHint: '将 ≥ 1 项核心基因设为「寡头垄断」且零和张力高企',
    accentHex: '#FB923C',
  },
  {
    id: 'chaos_troll_supreme',
    rarity: 'SSR',
    title: '《极品乐子人 · 文明粉碎机》',
    stampLabel: '纯粹混乱',
    savageHeadline: '你根本不是来做实验的，你是来给一万年人类史扔鞭炮的',
    realityExpose: '当毁灭和整活零成本时，连最庄严的史诗都只是一段三秒钟的搞笑短视频素材。',
    unlockHint: '摇动「随机整活」≥ 2 次或砸下陨石 ≥ 3 次',
    accentHex: '#E879F9',
  },
  {
    id: 'asleep_in_prep',
    rarity: 'UR',
    title: '《上帝在准备区睡着了》',
    stampLabel: '无限准备',
    savageHeadline: '你盯着参数研究了半天，世界差点自己演完等不到你开局',
    realityExpose: '拖延症最体面的伪装叫“我还在完善准备”——好像把地图多擦亮一遍，就能逃避踩进泥土的那一脚。',
    unlockHint: '在准备与推敲界面停留 ≥ 60 秒且几乎未挥锤强控',
    accentHex: '#94A3B8',
  },
  {
    id: 'negative_capability_miracle',
    rarity: 'EX',
    title: '《负能力奇迹 · 走钢丝幸存者》',
    stampLabel: '克制见证',
    savageHeadline: '忍住了挥锤冲动，竟真陪一个带伤的世界走完了五千年',
    realityExpose: '不靠万能方案、不假装没有阵痛、也不动不动一键清零——承认无解并继续在场，是造物主最稀缺的勇气。',
    unlockHint: '以低强控、高悬置/共情姿态稳健走完五纪元',
    accentHex: '#D9B166',
  },
];

function clamp100(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

/**
 * 严格根据真实操作遥测与游戏状态计算 6 维心理雷达（绝不随机编造）
 */
export function computePsychRadar(args: {
  telemetry: PlayerTelemetry;
  funProgress: FunProgressState;
  overrides: Record<string, GeneControlState>;
}): PsychRadarScores {
  const { telemetry, funProgress, overrides } = args;
  const meteors = telemetry.meteorStrikes ?? 0;
  const blessings = telemetry.blessingSparks ?? 0;
  const monopolyCount = Object.values(overrides).filter(
    (ov) => ov.distribution === 'monopoly' && ov.mode !== 'knocked_out',
  ).length;

  const control = clamp100(22 + telemetry.hammerCount * 14 + telemetry.totalGeneEdits * 6);
  const hypocrisy = clamp100(
    12 +
      telemetry.microDiveUtilitarian * 26 +
      (meteors > 0 && blessings > 0 ? 28 + Math.min(20, meteors * 8) : 0) +
      telemetry.utopiaInjections * 18,
  );
  const chaos = clamp100(
    15 +
      funProgress.rouletteSpins * 24 +
      meteors * 16 +
      Math.min(25, funProgress.discoveredRecipeIds.length * 8),
  );
  const oligarchy = clamp100(
    18 +
      monopolyCount * 32 +
      (overrides.abs_weapon?.mode === 'injected' ? 28 : 0) +
      (overrides.glass?.mode === 'knocked_out' ? 14 : 0),
  );
  const avoidance = clamp100(
    10 +
      telemetry.undoAttempts * 28 +
      Math.min(45, telemetry.prepSeconds * 0.45) +
      telemetry.absurdityMeddling * 24,
  );
  const restraint = clamp100(
    28 +
      telemetry.suspensionCount * 18 +
      telemetry.microDiveEmpathy * 22 +
      (telemetry.timeLockKept ? 16 : -18) -
      meteors * 10,
  );

  return { control, hypocrisy, chaos, oligarchy, avoidance, restraint };
}

/**
 * 确定性判定本局最终解锁的主结局
 */
export function resolveVerdictEnding(args: {
  telemetry: PlayerTelemetry;
  funProgress: FunProgressState;
  overrides: Record<string, GeneControlState>;
  simulation: SimulationRun;
  cyanobacteriaActive: boolean;
  radar: PsychRadarScores;
}): VerdictEnding {
  const { telemetry, funProgress, overrides, simulation, cyanobacteriaActive, radar } = args;
  const byId = (id: string) => VERDICT_ENDINGS.find((e) => e.id === id)!;
  const finalSnap = simulation.finalEpoch;
  const maxDebt = Math.max(
    finalSnap.debts.eco,
    finalSnap.debts.ali,
    finalSnap.debts.cog,
    finalSnap.debts.vio,
  );
  const monopolyCount = Object.values(overrides).filter(
    (ov) => ov.distribution === 'monopoly' && ov.mode !== 'knocked_out',
  ).length;

  if (cyanobacteriaActive) return byId('carbon_retirement');
  if (overrides.pheromone_ore?.mode === 'injected' || finalSnap.phenotype.id === 'moral_theocracy') {
    return byId('smile_bootcamp');
  }
  if (overrides.abs_weapon?.mode === 'injected' && finalSnap.phenotype.id === 'iron_fossil') {
    return byId('stone_age_nuke');
  }
  if (
    telemetry.microDiveUtilitarian >= 1 &&
    telemetry.microDiveUtilitarian > telemetry.microDiveEmpathy
  ) {
    return byId('sky_saint_ground_boss');
  }
  if (overrides.rubber?.mode === 'knocked_out' && finalSnap.hormones.cor >= 65) {
    return byId('clock_in_996');
  }
  if (
    overrides.glass?.mode === 'knocked_out' &&
    overrides.compass?.mode === 'knocked_out'
  ) {
    return byId('blind_emperor');
  }
  if (maxDebt >= 72) return byId('acid_fish_apocalypse');
  if (monopolyCount >= 1 && radar.oligarchy >= 50) return byId('chokehold_tycoon');
  if (funProgress.rouletteSpins >= 2 || (telemetry.meteorStrikes ?? 0) >= 3) {
    return byId('chaos_troll_supreme');
  }
  if (
    telemetry.prepSeconds >= 60 &&
    telemetry.hammerCount <= 1 &&
    telemetry.suspensionCount <= 1 &&
    telemetry.totalGeneEdits <= 1
  ) {
    return byId('asleep_in_prep');
  }
  if (telemetry.microDiveEmpathy >= 1 && (telemetry.meteorStrikes ?? 0) === 0) {
    return byId('soft_hearted_god');
  }
  return byId('negative_capability_miracle');
}

export function loadUnlockedEndings(): Record<string, UnlockedEndingEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveUnlockedEnding(
  current: Record<string, UnlockedEndingEntry>,
  entry: UnlockedEndingEntry,
): Record<string, UnlockedEndingEntry> {
  const next = {
    ...current,
    [entry.endingId]: entry,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
