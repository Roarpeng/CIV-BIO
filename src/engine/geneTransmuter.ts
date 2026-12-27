import type { DebtKey, DemandKey, EpochNumber, GeneNode, HardCeilingTag } from './types';

export interface TransmuteExample {
  label: string;
  prompt: string;
  suggestedEpoch: EpochNumber;
}

export interface TransmuteResult {
  gene: GeneNode;
  rationale: string;
  tags: string[];
  mode: 'local_semantic' | 'llm_live';
}

export const TRANSMUTE_EXAMPLES: readonly TransmuteExample[] = [
  {
    label: '忘川夜光石',
    prompt: '忘川夜光石：只在黑夜发光的柔和矿石，廉价易得，但长期接触会让人忘却痛苦与历史记忆。',
    suggestedEpoch: 1,
  },
  {
    label: '共情孢子云',
    prompt: '共情孢子云：飘散在空气中的免费生物孢子，极大放大街头善意与温柔，却会让人因羞耻而不敢提出异见。',
    suggestedEpoch: 2,
  },
  {
    label: '反重力菌丝砖',
    prompt: '反重力菌丝砖：零碳排放、可以自行愈合裂缝的轻质浮空建材，但遇高温易失活，无法用于重工业高炉。',
    suggestedEpoch: 2,
  },
  {
    label: '零熵永动发条',
    prompt: '零熵永动发条：免燃料无限供能的极致精密机械，但毫无容错弹性、极度稀有并被少数工坊寡头垄断。',
    suggestedEpoch: 3,
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

function hashPrompt(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

interface KeywordRule {
  pattern: RegExp;
  tag: string;
  supply?: Partial<Record<DemandKey, number>>;
  social?: Partial<Record<'concentration' | 'rigidity' | 'surplus' | 'verifiability' | 'offense_ratio', number>>;
  debt?: Partial<Record<DebtKey, number>>;
  debtConsume?: Partial<Record<DebtKey, number>>;
  accessibilityDelta?: number;
  ceilings?: HardCeilingTag[];
  craft?: Partial<Record<'metallurgy' | 'chemistry' | 'sensing' | 'electromagnetics' | 'coding' | 'bioenergy', number>>;
}

const KEYWORD_RULES: KeywordRule[] = [
  {
    pattern: /发光|夜光|荧光|光学|透明|透镜|棱镜|折射|明镜|光石|星光|light|glow|optic|glass/i,
    tag: '光学传感',
    supply: { optics: 48, info: 16 },
    craft: { sensing: 0.35, electromagnetics: 0.2 },
    social: { verifiability: 0.2 },
  },
  {
    pattern: /不透明|黑暗|暗光|隐秘|黑盒|盲|遮蔽|shadow|dark|opaque/i,
    tag: '暗室黑盒',
    supply: { optics: -18 },
    social: { verifiability: -0.35, concentration: 0.22 },
    ceilings: ['OPAQUE'],
  },
  {
    pattern: /弹性|柔韧|自愈|修复|缓冲|软|菌丝|活体|发酵|生物|孢子|树脂|organic|resin|bio|heal|elastic/i,
    tag: '有机自愈',
    supply: { seal: 46, vessel: 34 },
    debt: { eco: -0.22 },
    debtConsume: { eco: 0.38 },
    social: { rigidity: -0.45, surplus: 0.24 },
    craft: { bioenergy: 0.42, chemistry: 0.28 },
    ceilings: ['LOW_TEMP'],
  },
  {
    pattern: /刚性|零容错|毫无容错|精密|钢|铁|合金|发条|齿轮|晶格|硬|金属|rigid|steel|clockwork/i,
    tag: '高刚性精密',
    supply: { transmission: 42, seal: 18, deterrence: 16 },
    social: { rigidity: 0.55, concentration: 0.14 },
    debt: { ali: 0.22 },
    craft: { metallurgy: 0.45 },
    ceilings: ['NO_ELASTIC'],
  },
  {
    pattern: /零摩擦|超滑|滑|无阻力|friction|slip/i,
    tag: '零摩擦悖论',
    supply: { mobility: 54, transmission: 38, energy: 24 },
    social: { rigidity: -0.58, surplus: 0.38, offense_ratio: 0.22 },
    debt: { ali: 0.25, cog: 0.18 },
    ceilings: ['UNCONTROLLED'],
  },
  {
    pattern: /反重力|浮空|悬浮|磁浮|飞行|移动|传送|跃迁|航行|levit|gravity|fly|hover/i,
    tag: '空间跃迁',
    supply: { mobility: 52, energy: 20, transmission: 18 },
    social: { surplus: 0.28 },
    craft: { electromagnetics: 0.42 },
  },
  {
    pattern: /永动|聚变|超导|无限能源|免燃料|免费|能源|发电|动力|能量|恒星|energy|fusion|supercond|power/i,
    tag: '高能转换',
    supply: { energy: 56, transmission: 32 },
    social: { surplus: 0.52, concentration: -0.1 },
    debt: { eco: -0.18 },
    craft: { electromagnetics: 0.38, bioenergy: 0.3 },
  },
  {
    pattern: /高温|耐热|熔炉|火焰|烈焰|热|fire|heat/i,
    tag: '耐高温热工',
    supply: { vessel: 30, energy: 28 },
    debt: { eco: 0.26 },
    craft: { metallurgy: 0.32, chemistry: 0.24 },
  },
  {
    pattern: /记忆|忘却|遗忘|历史|梦境|认知|算力|意识|神经|芯片|信息|脑|量子|memory|forget|mind|ai|quantum/i,
    tag: '认知信息',
    supply: { info: 52, optics: 12 },
    social: { verifiability: -0.18 },
    debt: { cog: 0.28 },
    craft: { coding: 0.48, sensing: 0.22 },
  },
  {
    pattern: /共情|善意|温柔|和平|爱|安宁|治愈|镇痛|忘痛|羞耻|道德|纯洁|empathy|peace|heal|pain/i,
    tag: '共情神经',
    supply: { vessel: 12, info: 20 },
    social: { offense_ratio: -0.46, concentration: -0.14, surplus: 0.28 },
    debt: { vio: -0.18, cog: 0.16, ali: 0.12 },
  },
  {
    pattern: /武力|毁灭|武器|炸药|兵器|核|致命|掠夺|毒气|杀伤|压制|异见|weapon|nuke|destroy|kill/i,
    tag: '高压威慑',
    supply: { deterrence: 58, energy: 18 },
    social: { offense_ratio: 0.62, concentration: 0.3, rigidity: 0.22 },
    debt: { vio: 0.42, ali: 0.22 },
    ceilings: ['EXTINCTION_RISK'],
  },
  {
    pattern: /垄断|稀有|寡头|权贵|稀缺|昂贵|极少数|secret|rare|monopoly|elite/i,
    tag: '寡头稀缺',
    accessibilityDelta: -0.32,
    social: { concentration: 0.56, verifiability: -0.24 },
    debt: { ali: 0.24 },
  },
  {
    pattern: /廉价|易得|普及|免费|平民|开源|空气|遍地|cheap|common|free|open/i,
    tag: '低门槛平权',
    accessibilityDelta: 0.22,
    social: { concentration: -0.42, verifiability: 0.2, surplus: 0.2 },
  },
  {
    pattern: /剧毒|污染|辐射|腐化|排放|废料|成瘾|上瘾|toxic|pollut|waste|addict/i,
    tag: '高熵毒债',
    debt: { eco: 0.44, cog: 0.16 },
    ceilings: ['POLLUTING'],
  },
  {
    pattern: /零碳|净化|吸收|清洁|再生|循环|生态|clean|zero.?carbon|purify|eco/i,
    tag: '生态净化',
    debt: { eco: -0.3 },
    debtConsume: { eco: 0.5 },
  },
  {
    pattern: /脆弱|易碎|遇高温|失活|低温|不稳定|fragile|unstable/i,
    tag: '物理脆壁',
    ceilings: ['FRAGILE', 'LOW_TEMP'],
  },
];

function extractTitle(prompt: string): { fullName: string; shortName: string } {
  const cleaned = prompt.trim().replace(/\s+/g, ' ');
  const sepIdx = cleaned.search(/[：:,，。!！;；—-]/);
  const candidate = (sepIdx > 0 && sepIdx <= 12 ? cleaned.slice(0, sepIdx) : cleaned.slice(0, 8)).trim();
  const safe = candidate || '异质新物质';
  return {
    fullName: `[造物] ${safe}`,
    shortName: safe.slice(0, 6),
  };
}

/**
 * 确定性离线语义物理编译器：
 * 将任意自然语言脑洞物质实时转译为符合 CIV-BIO 第一性原理的 GeneNode 参数。
 */
export function transmuteNaturalLanguageToGene(
  prompt: string,
  injectEpoch: EpochNumber = 2,
): TransmuteResult {
  const raw = prompt.trim();
  const safePrompt = raw || '未知发光矿石：温和低熵，微弱提升信息与光学表现。';
  const hash = hashPrompt(safePrompt);
  const { fullName, shortName } = extractTitle(safePrompt);

  const supply: Record<DemandKey, number> = {
    optics: 30,
    vessel: 32,
    seal: 30,
    energy: 36,
    transmission: 30,
    info: 28,
    mobility: 28,
    deterrence: 16,
  };
  const social = {
    concentration: 0,
    rigidity: 0,
    surplus: 0.18,
    verifiability: 0.08,
    offense_ratio: -0.08,
  };
  const debts: Record<DebtKey, number> = {
    eco: 0.22,
    ali: 0.16,
    cog: 0.14,
    vio: 0.08,
  };
  const debtConsumer: Partial<Record<DebtKey, number>> = {};
  const craftFeedback: NonNullable<GeneNode['craft_feedback']> = {
    metallurgy: 0.15,
    chemistry: 0.15,
    sensing: 0.18,
    electromagnetics: 0.14,
    coding: 0.14,
    bioenergy: 0.15,
  };
  const ceilingSet = new Set<HardCeilingTag>();
  const tags: string[] = [];
  let accessibility = 0.78;

  let matchedCount = 0;
  for (const rule of KEYWORD_RULES) {
    if (!rule.pattern.test(safePrompt)) continue;
    matchedCount += 1;
    tags.push(rule.tag);
    if (rule.supply) {
      for (const [k, delta] of Object.entries(rule.supply) as [DemandKey, number][]) {
        supply[k] += delta;
      }
    }
    if (rule.social) {
      for (const [k, delta] of Object.entries(rule.social) as [keyof typeof social, number][]) {
        social[k] += delta;
      }
    }
    if (rule.debt) {
      for (const [k, delta] of Object.entries(rule.debt) as [DebtKey, number][]) {
        debts[k] += delta;
      }
    }
    if (rule.debtConsume) {
      for (const [k, val] of Object.entries(rule.debtConsume) as [DebtKey, number][]) {
        debtConsumer[k] = Math.max(debtConsumer[k] ?? 0, val);
      }
    }
    if (rule.craft) {
      for (const [k, val] of Object.entries(rule.craft) as [keyof typeof craftFeedback, number][]) {
        craftFeedback[k] = Math.max(craftFeedback[k] ?? 0, val);
      }
    }
    if (rule.accessibilityDelta) {
      accessibility += rule.accessibilityDelta;
    }
    if (rule.ceilings) {
      for (const c of rule.ceilings) ceilingSet.add(c);
    }
  }

  // 若输入较冷门未命中任何关键词，基于哈希生成差异化且客观均衡的物理向量
  if (matchedCount === 0) {
    const demandKeys: DemandKey[] = ['optics', 'vessel', 'seal', 'energy', 'transmission', 'info', 'mobility'];
    const primaryKey = demandKeys[hash % demandKeys.length];
    const secondaryKey = demandKeys[(hash >> 3) % demandKeys.length];
    supply[primaryKey] += 44;
    supply[secondaryKey] += 24;
    social.concentration = round2(((hash % 100) / 100) * 1.1 - 0.55);
    social.rigidity = round2((((hash >> 5) % 100) / 100) * 1.1 - 0.55);
    tags.push('未知异质体');
  }

  // 压抑/羞耻/忘却等隐蔽情绪副作用：提升异化或认知债
  if (/压制异见|不敢|羞耻|服从|审查|忘却历史|忘却痛苦/.test(safePrompt)) {
    social.concentration = clamp(social.concentration + 0.25, -1, 1);
    debts.cog = clamp(debts.cog + 0.2, 0, 1);
    debts.ali = clamp(debts.ali + 0.16, 0, 1);
  }

  const finalSupply: Record<DemandKey, number> = {
    optics: Math.round(clamp(supply.optics, 0, 100)),
    vessel: Math.round(clamp(supply.vessel, 0, 100)),
    seal: Math.round(clamp(supply.seal, 0, 100)),
    energy: Math.round(clamp(supply.energy, 0, 100)),
    transmission: Math.round(clamp(supply.transmission, 0, 100)),
    info: Math.round(clamp(supply.info, 0, 100)),
    mobility: Math.round(clamp(supply.mobility, 0, 100)),
    deterrence: Math.round(clamp(supply.deterrence, 0, 100)),
  };

  const finalSocial = {
    concentration: round2(clamp(social.concentration, -1, 1)),
    rigidity: round2(clamp(social.rigidity, -1, 1)),
    surplus: round2(clamp(social.surplus, -1, 1)),
    verifiability: round2(clamp(social.verifiability, -1, 1)),
    offense_ratio: round2(clamp(social.offense_ratio, -1, 1)),
  };

  const finalDebts: Record<DebtKey, number> = {
    eco: round2(clamp(debts.eco, 0, 1)),
    ali: round2(clamp(debts.ali, 0, 1)),
    cog: round2(clamp(debts.cog, 0, 1)),
    vio: round2(clamp(debts.vio, 0, 1)),
  };

  const finalAccessibility = round2(clamp(accessibility, 0.15, 1));
  const ceilings = Array.from(ceilingSet).slice(0, 3);

  const topSupplyEntries = (Object.entries(finalSupply) as [DemandKey, number][])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);
  const supplyLabelMap: Record<DemandKey, string> = {
    optics: '光学观测',
    vessel: '耐蚀容器',
    seal: '缓冲密封',
    energy: '能源转换',
    transmission: '动力传输',
    info: '信息载体',
    mobility: '空间移动',
    deterrence: '防御威慑',
  };

  const socialNotes: string[] = [];
  if (finalSocial.concentration >= 0.25) socialNotes.push('偏向寡头垄断');
  else if (finalSocial.concentration <= -0.25) socialNotes.push('偏向去中心平权');
  if (finalSocial.rigidity >= 0.25) socialNotes.push('提高系统刚性');
  else if (finalSocial.rigidity <= -0.25) socialNotes.push('提供柔性缓冲');
  if (finalSocial.surplus >= 0.45) socialNotes.push('极大抬高生存盈余');
  if (finalSocial.offense_ratio >= 0.3) socialNotes.push('放大攻防进攻优势');
  else if (finalSocial.offense_ratio <= -0.3) socialNotes.push('抑制正面暴力');

  const rationale = `物理编译器识别出「${tags.slice(0, 4).join(' · ')}」特征：核心供给集中于 ${supplyLabelMap[topSupplyEntries[0][0]]} (${topSupplyEntries[0][1]}) 与 ${supplyLabelMap[topSupplyEntries[1][0]]} (${topSupplyEntries[1][1]})，普及度 ${finalAccessibility.toFixed(2)}，${socialNotes.length > 0 ? socialNotes.join('、') : '社会博弈呈均衡态'}。注入后将交由底层铁面引擎独立推演，绝不迎合预期。`;

  const gene: GeneNode = {
    id: `custom_${hash.toString(36)}_${Date.now().toString(36).slice(-4)}`,
    code: 'AI',
    name: fullName,
    shortName,
    category: 'custom',
    origin_epoch: injectEpoch,
    craft_req: {},
    accessibility: finalAccessibility,
    supply: finalSupply,
    hard_ceilings: ceilings,
    craft_feedback: craftFeedback,
    social_props: finalSocial,
    debt_emission: finalDebts,
    debt_consumer: Object.keys(debtConsumer).length > 0 ? debtConsumer : undefined,
    description: safePrompt.slice(0, 140),
    pixelIcon: 'star',
    historicalYear: `自然语言造物 · E${injectEpoch}`,
    voxelEffectHint: rationale,
  };

  return {
    gene,
    rationale,
    tags: tags.slice(0, 5),
    mode: 'local_semantic',
  };
}
