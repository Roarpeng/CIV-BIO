import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const DEFAULT_QWEN_BASE_URL = 'https://token-plan.maas.qianwenaiapi.com/compatible-mode/v1';
const DEFAULT_QWEN_MODEL = 'qwen-plus';

function resolveValidatedQwenConfig(): { apiKey: string; baseUrl: string; model: string } | null {
  const apiKey = (process.env.QWEN_API_KEY ?? '').trim();
  if (!apiKey || apiKey === 'MY_QWEN_API_KEY') return null;

  const rawBaseUrl = (process.env.QWEN_BASE_URL ?? DEFAULT_QWEN_BASE_URL).trim();
  let parsed: URL;
  try {
    parsed = new URL(rawBaseUrl);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  const isPrivateOrLocal =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host.endsWith('.internal') ||
    host.endsWith('.local');

  if (parsed.protocol !== 'https:' || isPrivateOrLocal) {
    return null;
  }

  const rawModel = (process.env.QWEN_MODEL ?? DEFAULT_QWEN_MODEL).trim();
  const model = /^[a-zA-Z0-9._-]{2,64}$/.test(rawModel) ? rawModel : DEFAULT_QWEN_MODEL;

  return {
    apiKey,
    baseUrl: parsed.toString().replace(/\/+$/, ''),
    model,
  };
}

// Lightweight in-memory per-IP rate limiter (20 requests / 60s)
const mirrorRateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkMirrorRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = mirrorRateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    mirrorRateBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= 20) return false;
  bucket.count += 1;
  return true;
}

function clampBoundedInt(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function sanitizeShortText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/mirror/status', (_req, res) => {
    const cfg = resolveValidatedQwenConfig();
    res.json({
      llmConfigured: Boolean(cfg),
      provider: 'qwen',
      model: cfg?.model ?? DEFAULT_QWEN_MODEL,
    });
  });

  app.post(['/api/qwen-mirror', '/api/mirror/evolve'], async (req, res) => {
    const clientIp = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
    if (!checkMirrorRateLimit(clientIp)) {
      res.status(429).json({
        mode: 'local_fallback',
        configured: Boolean(resolveValidatedQwenConfig()),
        enrichments: null,
        error: '请求过于频繁，已自动回退至本地混沌引擎。',
      });
      return;
    }

    const body = req.body;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ mode: 'local_fallback', configured: false, enrichments: null });
      return;
    }

    const cfg = resolveValidatedQwenConfig();
    if (!cfg) {
      res.json({
        mode: 'local_fallback',
        configured: false,
        enrichments: null,
      });
      return;
    }

    // Strict input sanitization & schema extraction
    const knockedOutGenes = Array.isArray(body.knockedOutGenes)
      ? body.knockedOutGenes.slice(0, 12).map((x: unknown) => sanitizeShortText(x, 24)).filter(Boolean)
      : [];
    const injectedGenes = Array.isArray(body.injectedGenes)
      ? body.injectedGenes.slice(0, 6).map((x: unknown) => sanitizeShortText(x, 32)).filter(Boolean)
      : [];
    const civilizationName = sanitizeShortText(body.civilizationName, 36);
    const antiEntropyTrack = sanitizeShortText(body.antiEntropyTrack, 24);
    const earthDivergence = clampBoundedInt(body.earthDivergence, 0, 100, 0);
    const seed = clampBoundedInt(body.seed, 0, 999999, 4821);

    const rawEvents = Array.isArray(body.chaosEvents) ? body.chaosEvents.slice(0, 6) : [];
    const chaosEvents = rawEvents
      .filter((e: unknown): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
      .map((e: Record<string, unknown>) => ({
        eventId: sanitizeShortText(e.eventId, 24),
        epoch: clampBoundedInt(e.epoch, 1, 5, 1),
        operator: sanitizeShortText(e.operator, 24),
        traits: sanitizeShortText(e.traits, 90),
        localName: sanitizeShortText(e.localName, 20),
      }))
      .filter((e: { eventId: string }) => e.eventId.length > 0);

    const culturalVector =
      body.culturalVector && typeof body.culturalVector === 'object'
        ? {
            inwardOutward: clampBoundedInt((body.culturalVector as Record<string, unknown>).inwardOutward, -100, 100, 0),
            empiricalEsoteric: clampBoundedInt((body.culturalVector as Record<string, unknown>).empiricalEsoteric, -100, 100, 0),
            rigidElastic: clampBoundedInt((body.culturalVector as Record<string, unknown>).rigidElastic, -100, 100, 0),
            burnRhythm: clampBoundedInt((body.culturalVector as Record<string, unknown>).burnRhythm, -100, 100, 0),
          }
        : null;

    const systemPrompt = [
      '你是「镜像世界文明沙盘」的无道德宇宙观测器（Amoral Cosmic Observatory）。',
      '规则（必须严格遵守）：',
      '1. 绝对禁止使用人类道德评判词（如好/坏、邪恶/正义、健康/病态、进步/落后、残忍/仁慈）。一切演化仅从热力学抗熵、物理拓扑与结构涌现视角冷峻描述。',
      '2. 允许大胆狂想与非人化结构组合，但必须忠实于输入敲除/注入的物质与六维特质基因，且以「0号现实地球」作为冰冷参照镜。',
      '3. 仅返回严格合法的 JSON 对象，不要包含任何 Markdown 代码块或额外解释文字。',
      'JSON 结构：',
      '{',
      '  "civilizationEpithet": "可选，多物质杂交或高偏离时的狂想文明名（6~12字），否则 null",',
      '  "earthMirrorEpitaph": {',
      '    "earthLine": "0号地球：一句话客观对照现实地球如何处理同类物质路径（24~42字）",',
      '    "mirrorLine": "本镜像：一句话客观对照当前镜像文明如何代偿与抗熵（24~42字）",',
      '    "shortComparison": "地球XX ↔ 镜像YY（12~22字）"',
      '  },',
      '  "structureEnrichments": [',
      '    {',
      '      "eventId": "原样返回输入的 eventId",',
      '      "name": "富有物理与奇异想象力的异构体名称（4~8字）",',
      '      "mechanism": "无道德物理/热力学运行机制描述（28~55字）",',
      '      "effectDsl": {',
      '        "negentropyDelta": -8到12之间的整数,',
      '        "complexityDelta": 2到15之间的整数,',
      '        "plasticityDelta": -12到12之间的整数,',
      '        "affinityNote": "4~10字物理特质注记"',
      '      }',
      '    }',
      '  ]',
      '}',
    ].join('\n');

    const userPayload = JSON.stringify({
      seed,
      civilizationName,
      antiEntropyTrack,
      earthDivergence,
      knockedOutGenes,
      injectedGenes,
      culturalVector,
      chaosEvents,
    });

    try {
      const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.85,
          max_tokens: 900,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `请为以下镜像世界状态生成无道德结构涌现与0号地球对照 JSON：\n${userPayload}` },
          ],
        }),
        signal: AbortSignal.timeout(12_000),
      });

      if (!upstream.ok) {
        res.json({ mode: 'local_fallback', configured: true, enrichments: null });
        return;
      }

      const json = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const rawContent = (json.choices?.[0]?.message?.content ?? '').trim();
      if (!rawContent) {
        res.json({ mode: 'local_fallback', configured: true, enrichments: null });
        return;
      }

      const cleaned = rawContent
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned) as Record<string, unknown>;

      // Strictly bound & sanitize returned fields before passing back to frontend
      const validEventIds = new Set(chaosEvents.map((e: { eventId: string }) => e.eventId));
      const rawEnrich = Array.isArray(parsed.structureEnrichments)
        ? parsed.structureEnrichments.slice(0, 6)
        : [];
      const structureEnrichments = rawEnrich
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => {
          const eventId = sanitizeShortText(item.eventId, 24);
          if (!validEventIds.has(eventId)) return null;
          const dsl =
            item.effectDsl && typeof item.effectDsl === 'object'
              ? (item.effectDsl as Record<string, unknown>)
              : {};
          return {
            eventId,
            name: sanitizeShortText(item.name, 14),
            mechanism: sanitizeShortText(item.mechanism, 110),
            effectDsl: {
              negentropyDelta: clampBoundedInt(dsl.negentropyDelta, -12, 15, 0),
              complexityDelta: clampBoundedInt(dsl.complexityDelta, 0, 20, 6),
              plasticityDelta: clampBoundedInt(dsl.plasticityDelta, -15, 15, 0),
              affinityNote: sanitizeShortText(dsl.affinityNote, 24),
            },
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x && x.name));

      const rawEp =
        parsed.earthMirrorEpitaph && typeof parsed.earthMirrorEpitaph === 'object'
          ? (parsed.earthMirrorEpitaph as Record<string, unknown>)
          : null;
      const earthMirrorEpitaph =
        rawEp && sanitizeShortText(rawEp.earthLine, 90) && sanitizeShortText(rawEp.mirrorLine, 90)
          ? {
              earthLine: sanitizeShortText(rawEp.earthLine, 90),
              mirrorLine: sanitizeShortText(rawEp.mirrorLine, 90),
              shortComparison: sanitizeShortText(rawEp.shortComparison, 40),
            }
          : null;

      const civEpithet = sanitizeShortText(parsed.civilizationEpithet, 16) || null;

      res.json({
        mode: 'qwen_live',
        configured: true,
        enrichments: {
          civilizationEpithet: civEpithet,
          earthMirrorEpitaph,
          structureEnrichments,
        },
      });
    } catch {
      res.json({ mode: 'local_fallback', configured: true, enrichments: null });
    }
  });

  app.post('/api/transmute-gene', async (req, res) => {
    const clientIp = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
    if (!checkMirrorRateLimit(clientIp)) {
      res.status(429).json({
        mode: 'local_fallback',
        configured: Boolean(resolveValidatedQwenConfig()),
        gene: null,
        error: '请求过于频繁，已自动回退至离线物理编译器。',
      });
      return;
    }

    const body = req.body;
    const rawPrompt = sanitizeShortText(body?.prompt, 160);
    const injectEpoch = clampBoundedInt(body?.injectEpoch, 1, 5, 2);
    if (!rawPrompt) {
      res.json({ mode: 'local_fallback', configured: false, gene: null });
      return;
    }

    const cfg = resolveValidatedQwenConfig();
    if (!cfg) {
      res.json({ mode: 'local_fallback', configured: false, gene: null });
      return;
    }

    const systemPrompt = [
      '你是 CIV-BIO 的第一性原理物质 DNA 物理转译器。',
      '将用户自然语言描述的虚构/异质物质转化为严格的客观物理参数 JSON（不要任何道德评判，不要 markdown 代码块）。',
      'JSON 字段：',
      '{',
      '  "name": "物质名称（4~10字）",',
      '  "shortName": "简称（2~6字）",',
      '  "accessibility": 0.15~1.0之间的数值,',
      '  "supply": { "optics": 0~100, "vessel": 0~100, "seal": 0~100, "energy": 0~100, "transmission": 0~100, "info": 0~100, "mobility": 0~100, "deterrence": 0~100 },',
      '  "social_props": { "concentration": -1~1, "rigidity": -1~1, "surplus": -1~1, "verifiability": -1~1, "offense_ratio": -1~1 },',
      '  "debt_emission": { "eco": 0~1, "ali": 0~1, "cog": 0~1, "vio": 0~1 },',
      '  "debt_consumer_eco": 0~0.8,',
      '  "hard_ceilings": ["FRAGILE"|"OPAQUE"|"LOW_TEMP"|"NO_ELASTIC"|"POLLUTING"|"UNCONTROLLED"|"EXTINCTION_RISK" 中的0~3项],',
      '  "tags": ["2~4个物理标签"],',
      '  "rationale": "一句冷峻的物理转译说明（30~70字）"',
      '}',
    ].join('\n');

    const clampFloat = (v: unknown, min: number, max: number, fb: number) =>
      typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fb;

    const ALLOWED_CEILINGS = new Set([
      'FRAGILE',
      'OPAQUE',
      'LOW_TEMP',
      'NO_ELASTIC',
      'POLLUTING',
      'UNCONTROLLED',
      'EXTINCTION_RISK',
    ]);

    try {
      const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.55,
          max_tokens: 550,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `请将以下物质描述转译为物理参数 JSON：${rawPrompt}` },
          ],
        }),
        signal: AbortSignal.timeout(10_000),
      });

      if (!upstream.ok) {
        res.json({ mode: 'local_fallback', configured: true, gene: null });
        return;
      }

      const json = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = (json.choices?.[0]?.message?.content ?? '')
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      if (!content) {
        res.json({ mode: 'local_fallback', configured: true, gene: null });
        return;
      }

      const p = JSON.parse(content) as Record<string, unknown>;
      const sup = (p.supply && typeof p.supply === 'object' ? p.supply : {}) as Record<string, unknown>;
      const soc = (p.social_props && typeof p.social_props === 'object' ? p.social_props : {}) as Record<string, unknown>;
      const deb = (p.debt_emission && typeof p.debt_emission === 'object' ? p.debt_emission : {}) as Record<string, unknown>;
      const rawCeilings = Array.isArray(p.hard_ceilings) ? p.hard_ceilings : [];
      const hardCeilings = rawCeilings
        .filter((x): x is string => typeof x === 'string' && ALLOWED_CEILINGS.has(x))
        .slice(0, 3);
      const rawTags = Array.isArray(p.tags)
        ? p.tags.map((x) => sanitizeShortText(x, 12)).filter(Boolean).slice(0, 4)
        : [];
      const ecoConsumer = clampFloat(p.debt_consumer_eco, 0, 0.8, 0);
      const shortName = sanitizeShortText(p.shortName, 6) || rawPrompt.slice(0, 5);
      const fullName = sanitizeShortText(p.name, 14) || shortName;

      res.json({
        mode: 'llm_live',
        configured: true,
        tags: rawTags,
        rationale: sanitizeShortText(p.rationale, 120),
        gene: {
          id: `custom_llm_${Date.now().toString(36)}`,
          code: 'AI',
          name: `[造物] ${fullName}`,
          shortName,
          category: 'custom',
          origin_epoch: injectEpoch,
          craft_req: {},
          accessibility: Math.round(clampFloat(p.accessibility, 0.15, 1, 0.8) * 100) / 100,
          supply: {
            optics: clampBoundedInt(sup.optics, 0, 100, 35),
            vessel: clampBoundedInt(sup.vessel, 0, 100, 35),
            seal: clampBoundedInt(sup.seal, 0, 100, 35),
            energy: clampBoundedInt(sup.energy, 0, 100, 40),
            transmission: clampBoundedInt(sup.transmission, 0, 100, 35),
            info: clampBoundedInt(sup.info, 0, 100, 35),
            mobility: clampBoundedInt(sup.mobility, 0, 100, 35),
            deterrence: clampBoundedInt(sup.deterrence, 0, 100, 20),
          },
          social_props: {
            concentration: Math.round(clampFloat(soc.concentration, -1, 1, 0) * 100) / 100,
            rigidity: Math.round(clampFloat(soc.rigidity, -1, 1, 0) * 100) / 100,
            surplus: Math.round(clampFloat(soc.surplus, -1, 1, 0.2) * 100) / 100,
            verifiability: Math.round(clampFloat(soc.verifiability, -1, 1, 0.1) * 100) / 100,
            offense_ratio: Math.round(clampFloat(soc.offense_ratio, -1, 1, -0.05) * 100) / 100,
          },
          debt_emission: {
            eco: Math.round(clampFloat(deb.eco, 0, 1, 0.2) * 100) / 100,
            ali: Math.round(clampFloat(deb.ali, 0, 1, 0.15) * 100) / 100,
            cog: Math.round(clampFloat(deb.cog, 0, 1, 0.15) * 100) / 100,
            vio: Math.round(clampFloat(deb.vio, 0, 1, 0.1) * 100) / 100,
          },
          ...(ecoConsumer > 0.05 ? { debt_consumer: { eco: Math.round(ecoConsumer * 100) / 100 } } : {}),
          hard_ceilings: hardCeilings,
          craft_feedback: {
            metallurgy: clampBoundedInt(sup.transmission, 0, 100, 35) >= 65 ? 0.45 : 0.15,
            chemistry: clampBoundedInt(sup.vessel, 0, 100, 35) >= 65 ? 0.45 : 0.15,
            sensing: clampBoundedInt(sup.optics, 0, 100, 35) >= 65 ? 0.48 : 0.15,
            electromagnetics: clampBoundedInt(sup.energy, 0, 100, 40) >= 75 ? 0.5 : 0.15,
            coding: clampBoundedInt(sup.info, 0, 100, 35) >= 65 ? 0.5 : 0.15,
            bioenergy: ecoConsumer > 0.2 ? 0.45 : 0.15,
          },
          description: rawPrompt.slice(0, 140),
          pixelIcon: 'star',
          historicalYear: `AI 造物 · E${injectEpoch}`,
        },
      });
    } catch {
      res.json({ mode: 'local_fallback', configured: true, gene: null });
    }
  });

  app.post('/api/synthesize-participant', async (req, res) => {
    const clientIp = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
    if (!checkMirrorRateLimit(clientIp)) {
      res.status(429).json({
        mode: 'local_fallback',
        configured: Boolean(resolveValidatedQwenConfig()),
        persona: null,
        error: '请求过于频繁，已自动回退至本地人格编译器。',
      });
      return;
    }

    const body = req.body;
    const name = sanitizeShortText(body?.name, 18);
    const profession = sanitizeShortText(body?.profession, 24);
    const coreValue = sanitizeShortText(body?.coreValue, 16);
    const motto = sanitizeShortText(body?.motto, 60);
    const rawParadigm = sanitizeShortText(body?.paradigm ?? body?.substrate, 28);
    const validParadigms = new Set([
      'earth0_baseline',
      'oral_crystal',
      'pneumatic_grid',
      'phage_symbiosis',
      'photonic_compute',
      'chemical_wetware',
      'verifiable_commons',
    ]);
    const paradigm = validParadigms.has(rawParadigm) ? rawParadigm : 'earth0_baseline';
    const paradigmName = sanitizeShortText(body?.paradigmName, 24) || paradigm;

    if (!name && !profession) {
      res.json({ mode: 'local_fallback', configured: false, persona: null });
      return;
    }

    const cfg = resolveValidatedQwenConfig();
    if (!cfg) {
      res.json({ mode: 'local_fallback', configured: false, persona: null });
      return;
    }

    const systemPrompt = [
      '你是《SPECULUM · 镜像世界》的参与者视角生成器。',
      '根据玩家资料生成一句锐利、幽默、不鸡汤、直击认知盲区的开局视角与盲区揭露。',
      '仅返回合法 JSON，不要包含 Markdown 代码块。',
      'JSON 字段：',
      '{',
      '  "openingPerspective": "结合职业、价值观和所选历史平行范式的入局视角（40~80字）",',
      '  "blindspotTitle": "4~7字的认知盲区症名",',
      '  "blindspotExpose": "直击玩家可能犯的历史重复错误（40~80字）",',
      '  "voiceTone": "4~6字叙事腔调标签"',
      '}',
    ].join('\n');

    try {
      const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.7,
          max_tokens: 350,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: JSON.stringify({ name, profession, coreValue, motto, paradigm, paradigmName }),
            },
          ],
        }),
        signal: AbortSignal.timeout(9_000),
      });

      if (!upstream.ok) {
        res.json({ mode: 'local_fallback', configured: true, persona: null });
        return;
      }

      const json = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = (json.choices?.[0]?.message?.content ?? '')
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      if (!content) {
        res.json({ mode: 'local_fallback', configured: true, persona: null });
        return;
      }
      const p = JSON.parse(content) as Record<string, unknown>;
      res.json({
        mode: 'llm_live',
        configured: true,
        persona: {
          openingPerspective: sanitizeShortText(p.openingPerspective, 120),
          blindspotTitle: sanitizeShortText(p.blindspotTitle, 12),
          blindspotExpose: sanitizeShortText(p.blindspotExpose, 140),
          voiceTone: sanitizeShortText(p.voiceTone, 12),
        },
      });
    } catch {
      res.json({ mode: 'local_fallback', configured: true, persona: null });
    }
  });

  app.post('/api/seed-voice', async (req, res) => {
    const clientIp = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
    if (!checkMirrorRateLimit(clientIp)) {
      res.status(429).json({
        mode: 'local_fallback',
        configured: Boolean(resolveValidatedQwenConfig()),
        voice: null,
      });
      return;
    }

    const body = req.body;
    const seedTitle = sanitizeShortText(body?.seedTitle, 28);
    if (!seedTitle) {
      res.json({ mode: 'local_fallback', configured: false, voice: null });
      return;
    }

    const cfg = resolveValidatedQwenConfig();
    if (!cfg) {
      res.json({ mode: 'local_fallback', configured: false, voice: null });
      return;
    }

    const personaName = sanitizeShortText(body?.personaName, 18) || '无名观测者';
    const profession = sanitizeShortText(body?.profession, 24) || '自由探索者';
    const motto = sanitizeShortText(body?.motto, 60);
    const eventType = sanitizeShortText(body?.eventType, 20) || 'bloom';
    const lineageText = sanitizeShortText(body?.lineageText, 120);

    try {
      const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.78,
          max_tokens: 180,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                '你是《SPECULUM · 镜像世界》的因果回旋镖旁白。结合玩家职业与座右铭，写一句锋利、幽默、不鸡汤、让人猛然自省的短判词（32~68字）。仅返回 JSON：{"voice":"..."}',
            },
            {
              role: 'user',
              content: JSON.stringify({ personaName, profession, motto, seedTitle, eventType, lineageText }),
            },
          ],
        }),
        signal: AbortSignal.timeout(8_000),
      });

      if (!upstream.ok) {
        res.json({ mode: 'local_fallback', configured: true, voice: null });
        return;
      }

      const json = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = (json.choices?.[0]?.message?.content ?? '')
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const parsed = JSON.parse(content) as Record<string, unknown>;
      const voice = sanitizeShortText(parsed.voice, 120);
      res.json({
        mode: voice ? 'llm_live' : 'local_fallback',
        configured: true,
        voice: voice || null,
      });
    } catch {
      res.json({ mode: 'local_fallback', configured: true, voice: null });
    }
  });

  app.post('/api/world/act', async (req, res) => {
    const clientIp = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
    if (!checkMirrorRateLimit(clientIp)) {
      res.status(429).json({
        mode: 'civ_lm_local',
        configured: Boolean(resolveValidatedQwenConfig()),
        enrichment: null,
      });
      return;
    }

    const body = req.body;
    const prompt = sanitizeShortText(body?.prompt, 120);
    if (!prompt) {
      res.json({ mode: 'civ_lm_local', configured: false, enrichment: null });
      return;
    }

    const cfg = resolveValidatedQwenConfig();
    if (!cfg) {
      res.json({ mode: 'civ_lm_local', configured: false, enrichment: null });
      return;
    }

    const epoch = clampBoundedInt(body?.epoch, 1, 5, 1);
    const personaName = sanitizeShortText(body?.personaName, 18) || '无名观测者';
    const profession = sanitizeShortText(body?.profession, 24) || '自由探索者';
    const paradigmName = sanitizeShortText(body?.paradigmName, 24) || '0号基准';
    const sampledOutcome = sanitizeShortText(body?.sampledOutcome, 24) || '暗线萌芽';
    const topAttribution = sanitizeShortText(body?.topAttribution, 64);

    try {
      const upstream = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.8,
          max_tokens: 450,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                '你是《SPECULUM · 镜像世界》的文明导演翻译官。你必须严格忠实于自研 CIV-LM 算出的演化结果与注意力归因，将其润色成生动、好笑、让人自省的短剧、街角路人吐槽与3个直白大白话下一步选项。仅返回合法 JSON：{"sceneHeadline":"12~22字","sceneNarrative":"40~75字","citizenWhispers":["2~3条12~28字路人口吻吐槽"],"nextChoices":[{"label":"8~18字按钮","prompt":"14~28字动作","tone":"kind|shortcut|bold"}]}',
            },
            {
              role: 'user',
              content: JSON.stringify({
                prompt,
                epoch,
                personaName,
                profession,
                paradigmName,
                sampledOutcome,
                topAttribution,
              }),
            },
          ],
        }),
        signal: AbortSignal.timeout(9_000),
      });

      if (!upstream.ok) {
        res.json({ mode: 'civ_lm_local', configured: true, enrichment: null });
        return;
      }

      const json = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = (json.choices?.[0]?.message?.content ?? '')
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const parsed = JSON.parse(content) as Record<string, unknown>;
      const rawWhispers = Array.isArray(parsed.citizenWhispers)
        ? parsed.citizenWhispers.slice(0, 3).map((x) => sanitizeShortText(x, 42)).filter(Boolean)
        : [];
      const rawChoices = Array.isArray(parsed.nextChoices)
        ? parsed.nextChoices
            .slice(0, 3)
            .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
            .map((c, idx) => ({
              id: `llm_opt_${Date.now().toString(36)}_${idx}`,
              label: sanitizeShortText(c.label, 22),
              prompt: sanitizeShortText(c.prompt, 40) || sanitizeShortText(c.label, 22),
              tone:
                c.tone === 'kind' || c.tone === 'shortcut' || c.tone === 'bold'
                  ? c.tone
                  : ('bold' as const),
            }))
            .filter((c) => c.label.length > 0)
        : [];

      res.json({
        mode: 'llm_live',
        configured: true,
        enrichment: {
          sceneHeadline: sanitizeShortText(parsed.sceneHeadline, 36),
          sceneNarrative: sanitizeShortText(parsed.sceneNarrative, 120),
          citizenWhispers: rawWhispers,
          nextChoices: rawChoices,
        },
      });
    } catch {
      res.json({ mode: 'civ_lm_local', configured: true, enrichment: null });
    }
  });

  app.post('/api/chronicle', async (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || !Array.isArray(body.epochs) || body.epochs.length === 0) {
      res.status(400).json({ error: '无效的推演快照数据，请重新运行沙盘后再请求解读。' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: '未检测到有效的 GEMINI_API_KEY，请在 AI Studio 的 Settings > Secrets 面板配置密钥。',
      });
      return;
    }

    const systemInstruction = [
      '你是 CIV-BIO（文明生命发育引擎）的首席生物史官与系统病理学家。',
      '你的职责是严格基于输入的确定性五纪元演化快照 JSON，用冷峻、深刻、富有历史与生物学洞见的简体中文撰写四段式文明解剖编年史。',
      '规则：',
      '1. 绝对忠实于输入的真实数值、敲除/注入的物质 DNA、大氧化分叉与历史变构酶事件，绝不编造未发生的事件或篡改数据。',
      '2. 明确点出“代偿肥大”“双轨躯体-激素错配”“大氧化代谢熵债”“表观遗传沉默/激活”或“物极必反极性反转”的真实因果链条。',
      '3. 每个字段控制在 90~160 字之间，语言精炼、有力量感，避免空泛套话。',
    ].join('\n');

    try {
      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        contents: `请根据以下 CIV-BIO 确定性推演结果生成文明解剖编年史：\n${JSON.stringify(body)}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: '富有史诗与生物学隐喻的编年史标题（10~20字，不含书名号）',
              },
              physicalCompensation: {
                type: Type.STRING,
                description: '物理物质 DNA 缺失或注入如何引发需求缺口压强、廉价挤出与工艺代偿肥大',
              },
              mindAndHormones: {
                type: Type.STRING,
                description: '生产方式如何分泌六大文明激素，以及躯体硬件与集体心智是否出现病理错配',
              },
              nonlinearTurningPoints: {
                type: Type.STRING,
                description: '大氧化熵债危机分叉、表观遗传门控或历史变构酶极性反转如何改写文明走向',
              },
              philosophicalVerdict: {
                type: Type.STRING,
                description: '结合存在三难罗盘（存续/表达/共生）给出终局文明表型与历史宿命判词',
              },
            },
            required: [
              'headline',
              'physicalCompensation',
              'mindAndHormones',
              'nonlinearTurningPoints',
              'philosophicalVerdict',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: '模型返回内容为空，请重试。' });
        return;
      }

      const chronicle = JSON.parse(rawText);
      res.json({ chronicle });
    } catch (err) {
      const message = err instanceof Error ? err.message : '调用 Gemini 史官接口失败';
      res.status(502).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CIV-BIO server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CIV-BIO server:', err);
  process.exit(1);
});
