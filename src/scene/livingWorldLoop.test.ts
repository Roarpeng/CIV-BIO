import assert from 'node:assert/strict';
import test from 'node:test';
import { runSimulation } from '../engine/civBioEngine';
import { BASE_GENES, PRESET_EXPERIMENTS } from '../engine/geneCatalog';
import { buildMorphogenesisTree } from './morphogenesisTreeModel';
import { buildVoxelWorldModel } from './voxelWorldBuilder';
import {
  applyGodHandInteraction,
  buildLiveOmenForWorld,
  createInitialLivingPulse,
  getNextTimeOfDayMode,
  resolveLiveOmenChoice,
  sampleCityWorldAnchors,
} from './livingWorldLoop';

function makeWorld(presetId: string, epoch: 1 | 2 | 3 | 4 | 5 = 3) {
  const preset = PRESET_EXPERIMENTS.find((p) => p.id === presetId) ?? PRESET_EXPERIMENTS[0];
  const run = runSimulation({
    genes: BASE_GENES,
    overrides: preset.overrides,
    interventions: [],
    maxEpoch: 5,
    stochastic: false,
    seed: 4821,
  });
  const baseRun = runSimulation({
    genes: BASE_GENES,
    overrides: {},
    interventions: [],
    maxEpoch: 5,
    stochastic: false,
    seed: 4821,
  });
  const tree = buildMorphogenesisTree(run, baseRun, BASE_GENES, preset.overrides, epoch, {
    seed: 4821,
    chaosEnabled: false,
  });
  const world = buildVoxelWorldModel({
    run,
    treeModel: tree,
    overrides: preset.overrides,
    epoch,
    isEarthZero: false,
    civilizationName: tree.culturalEvolution.displayCivilizationName,
  });
  return { world, run, overrides: preset.overrides };
}

test('God-Hand meteor strike raises tension, drops harmony, spawns alarm whispers, and logs hammer telemetry', () => {
  const { world } = makeWorld('no-glass', 3);
  const pulse = createInitialLivingPulse();
  const res = applyGodHandInteraction({
    tool: 'meteor',
    pulse,
    world,
    hitPoint: { x: 2, y: 2.2, z: -1 },
    seq: 1,
    nowMs: 1000,
  });

  assert.ok(res.nextPulse.tension > pulse.tension);
  assert.ok(res.nextPulse.harmony < pulse.harmony);
  assert.equal(res.nextPulse.strikesCount, 1);
  assert.equal(res.telemetryDelta.hammerDelta, 1);
  assert.equal(res.telemetryDelta.meteorDelta, 1);
  assert.equal(res.whispers.length, 2);
  assert.equal(res.whispers[0].tone, 'alarm');
});

test('God-Hand blessing raises harmony & streak while whisper sonar captures 4 spread-out 3D citizen thoughts', () => {
  const { world } = makeWorld('superconductor', 3);
  const p0 = createInitialLivingPulse();
  const bless = applyGodHandInteraction({
    tool: 'bless',
    pulse: p0,
    world,
    hitPoint: { x: -3, y: 2.0, z: 4 },
    seq: 2,
    nowMs: 2000,
  });
  assert.ok(bless.nextPulse.harmony > p0.harmony);
  assert.equal(bless.nextPulse.resonanceStreak, 1);
  assert.equal(bless.telemetryDelta.blessingDelta, 1);

  const sonar = applyGodHandInteraction({
    tool: 'whisper',
    pulse: bless.nextPulse,
    world,
    hitPoint: { x: 0, y: 2.0, z: 0 },
    seq: 3,
    nowMs: 3000,
  });
  assert.equal(sonar.whispers.length, 4);
  assert.equal(sonar.telemetryDelta.whisperDelta, 4);
  assert.equal(sonar.nextPulse.whispersHeard, 4);
});

test('Live Omen adapts to material DNA and resolves cleanly for hammer vs symbiotic choices', () => {
  const { world, run, overrides } = makeWorld('no-glass', 3);
  const omen = buildLiveOmenForWorld({ world, run, overrides, epoch: 3, seed: 42 });
  assert.equal(omen.title, '暗室听音临界');
  assert.equal(omen.choices.length, 2);

  const p0 = createInitialLivingPulse();
  const sym = resolveLiveOmenChoice(p0, omen, omen.choices[1], 5000);
  assert.equal(sym.isHammer, false);
  assert.ok(sym.nextPulse.harmony > p0.harmony);
  assert.equal(sym.nextPulse.omensResolved, 1);
  assert.ok(sym.whisper.text.length > 4);

  const anchors = sampleCityWorldAnchors(world, 4, 17);
  assert.equal(anchors.length, 4);
  assert.equal(getNextTimeOfDayMode('dusk'), 'dawn');
  assert.equal(getNextTimeOfDayMode('cycle'), 'dusk');
});
