import test from 'node:test';
import assert from 'node:assert/strict';
import { runBaselineSimulation, runSimulation } from '../engine/civBioEngine';
import { BASE_GENES, PRESET_EXPERIMENTS } from '../engine/geneCatalog';
import { createInitialTelemetry } from '../scene/speculumMirrorModel';
import { INITIAL_FUN_PROGRESS } from './chaosFunEngine';
import {
  computePsychRadar,
  resolveVerdictEnding,
  VERDICT_ENDINGS,
} from './verdictEndings';

test('VERDICT_ENDINGS contains 12 unique endings with rarities and reality exposes', () => {
  assert.equal(VERDICT_ENDINGS.length, 12);
  const ids = new Set(VERDICT_ENDINGS.map((e) => e.id));
  assert.equal(ids.size, 12);
  for (const e of VERDICT_ENDINGS) {
    assert.ok(e.title.length > 0 && e.realityExpose.length > 15);
    assert.ok(['EX', 'UR', 'SSR', 'R'].includes(e.rarity));
  }
});

test('computePsychRadar and resolveVerdictEnding map real telemetry accurately', () => {
  const base = PRESET_EXPERIMENTS[0].overrides;
  const baseRun = runBaselineSimulation(5);

  const cyanoEnding = resolveVerdictEnding({
    telemetry: createInitialTelemetry(true),
    funProgress: INITIAL_FUN_PROGRESS,
    overrides: base,
    simulation: baseRun,
    cyanobacteriaActive: true,
    radar: computePsychRadar({
      telemetry: createInitialTelemetry(true),
      funProgress: INITIAL_FUN_PROGRESS,
      overrides: base,
    }),
  });
  assert.equal(cyanoEnding.id, 'carbon_retirement');
  assert.equal(cyanoEnding.rarity, 'EX');

  const noRubberOv = { ...base, rubber: { mode: 'knocked_out' as const } };
  const noRubberRun = runSimulation({
    genes: BASE_GENES,
    overrides: noRubberOv,
    maxEpoch: 5,
  });
  assert.equal(
    resolveVerdictEnding({
      telemetry: createInitialTelemetry(true),
      funProgress: INITIAL_FUN_PROGRESS,
      overrides: noRubberOv,
      simulation: noRubberRun,
      cyanobacteriaActive: false,
      radar: computePsychRadar({
        telemetry: createInitialTelemetry(true),
        funProgress: INITIAL_FUN_PROGRESS,
        overrides: noRubberOv,
      }),
    }).id,
    'clock_in_996',
  );

  const trollTel = { ...createInitialTelemetry(false), meteorStrikes: 4, hammerCount: 4 };
  const trollFun = { ...INITIAL_FUN_PROGRESS, rouletteSpins: 3 };
  const trollRadar = computePsychRadar({
    telemetry: trollTel,
    funProgress: trollFun,
    overrides: base,
  });
  assert.ok(trollRadar.chaos >= 80);
  assert.equal(
    resolveVerdictEnding({
      telemetry: trollTel,
      funProgress: trollFun,
      overrides: base,
      simulation: baseRun,
      cyanobacteriaActive: false,
      radar: trollRadar,
    }).id,
    'chaos_troll_supreme',
  );

  // Active Experiencer/symbiotic player should NOT be misjudged as asleep_in_prep
  const activeTel = {
    ...createInitialTelemetry(false),
    prepSeconds: 90,
    hammerCount: 0,
    suspensionCount: 2,
    totalGeneEdits: 3,
  };
  assert.notEqual(
    resolveVerdictEnding({
      telemetry: activeTel,
      funProgress: INITIAL_FUN_PROGRESS,
      overrides: base,
      simulation: baseRun,
      cyanobacteriaActive: false,
      radar: computePsychRadar({
        telemetry: activeTel,
        funProgress: INITIAL_FUN_PROGRESS,
        overrides: base,
      }),
    }).id,
    'asleep_in_prep',
  );

  // Truly idle prep player still gets asleep_in_prep
  const idleTel = {
    ...createInitialTelemetry(false),
    prepSeconds: 90,
    hammerCount: 0,
    suspensionCount: 0,
    totalGeneEdits: 0,
  };
  assert.equal(
    resolveVerdictEnding({
      telemetry: idleTel,
      funProgress: INITIAL_FUN_PROGRESS,
      overrides: base,
      simulation: baseRun,
      cyanobacteriaActive: false,
      radar: computePsychRadar({
        telemetry: idleTel,
        funProgress: INITIAL_FUN_PROGRESS,
        overrides: base,
      }),
    }).id,
    'asleep_in_prep',
  );
});
