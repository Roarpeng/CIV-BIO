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
}

export interface LocalDirectorEnrichment {
  sceneHeadline?: string;
  sceneNarrative?: string;
  citizenWhispers?: string[];
  nextChoices?: LocalDirectorChoice[];
}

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

  const citizenWhispers = Array.isArray(obj.citizenWhispers)
    ? obj.citizenWhispers
        .filter((x): x is string => typeof x === 'string')
        .map((x) => x.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 48))
        .filter(Boolean)
        .slice(0, 3)
    : undefined;

  const ts = Date.now().toString(36);
  const rawChoices = Array.isArray(obj.nextChoices) ? obj.nextChoices : [];
  const nextChoices: LocalDirectorChoice[] = [];
  const placeholderRe = /(字按钮|具体动作|短按钮|\.\.\.|待填|示例)/;
  for (let i = 0; i < rawChoices.length && nextChoices.length < 3; i += 1) {
    const item = rawChoices[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const label =
      typeof rec.label === 'string'
        ? rec.label.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 22)
        : '';
    if (!label || placeholderRe.test(label)) continue;
    const rawPrompt =
      typeof rec.prompt === 'string' && rec.prompt.trim()
        ? rec.prompt.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 44)
        : label;
    const prompt = placeholderRe.test(rawPrompt) ? label : rawPrompt;
    const tone: LocalDirectorChoice['tone'] =
      rec.tone === 'kind' || rec.tone === 'shortcut' || rec.tone === 'bold'
        ? rec.tone
        : i === 0
          ? 'kind'
          : i === 1
            ? 'shortcut'
            : 'bold';
    nextChoices.push({ id: `llm_ch_${i}_${ts}`, label, prompt, tone });
  }

  if (!sceneHeadline && !sceneNarrative && !citizenWhispers?.length && nextChoices.length === 0) {
    return null;
  }

  return {
    sceneHeadline,
    sceneNarrative,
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
    const systemContent =
      payload.locale === 'en'
        ? 'You are the darkly funny, deadpan director of SPECULUM: Mirror World. Write ONLY concrete absurd consequences and everyday complaints caused by the player command. No poetic clichés. Never echo placeholder text. Return strict JSON with 4 fields:\n- sceneHeadline: punchy headline (5-10 words, describe the absurd consequence)\n- sceneNarrative: 1-2 sharp concrete sentences (20-40 words)\n- citizenWhispers: array of 2 distinct street-level citizen complaints (6-16 words each)\n- nextChoices: array of 3 playable next actions tied to the consequence; each item has label (3-6 words), prompt (8-16 words), and tone (single string: "kind" for item 1, "shortcut" for item 2, "bold" for item 3)'
        : '你是黑色幽默策略游戏《SPECULUM · 镜像世界》的毒舌导演。只用大白话写玩家命令导致的荒诞、具体的现实连锁反应和普通人抱怨。严禁抒情文艺腔（隐喻/暗涌/露珠/沉默），严禁照抄例句或把“字按钮”当内容。仅返回严格 JSON，包含4个字段：\n- sceneHeadline: 新闻标题(10-16字，写荒诞后果而非复述命令)\n- sceneNarrative: 1-2句辛辣具体的即时后果(35-65字)\n- citizenWhispers: 数组，2条不同街角路人的大白话吐槽(各10-22字)\n- nextChoices: 数组，3个紧扣本次后果的下一步按钮，每个含 label(6-12字)、prompt(12-24字动作)、tone(单个字符串，第1个填"kind"，第2个填"shortcut"，第3个填"bold")';
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: settings.customAiModel || 'minicpm',
        temperature: 0.85,
        frequency_penalty: 0.3,
        max_tokens: 280,
        chat_template_kwargs: { enable_thinking: false },
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: systemContent,
          },
          { role: 'user', content: JSON.stringify(payload) },
        ],
      }),
      signal: AbortSignal.timeout(25_000),
    });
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
