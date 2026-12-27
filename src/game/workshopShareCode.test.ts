import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeWorkshopShareCode,
  encodeWorkshopShareCode,
} from './workshopShareCode';

test('workshopShareCode round-trips Chinese titles, monopoly overrides, and seeds cleanly', () => {
  const code = encodeWorkshopShareCode({
    title: '主播地狱996局',
    seed: 7788,
    stochasticEnabled: true,
    overrides: {
      glass: { mode: 'knocked_out' },
      fossil: { mode: 'default', distribution: 'monopoly' },
      superconductor: { mode: 'injected', epoch: 2 },
    },
  });
  assert.ok(code.startsWith('SPECULUM1:'));

  const decoded = decodeWorkshopShareCode(code);
  assert.ok(decoded !== null);
  assert.equal(decoded.title, '主播地狱996局');
  assert.equal(decoded.seed, 7788);
  assert.equal(decoded.stochasticEnabled, true);
  assert.equal(decoded.overrides.glass.mode, 'knocked_out');
  assert.equal(decoded.overrides.fossil.distribution, 'monopoly');
  assert.equal(decoded.overrides.superconductor.mode, 'injected');
});

test('decodeWorkshopShareCode safely rejects corrupted or foreign strings', () => {
  assert.equal(decodeWorkshopShareCode(''), null);
  assert.equal(decodeWorkshopShareCode('INVALID:abc'), null);
  assert.equal(decodeWorkshopShareCode('SPECULUM1:!!!not-base64!!!'), null);
});
