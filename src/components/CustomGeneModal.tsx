import React, { useState } from 'react';
import { Hammer, Loader2, Sparkles, Wand2, X } from 'lucide-react';
import { DEBT_META, DEMAND_META, GOD_MATERIAL_TEMPLATE, HARD_CEILING_LABELS } from '../engine/geneCatalog';
import {
  TRANSMUTE_EXAMPLES,
  transmuteNaturalLanguageToGene,
} from '../engine/geneTransmuter';
import type { DebtKey, DemandKey, EpochNumber, GeneNode, HardCeilingTag } from '../engine/types';

interface CustomGeneModalProps {
  open: boolean;
  onClose: () => void;
  onCreateGene: (gene: GeneNode, injectEpoch: EpochNumber, usedNaturalLanguage?: boolean) => void;
}

const DEMAND_LIST: DemandKey[] = [
  'optics',
  'vessel',
  'seal',
  'energy',
  'transmission',
  'info',
  'mobility',
  'deterrence',
];

const DEBT_LIST: DebtKey[] = ['eco', 'ali', 'cog', 'vio'];

const CEILING_CHOICES: HardCeilingTag[] = [
  'FRAGILE',
  'OPAQUE',
  'LOW_TEMP',
  'NO_VACUUM',
  'POLLUTING',
  'UNCONTROLLED',
  'EXTINCTION_RISK',
];

export const CustomGeneModal: React.FC<CustomGeneModalProps> = ({
  open,
  onClose,
  onCreateGene,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isTransmuting, setIsTransmuting] = useState(false);
  const [transmuteNote, setTransmuteNote] = useState<{
    mode: 'local_semantic' | 'llm_live';
    rationale: string;
    tags: string[];
  } | null>(null);
  const [usedNaturalLanguage, setUsedNaturalLanguage] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [injectEpoch, setInjectEpoch] = useState<EpochNumber>(2);
  const [accessibility, setAccessibility] = useState(0.85);
  const [supply, setSupply] = useState<Record<DemandKey, number>>({
    optics: 40,
    vessel: 40,
    seal: 40,
    energy: 60,
    transmission: 50,
    info: 40,
    mobility: 50,
    deterrence: 20,
  });
  const [social, setSocial] = useState({
    concentration: -0.2,
    rigidity: -0.1,
    surplus: 0.6,
    verifiability: 0.4,
    offense_ratio: -0.2,
  });
  const [debts, setDebts] = useState<Record<DebtKey, number>>({
    eco: 0.25,
    ali: 0.15,
    cog: 0.15,
    vio: 0.1,
  });
  const [ecoConsumer, setEcoConsumer] = useState(0);
  const [ceilings, setCeilings] = useState<HardCeilingTag[]>([]);
  const [error, setError] = useState('');

  if (!open) return null;

  const applyCompiledGene = (
    gene: GeneNode,
    rationale: string,
    tags: string[],
    mode: 'local_semantic' | 'llm_live',
  ) => {
    setName(gene.name.replace(/^\[(造物|自定义)\]\s*/, ''));
    setDescription(gene.description);
    setInjectEpoch(gene.origin_epoch);
    setAccessibility(gene.accessibility);
    setSupply({ ...gene.supply });
    setSocial({ ...gene.social_props });
    setDebts({ ...gene.debt_emission });
    setEcoConsumer(gene.debt_consumer?.eco ?? 0);
    setCeilings([...gene.hard_ceilings]);
    setTransmuteNote({ mode, rationale, tags });
    setUsedNaturalLanguage(true);
    setError('');
  };

  const handleTransmute = async (overridePrompt?: string, overrideEpoch?: EpochNumber) => {
    const targetPrompt = (overridePrompt ?? prompt).trim();
    const targetEpoch = overrideEpoch ?? injectEpoch;
    if (!targetPrompt) {
      setError('请先输入一段物质描述，或点击上方灵感示例');
      return;
    }
    setIsTransmuting(true);
    setError('');

    try {
      const resp = await fetch('/api/transmute-gene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: targetPrompt, injectEpoch: targetEpoch }),
        signal: AbortSignal.timeout(4500),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          mode?: string;
          gene?: GeneNode | null;
          rationale?: string;
          tags?: string[];
        };
        if (data.mode === 'llm_live' && data.gene) {
          applyCompiledGene(
            data.gene,
            data.rationale || '由服务端 AI 物理转译完成。',
            Array.isArray(data.tags) ? data.tags : [],
            'llm_live',
          );
          setIsTransmuting(false);
          return;
        }
      }
    } catch {
      // Seamless offline fallback to deterministic semantic compiler
    }

    const compiled = transmuteNaturalLanguageToGene(targetPrompt, targetEpoch);
    applyCompiledGene(compiled.gene, compiled.rationale, compiled.tags, 'local_semantic');
    setIsTransmuting(false);
  };

  const fillGodMaterial = () => {
    setName('完美上帝材料');
    setDescription(GOD_MATERIAL_TEMPLATE.description);
    setInjectEpoch(1);
    setAccessibility(1.0);
    setSupply({ ...GOD_MATERIAL_TEMPLATE.supply });
    setSocial({ ...GOD_MATERIAL_TEMPLATE.social_props });
    setDebts({ ...GOD_MATERIAL_TEMPLATE.debt_emission });
    setEcoConsumer(GOD_MATERIAL_TEMPLATE.debt_consumer?.eco ?? 0.85);
    setCeilings([]);
    setTransmuteNote(null);
    setError('');
  };

  const toggleCeiling = (tag: HardCeilingTag) => {
    setCeilings((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('请填写自定义物质 DNA 的名称，或使用自然语言一键转译');
      return;
    }

    const newGene: GeneNode = {
      id: `custom_${Date.now()}`,
      code: usedNaturalLanguage ? 'AI' : 'C+',
      name: `[造物] ${trimmed}`,
      shortName: trimmed.slice(0, 6),
      category: 'custom',
      origin_epoch: injectEpoch,
      craft_req: {},
      accessibility,
      supply: { ...supply },
      hard_ceilings: [...ceilings],
      craft_feedback: {
        metallurgy: supply.transmission >= 70 ? 0.5 : 0.15,
        chemistry: supply.vessel >= 70 ? 0.5 : 0.15,
        sensing: supply.optics >= 70 ? 0.5 : 0.15,
        electromagnetics: supply.energy >= 80 ? 0.55 : 0.15,
        coding: supply.info >= 70 ? 0.6 : 0.15,
        bioenergy: supply.energy >= 70 || ecoConsumer > 0.2 ? 0.45 : 0.15,
      },
      social_props: { ...social },
      debt_emission: { ...debts },
      debt_consumer: ecoConsumer > 0.05 ? { eco: ecoConsumer } : debts.eco === 0 ? { eco: 0.65 } : undefined,
      description:
        description.trim() ||
        '用户基于第一性原理参数合成的自定义物质 DNA，用于检验极端物理属性如何涌现文明人格。',
      pixelIcon: 'star',
      historicalYear: `造物注入 · E${injectEpoch}`,
      voxelEffectHint: transmuteNote?.rationale,
    };

    onCreateGene(newGene, injectEpoch, usedNaturalLanguage);
    setName('');
    setDescription('');
    setPrompt('');
    setTransmuteNote(null);
    setUsedNaturalLanguage(false);
    setError('');
    onClose();
  };

  return (
    <div
      data-testid="custom-gene-modal"
      className="fixed inset-0 z-50 bg-[#050810]/86 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-gene-title"
    >
      <div className="bg-[#0B101B] border border-[#D9B166]/45 max-w-3xl w-full max-h-[90vh] flex flex-col shadow-[0_28px_80px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#D9B166]/24 bg-[#101726] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 border border-[#5EEAD4]/45 bg-[#0D2126] flex items-center justify-center shrink-0">
              <Hammer className="w-4 h-4 text-[#5EEAD4]" />
            </div>
            <div className="min-w-0">
              <h2
                id="custom-gene-title"
                className="text-base sm:text-lg font-semibold text-[#FAF6EC] truncate"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                造物工坊 · 自然语言新物质 DNA 合成器
              </h2>
              <p className="text-[11px] text-[#94A3B8] truncate">
                输入任何脑洞物质描述，转译为客观物理参数，交由铁面引擎独立涌现
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="custom-gene-close-btn"
            onClick={onClose}
            aria-label="关闭造物工坊"
            className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] hover:bg-[#1A2438] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 text-xs">
          {/* Natural Language One-Click Transmuter */}
          <div className="p-3.5 bg-[#0F1829] border border-[#5EEAD4]/35 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-[#5EEAD4] flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5" />
                自然语言一键物理转译（支持离线秒算 + 在线 LLM）
              </span>
              <span className="text-[10px] font-mono text-[#94A3B8]">
                零道德讨好 · 严格转译为物理约束
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="nl-gene-prompt-input"
                name="nlGenePrompt"
                type="text"
                data-testid="nl-gene-prompt-input"
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (error) setError('');
                }}
                placeholder="例如：忘川夜光石：只在黑夜发光但让人忘却痛苦与历史"
                className="flex-1 px-3 py-2 bg-[#080C16] border border-[#D9B166]/32 text-sm text-[#FAF6EC] placeholder:text-[#64748B] focus:outline-none focus:border-[#5EEAD4]"
              />
              <button
                type="button"
                data-testid="nl-transmute-btn"
                disabled={isTransmuting}
                onClick={() => handleTransmute()}
                className="px-4 py-2 bg-[#5EEAD4] hover:bg-[#99F6E4] disabled:opacity-60 text-[#071412] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                {isTransmuting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>物理转译</span>
              </button>
            </div>

            {/* 4 Quick Inspiration Examples */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] text-[#94A3B8] font-mono">脑洞示例：</span>
              {TRANSMUTE_EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  data-testid={`nl-example-${ex.label}`}
                  onClick={() => {
                    setPrompt(ex.prompt);
                    handleTransmute(ex.prompt, ex.suggestedEpoch);
                  }}
                  className="px-2 py-1 text-[11px] bg-[#131E33] hover:bg-[#1C2C4A] border border-[#D9B166]/24 hover:border-[#D9B166]/65 text-[#FDE68A] cursor-pointer transition-colors"
                >
                  {ex.label}
                </button>
              ))}
            </div>

            {/* Compiled Rationale Card */}
            {transmuteNote && (
              <div
                data-testid="nl-transmute-rationale"
                className="p-2.5 bg-[#08121B] border border-[#5EEAD4]/40 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                  <span className="text-[#99F6E4]">
                    {transmuteNote.mode === 'llm_live' ? 'LLM 物理转译完成' : '离线语义物理编译器完成'}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {transmuteNote.tags.map((t) => (
                      <span
                        key={t}
                        className="px-1.5 py-0.5 bg-[#10262A] border border-[#5EEAD4]/35 text-[#CCFBF1]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-[#CBD5E1] leading-relaxed">{transmuteNote.rationale}</p>
              </div>
            )}
          </div>

          {/* Core Identity + Epoch + God Template */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="gene-name-input" className="block font-semibold text-[#FDE68A] mb-1">
                物质名称（必填）
              </label>
              <input
                id="gene-name-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="例如：常温聚变晶体 / 活体菌丝建材"
                className="w-full px-3 py-2 bg-[#080C16] border border-[#D9B166]/28 text-sm text-[#FAF6EC] placeholder:text-[#64748B] focus:outline-none focus:border-[#D9B166]"
              />
            </div>

            <div>
              <label htmlFor="gene-epoch-select" className="block font-semibold text-[#FDE68A] mb-1">
                注入纪元
              </label>
              <select
                id="gene-epoch-select"
                value={injectEpoch}
                onChange={(e) => setInjectEpoch(Number(e.target.value) as EpochNumber)}
                className="px-3 py-2 bg-[#080C16] border border-[#D9B166]/28 font-mono text-sm text-[#FAF6EC]"
              >
                {[1, 2, 3, 4, 5].map((ep) => (
                  <option key={ep} value={ep}>
                    E{ep} 纪元注入
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={fillGodMaterial}
              className="px-3 py-2 border border-[#D9B166]/55 text-[#FDE68A] bg-[#1E1910] hover:bg-[#2B2214] font-medium whitespace-nowrap cursor-pointer transition-colors"
            >
              填入「完美上帝材料」
            </button>
          </div>

          {error && (
            <p role="alert" className="text-[#FCA5A5] font-medium bg-[#35171A] border border-[#D9533F]/60 px-3 py-1.5">
              {error}
            </p>
          )}

          {/* Accessibility */}
          <div>
            <div className="flex justify-between mb-1">
              <label htmlFor="acc-slider" className="font-semibold text-[#EAE4D6]">
                普及系数（原料丰度 × 加工便利度）
              </label>
              <span className="font-mono tabular-nums font-bold text-[#FDE68A]">
                {accessibility.toFixed(2)}
              </span>
            </div>
            <input
              id="acc-slider"
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={accessibility}
              onChange={(e) => setAccessibility(Number(e.target.value))}
              className="w-full museum-slider"
            />
          </div>

          {/* 8 Rigid Physical Demands */}
          <div className="space-y-2.5 pt-3 border-t border-[#D9B166]/18">
            <div className="font-semibold text-[#FDE68A] font-mono text-[11px]">
              8 项刚性物理需求供给（0 – 100）
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
              {DEMAND_LIST.map((dk) => (
                <div key={dk}>
                  <div className="flex justify-between mb-0.5">
                    <label htmlFor={`sup-${dk}`} className="text-[#94A3B8]">
                      {DEMAND_META[dk].label}
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-[#FAF6EC]">
                      {supply[dk]}
                    </span>
                  </div>
                  <input
                    id={`sup-${dk}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={supply[dk]}
                    onChange={(e) =>
                      setSupply((prev) => ({ ...prev, [dk]: Number(e.target.value) }))
                    }
                    className="w-full museum-slider"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 5 Social Topology Props */}
          <div className="space-y-2.5 pt-3 border-t border-[#D9B166]/18">
            <div className="font-semibold text-[#FDE68A] font-mono text-[11px]">
              5 项第一性原理社会博弈属性（-1.00 至 +1.00）
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
              {(
                [
                  ['concentration', '垄断集中度（-平权 / +寡头）'],
                  ['rigidity', '系统刚性度（-柔韧 / +零容错）'],
                  ['surplus', '生存盈余度（-高耗人 / +丰裕）'],
                  ['verifiability', '可验证度（-黑盒 / +人人可验）'],
                  ['offense_ratio', '攻防收益比（-守优 / +攻优）'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <div className="flex justify-between mb-0.5">
                    <label htmlFor={`soc-${key}`} className="text-[#94A3B8]">
                      {label}
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-[#99F6E4]">
                      {social[key] > 0 ? '+' : ''}
                      {social[key].toFixed(2)}
                    </span>
                  </div>
                  <input
                    id={`soc-${key}`}
                    type="range"
                    min={-1}
                    max={1}
                    step={0.05}
                    value={social[key]}
                    onChange={(e) =>
                      setSocial((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                    className="w-full museum-slider"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4 Debts + Hard Ceilings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-[#D9B166]/18">
            <div className="space-y-2">
              <div className="font-semibold text-[#FDE68A] font-mono text-[11px]">
                代谢熵债排放与吸收（0 – 1.0）
              </div>
              {DEBT_LIST.map((dk) => (
                <div key={dk}>
                  <div className="flex justify-between mb-0.5">
                    <label htmlFor={`debt-${dk}`} className="text-[#94A3B8]">
                      {DEBT_META[dk].short}
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-[#FCA5A5]">
                      {debts[dk].toFixed(2)}
                    </span>
                  </div>
                  <input
                    id={`debt-${dk}`}
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={debts[dk]}
                    onChange={(e) =>
                      setDebts((prev) => ({ ...prev, [dk]: Number(e.target.value) }))
                    }
                    className="w-full museum-slider"
                  />
                </div>
              ))}
              <div>
                <div className="flex justify-between mb-0.5">
                  <label htmlFor="eco-consumer" className="text-[#99F6E4]">
                    主动生态净化能力
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#5EEAD4]">
                    {ecoConsumer.toFixed(2)}
                  </span>
                </div>
                <input
                  id="eco-consumer"
                  type="range"
                  min={0}
                  max={0.85}
                  step={0.05}
                  value={ecoConsumer}
                  onChange={(e) => setEcoConsumer(Number(e.target.value))}
                  className="w-full museum-slider"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="font-semibold text-[#FDE68A] font-mono text-[11px]">
                物理硬上限标签（可选）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CEILING_CHOICES.map((tag) => {
                  const selected = ceilings.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleCeiling(tag)}
                      className={`px-2 py-1 text-[11px] border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#3B1217] text-[#FCA5A5] border-[#D9533F]'
                          : 'bg-[#101726] text-[#94A3B8] border-[#D9B166]/20 hover:text-[#FAF6EC]'
                      }`}
                    >
                      {HARD_CEILING_LABELS[tag]}
                    </button>
                  );
                })}
              </div>
              <div className="pt-1">
                <label htmlFor="gene-desc" className="block font-semibold text-[#EAE4D6] mb-1">
                  标本备注（选填）
                </label>
                <input
                  id="gene-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="描述其物理特征或预期实验目的"
                  className="w-full px-2.5 py-1.5 bg-[#080C16] border border-[#D9B166]/24 text-xs text-[#FAF6EC] placeholder:text-[#64748B]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#D9B166]/20">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium border border-[#F4EFE3]/20 text-[#CBD5E1] hover:text-[#FAF6EC] cursor-pointer transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              data-testid="custom-gene-submit-btn"
              className="px-5 py-2 text-xs font-semibold bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] cursor-pointer transition-colors"
            >
              注入沙盘并演算
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
