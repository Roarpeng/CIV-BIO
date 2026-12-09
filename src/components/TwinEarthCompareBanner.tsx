import type {
  PlanetaryComparisonDelta,
  PlanetaryState,
} from '../globe/planetaryEvolutionModel';

interface TwinEarthCompareBannerProps {
  earth0Planet: PlanetaryState;
  mirrorPlanet: PlanetaryState;
  comparison: PlanetaryComparisonDelta;
  dockCollapsed: boolean;
}

export function TwinEarthCompareBanner({
  earth0Planet,
  mirrorPlanet,
  comparison,
  dockCollapsed,
}: TwinEarthCompareBannerProps) {
  return (
    <>
      {/* Twin Planetary Horizon Labels (positioned cleanly above each hemisphere) */}
      <div
        data-testid="twin-earth-labels"
        className="pointer-events-none fixed top-20 inset-x-0 z-10 px-6 hidden md:grid grid-cols-2 max-w-[1280px] mx-auto"
      >
        <div className="flex flex-col items-center text-center">
          <div className="text-[11px] font-mono text-[#7DD3FC] cinema-text-halo">
            0 号现实地球 · 基准史线
          </div>
          <div className="text-sm font-medium text-[#FAF6EC] cinema-text-halo mt-0.5">
            {earth0Planet.phenotypeName}
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="text-[11px] font-mono text-[#D9B166] cinema-text-halo">
            镜像地球 · 偏离 {comparison.divergencePct}%
          </div>
          <div className="text-sm font-medium text-[#FAF6EC] cinema-text-halo mt-0.5">
            {mirrorPlanet.civilizationName}
          </div>
        </div>
      </div>

      {/* Compact Twin Comparison Telemetry Strip */}
      <div
        data-testid="twin-comparison-strip"
        className={`pointer-events-none fixed inset-x-0 z-10 flex justify-center px-4 transition-transform ${
          dockCollapsed ? 'bottom-14' : 'bottom-[104px]'
        }`}
      >
        <div className="pointer-events-auto bg-[#0A0F1A]/92 border border-[#D9B166]/28 px-4 py-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[#94A3B8]">人口</span>
            <span className="font-mono tabular-nums text-[#7DD3FC]">
              {earth0Planet.metrics.populationLabel}
            </span>
            <span className="text-[#64748B]">→</span>
            <span className="font-mono tabular-nums text-[#FAF6EC] font-medium">
              {mirrorPlanet.metrics.populationLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[#94A3B8]">气温</span>
            <span className="font-mono tabular-nums text-[#7DD3FC]">
              {earth0Planet.metrics.tempAnomalyLabel}
            </span>
            <span className="text-[#64748B]">→</span>
            <span className="font-mono tabular-nums text-[#FDE68A] font-medium">
              {mirrorPlanet.metrics.tempAnomalyLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[#94A3B8]">互联</span>
            <span className="font-mono tabular-nums text-[#7DD3FC]">
              {earth0Planet.metrics.connectivityPct}%
            </span>
            <span className="text-[#64748B]">→</span>
            <span className="font-mono tabular-nums text-[#FAF6EC] font-medium">
              {mirrorPlanet.metrics.connectivityPct}%
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 whitespace-nowrap">
            <span className="text-[#94A3B8]">文明等级</span>
            <span className="font-mono tabular-nums text-[#7DD3FC]">
              K-{earth0Planet.metrics.kardashevIndex.toFixed(2)}
            </span>
            <span className="text-[#64748B]">→</span>
            <span className="font-mono tabular-nums text-[#5EEAD4] font-medium">
              K-{mirrorPlanet.metrics.kardashevIndex.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
