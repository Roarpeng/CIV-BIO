import test from 'node:test';
import assert from 'node:assert/strict';
import { runBaselineSimulation } from '../engine/civBioEngine';
import { resolveMesoPowerProfile } from '../scene/speculumMirrorModel';
import {
  buildSovereignParallaxReport,
  decideAiStance,
  OLIGARCH_PROPOSALS_BY_ROUND,
  pickAiProposal,
  resolveSovereignRound,
  WITNESS_PROPOSALS_BY_ROUND,
} from './sovereignProtocolModel';

test('Sovereign Protocol AI envoy makes non-sycophantic stance decisions and respects veto budget', () => {
  const run = runBaselineSimulation(5);

  // Witness AI must veto absolute weapon when vetoes remain
  const absWeapon = OLIGARCH_PROPOSALS_BY_ROUND[2][0];
  assert.equal(
    decideAiStance({
      aiSeat: 'witness',
      aiVetoesLeft: 2,
      opponentProposal: absWeapon,
      roundIndex: 2,
      simulation: run,
      epoch: 4,
    }),
    'veto',
  );

  // When 0 vetoes remain, must ally
  assert.equal(
    decideAiStance({
      aiSeat: 'witness',
      aiVetoesLeft: 0,
      opponentProposal: absWeapon,
      roundIndex: 2,
      simulation: run,
      epoch: 4,
    }),
    'ally',
  );

  // AI picks valid proposals for both seats
  const aiOligarch = pickAiProposal({ seat: 'oligarch', roundIndex: 1, simulation: run, epoch: 3 });
  const aiWitness = pickAiProposal({ seat: 'witness', roundIndex: 1, simulation: run, epoch: 3 });
  assert.equal(aiOligarch.seat, 'oligarch');
  assert.equal(aiWitness.seat, 'witness');
});

test('resolveSovereignRound merges alliance patches, enforces vetoes, and stalemate clears patch', () => {
  const ol = OLIGARCH_PROPOSALS_BY_ROUND[0][0];
  const wi = WITNESS_PROPOSALS_BY_ROUND[0][0];

  const allied = resolveSovereignRound({
    roundIndex: 0,
    epoch: 2,
    oligarchProposal: ol,
    witnessProposal: wi,
    oligarchStance: 'ally',
    witnessStance: 'ally',
  });
  assert.equal(allied.outcomeTag, 'mutual_ally');
  assert.ok(allied.appliedPatch.fossil && allied.appliedPatch.bio_resin);

  const olVeto = resolveSovereignRound({
    roundIndex: 0,
    epoch: 2,
    oligarchProposal: ol,
    witnessProposal: wi,
    oligarchStance: 'veto',
    witnessStance: 'ally',
  });
  assert.equal(olVeto.outcomeTag, 'oligarch_veto');
  assert.ok(olVeto.appliedPatch.fossil && !olVeto.appliedPatch.bio_resin);

  const mutualVeto = resolveSovereignRound({
    roundIndex: 0,
    epoch: 2,
    oligarchProposal: ol,
    witnessProposal: wi,
    oligarchStance: 'veto',
    witnessStance: 'veto',
  });
  assert.equal(mutualVeto.outcomeTag, 'mutual_veto');
  assert.equal(Object.keys(mutualVeto.appliedPatch).length, 0);
});

test('buildSovereignParallaxReport classifies alliance vs zero-sum stalemate accurately', () => {
  const run = runBaselineSimulation(5);
  const meso = resolveMesoPowerProfile({
    run,
    overrides: {},
    epoch: 4,
    archStyleId: 'earth_e5_quantum_garden',
  });

  const allyReport = buildSovereignParallaxReport({
    history: [
      resolveSovereignRound({
        roundIndex: 0,
        epoch: 2,
        oligarchProposal: OLIGARCH_PROPOSALS_BY_ROUND[0][0],
        witnessProposal: WITNESS_PROPOSALS_BY_ROUND[0][0],
        oligarchStance: 'ally',
        witnessStance: 'ally',
      }),
      resolveSovereignRound({
        roundIndex: 1,
        epoch: 3,
        oligarchProposal: OLIGARCH_PROPOSALS_BY_ROUND[1][0],
        witnessProposal: WITNESS_PROPOSALS_BY_ROUND[1][0],
        oligarchStance: 'ally',
        witnessStance: 'ally',
      }),
      resolveSovereignRound({
        roundIndex: 2,
        epoch: 4,
        oligarchProposal: OLIGARCH_PROPOSALS_BY_ROUND[2][1],
        witnessProposal: WITNESS_PROPOSALS_BY_ROUND[2][0],
        oligarchStance: 'ally',
        witnessStance: 'ally',
      }),
    ],
    mesoPower: meso,
  });
  assert.equal(allyReport.rating, 'sovereign_alliance');
  assert.equal(allyReport.allianceCount, 3);

  const stalemateReport = buildSovereignParallaxReport({
    history: [
      resolveSovereignRound({
        roundIndex: 0,
        epoch: 2,
        oligarchProposal: OLIGARCH_PROPOSALS_BY_ROUND[0][0],
        witnessProposal: WITNESS_PROPOSALS_BY_ROUND[0][0],
        oligarchStance: 'veto',
        witnessStance: 'veto',
      }),
      resolveSovereignRound({
        roundIndex: 1,
        epoch: 3,
        oligarchProposal: OLIGARCH_PROPOSALS_BY_ROUND[1][0],
        witnessProposal: WITNESS_PROPOSALS_BY_ROUND[1][0],
        oligarchStance: 'veto',
        witnessStance: 'ally',
      }),
    ],
    mesoPower: meso,
  });
  assert.equal(stalemateReport.rating, 'zero_sum_stalemate');
  assert.equal(stalemateReport.vetoCount, 3);
});
