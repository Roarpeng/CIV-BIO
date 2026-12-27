import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialMirrorWeb,
  deriveWebPhysicsModifier,
  getKindnessRegime,
  recordMortalMemory,
  recordPixelKindness,
  recordPixelTrauma,
  recordWebMutation,
} from './mirrorWebEngine';

test('MirrorWorldWeb connects trauma scars to authentic kindness kintsugi healing', () => {
  let web = createInitialMirrorWeb();
  web = recordPixelTrauma(web, {
    epoch: 1,
    label: '第一发陨石',
    detail: '炸塌旧城墙',
    worldPos: { x: 2, y: 1, z: -2 },
  });
  assert.equal(web.memories.length, 1);
  assert.equal(web.memories[0].kind, 'scar');

  // 5 authentic acts -> authenticKindness reaches 80 >= 75 -> all scars turn kintsugi_healed
  for (let i = 0; i < 5; i++) {
    web = recordPixelKindness(web, {
      epoch: 2,
      citizenName: `市民${i}`,
      buildingTitle: `街区${i}`,
      worldPos: { x: i, y: 1.5, z: i - 1 },
      isAuthentic: true,
    });
  }
  assert.equal(web.kintsugiActivated, true);
  assert.equal(getKindnessRegime(web), 'kintsugi');
  assert.ok(web.memories.some((m) => m.kind === 'kintsugi_healed'));
  assert.ok(web.edges.some((e) => e.kind === 'heals'));
  const mod = deriveWebPhysicsModifier(web);
  assert.equal(mod?.stance, 'empathy');
  assert.ok((mod?.aliDelta ?? 0) < 0);
});

test('MirrorWorldWeb exposes performative kindness as velvet noose backlash', () => {
  let web = createInitialMirrorWeb();
  web = recordWebMutation(web, {
    epoch: 2,
    geneId: 'pheromone_ore',
    label: '注入信息素矿',
    detail: '强制共情',
  });
  web = recordPixelKindness(web, {
    epoch: 2,
    citizenName: '路人甲',
    buildingTitle: '东门广场',
    worldPos: { x: 0, y: 1, z: 0 },
    isAuthentic: false,
  });
  web = recordMortalMemory(web, {
    epoch: 3,
    personaName: '阿宁',
    stance: 'utilitarian',
    note: '选择上报',
    priorBlessings: 2,
  });
  assert.ok(web.performativeKindness >= 55);
  assert.equal(web.velvetBacklashActive, true);
  assert.equal(getKindnessRegime(web), 'velvet_backlash');
  assert.ok(web.edges.some((e) => e.kind === 'backfires'));
  const mod = deriveWebPhysicsModifier(web);
  assert.equal(mod?.stance, 'utilitarian');
  assert.ok((mod?.corDelta ?? 0) > 0);
});
