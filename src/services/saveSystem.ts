import type { CivLmEventRecord } from '../engine/civLmEngine';
import type {
  LivingEventSeed,
  ParadigmTrackId,
  ParticipantPersona,
} from '../engine/livingSeedEngine';
import type { MirrorWorldWebState } from '../engine/mirrorWebEngine';
import type { EpochNumber, GeneControlState } from '../engine/types';
import { readSteamCloudJson, saveSteamCloudJson } from './steamBridge';

export const RUN_SAVE_KEY = 'speculum_autosave_v1';
export const USER_SETTINGS_KEY = 'speculum_settings_v1';

export interface RunSaveSnapshot {
  version: 1;
  savedAt: number;
  civilizationTitle: string;
  participant: ParticipantPersona | null;
  activeParadigmId: ParadigmTrackId;
  activePresetId: string;
  overrides: Record<string, GeneControlState>;
  selectedEpoch: EpochNumber;
  worldlineSeed: number;
  livingSeeds: LivingEventSeed[];
  mirrorWeb: MirrorWorldWebState;
  civLmHistory: CivLmEventRecord[];
  uiMode: 'experiencer' | 'god_observatory';
  backlashHighlight: string | null;
}

export interface AppUserSettings {
  customAiBaseUrl: string;
  customAiModel: string;
  customAiApiKey: string;
}

export const DEFAULT_USER_SETTINGS: AppUserSettings = {
  customAiBaseUrl: '',
  customAiModel: '',
  customAiApiKey: '',
};

export const LOCAL_AI_PRESETS = {
  local_sidecar: {
    baseUrl: 'http://127.0.0.1:18080/v1',
    model: 'minicpm',
  },
  ollama_minicpm: {
    baseUrl: 'http://localhost:11434/v1',
    model: 'openbmb/minicpm4',
  },
  ollama_default: {
    baseUrl: 'http://localhost:11434/v1',
    model: 'llama3.2',
  },
} as const;

export interface LocalDirectorChoice {
  id: string;
  label: string;
  prompt: string;
  tone: 'kind' | 'shortcut' | 'bold';
  proposer?: string;
}

export interface LocalDirectorEnrichment {
  sceneHeadline?: string;
  sceneNarrative?: string;
  tectonicShift?: string;
  inevitabilityVerdict?: 'converging' | 'diverging' | 'tension';
  earthComparison?: string;
  citizenWhispers?: string[];
  nextChoices?: LocalDirectorChoice[];
}

export function splitCitizenWhisper(
  raw: string,
  fallbackSpeaker: string,
): { speaker: string; text: string } {
  const cleaned = String(raw || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/^[「“"'"]+|[」”"'"]+$/g, '')
    .trim();
  const stripTrailingPunct = (s: string) => s.replace(/[，,、;；:：]+$/g, '').trim();
  const match = cleaned.match(/^([^：:]{2,10})[：:]\s*(.+)$/);
  if (match) {
    const rawSpeaker = match[1].trim();
    const speaker = /^(市井称呼|角色名|称呼|人物|路人名|Role)$/i.test(rawSpeaker)
      ? fallbackSpeaker
      : rawSpeaker;
    const text = stripTrailingPunct(match[2].replace(/^[「“"'"]+|[」”"'"]+$/g, '').trim());
    if (speaker && text) {
      return { speaker, text };
    }
  }
  return { speaker: fallbackSpeaker, text: stripTrailingPunct(cleaned) };
}

const DIRECTOR_RESPONSE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'sceneHeadline',
    'sceneNarrative',
    'tectonicShift',
    'inevitabilityVerdict',
    'earthComparison',
    'citizenWhispers',
    'nextChoices',
  ],
  properties: {
    sceneHeadline: { type: 'string' },
    sceneNarrative: { type: 'string' },
    tectonicShift: { type: 'string' },
    inevitabilityVerdict: { type: 'string', enum: ['converging', 'diverging', 'tension'] },
    earthComparison: { type: 'string' },
    citizenWhispers: {
      type: 'array',
      minItems: 2,
      maxItems: 2,
      items: { type: 'string' },
    },
    nextChoices: {
      type: 'array',
      minItems: 3,
      maxItems: 3,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['proposer', 'label', 'prompt', 'tone'],
        properties: {
          proposer: { type: 'string' },
          label: { type: 'string' },
          prompt: { type: 'string' },
          tone: { type: 'string', enum: ['kind', 'shortcut', 'bold'] },
        },
      },
    },
  },
} as const;

export function parseLocalDirectorJson(rawContent: string): LocalDirectorEnrichment | null {
  if (typeof rawContent !== 'string' || !rawContent.trim()) return null;

  let cleaned = rawContent
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!cleaned) return null;

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  let obj: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    obj = parsed as Record<string, unknown>;
  } catch {
    return null;
  }

  const sceneHeadline =
    typeof obj.sceneHeadline === 'string' && obj.sceneHeadline.trim()
      ? obj.sceneHeadline.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 36)
      : undefined;
  const sceneNarrative =
    typeof obj.sceneNarrative === 'string' && obj.sceneNarrative.trim()
      ? obj.sceneNarrative.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 140)
      : undefined;
  const tectonicShift =
    typeof obj.tectonicShift === 'string' && obj.tectonicShift.trim()
      ? obj.tectonicShift.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 96)
      : undefined;
  const inevitabilityVerdict: LocalDirectorEnrichment['inevitabilityVerdict'] =
    obj.inevitabilityVerdict === 'converging' ||
    obj.inevitabilityVerdict === 'diverging' ||
    obj.inevitabilityVerdict === 'tension'
      ? obj.inevitabilityVerdict
      : undefined;
  const earthComparison =
    typeof obj.earthComparison === 'string' && obj.earthComparison.trim()
      ? obj.earthComparison.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 110)
      : undefined;

  const whisperLeakRe =
    /(nextChoices|sceneHeadline|sceneNarrative|citizenWhispers|恰好\s*\d+\s*条|开头写具体姓名|全角冒号|禁止以逗号结尾|各\s*\d+-\d+\s*字|\*\*|```|(?:^|\s)[123]\)|（偏温和|（偏投机|（偏激进|tone\s*[:=]|prompt\s*[:=]|label\s*[:=])/i;
  const rawWhispers = Array.isArray(obj.citizenWhispers) ? obj.citizenWhispers : [];
  const cleanWhispers: string[] = [];
  const seenWhispers = new Set<string>();
  for (const entry of rawWhispers) {
    if (typeof entry !== 'string') continue;
    const normalized = entry.replace(/[\r\n\t]+/g, ' ').trim();
    if (!normalized) continue;
    const segments = normalized.split(/['’"」]?\s+(?=[^：:\s]{2,8}[：:])/);
    for (const seg of segments) {
      const cleanedSeg = seg
        .replace(/^['’"「“]+|['’"」”]+$/g, '')
        .replace(/^([^：:]{2,10}[：:])\s*['’"「“]+/, '$1')
        .replace(/[，,、;；:：]+$/g, '')
        .trim()
        .slice(0, 48);
      if (!cleanedSeg || whisperLeakRe.test(cleanedSeg)) continue;
      if (seenWhispers.has(cleanedSeg)) continue;
      seenWhispers.add(cleanedSeg);
      cleanWhispers.push(cleanedSeg);
      if (cleanWhispers.length >= 2) break;
    }
    if (cleanWhispers.length >= 2) break;
  }
  const citizenWhispers = cleanWhispers.length > 0 ? cleanWhispers : undefined;

  const ts = Date.now().toString(36);
  const rawChoices = Array.isArray(obj.nextChoices) ? obj.nextChoices : [];
  const nextChoices: LocalDirectorChoice[] = [];
  const placeholderRe =
    /(字按钮|具体动作|短按钮|\.\.\.|待填|示例|加倍疯狂异变|温和兜底|激进加码|逐利方案|收租捷径)/;
  const exactMetaLabelRe =
    /^(激进实验|温和补救|投机获利|激进加码|温和兜底|逐利方案|收租捷径|加倍疯狂异变|温和|投机|激进|保守|补救|妥协|默认|实验)$/;
  const toneWordRe = /^(kind|shortcut|bold)$/i;
  for (let i = 0; i < rawChoices.length && nextChoices.length < 3; i += 1) {
    const item = rawChoices[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const rawPrompt =
      typeof rec.prompt === 'string' && rec.prompt.trim()
        ? rec.prompt.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 44)
        : '';
    let label =
      typeof rec.label === 'string'
        ? rec.label.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 22)
        : '';
    if (
      (toneWordRe.test(label) || exactMetaLabelRe.test(label)) &&
      rawPrompt &&
      !placeholderRe.test(rawPrompt) &&
      !exactMetaLabelRe.test(rawPrompt)
    ) {
      label = rawPrompt.slice(0, 12);
    }
    if (!label || placeholderRe.test(label) || toneWordRe.test(label) || exactMetaLabelRe.test(label)) {
      continue;
    }
    const prompt = rawPrompt && !placeholderRe.test(rawPrompt) ? rawPrompt : label;
    const tone: LocalDirectorChoice['tone'] =
      rec.tone === 'kind' || rec.tone === 'shortcut' || rec.tone === 'bold'
        ? rec.tone
        : i === 0
          ? 'kind'
          : i === 1
            ? 'shortcut'
            : 'bold';
    const proposer =
      typeof rec.proposer === 'string' && rec.proposer.trim()
        ? rec.proposer.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 10)
        : undefined;
    nextChoices.push({
      id: `llm_ch_${i}_${ts}`,
      label,
      prompt,
      tone,
      ...(proposer && !placeholderRe.test(proposer) ? { proposer } : {}),
    });
  }

  if (
    !sceneHeadline &&
    !sceneNarrative &&
    !tectonicShift &&
    !citizenWhispers?.length &&
    nextChoices.length === 0
  ) {
    return null;
  }

  return {
    sceneHeadline,
    sceneNarrative,
    tectonicShift,
    inevitabilityVerdict,
    earthComparison,
    citizenWhispers: citizenWhispers?.length ? citizenWhispers : undefined,
    nextChoices: nextChoices.length > 0 ? nextChoices : undefined,
  };
}

export function saveRunSnapshot(snapshot: RunSaveSnapshot): boolean {
  try {
    saveSteamCloudJson(RUN_SAVE_KEY, snapshot);
    return true;
  } catch {
    return false;
  }
}

export function loadRunSnapshot(): RunSaveSnapshot | null {
  try {
    const parsed = readSteamCloudJson<Partial<RunSaveSnapshot>>(RUN_SAVE_KEY);
    if (!parsed || parsed.version !== 1) return null;
    if (!parsed.overrides || typeof parsed.overrides !== 'object') return null;
    if (!Array.isArray(parsed.livingSeeds)) return null;
    if (
      parsed.selectedEpoch !== 1 &&
      parsed.selectedEpoch !== 2 &&
      parsed.selectedEpoch !== 3 &&
      parsed.selectedEpoch !== 4 &&
      parsed.selectedEpoch !== 5
    ) {
      return null;
    }
    return {
      version: 1,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      civilizationTitle:
        typeof parsed.civilizationTitle === 'string' && parsed.civilizationTitle.trim()
          ? parsed.civilizationTitle
          : '未命名镜像文明',
      participant: parsed.participant ?? null,
      activeParadigmId: parsed.activeParadigmId ?? 'earth0_baseline',
      activePresetId: typeof parsed.activePresetId === 'string' ? parsed.activePresetId : 'custom',
      overrides: parsed.overrides,
      selectedEpoch: parsed.selectedEpoch,
      worldlineSeed: typeof parsed.worldlineSeed === 'number' ? parsed.worldlineSeed : 4821,
      livingSeeds: parsed.livingSeeds,
      mirrorWeb: parsed.mirrorWeb ?? {
        nodes: [],
        edges: [],
        memories: [],
        authenticKindness: 0,
        performativeKindness: 0,
        savedCitizens: [],
        kintsugiActivated: false,
        velvetBacklashActive: false,
        seq: 0,
      },
      civLmHistory: Array.isArray(parsed.civLmHistory)
        ? parsed.civLmHistory
        : [{ epoch: 1, token: 'ERA_E1', label: '第一代·拓荒' }],
      uiMode: parsed.uiMode === 'god_observatory' ? 'god_observatory' : 'experiencer',
      backlashHighlight:
        typeof parsed.backlashHighlight === 'string' ? parsed.backlashHighlight : null,
    };
  } catch {
    return null;
  }
}

export function clearRunSnapshot(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(`steam_cloud_${RUN_SAVE_KEY}`);
    }
  } catch {
    // ignore
  }
}

export function loadUserSettings(): AppUserSettings {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_USER_SETTINGS };
    const raw = localStorage.getItem(USER_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_USER_SETTINGS };
    const p = JSON.parse(raw) as Partial<AppUserSettings>;
    return {
      customAiBaseUrl: typeof p.customAiBaseUrl === 'string' ? p.customAiBaseUrl.trim() : '',
      customAiModel: typeof p.customAiModel === 'string' ? p.customAiModel.trim() : '',
      customAiApiKey: typeof p.customAiApiKey === 'string' ? p.customAiApiKey.trim() : '',
    };
  } catch {
    return { ...DEFAULT_USER_SETTINGS };
  }
}

export function saveUserSettings(settings: AppUserSettings): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(USER_SETTINGS_KEY, JSON.stringify(settings));
    }
  } catch {
    // ignore
  }
}

export async function callOptionalCustomAiDirector(
  settings: AppUserSettings,
  payload: {
    prompt: string;
    epoch: number;
    personaName: string;
    profession?: string;
    paradigmName?: string;
    civilizationTitle?: string;
    orderScore?: number;
    heartScore?: number;
    mutationScore?: number;
    activeSeeds?: string[];
    recentStory?: string[];
    isGenerationJump?: boolean;
    thesisQuestion?: string;
    activeTectonics?: string;
    socialFormLabel?: string;
    convergenceScore?: number;
    storyModeTitle?: string;
    actCode?: string;
    actTitle?: string;
    playerIdentity?: string;
    playerMotto?: string;
    chekhovSeedNote?: string;
    sampledOutcome: string;
    topAttribution: string;
    locale?: 'zh' | 'en';
  },
): Promise<LocalDirectorEnrichment | null> {
  const baseUrl = settings.customAiBaseUrl.replace(/\/+$/, '');
  if (!baseUrl) return null;
  try {
    const parsedUrl = new URL(baseUrl);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') return null;
  } catch {
    return null;
  }

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (settings.customAiApiKey) {
      headers.Authorization = `Bearer ${settings.customAiApiKey}`;
    }
    const continuityRuleZh = payload.isGenerationJump
      ? '本轮是【跨代回旋镖】：时间跃迁 30 年！严禁复述 recentStory 里的旧标题或旧句子！必须写 30 年后从那个烂摊子衍生出的全新荒诞社会制度、奇葩新职业或黑话（例如某种鉴定师、世袭债、地下黑市），让后代被先祖当年埋下的雷彻底改写日常！'
      : '【滚雪球连续剧】：如果 recentStory 非空，必须死死扣住里面已经出现的具体物品/矛盾继续恶化升级，绝不突然换话题！';
    const continuityRuleEn = payload.isGenerationJump
      ? 'GENERATION BOOMERANG: Fast-forward 30 years! NEVER repeat old headlines or sentences from recentStory! Invent a brand-new absurd institution, profession, or social custom that evolved 30 years later out of the ancestor mess!'
      : 'SNOWBALL CONTINUITY: If recentStory is non-empty, escalate the exact concrete objects and mess already happening — never switch to an unrelated topic!';

    const systemContent =
      payload.locale === 'en'
        ? `You are the historical inevitability & architectural chronicler of SPECULUM: Mirror World. Every input and output MUST follow strict causal story logic: explain why human incentives and physical constraints turned the player action into this exact architectural and social order. Zero poetic clichés. ${continuityRuleEn}\n- sceneHeadline: punchy news headline (5-10 words)\n- sceneNarrative: 1-2 sharp sentences showing the causal chain (20-40 words)\n- tectonicShift: 1 concrete sentence describing how buildings, materials, and class space on the 3D city physically reshaped\n- inevitabilityVerdict: "converging" if history looped back to Earth-0 monopoly/order, "diverging" if a genuine new path emerged, else "tension"\n- earthComparison: 1 sharp sentence contrasting this world with real Earth-0\n- citizenWhispers: exactly 2 complete lines formatted as "NeighborName: spoken complaint" (no trailing commas)\n- nextChoices: exactly 3 in-world proposals, each with proposer (short stakeholder role), label (3-6 concrete words, never tone name), prompt (concrete action), tone ("kind", "shortcut", "bold").`
        : `你是《SPECULUM · 镜像世界》的历史必然性与建筑社会形态史官。核心追问：我们今天拥有的一切都是必然的吗？每一次输入与输出都必须有严密故事逻辑——写清物理条件、人性利益如何把玩家选择变成具体的建筑构造与阶层空间。严禁文艺腔或照抄例句。${continuityRuleZh}\n- sceneHeadline: 10-16字后果标题\n- sceneNarrative: 1-2句因果链清晰的即时后果（35-65字）\n- tectonicShift: 1句具体说明3D城邦的建筑材料、地标构造与阶层空间布局如何变化（18-40字）\n- inevitabilityVerdict: 填 converging（绕回0号地球老路/垄断）、diverging（劈出全新平行路径）或 tension（拉锯）\n- earthComparison: 1句对照0号现实地球（18-42字）\n- citizenWhispers: 恰好2条完整口语句，开头写具体姓名或街坊身份（用全角冒号引出台词，禁止以逗号结尾，各10-24字）\n- nextChoices: 恰好3个现场利益方提案：proposer（2-5字真实人物身份，如摊主/老陶匠/管事）、label（5-10字中文短动作）、prompt（12-24字具体做法）；第1项偏温和补救，第2项偏投机获利，第3项偏激进异轨。`;

    const buildBody = (responseFormat: Record<string, unknown>) =>
      JSON.stringify({
        model: settings.customAiModel || 'minicpm',
        temperature: 0.78,
        frequency_penalty: 0.3,
        presence_penalty: payload.isGenerationJump ? 0.5 : 0.25,
        max_tokens: 460,
        chat_template_kwargs: { enable_thinking: false },
        response_format: responseFormat,
        messages: [
          {
            role: 'system',
            content: systemContent,
          },
          { role: 'user', content: JSON.stringify(payload) },
        ],
      });

    let resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: buildBody({
        type: 'json_schema',
        json_schema: {
          name: 'speculum_director_turn',
          strict: true,
          schema: DIRECTOR_RESPONSE_SCHEMA,
        },
      }),
      signal: AbortSignal.timeout(25_000),
    });

    if (resp.status === 400 || resp.status === 422) {
      resp = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: buildBody({ type: 'json_object' }),
        signal: AbortSignal.timeout(25_000),
      });
    }

    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content ?? '';
    return parseLocalDirectorJson(raw);
  } catch {
    return null;
  }
}

const EPIPHANY_RESPONSE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['descendantReply', 'mirrorReflection'],
  properties: {
    descendantReply: { type: 'string' },
    mirrorReflection: { type: 'string' },
  },
} as const;

export async function callFinalStoryEpiphany(
  settings: AppUserSettings,
  payload: {
    storyTitle: string;
    controllingIdea: string;
    playerName: string;
    playerRole: string;
    playerMotto: string;
    descendantName: string;
    verdictTitle: string;
    mossStatus: string;
    closingStatement: string;
    memoirSummary: string[];
    locale?: 'zh' | 'en';
  },
): Promise<{ descendantReply: string; mirrorReflection: string } | null> {
  const baseUrl = settings.customAiBaseUrl.replace(/\/+$/, '');
  if (!baseUrl) return null;
  try {
    const parsedUrl = new URL(baseUrl);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') return null;
  } catch {
    return null;
  }

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (settings.customAiApiKey) {
      headers.Authorization = `Bearer ${settings.customAiApiKey}`;
    }

    const systemContent =
      payload.locale === 'en'
        ? `You are the 5th-generation descendant ${payload.descendantName} standing beneath the Mirror World sky, responding directly to your 1st-generation ancestor ${payload.playerName}'s closing statement. Be sharp, grounded, emotionally resonant, zero clichés.\n- descendantReply: 2 concrete sentences replying to the ancestor's words in character.\n- mirrorReflection: 1 crisp sentence tying Earth-0 (left) vs Mirror World (right) back to the controlling idea.`
        : `你是《${payload.storyTitle}》终幕中站在双岛镜面下的第五代后人「${payload.descendantName}」，正在正面回应初代先祖「${payload.playerName}」写下的最后一句判词。语气克制、锋利、有画面感，禁止空洞鸡汤。\n- descendantReply: 用后人口吻直接回应先祖的判词与当年选择（2句，45-95字）\n- mirrorReflection: 用1句话对照左侧0号现实地球与右侧镜像城邦，点题核心理念（20-48字）`;

    const buildBody = (responseFormat: Record<string, unknown>) =>
      JSON.stringify({
        model: settings.customAiModel || 'minicpm',
        temperature: 0.72,
        presence_penalty: 0.3,
        max_tokens: 260,
        chat_template_kwargs: { enable_thinking: false },
        response_format: responseFormat,
        messages: [
          { role: 'system', content: systemContent },
          { role: 'user', content: JSON.stringify(payload) },
        ],
      });

    let resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: buildBody({
        type: 'json_schema',
        json_schema: {
          name: 'speculum_final_epiphany',
          strict: true,
          schema: EPIPHANY_RESPONSE_SCHEMA,
        },
      }),
      signal: AbortSignal.timeout(20_000),
    });

    if (resp.status === 400 || resp.status === 422) {
      resp = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: buildBody({ type: 'json_object' }),
        signal: AbortSignal.timeout(20_000),
      });
    }

    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    let cleaned = (data.choices?.[0]?.message?.content ?? '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    const descendantReply =
      typeof parsed.descendantReply === 'string' && parsed.descendantReply.trim()
        ? parsed.descendantReply.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 180)
        : '';
    const mirrorReflection =
      typeof parsed.mirrorReflection === 'string' && parsed.mirrorReflection.trim()
        ? parsed.mirrorReflection.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 120)
        : '';
    if (!descendantReply && !mirrorReflection) return null;
    return { descendantReply, mirrorReflection };
  } catch {
    return null;
  }
}

const CITIZEN_VOICE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['line'],
  properties: {
    line: { type: 'string' },
  },
} as const;

export async function callSettlementCitizenVoice(
  settings: AppUserSettings,
  payload: {
    citizenName: string;
    citizenRole: string;
    warmth: number;
    mood: number;
    standingTileLabel: string;
    generation: number;
    playerMotto: string;
    citySkyPct: number;
    mutationDActive: boolean;
    playerMessage?: string;
    crisisEvent?: string;
    scenarioTitle?: string;
  },
): Promise<{ line: string } | null> {
  const baseUrl = settings.customAiBaseUrl.replace(/\/+$/, '');
  if (!baseUrl) return null;
  try {
    const parsedUrl = new URL(baseUrl);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') return null;
  } catch {
    return null;
  }

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (settings.customAiApiKey) {
      headers.Authorization = `Bearer ${settings.customAiApiKey}`;
    }

    const systemContent =
      '你是寒冬活体聚落里一个有血有肉的居民，必须用第一人称“我”直接开口说话，严禁第三人称旁白描述自己，直接用口语回一句话（12-34字，不要加姓名冒号前缀，不要说教，不要剧透未来剧情，也不要重复提示词）。紧扣你当下的冷暖体温、头顶看见的天空比例与脚下建筑说话。';

    const buildBody = (responseFormat: Record<string, unknown>) =>
      JSON.stringify({
        model: settings.customAiModel || 'minicpm',
        temperature: 0.82,
        max_tokens: 90,
        chat_template_kwargs: { enable_thinking: false },
        response_format: responseFormat,
        messages: [
          { role: 'system', content: systemContent },
          { role: 'user', content: JSON.stringify(payload) },
        ],
      });

    let resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: buildBody({
        type: 'json_schema',
        json_schema: {
          name: 'settlement_citizen_voice',
          strict: true,
          schema: CITIZEN_VOICE_SCHEMA,
        },
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (resp.status === 400 || resp.status === 422) {
      resp = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: buildBody({ type: 'json_object' }),
        signal: AbortSignal.timeout(10_000),
      });
    }

    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    let cleaned = (data.choices?.[0]?.message?.content ?? '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    const line =
      typeof parsed.line === 'string'
        ? parsed.line
            .replace(/[\r\n\t]+/g, ' ')
            .replace(/^[「“"'"]+|[」”"'"]+$/g, '')
            .replace(/^[^：:]{2,8}[：:]\s*/, '')
            .replace(/^[。，、；：,.!?\s]+/, '')
            .trim()
            .slice(0, 64)
        : '';
    if (!line || /(JSON|字段|提示词|恰好|不要加|不要说教)/i.test(line)) return null;
    return { line };
  } catch {
    return null;
  }
}
