import { useState } from 'react';
import {
  Award,
  Download,
  Eye,
  FlipHorizontal2,
  Gavel,
  Lock,
  RotateCcw,
  Trophy,
  Users,
} from 'lucide-react';
import {
  buildFiveGenLineage,
  getSeedCounts,
  PARADIGM_TRACKS,
  type LivingEventSeed,
  type ParadigmTrackId,
  type ParticipantPersona,
} from '../../engine/livingSeedEngine';
import type { EpochNumber } from '../../engine/types';
import type { VerdictEvidenceItem } from '../../game/mirrorNarratorEngine';
import {
  VERDICT_ENDINGS,
  type PsychRadarScores,
  type UnlockedEndingEntry,
  type VerdictEnding,
} from '../../game/verdictEndings';
import type { SpeculumMirrorReport } from '../../scene/speculumMirrorModel';
import { soundFx } from '../../utils/soundFx';
import { exportVerdictPosterPng } from '../../utils/verdictPosterExporter';

interface LineageMirrorLensProps {
  report: SpeculumMirrorReport | null;
  verdictEnding: VerdictEnding;
  psychRadar: PsychRadarScores;
  evidenceLog: VerdictEvidenceItem[];
  unlockedEndings: Record<string, UnlockedEndingEntry>;
  participant: ParticipantPersona | null;
  activeParadigmId: ParadigmTrackId;
  livingSeeds: LivingEventSeed[];
  backlashHighlight: string | null;
  currentEpoch: EpochNumber;
  authenticKindness: number;
  performativeKindness: number;
  score: number;
  rankLabel: string;
  onOpenParticipantForge: () => void;
  onRestartRun: () => void;
}

type MirrorSubTab = 'court' | 'endings' | 'dual';

function RadarSvg({ radar, accentHex }: { radar: PsychRadarScores; accentHex: string }) {
  const cx = 135;
  const cy = 115;
  const R = 74;
  const axes = [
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
  const poly = (fn: (v: number) => number) =>
    axes.map((a, i) => pt(i, fn(a.value)).join(',')).join(' ');

  return (
    <svg
      data-testid="psych-radar-svg"
      viewBox="0 0 270 230"
      className="w-full max-w-[260px] mx-auto select-none"
      aria-label="六维心理侧写雷达图"
    >
      {[0.33, 0.66, 1].map((ring) => (
        <polygon
          key={ring}
          points={poly(() => ring)}
          fill="none"
          stroke="rgba(217,177,102,0.22)"
          strokeWidth={1}
        />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 1);
        return (
          <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(217,177,102,0.16)" strokeWidth={1} />
        );
      })}
      <polygon
        points={poly((v) => Math.max(0.08, Math.min(1, v / 100)))}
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
              fontSize="10.5"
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

export function LineageMirrorLens({
  report,
  verdictEnding,
  psychRadar,
  evidenceLog,
  unlockedEndings,
  participant,
  activeParadigmId,
  livingSeeds,
  backlashHighlight,
  currentEpoch,
  authenticKindness,
  performativeKindness,
  score,
  rankLabel,
  onOpenParticipantForge,
  onRestartRun,
}: LineageMirrorLensProps) {
  const [subTab, setSubTab] = useState<MirrorSubTab>('court');
  const [posterStatus, setPosterStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  if (!report) return null;

  const { worldArchive, creatorProfile } = report;
  const lineage = buildFiveGenLineage(participant, livingSeeds, currentEpoch, activeParadigmId);
  const fifthGen = lineage[4];
  const seedCounts = getSeedCounts(livingSeeds);
  const pMeta = PARADIGM_TRACKS[activeParadigmId];
  const unlockedCount = Object.keys(unlockedEndings).length;

  const handleExportPoster = () => {
    const ok = exportVerdictPosterPng({
      ending: verdictEnding,
      radar: psychRadar,
      civilizationName: worldArchive.civilizationName,
      earthDivergence: worldArchive.earthDivergence,
      archetypeName: creatorProfile.archetypeName,
      mirrorQuestion: creatorProfile.mirrorQuestion,
      evidenceList: evidenceLog,
      score,
      rankLabel,
      participantLine: participant
        ? `${participant.name}（${participant.profession}）· ${pMeta.shortName}`
        : `平行范式：${pMeta.shortName}`,
      lineageSummary:
        backlashHighlight ||
        `花${seedCounts.bloomed}/变${seedCounts.mutated}/腐${seedCounts.rotting}/化${seedCounts.fossilized} · ${fifthGen.memberName}`,
    });
    setPosterStatus(ok ? 'saved' : 'error');
    if (ok) soundFx.playBlessingSpark();
  };

  return (
    <div
      data-testid="lens-view-mirror"
      className="absolute inset-0 bg-[#080C16]/97 flex flex-col overflow-hidden z-10"
    >
      {/* Top Action Sub-Bar */}
      <div className="px-4 py-2.5 bg-[#0F1626] border-b border-[#D9B166]/24 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'court' as const, label: '庭审与五代血脉', icon: Gavel },
            { id: 'endings' as const, label: `结局墙 ${unlockedCount}/${VERDICT_ENDINGS.length}`, icon: Trophy },
            { id: 'dual' as const, label: '双面存在志', icon: FlipHorizontal2 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`mirror-subtab-${t.id}`}
                onClick={() => setSubTab(t.id)}
                className={`px-3 py-1.5 text-xs border flex items-center gap-1.5 cursor-pointer ${
                  subTab === t.id
                    ? 'bg-[#D9B166] border-[#D9B166] text-[#090D16] font-bold'
                    : 'bg-[#090E1A] border-[#F4EFE3]/12 text-[#CBD5E1] hover:text-[#FAF6EC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="export-verdict-poster-btn"
            onClick={handleExportPoster}
            className="px-3 py-1.5 text-xs font-bold bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出 1080×1440 判决书</span>
          </button>
          {posterStatus === 'saved' && (
            <span className="text-[11px] font-mono text-[#6EE7B7]">已导出!</span>
          )}
          <button
            type="button"
            onClick={onRestartRun}
            className="px-3 py-1.5 text-xs font-bold bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重开</span>
          </button>
        </div>
      </div>

      {/* Scrollable Stage */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
        {subTab === 'court' && (
          <>
            {/* Grand Ending Banner */}
            <div
              data-testid="verdict-ending-banner"
              className="relative p-4 sm:p-5 bg-[#0F1524] border overflow-hidden"
              style={{ borderColor: `${verdictEnding.accentHex}88` }}
            >
              <div
                style={{
                  transform: 'rotate(-8deg)',
                  borderColor: verdictEnding.accentHex,
                  color: verdictEnding.accentHex,
                }}
                className="hidden sm:block pointer-events-none absolute top-4 right-5 px-3 py-1 border-2 font-mono text-xs font-bold tracking-widest bg-[#090D16]/90"
              >
                {verdictEnding.stampLabel}
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono">
                <span
                  className="px-2 py-0.5 font-bold text-[#070B14]"
                  style={{ backgroundColor: verdictEnding.accentHex }}
                >
                  {verdictEnding.rarity} 结局
                </span>
                <span className="text-[#94A3B8]">
                  {worldArchive.civilizationName} · 偏离 0 号地球 {worldArchive.earthDivergence}%
                </span>
              </div>

              <h2
                className="mt-1.5 text-2xl sm:text-3xl font-semibold text-[#FAF6EC]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {verdictEnding.title}
              </h2>
              <p className="mt-1 text-sm font-medium" style={{ color: verdictEnding.accentHex }}>
                {verdictEnding.savageHeadline}
              </p>
              <p className="mt-2 pt-2 border-t border-[#F4EFE3]/10 text-xs sm:text-sm text-[#E2E8F0]">
                <span className="font-mono text-[#FB7185] mr-1.5">[现实揭露]</span>
                {verdictEnding.realityExpose}
              </p>

              <div
                data-testid="verdict-lineage-summary"
                className="mt-3 pt-3 border-t border-[#F4EFE3]/10 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]"
              >
                <div className="p-2 bg-[#080C15] border border-[#D9B166]/24 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] text-[#D9B166]">参与者视角</div>
                    <div className="text-[#FAF6EC] font-medium">
                      {participant ? `${participant.name} · ${participant.profession}` : '无名观测者'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenParticipantForge}
                    className="px-2 py-0.5 text-[10px] bg-[#162033] text-[#FDE68A] cursor-pointer shrink-0"
                  >
                    修改
                  </button>
                </div>
                <div className="p-2 bg-[#080C15] border border-[#5EEAD4]/24">
                  <div className="font-mono text-[10px] text-[#5EEAD4]">平行范式 & 种子生态</div>
                  <div className="text-[#FAF6EC] font-mono">
                    {pMeta.shortName} · 花{seedCounts.bloomed}/变{seedCounts.mutated}/腐{seedCounts.rotting}/化{seedCounts.fossilized}
                  </div>
                </div>
                <div className="p-2 bg-[#080C15] border border-[#FB7185]/24">
                  <div className="font-mono text-[10px] text-[#FDA4AF]">第五代血脉见证</div>
                  <div className="text-[#FAF6EC] truncate">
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

            {/* 3-Column Core Stage: 5-Gen Family Tree | 6-Axis Radar | Evidence Log */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              {/* 5-Gen Tree */}
              <div className="xl:col-span-4 p-4 bg-[#0B101B] border border-[#D9B166]/24 space-y-2.5">
                <div className="text-xs font-mono text-[#D9B166] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>E1→E5 同姓五代家族树</span>
                </div>
                <ol className="space-y-2 border-l border-[#D9B166]/35 pl-3 ml-1">
                  {lineage.map((gen) => (
                    <li key={gen.epoch} className="p-2.5 bg-[#080C15] border border-[#F4EFE3]/10 text-xs">
                      <div className="flex items-center justify-between font-mono text-[10.5px]">
                        <span className="text-[#D9B166]">{gen.genLabel}</span>
                        <span className="text-[#FAF6EC] font-bold">{gen.memberName}</span>
                      </div>
                      <div className="text-[10px] text-[#99F6E4] mt-0.5">{gen.roleTitle}</div>
                      <p className="text-[11px] text-[#CBD5E1] mt-1 leading-snug">{gen.fateSummary}</p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* 6-Axis Psych Radar */}
              <div className="xl:col-span-4 p-4 bg-[#0B101B] border border-[#D9B166]/24 flex flex-col justify-between">
                <div className="text-xs font-mono text-[#D9B166] text-center">
                  本局六维心理侧写雷达
                </div>
                <RadarSvg radar={psychRadar} accentHex={verdictEnding.accentHex} />
                <div className="text-center text-xs text-[#CBD5E1] space-y-1">
                  <div>
                    侧写人格：<strong className="text-[#FDE68A]">{creatorProfile.archetypeName}</strong>
                  </div>
                  <div className="font-mono text-[10.5px]">
                    <span className="text-[#5EEAD4]">真友善 {authenticKindness}</span>
                    <span className="mx-1.5 opacity-40">·</span>
                    <span className="text-[#FB7185]">伪友善 {performativeKindness}</span>
                  </div>
                  <div className="p-2 bg-[#080C15] border border-[#D9B166]/25 text-[11px] text-[#FDE68A]">
                    “{creatorProfile.mirrorQuestion}”
                  </div>
                </div>
              </div>

              {/* Evidence Timeline */}
              <div className="xl:col-span-4 p-4 bg-[#0B101B] border border-[#FB7185]/28 flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#FDA4AF] flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    呈堂证供
                  </span>
                  <span className="text-[#94A3B8]">{evidenceLog.length} 条</span>
                </div>
                {evidenceLog.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center p-5 text-xs text-[#94A3B8] border border-dashed border-[#F4EFE3]/12 text-center">
                    沉默与旁观，同样构成判决证据。
                  </div>
                ) : (
                  <ol className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                    {evidenceLog.slice(-8).reverse().map((ev) => (
                      <li key={ev.id} className="p-2.5 bg-[#080C15] border border-[#F4EFE3]/10 text-xs">
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#D9B166]">
                          <span className="shrink-0 whitespace-nowrap">E{ev.epoch} · {ev.elapsedSec}s</span>
                          <span className="text-[#FAF6EC] truncate">{ev.headline}</span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#CBD5E1] leading-snug">{ev.mirrorQuip}</p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </>
        )}

        {subTab === 'endings' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {VERDICT_ENDINGS.map((end) => {
              const unlocked = unlockedEndings[end.id];
              const isCurrent = end.id === verdictEnding.id;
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
                      <span className="text-[10px] font-mono text-[#FDE68A]">当前</span>
                    ) : unlocked ? (
                      <Award className="w-3.5 h-3.5 text-[#D9B166]" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#64748B]" />
                    )}
                  </div>
                  <div className="text-sm font-semibold text-[#FAF6EC]" style={{ fontFamily: 'var(--font-display)' }}>
                    {unlocked ? end.title : '？？？ · 未解锁'}
                  </div>
                  <p className="text-[11px] text-[#94A3B8] leading-snug">
                    {unlocked ? end.savageHeadline : `线索：${end.unlockHint}`}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {subTab === 'dual' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="p-5 bg-[#0C121E] border border-[#5EEAD4]/28 space-y-3">
              <div className="text-[11px] font-mono text-[#5EEAD4]">左页 · 异界存在志</div>
              <h3 className="text-2xl font-semibold text-[#FAF6EC]" style={{ fontFamily: 'var(--font-display)' }}>
                {worldArchive.civilizationName}
              </h3>
              <p className="text-xs text-[#94A3B8]">{worldArchive.sensoryAesthetic}</p>
              <div className="text-xs text-[#CBD5E1] space-y-1 pt-2 border-t border-[#F4EFE3]/10">
                <div>核心垄断中枢：{worldArchive.mesoPower.monopolizer}</div>
                <div>被挤出者：{worldArchive.mesoPower.redundantGroup}</div>
                <p className="leading-relaxed pt-1">{worldArchive.mesoPower.conflictTruth}</p>
              </div>
              <p className="text-sm text-[#E7E0CE] leading-7 pt-2 border-t border-[#F4EFE3]/10" style={{ fontFamily: 'var(--font-display)' }}>
                {worldArchive.epitaph}
              </p>
            </section>
            <section className="p-5 bg-[#101420] border border-[#D9B166]/35 space-y-3">
              <div className="text-[11px] font-mono text-[#F59E0B]">右页 · 造物主镜像侧写</div>
              <h3 className="text-2xl font-semibold text-[#FDE68A]" style={{ fontFamily: 'var(--font-display)' }}>
                {creatorProfile.archetypeName}
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {creatorProfile.evidenceMetrics.map((m) => (
                  <div key={m.label} className="p-2.5 bg-[#0A0E17] border border-[#D9B166]/20">
                    <div className="text-[10.5px] text-[#94A3B8]">{m.label}</div>
                    <div className="font-mono text-sm font-semibold text-[#FAF6EC]">{m.value}</div>
                  </div>
                ))}
              </div>
              <p className="text-sm text-[#E3DCCB] leading-7">{creatorProfile.diagnosis}</p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
