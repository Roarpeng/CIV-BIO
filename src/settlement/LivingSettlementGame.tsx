import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  FastForward,
  Flame,
  FlameKindling,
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
  SETTLEMENT_SCENARIOS,
  advanceSettlementGeneration,
  applySettlementTool,
  buildSettlementEpiphany,
  createEarth0ShowcaseState,
  createInitialSettlementState,
  getAdvanceBlockReason,
  getSettlementLeaderName,
  getTileHoverLabel,
  isToolAvailable,
  rewindSettlementToGeneration,
  setCitizenLiveSpeech,
  stepSettlementTick,
  type BuildToolId,
  type CitizenAgent,
  type ScenarioId,
  type SettlementCrisisEvent,
  type SettlementState,
} from './settlementEngine';

interface LivingSettlementGameProps {
  userSettings: AppUserSettings;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenLegacySandbox: () => void;
}

const CRISIS_VOICE_THROTTLE_MS = 10_000;

function pickDefaultToolForScenario(scenarioId: ScenarioId): BuildToolId {
  if (scenarioId === 'no_money_bazaar') return 'market_stall';
  if (scenarioId === 'no_fossil_pneumatic') return 'pneumatic_pipe';
  return 'clay_vault';
}

function getScenarioTitle(scenarioId: ScenarioId, customThing: string): string {
  if (scenarioId === 'custom') {
    const trimmed = customThing.trim() || '某种现代发明';
    return `没有「${trimmed}」的世界`;
  }
  return SETTLEMENT_SCENARIOS.find((s) => s.id === scenarioId)?.title ?? '碗口大的天';
}

function findCrisisSpeaker(state: SettlementState, evt: SettlementCrisisEvent): CitizenAgent | null {
  let best: CitizenAgent | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const c of state.citizens) {
    const dist = Math.hypot(c.x - evt.x, c.y - evt.y);
    let bias = 0;
    if (evt.kind === 'frostbite' && (c.frostbitten || c.downed)) bias = -4;
    if (evt.kind === 'protest' && c.protesting) bias = -5;
    if (c.downed && evt.kind !== 'frostbite') bias += 5;
    const score = dist + bias;
    if (score < bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

function getCrisisFallbackLine(evt: SettlementCrisisEvent): string {
  switch (evt.kind) {
    case 'kiln_out':
      return '柴火烧光了！窑火熄了，快去林子砍柴！';
    case 'rot_spread':
      return '那片紫斑又往里渗了，得想办法净掉！';
    case 'protest':
      return '把我们关在高墙外头吹冷风，凭什么！';
    case 'frostbite':
      return '手脚没知觉了……谁来搭把手围点暖！';
    case 'mutation_d':
      return '天哪，墙缝里的绿光竟然能暖住整间屋子！';
  }
}

export function LivingSettlementGame({
  userSettings,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
  onOpenLegacySandbox,
}: LivingSettlementGameProps) {
  const [started, setStarted] = useState(false);
  const [introScenarioId, setIntroScenarioId] = useState<ScenarioId>('bowl_sky');
  const [introCustomThing, setIntroCustomThing] = useState('玻璃');
  const [introName, setIntroName] = useState('沈元');
  const [introRole, setIntroRole] = useState('掌灶人');
  const [introMotto, setIntroMotto] = useState('先活过今晚再说');

  const stateRef = useRef<SettlementState>(
    createInitialSettlementState({
      playerName: '沈元',
      playerRole: '掌灶人',
      playerMotto: '先活过今晚再说',
      scenarioId: 'bowl_sky',
    }),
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
  const [epiphanyCustomThing, setEpiphanyCustomThing] = useState('纸币');

  const [, setHudTick] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const userSettingsRef = useRef(userSettings);
  userSettingsRef.current = userSettings;
  const startedRef = useRef(started);
  startedRef.current = started;
  const lastCrisisSeqRef = useRef<number>(0);
  const lastCrisisVoiceMsRef = useRef<number>(0);
  const crisisVoiceBusyRef = useRef<boolean>(false);

  const flashToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3800);
  }, []);

  const triggerCrisisCitizenVoice = useCallback(
    async (evt: SettlementCrisisEvent) => {
      const st = stateRef.current;
      const speaker = findCrisisSpeaker(st, evt);
      if (!speaker) return;

      const tone: CitizenAgent['bubbleTone'] =
        evt.kind === 'mutation_d'
          ? 'wonder'
          : evt.kind === 'frostbite'
            ? 'cold'
            : 'warn';

      const settings = userSettingsRef.current;
      if (!settings.customAiBaseUrl) {
        setCitizenLiveSpeech(speaker, getCrisisFallbackLine(evt), st.totalElapsedSec, tone, 7.5);
        setHudTick((v) => v + 1);
        return;
      }

      if (crisisVoiceBusyRef.current) return;
      crisisVoiceBusyRef.current = true;
      try {
        const gx = Math.max(0, Math.min(GRID_SIZE - 1, Math.round(speaker.x)));
        const gy = Math.max(0, Math.min(GRID_SIZE - 1, Math.round(speaker.y)));
        const tile = st.tiles[gy][gx];
        const res = await callSettlementCitizenVoice(settings, {
          citizenName: speaker.name,
          citizenRole: speaker.role,
          warmth: Math.round(speaker.warmth),
          mood: Math.round(speaker.mood),
          standingTileLabel: getTileHoverLabel(tile, st.mossUnlockedMutationD),
          generation: st.generation,
          playerMotto: st.playerMotto,
          citySkyPct: Math.round(st.citySkyRatio * 100),
          mutationDActive: st.mossUnlockedMutationD,
          crisisEvent: evt.text,
          scenarioTitle: getScenarioTitle(st.scenarioId, st.customThing),
        });
        setCitizenLiveSpeech(
          speaker,
          res?.line || getCrisisFallbackLine(evt),
          st.totalElapsedSec,
          tone,
          8.5,
        );
        setHudTick((v) => v + 1);
      } catch {
        // Silent fallback so 60fps loop is never disrupted
        setCitizenLiveSpeech(speaker, getCrisisFallbackLine(evt), st.totalElapsedSec, tone, 7.5);
      } finally {
        crisisVoiceBusyRef.current = false;
      }
    },
    [],
  );

  // Main 60fps simulation tick loop
  useEffect(() => {
    let lastMs = performance.now();
    let hudAcc = 0;
    let rafId = 0;
    let prevMutationD = stateRef.current.mossUnlockedMutationD;
    let prevXiaoheSpoke = stateRef.current.xiaoheSpoke;
    let prevKilnLit = stateRef.current.kilnLit;

    const loop = (nowMs: number) => {
      const dt = Math.min(0.08, (nowMs - lastMs) / 1000);
      lastMs = nowMs;

      const st = stateRef.current;
      stepSettlementTick(st, dt);
      stepSettlementTick(earth0Ref.current, dt * 0.45);

      if (startedRef.current) {
        if (!prevMutationD && st.mossUnlockedMutationD) {
          prevMutationD = true;
          soundFx.playMutation();
          flashToast('夜里墙缝湿苔突然绽放冷绿荧光，已解锁「发光叶膜穹顶」！');
          setActiveTool('bio_leaf_dome');
        }
        if (prevMutationD && !st.mossUnlockedMutationD) {
          prevMutationD = false;
        }
        if (!prevXiaoheSpoke && st.xiaoheSpoke) {
          prevXiaoheSpoke = true;
          if (!st.mossUnlockedMutationD && st.scenarioId === 'bowl_sky') {
            flashToast('小禾仰着头问：「爹，外面的天，本来就只有碗口大吗？」');
          }
        }
        if (prevXiaoheSpoke && !st.xiaoheSpoke) {
          prevXiaoheSpoke = false;
        }
        if (prevKilnLit && !st.kilnLit) {
          prevKilnLit = false;
          soundFx.playGavelStrike();
          flashToast('余柴耗尽·火窑熄灭！等伐木回补木柴 ≥ 4 即可复燃');
        } else if (!prevKilnLit && st.kilnLit) {
          prevKilnLit = true;
          soundFx.playToggle(true);
          flashToast('火窑重新复燃，暖橙火光回到街巷');
        }

        // Throttled async citizen voice reaction on major physical crises (min 10s interval)
        const crisisEvt = st.lastCrisisEvent;
        if (crisisEvt && crisisEvt.seq > lastCrisisSeqRef.current) {
          lastCrisisSeqRef.current = crisisEvt.seq;
          const nowWall = Date.now();
          if (nowWall - lastCrisisVoiceMsRef.current >= CRISIS_VOICE_THROTTLE_MS) {
            lastCrisisVoiceMsRef.current = nowWall;
            void triggerCrisisCitizenVoice(crisisEvt);
          }
        }
      } else {
        prevMutationD = st.mossUnlockedMutationD;
        prevXiaoheSpoke = st.xiaoheSpoke;
        prevKilnLit = st.kilnLit;
        if (st.lastCrisisEvent) {
          lastCrisisSeqRef.current = st.lastCrisisEvent.seq;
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
  }, [flashToast, triggerCrisisCitizenVoice]);

  // Number/letter hotkeys 0..9, P, X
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

  const launchScenario = useCallback(
    (opts: {
      scenarioId: ScenarioId;
      customThing?: string;
      playerName?: string;
      playerRole?: string;
      playerMotto?: string;
    }) => {
      const spec = SETTLEMENT_SCENARIOS.find((s) => s.id === opts.scenarioId) ?? SETTLEMENT_SCENARIOS[0];
      const nextState = createInitialSettlementState({
        scenarioId: opts.scenarioId,
        customThing: opts.scenarioId === 'custom' ? (opts.customThing?.trim() || '玻璃') : undefined,
        playerName: opts.playerName ?? introName,
        playerRole: opts.playerRole ?? spec.defaultRole,
        playerMotto: opts.playerMotto ?? spec.defaultMotto,
      });
      stateRef.current = nextState;
      lastCrisisSeqRef.current = nextState.lastCrisisEvent?.seq ?? 0;
      lastCrisisVoiceMsRef.current = 0;
      setIntroScenarioId(opts.scenarioId);
      if (opts.customThing) setIntroCustomThing(opts.customThing);
      setStarted(true);
      setActiveTool(pickDefaultToolForScenario(opts.scenarioId));
      setSelectedCitizenId(null);
      setEpiphanyLiveReply(null);
      setEpiphanyCollapsed(false);
      soundFx.setAmbientActive(soundEnabled);
      soundFx.playEpochAdvance(1);

      if (opts.scenarioId === 'no_money_bazaar') {
        flashToast('已进入自由反证「无纸币市集」：挂起赊账公秤与声波晶柱抵御寒潮');
      } else if (opts.scenarioId === 'no_fossil_pneumatic') {
        flashToast('已进入自由反证「无化石气动城」：铺设黄铜气压管网传递火窑余热');
      } else if (opts.scenarioId === 'custom') {
        flashToast(`已进入自定义反证：抽掉「${nextState.customThing}」，观察聚落自发长出替代品`);
      } else {
        flashToast('暴雪封门——先在火窑旁砌几座厚壁陶拱保温，熬过这波寒潮峰值');
      }
      setHudTick((v) => v + 1);
    },
    [introName, soundEnabled, flashToast],
  );

  const handleSelectIntroScenario = useCallback((scenarioId: ScenarioId) => {
    setIntroScenarioId(scenarioId);
    const spec = SETTLEMENT_SCENARIOS.find((s) => s.id === scenarioId);
    if (spec) {
      setIntroRole(spec.defaultRole);
      setIntroMotto(spec.defaultMotto);
    }
  }, []);

  const handleStart = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      launchScenario({
        scenarioId: introScenarioId,
        customThing: introCustomThing,
        playerName: introName,
        playerRole: introRole,
        playerMotto: introMotto,
      });
    },
    [launchScenario, introScenarioId, introCustomThing, introName, introRole, introMotto],
  );

  const handleTileAction = useCallback(
    (x: number, y: number, tool: BuildToolId) => {
      const res = applySettlementTool(stateRef.current, x, y, tool);
      if (res.ok) {
        if (tool === 'bio_leaf_dome' || tool === 'crystal_pillar') {
          soundFx.playMutation();
        } else if (tool === 'demolish') {
          soundFx.playGavelStrike();
        } else if (tool === 'lime_brush') {
          soundFx.playToggle(true);
        } else {
          soundFx.playScaleNote(tool === 'sky_corridor' || tool === 'pneumatic_pipe' ? 0.72 : 0.35, 'click');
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
    const blockReason = getAdvanceBlockReason(st);
    if (blockReason && !st.canAdvanceGeneration) {
      flashToast(`暂时无法推进：${blockReason}`);
      return;
    }
    const prevGen = st.generation;
    advanceSettlementGeneration(st);
    if (st.generation === prevGen) {
      flashToast(getAdvanceBlockReason(st) ?? '尚未满足推进条件');
      return;
    }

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
            ? '已回到第二代 · 这次你可以决定如何对待墙缝里的一切'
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
    [st.generation, st.mossUnlockedMutationD, st.aPrimeStakePlaced, st.scenarioId, st.crystalUnlocked],
  );

  const selectedCitizen = useMemo(
    () => st.citizens.find((c) => c.id === selectedCitizenId) ?? null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [st.citizens, selectedCitizenId],
  );

  const epiphany = useMemo(
    () => (st.generation === 5 ? buildSettlementEpiphany(st) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      st.generation,
      st.vaultCount,
      st.leafDomeCount,
      st.mossUnlockedMutationD,
      st.mossEverPurgedAll,
      st.aPrimeAccepted,
      st.aPrimeDemolished,
      st.citySkyRatio,
      st.scenarioId,
      st.marketStallCount,
      st.crystalPillarCount,
      st.pneumaticPipeCount,
      st.rotCount,
    ],
  );

  const advanceBlockReason = st.generation < 5 ? getAdvanceBlockReason(st) : null;
  const coldRemainingSec = Math.max(0, Math.ceil(st.genMinDurationSec - st.genElapsedSec));
  const coldPct = Math.max(0, Math.min(100, Math.round(st.coldSnapProgress * 100)));

  const handleAskCitizen = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedCitizen || chatBusy) return;
      const msg = chatInput.trim();
      setChatInput('');
      const gx = Math.max(0, Math.min(GRID_SIZE - 1, Math.round(selectedCitizen.x)));
      const gy = Math.max(0, Math.min(GRID_SIZE - 1, Math.round(selectedCitizen.y)));
      const tile = st.tiles[gy][gx];
      const fallback = selectedCitizen.downed
        ? '太冷了，身子动不了，快在我旁边围点暖……'
        : selectedCitizen.frostbitten
          ? '手脚冻僵了，火窑那边还暖和吗？'
          : selectedCitizen.protesting
            ? '我们也被挡在墙外头了，寒风往骨头缝里钻！'
            : selectedCitizen.thought;

      if (!userSettings.customAiBaseUrl) {
        setCitizenLiveSpeech(
          selectedCitizen,
          msg ? `听到你说「${msg}」，${fallback}` : fallback,
          st.totalElapsedSec,
          selectedCitizen.frostbitten || selectedCitizen.downed
            ? 'cold'
            : selectedCitizen.protesting
              ? 'warn'
              : 'normal',
          9,
        );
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
          scenarioTitle: getScenarioTitle(st.scenarioId, st.customThing),
          playerMessage: msg || undefined,
        });
        setCitizenLiveSpeech(
          selectedCitizen,
          res?.line || fallback,
          st.totalElapsedSec,
          st.mossUnlockedMutationD
            ? 'wonder'
            : selectedCitizen.frostbitten || selectedCitizen.downed
              ? 'cold'
              : selectedCitizen.protesting
                ? 'warn'
                : 'normal',
          9.5,
        );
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
          storyTitle: getScenarioTitle(st.scenarioId, st.customThing),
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
          className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#050810]/68"
        >
          <form
            onSubmit={handleStart}
            className="w-full max-w-[500px] bg-[#080D18]/96 border border-[#D9B166]/65 p-5 sm:p-6 shadow-[0_28px_90px_rgba(0,0,0,0.88)] space-y-3.5"
          >
            <div>
              <h1
                className="text-3xl sm:text-4xl font-semibold tracking-[0.06em] text-[#FAF6EC]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {introScenarioId === 'bowl_sky'
                  ? '《碗口大的天》'
                  : getScenarioTitle(introScenarioId, introCustomThing)}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-[#DCE3EF] leading-relaxed">
                {SETTLEMENT_SCENARIOS.find((s) => s.id === introScenarioId)?.thesis}
              </p>
            </div>

            {/* Scenario / Counterfactual Sandbox Switcher */}
            <div className="space-y-1.5">
              <div className="text-[10.5px] font-mono text-[#94A3B8]">
                选择活体聚落剧本（同一 2.5D 实时世界）
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {SETTLEMENT_SCENARIOS.map((sc) => {
                  const active = introScenarioId === sc.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      data-testid={`scenario-btn-${sc.id}`}
                      onClick={() => handleSelectIntroScenario(sc.id)}
                      className={`px-2.5 py-2 border text-left cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#1D1609] border-[#FDE68A] text-[#FAF6EC]'
                          : 'bg-[#0C1220] hover:bg-[#141F33] border-[#F4EFE3]/14 text-[#CBD5E1]'
                      }`}
                    >
                      <div className="text-xs font-semibold">{sc.title}</div>
                      <div className="text-[10px] text-[#94A3B8] mt-0.5 truncate">
                        {sc.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {introScenarioId === 'custom' && (
              <label className="block space-y-1">
                <span className="text-[11px] font-mono text-[#5EEAD4]">
                  自由反证：抽掉什么现代发明？
                </span>
                <input
                  id="settlement-custom-thing-input"
                  name="customThing"
                  data-testid="settlement-custom-thing-input"
                  maxLength={18}
                  value={introCustomThing}
                  onChange={(e) => setIntroCustomThing(e.target.value)}
                  placeholder="例如：玻璃 / 纸币 / 煤炭 / 混凝土"
                  className="w-full px-2.5 py-1.5 bg-[#060A13] border border-[#5EEAD4]/55 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
                />
              </label>
            )}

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
                  className="w-full px-2.5 py-1.5 bg-[#060A13] border border-[#D9B166]/40 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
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
                  className="w-full px-2.5 py-1.5 bg-[#060A13] border border-[#D9B166]/40 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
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
                className="w-full px-2.5 py-1.5 bg-[#060A13] border border-[#5EEAD4]/40 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
              />
            </label>

            <div className="text-[11px] font-mono text-[#94A3B8]">
              五代传承：{introName.trim() || '沈元'} → {surname}青 → {surname}明 → {surname}渡 → {surname}余
            </div>

            <button
              type="submit"
              data-testid="settlement-start-btn"
              className="w-full py-2.5 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-sm tracking-[0.05em] flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_32px_rgba(217,177,102,0.28)]"
            >
              <Flame className="w-4 h-4" />
              <span>
                {introScenarioId === 'bowl_sky' ? '点燃第一座窑火' : '开启活体反证沙盘'}
              </span>
            </button>

            <div className="flex items-center justify-between pt-0.5 text-[11px]">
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
          className="fixed top-0 inset-x-0 z-20 h-12 bg-[#080C16]/96 border-b border-[#D9B166]/30 px-2.5 sm:px-4 flex items-center justify-between gap-2"
        >
          {/* Left: Generation & Leader + Advance (gated) / Reopen Epiphany */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-mono shrink-0">
              <span className="px-1.5 py-0.5 bg-[#D9B166] text-[#090D16] font-bold text-[11px]">
                第{st.generation}代
              </span>
              <span className="text-[#FAF6EC] font-semibold hidden md:inline">
                {getSettlementLeaderName(st)}
              </span>
              <span className="text-[#64748B] hidden lg:inline">
                +{st.yearsElapsed}年
              </span>
            </div>

            {st.generation < 5 ? (
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  data-testid="settlement-next-gen-btn"
                  disabled={!st.canAdvanceGeneration}
                  onClick={handleAdvanceGeneration}
                  title={advanceBlockReason ?? '寒潮已过且火窑点燃，点击推进下一代'}
                  className={`h-8 px-2.5 font-bold text-[11.5px] flex items-center gap-1 whitespace-nowrap border transition-colors ${
                    st.canAdvanceGeneration
                      ? 'bg-[#D9B166] hover:bg-[#E7C47D] border-[#FDE68A] text-[#090D16] cursor-pointer'
                      : 'bg-[#111827] border-[#475569]/60 text-[#64748B] cursor-not-allowed'
                  }`}
                >
                  <span>{st.generation === 4 ? '双岛照见 · 120年后' : '熬过寒夜 → 30年后'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {!st.canAdvanceGeneration && advanceBlockReason && (
                  <span
                    data-testid="settlement-next-gen-block-reason"
                    className="hidden xl:inline-block text-[10px] font-mono text-[#94A3B8] truncate max-w-[180px]"
                  >
                    {advanceBlockReason}
                  </span>
                )}
              </div>
            ) : (
              epiphanyCollapsed && (
                <button
                  type="button"
                  data-testid="settlement-reopen-epiphany-btn"
                  onClick={() => setEpiphanyCollapsed(false)}
                  className="h-8 px-2.5 bg-[#D9B166] hover:bg-[#E7C47D] border border-[#FDE68A] text-[#090D16] font-bold text-[11.5px] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>展开双岛照见</span>
                </button>
              )
            )}
          </div>

          {/* Center: Pure Survival Resources + Cold Snap Meter */}
          <div className="flex items-center gap-2.5 sm:gap-4 font-mono text-xs tabular-nums min-w-0">
            {/* Cold Snap Countdown & Peak Temperature Strip (Pure Weather!) */}
            {st.generation < 5 && (
              <div
                data-testid="cold-snap-meter"
                className="flex items-center gap-1.5 px-2 py-1 bg-[#0C1424] border border-[#38BDF8]/30 shrink-0"
                title={`当前气温 ${Math.round(st.ambientTemp)}°C，本代寒潮峰值 ${Math.round(st.coldSnapPeakTemp)}°C`}
              >
                <Snowflake
                  className={`w-3.5 h-3.5 shrink-0 ${
                    st.coldSnapSurvived ? 'text-[#34D399]' : 'text-[#7DD3FC]'
                  }`}
                />
                <strong
                  className={`text-[11px] ${
                    st.ambientTemp <= st.coldSnapPeakTemp + 4 ? 'text-[#38BDF8]' : 'text-[#E0F2FE]'
                  }`}
                >
                  {Math.round(st.ambientTemp)}°C
                </strong>
                <div className="hidden sm:block w-14 h-1.5 bg-[#1E293B] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      st.coldSnapSurvived ? 'bg-[#34D399]' : 'bg-[#38BDF8]'
                    }`}
                    style={{ width: `${coldPct}%` }}
                  />
                </div>
                <span className="text-[10px] text-[#94A3B8] hidden md:inline">
                  {st.coldSnapSurvived ? '寒潮已过' : `峰${Math.round(st.coldSnapPeakTemp)}° · ${coldRemainingSec}s`}
                </span>
              </div>
            )}

            <span className="flex items-center gap-1 text-[#FDE68A] shrink-0" title="木柴">
              <Trees className="w-3.5 h-3.5" />
              <strong>{Math.round(st.wood)}</strong>
            </span>
            <span className="flex items-center gap-1 text-[#FDBA74] shrink-0" title="陶泥">
              <span className="inline-block w-2.5 h-2.5 bg-[#D97742]" />
              <strong>{Math.round(st.clay)}</strong>
            </span>
            <span className="hidden sm:flex items-center gap-1 text-[#E2E8F0] shrink-0" title="存活居民（可劳作/总数）">
              <Users className="w-3.5 h-3.5 text-[#94A3B8]" />
              <strong>
                {st.workingCitizenCount}/{st.aliveCount}
              </strong>
            </span>

            {/* Compact Physical Alert Badges */}
            {!st.kilnLit && (
              <span
                data-testid="kiln-out-badge"
                className="flex items-center gap-1 px-1.5 py-0.5 bg-[#450A0A] border border-[#F87171]/70 text-[#FECACA] text-[10px] font-bold shrink-0"
              >
                <FlameKindling className="w-3 h-3" />
                <span>余柴耗尽·火窑熄灭</span>
              </span>
            )}
            {st.rotCount > 0 && (
              <span
                data-testid="rot-alert-badge"
                className="hidden lg:flex items-center gap-1 px-1.5 py-0.5 bg-[#2E1065] border border-[#C084FC]/60 text-[#E9D5FF] text-[10px] shrink-0"
              >
                孢子 {st.rotCount}
              </span>
            )}
            {st.protestCount > 0 && (
              <span
                data-testid="protest-alert-badge"
                className="hidden lg:flex items-center gap-1 px-1.5 py-0.5 bg-[#4C0519] border border-[#FB7185]/60 text-[#FFE4E6] text-[10px] shrink-0"
              >
                抗议 {st.protestCount}
              </span>
            )}
          </div>

          {/* Right: Speed / Sound / Settings / Legacy Sandbox */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="settlement-speed-btn"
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
              className="h-7 px-2 bg-[#11192A] hover:bg-[#1E2B45] border border-[#F4EFE3]/18 text-[10.5px] font-mono text-[#CBD5E1] hover:text-[#FDE68A] cursor-pointer whitespace-nowrap hidden sm:block"
            >
              旧版实验沙盘
            </button>
          </div>
        </header>
      )}

      {/* SUBTLE MOBILE / COMPACT BLOCK REASON PILL (when screen < xl) */}
      {started && st.generation < 5 && !st.canAdvanceGeneration && advanceBlockReason && (
        <div
          data-testid="settlement-block-reason-pill"
          className="xl:hidden fixed top-14 left-3 z-20 px-2.5 py-1 bg-[#090F1D]/92 border border-[#475569]/65 text-[10.5px] font-mono text-[#CBD5E1] flex items-center gap-1.5 pointer-events-none"
        >
          <AlertTriangle className="w-3 h-3 text-[#FDE68A]" />
          <span>{advanceBlockReason}</span>
        </div>
      )}

      {/* SUBTLE NON-BLOCKING TOAST */}
      {started && toastMsg && (
        <div
          data-testid="settlement-toast"
          className="fixed top-14 inset-x-0 mx-auto w-fit z-30 px-4 py-1.5 bg-[#090F1D]/96 border border-[#D9B166]/65 text-xs text-[#FDE68A] shadow-[0_12px_32px_rgba(0,0,0,0.75)] pointer-events-none whitespace-nowrap max-w-[92vw] truncate"
        >
          {toastMsg}
        </div>
      )}

      {/* SELECTED CITIZEN COMPACT CARD (Right-click under ANY tool or left-click with 查看) */}
      {started && selectedCitizen && st.generation < 5 && (
        <div
          data-testid="settlement-citizen-card"
          className="fixed bottom-20 right-4 z-20 w-[290px] bg-[#080D18]/96 border border-[#5EEAD4]/55 p-3 shadow-[0_18px_50px_rgba(0,0,0,0.85)] space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-semibold text-[#FAF6EC] flex flex-wrap items-center gap-1.5">
                <span>{selectedCitizen.name}</span>
                <span className="text-[10.5px] font-mono text-[#94A3B8]">
                  {selectedCitizen.role}
                </span>
                {selectedCitizen.downed && (
                  <span className="px-1 py-0.5 bg-[#0C4A6E] border border-[#38BDF8] text-[#E0F2FE] text-[9.5px] font-mono">
                    冻倒待救
                  </span>
                )}
                {!selectedCitizen.downed && selectedCitizen.frostbitten && (
                  <span className="px-1 py-0.5 bg-[#0C4A6E]/80 border border-[#7DD3FC]/70 text-[#BAE6FD] text-[9.5px] font-mono">
                    冻伤
                  </span>
                )}
                {selectedCitizen.protesting && (
                  <span className="px-1 py-0.5 bg-[#4C0519] border border-[#FB7185] text-[#FFE4E6] text-[9.5px] font-mono">
                    墙外抗议
                  </span>
                )}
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

          <p
            data-testid="citizen-card-thought"
            className="text-xs text-[#DCE3EF] leading-snug"
          >
            「{selectedCitizen.bubbleText || selectedCitizen.thought}」
          </p>

          <form onSubmit={handleAskCitizen} className="flex gap-1.5">
            <input
              id="citizen-chat-input"
              name="citizenChat"
              data-testid="citizen-chat-input"
              maxLength={40}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="和他说句话（可留空直接听）"
              className="flex-1 min-w-0 px-2 py-1 bg-[#060A13] border border-[#5EEAD4]/35 text-[11px] text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
            />
            <button
              type="submit"
              data-testid="citizen-chat-submit"
              disabled={chatBusy}
              className="px-2 py-1 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-bold text-[11px] flex items-center gap-0.5 cursor-pointer disabled:opacity-50"
            >
              <MessageSquare className="w-3 h-3" />
              <span>{chatBusy ? '…' : '搭话'}</span>
            </button>
          </form>
          <div className="text-[9.5px] font-mono text-[#64748B]">
            提示：任意建造工具下右键点击居民也可直接搭话
          </div>
        </div>
      )}

      {/* TACTILE BOTTOM BUILD TOOLBAR (Only unlocked tools appear — ZERO spoilers!) */}
      {started && st.generation < 5 && (
        <nav
          data-testid="settlement-toolbar"
          className="fixed bottom-3 inset-x-0 mx-auto w-fit z-20 max-w-[96vw] overflow-x-auto bg-[#080C16]/96 border border-[#D9B166]/45 p-1.5 flex items-center gap-1.5 shadow-[0_14px_44px_rgba(0,0,0,0.85)]"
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
          className="fixed inset-x-0 bottom-0 z-30 max-h-[45vh] overflow-y-auto bg-[#070B14]/97 border-t border-[#D9B166]/65 px-4 sm:px-6 py-3.5 shadow-[0_-22px_70px_rgba(0,0,0,0.88)]"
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

            {/* Free Counterfactual Sandbox Switcher right inside Act 5 (stays in 60fps 2.5D!) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#F4EFE3]/10">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10.5px] font-mono text-[#94A3B8] mr-1">
                  自由历史反证：
                </span>
                <button
                  type="button"
                  data-testid="epiphany-switch-bazaar-btn"
                  onClick={() => launchScenario({ scenarioId: 'no_money_bazaar' })}
                  className="px-2.5 py-1 bg-[#1A1408] hover:bg-[#2A200B] border border-[#F59E0B]/60 text-[#FDE68A] text-[11px] font-medium cursor-pointer"
                >
                  无纸币市集
                </button>
                <button
                  type="button"
                  data-testid="epiphany-switch-pneumatic-btn"
                  onClick={() => launchScenario({ scenarioId: 'no_fossil_pneumatic' })}
                  className="px-2.5 py-1 bg-[#1A1208] hover:bg-[#2A1D0B] border border-[#D97706]/60 text-[#FDBA74] text-[11px] font-medium cursor-pointer"
                >
                  无化石气动城
                </button>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    data-testid="epiphany-custom-thing-input"
                    maxLength={16}
                    value={epiphanyCustomThing}
                    onChange={(e) => setEpiphanyCustomThing(e.target.value)}
                    placeholder="抽掉某物…"
                    className="w-24 px-2 py-1 bg-[#060A13] border border-[#5EEAD4]/40 text-[11px] text-[#FAF6EC] focus:outline-none focus:border-[#5EEAD4]"
                  />
                  <button
                    type="button"
                    data-testid="epiphany-switch-custom-btn"
                    onClick={() =>
                      launchScenario({ scenarioId: 'custom', customThing: epiphanyCustomThing })
                    }
                    className="px-2 py-1 bg-[#0D2523] hover:bg-[#133834] border border-[#5EEAD4]/55 text-[#99F6E4] text-[11px] font-medium cursor-pointer"
                  >
                    开玩
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="settlement-rewind-gen2-btn"
                  onClick={() => handleRewindGen(2)}
                  className="px-2.5 py-1 bg-[#1B1509] hover:bg-[#2B200B] border border-[#D9B166]/60 text-[#FDE68A] text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>回第2代</span>
                </button>
                <button
                  type="button"
                  data-testid="settlement-rewind-gen3-btn"
                  onClick={() => handleRewindGen(3)}
                  className="px-2.5 py-1 bg-[#11192A] hover:bg-[#1B2844] border border-[#F4EFE3]/20 text-[#E2E8F0] text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3 text-[#5EEAD4]" />
                  <span>回第3代</span>
                </button>
                <button
                  type="button"
                  data-testid="settlement-collapse-epiphany-btn"
                  onClick={() => setEpiphanyCollapsed(true)}
                  className="px-2.5 py-1 bg-[#11192A] hover:bg-[#1E2B45] border border-[#F4EFE3]/20 text-[#CBD5E1] text-[11px] cursor-pointer"
                >
                  收起面板看双岛
                </button>
                <button
                  type="button"
                  onClick={onOpenLegacySandbox}
                  className="px-2.5 py-1 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-bold text-[11px] cursor-pointer"
                >
                  旧版自由沙盘
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
