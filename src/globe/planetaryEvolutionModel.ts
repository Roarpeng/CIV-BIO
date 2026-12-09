import type { ChaosMirrorModel } from '../engine/chaosMirrorEngine';
import { EPOCH_META } from '../engine/geneCatalog';
import type { EpochNumber, GeneControlState, SimulationRun } from '../engine/types';
import type { ArchStyleId } from '../scene/archStyleResolver';
import {
  CONTINENTAL_REGIONS,
  type ContinentalRegionDef,
} from './earthGeography';

export type PlanetaryOrbitalTier =
  | 'none'
  | 'satellites'
  | 'ring_network'
  | 'dyson_halo'
  | 'deep_sea_grid'
  | 'iron_shield';

export type PlanetaryArcKind =
  | 'silk_trail'
  | 'maritime'
  | 'rail_grid'
  | 'fiber_air'
  | 'orbital_beam'
  | 'bio_corridor';

export interface PlanetaryPalette {
  oceanDeepHex: string;
  oceanShallowHex: string;
  landLushHex: string;
  landTemperateHex: string;
  landAridHex: string;
  landHighlandHex: string;
  iceHex: string;
  atmosphereGlowHex: string;
  cloudTintHex: string;
  cloudOpacity: number;
  hazeIntensity: number;
  cityLightHex: string;
  cityLightSecondaryHex: string;
  cityLightIntensity: number;
  iceCapScale: number; // 0.45..1.35
  desertification: number; // 0..1
  corridorStyle: 'organic' | 'orthogonal' | 'acoustic_rings' | 'bio_veins' | 'fortress_hex';
}

export interface PlanetaryArc {
  id: string;
  fromId: ContinentalRegionDef['id'];
  toId: ContinentalRegionDef['id'];
  fromLat: number;
  fromLon: number;
  toLat: number;
  toLon: number;
  kind: PlanetaryArcKind;
  label: string;
  colorHex: string;
  altitude: number;
}

export interface RegionalCivState {
  id: ContinentalRegionDef['id'];
  name: string;
  shortName: string;
  geoTag: string;
  lat: number;
  lon: number;
  populationBillions: number;
  populationLabel: string;
  urbanizationPct: number;
  cityLightWeight: number;
  statusTone: 'healthy' | 'tense' | 'mutant';
  statusLabel: string;
  wonderName: string;
  chronicleNote: string;
  accentHex: string;
}

export interface PlanetaryMetrics {
  populationBillions: number;
  populationLabel: string;
  tempAnomalyC: number;
  tempAnomalyLabel: string;
  urbanizationPct: number;
  connectivityPct: number;
  kardashevIndex: number;
  biosphereIntegrityPct: number;
  orbitalTier: PlanetaryOrbitalTier;
  orbitalLabel: string;
}

export interface PlanetaryComparisonDelta {
  populationDeltaPct: number;
  tempDeltaC: number;
  connectivityDeltaPct: number;
  kardashevDelta: number;
  divergencePct: number;
  verdict: string;
}

export interface PlanetaryState {
  isEarthZero: boolean;
  epoch: EpochNumber;
  eraName: string;
  eraSpan: string;
  civilizationName: string;
  archStyleId: ArchStyleId;
  archStyleLabel: string;
  phenotypeName: string;
  palette: PlanetaryPalette;
  metrics: PlanetaryMetrics;
  regions: RegionalCivState[];
  arcs: PlanetaryArc[];
  activeGeneCount: number;
  knockedOutGenes: string[];
  injectedGenes: string[];
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

export function formatPopulationZh(billions: number): string {
  if (billions < 0.1) {
    return `${Math.round(billions * 1000)} 万`;
  }
  const yi = billions * 10; // 1 billion = 10 亿
  if (yi < 10) {
    return `${round1(yi)} 亿`;
  }
  return `${round1(yi)} 亿`;
}

function isKnockedOut(overrides: Record<string, GeneControlState>, id: string): boolean {
  return overrides[id]?.mode === 'knocked_out';
}

function isInjected(overrides: Record<string, GeneControlState>, id: string): boolean {
  return overrides[id]?.mode === 'injected';
}

function resolvePlanetaryPalette(params: {
  epoch: EpochNumber;
  archStyleId: ArchStyleId;
  overrides: Record<string, GeneControlState>;
  ecoDebt: number;
  vioDebt: number;
  tempAnomalyC: number;
  isEarthZero: boolean;
}): PlanetaryPalette {
  const { epoch, archStyleId, overrides, ecoDebt, vioDebt, tempAnomalyC, isEarthZero } = params;

  const noGlass = !isEarthZero && isKnockedOut(overrides, 'glass');
  const noRubber = !isEarthZero && isKnockedOut(overrides, 'rubber');
  const noFossil = !isEarthZero && isKnockedOut(overrides, 'fossil');
  const hasSupercond = !isEarthZero && isInjected(overrides, 'superconductor');
  const hasWeapon = !isEarthZero && isInjected(overrides, 'abs_weapon');
  const hasCyano = !isEarthZero && isInjected(overrides, 'cyanobacteria_core');

  const baseLightIntensity = [0.22, 0.42, 0.68, 0.92, 1.12][epoch - 1];
  const desertification = clamp(
    0.16 + (ecoDebt / 100) * 0.44 + Math.max(0, tempAnomalyC - 1.2) * 0.12 - (noFossil ? 0.12 : 0),
    0.08,
    0.85,
  );
  const iceCapScale = clamp(1.06 - tempAnomalyC * 0.14, 0.42, 1.32);

  if (hasCyano && epoch >= 4) {
    return {
      oceanDeepHex: '#042630',
      oceanShallowHex: '#0E6B74',
      landLushHex: '#187B70',
      landTemperateHex: '#259B8C',
      landAridHex: '#33756F',
      landHighlandHex: '#4FA39A',
      iceHex: '#C7F9F4',
      atmosphereGlowHex: '#2DD4BF',
      cloudTintHex: '#BFFCF5',
      cloudOpacity: 0.46,
      hazeIntensity: 0.28,
      cityLightHex: '#5EEAD4',
      cityLightSecondaryHex: '#99F6E4',
      cityLightIntensity: baseLightIntensity * 1.15,
      iceCapScale: 0.96,
      desertification: 0.1,
      corridorStyle: 'bio_veins',
    };
  }

  if (hasWeapon || archStyleId === 'iron_obsidian_fortress' || vioDebt >= 75) {
    return {
      oceanDeepHex: '#0E121B',
      oceanShallowHex: '#222836',
      landLushHex: '#363532',
      landTemperateHex: '#4C4640',
      landAridHex: '#6F4A3A',
      landHighlandHex: '#5A5554',
      iceHex: '#B6B9C4',
      atmosphereGlowHex: '#E06246',
      cloudTintHex: '#C4B3A9',
      cloudOpacity: 0.48,
      hazeIntensity: 0.56,
      cityLightHex: '#F97316',
      cityLightSecondaryHex: '#EF4444',
      cityLightIntensity: baseLightIntensity * 0.95,
      iceCapScale: clamp(iceCapScale + 0.08, 0.55, 1.3),
      desertification: clamp(desertification + 0.25, 0.35, 0.88),
      corridorStyle: 'fortress_hex',
    };
  }

  if (archStyleId === 'moral_theocracy_sanctum' || (hasSupercond && epoch >= 3)) {
    return {
      oceanDeepHex: '#101B36',
      oceanShallowHex: '#26447A',
      landLushHex: '#4D6B68',
      landTemperateHex: '#8E8B7C',
      landAridHex: '#C2B495',
      landHighlandHex: '#DAD4C4',
      iceHex: '#F8FAFC',
      atmosphereGlowHex: '#E9C46A',
      cloudTintHex: '#F7F3E8',
      cloudOpacity: 0.34,
      hazeIntensity: 0.16,
      cityLightHex: '#FEF3C7',
      cityLightSecondaryHex: '#93C5FD',
      cityLightIntensity: baseLightIntensity * 1.18,
      iceCapScale: 1.0,
      desertification: 0.22,
      corridorStyle: 'acoustic_rings',
    };
  }

  if (archStyleId === 'supercond_levitation_utopia' || archStyleId === 'photonic_crystal_citadel') {
    return {
      oceanDeepHex: '#08203E',
      oceanShallowHex: '#155E8A',
      landLushHex: '#236C5B',
      landTemperateHex: '#4E8673',
      landAridHex: '#9A8E6E',
      landHighlandHex: '#9BB5C6',
      iceHex: '#E6F6FF',
      atmosphereGlowHex: '#38BDF8',
      cloudTintHex: '#E8F7FF',
      cloudOpacity: 0.36,
      hazeIntensity: 0.14,
      cityLightHex: '#7DD3FC',
      cityLightSecondaryHex: '#FDE68A',
      cityLightIntensity: baseLightIntensity * 1.2,
      iceCapScale: 1.02,
      desertification: 0.15,
      corridorStyle: 'organic',
    };
  }

  if (noRubber || archStyleId === 'cold_steel_honeycomb') {
    return {
      oceanDeepHex: '#0A1828',
      oceanShallowHex: '#1B3A54',
      landLushHex: '#354F52',
      landTemperateHex: '#52656D',
      landAridHex: '#7C7A72',
      landHighlandHex: '#8A96A3',
      iceHex: '#DCE6F0',
      atmosphereGlowHex: '#7FA8CE',
      cloudTintHex: '#CBD8E6',
      cloudOpacity: 0.42,
      hazeIntensity: 0.32,
      cityLightHex: '#BAE6FD',
      cityLightSecondaryHex: '#E2E8F0',
      cityLightIntensity: baseLightIntensity * 1.04,
      iceCapScale,
      desertification: clamp(desertification + 0.08, 0.15, 0.72),
      corridorStyle: 'orthogonal',
    };
  }

  if (noGlass || archStyleId === 'bronze_acoustic_labyrinth') {
    return {
      oceanDeepHex: '#0C1D2E',
      oceanShallowHex: '#1F4B60',
      landLushHex: '#3A5E42',
      landTemperateHex: '#6F7248',
      landAridHex: '#B68854',
      landHighlandHex: '#9D7B58',
      iceHex: '#EFE8D8',
      atmosphereGlowHex: '#EAB668',
      cloudTintHex: '#F4E6CE',
      cloudOpacity: 0.38,
      hazeIntensity: 0.26,
      cityLightHex: '#F59E0B',
      cityLightSecondaryHex: '#FDE68A',
      cityLightIntensity: baseLightIntensity * 1.06,
      iceCapScale,
      desertification: clamp(desertification + 0.05, 0.16, 0.65),
      corridorStyle: 'acoustic_rings',
    };
  }

  if (noFossil || archStyleId === 'eco_mycelium_haven' || archStyleId === 'aeolian_hydro_timber') {
    return {
      oceanDeepHex: '#072434',
      oceanShallowHex: '#146273',
      landLushHex: '#1D6B44',
      landTemperateHex: '#3B8A56',
      landAridHex: '#9B9462',
      landHighlandHex: '#6A8374',
      iceHex: '#EBF8FA',
      atmosphereGlowHex: '#34D399',
      cloudTintHex: '#E6F9F3',
      cloudOpacity: 0.35,
      hazeIntensity: 0.1,
      cityLightHex: '#6EE7B7',
      cityLightSecondaryHex: '#FDE68A',
      cityLightIntensity: baseLightIntensity * 0.88,
      iceCapScale: clamp(iceCapScale + 0.1, 0.8, 1.3),
      desertification: clamp(desertification - 0.1, 0.08, 0.42),
      corridorStyle: 'bio_veins',
    };
  }

  // Earth-0 realistic astronomical palette (deep ocean, rich emerald/ochre continents, crisp azure rim)
  return {
    oceanDeepHex: '#082042',
    oceanShallowHex: '#145388',
    landLushHex: '#25603E',
    landTemperateHex: '#4E7D4A',
    landAridHex: '#B89B6A',
    landHighlandHex: '#8E8475',
    iceHex: '#EEF5FA',
    atmosphereGlowHex: '#4FA8F5',
    cloudTintHex: '#F1F6FC',
    cloudOpacity: 0.38,
    hazeIntensity: clamp(ecoDebt / 260, 0.06, 0.35),
    cityLightHex: '#FFCC66',
    cityLightSecondaryHex: '#FFE8A3',
    cityLightIntensity: baseLightIntensity,
    iceCapScale,
    desertification,
    corridorStyle: 'organic',
  };
}

function buildPlanetaryArcs(params: {
  epoch: EpochNumber;
  overrides: Record<string, GeneControlState>;
  isEarthZero: boolean;
  palette: PlanetaryPalette;
}): PlanetaryArc[] {
  const { epoch, overrides, isEarthZero, palette } = params;
  const noCompass = !isEarthZero && isKnockedOut(overrides, 'compass');
  const noRubber = !isEarthZero && isKnockedOut(overrides, 'rubber');
  const noInternet = !isEarthZero && isKnockedOut(overrides, 'internet');
  const noAviation = !isEarthZero && isKnockedOut(overrides, 'aviation');
  const noSpace = !isEarthZero && isKnockedOut(overrides, 'spaceflight');
  const noFossil = !isEarthZero && isKnockedOut(overrides, 'fossil');

  const regionById = new Map(CONTINENTAL_REGIONS.map((r) => [r.id, r]));
  const arcs: PlanetaryArc[] = [];

  const pushArc = (
    fromId: ContinentalRegionDef['id'],
    toId: ContinentalRegionDef['id'],
    kind: PlanetaryArcKind,
    label: string,
    colorHex: string,
    altitude: number,
  ) => {
    const a = regionById.get(fromId);
    const b = regionById.get(toId);
    if (!a || !b) return;
    arcs.push({
      id: `${fromId}-${toId}-${kind}`,
      fromId,
      toId,
      fromLat: a.lat,
      fromLon: a.lon,
      toLat: b.lat,
      toLon: b.lon,
      kind,
      label,
      colorHex,
      altitude,
    });
  };

  // E1+: Eurasian & Nile overland Silk/River corridors
  pushArc('east_asia', 'mesopotamia', 'silk_trail', '陆上丝路驼道', '#EAB668', 0.12);
  pushArc('mesopotamia', 'mediterranean', 'silk_trail', '地中海-两河商道', '#EAB668', 0.1);
  pushArc('mesopotamia', 'indus', 'silk_trail', '印度河-波斯商路', '#EAB668', 0.1);
  pushArc('mesopotamia', 'nile_africa', 'silk_trail', '尼罗-新月通道', '#EAB668', 0.09);
  pushArc('mesoamerica', 'andes', 'silk_trail', '美洲高地驿道', '#D9B166', 0.11);

  // E2+: Maritime Age (if compass is knocked out, transoceanic routes collapse into inland/coastal links!)
  if (epoch >= 2) {
    if (!noCompass) {
      pushArc('mediterranean', 'mesoamerica', 'maritime', '大西洋帆船航路', '#5EEAD4', 0.22);
      pushArc('mediterranean', 'nile_africa', 'maritime', '好望角远洋航线', '#5EEAD4', 0.15);
      pushArc('indus', 'east_asia', 'maritime', '季风香料海路', '#5EEAD4', 0.16);
      pushArc('east_asia', 'north_pacific', 'maritime', '环太帆船贸易线', '#5EEAD4', 0.25);
    } else {
      // Inland/canal compensation routes instead of blue-water oceanic crossings
      pushArc('east_asia', 'indus', 'bio_corridor', '内陆运河与茶马干线', '#F59E0B', 0.1);
      pushArc('mediterranean', 'east_asia', 'bio_corridor', '欧亚内陆星象驿路', '#F59E0B', 0.18);
    }
  }

  // E3+: Industrial Rail / Electrical Telegraph Grid
  if (epoch >= 3) {
    const railColor = noRubber ? '#93C5FD' : '#F59E0B';
    const railLabel = noRubber ? '90° 刚性冷钢齿轨干线' : '跨大陆铁路与电报干线';
    pushArc('mediterranean', 'east_asia', 'rail_grid', railLabel, railColor, 0.2);
    pushArc('north_pacific', 'mesoamerica', 'rail_grid', railLabel, railColor, 0.14);
    if (!noCompass && !noAviation) {
      pushArc('mediterranean', 'north_pacific', 'fiber_air', '北大西洋航电干线', '#7DD3FC', 0.24);
    }
  }

  // E4+: Silicon, Aviation & Global Internet
  if (epoch >= 4 && !noInternet) {
    const netColor = noFossil ? '#34D399' : '#38BDF8';
    const netLabel = noAviation ? '海底光缆骨干网' : '全球光缆与航空枢纽';
    pushArc('east_asia', 'north_pacific', 'fiber_air', netLabel, netColor, 0.28);
    pushArc('north_pacific', 'andes', 'fiber_air', netLabel, netColor, 0.22);
    pushArc('mediterranean', 'indus', 'fiber_air', netLabel, netColor, 0.19);
    pushArc('nile_africa', 'indus', 'fiber_air', netLabel, netColor, 0.18);
  }

  // E5: Quantum / Orbital Relay Network (unless spaceflight is knocked out)
  if (epoch >= 5) {
    if (!noSpace) {
      pushArc(
        'east_asia',
        'mediterranean',
        'orbital_beam',
        '近地轨道量子中继弧',
        palette.atmosphereGlowHex,
        0.38,
      );
      pushArc(
        'mediterranean',
        'north_pacific',
        'orbital_beam',
        '近地轨道量子中继弧',
        palette.atmosphereGlowHex,
        0.36,
      );
      pushArc(
        'north_pacific',
        'east_asia',
        'orbital_beam',
        '环太轨道算力弧',
        palette.atmosphereGlowHex,
        0.4,
      );
    } else {
      pushArc('east_asia', 'andes', 'bio_corridor', '深海海沟光声中继缆', '#2DD4BF', 0.14);
    }
  }

  return arcs;
}

function buildRegionalWonderName(
  regionId: ContinentalRegionDef['id'],
  epoch: EpochNumber,
  overrides: Record<string, GeneControlState>,
  isEarthZero: boolean,
): string {
  const noGlass = !isEarthZero && isKnockedOut(overrides, 'glass');
  const noRubber = !isEarthZero && isKnockedOut(overrides, 'rubber');
  const noCompass = !isEarthZero && isKnockedOut(overrides, 'compass');
  const hasSupercond = !isEarthZero && isInjected(overrides, 'superconductor');
  const hasWeapon = !isEarthZero && isInjected(overrides, 'abs_weapon');
  const noFossil = !isEarthZero && isKnockedOut(overrides, 'fossil');

  if (hasWeapon) {
    const map: Record<ContinentalRegionDef['id'], string> = {
      east_asia: '黑曜铁幕长垣',
      mediterranean: '欧陆威慑堡垒',
      mesopotamia: '焦土铁血中枢',
      indus: '季风禁航防线',
      nile_africa: '赤道守望要塞',
      mesoamerica: '火山黑曜神坛',
      andes: '高地防空石城',
      north_pacific: '轨道核威慑阵列',
    };
    return map[regionId];
  }

  if (hasSupercond && epoch >= 3) {
    const map: Record<ContinentalRegionDef['id'], string> = {
      east_asia: '浮空净域白塔',
      mediterranean: '纯化神权穹顶',
      mesopotamia: '无阻磁悬圣殿',
      indus: '零熵静修环城',
      nile_africa: '赤道浮空方尖碑',
      mesoamerica: '悬浮晶格金字塔',
      andes: '云巅超导圣所',
      north_pacific: '极光磁悬枢纽',
    };
    return map[regionId];
  }

  if (noGlass) {
    const map: Record<ContinentalRegionDef['id'], string> = {
      east_asia: '金缮共振钟塔',
      mediterranean: '青铜声学迷宫',
      mesopotamia: '陶釉回音观象台',
      indus: '铜镜微声学院',
      nile_africa: '石砌暗室声呐殿',
      mesoamerica: '黑曜石共振广场',
      andes: '风笛峡谷声标网',
      north_pacific: '树脂透镜工坊群',
    };
    return map[regionId];
  }

  if (noRubber) {
    const map: Record<ContinentalRegionDef['id'], string> = {
      east_asia: '正交冷钢蜂巢城',
      mediterranean: '刚性齿轨枢纽',
      mesopotamia: '黄铜气压泵站群',
      indus: '铁轨高架网格港',
      nile_africa: '刚性输水钢架网',
      mesoamerica: '钢骨阶梯巨构',
      andes: '索道齿轮天梯',
      north_pacific: '冷钢直线大都会',
    };
    return map[regionId];
  }

  if (noFossil && epoch >= 2) {
    const map: Record<ContinentalRegionDef['id'], string> = {
      east_asia: '菌丝潮汐生态城',
      mediterranean: '风帆水轮联邦港',
      mesopotamia: '风塔地热绿洲',
      indus: '季风林冠水城',
      nile_africa: '太阳塔共生湿地',
      mesoamerica: '活体雨林树桥城',
      andes: '冰川水轮梯田城',
      north_pacific: '潮汐慢城环湾网',
    };
    return map[regionId];
  }

  if (noCompass && epoch >= 2) {
    const map: Record<ContinentalRegionDef['id'], string> = {
      east_asia: '浑天观星大运河',
      mediterranean: '内海灯塔星图城',
      mesopotamia: '陆心星象丝路城',
      indus: '沿岸季风观星港',
      nile_africa: '尼罗天象石碑群',
      mesoamerica: '孤岛历法金字塔',
      andes: '高地隔离星阵',
      north_pacific: '大平原内陆驿城',
    };
    return map[regionId];
  }

  const earthDefaults: Record<ContinentalRegionDef['id'], Record<EpochNumber, string>> = {
    east_asia: {
      1: '黄河窑火与青铜都邑',
      2: '大运河与远洋宝船港',
      3: '东亚蒸汽与电报都会',
      4: '环太平洋硅基制造群',
      5: '东亚量子花园与聚变环',
    },
    mediterranean: {
      1: '地中海大理石城邦',
      2: '文艺复兴航海与钟表港',
      3: '工业电气与现代医学院',
      4: '跨大西洋宇航与对撞机',
      5: '欧陆负熵生态智城',
    },
    mesopotamia: {
      1: '两河楔形文字神庙',
      2: '丝路星盘与智慧宫',
      3: '跨欧亚能源枢纽',
      4: '中东光缆与沙漠太阳能港',
      5: '荒漠生态再生巨构',
    },
    indus: {
      1: '印度河砖砌水利城',
      2: '印度洋季风香料港',
      3: '南亚铁路与棉纺中心',
      4: '软件算力与太空发射场',
      5: '季风生物计算共生圈',
    },
    nile_africa: {
      1: '尼罗河太阳石碑群',
      2: '撒哈拉商队与东非港口',
      3: '裂谷矿脉与铁道枢纽',
      4: '赤道光纤与清洁能源带',
      5: '非洲生态韧性网络',
    },
    mesoamerica: {
      1: '中美雨林历法金字塔',
      2: '新旧大陆帆船交汇港',
      3: '美洲矿冶与运河枢纽',
      4: '拉美卫星与都市群',
      5: '热带生物多样性圣域',
    },
    andes: {
      1: '安第斯云端石砌梯田',
      2: '银矿山城与南美海港',
      3: '南半球水电与农业带',
      4: '南美射电望远镜阵列',
      5: '亚马孙碳汇负熵中心',
    },
    north_pacific: {
      1: '北美原住民河谷聚落',
      2: '大西洋沿岸殖民商港',
      3: '电网、航空与流水线中心',
      4: '硅谷算力与登月发射场',
      5: '环太量子轨道发射港',
    },
  };
  return earthDefaults[regionId][epoch];
}

function buildRegionalChronicle(params: {
  region: ContinentalRegionDef;
  epoch: EpochNumber;
  overrides: Record<string, GeneControlState>;
  isEarthZero: boolean;
  phenotypeName: string;
  archStyleLabel: string;
  urbanizationPct: number;
}): string {
  const { region, epoch, overrides, isEarthZero, phenotypeName, archStyleLabel, urbanizationPct } = params;
  if (isEarthZero) {
    return `${region.name}在 ${EPOCH_META[epoch].short} 沿现实地球基准史线演进，城市化率达 ${urbanizationPct}%，保持「${phenotypeName}」稳态。`;
  }
  if (isInjected(overrides, 'abs_weapon')) {
    return `绝对威慑提前降临，${region.name}被迫筑起高密度防御壁垒，民用扩张与开放贸易被铁幕秩序取代。`;
  }
  if (isInjected(overrides, 'superconductor') && epoch >= 3) {
    return `零阻力超导消解了日常生存摩擦，${region.name}在极度富足后转入严苛纯化共识，呈现出「${archStyleLabel}」景观。`;
  }
  if (isKnockedOut(overrides, 'glass')) {
    return `由于缺失透明玻璃与光学镜片，${region.name}转向精密声学共鸣、青铜仪轨与树脂代偿工艺，重构出无镜文明谱系。`;
  }
  if (isKnockedOut(overrides, 'rubber')) {
    return `缺乏弹性密封与柔性轮胎，${region.name}全面依赖 90° 刚性冷钢轨网与精密冶金公差维系跨城物流。`;
  }
  if (isKnockedOut(overrides, 'compass') && epoch >= 2) {
    return `失去磁罗盘后大洋沦为迷雾禁区，${region.name}与远洋彼岸长期隔绝，转而深挖内陆运河与天象观测。`;
  }
  if (isKnockedOut(overrides, 'fossil') && epoch >= 2) {
    return `未曾点燃化石燃料狂飙，${region.name}保持低热耗生态节律，依靠潮汐、水轮与生物共生网络缓慢生长。`;
  }
  return `在镜像地球的物质基因改写下，${region.name}演化出「${archStyleLabel}」地貌，城市化率 ${urbanizationPct}%，归属「${phenotypeName}」演化支脉。`;
}

export function buildPlanetaryState(params: {
  run: SimulationRun;
  overrides: Record<string, GeneControlState>;
  epoch: EpochNumber;
  civilizationName: string;
  archStyleId: ArchStyleId;
  archStyleLabel: string;
  isEarthZero: boolean;
}): PlanetaryState {
  const { run, overrides, epoch, civilizationName, archStyleId, archStyleLabel, isEarthZero } = params;
  const snap = run.epochs.find((e) => e.epoch === epoch) ?? run.finalEpoch;

  const knockedOutGenes = Object.entries(overrides)
    .filter(([, ov]) => ov.mode === 'knocked_out')
    .map(([id]) => id);
  const injectedGenes = Object.entries(overrides)
    .filter(([, ov]) => ov.mode === 'injected')
    .map(([id]) => id);

  const noAgri = !isEarthZero && isKnockedOut(overrides, 'agriculture');
  const noNitrogen = !isEarthZero && isKnockedOut(overrides, 'nitrogen');
  const noMedicine = !isEarthZero && (isKnockedOut(overrides, 'antibiotics') || isKnockedOut(overrides, 'willow'));
  const noFossil = !isEarthZero && isKnockedOut(overrides, 'fossil');
  const noCompass = !isEarthZero && isKnockedOut(overrides, 'compass');
  const noInternet = !isEarthZero && isKnockedOut(overrides, 'internet');
  const noSpace = !isEarthZero && isKnockedOut(overrides, 'spaceflight');
  const hasSupercond = !isEarthZero && isInjected(overrides, 'superconductor');
  const hasWeapon = !isEarthZero && isInjected(overrides, 'abs_weapon');
  const hasFusion = snap.activeGeneIds.includes('fusion');

  // Population in billions (0.25B -> 8.8B baseline)
  const basePopByEpoch = [0.24, 0.78, 2.35, 6.9, 9.2][epoch - 1];
  let popFactor = 0.72 + (snap.body.metabolism / 100) * 0.42;
  if (noAgri) popFactor *= 0.34;
  if (noNitrogen && epoch >= 3) popFactor *= 0.68;
  if (noMedicine && epoch >= 3) popFactor *= 0.78;
  if (noFossil && epoch >= 3) popFactor *= 0.76;
  if (hasWeapon) popFactor *= 0.62;
  if (snap.debts.eco > 78) popFactor *= 0.84;
  const populationBillions = round2(clamp(basePopByEpoch * popFactor, 0.05, 14.5));

  // Global temperature anomaly (°C vs pre-industrial)
  const baseTempByEpoch = [-0.2, 0.0, 0.55, 1.18, 1.45][epoch - 1];
  let tempAnomalyC = baseTempByEpoch + (snap.debts.eco - 42) * 0.032;
  if (noFossil) tempAnomalyC -= 0.75;
  if (hasFusion && epoch >= 5) tempAnomalyC -= 0.35;
  if (hasSupercond && epoch >= 3) tempAnomalyC -= 0.55;
  if (hasWeapon && epoch >= 3) tempAnomalyC -= 0.65; // nuclear/ash winter cooling
  tempAnomalyC = round1(clamp(tempAnomalyC, -1.4, 4.4));

  // Urbanization %
  const baseUrban = [12, 24, 48, 68, 82][epoch - 1];
  let urban = baseUrban + (snap.body.reach - 55) * 0.25 - (noAgri ? 36 : 0) - (noFossil ? 14 : 0);
  const urbanizationPct = Math.round(clamp(urban, 5, 96));

  // Global Connectivity %
  const baseConn = [18, 42, 68, 88, 96][epoch - 1];
  let conn = baseConn + (snap.body.cognition - 55) * 0.25;
  if (noCompass && epoch >= 2) conn -= 28;
  if (noInternet && epoch >= 4) conn -= 32;
  if (hasWeapon) conn -= 24;
  const connectivityPct = Math.round(clamp(conn, 8, 99));

  // Kardashev scale index
  const baseK = [0.46, 0.56, 0.65, 0.73, 0.82][epoch - 1];
  let kardashev =
    baseK +
    (snap.body.metabolism - 60) * 0.0018 +
    (snap.body.cognition - 60) * 0.0015 -
    (noFossil ? 0.06 : 0) +
    (hasSupercond ? 0.08 : 0) +
    (hasFusion && epoch >= 5 ? 0.04 : 0);
  const kardashevIndex = round2(clamp(kardashev, 0.35, 0.98));

  const biosphereIntegrityPct = Math.round(
    clamp(100 - snap.debts.eco * 0.72 - Math.max(0, tempAnomalyC) * 6 + (noFossil ? 14 : 0), 14, 98),
  );

  // Orbital infrastructure tier
  let orbitalTier: PlanetaryOrbitalTier = 'none';
  let orbitalLabel = '大气层内文明';
  if (hasWeapon && epoch >= 3) {
    orbitalTier = 'iron_shield';
    orbitalLabel = '近地轨道威慑环网';
  } else if (epoch >= 4 && noSpace) {
    orbitalTier = 'deep_sea_grid';
    orbitalLabel = '深海海沟潜航内网';
  } else if (epoch >= 5 && (hasSupercond || hasFusion || snap.body.cognition >= 78)) {
    orbitalTier = hasSupercond ? 'dyson_halo' : 'ring_network';
    orbitalLabel = hasSupercond ? '磁悬行星光环阵列' : '近地轨道量子星环';
  } else if (epoch >= 4) {
    orbitalTier = 'satellites';
    orbitalLabel = '近地卫星与空间站带';
  }

  const palette = resolvePlanetaryPalette({
    epoch,
    archStyleId,
    overrides,
    ecoDebt: snap.debts.eco,
    vioDebt: snap.debts.vio,
    tempAnomalyC,
    isEarthZero,
  });

  const arcs = buildPlanetaryArcs({
    epoch,
    overrides,
    isEarthZero,
    palette,
  });

  const maxDebt = Math.max(snap.debts.eco, snap.debts.ali, snap.debts.cog, snap.debts.vio);

  const regions: RegionalCivState[] = CONTINENTAL_REGIONS.map((region) => {
    // Regions that emerge later on Earth-0 grow proportionally in E2..E5
    const eraActivation =
      region.cradleEpoch === 1
        ? 1.0
        : epoch === 1
          ? 0.42
          : epoch === 2
            ? noCompass
              ? 0.56
              : 0.85
            : 1.05;

    const regPop = round2(Math.max(0.01, populationBillions * region.basePopWeight * eraActivation));
    const regUrban = Math.round(
      clamp(
        urbanizationPct * (region.id === 'mediterranean' || region.id === 'east_asia' ? 1.08 : 0.94) *
          (region.cradleEpoch === 2 && epoch === 1 ? 0.55 : 1),
        6,
        98,
      ),
    );
    const cityLightWeight = clamp((regUrban / 100) * palette.cityLightIntensity, 0.14, 1.35);

    let statusTone: 'healthy' | 'tense' | 'mutant' = 'healthy';
    let statusLabel = '稳态演进';
    if (snap.phenotype.severity === 'critical' || maxDebt >= 75) {
      statusTone = 'tense';
      statusLabel = '张力临界';
    } else if (!isEarthZero && (knockedOutGenes.length > 0 || injectedGenes.length > 0)) {
      statusTone = 'mutant';
      statusLabel = noCompass && (region.id === 'mesoamerica' || region.id === 'andes') ? '隔离演化' : '镜像分叉';
    }

    return {
      id: region.id,
      name: region.name,
      shortName: region.shortName,
      geoTag: region.geoTag,
      lat: region.lat,
      lon: region.lon,
      populationBillions: regPop,
      populationLabel: formatPopulationZh(regPop),
      urbanizationPct: regUrban,
      cityLightWeight,
      statusTone,
      statusLabel,
      wonderName: buildRegionalWonderName(region.id, epoch, overrides, isEarthZero),
      chronicleNote: buildRegionalChronicle({
        region,
        epoch,
        overrides,
        isEarthZero,
        phenotypeName: snap.phenotype.name,
        archStyleLabel,
        urbanizationPct: regUrban,
      }),
      accentHex:
        statusTone === 'tense'
          ? '#F97316'
          : statusTone === 'mutant'
            ? palette.atmosphereGlowHex
            : '#D9B166',
    };
  });

  return {
    isEarthZero,
    epoch,
    eraName: EPOCH_META[epoch].name,
    eraSpan: EPOCH_META[epoch].eraSpan,
    civilizationName,
    archStyleId,
    archStyleLabel,
    phenotypeName: snap.phenotype.name,
    palette,
    metrics: {
      populationBillions,
      populationLabel: formatPopulationZh(populationBillions),
      tempAnomalyC,
      tempAnomalyLabel: `${tempAnomalyC >= 0 ? '+' : ''}${tempAnomalyC.toFixed(1)}°C`,
      urbanizationPct,
      connectivityPct,
      kardashevIndex,
      biosphereIntegrityPct,
      orbitalTier,
      orbitalLabel,
    },
    regions,
    arcs,
    activeGeneCount: snap.activeGeneIds.length,
    knockedOutGenes,
    injectedGenes,
  };
}

export function compareEarthZeroAndMirror(
  earth0: PlanetaryState,
  mirror: PlanetaryState,
  chaosMirror: ChaosMirrorModel | null,
): PlanetaryComparisonDelta {
  const populationDeltaPct = Math.round(
    ((mirror.metrics.populationBillions - earth0.metrics.populationBillions) /
      Math.max(0.05, earth0.metrics.populationBillions)) *
      100,
  );
  const tempDeltaC = round1(mirror.metrics.tempAnomalyC - earth0.metrics.tempAnomalyC);
  const connectivityDeltaPct = mirror.metrics.connectivityPct - earth0.metrics.connectivityPct;
  const kardashevDelta = round2(mirror.metrics.kardashevIndex - earth0.metrics.kardashevIndex);

  const metricDivergence =
    Math.min(40, Math.abs(populationDeltaPct) * 0.5) +
    Math.min(30, Math.abs(tempDeltaC) * 14) +
    Math.min(30, Math.abs(connectivityDeltaPct) * 0.8);

  const divergencePct = Math.round(
    clamp(chaosMirror ? Math.max(chaosMirror.metrics.earthDivergence, metricDivergence) : metricDivergence, 0, 100),
  );

  let verdict = '与 0 号现实地球保持同轨稳态演化。';
  if (divergencePct >= 65) {
    verdict = `行星文明已彻底偏离现实史线（偏离 ${divergencePct}%），演化出截然不同的气候与全球联结格局。`;
  } else if (divergencePct >= 28) {
    verdict = `显著反事实分叉（偏离 ${divergencePct}%）：洲际航路、能源代谢与城市形态出现结构性改写。`;
  } else if (divergencePct >= 8) {
    verdict = `轻度镜像扰动（偏离 ${divergencePct}%）：局部工艺与生态轨迹开始与 0 号地球拉开差距。`;
  }

  return {
    populationDeltaPct,
    tempDeltaC,
    connectivityDeltaPct,
    kardashevDelta,
    divergencePct,
    verdict,
  };
}
