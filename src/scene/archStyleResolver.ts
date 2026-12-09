import type { EpochNumber, GeneControlState, SimulationRun } from '../engine/types';

export type ArchStyleId =
  | 'iron_obsidian_fortress'
  | 'moral_theocracy_sanctum'
  | 'predator_usurper_hive'
  | 'supercond_levitation_utopia'
  | 'bronze_acoustic_labyrinth'
  | 'cold_steel_honeycomb'
  | 'martial_zen_pagoda'
  | 'canal_astral_dome'
  | 'clockwork_gothic_castle'
  | 'lacquer_organic_sanctuary'
  | 'eco_mycelium_haven'
  | 'photonic_crystal_citadel'
  | 'white_ceramic_tensile'
  | 'oral_megalith_amphitheater'
  | 'nomadic_steppe_yurts'
  | 'terraced_step_ziggurat'
  | 'aeolian_hydro_timber'
  | 'heliostat_brass_pneumatic'
  | 'classical_humanist_atelier'
  | 'earth_e1_kiln_settlement'
  | 'earth_e2_maritime_guild'
  | 'earth_e3_steam_foundry'
  | 'earth_e4_glass_metropolis'
  | 'earth_e5_quantum_garden';

export type LightingMoodId =
  | 'dawn_kiln'
  | 'bright_maritime'
  | 'amber_foundry'
  | 'twilight_cyber'
  | 'gallery_quantum'
  | 'chiaroscuro_bronze'
  | 'obsidian_crimson'
  | 'celestial_azure'
  | 'sacred_ivory'
  | 'jade_astral';

export interface ResolvedArchProfile {
  id: ArchStyleId;
  styleLabel: string;
  socialLabel: string;
  districtLabel: string;
  lightingMood: LightingMoodId;
  accentGlowHex: number;
  roofAccentHex: number;
  wallBaseHex: number;
  hasOligarchicWalls: boolean;
  hasCivicAgora: boolean;
  hasLevitationRings: boolean;
}

export interface ArchResolveInput {
  run: SimulationRun;
  overrides: Record<string, GeneControlState>;
  epoch: EpochNumber;
  isEarthZero: boolean;
}

/**
 * Pure deterministic architectural style resolver.
 * Maps both physical phenotype/hormone emergence AND all 32 historical material knockouts/injections
 * into 24 unmistakable 3D architectural identities with dedicated silhouettes, materials & lighting.
 */
export function resolveArchProfile(input: ArchResolveInput): ResolvedArchProfile {
  const { run, overrides, epoch, isEarthZero } = input;
  const snap = run.epochs[epoch - 1] ?? run.finalEpoch;
  const pheno = snap.phenotype.id;

  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';
  // Respect injection epoch so E2 superconductor stays E1 kiln at E1 -> E2 levitation utopia -> E3+ purge!
  const isInj = (id: string) =>
    overrides[id]?.mode === 'injected' && (overrides[id]?.epoch ?? 1) <= epoch;
  const activeSet = new Set(snap.activeGeneIds);
  const hasGene = (id: string) => !isOut(id) && (activeSet.has(id) || isInj(id));

  // E1–E2 foundational knockouts
  const noCeramic = isOut('ceramic');
  const noAgriculture = isOut('agriculture');
  const noWheel = isOut('wheel');
  const noWriting = isOut('writing');
  const noGlass = isOut('glass');
  const noWillow = isOut('willow') || (isOut('antibiotics') && epoch >= 3);
  const noSteel = isOut('steel');
  const noPaper = isOut('paper');
  const noCompass = isOut('compass');
  const noGunpowder = isOut('gunpowder');
  const noRubber = isOut('rubber');
  const noFossil = isOut('fossil') && epoch >= 2;
  const noNitrogen = isOut('nitrogen') && epoch >= 2;
  const noCopper = isOut('copper');
  const noClockwork = isOut('clockwork') && epoch >= 2;

  // E3 industrial & energy knockouts
  const noSteam = isOut('steam') && epoch >= 3;
  const noElectricity = isOut('electricity') && epoch >= 3;
  const noAviation = isOut('aviation') && epoch >= 3;
  const noRadio = isOut('radio_telegraph') && epoch >= 3;
  const noColdchain = isOut('coldchain') && epoch >= 3;

  // E4–E5 modern & frontier knockouts
  const noSilicon = isOut('silicon') && epoch >= 4;
  const noLateFrontier =
    (isOut('crystal') && epoch >= 2) ||
    (isOut('polymer') && epoch >= 3) ||
    (epoch >= 4 &&
      (isOut('nuclear') ||
        isOut('spaceflight') ||
        isOut('internet') ||
        isOut('crispr'))) ||
    (epoch >= 5 &&
      (isOut('ai_neural') ||
        isOut('quantum') ||
        isOut('biocompute') ||
        isOut('fusion')));

  const hasSupercond = isInj('superconductor') || hasGene('superconductor');
  const manualEnzymesUpToEpoch = run.epochs
    .slice(0, epoch)
    .flatMap((epSnap) => epSnap.enzymeEvents.filter((e) => e.manual));
  const latestManualEnzyme =
    manualEnzymesUpToEpoch[manualEnzymesUpToEpoch.length - 1]?.enzymeId ?? null;

  // 0. Player manual Crossroads / God decrees ALWAYS produce an unmistakable physical 3D metamorphosis
  if (!isEarthZero && latestManualEnzyme) {
    if (latestManualEnzyme === 'iron_unifier') {
      return {
        id: 'iron_obsidian_fortress',
        styleLabel: '黑曜铁幕阶梯堡垒与绯红箭塔',
        socialLabel: '内城高墙与棱堡围合 · 铁血整合高压冻存',
        districtLabel: '黑曜铁幕阶梯掩体与警戒探照哨塔',
        lightingMood: 'obsidian_crimson',
        accentGlowHex: 0xd94832,
        roofAccentHex: 0x8a2c1c,
        wallBaseHex: 0x343a44,
        hasOligarchicWalls: true,
        hasCivicAgora: false,
        hasLevitationRings: false,
      };
    }
    if (latestManualEnzyme === 'purification_purge') {
      return {
        id: 'moral_theocracy_sanctum',
        styleLabel: '白玉穹顶圣坛与烈日金环神殿群',
        socialLabel: '绝对纯洁神权仪轨 · 浮岛同心圣城规训',
        districtLabel: '雪花石膏穹顶圣堂与黄金日轮柱廊',
        lightingMood: 'sacred_ivory',
        accentGlowHex: 0xf4c44e,
        roofAccentHex: 0xdba43b,
        wallBaseHex: 0xebe4d3,
        hasOligarchicWalls: true,
        hasCivicAgora: false,
        hasLevitationRings: true,
      };
    }
    if (latestManualEnzyme === 'predator_usurper') {
      return {
        id: 'predator_usurper_hive',
        styleLabel: '黑金六棱寄生尖塔与赤潮掠夺巢穴',
        socialLabel: '铁腕扩张极权 · 熔裂轨沟压制民居',
        districtLabel: '黑金六角寄生塔与锯齿掠夺尖顶',
        lightingMood: 'obsidian_crimson',
        accentGlowHex: 0xe68a2e,
        roofAccentHex: 0xc26a26,
        wallBaseHex: 0x2c343d,
        hasOligarchicWalls: true,
        hasCivicAgora: false,
        hasLevitationRings: false,
      };
    }
    if (latestManualEnzyme === 'enlightenment_breaker') {
      return {
        id: 'classical_humanist_atelier',
        styleLabel: '阶梯山崖开放议事柱廊与工坊学园',
        socialLabel: '破壁启蒙文艺复兴 · 拆毁行会黑盒与公开辩论广场',
        districtLabel: '阶梯大理石公民广场与灯火书院群',
        lightingMood: 'dawn_kiln',
        accentGlowHex: 0xf6c95b,
        roofAccentHex: 0xc77d48,
        wallBaseHex: 0xe7decb,
        hasOligarchicWalls: false,
        hasCivicAgora: true,
        hasLevitationRings: false,
      };
    }
    if (latestManualEnzyme === 'symbiotic_accord') {
      return {
        id: 'eco_mycelium_haven',
        styleLabel: '翠色运河活体菌丝群落与低熵共生水城',
        socialLabel: '放下强控之锤 · 顺水势公地互助与慢节律自愈',
        districtLabel: '生态运河梯田屋宇与孔明流萤水巷',
        lightingMood: 'jade_astral',
        accentGlowHex: 0x5eead4,
        roofAccentHex: 0x2f7d64,
        wallBaseHex: 0xd7e3d4,
        hasOligarchicWalls: false,
        hasCivicAgora: true,
        hasLevitationRings: false,
      };
    }
  }

  // 0.5. Active SPECULUM singularity mutations visibly reshape 3D world identity
  if (!isEarthZero && isInj('cyanobacteria_core') && epoch >= 4) {
    return {
      id: 'photonic_crystal_citadel',
      styleLabel: '非碳基蓝藻晶簇浮岛与自主逆熵圣环',
      socialLabel: '非碳基主权交接 · 人类栖居恒温生态保护区',
      districtLabel: '蓝藻自主算力尖塔与静谧碳基温室群',
      lightingMood: 'celestial_azure',
      accentGlowHex: 0x38bdf8,
      roofAccentHex: 0x1e6f9f,
      wallBaseHex: 0xd8eef5,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: true,
    };
  }
  if (!isEarthZero && isInj('pheromone_ore')) {
    return {
      id: 'moral_theocracy_sanctum',
      styleLabel: '白玉共情圣坛与纯化共振金环',
      socialLabel: '强制情绪共振 · 绝无街头暴力的窒息道德审查',
      districtLabel: '雪白纯化圣堂与檀香共振柱廊',
      lightingMood: 'sacred_ivory',
      accentGlowHex: 0xf4c44e,
      roofAccentHex: 0xdba43b,
      wallBaseHex: 0xebe4d3,
      hasOligarchicWalls: true,
      hasCivicAgora: false,
      hasLevitationRings: true,
    };
  }
  if (!isEarthZero && isInj('bio_luminescence')) {
    return {
      id: 'eco_mycelium_haven',
      styleLabel: '幽蓝冷光荧光菌丝群落与暗光水城',
      socialLabel: '无火冷光演化 · 潮湿洞穴美学与低熵有机共生',
      districtLabel: '暗光生物荧光菌穹顶与幽蓝水巷',
      lightingMood: 'jade_astral',
      accentGlowHex: 0x38e8d4,
      roofAccentHex: 0x1e6b62,
      wallBaseHex: 0x263a3e,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }
  if (!isEarthZero && isInj('memory_crystal')) {
    return {
      id: 'iron_obsidian_fortress',
      styleLabel: '创伤结晶黑曜堡垒与代际痛觉碑林',
      socialLabel: '根治代际失忆 · 先辈剧痛永久锁死后代脚步',
      districtLabel: '记忆结晶高墙与戒慎铁幕活化石',
      lightingMood: 'obsidian_crimson',
      accentGlowHex: 0xd94832,
      roofAccentHex: 0x7b3328,
      wallBaseHex: 0x383c48,
      hasOligarchicWalls: true,
      hasCivicAgora: false,
      hasLevitationRings: false,
    };
  }

  const hasAbsWeapon = isInj('abs_weapon') || pheno === 'iron_fossil' || pheno === 'steel_infant';
  const hasPredatorUsurpation =
    pheno === 'cancer_expansion' ||
    run.epochs
      .slice(0, epoch)
      .some((epSnap) => epSnap.enzymeEvents.some((e) => e.enzymeId === 'predator_usurper'));
  const hasPolymerKintsugi = noGlass && hasGene('polymer') && epoch >= 3;

  // 1. Iron Curtain Obsidian Fortress (Absolute Weapon or Iron Fossil phenotype)
  if (!isEarthZero && hasAbsWeapon) {
    return {
      id: 'iron_obsidian_fortress',
      styleLabel: '黑曜铁幕阶梯堡垒与绯红箭塔',
      socialLabel: '内城高墙与棱堡围合 · 高压冻存阶层隔离',
      districtLabel: '黑曜铁幕阶梯掩体与警戒哨塔',
      lightingMood: 'obsidian_crimson',
      accentGlowHex: 0xd94832,
      roofAccentHex: 0x8a2c1c,
      wallBaseHex: 0x343a44,
      hasOligarchicWalls: true,
      hasCivicAgora: false,
      hasLevitationRings: false,
    };
  }

  // 2. Moral Theocracy Sanctum (Purification Purge / Moral Theocracy phenotype)
  if (!isEarthZero && pheno === 'moral_theocracy') {
    return {
      id: 'moral_theocracy_sanctum',
      styleLabel: '白玉穹顶圣坛与烈日金环神殿群',
      socialLabel: '绝对纯洁神权仪轨 · 同心环状圣城规训',
      districtLabel: '雪花石膏穹顶圣堂与黄金日轮柱廊',
      lightingMood: 'sacred_ivory',
      accentGlowHex: 0xf4c44e,
      roofAccentHex: 0xdba43b,
      wallBaseHex: 0xebe4d3,
      hasOligarchicWalls: true,
      hasCivicAgora: false,
      hasLevitationRings: true,
    };
  }

  // 3. Predator Usurper Hive (Predator Usurper enzyme or cancer_expansion — e.g. God Material E3+ reversal)
  if (!isEarthZero && hasPredatorUsurpation) {
    return {
      id: 'predator_usurper_hive',
      styleLabel: '黑金六棱寄生尖塔与破壳夺舍巢穴',
      socialLabel: '掠夺者极权接管 · 武装尖塔压制废墟穹顶',
      districtLabel: '黑金六角寄生塔与锯齿掠夺尖顶',
      lightingMood: 'obsidian_crimson',
      accentGlowHex: 0xe68a2e,
      roofAccentHex: 0xc26a26,
      wallBaseHex: 0x2c343d,
      hasOligarchicWalls: true,
      hasCivicAgora: false,
      hasLevitationRings: false,
    };
  }

  // 4. Superconductor Levitation Utopia (Fragile Greenhouse or active Superconductor before purge)
  if (!isEarthZero && (pheno === 'fragile_greenhouse' || hasSupercond)) {
    return {
      id: 'supercond_levitation_utopia',
      styleLabel: '磁浮悬浮蓝晶尖塔与黄金超导浮环',
      socialLabel: '零损耗丰裕温室 · 悬浮空中廊桥与无压共识',
      districtLabel: '磁浮悬空水晶楼阁与迈斯纳金环',
      lightingMood: 'celestial_azure',
      accentGlowHex: 0x38bdf8,
      roofAccentHex: 0x2e8bc0,
      wallBaseHex: 0xdcebf2,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: true,
    };
  }

  // 5. Cold Steel Honeycomb (No Rubber or Cold Hive phenotype)
  if (!isEarthZero && ((noRubber && epoch >= 2) || pheno === 'cold_hive')) {
    return {
      id: 'cold_steel_honeycomb',
      styleLabel: '90°正交冷钢轨与六角粗野主义蜂巢巨构',
      socialLabel: '绝对正交轨序 · 零容错标准化冷钢蜂巢',
      districtLabel: '冷钢六角蜂巢公寓与高架齿轨廊道',
      lightingMood: 'twilight_cyber',
      accentGlowHex: 0x7cb5d2,
      roofAccentHex: 0x7e92a6,
      wallBaseHex: 0x525e6b,
      hasOligarchicWalls: noGlass,
      hasCivicAgora: false,
      hasLevitationRings: false,
    };
  }

  // 6. Dark Bronze Acoustic Labyrinth (No Glass — opaque vaulted resonance domes & kintsugi gold)
  if (!isEarthZero && noGlass) {
    return {
      id: 'bronze_acoustic_labyrinth',
      styleLabel: hasPolymerKintsugi
        ? '黑青铜声学圆穹与金缮发光修复环'
        : '哑光黑青铜无窗听诊圆殿与共振铜鼓楼',
      socialLabel: '密室师徒口传 · 声波共振与高墙寡头隔离',
      districtLabel: hasPolymerKintsugi
        ? '金缮树脂修补青铜穹殿（缺玻璃代偿）'
        : '无窗黑铜声学圆屋与铜铃反射穹顶',
      lightingMood: 'chiaroscuro_bronze',
      accentGlowHex: hasPolymerKintsugi ? 0xf6c94d : 0xd99b38,
      roofAccentHex: hasPolymerKintsugi ? 0xf2c252 : 0xb5843c,
      wallBaseHex: 0x453e35,
      hasOligarchicWalls: true,
      hasCivicAgora: false,
      hasLevitationRings: hasPolymerKintsugi,
    };
  }

  // 7. Martial Zen Pagoda (No Medicine / Willow or Antibiotics knocked out)
  if (!isEarthZero && noWillow) {
    return {
      id: 'martial_zen_pagoda',
      styleLabel: '重檐挑角飞檐禅院与金脉吐纳宝塔',
      socialLabel: '灵肉内观苦修 · 阶梯山林道场与呼吸节律社区',
      districtLabel: '砂岩飞檐重楼与暖灯禅修阁（无医药）',
      lightingMood: 'dawn_kiln',
      accentGlowHex: 0xf4c452,
      roofAccentHex: 0x7c4831,
      wallBaseHex: 0xdac7a4,
      hasOligarchicWalls: false,
      hasCivicAgora: false,
      hasLevitationRings: true,
    };
  }

  // 8. Lacquer Organic Sanctuary (No Ceramic)
  if (!isEarthZero && noCeramic) {
    return {
      id: 'lacquer_organic_sanctuary',
      styleLabel: '朱漆曲檐木构阁楼与金脊活漆圆亭',
      socialLabel: '器物生漆匠作 · 轻质编织院落与有机循环街坊',
      districtLabel: '朱砂生漆飞檐木阁（无陶器代偿）',
      lightingMood: 'dawn_kiln',
      accentGlowHex: 0xe6a842,
      roofAccentHex: 0xd4a046,
      wallBaseHex: 0x993022,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  // 9. Canal Astral Dome (No Compass — Continental Star-Gazing Canal Empire)
  if (!isEarthZero && noCompass) {
    return {
      id: 'canal_astral_dome',
      styleLabel: '铜绿星象穹顶观台与青砖运河水阁',
      socialLabel: '外海迷雾封锁 · 内陆大运河漕运与星轨定疆',
      districtLabel: '白石青铜星穹屋与运河拱廊（无罗盘）',
      lightingMood: 'jade_astral',
      accentGlowHex: 0x47b5a6,
      roofAccentHex: 0x3b8c80,
      wallBaseHex: 0xd8d1c2,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  // 10. Clockwork Gothic Castle (No Gunpowder)
  if (!isEarthZero && noGunpowder && epoch >= 2) {
    return {
      id: 'clockwork_gothic_castle',
      styleLabel: '哥特陡坡青石城堡、尖锥哨塔与黄铜钟楼',
      socialLabel: '骑士城堡永存 · 行会发条契约与精密城邦自治',
      districtLabel: '陡坡青石板尖顶堡与黄铜发条屋（无火药）',
      lightingMood: 'bright_maritime',
      accentGlowHex: 0xd9a441,
      roofAccentHex: 0x384b5c,
      wallBaseHex: 0xc2b6a0,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  // 11. Eco Mycelium Haven (Low Consumption: No Fossil / No Nitrogen)
  if (!isEarthZero && (noFossil || noNitrogen)) {
    return {
      id: 'eco_mycelium_haven',
      styleLabel: '翡翠生态菌丝穹顶与低耗林间风轮村落',
      socialLabel: '去高燃低熵蛰伏 · 森林共生圆穹与风帆储能社区',
      districtLabel: '活体翡翠生态圆穹与林木廊亭（低耗蛰伏）',
      lightingMood: 'jade_astral',
      accentGlowHex: 0x52c48c,
      roofAccentHex: 0x2f8760,
      wallBaseHex: 0xc7d9cb,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  // 12. Photonic Crystal Citadel (No Copper or No Silicon in late eras)
  if (!isEarthZero && (noCopper || noSilicon)) {
    return {
      id: 'photonic_crystal_citadel',
      styleLabel: '冰蓝六角折射棱镜塔与全光波导晶簇',
      socialLabel: '脱铜脱硅光脑网络 · 零热阻透明晶格城邦',
      districtLabel: '冰蓝六角晶体棱镜楼与折射尖针',
      lightingMood: 'celestial_azure',
      accentGlowHex: 0x67d4f0,
      roofAccentHex: 0x2d86b0,
      wallBaseHex: 0x99cce0,
      hasOligarchicWalls: false,
      hasCivicAgora: false,
      hasLevitationRings: true,
    };
  }

  // 13. White Ceramic Tensile City (No Steel — porcelain honeycomb vaults & tensioned sails)
  if (!isEarthZero && noSteel) {
    return {
      id: 'white_ceramic_tensile',
      styleLabel: '白陶蜂窝轻骨拱殿与晶纤张拉帆塔',
      socialLabel: '去铁轻骨营造 · 不锈白陶晶格与空中索桥街坊',
      districtLabel: '烧结白陶六角轻骨塔与张拉帆棚（无钢铁）',
      lightingMood: 'sacred_ivory',
      accentGlowHex: 0xecc45c,
      roofAccentHex: 0x9ec9d6,
      wallBaseHex: 0xf0ebe1,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  // 14. Oral Megalith Amphitheater (No Writing or No Paper — stone sonic rings & mnemonic monoliths)
  if (!isEarthZero && (noWriting || noPaper)) {
    return {
      id: 'oral_megalith_amphitheater',
      styleLabel: '巨石声律环阶剧场与青铜铭碑殿',
      socialLabel: noWriting
        ? '无字口传仪典 · 环状声律石阵与长老咏史剧场'
        : '无纸高墙秘藏 · 碑刻钟楼合唱与声纹记忆库',
      districtLabel: '阶梯巨石剧场鼓楼与青铜声律碑（无文字/纸印）',
      lightingMood: 'dawn_kiln',
      accentGlowHex: 0xe8b24c,
      roofAccentHex: 0x9c6c3b,
      wallBaseHex: 0xd1c2a8,
      hasOligarchicWalls: noPaper,
      hasCivicAgora: !noPaper,
      hasLevitationRings: false,
    };
  }

  // 15. Nomadic Steppe Yurts (No Agriculture — portable felt-dome encampments & grazing meadows)
  if (!isEarthZero && noAgriculture) {
    return {
      id: 'nomadic_steppe_yurts',
      styleLabel: '逐草游牧毡顶穹帐与环火可迁营盘',
      socialLabel: '无定居粮仓 · 流动牧群联邦与低密度草原营环',
      districtLabel: '白毡朱顶游牧圆帐与篝火议事环（无农耕）',
      lightingMood: 'dawn_kiln',
      accentGlowHex: 0xf29f4b,
      roofAccentHex: 0xb85233,
      wallBaseHex: 0xebe2d0,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  // 16. Terraced Step Ziggurat (No Wheel — stepped mountain terraces, cableways & inland barges)
  if (!isEarthZero && noWheel) {
    return {
      id: 'terraced_step_ziggurat',
      styleLabel: '阶梯石砌山城神庙与高架索道栈阁',
      socialLabel: '无车舆平道 · 立体阶梯街区与内河驳船物流网',
      districtLabel: '三层退台石砌山城神庙与索道木塔（无轮轴）',
      lightingMood: 'bright_maritime',
      accentGlowHex: 0xdca446,
      roofAccentHex: 0x996b47,
      wallBaseHex: 0xd4c3a4,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  // 17. Aeolian Hydro Timber (No Steam / No Clockwork / No Coldchain — clean windmill & tidal guilds)
  if (!isEarthZero && (noSteam || noClockwork || noColdchain)) {
    return {
      id: 'aeolian_hydro_timber',
      styleLabel: '巨型风帆水轮木构工坊与日晷节律广场',
      socialLabel: noClockwork
        ? '自然潮汐历法 · 慢节律手艺行会与日晷街坊'
        : noColdchain
          ? '分散农渔乡城 · 应季市集与低密度仓储村落'
          : '零黑烟风帆水力工坊 · 清洁机械协作街区',
      districtLabel: '白石木构风帆工坊与水轮塔楼（无蒸汽/钟表/冷链）',
      lightingMood: 'bright_maritime',
      accentGlowHex: 0xebb54e,
      roofAccentHex: 0x8f5b3c,
      wallBaseHex: 0xd9cbb2,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  // 18. Heliostat Brass Pneumatic (No Electricity / No Radio / No Aviation — brass tubes, airships & solar mirrors)
  if (!isEarthZero && (noElectricity || noRadio || noAviation)) {
    return {
      id: 'heliostat_brass_pneumatic',
      styleLabel: '黄铜气动管网楼阁与日光反射定日镜塔',
      socialLabel: noElectricity
        ? '无高压电网 · 地下气压动力管与定日镜光路城市'
        : noAviation
          ? '巨型飞艇浮空港与跨海石桥 · 慢速高空航路'
          : '地下铜缆交换机房与信号灯塔 · 物理连线城邦',
      districtLabel: '红砖黄铜气动塔楼与定日镜尖顶（无电力/无线电/航空）',
      lightingMood: 'amber_foundry',
      accentGlowHex: 0xf4b64e,
      roofAccentHex: 0xc28a38,
      wallBaseHex: 0xb87454,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  // 19. Classical Humanist Atelier (Late-era frontier knockout: no Quantum / AI / Internet / Spaceflight / Nuclear / Fusion / CRISPR / BioCompute / Polymer / Crystal)
  if (!isEarthZero && noLateFrontier) {
    const frontierDetail = isOut('spaceflight')
      ? '深海潜航圆穹与经典砖石观测阁（无航天）'
      : isOut('internet')
        ? '离散局域书院高塔与古典通讯阁（无互联网）'
        : isOut('ai_neural')
          ? '人类手艺工坊与纸库学院殿堂（无人工智能）'
          : isOut('quantum')
            ? '经典硅算力砖玻大厦与实用工坊（无量子计算）'
            : isOut('nuclear') || isOut('fusion')
              ? '地热潮汐清洁能源圆阁与低噪街区（无核能/核聚变）'
              : '原生林地经典人文砖石学院街区（当代分支缺位）';
    return {
      id: 'classical_humanist_atelier',
      styleLabel: '古典人文砖石学院与地热手艺工坊群',
      socialLabel: '去超算/去轨道稳态 · 人类尺度手艺工坊与原生街区',
      districtLabel: frontierDetail,
      lightingMood: isOut('nuclear') || isOut('fusion') || isOut('crispr') ? 'jade_astral' : 'twilight_cyber',
      accentGlowHex: 0xf2ba5c,
      roofAccentHex: 0x8f553c,
      wallBaseHex: 0xc9bcab,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  // 20–24. Earth 0 & Balanced Historical Era Progression (E1 -> E5 unmistakable silhouette leaps!)
  const oligarchicStress = snap.hormones.cor >= 80;

  if (epoch === 1) {
    return {
      id: 'earth_e1_kiln_settlement',
      styleLabel: '红陶圆窑泥屋、茅草锥顶与轴心石坛',
      socialLabel: '早期定居农耕聚落 · 火土制陶与广场集市',
      districtLabel: '红陶圆形窑屋与土坯圆顶聚落',
      lightingMood: 'dawn_kiln',
      accentGlowHex: 0xf4b04e,
      roofAccentHex: 0xb85e38,
      wallBaseHex: 0xd6b089,
      hasOligarchicWalls: false,
      hasCivicAgora: true,
      hasLevitationRings: false,
    };
  }

  if (epoch === 2) {
    return {
      id: 'earth_e2_maritime_guild',
      styleLabel: '红瓦坡顶行会石屋、拱廊货栈与海贸彩篷',
      socialLabel: '大航海开放商港 · 平权行会街坊与彩篷集市',
      districtLabel: '红瓦人字坡顶石砌行会街坊',
      lightingMood: 'bright_maritime',
      accentGlowHex: 0xebb24d,
      roofAccentHex: 0xb05336,
      wallBaseHex: 0xd4c2a3,
      hasOligarchicWalls: oligarchicStress,
      hasCivicAgora: !oligarchicStress,
      hasLevitationRings: false,
    };
  }

  if (epoch === 3) {
    return {
      id: 'earth_e3_steam_foundry',
      styleLabel: '红砖锯齿坡顶蒸汽厂房与高耸圆柱铁烟囱',
      socialLabel: '电气蒸汽工业大城 · 炉火工坊与轨道交通枢纽',
      districtLabel: '红砖蒸汽厂房与铸铁圆柱烟囱',
      lightingMood: 'amber_foundry',
      accentGlowHex: 0xff9d3d,
      roofAccentHex: 0x3e4652,
      wallBaseHex: 0xb55d45,
      hasOligarchicWalls: oligarchicStress,
      hasCivicAgora: !oligarchicStress,
      hasLevitationRings: false,
    };
  }

  if (epoch === 4) {
    return {
      id: 'earth_e4_glass_metropolis',
      styleLabel: '退台玻璃幕墙摩天楼、通信圆穹与光纤大道',
      socialLabel: '硅基全球互联都会 · 实证科研与立体交通网',
      districtLabel: '退台现代玻璃幕墙大厦与通讯塔冠',
      lightingMood: 'twilight_cyber',
      accentGlowHex: 0xf7ca6a,
      roofAccentHex: 0x456275,
      wallBaseHex: 0x8ea9b8,
      hasOligarchicWalls: oligarchicStress,
      hasCivicAgora: false,
      hasLevitationRings: false,
    };
  }

  return {
    id: 'earth_e5_quantum_garden',
    styleLabel: '退台空中生态花园、量子光环天冠与水晶尖塔',
    socialLabel: '高通量量子互联 · 生态天台穹顶与有氧稳态共生',
    districtLabel: '量子光环生态摩天楼与空中花园穹顶',
    lightingMood: 'gallery_quantum',
    accentGlowHex: 0x56d2ec,
    roofAccentHex: 0x3a6478,
    wallBaseHex: 0x9ab5c2,
    hasOligarchicWalls: oligarchicStress,
    hasCivicAgora: false,
    hasLevitationRings: true,
  };
}
