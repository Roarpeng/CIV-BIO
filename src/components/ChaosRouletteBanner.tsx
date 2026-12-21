import { useEffect, useState } from 'react';
import { Dices, Flame, Sparkles, X } from 'lucide-react';
import type { RouletteSpinResult } from '../game/chaosFunEngine';

interface ChaosRouletteBannerProps {
  visible: boolean;
  spinning: boolean;
  result: RouletteSpinResult | null;
  combo: number;
  matchedRecipeTitle: string | null;
  onSpinAgain: () => void;
  onClose: () => void;
}

const SPIN_REEL_A = [
  '抽走「玻璃」',
  '抽走「橡胶」',
  '抽走「火药」',
  '抽走「指南针」',
  '空投「室温超导」',
  '抽走「钢铁」',
  '抽走「文字」',
];

const SPIN_REEL_B = [
  '再抽「指南针」',
  '再抽「煤油」',
  '叠加「绝对武力」',
  '再抽「互联网」',
  '空投「室温超导」',
  '再抽「纸印」',
];

const SPIN_REEL_C = ['跃迁至 E3', '跃迁至 E4', '跃迁至 E5'];

export function ChaosRouletteBanner({
  visible,
  spinning,
  result,
  combo,
  matchedRecipeTitle,
  onSpinAgain,
  onClose,
}: ChaosRouletteBannerProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!spinning) return;
    const timer = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 75);
    return () => window.clearInterval(timer);
  }, [spinning]);

  if (!visible || (!spinning && !result)) return null;

  const displayA = spinning
    ? SPIN_REEL_A[tick % SPIN_REEL_A.length]
    : (result?.reelA ?? '');
  const displayB = spinning
    ? SPIN_REEL_B[(tick * 2 + 1) % SPIN_REEL_B.length]
    : (result?.reelB ?? '');
  const displayC = spinning
    ? SPIN_REEL_C[tick % SPIN_REEL_C.length]
    : (result?.reelC ?? '');

  return (
    <div
      data-testid="chaos-roulette-overlay"
      className="pointer-events-auto fixed top-[74px] left-1/2 -translate-x-1/2 z-20 w-[calc(100vw-24px)] max-w-[540px] bg-[#0B101D]/96 border border-[#D9B166]/75 shadow-[0_18px_48px_rgba(0,0,0,0.72)] px-4 py-3"
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Dices
            className={`w-4 h-4 text-[#FBBF24] shrink-0 ${spinning ? 'animate-spin' : ''}`}
          />
          <span className="text-[11px] font-mono tracking-wider text-[#D9B166] uppercase">
            {spinning ? '历史整活机 · 正在重铸世界线...' : '历史整活机 · 命运落定'}
          </span>
          {combo > 1 && !spinning && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#2B1908] border border-[#F59E0B]/60 text-[10px] font-mono text-[#FCD34D]">
              <Flame className="w-3 h-3" />
              {combo}x 连击
            </span>
          )}
        </div>

        <button
          type="button"
          data-testid="chaos-roulette-close-btn"
          onClick={onClose}
          aria-label="收起历史整活机"
          className="p-1 text-[#94A3B8] hover:text-[#FAF6EC] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3-Reel Slot Display */}
      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        {[
          { label: '轮盘 I · 因果扰动', value: displayA, tone: 'text-[#FDE68A]' },
          { label: '轮盘 II · 叠加异变', value: displayB, tone: 'text-[#99F6E4]' },
          { label: '轮盘 III · 纪元跃迁', value: displayC, tone: 'text-[#F9A8D4]' },
        ].map((reel) => (
          <div
            key={reel.label}
            className={`px-2.5 py-2 border transition-colors ${
              spinning
                ? 'bg-[#121A2E] border-[#D9B166]/45'
                : 'bg-[#080C17] border-[#F4EFE3]/18'
            }`}
          >
            <div className="text-[9.5px] font-mono text-[#94A3B8] truncate">{reel.label}</div>
            <div className={`mt-0.5 text-xs sm:text-[13px] font-semibold truncate ${reel.tone}`}>
              {reel.value}
            </div>
          </div>
        ))}
      </div>

      {/* Reveal headline + quick replay */}
      {!spinning && result && (
        <div className="mt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-t border-[#F4EFE3]/10 pt-2.5">
          <div className="min-w-0">
            <div
              className="text-sm font-semibold text-[#FAF6EC] leading-snug"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {result.headline}
            </div>
            <p className="mt-0.5 text-[11.5px] text-[#B8C4D8] leading-snug">{result.subline}</p>
            {matchedRecipeTitle && (
              <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono text-[#FCD34D]">
                <Sparkles className="w-3 h-3" />
                <span>命中禁忌配方：{matchedRecipeTitle}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            data-testid="chaos-roulette-again-btn"
            onClick={onSpinAgain}
            className="shrink-0 px-3.5 py-2 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Dices className="w-3.5 h-3.5" />
            <span>再来一发</span>
          </button>
        </div>
      )}
    </div>
  );
}
