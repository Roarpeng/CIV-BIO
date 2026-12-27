import type { EpochNumber, GeneControlState, GeneNode } from '../engine/types';

export interface WorkshopSharePayload {
  v: 1;
  title: string;
  seed: number;
  stochasticEnabled: boolean;
  overrides: Record<string, GeneControlState>;
  customGenes?: GeneNode[];
}

const PREFIX = 'SPECULUM1:';

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function sanitizeOverrides(raw: unknown): Record<string, GeneControlState> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, GeneControlState> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^[a-zA-Z0-9_-]{1,48}$/.test(key)) continue;
    if (!val || typeof val !== 'object') continue;
    const obj = val as Record<string, unknown>;
    const dist =
      obj.distribution === 'monopoly' || obj.distribution === 'uniform'
        ? obj.distribution
        : undefined;
    if (obj.mode === 'knocked_out') {
      out[key] = dist ? { mode: 'knocked_out', distribution: dist } : { mode: 'knocked_out' };
    } else if (obj.mode === 'injected') {
      const ep =
        typeof obj.epoch === 'number' && obj.epoch >= 1 && obj.epoch <= 5
          ? (Math.round(obj.epoch) as EpochNumber)
          : 2;
      out[key] = dist
        ? { mode: 'injected', epoch: ep, distribution: dist }
        : { mode: 'injected', epoch: ep };
    } else if (obj.mode === 'default') {
      out[key] = dist ? { mode: 'default', distribution: dist } : { mode: 'default' };
    }
  }
  return out;
}

/**
 * 将当前平行世界配置编码为可发给好友/主播/Steam 社区的一键挑战码
 */
export function encodeWorkshopShareCode(payload: Omit<WorkshopSharePayload, 'v'>): string {
  const compact: WorkshopSharePayload = {
    v: 1,
    title: (payload.title || '自定义镜像挑战').slice(0, 32),
    seed: Math.max(0, Math.min(999999, Math.round(payload.seed || 4821))),
    stochasticEnabled: Boolean(payload.stochasticEnabled),
    overrides: sanitizeOverrides(payload.overrides),
    ...(payload.customGenes && payload.customGenes.length > 0
      ? { customGenes: payload.customGenes.slice(0, 3) }
      : {}),
  };
  return `${PREFIX}${utf8ToBase64(JSON.stringify(compact))}`;
}

/**
 * 严格校验并解码创意工坊挑战码；任何非法或损坏字符串返回 null（绝不抛异常）
 */
export function decodeWorkshopShareCode(code: string): WorkshopSharePayload | null {
  try {
    const trimmed = code.trim();
    if (!trimmed.startsWith(PREFIX)) return null;
    const rawJson = base64ToUtf8(trimmed.slice(PREFIX.length).trim());
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || parsed.v !== 1) return null;
    const seed =
      typeof parsed.seed === 'number' && Number.isFinite(parsed.seed)
        ? Math.max(0, Math.min(999999, Math.round(parsed.seed)))
        : 4821;
    const title =
      typeof parsed.title === 'string' && parsed.title.trim().length > 0
        ? parsed.title.trim().slice(0, 32)
        : '导入的镜像挑战';
    const overrides = sanitizeOverrides(parsed.overrides);
    const customGenes = Array.isArray(parsed.customGenes)
      ? (parsed.customGenes.filter((g) => g && typeof g === 'object' && typeof (g as GeneNode).id === 'string').slice(0, 3) as GeneNode[])
      : [];
    return {
      v: 1,
      title,
      seed,
      stochasticEnabled: Boolean(parsed.stochasticEnabled),
      overrides,
      ...(customGenes.length > 0 ? { customGenes } : {}),
    };
  } catch {
    return null;
  }
}
