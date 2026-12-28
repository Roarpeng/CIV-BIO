import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceSettlementGeneration,
  applySettlementTool,
  buildSettlementEpiphany,
  createInitialSettlementState,
  getTileHoverLabel,
  stepSettlementTick,
  rewindSettlementToGeneration,
} from './settlementEngine';

test('Settlement engine starts with warm kiln, starter vaults, humble unspoiled moss label', () => {
  const s = createInitialSettlementState({
    playerName: '沈元',
    playerRole: '掌灶人',
    playerMotto: '先活过今晚再说',
  });
  assert.equal(s.generation, 1);
  assert.equal(s.mossCount, 1);
  assert.ok(s.tiles[6][6].temperature > s.ambientTemp + 20);

  // Anti-spoiler check: moss tooltip must NOT reveal Mutation D before Act 3
  const hover = getTileHoverLabel(s.tiles[7][7], s.mossUnlockedMutationD);
  assert.doesNotMatch(hover, /突变|伏笔|未来|发光叶膜/);
  assert.match(hover, /湿苔/);
});

test('Building clay vaults physically reduces citySkyRatio and raises warmth', () => {
  const s = createInitialSettlementState();
  const initialSky = s.citySkyRatio;
  assert.equal(applySettlementTool(s, 5, 5, 'clay_vault').ok, true);
  assert.equal(applySettlementTool(s, 5, 6, 'clay_vault').ok, true);
  assert.ok(s.citySkyRatio < initialSky);
  assert.equal(s.tiles[5][5].skyOpen, 0);
  assert.ok(s.tiles[5][5].temperature > s.ambientTemp);
});

test('Surviving moss triggers Mutation D in Gen 3, unlocking bio_leaf_dome and breakthrough epiphany', () => {
  const s = createInitialSettlementState({ playerName: '沈元', playerMotto: '先活过今晚再说' });
  advanceSettlementGeneration(s); // Gen 2
  assert.equal(s.tiles[6][7].ancient, true);
  assert.ok(s.mossCount >= 1);

  advanceSettlementGeneration(s); // Gen 3
  for (let i = 0; i < 45; i += 1) stepSettlementTick(s, 0.1);
  assert.equal(s.xiaoheSpoke, true);
  assert.equal(s.mossUnlockedMutationD, true);

  // Player can now place glowing leaf dome
  const res = applySettlementTool(s, 5, 5, 'bio_leaf_dome');
  assert.equal(res.ok, true);
  assert.equal(s.tiles[5][5].skyOpen, 1);

  advanceSettlementGeneration(s); // Gen 4
  assert.equal(s.aPrimeStakePlaced, true);
  const envoy = s.citizens.find((c) => c.isEnvoy);
  assert.ok(envoy?.bubbleText?.includes('先活过今晚再说'));

  // Demolish the A-prime stake
  const stake = s.tiles.flat().find((t) => t.kind === 'a_prime_stake');
  assert.ok(stake);
  assert.equal(applySettlementTool(s, stake!.x, stake!.y, 'demolish').ok, true);
  assert.equal(s.aPrimeDemolished, true);

  advanceSettlementGeneration(s); // Gen 5
  const ep = buildSettlementEpiphany(s);
  assert.equal(ep.verdict, 'breakthrough');
  assert.equal(ep.descendantName, '沈余');
});

test('Lime-brushing all moss in Gen 2 prevents Mutation D in Gen 3 and supports exact rewind', () => {
  const s = createInitialSettlementState({ playerName: '林元', playerMotto: '干净最重要' });
  advanceSettlementGeneration(s); // Gen 2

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

  advanceSettlementGeneration(s); // Gen 3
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
