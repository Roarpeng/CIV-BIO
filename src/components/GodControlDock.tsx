import { useMemo, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Dna,
  Film,
  Lock,
  Pause,
  Play,
  RefreshCw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { EPOCH_META, GENE_HISTORY_META } from '../engine/geneCatalog';
import type {
  EpochNumber,
  GeneControlState,
  GeneNode,
  SimulationRun,
} from '../engine/types';
import { MYSTERY_EXPERIMENTS } from '../scene/narrativeTheatreModel';
import type { CameraPresetId } from '../scene/VoxelDioramaCanvas';

export type EvolutionSpeed = 0.5 | 1 | 2;

interface GodControlDockProps {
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
  cameraPreset: CameraPresetId;
  geneDrawerOpen: boolean;
  finaleTourActive: boolean;
  timeLockEnabled: boolean;
  maxReachedEpoch: EpochNumber;
  controlsLockedByCyano?: boolean;
  onToggleTimeLock: () => void;
  onToggleGeneDrawer: () => void;
  onToggleFinaleTour: () => void;
  onSelectEpoch: (ep: EpochNumber) => void;
  onStepEpoch: (delta: -1 | 1) => void;
  onTogglePlayTimeline: () => void;
  onChangePlaybackSpeed: (speed: EvolutionSpeed) => void;
  onChangeSplitRatio: (ratio: number) => void;
  onPluckOrDropGene: (gene: GeneNode) => void;
  onCycleGeneDistribution?: (gene: GeneNode) => void;
  onLoadPreset: (presetId: string) => void;
  onToggleStochastic: () => void;
  onRerollWorldline: () => void;
  onSelectCameraPreset: (preset: CameraPresetId) => void;
}

const CAMERA_LABELS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'isometric', label: '等距' },
  { id: 'detail', label: '微距' },
  { id: 'topdown', label: '顶视' },
  { id: 'strata', label: '剖面' },
];

const SPEED_OPTIONS: Array<{ value: EvolutionSpeed; label: string; title: string }> = [
  { value: 0.5, label: '0.5×', title: '13 秒 / 纪元，从容观察建筑与突变生长' },
  { value: 1, label: '1×', title: '6.5 秒 / 纪元，标准文明演进节奏' },
  { value: 2, label: '2×', title: '3.2 秒 / 纪元，快速浏览五纪元变迁' },
];

const ERA_TABS: Array<{ key: 'all' | EpochNumber; label: string }> = [
  { key: 'all', label: '全史跨度' },
  { key: 1, label: 'E1 陶器·古典' },
  { key: 2, label: 'E2 航海·机械' },
  { key: 3, label: 'E3 电气·医药' },
  { key: 4, label: 'E4 硅片·互联' },
  { key: 5, label: 'E5 量子·奇点' },
];

export function GodControlDock({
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
  cameraPreset,
  geneDrawerOpen,
  finaleTourActive,
  timeLockEnabled,
  maxReachedEpoch,
  controlsLockedByCyano = false,
  onToggleTimeLock,
  onToggleGeneDrawer,
  onToggleFinaleTour,
  onSelectEpoch,
  onStepEpoch,
  onTogglePlayTimeline,
  onChangePlaybackSpeed,
  onChangeSplitRatio,
  onPluckOrDropGene,
  onCycleGeneDistribution,
  onLoadPreset,
  onToggleStochastic,
  onRerollWorldline,
  onSelectCameraPreset,
}: GodControlDockProps) {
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
  const splitPct = Math.round(splitRatio * 100);
  const editedCount = useMemo(
    () =>
      Object.entries(overrides).filter(
        ([id, ov]) =>
          (id !== 'superconductor' && id !== 'abs_weapon' && ov.mode === 'knocked_out') ||
          ov.mode === 'injected',
      ).length,
    [overrides],
  );

  return (
    <section
      aria-label="造物控制台与全史发明矩阵"
      data-testid="god-control-dock"
      className="fixed bottom-0 inset-x-0 z-20 pointer-events-none flex flex-col items-center"
    >
      {/* SLIDE-UP 34-GENE MATRIX & MYSTERY PRESET DRAWER (Opened on demand via Gene Drawer btn or [G]) */}
      {geneDrawerOpen && (
        <div
          data-testid="gene-matrix-drawer"
          className="w-full pointer-events-auto bg-[#0B101B]/95 border-t border-[#D9B166]/35 shadow-[0_-18px_46px_rgba(3,6,12,0.68)]"
        >
          <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-col gap-2.5">
            {/* Mystery Counterfactual Presets Strip (Spoiler-free atmospheric names) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#D9B166]/16">
              <span className="shrink-0 text-[10px] font-mono tracking-[0.16em] text-[#D9B166] flex items-center gap-1 uppercase">
                <Sparkles className="w-3 h-3" />
                奇点谜题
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
                    className={`px-2.5 py-1 text-[11px] border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#D9B166] border-[#D9B166] text-[#0B0F18] font-semibold'
                        : 'bg-[#121928] border-[#D9B166]/22 text-[#CBD5E1] hover:border-[#D9B166]/65 hover:text-[#FAF6EC]'
                    }`}
                  >
                    {exp.shortTitle}
                  </button>
                );
              })}
            </div>

            {/* Era Filter Tabs + Live Historical Voxel Hint */}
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
                      className={`pb-0.5 text-[11px] transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
                        active
                          ? 'border-[#D9B166] text-[#FDE68A] font-semibold'
                          : 'border-transparent text-[#94A3B8] hover:text-[#FAF6EC]'
                      }`}
                    >
                      {tab.label}
                      <span className="ml-1 font-mono text-[10px] opacity-70">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] text-[#B8C0CF] truncate max-w-[660px]">
                {hoveredGene ? (
                  <span>
                    <strong className="text-[#FAF6EC] font-semibold">{hoveredGene.name}</strong>
                    <span className="mx-1.5 font-mono text-[#D9B166]">
                      {hoveredMeta?.year ?? hoveredGene.historicalYear ?? `E${hoveredGene.origin_epoch}`}
                    </span>
                    <span>
                      — {hoveredMeta?.voxelHint ?? hoveredGene.voxelEffectHint ?? hoveredGene.description}
                    </span>
                  </span>
                ) : (
                  <span className="text-[#94A3B8]">
                    点击任意历史发明即可敲除或注入奇点，3D 孤岛矿脉、建筑风格与因果故事将实时改写（共 {allGenes.length} 项）
                  </span>
                )}
              </div>
            </div>

            {/* Full-History 34-Invention Ledger Grid */}
            <div
              data-testid="invention-matrix"
              className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-11 xl:grid-cols-12 gap-1.5 max-h-[152px] overflow-y-auto pr-0.5"
            >
              {sortedGenes.map((gene) => {
                const ovObj = overrides[gene.id];
                const ov = ovObj?.mode ?? 'default';
                const dist = ovObj?.distribution;
                const isKnockedOut = ov === 'knocked_out';
                const isInjected = ov === 'injected';
                const isActive = !isKnockedOut && (activeSet.has(gene.id) || isInjected);
                const isFuture = gene.origin_epoch > selectedEpoch && !isInjected;
                const hist = GENE_HISTORY_META[gene.id];
                const yearShort = hist?.year ?? gene.historicalYear ?? `E${gene.origin_epoch}`;

                let tileStyle =
                  'bg-[#131B2B] border-[#D9B166]/24 text-[#EAE4D6] hover:border-[#D9B166]';
                let accentBar = 'bg-[#D9B166]';
                let statusTag = '';

                if (isKnockedOut) {
                  tileStyle =
                    'bg-[#35171A] border-[#D9533F]/75 text-[#FCA5A5] hover:bg-[#441C20]';
                  accentBar = 'bg-[#D9533F]';
                  statusTag = '已敲除';
                } else if (isInjected) {
                  tileStyle =
                    'bg-[#112E2C] border-[#2E9B87]/75 text-[#99F6E4] hover:bg-[#173D3A]';
                  accentBar = 'bg-[#2E9B87]';
                  statusTag = '奇点注入';
                } else if (isActive) {
                  tileStyle =
                    'bg-[#162033] border-[#D9B166]/42 text-[#FAF6EC] hover:border-[#D9B166]';
                  accentBar = 'bg-[#D9B166]';
                } else if (isFuture) {
                  tileStyle =
                    'bg-[#0E1420] border-[#F4EFE3]/10 text-[#8894A8] hover:border-[#D9B166]/40';
                  accentBar = 'bg-[#475569]';
                } else {
                  tileStyle =
                    'bg-[#101624] border-[#F4EFE3]/14 text-[#94A3B8] hover:border-[#D9B166]/45';
                  accentBar = 'bg-[#64748B]';
                }

                return (
                  <div
                    key={gene.id}
                    className={`group relative border transition-colors flex flex-col justify-between min-h-[42px] ${tileStyle}`}
                    onMouseEnter={() => setHoveredGeneId(gene.id)}
                    onMouseLeave={() => setHoveredGeneId((curr) => (curr === gene.id ? null : curr))}
                  >
                    <span className={`absolute left-0 top-0 bottom-0 w-[3px] ${accentBar}`} />
                    <button
                      type="button"
                      data-testid={`gene-tile-${gene.id}`}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onPluckOrDropGene(gene);
                      }}
                      className="w-full h-full pl-2 pr-1.5 py-1 text-left cursor-pointer flex flex-col justify-between"
                      title={`${gene.name}（${yearShort}）— ${hist?.voxelHint ?? gene.description}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[11px] font-medium truncate leading-tight ${
                            isKnockedOut ? 'line-through decoration-[#F87171]' : ''
                          }`}
                        >
                          {gene.shortName}
                        </span>
                        <span className="text-[9px] font-mono opacity-65 shrink-0">
                          E{gene.origin_epoch}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1 mt-0.5 pr-7">
                        <span className="text-[9px] font-mono opacity-80 truncate">
                          {statusTag || yearShort}
                        </span>
                      </div>
                    </button>

                    {!isKnockedOut && onCycleGeneDistribution && (
                      <button
                        type="button"
                        data-testid={`gene-dist-${gene.id}`}
                        title={
                          dist === 'monopoly'
                            ? '当前：单点寡头垄断（点击切换为均匀平权）'
                            : dist === 'uniform'
                              ? '当前：均匀平权开放（点击恢复默认）'
                              : '点击切换地理分布：默认 → 寡头垄断 → 均匀平权'
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          e.currentTarget.blur();
                          onCycleGeneDistribution(gene);
                        }}
                        className={`absolute right-1 bottom-0.5 px-1 py-[1px] text-[8.5px] font-mono border leading-none cursor-pointer transition-opacity ${
                          dist === 'monopoly'
                            ? 'opacity-100 bg-[#3B1217] border-[#D9533F] text-[#FCA5A5]'
                            : dist === 'uniform'
                              ? 'opacity-100 bg-[#0B2624] border-[#2E9B87] text-[#99F6E4]'
                              : 'opacity-0 group-hover:opacity-100 focus:opacity-100 bg-[#0B101B] border-[#D9B166]/35 text-[#CBD5E1] hover:border-[#D9B166]'
                        }`}
                      >
                        {dist === 'monopoly' ? '寡头' : dist === 'uniform' ? '平权' : '分布'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SLEEK SINGLE-ROW 52px CINEMA BOTTOM BAR */}
      <div className="w-full pointer-events-auto bg-[#0A0E17]/94 border-t border-[#D9B166]/32 relative">
        {/* Smooth golden epoch evolution progress hairline */}
        {isPlayingTimeline && (
          <div
            className="absolute top-0 left-0 h-[2px] bg-[#D9B166]"
            style={{ width: `${Math.round(epochProgress * 100)}%` }}
          />
        )}

        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 h-[52px] flex items-center justify-between gap-2 sm:gap-3">
          {/* LEFT: Play/Pause + E1..E5 Stepper + Speed + Era Span */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="play-timeline-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onTogglePlayTimeline();
              }}
              className="h-8 px-3 bg-[#D9B166] hover:bg-[#E7C47D] text-[#0B0F18] font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              title="播放或暂停五纪元逐层演进 [Space]"
            >
              {isPlayingTimeline ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlayingTimeline ? '暂停' : '演进'}</span>
            </button>

            <div className="flex items-center border border-[#D9B166]/25 bg-[#121928]">
              <button
                type="button"
                data-testid="step-prev-epoch-btn"
                disabled={selectedEpoch <= 1 || (timeLockEnabled && selectedEpoch <= maxReachedEpoch)}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onStepEpoch(-1);
                }}
                className="h-8 px-1.5 text-[#B8C0CF] hover:text-[#FAF6EC] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title={timeLockEnabled ? '单向时间锁已开启：无法回退' : '上一纪元'}
                aria-label="上一纪元"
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
                    title={lockedPast ? '单向热力学时间锁：已走过的纪元不可回退' : `跳转至 E${ep}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSelectEpoch(ep);
                    }}
                    className={`h-8 px-2 text-xs font-mono transition-colors ${
                      lockedPast
                        ? 'text-[#475569] cursor-not-allowed line-through'
                        : active
                          ? 'bg-[#D9B166]/25 text-[#FDE68A] font-semibold border-b-2 border-[#D9B166] cursor-pointer'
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
                className="h-8 px-1.5 text-[#B8C0CF] hover:text-[#FAF6EC] disabled:opacity-30 transition-colors cursor-pointer"
                title="下一纪元"
                aria-label="下一纪元"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="hidden xl:flex items-center border border-[#D9B166]/18 bg-[#101624]">
              {SPEED_OPTIONS.map((opt) => {
                const active = playbackSpeed === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    data-testid={`speed-btn-${opt.value}`}
                    title={opt.title}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onChangePlaybackSpeed(opt.value);
                    }}
                    className={`h-8 px-1.5 text-[10px] font-mono transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D9B166]/22 text-[#FDE68A] font-semibold'
                        : 'text-[#8894A8] hover:text-[#FAF6EC]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <span className="hidden 2xl:inline-block ml-1 text-[11px] font-mono text-[#94A3B8]">
              {EPOCH_META[selectedEpoch].eraSpan}
            </span>
          </div>

          {/* CENTER: Real-Time Mirror Split Curtain Slider */}
          <div className="hidden md:flex items-center gap-2 flex-1 min-w-[200px] max-w-[340px]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#D9B166] shrink-0 hidden sm:block" />
            <button
              type="button"
              data-testid="split-preset-mirror"
              onClick={(e) => {
                e.currentTarget.blur();
                onChangeSplitRatio(0);
              }}
              className={`text-[11px] whitespace-nowrap cursor-pointer transition-colors ${
                splitPct <= 1 ? 'text-[#FDE68A] font-semibold' : 'text-[#94A3B8] hover:text-[#FAF6EC]'
              }`}
            >
              镜像
            </button>

            <input
              type="range"
              aria-label="0号地球与镜像世界实时分屏滑块"
              data-testid="mirror-split-slider"
              min={0}
              max={100}
              step={1}
              value={splitPct}
              onChange={(e) => onChangeSplitRatio(Number(e.target.value) / 100)}
              className="museum-slider flex-1 min-w-[72px]"
            />

            <button
              type="button"
              data-testid="split-preset-half"
              onClick={(e) => {
                e.currentTarget.blur();
                onChangeSplitRatio(0.5);
              }}
              className={`text-[11px] font-mono whitespace-nowrap cursor-pointer transition-colors ${
                splitPct >= 45 && splitPct <= 55
                  ? 'text-[#FDE68A] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#FAF6EC]'
              }`}
            >
              50%
            </button>

            <button
              type="button"
              data-testid="split-preset-earth0"
              onClick={(e) => {
                e.currentTarget.blur();
                onChangeSplitRatio(1);
              }}
              className={`text-[11px] whitespace-nowrap cursor-pointer transition-colors ${
                splitPct >= 99 ? 'text-[#5EEAD4] font-semibold' : 'text-[#94A3B8] hover:text-[#FAF6EC]'
              }`}
            >
              0号地球
            </button>
          </div>

          {/* RIGHT: Time Lock + Chaos + Seed + Camera + Gene Matrix Drawer Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-1 border-r border-[#D9B166]/20 pr-2">
              <button
                type="button"
                data-testid="toggle-timelock-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleTimeLock();
                }}
                className={`h-8 px-2 text-[11px] border flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  timeLockEnabled
                    ? 'border-[#5EEAD4]/55 bg-[#0D2124] text-[#99F6E4]'
                    : 'border-[#F4EFE3]/15 text-[#94A3B8] hover:text-[#FAF6EC]'
                }`}
                title={
                  timeLockEnabled
                    ? '单向热力学时间锁（开启）：走过的纪元不可回退，真实承担后果'
                    : '时间锁已关闭：允许自由回溯与悔棋（终局镜面侧写会记录）'
                }
              >
                {timeLockEnabled ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                <span>{timeLockEnabled ? '时间锁' : '自由回溯'}</span>
              </button>

              <button
                type="button"
                data-testid="toggle-chaos-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleStochastic();
                }}
                className={`h-8 px-2 text-[11px] border flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  stochasticEnabled
                    ? 'border-[#D9B166]/60 bg-[#D9B166]/14 text-[#FDE68A]'
                    : 'border-[#F4EFE3]/15 text-[#94A3B8] hover:text-[#FAF6EC]'
                }`}
                title="开启或关闭混沌历史突变与纯随机白噪音"
              >
                <Shuffle className="w-3 h-3" />
                <span>{stochasticEnabled ? '混沌开' : '混沌关'}</span>
              </button>

              <button
                type="button"
                data-testid="reroll-seed-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRerollWorldline();
                }}
                className="h-8 px-2 text-[11px] font-mono border border-[#F4EFE3]/15 text-[#B8C0CF] hover:text-[#FAF6EC] hover:border-[#D9B166]/50 flex items-center gap-1 transition-colors cursor-pointer"
                title="重掷世界线种子，触发全新混沌突变结构体"
              >
                <RefreshCw className="w-3 h-3" />
                <span>#{worldlineSeed}</span>
              </button>
            </div>

            <div className="hidden lg:flex items-center gap-0.5">
              <Camera className="w-3.5 h-3.5 text-[#94A3B8] mr-1" />
              {CAMERA_LABELS.map((cam) => {
                const active = !finaleTourActive && cameraPreset === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    data-testid={`cam-btn-${cam.id}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSelectCameraPreset(cam.id);
                    }}
                    className={`h-8 px-2 text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#D9B166]/22 text-[#FDE68A] font-medium border border-[#D9B166]/45'
                        : 'text-[#94A3B8] hover:text-[#FAF6EC]'
                    }`}
                  >
                    {cam.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="finale-tour-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleFinaleTour();
              }}
              className={`hidden sm:flex h-8 px-2.5 border text-[11px] font-medium items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                finaleTourActive
                  ? 'bg-[#D9B166] border-[#D9B166] text-[#0B0F18] font-semibold'
                  : selectedEpoch === 5
                    ? 'bg-[#1A2133] border-[#D9B166]/55 text-[#FDE68A] hover:bg-[#232D45]'
                    : 'bg-[#121928] border-[#F4EFE3]/18 text-[#CBD5E1] hover:border-[#D9B166]/50 hover:text-[#FAF6EC]'
              }`}
              title="启动四幕电影运镜巡礼与 0 号地球镜面推拉"
            >
              <Film className="w-3.5 h-3.5" />
              <span>{finaleTourActive ? '巡礼中' : '电影巡礼'}</span>
            </button>

            <button
              type="button"
              data-testid="toggle-gene-drawer-btn"
              disabled={controlsLockedByCyano}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleGeneDrawer();
              }}
              className={`h-8 px-2 sm:px-3 border text-[11px] sm:text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition-colors whitespace-nowrap ${
                controlsLockedByCyano
                  ? 'bg-[#081A24] border-[#5EEAD4]/40 text-[#5EEAD4] cursor-not-allowed opacity-80'
                  : geneDrawerOpen
                    ? 'bg-[#D9B166] border-[#D9B166] text-[#0B0F18] font-semibold cursor-pointer'
                    : 'bg-[#141D2F] border-[#D9B166]/55 text-[#FDE68A] hover:bg-[#1C2840] cursor-pointer'
              }`}
              title={
                controlsLockedByCyano
                  ? '蓝藻非碳基系统已接管主权，造物主基因面板已礼貌锁定'
                  : '展开或收起全史发明基因盘与奇点谜题 [G]'
              }
            >
              {controlsLockedByCyano ? <Lock className="w-3.5 h-3.5" /> : <Dna className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {controlsLockedByCyano ? '蓝藻已接管' : `造物基因盘 (${allGenes.length})`}
              </span>
              <span className="sm:hidden">{controlsLockedByCyano ? '锁定' : '基因盘'}</span>
              {!controlsLockedByCyano && editedCount > 0 && (
                <span className="px-1 bg-[#D9533F] text-[#FAF6EC] font-mono text-[10px]">
                  {editedCount}
                </span>
              )}
              {!controlsLockedByCyano &&
                (geneDrawerOpen ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                ))}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
