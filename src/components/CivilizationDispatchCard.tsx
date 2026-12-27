import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Flame, MailWarning, MoveHorizontal, Sparkles, X, Zap } from 'lucide-react';
import type { CivilizationDispatch, DispatchChoice } from '../game/chaosFunEngine';
import { soundFx } from '../utils/soundFx';

interface CivilizationDispatchCardProps {
  open: boolean;
  dispatch: CivilizationDispatch | null;
  resolvedChoice: DispatchChoice | null;
  combo: number;
  trialMode?: boolean;
  onChoose: (choice: DispatchChoice) => void;
  onNextDispatch: () => void;
  onClose: () => void;
}

const SWIPE_THRESHOLD = 82;

export function CivilizationDispatchCard({
  open,
  dispatch,
  resolvedChoice,
  combo,
  trialMode = false,
  onChoose,
  onNextDispatch,
  onClose,
}: CivilizationDispatchCardProps) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);

  useEffect(() => {
    setDragX(0);
    setIsDragging(false);
    startXRef.current = null;
  }, [dispatch?.id, open, resolvedChoice]);

  useEffect(() => {
    if (!open || !dispatch || resolvedChoice) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        e.preventDefault();
        soundFx.playCardSwipe('left');
        onChoose(dispatch.choices[0]);
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        e.preventDefault();
        soundFx.playCardSwipe('right');
        onChoose(dispatch.choices[1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, dispatch, resolvedChoice, onChoose]);

  if (!open || !dispatch) return null;

  const [leftChoice, rightChoice] = dispatch.choices;
  const tiltDeg = Math.max(-11, Math.min(11, dragX / 16));
  const leftOpacity = dragX < -18 ? Math.min(1, (-dragX - 18) / 68) : 0;
  const rightOpacity = dragX > 18 ? Math.min(1, (dragX - 18) / 68) : 0;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (resolvedChoice) return;
    if ((e.target as HTMLElement).closest('button')) return;
    startXRef.current = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null || resolvedChoice) return;
    setDragX(e.clientX - startXRef.current);
  };

  const handlePointerUp = () => {
    if (!isDragging || resolvedChoice) return;
    setIsDragging(false);
    if (dragX <= -SWIPE_THRESHOLD) {
      soundFx.playCardSwipe('left');
      onChoose(leftChoice);
    } else if (dragX >= SWIPE_THRESHOLD) {
      soundFx.playCardSwipe('right');
      onChoose(rightChoice);
    }
    setDragX(0);
    startXRef.current = null;
  };

  const pickWithSfx = (choice: DispatchChoice, dir: 'left' | 'right') => {
    soundFx.playCardSwipe(dir);
    onChoose(choice);
  };

  return (
    <div
      data-testid="dispatch-card-modal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#060912]/78 px-4 py-6 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="文明急件批阅"
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          transform: resolvedChoice
            ? undefined
            : `translateX(${dragX}px) rotate(${tiltDeg}deg)`,
          transition: isDragging ? 'none' : 'transform 180ms ease-out',
        }}
        className={`relative w-full max-w-[560px] bg-[#0B1120] border border-[#D9B166]/68 shadow-[0_26px_70px_rgba(0,0,0,0.85)] overflow-hidden ${
          !resolvedChoice ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        {/* Reigns-style Tilted Decision Stamps while dragging */}
        {!resolvedChoice && leftOpacity > 0 && (
          <div
            style={{ opacity: leftOpacity, transform: 'rotate(-14deg)' }}
            className="pointer-events-none absolute top-14 left-5 z-20 px-3 py-1 border-2 border-[#F59E0B] bg-[#1F1205]/92 text-[#FCD34D] font-mono text-sm font-bold tracking-wider"
          >
            ← {leftChoice.tag}
          </div>
        )}
        {!resolvedChoice && rightOpacity > 0 && (
          <div
            style={{ opacity: rightOpacity, transform: 'rotate(14deg)' }}
            className="pointer-events-none absolute top-14 right-5 z-20 px-3 py-1 border-2 border-[#5EEAD4] bg-[#072124]/92 text-[#99F6E4] font-mono text-sm font-bold tracking-wider"
          >
            {rightChoice.tag} →
          </div>
        )}

        {/* Top Accent Strip */}
        <div className="h-1.5 w-full" style={{ backgroundColor: dispatch.accentHex }} />

        {/* Sender Header */}
        <div className="px-5 pt-4 pb-3 border-b border-[#F4EFE3]/12 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-10 h-10 shrink-0 border flex items-center justify-center bg-[#10192E]"
              style={{ borderColor: `${dispatch.accentHex}88`, color: dispatch.accentHex }}
            >
              <MailWarning className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                <span style={{ color: dispatch.accentHex }}>{dispatch.urgencyTag}</span>
                <span className="opacity-40">·</span>
                <span className="text-[#CBD5E1]">{dispatch.senderRole}</span>
                <span className="text-[#94A3B8]">（{dispatch.senderName}）</span>
              </div>
              <h2
                className="mt-1 text-lg sm:text-xl font-semibold text-[#FAF6EC] leading-snug"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {dispatch.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            data-testid="dispatch-close-btn"
            onClick={onClose}
            aria-label="关闭文明急件"
            className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Petition Body */}
        <div className="px-5 py-4">
          <p className="text-sm sm:text-[15px] text-[#E6ECF5] leading-relaxed">{dispatch.body}</p>

          {!resolvedChoice ? (
            <>
              <div className="mt-3 flex items-center justify-center gap-1.5 text-[10.5px] font-mono text-[#94A3B8]">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#D9B166]" />
                <span>左右拖拽卡牌倾斜盖章 · 或按 [A] / [D] 瞬间拍板</span>
              </div>

              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { choice: leftChoice, testId: 'dispatch-choice-left', dir: 'left' as const, keyLabel: 'A' },
                  { choice: rightChoice, testId: 'dispatch-choice-right', dir: 'right' as const, keyLabel: 'D' },
                ].map(({ choice, testId, dir, keyLabel }) => {
                  const isRadical = choice.stance === 'radical';
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      data-testid={testId}
                      onClick={() => pickWithSfx(choice, dir)}
                      className={`group text-left p-3.5 border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                        isRadical
                          ? 'bg-[#171119] hover:bg-[#231624] border-[#F59E0B]/45 hover:border-[#F59E0B]'
                          : 'bg-[#0F1B26] hover:bg-[#152838] border-[#5EEAD4]/40 hover:border-[#5EEAD4]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10.5px] font-mono px-1.5 py-0.5 border ${
                              isRadical
                                ? 'text-[#FCD34D] border-[#F59E0B]/40 bg-[#291B0C]'
                                : 'text-[#99F6E4] border-[#5EEAD4]/40 bg-[#0D262A]'
                            }`}
                          >
                            [{keyLabel}] {choice.tag}
                          </span>
                          <Zap
                            className={`w-3.5 h-3.5 opacity-60 group-hover:opacity-100 ${
                              isRadical ? 'text-[#F59E0B]' : 'text-[#5EEAD4]'
                            }`}
                          />
                        </div>
                        <div className="mt-2 text-sm font-semibold text-[#FAF6EC] leading-snug">
                          {choice.label}
                        </div>
                      </div>
                      <div className="text-[11px] font-mono text-[#94A3B8] pt-2 border-t border-[#F4EFE3]/10">
                        {choice.previewEffect}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div
              data-testid="dispatch-consequence-box"
              className="mt-5 p-4 bg-[#101B2E] border border-[#D9B166]/65"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-mono text-[#5EEAD4]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>盖章生效 · {resolvedChoice.tag}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="text-[#FDE68A] font-semibold">
                    +{resolvedChoice.scoreDelta} 混沌积分
                  </span>
                  {combo > 1 && (
                    <span className="inline-flex items-center gap-0.5 text-[#FB923C]">
                      <Flame className="w-3.5 h-3.5" />
                      {combo}x
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-2.5 text-sm text-[#FAF6EC] leading-relaxed">
                {resolvedChoice.consequenceLine}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 border border-[#F4EFE3]/20 hover:border-[#F4EFE3]/45 text-xs text-[#CBD5E1] hover:text-[#FAF6EC] transition-colors cursor-pointer"
                >
                  {trialMode ? '返回推进下一纪元' : '回到孤岛看变化'}
                </button>
                <button
                  type="button"
                  data-testid="dispatch-next-btn"
                  onClick={onNextDispatch}
                  className="px-4 py-2 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>再拍下一张牌</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
