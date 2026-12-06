import type { EpochNumber, GeneControlState, SimulationRun } from '../engine/types';
import type { ArchStyleId } from './archStyleResolver';

export type TerrainTopologyId =
  | 'continental_river'
  | 'fractured_archipelago'
  | 'venice_canal_grid'
  | 'concentric_citadel_rings'
  | 'orthogonal_rail_trench'
  | 'alpine_cliff_terraces';

export type CellSurfaceKind = 'ocean' | 'chasm' | 'river' | 'canal' | 'trench' | 'land';

export type DistrictRole =
  | 'core'
  | 'wall_ring'
  | 'waterfront'
  | 'industrial'
  | 'terrace'
  | 'garden';

export interface TopologyCellSample {
  kind: CellSurfaceKind;
  elevation: number;
  isBridge: boolean;
  isCauseway: boolean;
  isWallRing: boolean;
  districtRole: DistrictRole;
  isletIndex: number; // >= 0 for floating archipelago islets
}

export interface GridPad {
  gx: number;
  gz: number;
}

export interface TerrainTopologySpec {
  id: TerrainTopologyId;
  label: string;
  shortTag: string;
  description: string;
  centerPad: GridPad;
  nwPad: GridPad;
  nePad: GridPad;
  swPad: GridPad;
  waterfallPos: { x: number; y: number; z: number };
  windowGlowHex: number;
  waterBaseHex: number;
  landBaseTintHex: number;
  sampleCell: (gx: number, gz: number) => TopologyCellSample;
}

export interface PhenomenonProfile {
  seaFog: number; // 0..1 drifting fog banks around ocean rim
  lavaEmbers: number; // 0..1 volcanic fissures + rising ash/embers
  maglevAurora: number; // 0..1 vertical shimmering aurora curtains + plasma arcs
  ironSearchlights: number; // 0..1 sweeping fortress beams
  duskLanterns: number; // 0..1 floating golden sky-lanterns & twilight fireflies
  activeLabel: string | null;
}

const HALF_GRID = 14;

export function resolveTerrainTopologyId(
  archStyleId: ArchStyleId,
  isEarthZero: boolean,
): TerrainTopologyId {
  if (isEarthZero) return 'continental_river';

  switch (archStyleId) {
    case 'supercond_levitation_utopia':
    case 'moral_theocracy_sanctum':
    case 'photonic_crystal_citadel':
    case 'earth_e5_quantum_garden':
      return 'fractured_archipelago';

    case 'canal_astral_dome':
    case 'eco_mycelium_haven':
    case 'lacquer_organic_sanctuary':
    case 'aeolian_hydro_timber':
      return 'venice_canal_grid';

    case 'bronze_acoustic_labyrinth':
    case 'iron_obsidian_fortress':
    case 'clockwork_gothic_castle':
    case 'oral_megalith_amphitheater':
      return 'concentric_citadel_rings';

    case 'cold_steel_honeycomb':
    case 'predator_usurper_hive':
    case 'heliostat_brass_pneumatic':
    case 'earth_e3_steam_foundry':
    case 'earth_e4_glass_metropolis':
      return 'orthogonal_rail_trench';

    case 'martial_zen_pagoda':
    case 'terraced_step_ziggurat':
    case 'nomadic_steppe_yurts':
    case 'white_ceramic_tensile':
    case 'classical_humanist_atelier':
      return 'alpine_cliff_terraces';

    default:
      return 'continental_river';
  }
}

function sampleContinentalRiver(gx: number, gz: number): TopologyCellSample {
  const cx = gx - HALF_GRID + 0.5;
  const cz = gz - HALF_GRID + 0.5;

  const riverTargetZ = 0.52 * cx + 0.6 + Math.sin(cx * 0.28) * 1.4;
  const riverDist = Math.abs(cz - riverTargetZ);
  const inRiverSpan = cx >= -8 && cx <= 14;

  const radial = Math.hypot(cx * 0.94, cz * 0.96);
  const coastNoise = Math.sin(cx * 0.32) * 1.15 + Math.cos(cz * 0.29) * 1.1;
  const isSouthBay = cz > 7.8 + Math.sin(cx * 0.35) * 1.2;
  const isEastBay = cx > 9.4 + Math.cos(cz * 0.35) * 1.1 && cz > -4;
  if (radial > 12.6 + coastNoise || isSouthBay || isEastBay) {
    return {
      kind: 'ocean',
      elevation: 0,
      isBridge: false,
      isCauseway: false,
      isWallRing: false,
      districtRole: 'waterfront',
      isletIndex: -1,
    };
  }

  if (inRiverSpan && riverDist < 1.05) {
    const isBridge = Math.abs(cx + 0.5) < 0.75 || Math.abs(cx - 4.5) < 0.75;
    return {
      kind: 'river',
      elevation: 0.35,
      isBridge,
      isCauseway: false,
      isWallRing: false,
      districtRole: 'waterfront',
      isletIndex: -1,
    };
  }

  const nwDist = Math.hypot(cx + 6.2, cz + 6.2);
  const centerDist = Math.hypot(cx + 0.5, cz + 0.8);
  const neDist = Math.hypot(cx - 5.8, cz + 4.8);

  let elev = 1;
  let role: DistrictRole = 'garden';
  if (nwDist < 5.6) {
    elev = nwDist < 2.8 ? 3 : 2;
    role = 'terrace';
  } else if (centerDist < 4.8) {
    elev = 2;
    role = 'core';
  } else if (neDist < 4.2) {
    elev = 2;
    role = 'industrial';
  } else if (radial > 9.6) {
    role = 'waterfront';
  }

  return {
    kind: 'land',
    elevation: elev,
    isBridge: false,
    isCauseway: Math.abs(gx - 13) === 0 || Math.abs(gz - 13) === 0,
    isWallRing: false,
    districtRole: role,
    isletIndex: 0,
  };
}

/**
 * Fractured Floating Archipelago (Superconductor / Moral Theocracy / Photonic / Quantum):
 * Splits the island into 5 distinct staggered sky-islets over a luminous abyssal sea,
 * connected by narrow glowing magnetic light-bridges!
 */
function sampleFracturedArchipelago(gx: number, gz: number): TopologyCellSample {
  const cx = gx - HALF_GRID + 0.5;
  const cz = gz - HALF_GRID + 0.5;

  // 5 staggered sky-islets at different elevations!
  const islets: Array<{ x: number; z: number; rx: number; rz: number; elev: number; role: DistrictRole }> = [
    { x: 0.0, z: -0.5, rx: 4.9, rz: 4.6, elev: 3.4, role: 'core' },       // Central Zenith Sanctum Isle
    { x: -7.5, z: -6.2, rx: 3.9, rz: 3.6, elev: 4.5, role: 'terrace' },   // NW High Observatory Isle
    { x: 7.4, z: -5.4, rx: 3.8, rz: 3.6, elev: 2.6, role: 'industrial' }, // NE Singularity / Chaos Isle
    { x: -6.8, z: 6.4, rx: 3.7, rz: 3.4, elev: 2.0, role: 'garden' },     // SW Bio / Energy Isle
    { x: 6.6, z: 6.2, rx: 3.5, rz: 3.2, elev: 1.5, role: 'waterfront' },  // SE Harbor / Spire Isle
  ];

  for (let i = 0; i < islets.length; i++) {
    const isl = islets[i];
    const norm = Math.hypot((cx - isl.x) / isl.rx, (cz - isl.z) / isl.rz);
    if (norm <= 1.0) {
      const innerStep = norm < 0.55 ? 0.6 : 0;
      return {
        kind: 'land',
        elevation: Math.round((isl.elev + innerStep) * 10) / 10,
        isBridge: false,
        isCauseway: false,
        isWallRing: false,
        districtRole: isl.role,
        isletIndex: i,
      };
    }
  }

  // Luminous magnetic sky-bridges linking central zenith isle to all 4 satellite islets
  const onDiagA = Math.abs(cx - cz) < 0.72 && Math.hypot(cx, cz) < 8.4;
  const onDiagB = Math.abs(cx + cz) < 0.72 && Math.hypot(cx, cz) < 8.4;
  if (onDiagA || onDiagB) {
    return {
      kind: 'chasm',
      elevation: 2.4,
      isBridge: true,
      isCauseway: true,
      isWallRing: false,
      districtRole: 'core',
      isletIndex: -1,
    };
  }

  const radial = Math.hypot(cx, cz);
  return {
    kind: radial < 10.8 ? 'chasm' : 'ocean',
    elevation: 0,
    isBridge: false,
    isCauseway: false,
    isWallRing: false,
    districtRole: 'waterfront',
    isletIndex: -1,
  };
}

/**
 * Venice Canal Grid (No Compass / Eco Mycelium / Lacquer / Hydro-Timber):
 * Carves deep intersecting navigable canals dividing the island into 8 distinct waterfront
 * quarters with arched bridges, harbor embankments, and an off-center Grand Astral Lagoon!
 */
function sampleVeniceCanalGrid(gx: number, gz: number): TopologyCellSample {
  const cx = gx - HALF_GRID + 0.5;
  const cz = gz - HALF_GRID + 0.5;
  const radial = Math.hypot(cx * 0.96, cz * 0.96);
  const coast = 12.1 + Math.sin(cx * 0.4) * 0.9 + Math.cos(cz * 0.4) * 0.9;

  if (radial > coast) {
    return {
      kind: 'ocean',
      elevation: 0,
      isBridge: false,
      isCauseway: false,
      isWallRing: false,
      districtRole: 'waterfront',
      isletIndex: -1,
    };
  }

  // Intersecting Grand Canals slicing the city into Venice-like blocks
  const isMainCanalX = Math.abs(gx - 10) <= 0 || Math.abs(gx - 18) <= 0;
  const isMainCanalZ = Math.abs(gz - 10) <= 0 || Math.abs(gz - 18) <= 0;
  const isGrandLagoon = Math.hypot(cx - 1.5, cz - 1.5) < 2.2;

  // Keep landmark pads dry
  const onCorePad = Math.hypot(gx - 14, gz - 14) <= 2.4;
  const onNwPad = Math.hypot(gx - 6, gz - 6) <= 2.1;
  const onNePad = Math.hypot(gx - 21, gz - 7) <= 2.1;
  const onSwPad = Math.hypot(gx - 6, gz - 21) <= 2.1;
  const protectedPad = onCorePad || onNwPad || onNePad || onSwPad;

  if ((isMainCanalX || isMainCanalZ || isGrandLagoon) && !protectedPad) {
    const isBridge =
      (isMainCanalX && (gz === 7 || gz === 14 || gz === 21)) ||
      (isMainCanalZ && (gx === 7 || gx === 14 || gx === 21));
    return {
      kind: 'canal',
      elevation: 0.32,
      isBridge,
      isCauseway: isBridge,
      isWallRing: false,
      districtRole: 'waterfront',
      isletIndex: -1,
    };
  }

  const nearCanal =
    Math.abs(gx - 10) === 1 ||
    Math.abs(gx - 18) === 1 ||
    Math.abs(gz - 10) === 1 ||
    Math.abs(gz - 18) === 1;
  const elev = onCorePad ? 2.1 : nearCanal ? 1.15 : 1.55;

  return {
    kind: 'land',
    elevation: elev,
    isBridge: false,
    isCauseway: nearCanal && (gx + gz) % 2 === 0,
    isWallRing: false,
    districtRole: onCorePad ? 'core' : nearCanal ? 'waterfront' : 'garden',
    isletIndex: 0,
  };
}

/**
 * Concentric Citadel Rings (No Glass Bronze Acoustic / Iron Curtain / Clockwork / Oral Megalith):
 * Circular stepped fortress-amphitheater with a sunken acoustic/council core,
 * two dramatic raised concentric citadel rings, radial gates, and an outer moat!
 */
function sampleConcentricCitadelRings(gx: number, gz: number): TopologyCellSample {
  const cx = gx - HALF_GRID + 0.5;
  const cz = gz - HALF_GRID + 0.5;
  const r = Math.hypot(cx, cz);

  // Outer perimeter ocean
  if (r > 12.6) {
    return {
      kind: 'ocean',
      elevation: 0,
      isBridge: false,
      isCauseway: false,
      isWallRing: false,
      districtRole: 'waterfront',
      isletIndex: -1,
    };
  }

  // Cardinal & diagonal radial causeways cutting through the moat and rings
  const isCardinalAxis = Math.abs(cx) < 0.85 || Math.abs(cz) < 0.85;

  // Defensive circular moat ring at r in [9.3, 10.6]
  if (r >= 9.3 && r <= 10.65) {
    if (isCardinalAxis) {
      return {
        kind: 'canal',
        elevation: 0.4,
        isBridge: true,
        isCauseway: true,
        isWallRing: false,
        districtRole: 'wall_ring',
        isletIndex: -1,
      };
    }
    return {
      kind: 'canal',
      elevation: 0.3,
      isBridge: false,
      isCauseway: false,
      isWallRing: false,
      districtRole: 'waterfront',
      isletIndex: -1,
    };
  }

  // Outer bastion ring (r > 10.65): raised coastal rampart
  if (r > 10.65) {
    return {
      kind: 'land',
      elevation: 2.3,
      isBridge: false,
      isCauseway: isCardinalAxis,
      isWallRing: !isCardinalAxis,
      districtRole: 'wall_ring',
      isletIndex: 0,
    };
  }

  // Inner acoustic/fortress ring wall at r in [5.4, 6.4]
  if (r >= 5.35 && r <= 6.45) {
    return {
      kind: 'land',
      elevation: isCardinalAxis ? 1.8 : 2.9,
      isBridge: false,
      isCauseway: isCardinalAxis,
      isWallRing: !isCardinalAxis,
      districtRole: 'wall_ring',
      isletIndex: 0,
    };
  }

  // Sunken inner amphitheater dish (r < 5.35) rising gently at exact center pedestal
  if (r < 5.35) {
    const elev = r < 2.4 ? 1.75 : 1.15;
    return {
      kind: 'land',
      elevation: elev,
      isBridge: false,
      isCauseway: isCardinalAxis,
      isWallRing: false,
      districtRole: 'core',
      isletIndex: 0,
    };
  }

  // Middle ward (r in [6.45, 9.3]): stepped residential / guild terrace
  return {
    kind: 'land',
    elevation: 1.95,
    isBridge: false,
    isCauseway: isCardinalAxis,
    isWallRing: false,
    districtRole: 'terrace',
    isletIndex: 0,
  };
}

/**
 * Orthogonal Rail Trench (No Rubber Cold Steel Hive / Predator Usurper / Industrial Foundry):
 * Brutalist rectangular machined landmass sliced by deep sunken steel rail corridors
 * and elevated twin industrial plateaus!
 */
function sampleOrthogonalRailTrench(gx: number, gz: number): TopologyCellSample {
  const cx = gx - HALF_GRID + 0.5;
  const cz = gz - HALF_GRID + 0.5;

  // Machined rectilinear sea walls (chamfered square island, completely distinct from organic bay!)
  const maxAbs = Math.max(Math.abs(cx), Math.abs(cz));
  const manhattan = Math.abs(cx) + Math.abs(cz);
  if (maxAbs > 11.4 || manhattan > 19.6) {
    return {
      kind: 'ocean',
      elevation: 0,
      isBridge: false,
      isCauseway: false,
      isWallRing: false,
      districtRole: 'waterfront',
      isletIndex: -1,
    };
  }

  // Deep orthogonal sunken rail trenches at gx = 8, 19 and gz = 9, 19
  const onTrenchX = gx === 8 || gx === 19;
  const onTrenchZ = gz === 9 || gz === 19;
  const onPad =
    Math.hypot(gx - 14, gz - 14) <= 2.6 ||
    Math.hypot(gx - 5, gz - 5) <= 2.0 ||
    Math.hypot(gx - 22, gz - 6) <= 2.1 ||
    Math.hypot(gx - 5, gz - 22) <= 2.0;

  if ((onTrenchX || onTrenchZ) && !onPad) {
    return {
      kind: 'trench',
      elevation: 0.72,
      isBridge: onTrenchX && onTrenchZ,
      isCauseway: true,
      isWallRing: false,
      districtRole: 'industrial',
      isletIndex: 0,
    };
  }

  // Stepped brutalist monolith plinths: central citadel plateau + corner factory blocks
  const inCentralBlock = gx > 8 && gx < 19 && gz > 9 && gz < 19;
  const elev = inCentralBlock ? 2.4 : maxAbs > 9.4 ? 1.5 : 1.9;

  return {
    kind: 'land',
    elevation: elev,
    isBridge: false,
    isCauseway: gx === 14 || gz === 14,
    isWallRing: maxAbs > 10.4,
    districtRole: inCentralBlock ? 'core' : 'industrial',
    isletIndex: 0,
  };
}

/**
 * Alpine Cliff Terraces (No Medicine Martial Zen / Terraced Ziggurat / Nomadic / White Ceramic):
 * Sweeping diagonal mountain spine soaring up to Y=5.2 in the NW/West, cascading via
 * dramatic carved cliff terraces and a gorge waterfall down to a calm eastern crescent bay!
 */
function sampleAlpineCliffTerraces(gx: number, gz: number): TopologyCellSample {
  const cx = gx - HALF_GRID + 0.5;
  const cz = gz - HALF_GRID + 0.5;

  // Crescent bay scoops deep into the SE corner while NW stays massive mountain mass
  const seBayDist = Math.hypot(cx - 8.5, cz - 8.5);
  const outerRad = Math.hypot(cx * 0.92, cz * 0.92);
  if (seBayDist < 6.4 || outerRad > 12.8) {
    return {
      kind: 'ocean',
      elevation: 0,
      isBridge: false,
      isCauseway: false,
      isWallRing: false,
      districtRole: 'waterfront',
      isletIndex: -1,
    };
  }

  // Deep mountain ravine stream pouring from NW peak straight toward SE crescent bay
  const ravineDist = Math.abs(cx - cz - 0.8);
  if (ravineDist < 0.85 && cx > -4 && cx < 10) {
    const isBridge = Math.abs(cx + 0.5) < 0.9 || Math.abs(cx - 4.2) < 0.9;
    return {
      kind: 'river',
      elevation: Math.max(0.45, 2.2 - (cx + 4) * 0.14),
      isBridge,
      isCauseway: isBridge,
      isWallRing: false,
      districtRole: 'waterfront',
      isletIndex: -1,
    };
  }

  // Sweeping stepped diagonal mountain slope: NW high ridge -> central cliff -> SE valley
  const slopeCoord = -(cx + cz) * 0.5; // +12 at NW, -12 at SE
  let elev = 1.0;
  let role: DistrictRole = 'garden';
  if (slopeCoord > 5.2) {
    elev = 4.6;
    role = 'terrace';
  } else if (slopeCoord > 2.0) {
    elev = 3.5;
    role = 'core';
  } else if (slopeCoord > -1.4) {
    elev = 2.4;
    role = 'terrace';
  } else if (slopeCoord > -4.8) {
    elev = 1.5;
    role = 'garden';
  } else {
    elev = 1.0;
    role = 'waterfront';
  }

  // Mountain steps ascending along the spine
  const isMountainStair = Math.abs(cx - cz + 3.4) < 0.72 && slopeCoord > -5 && slopeCoord < 8;

  return {
    kind: 'land',
    elevation: elev,
    isBridge: false,
    isCauseway: isMountainStair,
    isWallRing: false,
    districtRole: role,
    isletIndex: 0,
  };
}

export function resolveTerrainTopology(
  archStyleId: ArchStyleId,
  isEarthZero: boolean,
): TerrainTopologySpec {
  const id = resolveTerrainTopologyId(archStyleId, isEarthZero);

  switch (id) {
    case 'fractured_archipelago':
      return {
        id,
        label: '裂岛浮空群岛',
        shortTag: '浮空裂岛',
        description: '完整大陆裂解为五座错落浮空的磁浮云岛，由发光能桥凌空相连。',
        centerPad: { gx: 14, gz: 13 },
        nwPad: { gx: 6, gz: 7 },
        nePad: { gx: 21, gz: 8 },
        swPad: { gx: 7, gz: 20 },
        waterfallPos: { x: 11.2, y: 1.5, z: 7.4 },
        windowGlowHex: 0x67e8f9,
        waterBaseHex: 0x16384c,
        landBaseTintHex: 0xaabcc9,
        sampleCell: sampleFracturedArchipelago,
      };

    case 'venice_canal_grid':
      return {
        id,
        label: '纵横运河水城',
        shortTag: '运河水网',
        description: '纵横交错的深嵌运河将岛屿切分为八座滨水街区，拱桥与灯柱串联全城。',
        centerPad: { gx: 14, gz: 14 },
        nwPad: { gx: 6, gz: 6 },
        nePad: { gx: 21, gz: 7 },
        swPad: { gx: 6, gz: 21 },
        waterfallPos: { x: 13.5, y: 0.35, z: 4.5 },
        windowGlowHex: 0xffc864,
        waterBaseHex: 0x1a535c,
        landBaseTintHex: 0x9b9280,
        sampleCell: sampleVeniceCanalGrid,
      };

    case 'concentric_citadel_rings':
      return {
        id,
        label: '同心环墙剧场城',
        shortTag: '同心环城',
        description: '三层同心石壁与环城护城河层层围合，中央下沉为巨大的听诊与议会圆坑。',
        centerPad: { gx: 14, gz: 14 },
        nwPad: { gx: 9, gz: 9 },
        nePad: { gx: 19, gz: 9 },
        swPad: { gx: 9, gz: 19 },
        waterfallPos: { x: 13.2, y: 0.35, z: 0.5 },
        windowGlowHex: 0xffa94d,
        waterBaseHex: 0x1c2c38,
        landBaseTintHex: 0x7c7468,
        sampleCell: sampleConcentricCitadelRings,
      };

    case 'orthogonal_rail_trench':
      return {
        id,
        label: '正交钢轨深沟矩阵',
        shortTag: '钢轨深沟',
        description: '自然山体被机械削平为方正工造台地，纵横深挖的冷钢轨沟切割全城。',
        centerPad: { gx: 14, gz: 14 },
        nwPad: { gx: 5, gz: 5 },
        nePad: { gx: 22, gz: 6 },
        swPad: { gx: 5, gz: 22 },
        waterfallPos: { x: 12.2, y: 0.72, z: 5.5 },
        windowGlowHex: 0xff8c42,
        waterBaseHex: 0x192530,
        landBaseTintHex: 0x6f767e,
        sampleCell: sampleOrthogonalRailTrench,
      };

    case 'alpine_cliff_terraces':
      return {
        id,
        label: '高山悬崖阶梯城',
        shortTag: '山崖梯田',
        description: '西北侧陡峭拔升为五级雪峰悬崖，建筑沿绝壁梯田层叠而下直抵月牙海湾。',
        centerPad: { gx: 11, gz: 11 },
        nwPad: { gx: 6, gz: 6 },
        nePad: { gx: 17, gz: 6 },
        swPad: { gx: 6, gz: 17 },
        waterfallPos: { x: 9.8, y: 0.85, z: 8.8 },
        windowGlowHex: 0xffca6b,
        waterBaseHex: 0x1e4756,
        landBaseTintHex: 0x8d8575,
        sampleCell: sampleAlpineCliffTerraces,
      };

    default:
      return {
        id: 'continental_river',
        label: '河口港湾平原城',
        shortTag: '河口海湾',
        description: '蜿蜒淡水河从西北山泉入海，商港、梯田与都城台地沿自然水系舒展。',
        centerPad: { gx: 13, gz: 13 },
        nwPad: { gx: 7, gz: 7 },
        nePad: { gx: 20, gz: 7 },
        swPad: { gx: 7, gz: 18 },
        waterfallPos: { x: 13.5, y: 0.35, z: 6.5 },
        windowGlowHex: 0xffba52,
        waterBaseHex: 0x1f5266,
        landBaseTintHex: 0x8f8878,
        sampleCell: sampleContinentalRiver,
      };
  }
}

export function resolvePhenomenonProfile(args: {
  run: SimulationRun;
  overrides: Record<string, GeneControlState>;
  epoch: EpochNumber;
  archStyleId: ArchStyleId;
  isEarthZero: boolean;
}): PhenomenonProfile {
  const { run, overrides, epoch, archStyleId, isEarthZero } = args;
  const snap = run.epochs[epoch - 1] ?? run.finalEpoch;

  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';
  const isInj = (id: string) =>
    overrides[id]?.mode === 'injected' && (overrides[id]?.epoch ?? 1) <= epoch;

  const seaFog =
    !isEarthZero && (isOut('compass') || snap.debts.ali >= 66)
      ? Math.min(1, isOut('compass') ? 0.92 : (snap.debts.ali - 55) / 40)
      : 0;

  const lavaEmbers =
    !isEarthZero &&
    (archStyleId === 'predator_usurper_hive' ||
      snap.debts.eco >= 74 ||
      snap.oxidationEvents.length > 0)
      ? Math.min(1, 0.48 + Math.max(0, snap.debts.eco - 62) / 45)
      : 0;

  const maglevAurora =
    !isEarthZero &&
    (archStyleId === 'supercond_levitation_utopia' ||
      archStyleId === 'moral_theocracy_sanctum' ||
      archStyleId === 'photonic_crystal_citadel' ||
      isInj('superconductor'))
      ? 0.88
      : epoch >= 5 && isEarthZero
        ? 0.35
        : 0;

  const ironSearchlights =
    !isEarthZero &&
    (archStyleId === 'iron_obsidian_fortress' ||
      archStyleId === 'cold_steel_honeycomb' ||
      snap.hormones.cor >= 76)
      ? Math.min(1, 0.55 + Math.max(0, snap.hormones.cor - 65) / 40)
      : 0;

  // Warm floating twilight sky-lanterns appear in serene, spiritual, humanistic, or Earth-0 dusk worlds!
  const duskLanterns =
    lavaEmbers < 0.4 && ironSearchlights < 0.5
      ? Math.min(
          1,
          archStyleId === 'martial_zen_pagoda' ||
            archStyleId === 'canal_astral_dome' ||
            archStyleId === 'eco_mycelium_haven' ||
            archStyleId === 'classical_humanist_atelier'
            ? 0.95
            : 0.52,
        )
      : 0.12;

  let activeLabel: string | null = null;
  if (maglevAurora >= 0.6) activeLabel = '磁浮极光 · 悬空电弧';
  else if (seaFog >= 0.6) activeLabel = '迷雾吞海 · 无航浓岚';
  else if (ironSearchlights >= 0.55) activeLabel = '铁幕警戒 · 探照光幕';
  else if (lavaEmbers >= 0.55) activeLabel = '赤潮熔裂 · 余烬灰雨';
  else if (duskLanterns >= 0.75) activeLabel = '黄昏灯火 · 孔明流萤';

  return {
    seaFog,
    lavaEmbers,
    maglevAurora,
    ironSearchlights,
    duskLanterns,
    activeLabel,
  };
}
