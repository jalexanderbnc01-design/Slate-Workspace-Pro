/**
 * Slate Island 3D Transportation Network Importer & Infrastructure Enhancer.
 *
 * Imports the prebuilt `slate_island_roads.glb` (12 primary roads + 13 provisional bridge decks)
 * via vendored GLTFLoader as independent meshes, assigns ribbon-space UVs for weathered asphalt,
 * paved shoulders, solid edge lines, and dashed center dividers, and adds:
 *   - RoadInfrastructure/Roads          (12 independent GLB meshes with lane/shoulder PBR maps)
 *   - RoadInfrastructure/Bridges        (13 concrete-gray decks with subtle edge shoulders)
 *   - RoadInfrastructure/Junctions      (9 rounded terrain-snapped hub intersection aprons)
 *   - RoadInfrastructure/AccessDrives   (local paved driveways connecting buildings to roads)
 */

import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { buildHierarchicalInfrastructure } from './interchange-builder.js';

export const TRANSPORTATION_GROUP_NAME = 'SlateTransportation';

const DEFAULT_ROAD_WIDTH_M = 18.0;
const DEFAULT_BRIDGE_WIDTH_M = 21.0;

// Vertical alignment offsets in terrain world units (1 world unit = 100 m)
const ROAD_SURFACE_LIFT = 0.036;
const ROAD_SKIRT_DEPTH = 0.055;
const BRIDGE_MIN_DECK_TOP_Y = 0.085;
const BRIDGE_DECK_THICKNESS = 0.032;
const JUNCTION_LIFT = 0.041;
const DRIVE_LIFT = 0.032;
const ROAD_WORLD_WIDTH = 0.135;
const BRIDGE_WORLD_WIDTH = 0.1575;

function createHashNoise(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/**
 * Loads the road registry JSON from the local Slate Island assets directory.
 */
export async function loadRoadRegistryData(assetsBaseUrl) {
  const url = new URL('slate_island_road_registry.json', assetsBaseUrl).href;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load road registry (${res.status}): ${url}`);
  }
  return res.json();
}

/**
 * Loads the prebuilt GLB road & bridge network via vendored GLTFLoader.
 */
export async function loadRoadsGltf(assetsBaseUrl) {
  const url = new URL('slate_island_roads.glb', assetsBaseUrl).href;
  const loader = new GLTFLoader();
  return new Promise((resolve, reject) => {
    loader.load(url, resolve, undefined, (err) => {
      reject(new Error(`Failed to load slate_island_roads.glb: ${err?.message || err}`));
    });
  });
}

export function computeTransportTransform(registry, terrain) {
  const cs = registry?.coordinate_system || {};
  const srcWidthM = Number(cs.terrain_width_m) || 24100.0;
  const srcDepthM = Number(cs.terrain_depth_m) || 26080.0;
  const srcMaxElevM = 1400.0;

  return {
    srcWidthM,
    srcDepthM,
    scaleX: terrain.worldWidth / srcWidthM,
    scaleZ: terrain.worldDepth / srcDepthM,
    scaleY: terrain.maxElevationWorld / srcMaxElevM,
  };
}

function buildRegistryLookups(registry) {
  const roadByMesh = new Map();
  const bridgeById = new Map();
  for (const r of registry?.roads || []) {
    if (r.mesh) roadByMesh.set(r.mesh, r);
  }
  for (const b of registry?.bridges || []) {
    if (b.id) bridgeById.set(b.id, b);
  }
  return { roadByMesh, bridgeById };
}

function pixelToWorldXZ(px, py, registry, terrain) {
  const wPx = Number(registry?.coordinate_system?.width_px) || 1206;
  const hPx = Number(registry?.coordinate_system?.height_px) || 1305;
  const u = px / Math.max(1, wPx - 1);
  const v = py / Math.max(1, hPx - 1);
  return {
    x: (u - 0.5) * terrain.worldWidth,
    z: (v - 0.5) * terrain.worldDepth,
  };
}

/**
 * Generates procedural tileable road texture with weathered asphalt grain, paved shoulders,
 * solid white edge lines, and a dashed center divider (zero external image files).
 */
function createAsphaltLaneTexture(maxAnisotropy = 4) {
  if (typeof document === 'undefined') return null;
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    // Dashed center line (45% dash / 55% gap)
    const isDash = v < 0.45;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const grain = (createHashNoise(x, y) - 0.5) * 18;
      let r = 58 + grain;
      let g = 64 + grain;
      let b = 72 + grain;

      // Subtle worn wheel-track darkening inside both lanes
      const leftTrack = Math.exp(-((u - 0.30) ** 2) / 0.008);
      const rightTrack = Math.exp(-((u - 0.70) ** 2) / 0.008);
      const trackDark = (leftTrack + rightTrack) * 9;
      r -= trackDark;
      g -= trackDark;
      b -= trackDark;

      // Paved/gravel shoulders on both outer edges
      if (u < 0.095 || u > 0.905) {
        r = 109 + grain * 0.9;
        g = 113 + grain * 0.9;
        b = 118 + grain * 0.9;
      } else if ((u >= 0.095 && u < 0.132) || (u > 0.868 && u <= 0.905)) {
        // Solid white edge lines
        r = 224 + grain * 0.3;
        g = 228 + grain * 0.3;
        b = 232 + grain * 0.3;
      } else if (isDash && Math.abs(u - 0.5) < 0.022) {
        // Crisp dashed center divider
        r = 228 + grain * 0.2;
        g = 201 + grain * 0.2;
        b = 112 + grain * 0.2;
      }

      const idx = (y * w + x) * 4;
      img.data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      img.data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      img.data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates procedural concrete-gray bridge deck texture with subtle edge shoulders.
 */
function createBridgeDeckTexture(maxAnisotropy = 4) {
  if (typeof document === 'undefined') return null;
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const grain = (createHashNoise(x, y) - 0.5) * 14;
      let r = 118 + grain;
      let g = 124 + grain;
      let b = 132 + grain;
      // Subtle concrete edge curbs
      if (u < 0.1 || u > 0.9) {
        r = 152 + grain * 0.6;
        g = 156 + grain * 0.6;
        b = 160 + grain * 0.6;
      } else if (y % 64 < 3) {
        // Subtle expansion joint seam
        r -= 14;
        g -= 14;
        b -= 14;
      }
      const idx = (y * w + x) * 4;
      img.data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      img.data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      img.data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates procedural matte asphalt apron texture for hub junctions & driveways.
 */
function createApronTexture(maxAnisotropy = 4) {
  if (typeof document === 'undefined') return null;
  const s = 128;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(s, s);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const grain = (createHashNoise(x, y) - 0.5) * 18;
      const dx = x / s - 0.5;
      const dy = y / s - 0.5;
      const rDist = Math.hypot(dx, dy);
      let r = 64 + grain;
      let g = 70 + grain;
      let b = 78 + grain;
      // Subtle concrete/gravel shoulder rim on circular junction apron
      if (rDist > 0.41 && rDist < 0.5) {
        r = 120 + grain * 0.7;
        g = 124 + grain * 0.7;
        b = 128 + grain * 0.7;
      } else if (rDist > 0.17 && rDist < 0.21) {
        // Subtle inner roundabout guidance ring
        r = 165;
        g = 168;
        b = 172;
      }
      const idx = (y * s + x) * 4;
      img.data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      img.data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      img.data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Builds world-space polyline with cumulative arc length for projecting ribbon UVs.
 */
function buildCenterlineWorld(rawPixels, registry, terrain) {
  const pts = [];
  const step = Math.max(1, Math.floor(rawPixels.length / 260));
  for (let i = 0; i < rawPixels.length; i += step) {
    pts.push(pixelToWorldXZ(rawPixels[i][0], rawPixels[i][1], registry, terrain));
  }
  const last = rawPixels[rawPixels.length - 1];
  const lastW = pixelToWorldXZ(last[0], last[1], registry, terrain);
  if (pts.length === 0 || Math.hypot(lastW.x - pts[pts.length - 1].x, lastW.z - pts[pts.length - 1].z) > 0.01) {
    pts.push(lastW);
  }
  const cumLen = new Float32Array(pts.length);
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    cumLen[i] = total;
  }
  return { pts, cumLen, total };
}

function projectOntoPolyline(x, z, polyline, ribbonWidth) {
  const { pts, cumLen } = polyline;
  let bestDSq = Infinity;
  let bestU = 0.5;
  let bestV = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lsq = dx * dx + dz * dz || 1e-10;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / lsq));
    const cx = a.x + t * dx;
    const cz = a.z + t * dz;
    const dSq = (x - cx) ** 2 + (z - cz) ** 2;
    if (dSq < bestDSq) {
      bestDSq = dSq;
      const segLen = Math.sqrt(lsq);
      const tx = dx / segLen;
      const tz = dz / segLen;
      // Signed lateral distance using cross product against tangent
      const lateral = (x - cx) * (-tz) + (z - cz) * tx;
      bestU = Math.max(0, Math.min(1, 0.5 + lateral / ribbonWidth));
      bestV = (cumLen[i] + t * segLen) * 1.95; // Crisp repeating dash cadence
    }
  }
  return { u: bestU, v: bestV };
}

function alignRoadGeometryToTerrain(geometry, worldOffset, xform, terrain, polyline) {
  const posAttr = geometry.attributes.position;
  const count = posAttr.count;

  const wx = new Float32Array(count);
  const wy = new Float32Array(count);
  const wz = new Float32Array(count);
  const uvs = new Float32Array(count * 2);

  const colMaxY = new Map();
  const colMinY = new Map();

  let minRawDelta = Infinity;
  let maxRawDelta = -Infinity;
  let sumAbsAdjust = 0;

  for (let i = 0; i < count; i++) {
    const x = (posAttr.getX(i) + worldOffset.x) * xform.scaleX;
    const y = (posAttr.getY(i) + worldOffset.y) * xform.scaleY;
    const z = (posAttr.getZ(i) + worldOffset.z) * xform.scaleZ;
    wx[i] = x;
    wy[i] = y;
    wz[i] = z;

    const key = `${Math.round(x * 1000)},${Math.round(z * 1000)}`;
    const prevMax = colMaxY.get(key);
    if (prevMax === undefined || y > prevMax) colMaxY.set(key, y);
    const prevMin = colMinY.get(key);
    if (prevMin === undefined || y < prevMin) colMinY.set(key, y);
  }

  let minNewY = Infinity;
  let maxNewY = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  const newY = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const x = wx[i];
    const z = wz[i];
    const yOrig = wy[i];

    const key = `${Math.round(x * 1000)},${Math.round(z * 1000)}`;
    const maxYAtCol = colMaxY.get(key);
    const minYAtCol = colMinY.get(key);
    const midY = (maxYAtCol + minYAtCol) * 0.5;
    const isTop = maxYAtCol - minYAtCol < 1e-5 ? true : yOrig >= midY;

    const terrainY = terrain.getElevationAt(x, z);
    const surfaceTop = terrainY + ROAD_SURFACE_LIFT;
    const targetY = isTop ? surfaceTop : surfaceTop - ROAD_SKIRT_DEPTH;

    if (isTop) {
      const delta = yOrig - terrainY;
      if (delta < minRawDelta) minRawDelta = delta;
      if (delta > maxRawDelta) maxRawDelta = delta;
      sumAbsAdjust += Math.abs(targetY - yOrig);
    }

    if (polyline) {
      const uv = projectOntoPolyline(x, z, polyline, ROAD_WORLD_WIDTH);
      uvs[i * 2] = uv.u;
      uvs[i * 2 + 1] = uv.v;
    }

    newY[i] = targetY;
    if (targetY < minNewY) minNewY = targetY;
    if (targetY > maxNewY) maxNewY = targetY;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }

  const cx = (minX + maxX) * 0.5;
  const cy = (minNewY + maxNewY) * 0.5;
  const cz = (minZ + maxZ) * 0.5;

  for (let i = 0; i < count; i++) {
    posAttr.setXYZ(i, wx[i] - cx, newY[i] - cy, wz[i] - cz);
  }
  posAttr.needsUpdate = true;

  if (polyline) {
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return {
    meshPosition: new THREE.Vector3(cx, cy, cz),
    minY: minNewY,
    maxY: maxNewY,
    minRawDeltaToTerrain: Number.isFinite(minRawDelta) ? minRawDelta : 0,
    maxRawDeltaToTerrain: Number.isFinite(maxRawDelta) ? maxRawDelta : 0,
    avgAbsAdjustment: count > 0 ? sumAbsAdjust / (count * 0.5) : 0,
  };
}

function alignBridgeGeometry(geometry, worldOffset, xform, terrain, bridgeMeta, registry) {
  const posAttr = geometry.attributes.position;
  const count = posAttr.count;

  const wx = new Float32Array(count);
  const wy = new Float32Array(count);
  const wz = new Float32Array(count);
  const uvs = new Float32Array(count * 2);

  const colMaxY = new Map();
  const colMinY = new Map();

  for (let i = 0; i < count; i++) {
    const x = (posAttr.getX(i) + worldOffset.x) * xform.scaleX;
    const y = (posAttr.getY(i) + worldOffset.y) * xform.scaleY;
    const z = (posAttr.getZ(i) + worldOffset.z) * xform.scaleZ;
    wx[i] = x;
    wy[i] = y;
    wz[i] = z;

    const key = `${Math.round(x * 1000)},${Math.round(z * 1000)}`;
    const prevMax = colMaxY.get(key);
    if (prevMax === undefined || y > prevMax) colMaxY.set(key, y);
    const prevMin = colMinY.get(key);
    if (prevMin === undefined || y < prevMin) colMinY.set(key, y);
  }

  let startPt = null;
  let endPt = null;
  let startTopY = BRIDGE_MIN_DECK_TOP_Y;
  let endTopY = BRIDGE_MIN_DECK_TOP_Y;

  if (bridgeMeta?.start_pixel && bridgeMeta?.end_pixel) {
    startPt = pixelToWorldXZ(bridgeMeta.start_pixel[0], bridgeMeta.start_pixel[1], registry, terrain);
    endPt = pixelToWorldXZ(bridgeMeta.end_pixel[0], bridgeMeta.end_pixel[1], registry, terrain);
    startTopY = Math.max(BRIDGE_MIN_DECK_TOP_Y, terrain.getElevationAt(startPt.x, startPt.z) + ROAD_SURFACE_LIFT + 0.008);
    endTopY = Math.max(BRIDGE_MIN_DECK_TOP_Y, terrain.getElevationAt(endPt.x, endPt.z) + ROAD_SURFACE_LIFT + 0.008);
  }

  let spanDx = 0;
  let spanDz = 0;
  let spanLenSq = 0;
  let spanLen = 1;
  if (startPt && endPt) {
    spanDx = endPt.x - startPt.x;
    spanDz = endPt.z - startPt.z;
    spanLenSq = spanDx * spanDx + spanDz * spanDz;
    spanLen = Math.sqrt(spanLenSq) || 1;
  }

  const lengthM = Number(bridgeMeta?.length_m) || 100;
  const archLift = Math.min(0.06, Math.max(0.012, (lengthM / 1800) * 0.06));

  let minNewY = Infinity;
  let maxNewY = -Infinity;
  let minBottomClearance = Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let sumAbsAdjust = 0;

  const newY = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const x = wx[i];
    const z = wz[i];
    const yOrig = wy[i];

    const key = `${Math.round(x * 1000)},${Math.round(z * 1000)}`;
    const maxYAtCol = colMaxY.get(key);
    const minYAtCol = colMinY.get(key);
    const midY = (maxYAtCol + minYAtCol) * 0.5;
    const isTop = maxYAtCol - minYAtCol < 1e-5 ? true : yOrig >= midY;

    let t = 0.5;
    if (startPt && spanLenSq > 1e-6) {
      t = ((x - startPt.x) * spanDx + (z - startPt.z) * spanDz) / spanLenSq;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const cx = startPt.x + t * spanDx;
      const cz = startPt.z + t * spanDz;
      const tx = spanDx / spanLen;
      const tz = spanDz / spanLen;
      const lat = (x - cx) * (-tz) + (z - cz) * tx;
      uvs[i * 2] = Math.max(0, Math.min(1, 0.5 + lat / BRIDGE_WORLD_WIDTH));
      uvs[i * 2 + 1] = t * spanLen * 2.2;
    }

    const linearApproachY = startTopY + (endTopY - startTopY) * t;
    const camber = Math.sin(t * Math.PI) * archLift;
    const terrainY = terrain.getElevationAt(x, z);
    const deckTopY = Math.max(
      BRIDGE_MIN_DECK_TOP_Y,
      terrainY + ROAD_SURFACE_LIFT + 0.006,
      linearApproachY + camber
    );
    const deckBottomY = Math.max(0.018, deckTopY - BRIDGE_DECK_THICKNESS);

    const targetY = isTop ? deckTopY : deckBottomY;
    if (isTop) {
      sumAbsAdjust += Math.abs(targetY - yOrig);
    } else if (deckBottomY < minBottomClearance) {
      minBottomClearance = deckBottomY;
    }

    newY[i] = targetY;
    if (targetY < minNewY) minNewY = targetY;
    if (targetY > maxNewY) maxNewY = targetY;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }

  const cx = (minX + maxX) * 0.5;
  const cy = (minNewY + maxNewY) * 0.5;
  const cz = (minZ + maxZ) * 0.5;

  for (let i = 0; i < count; i++) {
    posAttr.setXYZ(i, wx[i] - cx, newY[i] - cy, wz[i] - cz);
  }
  posAttr.needsUpdate = true;
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return {
    meshPosition: new THREE.Vector3(cx, cy, cz),
    minY: minNewY,
    maxY: maxNewY,
    minBottomClearanceAboveWater: Number.isFinite(minBottomClearance) ? minBottomClearance : minNewY,
    avgAbsAdjustment: count > 0 ? sumAbsAdjust / (count * 0.5) : 0,
    startTopY,
    endTopY,
  };
}

function createTransportationMaterials(maxAnisotropy = 4) {
  const asphaltTex = createAsphaltLaneTexture(maxAnisotropy);
  const bridgeTex = createBridgeDeckTexture(maxAnisotropy);
  const apronTex = createApronTexture(maxAnisotropy);

  const asphaltMaterial = new THREE.MeshStandardMaterial({
    name: 'SlateRoadAsphalt',
    color: 0xffffff,
    map: asphaltTex || null,
    roughness: 0.89,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
    side: THREE.FrontSide,
  });

  const bridgeDeckMaterial = new THREE.MeshStandardMaterial({
    name: 'SlateBridgeDeckConcrete',
    color: bridgeTex ? 0xffffff : 0x767c84,
    map: bridgeTex || null,
    roughness: 0.84,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -3,
    side: THREE.FrontSide,
  });

  const junctionMaterial = new THREE.MeshStandardMaterial({
    name: 'SlateRoadJunctionAsphalt',
    color: apronTex ? 0xffffff : 0x40464e,
    map: apronTex || null,
    roughness: 0.88,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
    side: THREE.FrontSide,
  });

  const driveMaterial = new THREE.MeshStandardMaterial({
    name: 'SlateAccessDriveway',
    color: 0x626870,
    roughness: 0.9,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    side: THREE.FrontSide,
  });

  const textures = [asphaltTex, bridgeTex, apronTex].filter(Boolean);
  return { asphaltMaterial, bridgeDeckMaterial, junctionMaterial, driveMaterial, textures };
}

/**
 * Builds rounded terrain-snapped asphalt junction aprons where corridors converge.
 */
function buildJunctionApronMeshes(junctionAprons, terrain, material, geometries, isSoftwareGl) {
  const group = new THREE.Group();
  group.name = 'Junctions';

  for (const j of junctionAprons || []) {
    const geo = new THREE.CylinderGeometry(j.radius, j.radius * 1.05, 0.06, 24);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = j.id;
    const baseTerrainY = terrain.getElevationAt(j.x, j.z);
    mesh.position.set(j.x, baseTerrainY + JUNCTION_LIFT - 0.03, j.z);
    mesh.castShadow = false;
    mesh.receiveShadow = !isSoftwareGl;
    mesh.renderOrder = 2;
    mesh.userData = {
      id: j.id,
      objectName: j.id,
      type: 'junction',
      city: j.city,
      degree: j.degree,
      radius: j.radius,
      roadIds: j.roadIds,
      selectable: true,
      editable: true,
    };
    group.add(mesh);
  }
  return group;
}

/**
 * Builds terrain-snapped local paved access driveways connecting building entrances to roads.
 */
function buildAccessDrivewayMeshes(accessDrives, terrain, material, geometries, isSoftwareGl) {
  const group = new THREE.Group();
  group.name = 'AccessDrives';

  for (const d of accessDrives || []) {
    const dx = d.ex - d.sx;
    const dz = d.ez - d.sz;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;

    const segs = Math.max(2, Math.min(18, Math.ceil(len / 0.25)));
    const positions = new Float32Array((segs + 1) * 2 * 3);
    const indices = [];
    const tx = dx / len;
    const tz = dz / len;
    const nx = -tz;
    const nz = tx;
    const hw = d.width * 0.5;

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const cx = d.sx + dx * t;
      const cz = d.sz + dz * t;
      const lx = cx + nx * hw;
      const lz = cz + nz * hw;
      const rx = cx - nx * hw;
      const rz = cz - nz * hw;
      const ly = terrain.getElevationAt(lx, lz) + DRIVE_LIFT;
      const ry = terrain.getElevationAt(rx, rz) + DRIVE_LIFT;
      const vi = i * 2 * 3;
      positions[vi] = lx;
      positions[vi + 1] = ly;
      positions[vi + 2] = lz;
      positions[vi + 3] = rx;
      positions[vi + 4] = ry;
      positions[vi + 5] = rz;
      if (i < segs) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const e = a + 3;
        indices.push(a, c, b, b, c, e);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    geometries.push(geo);

    const mesh = new THREE.Mesh(geo, material);
    mesh.name = d.id;
    mesh.castShadow = false;
    mesh.receiveShadow = !isSoftwareGl;
    mesh.renderOrder = 1;
    mesh.userData = {
      id: d.id,
      objectName: d.id,
      type: 'access_drive',
      buildingId: d.buildingId,
      targetKind: d.targetKind,
      targetId: d.targetId,
      width: d.width,
      selectable: true,
      editable: true,
    };
    group.add(mesh);
  }
  return group;
}

/**
 * Assembles the live `SlateTransportation` group preserving all 25 independent GLB meshes
 * with enhanced lane markings/shoulders, hub junction aprons, and building access driveways.
 */
export function buildSlateTransportation(gltf, registry, terrain, options = {}) {
  const isSoftwareGl = Boolean(options.isSoftwareGl);
  const maxAnisotropy = options.maxAnisotropy || 4;
  const junctionAprons = options.junctionAprons || [];
  const accessDrives = options.accessDrives || [];
  const roadNetwork = options.roadNetwork || null;

  const xform = computeTransportTransform(registry, terrain);
  const { roadByMesh, bridgeById } = buildRegistryLookups(registry);
  const { asphaltMaterial, bridgeDeckMaterial, junctionMaterial, driveMaterial, textures } =
    createTransportationMaterials(maxAnisotropy);

  const group = new THREE.Group();
  group.name = TRANSPORTATION_GROUP_NAME;

  const roadInfraGroup = new THREE.Group();
  roadInfraGroup.name = 'RoadInfrastructure';
  const roadsGroup = new THREE.Group();
  roadsGroup.name = 'Roads';
  const bridgesGroup = new THREE.Group();
  bridgesGroup.name = 'Bridges';
  roadInfraGroup.add(roadsGroup, bridgesGroup);
  group.add(roadInfraGroup);

  const gltfRoot = gltf?.scene || gltf;
  gltfRoot.updateMatrixWorld(true);

  const sourceMeshes = [];
  gltfRoot.traverse((obj) => {
    if (obj.isMesh) sourceMeshes.push(obj);
  });

  const byId = new Map();
  const byName = new Map();
  const registryEntries = [];
  const geometries = [];

  let roadCount = 0;
  let bridgeCount = 0;
  let minBridgeBottomY = Infinity;
  let maxRoadAdjustment = 0;

  for (const srcMesh of sourceMeshes) {
    const objectName = srcMesh.name || srcMesh.parent?.name || 'UnnamedTransportMesh';
    const isBridge = objectName.startsWith('Bridge_');

    const geometry = srcMesh.geometry.clone();
    geometries.push(geometry);

    const worldOffset = new THREE.Vector3();
    srcMesh.getWorldPosition(worldOffset);

    let meshMeta;
    let alignInfo;

    if (isBridge) {
      const bReg = bridgeById.get(objectName);
      alignInfo = alignBridgeGeometry(geometry, worldOffset, xform, terrain, bReg, registry);
      meshMeta = {
        id: bReg?.id || objectName,
        objectName,
        type: 'bridge',
        source: registry?.model || 'slate_island_roads.glb',
        route: bReg?.route || null,
        lengthMeters: bReg?.length_m ?? null,
        widthMeters: DEFAULT_BRIDGE_WIDTH_M,
        status: bReg?.status || 'provisional bridge deck',
        selectable: true,
        editable: true,
        alignmentStats: {
          scaleX: xform.scaleX,
          scaleZ: xform.scaleZ,
          scaleY: xform.scaleY,
          minY: Number(alignInfo.minY.toFixed(4)),
          maxY: Number(alignInfo.maxY.toFixed(4)),
          minBottomClearanceAboveWater: Number(alignInfo.minBottomClearanceAboveWater.toFixed(4)),
          avgAbsAdjustment: Number(alignInfo.avgAbsAdjustment.toFixed(4)),
          approachStartY: Number(alignInfo.startTopY.toFixed(4)),
          approachEndY: Number(alignInfo.endTopY.toFixed(4)),
        },
      };
      bridgeCount++;
      if (alignInfo.minBottomClearanceAboveWater < minBridgeBottomY) {
        minBridgeBottomY = alignInfo.minBottomClearanceAboveWater;
      }
    } else {
      const rReg = roadByMesh.get(objectName);
      const polyline = rReg?.centerline_pixel
        ? buildCenterlineWorld(rReg.centerline_pixel, registry, terrain)
        : null;
      alignInfo = alignRoadGeometryToTerrain(geometry, worldOffset, xform, terrain, polyline);
      meshMeta = {
        id: rReg?.id || objectName,
        objectName,
        type: 'road',
        source: registry?.model || 'slate_island_roads.glb',
        fromDistrict: rReg?.from_city || null,
        toDistrict: rReg?.to_city || null,
        widthMeters: rReg?.width_m ?? DEFAULT_ROAD_WIDTH_M,
        bridgeNodes: Array.isArray(rReg?.bridge_nodes) ? [...rReg.bridge_nodes] : [],
        selectable: true,
        editable: true,
        alignmentStats: {
          scaleX: xform.scaleX,
          scaleZ: xform.scaleZ,
          scaleY: xform.scaleY,
          minY: Number(alignInfo.minY.toFixed(4)),
          maxY: Number(alignInfo.maxY.toFixed(4)),
          minRawDeltaToTerrain: Number(alignInfo.minRawDeltaToTerrain.toFixed(4)),
          maxRawDeltaToTerrain: Number(alignInfo.maxRawDeltaToTerrain.toFixed(4)),
          avgAbsAdjustment: Number(alignInfo.avgAbsAdjustment.toFixed(4)),
        },
      };
      roadCount++;
      if (alignInfo.avgAbsAdjustment > maxRoadAdjustment) {
        maxRoadAdjustment = alignInfo.avgAbsAdjustment;
      }
    }

    const material = isBridge ? bridgeDeckMaterial : asphaltMaterial;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = objectName;
    mesh.position.copy(alignInfo.meshPosition);
    mesh.castShadow = !isSoftwareGl && isBridge;
    mesh.receiveShadow = !isSoftwareGl;
    mesh.renderOrder = isBridge ? 2 : 1;
    mesh.userData = meshMeta;

    if (isBridge) {
      bridgesGroup.add(mesh);
    } else {
      roadsGroup.add(mesh);
    }
    byId.set(meshMeta.id, mesh);
    byName.set(objectName, mesh);
    registryEntries.push(meshMeta);
  }

  // Add rounded junction aprons only when no hierarchical interchange/roundabout owns the hub
  const filteredAprons = roadNetwork
    ? junctionAprons.filter((j) => j.city === 'SS')
    : junctionAprons;
  const junctionsGroup = buildJunctionApronMeshes(filteredAprons, terrain, junctionMaterial, geometries, isSoftwareGl);
  const accessDrivesGroup = buildAccessDrivewayMeshes(accessDrives, terrain, driveMaterial, geometries, isSoftwareGl);
  roadInfraGroup.add(junctionsGroup, accessDrivesGroup);

  // Mount full hierarchical road network: divided highways/medians, interchanges, viaducts, ramps, piers, collectors, frontage & local streets
  const hierarchy = roadNetwork
    ? buildHierarchicalInfrastructure(roadNetwork, terrain, { maxAnisotropy, isSoftwareGl })
    : null;
  if (hierarchy) {
    roadInfraGroup.add(
      hierarchy.dividedGroup,
      hierarchy.interchangesGroup,
      hierarchy.elevatedGroup,
      hierarchy.localNetGroup
    );
    for (const [k, obj] of hierarchy.meshRegistry.entries()) {
      byId.set(k, obj);
      byName.set(k, obj);
    }
  }

  for (const srcMesh of sourceMeshes) {
    srcMesh.geometry?.dispose?.();
    if (Array.isArray(srcMesh.material)) {
      srcMesh.material.forEach((m) => m?.dispose?.());
    } else {
      srcMesh.material?.dispose?.();
    }
  }

  const getObjectById = (idOrName) => byId.get(idOrName) || byName.get(idOrName) || null;
  const setObjectVisible = (idOrName, visible) => {
    const target = getObjectById(idOrName);
    if (!target) return false;
    target.visible = Boolean(visible);
    return true;
  };
  const setAllVisible = (visible) => {
    const flag = Boolean(visible);
    roadsGroup.children.forEach((c) => { c.visible = flag; });
    bridgesGroup.children.forEach((c) => { c.visible = flag; });
    junctionsGroup.children.forEach((c) => { c.visible = flag; });
    accessDrivesGroup.children.forEach((c) => { c.visible = flag; });
    if (hierarchy) hierarchy.setVisible(flag);
  };
  const exportMetadata = () =>
    registryEntries.map((entry) => ({
      ...entry,
      alignmentStats: { ...entry.alignmentStats },
      ...(entry.bridgeNodes ? { bridgeNodes: [...entry.bridgeNodes] } : {}),
    }));

  const stats = {
    roadCount,
    bridgeCount,
    junctionCount: junctionsGroup.children.length,
    accessDriveCount: accessDrivesGroup.children.length,
    totalMeshes: sourceMeshes.length,
    scaleX: xform.scaleX,
    scaleZ: xform.scaleZ,
    scaleY: xform.scaleY,
    minBridgeBottomClearance: Number.isFinite(minBridgeBottomY) ? minBridgeBottomY : 0,
    maxAvgRoadAdjustment: maxRoadAdjustment,
    expectedRoads: (registry?.roads || []).length,
    expectedBridges: (registry?.bridges || []).length,
    ...(hierarchy ? hierarchy.stats : {}),
  };

  const api = {
    groupName: TRANSPORTATION_GROUP_NAME,
    registry: exportMetadata(),
    getObjectById,
    setObjectVisible,
    setAllVisible,
    exportMetadata,
    stats: { ...stats },
  };

  return {
    group,
    api,
    registry: registryEntries,
    stats,
    getObjectById,
    dispose() {
      if (hierarchy) hierarchy.dispose();
      geometries.forEach((g) => g.dispose());
      textures.forEach((t) => t.dispose());
      asphaltMaterial.dispose();
      bridgeDeckMaterial.dispose();
      junctionMaterial.dispose();
      driveMaterial.dispose();
      byId.clear();
      byName.clear();
      roadsGroup.clear();
      bridgesGroup.clear();
      junctionsGroup.clear();
      accessDrivesGroup.clear();
      roadInfraGroup.clear();
      group.clear();
    },
  };
}
