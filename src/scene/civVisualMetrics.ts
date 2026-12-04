import { BASE_GENES } from '../engine/geneCatalog';
import type { EpochSnapshot, GeneControlState, GeneNode } from '../engine/types';

export type SocialTopology =
  | 'egalitarian_web'
  | 'oligarch_pyramid'
  | 'rigid_hive_grid'
  | 'warband_swarm'
  | 'zealot_ring'
  | 'iron_garrison'
  | 'complacent_drift';

export type AnomalyOrganTarget =
  | 'none'
  | 'chemistry_optics'
  | 'rigid_rail'
  | 'superconductor'
  | 'weapon_spikes'
  | 'iron_curtain'
  | 'purge_rings'
  | 'oxidation';

export interface CausalChainVisual {
  hasAnomaly: boolean;
  /** ① 物质层变化 */
  materialTitle: string;
  materialDetail: string;
  /** ② 异常物理结构（触发社会异变的中介器官） */
  anomalyTitle: string;
  anomalyDetail: string;
  anomalyTarget: AnomalyOrganTarget;
  /** ③ 社会形态层变化（对应 3D 场景中 140 颗活体社会节点的拓扑重构） */
  socialTitle: string;
  socialDetail: string;
  socialTopology: SocialTopology;
  socialColorHex: number;
  /** ④ 文明终态表型 */
  civTitle: string;
  civDetail: string;
  severity: 'healthy' | 'warning' | 'critical';
}

export interface OrganismMorphTargets {
  coreColorHex: number;
  coreEmissiveHex: number;
  coreEmissiveIntensity: number;
  coreRoughness: number;
  coreMetalness: number;
  breathSpeed: number;
  breathAmp: number;
  rigidityFacet: number;
  aggressionSpike: number;
  organicFlow: number;
  metallurgyScale: number;
  chemistryScale: number;
  sensingScale: number;
  emScale: number;
  codingScale: number;
  bioenergyScale: number;
  hasGlassOptics: boolean;
  hasRubberFlex: boolean;
  hasSuperconductorHalo: boolean;
  hasSiliconLattice: boolean;
  hasWeaponSpikes: boolean;
  hasIronCurtainCage: boolean;
  isPurgeTheocracy: boolean;
  oxidationToxicity: number;
  trilemmaX: number;
  trilemmaZ: number;
  epochScale: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * 将确定性的 CIV-BIO EpochSnapshot 映射为 3D 活体文明胚胎的形态发育目标参数
 */
export function computeOrganismMorphTargets(
  snap: EpochSnapshot,
  isGlassKnockedOut: boolean,
  isRubberKnockedOut: boolean,
): OrganismMorphTargets {
  const h = snap.hormones;
  const d = snap.debts;
  const c = snap.crafts;
  const active = new Set(snap.activeGeneIds);
  const pheno = snap.phenotype.id;

  const hasGlassOptics = active.has('glass') && !isGlassKnockedOut;
  // 橡胶在 E2 才自然出现：E1 前工业期不应因“橡胶尚未解锁”而错误渲染刚性齿轨枷锁
  const hasRubberFlex = snap.epoch < 2 ? true : active.has('rubber') && !isRubberKnockedOut;
  const hasSuperconductorHalo = active.has('superconductor');
  const hasSiliconLattice = active.has('silicon');
  const hasWeaponSpikes = active.has('abs_weapon') || h.adr >= 74;
  const hasIronCurtainCage =
    pheno === 'iron_fossil' ||
    snap.epigeneticEvents.some((e) => e.type === 'iron_curtain_seal') ||
    snap.enzymeEvents.some((e) => e.enzymeId === 'iron_unifier');
  const isPurgeTheocracy =
    pheno === 'moral_theocracy' ||
    snap.enzymeEvents.some((e) => e.enzymeId === 'purification_purge');

  const maxDebt = Math.max(d.eco, d.ali, d.cog, d.vio);
  const oxidationToxicity = clamp01((maxDebt - 38) / 50);

  let coreColorHex = 0x2a9d8f;
  let coreEmissiveHex = 0x0f766e;
  let coreEmissiveIntensity = 0.45;
  let coreRoughness = 0.28;
  let coreMetalness = 0.16;

  if (pheno === 'cancer_expansion' || oxidationToxicity >= 0.65) {
    coreColorHex = 0xd94826;
    coreEmissiveHex = 0x991b1b;
    coreEmissiveIntensity = 0.85;
    coreRoughness = 0.28;
    coreMetalness = 0.32;
  } else if (hasIronCurtainCage) {
    coreColorHex = 0x475569;
    coreEmissiveHex = 0x1e293b;
    coreEmissiveIntensity = 0.24;
    coreRoughness = 0.42;
    coreMetalness = 0.86;
  } else if (isPurgeTheocracy) {
    coreColorHex = 0xe9d5ff;
    coreEmissiveHex = 0x7e22ce;
    coreEmissiveIntensity = 0.72;
    coreRoughness = 0.18;
    coreMetalness = 0.35;
  } else if (pheno === 'cold_hive') {
    coreColorHex = 0x64748b;
    coreEmissiveHex = 0x0284c7;
    coreEmissiveIntensity = 0.48;
    coreRoughness = 0.24;
    coreMetalness = 0.78;
  } else if (pheno === 'steel_infant') {
    coreColorHex = 0xd97706;
    coreEmissiveHex = 0xb45309;
    coreEmissiveIntensity = 0.65;
    coreRoughness = 0.3;
    coreMetalness = 0.62;
  } else if (pheno === 'fragile_greenhouse') {
    coreColorHex = 0x7dd3fc;
    coreEmissiveHex = 0x0ea5e9;
    coreEmissiveIntensity = 0.55;
    coreRoughness = 0.12;
    coreMetalness = 0.08;
  } else if (hasSuperconductorHalo) {
    coreColorHex = 0x14b8a6;
    coreEmissiveHex = 0x2dd4bf;
    coreEmissiveIntensity = 0.75;
    coreRoughness = 0.16;
    coreMetalness = 0.45;
  }

  const s = snap.trilemma.sur / 100;
  const e = snap.trilemma.exp / 100;
  const y = snap.trilemma.sym / 100;
  const trilemmaX = e * -0.866 + y * 0.866;
  const trilemmaZ = s * -1.0 + e * 0.5 + y * 0.5;

  return {
    coreColorHex,
    coreEmissiveHex,
    coreEmissiveIntensity,
    coreRoughness,
    coreMetalness,
    breathSpeed: 1.15 + (h.dop / 100) * 1.4 + (h.adr / 100) * 0.9,
    breathAmp: 0.055 + (1 - clamp01(h.cor / 110)) * 0.09 + oxidationToxicity * 0.06,
    rigidityFacet: clamp01((h.cor - 45) / 50),
    aggressionSpike: clamp01((h.adr - 48) / 48) + (active.has('abs_weapon') ? 0.35 : 0),
    organicFlow: clamp01((h.oxy + h.dop) / 160),
    metallurgyScale: 0.65 + (c.metallurgy / 100) * 1.05,
    chemistryScale: 0.6 + (c.chemistry / 100) * 1.15,
    sensingScale: 0.6 + (c.sensing / 100) * 1.1,
    emScale: 0.65 + (c.electromagnetics / 100) * 1.05,
    codingScale: hasSiliconLattice ? 0.95 + (c.coding / 100) * 0.9 : 0.35 + (c.coding / 100) * 0.5,
    bioenergyScale: 0.65 + (c.bioenergy / 100) * 1.0,
    hasGlassOptics,
    hasRubberFlex,
    hasSuperconductorHalo,
    hasSiliconLattice,
    hasWeaponSpikes,
    hasIronCurtainCage,
    isPurgeTheocracy,
    oxidationToxicity,
    trilemmaX,
    trilemmaZ,
    epochScale: 0.78 + snap.epoch * 0.065,
  };
}

/**
 * 推导肉眼可见的 4 阶段因果链（严格对齐 CIV-BIO v1.0 五层发育闭环）：
 * ① 物质 DNA 改变 -> ② 异常物理代偿结构 / 表观门控 / 大氧化危机 -> ③ 3D 社会形态拓扑重构 -> ④ 文明终态表型
 */
export function computeCausalChainVisual(
  snap: EpochSnapshot,
  genes: GeneNode[],
  overrides: Record<string, GeneControlState>,
): CausalChainVisual {
  const geneMap = new Map<string, GeneNode>();
  for (const g of BASE_GENES) geneMap.set(g.id, g);
  for (const g of genes) geneMap.set(g.id, g);

  const knockedNames: string[] = [];
  const injectedNames: string[] = [];
  for (const [id, ov] of Object.entries(overrides)) {
    const g = geneMap.get(id);
    if (!g) continue;
    if (ov.mode === 'knocked_out' && g.category === 'base') {
      knockedNames.push(g.shortName);
    } else if (ov.mode === 'injected') {
      injectedNames.push(g.shortName);
    }
  }
  // 识别额外挂载的自定义异质基因（如案例 6「完美上帝材料」及造物工坊自定义基因）
  for (const g of genes) {
    if (
      g.category === 'custom' &&
      overrides[g.id]?.mode !== 'knocked_out' &&
      !injectedNames.includes(g.shortName)
    ) {
      injectedNames.push(g.shortName);
    }
  }

  const active = new Set(snap.activeGeneIds);
  const noGlass = overrides.glass?.mode === 'knocked_out';
  const noRubber = overrides.rubber?.mode === 'knocked_out';
  const noRubberActive = noRubber && snap.epoch >= 2;
  const hasSupercond = active.has('superconductor');
  const hasCustomSurplus = genes.some(
    (g) => g.category === 'custom' && active.has(g.id) && g.social_props.surplus >= 0.8,
  );
  const hasWeapon = active.has('abs_weapon');
  const hasIronCurtain =
    snap.phenotype.id === 'iron_fossil' ||
    snap.epigeneticEvents.some((e) => e.type === 'iron_curtain_seal') ||
    snap.enzymeEvents.some((e) => e.enzymeId === 'iron_unifier');
  const hasPurge =
    snap.phenotype.id === 'moral_theocracy' ||
    snap.enzymeEvents.some((e) => e.enzymeId === 'purification_purge');
  const hasPredator = snap.enzymeEvents.some((e) => e.enzymeId === 'predator_usurper');
  const hasBreaker = snap.enzymeEvents.some((e) => e.enzymeId === 'enlightenment_breaker');
  const hasMethylation = snap.epigeneticEvents.some((e) => e.type === 'methylation');
  const oxEvent = snap.oxidationEvents[0];
  const maxDebt = Math.max(snap.debts.eco, snap.debts.ali, snap.debts.cog, snap.debts.vio);

  // ① 物质 DNA 层
  let materialTitle = '基准物质基因完备';
  let materialDetail = '玻璃、橡胶、铜缆等基础物理通道均衡畅通';
  if (knockedNames.length > 0 || injectedNames.length > 0 || snap.enzymeEvents.length > 0) {
    const parts: string[] = [];
    if (knockedNames.length > 0) parts.push(`缺失 ${knockedNames.slice(0, 2).join('+')}`);
    if (injectedNames.length > 0) parts.push(`注入 ${injectedNames.slice(0, 2).join('+')}`);
    if (snap.enzymeEvents.length > 0) parts.push(snap.enzymeEvents[0].name);
    materialTitle = parts.join(' · ');
    materialDetail =
      knockedNames.length > 0 && injectedNames.length > 0
        ? '基因缺损与外源异变叠加，触发强烈物理代偿'
        : knockedNames.length > 0
          ? '底层物理供给出现硬缺口，迫使替代器官异常疯长'
          : '超前物质能量直接击穿原有工艺阶梯';
  }

  // ② 异常结构层（物理代偿器官 / 表观沉默 / 大氧化危机 / 变构酶相变）
  let anomalyTitle = '正常均衡器官结构';
  let anomalyDetail = '透明光学复眼 + 弹性韧带顺畅运作，无结构性挤压';
  let anomalyTarget: AnomalyOrganTarget = 'none';
  let hasAnomaly = false;

  if (hasIronCurtain) {
    hasAnomaly = true;
    anomalyTarget = 'iron_curtain';
    anomalyTitle = '异常结构：铁幕甲基化封存笼';
    anomalyDetail = '铁血整合酶收拢黑铁闸刃，永久封存武器并沉默去中心化基因';
  } else if (hasPurge) {
    hasAnomaly = true;
    anomalyTarget = 'purge_rings';
    anomalyTitle = '异常结构：纯化圣环高能辐射';
    anomalyDetail = '绝对善意失去敬畏刹车，转化为高压神权光环熔毁异见与理性';
  } else if (hasPredator) {
    hasAnomaly = true;
    anomalyTarget = 'weapon_spikes';
    anomalyTitle = '异常结构：免疫真空遭铁腕捕食夺舍';
    anomalyDetail = '极度温和缺乏防卫边界，内外强权低成本接管发达物资躯体';
  } else if (hasWeapon) {
    hasAnomaly = true;
    anomalyTarget = 'weapon_spikes';
    anomalyTitle = '异常结构：低门槛黑曜石威慑刺阵';
    anomalyDetail = '进攻收益拉满(+1.0)，毁灭性尖刺突破前工业胚胎表皮';
  } else if (noGlass && noRubberActive) {
    hasAnomaly = true;
    anomalyTarget = 'rigid_rail';
    anomalyTitle = hasMethylation
      ? '异常结构：黑盒齿轨死锁 + 表观甲基化沉默'
      : '异常结构：铜镜黑盒釜 + 刚性齿轨枷锁';
    anomalyDetail = hasMethylation
      ? `秩序皮质醇 ${Math.round(snap.hormones.cor)} 封杀开放信息基因，全城被重型齿轨与黑盒死锁`
      : '同时丧失透明验证与柔韧缓冲，重型钢轨与黑盒高压釜死锁全岛';
  } else if (noRubberActive) {
    hasAnomaly = true;
    anomalyTarget = 'rigid_rail';
    anomalyTitle = '异常结构：全城刚性钢铁齿轨枷锁';
    anomalyDetail = '失去柔性缓冲迫使动力锁死于零容错钢轨，高压化工与冶金代偿肥大';
  } else if (noGlass) {
    hasAnomaly = true;
    anomalyTarget = 'chemistry_optics';
    const hasEarlyPolymer = active.has('polymer');
    anomalyTitle = hasEarlyPolymer
      ? '异常结构：黑盒高压釜 + 提前解锁合成树脂'
      : '异常结构：巨型铜镜阵 + 黑盒高压釜';
    anomalyDetail = hasEarlyPolymer
      ? '缺口压强肥大传感与高压化工，提前击穿工程高分子门槛，但观测仍偏黑盒'
      : '化学反应被迫关进不透明青铜黑盒，观测被稀缺天然水晶与铜镜垄断';
  } else if (hasBreaker) {
    hasAnomaly = true;
    anomalyTarget = 'superconductor';
    anomalyTitle = '奇点结构：破壁启蒙工艺跃迁';
    anomalyDetail = '高实证多巴胺撞破极端需求缺口瓶颈，核心工艺瞬间跃升 +25';
  } else if (hasSupercond || hasCustomSurplus) {
    hasAnomaly = true;
    anomalyTarget = 'superconductor';
    anomalyTitle = hasCustomSurplus
      ? '异常结构：全能材料零压强溢流'
      : '异常结构：零阻超导圣环过剩溢流';
    anomalyDetail = '无限盈余挤死重工磨砺与秩序防卫，正滑向捕食或纯化清洗临界点';
  } else if (oxEvent) {
    const isHealthyLeap = oxEvent.fork === 'aerobic_leap';
    hasAnomaly = !isHealthyLeap;
    anomalyTarget = isHealthyLeap ? 'none' : 'oxidation';
    anomalyTitle =
      isHealthyLeap
        ? '有氧跃迁：大氧化解毒代谢重构'
        : oxEvent.fork === 'external_control'
          ? '异常结构：大氧化改世强控转嫁'
          : '异常结构：大氧化毒化崩溃外膜沸腾';
    anomalyDetail = oxEvent.summary;
  } else if (maxDebt >= 68) {
    hasAnomaly = true;
    anomalyTarget = 'oxidation';
    anomalyTitle = '异常结构：大氧化熵债外膜沸腾';
    anomalyDetail = '高燃代谢排泄物逼近 80 危机红线，灼烧外周组织';
  } else if (noRubber && snap.epoch < 2) {
    hasAnomaly = false;
    anomalyTarget = 'none';
    anomalyTitle = 'E1 前工业期（橡胶缺口将于 E2 爆发）';
    anomalyDetail = '推进至 E2 机械重工期后，缺失天然橡胶将立刻触发刚性齿轨与蚁巢化';
  } else if (
    knockedNames.length > 0 ||
    injectedNames.some((n) =>
      genes.some((g) => g.shortName === n && active.has(g.id)),
    )
  ) {
    hasAnomaly = true;
    anomalyTarget = 'chemistry_optics';
    anomalyTitle = '异常结构：代偿性工艺器官畸变';
    anomalyDetail = '替补工艺被迫超负荷运转，器官比例严重失衡';
  }

  // ③ 社会形态层（驱动 3D 120 颗活体社会节点拓扑变形！）
  const h = snap.hormones;
  let socialTopology: SocialTopology = 'egalitarian_web';
  let socialTitle = '去中心平权星网';
  let socialDetail = '个体自由互连、透明可验证，共情与探索平衡共存';
  let socialColorHex = 0x5eead4;

  if (hasPurge) {
    socialTopology = 'zealot_ring';
    socialTitle = '狂热纯化圣教阵';
    socialDetail = '善意极化为道德审讯：所有节点面向中心同步朝拜，排斥异端与理性';
    socialColorHex = 0xd8b4fe;
  } else if (hasIronCurtain) {
    socialTopology = 'iron_garrison';
    socialTitle = '铁幕编户兵营阵';
    socialDetail = '自由连接被强行剪断，社会节点锁死在封闭防御同心环内换取止血和平';
    socialColorHex = 0x94a3b8;
  } else if (hasPredator || hasWeapon || h.adr >= 75) {
    socialTopology = 'warband_swarm';
    socialTitle = hasPredator ? '强权夺舍掠夺蜂群' : '暴烈扩张掠夺蜂群';
    socialDetail = hasPredator
      ? '铁腕捕食酶引爆：暴君集团接管发达躯体，社会裂变为武装掠夺簇群'
      : '肾上腺素飙升：社会撕裂为高速冲撞、彼此瞄准的武装簇群';
    socialColorHex = 0xf87171;
  } else if (noRubberActive || (h.cor >= 75 && !noGlass)) {
    socialTopology = 'rigid_hive_grid';
    socialTitle = '零容错刚性蚁群队列';
    socialDetail = `秩序皮质醇 ${Math.round(h.cor)} 锁死社会：节点列成冰冷机械方阵，按节拍步进`;
    socialColorHex = 0x38bdf8;
  } else if (noGlass || h.ser <= 42) {
    socialTopology = 'oligarch_pyramid';
    socialTitle = '黑盒寡头等级金字塔';
    socialDetail = `平权血清素降至 ${Math.round(h.ser)}：工艺与观测被顶层寡头垄断，底层压入剥削环`;
    socialColorHex = 0xfbbf24;
  } else if (snap.phenotype.id === 'fragile_greenhouse' || hasSupercond || hasCustomSurplus) {
    socialTopology = 'complacent_drift';
    socialTitle = '盈余懈怠漂浮温室';
    socialDetail = `秩序皮质醇跌至 ${Math.round(h.cor)}：社会纽带松散漂浮，免疫真空随时诱发夺舍或清洗`;
    socialColorHex = 0x7dd3fc;
  }

  // ④ 文明终态层
  const civTitle = snap.phenotype.name;
  const civDetail = `存续 ${Math.round(snap.trilemma.sur)}% · 表达 ${Math.round(snap.trilemma.exp)}% · 共生 ${Math.round(snap.trilemma.sym)}%`;

  return {
    hasAnomaly,
    materialTitle,
    materialDetail,
    anomalyTitle,
    anomalyDetail,
    anomalyTarget,
    socialTitle,
    socialDetail,
    socialTopology,
    socialColorHex,
    civTitle,
    civDetail,
    severity: snap.phenotype.severity,
  };
}

/**
 * 活体胚胎被神指戳探或异变时的生物诗意低语
 */
export function pickOrganismReaction(
  snap: EpochSnapshot,
  isGlassKnockedOut: boolean,
  isRubberKnockedOut: boolean,
): string {
  const pool: string[] = [];
  if (isGlassKnockedOut) {
    pool.push(
      '无玻璃 → 黑盒高压釜垄断工艺 → 社会迅速坍缩为少数寡头统御的金字塔！',
      '光学透明丧失：普通个体无法验证实验，知识阶层开始高居云端收割底层节点。',
    );
  }
  if (isRubberKnockedOut) {
    pool.push(
      '无橡胶 → 刚性钢轨锁死机动 → 社会节点被迫列队为零容错的冰冷机械蚁群！',
      '缺乏柔性缓冲，任何越线都会全网脱轨——皮质醇秩序正在抹杀个体温情。',
    );
  }
  if (snap.activeGeneIds.includes('superconductor')) {
    pool.push(
      '室温超导圣环涌流 → 生存压力瞬间清零 → 社会纽带松散懈怠，正诱发捕食或纯化剧变！',
    );
  }
  if (snap.activeGeneIds.includes('abs_weapon')) {
    pool.push(
      '低门槛绝对武力 → 进攻远易防御 → 社会撕裂成互相瞄准的猩红掠夺蜂群！',
    );
  }
  if (snap.enzymeEvents.length > 0) {
    const ez = snap.enzymeEvents[0];
    pool.push(`剧烈相变发生！「${ez.name}」强行改写了社会形态与文明走向：${ez.polarityShift}。`);
  }
  if (snap.phenotype.id === 'aerobic_symbiosis') {
    pool.push(
      '均衡物质 → 玻璃复眼与柔韧通道共存 → 去中心平权星网稳健运转，文明处于有氧共生稳态。',
    );
  }
  if (pool.length === 0) {
    pool.push(
      `当前演化链：物质结构正在塑造「${snap.phenotype.name}」的社会形态与文明终态。`,
    );
  }
  return pool[Math.floor(Math.random() * pool.length)];
}
