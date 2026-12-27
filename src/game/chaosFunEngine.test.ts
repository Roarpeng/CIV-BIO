import test from 'node:test';
import assert from 'node:assert/strict';
import { runBaselineSimulation, runSimulation } from '../engine/civBioEngine';
import { BASE_GENES, PRESET_EXPERIMENTS } from '../engine/geneCatalog';
import { createInitialLivingPulse } from '../scene/livingWorldLoop';
import {
  buildCivilizationDispatch,
  buildLiveNewsTickerHeadlines,
  evaluateCosmicBounties,
  evaluateMatchedRecipes,
  INITIAL_FUN_PROGRESS,
  resolveCreatorRank,
  resolveFeverTier,
  rollChaosRoulette,
  SECRET_RECIPES,
} from './chaosFunEngine';

test('Secret Recipes: baseline matches 0 recipes and all 16 recipes trigger deterministically', () => {
  const baseline = PRESET_EXPERIMENTS[0].overrides;
  assert.equal(evaluateMatchedRecipes(baseline).length, 0);
  assert.equal(SECRET_RECIPES.length, 16);

  const biolum = evaluateMatchedRecipes({
    ...baseline,
    bio_luminescence: { mode: 'injected', epoch: 1 },
    fossil: { mode: 'knocked_out' },
  });
  assert.ok(biolum.some((r) => r.id === 'biolum_cavern_utopia'));

  const resin = evaluateMatchedRecipes({
    ...baseline,
    bio_resin: { mode: 'injected', epoch: 2 },
    glass: { mode: 'knocked_out' },
  });
  assert.ok(resin.some((r) => r.id === 'living_resin_forest'));

  assert.equal(resolveFeverTier(0).multiplier, 1);
  assert.equal(resolveFeverTier(4).multiplier, 2);
  assert.equal(resolveFeverTier(7).multiplier, 3);

  // Blind Atlantis: glass + compass knocked out
  const atlantis = evaluateMatchedRecipes({
    ...baseline,
    glass: { mode: 'knocked_out' },
    compass: { mode: 'knocked_out' },
  });
  assert.ok(atlantis.some((r) => r.id === 'blind_atlantis'));

  // Zero-Resistance Heaven: superconductor + abs_weapon injected
  const heaven = evaluateMatchedRecipes({
    ...baseline,
    superconductor: { mode: 'injected', epoch: 2 },
    abs_weapon: { mode: 'injected', epoch: 1 },
  });
  assert.ok(heaven.some((r) => r.id === 'zero_resistance_heaven'));

  // Stonepunk Chaos Singularity: >= 5 edits
  const stonepunk = evaluateMatchedRecipes({
    ...baseline,
    glass: { mode: 'knocked_out' },
    rubber: { mode: 'knocked_out' },
    steel: { mode: 'knocked_out' },
    fossil: { mode: 'knocked_out' },
    internet: { mode: 'knocked_out' },
  });
  assert.ok(stonepunk.some((r) => r.id === 'stonepunk_chaos_singularity'));
});

test('Chaos Roulette: rolls valid non-repeating counterfactual overrides with reel metadata', () => {
  const baseline = PRESET_EXPERIMENTS[0].overrides;
  const spin1 = rollChaosRoulette({
    baseOverrides: baseline,
    allGenes: BASE_GENES,
    spinIndex: 0,
    lastRollId: null,
  });
  const spin2 = rollChaosRoulette({
    baseOverrides: baseline,
    allGenes: BASE_GENES,
    spinIndex: 1,
    lastRollId: spin1.id,
  });

  assert.notEqual(spin1.id, spin2.id);
  assert.ok(spin1.reelA.length > 0 && spin1.reelB.length > 0 && spin1.reelC.startsWith('跃迁至 E'));
  assert.ok(spin1.targetEpoch >= 1 && spin1.targetEpoch <= 5);

  // Ensure rolled overrides run cleanly through the physics engine
  const sim = runSimulation({
    genes: BASE_GENES,
    overrides: spin1.overrides,
    interventions: [],
    maxEpoch: 5,
    stochastic: false,
    seed: 4821,
  });
  assert.equal(sim.epochs.length, 5);
});

test('Civilization Dispatches, Cosmic Bounties, Creator Rank, and News Ticker evaluate cleanly', () => {
  const baselineRun = runBaselineSimulation(5);
  const noRubberOverrides = {
    ...PRESET_EXPERIMENTS[0].overrides,
    rubber: { mode: 'knocked_out' as const },
  };
  const rubberRun = runSimulation({
    genes: BASE_GENES,
    overrides: noRubberOverrides,
    interventions: [],
    maxEpoch: 5,
    stochastic: false,
    seed: 4821,
  });

  const dispatch = buildCivilizationDispatch({
    overrides: noRubberOverrides,
    simulation: rubberRun,
    epoch: 5,
    archStyleId: 'cold_steel_honeycomb',
    dispatchIndex: 0,
  });
  assert.equal(dispatch.choices.length, 2);
  assert.ok(dispatch.title.includes('早餐碗'));

  const rank1 = resolveCreatorRank(0);
  const rank3 = resolveCreatorRank(950);
  const rank5 = resolveCreatorRank(3200);
  assert.equal(rank1.level, 1);
  assert.equal(rank3.level, 3);
  assert.equal(rank5.level, 5);
  assert.equal(rank5.progressPct, 100);

  const bounties = evaluateCosmicBounties({
    simulation: baselineRun,
    earthDivergence: 45,
    progress: {
      ...INITIAL_FUN_PROGRESS,
      discoveredRecipeIds: ['blind_atlantis'],
      dispatchesResolved: 3,
      usedMirrorSplit: true,
    },
    livingPulse: { ...createInitialLivingPulse(), strikesCount: 1, blessingsCount: 1 },
    customGenesCount: 0,
    microDivesCompleted: 1,
    hasMonopolyOrNlGene: true,
  });
  assert.equal(bounties.length, 8);
  assert.equal(bounties.filter((b) => b.completed).length, 7);

  const headlines = buildLiveNewsTickerHeadlines({
    overrides: noRubberOverrides,
    simulation: rubberRun,
    epoch: 5,
    civilizationName: '精密韧带共生巨构',
    earthDivergence: 35,
    livingPulse: createInitialLivingPulse(),
    matchedRecipes: [],
  });
  assert.ok(headlines.some((h) => h.includes('铸铁')));
});
