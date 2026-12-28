import {
  TECTONIC_META,
  type CulturalTectonicState,
  type TectonicProgramId,
} from '../engine/storyLogicEngine';
import type { EpochNumber } from '../engine/types';
import { HALF_GRID, type VoxelBlock } from './voxelWorldBuilder';

export interface TectonicBuildParams {
  state: CulturalTectonicState;
  epoch: EpochNumber;
  sampleElevation: (gx: number, gz: number) => {
    isOcean: boolean;
    isRiver: boolean;
    elevation: number;
  };
}

export interface TectonicBuildResult {
  blocks: VoxelBlock[];
  styleSuffix: string;
  socialOverlayLabel: string;
  accentHex: number;
}

function safeLandHeight(
  gx: number,
  gz: number,
  sampleElevation: TectonicBuildParams['sampleElevation'],
): number | null {
  const rx = Math.round(gx);
  const rz = Math.round(gz);
  if (rx < 2 || rx > 25 || rz < 2 || rz > 25) return null;
  const info = sampleElevation(rx, rz);
  if (info.isOcean) return null;
  return info.isRiver ? 0.55 : info.elevation;
}

function toWorld(gx: number, gz: number): { wx: number; wz: number } {
  return {
    wx: gx - HALF_GRID + 0.5,
    wz: gz - HALF_GRID + 0.5,
  };
}

function buildProgramBlocks(
  program: TectonicProgramId,
  epoch: EpochNumber,
  socialLabel: string,
  sampleElevation: TectonicBuildParams['sampleElevation'],
): VoxelBlock[] {
  const blocks: VoxelBlock[] = [];
  const scaleBoost = 1 + (epoch - 1) * 0.14;

  const pushAt = (
    gx: number,
    gz: number,
    spec: Omit<VoxelBlock, 'x' | 'y' | 'z'> & { yOffset?: number },
    allowWater = false,
  ) => {
    const baseElev = safeLandHeight(gx, gz, sampleElevation);
    const groundY = baseElev !== null ? baseElev : allowWater ? 0.65 : null;
    if (groundY === null) return;
    const { wx, wz } = toWorld(gx, gz);
    const { yOffset = 0, ...rest } = spec;
    blocks.push({
      x: wx,
      y: groundY + yOffset + rest.sy * 0.5,
      z: wz,
      ...rest,
    });
  };

  if (program === 'bio_lum_leaf_lattice') {
    const label = `【发光叶窗菌丝穹顶】绕开玻璃后的生物微光构造｜社会形态：${socialLabel}`;
    const domes: Array<[number, number, number]> = [
      [8, 17, 1.8],
      [18, 17, 1.65],
      [9, 9, 1.55],
      [19, 10, 1.9],
    ];
    for (const [gx, gz, s] of domes) {
      // Base fermentation vat cylinder
      pushAt(gx, gz, {
        sy: 1.05 * scaleBoost,
        sx: s * 0.92,
        sz: s * 0.92,
        shape: 'cylinder',
        material: 'bio',
        colorHex: 0x2f855a,
        label,
        layer: 'building',
      });
      // Translucent glowing leaf-ribbed dome cap
      pushAt(gx, gz, {
        yOffset: 1.05 * scaleBoost,
        sy: 1.35 * scaleBoost,
        sx: s * 1.12,
        sz: s * 1.12,
        shape: 'dome',
        material: 'emissive_anomaly',
        colorHex: 0x4ef0a8,
        label,
        layer: 'building',
      });
      // Orbiting bio-ring crown
      pushAt(gx, gz, {
        yOffset: 1.1 * scaleBoost,
        sy: 0.18,
        sx: s * 1.32,
        sz: s * 1.32,
        shape: 'arch_ring',
        material: 'bio',
        colorHex: 0x86efac,
        label,
        layer: 'building',
      });
    }
    // Glowing mycelial lattice sky-bridges linking domes
    const bridgePts: Array<[number, number, number, number]> = [
      [10, 17, 2.2, 0.28],
      [12, 17, 2.2, 0.28],
      [15, 17, 2.4, 0.28],
      [9, 13, 0.32, 3.2],
      [19, 14, 0.32, 3.0],
    ];
    for (const [gx, gz, sx, sz] of bridgePts) {
      pushAt(
        gx,
        gz,
        {
          yOffset: 1.55 * scaleBoost,
          sy: 0.16,
          sx,
          sz,
          shape: 'box',
          material: 'emissive_anomaly',
          colorHex: 0x34d399,
          label: `【菌丝微光连廊】生态互助共享脉络｜社会形态：${socialLabel}`,
          layer: 'infra',
        },
        true,
      );
    }
    return blocks;
  }

  if (program === 'bazaar_credit_stalls') {
    const label = `【菜市赊账公秤台】无纸币口碑信用中枢｜社会形态：${socialLabel}`;
    // Central public bronze scale arch & warm tally plaza
    pushAt(13, 18, {
      sy: 0.45,
      sx: 3.1,
      sz: 2.3,
      shape: 'hex_prism',
      material: 'sandstone',
      colorHex: 0xcfa978,
      label,
      layer: 'infra',
    });
    pushAt(13, 18, {
      yOffset: 0.45,
      sy: 1.9 * scaleBoost,
      sx: 2.1,
      sz: 2.1,
      shape: 'arch_ring',
      material: 'bronze',
      colorHex: 0xc9923f,
      label,
      layer: 'building',
    });
    pushAt(13, 18, {
      yOffset: 1.25 * scaleBoost,
      sy: 0.55,
      sx: 0.55,
      sz: 0.55,
      shape: 'dome',
      material: 'emissive_warm',
      colorHex: 0xffc857,
      label,
      layer: 'building',
    });

    // 6 tiered timber-gable market stalls
    const stalls: Array<[number, number, number]> = [
      [8, 17, 0.2],
      [10, 19, 0.0],
      [16, 19, 0.0],
      [18, 17, -0.2],
      [9, 14, 0.1],
      [18, 14, -0.1],
    ];
    for (const [gx, gz, rotY] of stalls) {
      pushAt(gx, gz, {
        sy: 0.92 * scaleBoost,
        sx: 1.15,
        sz: 1.05,
        rotY,
        shape: 'box',
        material: 'terracotta',
        colorHex: 0xb86d42,
        label,
        layer: 'building',
      });
      pushAt(gx, gz, {
        yOffset: 0.92 * scaleBoost,
        sy: 0.68 * scaleBoost,
        sx: 1.38,
        sz: 1.26,
        rotY,
        shape: 'pagoda_roof',
        material: 'lacquer',
        colorHex: 0x9b3725,
        label,
        layer: 'building',
      });
      // Tally credit totem lantern beside each stall
      pushAt(gx + 0.5, gz + 0.5, {
        yOffset: 0.0,
        sy: 1.25,
        sx: 0.2,
        sz: 0.2,
        shape: 'cylinder',
        material: 'emissive_warm',
        colorHex: 0xfbbf24,
        label: `【木刻赊账信标】熟人社会口碑抵押柱｜社会形态：${socialLabel}`,
        layer: 'infra',
      });
    }
    return blocks;
  }

  if (program === 'crystal_acoustic_monoliths') {
    const label = `【无纸声波记忆晶柱】口述契约与听觉议场｜社会形态：${socialLabel}`;
    const obelisks: Array<[number, number, number]> = [
      [8, 16, 2.8],
      [10, 19, 2.4],
      [14, 20, 3.2],
      [18, 18, 2.6],
      [20, 14, 2.9],
    ];
    for (const [gx, gz, h] of obelisks) {
      pushAt(gx, gz, {
        sy: h * scaleBoost,
        sx: 0.68,
        sz: 0.68,
        shape: 'hex_prism',
        material: 'crystal',
        colorHex: 0x67e8f9,
        label,
        layer: 'building',
      });
      pushAt(gx, gz, {
        yOffset: h * scaleBoost,
        sy: 0.95 * scaleBoost,
        sx: 0.42,
        sz: 0.42,
        shape: 'spire',
        material: 'emissive_anomaly',
        colorHex: 0xa5f3fc,
        label,
        layer: 'building',
      });
      pushAt(gx, gz, {
        yOffset: h * 0.55 * scaleBoost,
        sy: 0.16,
        sx: 1.28,
        sz: 1.28,
        shape: 'arch_ring',
        material: 'bronze',
        colorHex: 0xd9a84e,
        label,
        layer: 'building',
      });
    }
    return blocks;
  }

  if (program === 'pneumatic_brass_conduits') {
    const label = `【高压黄铜气动管网】绕开化石燃料的传力动脉｜社会形态：${socialLabel}`;
    const hubs: Array<[number, number]> = [
      [9, 17],
      [18, 17],
      [19, 11],
      [9, 10],
    ];
    for (const [gx, gz] of hubs) {
      pushAt(gx, gz, {
        sy: 1.35 * scaleBoost,
        sx: 1.28,
        sz: 1.28,
        shape: 'dome',
        material: 'brass',
        colorHex: 0xd9a441,
        label,
        layer: 'building',
      });
      pushAt(gx, gz, {
        yOffset: 1.35 * scaleBoost,
        sy: 1.65 * scaleBoost,
        sx: 0.34,
        sz: 0.34,
        shape: 'spire',
        material: 'bronze',
        colorHex: 0xb07d2e,
        label,
        layer: 'building',
      });
    }
    // Horizontal brass pressure pipelines connecting hubs
    for (let gx = 9; gx <= 18; gx += 1.5) {
      pushAt(
        gx,
        17,
        {
          yOffset: 0.95,
          sy: 0.28,
          sx: 1.55,
          sz: 0.32,
          shape: 'cylinder',
          material: 'brass',
          colorHex: 0xe8b658,
          label,
          layer: 'infra',
        },
        true,
      );
    }
    return blocks;
  }

  if (program === 'clay_windowless_vaults') {
    const label = `【无窗深拱陶窑群】缺玻璃时代厚壁顶孔采光｜社会形态：${socialLabel}`;
    const vaults: Array<[number, number, number]> = [
      [9, 17, 1.55],
      [13, 18, 1.85],
      [17, 17, 1.55],
      [10, 10, 1.6],
      [18, 11, 1.7],
    ];
    for (const [gx, gz, s] of vaults) {
      pushAt(gx, gz, {
        sy: 1.2 * scaleBoost,
        sx: s,
        sz: s,
        shape: 'dome',
        material: 'terracotta',
        colorHex: 0xc26d45,
        label,
        layer: 'building',
      });
      // Recessed oculus skylight ring on crown
      pushAt(gx, gz, {
        yOffset: 1.05 * scaleBoost,
        sy: 0.24,
        sx: s * 0.56,
        sz: s * 0.56,
        shape: 'arch_ring',
        material: 'sandstone',
        colorHex: 0xe5c391,
        label,
        layer: 'building',
      });
      pushAt(gx, gz, {
        yOffset: 1.12 * scaleBoost,
        sy: 0.2,
        sx: s * 0.26,
        sz: s * 0.26,
        shape: 'cylinder',
        material: 'emissive_warm',
        colorHex: 0xf4a261,
        label,
        layer: 'building',
      });
    }
    return blocks;
  }

  if (program === 'oligarchic_segregation_walls') {
    const label = `【内城隔离黑曜环墙】垄断与强权的物理分治｜社会形态：${socialLabel}`;
    // Dark obsidian perimeter walls isolating inner elite core
    const wallRing: Array<[number, number, number, number]> = [
      [10, 10, 1.2, 1.2],
      [12, 9.5, 2.2, 0.72],
      [15, 9.5, 2.2, 0.72],
      [17, 10, 1.2, 1.2],
      [18, 12.5, 0.72, 2.2],
      [18, 15.5, 0.72, 2.2],
      [17, 17, 1.2, 1.2],
      [14.5, 17.6, 2.2, 0.72],
      [11.5, 17.6, 2.2, 0.72],
      [10, 17, 1.2, 1.2],
      [9.5, 14.5, 0.72, 2.2],
      [9.5, 12.0, 0.72, 2.2],
    ];
    for (const [gx, gz, sx, sz] of wallRing) {
      pushAt(gx, gz, {
        sy: 2.05 * scaleBoost,
        sx,
        sz,
        shape: 'box',
        material: 'obsidian',
        colorHex: 0x262b36,
        label,
        layer: 'building',
      });
    }
    // 4 crimson surveillance watchtowers on corners
    const corners: Array<[number, number]> = [
      [10, 10],
      [17, 10],
      [17, 17],
      [10, 17],
    ];
    for (const [gx, gz] of corners) {
      pushAt(gx, gz, {
        yOffset: 2.0 * scaleBoost,
        sy: 1.55 * scaleBoost,
        sx: 0.56,
        sz: 0.56,
        shape: 'spire',
        material: 'obsidian',
        colorHex: 0x3b1f26,
        label,
        layer: 'building',
      });
      pushAt(gx, gz, {
        yOffset: 3.45 * scaleBoost,
        sy: 0.34,
        sx: 0.38,
        sz: 0.38,
        shape: 'dome',
        material: 'emissive_warm',
        colorHex: 0xef4444,
        label: `【内城警戒探照灯】隔离阶层的秩序威慑｜社会形态：${socialLabel}`,
        layer: 'building',
      });
    }
    // Outer cramped low shanty huts highlighting spatial inequality
    const shanties: Array<[number, number]> = [
      [6, 17],
      [6, 19],
      [8, 20],
      [20, 17],
      [21, 15],
    ];
    for (const [gx, gz] of shanties) {
      pushAt(gx, gz, {
        sy: 0.58,
        sx: 0.92,
        sz: 0.88,
        shape: 'box',
        material: 'sandstone',
        colorHex: 0x5c5750,
        label: `【外城低矮陋巷】高墙外的被排挤居住区｜社会形态：${socialLabel}`,
        layer: 'building',
      });
    }
    return blocks;
  }

  if (program === 'commons_skybridge_agora') {
    const label = `【公地共享空中连廊】图纸开源后的无墙互通空间｜社会形态：${socialLabel}`;
    const pavilions: Array<[number, number]> = [
      [8, 17],
      [13, 19],
      [18, 17],
      [19, 11],
      [9, 11],
    ];
    for (const [gx, gz] of pavilions) {
      pushAt(gx, gz, {
        sy: 1.05 * scaleBoost,
        sx: 1.32,
        sz: 1.32,
        shape: 'gable',
        material: 'porcelain',
        colorHex: 0xedeae1,
        label,
        layer: 'building',
      });
      pushAt(gx, gz, {
        yOffset: 1.05 * scaleBoost,
        sy: 0.22,
        sx: 1.48,
        sz: 1.48,
        shape: 'arch_ring',
        material: 'emissive_warm',
        colorHex: 0x5eead4,
        label,
        layer: 'building',
      });
    }
    // Sweeping porcelain skybridges connecting outer rings straight to capital center
    const bridges: Array<[number, number, number, number]> = [
      [10.5, 17.5, 3.0, 0.44],
      [15.5, 17.5, 3.0, 0.44],
      [13, 16.5, 0.48, 3.2],
      [11, 12.2, 2.4, 0.42],
      [16.8, 12.2, 2.4, 0.42],
    ];
    for (const [gx, gz, sx, sz] of bridges) {
      pushAt(
        gx,
        gz,
        {
          yOffset: 1.35 * scaleBoost,
          sy: 0.22,
          sx,
          sz,
          shape: 'box',
          material: 'porcelain',
          colorHex: 0xf4f1ea,
          label: `【开放公地连廊】取消单向门禁的共享动线｜社会形态：${socialLabel}`,
          layer: 'infra',
        },
        true,
      );
    }
    return blocks;
  }

  // mutant_hybrid_chimera
  const label = `【跨轴突变 D 异构奇观】脱离单轨后的未知形态｜社会形态：${socialLabel}`;
  pushAt(19, 9, {
    sy: 2.35 * scaleBoost,
    sx: 1.45,
    sz: 1.45,
    shape: 'hex_prism',
    material: 'crystal',
    colorHex: 0xa855f7,
    label,
    layer: 'building',
  });
  pushAt(19, 9, {
    yOffset: 1.55 * scaleBoost,
    sy: 0.26,
    sx: 2.8,
    sz: 2.8,
    shape: 'arch_ring',
    material: 'emissive_anomaly',
    colorHex: 0xe879f9,
    label,
    layer: 'building',
  });
  pushAt(19, 9, {
    yOffset: 2.35 * scaleBoost,
    sy: 1.35 * scaleBoost,
    sx: 0.72,
    sz: 0.72,
    shape: 'spire',
    material: 'quantum_gold',
    colorHex: 0xfbbf24,
    label,
    layer: 'building',
  });
  return blocks;
}

/**
 * Generates unmistakable 3D physical architectural structures & spatial social layouts
 * representing the active CulturalTectonicState on top of the base geological island.
 */
export function buildCulturalTectonicBlocks(params: TectonicBuildParams): TectonicBuildResult {
  const { state, epoch, sampleElevation } = params;
  const blocks: VoxelBlock[] = [];
  const active = state.activePrograms.slice(0, 3);

  for (const program of active) {
    const built = buildProgramBlocks(program, epoch, state.socialFormLabel, sampleElevation);
    blocks.push(...built);
  }

  const primaryMeta = TECTONIC_META[active[0] ?? state.thesis.initialProgram];
  return {
    blocks,
    styleSuffix: state.materialTectonicsLabel,
    socialOverlayLabel: state.socialFormLabel,
    accentHex: primaryMeta.accentHex,
  };
}
