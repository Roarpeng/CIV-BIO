export const DEFAULT_STEAM_APP_ID = '000000';

export function getSteamAppId(): string {
  const envVal =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_STEAM_APP_ID as string | undefined)
      : undefined;
  return envVal && /^\d+$/.test(envVal) ? envVal : DEFAULT_STEAM_APP_ID;
}

export function getSteamStoreUrl(): string {
  const appId = getSteamAppId();
  return appId !== DEFAULT_STEAM_APP_ID
    ? `https://store.steampowered.com/app/${appId}/`
    : 'https://store.steampowered.com/search/?term=SPECULUM+Mirror+World';
}

export function isSteamDemoMode(): boolean {
  try {
    const envDemo =
      typeof import.meta !== 'undefined' &&
      import.meta.env &&
      import.meta.env.VITE_STEAM_DEMO === '1';
    if (envDemo) return true;
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('demo') === '1';
    }
  } catch {
    return false;
  }
  return false;
}

export function isOfflineFileProtocol(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'file:';
}

export const DEMO_LIMITS = {
  maxTrialScenarios: 2,
  maxParadigms: 3,
  allowWorkshopImport: false,
} as const;

export function openSteamStorePage(): void {
  const url = getSteamStoreUrl();
  try {
    if (typeof window !== 'undefined' && window.steamBridge?.openExternalUrl) {
      window.steamBridge.openExternalUrl(url);
      return;
    }
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  } catch {
    // Graceful no-op
  }
}
