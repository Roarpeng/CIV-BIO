import { useEffect, useState } from 'react';
import { ChevronRight, Radio, X } from 'lucide-react';

interface LiveNewsTickerProps {
  headlines: string[];
  hidden: boolean;
}

export function LiveNewsTicker({ headlines, hidden }: LiveNewsTickerProps) {
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setIndex(0);
  }, [headlines[0]]);

  useEffect(() => {
    if (hidden || dismissed || headlines.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % headlines.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [hidden, dismissed, headlines.length]);

  if (hidden || dismissed || headlines.length === 0) return null;

  const activeHeadline = headlines[index % headlines.length];

  return (
    <div
      data-testid="live-news-ticker"
      className="pointer-events-none fixed bottom-[58px] inset-x-0 z-10 flex justify-center px-3"
    >
      <div className="pointer-events-auto max-w-[660px] w-full sm:w-auto bg-[#090F1D]/92 border border-[#D9B166]/32 px-3 py-1.5 flex items-center gap-2 text-[11.5px] shadow-[0_8px_24px_rgba(0,0,0,0.48)]">
        <span className="inline-flex items-center gap-1 text-[#FBBF24] font-mono text-[10.5px] shrink-0">
          <Radio className="w-3 h-3" />
          <span>平行热搜</span>
        </span>
        <span aria-hidden="true" className="text-[#D9B166]/35 shrink-0">
          |
        </span>
        <span className="text-[#E6ECF5] truncate">{activeHeadline}</span>
        {headlines.length > 1 && (
          <button
            type="button"
            data-testid="news-next-btn"
            onClick={() => setIndex((i) => (i + 1) % headlines.length)}
            aria-label="下一条平行热搜"
            title="下一条"
            className="shrink-0 p-0.5 text-[#94A3B8] hover:text-[#FDE68A] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          data-testid="news-hide-btn"
          onClick={() => setDismissed(true)}
          aria-label="隐藏热搜条"
          title="隐藏热搜条"
          className="shrink-0 p-0.5 text-[#64748B] hover:text-[#FAF6EC] transition-colors cursor-pointer"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
