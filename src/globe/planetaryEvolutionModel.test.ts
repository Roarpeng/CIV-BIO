import test from 'node:test';
import assert from 'node:assert/strict';
import { runBaselineSimulation, runSimulation } from '../engine/civBioEngine';
import { BASE_GENES, PRESET_EXPERIMENTS } from '../engine/geneCatalog';
import { resolveArchProfile } from '../scene/archStyleResolver';
import {
  CONTINENTAL_REGIONS,
  EARTH_LANDMASS_POLYGONS,
  latLonToSpherePos,
  sampleGreatCircleArc,
} from './earthGeography';
import {
  buildPlanetaryState,
  compareEarthZeroAndMirror,
} from './planetaryEvolutionModel';

test('earthGeography projects spherical coordinates at exact radius and elevates great-circle arcs', () => {
  assert.ok(EARTH_LANDMASS_POLYGONS.length >= 12);
  assert.equal(CONTINENTAL_REGIONS.length, 8);

  const p = latLonToSpherePos(34.5, 114.5, 2.5);
  const r = Math.hypot(p.x, p.y, p.z);
  assert.ok(Math.abs(r - 2.5) < 1e-6);

  const arc = sampleGreatCircleArc(
    { lat: 34.5, lon: 114.5 },
    { lat: 44.5, lon: 12.5 },
    2.5,
    0.3,
    16,
  );
  assert.equal(arc.length, 17);
  const mid = arc[8];
  const midR = Math.hypot(mid.x, mid.y, mid.z);
  assert.ok(midR > 2.75 && midR <= 2.81);
});

test('buildPlanetaryState scales population, urbanization, and orbital tier from E1 to E5', () => {
  const baseline = runBaselineSimulation(5);
  const baseOverrides = PRESET_EXPERIMENTS[0].overrides;

  const p1 = buildPlanetaryState({
    run: baseline,
    overrides: baseOverrides,
    epoch: 1,
    civilizationName: '0 号现实地球',
    archStyleId: 'earth_e1_kiln_settlement',
    archStyleLabel: '窑火与古典聚落',
    isEarthZero: true,
  });

  const p5 = buildPlanetaryState({
    run: baseline,
    overrides: baseOverrides,
    epoch: 5,
    civilizationName: '0 号现实地球',
    archStyleId: 'earth_e5_quantum_garden',
    archStyleLabel: '量子花园都会',
    isEarthZero: true,
  });

  assert.ok(p5.metrics.populationBillions > p1.metrics.populationBillions * 10);
  assert.ok(p5.metrics.urbanizationPct > p1.metrics.urbanizationPct + 40);
  assert.ok(p5.metrics.kardashevIndex > p1.metrics.kardashevIndex + 0.25);
  assert.equal(p1.metrics.orbitalTier, 'none');
  assert.notEqual(p5.metrics.orbitalTier, 'none');
  assert.ok(p5.arcs.length > p1.arcs.length);
  assert.equal(p5.regions.length, 8);
});

test('counterfactual mutations reshape climate, corridors, arcs, and Earth-0 deltas', () => {
  const baseline = runBaselineSimulation(5);
  const baseOverrides = PRESET_EXPERIMENTS[0].overrides;

  const earth0 = buildPlanetaryState({
    run: baseline,
    overrides: baseOverrides,
    epoch: 5,
    civilizationName: '0 号现实地球',
    archStyleId: 'earth_e5_quantum_garden',
    archStyleLabel: '量子花园都会',
    isEarthZero: true,
  });

  const noCompassOverrides = { ...baseOverrides, compass: { mode: 'knocked_out' as const } };
  const noCompassRun = runSimulation({
    genes: BASE_GENES,
    overrides: noCompassOverrides,
    maxEpoch: 5,
  });
  const noCompassArch = resolveArchProfile({
    run: noCompassRun,
    overrides: noCompassOverrides,
    epoch: 5,
    isEarthZero: false,
  });
  const noCompassPlanet = buildPlanetaryState({
    run: noCompassRun,
    overrides: noCompassOverrides,
    epoch: 5,
    civilizationName: '星象内陆观天城邦',
    archStyleId: noCompassArch.id,
    archStyleLabel: noCompassArch.styleLabel,
    isEarthZero: false,
  });

  assert.equal(
    noCompassPlanet.arcs.filter((a) => a.kind === 'maritime').length,
    0,
    'Knocking out compass eliminates transoceanic maritime arcs',
  );
  assert.ok(noCompassPlanet.metrics.connectivityPct < earth0.metrics.connectivityPct);

  const noRubberOverrides = { ...baseOverrides, rubber: { mode: 'knocked_out' as const } };
  const noRubberRun = runSimulation({
    genes: BASE_GENES,
    overrides: noRubberOverrides,
    maxEpoch: 5,
  });
  const noRubberPlanet = buildPlanetaryState({
    run: noRubberRun,
    overrides: noRubberOverrides,
    epoch: 5,
    civilizationName: '冷钢蜂巢联邦',
    archStyleId: 'cold_steel_honeycomb',
    archStyleLabel: '冷钢蜂巢正交城',
    isEarthZero: false,
  });
  assert.equal(noRubberPlanet.palette.corridorStyle, 'orthogonal');

  const weaponPreset = PRESET_EXPERIMENTS.find((p) => p.id === 'weapon-e1')!;
  const weaponRun = runSimulation({
    genes: BASE_GENES,
    overrides: weaponPreset.overrides,
    maxEpoch: 5,
  });
  const weaponPlanet = buildPlanetaryState({
    run: weaponRun,
    overrides: weaponPreset.overrides,
    epoch: 5,
    civilizationName: '铁幕和平活化石',
    archStyleId: 'iron_obsidian_fortress',
    archStyleLabel: '黑曜铁幕堡垒',
    isEarthZero: false,
  });
  assert.equal(weaponPlanet.metrics.orbitalTier, 'iron_shield');
  assert.equal(weaponPlanet.palette.corridorStyle, 'fortress_hex');

  const delta = compareEarthZeroAndMirror(earth0, weaponPlanet, null);
  assert.ok(delta.populationDeltaPct < -15);
  assert.ok(delta.divergencePct >= 20);
});
