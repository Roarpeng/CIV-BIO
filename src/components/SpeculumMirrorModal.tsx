import { useEffect, useState } from 'react';
import {
  Award,
  Download,
  Eye,
  FlipHorizontal2,
  Gavel,
  Lock,
  RotateCcw,
  Scale,
  Trophy,
  X,
} from 'lucide-react';
import type { VerdictEvidenceItem } from '../game/mirrorNarratorEngine';
import {
  buildFiveGenLineage,
  getSeedCounts,
  PARADIGM_TRACKS,
  type LivingEventSeed,
  type ParadigmTrackId,
  type ParticipantPersona,
} from '../engine/livingSeedEngine';
import {
  VERDICT_ENDINGS,
  type PsychRadarScores,
  type UnlockedEndingEntry,
  type VerdictEnding,
} from '../game/verdictEndings';
import type { SpeculumMirrorReport } from '../scene/speculumMirrorModel';
import { soundFx } from '../utils/soundFx';
import { exportVerdictPosterPng } from '../utils/verdictPosterExporter';

interface SpeculumMirrorModalProps {
  open: boolean;
  report: SpeculumMirrorReport | null;
  verdictEnding?: VerdictEnding;
  psychRadar?: PsychRadarScores;
  evidenceLog?: VerdictEvidenceItem[];
  unlockedEndings?: Record<string, UnlockedEndingEntry>;
  authenticKindness?: number;
  performativeKindness?: number;
  participant?: ParticipantPersona | null;
  activeParadigmId?: ParadigmTrackId;
  livingSeeds?: LivingEventSeed[];
  backlashHighlight?: string | null;
  score?: number;
  rankLabel?: string;
  onClose: () => void;
  onRestartRun: () => void;
}

type ModalTab = 'verdict' | 'dual' | 'endings';

function PsychRadarSvg({ radar, accentHex }: { radar: PsychRadarScores; accentHex: string }) {
  const cx = 140;
  const cy = 120;
  const R = 78;
  const axes: Array<{ label: string; value: number }> = [
    { label: '控制', value: radar.control },
    { label: '虚伪', value: radar.hypocrisy },
    { label: '混沌', value: radar.chaos },
    { label: '寡头', value: radar.oligarchy },
    { label: '逃避', value: radar.avoidance },
    { label: '克制', value: radar.restraint },
  ];

  const pt = (i: number, pct: number) => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
    return [cx + Math.cos(ang) * R * pct, cy + Math.sin(ang) * R * pct] as const;
  };

  const polyStr = (pctFn: (v: number) => number) =>
    axes.map((ax, i) => pt(i, pctFn(ax.value)).join(',')).join(' ');

  return (
    <svg
      data-testid="psych-radar-svg"
      viewBox="0 0 280 240"
      className="w-full max-w-[270px] mx-auto select-none"
      aria-label="六维心理侧写雷达图"
    >
      {[0.33, 0.66, 1].map((ring) => (
        <polygon
          key={ring}
          points={polyStr(() => ring)}
          fill="none"
          stroke="rgba(217, 177, 102, 0.22)"
          strokeWidth={1}
        />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            stroke="rgba(217, 177, 102, 0.16)"
            strokeWidth={1}
          />
        );
      })}
      <polygon
        points={polyStr((v) => Math.max(0.08, Math.min(1, v / 100)))}
        fill={`${accentHex}38`}
        stroke={accentHex}
        strokeWidth={2}
      />
      {axes.map((ax, i) => {
        const [dx, dy] = pt(i, Math.max(0.08, Math.min(1, ax.value / 100)));
        const [lx, ly] = pt(i, 1.32);
        return (
          <g key={ax.label}>
            <circle cx={dx} cy={dy} r={3.5} fill={accentHex} />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#E2E8F0"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
            >
              {ax.label} {ax.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function SpeculumMirrorModal({
  open,
  report,
  verdictEnding,
  psychRadar,
  evidenceLog = [],
  unlockedEndings = {},
  authenticKindness = 0,
  performativeKindness = 0,
  participant = null,
  activeParadigmId = 'earth0_baseline',
  livingSeeds = [],
  backlashHighlight = null,
  score = 0,
  rankLabel = '实习观测员',
  onClose,
  onRestartRun,
}: SpeculumMirrorModalProps) {
  const [tab, setTab] = useState<ModalTab>('verdict');
  const [posterStatus, setPosterStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  useEffect(() => {
    if (!open) return;
    setTab('verdict');
    setPosterStatus('idle');
    soundFx.playGavelStrike();
    if (verdictEnding) {
      window.setTimeout(() => soundFx.playEndingFanfare(verdictEnding.rarity), 180);
    }
  }, [open, verdictEnding]);

  if (!open || !report) return null;

  const { worldArchive, creatorProfile } = report;
  const activeEnding = verdictEnding ?? VERDICT_ENDINGS[VERDICT_ENDINGS.length - 1];
  const activeRadar: PsychRadarScores = psychRadar ?? {
    control: 40,
    hypocrisy: 20,
    chaos: 20,
    oligarchy: 20,
    avoidance: 15,
    restraint: 60,
  };
  const unlockedCount = Object.keys(unlockedEndings).length;
  const seedCounts = getSeedCounts(livingSeeds);
  const subMeta = PARADIGM_TRACKS[activeParadigmId];
  const fifthGen = buildFiveGenLineage(participant, livingSeeds, 5, activeParadigmId)[4];

  const handleExportPoster = () => {
    const ok = exportVerdictPosterPng({
      ending: activeEnding,
      radar: activeRadar,
      civilizationName: worldArchive.civilizationName,
      earthDivergence: worldArchive.earthDivergence,
      archetypeName: creatorProfile.archetypeName,
      mirrorQuestion: creatorProfile.mirrorQuestion,
      evidenceList: evidenceLog,
      score,
      rankLabel,
      participantLine: participant
        ? `${participant.name}（${participant.profession}）· ${subMeta.shortName}`
        : `平行范式：${subMeta.shortName}`,
      lineageSummary:
        backlashHighlight ||
        `花${seedCounts.bloomed}/变${seedCounts.mutated}/腐${seedCounts.rotting}/化${seedCounts.fossilized} · ${fifthGen.memberName}`,
    });
    setPosterStatus(ok ? 'saved' : 'error');
    if (ok) soundFx.playBlessingSpark();
  };

  return (
    <div
      data-testid="speculum-mirror-modal"
      role="dialog"
      aria-modal="true"
      aria-label="镜面审判 · 终局庭审大舞台"
      className="fixed inset-0 z-50 bg-[#04070E]/92 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="w-full max-w-5xl bg-[#0B101B] border border-[#D9B166]/55 shadow-[0_32px_96px_rgba(0,0,0,0.88)] overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Top Courtroom Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#101726] border-b border-[#D9B166]/25 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs text-[#D9B166] min-w-0">
            <Gavel className="w-4 h-4 shrink-0" />
            <span className="font-mono tracking-[0.16em] uppercase truncate">
              SPECULUM · 终局镜像庭审
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              data-testid="verdict-tab-verdict"
              onClick={() => setTab('verdict')}
              className={`px-2.5 py-1.5 text-[11px] border cursor-pointer transition-colors ${
                tab === 'verdict'
                  ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-semibold'
                  : 'bg-[#0B101B] border-[#F4EFE3]/14 text-[#CBD5E1] hover:text-[#FAF6EC]'
              }`}
            >
              庭审揭露 & 结局
            </button>
            <button
              type="button"
              data-testid="verdict-tab-dual"
              onClick={() => setTab('dual')}
              className={`px-2.5 py-1.5 text-[11px] border cursor-pointer flex items-center gap-1 transition-colors ${
                tab === 'dual'
                  ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-semibold'
                  : 'bg-[#0B101B] border-[#F4EFE3]/14 text-[#CBD5E1] hover:text-[#FAF6EC]'
              }`}
            >
              <FlipHorizontal2 className="w-3 h-3" />
              <span>双面存在志</span>
            </button>
            <button
              type="button"
              data-testid="verdict-tab-endings"
              onClick={() => setTab('endings')}
              className={`px-2.5 py-1.5 text-[11px] border cursor-pointer flex items-center gap-1 transition-colors ${
                tab === 'endings'
                  ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-semibold'
                  : 'bg-[#0B101B] border-[#F4EFE3]/14 text-[#CBD5E1] hover:text-[#FAF6EC]'
              }`}
            >
              <Trophy className="w-3 h-3" />
              <span>结局墙 {unlockedCount}/{VERDICT_ENDINGS.length}</span>
            </button>

            <button
              type="button"
              data-testid="speculum-mirror-close-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onClose();
              }}
              aria-label="关闭双面终局报告"
              className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {tab === 'verdict' && (
            <div className="p-4 sm:p-6 space-y-5">
              {/* Grand Ending Banner */}
              <div
                data-testid="verdict-ending-banner"
                className="relative p-5 bg-[#0F1524] border overflow-hidden"
                style={{ borderColor: `${activeEnding.accentHex}88` }}
              >
                <div
                  style={{
                    transform: 'rotate(-10deg)',
                    borderColor: activeEnding.accentHex,
                    color: activeEnding.accentHex,
                  }}
                  className="hidden sm:block pointer-events-none absolute top-5 right-6 px-3.5 py-1.5 border-2 font-mono text-sm font-bold tracking-widest bg-[#090D16]/85"
                >
                  {activeEnding.stampLabel}
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <span
                    className="px-2 py-0.5 font-bold text-[#070B14]"
                    style={{ backgroundColor: activeEnding.accentHex }}
                  >
                    {activeEnding.rarity} 结局已解锁
                  </span>
                  <span className="text-[#94A3B8]">
                    {worldArchive.civilizationName} · 偏离 0 号地球 {worldArchive.earthDivergence}%
                  </span>
                </div>

                <h2
                  className="mt-2 text-2xl sm:text-3xl font-semibold text-[#FAF6EC]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {activeEnding.title}
                </h2>
                <p
                  className="mt-1.5 text-sm sm:text-base font-medium"
                  style={{ color: activeEnding.accentHex }}
                >
                  {activeEnding.savageHeadline}
                </p>
                <p className="mt-3 pt-3 border-t border-[#F4EFE3]/10 text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
                  <span className="font-mono text-[#FB7185] mr-1.5">[现实揭露]</span>
                  {activeEnding.realityExpose}
                </p>

                {/* Participant + Parallel Substrate + Seed Ecosystem + 5th-Gen Summary */}
                <div
                  data-testid="verdict-lineage-summary"
                  className="mt-3 pt-3 border-t border-[#F4EFE3]/10 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]"
                >
                  <div className="p-2.5 bg-[#080C15] border border-[#D9B166]/24">
                    <div className="font-mono text-[10px] text-[#D9B166]">参与者视角</div>
                    <div className="mt-0.5 text-[#FAF6EC] font-medium truncate">
                      {participant ? `${participant.name} · ${participant.profession}` : '无名观测者'}
                    </div>
                  </div>
                  <div className="p-2.5 bg-[#080C15] border border-[#5EEAD4]/24">
                    <div className="font-mono text-[10px] text-[#5EEAD4]">平行范式 & 种子生态</div>
                    <div className="mt-0.5 text-[#FAF6EC] font-mono">
                      {subMeta.shortName} · 花{seedCounts.bloomed}/变{seedCounts.mutated}/腐{seedCounts.rotting}/化{seedCounts.fossilized}
                    </div>
                  </div>
                  <div className="p-2.5 bg-[#080C15] border border-[#FB7185]/24">
                    <div className="font-mono text-[10px] text-[#FDA4AF]">第五代血脉见证</div>
                    <div className="mt-0.5 text-[#FAF6EC] truncate">
                      {fifthGen.memberName}：{fifthGen.inheritedScarOrGift}
                    </div>
                  </div>
                </div>
                {backlashHighlight && (
                  <div className="mt-2 px-2.5 py-1.5 bg-[#1B1029] border border-[#C084FC]/45 text-[11px] font-mono text-[#E9D5FF]">
                    本局最震撼非线性突变链：{backlashHighlight}
                  </div>
                )}
              </div>

              {/* 6-Axis Radar + Evidence Timeline */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 p-4 bg-[#0D1320] border border-[#D9B166]/24 flex flex-col justify-between">
                  <div className="text-[11px] font-mono text-[#D9B166] uppercase tracking-wider text-center">
                    本局六维心理侧写雷达
                  </div>
                  <PsychRadarSvg radar={activeRadar} accentHex={activeEnding.accentHex} />
                  <div className="text-center text-[11px] text-[#94A3B8] space-y-1">
                    <div>
                      侧写人格：<strong className="text-[#FDE68A]">{creatorProfile.archetypeName}</strong>
                    </div>
                    <div className="font-mono text-[10px]">
                      <span className="text-[#5EEAD4]">真友善韧带 {authenticKindness}</span>
                      <span className="mx-1.5 opacity-40">·</span>
                      <span className="text-[#FB7185]">伪友善绞索 {performativeKindness}</span>
                    </div>
                  </div>
                </div>

                <div
                  data-testid="verdict-evidence-timeline"
                  className="lg:col-span-7 p-4 bg-[#0D1320] border border-[#FB7185]/28 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#FDA4AF] flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" />
                      呈堂证供（精确记录你的真实操作）
                    </span>
                    <span className="text-[#94A3B8]">共 {evidenceLog.length} 条</span>
                  </div>

                  {evidenceLog.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center p-6 text-xs text-[#94A3B8] text-center border border-dashed border-[#F4EFE3]/12">
                      本局你几乎没有留下干预痕迹——沉默与旁观本身，也已经构成了一项判决。
                    </div>
                  ) : (
                    <ol className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
                      {evidenceLog.slice(-6).reverse().map((ev) => (
                        <li
                          key={ev.id}
                          className="p-2.5 bg-[#080C15] border border-[#F4EFE3]/10 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                            <span className="text-[#D9B166]">
                              E{ev.epoch} · {ev.elapsedSec}s
                              {ev.hesitationSec !== undefined ? ` · 犹豫 ${ev.hesitationSec.toFixed(1)}s` : ''}
                            </span>
                            <span className="text-[#FAF6EC] font-medium truncate">
                              {ev.headline}
                            </span>
                          </div>
                          <p className="mt-1 text-[11.5px] text-[#CBD5E1] leading-snug">
                            {ev.mirrorQuip}
                          </p>
                        </li>
                      ))}
                    </ol>
                  )}

                  <div className="pt-2 border-t border-[#F4EFE3]/10 text-xs text-[#FDE68A]">
                    <span className="font-mono text-[10px] text-[#94A3B8] mr-1.5">镜面反问：</span>
                    “{creatorProfile.mirrorQuestion}”
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'dual' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#D9B166]/28">
              <section className="p-6 space-y-5 bg-[#0C121E]">
                <div>
                  <div className="text-[11px] font-mono tracking-[0.16em] text-[#5EEAD4] uppercase">
                    左页 · 异界存在志（去钉子化档案）
                  </div>
                  <h2
                    className="mt-1.5 text-2xl font-semibold text-[#FAF6EC]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {worldArchive.civilizationName}
                  </h2>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {worldArchive.sensoryAesthetic} · 偏离 0 号地球 {worldArchive.earthDivergence}%
                  </p>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-[#F4EFE3]/10">
                  <div className="flex items-center justify-between text-xs text-[#CBD5E1]">
                    <span className="flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-[#5EEAD4]" />
                      存在三难坐标
                    </span>
                    <span className="font-mono text-[#94A3B8]">
                      存续 {worldArchive.trilemma.sur}% · 扩张 {worldArchive.trilemma.exp}% · 共生 {worldArchive.trilemma.sym}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#162033] flex overflow-hidden">
                    <div className="bg-[#D9B166]" style={{ width: `${worldArchive.trilemma.sur}%` }} />
                    <div className="bg-[#D9533F]" style={{ width: `${worldArchive.trilemma.exp}%` }} />
                    <div className="bg-[#2E9B87]" style={{ width: `${worldArchive.trilemma.sym}%` }} />
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[#F4EFE3]/10 text-xs">
                  <div className="font-mono text-[10px] tracking-[0.14em] text-[#D9B166] uppercase">
                    中观权力与零和格局 · 博弈张力 {worldArchive.mesoPower.zeroSumTension}/100
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#E2E8F0]">
                    <div>
                      <div className="text-[11px] text-[#94A3B8]">核心垄断中枢</div>
                      <div className="mt-0.5 font-medium">{worldArchive.mesoPower.monopolizer}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#94A3B8]">被挤出的冗余人群</div>
                      <div className="mt-0.5 font-medium">{worldArchive.mesoPower.redundantGroup}</div>
                    </div>
                  </div>
                  <p className="text-[#B8C2D4] leading-relaxed pt-1">
                    {worldArchive.mesoPower.conflictTruth}
                  </p>
                </div>

                <p
                  className="pt-4 border-t border-[#F4EFE3]/10 text-sm text-[#E7E0CE] leading-7"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {worldArchive.epitaph}
                </p>
              </section>

              <section className="p-6 space-y-5 bg-[#101420]" data-testid="creator-mirror-profile">
                <div>
                  <div className="text-[11px] font-mono tracking-[0.16em] text-[#F59E0B] uppercase flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    <span>右页 · 造物主镜像侧写（真实遥测）</span>
                  </div>
                  <h2
                    className="mt-1.5 text-2xl font-semibold text-[#FDE68A]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {creatorProfile.archetypeName}
                  </h2>
                  <p className="mt-1 text-xs text-[#CBD5E1]">
                    {creatorProfile.hiddenHammerLabel} · {creatorProfile.blindspotTag}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#F4EFE3]/10">
                  {creatorProfile.evidenceMetrics.map((m) => (
                    <div key={m.label} className="p-3 bg-[#0A0E17] border border-[#D9B166]/20">
                      <div className="text-[11px] text-[#94A3B8]">{m.label}</div>
                      <div className="mt-1 font-mono text-sm font-semibold text-[#FAF6EC]">
                        {m.value}
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#7D899E] leading-snug">{m.hint}</div>
                    </div>
                  ))}
                </div>

                <p className="text-sm text-[#E3DCCB] leading-7">{creatorProfile.diagnosis}</p>

                <div className="p-4 bg-[#080B12] border border-[#D9B166]/35">
                  <div className="text-[10px] font-mono tracking-[0.16em] text-[#D9B166] uppercase">
                    镜面反问
                  </div>
                  <p
                    className="mt-1.5 text-base text-[#FAF6EC] leading-relaxed"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    “{creatorProfile.mirrorQuestion}”
                  </p>
                </div>
              </section>
            </div>
          )}

          {tab === 'endings' && (
            <div className="p-4 sm:p-6 space-y-4">
              <div className="text-xs text-[#CBD5E1]">
                全网炫耀图鉴：已收集{' '}
                <strong className="text-[#FDE68A] font-mono">
                  {unlockedCount} / {VERDICT_ENDINGS.length}
                </strong>{' '}
                个离谱审判结局
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {VERDICT_ENDINGS.map((end) => {
                  const unlocked = unlockedEndings[end.id];
                  const isCurrent = end.id === activeEnding.id;
                  return (
                    <div
                      key={end.id}
                      className={`p-3.5 border space-y-1.5 ${
                        isCurrent
                          ? 'bg-[#171F33] border-[#FDE68A]'
                          : unlocked
                            ? 'bg-[#101829] border-[#D9B166]/42'
                            : 'bg-[#090D16] border-[#F4EFE3]/10 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[10px] font-mono px-1.5 py-0.5 font-bold"
                          style={{
                            backgroundColor: unlocked ? end.accentHex : '#1E293B',
                            color: unlocked ? '#070B14' : '#94A3B8',
                          }}
                        >
                          {end.rarity}
                        </span>
                        {isCurrent ? (
                          <span className="text-[10px] font-mono text-[#FDE68A]">本局获得</span>
                        ) : unlocked ? (
                          <Award className="w-3.5 h-3.5 text-[#D9B166]" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-[#64748B]" />
                        )}
                      </div>
                      <div
                        className="text-sm font-semibold text-[#FAF6EC]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {unlocked ? end.title : '？？？ · 未解锁结局'}
                      </div>
                      <p className="text-[11px] text-[#94A3B8] leading-snug">
                        {unlocked ? end.savageHeadline : `解锁线索：${end.unlockHint}`}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions with 1-Click Poster Export */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#080C14] border-t border-[#D9B166]/24 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="export-verdict-poster-btn"
              onClick={handleExportPoster}
              className="px-4 py-2 text-xs font-semibold bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出高清审判海报 PNG</span>
            </button>
            {posterStatus === 'saved' && (
              <span data-testid="poster-export-ok" className="text-[11px] font-mono text-[#6EE7B7]">
                已生成 1080×1440 判决书！
              </span>
            )}
            {posterStatus === 'error' && (
              <span className="text-[11px] font-mono text-[#FCA5A5]">
                导出失败，请重试
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onClose();
              }}
              className="px-3.5 py-2 text-xs text-[#CBD5E1] hover:text-[#FAF6EC] border border-[#F4EFE3]/18 hover:border-[#D9B166]/55 transition-colors cursor-pointer"
            >
              回到沙盘
            </button>
            <button
              type="button"
              data-testid="speculum-restart-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestartRun();
              }}
              className="px-4 py-2 text-xs font-semibold bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>开启下一场审判</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
