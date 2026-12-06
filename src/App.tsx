import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Dices,
  Hammer,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CitizenVignetteCard } from './components/CitizenVignetteCard';
import { CivilizationAtlasModal } from './components/CivilizationAtlasModal';
import { CrossroadsModal } from './components/CrossroadsModal';
import { CustomGeneModal } from './components/CustomGeneModal';
import { DecisionAftermathCard } from './components/DecisionAftermathCard';
import { DivineCodexDrawer } from './components/DivineCodexDrawer';
import { FinaleTourOverlay } from './components/FinaleTourOverlay';
import { GodControlDock, type EvolutionSpeed } from './components/GodControlDock';
import { StoryTheatreCard } from './components/StoryTheatreCard';
import { TitleHookOverlay } from './components/TitleHookOverlay';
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
import {
  buildCitizenVignette,
  type CitizenVignette,
  type ClickedSceneTarget,
} from './scene/citizenVignetteModel';
import { buildMorphogenesisTree } from './scene/morphogenesisTreeModel';
import {
  buildDecisionAftermath,
  buildNarrativeTheatrePacket,
  resolveCrossroadsDilemma,
  type CrossroadsOption,
  type DecisionAftermath,
} from './scene/narrativeTheatreModel';
import {
  VoxelDioramaCanvas,
  type CameraPresetId,
  type FocusPointCue,
  type MiracleCue,
  type ProjectedLandmarkPin,
  type VoxelHoverInfo,
} from './scene/VoxelDioramaCanvas';
import { buildVoxelWorldModel } from './scene/voxelWorldBuilder';
import {
  buildMirrorCacheKey,
  fetchMirrorLlmStatus,
  requestMirrorLlmEnrichment,
} from './services/mirrorLlmClient';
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
  const [activePresetId, setActivePresetId] = useState<string>('baseline');
  const [customGenes, setCustomGenes] = useState<GeneNode[]>(() => loadSavedCustomGenes());
  const [presetExtraGenes, setPresetExtraGenes] = useState<GeneNode[]>([]);
  const [overrides, setOverrides] = useState<Record<string, GeneControlState>>(
    () => ({ ...PRESET_EXPERIMENTS[0].overrides }),
  );
  // Start live title tour showcasing vibrant E5 quantum island; entering a mystery starts at E1!
  const [selectedEpoch, setSelectedEpoch] = useState<EpochNumber>(5);
  const [isPlayingTimeline, setIsPlayingTimeline] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<EvolutionSpeed>(1);
  const [epochProgress, setEpochProgress] = useState<number>(0);
  // Chaos ON by default so worlds feel genuinely surprising and alive!
  const [stochasticEnabled, setStochasticEnabled] = useState<boolean>(true);
  const [worldlineSeed, setWorldlineSeed] = useState<number>(4821);
  const [interventions, setInterventions] = useState<GodIntervention[]>([]);
  const [resolvedDilemmaEpochs, setResolvedDilemmaEpochs] = useState<number[]>([]);
  const [showBaseline, setShowBaseline] = useState<boolean>(true);
  const [splitRatio, setSplitRatio] = useState<number>(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('isometric');
  const [cameraPresetTrigger, setCameraPresetTrigger] = useState<number>(0);
  const [geneDrawerOpen, setGeneDrawerOpen] = useState<boolean>(false);
  const [theatreCollapsed, setTheatreCollapsed] = useState<boolean>(false);
  const [hoverInfo, setHoverInfo] = useState<VoxelHoverInfo | null>(null);
  const [projectedPins, setProjectedPins] = useState<ProjectedLandmarkPin[]>([]);
  const [llmConfigured, setLlmConfigured] = useState<boolean>(false);
  const [llmEnrichmentMap, setLlmEnrichmentMap] = useState<Record<string, QwenMirrorEnrichment>>({});
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [codexOpen, setCodexOpen] = useState<boolean>(false);
  const [atlasOpen, setAtlasOpen] = useState<boolean>(false);
  const [atlasInitialTab, setAtlasInitialTab] = useState<'chronicle' | 'atlas'>('chronicle');
  const [customModalOpen, setCustomModalOpen] = useState<boolean>(false);
  const [pulseKey, setPulseKey] = useState<number>(0);
  const [crisisShakeKey, setCrisisShakeKey] = useState<number>(0);
  const [miracleCue, setMiracleCue] = useState<MiracleCue | null>(null);
  const [selectedVignette, setSelectedVignette] = useState<CitizenVignette | null>(null);
  const [focusPoint, setFocusPoint] = useState<FocusPointCue | null>(null);
  const [finaleTourActive, setFinaleTourActive] = useState<boolean>(false);
  const [tourStage, setTourStage] = useState<number>(0);
  const [discoveredAtlas, setDiscoveredAtlas] = useState<Record<string, DiscoveredCivEntry>>(() =>
    loadDiscoveredAtlas(),
  );
  const [newDiscoveryToast, setNewDiscoveryToast] = useState<string | null>(null);
  const [decisionAftermath, setDecisionAftermath] = useState<DecisionAftermath | null>(null);

  const pulseSeqRef = useRef<number>(0);
  const crisisSeqRef = useRef<number>(0);
  const miracleSeqRef = useRef<number>(0);
  const focusSeqRef = useRef<number>(0);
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
      // Ignore storage quota restrictions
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

  const fireMiracle = useCallback((kind: MiracleCue['kind'], accentHex: number) => {
    miracleSeqRef.current += 1;
    setMiracleCue({ seq: miracleSeqRef.current, kind, accentHex });
  }, []);

  const allGenes = useMemo(() => {
    const map = new Map<string, GeneNode>();
    for (const g of BASE_GENES) map.set(g.id, g);
    for (const g of presetExtraGenes) map.set(g.id, g);
    for (const g of customGenes) map.set(g.id, g);
    return Array.from(map.values());
  }, [presetExtraGenes, customGenes]);

  const geneById = useMemo(() => {
    const map = new Map<string, GeneNode>();
    for (const g of allGenes) map.set(g.id, g);
    return map;
  }, [allGenes]);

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

  const narrativePacket = useMemo(
    () =>
      buildNarrativeTheatrePacket({
        simulation: simulationRun,
        epoch: selectedEpoch,
        overrides,
        allGenes,
        treeModel,
        chaosMirror: treeModel.chaosMirror,
        archStyleId: mirrorWorld.archStyleId,
      }),
    [simulationRun, selectedEpoch, overrides, allGenes, treeModel, mirrorWorld.archStyleId],
  );

  // Interactive E3/E4 Crossroads Dilemma check
  const activeDilemma = useMemo(() => {
    if (gameState !== 'playing') return null;
    return resolveCrossroadsDilemma({
      simulation: simulationRun,
      epoch: selectedEpoch,
      overrides,
      resolvedEpochs: resolvedDilemmaEpochs,
      chaosMirror: treeModel.chaosMirror,
    });
  }, [gameState, simulationRun, selectedEpoch, overrides, resolvedDilemmaEpochs, treeModel.chaosMirror]);

  // Pause timeline & fire cinematic shock when a new Crossroads Dilemma triggers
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

  // Record newly discovered civilization archetypes into persistent Heretic Atlas
  useEffect(() => {
    if (gameState !== 'playing') return;
    setDiscoveredAtlas((prev) => {
      const { next, isNew } = recordDiscovery(prev, {
        archStyleId: mirrorWorld.archStyleId,
        civilizationName: narrativePacket.civilizationName,
        archLabel: mirrorWorld.cultureSummary.archStyleLabel,
        socialLabel: mirrorWorld.cultureSummary.socialFeatureLabel,
        wonderKey: narrativePacket.wonderKey,
        peakDivergence: treeModel.chaosMirror.metrics.earthDivergence,
        testimonyQuote: narrativePacket.testimony.quote,
      });
      if (isNew) {
        setNewDiscoveryToast(`新收录奇观文明：${narrativePacket.civilizationName}`);
      }
      return next;
    });
  }, [
    gameState,
    mirrorWorld.archStyleId,
    mirrorWorld.cultureSummary.archStyleLabel,
    mirrorWorld.cultureSummary.socialFeatureLabel,
    narrativePacket.civilizationName,
    narrativePacket.wonderKey,
    narrativePacket.testimony.quote,
    treeModel.chaosMirror.metrics.earthDivergence,
  ]);

  useEffect(() => {
    if (!newDiscoveryToast) return;
    const t = window.setTimeout(() => setNewDiscoveryToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [newDiscoveryToast]);

  // Sync procedural civilization soundscape profile & dynamic entropy tension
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
    soundFx.setProfile(mirrorWorld.audioProfile);
    if (gameState === 'playing') {
      if (prevArchStyleRef.current && prevArchStyleRef.current !== mirrorWorld.archStyleId) {
        soundFx.playCivSignature(mirrorWorld.audioProfile);
      }
      prevArchStyleRef.current = mirrorWorld.archStyleId;
    } else {
      prevArchStyleRef.current = mirrorWorld.archStyleId;
    }
  }, [mirrorWorld.audioProfile, mirrorWorld.archStyleId, gameState]);

  const newlyUnlockedInEpoch = useMemo(() => {
    const curr = simulationRun.epochs.find((e) => e.epoch === selectedEpoch);
    if (!curr) return [];
    const prev =
      selectedEpoch > 1
        ? simulationRun.epochs.find((e) => e.epoch === selectedEpoch - 1)
        : null;
    const prevSet = new Set(prev?.activeGeneIds ?? []);
    return curr.activeGeneIds
      .filter((id) => !prevSet.has(id))
      .map((id) => geneById.get(id)?.shortName)
      .filter((n): n is string => Boolean(n));
  }, [simulationRun, selectedEpoch, geneById]);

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

  // Deliberate era-by-era playback with smooth progress bar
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
          if (next >= 5) {
            setIsPlayingTimeline(false);
          }
          return next;
        });
      }
    }, 80);

    return () => window.clearInterval(timer);
  }, [gameState, isPlayingTimeline, activeDilemma, selectedEpoch, playbackSpeed, bumpPulse]);

  const activePresetName =
    PRESET_EXPERIMENTS.find((p) => p.id === activePresetId)?.name ?? '造物主自由实验';

  const handleStartBaseline = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setActivePresetId('baseline');
    setPresetExtraGenes([]);
    setOverrides({ ...PRESET_EXPERIMENTS[0].overrides });
    setInterventions([]);
    setResolvedDilemmaEpochs([]);
    setDecisionAftermath(null);
    setSelectedEpoch(1);
    setGameState('playing');
    setIsPlayingTimeline(true);
    setSplitRatio(0);
    soundFx.setAmbientActive(soundEnabled);
    soundFx.playCivSignature(mirrorWorld.audioProfile);
    bumpPulse();
  }, [bumpPulse, soundEnabled, mirrorWorld.audioProfile]);

  const handleLaunchMystery = useCallback(
    (presetId: string) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      const preset = PRESET_EXPERIMENTS.find((p) => p.id === presetId);
      if (!preset) return;
      setActivePresetId(preset.id);
      setPresetExtraGenes(preset.extraGenes ? [...preset.extraGenes] : []);
      setOverrides({ ...preset.overrides });
      setInterventions([]);
      setResolvedDilemmaEpochs([]);
      setDecisionAftermath(null);
      setSelectedEpoch(1);
      setSplitRatio(0);
      setGameState('playing');
      setIsPlayingTimeline(true);
      setFinaleTourActive(false);
      setSelectedVignette(null);
      soundFx.setAmbientActive(soundEnabled);
      soundFx.playMutation();
      fireMiracle('singularity_beam', 0x67e8f9);
      bumpPulse();
    },
    [bumpPulse, fireMiracle, soundEnabled],
  );

  const handleResetWorld = useCallback(() => {
    setActivePresetId('baseline');
    setPresetExtraGenes([]);
    setOverrides({ ...PRESET_EXPERIMENTS[0].overrides });
    setInterventions([]);
    setResolvedDilemmaEpochs([]);
    setDecisionAftermath(null);
    setIsPlayingTimeline(false);
    setFinaleTourActive(false);
    setSelectedVignette(null);
    setSelectedEpoch(5);
    setSplitRatio(0);
    soundFx.playReset();
    fireMiracle('epoch_bloom', 0xd9b166);
    bumpPulse();
  }, [bumpPulse, fireMiracle]);

  const handlePluckOrDropGene = useCallback(
    (gene: GeneNode) => {
      setActivePresetId('custom');
      setIsPlayingTimeline(false);
      setFinaleTourActive(false);
      setSelectedVignette(null);
      setDecisionAftermath(null);
      setResolvedDilemmaEpochs([]);
      const curr = overrides[gene.id] ?? { mode: 'default' };
      const nextOverrides = { ...overrides };

      if (gene.category === 'base') {
        if (curr.mode === 'knocked_out') {
          nextOverrides[gene.id] = { mode: 'default' };
          soundFx.playToggle(true);
          fireMiracle('epoch_bloom', 0xe6b653);
        } else {
          nextOverrides[gene.id] = { mode: 'knocked_out' };
          soundFx.playToggle(false);
          fireMiracle('knockout_fracture', 0xf97316);
        }
      } else {
        if (curr.mode === 'injected') {
          nextOverrides[gene.id] = { mode: 'knocked_out' };
          soundFx.playToggle(false);
          fireMiracle('knockout_fracture', 0xd9533f);
        } else {
          const dropEpoch: EpochNumber = selectedEpoch <= 2 ? selectedEpoch : 2;
          nextOverrides[gene.id] = { mode: 'injected', epoch: dropEpoch };
          soundFx.playMutation();
          fireMiracle('singularity_beam', 0x38bdf8);
        }
      }

      if (gene.origin_epoch > selectedEpoch && gene.category === 'base') {
        setSelectedEpoch(gene.origin_epoch);
      }

      setOverrides(nextOverrides);
      bumpPulse();
    },
    [overrides, selectedEpoch, bumpPulse, fireMiracle],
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
      setSelectedEpoch(1);
      setIsPlayingTimeline(true);
      setFinaleTourActive(false);
      setSelectedVignette(null);
      soundFx.playMutation();
      const hasInjection = Object.values(preset.overrides).some((ov) => ov.mode === 'injected');
      fireMiracle(
        hasInjection ? 'singularity_beam' : 'knockout_fracture',
        hasInjection ? 0x38bdf8 : 0xf97316,
      );
      bumpPulse();
    },
    [bumpPulse, fireMiracle],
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

      // Compute exact synchronous Before -> After simulation & 3D world snapshots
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
        beforeTopologyLabel: mirrorWorld.topology.label,
        afterTopologyLabel: afterTopo.label,
        beforeArchLabel: mirrorWorld.cultureSummary.archStyleLabel,
        afterArchLabel: afterProfile.styleLabel,
        phenomenonLabel: afterPhenom.activeLabel,
      });

      setInterventions(nextInterventions);
      if (option.overridePatch) {
        setOverrides(nextOverrides);
      }
      setResolvedDilemmaEpochs((prev) =>
        prev.includes(targetEpoch) ? prev : [...prev, targetEpoch],
      );
      setDecisionAftermath(aftermath);
      setSelectedVignette(null);
      // Pause right on this epoch so the player watches the 3D island reshape immediately!
      setIsPlayingTimeline(false);

      const ez = option.intervention.enzymeId;
      if (ez === 'symbiotic_accord') {
        soundFx.playToggle(true);
        fireMiracle('epoch_bloom', 0x34d399);
      } else if (ez === 'enlightenment_breaker') {
        soundFx.playMutation();
        fireMiracle('epoch_bloom', 0xf6c95b);
      } else if (ez === 'purification_purge') {
        soundFx.playEnzymeFlip();
        fireMiracle('singularity_beam', 0xf4c44e);
      } else {
        soundFx.playEnzymeFlip();
        fireMiracle('knockout_fracture', 0xef4444);
        bumpCrisisShake();
      }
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
      mirrorWorld.topology.label,
      mirrorWorld.cultureSummary.archStyleLabel,
      fireMiracle,
      bumpCrisisShake,
      bumpPulse,
    ],
  );

  const handleUndoDecisionAftermath = useCallback(() => {
    if (!decisionAftermath) return;
    const ep = decisionAftermath.epoch;
    setInterventions((prev) => prev.filter((iv) => iv.epoch !== ep));
    setResolvedDilemmaEpochs((prev) => prev.filter((e) => e !== ep));
    setDecisionAftermath(null);
    soundFx.playReset();
    bumpPulse();
  }, [decisionAftermath, bumpPulse]);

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
    if (resumeAfterDilemmaRef.current) {
      setIsPlayingTimeline(true);
    }
  }, [activeDilemma]);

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
      const dropEp: EpochNumber = Math.random() < 0.6 ? 2 : 1;
      nextOverrides[pluckGene.id] = { mode: 'knocked_out' };
      nextOverrides[mutGene.id] = { mode: 'injected', epoch: dropEp };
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
    bumpCrisisShake();
    bumpPulse();
  }, [selectedEpoch, bumpCrisisShake, bumpPulse]);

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
      setIsPlayingTimeline(false);
      setSelectedEpoch(ep);
      soundFx.playEpochAdvance(ep);
      bumpPulse();
    },
    [bumpPulse],
  );

  const handleStepEpoch = useCallback(
    (delta: -1 | 1) => {
      setIsPlayingTimeline(false);
      setSelectedEpoch((prev) => {
        const next = Math.max(1, Math.min(5, prev + delta)) as EpochNumber;
        if (next !== prev) {
          soundFx.playEpochAdvance(next);
          bumpPulse();
        }
        return next;
      });
    },
    [bumpPulse],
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

  const handleSelectCameraPreset = useCallback((preset: CameraPresetId) => {
    setFinaleTourActive(false);
    setCameraPreset(preset);
    setCameraPresetTrigger((n) => n + 1);
  }, []);

  const handleToggleSplitHalf = useCallback(() => {
    setSplitRatio((curr) => (curr >= 0.42 && curr <= 0.58 ? 0 : 0.5));
  }, []);

  const handleOpenAtlas = useCallback((tab: 'chronicle' | 'atlas') => {
    setAtlasInitialTab(tab);
    setAtlasOpen(true);
  }, []);

  const handleSelect3DTarget = useCallback(
    (target: ClickedSceneTarget | null) => {
      if (!target) {
        setSelectedVignette(null);
        return;
      }
      const knockedOutNames = allGenes
        .filter((g) => g.category === 'base' && overrides[g.id]?.mode === 'knocked_out')
        .map((g) => g.shortName);
      const injectedNames = allGenes
        .filter((g) => overrides[g.id]?.mode === 'injected')
        .map((g) => g.shortName);
      const maxDebt = Math.max(
        currentSnapshot.debts.eco,
        currentSnapshot.debts.ali,
        currentSnapshot.debts.cog,
        currentSnapshot.debts.vio,
      );
      const v = buildCitizenVignette({
        target,
        archStyleId: mirrorWorld.archStyleId,
        topologyId: mirrorWorld.topology.id,
        epoch: selectedEpoch,
        civilizationName: treeModel.culturalEvolution.displayCivilizationName,
        hormones: currentSnapshot.hormones,
        maxDebt,
        knockedOutNames,
        injectedNames,
      });
      setSelectedVignette(v);
      soundFx.playToggle(true);
    },
    [
      allGenes,
      overrides,
      currentSnapshot.debts,
      currentSnapshot.hormones,
      mirrorWorld.archStyleId,
      mirrorWorld.topology.id,
      selectedEpoch,
      treeModel.culturalEvolution.displayCivilizationName,
    ],
  );

  const handleFocusVignettePos = useCallback((pos: { x: number; y: number; z: number }) => {
    setFinaleTourActive(false);
    focusSeqRef.current += 1;
    setFocusPoint({ x: pos.x, y: pos.y, z: pos.z, seq: focusSeqRef.current });
  }, []);

  const handleToggleFinaleTour = useCallback(() => {
    setFinaleTourActive((prev) => {
      const next = !prev;
      if (next) {
        setIsPlayingTimeline(false);
        setGeneDrawerOpen(false);
        setSelectedVignette(null);
        setTourStage(0);
        setSplitRatio(0);
        soundFx.playCivSignature(mirrorWorld.audioProfile);
      }
      return next;
    });
  }, [mirrorWorld.audioProfile]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (e.key === 'Escape') {
        if (activeDilemma) handleDismissCrossroads();
        else if (finaleTourActive) setFinaleTourActive(false);
        else if (selectedVignette) setSelectedVignette(null);
        else if (atlasOpen) setAtlasOpen(false);
        else if (customModalOpen) setCustomModalOpen(false);
        else if (codexOpen) setCodexOpen(false);
        else if (geneDrawerOpen) setGeneDrawerOpen(false);
        return;
      }

      if (gameState === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartBaseline();
        }
        return;
      }

      if (isTyping || codexOpen || customModalOpen || atlasOpen || activeDilemma) return;

      if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlayTimeline();
      } else if (e.key === 'ArrowRight') {
        handleStepEpoch(1);
      } else if (e.key === 'ArrowLeft') {
        handleStepEpoch(-1);
      } else if (e.key === 'g' || e.key === 'G') {
        setGeneDrawerOpen((v) => !v);
      } else if (e.key === 'h' || e.key === 'H') {
        setTheatreCollapsed((v) => !v);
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
    finaleTourActive,
    selectedVignette,
    geneDrawerOpen,
    handleDismissCrossroads,
    handleStartBaseline,
    handleResetWorld,
    handleTogglePlayTimeline,
    handleSelectEpoch,
    handleStepEpoch,
  ]);

  const chaos = treeModel.chaosMirror;
  const currentChaosEpoch = chaos.epochs[selectedEpoch - 1] ?? chaos.epochs[chaos.epochs.length - 1];
  const splitActive = splitRatio > 0.01 && splitRatio < 0.99;
  const culture = mirrorWorld.cultureSummary;
  const discoveredCount = Object.keys(discoveredAtlas).length;

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none bg-[#0B0F18] text-[#F4EFE3]">
      {/* FULL-VIEWPORT 100vw x 100vh THREE.JS 3D GOD-VIEW VOXEL DIORAMA STAGE */}
      <main
        data-arch-style={mirrorWorld.archStyleId}
        data-topology={mirrorWorld.topology.id}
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
          onHoverInfo={setHoverInfo}
          onSelectTarget={handleSelect3DTarget}
          onProjectedPins={setProjectedPins}
          onTourStageChange={setTourStage}
          onTourSplitUpdate={setSplitRatio}
          onTourEnd={() => setFinaleTourActive(false)}
        />

        {/* 3D-PROJECTED WORLD CALLOUT PINS FOR CAPITAL & CHAOS MUTANT MEGA-STRUCTURE */}
        {gameState === 'playing' &&
          projectedPins.map((pin) => (
            <div
              key={pin.id}
              data-testid={pin.isChaosMutant ? 'chaos-mutant-pin' : 'capital-monument-pin'}
              style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full flex flex-col items-center"
            >
              <div
                className={`px-2 py-0.5 border text-[10px] leading-tight whitespace-nowrap ${
                  pin.isChaosMutant
                    ? 'bg-[#2A1416]/94 border-[#F59E0B] text-[#FEF3C7]'
                    : 'bg-[#0B101C]/92 border-[#D9B166]/55 text-[#FAF6EC]'
                }`}
              >
                <span className="font-semibold flex items-center gap-1">
                  {pin.isChaosMutant && <Sparkles className="w-2.5 h-2.5 text-[#F4C452]" />}
                  {pin.label}
                </span>
              </div>
              <div
                className={`w-[1px] h-4 ${pin.isChaosMutant ? 'bg-[#F59E0B]' : 'bg-[#D9B166]/65'}`}
              />
            </div>
          ))}

        {/* FLOATING TOP-LEFT: WORLD IDENTITY + COLLAPSIBLE STORY THEATRE CARD */}
        {gameState === 'playing' && (
          <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-col gap-3 max-w-[360px]">
            <div>
              <div className="text-[10px] font-mono tracking-[0.22em] text-[#D9B166] cinema-text-halo uppercase">
                {splitRatio >= 0.99
                  ? '0 号现实地球 · 基准对照切片'
                  : activeLlmEnrichment
                    ? '镜像世界 · QWEN 实时演化推演'
                    : `E${selectedEpoch} · ${culture.archStyleLabel}`}
              </div>
              <h1
                data-testid="civ-title"
                className="mt-0.5 text-2xl xl:text-[26px] font-semibold tracking-[0.06em] text-[#FAF6EC] leading-tight cinema-text-halo"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {splitRatio >= 0.99
                  ? '0 号现实地球（完整史线）'
                  : treeModel.culturalEvolution.displayCivilizationName}
              </h1>

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-[#CBD5E1] cinema-text-halo">
                <span>
                  偏离{' '}
                  <strong className="text-[#FDE68A] font-semibold">
                    {Math.round(chaos.metrics.earthDivergence)}%
                  </strong>
                </span>
                <span className="opacity-40">·</span>
                <span data-testid="topology-tag" className="text-[#E2D5B8]">
                  {splitRatio >= 0.99 ? earth0World.topology.shortTag : mirrorWorld.topology.shortTag}
                </span>
                <span className="opacity-40">·</span>
                <span>{culture.socialFeatureLabel}</span>
                <span className="opacity-40">·</span>
                <span
                  className={
                    currentChaosEpoch?.regime === 'chaotic_cascade'
                      ? 'text-[#FCA5A5] font-semibold'
                      : 'text-[#7DD3FC]'
                  }
                >
                  {currentChaosEpoch?.regimeLabel ?? '层流稳态'}
                </span>
              </div>

              <div
                data-testid="audio-profile-readout"
                className="mt-0.5 text-[11px] text-[#B8C0CF] cinema-text-halo"
              >
                声景：{culture.audioProfileLabel} · {culture.audioInstrumentTag}
                {mirrorWorld.phenomena.activeLabel && splitRatio < 0.99 && (
                  <span data-testid="phenomenon-tag" className="ml-2 text-[#FCD34D]">
                    · {mirrorWorld.phenomena.activeLabel}
                  </span>
                )}
                {newlyUnlockedInEpoch.length > 0 && (
                  <span className="ml-2 text-[#5EEAD4]">
                    +{newlyUnlockedInEpoch.slice(0, 3).join('、')}
                    {newlyUnlockedInEpoch.length > 3 ? ` 等${newlyUnlockedInEpoch.length}项` : ''}
                  </span>
                )}
              </div>

              {culture.chaosHeadline && (
                <div
                  data-testid="chaos-placard-callout"
                  className="mt-1 text-[11px] text-[#FDBA74] font-medium cinema-text-halo"
                >
                  ⚡ 突变巨构：{culture.chaosHeadline}
                </div>
              )}

              {hoverInfo && !finaleTourActive && (
                <div
                  data-testid="hover-specimen-readout"
                  className="mt-2 pl-2.5 border-l-2 border-[#D9B166] text-xs cinema-text-halo"
                >
                  <div className="font-semibold text-[#FAF6EC]">
                    {hoverInfo.title}
                    <span className="ml-2 font-mono text-[10px] font-normal text-[#D9B166]">
                      {hoverInfo.worldSide === 'earth0' ? '[0号地球]' : '[镜像世界]'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#CBD5E1]">{hoverInfo.subtitle}</div>
                </div>
              )}
            </div>

            {!finaleTourActive && (
              <StoryTheatreCard
                packet={narrativePacket}
                splitRatio={splitRatio}
                collapsed={theatreCollapsed}
                onToggleCollapsed={() => setTheatreCollapsed((v) => !v)}
                onToggleSplitHalf={handleToggleSplitHalf}
                onOpenAtlas={() => handleOpenAtlas('chronicle')}
              />
            )}
          </div>
        )}

        {/* FLOATING TOP-RIGHT: WORLD-MATCHED UTILITY CLUSTER + STRATA LEDGER */}
        {gameState === 'playing' && (
          <div className="pointer-events-none absolute top-4 right-4 z-10 flex flex-col items-end gap-2.5">
            <div className="pointer-events-auto cinema-panel px-2 py-1.5 flex items-center gap-1.5 text-xs">
              <button
                type="button"
                data-testid="open-atlas-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleOpenAtlas('atlas');
                }}
                className="px-2.5 py-1 bg-[#D9B166]/18 hover:bg-[#D9B166]/30 border border-[#D9B166]/45 text-[#FDE68A] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                title="查看奇观图录与 24 种异端文明收集进度"
              >
                <BookMarked className="w-3.5 h-3.5 text-[#D9B166]" />
                <span>异端图鉴</span>
                <span className="font-mono text-[10px] text-[#FAF6EC]">
                  {discoveredCount}/{ATLAS_CATALOG_SLOTS.length}
                </span>
              </button>

              <button
                type="button"
                data-testid="random-prank-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleRandomPrank();
                }}
                className="px-2 py-1 text-[#CBD5E1] hover:text-[#FDE68A] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                title="随机敲除或注入物质基因，重塑 3D 孤岛文明"
              >
                <Dices className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">随机拨弄</span>
              </button>

              <button
                type="button"
                data-testid="open-custom-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setCustomModalOpen(true);
                }}
                className="px-2 py-1 text-[#CBD5E1] hover:text-[#FAF6EC] hidden lg:flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                title="自定义合成新的异质物质基因"
              >
                <Hammer className="w-3.5 h-3.5" />
                <span>造物工坊</span>
              </button>

              <button
                type="button"
                data-testid="open-codex-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setCodexOpen(true);
                }}
                className="px-2 py-1 text-[#CBD5E1] hover:text-[#FAF6EC] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                title="查看神经递质与熵债专业账本"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#D9B166]" />
                <span className="hidden md:inline">账本</span>
              </button>

              <button
                type="button"
                data-testid="mute-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setSoundEnabled((v) => !v);
                }}
                aria-label={soundEnabled ? '关闭文明声景' : '开启文明声景'}
                title={`文明声景：${culture.audioProfileLabel} [M]`}
                className="p-1 text-[#CBD5E1] hover:text-[#FAF6EC] transition-colors cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#D9B166]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#64748B]" />
                )}
              </button>

              <button
                type="button"
                data-testid="reset-world-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleResetWorld();
                }}
                aria-label="复原基准线"
                title="复原基准线 [R]"
                className="p-1 text-[#CBD5E1] hover:text-[#FAF6EC] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Compact Geological Strata & Fleet Readout */}
            <div className="text-right max-w-[260px] cinema-text-halo">
              <div className="flex items-center justify-end gap-2 text-[11px] font-mono">
                <span className={mirrorWorld.strata.clayActive ? 'text-[#F5B08B]' : 'text-[#64748B] line-through'}>
                  红陶
                </span>
                <span className={mirrorWorld.strata.copperActive ? 'text-[#EAB36F]' : 'text-[#64748B] line-through'}>
                  铜脉
                </span>
                <span className={mirrorWorld.strata.ironActive ? 'text-[#CBD5E1]' : 'text-[#64748B] line-through'}>
                  铁脉
                </span>
                <span className={mirrorWorld.strata.coalActive ? 'text-[#94A3B8]' : 'text-[#64748B] line-through'}>
                  煤油
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-[#CBD5E1]">
                帆船{' '}
                <span className="font-mono font-semibold text-[#FAF6EC]">
                  {mirrorWorld.summaryBadges.oceanShipsCount}
                </span>
                {mirrorWorld.summaryBadges.hasCanalNetwork && ' · 内陆运河'}
                {mirrorWorld.summaryBadges.hasOrthogonalRails && ' · 90°刚性钢轨'}
                <span className="ml-2 text-[#5EEAD4] font-mono">
                  发明 {mirrorWorld.summaryBadges.activeInventionsCount}
                </span>
              </div>
            </div>

            {newDiscoveryToast && (
              <div
                data-testid="discovery-toast"
                className="cinema-panel px-3 py-1.5 border-l-2 border-l-[#D9B166] text-xs text-[#FDE68A] flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D9B166]" />
                <span>{newDiscoveryToast}</span>
              </div>
            )}
          </div>
        )}

        {/* REAL-TIME MIRROR SPLIT CURTAIN SIDE LABELS */}
        {gameState === 'playing' && splitActive && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 px-3 py-1 bg-[#0B0F18]/85 border border-[#D9B166]/35 text-xs font-medium tracking-[0.1em]">
            <span className="text-[#5EEAD4]">◀ 0 号现实地球 ({Math.round(splitRatio * 100)}%)</span>
            <span className="text-[#D9B166]">|</span>
            <span className="text-[#FCA5A5]">
              镜像世界 ({Math.round((1 - splitRatio) * 100)}%) ▶
            </span>
          </div>
        )}

        {/* 3D CLICK-TO-INSPECT FLOATING CITIZEN VIGNETTE CARD */}
        {gameState === 'playing' && !finaleTourActive && !decisionAftermath && (
          <CitizenVignetteCard
            vignette={selectedVignette}
            onFocus={handleFocusVignettePos}
            onClose={() => setSelectedVignette(null)}
          />
        )}

        {/* CROSSROADS DECISION BEFORE -> AFTER CONSEQUENCE CARD */}
        {gameState === 'playing' && !finaleTourActive && (
          <DecisionAftermathCard
            aftermath={decisionAftermath}
            onAdvanceEpoch={handleAdvanceFromAftermath}
            onUndoChoice={handleUndoDecisionAftermath}
            onDismiss={() => setDecisionAftermath(null)}
          />
        )}

        {/* 4-STAGE CHOREOGRAPHED CINEMATIC FINALE TOUR SUBTITLE BAR */}
        {gameState === 'playing' && (
          <FinaleTourOverlay
            active={finaleTourActive}
            stage={tourStage}
            civilizationName={treeModel.culturalEvolution.displayCivilizationName}
            topologyLabel={mirrorWorld.topology.label}
            phenomenonLabel={mirrorWorld.phenomena.activeLabel}
            epoch={selectedEpoch}
            earthDivergence={chaos.metrics.earthDivergence}
            chaosHeadline={culture.chaosHeadline}
            onExit={() => setFinaleTourActive(false)}
          />
        )}

        {/* SLEEK BOTTOM CINEMA BAR + ON-DEMAND 34-GENE DRAWER */}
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

      {/* IMMERSIVE LIVE-CAMERA TITLE OVERLAY WITH 3 MYSTERY HOOKS */}
      {gameState === 'title' && (
        <TitleHookOverlay
          discoveredCount={discoveredCount}
          totalCatalogCount={ATLAS_CATALOG_SLOTS.length}
          onStartBaseline={handleStartBaseline}
          onLaunchMystery={handleLaunchMystery}
        />
      )}

      {/* INTERACTIVE E3/E4 CROSSROADS CRISIS MODAL */}
      <CrossroadsModal
        dilemma={activeDilemma}
        onChooseOption={handleChooseCrossroads}
        onDismissObserve={handleDismissCrossroads}
      />

      {/* CIVILIZATION CHRONICLE & 24-SLOT HERETIC ATLAS MODAL */}
      <CivilizationAtlasModal
        open={atlasOpen}
        initialTab={atlasInitialTab}
        packet={narrativePacket}
        archStyleLabel={culture.archStyleLabel}
        socialFeatureLabel={culture.socialFeatureLabel}
        audioProfileLabel={culture.audioProfileLabel}
        earthDivergence={chaos.metrics.earthDivergence}
        discoveredMap={discoveredAtlas}
        onClose={() => setAtlasOpen(false)}
      />

      {/* 神明观察账本 */}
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

      {/* 自定义基因工坊 */}
      <CustomGeneModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onCreateGene={handleCreateCustomGene}
      />
    </div>
  );
}
