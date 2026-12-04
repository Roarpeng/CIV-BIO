import React from 'react';
import { ENZYME_META, PHENOTYPE_META, PRESET_EXPERIMENTS } from '../engine/geneCatalog';
import type { EnzymeId, PhenotypeId } from '../engine/types';

interface SpecReferenceViewProps {
  onLoadPreset: (presetId: string) => void;
}

export const SpecReferenceView: React.FC<SpecReferenceViewProps> = ({ onLoadPreset }) => {
  return (
    <div className="space-y-5">
      {/* 6 组规格书第 8 章边界实验快捷入口 */}
      <section className="atlas-frame rounded-lg p-5">
        <div className="pb-3 border-b border-[#CFD5CE]">
          <h2 className="font-display-serif text-lg font-bold text-[#171D1E]">
            CIV-BIO v1.0 规格书六大边界实验快速载入
          </h2>
          <p className="text-xs text-[#556063] mt-0.5">
            全部由同一套 7 步确定性动力学方程自动推演，无任何硬编码剧本，点击即可载入沙盘检验
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PRESET_EXPERIMENTS.filter((p) => p.id !== 'baseline').map((preset) => (
            <div
              key={preset.id}
              className="p-4 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE] flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-[11px] font-mono text-[#556063]">{preset.tag}</div>
                <div className="font-bold text-sm text-[#171D1E] mt-0.5">{preset.name}</div>
                <p className="text-xs text-[#556063] mt-1.5 leading-relaxed">{preset.shortDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => onLoadPreset(preset.id)}
                className="w-full py-1.5 px-3 rounded-sm text-xs font-semibold bg-[#171D1E] text-[#FAFBF8] hover:bg-[#2C3638] transition-colors cursor-pointer"
              >
                在沙盘中加载此实验
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4 类历史变构酶规则参考 */}
      <section className="atlas-frame rounded-lg p-5">
        <h3 className="font-display-serif text-base font-bold text-[#171D1E] pb-3 border-b border-[#CFD5CE]">
          四大历史变构酶（非线性极性反转触发条件）
        </h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          {(Object.keys(ENZYME_META) as EnzymeId[]).map((eid) => {
            const m = ENZYME_META[eid];
            return (
              <div key={eid} className="p-3.5 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE] space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-bold text-sm text-[#171D1E]">{m.name}</span>
                  <span className="font-mono text-[#B45309] font-semibold">{m.polarity}</span>
                </div>
                <div className="text-[#556063]">历史原型：{m.archetype}</div>
                <div className="font-mono text-[11px] text-[#1D4ED8]">触发：{m.triggerHint}</div>
                <p className="text-[#171D1E] leading-relaxed">{m.effectHint}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7 类文明人格表型图谱 */}
      <section className="atlas-frame rounded-lg p-5">
        <h3 className="font-display-serif text-base font-bold text-[#171D1E] pb-3 border-b border-[#CFD5CE]">
          七大文明发育表型图谱（躯体 × 激素错配诊断）
        </h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {(Object.keys(PHENOTYPE_META) as PhenotypeId[])
            .filter((id) => id !== 'evolving_transition')
            .map((pid) => {
              const p = PHENOTYPE_META[pid];
              return (
                <div key={pid} className="p-3.5 rounded-sm bg-[#F4F5F1] border border-[#CFD5CE] space-y-1">
                  <div className="font-bold text-[#171D1E]">
                    {p.name} · <span className="font-normal text-[#556063]">{p.subtitle}</span>
                  </div>
                  <div className="font-mono text-[11px] text-[#556063]">{p.triggerRule}</div>
                  <p className="text-[#171D1E] leading-relaxed">{p.summary}</p>
                </div>
              );
            })}
        </div>
      </section>
    </div>
  );
};
