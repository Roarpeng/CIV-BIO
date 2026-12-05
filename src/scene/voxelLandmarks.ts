import * as THREE from 'three';
import { HALF_GRID, type HeroLandmarkSpec } from './voxelWorldBuilder';
import type { ProceduralTextureSuite } from './voxelMaterials';

export interface BuiltLandmark {
  group: THREE.Group;
  spec: HeroLandmarkSpec;
  spinners: Array<{ obj: THREE.Object3D; axis: 'x' | 'y' | 'z'; speed: number }>;
  bobbers: Array<{ obj: THREE.Object3D; baseY: number; amp: number; speed: number }>;
  dispose: () => void;
}

/**
 * Helper to create a clean toothed brass gear geometry via ExtrudeGeometry.
 */
function createGearGeometry(outerR: number, innerR: number, teeth: number, depth: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.25;
    const a2 = a0 + step * 0.5;
    const a3 = a0 + step * 0.75;
    const x0 = Math.cos(a0) * innerR;
    const y0 = Math.sin(a0) * innerR;
    if (i === 0) shape.moveTo(x0, y0);
    else shape.lineTo(x0, y0);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR * 0.38, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

/**
 * Builds composite 5-12 part sculpted museum-miniature architectural Hero Landmarks
 * pivoted at bottom-center (y = 0 sits strictly flush on terrain baseY), with distinct
 * PBR roughness/metalness contrast and clipping-plane support for the Mirror Split Curtain.
 */
export function buildHeroLandmarkMesh(
  spec: HeroLandmarkSpec,
  clipPlane: THREE.Plane,
  textures: ProceduralTextureSuite,
): BuiltLandmark {
  const group = new THREE.Group();
  group.position.set(spec.gridX - HALF_GRID + 0.5, spec.baseY, spec.gridZ - HALF_GRID + 0.5);
  group.scale.setScalar(spec.scale);
  group.userData.landmarkSpec = spec;

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const spinners: BuiltLandmark['spinners'] = [];
  const bobbers: BuiltLandmark['bobbers'] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  const clip = [clipPlane];

  // Tactile museum artifact PBR material palette (varied roughness >= 0.25 between adjacent parts)
  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd7cebe,
      roughness: 0.88,
      metalness: 0.04,
      bumpMap: textures.stoneBump,
      bumpScale: 0.028,
      clippingPlanes: clip,
      clipShadows: true,
    }),
  );

  const primaryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: spec.accentHex,
      roughness: spec.kind === 'bronze_acoustic_hall' || spec.kind === 'steel_rail_monolith' ? 0.34 : 0.72,
      metalness: spec.kind === 'bronze_acoustic_hall' || spec.kind === 'steel_rail_monolith' ? 0.72 : 0.12,
      bumpMap: textures.stoneBump,
      bumpScale: 0.025,
      clippingPlanes: clip,
      clipShadows: true,
    }),
  );

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: spec.secondaryHex,
      roughness: 0.22,
      metalness: 0.88,
      clearcoat: 0.4,
      bumpMap: textures.metalBump,
      bumpScale: 0.016,
      clippingPlanes: clip,
      clipShadows: true,
    }),
  );

  const glassAccentMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: spec.secondaryHex,
      roughness: 0.1,
      metalness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.76,
      emissive: new THREE.Color(spec.secondaryHex),
      emissiveIntensity: 0.22,
      clippingPlanes: clip,
      clipShadows: true,
    }),
  );

  const addMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.landmarkSpec = spec;
    group.add(m);
    return m;
  };

  // Universal museum stepped stone plinth so EVERY landmark is firmly grounded with zero floating!
  addMesh(trackGeo(new THREE.BoxGeometry(3.2, 0.34, 3.2)), plinthMat, 0, 0.17, 0);
  addMesh(trackGeo(new THREE.BoxGeometry(2.6, 0.26, 2.6)), plinthMat, 0, 0.47, 0);

  switch (spec.kind) {
    case 'quantum_cryo_sanctuary': {
      // Iconic golden dilution-refrigerator quantum chandelier inside open museum colonnade + rotating qubit rings!
      for (const [cx, cz] of [
        [-1.0, -1.0],
        [1.0, -1.0],
        [-1.0, 1.0],
        [1.0, 1.0],
      ]) {
        addMesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 3.3, 12)), plinthMat, cx, 2.25, cz);
      }
      // Crown canopy ring
      addMesh(trackGeo(new THREE.CylinderGeometry(1.45, 1.55, 0.28, 24)), plinthMat, 0, 3.95, 0);
      addMesh(trackGeo(new THREE.TorusGeometry(1.38, 0.07, 10, 32)), brassMat, 0, 4.12, 0, Math.PI / 2);

      // Tiered golden dilution-refrigerator plates descending from canopy
      const tierRadii = [0.95, 0.76, 0.58, 0.42];
      tierRadii.forEach((rad, i) => {
        addMesh(trackGeo(new THREE.CylinderGeometry(rad, rad, 0.12, 20)), brassMat, 0, 3.55 - i * 0.56, 0);
      });
      // Vertical gold coaxial cryostat core
      addMesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.08, 2.3, 12)), brassMat, 0, 2.65, 0);
      // Glowing sapphire-crystal quantum processor chip at bottom tip + orbiting coherence halo
      const coreChip = addMesh(trackGeo(new THREE.OctahedronGeometry(0.36, 0)), glassAccentMat, 0, 1.28, 0);
      spinners.push({ obj: coreChip, axis: 'y', speed: 1.4 });
      bobbers.push({ obj: coreChip, baseY: 1.28, amp: 0.09, speed: 2.2 });

      const outerHalo = addMesh(trackGeo(new THREE.TorusGeometry(1.05, 0.05, 10, 36)), glassAccentMat, 0, 2.2, 0, 0.45, 0, 0.2);
      spinners.push({ obj: outerHalo, axis: 'y', speed: spec.rotationSpeed });
      break;
    }

    case 'bronze_acoustic_hall': {
      // Knocked-out Glass: opaque dark-patinated bronze chamber + sweeping golden parabolic acoustic dish!
      addMesh(trackGeo(new THREE.CylinderGeometry(1.18, 1.32, 2.0, 8)), primaryMat, 0, 1.6, 0);
      addMesh(trackGeo(new THREE.CylinderGeometry(1.02, 1.18, 0.5, 8)), primaryMat, 0, 2.85, 0);
      // Gold kintsugi ribs around chamber
      for (let i = 0; i < 4; i++) {
        addMesh(trackGeo(new THREE.BoxGeometry(2.58, 0.12, 0.14)), brassMat, 0, 1.65, 0, 0, (i * Math.PI) / 4);
      }
      // Rotating acoustic dish turret on roof
      const turret = new THREE.Group();
      turret.position.set(0, 3.15, 0);
      const dishPoints = [
        new THREE.Vector2(0.02, 0),
        new THREE.Vector2(0.42, 0.08),
        new THREE.Vector2(0.82, 0.34),
        new THREE.Vector2(1.05, 0.68),
      ];
      const dish = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(dishPoints, 20)), brassMat);
      dish.rotation.x = Math.PI * 0.34;
      dish.position.set(0, 0.55, 0);
      dish.castShadow = true;
      turret.add(dish);
      const needle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.08, 0.9, 8)), brassMat);
      needle.rotation.x = Math.PI * 0.34;
      needle.position.set(0, 0.72, 0.3);
      turret.add(needle);
      group.add(turret);
      spinners.push({ obj: turret, axis: 'y', speed: spec.rotationSpeed });
      break;
    }

    case 'martial_meridian_monastery': {
      // Knocked-out Willow/Antibiotics: terraced sandstone martial pagoda + floating golden meridian rings!
      addMesh(trackGeo(new THREE.BoxGeometry(2.2, 0.75, 2.2)), primaryMat, 0, 0.96, 0);
      addMesh(trackGeo(new THREE.BoxGeometry(1.7, 0.75, 1.7)), primaryMat, 0, 1.7, 0);
      addMesh(trackGeo(new THREE.BoxGeometry(1.2, 0.85, 1.2)), primaryMat, 0, 2.48, 0);
      // Stepped golden pagoda eaves
      addMesh(trackGeo(new THREE.BoxGeometry(2.55, 0.14, 2.55)), brassMat, 0, 1.38, 0);
      addMesh(trackGeo(new THREE.BoxGeometry(2.05, 0.14, 2.05)), brassMat, 0, 2.12, 0);
      addMesh(trackGeo(new THREE.ConeGeometry(1.15, 0.9, 4)), brassMat, 0, 3.35, 0, 0, Math.PI / 4);
      // Levitating meridian rings
      const r1 = addMesh(trackGeo(new THREE.TorusGeometry(1.25, 0.06, 10, 32)), brassMat, 0, 2.6, 0, Math.PI / 3, 0, 0.2);
      const r2 = addMesh(trackGeo(new THREE.TorusGeometry(0.95, 0.05, 10, 28)), brassMat, 0, 3.1, 0, -Math.PI / 3, 0, -0.3);
      spinners.push({ obj: r1, axis: 'y', speed: spec.rotationSpeed });
      spinners.push({ obj: r2, axis: 'y', speed: -spec.rotationSpeed * 1.3 });
      break;
    }

    case 'armillary_star_tower': {
      // Knocked-out Compass: verdigris stone observatory tower crowned with rotating bronze armillary sphere!
      addMesh(trackGeo(new THREE.CylinderGeometry(0.95, 1.25, 2.3, 12)), primaryMat, 0, 1.75, 0);
      addMesh(trackGeo(new THREE.CylinderGeometry(1.18, 1.05, 0.25, 12)), plinthMat, 0, 2.98, 0);
      // Giant interlocking brass armillary rings
      const sphereGroup = new THREE.Group();
      sphereGroup.position.set(0, 4.15, 0);
      const ringA = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.02, 0.065, 10, 32)), brassMat);
      const ringB = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.86, 0.055, 10, 28)), brassMat);
      ringB.rotation.x = Math.PI / 2.2;
      const ringC = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.7, 0.045, 10, 24)), brassMat);
      ringC.rotation.y = Math.PI / 3;
      ringC.rotation.z = Math.PI / 4;
      const starCore = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 14, 14)), glassAccentMat);
      sphereGroup.add(ringA, ringB, ringC, starCore);
      group.add(sphereGroup);
      spinners.push({ obj: sphereGroup, axis: 'y', speed: spec.rotationSpeed });
      spinners.push({ obj: ringB, axis: 'x', speed: spec.rotationSpeed * 0.7 });
      break;
    }

    case 'clockwork_bastion': {
      // Knocked-out Gunpowder: medieval fortified stone castle keep with giant interlocking rotating brass gears!
      addMesh(trackGeo(new THREE.BoxGeometry(2.1, 2.2, 2.1)), primaryMat, 0, 1.7, 0);
      // 4 crenellated corner turrets
      for (const [cx, cz] of [
        [-1.0, -1.0],
        [1.0, -1.0],
        [-1.0, 1.0],
        [1.0, 1.0],
      ]) {
        addMesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.35, 2.8, 10)), plinthMat, cx, 2.0, cz);
        addMesh(trackGeo(new THREE.ConeGeometry(0.4, 0.65, 10)), brassMat, cx, 3.7, cz);
      }
      // Giant interlocking rotating brass gears mounted vertically & horizontally!
      const gear1 = addMesh(trackGeo(createGearGeometry(1.05, 0.84, 12, 0.16)), brassMat, 0, 2.2, 1.16);
      const gear2 = addMesh(trackGeo(createGearGeometry(0.78, 0.62, 10, 0.16)), brassMat, 1.16, 2.55, 0, 0, Math.PI / 2);
      const crownGear = addMesh(trackGeo(createGearGeometry(1.12, 0.9, 14, 0.18)), brassMat, 0, 3.1, 0, Math.PI / 2);
      spinners.push({ obj: gear1, axis: 'z', speed: spec.rotationSpeed });
      spinners.push({ obj: gear2, axis: 'x', speed: -spec.rotationSpeed * 1.2 });
      spinners.push({ obj: crownGear, axis: 'y', speed: spec.rotationSpeed * 0.65 });
      break;
    }

    case 'steel_rail_monolith': {
      // Knocked-out Rubber: stark orthogonal cold-steel cantilevered gantry tower
      addMesh(trackGeo(new THREE.BoxGeometry(1.9, 3.1, 1.9)), primaryMat, 0, 2.15, 0);
      addMesh(trackGeo(new THREE.BoxGeometry(3.1, 0.28, 0.55)), brassMat, 0, 2.4, 0);
      addMesh(trackGeo(new THREE.BoxGeometry(0.55, 0.28, 3.1)), brassMat, 0, 3.1, 0);
      addMesh(trackGeo(new THREE.BoxGeometry(1.25, 1.1, 1.25)), primaryMat, 0, 4.1, 0);
      const scanner = addMesh(trackGeo(new THREE.BoxGeometry(1.7, 0.18, 0.26)), glassAccentMat, 0, 4.8, 0);
      spinners.push({ obj: scanner, axis: 'y', speed: spec.rotationSpeed * 1.8 });
      break;
    }

    case 'lacquer_organic_pavilion': {
      // Knocked-out Ceramic: curved cinnabar lacquer layered pavilion with golden ridge ribs
      const domePts = [
        new THREE.Vector2(0.02, 2.4),
        new THREE.Vector2(0.55, 2.1),
        new THREE.Vector2(1.15, 1.2),
        new THREE.Vector2(1.38, 0.2),
        new THREE.Vector2(1.1, 0),
      ];
      addMesh(trackGeo(new THREE.LatheGeometry(domePts, 18)), primaryMat, 0, 0.6, 0);
      addMesh(trackGeo(new THREE.TorusGeometry(1.24, 0.08, 10, 28)), brassMat, 0, 1.25, 0, Math.PI / 2);
      addMesh(trackGeo(new THREE.TorusGeometry(0.88, 0.07, 10, 24)), brassMat, 0, 2.05, 0, Math.PI / 2);
      const finial = addMesh(trackGeo(new THREE.SphereGeometry(0.32, 16, 16)), brassMat, 0, 3.35, 0);
      bobbers.push({ obj: finial, baseY: 3.35, amp: 0.08, speed: 1.8 });
      break;
    }

    case 'pottery_kiln_citadel': {
      // E1 Dawn of Pottery: sculpted terracotta beehive dragon-kiln + amphora spire
      const kilnPts = [
        new THREE.Vector2(0.02, 2.55),
        new THREE.Vector2(0.38, 2.45),
        new THREE.Vector2(0.65, 1.9),
        new THREE.Vector2(1.12, 1.1),
        new THREE.Vector2(1.22, 0.0),
      ];
      addMesh(trackGeo(new THREE.LatheGeometry(kilnPts, 18)), primaryMat, 0, 0.6, 0);
      addMesh(trackGeo(new THREE.CylinderGeometry(0.48, 0.56, 1.1, 14)), primaryMat, 0.95, 1.15, 0.65);
      addMesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.5, 0.85, 14)), primaryMat, -0.95, 1.0, -0.55);
      addMesh(trackGeo(new THREE.TorusGeometry(0.42, 0.08, 10, 20)), brassMat, 0, 3.12, 0, Math.PI / 2);
      break;
    }

    case 'steam_mill_foundry': {
      // E2/E3 Steam & Foundry: brick boiler hall + twin tall smokestacks + rotating flywheel
      addMesh(trackGeo(new THREE.BoxGeometry(2.3, 1.65, 1.85)), primaryMat, 0, 1.42, 0);
      addMesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.34, 3.2, 12)), plinthMat, -0.7, 2.75, -0.45);
      addMesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.32, 2.8, 12)), plinthMat, 0.65, 2.55, -0.45);
      addMesh(trackGeo(new THREE.TorusGeometry(0.28, 0.06, 8, 16)), brassMat, -0.7, 4.3, -0.45, Math.PI / 2);
      const flywheel = addMesh(trackGeo(createGearGeometry(0.85, 0.68, 10, 0.14)), brassMat, 0, 1.55, 1.05);
      spinners.push({ obj: flywheel, axis: 'z', speed: spec.rotationSpeed * 1.4 });
      break;
    }

    case 'wind_water_array': {
      // Knocked-out Steam/Fossil: graceful stone windmill tower with 4-blade timber-brass rotor!
      addMesh(trackGeo(new THREE.CylinderGeometry(0.65, 1.12, 2.85, 12)), primaryMat, 0, 2.02, 0);
      addMesh(trackGeo(new THREE.ConeGeometry(0.78, 0.85, 12)), brassMat, 0, 3.85, 0);
      const rotor = new THREE.Group();
      rotor.position.set(0, 3.15, 0.82);
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.55, 0.06)), brassMat);
        arm.position.set(
          Math.cos((i * Math.PI) / 2) * 0.72,
          Math.sin((i * Math.PI) / 2) * 0.72,
          0,
        );
        arm.rotation.z = (i * Math.PI) / 2 + Math.PI / 2;
        arm.castShadow = true;
        rotor.add(arm);
      }
      group.add(rotor);
      spinners.push({ obj: rotor, axis: 'z', speed: spec.rotationSpeed * 1.6 });
      break;
    }

    case 'nuclear_cooling_complex': {
      // E4 Nuclear: twin sculptural hyperbolic cooling towers + Cherenkov sapphire reactor dome
      const hyperPts = [
        new THREE.Vector2(0.85, 0),
        new THREE.Vector2(0.62, 1.1),
        new THREE.Vector2(0.54, 1.9),
        new THREE.Vector2(0.68, 2.6),
      ];
      const hGeo = trackGeo(new THREE.LatheGeometry(hyperPts, 18));
      addMesh(hGeo, plinthMat, -0.7, 0.6, -0.4);
      addMesh(hGeo, plinthMat, 0.78, 0.6, -0.45);
      addMesh(trackGeo(new THREE.SphereGeometry(0.78, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2)), glassAccentMat, 0.05, 0.65, 0.78);
      break;
    }

    case 'spaceport_gantry': {
      // E4 Spaceflight: launch gantry tower + sleek ivory-and-vermilion orbital rocket!
      addMesh(trackGeo(new THREE.BoxGeometry(0.52, 3.6, 0.52)), brassMat, -0.78, 2.4, 0);
      addMesh(trackGeo(new THREE.BoxGeometry(0.8, 0.14, 0.24)), brassMat, -0.35, 3.3, 0);
      addMesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.42, 2.6, 16)), primaryMat, 0.3, 1.95, 0);
      addMesh(trackGeo(new THREE.ConeGeometry(0.32, 1.05, 16)), brassMat, 0.3, 3.76, 0);
      for (let i = 0; i < 3; i++) {
        const ang = (i * Math.PI * 2) / 3;
        addMesh(trackGeo(new THREE.BoxGeometry(0.12, 0.65, 0.38)), brassMat, 0.3 + Math.cos(ang) * 0.42, 0.92, Math.sin(ang) * 0.42, 0, -ang);
      }
      break;
    }

    case 'tokamak_fusion_ring': {
      // E5 Fusion: magnetic-confinement amber stellar torus + brass field coils
      addMesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.32, 0.85, 20)), plinthMat, 0, 1.02, 0);
      const plasma = addMesh(trackGeo(new THREE.TorusGeometry(0.95, 0.3, 16, 36)), glassAccentMat, 0, 1.85, 0, Math.PI / 2);
      spinners.push({ obj: plasma, axis: 'y', speed: spec.rotationSpeed });
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI * 2) / 6;
        addMesh(
          trackGeo(new THREE.TorusGeometry(0.42, 0.07, 8, 18)),
          brassMat,
          Math.cos(ang) * 0.95,
          1.85,
          Math.sin(ang) * 0.95,
          0,
          -ang,
        );
      }
      break;
    }

    case 'photonic_prism_mind': {
      // Knocked-out Copper/Silicon: crystalline optical prism cluster
      addMesh(trackGeo(new THREE.CylinderGeometry(0.4, 0.85, 3.4, 6)), glassAccentMat, 0, 2.3, 0);
      addMesh(trackGeo(new THREE.CylinderGeometry(0.25, 0.55, 2.3, 6)), glassAccentMat, 0.82, 1.75, 0.45, 0.14, 0, -0.18);
      addMesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.5, 2.0, 6)), glassAccentMat, -0.78, 1.6, -0.4, -0.15, 0, 0.16);
      const orbitRing = addMesh(trackGeo(new THREE.TorusGeometry(1.1, 0.05, 8, 28)), brassMat, 0, 2.8, 0, Math.PI / 3);
      spinners.push({ obj: orbitRing, axis: 'y', speed: spec.rotationSpeed });
      break;
    }

    case 'bio_mycelium_dome': {
      // Bio-Compute / CRISPR: translucent botanical geodesic dome + floating emerald spore nucleus
      addMesh(trackGeo(new THREE.SphereGeometry(1.22, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2)), glassAccentMat, 0, 0.62, 0);
      addMesh(trackGeo(new THREE.TorusGeometry(1.22, 0.07, 10, 28)), brassMat, 0, 0.66, 0, Math.PI / 2);
      const helix = addMesh(trackGeo(new THREE.TorusKnotGeometry(0.42, 0.09, 48, 8, 2, 3)), primaryMat, 0, 1.38, 0);
      spinners.push({ obj: helix, axis: 'y', speed: spec.rotationSpeed });
      break;
    }

    case 'supercond_maglev_spire': {
      // Singularity: Room-Temp Superconductor levitating sapphire-and-gold crystal tower!
      addMesh(trackGeo(new THREE.TorusGeometry(1.18, 0.12, 12, 32)), brassMat, 0, 0.85, 0, Math.PI / 2);
      const floatCore = new THREE.Group();
      floatCore.position.set(0, 2.55, 0);
      const topCone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.76, 1.9, 6)), glassAccentMat);
      topCone.position.y = 0.95;
      const botCone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.76, 1.2, 6)), brassMat);
      botCone.rotation.x = Math.PI;
      botCone.position.y = -0.6;
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.02, 0.06, 10, 30)), brassMat);
      ring.rotation.x = Math.PI / 2;
      floatCore.add(topCone, botCone, ring);
      group.add(floatCore);
      spinners.push({ obj: floatCore, axis: 'y', speed: spec.rotationSpeed });
      bobbers.push({ obj: floatCore, baseY: 2.55, amp: 0.22, speed: 2.4 });
      break;
    }

    case 'iron_curtain_citadel': {
      // Singularity: Absolute Weapon -> obsidian fortress monolith with crimson-bronze perimeter bastions
      addMesh(trackGeo(new THREE.BoxGeometry(1.6, 3.6, 1.6)), primaryMat, 0, 2.4, 0);
      addMesh(trackGeo(new THREE.ConeGeometry(1.15, 0.9, 4)), brassMat, 0, 4.65, 0, 0, Math.PI / 4);
      addMesh(trackGeo(new THREE.BoxGeometry(2.9, 1.15, 0.38)), primaryMat, 0, 1.18, 1.25);
      addMesh(trackGeo(new THREE.BoxGeometry(2.9, 1.15, 0.38)), primaryMat, 0, 1.18, -1.25);
      break;
    }

    case 'theocracy_sun_cathedral': {
      // Moral Theocracy / Purification Purge -> grand ivory colonnade cathedral + blazing golden dome & sun-ring halo
      addMesh(trackGeo(new THREE.CylinderGeometry(1.25, 1.38, 1.55, 12)), primaryMat, 0, 1.38, 0);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        addMesh(
          trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 2.1, 10)),
          plinthMat,
          Math.cos(ang) * 1.18,
          1.65,
          Math.sin(ang) * 1.18,
        );
      }
      addMesh(
        trackGeo(new THREE.SphereGeometry(1.12, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2)),
        brassMat,
        0,
        2.15,
        0,
      );
      addMesh(trackGeo(new THREE.ConeGeometry(0.28, 1.15, 8)), brassMat, 0, 3.75, 0);
      const sunHalo = addMesh(
        trackGeo(new THREE.TorusGeometry(1.38, 0.08, 10, 32)),
        glassAccentMat,
        0,
        3.2,
        0,
        Math.PI / 2.6,
        0,
        0,
      );
      spinners.push({ obj: sunHalo, axis: 'y', speed: spec.rotationSpeed });
      bobbers.push({ obj: sunHalo, baseY: 3.2, amp: 0.1, speed: 1.9 });
      break;
    }

    case 'usurper_obsidian_spire': {
      // Predator Usurper -> fractured alabaster dome pierced by jagged dark-obsidian & gold parasitic hex-spires
      addMesh(
        trackGeo(new THREE.SphereGeometry(1.18, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45)),
        plinthMat,
        0,
        0.62,
        0,
      );
      addMesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.68, 3.7, 6)), primaryMat, 0, 2.45, 0);
      addMesh(trackGeo(new THREE.ConeGeometry(0.42, 1.25, 6)), brassMat, 0, 4.85, 0);
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
        addMesh(
          trackGeo(new THREE.ConeGeometry(0.32, 2.2, 5)),
          primaryMat,
          Math.cos(ang) * 0.86,
          1.65,
          Math.sin(ang) * 0.86,
          Math.sin(ang) * 0.28,
          ang,
          -Math.cos(ang) * 0.28,
        );
      }
      const crownRing = addMesh(
        trackGeo(new THREE.TorusGeometry(0.92, 0.06, 8, 24)),
        glassAccentMat,
        0,
        3.55,
        0,
        Math.PI / 3,
        0,
        0.25,
      );
      spinners.push({ obj: crownRing, axis: 'y', speed: -spec.rotationSpeed * 1.4 });
      break;
    }

    case 'chaos_mutant_monument': {
      // Colossal, unmistakable Chaotic Mutation Mega-Structure driven by ChaosOperator!
      const glowCoreMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: spec.accentHex,
          emissive: new THREE.Color(spec.accentHex),
          emissiveIntensity: 0.95,
          roughness: 0.22,
          metalness: 0.25,
          clippingPlanes: clip,
          clipShadows: true,
        }),
      );
      const darkObsidianMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x2a2d36,
          roughness: 0.36,
          metalness: 0.72,
          bumpMap: textures.metalBump,
          bumpScale: 0.02,
          clippingPlanes: clip,
          clipShadows: true,
        }),
      );

      // Glowing stepped base pedestal aura ring
      addMesh(trackGeo(new THREE.TorusGeometry(1.38, 0.075, 10, 32)), glowCoreMat, 0, 0.72, 0, Math.PI / 2);

      const op = spec.chaosOperator ?? 'spawn';
      if (op === 'collision_fusion') {
        // Twin Interlocking Plasma Collider Arches + hovering glowing dodecahedron fusion core
        const arch1 = addMesh(trackGeo(new THREE.TorusGeometry(1.22, 0.14, 12, 32, Math.PI)), darkObsidianMat, 0, 0.75, 0, 0, Math.PI / 4);
        const arch2 = addMesh(trackGeo(new THREE.TorusGeometry(1.22, 0.14, 12, 32, Math.PI)), brassMat, 0, 0.75, 0, 0, -Math.PI / 4);
        arch1.castShadow = true;
        arch2.castShadow = true;
        const core = addMesh(trackGeo(new THREE.DodecahedronGeometry(0.62, 0)), glowCoreMat, 0, 2.35, 0);
        const halo1 = addMesh(trackGeo(new THREE.TorusGeometry(1.05, 0.055, 8, 32)), glowCoreMat, 0, 2.35, 0, Math.PI / 3);
        const halo2 = addMesh(trackGeo(new THREE.TorusGeometry(1.28, 0.045, 8, 32)), brassMat, 0, 2.35, 0, -Math.PI / 3);
        spinners.push({ obj: core, axis: 'y', speed: spec.rotationSpeed * 1.4 });
        spinners.push({ obj: halo1, axis: 'z', speed: spec.rotationSpeed * 1.6 });
        spinners.push({ obj: halo2, axis: 'x', speed: -spec.rotationSpeed * 1.2 });
        bobbers.push({ obj: core, baseY: 2.35, amp: 0.18, speed: 2.8 });
      } else if (op === 'hypertrophic_takeover') {
        // Sprawling colossal glowing vascular/fungal crown engulfing rooftops
        addMesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.78, 2.5, 8)), darkObsidianMat, 0, 1.85, 0);
        const canopy = addMesh(trackGeo(new THREE.SphereGeometry(1.42, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)), glowCoreMat, 0, 2.7, 0);
        canopy.scale.set(1.1, 0.62, 1.1);
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2;
          const tendril = addMesh(
            trackGeo(new THREE.CylinderGeometry(0.08, 0.18, 1.8, 6)),
            brassMat,
            Math.cos(ang) * 0.82,
            1.65,
            Math.sin(ang) * 0.82,
            Math.sin(ang) * 0.42,
            0,
            -Math.cos(ang) * 0.42,
          );
          tendril.castShadow = true;
        }
        const crownOrb = addMesh(trackGeo(new THREE.TorusKnotGeometry(0.55, 0.09, 48, 8, 2, 3)), brassMat, 0, 3.65, 0);
        spinners.push({ obj: crownOrb, axis: 'y', speed: spec.rotationSpeed * 1.3 });
        bobbers.push({ obj: crownOrb, baseY: 3.65, amp: 0.15, speed: 2.3 });
      } else if (op === 'fission') {
        // Shattered levitating twin obelisk halves tethered by a crackling luminous core
        addMesh(trackGeo(new THREE.BoxGeometry(0.76, 2.4, 0.76)), darkObsidianMat, -0.58, 1.8, 0.12, 0, 0, 0.2);
        addMesh(trackGeo(new THREE.BoxGeometry(0.76, 2.6, 0.76)), darkObsidianMat, 0.62, 2.0, -0.12, 0, 0, -0.22);
        const bridge = addMesh(trackGeo(new THREE.OctahedronGeometry(0.58, 0)), glowCoreMat, 0, 2.45, 0);
        const beam = addMesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 1.9, 8)), glowCoreMat, 0, 2.45, 0, 0, 0, Math.PI / 2);
        spinners.push({ obj: bridge, axis: 'y', speed: spec.rotationSpeed * 1.8 });
        spinners.push({ obj: beam, axis: 'y', speed: -spec.rotationSpeed });
        bobbers.push({ obj: bridge, baseY: 2.45, amp: 0.22, speed: 3.1 });
      } else if (op === 'atavism') {
        // Colossal ancient dark-basalt stepped ziggurat with brass trim collars, glowing fissure band & floating archaic sun ring
        addMesh(trackGeo(new THREE.BoxGeometry(2.25, 0.68, 2.25)), darkObsidianMat, 0, 0.96, 0);
        addMesh(trackGeo(new THREE.BoxGeometry(2.34, 0.09, 2.34)), brassMat, 0, 1.32, 0);
        addMesh(trackGeo(new THREE.BoxGeometry(1.68, 0.62, 1.68)), darkObsidianMat, 0, 1.64, 0);
        addMesh(trackGeo(new THREE.BoxGeometry(1.76, 0.14, 1.76)), glowCoreMat, 0, 1.98, 0);
        addMesh(trackGeo(new THREE.BoxGeometry(1.16, 0.58, 1.16)), darkObsidianMat, 0, 2.32, 0);
        addMesh(trackGeo(new THREE.BoxGeometry(1.24, 0.08, 1.24)), brassMat, 0, 2.63, 0);
        const sunDisk = addMesh(trackGeo(new THREE.TorusGeometry(0.76, 0.12, 10, 28)), glowCoreMat, 0, 3.5, 0);
        const sunCore = addMesh(trackGeo(new THREE.OctahedronGeometry(0.44, 0)), brassMat, 0, 3.5, 0);
        spinners.push({ obj: sunDisk, axis: 'y', speed: spec.rotationSpeed });
        spinners.push({ obj: sunCore, axis: 'y', speed: -spec.rotationSpeed * 1.5 });
        bobbers.push({ obj: sunDisk, baseY: 3.5, amp: 0.16, speed: 2.2 });
      } else {
        // Spawn / Surreal gravity-defying twisted crystal spire + 3 floating tilted crystal shards + gimbal
        addMesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.85, 2.85, 5)), darkObsidianMat, 0, 2.02, 0, 0.08, 0, -0.1);
        for (let s = 0; s < 3; s++) {
          const ang = (s / 3) * Math.PI * 2;
          const shard = addMesh(
            trackGeo(new THREE.OctahedronGeometry(0.44, 0)),
            glowCoreMat,
            Math.cos(ang) * 0.95,
            2.15 + s * 0.35,
            Math.sin(ang) * 0.95,
            0.3,
            ang,
            0.25,
          );
          bobbers.push({ obj: shard, baseY: 2.15 + s * 0.35, amp: 0.18, speed: 2.5 + s * 0.4 });
        }
        const knot = addMesh(trackGeo(new THREE.TorusKnotGeometry(0.62, 0.1, 48, 8, 3, 2)), glowCoreMat, 0, 3.55, 0);
        const gimbal = addMesh(trackGeo(new THREE.TorusGeometry(1.12, 0.055, 8, 32)), brassMat, 0, 3.55, 0, Math.PI / 4);
        spinners.push({ obj: knot, axis: 'y', speed: spec.rotationSpeed * 1.5 });
        spinners.push({ obj: gimbal, axis: 'x', speed: -spec.rotationSpeed * 1.1 });
        bobbers.push({ obj: knot, baseY: 3.55, amp: 0.18, speed: 2.7 });
      }
      break;
    }

    default: {
      // glass_observatory_spire: sleek Earth 0 modern glass & travertine sky tower
      addMesh(trackGeo(new THREE.BoxGeometry(1.8, 1.9, 1.8)), plinthMat, 0, 1.55, 0);
      addMesh(trackGeo(new THREE.BoxGeometry(1.32, 2.7, 1.32)), glassAccentMat, 0, 2.95, 0);
      addMesh(trackGeo(new THREE.BoxGeometry(1.5, 0.12, 1.5)), brassMat, 0, 2.45, 0);
      addMesh(trackGeo(new THREE.BoxGeometry(1.45, 0.12, 1.45)), brassMat, 0, 3.55, 0);
      addMesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.14, 1.35, 10)), brassMat, 0, 4.95, 0);
      const beacon = addMesh(trackGeo(new THREE.TorusGeometry(0.55, 0.045, 8, 24)), brassMat, 0, 4.55, 0, Math.PI / 2);
      spinners.push({ obj: beacon, axis: 'y', speed: spec.rotationSpeed });
      break;
    }
  }

  return {
    group,
    spec,
    spinners,
    bobbers,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}
