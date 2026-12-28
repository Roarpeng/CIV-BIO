export interface LocalLlmModelInfo {
  id: string;
  filename: string;
  fullPath: string;
  sizeMb: number;
  family: 'minicpm' | 'qwen' | 'other';
  isMiniCpm: boolean;
  recommendedLabel: string;
}

export type LocalLlmRuntimeState =
  | 'web_mode'
  | 'missing_dlc'
  | 'stopped'
  | 'starting'
  | 'ready'
  | 'error';

export interface LocalLlmStatus {
  state: LocalLlmRuntimeState;
  binaryFound: boolean;
  modelsDir: string;
  baseUrl: string;
  activeModelPath: string;
  activeModelName: string;
  isMiniCpm: boolean;
  lastError: string;
}

export interface LocalLlmScanResult {
  binaryFound: boolean;
  modelsDir: string;
  models: LocalLlmModelInfo[];
  status: LocalLlmStatus;
}

export interface NativeSteamBridge {
  isDesktop?: boolean;
  unlockAchievement?: (achievementId: string) => void;
  writeCloudFile?: (key: string, jsonText: string) => void;
  readCloudFile?: (key: string) => string | null | Promise<string | null>;
  toggleFullscreen?: () => void;
  openExternalUrl?: (url: string) => void;
  localLlm?: {
    getStatus: () => Promise<LocalLlmStatus>;
    scanModels: () => Promise<LocalLlmScanResult>;
    start: (modelPath: string) => Promise<LocalLlmStatus>;
    stop: () => Promise<LocalLlmStatus>;
    openModelsFolder: () => Promise<string>;
  };
}

declare global {
  interface Window {
    steamBridge?: NativeSteamBridge;
  }
}

export const STEAM_ACHIEVEMENT_MAP: Record<string, string> = {
  carbon_retirement: 'ACH_SPECULUM_CARBON_RETIRE',
  smile_bootcamp: 'ACH_SPECULUM_SMILE_BOOTCAMP',
  clock_in_996: 'ACH_SPECULUM_CLOCK_996',
  blind_emperor: 'ACH_SPECULUM_BLIND_EMPEROR',
  stone_age_nuke: 'ACH_SPECULUM_STONE_NUKE',
  acid_fish_apocalypse: 'ACH_SPECULUM_ACID_FISH',
  sky_saint_ground_boss: 'ACH_SPECULUM_SKY_SAINT',
  soft_hearted_god: 'ACH_SPECULUM_SOFT_HEART',
  chokehold_tycoon: 'ACH_SPECULUM_CHOKEHOLD',
  chaos_troll_supreme: 'ACH_SPECULUM_CHAOS_TROLL',
  asleep_in_prep: 'ACH_SPECULUM_ASLEEP_PREP',
  negative_capability_miracle: 'ACH_SPECULUM_NEG_CAP',
};

const ACH_LOG_KEY = 'civ_bio_steam_ach_log_v1';

export function isSteamDesktopRuntime(): boolean {
  return typeof window !== 'undefined' && Boolean(window.steamBridge?.isDesktop);
}

export function toggleDesktopFullscreen(): void {
  try {
    if (typeof window !== 'undefined' && window.steamBridge?.toggleFullscreen) {
      window.steamBridge.toggleFullscreen();
      return;
    }
    if (typeof document !== 'undefined') {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.();
      } else {
        void document.documentElement.requestFullscreen?.();
      }
    }
  } catch {
    // Graceful fallback when fullscreen API blocked
  }
}

export function unlockSteamAchievement(endingId: string): void {
  const achId = STEAM_ACHIEVEMENT_MAP[endingId] ?? `ACH_SPECULUM_${endingId.toUpperCase()}`;
  try {
    if (typeof window !== 'undefined' && window.steamBridge?.unlockAchievement) {
      window.steamBridge.unlockAchievement(achId);
    }
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(ACH_LOG_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(achId)) {
        list.push(achId);
        localStorage.setItem(ACH_LOG_KEY, JSON.stringify(list));
      }
    }
  } catch {
    // Graceful offline fallback
  }
}

export function listUnlockedSteamAchievements(): string[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(ACH_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveSteamCloudJson(key: string, data: unknown): void {
  try {
    const jsonText = JSON.stringify(data);
    if (typeof window !== 'undefined' && window.steamBridge?.writeCloudFile) {
      window.steamBridge.writeCloudFile(key, jsonText);
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`steam_cloud_${key}`, jsonText);
    }
  } catch {
    // Ignore quota / unavailable bridge
  }
}

export function readSteamCloudJson<T>(key: string): T | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(`steam_cloud_${key}`);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

const WEB_LOCAL_LLM_FALLBACK: LocalLlmStatus = {
  state: 'web_mode',
  binaryFound: false,
  modelsDir: '',
  baseUrl: '',
  activeModelPath: '',
  activeModelName: '',
  isMiniCpm: false,
  lastError: '',
};

export async function getLocalLlmStatus(): Promise<LocalLlmStatus> {
  try {
    if (typeof window !== 'undefined' && window.steamBridge?.localLlm?.getStatus) {
      return await window.steamBridge.localLlm.getStatus();
    }
  } catch {
    // Graceful web fallback
  }
  return { ...WEB_LOCAL_LLM_FALLBACK };
}

export async function scanLocalLlmModels(): Promise<LocalLlmScanResult> {
  try {
    if (typeof window !== 'undefined' && window.steamBridge?.localLlm?.scanModels) {
      return await window.steamBridge.localLlm.scanModels();
    }
  } catch {
    // Graceful web fallback
  }
  return {
    binaryFound: false,
    modelsDir: '',
    models: [],
    status: { ...WEB_LOCAL_LLM_FALLBACK },
  };
}

export async function startLocalLlm(modelPath: string): Promise<LocalLlmStatus> {
  try {
    if (typeof window !== 'undefined' && window.steamBridge?.localLlm?.start) {
      return await window.steamBridge.localLlm.start(modelPath);
    }
  } catch (err) {
    return {
      ...WEB_LOCAL_LLM_FALLBACK,
      state: 'error',
      lastError: err instanceof Error ? err.message : 'Failed to start local LLM',
    };
  }
  return { ...WEB_LOCAL_LLM_FALLBACK };
}

export async function stopLocalLlm(): Promise<LocalLlmStatus> {
  try {
    if (typeof window !== 'undefined' && window.steamBridge?.localLlm?.stop) {
      return await window.steamBridge.localLlm.stop();
    }
  } catch {
    // Graceful fallback
  }
  return { ...WEB_LOCAL_LLM_FALLBACK };
}

export async function openLocalModelsFolder(): Promise<void> {
  try {
    if (typeof window !== 'undefined' && window.steamBridge?.localLlm?.openModelsFolder) {
      await window.steamBridge.localLlm.openModelsFolder();
    }
  } catch {
    // Ignore outside desktop runtime
  }
}
