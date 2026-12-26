/**
 * Crisp natural daylight atmosphere, sky dome, studio PMREM environment, directional
 * sun lighting with terrain shadows, and subtle instanced forest clusters for Slate Island.
 */

import * as THREE from './vendor/three.module.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

// Seeded PRNG (Mulberry32) for deterministic forest placement
function createSeededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(ix, iz) {
  let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function noise2D(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

/**
 * Creates a crisp daylight sky dome gradient matching the horizon haze fog color.
 */
function createDaylightSkyDome() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, '#3e78ba');  // crisp aerial zenith blue
  grad.addColorStop(0.24, '#6aa0d4');
  grad.addColorStop(0.42, '#a7cae8');
  grad.addColorStop(0.50, '#d2e4f1'); // exact horizon haze color
  grad.addColorStop(0.54, '#cbe0ee');
  grad.addColorStop(0.65, '#194d6e'); // subtle ocean nadir bounce
  grad.addColorStop(1.0, '#0f2d40');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle soft solar glow around the upper sky band
  const sunGlow = ctx.createRadialGradient(178, 175, 4, 178, 175, 92);
  sunGlow.addColorStop(0.0, 'rgba(255, 250, 232, 0.72)');
  sunGlow.addColorStop(0.28, 'rgba(255, 240, 205, 0.28)');
  sunGlow.addColorStop(1.0, 'rgba(255, 240, 205, 0.0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const geo = new THREE.SphereGeometry(1080, 32, 20);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'SlateIslandSkyDome';
  return { mesh, geo, mat, tex };
}

/**
 * Merges 4 tapered irregular stacked canopy cones into a natural multi-tier conifer crown.
 */
function buildCompositeConiferCrownGeometry() {
  const tiers = [
    { radius: 0.44, height: 0.48, yBase: 0.26, offX: 0.0, offZ: 0.0, rot: 0.0 },
    { radius: 0.36, height: 0.44, yBase: 0.52, offX: 0.02, offZ: -0.015, rot: 0.45 },
    { radius: 0.27, height: 0.40, yBase: 0.78, offX: -0.015, offZ: 0.02, rot: 0.9 },
    { radius: 0.17, height: 0.36, yBase: 1.02, offX: 0.01, offZ: 0.01, rot: 1.35 },
  ];
  const radialSegs = 7;
  const positions = [];
  const normals = [];
  const indices = [];
  let vertOffset = 0;

  for (const tier of tiers) {
    const cone = new THREE.ConeGeometry(tier.radius, tier.height, radialSegs, 1, false);
    cone.rotateY(tier.rot);
    cone.translate(tier.offX, tier.yBase + tier.height * 0.5, tier.offZ);
    const pos = cone.attributes.position;
    const norm = cone.attributes.normal;
    const idx = cone.index;
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      normals.push(norm.getX(i), norm.getY(i), norm.getZ(i));
    }
    if (idx) {
      for (let i = 0; i < idx.count; i++) indices.push(idx.getX(i) + vertOffset);
    }
    vertOffset += pos.count;
    cone.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  merged.setIndex(indices);
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Merges 5 softly faceted foliage lobes into an organic clustered broadleaf tree canopy.
 */
function buildBroadleafCrownGeometry() {
  const lobes = [
    { r: 0.36, sx: 1.12, sy: 0.78, sz: 1.08, x: 0.0, y: 0.68, z: 0.0 },
    { r: 0.25, sx: 1.0, sy: 0.85, sz: 1.0, x: 0.22, y: 0.58, z: 0.14 },
    { r: 0.24, sx: 1.0, sy: 0.82, sz: 1.0, x: -0.21, y: 0.61, z: -0.1 },
    { r: 0.22, sx: 1.05, sy: 0.8, sz: 0.95, x: -0.05, y: 0.56, z: 0.22 },
    { r: 0.21, sx: 0.95, sy: 0.88, sz: 1.0, x: 0.06, y: 0.82, z: -0.08 },
  ];
  const positions = [];
  const normals = [];
  let vertOffset = 0;
  const indices = [];

  for (const lobe of lobes) {
    const sph = new THREE.IcosahedronGeometry(lobe.r, 1);
    sph.scale(lobe.sx, lobe.sy, lobe.sz);
    sph.translate(lobe.x, lobe.y, lobe.z);
    const pos = sph.attributes.position;
    const norm = sph.attributes.normal;
    const idx = sph.index;
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      normals.push(norm.getX(i), norm.getY(i), norm.getZ(i));
    }
    if (idx) {
      for (let i = 0; i < idx.count; i++) indices.push(idx.getX(i) + vertOffset);
    } else {
      for (let i = 0; i < pos.count; i++) indices.push(vertOffset + i);
    }
    vertOffset += pos.count;
    sph.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  merged.setIndex(indices);
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Scatters deterministic dual-species instanced forests while strictly excluding buildings,
 * road corridors, shoulders, junctions, bridge approaches, and access driveways.
 */
function createInstancedForests(terrain, isSoftwareGl, exclusionPads = [], isBlockedFn = null) {
  const maxTrees = 3800;
  const rng = createSeededRandom(0x51a7e1);
  const { bounds } = terrain;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const treeColors = [
    new THREE.Color('#304f32'),
    new THREE.Color('#395b37'),
    new THREE.Color('#27432d'),
    new THREE.Color('#42643d'),
    new THREE.Color('#355336'),
  ];

  const placements = [];
  const maxAttempts = maxTrees * 14;

  for (let attempt = 0; attempt < maxAttempts && placements.length < maxTrees; attempt++) {
    const x = bounds.minX + rng() * (bounds.maxX - bounds.minX);
    const z = bounds.minZ + rng() * (bounds.maxZ - bounds.minZ);

    if (!terrain.isLandAt(x, z)) continue;

    const sd = terrain.getSignedShoreDistanceAt(x, z);
    if (sd < 2.2) continue; // keep beaches & immediate coastlines clear

    const elevM = terrain.getElevationMetersAt(x, z);
    if (elevM < 18 || elevM > 430) continue; // natural lowland & mid-slope forest band

    const slope = terrain.getSlopeAt(x, z);
    if (slope > 0.28) continue; // keep steep rocky cliffs open

    // Organic clumping so meadows, valleys, and clearings breathe naturally
    const clump = noise2D(x * 0.085 + 7.2, z * 0.085 - 13.4);
    const densityGate = elevM > 60 && elevM < 290 ? 0.42 : 0.56;
    if (clump < densityGate && rng() > 0.22) continue;

    const y = terrain.getElevationAt(x, z);
    if (y <= 0.08) continue;

    // Shared spatial exclusion filter (building pads + roads + shoulders + junctions + bridges + driveways)
    if (isBlockedFn) {
      if (isBlockedFn(x, z)) continue;
    } else if (exclusionPads.length > 0) {
      let blocked = false;
      for (let k = 0; k < exclusionPads.length; k++) {
        const pad = exclusionPads[k];
        const dx = x - pad.x;
        const dz = z - pad.z;
        if (dx * dx + dz * dz < pad.radius * pad.radius) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
    }

    const scaleBase = 0.62 + rng() * 0.48;
    const heightScale = scaleBase * (0.86 + rng() * 0.34);
    const rotY = rng() * Math.PI * 2;
    const tiltX = (rng() - 0.5) * 0.05;
    const tiltZ = (rng() - 0.5) * 0.05;
    const species = elevM > 195 || rng() < 0.54 ? 'conifer' : 'broadleaf';
    const shadeIdx = Math.floor(rng() * treeColors.length);
    const lumVar = 0.86 + rng() * 0.24;

    placements.push({ x, y: y - 0.06, z, scaleBase, heightScale, rotY, tiltX, tiltZ, species, shadeIdx, lumVar });
  }

  const conifers = placements.filter((p) => p.species === 'conifer');
  const broadleafs = placements.filter((p) => p.species === 'broadleaf');
  const broadleafColors = [
    new THREE.Color('#476b3d'),
    new THREE.Color('#577944'),
    new THREE.Color('#3f6137'),
    new THREE.Color('#648248'),
    new THREE.Color('#4d6f40'),
  ];

  const trunkGeo = new THREE.CylinderGeometry(0.055, 0.11, 0.48, 6);
  trunkGeo.translate(0, 0.24, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#4d3e31', roughness: 0.94, metalness: 0.0 });

  const coniferGeo = buildCompositeConiferCrownGeometry();
  const broadleafGeo = buildBroadleafCrownGeometry();
  const crownMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.84,
    metalness: 0.0,
    envMapIntensity: 0.38,
  });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, Math.max(1, placements.length));
  trunks.name = 'SlateIslandForestTrunks';
  trunks.castShadow = false;
  trunks.receiveShadow = !isSoftwareGl;

  const coniferCrowns = new THREE.InstancedMesh(coniferGeo, crownMat, Math.max(1, conifers.length));
  coniferCrowns.name = 'SlateIslandConiferCrowns';
  coniferCrowns.castShadow = !isSoftwareGl;
  coniferCrowns.receiveShadow = !isSoftwareGl;

  const broadleafCrowns = new THREE.InstancedMesh(broadleafGeo, crownMat, Math.max(1, broadleafs.length));
  broadleafCrowns.name = 'SlateIslandBroadleafCrowns';
  broadleafCrowns.castShadow = !isSoftwareGl;
  broadleafCrowns.receiveShadow = !isSoftwareGl;

  for (let i = 0; i < placements.length; i++) {
    const p = placements[i];
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(p.tiltX, p.rotY, p.tiltZ);
    dummy.scale.set(p.scaleBase, p.heightScale, p.scaleBase);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
  }
  for (let i = 0; i < conifers.length; i++) {
    const p = conifers[i];
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(p.tiltX, p.rotY, p.tiltZ);
    dummy.scale.set(p.scaleBase, p.heightScale, p.scaleBase);
    dummy.updateMatrix();
    coniferCrowns.setMatrixAt(i, dummy.matrix);
    color.copy(treeColors[p.shadeIdx]).multiplyScalar(p.lumVar);
    coniferCrowns.setColorAt(i, color);
  }
  for (let i = 0; i < broadleafs.length; i++) {
    const p = broadleafs[i];
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(p.tiltX, p.rotY, p.tiltZ);
    dummy.scale.set(p.scaleBase * 1.05, p.heightScale * 0.96, p.scaleBase * 1.05);
    dummy.updateMatrix();
    broadleafCrowns.setMatrixAt(i, dummy.matrix);
    color.copy(broadleafColors[p.shadeIdx]).multiplyScalar(p.lumVar);
    broadleafCrowns.setColorAt(i, color);
  }

  trunks.instanceMatrix.needsUpdate = true;
  coniferCrowns.instanceMatrix.needsUpdate = true;
  broadleafCrowns.instanceMatrix.needsUpdate = true;
  if (coniferCrowns.instanceColor) coniferCrowns.instanceColor.needsUpdate = true;
  if (broadleafCrowns.instanceColor) broadleafCrowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  coniferCrowns.computeBoundingSphere();
  broadleafCrowns.computeBoundingSphere();

  const group = new THREE.Group();
  group.name = 'SlateIslandForests';
  group.add(trunks, coniferCrowns, broadleafCrowns);

  return {
    group,
    treeCount: placements.length,
    coniferCount: conifers.length,
    broadleafCount: broadleafs.length,
    geometries: [trunkGeo, coniferGeo, broadleafGeo],
    materials: [trunkMat, crownMat],
  };
}

/**
 * Configures crisp natural daylight lighting, sky dome, horizon fog, PMREM reflections, and forests.
 */
export function setupSlateIslandEnvironment(
  scene,
  renderer,
  terrain,
  isSoftwareGl,
  exclusionPads = [],
  isTreeBlockedFn = null
) {
  const horizonColor = new THREE.Color('#d2e4f1');
  scene.background = horizonColor;
  scene.fog = new THREE.FogExp2(horizonColor.getHex(), 0.00135);

  // Procedural studio PMREM environment for authentic water glint & mineral shading
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmremGenerator.dispose();

  const sky = createDaylightSkyDome();
  scene.add(sky.mesh);

  // Crisp daylight 3-point lighting rig (warm key light + cool sky/ground fill + soft opposite fill)
  const hemiLight = new THREE.HemisphereLight(0xbde0fc, 0x4c5d49, 0.96);
  hemiLight.position.set(0, 120, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.55);
  sunLight.position.set(130, 118, 92);
  sunLight.target.position.set(0, 0, 0);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 25;
    sunLight.shadow.camera.far = 420;
    sunLight.shadow.camera.left = -125;
    sunLight.shadow.camera.right = 125;
    sunLight.shadow.camera.top = 135;
    sunLight.shadow.camera.bottom = -135;
    sunLight.shadow.bias = -0.00045;
    sunLight.shadow.normalBias = 0.04;
    sunLight.shadow.radius = 2.5;
  }
  scene.add(sunLight);
  scene.add(sunLight.target);

  const coolFill = new THREE.DirectionalLight(0x9bc3e8, 0.36);
  coolFill.position.set(-110, 62, -95);
  scene.add(coolFill);

  const forests = createInstancedForests(terrain, isSoftwareGl, exclusionPads, isTreeBlockedFn);
  scene.add(forests.group);

  return {
    sunLight,
    hemiLight,
    coolFill,
    skyMesh: sky.mesh,
    forestGroup: forests.group,
    treeCount: forests.treeCount,
    coniferCount: forests.coniferCount,
    broadleafCount: forests.broadleafCount,
    dispose() {
      sky.geo.dispose();
      sky.mat.dispose();
      sky.tex.dispose();
      envTarget.dispose();
      forests.geometries.forEach((g) => g.dispose());
      forests.materials.forEach((m) => m.dispose());
      scene.environment = null;
    },
  };
}
