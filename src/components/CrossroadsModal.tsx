import { AlertTriangle, Compass, Eye, Hammer, Sprout } from 'lucide-react';
import type { CrossroadsDilemma, CrossroadsOption } from '../scene/narrativeTheatreModel';

interface CrossroadsModalProps {
  dilemma: CrossroadsDilemma | null;
  onChooseOption: (option: CrossroadsOption) => void;
  onDismissObserve: () => void;
}

export function CrossroadsModal({
  dilemma,
  onChooseOption,
  onDismissObserve,
}: CrossroadsModalProps) {
  if (!dilemma) return null;

  return (
    <div
      data-testid="crossroads-modal"
      role="dialog"
      aria-modal="true"
      aria-label={dilemma.title}
      className="fixed inset-0 z-50 bg-[#050810]/84 flex items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-4xl bg-[#0D1320] border border-[#D9B166]/55 shadow-[0_28px_80px_rgba(0,0,0,0.78)] overflow-hidden">
        {/* Top Banner */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#2A1614] via-[#171A24] to-[#0D1320] border-b border-[#D9B166]/35 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono tracking-[0.2em] text-[#F59E0B] uppercase">
              <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444]" />
              <span>历史转折点 · 放下铁锤或挥下铁锤</span>
            </div>
            <h2
              className="mt-1 text-xl sm:text-2xl font-semibold text-[#FAF6EC]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {dilemma.title}
            </h2>
          </div>
          <span className="shrink-0 px-2.5 py-1 border border-[#D9B166]/45 font-mono text-xs text-[#FDE68A]">
            E{dilemma.epoch} 相变临界
          </span>
        </div>

        {/* Crisis Dispatch + Witness Quote */}
        <div className="px-6 pt-4 pb-4 space-y-2.5 border-b border-[#D9B166]/18">
          <p className="text-sm text-[#E3DCCB] leading-relaxed">{dilemma.dispatch}</p>
          <blockquote
            className="pl-3 border-l-2 border-[#D9B166] text-sm text-[#FDE68A] italic"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {dilemma.witnessQuote}
          </blockquote>
        </div>

        {/* 3 Contrasting Strategic Paths (Hammer vs Non-Hammer Coexistence vs Catalyst) */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {dilemma.options.map((opt) => {
            const isNonHammer = opt.approachMode === 'non_hammer';
            const isHammer = opt.approachMode === 'hammer';
            const Icon = isNonHammer ? Sprout : isHammer ? Hammer : Compass;
            const borderTone = isNonHammer
              ? 'border-[#34D399]/40 hover:border-[#5EEAD4] bg-[#0E1E22] hover:bg-[#13292E]'
              : isHammer
                ? 'border-[#F87171]/32 hover:border-[#FCA5A5] bg-[#161522] hover:bg-[#221A28]'
                : 'border-[#D9B166]/32 hover:border-[#FDE68A] bg-[#131B2C] hover:bg-[#1C2740]';
            const tagTone = isNonHammer
              ? 'text-[#5EEAD4]'
              : isHammer
                ? 'text-[#FCA5A5]'
                : 'text-[#FDE68A]';

            return (
              <button
                key={opt.id}
                type="button"
                data-testid={`crossroads-opt-${opt.id}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onChooseOption(opt);
                }}
                className={`group text-left p-4 border transition-colors flex flex-col justify-between cursor-pointer ${borderTone}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[10px] font-mono tracking-[0.14em] uppercase ${tagTone}`}>
                      {opt.stanceTag}
                    </span>
                    <Icon className={`w-4 h-4 ${tagTone}`} />
                  </div>
                  <div
                    className="mt-1.5 text-base font-semibold text-[#FAF6EC] group-hover:text-[#FDE68A]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {opt.label}
                  </div>

                  {/* Direct 3D Visual Transformation Preview */}
                  <div className="mt-2.5 px-2.5 py-1.5 bg-[#080C14]/75 border border-[#F4EFE3]/10 text-[11px] text-[#E2E8F0] flex items-start gap-1.5 leading-snug">
                    <Eye className="w-3.5 h-3.5 text-[#D9B166] shrink-0 mt-0.5" />
                    <span>{opt.visualPreviewHint}</span>
                  </div>

                  <div className="mt-3 text-xs text-[#C7EAE0] leading-relaxed">
                    <span className="font-mono text-[10px] text-[#34D399] block mb-0.5">
                      带来改变
                    </span>
                    {opt.promise}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#F4EFE3]/12 text-xs text-[#F5B7AE] leading-relaxed">
                  <span className="font-mono text-[10px] text-[#F87171] block mb-0.5">
                    {isNonHammer ? '诚实代价' : '结构反噬'}
                  </span>
                  {opt.hiddenPrice}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Non-Intervention Option */}
        <div className="px-6 py-3 bg-[#080C14] border-t border-[#D9B166]/18 flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
          <span>选择后时间轴会先暂停在当前纪元，让你亲眼看清 3D 孤岛地貌与建筑的实时剧变</span>
          <button
            type="button"
            data-testid="crossroads-dismiss-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onDismissObserve();
            }}
            className="text-[#CBD5E1] hover:text-[#FDE68A] underline underline-offset-4 cursor-pointer"
          >
            暂不干预，保留既有物理惯性继续推演
          </button>
        </div>
      </div>
    </div>
  );
}
