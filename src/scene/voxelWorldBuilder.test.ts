import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_GENES, GENE_HISTORY_META, PRESET_EXPERIMENTS } from '../engine/geneCatalog';
import { runBaselineSimulation, runSimulation } from '../engine/civBioEngine';
import { buildMorphogenesisTree } from './morphogenesisTreeModel';
import {
  buildVoxelWorldModel,
  GRID_SIZE,
  splitRatioToWorldX,
} from './voxelWorldBuilder';

test('Full Historical Span: catalog covers 32 inventions spanning E1 Pottery (10000 BCE) through E5 Quantum Computing & Fusion', () => {
  assert.ok(BASE_GENES.length >= 32, `Expected >= 32 total genes/discoveries, got ${BASE_GENES.length}`);
  const requiredSpanIds = [
    'ceramic',
    'agriculture',
    'wheel',
    'writing',
    'copper',
    'glass',
    'willow',
    'steel',
    'paper',
    'compass',
    'gunpowder',
    'clockwork',
    'steam',
    'fossil',
    'rubber',
    'electricity',
    'nitrogen',
    'antibiotics',
    'nuclear',
    'silicon',
    'spaceflight',
    'internet',
    'crispr',
    'ai_neural',
    'quantum',
    'biocompute',
    'fusion',
  ];
  for (const id of requiredSpanIds) {
    assert.ok(
      BASE_GENES.some((g) => g.id === id),
      `Historical milestone "${id}" must exist in BASE_GENES`,
    );
    assert.ok(
      GENE_HISTORY_META[id]?.year && GENE_HISTORY_META[id]?.voxelHint,
      `Historical metadata year & voxelHint must exist for "${id}"`,
    );
  }
  // Ensure every epoch E1..E5 has >= 5 playable inventions
  for (const ep of [1, 2, 3, 4, 5] as const) {
    const count = BASE_GENES.filter((g) => g.origin_epoch === ep).length;
    assert.ok(count >= 5, `Epoch E${ep} should have at least 5 historical inventions, got ${count}`);
  }
});

test('Voxel World Builder: Earth 0 vs knocked-out Mirror Worlds diverge across mineral strata, hero landmarks, and agent topologies', () => {
  const baseRun = runBaselineSimulation(5);
  const baseOverrides = PRESET_EXPERIMENTS[0].overrides;

  // 1. Earth 0 at E5 has intact mineral strata, Quantum Cryo Sanctuary, ocean ships, and orbital satellites
  const earth0 = buildVoxelWorldModel({
    run: baseRun,
    overrides: baseOverrides,
    epoch: 5,
    isEarthZero: true,
    civilizationName: '0号现实地球',
  });
  assert.ok(earth0.blocks.length > 800, 'Floating geological slab should populate rich voxel blocks');
  assert.equal(earth0.strata.copperActive, true);
  assert.equal(earth0.strata.coalActive, true);
  assert.equal(earth0.strata.ironActive, true);
  assert.equal(earth0.strata.clayActive, true);
  assert.equal(earth0.summaryBadges.hasQuantumCore, true);
  assert.ok(earth0.landmarks.some((l) => l.kind === 'quantum_cryo_sanctuary'));
  assert.ok(earth0.agents.some((a) => a.kind === 'ocean_ship'));
  assert.ok(earth0.agents.some((a) => a.kind === 'orbital_satellite'));

  // 2. Knocking out Compass -> zero ocean ships, sea fog enabled, inland canal + Armillary Star Tower!
  const noCompOverrides = PRESET_EXPERIMENTS.find((p) => p.id === 'no-compass')!.overrides;
  const noCompRun = runSimulation({ genes: BASE_GENES, overrides: noCompOverrides });
  const noCompWorld = buildVoxelWorldModel({
    run: noCompRun,
    overrides: noCompOverrides,
    epoch: 4,
    isEarthZero: false,
    civilizationName: '星象内陆观天城邦',
  });
  assert.equal(noCompWorld.summaryBadges.oceanShipsCount, 0);
  assert.equal(noCompWorld.summaryBadges.hasCanalNetwork, true);
  assert.equal(noCompWorld.atmosphere.seaFogged, true);
  assert.ok(noCompWorld.landmarks.some((l) => l.kind === 'armillary_star_tower'));
  assert.ok(noCompWorld.agents.some((a) => a.kind === 'canal_barge'));

  // 3. Knocking out Copper & Fossil -> geological cross-section strata visibly hollow out (depleted)!
  const depletedOverrides = {
    ...baseOverrides,
    copper: { mode: 'knocked_out' as const },
    fossil: { mode: 'knocked_out' as const },
  };
  const depRun = runSimulation({ genes: BASE_GENES, overrides: depletedOverrides });
  const depWorld = buildVoxelWorldModel({
    run: depRun,
    overrides: depletedOverrides,
    epoch: 3,
    isEarthZero: false,
    civilizationName: '无铜低耗光脑',
  });
  assert.equal(depWorld.strata.copperActive, false);
  assert.equal(depWorld.strata.coalActive, false);
  assert.ok(
    depWorld.blocks.some((b) => b.layer === 'strata' && b.material === 'ore_depleted'),
    'Depleted strata blocks must appear along the geological slab rim when minerals are knocked out',
  );

  // 4. Knocking out Rubber -> 90° orthogonal steel rail network & rail trains
  const noRubOverrides = PRESET_EXPERIMENTS.find((p) => p.id === 'no-rubber')!.overrides;
  const noRubRun = runSimulation({ genes: BASE_GENES, overrides: noRubOverrides });
  const noRubWorld = buildVoxelWorldModel({
    run: noRubRun,
    overrides: noRubOverrides,
    epoch: 4,
    isEarthZero: false,
    civilizationName: '零公差冷钢蚁巢',
  });
  assert.equal(noRubWorld.summaryBadges.hasOrthogonalRails, true);
  assert.ok(noRubWorld.agents.some((a) => a.kind === 'rail_train'));
  assert.ok(noRubWorld.landmarks.some((l) => l.kind === 'steel_rail_monolith'));

  // 5. Knocking out Glass -> Bronze Acoustic Hall; Chaos cascade -> spawns Chaos Mutant Monument!
  const noGlassOverrides = PRESET_EXPERIMENTS.find((p) => p.id === 'no-glass')!.overrides;
  const noGlassRun = runSimulation({ genes: BASE_GENES, overrides: noGlassOverrides, stochastic: true, seed: 4821 });
  const tree = buildMorphogenesisTree(noGlassRun, baseRun, BASE_GENES, noGlassOverrides, 5, {
    seed: 4821,
    chaosEnabled: true,
  });
  const noGlassWorld = buildVoxelWorldModel({
    run: noGlassRun,
    overrides: noGlassOverrides,
    epoch: 5,
    isEarthZero: false,
    civilizationName: '黑青铜金缮文明',
    chaosMirror: tree.chaosMirror,
  });
  assert.ok(noGlassWorld.landmarks.some((l) => l.kind === 'bronze_acoustic_hall'));
  if (tree.chaosMirror.latestEvent) {
    assert.ok(
      noGlassWorld.landmarks.some((l) => l.isChaosMutant),
      'Active chaos event must materialize a 3D Chaos Mutant Monument on the island',
    );
  }
});

test('Mirror Split Curtain math maps [0..1] smoothly across the full floating slab span', () => {
  assert.equal(GRID_SIZE, 28);
  assert.equal(splitRatioToWorldX(0), -15.5);
  assert.equal(splitRatioToWorldX(0.5), 0);
  assert.equal(splitRatioToWorldX(1), 15.5);
  assert.equal(splitRatioToWorldX(-2), -15.5);
  assert.equal(splitRatioToWorldX(5), 15.5);
});
