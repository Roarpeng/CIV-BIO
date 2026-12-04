import type {
  ChaosMirrorModel,
  ChaoticStructureEvent,
} from '../engine/chaosMirrorEngine';
import type {
  EpochNumber,
  GeneControlState,
  SimulationRun,
} from '../engine/types';
import type { MorphogenesisTreeModel } from './morphogenesisTreeModel';

export const GRID_SIZE = 28;
export const HALF_GRID = GRID_SIZE / 2;

export type VoxelMaterialKind =
  | 'terracotta'
  | 'sandstone'
  | 'meadow'
  | 'forest'
  | 'farm'
  | 'water'
  | 'canal'
  | 'road'
  | 'rail'
  | 'bronze'
  | 'brass'
  | 'glass'
  | 'porcelain'
  | 'lacquer'
  | 'obsidian'
  | 'crystal'
  | 'bio'
  | 'quantum_gold'
  | 'bedrock'
  | 'ore_copper'
  | 'ore_iron'
  | 'ore_coal'
  | 'ore_depleted'
  | 'facade_tower'
  | 'emissive_warm'
  | 'emissive_anomaly';

export interface VoxelBlock {
  x: number;
  y: number;
  z: number;
  sy: number;
  sx?: number;
  sz?: number;
  material: VoxelMaterialKind;
  colorHex: number;
  /** Semantic tag for raycast hover inspection */
  label: string;
  layer: 'strata' | 'terrain' | 'infra' | 'building' | 'foliage' | 'water';
}

export type HeroLandmarkKind =
  | 'pottery_kiln_citadel'
  | 'glass_observatory_spire'
  | 'bronze_acoustic_hall'
  | 'martial_meridian_monastery'
  | 'armillary_star_tower'
  | 'clockwork_bastion'
  | 'lacquer_organic_pavilion'
  | 'steel_rail_monolith'
  | 'steam_mill_foundry'
  | 'wind_water_array'
  | 'nuclear_cooling_complex'
  | 'spaceport_gantry'
  | 'quantum_cryo_sanctuary'
  | 'tokamak_fusion_ring'
  | 'photonic_prism_mind'
  | 'bio_mycelium_dome'
  | 'supercond_maglev_spire'
  | 'iron_curtain_citadel'
  | 'chaos_mutant_monument';

export interface HeroLandmarkSpec {
  id: string;
  kind: HeroLandmarkKind;
  name: string;
  subtitle: string;
  gridX: number;
  gridZ: number;
  baseY: number;
  scale: number;
  accentHex: number;
  secondaryHex: number;
  rotationSpeed: number;
  isChaosMutant?: boolean;
  chaosOperator?:
    | 'spawn'
    | 'collision_fusion'
    | 'hypertrophic_takeover'
    | 'fission'
    | 'atavism'
    | 'dissolution';
  chaosTraitsTag?: string;
}

export type AgentKind =
  | 'ocean_ship'
  | 'canal_barge'
  | 'rail_train'
  | 'road_caravan'
  | 'orbital_satellite'
  | 'meridian_orb'
  | 'data_pulse';

export interface VoxelAgentTrack {
  id: string;
  kind: AgentKind;
  colorHex: number;
  waypoints: Array<{ x: number; y: number; z: number }>;
  speed: number;
  phase: number;
  size: [number, number, number];
}

export interface StrataStatus {
  clayActive: boolean;
  copperActive: boolean;
  ironActive: boolean;
  coalActive: boolean;
}

export type LightingMoodId =
  | 'dawn_kiln'
  | 'bright_maritime'
  | 'amber_foundry'
  | 'twilight_cyber'
  | 'gallery_quantum'
  | 'chiaroscuro_bronze';

export interface AtmosphereProfile {
  smokeIntensity: number; // 0..1 industrial exhaust particles
  sporeIntensity: number; // 0..1 clean negentropy glowing motes
  seaFogged: boolean; // true when compass is knocked out
  sunWarmth: number; // 0..1 warm gallery daylight vs cool crisp crystal tint
  chaosShockLevel: number; // 0..1 chaos avalanche visual energy
  lightingMood: LightingMoodId;
  accentGlowHex: number;
}

export interface CultureVisualSummary {
  archStyleLabel: string;
  socialFeatureLabel: string;
  chaosHeadline: string | null;
  chaosMechanism: string | null;
  chaosPos: { x: number; y: number; z: number } | null;
}

export interface VoxelWorldModel {
  id: string;
  isEarthZero: boolean;
  epoch: EpochNumber;
  civilizationName: string;
  blocks: VoxelBlock[];
  landmarks: HeroLandmarkSpec[];
  agents: VoxelAgentTrack[];
  strata: StrataStatus;
  atmosphere: AtmosphereProfile;
  cultureSummary: CultureVisualSummary;
  waterfallPos: { x: number; y: number; z: number };
  summaryBadges: {
    activeInventionsCount: number;
    knockedOutCount: number;
    oceanShipsCount: number;
    hasCanalNetwork: boolean;
    hasOrthogonalRails: boolean;
    hasQuantumCore: boolean;
  };
}

// Deterministic fast hash for repeatable tile variation
function tileNoise(x: number, z: number, seed = 17): number {
  let h = Math.imul(x * 374761393 + z * 668265263 + seed * 1442695041, 1274126177);
  h = ((h ^ (h >>> 13)) >>> 0) % 10000;
  return h / 10000;
}

/**
 * Pure base island heightmap & hydrology (identical geological canvas for Earth 0 & Mirror World,
 * so the real-time Mirror Split Curtain aligns seamlessly at every seam!)
 */
export function sampleBaseIslandElevation(gx: number, gz: number): {
  isOcean: boolean;
  isRiver: boolean;
  elevation: number;
} {
  const cx = gx - HALF_GRID + 0.5;
  const cz = gz - HALF_GRID + 0.5;

  // River cuts from NW mountain spring (-6, -8) through center (0, 1) to SE cliff waterfall (13, 6)
  const riverTargetZ = 0.52 * cx + 0.6 + Math.sin(cx * 0.28) * 1.4;
  const riverDist = Math.abs(cz - riverTargetZ);
  const inRiverSpan = cx >= -8 && cx <= 14;

  // Ocean bay occupies the South-East & South-West outer rim
  const radial = Math.hypot(cx * 0.94, cz * 0.96);
  const coastNoise = Math.sin(cx * 0.32) * 1.15 + Math.cos(cz * 0.29) * 1.1;
  const isSouthBay = cz > 7.8 + Math.sin(cx * 0.35) * 1.2;
  const isEastBay = cx > 9.4 + Math.cos(cz * 0.35) * 1.1 && cz > -4;
  const isOcean = radial > 12.6 + coastNoise || isSouthBay || isEastBay;

  if (isOcean) {
    return { isOcean: true, isRiver: false, elevation: 0 };
  }

  const isRiver = inRiverSpan && riverDist < 1.05;
  if (isRiver) {
    return { isOcean: false, isRiver: true, elevation: 0.35 };
  }

  // NW mountain ridge for sanctuaries / mines / observatories
  const nwDist = Math.hypot(cx + 6.2, cz + 6.2);
  // Central capital terrace
  const centerDist = Math.hypot(cx + 0.5, cz + 0.8);
  // NE secondary terrace (chaos / industry / research zone)
  const neDist = Math.hypot(cx - 5.8, cz + 4.8);

  let elev = 1;
  if (nwDist < 5.6) {
    elev = nwDist < 2.8 ? 3 : 2;
  } else if (centerDist < 4.8) {
    elev = 2;
  } else if (neDist < 4.2) {
    elev = 2;
  } else if (radial < 10.6) {
    elev = 1;
  }

  return { isOcean: false, isRiver: false, elevation: elev };
}

/**
 * Pure utility: maps normalized split ratio [0..1] to world X coordinate for the Mirror Split Curtain.
 * splitRatio = 0 -> 100% Mirror World (curtain parked at left edge -15.5)
 * splitRatio = 0.5 -> 50% Earth 0 (left) / 50% Mirror World (right)
 * splitRatio = 1 -> 100% Earth 0 (curtain parked at right edge +15.5)
 */
export function splitRatioToWorldX(splitRatio: number): number {
  const clamped = Math.max(0, Math.min(1, splitRatio));
  return -15.5 + clamped * 31.0;
}

export interface BuildVoxelWorldParams {
  run: SimulationRun;
  overrides: Record<string, GeneControlState>;
  epoch: EpochNumber;
  isEarthZero: boolean;
  civilizationName: string;
  chaosMirror?: ChaosMirrorModel | null;
  treeModel?: MorphogenesisTreeModel | null;
}

/**
 * 100% pure deterministic generator translating simulation state, 32 historical discoveries,
 * and chaos mutations into a tactile 3D Voxel Geological Diorama.
 */
export function buildVoxelWorldModel(params: BuildVoxelWorldParams): VoxelWorldModel {
  const { run, overrides, epoch, isEarthZero, civilizationName, chaosMirror } = params;
  const snap = run.epochs[epoch - 1] ?? run.finalEpoch;

  const isOut = (id: string) => overrides[id]?.mode === 'knocked_out';
  const isInj = (id: string) => overrides[id]?.mode === 'injected';
  const activeSet = new Set(snap.activeGeneIds);
  const hasGene = (id: string) => !isOut(id) && (activeSet.has(id) || isInj(id));

  // Core material & historical flags driving unmistakable 3D spatial divergence
  const noCeramic = isOut('ceramic');
  const noAgri = isOut('agriculture');
  const noWheel = isOut('wheel');
  const noWriting = isOut('writing');
  const noCopper = isOut('copper');
  const noGlass = isOut('glass');
  const noWillow = isOut('willow') || isOut('antibiotics');
  const noSteel = isOut('steel');
  const noCompass = isOut('compass');
  const noGunpowder = isOut('gunpowder');
  const noClockwork = isOut('clockwork');
  const noSteam = isOut('steam');
  const noFossil = isOut('fossil');
  const noRubber = isOut('rubber');
  const noElectricity = isOut('electricity');
  const noNitrogen = isOut('nitrogen');
  const noSilicon = isOut('silicon');
  const noSpaceflight = isOut('spaceflight');
  const noInternet = isOut('internet');
  const noQuantum = isOut('quantum');
  const noAi = isOut('ai_neural');

  const hasSupercond = isInj('superconductor') || hasGene('superconductor');
  const hasAbsWeapon = isInj('abs_weapon') || snap.phenotype.id === 'iron_fossil';
  const hasPolymerKintsugi = noGlass && hasGene('polymer') && epoch >= 3;
  const hasQuantumCore = epoch >= 5 && !noQuantum && !noSilicon && hasGene('quantum');
  const hasFusionCore = epoch >= 5 && hasGene('fusion');
  const hasSpaceport = epoch >= 4 && !noSpaceflight && hasGene('spaceflight');
  const hasNuclear = epoch >= 4 && hasGene('nuclear');
  const hasBioCompute = epoch >= 5 && hasGene('biocompute');

  const hasCanalNetwork = noCompass || noWheel;
  const hasOrthogonalRails = noRubber && epoch >= 2;
  const lowBurnAscetic = noFossil || noNitrogen || noWillow;

  const strata: StrataStatus = {
    clayActive: !noCeramic,
    copperActive: !noCopper,
    ironActive: !noSteel,
    coalActive: !noFossil,
  };

  const blocks: VoxelBlock[] = [];
  const terrainHeightGrid: number[][] = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(0),
  );
  const occupiedLandmarks = new Set<string>();

  const markLandmarkFootprint = (gx: number, gz: number, radius = 2) => {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        occupiedLandmarks.add(`${gx + dx},${gz + dz}`);
      }
    }
  };

  // Reserve Hero Landmark pads first so city filler blocks never collide with or occlude composite monuments
  const centerPad = { gx: 13, gz: 13 }; // Capital / Era Apex Monument
  const nwPad = { gx: 7, gz: 7 }; // Mountain Sanctuary / Observatory / Martial Monastery
  const nePad = { gx: 20, gz: 7 }; // Industry / Clockwork / Spaceport / Chaos Mutant
  const swPad = { gx: 7, gz: 18 }; // Ceramic Kiln / Windmill / Bio Dome / Nuclear
  markLandmarkFootprint(centerPad.gx, centerPad.gz, 3);
  markLandmarkFootprint(nwPad.gx, nwPad.gz, 2);
  markLandmarkFootprint(nePad.gx, nePad.gz, 2);
  markLandmarkFootprint(swPad.gx, swPad.gz, 2);

  // =========================================================================
  // 1. FLOATING GEOLOGICAL STRATA CROSS-SECTION (Perimeter + Tapered Bedrock)
  // =========================================================================
  for (let gx = 0; gx < GRID_SIZE; gx++) {
    for (let gz = 0; gz < GRID_SIZE; gz++) {
      const wx = gx - HALF_GRID + 0.5;
      const wz = gz - HALF_GRID + 0.5;
      const isEdge = gx === 0 || gx === GRID_SIZE - 1 || gz === 0 || gz === GRID_SIZE - 1;
      const isSecondRim = gx === 1 || gx === GRID_SIZE - 2 || gz === 1 || gz === GRID_SIZE - 2;
      const n = tileNoise(gx, gz, 31);

      if (isEdge) {
        // Layer -1: Clay / Limestone stratum
        blocks.push({
          x: wx,
          y: -0.5,
          z: wz,
          sy: 1.0,
          material: strata.clayActive ? 'terracotta' : 'ore_depleted',
          colorHex: strata.clayActive ? 0xc28a62 : 0x8f887d,
          label: strata.clayActive ? '陶土矿层（陶器基石）' : '枯竭砂岩层（陶器敲除）',
          layer: 'strata',
        });

        // Layer -2: Subterranean Copper Vein
        const isCopperPocket = (gx + gz) % 4 === 0 || n > 0.68;
        if (isCopperPocket) {
          blocks.push({
            x: wx,
            y: -1.5,
            z: wz,
            sy: 1.0,
            material: strata.copperActive ? 'ore_copper' : 'ore_depleted',
            colorHex: strata.copperActive ? (n > 0.82 ? 0x3f8b82 : 0xc67346) : 0x5c5b58,
            label: strata.copperActive ? '红铜与孔雀石矿脉' : '空洞铜脉（铜缆已敲除）',
            layer: 'strata',
          });
        } else {
          blocks.push({
            x: wx,
            y: -1.5,
            z: wz,
            sy: 1.0,
            material: 'sandstone',
            colorHex: 0x998e7e,
            label: '沉积石灰岩层',
            layer: 'strata',
          });
        }

        // Layer -3: Subterranean Iron & Coal/Oil Seams
        const isCoalBand = (gx * 3 + gz) % 5 === 0 || n < 0.28;
        const isIronBand = !isCoalBand && ((gx + gz * 2) % 4 === 1 || n > 0.72);
        if (isCoalBand) {
          blocks.push({
            x: wx,
            y: -2.5,
            z: wz,
            sy: 1.0,
            material: strata.coalActive ? 'ore_coal' : 'ore_depleted',
            colorHex: strata.coalActive ? 0x262a31 : 0x6d6a63,
            label: strata.coalActive ? '深层黑煤与古石油带' : '无煤枯竭岩带（煤油已敲除）',
            layer: 'strata',
          });
        } else if (isIronBand) {
          blocks.push({
            x: wx,
            y: -2.5,
            z: wz,
            sy: 1.0,
            material: strata.ironActive ? 'ore_iron' : 'ore_depleted',
            colorHex: strata.ironActive ? 0x8a4d3a : 0x6d6a63,
            label: strata.ironActive ? '赤铁矿带（钢铁基石）' : '贫铁矿带（钢铁已敲除）',
            layer: 'strata',
          });
        } else {
          blocks.push({
            x: wx,
            y: -2.5,
            z: wz,
            sy: 1.0,
            material: 'bedrock',
            colorHex: 0x52565e,
            label: '深层花岗基岩',
            layer: 'strata',
          });
        }
      }

      // Layer -4: Tapered sculpted floating geological underside (museum plinth feel)
      if (isSecondRim && n > 0.12) {
        blocks.push({
          x: wx,
          y: -3.5,
          z: wz,
          sy: 1.0,
          material: 'bedrock',
          colorHex: 0x3b3f47,
          label: '悬浮大陆基岩底盘',
          layer: 'strata',
        });
      }
    }
  }

  // =========================================================================
  // 2. SURFACE TERRAIN, HYDROLOGY, ROADS / CANALS / RAILS, BUILDINGS & TREES
  // =========================================================================
  const urbanPalette = (() => {
    if (hasAbsWeapon) return { wall: 'obsidian' as VoxelMaterialKind, hex: 0x363b45, roof: 0x7c2d12 };
    if (noCeramic) return { wall: 'lacquer' as VoxelMaterialKind, hex: 0x993326, roof: 0xd4a34f };
    if (noGlass) return { wall: 'bronze' as VoxelMaterialKind, hex: 0x454038, roof: 0xc2984b };
    if (noWillow) return { wall: 'sandstone' as VoxelMaterialKind, hex: 0xd2bd98, roof: 0xc9963b };
    if (noRubber) return { wall: 'obsidian' as VoxelMaterialKind, hex: 0x56616e, roof: 0x8ea0b2 };
    if (noCopper || noSilicon) return { wall: 'crystal' as VoxelMaterialKind, hex: 0x9bc7dd, roof: 0x2674a0 };
    if (hasBioCompute) return { wall: 'porcelain' as VoxelMaterialKind, hex: 0xc9ddd0, roof: 0x287851 };
    if (epoch >= 4) return { wall: 'porcelain' as VoxelMaterialKind, hex: 0x8aa8b5, roof: 0x3b5668 };
    if (epoch >= 3) return { wall: 'sandstone' as VoxelMaterialKind, hex: 0xcfbda2, roof: 0x9d533d };
    if (epoch >= 2) return { wall: 'terracotta' as VoxelMaterialKind, hex: 0xd0a178, roof: 0xb35b3a };
    return { wall: 'terracotta' as VoxelMaterialKind, hex: 0xd4ae86, roof: 0xb8623d };
  })();

  // Industrial smog slightly desaturates grass in high-burn E3/E4 fossil worlds
  const highSmog = epoch >= 3 && !noFossil && !hasFusionCore && !hasSupercond && snap.debts.eco >= 36;

  for (let gx = 0; gx < GRID_SIZE; gx++) {
    for (let gz = 0; gz < GRID_SIZE; gz++) {
      const wx = gx - HALF_GRID + 0.5;
      const wz = gz - HALF_GRID + 0.5;
      const { isOcean, isRiver, elevation } = sampleBaseIslandElevation(gx, gz);
      const n = tileNoise(gx, gz, 97);

      if (isOcean) {
        terrainHeightGrid[gx][gz] = 0.5;
        blocks.push({
          x: wx,
          y: 0.25,
          z: wz,
          sy: 0.5,
          material: 'water',
          colorHex: noCompass ? 0x5c7c85 : 0x3b8ea0,
          label: noCompass ? '迷雾封锁外海（缺指南针）' : '远洋贸易海域',
          layer: 'water',
        });
        continue;
      }

      // Inland Grand Canal carved straight across when compass or wheel is knocked out!
      const isCarvedCanal =
        hasCanalNetwork &&
        ((gz === 13 && gx >= 5 && gx <= 22) || (gx === 13 && gz >= 6 && gz <= 20)) &&
        !occupiedLandmarks.has(`${gx},${gz}`);

      if (isRiver || isCarvedCanal) {
        terrainHeightGrid[gx][gz] = 0.65;
        blocks.push({
          x: wx,
          y: 0.32,
          z: wz,
          sy: 0.64,
          material: isCarvedCanal ? 'canal' : 'water',
          colorHex: isCarvedCanal ? 0x2d9c92 : 0x4ba3b3,
          label: isCarvedCanal ? '内陆青绿大运河（代偿水运）' : '岛屿淡水河道',
          layer: 'water',
        });
        continue;
      }

      const h = elevation;
      terrainHeightGrid[gx][gz] = h;

      // Determine surface road / orthogonal steel rail / farmland / meadow
      const isOrthoGrid =
        hasOrthogonalRails &&
        (gx % 5 === 3 || gz % 5 === 3) &&
        h <= 2 &&
        !occupiedLandmarks.has(`${gx},${gz}`);

      const isStandardRoad =
        !hasOrthogonalRails &&
        !isCarvedCanal &&
        (Math.abs(gx - 13) === 0 || Math.abs(gz - 13) === 0 || (epoch >= 3 && Math.abs(gx - gz) <= 0)) &&
        gx >= 4 &&
        gx <= 23 &&
        gz >= 4 &&
        gz <= 21 &&
        !occupiedLandmarks.has(`${gx},${gz}`);

      const isFarmZone =
        !noAgri &&
        gx >= 3 &&
        gx <= 11 &&
        gz >= 11 &&
        gz <= 20 &&
        h === 1 &&
        !isOrthoGrid &&
        !isStandardRoad &&
        !occupiedLandmarks.has(`${gx},${gz}`);

      let surfMat: VoxelMaterialKind = 'meadow';
      let surfColor = highSmog ? 0x8e9376 : 0x7fa36b;
      let surfLabel = '生态草甸丘陵';

      if (h >= 3) {
        surfMat = 'sandstone';
        surfColor = noWillow ? 0xcab896 : 0x9b9589;
        surfLabel = noWillow ? '雪峰禅修高台' : '高地矿岩山脊';
      } else if (isOrthoGrid) {
        surfMat = 'rail';
        surfColor = 0x5c6773;
        surfLabel = '90° 正交冷钢轨道（缺橡胶代偿）';
      } else if (isStandardRoad) {
        surfMat = noWheel ? 'sandstone' : 'road';
        surfColor =
          epoch >= 4 && !noInternet
            ? 0x62707c
            : noWheel
              ? 0xc4b299
              : 0xb0a38e;
        surfLabel =
          epoch >= 4 && !noInternet
            ? '光纤互联干道'
            : noWheel
              ? '阶梯石板步径（缺轮轴）'
              : '商贸大道';
      } else if (isFarmZone) {
        surfMat = 'farm';
        surfColor = noNitrogen && epoch >= 3 ? 0x90a96b : n > 0.5 ? 0xd8b45c : 0xc7a04a;
        surfLabel = noNitrogen && epoch >= 3 ? '低耗菌群生态农田' : '驯化梯田农耕区';
      } else if (noAgri && h === 1 && n > 0.45) {
        surfMat = 'sandstone';
        surfColor = 0xc5b28c;
        surfLabel = '游牧迁徙草原（缺农耕）';
      } else if (h === 2) {
        surfMat = 'sandstone';
        surfColor = 0xd2c8b6;
        surfLabel = '城邦石灰岩台地';
      }

      blocks.push({
        x: wx,
        y: h * 0.5,
        z: wz,
        sy: h,
        material: surfMat,
        colorHex: surfColor,
        label: surfLabel,
        layer: 'terrain',
      });

      // Glowing gold fiber-optic vein inlaid on roads in E4+ when Internet is active
      if (isStandardRoad && epoch >= 4 && !noInternet && (gx + gz) % 2 === 0) {
        blocks.push({
          x: wx,
          y: h + 0.06,
          z: wz,
          sy: 0.1,
          sx: 0.28,
          sz: 0.28,
          material: 'quantum_gold',
          colorHex: 0xe6b85c,
          label: '光纤神经脉络',
          layer: 'infra',
        });
      }

      // Raised steel rail sleepers when rubber is knocked out
      if (isOrthoGrid) {
        blocks.push({
          x: wx,
          y: h + 0.14,
          z: wz,
          sy: 0.22,
          sx: 0.72,
          sz: 0.72,
          material: 'obsidian',
          colorHex: 0x3b444f,
          label: '刚性高架轨枕',
          layer: 'infra',
        });
        continue;
      }

      if (occupiedLandmarks.has(`${gx},${gz}`) || isStandardRoad) continue;

      // Resolve social morphology & architectural style from real simulation hormones, genes & epoch
      const isAsceticPagoda = noWillow || noCeramic || lowBurnAscetic;
      const isOligarchicWalled =
        !isAsceticPagoda &&
        (hasAbsWeapon || noGlass || isOut('paper') || snap.hormones.cor >= 82);
      const isClockworkCastle = noGunpowder && epoch >= 2;
      const isSteamFoundry =
        epoch >= 2 && epoch <= 3 && !noSteam && !noFossil && !isAsceticPagoda && !isClockworkCastle;
      const isBrutalistHive = hasOrthogonalRails;
      const isModernSkyline = epoch >= 4 && !noGlass && !noRubber && !isAsceticPagoda && !hasAbsWeapon;
      const isOpenCivicAgora = !isOligarchicWalled && !isBrutalistHive && epoch <= 3;

      // Clear scenic SE sightline corridor in front of the central Hero Monument so it commands the diorama
      const inCameraSightline =
        gx >= centerPad.gx + 1 &&
        gx <= centerPad.gx + 4 &&
        gz >= centerPad.gz + 1 &&
        gz <= centerPad.gz + 4;

      const distToCenter = Math.hypot(gx - centerPad.gx, gz - centerPad.gz);

      // SOCIAL MORPHOLOGY A: Oligarchic Fortified Inner Ring Wall + Corner Watchtowers!
      const isFortressRing =
        isOligarchicWalled &&
        epoch >= 2 &&
        distToCenter >= 4.2 &&
        distToCenter <= 5.05 &&
        !inCameraSightline &&
        !isFarmZone &&
        h >= 1;

      if (isFortressRing) {
        const isBastion = (gx + gz) % 4 === 0;
        const wallH = isBastion ? 1.85 : 1.15;
        blocks.push({
          x: wx,
          y: h + wallH * 0.5,
          z: wz,
          sy: wallH,
          sx: isBastion ? 0.92 : 0.88,
          sz: isBastion ? 0.92 : 0.88,
          material: hasAbsWeapon ? 'obsidian' : noGlass ? 'bronze' : 'sandstone',
          colorHex: hasAbsWeapon ? 0x2d323b : noGlass ? 0x4b4235 : 0x8f8370,
          label: isBastion ? '高墙寡头瞭望箭塔（社会阶层隔离）' : '密室寡头内城围墙（高垄断社会结构）',
          layer: 'building',
        });
        if (isBastion) {
          blocks.push({
            x: wx,
            y: h + wallH + 0.16,
            z: wz,
            sy: 0.24,
            sx: 0.44,
            sz: 0.44,
            material: 'emissive_warm',
            colorHex: hasAbsWeapon ? 0xe05536 : 0xf4b952,
            label: '城墙警戒烽火灯',
            layer: 'building',
          });
        }
        continue;
      }

      // SOCIAL MORPHOLOGY B: Open Civic Market Awnings & Sunlit Agora Plazas near avenues!
      const nearAvenue = Math.abs(gx - 13) === 1 || Math.abs(gz - 13) === 1;
      if (isOpenCivicAgora && nearAvenue && distToCenter > 3.6 && distToCenter < 8.5 && n > 0.55) {
        const awningColor = (gx + gz) % 2 === 0 ? 0xc8553d : 0x2c857d;
        blocks.push({
          x: wx,
          y: h + 0.35,
          z: wz,
          sy: 0.52,
          sx: 0.62,
          sz: 0.62,
          material: 'sandstone',
          colorHex: 0xe3d7c2,
          label: '平权开放集市廊柱',
          layer: 'building',
        });
        blocks.push({
          x: wx,
          y: h + 0.72,
          z: wz,
          sy: 0.18,
          sx: 0.88,
          sz: 0.88,
          material: 'terracotta',
          colorHex: awningColor,
          label: '市民集市彩篷（平权开放社会）',
          layer: 'building',
        });
        continue;
      }

      // Urban settlement clustering grows outward from center across E1 -> E5 with rich architectural silhouettes
      const urbanRadius = lowBurnAscetic
        ? 4.6 + epoch * 1.15
        : 5.0 + epoch * 1.55;

      if (distToCenter < urbanRadius && !isFarmZone && !inCameraSightline && n > 0.36) {
        const frontDampen = gx + gz > 27 ? 0.74 : 1.0;
        const heightBase =
          epoch === 1
            ? 0.72 + n * 0.5
            : epoch === 2
              ? 0.95 + n * 0.8
              : epoch === 3
                ? 1.15 + n * 1.15
                : epoch === 4
                  ? 1.45 + n * 1.65
                  : 1.65 + n * 2.0;
        const bHeight = (lowBurnAscetic ? Math.min(2.0, heightBase * 0.75) : heightBase) * frontDampen;
        const distLabel = buildDistrictLabel(
          epoch,
          noGlass,
          noWillow,
          noRubber,
          noCeramic,
          noGunpowder,
          noAgri,
        );

        if (isAsceticPagoda) {
          // STYLE 1: Stepped Multi-Eave Pagoda / Lacquer & Sandstone Courtyard Pavilion
          const tier1H = bHeight * 0.58;
          blocks.push({
            x: wx,
            y: h + tier1H * 0.5,
            z: wz,
            sy: tier1H,
            sx: 0.76,
            sz: 0.76,
            material: noCeramic ? 'lacquer' : 'sandstone',
            colorHex: noCeramic ? 0x993022 : 0xd6c3a1,
            label: distLabel,
            layer: 'building',
          });
          // Wide overhanging pagoda eave collar
          blocks.push({
            x: wx,
            y: h + tier1H + 0.1,
            z: wz,
            sy: 0.16,
            sx: 0.96,
            sz: 0.96,
            material: noCeramic ? 'quantum_gold' : 'terracotta',
            colorHex: noCeramic ? 0xd9a441 : 0x5c4b3c,
            label: '多层飞檐挑角（东方窑火/禅林形制）',
            layer: 'building',
          });
          // Recessed upper wooden lantern pavilion
          const tier2H = Math.max(0.4, bHeight * 0.44);
          blocks.push({
            x: wx,
            y: h + tier1H + 0.18 + tier2H * 0.5,
            z: wz,
            sy: tier2H,
            sx: 0.52,
            sz: 0.52,
            material: n > 0.64 ? 'emissive_warm' : 'sandstone',
            colorHex: n > 0.64 ? 0xf6c468 : 0xe5d8c0,
            label: '修持楼阁暖灯窗格',
            layer: 'building',
          });
          // Top narrow roof crown
          blocks.push({
            x: wx,
            y: h + tier1H + 0.18 + tier2H + 0.12,
            z: wz,
            sy: 0.2,
            sx: 0.7,
            sz: 0.7,
            material: noWillow ? 'brass' : 'terracotta',
            colorHex: noWillow ? 0xc8963c : 0x9c452d,
            label: '攒尖顶冠',
            layer: 'building',
          });
        } else if (isClockworkCastle) {
          // STYLE 2: Steep Pitched Medieval Slate Turrets & Brass Guild Clock Houses (No Gunpowder)
          blocks.push({
            x: wx,
            y: h + bHeight * 0.5,
            z: wz,
            sy: bHeight,
            sx: 0.78,
            sz: 0.78,
            material: 'facade_tower',
            colorHex: 0xc2b69f,
            label: distLabel,
            layer: 'building',
          });
          // Stepped pitched slate roof (2 narrowing tiers)
          blocks.push({
            x: wx,
            y: h + bHeight + 0.18,
            z: wz,
            sy: 0.3,
            sx: 0.84,
            sz: 0.84,
            material: 'obsidian',
            colorHex: 0x3b4d5e,
            label: '哥特陡坡青石板屋脊',
            layer: 'building',
          });
          blocks.push({
            x: wx,
            y: h + bHeight + 0.48,
            z: wz,
            sy: 0.34,
            sx: 0.46,
            sz: 0.46,
            material: n > 0.65 ? 'brass' : 'obsidian',
            colorHex: n > 0.65 ? 0xd4a246 : 0x2d3c4a,
            label: n > 0.65 ? '黄铜发条钟楼尖顶' : '城堡瞭望尖塔',
            layer: 'building',
          });
        } else if (isSteamFoundry) {
          // STYLE 3: Red-Brick Steam Foundries, Glowing Furnace Grates & Iron Smokestacks
          blocks.push({
            x: wx,
            y: h + bHeight * 0.5,
            z: wz,
            sy: bHeight,
            sx: 0.82,
            sz: 0.82,
            material: 'facade_tower',
            colorHex: n > 0.55 ? 0xb45c43 : 0xc49573,
            label: '红砖蒸汽工坊与冶金厂房',
            layer: 'building',
          });
          // Sawtooth dark slate factory roof
          blocks.push({
            x: wx,
            y: h + bHeight + 0.14,
            z: wz,
            sy: 0.24,
            sx: 0.86,
            sz: 0.64,
            material: 'obsidian',
            colorHex: 0x404752,
            label: '锯齿形天窗厂房屋顶',
            layer: 'building',
          });
          // Tall iron smokestack + glowing ember firebox on larger mills
          if (n > 0.58) {
            blocks.push({
              x: wx + 0.22,
              y: h + bHeight + 0.72,
              z: wz - 0.18,
              sy: 1.15,
              sx: 0.22,
              sz: 0.22,
              material: 'obsidian',
              colorHex: 0x2c3038,
              label: '高燃工业铸铁烟囱',
              layer: 'building',
            });
            blocks.push({
              x: wx - 0.16,
              y: h + 0.32,
              z: wz + 0.34,
              sy: 0.28,
              sx: 0.3,
              sz: 0.18,
              material: 'emissive_warm',
              colorHex: 0xff9436,
              label: '炽热蒸汽锅炉火口',
              layer: 'building',
            });
          }
        } else if (isBrutalistHive) {
          // STYLE 4: Brutalist Stepped Cold-Steel Monoliths + Horizontal Rail Ribs
          blocks.push({
            x: wx,
            y: h + bHeight * 0.5,
            z: wz,
            sy: bHeight,
            sx: 0.82,
            sz: 0.82,
            material: 'facade_tower',
            colorHex: 0x525d69,
            label: distLabel,
            layer: 'building',
          });
          // Protruding rigid steel rib collar mid-height
          blocks.push({
            x: wx,
            y: h + bHeight * 0.62,
            z: wz,
            sy: 0.16,
            sx: 0.94,
            sz: 0.94,
            material: 'obsidian',
            colorHex: 0x2f3842,
            label: '刚性标准化钢结构肋梁',
            layer: 'building',
          });
          blocks.push({
            x: wx,
            y: h + bHeight + 0.14,
            z: wz,
            sy: 0.22,
            sx: 0.64,
            sz: 0.64,
            material: 'brass',
            colorHex: 0x8ea0b2,
            label: '高秩序信号顶舱',
            layer: 'building',
          });
        } else if (isModernSkyline) {
          // STYLE 5: Tiered Setback Glass-Travertine Skyscrapers + Lit Window Bands + Sky-Gardens
          const podiumH = bHeight * 0.55;
          const upperH = bHeight * 0.52;
          // Travertine architectural podium with crisp facade grid
          blocks.push({
            x: wx,
            y: h + podiumH * 0.5,
            z: wz,
            sy: podiumH,
            sx: 0.84,
            sz: 0.84,
            material: 'facade_tower',
            colorHex: n > 0.6 ? 0x7b99a8 : 0xbdb5a4,
            label: distLabel,
            layer: 'building',
          });
          // Recessed glazed upper tower shaft
          blocks.push({
            x: wx,
            y: h + podiumH + upperH * 0.5,
            z: wz,
            sy: upperH,
            sx: 0.62,
            sz: 0.62,
            material: 'facade_tower',
            colorHex: hasBioCompute ? 0x79ab96 : 0x67889c,
            label: '现代玻璃与复合材质高层塔楼',
            layer: 'building',
          });
          // Luminous warm/cyan architectural light band or rooftop sky-garden!
          if (n > 0.62 && !noElectricity) {
            blocks.push({
              x: wx,
              y: h + podiumH + upperH + 0.1,
              z: wz,
              sy: 0.16,
              sx: 0.66,
              sz: 0.66,
              material: epoch >= 5 && !noQuantum ? 'emissive_anomaly' : 'emissive_warm',
              colorHex: epoch >= 5 && !noQuantum ? 0x60d2e8 : 0xf7ca6a,
              label: epoch >= 5 ? '量子互联光冠天台' : '电气都会霓虹灯冠',
              layer: 'building',
            });
          } else {
            blocks.push({
              x: wx,
              y: h + podiumH + upperH + 0.12,
              z: wz,
              sy: 0.2,
              sx: 0.54,
              sz: 0.54,
              material: 'forest',
              colorHex: 0x4b9468,
              label: '屋顶生态空中花园',
              layer: 'building',
            });
          }
          // Spire antenna on tallest E5 towers
          if (epoch >= 5 && n > 0.78) {
            blocks.push({
              x: wx,
              y: h + podiumH + upperH + 0.58,
              z: wz,
              sy: 0.75,
              sx: 0.1,
              sz: 0.1,
              material: 'brass',
              colorHex: 0xd9b05c,
              label: '通讯与量子中继尖塔',
              layer: 'building',
            });
          }
        } else {
          // STYLE 6: Classical Terracotta / Dark Bronze Acoustic / Obsidian Monolith with Stepped Crown
          blocks.push({
            x: wx,
            y: h + bHeight * 0.5,
            z: wz,
            sy: bHeight,
            sx: 0.8,
            sz: 0.8,
            material: noGlass || hasAbsWeapon ? urbanPalette.wall : 'facade_tower',
            colorHex: urbanPalette.hex,
            label: distLabel,
            layer: 'building',
          });
          // Stepped architectural roof or kintsugi gold repair crown
          const capMat: VoxelMaterialKind = hasPolymerKintsugi
            ? 'emissive_warm'
            : noGlass
              ? 'brass'
              : 'terracotta';
          blocks.push({
            x: wx,
            y: h + bHeight + 0.14,
            z: wz,
            sy: 0.24,
            sx: 0.88,
            sz: 0.88,
            material: capMat,
            colorHex: hasPolymerKintsugi ? 0xf2c252 : urbanPalette.roof,
            label: hasPolymerKintsugi ? '金缮树脂发光修复顶冠' : '红陶坡顶屋檐',
            layer: 'building',
          });
          if (n > 0.6) {
            blocks.push({
              x: wx,
              y: h + bHeight + 0.34,
              z: wz,
              sy: 0.2,
              sx: 0.48,
              sz: 0.48,
              material: noGlass ? 'emissive_warm' : 'terracotta',
              colorHex: noGlass ? 0xf0b84c : urbanPalette.roof,
              label: noGlass ? '声波共振铜铃灯顶' : '屋脊气窗',
              layer: 'building',
            });
          }
        }
      } else if (noAgri && h === 1 && n > 0.78 && distToCenter > 4) {
        // Nomadic felt yurts with warm hearth glow when agriculture is knocked out
        blocks.push({
          x: wx,
          y: h + 0.32,
          z: wz,
          sy: 0.56,
          sx: 0.74,
          sz: 0.74,
          material: 'porcelain',
          colorHex: 0xece3d0,
          label: '游牧迁徙穹帐（缺农耕）',
          layer: 'building',
        });
        blocks.push({
          x: wx,
          y: h + 0.68,
          z: wz,
          sy: 0.2,
          sx: 0.42,
          sz: 0.42,
          material: 'terracotta',
          colorHex: 0xb85838,
          label: '游牧穹顶织毯',
          layer: 'building',
        });
      } else if (!isFarmZone && n > 0.62 && h >= 1 && h <= 2) {
        // Multi-tiered sculpted voxel trees (warm bark trunk + layered canopy)
        const treeColor = noWillow
          ? 0x5c804d
          : hasBioCompute
            ? 0x2f9970
            : highSmog
              ? 0x747c58
              : n > 0.82
                ? 0x457241
                : 0x5d8a4b;
        blocks.push({
          x: wx,
          y: h + 0.22,
          z: wz,
          sy: 0.44,
          sx: 0.24,
          sz: 0.24,
          material: 'terracotta',
          colorHex: 0x6e4f38,
          label: '林木树干',
          layer: 'foliage',
        });
        const crownH = 0.65 + (n - 0.62) * 1.1;
        blocks.push({
          x: wx,
          y: h + 0.44 + crownH * 0.5,
          z: wz,
          sy: crownH,
          sx: 0.64,
          sz: 0.64,
          material: 'forest',
          colorHex: treeColor,
          label: hasBioCompute ? '活体荧光共生林' : '微缩生态林木',
          layer: 'foliage',
        });
      }
    }
  }

  // =========================================================================
  // 3. COMPOSITE HERO LANDMARKS (3–12 part sculpted 3D architectural focal points)
  // =========================================================================
  const landmarks: HeroLandmarkSpec[] = [];

  // (A) CENTRAL CAPITAL MONUMENT — defines the era & primary civilization identity!
  const centerY = terrainHeightGrid[centerPad.gx][centerPad.gz] || 2;
  if (hasAbsWeapon) {
    landmarks.push({
      id: 'hero-center',
      kind: 'iron_curtain_citadel',
      name: '黑曜铁幕中枢壁垒',
      subtitle: '绝对威慑封锁与高秩序冻存核心',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.15,
      accentHex: 0x363b45,
      secondaryHex: 0xc2410c,
      rotationSpeed: 0.15,
    });
  } else if (hasSupercond) {
    landmarks.push({
      id: 'hero-center',
      kind: 'supercond_maglev_spire',
      name: '室温超导悬浮圣塔',
      subtitle: '零损耗迈斯纳磁浮能源中枢',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.15,
      accentHex: 0x2b8cbe,
      secondaryHex: 0xe6c36e,
      rotationSpeed: 0.9,
    });
  } else if (noGlass) {
    landmarks.push({
      id: 'hero-center',
      kind: 'bronze_acoustic_hall',
      name: hasPolymerKintsugi ? '金缮树脂声学穹殿' : '黑青铜声波听诊巨殿',
      subtitle: hasPolymerKintsugi
        ? '早产树脂金缮缝合失明断口'
        : '敲除玻璃代偿：哑光青铜暗室与旋转声学反射碟',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.15,
      accentHex: 0x4b4439,
      secondaryHex: hasPolymerKintsugi ? 0xf2c94c : 0xc69749,
      rotationSpeed: 0.55,
    });
  } else if (noWillow) {
    landmarks.push({
      id: 'hero-center',
      kind: 'martial_meridian_monastery',
      name: '灵肉内观武道大禅院',
      subtitle: '敲除草药医药代偿：阶梯砂岩锻体殿与经脉金环',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.15,
      accentHex: 0xd9c7a8,
      secondaryHex: 0xd99b38,
      rotationSpeed: 0.5,
    });
  } else if (noCompass) {
    landmarks.push({
      id: 'hero-center',
      kind: 'armillary_star_tower',
      name: '青铜浑天观星巨塔',
      subtitle: '敲除指南针代偿：放弃海权、以星象几何定疆',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.15,
      accentHex: 0x3f7f78,
      secondaryHex: 0xd6a752,
      rotationSpeed: 0.6,
    });
  } else if (noGunpowder) {
    landmarks.push({
      id: 'hero-center',
      kind: 'clockwork_bastion',
      name: '黄铜发条重甲钟楼',
      subtitle: '敲除火药代偿：城堡永存并长出咬合旋转巨齿轮',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.15,
      accentHex: 0x8d8274,
      secondaryHex: 0xd49c42,
      rotationSpeed: 0.7,
    });
  } else if (noRubber && epoch >= 2) {
    landmarks.push({
      id: 'hero-center',
      kind: 'steel_rail_monolith',
      name: '零公差冷钢齿轨中枢',
      subtitle: '敲除橡胶代偿：绝对刚性正交高架秩序枢纽',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.15,
      accentHex: 0x4b5563,
      secondaryHex: 0x94a3b8,
      rotationSpeed: 0.35,
    });
  } else if (noCopper || (noSilicon && epoch >= 4)) {
    landmarks.push({
      id: 'hero-center',
      kind: 'photonic_prism_mind',
      name: '纯光波导棱镜光脑塔',
      subtitle: '敲除铜/硅脱壳：透明晶体折射无热阻算力',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.15,
      accentHex: 0x67c6e3,
      secondaryHex: 0xf0e6c8,
      rotationSpeed: 0.65,
    });
  } else if (noCeramic) {
    landmarks.push({
      id: 'hero-center',
      kind: 'lacquer_organic_pavilion',
      name: '生漆活体器物圣阁',
      subtitle: '敲除陶器代偿：层叠朱漆与生物菌膜有机建筑',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.15,
      accentHex: 0xa13325,
      secondaryHex: 0xdfb15b,
      rotationSpeed: 0.4,
    });
  } else if (hasQuantumCore) {
    landmarks.push({
      id: 'hero-center',
      kind: 'quantum_cryo_sanctuary',
      name: '极低温量子计算机圣殿',
      subtitle: '黄金稀释制冷吊灯与量子纠缠相干环',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.2,
      accentHex: 0xd9a84e,
      secondaryHex: 0x38bdf8,
      rotationSpeed: 0.75,
    });
  } else if (epoch === 1) {
    landmarks.push({
      id: 'hero-center',
      kind: 'pottery_kiln_citadel',
      name: '彩陶窑火与轴心圣坛',
      subtitle: '人类最初的火土化学、陶器与定居秩序',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.1,
      accentHex: 0xc26d47,
      secondaryHex: 0xe3cba6,
      rotationSpeed: 0.25,
    });
  } else if (epoch === 2) {
    landmarks.push({
      id: 'hero-center',
      kind: noClockwork ? 'armillary_star_tower' : 'clockwork_bastion',
      name: noClockwork ? '日晷星象城邦坛' : '大航海钟表枢机塔',
      subtitle: noClockwork ? '无机械钟表：以天体潮汐节律治理城邦' : '印刷、罗盘与机械擒纵开启近代秩序',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.1,
      accentHex: 0xc89a6c,
      secondaryHex: 0xd4a448,
      rotationSpeed: 0.5,
    });
  } else if (epoch === 3) {
    landmarks.push({
      id: 'hero-center',
      kind: noSteam ? 'wind_water_array' : 'steam_mill_foundry',
      name: noSteam ? '风帆水轮巨塔工坊' : '蒸汽电气都会总站',
      subtitle: noSteam ? '敲除蒸汽机代偿：无黑烟巨型风帆水车矩阵' : '交流电网、冷链与现代医药撑起工业大城',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.1,
      accentHex: noSteam ? 0xd2b992 : 0xa54b38,
      secondaryHex: 0xd8a64d,
      rotationSpeed: 0.65,
    });
  } else {
    landmarks.push({
      id: 'hero-center',
      kind: 'glass_observatory_spire',
      name: !noAi && epoch >= 5 ? '神经算力玻璃云塔' : '硅基玻璃观测摩天塔',
      subtitle: !noAi && epoch >= 5 ? '深度智能与硅基光纤互联中枢' : '实证光学、高纯硅芯片与全球互联象征',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.15,
      accentHex: 0x99cbd6,
      secondaryHex: 0xe2b75c,
      rotationSpeed: 0.45,
    });
  }

  // (B) NW MOUNTAIN RIDGE LANDMARK
  const nwY = terrainHeightGrid[nwPad.gx][nwPad.gz] || 3;
  if (noWillow) {
    landmarks.push({
      id: 'hero-nw',
      kind: 'martial_meridian_monastery',
      name: '雪峰呼吸吐纳修道院',
      subtitle: '肉身苦修与神经自律高地',
      gridX: nwPad.gx,
      gridZ: nwPad.gz,
      baseY: nwY,
      scale: 0.85,
      accentHex: 0xd2be9a,
      secondaryHex: 0xe0a841,
      rotationSpeed: 0.45,
    });
  } else if (hasFusionCore) {
    landmarks.push({
      id: 'hero-nw',
      kind: 'tokamak_fusion_ring',
      name: '托卡马克核聚变星环',
      subtitle: '人造太阳磁约束零碳负熵炉',
      gridX: nwPad.gx,
      gridZ: nwPad.gz,
      baseY: nwY,
      scale: 0.9,
      accentHex: 0xd99b38,
      secondaryHex: 0x38bdf8,
      rotationSpeed: 1.1,
    });
  } else if (noCompass || noWriting) {
    landmarks.push({
      id: 'hero-nw',
      kind: 'armillary_star_tower',
      name: noWriting ? '巨石声律口传观象台' : '山巅星轨定疆浑天台',
      subtitle: noWriting ? '以声律与星象记忆替代书面文字' : '内陆高塔精确测绘四季星轨',
      gridX: nwPad.gx,
      gridZ: nwPad.gz,
      baseY: nwY,
      scale: 0.85,
      accentHex: 0x458077,
      secondaryHex: 0xdcb05c,
      rotationSpeed: 0.5,
    });
  } else if (epoch >= 4 && hasSpaceport) {
    landmarks.push({
      id: 'hero-nw',
      kind: 'spaceport_gantry',
      name: '运载火箭航天发射塔',
      subtitle: '脱离行星重力井与近地卫星星座',
      gridX: nwPad.gx,
      gridZ: nwPad.gz,
      baseY: nwY,
      scale: 0.9,
      accentHex: 0xe5e0d5,
      secondaryHex: 0xc25438,
      rotationSpeed: 0.2,
    });
  } else {
    landmarks.push({
      id: 'hero-nw',
      kind: noGlass ? 'bronze_acoustic_hall' : 'pottery_kiln_citadel',
      name: noGlass ? '山脊青铜共振听筒阵' : '山麓陶窑与自然哲学坛',
      subtitle: noGlass ? '远程声波中继站' : '经典窑火工艺与早慧实证起点',
      gridX: nwPad.gx,
      gridZ: nwPad.gz,
      baseY: nwY,
      scale: 0.8,
      accentHex: noGlass ? 0x4c4438 : 0xc06c47,
      secondaryHex: 0xd8a852,
      rotationSpeed: 0.35,
    });
  }

  // (C) SW VALLEY LANDMARK (Bio / Nuclear / Windmill / Kiln)
  const swY = terrainHeightGrid[swPad.gx][swPad.gz] || 1;
  if (hasBioCompute || (epoch >= 4 && hasGene('crispr'))) {
    landmarks.push({
      id: 'hero-sw',
      kind: 'bio_mycelium_dome',
      name: hasBioCompute ? '活体生物计算菌丝穹顶' : '基因编织双螺旋温室',
      subtitle: '低热耗生命分子工程与负熵生态循环',
      gridX: swPad.gx,
      gridZ: swPad.gz,
      baseY: swY,
      scale: 0.9,
      accentHex: 0x338a67,
      secondaryHex: 0x9ae6b4,
      rotationSpeed: 0.4,
    });
  } else if (hasNuclear && !noFossil) {
    landmarks.push({
      id: 'hero-sw',
      kind: 'nuclear_cooling_complex',
      name: '核裂变双曲冷却核电站',
      subtitle: '原子能高密度基荷电力核心',
      gridX: swPad.gx,
      gridZ: swPad.gz,
      baseY: swY,
      scale: 0.9,
      accentHex: 0xd4cfc5,
      secondaryHex: 0x2b7cb3,
      rotationSpeed: 0.3,
    });
  } else if (noSteam || noFossil || noElectricity) {
    landmarks.push({
      id: 'hero-sw',
      kind: 'wind_water_array',
      name: '巨型风帆水轮动能阵列',
      subtitle: '零黑烟清洁机械与气动飞轮储能',
      gridX: swPad.gx,
      gridZ: swPad.gz,
      baseY: swY,
      scale: 0.9,
      accentHex: 0xc9b089,
      secondaryHex: 0xb86b43,
      rotationSpeed: 0.95,
    });
  } else if (epoch >= 2) {
    landmarks.push({
      id: 'hero-sw',
      kind: 'steam_mill_foundry',
      name: '红砖蒸汽冶金与化工坊',
      subtitle: '热力做功驱动的标准化制造底座',
      gridX: swPad.gx,
      gridZ: swPad.gz,
      baseY: swY,
      scale: 0.85,
      accentHex: 0xa44a38,
      secondaryHex: 0x4b5563,
      rotationSpeed: 0.45,
    });
  } else {
    landmarks.push({
      id: 'hero-sw',
      kind: noCeramic ? 'lacquer_organic_pavilion' : 'pottery_kiln_citadel',
      name: noCeramic ? '漆艺编织工坊' : '新石器彩陶龙窑群',
      subtitle: noCeramic ? '无陶器代偿：树漆编篮与有机盛器' : '距今万年的第一缕文明窑火',
      gridX: swPad.gx,
      gridZ: swPad.gz,
      baseY: swY,
      scale: 0.82,
      accentHex: noCeramic ? 0x993022 : 0xbd6742,
      secondaryHex: 0xe0c49a,
      rotationSpeed: 0.25,
    });
  }

  // (D) NE TERRACE LANDMARK — DRAMATIC CHAOTIC MUTATION MEGA-STRUCTURE + TECTONIC GROUND HALO
  const neY = terrainHeightGrid[nePad.gx][nePad.gz] || 2;
  const chaosEv: ChaoticStructureEvent | null =
    !isEarthZero && chaosMirror?.chaosEnabled ? chaosMirror.latestEvent : null;

  if (chaosEv) {
    const parsedAccent = parseInt(chaosEv.accentColor.replace('#', ''), 16) || 0xe09f3e;
    const neWx = nePad.gx - HALF_GRID + 0.5;
    const neWz = nePad.gz - HALF_GRID + 0.5;
    landmarks.push({
      id: `chaos-${chaosEv.id}`,
      kind: 'chaos_mutant_monument',
      name: `【${chaosEv.operatorLabel}】${chaosEv.name}`,
      subtitle: `${chaosEv.traits.topology.label} · ${chaosEv.traits.medium.label} · ${chaosEv.traits.metabolism.label}`,
      gridX: nePad.gx,
      gridZ: nePad.gz,
      baseY: neY,
      scale: 1.52,
      accentHex: parsedAccent,
      secondaryHex: 0xf4d27a,
      rotationSpeed: chaosEv.operator === 'collision_fusion' ? 1.15 : 0.72,
      isChaosMutant: true,
      chaosOperator: chaosEv.operator,
      chaosTraitsTag: `${chaosEv.traits.topology.shortTag}·${chaosEv.traits.medium.shortTag}`,
    });

    // Physically sculpt a glowing tectonic mutation halo & radiating energy filaments on the ground!
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.hypot(dx, dz);
        if (d < 1.6 || d > 3.35) continue;
        const tgx = nePad.gx + dx;
        const tgz = nePad.gz + dz;
        if (tgx < 1 || tgx >= GRID_SIZE - 1 || tgz < 1 || tgz >= GRID_SIZE - 1) continue;
        const th = terrainHeightGrid[tgx][tgz] || 1;
        const isSpire = (Math.abs(dx) === 2 && Math.abs(dz) === 2) || (Math.abs(dx) === 3 && dz === 0) || (dx === 0 && Math.abs(dz) === 3);
        blocks.push({
          x: tgx - HALF_GRID + 0.5,
          y: th + (isSpire ? 0.55 : 0.1),
          z: tgz - HALF_GRID + 0.5,
          sy: isSpire ? 1.05 : 0.16,
          sx: isSpire ? 0.34 : 0.55,
          sz: isSpire ? 0.34 : 0.55,
          material: 'emissive_anomaly',
          colorHex: parsedAccent,
          label: `混沌突变裂隙带：${chaosEv.name} 正在改写周边地貌`,
          layer: 'infra',
        });
      }
    }
    // Radiating luminous conduit linking the Chaos Mutant Structure directly to the Capital!
    const steps = 6;
    for (let s = 1; s < steps; s++) {
      const f = s / steps;
      const lx = neWx + (centerPad.gx - HALF_GRID + 0.5 - neWx) * f;
      const lz = neWz + (centerPad.gz - HALF_GRID + 0.5 - neWz) * f;
      blocks.push({
        x: lx,
        y: 2.18,
        z: lz,
        sy: 0.22,
        sx: 0.32,
        sz: 0.32,
        material: 'emissive_anomaly',
        colorHex: parsedAccent,
        label: `突变能量脉冲脉络（${chaosEv.operatorLabel}）`,
        layer: 'infra',
      });
    }
  } else if (epoch >= 4 && !noSilicon) {
    landmarks.push({
      id: 'hero-ne',
      kind: 'photonic_prism_mind',
      name: epoch >= 5 && !noAi ? '大模型神经晶格阵' : '高纯硅微电子晶圆厂',
      subtitle: '算力与信息编码的核心引擎',
      gridX: nePad.gx,
      gridZ: nePad.gz,
      baseY: neY,
      scale: 0.85,
      accentHex: 0x4ca6c8,
      secondaryHex: 0xd9a84e,
      rotationSpeed: 0.55,
    });
  } else if (epoch >= 2 && !noGunpowder) {
    landmarks.push({
      id: 'hero-ne',
      kind: 'clockwork_bastion',
      name: '海贸星堡与钟表作坊',
      subtitle: '精密冶金与防卫威慑据点',
      gridX: nePad.gx,
      gridZ: nePad.gz,
      baseY: neY,
      scale: 0.82,
      accentHex: 0x9b8f7f,
      secondaryHex: 0xc99342,
      rotationSpeed: 0.5,
    });
  }

  // =========================================================================
  // 4. LIVING VOXEL AGENTS (Ships, Canal Barges, Orthogonal Trains, Satellites, Caravans)
  // =========================================================================
  const agents: VoxelAgentTrack[] = [];

  // Ocean ships ONLY exist when compass is NOT knocked out! (Unmistakable visual proof!)
  const oceanShipsCount = noCompass ? 0 : epoch >= 2 ? 5 : 2;
  for (let i = 0; i < oceanShipsCount; i++) {
    const laneZ = 9.8 + (i % 3) * 1.3;
    const yBoat = 0.72;
    agents.push({
      id: `ship-${i}`,
      kind: 'ocean_ship',
      colorHex: epoch >= 3 ? 0x2f4858 : 0xb35434,
      waypoints: [
        { x: -11.5, y: yBoat, z: laneZ },
        { x: 11.5, y: yBoat, z: laneZ - 0.8 },
        { x: 11.5, y: yBoat, z: laneZ + 0.9 },
        { x: -11.5, y: yBoat, z: laneZ + 0.6 },
      ],
      speed: 0.08 + i * 0.015,
      phase: i * 0.21,
      size: [0.96, 0.44, 0.46],
    });
  }

  // Inland canal barges when compass or wheel is knocked out
  if (hasCanalNetwork) {
    for (let i = 0; i < 4; i++) {
      const horiz = i % 2 === 0;
      agents.push({
        id: `barge-${i}`,
        kind: 'canal_barge',
        colorHex: 0xd9a84e,
        waypoints: horiz
          ? [
              { x: -8.5, y: 0.78, z: -0.5 },
              { x: 8.5, y: 0.78, z: -0.5 },
            ]
          : [
              { x: -0.5, y: 0.78, z: -7.5 },
              { x: -0.5, y: 0.78, z: 6.5 },
            ],
        speed: 0.12 + i * 0.02,
        phase: i * 0.27,
        size: [0.46, 0.24, 0.26],
      });
    }
  }

  // Rigid orthogonal steel rail trains when rubber is knocked out!
  if (hasOrthogonalRails) {
    const railCoords = [-5.5, -0.5, 4.5];
    railCoords.forEach((coord, idx) => {
      agents.push({
        id: `rail-x-${idx}`,
        kind: 'rail_train',
        colorHex: 0x2d3748,
        waypoints: [
          { x: -10.5, y: 1.55, z: coord },
          { x: 9.5, y: 1.55, z: coord },
        ],
        speed: 0.22 + idx * 0.04,
        phase: idx * 0.33,
        size: [0.95, 0.32, 0.32],
      });
    });
  } else {
    // Organic caravans / vehicles / optical data pulses along central avenues
    for (let i = 0; i < 6; i++) {
      const isData = epoch >= 4 && !noInternet && i >= 3;
      const horiz = i % 2 === 0;
      agents.push({
        id: `caravan-${i}`,
        kind: isData ? 'data_pulse' : 'road_caravan',
        colorHex: isData ? 0xf6c95e : epoch >= 3 ? 0xc25438 : 0xd4a359,
        waypoints: horiz
          ? [
              { x: -9.5, y: 2.22, z: -0.5 },
              { x: 9.0, y: 2.22, z: -0.5 },
            ]
          : [
              { x: -0.5, y: 2.22, z: -9.0 },
              { x: -0.5, y: 2.22, z: 7.5 },
            ],
        speed: isData ? 0.32 + i * 0.03 : 0.14 + i * 0.02,
        phase: i * 0.17,
        size: isData ? [0.34, 0.18, 0.18] : [0.38, 0.24, 0.24],
      });
    }
  }

  // Orbiting miniature satellites in E4+ when Spaceflight is active!
  if (hasSpaceport) {
    for (let s = 0; s < 2; s++) {
      const r = 10.5 + s * 2.2;
      const yOrb = 8.4 + s * 1.4;
      const pts: Array<{ x: number; y: number; z: number }> = [];
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        pts.push({ x: Math.cos(ang) * r, y: yOrb, z: Math.sin(ang) * r });
      }
      agents.push({
        id: `sat-${s}`,
        kind: 'orbital_satellite',
        colorHex: 0xe6c36e,
        waypoints: pts,
        speed: 0.11 + s * 0.04,
        phase: s * 0.5,
        size: [0.55, 0.2, 0.24],
      });
    }
  }

  // Golden meridian orbs floating around mountain monastery when willow/medicine is knocked out
  if (noWillow) {
    const pts: Array<{ x: number; y: number; z: number }> = [];
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2;
      pts.push({
        x: (centerPad.gx - HALF_GRID + 0.5) + Math.cos(ang) * 3.8,
        y: 5.2 + Math.sin(ang * 2) * 0.5,
        z: (centerPad.gz - HALF_GRID + 0.5) + Math.sin(ang) * 3.8,
      });
    }
    agents.push({
      id: 'meridian-ring-orb',
      kind: 'meridian_orb',
      colorHex: 0xf4c452,
      waypoints: pts,
      speed: 0.16,
      phase: 0,
      size: [0.28, 0.28, 0.28],
    });
  }

  // =========================================================================
  // 5. ATMOSPHERE, LIGHTING MOOD, CULTURE SUMMARY & METADATA
  // =========================================================================
  const latestChaosRegime = chaosMirror?.epochs[epoch - 1]?.regime;
  const lightingMood: LightingMoodId =
    noGlass || hasAbsWeapon
      ? 'chiaroscuro_bronze'
      : epoch === 1
        ? 'dawn_kiln'
        : epoch === 2
          ? 'bright_maritime'
          : epoch === 3
            ? 'amber_foundry'
            : epoch === 4
              ? 'twilight_cyber'
              : 'gallery_quantum';

  const accentGlowHex = chaosEv
    ? parseInt(chaosEv.accentColor.replace('#', ''), 16) || 0xe09f3e
    : hasAbsWeapon
      ? 0xd94832
      : noGlass
        ? 0xe8b548
        : epoch >= 5 && hasQuantumCore
          ? 0x4cc9e8
          : 0xf4b952;

  const atmosphere: AtmosphereProfile = {
    smokeIntensity: highSmog || (epoch >= 2 && epoch <= 3 && !noSteam && !noFossil) ? Math.max(0.45, Math.min(1, snap.debts.eco / 65)) : 0,
    sporeIntensity:
      hasBioCompute || hasFusionCore || noWillow || hasSupercond
        ? 0.85
        : epoch >= 5 && !noQuantum
          ? 0.6
          : 0.15,
    seaFogged: noCompass,
    sunWarmth: noRubber || hasAbsWeapon ? 0.35 : 0.85,
    chaosShockLevel:
      !isEarthZero && latestChaosRegime === 'chaotic_cascade'
        ? 1
        : !isEarthZero && latestChaosRegime === 'edge_of_chaos'
          ? 0.45
          : 0,
    lightingMood,
    accentGlowHex,
  };

  const isOligarchic =
    !(noWillow || noCeramic || lowBurnAscetic) &&
    (hasAbsWeapon || noGlass || isOut('paper') || snap.hormones.cor >= 82);
  const archStyleLabel = hasAbsWeapon
    ? '黑曜铁幕堡垒与高压隔离壁'
    : noCeramic
      ? '朱漆多檐活漆阁楼'
      : noGlass
        ? hasPolymerKintsugi
          ? '黑铜暗室与金缮发光修复冠'
          : '哑光黑铜声学暗室群'
        : noWillow || lowBurnAscetic
          ? '砂岩飞檐禅院与阶梯修持台'
          : noRubber
            ? '90°正交冷钢轨与粗野主义巨构'
            : noGunpowder && epoch >= 2
              ? '哥特陡坡青石城堡与发条钟楼'
              : epoch === 1
                ? '红陶坡顶与新石器龙窑聚落'
                : epoch === 2
                  ? '石砌行会街坊与开放彩篷集市'
                  : epoch === 3
                    ? '红砖锯齿蒸汽工坊与铸铁烟囱'
                    : epoch === 4
                      ? '阶梯玻璃幕墙与光纤互联都会'
                      : '退台空中花园与量子光冠都会';

  const socialFeatureLabel = isOligarchic
    ? '内城高墙与箭塔围合 · 密室阶层隔离'
    : noWillow || lowBurnAscetic
      ? '低耗内观修持 · 去工业化稳态社区'
      : noRubber
        ? '绝对正交轨序 · 零容错精密协作'
        : noCompass
          ? '外海迷雾封锁 · 内陆运河与星象定疆'
          : epoch <= 3
            ? '沿街开放彩篷集市 · 平权公开实证'
            : '高通量算力互联 · 生态天台共生';

  const cultureSummary: CultureVisualSummary = {
    archStyleLabel,
    socialFeatureLabel,
    chaosHeadline: chaosEv ? `【${chaosEv.operatorLabel}】${chaosEv.name}` : null,
    chaosMechanism: chaosEv ? chaosEv.mechanism : null,
    chaosPos: chaosEv
      ? {
          x: nePad.gx - HALF_GRID + 0.5,
          y: neY + 4.8,
          z: nePad.gz - HALF_GRID + 0.5,
        }
      : null,
  };

  const knockedOutCount = Object.entries(overrides).filter(
    ([id, ov]) => ov.mode === 'knocked_out' && id !== 'superconductor' && id !== 'abs_weapon',
  ).length;

  return {
    id: isEarthZero ? `earth0-e${epoch}` : `mirror-e${epoch}-${knockedOutCount}-${chaosEv?.id ?? 'calm'}`,
    isEarthZero,
    epoch,
    civilizationName,
    blocks,
    landmarks,
    agents,
    strata,
    atmosphere,
    cultureSummary,
    waterfallPos: { x: 13.5, y: 0.3, z: 6.5 },
    summaryBadges: {
      activeInventionsCount: snap.activeGeneIds.length,
      knockedOutCount,
      oceanShipsCount,
      hasCanalNetwork,
      hasOrthogonalRails,
      hasQuantumCore,
    },
  };
}

function buildDistrictLabel(
  epoch: EpochNumber,
  noGlass: boolean,
  noWillow: boolean,
  noRubber: boolean,
  noCeramic: boolean,
  noGunpowder: boolean,
  noAgri: boolean,
): string {
  if (noGlass) return '青铜暗室与听诊工坊（缺玻璃）';
  if (noWillow) return '砂岩武道吐纳居舍（无医药）';
  if (noRubber && epoch >= 2) return '刚性轨旁标准化住宅（缺橡胶）';
  if (noCeramic) return '朱漆木构有机宅院（缺陶器）';
  if (noGunpowder && epoch >= 2) return '发条契约石砌城坊（缺火药）';
  if (noAgri) return '迁徙营地集市（缺农耕）';
  if (epoch >= 5) return '量子互联低熵生态楼群';
  if (epoch === 4) return '硅基玻璃现代楼宇';
  if (epoch === 3) return '电气砖石都市街区';
  if (epoch === 2) return '印刷与手工行会街坊';
  return '红陶土坯早期聚落';
}
