import type {
  ChaosMirrorModel,
  ChaoticStructureEvent,
} from '../engine/chaosMirrorEngine';
import type {
  EpochNumber,
  GeneControlState,
  SimulationRun,
} from '../engine/types';
import {
  resolveCivAudioProfile,
  type CivAudioProfileSpec,
} from '../utils/civAudioProfile';
import {
  resolveArchProfile,
  type ArchStyleId,
  type LightingMoodId,
  type ResolvedArchProfile,
} from './archStyleResolver';
import type { MorphogenesisTreeModel } from './morphogenesisTreeModel';
import type { VoxelShapeKind } from './voxelMaterials';

export type { ArchStyleId, LightingMoodId };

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
  shape?: VoxelShapeKind;
  rotY?: number;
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
  | 'theocracy_sun_cathedral'
  | 'usurper_obsidian_spire'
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
  archStyleId: ArchStyleId;
  archStyleLabel: string;
  socialFeatureLabel: string;
  audioProfileLabel: string;
  audioInstrumentTag: string;
  chaosHeadline: string | null;
  chaosMechanism: string | null;
  chaosPos: { x: number; y: number; z: number } | null;
}

export interface VoxelWorldModel {
  id: string;
  isEarthZero: boolean;
  epoch: EpochNumber;
  civilizationName: string;
  archStyleId: ArchStyleId;
  audioProfile: CivAudioProfileSpec;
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
  const isInj = (id: string) =>
    overrides[id]?.mode === 'injected' && (overrides[id]?.epoch ?? 1) <= epoch;
  const activeSet = new Set(snap.activeGeneIds);
  const hasGene = (id: string) => !isOut(id) && (activeSet.has(id) || isInj(id));

  // Core material & historical flags driving unmistakable 3D spatial divergence
  const noCeramic = isOut('ceramic');
  const noAgri = isOut('agriculture');
  const noWheel = isOut('wheel');
  const noWriting = isOut('writing');
  const noCopper = isOut('copper');
  const noGlass = isOut('glass');
  const noWillow = isOut('willow') || (isOut('antibiotics') && epoch >= 3);
  const noSteel = isOut('steel');
  const noCompass = isOut('compass');
  const noGunpowder = isOut('gunpowder');
  const noClockwork = isOut('clockwork');
  const noSteam = isOut('steam');
  const noFossil = isOut('fossil');
  const noRubber = isOut('rubber');
  const noElectricity = isOut('electricity');
  const noNitrogen = isOut('nitrogen');
  const noNuclear = isOut('nuclear');
  const noSilicon = isOut('silicon');
  const noSpaceflight = isOut('spaceflight');
  const noInternet = isOut('internet');
  const noCrispr = isOut('crispr');
  const noQuantum = isOut('quantum');
  const noAi = isOut('ai_neural');

  const hasSupercond = isInj('superconductor') || hasGene('superconductor');
  const hasAbsWeapon = isInj('abs_weapon') || snap.phenotype.id === 'iron_fossil';
  const hasPolymerKintsugi = noGlass && hasGene('polymer') && epoch >= 3;
  const hasQuantumCore = epoch >= 5 && !noQuantum && !noSilicon && hasGene('quantum');
  const hasFusionCore = epoch >= 5 && hasGene('fusion');
  const hasSpaceport = epoch >= 4 && !noSpaceflight && hasGene('spaceflight');
  const hasNuclear = epoch >= 4 && !noNuclear && hasGene('nuclear');
  const hasBioCompute = epoch >= 5 && hasGene('biocompute');

  const hasCanalNetwork = noCompass || noWheel;
  const hasOrthogonalRails = noRubber && epoch >= 2;
  const lowBurnAscetic = noFossil || noNitrogen || noWillow;

  const archProfile = resolveArchProfile({ run, overrides, epoch, isEarthZero });
  const audioProfile = resolveCivAudioProfile(archProfile.id, epoch);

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
        // Deep-sea bathysphere domes emerge on the coastal shelf when Spaceflight is knocked out in E4+!
        if (!isEarthZero && noSpaceflight && epoch >= 4 && ((gx === 23 && gz === 18) || (gx === 19 && gz === 23) || (gx === 11 && gz === 23))) {
          blocks.push({
            x: wx,
            y: 0.72,
            z: wz,
            sy: 0.44,
            sx: 0.86,
            sz: 0.86,
            shape: 'cylinder',
            material: 'brass',
            colorHex: 0xb88b44,
            label: '深海潜航耐压平台基座（缺航天代偿）',
            layer: 'building',
          });
          blocks.push({
            x: wx,
            y: 1.1,
            z: wz,
            sy: 0.56,
            sx: 0.8,
            sz: 0.8,
            shape: 'dome',
            material: 'glass',
            colorHex: 0x54b8cc,
            label: '深海潜航观测圆穹（转向探索海渊）',
            layer: 'building',
          });
        }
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

      // Clear scenic SE sightline corridor in front of the central Hero Monument so it commands the diorama
      const inCameraSightline =
        gx >= centerPad.gx + 1 &&
        gx <= centerPad.gx + 4 &&
        gz >= centerPad.gz + 1 &&
        gz <= centerPad.gz + 4;

      const distToCenter = Math.hypot(gx - centerPad.gx, gz - centerPad.gz);

      // SOCIAL MORPHOLOGY A: Fortified Inner Perimeter Ring Wall + Corner Bastions (style-matched!)
      const isFortressRing =
        archProfile.hasOligarchicWalls &&
        epoch >= 2 &&
        distToCenter >= 4.2 &&
        distToCenter <= 5.05 &&
        !inCameraSightline &&
        !isFarmZone &&
        h >= 1;

      if (isFortressRing) {
        const isBastion = (gx + gz) % 4 === 0;
        const wallH = isBastion ? 1.9 : 1.15;
        const isTheocracyWall = archProfile.id === 'moral_theocracy_sanctum';
        const isUsurperWall = archProfile.id === 'predator_usurper_hive';
        blocks.push({
          x: wx,
          y: h + wallH * 0.5,
          z: wz,
          sy: wallH,
          sx: isBastion ? 0.92 : 0.86,
          sz: isBastion ? 0.92 : 0.86,
          shape: isTheocracyWall && isBastion ? 'cylinder' : isUsurperWall && isBastion ? 'hex_prism' : 'box',
          material: isTheocracyWall
            ? 'porcelain'
            : hasAbsWeapon || isUsurperWall
              ? 'obsidian'
              : noGlass
                ? 'bronze'
                : 'sandstone',
          colorHex: isTheocracyWall
            ? 0xede6d6
            : hasAbsWeapon || isUsurperWall
              ? 0x2d323b
              : noGlass
                ? 0x4b4235
                : 0x8f8370,
          label: isTheocracyWall
            ? '纯洁神权白玉柱廊围墙'
            : isBastion
              ? '高墙寡头瞭望箭塔（社会阶层隔离）'
              : '密室寡头内城围墙（高垄断社会结构）',
          layer: 'building',
        });
        if (isBastion) {
          blocks.push({
            x: wx,
            y: h + wallH + 0.28,
            z: wz,
            sy: 0.45,
            sx: 0.62,
            sz: 0.62,
            shape: isTheocracyWall ? 'dome' : 'spire',
            material: isTheocracyWall ? 'quantum_gold' : 'emissive_warm',
            colorHex: isTheocracyWall
              ? 0xf2c24e
              : hasAbsWeapon || isUsurperWall
                ? 0xe05536
                : 0xf4b952,
            label: isTheocracyWall ? '圣殿金穹火炬顶' : '城墙警戒尖顶烽火',
            layer: 'building',
          });
        }
        continue;
      }

      // SOCIAL MORPHOLOGY B: Open Civic Market Awnings / Canal Arches / Levitating Plazas near avenues!
      const nearAvenue = Math.abs(gx - 13) === 1 || Math.abs(gz - 13) === 1;
      if (archProfile.hasCivicAgora && nearAvenue && distToCenter > 3.6 && distToCenter < 8.5 && n > 0.55) {
        const isLevitation = archProfile.id === 'supercond_levitation_utopia';
        const isCanal = archProfile.id === 'canal_astral_dome';
        const isEco = archProfile.id === 'eco_mycelium_haven';
        const awningColor = isLevitation
          ? 0x38bdf8
          : isCanal
            ? 0x2d8f82
            : isEco
              ? 0x3a9468
              : (gx + gz) % 2 === 0
                ? 0xc8553d
                : 0x2c857d;
        blocks.push({
          x: wx,
          y: h + 0.34,
          z: wz,
          sy: 0.54,
          sx: 0.58,
          sz: 0.58,
          shape: isLevitation || isCanal ? 'cylinder' : 'box',
          material: isLevitation ? 'porcelain' : 'sandstone',
          colorHex: isLevitation ? 0xeaf4fa : 0xe3d7c2,
          label: isLevitation ? '磁浮空中廊桥柱座' : '平权开放集市廊柱',
          layer: 'building',
        });
        blocks.push({
          x: wx,
          y: h + (isLevitation ? 0.88 : 0.72),
          z: wz,
          sy: isLevitation ? 0.16 : 0.24,
          sx: 0.9,
          sz: 0.9,
          shape: isLevitation ? 'arch_ring' : isCanal || isEco ? 'dome' : 'gable',
          rotY: (gx + gz) % 2 === 0 ? 0 : Math.PI / 2,
          material: isLevitation ? 'emissive_anomaly' : isEco ? 'bio' : 'terracotta',
          colorHex: awningColor,
          label: isLevitation ? '超导悬浮光环凉亭' : '市民集市彩篷（平权开放社会）',
          layer: 'building',
        });
        continue;
      }

      // Urban settlement clustering grows outward from center across E1 -> E5 with 17 bespoke multi-shape architectural grammars!
      const urbanRadius = lowBurnAscetic
        ? 4.7 + epoch * 1.15
        : 5.1 + epoch * 1.55;

      if (distToCenter < urbanRadius && !isFarmZone && !inCameraSightline && n > 0.36) {
        const frontDampen = gx + gz > 27 ? 0.76 : 1.0;
        const heightBase =
          epoch === 1
            ? 0.72 + n * 0.52
            : epoch === 2
              ? 0.98 + n * 0.82
              : epoch === 3
                ? 1.18 + n * 1.18
                : epoch === 4
                  ? 1.48 + n * 1.65
                  : 1.68 + n * 2.02;
        const bHeight = (lowBurnAscetic ? Math.min(2.05, heightBase * 0.78) : heightBase) * frontDampen;

        appendStyledBuilding({
          blocks,
          archProfile,
          wx,
          wz,
          groundY: h,
          bHeight,
          gx,
          gz,
          n,
          epoch,
          hasPolymerKintsugi,
          noElectricity,
          noQuantum,
          noSteam,
          hasBioCompute,
        });
      } else if (noAgri && h === 1 && n > 0.78 && distToCenter > 4) {
        // Nomadic cylindrical felt yurts with conical dome roof when agriculture is knocked out
        blocks.push({
          x: wx,
          y: h + 0.28,
          z: wz,
          sy: 0.54,
          sx: 0.78,
          sz: 0.78,
          shape: 'cylinder',
          material: 'porcelain',
          colorHex: 0xece3d0,
          label: '游牧迁徙穹帐（缺农耕）',
          layer: 'building',
        });
        blocks.push({
          x: wx,
          y: h + 0.68,
          z: wz,
          sy: 0.32,
          sx: 0.82,
          sz: 0.82,
          shape: 'dome',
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
  if (archProfile.id === 'iron_obsidian_fortress') {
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
  } else if (archProfile.id === 'moral_theocracy_sanctum') {
    landmarks.push({
      id: 'hero-center',
      kind: 'theocracy_sun_cathedral',
      name: '白玉烈日纯化大圣殿',
      subtitle: '绝对纯洁神权与黄金穹顶规训中枢',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.18,
      accentHex: 0xebe3d2,
      secondaryHex: 0xe2ad3b,
      rotationSpeed: 0.55,
    });
  } else if (archProfile.id === 'predator_usurper_hive') {
    landmarks.push({
      id: 'hero-center',
      kind: 'usurper_obsidian_spire',
      name: '黑金夺舍寄生尖塔',
      subtitle: '铁腕捕食酶接管：黑曜尖峰刺穿温室旧穹',
      gridX: centerPad.gx,
      gridZ: centerPad.gz,
      baseY: centerY,
      scale: 1.18,
      accentHex: 0x2c343d,
      secondaryHex: 0xe08a2e,
      rotationSpeed: 0.85,
    });
  } else if (archProfile.id === 'supercond_levitation_utopia' || hasSupercond) {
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

  // (C) SW VALLEY LANDMARK (Bio / Nuclear / Geothermal / Windmill / Kiln)
  const swY = terrainHeightGrid[swPad.gx][swPad.gz] || 1;
  if (!noNuclear && hasNuclear && !noFossil && (noCrispr || epoch === 4)) {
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
  } else if (noNuclear && epoch >= 4) {
    landmarks.push({
      id: 'hero-sw',
      kind: 'wind_water_array',
      name: '广域地热潮汐清洁能源阵',
      subtitle: '敲除核能代偿：无辐射地热蒸汽与潮汐轮机矩阵',
      gridX: swPad.gx,
      gridZ: swPad.gz,
      baseY: swY,
      scale: 0.92,
      accentHex: 0x5ca88c,
      secondaryHex: 0xd9a84e,
      rotationSpeed: 0.85,
    });
  } else if (hasBioCompute || (epoch >= 4 && !noCrispr && hasGene('crispr'))) {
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
  } else if (!noWheel) {
    // Organic caravans / vehicles / optical data pulses along central avenues (absent when wheel is knocked out -> canal barges carry transport!)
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
  const lightingMood: LightingMoodId = archProfile.lightingMood;

  const accentGlowHex = chaosEv
    ? parseInt(chaosEv.accentColor.replace('#', ''), 16) || archProfile.accentGlowHex
    : archProfile.accentGlowHex;

  const atmosphere: AtmosphereProfile = {
    smokeIntensity:
      highSmog || (epoch >= 2 && epoch <= 3 && !noSteam && !noFossil && archProfile.id === 'earth_e3_steam_foundry')
        ? Math.max(0.45, Math.min(1, snap.debts.eco / 65))
        : 0,
    sporeIntensity:
      hasBioCompute ||
      hasFusionCore ||
      noWillow ||
      hasSupercond ||
      archProfile.id === 'eco_mycelium_haven' ||
      archProfile.id === 'supercond_levitation_utopia' ||
      archProfile.id === 'moral_theocracy_sanctum'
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

  const cultureSummary: CultureVisualSummary = {
    archStyleId: archProfile.id,
    archStyleLabel: archProfile.styleLabel,
    socialFeatureLabel: archProfile.socialLabel,
    audioProfileLabel: audioProfile.label,
    audioInstrumentTag: audioProfile.instrumentTag,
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
    id: isEarthZero
      ? `earth0-e${epoch}`
      : `mirror-e${epoch}-${archProfile.id}-${knockedOutCount}-${chaosEv?.id ?? 'calm'}`,
    isEarthZero,
    epoch,
    civilizationName,
    archStyleId: archProfile.id,
    audioProfile,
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

interface StyledBuildingParams {
  blocks: VoxelBlock[];
  archProfile: ResolvedArchProfile;
  wx: number;
  wz: number;
  groundY: number;
  bHeight: number;
  gx: number;
  gz: number;
  n: number;
  epoch: EpochNumber;
  hasPolymerKintsugi: boolean;
  noElectricity: boolean;
  noQuantum: boolean;
  noSteam: boolean;
  hasBioCompute: boolean;
}

/**
 * Generates multi-part architectural silhouettes tailored to each of the 17 civilization
 * architectural styles using our 8 sculpted instanced shapes (box, gable, pagoda_roof,
 * dome, spire, cylinder, arch_ring, hex_prism).
 */
function appendStyledBuilding(p: StyledBuildingParams): void {
  const { blocks, archProfile, wx, wz, groundY: h, bHeight, gx, gz, n, epoch } = p;
  const rotGable = (gx + gz) % 2 === 0 ? 0 : Math.PI / 2;
  const label = archProfile.districtLabel;

  switch (archProfile.id) {
    case 'iron_obsidian_fortress': {
      // Heavy stepped trapezoidal dark-obsidian bunker + crimson embrasure slit + sharp obsidian needle spire
      const baseH = bHeight * 0.58;
      blocks.push({
        x: wx,
        y: h + baseH * 0.5,
        z: wz,
        sy: baseH,
        sx: 0.9,
        sz: 0.9,
        shape: 'box',
        material: 'obsidian',
        colorHex: 0x2c313a,
        label,
        layer: 'building',
      });
      // Crimson glowing fortress slit band
      blocks.push({
        x: wx,
        y: h + baseH + 0.08,
        z: wz,
        sy: 0.14,
        sx: 0.74,
        sz: 0.74,
        shape: 'box',
        material: 'emissive_warm',
        colorHex: 0xd94832,
        label: '铁幕警戒绯红射孔带',
        layer: 'building',
      });
      // Stepped upper bastion + sharp fortress pyramid spire
      const topH = bHeight * 0.44;
      blocks.push({
        x: wx,
        y: h + baseH + 0.15 + topH * 0.5,
        z: wz,
        sy: topH,
        sx: 0.66,
        sz: 0.66,
        shape: 'box',
        material: 'obsidian',
        colorHex: 0x3b424d,
        label: '黑曜装甲碉堡上层',
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + baseH + 0.15 + topH + (n > 0.6 ? 0.55 : 0.28),
        z: wz,
        sy: n > 0.6 ? 1.05 : 0.52,
        sx: n > 0.6 ? 0.44 : 0.68,
        sz: n > 0.6 ? 0.44 : 0.68,
        shape: 'spire',
        material: n > 0.6 ? 'obsidian' : 'bronze',
        colorHex: n > 0.6 ? 0x1f242c : 0x8a301e,
        label: '黑曜铁幕警戒尖塔',
        layer: 'building',
      });
      return;
    }

    case 'moral_theocracy_sanctum': {
      // Symmetrical ivory-alabaster cathedral halls crowned with gleaming golden cupolas & floating sun-ring halos
      const drumH = bHeight * 0.74;
      blocks.push({
        x: wx,
        y: h + drumH * 0.5,
        z: wz,
        sy: drumH,
        sx: 0.78,
        sz: 0.78,
        shape: (gx + gz) % 3 === 0 ? 'cylinder' : 'box',
        material: 'porcelain',
        colorHex: 0xf0e9da,
        label,
        layer: 'building',
      });
      // Golden cornice collar
      blocks.push({
        x: wx,
        y: h + drumH + 0.08,
        z: wz,
        sy: 0.14,
        sx: 0.88,
        sz: 0.88,
        shape: 'box',
        material: 'quantum_gold',
        colorHex: 0xe3b142,
        label: '圣堂黄金檐口',
        layer: 'building',
      });
      // Gleaming golden dome cupola
      blocks.push({
        x: wx,
        y: h + drumH + 0.44,
        z: wz,
        sy: 0.62,
        sx: 0.76,
        sz: 0.76,
        shape: 'dome',
        material: 'quantum_gold',
        colorHex: 0xebb846,
        label: '烈日金穹圣顶',
        layer: 'building',
      });
      if (n > 0.62) {
        blocks.push({
          x: wx,
          y: h + drumH + 0.96,
          z: wz,
          sy: 0.14,
          sx: 0.82,
          sz: 0.82,
          shape: 'arch_ring',
          material: 'emissive_warm',
          colorHex: 0xf7cd62,
          label: '纯洁神权悬浮日轮光环',
          layer: 'building',
        });
      }
      return;
    }

    case 'predator_usurper_hive': {
      // Jagged dark-slate hexagonal parasitic spires + tilted gold barbed spikes piercing broken white domes
      if (n < 0.52) {
        // Shattered ivory dome base pierced by obsidian spike
        blocks.push({
          x: wx,
          y: h + 0.36,
          z: wz,
          sy: 0.68,
          sx: 0.88,
          sz: 0.88,
          shape: 'dome',
          material: 'porcelain',
          colorHex: 0xd6d1c6,
          label: '被刺穿的旧温室残穹',
          layer: 'building',
        });
      }
      const shaftH = bHeight * 0.9;
      blocks.push({
        x: wx,
        y: h + shaftH * 0.5,
        z: wz,
        sy: shaftH,
        sx: 0.68,
        sz: 0.68,
        shape: 'hex_prism',
        material: 'obsidian',
        colorHex: 0x2c3640,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + shaftH + 0.46,
        z: wz,
        sy: 0.92,
        sx: 0.54,
        sz: 0.54,
        shape: 'spire',
        material: n > 0.66 ? 'emissive_warm' : 'brass',
        colorHex: n > 0.66 ? 0xe87c2a : 0xc48b3b,
        label: '黑金掠夺者尖峰',
        layer: 'building',
      });
      return;
    }

    case 'supercond_levitation_utopia': {
      // White porcelain plinth + glowing cyan maglev beam + actually floating sapphire spire & golden halo ring!
      const plinthH = Math.max(0.38, bHeight * 0.34);
      blocks.push({
        x: wx,
        y: h + plinthH * 0.5,
        z: wz,
        sy: plinthH,
        sx: 0.78,
        sz: 0.78,
        shape: 'cylinder',
        material: 'porcelain',
        colorHex: 0xebf4f8,
        label,
        layer: 'building',
      });
      // Glowing cyan Meissner levitation core
      blocks.push({
        x: wx,
        y: h + plinthH + 0.2,
        z: wz,
        sy: 0.24,
        sx: 0.32,
        sz: 0.32,
        shape: 'cylinder',
        material: 'emissive_anomaly',
        colorHex: 0x4ad2f5,
        label: '迈斯纳零阻磁浮光柱',
        layer: 'building',
      });
      // Levitating golden superconducting ring hovering in mid-air!
      blocks.push({
        x: wx,
        y: h + plinthH + 0.44,
        z: wz,
        sy: 0.16,
        sx: 0.92,
        sz: 0.92,
        shape: 'arch_ring',
        material: 'quantum_gold',
        colorHex: 0xeec254,
        label: '超导悬浮黄金磁环',
        layer: 'building',
      });
      // Hovering crystalline upper pavilion / spire above the gap!
      const floatH = Math.max(0.62, bHeight * 0.64);
      blocks.push({
        x: wx,
        y: h + plinthH + 0.56 + floatH * 0.5,
        z: wz,
        sy: floatH,
        sx: 0.58,
        sz: 0.58,
        shape: n > 0.6 ? 'spire' : 'hex_prism',
        material: n > 0.55 ? 'glass' : 'porcelain',
        colorHex: n > 0.55 ? 0x62c8eb : 0xe4f1f8,
        label: '悬空蓝晶磁浮阁楼',
        layer: 'building',
      });
      return;
    }

    case 'bronze_acoustic_labyrinth': {
      // Windowless matte dark-bronze cylindrical resonance halls + hammered copper acoustic domes + kintsugi gold rings
      const cylH = bHeight * 0.76;
      blocks.push({
        x: wx,
        y: h + cylH * 0.5,
        z: wz,
        sy: cylH,
        sx: 0.82,
        sz: 0.82,
        shape: (gx + gz) % 3 === 0 ? 'hex_prism' : 'cylinder',
        material: 'bronze',
        colorHex: n > 0.58 ? 0x4a4033 : 0x3b342b,
        label,
        layer: 'building',
      });
      // Acoustic bronze dome roof
      blocks.push({
        x: wx,
        y: h + cylH + 0.34,
        z: wz,
        sy: 0.64,
        sx: 0.86,
        sz: 0.86,
        shape: 'dome',
        material: p.hasPolymerKintsugi ? 'quantum_gold' : 'brass',
        colorHex: p.hasPolymerKintsugi ? 0xf2c24e : 0xb5863d,
        label: p.hasPolymerKintsugi ? '金缮树脂修复声学圆穹' : '青铜声波反射穹顶',
        layer: 'building',
      });
      // Mid-height acoustic tuning ring / glowing kintsugi seam!
      blocks.push({
        x: wx,
        y: h + cylH * 0.72,
        z: wz,
        sy: 0.14,
        sx: 0.94,
        sz: 0.94,
        shape: 'arch_ring',
        material: p.hasPolymerKintsugi || n > 0.65 ? 'emissive_warm' : 'brass',
        colorHex: p.hasPolymerKintsugi ? 0xf7cf5c : 0xd4a046,
        label: p.hasPolymerKintsugi ? '金缮发光愈合光带' : '声学共振青铜律环',
        layer: 'building',
      });
      return;
    }

    case 'cold_steel_honeycomb': {
      // Interlocking gunmetal hexagonal brutalist hive blocks + protruding rigid steel collars + signal masts
      blocks.push({
        x: wx,
        y: h + bHeight * 0.5,
        z: wz,
        sy: bHeight,
        sx: 0.84,
        sz: 0.84,
        shape: 'hex_prism',
        material: 'obsidian',
        colorHex: n > 0.55 ? 0x4c5866 : 0x5c6978,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + bHeight * 0.64,
        z: wz,
        sy: 0.16,
        sx: 0.96,
        sz: 0.96,
        shape: 'hex_prism',
        material: 'rail',
        colorHex: 0x313a45,
        label: '刚性标准化钢骨肋环',
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + bHeight + 0.16,
        z: wz,
        sy: 0.28,
        sx: 0.54,
        sz: 0.54,
        shape: 'box',
        material: n > 0.7 ? 'emissive_anomaly' : 'brass',
        colorHex: n > 0.7 ? 0x7cb5d2 : 0x8ea0b2,
        label: '冷血蚁巢同步信号舱',
        layer: 'building',
      });
      return;
    }

    case 'martial_zen_pagoda': {
      // Authentic 2-tier Oriental sandstone monastery with sweeping concave flared pagoda_roof eaves + glowing lantern!
      const tier1H = bHeight * 0.52;
      blocks.push({
        x: wx,
        y: h + tier1H * 0.5,
        z: wz,
        sy: tier1H,
        sx: 0.72,
        sz: 0.72,
        shape: 'box',
        material: 'sandstone',
        colorHex: 0xd9c6a3,
        label,
        layer: 'building',
      });
      // Lower sweeping flared pagoda roof eave
      blocks.push({
        x: wx,
        y: h + tier1H + 0.18,
        z: wz,
        sy: 0.34,
        sx: 1.04,
        sz: 1.04,
        shape: 'pagoda_roof',
        material: 'terracotta',
        colorHex: 0x6b4532,
        label: '东方重檐挑角飞檐',
        layer: 'building',
      });
      // Recessed glowing wooden lantern chamber
      const tier2H = Math.max(0.42, bHeight * 0.42);
      blocks.push({
        x: wx,
        y: h + tier1H + 0.32 + tier2H * 0.5,
        z: wz,
        sy: tier2H,
        sx: 0.48,
        sz: 0.48,
        shape: 'box',
        material: n > 0.56 ? 'emissive_warm' : 'sandstone',
        colorHex: n > 0.56 ? 0xf6c468 : 0xe8dbc3,
        label: '禅院暖灯吐纳楼阁',
        layer: 'building',
      });
      // Upper swept pagoda roof + brass finial spire
      blocks.push({
        x: wx,
        y: h + tier1H + 0.32 + tier2H + 0.22,
        z: wz,
        sy: 0.42,
        sx: 0.84,
        sz: 0.84,
        shape: 'pagoda_roof',
        material: 'brass',
        colorHex: 0xc8953b,
        label: '攒尖金瓦飞檐顶',
        layer: 'building',
      });
      return;
    }

    case 'lacquer_organic_sanctuary': {
      // Rich vermilion-cinnabar lacquer pavilions with gilded swept pagoda_roof canopies
      const bodyH = bHeight * 0.68;
      blocks.push({
        x: wx,
        y: h + bodyH * 0.5,
        z: wz,
        sy: bodyH,
        sx: 0.74,
        sz: 0.74,
        shape: (gx + gz) % 2 === 0 ? 'cylinder' : 'box',
        material: 'lacquer',
        colorHex: 0x9c2e20,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + bodyH + 0.24,
        z: wz,
        sy: 0.46,
        sx: 1.02,
        sz: 1.02,
        shape: 'pagoda_roof',
        material: 'quantum_gold',
        colorHex: 0xdca441,
        label: '朱漆描金曲檐亭顶',
        layer: 'building',
      });
      return;
    }

    case 'canal_astral_dome': {
      // Whitewashed limestone inland star-gazing houses crowned with verdigris-copper observatory domes & brass finials
      const baseH = bHeight * 0.72;
      blocks.push({
        x: wx,
        y: h + baseH * 0.5,
        z: wz,
        sy: baseH,
        sx: 0.78,
        sz: 0.78,
        shape: n > 0.64 ? 'cylinder' : 'box',
        material: 'sandstone',
        colorHex: 0xe3dccd,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + baseH + 0.34,
        z: wz,
        sy: 0.64,
        sx: 0.8,
        sz: 0.8,
        shape: 'dome',
        material: 'porcelain',
        colorHex: n > 0.5 ? 0x3b8f82 : 0x4aa396,
        label: '铜绿星象观天圆穹',
        layer: 'building',
      });
      if (n > 0.6) {
        blocks.push({
          x: wx,
          y: h + baseH + 0.82,
          z: wz,
          sy: 0.42,
          sx: 0.16,
          sz: 0.16,
          shape: 'spire',
          material: 'brass',
          colorHex: 0xdca94b,
          label: '黄铜星轨指北针',
          layer: 'building',
        });
      }
      return;
    }

    case 'clockwork_gothic_castle': {
      // Fortified stone guild keeps with steeply pitched slate gable roofs OR cylindrical corner turrets with pointed spires!
      const isTurret = (gx + gz) % 3 === 0 || n > 0.72;
      if (isTurret) {
        const turH = bHeight * 0.92;
        blocks.push({
          x: wx,
          y: h + turH * 0.5,
          z: wz,
          sy: turH,
          sx: 0.66,
          sz: 0.66,
          shape: 'cylinder',
          material: 'sandstone',
          colorHex: 0xc7bba6,
          label: '哥特城堡圆柱哨塔',
          layer: 'building',
        });
        blocks.push({
          x: wx,
          y: h + turH + 0.45,
          z: wz,
          sy: 0.88,
          sx: 0.78,
          sz: 0.78,
          shape: 'spire',
          material: n > 0.74 ? 'brass' : 'obsidian',
          colorHex: n > 0.74 ? 0xd4a042 : 0x344657,
          label: n > 0.74 ? '黄铜发条钟楼尖顶' : '哥特青石锥形塔顶',
          layer: 'building',
        });
      } else {
        const keepH = bHeight * 0.76;
        blocks.push({
          x: wx,
          y: h + keepH * 0.5,
          z: wz,
          sy: keepH,
          sx: 0.82,
          sz: 0.82,
          shape: 'box',
          material: 'facade_tower',
          colorHex: 0xc7bba4,
          label,
          layer: 'building',
        });
        blocks.push({
          x: wx,
          y: h + keepH + 0.34,
          z: wz,
          sy: 0.66,
          sx: 0.92,
          sz: 0.88,
          shape: 'gable',
          rotY: rotGable,
          material: 'obsidian',
          colorHex: 0x384b5c,
          label: '哥特陡坡青石人字屋脊',
          layer: 'building',
        });
      }
      return;
    }

    case 'eco_mycelium_haven': {
      // Translucent jade-emerald botanical mycelium domes & timber cylinders nestled in forest canopies
      const podH = Math.max(0.45, bHeight * 0.52);
      blocks.push({
        x: wx,
        y: h + podH * 0.5,
        z: wz,
        sy: podH,
        sx: 0.78,
        sz: 0.78,
        shape: 'cylinder',
        material: 'porcelain',
        colorHex: 0xd6e3d8,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + podH + 0.38,
        z: wz,
        sy: 0.74,
        sx: 0.92,
        sz: 0.92,
        shape: 'dome',
        material: n > 0.55 ? 'glass' : 'bio',
        colorHex: n > 0.55 ? 0x4db584 : 0x2f875e,
        label: '活体翡翠菌丝生态穹顶',
        layer: 'building',
      });
      return;
    }

    case 'photonic_crystal_citadel': {
      // Translucent ice-blue faceted hexagonal crystal towers crowned with refracting prism spires & gold light rings
      blocks.push({
        x: wx,
        y: h + bHeight * 0.5,
        z: wz,
        sy: bHeight,
        sx: 0.72,
        sz: 0.72,
        shape: 'hex_prism',
        material: 'glass',
        colorHex: n > 0.58 ? 0x76cceb : 0xa6d8eb,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + bHeight + 0.42,
        z: wz,
        sy: 0.82,
        sx: 0.62,
        sz: 0.62,
        shape: 'spire',
        material: 'glass',
        colorHex: 0x52bce3,
        label: '全光折射棱镜尖晶',
        layer: 'building',
      });
      if (n > 0.64) {
        blocks.push({
          x: wx,
          y: h + bHeight * 0.78,
          z: wz,
          sy: 0.14,
          sx: 0.92,
          sz: 0.92,
          shape: 'arch_ring',
          material: 'quantum_gold',
          colorHex: 0xecc45c,
          label: '光子波导黄金折射环',
          layer: 'building',
        });
      }
      return;
    }

    case 'white_ceramic_tensile': {
      // No Steel: sculpted ivory-porcelain honeycomb towers + translucent crystalline tensile sails & gold crowns
      const coreH = bHeight * 0.82;
      blocks.push({
        x: wx,
        y: h + coreH * 0.5,
        z: wz,
        sy: coreH,
        sx: 0.78,
        sz: 0.78,
        shape: (gx + gz) % 2 === 0 ? 'hex_prism' : 'cylinder',
        material: 'porcelain',
        colorHex: n > 0.56 ? 0xf4efe6 : 0xeae2d3,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + coreH + 0.34,
        z: wz,
        sy: 0.62,
        sx: 0.94,
        sz: 0.88,
        shape: n > 0.52 ? 'gable' : 'dome',
        rotY: rotGable,
        material: n > 0.52 ? 'glass' : 'porcelain',
        colorHex: n > 0.52 ? 0xa3d4e3 : 0xf5f0e6,
        label: n > 0.52 ? '晶纤张拉帆幕屋顶' : '烧结白陶轻骨圆穹',
        layer: 'building',
      });
      if (n > 0.68) {
        blocks.push({
          x: wx,
          y: h + coreH * 0.66,
          z: wz,
          sy: 0.12,
          sx: 0.92,
          sz: 0.92,
          shape: 'arch_ring',
          material: 'quantum_gold',
          colorHex: 0xe8be5a,
          label: '白陶张拉金环拉索',
          layer: 'building',
        });
      }
      return;
    }

    case 'oral_megalith_amphitheater': {
      // No Writing / No Paper: stepped circular stone sonic drums + bronze mnemonic rings & standing stelae
      const drumH = Math.max(0.55, bHeight * 0.62);
      blocks.push({
        x: wx,
        y: h + drumH * 0.5,
        z: wz,
        sy: drumH,
        sx: 0.86,
        sz: 0.86,
        shape: 'cylinder',
        material: 'sandstone',
        colorHex: n > 0.55 ? 0xd4c3a6 : 0xc2b090,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + drumH + 0.14,
        z: wz,
        sy: 0.16,
        sx: 0.92,
        sz: 0.92,
        shape: 'arch_ring',
        material: 'bronze',
        colorHex: 0xb5863d,
        label: '声律咏唱青铜回声环',
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + drumH + 0.44,
        z: wz,
        sy: 0.68,
        sx: 0.34,
        sz: 0.34,
        shape: 'spire',
        material: n > 0.65 ? 'emissive_warm' : 'sandstone',
        colorHex: n > 0.65 ? 0xf0b94f : 0xa39278,
        label: '铭碑口述声纹石柱',
        layer: 'building',
      });
      return;
    }

    case 'nomadic_steppe_yurts': {
      // No Agriculture: portable white felt-dome yurts ringed with crimson patterned bands & warm campfire hearths
      const yurtH = Math.max(0.46, Math.min(0.86, bHeight * 0.44));
      blocks.push({
        x: wx,
        y: h + yurtH * 0.5,
        z: wz,
        sy: yurtH,
        sx: 0.84,
        sz: 0.84,
        shape: 'cylinder',
        material: 'porcelain',
        colorHex: n > 0.55 ? 0xf0e7d6 : 0xe3d7c0,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + yurtH + 0.28,
        z: wz,
        sy: 0.48,
        sx: 0.88,
        sz: 0.88,
        shape: 'dome',
        material: 'terracotta',
        colorHex: (gx + gz) % 2 === 0 ? 0xbd5434 : 0x3a7a70,
        label: '游牧彩毡可迁穹帐顶',
        layer: 'building',
      });
      if (n > 0.66) {
        blocks.push({
          x: wx,
          y: h + yurtH + 0.58,
          z: wz,
          sy: 0.16,
          sx: 0.28,
          sz: 0.28,
          shape: 'cylinder',
          material: 'emissive_warm',
          colorHex: 0xf6a947,
          label: '穹帐天窗篝火微光',
          layer: 'building',
        });
      }
      return;
    }

    case 'terraced_step_ziggurat': {
      // No Wheel: 3-tier stepped stone mountain ziggurat with brass cableway pulley towers
      const step1 = bHeight * 0.44;
      const step2 = bHeight * 0.34;
      const step3 = Math.max(0.32, bHeight * 0.26);
      blocks.push({
        x: wx,
        y: h + step1 * 0.5,
        z: wz,
        sy: step1,
        sx: 0.92,
        sz: 0.92,
        shape: 'box',
        material: 'sandstone',
        colorHex: 0xcbb898,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + step1 + step2 * 0.5,
        z: wz,
        sy: step2,
        sx: 0.68,
        sz: 0.68,
        shape: 'box',
        material: 'sandstone',
        colorHex: 0xd8c8ac,
        label: '阶梯石城退台山阁',
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + step1 + step2 + step3 * 0.5,
        z: wz,
        sy: step3,
        sx: 0.44,
        sz: 0.44,
        shape: n > 0.62 ? 'spire' : 'box',
        material: n > 0.62 ? 'brass' : 'terracotta',
        colorHex: n > 0.62 ? 0xdca546 : 0xa86442,
        label: n > 0.62 ? '高架山城索道铜塔' : '阶梯神庙石冠',
        layer: 'building',
      });
      return;
    }

    case 'aeolian_hydro_timber': {
      // No Steam / No Clockwork / No Coldchain: timber & limestone windmill towers + clean pitched guild workshops
      const bodyH = bHeight * 0.72;
      const isMill = (gx + gz) % 3 === 0 || n > 0.66;
      blocks.push({
        x: wx,
        y: h + bodyH * 0.5,
        z: wz,
        sy: bodyH,
        sx: isMill ? 0.68 : 0.82,
        sz: isMill ? 0.68 : 0.82,
        shape: isMill ? 'cylinder' : 'box',
        material: 'sandstone',
        colorHex: 0xdccdb3,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + bodyH + 0.34,
        z: wz,
        sy: 0.6,
        sx: isMill ? 0.78 : 0.92,
        sz: isMill ? 0.78 : 0.88,
        shape: isMill ? 'spire' : 'gable',
        rotY: rotGable,
        material: 'terracotta',
        colorHex: isMill ? 0x8f5b3a : 0xb56742,
        label: isMill ? '风帆木构磨坊尖顶' : '清洁水力木构坡顶工坊',
        layer: 'building',
      });
      if (isMill) {
        blocks.push({
          x: wx,
          y: h + bodyH + 0.12,
          z: wz,
          sy: 0.14,
          sx: 0.96,
          sz: 0.96,
          shape: 'arch_ring',
          material: 'brass',
          colorHex: 0xd9a84c,
          label: '风帆水轮旋转翼环',
          layer: 'building',
        });
      }
      return;
    }

    case 'heliostat_brass_pneumatic': {
      // No Electricity / No Radio / No Aviation: warm brick-brass pneumatic tube towers + gilded solar mirror spires
      const baseH = bHeight * 0.76;
      blocks.push({
        x: wx,
        y: h + baseH * 0.5,
        z: wz,
        sy: baseH,
        sx: 0.78,
        sz: 0.78,
        shape: (gx + gz) % 2 === 0 ? 'cylinder' : 'box',
        material: 'facade_tower',
        colorHex: 0xba7454,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + baseH + 0.14,
        z: wz,
        sy: 0.16,
        sx: 0.88,
        sz: 0.88,
        shape: 'arch_ring',
        material: 'brass',
        colorHex: 0xd49d3e,
        label: '黄铜气压管道环廊',
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + baseH + 0.52,
        z: wz,
        sy: 0.76,
        sx: 0.54,
        sz: 0.54,
        shape: n > 0.55 ? 'spire' : 'dome',
        material: n > 0.65 ? 'emissive_warm' : 'quantum_gold',
        colorHex: n > 0.65 ? 0xf6c453 : 0xdcb14d,
        label: '日光定日镜与飞艇系泊顶',
        layer: 'building',
      });
      return;
    }

    case 'classical_humanist_atelier': {
      // Late-era frontier knocked out: human-scale travertine & terracotta libraries, craft ateliers & warm lanterns (zero cyan quantum halos)
      const podH = bHeight * 0.62;
      const topH = bHeight * 0.34;
      blocks.push({
        x: wx,
        y: h + podH * 0.5,
        z: wz,
        sy: podH,
        sx: 0.84,
        sz: 0.84,
        shape: 'box',
        material: 'facade_tower',
        colorHex: n > 0.52 ? 0xd2c4af : 0xc0a58a,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + podH + topH * 0.5,
        z: wz,
        sy: topH,
        sx: 0.68,
        sz: 0.68,
        shape: n > 0.68 ? 'cylinder' : 'box',
        material: 'sandstone',
        colorHex: 0xded2be,
        label: '古典人文工坊与纸库学院',
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + podH + topH + 0.28,
        z: wz,
        sy: 0.52,
        sx: 0.78,
        sz: 0.78,
        shape: n > 0.62 ? 'dome' : 'gable',
        rotY: rotGable,
        material: 'terracotta',
        colorHex: n > 0.62 ? 0x4b8f7a : 0xa3553a,
        label: n > 0.62 ? '地热生态铜绿圆穹' : '红陶坡顶人文学院屋',
        layer: 'building',
      });
      return;
    }

    case 'earth_e1_kiln_settlement': {
      // E1 Dawn of Pottery: cylindrical mudbrick & terracotta beehive kiln huts with domes & conical thatch spires!
      const hutH = Math.max(0.55, bHeight * 0.72);
      const isRound = n > 0.48;
      blocks.push({
        x: wx,
        y: h + hutH * 0.5,
        z: wz,
        sy: hutH,
        sx: isRound ? 0.78 : 0.82,
        sz: isRound ? 0.78 : 0.82,
        shape: isRound ? 'cylinder' : 'box',
        material: 'terracotta',
        colorHex: n > 0.65 ? 0xd4a47b : 0xc98b60,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + hutH + (isRound ? 0.34 : 0.24),
        z: wz,
        sy: isRound ? 0.62 : 0.46,
        sx: 0.88,
        sz: 0.88,
        shape: n > 0.72 ? 'dome' : 'spire',
        material: 'terracotta',
        colorHex: n > 0.72 ? 0xb55d3a : 0xc49558,
        label: n > 0.72 ? '陶土圆顶龙窑屋' : '新石器茅草锥顶圆屋',
        layer: 'building',
      });
      return;
    }

    case 'earth_e2_maritime_guild': {
      // E2 Maritime & Guilds: warm limestone guild halls with crisp terracotta pitched gable roofs & clay domes
      const wallH = bHeight * 0.76;
      blocks.push({
        x: wx,
        y: h + wallH * 0.5,
        z: wz,
        sy: wallH,
        sx: 0.82,
        sz: 0.82,
        shape: 'box',
        material: 'facade_tower',
        colorHex: n > 0.6 ? 0xd9c8ab : 0xcfb997,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + wallH + 0.28,
        z: wz,
        sy: 0.52,
        sx: 0.92,
        sz: 0.88,
        shape: n > 0.82 ? 'dome' : 'gable',
        rotY: rotGable,
        material: 'terracotta',
        colorHex: n > 0.82 ? 0xc26c42 : 0xb35436,
        label: n > 0.82 ? '文艺复兴红陶穹顶议事厅' : '红瓦人字坡顶海贸行会屋',
        layer: 'building',
      });
      return;
    }

    case 'earth_e3_steam_foundry': {
      // E3 Steam & Industrial: red-brick pitched gable factory halls + tall cylindrical cast-iron smokestacks + firebox!
      const hallH = bHeight * 0.82;
      blocks.push({
        x: wx,
        y: h + hallH * 0.5,
        z: wz,
        sy: hallH,
        sx: 0.84,
        sz: 0.84,
        shape: 'box',
        material: 'facade_tower',
        colorHex: n > 0.52 ? 0xb55a42 : 0xc48f6c,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + hallH + 0.24,
        z: wz,
        sy: 0.44,
        sx: 0.9,
        sz: 0.86,
        shape: 'gable',
        rotY: rotGable,
        material: 'obsidian',
        colorHex: 0x3f4752,
        label: '锯齿天窗蒸汽厂房坡顶',
        layer: 'building',
      });
      if (!p.noSteam && n > 0.55) {
        blocks.push({
          x: wx + 0.24,
          y: h + hallH + 0.78,
          z: wz - 0.18,
          sy: 1.25,
          sx: 0.24,
          sz: 0.24,
          shape: 'cylinder',
          material: 'obsidian',
          colorHex: 0x2a2f38,
          label: '高耸铸铁圆柱工业烟囱',
          layer: 'building',
        });
        blocks.push({
          x: wx - 0.16,
          y: h + 0.3,
          z: wz + 0.36,
          sy: 0.26,
          sx: 0.32,
          sz: 0.18,
          shape: 'box',
          material: 'emissive_warm',
          colorHex: 0xff9436,
          label: '炽热蒸汽锅炉火口',
          layer: 'building',
        });
      }
      return;
    }

    case 'earth_e4_glass_metropolis': {
      // E4 Silicon & Global: stepped travertine-glass Art Deco skyscrapers + rooftop telecom domes + golden bands
      const podH = bHeight * 0.56;
      const topH = bHeight * 0.5;
      blocks.push({
        x: wx,
        y: h + podH * 0.5,
        z: wz,
        sy: podH,
        sx: 0.86,
        sz: 0.86,
        shape: 'box',
        material: 'facade_tower',
        colorHex: n > 0.58 ? 0x7d98a8 : 0xc4bca9,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + podH + topH * 0.5,
        z: wz,
        sy: topH,
        sx: 0.62,
        sz: 0.62,
        shape: 'box',
        material: 'facade_tower',
        colorHex: 0x67889c,
        label: '硅基玻璃幕墙高层塔楼',
        layer: 'building',
      });
      if (!p.noElectricity && n > 0.62) {
        blocks.push({
          x: wx,
          y: h + podH + topH + 0.1,
          z: wz,
          sy: 0.16,
          sx: 0.66,
          sz: 0.66,
          shape: 'box',
          material: 'emissive_warm',
          colorHex: 0xf7ca6a,
          label: '电气都会暖光天际冠',
          layer: 'building',
        });
      } else {
        blocks.push({
          x: wx,
          y: h + podH + topH + 0.22,
          z: wz,
          sy: 0.4,
          sx: 0.54,
          sz: 0.54,
          shape: 'dome',
          material: 'glass',
          colorHex: 0x90c6db,
          label: '卫星雷达通信圆穹',
          layer: 'building',
        });
      }
      return;
    }

    case 'earth_e5_quantum_garden':
    default: {
      // E5 Quantum & Sky-Garden Metropolis: sleek stepped glass towers + botanical sky domes + glowing cyan quantum rings + brass spires!
      const podH = bHeight * 0.52;
      const topH = bHeight * 0.52;
      blocks.push({
        x: wx,
        y: h + podH * 0.5,
        z: wz,
        sy: podH,
        sx: 0.84,
        sz: 0.84,
        shape: 'box',
        material: 'facade_tower',
        colorHex: n > 0.58 ? 0x86a6b5 : 0xc6bfb0,
        label,
        layer: 'building',
      });
      blocks.push({
        x: wx,
        y: h + podH + topH * 0.5,
        z: wz,
        sy: topH,
        sx: 0.6,
        sz: 0.6,
        shape: n > 0.72 ? 'hex_prism' : 'box',
        material: 'facade_tower',
        colorHex: p.hasBioCompute ? 0x76ad96 : 0x6e93a8,
        label: '量子互联高层主塔',
        layer: 'building',
      });
      if (!p.noQuantum && !p.noElectricity && n > 0.64) {
        blocks.push({
          x: wx,
          y: h + podH + topH + 0.16,
          z: wz,
          sy: 0.14,
          sx: 0.78,
          sz: 0.78,
          shape: 'arch_ring',
          material: 'emissive_anomaly',
          colorHex: 0x5cd4ed,
          label: '量子相干天台光环',
          layer: 'building',
        });
      } else {
        blocks.push({
          x: wx,
          y: h + podH + topH + 0.24,
          z: wz,
          sy: 0.44,
          sx: 0.56,
          sz: 0.56,
          shape: 'dome',
          material: 'bio',
          colorHex: 0x4b996d,
          label: '屋顶生态空中花园穹顶',
          layer: 'building',
        });
      }
      if (epoch >= 5 && n > 0.78) {
        blocks.push({
          x: wx,
          y: h + podH + topH + 0.64,
          z: wz,
          sy: 0.82,
          sx: 0.16,
          sz: 0.16,
          shape: 'spire',
          material: 'brass',
          colorHex: 0xdcb25a,
          label: '量子中继黄金尖塔',
          layer: 'building',
        });
      }
      return;
    }
  }
}
