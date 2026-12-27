import { useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import type { MirrorCommentResult } from '../game/mirrorNarratorEngine';

interface MirrorNarratorToastProps {
  comment: (MirrorCommentResult & { id: number }) | null;
  onDismiss: () => void;
}

export function MirrorNarratorToast({ comment, onDismiss }: MirrorNarratorToastProps) {
  const [visibleChars, setVisibleChars] = useState(0);

  useEffect(() => {
    if (!comment) return;
    setVisibleChars(0);
    const total = Array.from(comment.quip).length;
    const stepTimer = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= total) {
          window.clearInterval(stepTimer);
          return total;
        }
        return prev + 2;
      });
    }, 22);
    return () => window.clearInterval(stepTimer);
  }, [comment]);

  if (!comment) return null;

  const toneBorder =
    comment.tone === 'savage'
      ? 'border-l-[#FB7185] border-[#FB7185]/45'
      : comment.tone === 'amused'
        ? 'border-l-[#FBBF24] border-[#FBBF24]/45'
        : comment.tone === 'respect'
          ? 'border-l-[#34D399] border-[#34D399]/45'
          : 'border-l-[#94A3B8] border-[#94A3B8]/40';

  const toneText =
    comment.tone === 'savage'
      ? 'text-[#FDA4AF]'
      : comment.tone === 'amused'
        ? 'text-[#FDE68A]'
        : comment.tone === 'respect'
          ? 'text-[#6EE7B7]'
          : 'text-[#CBD5E1]';

  const displayedQuip = Array.from(comment.quip).slice(0, visibleChars).join('');

  return (
    <div
      data-testid="mirror-narrator-toast"
      className={`pointer-events-auto fixed top-[106px] xl:top-[76px] left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-24px)] max-w-[540px] bg-[#0A0D16]/96 border border-l-4 ${toneBorder} px-3.5 py-2.5 shadow-[0_14px_38px_rgba(0,0,0,0.75)]`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className={`flex items-center gap-1.5 text-[10px] font-mono tracking-[0.14em] uppercase ${toneText}`}>
            <Eye className="w-3 h-3 shrink-0" />
            <span>{comment.tag}</span>
          </div>
          <p
            className="mt-1 text-[13px] sm:text-sm text-[#FAF6EC] font-medium leading-snug"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {displayedQuip}
            {visibleChars < Array.from(comment.quip).length && (
              <span className="inline-block w-1.5 h-3.5 bg-[#D9B166] ml-0.5 align-middle" />
            )}
          </p>
        </div>
        <button
          type="button"
          data-testid="mirror-narrator-close"
          onClick={onDismiss}
          aria-label="收起镜中审判官旁白"
          className="text-[#94A3B8] hover:text-[#FAF6EC] p-0.5 cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
