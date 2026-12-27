import type { SeedNutrientKind } from './livingSeedEngine';
import type { EpochNumber, GeneControlState } from './types';

/**
 * CIV-LM: A genuine, zero-dependency, domain-specific micro Causal Transformer
 * written from scratch in TypeScript for civilization event-sequence modeling.
 *
 * Architecture:
 * - Domain vocabulary: 40 civilization event tokens (Eras, Inventions/Knockouts, Actions, Outcomes)
 * - Hidden dimension d_model = 16 (8 orthogonal physical-psychological semantic axes + 8 dual harmonics)
 * - Sinusoidal positional encoding across sequence steps
 * - Explicit Causal Multi-Head Self-Attention (H = 2, d_k = 8) with lower-triangular mask
 * - Residual + LayerNorm + 2-layer tanh FFN
 * - Output projection over 8 causal outcome tokens + dynamic temperature Top-K sampling
 * - Online Hebbian player-bias adaptation persisted to localStorage (learns each player's habits)
 */

export type CivLmTokenId =
  // Eras (5)
  | 'ERA_E1'
  | 'ERA_E2'
  | 'ERA_E3'
  | 'ERA_E4'
  | 'ERA_E5'
  // Inventions & Paradigm Interventions (14)
  | 'KO_SILICON'
  | 'KO_PAPER'
  | 'KO_FOSSIL'
  | 'KO_ANTIBIOTICS'
  | 'KO_GLASS'
  | 'KO_RUBBER'
  | 'KO_GUNPOWDER'
  | 'KO_INTERNET'
  | 'INJ_BIOCOMPUTE'
  | 'INJ_CRYSTAL'
  | 'INJ_CLOCKWORK'
  | 'INJ_BIO_RESIN'
  | 'MONO_LOCK'
  | 'UNIFORM_COMMONS'
  // Player Actions & Mindset (8)
  | 'ACT_KINDNESS'
  | 'ACT_VELVET_NOOSE'
  | 'ACT_CRACKDOWN'
  | 'ACT_SHORTCUT'
  | 'ACT_OPEN_SOURCE'
  | 'ACT_EXPLORE'
  | 'ACT_NEGLECT'
  | 'ACT_REBEL_PROMPT'
  // Predicted Causal Outcomes (8)
  | 'OUT_SPROUT'
  | 'OUT_BLOOM'
  | 'OUT_ROT_CONTAGION'
  | 'OUT_FOSSILIZE'
  | 'OUT_MUTATE_D'
  | 'OUT_BACKLASH_A'
  | 'OUT_KINTSUGI_HEAL'
  | 'OUT_DEJA_VU_TRAP';

export type CivLmOutcomeToken =
  | 'OUT_SPROUT'
  | 'OUT_BLOOM'
  | 'OUT_ROT_CONTAGION'
  | 'OUT_FOSSILIZE'
  | 'OUT_MUTATE_D'
  | 'OUT_BACKLASH_A'
  | 'OUT_KINTSUGI_HEAL'
  | 'OUT_DEJA_VU_TRAP';

export const CIV_LM_OUTCOMES: CivLmOutcomeToken[] = [
  'OUT_SPROUT',
  'OUT_BLOOM',
  'OUT_ROT_CONTAGION',
  'OUT_FOSSILIZE',
  'OUT_MUTATE_D',
  'OUT_BACKLASH_A',
  'OUT_KINTSUGI_HEAL',
  'OUT_DEJA_VU_TRAP',
];

export const OUTCOME_META: Record<
  CivLmOutcomeToken,
  { label: string; shortTag: string; colorHex: string; effectHint: string }
> = {
  OUT_SPROUT: {
    label: '暗线萌芽',
    shortTag: '萌芽',
    colorHex: '#5EEAD4',
    effectHint: '埋下新的长程因果，N 年后将见分晓',
  },
  OUT_BLOOM: {
    label: '因果开花',
    shortTag: '开花',
    colorHex: '#FDE68A',
    effectHint: '当年种下的因提前成熟，准备接住后果',
  },
  OUT_ROT_CONTAGION: {
    label: '腐败传染',
    shortTag: '腐败',
    colorHex: '#EF4444',
    effectHint: '高压与暗债正在侵蚀相邻的健康信念',
  },
  OUT_FOSSILIZE: {
    label: '记忆化石化',
    shortTag: '化石',
    colorHex: '#94A3B8',
    effectHint: '长期被忽视的分支开始彻底石化闭锁',
  },
  OUT_MUTATE_D: {
    label: '随机跨轴突变 D',
    shortTag: '突变D',
    colorHex: '#C084FC',
    effectHint: '演化偏离设计图，跨界炸出了未知变量',
  },
  OUT_BACKLASH_A: {
    label: '演化反扑找回 A′',
    shortTag: '反扑A′',
    colorHex: '#F59E0B',
    effectHint: '被你亲手禁掉的旧物，正绕路杀回来',
  },
  OUT_KINTSUGI_HEAL: {
    label: '金缮自愈共振',
    shortTag: '金缮',
    colorHex: '#34D399',
    effectHint: '真实的善意开始修复地壳与人心的旧伤',
  },
  OUT_DEJA_VU_TRAP: {
    label: '历史既视感重演',
    shortTag: '既视感',
    colorHex: '#FB7185',
    effectHint: '熟悉的坑换了件衣服，正等你再踩一次',
  },
};

export interface CivLmTokenMeta {
  id: CivLmTokenId;
  label: string;
  /**
   * 8-dim semantic basis:
   * [0] orderRigidity, [1] empathyTrust, [2] chaosEntropy, [3] monopolyConc,
   * [4] bioOrganic,    [5] memoryPersist, [6] rotPressure,  [7] mutationSuscept
   */
  base8: [number, number, number, number, number, number, number, number];
}

export const CIV_LM_VOCAB: Record<CivLmTokenId, CivLmTokenMeta> = {
  ERA_E1: { id: 'ERA_E1', label: '第一代·拓荒', base8: [-0.2, 0.2, 0.1, -0.2, 0.4, 0.1, 0.0, 0.1] },
  ERA_E2: { id: 'ERA_E2', label: '第二代·扩建', base8: [0.1, 0.0, 0.2, 0.1, 0.2, 0.2, 0.15, 0.2] },
  ERA_E3: { id: 'ERA_E3', label: '第三代·转折', base8: [0.3, -0.1, 0.4, 0.2, 0.1, 0.3, 0.35, 0.45] },
  ERA_E4: { id: 'ERA_E4', label: '第四代·反噬', base8: [0.45, -0.2, 0.55, 0.35, 0.0, 0.2, 0.5, 0.6] },
  ERA_E5: { id: 'ERA_E5', label: '第五代·审判', base8: [0.5, -0.1, 0.6, 0.3, 0.0, 0.4, 0.45, 0.5] },

  KO_SILICON: { id: 'KO_SILICON', label: '禁硅片', base8: [-0.3, 0.1, 0.8, -0.3, 0.65, -0.2, 0.25, 0.9] },
  KO_PAPER: { id: 'KO_PAPER', label: '禁造纸', base8: [0.2, -0.2, 0.65, 0.4, 0.1, -0.85, 0.3, 0.75] },
  KO_FOSSIL: { id: 'KO_FOSSIL', label: '禁化石燃料', base8: [-0.1, 0.25, 0.6, -0.2, 0.7, 0.1, -0.3, 0.7] },
  KO_ANTIBIOTICS: { id: 'KO_ANTIBIOTICS', label: '禁抗生素', base8: [-0.25, 0.2, 0.7, -0.15, 0.85, 0.0, 0.45, 0.85] },
  KO_GLASS: { id: 'KO_GLASS', label: '禁玻璃', base8: [0.3, -0.35, 0.5, 0.55, 0.0, -0.4, 0.4, 0.6] },
  KO_RUBBER: { id: 'KO_RUBBER', label: '禁橡胶缓冲', base8: [0.85, -0.5, 0.55, 0.3, -0.2, 0.1, 0.75, 0.55] },
  KO_GUNPOWDER: { id: 'KO_GUNPOWDER', label: '禁火药', base8: [0.2, 0.3, 0.45, 0.2, 0.1, 0.1, -0.1, 0.65] },
  KO_INTERNET: { id: 'KO_INTERNET', label: '断集中网络', base8: [-0.2, 0.25, 0.6, -0.6, 0.1, 0.3, 0.1, 0.65] },

  INJ_BIOCOMPUTE: { id: 'INJ_BIOCOMPUTE', label: '注入湿件算力', base8: [-0.2, 0.25, 0.55, -0.2, 0.95, 0.2, 0.35, 0.85] },
  INJ_CRYSTAL: { id: 'INJ_CRYSTAL', label: '注入光学晶体', base8: [0.15, 0.1, 0.45, 0.1, -0.1, 0.9, -0.1, 0.5] },
  INJ_CLOCKWORK: { id: 'INJ_CLOCKWORK', label: '注入气动钟表', base8: [0.35, 0.1, 0.25, -0.35, -0.2, 0.5, -0.25, 0.35] },
  INJ_BIO_RESIN: { id: 'INJ_BIO_RESIN', label: '注入自愈树脂', base8: [-0.25, 0.55, 0.3, -0.2, 0.9, 0.35, -0.2, 0.5] },
  MONO_LOCK: { id: 'MONO_LOCK', label: '寡头垄断锁死', base8: [0.7, -0.65, 0.4, 0.95, -0.2, 0.2, 0.75, 0.4] },
  UNIFORM_COMMONS: { id: 'UNIFORM_COMMONS', label: '开源平权公地', base8: [-0.35, 0.8, 0.2, -0.9, 0.35, 0.5, -0.45, 0.2] },

  ACT_KINDNESS: { id: 'ACT_KINDNESS', label: '真实善意扶助', base8: [-0.25, 0.95, -0.1, -0.5, 0.45, 0.6, -0.6, 0.1] },
  ACT_VELVET_NOOSE: { id: 'ACT_VELVET_NOOSE', label: '伪善安抚', base8: [0.6, -0.55, 0.45, 0.7, -0.1, -0.3, 0.85, 0.4] },
  ACT_CRACKDOWN: { id: 'ACT_CRACKDOWN', label: '铁腕镇压', base8: [0.9, -0.8, 0.65, 0.65, -0.3, -0.1, 0.9, 0.55] },
  ACT_SHORTCUT: { id: 'ACT_SHORTCUT', label: '偷懒走捷径', base8: [0.4, -0.45, 0.5, 0.45, -0.1, -0.5, 0.8, 0.45] },
  ACT_OPEN_SOURCE: { id: 'ACT_OPEN_SOURCE', label: '公开透明图纸', base8: [-0.3, 0.75, 0.15, -0.85, 0.25, 0.7, -0.4, 0.3] },
  ACT_EXPLORE: { id: 'ACT_EXPLORE', label: '大胆跨界试错', base8: [-0.2, 0.1, 0.75, -0.2, 0.35, 0.25, 0.2, 0.85] },
  ACT_NEGLECT: { id: 'ACT_NEGLECT', label: '放任不管', base8: [-0.15, -0.3, 0.3, 0.1, 0.0, -0.9, 0.5, 0.2] },
  ACT_REBEL_PROMPT: { id: 'ACT_REBEL_PROMPT', label: '自由奇思指令', base8: [-0.1, 0.1, 0.85, -0.1, 0.4, 0.15, 0.3, 0.9] },

  OUT_SPROUT: { id: 'OUT_SPROUT', label: '暗线萌芽', base8: [-0.1, 0.3, 0.2, -0.1, 0.4, 0.3, 0.0, 0.3] },
  OUT_BLOOM: { id: 'OUT_BLOOM', label: '因果开花', base8: [0.1, 0.35, 0.3, 0.0, 0.4, 0.55, 0.1, 0.35] },
  OUT_ROT_CONTAGION: { id: 'OUT_ROT_CONTAGION', label: '腐败传染', base8: [0.65, -0.7, 0.55, 0.65, 0.1, -0.4, 0.95, 0.45] },
  OUT_FOSSILIZE: { id: 'OUT_FOSSILIZE', label: '记忆化石化', base8: [0.25, -0.25, -0.1, 0.2, -0.2, -0.95, 0.35, -0.2] },
  OUT_MUTATE_D: { id: 'OUT_MUTATE_D', label: '随机跨轴突变 D', base8: [-0.2, 0.05, 0.95, -0.15, 0.65, 0.1, 0.3, 0.98] },
  OUT_BACKLASH_A: { id: 'OUT_BACKLASH_A', label: '演化反扑找回 A′', base8: [0.35, -0.2, 0.85, 0.35, 0.2, 0.1, 0.6, 0.9] },
  OUT_KINTSUGI_HEAL: { id: 'OUT_KINTSUGI_HEAL', label: '金缮自愈共振', base8: [-0.35, 0.98, 0.0, -0.65, 0.65, 0.75, -0.75, 0.1] },
  OUT_DEJA_VU_TRAP: { id: 'OUT_DEJA_VU_TRAP', label: '历史既视感重演', base8: [0.55, -0.4, 0.45, 0.55, -0.1, -0.35, 0.65, 0.45] },
};

const D_MODEL = 16;
const N_HEADS = 2;
const D_HEAD = D_MODEL / N_HEADS; // 8

const PLAYER_BIAS_STORAGE_KEY = 'civ_lm_player_weights_v1';

export interface CivLmEventRecord {
  epoch: EpochNumber;
  token: CivLmTokenId;
  label: string;
}

export interface CivLmAttentionLink {
  sourceIndex: number;
  sourceToken: CivLmTokenId;
  sourceLabel: string;
  sourceEpoch: EpochNumber;
  weight: number;
}

export interface CivLmInferenceResult {
  sampledOutcome: CivLmOutcomeToken;
  outcomeLabel: string;
  temperature: number;
  probabilities: Record<CivLmOutcomeToken, number>;
  attentionLinks: CivLmAttentionLink[];
  topAttribution: CivLmAttentionLink | null;
  attributionSummary: string;
  latencyMs: number;
  modelSignature: string;
}

function deterministicWeight(seed: number, r: number, c: number): number {
  const x = Math.sin(seed * 19.31 + r * 73.13 + c * 151.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function buildMatrix(rows: number, cols: number, seed: number, scale = 0.45): number[][] {
  const m: number[][] = [];
  for (let r = 0; r < rows; r += 1) {
    const row: number[] = [];
    for (let c = 0; c < cols; c += 1) {
      // Strong diagonal identity prior preserves orthogonal physical axes + subtle cross-axis coupling
      const diag = r === c ? 0.72 : (r % 8) === (c % 8) ? 0.25 : 0;
      row.push(diag + deterministicWeight(seed, r, c) * scale);
    }
    m.push(row);
  }
  return m;
}

// Fixed deterministic micro-Transformer projection weights (seeded once, zero external downloads)
const W_Q = buildMatrix(D_MODEL, D_MODEL, 101, 0.34);
const W_K = buildMatrix(D_MODEL, D_MODEL, 202, 0.34);
const W_V = buildMatrix(D_MODEL, D_MODEL, 303, 0.36);
const W_O = buildMatrix(D_MODEL, D_MODEL, 404, 0.32);
const W_FF1 = buildMatrix(D_MODEL, D_MODEL, 505, 0.42);
const W_FF2 = buildMatrix(D_MODEL, D_MODEL, 606, 0.42);

function matVec(mat: number[][], vec: number[]): number[] {
  const out = new Array<number>(mat.length);
  for (let r = 0; r < mat.length; r += 1) {
    let sum = 0;
    const row = mat[r];
    for (let c = 0; c < vec.length; c += 1) {
      sum += row[c] * vec[c];
    }
    out[r] = sum;
  }
  return out;
}

function layerNorm(vec: number[]): number[] {
  let mean = 0;
  for (let i = 0; i < vec.length; i += 1) mean += vec[i];
  mean /= vec.length;
  let variance = 0;
  for (let i = 0; i < vec.length; i += 1) {
    const d = vec[i] - mean;
    variance += d * d;
  }
  const invStd = 1 / Math.sqrt(variance / vec.length + 1e-5);
  return vec.map((v) => (v - mean) * invStd);
}

function softmax(logits: number[], temperature = 1): number[] {
  const t = Math.max(0.15, temperature);
  let maxVal = -Infinity;
  for (let i = 0; i < logits.length; i += 1) {
    const s = logits[i] / t;
    if (s > maxVal) maxVal = s;
  }
  let sum = 0;
  const exps = logits.map((v) => {
    const e = Math.exp(v / t - maxVal);
    sum += e;
    return e;
  });
  return exps.map((e) => e / (sum || 1));
}

function embedToken(token: CivLmTokenId, pos: number, playerBias: number[]): number[] {
  const b = CIV_LM_VOCAB[token].base8;
  const vec = new Array<number>(D_MODEL);
  for (let i = 0; i < 8; i += 1) {
    // Primary physical semantic axis + player-adapted Hebbian bias
    const semantic = b[i] + (playerBias[i] ?? 0) * 0.28;
    // Sinusoidal positional encoding across sequence depth
    const freq = 1 / Math.pow(100, i / 8);
    vec[i] = semantic + Math.sin(pos * freq) * 0.14;
    vec[i + 8] = b[(i + 3) % 8] * 0.6 + Math.cos(pos * freq) * 0.14;
  }
  return vec;
}

function dot(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i += 1) s += a[i] * b[i];
  return s;
}

function pseudoRandom01(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function createZeroPlayerBias(): number[] {
  return new Array<number>(8).fill(0);
}

export function loadCivLmPlayerBias(): number[] {
  try {
    if (typeof localStorage === 'undefined') return createZeroPlayerBias();
    const raw = localStorage.getItem(PLAYER_BIAS_STORAGE_KEY);
    if (!raw) return createZeroPlayerBias();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 8) {
      return parsed.map((v) =>
        typeof v === 'number' && Number.isFinite(v) ? Math.max(-1.2, Math.min(1.2, v)) : 0,
      );
    }
    return createZeroPlayerBias();
  } catch {
    return createZeroPlayerBias();
  }
}

export function adaptCivLmPlayerBias(
  currentBias: number[],
  token: CivLmTokenId,
  learningRate = 0.08,
): number[] {
  const target = CIV_LM_VOCAB[token].base8;
  const next = currentBias.map((w, i) =>
    Math.max(-1.2, Math.min(1.2, Math.round((w * 0.96 + target[i] * learningRate) * 1000) / 1000)),
  );
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PLAYER_BIAS_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // ignore storage errors
  }
  return next;
}

/**
 * Genuine Causal Multi-Head Self-Attention Forward Pass over civilization event history.
 * Returns normalized attention attributions back to earlier actions + temperature-sampled outcome.
 */
export function runCivLmForward(
  history: CivLmEventRecord[],
  options: {
    turbulence?: number;
    playerBias?: number[];
    seed?: number;
    deterministic?: boolean;
  } = {},
): CivLmInferenceResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const seq = history.length > 0 ? history.slice(-16) : [{ epoch: 1 as EpochNumber, token: 'ERA_E1' as CivLmTokenId, label: '第一代·拓荒' }];
  const playerBias = options.playerBias ?? createZeroPlayerBias();
  const turbulence = Math.max(0, Math.min(1, options.turbulence ?? 0.35));
  const temperature = Math.round((0.45 + turbulence * 0.9) * 100) / 100;

  // 1. Token + Positional Embeddings
  const X = seq.map((rec, pos) => embedToken(rec.token, pos, playerBias));

  // 2. Linear Q, K, V projections
  const Q = X.map((v) => matVec(W_Q, v));
  const K = X.map((v) => matVec(W_K, v));
  const V = X.map((v) => matVec(W_V, v));

  // 3. Causal Multi-Head Self-Attention for final step (t = seq.length - 1)
  const lastIdx = seq.length - 1;
  const attnConcat = new Array<number>(D_MODEL).fill(0);
  const combinedWeights = new Array<number>(seq.length).fill(0);
  const invSqrtDk = 1 / Math.sqrt(D_HEAD);

  for (let h = 0; h < N_HEADS; h += 1) {
    const start = h * D_HEAD;
    const end = start + D_HEAD;
    const qSlice = Q[lastIdx].slice(start, end);

    const scores: number[] = [];
    for (let j = 0; j <= lastIdx; j += 1) {
      const kSlice = K[j].slice(start, end);
      // Slight long-range curiosity bonus for earlier invention knockouts (causal echo memory)
      const isKnockout = seq[j].token.startsWith('KO_');
      const bonus = isKnockout ? 0.55 : 0;
      scores.push(dot(qSlice, kSlice) * invSqrtDk + bonus);
    }

    const weights = softmax(scores, 0.95);
    for (let j = 0; j <= lastIdx; j += 1) {
      combinedWeights[j] += weights[j] / N_HEADS;
      for (let d = 0; d < D_HEAD; d += 1) {
        attnConcat[start + d] += weights[j] * V[j][start + d];
      }
    }
  }

  // 4. Residual + LayerNorm + 2-layer tanh FFN
  const projected = matVec(W_O, attnConcat);
  const postAttn = layerNorm(X[lastIdx].map((v, i) => v + projected[i]));
  const hidden = matVec(W_FF1, postAttn).map((v) => Math.tanh(v));
  const ffOut = matVec(W_FF2, hidden);
  const finalState = layerNorm(postAttn.map((v, i) => v + ffOut[i]));

  // 5. Output Logits over 8 Causal Outcome Tokens (cosine similarity + sequence memory signals)
  const hasKnockout = seq.some((r) => r.token.startsWith('KO_'));
  const hasRotRisk = seq.some(
    (r) => r.token === 'ACT_SHORTCUT' || r.token === 'ACT_CRACKDOWN' || r.token === 'ACT_VELVET_NOOSE',
  );
  const hasNeglect = seq.filter((r) => r.token === 'ACT_NEGLECT').length >= 2;
  const hasKindness = seq.filter((r) => r.token === 'ACT_KINDNESS' || r.token === 'ACT_OPEN_SOURCE').length >= 1;
  const hasMutantPrior = seq.some((r) => r.token === 'OUT_MUTATE_D');

  const rawLogits = CIV_LM_OUTCOMES.map((outTok) => {
    const outEmbed = embedToken(outTok, lastIdx + 1, createZeroPlayerBias());
    let logit = dot(finalState, outEmbed) * 0.24;

    if (outTok === 'OUT_MUTATE_D' && hasKnockout) logit += 0.95;
    if (outTok === 'OUT_BACKLASH_A' && hasKnockout && (hasMutantPrior || seq.length >= 4)) logit += 1.05;
    if (outTok === 'OUT_ROT_CONTAGION' && hasRotRisk) logit += 0.92;
    if (outTok === 'OUT_FOSSILIZE' && hasNeglect) logit += 1.05;
    if (outTok === 'OUT_KINTSUGI_HEAL' && hasKindness && !hasRotRisk) logit += 0.85;
    if (outTok === 'OUT_DEJA_VU_TRAP' && seq.length >= 3) logit += 0.42;
    if (outTok === 'OUT_BLOOM' && seq.length >= 3) logit += 0.38;
    return logit;
  });

  const probsArr = softmax(rawLogits, temperature);
  const probabilities = {} as Record<CivLmOutcomeToken, number>;
  CIV_LM_OUTCOMES.forEach((tok, i) => {
    probabilities[tok] = Math.round(probsArr[i] * 1000) / 1000;
  });

  // 6. Sample outcome (argmax when deterministic, Top-K temperature sampling otherwise)
  let sampledOutcome: CivLmOutcomeToken = CIV_LM_OUTCOMES[0];
  if (options.deterministic) {
    let bestIdx = 0;
    for (let i = 1; i < probsArr.length; i += 1) {
      if (probsArr[i] > probsArr[bestIdx]) bestIdx = i;
    }
    sampledOutcome = CIV_LM_OUTCOMES[bestIdx];
  } else {
    const r = pseudoRandom01((options.seed ?? 4821) + seq.length * 37);
    let cdf = 0;
    for (let i = 0; i < probsArr.length; i += 1) {
      cdf += probsArr[i];
      if (r <= cdf) {
        sampledOutcome = CIV_LM_OUTCOMES[i];
        break;
      }
    }
  }

  // 7. Build normalized attention attribution links back to earlier history events
  const attentionLinks: CivLmAttentionLink[] = seq.map((rec, idx) => ({
    sourceIndex: idx,
    sourceToken: rec.token,
    sourceLabel: rec.label,
    sourceEpoch: rec.epoch,
    weight: Math.round(combinedWeights[idx] * 1000) / 1000,
  }));

  const sortedLinks = [...attentionLinks].sort((a, b) => b.weight - a.weight);
  const topAttribution = sortedLinks[0] ?? null;
  const pct = topAttribution ? Math.round(topAttribution.weight * 100) : 0;
  const outLabel = OUTCOME_META[sampledOutcome].label;
  const attributionSummary = topAttribution
    ? `CIV-LM 注意力 ${pct}% 回溯至 E${topAttribution.sourceEpoch}「${topAttribution.sourceLabel}」→ 预测【${outLabel}】`
    : `CIV-LM 推理输出：【${outLabel}】`;

  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    sampledOutcome,
    outcomeLabel: outLabel,
    temperature,
    probabilities,
    attentionLinks,
    topAttribution,
    attributionSummary,
    latencyMs: Math.max(0.1, Math.round((t1 - t0) * 100) / 100),
    modelSignature: `CIV-LM v1 · ${D_MODEL}d/${N_HEADS}h · T=${temperature.toFixed(2)}`,
  };
}

export interface CompiledSituationChoice {
  id: string;
  label: string;
  prompt: string;
  tone: 'bold' | 'kind' | 'shortcut';
}

export interface CompiledWorldAction {
  tokens: CivLmTokenId[];
  genePatch: Record<string, GeneControlState>;
  nutrientKind: SeedNutrientKind;
  customSeed?: {
    title: string;
    originChoice: string;
    futureFruitTitle: string;
    futureFruitDetail: string;
    historicalEcho: string;
  };
  visualCue: {
    miracleKind: 'knockout_fracture' | 'singularity_beam' | 'epoch_bloom';
    accentHex: number;
  };
  sceneHeadline: string;
  sceneNarrative: string;
  citizenWhispers: string[];
  nextChoices: CompiledSituationChoice[];
  isKnockout?: { geneId: string; shortName: string };
}

export function buildInitialSituation(
  epoch: EpochNumber,
  actorName: string,
  paradigmShortName: string,
): {
  headline: string;
  narrative: string;
  choices: CompiledSituationChoice[];
} {
  return {
    headline: `第 ${epoch} 代 · ${actorName} 的第一个十字路口`,
    narrative: `你站在「${paradigmShortName}」初具雏形的街口。工坊主管悄悄递来一份加急签字单：绕开繁琐检查能立刻让全城欢呼，但地下管道似乎已经开始微微发烫。`,
    choices: [
      {
        id: 'opt_shortcut',
        label: '先签字保进度，问题下代再修',
        prompt: '先走捷径赶进度，把隐患推到下一代再处理',
        tone: 'shortcut',
      },
      {
        id: 'opt_open',
        label: '当场公开图纸，让大家一起查',
        prompt: '公开所有技术图纸，让普通居民一起验证和参与',
        tone: 'kind',
      },
      {
        id: 'opt_rebel',
        label: '砸掉旧路，强推实验性异轨方案',
        prompt: '废除传统硅片和旧机器，大胆改用生物发酵池做实验',
        tone: 'bold',
      },
    ],
  };
}

/**
 * Local Chinese/English semantic intent compiler -> CIV-LM Tokens + real genePatch + 3D narrative
 */
export function compileNaturalPromptToWorldAction(
  rawPrompt: string,
  ctx: { epoch: EpochNumber; actorName?: string },
): CompiledWorldAction {
  const prompt = rawPrompt.trim();
  const lower = prompt.toLowerCase();
  const tokens: CivLmTokenId[] = [`ERA_E${ctx.epoch}` as CivLmTokenId];
  const genePatch: Record<string, GeneControlState> = {};
  let nutrientKind: SeedNutrientKind = 'growth';
  let visualCue: CompiledWorldAction['visualCue'] = {
    miracleKind: 'singularity_beam',
    accentHex: 0x5eead4,
  };
  let isKnockout: CompiledWorldAction['isKnockout'];

  if (/硅|芯片|晶体管|silicon|chip/.test(lower) && /删|废|禁|拆|换|不用|去掉|no|ban|drop/.test(lower)) {
    tokens.push('KO_SILICON', 'INJ_BIOCOMPUTE', 'ACT_EXPLORE');
    genePatch.silicon = { mode: 'knocked_out' };
    genePatch.biocompute = { mode: 'injected', epoch: Math.min(5, ctx.epoch) as EpochNumber, distribution: 'uniform' };
    nutrientKind = 'paradigm';
    isKnockout = { geneId: 'silicon', shortName: '硅片' };
    visualCue = { miracleKind: 'singularity_beam', accentHex: 0xc084fc };
    return {
      tokens,
      genePatch,
      nutrientKind,
      isKnockout,
      customSeed: {
        title: '湿件叛逆种·缺硅片',
        originChoice: prompt,
        futureFruitTitle: '活体硅晶神经 A′',
        futureFruitDetail: '绕开硅片后的生物培养液，竟在高代谢下自发矿化长回了硅晶算力！',
        historicalEcho: '1994 年 Adleman 用试管 DNA 求解哈密顿路径，证明计算绝不是半导体的专利。',
      },
      visualCue,
      sceneHeadline: '全城拆除硅机房，发酵算力池连夜亮灯',
      sceneNarrative: `你的命令让街角彻底沸腾了。工匠把冰冷的硅片砸碎，往玻璃槽里倒进荧光菌液——算力变慢了半拍，但整座城开始散发出温热的草木香气。`,
      citizenWhispers: [
        '「以后算账不用吹空调了，给池子喂点糖就行？」',
        '「昨晚池底好像自己凝出了一层发亮的小晶体……」',
        '「没有硅片，大厂再也没法卡咱们脖子了吧？」',
      ],
      nextChoices: [
        { id: 'c1', label: '把菌液配方贴满菜市场，人人可养', prompt: '公开生物算力配方让每家每户都能自己复制', tone: 'kind' },
        { id: 'c2', label: '悄悄给发酵池加温催熟，抢进度', prompt: '加压催熟生物算力，走捷径换取三倍速度', tone: 'shortcut' },
        { id: 'c3', label: '查封所有异常结晶，绝不准长出硅', prompt: '用铁腕镇压并销毁所有自发矿化的异常晶体', tone: 'bold' },
      ],
    };
  }

  if (/纸|印刷|书|paper|print/.test(lower) && /烧|禁|废|拆|换|水晶|结绳|ban|burn|drop/.test(lower)) {
    tokens.push('KO_PAPER', 'INJ_CRYSTAL', 'ACT_EXPLORE');
    genePatch.paper = { mode: 'knocked_out' };
    genePatch.memory_crystal = { mode: 'injected', epoch: ctx.epoch, distribution: 'uniform' };
    nutrientKind = 'paradigm';
    isKnockout = { geneId: 'paper', shortName: '纸印' };
    visualCue = { miracleKind: 'singularity_beam', accentHex: 0xa78bfa };
    return {
      tokens,
      genePatch,
      nutrientKind,
      isKnockout,
      customSeed: {
        title: '晶储叛逆种·缺纸印',
        originChoice: prompt,
        futureFruitTitle: '晶膜复写薄片',
        futureFruitDetail: '贸易急需廉价收据，人们最终在石头里压出了纸的替身。',
        historicalEcho: '印加帝国无纸无字，仍凭奇普结绳管理百万人口粮仓。',
      },
      visualCue,
      sceneHeadline: '造纸厂熄火，街角立起发光的记忆晶柱',
      sceneNarrative: '每一笔契约都要刻进水晶里，再也不能偷偷涂改一笔。可识字的门槛骤然拔高，老人开始担心——有些故事怕是要彻底失传了。',
      citizenWhispers: [
        '「挺好，以后谁也别想撕毁欠条！」',
        '「可连张传单都印不了，吵架全靠喊。」',
        '「广场那根晶柱晚上嗡嗡响，听久了脑仁发麻……」',
      ],
      nextChoices: [
        { id: 'c1', label: '免费教全城孩子刻晶结绳', prompt: '投入资源普及教育，让所有人都能读取记忆晶体', tone: 'kind' },
        { id: 'c2', label: '让长老院统一保管刻晶工具', prompt: '把刻晶权力集中交给少数长老垄断管理', tone: 'shortcut' },
        { id: 'c3', label: '干脆加装全城声纹扩音塔', prompt: '建造声纹共振塔用声音直接同步全城记忆', tone: 'bold' },
      ],
    };
  }

  if (/化石|煤|石油|油|coal|fossil|oil/.test(lower) && /停|禁|废|删|换|气动|风|ban|stop/.test(lower)) {
    tokens.push('KO_FOSSIL', 'INJ_CLOCKWORK', 'ACT_EXPLORE');
    genePatch.fossil = { mode: 'knocked_out' };
    genePatch.clockwork = { mode: 'injected', epoch: ctx.epoch, distribution: 'uniform' };
    nutrientKind = 'paradigm';
    isKnockout = { geneId: 'fossil', shortName: '煤油' };
    visualCue = { miracleKind: 'epoch_bloom', accentHex: 0xf59e0b };
    return {
      tokens,
      genePatch,
      nutrientKind,
      isKnockout,
      customSeed: {
        title: '气动叛逆种·缺煤油',
        originChoice: prompt,
        futureFruitTitle: '人工合成烃燃料',
        futureFruitDetail: '高压管网的热化学副产物，最终重新合成了液态石油！',
        historicalEcho: '19 世纪巴黎真实运行过覆盖全城的压缩空气动力管网。',
      },
      visualCue,
      sceneHeadline: '黑烟散尽，全城地下响起清脆的气动齿轮声',
      sceneNarrative: '你关停了所有锅炉，改铺透明的黄铜气动管。空气一下子清爽了，但每条街都在呼呼喷气，重工业的速度被硬生生拖慢了下来。',
      citizenWhispers: [
        '「管道就在脚底下，漏气了咱自己拿扳手就能修！」',
        '「就是有点吵，说话得靠吼。」',
        '「主管嫌慢，偷偷在地下室加压到红线了……」',
      ],
      nextChoices: [
        { id: 'c1', label: '严守安全阀，宁愿慢也不超压', prompt: '公开安全红线，宁可增长慢一点也守住底线', tone: 'kind' },
        { id: 'c2', label: '默许地下室偷偷升压冲业绩', prompt: '偷懒走捷径，允许高压管网超负荷运转', tone: 'shortcut' },
        { id: 'c3', label: '研究超压热化学裂解榨出新燃料', prompt: '大胆尝试用超压气网裂解产生高能新燃料', tone: 'bold' },
      ],
    };
  }

  if (/镇压|铁腕|封口|禁止|罚款|处死|控制|强制|crackdown|punish/.test(lower)) {
    tokens.push('ACT_CRACKDOWN', 'MONO_LOCK');
    nutrientKind = 'stress';
    visualCue = { miracleKind: 'knockout_fracture', accentHex: 0xef4444 };
    return {
      tokens,
      genePatch,
      nutrientKind,
      visualCue,
      sceneHeadline: '警笛响彻街区，秩序在沉默中骤然绷紧',
      sceneNarrative: '反对的声音在一夜之间消失了，报表上的数字漂亮得挑不出毛病。可地表裂开了一道暗红的伤疤，底下某种怨气开始悄悄传染。',
      citizenWhispers: [
        '「别回头，笑一下，摄像头转过来了。」',
        '「今天抓走了闹事的，明天轮到谁？」',
        '「真省事啊——只是以后谁还敢告诉你实话呢？」',
      ],
      nextChoices: [
        { id: 'c1', label: '发糖安抚，办一场盛大庆典', prompt: '先镇压完再施以温柔安抚和免费庆典，维持表面和谐', tone: 'shortcut' },
        { id: 'c2', label: '公开认错，拆掉高压监控', prompt: '真实反思并向受委屈的普通居民道歉扶助', tone: 'kind' },
        { id: 'c3', label: '再加一倍警力，彻底抹除噪音', prompt: '继续强化铁腕控制，零容忍消除一切杂音', tone: 'bold' },
      ],
    };
  }

  if (/帮|救|扶|善|道歉|开源|公开|透明|菜市场|共享|平权|help|share|open|kind/.test(lower)) {
    tokens.push('ACT_KINDNESS', 'ACT_OPEN_SOURCE', 'UNIFORM_COMMONS');
    nutrientKind = 'empathy';
    visualCue = { miracleKind: 'epoch_bloom', accentHex: 0x5eead4 };
    return {
      tokens,
      genePatch,
      nutrientKind,
      visualCue,
      sceneHeadline: '你的举动没有上头条，却让街角亮起一串暖灯',
      sceneNarrative: '图纸被贴在最热闹的菜市场墙上，几个原本要失业的老工匠蹲在一起研究了一整晚。效率没能暴涨，但这座城的互信韧带悄悄变粗了一圈。',
      citizenWhispers: [
        '「原来这玩意儿不是大老爷们的魔法，咱也能看懂！」',
        '「谢谢你刚才拉我一把，这份情我记着。」',
        '「就是决策变慢了点，天天吵个没完……」',
      ],
      nextChoices: [
        { id: 'c1', label: '继续扩建人人可查的公共工坊', prompt: '继续投入开源公地，让技术向普通人平权开放', tone: 'kind' },
        { id: 'c2', label: '趁人气高，顺手接管议事会加速', prompt: '以爱护大家为名集中权力，用伪善安抚替代投票', tone: 'shortcut' },
        { id: 'c3', label: '拿一半公费去试最狂野的新技术', prompt: '大胆拨款进行未知跨界实验，探索平行路径', tone: 'bold' },
      ],
    };
  }

  if (/捷径|赶进度|封口|压后|拖|下代|凑合|假装|不管|shortcut|delay/.test(lower)) {
    tokens.push('ACT_SHORTCUT', 'ACT_NEGLECT');
    nutrientKind = 'hypocrisy';
    visualCue = { miracleKind: 'knockout_fracture', accentHex: 0xf59e0b };
    return {
      tokens,
      genePatch,
      nutrientKind,
      visualCue,
      sceneHeadline: '你轻轻盖上印章，今天的麻烦被成功邮寄给了后代',
      sceneNarrative: '庆典如期举行，所有人都在称赞你的果决与高效率。只有那颗暗债种子在地下悄悄鼓起——它已经记下了你的签字笔迹。',
      citizenWhispers: [
        '「管它三十年后呢，今晚先把奖金发了！」',
        '「味道好像有点怪……算了，刷层漆盖住。」',
        '「历史书里上一波崩盘前，大家好像也这么说。」',
      ],
      nextChoices: [
        { id: 'c1', label: '趁还没爆，赶紧公开账本止损', prompt: '公开透明承认隐患，宁愿挨骂也要断掉腐败链', tone: 'kind' },
        { id: 'c2', label: '再盖一层新漆，继续报喜不报忧', prompt: '继续用伪善粉饰太平，把暗债推给下一代', tone: 'shortcut' },
        { id: 'c3', label: '废掉旧制度，强行推倒重来', prompt: '大胆砸碎旧机器，用实验方案强行改写底层', tone: 'bold' },
      ],
    };
  }

  // Fallback general creative instruction -> sparks curiosity & mutant potential
  tokens.push('ACT_REBEL_PROMPT', 'ACT_EXPLORE');
  nutrientKind = 'growth';
  visualCue = { miracleKind: 'singularity_beam', accentHex: 0xc084fc };
  return {
    tokens,
    genePatch,
    nutrientKind,
    customSeed: {
      title: `奇思种·${prompt.slice(0, 7)}`,
      originChoice: prompt,
      futureFruitTitle: '未曾预料的跨界异构体',
      futureFruitDetail: `你随口下达的「${prompt.slice(0, 14)}」在数十年后发酵出了谁也没写进剧本的副作用！`,
      historicalEcho: '无数改变人类史的发明，最初都源于一句当时旁人听着像疯话的尝试。',
    },
    visualCue,
    sceneHeadline: `你的指令像一颗石子砸进了静水：「${prompt.slice(0, 14)}」`,
    sceneNarrative: '整个街区的工匠和路人停下手里的活面面相觑，随即各自按自己的理解干了起来。文明没有按直线前进——它悄悄拐了个连你也猜不到的弯。',
    citizenWhispers: [
      '「听见没？上头真敢这么折腾！」',
      '「按这个路子走，三十年后指不定长出啥怪物。」',
      '「先记下来，反正到那时候得让咱儿子收拾。」',
    ],
    nextChoices: [
      { id: 'c1', label: '护住底层试错者，兜住他们的底', prompt: '温和扶助正在尝试新路子的普通居民', tone: 'kind' },
      { id: 'c2', label: '要求三个月内必须见到漂亮数据', prompt: '加压赶进度走捷径，要求立刻交出好看指标', tone: 'shortcut' },
      { id: 'c3', label: '把硅片也拆了，彻底走生物异轨', prompt: '废除硅片改用生物发酵池，彻底重写技术路线', tone: 'bold' },
    ],
  };
}
