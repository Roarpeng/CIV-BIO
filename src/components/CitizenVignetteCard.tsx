import { Crosshair, Hammer, HeartHandshake, MessageSquareQuote, X } from 'lucide-react';
import type { CitizenVignette } from '../scene/citizenVignetteModel';

interface CitizenVignetteCardProps {
  vignette: CitizenVignette | null;
  onFocus: (pos: { x: number; y: number; z: number }) => void;
  onPixelKindness?: (vignette: CitizenVignette) => void;
  onPixelCrackdown?: (vignette: CitizenVignette) => void;
  onClose: () => void;
}

export function CitizenVignetteCard({
  vignette,
  onFocus,
  onPixelKindness,
  onPixelCrackdown,
  onClose,
}: CitizenVignetteCardProps) {
  if (!vignette) return null;

  return (
    <aside
      data-testid="citizen-vignette-card"
      aria-label="微缩市民心声"
      className="pointer-events-auto fixed bottom-[68px] right-4 z-20 w-[332px] max-w-[calc(100vw-2rem)] bg-[#0A0F1B]/95 border border-[#D9B166]/45 shadow-[0_14px_38px_rgba(2,5,12,0.72)] p-3.5 text-[#F4EFE3]"
    >
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#D9B166]/20">
        <div className="min-w-0">
          <div className="text-[10px] font-mono tracking-[0.14em] text-[#D9B166] uppercase truncate">
            {vignette.roleBadge}
          </div>
          <h3 className="mt-0.5 text-sm font-semibold text-[#FAF6EC] truncate">
            {vignette.title}
          </h3>
        </div>
        <button
          type="button"
          data-testid="vignette-close-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onClose();
          }}
          aria-label="关闭市民心声"
          className="p-1 text-[#94A3B8] hover:text-[#FAF6EC] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#FDE68A] font-medium">
        <MessageSquareQuote className="w-3.5 h-3.5 text-[#D9B166] shrink-0" />
        <span>{vignette.speaker}</span>
        <span className="text-[#64748B]">·</span>
        <span className="text-[#94A3B8] font-normal truncate">{vignette.moodTag}</span>
      </div>

      <p className="mt-2 text-[12.5px] leading-[1.65] text-[#EDE7D9]">
        {vignette.quote}
      </p>

      {(onPixelKindness || onPixelCrackdown) && (
        <div className="mt-2.5 pt-2 border-t border-[#D9B166]/14 grid grid-cols-2 gap-1.5">
          {onPixelKindness && (
            <button
              type="button"
              data-testid="vignette-kindness-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onPixelKindness(vignette);
              }}
              className="px-2 py-1.5 bg-[#0D2523] hover:bg-[#143734] border border-[#5EEAD4]/55 text-[#99F6E4] text-[11px] font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer"
              title="在此 3D 像素坐标种下真友善微光灯标，织入镜像因果网"
            >
              <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
              <span>暗中扶一把</span>
            </button>
          )}
          {onPixelCrackdown && (
            <button
              type="button"
              data-testid="vignette-crackdown-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onPixelCrackdown(vignette);
              }}
              className="px-2 py-1.5 bg-[#2B1216] hover:bg-[#3F191F] border border-[#D9533F]/55 text-[#FCA5A5] text-[11px] font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer"
              title="在此 3D 像素坐标挥下铁腕，刻下永久焦痕伤疤"
            >
              <Hammer className="w-3.5 h-3.5 shrink-0" />
              <span>就地整顿</span>
            </button>
          )}
        </div>
      )}

      <div className="mt-2 pt-2 border-t border-[#D9B166]/14 flex items-center justify-between gap-2">
        <span className="text-[10.5px] text-[#94A3B8] truncate" title={vignette.architecturalNote}>
          {vignette.architecturalNote}
        </span>
        <button
          type="button"
          data-testid="vignette-focus-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onFocus(vignette.worldPos);
          }}
          className="shrink-0 px-2.5 py-1 bg-[#D9B166]/18 hover:bg-[#D9B166]/32 border border-[#D9B166]/55 text-[#FDE68A] text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Crosshair className="w-3 h-3" />
          <span>推近细看</span>
        </button>
      </div>
    </aside>
  );
}
