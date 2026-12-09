import { ArrowRight, Compass, Globe2 } from 'lucide-react';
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
          'linear-gradient(95deg, rgba(5, 9, 20, 0.92) 0%, rgba(5, 9, 20, 0.74) 36%, rgba(5, 9, 20, 0.12) 64%, rgba(5, 9, 20, 0.0) 100%)',
      }}
    >
      <div className="pointer-events-auto w-full max-w-[520px] pl-7 sm:pl-12 lg:pl-16 pr-6 py-8 flex flex-col justify-center">
        {/* Clean Editorial Planetary Emblem + Title */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 border border-[#D9B166]/45 bg-[#0C1426]/90 flex items-center justify-center shrink-0">
            <Globe2 className="w-6 h-6 text-[#D9B166]" />
          </div>
          <div>
            <div className="text-xs font-mono text-[#D9B166] tracking-wider cinema-text-halo">
              Mirror Earth · 行星文明反事实演化沙盘
            </div>
            <h1
              className="text-4xl sm:text-5xl font-semibold tracking-[0.1em] text-[#FAF6EC] leading-none mt-1 cinema-text-halo"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              镜像地球
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm sm:text-[15px] text-[#DCE3EF] leading-relaxed max-w-[430px] cinema-text-halo">
          从公元前一万年到量子奇点，改写人类文明史里的任意一块物质基石，实时俯瞰一颗平行地球的大洲、气候、夜灯网络、远洋航路与命运如何彻底分叉。
        </p>

        {/* 3 Counterfactual Mirror Earth Experiment Cards */}
        <div className="mt-6 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#D9B166]">
            <span>选择一个平行地球实验，从纪元 1 开始演化</span>
            {discoveredCount > 0 && (
              <span className="font-mono tabular-nums text-[#94A3B8]">
                图鉴 {discoveredCount}/{totalCatalogCount}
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
              className="group w-full text-left px-4 py-3 bg-[#0C1324]/92 hover:bg-[#142038]/96 border border-[#F4EFE3]/14 hover:border-[#D9B166]/80 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-mono text-[#D9B166]">{hook.eraTag}</span>
                <span className="text-[#94A3B8] group-hover:text-[#FAF6EC] flex items-center gap-1 transition-colors">
                  启动此镜像
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
              <div
                className="mt-1 text-[16px] font-semibold text-[#FAF6EC] group-hover:text-[#FDE68A] transition-colors"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {hook.hookQuestion}
              </div>
              <p className="mt-1 text-xs text-[#A8B4C8] leading-snug">{hook.hookSubtitle}</p>
            </button>
          ))}
        </div>

        {/* Primary CTA */}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartBaseline();
            }}
            className="px-6 py-3 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold text-xs sm:text-sm tracking-[0.08em] transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4" />
            <span>启动 0 号地球基准演化</span>
          </button>

          <span className="text-xs font-mono text-[#94A3B8] cinema-text-halo">
            拖拽旋转星球 · Space 演进 · G 基因干涉
          </span>
        </div>
      </div>
    </div>
  );
}
