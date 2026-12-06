import assert from 'node:assert/strict';
import test from 'node:test';
import { runBaselineSimulation, runSimulation } from '../engine/civBioEngine';
import { BASE_GENES, PRESET_EXPERIMENTS } from '../engine/geneCatalog';
import { buildCitizenVignette } from './citizenVignetteModel';
import {
  resolvePhenomenonProfile,
  resolveTerrainTopology,
  resolveTerrainTopologyId,
  type TerrainTopologyId,
} from './terrainTopology';
import { buildVoxelWorldModel } from './voxelWorldBuilder';

test('all 6 terrain topologies produce genuinely distinct spatial geometry & pads', () => {
  const cases: Array<{
    arch: Parameters<typeof resolveTerrainTopologyId>[0];
    isEarth0: boolean;
    expected: TerrainTopologyId;
  }> = [
    { arch: 'earth_e4_glass_metropolis', isEarth0: true, expected: 'continental_river' },
    { arch: 'supercond_levitation_utopia', isEarth0: false, expected: 'fractured_archipelago' },
    { arch: 'canal_astral_dome', isEarth0: false, expected: 'venice_canal_grid' },
    { arch: 'bronze_acoustic_labyrinth', isEarth0: false, expected: 'concentric_citadel_rings' },
    { arch: 'cold_steel_honeycomb', isEarth0: false, expected: 'orthogonal_rail_trench' },
    { arch: 'martial_zen_pagoda', isEarth0: false, expected: 'alpine_cliff_terraces' },
  ];

  const padSignatures = new Set<string>();
  for (const c of cases) {
    assert.equal(resolveTerrainTopologyId(c.arch, c.isEarth0), c.expected);
    const topo = resolveTerrainTopology(c.arch, c.isEarth0);
    assert.equal(topo.id, c.expected);
    padSignatures.add(
      `${topo.centerPad.gx},${topo.centerPad.gz}|${topo.nwPad.gx},${topo.nwPad.gz}|${topo.nePad.gx},${topo.nePad.gz}`,
    );

    let chasms = 0;
    let canals = 0;
    let trenches = 0;
    let wallRings = 0;
    let maxElev = 0;
    for (let gx = 0; gx < 28; gx++) {
      for (let gz = 0; gz < 28; gz++) {
        const s = topo.sampleCell(gx, gz);
        if (s.kind === 'chasm') chasms++;
        if (s.kind === 'canal') canals++;
        if (s.kind === 'trench') trenches++;
        if (s.isWallRing) wallRings++;
        if (s.elevation > maxElev) maxElev = s.elevation;
      }
    }

    if (c.expected === 'fractured_archipelago') {
      assert.ok(chasms > 40, 'fractured archipelago must carve luminous chasms between floating islets');
    }
    if (c.expected === 'venice_canal_grid') {
      assert.ok(canals > 40, 'venice canal grid must carve intersecting canals');
    }
    if (c.expected === 'concentric_citadel_rings') {
      assert.ok(wallRings > 40 && canals > 20, 'concentric citadel rings must form walls + moat');
    }
    if (c.expected === 'orthogonal_rail_trench') {
      assert.ok(trenches > 35, 'orthogonal rail trench must carve deep rail corridors');
    }
    if (c.expected === 'alpine_cliff_terraces') {
      assert.ok(maxElev >= 4.5, 'alpine cliff terraces must climb to dramatic high cliffs');
    }
  }

  assert.ok(padSignatures.size >= 5, 'topologies must relocate hero pads rather than keeping identical spots');
});

test('phenomena profile activates distinct environmental spectacles per civilization', () => {
  const noCompassOverrides = { compass: { mode: 'knocked_out' as const } };
  const noCompassRun = runSimulation({
    genes: BASE_GENES,
    overrides: noCompassOverrides,
    interventions: [],
    maxEpoch: 5,
    stochastic: false,
    seed: 101,
  });
  const fogPhenom = resolvePhenomenonProfile({
    run: noCompassRun,
    overrides: noCompassOverrides,
    epoch: 5,
    archStyleId: 'canal_astral_dome',
    isEarthZero: false,
  });
  assert.ok(fogPhenom.seaFog > 0.7, 'no-compass world must activate drifting sea fog banks');

  const superOverrides = { superconductor: { mode: 'injected' as const, epoch: 2 as const } };
  const superRun = runSimulation({
    genes: BASE_GENES,
    overrides: superOverrides,
    interventions: [],
    maxEpoch: 5,
    stochastic: false,
    seed: 202,
  });
  const auroraPhenom = resolvePhenomenonProfile({
    run: superRun,
    overrides: superOverrides,
    epoch: 5,
    archStyleId: 'supercond_levitation_utopia',
    isEarthZero: false,
  });
  assert.ok(auroraPhenom.maglevAurora > 0.7, 'superconductor world must activate maglev aurora curtains');

  const baselineRun = runBaselineSimulation(5);
  const ironPhenom = resolvePhenomenonProfile({
    run: baselineRun,
    overrides: {},
    epoch: 5,
    archStyleId: 'iron_obsidian_fortress',
    isEarthZero: false,
  });
  assert.ok(ironPhenom.ironSearchlights > 0.5, 'iron fortress must activate sweeping searchlights');
});

test('buildVoxelWorldModel embeds topology & phenomena cleanly across distinct presets', () => {
  const noGlassOverrides = {
    ...PRESET_EXPERIMENTS[0].overrides,
    glass: { mode: 'knocked_out' as const },
  };
  const noGlassRun = runSimulation({
    genes: BASE_GENES,
    overrides: noGlassOverrides,
    interventions: [],
    maxEpoch: 5,
    stochastic: false,
    seed: 303,
  });
  const world = buildVoxelWorldModel({
    run: noGlassRun,
    overrides: noGlassOverrides,
    epoch: 5,
    isEarthZero: false,
    civilizationName: '青铜声学迷宫帝国',
    chaosMirror: null,
    treeModel: null,
  });
  assert.equal(world.topology.id, 'concentric_citadel_rings');
  assert.ok(world.blocks.length > 500, 'should construct full voxel world blocks');
  assert.ok(world.landmarks.length >= 2, 'should place hero landmarks on topology pads');
});

test('buildCitizenVignette generates tailored micro-stories across layers and agents', () => {
  const hormones = { dop: 60, ser: 55, cor: 48, oxy: 58, end: 50, adr: 45, mel: 52 };

  const buildingV = buildCitizenVignette({
    target: {
      id: 'b-1',
      title: '青铜听诊民居',
      subtitle: '当前镜像世界演化实体',
      layer: 'building',
      worldSide: 'mirror',
      isLandmark: false,
      worldPos: { x: 2, y: 3, z: -1 },
    },
    archStyleId: 'bronze_acoustic_labyrinth',
    topologyId: 'concentric_citadel_rings',
    epoch: 5,
    civilizationName: '青铜听诊迷宫城邦',
    hormones,
    maxDebt: 40,
    knockedOutNames: ['玻璃'],
    injectedNames: [],
  });
  assert.equal(buildingV.speaker, '盲眼铜釜听诊徒');
  assert.ok(buildingV.quote.includes('青铜门环'));

  const agentV = buildCitizenVignette({
    target: {
      id: 'ag-1',
      title: '冷钢专线列车',
      subtitle: '沿路网穿行',
      layer: 'agent',
      worldSide: 'mirror',
      isLandmark: false,
      agentKind: 'rail_train',
      worldPos: { x: -4, y: 1, z: 3 },
    },
    archStyleId: 'cold_steel_honeycomb',
    topologyId: 'orthogonal_rail_trench',
    epoch: 5,
    civilizationName: '冷钢正交蜂巢体',
    hormones,
    maxDebt: 52,
    knockedOutNames: ['橡胶'],
    injectedNames: [],
  });
  assert.equal(agentV.speaker, '冷钢专列司炉长');

  const strataV = buildCitizenVignette({
    target: {
      id: 'st-1',
      title: '铁矿枯竭空洞层',
      subtitle: '地质剖面',
      layer: 'strata',
      worldSide: 'mirror',
      isLandmark: false,
      worldPos: { x: 0, y: -2, z: 12 },
    },
    archStyleId: 'martial_zen_pagoda',
    topologyId: 'alpine_cliff_terraces',
    epoch: 3,
    civilizationName: '雪崖苦修禅城',
    hormones,
    maxDebt: 35,
    knockedOutNames: ['铁器'],
    injectedNames: [],
  });
  assert.equal(strataV.speaker, '深井地质勘探员');
  assert.ok(strataV.moodTag.includes('基石缺席'));
});
