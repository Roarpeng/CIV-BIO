import * as THREE from 'three';
import type { VoxelMaterialKind } from './voxelWorldBuilder';

export type MaterialBucketKey =
  | 'matte'
  | 'glazed'
  | 'metal'
  | 'gold'
  | 'steel'
  | 'glass'
  | 'water'
  | 'facade'
  | 'emissive_warm'
  | 'emissive_anomaly';

export interface ProceduralTextureSuite {
  stoneBump: THREE.CanvasTexture;
  metalBump: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  facadeMap: THREE.CanvasTexture;
  facadeEmissiveMap: THREE.CanvasTexture;
  facadeBump: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface DioramaMaterialSet {
  buckets: Record<MaterialBucketKey, THREE.Material>;
  dispose: () => void;
}

/**
 * Generates zero-dependency procedural CanvasTextures for tactile museum-grade micro-relief:
 * travertine/clay grain, brushed antique brass, water ripple micro-normal, intricate miniature
 * architectural window-grid facades (warm lit interior panes + shaded mullions), and contact shadow.
 */
export function createProceduralTextureSuite(maxAnisotropy: number): ProceduralTextureSuite {
  const makeCanvasTex = (
    size: number,
    isColor: boolean,
    drawFn: (ctx: CanvasRenderingContext2D, s: number) => void,
  ): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) drawFn(ctx, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
    tex.needsUpdate = true;
    return tex;
  };

  // 1. Porous travertine stone & terracotta micro-grain
  const stoneBump = makeCanvasTex(128, false, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 1600; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const r = 0.6 + rand() * 2.2;
      const v = Math.floor(96 + rand() * 68);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, r, r);
    }
    for (let y = 0; y < s; y += 6) {
      const v = Math.floor(114 + rand() * 28);
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(0, y, s, 2);
    }
  });

  // 2. Fine anisotropic brushed antique brass/bronze grain
  const metalBump = makeCanvasTex(128, false, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let y = 0; y < s; y++) {
      const v = Math.floor(108 + rand() * 44);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, s, 1);
    }
  });

  // 3. Soft organic ocean/canal wave ripples
  const waterBump = makeCanvasTex(128, false, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const wave =
          Math.sin((x / s) * Math.PI * 6 + Math.cos((y / s) * Math.PI * 4)) * 0.5 +
          Math.cos((y / s) * Math.PI * 8) * 0.5;
        const v = Math.floor(128 + wave * 42);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  });

  // 4. Crisp dusk-calibrated architectural facade diffuse map (rich masonry + deeply shaded mullions)
  // Designed to multiply cleanly with per-instance colorHex without blowing out highlights!
  const facadeMap = makeCanvasTex(256, true, (ctx, s) => {
    // Grounded mid-stone base so twilight lighting sculpts deep architectural detail
    ctx.fillStyle = '#BEB6A9';
    ctx.fillRect(0, 0, s, s);

    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      // Pronounced cornice shadow band & subtle bevel catch-light
      ctx.fillStyle = 'rgba(18, 16, 14, 0.34)';
      ctx.fillRect(0, y, s, 5);
      ctx.fillStyle = 'rgba(255, 244, 224, 0.14)';
      ctx.fillRect(0, y + 5, s, 2);

      // Vertical stone pilasters separating bays
      for (let col = 0; col < 4; col++) {
        ctx.fillStyle = 'rgba(20, 18, 16, 0.16)';
        ctx.fillRect(col * 64, y, 4, 32);

        const x = col * 64 + 12;
        const w = 40;
        const h = 18;
        const wy = y + 9;
        const hash = ((row * 17 + col * 31) * 2654435761) >>> 24;
        const isWarmLit = hash > 152;

        // Deep window recess frame
        ctx.fillStyle = 'rgba(14, 18, 24, 0.72)';
        ctx.fillRect(x - 3, wy - 2, w + 6, h + 4);

        if (isWarmLit) {
          ctx.fillStyle = '#FFE4A8';
          ctx.fillRect(x, wy, w, h);
        } else {
          ctx.fillStyle = '#2F3946';
          ctx.fillRect(x, wy, w, h);
          ctx.fillStyle = 'rgba(160, 195, 225, 0.18)';
          ctx.fillRect(x + 3, wy + 2, 9, h - 4);
        }

        // Crisp center mullion bar
        ctx.fillStyle = 'rgba(65, 58, 50, 0.85)';
        ctx.fillRect(x + w / 2 - 1.5, wy, 3, h);
      }
    }
  });

  // 4b. Dedicated Twilight Glowing Windows Emissive Map (pure black masonry + glowing miniature panes!)
  const facadeEmissiveMap = makeCanvasTex(256, true, (ctx, s) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, s, s);

    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      for (let col = 0; col < 4; col++) {
        const hash = ((row * 17 + col * 31) * 2654435761) >>> 24;
        if (hash <= 152) continue;
        const x = col * 64 + 12;
        const w = 40;
        const h = 18;
        const wy = y + 9;
        // Soft warm hearth/lamp glow variation across windows
        const bright = hash > 210 ? '#FFFFFF' : hash > 180 ? '#D9C29C' : '#9E8560';
        ctx.fillStyle = bright;
        ctx.fillRect(x + 1, wy + 1, w - 2, h - 2);
        // Dark mullion cross inside lit window for crisp miniature scale
        ctx.fillStyle = '#18120B';
        ctx.fillRect(x + w / 2 - 1.5, wy, 3, h);
        ctx.fillRect(x, wy + h / 2 - 1, w, 2);
      }
    }
  });

  // 5. Matching architectural facade bump map (recessed windows + projecting stone ledges)
  const facadeBump = makeCanvasTex(256, false, (ctx, s) => {
    ctx.fillStyle = '#A8A8A8';
    ctx.fillRect(0, 0, s, s);
    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      ctx.fillStyle = '#E4E4E4';
      ctx.fillRect(0, y, s, 5);
      for (let col = 0; col < 4; col++) {
        const x = col * 64 + 12;
        ctx.fillStyle = '#282828';
        ctx.fillRect(x, y + 9, 40, 18);
      }
    }
  });

  // 6. Soft deep twilight contact shadow under the floating geological diorama slab
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(128, 128, 22, 128, 128, 124);
    grad.addColorStop(0, 'rgba(6, 9, 16, 0.72)');
    grad.addColorStop(0.55, 'rgba(8, 12, 22, 0.36)');
    grad.addColorStop(1, 'rgba(8, 12, 22, 0.0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 256, 256);
  }
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;
  contactShadowMap.needsUpdate = true;

  return {
    stoneBump,
    metalBump,
    waterBump,
    facadeMap,
    facadeEmissiveMap,
    facadeBump,
    contactShadowMap,
    dispose: () => {
      stoneBump.dispose();
      metalBump.dispose();
      waterBump.dispose();
      facadeMap.dispose();
      facadeEmissiveMap.dispose();
      facadeBump.dispose();
      contactShadowMap.dispose();
    },
  };
}

/**
 * Builds a micro-beveled 1x1x1 voxel unit geometry (chamfered corners & top/bottom lips)
 * so directional gallery sunlight catches crisp sculptural highlights on every single grid block.
 */
export function createBeveledVoxelGeometry(): THREE.BufferGeometry {
  const half = 0.445;
  const r = 0.04;
  const shape = new THREE.Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.9,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 2,
  });

  // Orient extrusion along Y axis and center strictly at (0, 0, 0) with exact 1.0 unit height
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    geo.boundingBox.getSize(size);
    geo.boundingBox.getCenter(center);
    geo.translate(-center.x, -center.y, -center.z);
    geo.scale(0.985 / size.x, 1.0 / size.y, 0.985 / size.z);
  }
  geo.computeVertexNormals();
  bakeVerticalAoColors(geo);
  return geo;
}

/**
 * Bakes subtle bottom-to-top Contact Ambient Occlusion & normal-facing relief into vertex colors.
 * Multiplies cleanly with InstancedMesh per-instance colors at zero per-fragment runtime cost,
 * carving crisp shadow crevices between stacked blocks and roof eaves on both GPU and Software WebGL.
 */
function bakeVerticalAoColors(geo: THREE.BufferGeometry): void {
  const posAttr = geo.getAttribute('position');
  const normAttr = geo.getAttribute('normal');
  if (!posAttr) return;
  const colors = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i); // in [-0.5, +0.5]
    const ny = normAttr ? normAttr.getY(i) : 0;
    const t = Math.max(0, Math.min(1, y + 0.5));
    // Grounded contact shadow near base (0.68), subtle side shading (0.88), crisp lit top (1.0)
    const verticalAo = 0.68 + 0.32 * Math.pow(t, 0.72);
    const faceShade = ny > 0.65 ? 1.0 : ny < -0.5 ? 0.65 : 0.9;
    const shade = Math.min(1.0, verticalAo * faceShade);
    colors[i * 3 + 0] = shade;
    colors[i * 3 + 1] = shade;
    colors[i * 3 + 2] = shade;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

export type VoxelShapeKind =
  | 'box'
  | 'gable'
  | 'pagoda_roof'
  | 'dome'
  | 'spire'
  | 'cylinder'
  | 'arch_ring'
  | 'hex_prism';

export interface ArchitecturalGeometryKit {
  geometries: Record<VoxelShapeKind, THREE.BufferGeometry>;
  dispose: () => void;
}

function normalizeUnitGeometry(
  geo: THREE.BufferGeometry,
  targetX = 0.985,
  targetY = 1.0,
  targetZ = 0.985,
): THREE.BufferGeometry {
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    geo.boundingBox.getSize(size);
    geo.boundingBox.getCenter(center);
    geo.translate(-center.x, -center.y, -center.z);
    geo.scale(
      size.x > 1e-4 ? targetX / size.x : 1,
      size.y > 1e-4 ? targetY / size.y : 1,
      size.z > 1e-4 ? targetZ / size.z : 1,
    );
  }
  geo.computeVertexNormals();
  bakeVerticalAoColors(geo);
  return geo;
}

/**
 * Builds an 8-shape instanced architectural geometry kit where every primitive is strictly
 * centered at (0,0,0) with exact 1.0 unit Y height so bottom-anchored growth and flush ground
 * placement work identically across all roofs, domes, spires, cylinders, halos, and hex towers.
 */
export function createArchitecturalGeometryKit(): ArchitecturalGeometryKit {
  // 1. Beveled architectural voxel block
  const box = createBeveledVoxelGeometry();

  // 2. Sculpted pitched gable roof prism (for medieval castles, merchant guilds, brick factories)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-0.5, 0);
  gableShape.lineTo(0.5, 0);
  gableShape.lineTo(0.46, 0.14);
  gableShape.lineTo(0, 1.0);
  gableShape.lineTo(-0.46, 0.14);
  gableShape.closePath();
  const gable = normalizeUnitGeometry(
    new THREE.ExtrudeGeometry(gableShape, {
      depth: 0.94,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 1,
    }),
    1.0,
    1.0,
    1.0,
  );

  // 3. Flared concave Oriental swept-eave pagoda roof (4-sided curved pyramid canopy)
  const pagodaPts = [
    new THREE.Vector2(0.02, 1.0),
    new THREE.Vector2(0.16, 0.72),
    new THREE.Vector2(0.38, 0.36),
    new THREE.Vector2(0.68, 0.1),
    new THREE.Vector2(0.74, 0.0),
    new THREE.Vector2(0.56, 0.0),
  ];
  const pagodaRaw = new THREE.LatheGeometry(pagodaPts, 4);
  pagodaRaw.rotateY(Math.PI / 4);
  const pagoda_roof = normalizeUnitGeometry(pagodaRaw, 1.0, 1.0, 1.0);

  // 4. Sculpted architectural cupola hemisphere dome (observatories, acoustic bronze halls, bio pods)
  const domePts = [
    new THREE.Vector2(0.01, 1.0),
    new THREE.Vector2(0.18, 0.96),
    new THREE.Vector2(0.35, 0.82),
    new THREE.Vector2(0.46, 0.56),
    new THREE.Vector2(0.5, 0.22),
    new THREE.Vector2(0.5, 0.0),
  ];
  const dome = normalizeUnitGeometry(new THREE.LatheGeometry(domePts, 14), 0.98, 1.0, 0.98);

  // 5. Pointed faceted spire / turret / obelisk crown
  const spire = normalizeUnitGeometry(new THREE.ConeGeometry(0.48, 1.0, 6), 0.96, 1.0, 0.96);

  // 6. Smooth architectural drum / smokestack / column / kiln / yurt
  const cylinder = normalizeUnitGeometry(
    new THREE.CylinderGeometry(0.46, 0.49, 1.0, 14),
    0.96,
    1.0,
    0.96,
  );

  // 7. Horizontal levitating architectural ring / maglev halo / kintsugi collar
  const ringRaw = new THREE.TorusGeometry(0.43, 0.085, 8, 22);
  ringRaw.rotateX(Math.PI / 2);
  const arch_ring = normalizeUnitGeometry(ringRaw, 1.0, 1.0, 1.0);

  // 8. Sculpted hexagonal prism (cold-steel brutalist hive, photonic crystal, predator spire)
  const hex_prism = normalizeUnitGeometry(
    new THREE.CylinderGeometry(0.48, 0.5, 1.0, 6),
    0.97,
    1.0,
    0.97,
  );

  const geometries: Record<VoxelShapeKind, THREE.BufferGeometry> = {
    box,
    gable,
    pagoda_roof,
    dome,
    spire,
    cylinder,
    arch_ring,
    hex_prism,
  };

  return {
    geometries,
    dispose: () => {
      Object.values(geometries).forEach((g) => g.dispose());
    },
  };
}

/**
 * Maps semantic VoxelMaterialKind to one of 10 physically distinct PBR buckets
 * including window-grid architectural facades and glowing warm/anomaly emissives.
 */
export function resolveMaterialBucket(kind: VoxelMaterialKind): MaterialBucketKey {
  switch (kind) {
    case 'facade_tower':
      return 'facade';
    case 'emissive_warm':
      return 'emissive_warm';
    case 'emissive_anomaly':
      return 'emissive_anomaly';
    case 'porcelain':
    case 'lacquer':
    case 'bio':
      return 'glazed';
    case 'bronze':
    case 'brass':
    case 'ore_copper':
      return 'metal';
    case 'quantum_gold':
      return 'gold';
    case 'obsidian':
    case 'rail':
    case 'ore_iron':
    case 'ore_coal':
      return 'steel';
    case 'glass':
    case 'crystal':
      return 'glass';
    case 'water':
    case 'canal':
      return 'water';
    default:
      return 'matte';
  }
}

/**
 * Creates a complete set of PBR materials bound to a single clipping plane (Earth 0 left OR Mirror right).
 */
export function createDioramaMaterialSet(
  textures: ProceduralTextureSuite,
  clipPlane: THREE.Plane,
  isSoftwareGl: boolean,
): DioramaMaterialSet {
  const clippingPlanes = [clipPlane];

  const matte = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.04,
    envMapIntensity: 0.16,
    bumpMap: textures.stoneBump,
    bumpScale: 0.045,
    clippingPlanes,
    clipShadows: true,
  });

  const facade = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    map: textures.facadeMap,
    emissive: new THREE.Color(0xffb84d),
    emissiveMap: textures.facadeEmissiveMap,
    emissiveIntensity: 1.55,
    bumpMap: textures.facadeBump,
    bumpScale: 0.055,
    roughness: 0.72,
    metalness: 0.12,
    envMapIntensity: 0.2,
    clippingPlanes,
    clipShadows: true,
  });

  const glazed = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.28,
    metalness: 0.08,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.28,
    bumpMap: textures.stoneBump,
    bumpScale: 0.02,
    clippingPlanes,
    clipShadows: true,
  });

  const metal = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.34,
    metalness: 0.82,
    envMapIntensity: 0.58,
    bumpMap: textures.metalBump,
    bumpScale: 0.028,
    clippingPlanes,
    clipShadows: true,
  });

  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.22,
    metalness: 0.92,
    clearcoat: 0.45,
    envMapIntensity: 0.78,
    emissive: new THREE.Color(0x6b4610),
    emissiveIntensity: 0.42,
    bumpMap: textures.metalBump,
    bumpScale: 0.018,
    clippingPlanes,
    clipShadows: true,
  });

  const steel = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.68,
    envMapIntensity: 0.48,
    bumpMap: textures.metalBump,
    bumpScale: 0.024,
    clippingPlanes,
    clipShadows: true,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.65,
    transparent: true,
    opacity: isSoftwareGl ? 0.76 : 0.78,
    clippingPlanes,
    clipShadows: true,
  });

  const water = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.38,
    bumpMap: textures.waterBump,
    bumpScale: 0.06,
    transparent: true,
    opacity: 0.9,
    clippingPlanes,
  });

  // Glowing warm architectural windows, lanterns, furnace fireboxes & kintsugi crowns
  const emissive_warm = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xffb444),
    emissiveIntensity: 1.35,
    roughness: 0.28,
    metalness: 0.12,
    envMapIntensity: 0.25,
    clippingPlanes,
    clipShadows: true,
  });

  // Vivid luminous chaos mutant filaments, quantum crowns & arcane energy veins
  const emissive_anomaly = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x64d2eb),
    emissiveIntensity: 1.45,
    roughness: 0.2,
    metalness: 0.2,
    envMapIntensity: 0.25,
    clippingPlanes,
    clipShadows: true,
  });

  const buckets: Record<MaterialBucketKey, THREE.Material> = {
    matte,
    glazed,
    metal,
    gold,
    steel,
    glass,
    water,
    facade,
    emissive_warm,
    emissive_anomaly,
  };

  return {
    buckets,
    dispose: () => {
      Object.values(buckets).forEach((m) => m.dispose());
    },
  };
}
