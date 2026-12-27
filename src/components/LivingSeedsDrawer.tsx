import { useState } from 'react';
import {
  Biohazard,
  Compass,
  Droplets,
  Flame,
  GitFork,
  ShieldCheck,
  Skull,
  Sprout,
  Undo2,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  buildFiveGenLineage,
  getSeedCounts,
  PARADIGM_TRACK_LIST,
  PARADIGM_TRACKS,
  type LivingEventSeed,
  type ParadigmTrackId,
  type ParticipantPersona,
  type SeedStage,
} from '../engine/livingSeedEngine';
import type { EpochNumber } from '../engine/types';

interface LivingSeedsDrawerProps {
  open: boolean;
  seeds: LivingEventSeed[];
  persona: ParticipantPersona | null;
  activeParadigmId: ParadigmTrackId;
  currentEpoch: EpochNumber;
  onInteractSeed: (seedId: string, action: 'detonate' | 'nourish' | 'quarantine') => void;
  onSwitchParadigm: (paradigmId: ParadigmTrackId) => void;
  onOpenParticipantForge: () => void;
  onClose: () => void;
}

type DrawerTab = 'seeds' | 'lineage' | 'paradigms';

const STAGE_META: Record<
  SeedStage,
  { label: string; colorClass: string; bgClass: string }
> = {
  dormant: {
    label: '休眠待唤醒',
    colorClass: 'text-[#CBD5E1]',
    bgClass: 'bg-[#172033] border-[#64748B]/40',
  },
  sprouting: {
    label: '抽芽生长中',
    colorClass: 'text-[#99F6E4]',
    bgClass: 'bg-[#0C2725] border-[#5EEAD4]/50',
  },
  mutated: {
    label: '随机突变 D',
    colorClass: 'text-[#E9D5FF]',
    bgClass: 'bg-[#1F1233] border-[#C084FC]/70',
  },
  bloomed: {
    label: '已开花结果',
    colorClass: 'text-[#FDE68A]',
    bgClass: 'bg-[#2B200B] border-[#D9B166]/65',
  },
  fossilized: {
    label: '永久化石休眠',
    colorClass: 'text-[#94A3B8]',
    bgClass: 'bg-[#11151E] border-[#475569]/50',
  },
  rotting: {
    label: '腐败传染中',
    colorClass: 'text-[#FCA5A5]',
    bgClass: 'bg-[#2D1014] border-[#EF4444]/70',
  },
};

export function LivingSeedsDrawer({
  open,
  seeds,
  persona,
  activeParadigmId,
  currentEpoch,
  onInteractSeed,
  onSwitchParadigm,
  onOpenParticipantForge,
  onClose,
}: LivingSeedsDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('seeds');

  if (!open) return null;

  const counts = getSeedCounts(seeds);
  const lineage = buildFiveGenLineage(persona, seeds, currentEpoch, activeParadigmId);
  const activeMeta = PARADIGM_TRACKS[activeParadigmId];

  return (
    <div
      data-testid="living-seeds-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="活体事件种子与五代血脉"
      className="fixed inset-y-0 right-0 z-40 w-full max-w-[470px] bg-[#0B101B] border-l border-[#D9B166]/45 shadow-[-24px_0_72px_rgba(0,0,0,0.82)] flex flex-col"
    >
      {/* Header (clickable to edit participant) */}
      <div className="px-4 py-3.5 bg-[#101726] border-b border-[#D9B166]/25 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenParticipantForge}
          className="flex items-center gap-2 min-w-0 text-left cursor-pointer group"
          title="点击修改参与者视角或切换全史平行范式"
        >
          <Sprout className="w-4 h-4 text-[#5EEAD4] shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-mono text-[#FDE68A] group-hover:underline truncate">
              {persona ? `${persona.name} · ${persona.blindspotTitle}` : '活体事件种子温床（点此入局）'}
            </div>
            <div className="text-[10.5px] text-[#94A3B8] truncate">
              范式：{activeMeta.shortName} · 突变 {counts.mutated} / 腐败 {counts.rotting} / 花 {counts.bloomed}
            </div>
          </div>
        </button>
        <button
          type="button"
          data-testid="seeds-drawer-close-btn"
          onClick={onClose}
          aria-label="关闭活体种子抽屉"
          className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="px-3 py-2 bg-[#080C15] border-b border-[#F4EFE3]/10 grid grid-cols-3 gap-1.5">
        <button
          type="button"
          data-testid="seeds-tab-seeds"
          onClick={() => setTab('seeds')}
          className={`px-2 py-1.5 text-[11px] border flex items-center justify-center gap-1 cursor-pointer ${
            tab === 'seeds'
              ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-semibold'
              : 'bg-[#0C1220] border-[#F4EFE3]/12 text-[#CBD5E1]'
          }`}
        >
          <Sprout className="w-3 h-3" />
          <span>种子温床 ({counts.total})</span>
        </button>
        <button
          type="button"
          data-testid="seeds-tab-lineage"
          onClick={() => setTab('lineage')}
          className={`px-2 py-1.5 text-[11px] border flex items-center justify-center gap-1 cursor-pointer ${
            tab === 'lineage'
              ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-semibold'
              : 'bg-[#0C1220] border-[#F4EFE3]/12 text-[#CBD5E1]'
          }`}
        >
          <Users className="w-3 h-3" />
          <span>五代血脉</span>
        </button>
        <button
          type="button"
          data-testid="seeds-tab-paradigms"
          onClick={() => setTab('paradigms')}
          className={`px-2 py-1.5 text-[11px] border flex items-center justify-center gap-1 cursor-pointer ${
            tab === 'paradigms'
              ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-semibold'
              : 'bg-[#0C1220] border-[#F4EFE3]/12 text-[#CBD5E1]'
          }`}
        >
          <Compass className="w-3 h-3" />
          <span>平行范式</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {tab === 'seeds' && (
          <>
            {/* Summary strip */}
            <div className="grid grid-cols-5 gap-1 text-center font-mono text-[10px]">
              <div className="p-1.5 bg-[#0C2725] border border-[#5EEAD4]/35 text-[#99F6E4]">
                芽 {counts.sprouting}
              </div>
              <div className="p-1.5 bg-[#1F1233] border border-[#C084FC]/45 text-[#E9D5FF]">
                变 {counts.mutated}
              </div>
              <div className="p-1.5 bg-[#2B200B] border border-[#D9B166]/45 text-[#FDE68A]">
                花 {counts.bloomed}
              </div>
              <div className="p-1.5 bg-[#2D1014] border border-[#EF4444]/45 text-[#FCA5A5]">
                腐 {counts.rotting}
              </div>
              <div className="p-1.5 bg-[#121721] border border-[#475569]/40 text-[#94A3B8]">
                化 {counts.fossilized}
              </div>
            </div>

            {!persona && (
              <div className="p-3 bg-[#101829] border border-[#D9B166]/35 flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#CBD5E1]">
                  尚未以自己名字入局，铸造后种子突变与反扑将绑定你的五代血脉。
                </span>
                <button
                  type="button"
                  onClick={onOpenParticipantForge}
                  className="px-2.5 py-1 bg-[#D9B166] text-[#090D16] text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  去铸造
                </button>
              </div>
            )}

            {seeds.map((seed) => {
              const meta = STAGE_META[seed.stage];
              const isLocked = seed.stage === 'fossilized';
              const isBloomed = seed.stage === 'bloomed';
              return (
                <div
                  key={seed.id}
                  data-testid={`seed-card-${seed.id}`}
                  className={`p-3 border space-y-2 ${meta.bgClass}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-[#FAF6EC]">
                          {seed.isMutantOffspring && <span className="text-[#C084FC] mr-1">⚡</span>}
                          {seed.title}
                        </span>
                        <span className={`text-[10px] font-mono ${meta.colorClass}`}>
                          [{meta.label}]
                        </span>
                        {seed.backlashTriggered && (
                          <span className="text-[10px] font-mono text-[#FDE68A] border border-[#FBBF24]/50 px-1 inline-flex items-center gap-0.5">
                            <Undo2 className="w-2.5 h-2.5" />
                            反扑A&apos;
                          </span>
                        )}
                        {seed.quarantined && (
                          <span className="text-[10px] font-mono text-[#6EE7B7] border border-[#6EE7B7]/40 px-1">
                            已隔离
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-[#94A3B8]">
                        种于 E{seed.plantedEpoch} · {seed.originChoice}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[#94A3B8] shrink-0">
                      {seed.generationAge} 代
                    </span>
                  </div>

                  {/* Nonlinear Lineage Chain: Missing A -> Path B -> ⚡Mutant D -> ↩Backlash A' */}
                  {seed.lineageChain && (
                    <div className="px-2 py-1 bg-[#070B14]/80 border border-[#C084FC]/28 text-[10px] font-mono text-[#CBD5E1] flex flex-wrap items-center gap-1">
                      {seed.lineageChain.missingA && (
                        <>
                          <span className="text-[#94A3B8] line-through">
                            缺{seed.lineageChain.missingA}
                          </span>
                          <span className="text-[#64748B]">→</span>
                        </>
                      )}
                      <span className="text-[#99F6E4]">养{seed.lineageChain.pathB}</span>
                      {seed.lineageChain.mutantD && (
                        <>
                          <span className="text-[#C084FC]">⚡</span>
                          <span className="text-[#E9D5FF]">{seed.lineageChain.mutantD}</span>
                        </>
                      )}
                      {seed.lineageChain.backlashA && (
                        <>
                          <span className="text-[#FBBF24]">↩</span>
                          <span className="text-[#FDE68A]">{seed.lineageChain.backlashA}</span>
                        </>
                      )}
                    </div>
                  )}

                  {/* Contagion alert */}
                  {seed.infectedFromId && seed.stage !== 'fossilized' && (
                    <div className="px-2 py-1 bg-[#450A0A]/80 border border-[#EF4444]/60 text-[10.5px] text-[#FECACA] flex items-center gap-1.5">
                      <Biohazard className="w-3.5 h-3.5 shrink-0 text-[#F87171]" />
                      <span>{seed.lastEventNote || '正在被相邻腐败种子传染，请立即隔离！'}</span>
                    </div>
                  )}

                  {/* Nutrition / Decay / Mutation Entropy bars */}
                  <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                    <div>
                      <div className="flex justify-between text-[#99F6E4]">
                        <span>滋养</span>
                        <span>{seed.nutrition}%</span>
                      </div>
                      <div className="h-1.5 bg-[#080C15] mt-0.5 overflow-hidden">
                        <div className="h-full bg-[#5EEAD4]" style={{ width: `${seed.nutrition}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[#FDA4AF]">
                        <span>腐败</span>
                        <span>{seed.decay}%</span>
                      </div>
                      <div className="h-1.5 bg-[#080C15] mt-0.5 overflow-hidden">
                        <div className="h-full bg-[#EF4444]" style={{ width: `${seed.decay}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[#E9D5FF]">
                        <span>突变熵</span>
                        <span>{seed.mutationCharge}%</span>
                      </div>
                      <div className="h-1.5 bg-[#080C15] mt-0.5 overflow-hidden">
                        <div className="h-full bg-[#C084FC]" style={{ width: `${seed.mutationCharge}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {!isLocked && !isBloomed ? (
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        data-testid={`seed-detonate-${seed.id}`}
                        onClick={() => onInteractSeed(seed.id, 'detonate')}
                        className="flex-1 px-2 py-1.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] text-[10.5px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Flame className="w-3 h-3" />
                        <span>{seed.isMutantOffspring ? '引爆反扑' : '亲自引爆'}</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`seed-nourish-${seed.id}`}
                        onClick={() => onInteractSeed(seed.id, 'nourish')}
                        className="flex-1 px-2 py-1.5 bg-[#0F2C2A] hover:bg-[#17433F] border border-[#5EEAD4]/55 text-[#99F6E4] text-[10.5px] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Droplets className="w-3 h-3" />
                        <span>浇灌滋养</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`seed-quarantine-${seed.id}`}
                        onClick={() => onInteractSeed(seed.id, 'quarantine')}
                        className="px-2.5 py-1.5 bg-[#12192A] hover:bg-[#1D2842] border border-[#F4EFE3]/20 text-[#E2E8F0] text-[10.5px] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3 h-3 text-[#6EE7B7]" />
                        <span>隔离</span>
                      </button>
                    </div>
                  ) : isLocked ? (
                    <div className="text-[10.5px] text-[#94A3B8] flex items-center gap-1.5 pt-0.5">
                      <Skull className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>长期忽视已彻底化石化，这扇历史窗口永久关闭。</span>
                    </div>
                  ) : (
                    <div className="text-[10.5px] text-[#FDE68A] flex items-center gap-1.5 pt-0.5">
                      <GitFork className="w-3.5 h-3.5" />
                      <span>
                        {seed.backlashTriggered
                          ? '已触发演化反扑 A′，被绕开的旧物已杀回基因盘！'
                          : seed.detonated
                            ? '已由你亲手引爆结算。'
                            : '已在时光中自然开花结果。'}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}

        {tab === 'lineage' && (
          <div className="space-y-3">
            {persona && (
              <div className="p-3 bg-[#101829] border border-[#D9B166]/45 space-y-1">
                <div className="text-[10.5px] font-mono text-[#FDE68A]">
                  初代视角 · {persona.voiceTone}
                  {persona.aiSynthesized && ' · AI 定制'}
                </div>
                <p className="text-xs text-[#FAF6EC] leading-relaxed">
                  {persona.openingPerspective}
                </p>
                <p className="text-[11px] text-[#FDA4AF] leading-snug pt-1">
                  盲区警示：{persona.blindspotExpose}
                </p>
              </div>
            )}

            <ol className="space-y-2.5 border-l border-[#D9B166]/35 pl-3 ml-1.5">
              {lineage.map((gen) => (
                <li
                  key={gen.epoch}
                  className={`p-3 border ${
                    gen.epoch <= currentEpoch
                      ? 'bg-[#0F1626] border-[#D9B166]/38'
                      : 'bg-[#080C15] border-[#F4EFE3]/10 opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-[#D9B166]">{gen.genLabel}</span>
                    <span className="text-[#FAF6EC] font-semibold">{gen.memberName}</span>
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-[#99F6E4]">{gen.roleTitle}</div>
                  <p className="mt-1.5 text-[11.5px] text-[#E2E8F0] leading-snug">
                    {gen.fateSummary}
                  </p>
                  <div className="mt-1 text-[10px] font-mono text-[#94A3B8]">
                    遗产：{gen.inheritedScarOrGift}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {tab === 'paradigms' && (
          <div className="space-y-3">
            <p className="text-[11.5px] text-[#CBD5E1] leading-relaxed">
              历史从不只有一条铁轨。切换 5 大跃迁轴下的平行范式，沙盘将重写物理基因并应用专属种子生态规则。
            </p>
            {PARADIGM_TRACK_LIST.map((track) => {
              const active = track.id === activeParadigmId;
              return (
                <div
                  key={track.id}
                  data-testid={`drawer-paradigm-${track.id}`}
                  className={`p-3.5 border space-y-2 ${
                    active
                      ? 'bg-[#121D33] border-[#D9B166]'
                      : 'bg-[#080C15] border-[#F4EFE3]/14'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] font-mono" style={{ color: track.accentHex }}>
                        {track.axisLabel} · {track.eraTag}
                      </div>
                      <div className="text-sm font-semibold text-[#FAF6EC]">
                        {track.name}
                      </div>
                    </div>
                    {active && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#D9B166] text-[#090D16] font-bold shrink-0">
                        当前
                      </span>
                    )}
                  </div>
                  <div className="text-[10.5px] font-mono text-[#FDE68A]">
                    规则：{track.physicsBadge}
                  </div>
                  <div className="text-[11px] text-[#CBD5E1] leading-snug">
                    <strong className="text-[#99F6E4]">科学史实：</strong>
                    {track.realScienceFact}
                  </div>
                  <div className="text-[10.5px] text-[#E9D5FF] flex items-start gap-1">
                    <Zap className="w-3 h-3 shrink-0 mt-0.5 text-[#C084FC]" />
                    <span>
                      突变链：缺{track.bypassedGeneName} → 养{track.shortName} ⚡ {track.mutationProfile.mutantDTitle} ↩ {track.mutationProfile.backlashATitle}
                    </span>
                  </div>
                  <div className="text-[10.5px] italic text-[#94A3B8]">
                    “{track.historicalQuestion}”
                  </div>
                  {!active && (
                    <button
                      type="button"
                      data-testid={`switch-paradigm-${track.id}`}
                      onClick={() => onSwitchParadigm(track.id)}
                      className="w-full py-1.5 bg-[#192640] hover:bg-[#223456] border border-[#D9B166]/45 text-[#FDE68A] text-[11px] font-semibold cursor-pointer"
                    >
                      切换到「{track.shortName}」重写历史
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
