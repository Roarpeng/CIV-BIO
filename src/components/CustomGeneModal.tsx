import React, { useState } from 'react';
import { X } from 'lucide-react';
import { DEBT_META, DEMAND_META, GOD_MATERIAL_TEMPLATE, HARD_CEILING_LABELS } from '../engine/geneCatalog';
import type { DebtKey, DemandKey, EpochNumber, GeneNode, HardCeilingTag } from '../engine/types';

interface CustomGeneModalProps {
  open: boolean;
  onClose: () => void;
  onCreateGene: (gene: GeneNode, injectEpoch: EpochNumber) => void;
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
  const [ceilings, setCeilings] = useState<HardCeilingTag[]>([]);
  const [error, setError] = useState('');

  if (!open) return null;

  const fillGodMaterial = () => {
    setName('完美上帝材料');
    setDescription(GOD_MATERIAL_TEMPLATE.description);
    setInjectEpoch(1);
    setAccessibility(1.0);
    setSupply({ ...GOD_MATERIAL_TEMPLATE.supply });
    setSocial({ ...GOD_MATERIAL_TEMPLATE.social_props });
    setDebts({ ...GOD_MATERIAL_TEMPLATE.debt_emission });
    setCeilings([]);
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
      setError('请填写自定义物质 DNA 的名称');
      return;
    }

    const newGene: GeneNode = {
      id: `custom_${Date.now()}`,
      code: 'C+',
      name: `[自定义] ${trimmed}`,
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
        bioenergy: supply.energy >= 70 ? 0.45 : 0.15,
      },
      social_props: { ...social },
      debt_emission: { ...debts },
      debt_consumer: debts.eco === 0 ? { eco: 0.65 } : undefined,
      description:
        description.trim() ||
        '用户基于第一性原理参数合成的自定义物质 DNA，用于检验极端物理属性如何涌现文明人格。',
      pixelIcon: 'star',
    };

    onCreateGene(newGene, injectEpoch);
    setName('');
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#171D1E]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-gene-title"
    >
      <div className="bg-[#FAFBF8] border border-[#171D1E] rounded-lg max-w-2xl w-full max-h-[88vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#CFD5CE] bg-[#ECEEE8] flex items-center justify-between gap-3">
          <div>
            <h2 id="custom-gene-title" className="font-display-serif text-base font-bold text-[#171D1E]">
              新物质 DNA 合成器
            </h2>
            <p className="text-xs text-[#556063]">
              仅填写客观物理供给与 5 项社会博弈参数，无需预设结局，由动力学引擎自动涌现
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭新物质合成器"
            className="p-1.5 rounded-sm text-[#556063] hover:text-[#171D1E] hover:bg-[#CFD5CE]/50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* 基本信息 + 一键上帝模板 */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="gene-name-input" className="block font-semibold text-[#171D1E] mb-1">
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
                className="w-full px-3 py-2 bg-[#FAFBF8] border border-[#CFD5CE] rounded-sm text-sm text-[#171D1E] focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label htmlFor="gene-epoch-select" className="block font-semibold text-[#171D1E] mb-1">
                注入纪元
              </label>
              <select
                id="gene-epoch-select"
                value={injectEpoch}
                onChange={(e) => setInjectEpoch(Number(e.target.value) as EpochNumber)}
                className="px-3 py-2 bg-[#FAFBF8] border border-[#CFD5CE] rounded-sm font-mono text-sm text-[#171D1E]"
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
              className="px-3 py-2 rounded-sm border border-[#B45309] text-[#B45309] bg-[#B45309]/5 hover:bg-[#B45309]/10 font-medium whitespace-nowrap cursor-pointer"
            >
              填入「完美上帝材料」模板
            </button>
          </div>

          {error && (
            <p role="alert" className="text-[#B91C1C] font-medium">
              {error}
            </p>
          )}

          {/* 普及系数 */}
          <div>
            <div className="flex justify-between mb-1">
              <label htmlFor="acc-slider" className="font-semibold text-[#171D1E]">
                普及系数（原料丰度 × 加工便利度）
              </label>
              <span className="font-mono tabular-nums font-bold">{accessibility.toFixed(2)}</span>
            </div>
            <input
              id="acc-slider"
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={accessibility}
              onChange={(e) => setAccessibility(Number(e.target.value))}
              className="w-full atlas-slider"
            />
          </div>

          {/* 8 项刚性需求物理供给 */}
          <div className="space-y-2.5 pt-2 border-t border-[#CFD5CE]">
            <div className="font-semibold text-[#171D1E]">8 项刚性物理需求供给（0 – 100）</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
              {DEMAND_LIST.map((dk) => (
                <div key={dk}>
                  <div className="flex justify-between mb-0.5">
                    <label htmlFor={`sup-${dk}`} className="text-[#556063]">
                      {DEMAND_META[dk].label}
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-[#171D1E]">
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
                    className="w-full atlas-slider"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 5 条物理-社会转化律属性 */}
          <div className="space-y-2.5 pt-2 border-t border-[#CFD5CE]">
            <div className="font-semibold text-[#171D1E]">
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
                    <label htmlFor={`soc-${key}`} className="text-[#556063]">
                      {label}
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-[#171D1E]">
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
                    className="w-full atlas-slider"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4 类熵债排放 + 硬天花板 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#CFD5CE]">
            <div className="space-y-2">
              <div className="font-semibold text-[#171D1E]">代谢熵债排放系数（0 – 1.0）</div>
              {DEBT_LIST.map((dk) => (
                <div key={dk}>
                  <div className="flex justify-between mb-0.5">
                    <label htmlFor={`debt-${dk}`} className="text-[#556063]">
                      {DEBT_META[dk].short}
                    </label>
                    <span className="font-mono tabular-nums font-semibold">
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
                    className="w-full atlas-slider"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-[#171D1E]">物理硬上限标签（可选）</div>
              <div className="flex flex-wrap gap-1.5">
                {CEILING_CHOICES.map((tag) => {
                  const selected = ceilings.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleCeiling(tag)}
                      className={`px-2 py-1 rounded-sm text-[11px] border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#B91C1C] text-[#FAFBF8] border-[#B91C1C]'
                          : 'bg-[#F4F5F1] text-[#556063] border-[#CFD5CE] hover:text-[#171D1E]'
                      }`}
                    >
                      {HARD_CEILING_LABELS[tag]}
                    </button>
                  );
                })}
              </div>
              <div className="pt-2">
                <label htmlFor="gene-desc" className="block font-semibold text-[#171D1E] mb-1">
                  标本备注（选填）
                </label>
                <input
                  id="gene-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="描述其物理特征或预期实验目的"
                  className="w-full px-2.5 py-1.5 bg-[#FAFBF8] border border-[#CFD5CE] rounded-sm text-xs text-[#171D1E]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#CFD5CE]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-sm text-xs font-medium border border-[#CFD5CE] text-[#556063] hover:text-[#171D1E] cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-sm text-xs font-semibold bg-[#171D1E] text-[#FAFBF8] hover:bg-[#2C3638] cursor-pointer"
            >
              注入沙盘并演算
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
