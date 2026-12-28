import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createCustomInevitabilityThesis,
  createInitialTectonicState,
  enrichLatestStoryRecord,
  evolveCulturalTectonics,
  INEVITABILITY_THESES,
} from './storyLogicEngine';

test('INEVITABILITY_THESES expose 3 grounded origin scenes with 3 stakeholder proposals each', () => {
  assert.equal(INEVITABILITY_THESES.length, 3);
  for (const thesis of INEVITABILITY_THESES) {
    assert.ok(thesis.question.includes('？'));
    assert.equal(thesis.initialProposals.length, 3);
    assert.ok(thesis.initialProposals.every((p) => p.proposer.length >= 2 && p.prompt.length >= 6));
  }
});

test('createCustomInevitabilityThesis maps arbitrary real-world concepts cleanly', () => {
  const school = createCustomInevitabilityThesis('学校');
  assert.equal(school.initialProgram, 'crystal_acoustic_monoliths');
  assert.ok(school.question.includes('学校'));
  assert.equal(school.initialProposals.length, 3);

  const money = createCustomInevitabilityThesis('货币');
  assert.equal(money.initialProgram, 'bazaar_credit_stalls');
});

test('evolveCulturalTectonics mutates physical programs, social morphology, and convergence score', () => {
  const start = createInitialTectonicState(INEVITABILITY_THESES[1]); // no_fiat_money
  assert.equal(start.activePrograms[0], 'bazaar_credit_stalls');
  assert.equal(start.dominantSocial, 'acquaintance_bazaar');

  const leaf = evolveCulturalTectonics(start, {
    prompt: '把全城玻璃砸了改用发光树叶和生物发酵池改造城邦',
    epoch: 2,
    nutrientKind: 'paradigm',
    sampledOutcome: 'OUT_MUTATE_D',
  });
  assert.ok(leaf.activePrograms.includes('bio_lum_leaf_lattice'));
  assert.equal(leaf.dominantSocial, 'symbiotic_mycelium');
  assert.ok(leaf.convergenceScore < start.convergenceScore);

  const walled = evolveCulturalTectonics(leaf, {
    prompt: '建高墙垄断收税并镇压抗议者',
    epoch: 3,
    nutrientKind: 'stress',
    sampledOutcome: 'OUT_BACKLASH_A',
  });
  assert.equal(walled.activePrograms[0], 'oligarchic_segregation_walls');
  assert.equal(walled.dominantSocial, 'oligarchic_fortress');
  assert.ok(walled.convergenceScore > leaf.convergenceScore);

  // Opening commons tears down oligarchic segregation walls!
  const commons = evolveCulturalTectonics(walled, {
    prompt: '拆墙并把图纸公开贴满菜市场，人人共享公地',
    epoch: 4,
    nutrientKind: 'empathy',
    sampledOutcome: 'OUT_SPROUT',
  });
  assert.ok(commons.activePrograms.includes('commons_skybridge_agora'));
  assert.ok(!commons.activePrograms.includes('oligarchic_segregation_walls'));

  const enriched = enrichLatestStoryRecord(commons, {
    tectonicShift: '洁白连廊跨越旧墙遗址连接东西作坊',
    verdict: 'diverging',
    earthComparison: '0号地球以产权围栏划界，这里长出了开放连廊网络。',
  });
  assert.equal(
    enriched.chain[enriched.chain.length - 1].tectonicShift,
    '洁白连廊跨越旧墙遗址连接东西作坊',
  );
  assert.equal(enriched.chain[enriched.chain.length - 1].verdict, 'diverging');
});
