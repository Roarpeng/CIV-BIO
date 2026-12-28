import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyBowlSkyChoice,
  BOWL_SKY_CONTROLLING_IDEA,
  buildBowlSkyEpiphany,
  createBowlSkyStoryState,
  getBowlSkyActScene,
} from './bowlSkyStoryEngine';

test('Bowl-Sky breakthrough path preserves moss through Act 1-2, erupts Mutation D in Act 3, refuses A-prime in Act 4', () => {
  let state = createBowlSkyStoryState({
    playerName: '沈元',
    playerRole: '掌灶人',
    playerMotto: '先活过今晚再说',
  });

  // Act 1: keep moss
  const act1 = getBowlSkyActScene(state);
  assert.equal(act1.protagonistName, '沈元');
  assert.equal(act1.title, '寒冬权宜');
  state = applyBowlSkyChoice(state, act1.choices[0]);
  assert.equal(state.currentAct, 2);
  assert.equal(state.mossStatus, 'intact');

  // Act 2: spare moss
  const act2 = getBowlSkyActScene(state);
  assert.equal(act2.protagonistName, '沈青');
  state = applyBowlSkyChoice(state, act2.choices[0]);
  assert.equal(state.currentAct, 3);
  assert.equal(state.mossStatus, 'intact');

  // Act 3: Xiaohe quote + Mutation D choices
  const act3 = getBowlSkyActScene(state);
  assert.equal(act3.protagonistName, '沈明');
  assert.match(act3.narrative, /小禾/);
  assert.match(act3.narrative, /碗口大/);
  assert.equal(act3.deadEndAlert, undefined);
  assert.equal(act3.choices[0].mossEffect, 'mutate_d');
  state = applyBowlSkyChoice(state, act3.choices[0]);
  assert.equal(state.mossStatus, 'mutated_d');
  assert.equal(state.currentAct, 4);

  // Act 4: verbatim player motto boomerang + refuse A-prime
  const act4 = getBowlSkyActScene(state);
  assert.equal(act4.protagonistName, '沈渡');
  assert.match(act4.narrative, /先活过今晚再说/);
  state = applyBowlSkyChoice(state, act4.choices[1]);
  assert.equal(state.currentAct, 5);
  assert.equal(state.completed, true);
  assert.equal(state.aPrimeAccepted, false);

  const epiphany = buildBowlSkyEpiphany(state);
  assert.equal(epiphany.verdict, 'breakthrough');
  assert.equal(epiphany.descendantName, '沈余');
  assert.equal(epiphany.controllingIdea, BOWL_SKY_CONTROLLING_IDEA);
  assert.equal(epiphany.memoirLines.length, 4);
});

test('Bowl-Sky rational lime purge in Act 2 leads to spotless dead end in Act 3 and convergence when A-prime accepted', () => {
  let state = createBowlSkyStoryState({
    playerName: '林元',
    playerRole: '老陶匠',
    playerMotto: '干净安稳最重要',
  });

  // Act 1 keep -> Act 2 purge
  state = applyBowlSkyChoice(state, getBowlSkyActScene(state).choices[0]);
  const act2 = getBowlSkyActScene(state);
  state = applyBowlSkyChoice(state, act2.choices[1]); // lime purge
  assert.equal(state.mossStatus, 'purged');

  // Act 3 dead end alert
  const act3 = getBowlSkyActScene(state);
  assert.equal(act3.deadEndAlert, true);
  assert.match(act3.title, /死局/);
  state = applyBowlSkyChoice(state, act3.choices[0]);

  // Act 4 quotes custom motto & accepts A-prime
  const act4 = getBowlSkyActScene(state);
  assert.match(act4.narrative, /干净安稳最重要/);
  state = applyBowlSkyChoice(state, act4.choices[0]);

  const epiphany = buildBowlSkyEpiphany(state);
  assert.equal(epiphany.verdict, 'converged');
  assert.match(epiphany.descendantWords, /干净安稳最重要/);
});

test('Bowl-Sky trimmed moss in Act 2 still survives to trigger Mutation D in Act 3', () => {
  let state = createBowlSkyStoryState({ playerName: '顾元' });
  state = applyBowlSkyChoice(state, getBowlSkyActScene(state).choices[1]); // trim
  assert.equal(state.mossStatus, 'trimmed');
  state = applyBowlSkyChoice(state, getBowlSkyActScene(state).choices[2]); // trim sample
  assert.equal(state.mossStatus, 'trimmed');

  const act3 = getBowlSkyActScene(state);
  assert.equal(act3.deadEndAlert, undefined);
  assert.equal(act3.choices[0].mossEffect, 'mutate_d');
});
