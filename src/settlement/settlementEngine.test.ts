import assert from 'node:assert/strict';
import test from 'node:test';
import {
  COLD_SNAP_DURATION_SEC,
  advanceSettlementGeneration,
  applySettlementTool,
  buildSettlementEpiphany,
  createInitialSettlementState,
  getAdvanceBlockReason,
  getTileHoverLabel,
  isToolAvailable,
  recomputeSettlementFields,
  rewindSettlementToGeneration,
  setCitizenLiveSpeech,
  stepSettlementTick,
} from './settlementEngine';

test('Settlement engine starts with warm kiln, starter vaults, humble unspoiled moss label and hides counterfactual tools in bowl_sky', () => {
  const s = createInitialSettlementState({
    playerName: '沈元',
    playerRole: '掌灶人',
    playerMotto: '先活过今晚再说',
  });
  assert.equal(s.generation, 1);
  assert.equal(s.scenarioId, 'bowl_sky');
  assert.equal(s.mossCount, 1);
  assert.equal(s.kilnLit, true);
  assert.equal(s.litKilnCount, 1);
  assert.ok(s.tiles[6][6].temperature > s.ambientTemp + 20);
  assert.ok(s.coldSnapPeakTemp >= -34 && s.coldSnapPeakTemp <= -28);

  // Anti-spoiler check: moss tooltip must NOT reveal Mutation D before Act 3
  const hover = getTileHoverLabel(s.tiles[7][7], s.mossUnlockedMutationD);
  assert.doesNotMatch(hover, /突变|伏笔|未来|发光叶膜/);
  assert.match(hover, /湿苔/);

  // Counterfactual tools and later-gen tools stay hidden in Gen 1 bowl_sky
  assert.equal(isToolAvailable(s, 'market_stall'), false);
  assert.equal(isToolAvailable(s, 'crystal_pillar'), false);
  assert.equal(isToolAvailable(s, 'pneumatic_pipe'), false);
  assert.equal(isToolAvailable(s, 'lime_brush'), false);
  assert.equal(isToolAvailable(s, 'bio_leaf_dome'), false);

  // Gen 1 citizens inspecting moss must NOT mention lime-brushing ("刷掉")
  s.wood = 80;
  s.clay = 80;
  for (let i = 0; i < 80; i += 1) {
    stepSettlementTick(s, 0.1);
  }
  for (const c of s.citizens) {
    assert.doesNotMatch(c.thought, /刷掉|生石灰/);
  }
});

test('Building 6-8 clay vaults around hearth drops core living-zone citySkyRatio below 25%', () => {
  const s = createInitialSettlementState();
  s.wood = 100;
  s.clay = 100;
  const initialSky = s.citySkyRatio;
  assert.equal(applySettlementTool(s, 5, 5, 'clay_vault').ok, true);
  assert.equal(applySettlementTool(s, 5, 6, 'clay_vault').ok, true);
  assert.ok(s.citySkyRatio < initialSky);
  assert.equal(s.tiles[5][5].skyOpen, 0);
  assert.ok(s.tiles[5][5].temperature > s.ambientTemp);

  // Fill remaining 3x3 ring around kiln (6,6) -> total 8 vaults surrounding kiln
  assert.equal(applySettlementTool(s, 5, 7, 'clay_vault').ok, true);
  assert.equal(applySettlementTool(s, 6, 5, 'clay_vault').ok, true);
  assert.equal(applySettlementTool(s, 7, 5, 'clay_vault').ok, true);
  assert.equal(applySettlementTool(s, 7, 7, 'clay_vault').ok, true);
  assert.ok(s.citySkyRatio < 0.25, `Expected citySkyRatio < 0.25, got ${s.citySkyRatio}`);
});

test('buildSettlementEpiphany never outputs contradictory "只剩 95%" when skyPct >= 65%', () => {
  const s = createInitialSettlementState({ playerName: '周元', playerMotto: '效率第一' });
  // Accept A' tower without building extra vaults so citySkyRatio stays high (>= 65%)
  advanceSettlementGeneration(s, { force: true }); // Gen 2
  advanceSettlementGeneration(s, { force: true }); // Gen 3
  advanceSettlementGeneration(s, { force: true }); // Gen 4
  const stake = s.tiles.flat().find((t) => t.kind === 'a_prime_stake');
  assert.ok(stake);
  s.wood = 50;
  s.clay = 50;
  assert.equal(applySettlementTool(s, stake!.x, stake!.y, 'a_prime_tower').ok, true);
  advanceSettlementGeneration(s, { force: true }); // Gen 5
  recomputeSettlementFields(s);
  assert.ok(s.citySkyRatio >= 0.65);

  const ep = buildSettlementEpiphany(s);
  assert.equal(ep.verdict, 'converged');
  assert.doesNotMatch(ep.descendantWords, /天空只剩\s*\d+%/);
  assert.match(ep.descendantWords, /仍留着/);

  // Now enclose the kiln tightly and verify "只剩" appears accurately when skyPct < 35%
  s.wood = 100;
  s.clay = 100;
  for (const [x, y] of [[5, 5], [5, 6], [5, 7], [6, 5], [7, 5], [7, 7]]) {
    applySettlementTool(s, x, y, 'clay_vault');
  }
  recomputeSettlementFields(s);
  assert.ok(s.citySkyRatio < 0.35);
  const tightEp = buildSettlementEpiphany(s);
  assert.match(tightEp.descendantWords, /天空只剩/);
});

test('setCitizenLiveSpeech persists spoken line into citizen.thought after bubble expires', () => {
  const s = createInitialSettlementState();
  const c = s.citizens[0];
  setCitizenLiveSpeech(c, '。，昨晚的风差点把窑门掀翻！', s.totalElapsedSec, 'warn', 8);
  assert.equal(c.bubbleText, '昨晚的风差点把窑门掀翻！');
  assert.equal(c.thought, '昨晚的风差点把窑门掀翻！');

  // Advance past 8 seconds
  for (let i = 0; i < 95; i += 1) {
    stepSettlementTick(s, 0.1);
  }
  assert.equal(c.bubbleText, null);
  assert.equal(c.thought, '昨晚的风差点把窑门掀翻！');
});

test('Cold snap 35s gate, speed 2x, kiln extinguishment at wood=0 and relight at wood>=4', () => {
  const s = createInitialSettlementState();
  s.speed = 2;
  assert.equal(s.coldSnapProgress, 0);
  assert.equal(s.coldSnapSurvived, false);
  assert.equal(s.canAdvanceGeneration, false);
  assert.ok(getAdvanceBlockReason(s)?.includes('寒潮峰值未过'));

  // Attempting to advance without force is blocked
  advanceSettlementGeneration(s);
  assert.equal(s.generation, 1);

  // Run halfway through cold snap (at speed 2, 0.1*2=0.2s per tick -> 100 ticks = 20s)
  let minTempSeen = 0;
  for (let i = 0; i < 100; i += 1) {
    stepSettlementTick(s, 0.1);
    minTempSeen = Math.min(minTempSeen, s.ambientTemp);
  }
  assert.ok(s.coldSnapProgress > 0.5 && s.coldSnapProgress < 1);
  assert.ok(minTempSeen <= -27, `Expected cold snap drop <= -27°C, got ${minTempSeen}`);
  assert.equal(s.canAdvanceGeneration, false);

  // Exhaust wood -> kiln must extinguish and emit crisis event
  const kilnTempBeforeOut = s.tiles[6][6].temperature;
  s.wood = 0;
  stepSettlementTick(s, 0.1);
  assert.equal(s.kilnLit, false);
  assert.equal(s.litKilnCount, 0);
  assert.equal(s.tiles[6][6].lit, false);
  assert.ok(kilnTempBeforeOut - s.tiles[6][6].temperature >= 20, `Expected sharp kiln temp drop: ${kilnTempBeforeOut} -> ${s.tiles[6][6].temperature}`);
  assert.ok(s.tiles[6][6].temperature <= Math.round(s.ambientTemp) + 4);
  assert.equal(s.lastCrisisEvent?.kind, 'kiln_out');

  // Finish the remaining cold snap seconds -> still blocked while kiln is unlit
  for (let i = 0; i < 100; i += 1) {
    s.wood = 0;
    stepSettlementTick(s, 0.1);
  }
  assert.ok(s.genElapsedSec >= COLD_SNAP_DURATION_SEC);
  assert.equal(s.coldSnapSurvived, true);
  assert.equal(s.canAdvanceGeneration, false);
  assert.ok(getAdvanceBlockReason(s)?.includes('火窑熄灭'));

  // Refill wood to 4 -> kiln relights automatically
  s.wood = 4;
  stepSettlementTick(s, 0.1);
  assert.equal(s.kilnLit, true);
  assert.equal(s.litKilnCount, 1);

  // While majority collapsed from the long blackout, working ratio < 60% still blocks advancing
  assert.equal(s.canAdvanceGeneration, false);
  assert.ok(getAdvanceBlockReason(s)?.includes('可干活居民不足 60%'));

  // Rescue / warm citizens back up -> gate unlocks!
  for (const c of s.citizens) {
    c.warmth = 40;
    c.downed = false;
    c.frostbitten = false;
  }
  stepSettlementTick(s, 0.1);
  assert.equal(s.canAdvanceGeneration, true);
  assert.equal(getAdvanceBlockReason(s), null);

  advanceSettlementGeneration(s);
  assert.equal(s.generation, 2);
});

test('Frostbite, collapse (downed), and rescue via placing warm structure nearby', () => {
  const s = createInitialSettlementState();
  s.wood = 0;
  s.clay = 40;
  // Move citizen to exposed cold open snow tile and drop warmth
  const c = s.citizens[0];
  c.x = 9;
  c.y = 9;
  c.targetX = 9;
  c.targetY = 9;
  c.warmth = 4;
  stepSettlementTick(s, 0.1);
  assert.equal(c.frostbitten, true);
  assert.equal(s.lastCrisisEvent?.kind, 'frostbite');

  // Sustain freezing exposure past 4s -> citizen collapses
  for (let i = 0; i < 55; i += 1) {
    c.warmth = 4;
    s.wood = 0;
    stepSettlementTick(s, 0.1);
  }
  assert.equal(c.downed, true);
  assert.ok(s.downedCount >= 1);

  // Rescue: place a clay_vault right under/beside the citizen and warm up
  s.wood = 20;
  s.clay = 20;
  c.x = 9;
  c.y = 9;
  assert.equal(applySettlementTool(s, 9, 9, 'clay_vault').ok, true);
  c.warmth = 24;
  stepSettlementTick(s, 0.1);
  assert.equal(c.downed, false);
});

test('segregation_wall physically blocks heat flow, movement, triggers protest and outer rot_spore', () => {
  const s = createInitialSettlementState();
  s.wood = 50;
  s.clay = 80;
  // Measure temperature at (8, 6) before wall
  const beforeTemp = s.tiles[6][8].temperature;

  // Build sealed wall ring separating east outer zone from kiln (6,6)
  for (const [x, y] of [[7, 5], [7, 6], [7, 7]]) {
    if (s.tiles[y][x].kind !== 'snow' && s.tiles[y][x].kind !== 'moss_patch') {
      applySettlementTool(s, x, y, 'demolish');
    }
    assert.equal(applySettlementTool(s, x, y, 'segregation_wall').ok, true);
  }
  const afterTemp = s.tiles[6][8].temperature;
  assert.ok(afterTemp < beforeTemp - 4, `Expected wall to block heat: ${beforeTemp} -> ${afterTemp}`);

  // Place citizen directly behind wall and aim straight through wall into kiln
  const c = s.citizens[2];
  c.x = 8.0;
  c.y = 6.0;
  c.targetX = 6.0;
  c.targetY = 6.0;
  c.warmth = 80;
  stepSettlementTick(s, 0.1);
  assert.ok(Math.round(c.x) !== 7 || Math.round(c.y) !== 6, 'Citizen must not walk onto wall tile');
  assert.equal(c.protesting, true);
  assert.equal(c.task, 'protest');

  // Tick enough time for protest spore timer to spawn rot_spore outside the wall
  s.protestSporeTimer = 0.05;
  stepSettlementTick(s, 0.1);
  assert.ok(s.rotCount >= 1, 'Expected protesting citizens to spawn rot_spore');
  assert.equal(s.lastCrisisEvent?.kind, 'rot_spread');
});

test('rot_spore spreads to neighbor tiles and is purified by lime_brush or sky_corridor', () => {
  const s = createInitialSettlementState({ scenarioId: 'no_money_bazaar' });
  const initialRot = s.rotCount;
  assert.equal(initialRot, 1);

  // Locate starter rot_spore at (7, 4)
  const spore = s.tiles[4][7];
  assert.equal(spore.kind, 'rot_spore');
  spore.sporeCharge = 0.99;
  spore.dormant = false;
  for (let i = 0; i < 6; i += 1) {
    stepSettlementTick(s, 0.1);
  }
  assert.ok(s.rotCount >= 2, 'Active rot_spore should spread to neighbor');

  // Purify original spore with lime_brush (enabled from Gen 1 in counterfactual mode)
  assert.equal(applySettlementTool(s, 7, 4, 'lime_brush').ok, true);
  assert.equal(s.tiles[4][7].kind, 'lime_washed');

  // Purify the newly spread spore with adjacent sky_corridor
  const remaining = s.tiles.flat().find((t) => t.kind === 'rot_spore');
  assert.ok(remaining);
  assert.equal(applySettlementTool(s, remaining!.x, remaining!.y, 'sky_corridor').ok, true);
  assert.equal(s.tiles[remaining!.y][remaining!.x].kind, 'sky_corridor');
});

test('Cross-axis emergent mutations and counterfactual scenarios work cleanly', () => {
  // 1) no_money_bazaar: market_stall + sky_corridor -> emerges crystal_pillar
  const bazaar = createInitialSettlementState({ scenarioId: 'no_money_bazaar' });
  assert.equal(isToolAvailable(bazaar, 'market_stall'), true);
  assert.equal(isToolAvailable(bazaar, 'crystal_pillar'), true);
  assert.equal(isToolAvailable(bazaar, 'pneumatic_pipe'), false);
  // Starter already has market_stall at (5,6) and (7,6), sky_corridor at (6,5) -> place sky_corridor at (5,5) adjacent to market_stall (5,6)
  assert.equal(applySettlementTool(bazaar, 5, 5, 'sky_corridor').ok, true);
  assert.ok(bazaar.crystalPillarCount >= 1, 'Expected market_stall + sky_corridor to emerge crystal_pillar');

  // 2) no_fossil_pneumatic: pneumatic pipes conduct kiln heat outward
  const pneu = createInitialSettlementState({ scenarioId: 'no_fossil_pneumatic' });
  assert.equal(isToolAvailable(pneu, 'pneumatic_pipe'), true);
  assert.equal(pneu.tiles[4][6].glow, 1, 'Pipe chain connected to kiln should be pressurized');
  assert.ok(pneu.tiles[3][6].temperature > pneu.ambientTemp + 8, 'Pressurized pipe should heat remote tile');

  // Moss + pneumatic_pipe in non-story sandbox unlocks Mutation D
  assert.equal(applySettlementTool(pneu, 7, 7, 'clay_vault').ok, true); // replace starter moss? No, test beside moss!
  const custom = createInitialSettlementState({ scenarioId: 'custom', customThing: '玻璃窗' });
  assert.equal(custom.customThing, '玻璃窗');
  assert.equal(isToolAvailable(custom, 'market_stall'), true);
  assert.equal(isToolAvailable(custom, 'pneumatic_pipe'), true);
  assert.equal(isToolAvailable(custom, 'crystal_pillar'), true);
  // Starter has moss_patch at (7,7) adjacent to clay_vault at (7,6) -> tick triggers cross-axis Mutation D
  custom.crossAxisTimer = 0.05;
  stepSettlementTick(custom, 0.1);
  assert.equal(custom.mossUnlockedMutationD, true);
});

test('Surviving moss triggers Mutation D in Gen 3, unlocking bio_leaf_dome and breakthrough epiphany', () => {
  const s = createInitialSettlementState({ playerName: '沈元', playerMotto: '先活过今晚再说' });
  advanceSettlementGeneration(s, { force: true }); // Gen 2
  assert.equal(s.tiles[6][7].ancient, true);
  assert.ok(s.mossCount >= 1);

  advanceSettlementGeneration(s, { force: true }); // Gen 3
  for (let i = 0; i < 45; i += 1) stepSettlementTick(s, 0.1);
  assert.equal(s.xiaoheSpoke, true);
  assert.equal(s.mossUnlockedMutationD, true);

  // Player can now place glowing leaf dome
  const res = applySettlementTool(s, 5, 5, 'bio_leaf_dome');
  assert.equal(res.ok, true);
  assert.equal(s.tiles[5][5].skyOpen, 1);

  advanceSettlementGeneration(s, { force: true }); // Gen 4
  assert.equal(s.aPrimeStakePlaced, true);
  const envoy = s.citizens.find((c) => c.isEnvoy);
  assert.ok(envoy?.bubbleText?.includes('先活过今晚再说'));

  // Demolish the A-prime stake
  const stake = s.tiles.flat().find((t) => t.kind === 'a_prime_stake');
  assert.ok(stake);
  assert.equal(applySettlementTool(s, stake!.x, stake!.y, 'demolish').ok, true);
  assert.equal(s.aPrimeDemolished, true);

  advanceSettlementGeneration(s, { force: true }); // Gen 5
  const ep = buildSettlementEpiphany(s);
  assert.equal(ep.verdict, 'breakthrough');
  assert.equal(ep.descendantName, '沈余');
});

test('Lime-brushing all moss in Gen 2 prevents Mutation D in Gen 3 and supports exact rewind', () => {
  const s = createInitialSettlementState({ playerName: '林元', playerMotto: '干净最重要' });
  advanceSettlementGeneration(s, { force: true }); // Gen 2

  // Brush every moss tile clean
  for (const row of s.tiles) {
    for (const tile of row) {
      if (tile.kind === 'moss_patch') {
        assert.equal(applySettlementTool(s, tile.x, tile.y, 'lime_brush').ok, true);
      }
    }
  }
  assert.equal(s.mossCount, 0);
  assert.equal(s.mossEverPurgedAll, true);

  advanceSettlementGeneration(s, { force: true }); // Gen 3
  for (let i = 0; i < 50; i += 1) stepSettlementTick(s, 0.1);
  assert.equal(s.xiaoheSpoke, true);
  assert.equal(s.mossUnlockedMutationD, false);
  assert.equal(applySettlementTool(s, 5, 5, 'bio_leaf_dome').ok, false);

  // Rewind back to Gen 2 restores the moss!
  assert.equal(rewindSettlementToGeneration(s, 2), true);
  assert.equal(s.generation, 2);
  assert.ok(s.mossCount >= 1);
  assert.equal(s.mossEverPurgedAll, false);
});
