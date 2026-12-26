/**
 * Shared procedural PBR material library and CanvasTexture facade/surface maps
 * for Slate Island architecture. Zero external image dependencies.
 */

import * as THREE from './vendor/three.module.js';

function makeCanvas(w, h) {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return null;
}

function configureTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true, maxAnisotropy = 4 } = {}) {
  if (!canvas) return null;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, maxAnisotropy);
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates warm coursed limestone facade with recessed architectural window bays.
 */
function createMasonryFacadeTexture(maxAnisotropy) {
  const c = makeCanvas(256, 256);
  if (!c) return { map: null, bumpMap: null };
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#d7d0c4';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal stone course bands
  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? 'rgba(130, 122, 108, 0.14)' : 'rgba(255, 250, 242, 0.10)';
    ctx.fillRect(0, y, 256, 2);
  }

  // 4 floors × 6 window bays
  const rows = 4;
  const cols = 6;
  const cellW = 256 / cols;
  const cellH = 256 / rows;

  const bump = makeCanvas(256, 256);
  const bctx = bump.getContext('2d');
  bctx.fillStyle = '#d0d0d0';
  bctx.fillRect(0, 0, 256, 256);

  for (let r = 0; r < rows; r++) {
    // Subtle spandrel ledge per floor
    const floorY = r * cellH;
    ctx.fillStyle = '#c4bcb0';
    ctx.fillRect(0, floorY + cellH - 8, 256, 4);
    bctx.fillStyle = '#f0f0f0';
    bctx.fillRect(0, floorY + cellH - 8, 256, 4);

    for (let col = 0; col < cols; col++) {
      const wx = col * cellW + 9;
      const wy = floorY + 12;
      const ww = cellW - 18;
      const wh = cellH - 26;

      // Dark recessed glass window
      const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      g.addColorStop(0, '#2a4052');
      g.addColorStop(0.5, '#3b576d');
      g.addColorStop(1, '#243647');
      ctx.fillStyle = g;
      ctx.fillRect(wx, wy, ww, wh);

      // Subtle mullion cross & sky sheen
      ctx.fillStyle = 'rgba(205, 224, 240, 0.22)';
      ctx.fillRect(wx + 2, wy + 2, ww * 0.42, wh * 0.35);
      ctx.fillStyle = '#b9b1a4';
      ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
      // Stone sill
      ctx.fillStyle = '#e5dfd4';
      ctx.fillRect(wx - 2, wy + wh, ww + 4, 3);

      bctx.fillStyle = '#404040';
      bctx.fillRect(wx, wy, ww, wh);
    }
  }

  return {
    map: configureTexture(c, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy }),
    bumpMap: configureTexture(bump, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
  };
}

/**
 * Generates warm brick academic/civic facade with tall crisp mullioned windows.
 */
function createBrickFacadeTexture(maxAnisotropy) {
  const c = makeCanvas(256, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#8d5b49';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle brick courses
  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(65, 36, 26, 0.16)' : 'rgba(182, 128, 106, 0.10)';
    ctx.fillRect(0, y, 256, 2);
  }

  // Limestone string courses
  ctx.fillStyle = '#d3cbbd';
  for (let r = 0; r < 4; r++) {
    ctx.fillRect(0, r * 64 + 58, 256, 4);
  }

  const cols = 6;
  const cellW = 256 / cols;
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < cols; col++) {
      const wx = col * cellW + 10;
      const wy = r * 64 + 12;
      const ww = cellW - 20;
      const wh = 40;

      // White/cream trim frame
      ctx.fillStyle = '#dfd8cc';
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

      const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      g.addColorStop(0, '#2d4558');
      g.addColorStop(1, '#1d2d3b');
      ctx.fillStyle = g;
      ctx.fillRect(wx, wy, ww, wh);

      ctx.fillStyle = 'rgba(210, 226, 238, 0.24)';
      ctx.fillRect(wx + 1, wy + 1, ww * 0.48, wh * 0.28);
      ctx.fillStyle = '#d6cfc2';
      ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
      ctx.fillRect(wx, wy + wh * 0.48, ww, 2);
    }
  }

  return configureTexture(c, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy });
}

/**
 * Generates modern reflective architectural curtain-wall glazing grid.
 */
function createCurtainWallTexture(maxAnisotropy) {
  const c = makeCanvas(256, 256);
  if (!c) return { map: null, roughMap: null };
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#334d63';
  ctx.fillRect(0, 0, 256, 256);

  const rough = makeCanvas(256, 256);
  const rctx = rough.getContext('2d');
  rctx.fillStyle = '#242424'; // glossy glass panes
  rctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 8;
  const cw = 256 / cols;
  const ch = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const shade = ((r * 7 + col * 13) % 5) * 4;
      const g = ctx.createLinearGradient(col * cw, r * ch, col * cw, (r + 1) * ch);
      g.addColorStop(0, `rgb(${68 + shade}, ${99 + shade}, ${124 + shade})`);
      g.addColorStop(0.6, `rgb(${46 + shade}, ${72 + shade}, ${96 + shade})`);
      g.addColorStop(1, `rgb(${35 + shade}, ${54 + shade}, ${74 + shade})`);
      ctx.fillStyle = g;
      ctx.fillRect(col * cw + 2, r * ch + 3, cw - 4, ch - 6);

      // Spandrel band across lower portion of each floor
      ctx.fillStyle = 'rgba(22, 34, 46, 0.52)';
      ctx.fillRect(col * cw + 2, r * ch + ch - 8, cw - 4, 5);
    }
    // Horizontal aluminum floor mullion
    ctx.fillStyle = '#8b96a0';
    ctx.fillRect(0, r * ch, 256, 3);
    rctx.fillStyle = '#a0a0a0';
    rctx.fillRect(0, r * ch, 256, 3);
  }
  for (let col = 0; col < cols; col++) {
    ctx.fillStyle = '#7c8791';
    ctx.fillRect(col * cw, 0, 2, 256);
    rctx.fillStyle = '#909090';
    rctx.fillRect(col * cw, 0, 2, 256);
  }

  return {
    map: configureTexture(c, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy }),
    roughMap: configureTexture(rough, { repeatX: 1, repeatY: 1, srgb: false, maxAnisotropy }),
  };
}

/**
 * Generates corrugated architectural cladding for engineering workshops & warehouses.
 */
function createRibbedCladdingTexture(maxAnisotropy) {
  const c = makeCanvas(256, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#bcc3c9';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? 'rgba(72, 82, 92, 0.22)' : 'rgba(245, 248, 250, 0.24)';
    ctx.fillRect(x, 0, 3, 256);
  }
  // Upper clerestory glass strip
  ctx.fillStyle = '#2d4458';
  ctx.fillRect(0, 36, 256, 24);
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = '#9aa4ad';
    ctx.fillRect(x, 36, 3, 24);
  }
  // Base dado concrete strip
  ctx.fillStyle = '#8b9094';
  ctx.fillRect(0, 200, 256, 56);

  return configureTexture(c, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy });
}

/**
 * Generates data center architectural horizontal louver panel texture.
 */
function createLouverTexture(maxAnisotropy) {
  const c = makeCanvas(256, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#535c68';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? '#39414b' : '#65707d';
    ctx.fillRect(0, y, 256, 4);
  }
  // Vertical architectural precast concrete pilasters
  for (let x = 0; x < 256; x += 64) {
    ctx.fillStyle = '#9fa6ad';
    ctx.fillRect(x, 0, 14, 256);
  }
  // Subtle perimeter security band
  ctx.fillStyle = '#7f8994';
  ctx.fillRect(0, 224, 256, 32);

  return configureTexture(c, { repeatX: 1, repeatY: 1, srgb: true, maxAnisotropy });
}

/**
 * Generates architectural granite/concrete foundation retaining wall blocks.
 */
function createFoundationTexture(maxAnisotropy) {
  const c = makeCanvas(256, 128);
  if (!c) return null;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#7c7d78';
  ctx.fillRect(0, 0, 256, 128);

  const rowH = 24;
  for (let r = 0; r < 6; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 24;
    for (let x = -24; x < 256; x += 48) {
      const shade = ((r * 5 + Math.abs(x)) % 14) - 7;
      ctx.fillStyle = `rgb(${124 + shade}, ${123 + shade}, ${118 + shade})`;
      ctx.fillRect(x + offset + 1, y + 1, 46, rowH - 2);
    }
    ctx.fillStyle = 'rgba(40, 42, 38, 0.35)';
    ctx.fillRect(0, y, 256, 2);
  }

  return configureTexture(c, { repeatX: 2, repeatY: 1, srgb: true, maxAnisotropy });
}

/**
 * Generates architectural courtyard stone pavers for department center plazas.
 */
function createPlazaPavingTexture(maxAnisotropy) {
  const c = makeCanvas(256, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#cbc5b9';
  ctx.fillRect(0, 0, 256, 256);

  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const tone = ((x * 3 + y * 5) % 12) - 6;
      ctx.fillStyle = `rgb(${202 + tone}, ${196 + tone}, ${184 + tone})`;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  ctx.strokeStyle = 'rgba(98, 94, 84, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(10, 10, 236, 236);

  return configureTexture(c, { repeatX: 2, repeatY: 2, srgb: true, maxAnisotropy });
}

/**
 * Desaturates a vivid district map hex slightly so architectural accent trims remain
 * realistic and refined in crisp natural daylight.
 */
function muteAccentColor(hex) {
  const c = new THREE.Color(hex || '#535B72');
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, Math.min(hsl.s * 0.72, 0.56), THREE.MathUtils.clamp(hsl.l * 0.92 + 0.04, 0.28, 0.56));
  return c;
}

export function createBuildingMaterialLibrary(cities = [], maxAnisotropy = 4) {
  const textures = [];
  const materials = [];
  const trackTex = (t) => {
    if (t) textures.push(t);
    return t;
  };
  const trackMat = (m) => {
    materials.push(m);
    return m;
  };

  const masonry = createMasonryFacadeTexture(maxAnisotropy);
  trackTex(masonry.map);
  trackTex(masonry.bumpMap);

  const brickTex = trackTex(createBrickFacadeTexture(maxAnisotropy));
  const curtain = createCurtainWallTexture(maxAnisotropy);
  trackTex(curtain.map);
  trackTex(curtain.roughMap);

  const ribbedTex = trackTex(createRibbedCladdingTexture(maxAnisotropy));
  const louverTex = trackTex(createLouverTexture(maxAnisotropy));
  const foundationTex = trackTex(createFoundationTexture(maxAnisotropy));
  const plazaTex = trackTex(createPlazaPavingTexture(maxAnisotropy));

  const shared = {
    limestone: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ded8cc',
        roughness: 0.88,
        metalness: 0.0,
      })
    ),
    limestoneFacade: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: masonry.map,
        bumpMap: masonry.bumpMap,
        bumpScale: 0.025,
        roughness: 0.82,
        metalness: 0.02,
      })
    ),
    brickFacade: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: brickTex,
        roughness: 0.86,
        metalness: 0.0,
      })
    ),
    concreteLight: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#c2c7cc',
        roughness: 0.90,
        metalness: 0.0,
      })
    ),
    concreteDark: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#6b727a',
        roughness: 0.88,
        metalness: 0.04,
      })
    ),
    curtainGlass: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#e6eff7',
        map: curtain.map,
        roughnessMap: curtain.roughMap,
        roughness: 0.28,
        metalness: 0.58,
        envMapIntensity: 1.15,
      })
    ),
    atriumGlass: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#7da5c4',
        roughness: 0.14,
        metalness: 0.35,
        transparent: true,
        opacity: 0.78,
        envMapIntensity: 1.35,
      })
    ),
    ribbedCladding: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: ribbedTex,
        roughness: 0.58,
        metalness: 0.34,
      })
    ),
    louverPanel: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: louverTex,
        roughness: 0.56,
        metalness: 0.42,
      })
    ),
    slateRoof: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#3c4550',
        roughness: 0.72,
        metalness: 0.08,
      })
    ),
    metalRoof: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#8f9aa4',
        roughness: 0.38,
        metalness: 0.62,
        envMapIntensity: 0.95,
      })
    ),
    copperDome: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#5a7e78',
        roughness: 0.42,
        metalness: 0.55,
        envMapIntensity: 0.9,
      })
    ),
    bronzeMetal: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#6b5a42',
        roughness: 0.36,
        metalness: 0.68,
        envMapIntensity: 1.0,
      })
    ),
    steelDark: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#353d47',
        roughness: 0.42,
        metalness: 0.72,
        envMapIntensity: 0.85,
      })
    ),
    foundation: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: foundationTex,
        roughness: 0.94,
        metalness: 0.0,
      })
    ),
    plazaPaving: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: plazaTex,
        roughness: 0.90,
        metalness: 0.0,
      })
    ),
    hvacMetal: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#8d9399',
        roughness: 0.48,
        metalness: 0.45,
      })
    ),
    warmTimber: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#7e5a3e',
        roughness: 0.78,
        metalness: 0.0,
      })
    ),
    lampGlobe: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#f5ecd8',
        emissive: '#f2dfb3',
        emissiveIntensity: 0.35,
        roughness: 0.32,
        metalness: 0.05,
      })
    ),
    hedgeGreen: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#3c5b3a',
        roughness: 0.92,
        metalness: 0.0,
      })
    ),
    entranceDark: trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1e2730',
        roughness: 0.30,
        metalness: 0.35,
      })
    ),
  };

  // Subtle architectural district accent trims keyed by district ID
  const districtAccents = {};
  const districtPlazaBands = {};
  for (const city of cities) {
    const accent = muteAccentColor(city.color);
    districtAccents[city.id] = trackMat(
      new THREE.MeshStandardMaterial({
        color: accent,
        roughness: 0.46,
        metalness: 0.28,
        envMapIntensity: 0.75,
      })
    );

    const bandColor = new THREE.Color('#c8c2b7').lerp(accent, 0.36);
    districtPlazaBands[city.id] = trackMat(
      new THREE.MeshStandardMaterial({
        color: bandColor,
        roughness: 0.86,
        metalness: 0.02,
      })
    );
  }

  return {
    shared,
    districtAccents,
    districtPlazaBands,
    getAccent(districtId) {
      return districtAccents[districtId] || shared.steelDark;
    },
    getPlazaBand(districtId) {
      return districtPlazaBands[districtId] || shared.concreteDark;
    },
    dispose() {
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
