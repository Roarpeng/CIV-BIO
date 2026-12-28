import assert from 'node:assert/strict';
import test from 'node:test';
import { runBaselineSimulation } from '../engine/civBioEngine';
import { PRESET_EXPERIMENTS } from '../engine/geneCatalog';
import {
  createInitialTectonicState,
  evolveCulturalTectonics,
  INEVITABILITY_THESES,
  type TectonicProgramId,
} from '../engine/storyLogicEngine';
import { buildCulturalTectonicBlocks } from './culturalTectonicsBuilder';
import { buildVoxelWorldModel, sampleBaseIslandElevation } from './voxelWorldBuilder';

const ALL_PROGRAMS: TectonicProgramId[] = [
  'bio_lum_leaf_lattice',
  'bazaar_credit_stalls',
  'crystal_acoustic_monoliths',
  'pneumatic_brass_conduits',
  'clay_windowless_vaults',
  'oligarchic_segregation_walls',
  'commons_skybridge_agora',
  'mutant_hybrid_chimera',
];

test('all 8 cultural-tectonic programs produce grounded 3D blocks with story-logic labels', () => {
  for (const program of ALL_PROGRAMS) {
    const baseState = createInitialTectonicState(INEVITABILITY_THESES[0]);
    const res = buildCulturalTectonicBlocks({
      state: { ...baseState, activePrograms: [program] },
      epoch: 3,
      sampleElevation: sampleBaseIslandElevation,
    });
    assert.ok(res.blocks.length >= 3, `expected blocks for ${program}`);
    for (const blk of res.blocks) {
      assert.ok(Number.isFinite(blk.x) && Number.isFinite(blk.y) && Number.isFinite(blk.z));
      assert.ok(blk.sy > 0);
      assert.ok(blk.label.includes('社会形态'), `missing social label on ${program}: ${blk.label}`);
    }
  }
});

test('buildVoxelWorldModel visually diverges across bazaar, biolum, and oligarchic tectonic states', () => {
  const run = runBaselineSimulation(4);
  const overrides = PRESET_EXPERIMENTS[0].overrides;

  const bazaarState = createInitialTectonicState(INEVITABILITY_THESES[1]);
  const leafState = evolveCulturalTectonics(bazaarState, {
    prompt: '把全城玻璃砸了改用发光树叶和发酵池',
    epoch: 3,
    nutrientKind: 'paradigm',
    sampledOutcome: 'OUT_MUTATE_D',
  });
  const wallState = evolveCulturalTectonics(bazaarState, {
    prompt: '建高墙垄断收税',
    epoch: 3,
    nutrientKind: 'stress',
    sampledOutcome: 'OUT_BACKLASH_A',
  });

  const baseModel = buildVoxelWorldModel({
    run,
    overrides,
    epoch: 3,
    isEarthZero: false,
    civilizationName: '测试文明',
  });
  const bazaarModel = buildVoxelWorldModel({
    run,
    overrides,
    epoch: 3,
    isEarthZero: false,
    civilizationName: '测试文明',
    tectonicState: bazaarState,
  });
  const leafModel = buildVoxelWorldModel({
    run,
    overrides,
    epoch: 3,
    isEarthZero: false,
    civilizationName: '测试文明',
    tectonicState: leafState,
  });
  const wallModel = buildVoxelWorldModel({
    run,
    overrides,
    epoch: 3,
    isEarthZero: false,
    civilizationName: '测试文明',
    tectonicState: wallState,
  });

  assert.ok(bazaarModel.blocks.length > baseModel.blocks.length);
  assert.ok(leafModel.blocks.length > bazaarModel.blocks.length);
  assert.notEqual(bazaarModel.cultureSummary.socialFeatureLabel, wallModel.cultureSummary.socialFeatureLabel);
  assert.notEqual(leafModel.atmosphere.accentGlowHex, wallModel.atmosphere.accentGlowHex);
  assert.ok(wallModel.blocks.some((b) => b.material === 'obsidian' && b.label.includes('隔离黑曜环墙')));
  assert.ok(leafModel.blocks.some((b) => b.label.includes('发光叶窗菌丝穹顶')));
});
