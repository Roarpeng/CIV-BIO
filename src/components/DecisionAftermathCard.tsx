import { ArrowRight, Compass, Hammer, Lock, RotateCcw, Sparkles, Sprout, X } from 'lucide-react';
import type { DecisionAftermath } from '../scene/narrativeTheatreModel';

interface DecisionAftermathCardProps {
  aftermath: DecisionAftermath | null;
  timeLockEnabled: boolean;
  onAdvanceEpoch: () => void;
  onUndoChoice: () => void;
  onDismiss: () => void;
}

export function DecisionAftermathCard({
  aftermath,
  timeLockEnabled,
  onAdvanceEpoch,
  onUndoChoice,
  onDismiss,
}: DecisionAftermathCardProps) {
  if (!aftermath) return null;

  const isNonHammer = aftermath.approachMode === 'non_hammer';
  const isHammer = aftermath.approachMode === 'hammer';
  const Icon = isNonHammer ? Sprout : isHammer ? Hammer : Compass;
  const accentText = isNonHammer
    ? 'text-[#5EEAD4]'
    : isHammer
      ? 'text-[#FCA5A5]'
      : 'text-[#FDE68A]';
  const borderColor = isNonHammer
    ? 'border-[#34D399]/50'
    : isHammer
      ? 'border-[#F87171]/50'
      : 'border-[#D9B166]/50';

  const canAdvance = aftermath.epoch < 5;

  return (
    <aside
      data-testid="decision-aftermath-card"
      aria-label="裁决结果与实景变化"
      className={`pointer-events-auto absolute bottom-20 right-4 z-20 w-[376px] max-w-[calc(100vw-2rem)] bg-[#0B101B]/95 border ${borderColor} shadow-[0_20px_54px_rgba(0,0,0,0.72)] text-[#FAF6EC] overflow-hidden`}
    >
      {/* Header */}
      <div className="px-4 py-3 bg-[#101829] border-b border-[#F4EFE3]/12 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className={`flex items-center gap-1.5 text-[10px] font-mono tracking-[0.16em] uppercase ${accentText}`}>
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>
              E{aftermath.epoch} 裁决实景回响 · {aftermath.stanceTag}
            </span>
          </div>
          <h3
            className="mt-1 text-base font-semibold text-[#FAF6EC] leading-snug"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {aftermath.optionLabel}
          </h3>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onDismiss();
          }}
          aria-label="收起裁决结果卡"
          className="p-1 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="px-4 py-3 space-y-3">
        {/* 3D Terrain & Architecture Before -> After */}
        <div className="p-2.5 bg-[#070B13] border border-[#D9B166]/24 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-[#D9B166] uppercase tracking-[0.12em]">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              3D 沙盘实景变化
            </span>
            {aftermath.phenomenonLabel && (
              <span className="text-[#FDE68A]">{aftermath.phenomenonLabel}</span>
            )}
          </div>

          <div className="text-xs text-[#E2E8F0] leading-relaxed">
            {aftermath.topologyChanged ? (
              <div className="flex items-center flex-wrap gap-1.5">
                <span className="text-[#94A3B8] line-through">{aftermath.beforeTopologyLabel}</span>
                <ArrowRight className="w-3 h-3 text-[#D9B166] shrink-0" />
                <span className="font-semibold text-[#FDE68A]">{aftermath.afterTopologyLabel}</span>
              </div>
            ) : (
              <div className="flex items-center flex-wrap gap-1.5">
                <span className="text-[#94A3B8]">{aftermath.afterTopologyLabel}</span>
                <span className="text-[#64748B]">·</span>
                <span className="font-semibold text-[#FDE68A]">{aftermath.afterArchLabel}</span>
              </div>
            )}
            <p className="mt-1 text-[11px] text-[#CBD5E1]">{aftermath.visibleShiftSummary}</p>
          </div>
        </div>

        {/* Real Engine Metric Deltas */}
        {aftermath.metricDeltas.length > 0 && (
          <div className="grid grid-cols-2 gap-1.5">
            {aftermath.metricDeltas.map((m) => {
              const sign = m.delta > 0 ? `+${m.delta}` : `${m.delta}`;
              const valueTone =
                m.tone === 'positive'
                  ? 'text-[#34D399]'
                  : m.tone === 'negative'
                    ? 'text-[#F87171]'
                    : 'text-[#FBBF24]';
              return (
                <div
                  key={m.label}
                  className="px-2.5 py-1.5 bg-[#121A2B] border border-[#F4EFE3]/10 flex items-center justify-between gap-2"
                >
                  <span className="text-[11px] text-[#CBD5E1] truncate">{m.label}</span>
                  <span className={`font-mono text-xs font-semibold shrink-0 ${valueTone}`}>
                    {sign}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Honest Backfire / Structural Cost */}
        <div className="text-xs leading-relaxed space-y-1.5">
          <p className="text-[#F5B7AE]">
            <span className="font-mono text-[10px] text-[#F87171] mr-1.5">
              {isNonHammer ? '诚实代价' : '锤子反噬'}
            </span>
            {aftermath.unintendedBackfire}
          </p>
          <blockquote
            className="pl-2.5 border-l-2 border-[#D9B166]/65 text-[11px] text-[#FDE68A] italic"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {aftermath.citizenReaction}
          </blockquote>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-4 py-2.5 bg-[#080C14] border-t border-[#F4EFE3]/10 flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="aftermath-undo-btn"
          disabled={timeLockEnabled}
          title={
            timeLockEnabled
              ? '单向热力学时间锁已开启：无法悔棋（可在底部控制台解锁）'
              : '撤回本纪元裁决，换一条路对比效果'
          }
          onClick={(e) => {
            e.currentTarget.blur();
            onUndoChoice();
          }}
          className="px-2.5 py-1.5 text-xs text-[#CBD5E1] hover:text-[#FAF6EC] disabled:opacity-45 disabled:cursor-not-allowed border border-[#F4EFE3]/15 hover:border-[#D9B166]/50 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {timeLockEnabled ? <Lock className="w-3 h-3 text-[#D9B166]" /> : <RotateCcw className="w-3 h-3" />}
          <span>{timeLockEnabled ? '时间锁 · 不可悔棋' : '撤回换一条路'}</span>
        </button>

        <button
          type="button"
          data-testid="aftermath-advance-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onAdvanceEpoch();
          }}
          className="px-3 py-1.5 text-xs font-medium bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>{canAdvance ? `推进至 E${aftermath.epoch + 1} 看后续` : '收起并观察终局'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}
