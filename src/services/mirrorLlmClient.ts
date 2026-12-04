import type {
  ChaosMirrorModel,
  QwenMirrorEnrichment,
} from '../engine/chaosMirrorEngine';
import type { GeneControlState } from '../engine/types';

export interface MirrorLlmStatus {
  llmConfigured: boolean;
  provider: string;
  model: string;
}

export interface MirrorEvolveResponse {
  mode: 'local_fallback' | 'qwen_live';
  configured: boolean;
  enrichments: QwenMirrorEnrichment | null;
}

const enrichmentCache = new Map<string, QwenMirrorEnrichment>();

export async function fetchMirrorLlmStatus(signal?: AbortSignal): Promise<MirrorLlmStatus> {
  try {
    const res = await fetch('/api/mirror/status', { signal });
    if (!res.ok) {
      return { llmConfigured: false, provider: 'qwen', model: 'qwen-plus' };
    }
    const data = (await res.json()) as Partial<MirrorLlmStatus>;
    return {
      llmConfigured: Boolean(data.llmConfigured),
      provider: typeof data.provider === 'string' ? data.provider : 'qwen',
      model: typeof data.model === 'string' ? data.model : 'qwen-plus',
    };
  } catch {
    return { llmConfigured: false, provider: 'qwen', model: 'qwen-plus' };
  }
}

export function buildMirrorCacheKey(
  overrides: Record<string, GeneControlState>,
  chaosMirror: ChaosMirrorModel,
  civilizationName: string,
): string {
  const ovKey = Object.entries(overrides)
    .filter(([, ov]) => ov.mode !== 'default')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, ov]) => `${id}:${ov.mode}${ov.mode === 'injected' ? `@${ov.epoch}` : ''}`)
    .join('|');
  const evKey = chaosMirror.epochs
    .flatMap((ep) => ep.events)
    .map((e) => `${e.id}:${e.operator}`)
    .join(',');
  return `${chaosMirror.seed}|${chaosMirror.chaosEnabled ? 1 : 0}|${ovKey}|${civilizationName}|${evKey}`;
}

export async function requestMirrorLlmEnrichment(params: {
  overrides: Record<string, GeneControlState>;
  chaosMirror: ChaosMirrorModel;
  civilizationName: string;
  signal?: AbortSignal;
}): Promise<MirrorEvolveResponse> {
  const { overrides, chaosMirror, civilizationName, signal } = params;
  const cacheKey = buildMirrorCacheKey(overrides, chaosMirror, civilizationName);
  const cached = enrichmentCache.get(cacheKey);
  if (cached) {
    return { mode: 'qwen_live', configured: true, enrichments: cached };
  }

  const knockedOutGenes = Object.entries(overrides)
    .filter(([id, ov]) => ov.mode === 'knocked_out' && id !== 'superconductor' && id !== 'abs_weapon')
    .map(([id]) => id);
  const injectedGenes = Object.entries(overrides)
    .filter(([, ov]) => ov.mode === 'injected')
    .map(([id, ov]) => `${id}@E${ov.mode === 'injected' ? ov.epoch : 1}`);

  const allEvents = chaosMirror.epochs.flatMap((ep) => ep.events).slice(0, 6);
  const chaosEvents = allEvents.map((ev) => ({
    eventId: ev.id,
    epoch: ev.epoch,
    operator: ev.operatorLabel,
    localName: ev.name,
    traits: [
      ev.traits.topology.label,
      ev.traits.metabolism.label,
      ev.traits.medium.label,
      ev.traits.membrane.label,
      ev.traits.rhythm.label,
      ev.traits.wildcard?.label,
    ]
      .filter(Boolean)
      .join('/'),
  }));

  try {
    const res = await fetch('/api/mirror/evolve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seed: chaosMirror.seed,
        civilizationName,
        antiEntropyTrack: chaosMirror.antiEntropyTrack.name,
        earthDivergence: chaosMirror.metrics.earthDivergence,
        knockedOutGenes,
        injectedGenes,
        culturalVector: chaosMirror.culturalVector,
        chaosEvents,
      }),
      signal,
    });
    if (!res.ok) {
      return { mode: 'local_fallback', configured: false, enrichments: null };
    }
    const data = (await res.json()) as MirrorEvolveResponse;
    if (data.mode === 'qwen_live' && data.enrichments) {
      enrichmentCache.set(cacheKey, data.enrichments);
    }
    return data;
  } catch {
    return { mode: 'local_fallback', configured: false, enrichments: null };
  }
}
