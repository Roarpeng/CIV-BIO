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

test('Architectural Style & Multi-Shape Diversity: presets and epochs produce >= 12 distinct architectural grammars using sculpted 3D shapes', () => {
  const seenStyles = new Set<string>();
  const seenShapes = new Set<string>();
  const seenAudioProfiles = new Set<string>();

  // 1. Check all 11 built-in presets at E5 (and E2 for supercond-e2 to verify pre-purge utopia vs post-purge theocracy)
  for (const preset of PRESET_EXPERIMENTS) {
    const genes = preset.extraGenes ? [...BASE_GENES, ...preset.extraGenes] : BASE_GENES;
    const run = runSimulation({ genes, overrides: preset.overrides });
    const epochsToCheck: (2 | 5)[] = preset.id === 'supercond-e2' ? [2, 5] : [5];
    for (const ep of epochsToCheck) {
      const world = buildVoxelWorldModel({
        run,
        overrides: preset.overrides,
        epoch: ep,
        isEarthZero: false,
        civilizationName: preset.name,
      });
      seenStyles.add(world.archStyleId);
      seenAudioProfiles.add(world.audioProfile.id);
      assert.ok(world.audioProfile.scaleHz.length >= 5, `${preset.id} must have valid musical scale`);
      assert.ok(world.audioProfile.droneHz > 40, `${preset.id} must have valid drone Hz`);
      for (const b of world.blocks) {
        if (b.layer === 'building' && b.shape) {
          seenShapes.add(b.shape);
        }
      }
    }
  }

  // 2. Check Baseline across E1..E5 to verify historical progression from kilns -> gables -> steam -> glass -> quantum
  const baseRun = runBaselineSimulation(5);
  for (const ep of [1, 2, 3, 4, 5] as const) {
    const world = buildVoxelWorldModel({
      run: baseRun,
      overrides: PRESET_EXPERIMENTS[0].overrides,
      epoch: ep,
      isEarthZero: true,
      civilizationName: `0号地球 E${ep}`,
    });
    seenStyles.add(world.archStyleId);
    seenAudioProfiles.add(world.audioProfile.id);
    for (const b of world.blocks) {
      if (b.layer === 'building' && b.shape) {
        seenShapes.add(b.shape);
      }
    }
  }

  assert.ok(
    seenStyles.size >= 12,
    `Expected >= 12 distinct architectural styles across presets and epochs, got ${seenStyles.size}: ${Array.from(seenStyles).join(', ')}`,
  );
  assert.ok(
    seenAudioProfiles.size >= 10,
    `Expected >= 10 distinct civilization audio profiles, got ${seenAudioProfiles.size}: ${Array.from(seenAudioProfiles).join(', ')}`,
  );
  for (const requiredShape of ['gable', 'pagoda_roof', 'dome', 'spire', 'cylinder', 'arch_ring', 'hex_prism']) {
    assert.ok(
      seenShapes.has(requiredShape),
      `Architectural generator must emit sculpted 3D shape "${requiredShape}", found: ${Array.from(seenShapes).join(', ')}`,
    );
  }
});

test('Exhaustive 32-Gene Single-Knockout Coverage: every single base invention produces nonzero physics delta, non-baseline arch style, bespoke civilization name, and valid audio', () => {
  const baseOverrides = PRESET_EXPERIMENTS[0].overrides;
  const baseRun = runBaselineSimulation(5);
  const baseGenes = BASE_GENES.filter((g) => g.category === 'base');
  assert.equal(baseGenes.length, 32, `Expected 32 base historical inventions, got ${baseGenes.length}`);

  const seenStyles = new Set<string>();
  const seenAudio = new Set<string>();
  const seenCivNames = new Set<string>();

  for (const gene of baseGenes) {
    const overrides = {
      ...baseOverrides,
      [gene.id]: { mode: 'knocked_out' as const },
    };
    const run = runSimulation({ genes: BASE_GENES, overrides });

    // 1. Real first-principles physics divergence across E1..E5 (hormones, body, debts, crafts)
    let peakDelta = 0;
    for (let i = 0; i < 5; i++) {
      const a = run.epochs[i];
      const b = baseRun.epochs[i];
      const d =
        Math.abs(a.hormones.dop - b.hormones.dop) +
        Math.abs(a.hormones.cor - b.hormones.cor) +
        Math.abs(a.hormones.oxy - b.hormones.oxy) +
        Math.abs(a.hormones.ser - b.hormones.ser) +
        Math.abs(a.hormones.adr - b.hormones.adr) +
        Math.abs(a.hormones.mel - b.hormones.mel) +
        Math.abs(a.debts.eco - b.debts.eco) +
        Math.abs(a.debts.ali - b.debts.ali) +
        Math.abs(a.debts.cog - b.debts.cog) +
        Math.abs(a.debts.vio - b.debts.vio) +
        Math.abs(a.body.metabolism - b.body.metabolism) +
        Math.abs(a.body.precision - b.body.precision) +
        Math.abs(a.body.reach - b.body.reach) +
        Math.abs(a.body.cognition - b.body.cognition) +
        Math.abs(a.body.deterrence - b.body.deterrence) +
        Math.abs(a.crafts.metallurgy - b.crafts.metallurgy) +
        Math.abs(a.crafts.chemistry - b.crafts.chemistry) +
        Math.abs(a.crafts.sensing - b.crafts.sensing) +
        Math.abs(a.crafts.coding - b.crafts.coding) +
        Math.abs(a.crafts.bioenergy - b.crafts.bioenergy) +
        Math.abs(a.crafts.electromagnetics - b.crafts.electromagnetics);
      if (d > peakDelta) peakDelta = d;
    }
    assert.ok(
      peakDelta > 0.5,
      `Knocking out "${gene.id}" (${gene.shortName}) must produce real physics divergence (>0.5), got ${peakDelta.toFixed(2)}`,
    );

    // 2. Non-baseline architectural style & rich voxel output at E5
    const tree = buildMorphogenesisTree(run, baseRun, BASE_GENES, overrides, 5, {
      seed: 1001,
      chaosEnabled: false,
    });
    const civName = tree.culturalEvolution.displayCivilizationName;
    assert.notEqual(
      civName,
      '有氧跃迁共生体',
      `Knocking out "${gene.id}" must produce a bespoke civilization name instead of generic baseline`,
    );
    seenCivNames.add(civName);

    const world = buildVoxelWorldModel({
      run,
      overrides,
      epoch: 5,
      isEarthZero: false,
      civilizationName: civName,
    });
    assert.notEqual(
      world.archStyleId,
      'earth_e5_quantum_garden',
      `Knocking out "${gene.id}" at E5 must diverge from default earth_e5_quantum_garden`,
    );
    assert.ok(world.blocks.length > 700, `World for knocked-out "${gene.id}" must populate rich voxels`);
    seenStyles.add(world.archStyleId);
    seenAudio.add(world.audioProfile.id);
  }

  assert.ok(
    seenStyles.size >= 15,
    `32 single-knockout tests should exercise >= 15 distinct architectural styles, got ${seenStyles.size}`,
  );
  assert.ok(
    seenAudio.size >= 10,
    `32 single-knockout tests should exercise >= 10 distinct audio profiles, got ${seenAudio.size}`,
  );
  assert.ok(
    seenCivNames.size >= 24,
    `32 single-knockout tests should produce >= 24 distinct civilization names, got ${seenCivNames.size}`,
  );
});

test('Epoch-Accurate Branching & Missing-Invention Environmental Substitutions (supercond-e2, no-wheel, no-spaceflight, no-internet, no-nuclear, no-agriculture)', () => {
  const baseOverrides = PRESET_EXPERIMENTS[0].overrides;

  // 1. supercond-e2 must be E1 kiln -> E2 levitation utopia -> E3+ moral theocracy (never premature levitation at E1!)
  const scPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'supercond-e2')!;
  const scRun = runSimulation({ genes: BASE_GENES, overrides: scPreset.overrides });
  const scE1 = buildVoxelWorldModel({ run: scRun, overrides: scPreset.overrides, epoch: 1, isEarthZero: false, civilizationName: 'SC E1' });
  const scE2 = buildVoxelWorldModel({ run: scRun, overrides: scPreset.overrides, epoch: 2, isEarthZero: false, civilizationName: 'SC E2' });
  const scE5 = buildVoxelWorldModel({ run: scRun, overrides: scPreset.overrides, epoch: 5, isEarthZero: false, civilizationName: 'SC E5' });
  assert.equal(scE1.archStyleId, 'earth_e1_kiln_settlement', 'E2-injected superconductor must stay E1 kiln at E1');
  assert.equal(scE2.archStyleId, 'supercond_levitation_utopia', 'E2-injected superconductor must become levitation utopia at E2');
  assert.equal(scE5.archStyleId, 'moral_theocracy_sanctum', 'E2-injected superconductor must invert to moral theocracy by E5');

  // 2. No Wheel -> terraced ziggurat + canal barges + ZERO road caravans
  const noWheelOv = { ...baseOverrides, wheel: { mode: 'knocked_out' as const } };
  const noWheelRun = runSimulation({ genes: BASE_GENES, overrides: noWheelOv });
  const noWheelWorld = buildVoxelWorldModel({ run: noWheelRun, overrides: noWheelOv, epoch: 4, isEarthZero: false, civilizationName: '无轮山城' });
  assert.equal(noWheelWorld.archStyleId, 'terraced_step_ziggurat');
  assert.equal(noWheelWorld.agents.some((a) => a.kind === 'road_caravan'), false, 'No wheel must remove wheeled road caravans');
  assert.equal(noWheelWorld.agents.some((a) => a.kind === 'canal_barge'), true, 'No wheel must substitute canal barges');

  // 3. No Spaceflight -> zero orbital satellites + deep-sea bathysphere domes on coastal shelf
  const noSpaceOv = { ...baseOverrides, spaceflight: { mode: 'knocked_out' as const } };
  const noSpaceRun = runSimulation({ genes: BASE_GENES, overrides: noSpaceOv });
  const noSpaceWorld = buildVoxelWorldModel({ run: noSpaceRun, overrides: noSpaceOv, epoch: 5, isEarthZero: false, civilizationName: '深海潜航' });
  assert.equal(noSpaceWorld.agents.some((a) => a.kind === 'orbital_satellite'), false, 'No spaceflight must remove orbital satellites');
  assert.ok(
    noSpaceWorld.blocks.some((b) => b.label.includes('深海潜航')),
    'No spaceflight must spawn coastal deep-sea bathysphere domes',
  );

  // 4. No Internet -> zero data_pulse agents
  const noNetOv = { ...baseOverrides, internet: { mode: 'knocked_out' as const } };
  const noNetRun = runSimulation({ genes: BASE_GENES, overrides: noNetOv });
  const noNetWorld = buildVoxelWorldModel({ run: noNetRun, overrides: noNetOv, epoch: 5, isEarthZero: false, civilizationName: '孤岛书院' });
  assert.equal(noNetWorld.agents.some((a) => a.kind === 'data_pulse'), false, 'No internet must remove global fiber data pulses');

  // 5. No Nuclear -> geothermal tidal array instead of nuclear cooling tower
  const noNukeOv = { ...baseOverrides, nuclear: { mode: 'knocked_out' as const } };
  const noNukeRun = runSimulation({ genes: BASE_GENES, overrides: noNukeOv });
  const noNukeWorld = buildVoxelWorldModel({ run: noNukeRun, overrides: noNukeOv, epoch: 4, isEarthZero: false, civilizationName: '地热城邦' });
  assert.equal(noNukeWorld.landmarks.some((l) => l.kind === 'nuclear_cooling_complex'), false);
  assert.ok(noNukeWorld.landmarks.some((l) => l.name.includes('地热潮汐')));

  // 6. No Agriculture -> nomadic_steppe_yurts + zero farm tiles
  const noAgriOv = { ...baseOverrides, agriculture: { mode: 'knocked_out' as const } };
  const noAgriRun = runSimulation({ genes: BASE_GENES, overrides: noAgriOv });
  const noAgriWorld = buildVoxelWorldModel({ run: noAgriRun, overrides: noAgriOv, epoch: 5, isEarthZero: false, civilizationName: '游牧联邦' });
  assert.equal(noAgriWorld.archStyleId, 'nomadic_steppe_yurts');
  assert.equal(noAgriWorld.audioProfile.id, 'steppe_nomad');
  assert.equal(noAgriWorld.blocks.some((b) => b.material === 'farm'), false, 'No agriculture must eliminate farm tiles');
});


