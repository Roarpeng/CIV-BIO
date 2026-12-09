import { Eye, FlipHorizontal2, RotateCcw, Scale, X } from 'lucide-react';
import type { SpeculumMirrorReport } from '../scene/speculumMirrorModel';

interface SpeculumMirrorModalProps {
  open: boolean;
  report: SpeculumMirrorReport | null;
  onClose: () => void;
  onRestartRun: () => void;
}

export function SpeculumMirrorModal({
  open,
  report,
  onClose,
  onRestartRun,
}: SpeculumMirrorModalProps) {
  if (!open || !report) return null;

  const { worldArchive, creatorProfile } = report;

  return (
    <div
      data-testid="speculum-mirror-modal"
      role="dialog"
      aria-modal="true"
      aria-label="镜面翻转 · 双面终局报告"
      className="fixed inset-0 z-50 bg-[#050810]/90 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-5xl bg-[#0B101B] border border-[#D9B166]/45 shadow-[0_32px_96px_rgba(0,0,0,0.85)] overflow-hidden my-auto">
        {/* Top Mirror Seam Header */}
        <div className="px-6 py-4 bg-[#101726] border-b border-[#D9B166]/25 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs text-[#D9B166]">
            <FlipHorizontal2 className="w-4 h-4" />
            <span className="font-mono tracking-[0.18em] uppercase">SPECULUM · 镜面翻转</span>
            <span aria-hidden="true" className="text-[#64748B]">·</span>
            <span className="text-[#CBD5E1]">无胜利或失败评分，只有存在本身与你的倒影</span>
          </div>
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

        {/* Dual-Mirror Split Body */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#D9B166]/28">
          {/* LEFT PAGE: 《异界存在志》 (De-nailed World Natural History) */}
          <section className="p-6 sm:p-7 space-y-5 bg-[#0C121E]">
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

            {/* Existential Trilemma Bars */}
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
                <div
                  className="bg-[#D9B166]"
                  style={{ width: `${worldArchive.trilemma.sur}%` }}
                />
                <div
                  className="bg-[#D9533F]"
                  style={{ width: `${worldArchive.trilemma.exp}%` }}
                />
                <div
                  className="bg-[#2E9B87]"
                  style={{ width: `${worldArchive.trilemma.sym}%` }}
                />
              </div>
            </div>

            {/* L3 Meso-Power Reality */}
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

            {/* Serene De-nailed Epitaph */}
            <div className="pt-4 border-t border-[#F4EFE3]/10">
              <p
                className="text-sm text-[#E7E0CE] leading-7"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {worldArchive.epitaph}
              </p>
            </div>
          </section>

          {/* RIGHT PAGE: 《造物主镜像侧写》 (Telemetry-Driven Player Mirror) */}
          <section className="p-6 sm:p-7 space-y-5 bg-[#101420]" data-testid="creator-mirror-profile">
            <div>
              <div className="text-[11px] font-mono tracking-[0.16em] text-[#F59E0B] uppercase flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                <span>右页 · 造物主镜像侧写（基于本局真实行为遥测）</span>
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

            {/* 4 Real Telemetry Evidence Numbers */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#F4EFE3]/10">
              {creatorProfile.evidenceMetrics.map((m) => (
                <div
                  key={m.label}
                  className="p-3 bg-[#0A0E17] border border-[#D9B166]/20"
                >
                  <div className="text-[11px] text-[#94A3B8]">{m.label}</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-[#FAF6EC]">
                    {m.value}
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#7D899E] leading-snug">{m.hint}</div>
                </div>
              ))}
            </div>

            {/* Sharp Non-Preachy Diagnosis */}
            <div className="space-y-3 pt-2">
              <p className="text-sm text-[#E3DCCB] leading-7">{creatorProfile.diagnosis}</p>
            </div>

            {/* Piercing Closing Mirror Question */}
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

        {/* Footer Actions */}
        <div className="px-6 py-3.5 bg-[#080C14] border-t border-[#D9B166]/20 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#94A3B8]">
            每一把伸向世界的锤子，最终都会照见握锤者的模样。
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onClose();
              }}
              className="px-4 py-2 text-xs text-[#CBD5E1] hover:text-[#FAF6EC] border border-[#F4EFE3]/18 hover:border-[#D9B166]/55 transition-colors cursor-pointer"
            >
              回到沙盘继续观察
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
              <span>开启新一轮镜像实验</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
