import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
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
import {
  HALF_GRID,
  splitRatioToWorldX,
  type LightingMoodId,
  type VoxelAgentTrack,
  type VoxelBlock,
  type VoxelWorldModel,
} from './voxelWorldBuilder';

export type CameraPresetId = 'isometric' | 'detail' | 'topdown' | 'strata';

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

interface VoxelDioramaCanvasProps {
  earth0World: VoxelWorldModel;
  mirrorWorld: VoxelWorldModel;
  splitRatio: number; // 0 = 100% Mirror World, 0.5 = 50/50 split, 1 = 100% Earth 0
  cameraPreset: CameraPresetId;
  cameraPresetTrigger: number;
  pulseKey: number;
  onHoverInfo?: (info: VoxelHoverInfo | null) => void;
  onProjectedPins?: (pins: ProjectedLandmarkPin[]) => void;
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

const LIGHTING_MOODS: Record<LightingMoodId, LightingMoodSpec> = {
  dawn_kiln: {
    bgHex: 0xede5d7,
    sunColor: 0xffebd0,
    sunIntensity: 2.55,
    sunPos: [32, 24, 18],
    hemiSky: 0xd9e8f5,
    hemiGround: 0xa68560,
    hemiIntensity: 0.72,
    rimColor: 0xc2daf2,
    rimIntensity: 0.65,
    exposure: 1.04,
  },
  bright_maritime: {
    bgHex: 0xeae6dc,
    sunColor: 0xfff6e5,
    sunIntensity: 2.85,
    sunPos: [28, 26, 20],
    hemiSky: 0xd4eaf8,
    hemiGround: 0x8f7c60,
    hemiIntensity: 0.62,
    rimColor: 0xb0d4f0,
    rimIntensity: 0.72,
    exposure: 1.04,
  },
  amber_foundry: {
    bgHex: 0xe5d4bc,
    sunColor: 0xffd299,
    sunIntensity: 3.1,
    sunPos: [36, 17, 13],
    hemiSky: 0xd0d0db,
    hemiGround: 0x7e5b3d,
    hemiIntensity: 0.52,
    rimColor: 0xaac4e2,
    rimIntensity: 0.78,
    exposure: 1.01,
  },
  twilight_cyber: {
    bgHex: 0xcfd7e4,
    sunColor: 0xffe0ba,
    sunIntensity: 2.65,
    sunPos: [32, 18, 18],
    hemiSky: 0xb4ccf0,
    hemiGround: 0x616270,
    hemiIntensity: 0.54,
    rimColor: 0x82b8f0,
    rimIntensity: 0.98,
    exposure: 1.03,
  },
  gallery_quantum: {
    bgHex: 0xe6e2d8,
    sunColor: 0xfff0d4,
    sunIntensity: 2.95,
    sunPos: [30, 24, 18],
    hemiSky: 0xcfe4f5,
    hemiGround: 0x7d705c,
    hemiIntensity: 0.56,
    rimColor: 0xa2cef0,
    rimIntensity: 0.82,
    exposure: 1.03,
  },
  chiaroscuro_bronze: {
    bgHex: 0xd1c9ba,
    sunColor: 0xffdca8,
    sunIntensity: 3.2,
    sunPos: [36, 16, 14],
    hemiSky: 0xbecad8,
    hemiGround: 0x625341,
    hemiIntensity: 0.45,
    rimColor: 0xa0bedd,
    rimIntensity: 0.9,
    exposure: 1.0,
  },
  obsidian_crimson: {
    bgHex: 0xc8c0b8,
    sunColor: 0xffc69e,
    sunIntensity: 3.05,
    sunPos: [36, 15, 12],
    hemiSky: 0xb2b8c7,
    hemiGround: 0x573b33,
    hemiIntensity: 0.44,
    rimColor: 0xe2987e,
    rimIntensity: 0.92,
    exposure: 0.99,
  },
  celestial_azure: {
    bgHex: 0xe0ebf0,
    sunColor: 0xfff8eb,
    sunIntensity: 3.0,
    sunPos: [26, 28, 22],
    hemiSky: 0xc2e6fc,
    hemiGround: 0x7b8f9c,
    hemiIntensity: 0.68,
    rimColor: 0x8ad8f8,
    rimIntensity: 0.95,
    exposure: 1.05,
  },
  sacred_ivory: {
    bgHex: 0xefe9da,
    sunColor: 0xfff2cc,
    sunIntensity: 3.1,
    sunPos: [28, 26, 18],
    hemiSky: 0xf7ebd2,
    hemiGround: 0x9c8763,
    hemiIntensity: 0.66,
    rimColor: 0xf0d592,
    rimIntensity: 0.85,
    exposure: 1.04,
  },
  jade_astral: {
    bgHex: 0xdde7e1,
    sunColor: 0xfff4dd,
    sunIntensity: 2.8,
    sunPos: [30, 24, 20],
    hemiSky: 0xc4e8df,
    hemiGround: 0x6f8070,
    hemiIntensity: 0.64,
    rimColor: 0x8ad4c4,
    rimIntensity: 0.82,
    exposure: 1.03,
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

export function VoxelDioramaCanvas({
  earth0World,
  mirrorWorld,
  splitRatio,
  cameraPreset,
  cameraPresetTrigger,
  pulseKey,
  onHoverInfo,
  onProjectedPins,
}: VoxelDioramaCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onHoverRef = useRef(onHoverInfo);
  onHoverRef.current = onHoverInfo;
  const onPinsRef = useRef(onProjectedPins);
  onPinsRef.current = onProjectedPins;

  const runtimeApiRef = useRef<{
    rebuildHalf: (side: 'earth0' | 'mirror', world: VoxelWorldModel, withGrowth: boolean) => void;
    updateSplit: (ratio: number) => void;
    applyCameraPreset: (preset: CameraPresetId) => void;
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
      powerPreference: 'high-performance',
    });
    const isSoftwareGl = detectSoftwareWebGL(probeRenderer);

    let renderer = probeRenderer;
    if (isSoftwareGl) {
      probeRenderer.dispose();
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'default',
      });
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.localClippingEnabled = true;

    // Enable crisp grounding directional shadows on BOTH GPU (2048) & SwiftShader (512)!
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = isSoftwareGl ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initMood = LIGHTING_MOODS[initialPropsRef.current.mirrorWorld.atmosphere.lightingMood];
    const bgColor = new THREE.Color(initMood.bgHex);
    scene.background = bgColor;
    const fog = new THREE.FogExp2(initMood.bgHex, 0.0068);
    scene.fog = fog;

    // Museum Studio IBL Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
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

    // Dynamic Sculptural Museum Lighting Rig
    const hemiLight = new THREE.HemisphereLight(
      initMood.hemiSky,
      initMood.hemiGround,
      initMood.hemiIntensity,
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initMood.sunColor, initMood.sunIntensity);
    keyLight.position.set(...initMood.sunPos);
    keyLight.castShadow = true;
    const shadowRes = isSoftwareGl ? 512 : 2048;
    keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    keyLight.shadow.camera.near = 6;
    keyLight.shadow.camera.far = 96;
    keyLight.shadow.camera.left = -21;
    keyLight.shadow.camera.right = 21;
    keyLight.shadow.camera.top = 21;
    keyLight.shadow.camera.bottom = -21;
    keyLight.shadow.bias = -0.0006;
    keyLight.shadow.normalBias = 0.032;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initMood.rimColor, initMood.rimIntensity);
    rimLight.position.set(-24, 18, -22);
    scene.add(rimLight);

    // Local warm Capital Monument beacon glow + pulsing Chaos Mutant Energy PointLight!
    const capitalGlowLight = new THREE.PointLight(
      initialPropsRef.current.mirrorWorld.atmosphere.accentGlowHex,
      4.5,
      14,
      1.6,
    );
    capitalGlowLight.position.set(-0.5, 4.8, -0.5);
    scene.add(capitalGlowLight);

    const chaosGlowLight = new THREE.PointLight(0xe8a838, 0, 15, 1.4);
    chaosGlowLight.position.set(6.5, 5.2, -6.5);
    scene.add(chaosGlowLight);

    // Expanding golden Morphogenesis Pulse Ring (triggers visually on epoch/mutation transitions)
    const pulseRingGeo = new THREE.RingGeometry(0.85, 1.15, 48);
    pulseRingGeo.rotateX(-Math.PI / 2);
    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0xe6b653,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const pulseRing = new THREE.Mesh(pulseRingGeo, pulseRingMat);
    pulseRing.position.set(0, 2.35, 0);
    pulseRing.visible = false;
    scene.add(pulseRing);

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

    // Wall-clock 1.65-second 3-Wave Staged Morphogenesis Growth state (never stalls on low-FPS GPUs!)
    const GROWTH_DURATION = 1.65;
    let growthStartMs = performance.now() - (GROWTH_DURATION + 1) * 1000;
    let growthPendingFinalize = false;
    let targetLightingMood: LightingMoodId =
      initialPropsRef.current.mirrorWorld.atmosphere.lightingMood;
    let hasActiveChaosLight = Boolean(initialPropsRef.current.mirrorWorld.cultureSummary.chaosHeadline);
    let currentSplitRatio = initialPropsRef.current.splitRatio;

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
      half.seaFogMesh.visible = world.atmosphere.seaFogged;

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
        const atmo = world.atmosphere;
        targetLightingMood = atmo.lightingMood;
        capitalGlowLight.color.setHex(atmo.accentGlowHex);

        // Tune emissive anomaly tint to match active chaos mutation or quantum core!
        const anomalyMat = matSet.buckets.emissive_anomaly as THREE.MeshStandardMaterial;
        anomalyMat.emissive.setHex(atmo.accentGlowHex);

        const chaosLm = world.landmarks.find((l) => l.isChaosMutant);
        hasActiveChaosLight = Boolean(chaosLm);
        if (chaosLm) {
          chaosGlowLight.color.setHex(chaosLm.accentHex);
          chaosGlowLight.position.set(
            chaosLm.gridX - HALF_GRID + 0.5,
            chaosLm.baseY + 4.4,
            chaosLm.gridZ - HALF_GRID + 0.5,
          );
          chaosGlowLight.intensity = 7.5;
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
          pulseRingMat.color.setHex(chaosLm ? chaosLm.accentHex : 0xe6b653);
          pulseRing.visible = true;
        } else {
          growthStartMs = performance.now() - (GROWTH_DURATION + 1) * 1000;
          growthPendingFinalize = false;
        }
      }
      renderer.render(scene, camera);
    };

    rebuildHalf('earth0', initialPropsRef.current.earth0World, false);
    rebuildHalf('mirror', initialPropsRef.current.mirrorWorld, false);

    let cameraTransitioning = false;
    let targetCamZoom = initPreset.zoom;
    _targetPos.set(...initPreset.pos);
    _targetLook.set(...initPreset.target);

    const onControlsStart = () => {
      cameraTransitioning = false;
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

    runtimeApiRef.current = {
      rebuildHalf,
      updateSplit,
      applyCameraPreset,
    };

    // Throttled pointer raycast inspection
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let lastHoverTs = 0;
    let lastHoverKey = '';

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTs < 65) return;
      lastHoverTs = now;

      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);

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
        const key = `lm-${side}-${spec.id}`;
        if (key !== lastHoverKey) {
          lastHoverKey = key;
          onHoverRef.current?.({
            title: spec.name,
            subtitle: spec.subtitle,
            worldSide: side,
            isLandmark: true,
          });
        }
        return;
      }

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
        const key = `blk-${side}-${b.label}`;
        if (key !== lastHoverKey) {
          lastHoverKey = key;
          onHoverRef.current?.({
            title: b.label,
            subtitle:
              b.layer === 'strata'
                ? '浮空地质剖面矿脉层 · 敲除对应资源将直接掏空矿层'
                : side === 'earth0'
                  ? '0 号现实地球对照剖面'
                  : '当前镜像世界演化实体',
            worldSide: side,
            isLandmark: false,
          });
        }
        return;
      }

      if (lastHoverKey !== '') {
        lastHoverKey = '';
        onHoverRef.current?.(null);
      }
    };

    const handlePointerLeave = () => {
      if (lastHoverKey !== '') {
        lastHoverKey = '';
        onHoverRef.current?.(null);
      }
    };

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
        renderer.render(scene, camera);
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

      // Smoothly interpolate Dynamic Era & Cultural Lighting Mood using wallDt!
      const mood = LIGHTING_MOODS[targetLightingMood];
      const lk = 1 - Math.exp(-4.2 * wallDt);
      _bgTarget.setHex(mood.bgHex);
      bgColor.lerp(_bgTarget, lk);
      fog.color.copy(bgColor);
      _sunColorTarget.setHex(mood.sunColor);
      keyLight.color.lerp(_sunColorTarget, lk);
      keyLight.intensity += (mood.sunIntensity - keyLight.intensity) * lk;
      _sunPosTarget.set(...mood.sunPos);
      keyLight.position.lerp(_sunPosTarget, lk);
      _hemiSkyTarget.setHex(mood.hemiSky);
      hemiLight.color.lerp(_hemiSkyTarget, lk);
      _hemiGroundTarget.setHex(mood.hemiGround);
      hemiLight.groundColor.lerp(_hemiGroundTarget, lk);
      hemiLight.intensity += (mood.hemiIntensity - hemiLight.intensity) * lk;
      _rimColorTarget.setHex(mood.rimColor);
      rimLight.color.lerp(_rimColorTarget, lk);
      rimLight.intensity += (mood.rimIntensity - rimLight.intensity) * lk;
      renderer.toneMappingExposure += (mood.exposure - renderer.toneMappingExposure) * lk;

      // Living beacon & chaos anomaly light breathing
      capitalGlowLight.intensity = 4.6 + Math.sin(elapsed * 2.1) * 1.1;
      if (hasActiveChaosLight) {
        chaosGlowLight.intensity = 8.0 + Math.sin(elapsed * 3.8) * 2.4;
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
        if (pulseRing.visible) pulseRing.visible = false;
        if (growthPendingFinalize) {
          snapFinal = true;
          growthPendingFinalize = false;
        }
      }

      if (cameraTransitioning) {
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

      controls.update();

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

      renderer.render(scene, camera);
      emitProjectedPins(false);
      afterDraw(tick);
    };

    // Immediate synchronous first-frame render & initial pin projection
    animateHalf(earthHalf, 0.016, 0, GROWTH_DURATION + 1, false, false);
    animateHalf(mirrorHalf, 0.016, 0, GROWTH_DURATION + 1, false, false);
    renderer.render(scene, camera);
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

  return (
    <div
      ref={mountRef}
      data-testid="voxel-diorama-canvas"
      className="relative w-full h-full cursor-grab active:cursor-grabbing"
    />
  );
}
