import type {
  EpochNumber,
  GeneControlState,
  GeneNode,
  SimulationRun,
} from '../engine/types';
import type { ArchStyleId } from '../scene/archStyleResolver';
import type { LivingWorldPulse } from '../scene/livingWorldLoop';

export interface SecretRecipe {
  id: string;
  title: string;
  subtitle: string;
  flavorHeadline: string;
  hint: string;
  rewardScore: number;
  requiredKnockouts: string[];
  requiredInjections: string[];
  minTotalEdits?: number;
  accentHex: string;
}

export interface RouletteSpinResult {
  id: string;
  reelA: string; // Knocked-out cornerstone or baseline twist
  reelB: string; // Second mutation / singularity / chaos modifier
  reelC: string; // Target epoch label
  targetEpoch: EpochNumber;
  overrides: Record<string, GeneControlState>;
  headline: string;
  subline: string;
  matchedRecipeId: string | null;
}

export interface DispatchChoice {
  id: 'left' | 'right';
  label: string;
  tag: string;
  stance: 'radical' | 'clever';
  previewEffect: string;
  consequenceLine: string;
  scoreDelta: number;
  harmonyDelta: number;
  tensionDelta: number;
  godHandEffect: 'meteor' | 'bless' | 'whisper';
  overridePatch?: Record<string, GeneControlState>;
}

export interface CivilizationDispatch {
  id: string;
  senderRole: string;
  senderName: string;
  urgencyTag: string;
  title: string;
  body: string;
  accentHex: string;
  choices: [DispatchChoice, DispatchChoice];
}

export interface CosmicBounty {
  id: string;
  title: string;
  description: string;
  rewardScore: number;
  completed: boolean;
  progressLabel: string;
}

export interface CreatorRankInfo {
  level: number;
  title: string;
  nextThreshold: number | null;
  progressPct: number;
}

export interface FunProgressState {
  score: number;
  combo: number;
  bestCombo: number;
  discoveredRecipeIds: string[];
  claimedBountyIds: string[];
  dispatchesResolved: number;
  rouletteSpins: number;
  usedMirrorSplit: boolean;
}

export const INITIAL_FUN_PROGRESS: FunProgressState = {
  score: 0,
  combo: 0,
  bestCombo: 0,
  discoveredRecipeIds: [],
  claimedBountyIds: [],
  dispatchesResolved: 0,
  rouletteSpins: 0,
  usedMirrorSplit: false,
};

/**
 * 12 Discoverable "Doodle God x Civilization" Forbidden Multi-Gene Recipes.
 * Every recipe produces genuine physical divergence in the first-principles engine.
 */
export const SECRET_RECIPES: readonly SecretRecipe[] = [
  {
    id: 'blind_atlantis',
    title: '盲海回声亚特兰蒂斯',
    subtitle: '无玻璃 × 无指南针',
    flavorHeadline: '【禁忌解锁】既无透镜也无罗盘，人类干脆靠水下声呐建起回声运河帝国！',
    hint: '同时敲除「玻璃」与「指南针」',
    rewardScore: 350,
    requiredKnockouts: ['glass', 'compass'],
    requiredInjections: [],
    accentHex: '#38BDF8',
  },
  {
    id: 'clockwork_iron_knights',
    title: '零公差发条铁骑帝国',
    subtitle: '无橡胶 × 无火药',
    flavorHeadline: '【禁忌解锁】没火药也没轮胎，全城骑士骑着正交冷钢发条战车巡逻！',
    hint: '同时敲除「橡胶」与「火药」',
    rewardScore: 350,
    requiredKnockouts: ['rubber', 'gunpowder'],
    requiredInjections: [],
    accentHex: '#F59E0B',
  },
  {
    id: 'steppe_qi_monks',
    title: '荒原吐纳炼气宗',
    subtitle: '无医药 × 无农耕',
    flavorHeadline: '【禁忌解锁】既不种田也不吃抗生素，游牧穹帐里人人修成了铁肺吐纳大师！',
    hint: '同时敲除「医药」与「农耕」',
    rewardScore: 350,
    requiredKnockouts: ['antibiotics', 'agriculture'],
    requiredInjections: [],
    accentHex: '#34D399',
  },
  {
    id: 'zero_resistance_heaven',
    title: '零阻力天罚神国',
    subtitle: '室温超导 ✦ × 绝对武力 ✦',
    flavorHeadline: '【禁忌解锁】免费无限能源遇上低门槛终极武器——天堂与铁幕在云端合体！',
    hint: '同时注入「室温超导」与「绝对武力」',
    rewardScore: 420,
    requiredKnockouts: [],
    requiredInjections: ['superconductor', 'abs_weapon'],
    accentHex: '#F472B6',
  },
  {
    id: 'ceramic_wind_eden',
    title: '白陶风帆永动伊甸',
    subtitle: '无钢铁 × 无煤油',
    flavorHeadline: '【禁忌解锁】没有一吨钢铁和石油，文明用烧结白陶与风帆织出空中花园！',
    hint: '同时敲除「钢铁」与「煤油」',
    rewardScore: 350,
    requiredKnockouts: ['steel', 'fossil'],
    requiredInjections: [],
    accentHex: '#A7F3D0',
  },
  {
    id: 'megalith_oral_oracle',
    title: '巨石声纹口述神庙',
    subtitle: '无文字 × 无纸印',
    flavorHeadline: '【禁忌解锁】全人类都是史诗吟游诗人：历史刻在巨石共振频率里代代传唱！',
    hint: '同时敲除「文字」与「纸印」',
    rewardScore: 350,
    requiredKnockouts: ['writing', 'paper'],
    requiredInjections: [],
    accentHex: '#FBBF24',
  },
  {
    id: 'abyssal_local_academy',
    title: '深海孤岛书院秘境',
    subtitle: '无航天 × 无互联网',
    flavorHeadline: '【禁忌解锁】不上太空也不联网，学者们潜入海底圆穹写起了纸质万卷书！',
    hint: '同时敲除「航天」与「互联网」',
    rewardScore: 350,
    requiredKnockouts: ['spaceflight', 'internet'],
    requiredInjections: [],
    accentHex: '#60A5FA',
  },
  {
    id: 'lacquer_shadow_guild',
    title: '生漆暗室盲盒密宗',
    subtitle: '无陶器 × 无玻璃',
    flavorHeadline: '【禁忌解锁】没有瓶瓶罐罐与玻璃窗，整个文明在漆器香雾与铜钟回声里办公！',
    hint: '同时敲除「陶器」与「玻璃」',
    rewardScore: 350,
    requiredKnockouts: ['ceramic', 'glass'],
    requiredInjections: [],
    accentHex: '#FB923C',
  },
  {
    id: 'geothermal_slow_utopia',
    title: '地热潮汐慢城乌托邦',
    subtitle: '无核能 × 无煤油',
    flavorHeadline: '【禁忌解锁】告别核裂变与化石燃料，全国上下按潮汐表上班、按日落打烊！',
    hint: '同时敲除「核能」与「煤油」',
    rewardScore: 350,
    requiredKnockouts: ['nuclear', 'fossil'],
    requiredInjections: [],
    accentHex: '#2DD4BF',
  },
  {
    id: 'terraced_canal_maze',
    title: '悬崖梯田水运迷城',
    subtitle: '无轮轴 × 无指南针',
    flavorHeadline: '【禁忌解锁】陆地无车、外海无航，人类把整座孤岛修成了垂直阶梯运河城堡！',
    hint: '同时敲除「轮轴」与「指南针」',
    rewardScore: 350,
    requiredKnockouts: ['wheel', 'compass'],
    requiredInjections: [],
    accentHex: '#C084FC',
  },
  {
    id: 'blind_steel_hive',
    title: '盲轨冷钢蚁巢矩阵',
    subtitle: '无玻璃 × 无橡胶',
    flavorHeadline: '【禁忌解锁】黑青铜暗室叠满正交冷钢轨，全城靠节拍器呼吸与通行！',
    hint: '同时敲除「玻璃」与「橡胶」',
    rewardScore: 380,
    requiredKnockouts: ['glass', 'rubber'],
    requiredInjections: [],
    accentHex: '#EF4444',
  },
  {
    id: 'stonepunk_chaos_singularity',
    title: '石器朋克混沌奇点',
    subtitle: '同时改写 ≥ 5 项基石基因',
    flavorHeadline: '【禁忌解锁】你一口气拆掉了半部人类史，平行地球正式进入不可预测狂想域！',
    hint: '同时敲除或注入至少 5 项基因',
    rewardScore: 500,
    requiredKnockouts: [],
    requiredInjections: [],
    minTotalEdits: 5,
    accentHex: '#E879F9',
  },
];

const RANK_LADDER: Array<{ level: number; title: string; minScore: number }> = [
  { level: 1, title: '实习观测员', minScore: 0 },
  { level: 2, title: '历史捣蛋鬼', minScore: 300 },
  { level: 3, title: '因果炼金师', minScore: 800 },
  { level: 4, title: '平行宇宙大导演', minScore: 1600 },
  { level: 5, title: '混沌造物主', minScore: 2800 },
];

export function resolveCreatorRank(score: number): CreatorRankInfo {
  const safeScore = Math.max(0, Math.round(score));
  let current = RANK_LADDER[0];
  let next: { minScore: number } | null = null;
  for (let i = 0; i < RANK_LADDER.length; i++) {
    if (safeScore >= RANK_LADDER[i].minScore) {
      current = RANK_LADDER[i];
      next = RANK_LADDER[i + 1] ?? null;
    }
  }
  if (!next) {
    return {
      level: current.level,
      title: current.title,
      nextThreshold: null,
      progressPct: 100,
    };
  }
  const span = Math.max(1, next.minScore - current.minScore);
  const progressPct = Math.min(100, Math.round(((safeScore - current.minScore) / span) * 100));
  return {
    level: current.level,
    title: current.title,
    nextThreshold: next.minScore,
    progressPct,
  };
}

export function countActiveGeneEdits(overrides: Record<string, GeneControlState>): number {
  let count = 0;
  for (const [id, ov] of Object.entries(overrides)) {
    if (ov.mode === 'injected') {
      count += 1;
    } else if (ov.mode === 'knocked_out' && id !== 'superconductor' && id !== 'abs_weapon') {
      count += 1;
    }
  }
  return count;
}

/**
 * Deterministically evaluates which of the 12 Secret Recipes match the current overrides.
 */
export function evaluateMatchedRecipes(
  overrides: Record<string, GeneControlState>,
): SecretRecipe[] {
  const totalEdits = countActiveGeneEdits(overrides);
  return SECRET_RECIPES.filter((recipe) => {
    if (recipe.minTotalEdits && totalEdits < recipe.minTotalEdits) {
      return false;
    }
    for (const koId of recipe.requiredKnockouts) {
      if (overrides[koId]?.mode !== 'knocked_out') return false;
    }
    for (const injId of recipe.requiredInjections) {
      if (overrides[injId]?.mode !== 'injected') return false;
    }
    return true;
  });
}

/**
 * Generates a thrilling, non-repeating 3-reel Chaos Roulette roll ("历史整活机").
 */
export function rollChaosRoulette(args: {
  baseOverrides: Record<string, GeneControlState>;
  allGenes: GeneNode[];
  spinIndex: number;
  lastRollId: string | null;
}): RouletteSpinResult {
  const { baseOverrides, allGenes, spinIndex, lastRollId } = args;
  const geneNameMap = new Map(allGenes.map((g) => [g.id, g.shortName]));
  const nameOf = (id: string) => geneNameMap.get(id) ?? id;

  // Pool of curated wild scenarios (including direct secret recipes + unexpected chaos rolls)
  const curatedScenarios: Array<{
    id: string;
    knockouts: string[];
    injections: Array<{ id: string; epoch: EpochNumber }>;
    epoch: EpochNumber;
    headline: string;
    subline: string;
  }> = [
    {
      id: 'roll_blind_atlantis',
      knockouts: ['glass', 'compass'],
      injections: [],
      epoch: 5,
      headline: '盲海回声大运河纪元开启！',
      subline: '人类既没有望远镜也没有指南针，干脆在内陆运河里用青铜回声定位。',
    },
    {
      id: 'roll_clockwork_knights',
      knockouts: ['rubber', 'gunpowder'],
      injections: [],
      epoch: 5,
      headline: '发条重甲骑士接管正交钢轨！',
      subline: '没火药也没橡胶减震，欧洲城堡和冷钢齿轮合体成了永动机械要塞。',
    },
    {
      id: 'roll_zero_resistance_heaven',
      knockouts: [],
      injections: [
        { id: 'superconductor', epoch: 2 },
        { id: 'abs_weapon', epoch: 1 },
      ],
      epoch: 5,
      headline: '双奇点对撞：免费能源遇上终极武力！',
      subline: '一边是零阻力云端乌托邦，一边是铁幕威慑——历史彻底疯了。',
    },
    {
      id: 'roll_steppe_qi',
      knockouts: ['antibiotics', 'agriculture'],
      injections: [],
      epoch: 5,
      headline: '不种田也不吃药：草原炼气宗崛起！',
      subline: '农田消失化为游牧穹帐，城邦靠吐纳与古法内观硬扛瘟疫千年。',
    },
    {
      id: 'roll_ceramic_eden',
      knockouts: ['steel', 'fossil'],
      injections: [],
      epoch: 5,
      headline: '无铁无油！烧结白陶与风帆接管现代！',
      subline: '地下赤铁与煤油带被抽空，建筑全员变成纯白轻骨陶塔与张拉帆幕。',
    },
    {
      id: 'roll_megalith_oracle',
      knockouts: ['writing', 'paper'],
      injections: [],
      epoch: 5,
      headline: '没有课本与合同！全人类靠巨石唱歌记史！',
      subline: '文字与纸印同时蒸发，议会法案全靠声纹共鸣碑现场合唱通过。',
    },
    {
      id: 'roll_abyssal_academy',
      knockouts: ['spaceflight', 'internet'],
      injections: [],
      epoch: 5,
      headline: '不上天也不上网：深海纸本书院纪元！',
      subline: '卫星与光纤消失，学者在近海耐压圆穹里靠信使船交换手稿。',
    },
    {
      id: 'roll_supercond_noglass',
      knockouts: ['glass'],
      injections: [{ id: 'superconductor', epoch: 2 }],
      epoch: 4,
      headline: '盲眼超导神权！在漆黑中零阻力悬浮！',
      subline: '没有一扇玻璃窗的世界提前点亮室温超导，悬浮青铜圣坛震彻云霄。',
    },
    {
      id: 'roll_terraced_canal',
      knockouts: ['wheel', 'compass'],
      injections: [],
      epoch: 5,
      headline: '车轮与罗盘双双失踪：悬崖水城神迹！',
      subline: '整座孤岛彻底抛弃公路，市民每天坐驳船沿着三层石砌山城通勤。',
    },
    {
      id: 'roll_stonepunk_chaos',
      knockouts: ['glass', 'rubber', 'steel', 'fossil', 'internet'],
      injections: [],
      epoch: 5,
      headline: '五连敲除！石器朋克混沌奇点降临！',
      subline: '半部现代工业史原地蒸发，文明被迫长出地球史书从未见过的异形躯体。',
    },
  ];

  // Deterministic pseudo-random index that avoids immediate repeats
  let pickIdx = Math.abs(spinIndex * 7 + 3) % curatedScenarios.length;
  if (curatedScenarios[pickIdx].id === lastRollId) {
    pickIdx = (pickIdx + 1) % curatedScenarios.length;
  }
  const chosen = curatedScenarios[pickIdx];

  const overrides: Record<string, GeneControlState> = { ...baseOverrides };
  for (const ko of chosen.knockouts) {
    overrides[ko] = { mode: 'knocked_out' };
  }
  for (const inj of chosen.injections) {
    overrides[inj.id] = { mode: 'injected', epoch: inj.epoch };
  }

  const matched = evaluateMatchedRecipes(overrides);
  const reelA =
    chosen.knockouts.length > 0
      ? `抽走「${nameOf(chosen.knockouts[0])}」`
      : `空投「${nameOf(chosen.injections[0]?.id ?? 'superconductor')}」`;
  const reelB =
    chosen.knockouts.length > 1
      ? `再抽「${nameOf(chosen.knockouts[1])}」${chosen.knockouts.length > 2 ? `等${chosen.knockouts.length - 1}项` : ''}`
      : chosen.injections.length > 1
        ? `叠加「${nameOf(chosen.injections[1].id)}」`
        : chosen.injections.length === 1 && chosen.knockouts.length > 0
          ? `空投「${nameOf(chosen.injections[0].id)}」`
          : '顺其自然演化';

  return {
    id: chosen.id,
    reelA,
    reelB,
    reelC: `跃迁至 E${chosen.epoch}`,
    targetEpoch: chosen.epoch,
    overrides,
    headline: chosen.headline,
    subline: chosen.subline,
    matchedRecipeId: matched[0]?.id ?? null,
  };
}

/**
 * Generates a witty, high-agency Reigns-style 2-choice Civilization Dispatch tailored to live state.
 */
export function buildCivilizationDispatch(args: {
  overrides: Record<string, GeneControlState>;
  simulation: SimulationRun;
  epoch: EpochNumber;
  archStyleId: ArchStyleId;
  dispatchIndex: number;
}): CivilizationDispatch {
  const { overrides, simulation, epoch, archStyleId, dispatchIndex } = args;
  const snap = simulation.epochs[epoch - 1] ?? simulation.finalEpoch;

  const pool: CivilizationDispatch[] = [];

  if (overrides.rubber?.mode === 'knocked_out') {
    pool.push({
      id: `disp-rubber-${dispatchIndex}`,
      senderRole: '正交铁道总调度长',
      senderName: '铁齿·卡尔',
      urgencyTag: '全城震动急件',
      title: '早餐碗集体震碎危机',
      body: '“陛下！因为世上没有橡胶减震垫，早高峰冷钢列车经过时震碎了三万只瓷碗。市民要求放慢车速，但军工派坚持要提速 20%！”',
      accentHex: '#F59E0B',
      choices: [
        {
          id: 'left',
          label: '全城改发铸铁饭碗，列车继续提速！',
          tag: '硬核铁腕',
          stance: 'radical',
          previewEffect: '+120 积分 · 震荡特效 · 张力↑',
          consequenceLine: '全城敲起铁碗齐声欢呼（主要是因为瓷器全碎了），正交钢轨再破时速纪录！',
          scoreDelta: 120,
          harmonyDelta: -6,
          tensionDelta: 12,
          godHandEffect: 'meteor',
        },
        {
          id: 'right',
          label: '把铁轨改成毛毡+弹簧共鸣乐器',
          tag: '奇谋整活',
          stance: 'clever',
          previewEffect: '+150 积分 · 灵感微光 · 共鸣↑',
          consequenceLine: '列车进站时奏响了交响乐，震动竟然成了全城最火的起床闹钟！',
          scoreDelta: 150,
          harmonyDelta: 14,
          tensionDelta: -10,
          godHandEffect: 'bless',
        },
      ],
    });
  }

  if (overrides.glass?.mode === 'knocked_out') {
    pool.push({
      id: `disp-glass-${dispatchIndex}`,
      senderRole: '盲巷声学行会大宗师',
      senderName: '听弦长老',
      urgencyTag: '暗室密奏',
      title: '年轻人偷偷磨制“发光树脂片”',
      body: '“禀告造物主！工坊学徒用树胶做出了一块半透明薄片，声称能看见‘眼睛看不见的小虫子’。传统听诊派斥之为妖术！”',
      accentHex: '#38BDF8',
      choices: [
        {
          id: 'left',
          label: '封存树脂片，全城升级青铜巨型听诊穹顶',
          tag: '纯粹声学',
          stance: 'radical',
          previewEffect: '+130 积分 · 心声声呐 · 声律强化',
          consequenceLine: '全城三万工匠同时竖起耳朵，光靠回声就听出了十里外茶壶烧开的时刻！',
          scoreDelta: 130,
          harmonyDelta: 6,
          tensionDelta: 8,
          godHandEffect: 'whisper',
        },
        {
          id: 'right',
          label: '赐福金缮透光术，让暗室第一次见光！',
          tag: '金缮破壁',
          stance: 'clever',
          previewEffect: '+160 积分 · 灵感微光 · 共鸣大增',
          consequenceLine: '第一束金光穿过树脂窗射入青铜殿，老长老摘下耳罩看呆了整整半小时！',
          scoreDelta: 160,
          harmonyDelta: 16,
          tensionDelta: -8,
          godHandEffect: 'bless',
        },
      ],
    });
  }

  if (overrides.superconductor?.mode === 'injected') {
    pool.push({
      id: `disp-supercond-${dispatchIndex}`,
      senderRole: '免费能源委员会主席',
      senderName: '云端·伊莎',
      urgencyTag: '丰裕焦虑急报',
      title: '全国 80% 市民因太闲开始辩论宇宙意义',
      body: '“室温超导让发电彻底免费后，大家再也不用搬砖了。结果广场上分成两派，为‘面包该横着切还是竖着切’吵了整整三个月！”',
      accentHex: '#F472B6',
      choices: [
        {
          id: 'left',
          label: '颁布《纯洁切面包法》，统一标准！',
          tag: '道德清洗',
          stance: 'radical',
          previewEffect: '+140 积分 · 秩序拉满 · 张力↑',
          consequenceLine: '白玉祭坛立起标准切面量尺，横切派连夜转入地下烘焙社！',
          scoreDelta: 140,
          harmonyDelta: -8,
          tensionDelta: 14,
          godHandEffect: 'meteor',
        },
        {
          id: 'right',
          label: '举办“全岛无厘头发明大赛”消耗精力',
          tag: '混沌泄压',
          stance: 'clever',
          previewEffect: '+170 积分 · 灵感微光 · 共鸣↑',
          consequenceLine: '冠军发明了一台“会自动给面包讲睡前故事的磁浮烤炉”，全城笑到休战！',
          scoreDelta: 170,
          harmonyDelta: 15,
          tensionDelta: -12,
          godHandEffect: 'bless',
        },
      ],
    });
  }

  if (overrides.compass?.mode === 'knocked_out') {
    pool.push({
      id: `disp-compass-${dispatchIndex}`,
      senderRole: '大运河观星官',
      senderName: '墨衡',
      urgencyTag: '迷雾海域急件',
      title: '船长声称靠追海鸥找到了新大陆',
      body: '“外海浓雾终年不散，没有指南针的船队全挤在内陆运河堵船了！偏偏有个疯船长说把海鸥绑在船头就能出远海。”',
      accentHex: '#2DD4BF',
      choices: [
        {
          id: 'left',
          label: '严禁出外海，继续把运河挖宽十倍！',
          tag: '内陆运河',
          stance: 'radical',
          previewEffect: '+125 积分 · 心声声呐 · 运河繁荣',
          consequenceLine: '孤岛变成了水上威尼斯迷宫，连外卖小哥都考取了双桨竞速执照！',
          scoreDelta: 125,
          harmonyDelta: 9,
          tensionDelta: 4,
          godHandEffect: 'whisper',
        },
        {
          id: 'right',
          label: '批准“海鸥导航计划”并加装观星浑天仪',
          tag: '星象冒险',
          stance: 'clever',
          previewEffect: '+165 积分 · 灵感微光 · 奇观涌现',
          consequenceLine: '海鸥没找到新大陆，却精准带船队找到了全海最肥美的金枪鱼群！',
          scoreDelta: 165,
          harmonyDelta: 14,
          tensionDelta: -6,
          godHandEffect: 'bless',
        },
      ],
    });
  }

  // Always include high-variety dynamic dispatches based on live hormones, entropy, or baseline twists
  pool.push(
    {
      id: `disp-tax-gravity-${dispatchIndex}`,
      senderRole: '孤岛地质勘探队',
      senderName: '岩层老周',
      urgencyTag: `E${epoch} 地脉急电`,
      title: '浮空孤岛底部矿脉发出神秘低鸣',
      body: `“报告！我们在岛底地质剖面发现了高能量矿脉波动。现在${snap.debts.eco > 55 ? '生态熵债偏高，强行开采可能引发地壳震颤' : '地层稳固，但学院派想留着当奇观展览'}，请问如何处置？”`,
      accentHex: '#D9B166',
      choices: [
        {
          id: 'left',
          label: '全功率钻探！挖出奇点能源再说！',
          tag: '疯狂掘进',
          stance: 'radical',
          previewEffect: '+150 积分 · 地质震荡 · 张力↑',
          consequenceLine: '整座浮空岛向上蹿了三米，全城猫狗同时学会了低重力后空翻！',
          scoreDelta: 150,
          harmonyDelta: -5,
          tensionDelta: 12,
          godHandEffect: 'meteor',
        },
        {
          id: 'right',
          label: '改建成地下透明地层音乐厅',
          tag: '生态共生',
          stance: 'clever',
          previewEffect: '+140 积分 · 灵感微光 · 共鸣↑',
          consequenceLine: '矿脉低鸣成了天然低音炮，全岛门票卖到明年秋天！',
          scoreDelta: 140,
          harmonyDelta: 13,
          tensionDelta: -9,
          godHandEffect: 'bless',
        },
      ],
    },
    {
      id: `disp-prank-gene-${dispatchIndex}`,
      senderRole: '平行史研究院院长',
      senderName: '镜面博士',
      urgencyTag: '禁忌实验请示',
      title: '要不要偷偷拿走「火药」看看会发生什么？',
      body: '“我们的推演显示，如果历史从未发明火药，骑士城堡和发条钟楼会一路进化到现代！要现在试试这个疯狂假设吗？”',
      accentHex: '#C084FC',
      choices: [
        {
          id: 'left',
          label: '立刻抽走「火药」，看发条城堡接管世界！',
          tag: '改写历史',
          stance: 'radical',
          previewEffect: '+200 积分 · 敲除火药 · 建筑剧变',
          consequenceLine: '硝烟瞬间从人类史抹除，黄铜齿轮与哥特尖顶在孤岛拔地而起！',
          scoreDelta: 200,
          harmonyDelta: 8,
          tensionDelta: 6,
          godHandEffect: 'whisper',
          overridePatch: { gunpowder: { mode: 'knocked_out' } },
        },
        {
          id: 'right',
          label: '先保留火药，给全城放一场非暴力烟花节',
          tag: '和平整活',
          stance: 'clever',
          previewEffect: '+135 积分 · 灵感赐福 · 共鸣↑',
          consequenceLine: '火药被改造成了三百米高的金色烟花瀑布，市民幸福度直线飙升！',
          scoreDelta: 135,
          harmonyDelta: 14,
          tensionDelta: -10,
          godHandEffect: 'bless',
        },
      ],
    },
    {
      id: `disp-hormone-${dispatchIndex}`,
      senderRole: '城邦内分泌观察员',
      senderName: '白鸦书记',
      urgencyTag: `风格 · ${archStyleId.slice(0, 10)}`,
      title:
        snap.hormones.cor >= 65
          ? '市民抗议排班表精确到了毫秒'
          : '街区咖啡馆突发“集体摸鱼潮”',
      body:
        snap.hormones.cor >= 65
          ? `“当前秩序皮质醇高达 ${snap.hormones.cor.toFixed(1)}，连广场鸽子起飞都要领号排队了！是否要给全城放半天假？”`
          : `“当前多巴胺 ${snap.hormones.dop.toFixed(1)}，半数工程师正聚在广场用积木搭空中花园，工期延误了三天！”`,
      accentHex: '#5EEAD4',
      choices: [
        {
          id: 'left',
          label: '降下一发微型陨石警告，立刻复工！',
          tag: '神威督工',
          stance: 'radical',
          previewEffect: '+130 积分 · 陨石震荡 · 张力↑',
          consequenceLine: '广场砸出个迷你陨石坑，结果市民围着坑开起了“陨石咖啡快闪店”！',
          scoreDelta: 130,
          harmonyDelta: -7,
          tensionDelta: 13,
          godHandEffect: 'meteor',
        },
        {
          id: 'right',
          label: '顺水推舟宣布今天是“法定白日梦日”',
          tag: '灵感放养',
          stance: 'clever',
          previewEffect: '+155 积分 · 全城声呐 · 共鸣↑',
          consequenceLine: '三位摸鱼学徒在午睡时灵感爆发，顺手把孤岛能源效率提高了 12%！',
          scoreDelta: 155,
          harmonyDelta: 15,
          tensionDelta: -11,
          godHandEffect: 'whisper',
        },
      ],
    },
  );

  return pool[Math.abs(dispatchIndex) % pool.length];
}

/**
 * Evaluates 6 playable Cosmic Bounties against live engine + player progress state.
 */
export function evaluateCosmicBounties(args: {
  simulation: SimulationRun;
  earthDivergence: number;
  progress: FunProgressState;
  livingPulse: LivingWorldPulse;
  customGenesCount: number;
}): CosmicBounty[] {
  const { simulation, earthDivergence, progress, livingPulse, customGenesCount } = args;
  const hasEnzymeFlip = simulation.epochs.some((ep) => ep.enzymeEvents.length > 0);
  const divRounded = Math.round(earthDivergence);

  return [
    {
      id: 'bounty_bend_earth',
      title: '把 0 号地球掰弯 40%',
      description: '通过敲除或注入基因，让当前世界偏离 0 号现实地球 ≥ 40%',
      rewardScore: 250,
      completed: divRounded >= 40,
      progressLabel: `${Math.min(40, divRounded)} / 40%`,
    },
    {
      id: 'bounty_first_recipe',
      title: '解锁 1 项禁忌演化配方',
      description: '组合特定基因敲除/注入（或摇动「随机整活」）发现隐藏文明配方',
      rewardScore: 300,
      completed: progress.discoveredRecipeIds.length >= 1,
      progressLabel: `${Math.min(1, progress.discoveredRecipeIds.length)} / 1`,
    },
    {
      id: 'bounty_dispatch_3',
      title: '批阅 3 份文明急件',
      description: '点击「文明急件」回应城邦居民的奇葩请示 3 次',
      rewardScore: 260,
      completed: progress.dispatchesResolved >= 3,
      progressLabel: `${Math.min(3, progress.dispatchesResolved)} / 3`,
    },
    {
      id: 'bounty_enzyme_flip',
      title: '诱发一次历史变构酶反转',
      description: '注入奇点（如室温超导或绝对武力）触发非线性极性反转',
      rewardScore: 320,
      completed: hasEnzymeFlip,
      progressLabel: hasEnzymeFlip ? '已触发' : '待触发',
    },
    {
      id: 'bounty_god_combo',
      title: '恩威并施：神之手双连击',
      description: '在孤岛上至少施展 1 次陨石/震荡与 1 次灵感赐福',
      rewardScore: 240,
      completed: livingPulse.strikesCount >= 1 && livingPulse.blessingsCount >= 1,
      progressLabel: `震荡 ${Math.min(1, livingPulse.strikesCount)}/1 · 赐福 ${Math.min(1, livingPulse.blessingsCount)}/1`,
    },
    {
      id: 'bounty_mirror_split',
      title: '切开两个平行世界',
      description: '拖动中央黄铜镜像光幕或自定义 1 种新物质对比 0 号地球',
      rewardScore: 220,
      completed: progress.usedMirrorSplit || customGenesCount >= 1,
      progressLabel: progress.usedMirrorSplit || customGenesCount >= 1 ? '已达成' : '待体验',
    },
  ];
}

/**
 * Generates snappy, humorous, world-aware Breaking News Ticker headlines from real physics state.
 */
export function buildLiveNewsTickerHeadlines(args: {
  overrides: Record<string, GeneControlState>;
  simulation: SimulationRun;
  epoch: EpochNumber;
  civilizationName: string;
  earthDivergence: number;
  livingPulse: LivingWorldPulse;
  matchedRecipes: SecretRecipe[];
}): string[] {
  const {
    overrides,
    simulation,
    epoch,
    civilizationName,
    earthDivergence,
    livingPulse,
    matchedRecipes,
  } = args;
  const snap = simulation.epochs[epoch - 1] ?? simulation.finalEpoch;
  const lines: string[] = [];

  for (const r of matchedRecipes) {
    lines.push(r.flavorHeadline);
  }

  if (overrides.rubber?.mode === 'knocked_out') {
    lines.push('【街头快讯】因缺乏橡胶减震，全国咖啡杯已强制升级为防震铸铁款');
  }
  if (overrides.glass?.mode === 'knocked_out') {
    lines.push('【工艺奇闻】无玻璃世界首台“纯听觉显微镜”获奖：评委表示听起来很清晰');
  }
  if (overrides.compass?.mode === 'knocked_out') {
    lines.push('【运河广播】外海大雾持续第 400 年，内陆运河今日新增 12 条水上早高峰车道');
  }
  if (overrides.gunpowder?.mode === 'knocked_out') {
    lines.push('【骑士日报】发条重甲锦标赛圆满闭幕，冠军因上紧发条多转两圈飞越城墙');
  }
  if (overrides.antibiotics?.mode === 'knocked_out') {
    lines.push('【养生热搜】无药城邦早起八段锦出勤率达 99.4%，全城肺活量再创新高');
  }
  if (overrides.superconductor?.mode === 'injected') {
    lines.push('【丰裕头条】室温超导免费供电后，哲学辩论直播收视率首次反超足球赛');
  }
  if (overrides.abs_weapon?.mode === 'injected') {
    lines.push('【铁幕通告】全城和平指数 100%，但广场唱歌超过 60 分贝将触发警戒灯');
  }
  if (livingPulse.strikesCount > 0) {
    lines.push(`【地质速报】刚落下的天外陨石坑已被市民改造成网红温泉（累计震荡 ${livingPulse.strikesCount} 次）`);
  }
  if (livingPulse.blessingsCount > 0) {
    lines.push(`【夜灯喜讯】城邦沐浴灵感微光，今晚已有 ${livingPulse.blessingsCount * 3} 项奇思妙想诞生`);
  }
  if (snap.debts.eco >= 60) {
    lines.push(`【生态警报】生态熵债飙至 ${snap.debts.eco.toFixed(1)}，近海鱼群开始自发进化防酸鳞片`);
  }
  if (snap.hormones.cor >= 70) {
    lines.push(`【秩序速递】皮质醇高达 ${snap.hormones.cor.toFixed(1)}，连广场鸽子散步都自觉排成了直角方阵`);
  }

  lines.push(
    `【镜像观测】当前文明「${civilizationName}」处于 E${epoch} 纪元，已偏离 0 号现实地球 ${Math.round(earthDivergence)}%`,
  );
  lines.push('【造物提示】试试点击右侧「随机整活」摇动历史老虎机，或批阅「文明急件」赚取混沌积分！');

  return lines;
}
