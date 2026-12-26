/**
 * Coastal biome PBR materials, micro-detail procedural canvas maps, and animated daylight
 * ocean water surface for Slate Island. Uses zero external image dependencies.
 */

import * as THREE from './vendor/three.module.js';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Fast deterministic 2D value noise for organic biome mottling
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

function fbm2D(x, z) {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * noise2D(x * freq, z * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return v;
}

/**
 * Generates a subtle tileable terrain micro-albedo + bump/roughness texture pair.
 */
function createTerrainDetailTextures(maxAnisotropy = 4) {
  const size = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');
  const aImg = aCtx.createImageData(size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Tileable periodic blend via cosine domain warping
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const n1 = Math.sin(u * 3 + Math.cos(v * 2) * 1.1) * 0.5 + 0.5;
      const n2 = Math.cos(v * 5 + Math.sin(u * 4) * 0.9) * 0.5 + 0.5;
      const grain = hash2(x, y);
      const val = n1 * 0.32 + n2 * 0.28 + grain * 0.4;

      const idx = (y * size + x) * 4;
      const shade = Math.round(226 + val * 29); // subtle 0.89..1.0 multiplicative modulation
      aImg.data[idx] = shade;
      aImg.data[idx + 1] = shade;
      aImg.data[idx + 2] = shade;
      aImg.data[idx + 3] = 255;

      const bVal = Math.round(val * 255);
      bImg.data[idx] = bVal;
      bImg.data[idx + 1] = bVal;
      bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(18, 19.5);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(18, 19.5);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Generates a tileable normal map for calm aerial ocean ripples.
 */
function createWaterNormalTexture(size = 256, maxAnisotropy = 4) {
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const ty = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const tx = (x / size) * Math.PI * 2;
      // Seamless periodic multi-directional swell
      const h =
        Math.sin(tx * 2 + ty * 1) * 0.28 +
        Math.cos(tx * 3 - ty * 2) * 0.22 +
        Math.sin(tx * 5 + ty * 4) * 0.16 +
        Math.cos(tx * 7 - ty * 6) * 0.11 +
        Math.sin(tx * 11 + ty * 9) * 0.07 +
        (hash2(x, y) - 0.5) * 0.06;
      heights[y * size + x] = h;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const strength = 1.65;

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(34, 34);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Applies realistic natural coastal biome vertex colors to the terrain BufferGeometry.
 */
export function applyCoastalBiomeColors(terrain) {
  const { geometry, elevationMetersArr, landGrid, signedDist, heightsWorld } = terrain;
  const positions = geometry.attributes.position.array;
  const normals = geometry.attributes.normal.array;
  const vertCount = geometry.attributes.position.count;
  const colors = new Float32Array(vertCount * 3);

  // Restrained, realistic aerial daylight biome palette (linear-converted via THREE.Color)
  const cDeepSeabed = new THREE.Color('#0f2d40');
  const cShallowShelf = new THREE.Color('#2d7680');
  const cWetSand = new THREE.Color('#8c7f64');
  const cDrySand = new THREE.Color('#c9b892');
  const cLowGrass = new THREE.Color('#698450');
  const cMeadow = new THREE.Color('#778c56');
  const cForestLight = new THREE.Color('#42613f');
  const cForestDeep = new THREE.Color('#2d4932');
  const cHighland = new THREE.Color('#5a674a');
  const cSlateRock = new THREE.Color('#686f74');
  const cDarkCliff = new THREE.Color('#4b5156');
  const cAlpineScree = new THREE.Color('#8d9396');
  const cPeakCrest = new THREE.Color('#b6bcbf');

  const tmp = new THREE.Color();
  const rockCol = new THREE.Color();

  for (let i = 0; i < vertCount; i++) {
    const x = positions[i * 3];
    const y = heightsWorld[i];
    const z = positions[i * 3 + 2];
    const ny = normals[i * 3 + 1];
    const slope = 1 - Math.abs(ny); // 0 flat .. 1 vertical
    const elevM = elevationMetersArr[i];
    const mask = landGrid[i];
    const sd = signedDist[i];

    const macroNoise = fbm2D(x * 0.045 + 11.7, z * 0.045 - 6.3);
    const detailNoise = noise2D(x * 0.22 - 3.1, z * 0.22 + 9.4);
    const nMod = (macroNoise - 0.5) * 0.12 + (detailNoise - 0.5) * 0.05;

    if (mask < 0.5) {
      // Submerged seabed / riverbeds (tinted shallow teal near shore -> deep ocean slate)
      const depthT = smoothstep(-0.08, -1.65, y);
      tmp.copy(cShallowShelf).lerp(cDeepSeabed, depthT);
      // Slight darkening inside deep inland riverbeds for crisp contrast
      if (sd > -5) {
        tmp.multiplyScalar(0.92 + detailNoise * 0.08);
      }
    } else {
      // Coastal sand band right along shorelines and gentle low estuaries
      const shoreBand = 1 - smoothstep(0.0, 2.3 + macroNoise * 1.4, sd);
      const lowElevMask = 1 - smoothstep(4, 24, elevM);
      const sandWeight = shoreBand * lowElevMask * (1 - smoothstep(0.14, 0.34, slope));

      // Base vegetation gradient driven by elevation and organic noise
      const grassToForest = smoothstep(22, 130, elevM + (macroNoise - 0.5) * 65);
      const forestToHighland = smoothstep(320, 620, elevM + (macroNoise - 0.5) * 90);

      // Lowland grassland / meadow blend
      tmp.copy(cLowGrass).lerp(cMeadow, smoothstep(0.3, 0.72, macroNoise));

      // Dense temperate forest color variation
      const fBlend = smoothstep(0.25, 0.78, fbm2D(x * 0.085 + 27.4, z * 0.085 + 14.2));
      const forestColor = cForestDeep.clone().lerp(cForestLight, fBlend);
      tmp.lerp(forestColor, grassToForest);

      // Highland heather-olive transition
      tmp.lerp(cHighland, forestToHighland);

      // Blend sandy beaches near sea level
      if (sandWeight > 0.001) {
        const beachCol = cWetSand.clone().lerp(cDrySand, smoothstep(0.03, 0.16, y));
        tmp.lerp(beachCol, sandWeight * 0.92);
      }

      // Exposed cliff & mountain rock driven by both slope and altitude
      const slopeRock = smoothstep(0.16, 0.38, slope + (detailNoise - 0.5) * 0.05);
      const altitudeRock = smoothstep(500, 860, elevM + (macroNoise - 0.5) * 140);
      const rockWeight = Math.max(slopeRock, altitudeRock);

      if (rockWeight > 0.001) {
        rockCol.copy(cSlateRock).lerp(cDarkCliff, smoothstep(0.25, 0.65, slope) * 0.7 + detailNoise * 0.25);
        // Subtle alpine scree / pale ridge crests on highest peaks (1000–1400 m)
        const screeT = smoothstep(940, 1260, elevM + (macroNoise - 0.5) * 110);
        rockCol.lerp(cAlpineScree, screeT * 0.75);
        const crestT = smoothstep(1180, 1380, elevM) * (1 - smoothstep(0.28, 0.58, slope));
        rockCol.lerp(cPeakCrest, crestT * 0.65);
        tmp.lerp(rockCol, rockWeight);
      }

      // Gentle ambient occlusion in lower valleys & slight organic shading variance
      const ao = 0.91 + smoothstep(0.2, 4.5, sd) * 0.09;
      const lum = ao + nMod * 0.55;
      tmp.multiplyScalar(lum);
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

export function createTerrainMaterial(maxAnisotropy = 4) {
  const { map, bumpMap } = createTerrainDetailTextures(maxAnisotropy);
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map,
    bumpMap,
    bumpScale: 0.14,
    roughness: 0.88,
    metalness: 0.02,
    envMapIntensity: 0.55,
  });
  return { material, textures: [map, bumpMap] };
}

/**
 * Creates a seamless extended daylight ocean plane with shallow-water tinting around Slate Island
 * and dual counter-scrolling wave normal maps.
 */
export function createOceanSurface(terrain, maxAnisotropy = 4) {
  const oceanRadius = 1150;
  const oceanGeo = new THREE.PlaneGeometry(oceanRadius * 2, oceanRadius * 2, 1, 1);
  oceanGeo.rotateX(-Math.PI / 2);

  const normalMap = createWaterNormalTexture(256, maxAnisotropy);
  const normalMap2 = normalMap.clone();
  normalMap2.needsUpdate = true;
  normalMap2.repeat.set(19, 19);

  // Subtle coastal turquoise-to-deep-ocean tint texture matched precisely to the island's footprint
  const tintW = 256;
  const tintH = 277;
  const tintCanvas = document.createElement('canvas');
  tintCanvas.width = tintW;
  tintCanvas.height = tintH;
  const tCtx = tintCanvas.getContext('2d');
  const tImg = tCtx.createImageData(tintW, tintH);

  const deepR = 16, deepG = 61, deepB = 92;       // #103d5c open daylight marine blue
  const midR = 27, midG = 96, midB = 122;         // #1b607a coastal blue
  const shallowR = 54, shallowG = 148, shallowB = 152; // #369498 shallow cove/bay water

  const { worldWidth, worldDepth } = terrain;
  for (let y = 0; y < tintH; y++) {
    const z = ((y / (tintH - 1)) - 0.5) * worldDepth;
    for (let x = 0; x < tintW; x++) {
      const wx = ((x / (tintW - 1)) - 0.5) * worldWidth;
      const sd = terrain.getSignedShoreDistanceAt(wx, z); // negative in water
      const distOut = Math.max(0, -sd);

      const t1 = smoothstep(0, 12, distOut);
      const t2 = smoothstep(10, 48, distOut);

      let r = shallowR + (midR - shallowR) * t1;
      let g = shallowG + (midG - shallowG) * t1;
      let b = shallowB + (midB - shallowB) * t1;

      r = r + (deepR - r) * t2;
      g = g + (deepG - g) * t2;
      b = b + (deepB - b) * t2;

      const idx = (y * tintW + x) * 4;
      tImg.data[idx] = Math.round(r);
      tImg.data[idx + 1] = Math.round(g);
      tImg.data[idx + 2] = Math.round(b);
      tImg.data[idx + 3] = 255;
    }
  }
  tCtx.putImageData(tImg, 0, 0);

  // Outer infinite ocean plane
  const oceanMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#134668'),
    roughness: 0.17,
    metalness: 0.16,
    normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    transparent: true,
    opacity: 0.88,
    envMapIntensity: 1.15,
  });

  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.name = 'SlateIslandOcean';
  oceanMesh.position.y = 0;
  oceanMesh.receiveShadow = true;

  // Inner shallow-tint water surface matching exact island bounds & rivers (slightly above base ocean = +0.008)
  const coastalGeo = new THREE.PlaneGeometry(worldWidth, worldDepth, 1, 1);
  coastalGeo.rotateX(-Math.PI / 2);

  const coastalTex = new THREE.CanvasTexture(tintCanvas);
  coastalTex.colorSpace = THREE.SRGBColorSpace;
  coastalTex.wrapS = THREE.ClampToEdgeWrapping;
  coastalTex.wrapT = THREE.ClampToEdgeWrapping;
  coastalTex.anisotropy = maxAnisotropy;

  const coastalAlphaCanvas = document.createElement('canvas');
  coastalAlphaCanvas.width = tintW;
  coastalAlphaCanvas.height = tintH;
  const caCtx = coastalAlphaCanvas.getContext('2d');
  const caImg = caCtx.createImageData(tintW, tintH);
  for (let y = 0; y < tintH; y++) {
    const z = ((y / (tintH - 1)) - 0.5) * worldDepth;
    const ey = Math.min(y, tintH - 1 - y) / 14;
    for (let x = 0; x < tintW; x++) {
      const wx = ((x / (tintW - 1)) - 0.5) * worldWidth;
      const ex = Math.min(x, tintW - 1 - x) / 14;
      const edgeFade = Math.min(1, Math.min(ex, ey));
      const sd = terrain.getSignedShoreDistanceAt(wx, z);
      const shoreAlpha = sd < 0.4 ? smoothstep(0.4, -2.5, sd) * 0.42 + 0.46 : 0.0;
      const a = Math.round(Math.max(0, Math.min(1, shoreAlpha * edgeFade)) * 255);
      const idx = (y * tintW + x) * 4;
      caImg.data[idx] = a;
      caImg.data[idx + 1] = a;
      caImg.data[idx + 2] = a;
      caImg.data[idx + 3] = 255;
    }
  }
  caCtx.putImageData(caImg, 0, 0);
  const coastalAlphaTex = new THREE.CanvasTexture(coastalAlphaCanvas);

  const coastalMat = new THREE.MeshStandardMaterial({
    map: coastalTex,
    alphaMap: coastalAlphaTex,
    transparent: true,
    depthWrite: false,
    roughness: 0.14,
    metalness: 0.14,
    normalMap: normalMap2,
    normalScale: new THREE.Vector2(0.28, 0.28),
    envMapIntensity: 1.2,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const coastalMesh = new THREE.Mesh(coastalGeo, coastalMat);
  coastalMesh.name = 'SlateIslandCoastalWater';
  coastalMesh.position.y = 0.008;
  coastalMesh.receiveShadow = true;

  const group = new THREE.Group();
  group.name = 'SlateIslandWaterGroup';
  group.add(oceanMesh);
  group.add(coastalMesh);

  let elapsed = 0;
  const update = (dt) => {
    elapsed += dt;
    normalMap.offset.x = (elapsed * 0.022) % 1;
    normalMap.offset.y = (elapsed * 0.014) % 1;
    normalMap2.offset.x = (-elapsed * 0.016) % 1;
    normalMap2.offset.y = (elapsed * 0.021) % 1;
  };

  return {
    group,
    update,
    geometries: [oceanGeo, coastalGeo],
    materials: [oceanMat, coastalMat],
    textures: [normalMap, normalMap2, coastalTex, coastalAlphaTex],
  };
}
