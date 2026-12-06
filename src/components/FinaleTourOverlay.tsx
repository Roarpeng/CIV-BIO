import { Film, X } from 'lucide-react';
import type { EpochNumber } from '../engine/types';

interface FinaleTourOverlayProps {
  active: boolean;
  stage: number;
  civilizationName: string;
  topologyLabel: string;
  phenomenonLabel: string | null;
  epoch: EpochNumber;
  earthDivergence: number;
  chaosHeadline: string | null;
  onExit: () => void;
}

const STAGE_TITLES = [
  '第一幕 · 暮色地貌全景',
  '第二幕 · 都城奇观低空掠过',
  '第三幕 · 异化奇点近景凝视',
  '终幕 · 0 号现实地球镜面推拉',
];

export function FinaleTourOverlay({
  active,
  stage,
  civilizationName,
  topologyLabel,
  phenomenonLabel,
  epoch,
  earthDivergence,
  chaosHeadline,
  onExit,
}: FinaleTourOverlayProps) {
  if (!active) return null;

  const clampedStage = Math.max(0, Math.min(3, stage));
  const subtitleByStage = [
    `正在巡礼「${civilizationName}」（E${epoch}）—— 整座孤岛已被重塑为「${topologyLabel}」，万家灯火在黄昏长影中亮起。`,
    `镜头低空贴近城邦核心奇观。${phenomenonLabel ? `当前天象奇观「${phenomenonLabel}」正在笼罩整片天际。` : '每一座屋顶与街道都凝固着物质基因改写后的生存逻辑。'}`,
    chaosHeadline
      ? `聚焦深时突变巨构「${chaosHeadline}」—— 当历史脱离既定轨道，文明长出了连地球史书都未曾记载的形态。`
      : `沿着边缘街区与水陆动脉滑行，见证不同资源基石如何在微观尺度上改写城市肌理。`,
    `镜面幕帘缓缓划过孤岛：当前世界已偏离 0 号现实地球 ${Math.round(earthDivergence)}%，两套平行史线在此刻正面交锋。`,
  ];

  return (
    <div
      data-testid="finale-tour-overlay"
      className="pointer-events-auto fixed bottom-[66px] left-1/2 -translate-x-1/2 z-20 w-[min(640px,calc(100vw-2rem))] bg-[#080C16]/94 border border-[#D9B166]/45 shadow-[0_14px_42px_rgba(2,4,10,0.78)] px-4 py-3"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[11px] font-mono tracking-[0.14em] text-[#D9B166]">
          <Film className="w-3.5 h-3.5" />
          <span>{STAGE_TITLES[clampedStage]}</span>
          <span className="text-[#94A3B8]">
            0{clampedStage + 1} / 04
          </span>
        </div>

        <button
          type="button"
          data-testid="exit-finale-tour-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onExit();
          }}
          className="px-2 py-0.5 border border-[#D9B166]/35 text-[11px] text-[#CBD5E1] hover:text-[#FAF6EC] hover:border-[#D9B166] flex items-center gap-1 transition-colors cursor-pointer"
        >
          <X className="w-3 h-3" />
          <span>退出巡礼</span>
        </button>
      </div>

      <p className="mt-2 text-[13px] leading-relaxed text-[#F4EFE3]">
        {subtitleByStage[clampedStage]}
      </p>

      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`h-[2px] transition-colors ${
              idx <= clampedStage ? 'bg-[#D9B166]' : 'bg-[#D9B166]/20'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
