import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookMarked,
  BookOpenText,
  Dices,
  FlaskConical,
  FlipHorizontal2,
  Hammer,
  MailWarning,
  RotateCcw,
  Sparkles,
  SplitSquareHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AlchemyBountyDrawer } from './components/AlchemyBountyDrawer';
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
import {
  GodControlDock,
  type EvolutionSpeed,
} from './components/GodControlDock';
import { GodHandBar } from './components/GodHandBar';
import { LiveNewsTicker } from './components/LiveNewsTicker';
import { LiveOmenPopover } from './components/LiveOmenPopover';
import { MicroDiveModal } from './components/MicroDiveModal';
import { SpeculumMirrorModal } from './components/SpeculumMirrorModal';
import { StoryTheatreCard } from './components/StoryTheatreCard';
import { TitleHookOverlay } from './components/TitleHookOverlay';
import {
  INITIAL_FUN_PROGRESS,
  SECRET_RECIPES,
  buildCivilizationDispatch,
  buildLiveNewsTickerHeadlines,
  evaluateCosmicBounties,
  evaluateMatchedRecipes,
  resolveCreatorRank,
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

  const allGenes = useMemo(() => {
    const map = new Map<string, GeneNode>();
    for (const g of BASE_GENES) map.set(g.id, g);
    for (const g of presetExtraGenes) map.set(g.id, g);
    for (const g of customGenes) map.set(g.id, g);
    return Array.from(map.values());
  }, [presetExtraGenes, customGenes]);

  const baselineRun = useMemo(() => runBaselineSimulation(5), []);

  const simulationRun = useMemo(
    () =>
      runSimulation({
        genes: allGenes,
        overrides,
        interventions,
        maxEpoch: 5,
        stochastic: stochasticEnabled,
        seed: worldlineSeed,
      }),
    [allGenes, overrides, interventions, stochasticEnabled, worldlineSeed],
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
      }),
    [simulationRun, overrides, selectedEpoch, treeModel],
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

  // Evaluate live Secret Recipes, Cosmic Bounties, Creator Rank, and Breaking News Ticker
  const matchedRecipes = useMemo(() => evaluateMatchedRecipes(overrides), [overrides]);
  const creatorRank = useMemo(() => resolveCreatorRank(funProgress.score), [funProgress.score]);

  const cosmicBounties = useMemo(
    () =>
      evaluateCosmicBounties({
        simulation: simulationRun,
        earthDivergence: treeModel.chaosMirror.metrics.earthDivergence,
        progress: funProgress,
        livingPulse,
        customGenesCount: customGenes.length,
      }),
    [
      simulationRun,
      treeModel.chaosMirror.metrics.earthDivergence,
      funProgress,
      livingPulse,
      customGenes.length,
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

  // Era-by-era playback timer
  useEffect(() => {
    if (gameState !== 'playing' || !isPlayingTimeline || activeDilemma) {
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
          if (next >= 5) setIsPlayingTimeline(false);
          return next;
        });
      }
    }, 80);

    return () => window.clearInterval(timer);
  }, [gameState, isPlayingTimeline, activeDilemma, selectedEpoch, playbackSpeed, bumpPulse, triggerMiracle]);

  const activePresetName =
    PRESET_EXPERIMENTS.find((p) => p.id === activePresetId)?.name ?? '镜像自由实验';

  const handleStartBaseline = useCallback(() => {
    setActivePresetId('baseline');
    setPresetExtraGenes([]);
    setOverrides({ ...PRESET_EXPERIMENTS[0].overrides });
    setInterventions([]);
    setResolvedDilemmaEpochs([]);
    setDecisionAftermath(null);
    setActiveMicroDive(null);
    setSelectedVignette(null);
    setCyanoAcknowledged(false);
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
    setMaxReachedEpoch(1);
    setTelemetry(createInitialTelemetry(timeLockEnabled));
    setLivingPulse(createInitialLivingPulse());
    setIsPlayingTimeline(false);
    setSelectedEpoch(5);
    setSplitRatio(0);
    soundFx.playReset();
    bumpPulse();
  }, [bumpPulse, timeLockEnabled]);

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
      bumpPulse();
    },
    [overrides, selectedEpoch, bumpPulse, cyanobacteria.active, absurdityEvent, triggerMiracle],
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
      setActiveMicroDive(null);
      setTelemetry((prev) => ({
        ...prev,
        microDivesCompleted: prev.microDivesCompleted + 1,
        microDiveUtilitarian:
          prev.microDiveUtilitarian + (choice.stance === 'utilitarian' ? 1 : 0),
        microDiveEmpathy: prev.microDiveEmpathy + (choice.stance === 'empathy' ? 1 : 0),
      }));
      soundFx.playToggle(choice.stance === 'empathy');
      bumpPulse();
    },
    [activeMicroDive, bumpPulse],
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
        setTelemetry((prev) => ({ ...prev, undoAttempts: prev.undoAttempts + 1 }));
      }
      setIsPlayingTimeline(false);
      setDecisionAftermath(null);
      setSelectedEpoch(ep);
      soundFx.playEpochAdvance(ep);
      triggerMiracle('epoch_bloom', 0xd9b166);
      bumpPulse();
    },
    [bumpPulse, timeLockEnabled, maxReachedEpoch, selectedEpoch, triggerMiracle],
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
    (gene: GeneNode, injectEpoch: EpochNumber) => {
      setCustomGenes((prev) => [...prev.filter((g) => g.id !== gene.id), gene]);
      setOverrides((prev) => ({
        ...prev,
        [gene.id]: { mode: 'injected', epoch: injectEpoch },
      }));
      setActivePresetId('custom');
      setResolvedDilemmaEpochs([]);
      setSelectedEpoch(5);
      soundFx.playMutation();
      triggerMiracle('singularity_beam', 0x5eead4);
      bumpPulse();
    },
    [bumpPulse, triggerMiracle],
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
      if (action.tool === 'meteor') {
        soundFx.playMeteorImpact();
        bumpCrisisShake();
      } else if (action.tool === 'bless') {
        soundFx.playBlessingSpark();
      } else {
        soundFx.playWhisperSonar();
      }
    },
    [livingPulse, mirrorWorld, bumpCrisisShake],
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
      setFunProgress((prev) => {
        const nextCombo = prev.combo + 1;
        return {
          ...prev,
          score: prev.score + 80,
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
      triggerMiracle('singularity_beam', 0xfbbf24);
      bumpPulse();
    }, 560);
  }, [cyanobacteria.active, funProgress.rouletteSpins, allGenes, triggerMiracle, bumpPulse]);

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
    });
    setActiveDispatch(nextDispatch);
    setDispatchOpen(true);
    soundFx.playScaleNote(0.7, 'click');
  }, [overrides, simulationRun, selectedEpoch, mirrorArch.id]);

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
      setFunProgress((prev) => {
        const nextCombo = prev.combo + 1;
        return {
          ...prev,
          score: prev.score + choice.scoreDelta,
          combo: nextCombo,
          bestCombo: Math.max(prev.bestCombo, nextCombo),
          dispatchesResolved: prev.dispatchesResolved + 1,
        };
      });
    },
    [bumpPulse, handleGodHandAction],
  );

  const handleNextDispatch = useCallback(() => {
    setResolvedDispatchChoice(null);
    dispatchSeqRef.current += 1;
    const nextDispatch = buildCivilizationDispatch({
      overrides,
      simulation: simulationRun,
      epoch: selectedEpoch,
      archStyleId: mirrorArch.id,
      dispatchIndex: dispatchSeqRef.current,
    });
    setActiveDispatch(nextDispatch);
    soundFx.playScaleNote(0.78, 'click');
  }, [overrides, simulationRun, selectedEpoch, mirrorArch.id]);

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
        if (dispatchOpen) setDispatchOpen(false);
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
        alchemyOpen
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
        setGeneDrawerOpen((v) => !v);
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
      } else if (e.key >= '1' && e.key <= '5') {
        handleSelectEpoch(Number(e.key) as EpochNumber);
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
    rouletteVisible,
    omenModalOpen,
    finaleTourActive,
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

  return (
    <div
      data-mimetic-theme={mimeticTheme.id}
      className="relative w-screen h-screen overflow-hidden select-none bg-[#080C16] text-[#F4EFE3]"
    >
      {/* FULL-VIEWPORT 3D PROCEDURAL VOXEL FLOATING GEOLOGICAL SLICE DIORAMA */}
      <main
        data-arch-style={mirrorArch.id}
        data-epoch={selectedEpoch}
        className="relative w-full h-full overflow-hidden"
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

        {/* CLEAN TOP HUD: LEFT IDENTITY + COLLAPSIBLE THEATRE, CENTER GOD-HAND, RIGHT TOOLS */}
        {gameState === 'playing' && (
          <header className="pointer-events-none fixed top-0 inset-x-0 z-20 px-3 sm:px-4 pt-3 flex items-start justify-between gap-2 sm:gap-3">
            {/* TOP-LEFT: Civilization Identity + Collapsible Causal Theatre */}
            <div className="pointer-events-auto flex flex-col gap-2 min-w-0 max-w-[360px]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-[#D9B166] cinema-text-halo">
                  <span>{EPOCH_META[selectedEpoch].short}</span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span className="text-[#CBD5E1]">{mirrorArch.styleLabel}</span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span className="text-[#94A3B8]">
                    偏离 0 号地球{' '}
                    <strong className="text-[#FDE68A] tabular-nums">
                      {Math.round(treeModel.chaosMirror.metrics.earthDivergence)}%
                    </strong>
                  </span>
                </div>
                <h1
                  data-testid="civ-title"
                  className="mt-0.5 text-lg sm:text-2xl font-semibold text-[#FAF6EC] leading-tight truncate cinema-text-halo"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {treeModel.culturalEvolution.displayCivilizationName}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-[#CBD5E1] cinema-text-halo tabular-nums">
                  <span>DOP {currentSnapshot.hormones.dop.toFixed(1)}</span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span>OXY {currentSnapshot.hormones.oxy.toFixed(1)}</span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span>COR {currentSnapshot.hormones.cor.toFixed(1)}</span>
                  <span aria-hidden="true" className="hidden sm:inline opacity-40">·</span>
                  <span className="hidden sm:inline text-[#FDE68A]" data-testid="creator-rank-hud">
                    Lv.{creatorRank.level} {creatorRank.title} · {funProgress.score}分
                  </span>
                </div>
              </div>

              <StoryTheatreCard
                packet={narrativePacket}
                mesoPower={mesoPower}
                absurdityEvent={absurdityEvent}
                splitRatio={splitRatio}
                collapsed={theatreCollapsed}
                onToggleCollapsed={() => setTheatreCollapsed((v) => !v)}
                onToggleSplitHalf={() =>
                  setSplitRatio((prev) => (prev >= 0.42 && prev <= 0.58 ? 0 : 0.5))
                }
                onOpenAtlas={() => setAtlasOpen(true)}
                onStartMicroDive={handleStartMicroDive}
              />
            </div>

            {/* TOP-CENTER: Tactile God-Hand Bar & Time-of-Day Lighting (Desktop) */}
            <div className="hidden xl:flex items-start justify-center pt-0.5">
              <GodHandBar
                activeTool={godHandTool}
                timeOfDay={timeOfDayMode}
                pulse={livingPulse}
                lockedByCyano={cyanobacteria.active}
                onSelectTool={handleSelectGodTool}
                onCycleTimeOfDay={handleCycleTimeOfDay}
              />
            </div>

            {/* TOP-RIGHT: Compact Observatory Action Bar */}
            <div className="pointer-events-auto bg-[#0A0F1A]/92 border border-[#D9B166]/24 p-1 flex items-center gap-0.5 sm:gap-1 text-xs shrink-0">
              <button
                type="button"
                data-testid="open-codex-btn"
                onClick={() => setCodexOpen(true)}
                title="神明账本：6 维激素曲线、4 维熵债与变构酶解剖"
                aria-label="神明账本"
                className="p-1.5 sm:px-2.5 sm:py-1.5 text-[#E2E8F0] hover:bg-[#141F35] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpenText className="w-3.5 h-3.5 text-[#D9B166]" />
                <span className="hidden sm:inline">神明账本</span>
              </button>

              <button
                type="button"
                data-testid="open-custom-forge-btn"
                onClick={() => setCustomModalOpen(true)}
                title="造物工坊：自定义新物质 DNA 与物理属性"
                aria-label="造物工坊"
                className="p-1.5 sm:px-2.5 sm:py-1.5 text-[#E2E8F0] hover:bg-[#141F35] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Hammer className="w-3.5 h-3.5 text-[#5EEAD4]" />
                <span className="hidden md:inline">造物工坊</span>
              </button>

              <button
                type="button"
                data-testid="open-atlas-btn"
                onClick={() => setAtlasOpen(true)}
                className="hidden sm:flex px-2.5 py-1.5 text-[#E2E8F0] hover:bg-[#141F35] items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                title="查看已收录的 24 种建筑文明图鉴"
              >
                <BookMarked className="w-3.5 h-3.5 text-[#D9B166]" />
                <span>图鉴</span>
                <span className="font-mono tabular-nums text-[11px] text-[#94A3B8]">
                  {discoveredCount}/{ATLAS_CATALOG_SLOTS.length}
                </span>
              </button>

              <button
                type="button"
                data-testid="open-mirror-report-btn"
                onClick={() => {
                  setIsPlayingTimeline(false);
                  setMirrorReportOpen(true);
                }}
                className="p-1.5 sm:px-2.5 sm:py-1.5 text-[#99F6E4] hover:bg-[#142530] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                title="翻转镜面：查看终局演化志与造物主镜像侧写"
                aria-label="翻转镜面"
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">翻转镜面</span>
              </button>

              <button
                type="button"
                data-testid="mute-btn"
                onClick={() => setSoundEnabled((v) => !v)}
                aria-label={soundEnabled ? '关闭文明声景' : '开启文明声景'}
                className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] transition-colors cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#D9B166]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                type="button"
                data-testid="reset-world-btn"
                onClick={handleResetWorld}
                aria-label="重置为 0 号现实地球"
                title="重置为 0 号现实地球 [R]"
                className="p-1.5 text-[#94A3B8] hover:text-[#FAF6EC] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>
        )}

        {/* FLOATING RIGHT-SIDE COMPACT FUN ACTION STRIP (Chaos Roulette / Dispatches / Recipes & Bounties) */}
        {gameState === 'playing' && !finaleTourActive && !omenModalOpen && (
          <aside
            data-testid="fun-action-strip"
            className="pointer-events-auto fixed right-3 sm:right-4 top-[64px] z-20 flex flex-col gap-1.5"
          >
            <button
              type="button"
              data-testid="chaos-roulette-btn"
              onClick={handleSpinChaosRoulette}
              title="历史整活机：随机抽走或空投基石基因，一键重铸平行地球 [X]"
              className="px-3 py-2 bg-[#D9B166] hover:bg-[#E7C47D] text-[#090D16] font-semibold text-xs flex items-center gap-1.5 shadow-[0_8px_22px_rgba(0,0,0,0.52)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Dices className={`w-3.5 h-3.5 shrink-0 ${rouletteSpinning ? 'animate-spin' : ''}`} />
              <span>随机整活</span>
            </button>

            <button
              type="button"
              data-testid="open-dispatch-btn"
              onClick={handleOpenDispatch}
              title="文明急件：批阅来自当前异变世界的荒诞请示 [D]"
              className="relative px-3 py-2 bg-[#0B1324]/95 hover:bg-[#152440] border border-[#5EEAD4]/55 text-[#99F6E4] font-medium text-xs flex items-center gap-1.5 shadow-[0_8px_22px_rgba(0,0,0,0.48)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <MailWarning className="w-3.5 h-3.5 shrink-0 text-[#5EEAD4]" />
              <span>文明急件</span>
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 bg-[#FBBF24] ml-0.5 shrink-0"
              />
            </button>

            <button
              type="button"
              data-testid="open-alchemy-btn"
              onClick={() => setAlchemyOpen(true)}
              title="查看 12 大禁忌演化配方、6 大造物悬赏与造物主段位"
              className="px-3 py-2 bg-[#0B1324]/95 hover:bg-[#152440] border border-[#D9B166]/45 text-[#FDE68A] font-medium text-xs flex items-center justify-between gap-2 shadow-[0_8px_22px_rgba(0,0,0,0.48)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 shrink-0 text-[#D9B166]" />
                <span>配方悬赏</span>
              </span>
              <span className="font-mono text-[10.5px] text-[#CBD5E1] tabular-nums">
                {funProgress.discoveredRecipeIds.length}/{SECRET_RECIPES.length}
              </span>
            </button>
          </aside>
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
            className="pointer-events-none fixed bottom-[102px] left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-24px)] max-w-[440px] bg-[#16120A]/96 border border-[#FBBF24] px-4 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]"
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
        {gameState === 'playing' && hoverInfo && !geneDrawerOpen && !finaleTourActive && (
          <div
            data-testid="voxel-hover-chip"
            className="pointer-events-none fixed bottom-[98px] left-4 z-10 max-w-[320px] bg-[#090F1D]/92 border border-[#D9B166]/35 px-3 py-1.5 text-xs"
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

        {/* COMPACT 1-LINE PARALLEL WORLD BREAKING NEWS TICKER */}
        {gameState === 'playing' && (
          <LiveNewsTicker
            headlines={liveNewsHeadlines}
            hidden={geneDrawerOpen || finaleTourActive}
          />
        )}

        {/* CLICKED 3D BUILDING / LANDMARK / STRATA CITIZEN VIGNETTE CARD */}
        {gameState === 'playing' && (
          <CitizenVignetteCard
            vignette={selectedVignette}
            onFocus={handleFocusWorldPos}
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

        {/* SLEEK 52px BOTTOM CINEMA DOCK + SLIDE-UP 34-GENE MATRIX & MIRROR SPLIT SLIDER */}
        {gameState === 'playing' && (
          <GodControlDock
            allGenes={allGenes}
            overrides={overrides}
            simulationRun={simulationRun}
            selectedEpoch={selectedEpoch}
            activePresetId={activePresetId}
            isPlayingTimeline={isPlayingTimeline}
            playbackSpeed={playbackSpeed}
            epochProgress={epochProgress}
            stochasticEnabled={stochasticEnabled}
            worldlineSeed={worldlineSeed}
            splitRatio={splitRatio}
            cameraPreset={cameraPreset}
            geneDrawerOpen={geneDrawerOpen}
            finaleTourActive={finaleTourActive}
            timeLockEnabled={timeLockEnabled}
            maxReachedEpoch={maxReachedEpoch}
            controlsLockedByCyano={cyanobacteria.active}
            onToggleTimeLock={handleToggleTimeLock}
            onToggleGeneDrawer={() => setGeneDrawerOpen((v) => !v)}
            onToggleFinaleTour={handleToggleFinaleTour}
            onSelectEpoch={handleSelectEpoch}
            onStepEpoch={handleStepEpoch}
            onTogglePlayTimeline={handleTogglePlayTimeline}
            onChangePlaybackSpeed={setPlaybackSpeed}
            onChangeSplitRatio={setSplitRatio}
            onPluckOrDropGene={handlePluckOrDropGene}
            onLoadPreset={handleLoadPreset}
            onToggleStochastic={handleToggleStochastic}
            onRerollWorldline={handleRerollWorldline}
            onSelectCameraPreset={handleSelectCameraPreset}
          />
        )}
      </main>

      {/* TITLE OVERLAY FLOATING OVER LIVE 3D VOXEL FLOATING GEOLOGICAL ISLAND */}
      {gameState === 'title' && (
        <TitleHookOverlay
          discoveredCount={discoveredCount}
          totalCatalogCount={ATLAS_CATALOG_SLOTS.length}
          onStartBaseline={handleStartBaseline}
          onStartRoulette={handleStartRoulette}
          onLaunchMystery={handleLaunchMystery}
        />
      )}

      {/* REIGNS-STYLE CIVILIZATION DISPATCH & SECRET RECIPES / BOUNTIES DRAWER */}
      <CivilizationDispatchCard
        open={dispatchOpen}
        dispatch={activeDispatch}
        resolvedChoice={resolvedDispatchChoice}
        combo={funProgress.combo}
        onChoose={handleChooseDispatch}
        onNextDispatch={handleNextDispatch}
        onClose={() => setDispatchOpen(false)}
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

      <CustomGeneModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onCreateGene={handleCreateCustomGene}
      />
    </div>
  );
}
