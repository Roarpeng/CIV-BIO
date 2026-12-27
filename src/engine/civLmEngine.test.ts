import assert from 'node:assert/strict';
import test from 'node:test';
import {
  adaptCivLmPlayerBias,
  compileNaturalPromptToWorldAction,
  createZeroPlayerBias,
  runCivLmForward,
  type CivLmEventRecord,
} from './civLmEngine';

test('CIV-LM causal self-attention weights are non-negative, normalized, and respect history length', () => {
  const history: CivLmEventRecord[] = [
    { epoch: 1, token: 'ERA_E1', label: '第一代·拓荒' },
    { epoch: 1, token: 'KO_SILICON', label: '禁硅片' },
    { epoch: 2, token: 'INJ_BIOCOMPUTE', label: '注入湿件算力' },
    { epoch: 3, token: 'ACT_EXPLORE', label: '大胆跨界试错' },
  ];
  const res = runCivLmForward(history, { turbulence: 0.6, deterministic: true });
  assert.equal(res.attentionLinks.length, history.length);
  let sum = 0;
  for (const link of res.attentionLinks) {
    assert.ok(link.weight >= 0 && link.weight <= 1);
    sum += link.weight;
  }
  assert.ok(Math.abs(sum - 1) < 0.02, `expected attention sum ~1, got ${sum}`);
  assert.ok(res.topAttribution);
  assert.match(res.attributionSummary, /CIV-LM 注意力/);
  assert.match(res.modelSignature, /16d\/2h/);
});

test('CIV-LM assigns elevated mutation/backlash probabilities after knockout sequences', () => {
  const history: CivLmEventRecord[] = [
    { epoch: 1, token: 'KO_SILICON', label: '禁硅片' },
    { epoch: 2, token: 'INJ_BIOCOMPUTE', label: '注入湿件算力' },
    { epoch: 3, token: 'OUT_MUTATE_D', label: '随机跨轴突变 D' },
    { epoch: 4, token: 'ACT_EXPLORE', label: '大胆跨界试错' },
  ];
  const res = runCivLmForward(history, { turbulence: 0.8, seed: 1234 });
  assert.ok(res.probabilities.OUT_MUTATE_D > 0.08);
  assert.ok(res.probabilities.OUT_BACKLASH_A > 0.12);
  let pSum = 0;
  for (const p of Object.values(res.probabilities)) pSum += p;
  assert.ok(Math.abs(pSum - 1) < 0.02);
});

test('CIV-LM online Hebbian player bias adapts and shifts forward logits', () => {
  const baseBias = createZeroPlayerBias();
  const history: CivLmEventRecord[] = [
    { epoch: 1, token: 'ERA_E1', label: '第一代·拓荒' },
    { epoch: 2, token: 'ACT_SHORTCUT', label: '偷懒走捷径' },
  ];
  const before = runCivLmForward(history, { playerBias: baseBias, deterministic: true });

  let adapted = baseBias;
  for (let i = 0; i < 6; i += 1) {
    adapted = adaptCivLmPlayerBias(adapted, 'ACT_CRACKDOWN', 0.18);
  }
  const after = runCivLmForward(history, { playerBias: adapted, deterministic: true });
  assert.notEqual(
    before.probabilities.OUT_ROT_CONTAGION,
    after.probabilities.OUT_ROT_CONTAGION,
  );
  assert.ok(adapted[0] > 0.2, 'order rigidity bias should increase after repeated crackdowns');
});

test('compileNaturalPromptToWorldAction translates free Chinese prompts into gene patches and whispers', () => {
  const silicon = compileNaturalPromptToWorldAction('废掉硅片改用发酵池算账', { epoch: 2 });
  assert.equal(silicon.genePatch.silicon?.mode, 'knocked_out');
  assert.equal(silicon.genePatch.biocompute?.mode, 'injected');
  assert.ok(silicon.citizenWhispers.length >= 2);
  assert.equal(silicon.nextChoices.length, 3);
  assert.equal(silicon.isKnockout?.geneId, 'silicon');

  const paper = compileNaturalPromptToWorldAction('烧掉造纸厂，把契约刻在发光水晶上', { epoch: 1 });
  assert.equal(paper.genePatch.paper?.mode, 'knocked_out');
  assert.equal(paper.genePatch.memory_crystal?.mode, 'injected');

  const kind = compileNaturalPromptToWorldAction('把图纸公开贴到菜市场，帮帮街角居民', { epoch: 3 });
  assert.equal(kind.nutrientKind, 'empathy');
  assert.ok(kind.tokens.includes('ACT_KINDNESS'));

  const crack = compileNaturalPromptToWorldAction('铁腕镇压所有反对的声音', { epoch: 4 });
  assert.equal(crack.nutrientKind, 'stress');
  assert.ok(crack.tokens.includes('ACT_CRACKDOWN'));
});
