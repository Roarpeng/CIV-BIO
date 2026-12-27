import {
  Biohazard,
  Dices,
  Droplets,
  Flame,
  FlaskConical,
  HeartHandshake,
  MailWarning,
  ShieldCheck,
  Sparkles,
  Sprout,
  Waypoints,
  X,
  Zap,
} from 'lucide-react';
import { DEBT_META, HORMONE_META } from '../../engine/geneCatalog';
import type { LivingEventSeed } from '../../engine/livingSeedEngine';
import type { DebtKey, EpochSnapshot, HormoneKey } from '../../engine/types';
import type { LiveOmenEvent } from '../../scene/livingWorldLoop';

export interface LiveFeedEntry {
  id: number;
  tag: string;
  text: string;
  tone: 'savage' | 'cold' | 'amused' | 'respect' | 'event' | 'mutation';
  epoch: number;
  elapsedSec: number;
}

interface LiveNerveRailProps {
  open: boolean;
  snapshot: EpochSnapshot;
  hormoneDeltas: Partial<Record<HormoneKey, number>>;
  authenticKindness: number;
  performativeKindness: number;
  seeds: LivingEventSeed[];
  feed: LiveFeedEntry[];
  activeOmen: LiveOmenEvent | null;
  score: number;
  rankTitle: string;
  rankLevel: number;
  feverLabel: string | null;
  feverMultiplier: number;
  discoveredRecipes: number;
  totalRecipes: number;
  rouletteSpinning: boolean;
  onInteractSeed: (seedId: string, action: 'detonate' | 'nourish' | 'quarantine') => void;
  onOpenSeedsLens: () => void;
  onSpinRoulette: () => void;
  onOpenDispatch: () => void;
  onOpenAlchemy: () => void;
  onOpenOmen: () => void;
  onCloseMobile: () => void;
}

const HORMONE_KEYS: HormoneKey[] = ['dop', 'oxy', 'cor', 'adr', 'ser', 'mel'];
const DEBT_KEYS: DebtKey[] = ['eco', 'ali', 'cog', 'vio'];

function toneStyle(tone: LiveFeedEntry['tone']) {
  switch (tone) {
    case 'savage':
      return 'border-l-[#FB7185] bg-[#1D1015] text-[#FFE4E6]';
    case 'mutation':
      return 'border-l-[#C084FC] bg-[#1A1026] text-[#F3E8FF]';
    case 'respect':
      return 'border-l-[#5EEAD4] bg-[#0B201F] text-[#CCFBF1]';
    case 'amused':
      return 'border-l-[#FBBF24] bg-[#1D160B] text-[#FEF3C7]';
    case 'cold':
      return 'border-l-[#93C5FD] bg-[#0E1729] text-[#DBEAFE]';
    default:
      return 'border-l-[#D9B166] bg-[#101624] text-[#E2E8F0]';
  }
}

export function LiveNerveRail({
  open,
  snapshot,
  hormoneDeltas,
  authenticKindness,
  performativeKindness,
  seeds,
  feed,
  activeOmen,
  score,
  rankTitle,
  rankLevel,
  feverLabel,
  feverMultiplier,
  discoveredRecipes,
  totalRecipes,
  rouletteSpinning,
  onInteractSeed,
  onOpenSeedsLens,
  onSpinRoulette,
  onOpenDispatch,
  onOpenAlchemy,
  onOpenOmen,
  onCloseMobile,
}: LiveNerveRailProps) {
  if (!open) return null;

  // Prioritize urgent living seeds: rotting > mutated > sprouting > dormant
  const priorityOrder: Record<string, number> = {
    rotting: 0,
    mutated: 1,
    sprouting: 2,
    dormant: 3,
    bloomed: 4,
    fossilized: 5,
  };
  const topSeeds = [...seeds]
    .sort((a, b) => (priorityOrder[a.stage] ?? 9) - (priorityOrder[b.stage] ?? 9))
    .slice(0, 4);

  return (
    <aside
      data-testid="live-nerve-rail"
      aria-label="活体神经副屏"
      className="fixed inset-y-0 right-0 top-12 lg:static z-30 w-[308px] xl:w-[324px] shrink-0 bg-[#090E1A] border-l border-[#D9B166]/24 flex flex-col overflow-hidden shadow-[-16px_0_48px_rgba(0,0,0,0.6)] lg:shadow-none"
    >
      {/* Mobile Close Header */}
      <div className="lg:hidden px-3 py-2 bg-[#101726] border-b border-[#D9B166]/22 flex items-center justify-between">
        <span className="text-[11px] font-mono text-[#5EEAD4]">活体神经副屏</span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="收起神经副屏"
          className="p-1 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Action Buttons (Replaces scattered right-side floating buttons) */}
      <div className="px-2.5 py-2 bg-[#0C1322] border-b border-[#F4EFE3]/10 grid grid-cols-3 gap-1.5 shrink-0">
        <button
          type="button"
          data-testid="chaos-roulette-btn"
          onClick={onSpinRoulette}
          title="随机整活机 [X]"
          className="py-1.5 px-1.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Dices className={`w-3.5 h-3.5 shrink-0 ${rouletteSpinning ? 'animate-spin' : ''}`} />
          <span>整活</span>
        </button>
        <button
          type="button"
          data-testid="open-dispatch-btn"
          onClick={onOpenDispatch}
          title="批阅文明急件 [D]"
          className="py-1.5 px-1.5 bg-[#0F2427] hover:bg-[#16383D] border border-[#5EEAD4]/45 text-[#99F6E4] font-medium text-[11px] flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <MailWarning className="w-3.5 h-3.5 shrink-0 text-[#5EEAD4]" />
          <span>急件</span>
        </button>
        <button
          type="button"
          data-testid="open-alchemy-btn"
          onClick={onOpenAlchemy}
          title="禁忌配方与造物悬赏"
          className="py-1.5 px-1.5 bg-[#121A2B] hover:bg-[#1B2740] border border-[#D9B166]/38 text-[#FDE68A] font-medium text-[11px] flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <FlaskConical className="w-3.5 h-3.5 shrink-0 text-[#D9B166]" />
          <span className="font-mono text-[10px]">
            {discoveredRecipes}/{totalRecipes}
          </span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[#F4EFE3]/10">
        {/* SECTION 1: Live Vitals Delta + Dual Kindness Scale */}
        <section className="p-2.5 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-[#D9B166] tracking-wider uppercase">生命体征 · 实时脉冲</span>
            <span className="text-[#FDE68A] tabular-nums" data-testid="creator-rank-hud">
              Lv.{rankLevel} {rankTitle} · {score}
              {feverLabel && feverMultiplier > 1 && (
                <span className="ml-1 text-[#FDBA74]">{feverMultiplier}×</span>
              )}
            </span>
          </div>

          {/* 6 Hormones 2x3 compact telemetry */}
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-1.5">
            {HORMONE_KEYS.map((key) => {
              const val = snapshot.hormones[key];
              const delta = hormoneDeltas[key] ?? 0;
              const isDanger = val < 35 || val > 75;
              return (
                <div key={key} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                    <span className="text-[#CBD5E1]">{HORMONE_META[key].code.replace('H_', '').toUpperCase()}</span>
                    <span className="flex items-center gap-1">
                      {delta !== 0 && (
                        <span
                          className={
                            delta > 0 ? 'text-[#5EEAD4] font-semibold' : 'text-[#FCA5A5] font-semibold'
                          }
                        >
                          {delta > 0 ? `+${delta.toFixed(0)}` : delta.toFixed(0)}
                        </span>
                      )}
                      <span className={isDanger ? 'text-[#FDA4AF] font-semibold' : 'text-[#FAF6EC]'}>
                        {val.toFixed(0)}
                      </span>
                    </span>
                  </div>
                  <div className="h-1 bg-[#141D2E] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isDanger ? 'bg-[#D9533F]' : 'bg-[#5EEAD4]'
                      }`}
                      style={{ width: `${Math.max(4, Math.min(100, val))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 4 Debts micro strip */}
          <div className="grid grid-cols-4 gap-1 pt-0.5 font-mono text-[9.5px] text-center tabular-nums">
            {DEBT_KEYS.map((d) => {
              const v = snapshot.debts[d];
              return (
                <div
                  key={d}
                  className={`py-1 px-0.5 border ${
                    v >= 65
                      ? 'bg-[#2B1014] border-[#EF4444]/60 text-[#FCA5A5]'
                      : 'bg-[#0D1422] border-[#F4EFE3]/10 text-[#94A3B8]'
                  }`}
                >
                  <div>{DEBT_META[d].short.replace('债', '')}</div>
                  <div className="text-[#FAF6EC] font-semibold">{Math.round(v)}</div>
                </div>
              );
            })}
          </div>

          {/* Authentic vs Performative Kindness Balance */}
          <div className="pt-0.5 space-y-1">
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="text-[#5EEAD4] flex items-center gap-1">
                <HeartHandshake className="w-3 h-3" />
                真友善 {authenticKindness}
              </span>
              <span className="text-[#FB7185] flex items-center gap-1">
                伪友善 {performativeKindness}
                <Flame className="w-3 h-3" />
              </span>
            </div>
            <div className="h-1.5 bg-[#151E30] flex overflow-hidden">
              <div className="h-full bg-[#2E9B87]" style={{ width: `${Math.min(50, authenticKindness / 2)}%` }} />
              <div className="flex-1" />
              <div className="h-full bg-[#FB7185]" style={{ width: `${Math.min(50, performativeKindness / 2)}%` }} />
            </div>
          </div>
        </section>

        {/* SECTION 2: Living Seeds Radar */}
        <section className="p-2.5 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-[#E9D5FF] flex items-center gap-1">
              <Sprout className="w-3 h-3 text-[#C084FC]" />
              活体种子警报雷达
            </span>
            <button
              type="button"
              onClick={onOpenSeedsLens}
              className="text-[#5EEAD4] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <span>全屏星盘</span>
              <Waypoints className="w-2.5 h-2.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            {topSeeds.map((seed) => {
              const isRot = seed.stage === 'rotting';
              const isMut = seed.stage === 'mutated' || seed.isMutantOffspring;
              const isDone = seed.stage === 'bloomed' || seed.stage === 'fossilized';
              return (
                <div
                  key={seed.id}
                  data-testid={`rail-seed-${seed.id}`}
                  className={`p-2 border space-y-1.5 ${
                    isRot
                      ? 'bg-[#2A1014] border-[#EF4444]/65'
                      : isMut
                        ? 'bg-[#1D112E] border-[#C084FC]/60'
                        : 'bg-[#0E1525] border-[#F4EFE3]/12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 text-[11px]">
                    <span className="font-medium text-[#FAF6EC] truncate flex items-center gap-1">
                      {isRot && <Biohazard className="w-3 h-3 text-[#F87171] shrink-0" />}
                      {!isRot && isMut && <Zap className="w-3 h-3 text-[#C084FC] shrink-0" />}
                      <span className="truncate">{seed.title}</span>
                    </span>
                    <span className="text-[9.5px] font-mono text-[#94A3B8] shrink-0">
                      养{seed.nutrition} 腐{seed.decay}
                    </span>
                  </div>
                  {!isDone && (
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        onClick={() => onInteractSeed(seed.id, 'detonate')}
                        className="py-1 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] text-[10px] font-bold cursor-pointer"
                      >
                        {seed.isMutantOffspring ? '反扑' : '引爆'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onInteractSeed(seed.id, 'nourish')}
                        className="py-1 bg-[#0E2927] hover:bg-[#17403C] border border-[#5EEAD4]/40 text-[#99F6E4] text-[10px] flex items-center justify-center gap-0.5 cursor-pointer"
                      >
                        <Droplets className="w-2.5 h-2.5" />
                        <span>养</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onInteractSeed(seed.id, 'quarantine')}
                        className="py-1 bg-[#12192A] hover:bg-[#1E2A44] border border-[#F4EFE3]/18 text-[#CBD5E1] text-[10px] flex items-center justify-center gap-0.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-2.5 h-2.5 text-[#6EE7B7]" />
                        <span>隔</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: Disco-Elysium Live Mirror Event Feed */}
        <section className="p-2.5 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-[#D9B166] uppercase tracking-wider">镜像实况 · 毒舌记录</span>
            <span className="text-[#64748B]">{feed.length} 条</span>
          </div>

          {activeOmen && (
            <button
              type="button"
              data-testid="live-omen-btn"
              onClick={onOpenOmen}
              className="w-full p-2 bg-[#231B0B] hover:bg-[#33270F] border border-[#FBBF24]/60 text-left text-[11px] text-[#FEF3C7] flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
              <span className="truncate font-medium">奇遇：{activeOmen.title}（点此裁决）</span>
            </button>
          )}

          {feed.length === 0 ? (
            <div className="p-3 bg-[#0C121F] border border-dashed border-[#F4EFE3]/12 text-[11px] text-[#94A3B8] leading-relaxed">
              后台那面毒舌镜子正在盯着你。去敲除一个基因、扶助一位住民，或引爆一颗种子试试。
            </div>
          ) : (
            <div data-testid="live-mirror-feed" className="space-y-1.5">
              {feed.slice(0, 12).map((item) => (
                <div
                  key={item.id}
                  className={`p-2 border-l-2 text-[11px] leading-snug ${toneStyle(item.tone)}`}
                >
                  <div className="flex items-center justify-between gap-1 text-[9.5px] font-mono opacity-75 mb-0.5">
                    <span className="truncate">{item.tag}</span>
                    <span className="shrink-0 tabular-nums">
                      E{item.epoch} · {item.elapsedSec}s
                    </span>
                  </div>
                  <div>{item.text}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
