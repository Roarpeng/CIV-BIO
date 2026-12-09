import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  latLonToSpherePos,
  sampleGreatCircleArc,
  type ContinentalRegionDef,
} from './earthGeography';
import {
  generateEarthTextures,
  type EarthTextureSet,
} from './earthTextureGenerator';
import type {
  PlanetaryOrbitalTier,
  PlanetaryState,
} from './planetaryEvolutionModel';

export type GlobeViewMode = 'globe' | 'twin';

export interface GlobeLayerVisibility {
  arcs: boolean;
  cityLights: boolean;
  clouds: boolean;
  regionPins: boolean;
}

export interface ProjectedRegionPin {
  id: ContinentalRegionDef['id'];
  name: string;
  shortName: string;
  wonderName: string;
  populationLabel: string;
  accentHex: string;
  x: number;
  y: number;
  visible: boolean;
}

interface MirrorEarthGlobeCanvasProps {
  earth0Planet: PlanetaryState;
  mirrorPlanet: PlanetaryState;
  viewMode: GlobeViewMode;
  layers: GlobeLayerVisibility;
  selectedRegionId: ContinentalRegionDef['id'] | null;
  isTitleTour: boolean;
  isPlayingTimeline: boolean;
  onSelectRegion: (regionId: ContinentalRegionDef['id']) => void;
  onProjectedRegions?: (pins: ProjectedRegionPin[]) => void;
}

const PLANET_RADIUS = 2.25;
const AXIAL_TILT_RAD = THREE.MathUtils.degToRad(14.5);

// Pre-allocated scratch math helpers (Zero GC in render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _mat4 = new THREE.Matrix4();
const _scale = new THREE.Vector3(1, 1, 1);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createAtmosphereMaterial(colorHex: string, intensity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        // BackSide sphere: dot(-vNormal, vViewDir) is 0 at the outer silhouette edge
        // and increases smoothly toward the planetary limb, preventing any hard ring cutoff.
        float ndv = clamp(dot(-vNormal, vViewDir), 0.0, 1.0);
        float glow = pow(ndv, 3.2) * smoothstep(0.0, 0.28, ndv) * uIntensity * 1.45;
        gl_FragColor = vec4(uColor, clamp(glow, 0.0, 0.85));
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}

interface ArcRunner {
  curve: THREE.CatmullRomCurve3;
  mesh: THREE.Mesh;
  speed: number;
  phase: number;
}

interface RegionBeaconEntry {
  id: ContinentalRegionDef['id'];
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  localPos: THREE.Vector3;
}

interface PlanetRig {
  root: THREE.Group;
  spinGroup: THREE.Group;
  surfaceMesh: THREE.Mesh;
  surfaceMat: THREE.MeshStandardMaterial;
  cloudMesh: THREE.Mesh;
  cloudMat: THREE.MeshStandardMaterial;
  atmoMesh: THREE.Mesh;
  atmoMat: THREE.ShaderMaterial;
  arcsGroup: THREE.Group;
  beaconsGroup: THREE.Group;
  orbitalGroup: THREE.Group;
  arcRunners: ArcRunner[];
  beacons: RegionBeaconEntry[];
  textures: EarthTextureSet | null;
  orbitalTierBuilt: PlanetaryOrbitalTier | null;
  disposeDynamic: () => void;
}

function disposeGroupChildren(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
  }
}

function createPlanetRig(
  sphereGeo: THREE.SphereGeometry,
  cloudGeo: THREE.SphereGeometry,
  atmoGeo: THREE.SphereGeometry,
): PlanetRig {
  const root = new THREE.Group();
  root.rotation.z = AXIAL_TILT_RAD;

  const spinGroup = new THREE.Group();
  root.add(spinGroup);

  const surfaceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.68,
    metalness: 0.08,
    bumpScale: 0.045,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.95,
  });
  const surfaceMesh = new THREE.Mesh(sphereGeo, surfaceMat);
  spinGroup.add(surfaceMesh);

  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.36,
    roughness: 0.92,
    metalness: 0.0,
    depthWrite: false,
  });
  const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
  cloudMesh.renderOrder = 2;
  spinGroup.add(cloudMesh);

  const atmoMat = createAtmosphereMaterial('#4FA8F5', 0.88);
  const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
  atmoMesh.renderOrder = 3;
  root.add(atmoMesh);

  const arcsGroup = new THREE.Group();
  spinGroup.add(arcsGroup);

  const beaconsGroup = new THREE.Group();
  spinGroup.add(beaconsGroup);

  const orbitalGroup = new THREE.Group();
  root.add(orbitalGroup);

  const rig: PlanetRig = {
    root,
    spinGroup,
    surfaceMesh,
    surfaceMat,
    cloudMesh,
    cloudMat,
    atmoMesh,
    atmoMat,
    arcsGroup,
    beaconsGroup,
    orbitalGroup,
    arcRunners: [],
    beacons: [],
    textures: null,
    orbitalTierBuilt: null,
    disposeDynamic: () => {
      disposeGroupChildren(arcsGroup);
      disposeGroupChildren(beaconsGroup);
      disposeGroupChildren(orbitalGroup);
      rig.arcRunners = [];
      rig.beacons = [];
      rig.textures?.dispose();
      rig.textures = null;
    },
  };

  return rig;
}

function rebuildOrbitalTier(rig: PlanetRig, state: PlanetaryState) {
  disposeGroupChildren(rig.orbitalGroup);
  const tier = state.metrics.orbitalTier;
  rig.orbitalTierBuilt = tier;
  if (tier === 'none') return;

  const accent = new THREE.Color(state.palette.atmosphereGlowHex);

  if (tier === 'satellites') {
    // Sleek inclined orbital tracks + instanced satellite nodes
    const trackMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.22,
    });
    for (let i = 0; i < 2; i++) {
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(PLANET_RADIUS * (1.2 + i * 0.08), 0.008, 8, 72),
        trackMat.clone(),
      );
      torus.rotation.x = Math.PI / 2 + (i === 0 ? 0.35 : -0.42);
      torus.rotation.y = i * 0.8;
      rig.orbitalGroup.add(torus);
    }

    const satGeo = new THREE.OctahedronGeometry(0.038, 0);
    const satMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.7,
      metalness: 0.8,
      roughness: 0.25,
    });
    const inst = new THREE.InstancedMesh(satGeo, satMat, 14);
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const r = PLANET_RADIUS * (1.2 + (i % 2) * 0.08);
      const tilt = i % 2 === 0 ? 0.35 : -0.42;
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r * Math.sin(tilt);
      const z = Math.sin(ang) * r * Math.cos(tilt);
      _vecA.set(x, y, z);
      _quat.identity();
      _mat4.compose(_vecA, _quat, _scale);
      inst.setMatrixAt(i, _mat4);
    }
    inst.computeBoundingSphere();
    rig.orbitalGroup.add(inst);
    return;
  }

  if (tier === 'ring_network' || tier === 'dyson_halo') {
    const ringRadius = PLANET_RADIUS * 1.28;
    const primaryColor = tier === 'dyson_halo' ? 0xe9c46a : accent.getHex();
    const ringMat = new THREE.MeshStandardMaterial({
      color: primaryColor,
      emissive: primaryColor,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: 0.82,
    });
    const ringMesh = new THREE.Mesh(
      new THREE.TorusGeometry(ringRadius, 0.018, 12, 96),
      ringMat,
    );
    ringMesh.rotation.x = Math.PI / 2 + 0.14;
    rig.orbitalGroup.add(ringMesh);

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(ringRadius * 1.07, 0.008, 8, 96),
      new THREE.MeshBasicMaterial({
        color: primaryColor,
        transparent: true,
        opacity: 0.35,
      }),
    );
    outerRing.rotation.x = Math.PI / 2 - 0.18;
    rig.orbitalGroup.add(outerRing);

    const nodeGeo = new THREE.BoxGeometry(0.06, 0.025, 0.06);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xfaf6ec,
      emissive: primaryColor,
      emissiveIntensity: 0.9,
      metalness: 0.9,
      roughness: 0.2,
    });
    const nodeCount = tier === 'dyson_halo' ? 28 : 20;
    const inst = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    for (let i = 0; i < nodeCount; i++) {
      const ang = (i / nodeCount) * Math.PI * 2;
      const x = Math.cos(ang) * ringRadius;
      const z = Math.sin(ang) * ringRadius;
      const y = Math.sin(ang) * ringRadius * Math.sin(-0.14);
      _vecA.set(x, y, z * Math.cos(0.14));
      _quat.setFromAxisAngle(_up, -ang);
      _mat4.compose(_vecA, _quat, _scale);
      inst.setMatrixAt(i, _mat4);
    }
    inst.computeBoundingSphere();
    rig.orbitalGroup.add(inst);
    return;
  }

  if (tier === 'iron_shield') {
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0x6b7280,
      emissive: 0xef4444,
      emissiveIntensity: 0.6,
      metalness: 0.9,
      roughness: 0.32,
    });
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(PLANET_RADIUS * 1.24, 0.022, 6, 48),
      shieldMat,
    );
    band.rotation.x = Math.PI / 2 + 0.22;
    rig.orbitalGroup.add(band);

    const bastionGeo = new THREE.OctahedronGeometry(0.055, 0);
    const bastionMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      emissive: 0xf97316,
      emissiveIntensity: 0.95,
      metalness: 0.85,
      roughness: 0.3,
    });
    const inst = new THREE.InstancedMesh(bastionGeo, bastionMat, 12);
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const r = PLANET_RADIUS * 1.24;
      _vecA.set(Math.cos(ang) * r, Math.sin(ang) * r * Math.sin(-0.22), Math.sin(ang) * r * Math.cos(0.22));
      _quat.identity();
      _mat4.compose(_vecA, _quat, _scale);
      inst.setMatrixAt(i, _mat4);
    }
    inst.computeBoundingSphere();
    rig.orbitalGroup.add(inst);
    return;
  }

  if (tier === 'deep_sea_grid') {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(PLANET_RADIUS * 1.07, 0.012, 8, 72),
      new THREE.MeshBasicMaterial({
        color: 0x2dd4bf,
        transparent: true,
        opacity: 0.45,
      }),
    );
    halo.rotation.x = Math.PI / 2;
    rig.orbitalGroup.add(halo);
  }
}

function rebuildBeacons(
  rig: PlanetRig,
  state: PlanetaryState,
  selectedRegionId: ContinentalRegionDef['id'] | null,
) {
  disposeGroupChildren(rig.beaconsGroup);
  rig.beacons = [];
  for (const region of state.regions) {
    const pos = latLonToSpherePos(region.lat, region.lon, PLANET_RADIUS + 0.012);
    const localPos = new THREE.Vector3(pos.x, pos.y, pos.z);
    const normal = localPos.clone().normalize();
    const isSelected = selectedRegionId === region.id;
    const accentColor = isSelected ? '#FDE68A' : region.accentHex;

    const group = new THREE.Group();
    group.position.copy(localPos);
    group.quaternion.setFromUnitVectors(_up, normal);

    // Part 1: Grounded metallic base ring
    const baseRing = new THREE.Mesh(
      new THREE.TorusGeometry(isSelected ? 0.088 : 0.062, 0.012, 8, 24),
      new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: isSelected ? 1.1 : 0.65,
        metalness: 0.75,
        roughness: 0.25,
      }),
    );
    baseRing.rotation.x = Math.PI / 2;
    group.add(baseRing);

    // Part 2: Tapered spire height reflecting regional urbanization
    const spireH = 0.08 + (region.urbanizationPct / 100) * 0.14 + (isSelected ? 0.06 : 0);
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.026, spireH, 6),
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        emissive: accentColor,
        emissiveIntensity: isSelected ? 0.95 : 0.45,
        metalness: 0.4,
        roughness: 0.4,
      }),
    );
    spire.position.y = spireH * 0.5;
    group.add(spire);

    // Part 3: Crowning crystal apex
    const crown = new THREE.Mesh(
      new THREE.OctahedronGeometry(isSelected ? 0.042 : 0.028, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: accentColor,
        emissiveIntensity: 1.2,
        roughness: 0.15,
        metalness: 0.1,
      }),
    );
    crown.position.y = spireH + 0.036;
    group.add(crown);

    // Invisible generous click target sphere for smooth raycasting
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitMesh.position.y = spireH * 0.5;
    hitMesh.userData.regionId = region.id;
    group.add(hitMesh);

    rig.beaconsGroup.add(group);
    rig.beacons.push({
      id: region.id,
      group,
      hitMesh,
      localPos: localPos.clone().addScaledVector(normal, spireH + 0.11),
    });
  }
}

function updatePlanetRig(
  rig: PlanetRig,
  state: PlanetaryState,
  maxAnisotropy: number,
  selectedRegionId: ContinentalRegionDef['id'] | null,
  includeBeacons: boolean,
) {
  // Dispose previous dynamic assets
  rig.textures?.dispose();
  disposeGroupChildren(rig.arcsGroup);
  rig.arcRunners = [];

  // 1. Procedural planetary textures
  const tex = generateEarthTextures(state, maxAnisotropy);
  rig.textures = tex;
  rig.surfaceMat.map = tex.albedoMap;
  rig.surfaceMat.emissiveMap = tex.emissiveMap;
  rig.surfaceMat.bumpMap = tex.bumpMap;
  rig.surfaceMat.emissiveIntensity = 0.56 + state.palette.cityLightIntensity * 0.34;
  rig.surfaceMat.needsUpdate = true;

  rig.cloudMat.map = tex.cloudMap;
  rig.cloudMat.opacity = state.palette.cloudOpacity;
  rig.cloudMat.needsUpdate = true;

  rig.atmoMat.uniforms.uColor.value.set(state.palette.atmosphereGlowHex);
  rig.atmoMat.uniforms.uIntensity.value = 0.78 + state.palette.hazeIntensity * 0.45;

  // 2. Great-circle trade / maritime / rail / fiber / orbital arcs
  const pulseGeo = new THREE.SphereGeometry(0.026, 8, 6);
  for (let i = 0; i < state.arcs.length; i++) {
    const arc = state.arcs[i];
    const pts = sampleGreatCircleArc(
      { lat: arc.fromLat, lon: arc.fromLon },
      { lat: arc.toLat, lon: arc.toLon },
      PLANET_RADIUS + 0.015,
      arc.altitude,
      24,
    ).map((p) => new THREE.Vector3(p.x, p.y, p.z));

    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeRadius = arc.kind === 'orbital_beam' ? 0.011 : 0.0085;
    const tubeGeo = new THREE.TubeGeometry(curve, 24, tubeRadius, 5, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: arc.colorHex,
      transparent: true,
      opacity: arc.kind === 'orbital_beam' ? 0.72 : 0.58,
      depthWrite: false,
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    tubeMesh.renderOrder = 4;
    rig.arcsGroup.add(tubeMesh);

    // Animated carrier packet moving along the arc
    const runnerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });
    const runnerMesh = new THREE.Mesh(pulseGeo.clone(), runnerMat);
    runnerMesh.renderOrder = 5;
    rig.arcsGroup.add(runnerMesh);

    rig.arcRunners.push({
      curve,
      mesh: runnerMesh,
      speed: 0.14 + (i % 4) * 0.035,
      phase: (i * 0.27) % 1,
    });
  }
  pulseGeo.dispose();

  // 3. Composite 3-part continental capital beacons (base ring + spire + floating crystal)
  if (includeBeacons) {
    rebuildBeacons(rig, state, selectedRegionId);
  } else {
    disposeGroupChildren(rig.beaconsGroup);
    rig.beacons = [];
  }

  // 4. Orbital rings / satellites / defense halo
  rebuildOrbitalTier(rig, state);
}

export function MirrorEarthGlobeCanvas({
  earth0Planet,
  mirrorPlanet,
  viewMode,
  layers,
  selectedRegionId,
  isTitleTour,
  isPlayingTimeline,
  onSelectRegion,
  onProjectedRegions,
}: MirrorEarthGlobeCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const propsRef = useRef({
    earth0Planet,
    mirrorPlanet,
    viewMode,
    layers,
    selectedRegionId,
    isTitleTour,
    isPlayingTimeline,
    onSelectRegion,
    onProjectedRegions,
  });
  propsRef.current = {
    earth0Planet,
    mirrorPlanet,
    viewMode,
    layers,
    selectedRegionId,
    isTitleTour,
    isPlayingTimeline,
    onSelectRegion,
    onProjectedRegions,
  };

  const sceneSyncRef = useRef<{
    rebuildPlanets: () => void;
    applyLayerFlags: () => void;
    focusRegion: (regionId: ContinentalRegionDef['id'] | null) => void;
  } | null>(null);

  // Mount WebGLRenderer & Three.js scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.FogExp2(0x050914, 0.012);

    const getSoloCameraZ = (aspect: number) =>
      aspect < 0.85 ? Math.min(13.2, 5.5 / Math.max(0.42, aspect)) : 7.6;
    const getTwinCameraZ = (aspect: number) =>
      aspect < 1.1 ? Math.min(18.0, 12.2 / Math.max(0.55, aspect)) : 11.4;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 140);
    camera.position.set(0, 1.4, getSoloCameraZ(width / height));

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Studio environment map for crisp metallic orbital rings & oceanic specular sheen
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced astronomical 3-point lighting rig (warm Solar Key, cool Cosmic Fill, Rim Backlight)
    const sunLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
    sunLight.position.set(11, 4.5, 9);
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0x4a78b5, 0x0b1224, 0.65);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x52a8f2, 0.85);
    rimLight.position.set(-10, -2.5, -8);
    scene.add(rimLight);

    // Deep space starfield with subtle stellar color temperature variation
    const starCount = 1100;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starPalette = [
      new THREE.Color(0xeef6ff),
      new THREE.Color(0xbfdbfe),
      new THREE.Color(0xfef3c7),
      new THREE.Color(0xcbd5e1),
    ];
    let sSeed = 31337;
    const sRand = () => {
      sSeed = (sSeed * 16807) % 2147483647;
      return (sSeed - 1) / 2147483646;
    };
    for (let i = 0; i < starCount; i++) {
      const r = 34 + sRand() * 38;
      const theta = sRand() * Math.PI * 2;
      const phi = Math.acos(2 * sRand() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = starPalette[i % starPalette.length];
      const bright = 0.55 + sRand() * 0.45;
      starColors[i * 3] = c.r * bright;
      starColors[i * 3 + 1] = c.g * bright;
      starColors[i * 3 + 2] = c.b * bright;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Shared sphere geometries
    const sphereGeo = new THREE.SphereGeometry(
      PLANET_RADIUS,
      isSoftwareGl ? 36 : 48,
      isSoftwareGl ? 24 : 36,
    );
    const cloudGeo = new THREE.SphereGeometry(
      PLANET_RADIUS * 1.015,
      isSoftwareGl ? 28 : 40,
      isSoftwareGl ? 20 : 28,
    );
    const atmoGeo = new THREE.SphereGeometry(
      PLANET_RADIUS * 1.135,
      isSoftwareGl ? 28 : 40,
      isSoftwareGl ? 20 : 28,
    );

    // Primary Mirror Earth rig & Twin Comparison Earth-0 rig
    const mirrorRig = createPlanetRig(sphereGeo, cloudGeo, atmoGeo);
    const earth0Rig = createPlanetRig(sphereGeo, cloudGeo, atmoGeo);

    // Orient Eurasia, East Asia, India, Mediterranean & Africa prominently toward the viewer
    const INITIAL_SPIN_Y = -2.65;
    mirrorRig.spinGroup.rotation.y = INITIAL_SPIN_Y;
    earth0Rig.spinGroup.rotation.y = INITIAL_SPIN_Y;
    earth0Rig.root.position.x = -2.42;
    earth0Rig.root.scale.setScalar(0.7);

    scene.add(mirrorRig.root);
    scene.add(earth0Rig.root);

    // Subtle mirror-plane reference divider shown only in Twin-Earth comparison mode
    const dividerMat = new THREE.MeshBasicMaterial({
      color: 0xd9b166,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const dividerPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 4.6), dividerMat);
    dividerPlane.visible = false;
    scene.add(dividerPlane);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 20.0;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.8;

    let userInteracting = false;
    let focusTargetSpinY: number | null = null;
    let focusTargetCamPos: THREE.Vector3 | null = null;

    controls.addEventListener('start', () => {
      userInteracting = true;
      focusTargetSpinY = null;
      focusTargetCamPos = null;
    });
    controls.addEventListener('end', () => {
      userInteracting = false;
    });

    const applyLayerFlags = () => {
      const { layers: lyr, viewMode: vm } = propsRef.current;
      const rigs = [mirrorRig, earth0Rig];
      for (const rig of rigs) {
        rig.arcsGroup.visible = lyr.arcs;
        rig.cloudMesh.visible = lyr.clouds;
        rig.surfaceMat.emissiveIntensity = lyr.cityLights
          ? 0.56 + propsRef.current.mirrorPlanet.palette.cityLightIntensity * 0.34
          : 0.0;
      }
      earth0Rig.root.visible = vm === 'twin';
      dividerPlane.visible = vm === 'twin';
      if (vm === 'twin') {
        earth0Rig.root.position.x = -2.42;
        earth0Rig.root.scale.setScalar(0.7);
      }
    };

    let builtMirrorState: PlanetaryState | null = null;
    let builtEarth0State: PlanetaryState | null = null;
    let builtSelectedRegionId: ContinentalRegionDef['id'] | null = null;

    const rebuildPlanets = () => {
      const { earth0Planet: e0, mirrorPlanet: mp, selectedRegionId: sel, viewMode: vm } = propsRef.current;
      if (builtMirrorState !== mp) {
        updatePlanetRig(mirrorRig, mp, maxAnisotropy, sel, true);
        builtMirrorState = mp;
        builtSelectedRegionId = sel;
      } else if (builtSelectedRegionId !== sel) {
        rebuildBeacons(mirrorRig, mp, sel);
        builtSelectedRegionId = sel;
      }
      if (vm === 'twin' && builtEarth0State !== e0) {
        updatePlanetRig(earth0Rig, e0, maxAnisotropy, null, false);
        builtEarth0State = e0;
      }
      applyLayerFlags();
    };

    const focusRegion = (regionId: ContinentalRegionDef['id'] | null) => {
      if (!regionId || propsRef.current.viewMode === 'twin') {
        focusTargetSpinY = null;
        focusTargetCamPos = null;
        return;
      }
      const region = propsRef.current.mirrorPlanet.regions.find((r) => r.id === regionId);
      if (!region) return;
      // Rotate globe spinGroup so the selected continent faces +Z camera cleanly
      const targetLonRad = ((region.lon + 180) * Math.PI) / 180;
      focusTargetSpinY = -targetLonRad + Math.PI * 0.5;
      const latRad = THREE.MathUtils.degToRad(region.lat);
      focusTargetCamPos = new THREE.Vector3(
        0,
        Math.sin(latRad) * 3.8,
        Math.max(5.2, Math.cos(latRad) * 6.4),
      );
    };

    sceneSyncRef.current = { rebuildPlanets, applyLayerFlags, focusRegion };
    rebuildPlanets();

    // Click raycasting on Mirror Earth continental beacons
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (propsRef.current.isTitleTour) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Dragging orbit, not clicking
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hitTargets = mirrorRig.beacons.map((b) => b.hitMesh);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const rid = hits[0].object.userData.regionId as ContinentalRegionDef['id'] | undefined;
        if (rid) {
          propsRef.current.onSelectRegion(rid);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // WebGL context loss resilience
    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Resize handling (ResizeObserver + window resize so shrinking viewports never stall)
    let viewW = width;
    let viewH = height;
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      viewW = w;
      viewH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (!userInteracting && !focusTargetCamPos) {
        const vm = propsRef.current.viewMode;
        camera.position.z = vm === 'twin' ? getTwinCameraZ(camera.aspect) : getSoloCameraZ(camera.aspect);
      }
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);
    window.addEventListener('resize', onResize);

    // Animation loop with strict software-WebGL pacing (afterDraw fenceSync)
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let lastPinEmit = 0;
    let lastPinsWereEmpty = true;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 140);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 10);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 140);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      const {
        viewMode: vm,
        isTitleTour: titleTour,
        isPlayingTimeline: playing,
        layers: lyr,
        mirrorPlanet: mp,
        onProjectedRegions: emitPins,
      } = propsRef.current;

      // Smoothly position planets based on Title / Solo / Twin mode
      const targetMirrorX = titleTour ? 1.15 : vm === 'twin' ? 2.42 : 0;
      const targetMirrorScale = vm === 'twin' ? 0.7 : titleTour ? 1.02 : 1.0;
      const targetEarth0X = vm === 'twin' ? -2.42 : -4.8;
      const targetEarth0Scale = vm === 'twin' ? 0.7 : 0.65;

      const dampK = isSoftwareGl ? 18 : 7.0;
      mirrorRig.root.position.x = THREE.MathUtils.damp(mirrorRig.root.position.x, targetMirrorX, dampK, dt);
      const mScale = THREE.MathUtils.damp(mirrorRig.root.scale.x, targetMirrorScale, dampK, dt);
      mirrorRig.root.scale.setScalar(mScale);

      earth0Rig.root.position.x = THREE.MathUtils.damp(earth0Rig.root.position.x, targetEarth0X, dampK, dt);
      const eScale = THREE.MathUtils.damp(earth0Rig.root.scale.x, targetEarth0Scale, dampK, dt);
      earth0Rig.root.scale.setScalar(eScale);

      // Gentle camera framing shift for Twin vs Solo mode when not dragging
      if (!userInteracting) {
        const soloZ = getSoloCameraZ(camera.aspect);
        const twinZ = getTwinCameraZ(camera.aspect);
        if (vm === 'twin') {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, 0, dampK, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.75, dampK, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, twinZ, dampK, dt);
        } else if (focusTargetCamPos) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, focusTargetCamPos.x, 5.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, focusTargetCamPos.y, 5.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, focusTargetCamPos.z, 5.5, dt);
          if (camera.position.distanceTo(focusTargetCamPos) < 0.08) {
            focusTargetCamPos = null;
          }
        } else if (Math.abs(camera.position.z - soloZ) > 0.6 && camera.position.z > soloZ + 0.6) {
          camera.position.z = THREE.MathUtils.damp(camera.position.z, soloZ, dampK, dt);
        }
      }

      // Planetary rotation & synchronized twin rotation
      if (focusTargetSpinY !== null && vm === 'globe') {
        const diff = Math.atan2(
          Math.sin(focusTargetSpinY - mirrorRig.spinGroup.rotation.y),
          Math.cos(focusTargetSpinY - mirrorRig.spinGroup.rotation.y),
        );
        mirrorRig.spinGroup.rotation.y += diff * Math.min(1, dt * 5.2);
        if (Math.abs(diff) < 0.015) {
          focusTargetSpinY = null;
        }
      } else if (!userInteracting) {
        const spinRate = playing ? 0.14 : titleTour ? 0.075 : 0.045;
        mirrorRig.spinGroup.rotation.y += dt * spinRate;
      }
      earth0Rig.spinGroup.rotation.y = mirrorRig.spinGroup.rotation.y;

      // Subtle cloud drift & orbital ring motion
      mirrorRig.cloudMesh.rotation.y += dt * 0.018;
      earth0Rig.cloudMesh.rotation.y += dt * 0.018;
      mirrorRig.orbitalGroup.rotation.y += dt * 0.16;
      earth0Rig.orbitalGroup.rotation.y += dt * 0.16;
      starField.rotation.y += dt * 0.004;

      // Animate trade/data carrier pulses along great-circle arcs
      const tSec = now * 0.001;
      for (const rig of [mirrorRig, earth0Rig]) {
        if (!rig.root.visible || !rig.arcsGroup.visible) continue;
        for (const runner of rig.arcRunners) {
          const u = (tSec * runner.speed + runner.phase) % 1;
          runner.curve.getPointAt(u, _vecA);
          runner.mesh.position.copy(_vecA);
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Throttled 2D screen projection for front-hemisphere continental markers (<= 10Hz)
      if (emitPins && now - lastPinEmit > 130) {
        lastPinEmit = now;
        if (titleTour || !lyr.regionPins) {
          if (!lastPinsWereEmpty) {
            lastPinsWereEmpty = true;
            emitPins([]);
          }
        } else {
          lastPinsWereEmpty = false;
          const w = renderer.domElement.clientWidth || viewW;
          const h = renderer.domElement.clientHeight || viewH;
          const regionMap = new Map(mp.regions.map((r) => [r.id, r]));
          const centerWorld = mirrorRig.root.getWorldPosition(_vecB);
          const camDir = _vecC.copy(camera.position).sub(centerWorld).normalize();

          const pins: ProjectedRegionPin[] = [];
          for (const b of mirrorRig.beacons) {
            const reg = regionMap.get(b.id);
            if (!reg) continue;
            _vecA.copy(b.localPos);
            mirrorRig.spinGroup.localToWorld(_vecA);

            // Check if beacon is on front hemisphere facing camera
            const surfaceNormalX = _vecA.x - centerWorld.x;
            const surfaceNormalY = _vecA.y - centerWorld.y;
            const surfaceNormalZ = _vecA.z - centerWorld.z;
            const len = Math.hypot(surfaceNormalX, surfaceNormalY, surfaceNormalZ) || 1;
            const dot =
              (surfaceNormalX / len) * camDir.x +
              (surfaceNormalY / len) * camDir.y +
              (surfaceNormalZ / len) * camDir.z;

            _vecA.project(camera);
            const sx = (_vecA.x * 0.5 + 0.5) * w;
            const sy = (-_vecA.y * 0.5 + 0.5) * h;

            pins.push({
              id: reg.id,
              name: reg.name,
              shortName: reg.shortName,
              wonderName: reg.wonderName,
              populationLabel: reg.populationLabel,
              accentHex: reg.accentHex,
              x: sx,
              y: sy,
              visible: dot > 0.22 && _vecA.z < 1 && sx > 30 && sx < w - 30 && sy > 50 && sy < h - 80,
            });
          }
          emitPins(pins);
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      mirrorRig.disposeDynamic();
      earth0Rig.disposeDynamic();
      sphereGeo.dispose();
      cloudGeo.dispose();
      atmoGeo.dispose();
      starGeo.dispose();
      starMat.dispose();
      dividerPlane.geometry.dispose();
      dividerMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneSyncRef.current = null;
    };
  }, []);

  // Synchronize planetary data changes without tearing down WebGLRenderer
  useEffect(() => {
    sceneSyncRef.current?.rebuildPlanets();
  }, [earth0Planet, mirrorPlanet, selectedRegionId, viewMode]);

  useEffect(() => {
    sceneSyncRef.current?.applyLayerFlags();
  }, [layers, viewMode]);

  useEffect(() => {
    sceneSyncRef.current?.focusRegion(selectedRegionId);
  }, [selectedRegionId, viewMode]);

  return (
    <div
      ref={mountRef}
      data-testid="mirror-earth-canvas"
      className="w-full h-full cursor-grab active:cursor-grabbing"
    />
  );
}
