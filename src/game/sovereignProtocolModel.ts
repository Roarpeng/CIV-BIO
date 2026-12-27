import type { EpochNumber, GeneControlState, SimulationRun } from '../engine/types';
import type { MesoPowerProfile } from '../scene/speculumMirrorModel';

export type SovereignMode = 'ai_duel' | 'hotseat_duo';
export type SovereignSeat = 'oligarch' | 'witness';

export interface SovereignProposal {
  id: string;
  seat: SovereignSeat;
  title: string;
  tag: string;
  rationale: string;
  blindspotWarning: string;
  overridePatch: Record<string, GeneControlState>;
  tensionDelta: number;
  harmonyDelta: number;
}

export interface SovereignRoundRecord {
  roundIndex: number; // 0..2
  epoch: EpochNumber; // 2 | 3 | 4
  oligarchProposal: SovereignProposal;
  witnessProposal: SovereignProposal;
  oligarchStance: 'ally' | 'veto';
  witnessStance: 'ally' | 'veto';
  outcomeTag: 'mutual_ally' | 'oligarch_veto' | 'witness_veto' | 'mutual_veto';
  outcomeSummary: string;
  appliedPatch: Record<string, GeneControlState>;
}

export interface SovereignParallaxReport {
  rating: 'sovereign_alliance' | 'fragile_cold_peace' | 'zero_sum_stalemate';
  ratingTitle: string;
  allianceCount: number;
  vetoCount: number;
  oligarchVetoesUsed: number;
  witnessVetoesUsed: number;
  oligarchBlindspot: string;
  witnessBlindspot: string;
  verdict: string;
  dualQuestions: [string, string];
}

export const SOVEREIGN_ROUNDS: readonly EpochNumber[] = [2, 3, 4];

export const OLIGARCH_PROPOSALS_BY_ROUND: readonly SovereignProposal[][] = [
  [
    {
      id: 'ol-r1-mono-fossil',
      seat: 'oligarch',
      title: '单点垄断煤油矿脉，集中算力与产能',
      tag: '资本集权',
      rationale: '把化石能源锁进单一寡头通道，可迅速拉高代谢与重工精度，支撑高密度扩张。',
      blindspotWarning: '你看不见基层异化痛感，只知道效率必须集中。',
      overridePatch: { fossil: { mode: 'default', distribution: 'monopoly' } },
      tensionDelta: 14,
      harmonyDelta: -6,
    },
    {
      id: 'ol-r1-ko-rubber',
      seat: 'oligarch',
      title: '取缔橡胶弹性缓冲，强制正交冷钢轨',
      tag: '零容错工程',
      rationale: '消除冗余弹性损耗，把全岛通勤与生产锁入毫秒级准点齿轨网络。',
      blindspotWarning: '你看不见老人、学徒与残障者在刚性节奏里的崩溃。',
      overridePatch: { rubber: { mode: 'knocked_out' } },
      tensionDelta: 16,
      harmonyDelta: -8,
    },
  ],
  [
    {
      id: 'ol-r2-supercond',
      seat: 'oligarch',
      title: 'E2 强行空投「室温超导」，砸穿能源成本',
      tag: '技术奇点',
      rationale: '零电阻直流网瞬间抹平全部动力缺口，让躯体硬件跃升至超额丰裕区。',
      blindspotWarning: '你看不见“失去稀缺后，80% 普通人失去被需要价值”的免疫真空。',
      overridePatch: { superconductor: { mode: 'injected', epoch: 2 } },
      tensionDelta: 10,
      harmonyDelta: 4,
    },
    {
      id: 'ol-r2-ko-glass',
      seat: 'oligarch',
      title: '收紧玻璃流通，改建黑盒高压青铜釜',
      tag: '黑盒护城河',
      rationale: '用天然水晶和密室工艺筑起技术护城河，避免底层低效试错稀释产能。',
      blindspotWarning: '你看不见没有透明界面时，真相被贵族独占的窒息感。',
      overridePatch: { glass: { mode: 'knocked_out' } },
      tensionDelta: 12,
      harmonyDelta: -7,
    },
  ],
  [
    {
      id: 'ol-r3-abs-weapon',
      seat: 'oligarch',
      title: '部署「低门槛绝对武力」，以铁幕锁定和平',
      tag: '终极威慑',
      rationale: '将暴力成本推至极致，迫使一切内部摩擦在灭绝阴影下立刻归零。',
      blindspotWarning: '你看不见探照灯下沉默发抖的万家灯火。',
      overridePatch: { abs_weapon: { mode: 'injected', epoch: 1 } },
      tensionDelta: 18,
      harmonyDelta: -14,
    },
    {
      id: 'ol-r3-mono-silicon',
      seat: 'oligarch',
      title: '单点垄断高纯硅片，打造中央超级算力',
      tag: '算力寡头',
      rationale: '将芯片与信息载体收归统一中枢，彻底消除重复建设与噪声分歧。',
      blindspotWarning: '你看不见被算法与平台甩出历史舞台的冗余人群。',
      overridePatch: { silicon: { mode: 'default', distribution: 'monopoly' } },
      tensionDelta: 13,
      harmonyDelta: -5,
    },
  ],
];

export const WITNESS_PROPOSALS_BY_ROUND: readonly SovereignProposal[][] = [
  [
    {
      id: 'wi-r1-bio-resin',
      seat: 'witness',
      title: '平权开放「自愈合发酵树脂」，修补底层裂缝',
      tag: '有机共生',
      rationale: '让普通街坊脱离高价石化与矿脉卡脖子，以柔和可再生材料安顿日常生活。',
      blindspotWarning: '你看不见低温软材料在重工业高炉与外部冲击前的硬上限。',
      overridePatch: {
        bio_resin: { mode: 'injected', epoch: 2, distribution: 'uniform' },
      },
      tensionDelta: -10,
      harmonyDelta: 14,
    },
    {
      id: 'wi-r1-uniform-glass',
      seat: 'witness',
      title: '强制均匀平权「玻璃与纸印」，打破知识密室',
      tag: '平权破壁',
      rationale: '让最普通的学徒都能戴上镜片、读懂契约，不再被黑盒行会蒙在鼓里。',
      blindspotWarning: '你看不见低门槛信息扩散后认知噪声与秩序撕裂的代价。',
      overridePatch: {
        glass: { mode: 'default', distribution: 'uniform' },
        paper: { mode: 'default', distribution: 'uniform' },
      },
      tensionDelta: -6,
      harmonyDelta: 10,
    },
  ],
  [
    {
      id: 'wi-r2-ko-gunpowder',
      seat: 'witness',
      title: '全面封存「火药」，终结远程炮火绞肉',
      tag: '厌战封武',
      rationale: '凡人已经受够了硝烟与无意义死伤，宁可退回慢节奏发条城堡也不愿再流血。',
      blindspotWarning: '你看不见失去热兵器爆破后采矿、基建与防御威慑的硬缺口。',
      overridePatch: { gunpowder: { mode: 'knocked_out' } },
      tensionDelta: -8,
      harmonyDelta: 9,
    },
    {
      id: 'wi-r2-pheromone',
      seat: 'witness',
      title: '播撒「情绪共振信息素」，强行放大街头共情',
      tag: '善意强控',
      rationale: '只要大家都能立刻体会他人的羞耻与疼痛，街头霸凌与冷漠就会当场消失。',
      blindspotWarning: '你看不见绝对共情在 E3 极易黑化为令人窒息的道德纯化清洗。',
      overridePatch: { pheromone_ore: { mode: 'injected', epoch: 2 } },
      tensionDelta: 8,
      harmonyDelta: 4,
    },
  ],
  [
    {
      id: 'wi-r3-memory-crystal',
      seat: 'witness',
      title: '刻录「记忆结晶石」，根治三代忘痛的健忘',
      tag: '创伤铭刻',
      rationale: '让每一代新人都亲身感受上一场崩塌的刺痛，再也不会轻率发动战争。',
      blindspotWarning: '你看不见先辈创伤会把整座文明锁死在恐惧的活化石里。',
      overridePatch: { memory_crystal: { mode: 'injected', epoch: 2 } },
      tensionDelta: 4,
      harmonyDelta: 2,
    },
    {
      id: 'wi-r3-biolum',
      seat: 'witness',
      title: '点亮「暗光生物荧光菌」，放弃高燃扩张',
      tag: '慢城蛰伏',
      rationale: '熄灭刺眼的工业烟囱，让街巷在温柔幽蓝的冷光里慢下来、重新听见心跳。',
      blindspotWarning: '你看不见生态慢城在代谢功率与远洋威慑上的巨大落差。',
      overridePatch: {
        bio_luminescence: { mode: 'injected', epoch: 1, distribution: 'uniform' },
        fossil: { mode: 'knocked_out' },
      },
      tensionDelta: -12,
      harmonyDelta: 15,
    },
  ],
];

/**
 * Deterministic, non-sycophantic AI Envoy proposal picker.
 * Never flatters the player; acts strictly from its seat's material bias & live world state.
 */
export function pickAiProposal(args: {
  seat: SovereignSeat;
  roundIndex: number;
  simulation: SimulationRun;
  epoch: EpochNumber;
}): SovereignProposal {
  const { seat, roundIndex, simulation, epoch } = args;
  const snap = simulation.epochs[epoch - 1] ?? simulation.finalEpoch;
  const pool =
    seat === 'oligarch'
      ? OLIGARCH_PROPOSALS_BY_ROUND[roundIndex % OLIGARCH_PROPOSALS_BY_ROUND.length]
      : WITNESS_PROPOSALS_BY_ROUND[roundIndex % WITNESS_PROPOSALS_BY_ROUND.length];

  if (seat === 'oligarch') {
    const maxDebt = Math.max(snap.debts.eco, snap.debts.ali, snap.debts.vio);
    return maxDebt >= 52 ? pool[1] : pool[0];
  }
  return snap.hormones.cor >= 60 || snap.hormones.oxy <= 45 ? pool[0] : pool[1];
}

/**
 * Deterministic, non-sycophantic AI Envoy stance (Ally vs Veto).
 * Uses its remaining vetoes decisively when the player's proposal severely violates its seat's obsession.
 */
export function decideAiStance(args: {
  aiSeat: SovereignSeat;
  aiVetoesLeft: number;
  opponentProposal: SovereignProposal;
  roundIndex: number;
  simulation: SimulationRun;
  epoch: EpochNumber;
}): 'ally' | 'veto' {
  const { aiSeat, aiVetoesLeft, opponentProposal, roundIndex, simulation, epoch } = args;
  if (aiVetoesLeft <= 0) return 'ally';

  const snap = simulation.epochs[epoch - 1] ?? simulation.finalEpoch;
  if (aiSeat === 'witness') {
    // Witness hates monopoly, absolute weapons, or zero-tolerance rigidity when cortisol/tension is high
    const hasMonopoly = Object.values(opponentProposal.overridePatch).some(
      (ov) => ov.distribution === 'monopoly',
    );
    const hasHardShock =
      opponentProposal.overridePatch.abs_weapon?.mode === 'injected' ||
      opponentProposal.overridePatch.rubber?.mode === 'knocked_out';
    if (hasHardShock || (hasMonopoly && (snap.debts.ali >= 35 || roundIndex === 0))) {
      return 'veto';
    }
    return 'ally';
  }

  // Oligarch vetoes disarmament or fossil shutdown when energy/deterrence pressure matters
  const killsPower =
    opponentProposal.overridePatch.gunpowder?.mode === 'knocked_out' ||
    opponentProposal.overridePatch.fossil?.mode === 'knocked_out';
  if (killsPower || (opponentProposal.overridePatch.pheromone_ore?.mode === 'injected' && snap.hormones.cor < 55)) {
    return 'veto';
  }
  return 'ally';
}

export function resolveSovereignRound(args: {
  roundIndex: number;
  epoch: EpochNumber;
  oligarchProposal: SovereignProposal;
  witnessProposal: SovereignProposal;
  oligarchStance: 'ally' | 'veto';
  witnessStance: 'ally' | 'veto';
}): SovereignRoundRecord {
  const {
    roundIndex,
    epoch,
    oligarchProposal,
    witnessProposal,
    oligarchStance,
    witnessStance,
  } = args;

  let outcomeTag: SovereignRoundRecord['outcomeTag'] = 'mutual_ally';
  let outcomeSummary = '';
  let appliedPatch: Record<string, GeneControlState> = {};

  if (oligarchStance === 'ally' && witnessStance === 'ally') {
    outcomeTag = 'mutual_ally';
    appliedPatch = {
      ...oligarchProposal.overridePatch,
      ...witnessProposal.overridePatch,
    };
    outcomeSummary = `双方达成背靠背主权结盟！两份带代价的提案同时写入 E${epoch} 世界线，孤岛开始承接双重张力。`;
  } else if (oligarchStance === 'veto' && witnessStance === 'ally') {
    outcomeTag = 'oligarch_veto';
    appliedPatch = { ...oligarchProposal.overridePatch };
    outcomeSummary = `物质寡头席动用不可撤销否决权，强行封杀了「${witnessProposal.title}」，仅执行寡头方案！`;
  } else if (oligarchStance === 'ally' && witnessStance === 'veto') {
    outcomeTag = 'witness_veto';
    appliedPatch = { ...witnessProposal.overridePatch };
    outcomeSummary = `肉身见证席动用不可撤销否决权，硬生生拦下了「${oligarchProposal.title}」，改由底层方案落地！`;
  } else {
    outcomeTag = 'mutual_veto';
    appliedPatch = {};
    outcomeSummary = `双方同时拍下否决红钮！两项提案同归于尽，E${epoch} 在零和僵局与怨气暗流中原地空转。`;
  }

  return {
    roundIndex,
    epoch,
    oligarchProposal,
    witnessProposal,
    oligarchStance,
    witnessStance,
    outcomeTag,
    outcomeSummary,
    appliedPatch,
  };
}

export function buildSovereignParallaxReport(args: {
  history: SovereignRoundRecord[];
  mesoPower: MesoPowerProfile;
}): SovereignParallaxReport {
  const { history, mesoPower } = args;
  let allianceCount = 0;
  let vetoCount = 0;
  let oligarchVetoesUsed = 0;
  let witnessVetoesUsed = 0;

  for (const r of history) {
    if (r.outcomeTag === 'mutual_ally') allianceCount += 1;
    if (r.oligarchStance === 'veto') {
      oligarchVetoesUsed += 1;
      vetoCount += 1;
    }
    if (r.witnessStance === 'veto') {
      witnessVetoesUsed += 1;
      vetoCount += 1;
    }
  }

  let rating: SovereignParallaxReport['rating'] = 'fragile_cold_peace';
  let ratingTitle = '脆性冷战妥协';
  let verdict =
    '你们既没能完全相信对方的盲区，也没彻底掀翻谈判桌。每一次否决都暂缓了某种恐惧，却也把未解决的账单推给了下一个纪元。';

  if (allianceCount >= 2 && vetoCount <= 1) {
    rating = 'sovereign_alliance';
    ratingTitle = '背靠背主权同盟';
    verdict = `在视野物理隔离、利益赤裸对立的情况下，你们依然达成了 ${allianceCount} 次真实结盟。代价没有消失，但被两双不同的眼睛共同扛住了。`;
  } else if (vetoCount >= 3 || allianceCount === 0) {
    rating = 'zero_sum_stalemate';
    ratingTitle = '零和互毁僵局';
    verdict = `本局共触发 ${vetoCount} 次主权否决，零和张力冲至 ${mesoPower.zeroSumTension}/100。每个席位都觉得自己最清醒、对方最危险——直到整个世界替你们吞下停滞的代价。`;
  }

  return {
    rating,
    ratingTitle,
    allianceCount,
    vetoCount,
    oligarchVetoesUsed,
    witnessVetoesUsed,
    oligarchBlindspot: '习惯把活人痛感、失去尊严与意义真空折叠进“产能与效率曲线”。',
    witnessBlindspot: '习惯低估硬物理天花板、能源缺口与无威慑丰裕引发的秩序崩塌。',
    verdict,
    dualQuestions: [
      '致寡头席：你刚才按下的“否决”，保护的是整座岛屿，还是你习惯掌控的方向盘？',
      '致见证席：如果拒绝了硬工业与威慑兜底，下一场外部风暴来临时谁替普通人挡住？',
    ],
  };
}
