/**
 * Builds indexed 3D terrain geometry from the 1206×1305 16-bit Slate Island heightmap
 * and binary land mask, preserving exact aspect ratio, north-at-top orientation (-Z),
 * true-to-scale elevation relief (0..1400 m), and carved seabed/riverbeds.
 * Also exports spatial query helpers for future cities, roads, and app buildings.
 */

import * as THREE from './vendor/three.module.js';

export const DEFAULT_TERRAIN_CONFIG = {
  // Balanced mesh preserving 1206:1305 aspect ratio (384 / 415 ≈ 0.9253 vs 1206 / 1305 ≈ 0.9241)
  segmentsX: 384,
  segmentsZ: 415,
  // 1 world unit = 100 meters; horizontal pixel = 15 m -> 18.09 km × 19.575 km island
  metersPerPixel: 15,
  metersPerWorldUnit: 100,
  verticalExaggeration: 1.0,
  maxSeabedDepthWorld: 2.35,
  riverbedDepthWorld: 0.24,
};

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

/**
 * Computes signed Chamfer distance in grid cells from the shoreline.
 * Positive values = distance inland on land; negative values = distance offshore/water.
 */
function computeSignedShoreDistance(landGrid, cols, rows) {
  const INF = 1e6;
  const distToWater = new Float32Array(cols * rows);
  const distToLand = new Float32Array(cols * rows);

  for (let i = 0; i < cols * rows; i++) {
    if (landGrid[i] > 0.5) {
      distToWater[i] = INF;
      distToLand[i] = 0;
    } else {
      distToWater[i] = 0;
      distToLand[i] = INF;
    }
  }

  const runPass = (dist) => {
    const diag = 1.41421356;
    // Forward
    for (let r = 0; r < rows; r++) {
      const rowOff = r * cols;
      for (let c = 0; c < cols; c++) {
        const idx = rowOff + c;
        let d = dist[idx];
        if (c > 0 && dist[idx - 1] + 1 < d) d = dist[idx - 1] + 1;
        if (r > 0) {
          if (dist[idx - cols] + 1 < d) d = dist[idx - cols] + 1;
          if (c > 0 && dist[idx - cols - 1] + diag < d) d = dist[idx - cols - 1] + diag;
          if (c < cols - 1 && dist[idx - cols + 1] + diag < d) d = dist[idx - cols + 1] + diag;
        }
        dist[idx] = d;
      }
    }
    // Backward
    for (let r = rows - 1; r >= 0; r--) {
      const rowOff = r * cols;
      for (let c = cols - 1; c >= 0; c--) {
        const idx = rowOff + c;
        let d = dist[idx];
        if (c < cols - 1 && dist[idx + 1] + 1 < d) d = dist[idx + 1] + 1;
        if (r < rows - 1) {
          if (dist[idx + cols] + 1 < d) d = dist[idx + cols] + 1;
          if (c > 0 && dist[idx + cols - 1] + diag < d) d = dist[idx + cols - 1] + diag;
          if (c < cols - 1 && dist[idx + cols + 1] + diag < d) d = dist[idx + cols + 1] + diag;
        }
        dist[idx] = d;
      }
    }
  };

  runPass(distToWater);
  runPass(distToLand);

  const signed = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    signed[i] = landGrid[i] > 0.5 ? distToWater[i] : -distToLand[i];
  }
  return signed;
}

/**
 * Sample bilinearly from a 2D typed array using normalized UV (u in [0..1] west→east, v in [0..1] north→south).
 */
function sampleBilinear(arr, width, height, u, v) {
  const fx = clamp(u, 0, 1) * (width - 1);
  const fy = clamp(v, 0, 1) * (height - 1);
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const x1 = x0 + 1 < width ? x0 + 1 : x0;
  const y1 = y0 + 1 < height ? y0 + 1 : y0;
  const tx = fx - x0;
  const ty = fy - y0;

  const v00 = arr[y0 * width + x0];
  const v10 = arr[y0 * width + x1];
  const v01 = arr[y1 * width + x0];
  const v11 = arr[y1 * width + x1];

  const a = v00 + (v10 - v00) * tx;
  const b = v01 + (v11 - v01) * tx;
  return a + (b - a) * ty;
}

/**
 * Sample land-aware height in meters from the authoritative 16-bit heightmap & land mask.
 * Preserves sharp shoreline distinction while smoothing interior terrain elevation.
 */
function sampleHeightMetersLandAware(rawUint16, landMask, width, height, u, v, maxElevationM) {
  const fx = clamp(u, 0, 1) * (width - 1);
  const fy = clamp(v, 0, 1) * (height - 1);
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const x1 = x0 + 1 < width ? x0 + 1 : x0;
  const y1 = y0 + 1 < height ? y0 + 1 : y0;
  const tx = fx - x0;
  const ty = fy - y0;

  const w00 = (1 - tx) * (1 - ty);
  const w10 = tx * (1 - ty);
  const w01 = (1 - tx) * ty;
  const w11 = tx * ty;

  const i00 = y0 * width + x0;
  const i10 = y0 * width + x1;
  const i01 = y1 * width + x0;
  const i11 = y1 * width + x1;

  const m00 = landMask[i00] >= 128 ? 1 : 0;
  const m10 = landMask[i10] >= 128 ? 1 : 0;
  const m01 = landMask[i01] >= 128 ? 1 : 0;
  const m11 = landMask[i11] >= 128 ? 1 : 0;

  const landWeight = w00 * m00 + w10 * m10 + w01 * m01 + w11 * m11;
  if (landWeight < 0.001) {
    return 0;
  }

  const weightedRaw =
    (rawUint16[i00] * m00 * w00 +
      rawUint16[i10] * m10 * w10 +
      rawUint16[i01] * m01 * w01 +
      rawUint16[i11] * m11 * w11) /
    landWeight;

  return (weightedRaw / 65535) * maxElevationM;
}

/**
 * Generates the complete indexed Slate Island terrain mesh descriptor.
 */
export function buildSlateIslandTerrain(islandData, userConfig = {}) {
  const cfg = { ...DEFAULT_TERRAIN_CONFIG, ...userConfig };
  const { width: srcW, height: srcH, rawUint16, landMask, maxElevationM } = islandData;

  const worldWidth = (srcW * cfg.metersPerPixel) / cfg.metersPerWorldUnit;
  const worldDepth = (srcH * cfg.metersPerPixel) / cfg.metersPerWorldUnit;
  const halfW = worldWidth * 0.5;
  const halfD = worldDepth * 0.5;
  const maxElevationWorld = (maxElevationM / cfg.metersPerWorldUnit) * cfg.verticalExaggeration;

  const cols = cfg.segmentsX + 1;
  const rows = cfg.segmentsZ + 1;
  const vertCount = cols * rows;

  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const elevationMetersArr = new Float32Array(vertCount);
  const landGrid = new Float32Array(vertCount);
  const heightsWorld = new Float32Array(vertCount);

  // First pass: sample exact land mask & 16-bit elevation at each grid vertex
  for (let r = 0; r < rows; r++) {
    const v = r / cfg.segmentsZ; // 0 = north (-Z), 1 = south (+Z)
    const z = (v - 0.5) * worldDepth;
    for (let c = 0; c < cols; c++) {
      const u = c / cfg.segmentsX; // 0 = west (-X), 1 = east (+X)
      const x = (u - 0.5) * worldWidth;
      const idx = r * cols + c;

      const maskSample = sampleBilinear(landMask, srcW, srcH, u, v) / 255;
      const isLand = maskSample >= 0.5 ? 1 : 0;
      landGrid[idx] = maskSample;

      let elevM = 0;
      if (maskSample > 0.08) {
        elevM = sampleHeightMetersLandAware(rawUint16, landMask, srcW, srcH, u, v, maxElevationM);
      }
      elevationMetersArr[idx] = isLand ? elevM : 0;

      positions[idx * 3] = x;
      positions[idx * 3 + 1] = 0; // finalized after shoreline distance pass
      positions[idx * 3 + 2] = z;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = 1 - v;
    }
  }

  // Second pass: signed shoreline distance field for natural seabed shelves & river carving
  const signedDist = computeSignedShoreDistance(landGrid, cols, rows);

  // Finalize vertex Y heights (exact 16-bit height on land; smooth natural shelf/riverbed under y = 0)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const maskVal = landGrid[idx];
      const sd = signedDist[idx]; // +land, -water

      let y = 0;
      if (maskVal >= 0.5) {
        const elevM = elevationMetersArr[idx];
        const hWorld = (elevM / cfg.metersPerWorldUnit) * cfg.verticalExaggeration;
        // Subtle minimum shoreline lip above y=0 so flat coastal pixels don't Z-fight with water
        const shorelineLift = sd < 1.5 ? Math.max(0.035, hWorld) : Math.max(0.02, hWorld);
        y = shorelineLift;
      } else {
        // Water vertex: distinguish inland river/lake channels from open coastal ocean
        const distWater = Math.max(0, -sd);
        const shelfT = clamp(distWater / 26, 0, 1);
        const easedDepth = shelfT * shelfT * (3 - 2 * shelfT);
        const baseDrop = -0.055 - Math.min(distWater, 4) * 0.045;
        y = baseDrop - easedDepth * (cfg.maxSeabedDepthWorld - cfg.riverbedDepthWorld);
        // Smooth transition right across the exact anti-aliased edge
        if (maskVal > 0.12 && sd >= -1.2) {
          y = THREE.MathUtils.lerp(y, 0.015, (maskVal - 0.12) * 0.45);
        }
      }

      heightsWorld[idx] = y;
      positions[idx * 3 + 1] = y;
    }
  }

  // Build indexed triangle buffer (Uint32Array for >65k vertices)
  const triCount = cfg.segmentsX * cfg.segmentsZ * 2;
  const indices = new Uint32Array(triCount * 3);
  let p = 0;
  for (let r = 0; r < cfg.segmentsZ; r++) {
    for (let c = 0; c < cfg.segmentsX; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      // Counter-clockwise winding when viewed from +Y so normals point upward
      indices[p++] = a;
      indices[p++] = d;
      indices[p++] = b;
      indices[p++] = b;
      indices[p++] = d;
      indices[p++] = e;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  const normals = geometry.attributes.normal.array;

  // Deterministic coordinate-mapping helpers for future cities, roads, and telemetry
  const worldToUV = (x, z) => ({
    u: (x + halfW) / worldWidth,
    v: (z + halfD) / worldDepth,
  });

  const getElevationAt = (x, z) => {
    const { u, v } = worldToUV(x, z);
    if (u < 0 || u > 1 || v < 0 || v > 1) return -cfg.maxSeabedDepthWorld;
    return sampleBilinear(heightsWorld, cols, rows, u, v);
  };

  const getElevationMetersAt = (x, z) => {
    const { u, v } = worldToUV(x, z);
    if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
    return sampleHeightMetersLandAware(rawUint16, landMask, srcW, srcH, u, v, maxElevationM);
  };

  const isLandAt = (x, z) => {
    const { u, v } = worldToUV(x, z);
    if (u < 0 || u > 1 || v < 0 || v > 1) return false;
    const px = Math.round(u * (srcW - 1));
    const py = Math.round(v * (srcH - 1));
    return landMask[py * srcW + px] >= 128;
  };

  const getSlopeAt = (x, z) => {
    const { u, v } = worldToUV(x, z);
    if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
    const c = Math.round(u * cfg.segmentsX);
    const r = Math.round(v * cfg.segmentsZ);
    const ny = normals[(r * cols + c) * 3 + 1];
    return clamp(1 - Math.abs(ny), 0, 1);
  };

  const getSignedShoreDistanceAt = (x, z) => {
    const { u, v } = worldToUV(x, z);
    if (u < 0 || u > 1 || v < 0 || v > 1) return -40;
    return sampleBilinear(signedDist, cols, rows, u, v);
  };

  return {
    geometry,
    cols,
    rows,
    segmentsX: cfg.segmentsX,
    segmentsZ: cfg.segmentsZ,
    worldWidth,
    worldDepth,
    maxElevationWorld,
    maxElevationM,
    center: new THREE.Vector3(0, 0, 0),
    bounds: {
      minX: -halfW,
      maxX: halfW,
      minZ: -halfD,
      maxZ: halfD,
      minY: -cfg.maxSeabedDepthWorld,
      maxY: maxElevationWorld,
    },
    elevationMetersArr,
    landGrid,
    signedDist,
    heightsWorld,
    worldToUV,
    getElevationAt,
    getElevationMetersAt,
    isLandAt,
    getSlopeAt,
    getSignedShoreDistanceAt,
  };
}
