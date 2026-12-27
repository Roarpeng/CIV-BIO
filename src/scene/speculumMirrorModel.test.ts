import test from 'node:test';
import assert from 'node:assert/strict';
import { runSimulation } from '../engine/civBioEngine';
import { BASE_GENES, PRESET_EXPERIMENTS } from '../engine/geneCatalog';
import { resolveArchProfile } from './archStyleResolver';
import { resolveMicroDiveScenario } from './microDiveModel';
import {
  buildSpeculumMirrorReport,
  createInitialTelemetry,
  resolveCyanobacteriaTakeover,
  resolveMesoPowerProfile,
  resolveMimeticTheme,
  resolvePureAbsurdityEvent,
} from './speculumMirrorModel';

test('resolveMimeticTheme maps material DNA & purity regimes to 5 distinct mimetic UI themes', () => {
  assert.equal(
    resolveMimeticTheme({
      overrides: { glass: { mode: 'knocked_out' } },
      archStyleId: 'bronze_acoustic_labyrinth',
      epoch: 3,
    }).id,
    'no-glass',
  );
  assert.equal(
    resolveMimeticTheme({
      overrides: { rubber: { mode: 'knocked_out' } },
      archStyleId: 'cold_steel_honeycomb',
      epoch: 3,
    }).id,
    'no-rubber',
  );
  assert.equal(
    resolveMimeticTheme({
      overrides: { bio_luminescence: { mode: 'injected', epoch: 1 } },
      archStyleId: 'eco_mycelium_haven',
      epoch: 2,
    }).id,
    'biolum',
  );
  assert.equal(
    resolveMimeticTheme({
      overrides: { pheromone_ore: { mode: 'injected', epoch: 2 } },
      archStyleId: 'moral_theocracy_sanctum',
      epoch: 3,
    }).id,
    'purity',
  );
  assert.equal(
    resolveMimeticTheme({
      overrides: {},
      archStyleId: 'earth_e3_steam_foundry',
      epoch: 3,
    }).id,
    'default',
  );
});

test('L3 Meso-Power and L6 Pure Absurdity white-noise compute deterministically', () => {
  const noGlass = PRESET_EXPERIMENTS.find((p) => p.id === 'no-glass')!;
  const run = runSimulation({
    genes: BASE_GENES,
    overrides: noGlass.overrides,
    maxEpoch: 5,
    stochastic: true,
    seed: 4821,
  });
  const profile = resolveArchProfile({
    run,
    overrides: noGlass.overrides,
    epoch: 3,
    isEarthZero: false,
  });
  const meso = resolveMesoPowerProfile({
    run,
    overrides: noGlass.overrides,
    epoch: 3,
    archStyleId: profile.id,
  });
  assert.ok(meso.monopolizer.includes('水晶') || meso.monopolizer.length > 4);
  assert.ok(meso.redundantGroup.length > 4);
  assert.ok(meso.zeroSumTension >= 18 && meso.zeroSumTension <= 98);

  const absurdity = resolvePureAbsurdityEvent({
    epoch: 3,
    stochasticEnabled: true,
    seed: 4821,
  });
  assert.ok(absurdity !== null, 'Expected deterministic pure absurdity white-noise at E3');
  assert.equal(absurdity.tag, '[无系统因果：纯随机噪声]');
  assert.equal(
    resolvePureAbsurdityEvent({ epoch: 3, stochasticEnabled: false, seed: 4821 }),
    null,
  );
});

test('resolveCyanobacteriaTakeover triggers politely at E4+ when cyanobacteria_core is injected', () => {
  const cyanoPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'cyanobacteria-takeover')!;
  const run = runSimulation({
    genes: BASE_GENES,
    overrides: cyanoPreset.overrides,
    maxEpoch: 5,
    stochastic: false,
  });

  const e3 = resolveCyanobacteriaTakeover({ run, overrides: cyanoPreset.overrides, epoch: 3 });
  assert.equal(e3.active, false);

  const e4 = resolveCyanobacteriaTakeover({ run, overrides: cyanoPreset.overrides, epoch: 4 });
  assert.equal(e4.active, true);
  assert.ok(e4.proclamation.includes('蓝藻完成了它的使命'));
});

test('resolveMicroDiveScenario returns distinct mortal slices for key worlds with utilitarian vs empathy choices', () => {
  const presetsToCheck = ['no-glass', 'no-rubber', 'supercond-e2', 'cyanobacteria-takeover'];
  const seenPersonas = new Set<string>();

  for (const presetId of presetsToCheck) {
    const preset = PRESET_EXPERIMENTS.find((p) => p.id === presetId)!;
    const epoch = presetId === 'cyanobacteria-takeover' ? 4 : 3;
    const run = runSimulation({
      genes: BASE_GENES,
      overrides: preset.overrides,
      maxEpoch: 5,
      stochastic: false,
    });
    const arch = resolveArchProfile({
      run,
      overrides: preset.overrides,
      epoch,
      isEarthZero: false,
    });
    const meso = resolveMesoPowerProfile({
      run,
      overrides: preset.overrides,
      epoch,
      archStyleId: arch.id,
    });
    const dive = resolveMicroDiveScenario({
      archStyleId: arch.id,
      overrides: preset.overrides,
      epoch,
      mesoPower: meso,
      simulation: run,
    });
    seenPersonas.add(dive.personaName);
    assert.equal(dive.choices.length, 2);
    assert.equal(dive.choices[0].stance, 'utilitarian');
    assert.equal(dive.choices[1].stance, 'empathy');
    assert.ok(dive.sensoryDetails.length === 3);
  }
  assert.equal(seenPersonas.size, 4, 'Each major world must produce a distinct mortal persona');
});

test('buildSpeculumMirrorReport accurately profiles all 6 creator archetypes from real PlayerTelemetry', () => {
  const basePreset = PRESET_EXPERIMENTS[0];
  const run = runSimulation({
    genes: BASE_GENES,
    overrides: basePreset.overrides,
    maxEpoch: 5,
    stochastic: false,
  });
  const meso = resolveMesoPowerProfile({
    run,
    overrides: basePreset.overrides,
    epoch: 5,
    archStyleId: 'earth_e5_quantum_garden',
  });
  const cyano = resolveCyanobacteriaTakeover({ run, overrides: basePreset.overrides, epoch: 5 });

  const makeReport = (patch: Partial<ReturnType<typeof createInitialTelemetry>>) =>
    buildSpeculumMirrorReport({
      telemetry: { ...createInitialTelemetry(true), ...patch },
      run,
      epoch: 5,
      civilizationName: '测试镜像城邦',
      archStyleLabel: '测试建筑',
      topologyLabel: '测试地形',
      earthDivergence: 68,
      mesoPower: meso,
      cyanobacteria: cyano,
    });

  assert.equal(
    makeReport({ microDiveUtilitarian: 2, microDiveEmpathy: 0 }).creatorProfile.archetypeId,
    'cold_utilitarian',
  );
  assert.equal(
    makeReport({ utopiaInjections: 1 }).creatorProfile.archetypeId,
    'utopia_illusion',
  );
  assert.equal(
    makeReport({ absurdityMeddling: 2 }).creatorProfile.archetypeId,
    'meaning_purist',
  );
  assert.equal(
    makeReport({ prepSeconds: 120, hammerCount: 0, suspensionCount: 0 }).creatorProfile.archetypeId,
    'infinite_prep',
  );
  assert.equal(
    makeReport({ hammerCount: 5, suspensionCount: 0 }).creatorProfile.archetypeId,
    'control_hammer',
  );
  assert.equal(
    makeReport({ suspensionCount: 2, microDiveEmpathy: 1 }).creatorProfile.archetypeId,
    'negative_capability',
  );
});

test('monopoly distribution elevates meso-power tension and names the monopolized material', () => {
  const basePreset = PRESET_EXPERIMENTS[0];
  const monoOverrides = {
    ...basePreset.overrides,
    fossil: { mode: 'default' as const, distribution: 'monopoly' as const },
  };
  const run = runSimulation({
    genes: BASE_GENES,
    overrides: monoOverrides,
    maxEpoch: 5,
    stochastic: false,
  });
  const baseRun = runSimulation({
    genes: BASE_GENES,
    overrides: basePreset.overrides,
    maxEpoch: 5,
    stochastic: false,
  });
  assert.ok(
    run.finalEpoch.debts.ali >= baseRun.finalEpoch.debts.ali,
    'Monopoly distribution must raise or maintain alienation debt',
  );
  const meso = resolveMesoPowerProfile({
    run,
    overrides: monoOverrides,
    epoch: 5,
    archStyleId: 'earth_e5_quantum_garden',
  });
  assert.ok(meso.monopolizer.includes('煤油'));
  assert.ok(meso.zeroSumTension >= 76);

  const uniOverrides = {
    ...basePreset.overrides,
    glass: { mode: 'default' as const, distribution: 'uniform' as const },
    copper: { mode: 'default' as const, distribution: 'uniform' as const },
  };
  const uniMeso = resolveMesoPowerProfile({
    run: baseRun,
    overrides: uniOverrides,
    epoch: 5,
    archStyleId: 'earth_e5_quantum_garden',
  });
  assert.ok(uniMeso.monopolizer.includes('去中心化公地'));
});

test('mortalRipple intervention writes back into epoch hormones, debts, and epigenetic events', () => {
  const basePreset = PRESET_EXPERIMENTS[0];
  const baseRun = runSimulation({
    genes: BASE_GENES,
    overrides: basePreset.overrides,
    maxEpoch: 5,
  });
  const empathyRun = runSimulation({
    genes: BASE_GENES,
    overrides: basePreset.overrides,
    maxEpoch: 5,
    interventions: [
      {
        epoch: 3,
        mortalRipple: {
          stance: 'empathy',
          oxyDelta: 6,
          corDelta: -3,
          serDelta: 4,
          aliDelta: -4,
          note: '老匠人教会学徒听音辨压',
        },
      },
    ],
  });
  assert.ok(empathyRun.epochs[2].hormones.oxy > baseRun.epochs[2].hormones.oxy);
  assert.ok(
    empathyRun.epochs[2].epigeneticEvents.some((ev) => ev.detail.includes('听音辨压')),
  );
});
