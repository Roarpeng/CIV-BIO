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
  ollama_minicpm: {
    baseUrl: 'http://localhost:11434/v1',
    model: 'openbmb/minicpm4',
  },
  ollama_default: {
    baseUrl: 'http://localhost:11434/v1',
    model: 'llama3.2',
  },
} as const;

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
    sampledOutcome: string;
    topAttribution: string;
    locale?: 'zh' | 'en';
  },
): Promise<{
  sceneHeadline?: string;
  sceneNarrative?: string;
  citizenWhispers?: string[];
} | null> {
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
        ? 'You are the sharp world narrator for SPECULUM: Mirror World. Respond in English with strict JSON only: {"sceneHeadline":"short punchy title","sceneNarrative":"1-2 sharp ironic sentences","citizenWhispers":["2 short citizen quips"]}'
        : '你是《SPECULUM · 镜像世界》的犀利世界旁白导演。请仅使用简体中文返回严格 JSON：{"sceneHeadline":"简短有冲击力的标题","sceneNarrative":"1-2句辛辣精准的因果旁白","citizenWhispers":["2条简短市民低语"]}';
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: settings.customAiModel || 'openbmb/minicpm4',
        temperature: 0.75,
        max_tokens: 260,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: systemContent,
          },
          { role: 'user', content: JSON.stringify(payload) },
        ],
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = (data.choices?.[0]?.message?.content ?? '')
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    if (!raw) return null;
    const obj = JSON.parse(raw) as Record<string, unknown>;
    return {
      sceneHeadline: typeof obj.sceneHeadline === 'string' ? obj.sceneHeadline.slice(0, 40) : undefined,
      sceneNarrative: typeof obj.sceneNarrative === 'string' ? obj.sceneNarrative.slice(0, 140) : undefined,
      citizenWhispers: Array.isArray(obj.citizenWhispers)
        ? obj.citizenWhispers.filter((x): x is string => typeof x === 'string').slice(0, 3)
        : undefined,
    };
  } catch {
    return null;
  }
}
