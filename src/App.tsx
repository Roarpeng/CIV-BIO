import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookMarked,
  BookOpenText,
  Dices,
  FlaskConical,
  FlipHorizontal2,
  Gavel,
  GitBranch,
  Globe,
  Hammer,
  MailWarning,
  RotateCcw,
  Sparkles,
  SplitSquareHorizontal,
  Sprout,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AlchemyBountyDrawer } from './components/AlchemyBountyDrawer';
import { BoomerangVerdictBanner } from './components/BoomerangVerdictBanner';
import { ChaosRouletteBanner } from './components/ChaosRouletteBanner';
import { CitizenVignetteCard } from './components/CitizenVignetteCard';
import { CivilizationAtlasModal } from './components/CivilizationAtlasModal';
import { CivilizationDispatchCard } from './components/CivilizationDispatchCard';
import { CrossroadsModal } from './components/CrossroadsModal';
import { CustomGeneModal } from './components/CustomGeneModal';
import { CyanobacteriaTakeoverOverlay } from './components/CyanobacteriaTakeoverOverlay';
import { DecisionAftermathCard } from './components/DecisionAftermathCard';
import { DivineCodexDrawer } from './components/DivineCodexDrawer';
import { FinaleTourOverlay } from './components/FinaleTourOverlay';
import type { EvolutionSpeed } from './components/GodControlDock';
import { LiveOmenPopover } from './components/LiveOmenPopover';
import {
  ExperiencerHUD,
  type ExperiencerChoice,
} from './components/experiencer/ExperiencerHUD';
import { LivingSettlementGame } from './settlement/LivingSettlementGame';
import { BowlSkyTheaterOverlay } from './components/BowlSkyTheaterOverlay';
import {
  applyBowlSkyChoice,
  BOWL_SKY_CONTROLLING_IDEA,
  buildBowlSkyEpiphany,
  createBowlSkyStoryState,
  getBowlSkyActScene,
  getBowlSkyProtagonistName,
  getMossTag,
  type BowlSkyActChoice,
  type BowlSkyStoryState,
} from './engine/bowlSkyStoryEngine';
import {
  createInitialTectonicState,
  enrichLatestStoryRecord,
  evolveCulturalTectonics,
  INEVITABILITY_THESES,
  TECTONIC_META,
  type CulturalTectonicState,
  type InevitabilityThesis,
} from './engine/storyLogicEngine';
import { CausalSeedsWebLens } from './components/lenses/CausalSeedsWebLens';
import { GenomeParadigmLens } from './components/lenses/GenomeParadigmLens';
import { LineageMirrorLens } from './components/lenses/LineageMirrorLens';
import {
  adaptCivLmPlayerBias,
  buildInitialSituation,
  CIV_LM_VOCAB,
  compileNaturalPromptToWorldAction,
  loadCivLmPlayerBias,
  runCivLmForward,
  type CivLmEventRecord,
  type CivLmInferenceResult,
  type CompiledSituationChoice,
} from './engine/civLmEngine';
import { LivingSeedsDrawer } from './components/LivingSeedsDrawer';
import { MicroDiveModal } from './components/MicroDiveModal';
import { MirrorWebModal } from './components/MirrorWebModal';
import { ParticipantForgeModal } from './components/ParticipantForgeModal';
import { SettingsModal } from './components/SettingsModal';
import { isOfflineFileProtocol } from './config/releaseConfig';
import {
  callFinalStoryEpiphany,
  callOptionalCustomAiDirector,
  clearRunSnapshot,
  loadRunSnapshot,
  loadUserSettings,
  saveRunSnapshot,
  saveUserSettings,
  splitCitizenWhisper,
  type AppUserSettings,
  type RunSaveSnapshot,
} from './services/saveSystem';
import { EpochCommandFooter } from './components/shell/EpochCommandFooter';
import { LiveNerveRail, type LiveFeedEntry } from './components/shell/LiveNerveRail';
import { ObservatoryTopBar, type ObservatoryLens } from './components/shell/ObservatoryTopBar';
import { SovereignProtocolModal } from './components/SovereignProtocolModal';
import { SpeculumMirrorModal } from './components/SpeculumMirrorModal';
import { TitleHookOverlay } from './components/TitleHookOverlay';
import { TrialRunModal } from './components/TrialRunModal';
import {
  buildDynamicInventionSeed,
  buildFiveGenLineage,
  createInitialSeedEcosystem,
  deriveSeedSurfaceMemories,
  getSeedCounts,
  interactWithSeed,
  nourishAndEvolveSeeds,
  PARADIGM_TRACKS,
  plantSeedFromChoice,
  synthesizeParticipantPersona,
  type LivingEventSeed,
  type ParadigmTrackId,
  type ParticipantPersona,
  type SeedNutrientKind,
} from './engine/livingSeedEngine';
import {
  createInitialMirrorWeb,
  deriveWebPhysicsModifier,
  getKindnessRegime,
  recordMortalMemory,
  recordPixelKindness,
  recordPixelTrauma,
  recordWebMutation,
  type MirrorWorldWebState,
} from './engine/mirrorWebEngine';
import {
  encodeWorkshopShareCode,
  type WorkshopSharePayload,
} from './game/workshopShareCode';
import {
  getLocaleStrings,
  loadAppLocale,
  saveAppLocale,
  type AppLocale,
} from './i18n/locale';
import { unlockSteamAchievement } from './services/steamBridge';
import {
  evaluateMirrorComment,
  type MirrorCommentResult,
  type MirrorTriggerEvent,
  type VerdictEvidenceItem,
} from './game/mirrorNarratorEngine';
import {
  advanceTrialEpoch,
  canAdvanceTrialEpoch,
  createTrialRunState,
  getTrialScenario,
  markTrialDispatchResolved,
  type TrialRunState,
  type TrialScenario,
} from './game/trialRunEngine';
import {
  computePsychRadar,
  loadUnlockedEndings,
  resolveVerdictEnding,
  saveUnlockedEnding,
  VERDICT_ENDINGS,
  type UnlockedEndingEntry,
} from './game/verdictEndings';
import {
  INITIAL_FUN_PROGRESS,
  SECRET_RECIPES,
  buildCivilizationDispatch,
  buildLiveNewsTickerHeadlines,
  evaluateCosmicBounties,
  evaluateMatchedRecipes,
  resolveCreatorRank,
  resolveFeverTier,
  rollChaosRoulette,
  type CivilizationDispatch,
  type DispatchChoice,
  type FunProgressState,
  type RouletteSpinResult,
  type SecretRecipe,
} from './game/chaosFunEngine';
import { runBaselineSimulation, runSimulation } from './engine/civBioEngine';
import { BASE_GENES, EPOCH_META, PRESET_EXPERIMENTS } from './engine/geneCatalog';
import type {
  EpochNumber,
  GeneControlState,
  GeneNode,
  GodIntervention,
} from './engine/types';
import type { QwenMirrorEnrichment } from './engine/chaosMirrorEngine';
import { resolveArchProfile } from './scene/archStyleResolver';
import {
  ATLAS_CATALOG_SLOTS,
  loadDiscoveredAtlas,
  recordDiscovery,
  type DiscoveredCivEntry,
} from './scene/atlasStorage';
import {
  buildCitizenVignette,
  type CitizenVignette,
  type ClickedSceneTarget,
} from './scene/citizenVignetteModel';
import {
  applyGodHandInteraction,
  buildLiveOmenForWorld,
  createInitialLivingPulse,
  getNextTimeOfDayMode,
  resolveLiveOmenChoice,
  type Floating3DWhisper,
  type GodHandToolId,
  type LiveOmenChoice,
  type LiveOmenEvent,
  type LivingWorldPulse,
  type TimeOfDayMode,
} from './scene/livingWorldLoop';
import {
  resolveMicroDiveScenario,
  type MicroDiveChoice,
  type MicroDiveScenario,
} from './scene/microDiveModel';
import { buildMorphogenesisTree } from './scene/morphogenesisTreeModel';
import {
  buildDecisionAftermath,
  buildNarrativeTheatrePacket,
  resolveCrossroadsDilemma,
  type CrossroadsOption,
  type DecisionAftermath,
} from './scene/narrativeTheatreModel';
import {
  buildSpeculumMirrorReport,
  createInitialTelemetry,
  resolveCyanobacteriaTakeover,
  resolveMesoPowerProfile,
  resolveMimeticTheme,
  resolvePureAbsurdityEvent,
  type PlayerTelemetry,
} from './scene/speculumMirrorModel';
import {
  resolvePhenomenonProfile,
  resolveTerrainTopology,
} from './scene/terrainTopology';
import {
  VoxelDioramaCanvas,
  type CameraPresetId,
  type FocusPointCue,
  type GodHandTriggerCue,
  type MiracleCue,
  type ProjectedAnchorPos,
  type ProjectedLandmarkPin,
  type VoxelHoverInfo,
  type WorldAnchorSpec,
} from './scene/VoxelDioramaCanvas';
import { buildVoxelWorldModel } from './scene/voxelWorldBuilder';
import {
  buildMirrorCacheKey,
  fetchMirrorLlmStatus,
  requestMirrorLlmEnrichment,
} from './services/mirrorLlmClient';
import { resolveCivAudioProfile } from './utils/civAudioProfile';
import { soundFx } from './utils/soundFx';

type GameState = 'title' | 'playing';

const CUSTOM_GENES_STORAGE_KEY = 'civ_bio_custom_genes_v1';
const FUN_PROGRESS_STORAGE_KEY = 'civ_bio_fun_progress_v1';
const BASE_MS_PER_EPOCH = 6500;

function loadSavedCustomGenes(): GeneNode[] {
  try {
    const raw = localStorage.getItem(CUSTOM_GENES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadFunProgress(): FunProgressState {
  try {
    const raw = localStorage.getItem(FUN_PROGRESS_STORAGE_KEY);
    if (!raw) return { ...INITIAL_FUN_PROGRESS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...INITIAL_FUN_PROGRESS };
    return {
      score: typeof parsed.score === 'number' ? parsed.score : 0,
      combo: typeof parsed.combo === 'number' ? parsed.combo : 0,
      bestCombo: typeof parsed.bestCombo === 'number' ? parsed.bestCombo : 0,
      discoveredRecipeIds: Array.isArray(parsed.discoveredRecipeIds)
        ? parsed.discoveredRecipeIds
        : [],
      claimedBountyIds: Array.isArray(parsed.claimedBountyIds) ? parsed.claimedBountyIds : [],
      dispatchesResolved:
        typeof parsed.dispatchesResolved === 'number' ? parsed.dispatchesResolved : 0,
      rouletteSpins: typeof parsed.rouletteSpins === 'number' ? parsed.rouletteSpins : 0,
      usedMirrorSplit: Boolean(parsed.usedMirrorSplit),
    };
  } catch {
    return { ...INITIAL_FUN_PROGRESS };
  }
}

function treeModelPlaceholderTitle(presetId: string): string {
  return PRESET_EXPERIMENTS.find((p) => p.id === presetId)?.name.slice(0, 24) ?? '自定义镜像挑战';
}

function getInitialGameState(): GameState {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'playing';
    }
  }
  return 'title';
}

export default function App() {
  const [experienceShell, setExperienceShell] = useState<'settlement' | 'legacy'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'legacy' || params.get('autostart') === '1') {
        return 'legacy';
      }
    }
    return 'settlement';
  });
  const [gameState, setGameState] = useState<GameState>(getInitialGameState);
  const [activePresetId, setActivePresetId] = useState<string>('baseline');
  const [customGenes, setCustomGenes] = useState<GeneNode[]>(() => loadSavedCustomGenes());
  const [presetExtraGenes, setPresetExtraGenes] = useState<GeneNode[]>([]);
  const [overrides, setOverrides] = useState<Record<string, GeneControlState>>(
    () => ({ ...PRESET_EXPERIMENTS[0].overrides }),
  );
  const [selectedEpoch, setSelectedEpoch] = useState<EpochNumber>(5);
  const [isPlayingTimeline, setIsPlayingTimeline] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<EvolutionSpeed>(1);
  const [epochProgress, setEpochProgress] = useState<number>(0);
  // Deterministic baseline mode enabled by default per CIV-BIO specification
  const [stochasticEnabled, setStochasticEnabled] = useState<boolean>(false);
  const [worldlineSeed, setWorldlineSeed] = useState<number>(4821);
  const [interventions, setInterventions] = useState<GodIntervention[]>([]);
  const [resolvedDilemmaEpochs, setResolvedDilemmaEpochs] = useState<number[]>([]);
  const [showBaseline, setShowBaseline] = useState<boolean>(true);
  const [splitRatio, setSplitRatio] = useState<number>(0);

  // 3D Voxel Diorama Camera, Controls & HUD State
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('isometric');
  const [cameraPresetTrigger, setCameraPresetTrigger] = useState<number>(0);
  const [geneDrawerOpen, setGeneDrawerOpen] = useState<boolean>(false);
  const [theatreCollapsed, setTheatreCollapsed] = useState<boolean>(true);
  const [finaleTourActive, setFinaleTourActive] = useState<boolean>(false);
  const [finaleTourStage, setFinaleTourStage] = useState<number>(0);
  const [hoverInfo, setHoverInfo] = useState<VoxelHoverInfo | null>(null);
  const [selectedVignette, setSelectedVignette] = useState<CitizenVignette | null>(null);
  const [projectedPins, setProjectedPins] = useState<ProjectedLandmarkPin[]>([]);
  const [projectedAnchors, setProjectedAnchors] = useState<Record<string, ProjectedAnchorPos>>({});
  const [focusPoint, setFocusPoint] = useState<FocusPointCue | null>(null);
  const [miracleCue, setMiracleCue] = useState<MiracleCue | null>(null);

  // God-Hand Tactile Loop + Live Omen + Floating 3D Whispers
  const [godHandTool, setGodHandTool] = useState<GodHandToolId>('observe');
  const [timeOfDayMode, setTimeOfDayMode] = useState<TimeOfDayMode>('dusk');
  const [livingPulse, setLivingPulse] = useState<LivingWorldPulse>(() => createInitialLivingPulse());
  const [godHandCue, setGodHandCue] = useState<GodHandTriggerCue | null>(null);
  const [whispers, setWhispers] = useState<Floating3DWhisper[]>([]);
  const [activeOmen, setActiveOmen] = useState<LiveOmenEvent | null>(null);
  const [omenModalOpen, setOmenModalOpen] = useState<boolean>(false);

  // Modals, Drawers & Audio
  const [llmConfigured, setLlmConfigured] = useState<boolean>(false);
  const [llmEnrichmentMap, setLlmEnrichmentMap] = useState<Record<string, QwenMirrorEnrichment>>({});
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [codexOpen, setCodexOpen] = useState<boolean>(false);
  const [atlasOpen, setAtlasOpen] = useState<boolean>(false);
  const [customModalOpen, setCustomModalOpen] = useState<boolean>(false);
  const [pulseKey, setPulseKey] = useState<number>(0);
  const [crisisShakeKey, setCrisisShakeKey] = useState<number>(0);
  const [discoveredAtlas, setDiscoveredAtlas] = useState<Record<string, DiscoveredCivEntry>>(() =>
    loadDiscoveredAtlas(),
  );
  const [decisionAftermath, setDecisionAftermath] = useState<DecisionAftermath | null>(null);
  const [timeLockEnabled, setTimeLockEnabled] = useState<boolean>(false);
  const [maxReachedEpoch, setMaxReachedEpoch] = useState<EpochNumber>(1);
  const [telemetry, setTelemetry] = useState<PlayerTelemetry>(() => createInitialTelemetry(false));
  const [activeMicroDive, setActiveMicroDive] = useState<MicroDiveScenario | null>(null);
  const [mirrorReportOpen, setMirrorReportOpen] = useState<boolean>(false);
  const [cyanoAcknowledged, setCyanoAcknowledged] = useState<boolean>(false);

  // High-Agency Fun Systems (Chaos Roulette, Reigns Dispatches, Secret Recipes, Bounties)
  const [funProgress, setFunProgress] = useState<FunProgressState>(() => loadFunProgress());
  const [rouletteVisible, setRouletteVisible] = useState<boolean>(false);
  const [rouletteSpinning, setRouletteSpinning] = useState<boolean>(false);
  const [lastRouletteResult, setLastRouletteResult] = useState<RouletteSpinResult | null>(null);
  const [dispatchOpen, setDispatchOpen] = useState<boolean>(false);
  const [activeDispatch, setActiveDispatch] = useState<CivilizationDispatch | null>(null);
  const [resolvedDispatchChoice, setResolvedDispatchChoice] = useState<DispatchChoice | null>(null);
  const [alchemyOpen, setAlchemyOpen] = useState<boolean>(false);
  const [sovereignOpen, setSovereignOpen] = useState<boolean>(false);
  const [finaleBannerDismissed, setFinaleBannerDismissed] = useState<boolean>(false);
  const [usedNlForge, setUsedNlForge] = useState<boolean>(false);

  // Steam-Grade Trial Run, Live Savage Mirror Narrator, Evidence Log & 12-Ending Wall
  const [trialModalOpen, setTrialModalOpen] = useState<boolean>(false);
  const [trialModalTab, setTrialModalTab] = useState<'scenarios' | 'endings'>('scenarios');
  const [trialState, setTrialState] = useState<TrialRunState | null>(null);
  const [mirrorComment, setMirrorComment] = useState<(MirrorCommentResult & { id: number }) | null>(null);
  const [evidenceLog, setEvidenceLog] = useState<VerdictEvidenceItem[]>([]);
  const [unlockedEndings, setUnlockedEndings] = useState<Record<string, UnlockedEndingEntry>>(() =>
    loadUnlockedEndings(),
  );
  const [mirrorWeb, setMirrorWeb] = useState<MirrorWorldWebState>(() => createInitialMirrorWeb());
  const [webModalOpen, setWebModalOpen] = useState<boolean>(false);
  const [participant, setParticipant] = useState<ParticipantPersona | null>(null);
  const [activeParadigmId, setActiveParadigmId] = useState<ParadigmTrackId>('earth0_baseline');
  const [livingSeeds, setLivingSeeds] = useState<LivingEventSeed[]>(() =>
    createInitialSeedEcosystem(null, 'earth0_baseline'),
  );
  const [participantModalOpen, setParticipantModalOpen] = useState<boolean>(false);
  const [seedsDrawerOpen, setSeedsDrawerOpen] = useState<boolean>(false);
  const [activeBoomerangSeed, setActiveBoomerangSeed] = useState<LivingEventSeed | null>(null);
  const [backlashHighlight, setBacklashHighlight] = useState<string | null>(null);
  const [activeLens, setActiveLens] = useState<ObservatoryLens>('world');
  const [uiMode, setUiMode] = useState<'experiencer' | 'god_observatory'>('experiencer');
  const [civLmHistory, setCivLmHistory] = useState<CivLmEventRecord[]>([
    { epoch: 1, token: 'ERA_E1', label: '第一代·拓荒' },
  ]);
  const [civLmBias, setCivLmBias] = useState<number[]>(() => loadCivLmPlayerBias());
  const [lastCivLmInference, setLastCivLmInference] = useState<CivLmInferenceResult | null>(null);
  const [promptBusy, setPromptBusy] = useState<boolean>(false);
  const [currentSituation, setCurrentSituation] = useState<{
    headline: string;
    narrative: string;
    choices: ExperiencerChoice[];
  }>(() => buildInitialSituation(1, '无名观测者', '0号基准'));
  const [tectonicState, setTectonicState] = useState<CulturalTectonicState>(() =>
    createInitialTectonicState(INEVITABILITY_THESES[0]),
  );
  const [nerveRailOpen, setNerveRailOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  const [liveFeed, setLiveFeed] = useState<LiveFeedEntry[]>([]);
  const [hormoneDeltas, setHormoneDeltas] = useState<Partial<Record<'dop' | 'oxy' | 'cor' | 'adr' | 'ser' | 'mel', number>>>({});
  const prevHormonesRef = useRef<Record<'dop' | 'oxy' | 'cor' | 'adr' | 'ser' | 'mel', number> | null>(null);
  const [locale, setLocale] = useState<AppLocale>(() => loadAppLocale());
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [userSettings, setUserSettings] = useState<AppUserSettings>(() => loadUserSettings());
  const [savedRun, setSavedRun] = useState<RunSaveSnapshot | null>(() => loadRunSnapshot());
  const [localDirectorStatus, setLocalDirectorStatus] = useState<'idle' | 'thinking' | 'live'>('idle');
  const directorReqSeqRef = useRef<number>(0);
  const storyMemoryRef = useRef<string[]>([]);
  const [bowlSkyIntroOpen, setBowlSkyIntroOpen] = useState<boolean>(false);
  const [bowlSkyState, setBowlSkyState] = useState<BowlSkyStoryState | null>(null);
  const [bowlSkyEpiphanyOpen, setBowlSkyEpiphanyOpen] = useState<boolean>(false);
  const [epiphanyLiveReply, setEpiphanyLiveReply] = useState<{
    descendantReply: string;
    mirrorReflection: string;
  } | null>(null);
  const [epiphanyBusy, setEpiphanyBusy] = useState<boolean>(false);
  const bowlSkyActSnapshotsRef = useRef<
    Partial<
      Record<
        2 | 3,
        {
          story: BowlSkyStoryState;
          tectonic: CulturalTectonicState;
          overrides: Record<string, GeneControlState>;
        }
      >
    >
  >({});
  const [funToast, setFunToast] = useState<{
    id: number;
    tag: string;
    title: string;
    subtitle: string;
    scoreBonus: number;
  } | null>(null);

  const pulseSeqRef = useRef<number>(0);
  const crisisSeqRef = useRef<number>(0);
  const miracleSeqRef = useRef<number>(0);
  const focusSeqRef = useRef<number>(0);
  const godHandSeqRef = useRef<number>(0);
  const prevArchStyleRef = useRef<string | null>(null);
  const lastCrisisIdRef = useRef<string | null>(null);
  const resumeAfterDilemmaRef = useRef<boolean>(false);
  const isDraggingCurtainRef = useRef<boolean>(false);
  const rouletteTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastRollIdRef = useRef<string | null>(null);
  const dispatchSeqRef = useRef<number>(0);
  const toastSeqRef = useRef<number>(0);
  const e3AutoDiveDoneRef = useRef<boolean>(false);
  const prepSecAccRef = useRef<number>(0);
  const runStartMsRef = useRef<number>(Date.now());
  const microDiveOpenedAtRef = useRef<number>(Date.now());
  const mirrorSeqRef = useRef<number>(0);
  const mirrorTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  useEffect(() => {
    soundFx.setEnabled(soundEnabled);
    soundFx.setAmbientActive(gameState === 'playing' && soundEnabled);
  }, [soundEnabled, gameState]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_GENES_STORAGE_KEY, JSON.stringify(customGenes));
    } catch {
      // Ignore storage quota errors
    }
  }, [customGenes]);

  useEffect(() => {
    try {
      localStorage.setItem(FUN_PROGRESS_STORAGE_KEY, JSON.stringify(funProgress));
    } catch {
      // Ignore storage quota errors
    }
  }, [funProgress]);

  useEffect(() => {
    return () => {
      if (rouletteTimerRef.current) window.clearTimeout(rouletteTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (mirrorTimerRef.current) window.clearTimeout(mirrorTimerRef.current);
    };
  }, []);

  const bumpPulse = useCallback(() => {
    pulseSeqRef.current += 1;
    setPulseKey(pulseSeqRef.current);
  }, []);

  const bumpCrisisShake = useCallback(() => {
    crisisSeqRef.current += 1;
    setCrisisShakeKey(crisisSeqRef.current);
  }, []);

  const triggerMiracle = useCallback(
    (kind: MiracleCue['kind'], accentHex: number) => {
      miracleSeqRef.current += 1;
      setMiracleCue({ seq: miracleSeqRef.current, kind, accentHex });
    },
    [],
  );

  const emitMirrorComment = useCallback(
    (event: MirrorTriggerEvent, epochOverride?: EpochNumber) => {
      mirrorSeqRef.current += 1;
      const elapsedSec = Math.max(0, (Date.now() - runStartMsRef.current) / 1000);
      const res = evaluateMirrorComment(event, {
        epoch: epochOverride ?? selectedEpoch,
        elapsedSec,
        seq: mirrorSeqRef.current,
      });
      setMirrorComment({ ...res, id: mirrorSeqRef.current });
      setLiveFeed((prev) => [
        {
          id: mirrorSeqRef.current,
          tag: res.tag,
          text: res.quip,
          tone:
            event.kind === 'seed_mutated' || event.kind === 'seed_backlash'
              ? 'mutation'
              : res.tone,
          epoch: epochOverride ?? selectedEpoch,
          elapsedSec: Math.round(elapsedSec),
        },
        ...prev.slice(0, 29),
      ]);
      if (res.evidence) {
        setEvidenceLog((prev) => [...prev.slice(-24), res.evidence!]);
      }
      soundFx.playMirrorQuip();
      if (mirrorTimerRef.current) window.clearTimeout(mirrorTimerRef.current);
      mirrorTimerRef.current = window.setTimeout(() => {
        setMirrorComment(null);
      }, 5600);
    },
    [selectedEpoch],
  );

  const allGenes = useMemo(() => {
    const map = new Map<string, GeneNode>();
    for (const g of BASE_GENES) map.set(g.id, g);
    for (const g of presetExtraGenes) map.set(g.id, g);
    for (const g of customGenes) map.set(g.id, g);
    return Array.from(map.values());
  }, [presetExtraGenes, customGenes]);

  const baselineRun = useMemo(() => runBaselineSimulation(5), []);

  const simulationRun = useMemo(() => {
    const webMod = deriveWebPhysicsModifier(mirrorWeb);
    const mergedInterventions = webMod
      ? [...interventions, { epoch: selectedEpoch, mortalRipple: webMod }]
      : interventions;
    return runSimulation({
      genes: allGenes,
      overrides,
      interventions: mergedInterventions,
      maxEpoch: 5,
      stochastic: stochasticEnabled,
      seed: worldlineSeed,
    });
  }, [allGenes, overrides, interventions, stochasticEnabled, worldlineSeed, mirrorWeb, selectedEpoch]);

  const kindnessRegime = useMemo(() => getKindnessRegime(mirrorWeb), [mirrorWeb]);
  const localeStrings = useMemo(() => getLocaleStrings(locale), [locale]);
  const currentShareCode = useMemo(
    () =>
      encodeWorkshopShareCode({
        title: treeModelPlaceholderTitle(activePresetId),
        seed: worldlineSeed,
        stochasticEnabled,
        overrides,
        customGenes,
      }),
    [activePresetId, worldlineSeed, stochasticEnabled, overrides, customGenes],
  );

  const baseTreeModel = useMemo(
    () =>
      buildMorphogenesisTree(
        simulationRun,
        baselineRun,
        allGenes,
        overrides,
        selectedEpoch,
        { seed: worldlineSeed, chaosEnabled: stochasticEnabled },
      ),
    [simulationRun, baselineRun, allGenes, overrides, selectedEpoch, worldlineSeed, stochasticEnabled],
  );

  const mirrorCacheKey = useMemo(
    () =>
      buildMirrorCacheKey(
        overrides,
        baseTreeModel.chaosMirror,
        baseTreeModel.culturalEvolution.displayCivilizationName,
      ),
    [overrides, baseTreeModel.chaosMirror, baseTreeModel.culturalEvolution.displayCivilizationName],
  );

  const activeLlmEnrichment = llmEnrichmentMap[mirrorCacheKey] ?? null;

  const treeModel = useMemo(
    () =>
      activeLlmEnrichment
        ? buildMorphogenesisTree(
            simulationRun,
            baselineRun,
            allGenes,
            overrides,
            selectedEpoch,
            {
              seed: worldlineSeed,
              chaosEnabled: stochasticEnabled,
              llmEnrichment: activeLlmEnrichment,
            },
          )
        : baseTreeModel,
    [
      activeLlmEnrichment,
      baseTreeModel,
      simulationRun,
      baselineRun,
      allGenes,
      overrides,
      selectedEpoch,
      worldlineSeed,
      stochasticEnabled,
    ],
  );

  const mirrorArch = useMemo(
    () =>
      resolveArchProfile({
        run: simulationRun,
        overrides,
        epoch: selectedEpoch,
        isEarthZero: false,
      }),
    [simulationRun, overrides, selectedEpoch],
  );

  // Core 3D Voxel Floating Geological Slice Diorama Models (Earth 0 vs Mirror World)
  const earth0World = useMemo(
    () =>
      buildVoxelWorldModel({
        run: baselineRun,
        overrides: PRESET_EXPERIMENTS[0].overrides,
        epoch: selectedEpoch,
        isEarthZero: true,
        civilizationName: '0 号现实地球',
        chaosMirror: null,
        treeModel: null,
      }),
    [baselineRun, selectedEpoch],
  );

  const mirrorWorld = useMemo(
    () =>
      buildVoxelWorldModel({
        run: simulationRun,
        overrides,
        epoch: selectedEpoch,
        isEarthZero: false,
        civilizationName: treeModel.culturalEvolution.displayCivilizationName,
        chaosMirror: treeModel.chaosMirror,
        treeModel,
        tectonicState,
      }),
    [simulationRun, overrides, selectedEpoch, treeModel, tectonicState],
  );

  const mirrorTopology = useMemo(
    () => resolveTerrainTopology(mirrorArch.id, false),
    [mirrorArch.id],
  );

  const mirrorPhenomenon = useMemo(
    () =>
      resolvePhenomenonProfile({
        run: simulationRun,
        overrides,
        epoch: selectedEpoch,
        archStyleId: mirrorArch.id,
        isEarthZero: false,
      }),
    [simulationRun, overrides, selectedEpoch, mirrorArch.id],
  );

  const mirrorAudioProfile = useMemo(
    () => resolveCivAudioProfile(mirrorArch.id, selectedEpoch),
    [mirrorArch.id, selectedEpoch],
  );

  const narrativePacket = useMemo(
    () =>
      buildNarrativeTheatrePacket({
        simulation: simulationRun,
        epoch: selectedEpoch,
        overrides,
        allGenes,
        treeModel,
        chaosMirror: treeModel.chaosMirror,
        archStyleId: mirrorArch.id,
      }),
    [simulationRun, selectedEpoch, overrides, allGenes, treeModel, mirrorArch.id],
  );

  const activeDilemma = useMemo(() => {
    if (bowlSkyState?.active) return null;
    if (gameState !== 'playing') return null;
    if (activeMicroDive || mirrorReportOpen || finaleTourActive) return null;
    return resolveCrossroadsDilemma({
      simulation: simulationRun,
      epoch: selectedEpoch,
      overrides,
      resolvedEpochs: resolvedDilemmaEpochs,
      chaosMirror: treeModel.chaosMirror,
    });
  }, [
    bowlSkyState?.active,
    gameState,
    activeMicroDive,
    mirrorReportOpen,
    finaleTourActive,
    simulationRun,
    selectedEpoch,
    overrides,
    resolvedDilemmaEpochs,
    treeModel.chaosMirror,
  ]);

  const mesoPower = useMemo(
    () =>
      resolveMesoPowerProfile({
        run: simulationRun,
        overrides,
        epoch: selectedEpoch,
        archStyleId: mirrorArch.id,
      }),
    [simulationRun, overrides, selectedEpoch, mirrorArch.id],
  );

  const absurdityEvent = useMemo(
    () =>
      resolvePureAbsurdityEvent({
        epoch: selectedEpoch,
        stochasticEnabled,
        seed: worldlineSeed,
      }),
    [selectedEpoch, stochasticEnabled, worldlineSeed],
  );

  const mimeticTheme = useMemo(
    () =>
      resolveMimeticTheme({
        overrides,
        archStyleId: mirrorArch.id,
        epoch: selectedEpoch,
      }),
    [overrides, mirrorArch.id, selectedEpoch],
  );

  const cyanobacteria = useMemo(
    () =>
      resolveCyanobacteriaTakeover({
        run: simulationRun,
        overrides,
        epoch: selectedEpoch,
      }),
    [simulationRun, overrides, selectedEpoch],
  );

  const mirrorReport = useMemo(
    () =>
      buildSpeculumMirrorReport({
        telemetry,
        run: simulationRun,
        epoch: selectedEpoch,
        civilizationName: treeModel.culturalEvolution.displayCivilizationName,
        archStyleLabel: mirrorArch.styleLabel,
        topologyLabel: mirrorTopology.label,
        earthDivergence: treeModel.chaosMirror.metrics.earthDivergence,
        mesoPower,
        cyanobacteria,
      }),
    [
      telemetry,
      simulationRun,
      selectedEpoch,
      treeModel.culturalEvolution.displayCivilizationName,
      mirrorArch.styleLabel,
      mirrorTopology.label,
      treeModel.chaosMirror.metrics.earthDivergence,
      mesoPower,
      cyanobacteria,
    ],
  );

  // Sync live omen when world or epoch shifts significantly
  useEffect(() => {
    if (gameState !== 'playing') {
      setActiveOmen(null);
      setOmenModalOpen(false);
      return;
    }
    const omen = buildLiveOmenForWorld({
      world: mirrorWorld,
      run: simulationRun,
      overrides,
      epoch: selectedEpoch,
      seed: worldlineSeed,
    });
    setActiveOmen(omen);
    setOmenModalOpen(false);
  }, [gameState, mirrorWorld, simulationRun, overrides, selectedEpoch, worldlineSeed]);

  // Auto-expire floating 3D whispers cleanly
  useEffect(() => {
    if (whispers.length === 0) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setWhispers((prev) => prev.filter((w) => now - w.createdAt < w.durationMs));
    }, 500);
    return () => window.clearInterval(timer);
  }, [whispers.length]);

  const worldAnchors = useMemo<WorldAnchorSpec[]>(() => {
    const list: WorldAnchorSpec[] = whispers.map((w) => ({
      id: w.id,
      x: w.worldPos.x,
      y: w.worldPos.y,
      z: w.worldPos.z,
    }));
    if (activeOmen) {
      list.push({
        id: activeOmen.id,
        x: activeOmen.worldPos.x,
        y: activeOmen.worldPos.y,
        z: activeOmen.worldPos.z,
      });
    }
    return list;
  }, [whispers, activeOmen]);

  useEffect(() => {
    setMaxReachedEpoch((prev) => (selectedEpoch > prev ? selectedEpoch : prev));
  }, [selectedEpoch]);

  useEffect(() => {
    if (cyanobacteria.active) {
      setGeneDrawerOpen(false);
      setIsPlayingTimeline(false);
      if (godHandTool === 'meteor' || godHandTool === 'bless') {
        setGodHandTool('observe');
      }
    }
  }, [cyanobacteria.active, godHandTool]);

  useEffect(() => {
    if (!activeDilemma) {
      lastCrisisIdRef.current = null;
      return;
    }
    if (lastCrisisIdRef.current !== activeDilemma.id) {
      lastCrisisIdRef.current = activeDilemma.id;
      resumeAfterDilemmaRef.current = isPlayingTimeline;
      setIsPlayingTimeline(false);
      soundFx.playCrisisImpact();
      bumpCrisisShake();
    }
  }, [activeDilemma, isPlayingTimeline, bumpCrisisShake]);

  // Discover civilization archetypes into persistent Heretic Atlas
  useEffect(() => {
    if (gameState !== 'playing') return;
    setDiscoveredAtlas((prev) => {
      const { next } = recordDiscovery(prev, {
        archStyleId: mirrorArch.id,
        civilizationName: narrativePacket.civilizationName,
        archLabel: mirrorArch.styleLabel,
        socialLabel: mirrorArch.socialLabel,
        wonderKey: narrativePacket.wonderKey,
        peakDivergence: treeModel.chaosMirror.metrics.earthDivergence,
        testimonyQuote: narrativePacket.testimony.quote,
      });
      return next;
    });
  }, [
    gameState,
    mirrorArch.id,
    mirrorArch.styleLabel,
    mirrorArch.socialLabel,
    narrativePacket.civilizationName,
    narrativePacket.wonderKey,
    narrativePacket.testimony.quote,
    treeModel.chaosMirror.metrics.earthDivergence,
  ]);

  const currentSnapshot =
    simulationRun.epochs.find((e) => e.epoch === selectedEpoch) ?? simulationRun.finalEpoch;
  const baselineSnapshot =
    baselineRun.epochs.find((e) => e.epoch === selectedEpoch) ?? baselineRun.finalEpoch;

  useEffect(() => {
    const maxDebt = Math.max(
      currentSnapshot.debts.eco,
      currentSnapshot.debts.ali,
      currentSnapshot.debts.cog,
      currentSnapshot.debts.vio,
    );
    const tension = Math.min(
      1,
      Math.max(maxDebt / 100, treeModel.chaosMirror.metrics.earthDivergence / 100),
    );
    soundFx.setTensionLevel(tension);
  }, [currentSnapshot.debts, treeModel.chaosMirror.metrics.earthDivergence]);

  useEffect(() => {
    soundFx.setProfile(mirrorAudioProfile);
    if (gameState === 'playing' && prevArchStyleRef.current && prevArchStyleRef.current !== mirrorArch.id) {
      soundFx.playCivSignature(mirrorAudioProfile);
    }
    prevArchStyleRef.current = mirrorArch.id;
  }, [mirrorAudioProfile, mirrorArch.id, gameState]);

  const showFunToast = useCallback(
    (tag: string, title: string, subtitle: string, scoreBonus: number) => {
      toastSeqRef.current += 1;
      setFunToast({ id: toastSeqRef.current, tag, title, subtitle, scoreBonus });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setFunToast(null);
      }, 4200);
    },
    [],
  );

  // Evaluate live Secret Recipes, Cosmic Bounties, Creator Rank, Fever Multiplier, and Breaking News Ticker
  const matchedRecipes = useMemo(() => evaluateMatchedRecipes(overrides), [overrides]);
  const creatorRank = useMemo(() => resolveCreatorRank(funProgress.score), [funProgress.score]);
  const feverTier = useMemo(() => resolveFeverTier(funProgress.combo), [funProgress.combo]);

  const psychRadar = useMemo(
    () =>
      computePsychRadar({
        telemetry,
        funProgress,
        overrides,
      }),
    [telemetry, funProgress, overrides],
  );

  const verdictEnding = useMemo(
    () =>
      resolveVerdictEnding({
        telemetry,
        funProgress,
        overrides,
        simulation: simulationRun,
        cyanobacteriaActive: cyanobacteria.active,
        radar: psychRadar,
      }),
    [telemetry, funProgress, overrides, simulationRun, cyanobacteria.active, psychRadar],
  );

  // Persist newly unlocked verdict ending whenever courtroom opens (+ Steamworks bridge)
  useEffect(() => {
    if (!mirrorReportOpen) return;
    unlockSteamAchievement(verdictEnding.id);
    setUnlockedEndings((prev) =>
      saveUnlockedEnding(prev, {
        endingId: verdictEnding.id,
        unlockedAt: Date.now(),
        civilizationName: treeModel.culturalEvolution.displayCivilizationName,
        earthDivergence: treeModel.chaosMirror.metrics.earthDivergence,
      }),
    );
  }, [
    mirrorReportOpen,
    verdictEnding.id,
    treeModel.culturalEvolution.displayCivilizationName,
    treeModel.chaosMirror.metrics.earthDivergence,
  ]);
  const hasMonopolyOverride = useMemo(
    () => Object.values(overrides).some((ov) => ov.distribution === 'monopoly' && ov.mode !== 'knocked_out'),
    [overrides],
  );

  const cosmicBounties = useMemo(
    () =>
      evaluateCosmicBounties({
        simulation: simulationRun,
        earthDivergence: treeModel.chaosMirror.metrics.earthDivergence,
        progress: funProgress,
        livingPulse,
        customGenesCount: customGenes.length,
        microDivesCompleted: telemetry.microDivesCompleted,
        hasMonopolyOrNlGene: hasMonopolyOverride || usedNlForge,
      }),
    [
      simulationRun,
      treeModel.chaosMirror.metrics.earthDivergence,
      funProgress,
      livingPulse,
      customGenes.length,
      telemetry.microDivesCompleted,
      hasMonopolyOverride,
      usedNlForge,
    ],
  );

  const liveNewsHeadlines = useMemo(
    () =>
      buildLiveNewsTickerHeadlines({
        overrides,
        simulation: simulationRun,
        epoch: selectedEpoch,
        civilizationName: treeModel.culturalEvolution.displayCivilizationName,
        earthDivergence: treeModel.chaosMirror.metrics.earthDivergence,
        livingPulse,
        matchedRecipes,
      }),
    [
      overrides,
      simulationRun,
      selectedEpoch,
      treeModel.culturalEvolution.displayCivilizationName,
      treeModel.chaosMirror.metrics.earthDivergence,
      livingPulse,
      matchedRecipes,
    ],
  );

  // Track Mirror Split Curtain usage for Bounty
  useEffect(() => {
    if (gameState === 'playing' && splitRatio > 0.05 && splitRatio < 0.95 && !funProgress.usedMirrorSplit) {
      setFunProgress((prev) => ({ ...prev, usedMirrorSplit: true }));
    }
  }, [gameState, splitRatio, funProgress.usedMirrorSplit]);

  // Automatically unlock newly matched Secret Recipes
  useEffect(() => {
    if (gameState !== 'playing' || matchedRecipes.length === 0) return;
    const newlyUnlocked = matchedRecipes.filter(
      (r) => !funProgress.discoveredRecipeIds.includes(r.id),
    );
    if (newlyUnlocked.length === 0) return;

    const bonus = newlyUnlocked.reduce((acc, r) => acc + r.rewardScore, 0);
    setFunProgress((prev) => {
      const merged = new Set(prev.discoveredRecipeIds);
      for (const r of newlyUnlocked) merged.add(r.id);
      const nextCombo = prev.combo + newlyUnlocked.length;
      return {
        ...prev,
        score: prev.score + bonus,
        combo: nextCombo,
        bestCombo: Math.max(prev.bestCombo, nextCombo),
        discoveredRecipeIds: Array.from(merged),
      };
    });
    const lead = newlyUnlocked[0];
    showFunToast('禁忌配方解锁', lead.title, lead.flavorHeadline, bonus);
    soundFx.playCivSignature(mirrorAudioProfile);
    triggerMiracle('epoch_bloom', 0xfbbf24);
  }, [
    gameState,
    matchedRecipes,
    funProgress.discoveredRecipeIds,
    showFunToast,
    mirrorAudioProfile,
    triggerMiracle,
  ]);

  // Automatically claim newly completed Cosmic Bounties
  useEffect(() => {
    if (gameState !== 'playing') return;
    const newlyCompleted = cosmicBounties.filter(
      (b) => b.completed && !funProgress.claimedBountyIds.includes(b.id),
    );
    if (newlyCompleted.length === 0) return;

    const bonus = newlyCompleted.reduce((acc, b) => acc + b.rewardScore, 0);
    setFunProgress((prev) => {
      const merged = new Set(prev.claimedBountyIds);
      for (const b of newlyCompleted) merged.add(b.id);
      return {
        ...prev,
        score: prev.score + bonus,
        claimedBountyIds: Array.from(merged),
      };
    });
    const lead = newlyCompleted[0];
    showFunToast('造物悬赏达成', lead.title, lead.description, bonus);
    soundFx.playBlessingSpark();
  }, [gameState, cosmicBounties, funProgress.claimedBountyIds, showFunToast]);

  useEffect(() => {
    const controller = new AbortController();
    fetchMirrorLlmStatus(controller.signal).then((st) => {
      setLlmConfigured(st.llmConfigured);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!llmConfigured || gameState !== 'playing' || activeLlmEnrichment) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      requestMirrorLlmEnrichment({
        overrides,
        chaosMirror: baseTreeModel.chaosMirror,
        civilizationName: baseTreeModel.culturalEvolution.displayCivilizationName,
        signal: controller.signal,
      }).then((resp) => {
        if (resp.mode === 'qwen_live' && resp.enrichments) {
          setLlmEnrichmentMap((prev) => ({
            ...prev,
            [mirrorCacheKey]: resp.enrichments!,
          }));
        }
      });
    }, 320);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    llmConfigured,
    gameState,
    activeLlmEnrichment,
    mirrorCacheKey,
    overrides,
    baseTreeModel.chaosMirror,
    baseTreeModel.culturalEvolution.displayCivilizationName,
  ]);

  // Real prepSeconds telemetry tracker (Blindspot #6: Infinite Prep Sanctuary)
  useEffect(() => {
    if (gameState !== 'playing') return;
    const isPreparing =
      geneDrawerOpen ||
      codexOpen ||
      atlasOpen ||
      customModalOpen ||
      (uiMode === 'god_observatory' && !isPlayingTimeline);
    if (!isPreparing) return;

    const timer = window.setInterval(() => {
      prepSecAccRef.current += 5;
      setTelemetry((prev) => ({ ...prev, prepSeconds: prev.prepSeconds + 5 }));
    }, 5000);
    return () => window.clearInterval(timer);
  }, [gameState, geneDrawerOpen, codexOpen, atlasOpen, customModalOpen, uiMode, isPlayingTimeline]);

  // Era-by-era playback timer (with E3 automatic mortal Micro-Dive climax in live timeline run)
  useEffect(() => {
    if (
      gameState !== 'playing' ||
      !isPlayingTimeline ||
      activeDilemma ||
      activeMicroDive ||
      sovereignOpen
    ) {
      setEpochProgress(0);
      return;
    }
    if (selectedEpoch >= 5) {
      setIsPlayingTimeline(false);
      setEpochProgress(0);
      return;
    }

    const durationMs = BASE_MS_PER_EPOCH / playbackSpeed;
    const startTs = performance.now();
    const timer = window.setInterval(() => {
      const pct = Math.min(1, (performance.now() - startTs) / durationMs);
      setEpochProgress(pct);
      if (pct >= 1) {
        setEpochProgress(0);
        setSelectedEpoch((prev) => {
          if (prev >= 5) {
            setIsPlayingTimeline(false);
            return 5;
          }
          const next = (prev + 1) as EpochNumber;
          soundFx.playEpochAdvance(next);
          triggerMiracle('epoch_bloom', 0xd9b166);
          bumpPulse();
          if (next === 3 && !e3AutoDiveDoneRef.current && !cyanobacteria.active) {
            e3AutoDiveDoneRef.current = true;
            setIsPlayingTimeline(false);
            setActiveMicroDive(
              resolveMicroDiveScenario({
                archStyleId: mirrorArch.id,
                overrides,
                epoch: 3,
                mesoPower,
                simulation: simulationRun,
              }),
            );
          }
          if (next >= 5) setIsPlayingTimeline(false);
          return next;
        });
      }
    }, 80);

    return () => window.clearInterval(timer);
  }, [
    gameState,
    isPlayingTimeline,
    activeDilemma,
    activeMicroDive,
    sovereignOpen,
    selectedEpoch,
    playbackSpeed,
    bumpPulse,
    triggerMiracle,
    cyanobacteria.active,
    mirrorArch.id,
    overrides,
    mesoPower,
    simulationRun,
  ]);

  const activePresetName =
    PRESET_EXPERIMENTS.find((p) => p.id === activePresetId)?.name ?? '镜像自由实验';

  const handleStartTrialScenario = useCallback(
    (scenario: TrialScenario) => {
      setTrialModalOpen(false);
      setActivePresetId('custom');
      setPresetExtraGenes([]);
      setOverrides({ ...scenario.overrides });
      setInterventions([]);
      setResolvedDilemmaEpochs([]);
      setDecisionAftermath(null);
      setActiveMicroDive(null);
      setSelectedVignette(null);
      setMirrorReportOpen(false);
      setCyanoAcknowledged(false);
      setFinaleBannerDismissed(false);
      setEvidenceLog([]);
      setMirrorWeb(createInitialMirrorWeb());
      e3AutoDiveDoneRef.current = false;
      runStartMsRef.current = Date.now();
      setStochasticEnabled(scenario.stochasticEnabled);
      setTimeLockEnabled(scenario.timeLockEnabled);
      setMaxReachedEpoch(1);
      setSelectedEpoch(1);
      setTelemetry(createInitialTelemetry(scenario.timeLockEnabled));
      setLivingPulse(createInitialLivingPulse());
      setTrialState(createTrialRunState(scenario.id));
      setGameState('playing');
      setIsPlayingTimeline(false);
      setSplitRatio(0);
      setFinaleTourActive(false);
      soundFx.setAmbientActive(soundEnabled);
      soundFx.playGavelStrike();
      triggerMiracle('singularity_beam', 0xd9b166);
      emitMirrorComment({ kind: 'trial_start', scenarioTitle: scenario.title }, 1);
      bumpPulse();
    },
    [soundEnabled, triggerMiracle, emitMirrorComment, bumpPulse],
  );

  const handleStartBaseline = useCallback(() => {
    setTrialState(null);
    setEvidenceLog([]);
    runStartMsRef.current = Date.now();
    setActivePresetId('baseline');
    setPresetExtraGenes([]);
    setOverrides({ ...PRESET_EXPERIMENTS[0].overrides });
    setInterventions([]);
    setResolvedDilemmaEpochs([]);
    setDecisionAftermath(null);
    setActiveMicroDive(null);
    setSelectedVignette(null);
    setCyanoAcknowledged(false);
    setFinaleBannerDismissed(false);
    e3AutoDiveDoneRef.current = false;
    setMaxReachedEpoch(1);
    setTelemetry(createInitialTelemetry(timeLockEnabled));
    setSelectedEpoch(1);
    setGameState('playing');
    setIsPlayingTimeline(true);
    setSplitRatio(0);
    setFinaleTourActive(false);
    soundFx.setAmbientActive(soundEnabled);
    soundFx.playCivSignature(mirrorAudioProfile);
    bumpPulse();
  }, [bumpPulse, soundEnabled, mirrorAudioProfile, timeLockEnabled]);

  const handleLaunchMystery = useCallback(
    (presetId: string) => {
      const preset = PRESET_EXPERIMENTS.find((p) => p.id === presetId);
      if (!preset) return;
      setActivePresetId(preset.id);
      setPresetExtraGenes(preset.extraGenes ? [...preset.extraGenes] : []);
      setOverrides({ ...preset.overrides });
      setInterventions([]);
      setResolvedDilemmaEpochs([]);
      setDecisionAftermath(null);
      setActiveMicroDive(null);
      setSelectedVignette(null);
      setCyanoAcknowledged(false);
      setMaxReachedEpoch(1);
      setTelemetry(createInitialTelemetry(timeLockEnabled));
      setSelectedEpoch(1);
      setSplitRatio(0);
      setFinaleTourActive(false);
      setGameState('playing');
      setIsPlayingTimeline(true);
      soundFx.setAmbientActive(soundEnabled);
      soundFx.playMutation();
      triggerMiracle('singularity_beam', 0xd9b166);
      bumpPulse();
    },
    [bumpPulse, soundEnabled, timeLockEnabled, triggerMiracle],
  );

  // Debounced autosave to localStorage + Steam Cloud bridge
  useEffect(() => {
    if (gameState !== 'playing') return;
    const timer = window.setTimeout(() => {
      const snap: RunSaveSnapshot = {
        version: 1,
        savedAt: Date.now(),
        civilizationTitle: treeModel.culturalEvolution.displayCivilizationName,
        participant,
        activeParadigmId,
        activePresetId,
        overrides,
        selectedEpoch,
        worldlineSeed,
        livingSeeds,
        mirrorWeb,
        civLmHistory,
        uiMode,
        backlashHighlight,
      };
      if (saveRunSnapshot(snap)) {
        setSavedRun(snap);
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [
    gameState,
    treeModel.culturalEvolution.displayCivilizationName,
    participant,
    activeParadigmId,
    activePresetId,
    overrides,
    selectedEpoch,
    worldlineSeed,
    livingSeeds,
    mirrorWeb,
    civLmHistory,
    uiMode,
    backlashHighlight,
  ]);

  const handleContinueSavedRun = useCallback(() => {
    const snap = loadRunSnapshot();
    if (!snap) return;
    setParticipant(snap.participant);
    setActiveParadigmId(snap.activeParadigmId);
    setActivePresetId(snap.activePresetId);
    setOverrides(snap.overrides);
    setSelectedEpoch(snap.selectedEpoch);
    setWorldlineSeed(snap.worldlineSeed);
    setLivingSeeds(snap.livingSeeds);
    setMirrorWeb(snap.mirrorWeb);
    setCivLmHistory(snap.civLmHistory);
    setUiMode(snap.uiMode);
    setBacklashHighlight(snap.backlashHighlight);
    setActiveLens('world');
    setGameState('playing');
    soundFx.setAmbientActive(soundEnabled);
    bumpPulse();
  }, [soundEnabled, bumpPulse]);

  const handleClearAutosave = useCallback(() => {
    clearRunSnapshot();
    setSavedRun(null);
  }, []);

  const handleSaveUserSettings = useCallback((next: AppUserSettings) => {
    setUserSettings(next);
    saveUserSettings(next);
  }, []);

  const seedCounts = useMemo(() => getSeedCounts(livingSeeds), [livingSeeds]);
  const fiveGenLineage = useMemo(
    () => buildFiveGenLineage(participant, livingSeeds, selectedEpoch, activeParadigmId),
    [participant, livingSeeds, selectedEpoch, activeParadigmId],
  );
  const mergedSurfaceMemories = useMemo(
    () => [...mirrorWeb.memories, ...deriveSeedSurfaceMemories(livingSeeds)],
    [mirrorWeb.memories, livingSeeds],
  );

  // Track real-time hormone delta pulses for Live Nerve Rail
  useEffect(() => {
    const curr = currentSnapshot.hormones;
    const prev = prevHormonesRef.current;
    if (prev) {
      const nextDeltas: Partial<Record<'dop' | 'oxy' | 'cor' | 'adr' | 'ser' | 'mel', number>> = {};
      (['dop', 'oxy', 'cor', 'adr', 'ser', 'mel'] as const).forEach((k) => {
        const diff = curr[k] - prev[k];
        if (Math.abs(diff) >= 0.4) nextDeltas[k] = diff;
      });
      if (Object.keys(nextDeltas).length > 0) {
        setHormoneDeltas(nextDeltas);
      }
    }
    prevHormonesRef.current = { ...curr };
  }, [currentSnapshot.hormones]);

  const evolveLivingSeeds = useCallback(
    (nutrient: { kind: SeedNutrientKind; intensity?: number; note?: string; epoch?: EpochNumber }) => {
      setLivingSeeds((prev) => {
        const res = nourishAndEvolveSeeds(
          prev,
          { ...nutrient, epoch: nutrient.epoch ?? selectedEpoch },
          {
            paradigmId: activeParadigmId,
            worldlineSeed,
            hormoneVolatility: Math.min(1, Math.abs(livingPulse.tension - livingPulse.harmony) / 100),
          },
        );
        if (res.newlyMutated.length > 0 && res.spawnedMutants.length > 0) {
          const parent = res.newlyMutated[0];
          const child = res.spawnedMutants[0];
          emitMirrorComment(
            {
              kind: 'seed_mutated',
              parentTitle: parent.title,
              mutantTitle: child.title,
              axisLabel: PARADIGM_TRACKS[activeParadigmId].mutationProfile.mutantDAxisLabel,
            },
            nutrient.epoch ?? selectedEpoch,
          );
          triggerMiracle('singularity_beam', 0xc084fc);
          showFunToast(
            '随机跨轴突变爆发',
            `${parent.title} ⚡ ${child.title}`,
            '生长偏离了原始图纸，新的未知子种已接入温床！',
            160,
          );
        }
        if (res.backlashEvents.length > 0) {
          const bl = res.backlashEvents[0];
          if (bl.revivedGeneId) {
            const revivedId = bl.revivedGeneId;
            setOverrides((ov) => ({
              ...ov,
              [revivedId]: { mode: 'injected', epoch: nutrient.epoch ?? selectedEpoch, distribution: 'monopoly' },
            }));
          }
          setBacklashHighlight(`${bl.mutantTitle} ↩ ${bl.revivedTitle}`);
          emitMirrorComment(
            { kind: 'seed_backlash', mutantTitle: bl.mutantTitle, revivedTitle: bl.revivedTitle },
            nutrient.epoch ?? selectedEpoch,
          );
          triggerMiracle('epoch_bloom', 0xfbbf24);
          showFunToast('演化反扑命中 A′', bl.revivedTitle, bl.detail, 260);
        }
        if (res.contagionPairs.length > 0) {
          const pair = res.contagionPairs[0];
          emitMirrorComment(
            { kind: 'seed_rot_contagion', fromTitle: pair.fromTitle, toTitle: pair.toTitle },
            nutrient.epoch ?? selectedEpoch,
          );
          bumpCrisisShake();
        }
        if (res.newlyBloomed.length > 0) {
          const bloomed = res.newlyBloomed[0];
          setActiveBoomerangSeed((cur) => cur ?? bloomed);
        }
        return res.seeds;
      });
    },
    [
      selectedEpoch,
      activeParadigmId,
      worldlineSeed,
      livingPulse.tension,
      livingPulse.harmony,
      emitMirrorComment,
      triggerMiracle,
      showFunToast,
      bumpCrisisShake,
    ],
  );

  const handleApplyParadigm = useCallback(
    (paradigmId: ParadigmTrackId, personaOverride?: ParticipantPersona | null) => {
      const meta = PARADIGM_TRACKS[paradigmId];
      setActiveParadigmId(paradigmId);
      setActivePresetId(paradigmId === 'earth0_baseline' ? 'baseline' : 'custom');
      setOverrides({
        ...PRESET_EXPERIMENTS[0].overrides,
        ...meta.recommendedOverrides,
      });
      setLivingSeeds(createInitialSeedEcosystem(personaOverride ?? participant, paradigmId));
      setBacklashHighlight(null);
      setActiveBoomerangSeed(null);
      setMirrorWeb(createInitialMirrorWeb());
      setSelectedEpoch(5);
      soundFx.playMutation();
      triggerMiracle('singularity_beam', parseInt(meta.accentHex.replace('#', ''), 16) || 0xd9b166);
      showFunToast(
        `已切换：${meta.axisLabel}`,
        meta.shortName,
        `规则生效：${meta.physicsBadge}`,
        140,
      );
      bumpPulse();
    },
    [participant, triggerMiracle, showFunToast, bumpPulse],
  );

  const handleConfirmParticipant = useCallback(
    (persona: ParticipantPersona, applyOverrides: boolean) => {
      setParticipant(persona);
      setParticipantModalOpen(false);
      setGameState('playing');
      setUiMode('experiencer');
      setActiveLens('world');
      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
        setNerveRailOpen(true);
      }
      soundFx.setAmbientActive(soundEnabled);
      const pShort = PARADIGM_TRACKS[persona.paradigm].shortName;
      setCurrentSituation(buildInitialSituation(1, `${persona.surname}元`, pShort));
      storyMemoryRef.current = [];
      setLocalDirectorStatus('idle');
      setCivLmHistory([
        { epoch: 1, token: 'ERA_E1', label: '第一代·拓荒' },
        ...(persona.paradigm === 'chemical_wetware' || persona.paradigm === 'photonic_compute'
          ? [{ epoch: 1 as EpochNumber, token: 'KO_SILICON' as const, label: '禁硅片' }]
          : persona.paradigm === 'oral_crystal'
            ? [{ epoch: 1 as EpochNumber, token: 'KO_PAPER' as const, label: '禁造纸' }]
            : persona.paradigm === 'pneumatic_grid'
              ? [{ epoch: 1 as EpochNumber, token: 'KO_FOSSIL' as const, label: '禁化石燃料' }]
              : persona.paradigm === 'phage_symbiosis'
                ? [{ epoch: 1 as EpochNumber, token: 'KO_ANTIBIOTICS' as const, label: '禁抗生素' }]
                : []),
      ]);
      if (applyOverrides) {
        handleApplyParadigm(persona.paradigm, persona);
        setSelectedEpoch(1);
      } else {
        setActiveParadigmId(persona.paradigm);
        setLivingSeeds(createInitialSeedEcosystem(persona, persona.paradigm));
        setSelectedEpoch(1);
      }
      emitMirrorComment(
        {
          kind: 'trial_start',
          scenarioTitle: `${persona.name} · ${pShort}`,
        },
        1,
      );
    },
    [soundEnabled, handleApplyParadigm, emitMirrorComment],
  );

  const handleStartInevitabilityThesis = useCallback(
    (thesis: InevitabilityThesis) => {
      const nextOverrides: Record<string, GeneControlState> = {};
      for (const geneId of thesis.knockouts) {
        nextOverrides[geneId] = { mode: 'knocked_out' };
      }
      setActivePresetId('custom');
      setOverrides(nextOverrides);
      setActiveParadigmId(thesis.paradigmId);
      setTectonicState(createInitialTectonicState(thesis));
      setLivingSeeds(createInitialSeedEcosystem(participant, thesis.paradigmId));
      setSelectedEpoch(1);
      setIsPlayingTimeline(false);
      setUiMode('experiencer');
      setGameState('playing');
      setLocalDirectorStatus('idle');
      storyMemoryRef.current = [
        `E1 零号现场:[${thesis.question}] -> ${thesis.originSceneHeadline}`,
      ];
      setCurrentSituation({
        headline: `${thesis.originEraLabel} · ${thesis.originSceneHeadline}`,
        narrative: thesis.originSceneNarrative,
        choices: thesis.initialProposals.map((p) => ({
          id: p.id,
          proposer: p.proposer,
          label: p.label,
          prompt: p.prompt,
          tone: p.tone,
        })),
      });
      setCivLmHistory([
        { epoch: 1, token: 'ERA_E1', label: thesis.originEraLabel },
        ...thesis.knockouts.map((k) => ({
          epoch: 1 as EpochNumber,
          token: (k === 'paper' ? 'KO_PAPER' : 'KO_SILICON') as CivLmEventRecord['token'],
          label: `绕开${k}`,
        })),
      ]);
      soundFx.setAmbientActive(soundEnabled);
      soundFx.playMutation();
      emitMirrorComment(
        {
          kind: 'trial_start',
          scenarioTitle: thesis.targetThing,
        },
        1,
      );
      showFunToast('必然性实验开局', thesis.question, thesis.originEraLabel, 120);
    },
    [participant, soundEnabled, emitMirrorComment],
  );

  const bowlSkyCurrentScene = useMemo(
    () => (bowlSkyState?.active ? getBowlSkyActScene(bowlSkyState) : null),
    [bowlSkyState],
  );
  const bowlSkyEpiphany = useMemo(
    () => (bowlSkyState?.active ? buildBowlSkyEpiphany(bowlSkyState) : null),
    [bowlSkyState],
  );

  const handleBeginBowlSkyStory = useCallback(
    (input: { playerName: string; playerRole: string; playerMotto: string }) => {
      const nextStory = createBowlSkyStoryState(input);
      const act1 = getBowlSkyActScene(nextStory, 1);
      const persona = synthesizeParticipantPersona({
        name: nextStory.playerName,
        profession: nextStory.playerRole,
        coreValue: '生存务实',
        motto: nextStory.playerMotto,
        paradigm: 'chemical_wetware',
      });
      const baseThesis = INEVITABILITY_THESES[0];
      const nextTectonic = createInitialTectonicState(baseThesis);

      bowlSkyActSnapshotsRef.current = {};
      setBowlSkyState(nextStory);
      setBowlSkyIntroOpen(false);
      setBowlSkyEpiphanyOpen(false);
      setEpiphanyLiveReply(null);
      setParticipant(persona);
      setActiveParadigmId('chemical_wetware');
      setActivePresetId('custom');
      setOverrides({});
      setTectonicState(nextTectonic);
      setLivingSeeds(createInitialSeedEcosystem(persona, 'chemical_wetware'));
      setSelectedEpoch(1);
      setSplitRatio(0);
      setIsPlayingTimeline(false);
      setUiMode('experiencer');
      setGameState('playing');
      setLocalDirectorStatus('idle');
      storyMemoryRef.current = [
        `E1 寒冬权宜:[${nextStory.playerName}/${nextStory.playerRole}] 口头禅「${nextStory.playerMotto}」 -> ${act1.headline}`,
      ];
      setCurrentSituation({
        headline: `${act1.code} · ${act1.headline}`,
        narrative: act1.narrative,
        choices: act1.choices.map((c) => ({
          id: c.id,
          proposer: c.proposer,
          label: c.label,
          prompt: c.prompt,
          tone: c.tone,
        })),
      });
      setCivLmHistory([{ epoch: 1, token: 'ERA_E1', label: '第一幕·寒冬权宜' }]);
      setWhispers([
        {
          id: `bs_intro_w_${Date.now()}`,
          speaker: '老陶匠',
          text: '外头雪下得封门了，先保住窑火，缝里那撮绿苔别急着管。',
          tone: 'wonder',
          worldPos: { x: -6.2, y: 1.5, z: 5.2 },
          createdAt: Date.now(),
          durationMs: 7500,
        },
      ]);
      soundFx.setAmbientActive(soundEnabled);
      soundFx.playMutation();
      emitMirrorComment({ kind: 'trial_start', scenarioTitle: '碗口大的天' }, 1);
      showFunToast('五幕主线开启', '《碗口大的天》· 第一幕', act1.yearsElapsed, 150);
    },
    [soundEnabled, emitMirrorComment],
  );

  const handleApplyBowlSkyActChoice = useCallback(
    (choice: BowlSkyActChoice) => {
      if (!bowlSkyState || !bowlSkyState.active || bowlSkyState.completed) return;
      const curAct = bowlSkyState.currentAct;
      const sceneBefore = getBowlSkyActScene(bowlSkyState, curAct);

      // Snapshot at start of Act 2 or Act 3 so player can rewind and witness the opposite Chekhov branch
      if (curAct === 2 || curAct === 3) {
        bowlSkyActSnapshotsRef.current[curAct] = {
          story: bowlSkyState,
          tectonic: tectonicState,
          overrides: { ...overrides },
        };
      }

      const nextOverrides = choice.overridePatch
        ? { ...overrides, ...choice.overridePatch }
        : overrides;
      if (choice.overridePatch) {
        setActivePresetId('custom');
        setOverrides(nextOverrides);
      }

      const nextStory = applyBowlSkyChoice(bowlSkyState, choice);
      setBowlSkyState(nextStory);

      // Force the scripted tectonic programs to the front so 3D architecture visibly reshapes every Act
      const evolved = evolveCulturalTectonics(tectonicState, {
        prompt: choice.prompt,
        epoch: curAct,
        nutrientKind:
          choice.tone === 'kind'
            ? 'empathy'
            : choice.tone === 'shortcut'
              ? 'stress'
              : 'paradigm',
        sampledOutcome:
          choice.mossEffect === 'mutate_d'
            ? 'OUT_MUTATE_D'
            : choice.nextVerdict === 'converging'
              ? 'OUT_BACKLASH_A'
              : 'OUT_TENSION',
        actor: sceneBefore.protagonistName,
        headline: choice.label,
        narrative: choice.causalMechanism,
        verdictHint: choice.nextVerdict,
        tectonicNote: choice.tectonicShiftNote,
        earthComparison: choice.earthEcho,
      });

      const allowMutantChimera =
        choice.mossEffect === 'mutate_d' || bowlSkyState.mossStatus === 'mutated_d';
      const forcedPrograms = [...choice.tectonicUnlock, ...evolved.activePrograms]
        .filter((p) => allowMutantChimera || p !== 'mutant_hybrid_chimera')
        .filter((p, idx, arr) => arr.indexOf(p) === idx)
        .slice(0, 3);
      const primaryMeta = TECTONIC_META[forcedPrograms[0] ?? 'clay_windowless_vaults'];
      const nextTectonic: CulturalTectonicState = {
        ...evolved,
        activePrograms: forcedPrograms,
        dominantSocial: primaryMeta.socialId,
        socialFormLabel: primaryMeta.socialLabel,
        materialTectonicsLabel: forcedPrograms
          .slice(0, 2)
          .map((id) => TECTONIC_META[id].name)
          .join(' + '),
      };
      setTectonicState(nextTectonic);

      // 3D Miracles, whispers & living seeds
      triggerMiracle(
        choice.mossEffect === 'mutate_d'
          ? 'singularity_beam'
          : choice.mossEffect === 'purge'
            ? 'knockout_fracture'
            : 'epoch_bloom',
        primaryMeta.accentHex,
      );
      const nowMs = Date.now();
      setWhispers(
        choice.whispers.slice(0, 2).map((raw, idx) => {
          const split = splitCitizenWhisper(raw, idx === 0 ? choice.proposer : '街坊路人');
          return {
            id: `bs_w_${nowMs}_${idx}`,
            speaker: split.speaker,
            text: split.text,
            tone: choice.nextVerdict === 'converging' ? ('alarm' as const) : ('wonder' as const),
            worldPos:
              idx === 0
                ? { x: -6.2, y: 1.5, z: 5.2 }
                : { x: 6.2, y: 1.9, z: 4.8 },
            createdAt: nowMs,
            durationMs: 9000,
          };
        }),
      );
      evolveLivingSeeds({
        kind:
          choice.tone === 'kind'
            ? 'empathy'
            : choice.tone === 'shortcut'
              ? 'stress'
              : 'paradigm',
        intensity: 24,
        epoch: curAct,
        note: choice.label,
      });
      setLiveFeed((prev) => [
        {
          id: nowMs,
          tag: `第${curAct}幕 · ${sceneBefore.protagonistName}`,
          text: `${choice.label} — ${choice.causalMechanism}`,
          tone:
            choice.mossEffect === 'mutate_d'
              ? 'mutation'
              : choice.nextVerdict === 'converging'
                ? 'savage'
                : 'respect',
          epoch: curAct,
          elapsedSec: Math.round(Math.max(0, (Date.now() - runStartMsRef.current) / 1000)),
        },
        ...prev.slice(0, 29),
      ]);
      storyMemoryRef.current = [
        ...storyMemoryRef.current.slice(-3),
        `E${curAct} ${sceneBefore.protagonistName} 选择:[${choice.label}] -> ${choice.causalMechanism}`,
      ];
      setSelectedEpoch(nextStory.currentAct);
      soundFx.playEpochAdvance(nextStory.currentAct);
      bumpPulse();

      const nextScene = getBowlSkyActScene(nextStory, nextStory.currentAct);
      setCurrentSituation({
        headline: `${nextScene.code} · ${nextScene.headline}`,
        narrative: nextScene.narrative,
        choices: nextScene.choices.map((c) => ({
          id: c.id,
          proposer: c.proposer,
          label: c.label,
          prompt: c.prompt,
          tone: c.tone,
        })),
      });

      if (nextStory.currentAct === 5) {
        // Reveal 50/50 Dual-Island Mirror Curtain directly above bottom Epiphany theater!
        setSplitRatio(0.5);
        setBowlSkyEpiphanyOpen(true);
        setEpiphanyLiveReply(null);
        showFunToast('终幕 · 双岛照见', '左侧 0 号地球 · 右侧你的镜像城邦', '120 年已至', 300);
        return;
      }

      // Optional non-blocking MiniCPM atmosphere whisper (never overwrites scripted choices!)
      if (userSettings.customAiBaseUrl) {
        const reqSeq = ++directorReqSeqRef.current;
        setLocalDirectorStatus('thinking');
        void callOptionalCustomAiDirector(userSettings, {
          prompt: choice.prompt,
          epoch: nextStory.currentAct,
          personaName: nextScene.protagonistName,
          profession: nextScene.protagonistRole,
          paradigmName: PARADIGM_TRACKS[activeParadigmId].name,
          civilizationTitle: treeModel.culturalEvolution.displayCivilizationName,
          recentStory: storyMemoryRef.current.slice(-4),
          isGenerationJump: true,
          storyModeTitle: '碗口大的天',
          actCode: nextScene.code,
          actTitle: nextScene.title,
          playerIdentity: `${nextStory.playerName}（${nextStory.playerRole}）`,
          playerMotto: nextStory.playerMotto,
          chekhovSeedNote: `青苔伏笔当前状态：${getMossTag(nextStory.mossStatus)}`,
          thesisQuestion: tectonicState.thesis.question,
          activeTectonics: nextTectonic.materialTectonicsLabel,
          socialFormLabel: nextTectonic.socialFormLabel,
          convergenceScore: nextTectonic.convergenceScore,
          sampledOutcome: choice.nextVerdict === 'converging' ? '宿命收敛' : '历史破壁',
          topAttribution: choice.earthEcho,
          locale,
        }).then((custom) => {
          if (reqSeq !== directorReqSeqRef.current) return;
          if (custom?.citizenWhispers && custom.citizenWhispers.length > 0) {
            const whisperNow = Date.now();
            setWhispers(
              custom.citizenWhispers.slice(0, 2).map((raw, idx) => {
                const split = splitCitizenWhisper(raw, locale === 'en' ? 'Citizen' : '后代路人');
                return {
                  id: `local_llm_${whisperNow}_${idx}`,
                  speaker: split.speaker,
                  text: split.text,
                  tone: 'wonder' as const,
                  worldPos:
                    idx === 0
                      ? { x: -6.2, y: 1.5, z: 5.2 }
                      : { x: 6.2, y: 1.9, z: 4.8 },
                  createdAt: whisperNow,
                  durationMs: 9000,
                };
              }),
            );
            setLocalDirectorStatus('live');
          } else {
            setLocalDirectorStatus('idle');
          }
        });
      }
    },
    [
      bowlSkyState,
      tectonicState,
      overrides,
      userSettings,
      activeParadigmId,
      treeModel.culturalEvolution.displayCivilizationName,
      locale,
      triggerMiracle,
      evolveLivingSeeds,
      bumpPulse,
    ],
  );

  const handleRewindBowlSkyAct = useCallback(
    (targetAct: 2 | 3) => {
      const snap = bowlSkyActSnapshotsRef.current[targetAct];
      if (snap) {
        setBowlSkyState(snap.story);
        setTectonicState(snap.tectonic);
        setOverrides(snap.overrides);
        const scene = getBowlSkyActScene(snap.story, targetAct);
        setCurrentSituation({
          headline: `${scene.code} · ${scene.headline}`,
          narrative: scene.narrative,
          choices: scene.choices.map((c) => ({
            id: c.id,
            proposer: c.proposer,
            label: c.label,
            prompt: c.prompt,
            tone: c.tone,
          })),
        });
      } else if (bowlSkyState) {
        const fallback: BowlSkyStoryState = {
          ...bowlSkyState,
          currentAct: targetAct,
          completed: false,
          mossStatus: targetAct === 2 ? 'intact' : bowlSkyState.mossStatus,
          records: bowlSkyState.records.filter((r) => r.act < targetAct),
        };
        setBowlSkyState(fallback);
        const scene = getBowlSkyActScene(fallback, targetAct);
        setCurrentSituation({
          headline: `${scene.code} · ${scene.headline}`,
          narrative: scene.narrative,
          choices: scene.choices.map((c) => ({
            id: c.id,
            proposer: c.proposer,
            label: c.label,
            prompt: c.prompt,
            tone: c.tone,
          })),
        });
      }
      setSelectedEpoch(targetAct);
      setSplitRatio(0);
      setBowlSkyEpiphanyOpen(false);
      setEpiphanyLiveReply(null);
      bumpPulse();
      showFunToast(
        '时光回溯',
        targetAct === 2 ? '回到第二幕 · 重选那捧青苔' : '回到第三幕 · 重看碗口大的天',
        '看看不同的选择会劈开怎样的天空',
        50,
      );
    },
    [bowlSkyState, bumpPulse],
  );

  const handleSubmitEpiphanyClosing = useCallback(
    async (closingStatement: string) => {
      if (!bowlSkyState) return;
      const updated = { ...bowlSkyState, closingStatement };
      setBowlSkyState(updated);
      const epiphany = buildBowlSkyEpiphany(updated);

      if (!userSettings.customAiBaseUrl) {
        setEpiphanyLiveReply({
          descendantReply: `${updated.playerName}，我听见了你的话：「${closingStatement}」。${epiphany.descendantWords}`,
          mirrorReflection: epiphany.mirrorReflection,
        });
        return;
      }

      setEpiphanyBusy(true);
      try {
        const res = await callFinalStoryEpiphany(userSettings, {
          storyTitle: '碗口大的天',
          controllingIdea: BOWL_SKY_CONTROLLING_IDEA,
          playerName: updated.playerName,
          playerRole: updated.playerRole,
          playerMotto: updated.playerMotto,
          descendantName: epiphany.descendantName,
          verdictTitle: epiphany.verdictTitle,
          mossStatus: getMossTag(updated.mossStatus),
          closingStatement,
          memoirSummary: epiphany.memoirLines.map(
            (m) => `第${m.act}幕 ${m.protagonist}: ${m.decision}（${m.mossTag}）`,
          ),
          locale,
        });
        if (res) {
          setEpiphanyLiveReply(res);
          setLocalDirectorStatus('live');
        } else {
          setEpiphanyLiveReply({
            descendantReply: `${updated.playerName}，我听见了你的话：「${closingStatement}」。${epiphany.descendantWords}`,
            mirrorReflection: epiphany.mirrorReflection,
          });
        }
      } finally {
        setEpiphanyBusy(false);
      }
    },
    [bowlSkyState, userSettings, locale],
  );

  const runCivLmTurn = useCallback(
    async (rawPrompt: string) => {
      const prompt = rawPrompt.trim();
      if (!prompt || promptBusy) return;
      setPromptBusy(true);

      const compiled = compileNaturalPromptToWorldAction(prompt, {
        epoch: selectedEpoch,
        actorName: participant?.name ?? '无名观测者',
      });

      // 1. Apply compiled real physics gene overrides
      if (Object.keys(compiled.genePatch).length > 0) {
        setActivePresetId('custom');
        setOverrides((prev) => ({ ...prev, ...compiled.genePatch }));
      }

      // 2. Plant dynamic rebellious seed if applicable
      if (compiled.customSeed) {
        const cs = compiled.customSeed;
        setLivingSeeds((prev) =>
          plantSeedFromChoice(prev, {
            epoch: selectedEpoch,
            title: cs.title,
            originChoice: cs.originChoice,
            historicalEcho: cs.historicalEcho,
            futureFruitTitle: cs.futureFruitTitle,
            futureFruitDetail: cs.futureFruitDetail,
            nutrientBias: compiled.nutrientKind === 'neglect' ? 'growth' : compiled.nutrientKind,
            customSeed: compiled.isKnockout
              ? buildDynamicInventionSeed(
                  compiled.isKnockout.geneId,
                  compiled.isKnockout.shortName,
                  selectedEpoch,
                  prev.length,
                )
              : undefined,
          }),
        );
      }

      // 3. Append tokens to CIV-LM sequence & execute real Causal Multi-Head Self-Attention forward pass
      const newRecords: CivLmEventRecord[] = compiled.tokens.map((tok) => ({
        epoch: selectedEpoch,
        token: tok,
        label: CIV_LM_VOCAB[tok].label,
      }));
      const nextHistory = [...civLmHistory, ...newRecords].slice(-16);
      const turbulence = Math.min(1, Math.abs(livingPulse.tension - livingPulse.harmony) / 100 + 0.25);
      const inference = runCivLmForward(nextHistory, {
        turbulence,
        playerBias: civLmBias,
        seed: worldlineSeed + nextHistory.length * 13,
      });

      // Record outcome token back into sequence (autoregressive loop!)
      const finalHistory: CivLmEventRecord[] = [
        ...nextHistory,
        { epoch: selectedEpoch, token: inference.sampledOutcome, label: inference.outcomeLabel },
      ].slice(-16);
      setCivLmHistory(finalHistory);
      setLastCivLmInference(inference);

      // Online Hebbian player-bias adaptation
      const dominantActionTok = compiled.tokens[compiled.tokens.length - 1] ?? 'ACT_EXPLORE';
      setCivLmBias((prev) => adaptCivLmPlayerBias(prev, dominantActionTok));

      // 4. Drive 3D visuals, citizen whispers, living seeds, and live narrator feed
      triggerMiracle(compiled.visualCue.miracleKind, compiled.visualCue.accentHex);
      const nowMs = Date.now();
      setWhispers((prev) => [
        ...prev
          .filter((w) => !w.id.startsWith('civlm_w_') && !w.id.startsWith('local_llm_'))
          .slice(-1),
        ...compiled.citizenWhispers.slice(0, 2).map((txt, idx) => ({
          id: `civlm_w_${nowMs}_${idx}`,
          text: txt,
          speaker: `街区住民·${['工匠', '摊贩'][idx] ?? '路人'}`,
          tone: compiled.nutrientKind === 'stress' ? ('alarm' as const) : ('wonder' as const),
          worldPos: idx === 0 ? { x: -6.2, y: 1.5, z: 5.2 } : { x: 6.2, y: 1.9, z: 4.8 },
          createdAt: nowMs,
          durationMs: 6500,
        })),
      ]);
      setTelemetry((prev) => ({
        ...prev,
        hammerCount:
          compiled.nutrientKind === 'stress' || compiled.nutrientKind === 'hypocrisy'
            ? prev.hammerCount + 1
            : prev.hammerCount,
        suspensionCount:
          compiled.nutrientKind === 'empathy' || compiled.nutrientKind === 'paradigm'
            ? prev.suspensionCount + 1
            : prev.suspensionCount,
        totalGeneEdits: prev.totalGeneEdits + 1,
        whispersHeard: (prev.whispersHeard ?? 0) + 1,
      }));
      evolveLivingSeeds({
        kind: compiled.nutrientKind,
        intensity: 20,
        epoch: selectedEpoch,
        note: compiled.sceneHeadline,
      });
      const nextTectonic = evolveCulturalTectonics(tectonicState, {
        prompt,
        epoch: selectedEpoch,
        nutrientKind: compiled.nutrientKind,
        sampledOutcome: inference.sampledOutcome,
        actor: participant?.name ?? '现场决策者',
        headline: compiled.sceneHeadline,
        narrative: compiled.sceneNarrative,
      });
      setTectonicState(nextTectonic);
      setCurrentSituation({
        headline: compiled.sceneHeadline,
        narrative: compiled.sceneNarrative,
        choices: compiled.nextChoices,
      });
      setLiveFeed((prev) => [
        {
          id: Date.now(),
          tag: `CIV-LM · ${inference.outcomeLabel}`,
          text: `${compiled.sceneHeadline} — ${inference.attributionSummary}`,
          tone:
            inference.sampledOutcome === 'OUT_MUTATE_D' ||
            inference.sampledOutcome === 'OUT_BACKLASH_A'
              ? 'mutation'
              : inference.sampledOutcome === 'OUT_ROT_CONTAGION'
                ? 'savage'
                : 'respect',
          epoch: selectedEpoch,
          elapsedSec: Math.round(Math.max(0, (Date.now() - runStartMsRef.current) / 1000)),
        },
        ...prev.slice(0, 29),
      ]);
      soundFx.playMutation();
      bumpPulse();

      // 5. Release player immediately after 0.4ms CIV-LM + 3D world mutation (Dual-Beat non-blocking enrichment)
      setPromptBusy(false);
      const reqSeq = ++directorReqSeqRef.current;
      const recentSnapshot = storyMemoryRef.current.slice(-4);

      try {
        if (userSettings.customAiBaseUrl) {
          setLocalDirectorStatus('thinking');
          const custom = await callOptionalCustomAiDirector(userSettings, {
            prompt,
            epoch: selectedEpoch,
            personaName: participant?.name ?? '无名观测者',
            profession: participant?.profession ?? '自由探索者',
            paradigmName: PARADIGM_TRACKS[activeParadigmId].name,
            civilizationTitle: treeModel.culturalEvolution.displayCivilizationName,
            orderScore: Math.round(currentSnapshot.hormones.cor),
            heartScore: Math.round(currentSnapshot.hormones.oxy),
            mutationScore: Math.round(treeModel.chaosMirror.metrics.earthDivergence),
            activeSeeds: livingSeeds.slice(0, 4).map((s) => s.title),
            recentStory: recentSnapshot,
            thesisQuestion: tectonicState.thesis.question,
            activeTectonics: nextTectonic.materialTectonicsLabel,
            socialFormLabel: nextTectonic.socialFormLabel,
            convergenceScore: nextTectonic.convergenceScore,
            sampledOutcome: inference.outcomeLabel,
            topAttribution: inference.attributionSummary,
            locale,
          });
          if (reqSeq !== directorReqSeqRef.current) return;
          if (custom && (custom.sceneHeadline || custom.sceneNarrative || custom.nextChoices?.length)) {
            const beatHeadline = custom.sceneHeadline || compiled.sceneHeadline;
            const beatNarrative = custom.sceneNarrative || compiled.sceneNarrative;
            storyMemoryRef.current = [
              ...storyMemoryRef.current.slice(-3),
              `E${selectedEpoch} 指令:[${prompt.slice(0, 24)}] -> 结果:[${beatHeadline}：${beatNarrative.slice(0, 48)}]`,
            ];
            setTectonicState((prev) =>
              enrichLatestStoryRecord(prev, {
                tectonicShift: custom.tectonicShift,
                verdict: custom.inevitabilityVerdict,
                earthComparison: custom.earthComparison,
                mechanism: beatNarrative,
              }),
            );
            setCurrentSituation((prev) => ({
              headline: custom.sceneHeadline || prev.headline,
              narrative: custom.sceneNarrative || prev.narrative,
              choices:
                custom.nextChoices && custom.nextChoices.length > 0
                  ? custom.nextChoices
                  : prev.choices,
            }));
            if (custom.citizenWhispers && custom.citizenWhispers.length > 0) {
              const whisperNow = Date.now();
              const fallbackSpeaker = locale === 'en' ? 'Citizen' : '街角路人';
              setWhispers((prev) => [
                ...prev
                  .filter((w) => !w.id.startsWith('civlm_w_') && !w.id.startsWith('local_llm_'))
                  .slice(-1),
                ...custom.citizenWhispers!.slice(0, 2).map((rawText, idx) => {
                  const split = splitCitizenWhisper(rawText, fallbackSpeaker);
                  return {
                    id: `local_llm_${whisperNow}_${idx}`,
                    speaker: split.speaker,
                    tone: 'wonder' as const,
                    text: split.text,
                    worldPos:
                      idx === 0
                        ? { x: -6.2, y: 1.5, z: 5.2 }
                        : { x: 6.2, y: 1.9, z: 4.8 },
                    createdAt: whisperNow,
                    durationMs: 9000,
                  };
                }),
              ]);
            }
            setLiveFeed((prev) => [
              {
                id: Date.now() + 1,
                tag: 'MiniCPM 本地导演',
                text: `${beatHeadline} — ${beatNarrative}`,
                tone: 'mutation',
                epoch: selectedEpoch,
                elapsedSec: Math.round(Math.max(0, (Date.now() - runStartMsRef.current) / 1000)),
              },
              ...prev.slice(0, 29),
            ]);
            setLocalDirectorStatus('live');
          } else {
            storyMemoryRef.current = [
              ...storyMemoryRef.current.slice(-3),
              `E${selectedEpoch} 指令:[${prompt.slice(0, 24)}] -> 结果:[${compiled.sceneHeadline}]`,
            ];
            setLocalDirectorStatus('idle');
          }
        } else {
          storyMemoryRef.current = [
            ...storyMemoryRef.current.slice(-3),
            `E${selectedEpoch} 指令:[${prompt.slice(0, 24)}] -> 结果:[${compiled.sceneHeadline}]`,
          ];
          if (!isOfflineFileProtocol()) {
            const resp = await fetch('/api/world/act', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                prompt,
                epoch: selectedEpoch,
                personaName: participant?.name ?? '无名观测者',
                profession: participant?.profession ?? '自由探索者',
                paradigmName: PARADIGM_TRACKS[activeParadigmId].name,
                sampledOutcome: inference.outcomeLabel,
                topAttribution: inference.attributionSummary,
              }),
            });
            if (reqSeq !== directorReqSeqRef.current) return;
            if (resp.ok) {
              const data = (await resp.json()) as {
                mode?: string;
                enrichment?: {
                  sceneHeadline?: string;
                  sceneNarrative?: string;
                  citizenWhispers?: string[];
                  nextChoices?: CompiledSituationChoice[];
                } | null;
              };
              if (data.mode === 'llm_live' && data.enrichment?.sceneHeadline) {
                setCurrentSituation({
                  headline: data.enrichment.sceneHeadline,
                  narrative: data.enrichment.sceneNarrative || compiled.sceneNarrative,
                  choices:
                    data.enrichment.nextChoices && data.enrichment.nextChoices.length > 0
                      ? data.enrichment.nextChoices
                      : compiled.nextChoices,
                });
              }
            }
          }
        }
      } catch {
        if (reqSeq === directorReqSeqRef.current) {
          setLocalDirectorStatus('idle');
        }
      }
    },
    [
      promptBusy,
      selectedEpoch,
      participant,
      civLmHistory,
      civLmBias,
      livingPulse.tension,
      livingPulse.harmony,
      worldlineSeed,
      activeParadigmId,
      treeModel.culturalEvolution.displayCivilizationName,
      treeModel.chaosMirror.metrics.earthDivergence,
      currentSnapshot.hormones.cor,
      currentSnapshot.hormones.oxy,
      livingSeeds,
      tectonicState,
      userSettings,
      locale,
      triggerMiracle,
      evolveLivingSeeds,
      bumpPulse,
    ],
  );

  const handleAdvanceExperiencerGen = useCallback(() => {
    if (bowlSkyState?.active) {
      if (bowlSkyState.currentAct >= 5) {
        setSplitRatio(0.5);
        setBowlSkyEpiphanyOpen(true);
        return;
      }
      const scene = getBowlSkyActScene(bowlSkyState);
      if (scene.choices.length > 0) {
        handleApplyBowlSkyActChoice(scene.choices[0]);
      }
      return;
    }
    if (selectedEpoch >= 5) {
      setUiMode('god_observatory');
      setActiveLens('mirror');
      return;
    }
    const nextEp = (selectedEpoch + 1) as EpochNumber;
    setIsPlayingTimeline(false);
    setSelectedEpoch(nextEp);
    soundFx.playEpochAdvance(nextEp);
    triggerMiracle('epoch_bloom', 0xd9b166);
    evolveLivingSeeds({ kind: 'neglect', epoch: nextEp });
    bumpPulse();
    const nextGen = buildFiveGenLineage(participant, livingSeeds, nextEp, activeParadigmId)[nextEp - 1];
    setCurrentSituation({
      headline: `第 ${nextEp} 代 · ${nextGen.memberName} 接过接力棒`,
      narrative: `${nextGen.fateSummary} 先祖留下的种子正在地下蠢蠢欲动，现在轮到你决定下一步。`,
      choices: [
        {
          id: `gen_${nextEp}_fix`,
          label: '翻开旧账，主动修复先祖隐患',
          prompt: '公开历史档案并真实扶助受影响的普通居民',
          tone: 'kind',
        },
        {
          id: `gen_${nextEp}_delay`,
          label: '维持体面，继续拖到下一代',
          prompt: '走捷径粉饰太平，把隐患继续往后推',
          tone: 'shortcut',
        },
        {
          id: `gen_${nextEp}_mut`,
          label: '彻底颠覆旧路，豪赌未知异轨',
          prompt: '废掉现有硅片体系，大胆推动全新生物异轨实验',
          tone: 'bold',
        },
      ],
    });

    // Non-blocking Cross-Generation Boomerang narration via Local AI Director
    if (userSettings.customAiBaseUrl) {
      const reqSeq = ++directorReqSeqRef.current;
      const recentSnapshot = storyMemoryRef.current.slice(-4);
      setLocalDirectorStatus('thinking');
      void callOptionalCustomAiDirector(userSettings, {
        prompt: `时间跃迁30年来到第${nextEp}代（继承人：${nextGen.memberName}），展示先祖的所作所为如今变成了什么荒诞社会奇观与回旋镖`,
        epoch: nextEp,
        personaName: nextGen.memberName,
        profession: participant?.profession ?? '继承者',
        paradigmName: PARADIGM_TRACKS[activeParadigmId].name,
        civilizationTitle: treeModel.culturalEvolution.displayCivilizationName,
        orderScore: Math.round(currentSnapshot.hormones.cor),
        heartScore: Math.round(currentSnapshot.hormones.oxy),
        mutationScore: Math.round(treeModel.chaosMirror.metrics.earthDivergence),
        activeSeeds: livingSeeds.slice(0, 4).map((s) => s.title),
        recentStory: recentSnapshot,
        isGenerationJump: true,
        thesisQuestion: tectonicState.thesis.question,
        activeTectonics: tectonicState.materialTectonicsLabel,
        socialFormLabel: tectonicState.socialFormLabel,
        convergenceScore: tectonicState.convergenceScore,
        sampledOutcome: '跨代回旋镖',
        topAttribution: recentSnapshot[recentSnapshot.length - 1] ?? `第${selectedEpoch}代留下的历史暗债`,
        locale,
      }).then((custom) => {
        if (reqSeq !== directorReqSeqRef.current) return;
        if (custom && (custom.sceneHeadline || custom.sceneNarrative || custom.nextChoices?.length)) {
          const beatHeadline = custom.sceneHeadline || `第 ${nextEp} 代回旋镖砸脸`;
          const beatNarrative = custom.sceneNarrative || nextGen.fateSummary;
          storyMemoryRef.current = [
            ...storyMemoryRef.current.slice(-3),
            `E${nextEp} 跃迁30年 -> 奇观:[${beatHeadline}：${beatNarrative.slice(0, 48)}]`,
          ];
          setTectonicState((prev) =>
            evolveCulturalTectonics(prev, {
              prompt: `跃迁30年：${beatHeadline}`,
              epoch: nextEp,
              nutrientKind: custom.inevitabilityVerdict === 'converging' ? 'stress' : 'paradigm',
              sampledOutcome:
                custom.inevitabilityVerdict === 'converging' ? 'OUT_BACKLASH_A' : 'OUT_MUTATE_D',
              actor: nextGen.memberName,
              headline: beatHeadline,
              narrative: beatNarrative,
              verdictHint: custom.inevitabilityVerdict,
              tectonicNote: custom.tectonicShift,
              earthComparison: custom.earthComparison,
            }),
          );
          setCurrentSituation((prev) => ({
            headline: custom.sceneHeadline || prev.headline,
            narrative: custom.sceneNarrative || prev.narrative,
            choices:
              custom.nextChoices && custom.nextChoices.length > 0
                ? custom.nextChoices
                : prev.choices,
          }));
          if (custom.citizenWhispers && custom.citizenWhispers.length > 0) {
            const whisperNow = Date.now();
            const fallbackSpeaker = locale === 'en' ? 'Descendant' : '后代路人';
            setWhispers((prev) => [
              ...prev
                .filter((w) => !w.id.startsWith('civlm_w_') && !w.id.startsWith('local_llm_'))
                .slice(-1),
              ...custom.citizenWhispers!.slice(0, 2).map((rawText, idx) => {
                const split = splitCitizenWhisper(rawText, fallbackSpeaker);
                return {
                  id: `local_llm_${whisperNow}_${idx}`,
                  speaker: split.speaker,
                  tone: 'alarm' as const,
                  text: split.text,
                  worldPos:
                    idx === 0
                      ? { x: -6.2, y: 1.5, z: 5.2 }
                      : { x: 6.2, y: 1.9, z: 4.8 },
                  createdAt: whisperNow,
                  durationMs: 9500,
                };
              }),
            ]);
          }
          setLiveFeed((prev) => [
            {
              id: Date.now() + 2,
              tag: `E${nextEp} 跨代回旋镖 · MiniCPM`,
              text: `${beatHeadline} — ${beatNarrative}`,
              tone: 'mutation',
              epoch: nextEp,
              elapsedSec: Math.round(Math.max(0, (Date.now() - runStartMsRef.current) / 1000)),
            },
            ...prev.slice(0, 29),
          ]);
          setLocalDirectorStatus('live');
        } else {
          setLocalDirectorStatus('idle');
        }
      });
    }
  }, [
    selectedEpoch,
    triggerMiracle,
    evolveLivingSeeds,
    bumpPulse,
    participant,
    livingSeeds,
    activeParadigmId,
    userSettings,
    treeModel.culturalEvolution.displayCivilizationName,
    treeModel.chaosMirror.metrics.earthDivergence,
    currentSnapshot.hormones.cor,
    currentSnapshot.hormones.oxy,
    tectonicState,
    locale,
    bowlSkyState,
    handleApplyBowlSkyActChoice,
  ]);

  const handleInteractSeed = useCallback(
    (seedId: string, action: 'detonate' | 'nourish' | 'quarantine') => {
      setLivingSeeds((prev) => {
        const res = interactWithSeed(prev, seedId, action, {
          paradigmId: activeParadigmId,
          epoch: selectedEpoch,
        });
        if (!res.target) return prev;
        setTelemetry((t) => ({
          ...t,
          hammerCount: action === 'detonate' ? t.hammerCount + 1 : t.hammerCount,
          suspensionCount: action !== 'detonate' ? t.suspensionCount + 1 : t.suspensionCount,
          totalGeneEdits: t.totalGeneEdits + 1,
        }));
        if (action === 'quarantine') {
          soundFx.playBlessingSpark();
          showFunToast('隔离净化生效', res.target.title, '腐败传染链已切断，地表转为金缮护盾', 80);
        } else if (action === 'nourish') {
          soundFx.playScaleNote(0.72, 'click');
          if (res.target.stage === 'bloomed') {
            setActiveBoomerangSeed(res.target);
          }
          if (res.backlashEvent?.revivedGeneId) {
            const revivedId = res.backlashEvent.revivedGeneId;
            setOverrides((ov) => ({
              ...ov,
              [revivedId]: { mode: 'injected', epoch: selectedEpoch, distribution: 'monopoly' },
            }));
            setBacklashHighlight(`${res.backlashEvent.mutantTitle} ↩ ${res.backlashEvent.revivedTitle}`);
            emitMirrorComment({
              kind: 'seed_backlash',
              mutantTitle: res.backlashEvent.mutantTitle,
              revivedTitle: res.backlashEvent.revivedTitle,
            });
            triggerMiracle('epoch_bloom', 0xfbbf24);
          }
        } else if (action === 'detonate') {
          soundFx.playMeteorImpact();
          if (res.spawnedMutant) {
            triggerMiracle('singularity_beam', 0xc084fc);
            emitMirrorComment({
              kind: 'seed_mutated',
              parentTitle: res.target.title,
              mutantTitle: res.spawnedMutant.title,
              axisLabel: PARADIGM_TRACKS[activeParadigmId].mutationProfile.mutantDAxisLabel,
            });
            showFunToast(
              '强行引爆 → 随机突变 D',
              `${res.target.title} ⚡ ${res.spawnedMutant.title}`,
              '继续引爆突变体 D，看看被你删除的 A 会如何杀回来！',
              180,
            );
          } else {
            if (res.backlashEvent) {
              if (res.backlashEvent.revivedGeneId) {
                const revivedId = res.backlashEvent.revivedGeneId;
                setOverrides((ov) => ({
                  ...ov,
                  [revivedId]: { mode: 'injected', epoch: selectedEpoch, distribution: 'monopoly' },
                }));
              }
              setBacklashHighlight(`${res.backlashEvent.mutantTitle} ↩ ${res.backlashEvent.revivedTitle}`);
              emitMirrorComment({
                kind: 'seed_backlash',
                mutantTitle: res.backlashEvent.mutantTitle,
                revivedTitle: res.backlashEvent.revivedTitle,
              });
              triggerMiracle('epoch_bloom', 0xfbbf24);
            }
            setActiveBoomerangSeed(res.target);
          }
        }
        return res.seeds;
      });
    },
    [activeParadigmId, selectedEpoch, showFunToast, emitMirrorComment, triggerMiracle],
  );

  const handleResolveBoomerangChoice = useCallback(
    (seed: LivingEventSeed, brokeCycle: boolean) => {
      if (brokeCycle) {
        setLivingPulse((prev) => ({
          ...prev,
          harmony: Math.min(100, prev.harmony + 8),
          tension: Math.max(0, prev.tension - 6),
        }));
        setFunProgress((prev) => ({ ...prev, score: prev.score + 180 }));
        soundFx.playBlessingSpark();
      } else {
        setLivingPulse((prev) => ({
          ...prev,
          tension: Math.min(100, prev.tension + 10),
        }));
        soundFx.playMeteorImpact();
        bumpCrisisShake();
      }
      evolveLivingSeeds({
        kind: brokeCycle ? 'empathy' : 'hypocrisy',
        intensity: 18,
        note: brokeCycle ? `在「${seed.title}」打破轮回` : `在「${seed.title}」重蹈覆辙`,
      });
    },
    [bumpCrisisShake, evolveLivingSeeds],
  );

  const handleResetWorld = useCallback(() => {
    setActivePresetId('baseline');
    setPresetExtraGenes([]);
    setOverrides({ ...PRESET_EXPERIMENTS[0].overrides });
    setInterventions([]);
    setResolvedDilemmaEpochs([]);
    setDecisionAftermath(null);
    setActiveMicroDive(null);
    setSelectedVignette(null);
    setMirrorReportOpen(false);
    setCyanoAcknowledged(false);
    setFinaleTourActive(false);
    setFinaleBannerDismissed(false);
    setActiveParadigmId('earth0_baseline');
    setLivingSeeds(createInitialSeedEcosystem(participant, 'earth0_baseline'));
    setActiveBoomerangSeed(null);
    setBacklashHighlight(null);
    e3AutoDiveDoneRef.current = false;
    setMaxReachedEpoch(1);
    setTelemetry(createInitialTelemetry(timeLockEnabled));
    setLivingPulse(createInitialLivingPulse());
    setIsPlayingTimeline(false);
    setSelectedEpoch(5);
    setSplitRatio(0);
    soundFx.playReset();
    bumpPulse();
  }, [bumpPulse, timeLockEnabled, participant]);

  const handlePluckOrDropGene = useCallback(
    (gene: GeneNode) => {
      if (cyanobacteria.active) return;
      setActivePresetId('custom');
      setIsPlayingTimeline(false);
      setDecisionAftermath(null);
      setResolvedDilemmaEpochs([]);
      const curr = overrides[gene.id] ?? { mode: 'default' };
      const nextOverrides = { ...overrides };
      let isUtopiaInject = false;

      if (gene.category === 'base') {
        if (curr.mode === 'knocked_out') {
          nextOverrides[gene.id] = { mode: 'default' };
          soundFx.playToggle(true);
          triggerMiracle('epoch_bloom', 0x2e9b87);
        } else {
          nextOverrides[gene.id] = { mode: 'knocked_out' };
          soundFx.playToggle(false);
          triggerMiracle('knockout_fracture', 0xd9533f);
        }
      } else {
        if (curr.mode === 'injected') {
          nextOverrides[gene.id] = { mode: 'knocked_out' };
          soundFx.playToggle(false);
        } else {
          const dropEpoch: EpochNumber =
            gene.id === 'cyanobacteria_core'
              ? 4
              : selectedEpoch <= 2
                ? selectedEpoch
                : 2;
          nextOverrides[gene.id] = { mode: 'injected', epoch: dropEpoch };
          soundFx.playMutation();
          triggerMiracle('singularity_beam', 0x5eead4);
          isUtopiaInject =
            gene.id === 'superconductor' ||
            gene.id === 'pheromone_ore' ||
            gene.id === 'zero_friction_fluid' ||
            gene.id === 'custom_god_material';
        }
      }

      setTelemetry((prev) => ({
        ...prev,
        totalGeneEdits: prev.totalGeneEdits + 1,
        hammerCount: prev.hammerCount + 1,
        utopiaInjections: prev.utopiaInjections + (isUtopiaInject ? 1 : 0),
        absurdityMeddling: prev.absurdityMeddling + (absurdityEvent ? 1 : 0),
      }));

      if (gene.origin_epoch > selectedEpoch && gene.category === 'base') {
        setSelectedEpoch(gene.origin_epoch);
      }

      setOverrides(nextOverrides);
      if (absurdityEvent) {
        emitMirrorComment({ kind: 'absurdity_meddle' });
      } else if (gene.category === 'base' && nextOverrides[gene.id]?.mode === 'knocked_out') {
        emitMirrorComment({ kind: 'gene_knockout', geneId: gene.id, geneName: gene.shortName });
        setMirrorWeb((prev) =>
          recordWebMutation(prev, {
            epoch: selectedEpoch,
            geneId: gene.id,
            label: `删·${gene.shortName}`,
            detail: `抽走「${gene.shortName}」，迫使后续纪元重构代偿工艺。`,
            isKnockout: true,
          }),
        );
        setLivingSeeds((prev) =>
          plantSeedFromChoice(prev, {
            epoch: selectedEpoch,
            title: `叛逆种·缺${gene.shortName}`,
            originChoice: `敲除了「${gene.shortName}」`,
            historicalEcho: `绕开「${gene.shortName}」后，需求压强将催生替代路径甚至随机突变反扑。`,
            futureFruitTitle: `异形「${gene.shortName}」复辟`,
            futureFruitDetail: `被删除的旧物可能在突变后杀回。`,
            nutrientBias: 'paradigm',
            customSeed: buildDynamicInventionSeed(gene.id, gene.shortName, selectedEpoch, prev.length),
          }),
        );
        evolveLivingSeeds({ kind: 'paradigm', intensity: 16, note: `敲除 ${gene.shortName}` });
      } else if (nextOverrides[gene.id]?.mode === 'injected') {
        emitMirrorComment({ kind: 'gene_inject', geneId: gene.id, geneName: gene.shortName });
        setMirrorWeb((prev) =>
          recordWebMutation(prev, {
            epoch: selectedEpoch,
            geneId: gene.id,
            label: `注·${gene.shortName}`,
            detail: `向 E${selectedEpoch} 空投「${gene.shortName}」，改写底层演化势能。`,
          }),
        );
        evolveLivingSeeds({ kind: 'growth', intensity: 18, note: `空投 ${gene.shortName}` });
      }
      bumpPulse();
    },
    [overrides, selectedEpoch, bumpPulse, cyanobacteria.active, absurdityEvent, triggerMiracle, emitMirrorComment, evolveLivingSeeds],
  );

  const handleCycleGeneDistribution = useCallback(
    (gene: GeneNode) => {
      if (cyanobacteria.active) return;
      const curr = overrides[gene.id] ?? { mode: 'default' };
      if (curr.mode === 'knocked_out') return;
      const nextDist: 'monopoly' | 'uniform' | undefined =
        curr.distribution === 'monopoly'
          ? 'uniform'
          : curr.distribution === 'uniform'
            ? undefined
            : 'monopoly';
      setActivePresetId('custom');
      setOverrides((prev) => ({
        ...prev,
        [gene.id]: nextDist ? { ...curr, distribution: nextDist } : { ...curr, distribution: undefined },
      }));
      setTelemetry((prev) => ({
        ...prev,
        totalGeneEdits: prev.totalGeneEdits + 1,
        hammerCount: prev.hammerCount + (nextDist === 'monopoly' ? 1 : 0),
        suspensionCount: prev.suspensionCount + (nextDist === 'uniform' ? 1 : 0),
      }));
      const scoreBonus = Math.round(60 * feverTier.multiplier);
      setFunProgress((prev) => {
        const nextCombo = prev.combo + 1;
        return {
          ...prev,
          score: prev.score + scoreBonus,
          combo: nextCombo,
          bestCombo: Math.max(prev.bestCombo, nextCombo),
        };
      });
      showFunToast(
        nextDist === 'monopoly' ? '寡头垄断生效' : nextDist === 'uniform' ? '平权开放生效' : '恢复自然分布',
        `「${gene.shortName}」地理分布已改写`,
        nextDist === 'monopoly'
          ? '核心通道集中于单点寡头，零和博弈张力飙升！'
          : nextDist === 'uniform'
            ? '去中心化公地打开，可验证度与共情缓释提升！'
            : '已退回历史自然丰度分布。',
        scoreBonus,
      );
      soundFx.playToggle(nextDist !== 'monopoly');
      if (nextDist === 'monopoly') {
        emitMirrorComment({ kind: 'gene_monopoly', geneId: gene.id, geneName: gene.shortName });
        setMirrorWeb((prev) =>
          recordWebMutation(prev, {
            epoch: selectedEpoch,
            geneId: gene.id,
            label: `寡头·${gene.shortName}`,
            detail: `将「${gene.shortName}」锁入单点寡头垄断通道，拉高零和博弈张力。`,
            isMonopoly: true,
          }),
        );
        evolveLivingSeeds({ kind: 'stress', intensity: 18, note: `寡头锁定 ${gene.shortName}` });
      } else if (nextDist === 'uniform') {
        emitMirrorComment({ kind: 'gene_uniform', geneId: gene.id, geneName: gene.shortName });
        setMirrorWeb((prev) =>
          recordWebMutation(prev, {
            epoch: selectedEpoch,
            geneId: gene.id,
            label: `平权·${gene.shortName}`,
            detail: `将「${gene.shortName}」均匀平权开放，提升真友善韧带。`,
            isUniform: true,
          }),
        );
        evolveLivingSeeds({ kind: 'empathy', intensity: 16, note: `平权开放 ${gene.shortName}` });
      }
      bumpPulse();
    },
    [cyanobacteria.active, overrides, feverTier.multiplier, showFunToast, bumpPulse, emitMirrorComment, evolveLivingSeeds],
  );

  const handleLoadPreset = useCallback(
    (presetId: string) => {
      const preset = PRESET_EXPERIMENTS.find((p) => p.id === presetId);
      if (!preset) return;
      setActivePresetId(preset.id);
      setPresetExtraGenes(preset.extraGenes ? [...preset.extraGenes] : []);
      setOverrides({ ...preset.overrides });
      setInterventions([]);
      setResolvedDilemmaEpochs([]);
      setDecisionAftermath(null);
      setActiveMicroDive(null);
      setSelectedVignette(null);
      setMirrorReportOpen(false);
      setCyanoAcknowledged(false);
      setFinaleTourActive(false);
      setMaxReachedEpoch(1);
      setTelemetry(createInitialTelemetry(timeLockEnabled));
      setSelectedEpoch(5);
      setIsPlayingTimeline(false);
      soundFx.playMutation();
      triggerMiracle('singularity_beam', 0xd9b166);
      bumpPulse();
    },
    [bumpPulse, timeLockEnabled, triggerMiracle],
  );

  const handleChooseCrossroads = useCallback(
    (option: CrossroadsOption) => {
      if (!activeDilemma) return;
      const targetEpoch = activeDilemma.epoch;
      const nextInterventions: GodIntervention[] = [
        ...interventions.filter((iv) => iv.epoch !== targetEpoch),
        option.intervention,
      ];
      const nextOverrides: Record<string, GeneControlState> = option.overridePatch
        ? { ...overrides, ...option.overridePatch }
        : overrides;

      const afterRun = runSimulation({
        genes: allGenes,
        overrides: nextOverrides,
        interventions: nextInterventions,
        maxEpoch: 5,
        stochastic: stochasticEnabled,
        seed: worldlineSeed,
      });
      const afterProfile = resolveArchProfile({
        run: afterRun,
        overrides: nextOverrides,
        epoch: targetEpoch,
        isEarthZero: false,
      });
      const afterTopo = resolveTerrainTopology(afterProfile.id, false);
      const afterPhenom = resolvePhenomenonProfile({
        run: afterRun,
        overrides: nextOverrides,
        epoch: targetEpoch,
        archStyleId: afterProfile.id,
        isEarthZero: false,
      });

      const aftermath = buildDecisionAftermath({
        epoch: targetEpoch,
        option,
        beforeRun: simulationRun,
        afterRun,
        beforeTopologyLabel: mirrorTopology.label,
        afterTopologyLabel: afterTopo.label,
        beforeArchLabel: mirrorArch.styleLabel,
        afterArchLabel: afterProfile.styleLabel,
        phenomenonLabel: afterPhenom.activeLabel,
      });

      setInterventions(nextInterventions);
      if (option.overridePatch) setOverrides(nextOverrides);
      setResolvedDilemmaEpochs((prev) =>
        prev.includes(targetEpoch) ? prev : [...prev, targetEpoch],
      );
      setDecisionAftermath(aftermath);
      setIsPlayingTimeline(false);
      setTelemetry((prev) => ({
        ...prev,
        hammerCount: prev.hammerCount + (option.approachMode === 'hammer' ? 1 : 0),
        suspensionCount: prev.suspensionCount + (option.approachMode === 'non_hammer' ? 1 : 0),
      }));
      soundFx.playEnzymeFlip();
      triggerMiracle('singularity_beam', 0xd9b166);
      bumpPulse();
    },
    [
      activeDilemma,
      interventions,
      overrides,
      allGenes,
      stochasticEnabled,
      worldlineSeed,
      simulationRun,
      mirrorTopology.label,
      mirrorArch.styleLabel,
      bumpPulse,
      triggerMiracle,
    ],
  );

  const handleUndoDecisionAftermath = useCallback(() => {
    if (!decisionAftermath || timeLockEnabled) return;
    const ep = decisionAftermath.epoch;
    setInterventions((prev) => prev.filter((iv) => iv.epoch !== ep));
    setResolvedDilemmaEpochs((prev) => prev.filter((e) => e !== ep));
    setDecisionAftermath(null);
    setTelemetry((prev) => ({ ...prev, undoAttempts: prev.undoAttempts + 1 }));
    soundFx.playReset();
    bumpPulse();
  }, [decisionAftermath, timeLockEnabled, bumpPulse]);

  const handleAdvanceFromAftermath = useCallback(() => {
    if (!decisionAftermath) return;
    const ep = decisionAftermath.epoch;
    setDecisionAftermath(null);
    if (ep < 5) {
      const nextEp = (ep + 1) as EpochNumber;
      setSelectedEpoch(nextEp);
      soundFx.playEpochAdvance(nextEp);
      bumpPulse();
      if (resumeAfterDilemmaRef.current) {
        setIsPlayingTimeline(true);
      }
    }
  }, [decisionAftermath, bumpPulse]);

  const handleDismissCrossroads = useCallback(() => {
    if (!activeDilemma) return;
    setResolvedDilemmaEpochs((prev) => [...prev, activeDilemma.epoch]);
    setTelemetry((prev) => ({ ...prev, suspensionCount: prev.suspensionCount + 1 }));
    if (resumeAfterDilemmaRef.current) {
      setIsPlayingTimeline(true);
    }
  }, [activeDilemma]);

  const handleStartMicroDive = useCallback(() => {
    setIsPlayingTimeline(false);
    microDiveOpenedAtRef.current = Date.now();
    setActiveMicroDive(
      resolveMicroDiveScenario({
        archStyleId: mirrorArch.id,
        overrides,
        epoch: selectedEpoch,
        mesoPower,
        simulation: simulationRun,
      }),
    );
  }, [mirrorArch.id, overrides, selectedEpoch, mesoPower, simulationRun]);

  const handleCompleteMicroDive = useCallback(
    (choice: MicroDiveChoice) => {
      if (!activeMicroDive) return;
      const diveEpoch = activeMicroDive.epoch;
      const hesitationSec = Math.max(0.2, (Date.now() - microDiveOpenedAtRef.current) / 1000);
      setActiveMicroDive(null);

      // 蝴蝶效应真实物理回写到第一性原理引擎
      const ripple =
        choice.stance === 'empathy'
          ? {
              stance: 'empathy' as const,
              oxyDelta: 6,
              corDelta: -3,
              serDelta: 4,
              aliDelta: -4,
              note: `${activeMicroDive.personaName}：${choice.butterflyEffectNote}`,
            }
          : {
              stance: 'utilitarian' as const,
              oxyDelta: -5,
              corDelta: 6,
              serDelta: -4,
              aliDelta: 5,
              note: `${activeMicroDive.personaName}：${choice.butterflyEffectNote}`,
            };

      setInterventions((prev) => [
        ...prev,
        {
          epoch: diveEpoch,
          mortalRipple: ripple,
        },
      ]);
      setLivingPulse((prev) => ({
        ...prev,
        harmony: Math.max(0, Math.min(100, prev.harmony + (choice.stance === 'empathy' ? 10 : -5))),
        tension: Math.max(0, Math.min(100, prev.tension + (choice.stance === 'empathy' ? -6 : 9))),
      }));
      const scoreBonus = Math.round(140 * feverTier.multiplier);
      setFunProgress((prev) => {
        const nextCombo = prev.combo + 1;
        return {
          ...prev,
          score: prev.score + scoreBonus,
          combo: nextCombo,
          bestCombo: Math.max(prev.bestCombo, nextCombo),
        };
      });
      setTelemetry((prev) => ({
        ...prev,
        microDivesCompleted: prev.microDivesCompleted + 1,
        microDiveUtilitarian:
          prev.microDiveUtilitarian + (choice.stance === 'utilitarian' ? 1 : 0),
        microDiveEmpathy: prev.microDiveEmpathy + (choice.stance === 'empathy' ? 1 : 0),
      }));
      showFunToast(
        '肉身蝴蝶回响已写入引擎',
        choice.stance === 'empathy' ? '护住了具体活人的温度' : '为宏观大局折算了个体',
        choice.butterflyEffectNote,
        scoreBonus,
      );
      soundFx.playToggle(choice.stance === 'empathy');
      emitMirrorComment(
        choice.stance === 'utilitarian'
          ? { kind: 'micro_dive_utilitarian', personaName: activeMicroDive.personaName, hesitationSec }
          : { kind: 'micro_dive_empathy', personaName: activeMicroDive.personaName, hesitationSec },
        diveEpoch,
      );
      setMirrorWeb((prev) =>
        recordMortalMemory(prev, {
          epoch: diveEpoch,
          personaName: activeMicroDive.personaName,
          stance: choice.stance,
          note: choice.butterflyEffectNote,
          priorBlessings: telemetry.blessingSparks ?? 0,
        }),
      );
      evolveLivingSeeds({
        kind: choice.stance === 'empathy' ? 'empathy' : 'stress',
        intensity: 20,
        epoch: diveEpoch,
        note: `肉身抉择：${activeMicroDive.personaName}`,
      });
      bumpPulse();
    },
    [activeMicroDive, bumpPulse, feverTier.multiplier, showFunToast, emitMirrorComment, telemetry.blessingSparks, evolveLivingSeeds],
  );

  const handleToggleTimeLock = useCallback(() => {
    setTimeLockEnabled((prev) => {
      const next = !prev;
      if (!next) setTelemetry((t) => ({ ...t, timeLockKept: false }));
      soundFx.playToggle(next);
      return next;
    });
  }, []);

  const handleTogglePlayTimeline = useCallback(() => {
    if (isPlayingTimeline) {
      setIsPlayingTimeline(false);
    } else {
      setFinaleTourActive(false);
      if (selectedEpoch >= 5) {
        setSelectedEpoch(1);
        setResolvedDilemmaEpochs([]);
        bumpPulse();
      }
      setIsPlayingTimeline(true);
    }
  }, [isPlayingTimeline, selectedEpoch, bumpPulse]);

  const handleSelectEpoch = useCallback(
    (ep: EpochNumber) => {
      if (timeLockEnabled && ep < maxReachedEpoch) return;
      if (ep < selectedEpoch) {
        const nextUndos = telemetry.undoAttempts + 1;
        setTelemetry((prev) => ({ ...prev, undoAttempts: nextUndos }));
        emitMirrorComment({ kind: 'epoch_undo', totalUndos: nextUndos }, ep);
      }
      setIsPlayingTimeline(false);
      setDecisionAftermath(null);
      setSelectedEpoch(ep);
      soundFx.playEpochAdvance(ep);
      triggerMiracle('epoch_bloom', 0xd9b166);
      evolveLivingSeeds({ kind: 'neglect', epoch: ep });
      bumpPulse();
    },
    [bumpPulse, timeLockEnabled, maxReachedEpoch, selectedEpoch, triggerMiracle, emitMirrorComment, evolveLivingSeeds],
  );

  const handleStepEpoch = useCallback(
    (delta: -1 | 1) => {
      if (delta < 0 && timeLockEnabled) return;
      setIsPlayingTimeline(false);
      setDecisionAftermath(null);
      setSelectedEpoch((prev) => {
        const next = Math.max(1, Math.min(5, prev + delta)) as EpochNumber;
        if (next < prev) {
          setTelemetry((t) => ({ ...t, undoAttempts: t.undoAttempts + 1 }));
        }
        if (next !== prev) {
          soundFx.playEpochAdvance(next);
          triggerMiracle('epoch_bloom', 0xd9b166);
          bumpPulse();
        }
        return next;
      });
    },
    [bumpPulse, timeLockEnabled, triggerMiracle],
  );

  const handleToggleStochastic = useCallback(() => {
    setStochasticEnabled((prev) => {
      const next = !prev;
      soundFx.playToggle(next);
      return next;
    });
    bumpPulse();
  }, [bumpPulse]);

  const handleRerollWorldline = useCallback(() => {
    setWorldlineSeed((prev) => {
      let next = 1000 + Math.floor(Math.random() * 8999);
      if (next === prev) next = ((prev + 1373) % 8999) + 1000;
      return next;
    });
    soundFx.playMutation();
    bumpPulse();
  }, [bumpPulse]);

  const handleCreateCustomGene = useCallback(
    (gene: GeneNode, injectEpoch: EpochNumber, usedNaturalLanguage = false) => {
      setCustomGenes((prev) => [...prev.filter((g) => g.id !== gene.id), gene]);
      setOverrides((prev) => ({
        ...prev,
        [gene.id]: { mode: 'injected', epoch: injectEpoch },
      }));
      if (usedNaturalLanguage) setUsedNlForge(true);
      const scoreBonus = Math.round(180 * feverTier.multiplier);
      setFunProgress((prev) => {
        const nextCombo = prev.combo + 1;
        return {
          ...prev,
          score: prev.score + scoreBonus,
          combo: nextCombo,
          bestCombo: Math.max(prev.bestCombo, nextCombo),
        };
      });
      setActivePresetId('custom');
      setResolvedDilemmaEpochs([]);
      setSelectedEpoch(5);
      showFunToast('新物质 DNA 已注入', gene.shortName, '物理约束已写入第一性原理引擎！', scoreBonus);
      soundFx.playMutation();
      triggerMiracle('singularity_beam', 0x5eead4);
      bumpPulse();
    },
    [bumpPulse, triggerMiracle, feverTier.multiplier, showFunToast],
  );

  const handleSelectCameraPreset = useCallback((preset: CameraPresetId) => {
    setFinaleTourActive(false);
    setCameraPreset(preset);
    setCameraPresetTrigger((v) => v + 1);
  }, []);

  const handleToggleFinaleTour = useCallback(() => {
    setFinaleTourActive((prev) => {
      const next = !prev;
      if (next) {
        setIsPlayingTimeline(false);
        setSelectedVignette(null);
        setFinaleTourStage(0);
      }
      return next;
    });
  }, []);

  const handleSelectSceneTarget = useCallback(
    (target: ClickedSceneTarget | null) => {
      if (!target) {
        setSelectedVignette(null);
        return;
      }
      const maxDebt = Math.max(
        currentSnapshot.debts.eco,
        currentSnapshot.debts.ali,
        currentSnapshot.debts.cog,
        currentSnapshot.debts.vio,
      );
      const knockedOutNames = allGenes
        .filter((g) => g.category === 'base' && overrides[g.id]?.mode === 'knocked_out')
        .map((g) => g.shortName);
      const injectedNames = allGenes
        .filter((g) => overrides[g.id]?.mode === 'injected')
        .map((g) => g.shortName);

      const vignette = buildCitizenVignette({
        target,
        archStyleId: mirrorArch.id,
        topologyId: mirrorTopology.id,
        epoch: selectedEpoch,
        civilizationName: treeModel.culturalEvolution.displayCivilizationName,
        hormones: currentSnapshot.hormones,
        maxDebt,
        knockedOutNames,
        injectedNames,
      });
      setSelectedVignette(vignette);
      soundFx.playScaleNote(0.65, 'click');
    },
    [
      currentSnapshot,
      allGenes,
      overrides,
      mirrorArch.id,
      mirrorTopology.id,
      selectedEpoch,
      treeModel.culturalEvolution.displayCivilizationName,
    ],
  );

  const handleFocusWorldPos = useCallback((pos: { x: number; y: number; z: number }) => {
    focusSeqRef.current += 1;
    setFocusPoint({ x: pos.x, y: pos.y, z: pos.z, seq: focusSeqRef.current });
  }, []);

  const handleGodHandAction = useCallback(
    (action: {
      tool: Exclude<GodHandToolId, 'observe'>;
      worldPos: { x: number; y: number; z: number };
    }) => {
      godHandSeqRef.current += 1;
      const seq = godHandSeqRef.current;
      const result = applyGodHandInteraction({
        tool: action.tool,
        pulse: livingPulse,
        world: mirrorWorld,
        hitPoint: action.worldPos,
        seq,
        nowMs: Date.now(),
      });
      setLivingPulse(result.nextPulse);
      setWhispers((prev) => [...prev.slice(-4), ...result.whispers]);
      setGodHandCue({ seq, tool: action.tool, worldPos: action.worldPos });
      setTelemetry((prev) => ({
        ...prev,
        hammerCount: prev.hammerCount + result.telemetryDelta.hammerDelta,
        meteorStrikes: (prev.meteorStrikes ?? 0) + result.telemetryDelta.meteorDelta,
        blessingSparks: (prev.blessingSparks ?? 0) + result.telemetryDelta.blessingDelta,
        whispersHeard: (prev.whispersHeard ?? 0) + result.telemetryDelta.whisperDelta,
      }));
      const godBonus = Math.round((action.tool === 'whisper' ? 25 : 40) * feverTier.multiplier);
      setFunProgress((prev) => ({
        ...prev,
        score: prev.score + godBonus,
      }));
      if (action.tool === 'meteor') {
        soundFx.playMeteorImpact();
        bumpCrisisShake();
        emitMirrorComment({ kind: 'meteor_strike', totalStrikes: (telemetry.meteorStrikes ?? 0) + 1 });
        setMirrorWeb((prev) =>
          recordPixelTrauma(prev, {
            epoch: selectedEpoch,
            label: `陨石坑 #${(telemetry.meteorStrikes ?? 0) + 1}`,
            detail: '高空震荡在地壳刻下焦痕伤疤，静待金缮或反噬。',
            worldPos: action.worldPos,
          }),
        );
        evolveLivingSeeds({ kind: 'stress', intensity: 18, note: '陨石震荡' });
      } else if (action.tool === 'bless') {
        soundFx.playBlessingSpark();
        emitMirrorComment({
          kind: 'blessing_spark',
          totalBlessings: (telemetry.blessingSparks ?? 0) + 1,
          totalStrikes: telemetry.meteorStrikes ?? 0,
        });
        setMirrorWeb((prev) =>
          recordPixelKindness(prev, {
            epoch: selectedEpoch,
            citizenName: `街区住民 E${selectedEpoch}`,
            buildingTitle: '微光落点',
            worldPos: action.worldPos,
            isAuthentic: (telemetry.meteorStrikes ?? 0) === 0,
          }),
        );
        evolveLivingSeeds({
          kind: (telemetry.meteorStrikes ?? 0) === 0 ? 'empathy' : 'hypocrisy',
          intensity: 16,
          note: (telemetry.meteorStrikes ?? 0) === 0 ? '纯真微光' : '砸完再赐福',
        });
      } else {
        soundFx.playWhisperSonar();
        emitMirrorComment({ kind: 'whisper_sonar', totalWhispers: (telemetry.whispersHeard ?? 0) + 1 });
      }
    },
    [livingPulse, mirrorWorld, bumpCrisisShake, emitMirrorComment, telemetry.meteorStrikes, telemetry.blessingSparks, telemetry.whispersHeard, selectedEpoch, evolveLivingSeeds],
  );

  const handleSelectGodTool = useCallback(
    (tool: GodHandToolId) => {
      if (tool === 'whisper') {
        handleGodHandAction({ tool: 'whisper', worldPos: { x: 0, y: 2.5, z: 0 } });
        return;
      }
      setGodHandTool(tool);
    },
    [handleGodHandAction],
  );

  const handleChooseLiveOmen = useCallback(
    (choice: LiveOmenChoice) => {
      if (!activeOmen) return;
      const resolved = resolveLiveOmenChoice(livingPulse, activeOmen, choice, Date.now());
      setLivingPulse(resolved.nextPulse);
      setWhispers((prev) => [...prev.slice(-4), resolved.whisper]);
      setTelemetry((prev) => ({
        ...prev,
        hammerCount: prev.hammerCount + (resolved.isHammer ? 1 : 0),
        suspensionCount: prev.suspensionCount + (resolved.isHammer ? 0 : 1),
      }));
      soundFx.playOmenChime(resolved.isHammer);
      setOmenModalOpen(false);
      setActiveOmen(null);
    },
    [activeOmen, livingPulse],
  );

  const handleCycleTimeOfDay = useCallback(() => {
    setTimeOfDayMode((prev) => getNextTimeOfDayMode(prev));
    soundFx.playScaleNote(0.55, 'click');
  }, []);

  const handleHoverMusicalHint = useCallback((normalizedPitch: number) => {
    soundFx.playScaleNote(normalizedPitch, 'hover');
  }, []);

  // --- HIGH-AGENCY FUN LOOP HANDLERS ---
  const handleSpinChaosRoulette = useCallback(() => {
    if (cyanobacteria.active) return;
    if (rouletteTimerRef.current) window.clearTimeout(rouletteTimerRef.current);

    setRouletteVisible(true);
    setRouletteSpinning(true);
    setIsPlayingTimeline(false);
    setDecisionAftermath(null);
    setResolvedDilemmaEpochs([]);
    setSelectedVignette(null);
    setOmenModalOpen(false);
    setDispatchOpen(false);
    setAlchemyOpen(false);

    // Tactile rapid mechanical ticks during 560ms reel spin
    [0.25, 0.45, 0.65, 0.82].forEach((pitch, idx) => {
      window.setTimeout(() => soundFx.playScaleNote(pitch, 'click'), idx * 115);
    });

    const nextSpinIdx = funProgress.rouletteSpins + 1;
    const roll = rollChaosRoulette({
      baseOverrides: PRESET_EXPERIMENTS[0].overrides,
      allGenes,
      spinIndex: nextSpinIdx,
      lastRollId: lastRollIdRef.current,
    });
    lastRollIdRef.current = roll.id;

    rouletteTimerRef.current = window.setTimeout(() => {
      setPresetExtraGenes([]);
      setActivePresetId('custom');
      setOverrides(roll.overrides);
      setInterventions([]);
      setSelectedEpoch(roll.targetEpoch);
      setLastRouletteResult(roll);
      setRouletteSpinning(false);
      const rolledBonus = Math.round(80 * feverTier.multiplier);
      setFunProgress((prev) => {
        const nextCombo = prev.combo + 1;
        return {
          ...prev,
          score: prev.score + rolledBonus,
          combo: nextCombo,
          bestCombo: Math.max(prev.bestCombo, nextCombo),
          rouletteSpins: prev.rouletteSpins + 1,
        };
      });
      setTelemetry((prev) => ({
        ...prev,
        totalGeneEdits: prev.totalGeneEdits + 2,
      }));
      soundFx.playMutation();
      emitMirrorComment({ kind: 'roulette_spin', spins: nextSpinIdx, headline: roll.headline }, roll.targetEpoch);
      triggerMiracle('singularity_beam', 0xfbbf24);
      bumpPulse();
    }, 560);
  }, [cyanobacteria.active, funProgress.rouletteSpins, allGenes, triggerMiracle, bumpPulse, emitMirrorComment]);

  const handleStartRoulette = useCallback(() => {
    setGameState('playing');
    setSplitRatio(0);
    setFinaleTourActive(false);
    soundFx.setAmbientActive(soundEnabled);
    handleSpinChaosRoulette();
  }, [soundEnabled, handleSpinChaosRoulette]);

  const handleOpenDispatch = useCallback(() => {
    setIsPlayingTimeline(false);
    setOmenModalOpen(false);
    setRouletteVisible(false);
    setResolvedDispatchChoice(null);
    dispatchSeqRef.current += 1;
    const nextDispatch = buildCivilizationDispatch({
      overrides,
      simulation: simulationRun,
      epoch: selectedEpoch,
      archStyleId: mirrorArch.id,
      dispatchIndex: dispatchSeqRef.current,
      mirrorWeb,
    });
    setActiveDispatch(nextDispatch);
    setDispatchOpen(true);
    soundFx.playScaleNote(0.7, 'click');
  }, [overrides, simulationRun, selectedEpoch, mirrorArch.id, mirrorWeb]);

  const handleChooseDispatch = useCallback(
    (choice: DispatchChoice) => {
      setResolvedDispatchChoice(choice);
      if (choice.overridePatch) {
        setActivePresetId('custom');
        setOverrides((prev) => ({ ...prev, ...choice.overridePatch }));
        bumpPulse();
      }
      handleGodHandAction({
        tool: choice.godHandEffect,
        worldPos: { x: 0, y: 2.6, z: 0 },
      });
      setLivingPulse((prev) => ({
        ...prev,
        harmony: Math.max(0, Math.min(100, prev.harmony + choice.harmonyDelta)),
        tension: Math.max(0, Math.min(100, prev.tension + choice.tensionDelta)),
      }));
      const dispatchBonus = Math.round(choice.scoreDelta * feverTier.multiplier);
      setFunProgress((prev) => {
        const nextCombo = prev.combo + 1;
        return {
          ...prev,
          score: prev.score + dispatchBonus,
          combo: nextCombo,
          bestCombo: Math.max(prev.bestCombo, nextCombo),
          dispatchesResolved: prev.dispatchesResolved + 1,
        };
      });
      if (trialState?.active && !trialState.completed) {
        setTrialState((prev) => (prev ? markTrialDispatchResolved(prev) : prev));
      }
      if (activeDispatch) {
        emitMirrorComment(
          choice.stance === 'radical'
            ? { kind: 'dispatch_radical', title: activeDispatch.title, tag: choice.tag }
            : { kind: 'dispatch_clever', title: activeDispatch.title, tag: choice.tag },
        );
        evolveLivingSeeds({
          kind: choice.stance === 'radical' ? 'stress' : 'empathy',
          intensity: 20,
          note: `急件批示：${choice.tag}`,
        });
      }
    },
    [bumpPulse, handleGodHandAction, feverTier.multiplier, trialState, activeDispatch, emitMirrorComment, evolveLivingSeeds],
  );

  const handleAdvanceTrial = useCallback(() => {
    if (!trialState) return;
    const { nextState, shouldTriggerMicroDive, shouldOpenVerdict } = advanceTrialEpoch(trialState);
    setTrialState(nextState);
    if (shouldOpenVerdict) {
      setIsPlayingTimeline(false);
      setActiveLens('mirror');
      return;
    }
    setSelectedEpoch(nextState.currentEpoch);
    soundFx.playEpochAdvance(nextState.currentEpoch);
    triggerMiracle('epoch_bloom', 0xd9b166);
    bumpPulse();
    if (shouldTriggerMicroDive && !cyanobacteria.active) {
      microDiveOpenedAtRef.current = Date.now();
      setActiveMicroDive(
        resolveMicroDiveScenario({
          archStyleId: mirrorArch.id,
          overrides,
          epoch: nextState.currentEpoch,
          mesoPower,
          simulation: simulationRun,
        }),
      );
    }
  }, [trialState, triggerMiracle, bumpPulse, cyanobacteria.active, mirrorArch.id, overrides, mesoPower, simulationRun]);

  const handleNextDispatch = useCallback(() => {
    setResolvedDispatchChoice(null);
    dispatchSeqRef.current += 1;
    const nextDispatch = buildCivilizationDispatch({
      overrides,
      simulation: simulationRun,
      epoch: selectedEpoch,
      archStyleId: mirrorArch.id,
      dispatchIndex: dispatchSeqRef.current,
      mirrorWeb,
    });
    setActiveDispatch(nextDispatch);
    soundFx.playScaleNote(0.78, 'click');
  }, [overrides, simulationRun, selectedEpoch, mirrorArch.id, mirrorWeb]);

  const handleToggleLocale = useCallback(() => {
    setLocale((prev) => {
      const next: AppLocale = prev === 'zh' ? 'en' : 'zh';
      saveAppLocale(next);
      return next;
    });
  }, []);

  const handleImportSharePayload = useCallback(
    (payload: WorkshopSharePayload) => {
      setTrialModalOpen(false);
      setActivePresetId('custom');
      if (payload.customGenes && payload.customGenes.length > 0) {
        setCustomGenes((prev) => {
          const map = new Map(prev.map((g) => [g.id, g]));
          for (const g of payload.customGenes!) map.set(g.id, g);
          return Array.from(map.values());
        });
      }
      setOverrides({ ...payload.overrides });
      setWorldlineSeed(payload.seed);
      setStochasticEnabled(payload.stochasticEnabled);
      setMirrorWeb(createInitialMirrorWeb());
      setSelectedEpoch(5);
      setGameState('playing');
      showFunToast('创意工坊世界已载入', payload.title, `种子 #${payload.seed} 已即时渲染`, 120);
      soundFx.playMutation();
      bumpPulse();
    },
    [showFunToast, bumpPulse],
  );

  const handlePixelKindness = useCallback(
    (vignette: CitizenVignette) => {
      setMirrorWeb((prev) =>
        recordPixelKindness(prev, {
          epoch: selectedEpoch,
          citizenName: vignette.speaker,
          buildingTitle: vignette.title,
          worldPos: vignette.worldPos,
          isAuthentic: true,
        }),
      );
      setLivingPulse((prev) => ({
        ...prev,
        harmony: Math.min(100, prev.harmony + 8),
        tension: Math.max(0, prev.tension - 5),
      }));
      setTelemetry((prev) => ({ ...prev, suspensionCount: prev.suspensionCount + 1 }));
      const bonus = Math.round(90 * feverTier.multiplier);
      setFunProgress((prev) => ({ ...prev, score: prev.score + bonus, combo: prev.combo + 1 }));
      showFunToast('像素级真友善已刻入', vignette.speaker, '已在该 3D 建筑种下微光灯标并接入因果网', bonus);
      evolveLivingSeeds({ kind: 'empathy', intensity: 18, note: `扶助 ${vignette.speaker}` });
      soundFx.playBlessingSpark();
      setSelectedVignette(null);
    },
    [selectedEpoch, feverTier.multiplier, showFunToast, evolveLivingSeeds],
  );

  const handlePixelCrackdown = useCallback(
    (vignette: CitizenVignette) => {
      setMirrorWeb((prev) =>
        recordPixelTrauma(prev, {
          epoch: selectedEpoch,
          label: `整顿·${vignette.title}`,
          detail: `对「${vignette.speaker}」所在街区挥下铁腕，留下永久焦痕。`,
          worldPos: vignette.worldPos,
        }),
      );
      setLivingPulse((prev) => ({
        ...prev,
        harmony: Math.max(0, prev.harmony - 8),
        tension: Math.min(100, prev.tension + 10),
      }));
      setTelemetry((prev) => ({
        ...prev,
        hammerCount: prev.hammerCount + 1,
        meteorStrikes: (prev.meteorStrikes ?? 0) + 1,
      }));
      emitMirrorComment({ kind: 'meteor_strike', totalStrikes: (telemetry.meteorStrikes ?? 0) + 1 });
      evolveLivingSeeds({ kind: 'stress', intensity: 22, note: `整顿 ${vignette.title}` });
      soundFx.playMeteorImpact();
      bumpCrisisShake();
      setSelectedVignette(null);
    },
    [selectedEpoch, telemetry.meteorStrikes, emitMirrorComment, bumpCrisisShake, evolveLivingSeeds],
  );

  const handleApplyRecipe = useCallback(
    (recipe: SecretRecipe) => {
      if (cyanobacteria.active) return;
      const nextOverrides: Record<string, GeneControlState> = {
        ...PRESET_EXPERIMENTS[0].overrides,
      };
      for (const ko of recipe.requiredKnockouts) {
        nextOverrides[ko] = { mode: 'knocked_out' };
      }
      for (const inj of recipe.requiredInjections) {
        nextOverrides[inj] = { mode: 'injected', epoch: 2 };
      }
      if (recipe.minTotalEdits && recipe.requiredKnockouts.length === 0 && recipe.requiredInjections.length === 0) {
        for (const ko of ['glass', 'rubber', 'steel', 'fossil', 'internet']) {
          nextOverrides[ko] = { mode: 'knocked_out' };
        }
      }
      setPresetExtraGenes([]);
      setActivePresetId('custom');
      setInterventions([]);
      setResolvedDilemmaEpochs([]);
      setOverrides(nextOverrides);
      setSelectedEpoch(5);
      setIsPlayingTimeline(false);
      soundFx.playMutation();
      triggerMiracle('singularity_beam', 0xd9b166);
      bumpPulse();
    },
    [cyanobacteria.active, triggerMiracle, bumpPulse],
  );

  // Pointer drag for direct Brass Mirror Split Curtain handle on the 3D stage
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!isDraggingCurtainRef.current) return;
      const ratio = Math.max(0.04, Math.min(0.96, e.clientX / Math.max(1, window.innerWidth)));
      setSplitRatio(ratio);
    };
    const onUp = () => {
      isDraggingCurtainRef.current = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (e.key === 'Escape') {
        if (webModalOpen) setWebModalOpen(false);
        else if (trialModalOpen) setTrialModalOpen(false);
        else if (sovereignOpen) setSovereignOpen(false);
        else if (dispatchOpen) setDispatchOpen(false);
        else if (alchemyOpen) setAlchemyOpen(false);
        else if (rouletteVisible) setRouletteVisible(false);
        else if (mirrorReportOpen) setMirrorReportOpen(false);
        else if (activeMicroDive) setActiveMicroDive(null);
        else if (activeDilemma) handleDismissCrossroads();
        else if (atlasOpen) setAtlasOpen(false);
        else if (customModalOpen) setCustomModalOpen(false);
        else if (codexOpen) setCodexOpen(false);
        else if (omenModalOpen) setOmenModalOpen(false);
        else if (finaleTourActive) setFinaleTourActive(false);
        else if (geneDrawerOpen) setGeneDrawerOpen(false);
        else if (selectedVignette) setSelectedVignette(null);
        return;
      }

      if (gameState === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartBaseline();
        }
        return;
      }

      if (
        isTyping ||
        codexOpen ||
        customModalOpen ||
        atlasOpen ||
        activeDilemma ||
        mirrorReportOpen ||
        activeMicroDive ||
        dispatchOpen ||
        alchemyOpen ||
        sovereignOpen ||
        trialModalOpen ||
        webModalOpen
      )
        return;

      if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlayTimeline();
      } else if (e.key === 'x' || e.key === 'X') {
        handleSpinChaosRoulette();
      } else if (e.key === 'd' || e.key === 'D') {
        handleOpenDispatch();
      } else if (e.key === 'ArrowRight') {
        handleStepEpoch(1);
      } else if (e.key === 'ArrowLeft') {
        handleStepEpoch(-1);
      } else if (e.key === 'g' || e.key === 'G') {
        setActiveLens((prev) => (prev === 'genome' ? 'world' : 'genome'));
      } else if (e.key === 'q' || e.key === 'Q') {
        setGodHandTool('observe');
      } else if ((e.key === 'w' || e.key === 'W') && !cyanobacteria.active) {
        setGodHandTool('meteor');
      } else if ((e.key === 'e' || e.key === 'E') && !cyanobacteria.active) {
        setGodHandTool('bless');
      } else if (e.key === 'f' || e.key === 'F') {
        handleSelectGodTool('whisper');
      } else if (e.key === 't' || e.key === 'T') {
        handleCycleTimeOfDay();
      } else if (e.key === 's' || e.key === 'S') {
        setSplitRatio((prev) => (prev > 0.05 && prev < 0.95 ? 0 : 0.5));
      } else if (e.key === 'm' || e.key === 'M') {
        setSoundEnabled((v) => !v);
      } else if (e.key === 'r' || e.key === 'R') {
        handleResetWorld();
      } else if (e.key === '1') {
        setActiveLens('world');
      } else if (e.key === '2') {
        setActiveLens('web');
      } else if (e.key === '3') {
        setActiveLens('genome');
      } else if (e.key === '4') {
        setActiveLens('mirror');
      } else if (e.key === 'Escape' && activeLens !== 'world') {
        setActiveLens('world');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gameState,
    codexOpen,
    customModalOpen,
    atlasOpen,
    activeDilemma,
    mirrorReportOpen,
    activeMicroDive,
    dispatchOpen,
    alchemyOpen,
    sovereignOpen,
    trialModalOpen,
    webModalOpen,
    rouletteVisible,
    omenModalOpen,
    finaleTourActive,
    activeLens,
    geneDrawerOpen,
    selectedVignette,
    cyanobacteria.active,
    handleDismissCrossroads,
    handleStartBaseline,
    handleResetWorld,
    handleTogglePlayTimeline,
    handleSelectEpoch,
    handleStepEpoch,
    handleSelectGodTool,
    handleCycleTimeOfDay,
    handleSpinChaosRoulette,
    handleOpenDispatch,
  ]);

  const discoveredCount = Object.keys(discoveredAtlas).length;
  const isSplitActive = splitRatio > 0.02 && splitRatio < 0.98;
  const chaosHeadline =
    treeModel.chaosMirror.epochs[selectedEpoch - 1]?.events[0]?.name ?? null;
  const omenAnchor = activeOmen ? projectedAnchors[activeOmen.id] : null;

  if (experienceShell === 'settlement') {
    return (
      <>
        <LivingSettlementGame
          userSettings={userSettings}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((v) => !v)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenLegacySandbox={() => setExperienceShell('legacy')}
        />
        <SettingsModal
          open={settingsOpen}
          locale={locale}
          soundEnabled={soundEnabled}
          settings={userSettings}
          hasAutosave={Boolean(savedRun)}
          onToggleLocale={handleToggleLocale}
          onToggleSound={() => setSoundEnabled((v) => !v)}
          onSaveSettings={handleSaveUserSettings}
          onClearAutosave={handleClearAutosave}
          onClose={() => setSettingsOpen(false)}
        />
      </>
    );
  }

  return (
    <div
      data-mimetic-theme={mimeticTheme.id}
      className="relative w-screen h-screen overflow-hidden select-none bg-[#080C16] text-[#F4EFE3] flex flex-col"
    >
      <button
        type="button"
        data-testid="back-to-settlement-btn"
        onClick={() => setExperienceShell('settlement')}
        className="fixed bottom-3 right-3 z-50 px-2.5 py-1.5 bg-[#090F1D]/92 hover:bg-[#17233B] border border-[#D9B166]/65 text-[11px] font-mono text-[#FDE68A] cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.6)]"
      >
        ← 返回《碗口大的天》活体聚落
      </button>
      {/* PURITY REGIME ATMOSPHERE STRIP */}
      {gameState === 'playing' && mimeticTheme.id === 'purity' && (
        <div
          data-testid="purity-regime-strip"
          className="pointer-events-none shrink-0 h-[20px] z-30 bg-[#7F1D1D]/92 border-b border-[#FDA4AF]/45 flex items-center justify-center text-[10px] font-mono tracking-[0.22em] text-[#FFE4E6]"
        >
          纯洁仪轨审查中 · 情绪杂质与异见已被系统过滤
        </div>
      )}

      {/* SPATIAL OBSERVATORY TOP BAR (48px) — Shown in God Observatory Mode */}
      {gameState === 'playing' && uiMode === 'god_observatory' && (
        <ObservatoryTopBar
          activeLens={activeLens}
          participant={participant}
          civilizationName={treeModel.culturalEvolution.displayCivilizationName}
          earthDivergence={treeModel.chaosMirror.metrics.earthDivergence}
          mimeticThemeId={mimeticTheme.id}
          mimeticThemeLabel={mimeticTheme.label}
          epochNumber={selectedEpoch}
          rottingCount={seedCounts.rotting}
          mutatedCount={seedCounts.mutated}
          nerveRailOpen={nerveRailOpen}
          soundEnabled={soundEnabled}
          locale={locale}
          discoveredCount={discoveredCount}
          totalCatalogCount={ATLAS_CATALOG_SLOTS.length}
          onSelectLens={setActiveLens}
          onOpenParticipantForge={() => setParticipantModalOpen(true)}
          onToggleNerveRail={() => setNerveRailOpen((v) => !v)}
          onToggleLocale={handleToggleLocale}
          onToggleSound={() => setSoundEnabled((v) => !v)}
          onResetWorld={handleResetWorld}
          onReturnExperiencer={() => {
            setActiveLens('world');
            setUiMode('experiencer');
          }}
          onOpenTrialModal={() => {
            setIsPlayingTimeline(false);
            setTrialModalTab('scenarios');
            setTrialModalOpen(true);
          }}
          onOpenSovereign={() => {
            setIsPlayingTimeline(false);
            setSovereignOpen(true);
          }}
          onOpenCodex={() => setCodexOpen(true)}
          onOpenAtlas={() => setAtlasOpen(true)}
          onOpenCustomForge={() => setCustomModalOpen(true)}
        />
      )}

      {/* MIDDLE WORKSPACE: [MAIN PERSISTENT 3D + ACTIVE LENS] + [LIVE NERVE RAIL] */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* MAIN LENS STAGE (75%+ viewport area, persistent Three.js canvas underneath) */}
        <main
          data-arch-style={mirrorArch.id}
          data-epoch={selectedEpoch}
          className="relative flex-1 min-w-0 h-full overflow-hidden"
        >
        <VoxelDioramaCanvas
          earth0World={earth0World}
          mirrorWorld={mirrorWorld}
          splitRatio={splitRatio}
          cameraPreset={cameraPreset}
          cameraPresetTrigger={cameraPresetTrigger}
          pulseKey={pulseKey}
          isTitleTour={gameState === 'title'}
          crisisShakeKey={crisisShakeKey}
          miracleCue={miracleCue}
          focusPoint={focusPoint}
          hasSelection={Boolean(selectedVignette)}
          finaleTourActive={finaleTourActive}
          godHandTool={godHandTool}
          timeOfDayMode={timeOfDayMode}
          godHandCue={godHandCue}
          worldAnchors={worldAnchors}
          surfaceMemories={mergedSurfaceMemories}
          kindnessRegime={kindnessRegime}
          onHoverInfo={setHoverInfo}
          onSelectTarget={handleSelectSceneTarget}
          onGodHandAction={handleGodHandAction}
          onHoverMusicalHint={handleHoverMusicalHint}
          onProjectedPins={setProjectedPins}
          onProjectedAnchors={setProjectedAnchors}
          onTourStageChange={setFinaleTourStage}
          onTourSplitUpdate={setSplitRatio}
          onTourEnd={() => setFinaleTourActive(false)}
        />

        {/* DRAGGABLE BRASS MIRROR SPLIT CURTAIN OVERLAY (0 号现实地球 ◄► 镜像世界) */}
        {gameState === 'playing' && isSplitActive && (
          <div
            data-testid="mirror-curtain-overlay"
            className="pointer-events-none fixed inset-y-0 z-10"
            style={{ left: `${splitRatio * 100}%` }}
          >
            <div className="w-[1px] h-full bg-[#D9B166]/65" />
            <div className="pointer-events-auto absolute top-[88px] -translate-x-1/2 flex items-center gap-1.5">
              <span className="hidden sm:inline-block px-2 py-0.5 bg-[#08151B]/92 border border-[#5EEAD4]/45 text-[10px] font-mono text-[#99F6E4] whitespace-nowrap">
                0 号现实地球
              </span>
              <button
                type="button"
                data-testid="brass-curtain-handle"
                aria-label="左右拖动黄铜镜像光幕对比 0 号地球与镜像世界"
                onPointerDown={(e) => {
                  e.preventDefault();
                  isDraggingCurtainRef.current = true;
                }}
                className="px-2.5 py-1 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-mono text-[10px] font-semibold flex items-center gap-1 cursor-ew-resize whitespace-nowrap shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
              >
                <SplitSquareHorizontal className="w-3 h-3" />
                <span>{Math.round(splitRatio * 100)}%</span>
              </button>
              <span className="hidden sm:inline-block px-2 py-0.5 bg-[#121623]/92 border border-[#D9B166]/45 text-[10px] font-mono text-[#FDE68A] whitespace-nowrap">
                {treeModel.culturalEvolution.displayCivilizationName}
              </span>
            </div>
          </div>
        )}

        {/* PROJECTED 3D HERO LANDMARK & CHAOS MUTANT PINS */}
        {gameState === 'playing' &&
          !finaleTourActive &&
          projectedPins.map((pin) => (
            <button
              key={pin.id}
              type="button"
              data-testid={`landmark-pin-${pin.id}`}
              onClick={() => {
                const lm = mirrorWorld.landmarks.find((l) => l.id === pin.id);
                if (!lm) return;
                handleSelectSceneTarget({
                  id: lm.id,
                  title: lm.name,
                  subtitle: lm.subtitle,
                  layer: 'landmark',
                  worldSide: 'mirror',
                  isLandmark: true,
                  isChaosMutant: lm.isChaosMutant,
                  worldPos: {
                    x: lm.gridX - 14 + 0.5,
                    y: lm.baseY + 2.2,
                    z: lm.gridZ - 14 + 0.5,
                  },
                });
              }}
              style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
              className={`absolute z-10 -translate-x-1/2 -translate-y-full px-2 py-0.5 border text-[10.5px] leading-tight transition-colors cursor-pointer whitespace-nowrap ${
                pin.isChaosMutant
                  ? 'bg-[#1F122B]/92 hover:bg-[#2F1B42] border-[#C084FC]/65 text-[#F3E8FF]'
                  : 'bg-[#090F1D]/88 hover:bg-[#142038] border-[#D9B166]/45 text-[#FAF6EC]'
              }`}
            >
              <span>{pin.label}</span>
            </button>
          ))}

        {/* FLOATING 3D CITIZEN WHISPERS (Spawned by God-Hand Interactions) */}
        {gameState === 'playing' &&
          whispers.map((w) => {
            const pos = projectedAnchors[w.id];
            if (!pos || !pos.visible) return null;
            const toneClass =
              w.tone === 'alarm'
                ? 'bg-[#2C1216]/94 border-[#F87171]/65 text-[#FEE2E2]'
                : w.tone === 'wonder'
                  ? 'bg-[#0F2426]/94 border-[#5EEAD4]/60 text-[#CCFBF1]'
                  : 'bg-[#0B1220]/94 border-[#D9B166]/55 text-[#F4EFE3]';
            return (
              <div
                key={w.id}
                style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
                className={`pointer-events-none fixed z-10 -translate-x-1/2 -translate-y-full max-w-[240px] px-2.5 py-1.5 border text-[11px] leading-snug shadow-[0_10px_28px_rgba(0,0,0,0.55)] ${toneClass}`}
              >
                <div className="text-[9.5px] font-mono opacity-75">{w.speaker}</div>
                <div className="mt-0.5">{w.text}</div>
              </div>
            );
          })}

        {/* FLOATING 3D LIVE OMEN BEACON (Click to open LiveOmenPopover) */}
        {gameState === 'playing' &&
          activeOmen &&
          !omenModalOpen &&
          !finaleTourActive &&
          omenAnchor?.visible && (
            <button
              type="button"
              data-testid="live-omen-beacon"
              onClick={() => setOmenModalOpen(true)}
              style={{ left: `${omenAnchor.x}px`, top: `${omenAnchor.y}px` }}
              className="fixed z-10 -translate-x-1/2 -translate-y-full px-2.5 py-1 bg-[#141A2B]/94 hover:bg-[#1E2740] border border-[#D9B166] text-[11px] text-[#FDE68A] flex items-center gap-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.6)] cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3 h-3 text-[#D9B166]" />
              <span>奇遇 · {activeOmen.title}</span>
            </button>
          )}

        {gameState === 'playing' && omenModalOpen && activeOmen && (
          <div className="fixed right-4 top-[76px] z-20">
            <LiveOmenPopover
              omen={activeOmen}
              onChoose={handleChooseLiveOmen}
              onDismiss={() => setOmenModalOpen(false)}
            />
          </div>
        )}

        {/* 3-REEL CHAOS ROULETTE OVERLAY BANNER */}
        {gameState === 'playing' && (
          <ChaosRouletteBanner
            visible={rouletteVisible}
            spinning={rouletteSpinning}
            result={lastRouletteResult}
            combo={funProgress.combo}
            matchedRecipeTitle={
              lastRouletteResult?.matchedRecipeId
                ? (SECRET_RECIPES.find((r) => r.id === lastRouletteResult.matchedRecipeId)?.title ??
                  null)
                : null
            }
            onSpinAgain={handleSpinChaosRoulette}
            onClose={() => setRouletteVisible(false)}
          />
        )}

        {/* CELEBRATORY GOLDEN UNLOCK TOAST (New Secret Recipe or Cosmic Bounty) */}
        {gameState === 'playing' && funToast && (
          <div
            data-testid="fun-celebration-toast"
            className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-24px)] max-w-[440px] bg-[#16120A]/96 border border-[#FBBF24] px-4 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1.5 text-[#FBBF24]">
                <Award className="w-3.5 h-3.5" />
                <span>{funToast.tag}</span>
              </span>
              <span className="text-[#5EEAD4] font-semibold">+{funToast.scoreBonus} 混沌积分</span>
            </div>
            <div
              className="mt-0.5 text-sm font-semibold text-[#FAF6EC]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {funToast.title}
            </div>
            <div className="mt-0.5 text-[11px] text-[#CBD5E1] truncate">{funToast.subtitle}</div>
          </div>
        )}

        {/* SUBTLE BOTTOM-LEFT HOVER INSPECTOR FOR 3D VOXEL BUILDINGS / MINERAL STRATA */}
        {gameState === 'playing' && activeLens === 'world' && hoverInfo && !finaleTourActive && (
          <div
            data-testid="voxel-hover-chip"
            className="pointer-events-none hidden sm:block absolute bottom-3 left-3 z-10 max-w-[320px] bg-[#090F1D]/92 border border-[#D9B166]/35 px-3 py-1.5 text-xs"
          >
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-[#D9B166]">
                {hoverInfo.worldSide === 'earth0' ? '0 号地球' : '镜像世界'}
              </span>
              <span className="font-medium text-[#FAF6EC] truncate">{hoverInfo.title}</span>
            </div>
            <div className="text-[11px] text-[#A8B4C8] truncate mt-0.5">{hoverInfo.subtitle}</div>
          </div>
        )}

        {/* ACTIVE TRIAL RUN STEPPER BAR */}
        {gameState === 'playing' &&
          uiMode === 'god_observatory' &&
          trialState?.active &&
          !trialState.completed &&
          !mirrorComment &&
          !rouletteVisible &&
          !mirrorReportOpen &&
          !activeMicroDive && (
            <div
              data-testid="trial-hud-bar"
              className="pointer-events-auto absolute top-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100vw-24px)] bg-[#0E1424]/96 border border-[#D9B166]/70 px-3 py-1.5 flex items-center gap-2.5 text-[11px] shadow-[0_12px_32px_rgba(0,0,0,0.65)] whitespace-nowrap"
            >
              <Gavel className="w-3.5 h-3.5 text-[#D9B166] shrink-0" />
              <span className="text-[#FDE68A] font-medium hidden sm:inline">
                {getTrialScenario(trialState.scenarioId).title}
              </span>
              <span className="font-mono text-[#CBD5E1]">
                E{trialState.currentEpoch}/5
              </span>
              {!canAdvanceTrialEpoch(trialState) ? (
                <button
                  type="button"
                  data-testid="trial-open-dispatch-btn"
                  onClick={handleOpenDispatch}
                  className="px-2.5 py-1 bg-[#5EEAD4] hover:bg-[#99F6E4] text-[#071412] font-semibold cursor-pointer"
                >
                  拍板 E{trialState.currentEpoch} 请愿牌
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="trial-advance-epoch-btn"
                  onClick={handleAdvanceTrial}
                  className="px-2.5 py-1 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold cursor-pointer"
                >
                  {trialState.currentEpoch >= 5
                    ? '敲响终局法槌！'
                    : `推进至 E${trialState.currentEpoch + 1} →`}
                </button>
              )}
            </div>
          )}

        {/* E5 CAMPAIGN FINALE CLIMAX BANNER (Soft invitation to flip the mirror) */}
        {gameState === 'playing' &&
          uiMode === 'god_observatory' &&
          selectedEpoch === 5 &&
          !trialState?.active &&
          !mirrorComment &&
          !finaleBannerDismissed &&
          !mirrorReportOpen &&
          !finaleTourActive &&
          !rouletteVisible &&
          !activeDilemma &&
          !activeMicroDive && (
            <div
              data-testid="e5-finale-banner"
              className="pointer-events-auto absolute top-3 left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 bg-[#0D1322]/94 border border-[#D9B166]/65 text-[11px] shadow-[0_10px_28px_rgba(0,0,0,0.55)] whitespace-nowrap"
            >
              <span className="text-[#FDE68A] font-mono">E5 终局已至</span>
              <span className="text-[#CBD5E1]">五纪元演化已显影，翻转镜面查看你的造物主侧写</span>
              <button
                type="button"
                data-testid="e5-flip-mirror-cta"
                onClick={() => setActiveLens("mirror")}
                className="px-2.5 py-1 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold cursor-pointer"
              >
                翻转镜面
              </button>
              <button
                type="button"
                aria-label="收起终局提示"
                onClick={() => setFinaleBannerDismissed(true)}
                className="text-[#94A3B8] hover:text-[#FAF6EC] cursor-pointer px-1"
              >
                ×
              </button>
            </div>
          )}

        {/* CLICKED 3D BUILDING / LANDMARK / STRATA CITIZEN VIGNETTE CARD */}
        {gameState === 'playing' && (
          <CitizenVignetteCard
            vignette={selectedVignette}
            onFocus={handleFocusWorldPos}
            onPixelKindness={handlePixelKindness}
            onPixelCrackdown={handlePixelCrackdown}
            onClose={() => setSelectedVignette(null)}
          />
        )}

        {/* 4-ACT CINEMA FINALE TOUR OVERLAY */}
        {gameState === 'playing' && (
          <FinaleTourOverlay
            active={finaleTourActive}
            stage={finaleTourStage}
            civilizationName={treeModel.culturalEvolution.displayCivilizationName}
            topologyLabel={mirrorTopology.label}
            phenomenonLabel={mirrorPhenomenon.activeLabel}
            epoch={selectedEpoch}
            earthDivergence={treeModel.chaosMirror.metrics.earthDivergence}
            chaosHeadline={chaosHeadline}
            onExit={() => setFinaleTourActive(false)}
          />
        )}

        {/* CROSSROADS DECISION BEFORE -> AFTER CONSEQUENCE CARD */}
        {gameState === 'playing' && (
          <DecisionAftermathCard
            aftermath={decisionAftermath}
            timeLockEnabled={timeLockEnabled}
            onAdvanceEpoch={handleAdvanceFromAftermath}
            onUndoChoice={handleUndoDecisionAftermath}
            onDismiss={() => setDecisionAftermath(null)}
          />
        )}

        {/* DEFAULT MODE: EXPERIENCER 3D LIVING STAGE (3-Second Onboarding + CIV-LM Attention Ribbon + Free Prompt) */}
        {gameState === 'playing' && uiMode === 'experiencer' && (
          <ExperiencerHUD
            participant={participant}
            currentGen={
              bowlSkyState?.active
                ? {
                    ...(fiveGenLineage[selectedEpoch - 1] ?? fiveGenLineage[0]),
                    memberName: getBowlSkyProtagonistName(bowlSkyState, selectedEpoch),
                  }
                : fiveGenLineage[selectedEpoch - 1] ?? fiveGenLineage[0]
            }
            epoch={selectedEpoch}
            orderScore={currentSnapshot.hormones.cor}
            heartScore={currentSnapshot.hormones.oxy}
            mutationScore={treeModel.chaosMirror.metrics.earthDivergence}
            orderDelta={hormoneDeltas.cor ?? 0}
            heartDelta={hormoneDeltas.oxy ?? 0}
            mutationDelta={seedCounts.mutated * 12}
            situation={currentSituation}
            lastInference={lastCivLmInference}
            tectonicState={tectonicState}
            storyModeActive={Boolean(bowlSkyState?.active)}
            bowlSkyBanner={
              bowlSkyCurrentScene && bowlSkyState?.active
                ? {
                    actCode: bowlSkyCurrentScene.code,
                    actTitle: bowlSkyCurrentScene.title,
                    protagonistName: bowlSkyCurrentScene.protagonistName,
                    mossTag: getMossTag(bowlSkyState.mossStatus),
                    mossStatus: bowlSkyState.mossStatus,
                    chekhovHint: bowlSkyCurrentScene.chekhovHint,
                    deadEndAlert: bowlSkyCurrentScene.deadEndAlert,
                  }
                : null
            }
            seeds={livingSeeds}
            godHandTool={godHandTool}
            promptBusy={promptBusy}
            localDirectorStatus={localDirectorStatus}
            controlsLockedByCyano={cyanobacteria.active}
            locale={locale}
            onSubmitPrompt={(p) => {
              void runCivLmTurn(p);
            }}
            onPickChoice={(ch) => {
              if (bowlSkyState?.active && !bowlSkyState.completed) {
                const actScene = getBowlSkyActScene(bowlSkyState);
                const matched = actScene.choices.find((c) => c.id === ch.id);
                if (matched) {
                  handleApplyBowlSkyActChoice(matched);
                  return;
                }
              }
              void runCivLmTurn(ch.prompt);
            }}
            onRollSurprise={handleSpinChaosRoulette}
            onInteractSeed={handleInteractSeed}
            onSelectGodTool={handleSelectGodTool}
            onAdvanceGeneration={handleAdvanceExperiencerGen}
            onOpenParticipantForge={() => setParticipantModalOpen(true)}
            onOpenMirrorVerdict={() => {
              setUiMode('god_observatory');
              setActiveLens('mirror');
            }}
            onEnterGodMode={() => setUiMode('god_observatory')}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {/* FULL-SCREEN INTERACTIVE WORLD LENSES (God Observatory Mode) */}
        {gameState === 'playing' && uiMode === 'god_observatory' && activeLens === 'web' && (
          <CausalSeedsWebLens
            seeds={livingSeeds}
            mirrorWeb={mirrorWeb}
            onInteractSeed={handleInteractSeed}
            onOpenParticipantForge={() => setParticipantModalOpen(true)}
          />
        )}

        {gameState === 'playing' && uiMode === 'god_observatory' && activeLens === 'genome' && (
          <GenomeParadigmLens
            allGenes={allGenes}
            overrides={overrides}
            snapshot={currentSnapshot}
            activeParadigmId={activeParadigmId}
            mesoPower={mesoPower}
            lockedByCyano={cyanobacteria.active}
            onSelectParadigm={(id) => handleApplyParadigm(id)}
            onToggleGene={handlePluckOrDropGene}
            onCycleGeneDistribution={handleCycleGeneDistribution}
            onOpenCustomForge={() => setCustomModalOpen(true)}
            onOpenAlchemy={() => setAlchemyOpen(true)}
          />
        )}

        {gameState === 'playing' && uiMode === 'god_observatory' && activeLens === 'mirror' && (
          <LineageMirrorLens
            report={mirrorReport}
            verdictEnding={verdictEnding}
            psychRadar={psychRadar}
            evidenceLog={evidenceLog}
            unlockedEndings={unlockedEndings}
            participant={participant}
            activeParadigmId={activeParadigmId}
            livingSeeds={livingSeeds}
            backlashHighlight={backlashHighlight}
            currentEpoch={selectedEpoch}
            authenticKindness={mirrorWeb.authenticKindness}
            performativeKindness={mirrorWeb.performativeKindness}
            score={funProgress.score}
            rankLabel={`Lv.${creatorRank.level} ${creatorRank.title}`}
            onOpenParticipantForge={() => setParticipantModalOpen(true)}
            onRestartRun={handleResetWorld}
          />
        )}
      </main>

      {/* RIGHT COLLAPSIBLE LIVE NERVE RAIL (God Observatory Mode) */}
      {gameState === 'playing' && uiMode === 'god_observatory' && (
        <LiveNerveRail
          open={nerveRailOpen}
          snapshot={currentSnapshot}
          hormoneDeltas={hormoneDeltas}
          authenticKindness={mirrorWeb.authenticKindness}
          performativeKindness={mirrorWeb.performativeKindness}
          seeds={livingSeeds}
          feed={liveFeed}
          activeOmen={activeOmen}
          score={funProgress.score}
          rankTitle={creatorRank.title}
          rankLevel={creatorRank.level}
          feverLabel={feverTier.tier > 0 ? feverTier.label : null}
          feverMultiplier={feverTier.multiplier}
          discoveredRecipes={funProgress.discoveredRecipeIds.length}
          totalRecipes={SECRET_RECIPES.length}
          rouletteSpinning={rouletteSpinning}
          onInteractSeed={handleInteractSeed}
          onOpenSeedsLens={() => setActiveLens('web')}
          onSpinRoulette={handleSpinChaosRoulette}
          onOpenDispatch={handleOpenDispatch}
          onOpenAlchemy={() => setAlchemyOpen(true)}
          onOpenOmen={() => setOmenModalOpen(true)}
          onCloseMobile={() => setNerveRailOpen(false)}
        />
      )}
      </div>

      {/* BOTTOM 5-GENERATION NAMED STAR TRACK FOOTER (God Observatory Mode) */}
      {gameState === 'playing' && uiMode === 'god_observatory' && (
        <EpochCommandFooter
          activeLens={activeLens}
          lineage={fiveGenLineage}
          selectedEpoch={selectedEpoch}
          isPlayingTimeline={isPlayingTimeline}
          playbackSpeed={playbackSpeed}
          timeLockEnabled={timeLockEnabled}
          maxReachedEpoch={maxReachedEpoch}
          godHandTool={godHandTool}
          timeOfDay={timeOfDayMode}
          splitRatio={splitRatio}
          cameraPreset={cameraPreset}
          finaleTourActive={finaleTourActive}
          controlsLockedByCyano={cyanobacteria.active}
          onSelectLens={setActiveLens}
          onSelectEpoch={handleSelectEpoch}
          onTogglePlayTimeline={handleTogglePlayTimeline}
          onChangePlaybackSpeed={setPlaybackSpeed}
          onToggleTimeLock={handleToggleTimeLock}
          onSelectGodTool={handleSelectGodTool}
          onCycleTimeOfDay={handleCycleTimeOfDay}
          onChangeSplitRatio={setSplitRatio}
          onSelectCameraPreset={handleSelectCameraPreset}
          onToggleFinaleTour={handleToggleFinaleTour}
        />
      )}

      {/* TITLE OVERLAY FLOATING OVER LIVE 3D VOXEL FLOATING GEOLOGICAL ISLAND */}
      {gameState === 'title' && (
        <TitleHookOverlay
          discoveredCount={discoveredCount}
          totalCatalogCount={ATLAS_CATALOG_SLOTS.length}
          unlockedEndingsCount={Object.keys(unlockedEndings).length}
          totalEndingsCount={VERDICT_ENDINGS.length}
          locale={locale}
          continueRunSummary={
            savedRun
              ? { title: savedRun.civilizationTitle, epoch: savedRun.selectedEpoch }
              : null
          }
          onContinueRun={handleContinueSavedRun}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleLocale={handleToggleLocale}
          onStartBaseline={handleStartBaseline}
          onStartRoulette={handleStartRoulette}
          onStartTrialModal={(initialTab = 'scenarios') => {
            setTrialModalTab(initialTab);
            setTrialModalOpen(true);
          }}
          onStartSovereignProtocol={() => {
            setGameState('playing');
            setSovereignOpen(true);
            soundFx.setAmbientActive(soundEnabled);
          }}
          onOpenParticipantForge={() => setParticipantModalOpen(true)}
          onStartInevitabilityThesis={handleStartInevitabilityThesis}
          onOpenBowlSkyStory={() => setBowlSkyIntroOpen(true)}
          onLaunchMystery={handleLaunchMystery}
        />
      )}

      {/* BOWL-SKY 5-ACT INTRO OVERLAY */}
      {bowlSkyIntroOpen && (
        <BowlSkyTheaterOverlay
          mode="intro"
          onClose={() => setBowlSkyIntroOpen(false)}
          onBegin={handleBeginBowlSkyStory}
        />
      )}

      {/* BOWL-SKY ACT 5 DUAL-ISLAND EPIPHANY THEATER (Top 52% open for 50/50 3D Mirror!) */}
      {gameState === 'playing' && bowlSkyEpiphanyOpen && bowlSkyState?.active && bowlSkyEpiphany && (
        <BowlSkyTheaterOverlay
          mode="epiphany"
          state={bowlSkyState}
          epiphany={bowlSkyEpiphany}
          epiphanyLiveReply={epiphanyLiveReply}
          epiphanyBusy={epiphanyBusy}
          onSubmitClosing={(txt) => {
            void handleSubmitEpiphanyClosing(txt);
          }}
          onRewindAct={handleRewindBowlSkyAct}
          onUnlockSandbox={() => {
            setBowlSkyEpiphanyOpen(false);
            setBowlSkyState(null);
            setSplitRatio(0);
            setCurrentSituation({
              headline: '自由追问沙盘已解锁',
              narrative: '你已完成《碗口大的天》五幕传承。现在可以继续用任意自然语言重写这座城邦的物理法则与空间构造。',
              choices: INEVITABILITY_THESES[0].initialProposals.map((p) => ({
                id: p.id,
                proposer: p.proposer,
                label: p.label,
                prompt: p.prompt,
                tone: p.tone,
              })),
            });
          }}
          onOpenVerdictPoster={() => {
            setBowlSkyEpiphanyOpen(false);
            setUiMode('god_observatory');
            setActiveLens('mirror');
          }}
        />
      )}

      {/* REIGNS-STYLE CIVILIZATION DISPATCH & SECRET RECIPES / BOUNTIES DRAWER */}
      <CivilizationDispatchCard
        open={dispatchOpen}
        dispatch={activeDispatch}
        resolvedChoice={resolvedDispatchChoice}
        combo={funProgress.combo}
        trialMode={Boolean(trialState?.active && !trialState.completed)}
        onChoose={handleChooseDispatch}
        onNextDispatch={handleNextDispatch}
        onClose={() => setDispatchOpen(false)}
      />

      <TrialRunModal
        open={trialModalOpen}
        initialTab={trialModalTab}
        unlockedEndings={unlockedEndings}
        currentShareCode={currentShareCode}
        onStartScenario={handleStartTrialScenario}
        onImportSharePayload={handleImportSharePayload}
        onClose={() => setTrialModalOpen(false)}
      />

      <MirrorWebModal
        open={webModalOpen}
        web={mirrorWeb}
        onClose={() => setWebModalOpen(false)}
      />

      <ParticipantForgeModal
        open={participantModalOpen}
        currentPersona={participant}
        activeParadigmId={activeParadigmId}
        onConfirm={handleConfirmParticipant}
        onClose={() => setParticipantModalOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        locale={locale}
        soundEnabled={soundEnabled}
        settings={userSettings}
        hasAutosave={Boolean(savedRun)}
        onToggleLocale={handleToggleLocale}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        onSaveSettings={handleSaveUserSettings}
        onClearAutosave={handleClearAutosave}
        onClose={() => setSettingsOpen(false)}
      />

      <LivingSeedsDrawer
        open={seedsDrawerOpen}
        seeds={livingSeeds}
        persona={participant}
        activeParadigmId={activeParadigmId}
        currentEpoch={selectedEpoch}
        onInteractSeed={handleInteractSeed}
        onSwitchParadigm={(id) => handleApplyParadigm(id)}
        onOpenParticipantForge={() => {
          setSeedsDrawerOpen(false);
          setParticipantModalOpen(true);
        }}
        onClose={() => setSeedsDrawerOpen(false)}
      />

      <BoomerangVerdictBanner
        seed={bowlSkyState?.active ? null : activeBoomerangSeed}
        persona={participant}
        onResolveChoice={handleResolveBoomerangChoice}
        onClose={() => setActiveBoomerangSeed(null)}
      />

      <AlchemyBountyDrawer
        open={alchemyOpen}
        progress={funProgress}
        rank={creatorRank}
        bounties={cosmicBounties}
        activeMatchedIds={matchedRecipes.map((r) => r.id)}
        onApplyRecipe={handleApplyRecipe}
        onSpinRoulette={handleSpinChaosRoulette}
        onClose={() => setAlchemyOpen(false)}
      />

      {/* DEEP SIMULATION MODALS & CODEX DRAWER (ON DEMAND) */}
      <MicroDiveModal
        scenario={activeMicroDive}
        onCompleteChoice={handleCompleteMicroDive}
      />

      <CyanobacteriaTakeoverOverlay
        state={cyanobacteria}
        acknowledged={cyanoAcknowledged}
        onAcceptAndFlipMirror={() => {
          setCyanoAcknowledged(true);
          setMirrorReportOpen(true);
        }}
        onObserveQuietly={() => setCyanoAcknowledged(true)}
      />

      <SpeculumMirrorModal
        open={mirrorReportOpen}
        report={mirrorReport}
        verdictEnding={verdictEnding}
        psychRadar={psychRadar}
        evidenceLog={evidenceLog}
        unlockedEndings={unlockedEndings}
        authenticKindness={mirrorWeb.authenticKindness}
        performativeKindness={mirrorWeb.performativeKindness}
        participant={participant}
        activeParadigmId={activeParadigmId}
        livingSeeds={livingSeeds}
        backlashHighlight={backlashHighlight}
        score={funProgress.score}
        rankLabel={`Lv.${creatorRank.level} ${creatorRank.title}`}
        onClose={() => setMirrorReportOpen(false)}
        onRestartRun={() => {
          setMirrorReportOpen(false);
          handleResetWorld();
        }}
      />

      <CrossroadsModal
        dilemma={activeDilemma}
        onChooseOption={handleChooseCrossroads}
        onDismissObserve={handleDismissCrossroads}
      />

      <CivilizationAtlasModal
        open={atlasOpen}
        initialTab="atlas"
        packet={narrativePacket}
        archStyleLabel={mirrorArch.styleLabel}
        socialFeatureLabel={mirrorArch.socialLabel}
        audioProfileLabel={mirrorAudioProfile.label}
        earthDivergence={treeModel.chaosMirror.metrics.earthDivergence}
        discoveredMap={discoveredAtlas}
        onClose={() => setAtlasOpen(false)}
      />

      <DivineCodexDrawer
        open={codexOpen}
        onClose={() => setCodexOpen(false)}
        simulation={simulationRun}
        baseline={baselineRun}
        snapshot={currentSnapshot}
        baselineSnapshot={baselineSnapshot}
        selectedEpoch={selectedEpoch}
        onSelectEpoch={handleSelectEpoch}
        showBaseline={showBaseline}
        onToggleBaseline={() => setShowBaseline((v) => !v)}
        genes={allGenes}
        overrides={overrides}
        presetName={activePresetName}
        onLoadPreset={handleLoadPreset}
      />

      <SovereignProtocolModal
        open={sovereignOpen}
        simulation={simulationRun}
        mesoPower={mesoPower}
        onApplyRoundPatch={(patch, targetEpoch, record) => {
          if (Object.keys(patch).length > 0) {
            setActivePresetId('custom');
            setOverrides((prev) => ({ ...prev, ...patch }));
          }
          setSelectedEpoch(targetEpoch);
          setLivingPulse((prev) => ({
            ...prev,
            harmony: Math.max(
              0,
              Math.min(
                100,
                prev.harmony +
                  (record.outcomeTag === 'mutual_ally'
                    ? 8
                    : record.outcomeTag === 'mutual_veto'
                      ? -10
                      : -2),
              ),
            ),
            tension: Math.max(
              0,
              Math.min(
                100,
                prev.tension +
                  (record.outcomeTag === 'mutual_veto'
                    ? 16
                    : record.outcomeTag === 'mutual_ally'
                      ? 4
                      : 10),
              ),
            ),
          }));
          setTelemetry((prev) => ({
            ...prev,
            hammerCount: prev.hammerCount + (record.outcomeTag.includes('veto') ? 1 : 0),
            suspensionCount: prev.suspensionCount + (record.outcomeTag === 'mutual_ally' ? 1 : 0),
            totalGeneEdits: prev.totalGeneEdits + Object.keys(patch).length,
          }));
          const bonus = Math.round(
            (record.outcomeTag === 'mutual_ally' ? 200 : 120) * feverTier.multiplier,
          );
          setFunProgress((prev) => {
            const nextCombo = prev.combo + 1;
            return {
              ...prev,
              score: prev.score + bonus,
              combo: nextCombo,
              bestCombo: Math.max(prev.bestCombo, nextCombo),
            };
          });
          soundFx.playEnzymeFlip();
          emitMirrorComment(
            record.outcomeTag === 'mutual_ally'
              ? { kind: 'sovereign_ally' }
              : {
                  kind: 'sovereign_veto',
                  byPlayer: record.oligarchStance === 'veto',
                },
            targetEpoch,
          );
          evolveLivingSeeds({
            kind: record.outcomeTag === 'mutual_ally' ? 'empathy' : 'stress',
            intensity: 20,
            epoch: targetEpoch,
            note: `主权博弈：${record.outcomeTag}`,
          });
          triggerMiracle(
            record.outcomeTag === 'mutual_ally' ? 'epoch_bloom' : 'knockout_fracture',
            record.outcomeTag === 'mutual_ally' ? 0x5eead4 : 0xd9533f,
          );
          bumpPulse();
        }}
        onClose={() => setSovereignOpen(false)}
      />

      <CustomGeneModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onCreateGene={handleCreateCustomGene}
      />
    </div>
  );
}
