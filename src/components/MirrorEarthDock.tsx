import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cloud,
  Dna,
  GitBranch,
  MapPin,
  Pause,
  Play,
  RefreshCw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from 'lucide-react';
import { EPOCH_META, GENE_HISTORY_META } from '../engine/geneCatalog';
import type {
  EpochNumber,
  GeneControlState,
  GeneNode,
  SimulationRun,
} from '../engine/types';
import type { GlobeLayerVisibility } from '../globe/MirrorEarthGlobeCanvas';
import { MYSTERY_EXPERIMENTS } from '../scene/narrativeTheatreModel';

export type EvolutionSpeed = 0.5 | 1 | 2;
export type AppStageMode = 'globe' | 'twin' | 'diorama';

interface MirrorEarthDockProps {
  stageMode: AppStageMode;
  allGenes: GeneNode[];
  overrides: Record<string, GeneControlState>;
  simulationRun: SimulationRun;
  selectedEpoch: EpochNumber;
  activePresetId: string;
  isPlayingTimeline: boolean;
  playbackSpeed: EvolutionSpeed;
  epochProgress: number;
  stochasticEnabled: boolean;
  worldlineSeed: number;
  splitRatio: number;
  layers: GlobeLayerVisibility;
  dockCollapsed: boolean;
  geneDrawerOpen: boolean;
  timeLockEnabled: boolean;
  maxReachedEpoch: EpochNumber;
  controlsLockedByCyano?: boolean;
  onToggleDockCollapsed: () => void;
  onToggleGeneDrawer: () => void;
  onSelectEpoch: (ep: EpochNumber) => void;
  onStepEpoch: (delta: -1 | 1) => void;
  onTogglePlayTimeline: () => void;
  onChangePlaybackSpeed: (speed: EvolutionSpeed) => void;
  onChangeSplitRatio: (ratio: number) => void;
  onToggleLayer: (key: keyof GlobeLayerVisibility) => void;
  onPluckOrDropGene: (gene: GeneNode) => void;
  onLoadPreset: (presetId: string) => void;
  onToggleStochastic: () => void;
  onRerollWorldline: () => void;
}

const SPEED_OPTIONS: Array<{ value: EvolutionSpeed; label: string }> = [
  { value: 0.5, label: '0.5×' },
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
];

const ERA_TABS: Array<{ key: 'all' | EpochNumber; label: string }> = [
  { key: 'all', label: '全史基因' },
  { key: 1, label: 'E1 古典' },
  { key: 2, label: 'E2 航海' },
  { key: 3, label: 'E3 工业' },
  { key: 4, label: 'E4 硅基' },
  { key: 5, label: 'E5 量子' },
];

export function MirrorEarthDock({
  stageMode,
  allGenes,
  overrides,
  simulationRun,
  selectedEpoch,
  activePresetId,
  isPlayingTimeline,
  playbackSpeed,
  epochProgress,
  stochasticEnabled,
  worldlineSeed,
  splitRatio,
  layers,
  dockCollapsed,
  geneDrawerOpen,
  timeLockEnabled,
  maxReachedEpoch,
  controlsLockedByCyano = false,
  onToggleDockCollapsed,
  onToggleGeneDrawer,
  onSelectEpoch,
  onStepEpoch,
  onTogglePlayTimeline,
  onChangePlaybackSpeed,
  onChangeSplitRatio,
  onToggleLayer,
  onPluckOrDropGene,
  onLoadPreset,
  onToggleStochastic,
  onRerollWorldline,
}: MirrorEarthDockProps) {
  const [eraFilter, setEraFilter] = useState<'all' | EpochNumber>('all');
  const [hoveredGeneId, setHoveredGeneId] = useState<string | null>(null);

  const currentSnap =
    simulationRun.epochs.find((e) => e.epoch === selectedEpoch) ?? simulationRun.finalEpoch;
  const activeSet = useMemo(() => new Set(currentSnap.activeGeneIds), [currentSnap.activeGeneIds]);

  const sortedGenes = useMemo(() => {
    const list =
      eraFilter === 'all' ? allGenes : allGenes.filter((g) => g.origin_epoch === eraFilter);
    return [...list].sort((a, b) => {
      if (a.origin_epoch !== b.origin_epoch) return a.origin_epoch - b.origin_epoch;
      if (a.category !== b.category) return a.category === 'base' ? -1 : 1;
      return 0;
    });
  }, [allGenes, eraFilter]);

  const hoveredGene = useMemo(
    () => (hoveredGeneId ? allGenes.find((g) => g.id === hoveredGeneId) ?? null : null),
    [allGenes, hoveredGeneId],
  );
  const hoveredMeta = hoveredGene ? GENE_HISTORY_META[hoveredGene.id] : null;

  const editedCount = useMemo(
    () =>
      Object.entries(overrides).filter(
        ([id, ov]) =>
          (id !== 'superconductor' && id !== 'abs_weapon' && ov.mode === 'knocked_out') ||
          ov.mode === 'injected',
      ).length,
    [overrides],
  );

  const splitPct = Math.round(splitRatio * 100);

  return (
    <section
      aria-label="镜像地球演化控制台"
      data-testid="mirror-earth-dock"
      className="fixed bottom-0 inset-x-0 z-20 pointer-events-none flex flex-col items-center px-3 pb-3 sm:pb-4"
    >
      {/* COLLAPSE / EXPAND CINEMA MODE TAB */}
      <div className="pointer-events-auto mb-1">
        <button
          type="button"
          data-testid="toggle-dock-collapse-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleDockCollapsed();
          }}
          className="px-3 py-1 bg-[#0A0F1A]/92 hover:bg-[#131C2E] border border-[#D9B166]/28 text-[11px] text-[#B8C4D8] hover:text-[#FAF6EC] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          title="展开或收起底部控制台 [H]"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#D9B166]" />
              <span>展开控制台</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#D9B166]" />
              <span>隐藏控制</span>
            </>
          )}
        </button>
      </div>

      {!dockCollapsed && (
        <div className="w-full max-w-[1080px] pointer-events-auto flex flex-col">
          {/* SLIDE-UP 34-GENE COUNTERFACTUAL MATRIX DRAWER */}
          {geneDrawerOpen && (
            <div
              data-testid="gene-matrix-drawer"
              className="mb-2 bg-[#0A101D]/96 border border-[#D9B166]/35 shadow-[0_-16px_42px_rgba(3,6,14,0.72)] p-3.5 flex flex-col gap-3"
            >
              {/* Counterfactual Presets Row */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2.5 border-b border-[#F4EFE3]/10">
                <span className="shrink-0 text-[11px] text-[#D9B166] font-medium flex items-center gap-1.5 whitespace-nowrap">
                  <Sparkles className="w-3.5 h-3.5" />
                  经典反事实实验
                </span>
                {MYSTERY_EXPERIMENTS.map((exp) => {
                  const isActive = activePresetId === exp.presetId;
                  return (
                    <button
                      key={exp.presetId}
                      type="button"
                      data-testid={`preset-btn-${exp.presetId}`}
                      title={exp.hookQuestion}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onLoadPreset(exp.presetId);
                      }}
                      className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-semibold'
                          : 'bg-[#11192A] border-[#F4EFE3]/14 text-[#CBD5E1] hover:border-[#D9B166]/65 hover:text-[#FAF6EC]'
                      }`}
                    >
                      {exp.shortTitle}
                    </button>
                  );
                })}
              </div>

              {/* Era Filter Tabs & Live Gene Hint */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 overflow-x-auto">
                  {ERA_TABS.map((tab) => {
                    const active = eraFilter === tab.key;
                    const count =
                      tab.key === 'all'
                        ? allGenes.length
                        : allGenes.filter((g) => g.origin_epoch === tab.key).length;
                    return (
                      <button
                        key={String(tab.key)}
                        type="button"
                        data-testid={`era-filter-${tab.key}`}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setEraFilter(tab.key);
                        }}
                        className={`pb-0.5 text-xs transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
                          active
                            ? 'border-[#D9B166] text-[#FDE68A] font-semibold'
                            : 'border-transparent text-[#94A3B8] hover:text-[#FAF6EC]'
                        }`}
                      >
                        {tab.label}
                        <span className="ml-1 font-mono tabular-nums text-[10px] opacity-70">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="text-xs text-[#A8B4C8] truncate max-w-[560px]">
                  {hoveredGene ? (
                    <span>
                      <strong className="text-[#FAF6EC] font-medium">{hoveredGene.name}</strong>
                      <span className="mx-1.5 font-mono text-[#D9B166]">
                        {hoveredMeta?.year ?? hoveredGene.historicalYear ?? `E${hoveredGene.origin_epoch}`}
                      </span>
                      <span>— {hoveredMeta?.voxelHint ?? hoveredGene.description}</span>
                    </span>
                  ) : (
                    <span>点击任意文明基因即可敲除或注入奇点，实时改写整颗镜像地球的演化轨迹</span>
                  )}
                </div>
              </div>

              {/* Invention Matrix Grid */}
              <div
                data-testid="invention-matrix"
                className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-1.5 max-h-[164px] overflow-y-auto pr-0.5"
              >
                {sortedGenes.map((gene) => {
                  const ov = overrides[gene.id]?.mode ?? 'default';
                  const isKnockedOut = ov === 'knocked_out';
                  const isInjected = ov === 'injected';
                  const isActive = !isKnockedOut && (activeSet.has(gene.id) || isInjected);
                  const hist = GENE_HISTORY_META[gene.id];
                  const yearShort = hist?.year ?? gene.historicalYear ?? `E${gene.origin_epoch}`;

                  let tileStyle =
                    'bg-[#11192A] border-[#F4EFE3]/12 text-[#CBD5E1] hover:border-[#D9B166]/65';
                  let statusLabel = yearShort;

                  if (isKnockedOut) {
                    tileStyle =
                      'bg-[#321518] border-[#E06246]/75 text-[#FCA5A5] hover:bg-[#411B1F]';
                    statusLabel = '已敲除';
                  } else if (isInjected) {
                    tileStyle =
                      'bg-[#0E2B2A] border-[#2DD4BF]/70 text-[#99F6E4] hover:bg-[#133836]';
                    statusLabel = '奇点注入';
                  } else if (isActive) {
                    tileStyle =
                      'bg-[#152136] border-[#D9B166]/40 text-[#FAF6EC] hover:border-[#D9B166]';
                  }

                  return (
                    <button
                      key={gene.id}
                      type="button"
                      data-testid={`gene-tile-${gene.id}`}
                      onMouseEnter={() => setHoveredGeneId(gene.id)}
                      onMouseLeave={() => setHoveredGeneId((c) => (c === gene.id ? null : c))}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onPluckOrDropGene(gene);
                      }}
                      className={`px-2 py-1.5 border text-left transition-colors cursor-pointer flex flex-col justify-between min-h-[44px] ${tileStyle}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[11px] font-medium truncate ${
                            isKnockedOut ? 'line-through' : ''
                          }`}
                        >
                          {gene.shortName}
                        </span>
                        <span className="text-[9px] font-mono tabular-nums opacity-65 shrink-0">
                          E{gene.origin_epoch}
                        </span>
                      </div>
                      <span className="text-[9px] font-mono opacity-75 truncate mt-0.5">
                        {statusLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* MAIN SINGLE-ROW CONTROL DOCK */}
          <div className="bg-[#0A0F1A]/94 border border-[#D9B166]/30 shadow-[0_14px_40px_rgba(2,5,12,0.72)] relative overflow-hidden">
            {isPlayingTimeline && (
              <div
                className="absolute top-0 left-0 h-[2px] bg-[#D9B166]"
                style={{ width: `${Math.round(epochProgress * 100)}%` }}
              />
            )}

            <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2.5">
              {/* LEFT: Evolution Playback + E1..E5 Timeline + Speed */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="play-timeline-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onTogglePlayTimeline();
                  }}
                  className="h-9 px-3.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title="播放或暂停五纪元行星文明演进 [Space]"
                >
                  {isPlayingTimeline ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  <span>{isPlayingTimeline ? '暂停' : '演进'}</span>
                </button>

                <div className="flex items-center border border-[#F4EFE3]/14 bg-[#101829]">
                  <button
                    type="button"
                    data-testid="step-prev-epoch-btn"
                    disabled={selectedEpoch <= 1 || (timeLockEnabled && selectedEpoch <= maxReachedEpoch)}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onStepEpoch(-1);
                    }}
                    aria-label="上一纪元"
                    className="h-9 px-2 text-[#A8B4C8] hover:text-[#FAF6EC] disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  {([1, 2, 3, 4, 5] as EpochNumber[]).map((ep) => {
                    const active = selectedEpoch === ep;
                    const lockedPast = timeLockEnabled && ep < maxReachedEpoch;
                    return (
                      <button
                        key={ep}
                        type="button"
                        data-testid={`epoch-btn-${ep}`}
                        disabled={lockedPast}
                        title={EPOCH_META[ep].eraSpan}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onSelectEpoch(ep);
                        }}
                        className={`h-9 px-2.5 text-xs font-mono tabular-nums transition-colors whitespace-nowrap ${
                          lockedPast
                            ? 'text-[#475569] cursor-not-allowed line-through'
                            : active
                              ? 'bg-[#D9B166]/22 text-[#FDE68A] font-semibold border-b-2 border-[#D9B166] cursor-pointer'
                              : 'text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer'
                        }`}
                      >
                        E{ep}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    data-testid="step-next-epoch-btn"
                    disabled={selectedEpoch >= 5}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onStepEpoch(1);
                    }}
                    aria-label="下一纪元"
                    className="h-9 px-2 text-[#A8B4C8] hover:text-[#FAF6EC] disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="hidden lg:flex items-center border border-[#F4EFE3]/12 bg-[#0E1524]">
                  {SPEED_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      data-testid={`speed-btn-${opt.value}`}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onChangePlaybackSpeed(opt.value);
                      }}
                      className={`h-9 px-2 text-[11px] font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                        playbackSpeed === opt.value
                          ? 'bg-[#D9B166]/20 text-[#FDE68A] font-semibold'
                          : 'text-[#8896AC] hover:text-[#FAF6EC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* CENTER: Planetary Visual Layer Toggles OR Surface Diorama Mirror Split Slider */}
              {stageMode === 'diorama' ? (
                <div className="flex items-center gap-2 flex-1 min-w-[180px] max-w-[300px]">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#D9B166] shrink-0" />
                  <button
                    type="button"
                    onClick={() => onChangeSplitRatio(0)}
                    className={`text-xs whitespace-nowrap cursor-pointer ${
                      splitPct <= 1 ? 'text-[#FDE68A] font-semibold' : 'text-[#94A3B8]'
                    }`}
                  >
                    镜像
                  </button>
                  <input
                    type="range"
                    aria-label="0号地球与镜像世界分屏滑块"
                    data-testid="mirror-split-slider"
                    min={0}
                    max={100}
                    value={splitPct}
                    onChange={(e) => onChangeSplitRatio(Number(e.target.value) / 100)}
                    className="museum-slider flex-1 min-w-[70px]"
                  />
                  <button
                    type="button"
                    onClick={() => onChangeSplitRatio(1)}
                    className={`text-xs whitespace-nowrap cursor-pointer ${
                      splitPct >= 99 ? 'text-[#5EEAD4] font-semibold' : 'text-[#94A3B8]'
                    }`}
                  >
                    0号地球
                  </button>
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-1 border border-[#F4EFE3]/12 bg-[#0E1524] p-0.5">
                  <button
                    type="button"
                    data-testid="layer-arcs-btn"
                    onClick={() => onToggleLayer('arcs')}
                    className={`h-8 px-2.5 text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      layers.arcs
                        ? 'bg-[#192640] text-[#7DD3FC] font-medium'
                        : 'text-[#8896AC] hover:text-[#FAF6EC]'
                    }`}
                    title="显示或隐藏全球贸易、航运与轨道弧线"
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>航线</span>
                  </button>
                  <button
                    type="button"
                    data-testid="layer-lights-btn"
                    onClick={() => onToggleLayer('cityLights')}
                    className={`h-8 px-2.5 text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      layers.cityLights
                        ? 'bg-[#192640] text-[#FDE68A] font-medium'
                        : 'text-[#8896AC] hover:text-[#FAF6EC]'
                    }`}
                    title="显示或隐藏全球城市夜灯与文明路网"
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>夜灯</span>
                  </button>
                  <button
                    type="button"
                    data-testid="layer-clouds-btn"
                    onClick={() => onToggleLayer('clouds')}
                    className={`h-8 px-2.5 text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      layers.clouds
                        ? 'bg-[#192640] text-[#E2E8F0] font-medium'
                        : 'text-[#8896AC] hover:text-[#FAF6EC]'
                    }`}
                    title="显示或隐藏大气云层"
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    <span>云层</span>
                  </button>
                  <button
                    type="button"
                    data-testid="layer-pins-btn"
                    onClick={() => onToggleLayer('regionPins')}
                    className={`h-8 px-2.5 text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      layers.regionPins
                        ? 'bg-[#192640] text-[#D9B166] font-medium'
                        : 'text-[#8896AC] hover:text-[#FAF6EC]'
                    }`}
                    title="显示或隐藏八大洲际文明坐标"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>大洲标</span>
                  </button>
                </div>
              )}

              {/* RIGHT: Chaos Toggle + Seed + Gene Matrix Drawer Toggle */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  data-testid="toggle-chaos-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleStochastic();
                  }}
                  className={`hidden sm:flex h-9 px-2.5 text-xs border items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    stochasticEnabled
                      ? 'border-[#D9B166]/45 bg-[#D9B166]/12 text-[#FDE68A]'
                      : 'border-[#F4EFE3]/14 text-[#8896AC] hover:text-[#FAF6EC]'
                  }`}
                  title="开启或关闭历史混沌扰动"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{stochasticEnabled ? '混沌开' : '混沌关'}</span>
                </button>

                <button
                  type="button"
                  data-testid="reroll-seed-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onRerollWorldline();
                  }}
                  className="hidden xl:flex h-9 px-2.5 text-xs font-mono tabular-nums border border-[#F4EFE3]/14 text-[#A8B4C8] hover:text-[#FAF6EC] hover:border-[#D9B166]/45 items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  title="切换平行世界线随机种子"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>#{worldlineSeed}</span>
                </button>

                <button
                  type="button"
                  data-testid="toggle-gene-drawer-btn"
                  disabled={controlsLockedByCyano}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleGeneDrawer();
                  }}
                  className={`h-9 px-3.5 border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    controlsLockedByCyano
                      ? 'bg-[#081A24] border-[#5EEAD4]/40 text-[#5EEAD4] cursor-not-allowed'
                      : geneDrawerOpen
                        ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-semibold cursor-pointer'
                        : 'bg-[#131E33] border-[#D9B166]/55 text-[#FDE68A] hover:bg-[#1B2B47] cursor-pointer'
                  }`}
                  title="打开或收起全史 34 项物质基因干涉盘 [G]"
                >
                  <Dna className="w-3.5 h-3.5" />
                  <span>{controlsLockedByCyano ? '蓝藻接管' : '基因干涉'}</span>
                  {!controlsLockedByCyano && editedCount > 0 && (
                    <span className="font-mono tabular-nums text-[11px] opacity-90">
                      ({editedCount})
                    </span>
                  )}
                  {geneDrawerOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronUp className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
