/**
 * Slate Island Maritime Traffic Simulation.
 *
 * Loads `slate_island_maritime_routes.json` (generated from `slate_island_land_mask.png`)
 * and animates 25 independently tracked vessels:
 *   - 2 Cargo ships (deep-water outer shipping lanes, slowest speed)
 *   - 3 Ferries (coastal inter-city & island routes)
 *   - 5 Fishing boats (coastal fishing shelves)
 *   - 8 Recreational boats (4 cruisers in sheltered bays + 4 fast speedboats on open water)
 *   - 5 Sailboats (recreational coastal waters with white mainsails/jibs & turning heel)
 *   - 2 Tugboats (harbor approaches including the central South Bay fjord channel)
 *
 * Features:
 *   - InstancedMesh batching + camera-distance LOD proxies
 *   - Crisp white V-shaped surface wakes stretched & faded by vessel speed
 *   - Gentle wave bobbing, rolling, pitching, and turning bank/sail heel
 *   - Vessel-to-vessel spacing & collision avoidance
 *   - Environmental simulation only (`isSimulation: true`)
 */

import * as THREE from './vendor/three.module.js';

export const MARITIME_TRAFFIC_GROUP_NAME = 'MaritimeTraffic';

const OCEAN_SURFACE_Y = 0.008;
const LOD_SWITCH_DISTANCE = 175;

export const DEFAULT_MARITIME_FLEET = {
  cargoShips: 2,
  ferries: 3,
  fishingBoats: 5,
  cruisers: 4,
  speedboats: 4,
  tugboats: 2,
  sailboats: 5,
};

/**
 * Loads validated maritime routes JSON from local assets.
 */
export async function loadMaritimeRoutesData(assetsBaseUrl) {
  const url = new URL('slate_island_maritime_routes.json', assetsBaseUrl).href;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load maritime routes (${res.status}): ${url}`);
  }
  return res.json();
}

function pixelToWorldXZ(px, py, routesData, terrain) {
  const wPx = Number(routesData?.coordinate_system?.width_px) || 1206;
  const hPx = Number(routesData?.coordinate_system?.height_px) || 1305;
  const u = px / Math.max(1, wPx - 1);
  const v = py / Math.max(1, hPx - 1);
  return new THREE.Vector3(
    (u - 0.5) * terrain.worldWidth,
    OCEAN_SURFACE_Y,
    (v - 0.5) * terrain.worldDepth
  );
}

/**
 * Builds a soft crisp-white V-wake procedural canvas texture (zero external images).
 */
function createWakeTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  // V-shaped foam arms extending backward along -V (bottom = bow attachment, top = fading tail)
  const gradLeft = ctx.createLinearGradient(size * 0.5, size * 0.94, size * 0.14, size * 0.04);
  gradLeft.addColorStop(0, 'rgba(255,255,255,0.88)');
  gradLeft.addColorStop(0.35, 'rgba(245,252,255,0.58)');
  gradLeft.addColorStop(1, 'rgba(240,250,255,0)');

  ctx.strokeStyle = gradLeft;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(size * 0.48, size * 0.94);
  ctx.quadraticCurveTo(size * 0.34, size * 0.55, size * 0.12, size * 0.06);
  ctx.stroke();

  const gradRight = ctx.createLinearGradient(size * 0.5, size * 0.94, size * 0.86, size * 0.04);
  gradRight.addColorStop(0, 'rgba(255,255,255,0.88)');
  gradRight.addColorStop(0.35, 'rgba(245,252,255,0.58)');
  gradRight.addColorStop(1, 'rgba(240,250,255,0)');

  ctx.strokeStyle = gradRight;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(size * 0.52, size * 0.94);
  ctx.quadraticCurveTo(size * 0.66, size * 0.55, size * 0.88, size * 0.06);
  ctx.stroke();

  // Subtle center propeller foam wash
  const washGrad = ctx.createLinearGradient(size * 0.5, size * 0.95, size * 0.5, size * 0.18);
  washGrad.addColorStop(0, 'rgba(255,255,255,0.55)');
  washGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = washGrad;
  ctx.beginPath();
  ctx.moveTo(size * 0.44, size * 0.95);
  ctx.lineTo(size * 0.56, size * 0.95);
  ctx.lineTo(size * 0.66, size * 0.16);
  ctx.lineTo(size * 0.34, size * 0.16);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createInstancedPart(name, geometry, material, count, isSoftwareGl, castShadow = true) {
  const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, count));
  mesh.name = name;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.castShadow = !isSoftwareGl && castShadow;
  mesh.receiveShadow = !isSoftwareGl;
  mesh.frustumCulled = false;
  mesh.userData = { isSimulation: true, simulationLayer: 'maritime_traffic' };
  return mesh;
}

/**
 * Helper to create a sleek pointed boat hull shape extruded along Z (+Z bow, -Z stern).
 */
function createBoatHullGeometry(width, height, length, bowSharpness = 0.35) {
  const hw = width * 0.5;
  const hl = length * 0.5;
  const bowZ = hl;
  const shoulderZ = hl * (1 - bowSharpness);
  const sternZ = -hl;

  const shape = new THREE.Shape();
  shape.moveTo(0, bowZ);
  shape.quadraticCurveTo(hw * 0.88, shoulderZ + (bowZ - shoulderZ) * 0.45, hw, shoulderZ);
  shape.lineTo(hw * 0.9, sternZ + length * 0.08);
  shape.quadraticCurveTo(hw * 0.8, sternZ, hw * 0.58, sternZ);
  shape.lineTo(-hw * 0.58, sternZ);
  shape.quadraticCurveTo(-hw * 0.8, sternZ, -hw * 0.9, sternZ + length * 0.08);
  shape.lineTo(-hw, shoulderZ);
  shape.quadraticCurveTo(-hw * 0.88, shoulderZ + (bowZ - shoulderZ) * 0.45, 0, bowZ);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 8,
  });
  // Rotate so shape (X, Y) maps to horizontal (X, Z) and extrusion depth rises along +Y
  geo.rotateX(Math.PI / 2);
  geo.translate(0, height * 0.72, 0); // Slight waterline immersion
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the complete animated MaritimeTraffic simulation layer.
 */
export function buildMaritimeTraffic(routesData, terrain, options = {}) {
  const isSoftwareGl = Boolean(options.isSoftwareGl);
  const fleet = { ...DEFAULT_MARITIME_FLEET, ...(options.fleet || {}) };

  const rootGroup = new THREE.Group();
  rootGroup.name = MARITIME_TRAFFIC_GROUP_NAME;
  rootGroup.userData = { isSimulation: true, label: 'Environmental Maritime Traffic Simulation' };

  const cargoGroup = new THREE.Group();
  cargoGroup.name = 'CargoShips';
  const ferriesGroup = new THREE.Group();
  ferriesGroup.name = 'Ferries';
  const fishingGroup = new THREE.Group();
  fishingGroup.name = 'FishingBoats';
  const recGroup = new THREE.Group();
  recGroup.name = 'RecreationalBoats';
  const sailGroup = new THREE.Group();
  sailGroup.name = 'Sailboats';
  const tugGroup = new THREE.Group();
  tugGroup.name = 'Tugboats';
  rootGroup.add(cargoGroup, ferriesGroup, fishingGroup, recGroup, sailGroup, tugGroup);

  const geometries = [];
  const materials = [];
  const textures = [];
  const trackGeo = (g) => { geometries.push(g); return g; };
  const trackMat = (m) => { materials.push(m); return m; };

  // Build smooth Catmull-Rom splines from validated pixel waypoints
  const routeMap = new Map();
  for (const r of routesData?.routes || []) {
    const pts = (r.waypoints_pixel || []).map(([px, py]) => pixelToWorldXZ(px, py, routesData, terrain));
    if (pts.length < 2) continue;
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(r.closed), 'catmullrom', 0.45);
    const length = curve.getLength();
    routeMap.set(r.id, { ...r, curve, length });
  }

  // Materials (natural daylight marine palette)
  const hullMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.48, metalness: 0.14 }));
  const cabinWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f4f7, roughness: 0.44, metalness: 0.08 }));
  const darkTrimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x26323c, roughness: 0.35, metalness: 0.35 }));
  const containerMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0.15 }));
  const sailMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72, metalness: 0.02, side: THREE.DoubleSide }));
  const mastMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9e0e6, roughness: 0.4, metalness: 0.5 }));
  const wakeTex = createWakeTexture();
  textures.push(wakeTex);
  const wakeMat = trackMat(new THREE.MeshBasicMaterial({
    map: wakeTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  }));

  // Slight aerial-visibility model scale so vessels read crisply across bays & open ocean
  // Cargo ship (~2.85 long, ~0.58 wide)
  const geoCargoHull = trackGeo(createBoatHullGeometry(0.58, 0.24, 2.85, 0.2));
  const geoCargoBridge = trackGeo(new THREE.BoxGeometry(0.46, 0.34, 0.48));
  geoCargoBridge.translate(0, 0.31, -0.88);
  const geoCargoStackA = trackGeo(new THREE.BoxGeometry(0.46, 0.18, 1.42));
  geoCargoStackA.translate(0, 0.25, 0.16);
  const geoCargoStackB = trackGeo(new THREE.BoxGeometry(0.36, 0.14, 1.05));
  geoCargoStackB.translate(0, 0.4, 0.08);
  const geoCargoProxy = trackGeo(new THREE.BoxGeometry(0.58, 0.38, 2.85));
  geoCargoProxy.translate(0, 0.19, 0);

  // Ferry (~1.58 long, ~0.46 wide)
  const geoFerryHull = trackGeo(createBoatHullGeometry(0.46, 0.16, 1.58, 0.24));
  const geoFerryDeck = trackGeo(new THREE.BoxGeometry(0.42, 0.18, 1.12));
  geoFerryDeck.translate(0, 0.19, 0);
  const geoFerryBridge = trackGeo(new THREE.BoxGeometry(0.32, 0.12, 0.44));
  geoFerryBridge.translate(0, 0.33, 0.05);
  const geoFerryProxy = trackGeo(new THREE.BoxGeometry(0.46, 0.28, 1.58));
  geoFerryProxy.translate(0, 0.14, 0);

  // Fishing boat (~0.88 long, ~0.28 wide)
  const geoFishHull = trackGeo(createBoatHullGeometry(0.28, 0.12, 0.88, 0.32));
  const geoFishCabin = trackGeo(new THREE.BoxGeometry(0.2, 0.18, 0.3));
  geoFishCabin.translate(0, 0.16, 0.12);
  const geoFishMast = trackGeo(new THREE.CylinderGeometry(0.012, 0.016, 0.38, 6));
  geoFishMast.translate(0, 0.3, -0.06);

  // Cruiser (~0.80 long, ~0.26 wide)
  const geoCruiserHull = trackGeo(createBoatHullGeometry(0.26, 0.11, 0.8, 0.38));
  const geoCruiserCabin = trackGeo(new THREE.BoxGeometry(0.2, 0.11, 0.4));
  geoCruiserCabin.translate(0, 0.12, 0.02);

  // Speedboat (~0.66 long, ~0.20 wide)
  const geoSpeedHull = trackGeo(createBoatHullGeometry(0.2, 0.085, 0.66, 0.46));
  const geoSpeedScreen = trackGeo(new THREE.BoxGeometry(0.15, 0.06, 0.16));
  geoSpeedScreen.translate(0, 0.09, 0.04);

  // Tugboat (~0.74 long, ~0.34 wide)
  const geoTugHull = trackGeo(createBoatHullGeometry(0.34, 0.14, 0.74, 0.24));
  const geoTugHouse = trackGeo(new THREE.BoxGeometry(0.22, 0.22, 0.28));
  geoTugHouse.translate(0, 0.19, 0.04);
  const geoTugFunnel = trackGeo(new THREE.CylinderGeometry(0.036, 0.04, 0.16, 8));
  geoTugFunnel.translate(0, 0.32, -0.09);

  // Sailboat (~0.84 long, ~0.23 wide, tall crisp white triangular sails)
  const geoSailHull = trackGeo(createBoatHullGeometry(0.23, 0.1, 0.84, 0.42));
  const geoSailMast = trackGeo(new THREE.CylinderGeometry(0.012, 0.015, 0.96, 6));
  geoSailMast.translate(0, 0.54, 0.05);
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0.15);
  sailShape.lineTo(0, 0.94);
  sailShape.lineTo(-0.36, 0.19);
  sailShape.closePath();
  const geoMainSail = trackGeo(new THREE.ShapeGeometry(sailShape));
  // Align sail along boat centerline (YZ plane)
  geoMainSail.rotateY(-Math.PI / 2);
  geoMainSail.translate(0, 0.05, 0.04);
  geoMainSail.computeVertexNormals();

  // Shared wake ribbon plane (bow attaches at local Z = 0, wake extends backward toward -Z)
  const geoWake = trackGeo(new THREE.PlaneGeometry(1, 1));
  geoWake.rotateX(-Math.PI / 2);
  geoWake.translate(0, 0, -0.5);

  // Vessel entity roster (25 total, deterministic routes & speeds)
  const assignments = [
    // Cargo ships (slow, deep outer shipping lanes)
    { id: 'CARGO_01', kind: 'cargo', purpose: 'cargo_transport', originHub: 'Outer Sea Lane', destinationHub: 'South Bay Port', schedulePeriod: 'all_day', routeId: 'MAR_SHIP_OUTER_CW', t: 0.12, speed: 0.95, hullColor: 0x35404b, accentColor: 0xb64c3d, length: 2.85, width: 0.58, wakeLen: 4.8, wakeWidth: 1.5, bobAmp: 0.012, bobFreq: 0.65 },
    { id: 'CARGO_02', kind: 'cargo', purpose: 'cargo_transport', originHub: 'East Freight Terminal', destinationHub: 'Outer Sea Lane', schedulePeriod: 'all_day', routeId: 'MAR_SHIP_OUTER_CCW', t: 0.58, speed: 1.05, hullColor: 0x26415c, accentColor: 0x3b7a8c, length: 2.85, width: 0.58, wakeLen: 5.0, wakeWidth: 1.55, bobAmp: 0.012, bobFreq: 0.62 },

    // Ferries (coastal city/bay loops)
    { id: 'FERRY_01', kind: 'ferry', purpose: 'intercity_ferry', originHub: 'CM Harbor', destinationHub: 'SS Ferry Dock', schedulePeriod: 'daytime', routeId: 'MAR_FERRY_SOUTH_LOOP', t: 0.18, speed: 1.75, hullColor: 0x2b5f8f, length: 1.58, width: 0.46, wakeLen: 3.1, wakeWidth: 1.05, bobAmp: 0.016, bobFreq: 0.95 },
    { id: 'FERRY_02', kind: 'ferry', purpose: 'intercity_ferry', originHub: 'PK Coastal Pier', destinationHub: 'BD North Landing', schedulePeriod: 'daytime', routeId: 'MAR_FERRY_NORTH_ARC', t: 0.42, speed: 1.85, hullColor: 0x377266, length: 1.58, width: 0.46, wakeLen: 3.2, wakeWidth: 1.05, bobAmp: 0.016, bobFreq: 0.98 },
    { id: 'FERRY_03', kind: 'ferry', purpose: 'intercity_ferry', originHub: 'LG West Quay', destinationHub: 'PK Coastal Pier', schedulePeriod: 'daytime', routeId: 'MAR_FERRY_WEST_EXPRESS', t: 0.72, speed: 1.8, hullColor: 0x2d5478, length: 1.58, width: 0.46, wakeLen: 3.1, wakeWidth: 1.05, bobAmp: 0.016, bobFreq: 0.92 },

    // Fishing boats (coastal fishing shelves)
    { id: 'FISH_01', kind: 'fishing', purpose: 'fishing_activity', originHub: 'PK Harbor', destinationHub: 'North Bank Grounds', schedulePeriod: 'early_morning_peak', routeId: 'MAR_FISH_NORTH_BANK', t: 0.12, speed: 1.55, hullColor: 0x3b6587, length: 0.88, width: 0.28, wakeLen: 1.9, wakeWidth: 0.65, bobAmp: 0.02, bobFreq: 1.35 },
    { id: 'FISH_02', kind: 'fishing', purpose: 'fishing_activity', originHub: 'BD Pier', destinationHub: 'North Bank Grounds', schedulePeriod: 'early_morning_peak', routeId: 'MAR_FISH_NORTH_BANK', t: 0.62, speed: 1.65, hullColor: 0x994a3f, length: 0.88, width: 0.28, wakeLen: 2.0, wakeWidth: 0.66, bobAmp: 0.02, bobFreq: 1.4 },
    { id: 'FISH_03', kind: 'fishing', purpose: 'fishing_activity', originHub: 'CM Harbor', destinationHub: 'East Reef Shelf', schedulePeriod: 'early_morning_peak', routeId: 'MAR_FISH_EAST_REEF', t: 0.28, speed: 1.5, hullColor: 0x456956, length: 0.88, width: 0.28, wakeLen: 1.9, wakeWidth: 0.64, bobAmp: 0.02, bobFreq: 1.3 },
    { id: 'FISH_04', kind: 'fishing', purpose: 'fishing_activity', originHub: 'PM Cove', destinationHub: 'East Reef Shelf', schedulePeriod: 'early_morning_peak', routeId: 'MAR_FISH_EAST_REEF', t: 0.76, speed: 1.7, hullColor: 0x526b80, length: 0.88, width: 0.28, wakeLen: 2.05, wakeWidth: 0.66, bobAmp: 0.02, bobFreq: 1.42 },
    { id: 'FISH_05', kind: 'fishing', purpose: 'fishing_activity', originHub: 'SS Landing', destinationHub: 'South Shelf', schedulePeriod: 'early_morning_peak', routeId: 'MAR_FISH_SOUTH_SHELF', t: 0.44, speed: 1.6, hullColor: 0x8f563e, length: 0.88, width: 0.28, wakeLen: 1.95, wakeWidth: 0.65, bobAmp: 0.02, bobFreq: 1.38 },

    // Recreational boats: 4 cruisers + 4 speedboats
    { id: 'CRUISER_01', kind: 'cruiser', purpose: 'recreational_travel', originHub: 'CM Marina', destinationHub: 'Coastal Loop', schedulePeriod: 'midday_peak', routeId: 'MAR_REC_COAST_RING', t: 0.06, speed: 2.25, hullColor: 0xf1f4f7, length: 0.8, width: 0.26, wakeLen: 2.0, wakeWidth: 0.62, bobAmp: 0.021, bobFreq: 1.48 },
    { id: 'CRUISER_02', kind: 'cruiser', purpose: 'recreational_travel', originHub: 'PK Marina', destinationHub: 'Coastal Loop', schedulePeriod: 'midday_peak', routeId: 'MAR_REC_COAST_RING', t: 0.34, speed: 2.35, hullColor: 0x2f5375, length: 0.8, width: 0.26, wakeLen: 2.1, wakeWidth: 0.64, bobAmp: 0.021, bobFreq: 1.52 },
    { id: 'CRUISER_03', kind: 'cruiser', purpose: 'recreational_travel', originHub: 'LG Marina', destinationHub: 'Coastal Loop', schedulePeriod: 'midday_peak', routeId: 'MAR_REC_COAST_RING', t: 0.68, speed: 2.2, hullColor: 0xebeef2, length: 0.8, width: 0.26, wakeLen: 2.0, wakeWidth: 0.62, bobAmp: 0.021, bobFreq: 1.45 },
    { id: 'CRUISER_04', kind: 'cruiser', purpose: 'recreational_travel', originHub: 'CC South Bay', destinationHub: 'South Bay Loop', schedulePeriod: 'midday_peak', routeId: 'MAR_SAIL_SOUTH_BAY', t: 0.24, speed: 2.3, hullColor: 0x456b84, length: 0.8, width: 0.26, wakeLen: 2.05, wakeWidth: 0.62, bobAmp: 0.021, bobFreq: 1.5 },

    { id: 'SPEEDBOAT_01', kind: 'speedboat', purpose: 'recreational_travel', originHub: 'CM Marina', destinationHub: 'Open Water Ring', schedulePeriod: 'midday_peak', routeId: 'MAR_SPEED_OPEN_RING', t: 0.14, speed: 3.9, hullColor: 0xd1493f, length: 0.66, width: 0.2, wakeLen: 2.6, wakeWidth: 0.64, bobAmp: 0.024, bobFreq: 2.1 },
    { id: 'SPEEDBOAT_02', kind: 'speedboat', purpose: 'recreational_travel', originHub: 'PK Marina', destinationHub: 'Open Water Ring', schedulePeriod: 'midday_peak', routeId: 'MAR_SPEED_OPEN_RING', t: 0.64, speed: 4.1, hullColor: 0xf4f6f8, length: 0.66, width: 0.2, wakeLen: 2.75, wakeWidth: 0.66, bobAmp: 0.024, bobFreq: 2.2 },
    { id: 'SPEEDBOAT_03', kind: 'speedboat', purpose: 'recreational_travel', originHub: 'CM Marina', destinationHub: 'East Sweep', schedulePeriod: 'midday_peak', routeId: 'MAR_SPEED_EAST_SWEEP', t: 0.18, speed: 3.8, hullColor: 0x2a78a8, length: 0.66, width: 0.2, wakeLen: 2.55, wakeWidth: 0.62, bobAmp: 0.024, bobFreq: 2.05 },
    { id: 'SPEEDBOAT_04', kind: 'speedboat', purpose: 'recreational_travel', originHub: 'PM Cove', destinationHub: 'East Sweep', schedulePeriod: 'midday_peak', routeId: 'MAR_SPEED_EAST_SWEEP', t: 0.68, speed: 4.05, hullColor: 0xe38f34, length: 0.66, width: 0.2, wakeLen: 2.7, wakeWidth: 0.65, bobAmp: 0.024, bobFreq: 2.15 },

    // Tugboats (harbor approaches)
    { id: 'TUG_01', kind: 'tugboat', purpose: 'harbor_operations', originHub: 'CC South Bay Dock', destinationHub: 'South Bay Approach', schedulePeriod: 'all_day', routeId: 'MAR_HARBOR_SOUTH_BAY', t: 0.35, speed: 1.45, hullColor: 0xc95a32, length: 0.74, width: 0.34, wakeLen: 1.55, wakeWidth: 0.66, bobAmp: 0.018, bobFreq: 1.25 },
    { id: 'TUG_02', kind: 'tugboat', purpose: 'harbor_operations', originHub: 'CM East Dock', destinationHub: 'East Harbor Approach', schedulePeriod: 'all_day', routeId: 'MAR_HARBOR_EAST_BAY', t: 0.48, speed: 1.55, hullColor: 0xbd4b2c, length: 0.74, width: 0.34, wakeLen: 1.65, wakeWidth: 0.68, bobAmp: 0.018, bobFreq: 1.3 },

    // Sailboats (recreational coastal bays & rings)
    { id: 'SAIL_01', kind: 'sailboat', purpose: 'recreational_travel', originHub: 'CC South Bay', destinationHub: 'South Bay Loop', schedulePeriod: 'midday_peak', routeId: 'MAR_SAIL_SOUTH_BAY', t: 0.05, speed: 1.85, hullColor: 0xf2f5f7, length: 0.84, width: 0.23, wakeLen: 1.75, wakeWidth: 0.5, bobAmp: 0.022, bobFreq: 1.2 },
    { id: 'SAIL_02', kind: 'sailboat', purpose: 'recreational_travel', originHub: 'CM Marina', destinationHub: 'South Bay Loop', schedulePeriod: 'midday_peak', routeId: 'MAR_SAIL_SOUTH_BAY', t: 0.56, speed: 1.9, hullColor: 0x385e7f, length: 0.84, width: 0.23, wakeLen: 1.8, wakeWidth: 0.52, bobAmp: 0.022, bobFreq: 1.25 },
    { id: 'SAIL_03', kind: 'sailboat', purpose: 'recreational_travel', originHub: 'PK Marina', destinationHub: 'Coastal Loop', schedulePeriod: 'midday_peak', routeId: 'MAR_REC_COAST_RING', t: 0.2, speed: 1.8, hullColor: 0xf3f6f8, length: 0.84, width: 0.23, wakeLen: 1.72, wakeWidth: 0.5, bobAmp: 0.022, bobFreq: 1.18 },
    { id: 'SAIL_04', kind: 'sailboat', purpose: 'recreational_travel', originHub: 'LG Marina', destinationHub: 'Coastal Loop', schedulePeriod: 'midday_peak', routeId: 'MAR_REC_COAST_RING', t: 0.51, speed: 1.92, hullColor: 0x2f6458, length: 0.84, width: 0.23, wakeLen: 1.82, wakeWidth: 0.52, bobAmp: 0.022, bobFreq: 1.28 },
    { id: 'SAIL_05', kind: 'sailboat', purpose: 'recreational_travel', originHub: 'SS Marina', destinationHub: 'Coastal Loop', schedulePeriod: 'midday_peak', routeId: 'MAR_REC_COAST_RING', t: 0.84, speed: 1.88, hullColor: 0x7c3b38, length: 0.84, width: 0.23, wakeLen: 1.78, wakeWidth: 0.52, bobAmp: 0.022, bobFreq: 1.22 },
  ];

  // Filter strictly by requested fleet caps while keeping exact 25 default total
  const countsSeen = {};
  const maxByKind = {
    cargo: fleet.cargoShips,
    ferry: fleet.ferries,
    fishing: fleet.fishingBoats,
    cruiser: fleet.cruisers,
    speedboat: fleet.speedboats,
    tugboat: fleet.tugboats,
    sailboat: fleet.sailboats,
  };

  const entities = [];
  const buckets = { cargo: [], ferry: [], fishing: [], cruiser: [], speedboat: [], tugboat: [], sailboat: [] };

  for (const spec of assignments) {
    const seen = countsSeen[spec.kind] || 0;
    if (seen >= (maxByKind[spec.kind] ?? 0)) continue;
    const route = routeMap.get(spec.routeId);
    if (!route) continue;
    countsSeen[spec.kind] = seen + 1;

    const e = {
      ...spec,
      slot: seen,
      dir: 1,
      baseSpeed: spec.speed,
      currentSpeed: spec.speed * 0.9,
      phase: seen * 1.37 + spec.t * 6.28,
      visible: true,
      isSimulation: true,
      position: { x: 0, y: OCEAN_SURFACE_Y, z: 0 },
      yaw: 0,
      roll: 0,
      pitch: 0,
      heel: 0,
    };
    entities.push(e);
    buckets[spec.kind].push(e);
  }

  // Create InstancedMesh batches
  const cargoHull = createInstancedPart('CargoShips_Hull', geoCargoHull, hullMat, buckets.cargo.length, isSoftwareGl);
  const cargoBridge = createInstancedPart('CargoShips_Bridge', geoCargoBridge, cabinWhiteMat, buckets.cargo.length, isSoftwareGl);
  const cargoStackA = createInstancedPart('CargoShips_ContainersA', geoCargoStackA, containerMat, buckets.cargo.length, isSoftwareGl);
  const cargoStackB = createInstancedPart('CargoShips_ContainersB', geoCargoStackB, containerMat, buckets.cargo.length, isSoftwareGl);
  const cargoProxy = createInstancedPart('CargoShips_LODProxy', geoCargoProxy, hullMat, buckets.cargo.length, isSoftwareGl);
  cargoGroup.add(cargoHull, cargoBridge, cargoStackA, cargoStackB, cargoProxy);

  const ferryHull = createInstancedPart('Ferries_Hull', geoFerryHull, hullMat, buckets.ferry.length, isSoftwareGl);
  const ferryDeck = createInstancedPart('Ferries_Deck', geoFerryDeck, cabinWhiteMat, buckets.ferry.length, isSoftwareGl);
  const ferryBridge = createInstancedPart('Ferries_Bridge', geoFerryBridge, darkTrimMat, buckets.ferry.length, isSoftwareGl);
  const ferryProxy = createInstancedPart('Ferries_LODProxy', geoFerryProxy, hullMat, buckets.ferry.length, isSoftwareGl);
  ferriesGroup.add(ferryHull, ferryDeck, ferryBridge, ferryProxy);

  const fishHull = createInstancedPart('FishingBoats_Hull', geoFishHull, hullMat, buckets.fishing.length, isSoftwareGl);
  const fishCabin = createInstancedPart('FishingBoats_Cabin', geoFishCabin, cabinWhiteMat, buckets.fishing.length, isSoftwareGl);
  const fishMast = createInstancedPart('FishingBoats_Mast', geoFishMast, mastMat, buckets.fishing.length, isSoftwareGl);
  fishingGroup.add(fishHull, fishCabin, fishMast);

  const cruiserHull = createInstancedPart('Cruisers_Hull', geoCruiserHull, hullMat, buckets.cruiser.length, isSoftwareGl);
  const cruiserCabin = createInstancedPart('Cruisers_Cabin', geoCruiserCabin, cabinWhiteMat, buckets.cruiser.length, isSoftwareGl);
  const speedHull = createInstancedPart('Speedboats_Hull', geoSpeedHull, hullMat, buckets.speedboat.length, isSoftwareGl);
  const speedScreen = createInstancedPart('Speedboats_Screen', geoSpeedScreen, darkTrimMat, buckets.speedboat.length, isSoftwareGl);
  recGroup.add(cruiserHull, cruiserCabin, speedHull, speedScreen);

  const sailHull = createInstancedPart('Sailboats_Hull', geoSailHull, hullMat, buckets.sailboat.length, isSoftwareGl);
  const sailMast = createInstancedPart('Sailboats_Mast', geoSailMast, mastMat, buckets.sailboat.length, isSoftwareGl);
  const sailCanvas = createInstancedPart('Sailboats_Sails', geoMainSail, sailMat, buckets.sailboat.length, isSoftwareGl);
  sailGroup.add(sailHull, sailMast, sailCanvas);

  const tugHull = createInstancedPart('Tugboats_Hull', geoTugHull, hullMat, buckets.tugboat.length, isSoftwareGl);
  const tugHouse = createInstancedPart('Tugboats_House', geoTugHouse, cabinWhiteMat, buckets.tugboat.length, isSoftwareGl);
  const tugFunnel = createInstancedPart('Tugboats_Funnel', geoTugFunnel, darkTrimMat, buckets.tugboat.length, isSoftwareGl);
  tugGroup.add(tugHull, tugHouse, tugFunnel);

  // Shared wake InstancedMesh (one crisp white V-wake per vessel)
  const wakeMesh = createInstancedPart('Maritime_Wakes', geoWake, wakeMat, entities.length, isSoftwareGl, false);
  wakeMesh.renderOrder = 3;
  rootGroup.add(wakeMesh);

  // Assign per-instance natural marine hull & container colors
  const tmpColor = new THREE.Color();
  buckets.cargo.forEach((e, i) => {
    tmpColor.setHex(e.hullColor); cargoHull.setColorAt(i, tmpColor); cargoProxy.setColorAt(i, tmpColor);
    tmpColor.setHex(e.accentColor || 0xb64c3d); cargoStackA.setColorAt(i, tmpColor);
    tmpColor.setHex(i % 2 === 0 ? 0x3b7a8c : 0xc98b32); cargoStackB.setColorAt(i, tmpColor);
  });
  buckets.ferry.forEach((e, i) => { tmpColor.setHex(e.hullColor); ferryHull.setColorAt(i, tmpColor); ferryProxy.setColorAt(i, tmpColor); });
  buckets.fishing.forEach((e, i) => { tmpColor.setHex(e.hullColor); fishHull.setColorAt(i, tmpColor); });
  buckets.cruiser.forEach((e, i) => { tmpColor.setHex(e.hullColor); cruiserHull.setColorAt(i, tmpColor); });
  buckets.speedboat.forEach((e, i) => { tmpColor.setHex(e.hullColor); speedHull.setColorAt(i, tmpColor); });
  buckets.sailboat.forEach((e, i) => { tmpColor.setHex(e.hullColor); sailHull.setColorAt(i, tmpColor); });
  buckets.tugboat.forEach((e, i) => { tmpColor.setHex(e.hullColor); tugHull.setColorAt(i, tmpColor); });

  const allInstanced = [
    cargoHull, cargoBridge, cargoStackA, cargoStackB, cargoProxy,
    ferryHull, ferryDeck, ferryBridge, ferryProxy,
    fishHull, fishCabin, fishMast,
    cruiserHull, cruiserCabin, speedHull, speedScreen,
    sailHull, sailMast, sailCanvas,
    tugHull, tugHouse, tugFunnel,
    wakeMesh,
  ];
  allInstanced.forEach((m) => {
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  const byId = new Map(entities.map((e) => [e.id, e]));
  const posTmp = new THREE.Vector3();
  const tanTmp = new THREE.Vector3();
  const aheadTan = new THREE.Vector3();
  const dummy = new THREE.Object3D();
  const hiddenMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

  let elapsed = 0;
  let lodMode = 'detail';
  let spacingAdjustments = 0;

  const setLodVisibility = (useProxy) => {
    const showDetail = !useProxy;
    cargoHull.visible = showDetail;
    cargoBridge.visible = showDetail;
    cargoStackA.visible = showDetail;
    cargoStackB.visible = showDetail;
    cargoProxy.visible = useProxy;

    ferryHull.visible = showDetail;
    ferryDeck.visible = showDetail;
    ferryBridge.visible = showDetail;
    ferryProxy.visible = useProxy;

    lodMode = useProxy ? 'proxy' : 'detail';
  };
  setLodVisibility(false);

  const syncVesselPose = (e, turnRate = 0) => {
    const route = routeMap.get(e.routeId);
    route.curve.getPointAt(e.t, posTmp);
    route.curve.getTangentAt(e.t, tanTmp);
    const fx = tanTmp.x * e.dir;
    const fz = tanTmp.z * e.dir;

    const bob = Math.sin(elapsed * e.bobFreq + e.phase) * e.bobAmp;
    const waveRoll = Math.sin(elapsed * (e.bobFreq * 0.8) + e.phase * 1.4) * (e.kind === 'cargo' ? 0.015 : 0.036);
    const wavePitch = Math.cos(elapsed * (e.bobFreq * 0.9) + e.phase) * (e.kind === 'cargo' ? 0.01 : 0.025);
    const turnBank = Math.max(-0.14, Math.min(0.14, turnRate * (e.kind === 'speedboat' ? 3.5 : e.kind === 'sailboat' ? 2.4 : 1.0)));
    e.heel += (turnBank - e.heel) * 0.12;

    e.position.x = posTmp.x;
    e.position.y = OCEAN_SURFACE_Y + bob;
    e.position.z = posTmp.z;
    e.yaw = Math.atan2(fx, fz);
    e.roll = waveRoll + e.heel;
    e.pitch = wavePitch + (e.kind === 'speedboat' ? -0.04 * (e.currentSpeed / e.baseSpeed) : 0);
  };

  const applyMatrices = () => {
    entities.forEach((e, globalIdx) => {
      if (!e.visible) {
        dummy.matrix.copy(hiddenMatrix);
      } else {
        dummy.position.set(e.position.x, e.position.y, e.position.z);
        dummy.rotation.set(e.pitch, e.yaw, e.roll, 'YXZ');
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
      }
      const i = e.slot;
      if (e.kind === 'cargo') {
        cargoHull.setMatrixAt(i, dummy.matrix);
        cargoBridge.setMatrixAt(i, dummy.matrix);
        cargoStackA.setMatrixAt(i, dummy.matrix);
        cargoStackB.setMatrixAt(i, dummy.matrix);
        cargoProxy.setMatrixAt(i, dummy.matrix);
      } else if (e.kind === 'ferry') {
        ferryHull.setMatrixAt(i, dummy.matrix);
        ferryDeck.setMatrixAt(i, dummy.matrix);
        ferryBridge.setMatrixAt(i, dummy.matrix);
        ferryProxy.setMatrixAt(i, dummy.matrix);
      } else if (e.kind === 'fishing') {
        fishHull.setMatrixAt(i, dummy.matrix);
        fishCabin.setMatrixAt(i, dummy.matrix);
        fishMast.setMatrixAt(i, dummy.matrix);
      } else if (e.kind === 'cruiser') {
        cruiserHull.setMatrixAt(i, dummy.matrix);
        cruiserCabin.setMatrixAt(i, dummy.matrix);
      } else if (e.kind === 'speedboat') {
        speedHull.setMatrixAt(i, dummy.matrix);
        speedScreen.setMatrixAt(i, dummy.matrix);
      } else if (e.kind === 'sailboat') {
        sailHull.setMatrixAt(i, dummy.matrix);
        sailMast.setMatrixAt(i, dummy.matrix);
        sailCanvas.setMatrixAt(i, dummy.matrix);
      } else if (e.kind === 'tugboat') {
        tugHull.setMatrixAt(i, dummy.matrix);
        tugHouse.setMatrixAt(i, dummy.matrix);
        tugFunnel.setMatrixAt(i, dummy.matrix);
      }

      // Crisp white V-wake behind stern scaled to current speed
      if (!e.visible || e.currentSpeed < 0.08) {
        wakeMesh.setMatrixAt(globalIdx, hiddenMatrix);
      } else {
        const speedRatio = Math.max(0.25, Math.min(1.25, e.currentSpeed / e.baseSpeed));
        const sinY = Math.sin(e.yaw);
        const cosY = Math.cos(e.yaw);
        dummy.position.set(
          e.position.x - sinY * (e.length * 0.38),
          OCEAN_SURFACE_Y + 0.014,
          e.position.z - cosY * (e.length * 0.38)
        );
        dummy.rotation.set(0, e.yaw, 0);
        dummy.scale.set(e.wakeWidth * (0.85 + speedRatio * 0.2), 1, e.wakeLen * speedRatio);
        dummy.updateMatrix();
        wakeMesh.setMatrixAt(globalIdx, dummy.matrix);
      }
    });

    allInstanced.forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
    });
  };

  const update = (dt, camera, clockState = null) => {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    elapsed += clampedDt;
    const period = clockState?.period || 'morning';

    if (camera) {
      const dist = camera.position.length();
      const wantProxy = dist > LOD_SWITCH_DISTANCE;
      if ((wantProxy && lodMode !== 'proxy') || (!wantProxy && lodMode !== 'detail')) {
        setLodVisibility(wantProxy);
      }
    }

    // Update positions, purpose-based schedule modulation, and vessel-to-vessel spacing
    for (let i = 0; i < entities.length; i++) {
      const e = entities[i];
      const route = routeMap.get(e.routeId);
      let scheduleMod = 1.0;
      if (e.schedulePeriod === 'early_morning_peak') {
        scheduleMod = period === 'early_morning' || period === 'morning' ? 1.08 : period === 'night' ? 0.45 : 0.85;
      } else if (e.schedulePeriod === 'midday_peak') {
        scheduleMod = period === 'midday' ? 1.12 : period === 'night' ? 0.35 : 0.88;
      } else if (e.schedulePeriod === 'daytime') {
        scheduleMod = period === 'night' ? 0.55 : period === 'early_morning' ? 0.78 : 1.0;
      }
      let targetSpeed = e.baseSpeed * scheduleMod;

      // Check vessel-to-vessel spacing in front of this vessel
      for (let j = 0; j < entities.length; j++) {
        if (i === j) continue;
        const other = entities[j];
        const dx = other.position.x - e.position.x;
        const dz = other.position.z - e.position.z;
        const dist = Math.hypot(dx, dz);
        const safeSep = (e.length + other.length) * 0.85 + 1.25;
        if (dist < safeSep && dist > 1e-4) {
          const fx = Math.sin(e.yaw);
          const fz = Math.cos(e.yaw);
          const forwardDot = (dx * fx + dz * fz) / dist;
          if (forwardDot > 0.35) {
            spacingAdjustments++;
            targetSpeed = Math.min(targetSpeed, e.baseSpeed * Math.max(0.2, dist / safeSep));
          }
        }
      }

      // Smooth acceleration/deceleration
      const accel = targetSpeed > e.currentSpeed ? 0.55 : 0.9;
      e.currentSpeed += Math.max(-accel * clampedDt, Math.min(accel * clampedDt, targetSpeed - e.currentSpeed));
      e.currentSpeed = Math.max(0.05, e.currentSpeed);

      const tDelta = (e.currentSpeed * clampedDt) / Math.max(1, route.length);
      let nextT = e.t + e.dir * tDelta;
      if (route.closed) {
        nextT = ((nextT % 1) + 1) % 1;
      } else if (route.pingPong) {
        if (nextT >= 0.995) { nextT = 0.995; e.dir = -1; }
        else if (nextT <= 0.005) { nextT = 0.005; e.dir = 1; }
      } else {
        if (nextT > 1) nextT -= 1;
      }

      // Estimate gentle turn rate for sailboat heel / speedboat banking
      route.curve.getTangentAt(e.t, tanTmp);
      route.curve.getTangentAt(Math.min(0.999, Math.max(0.001, (e.t + 0.02 * e.dir + 1) % 1)), aheadTan);
      const crossY = tanTmp.x * aheadTan.z - tanTmp.z * aheadTan.x;
      const turnRate = crossY * 2.5 * e.dir;

      e.t = nextT;
      syncVesselPose(e, turnRate);
    }

    applyMatrices();
  };

  // Seed initial poses cleanly
  entities.forEach((e) => syncVesselPose(e, 0));
  applyMatrices();

  const stats = {
    isSimulation: true,
    totalVessels: entities.length,
    cargoShips: buckets.cargo.length,
    ferries: buckets.ferry.length,
    fishingBoats: buckets.fishing.length,
    cruisers: buckets.cruiser.length,
    speedboats: buckets.speedboat.length,
    recreationalBoats: buckets.cruiser.length + buckets.speedboat.length,
    tugboats: buckets.tugboat.length,
    sailboats: buckets.sailboat.length,
    routeCount: routeMap.size,
    get spacingAdjustments() {
      return spacingAdjustments;
    },
    get lodMode() {
      return lodMode;
    },
  };

  return {
    group: rootGroup,
    entities,
    stats,
    routes: Array.from(routeMap.values()).map((r) => ({ id: r.id, name: r.name, category: r.category, closed: Boolean(r.closed), validation: r.validation })),
    update,
    getVesselById: (id) => byId.get(id) || null,
    getVesselJourney: (id) => {
      const e = byId.get(id);
      if (!e) return null;
      return {
        id: e.id,
        kind: e.kind,
        purpose: e.purpose,
        originHub: e.originHub,
        destinationHub: e.destinationHub,
        schedulePeriod: e.schedulePeriod,
        routeId: e.routeId,
        progress: Number(e.t.toFixed(3)),
        isSimulation: true,
      };
    },
    getJourneysByPurpose: (purpose) =>
      entities
        .filter((e) => e.purpose === purpose)
        .map((e) => ({
          id: e.id,
          kind: e.kind,
          purpose: e.purpose,
          originHub: e.originHub,
          destinationHub: e.destinationHub,
          schedulePeriod: e.schedulePeriod,
          routeId: e.routeId,
          progress: Number(e.t.toFixed(3)),
          isSimulation: true,
        })),
    setVesselVisible: (id, visible) => {
      const e = byId.get(id);
      if (!e) return false;
      e.visible = Boolean(visible);
      applyMatrices();
      return true;
    },
    setAllVisible: (visible) => {
      const flag = Boolean(visible);
      entities.forEach((e) => { e.visible = flag; });
      applyMatrices();
    },
    exportMetadata: () =>
      entities.map((e) => ({
        id: e.id,
        kind: e.kind,
        purpose: e.purpose,
        originHub: e.originHub,
        destinationHub: e.destinationHub,
        schedulePeriod: e.schedulePeriod,
        routeId: e.routeId,
        baseSpeed: Number(e.baseSpeed.toFixed(3)),
        length: e.length,
        isSimulation: true,
      })),
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      byId.clear();
      routeMap.clear();
      cargoGroup.clear();
      ferriesGroup.clear();
      fishingGroup.clear();
      recGroup.clear();
      sailGroup.clear();
      tugGroup.clear();
      rootGroup.clear();
    },
  };
}
