import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Dices, Hammer, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CustomGeneModal } from './components/CustomGeneModal';
import { DivineCodexDrawer } from './components/DivineCodexDrawer';
import { GodControlDock, type EvolutionSpeed } from './components/GodControlDock';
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
import { buildMorphogenesisTree } from './scene/morphogenesisTreeModel';
import {
  VoxelDioramaCanvas,
  type CameraPresetId,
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
const BASE_MS_PER_EPOCH = 6500; // 1x = 6.5s per epoch (0.5x = 13s, 2x = 3.25s) — unhurried & clearly readable!

const PRANK_ENZYMES: EnzymeId[] = [
  'iron_unifier',
  'predator_usurper',
  'purification_purge',
  'enlightenment_breaker',
];

const SHORT_PRESET_LABELS: Record<string, string> = {
  baseline: '基准线',
  'no-glass': '缺玻璃',
  'no-rubber': '缺橡胶',
  'dual-knockout': '双敲除',
  'no-medicine': '无医苦修',
  'no-compass': '无罗盘',
  'no-gunpowder': '无火药',
  'low-consumption': '低耗蛰伏',
  'supercond-e2': '超导 E2',
  'weapon-e1': '武力 E1',
  'god-material': '上帝材料',
};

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
  const [selectedEpoch, setSelectedEpoch] = useState<EpochNumber>(5);
  const [isPlayingTimeline, setIsPlayingTimeline] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<EvolutionSpeed>(1);
  const [epochProgress, setEpochProgress] = useState<number>(0);
  const [stochasticEnabled, setStochasticEnabled] = useState<boolean>(false);
  const [worldlineSeed, setWorldlineSeed] = useState<number>(4821);
  const [interventions, setInterventions] = useState<GodIntervention[]>([]);
  const [showBaseline, setShowBaseline] = useState<boolean>(true);
  const [splitRatio, setSplitRatio] = useState<number>(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('isometric');
  const [cameraPresetTrigger, setCameraPresetTrigger] = useState<number>(0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [hoverInfo, setHoverInfo] = useState<VoxelHoverInfo | null>(null);
  const [projectedPins, setProjectedPins] = useState<ProjectedLandmarkPin[]>([]);
  const [llmConfigured, setLlmConfigured] = useState<boolean>(false);
  const [llmEnrichmentMap, setLlmEnrichmentMap] = useState<Record<string, QwenMirrorEnrichment>>({});
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [codexOpen, setCodexOpen] = useState<boolean>(false);
  const [customModalOpen, setCustomModalOpen] = useState<boolean>(false);
  const [pulseKey, setPulseKey] = useState<number>(0);

  const pulseSeqRef = useRef<number>(0);
  const prevArchStyleRef = useRef<string | null>(null);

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

  // Sync procedural civilization soundscape profile & play bespoke signature phrase on architecture change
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

  // Compute newly unlocked discoveries specifically in the current epoch so evolution changes are unmistakable!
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

  // Deliberate, unhurried era-by-era playback with smooth progress bar (13s @ 0.5x, 6.5s @ 1x, 3.25s @ 2x)
  useEffect(() => {
    if (gameState !== 'playing' || !isPlayingTimeline) {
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
  }, [gameState, isPlayingTimeline, selectedEpoch, playbackSpeed, bumpPulse]);

  const currentSnapshot =
    simulationRun.epochs.find((e) => e.epoch === selectedEpoch) ?? simulationRun.finalEpoch;
  const baselineSnapshot =
    baselineRun.epochs.find((e) => e.epoch === selectedEpoch) ?? baselineRun.finalEpoch;

  const activePresetName =
    PRESET_EXPERIMENTS.find((p) => p.id === activePresetId)?.name ?? '造物主自由实验';

  const handleStartGame = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGameState('playing');
    soundFx.setAmbientActive(soundEnabled);
    soundFx.playCivSignature(mirrorWorld.audioProfile);
    bumpPulse();
  }, [bumpPulse, soundEnabled, mirrorWorld.audioProfile]);

  const handleResetWorld = useCallback(() => {
    setActivePresetId('baseline');
    setPresetExtraGenes([]);
    setOverrides({ ...PRESET_EXPERIMENTS[0].overrides });
    setInterventions([]);
    setIsPlayingTimeline(false);
    setSelectedEpoch(5);
    setSplitRatio(0);
    soundFx.playReset();
    bumpPulse();
  }, [bumpPulse]);

  const handlePluckOrDropGene = useCallback(
    (gene: GeneNode) => {
      setActivePresetId('custom');
      setIsPlayingTimeline(false);
      const curr = overrides[gene.id] ?? { mode: 'default' };
      const nextOverrides = { ...overrides };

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
          const dropEpoch: EpochNumber = selectedEpoch <= 2 ? selectedEpoch : 2;
          nextOverrides[gene.id] = { mode: 'injected', epoch: dropEpoch };
          soundFx.playMutation();
        }
      }

      if (gene.origin_epoch > selectedEpoch && gene.category === 'base') {
        setSelectedEpoch(gene.origin_epoch);
      }

      setOverrides(nextOverrides);
      bumpPulse();
    },
    [overrides, selectedEpoch, bumpPulse],
  );

  const handleLoadPreset = useCallback(
    (presetId: string) => {
      const preset = PRESET_EXPERIMENTS.find((p) => p.id === presetId);
      if (!preset) return;
      setActivePresetId(preset.id);
      setPresetExtraGenes(preset.extraGenes ? [...preset.extraGenes] : []);
      setOverrides({ ...preset.overrides });
      setInterventions([]);
      setIsPlayingTimeline(false);
      setSelectedEpoch(5);
      bumpPulse();
    },
    [bumpPulse],
  );

  const handleRandomPrank = useCallback(() => {
    setActivePresetId('custom');
    setPresetExtraGenes([]);
    setIsPlayingTimeline(false);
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
    bumpPulse();
  }, [selectedEpoch, bumpPulse]);

  const handleTogglePlayTimeline = useCallback(() => {
    if (isPlayingTimeline) {
      setIsPlayingTimeline(false);
    } else {
      if (selectedEpoch >= 5) {
        setSelectedEpoch(1);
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
      setSelectedEpoch(5);
      soundFx.playMutation();
      bumpPulse();
    },
    [bumpPulse],
  );

  const handleSelectCameraPreset = useCallback((preset: CameraPresetId) => {
    setCameraPreset(preset);
    setCameraPresetTrigger((n) => n + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (e.key === 'Escape') {
        if (customModalOpen) setCustomModalOpen(false);
        else if (codexOpen) setCodexOpen(false);
        return;
      }

      if (gameState === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartGame();
        }
        return;
      }

      if (isTyping || codexOpen || customModalOpen) return;

      if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlayTimeline();
      } else if (e.key === 'ArrowRight') {
        handleStepEpoch(1);
      } else if (e.key === 'ArrowLeft') {
        handleStepEpoch(-1);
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
    handleStartGame,
    handleResetWorld,
    handleTogglePlayTimeline,
    handleSelectEpoch,
    handleStepEpoch,
  ]);

  const chaos = treeModel.chaosMirror;
  const currentChaosEpoch = chaos.epochs[selectedEpoch - 1] ?? chaos.epochs[chaos.epochs.length - 1];
  const splitActive = splitRatio > 0.01 && splitRatio < 0.99;
  const culture = mirrorWorld.cultureSummary;

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none bg-[#EAE6DC] text-[#1C1B18] flex flex-col">
      {/* TOP MUSEUM GALLERY HEADER */}
      <header className="shrink-0 h-11 px-4 xl:px-5 bg-[#F4F1E8] border-b border-[#1C1B18]/14 flex items-center justify-between gap-4 z-30">
        <span
          className="text-base font-semibold tracking-[0.2em] text-[#1C1B18] whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          造物图谱
        </span>

        <nav
          aria-label="文明实验推演预设"
          className="flex items-center gap-3 xl:gap-4 overflow-x-auto h-full"
        >
          {PRESET_EXPERIMENTS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-testid={`preset-btn-${preset.id}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleLoadPreset(preset.id);
                }}
                className={`relative h-full flex items-center text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#1C1B18] font-semibold'
                    : 'text-[#6A655B] hover:text-[#1C1B18]'
                }`}
              >
                <span>{SHORT_PRESET_LABELS[preset.id] ?? preset.name}</span>
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#A87228]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 text-xs text-[#4C483F] shrink-0">
          <button
            type="button"
            data-testid="random-prank-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              handleRandomPrank();
            }}
            className="hover:text-[#A87228] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            title="随机敲除或注入物质基因，重塑 3D 孤岛文明"
          >
            <Dices className="w-3.5 h-3.5" />
            <span>随机拨弄</span>
          </button>

          <button
            type="button"
            data-testid="open-custom-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              setCustomModalOpen(true);
            }}
            className="hover:text-[#1C1B18] hidden lg:flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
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
            className="px-2.5 py-1 bg-[#1C1B18] hover:bg-[#312E28] text-[#FAF8F2] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#E3B256]" />
            <span>神明账本</span>
          </button>

          <button
            type="button"
            data-testid="mute-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              setSoundEnabled((v) => !v);
            }}
            aria-label={soundEnabled ? '关闭文明声景' : '开启文明声景'}
            title={`文明声景：${culture.audioProfileLabel}（${culture.audioInstrumentTag}） [M]`}
            className="hover:text-[#1C1B18] p-1 transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#9C9689]" />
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
            className="hover:text-[#1C1B18] p-1 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* FULL-VIEWPORT PURE THREE.JS 3D GOD-VIEW VOXEL DIORAMA STAGE */}
      <main className="relative flex-1 min-h-0 w-full overflow-hidden">
        <VoxelDioramaCanvas
          earth0World={earth0World}
          mirrorWorld={mirrorWorld}
          splitRatio={splitRatio}
          cameraPreset={cameraPreset}
          cameraPresetTrigger={cameraPresetTrigger}
          pulseKey={pulseKey}
          onHoverInfo={setHoverInfo}
          onProjectedPins={setProjectedPins}
        />

        {/* 3D-PROJECTED MUSEUM SPECIMEN CALLOUT PINS FOR CAPITAL & CHAOS MUTANT MEGA-STRUCTURE */}
        {gameState === 'playing' &&
          projectedPins.map((pin) => (
            <div
              key={pin.id}
              data-testid={pin.isChaosMutant ? 'chaos-mutant-pin' : 'capital-monument-pin'}
              style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full flex flex-col items-center"
            >
              <div
                className={`px-2 py-0.5 border text-[10px] leading-tight whitespace-nowrap shadow-sm ${
                  pin.isChaosMutant
                    ? 'bg-[#211C17]/92 border-[#E3B256] text-[#FAF8F2]'
                    : 'bg-[#FAF8F2]/92 border-[#1C1B18]/25 text-[#1C1B18]'
                }`}
              >
                <span className="font-semibold flex items-center gap-1">
                  {pin.isChaosMutant && <Sparkles className="w-2.5 h-2.5 text-[#F4C452]" />}
                  {pin.label}
                </span>
              </div>
              <div
                className={`w-[1px] h-4 ${pin.isChaosMutant ? 'bg-[#E3B256]' : 'bg-[#1C1B18]/40'}`}
              />
            </div>
          ))}

        {/* FLOATING TOP-LEFT MUSEUM SPECIMEN PLACARD — Architecture, Society, Era Diff & Chaos Mutant */}
        {gameState === 'playing' && (
          <div className="pointer-events-none absolute top-4 left-5 z-10 max-w-[400px]">
            <div className="text-[10px] font-mono tracking-[0.22em] text-[#7D6C52] museum-text-halo uppercase">
              {splitRatio >= 0.99
                ? '0 号现实地球 · 基准对照切片'
                : activeLlmEnrichment
                  ? '镜像世界 · QWEN 实时演化推演'
                  : `E${selectedEpoch} · 镜像文明 3D 沙盘`}
            </div>
            <h1
              data-testid="civ-title"
              className="mt-0.5 text-2xl xl:text-[26px] font-semibold tracking-[0.06em] text-[#1C1B18] leading-tight museum-text-halo"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {splitRatio >= 0.99
                ? '0 号现实地球（完整史线）'
                : treeModel.culturalEvolution.displayCivilizationName}
            </h1>

            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-mono text-[#4C483F] museum-text-halo">
              <span>
                偏离地球{' '}
                <strong className="text-[#A87228] font-semibold">
                  {Math.round(chaos.metrics.earthDivergence)}%
                </strong>
              </span>
              <span className="opacity-35">·</span>
              <span>{chaos.antiEntropyTrack.name}</span>
              <span className="opacity-35">·</span>
              <span
                className={
                  currentChaosEpoch?.regime === 'chaotic_cascade'
                    ? 'text-[#9E3426] font-semibold'
                    : ''
                }
              >
                {currentChaosEpoch?.regimeLabel ?? '层流稳态'}
              </span>
            </div>

            {/* Cultural & Social Visual Key */}
            <div className="mt-2 space-y-0.5 text-[11px] text-[#35322C] museum-text-halo">
              <div>
                <span className="text-[#7D6C52]">建筑风格：</span>
                <strong className="font-medium text-[#1C1B18]">{culture.archStyleLabel}</strong>
              </div>
              <div>
                <span className="text-[#7D6C52]">社会形态：</span>
                <strong className="font-medium text-[#1C1B18]">{culture.socialFeatureLabel}</strong>
              </div>
              <div data-testid="audio-profile-readout">
                <span className="text-[#7D6C52]">文明声景：</span>
                <span className="text-[#4C483F]">
                  {culture.audioProfileLabel} · {culture.audioInstrumentTag}
                </span>
              </div>
              {newlyUnlockedInEpoch.length > 0 && (
                <div className="text-[#1F6B5F]">
                  <span className="text-[#7D6C52]">本纪元新增：</span>
                  <span className="font-medium">
                    {newlyUnlockedInEpoch.slice(0, 6).join('、')}
                    {newlyUnlockedInEpoch.length > 6 ? ` 等 ${newlyUnlockedInEpoch.length} 项` : ''}
                  </span>
                </div>
              )}
              {culture.chaosHeadline && (
                <div
                  data-testid="chaos-placard-callout"
                  className="pt-1 text-[#9E3426] font-medium"
                >
                  ⚡ 突变体：{culture.chaosHeadline}
                </div>
              )}
            </div>

            {hoverInfo && (
              <div
                data-testid="hover-specimen-readout"
                className="mt-2 pl-2.5 border-l-2 border-[#A87228] text-xs museum-text-halo"
              >
                <div className="font-semibold text-[#1C1B18]">
                  {hoverInfo.title}
                  <span className="ml-2 font-mono text-[10px] font-normal text-[#7D6C52]">
                    {hoverInfo.worldSide === 'earth0' ? '[0号地球]' : '[镜像世界]'}
                  </span>
                </div>
                <div className="text-[11px] text-[#4C483F]">{hoverInfo.subtitle}</div>
              </div>
            )}
          </div>
        )}

        {/* FLOATING TOP-RIGHT GEOLOGICAL STRATA & MARITIME LEDGER */}
        {gameState === 'playing' && (
          <div className="pointer-events-none absolute top-4 right-5 z-10 text-right max-w-[270px] museum-text-halo">
            <div className="text-[10px] font-mono tracking-[0.2em] text-[#7D6C52]">
              剖面矿层与世界状态
            </div>
            <div className="mt-1 flex items-center justify-end gap-2.5 text-[11px] font-mono">
              <span
                className={
                  mirrorWorld.strata.clayActive
                    ? 'text-[#9C5236] font-medium'
                    : 'text-[#8E897E] line-through'
                }
              >
                红陶层
              </span>
              <span
                className={
                  mirrorWorld.strata.copperActive
                    ? 'text-[#A66838] font-medium'
                    : 'text-[#8E897E] line-through'
                }
              >
                铜脉
              </span>
              <span
                className={
                  mirrorWorld.strata.ironActive
                    ? 'text-[#4B5560] font-medium'
                    : 'text-[#8E897E] line-through'
                }
              >
                铁脉
              </span>
              <span
                className={
                  mirrorWorld.strata.coalActive
                    ? 'text-[#2D2C2A] font-medium'
                    : 'text-[#8E897E] line-through'
                }
              >
                煤油层
              </span>
            </div>

            <div className="mt-1 text-[11px] text-[#4C483F] space-y-0.5">
              <div>
                远洋帆船{' '}
                <span className="font-mono font-semibold text-[#1C1B18]">
                  {mirrorWorld.summaryBadges.oceanShipsCount}
                </span>
                {mirrorWorld.summaryBadges.hasCanalNetwork && ' · 内陆大运河'}
                {mirrorWorld.summaryBadges.hasOrthogonalRails && ' · 90°刚性钢轨'}
              </div>
              <div>
                已激活发明{' '}
                <span className="font-mono font-semibold text-[#1F6B5F]">
                  {mirrorWorld.summaryBadges.activeInventionsCount}
                </span>
                {mirrorWorld.summaryBadges.knockedOutCount > 0 && (
                  <span className="ml-2 text-[#9E3426] font-mono">
                    敲除 {mirrorWorld.summaryBadges.knockedOutCount}
                  </span>
                )}
              </div>
              <div className="text-[10px] text-[#6A655B]">{chaos.mirrorEpitaph.shortComparison}</div>
            </div>
          </div>
        )}

        {/* REAL-TIME MIRROR SPLIT CURTAIN SIDE LABELS */}
        {gameState === 'playing' && splitActive && (
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4 text-xs font-medium tracking-[0.12em] museum-text-halo">
            <span className="text-[#1F6B5F]">◀ 0 号现实地球 ({Math.round(splitRatio * 100)}%)</span>
            <span className="text-[#A87228]">|</span>
            <span className="text-[#9E3426]">
              镜像世界 ({Math.round((1 - splitRatio) * 100)}%) ▶
            </span>
          </div>
        )}

        {/* UNIFIED COLLAPSIBLE BOTTOM MUSEUM GOD DOCK */}
        {gameState === 'playing' && (
          <GodControlDock
            allGenes={allGenes}
            overrides={overrides}
            simulationRun={simulationRun}
            selectedEpoch={selectedEpoch}
            isPlayingTimeline={isPlayingTimeline}
            playbackSpeed={playbackSpeed}
            epochProgress={epochProgress}
            stochasticEnabled={stochasticEnabled}
            worldlineSeed={worldlineSeed}
            splitRatio={splitRatio}
            cameraPreset={cameraPreset}
            collapsed={dockCollapsed}
            onToggleCollapsed={() => setDockCollapsed((v) => !v)}
            onSelectEpoch={handleSelectEpoch}
            onStepEpoch={handleStepEpoch}
            onTogglePlayTimeline={handleTogglePlayTimeline}
            onChangePlaybackSpeed={setPlaybackSpeed}
            onChangeSplitRatio={setSplitRatio}
            onPluckOrDropGene={handlePluckOrDropGene}
            onToggleStochastic={handleToggleStochastic}
            onRerollWorldline={handleRerollWorldline}
            onSelectCameraPreset={handleSelectCameraPreset}
          />
        )}
      </main>

      {/* TITLE OVERLAY */}
      {gameState === 'title' && (
        <div
          data-testid="title-screen"
          className="fixed inset-0 z-30 bg-[#EAE6DC]/62 flex flex-col items-center justify-center px-6 text-center"
        >
          <div className="max-w-lg border border-[#1C1B18]/22 bg-[#FAF8F2]/96 px-10 py-9 shadow-[0_24px_64px_rgba(28,27,24,0.16)]">
            <div className="text-[11px] font-mono tracking-[0.26em] text-[#A87228] mb-3">
              CIV-BIO 3D 镜像文明微缩沙盘
            </div>
            <h1
              className="text-3xl sm:text-4xl font-semibold tracking-[0.18em] text-[#1C1B18]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              造物图谱
            </h1>
            <p className="mt-4 text-sm text-[#4C483F] leading-relaxed">
              俯瞰一座浮空地质切片孤岛，从一万年前的陶器、农耕与青铜，一路跨越至量子计算与核聚变。拔断任意一项人类发现，直击矿脉剖面被掏空、社会城墙与建筑风格重构、混沌突变巨构降临，并拖动黄铜镜像光幕与 0 号现实地球实时对照。
            </p>
            <button
              type="button"
              data-start="true"
              onClick={handleStartGame}
              className="mt-7 px-8 py-2.5 bg-[#1C1B18] hover:bg-[#312E28] text-[#FAF8F2] font-medium text-xs sm:text-sm tracking-[0.2em] transition-colors cursor-pointer"
            >
              进入上帝视角沙盘
            </button>
          </div>
        </div>
      )}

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
