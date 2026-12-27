import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, History, Sparkles, Undo2, X, Zap } from 'lucide-react';
import type { LivingEventSeed, ParticipantPersona } from '../engine/livingSeedEngine';

interface BoomerangVerdictBannerProps {
  seed: LivingEventSeed | null;
  persona?: ParticipantPersona | null;
  onResolveChoice: (seed: LivingEventSeed, brokeCycle: boolean) => void;
  onClose: () => void;
}

export function BoomerangVerdictBanner({
  seed,
  persona = null,
  onResolveChoice,
  onClose,
}: BoomerangVerdictBannerProps) {
  const [picked, setPicked] = useState<'repeat' | 'break' | null>(null);
  const [aiVoice, setAiVoice] = useState<string | null>(null);

  useEffect(() => {
    setPicked(null);
    setAiVoice(null);
    if (!seed) return;

    let cancelled = false;
    const lineageText = seed.lineageChain
      ? [
          seed.lineageChain.missingA ? `缺${seed.lineageChain.missingA}` : '',
          `养${seed.lineageChain.pathB}`,
          seed.lineageChain.mutantD ? `突变${seed.lineageChain.mutantD}` : '',
          seed.lineageChain.backlashA ? `反扑${seed.lineageChain.backlashA}` : '',
        ]
          .filter(Boolean)
          .join(' → ')
      : '';

    fetch('/api/seed-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personaName: persona?.name ?? '无名观测者',
        profession: persona?.profession ?? '自由探索者',
        motto: persona?.motto ?? '',
        seedTitle: seed.title,
        eventType: seed.backlashTriggered ? 'backlash' : seed.isMutantOffspring ? 'mutation' : 'bloom',
        lineageText,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { mode?: string; voice?: string | null } | null) => {
        if (!cancelled && data?.mode === 'llm_live' && data.voice) {
          setAiVoice(data.voice);
        }
      })
      .catch(() => {
        // Silent offline fallback
      });

    return () => {
      cancelled = true;
    };
  }, [seed?.id, persona?.name, persona?.profession, persona?.motto]);

  if (!seed) return null;

  const handlePick = (kind: 'repeat' | 'break') => {
    setPicked(kind);
    onResolveChoice(seed, kind === 'break');
  };

  const handleClose = () => {
    setPicked(null);
    onClose();
  };

  const isBacklash = Boolean(seed.backlashTriggered);

  return (
    <div
      data-testid="boomerang-verdict-banner"
      role="dialog"
      aria-modal="true"
      aria-label="因果回旋镖 · 当年种因与今日之果"
      className="fixed inset-0 z-50 bg-[#04070E]/88 flex items-center justify-center p-4"
    >
      <div
        className={`w-full max-w-2xl bg-[#0B101B] border-2 shadow-[0_28px_84px_rgba(0,0,0,0.9)] overflow-hidden ${
          isBacklash ? 'border-[#C084FC]' : 'border-[#D9B166]'
        }`}
      >
        <div
          className={`px-5 py-3 border-b flex items-center justify-between gap-2 ${
            isBacklash
              ? 'bg-[#1D102C] border-[#C084FC]/45'
              : 'bg-[#1A140B] border-[#D9B166]/40'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-mono text-[#FDE68A]">
            {isBacklash ? (
              <Undo2 className="w-4 h-4 text-[#C084FC]" />
            ) : (
              <History className="w-4 h-4 text-[#D9B166]" />
            )}
            <span>
              {isBacklash
                ? `演化反扑命中 A′ · ${seed.title}`
                : `因果回旋镖已命中 · ${seed.title}`}
            </span>
          </div>
          <button
            type="button"
            data-testid="boomerang-close-btn"
            onClick={handleClose}
            aria-label="关闭因果回旋镖"
            className="p-1 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Nonlinear Lineage Banner */}
          {seed.lineageChain && (
            <div className="p-2.5 bg-[#090D18] border border-[#C084FC]/35 text-[11px] font-mono flex flex-wrap items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#C084FC] shrink-0" />
              {seed.lineageChain.missingA && (
                <>
                  <span className="text-[#94A3B8] line-through">缺{seed.lineageChain.missingA}</span>
                  <span className="text-[#64748B]">→</span>
                </>
              )}
              <span className="text-[#99F6E4]">养{seed.lineageChain.pathB}</span>
              {seed.lineageChain.mutantD && (
                <>
                  <span className="text-[#C084FC]">⚡突变</span>
                  <span className="text-[#E9D5FF]">{seed.lineageChain.mutantD}</span>
                </>
              )}
              {seed.lineageChain.backlashA && (
                <>
                  <span className="text-[#FBBF24]">↩反扑</span>
                  <span className="text-[#FDE68A]">{seed.lineageChain.backlashA}</span>
                </>
              )}
            </div>
          )}

          {/* Side-by-side: Cause vs Fruit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 bg-[#080C15] border border-[#5EEAD4]/35 space-y-1">
              <div className="text-[10.5px] font-mono text-[#5EEAD4]">
                当年种下的因（E{seed.plantedEpoch}）
              </div>
              <p className="text-sm text-[#FAF6EC] leading-relaxed">
                {seed.originChoice}
              </p>
            </div>
            <div className="p-3.5 bg-[#201214] border border-[#D9533F]/60 space-y-1">
              <div className="text-[10.5px] font-mono text-[#FDA4AF]">
                N 年后的果 · {seed.futureFruitTitle}
              </div>
              <p className="text-sm text-[#FAF6EC] leading-relaxed">
                {seed.futureFruitDetail}
              </p>
            </div>
          </div>

          {aiVoice && (
            <div className="p-3 bg-[#171226] border border-[#C084FC]/45 text-xs text-[#F3E8FF] flex items-start gap-2 leading-relaxed">
              <Sparkles className="w-3.5 h-3.5 text-[#C084FC] shrink-0 mt-0.5" />
              <span>{aiVoice}</span>
            </div>
          )}

          <div className="p-3 bg-[#0E1525] border border-[#D9B166]/25 text-xs text-[#CBD5E1] leading-relaxed">
            <span className="font-mono text-[#D9B166] mr-1.5">[人类历史照妖镜]</span>
            {seed.historicalEcho}
          </div>

          {/* Deja Vu Trap */}
          <div className="p-4 bg-[#090D16] border border-[#FBBF24]/45 space-y-3">
            <div className="text-xs font-semibold text-[#FDE68A] flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-[#FBBF24] shrink-0" />
              <span>既视感陷阱：{seed.dejaVuTrap.prompt}</span>
            </div>

            {!picked ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-testid="boomerang-repeat-btn"
                  onClick={() => handlePick('repeat')}
                  className="p-3 text-left bg-[#281116] hover:bg-[#3A171E] border border-[#FB7185]/60 text-xs text-[#FFE4E6] cursor-pointer"
                >
                  <div className="font-mono text-[10px] text-[#FDA4AF] mb-1">
                    选项 A · 重复历史惯性
                  </div>
                  <div className="font-semibold">{seed.dejaVuTrap.repeatMistakeLabel}</div>
                </button>
                <button
                  type="button"
                  data-testid="boomerang-break-btn"
                  onClick={() => handlePick('break')}
                  className="p-3 text-left bg-[#0C2624] hover:bg-[#133B38] border border-[#5EEAD4]/60 text-xs text-[#CCFBF1] cursor-pointer"
                >
                  <div className="font-mono text-[10px] text-[#5EEAD4] mb-1">
                    选项 B · 打破因果轮回
                  </div>
                  <div className="font-semibold">{seed.dejaVuTrap.breakCycleLabel}</div>
                </button>
              </div>
            ) : (
              <div
                data-testid="boomerang-reveal"
                className={`p-3 border text-xs leading-relaxed flex items-start gap-2 ${
                  picked === 'break'
                    ? 'bg-[#0C2624] border-[#5EEAD4] text-[#CCFBF1]'
                    : 'bg-[#281116] border-[#FB7185] text-[#FFE4E6]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {picked === 'break'
                    ? seed.dejaVuTrap.breakCycleReveal
                    : seed.dejaVuTrap.repeatMistakeReveal}
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] text-xs font-bold cursor-pointer"
            >
              收下这份因果，继续演化
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
