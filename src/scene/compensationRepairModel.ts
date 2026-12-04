import type { EpochNumber, GeneControlState, SimulationRun } from '../engine/types';
import type { MonumentArchetype } from './scrollChoreographer';

export type ProsthesisVisualKind =
  | 'none'
  | 'acoustic_dishes'
  | 'exoskeleton_truss'
  | 'ceramic_lattice'
  | 'photonic_fibers'
  | 'tidal_spires'
  | 'aerobic_membranes';

export type RepairStage =
  | 'intact'
  | 'wounded'
  | 'compensating'
  | 'healing'
  | 'kintsugi_reborn';

export type WonderArtworkOverride = 'kintsugi_reborn' | 'bio_ceramic_spire' | null;

export interface MaterialRepairArc {
  id: string;
  /** Severed material gene ID, or 'oxidation_debt' for metabolic self-healing */
  missingGeneId: string;
  missingGeneName: string;
  woundEpoch: EpochNumber;
  /** What biological/physical organ was lost */
  lostOrgan: string;
  /** Surviving neighbor materials that undergo hypertrophic compensation */
  compensatorGeneIds: string[];
  /** Imaginative short name for the compensatory bypass organ */
  organShortName: string;
  /** Concise poetic explanation of how the civilization compensates */
  detourMechanism: string;
  /** Later-era material or mechanism that sutures/repairs the wound */
  healerGeneId: string | 'aerobic_detox';
  healerShortName: string;
  /** Exact epoch when Kintsugi repair arrives (null if healer never unlocked) */
  repairEpoch: EpochNumber | null;
  /** Imaginative short name for the Kintsugi repaired/reborn hybrid structure */
  repairShortName: string;
  /** Concise poetic explanation of how the wound heals into something alien & stronger */
  repairStory: string;
  /** Whether the Kintsugi bridge has materialized by the current revealedEpoch */
  isRepairedAtCurrentEpoch: boolean;
  /** 0..100 healing closure percentage at revealedEpoch */
  healingProgress: number;
  prosthesisKind: ProsthesisVisualKind;
}

export interface CivilizationRepairProfile {
  stage: RepairStage;
  stageLabel: string;
  /** Primary active arc featured in the Wonder triad strip and overlays */
  primaryArc: MaterialRepairArc | null;
  /** All active wound -> compensation -> repair arcs */
  arcs: MaterialRepairArc[];
  /** Set of all compensating gene IDs for hypertrophic swelling on the tech tree */
  compensatingGeneIds: string[];
  /** Overall Kintsugi healing percentage 0..100 at revealedEpoch */
  overallHealing: number;
  /** Active prosthesis overlay kind for WorldWonderStage */
  prosthesisKind: ProsthesisVisualKind;
  /** Optional imaginative Wonder artwork override (preserves engine archetype tests!) */
  artworkOverride: WonderArtworkOverride;
  /** Per-epoch repair/healing power (0..100) for the Recharts thermodynamic chart */
  perEpochRepairPower: number[];
}

interface KnockoutBlueprint {
  missingGeneName: string;
  woundEpoch: EpochNumber;
  lostOrgan: string;
  compensatorGeneIds: string[];
  organShortName: string;
  detourMechanism: string;
  preferredHealers: string[];
  repairShortName: string;
  repairStory: string;
  prosthesisKind: ProsthesisVisualKind;
}

const KNOCKOUT_BLUEPRINTS: Record<string, KnockoutBlueprint> = {
  glass: {
    missingGeneName: '玻璃',
    woundEpoch: 1,
    lostOrgan: '透明视界与耐蚀器皿断裂',
    compensatorGeneIds: ['copper', 'ceramic', 'crystal', 'steel'],
    organShortName: '青铜听诊釜 · 金镜盲操',
    detourMechanism:
      '失明于透明容器之后，工匠把铜釜、陶瓷声学共振腔与抛物金镜肥大为“听诊器官”，凭回声、脉压与热辐射盲操世界。',
    preferredHealers: ['polymer', 'superconductor', 'silicon'],
    repairShortName: '树脂金缮光学穹顶',
    repairStory:
      '早产的液态合成树脂如黄金金缮灌入黑盒裂隙，在青铜听诊塔顶重新凝结出柔韧透光的有机穹顶。',
    prosthesisKind: 'acoustic_dishes',
  },
  rubber: {
    missingGeneName: '橡胶',
    woundEpoch: 2,
    lostOrgan: '柔性缓冲与弹性韧带断裂',
    compensatorGeneIds: ['steel', 'fossil', 'copper'],
    organShortName: '外骨骼齿轨 · 液压阻尼',
    detourMechanism:
      '失去弹性缓冲层，文明放弃曲线与橡胶轮，将钢铁肥大为精密万向钢簧、高架毛细齿轨与液态油膜关节。',
    preferredHealers: ['polymer', 'superconductor', 'silicon'],
    repairShortName: '高分子人工韧带再生',
    repairStory:
      '合成弹性树脂与磁悬浮伺服如人工肌腱重新缝合冰冷钢骨，让零公差蚁巢重获微米级柔性呼吸。',
    prosthesisKind: 'exoskeleton_truss',
  },
  steel: {
    missingGeneName: '钢铁',
    woundEpoch: 1,
    lostOrgan: '金属承重骨骼断裂',
    compensatorGeneIds: ['ceramic', 'copper', 'glass'],
    organShortName: '蜂窝陶骨 · 晶纤张拉帆',
    detourMechanism:
      '没有钢铁承重梁，建筑演化出中空烧结白陶蜂窝骨骼、青铜铆接风琴拱与玻璃纤维张拉穹幕。',
    preferredHealers: ['polymer', 'silicon', 'superconductor'],
    repairShortName: '复合晶陶外骨愈合',
    repairStory:
      '高强高分子树脂渗透多孔白陶微晶，以金缮交联工艺烧结出比钢铁更轻盈抗腐的复合生物骨架。',
    prosthesisKind: 'ceramic_lattice',
  },
  copper: {
    missingGeneName: '铜缆',
    woundEpoch: 1,
    lostOrgan: '廉价电流神经网络断裂',
    compensatorGeneIds: ['glass', 'paper', 'steel'],
    organShortName: '玻璃光导神经 · 气动管网',
    detourMechanism:
      '缺失低阻导电脉络，文明将玻璃拉成地表导光神经束，辅以压缩空气差分管网，用纯光脉冲与气压传递指令。',
    preferredHealers: ['superconductor', 'silicon', 'polymer'],
    repairShortName: '全光硅基神经缝合',
    repairStory:
      '高纯硅波导或室温超导丝接管旧光导暗渠，将笨重气动管网瞬间焊合为无热损光子神经中枢。',
    prosthesisKind: 'photonic_fibers',
  },
  fossil: {
    missingGeneName: '煤油',
    woundEpoch: 2,
    lostOrgan: '高密化石热源断裂',
    compensatorGeneIds: ['copper', 'coldchain', 'antibiotics', 'steel'],
    organShortName: '潮汐发酵塔 · 铜簧风琴井',
    detourMechanism:
      '跳过化石燃料暴燃期，文明围绕厌氧微生物发酵塔、潮汐重力蓄能井与巨型铜线圈风琴构建慢代谢生态城。',
    preferredHealers: ['superconductor', 'silicon', 'polymer'],
    repairShortName: '行星活体代谢环网',
    repairStory:
      '硅基智能微电网与超导储能环把零散的潮汐、生物质塔群缝合成一颗零碳呼吸的行星心脏。',
    prosthesisKind: 'tidal_spires',
  },
  paper: {
    missingGeneName: '纸印',
    woundEpoch: 1,
    lostOrgan: '平权记忆载体断裂',
    compensatorGeneIds: ['ceramic', 'copper', 'glass'],
    organShortName: '声纹陶轮 · 光影铭文馆',
    detourMechanism:
      '缺失廉价纸张，知识被刻录在可反复烧结的声纹陶轮与玻璃微缩幻灯片上，以口述钟楼与光影剧场维系记忆。',
    preferredHealers: ['silicon', 'polymer', 'superconductor'],
    repairShortName: '电子铭文记忆再生',
    repairStory:
      '半导体存储芯片与柔性高分子显示膜一举击穿陶碑存储瓶颈，以分布式数字金缮重燃知识平权。',
    prosthesisKind: 'photonic_fibers',
  },
  silicon: {
    missingGeneName: '硅片',
    woundEpoch: 4,
    lostOrgan: '半导体微观算力断裂',
    compensatorGeneIds: ['glass', 'polymer', 'copper'],
    organShortName: '玻璃棱镜光脑 · 微流控突触',
    detourMechanism:
      '失去硅晶管，文明把光学棱镜阵列与高分子微流控液阀叠成殿堂级模拟脑，以光干涉与液态脉冲演算星辰。',
    preferredHealers: ['polymer', 'superconductor'],
    repairShortName: '有机光子突触愈合',
    repairStory:
      '高阶合成树脂光子晶体与生物相容神经膜完成非硅算力缝合，诞生温润而低耗的活体光算殿堂。',
    prosthesisKind: 'photonic_fibers',
  },
  coldchain: {
    missingGeneName: '冷链',
    woundEpoch: 3,
    lostOrgan: '跨季代谢储运断裂',
    compensatorGeneIds: ['ceramic', 'antibiotics', 'polymer'],
    organShortName: '地窖菌群保鲜 · 生物共生仓',
    detourMechanism:
      '没有人工制冷，大都市转向深层陶土蒸发地窖与可控益生菌发酵仓，用活体生态菌群替代低温冰封。',
    preferredHealers: ['antibiotics', 'polymer', 'superconductor'],
    repairShortName: '生物稳态代谢愈合',
    repairStory:
      '现代生物医药与高分子阻隔膜将古老发酵地窖升级为自平衡零耗能活体粮仓。',
    prosthesisKind: 'tidal_spires',
  },
  antibiotics: {
    missingGeneName: '医药',
    woundEpoch: 3,
    lostOrgan: '化学免疫防线断裂',
    compensatorGeneIds: ['glass', 'coldchain', 'ceramic'],
    organShortName: '无菌光浴廊 · 噬菌体隔离穹',
    detourMechanism:
      '缺乏广谱抗生素，城市建筑本身演化为免疫器官：紫外光浴长廊、陶瓷微孔滤水系统与低温隔离街区。',
    preferredHealers: ['silicon', 'polymer'],
    repairShortName: '微纳免疫金缮护盾',
    repairStory:
      '硅基生物传感与高分子纳米滤膜把城市建筑与个体微生态无缝缝合，筑起物理免疫长堤。',
    prosthesisKind: 'aerobic_membranes',
  },
  willow: {
    missingGeneName: '柳树叶',
    woundEpoch: 1,
    lostOrgan: '天然止痛退烧草药断裂',
    compensatorGeneIds: ['copper', 'ceramic', 'paper'],
    organShortName: '武道炼体院 · 铜磬吐纳律',
    detourMechanism:
      '自古缺失水杨酸镇痛草药，文明将锻体耐痛、呼吸休眠与高山冷浴神圣化，以血肉自律代偿药理缺口。',
    preferredHealers: ['biocompute', 'silicon', 'antibiotics', 'polymer'],
    repairShortName: '灵肉内观自愈共振',
    repairStory:
      '生物计算与神经传感将千年内观呼吸术编织为精准自愈节律，人类无需外源止痛药即实现低熵长寿飞升。',
    prosthesisKind: 'aerobic_membranes',
  },
  compass: {
    missingGeneName: '指南针',
    woundEpoch: 1,
    lostOrgan: '磁极远洋定向轴断裂',
    compensatorGeneIds: ['glass', 'steel', 'paper'],
    organShortName: '观天浑天塔 · 内河经纬网',
    detourMechanism:
      '无法跨越无岸大洋，文明放弃海权殖民，将全部测量工艺肥大为巨型青铜浑天仪与大陆运河几何网。',
    preferredHealers: ['silicon', 'superconductor', 'polymer'],
    repairShortName: '地脉星标轨道闭环',
    repairStory:
      '硅基轨道星标与地下光缆接替磁极罗盘，将高度内聚的星象内陆城邦无缝托举至深空导航时代。',
    prosthesisKind: 'photonic_fibers',
  },
  gunpowder: {
    missingGeneName: '火药',
    woundEpoch: 1,
    lostOrgan: '化学瞬时爆轰推进断裂',
    compensatorGeneIds: ['steel', 'copper', 'fossil'],
    organShortName: '扭簧发条弩 · 重甲齿轮堡',
    detourMechanism:
      '没有硝烟终结城堡与重甲，弹性扭簧蓄能、精密齿轮与液压重甲极度肥大，演化出机械骑士契约联邦。',
    preferredHealers: ['superconductor', 'silicon', 'polymer'],
    repairShortName: '电磁飞轮恒动重构',
    repairStory:
      '电磁储能飞轮与高分子复合弹簧无缝接管古老发条钟楼，在零热兵器创伤中跃升为恒动精密联邦。',
    prosthesisKind: 'exoskeleton_truss',
  },
  ceramic: {
    missingGeneName: '瓷器',
    woundEpoch: 1,
    lostOrgan: '高温无机耐蚀器胎断裂',
    compensatorGeneIds: ['copper', 'glass', 'paper'],
    organShortName: '朱红生漆胎 · 树胶活器盟',
    detourMechanism:
      '无硬瓷可烧，工匠以百层阴干生漆、铸铜内胎与松脂树胶包裹器皿，逼迫有机生物涂层提前成熟。',
    preferredHealers: ['polymer', 'biocompute', 'silicon'],
    repairShortName: '活体漆膜自愈再生',
    repairStory:
      '合成高分子与活体菌膜接管古老生漆工艺，建筑与器物表面披覆可自主呼吸修补的琥珀有机表皮。',
    prosthesisKind: 'ceramic_lattice',
  },
  nitrogen: {
    missingGeneName: '化肥',
    woundEpoch: 2,
    lostOrgan: '工业合成氮源承载断裂',
    compensatorGeneIds: ['coldchain', 'antibiotics', 'ceramic'],
    organShortName: '潮汐发酵塔 · 活土菌群仓',
    detourMechanism:
      '缺少哈伯固氮化肥，大都市转向固氮根瘤菌工程、多层发酵藻塔与零浪费闭环生态农耕。',
    preferredHealers: ['biocompute', 'antibiotics', 'polymer'],
    repairShortName: '基因固氮生态穹环',
    repairStory:
      '生物计算与微生态菌群编织出零水体富营养化的行星活土闭环，温和托举可持续生态城邦。',
    prosthesisKind: 'tidal_spires',
  },
  biocompute: {
    missingGeneName: '生物计算',
    woundEpoch: 5,
    lostOrgan: '活体低熵编织算力断裂',
    compensatorGeneIds: ['silicon', 'polymer', 'glass'],
    organShortName: '全光硅晶阵 · 液冷超算塔',
    detourMechanism:
      '缺失有机核酸计算，文明将硅基光刻与超导散热推至物理极限，以硬质晶格承接行星级算力。',
    preferredHealers: ['superconductor', 'silicon'],
    repairShortName: '超导量子算力金缮',
    repairStory:
      '零损耗超导电路与全光波导填补生物计算空缺，强行击穿硅片散热墙。',
    prosthesisKind: 'photonic_fibers',
  },
};

const GENE_SHORT_NAMES: Record<string, string> = {
  polymer: '合成树脂',
  silicon: '高纯硅片',
  superconductor: '室温超导',
  antibiotics: '生物医药',
  biocompute: '生物计算',
  aerobic_detox: '有氧解毒核',
};

/**
 * Pure deterministic choreographer computing the 3-act biological-architectural saga:
 * 1) Material Wound (缺失断口) -> 2) Hypertrophic Organ Compensation (异质代偿) -> 3) Kintsugi Bio-Repair (金缮修复)
 */
export function buildCivilizationRepairProfile(
  run: SimulationRun,
  baselineRun: SimulationRun,
  overrides: Record<string, GeneControlState>,
  revealedEpoch: EpochNumber,
  activeArchetype: MonumentArchetype,
): CivilizationRepairProfile {
  const arcs: MaterialRepairArc[] = [];
  const compSet = new Set<string>();

  // 1. Collect all knocked-out core material wounds that have a blueprint
  const knockedOutIds = Object.entries(overrides)
    .filter(([id, ov]) => ov.mode === 'knocked_out' && Boolean(KNOCKOUT_BLUEPRINTS[id]))
    .map(([id]) => id);

  // Order priority: distinct cultural anchors & core structural genes
  const priority = [
    'willow',
    'compass',
    'gunpowder',
    'ceramic',
    'glass',
    'rubber',
    'steel',
    'fossil',
    'copper',
    'paper',
    'nitrogen',
    'silicon',
    'coldchain',
    'antibiotics',
    'biocompute',
  ];
  knockedOutIds.sort((a, b) => {
    const ia = priority.indexOf(a);
    const ib = priority.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  for (const geneId of knockedOutIds) {
    const bp = KNOCKOUT_BLUEPRINTS[geneId];
    // Filter out any compensator that is itself knocked out
    const liveCompensators = bp.compensatorGeneIds.filter(
      (cid) => overrides[cid]?.mode !== 'knocked_out',
    );
    for (const cid of liveCompensators) compSet.add(cid);

    // Find earliest unlocked preferred healer that is not knocked out
    let chosenHealer: string | 'aerobic_detox' = 'aerobic_detox';
    let repairEpoch: EpochNumber | null = null;
    for (const hid of bp.preferredHealers) {
      if (overrides[hid]?.mode === 'knocked_out') continue;
      const unlockEp = run.unlockedAtEpoch[hid];
      if (unlockEp !== null && unlockEp !== undefined) {
        if (repairEpoch === null || unlockEp < repairEpoch) {
          chosenHealer = hid;
          repairEpoch = unlockEp;
        }
      }
    }

    // Fallback: if aerobic_leap or enlightenment_breaker fired, it also acts as metabolic Kintsugi repair!
    if (repairEpoch === null) {
      const leapEp = run.epochs.find(
        (e) =>
          e.oxidationEvents.some((o) => o.fork === 'aerobic_leap') ||
          e.enzymeEvents.some((ez) => ez.enzymeId === 'enlightenment_breaker'),
      );
      if (leapEp) {
        chosenHealer = 'aerobic_detox';
        repairEpoch = leapEp.epoch;
      }
    }

    // Calculate healing progress at revealedEpoch (0..100)
    const activeSnap = run.epochs[revealedEpoch - 1] ?? run.finalEpoch;
    const baseSnap = baselineRun.epochs[revealedEpoch - 1] ?? baselineRun.finalEpoch;
    const isWoundActiveYet = revealedEpoch >= bp.woundEpoch;
    const isRepairedAtCurrentEpoch =
      isWoundActiveYet && repairEpoch !== null && revealedEpoch >= repairEpoch;

    // Craft hypertrophy bonus reflects how hard the civilization adapted around the wound
    const craftAvg =
      (activeSnap.crafts.chemistry +
        activeSnap.crafts.sensing +
        activeSnap.crafts.metallurgy +
        activeSnap.crafts.electromagnetics) /
      4;
    const baseCraftAvg =
      (baseSnap.crafts.chemistry +
        baseSnap.crafts.sensing +
        baseSnap.crafts.metallurgy +
        baseSnap.crafts.electromagnetics) /
      4;
    const hypertrophyBonus = Math.max(0, Math.round((craftAvg - baseCraftAvg) * 1.4));

    let healingProgress = 0;
    if (!isWoundActiveYet) {
      healingProgress = 100;
    } else if (isRepairedAtCurrentEpoch && repairEpoch !== null) {
      const epochsSinceRepair = revealedEpoch - repairEpoch;
      const hasDetox = run.epochs.some(
        (e) =>
          e.epoch <= revealedEpoch &&
          (e.oxidationEvents.some((o) => o.fork === 'aerobic_leap') ||
            e.epigeneticEvents.some((ev) => ev.type === 'aerobic_detox')),
      );
      healingProgress = Math.min(
        96,
        64 + epochsSinceRepair * 11 + Math.min(12, hypertrophyBonus) + (hasDetox ? 8 : 0),
      );
    } else {
      // Pure compensatory holding stage before the Kintsugi graft arrives
      const epochsCompensating = Math.max(0, revealedEpoch - bp.woundEpoch);
      healingProgress = Math.min(
        48,
        18 + epochsCompensating * 10 + Math.min(14, hypertrophyBonus),
      );
    }

    arcs.push({
      id: `arc:${geneId}`,
      missingGeneId: geneId,
      missingGeneName: bp.missingGeneName,
      woundEpoch: bp.woundEpoch,
      lostOrgan: bp.lostOrgan,
      compensatorGeneIds: liveCompensators,
      organShortName: bp.organShortName,
      detourMechanism: bp.detourMechanism,
      healerGeneId: chosenHealer,
      healerShortName: GENE_SHORT_NAMES[chosenHealer] ?? '代谢自愈',
      repairEpoch,
      repairShortName: bp.repairShortName,
      repairStory: bp.repairStory,
      isRepairedAtCurrentEpoch,
      healingProgress,
      prosthesisKind: bp.prosthesisKind,
    });
  }

  // 2. If dual knockout (glass + rubber), elevate the primary story to reflect twin-wound epic Kintsugi
  const hasDualCore =
    overrides.glass?.mode === 'knocked_out' && overrides.rubber?.mode === 'knocked_out';
  if (hasDualCore && arcs.length >= 2) {
    const glassArc = arcs[0];
    glassArc.lostOrgan = '透明视界 + 弹性韧带双断口';
    glassArc.organShortName = '青铜听诊釜 × 零公差钢骨';
    glassArc.repairShortName = '双轨树脂金缮再生';
    glassArc.repairStory =
      '早产合成树脂同时作为透光穹膜与人工弹性韧带，以双轨液态金缮缝合黑盒盲操与冷血钢骨。';
  }

  // 3. Even with zero knocked-out base materials, check if Aerobic Leap / Enlightenment Breaker / High Debt repair occurred
  if (arcs.length === 0) {
    const leapSnap = run.epochs.find(
      (e) =>
        e.epoch <= revealedEpoch &&
        (e.oxidationEvents.some((o) => o.fork === 'aerobic_leap') ||
          e.enzymeEvents.some((ez) => ez.enzymeId === 'enlightenment_breaker')),
    );
    const activeSnap = run.epochs[revealedEpoch - 1] ?? run.finalEpoch;
    const peakDebt = Math.max(
      activeSnap.debts.eco,
      activeSnap.debts.ali,
      activeSnap.debts.cog,
      activeSnap.debts.vio,
    );
    if (leapSnap || peakDebt >= 45) {
      const isHealed = Boolean(leapSnap);
      arcs.push({
        id: 'arc:oxidation_debt',
        missingGeneId: 'oxidation_debt',
        missingGeneName: '熵债压力',
        woundEpoch: Math.min(revealedEpoch, 3) as EpochNumber,
        lostOrgan: peakDebt >= 65 ? '高燃热力学熵债逼近大氧化红线' : '工业代谢排泄物累积',
        compensatorGeneIds: [],
        organShortName: '工艺迭代与认知缓冲层',
        detourMechanism: '文明以底层传感、医药与电磁工艺缓冲工业排泄物冲击，争取代谢转型窗口。',
        healerGeneId: 'aerobic_detox',
        healerShortName: '有氧呼吸解毒',
        repairEpoch: leapSnap?.epoch ?? null,
        repairShortName: isHealed ? '有氧代谢自愈穹盾' : '待触发有氧解毒跃迁',
        repairStory: isHealed
          ? '实证探索与伦理敬畏共振，将致命氧化毒债转化为负熵代谢养分，护盾完成自愈升维。'
          : '当高实证与共情敬畏并存时，文明可将大氧化毒债转化为“有氧呼吸”负熵自愈。',
        isRepairedAtCurrentEpoch: isHealed,
        healingProgress: isHealed ? 88 : Math.max(25, Math.min(62, Math.round(100 - peakDebt * 0.65))),
        prosthesisKind: 'aerobic_membranes',
      });
    }
  }

  const primaryArc = arcs[0] ?? null;

  // 4. Determine overall Stage, Label, and Imaginative Artwork Override
  let stage: RepairStage = 'intact';
  let stageLabel = '五脉完整 · 稳态代谢';
  let overallHealing = 100;
  let prosthesisKind: ProsthesisVisualKind = 'none';

  if (primaryArc && primaryArc.missingGeneId !== 'oxidation_debt') {
    const woundActive = revealedEpoch >= primaryArc.woundEpoch;
    overallHealing = primaryArc.healingProgress;
    prosthesisKind = woundActive ? primaryArc.prosthesisKind : 'none';

    if (!woundActive) {
      stage = 'intact';
      stageLabel = '断口未至 · 潜伏前夜';
    } else if (primaryArc.isRepairedAtCurrentEpoch && primaryArc.healingProgress >= 72) {
      stage = 'kintsugi_reborn';
      stageLabel = `金缮重生 · 愈合 ${primaryArc.healingProgress}%`;
    } else if (primaryArc.isRepairedAtCurrentEpoch) {
      stage = 'healing';
      stageLabel = `金缮缝合中 · ${primaryArc.healingProgress}%`;
    } else if (primaryArc.compensatorGeneIds.length > 0) {
      stage = 'compensating';
      stageLabel = `异质代偿 · ${primaryArc.healingProgress}%`;
    } else {
      stage = 'wounded';
      stageLabel = `物质断口 · 失衡 ${primaryArc.healingProgress}%`;
    }
  } else if (primaryArc && primaryArc.missingGeneId === 'oxidation_debt') {
    overallHealing = primaryArc.healingProgress;
    prosthesisKind = 'aerobic_membranes';
    stage = primaryArc.isRepairedAtCurrentEpoch ? 'kintsugi_reborn' : 'compensating';
    stageLabel = primaryArc.isRepairedAtCurrentEpoch
      ? `有氧自愈 · ${primaryArc.healingProgress}%`
      : `抗熵代偿 · ${primaryArc.healingProgress}%`;
  }

  // Decide bespoke Wonder artwork override WITHOUT mutating engine archetype!
  // Extreme enzyme lock-in archetypes (iron_fossil_wall, purification_spire, predator_citadel) keep their iconic artworks.
  let artworkOverride: WonderArtworkOverride = null;
  const isEnzymeLockArchetype =
    activeArchetype === 'iron_fossil_wall' ||
    activeArchetype === 'purification_spire' ||
    activeArchetype === 'predator_citadel';

  if (!isEnzymeLockArchetype && primaryArc && primaryArc.missingGeneId !== 'oxidation_debt') {
    const isBioCeramicKnockout =
      primaryArc.missingGeneId === 'steel' ||
      primaryArc.missingGeneId === 'fossil' ||
      primaryArc.missingGeneId === 'copper';

    if (
      (primaryArc.missingGeneId === 'glass' || primaryArc.missingGeneId === 'rubber' || hasDualCore) &&
      primaryArc.isRepairedAtCurrentEpoch &&
      primaryArc.healingProgress >= 64
    ) {
      // Watch the monument literally transform from wounded bronze/hive into a liquid-gold Kintsugi cathedral!
      artworkOverride = 'kintsugi_reborn';
    } else if (isBioCeramicKnockout && revealedEpoch >= primaryArc.woundEpoch) {
      // Imaginative non-metallic / non-fossil white-jade sintered ceramic & crystal-sail monument!
      artworkOverride = 'bio_ceramic_spire';
    } else if (primaryArc.isRepairedAtCurrentEpoch && primaryArc.healingProgress >= 70) {
      artworkOverride = 'kintsugi_reborn';
    }
  }

  // 5. Compute per-epoch repair & compensatory healing power (0..100) for the Recharts thermodynamic chart
  const perEpochRepairPower: number[] = run.epochs.map((snap) => {
    const ep = snap.epoch;
    const baseCrafts =
      (snap.crafts.chemistry + snap.crafts.sensing + snap.crafts.metallurgy + snap.crafts.bioenergy) / 4;
    const hasAerobic =
      snap.oxidationEvents.some((o) => o.fork === 'aerobic_leap') ||
      snap.epigeneticEvents.some((ev) => ev.type === 'aerobic_detox');
    const hasEnlightenment = snap.enzymeEvents.some((ez) => ez.enzymeId === 'enlightenment_breaker');

    let woundLift = 0;
    for (const arc of arcs) {
      if (arc.missingGeneId === 'oxidation_debt') continue;
      if (ep < arc.woundEpoch) continue;
      if (arc.repairEpoch !== null && ep >= arc.repairEpoch) {
        // Kintsugi repair graft triggers a sharp upward healing surge!
        woundLift += 24 + (ep - arc.repairEpoch) * 5;
      } else {
        // Active hypertrophic compensation holds the line
        woundLift += 10 + Math.min(8, (ep - arc.woundEpoch) * 4);
      }
    }

    const raw =
      0.42 * baseCrafts +
      woundLift +
      (hasAerobic ? 22 : 0) +
      (hasEnlightenment ? 16 : 0) +
      (snap.emergentStructure ? 5 : 0);

    return Math.max(8, Math.min(98, Math.round(raw)));
  });

  return {
    stage,
    stageLabel,
    primaryArc,
    arcs,
    compensatingGeneIds: Array.from(compSet),
    overallHealing,
    prosthesisKind,
    artworkOverride,
    perEpochRepairPower,
  };
}
