import { ArrowRight, Compass, Dices, Layers } from 'lucide-react';
import { MYSTERY_EXPERIMENTS, type MysteryExperimentMeta } from '../scene/narrativeTheatreModel';

interface TitleHookOverlayProps {
  discoveredCount: number;
  totalCatalogCount: number;
  onStartBaseline: () => void;
  onStartRoulette: () => void;
  onLaunchMystery: (presetId: string) => void;
}

export function TitleHookOverlay({
  discoveredCount,
  totalCatalogCount,
  onStartBaseline,
  onStartRoulette,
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
          'linear-gradient(95deg, rgba(8, 12, 22, 0.92) 0%, rgba(8, 12, 22, 0.72) 38%, rgba(8, 12, 22, 0.14) 66%, rgba(8, 12, 22, 0.0) 100%)',
      }}
    >
      <div className="pointer-events-auto w-full max-w-[540px] pl-6 sm:pl-12 lg:pl-16 pr-6 py-8 flex flex-col justify-center">
        {/* Clean Editorial Emblem + Title aligned with CIV-BIO · 造物图谱 */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 border border-[#D9B166]/45 bg-[#0C1426]/90 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[#D9B166]" />
          </div>
          <div>
            <div className="text-xs font-mono text-[#D9B166] tracking-wider cinema-text-halo">
              CIV-BIO · 3D 体素文明生命发育与镜像沙盘
            </div>
            <h1
              className="text-4xl sm:text-5xl font-semibold tracking-[0.08em] text-[#FAF6EC] leading-none mt-1 cinema-text-halo"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              造物图谱
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm sm:text-[15px] text-[#DCE3EF] leading-relaxed max-w-[460px] cinema-text-halo">
          俯瞰浮空地质切片孤岛，拔断或注入任意文明基因，目击地下矿脉重铸、24 种建筑风格跃迁——或直接拉动「历史整活机」，批阅荒诞文明急件，解锁 12 大禁忌平行世界配方！
        </p>

        {/* 3 Counterfactual Experiment Hooks */}
        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#D9B166]">
            <span>选择一个反事实实验，从 E1 纪元开始发育推演</span>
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
              <p className="mt-1 text-xs text-[#A8B4C8] leading-snug">{hook.hookSubtitle}</p>
            </button>
          ))}
        </div>

        {/* Primary CTAs */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartBaseline();
            }}
            className="px-5 py-3 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold text-xs sm:text-sm tracking-[0.04em] transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4" />
            <span>启动 0 号地球基准</span>
          </button>

          <button
            type="button"
            data-testid="title-roulette-start-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartRoulette();
            }}
            className="px-5 py-3 bg-[#15223B]/95 hover:bg-[#1F3254] border border-[#5EEAD4]/65 text-[#99F6E4] font-semibold text-xs sm:text-sm tracking-[0.04em] transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Dices className="w-4 h-4 text-[#FBBF24]" />
            <span>盲盒整活开局</span>
          </button>
        </div>

        <div className="mt-2.5 text-xs font-mono text-[#94A3B8] cinema-text-halo">
          拖拽旋转孤岛 · X 随机整活 · D 文明急件 · G 基因盘
        </div>
      </div>
    </div>
  );
}
