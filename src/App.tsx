import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  Box,
  FlipHorizontal2,
  Globe2,
  LayoutPanelLeft,
  RotateCcw,
  SplitSquareHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CivilizationAtlasModal } from './components/CivilizationAtlasModal';
import { CrossroadsModal } from './components/CrossroadsModal';
import { CustomGeneModal } from './components/CustomGeneModal';
import { CyanobacteriaTakeoverOverlay } from './components/CyanobacteriaTakeoverOverlay';
import { DecisionAftermathCard } from './components/DecisionAftermathCard';
import { DivineCodexDrawer } from './components/DivineCodexDrawer';
import { MicroDiveModal } from './components/MicroDiveModal';
import {
  MirrorEarthDock,
  type AppStageMode,
  type EvolutionSpeed,
} from './components/MirrorEarthDock';
import { PlanetaryInspectorDrawer } from './components/PlanetaryInspectorDrawer';
import { SpeculumMirrorModal } from './components/SpeculumMirrorModal';
import { TitleHookOverlay } from './components/TitleHookOverlay';
import { TwinEarthCompareBanner } from './components/TwinEarthCompareBanner';
import { runBaselineSimulation, runSimulation } from './engine/civBioEngine';
import { BASE_GENES, PRESET_EXPERIMENTS } from './engine/geneCatalog';
import type {
  EnzymeId,
  EpochNumber,
  GeneControlState,
  GeneNode,
  GodIntervention,
} from './engine/types';
import type { QwenMirrorEnrichment } from './engine/chaosMirrorEngine';
import type { ContinentalRegionDef } from './globe/earthGeography';
import {
  MirrorEarthGlobeCanvas,
  type GlobeLayerVisibility,
  type ProjectedRegionPin,
} from './globe/MirrorEarthGlobeCanvas';
import {
  buildPlanetaryState,
  compareEarthZeroAndMirror,
} from './globe/planetaryEvolutionModel';
import { resolveArchProfile } from './scene/archStyleResolver';
import {
  ATLAS_CATALOG_SLOTS,
  loadDiscoveredAtlas,
  recordDiscovery,
  type DiscoveredCivEntry,
} from './scene/atlasStorage';
import {
  resolvePhenomenonProfile,
  resolveTerrainTopology,
} from './scene/terrainTopology';
import { buildMorphogenesisTree } from './scene/morphogenesisTreeModel';
import {
  buildDecisionAftermath,
  buildNarrativeTheatrePacket,
  resolveCrossroadsDilemma,
  type CrossroadsOption,
  type DecisionAftermath,
} from './scene/narrativeTheatreModel';
import {
  resolveMicroDiveScenario,
  type MicroDiveChoice,
  type MicroDiveScenario,
} from './scene/microDiveModel';
import {
  buildSpeculumMirrorReport,
  createInitialTelemetry,
  resolveCyanobacteriaTakeover,
  resolveMesoPowerProfile,
  resolveMimeticTheme,
  resolvePureAbsurdityEvent,
  type PlayerTelemetry,
} from './scene/speculumMirrorModel';
import { VoxelDioramaCanvas } from './scene/VoxelDioramaCanvas';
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
const BASE_MS_PER_EPOCH = 6500;

const PRANK_ENZYMES: EnzymeId[] = [
  'iron_unifier',
  'predator_usurper',
  'purification_purge',
  'enlightenment_breaker',
];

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
  const [stageMode, setStageMode] = useState<AppStageMode>('globe');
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
  const [stochasticEnabled, setStochasticEnabled] = useState<boolean>(false);
  const [worldlineSeed, setWorldlineSeed] = useState<number>(4821);
  const [interventions, setInterventions] = useState<GodIntervention[]>([]);
  const [resolvedDilemmaEpochs, setResolvedDilemmaEpochs] = useState<number[]>([]);
  const [showBaseline, setShowBaseline] = useState<boolean>(true);
  const [splitRatio, setSplitRatio] = useState<number>(0);

  // Clean Observatory UI state (unobstructed center by default)
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [geneDrawerOpen, setGeneDrawerOpen] = useState<boolean>(false);
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(false);
  const [selectedRegionId, setSelectedRegionId] = useState<ContinentalRegionDef['id'] | null>(null);
  const [projectedRegions, setProjectedRegions] = useState<ProjectedRegionPin[]>([]);
  const [layers, setLayers] = useState<GlobeLayerVisibility>({
    arcs: true,
    cityLights: true,
    clouds: true,
    regionPins: true,
  });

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
  const [completedMicroDiveEpochs, setCompletedMicroDiveEpochs] = useState<number[]>([]);
  const [mirrorReportOpen, setMirrorReportOpen] = useState<boolean>(false);
  const [cyanoAcknowledged, setCyanoAcknowledged] = useState<boolean>(false);

  const pulseSeqRef = useRef<number>(0);
  const crisisSeqRef = useRef<number>(0);
  const prevArchStyleRef = useRef<string | null>(null);
  const lastCrisisIdRef = useRef<string | null>(null);
  const resumeAfterDilemmaRef = useRef<boolean>(false);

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

  const bumpPulse = useCallback(() => {
    pulseSeqRef.current += 1;
    setPulseKey(pulseSeqRef.current);
  }, []);

  const bumpCrisisShake = useCallback(() => {
    crisisSeqRef.current += 1;
    setCrisisShakeKey(crisisSeqRef.current);
  }, []);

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

  const earth0Arch = useMemo(
    () =>
      resolveArchProfile({
        run: baselineRun,
        overrides: PRESET_EXPERIMENTS[0].overrides,
        epoch: selectedEpoch,
        isEarthZero: true,
      }),
    [baselineRun, selectedEpoch],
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

  // Planetary Mirror Earth & Earth-0 Models
  const earth0Planet = useMemo(
    () =>
      buildPlanetaryState({
        run: baselineRun,
        overrides: PRESET_EXPERIMENTS[0].overrides,
        epoch: selectedEpoch,
        civilizationName: '0 号现实地球',
        archStyleId: earth0Arch.id,
        archStyleLabel: earth0Arch.styleLabel,
        isEarthZero: true,
      }),
    [baselineRun, selectedEpoch, earth0Arch],
  );

  const mirrorPlanet = useMemo(
    () =>
      buildPlanetaryState({
        run: simulationRun,
        overrides,
        epoch: selectedEpoch,
        civilizationName: treeModel.culturalEvolution.displayCivilizationName,
        archStyleId: mirrorArch.id,
        archStyleLabel: mirrorArch.styleLabel,
        isEarthZero: false,
      }),
    [simulationRun, overrides, selectedEpoch, treeModel, mirrorArch],
  );

  const planetComparison = useMemo(
    () => compareEarthZeroAndMirror(earth0Planet, mirrorPlanet, treeModel.chaosMirror),
    [earth0Planet, mirrorPlanet, treeModel.chaosMirror],
  );

  // Surface Diorama models (lazily computed only when entering 地表微距 mode)
  const earth0World = useMemo(() => {
    if (stageMode !== 'diorama') return null;
    return buildVoxelWorldModel({
      run: baselineRun,
      overrides: PRESET_EXPERIMENTS[0].overrides,
      epoch: selectedEpoch,
      isEarthZero: true,
      civilizationName: '0 号现实地球',
      chaosMirror: null,
      treeModel: null,
    });
  }, [stageMode, baselineRun, selectedEpoch]);

  const mirrorWorld = useMemo(() => {
    if (stageMode !== 'diorama') return null;
    return buildVoxelWorldModel({
      run: simulationRun,
      overrides,
      epoch: selectedEpoch,
      isEarthZero: false,
      civilizationName: treeModel.culturalEvolution.displayCivilizationName,
      chaosMirror: treeModel.chaosMirror,
      treeModel,
    });
  }, [stageMode, simulationRun, overrides, selectedEpoch, treeModel]);

  const mirrorTopology = useMemo(
    () => resolveTerrainTopology(mirrorArch.id, false),
    [mirrorArch.id],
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
    if (activeMicroDive || mirrorReportOpen) return null;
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

  useEffect(() => {
    setMaxReachedEpoch((prev) => (selectedEpoch > prev ? selectedEpoch : prev));
  }, [selectedEpoch]);

  useEffect(() => {
    if (cyanobacteria.active) {
      setGeneDrawerOpen(false);
      setIsPlayingTimeline(false);
    }
  }, [cyanobacteria.active]);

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
          bumpPulse();
          if (next >= 5) setIsPlayingTimeline(false);
          return next;
        });
      }
    }, 80);

    return () => window.clearInterval(timer);
  }, [gameState, isPlayingTimeline, activeDilemma, selectedEpoch, playbackSpeed, bumpPulse]);

  const activePresetName =
    PRESET_EXPERIMENTS.find((p) => p.id === activePresetId)?.name ?? '镜像自由实验';

  const handleStartBaseline = useCallback(() => {
    setActivePresetId('baseline');
    setPresetExtraGenes([]);
    setOverrides({ ...PRESET_EXPERIMENTS[0].overrides });
    setInterventions([]);
    setResolvedDilemmaEpochs([]);
    setDecisionAftermath(null);
    setCompletedMicroDiveEpochs([]);
    setActiveMicroDive(null);
    setCyanoAcknowledged(false);
    setMaxReachedEpoch(1);
    setTelemetry(createInitialTelemetry(timeLockEnabled));
    setSelectedEpoch(1);
    setGameState('playing');
    setIsPlayingTimeline(true);
    setSplitRatio(0);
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
      setCompletedMicroDiveEpochs([]);
      setActiveMicroDive(null);
      setCyanoAcknowledged(false);
      setMaxReachedEpoch(1);
      setTelemetry(createInitialTelemetry(timeLockEnabled));
      setSelectedEpoch(1);
      setSplitRatio(0);
      setGameState('playing');
      setIsPlayingTimeline(true);
      soundFx.setAmbientActive(soundEnabled);
      soundFx.playMutation();
      bumpPulse();
    },
    [bumpPulse, soundEnabled, timeLockEnabled],
  );

  const handleResetWorld = useCallback(() => {
    setActivePresetId('baseline');
    setPresetExtraGenes([]);
    setOverrides({ ...PRESET_EXPERIMENTS[0].overrides });
    setInterventions([]);
    setResolvedDilemmaEpochs([]);
    setDecisionAftermath(null);
    setCompletedMicroDiveEpochs([]);
    setActiveMicroDive(null);
    setMirrorReportOpen(false);
    setCyanoAcknowledged(false);
    setMaxReachedEpoch(1);
    setTelemetry(createInitialTelemetry(timeLockEnabled));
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
        } else {
          nextOverrides[gene.id] = { mode: 'knocked_out' };
          soundFx.playToggle(false);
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
    [overrides, selectedEpoch, bumpPulse, cyanobacteria.active, absurdityEvent],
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
      setCompletedMicroDiveEpochs([]);
      setActiveMicroDive(null);
      setMirrorReportOpen(false);
      setCyanoAcknowledged(false);
      setMaxReachedEpoch(1);
      setTelemetry(createInitialTelemetry(timeLockEnabled));
      setSelectedEpoch(5);
      setIsPlayingTimeline(false);
      soundFx.playMutation();
      bumpPulse();
    },
    [bumpPulse, timeLockEnabled],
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
    setInspectorOpen(false);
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
      setCompletedMicroDiveEpochs((prev) =>
        prev.includes(diveEpoch) ? prev : [...prev, diveEpoch],
      );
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

  const handleRandomPrank = useCallback(() => {
    setActivePresetId('custom');
    setPresetExtraGenes([]);
    setIsPlayingTimeline(false);
    setResolvedDilemmaEpochs([]);
    const basePool = BASE_GENES.filter((g) => g.category === 'base');
    const mutationPool = BASE_GENES.filter((g) => g.category === 'mutation');
    const roll = Math.random();
    const nextOverrides: Record<string, GeneControlState> = {
      ...PRESET_EXPERIMENTS[0].overrides,
    };
    setWorldlineSeed(1000 + Math.floor(Math.random() * 8999));

    if (roll < 0.5) {
      const shuffled = [...basePool].sort(() => Math.random() - 0.5);
      const picked = shuffled.slice(0, Math.random() < 0.55 ? 1 : 2);
      for (const g of picked) nextOverrides[g.id] = { mode: 'knocked_out' };
      setOverrides(nextOverrides);
      setInterventions([]);
      soundFx.playToggle(false);
    } else if (roll < 0.8) {
      const pluckGene = basePool[Math.floor(Math.random() * basePool.length)];
      const mutGene = mutationPool[Math.floor(Math.random() * mutationPool.length)];
      nextOverrides[pluckGene.id] = { mode: 'knocked_out' };
      nextOverrides[mutGene.id] = { mode: 'injected', epoch: Math.random() < 0.6 ? 2 : 1 };
      setOverrides(nextOverrides);
      setInterventions([]);
      soundFx.playMutation();
    } else {
      const pluckGene = basePool[Math.floor(Math.random() * basePool.length)];
      const ez = PRANK_ENZYMES[Math.floor(Math.random() * PRANK_ENZYMES.length)];
      nextOverrides[pluckGene.id] = { mode: 'knocked_out' };
      setOverrides(nextOverrides);
      setInterventions([{ epoch: selectedEpoch, enzymeId: ez }]);
      soundFx.playEnzymeFlip();
    }
    setSelectedEpoch(5);
    bumpPulse();
  }, [selectedEpoch, bumpPulse]);

  const handleTogglePlayTimeline = useCallback(() => {
    if (isPlayingTimeline) {
      setIsPlayingTimeline(false);
    } else {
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
      bumpPulse();
    },
    [bumpPulse, timeLockEnabled, maxReachedEpoch, selectedEpoch],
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
          bumpPulse();
        }
        return next;
      });
    },
    [bumpPulse, timeLockEnabled],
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
      bumpPulse();
    },
    [bumpPulse],
  );

  const handleSelectRegion = useCallback((regionId: ContinentalRegionDef['id']) => {
    setSelectedRegionId(regionId);
    setInspectorOpen(true);
    soundFx.playScaleNote(0.6, 'click');
  }, []);

  const handleToggleLayer = useCallback((key: keyof GlobeLayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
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
        if (mirrorReportOpen) setMirrorReportOpen(false);
        else if (activeMicroDive) setActiveMicroDive(null);
        else if (activeDilemma) handleDismissCrossroads();
        else if (atlasOpen) setAtlasOpen(false);
        else if (customModalOpen) setCustomModalOpen(false);
        else if (codexOpen) setCodexOpen(false);
        else if (geneDrawerOpen) setGeneDrawerOpen(false);
        else if (inspectorOpen) setInspectorOpen(false);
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
        activeMicroDive
      )
        return;

      if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlayTimeline();
      } else if (e.key === 'ArrowRight') {
        handleStepEpoch(1);
      } else if (e.key === 'ArrowLeft') {
        handleStepEpoch(-1);
      } else if (e.key === 'g' || e.key === 'G') {
        setDockCollapsed(false);
        setGeneDrawerOpen((v) => !v);
      } else if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((v) => !v);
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
    geneDrawerOpen,
    inspectorOpen,
    handleDismissCrossroads,
    handleStartBaseline,
    handleResetWorld,
    handleTogglePlayTimeline,
    handleSelectEpoch,
    handleStepEpoch,
  ]);

  const discoveredCount = Object.keys(discoveredAtlas).length;
  const isGlobeStage = stageMode === 'globe' || stageMode === 'twin';

  return (
    <div
      data-mimetic-theme={mimeticTheme.id}
      data-stage-mode={stageMode}
      className="relative w-screen h-screen overflow-hidden select-none bg-[#050914] text-[#F4EFE3]"
    >
      {/* FULL-VIEWPORT 3D MIRROR EARTH PLANETARY STAGE (OR SURFACE DIORAMA) */}
      <main
        data-arch-style={mirrorArch.id}
        data-epoch={selectedEpoch}
        className="relative w-full h-full overflow-hidden"
      >
        {isGlobeStage ? (
          <MirrorEarthGlobeCanvas
            earth0Planet={earth0Planet}
            mirrorPlanet={mirrorPlanet}
            viewMode={stageMode === 'twin' ? 'twin' : 'globe'}
            layers={layers}
            selectedRegionId={selectedRegionId}
            isTitleTour={gameState === 'title'}
            isPlayingTimeline={isPlayingTimeline}
            onSelectRegion={handleSelectRegion}
            onProjectedRegions={setProjectedRegions}
          />
        ) : (
          earth0World &&
          mirrorWorld && (
            <VoxelDioramaCanvas
              earth0World={earth0World}
              mirrorWorld={mirrorWorld}
              splitRatio={splitRatio}
              cameraPreset="isometric"
              cameraPresetTrigger={0}
              pulseKey={pulseKey}
              isTitleTour={false}
              crisisShakeKey={crisisShakeKey}
            />
          )
        )}

        {/* CLICKABLE 3D-PROJECTED CONTINENTAL REGION LABELS (Solo Globe Mode) */}
        {gameState === 'playing' &&
          stageMode === 'globe' &&
          layers.regionPins &&
          projectedRegions.map((pin) => {
            if (!pin.visible) return null;
            const isSel = selectedRegionId === pin.id;
            return (
              <button
                key={pin.id}
                type="button"
                data-testid={`globe-pin-${pin.id}`}
                onClick={() => handleSelectRegion(pin.id)}
                style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
                className={`absolute z-10 -translate-x-1/2 -translate-y-full px-2 py-0.5 border text-[11px] leading-tight transition-colors cursor-pointer whitespace-nowrap ${
                  isSel
                    ? 'bg-[#D9B166] border-[#FDE68A] text-[#090D16] font-semibold'
                    : 'bg-[#080E1B]/88 hover:bg-[#131F36] border-[#F4EFE3]/24 text-[#FAF6EC]'
                }`}
              >
                <span>{pin.shortName}</span>
                <span className="hidden sm:inline ml-1.5 font-mono text-[10px] opacity-80">{pin.wonderName}</span>
              </button>
            );
          })}

        {/* CLEAN TOP BAR: LEFT IDENTITY + VIEW SWITCHER, RIGHT COMPACT ACTIONS */}
        {gameState === 'playing' && (
          <header className="pointer-events-none fixed top-0 inset-x-0 z-20 px-3 sm:px-4 pt-3 sm:pt-3.5 flex items-start justify-between gap-2 sm:gap-4">
            {/* TOP-LEFT: Planetary Identity & Stage Switcher */}
            <div className="pointer-events-auto flex flex-col gap-2 min-w-0 max-w-[460px]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-[#D9B166] cinema-text-halo">
                  <span>E{selectedEpoch} · {mirrorPlanet.eraName}</span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span className="text-[#94A3B8]">
                    偏离 0 号地球{' '}
                    <strong className="text-[#FDE68A] tabular-nums">
                      {planetComparison.divergencePct}%
                    </strong>
                  </span>
                </div>
                <h1
                  data-testid="civ-title"
                  className="mt-0.5 text-lg sm:text-2xl font-semibold text-[#FAF6EC] leading-tight truncate cinema-text-halo"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {mirrorPlanet.civilizationName}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 sm:gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-[#CBD5E1] cinema-text-halo">
                  <span className="font-mono tabular-nums">
                    人口 {mirrorPlanet.metrics.populationLabel}
                  </span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span className="font-mono tabular-nums">
                    气温 {mirrorPlanet.metrics.tempAnomalyLabel}
                  </span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span className="font-mono tabular-nums">
                    互联 {mirrorPlanet.metrics.connectivityPct}%
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline opacity-40">·</span>
                  <span className="hidden sm:inline font-mono tabular-nums text-[#7DD3FC]">
                    K-{mirrorPlanet.metrics.kardashevIndex.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Clean Segmented Stage Switcher: Mirror Earth | Twin Earths | Surface Diorama */}
              <div
                role="tablist"
                aria-label="观察视角切换"
                className="inline-flex items-center self-start bg-[#0A0F1A]/92 border border-[#F4EFE3]/14 p-0.5 text-[11px] sm:text-xs"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === 'globe'}
                  data-testid="mode-globe-btn"
                  onClick={() => setStageMode('globe')}
                  className={`px-2 sm:px-3 py-1.5 flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    stageMode === 'globe'
                      ? 'bg-[#D9B166] text-[#090D16] font-semibold'
                      : 'text-[#A8B4C8] hover:text-[#FAF6EC]'
                  }`}
                >
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>镜像地球</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === 'twin'}
                  data-testid="mode-twin-btn"
                  onClick={() => setStageMode('twin')}
                  className={`px-2 sm:px-3 py-1.5 flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    stageMode === 'twin'
                      ? 'bg-[#D9B166] text-[#090D16] font-semibold'
                      : 'text-[#A8B4C8] hover:text-[#FAF6EC]'
                  }`}
                >
                  <SplitSquareHorizontal className="w-3.5 h-3.5" />
                  <span>双星对照</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === 'diorama'}
                  data-testid="mode-diorama-btn"
                  onClick={() => setStageMode('diorama')}
                  className={`px-2 sm:px-3 py-1.5 flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    stageMode === 'diorama'
                      ? 'bg-[#D9B166] text-[#090D16] font-semibold'
                      : 'text-[#A8B4C8] hover:text-[#FAF6EC]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>地表微距</span>
                </button>
              </div>
            </div>

            {/* TOP-RIGHT: Compact Single-Row Utility Bar */}
            <div className="pointer-events-auto bg-[#0A0F1A]/92 border border-[#F4EFE3]/14 p-1 flex items-center gap-0.5 sm:gap-1 text-xs shrink-0">
              <button
                type="button"
                data-testid="open-inspector-btn"
                onClick={() => setInspectorOpen((v) => !v)}
                title="行星纪事与大洲档案"
                aria-label="行星纪事与大洲档案"
                className={`p-1.5 sm:px-2.5 sm:py-1.5 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  inspectorOpen
                    ? 'bg-[#D9B166] text-[#090D16] font-semibold'
                    : 'text-[#E2E8F0] hover:bg-[#141F35]'
                }`}
              >
                <LayoutPanelLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">行星纪事</span>
              </button>

              <button
                type="button"
                data-testid="open-atlas-btn"
                onClick={() => setAtlasOpen(true)}
                className="hidden sm:flex px-2.5 py-1.5 text-[#E2E8F0] hover:bg-[#141F35] items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                title="查看已收录的平行文明图鉴"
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
                title="翻转镜面：查看双页终局演化志与造物主镜像侧写"
                aria-label="翻转镜面"
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                <span className="hidden md:inline">翻转镜面</span>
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

        {/* TWIN-EARTH SIDE-BY-SIDE LABELS & METRIC DELTA STRIP */}
        {gameState === 'playing' && stageMode === 'twin' && (
          <TwinEarthCompareBanner
            earth0Planet={earth0Planet}
            mirrorPlanet={mirrorPlanet}
            comparison={planetComparison}
            dockCollapsed={dockCollapsed}
          />
        )}

        {/* ON-DEMAND SLIDE-OVER PLANETARY INSPECTOR & REGIONAL CHRONICLE */}
        {gameState === 'playing' && (
          <PlanetaryInspectorDrawer
            open={inspectorOpen}
            mirrorPlanet={mirrorPlanet}
            earth0Planet={earth0Planet}
            comparison={planetComparison}
            selectedRegionId={selectedRegionId}
            narrativePacket={narrativePacket}
            mesoPower={mesoPower}
            absurdityEvent={absurdityEvent}
            timeLockEnabled={timeLockEnabled}
            onSelectRegion={(id) => setSelectedRegionId(id)}
            onClose={() => setInspectorOpen(false)}
            onOpenCodex={() => setCodexOpen(true)}
            onOpenCustomForge={() => setCustomModalOpen(true)}
            onStartMicroDive={handleStartMicroDive}
            onRandomPrank={handleRandomPrank}
            onToggleTimeLock={handleToggleTimeLock}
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

        {/* UNIFIED COLLAPSIBLE BOTTOM CONTROL DOCK + ON-DEMAND 34-GENE MATRIX */}
        {gameState === 'playing' && (
          <MirrorEarthDock
            stageMode={stageMode}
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
            layers={layers}
            dockCollapsed={dockCollapsed}
            geneDrawerOpen={geneDrawerOpen}
            timeLockEnabled={timeLockEnabled}
            maxReachedEpoch={maxReachedEpoch}
            controlsLockedByCyano={cyanobacteria.active}
            onToggleDockCollapsed={() => setDockCollapsed((v) => !v)}
            onToggleGeneDrawer={() => setGeneDrawerOpen((v) => !v)}
            onSelectEpoch={handleSelectEpoch}
            onStepEpoch={handleStepEpoch}
            onTogglePlayTimeline={handleTogglePlayTimeline}
            onChangePlaybackSpeed={setPlaybackSpeed}
            onChangeSplitRatio={setSplitRatio}
            onToggleLayer={handleToggleLayer}
            onPluckOrDropGene={handlePluckOrDropGene}
            onLoadPreset={handleLoadPreset}
            onToggleStochastic={handleToggleStochastic}
            onRerollWorldline={handleRerollWorldline}
          />
        )}
      </main>

      {/* TITLE OVERLAY OVER LIVE ROTATING 3D MIRROR EARTH */}
      {gameState === 'title' && (
        <TitleHookOverlay
          discoveredCount={discoveredCount}
          totalCatalogCount={ATLAS_CATALOG_SLOTS.length}
          onStartBaseline={handleStartBaseline}
          onLaunchMystery={handleLaunchMystery}
        />
      )}

      {/* DEEP SIMULATION MODALS (ON DEMAND) */}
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
