import { Hammer, Sparkles, Sprout, X } from 'lucide-react';
import type { LiveOmenChoice, LiveOmenEvent } from '../scene/livingWorldLoop';

interface LiveOmenPopoverProps {
  omen: LiveOmenEvent | null;
  onChoose: (choice: LiveOmenChoice) => void;
  onDismiss: () => void;
}

export function LiveOmenPopover({ omen, onChoose, onDismiss }: LiveOmenPopoverProps) {
  if (!omen) return null;

  return (
    <div
      data-testid="live-omen-popover"
      className="pointer-events-auto w-[340px] max-w-[90vw] bg-[#0B101C]/96 border border-[#D9B166]/65 shadow-[0_18px_52px_rgba(0,0,0,0.75)] overflow-hidden"
    >
      <div className="px-3.5 py-2.5 bg-[#12192A] border-b border-[#D9B166]/25 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#FDE68A]">
          <Sparkles className="w-3.5 h-3.5" style={{ color: omen.accentHex }} />
          <span>实景奇遇 · {omen.title}</span>
        </div>
        <button
          type="button"
          data-testid="live-omen-close-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onDismiss();
          }}
          aria-label="暂时搁置奇遇"
          className="p-0.5 text-[#94A3B8] hover:text-[#FAF6EC] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-3.5 space-y-3">
        <p className="text-xs text-[#DCE3EF] leading-relaxed">{omen.summary}</p>

        <div className="space-y-2">
          {omen.choices.map((ch) => {
            const isHammer = ch.stance === 'hammer';
            return (
              <button
                key={ch.id}
                type="button"
                data-testid={`live-omen-choice-${ch.id}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onChoose(ch);
                }}
                className={`w-full text-left p-2.5 border transition-colors cursor-pointer ${
                  isHammer
                    ? 'bg-[#261418] hover:bg-[#33191F] border-[#D9533F]/50 text-[#FEE2E2]'
                    : 'bg-[#0F2422] hover:bg-[#15312E] border-[#2E9B87]/55 text-[#CCFBF1]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  {isHammer ? (
                    <Hammer className="w-3.5 h-3.5 text-[#FCA5A5] shrink-0" />
                  ) : (
                    <Sprout className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" />
                  )}
                  <span>{ch.label}</span>
                </div>
                <div className="mt-1 text-[10px] opacity-80">{ch.effectNote}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
