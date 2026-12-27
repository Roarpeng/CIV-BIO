import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateMirrorComment } from './mirrorNarratorEngine';

test('evaluateMirrorComment returns sharp tailored quips and records concrete evidence', () => {
  const glassRes = evaluateMirrorComment(
    { kind: 'gene_knockout', geneId: 'glass', geneName: '玻璃' },
    { epoch: 1, elapsedSec: 12.4, seq: 1 },
  );
  assert.equal(glassRes.tone, 'savage');
  assert.ok(glassRes.quip.includes('玻璃'));
  assert.ok(glassRes.evidence !== null);
  assert.equal(glassRes.evidence.category, 'control');

  const utilDive = evaluateMirrorComment(
    { kind: 'micro_dive_utilitarian', personaName: '沈衡', hesitationSec: 1.8 },
    { epoch: 3, elapsedSec: 65, seq: 2 },
  );
  assert.ok(utilDive.quip.includes('1.8s'));
  assert.ok(utilDive.quip.includes('沈衡'));
  assert.equal(utilDive.evidence?.category, 'cruelty');
  assert.equal(utilDive.evidence?.hesitationSec, 1.8);

  const hypocrisy = evaluateMirrorComment(
    { kind: 'blessing_spark', totalBlessings: 1, totalStrikes: 2 },
    { epoch: 4, elapsedSec: 80, seq: 3 },
  );
  assert.equal(hypocrisy.evidence?.category, 'hypocrisy');
  assert.ok(hypocrisy.quip.includes('打一巴掌'));

  const whisper = evaluateMirrorComment(
    { kind: 'whisper_sonar', totalWhispers: 1 },
    { epoch: 2, elapsedSec: 30, seq: 4 },
  );
  assert.equal(whisper.evidence, null);
});
