export interface NativeSteamBridge {
  unlockAchievement?: (achievementId: string) => void;
  writeCloudFile?: (key: string, jsonText: string) => void;
  readCloudFile?: (key: string) => string | null;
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

export function isSteamDesktopRuntime(): boolean {
  return typeof window !== 'undefined' && Boolean(window.steamBridge);
}

/**
 * 原生 Steamworks 成就桥接：桌面壳（Electron/Tauri + steamworks.js）直接解锁，
 * Web 浏览器环境安全静默落库 localStorage，零报错。
 */
export function unlockSteamAchievement(endingId: string): void {
  const achId = STEAM_ACHIEVEMENT_MAP[endingId] ?? `ACH_SPECULUM_${endingId.toUpperCase()}`;
  try {
    if (typeof window !== 'undefined' && window.steamBridge?.unlockAchievement) {
      window.steamBridge.unlockAchievement(achId);
    }
    const raw = localStorage.getItem('civ_bio_steam_ach_log_v1');
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(achId)) {
      list.push(achId);
      localStorage.setItem('civ_bio_steam_ach_log_v1', JSON.stringify(list));
    }
  } catch {
    // Graceful offline fallback
  }
}

export function saveSteamCloudJson(key: string, data: unknown): void {
  try {
    const jsonText = JSON.stringify(data);
    if (typeof window !== 'undefined' && window.steamBridge?.writeCloudFile) {
      window.steamBridge.writeCloudFile(key, jsonText);
    }
    localStorage.setItem(`steam_cloud_${key}`, jsonText);
  } catch {
    // Ignore quota / unavailable bridge
  }
}
