import test from 'node:test';
import assert from 'node:assert/strict';
import { runBaselineSimulation, runSimulation } from './civBioEngine';
import { BASE_GENES, PRESET_EXPERIMENTS } from './geneCatalog';
import { computeCausalChainVisual } from '../scene/civVisualMetrics';
import { buildScrollBlueprint } from '../scene/scrollChoreographer';
import { buildMorphogenesisTree } from '../scene/morphogenesisTreeModel';
import { applyQwenMirrorEnrichment } from './chaosMirrorEngine';
import type { GeneNode } from './types';

function runPreset(id: string) {
  const preset = PRESET_EXPERIMENTS.find((p) => p.id === id);
  assert.ok(preset, `Preset ${id} must exist`);
  const genes = preset.extraGenes ? [...BASE_GENES, ...preset.extraGenes] : BASE_GENES;
  return runSimulation({ genes, overrides: preset.overrides });
}

test('Baseline human simulation completes 5 epochs with normalized trilemma summing to 100', () => {
  const base = runBaselineSimulation();
  assert.equal(base.epochs.length, 5);
  for (const ep of base.epochs) {
    const sum = Math.round((ep.trilemma.sur + ep.trilemma.exp + ep.trilemma.sym) * 10) / 10;
    assert.ok(Math.abs(sum - 100) <= 0.2, `Epoch ${ep.epoch} trilemma sum=${sum}`);
  }
  // Baseline should unlock silicon by E4 or E5 and polymer by E3-E5
  assert.ok(base.unlockedAtEpoch.fossil !== null, 'Fossil fuel unlocks in baseline');
  assert.ok(base.unlockedAtEpoch.silicon !== null, 'Silicon unlocks in baseline');
});

test('Case 1 (Knock out Glass): triggers compensatory craft hypertrophy in sensing/chemistry/metallurgy and earlier polymer unlock', () => {
  const base = runBaselineSimulation();
  const noGlass = runPreset('no-glass');

  const baseE2 = base.epochs[1];
  const noGlassE2 = noGlass.epochs[1];

  // Missing glass creates optical/vessel pressure and drives compensatory hypertrophy in sensing & metallurgy
  assert.ok(
    noGlassE2.crafts.sensing > baseE2.crafts.sensing,
    `Expected E2 sensing hypertrophy without glass (${noGlassE2.crafts.sensing} > ${baseE2.crafts.sensing})`,
  );
  assert.ok(
    noGlassE2.crafts.chemistry >= baseE2.crafts.chemistry,
    `Expected E2 chemistry hypertrophy without glass (${noGlassE2.crafts.chemistry} >= ${baseE2.crafts.chemistry})`,
  );
  // Early crystal monopoly depresses egalitarian serotonin in E1 compared to baseline
  assert.ok(
    noGlass.epochs[0].hormones.ser < base.epochs[0].hormones.ser,
    `Expected E1 serotonin drop from crystal monopoly (${noGlass.epochs[0].hormones.ser} < ${base.epochs[0].hormones.ser})`,
  );
  // Polymer should unlock at or earlier than baseline
  assert.ok(
    noGlass.unlockedAtEpoch.polymer !== null &&
      (base.unlockedAtEpoch.polymer === null ||
        noGlass.unlockedAtEpoch.polymer <= base.unlockedAtEpoch.polymer),
    `Expected polymer to unlock earlier or equal without glass (noGlass=${noGlass.unlockedAtEpoch.polymer}, base=${base.unlockedAtEpoch.polymer})`,
  );
});

test('Case 2 (Knock out Rubber): drives high order cortisol and low empathy oxytocin toward Cold Hive', () => {
  const base = runBaselineSimulation();
  const noRubber = runPreset('no-rubber');

  const finalBase = base.finalEpoch;
  const finalNoRubber = noRubber.finalEpoch;

  assert.ok(
    finalNoRubber.hormones.cor > finalBase.hormones.cor + 10,
    `Expected high cortisol without rubber (${finalNoRubber.hormones.cor} vs ${finalBase.hormones.cor})`,
  );
  assert.ok(
    finalNoRubber.hormones.oxy < finalBase.hormones.oxy - 8,
    `Expected lower oxytocin without rubber (${finalNoRubber.hormones.oxy} vs ${finalBase.hormones.oxy})`,
  );
  const reachedHiveOrHighOrder = noRubber.epochs.some(
    (e) => e.phenotype.id === 'cold_hive' || (e.hormones.cor >= 74 && e.hormones.oxy <= 40),
  );
  assert.ok(
    reachedHiveOrHighOrder,
    `Expected Cold Hive trajectory without rubber; got final=${finalNoRubber.phenotype.id} (cor=${finalNoRubber.hormones.cor}, oxy=${finalNoRubber.hormones.oxy}, dop=${finalNoRubber.hormones.dop})`,
  );
});

test('Case 3 (Dual Knockout Glass + Rubber): triggers extreme order stress and epigenetic methylation silencing', () => {
  const dual = runPreset('dual-knockout');
  const maxCor = Math.max(...dual.epochs.map((e) => e.hormones.cor));
  assert.ok(maxCor >= 75, `Expected cortisol >= 75 in dual knockout, got ${maxCor}`);
  const hadMethylation = dual.epochs.some((e) =>
    e.epigeneticEvents.some((ev) => ev.type === 'methylation'),
  );
  assert.ok(hadMethylation, 'Expected epigenetic methylation silencing in dual knockout');
});

test('Case 4 (E2 Room-Temp Superconductor): triggers surplus crowding-out and nonlinear predator or purification flip', () => {
  const sc = runPreset('supercond-e2');
  const base = runBaselineSimulation();

  // Superconductor consumes eco debt compared to baseline by E3
  assert.ok(
    sc.epochs[2].debts.eco < base.epochs[2].debts.eco,
    `Expected lower eco debt with superconductor (${sc.epochs[2].debts.eco} < ${base.epochs[2].debts.eco})`,
  );
  // Should either reach fragile greenhouse or trigger predator_usurper / purification_purge
  const nonlinearReversal = sc.epochs.some(
    (e) =>
      e.phenotype.id === 'fragile_greenhouse' ||
      e.enzymeEvents.some(
        (ev) => ev.enzymeId === 'predator_usurper' || ev.enzymeId === 'purification_purge',
      ),
  );
  assert.ok(
    nonlinearReversal,
    `Expected greenhouse or predator/purification reversal with E2 superconductor; enzymes=${JSON.stringify(sc.epochs.map((e) => ({ ep: e.epoch, pheno: e.phenotype.id, h: e.hormones, enz: e.enzymeEvents.map((x) => x.enzymeId) })))}`,
  );
});

test('Case 5 (E1 Low-Threshold Absolute Weapon): triggers extreme violence/adrenaline and Iron-Blood Unifier or collapse', () => {
  const weap = runPreset('weapon-e1');
  const triggeredUnifierOrCollapse = weap.epochs.some(
    (e) =>
      e.enzymeEvents.some((ev) => ev.enzymeId === 'iron_unifier') ||
      e.oxidationEvents.some((ev) => ev.fork === 'toxic_collapse' || ev.fork === 'external_control'),
  );
  assert.ok(
    triggeredUnifierOrCollapse,
    `Expected Iron-Blood Unifier or Oxidation Crisis with E1 absolute weapon; log=${JSON.stringify(weap.epochs.map((e) => ({ ep: e.epoch, h: e.hormones, d: e.debts, enz: e.enzymeEvents.map((x) => x.enzymeId), ox: e.oxidationEvents.map((x) => x.fork) })))}`,
  );
});

test('Case 6 (Custom Perfect God Material): avoids naive utopia and triggers predator or purification reversal', () => {
  const god = runPreset('god-material');
  const triggeredReversal = god.epochs.some((e) =>
    e.enzymeEvents.some(
      (ev) => ev.enzymeId === 'predator_usurper' || ev.enzymeId === 'purification_purge',
    ),
  );
  assert.ok(
    triggeredReversal,
    `Expected Perfect God Material to trigger predator_usurper or purification_purge instead of naive utopia; log=${JSON.stringify(god.epochs.map((e) => ({ ep: e.epoch, gap: e.meanGap, h: e.hormones, b: e.body, enz: e.enzymeEvents.map((x) => x.enzymeId) })))}`,
  );
});

test('Step-by-step God Mode manual enzyme injection applies transformation deterministically', () => {
  const base = runBaselineSimulation();
  const intervened = runSimulation({
    genes: BASE_GENES,
    overrides: PRESET_EXPERIMENTS[0].overrides,
    interventions: [{ epoch: 2, enzymeId: 'iron_unifier' }],
  });

  const e2 = intervened.epochs[1];
  assert.equal(e2.enzymeEvents[0]?.enzymeId, 'iron_unifier');
  assert.equal(e2.enzymeEvents[0]?.manual, true);
  assert.ok(e2.hormones.cor >= 85);
  // Next epoch E3 must enforce iron_curtain_seal epigenetic silencing
  const e3 = intervened.epochs[2];
  assert.ok(
    e3.epigeneticEvents.some((ev) => ev.type === 'iron_curtain_seal'),
    'Expected E3 iron curtain epigenetic silencing after manual E2 Iron-Blood Unifier',
  );
  assert.ok(e3.silencedGeneIds.length > base.epochs[2].silencedGeneIds.length);
});

test('Spec Alignment: Case 4 (Superconductor) transitions E2 Fragile Greenhouse -> E3 Moral Theocracy; Case 5 (Weapon) triggers E1 Iron Unifier -> Iron Fossil', () => {
  const sc = runPreset('supercond-e2');
  assert.equal(sc.epochs[1].phenotype.id, 'fragile_greenhouse', 'E2 superconductor must express fragile_greenhouse');
  assert.ok(
    sc.epochs[2].enzymeEvents.some((e) => e.enzymeId === 'purification_purge' || e.enzymeId === 'predator_usurper'),
    'E3 superconductor must trigger nonlinear enzyme reversal',
  );
  assert.equal(sc.epochs[2].phenotype.id, 'moral_theocracy', 'E3 superconductor should flip into moral_theocracy');

  const weap = runPreset('weapon-e1');
  assert.ok(
    weap.epochs[0].enzymeEvents.some((e) => e.enzymeId === 'iron_unifier'),
    'E1 absolute weapon must trigger iron_unifier',
  );
  assert.equal(weap.finalEpoch.phenotype.id, 'iron_fossil', 'Weapon timeline must lock into iron_fossil after sealing arms');
  assert.ok(
    weap.epochs[1].silencedGeneIds.includes('abs_weapon'),
    'abs_weapon must be epigenetically sealed after iron_unifier',
  );
});

test('Spec Alignment: 4-stage causal visual mapping matches deterministic engine topologies across all cases', () => {
  // Baseline E1 -> egalitarian_web
  const base = runBaselineSimulation();
  const baseCC = computeCausalChainVisual(base.epochs[0], BASE_GENES, PRESET_EXPERIMENTS[0].overrides);
  assert.equal(baseCC.socialTopology, 'egalitarian_web');
  assert.equal(baseCC.hasAnomaly, false);

  // Case 1 No Glass -> oligarch_pyramid & chemistry_optics anomaly
  const noGlassPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-glass')!;
  const noGlass = runPreset('no-glass');
  const noGlassCC = computeCausalChainVisual(noGlass.finalEpoch, BASE_GENES, noGlassPreset.overrides);
  assert.equal(noGlassCC.socialTopology, 'oligarch_pyramid');
  assert.equal(noGlassCC.anomalyTarget, 'chemistry_optics');

  // Case 2 No Rubber: E1 is egalitarian (rubber not unlocked until E2), E5 is rigid_hive_grid
  const noRubberPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-rubber')!;
  const noRubber = runPreset('no-rubber');
  const noRubberE1 = computeCausalChainVisual(noRubber.epochs[0], BASE_GENES, noRubberPreset.overrides);
  const noRubberE5 = computeCausalChainVisual(noRubber.finalEpoch, BASE_GENES, noRubberPreset.overrides);
  assert.equal(noRubberE1.socialTopology, 'egalitarian_web');
  assert.equal(noRubberE5.socialTopology, 'rigid_hive_grid');
  assert.equal(noRubberE5.anomalyTarget, 'rigid_rail');

  // Case 6 God Material: custom gene detected, E1 complacent_drift -> E3 warband_swarm (predator_usurper)
  const godPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'god-material')!;
  const godGenes = [...BASE_GENES, ...(godPreset.extraGenes ?? [])];
  const god = runPreset('god-material');
  const godE1 = computeCausalChainVisual(god.epochs[0], godGenes, godPreset.overrides);
  const godE3 = computeCausalChainVisual(god.epochs[2], godGenes, godPreset.overrides);
  assert.ok(godE1.materialTitle.includes('上帝材料'), `Expected custom gene name in materialTitle, got: ${godE1.materialTitle}`);
  assert.equal(godE1.socialTopology, 'complacent_drift');
  assert.equal(godE3.socialTopology, 'warband_swarm');
});

test('Scroll Choreographer: maps all 7 presets to distinct 5-epoch visual archetypes, anti-entropy domes, fault blades, and material veins', () => {
  const base = runBaselineSimulation();

  // 1. Baseline -> aerobic_sanctuary + breathing_sanctuary
  const basePreset = PRESET_EXPERIMENTS[0];
  const bpBase = buildScrollBlueprint(base, base, BASE_GENES, basePreset.overrides);
  assert.equal(bpBase.stages.length, 5);
  assert.equal(bpBase.stages[4].isFinale, true);
  assert.equal(bpBase.stages[4].archetype, 'aerobic_sanctuary');
  assert.equal(bpBase.finalDomeStyle, 'breathing_sanctuary');
  assert.equal(bpBase.hasAnyMutation, false);

  // 2. Case 1 No Glass -> blackbox_oligarch + skewed_bronze + glass vein knocked out + copper/steel compensated
  const noGlassPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-glass')!;
  const bpNoGlass = buildScrollBlueprint(runPreset('no-glass'), base, BASE_GENES, noGlassPreset.overrides);
  assert.equal(bpNoGlass.stages[4].archetype, 'blackbox_oligarch');
  assert.equal(bpNoGlass.finalDomeStyle, 'skewed_bronze');
  assert.equal(bpNoGlass.veins.find((v) => v.geneId === 'glass')?.isKnockedOut, true);
  assert.equal(bpNoGlass.veins.find((v) => v.geneId === 'copper')?.epochStatuses[1], 'compensated');

  // 3. Case 2 No Rubber -> E1 aerobic, E2-E5 cold_hive_rail + rigid_grid
  const noRubberPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-rubber')!;
  const bpNoRubber = buildScrollBlueprint(runPreset('no-rubber'), base, BASE_GENES, noRubberPreset.overrides);
  assert.equal(bpNoRubber.stages[0].archetype, 'aerobic_sanctuary');
  assert.equal(bpNoRubber.stages[1].archetype, 'cold_hive_rail');
  assert.equal(bpNoRubber.stages[4].archetype, 'cold_hive_rail');
  assert.equal(bpNoRubber.finalDomeStyle, 'rigid_grid');

  // 4. Case 4 Superconductor -> E2 fragile_garden -> E3 purification_purge fault -> E5 purification_spire
  const scPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'supercond-e2')!;
  const bpSc = buildScrollBlueprint(runPreset('supercond-e2'), base, BASE_GENES, scPreset.overrides);
  assert.equal(bpSc.stages[1].archetype, 'fragile_garden');
  assert.equal(bpSc.stages[2].enzymeFlip?.id, 'purification_purge');
  assert.equal(bpSc.stages[4].archetype, 'purification_spire');
  assert.equal(bpSc.finalDomeStyle, 'zealot_halo');
  assert.ok(bpSc.veins.some((v) => v.geneId === 'superconductor' && v.isInjected));

  // 5. Case 5 Weapon E1 -> E1 iron_unifier fault -> iron_fossil_wall + iron_ceiling
  const weapPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'weapon-e1')!;
  const bpWeap = buildScrollBlueprint(runPreset('weapon-e1'), base, BASE_GENES, weapPreset.overrides);
  assert.equal(bpWeap.stages[0].enzymeFlip?.id, 'iron_unifier');
  assert.equal(bpWeap.stages[4].archetype, 'iron_fossil_wall');
  assert.equal(bpWeap.finalDomeStyle, 'iron_ceiling');

  // 6. Case 6 God Material -> E1-E2 fragile_garden -> E3 predator_usurper fault -> predator_citadel
  const godPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'god-material')!;
  const godGenes = [...BASE_GENES, ...(godPreset.extraGenes ?? [])];
  const bpGod = buildScrollBlueprint(runPreset('god-material'), base, godGenes, godPreset.overrides);
  assert.equal(bpGod.stages[0].archetype, 'fragile_garden');
  assert.equal(bpGod.stages[2].enzymeFlip?.id, 'predator_usurper');
  assert.equal(bpGod.stages[4].archetype, 'predator_citadel');
});

test('Morphogenesis Tech Tree: wires broken conduits, gold compensatory bypasses, early polymer time-shift, and Wonder archetypes', () => {
  const base = runBaselineSimulation();

  // Case 1 No Glass: glass knocked out -> broken conduit, copper compensated -> compensatory conduit, polymer early-shifts from E5 to E3!
  const noGlassPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-glass')!;
  const treeNoGlass = buildMorphogenesisTree(runPreset('no-glass'), base, BASE_GENES, noGlassPreset.overrides);
  const glassNode = treeNoGlass.materialNodes.find((m) => m.gene.id === 'glass');
  const polymerNode = treeNoGlass.materialNodes.find((m) => m.gene.id === 'polymer');
  assert.equal(glassNode?.status, 'knocked_out');
  assert.equal(polymerNode?.status, 'early_shift');
  assert.equal(polymerNode?.epoch, 3);
  assert.equal(polymerNode?.baselineEpoch, 5);
  assert.ok(treeNoGlass.conduits.some((c) => c.kind === 'broken' && c.fromId === 'mat:glass'));
  assert.ok(treeNoGlass.conduits.some((c) => c.kind === 'compensatory'));
  assert.equal(treeNoGlass.wonder.archetype, 'blackbox_oligarch');

  // Case 5 Weapon E1: abs_weapon injected at E1 -> iron_unifier cleave + epigenetic silencing lock chain + iron_fossil_wall Wonder
  const weapPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'weapon-e1')!;
  const treeWeap = buildMorphogenesisTree(runPreset('weapon-e1'), base, BASE_GENES, weapPreset.overrides);
  assert.equal(treeWeap.canopyNodes[0].enzymeFlip?.id, 'iron_unifier');
  assert.ok(treeWeap.conduits.some((c) => c.kind === 'silencing_chain'));
  assert.equal(treeWeap.wonder.archetype, 'iron_fossil_wall');
});

test('Stochastic Worldlines & Temporal Unfolding: seeded runs are reproducible, diverge across seeds, and respect revealedEpoch fog', () => {
  const base = runBaselineSimulation();
  const noGlassPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-glass')!;

  // Deterministic default produces no stochastic events
  assert.equal(base.stochasticEnabled, false);
  assert.ok(base.epochs.every((e) => !e.stochasticEvent));

  // Same seed produces 100% identical stochastic run
  const runA1 = runSimulation({
    genes: BASE_GENES,
    overrides: noGlassPreset.overrides,
    stochastic: true,
    seed: 4821,
  });
  const runA2 = runSimulation({
    genes: BASE_GENES,
    overrides: noGlassPreset.overrides,
    stochastic: true,
    seed: 4821,
  });
  assert.equal(runA1.stochasticEnabled, true);
  assert.equal(runA1.seed, 4821);
  assert.deepEqual(
    runA1.epochs.map((e) => e.stochasticEvent?.id ?? null),
    runA2.epochs.map((e) => e.stochasticEvent?.id ?? null),
  );
  assert.ok(
    runA1.epochs.some((e) => e.stochasticEvent !== null),
    'Seeded stochastic run should roll at least one historical event across 5 eras',
  );

  // Different seed under identical materials produces distinct stochastic history
  const runB = runSimulation({
    genes: BASE_GENES,
    overrides: noGlassPreset.overrides,
    stochastic: true,
    seed: 7319,
  });
  const idsA = runA1.epochs.map((e) => e.stochasticEvent?.id ?? 'none').join(',');
  const idsB = runB.epochs.map((e) => e.stochasticEvent?.id ?? 'none').join(',');
  assert.notEqual(idsA, idsB, `Different worldline seeds should yield distinct stochastic timelines (${idsA} vs ${idsB})`);

  // Progressive temporal reveal (revealedEpoch = 2) hides E3-E5 and reflects E2 Wonder state
  const treeE2 = buildMorphogenesisTree(runA1, base, BASE_GENES, noGlassPreset.overrides, 2);
  assert.equal(treeE2.revealedEpoch, 2);
  assert.equal(treeE2.canopyNodes[0].isRevealed, true);
  assert.equal(treeE2.canopyNodes[1].isRevealed, true);
  assert.equal(treeE2.canopyNodes[2].isRevealed, false);
  assert.equal(treeE2.canopyNodes[4].isRevealed, false);
  assert.equal(treeE2.wonder.epoch, 2);
  assert.equal(treeE2.wonder.isFinale, false);

  // Stochastic Emergent Random Structures materialize, persist across subsequent eras, and diverge across seeds
  assert.ok(base.epochs.every((e) => !e.emergentStructure));
  const structsA = runA1.epochs.map((e) => e.emergentStructure?.id ?? 'none').join(',');
  const structsB = runB.epochs.map((e) => e.emergentStructure?.id ?? 'none').join(',');
  assert.ok(
    runA1.epochs.some((e) => e.emergentStructure !== null),
    'Seeded stochastic run should spontaneously birth at least one emergent random structure',
  );
  assert.ok(
    (runA1.finalEpoch.accumulatedStructures?.length ?? 0) >= 1,
    'Emergent random structures should accumulate across epochs',
  );
  assert.notEqual(
    structsA,
    structsB,
    `Different worldline seeds should birth distinct emergent structures (${structsA} vs ${structsB})`,
  );
  const treeA5 = buildMorphogenesisTree(runA1, base, BASE_GENES, noGlassPreset.overrides, 5);
  assert.ok(
    treeA5.structuralNodes.some((s) => s.emergentStructure !== null),
    'Morphogenesis tree structural nodes should surface emergent random structures',
  );
  assert.ok(
    treeA5.wonder.accumulatedStructures.length >= 1,
    'World Wonder should record accumulated emergent structures',
  );
  // Thermodynamic anti-entropy series checks (E2 partial reveal vs E5 complete reveal)
  assert.equal(treeE2.wonder.thermodynamicSeries.length, 5);
  assert.ok(treeE2.wonder.thermodynamicSeries[0].oxidationDebt !== null);
  assert.ok(treeE2.wonder.thermodynamicSeries[1].compensationNet !== null);
  assert.equal(treeE2.wonder.thermodynamicSeries[2].oxidationDebt, null);
  assert.equal(treeE2.wonder.thermodynamicSeries[4].compensationNet, null);
  assert.ok(
    treeA5.wonder.thermodynamicSeries.every(
      (pt) =>
        pt.oxidationDebt !== null &&
        pt.compensationNet !== null &&
        pt.repairPower !== null &&
        pt.netMargin === pt.compensationNet - pt.oxidationDebt,
    ),
    'E5 thermodynamic series should compute exact netMargin and repairPower for all 5 epochs',
  );
});

test('Wound -> Hypertrophic Compensation -> Kintsugi Repair: tracks healing progression, Kintsugi bridges, and bespoke artwork morphing', () => {
  const base = runBaselineSimulation();
  const noGlassPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-glass')!;
  const noGlassRun = runPreset('no-glass');

  // At E2 (before E3 early polymer arrives): still in compensating stage, bronze blackbox artwork, healing < 50%
  const treeNoGlassE2 = buildMorphogenesisTree(noGlassRun, base, BASE_GENES, noGlassPreset.overrides, 2);
  assert.equal(treeNoGlassE2.repairProfile.stage, 'compensating');
  assert.equal(treeNoGlassE2.repairProfile.primaryArc?.missingGeneId, 'glass');
  assert.equal(treeNoGlassE2.repairProfile.primaryArc?.isRepairedAtCurrentEpoch, false);
  assert.equal(treeNoGlassE2.repairProfile.artworkOverride, null);
  assert.equal(treeNoGlassE2.structuralNodes[1].repairState, 'compensating');

  // At E5 (after E3 early polymer sutures the wound): transitions to kintsugi_reborn, emits kintsugi_repair conduit, morphs Wonder artwork!
  const treeNoGlassE5 = buildMorphogenesisTree(noGlassRun, base, BASE_GENES, noGlassPreset.overrides, 5);
  assert.equal(treeNoGlassE5.repairProfile.stage, 'kintsugi_reborn');
  assert.equal(treeNoGlassE5.repairProfile.primaryArc?.isRepairedAtCurrentEpoch, true);
  assert.equal(treeNoGlassE5.repairProfile.primaryArc?.healerGeneId, 'polymer');
  assert.equal(treeNoGlassE5.repairProfile.artworkOverride, 'kintsugi_reborn');
  assert.ok(
    treeNoGlassE5.conduits.some((c) => c.kind === 'kintsugi_repair'),
    'Expected a sweeping kintsugi_repair conduit connecting polymer back to the E1 structural scar',
  );
  assert.equal(treeNoGlassE5.structuralNodes[4].repairState, 'repaired');

  // Custom Steel knockout: triggers ceramic/copper compensation and Bio-Ceramic Spire artwork!
  const noSteelOverrides = { ...PRESET_EXPERIMENTS[0].overrides, steel: { mode: 'knocked_out' as const } };
  const noSteelRun = runSimulation({ genes: BASE_GENES, overrides: noSteelOverrides });
  const treeNoSteelE2 = buildMorphogenesisTree(noSteelRun, base, BASE_GENES, noSteelOverrides, 2);
  assert.equal(treeNoSteelE2.repairProfile.primaryArc?.missingGeneId, 'steel');
  assert.equal(treeNoSteelE2.repairProfile.prosthesisKind, 'ceramic_lattice');
  assert.equal(treeNoSteelE2.repairProfile.artworkOverride, 'bio_ceramic_spire');
  assert.ok(
    treeNoSteelE2.materialNodes.some((m) => m.gene.id === 'ceramic' && m.status === 'compensated'),
    'Knocking out Steel should surface and hypertrophy Ceramic compensation node',
  );
});

test('16+ Historical Foundation Genes & Cultural Evolution Engine: maps distinct material knockouts to cultural fission events, heteromorphic institutions, and bespoke Wonder artworks', () => {
  const baseGenesOnly = BASE_GENES.filter((g) => g.category === 'base');
  assert.ok(baseGenesOnly.length >= 16, `Expected at least 16 base historical genes, got ${baseGenesOnly.length}`);
  for (const id of ['willow', 'compass', 'ceramic', 'gunpowder', 'nitrogen', 'biocompute']) {
    assert.ok(BASE_GENES.some((g) => g.id === id), `Expected historical foundation gene ${id} in BASE_GENES`);
  }

  const base = runBaselineSimulation();

  // 1. No Medicine (Willow + Antibiotics) -> Somatic Ascetic Superhuman Civilization
  const noMedPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-medicine')!;
  const noMedRun = runPreset('no-medicine');
  const treeNoMed = buildMorphogenesisTree(noMedRun, base, BASE_GENES, noMedPreset.overrides, 5);
  assert.equal(treeNoMed.culturalEvolution.ethosId, 'somatic_ascetic');
  assert.equal(treeNoMed.wonder.displayCivilizationName, '灵肉内观超人文明');
  assert.equal(treeNoMed.wonder.wonderArtworkKey, 'somatic_ascetic');
  assert.equal(treeNoMed.wonder.culturalOverlay, 'qi_meridian_rings');
  assert.equal(treeNoMed.canopyNodes[0].culturalEvent.heteromorphOrg, '武道炼体院');
  assert.equal(treeNoMed.canopyNodes[2].culturalEvent.heteromorphOrg, '神经冥想修会');
  assert.ok(
    treeNoMed.materialNodes.some((m) => m.gene.id === 'willow' && m.status === 'knocked_out'),
    'Knocked-out willow gene must dynamically surface on the main SVG tech tree',
  );

  // 2. No Compass -> Celestial Inland Observatory Civilization
  const noCompPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-compass')!;
  const treeNoComp = buildMorphogenesisTree(runPreset('no-compass'), base, BASE_GENES, noCompPreset.overrides, 5);
  assert.equal(treeNoComp.culturalEvolution.ethosId, 'celestial_inland');
  assert.equal(treeNoComp.wonder.displayCivilizationName, '星象内陆观天城邦');
  assert.equal(treeNoComp.wonder.wonderArtworkKey, 'celestial_inland');
  assert.equal(treeNoComp.wonder.culturalOverlay, 'armillary_star_rings');
  assert.ok(treeNoComp.materialNodes.some((m) => m.gene.id === 'compass' && m.status === 'knocked_out'));

  // 3. No Gunpowder -> Clockwork Chivalry Heavy-Armor Federation
  const noGunPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-gunpowder')!;
  const treeNoGun = buildMorphogenesisTree(runPreset('no-gunpowder'), base, BASE_GENES, noGunPreset.overrides, 5);
  assert.equal(treeNoGun.culturalEvolution.ethosId, 'clockwork_chivalry');
  assert.equal(treeNoGun.wonder.displayCivilizationName, '发条钟表重甲联邦');
  assert.equal(treeNoGun.wonder.wonderArtworkKey, 'clockwork_chivalry');
  assert.equal(treeNoGun.wonder.culturalOverlay, 'clockwork_gears');
  assert.ok(treeNoGun.materialNodes.some((m) => m.gene.id === 'gunpowder' && m.status === 'knocked_out'));

  // 4. Custom Ceramic Knockout -> Living Lacquer Alchemy Civilization
  const noCeramicOverrides = { ...PRESET_EXPERIMENTS[0].overrides, ceramic: { mode: 'knocked_out' as const } };
  const treeNoCeramic = buildMorphogenesisTree(
    runSimulation({ genes: BASE_GENES, overrides: noCeramicOverrides }),
    base,
    BASE_GENES,
    noCeramicOverrides,
    5,
  );
  assert.equal(treeNoCeramic.culturalEvolution.ethosId, 'lacquer_alchemy');
  assert.equal(treeNoCeramic.wonder.displayCivilizationName, '生漆活体器物文明');
  assert.equal(treeNoCeramic.wonder.wonderArtworkKey, 'lacquer_alchemy');
  assert.equal(treeNoCeramic.wonder.culturalOverlay, 'lacquer_waves');

  // 5. Custom Copper Knockout -> Photonic Crystal Optical-Mind Sanctuary
  const noCopperOverrides = { ...PRESET_EXPERIMENTS[0].overrides, copper: { mode: 'knocked_out' as const } };
  const treeNoCopper = buildMorphogenesisTree(
    runSimulation({ genes: BASE_GENES, overrides: noCopperOverrides }),
    base,
    BASE_GENES,
    noCopperOverrides,
    5,
  );
  assert.equal(treeNoCopper.culturalEvolution.ethosId, 'photonic_mind');
  assert.equal(treeNoCopper.wonder.displayCivilizationName, '光子无铜光脑圣域');
  assert.equal(treeNoCopper.wonder.wonderArtworkKey, 'photonic_crystal');
  assert.equal(treeNoCopper.wonder.culturalOverlay, 'prism_beams');
});

test('Chaos Dynamical System (Coupled Map + SOC Sandpile): produces punctuated equilibrium (laminar 0-event plateaus AND 2+ event cascades), seed determinism, and butterfly-effect divergence', () => {
  const base = runBaselineSimulation();
  const baseOverrides = PRESET_EXPERIMENTS[0].overrides;
  const noMedOverrides = PRESET_EXPERIMENTS.find((p) => p.id === 'no-medicine')!.overrides;

  // 1. Same seed is 100% deterministic
  const t1 = buildMorphogenesisTree(base, base, BASE_GENES, baseOverrides, 5, { seed: 4821, chaosEnabled: true });
  const t2 = buildMorphogenesisTree(base, base, BASE_GENES, baseOverrides, 5, { seed: 4821, chaosEnabled: true });
  assert.deepEqual(
    t1.chaosMirror.epochs.map((e) => [e.regime, e.chaosIndex, e.events.map((ev) => ev.name)]),
    t2.chaosMirror.epochs.map((e) => [e.regime, e.chaosIndex, e.events.map((ev) => ev.name)]),
  );

  // 2. Across a sweep of 25 seeds, punctuated equilibrium produces BOTH laminar_stasis (0 events) AND chaotic_cascade (2-3 events)
  let laminarEpochs = 0;
  let cascadeEpochs = 0;
  const seenOperators = new Set<string>();
  for (let s = 1100; s < 1125; s++) {
    const tr = buildMorphogenesisTree(base, base, BASE_GENES, noMedOverrides, 5, { seed: s, chaosEnabled: true });
    for (const ep of tr.chaosMirror.epochs) {
      if (ep.regime === 'laminar_stasis') {
        assert.equal(ep.events.length, 0, 'laminar_stasis epoch must have 0 structural mutations');
        laminarEpochs++;
      }
      if (ep.regime === 'chaotic_cascade') {
        assert.ok(ep.events.length >= 2, 'chaotic_cascade epoch must erupt with 2+ structural mutations');
        cascadeEpochs++;
      }
      for (const ev of ep.events) {
        seenOperators.add(ev.operator);
        // Verify all 5 core pure physical trait axes are populated
        assert.ok(ev.traits.topology.label.length > 0);
        assert.ok(ev.traits.metabolism.label.length > 0);
        assert.ok(ev.traits.medium.label.length > 0);
        assert.ok(ev.traits.membrane.label.length > 0);
        assert.ok(ev.traits.rhythm.label.length > 0);
      }
    }
  }
  assert.ok(laminarEpochs >= 5, `Expected calm laminar stasis epochs across seed sweep, got ${laminarEpochs}`);
  assert.ok(cascadeEpochs >= 5, `Expected chaotic cascade bursts across seed sweep, got ${cascadeEpochs}`);
  assert.ok(seenOperators.has('collision_fusion'), 'Expected collision_fusion operator to trigger across deep-time cascades');
  assert.ok(seenOperators.has('fission') || seenOperators.has('hypertrophic_takeover'), 'Expected multi-operator diversity');

  // 3. Butterfly Effect: knocking out willow under the exact same seed shifts the chaotic orbit
  const noMedRun = runPreset('no-medicine');
  const tBase = buildMorphogenesisTree(base, base, BASE_GENES, baseOverrides, 5, { seed: 4821, chaosEnabled: true });
  const tMed = buildMorphogenesisTree(noMedRun, base, BASE_GENES, noMedOverrides, 5, { seed: 4821, chaosEnabled: true });
  assert.notDeepEqual(
    tBase.chaosMirror.epochs.map((e) => e.chaosIndex),
    tMed.chaosMirror.epochs.map((e) => e.chaosIndex),
    'Knocking out willow must perturb the coupled chaos orbit',
  );
});

test('Four Equal Anti-Entropy Tracks, Earth 0 Divergence, Mirror Epitaphs, and Bounded Qwen Enrichment Merger', () => {
  const base = runBaselineSimulation();
  const baseOverrides = PRESET_EXPERIMENTS[0].overrides;

  // Deterministic baseline has 0% Earth Divergence and routes to aerobic_circulation
  const tDetBase = buildMorphogenesisTree(base, base, BASE_GENES, baseOverrides, 5, { seed: 4821, chaosEnabled: false });
  assert.equal(tDetBase.chaosMirror.metrics.earthDivergence, 0);
  assert.equal(tDetBase.chaosMirror.antiEntropyTrack.id, 'aerobic_circulation');

  // No Medicine -> low_entropy_ascetic with fair high negentropy score (no industrial bias!) and high Earth Divergence
  const noMedPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-medicine')!;
  const tNoMed = buildMorphogenesisTree(runPreset('no-medicine'), base, BASE_GENES, noMedPreset.overrides, 5, { seed: 4821, chaosEnabled: true });
  assert.equal(tNoMed.chaosMirror.antiEntropyTrack.id, 'low_entropy_ascetic');
  assert.ok(
    tNoMed.chaosMirror.metrics.negentropyScore >= 70,
    `Expected fair low-entropy negentropy score >= 70 for no-medicine, got ${tNoMed.chaosMirror.metrics.negentropyScore}`,
  );
  assert.ok(
    tNoMed.chaosMirror.metrics.earthDivergence >= 35,
    `Expected high Earth 0 divergence for no-medicine, got ${tNoMed.chaosMirror.metrics.earthDivergence}`,
  );
  assert.ok(tNoMed.chaosMirror.mirrorEpitaph.earthLine.includes('0号地球'));
  assert.ok(tNoMed.chaosMirror.mirrorEpitaph.mirrorLine.includes('本镜像'));

  // No Gunpowder -> crystalline_freeze; No Copper -> substrate_shift
  const noGunPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'no-gunpowder')!;
  const tNoGun = buildMorphogenesisTree(runPreset('no-gunpowder'), base, BASE_GENES, noGunPreset.overrides, 5, { seed: 4821, chaosEnabled: false });
  assert.equal(tNoGun.chaosMirror.antiEntropyTrack.id, 'crystalline_freeze');

  const noCopperOverrides = { ...baseOverrides, copper: { mode: 'knocked_out' as const } };
  const tNoCopper = buildMorphogenesisTree(
    runSimulation({ genes: BASE_GENES, overrides: noCopperOverrides }),
    base,
    BASE_GENES,
    noCopperOverrides,
    5,
    { seed: 4821, chaosEnabled: false },
  );
  assert.equal(tNoCopper.chaosMirror.antiEntropyTrack.id, 'substrate_shift');

  // Bounded Qwen LLM Enrichment Merger clamps out-of-range deltas safely
  const firstEvent = tNoMed.chaosMirror.activeEventsUpToEpoch[0];
  const enriched = applyQwenMirrorEnrichment(tNoMed.chaosMirror, {
    civilizationEpithet: '极简经脉共振圣城',
    earthMirrorEpitaph: {
      earthLine: '0号地球：外包疼痛给水杨酸合成塔。',
      mirrorLine: '本镜像：将痛觉神经重构为群体低熵节律器。',
      shortComparison: '地球药片 ↔ 镜像经脉',
    },
    structureEnrichments: firstEvent
      ? [
          {
            eventId: firstEvent.id,
            name: '经脉共鸣穹',
            mechanism: '以群体呼吸谐振降低全城代谢热噪声。',
            effectDsl: { negentropyDelta: 999, complexityDelta: 999, plasticityDelta: -999, affinityNote: '低熵共振' },
          },
        ]
      : [],
  });
  assert.equal(enriched.civilizationTitleOverride, '极简经脉共振圣城');
  assert.equal(enriched.mirrorEpitaph.source, 'qwen_live');
  if (firstEvent) {
    const updatedEv = enriched.activeEventsUpToEpoch.find((e) => e.id === firstEvent.id)!;
    assert.equal(updatedEv.name, '经脉共鸣穹');
    assert.equal(updatedEv.effectDsl.negentropyDelta, 15, 'negentropyDelta must clamp to +15 max');
    assert.equal(updatedEv.effectDsl.plasticityDelta, -15, 'plasticityDelta must clamp to -15 min');
  }
});

test('First-Principles Invariants: zero gene-ID rules in engine, unified 35-75 health window, soft saturation, and 1-decimal rounding', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const engineSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/engine/civBioEngine.ts'),
    'utf8',
  );
  // Zero hardcoded gene-ID checks allowed in the simulation engine
  const forbiddenIdPattern =
    /\.id\s*===\s*['"](glass|rubber|superconductor|abs_weapon|gunpowder|polymer|silicon|antibiotics|coldchain|willow|compass|fossil|nitrogen)['"]/;
  assert.equal(
    forbiddenIdPattern.test(engineSrc),
    false,
    'civBioEngine.ts must not contain any hardcoded gene-ID special-case rules',
  );

  // Baseline E1-E5 must have 0 pathologies and stay strictly inside [35, 75] while diagnosed aerobic_symbiosis
  const base = runBaselineSimulation();
  for (const ep of base.epochs) {
    assert.equal(ep.phenotype.id, 'aerobic_symbiosis', `Baseline E${ep.epoch} must be aerobic_symbiosis`);
    assert.equal(ep.pathologies.length, 0, `Baseline E${ep.epoch} must have 0 pathologies, got ${JSON.stringify(ep.pathologies)}`);
    for (const [k, v] of Object.entries(ep.hormones)) {
      assert.ok(v >= 35 && v <= 75, `Baseline E${ep.epoch} hormone ${k}=${v} must stay in [35, 75]`);
    }
  }

  // Across ALL presets: diagnostic consistency + no flat 0/100 hormone clamping + clean 1-decimal precision
  for (const p of PRESET_EXPERIMENTS) {
    const genes = p.extraGenes ? [...BASE_GENES, ...p.extraGenes] : BASE_GENES;
    const r = runSimulation({ genes, overrides: p.overrides });
    for (const ep of r.epochs) {
      if (ep.pathologies.length > 0) {
        assert.notEqual(
          ep.phenotype.id,
          'aerobic_symbiosis',
          `Preset ${p.id} E${ep.epoch} has ${ep.pathologies.length} pathologies so cannot be aerobic_symbiosis`,
        );
      }
      for (const [hk, hv] of Object.entries(ep.hormones)) {
        assert.ok(hv > 0 && hv < 100, `Preset ${p.id} E${ep.epoch} hormone ${hk}=${hv} must stay softly bounded inside (0, 100)`);
        assert.equal(Number(hv.toFixed(1)), hv, `Hormone ${hk}=${hv} must be cleanly rounded to 1 decimal`);
      }
      for (const [dk, dv] of Object.entries(ep.debts)) {
        assert.ok(dv >= 0 && dv < 100, `Preset ${p.id} E${ep.epoch} debt ${dk}=${dv} must stay softly bounded`);
        assert.equal(Number(dv.toFixed(1)), dv, `Debt ${dk}=${dv} must be cleanly rounded to 1 decimal`);
      }
    }
  }
});

test('Cases 7-10 (No Medicine, No Compass, No Gunpowder, Low Consumption) genuinely diverge at the engine physics layer', () => {
  const base = runBaselineSimulation();
  const noMed = runPreset('no-medicine');
  const noComp = runPreset('no-compass');
  const noGun = runPreset('no-gunpowder');
  const lowCons = runPreset('low-consumption');

  // Case 7: No Medicine -> lower bioenergy craft, lower metabolism, higher eco/ali debts, lower early oxytocin
  assert.ok(
    noMed.finalEpoch.crafts.bioenergy < base.finalEpoch.crafts.bioenergy - 4,
    `Expected lower bioenergy without medicine (${noMed.finalEpoch.crafts.bioenergy} vs ${base.finalEpoch.crafts.bioenergy})`,
  );
  assert.ok(
    noMed.epochs[0].hormones.oxy < base.epochs[0].hormones.oxy,
    `Expected lower E1 oxytocin without willow (${noMed.epochs[0].hormones.oxy} vs ${base.epochs[0].hormones.oxy})`,
  );
  assert.ok(
    noMed.finalEpoch.debts.eco > base.finalEpoch.debts.eco,
    `Expected higher E5 eco debt without clean bio-medicine buffer (${noMed.finalEpoch.debts.eco} vs ${base.finalEpoch.debts.eco})`,
  );

  // Case 8: No Compass -> measurably lower E1 reach and higher E1 cortisol / lower E5 adrenaline
  assert.ok(
    noComp.epochs[0].body.reach < base.epochs[0].body.reach - 4,
    `Expected lower E1 spatial reach without compass (${noComp.epochs[0].body.reach} vs ${base.epochs[0].body.reach})`,
  );
  assert.ok(
    noComp.epochs[0].hormones.cor > base.epochs[0].hormones.cor + 3,
    `Expected higher E1 inland cortisol without compass (${noComp.epochs[0].hormones.cor} vs ${base.epochs[0].hormones.cor})`,
  );

  // Case 9: No Gunpowder -> markedly lower adrenaline, violence debt, and deterrence, higher melatonin
  assert.ok(
    noGun.finalEpoch.hormones.adr < base.finalEpoch.hormones.adr - 7,
    `Expected lower E5 adrenaline without gunpowder (${noGun.finalEpoch.hormones.adr} vs ${base.finalEpoch.hormones.adr})`,
  );
  assert.ok(
    noGun.finalEpoch.debts.vio < base.finalEpoch.debts.vio - 12,
    `Expected much lower E5 violence debt without gunpowder (${noGun.finalEpoch.debts.vio} vs ${base.finalEpoch.debts.vio})`,
  );
  assert.ok(
    noGun.finalEpoch.hormones.mel > base.finalEpoch.hormones.mel + 3,
    `Expected higher E5 melatonin without gunpowder (${noGun.finalEpoch.hormones.mel} vs ${base.finalEpoch.hormones.mel})`,
  );

  // Case 10: Low Consumption (No Fossil + No Nitrogen) -> dramatically lower eco debt and mid-era metabolism
  assert.ok(
    lowCons.finalEpoch.debts.eco < base.finalEpoch.debts.eco - 15,
    `Expected far lower E5 eco debt in low-consumption (${lowCons.finalEpoch.debts.eco} vs ${base.finalEpoch.debts.eco})`,
  );
  assert.ok(
    lowCons.epochs[2].body.metabolism < base.epochs[2].body.metabolism - 5,
    `Expected lower E3 metabolism in low-consumption (${lowCons.epochs[2].body.metabolism} vs ${base.epochs[2].body.metabolism})`,
  );
});

test('Unseen Custom Materials Emergence: brand-new materials with arbitrary IDs automatically emerge Cold Hive, Elastomer Rescue, Greenhouse Reversal, Iron Unifier, and Great Oxidation Toxic Collapse', () => {
  const baseOverrides = PRESET_EXPERIMENTS[0].overrides;
  const base = runBaselineSimulation();

  // 1) Unseen rigid inelastic sealant outbids rubber -> drives high cortisol & low oxytocin even with rubber active
  const adamantClamp: GeneNode = {
    id: 'x_adamant_clamp',
    code: 'X1',
    name: '金刚硬铆',
    shortName: '硬铆',
    category: 'custom' as const,
    origin_epoch: 1 as const,
    craft_req: {},
    accessibility: 0.98,
    supply: { optics: 0, vessel: 40, seal: 100, energy: 20, transmission: 95, info: 0, mobility: 98, deterrence: 45 },
    hard_ceilings: ['NO_ELASTIC'],
    craft_feedback: { metallurgy: 0.85, sensing: 0.65 },
    social_props: { concentration: 0.45, rigidity: 0.96, surplus: 0.1, verifiability: 0.2, offense_ratio: 0.15 },
    debt_emission: { eco: 0.25, ali: 0.62, cog: 0.05, vio: 0.15 },
    description: 'Unseen rigid sealant',
    pixelIcon: 'steel',
  };
  const rigidRun = runSimulation({ genes: [...BASE_GENES, adamantClamp], overrides: baseOverrides });
  assert.ok(
    rigidRun.finalEpoch.hormones.cor >= 74 && rigidRun.finalEpoch.hormones.cor > base.finalEpoch.hormones.cor + 20,
    `Unseen rigid sealant must naturally raise cortisol (${rigidRun.finalEpoch.hormones.cor} vs ${base.finalEpoch.hormones.cor})`,
  );
  assert.ok(
    rigidRun.epochs[1].hormones.oxy <= 35,
    `Unseen rigid sealant must naturally depress E2 oxytocin <= 35, got ${rigidRun.epochs[1].hormones.oxy}`,
  );

  // 2) Unseen flexible bio-gel rescues a no-rubber world from Cold Hive!
  const bioGel: GeneNode = {
    id: 'x_bio_gel',
    code: 'X2',
    name: '柔性菌胶',
    shortName: '菌胶',
    category: 'custom' as const,
    origin_epoch: 2 as const,
    craft_req: {},
    accessibility: 0.92,
    supply: { optics: 0, vessel: 35, seal: 96, energy: 20, transmission: 70, info: 10, mobility: 88, deterrence: 15 },
    hard_ceilings: ['LOW_TEMP'],
    craft_feedback: { chemistry: 0.4, bioenergy: 0.4 },
    social_props: { concentration: -0.45, rigidity: -0.85, surplus: 0.5, verifiability: 0.15, offense_ratio: -0.2 },
    debt_emission: { eco: 0.2, ali: 0.04, cog: 0.04, vio: 0.03 },
    description: 'Unseen custom elastomer',
    pixelIcon: 'rubber',
  };
  const noRubberOverrides = PRESET_EXPERIMENTS.find((p) => p.id === 'no-rubber')!.overrides;
  const rescuedRun = runSimulation({ genes: [...BASE_GENES, bioGel], overrides: noRubberOverrides });
  assert.equal(
    rescuedRun.epochs.some((e) => e.phenotype.id === 'cold_hive'),
    false,
    'Unseen custom flexible elastomer must naturally rescue a no-rubber civilization from cold_hive',
  );

  // 3) Unseen ultra-surplus peaceful crystal -> fragile_greenhouse + nonlinear enzyme reversal
  const astralMana: GeneNode = {
    id: 'x_astral_mana',
    code: 'X3',
    name: '星辉灵晶',
    shortName: '灵晶',
    category: 'custom' as const,
    origin_epoch: 2 as const,
    craft_req: {},
    accessibility: 0.95,
    supply: { optics: 85, vessel: 85, seal: 90, energy: 100, transmission: 100, info: 95, mobility: 95, deterrence: 15 },
    hard_ceilings: [],
    craft_feedback: { electromagnetics: 0.4, bioenergy: 0.4 },
    social_props: { concentration: -0.85, rigidity: -0.88, surplus: 0.98, verifiability: 0.35, offense_ratio: -0.78 },
    debt_emission: { eco: 0.02, ali: 0.05, cog: 0.25, vio: 0.02 },
    debt_consumer: { eco: 0.7 },
    description: 'Unseen surplus crystal',
    pixelIcon: 'star',
  };
  const manaRun = runSimulation({ genes: [...BASE_GENES, astralMana], overrides: baseOverrides });
  assert.equal(manaRun.epochs[1].phenotype.id, 'fragile_greenhouse', 'Unseen surplus crystal must induce E2 fragile_greenhouse');
  assert.ok(
    manaRun.epochs.some((e) =>
      e.enzymeEvents.some((ev) => ev.enzymeId === 'purification_purge' || ev.enzymeId === 'predator_usurper'),
    ),
    'Unseen surplus crystal must naturally trigger purification_purge or predator_usurper reversal',
  );

  // 4) Unseen pocket antimatter orb -> E1 iron_unifier + epigenetic seal of x_doomsday_orb + iron_fossil
  const doomsdayOrb: GeneNode = {
    id: 'x_doomsday_orb',
    code: 'X4',
    name: '袖珍湮灭球',
    shortName: '湮灭球',
    category: 'custom' as const,
    origin_epoch: 1 as const,
    craft_req: {},
    accessibility: 0.85,
    supply: { optics: 0, vessel: 0, seal: 0, energy: 40, transmission: 10, info: 0, mobility: 10, deterrence: 100 },
    hard_ceilings: ['EXTINCTION_RISK'],
    craft_feedback: { chemistry: 0.3 },
    social_props: { concentration: 0.65, rigidity: 0.5, surplus: -0.5, verifiability: -0.3, offense_ratio: 0.98 },
    debt_emission: { eco: 0.55, ali: 0.4, cog: 0.2, vio: 0.96 },
    description: 'Unseen superweapon',
    pixelIcon: 'weapon',
  };
  const orbRun = runSimulation({ genes: [...BASE_GENES, doomsdayOrb], overrides: baseOverrides });
  assert.ok(
    orbRun.epochs[0].enzymeEvents.some((ev) => ev.enzymeId === 'iron_unifier'),
    'Unseen superweapon must naturally trigger E1 iron_unifier',
  );
  assert.ok(
    orbRun.epochs[1].silencedGeneIds.includes('x_doomsday_orb'),
    'Unseen superweapon must be epigenetically sealed in E2 purely by its high offense_ratio',
  );
  assert.equal(orbRun.finalEpoch.phenotype.id, 'iron_fossil');

  // 5) Unseen toxic high-emission low-verifiability fuel -> triggers Great Oxidation Fork C (toxic_collapse)!
  const smogReactor: GeneNode = {
    id: 'x_smog_reactor',
    code: 'X5',
    name: '黑烟毒炉',
    shortName: '毒炉',
    category: 'custom' as const,
    origin_epoch: 1 as const,
    craft_req: {},
    accessibility: 0.98,
    supply: { optics: 20, vessel: 95, seal: 40, energy: 100, transmission: 90, info: 20, mobility: 98, deterrence: 30 },
    hard_ceilings: ['POLLUTING', 'OPAQUE'],
    craft_feedback: { chemistry: 0.2 },
    social_props: { concentration: 0.2, rigidity: 0.08, surplus: 0.25, verifiability: -0.55, offense_ratio: 0.1 },
    debt_emission: { eco: 1.0, ali: 0.35, cog: 0.1, vio: 0.08 },
    description: 'Unseen toxic smog fuel',
    pixelIcon: 'fossil',
  };
  const smogRun = runSimulation({ genes: [...BASE_GENES, smogReactor], overrides: baseOverrides });
  const collapseEpoch = smogRun.epochs.find((e) =>
    e.oxidationEvents.some((ev) => ev.fork === 'toxic_collapse'),
  );
  assert.ok(
    collapseEpoch,
    `Unseen high-emission toxic fuel must reach Great Oxidation Fork C (toxic_collapse); debts=${JSON.stringify(smogRun.epochs.map((e) => e.debts.eco))}`,
  );
  const prevEp = smogRun.epochs[collapseEpoch.epoch - 2];
  assert.ok(
    collapseEpoch.body.deterrence < prevEp.body.deterrence * 0.85,
    'toxic_collapse must visibly degrade body hardware',
  );
});










