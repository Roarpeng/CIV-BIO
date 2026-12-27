import test from 'node:test';
import assert from 'node:assert/strict';
import { runSimulation } from './civBioEngine';
import { BASE_GENES, PRESET_EXPERIMENTS } from './geneCatalog';
import { TRANSMUTE_EXAMPLES, transmuteNaturalLanguageToGene } from './geneTransmuter';

test('transmuteNaturalLanguageToGene produces valid bounded GeneNode for all curated examples', () => {
  for (const ex of TRANSMUTE_EXAMPLES) {
    const res = transmuteNaturalLanguageToGene(ex.prompt, ex.suggestedEpoch);
    assert.equal(res.gene.category, 'custom');
    assert.equal(res.gene.origin_epoch, ex.suggestedEpoch);
    assert.ok(res.gene.shortName.length >= 2 && res.gene.shortName.length <= 6);
    assert.ok(res.gene.accessibility >= 0.15 && res.gene.accessibility <= 1);
    for (const v of Object.values(res.gene.supply)) {
      assert.ok(v >= 0 && v <= 100);
    }
    for (const v of Object.values(res.gene.social_props)) {
      assert.ok(v >= -1 && v <= 1);
    }
    for (const v of Object.values(res.gene.debt_emission)) {
      assert.ok(v >= 0 && v <= 1);
    }
    assert.ok(res.tags.length >= 1);
    assert.ok(res.rationale.length > 20);
  }
});

test('transmuted genes semantically map empathy, monopoly, rigidity, and bio-healing traits', () => {
  const forgetStone = transmuteNaturalLanguageToGene(
    '忘川夜光石：只在黑夜发光的柔和矿石，廉价易得，但让人忘却历史记忆。',
    1,
  );
  assert.ok(forgetStone.gene.supply.optics >= 60);
  assert.ok(forgetStone.gene.supply.info >= 60);
  assert.ok(forgetStone.gene.social_props.concentration < 0);
  assert.ok(forgetStone.gene.debt_emission.cog >= 0.4);

  const monopolyClock = transmuteNaturalLanguageToGene(
    '零熵永动发条：免燃料无限供能的极致精密机械，但毫无容错、极度稀有并寡头垄断。',
    3,
  );
  assert.ok(monopolyClock.gene.supply.energy >= 80);
  assert.ok(monopolyClock.gene.social_props.rigidity >= 0.4);
  assert.ok(monopolyClock.gene.social_props.concentration >= 0.5);
  assert.ok(monopolyClock.gene.hard_ceilings.includes('NO_ELASTIC'));

  const resinBrick = transmuteNaturalLanguageToGene(
    '反重力菌丝砖：零碳自愈合浮空建材，但遇高温失活。',
    2,
  );
  assert.ok(resinBrick.gene.supply.mobility >= 70);
  assert.ok((resinBrick.gene.debt_consumer?.eco ?? 0) >= 0.4);
  assert.ok(resinBrick.gene.hard_ceilings.includes('LOW_TEMP'));
});

test('transmuted custom gene integrates cleanly into first-principles simulation engine', () => {
  const { gene } = transmuteNaturalLanguageToGene(TRANSMUTE_EXAMPLES[0].prompt, 1);
  const baseRun = runSimulation({
    genes: BASE_GENES,
    overrides: PRESET_EXPERIMENTS[0].overrides,
    maxEpoch: 5,
  });
  const mutatedRun = runSimulation({
    genes: [...BASE_GENES, gene],
    overrides: {
      ...PRESET_EXPERIMENTS[0].overrides,
      [gene.id]: { mode: 'injected', epoch: 1 },
    },
    maxEpoch: 5,
  });
  assert.equal(mutatedRun.epochs.length, 5);
  assert.ok(
    mutatedRun.finalEpoch.hormones.dop !== baseRun.finalEpoch.hormones.dop ||
      mutatedRun.finalEpoch.debts.cog !== baseRun.finalEpoch.debts.cog,
    'Injected natural-language gene must produce real physical shift in engine output',
  );
});
