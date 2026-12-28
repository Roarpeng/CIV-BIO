import { useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Compass,
  Gavel,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { BowlSkyEpiphany, BowlSkyStoryState } from '../engine/bowlSkyStoryEngine';

interface BowlSkyTheaterOverlayProps {
  mode: 'intro' | 'epiphany';
  state?: BowlSkyStoryState | null;
  epiphany?: BowlSkyEpiphany | null;
  epiphanyLiveReply?: { descendantReply: string; mirrorReflection: string } | null;
  epiphanyBusy?: boolean;
  onClose?: () => void;
  onBegin?: (input: { playerName: string; playerRole: string; playerMotto: string }) => void;
  onSubmitClosing?: (closingStatement: string) => void;
  onRewindAct?: (targetAct: 2 | 3) => void;
  onUnlockSandbox?: () => void;
  onOpenVerdictPoster?: () => void;
}

export function BowlSkyTheaterOverlay({
  mode,
  state,
  epiphany,
  epiphanyLiveReply,
  epiphanyBusy = false,
  onClose,
  onBegin,
  onSubmitClosing,
  onRewindAct,
  onUnlockSandbox,
  onOpenVerdictPoster,
}: BowlSkyTheaterOverlayProps) {
  const [playerName, setPlayerName] = useState('沈元');
  const [playerRole, setPlayerRole] = useState('掌灶人');
  const [playerMotto, setPlayerMotto] = useState('先活过今晚再说');
  const [closingInput, setClosingInput] = useState('');

  if (mode === 'intro') {
    const surname = (playerName.trim() || '沈元').slice(0, 1);
    const handleStart = (e: React.FormEvent) => {
      e.preventDefault();
      onBegin?.({
        playerName: playerName.trim() || '沈元',
        playerRole: playerRole.trim() || '掌灶人',
        playerMotto: playerMotto.trim() || '先活过今晚再说',
      });
    };

    return (
      <div
        data-testid="bowl-sky-intro-modal"
        className="fixed inset-0 z-40 bg-[#050810]/78 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <form
          onSubmit={handleStart}
          className="relative w-full max-w-[540px] bg-[#090F1C]/97 border border-[#D9B166]/65 p-6 shadow-[0_28px_90px_rgba(0,0,0,0.88)] space-y-4"
        >
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭开场"
              className="absolute top-4 right-4 text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#1B1509] border border-[#D9B166]/45 text-[10.5px] font-mono text-[#FDE68A]">
              <BookOpen className="w-3 h-3" />
              <span>五幕旗舰主线 · 局中人视角 · 120 年传承</span>
            </div>
            <h2
              className="mt-2.5 text-3xl font-semibold tracking-[0.06em] text-[#FAF6EC]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              《碗口大的天》
            </h2>
            <p className="mt-2 text-sm text-[#DCE3EF] leading-relaxed">
              暴雪封死河岸。今夜窑底结出了一块既不能盛水、又耗费三倍木柴的半透明晶渣。
              墙根排水缝里，有一撮没人正眼看过的湿青苔正在冒着热气。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-mono text-[#FDE68A]">你的初代姓名</span>
              <input
                type="text"
                maxLength={6}
                data-testid="bowl-sky-name-input"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full px-3 py-2 bg-[#060A13] border border-[#D9B166]/40 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-mono text-[#FDE68A]">你在河岸窑场的身份</span>
              <input
                type="text"
                maxLength={12}
                data-testid="bowl-sky-role-input"
                value={playerRole}
                onChange={(e) => setPlayerRole(e.target.value)}
                className="w-full px-3 py-2 bg-[#060A13] border border-[#D9B166]/40 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-mono text-[#5EEAD4]">
              你的保命口头禅（将在 90 年后的第四幕原话回响）
            </span>
            <input
              type="text"
              maxLength={32}
              data-testid="bowl-sky-motto-input"
              value={playerMotto}
              onChange={(e) => setPlayerMotto(e.target.value)}
              className="w-full px-3 py-2 bg-[#060A13] border border-[#5EEAD4]/45 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
            />
          </label>

          <div className="px-3 py-2 bg-[#0C1426] border-l-2 border-[#D9B166] text-[11.5px] text-[#CBD5E1] font-mono">
            五代接力：{playerName.trim() || '沈元'} → {surname}青 → {surname}明 → {surname}渡 → {surname}余
          </div>

          <button
            type="submit"
            data-testid="bowl-sky-begin-btn"
            className="w-full py-3 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-sm tracking-[0.04em] cursor-pointer shadow-[0_12px_32px_rgba(217,177,102,0.28)]"
          >
            走进寒冬陶窑 · 第一幕
          </button>
        </form>
      </div>
    );
  }

  if (!epiphany || !state) return null;

  const verdictTone =
    epiphany.verdict === 'breakthrough'
      ? {
          border: 'border-[#5EEAD4]/70',
          badgeBg: 'bg-[#0C2B28] text-[#99F6E4] border-[#5EEAD4]/55',
          titleColor: 'text-[#99F6E4]',
        }
      : epiphany.verdict === 'austere_defiance'
        ? {
            border: 'border-[#D9B166]/70',
            badgeBg: 'bg-[#261D0B] text-[#FDE68A] border-[#D9B166]/55',
            titleColor: 'text-[#FDE68A]',
          }
        : {
            border: 'border-[#FB7185]/70',
            badgeBg: 'bg-[#2A1118] text-[#FECDD3] border-[#FB7185]/55',
            titleColor: 'text-[#FECDD3]',
          };

  const shownDescendantWords =
    epiphanyLiveReply?.descendantReply || epiphany.descendantWords;
  const shownMirrorReflection =
    epiphanyLiveReply?.mirrorReflection || epiphany.mirrorReflection;

  const handleClosingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = closingInput.trim();
    if (!cleaned || epiphanyBusy || !onSubmitClosing) return;
    onSubmitClosing(cleaned);
    setClosingInput('');
  };

  return (
    <div
      data-testid="bowl-sky-epiphany-panel"
      className={`fixed inset-x-0 bottom-0 z-40 max-h-[48vh] overflow-y-auto bg-[#070B14]/95 backdrop-blur-xs border-t ${verdictTone.border} shadow-[0_-22px_70px_rgba(0,0,0,0.88)]`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3.5 space-y-3">
        {/* Dual-Island Top Comparison Legend & Verdict Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4EFE3]/12 pb-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className={`px-2 py-0.5 border text-[10.5px] font-mono shrink-0 ${verdictTone.badgeBg}`}>
              第五幕 · 双岛照见
            </span>
            <h3
              className={`text-lg sm:text-xl font-semibold tracking-[0.03em] ${verdictTone.titleColor}`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {epiphany.verdictTitle}
            </h3>
            <span className="text-[11px] text-[#CBD5E1] hidden sm:inline">
              — {epiphany.verdictSubtitle}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[10.5px] font-mono text-[#E2E8F0] bg-[#0D1526] border border-[#F4EFE3]/14 px-2.5 py-1">
            <span className="text-[#FDA4AF]">◀ 0 号现实地球</span>
            <ArrowLeftRight className="w-3 h-3 text-[#D9B166]" />
            <span className="text-[#5EEAD4]">你的镜像城邦 ▶</span>
          </div>
        </div>

        {/* Core Controlling Idea Callout */}
        <div
          data-testid="bowl-sky-controlling-idea"
          className="px-3 py-2 bg-[#0D1526]/95 border-l-2 border-[#D9B166] text-xs sm:text-[13px] text-[#FDE68A] leading-snug"
        >
          {epiphany.controllingIdea}
        </div>

        {/* 2-Column Compact Body: 5-Act Memoir vs Descendant Live Dialogue */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Left: 4-Decision Memoir Strip */}
          <div className="lg:col-span-5 space-y-1.5">
            <div className="text-[10.5px] font-mono text-[#94A3B8]">
              120 年因果回望 · {epiphany.mossJourneyNote}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {epiphany.memoirLines.map((line) => (
                <div
                  key={line.act}
                  className="px-2 py-1.5 bg-[#0C1322] border border-[#F4EFE3]/10 text-[10.5px] leading-snug"
                >
                  <div className="flex items-center justify-between gap-1 font-mono text-[9.5px]">
                    <span className="text-[#FDE68A]">
                      第{line.act}幕 · {line.protagonist}
                    </span>
                    <span className="text-[#5EEAD4]">{line.mossTag}</span>
                  </div>
                  <div className="text-[#E2E8F0] mt-0.5 line-clamp-1">{line.decision}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 5th-Gen Descendant Speech + Closing Input */}
          <div className="lg:col-span-7 bg-[#0B1220] border border-[#5EEAD4]/28 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono">
              <span className="text-[#99F6E4]">
                第五代后人 · {epiphany.descendantName} 的来信
              </span>
              {epiphanyLiveReply && (
                <span
                  data-testid="epiphany-live-reply-badge"
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#0D2523] border border-[#5EEAD4]/55 text-[#99F6E4] text-[9.5px]"
                >
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>本地导演实时回信</span>
                </span>
              )}
            </div>
            <p
              data-testid="epiphany-descendant-words"
              className="text-xs text-[#FAF6EC] leading-relaxed"
            >
              「{shownDescendantWords}」
            </p>
            <p className="text-[11px] text-[#94A3B8] leading-snug">
              {shownMirrorReflection}
            </p>

            {onSubmitClosing && (
              <form onSubmit={handleClosingSubmit} className="flex gap-1.5 pt-0.5">
                <input
                  type="text"
                  maxLength={80}
                  data-testid="epiphany-closing-input"
                  value={closingInput}
                  onChange={(e) => setClosingInput(e.target.value)}
                  placeholder={`对 120 年后的${epiphany.descendantName}说最后一句话…`}
                  className="flex-1 min-w-0 px-2.5 py-1.5 bg-[#060A13] border border-[#5EEAD4]/40 text-xs text-[#FAF6EC] placeholder-[#64748B] focus:outline-none focus:border-[#5EEAD4]"
                />
                <button
                  type="submit"
                  data-testid="epiphany-closing-submit"
                  disabled={epiphanyBusy || !closingInput.trim()}
                  className="px-3 py-1.5 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-bold text-xs flex items-center gap-1 cursor-pointer disabled:opacity-45 shrink-0"
                >
                  <Send className="w-3 h-3" />
                  <span>{epiphanyBusy ? '回信中…' : '寄给后人'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-2">
            {onRewindAct && (
              <>
                <button
                  type="button"
                  data-testid="epiphany-rewind-act2-btn"
                  onClick={() => onRewindAct(2)}
                  className="px-3 py-1.5 bg-[#1B1509] hover:bg-[#2B200B] border border-[#D9B166]/60 text-[#FDE68A] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>回到第二幕 · 重选那捧青苔</span>
                </button>
                <button
                  type="button"
                  data-testid="epiphany-rewind-act3-btn"
                  onClick={() => onRewindAct(3)}
                  className="px-3 py-1.5 bg-[#11192A] hover:bg-[#1B2844] border border-[#F4EFE3]/20 text-[#E2E8F0] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  <span>回到第三幕 · 重看碗口大的天</span>
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenVerdictPoster && (
              <button
                type="button"
                data-testid="epiphany-open-verdict-btn"
                onClick={onOpenVerdictPoster}
                className="px-3 py-1.5 bg-[#12192A] hover:bg-[#1C2842] border border-[#D9B166]/45 text-[#FDE68A] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Gavel className="w-3.5 h-3.5" />
                <span>打开终局判决书</span>
              </button>
            )}
            {onUnlockSandbox && (
              <button
                type="button"
                data-testid="epiphany-unlock-sandbox-btn"
                onClick={onUnlockSandbox}
                className="px-3.5 py-1.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>解锁自由追问沙盘</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
