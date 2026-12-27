import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDynamicInventionSeed,
  buildFiveGenLineage,
  createInitialSeedEcosystem,
  deriveSeedSurfaceMemories,
  getSeedCounts,
  interactWithSeed,
  nourishAndEvolveSeeds,
  PARADIGM_TRACK_LIST,
  PARADIGM_TRACKS,
  plantSeedFromChoice,
  synthesizeParticipantPersona,
  type LivingEventSeed,
} from './livingSeedEngine';

test('all 5 history axes / 7 paradigm tracks expose physics modifiers and mutation backlash profiles', () => {
  assert.equal(PARADIGM_TRACK_LIST.length, 7);
  const axes = new Set(PARADIGM_TRACK_LIST.map((t) => t.axis));
  assert.equal(axes.size, 5);
  assert.equal(PARADIGM_TRACKS.oral_crystal.physicsMod.fossilizeThreshold, 2);
  assert.equal(PARADIGM_TRACKS.photonic_compute.physicsMod.fossilizeThreshold, 2);
  assert.equal(PARADIGM_TRACKS.pneumatic_grid.physicsMod.immuneToPerformative, true);
  assert.equal(PARADIGM_TRACKS.verifiable_commons.physicsMod.immuneToPerformative, true);
  assert.ok(PARADIGM_TRACKS.phage_symbiosis.physicsMod.contagionBonus > 0);
  assert.ok(PARADIGM_TRACKS.chemical_wetware.physicsMod.mutationChanceBonus >= 0.15);
  assert.equal(PARADIGM_TRACKS.earth0_baseline.recommendedOverrides && Object.keys(PARADIGM_TRACKS.earth0_baseline.recommendedOverrides).length, 0);
});

test('synthesizeParticipantPersona maps profession, core value blindspot, and paradigm', () => {
  const persona = synthesizeParticipantPersona({
    name: '林远舟',
    profession: '程序员 / 算法工程师',
    coreValue: '效率优先',
    motto: '先跑通闭环再谈诗和远方',
    paradigm: 'phage_symbiosis',
  });
  assert.equal(persona.surname, '林');
  assert.equal(persona.paradigm, 'phage_symbiosis');
  assert.equal(persona.blindspotTitle, '指标盲视症');
  assert.match(persona.openingPerspective, /噬菌体共生/);
  assert.match(persona.blindspotExpose, /KPI/);
});

test('random cross-axis mutation D spawns from sprouting seed B and triggers convergent backlash A′', () => {
  const persona = synthesizeParticipantPersona({
    name: '陈默',
    profession: '医生 / 生命科学家',
    coreValue: '温和共情',
    motto: '不伤害具体的人',
    paradigm: 'chemical_wetware',
  });
  const seeds = createInitialSeedEcosystem(persona, 'chemical_wetware');
  // Boost paradigm seed mutationCharge so next paradigm pulse guarantees mutation D
  const primed = seeds.map((s) =>
    s.id === 'seed_paradigm_bet' ? { ...s, mutationCharge: 60 } : s,
  );
  const res = nourishAndEvolveSeeds(
    primed,
    { kind: 'paradigm', intensity: 20, epoch: 3 },
    { paradigmId: 'chemical_wetware', forceMutationRoll: 0.01 },
  );
  assert.equal(res.newlyMutated.length, 1);
  assert.equal(res.spawnedMutants.length, 1);
  const mutant = res.spawnedMutants[0];
  assert.equal(mutant.isMutantOffspring, true);
  assert.equal(mutant.title, '生物矿化晶格神经');
  assert.equal(mutant.lineageChain?.backlashGeneId, 'silicon');

  // Detonate mutant D -> triggers convergent backlash reviving silicon!
  const det = interactWithSeed(res.seeds, mutant.id, 'detonate', {
    paradigmId: 'chemical_wetware',
    epoch: 4,
  });
  assert.ok(det.backlashEvent);
  assert.equal(det.backlashEvent?.revivedGeneId, 'silicon');
  assert.equal(det.target?.backlashTriggered, true);

  // Surface memory exports backlash_return and seed_mutation
  const mems = deriveSeedSurfaceMemories(det.seeds);
  assert.ok(mems.some((m) => m.kind === 'backlash_return'));
  assert.ok(mems.some((m) => m.kind === 'seed_mutation'));

  // 5-gen lineage records mutation & backlash
  const lineage = buildFiveGenLineage(persona, det.seeds, 4, 'chemical_wetware');
  assert.equal(lineage.length, 5);
  assert.match(lineage[2].fateSummary, /突变/);
  assert.match(lineage[3].fateSummary, /反扑/);
});

test('oral_crystal accelerates fossilization at 2 neglect ticks; fossilized seeds stay locked', () => {
  const persona = synthesizeParticipantPersona({
    name: '苏澈',
    profession: '教师 / 学者',
    coreValue: '公平正义',
    motto: '记忆不容抹去',
    paradigm: 'oral_crystal',
  });
  let seeds = createInitialSeedEcosystem(persona, 'oral_crystal');
  seeds = nourishAndEvolveSeeds(seeds, { kind: 'neglect' }, { paradigmId: 'oral_crystal' }).seeds;
  seeds = nourishAndEvolveSeeds(seeds, { kind: 'neglect' }, { paradigmId: 'oral_crystal' }).seeds;

  const shortcut = seeds.find((s) => s.id === 'seed_silent_shortcut')!;
  assert.equal(shortcut.stage, 'fossilized');

  const retry = interactWithSeed(seeds, shortcut.id, 'nourish', { paradigmId: 'oral_crystal' });
  assert.equal(retry.seeds.find((s) => s.id === shortcut.id)?.stage, 'fossilized');
});

test('rot contagion spreads to neighbors and quarantine creates kintsugi_healed memory', () => {
  const baseSeeds: LivingEventSeed[] = [
    {
      id: 'a',
      title: '焦躁种子A',
      plantedEpoch: 1,
      originChoice: '强推零容错',
      historicalEcho: '回声A',
      futureFruitTitle: '崩盘A',
      futureFruitDetail: '细节A',
      dejaVuTrap: {
        prompt: 'p',
        repeatMistakeLabel: 'r',
        repeatMistakeReveal: 'rr',
        breakCycleLabel: 'b',
        breakCycleReveal: 'br',
      },
      stage: 'dormant',
      nutrition: 20,
      decay: 52,
      mutationCharge: 10,
      neglectTicks: 0,
      generationAge: 0,
      neighborIds: ['b', 'c'],
      nutrientBias: 'stress',
      worldPos: { x: 1, y: 1.4, z: 1 },
    },
    {
      id: 'b',
      title: '邻居种子B',
      plantedEpoch: 1,
      originChoice: '旁观B',
      historicalEcho: '回声B',
      futureFruitTitle: '腐烂B',
      futureFruitDetail: '细节B',
      dejaVuTrap: {
        prompt: 'p',
        repeatMistakeLabel: 'r',
        repeatMistakeReveal: 'rr',
        breakCycleLabel: 'b',
        breakCycleReveal: 'br',
      },
      stage: 'dormant',
      nutrition: 20,
      decay: 40,
      mutationCharge: 10,
      neglectTicks: 0,
      generationAge: 0,
      neighborIds: ['a'],
      nutrientBias: 'growth',
      worldPos: { x: 2, y: 1.4, z: 2 },
    },
    {
      id: 'c',
      title: '已隔离种子C',
      plantedEpoch: 1,
      originChoice: '隔离C',
      historicalEcho: '回声C',
      futureFruitTitle: '稳健C',
      futureFruitDetail: '细节C',
      dejaVuTrap: {
        prompt: 'p',
        repeatMistakeLabel: 'r',
        repeatMistakeReveal: 'rr',
        breakCycleLabel: 'b',
        breakCycleReveal: 'br',
      },
      stage: 'dormant',
      nutrition: 20,
      decay: 30,
      mutationCharge: 10,
      neglectTicks: 0,
      generationAge: 0,
      neighborIds: ['a'],
      quarantined: true,
      nutrientBias: 'growth',
      worldPos: { x: -2, y: 1.4, z: 1 },
    },
  ];

  const res = nourishAndEvolveSeeds(baseSeeds, { kind: 'hypocrisy', intensity: 22 }, { paradigmId: 'phage_symbiosis' });
  const a = res.seeds.find((s) => s.id === 'a')!;
  const b = res.seeds.find((s) => s.id === 'b')!;
  const c = res.seeds.find((s) => s.id === 'c')!;

  assert.equal(a.stage, 'rotting');
  assert.equal(b.stage, 'rotting');
  assert.equal(b.infectedFromId, 'a');
  assert.equal(c.stage, 'dormant');
  assert.equal(c.infectedFromId, undefined);
  assert.ok(deriveSeedSurfaceMemories(res.seeds).some((m) => m.kind === 'rot_blight'));

  // Pneumatic grid is immune to hypocrisy
  const immune = nourishAndEvolveSeeds(baseSeeds, { kind: 'hypocrisy', intensity: 25 }, { paradigmId: 'pneumatic_grid' });
  assert.equal(immune.seeds.find((s) => s.id === 'a')?.stage, 'dormant');

  // Quarantine heals rotting seed into kintsugi_healed memory
  const cleaned = interactWithSeed(res.seeds, 'a', 'quarantine');
  assert.equal(cleaned.seeds.find((s) => s.id === 'a')?.stage, 'dormant');
  assert.ok(deriveSeedSurfaceMemories(cleaned.seeds).some((m) => m.kind === 'kintsugi_healed'));
});

test('dynamic invention knockout seed spawns mutant D when detonated early', () => {
  const dyn = buildDynamicInventionSeed('paper', '造纸术', 2, 4);
  let seeds = plantSeedFromChoice(createInitialSeedEcosystem(null, 'earth0_baseline'), {
    epoch: 2,
    title: dyn.title,
    originChoice: dyn.originChoice,
    historicalEcho: dyn.historicalEcho,
    futureFruitTitle: dyn.futureFruitTitle,
    futureFruitDetail: dyn.futureFruitDetail,
    nutrientBias: 'paradigm',
    customSeed: dyn,
  });
  const det = interactWithSeed(seeds, dyn.id, 'detonate', { epoch: 3 });
  assert.ok(det.spawnedMutant);
  assert.equal(det.spawnedMutant?.title, '广场声纹共振碑');
  const counts = getSeedCounts(det.seeds);
  assert.ok(counts.mutated >= 1);
});
