import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialSeedEcosystem, synthesizeParticipantPersona } from '../engine/livingSeedEngine';
import { createInitialMirrorWeb } from '../engine/mirrorWebEngine';
import {
  clearRunSnapshot,
  loadRunSnapshot,
  loadUserSettings,
  parseLocalDirectorJson,
  RUN_SAVE_KEY,
  saveRunSnapshot,
  saveUserSettings,
  splitCitizenWhisper,
  type RunSaveSnapshot,
} from './saveSystem';
import { listUnlockedSteamAchievements, STEAM_ACHIEVEMENT_MAP, unlockSteamAchievement } from './steamBridge';

// Lightweight in-memory localStorage mock for Node test runner
const mem = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => {
    mem.set(k, String(v));
  },
  removeItem: (k: string) => {
    mem.delete(k);
  },
  clear: () => {
    mem.clear();
  },
  key: (i: number) => Array.from(mem.keys())[i] ?? null,
  get length() {
    return mem.size;
  },
};

test('saveRunSnapshot & loadRunSnapshot round-trip full game state cleanly', () => {
  mem.clear();
  const persona = synthesizeParticipantPersona({
    name: '林远舟',
    profession: '程序员 / 算法工程师',
    coreValue: '效率优先',
    motto: '先跑通闭环',
    paradigm: 'chemical_wetware',
  });
  const snap: RunSaveSnapshot = {
    version: 1,
    savedAt: 1735000000000,
    civilizationTitle: '有氧跃迁共生体',
    participant: persona,
    activeParadigmId: 'chemical_wetware',
    activePresetId: 'custom',
    overrides: { silicon: { mode: 'knocked_out' } },
    selectedEpoch: 3,
    worldlineSeed: 7777,
    livingSeeds: createInitialSeedEcosystem(persona, 'chemical_wetware'),
    mirrorWeb: createInitialMirrorWeb(),
    civLmHistory: [{ epoch: 1, token: 'KO_SILICON', label: '禁硅片' }],
    uiMode: 'experiencer',
    backlashHighlight: '生物矿化晶格神经 ↩ 活体硅晶芯片 A′',
  };
  assert.equal(saveRunSnapshot(snap), true);
  const loaded = loadRunSnapshot();
  assert.ok(loaded);
  assert.equal(loaded?.civilizationTitle, '有氧跃迁共生体');
  assert.equal(loaded?.selectedEpoch, 3);
  assert.equal(loaded?.participant?.name, '林远舟');
  assert.equal(loaded?.overrides.silicon?.mode, 'knocked_out');
  assert.equal(loaded?.backlashHighlight, '生物矿化晶格神经 ↩ 活体硅晶芯片 A′');

  clearRunSnapshot();
  assert.equal(loadRunSnapshot(), null);
});

test('loadRunSnapshot safely recovers from corrupted JSON', () => {
  mem.clear();
  localStorage.setItem(`steam_cloud_${RUN_SAVE_KEY}`, '{broken json!!!');
  assert.equal(loadRunSnapshot(), null);
});

test('user settings and Steam achievements persist locally', () => {
  mem.clear();
  saveUserSettings({
    customAiBaseUrl: 'http://localhost:11434/v1',
    customAiModel: 'llama3.2',
    customAiApiKey: '',
  });
  const s = loadUserSettings();
  assert.equal(s.customAiBaseUrl, 'http://localhost:11434/v1');
  assert.equal(s.customAiModel, 'llama3.2');

  unlockSteamAchievement('carbon_retirement');
  unlockSteamAchievement('carbon_retirement');
  unlockSteamAchievement('chokehold_tycoon');
  const ach = listUnlockedSteamAchievements();
  assert.equal(ach.length, 2);
  assert.ok(ach.includes(STEAM_ACHIEVEMENT_MAP.carbon_retirement));
  assert.ok(ach.includes(STEAM_ACHIEVEMENT_MAP.chokehold_tycoon));
});

test('parseLocalDirectorJson strips think tags, fences, and normalizes nextChoices', () => {
  const raw = `<think>先分析一下因果链</think>
\`\`\`json
{
  "sceneHeadline": "树叶窗子亮瞎整条街",
  "sceneNarrative": "砸完玻璃后全城改种荧光槐树，夜里睡觉都得戴木头墨镜。",
  "citizenWhispers": ["蚊子开着派对撞进来", "至少电费省了一半"],
  "nextChoices": [
    {"label": "给每家发草编帘子", "prompt": "组织工匠编织遮光草帘分发", "tone": "kind"},
    {"label": "垄断发光叶苗", "prompt": "收归官府按亮度收税", "tone": "shortcut"},
    {"label": "引萤火虫当空调", "prompt": "全城培育变异发光虫群", "tone": "weird"}
  ]
}
\`\`\``;
  const parsed = parseLocalDirectorJson(raw);
  assert.ok(parsed);
  assert.equal(parsed?.sceneHeadline, '树叶窗子亮瞎整条街');
  assert.equal(parsed?.citizenWhispers?.length, 2);
  assert.equal(parsed?.nextChoices?.length, 3);
  assert.equal(parsed?.nextChoices?.[0].tone, 'kind');
  assert.equal(parsed?.nextChoices?.[1].tone, 'shortcut');
  assert.equal(parsed?.nextChoices?.[2].tone, 'bold');

  assert.equal(parseLocalDirectorJson('not json at all'), null);
  assert.equal(parseLocalDirectorJson('<think>only thinking</think>'), null);

  const echoed = parseLocalDirectorJson(
    JSON.stringify({
      sceneHeadline: '霉斑涨房租',
      nextChoices: [
        { label: '温和', prompt: '免费给居民分发除霉石灰', tone: 'kind' },
        { label: '投机', prompt: '按霉斑收税', tone: 'shortcut' },
        { label: '激进', prompt: '把霉菌养大', tone: 'bold' },
      ],
    }),
  );
  assert.equal(echoed?.nextChoices?.length, 3);
  assert.equal(echoed?.nextChoices?.[0].label, '免费给居民分发除霉石灰');
  assert.equal(echoed?.nextChoices?.[1].label, '按霉斑收税');
  assert.equal(echoed?.nextChoices?.[2].label, '把霉菌养大');

  const leaked = parseLocalDirectorJson(
    JSON.stringify({
      sceneHeadline: '赊账商品堆积成信用坟场',
      tectonicShift: '菜市中央立起青铜公秤与木刻记账柱，外城形成露天信用集市',
      inevitabilityVerdict: 'diverging',
      earthComparison: '0号地球以国家央行记账，这里依靠熟人公秤互保。',
      citizenWhispers: [
        "王婶：这些补货根本不是买，是种债。' 老李：'我们欠的不是钱，是空气里的信用。",
        'nextChoices**：1) 尝试用赊账券兑换实物（偏温和）；2) 开发‘赊账抵债’系统',
        '恰好2条完整口语句，开头写具体姓名或街坊身份（用全角冒号引出台词，禁止以逗号结尾，各10-24字',
      ],
      nextChoices: [
        { proposer: '菜市摊主', label: '发石灰粉除霉', prompt: '免费给居民发石灰粉除霉', tone: 'kind' },
        { label: '激进实验', prompt: '激进实验', tone: 'bold' },
      ],
    }),
  );
  assert.equal(leaked?.tectonicShift, '菜市中央立起青铜公秤与木刻记账柱，外城形成露天信用集市');
  assert.equal(leaked?.inevitabilityVerdict, 'diverging');
  assert.equal(leaked?.earthComparison, '0号地球以国家央行记账，这里依靠熟人公秤互保。');
  assert.equal(leaked?.citizenWhispers?.length, 2);
  assert.equal(leaked?.citizenWhispers?.[0], '王婶：这些补货根本不是买，是种债。');
  assert.equal(leaked?.citizenWhispers?.[1], '老李：我们欠的不是钱，是空气里的信用。');
  assert.equal(leaked?.nextChoices?.length, 1);
  assert.equal(leaked?.nextChoices?.[0].label, '发石灰粉除霉');
  assert.equal(leaked?.nextChoices?.[0].proposer, '菜市摊主');
});

test('splitCitizenWhisper extracts Chinese/ASCII speakers and falls back cleanly', () => {
  assert.deepEqual(splitCitizenWhisper('修窗老李：这叶子夜里太晃眼！', '街角路人'), {
    speaker: '修窗老李',
    text: '这叶子夜里太晃眼！',
  });
  assert.deepEqual(splitCitizenWhisper('老张：树霉得像一层薄苔，', '街角路人'), {
    speaker: '老张',
    text: '树霉得像一层薄苔',
  });
  assert.deepEqual(splitCitizenWhisper('Bob: "My curtains caught fire."', 'Citizen'), {
    speaker: 'Bob',
    text: 'My curtains caught fire.',
  });
  assert.deepEqual(splitCitizenWhisper('「纯吐槽没有冒号」', '街角路人'), {
    speaker: '街角路人',
    text: '纯吐槽没有冒号',
  });
});
