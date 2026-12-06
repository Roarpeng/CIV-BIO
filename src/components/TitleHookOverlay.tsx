import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { MYSTERY_EXPERIMENTS, type MysteryExperimentMeta } from '../scene/narrativeTheatreModel';

interface TitleHookOverlayProps {
  discoveredCount: number;
  totalCatalogCount: number;
  onStartBaseline: () => void;
  onLaunchMystery: (presetId: string) => void;
}

export function TitleHookOverlay({
  discoveredCount,
  totalCatalogCount,
  onStartBaseline,
  onLaunchMystery,
}: TitleHookOverlayProps) {
  const featuredHooks: MysteryExperimentMeta[] = MYSTERY_EXPERIMENTS.filter(
    (m) => m.featuredOnTitle,
  );

  return (
    <div
      data-testid="title-screen"
      className="fixed inset-0 z-30 pointer-events-none flex items-center"
      style={{
        background:
          'linear-gradient(95deg, rgba(7, 11, 20, 0.90) 0%, rgba(7, 11, 20, 0.68) 38%, rgba(7, 11, 20, 0.14) 68%, rgba(7, 11, 20, 0.0) 100%)',
      }}
    >
      <div className="pointer-events-auto w-full max-w-[540px] pl-8 sm:pl-12 lg:pl-16 pr-6 py-8 flex flex-col justify-center">
        {/* Bespoke Astrolabe-DNA Emblem + Brand Mark */}
        <div className="flex items-center gap-3.5">
          <svg
            width="42"
            height="42"
            viewBox="0 0 44 44"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle cx="22" cy="22" r="20" stroke="#D9B166" strokeOpacity="0.65" strokeWidth="1.2" />
            <circle
              cx="22"
              cy="22"
              r="14.5"
              stroke="#D9B166"
              strokeOpacity="0.35"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <ellipse
              cx="22"
              cy="22"
              rx="19"
              ry="7.5"
              transform="rotate(-28 22 22)"
              stroke="#7DD3FC"
              strokeOpacity="0.72"
              strokeWidth="1.15"
            />
            <ellipse
              cx="22"
              cy="22"
              rx="19"
              ry="7.5"
              transform="rotate(28 22 22)"
              stroke="#D9B166"
              strokeOpacity="0.82"
              strokeWidth="1.15"
            />
            <polygon points="22,12 27.5,22 22,32 16.5,22" fill="#D9B166" fillOpacity="0.22" stroke="#F4EFE3" strokeWidth="1.1" />
            <circle cx="22" cy="22" r="2.4" fill="#F4EFE3" />
          </svg>

          <div>
            <div className="text-[10px] font-mono tracking-[0.28em] text-[#D9B166] uppercase cinema-text-halo">
              CIV-BIO · 文明反事实演化剧场
            </div>
            <h1
              className="text-4xl sm:text-5xl font-semibold tracking-[0.16em] text-[#FAF6EC] leading-none mt-1 cinema-text-halo"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              造物图谱
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm sm:text-[15px] text-[#E3DCCB] leading-relaxed max-w-[440px] cinema-text-halo">
          拔断一万年人类史里的任意一块隐形基石，亲眼见证一座浮空孤岛在五纪元间长出截然不同的建筑、律法、声景与宿命。
        </p>

        {/* 3 Spoiler-Free Counterfactual Mystery Hook Cards */}
        <div className="mt-6 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono tracking-[0.18em] text-[#D9B166]/90 uppercase">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              选择一个思想实验，从纪元 1 亲历分叉
            </span>
            {discoveredCount > 0 && (
              <span className="text-[#94A3B8]">
                已收录 {discoveredCount}/{totalCatalogCount}
              </span>
            )}
          </div>

          {featuredHooks.map((hook) => (
            <button
              key={hook.presetId}
              type="button"
              data-testid={`title-hook-${hook.presetId}`}
              onClick={(e) => {
                e.currentTarget.blur();
                onLaunchMystery(hook.presetId);
              }}
              className="group w-full text-left px-4 py-3 bg-[#0D1320]/90 hover:bg-[#162034]/95 border border-[#D9B166]/28 hover:border-[#D9B166]/85 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono tracking-[0.16em] text-[#D9B166] uppercase">
                  {hook.eraTag}
                </span>
                <span className="text-[11px] text-[#94A3B8] group-hover:text-[#F4EFE3] flex items-center gap-1 transition-colors">
                  推演此世界线
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
              <div
                className="mt-1 text-[16px] font-semibold text-[#FAF6EC] group-hover:text-[#FDE68A] transition-colors"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {hook.hookQuestion}
              </div>
              <p className="mt-1 text-xs text-[#B8C0CF] leading-snug">{hook.hookSubtitle}</p>
            </button>
          ))}
        </div>

        {/* Primary CTA + Compact Controls Line */}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartBaseline();
            }}
            className="px-6 py-2.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#0B0F18] font-semibold text-xs sm:text-sm tracking-[0.16em] transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>开启 0 号地球完整史线</span>
          </button>

          <span className="text-[11px] font-mono text-[#9BA5B8] cinema-text-halo">
            Space 演进 · 1–5 纪元 · G 基因盘 · 拖拽旋转
          </span>
        </div>
      </div>
    </div>
  );
}
