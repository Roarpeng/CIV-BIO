import { useMemo, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pause,
  Play,
  RefreshCw,
  Shuffle,
  SlidersHorizontal,
} from 'lucide-react';
import { EPOCH_META, GENE_HISTORY_META } from '../engine/geneCatalog';
import type {
  EpochNumber,
  GeneControlState,
  GeneNode,
  SimulationRun,
} from '../engine/types';
import type { CameraPresetId } from '../scene/VoxelDioramaCanvas';

export type EvolutionSpeed = 0.5 | 1 | 2;

interface GodControlDockProps {
  allGenes: GeneNode[];
  overrides: Record<string, GeneControlState>;
  simulationRun: SimulationRun;
  selectedEpoch: EpochNumber;
  isPlayingTimeline: boolean;
  playbackSpeed: EvolutionSpeed;
  epochProgress: number; // 0..1 progress inside current playing epoch
  stochasticEnabled: boolean;
  worldlineSeed: number;
  splitRatio: number;
  cameraPreset: CameraPresetId;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onSelectEpoch: (ep: EpochNumber) => void;
  onStepEpoch: (delta: -1 | 1) => void;
  onTogglePlayTimeline: () => void;
  onChangePlaybackSpeed: (speed: EvolutionSpeed) => void;
  onChangeSplitRatio: (ratio: number) => void;
  onPluckOrDropGene: (gene: GeneNode) => void;
  onToggleStochastic: () => void;
  onRerollWorldline: () => void;
  onSelectCameraPreset: (preset: CameraPresetId) => void;
}

const CAMERA_LABELS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'isometric', label: '等距上帝' },
  { id: 'detail', label: '微距细节' },
  { id: 'topdown', label: '顶视格子' },
  { id: 'strata', label: '矿脉剖面' },
];

const SPEED_OPTIONS: Array<{ value: EvolutionSpeed; label: string; title: string }> = [
  { value: 0.5, label: '0.5×慢赏', title: '13 秒 / 纪元，从容观察建筑与突变生长' },
  { value: 1, label: '1×标准', title: '6.5 秒 / 纪元，标准文明演进节奏' },
  { value: 2, label: '2×快进', title: '3.2 秒 / 纪元，快速浏览五纪元变迁' },
];

const ERA_TABS: Array<{ key: 'all' | EpochNumber; label: string; span: string }> = [
  { key: 'all', label: '全史跨度', span: '10000 BCE – 未来' },
  { key: 1, label: 'E1 陶器·古典', span: '10000 BCE – 500 CE' },
  { key: 2, label: 'E2 航海·机械', span: '500 – 1780' },
  { key: 3, label: 'E3 电气·医药', span: '1780 – 1945' },
  { key: 4, label: 'E4 硅片·互联', span: '1945 – 2015' },
  { key: 5, label: 'E5 量子·奇点', span: '2015 – 未来' },
];

export function GodControlDock({
  allGenes,
  overrides,
  simulationRun,
  selectedEpoch,
  isPlayingTimeline,
  playbackSpeed,
  epochProgress,
  stochasticEnabled,
  worldlineSeed,
  splitRatio,
  cameraPreset,
  collapsed,
  onToggleCollapsed,
  onSelectEpoch,
  onStepEpoch,
  onTogglePlayTimeline,
  onChangePlaybackSpeed,
  onChangeSplitRatio,
  onPluckOrDropGene,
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
      eraFilter === 'all'
        ? allGenes
        : allGenes.filter((g) => g.origin_epoch === eraFilter);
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

  return (
    <section
      aria-label="造物控制台与全史发明矩阵"
      data-testid="god-control-dock"
      className="fixed bottom-0 inset-x-0 z-20 pointer-events-none flex flex-col items-center"
    >
      {/* Top Sleek Collapse Tab + Era Span Status */}
      <div className="w-full max-w-[1440px] px-4 flex items-end justify-between pointer-events-none">
        <div className="pointer-events-auto bg-[#F4F1E8]/95 border border-b-0 border-[#1C1B18]/18 px-3 py-1 text-[11px] text-[#4C483F] flex items-center gap-3 relative overflow-hidden">
          <span className="font-mono font-semibold text-[#1C1B18]">
            {EPOCH_META[selectedEpoch].short}
          </span>
          <span className="text-[#1C1B18]/25">|</span>
          <span>{EPOCH_META[selectedEpoch].eraSpan}</span>
          {isPlayingTimeline && (
            <span
              className="absolute bottom-0 left-0 h-[2px] bg-[#A87228]"
              style={{ width: `${Math.round(epochProgress * 100)}%` }}
            />
          )}
        </div>

        <button
          type="button"
          data-testid="toggle-dock-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleCollapsed();
          }}
          className="pointer-events-auto bg-[#F4F1E8]/95 hover:bg-[#FAF8F2] border border-b-0 border-[#1C1B18]/18 px-3.5 py-1 text-[11px] font-medium text-[#1C1B18] flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {collapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#A87228]" />
              <span>展开历史发明与光幕控制</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#A87228]" />
              <span>收起控制台</span>
            </>
          )}
        </button>
      </div>

      {/* Main Museum Console Surface */}
      {!collapsed && (
        <div className="w-full pointer-events-auto bg-[#F4F1E8]/96 border-t border-[#1C1B18]/18 shadow-[0_-10px_28px_rgba(28,27,24,0.09)]">
          <div className="max-w-[1440px] mx-auto px-4 py-2.5 flex flex-col gap-2">
            {/* ROW 1: Era Clock + Speed + Step Controls + Mirror Split Curtain Slider + Chaos + Camera */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-2 border-b border-[#1C1B18]/12">
              {/* Era Selector + Play/Pause + Step + Speed */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="play-timeline-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onTogglePlayTimeline();
                  }}
                  className="h-7 px-2.5 border border-[#1C1B18]/22 bg-[#1C1B18] hover:bg-[#312E28] text-[#FAF8F2] text-xs flex items-center gap-1 transition-colors cursor-pointer"
                  title="播放或暂停五纪元逐层演进 [Space]"
                >
                  {isPlayingTimeline ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isPlayingTimeline ? '暂停' : '演进'}</span>
                </button>

                <div className="flex items-center border border-[#1C1B18]/16 bg-[#ECE7DA]">
                  <button
                    type="button"
                    data-testid="step-prev-epoch-btn"
                    disabled={selectedEpoch <= 1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onStepEpoch(-1);
                    }}
                    className="h-7 px-1.5 text-[#4C483F] hover:text-[#1C1B18] hover:bg-[#E4DEC9] disabled:opacity-35 transition-colors cursor-pointer"
                    title="上一纪元"
                    aria-label="上一纪元"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  {([1, 2, 3, 4, 5] as EpochNumber[]).map((ep) => {
                    const active = selectedEpoch === ep;
                    return (
                      <button
                        key={ep}
                        type="button"
                        data-testid={`epoch-btn-${ep}`}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onSelectEpoch(ep);
                        }}
                        className={`relative h-7 px-2 text-xs font-mono transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#A87228] text-[#FAF8F2] font-semibold'
                            : 'text-[#4C483F] hover:text-[#1C1B18] hover:bg-[#E4DEC9]'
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
                    className="h-7 px-1.5 text-[#4C483F] hover:text-[#1C1B18] hover:bg-[#E4DEC9] disabled:opacity-35 transition-colors cursor-pointer"
                    title="下一纪元"
                    aria-label="下一纪元"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Deliberate Speed Selector */}
                <div className="hidden md:flex items-center border border-[#1C1B18]/14 bg-[#F7F4EC]">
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
                        className={`h-7 px-1.5 text-[10px] font-mono transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#1C1B18] text-[#FAF8F2] font-semibold'
                            : 'text-[#6A655B] hover:text-[#1C1B18]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Real-Time Mirror Split Curtain Slider */}
              <div className="flex items-center gap-2 flex-1 min-w-[230px] max-w-[390px]">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#A87228] shrink-0" />
                <span className="text-[11px] font-medium text-[#1C1B18] whitespace-nowrap">
                  光幕
                </span>

                <button
                  type="button"
                  data-testid="split-preset-mirror"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onChangeSplitRatio(0);
                  }}
                  className={`text-[11px] whitespace-nowrap cursor-pointer transition-colors ${
                    splitPct <= 1
                      ? 'text-[#A87228] font-semibold underline underline-offset-4'
                      : 'text-[#6A655B] hover:text-[#1C1B18]'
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
                  className="museum-slider flex-1 min-w-[85px]"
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
                      ? 'text-[#A87228] font-semibold underline underline-offset-4'
                      : 'text-[#6A655B] hover:text-[#1C1B18]'
                  }`}
                >
                  50%对照
                </button>

                <button
                  type="button"
                  data-testid="split-preset-earth0"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onChangeSplitRatio(1);
                  }}
                  className={`text-[11px] whitespace-nowrap cursor-pointer transition-colors ${
                    splitPct >= 99
                      ? 'text-[#1F6B5F] font-semibold underline underline-offset-4'
                      : 'text-[#6A655B] hover:text-[#1C1B18]'
                  }`}
                >
                  0号地球
                </button>
              </div>

              {/* Chaos System & Camera Angles */}
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5 border-r border-[#1C1B18]/14 pr-2.5">
                  <button
                    type="button"
                    data-testid="toggle-chaos-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onToggleStochastic();
                    }}
                    className={`h-7 px-2 text-[11px] border flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                      stochasticEnabled
                        ? 'border-[#A87228]/55 bg-[#A87228]/12 text-[#7B5116] font-medium'
                        : 'border-[#1C1B18]/16 bg-transparent text-[#6A655B] hover:text-[#1C1B18]'
                    }`}
                    title="开启或关闭混沌历史突变系统"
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
                    className="h-7 px-2 text-[11px] font-mono border border-[#1C1B18]/16 text-[#4C483F] hover:text-[#1C1B18] hover:border-[#1C1B18]/35 flex items-center gap-1 transition-colors cursor-pointer"
                    title="重掷世界线种子，观察全新混沌突变结构体"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>#{worldlineSeed}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5 text-[#6A655B] mr-0.5 hidden xl:block" />
                  {CAMERA_LABELS.map((cam) => {
                    const active = cameraPreset === cam.id;
                    return (
                      <button
                        key={cam.id}
                        type="button"
                        data-testid={`cam-btn-${cam.id}`}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onSelectCameraPreset(cam.id);
                        }}
                        className={`h-7 px-2 text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#1C1B18] text-[#FAF8F2] font-medium'
                            : 'text-[#4C483F] hover:text-[#1C1B18] hover:bg-[#E7E2D4]'
                        }`}
                      >
                        {cam.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* ROW 2: Era Filter Tabs + Live Historical Voxel Effect Inspector */}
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
                          ? 'border-[#A87228] text-[#1C1B18] font-semibold'
                          : 'border-transparent text-[#6A655B] hover:text-[#1C1B18]'
                      }`}
                    >
                      {tab.label}
                      <span className="ml-1 font-mono text-[10px] opacity-70">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] text-[#4C483F] truncate max-w-[680px]">
                {hoveredGene ? (
                  <span>
                    <strong className="text-[#1C1B18] font-semibold">
                      {hoveredGene.name}
                    </strong>
                    <span className="mx-1.5 font-mono text-[#A87228]">
                      {hoveredMeta?.year ?? hoveredGene.historicalYear ?? `E${hoveredGene.origin_epoch}`}
                    </span>
                    <span>
                      — {hoveredMeta?.voxelHint ?? hoveredGene.voxelEffectHint ?? hoveredGene.description}
                    </span>
                  </span>
                ) : (
                  <span className="text-[#6A655B]">
                    点击任意历史发明即可敲除或注入，3D 孤岛地质剖面、建筑风格与社会结构将逐层重写（共 {allGenes.length} 项）
                  </span>
                )}
              </div>
            </div>

            {/* ROW 3: Full-History 34-Invention Ledger Strip (Pottery -> Quantum Computer) */}
            <div
              data-testid="invention-matrix"
              className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-11 xl:grid-cols-12 gap-1.5 max-h-[146px] overflow-y-auto pr-0.5"
            >
              {sortedGenes.map((gene) => {
                const ov = overrides[gene.id]?.mode ?? 'default';
                const isKnockedOut = ov === 'knocked_out';
                const isInjected = ov === 'injected';
                const isActive = !isKnockedOut && (activeSet.has(gene.id) || isInjected);
                const isFuture = gene.origin_epoch > selectedEpoch && !isInjected;
                const hist = GENE_HISTORY_META[gene.id];
                const yearShort = hist?.year ?? gene.historicalYear ?? `E${gene.origin_epoch}`;

                let tileStyle =
                  'bg-[#FAF8F2] border-[#1C1B18]/15 text-[#1C1B18] hover:border-[#A87228]';
                let accentBar = 'bg-[#A87228]';
                let statusTag = '';

                if (isKnockedOut) {
                  tileStyle =
                    'bg-[#F2E3DF] border-[#9E3426]/45 text-[#8A291D] hover:bg-[#ECD6D0]';
                  accentBar = 'bg-[#9E3426]';
                  statusTag = '已敲除';
                } else if (isInjected) {
                  tileStyle =
                    'bg-[#E1F0EC] border-[#1F6B5F]/50 text-[#144D44] hover:bg-[#D4EAE4]';
                  accentBar = 'bg-[#1F6B5F]';
                  statusTag = '奇点注入';
                } else if (isActive) {
                  tileStyle =
                    'bg-[#FAF8F2] border-[#A87228]/35 text-[#1C1B18] hover:border-[#A87228]';
                  accentBar = 'bg-[#A87228]';
                } else if (isFuture) {
                  tileStyle =
                    'bg-[#ECE8DD]/75 border-[#1C1B18]/10 text-[#6F6A60] hover:border-[#1C1B18]/30';
                  accentBar = 'bg-[#B9B2A3]';
                } else {
                  tileStyle =
                    'bg-[#ECE8DD] border-[#1C1B18]/14 text-[#6A655B] hover:border-[#1C1B18]/35';
                  accentBar = 'bg-[#948D7E]';
                }

                return (
                  <button
                    key={gene.id}
                    type="button"
                    data-testid={`gene-tile-${gene.id}`}
                    onMouseEnter={() => setHoveredGeneId(gene.id)}
                    onMouseLeave={() => setHoveredGeneId((curr) => (curr === gene.id ? null : curr))}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onPluckOrDropGene(gene);
                    }}
                    className={`relative pl-2 pr-1.5 py-1 border text-left transition-colors cursor-pointer flex flex-col justify-between min-h-[42px] ${tileStyle}`}
                    title={`${gene.name}（${yearShort}）— ${hist?.voxelHint ?? gene.description}`}
                  >
                    <span className={`absolute left-0 top-0 bottom-0 w-[3px] ${accentBar}`} />
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[11px] font-medium truncate leading-tight ${
                          isKnockedOut ? 'line-through decoration-[#9E3426]/80' : ''
                        }`}
                      >
                        {gene.shortName}
                      </span>
                      <span className="text-[9px] font-mono opacity-65 shrink-0">
                        E{gene.origin_epoch}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1 mt-0.5">
                      <span className="text-[9px] font-mono opacity-75 truncate">
                        {statusTag || yearShort}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
