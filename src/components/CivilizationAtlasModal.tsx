import { useEffect, useState } from 'react';
import { BookMarked, Compass, Lock, Quote, Sparkles, X } from 'lucide-react';
import { ATLAS_CATALOG_SLOTS, type DiscoveredCivEntry } from '../scene/atlasStorage';
import type { NarrativeTheatrePacket } from '../scene/narrativeTheatreModel';
import { WONDER_ARTWORKS } from '../scene/wonderArtworks';

interface CivilizationAtlasModalProps {
  open: boolean;
  initialTab?: 'chronicle' | 'atlas';
  packet: NarrativeTheatrePacket;
  archStyleLabel: string;
  socialFeatureLabel: string;
  audioProfileLabel: string;
  earthDivergence: number;
  discoveredMap: Record<string, DiscoveredCivEntry>;
  onClose: () => void;
}

export function CivilizationAtlasModal({
  open,
  initialTab = 'chronicle',
  packet,
  archStyleLabel,
  socialFeatureLabel,
  audioProfileLabel,
  earthDivergence,
  discoveredMap,
  onClose,
}: CivilizationAtlasModalProps) {
  const [tab, setTab] = useState<'chronicle' | 'atlas'>(initialTab);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const artwork = WONDER_ARTWORKS[packet.wonderKey] ?? WONDER_ARTWORKS.aerobic_sanctuary;
  const discoveredCount = Object.keys(discoveredMap).length;

  return (
    <div
      data-testid="civilization-atlas-modal"
      role="dialog"
      aria-modal="true"
      aria-label="文明纪事与异端图鉴"
      className="fixed inset-0 z-50 bg-[#050810]/82 flex items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-5xl max-h-[88vh] bg-[#0C111D] border border-[#D9B166]/45 shadow-[0_28px_80px_rgba(0,0,0,0.72)] flex flex-col overflow-hidden">
        {/* Modal Header + Tabs */}
        <div className="shrink-0 px-6 py-3.5 bg-[#090D17] border-b border-[#D9B166]/25 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2 text-[#FDE68A]">
              <BookMarked className="w-4 h-4 text-[#D9B166]" />
              <span
                className="text-base font-semibold tracking-[0.14em]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                奇观纪事与异端图鉴
              </span>
            </div>

            <div className="flex items-center gap-1 border border-[#D9B166]/25 p-0.5 text-xs">
              <button
                type="button"
                data-testid="atlas-tab-chronicle"
                onClick={() => setTab('chronicle')}
                className={`px-3 py-1 transition-colors cursor-pointer ${
                  tab === 'chronicle'
                    ? 'bg-[#D9B166] text-[#0B0F18] font-semibold'
                    : 'text-[#B8C0CF] hover:text-[#FAF6EC]'
                }`}
              >
                当前文明纪事
              </button>
              <button
                type="button"
                data-testid="atlas-tab-gallery"
                onClick={() => setTab('atlas')}
                className={`px-3 py-1 transition-colors cursor-pointer ${
                  tab === 'atlas'
                    ? 'bg-[#D9B166] text-[#0B0F18] font-semibold'
                    : 'text-[#B8C0CF] hover:text-[#FAF6EC]'
                }`}
              >
                异端文明图鉴 ({discoveredCount}/{ATLAS_CATALOG_SLOTS.length})
              </button>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-atlas-btn"
            onClick={onClose}
            aria-label="关闭图鉴"
            className="text-[#94A3B8] hover:text-[#FAF6EC] p-1 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6">
          {tab === 'chronicle' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Bespoke Wonder Artwork Showcase */}
              <div className="lg:col-span-6 flex flex-col">
                <div
                  className="relative aspect-[16/10] w-full overflow-hidden border border-[#D9B166]/35 bg-[#111827]"
                  style={{
                    background: `radial-gradient(circle at 30% 25%, ${artwork.accentHex}33, #0B0F18 75%)`,
                  }}
                >
                  <img
                    src={artwork.src}
                    alt={artwork.alt}
                    data-testid="wonder-artwork-img"
                    style={artwork.filter ? { filter: artwork.filter } : undefined}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 px-4 pt-12 pb-3.5"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(8,12,20,0) 0%, rgba(8,12,20,0.78) 46%, rgba(8,12,20,0.97) 100%)',
                    }}
                  >
                    <div className="text-[10px] font-mono tracking-[0.2em] text-[#F4D078] uppercase cinema-text-halo">
                      E{packet.epoch} 奇观图录 · 偏离地球 {Math.round(earthDivergence)}%
                    </div>
                    <h3
                      className="text-xl font-semibold text-[#FAF6EC] mt-0.5 cinema-text-halo"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {packet.civilizationName}
                    </h3>
                  </div>
                </div>

                {/* Structural Fingerprint */}
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 bg-[#121928] border border-[#D9B166]/18">
                    <div className="text-[10px] font-mono text-[#94A3B8]">建筑形态</div>
                    <div className="mt-0.5 font-medium text-[#FAF6EC]">{archStyleLabel}</div>
                  </div>
                  <div className="p-2.5 bg-[#121928] border border-[#D9B166]/18">
                    <div className="text-[10px] font-mono text-[#94A3B8]">社会组织</div>
                    <div className="mt-0.5 font-medium text-[#FAF6EC]">{socialFeatureLabel}</div>
                  </div>
                  <div className="p-2.5 bg-[#121928] border border-[#D9B166]/18">
                    <div className="text-[10px] font-mono text-[#94A3B8]">文明声景</div>
                    <div className="mt-0.5 font-medium text-[#FAF6EC]">{audioProfileLabel}</div>
                  </div>
                </div>

                {/* Human-Scale Testimony */}
                <div className="mt-4 p-4 bg-[#121928] border-l-2 border-[#D9B166]">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#D9B166]">
                    <span className="flex items-center gap-1">
                      <Quote className="w-3 h-3" />
                      {packet.testimony.artifactType}
                    </span>
                    <span className="text-[#94A3B8]">{packet.testimony.eraStamp}</span>
                  </div>
                  <blockquote
                    className="mt-2 text-sm text-[#FAF6EC] italic leading-relaxed"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {packet.testimony.quote}
                  </blockquote>
                  <div className="mt-2 text-xs text-[#94A3B8] text-right">
                    —— {packet.testimony.sourceTitle}
                  </div>
                </div>
              </div>

              {/* Right: Causal Domino Chain + Real Earth Mirror Lesson */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                <div className="p-4 bg-[#111726] border border-[#D9B166]/20">
                  <div className="text-[11px] font-mono tracking-[0.18em] text-[#D9B166] uppercase mb-3">
                    {packet.headline} · 四步因果多米诺
                  </div>
                  <ol className="space-y-2.5 text-sm text-[#E5DFD2]">
                    {packet.dominoSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="shrink-0 w-5 h-5 mt-0.5 border border-[#D9B166]/60 text-[#FDE68A] font-mono text-xs flex items-center justify-center">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="p-4 bg-[#111726] border border-[#7DD3FC]/25 space-y-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono tracking-[0.16em] text-[#7DD3FC] uppercase">
                    <Compass className="w-3.5 h-3.5" />
                    <span>0 号地球历史镜面反思</span>
                  </div>
                  <div className="text-xs text-[#CBD5E1] leading-relaxed">
                    <span className="text-[#7DD3FC] font-medium">
                      真实史锚点（{packet.lesson.realHistoryAnchor}）：
                    </span>
                    {packet.lesson.realWorldOutcome}
                  </div>
                  <div className="text-xs text-[#E5DFD2] leading-relaxed">
                    <span className="text-[#D9B166] font-medium">本世界演进启示：</span>
                    {packet.lesson.mirrorWorldOutcome}
                  </div>
                  <div className="pt-2 border-t border-[#F4EFE3]/10 text-sm text-[#FDE68A] font-medium">
                    {packet.lesson.reflectionQuestion}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <p className="text-xs text-[#B8C0CF]">
                  通过拔除不同时代的历史发明、注入奇点或在 E3/E4 十字路口做出极端裁决，收集全部 24 种文明建筑与社会终态。
                </p>
                <span className="text-xs font-mono text-[#D9B166]">
                  收集进度 {discoveredCount} / {ATLAS_CATALOG_SLOTS.length}
                </span>
              </div>

              <div
                data-testid="atlas-gallery-grid"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
              >
                {ATLAS_CATALOG_SLOTS.map((slot) => {
                  const found = discoveredMap[slot.archStyleId];
                  const slotArt = WONDER_ARTWORKS[slot.wonderKey] ?? WONDER_ARTWORKS.aerobic_sanctuary;

                  return (
                    <div
                      key={slot.archStyleId}
                      data-testid={`atlas-slot-${slot.archStyleId}`}
                      className={`border overflow-hidden flex flex-col ${
                        found
                          ? 'bg-[#12192A] border-[#D9B166]/45'
                          : 'bg-[#0B0F1A] border-[#F4EFE3]/10'
                      }`}
                    >
                      <div className="relative h-28 w-full overflow-hidden bg-[#080B13]">
                        {found ? (
                          <>
                            <img
                              src={slotArt.src}
                              alt={slotArt.alt}
                              style={slotArt.filter ? { filter: slotArt.filter } : undefined}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute top-2 right-2 px-1.5 py-0.5 bg-[#0B0F18]/88 border border-[#D9B166]/55 font-mono text-[10px] text-[#FDE68A] flex items-center gap-1">
                              <Sparkles className="w-2.5 h-2.5" />
                              偏离 {Math.round(found.peakDivergence)}%
                            </span>
                          </>
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-[#64748B] px-3 text-center">
                            <Lock className="w-5 h-5 mb-1.5 opacity-60" />
                            <span className="text-[11px] font-mono">尚未发现此文明形态</span>
                          </div>
                        )}
                      </div>

                      <div className="p-3 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-sm font-semibold text-[#FAF6EC]">
                            {found ? found.civilizationName : `？？？ · ${slot.title}`}
                          </div>
                          <div className="mt-1 text-[11px] text-[#9BA5B8] leading-snug">
                            {found ? `${found.archLabel} · ${found.socialLabel}` : `发现线索：${slot.crypticHint}`}
                          </div>
                        </div>
                        {found && (
                          <div className="mt-2 pt-2 border-t border-[#F4EFE3]/10 text-[11px] text-[#D9B166]/90 line-clamp-2 italic">
                            {found.testimonyQuote}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
