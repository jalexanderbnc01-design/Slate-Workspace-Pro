/**
 * Slate Island Chunked 3D Procedural Urban Development Renderer (v2).
 *
 * Renders the refined regional neighborhoods inside `SlateVisionScene/PopulationZones`:
 *   - TownCenters: anchor nodes for the 9 existing department town centers
 *   - Neighborhoods: terrain-snapped curved/radial/contour/crescent/grid street ribbons +
 *     circular cul-de-sac turning bulbs
 *   - UrbanBlocks & Parcels: lightweight hierarchical metadata containers
 *   - Buildings: chunked per-zone InstancedMesh batches (`urban_chunk_<zoneId>`) with
 *     9 visually distinct building archetypes in coastal slate, warm stone, and terracotta
 *   - PublicSpaces: 8 distinct public space types (town_square, civic_plaza,
 *     neighborhood_park, playground, pedestrian_path, parking_lot, waterfront_greenway,
 *     roadside_landscape)
 *   - PopulationZoneOverlays: ground-hugging zone boundary outlines (hidden by default)
 */

import * as THREE from './vendor/three.module.js';

export const URBAN_GROUP_NAME = 'PopulationZones';
const LOD_SWITCH_DISTANCE = 155;

// Cohesive coastal slate, warm stone, and terracotta palettes
const WALL_PALETTE = [
  0xebe3d5, // warm limestone
  0xe3d8c7, // pale sandstone
  0xdfe0dc, // light coastal plaster
  0xd5d8d6, // muted stone gray
  0xc9cdd0, // soft coastal slate
];
const WALL_OFFICE_PALETTE = [0xc2d0da, 0xb8c8d4, 0xcad6df, 0xb1c1ce, 0xc5d2dc];
const WALL_HOSPITAL_PALETTE = [0xf2f3f0, 0xebeeea, 0xeef1ee, 0xe7ebea, 0xf0f2ef];
const WALL_SCHOOL_PALETTE = [0xe8d9c4, 0xe1d0b9, 0xebd9c3, 0xdccbb4, 0xe5d5bf];
const WALL_WAREHOUSE_PALETTE = [0xc4c9ce, 0xbac0c6, 0xced2d6, 0xb3b9bf, 0xc8ccd0];

const ROOF_TERRACOTTA_PALETTE = [0xb6674a, 0xa85b42, 0xc07454, 0x9c553e, 0xae6348];
const ROOF_SLATE_PALETTE = [0x4c545e, 0x424a54, 0x565f6a, 0x3f4750, 0x515a64];
const ROOF_FLAT_PALETTE = [0x8f9498, 0x7e848a, 0x9c9ea0, 0x747a82, 0x888d92];
const ROOF_IND_PALETTE = [0x7c848c, 0x6f7882, 0x878f97, 0x68717a, 0x788089];

const ZONE_OVERLAY_COLORS = {
  urban_core: 0xd97706,
  mixed_use: 0xeab308,
  suburban: 0x22c55e,
  rural: 0x84cc16,
  industrial: 0x64748b,
  institutional: 0x3b82f6,
  waterfront: 0x06b6d4,
  conservation: 0x15803d,
};

function createFacadeTexture(maxAnisotropy = 4) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#f2f0ec';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 256, 3);
  }

  for (let row = 0; row < 8; row++) {
    const wy = row * 32 + 10;
    for (let col = 0; col < 8; col++) {
      const wx = col * 32 + 7;
      ctx.fillStyle = (row + col) % 3 === 0 ? '#4d5d6e' : '#3a4654';
      ctx.fillRect(wx, wy, 16, 15);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(wx - 1, wy + 15, 18, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createOfficeGlassTexture(maxAnisotropy = 4) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#d7e0e6';
  ctx.fillRect(0, 0, 256, 256);

  // Sleek curtain-wall bands
  for (let row = 0; row < 10; row++) {
    const wy = row * 25 + 6;
    ctx.fillStyle = row % 2 === 0 ? '#4d677c' : '#40586d';
    ctx.fillRect(0, wy, 256, 14);
    ctx.fillStyle = 'rgba(220,235,245,0.28)';
    for (let col = 0; col < 12; col++) {
      ctx.fillRect(col * 22 + 2, wy + 1, 18, 4);
    }
    // Vertical mullions
    ctx.fillStyle = '#cfd8de';
    for (let col = 0; col < 12; col++) {
      ctx.fillRect(col * 22, wy, 2, 14);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createIndustrialWallTexture(maxAnisotropy = 4) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#e5e7ea';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle vertical corrugated metal ribs
  for (let x = 0; x < 256; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, 0, 3, 256);
  }
  // High clerestory strip + loading bays along lower band
  ctx.fillStyle = '#485460';
  ctx.fillRect(0, 52, 256, 18);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#5c6670';
    ctx.fillRect(i * 64 + 14, 186, 36, 70);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(i * 64 + 14, 186, 36, 70);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createParkingLotTexture(maxAnisotropy = 4) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Matte weathered asphalt base
  ctx.fillStyle = '#4b5058';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let i = 0; i < 400; i++) {
    const px = (i * 73) % 256;
    const py = (i * 139) % 256;
    ctx.fillRect(px, py, 2, 2);
  }

  // Painted white parking stalls on top & bottom rows with center driving aisle
  ctx.strokeStyle = 'rgba(238,240,242,0.82)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, 86); ctx.lineTo(242, 86);
  ctx.moveTo(14, 170); ctx.lineTo(242, 170);
  for (let x = 22; x <= 234; x += 34) {
    ctx.moveTo(x, 18); ctx.lineTo(x, 86);
    ctx.moveTo(x, 170); ctx.lineTo(x, 238);
  }
  ctx.stroke();

  // Subtle dashed center drive-aisle line
  ctx.strokeStyle = 'rgba(238,240,242,0.38)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(18, 128); ctx.lineTo(238, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createPlazaStoneTexture(maxAnisotropy = 4) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#c8c2b4';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(95,88,78,0.22)';
  ctx.lineWidth = 2;
  for (let g = 0; g <= 256; g += 32) {
    ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(256, g); ctx.stroke();
  }
  // Subtle travertine border frame
  ctx.strokeStyle = 'rgba(255,252,244,0.38)';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 236, 236);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createPitchedRoofGeometry() {
  const positions = new Float32Array([
    -0.5, 0, -0.5,  -0.5, 0, 0.5,   -0.5, 1, 0,
     0.5, 0,  0.5,   0.5, 0, -0.5,   0.5, 1, 0,
    -0.5, 0,  0.5,   0.5, 0, 0.5,    0.5, 1, 0,
    -0.5, 0,  0.5,   0.5, 1, 0,     -0.5, 1, 0,
     0.5, 0, -0.5,  -0.5, 0, -0.5,  -0.5, 1, 0,
     0.5, 0, -0.5,  -0.5, 1, 0,      0.5, 1, 0,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function createHippedRoofGeometry() {
  const geo = new THREE.ConeGeometry(0.74, 1.0, 4);
  geo.rotateY(Math.PI * 0.25);
  geo.translate(0, 0.5, 0);
  geo.computeBoundingSphere();
  return geo;
}

function createStreetRibbonGeometry(streets, terrain) {
  const positions = [];
  const indices = [];
  let vBase = 0;

  for (const s of streets) {
    const dx = s.ex - s.sx;
    const dz = s.ez - s.sz;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) continue;
    const segs = Math.max(2, Math.min(10, Math.ceil(len / 0.55)));
    const nx = -dz / len;
    const nz = dx / len;
    const hw = (s.width || 0.088) * 0.5;

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const cx = s.sx + dx * t;
      const cz = s.sz + dz * t;
      const lx = cx + nx * hw;
      const lz = cz + nz * hw;
      const rx = cx - nx * hw;
      const rz = cz - nz * hw;
      const ly = terrain.getElevationAt(lx, lz) + 0.022;
      const ry = terrain.getElevationAt(rx, rz) + 0.022;
      positions.push(lx, ly, lz, rx, ry, rz);
      if (i < segs) {
        const a = vBase + i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }
    vBase += (segs + 1) * 2;
  }

  if (positions.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function populatePadMesh(list, geo, mat, name, isSoftwareGl, yOffset = 0, scaleY = 1) {
  if (!list.length) return null;
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  mesh.name = name;
  mesh.receiveShadow = !isSoftwareGl;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    dummy.position.set(p.x, p.y + yOffset, p.z);
    dummy.rotation.set(0, p.rotationY || 0, 0);
    dummy.scale.set(p.width, scaleY, p.depth);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

export function buildUrbanSceneGroup(layout, terrain, { maxAnisotropy = 4, isSoftwareGl = false } = {}) {
  const rootGroup = new THREE.Group();
  rootGroup.name = URBAN_GROUP_NAME;
  rootGroup.userData = {
    isSimulation: true,
    growthStage: layout.growthStage,
    schemaVersion: 2,
  };

  const geometries = [];
  const materials = [];
  const textures = [];
  const regGeo = (g) => { if (g) geometries.push(g); return g; };
  const regMat = (m) => { if (m) materials.push(m); return m; };
  const regTex = (t) => { if (t) textures.push(t); return t; };

  const facadeTex = regTex(createFacadeTexture(maxAnisotropy));
  const officeTex = regTex(createOfficeGlassTexture(maxAnisotropy));
  const indTex = regTex(createIndustrialWallTexture(maxAnisotropy));
  const parkingTex = regTex(createParkingLotTexture(maxAnisotropy));
  const plazaTex = regTex(createPlazaStoneTexture(maxAnisotropy));

  // Wall materials per archetype family
  const wallStuccoMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanWallStucco',
    color: 0xffffff,
    map: facadeTex || null,
    roughness: 0.88,
    metalness: 0.0,
  }));
  const wallOfficeMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanWallOfficeGlass',
    color: 0xffffff,
    map: officeTex || null,
    roughness: 0.34,
    metalness: 0.28,
  }));
  const wallIndMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanWallIndustrial',
    color: 0xffffff,
    map: indTex || null,
    roughness: 0.78,
    metalness: 0.16,
  }));
  const foundationMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanFoundationStone',
    color: 0x76746e,
    roughness: 0.94,
    metalness: 0.0,
  }));
  const podiumTrimMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanMixedUsePodiumTrim',
    color: 0x4b535c,
    roughness: 0.72,
    metalness: 0.1,
  }));
  const awningMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanShopAwningTerracotta',
    color: 0xa6583f,
    roughness: 0.82,
    metalness: 0.0,
  }));
  const roofTerracottaMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanRoofTerracotta',
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.02,
  }));
  const roofSlateMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanRoofSlate',
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.12,
  }));
  const roofFlatMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanRoofFlatParapet',
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.06,
  }));
  const hospitalBadgeMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanHospitalBadgeRed',
    color: 0xb94a48,
    roughness: 0.65,
    metalness: 0.0,
  }));
  const streetMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanLocalStreetAsphalt',
    color: 0x4c535e,
    roughness: 0.91,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }));
  const parkMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanPocketParkGrass',
    color: 0x5c8452,
    roughness: 0.95,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }));
  const greenwayMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanWaterfrontGreenway',
    color: 0x628c5c,
    roughness: 0.94,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }));
  const roadsideMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanRoadsideLandscape',
    color: 0x5a7c4b,
    roughness: 0.96,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }));
  const plazaMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanPlazaStone',
    color: 0xffffff,
    map: plazaTex || null,
    roughness: 0.86,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }));
  const footpathMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanPedestrianPath',
    color: 0xd4cfc3,
    roughness: 0.88,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  }));
  const playgroundPadMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanPlaygroundPad',
    color: 0xc28558,
    roughness: 0.88,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  }));
  const parkingMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanParkingLotAsphalt',
    color: 0xffffff,
    map: parkingTex || null,
    roughness: 0.92,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }));
  const fountainWaterMat = regMat(new THREE.MeshStandardMaterial({
    name: 'UrbanTownSquareFountain',
    color: 0x4b8aa6,
    roughness: 0.22,
    metalness: 0.12,
  }));

  // Shared unit geometries
  const boxGeo = regGeo(new THREE.BoxGeometry(1, 1, 1));
  const pitchedGeo = regGeo(createPitchedRoofGeometry());
  const hippedGeo = regGeo(createHippedRoofGeometry());
  const padGeo = regGeo(new THREE.BoxGeometry(1, 0.03, 1));
  const bulbGeo = regGeo(new THREE.CylinderGeometry(1, 1, 0.032, 18));

  // 1) TownCenters hierarchy (anchor nodes referencing the 9 department centers)
  const townCentersGroup = new THREE.Group();
  townCentersGroup.name = 'TownCenters';
  for (const tc of layout.townCenters || []) {
    const node = new THREE.Group();
    node.name = tc.id;
    node.position.set(tc.x, tc.y, tc.z);
    node.userData = { district: tc.district, landmarkName: tc.name };
    townCentersGroup.add(node);
  }
  rootGroup.add(townCentersGroup);

  // 2) Neighborhoods hierarchy (district-matched street ribbons + cul-de-sac bulbs)
  const neighborhoodsGroup = new THREE.Group();
  neighborhoodsGroup.name = 'Neighborhoods';
  const streetsGeo = regGeo(createStreetRibbonGeometry(layout.localStreets || [], terrain));
  if (streetsGeo) {
    const sm = new THREE.Mesh(streetsGeo, streetMat);
    sm.name = 'UrbanLocalStreets';
    sm.receiveShadow = !isSoftwareGl;
    sm.renderOrder = 1;
    neighborhoodsGroup.add(sm);
  }
  const culDeSacs = layout.culDeSacs || [];
  if (culDeSacs.length > 0) {
    const cdsMesh = new THREE.InstancedMesh(bulbGeo, streetMat, culDeSacs.length);
    cdsMesh.name = 'UrbanCulDeSacs';
    cdsMesh.receiveShadow = !isSoftwareGl;
    cdsMesh.renderOrder = 1;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < culDeSacs.length; i++) {
      const cds = culDeSacs[i];
      const y = terrain.getElevationAt(cds.x, cds.z) + 0.024;
      dummy.position.set(cds.x, y, cds.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(cds.radius || 0.22, 1, cds.radius || 0.22);
      dummy.updateMatrix();
      cdsMesh.setMatrixAt(i, dummy.matrix);
    }
    cdsMesh.instanceMatrix.needsUpdate = true;
    cdsMesh.computeBoundingSphere();
    neighborhoodsGroup.add(cdsMesh);
  }
  rootGroup.add(neighborhoodsGroup);

  // 3) UrbanBlocks hierarchy (lightweight metadata node per zone/pattern)
  const blocksGroup = new THREE.Group();
  blocksGroup.name = 'UrbanBlocks';
  blocksGroup.userData = {
    blockCount: (layout.blocks || []).length,
    patternCounts: { ...(layout.patternCounts || {}) },
  };
  rootGroup.add(blocksGroup);

  // 4) Parcels hierarchy (lightweight metadata holder — zero extra draw calls)
  const parcelsGroup = new THREE.Group();
  parcelsGroup.name = 'Parcels';
  parcelsGroup.userData = { parcelCount: (layout.parcels || []).length };
  rootGroup.add(parcelsGroup);

  // 5) PublicSpaces hierarchy (all 8 public space types!)
  const publicSpacesGroup = new THREE.Group();
  publicSpacesGroup.name = 'PublicSpaces';
  const spaces = layout.publicSpaces || layout.parks || [];
  const byKind = (k) => spaces.filter((s) => s.kind === k);

  const squares = byKind('town_square');
  const plazas = byKind('civic_plaza');
  const parks = byKind('neighborhood_park');
  const playgrounds = byKind('playground');
  const footpaths = byKind('pedestrian_path');
  const parkings = byKind('parking_lot');
  const greenways = byKind('waterfront_greenway');
  const verges = byKind('roadside_landscape');

  const addIf = (mesh) => { if (mesh) publicSpacesGroup.add(mesh); };
  addIf(populatePadMesh(squares, padGeo, plazaMat, 'UrbanTownSquares', isSoftwareGl, 0.004, 1.15));
  if (squares.length > 0) {
    // Subtle central fountain basin on each town square
    const rimMesh = new THREE.InstancedMesh(bulbGeo, foundationMat, squares.length);
    rimMesh.name = 'UrbanTownSquareFountainRims';
    const waterMesh = new THREE.InstancedMesh(bulbGeo, fountainWaterMat, squares.length);
    waterMesh.name = 'UrbanTownSquareFountains';
    const dummy = new THREE.Object3D();
    for (let i = 0; i < squares.length; i++) {
      const s = squares[i];
      const rad = Math.min(s.width, s.depth) * 0.22;
      dummy.position.set(s.x, s.y + 0.032, s.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(rad, 1.4, rad);
      dummy.updateMatrix();
      rimMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(s.x, s.y + 0.042, s.z);
      dummy.scale.set(rad * 0.78, 1.0, rad * 0.78);
      dummy.updateMatrix();
      waterMesh.setMatrixAt(i, dummy.matrix);
    }
    rimMesh.instanceMatrix.needsUpdate = true; rimMesh.computeBoundingSphere();
    waterMesh.instanceMatrix.needsUpdate = true; waterMesh.computeBoundingSphere();
    publicSpacesGroup.add(rimMesh, waterMesh);
  }
  addIf(populatePadMesh(plazas, padGeo, plazaMat, 'UrbanCivicPlazas', isSoftwareGl, 0.002, 1.0));
  addIf(populatePadMesh(parks, padGeo, parkMat, 'UrbanNeighborhoodParks', isSoftwareGl, 0, 1.0));
  addIf(populatePadMesh(playgrounds, padGeo, parkMat, 'UrbanPlaygroundLawns', isSoftwareGl, 0, 1.0));
  if (playgrounds.length > 0) {
    const innerPads = playgrounds.map((p) => ({
      ...p,
      width: p.width * 0.56,
      depth: p.depth * 0.56,
    }));
    addIf(populatePadMesh(innerPads, padGeo, playgroundPadMat, 'UrbanPlaygroundPads', isSoftwareGl, 0.012, 1.0));
  }
  addIf(populatePadMesh(footpaths, padGeo, footpathMat, 'UrbanPedestrianPaths', isSoftwareGl, 0.008, 0.85));
  addIf(populatePadMesh(parkings, padGeo, parkingMat, 'UrbanParkingLots', isSoftwareGl, 0.002, 1.0));
  addIf(populatePadMesh(greenways, padGeo, greenwayMat, 'UrbanWaterfrontGreenways', isSoftwareGl, 0, 1.0));
  addIf(populatePadMesh(verges, padGeo, roadsideMat, 'UrbanRoadsideLandscapes', isSoftwareGl, 0, 1.0));

  rootGroup.add(publicSpacesGroup);

  // 6) Buildings hierarchy (chunked per population zone, 9 archetypes differentiated!)
  const buildingsGroup = new THREE.Group();
  buildingsGroup.name = 'Buildings';
  const byZone = new Map();
  for (const b of layout.buildings || []) {
    let arr = byZone.get(b.zoneId);
    if (!arr) { arr = []; byZone.set(b.zoneId, arr); }
    arr.push(b);
  }

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const detailGroups = [];
  const proxyMeshes = [];
  let chunkCount = 0;

  const wallColorFor = (b) => {
    if (b.buildingType === 'office_building') return WALL_OFFICE_PALETTE[b.toneIndex % WALL_OFFICE_PALETTE.length];
    if (b.buildingType === 'hospital_clinic') return WALL_HOSPITAL_PALETTE[b.toneIndex % WALL_HOSPITAL_PALETTE.length];
    if (b.buildingType === 'school') return WALL_SCHOOL_PALETTE[b.toneIndex % WALL_SCHOOL_PALETTE.length];
    if (b.buildingType === 'warehouse') return WALL_WAREHOUSE_PALETTE[b.toneIndex % WALL_WAREHOUSE_PALETTE.length];
    return WALL_PALETTE[b.toneIndex % WALL_PALETTE.length];
  };

  for (const [zoneId, list] of byZone.entries()) {
    chunkCount++;
    const chunkGroup = new THREE.Group();
    chunkGroup.name = `urban_chunk_${zoneId}`;
    const detail = new THREE.Group();
    detail.name = `${zoneId}_detail`;

    // Grounded foundations & aerial LOD proxy for all buildings in this zone
    const fMesh = new THREE.InstancedMesh(boxGeo, foundationMat, list.length);
    fMesh.name = `${zoneId}_Foundations`;
    fMesh.receiveShadow = !isSoftwareGl;

    const proxyMat = regMat(new THREE.MeshStandardMaterial({
      name: `${zoneId}_ProxyMat`,
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.0,
    }));
    const proxyMesh = new THREE.InstancedMesh(boxGeo, proxyMat, list.length);
    proxyMesh.name = `${zoneId}_Proxy`;
    proxyMesh.visible = false;

    const stuccoItems = [];
    const officeItems = [];
    const indItems = [];
    const mixedUseItems = [];
    const shopItems = [];
    const hospitalItems = [];
    const aptItems = [];
    const pitched = [];
    const hipped = [];
    const flat = [];
    const indRoof = [];

    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      dummy.position.set(b.x, b.y - b.foundationDepth * 0.5, b.z);
      dummy.rotation.set(0, b.rotationY, 0);
      dummy.scale.set(b.width * 1.02, b.foundationDepth, b.depth * 1.02);
      dummy.updateMatrix();
      fMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(b.x, b.y + b.height * 0.5, b.z);
      dummy.scale.set(b.width, b.height, b.depth);
      dummy.updateMatrix();
      proxyMesh.setMatrixAt(i, dummy.matrix);
      color.setHex(wallColorFor(b));
      proxyMesh.setColorAt(i, color);

      if (b.buildingType === 'office_building') officeItems.push(b);
      else if (b.buildingType === 'warehouse') indItems.push(b);
      else stuccoItems.push(b);

      if (b.buildingType === 'mixed_use') mixedUseItems.push(b);
      if (b.buildingType === 'local_shop') shopItems.push(b);
      if (b.buildingType === 'hospital_clinic') hospitalItems.push(b);
      if (b.buildingType === 'apartment_complex') aptItems.push(b);

      if (b.roofType === 'pitched_terracotta') pitched.push(b);
      else if (b.roofType === 'hipped_slate') hipped.push(b);
      else if (b.roofType === 'industrial_shed') indRoof.push(b);
      else flat.push(b);
    }
    fMesh.instanceMatrix.needsUpdate = true; fMesh.computeBoundingSphere();
    proxyMesh.instanceMatrix.needsUpdate = true; if (proxyMesh.instanceColor) proxyMesh.instanceColor.needsUpdate = true; proxyMesh.computeBoundingSphere();
    detail.add(fMesh);

    const addWallBatch = (items, mat, nameSuffix) => {
      if (!items.length) return;
      const wm = new THREE.InstancedMesh(boxGeo, mat, items.length);
      wm.name = `${zoneId}_${nameSuffix}`;
      wm.castShadow = !isSoftwareGl;
      wm.receiveShadow = !isSoftwareGl;
      for (let i = 0; i < items.length; i++) {
        const b = items[i];
        dummy.position.set(b.x, b.y + b.height * 0.5, b.z);
        dummy.rotation.set(0, b.rotationY, 0);
        dummy.scale.set(b.width, b.height, b.depth);
        dummy.updateMatrix();
        wm.setMatrixAt(i, dummy.matrix);
        color.setHex(wallColorFor(b));
        wm.setColorAt(i, color);
      }
      wm.instanceMatrix.needsUpdate = true;
      if (wm.instanceColor) wm.instanceColor.needsUpdate = true;
      wm.computeBoundingSphere();
      detail.add(wm);
    };

    addWallBatch(stuccoItems, wallStuccoMat, 'WallsStucco');
    addWallBatch(officeItems, wallOfficeMat, 'WallsOffice');
    addWallBatch(indItems, wallIndMat, 'WallsIndustrial');

    // Storefront podium bands for mixed-use buildings
    if (mixedUseItems.length > 0) {
      const pod = new THREE.InstancedMesh(boxGeo, podiumTrimMat, mixedUseItems.length);
      pod.name = `${zoneId}_MixedUsePodiums`;
      for (let i = 0; i < mixedUseItems.length; i++) {
        const b = mixedUseItems[i];
        const ph = Math.min(0.11, b.height * 0.28);
        dummy.position.set(b.x, b.y + ph * 0.5, b.z);
        dummy.rotation.set(0, b.rotationY, 0);
        dummy.scale.set(b.width * 1.03, ph, b.depth * 1.03);
        dummy.updateMatrix();
        pod.setMatrixAt(i, dummy.matrix);
      }
      pod.instanceMatrix.needsUpdate = true;
      pod.computeBoundingSphere();
      detail.add(pod);
    }

    // Terracotta storefront awnings on local shops
    if (shopItems.length > 0) {
      const awn = new THREE.InstancedMesh(boxGeo, awningMat, shopItems.length);
      awn.name = `${zoneId}_ShopAwnings`;
      for (let i = 0; i < shopItems.length; i++) {
        const b = shopItems[i];
        dummy.position.set(b.x, b.y + Math.min(0.08, b.height * 0.45), b.z);
        dummy.rotation.set(0, b.rotationY, 0);
        dummy.scale.set(b.width * 1.08, 0.024, b.depth * 1.12);
        dummy.updateMatrix();
        awn.setMatrixAt(i, dummy.matrix);
      }
      awn.instanceMatrix.needsUpdate = true;
      awn.computeBoundingSphere();
      detail.add(awn);
    }

    // Rooftop mechanical/penthouse cap on apartment complexes & offices
    const capped = [...aptItems, ...officeItems];
    if (capped.length > 0) {
      const cap = new THREE.InstancedMesh(boxGeo, foundationMat, capped.length);
      cap.name = `${zoneId}_RooftopPenthouses`;
      for (let i = 0; i < capped.length; i++) {
        const b = capped[i];
        dummy.position.set(b.x, b.y + b.height + 0.055, b.z);
        dummy.rotation.set(0, b.rotationY, 0);
        dummy.scale.set(b.width * 0.34, 0.06, b.depth * 0.34);
        dummy.updateMatrix();
        cap.setMatrixAt(i, dummy.matrix);
      }
      cap.instanceMatrix.needsUpdate = true;
      cap.computeBoundingSphere();
      detail.add(cap);
    }

    // Subtle crimson rooftop badge cross on hospitals / clinics
    if (hospitalItems.length > 0) {
      const barA = new THREE.InstancedMesh(boxGeo, hospitalBadgeMat, hospitalItems.length);
      const barB = new THREE.InstancedMesh(boxGeo, hospitalBadgeMat, hospitalItems.length);
      barA.name = `${zoneId}_HospitalBadgeA`;
      barB.name = `${zoneId}_HospitalBadgeB`;
      for (let i = 0; i < hospitalItems.length; i++) {
        const b = hospitalItems[i];
        const span = Math.min(b.width, b.depth) * 0.40;
        dummy.position.set(b.x, b.y + b.height + 0.044, b.z);
        dummy.rotation.set(0, b.rotationY, 0);
        dummy.scale.set(span, 0.02, span * 0.30);
        dummy.updateMatrix();
        barA.setMatrixAt(i, dummy.matrix);

        dummy.scale.set(span * 0.30, 0.02, span);
        dummy.updateMatrix();
        barB.setMatrixAt(i, dummy.matrix);
      }
      barA.instanceMatrix.needsUpdate = true; barA.computeBoundingSphere();
      barB.instanceMatrix.needsUpdate = true; barB.computeBoundingSphere();
      detail.add(barA, barB);
    }

    const addRoofBatch = (items, geo, mat, nameSuffix, palette, scaleYFn, offsetY = 0) => {
      if (!items.length) return;
      const rm = new THREE.InstancedMesh(geo, mat, items.length);
      rm.name = `${zoneId}_${nameSuffix}`;
      rm.castShadow = !isSoftwareGl;
      rm.receiveShadow = !isSoftwareGl;
      for (let i = 0; i < items.length; i++) {
        const b = items[i];
        const rH = scaleYFn(b);
        dummy.position.set(b.x, b.y + b.height + offsetY, b.z);
        dummy.rotation.set(0, b.rotationY, 0);
        dummy.scale.set(b.width * 1.07, rH, b.depth * 1.07);
        dummy.updateMatrix();
        rm.setMatrixAt(i, dummy.matrix);
        color.setHex(palette[b.toneIndex % palette.length]);
        rm.setColorAt(i, color);
      }
      rm.instanceMatrix.needsUpdate = true;
      if (rm.instanceColor) rm.instanceColor.needsUpdate = true;
      rm.computeBoundingSphere();
      detail.add(rm);
    };

    addRoofBatch(pitched, pitchedGeo, roofTerracottaMat, 'TerracottaRoofs', ROOF_TERRACOTTA_PALETTE, (b) => Math.max(0.08, Math.min(0.22, b.depth * 0.34)));
    addRoofBatch(hipped, hippedGeo, roofSlateMat, 'SlateHippedRoofs', ROOF_SLATE_PALETTE, (b) => Math.max(0.07, Math.min(0.18, b.depth * 0.28)));
    addRoofBatch(flat, boxGeo, roofFlatMat, 'FlatParapetRoofs', ROOF_FLAT_PALETTE, () => 0.035, 0.017);
    addRoofBatch(indRoof, pitchedGeo, roofSlateMat, 'IndustrialRoofs', ROOF_IND_PALETTE, (b) => Math.max(0.06, Math.min(0.14, b.depth * 0.18)));

    detailGroups.push(detail);
    proxyMeshes.push(proxyMesh);
    chunkGroup.add(detail, proxyMesh);
    buildingsGroup.add(chunkGroup);
  }
  rootGroup.add(buildingsGroup);

  // 7) Ground-hugging Population Zone Boundary Polygon Outlines (HIDDEN BY DEFAULT!)
  const overlaysGroup = new THREE.Group();
  overlaysGroup.name = 'PopulationZoneOverlays';
  overlaysGroup.visible = false;

  for (const z of layout.zones || []) {
    const poly = z.polygonWorld || [];
    if (poly.length < 3) continue;
    const linePts = [];
    for (let i = 0; i <= poly.length; i++) {
      const p = poly[i % poly.length];
      linePts.push(new THREE.Vector3(p.x, terrain.getElevationAt(p.x, p.z) + 0.16, p.z));
    }
    const lineGeo = regGeo(new THREE.BufferGeometry().setFromPoints(linePts));
    const lineMat = regMat(new THREE.LineBasicMaterial({
      color: ZONE_OVERLAY_COLORS[z.landUse] || 0xffffff,
      transparent: true,
      opacity: 0.9,
    }));
    const line = new THREE.Line(lineGeo, lineMat);
    line.name = `ZoneOverlay_${z.id}`;
    line.userData = { zoneId: z.id, landUse: z.landUse, name: z.name, streetPattern: z.streetPattern };
    overlaysGroup.add(line);
  }
  rootGroup.add(overlaysGroup);

  let lodMode = 'detail';
  const updateLod = (camera) => {
    if (!camera) return;
    const wantProxy = camera.position.length() > LOD_SWITCH_DISTANCE;
    if (wantProxy && lodMode !== 'proxy') {
      detailGroups.forEach((g) => { g.visible = false; });
      proxyMeshes.forEach((m) => { m.visible = true; });
      lodMode = 'proxy';
    } else if (!wantProxy && lodMode !== 'detail') {
      detailGroups.forEach((g) => { g.visible = true; });
      proxyMeshes.forEach((m) => { m.visible = false; });
      lodMode = 'detail';
    }
  };

  return {
    group: rootGroup,
    overlaysGroup,
    chunkCount,
    updateLod,
    get lodMode() { return lodMode; },
    setZoneOverlaysVisible(flag) {
      overlaysGroup.visible = Boolean(flag);
      return overlaysGroup.visible;
    },
    isZoneOverlaysVisible() {
      return overlaysGroup.visible;
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      detailGroups.length = 0;
      proxyMeshes.length = 0;
      townCentersGroup.clear();
      neighborhoodsGroup.clear();
      blocksGroup.clear();
      parcelsGroup.clear();
      publicSpacesGroup.clear();
      buildingsGroup.clear();
      overlaysGroup.clear();
      rootGroup.clear();
    },
  };
}
