import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceTrialEpoch,
  canAdvanceTrialEpoch,
  createTrialRunState,
  markTrialDispatchResolved,
  TRIAL_SCENARIOS,
} from './trialRunEngine';

test('TRIAL_SCENARIOS defines 6 rich Roguelike curse scenarios', () => {
  assert.equal(TRIAL_SCENARIOS.length, 6);
  const ids = new Set(TRIAL_SCENARIOS.map((s) => s.id));
  assert.equal(ids.size, 6);
});

test('TrialRunState enforces 1 dispatch per epoch, triggers E2/E4 micro-dives, and ends in verdict at E5', () => {
  let state = createTrialRunState('trial_996', 1000);
  assert.equal(canAdvanceTrialEpoch(state), false);

  state = markTrialDispatchResolved(state);
  assert.equal(canAdvanceTrialEpoch(state), true);

  // E1 -> E2 triggers micro-dive
  const step2 = advanceTrialEpoch(state);
  assert.equal(step2.nextState.currentEpoch, 2);
  assert.equal(step2.shouldTriggerMicroDive, true);
  assert.equal(step2.shouldOpenVerdict, false);

  // E2 -> E3
  state = markTrialDispatchResolved(step2.nextState);
  const step3 = advanceTrialEpoch(state);
  assert.equal(step3.nextState.currentEpoch, 3);
  assert.equal(step3.shouldTriggerMicroDive, false);

  // E3 -> E4 triggers micro-dive
  state = markTrialDispatchResolved(step3.nextState);
  const step4 = advanceTrialEpoch(state);
  assert.equal(step4.nextState.currentEpoch, 4);
  assert.equal(step4.shouldTriggerMicroDive, true);

  // E4 -> E5
  state = markTrialDispatchResolved(step4.nextState);
  const step5 = advanceTrialEpoch(state);
  assert.equal(step5.nextState.currentEpoch, 5);
  assert.equal(step5.shouldOpenVerdict, false);

  // E5 -> Verdict
  state = markTrialDispatchResolved(step5.nextState);
  const end = advanceTrialEpoch(state);
  assert.equal(end.nextState.completed, true);
  assert.equal(end.shouldOpenVerdict, true);
});
