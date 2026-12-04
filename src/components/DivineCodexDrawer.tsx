import React, { useState } from 'react';
import { BookOpen, Compass, Eye, EyeOff, FileText, Microscope, X } from 'lucide-react';
import type {
  EpochNumber,
  EpochSnapshot,
  GeneControlState,
  GeneNode,
  SimulationRun,
} from '../engine/types';
import { CausalAnatomyView } from './CausalAnatomyView';
import { DualTrackVitals } from './DualTrackVitals';
import { HistorianView } from './HistorianView';
import { SpecReferenceView } from './SpecReferenceView';
import { TernaryCompass } from './TernaryCompass';

export type CodexTab = 'overview' | 'anatomy' | 'historian' | 'reference';

interface DivineCodexDrawerProps {
  open: boolean;
  initialTab?: CodexTab;
  onClose: () => void;
  simulation: SimulationRun;
  baseline: SimulationRun;
  snapshot: EpochSnapshot;
  baselineSnapshot: EpochSnapshot;
  selectedEpoch: EpochNumber;
  onSelectEpoch: (epoch: EpochNumber) => void;
  showBaseline: boolean;
  onToggleBaseline: () => void;
  genes: GeneNode[];
  overrides: Record<string, GeneControlState>;
  presetName: string;
  onLoadPreset: (presetId: string) => void;
}

export const DivineCodexDrawer: React.FC<DivineCodexDrawerProps> = ({
  open,
  initialTab = 'overview',
  onClose,
  simulation,
  baseline,
  snapshot,
  baselineSnapshot,
  selectedEpoch,
  onSelectEpoch,
  showBaseline,
  onToggleBaseline,
  genes,
  overrides,
  presetName,
  onLoadPreset,
}) => {
  const [activeTab, setActiveTab] = useState<CodexTab>(initialTab);

  if (!open) return null;

  const tabs: { id: CodexTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: '三难罗盘与体征', icon: Compass },
    { id: 'anatomy', label: '因果解剖', icon: Microscope },
    { id: 'historian', label: 'AI 史官诊断', icon: BookOpen },
    { id: 'reference', label: '六大实验与规则', icon: FileText },
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="神明观察账本"
      data-testid="divine-codex-drawer"
    >
      {/* 暗色遮罩（无 backdrop-blur，点击空白处关闭） */}
      <div
        className="fixed inset-0 bg-[#0B1016]/60"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 右侧古籍羊皮纸滑出抽屉 */}
      <aside className="relative z-10 w-full max-w-3xl h-full bg-[#F4F5F1] text-[#171D1E] border-l-2 border-[#4A3E31] shadow-2xl flex flex-col">
        {/* 顶栏 */}
        <div className="px-5 py-3.5 bg-[#ECEEE8] border-b border-[#CFD5CE] flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display-serif text-lg font-bold text-[#171D1E]">
                神明观察账本
              </h2>
              <span className="text-xs font-mono px-2 py-0.5 rounded-sm bg-[#FAFBF8] border border-[#CFD5CE] text-[#1D4ED8] font-semibold">
                E{snapshot.epoch} {snapshot.epochName}
              </span>
              <span className="text-xs font-semibold text-[#556063] hidden sm:inline">
                · {snapshot.phenotype.name}
              </span>
            </div>
            <p className="text-xs text-[#556063] mt-0.5">
              闲神偷看底层动力学账单：存在三难轨迹、六大双极激素、需求竞标与 AI 文明史官解读
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleBaseline}
              className={`px-2.5 py-1.5 rounded-sm text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                showBaseline
                  ? 'bg-[#171D1E] text-[#FAFBF8] border-[#171D1E]'
                  : 'bg-[#FAFBF8] text-[#556063] border-[#CFD5CE] hover:text-[#171D1E]'
              }`}
              title="切换叠加人类真实历史基准幽灵线"
            >
              {showBaseline ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span className="whitespace-nowrap">对照人类基准</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭神明账本"
              data-testid="codex-close-btn"
              className="p-1.5 rounded-sm border border-[#CFD5CE] bg-[#FAFBF8] text-[#171D1E] hover:bg-[#171D1E] hover:text-[#FAFBF8] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 抽屉内导航页签 */}
        <div className="px-5 pt-2 bg-[#ECEEE8] border-b border-[#CFD5CE] flex items-center gap-1 overflow-x-auto shrink-0">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`codex-tab-${t.id}`}
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-2 text-xs font-semibold flex items-center gap-1.5 border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'border-[#171D1E] text-[#171D1E] bg-[#F4F5F1] rounded-t-sm'
                    : 'border-transparent text-[#556063] hover:text-[#171D1E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* 抽屉滚动内容 */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {activeTab === 'overview' && (
            <>
              <TernaryCompass
                epochs={simulation.epochs}
                baselineEpochs={baseline.epochs}
                selectedEpoch={selectedEpoch}
                showBaseline={showBaseline}
                onSelectEpoch={onSelectEpoch}
              />
              <DualTrackVitals
                snapshot={snapshot}
                baselineSnapshot={baselineSnapshot}
                showBaseline={showBaseline}
              />
            </>
          )}

          {activeTab === 'anatomy' && (
            <CausalAnatomyView
              snapshot={snapshot}
              baselineSnapshot={baselineSnapshot}
              showBaseline={showBaseline}
            />
          )}

          {activeTab === 'historian' && (
            <HistorianView
              simulation={simulation}
              baseline={baseline}
              genes={genes}
              overrides={overrides}
              presetName={presetName}
            />
          )}

          {activeTab === 'reference' && (
            <SpecReferenceView
              onLoadPreset={(presetId) => {
                onLoadPreset(presetId);
                onClose();
              }}
            />
          )}
        </div>
      </aside>
    </div>
  );
};
