import { useState } from 'react';
import {
  BookOpen,
  Dices,
  EyeOff,
  Globe2,
  Hammer,
  Lock,
  Quote,
  Scale,
  Unlock,
  Workflow,
  X,
} from 'lucide-react';
import type { ContinentalRegionDef } from '../globe/earthGeography';
import type {
  PlanetaryComparisonDelta,
  PlanetaryState,
} from '../globe/planetaryEvolutionModel';
import type { NarrativeTheatrePacket } from '../scene/narrativeTheatreModel';
import type { MesoPowerProfile, PureAbsurdityEvent } from '../scene/speculumMirrorModel';

interface PlanetaryInspectorDrawerProps {
  open: boolean;
  mirrorPlanet: PlanetaryState;
  earth0Planet: PlanetaryState;
  comparison: PlanetaryComparisonDelta;
  selectedRegionId: ContinentalRegionDef['id'] | null;
  narrativePacket: NarrativeTheatrePacket;
  mesoPower: MesoPowerProfile;
  absurdityEvent: PureAbsurdityEvent | null;
  timeLockEnabled: boolean;
  onSelectRegion: (id: ContinentalRegionDef['id']) => void;
  onClose: () => void;
  onOpenCodex: () => void;
  onOpenCustomForge: () => void;
  onStartMicroDive: () => void;
  onRandomPrank: () => void;
  onToggleTimeLock: () => void;
}

type InspectorTab = 'planet' | 'causal' | 'tools';

export function PlanetaryInspectorDrawer({
  open,
  mirrorPlanet,
  earth0Planet,
  comparison,
  selectedRegionId,
  narrativePacket,
  mesoPower,
  absurdityEvent,
  timeLockEnabled,
  onSelectRegion,
  onClose,
  onOpenCodex,
  onOpenCustomForge,
  onStartMicroDive,
  onRandomPrank,
  onToggleTimeLock,
}: PlanetaryInspectorDrawerProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>('planet');

  if (!open) return null;

  const selectedRegion =
    mirrorPlanet.regions.find((r) => r.id === selectedRegionId) ?? mirrorPlanet.regions[0];

  return (
    <aside
      aria-label="行星文明纪事与大洲观测面板"
      data-testid="planetary-inspector-drawer"
      className="fixed top-16 right-4 bottom-24 z-30 w-[380px] max-w-[92vw] bg-[#0A101D]/96 border border-[#D9B166]/32 shadow-[0_18px_48px_rgba(2,5,12,0.75)] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#F4EFE3]/10 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-mono text-[#D9B166] truncate">
            E{mirrorPlanet.epoch} · {mirrorPlanet.eraName}
          </div>
          <h2
            className="text-base font-semibold text-[#FAF6EC] truncate mt-0.5"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {mirrorPlanet.civilizationName}
          </h2>
        </div>
        <button
          type="button"
          data-testid="close-inspector-btn"
          onClick={onClose}
          aria-label="关闭行星纪事面板"
          className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 3 Clean Tabs */}
      <div className="grid grid-cols-3 border-b border-[#F4EFE3]/10 text-xs">
        <button
          type="button"
          data-testid="inspector-tab-planet"
          onClick={() => setActiveTab('planet')}
          className={`py-2.5 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'planet'
              ? 'bg-[#D9B166]/14 text-[#FDE68A] font-semibold border-b-2 border-[#D9B166]'
              : 'text-[#94A3B8] hover:text-[#FAF6EC]'
          }`}
        >
          <Globe2 className="w-3.5 h-3.5" />
          <span>行星格局</span>
        </button>
        <button
          type="button"
          data-testid="inspector-tab-causal"
          onClick={() => setActiveTab('causal')}
          className={`py-2.5 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'causal'
              ? 'bg-[#D9B166]/14 text-[#FDE68A] font-semibold border-b-2 border-[#D9B166]'
              : 'text-[#94A3B8] hover:text-[#FAF6EC]'
          }`}
        >
          <Workflow className="w-3.5 h-3.5" />
          <span>文明因果</span>
        </button>
        <button
          type="button"
          data-testid="inspector-tab-tools"
          onClick={() => setActiveTab('tools')}
          className={`py-2.5 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'tools'
              ? 'bg-[#D9B166]/14 text-[#FDE68A] font-semibold border-b-2 border-[#D9B166]'
              : 'text-[#94A3B8] hover:text-[#FAF6EC]'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>实验工具</span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4 text-xs">
        {activeTab === 'planet' && (
          <>
            {/* 4 Key Planetary Telemetry KPIs */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 bg-[#0F172A] border border-[#F4EFE3]/10">
                <div className="text-[11px] text-[#94A3B8]">全球人口</div>
                <div className="mt-1 text-lg font-mono tabular-nums font-semibold text-[#FAF6EC]">
                  {mirrorPlanet.metrics.populationLabel}
                </div>
                <div className="mt-0.5 text-[11px] font-mono tabular-nums text-[#7DD3FC]">
                  对比 0号 {comparison.populationDeltaPct >= 0 ? '+' : ''}
                  {comparison.populationDeltaPct}%
                </div>
              </div>

              <div className="p-2.5 bg-[#0F172A] border border-[#F4EFE3]/10">
                <div className="text-[11px] text-[#94A3B8]">全球气温偏移</div>
                <div className="mt-1 text-lg font-mono tabular-nums font-semibold text-[#FAF6EC]">
                  {mirrorPlanet.metrics.tempAnomalyLabel}
                </div>
                <div className="mt-0.5 text-[11px] font-mono tabular-nums text-[#FDE68A]">
                  对比 0号 {comparison.tempDeltaC >= 0 ? '+' : ''}
                  {comparison.tempDeltaC.toFixed(1)}°C
                </div>
              </div>

              <div className="p-2.5 bg-[#0F172A] border border-[#F4EFE3]/10">
                <div className="text-[11px] text-[#94A3B8]">全球互联度</div>
                <div className="mt-1 text-lg font-mono tabular-nums font-semibold text-[#FAF6EC]">
                  {mirrorPlanet.metrics.connectivityPct}%
                </div>
                <div className="mt-0.5 text-[11px] font-mono tabular-nums text-[#A8B4C8]">
                  0号地球 {earth0Planet.metrics.connectivityPct}%
                </div>
              </div>

              <div className="p-2.5 bg-[#0F172A] border border-[#F4EFE3]/10">
                <div className="text-[11px] text-[#94A3B8]">卡尔达肖夫指数</div>
                <div className="mt-1 text-lg font-mono tabular-nums font-semibold text-[#FAF6EC]">
                  K-{mirrorPlanet.metrics.kardashevIndex.toFixed(2)}
                </div>
                <div className="mt-0.5 text-[11px] text-[#5EEAD4] truncate">
                  {mirrorPlanet.metrics.orbitalLabel}
                </div>
              </div>
            </div>

            <p className="text-[#CBD5E1] leading-relaxed border-b border-[#F4EFE3]/10 pb-3">
              {comparison.verdict}
            </p>

            {/* Focused Continental Civilization Card */}
            {selectedRegion && (
              <div
                data-testid="selected-region-detail"
                className="p-3 bg-[#111B30] border border-[#D9B166]/35 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-[#FAF6EC]">
                    {selectedRegion.name}
                  </span>
                  <span className="font-mono text-[11px] text-[#D9B166]">
                    {selectedRegion.statusLabel}
                  </span>
                </div>
                <div className="text-[11px] text-[#94A3B8]">
                  {selectedRegion.geoTag} · 人口 {selectedRegion.populationLabel} · 城市化{' '}
                  <span className="font-mono tabular-nums">{selectedRegion.urbanizationPct}%</span>
                </div>
                <div className="text-xs text-[#FDE68A] font-medium pt-0.5">
                  代表奇观：{selectedRegion.wonderName}
                </div>
                <p className="text-xs text-[#D6DFED] leading-relaxed">
                  {selectedRegion.chronicleNote}
                </p>
              </div>
            )}

            {/* 8 Continental Regions Selector */}
            <div className="space-y-1.5">
              <div className="text-[11px] text-[#94A3B8]">
                点击大洲聚焦轨道视角（共 8 大文明圈）
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {mirrorPlanet.regions.map((reg) => {
                  const active = selectedRegion?.id === reg.id;
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      data-testid={`region-btn-${reg.id}`}
                      onClick={() => onSelectRegion(reg.id)}
                      className={`px-2.5 py-2 border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#D9B166]/16 border-[#D9B166] text-[#FAF6EC]'
                          : 'bg-[#0E1626] border-[#F4EFE3]/10 text-[#CBD5E1] hover:border-[#D9B166]/55'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-medium truncate">{reg.shortName}</span>
                        <span className="font-mono tabular-nums text-[10px] text-[#94A3B8]">
                          {reg.populationLabel}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#94A3B8] truncate mt-0.5">
                        {reg.wonderName}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === 'causal' && (
          <div className="space-y-4">
            {/* 4-Step Domino Causal Chain */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono text-[#D9B166]">{narrativePacket.headline}</div>
              <ol className="space-y-2.5">
                {narrativePacket.dominoSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="shrink-0 w-5 h-5 mt-0.5 border border-[#D9B166]/50 text-[#D9B166] font-mono tabular-nums text-[11px] flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-[#EAE4D6] leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Testimony */}
            <div className="pt-3 border-t border-[#F4EFE3]/10 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[#D9B166]">
                <span className="flex items-center gap-1">
                  <Quote className="w-3 h-3" />
                  {narrativePacket.testimony.artifactType}
                </span>
                <span className="font-mono text-[#94A3B8]">{narrativePacket.testimony.eraStamp}</span>
              </div>
              <p
                className="text-[13px] text-[#FAF6EC] italic leading-relaxed"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {narrativePacket.testimony.quote}
              </p>
              <div className="text-[11px] text-[#94A3B8] text-right">
                —— {narrativePacket.testimony.sourceTitle}
              </div>
            </div>

            {/* Earth-0 Comparison Reflection */}
            <div className="pt-3 border-t border-[#F4EFE3]/10 space-y-2">
              <div className="text-[11px] text-[#7DD3FC]">
                真实历史锚点 · {narrativePacket.lesson.realHistoryAnchor}
              </div>
              <p className="text-[#CBD5E1] leading-relaxed">
                {narrativePacket.lesson.realWorldOutcome}
              </p>
              <p className="text-[#FDE68A] leading-relaxed">
                {narrativePacket.lesson.mirrorWorldOutcome}
              </p>
            </div>

            {/* Meso-Power */}
            <div className="pt-3 border-t border-[#F4EFE3]/10 space-y-1 text-[11px]">
              <div className="flex items-center justify-between text-[#D9B166]">
                <span>中观权力结构</span>
                <span className="font-mono tabular-nums text-[#94A3B8]">
                  零和张力 {mesoPower.zeroSumTension}
                </span>
              </div>
              <div className="text-[#CBD5E1]">垄断者：{mesoPower.monopolizer}</div>
              <div className="text-[#94A3B8]">边缘群体：{mesoPower.redundantGroup}</div>
            </div>

            {absurdityEvent && (
              <div className="p-3 bg-[#15121D] border border-[#F59E0B]/35 space-y-1 text-[11px]">
                <div className="font-mono text-[#FBBF24]">{absurdityEvent.tag}</div>
                <div className="font-semibold text-[#FAF6EC]">{absurdityEvent.headline}</div>
                <p className="text-[#CBD5E1] leading-snug">{absurdityEvent.detail}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'tools' && (
          <div className="space-y-2.5">
            <p className="text-[#94A3B8] leading-relaxed">
              深入干预镜像地球的底层演化引擎，合成自定义物质基因、审视激素与热力学熵债账本，或降维体验凡人视角。
            </p>

            <button
              type="button"
              data-testid="tool-random-prank-btn"
              onClick={onRandomPrank}
              className="w-full p-3 bg-[#111A2D] hover:bg-[#18243D] border border-[#F4EFE3]/14 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div>
                <div className="font-medium text-[#FAF6EC]">随机拨弄历史基石</div>
                <div className="text-[11px] text-[#94A3B8] mt-0.5">
                  随机敲除或注入一项关键发明，重塑整颗行星
                </div>
              </div>
              <Dices className="w-4 h-4 text-[#D9B166] shrink-0" />
            </button>

            <button
              type="button"
              data-testid="tool-custom-forge-btn"
              onClick={onOpenCustomForge}
              className="w-full p-3 bg-[#111A2D] hover:bg-[#18243D] border border-[#F4EFE3]/14 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div>
                <div className="font-medium text-[#FAF6EC]">自定义物质基因工坊</div>
                <div className="text-[11px] text-[#94A3B8] mt-0.5">
                  自由设定物理参数与社会特性，投入演化沙盘
                </div>
              </div>
              <Hammer className="w-4 h-4 text-[#D9B166] shrink-0" />
            </button>

            <button
              type="button"
              data-testid="tool-codex-btn"
              onClick={onOpenCodex}
              className="w-full p-3 bg-[#111A2D] hover:bg-[#18243D] border border-[#F4EFE3]/14 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div>
                <div className="font-medium text-[#FAF6EC]">文明生理与熵债账本</div>
                <div className="text-[11px] text-[#94A3B8] mt-0.5">
                  查看 6 维激素、4 维熵债与 8 维需求拍卖曲线
                </div>
              </div>
              <BookOpen className="w-4 h-4 text-[#D9B166] shrink-0" />
            </button>

            <button
              type="button"
              data-testid="tool-microdive-btn"
              onClick={onStartMicroDive}
              className="w-full p-3 bg-[#111A2D] hover:bg-[#18243D] border border-[#F4EFE3]/14 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div>
                <div className="font-medium text-[#FAF6EC]">肉身下潜 · 凡人切片</div>
                <div className="text-[11px] text-[#94A3B8] mt-0.5">
                  离开轨道俯瞰，进入此镜像地球一名普通人的抉择时刻
                </div>
              </div>
              <EyeOff className="w-4 h-4 text-[#5EEAD4] shrink-0" />
            </button>

            <button
              type="button"
              data-testid="tool-timelock-btn"
              onClick={onToggleTimeLock}
              className="w-full p-3 bg-[#111A2D] hover:bg-[#18243D] border border-[#F4EFE3]/14 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div>
                <div className="font-medium text-[#FAF6EC]">
                  单向热力学时间锁：{timeLockEnabled ? '已开启' : '未开启'}
                </div>
                <div className="text-[11px] text-[#94A3B8] mt-0.5">
                  开启后走过的纪元不可回溯，真实承担每一次干涉代价
                </div>
              </div>
              {timeLockEnabled ? (
                <Lock className="w-4 h-4 text-[#5EEAD4] shrink-0" />
              ) : (
                <Unlock className="w-4 h-4 text-[#94A3B8] shrink-0" />
              )}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
