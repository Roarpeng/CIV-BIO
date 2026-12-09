import { useState } from 'react';
import {
  BookMarked,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  Quote,
  Scale,
  SplitSquareHorizontal,
  Workflow,
} from 'lucide-react';
import type { NarrativeTheatrePacket } from '../scene/narrativeTheatreModel';
import type { MesoPowerProfile, PureAbsurdityEvent } from '../scene/speculumMirrorModel';

interface StoryTheatreCardProps {
  packet: NarrativeTheatrePacket;
  mesoPower: MesoPowerProfile;
  absurdityEvent: PureAbsurdityEvent | null;
  splitRatio: number;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onToggleSplitHalf: () => void;
  onOpenAtlas: () => void;
  onStartMicroDive: () => void;
}

type TheatreTab = 'domino' | 'testimony' | 'lesson';

export function StoryTheatreCard({
  packet,
  mesoPower,
  absurdityEvent,
  splitRatio,
  collapsed,
  onToggleCollapsed,
  onToggleSplitHalf,
  onOpenAtlas,
  onStartMicroDive,
}: StoryTheatreCardProps) {
  const [activeTab, setActiveTab] = useState<TheatreTab>('domino');
  const isSplitHalf = splitRatio >= 0.42 && splitRatio <= 0.58;

  if (collapsed) {
    return (
      <div className="pointer-events-auto">
        <button
          type="button"
          data-testid="expand-theatre-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleCollapsed();
          }}
          className="cinema-panel px-3 py-2 text-xs text-[#F4EFE3] hover:border-[#D9B166]/70 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5 text-[#D9B166]" />
          <span>展开因果剧场</span>
        </button>
      </div>
    );
  }

  const severityBorder =
    packet.crisisSeverity === 'critical'
      ? 'border-l-[#D9533F]'
      : packet.crisisSeverity === 'tense'
        ? 'border-l-[#D9B166]'
        : 'border-l-[#2E9B87]';

  return (
    <aside
      data-testid="story-theatre-card"
      className={`pointer-events-auto w-[336px] max-w-[88vw] cinema-panel border-l-2 ${severityBorder} flex flex-col`}
    >
      {/* Header + Collapse */}
      <div className="px-3.5 pt-2.5 pb-2 border-b border-[#D9B166]/18 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[10px] font-mono tracking-[0.18em] text-[#D9B166] uppercase truncate">
            {packet.headline}
          </div>
        </div>
        <button
          type="button"
          data-testid="collapse-theatre-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleCollapsed();
          }}
          aria-label="收起因果剧场"
          title="收起因果剧场，放大 3D 沙盘视野"
          className="text-[#94A3B8] hover:text-[#F4EFE3] p-0.5 transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* 3 Story Tabs */}
      <div className="grid grid-cols-3 border-b border-[#D9B166]/16 text-[11px]">
        <button
          type="button"
          data-testid="theatre-tab-domino"
          onClick={(e) => {
            e.currentTarget.blur();
            setActiveTab('domino');
          }}
          className={`py-2 flex items-center justify-center gap-1 transition-colors cursor-pointer ${
            activeTab === 'domino'
              ? 'bg-[#D9B166]/16 text-[#FDE68A] font-semibold border-b-2 border-[#D9B166]'
              : 'text-[#A2ACC0] hover:text-[#F4EFE3]'
          }`}
        >
          <Workflow className="w-3 h-3" />
          <span>因果链</span>
        </button>
        <button
          type="button"
          data-testid="theatre-tab-testimony"
          onClick={(e) => {
            e.currentTarget.blur();
            setActiveTab('testimony');
          }}
          className={`py-2 flex items-center justify-center gap-1 transition-colors cursor-pointer ${
            activeTab === 'testimony'
              ? 'bg-[#D9B166]/16 text-[#FDE68A] font-semibold border-b-2 border-[#D9B166]'
              : 'text-[#A2ACC0] hover:text-[#F4EFE3]'
          }`}
        >
          <Quote className="w-3 h-3" />
          <span>文明证词</span>
        </button>
        <button
          type="button"
          data-testid="theatre-tab-lesson"
          onClick={(e) => {
            e.currentTarget.blur();
            setActiveTab('lesson');
          }}
          className={`py-2 flex items-center justify-center gap-1 transition-colors cursor-pointer ${
            activeTab === 'lesson'
              ? 'bg-[#D9B166]/16 text-[#FDE68A] font-semibold border-b-2 border-[#D9B166]'
              : 'text-[#A2ACC0] hover:text-[#F4EFE3]'
          }`}
        >
          <Scale className="w-3 h-3" />
          <span>镜面反思</span>
        </button>
      </div>

      {/* Body Content */}
      <div className="px-3.5 py-3 text-xs leading-relaxed text-[#E3DCCB] max-h-[268px] overflow-y-auto">
        {activeTab === 'domino' && (
          <div className="space-y-3">
            <ol className="space-y-2">
              {packet.dominoSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="shrink-0 w-4 h-4 mt-0.5 border border-[#D9B166]/55 text-[#D9B166] font-mono text-[10px] flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-[#EAE4D6]">{step}</span>
                </li>
              ))}
            </ol>

            {/* L3 Meso-Power Distribution Reality */}
            <div
              data-testid="meso-power-block"
              className="pt-2.5 border-t border-[#F4EFE3]/12 space-y-1 text-[11px]"
            >
              <div className="flex items-center justify-between font-mono text-[10px] text-[#D9B166]">
                <span>中观权力分配</span>
                <span className="text-[#94A3B8]">零和张力 {mesoPower.zeroSumTension}</span>
              </div>
              <div className="text-[#CBD5E1]">
                垄断：{mesoPower.monopolizer}
              </div>
              <div className="text-[#94A3B8]">
                冗余：{mesoPower.redundantGroup}
              </div>
            </div>

            {/* L6 Pure Absurdity White-Noise Layer */}
            {absurdityEvent && (
              <div
                data-testid="absurdity-noise-callout"
                className="p-2.5 bg-[#15121B] border border-[#F59E0B]/35 space-y-1 text-[11px]"
              >
                <div className="font-mono text-[10px] text-[#FBBF24]">
                  {absurdityEvent.tag}
                </div>
                <div className="font-semibold text-[#FAF6EC]">{absurdityEvent.headline}</div>
                <p className="text-[#CBD5E1] leading-snug">{absurdityEvent.detail}</p>
                <p className="text-[10px] text-[#94A3B8]">{absurdityEvent.meaninglessNote}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'testimony' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-[#D9B166]">
              <span>{packet.testimony.artifactType}</span>
              <span className="text-[#94A3B8]">{packet.testimony.eraStamp}</span>
            </div>
            <blockquote
              className="pl-2.5 border-l-2 border-[#D9B166]/65 text-[13px] text-[#FAF6EC] italic leading-relaxed"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {packet.testimony.quote}
            </blockquote>
            <div className="text-[11px] text-[#9BA5B8] text-right">
              —— {packet.testimony.sourceTitle}
            </div>
          </div>
        )}

        {activeTab === 'lesson' && (
          <div className="space-y-2.5">
            <div>
              <div className="text-[10px] font-mono text-[#7DD3FC] uppercase tracking-wider">
                真实历史锚点 · {packet.lesson.realHistoryAnchor}
              </div>
              <p className="mt-0.5 text-[#D7DFEC]">{packet.lesson.realWorldOutcome}</p>
            </div>
            <div className="pt-1.5 border-t border-[#D9B166]/15">
              <div className="text-[10px] font-mono text-[#D9B166] uppercase tracking-wider">
                本镜像世界代价与奇迹
              </div>
              <p className="mt-0.5 text-[#EAE4D6]">{packet.lesson.mirrorWorldOutcome}</p>
            </div>
            <div className="pt-1.5 border-t border-[#D9B166]/15 text-[#FDE68A] font-medium">
              思辨：{packet.lesson.reflectionQuestion}
            </div>
          </div>
        )}
      </div>

      {/* Footer Quick Actions */}
      <div className="px-3 py-2 border-t border-[#D9B166]/18 grid grid-cols-3 gap-1.5 bg-[#080C14]/85">
        <button
          type="button"
          data-testid="theatre-microdive-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onStartMicroDive();
          }}
          className="py-1.5 px-1.5 text-[11px] border border-[#5EEAD4]/40 bg-[#0E2024] hover:bg-[#143036] text-[#99F6E4] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
          title="熄灭上帝视角，降维附身进本世界普通凡人的短暂切片"
        >
          <EyeOff className="w-3 h-3 shrink-0" />
          <span>肉身下潜</span>
        </button>

        <button
          type="button"
          data-testid="theatre-split-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleSplitHalf();
          }}
          className={`py-1.5 px-1.5 text-[11px] border flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
            isSplitHalf
              ? 'border-[#2E9B87] bg-[#2E9B87]/20 text-[#99F6E4]'
              : 'border-[#D9B166]/30 text-[#E3DCCB] hover:border-[#D9B166]/75'
          }`}
        >
          <SplitSquareHorizontal className="w-3 h-3 shrink-0" />
          <span>{isSplitHalf ? '关对照' : '对照地球'}</span>
        </button>

        <button
          type="button"
          data-testid="theatre-atlas-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenAtlas();
          }}
          className="py-1.5 px-1.5 text-[11px] border border-[#D9B166]/45 bg-[#D9B166]/14 hover:bg-[#D9B166]/24 text-[#FDE68A] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
        >
          <BookMarked className="w-3 h-3 shrink-0" />
          <span>奇观档案</span>
        </button>
      </div>
    </aside>
  );
}
