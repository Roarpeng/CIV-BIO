import { useMemo, useState } from 'react';
import {
  Compass,
  Dna,
  FlaskConical,
  Hammer,
  Lock,
  Sparkles,
  Zap,
} from 'lucide-react';
import { DEBT_META, HORMONE_META } from '../../engine/geneCatalog';
import {
  PARADIGM_TRACK_LIST,
  PARADIGM_TRACKS,
  type ParadigmTrackId,
} from '../../engine/livingSeedEngine';
import type {
  DebtKey,
  EpochSnapshot,
  GeneControlState,
  GeneNode,
  HormoneKey,
} from '../../engine/types';
import type { MesoPowerProfile } from '../../scene/speculumMirrorModel';

interface GenomeParadigmLensProps {
  allGenes: GeneNode[];
  overrides: Record<string, GeneControlState>;
  snapshot: EpochSnapshot;
  activeParadigmId: ParadigmTrackId;
  mesoPower: MesoPowerProfile;
  lockedByCyano?: boolean;
  onSelectParadigm: (id: ParadigmTrackId) => void;
  onToggleGene: (gene: GeneNode) => void;
  onCycleGeneDistribution: (gene: GeneNode) => void;
  onOpenCustomForge: () => void;
  onOpenAlchemy: () => void;
}

const HORMONE_KEYS: HormoneKey[] = ['dop', 'oxy', 'cor', 'adr', 'ser', 'mel'];
const DEBT_KEYS: DebtKey[] = ['eco', 'ali', 'cog', 'vio'];

export function GenomeParadigmLens({
  allGenes,
  overrides,
  snapshot,
  activeParadigmId,
  mesoPower,
  lockedByCyano,
  onSelectParadigm,
  onToggleGene,
  onCycleGeneDistribution,
  onOpenCustomForge,
  onOpenAlchemy,
}: GenomeParadigmLensProps) {
  const [eraFilter, setEraFilter] = useState<'all' | 'mut' | number>('all');

  const filteredGenes = useMemo(() => {
    if (eraFilter === 'all') return allGenes;
    if (eraFilter === 'mut') return allGenes.filter((g) => g.category !== 'base');
    return allGenes.filter((g) => g.origin_epoch === eraFilter);
  }, [allGenes, eraFilter]);

  const activeTrack = PARADIGM_TRACKS[activeParadigmId];
  const editedCount = useMemo(
    () =>
      Object.values(overrides).filter(
        (ov) => ov.mode !== 'default' || ov.distribution !== undefined,
      ).length,
    [overrides],
  );

  return (
    <div
      data-testid="lens-view-genome"
      className="absolute inset-0 bg-[#080C16]/96 flex flex-col lg:grid lg:grid-cols-12 overflow-y-auto lg:overflow-hidden z-10 divide-y lg:divide-y-0 lg:divide-x divide-[#D9B166]/20"
    >
      {/* Column 1: 5 History Axes / 7 Parallel Paradigm Tracks */}
      <section className="lg:col-span-3 flex flex-col lg:overflow-hidden bg-[#0A0F1B]">
        <div className="px-3.5 py-2.5 bg-[#0F1626] border-b border-[#D9B166]/20 flex items-center gap-2 text-xs font-mono text-[#5EEAD4] shrink-0">
          <Compass className="w-3.5 h-3.5" />
          <span>5 大历史跃迁轴（打破单轨）</span>
        </div>
        <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
          {PARADIGM_TRACK_LIST.map((track) => {
            const active = track.id === activeParadigmId;
            return (
              <button
                key={track.id}
                type="button"
                data-testid={`genome-paradigm-${track.id}`}
                onClick={() => onSelectParadigm(track.id)}
                className={`w-full text-left p-2.5 border cursor-pointer transition-colors space-y-1 ${
                  active
                    ? 'bg-[#15223B] border-[#D9B166]'
                    : 'bg-[#080C15] border-[#F4EFE3]/10 hover:border-[#D9B166]/45'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span style={{ color: track.accentHex }}>{track.axisLabel}</span>
                  <span className="text-[#94A3B8]">{track.eraTag}</span>
                </div>
                <div className="text-xs font-semibold text-[#FAF6EC] flex items-center justify-between gap-1">
                  <span>{track.shortName}</span>
                  {active && (
                    <span className="text-[9.5px] font-mono px-1 bg-[#D9B166] text-[#090D16] font-bold">
                      当前
                    </span>
                  )}
                </div>
                <div className="text-[10px] font-mono text-[#FDE68A]">{track.physicsBadge}</div>
                <div className="text-[10px] text-[#E9D5FF] flex items-center gap-1 truncate">
                  <Zap className="w-2.5 h-2.5 text-[#C084FC] shrink-0" />
                  <span className="truncate">
                    {track.mutationProfile.mutantDTitle} ↩ {track.mutationProfile.backlashATitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Column 2: 40-Gene Matrix + AI Custom Forge + Recipes */}
      <section className="lg:col-span-6 flex flex-col lg:overflow-hidden bg-[#080C16]">
        <div className="px-3.5 py-2.5 bg-[#0F1626] border-b border-[#D9B166]/20 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs font-mono text-[#FAF6EC]">
            <Dna className="w-3.5 h-3.5 text-[#D9B166]" />
            <span>{allGenes.length} 基因星盘矩阵</span>
            <span className="text-[10px] text-[#FDE68A]">已改写 {editedCount}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCustomForge}
              className="px-2 py-1 bg-[#0E2624] hover:bg-[#173D3A] border border-[#5EEAD4]/45 text-[10.5px] text-[#99F6E4] flex items-center gap-1 cursor-pointer"
            >
              <Hammer className="w-3 h-3" />
              <span>AI造物</span>
            </button>
            <button
              type="button"
              onClick={onOpenAlchemy}
              className="px-2 py-1 bg-[#1B1811] hover:bg-[#2B2518] border border-[#D9B166]/45 text-[10.5px] text-[#FDE68A] flex items-center gap-1 cursor-pointer"
            >
              <FlaskConical className="w-3 h-3" />
              <span>16配方</span>
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="px-3 py-2 bg-[#0B101B] border-b border-[#F4EFE3]/10 flex flex-wrap items-center gap-1 shrink-0">
          {[
            { k: 'all' as const, label: '全部' },
            { k: 1, label: 'E1' },
            { k: 2, label: 'E2' },
            { k: 3, label: 'E3' },
            { k: 4, label: 'E4' },
            { k: 5, label: 'E5' },
            { k: 'mut' as const, label: '突变/自定义' },
          ].map((f) => (
            <button
              key={String(f.k)}
              type="button"
              onClick={() => setEraFilter(f.k)}
              className={`px-2 py-1 text-[10.5px] font-mono border cursor-pointer ${
                eraFilter === f.k
                  ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-bold'
                  : 'bg-[#080C15] border-[#F4EFE3]/10 text-[#94A3B8] hover:text-[#FAF6EC]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Matrix Grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {lockedByCyano && (
            <div className="mb-3 p-2.5 bg-[#2A1014] border border-[#EF4444]/60 text-xs text-[#FECACA] flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>自主算力已接管方向盘，基因编辑暂被锁定。</span>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2">
            {filteredGenes.map((gene) => {
              const ov = overrides[gene.id] ?? { mode: 'default' };
              const isKo = ov.mode === 'knocked_out';
              const isInj = ov.mode === 'injected';
              const dist = ov.distribution;
              return (
                <div
                  key={gene.id}
                  data-testid={`genome-tile-${gene.id}`}
                  className={`p-2 border flex flex-col justify-between gap-1.5 transition-colors ${
                    isKo
                      ? 'bg-[#281115] border-[#EF4444]/65'
                      : isInj
                        ? 'bg-[#0B2422] border-[#5EEAD4]/65'
                        : 'bg-[#0E1525] border-[#F4EFE3]/12 hover:border-[#D9B166]/45'
                  }`}
                >
                  <button
                    type="button"
                    disabled={lockedByCyano}
                    onClick={() => onToggleGene(gene)}
                    className="text-left cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between text-[9.5px] font-mono">
                      <span className="text-[#94A3B8]">E{gene.origin_epoch}</span>
                      <span
                        className={
                          isKo
                            ? 'text-[#FCA5A5] font-bold'
                            : isInj
                              ? 'text-[#5EEAD4] font-bold'
                              : 'text-[#64748B]'
                        }
                      >
                        {isKo ? '已敲除' : isInj ? '已空投' : gene.category === 'base' ? '基础' : '异变'}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-[#FAF6EC] truncate">
                      {gene.shortName}
                    </div>
                    <div className="text-[10px] text-[#94A3B8] line-clamp-1">{gene.name}</div>
                  </button>

                  {!isKo && (
                    <button
                      type="button"
                      disabled={lockedByCyano}
                      onClick={() => onCycleGeneDistribution(gene)}
                      className={`w-full py-0.5 text-[9.5px] font-mono border cursor-pointer disabled:opacity-40 ${
                        dist === 'monopoly'
                          ? 'bg-[#331316] border-[#FB7185]/60 text-[#FDA4AF]'
                          : dist === 'uniform'
                            ? 'bg-[#0E2927] border-[#5EEAD4]/55 text-[#99F6E4]'
                            : 'bg-[#090D16] border-[#F4EFE3]/10 text-[#94A3B8] hover:text-[#FAF6EC]'
                      }`}
                    >
                      {dist === 'monopoly' ? '寡头垄断' : dist === 'uniform' ? '平权开放' : '自然分布'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Column 3: Real-Time Compensation Telemetry */}
      <section className="lg:col-span-3 flex flex-col lg:overflow-hidden bg-[#0A0F1B]">
        <div className="px-3.5 py-2.5 bg-[#0F1626] border-b border-[#D9B166]/20 flex items-center gap-2 text-xs font-mono text-[#FDE68A] shrink-0">
          <Sparkles className="w-3.5 h-3.5" />
          <span>实时物理代偿仪</span>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
          {/* Phenotype diagnosis */}
          <div className="p-3 bg-[#101829] border border-[#D9B166]/35 space-y-1">
            <div className="text-[10px] font-mono text-[#D9B166]">当前文明表型 · E{snapshot.epoch}</div>
            <div
              className="text-base font-semibold text-[#FAF6EC]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {snapshot.phenotype.name}
            </div>
            <p className="text-[11px] text-[#CBD5E1] leading-snug">{snapshot.phenotype.summary}</p>
          </div>

          {/* Real Science Fact for active paradigm */}
          <div className="p-2.5 bg-[#080C15] border border-[#5EEAD4]/25 text-[11px] space-y-1">
            <div className="font-mono text-[10px] text-[#5EEAD4]">
              科学史 · {activeTrack.shortName}
            </div>
            <p className="text-[#CBD5E1] leading-snug">{activeTrack.realScienceFact}</p>
          </div>

          {/* 6 Hormones */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono text-[#94A3B8]">六大文明激素（35–75 健康窗）</div>
            {HORMONE_KEYS.map((key) => {
              const val = snapshot.hormones[key];
              const danger = val < 35 || val > 75;
              return (
                <div key={key} className="space-y-0.5">
                  <div className="flex justify-between text-[10.5px] font-mono tabular-nums">
                    <span className="text-[#CBD5E1]">{HORMONE_META[key].label}</span>
                    <span className={danger ? 'text-[#FDA4AF] font-bold' : 'text-[#FAF6EC]'}>
                      {val.toFixed(1)}
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#131C2E]">
                    <div
                      className={`h-full transition-all duration-300 ${danger ? 'bg-[#D9533F]' : 'bg-[#5EEAD4]'}`}
                      style={{ width: `${Math.min(100, Math.max(3, val))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 4 Debts */}
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[10.5px]">
            {DEBT_KEYS.map((d) => {
              const v = snapshot.debts[d];
              return (
                <div key={d} className="p-2 bg-[#080C15] border border-[#F4EFE3]/10">
                  <div className="text-[#94A3B8]">{DEBT_META[d].short}</div>
                  <div className={`text-sm font-bold tabular-nums ${v >= 65 ? 'text-[#FCA5A5]' : 'text-[#FAF6EC]'}`}>
                    {Math.round(v)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Meso Power */}
          <div className="p-2.5 bg-[#141016] border border-[#FB7185]/30 text-[11px] space-y-1">
            <div className="flex justify-between font-mono text-[10px]">
              <span className="text-[#FDA4AF]">中观博弈张力</span>
              <span className="text-[#FAF6EC]">{mesoPower.zeroSumTension}/100</span>
            </div>
            <div className="text-[#CBD5E1]">垄断中枢：{mesoPower.monopolizer}</div>
            <div className="text-[#94A3B8]">被挤出者：{mesoPower.redundantGroup}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
