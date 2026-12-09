import { FlipHorizontal2, Lock, Sparkles } from 'lucide-react';
import type { CyanobacteriaTakeoverState } from '../scene/speculumMirrorModel';

interface CyanobacteriaTakeoverOverlayProps {
  state: CyanobacteriaTakeoverState;
  acknowledged: boolean;
  onAcceptAndFlipMirror: () => void;
  onObserveQuietly: () => void;
}

export function CyanobacteriaTakeoverOverlay({
  state,
  acknowledged,
  onAcceptAndFlipMirror,
  onObserveQuietly,
}: CyanobacteriaTakeoverOverlayProps) {
  if (!state.active || acknowledged) return null;

  return (
    <div
      data-testid="cyanobacteria-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={state.title}
      className="fixed inset-0 z-40 bg-[#040A12]/86 flex items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-xl bg-[#09131F] border border-[#5EEAD4]/45 shadow-[0_28px_84px_rgba(0,0,0,0.8)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#5EEAD4]/22 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono tracking-[0.16em] text-[#5EEAD4] uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{state.title}</span>
          </div>
          <span className="text-xs font-mono text-[#94A3B8] flex items-center gap-1">
            <Lock className="w-3 h-3 text-[#5EEAD4]" />
            <span>控制面板已礼貌接管</span>
          </span>
        </div>

        <div className="px-6 py-6 space-y-4">
          <p
            className="text-xl sm:text-2xl font-semibold text-[#ECFEFF] leading-relaxed"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {state.proclamation}
          </p>

          <p className="text-sm text-[#CBD5E1] leading-7">{state.biosphereNote}</p>

          <p className="pt-3 border-t border-[#5EEAD4]/16 text-xs text-[#94A3B8] leading-relaxed">
            {state.humanityStatus}
          </p>
        </div>

        <div className="px-6 py-3.5 bg-[#060C15] border-t border-[#5EEAD4]/18 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            data-testid="cyano-observe-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onObserveQuietly();
            }}
            className="px-4 py-2 text-xs text-[#CBD5E1] hover:text-[#FAF6EC] border border-[#F4EFE3]/18 hover:border-[#5EEAD4]/55 transition-colors cursor-pointer"
          >
            以旁观者身份静观
          </button>
          <button
            type="button"
            data-testid="cyano-flip-mirror-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onAcceptAndFlipMirror();
            }}
            className="px-4 py-2 text-xs font-semibold bg-[#5EEAD4] hover:bg-[#7CF3E0] text-[#051018] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FlipHorizontal2 className="w-3.5 h-3.5" />
            <span>接受交接 · 翻转终局之镜</span>
          </button>
        </div>
      </div>
    </div>
  );
}
