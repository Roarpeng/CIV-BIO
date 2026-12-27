import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {
  buildHeroLandmarkMesh,
  type BuiltLandmark,
} from './voxelLandmarks';
import {
  createArchitecturalGeometryKit,
  createDioramaMaterialSet,
  createProceduralTextureSuite,
  resolveMaterialBucket,
  type DioramaMaterialSet,
  type MaterialBucketKey,
  type ProceduralTextureSuite,
  type VoxelShapeKind,
} from './voxelMaterials';
import type { ClickedSceneTarget } from './citizenVignetteModel';
import type { GodHandToolId, TimeOfDayMode } from './livingWorldLoop';
import type { KindnessRegime, WorldSurfaceMemory } from '../engine/mirrorWebEngine';
import type { PhenomenonProfile } from './terrainTopology';
import {
  HALF_GRID,
  splitRatioToWorldX,
  type LightingMoodId,
  type VoxelAgentTrack,
  type VoxelBlock,
  type VoxelWorldModel,
} from './voxelWorldBuilder';

export type CameraPresetId = 'isometric' | 'detail' | 'topdown' | 'strata';

export interface MiracleCue {
  seq: number;
  kind: 'knockout_fracture' | 'singularity_beam' | 'epoch_bloom';
  accentHex: number;
}

export interface FocusPointCue {
  x: number;
  y: number;
  z: number;
  seq: number;
}

export interface VoxelHoverInfo {
  title: string;
  subtitle: string;
  worldSide: 'earth0' | 'mirror';
  isLandmark: boolean;
}

export interface ProjectedLandmarkPin {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  isChaosMutant: boolean;
  accentHex: string;
}

export interface WorldAnchorSpec {
  id: string;
  x: number;
  y: number;
  z: number;
}

export interface ProjectedAnchorPos {
  x: number;
  y: number;
  visible: boolean;
}

export interface GodHandTriggerCue {
  seq: number;
  tool: Exclude<GodHandToolId, 'observe'>;
  worldPos: { x: number; y: number; z: number };
}

interface VoxelDioramaCanvasProps {
  earth0World: VoxelWorldModel;
  mirrorWorld: VoxelWorldModel;
  splitRatio: number; // 0 = 100% Mirror World, 0.5 = 50/50 split, 1 = 100% Earth 0
  cameraPreset: CameraPresetId;
  cameraPresetTrigger: number;
  pulseKey: number;
  isTitleTour?: boolean;
  crisisShakeKey?: number;
  miracleCue?: MiracleCue | null;
  focusPoint?: FocusPointCue | null;
  hasSelection?: boolean;
  finaleTourActive?: boolean;
  godHandTool?: GodHandToolId;
  timeOfDayMode?: TimeOfDayMode;
  godHandCue?: GodHandTriggerCue | null;
  worldAnchors?: WorldAnchorSpec[];
  surfaceMemories?: WorldSurfaceMemory[];
  kindnessRegime?: KindnessRegime;
  onHoverInfo?: (info: VoxelHoverInfo | null) => void;
  onSelectTarget?: (target: ClickedSceneTarget | null) => void;
  onGodHandAction?: (action: {
    tool: Exclude<GodHandToolId, 'observe'>;
    worldPos: { x: number; y: number; z: number };
  }) => void;
  onHoverMusicalHint?: (normalizedPitch: number) => void;
  onProjectedPins?: (pins: ProjectedLandmarkPin[]) => void;
  onProjectedAnchors?: (anchors: Record<string, ProjectedAnchorPos>) => void;
  onTourStageChange?: (stage: number) => void;
  onTourSplitUpdate?: (ratio: number) => void;
  onTourEnd?: () => void;
}

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number]; zoom: number }
> = {
  isometric: { pos: [28, 23.5, 28], target: [0, -1.5, 0], zoom: 1.02 },
  detail: { pos: [17, 14.5, 17], target: [0.5, 1.0, 0], zoom: 1.68 },
  topdown: { pos: [0.05, 42, 1.8], target: [0, -0.8, 0], zoom: 1.02 },
  strata: { pos: [26, 6.2, 26], target: [0, -1.8, 0], zoom: 1.2 },
};

const FRUSTUM_SIZE = 34.0;
const BUCKET_ORDER: MaterialBucketKey[] = [
  'matte',
  'facade',
  'glazed',
  'metal',
  'gold',
  'steel',
  'glass',
  'water',
  'emissive_warm',
  'emissive_anomaly',
];

interface LightingMoodSpec {
  bgHex: number;
  skyTop: number;
  skyHorizon: number;
  starOpacity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  exposure: number;
}

// High-Contrast Twilight / Golden-Hour Lighting Palette (crisp raking shadows + miniature glowing windows)
const LIGHTING_MOODS: Record<LightingMoodId, LightingMoodSpec> = {
  dawn_kiln: {
    bgHex: 0x0e121c,
    skyTop: 0x060914,
    skyHorizon: 0x4b2a22,
    starOpacity: 0.65,
    sunColor: 0xffb86c,
    sunIntensity: 1.85,
    sunPos: [34, 14.5, 16],
    hemiSky: 0x3b4f73,
    hemiGround: 0x1a1310,
    hemiIntensity: 0.28,
    rimColor: 0x6c96cc,
    rimIntensity: 0.62,
    exposure: 0.85,
  },
  bright_maritime: {
    bgHex: 0x0c1724,
    skyTop: 0x050d1a,
    skyHorizon: 0x264b64,
    starOpacity: 0.52,
    sunColor: 0xffcf8b,
    sunIntensity: 1.9,
    sunPos: [32, 16.5, 18],
    hemiSky: 0x3c5d7e,
    hemiGround: 0x191714,
    hemiIntensity: 0.3,
    rimColor: 0x62a8d8,
    rimIntensity: 0.66,
    exposure: 0.86,
  },
  amber_foundry: {
    bgHex: 0x130d0d,
    skyTop: 0x08060a,
    skyHorizon: 0x572616,
    starOpacity: 0.58,
    sunColor: 0xff9f52,
    sunIntensity: 1.95,
    sunPos: [36, 12.5, 12],
    hemiSky: 0x3a3b52,
    hemiGround: 0x1b0f0a,
    hemiIntensity: 0.24,
    rimColor: 0x6e8cb8,
    rimIntensity: 0.65,
    exposure: 0.84,
  },
  twilight_cyber: {
    bgHex: 0x090e1a,
    skyTop: 0x040712,
    skyHorizon: 0x192d4f,
    starOpacity: 0.88,
    sunColor: 0xffbd82,
    sunIntensity: 1.7,
    sunPos: [33, 13.5, 17],
    hemiSky: 0x2f4874,
    hemiGround: 0x141622,
    hemiIntensity: 0.25,
    rimColor: 0x56a4f0,
    rimIntensity: 0.78,
    exposure: 0.84,
  },
  gallery_quantum: {
    bgHex: 0x08101c,
    skyTop: 0x030812,
    skyHorizon: 0x16344a,
    starOpacity: 0.84,
    sunColor: 0xffd29e,
    sunIntensity: 1.82,
    sunPos: [31, 15.5, 17],
    hemiSky: 0x345978,
    hemiGround: 0x151822,
    hemiIntensity: 0.28,
    rimColor: 0x54bce8,
    rimIntensity: 0.74,
    exposure: 0.86,
  },
  chiaroscuro_bronze: {
    bgHex: 0x110e0e,
    skyTop: 0x060609,
    skyHorizon: 0x3d2a1b,
    starOpacity: 0.72,
    sunColor: 0xffb670,
    sunIntensity: 2.02,
    sunPos: [36, 12.0, 13],
    hemiSky: 0x38445c,
    hemiGround: 0x17110c,
    hemiIntensity: 0.22,
    rimColor: 0x6d92ba,
    rimIntensity: 0.7,
    exposure: 0.83,
  },
  obsidian_crimson: {
    bgHex: 0x130a0d,
    skyTop: 0x070408,
    skyHorizon: 0x4c1717,
    starOpacity: 0.74,
    sunColor: 0xff9466,
    sunIntensity: 1.98,
    sunPos: [36, 12.0, 11],
    hemiSky: 0x3e3242,
    hemiGround: 0x1a0b0b,
    hemiIntensity: 0.22,
    rimColor: 0xd9664d,
    rimIntensity: 0.76,
    exposure: 0.82,
  },
  celestial_azure: {
    bgHex: 0x0a1626,
    skyTop: 0x040b18,
    skyHorizon: 0x1d4d6e,
    starOpacity: 0.78,
    sunColor: 0xffdca8,
    sunIntensity: 1.85,
    sunPos: [29, 16.0, 20],
    hemiSky: 0x366086,
    hemiGround: 0x142029,
    hemiIntensity: 0.3,
    rimColor: 0x52c2f5,
    rimIntensity: 0.78,
    exposure: 0.86,
  },
  sacred_ivory: {
    bgHex: 0x14110f,
    skyTop: 0x08070d,
    skyHorizon: 0x4f3b22,
    starOpacity: 0.62,
    sunColor: 0xffd088,
    sunIntensity: 1.92,
    sunPos: [31, 15.0, 16],
    hemiSky: 0x484b66,
    hemiGround: 0x1e160d,
    hemiIntensity: 0.27,
    rimColor: 0xdcb464,
    rimIntensity: 0.68,
    exposure: 0.85,
  },
  jade_astral: {
    bgHex: 0x0a1518,
    skyTop: 0x040b0f,
    skyHorizon: 0x1a3e3c,
    starOpacity: 0.76,
    sunColor: 0xffd6a0,
    sunIntensity: 1.8,
    sunPos: [32, 15.0, 18],
    hemiSky: 0x32585c,
    hemiGround: 0x131d19,
    hemiIntensity: 0.28,
    rimColor: 0x52bda8,
    rimIntensity: 0.7,
    exposure: 0.85,
  },
};

// Reusable math scratch objects (zero per-frame heap allocation)
const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _color = new THREE.Color();
const _bgTarget = new THREE.Color();
const _skyTopTarget = new THREE.Color();
const _skyHorizonTarget = new THREE.Color();
const _sunColorTarget = new THREE.Color();
const _sunPosTarget = new THREE.Vector3();
const _hemiSkyTarget = new THREE.Color();
const _hemiGroundTarget = new THREE.Color();
const _rimColorTarget = new THREE.Color();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _projVec = new THREE.Vector3();

interface WorldHalfRuntime {
  root: THREE.Group;
  blockMeshes: THREE.InstancedMesh[];
  blockBaseData: Array<{
    mesh: THREE.InstancedMesh;
    blocks: VoxelBlock[];
    radii: Float32Array;
  }>;
  landmarks: BuiltLandmark[];
  agentMesh: THREE.InstancedMesh | null;
  agents: VoxelAgentTrack[];
  agentMaterial: THREE.MeshStandardMaterial;
  seaFogMesh: THREE.Mesh;
  world: VoxelWorldModel | null;
}

function detectSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      debugExt
        ? gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER),
    );
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function easeOutBack(t: number): number {
  const c1 = 1.35;
  const c3 = c1 + 1;
  const x = Math.max(0, Math.min(1, t));
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function sampleTrackPoint(
  track: VoxelAgentTrack,
  tNormalized: number,
  outPos: THREE.Vector3,
  outDir: THREE.Vector3,
): void {
  const pts = track.waypoints;
  if (pts.length === 0) {
    outPos.set(0, 0, 0);
    outDir.set(1, 0, 0);
    return;
  }
  if (pts.length === 1) {
    outPos.set(pts[0].x, pts[0].y, pts[0].z);
    outDir.set(1, 0, 0);
    return;
  }
  const n = pts.length;
  const scaled = (((tNormalized % 1) + 1) % 1) * n;
  const i0 = Math.floor(scaled) % n;
  const i1 = (i0 + 1) % n;
  const frac = scaled - Math.floor(scaled);
  const p0 = pts[i0];
  const p1 = pts[i1];

  outPos.set(
    p0.x + (p1.x - p0.x) * frac,
    p0.y + (p1.y - p0.y) * frac,
    p0.z + (p1.z - p0.z) * frac,
  );
  outDir.set(p1.x - p0.x, 0, p1.z - p0.z);
  if (outDir.lengthSq() < 1e-5) {
    outDir.set(1, 0, 0);
  } else {
    outDir.normalize();
  }
}

function createMirrorCurtainGroup(textures: ProceduralTextureSuite): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xc29347,
    roughness: 0.24,
    metalness: 0.9,
    clearcoat: 0.45,
    bumpMap: textures.metalBump,
    bumpScale: 0.014,
  });
  mats.push(brassMat);

  const glassPaneMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7e7c0,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.13,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  mats.push(glassPaneMat);

  const glowSeamMat = new THREE.MeshBasicMaterial({
    color: 0xe3b256,
    transparent: true,
    opacity: 0.85,
  });
  mats.push(glowSeamMat);

  const spanZ = 29.2;
  const minY = -4.2;
  const maxY = 9.0;
  const height = maxY - minY;
  const centerY = (minY + maxY) * 0.5;
  const railThick = 0.12;

  const paneGeo = new THREE.PlaneGeometry(spanZ, height);
  paneGeo.rotateY(Math.PI / 2);
  geos.push(paneGeo);
  const pane = new THREE.Mesh(paneGeo, glassPaneMat);
  pane.position.set(0, centerY, 0);
  pane.renderOrder = 3;
  group.add(pane);

  const horizGeo = new THREE.BoxGeometry(railThick, railThick, spanZ + railThick * 2);
  geos.push(horizGeo);
  const topRail = new THREE.Mesh(horizGeo, brassMat);
  topRail.position.set(0, maxY, 0);
  group.add(topRail);

  const botRail = new THREE.Mesh(horizGeo, brassMat);
  botRail.position.set(0, minY, 0);
  group.add(botRail);

  const vertGeo = new THREE.BoxGeometry(railThick, height, railThick);
  geos.push(vertGeo);
  const frontPost = new THREE.Mesh(vertGeo, brassMat);
  frontPost.position.set(0, centerY, spanZ * 0.5);
  group.add(frontPost);

  const backPost = new THREE.Mesh(vertGeo, brassMat);
  backPost.position.set(0, centerY, -spanZ * 0.5);
  group.add(backPost);

  const finialGeo = new THREE.OctahedronGeometry(0.24, 0);
  geos.push(finialGeo);
  for (const sz of [-spanZ * 0.5, 0, spanZ * 0.5]) {
    const fin = new THREE.Mesh(finialGeo, brassMat);
    fin.position.set(0, maxY + 0.24, sz);
    group.add(fin);
  }

  const seamGeo = new THREE.BoxGeometry(0.08, 0.08, spanZ - 0.6);
  geos.push(seamGeo);
  const seam = new THREE.Mesh(seamGeo, glowSeamMat);
  seam.position.set(0, 0.45, 0);
  group.add(seam);

  return {
    group,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

function createSoftMistTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(218, 226, 236, 0.72)');
  grad.addColorStop(0.5, 'rgba(186, 202, 218, 0.36)');
  grad.addColorStop(1, 'rgba(148, 168, 190, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAuroraTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const vGrad = ctx.createLinearGradient(0, 256, 0, 0);
  vGrad.addColorStop(0.0, 'rgba(56, 189, 248, 0.0)');
  vGrad.addColorStop(0.22, 'rgba(56, 232, 218, 0.68)');
  vGrad.addColorStop(0.58, 'rgba(129, 140, 248, 0.42)');
  vGrad.addColorStop(0.86, 'rgba(232, 180, 96, 0.16)');
  vGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 256);

  // Vertical luminous curtain streaks
  for (let x = 0; x < 128; x += 4) {
    const wave = 0.5 + 0.5 * Math.sin(x * 0.24) * Math.cos(x * 0.09);
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.06 + wave * 0.14).toFixed(3)})`;
    ctx.fillRect(x, 24, 2, 200);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function VoxelDioramaCanvas({
  earth0World,
  mirrorWorld,
  splitRatio,
  cameraPreset,
  cameraPresetTrigger,
  pulseKey,
  isTitleTour = false,
  crisisShakeKey = 0,
  miracleCue = null,
  focusPoint = null,
  hasSelection = false,
  finaleTourActive = false,
  godHandTool = 'observe',
  timeOfDayMode = 'dusk',
  godHandCue = null,
  worldAnchors = [],
  surfaceMemories = [],
  kindnessRegime = 'neutral',
  onHoverInfo,
  onSelectTarget,
  onGodHandAction,
  onHoverMusicalHint,
  onProjectedPins,
  onProjectedAnchors,
  onTourStageChange,
  onTourSplitUpdate,
  onTourEnd,
}: VoxelDioramaCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onHoverRef = useRef(onHoverInfo);
  onHoverRef.current = onHoverInfo;
  const onSelectRef = useRef(onSelectTarget);
  onSelectRef.current = onSelectTarget;
  const onGodHandActionRef = useRef(onGodHandAction);
  onGodHandActionRef.current = onGodHandAction;
  const onHoverMusicalHintRef = useRef(onHoverMusicalHint);
  onHoverMusicalHintRef.current = onHoverMusicalHint;
  const onPinsRef = useRef(onProjectedPins);
  onPinsRef.current = onProjectedPins;
  const onAnchorsRef = useRef(onProjectedAnchors);
  onAnchorsRef.current = onProjectedAnchors;
  const onTourStageRef = useRef(onTourStageChange);
  onTourStageRef.current = onTourStageChange;
  const onTourSplitRef = useRef(onTourSplitUpdate);
  onTourSplitRef.current = onTourSplitUpdate;
  const onTourEndRef = useRef(onTourEnd);
  onTourEndRef.current = onTourEnd;
  const isTitleTourRef = useRef(isTitleTour);
  isTitleTourRef.current = isTitleTour;
  const finaleTourActiveRef = useRef(finaleTourActive);
  finaleTourActiveRef.current = finaleTourActive;
  const godHandToolRef = useRef<GodHandToolId>(godHandTool);
  godHandToolRef.current = godHandTool;
  const timeOfDayModeRef = useRef<TimeOfDayMode>(timeOfDayMode);
  timeOfDayModeRef.current = timeOfDayMode;
  const worldAnchorsRef = useRef<WorldAnchorSpec[]>(worldAnchors);
  worldAnchorsRef.current = worldAnchors;

  const runtimeApiRef = useRef<{
    rebuildHalf: (side: 'earth0' | 'mirror', world: VoxelWorldModel, withGrowth: boolean) => void;
    updateSplit: (ratio: number) => void;
    applyCameraPreset: (preset: CameraPresetId) => void;
    triggerCrisisShake: () => void;
    triggerMiracle: (cue: MiracleCue) => void;
    triggerGodHandVfx: (cue: GodHandTriggerCue) => void;
    updateSurfaceMemories: (memories: WorldSurfaceMemory[], regime: KindnessRegime) => void;
    projectAnchorsNow: () => void;
    focusOnPoint: (pt: FocusPointCue) => void;
    clearSelectionHalo: () => void;
    setFinaleTour: (active: boolean) => void;
  } | null>(null);

  const initialPropsRef = useRef({
    earth0World,
    mirrorWorld,
    splitRatio,
    cameraPreset,
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const probeRenderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    const isSoftwareGl = detectSoftwareWebGL(probeRenderer);

    let renderer = probeRenderer;
    if (isSoftwareGl) {
      probeRenderer.dispose();
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'default',
      });
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.85;
    renderer.localClippingEnabled = true;

    // Enable crisp grounding directional shadows (unified PCFShadowMap for Three r187+ zero-warn)
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    renderer.domElement.dataset.testid = 'voxel-webgl-canvas';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initMood = LIGHTING_MOODS[initialPropsRef.current.mirrorWorld.atmosphere.lightingMood];
    renderer.toneMappingExposure = initMood.exposure;
    const bgColor = new THREE.Color(initMood.bgHex);
    scene.background = bgColor;
    const fog = new THREE.FogExp2(initMood.bgHex, 0.0056);
    scene.fog = fog;

    // Atmospheric Procedural Gradient Sky Dome (smoothly morphs with civilization mood)
    const skyTopColor = new THREE.Color(initMood.skyTop);
    const skyHorizonColor = new THREE.Color(initMood.skyHorizon);
    const skyGeo = new THREE.SphereGeometry(96, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTopColor: { value: skyTopColor },
        uHorizonColor: { value: skyHorizonColor },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uHorizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y * 0.95 + 0.22, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.68));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    skyDome.renderOrder = -2;
    scene.add(skyDome);

    // Subtle Starfield / Cosmic Dust Shell
    const STAR_COUNT = 220;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const theta = ((i * 137.508) % 360) * (Math.PI / 180);
      const phi = Math.acos(0.18 + ((i * 0.6180339) % 0.8));
      const r = 74 + (i % 7) * 2.2;
      starPositions[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi) + 4;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf4e8c8,
      size: 1.85,
      sizeAttenuation: false,
      transparent: true,
      opacity: initMood.starOpacity,
      depthWrite: false,
      fog: false,
    });
    const starField = new THREE.Points(starGeo, starMat);
    starField.renderOrder = -1;
    scene.add(starField);

    // Restrained Twilight Studio IBL (low environmentIntensity preserves dramatic cast shadows!)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.26;
    roomEnv.dispose();

    // True God-view Orthographic camera
    const aspect = width / height;
    const camera = new THREE.OrthographicCamera(
      (-FRUSTUM_SIZE * aspect) / 2,
      (FRUSTUM_SIZE * aspect) / 2,
      FRUSTUM_SIZE / 2,
      -FRUSTUM_SIZE / 2,
      0.1,
      160,
    );
    const initPreset = CAMERA_PRESETS[initialPropsRef.current.cameraPreset];
    camera.position.set(...initPreset.pos);
    camera.zoom = initPreset.zoom;
    camera.updateProjectionMatrix();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.panSpeed = 0.75;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.9;
    controls.minZoom = 0.56;
    controls.maxZoom = 2.75;
    controls.minPolarAngle = 0.06;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    // GPU-only Selective Bloom Postprocessing (makes miniature glowing windows & lanterns sparkle!)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.38, 0.46, 0.76);
      composer.addPass(bloomPass);
    }

    const renderFrame = () => {
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    // High-Contrast Twilight / Golden-Hour Sculptural Lighting Rig
    const hemiLight = new THREE.HemisphereLight(
      initMood.hemiSky,
      initMood.hemiGround,
      initMood.hemiIntensity,
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initMood.sunColor, initMood.sunIntensity);
    keyLight.position.set(...initMood.sunPos);
    keyLight.castShadow = true;
    const shadowRes = isSoftwareGl ? 768 : 2048;
    keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    keyLight.shadow.camera.near = 6;
    keyLight.shadow.camera.far = 92;
    keyLight.shadow.camera.left = -17.5;
    keyLight.shadow.camera.right = 17.5;
    keyLight.shadow.camera.top = 17.5;
    keyLight.shadow.camera.bottom = -17.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.028;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initMood.rimColor, initMood.rimIntensity);
    rimLight.position.set(-24, 15, -22);
    scene.add(rimLight);

    // Local warm Capital Monument beacon glow + pulsing Chaos Mutant Energy PointLight
    const initCenterPad = initialPropsRef.current.mirrorWorld.topology.centerPad;
    const capitalGlowLight = new THREE.PointLight(
      initialPropsRef.current.mirrorWorld.atmosphere.accentGlowHex,
      5.2,
      15,
      1.5,
    );
    capitalGlowLight.position.set(
      initCenterPad.gx - HALF_GRID + 0.5,
      5.2,
      initCenterPad.gz - HALF_GRID + 0.5,
    );
    scene.add(capitalGlowLight);

    const chaosGlowLight = new THREE.PointLight(0xe8a838, 0, 16, 1.35);
    chaosGlowLight.position.set(6.5, 5.2, -6.5);
    scene.add(chaosGlowLight);

    // Expanding golden Morphogenesis Pulse Ring + Divine Miracle VFX Suite
    const pulseRingGeo = new THREE.RingGeometry(0.85, 1.18, 48);
    pulseRingGeo.rotateX(-Math.PI / 2);
    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0xe6b653,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pulseRing = new THREE.Mesh(pulseRingGeo, pulseRingMat);
    pulseRing.position.set(0, 2.35, 0);
    pulseRing.visible = false;
    scene.add(pulseRing);

    // 1. Divine Miracle Celestial Light Pillar (Singularity Injection)
    const miracleBeamGeo = new THREE.CylinderGeometry(0.55, 1.9, 24, 24, 1, true);
    const miracleBeamMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const miracleBeamMesh = new THREE.Mesh(miracleBeamGeo, miracleBeamMat);
    miracleBeamMesh.position.set(0, 12.5, 0);
    miracleBeamMesh.visible = false;
    scene.add(miracleBeamMesh);

    // 2. Divine Miracle Inner Fracture Shockwave Ring
    const miracleInnerRingGeo = new THREE.RingGeometry(0.45, 0.95, 36);
    miracleInnerRingGeo.rotateX(-Math.PI / 2);
    const miracleInnerRingMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const miracleInnerRing = new THREE.Mesh(miracleInnerRingGeo, miracleInnerRingMat);
    miracleInnerRing.position.set(0, 2.55, 0);
    miracleInnerRing.visible = false;
    scene.add(miracleInnerRing);

    // 3. 3D Selection Halo Ring (highlights clicked building / landmark / citizen)
    const selectionHaloGeo = new THREE.RingGeometry(0.82, 1.06, 36);
    selectionHaloGeo.rotateX(-Math.PI / 2);
    const selectionHaloMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const selectionHalo = new THREE.Mesh(selectionHaloGeo, selectionHaloMat);
    selectionHalo.visible = false;
    scene.add(selectionHalo);

    // 3b. Interactive 3D Hover Reticle (glides across buildings & changes color per God-Hand tool)
    const hoverReticleGeo = new THREE.RingGeometry(0.58, 0.78, 32);
    hoverReticleGeo.rotateX(-Math.PI / 2);
    const hoverReticleMat = new THREE.MeshBasicMaterial({
      color: 0xe6b653,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const hoverReticle = new THREE.Mesh(hoverReticleGeo, hoverReticleMat);
    hoverReticle.visible = false;
    scene.add(hoverReticle);

    // 3c. Tactile 3D God-Hand VFX Pool (Meteor Strike / Blessing Fireflies / Whisper Sonar Ring)
    const godMeteorGeo = new THREE.SphereGeometry(0.46, 12, 10);
    const godMeteorMat = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.96,
    });
    const godMeteorMesh = new THREE.Mesh(godMeteorGeo, godMeteorMat);
    godMeteorMesh.visible = false;
    scene.add(godMeteorMesh);

    const godShockRingGeo = new THREE.RingGeometry(0.42, 0.88, 48);
    godShockRingGeo.rotateX(-Math.PI / 2);
    const godShockRingMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const godShockRing = new THREE.Mesh(godShockRingGeo, godShockRingMat);
    godShockRing.visible = false;
    scene.add(godShockRing);

    const godCraterGeo = new THREE.CircleGeometry(1.35, 24);
    godCraterGeo.rotateX(-Math.PI / 2);
    const godCraterMat = new THREE.MeshBasicMaterial({
      color: 0x3b1812,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const godCraterMesh = new THREE.Mesh(godCraterGeo, godCraterMat);
    godCraterMesh.visible = false;
    scene.add(godCraterMesh);

    const godImpactLight = new THREE.PointLight(0xff9f43, 0, 18, 1.4);
    scene.add(godImpactLight);

    const GOD_SPARK_COUNT = 32;
    const godSparkGeo = new THREE.BoxGeometry(1, 1, 1);
    const godSparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const godSparkMesh = new THREE.InstancedMesh(godSparkGeo, godSparkMat, GOD_SPARK_COUNT);
    godSparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    godSparkMesh.visible = false;
    const godSparkSeeds = new Float32Array(GOD_SPARK_COUNT * 4);
    for (let i = 0; i < GOD_SPARK_COUNT; i++) {
      const a = (i / GOD_SPARK_COUNT) * Math.PI * 2 + (i % 3) * 0.25;
      godSparkSeeds[i * 4 + 0] = Math.cos(a);
      godSparkSeeds[i * 4 + 1] = Math.sin(a);
      godSparkSeeds[i * 4 + 2] = 2.6 + (i % 5) * 1.1; // radial velocity
      godSparkSeeds[i * 4 + 3] = 4.0 + (i % 4) * 1.5; // upward velocity
    }
    scene.add(godSparkMesh);

    const textures = createProceduralTextureSuite(renderer.capabilities.getMaxAnisotropy());
    const archKit = createArchitecturalGeometryKit();
    const agentGeo = new THREE.BoxGeometry(1, 1, 1);

    // Soft floating museum shadow disc beneath the geological slab
    const shadowDiscGeo = new THREE.PlaneGeometry(39, 39);
    shadowDiscGeo.rotateX(-Math.PI / 2);
    const shadowDiscMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowDiscGeo, shadowDiscMat);
    shadowDisc.position.set(0, -4.65, 0);
    scene.add(shadowDisc);

    // Subtle engraved museum gallery plinth reference ring under the shadow
    const compassRingGeo = new THREE.RingGeometry(18.6, 18.72, 64);
    compassRingGeo.rotateX(-Math.PI / 2);
    const compassRingMat = new THREE.MeshBasicMaterial({
      color: 0xb6a994,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const compassRing = new THREE.Mesh(compassRingGeo, compassRingMat);
    compassRing.position.set(0, -4.68, 0);
    scene.add(compassRing);

    // Opposing X clipping planes for the Real-Time Mirror Split Curtain
    const initSplitX = splitRatioToWorldX(initialPropsRef.current.splitRatio);
    const earthClipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), initSplitX);
    const mirrorClipPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), -initSplitX);

    const earthMaterials: DioramaMaterialSet = createDioramaMaterialSet(
      textures,
      earthClipPlane,
      isSoftwareGl,
    );
    const mirrorMaterials: DioramaMaterialSet = createDioramaMaterialSet(
      textures,
      mirrorClipPlane,
      isSoftwareGl,
    );

    const createHalfRuntime = (clipPlane: THREE.Plane): WorldHalfRuntime => {
      const root = new THREE.Group();
      scene.add(root);

      const agentMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0.35,
        clippingPlanes: [clipPlane],
        clipShadows: true,
      });

      const seaFogGeo = new THREE.PlaneGeometry(11.5, 10.5);
      seaFogGeo.rotateX(-Math.PI / 2);
      const seaFogMat = new THREE.MeshBasicMaterial({
        color: 0xe6e3da,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        clippingPlanes: [clipPlane],
      });
      const seaFogMesh = new THREE.Mesh(seaFogGeo, seaFogMat);
      seaFogMesh.position.set(8.2, 0.62, 8.6);
      seaFogMesh.visible = false;
      root.add(seaFogMesh);

      return {
        root,
        blockMeshes: [],
        blockBaseData: [],
        landmarks: [],
        agentMesh: null,
        agents: [],
        agentMaterial,
        seaFogMesh,
        world: null,
      };
    };

    const earthHalf = createHalfRuntime(earthClipPlane);
    const mirrorHalf = createHalfRuntime(mirrorClipPlane);

    // Living Pixel-Memory Surface Group (Every Voxel Remembers: scars, kintsugi veins, kindness beacons, velvet nooses)
    const surfaceMemoryGroup = new THREE.Group();
    scene.add(surfaceMemoryGroup);
    const memBeaconMeshes: THREE.Mesh[] = [];
    const memSharedGeos = {
      scarDisc: new THREE.CylinderGeometry(0.62, 0.78, 0.08, 12),
      kintsugiRing: new THREE.TorusGeometry(0.7, 0.06, 8, 20),
      beaconCrystal: new THREE.OctahedronGeometry(0.28, 0),
      noosePillar: new THREE.CylinderGeometry(0.14, 0.22, 1.35, 6),
      backlashPillar: new THREE.CylinderGeometry(0.16, 0.28, 3.4, 8),
      mutationHalo: new THREE.TorusGeometry(0.58, 0.055, 8, 18),
    };
    const clearSurfaceMemoryGroup = () => {
      memBeaconMeshes.length = 0;
      while (surfaceMemoryGroup.children.length > 0) {
        const child = surfaceMemoryGroup.children[0];
        surfaceMemoryGroup.remove(child);
        if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
          if (child instanceof THREE.LineSegments) child.geometry.dispose();
          const m = child.material;
          if (Array.isArray(m)) m.forEach((mat) => mat.dispose());
          else m.dispose();
        }
      }
    };
    const updateSurfaceMemories = (memories: WorldSurfaceMemory[], regime: KindnessRegime) => {
      clearSurfaceMemoryGroup();
      if (memories.length === 0) return;

      const rotNodes: WorldSurfaceMemory[] = [];

      for (const mem of memories) {
        if (mem.kind === 'scar') {
          const mat = new THREE.MeshStandardMaterial({
            color: 0x1c1412,
            emissive: 0x9a3412,
            emissiveIntensity: 0.9,
            roughness: 0.95,
            clippingPlanes: [mirrorClipPlane],
          });
          const mesh = new THREE.Mesh(memSharedGeos.scarDisc, mat);
          mesh.position.set(mem.x, Math.max(0.32, mem.y), mem.z);
          surfaceMemoryGroup.add(mesh);
        } else if (mem.kind === 'rot_blight') {
          rotNodes.push(mem);
          const mat = new THREE.MeshStandardMaterial({
            color: 0x3b0a0f,
            emissive: 0xef4444,
            emissiveIntensity: 1.55,
            roughness: 0.72,
            clippingPlanes: [mirrorClipPlane],
          });
          const disc = new THREE.Mesh(memSharedGeos.scarDisc, mat);
          disc.position.set(mem.x, Math.max(0.38, mem.y), mem.z);
          surfaceMemoryGroup.add(disc);
        } else if (mem.kind === 'seed_mutation') {
          const crystal = new THREE.Mesh(
            memSharedGeos.beaconCrystal,
            new THREE.MeshBasicMaterial({ color: 0xc084fc, clippingPlanes: [mirrorClipPlane] }),
          );
          crystal.position.set(mem.x, Math.max(1.55, mem.y + 1.15), mem.z);
          crystal.userData.baseY = crystal.position.y;
          surfaceMemoryGroup.add(crystal);
          memBeaconMeshes.push(crystal);

          const halo = new THREE.Mesh(
            memSharedGeos.mutationHalo,
            new THREE.MeshBasicMaterial({ color: 0xfbbf24, clippingPlanes: [mirrorClipPlane] }),
          );
          halo.rotation.x = Math.PI / 2.6;
          halo.position.set(mem.x, Math.max(1.45, mem.y + 1.05), mem.z);
          surfaceMemoryGroup.add(halo);
        } else if (mem.kind === 'backlash_return') {
          const ringA = new THREE.Mesh(
            memSharedGeos.kintsugiRing,
            new THREE.MeshBasicMaterial({ color: 0xfbbf24, clippingPlanes: [mirrorClipPlane] }),
          );
          ringA.rotation.x = Math.PI / 2;
          ringA.position.set(mem.x, Math.max(0.48, mem.y + 0.14), mem.z);
          surfaceMemoryGroup.add(ringA);

          const ringB = new THREE.Mesh(
            memSharedGeos.mutationHalo,
            new THREE.MeshBasicMaterial({ color: 0xf59e0b, clippingPlanes: [mirrorClipPlane] }),
          );
          ringB.rotation.x = Math.PI / 2;
          ringB.position.set(mem.x, Math.max(1.4, mem.y + 0.9), mem.z);
          surfaceMemoryGroup.add(ringB);

          const pillar = new THREE.Mesh(
            memSharedGeos.backlashPillar,
            new THREE.MeshBasicMaterial({
              color: 0xfde68a,
              transparent: true,
              opacity: 0.42,
              clippingPlanes: [mirrorClipPlane],
            }),
          );
          pillar.position.set(mem.x, Math.max(1.9, mem.y + 1.65), mem.z);
          surfaceMemoryGroup.add(pillar);
        } else if (mem.kind === 'seed_bloom') {
          const crystal = new THREE.Mesh(
            memSharedGeos.beaconCrystal,
            new THREE.MeshBasicMaterial({ color: 0x34d399, clippingPlanes: [mirrorClipPlane] }),
          );
          crystal.position.set(mem.x, Math.max(1.5, mem.y + 1.1), mem.z);
          crystal.userData.baseY = crystal.position.y;
          surfaceMemoryGroup.add(crystal);
          memBeaconMeshes.push(crystal);
        } else if (mem.kind === 'kintsugi_healed') {
          const mat = new THREE.MeshBasicMaterial({
            color: 0xfbbf24,
            clippingPlanes: [mirrorClipPlane],
          });
          const ring = new THREE.Mesh(memSharedGeos.kintsugiRing, mat);
          ring.rotation.x = Math.PI / 2;
          ring.position.set(mem.x, Math.max(0.42, mem.y + 0.08), mem.z);
          surfaceMemoryGroup.add(ring);
          const core = new THREE.Mesh(
            memSharedGeos.beaconCrystal,
            new THREE.MeshBasicMaterial({ color: 0xfef08a, clippingPlanes: [mirrorClipPlane] }),
          );
          core.position.set(mem.x, Math.max(1.25, mem.y + 0.95), mem.z);
          core.userData.baseY = core.position.y;
          surfaceMemoryGroup.add(core);
          memBeaconMeshes.push(core);
        } else if (mem.kind === 'kindness_beacon') {
          const mat = new THREE.MeshBasicMaterial({
            color: 0x5eead4,
            clippingPlanes: [mirrorClipPlane],
          });
          const crystal = new THREE.Mesh(memSharedGeos.beaconCrystal, mat);
          crystal.position.set(mem.x, Math.max(1.45, mem.y + 1.05), mem.z);
          crystal.userData.baseY = crystal.position.y;
          surfaceMemoryGroup.add(crystal);
          memBeaconMeshes.push(crystal);
        } else {
          const mat = new THREE.MeshBasicMaterial({
            color: 0xfb7185,
            transparent: true,
            opacity: 0.78,
            clippingPlanes: [mirrorClipPlane],
          });
          const pillar = new THREE.Mesh(memSharedGeos.noosePillar, mat);
          pillar.position.set(mem.x, Math.max(0.95, mem.y + 0.65), mem.z);
          surfaceMemoryGroup.add(pillar);
        }
      }

      if (rotNodes.length >= 2) {
        const rotPts: number[] = [];
        for (let i = 1; i < rotNodes.length; i++) {
          const a = rotNodes[i - 1];
          const b = rotNodes[i];
          rotPts.push(a.x, Math.max(0.75, a.y + 0.35), a.z, b.x, Math.max(0.75, b.y + 0.35), b.z);
        }
        const rotGeo = new THREE.BufferGeometry();
        rotGeo.setAttribute('position', new THREE.Float32BufferAttribute(rotPts, 3));
        surfaceMemoryGroup.add(
          new THREE.LineSegments(
            rotGeo,
            new THREE.LineBasicMaterial({
              color: 0xef4444,
              transparent: true,
              opacity: 0.85,
              clippingPlanes: [mirrorClipPlane],
            }),
          ),
        );
      }

      if (memories.length >= 2) {
        const pts: number[] = [];
        for (let i = 1; i < memories.length; i++) {
          const a = memories[i - 1];
          const b = memories[i];
          pts.push(
            a.x, Math.max(0.8, a.y + 0.55), a.z,
            b.x, Math.max(0.8, b.y + 0.55), b.z,
          );
        }
        const lineGeo = new THREE.BufferGeometry();
        lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        const lineColor =
          regime === 'velvet_backlash'
            ? 0xfb7185
            : regime === 'kintsugi'
              ? 0xfbbf24
              : 0x5eead4;
        const lineMat = new THREE.LineBasicMaterial({
          color: lineColor,
          transparent: true,
          opacity: 0.55,
          clippingPlanes: [mirrorClipPlane],
        });
        surfaceMemoryGroup.add(new THREE.LineSegments(lineGeo, lineMat));
      }
    };

    const curtain = createMirrorCurtainGroup(textures);
    curtain.group.position.set(initSplitX, 0, 0);
    curtain.group.visible =
      initialPropsRef.current.splitRatio > 0.01 && initialPropsRef.current.splitRatio < 0.99;
    scene.add(curtain.group);

    // Animated Corner Voxel Waterfall
    const WATERFALL_COUNT = 44;
    const waterfallMat = new THREE.MeshPhysicalMaterial({
      color: 0x62a8be,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 0.95,
      transparent: true,
      opacity: 0.84,
    });
    const waterfallMesh = new THREE.InstancedMesh(agentGeo, waterfallMat, WATERFALL_COUNT);
    waterfallMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const wfSeeds = new Float32Array(WATERFALL_COUNT * 4);
    for (let i = 0; i < WATERFALL_COUNT; i++) {
      wfSeeds[i * 4 + 0] = (i / WATERFALL_COUNT + (i % 5) * 0.07) % 1;
      wfSeeds[i * 4 + 1] = ((i % 7) - 3) * 0.24;
      wfSeeds[i * 4 + 2] = 0.22 + (i % 4) * 0.08;
      wfSeeds[i * 4 + 3] = 0.72 + (i % 3) * 0.16;
      _color.setHex(i % 4 === 0 ? 0xd9eef4 : 0x5ca4ba);
      waterfallMesh.setColorAt(i, _color);
    }
    if (waterfallMesh.instanceColor) waterfallMesh.instanceColor.needsUpdate = true;
    scene.add(waterfallMesh);

    // Atmosphere Particle Pool (smoke plumes OR clean negentropy/chaos motes)
    const ATMO_COUNT = 48;
    const atmoMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.65,
      metalness: 0.1,
      transparent: true,
      opacity: 0.72,
    });
    const atmoMesh = new THREE.InstancedMesh(agentGeo, atmoMat, ATMO_COUNT);
    atmoMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const atmoSeeds = new Float32Array(ATMO_COUNT * 4);
    for (let i = 0; i < ATMO_COUNT; i++) {
      const angle = (i / ATMO_COUNT) * Math.PI * 2 * 3.1;
      const rad = 1.5 + ((i * 7) % 11) * 0.95;
      atmoSeeds[i * 4 + 0] = Math.cos(angle) * rad;
      atmoSeeds[i * 4 + 1] = Math.sin(angle) * rad;
      atmoSeeds[i * 4 + 2] = (i * 0.193) % 1;
      atmoSeeds[i * 4 + 3] = 0.18 + (i % 4) * 0.06;
    }
    scene.add(atmoMesh);

    // 4. Divine Miracle Burst Shards / Sparks (36 pre-allocated instances)
    const MIRACLE_BURST_COUNT = 36;
    const miracleBurstMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const miracleBurstMesh = new THREE.InstancedMesh(agentGeo, miracleBurstMat, MIRACLE_BURST_COUNT);
    miracleBurstMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    miracleBurstMesh.visible = false;
    const burstSeeds = new Float32Array(MIRACLE_BURST_COUNT * 4);
    for (let i = 0; i < MIRACLE_BURST_COUNT; i++) {
      const a = (i / MIRACLE_BURST_COUNT) * Math.PI * 2 + (i % 3) * 0.21;
      burstSeeds[i * 4 + 0] = Math.cos(a);
      burstSeeds[i * 4 + 1] = Math.sin(a);
      burstSeeds[i * 4 + 2] = 4.2 + (i % 5) * 1.45; // radial speed
      burstSeeds[i * 4 + 3] = 5.4 + (i % 4) * 1.85; // vertical impulse
    }
    scene.add(miracleBurstMesh);

    // 5. LIVE ENVIRONMENTAL DISASTERS & PHASE-CHANGE WONDERS (pre-allocated)
    const softMistTex = createSoftMistTexture();
    const auroraTex = createAuroraTexture();

    // 5a. Layered Drifting Sea-Fog Banks (6 soft mist planes around outer ocean rim)
    const seaFogBankGroup = new THREE.Group();
    const fogBankGeo = new THREE.PlaneGeometry(14, 14);
    fogBankGeo.rotateX(-Math.PI / 2);
    const fogBankMat = new THREE.MeshBasicMaterial({
      map: softMistTex,
      color: 0xd6e0ec,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const fogBankMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const m = new THREE.Mesh(fogBankGeo, fogBankMat);
      m.position.set(Math.cos(ang) * 11.2, 0.72 + (i % 2) * 0.35, Math.sin(ang) * 11.2);
      m.renderOrder = 2;
      seaFogBankGroup.add(m);
      fogBankMeshes.push(m);
    }
    seaFogBankGroup.visible = false;
    scene.add(seaFogBankGroup);

    // 5a-2. Ambient Floating-Island Sky Cloud Wisps (always gently drifting around diorama rim)
    const rimCloudGroup = new THREE.Group();
    const rimCloudGeo = new THREE.PlaneGeometry(11.5, 7.5);
    rimCloudGeo.rotateX(-Math.PI / 2);
    const rimCloudMat = new THREE.MeshBasicMaterial({
      map: softMistTex,
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const rimCloudMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const m = new THREE.Mesh(rimCloudGeo, rimCloudMat);
      m.position.set(Math.cos(ang) * 17.5, -1.2 + (i % 3) * 1.35, Math.sin(ang) * 17.5);
      m.renderOrder = -1;
      rimCloudGroup.add(m);
      rimCloudMeshes.push(m);
    }
    scene.add(rimCloudGroup);

    // 5b. Volcanic Lava Embers & Crimson Ash Rain (42 glowing tumbling embers)
    const EMBER_COUNT = 42;
    const emberMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const emberMesh = new THREE.InstancedMesh(agentGeo, emberMat, EMBER_COUNT);
    emberMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    emberMesh.visible = false;
    const emberSeeds = new Float32Array(EMBER_COUNT * 4);
    for (let i = 0; i < EMBER_COUNT; i++) {
      const a = (i * 2.399) % (Math.PI * 2);
      const r = 1.6 + ((i * 11) % 10) * 1.1;
      emberSeeds[i * 4 + 0] = Math.cos(a) * r;
      emberSeeds[i * 4 + 1] = Math.sin(a) * r;
      emberSeeds[i * 4 + 2] = (i * 0.173) % 1;
      emberSeeds[i * 4 + 3] = 0.14 + (i % 3) * 0.055;
      _color.setHex(i % 3 === 0 ? 0xff4d2e : i % 3 === 1 ? 0xff9238 : 0xfbbf24);
      emberMesh.setColorAt(i, _color);
    }
    if (emberMesh.instanceColor) emberMesh.instanceColor.needsUpdate = true;
    scene.add(emberMesh);

    // 5c. Maglev Aurora Curtains (3 tall shimmering translucent ribbons behind sky-islets)
    const auroraGroup = new THREE.Group();
    const auroraPlaneGeo = new THREE.PlaneGeometry(18, 11.5);
    const auroraMat = new THREE.MeshBasicMaterial({
      map: auroraTex,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const auroraPlanes: THREE.Mesh[] = [];
    const auroraSpecs: Array<[number, number, number, number]> = [
      [-5.5, 7.6, -12.5, 0.28],
      [4.5, 8.2, -13.0, -0.25],
      [-12.2, 7.4, -2.5, Math.PI * 0.44],
    ];
    for (const [ax, ay, az, rotY] of auroraSpecs) {
      const ap = new THREE.Mesh(auroraPlaneGeo, auroraMat);
      ap.position.set(ax, ay, az);
      ap.rotation.y = rotY;
      ap.renderOrder = 1;
      auroraGroup.add(ap);
      auroraPlanes.push(ap);
    }
    auroraGroup.visible = false;
    scene.add(auroraGroup);

    // 5d. Iron Curtain Sweeping Searchlight Cones (2 fortress patrol beams)
    const searchlightGroup = new THREE.Group();
    const beamConeGeo = new THREE.ConeGeometry(2.5, 13.5, 18, 1, true);
    beamConeGeo.translate(0, -6.75, 0);
    const beamConeMat = new THREE.MeshBasicMaterial({
      color: 0xffd28c,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const searchlightPivots: THREE.Group[] = [];
    const slOrigins: Array<[number, number, number]> = [
      [-6.2, 9.8, -6.2],
      [6.4, 9.4, 5.8],
    ];
    for (const [sx, sy, sz] of slOrigins) {
      const pivot = new THREE.Group();
      pivot.position.set(sx, sy, sz);
      const cone = new THREE.Mesh(beamConeGeo, beamConeMat);
      cone.rotation.x = 0.36;
      cone.renderOrder = 2;
      pivot.add(cone);
      searchlightGroup.add(pivot);
      searchlightPivots.push(pivot);
    }
    searchlightGroup.visible = false;
    scene.add(searchlightGroup);

    // 5e. Floating Twilight Sky-Lanterns ("黄昏孔明灯与微缩流萤", 24 warm amber beacons)
    const LANTERN_COUNT = 24;
    const lanternMat = new THREE.MeshBasicMaterial({
      color: 0xffc864,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lanternMesh = new THREE.InstancedMesh(agentGeo, lanternMat, LANTERN_COUNT);
    lanternMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    lanternMesh.visible = false;
    const lanternSeeds = new Float32Array(LANTERN_COUNT * 4);
    for (let i = 0; i < LANTERN_COUNT; i++) {
      const a = (i * 2.13) % (Math.PI * 2);
      const r = 2.0 + ((i * 7) % 9) * 1.1;
      lanternSeeds[i * 4 + 0] = Math.cos(a) * r;
      lanternSeeds[i * 4 + 1] = Math.sin(a) * r;
      lanternSeeds[i * 4 + 2] = (i * 0.217) % 1;
      lanternSeeds[i * 4 + 3] = 0.13 + (i % 3) * 0.04;
      _color.setHex(i % 2 === 0 ? 0xffca68 : 0xffe49c);
      lanternMesh.setColorAt(i, _color);
    }
    if (lanternMesh.instanceColor) lanternMesh.instanceColor.needsUpdate = true;
    scene.add(lanternMesh);

    // Wall-clock 1.65-second 3-Wave Staged Morphogenesis Growth + Miracle + Tour State
    const GROWTH_DURATION = 1.65;
    let growthStartMs = performance.now() - (GROWTH_DURATION + 1) * 1000;
    let growthPendingFinalize = false;
    let miracleStartMs = performance.now() - 5000;
    let activeMiracleKind: MiracleCue['kind'] = 'epoch_bloom';
    let activePhenomena: PhenomenonProfile = initialPropsRef.current.mirrorWorld.phenomena;
    let targetLightingMood: LightingMoodId =
      initialPropsRef.current.mirrorWorld.atmosphere.lightingMood;
    let hasActiveChaosLight = Boolean(initialPropsRef.current.mirrorWorld.cultureSummary.chaosHeadline);
    let currentSplitRatio = initialPropsRef.current.splitRatio;

    // 4-Stage Choreographed Cinematic Finale Tour state
    let tourActive = false;
    let tourStartMs = 0;
    let lastTourStage = -1;
    let lastTourSplitSent = -1;

    const clearHalf = (half: WorldHalfRuntime) => {
      for (const m of half.blockMeshes) {
        half.root.remove(m);
        m.dispose();
      }
      half.blockMeshes = [];
      half.blockBaseData = [];

      for (const lm of half.landmarks) {
        half.root.remove(lm.group);
        lm.dispose();
      }
      half.landmarks = [];

      if (half.agentMesh) {
        half.root.remove(half.agentMesh);
        half.agentMesh.dispose();
        half.agentMesh = null;
      }
      half.agents = [];
    };

    const rebuildHalf = (
      side: 'earth0' | 'mirror',
      world: VoxelWorldModel,
      withGrowth: boolean,
    ) => {
      const half = side === 'earth0' ? earthHalf : mirrorHalf;
      const matSet = side === 'earth0' ? earthMaterials : mirrorMaterials;
      const clipPlane = side === 'earth0' ? earthClipPlane : mirrorClipPlane;

      clearHalf(half);
      half.world = world;
      // Legacy flat seaFogMesh retired in favor of 6-bank radial-mist seaFogBankGroup
      half.seaFogMesh.visible = false;

      const grouped = new Map<
        string,
        { shape: VoxelShapeKind; bucketKey: MaterialBucketKey; list: VoxelBlock[] }
      >();
      for (const b of world.blocks) {
        const shape: VoxelShapeKind = b.shape ?? 'box';
        const bucketKey = resolveMaterialBucket(b.material);
        const key = `${shape}::${bucketKey}`;
        let entry = grouped.get(key);
        if (!entry) {
          entry = { shape, bucketKey, list: [] };
          grouped.set(key, entry);
        }
        entry.list.push(b);
      }

      const shapeOrder: VoxelShapeKind[] = [
        'box',
        'cylinder',
        'hex_prism',
        'gable',
        'pagoda_roof',
        'dome',
        'spire',
        'arch_ring',
      ];
      for (const shape of shapeOrder) {
        for (const bucketKey of BUCKET_ORDER) {
          const entry = grouped.get(`${shape}::${bucketKey}`);
          if (!entry || entry.list.length === 0) continue;
          const list = entry.list;

          const mesh = new THREE.InstancedMesh(
            archKit.geometries[shape],
            matSet.buckets[bucketKey],
            list.length,
          );
          mesh.castShadow = bucketKey !== 'water' && bucketKey !== 'emissive_anomaly';
          mesh.receiveShadow = bucketKey !== 'emissive_warm' && bucketKey !== 'emissive_anomaly';
          mesh.userData.blocks = list;
          mesh.userData.worldSide = side;

          const radii = new Float32Array(list.length);
          for (let i = 0; i < list.length; i++) {
            const b = list[i];
            const wx = b.x;
            const wz = b.z;
            const sx = b.sx ?? 1;
            const sz = b.sz ?? 1;
            const wy = b.y;
            _pos.set(wx, wy, wz);
            _scale.set(sx, b.sy, sz);
            if (b.rotY) _quat.setFromAxisAngle(_up, b.rotY);
            else _quat.identity();
            _mat4.compose(_pos, _quat, _scale);
            mesh.setMatrixAt(i, _mat4);
            _color.setHex(b.colorHex);
            mesh.setColorAt(i, _color);
            radii[i] = Math.hypot(wx, wz);
          }
          mesh.instanceMatrix.needsUpdate = true;
          if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
          mesh.computeBoundingSphere();

          half.root.add(mesh);
          half.blockMeshes.push(mesh);
          half.blockBaseData.push({ mesh, blocks: list, radii });
        }
      }

      for (const spec of world.landmarks) {
        const built = buildHeroLandmarkMesh(spec, clipPlane, textures);
        built.group.userData.worldSide = side;
        built.group.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            child.userData.landmarkSpec = spec;
            child.userData.worldSide = side;
          }
        });
        half.root.add(built.group);
        half.landmarks.push(built);
      }

      if (world.agents.length > 0) {
        const aMesh = new THREE.InstancedMesh(agentGeo, half.agentMaterial, world.agents.length);
        aMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        aMesh.castShadow = true;
        for (let i = 0; i < world.agents.length; i++) {
          _color.setHex(world.agents[i].colorHex);
          aMesh.setColorAt(i, _color);
        }
        if (aMesh.instanceColor) aMesh.instanceColor.needsUpdate = true;
        half.root.add(aMesh);
        half.agentMesh = aMesh;
        half.agents = world.agents;
      }

      if (side === 'mirror') {
        selectionHalo.visible = false;
        const atmo = world.atmosphere;
        targetLightingMood = atmo.lightingMood;
        activePhenomena = world.phenomena;

        // Relocate capital beacon glow to this topology's actual centerPad!
        const cPad = world.topology.centerPad;
        capitalGlowLight.color.setHex(atmo.accentGlowHex);
        capitalGlowLight.position.set(
          cPad.gx - HALF_GRID + 0.5,
          5.2,
          cPad.gz - HALF_GRID + 0.5,
        );

        // Tune architectural glowing window hue per terrain topology (e.g. cyan on floating islets, amber on canals!)
        const facadeMat = matSet.buckets.facade as THREE.MeshStandardMaterial;
        facadeMat.emissive.setHex(world.topology.windowGlowHex);

        // Tune emissive anomaly tint to match active chaos mutation or quantum core
        const anomalyMat = matSet.buckets.emissive_anomaly as THREE.MeshStandardMaterial;
        anomalyMat.emissive.setHex(atmo.accentGlowHex);

        // Sync live environmental phenomena visibility & intensity
        seaFogBankGroup.visible = activePhenomena.seaFog > 0.14;
        fogBankMat.opacity = Math.min(0.68, 0.25 + activePhenomena.seaFog * 0.44);
        emberMesh.visible = activePhenomena.lavaEmbers > 0.14;
        auroraGroup.visible = activePhenomena.maglevAurora > 0.14;
        auroraMat.opacity = Math.min(0.62, 0.18 + activePhenomena.maglevAurora * 0.46);
        searchlightGroup.visible = activePhenomena.ironSearchlights > 0.14;
        beamConeMat.opacity = Math.min(0.22, 0.08 + activePhenomena.ironSearchlights * 0.14);
        lanternMesh.visible = activePhenomena.duskLanterns > 0.14;
        lanternMat.opacity = Math.min(0.95, 0.35 + activePhenomena.duskLanterns * 0.6);

        const chaosLm = world.landmarks.find((l) => l.isChaosMutant);
        hasActiveChaosLight = Boolean(chaosLm);
        if (chaosLm) {
          chaosGlowLight.color.setHex(chaosLm.accentHex);
          chaosGlowLight.position.set(
            chaosLm.gridX - HALF_GRID + 0.5,
            chaosLm.baseY + 4.4,
            chaosLm.gridZ - HALF_GRID + 0.5,
          );
          chaosGlowLight.intensity = 7.2;
        } else {
          chaosGlowLight.intensity = 0;
        }

        const isSmoke = atmo.smokeIntensity >= atmo.sporeIntensity && atmo.smokeIntensity > 0.16;
        const isSpore = !isSmoke && atmo.sporeIntensity > 0.18;
        atmoMesh.visible = isSmoke || isSpore;
        if (isSmoke) {
          for (let i = 0; i < ATMO_COUNT; i++) {
            _color.setHex(i % 3 === 0 ? 0x5c544b : 0x7d746a);
            atmoMesh.setColorAt(i, _color);
          }
          atmoMat.opacity = Math.min(0.68, 0.28 + atmo.smokeIntensity * 0.42);
        } else if (isSpore) {
          for (let i = 0; i < ATMO_COUNT; i++) {
            _color.setHex(i % 2 === 0 ? atmo.accentGlowHex : 0x62b8aa);
            atmoMesh.setColorAt(i, _color);
          }
          atmoMat.opacity = Math.min(0.78, 0.34 + atmo.sporeIntensity * 0.45);
        }
        if (atmoMesh.instanceColor) atmoMesh.instanceColor.needsUpdate = true;

        if (withGrowth && !isSoftwareGl) {
          growthStartMs = performance.now();
          growthPendingFinalize = true;
          pulseRing.position.set(cPad.gx - HALF_GRID + 0.5, 2.35, cPad.gz - HALF_GRID + 0.5);
          pulseRingMat.color.setHex(chaosLm ? chaosLm.accentHex : 0xe6b653);
          pulseRing.visible = true;
        } else {
          growthStartMs = performance.now() - (GROWTH_DURATION + 1) * 1000;
          growthPendingFinalize = false;
        }
      }
      renderFrame();
    };

    rebuildHalf('earth0', initialPropsRef.current.earth0World, false);
    rebuildHalf('mirror', initialPropsRef.current.mirrorWorld, false);

    let cameraTransitioning = false;
    let targetCamZoom = initPreset.zoom;
    _targetPos.set(...initPreset.pos);
    _targetLook.set(...initPreset.target);

    const onControlsStart = () => {
      cameraTransitioning = false;
      if (tourActive) {
        tourActive = false;
        onTourEndRef.current?.();
      }
    };
    controls.addEventListener('start', onControlsStart);

    const updateSplit = (ratio: number) => {
      currentSplitRatio = ratio;
      const worldX = splitRatioToWorldX(ratio);
      earthClipPlane.constant = worldX;
      mirrorClipPlane.constant = -worldX;
      curtain.group.position.x = worldX;
      curtain.group.visible = ratio > 0.01 && ratio < 0.99;
    };

    const applyCameraPreset = (presetId: CameraPresetId) => {
      const p = CAMERA_PRESETS[presetId];
      _targetPos.set(...p.pos);
      _targetLook.set(...p.target);
      targetCamZoom = p.zoom;
      cameraTransitioning = true;
    };

    let crisisTrauma = 0;

    const triggerCrisisShake = () => {
      crisisTrauma = 1.0;
      pulseRingMat.color.setHex(0xe85a3c);
      pulseRing.visible = true;
      growthStartMs = performance.now();
    };

    const triggerMiracle = (cue: MiracleCue) => {
      miracleStartMs = performance.now();
      activeMiracleKind = cue.kind;
      const cPad = mirrorHalf.world?.topology.centerPad ?? { gx: 14, gz: 14 };
      const cx = cPad.gx - HALF_GRID + 0.5;
      const cz = cPad.gz - HALF_GRID + 0.5;

      pulseRing.position.set(cx, 2.35, cz);
      pulseRingMat.color.setHex(cue.accentHex);
      pulseRing.visible = true;

      miracleInnerRing.position.set(cx, 2.55, cz);
      miracleInnerRingMat.color.setHex(cue.accentHex);
      miracleInnerRing.visible = cue.kind !== 'epoch_bloom';

      miracleBeamMesh.position.set(cx, 13.0, cz);
      miracleBeamMat.color.setHex(cue.accentHex);
      miracleBeamMesh.visible = cue.kind === 'singularity_beam';

      miracleBurstMesh.visible = cue.kind !== 'epoch_bloom';
      for (let i = 0; i < MIRACLE_BURST_COUNT; i++) {
        _color.setHex(
          cue.kind === 'knockout_fracture'
            ? i % 2 === 0
              ? 0xf97316
              : 0xd9533f
            : i % 2 === 0
              ? cue.accentHex
              : 0xfef3c7,
        );
        miracleBurstMesh.setColorAt(i, _color);
      }
      if (miracleBurstMesh.instanceColor) miracleBurstMesh.instanceColor.needsUpdate = true;

      if (cue.kind === 'knockout_fracture') {
        crisisTrauma = Math.max(crisisTrauma, 0.85);
      } else if (cue.kind === 'singularity_beam') {
        crisisTrauma = Math.max(crisisTrauma, 0.52);
      }
    };

    const focusOnPoint = (pt: FocusPointCue) => {
      if (tourActive) {
        tourActive = false;
        onTourEndRef.current?.();
      }
      _targetLook.set(pt.x, Math.max(-1.0, pt.y), pt.z);
      _targetPos.set(pt.x + 15.5, Math.max(11.5, pt.y + 13.0), pt.z + 15.5);
      targetCamZoom = 1.82;
      cameraTransitioning = true;
      selectionHalo.position.set(pt.x, Math.max(0.45, pt.y + 0.15), pt.z);
      selectionHalo.visible = true;
    };

    const clearSelectionHalo = () => {
      selectionHalo.visible = false;
    };

    const setFinaleTour = (active: boolean) => {
      tourActive = active;
      if (active) {
        selectionHalo.visible = false;
        tourStartMs = performance.now();
        lastTourStage = -1;
        lastTourSplitSent = -1;
        cameraTransitioning = false;
        onTourStageRef.current?.(0);
      }
    };

    let godVfxStartMs = -10000;
    let godVfxTool: Exclude<GodHandToolId, 'observe'> = 'bless';
    const godVfxTarget = new THREE.Vector3();
    let godCraterStartMs = -20000;

    const triggerGodHandVfx = (cue: GodHandTriggerCue) => {
      godVfxStartMs = performance.now();
      godVfxTool = cue.tool;
      godVfxTarget.set(cue.worldPos.x, Math.max(0.45, cue.worldPos.y), cue.worldPos.z);

      if (cue.tool === 'meteor') {
        godMeteorMat.color.setHex(0xff9f43);
        godMeteorMesh.visible = true;
        godShockRingMat.color.setHex(0xf97316);
        godImpactLight.color.setHex(0xff6b35);
        godImpactLight.position.set(godVfxTarget.x, godVfxTarget.y + 1.8, godVfxTarget.z);
        godCraterMesh.position.set(godVfxTarget.x, Math.max(0.22, godVfxTarget.y + 0.08), godVfxTarget.z);
        godCraterStartMs = performance.now() + 230;
        for (let i = 0; i < GOD_SPARK_COUNT; i++) {
          _color.setHex(i % 3 === 0 ? 0xff4d2e : i % 3 === 1 ? 0xffa94d : 0xfef08a);
          godSparkMesh.setColorAt(i, _color);
        }
        if (godSparkMesh.instanceColor) godSparkMesh.instanceColor.needsUpdate = true;
        crisisTrauma = Math.max(crisisTrauma, 0.78);
      } else if (cue.tool === 'bless') {
        godMeteorMesh.visible = false;
        godShockRingMat.color.setHex(0x5eead4);
        godImpactLight.color.setHex(0xfde68a);
        godImpactLight.position.set(godVfxTarget.x, godVfxTarget.y + 1.8, godVfxTarget.z);
        for (let i = 0; i < GOD_SPARK_COUNT; i++) {
          _color.setHex(i % 2 === 0 ? 0x5eead4 : 0xfde68a);
          godSparkMesh.setColorAt(i, _color);
        }
        if (godSparkMesh.instanceColor) godSparkMesh.instanceColor.needsUpdate = true;
      } else {
        // whisper sonar
        godMeteorMesh.visible = false;
        godShockRingMat.color.setHex(0x38bdf8);
        godImpactLight.color.setHex(0x38bdf8);
        godImpactLight.position.set(godVfxTarget.x, godVfxTarget.y + 1.5, godVfxTarget.z);
        for (let i = 0; i < GOD_SPARK_COUNT; i++) {
          _color.setHex(i % 2 === 0 ? 0x38bdf8 : 0xe0f2fe);
          godSparkMesh.setColorAt(i, _color);
        }
        if (godSparkMesh.instanceColor) godSparkMesh.instanceColor.needsUpdate = true;
      }
    };

    runtimeApiRef.current = {
      rebuildHalf,
      updateSplit,
      applyCameraPreset,
      triggerCrisisShake,
      triggerMiracle,
      triggerGodHandVfx,
      updateSurfaceMemories,
      projectAnchorsNow: () => emitProjectedPins(true),
      focusOnPoint,
      clearSelectionHalo,
      setFinaleTour,
    };

    // Throttled pointer raycast inspection + Direct 3D Click-to-Inspect Picking
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let lastHoverTs = 0;
    let lastHoverKey = '';
    let pointerDownX = 0;
    let pointerDownY = 0;

    const raycastSceneAtClient = (
      clientX: number,
      clientY: number,
    ): { hover: VoxelHoverInfo; clicked: ClickedSceneTarget } | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      // 1. Landmarks
      const landmarkRoots: THREE.Object3D[] = [
        ...earthHalf.landmarks.map((l) => l.group),
        ...mirrorHalf.landmarks.map((l) => l.group),
      ];
      const lmHits = raycaster.intersectObjects(landmarkRoots, true);
      for (const hit of lmHits) {
        const side = hit.object.userData.worldSide as 'earth0' | 'mirror' | undefined;
        const spec = hit.object.userData.landmarkSpec;
        if (!side || !spec) continue;
        const plane = side === 'earth0' ? earthClipPlane : mirrorClipPlane;
        if (plane.distanceToPoint(hit.point) < -0.02) continue;
        return {
          hover: {
            title: spec.name,
            subtitle: spec.subtitle,
            worldSide: side,
            isLandmark: true,
          },
          clicked: {
            id: `lm-${side}-${spec.id}`,
            title: spec.name,
            subtitle: spec.subtitle,
            layer: 'landmark',
            worldSide: side,
            isLandmark: true,
            isChaosMutant: Boolean(spec.isChaosMutant),
            worldPos: {
              x: spec.gridX - HALF_GRID + 0.5,
              y: spec.baseY + 1.2,
              z: spec.gridZ - HALF_GRID + 0.5,
            },
          },
        };
      }

      // 2. Moving Agents (ships, barges, trains, caravans, satellites)
      const agentTargets: THREE.Object3D[] = [];
      if (earthHalf.agentMesh) {
        earthHalf.agentMesh.userData.worldSide = 'earth0';
        earthHalf.agentMesh.userData.agents = earthHalf.agents;
        agentTargets.push(earthHalf.agentMesh);
      }
      if (mirrorHalf.agentMesh) {
        mirrorHalf.agentMesh.userData.worldSide = 'mirror';
        mirrorHalf.agentMesh.userData.agents = mirrorHalf.agents;
        agentTargets.push(mirrorHalf.agentMesh);
      }
      if (agentTargets.length > 0) {
        const aHits = raycaster.intersectObjects(agentTargets, false);
        for (const hit of aHits) {
          if (hit.instanceId === undefined) continue;
          const side = hit.object.userData.worldSide as 'earth0' | 'mirror' | undefined;
          const agents = hit.object.userData.agents as VoxelAgentTrack[] | undefined;
          if (!side || !agents) continue;
          const plane = side === 'earth0' ? earthClipPlane : mirrorClipPlane;
          if (plane.distanceToPoint(hit.point) < -0.02) continue;
          const ag = agents[hit.instanceId];
          if (!ag) continue;
          const agTitle =
            ag.kind === 'ocean_ship'
              ? '远洋风帆船队'
              : ag.kind === 'canal_barge'
                ? '内陆运河驳船'
                : ag.kind === 'rail_train'
                  ? '冷钢专线列车'
                  : ag.kind === 'orbital_satellite'
                    ? '近地轨道遥测星'
                    : ag.kind === 'data_pulse'
                      ? '城邦光纤数据流'
                      : ag.kind === 'meridian_orb'
                        ? '雪崖行气金光'
                        : '黄昏城邦商队';
          return {
            hover: {
              title: agTitle,
              subtitle: side === 'earth0' ? '0 号地球流动载体 · 点击聆听见闻' : '镜像世界流动载体 · 点击聆听见闻',
              worldSide: side,
              isLandmark: false,
            },
            clicked: {
              id: `agent-${side}-${hit.instanceId}`,
              title: agTitle,
              subtitle: '沿着当前时代路网/水系实时穿行的文明动脉',
              layer: 'agent',
              worldSide: side,
              isLandmark: false,
              agentKind: ag.kind,
              worldPos: { x: hit.point.x, y: hit.point.y, z: hit.point.z },
            },
          };
        }
      }

      // 3. Voxel Blocks (Buildings, Infra, Water, Terrain, Subterranean Strata)
      const blockTargets = [...earthHalf.blockMeshes, ...mirrorHalf.blockMeshes];
      const bHits = raycaster.intersectObjects(blockTargets, false);
      for (const hit of bHits) {
        if (hit.instanceId === undefined) continue;
        const side = hit.object.userData.worldSide as 'earth0' | 'mirror' | undefined;
        const blocks = hit.object.userData.blocks as VoxelBlock[] | undefined;
        if (!side || !blocks) continue;
        const plane = side === 'earth0' ? earthClipPlane : mirrorClipPlane;
        if (plane.distanceToPoint(hit.point) < -0.02) continue;
        const b = blocks[hit.instanceId];
        if (!b) continue;
        const sub =
          b.layer === 'strata'
            ? '浮空地质剖面矿脉层 · 敲除对应资源将直接掏空矿层'
            : side === 'earth0'
              ? '0 号现实地球对照剖面 · 点击聆听市民心声'
              : '当前镜像世界演化实体 · 点击聆听市民心声';
        const targetLayer = b.layer === 'foliage' ? 'terrain' : b.layer;
        return {
          hover: {
            title: b.label,
            subtitle: sub,
            worldSide: side,
            isLandmark: false,
          },
          clicked: {
            id: `blk-${side}-${b.layer}-${hit.instanceId}`,
            title: b.label,
            subtitle: sub,
            layer: targetLayer,
            worldSide: side,
            isLandmark: false,
            worldPos: { x: b.x, y: b.y + b.sy * 0.5, z: b.z },
          },
        };
      }

      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (isTitleTourRef.current) return;
      const dragDist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (dragDist > 6) return; // User was orbiting/panning, not clicking
      const hit = raycastSceneAtClient(e.clientX, e.clientY);
      const activeTool = godHandToolRef.current;

      if (activeTool !== 'observe') {
        const targetPos = hit
          ? hit.clicked.worldPos
          : { x: 0, y: 1.8, z: 0 };
        triggerGodHandVfx({
          seq: Date.now(),
          tool: activeTool,
          worldPos: targetPos,
        });
        onGodHandActionRef.current?.({
          tool: activeTool,
          worldPos: targetPos,
        });
        return;
      }

      if (hit) {
        selectionHalo.position.set(
          hit.clicked.worldPos.x,
          Math.max(0.45, hit.clicked.worldPos.y + 0.12),
          hit.clicked.worldPos.z,
        );
        selectionHalo.visible = true;
        onSelectRef.current?.(hit.clicked);
      } else {
        selectionHalo.visible = false;
        onSelectRef.current?.(null);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTs < 55) return;
      lastHoverTs = now;

      const hit = raycastSceneAtClient(e.clientX, e.clientY);
      if (hit) {
        const tool = godHandToolRef.current;
        const retColor =
          tool === 'meteor'
            ? 0xf97316
            : tool === 'bless'
              ? 0x5eead4
              : tool === 'whisper'
                ? 0x38bdf8
                : 0xe6b653;
        hoverReticleMat.color.setHex(retColor);
        hoverReticle.position.set(
          hit.clicked.worldPos.x,
          Math.max(0.32, hit.clicked.worldPos.y + 0.18),
          hit.clicked.worldPos.z,
        );
        hoverReticle.visible = !isTitleTourRef.current;

        const key = `${hit.clicked.id}`;
        if (key !== lastHoverKey) {
          lastHoverKey = key;
          onHoverRef.current?.(hit.hover);
          const pitchNorm = Math.max(0, Math.min(0.99, (hit.clicked.worldPos.y + 1.5) / 8.5));
          onHoverMusicalHintRef.current?.(pitchNorm);
        }
        return;
      }

      hoverReticle.visible = false;
      if (lastHoverKey !== '') {
        lastHoverKey = '';
        onHoverRef.current?.(null);
      }
    };

    const handlePointerLeave = () => {
      hoverReticle.visible = false;
      if (lastHoverKey !== '') {
        lastHoverKey = '';
        onHoverRef.current?.(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown, { passive: true });
    renderer.domElement.addEventListener('pointerup', handlePointerUp, { passive: true });
    renderer.domElement.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    // Project 3D coordinates of key Hero Landmarks & Chaos Mutant Mega-Structure to 2D screen pins
    let lastPinEmitTs = 0;
    const emitProjectedPins = (force = false) => {
      if (!onPinsRef.current) return;
      const now = performance.now();
      if (!force && now - lastPinEmitTs < 140) return;
      lastPinEmitTs = now;

      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;

      const activeHalf = currentSplitRatio >= 0.99 ? earthHalf : mirrorHalf;
      const pins: ProjectedLandmarkPin[] = [];
      for (const lm of activeHalf.landmarks) {
        const isCapital = lm.spec.id === 'hero-center';
        const isChaos = Boolean(lm.spec.isChaosMutant);
        if (!isCapital && !isChaos) continue;

        const wx = lm.spec.gridX - HALF_GRID + 0.5;
        const wz = lm.spec.gridZ - HALF_GRID + 0.5;
        // Skip mirror pins currently clipped away by Earth 0 curtain
        if (activeHalf === mirrorHalf && mirrorClipPlane.distanceToPoint(_projVec.set(wx, lm.spec.baseY + 2, wz)) < 0) {
          continue;
        }
        const topY = lm.spec.baseY + (isChaos ? 6.2 : 5.4) * Math.min(1.25, lm.spec.scale);
        _projVec.set(wx, topY, wz);
        _projVec.project(camera);

        const sx = (_projVec.x * 0.5 + 0.5) * w;
        const sy = (-_projVec.y * 0.5 + 0.5) * h;
        if (sx < 60 || sx > w - 60 || sy < 50 || sy > h - 180) continue;

        pins.push({
          id: lm.spec.id,
          label: lm.spec.name,
          sublabel: lm.spec.chaosTraitsTag ?? lm.spec.subtitle,
          x: Math.round(sx),
          y: Math.round(sy),
          isChaosMutant: isChaos,
          accentHex: `#${lm.spec.accentHex.toString(16).padStart(6, '0')}`,
        });
      }
      onPinsRef.current(pins);

      if (onAnchorsRef.current) {
        const anchors = worldAnchorsRef.current;
        const projMap: Record<string, ProjectedAnchorPos> = {};
        for (let i = 0; i < anchors.length; i++) {
          const a = anchors[i];
          _projVec.set(a.x, a.y, a.z);
          _projVec.project(camera);
          const sx = (_projVec.x * 0.5 + 0.5) * w;
          const sy = (-_projVec.y * 0.5 + 0.5) * h;
          const visible = sx > 48 && sx < w - 48 && sy > 52 && sy < h - 135;
          projMap[a.id] = { x: Math.round(sx), y: Math.round(sy), visible };
        }
        onAnchorsRef.current(projMap);
      }
    };

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        const asp = w / h;
        camera.left = (-FRUSTUM_SIZE * asp) / 2;
        camera.right = (FRUSTUM_SIZE * asp) / 2;
        camera.top = FRUSTUM_SIZE / 2;
        camera.bottom = -FRUSTUM_SIZE / 2;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        if (composer) {
          composer.setSize(w, h);
        }
        if (bloomPass) {
          bloomPass.setSize(w, h);
        }
        renderFrame();
        emitProjectedPins(true);
      }
    });
    resizeObserver.observe(container);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let prevTime = performance.now();
    let elapsed = 0;

    const afterDraw = (next: () => void) => {
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(next);
        return;
      }
      const gl = renderer.getContext();
      if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (disposed) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
              gl.deleteSync(sync);
              timerId = window.setTimeout(() => {
                if (!disposed) rafId = requestAnimationFrame(next);
              }, 80);
            } else {
              timerId = window.setTimeout(poll, 16);
            }
          };
          timerId = window.setTimeout(poll, 16);
          return;
        }
      }
      timerId = window.setTimeout(() => {
        if (!disposed) rafId = requestAnimationFrame(next);
      }, 80);
    };

    const animateHalf = (
      half: WorldHalfRuntime,
      dt: number,
      totalT: number,
      growthAge: number,
      applyGrowth: boolean,
      snapFinal: boolean,
    ) => {
      // 1. Landmark kinetic elements + Wave 3 emergent scale-in during morphogenesis
      for (const lm of half.landmarks) {
        if (applyGrowth) {
          const startAt = lm.spec.isChaosMutant ? 0.62 : 0.45;
          const p = Math.max(0, Math.min(1, (growthAge - startAt) / 0.72));
          const s = lm.spec.scale * Math.max(0.05, easeOutBack(p));
          lm.group.scale.setScalar(s);
        } else if (snapFinal || lm.group.scale.x !== lm.spec.scale) {
          lm.group.scale.setScalar(lm.spec.scale);
        }

        for (const sp of lm.spinners) {
          sp.obj.rotation[sp.axis] += sp.speed * dt;
        }
        for (const bb of lm.bobbers) {
          bb.obj.position.y = bb.baseY + Math.sin(totalT * bb.speed) * bb.amp;
        }
      }

      // 2. Living voxel agents
      if (half.agentMesh && half.agents.length > 0) {
        for (let i = 0; i < half.agents.length; i++) {
          const tr = half.agents[i];
          sampleTrackPoint(tr, totalT * tr.speed + tr.phase, _pos, _dir);
          if (tr.kind === 'ocean_ship' || tr.kind === 'canal_barge') {
            _pos.y += Math.sin(totalT * 2.8 + i * 1.7) * 0.05;
          } else if (tr.kind === 'meridian_orb') {
            _pos.y += Math.sin(totalT * 3.4 + i) * 0.25;
          }
          const yaw = Math.atan2(_dir.x, _dir.z);
          _quat.setFromAxisAngle(_up, yaw);
          _scale.set(tr.size[0], tr.size[1], tr.size[2]);
          _mat4.compose(_pos, _quat, _scale);
          half.agentMesh.setMatrixAt(i, _mat4);
        }
        half.agentMesh.instanceMatrix.needsUpdate = true;
      }

      // 3. Staged 3-Wave Architectural Growth Animation + guaranteed exact finalization snap
      if (applyGrowth || snapFinal) {
        for (const group of half.blockBaseData) {
          const { mesh, blocks, radii } = group;
          let touched = false;
          for (let i = 0; i < blocks.length; i++) {
            const b = blocks[i];
            if (b.layer === 'strata' || b.layer === 'water' || b.layer === 'terrain') continue;
            if (snapFinal) {
              _pos.set(b.x, b.y, b.z);
              _scale.set(b.sx ?? 1, b.sy, b.sz ?? 1);
            } else {
              const delay =
                b.layer === 'infra'
                  ? radii[i] * 0.018
                  : 0.16 + radii[i] * 0.032;
              const prog = Math.max(0, Math.min(1, (growthAge - delay) / 0.58));
              const eased = Math.max(0.06, easeOutBack(prog));
              const sy = b.sy * eased;
              // Anchor bottom of growing block so it rises smoothly upward from the ground!
              const bottomY = b.y - b.sy * 0.5;
              _pos.set(b.x, bottomY + sy * 0.5, b.z);
              _scale.set(b.sx ?? 1, sy, b.sz ?? 1);
            }
            if (b.rotY) _quat.setFromAxisAngle(_up, b.rotY);
            else _quat.identity();
            _mat4.compose(_pos, _quat, _scale);
            mesh.setMatrixAt(i, _mat4);
            touched = true;
          }
          if (touched) mesh.instanceMatrix.needsUpdate = true;
        }
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const rawDt = Math.max(0.001, (now - prevTime) / 1000);
      const dt = Math.min(0.05, rawDt);
      const wallDt = Math.min(0.45, rawDt);
      prevTime = now;
      elapsed += dt;

      // Smoothly interpolate Dynamic Era & Cultural Lighting Mood + Interactive Time-of-Day Cycle
      const mood = LIGHTING_MOODS[targetLightingMood];
      const tod = timeOfDayModeRef.current;
      const cyclePhase = tod === 'cycle' ? (Math.sin(elapsed * 0.17) + 1) * 0.5 : 0; // 0 = night/dusk, 1 = bright dawn
      const todExposureOffset =
        tod === 'dawn'
          ? 0.22
          : tod === 'midnight'
            ? -0.04
            : tod === 'cycle'
              ? -0.02 + cyclePhase * 0.24
              : 0.08;
      const todHemiBonus =
        tod === 'dawn'
          ? 0.24
          : tod === 'midnight'
            ? 0.04
            : tod === 'cycle'
              ? 0.06 + cyclePhase * 0.2
              : 0.12;
      const todSunMul =
        tod === 'dawn'
          ? 1.18
          : tod === 'midnight'
            ? 0.52
            : tod === 'cycle'
              ? 0.58 + cyclePhase * 0.62
              : 1.05;
      const todStarTarget =
        tod === 'dawn'
          ? 0.18
          : tod === 'midnight'
            ? 0.96
            : tod === 'cycle'
              ? 0.92 - cyclePhase * 0.7
              : mood.starOpacity;

      const lk = 1 - Math.exp(-4.2 * wallDt);
      _bgTarget.setHex(mood.bgHex);
      if (tod === 'dawn') _bgTarget.lerp(_color.setHex(0x1b273a), 0.42);
      else if (tod === 'midnight') _bgTarget.lerp(_color.setHex(0x050814), 0.55);
      else if (tod === 'cycle') _bgTarget.lerp(_color.setHex(0x1b273a), cyclePhase * 0.38);

      bgColor.lerp(_bgTarget, lk);
      fog.color.copy(bgColor);
      _skyTopTarget.setHex(mood.skyTop);
      if (tod === 'dawn') _skyTopTarget.lerp(_color.setHex(0x152b47), 0.5);
      else if (tod === 'midnight') _skyTopTarget.lerp(_color.setHex(0x02040b), 0.6);
      skyTopColor.lerp(_skyTopTarget, lk);
      _skyHorizonTarget.setHex(mood.skyHorizon);
      if (tod === 'dawn') _skyHorizonTarget.lerp(_color.setHex(0x8c593c), 0.45);
      else if (tod === 'midnight') _skyHorizonTarget.lerp(_color.setHex(0x121d38), 0.55);
      skyHorizonColor.lerp(_skyHorizonTarget, lk);
      starMat.opacity += (todStarTarget - starMat.opacity) * lk;
      starField.rotation.y += dt * 0.008;

      _sunColorTarget.setHex(mood.sunColor);
      if (tod === 'dawn') _sunColorTarget.lerp(_color.setHex(0xffe1b0), 0.45);
      else if (tod === 'midnight') _sunColorTarget.lerp(_color.setHex(0x7ca7e8), 0.65);
      keyLight.color.lerp(_sunColorTarget, lk);
      keyLight.intensity += (mood.sunIntensity * todSunMul - keyLight.intensity) * lk;

      if (tod === 'cycle') {
        const sunAng = elapsed * 0.17;
        _sunPosTarget.set(Math.cos(sunAng) * 34, 10 + Math.abs(Math.sin(sunAng)) * 14, Math.sin(sunAng) * 26);
      } else if (tod === 'dawn') {
        _sunPosTarget.set(28, 22, 22);
      } else if (tod === 'midnight') {
        _sunPosTarget.set(-24, 18, 22);
      } else {
        _sunPosTarget.set(...mood.sunPos);
      }
      keyLight.position.lerp(_sunPosTarget, lk);
      _hemiSkyTarget.setHex(mood.hemiSky);
      hemiLight.color.lerp(_hemiSkyTarget, lk);
      _hemiGroundTarget.setHex(mood.hemiGround);
      hemiLight.groundColor.lerp(_hemiGroundTarget, lk);
      hemiLight.intensity += (mood.hemiIntensity + todHemiBonus - hemiLight.intensity) * lk;
      _rimColorTarget.setHex(mood.rimColor);
      rimLight.color.lerp(_rimColorTarget, lk);
      rimLight.intensity += (mood.rimIntensity + 0.08 - rimLight.intensity) * lk;
      renderer.toneMappingExposure += (mood.exposure + todExposureOffset - renderer.toneMappingExposure) * lk;

      // Boost miniature building windows at Dusk/Midnight so city glitters like a jewel box
      const mirrorFacadeMat = mirrorMaterials.buckets.facade as THREE.MeshStandardMaterial;
      const targetWindowEmissive =
        tod === 'midnight'
          ? 1.65
          : tod === 'dawn'
            ? 0.55
            : tod === 'cycle'
              ? 1.55 - cyclePhase * 0.95
              : 1.25;
      mirrorFacadeMat.emissiveIntensity += (targetWindowEmissive - mirrorFacadeMat.emissiveIntensity) * lk;

      // Living beacon & chaos anomaly light breathing
      capitalGlowLight.intensity = 5.4 + Math.sin(elapsed * 2.1) * 1.15;
      if (hasActiveChaosLight) {
        chaosGlowLight.intensity = 8.2 + Math.sin(elapsed * 3.8) * 2.4;
      }

      // Gentle breathing on 3D Selection Halo & Hover Reticle
      if (selectionHalo.visible) {
        const hs = 1.0 + Math.sin(elapsed * 4.2) * 0.12;
        selectionHalo.scale.setScalar(hs);
        selectionHalo.rotation.z = elapsed * 0.65;
      }
      if (hoverReticle.visible) {
        hoverReticle.scale.setScalar(1.0 + Math.sin(elapsed * 6.0) * 0.08);
        hoverReticle.rotation.z = -elapsed * 1.1;
      }

      // Advance Tactile 3D God-Hand VFX (Meteor Descent + Explosion / Blessing Fireflies / Whisper Sonar)
      const gvAge = (now - godVfxStartMs) / 1000;
      if (gvAge >= 0 && gvAge < 1.9) {
        if (godVfxTool === 'meteor') {
          const descentDur = 0.24;
          if (gvAge < descentDur) {
            const p = gvAge / descentDur;
            godMeteorMesh.visible = true;
            godMeteorMesh.position.set(
              godVfxTarget.x + (1 - p) * 6.5,
              godVfxTarget.y + 0.4 + (1 - p) * 17.5,
              godVfxTarget.z - (1 - p) * 4.2,
            );
            godMeteorMesh.scale.setScalar(0.85 + p * 0.5);
            godImpactLight.intensity = p * 9.0;
            godShockRing.visible = false;
            godSparkMesh.visible = false;
          } else {
            godMeteorMesh.visible = false;
            const ep = Math.min(1, (gvAge - descentDur) / 1.35);
            godImpactLight.intensity = Math.max(0, (1 - ep * 1.4) * 16.0);
            godShockRing.visible = ep < 0.92;
            godShockRing.position.set(godVfxTarget.x, godVfxTarget.y + 0.28, godVfxTarget.z);
            godShockRing.scale.setScalar(0.6 + ep * 11.5);
            godShockRingMat.opacity = (1 - ep) * 0.92;

            godSparkMesh.visible = ep < 0.96;
            for (let i = 0; i < GOD_SPARK_COUNT; i++) {
              const dx = godSparkSeeds[i * 4 + 0];
              const dz = godSparkSeeds[i * 4 + 1];
              const rSpd = godSparkSeeds[i * 4 + 2];
              const vSpd = godSparkSeeds[i * 4 + 3];
              const bx = godVfxTarget.x + dx * rSpd * ep * 1.5;
              const bz = godVfxTarget.z + dz * rSpd * ep * 1.5;
              const by = Math.max(0.25, godVfxTarget.y + 0.3 + vSpd * ep - 6.6 * ep * ep);
              const sz = Math.max(0.01, (1 - ep) * 0.32);
              _pos.set(bx, by, bz);
              _quat.setFromAxisAngle(_up, elapsed * 7 + i);
              _scale.setScalar(sz);
              _mat4.compose(_pos, _quat, _scale);
              godSparkMesh.setMatrixAt(i, _mat4);
            }
            godSparkMesh.instanceMatrix.needsUpdate = true;
          }
        } else if (godVfxTool === 'bless') {
          const bp = Math.min(1, gvAge / 1.65);
          godImpactLight.intensity = Math.sin(bp * Math.PI) * 10.5;
          godShockRing.visible = bp < 0.85;
          godShockRing.position.set(godVfxTarget.x, godVfxTarget.y + 0.3 + bp * 1.8, godVfxTarget.z);
          godShockRing.scale.setScalar(0.6 + bp * 7.8);
          godShockRingMat.opacity = (1 - bp) * 0.78;

          godSparkMesh.visible = bp < 0.98;
          for (let i = 0; i < GOD_SPARK_COUNT; i++) {
            const baseAng = (i / GOD_SPARK_COUNT) * Math.PI * 2;
            const spiralAng = baseAng + bp * 4.5;
            const rad = 0.5 + (i % 5) * 0.55 + bp * 2.1;
            const bx = godVfxTarget.x + Math.cos(spiralAng) * rad;
            const bz = godVfxTarget.z + Math.sin(spiralAng) * rad;
            const by = godVfxTarget.y + 0.4 + bp * (4.2 + (i % 4) * 1.4);
            const sz = Math.max(0.01, Math.sin(bp * Math.PI) * 0.24);
            _pos.set(bx, by, bz);
            _quat.setFromAxisAngle(_up, elapsed * 4 + i);
            _scale.set(sz, sz * 1.6, sz);
            _mat4.compose(_pos, _quat, _scale);
            godSparkMesh.setMatrixAt(i, _mat4);
          }
          godSparkMesh.instanceMatrix.needsUpdate = true;
        } else {
          // Whisper Sonar wide sweeping wave
          const sp = Math.min(1, gvAge / 1.6);
          godImpactLight.intensity = Math.sin(sp * Math.PI) * 6.5;
          godShockRing.visible = sp < 0.98;
          godShockRing.position.set(godVfxTarget.x, godVfxTarget.y + 0.5, godVfxTarget.z);
          godShockRing.scale.setScalar(0.8 + sp * 22.0);
          godShockRingMat.opacity = (1 - sp) * 0.82;
          godSparkMesh.visible = false;
        }
      } else {
        if (godMeteorMesh.visible) godMeteorMesh.visible = false;
        if (godShockRing.visible) godShockRing.visible = false;
        if (godSparkMesh.visible) godSparkMesh.visible = false;
        if (godImpactLight.intensity > 0.01) godImpactLight.intensity = 0;
      }

      // Gently fade persistent meteor scorch mark over 7s
      const craterAge = (now - godCraterStartMs) / 1000;
      if (craterAge >= 0 && craterAge < 7.0) {
        godCraterMesh.visible = true;
        godCraterMat.opacity = Math.max(0, (1 - craterAge / 7.0) * 0.62);
      } else if (godCraterMesh.visible) {
        godCraterMesh.visible = false;
      }

      // Subtle living pulse on 3D kindness / kintsugi memory beacons
      for (let i = 0; i < memBeaconMeshes.length; i++) {
        const bm = memBeaconMeshes[i];
        bm.rotation.y = elapsed * 1.4 + i * 0.9;
        bm.position.y = (bm.userData.baseY as number) + Math.sin(elapsed * 2.2 + i) * 0.14;
      }

      // Drift ambient sky clouds smoothly around the floating island rim
      for (let i = 0; i < rimCloudMeshes.length; i++) {
        const ang = (i / rimCloudMeshes.length) * Math.PI * 2 + elapsed * 0.022;
        const rad = 17.5 + Math.sin(elapsed * 0.2 + i) * 1.2;
        rimCloudMeshes[i].position.set(
          Math.cos(ang) * rad,
          -1.2 + (i % 3) * 1.35 + Math.sin(elapsed * 0.4 + i) * 0.25,
          Math.sin(ang) * rad,
        );
      }

      // Advance wall-clock 1.65s staged morphogenesis growth + golden expanding pulse ring
      const growthAge = (now - growthStartMs) / 1000;
      const growthActive = growthAge < GROWTH_DURATION;
      let snapFinal = false;
      if (growthActive) {
        const rp = Math.min(1, growthAge / 1.15);
        pulseRing.visible = rp < 1;
        pulseRing.scale.setScalar(1 + rp * 16.5);
        pulseRingMat.opacity = (1 - rp) * 0.72;
      } else {
        if (pulseRing.visible && (now - miracleStartMs) / 1000 > 1.4) {
          pulseRing.visible = false;
        }
        if (growthPendingFinalize) {
          snapFinal = true;
          growthPendingFinalize = false;
        }
      }

      // Advance Divine Miracle VFX (Celestial Light Pillar + Fracture Shockwave + Burst Debris)
      const miracleAge = (now - miracleStartMs) / 1000;
      if (miracleAge < 1.45) {
        const mp = miracleAge / 1.45;
        const cPad = mirrorHalf.world?.topology.centerPad ?? { gx: 14, gz: 14 };
        const mcx = cPad.gx - HALF_GRID + 0.5;
        const mcz = cPad.gz - HALF_GRID + 0.5;

        if (activeMiracleKind === 'singularity_beam') {
          miracleBeamMesh.visible = true;
          const beamWidth = Math.max(0.08, 1.35 - mp * 1.15);
          miracleBeamMesh.scale.set(beamWidth, 1, beamWidth);
          miracleBeamMat.opacity = Math.sin(mp * Math.PI) * 0.62;
        } else {
          miracleBeamMesh.visible = false;
        }

        if (activeMiracleKind !== 'epoch_bloom') {
          miracleInnerRing.visible = mp < 0.88;
          miracleInnerRing.scale.setScalar(0.8 + mp * 12.5);
          miracleInnerRingMat.opacity = (1 - mp) * 0.85;

          miracleBurstMesh.visible = true;
          const isUpwardBeam = activeMiracleKind === 'singularity_beam';
          for (let i = 0; i < MIRACLE_BURST_COUNT; i++) {
            const dx = burstSeeds[i * 4 + 0];
            const dz = burstSeeds[i * 4 + 1];
            const rSpd = burstSeeds[i * 4 + 2];
            const vSpd = burstSeeds[i * 4 + 3];
            const bx = mcx + dx * rSpd * mp * (isUpwardBeam ? 0.55 : 1.15);
            const bz = mcz + dz * rSpd * mp * (isUpwardBeam ? 0.55 : 1.15);
            const by = isUpwardBeam
              ? 1.5 + vSpd * mp * 2.2
              : Math.max(0.4, 2.2 + vSpd * mp - 6.8 * mp * mp);
            const s = Math.max(0.01, (1 - mp) * (isUpwardBeam ? 0.24 : 0.34));
            _pos.set(bx, by, bz);
            _quat.setFromAxisAngle(_up, elapsed * 5 + i);
            _scale.set(s, s * (isUpwardBeam ? 2.4 : 1.0), s);
            _mat4.compose(_pos, _quat, _scale);
            miracleBurstMesh.setMatrixAt(i, _mat4);
          }
          miracleBurstMesh.instanceMatrix.needsUpdate = true;
        }
      } else {
        if (miracleBeamMesh.visible) miracleBeamMesh.visible = false;
        if (miracleInnerRing.visible) miracleInnerRing.visible = false;
        if (miracleBurstMesh.visible) miracleBurstMesh.visible = false;
      }

      // 4-Stage Choreographed Cinematic Finale Tour OR Title Orbit OR Preset Glide
      if (tourActive) {
        const tTour = (now - tourStartMs) / 1000;
        const cPad = mirrorHalf.world?.topology.centerPad ?? { gx: 14, gz: 14 };
        const capX = cPad.gx - HALF_GRID + 0.5;
        const capZ = cPad.gz - HALF_GRID + 0.5;
        const chaosLm = mirrorHalf.world?.landmarks.find((l) => l.isChaosMutant);
        const nePad = mirrorHalf.world?.topology.nePad ?? { gx: 20, gz: 7 };
        const featX = chaosLm ? chaosLm.gridX - HALF_GRID + 0.5 : nePad.gx - HALF_GRID + 0.5;
        const featZ = chaosLm ? chaosLm.gridZ - HALF_GRID + 0.5 : nePad.gz - HALF_GRID + 0.5;

        let stageIdx = 0;
        let desiredZoom = 1.05;
        if (tTour < 4.2) {
          stageIdx = 0;
          const a = Math.PI * 0.2 + (tTour / 4.2) * 0.85;
          _targetPos.set(Math.cos(a) * 34, 23.5, Math.sin(a) * 34);
          _targetLook.set(0, -0.6, 0);
          desiredZoom = 1.04;
        } else if (tTour < 8.4) {
          stageIdx = 1;
          const p = (tTour - 4.2) / 4.2;
          const a = Math.PI * 0.35 + p * 0.9;
          _targetPos.set(capX + Math.cos(a) * 19, 13.5, capZ + Math.sin(a) * 19);
          _targetLook.set(capX, 2.2, capZ);
          desiredZoom = 1.54;
        } else if (tTour < 12.6) {
          stageIdx = 2;
          const p = (tTour - 8.4) / 4.2;
          const a = -Math.PI * 0.25 + p * 0.95;
          _targetPos.set(featX + Math.cos(a) * 18, 12.8, featZ + Math.sin(a) * 18);
          _targetLook.set(featX, 2.0, featZ);
          desiredZoom = 1.6;
        } else if (tTour < 18.0) {
          stageIdx = 3;
          const p = (tTour - 12.6) / 5.4;
          const a = Math.PI * 0.26 - p * 0.36;
          _targetPos.set(Math.cos(a) * 33, 21.5, Math.sin(a) * 33);
          _targetLook.set(0, -1.0, 0);
          desiredZoom = 1.06;
          // Animated Earth-0 Mirror Curtain sweep: 0 -> 1 -> 0.5
          const splitSweep =
            p < 0.55 ? p / 0.55 : 1.0 - ((p - 0.55) / 0.45) * 0.5;
          const clampedSplit = Math.max(0, Math.min(1, splitSweep));
          updateSplit(clampedSplit);
          if (Math.abs(clampedSplit - lastTourSplitSent) > 0.025) {
            lastTourSplitSent = clampedSplit;
            onTourSplitRef.current?.(clampedSplit);
          }
        } else {
          tourActive = false;
          updateSplit(0.5);
          onTourSplitRef.current?.(0.5);
          onTourEndRef.current?.();
        }

        if (tourActive) {
          if (stageIdx !== lastTourStage) {
            lastTourStage = stageIdx;
            onTourStageRef.current?.(stageIdx);
          }
          const tk = 1 - Math.exp(-3.4 * wallDt);
          camera.position.lerp(_targetPos, tk);
          controls.target.lerp(_targetLook, tk);
          camera.zoom += (desiredZoom - camera.zoom) * tk;
          camera.updateProjectionMatrix();
        }
      } else if (isTitleTourRef.current && !isSoftwareGl) {
        const orbitAngle = Math.PI * 0.25 + elapsed * 0.075;
        const radius = 38.5;
        camera.position.set(
          Math.cos(orbitAngle) * radius,
          22.8 + Math.sin(elapsed * 0.25) * 1.2,
          Math.sin(orbitAngle) * radius,
        );
        controls.target.set(-3.2, -0.8, 0.8);
        camera.zoom = 1.06;
        camera.updateProjectionMatrix();
      } else if (cameraTransitioning) {
        const k = 1 - Math.exp(-7.0 * wallDt);
        camera.position.lerp(_targetPos, k);
        controls.target.lerp(_targetLook, k);
        camera.zoom += (targetCamZoom - camera.zoom) * k;
        camera.updateProjectionMatrix();
        if (
          camera.position.distanceTo(_targetPos) < 0.04 &&
          controls.target.distanceTo(_targetLook) < 0.02 &&
          Math.abs(camera.zoom - targetCamZoom) < 0.005
        ) {
          camera.position.copy(_targetPos);
          controls.target.copy(_targetLook);
          camera.zoom = targetCamZoom;
          camera.updateProjectionMatrix();
          cameraTransitioning = false;
        }
      }

      // Subtle trauma camera shake on crisis / crossroads / chaos shock
      let shakeOffsetX = 0;
      let shakeOffsetY = 0;
      if (crisisTrauma > 0.005) {
        const mag = crisisTrauma * crisisTrauma * 0.65;
        shakeOffsetX = Math.sin(elapsed * 47.0) * mag;
        shakeOffsetY = Math.cos(elapsed * 53.0) * mag * 0.7;
        camera.position.x += shakeOffsetX;
        camera.position.y += shakeOffsetY;
        crisisTrauma = Math.max(0, crisisTrauma - wallDt * 1.75);
      }

      controls.update();

      if (shakeOffsetX !== 0 || shakeOffsetY !== 0) {
        camera.position.x -= shakeOffsetX;
        camera.position.y -= shakeOffsetY;
      }

      animateHalf(earthHalf, dt, elapsed, GROWTH_DURATION + 1, false, false);
      animateHalf(mirrorHalf, dt, elapsed, growthAge, growthActive, snapFinal);

      // Animate corner waterfall
      const wfOrigin = mirrorHalf.world?.waterfallPos ?? { x: 13.5, y: 0.3, z: 6.5 };
      for (let i = 0; i < WATERFALL_COUNT; i++) {
        const phase = (wfSeeds[i * 4 + 0] + elapsed * wfSeeds[i * 4 + 3] * 0.45) % 1;
        const zOff = wfSeeds[i * 4 + 1];
        const sz = wfSeeds[i * 4 + 2];
        const fallY = wfOrigin.y - phase * phase * 4.75;
        const outX = wfOrigin.x + 0.42 + phase * 0.92;
        _pos.set(outX, fallY, wfOrigin.z + zOff);
        _quat.setFromAxisAngle(_up, elapsed * 1.2 + i);
        const fadeScale = phase > 0.86 ? (1 - phase) / 0.14 : 1;
        _scale.set(sz * fadeScale, sz * (1.1 + phase * 0.9) * fadeScale, sz * fadeScale);
        _mat4.compose(_pos, _quat, _scale);
        waterfallMesh.setMatrixAt(i, _mat4);
      }
      waterfallMesh.instanceMatrix.needsUpdate = true;

      // Animate Live Environmental Phenomena
      if (seaFogBankGroup.visible) {
        for (let i = 0; i < fogBankMeshes.length; i++) {
          const ang = (i / fogBankMeshes.length) * Math.PI * 2 + elapsed * 0.045 * (i % 2 === 0 ? 1 : -1);
          const rad = 10.6 + Math.sin(elapsed * 0.35 + i) * 1.3;
          fogBankMeshes[i].position.set(
            Math.cos(ang) * rad,
            0.78 + Math.sin(elapsed * 0.5 + i) * 0.18,
            Math.sin(ang) * rad,
          );
          fogBankMeshes[i].rotation.z = elapsed * 0.05 + i;
        }
      }

      if (emberMesh.visible) {
        for (let i = 0; i < EMBER_COUNT; i++) {
          const bx = emberSeeds[i * 4 + 0];
          const bz = emberSeeds[i * 4 + 1];
          const p = (emberSeeds[i * 4 + 2] + elapsed * 0.24) % 1;
          const sz = emberSeeds[i * 4 + 3] * Math.sin(p * Math.PI);
          _pos.set(
            bx + Math.sin(elapsed * 1.8 + i) * 0.8,
            0.8 + p * 8.2,
            bz + Math.cos(elapsed * 1.5 + i) * 0.8,
          );
          _quat.setFromAxisAngle(_up, elapsed * 3.0 + i);
          _scale.setScalar(Math.max(0.01, sz));
          _mat4.compose(_pos, _quat, _scale);
          emberMesh.setMatrixAt(i, _mat4);
        }
        emberMesh.instanceMatrix.needsUpdate = true;
      }

      if (auroraGroup.visible) {
        for (let i = 0; i < auroraPlanes.length; i++) {
          auroraPlanes[i].position.y = 7.4 + Math.sin(elapsed * 0.7 + i * 1.6) * 0.55;
        }
        auroraMat.opacity =
          Math.min(0.62, 0.18 + activePhenomena.maglevAurora * 0.42) *
          (0.84 + Math.sin(elapsed * 1.3) * 0.16);
      }

      if (searchlightGroup.visible) {
        searchlightPivots[0].rotation.y = Math.sin(elapsed * 0.55) * 1.15;
        searchlightPivots[1].rotation.y = Math.PI + Math.cos(elapsed * 0.48) * 1.1;
      }

      if (lanternMesh.visible) {
        for (let i = 0; i < LANTERN_COUNT; i++) {
          const bx = lanternSeeds[i * 4 + 0];
          const bz = lanternSeeds[i * 4 + 1];
          const p = (lanternSeeds[i * 4 + 2] + elapsed * 0.055) % 1;
          const sz = lanternSeeds[i * 4 + 3] * (0.4 + Math.sin(p * Math.PI) * 0.75);
          _pos.set(
            bx + Math.sin(elapsed * 0.65 + i) * 0.55,
            2.2 + p * 7.8,
            bz + Math.cos(elapsed * 0.58 + i) * 0.55,
          );
          _quat.identity();
          _scale.set(sz * 0.9, sz * 1.35, sz * 0.9);
          _mat4.compose(_pos, _quat, _scale);
          lanternMesh.setMatrixAt(i, _mat4);
        }
        lanternMesh.instanceMatrix.needsUpdate = true;
      }

      // Animate atmosphere particles
      if (atmoMesh.visible && mirrorHalf.world) {
        const isSmoke =
          mirrorHalf.world.atmosphere.smokeIntensity >= mirrorHalf.world.atmosphere.sporeIntensity;
        for (let i = 0; i < ATMO_COUNT; i++) {
          const baseX = atmoSeeds[i * 4 + 0];
          const baseZ = atmoSeeds[i * 4 + 1];
          const p = (atmoSeeds[i * 4 + 2] + elapsed * (isSmoke ? 0.14 : 0.09)) % 1;
          const sz =
            atmoSeeds[i * 4 + 3] * (isSmoke ? 0.9 + p * 1.5 : 0.75 + Math.sin(p * Math.PI) * 0.55);
          if (isSmoke) {
            _pos.set(2.5 + baseX * 0.6 + p * 1.8, 2.2 + p * 6.0, -2.5 + baseZ * 0.6 + p * 0.8);
          } else {
            _pos.set(baseX, 1.8 + p * 6.6, baseZ);
          }
          _quat.setFromAxisAngle(_up, elapsed * 0.8 + i);
          const edgeFade = Math.sin(p * Math.PI);
          _scale.setScalar(Math.max(0.01, sz * edgeFade));
          _mat4.compose(_pos, _quat, _scale);
          atmoMesh.setMatrixAt(i, _mat4);
        }
        atmoMesh.instanceMatrix.needsUpdate = true;
      }

      textures.waterBump.offset.x = (elapsed * 0.04) % 1;
      textures.waterBump.offset.y = (elapsed * 0.025) % 1;

      renderFrame();
      emitProjectedPins(false);
      afterDraw(tick);
    };

    // Immediate synchronous first-frame render & initial pin projection
    animateHalf(earthHalf, 0.016, 0, GROWTH_DURATION + 1, false, false);
    animateHalf(mirrorHalf, 0.016, 0, GROWTH_DURATION + 1, false, false);
    renderFrame();
    emitProjectedPins(true);
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      runtimeApiRef.current = null;

      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();

      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      clearHalf(earthHalf);
      clearHalf(mirrorHalf);
      earthHalf.agentMaterial.dispose();
      mirrorHalf.agentMaterial.dispose();
      earthHalf.seaFogMesh.geometry.dispose();
      (earthHalf.seaFogMesh.material as THREE.Material).dispose();
      mirrorHalf.seaFogMesh.geometry.dispose();
      (mirrorHalf.seaFogMesh.material as THREE.Material).dispose();

      earthMaterials.dispose();
      mirrorMaterials.dispose();
      curtain.dispose();
      pulseRingGeo.dispose();
      pulseRingMat.dispose();
      miracleBeamGeo.dispose();
      miracleBeamMat.dispose();
      miracleInnerRingGeo.dispose();
      miracleInnerRingMat.dispose();
      selectionHaloGeo.dispose();
      selectionHaloMat.dispose();
      hoverReticleGeo.dispose();
      hoverReticleMat.dispose();
      godMeteorGeo.dispose();
      godMeteorMat.dispose();
      godShockRingGeo.dispose();
      godShockRingMat.dispose();
      godCraterGeo.dispose();
      godCraterMat.dispose();
      godSparkGeo.dispose();
      godSparkMat.dispose();
      godSparkMesh.dispose();
      rimCloudGeo.dispose();
      rimCloudMat.dispose();
      miracleBurstMesh.dispose();
      miracleBurstMat.dispose();
      fogBankGeo.dispose();
      fogBankMat.dispose();
      softMistTex.dispose();
      emberMesh.dispose();
      emberMat.dispose();
      auroraPlaneGeo.dispose();
      auroraMat.dispose();
      auroraTex.dispose();
      beamConeGeo.dispose();
      beamConeMat.dispose();
      lanternMesh.dispose();
      lanternMat.dispose();
      archKit.dispose();
      agentGeo.dispose();
      shadowDiscGeo.dispose();
      shadowDiscMat.dispose();
      compassRingGeo.dispose();
      compassRingMat.dispose();
      waterfallMesh.dispose();
      waterfallMat.dispose();
      atmoMesh.dispose();
      atmoMat.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      composer?.dispose();
      bloomPass?.dispose();
      textures.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    runtimeApiRef.current?.rebuildHalf('earth0', earth0World, false);
  }, [earth0World]);

  useEffect(() => {
    runtimeApiRef.current?.rebuildHalf('mirror', mirrorWorld, pulseKey > 0);
  }, [mirrorWorld, pulseKey]);

  useEffect(() => {
    runtimeApiRef.current?.updateSplit(splitRatio);
  }, [splitRatio]);

  useEffect(() => {
    if (cameraPresetTrigger === 0) return;
    runtimeApiRef.current?.applyCameraPreset(cameraPreset);
  }, [cameraPreset, cameraPresetTrigger]);

  useEffect(() => {
    if (!isTitleTour && !finaleTourActiveRef.current) {
      runtimeApiRef.current?.applyCameraPreset(cameraPreset);
    }
  }, [isTitleTour, cameraPreset]);

  useEffect(() => {
    if (crisisShakeKey === 0) return;
    runtimeApiRef.current?.triggerCrisisShake();
  }, [crisisShakeKey]);

  useEffect(() => {
    if (!miracleCue || miracleCue.seq === 0) return;
    runtimeApiRef.current?.triggerMiracle(miracleCue);
  }, [miracleCue]);

  useEffect(() => {
    if (!godHandCue || godHandCue.seq === 0) return;
    runtimeApiRef.current?.triggerGodHandVfx(godHandCue);
  }, [godHandCue]);

  useEffect(() => {
    runtimeApiRef.current?.projectAnchorsNow();
  }, [worldAnchors]);

  useEffect(() => {
    runtimeApiRef.current?.updateSurfaceMemories(surfaceMemories, kindnessRegime);
  }, [surfaceMemories, kindnessRegime]);

  useEffect(() => {
    if (!focusPoint || focusPoint.seq === 0) return;
    runtimeApiRef.current?.focusOnPoint(focusPoint);
  }, [focusPoint]);

  useEffect(() => {
    if (!hasSelection) {
      runtimeApiRef.current?.clearSelectionHalo();
    }
  }, [hasSelection]);

  useEffect(() => {
    runtimeApiRef.current?.setFinaleTour(finaleTourActive);
  }, [finaleTourActive]);

  const cursorClass =
    godHandTool === 'observe'
      ? 'cursor-grab active:cursor-grabbing'
      : 'cursor-crosshair';

  return (
    <div
      ref={mountRef}
      data-testid="voxel-diorama-canvas"
      className={`relative w-full h-full ${cursorClass}`}
    />
  );
}
