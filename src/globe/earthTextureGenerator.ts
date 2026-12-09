import * as THREE from 'three';
import {
  CONTINENTAL_REGIONS,
  EARTH_LANDMASS_POLYGONS,
} from './earthGeography';
import type { PlanetaryState } from './planetaryEvolutionModel';

export interface EarthTextureSet {
  albedoMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
  dispose: () => void;
}

function lonToX(lon: number, width: number): number {
  return ((lon + 180) / 360) * width;
}

function latToY(lat: number, height: number): number {
  return ((90 - lat) / 180) * height;
}

function drawAllContinentsPath(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  ctx.beginPath();
  for (const poly of EARTH_LANDMASS_POLYGONS) {
    const pts = poly.points;
    if (pts.length === 0) continue;
    ctx.moveTo(lonToX(pts[0][0], width), latToY(pts[0][1], height));
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(lonToX(pts[i][0], width), latToY(pts[i][1], height));
    }
    ctx.closePath();
  }
}

/** Deterministic PRNG for repeatable high-detail geography textures */
function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateEarthTextures(
  state: PlanetaryState,
  maxAnisotropy: number,
): EarthTextureSet {
  const width = 1024;
  const height = 512;
  const pal = state.palette;

  // =========================================================================
  // 1. ALBEDO / BIOME MAP (Bathymetric Oceans + Rich Continental Biomes)
  // =========================================================================
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const actx = albedoCanvas.getContext('2d')!;

  const oceanGrad = actx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, pal.iceHex);
  oceanGrad.addColorStop(0.06, pal.oceanDeepHex);
  oceanGrad.addColorStop(0.48, pal.oceanShallowHex);
  oceanGrad.addColorStop(0.94, pal.oceanDeepHex);
  oceanGrad.addColorStop(1, pal.iceHex);
  actx.fillStyle = oceanGrad;
  actx.fillRect(0, 0, width, height);

  // Subtle bathymetric ocean trenches & current basins
  const randOcean = seededRand(1031);
  actx.save();
  actx.globalAlpha = 0.14;
  for (let i = 0; i < 64; i++) {
    const cx = randOcean() * width;
    const cy = (0.12 + randOcean() * 0.76) * height;
    const rx = 40 + randOcean() * 130;
    const ry = 14 + randOcean() * 40;
    const g = actx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, i % 2 === 0 ? pal.oceanShallowHex : pal.oceanDeepHex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    actx.fillStyle = g;
    actx.beginPath();
    actx.ellipse(cx, cy, rx, ry, (randOcean() - 0.5) * 0.4, 0, Math.PI * 2);
    actx.fill();
  }
  actx.restore();

  // Whisper-thin astronomical graticule over oceans
  actx.save();
  actx.strokeStyle = 'rgba(180, 218, 255, 0.055)';
  actx.lineWidth = 0.8;
  for (let lon = -150; lon <= 180; lon += 30) {
    const x = lonToX(lon, width);
    actx.beginPath();
    actx.moveTo(x, 0);
    actx.lineTo(x, height);
    actx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = latToY(lat, height);
    actx.beginPath();
    actx.moveTo(0, y);
    actx.lineTo(width, y);
    actx.stroke();
  }
  actx.restore();

  // Soft shallow continental shelf glow around coastlines
  actx.save();
  actx.lineJoin = 'round';
  actx.strokeStyle = pal.oceanShallowHex;
  actx.lineWidth = 11;
  actx.globalAlpha = 0.52;
  drawAllContinentsPath(actx, width, height);
  actx.stroke();
  actx.lineWidth = 5;
  actx.strokeStyle = pal.atmosphereGlowHex;
  actx.globalAlpha = 0.16;
  actx.stroke();
  actx.restore();

  // Clipped continental landmass biome shading
  actx.save();
  drawAllContinentsPath(actx, width, height);
  actx.clip();

  const desertSpan = 0.08 + pal.desertification * 0.14;
  const landGrad = actx.createLinearGradient(0, 0, 0, height);
  landGrad.addColorStop(0.0, pal.iceHex);
  landGrad.addColorStop(Math.min(0.16, 0.1 * pal.iceCapScale), pal.iceHex);
  landGrad.addColorStop(0.22, pal.landHighlandHex);
  landGrad.addColorStop(0.31, pal.landTemperateHex);
  landGrad.addColorStop(0.38, pal.landAridHex);
  landGrad.addColorStop(0.45 + desertSpan * 0.2, pal.landLushHex);
  landGrad.addColorStop(0.55, pal.landLushHex);
  landGrad.addColorStop(0.65, pal.landAridHex);
  landGrad.addColorStop(0.77, pal.landTemperateHex);
  landGrad.addColorStop(Math.max(0.84, 1 - 0.12 * pal.iceCapScale), pal.iceHex);
  landGrad.addColorStop(1.0, pal.iceHex);
  actx.fillStyle = landGrad;
  actx.fillRect(0, 0, width, height);

  // Geographic biome features (deserts, rainforests, mountain plateaus)
  const geoFeatures: Array<{ lon: number; lat: number; rx: number; ry: number; color: string; alpha: number }> = [
    { lon: 14, lat: 23, rx: 112, ry: 40, color: pal.landAridHex, alpha: 0.78 },
    { lon: 44, lat: 24, rx: 52, ry: 28, color: pal.landAridHex, alpha: 0.7 },
    { lon: 88, lat: 42, rx: 74, ry: 25, color: pal.landAridHex, alpha: 0.54 },
    { lon: 133, lat: -25, rx: 56, ry: 25, color: pal.landAridHex, alpha: 0.74 },
    { lon: -62, lat: -5, rx: 68, ry: 38, color: pal.landLushHex, alpha: 0.82 },
    { lon: 22, lat: 0, rx: 50, ry: 30, color: pal.landLushHex, alpha: 0.78 },
    { lon: 108, lat: 4, rx: 58, ry: 28, color: pal.landLushHex, alpha: 0.75 },
    { lon: 112, lat: 31, rx: 52, ry: 26, color: pal.landTemperateHex, alpha: 0.66 },
    { lon: 15, lat: 50, rx: 65, ry: 22, color: pal.landTemperateHex, alpha: 0.68 },
    { lon: 86, lat: 32, rx: 55, ry: 20, color: pal.landHighlandHex, alpha: 0.8 },
    { lon: -112, lat: 42, rx: 32, ry: 55, color: pal.landHighlandHex, alpha: 0.58 },
    { lon: -70, lat: -20, rx: 18, ry: 72, color: pal.landHighlandHex, alpha: 0.74 },
  ];

  for (const f of geoFeatures) {
    const fx = lonToX(f.lon, width);
    const fy = latToY(f.lat, height);
    const r = Math.max(f.rx, f.ry);
    const g = actx.createRadialGradient(fx, fy, 4, fx, fy, r);
    g.addColorStop(0, f.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    actx.save();
    actx.globalAlpha = f.alpha;
    actx.fillStyle = g;
    actx.beginPath();
    actx.ellipse(fx, fy, f.rx, f.ry, 0, 0, Math.PI * 2);
    actx.fill();
    actx.restore();
  }

  // Organic multi-scale terrain relief mottling
  const randLand = seededRand(8821);
  for (let i = 0; i < 1100; i++) {
    const x = randLand() * width;
    const y = (0.08 + randLand() * 0.84) * height;
    const rad = 1.5 + randLand() * 11;
    actx.fillStyle = randLand() > 0.48 ? 'rgba(255,255,255,0.05)' : 'rgba(8,12,20,0.08)';
    actx.beginPath();
    actx.arc(x, y, rad, 0, Math.PI * 2);
    actx.fill();
  }
  actx.restore();

  // Natural dark shoreline definition (no artificial white cutout line)
  actx.save();
  actx.lineJoin = 'round';
  actx.strokeStyle = 'rgba(6, 16, 30, 0.38)';
  actx.lineWidth = 1.4;
  drawAllContinentsPath(actx, width, height);
  actx.stroke();
  actx.restore();

  // =========================================================================
  // 2. BUMP / TOPOGRAPHIC RELIEF MAP
  // =========================================================================
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#181818';
  bctx.fillRect(0, 0, width, height);

  bctx.fillStyle = '#6c6c6c';
  drawAllContinentsPath(bctx, width, height);
  bctx.fill();

  bctx.save();
  drawAllContinentsPath(bctx, width, height);
  bctx.clip();
  const mountainChains: Array<[number, number, number, number]> = [
    [85, 32, 48, 16],
    [-70, -20, 14, 70],
    [-112, 44, 24, 54],
    [12, 46, 26, 12],
    [38, 6, 18, 36],
  ];
  for (const [lon, lat, rx, ry] of mountainChains) {
    const x = lonToX(lon, width);
    const y = latToY(lat, height);
    const g = bctx.createRadialGradient(x, y, 2, x, y, Math.max(rx, ry));
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, 'rgba(108,108,108,0)');
    bctx.fillStyle = g;
    bctx.beginPath();
    bctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    bctx.fill();
  }
  bctx.restore();

  // =========================================================================
  // 3. CRISP SATELLITE-GRADE NIGHT CITY LIGHTS & CONTINENTAL CORRIDORS
  // =========================================================================
  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const ectx = emissiveCanvas.getContext('2d')!;
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, width, height);

  const regionStateMap = new Map(state.regions.map((r) => [r.id, r]));
  const randCity = seededRand(4207 + state.epoch * 97);

  // Clip city lights strictly inside landmass polygons so cities never bleed into ocean
  ectx.save();
  drawAllContinentsPath(ectx, width, height);
  ectx.clip();

  for (const regionDef of CONTINENTAL_REGIONS) {
    const regState = regionStateMap.get(regionDef.id);
    if (!regState) continue;
    const hubs = regionDef.cityHubs;
    const intensity = regState.cityLightWeight;

    // Fine capillary transport filaments between cities inside each continent
    if (state.epoch >= 2) {
      ectx.strokeStyle = pal.cityLightSecondaryHex;
      ectx.lineWidth = state.epoch >= 4 ? 0.9 : 0.6;
      ectx.globalAlpha = Math.min(0.42, 0.1 + intensity * 0.22);

      for (let i = 0; i < hubs.length; i++) {
        for (let j = i + 1; j < hubs.length; j++) {
          const x1 = lonToX(hubs[i][1], width);
          const y1 = latToY(hubs[i][0], height);
          const x2 = lonToX(hubs[j][1], width);
          const y2 = latToY(hubs[j][0], height);
          if (Math.hypot(x2 - x1, y2 - y1) > 180) continue;

          ectx.beginPath();
          ectx.moveTo(x1, y1);
          if (pal.corridorStyle === 'orthogonal') {
            ectx.lineTo(x2, y1);
            ectx.lineTo(x2, y2);
          } else {
            const mx = (x1 + x2) * 0.5 + (randCity() - 0.5) * 10;
            const my = (y1 + y2) * 0.5 + (randCity() - 0.5) * 8;
            ectx.quadraticCurveTo(mx, my, x2, y2);
          }
          ectx.stroke();
        }
      }
    }

    // Fine-grained multi-scale metropolitan constellations (no giant polka-dot blotches)
    for (const [lat, lon, w] of hubs) {
      const cx = lonToX(lon, width);
      const cy = latToY(lat, height);
      const haloR = (3.4 + state.epoch * 1.45) * w * Math.sqrt(intensity);

      const g = ectx.createRadialGradient(cx, cy, 0.3, cx, cy, haloR);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.24, pal.cityLightHex);
      g.addColorStop(0.65, pal.cityLightSecondaryHex);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ectx.globalAlpha = Math.min(0.75, 0.25 + intensity * 0.38);
      ectx.fillStyle = g;
      ectx.beginPath();
      ectx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ectx.fill();

      // DNA-specific delicate micro-geometry around hubs
      if (pal.corridorStyle === 'acoustic_rings' && state.epoch >= 2) {
        ectx.strokeStyle = pal.cityLightHex;
        ectx.lineWidth = 0.65;
        ectx.globalAlpha = 0.36;
        ectx.beginPath();
        ectx.arc(cx, cy, haloR * 0.95, 0, Math.PI * 2);
        ectx.stroke();
      } else if (pal.corridorStyle === 'fortress_hex') {
        ectx.strokeStyle = pal.cityLightSecondaryHex;
        ectx.lineWidth = 0.75;
        ectx.globalAlpha = 0.42;
        ectx.strokeRect(cx - haloR * 0.55, cy - haloR * 0.55, haloR * 1.1, haloR * 1.1);
      }

      // Crisp urban constellation micro-sparkles spreading along metropolitan belts
      const townCount = 12 + state.epoch * 7;
      for (let t = 0; t < townCount; t++) {
        const angle = randCity() * Math.PI * 2;
        const spread = Math.pow(randCity(), 0.72) * (haloR * 2.25);
        const tx = cx + Math.cos(angle) * spread;
        const ty = cy + Math.sin(angle) * spread * 0.72;
        const sz = randCity() > 0.78 ? 1.7 : 1.1;
        ectx.fillStyle = randCity() > 0.3 ? pal.cityLightHex : '#FFFFFF';
        ectx.globalAlpha = (0.28 + randCity() * 0.58) * Math.min(1, intensity);
        ectx.fillRect(tx, ty, sz, sz);
      }
    }
  }
  ectx.restore();

  // =========================================================================
  // 4. PROCEDURAL CLOUD LAYER MAP
  // =========================================================================
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 512;
  cloudCanvas.height = 256;
  const cctx = cloudCanvas.getContext('2d')!;
  cctx.clearRect(0, 0, 512, 256);

  const randCloud = seededRand(state.isEarthZero ? 5501 : 7717);
  for (let i = 0; i < 120; i++) {
    const cx = randCloud() * 512;
    const cy = (0.08 + randCloud() * 0.84) * 256;
    const rx = 18 + randCloud() * 54;
    const ry = 4 + randCloud() * 12;
    const g = cctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    g.addColorStop(0, pal.cloudTintHex);
    g.addColorStop(0.5, pal.cloudTintHex);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    cctx.save();
    cctx.globalAlpha = (0.1 + randCloud() * 0.22) * (pal.cloudOpacity / 0.38);
    cctx.fillStyle = g;
    cctx.translate(cx, cy);
    cctx.rotate((randCloud() - 0.5) * 0.35);
    cctx.beginPath();
    cctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    cctx.fill();
    cctx.restore();
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;
  albedoMap.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.ClampToEdgeWrapping;
  emissiveMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.wrapS = THREE.RepeatWrapping;
  cloudMap.wrapT = THREE.ClampToEdgeWrapping;

  return {
    albedoMap,
    emissiveMap,
    bumpMap,
    cloudMap,
    dispose: () => {
      albedoMap.dispose();
      emissiveMap.dispose();
      bumpMap.dispose();
      cloudMap.dispose();
    },
  };
}
