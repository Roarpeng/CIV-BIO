import type { EpochNumber, GeneControlState, SimulationRun } from '../engine/types';
import type { ArchStyleId, VoxelWorldModel } from './voxelWorldBuilder';

export type GodHandToolId = 'observe' | 'meteor' | 'bless' | 'whisper';

export type TimeOfDayMode = 'dusk' | 'dawn' | 'midnight' | 'cycle';

export interface LivingWorldPulse {
  /** 0..100 collective ecological & civic resonance */
  harmony: number;
  /** 0..100 tectonic / social crisis agitation */
  tension: number;
  /** Consecutive nurturing or listening interactions */
  resonanceStreak: number;
  strikesCount: number;
  blessingsCount: number;
  whispersHeard: number;
  omensResolved: number;
}

export interface Floating3DWhisper {
  id: string;
  text: string;
  speaker: string;
  tone: 'wonder' | 'alarm' | 'warm' | 'absurd';
  worldPos: { x: number; y: number; z: number };
  createdAt: number;
  durationMs: number;
}

export interface LiveOmenChoice {
  id: 'hammer' | 'symbiotic';
  label: string;
  stance: 'hammer' | 'symbiotic';
  effectNote: string;
  harmonyDelta: number;
  tensionDelta: number;
  whisperReply: string;
}

export interface LiveOmenEvent {
  id: string;
  title: string;
  category: 'crisis' | 'wonder' | 'absurd';
  summary: string;
  worldPos: { x: number; y: number; z: number };
  epoch: EpochNumber;
  accentHex: string;
  choices: [LiveOmenChoice, LiveOmenChoice];
}

export interface GodHandImpactResult {
  nextPulse: LivingWorldPulse;
  whispers: Floating3DWhisper[];
  telemetryDelta: {
    hammerDelta: number;
    empathyDelta: number;
    meteorDelta: number;
    blessingDelta: number;
    whisperDelta: number;
  };
  toastNote: string;
}

export function createInitialLivingPulse(): LivingWorldPulse {
  return {
    harmony: 58,
    tension: 24,
    resonanceStreak: 0,
    strikesCount: 0,
    blessingsCount: 0,
    whispersHeard: 0,
    omensResolved: 0,
  };
}

function clamp100(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function pickFrom<T>(arr: readonly T[], seed: number): T {
  const idx = Math.abs(Math.floor(seed)) % arr.length;
  return arr[idx];
}

interface WhisperBank {
  calm: Array<{ speaker: string; text: string; tone: Floating3DWhisper['tone'] }>;
  alarm: Array<{ speaker: string; text: string; tone: Floating3DWhisper['tone'] }>;
  blessed: Array<{ speaker: string; text: string; tone: Floating3DWhisper['tone'] }>;
}

const ARCH_WHISPER_BANKS: Partial<Record<ArchStyleId, WhisperBank>> = {
  bronze_acoustic_labyrinth: {
    calm: [
      { speaker: '青铜听诊师', text: '“听这铜釜的嗡鸣，今夜火候刚好。”', tone: 'wonder' },
      { speaker: '盲巷学徒', text: '“没有玻璃，我们靠回声认出每扇门。”', tone: 'warm' },
      { speaker: '水晶检定官', text: '“半枚天然水晶镜，能换三条街的粮。”', tone: 'absurd' },
    ],
    alarm: [
      { speaker: '铜穹敲钟人', text: '“天外震荡！全城共鸣腔都跑音了！”', tone: 'alarm' },
      { speaker: '高压釜匠', text: '“泄压阀卡死了！快把听诊棒撤下来！”', tone: 'alarm' },
    ],
    blessed: [
      { speaker: '声律乐师', text: '“暗室里忽然透进一束金声，像星辰落耳！”', tone: 'wonder' },
      { speaker: '老磨镜人', text: '“今晚不用点油灯，回声自己发亮了。”', tone: 'warm' },
    ],
  },
  cold_steel_honeycomb: {
    calm: [
      { speaker: '扳道工', text: '“没有橡胶的轮子，每寸钢轨都要分毫不差。”', tone: 'wonder' },
      { speaker: '冷钢书记员', text: '“三点十四分准点鸣笛，多一秒就是越界。”', tone: 'absurd' },
      { speaker: '夜班炉工', text: '“鞋底垫三层厚毡，才能扛住地板震动。”', tone: 'warm' },
    ],
    alarm: [
      { speaker: '调度长', text: '“全线钢轨脱铆！刚性锁死正在连锁传导！”', tone: 'alarm' },
      { speaker: '扳道工', text: '“没有减震垫，这一下震碎了半条街的窗！”', tone: 'alarm' },
    ],
    blessed: [
      { speaker: '冷钢工程师', text: '“齿轮间竟生出一层柔润油膜，噪音停了！”', tone: 'wonder' },
      { speaker: '轨道织工', text: '“今天列车滑过桥面，竟然像风一样轻。”', tone: 'warm' },
    ],
  },
  supercond_levitation_utopia: {
    calm: [
      { speaker: '磁浮观云者', text: '“零阻力能源免费后，最稀缺的成了意义。”', tone: 'wonder' },
      { speaker: '浮岛园丁', text: '“昨天那朵云被调度塔买下来当穹顶了。”', tone: 'absurd' },
      { speaker: '自由诗匠', text: '“光环低唱的时候，连茶杯都会轻轻飘起。”', tone: 'warm' },
    ],
    alarm: [
      { speaker: '环网守护者', text: '“磁通量骤然失谐！浮岛边缘开始下坠！”', tone: 'alarm' },
      { speaker: '共振测绘师', text: '“零摩擦也会把灾难瞬间传遍整座岛！”', tone: 'alarm' },
    ],
    blessed: [
      { speaker: '光环歌者', text: '“超导极光垂下来了，街角开出金色电弧花！”', tone: 'wonder' },
      { speaker: '悬浮船夫', text: '“今晚不用划桨，顺着暖风就能绕岛三圈。”', tone: 'warm' },
    ],
  },
  iron_obsidian_fortress: {
    calm: [
      { speaker: '城垛哨兵', text: '“探照灯扫过三次，巷子里才敢有人低语。”', tone: 'alarm' },
      { speaker: '铁幕档案员', text: '“每一块砖都有编号，连影子也要报备。”', tone: 'absurd' },
      { speaker: '地下修表匠', text: '“我在墙缝里藏了一朵压干的野菊花。”', tone: 'warm' },
    ],
    alarm: [
      { speaker: '铁壁司令', text: '“高空轰击！立即拉响全城黑曜石防空钟！”', tone: 'alarm' },
      { speaker: '墙下居民', text: '“铁幕挡得住外敌，却压垮了我们的屋顶！”', tone: 'alarm' },
    ],
    blessed: [
      { speaker: '修表匠', text: '“铁墙裂缝里钻出荧光苔藓，哨兵竟没刮掉它。”', tone: 'warm' },
      { speaker: '孩童', text: '“快看！探照灯照出了一群金色萤火虫！”', tone: 'wonder' },
    ],
  },
  eco_mycelium_haven: {
    calm: [
      { speaker: '菌丝药农', text: '“脚下的菌网替整座城传递天气与收成。”', tone: 'warm' },
      { speaker: '运河摆渡人', text: '“水巷飘着萤火灯，船桨一划就是星河。”', tone: 'wonder' },
      { speaker: '梯田长老', text: '“慢一点没关系，山谷记得每一代人的脚印。”', tone: 'warm' },
    ],
    alarm: [
      { speaker: '林地守望者', text: '“热浪灼伤了菌毯！整片水梯田都在发抖！”', tone: 'alarm' },
      { speaker: '花船娘', text: '“惊鸟全飞起来了，是谁在敲打苍穹？”', tone: 'alarm' },
    ],
    blessed: [
      { speaker: '菌灯织女', text: '“孢子齐刷刷亮起来了，整座峡谷都在呼吸！”', tone: 'wonder' },
      { speaker: '老药师', text: '“这一阵暖光，能让山泉清澈整整十年。”', tone: 'warm' },
    ],
  },
  moral_theocracy_sanctum: {
    calm: [
      { speaker: '嗅觉戒律官', text: '“圣坛香气清冽，今日城中无一丝违禁杂念。”', tone: 'absurd' },
      { speaker: '白石抄经生', text: '“越是洁净的殿堂，越听得见自己心跳声。”', tone: 'wonder' },
      { speaker: '阶梯扫尘人', text: '“我偷偷留了一小片不肯褪色的秋叶。”', tone: 'warm' },
    ],
    alarm: [
      { speaker: '洁净护卫', text: '“圣殿震颤！有人惊动了天穹之镜！”', tone: 'alarm' },
      { speaker: '祈祷者', text: '“白石碑裂开了，藏在里面的旧字露出来了！”', tone: 'alarm' },
    ],
    blessed: [
      { speaker: '年轻咏叹者', text: '“今天圣咏少了一分严苛，多了一分温柔。”', tone: 'warm' },
      { speaker: '观星修士', text: '“金光落在白石上，竟然映出万家灯火的颜色。”', tone: 'wonder' },
    ],
  },
};

const DEFAULT_WHISPER_BANK: WhisperBank = {
  calm: [
    { speaker: '河畔陶匠', text: '“黄昏的灯火一亮，孤岛就像浮在星海里的船。”', tone: 'warm' },
    { speaker: '星图学徒', text: '“风向变了，远航的帆影比昨天多出三只。”', tone: 'wonder' },
    { speaker: '集市书贩', text: '“听说城东大匠今天不小心把蓝图当柴烧了。”', tone: 'absurd' },
    { speaker: '桥头旅人', text: '“你听，底下岩层里的矿脉好像在低声共振。”', tone: 'wonder' },
  ],
  alarm: [
    { speaker: '钟楼守望者', text: '“天降震荡！全城瓦片都在哗哗作响！”', tone: 'alarm' },
    { speaker: '港口水手', text: '“浪头掀高了两丈，快收紧泊船缆绳！”', tone: 'alarm' },
    { speaker: '街坊长者', text: '“那只无形的巨锤又落下来了……”', tone: 'alarm' },
  ],
  blessed: [
    { speaker: '工坊学徒', text: '“一道温柔金光掠过屋檐，灵感忽然全通了！”', tone: 'wonder' },
    { speaker: '灯船孩童', text: '“快伸手接！天上掉下会唱歌的萤火虫！”', tone: 'warm' },
    { speaker: '巷口织娘', text: '“今夜的风暖得像刚出窑的新瓷。”', tone: 'warm' },
  ],
};

function getWhisperBank(archStyleId: ArchStyleId): WhisperBank {
  return ARCH_WHISPER_BANKS[archStyleId] ?? DEFAULT_WHISPER_BANK;
}

/**
 * Picks up to N distinct 3D world anchor positions from buildings & landmarks so
 * floating 3D citizen whispers and live Omens sit right over real city architecture.
 */
export function sampleCityWorldAnchors(
  world: VoxelWorldModel,
  count: number,
  seed: number,
  nearPoint?: { x: number; y: number; z: number },
): Array<{ x: number; y: number; z: number; label: string }> {
  const candidates: Array<{ x: number; y: number; z: number; label: string; dist: number }> = [];

  for (const lm of world.landmarks) {
    const x = lm.gridX - 14 + 0.5;
    const z = lm.gridZ - 14 + 0.5;
    const y = lm.baseY + 3.4;
    const dist = nearPoint ? Math.hypot(x - nearPoint.x, z - nearPoint.z) : 0;
    candidates.push({ x, y, z, label: lm.name, dist });
  }

  // Add stride-sampled buildings across distinct districts
  const buildings = world.blocks.filter((b) => b.layer === 'building' && b.sy >= 1.0);
  const stride = Math.max(1, Math.floor(buildings.length / 24));
  for (let i = 0; i < buildings.length; i += stride) {
    const b = buildings[i];
    const dist = nearPoint ? Math.hypot(b.x - nearPoint.x, b.z - nearPoint.z) : 0;
    candidates.push({
      x: b.x,
      y: b.y + b.sy + 1.0,
      z: b.z,
      label: b.label,
      dist,
    });
  }

  if (candidates.length === 0) {
    return [{ x: 0, y: 3.2, z: 0, label: '孤岛广场' }];
  }

  // Spread picks out geographically so floating whispers never overlap on top of each other
  const sorted = nearPoint
    ? [...candidates].sort((a, b) => a.dist - b.dist)
    : candidates;

  const chosen: Array<{ x: number; y: number; z: number; label: string }> = [];
  const startOffset = nearPoint ? 0 : Math.abs(seed) % sorted.length;

  for (let step = 0; step < sorted.length && chosen.length < count; step++) {
    const idx = (startOffset + step * 3) % sorted.length;
    const c = sorted[idx];
    const tooClose = chosen.some((p) => Math.hypot(p.x - c.x, p.z - c.z) < 4.2);
    if (!tooClose) {
      chosen.push({ x: c.x, y: c.y, z: c.z, label: c.label });
    }
  }

  while (chosen.length < count && chosen.length < sorted.length) {
    const c = sorted[chosen.length];
    chosen.push({ x: c.x, y: c.y, z: c.z, label: c.label });
  }

  return chosen;
}

/**
 * Pure deterministic handler for every tactile 3D God-Hand interaction on the floating island.
 */
export function applyGodHandInteraction(args: {
  tool: Exclude<GodHandToolId, 'observe'>;
  pulse: LivingWorldPulse;
  world: VoxelWorldModel;
  hitPoint: { x: number; y: number; z: number };
  seq: number;
  nowMs: number;
}): GodHandImpactResult {
  const { tool, pulse, world, hitPoint, seq, nowMs } = args;
  const bank = getWhisperBank(world.archStyleId);

  if (tool === 'meteor') {
    const nextPulse: LivingWorldPulse = {
      ...pulse,
      tension: clamp100(pulse.tension + 16),
      harmony: clamp100(pulse.harmony - 10),
      resonanceStreak: 0,
      strikesCount: pulse.strikesCount + 1,
    };
    const anchors = sampleCityWorldAnchors(world, 2, seq * 17 + 3, hitPoint);
    const whispers: Floating3DWhisper[] = anchors.map((anchor, idx) => {
      const line = pickFrom(bank.alarm, seq + idx);
      return {
        id: `w-meteor-${seq}-${idx}`,
        speaker: line.speaker,
        text: line.text,
        tone: 'alarm',
        worldPos: {
          x: idx === 0 ? hitPoint.x : anchor.x,
          y: Math.max(2.6, (idx === 0 ? hitPoint.y : anchor.y) + 1.1),
          z: idx === 0 ? hitPoint.z : anchor.z,
        },
        createdAt: nowMs,
        durationMs: 5200,
      };
    });

    return {
      nextPulse,
      whispers,
      telemetryDelta: {
        hammerDelta: 1,
        empathyDelta: 0,
        meteorDelta: 1,
        blessingDelta: 0,
        whisperDelta: 0,
      },
      toastNote: `陨石震荡落地 · 地壳张力飙升至 ${nextPulse.tension}`,
    };
  }

  if (tool === 'bless') {
    const nextStreak = pulse.resonanceStreak + 1;
    const nextPulse: LivingWorldPulse = {
      ...pulse,
      harmony: clamp100(pulse.harmony + 13),
      tension: clamp100(pulse.tension - 11),
      resonanceStreak: nextStreak,
      blessingsCount: pulse.blessingsCount + 1,
    };
    const anchors = sampleCityWorldAnchors(world, 2, seq * 13 + 7, hitPoint);
    const whispers: Floating3DWhisper[] = anchors.map((anchor, idx) => {
      const line = pickFrom(bank.blessed, seq + idx);
      return {
        id: `w-bless-${seq}-${idx}`,
        speaker: line.speaker,
        text: line.text,
        tone: line.tone,
        worldPos: {
          x: idx === 0 ? hitPoint.x : anchor.x,
          y: Math.max(2.6, (idx === 0 ? hitPoint.y : anchor.y) + 1.2),
          z: idx === 0 ? hitPoint.z : anchor.z,
        },
        createdAt: nowMs,
        durationMs: 5400,
      };
    });

    return {
      nextPulse,
      whispers,
      telemetryDelta: {
        hammerDelta: 0,
        empathyDelta: 0,
        meteorDelta: 0,
        blessingDelta: 1,
        whisperDelta: 0,
      },
      toastNote:
        nextStreak >= 3
          ? `共鸣连击 ×${nextStreak} · 城邦暖灯与生态共鸣达到 ${nextPulse.harmony}`
          : `灵感微光落城 · 文明共鸣升至 ${nextPulse.harmony}`,
    };
  }

  // tool === 'whisper': Acoustic Sonar Sweep awakening 4 simultaneous floating 3D citizen thoughts
  const nextPulse: LivingWorldPulse = {
    ...pulse,
    harmony: clamp100(pulse.harmony + 4),
    resonanceStreak: pulse.resonanceStreak + 1,
    whispersHeard: pulse.whispersHeard + 4,
  };
  const anchors = sampleCityWorldAnchors(world, 4, seq * 29 + 11);
  const pool = [...bank.calm, ...bank.blessed.slice(0, 1)];
  const whispers: Floating3DWhisper[] = anchors.map((anchor, idx) => {
    const line = pickFrom(pool, seq + idx);
    return {
      id: `w-sonar-${seq}-${idx}`,
      speaker: line.speaker,
      text: line.text,
      tone: line.tone,
      worldPos: { x: anchor.x, y: Math.max(2.8, anchor.y + 0.9), z: anchor.z },
      createdAt: nowMs + idx * 140,
      durationMs: 6200,
    };
  });

  return {
    nextPulse,
    whispers,
    telemetryDelta: {
      hammerDelta: 0,
      empathyDelta: 0,
      meteorDelta: 0,
      blessingDelta: 0,
      whisperDelta: 4,
    },
    toastNote: `心声声呐扫过全岛 · 捕捉到 ${whispers.length} 道实时凡人低语`,
  };
}

/**
 * Generates a civilization-tailored interactive 3D Omen Event anchored directly on the island.
 */
export function buildLiveOmenForWorld(args: {
  world: VoxelWorldModel;
  run: SimulationRun;
  overrides: Record<string, GeneControlState>;
  epoch: EpochNumber;
  seed: number;
}): LiveOmenEvent {
  const { world, run, overrides, epoch, seed } = args;
  const anchors = sampleCityWorldAnchors(world, 6, seed + epoch * 19, { x: -3.5, y: 2.0, z: 5.5 });
  const chaosLm = world.landmarks.find((l) => l.isChaosMutant);
  const cx = chaosLm ? chaosLm.gridX - 14 + 0.5 : 99;
  const cz = chaosLm ? chaosLm.gridZ - 14 + 0.5 : 99;
  const spot =
    anchors.find((a) => Math.hypot(a.x - cx, a.z - cz) > 5.5 && a.x < 5.5) ??
    anchors[0];
  const snap = run.epochs[epoch - 1] ?? run.finalEpoch;
  const maxDebt = Math.max(snap.debts.eco, snap.debts.ali, snap.debts.cog, snap.debts.vio);

  if (overrides.glass?.mode === 'knocked_out') {
    return {
      id: `omen-noglass-e${epoch}-${seed}`,
      title: '暗室听音临界',
      category: 'crisis',
      summary: '盲巷大窑的高压铜釜出现异常泛音，行会要求封锁整条街，学徒们却想掀盖抢救药碱。',
      worldPos: { x: spot.x, y: spot.y + 0.6, z: spot.z },
      epoch,
      accentHex: '#F59E0B',
      choices: [
        {
          id: 'hammer',
          label: '封街强控 · 保全秘传',
          stance: 'hammer',
          effectNote: '张力 +12 · 压制泄密但激化盲巷怨气',
          harmonyDelta: -8,
          tensionDelta: 12,
          whisperReply: '“铁门锁死了，没人知道里面究竟救没救下来。”',
        },
        {
          id: 'symbiotic',
          label: '敞门共听 · 公开音谱',
          stance: 'symbiotic',
          effectNote: '共鸣 +14 · 市民合力听音泄压',
          harmonyDelta: 14,
          tensionDelta: -10,
          whisperReply: '“三十双手一起贴上铜壁，我们第一次共同听懂了火候！”',
        },
      ],
    };
  }

  if (overrides.superconductor?.mode === 'injected' || overrides.cyanobacteria_core?.mode === 'injected') {
    return {
      id: `omen-supercond-e${epoch}-${seed}`,
      title: '零阻丰裕倦怠',
      category: 'wonder',
      summary: '浮空环网把全岛日常劳作压缩到每天十分钟，年轻一代涌上云桥争辩「人还为什么而活」。',
      worldPos: { x: spot.x, y: spot.y + 0.6, z: spot.z },
      epoch,
      accentHex: '#38BDF8',
      choices: [
        {
          id: 'hammer',
          label: '颁布《意义配额》强行定轨',
          stance: 'hammer',
          effectNote: '张力 +14 · 秩序回归但压抑自由探索',
          harmonyDelta: -10,
          tensionDelta: 14,
          whisperReply: '“连发呆和写诗都要领号牌了吗？”',
        },
        {
          id: 'symbiotic',
          label: '放手留白 · 开放无用工坊',
          stance: 'symbiotic',
          effectNote: '共鸣 +15 · 允许缓慢而无目的的创造',
          harmonyDelta: 15,
          tensionDelta: -9,
          whisperReply: '“他们在磁浮桥上造了一架只为听风的铜风琴！”',
        },
      ],
    };
  }

  if (maxDebt >= 54 || epoch >= 4) {
    return {
      id: `omen-debt-e${epoch}-${seed}`,
      title: '街区熵压涌动',
      category: 'crisis',
      summary: `地壳与街区熵债已攀升至 ${Math.round(maxDebt)}，工坊主与无产学徒在运河闸口彻夜对峙。`,
      worldPos: { x: spot.x, y: spot.y + 0.6, z: spot.z },
      epoch,
      accentHex: '#FB7185',
      choices: [
        {
          id: 'hammer',
          label: '铁腕清场 · 强令复工',
          stance: 'hammer',
          effectNote: '张力 +15 · 瞬间平息骚动但累积暗伤',
          harmonyDelta: -11,
          tensionDelta: 15,
          whisperReply: '“火把熄了，可河水底下藏着更多沉默的人。”',
        },
        {
          id: 'symbiotic',
          label: '停炉三日 · 开启夜灯议事',
          stance: 'symbiotic',
          effectNote: '共鸣 +14 · 牺牲产速换取真实和解',
          harmonyDelta: 14,
          tensionDelta: -12,
          whisperReply: '“今晚闸口没有棍棒，只有热茶和摊开的账本。”',
        },
      ],
    };
  }

  return {
    id: `omen-wonder-e${epoch}-${seed}`,
    title: '孤岛夜灯奇遇',
    category: 'absurd',
    summary: '一位流浪乐师在广场敲响了无人见过的异材钟，半座城的人放下手头活计围拢聆听。',
    worldPos: { x: spot.x, y: spot.y + 0.6, z: spot.z },
    epoch,
    accentHex: '#5EEAD4',
    choices: [
      {
        id: 'hammer',
        label: '驱散人群 · 维持工时纪律',
        stance: 'hammer',
        effectNote: '张力 +9 · 恢复产线但失去一缕灵光',
        harmonyDelta: -6,
        tensionDelta: 9,
        whisperReply: '“钟声停了，大家又低头走回各自的工位。”',
      },
      {
        id: 'symbiotic',
        label: '暂缓宵禁 · 任由奇遇发酵',
        stance: 'symbiotic',
        effectNote: '共鸣 +13 · 全城点亮意外的节庆微光',
        harmonyDelta: 13,
        tensionDelta: -8,
        whisperReply: '“没有道理可讲的一夜，却是今年最亮的一夜！”',
      },
    ],
  };
}

export function resolveLiveOmenChoice(
  pulse: LivingWorldPulse,
  omen: LiveOmenEvent,
  choice: LiveOmenChoice,
  nowMs: number,
): {
  nextPulse: LivingWorldPulse;
  whisper: Floating3DWhisper;
  isHammer: boolean;
} {
  const isHammer = choice.stance === 'hammer';
  const nextPulse: LivingWorldPulse = {
    ...pulse,
    harmony: clamp100(pulse.harmony + choice.harmonyDelta),
    tension: clamp100(pulse.tension + choice.tensionDelta),
    resonanceStreak: isHammer ? 0 : pulse.resonanceStreak + 1,
    omensResolved: pulse.omensResolved + 1,
  };
  const whisper: Floating3DWhisper = {
    id: `w-omen-${omen.id}-${choice.id}`,
    speaker: omen.title,
    text: choice.whisperReply,
    tone: isHammer ? 'alarm' : 'wonder',
    worldPos: { ...omen.worldPos, y: omen.worldPos.y + 0.8 },
    createdAt: nowMs,
    durationMs: 5800,
  };
  return { nextPulse, whisper, isHammer };
}

export function getNextTimeOfDayMode(curr: TimeOfDayMode): TimeOfDayMode {
  switch (curr) {
    case 'dusk':
      return 'dawn';
    case 'dawn':
      return 'midnight';
    case 'midnight':
      return 'cycle';
    case 'cycle':
    default:
      return 'dusk';
  }
}

export function getTimeOfDayLabel(mode: TimeOfDayMode): string {
  switch (mode) {
    case 'dusk':
      return '黄昏暖灯';
    case 'dawn':
      return '晨曦金光';
    case 'midnight':
      return '午夜星河';
    case 'cycle':
      return '昼夜流转';
  }
}
