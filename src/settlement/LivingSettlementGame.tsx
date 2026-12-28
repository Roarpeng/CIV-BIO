import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  FastForward,
  Flame,
  MessageSquare,
  RotateCcw,
  Send,
  Settings,
  Snowflake,
  Sparkles,
  Trees,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BOWL_SKY_CONTROLLING_IDEA } from '../engine/bowlSkyStoryEngine';
import {
  callFinalStoryEpiphany,
  callSettlementCitizenVoice,
  type AppUserSettings,
} from '../services/saveSystem';
import { soundFx } from '../utils/soundFx';
import { IsometricSettlementCanvas } from './IsometricSettlementCanvas';
import {
  BUILD_TOOLS,
  GRID_SIZE,
  advanceSettlementGeneration,
  applySettlementTool,
  buildSettlementEpiphany,
  createEarth0ShowcaseState,
  createInitialSettlementState,
  getSettlementLeaderName,
  getTileHoverLabel,
  isToolAvailable,
  rewindSettlementToGeneration,
  stepSettlementTick,
  type BuildToolId,
  type SettlementState,
} from './settlementEngine';

interface LivingSettlementGameProps {
  userSettings: AppUserSettings;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenLegacySandbox: () => void;
}

export function LivingSettlementGame({
  userSettings,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
  onOpenLegacySandbox,
}: LivingSettlementGameProps) {
  const [started, setStarted] = useState(false);
  const [introName, setIntroName] = useState('沈元');
  const [introRole, setIntroRole] = useState('掌灶人');
  const [introMotto, setIntroMotto] = useState('先活过今晚再说');

  const stateRef = useRef<SettlementState>(
    createInitialSettlementState({ playerName: '沈元', playerRole: '掌灶人', playerMotto: '先活过今晚再说' }),
  );
  const earth0Ref = useRef<SettlementState>(createEarth0ShowcaseState());

  const [activeTool, setActiveTool] = useState<BuildToolId>('clay_vault');
  const [selectedCitizenId, setSelectedCitizenId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);

  const [epiphanyLiveReply, setEpiphanyLiveReply] = useState<{
    descendantReply: string;
    mirrorReflection: string;
  } | null>(null);
  const [closingInput, setClosingInput] = useState('');
  const [closingBusy, setClosingBusy] = useState(false);
  const [epiphanyCollapsed, setEpiphanyCollapsed] = useState(false);

  const [, setHudTick] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const flashToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3600);
  }, []);

  // Main 60fps simulation tick loop
  useEffect(() => {
    let lastMs = performance.now();
    let hudAcc = 0;
    let rafId = 0;
    let prevMutationD = stateRef.current.mossUnlockedMutationD;
    let prevXiaoheSpoke = stateRef.current.xiaoheSpoke;

    const loop = (nowMs: number) => {
      const dt = Math.min(0.08, (nowMs - lastMs) / 1000);
      lastMs = nowMs;

      stepSettlementTick(stateRef.current, dt);
      stepSettlementTick(earth0Ref.current, dt * 0.45);

      if (!prevMutationD && stateRef.current.mossUnlockedMutationD) {
        prevMutationD = true;
        soundFx.playMutation();
        flashToast('夜里墙缝湿苔突然绽放冷绿荧光，已解锁「发光叶膜穹顶」！');
        setActiveTool('bio_leaf_dome');
      }
      if (!prevXiaoheSpoke && stateRef.current.xiaoheSpoke) {
        prevXiaoheSpoke = true;
        if (!stateRef.current.mossUnlockedMutationD) {
          flashToast('小禾仰着头问：「爹，外面的天，本来就只有碗口大吗？」');
        }
      }

      hudAcc += dt;
      if (hudAcc >= 0.2) {
        hudAcc = 0;
        setHudTick((v) => v + 1);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [flashToast]);

  // Number hotkeys 0..7 & X
  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toUpperCase();
      const matched = BUILD_TOOLS.find((t) => t.hotkey === k);
      if (matched && isToolAvailable(stateRef.current, matched.id)) {
        setActiveTool(matched.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started]);

  const handleStart = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      stateRef.current = createInitialSettlementState({
        playerName: introName,
        playerRole: introRole,
        playerMotto: introMotto,
      });
      setStarted(true);
      setActiveTool('clay_vault');
      setSelectedCitizenId(null);
      setEpiphanyLiveReply(null);
      setEpiphanyCollapsed(false);
      soundFx.setAmbientActive(soundEnabled);
      soundFx.playEpochAdvance(1);
      flashToast('暴雪封门——先在火窑旁砌几座厚壁陶拱保温，别让乡亲冻僵');
      setHudTick((v) => v + 1);
    },
    [introName, introRole, introMotto, soundEnabled, flashToast],
  );

  const handleTileAction = useCallback(
    (x: number, y: number, tool: BuildToolId) => {
      const res = applySettlementTool(stateRef.current, x, y, tool);
      if (res.ok) {
        if (tool === 'bio_leaf_dome') {
          soundFx.playMutation();
        } else if (tool === 'demolish') {
          soundFx.playGavelStrike();
        } else if (tool === 'lime_brush') {
          soundFx.playToggle(true);
        } else {
          soundFx.playScaleNote(tool === 'sky_corridor' ? 0.72 : 0.35, 'click');
        }
        setHudTick((v) => v + 1);
      } else if (res.reason) {
        flashToast(res.reason);
      }
    },
    [flashToast],
  );

  const handleAdvanceGeneration = useCallback(() => {
    const st = stateRef.current;
    if (st.generation >= 5) {
      setEpiphanyCollapsed(false);
      return;
    }
    advanceSettlementGeneration(st);
    soundFx.playEpochAdvance(st.generation);
    setSelectedCitizenId(null);
    if (st.generation === 2) {
      setActiveTool('lime_brush');
      flashToast('30 年后 · 昔日陶拱已固化为老城砖。巡查官递来了「生石灰刷」');
    } else if (st.generation === 3) {
      setActiveTool('inspect');
      flashToast('60 年后 · 7 岁的小禾长大了，去看看她头顶的天有多大');
    } else if (st.generation === 4) {
      setActiveTool('demolish');
      flashToast(`90 年后 · A′ 商团闯进广场立下施工桩，搬出了「${st.playerMotto}」`);
    } else if (st.generation === 5) {
      setEpiphanyCollapsed(false);
      setEpiphanyLiveReply(null);
      flashToast('120 年已至 · 左侧 0 号地球，右侧你亲手建出的城邦');
    }
    setHudTick((v) => v + 1);
  }, [flashToast]);

  const handleRewindGen = useCallback(
    (targetGen: 2 | 3) => {
      if (rewindSettlementToGeneration(stateRef.current, targetGen)) {
        setEpiphanyLiveReply(null);
        setEpiphanyCollapsed(false);
        setSelectedCitizenId(null);
        setActiveTool(targetGen === 2 ? 'lime_brush' : 'inspect');
        soundFx.playEpochAdvance(targetGen);
        flashToast(
          targetGen === 2
            ? '已回到第二代 · 这次你可以决定是否留住墙缝里的湿苔'
            : '已回到第三代 · 重新看看小禾眼里的天空',
        );
        setHudTick((v) => v + 1);
      }
    },
    [flashToast],
  );

  const st = stateRef.current;
  const availableTools = useMemo(
    () => BUILD_TOOLS.filter((t) => isToolAvailable(st, t.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [st.generation, st.mossUnlockedMutationD, st.aPrimeStakePlaced],
  );

  const selectedCitizen = useMemo(
    () => st.citizens.find((c) => c.id === selectedCitizenId) ?? null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [st.citizens, selectedCitizenId],
  );

  const epiphany = useMemo(
    () => (st.generation === 5 ? buildSettlementEpiphany(st) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [st.generation, st.vaultCount, st.leafDomeCount, st.mossUnlockedMutationD, st.mossEverPurgedAll, st.aPrimeAccepted, st.aPrimeDemolished, st.citySkyRatio],
  );

  const handleAskCitizen = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedCitizen || chatBusy) return;
      const msg = chatInput.trim();
      setChatInput('');
      const gx = Math.max(0, Math.min(GRID_SIZE - 1, Math.round(selectedCitizen.x)));
      const gy = Math.max(0, Math.min(GRID_SIZE - 1, Math.round(selectedCitizen.y)));
      const tile = st.tiles[gy][gx];
      const fallback = `${selectedCitizen.thought}`;

      if (!userSettings.customAiBaseUrl) {
        selectedCitizen.bubbleText = fallback;
        selectedCitizen.bubbleUntilSec = st.totalElapsedSec + 6.5;
        selectedCitizen.bubbleTone = selectedCitizen.warmth < 35 ? 'cold' : 'normal';
        setHudTick((v) => v + 1);
        return;
      }

      setChatBusy(true);
      try {
        const res = await callSettlementCitizenVoice(userSettings, {
          citizenName: selectedCitizen.name,
          citizenRole: selectedCitizen.role,
          warmth: Math.round(selectedCitizen.warmth),
          mood: Math.round(selectedCitizen.mood),
          standingTileLabel: getTileHoverLabel(tile, st.mossUnlockedMutationD),
          generation: st.generation,
          playerMotto: st.playerMotto,
          citySkyPct: Math.round(st.citySkyRatio * 100),
          mutationDActive: st.mossUnlockedMutationD,
          playerMessage: msg || undefined,
        });
        selectedCitizen.bubbleText = res?.line || fallback;
        selectedCitizen.bubbleUntilSec = st.totalElapsedSec + 8;
        selectedCitizen.bubbleTone = st.mossUnlockedMutationD ? 'wonder' : 'normal';
      } finally {
        setChatBusy(false);
        setHudTick((v) => v + 1);
      }
    },
    [selectedCitizen, chatBusy, chatInput, st, userSettings],
  );

  const handleSubmitClosing = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const text = closingInput.trim();
      if (!text || closingBusy || !epiphany) return;
      st.closingStatement = text;
      setClosingInput('');

      if (!userSettings.customAiBaseUrl) {
        setEpiphanyLiveReply({
          descendantReply: `${st.playerName}，我听见你的话了：「${text}」。${epiphany.descendantWords}`,
          mirrorReflection: epiphany.verdictSubtitle,
        });
        return;
      }

      setClosingBusy(true);
      try {
        const res = await callFinalStoryEpiphany(userSettings, {
          storyTitle: '碗口大的天',
          controllingIdea: BOWL_SKY_CONTROLLING_IDEA,
          playerName: st.playerName,
          playerRole: st.playerRole,
          playerMotto: st.playerMotto,
          descendantName: epiphany.descendantName,
          verdictTitle: epiphany.verdictTitle,
          mossStatus: st.mossUnlockedMutationD
            ? '爆发突变 D（发光叶膜）'
            : st.mossEverPurgedAll
              ? '第二代被生石灰刷净'
              : '残存未爆发',
          closingStatement: text,
          memoirSummary: epiphany.stats.map((item) => `${item.label}: ${item.value}`),
          locale: 'zh',
        });
        if (res) {
          setEpiphanyLiveReply(res);
        } else {
          setEpiphanyLiveReply({
            descendantReply: `${st.playerName}，我听见你的话了：「${text}」。${epiphany.descendantWords}`,
            mirrorReflection: epiphany.verdictSubtitle,
          });
        }
      } finally {
        setClosingBusy(false);
      }
    },
    [closingInput, closingBusy, epiphany, st, userSettings],
  );

  const surname = (introName.trim() || '沈元').slice(0, 1);

  return (
    <div className="fixed inset-0 bg-[#050810] text-[#FAF6EC] overflow-hidden font-sans">
      {/* FULL-SCREEN 60FPS 2.5D ISOMETRIC LIVING SETTLEMENT CANVAS */}
      <IsometricSettlementCanvas
        stateRef={stateRef}
        earth0Ref={earth0Ref}
        activeTool={activeTool}
        selectedCitizenId={selectedCitizenId}
        interactive={started}
        onTileAction={handleTileAction}
        onSelectCitizen={(id) => setSelectedCitizenId(id)}
      />

      {/* CLEAN ZERO-NOISE ENTRY OVERLAY */}
      {!started && (
        <div
          data-testid="settlement-intro-overlay"
          className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#050810]/52"
        >
          <form
            onSubmit={handleStart}
            className="w-full max-w-[460px] bg-[#080D18]/92 backdrop-blur-xs border border-[#D9B166]/65 p-6 shadow-[0_28px_90px_rgba(0,0,0,0.88)] space-y-4"
          >
            <div>
              <h1
                className="text-3xl sm:text-4xl font-semibold tracking-[0.06em] text-[#FAF6EC]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                《碗口大的天》
              </h1>
              <p className="mt-2 text-sm text-[#DCE3EF] leading-relaxed">
                暴雪封死河岸。你必须亲手在雪地上砌起陶窑与厚墙熬过寒冬。
                五代人之后，回头看看自己亲手留下的天空还剩多大。
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[11px] font-mono text-[#FDE68A]">初代姓名</span>
                <input
                  id="settlement-name-input"
                  name="playerName"
                  data-testid="settlement-name-input"
                  maxLength={6}
                  value={introName}
                  onChange={(e) => setIntroName(e.target.value)}
                  className="w-full px-2.5 py-2 bg-[#060A13] border border-[#D9B166]/40 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-mono text-[#FDE68A]">身份</span>
                <input
                  id="settlement-role-input"
                  name="playerRole"
                  data-testid="settlement-role-input"
                  maxLength={12}
                  value={introRole}
                  onChange={(e) => setIntroRole(e.target.value)}
                  className="w-full px-2.5 py-2 bg-[#060A13] border border-[#D9B166]/40 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] font-mono text-[#5EEAD4]">
                你的保命口头禅
              </span>
              <input
                id="settlement-motto-input"
                name="playerMotto"
                data-testid="settlement-motto-input"
                maxLength={28}
                value={introMotto}
                onChange={(e) => setIntroMotto(e.target.value)}
                className="w-full px-2.5 py-2 bg-[#060A13] border border-[#5EEAD4]/40 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
              />
            </label>

            <div className="text-[11px] font-mono text-[#94A3B8]">
              五代传承：{introName.trim() || '沈元'} → {surname}青 → {surname}明 → {surname}渡 → {surname}余
            </div>

            <button
              type="submit"
              data-testid="settlement-start-btn"
              className="w-full py-3 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-sm tracking-[0.05em] flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_32px_rgba(217,177,102,0.28)]"
            >
              <Flame className="w-4 h-4" />
              <span>点燃第一座窑火</span>
            </button>

            <div className="flex items-center justify-between pt-1 text-[11px]">
              <button
                type="button"
                onClick={onOpenSettings}
                className="text-[#94A3B8] hover:text-[#FAF6EC] flex items-center gap-1 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>本地 AI 设置</span>
              </button>
              <button
                type="button"
                data-testid="intro-open-legacy-btn"
                onClick={onOpenLegacySandbox}
                className="text-[#94A3B8] hover:text-[#FDE68A] flex items-center gap-1 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>旧版实验沙盘</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MINIMALIST SURVIVAL TOP BAR (48px — ZERO SPOILERS!) */}
      {started && (
        <header
          data-testid="settlement-topbar"
          className="fixed top-0 inset-x-0 z-20 h-12 bg-[#080C16]/90 backdrop-blur-xs border-b border-[#D9B166]/30 px-3 sm:px-4 flex items-center justify-between gap-2"
        >
          {/* Left: Generation & Leader + Advance */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-mono shrink-0">
              <span className="px-1.5 py-0.5 bg-[#D9B166] text-[#090D16] font-bold text-[11px]">
                第{st.generation}代
              </span>
              <span className="text-[#FAF6EC] font-semibold">
                {getSettlementLeaderName(st)}
              </span>
              <span className="text-[#64748B] hidden sm:inline">
                +{st.yearsElapsed}年
              </span>
            </div>

            {st.generation < 5 && (
              <button
                type="button"
                data-testid="settlement-next-gen-btn"
                onClick={handleAdvanceGeneration}
                className="h-8 px-2.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-[11.5px] flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>{st.generation === 4 ? '双岛照见 · 120年后' : '熬过寒夜 → 30年后'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Center: Pure Survival Resources (Frostpunk style) */}
          <div className="flex items-center gap-3 sm:gap-5 font-mono text-xs tabular-nums">
            <span className="flex items-center gap-1 text-[#7DD3FC]">
              <Snowflake className="w-3.5 h-3.5" />
              <strong>{Math.round(st.ambientTemp)}°C</strong>
            </span>
            <span className="flex items-center gap-1 text-[#FDE68A]">
              <Trees className="w-3.5 h-3.5" />
              <strong>{Math.round(st.wood)}</strong>
            </span>
            <span className="flex items-center gap-1 text-[#FDBA74]">
              <span className="inline-block w-2.5 h-2.5 bg-[#D97742]" />
              <strong>{Math.round(st.clay)}</strong>
            </span>
            <span className="hidden sm:flex items-center gap-1 text-[#E2E8F0]">
              <Users className="w-3.5 h-3.5 text-[#94A3B8]" />
              <strong>{st.aliveCount}</strong>
            </span>
          </div>

          {/* Right: Speed / Sound / Settings / Legacy Sandbox */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                st.speed = st.speed === 1 ? 2 : 1;
                setHudTick((v) => v + 1);
              }}
              className="h-7 px-2 bg-[#11192A] hover:bg-[#1C2A44] border border-[#F4EFE3]/15 text-[10.5px] font-mono text-[#E2E8F0] flex items-center gap-1 cursor-pointer"
            >
              <FastForward className="w-3 h-3 text-[#FDE68A]" />
              <span>{st.speed}x</span>
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label="声音开关"
              className="h-7 w-7 bg-[#11192A] hover:bg-[#1C2A44] border border-[#F4EFE3]/15 flex items-center justify-center text-[#CBD5E1] cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="设置"
              className="h-7 w-7 bg-[#11192A] hover:bg-[#1C2A44] border border-[#F4EFE3]/15 flex items-center justify-center text-[#CBD5E1] cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-testid="open-legacy-sandbox-btn"
              onClick={onOpenLegacySandbox}
              className="h-7 px-2 bg-[#11192A] hover:bg-[#1E2B45] border border-[#F4EFE3]/18 text-[10.5px] font-mono text-[#CBD5E1] hover:text-[#FDE68A] cursor-pointer whitespace-nowrap"
            >
              旧版实验沙盘
            </button>
          </div>
        </header>
      )}

      {/* SUBTLE NON-BLOCKING TOAST */}
      {started && toastMsg && (
        <div
          data-testid="settlement-toast"
          className="fixed top-14 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 bg-[#090F1D]/94 border border-[#D9B166]/65 text-xs text-[#FDE68A] shadow-[0_12px_32px_rgba(0,0,0,0.75)] pointer-events-none whitespace-nowrap max-w-[92vw] truncate"
        >
          {toastMsg}
        </div>
      )}

      {/* SELECTED CITIZEN COMPACT CARD (Click with 查看 tool to talk via MiniCPM5) */}
      {started && selectedCitizen && st.generation < 5 && (
        <div
          data-testid="settlement-citizen-card"
          className="fixed bottom-20 right-4 z-20 w-[280px] bg-[#080D18]/94 border border-[#5EEAD4]/55 p-3 shadow-[0_18px_50px_rgba(0,0,0,0.85)] space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-semibold text-[#FAF6EC]">
                {selectedCitizen.name}
                <span className="ml-1.5 text-[10.5px] font-mono text-[#94A3B8]">
                  {selectedCitizen.role}
                </span>
              </div>
              <div className="text-[10.5px] font-mono text-[#CBD5E1] mt-0.5">
                体温 {Math.round(selectedCitizen.warmth)}° · 心情 {Math.round(selectedCitizen.mood)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCitizenId(null)}
              className="text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer"
              aria-label="关闭人物卡"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-[#DCE3EF] leading-snug">
            「{selectedCitizen.bubbleText || selectedCitizen.thought}」
          </p>

          <form onSubmit={handleAskCitizen} className="flex gap-1.5">
            <input
              id="citizen-chat-input"
              name="citizenChat"
              maxLength={40}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="和他说句话（可留空直接听）"
              className="flex-1 min-w-0 px-2 py-1 bg-[#060A13] border border-[#5EEAD4]/35 text-[11px] text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
            />
            <button
              type="submit"
              disabled={chatBusy}
              className="px-2 py-1 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-bold text-[11px] flex items-center gap-0.5 cursor-pointer disabled:opacity-50"
            >
              <MessageSquare className="w-3 h-3" />
              <span>{chatBusy ? '…' : '搭话'}</span>
            </button>
          </form>
        </div>
      )}

      {/* TACTILE BOTTOM BUILD TOOLBAR (Only unlocked tools appear — ZERO spoilers!) */}
      {started && st.generation < 5 && (
        <nav
          data-testid="settlement-toolbar"
          className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[96vw] overflow-x-auto bg-[#080C16]/92 backdrop-blur-xs border border-[#D9B166]/45 p-1.5 flex items-center gap-1.5 shadow-[0_14px_44px_rgba(0,0,0,0.85)]"
        >
          {availableTools.map((tool) => {
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                data-testid={`tool-${tool.id}`}
                onClick={() => setActiveTool(tool.id)}
                title={tool.shortDesc}
                className={`px-2.5 py-1.5 border text-left transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#1D1609] border-[#FDE68A] text-[#FAF6EC]'
                    : 'bg-[#0C1220] hover:bg-[#152036] border-[#F4EFE3]/12 text-[#CBD5E1]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold">
                  <span
                    className="inline-block w-2 h-2"
                    style={{ backgroundColor: tool.accentHex }}
                  />
                  <span>{tool.name}</span>
                  <span className="text-[9.5px] font-mono text-[#64748B]">[{tool.hotkey}]</span>
                </div>
                <div className="text-[9.5px] font-mono text-[#94A3B8] mt-0.5 whitespace-nowrap">
                  {tool.clayCost > 0 || tool.woodCost > 0
                    ? `${tool.clayCost}陶 ${tool.woodCost}柴`
                    : tool.id === 'inspect'
                      ? '点人搭话'
                      : '退还材料'}
                </div>
              </button>
            );
          })}
        </nav>
      )}

      {/* ACT 5 BOTTOM EPIPHANY THEATER (Top 55% stays 100% open for Dual-Island 50/50 split!) */}
      {started && st.generation === 5 && epiphany && !epiphanyCollapsed && (
        <section
          data-testid="settlement-epiphany-panel"
          className="fixed inset-x-0 bottom-0 z-30 max-h-[45vh] overflow-y-auto bg-[#070B14]/95 backdrop-blur-xs border-t border-[#D9B166]/65 px-4 sm:px-6 py-3.5 shadow-[0_-22px_70px_rgba(0,0,0,0.88)]"
        >
          <div className="max-w-[1260px] mx-auto space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4EFE3]/12 pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 bg-[#1B1509] border border-[#D9B166]/55 text-[10.5px] font-mono text-[#FDE68A]">
                  120 年后 · 双岛照见
                </span>
                <h2
                  className="text-lg sm:text-xl font-semibold text-[#FAF6EC]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {epiphany.verdictTitle}
                </h2>
              </div>
              <span className="text-[11px] text-[#94A3B8]">{epiphany.verdictSubtitle}</span>
            </div>

            <div className="px-3 py-2 bg-[#0D1526] border-l-2 border-[#D9B166] text-xs sm:text-[13px] text-[#FDE68A] leading-snug">
              {epiphany.controllingIdea}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              {/* Real spatial statistics computed from player's hand-built tiles */}
              <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
                {epiphany.stats.map((item) => (
                  <div
                    key={item.label}
                    className="px-2.5 py-1.5 bg-[#0C1322] border border-[#F4EFE3]/10"
                  >
                    <div className="text-[9.5px] font-mono text-[#94A3B8]">{item.label}</div>
                    <div className="text-xs font-semibold text-[#FAF6EC] mt-0.5">{item.value}</div>
                  </div>
                ))}
              </div>

              {/* Descendant letter + Live MiniCPM5 reply */}
              <div className="lg:col-span-7 bg-[#0B1220] border border-[#5EEAD4]/28 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[10.5px] font-mono">
                  <span className="text-[#99F6E4]">第五代后人 · {epiphany.descendantName} 的来信</span>
                  {epiphanyLiveReply && (
                    <span
                      data-testid="settlement-live-reply-badge"
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#0D2523] border border-[#5EEAD4]/55 text-[#99F6E4] text-[9.5px]"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>本地导演实时回信</span>
                    </span>
                  )}
                </div>
                <p data-testid="settlement-descendant-words" className="text-xs text-[#FAF6EC] leading-relaxed">
                  「{epiphanyLiveReply?.descendantReply || epiphany.descendantWords}」
                </p>
                {epiphanyLiveReply?.mirrorReflection && (
                  <p className="text-[11px] text-[#94A3B8]">{epiphanyLiveReply.mirrorReflection}</p>
                )}

                <form onSubmit={handleSubmitClosing} className="flex gap-1.5 pt-0.5">
                  <input
                    id="settlement-closing-input"
                    name="settlementClosing"
                    data-testid="settlement-closing-input"
                    maxLength={80}
                    value={closingInput}
                    onChange={(e) => setClosingInput(e.target.value)}
                    placeholder={`对 120 年后的${epiphany.descendantName}留最后一句话…`}
                    className="flex-1 min-w-0 px-2.5 py-1.5 bg-[#060A13] border border-[#5EEAD4]/40 text-xs text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
                  />
                  <button
                    type="submit"
                    data-testid="settlement-closing-submit"
                    disabled={closingBusy || !closingInput.trim()}
                    className="px-3 py-1.5 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-bold text-xs flex items-center gap-1 cursor-pointer disabled:opacity-45 shrink-0"
                  >
                    <Send className="w-3 h-3" />
                    <span>{closingBusy ? '回信中…' : '寄给后人'}</span>
                  </button>
                </form>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="settlement-rewind-gen2-btn"
                  onClick={() => handleRewindGen(2)}
                  className="px-3 py-1.5 bg-[#1B1509] hover:bg-[#2B200B] border border-[#D9B166]/60 text-[#FDE68A] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>回到第二代 · 重修这座城</span>
                </button>
                <button
                  type="button"
                  data-testid="settlement-rewind-gen3-btn"
                  onClick={() => handleRewindGen(3)}
                  className="px-3 py-1.5 bg-[#11192A] hover:bg-[#1B2844] border border-[#F4EFE3]/20 text-[#E2E8F0] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#5EEAD4]" />
                  <span>回到第三代 · 再看小禾</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEpiphanyCollapsed(true)}
                  className="px-3 py-1.5 bg-[#11192A] hover:bg-[#1E2B45] border border-[#F4EFE3]/20 text-[#CBD5E1] text-xs cursor-pointer"
                >
                  收起面板看双岛
                </button>
                <button
                  type="button"
                  onClick={onOpenLegacySandbox}
                  className="px-3 py-1.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-xs cursor-pointer"
                >
                  进入旧版自由沙盘
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
