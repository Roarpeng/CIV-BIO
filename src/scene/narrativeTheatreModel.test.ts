import test from 'node:test';
import assert from 'node:assert/strict';
import { runBaselineSimulation, runSimulation } from '../engine/civBioEngine';
import { BASE_GENES, PRESET_EXPERIMENTS } from '../engine/geneCatalog';
import type { EpochNumber, GeneControlState } from '../engine/types';
import { resolveArchProfile } from './archStyleResolver';
import { buildMorphogenesisTree } from './morphogenesisTreeModel';
import {
  resolvePhenomenonProfile,
  resolveTerrainTopology,
} from './terrainTopology';
import { buildVoxelWorldModel } from './voxelWorldBuilder';
import {
  buildDecisionAftermath,
  buildNarrativeTheatrePacket,
  MYSTERY_EXPERIMENTS,
  resolveCrossroadsDilemma,
} from './narrativeTheatreModel';
import { ATLAS_CATALOG_SLOTS, recordDiscovery } from './atlasStorage';

test('MYSTERY_EXPERIMENTS covers all presets and features exactly 3 title hooks', () => {
  const featured = MYSTERY_EXPERIMENTS.filter((m) => m.featuredOnTitle);
  assert.equal(featured.length, 3);
  for (const preset of PRESET_EXPERIMENTS) {
    assert.ok(
      MYSTERY_EXPERIMENTS.some((m) => m.presetId === preset.id),
      `Missing mystery meta for preset ${preset.id}`,
    );
  }
});

test('buildNarrativeTheatrePacket generates 4-step domino chain, human testimony, and Earth-0 lesson for all 32 base gene knockouts', () => {
  const baselineRun = runBaselineSimulation(5);
  const baseGenes = BASE_GENES.filter((g) => g.category === 'base');
  assert.equal(baseGenes.length, 32);

  for (const g of baseGenes) {
    const overrides: Record<string, GeneControlState> = {
      ...PRESET_EXPERIMENTS[0].overrides,
      [g.id]: { mode: 'knocked_out' },
    };
    const sim = runSimulation({
      genes: BASE_GENES,
      overrides,
      maxEpoch: 5,
      stochastic: true,
      seed: 4821,
    });
    const tree = buildMorphogenesisTree(sim, baselineRun, BASE_GENES, overrides, 5, {
      seed: 4821,
      chaosEnabled: true,
    });
    const world = buildVoxelWorldModel({
      run: sim,
      overrides,
      epoch: 5,
      isEarthZero: false,
      civilizationName: tree.culturalEvolution.displayCivilizationName,
      chaosMirror: tree.chaosMirror,
      treeModel: tree,
    });

    const packet = buildNarrativeTheatrePacket({
      simulation: sim,
      overrides,
      allGenes: BASE_GENES,
      epoch: 5,
      archStyleId: world.archStyleId,
      treeModel: tree,
      chaosMirror: tree.chaosMirror,
    });

    assert.equal(packet.dominoSteps.length, 4, `${g.id} must produce 4 domino steps`);
    assert.ok(packet.testimony.quote.length > 20, `${g.id} must include human testimony`);
    assert.ok(packet.lesson.realHistoryAnchor.length > 3, `${g.id} must include historical anchor`);
    assert.ok(packet.lesson.reflectionQuestion.length > 8, `${g.id} must include reflection prompt`);
    assert.ok(packet.wonderKey.length > 0, `${g.id} must map to a wonder artwork`);
  }
});

test('resolveCrossroadsDilemma triggers at E3 with a non-hammer symbiotic option and respects resolvedEpochs', () => {
  const baselineRun = runBaselineSimulation(5);
  const noGlass = PRESET_EXPERIMENTS.find((p) => p.id === 'no-glass')!;
  const sim = runSimulation({
    genes: BASE_GENES,
    overrides: noGlass.overrides,
    maxEpoch: 5,
    stochastic: true,
    seed: 4821,
  });
  const tree = buildMorphogenesisTree(sim, baselineRun, BASE_GENES, noGlass.overrides, 3, {
    seed: 4821,
    chaosEnabled: true,
  });

  // Never triggers at E1 or E2
  assert.equal(
    resolveCrossroadsDilemma({
      simulation: sim,
      epoch: 2 as EpochNumber,
      overrides: noGlass.overrides,
      resolvedEpochs: [],
      chaosMirror: tree.chaosMirror,
    }),
    null,
  );

  // Triggers at E3 with 3 consequential choices including a genuine non-hammer path
  const dilemma = resolveCrossroadsDilemma({
    simulation: sim,
    epoch: 3,
    overrides: noGlass.overrides,
    resolvedEpochs: [],
    chaosMirror: tree.chaosMirror,
  });
  assert.ok(dilemma !== null, 'Expected E3 crossroads dilemma for no-glass');
  assert.equal(dilemma.options.length, 3);
  assert.ok(
    dilemma.options.some((opt) => opt.approachMode === 'non_hammer'),
    'Crossroads dilemma must include a non-hammer symbiotic path',
  );

  // Once resolved for epoch 3, does not re-trigger for epoch 3
  assert.equal(
    resolveCrossroadsDilemma({
      simulation: sim,
      epoch: 3,
      overrides: noGlass.overrides,
      resolvedEpochs: [3],
      chaosMirror: tree.chaosMirror,
    }),
    null,
  );
});

test('Every Crossroads choice produces an unmistakable 3D architecture shift and honest Before->After metrics', () => {
  const baselineRun = runBaselineSimulation(5);
  const noGlass = PRESET_EXPERIMENTS.find((p) => p.id === 'no-glass')!;
  const beforeRun = runSimulation({
    genes: BASE_GENES,
    overrides: noGlass.overrides,
    maxEpoch: 5,
    stochastic: true,
    seed: 4821,
  });
  const tree = buildMorphogenesisTree(beforeRun, baselineRun, BASE_GENES, noGlass.overrides, 3, {
    seed: 4821,
    chaosEnabled: true,
  });
  const dilemma = resolveCrossroadsDilemma({
    simulation: beforeRun,
    epoch: 3,
    overrides: noGlass.overrides,
    resolvedEpochs: [],
    chaosMirror: tree.chaosMirror,
  });
  assert.ok(dilemma, 'No-glass E3 dilemma must exist');

  const beforeProfile = resolveArchProfile({
    run: beforeRun,
    overrides: noGlass.overrides,
    epoch: 3,
    isEarthZero: false,
  });
  const beforeTopo = resolveTerrainTopology(beforeProfile.id, false);
  const seenArchIds = new Set<string>();

  for (const option of dilemma.options) {
    const afterRun = runSimulation({
      genes: BASE_GENES,
      overrides: noGlass.overrides,
      interventions: [option.intervention],
      maxEpoch: 5,
      stochastic: true,
      seed: 4821,
    });
    const afterProfile = resolveArchProfile({
      run: afterRun,
      overrides: noGlass.overrides,
      epoch: 3,
      isEarthZero: false,
    });
    const afterTopo = resolveTerrainTopology(afterProfile.id, false);
    const afterPhenom = resolvePhenomenonProfile({
      run: afterRun,
      overrides: noGlass.overrides,
      epoch: 3,
      archStyleId: afterProfile.id,
      isEarthZero: false,
    });

    assert.notEqual(
      afterProfile.id,
      beforeProfile.id,
      `Option ${option.id} must visibly change 3D archStyleId`,
    );
    seenArchIds.add(afterProfile.id);

    const aftermath = buildDecisionAftermath({
      epoch: 3,
      option,
      beforeRun,
      afterRun,
      beforeTopologyLabel: beforeTopo.label,
      afterTopologyLabel: afterTopo.label,
      beforeArchLabel: beforeProfile.styleLabel,
      afterArchLabel: afterProfile.styleLabel,
      phenomenonLabel: afterPhenom.activeLabel,
    });

    assert.ok(aftermath.metricDeltas.length >= 2, `Option ${option.id} must show concrete metric deltas`);
    assert.ok(aftermath.unintendedBackfire.length > 10);
    assert.ok(aftermath.citizenReaction.length > 10);

    // Non-hammer symbiotic_accord must honestly reduce deterrence & metabolism while healing eco/ali debts
    if (option.approachMode === 'non_hammer') {
      assert.equal(afterProfile.id, 'eco_mycelium_haven');
      assert.equal(afterTopo.id, 'venice_canal_grid');
      assert.ok(
        afterRun.epochs[2].body.deterrence < beforeRun.epochs[2].body.deterrence,
        'Symbiotic accord must honestly trade away deterrence',
      );
      assert.ok(
        afterRun.epochs[2].debts.eco <= beforeRun.epochs[2].debts.eco,
        'Symbiotic accord must heal ecological debt',
      );
    }

    // Story theatre packet must also reflect the manual decree in headline & domino step
    const afterTree = buildMorphogenesisTree(afterRun, baselineRun, BASE_GENES, noGlass.overrides, 3, {
      seed: 4821,
      chaosEnabled: true,
    });
    const story = buildNarrativeTheatrePacket({
      simulation: afterRun,
      overrides: noGlass.overrides,
      allGenes: BASE_GENES,
      epoch: 3,
      archStyleId: afterProfile.id,
      treeModel: afterTree,
      chaosMirror: afterTree.chaosMirror,
    });
    assert.ok(
      story.headline.includes('去锤化转向') || story.headline.includes('裁决余波'),
      `Story theatre headline must reflect player decree for ${option.id}`,
    );
  }

  assert.equal(seenArchIds.size, 3, 'All 3 crossroads options must lead to 3 distinct 3D architectures');
});

test('Abundance trap Crossroads also includes non-hammer symbiotic path alongside hammer options', () => {
  const baselineRun = runBaselineSimulation(5);
  const supercond = PRESET_EXPERIMENTS.find((p) => p.id === 'supercond-e2')!;
  const beforeRun = runSimulation({
    genes: BASE_GENES,
    overrides: supercond.overrides,
    maxEpoch: 5,
    stochastic: false,
  });
  const tree = buildMorphogenesisTree(beforeRun, baselineRun, BASE_GENES, supercond.overrides, 3, {
    seed: 4821,
    chaosEnabled: false,
  });
  const dilemma = resolveCrossroadsDilemma({
    simulation: beforeRun,
    epoch: 3,
    overrides: supercond.overrides,
    resolvedEpochs: [],
    chaosMirror: tree.chaosMirror,
  });
  assert.ok(dilemma, 'Expected E3 abundance-trap crossroads');
  assert.ok(dilemma.options.some((o) => o.approachMode === 'non_hammer'));
  assert.ok(dilemma.options.some((o) => o.intervention.enzymeId === 'purification_purge'));
  assert.ok(dilemma.options.some((o) => o.intervention.enzymeId === 'predator_usurper'));
});

test('ATLAS_CATALOG_SLOTS covers all 24 arch styles and recordDiscovery tracks peak divergence cleanly', () => {
  assert.equal(ATLAS_CATALOG_SLOTS.length, 24);
  const res1 = recordDiscovery({}, {
    archStyleId: 'bronze_acoustic_labyrinth',
    civilizationName: '青铜听诊寡头',
    archLabel: '无窗青铜声学巨构',
    socialLabel: '密室行会统治',
    wonderKey: 'blackbox_oligarch',
    peakDivergence: 42,
    testimonyQuote: '耳骨贴在三寸青铜壁上',
  });
  assert.equal(res1.isNew, true);
  assert.equal(res1.next.bronze_acoustic_labyrinth.peakDivergence, 42);

  const res2 = recordDiscovery(res1.next, {
    archStyleId: 'bronze_acoustic_labyrinth',
    civilizationName: '青铜听诊寡头',
    archLabel: '无窗青铜声学巨构',
    socialLabel: '密室行会统治',
    wonderKey: 'blackbox_oligarch',
    peakDivergence: 58,
    testimonyQuote: '耳骨贴在三寸青铜壁上',
  });
  assert.equal(res2.isNew, false);
  assert.equal(res2.next.bronze_acoustic_labyrinth.peakDivergence, 58);
});

