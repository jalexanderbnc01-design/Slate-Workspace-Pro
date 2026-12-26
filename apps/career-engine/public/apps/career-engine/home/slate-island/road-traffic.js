/**
 * Slate Island Road Traffic Simulation.
 *
 * Adds 40 independently tracked animated vehicles (25 cars & SUVs, 4 pickups, 4 delivery vans,
 * 4 semi-trucks, 3 public transit buses) driving on right-hand lanes across all 12 prebuilt
 * road corridors and 13 provisional bridge decks.
 *
 * Performance & Architecture:
 *   - InstancedMesh batching with shared geometries & materials per vehicle class
 *   - Camera-distance LOD toggle between detailed multi-part meshes and lightweight aerial proxies
 *   - Same-lane longitudinal headway collision avoidance & gentle slope/curve speed modulation
 *   - Environmental simulation only (clearly tagged `isSimulation: true`)
 */

import * as THREE from './vendor/three.module.js';

export const ROAD_TRAFFIC_GROUP_NAME = 'RoadTraffic';

const ROAD_SURFACE_LIFT = 0.036;
const BRIDGE_MIN_DECK_TOP_Y = 0.085;
// Inside 0.135-wide road (shoulders ~0.013 each side → ~0.0545 per lane), centered at ±0.027
const RIGHT_HAND_LANE_OFFSET = 0.027;
const LOD_SWITCH_DISTANCE = 145;

export const DEFAULT_ROAD_FLEET = {
  cars: 40,
  pickups: 7,
  vans: 7,
  trucks: 6,
  buses: 4,
};

// Natural daylight automotive paint palettes
const CAR_COLORS = [
  0xe8ecef, // pearl white
  0xb9c2ca, // metallic silver
  0x243b55, // deep navy
  0x48515c, // graphite gray
  0x7c2e32, // muted burgundy
  0x355645, // forest slate green
  0x426b96, // coastal blue
  0x9a8f7f, // warm taupe
  0x2d3238, // charcoal
];
const PICKUP_COLORS = [0xdedfe1, 0x364a63, 0x6c757d, 0x7d3a34];
const VAN_COLORS = [0xedf0f2, 0xdbe3ea, 0xe7ebee, 0xced7e0];
const TRUCK_CAB_COLORS = [0xc9cdd2, 0x2c4b6e, 0x8b3a34, 0x3f5e4d];
const TRUCK_TRAILER_COLORS = [0xe4e7ea, 0xd9dde2, 0xe8eaed, 0xd4dae0];
const BUS_COLORS = [0x2b6292, 0x3a7059, 0x35597d];

// Deterministic PRNG so traffic spawning is reproducible across sessions
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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
 * Builds precomputed arc-length-parameterized road corridor curves aligned to the active
 * terrain mesh and all 13 provisional bridge deck elevations.
 */
function buildRoadCorridors(registry, terrain) {
  const bridgeMap = new Map();
  for (const b of registry?.bridges || []) {
    bridgeMap.set(b.id, b);
  }

  const corridors = [];
  for (const r of registry?.roads || []) {
    const rawPts = r.centerline_pixel || [];
    if (rawPts.length < 2) continue;

    // Precompute bridge world spans on this road so vehicle Y follows decks smoothly over water
    const bridges = (r.bridge_nodes || [])
      .map((bid) => bridgeMap.get(bid))
      .filter(Boolean)
      .map((b) => {
        const s = pixelToWorldXZ(b.start_pixel[0], b.start_pixel[1], registry, terrain);
        const e = pixelToWorldXZ(b.end_pixel[0], b.end_pixel[1], registry, terrain);
        const dx = e.x - s.x;
        const dz = e.z - s.z;
        const lenSq = dx * dx + dz * dz || 1;
        const startY = Math.max(BRIDGE_MIN_DECK_TOP_Y, terrain.getElevationAt(s.x, s.z) + ROAD_SURFACE_LIFT + 0.008);
        const endY = Math.max(BRIDGE_MIN_DECK_TOP_Y, terrain.getElevationAt(e.x, e.z) + ROAD_SURFACE_LIFT + 0.008);
        const lengthM = Number(b.length_m) || 100;
        const archLift = Math.min(0.06, Math.max(0.012, (lengthM / 1800) * 0.06));
        return { sx: s.x, sz: s.z, dx, dz, lenSq, startY, endY, archLift };
      });

    // Subsample dense centerline cleanly (every ~4th point, keeping endpoints)
    const pts = [];
    const step = Math.max(1, Math.floor(rawPts.length / 180));
    for (let i = 0; i < rawPts.length; i += step) {
      const p = pixelToWorldXZ(rawPts[i][0], rawPts[i][1], registry, terrain);
      pts.push(p);
    }
    const lastPx = rawPts[rawPts.length - 1];
    const lastW = pixelToWorldXZ(lastPx[0], lastPx[1], registry, terrain);
    const prev = pts[pts.length - 1];
    if (Math.hypot(lastW.x - prev.x, lastW.z - prev.z) > 0.02) {
      pts.push(lastW);
    }

    const xs = new Float32Array(pts.length);
    const ys = new Float32Array(pts.length);
    const zs = new Float32Array(pts.length);
    const cumLen = new Float32Array(pts.length);

    let totalLen = 0;
    for (let i = 0; i < pts.length; i++) {
      const { x, z } = pts[i];
      xs[i] = x;
      zs[i] = z;

      let y = terrain.getElevationAt(x, z) + ROAD_SURFACE_LIFT;
      // Check if point crosses a provisional bridge deck
      for (const br of bridges) {
        const t = ((x - br.sx) * br.dx + (z - br.sz) * br.dz) / br.lenSq;
        if (t >= -0.05 && t <= 1.05) {
          const px = br.sx + br.dx * t;
          const pz = br.sz + br.dz * t;
          const perp = Math.hypot(x - px, z - pz);
          if (perp < 0.28) {
            const tc = t < 0 ? 0 : t > 1 ? 1 : t;
            const deckY = Math.max(
              BRIDGE_MIN_DECK_TOP_Y,
              br.startY + (br.endY - br.startY) * tc + Math.sin(tc * Math.PI) * br.archLift
            );
            if (deckY > y) y = deckY;
          }
        }
      }
      ys[i] = y;

      if (i > 0) {
        totalLen += Math.hypot(x - xs[i - 1], z - zs[i - 1]);
      }
      cumLen[i] = totalLen;
    }

    if (totalLen < 2.0) continue;

    corridors.push({
      id: r.id,
      meshName: r.mesh,
      fromDistrict: r.from_city,
      toDistrict: r.to_city,
      xs,
      ys,
      zs,
      cumLen,
      totalLen,
    });
  }

  return corridors;
}

/**
 * Samples position, tangent, slope, and curvature along a road corridor by arc length `s`.
 */
function sampleCorridor(corridor, s, out) {
  const { xs, ys, zs, cumLen, totalLen } = corridor;
  const sc = s < 0 ? 0 : s > totalLen ? totalLen : s;

  // Binary search segment index
  let lo = 0;
  let hi = cumLen.length - 2;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cumLen[mid + 1] < sc) lo = mid + 1;
    else hi = mid;
  }

  const s0 = cumLen[lo];
  const s1 = cumLen[lo + 1];
  const span = s1 - s0 || 1e-6;
  const t = (sc - s0) / span;

  out.x = xs[lo] + (xs[lo + 1] - xs[lo]) * t;
  out.y = ys[lo] + (ys[lo + 1] - ys[lo]) * t;
  out.z = zs[lo] + (zs[lo + 1] - zs[lo]) * t;

  let dx = xs[lo + 1] - xs[lo];
  let dy = ys[lo + 1] - ys[lo];
  let dz = zs[lo + 1] - zs[lo];
  const hLen = Math.hypot(dx, dz) || 1e-6;
  dx /= hLen;
  dz /= hLen;
  const slope = dy / hLen;

  // Curvature estimate using adjacent segment angle change
  let curvature = 0;
  if (lo > 0) {
    const px = xs[lo] - xs[lo - 1];
    const pz = zs[lo] - zs[lo - 1];
    const pl = Math.hypot(px, pz) || 1e-6;
    const dot = (px / pl) * dx + (pz / pl) * dz;
    curvature = Math.max(0, 1 - dot);
  }

  out.tx = dx;
  out.tz = dz;
  out.slope = slope;
  out.curvature = curvature;
}

/**
 * Helper to create a shared InstancedMesh sub-part layer with crisp shadows & color support.
 */
function createInstancedPart(name, geometry, material, count, isSoftwareGl) {
  const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, count));
  mesh.name = name;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.castShadow = !isSoftwareGl;
  mesh.receiveShadow = !isSoftwareGl;
  mesh.frustumCulled = false;
  mesh.userData = { isSimulation: true, simulationLayer: 'road_traffic' };
  return mesh;
}

/**
 * Builds the complete animated RoadTraffic simulation layer.
 */
export function buildRoadTraffic(registry, terrain, options = {}) {
  const isSoftwareGl = Boolean(options.isSoftwareGl);
  const fleet = { ...DEFAULT_ROAD_FLEET, ...(options.fleet || {}) };
  const roadNetwork = options.roadNetwork || null;
  const router = options.router || null;
  let currentClock = options.clockState || null;
  let manualMaxActive = null;
  const corridors = buildRoadCorridors(registry, terrain);
  const corridorIndexById = new Map();
  for (let i = 0; i < corridors.length; i++) {
    const baseCor = corridors[i];
    if (roadNetwork) {
      const meta = roadNetwork.baseCorridors.find((b) => b.id === baseCor.id);
      if (meta) {
        baseCor.roadClass = meta.roadClass;
        baseCor.laneOffset = meta.laneOffset;
        baseCor.oneWay = Boolean(meta.oneWay);
        baseCor.elevated = Boolean(meta.elevated);
      } else {
        baseCor.laneOffset = RIGHT_HAND_LANE_OFFSET;
      }
    } else {
      baseCor.laneOffset = RIGHT_HAND_LANE_OFFSET;
    }
    corridorIndexById.set(baseCor.id, i);
  }

  // Append navigable elevated viaducts, ramps & district collector loops from roadNetwork
  if (roadNetwork) {
    const appendNetworkCorridor = (nc) => {
      if (!nc || !nc.pts || nc.pts.length < 2 || nc.totalLen < 0.3) return;
      const xs = new Float32Array(nc.pts.length);
      const ys = new Float32Array(nc.pts.length);
      const zs = new Float32Array(nc.pts.length);
      for (let i = 0; i < nc.pts.length; i++) {
        xs[i] = nc.pts[i].x;
        ys[i] = nc.pts[i].y;
        zs[i] = nc.pts[i].z;
      }
      corridorIndexById.set(nc.id, corridors.length);
      corridors.push({
        id: nc.id,
        meshName: nc.id,
        roadClass: nc.roadClass,
        laneOffset: nc.oneWay ? 0 : (nc.laneOffset ?? RIGHT_HAND_LANE_OFFSET),
        oneWay: Boolean(nc.oneWay),
        elevated: Boolean(nc.elevated),
        closed: Boolean(nc.closed),
        fromDistrict: nc.city || null,
        toDistrict: nc.city || null,
        xs,
        ys,
        zs,
        cumLen: nc.cumLen,
        totalLen: nc.totalLen,
      });
    };
    for (const v of roadNetwork.viaducts || []) appendNetworkCorridor(v);
    for (const r of roadNetwork.ramps || []) appendNetworkCorridor(r);
  }

  const authorizedEdgesByRoad = new Map();
  if (roadNetwork) {
    for (const conn of roadNetwork.connections || []) {
      if (!conn.authorized) continue;
      if (!corridorIndexById.has(conn.fromRoadId) || !corridorIndexById.has(conn.toRoadId)) continue;
      let list = authorizedEdgesByRoad.get(conn.fromRoadId);
      if (!list) { list = []; authorizedEdgesByRoad.set(conn.fromRoadId, list); }
      list.push(conn);
    }
  }

  const rng = mulberry32(20261225);

  const rootGroup = new THREE.Group();
  rootGroup.name = ROAD_TRAFFIC_GROUP_NAME;
  rootGroup.userData = { isSimulation: true, label: 'Environmental Road Traffic Simulation' };

  const carsGroup = new THREE.Group();
  carsGroup.name = 'Cars';
  const vansGroup = new THREE.Group();
  vansGroup.name = 'Vans';
  const trucksGroup = new THREE.Group();
  trucksGroup.name = 'Trucks';
  const busesGroup = new THREE.Group();
  busesGroup.name = 'Buses';
  rootGroup.add(carsGroup, vansGroup, trucksGroup, busesGroup);

  const geometries = [];
  const materials = [];
  const trackGeo = (g) => {
    geometries.push(g);
    return g;
  };
  const trackMat = (m) => {
    materials.push(m);
    return m;
  };

  // Shared PBR materials
  const bodyMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.36, metalness: 0.28 }));
  const glassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22303c, roughness: 0.14, metalness: 0.65 }));
  const wheelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d2024, roughness: 0.88, metalness: 0.05 }));
  const trailerMat = trackMat(new THREE.MeshStandardMaterial({ roughness: 0.56, metalness: 0.12 }));
  const busBandMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6edf2, roughness: 0.45, metalness: 0.1 }));

  // Realistic ~55% lane-width proportions inside the 0.135-wide primary corridors
  // Local convention: +Z forward, +Y up, base sits cleanly on road deck at y = 0
  const geoCarBody = trackGeo(new THREE.BoxGeometry(0.028, 0.016, 0.068));
  geoCarBody.translate(0, 0.012, 0);
  const geoCarCabin = trackGeo(new THREE.BoxGeometry(0.024, 0.012, 0.036));
  geoCarCabin.translate(0, 0.024, -0.004);
  const geoCarProxy = trackGeo(new THREE.BoxGeometry(0.029, 0.026, 0.07));
  geoCarProxy.translate(0, 0.013, 0);

  const geoPickupBody = trackGeo(new THREE.BoxGeometry(0.031, 0.017, 0.08));
  geoPickupBody.translate(0, 0.012, 0);
  const geoPickupCab = trackGeo(new THREE.BoxGeometry(0.027, 0.015, 0.032));
  geoPickupCab.translate(0, 0.027, 0.01);
  const geoVanBody = trackGeo(new THREE.BoxGeometry(0.032, 0.028, 0.082));
  geoVanBody.translate(0, 0.018, 0);
  const geoVanGlass = trackGeo(new THREE.BoxGeometry(0.028, 0.012, 0.018));
  geoVanGlass.translate(0, 0.024, 0.028);

  const geoTruckCab = trackGeo(new THREE.BoxGeometry(0.036, 0.032, 0.044));
  geoTruckCab.translate(0, 0.02, 0.064);
  const geoTruckTrailer = trackGeo(new THREE.BoxGeometry(0.039, 0.04, 0.132));
  geoTruckTrailer.translate(0, 0.025, -0.026);
  const geoTruckProxy = trackGeo(new THREE.BoxGeometry(0.039, 0.041, 0.178));
  geoTruckProxy.translate(0, 0.0205, 0);

  const geoBusBody = trackGeo(new THREE.BoxGeometry(0.038, 0.036, 0.155));
  geoBusBody.translate(0, 0.022, 0);
  const geoBusWindows = trackGeo(new THREE.BoxGeometry(0.039, 0.013, 0.138));
  geoBusWindows.translate(0, 0.029, 0.002);
  const geoBusStripe = trackGeo(new THREE.BoxGeometry(0.039, 0.007, 0.156));
  geoBusStripe.translate(0, 0.016, 0);
  const geoBusProxy = trackGeo(new THREE.BoxGeometry(0.038, 0.037, 0.155));
  geoBusProxy.translate(0, 0.0185, 0);

  const geoAxleWheels = trackGeo(new THREE.BoxGeometry(0.03, 0.009, 0.013));
  geoAxleWheels.translate(0, 0.0045, 0.021);
  const geoRearWheels = trackGeo(new THREE.BoxGeometry(0.03, 0.009, 0.013));
  geoRearWheels.translate(0, 0.0045, -0.021);

  // Build entity records with realistic scaled lengths & speeds
  const entities = [];
  const specs = [
    { kind: 'car', prefix: 'CAR', count: fleet.cars, length: 0.072, width: 0.028, minSpeed: 1.05, maxSpeed: 1.55, palette: CAR_COLORS },
    { kind: 'pickup', prefix: 'PICKUP', count: fleet.pickups, length: 0.084, width: 0.031, minSpeed: 0.95, maxSpeed: 1.38, palette: PICKUP_COLORS },
    { kind: 'van', prefix: 'VAN', count: fleet.vans, length: 0.086, width: 0.032, minSpeed: 0.9, maxSpeed: 1.28, palette: VAN_COLORS },
    { kind: 'truck', prefix: 'TRUCK', count: fleet.trucks, length: 0.185, width: 0.039, minSpeed: 0.72, maxSpeed: 0.98, palette: TRUCK_CAB_COLORS },
    { kind: 'bus', prefix: 'BUS', count: fleet.buses, length: 0.16, width: 0.038, minSpeed: 0.82, maxSpeed: 1.12, palette: BUS_COLORS },
  ];

  // Track slot indices per archetype instanced group
  const indices = { car: [], pickup: [], van: [], truck: [], bus: [] };
  const tmpColor = new THREE.Color();

  // Weighted corridor selection proportional to road length for natural distribution
  const totalNetworkLen = corridors.reduce((acc, c) => acc + c.totalLen, 0) || 1;
  const pickCorridor = (seedIdx) => {
    // First guarantee at least one vehicle on each of the 12 corridors
    if (seedIdx < corridors.length) return seedIdx;
    let r = rng() * totalNetworkLen;
    for (let i = 0; i < corridors.length; i++) {
      r -= corridors[i].totalLen;
      if (r <= 0) return i;
    }
    return corridors.length - 1;
  };

  let globalSeq = 0;
  for (const spec of specs) {
    for (let i = 0; i < spec.count; i++) {
      const seq = globalSeq++;
      const trip = router
        ? router.generateTrip(currentClock?.period || 'morning', spec.kind, rng, currentClock?.simMinutes ?? 450)
        : null;
      let cIdx = pickCorridor(seq);
      if (trip?.routeCorridors?.length && corridorIndexById.has(trip.routeCorridors[0])) {
        cIdx = corridorIndexById.get(trip.routeCorridors[0]);
      }
      const corridor = corridors[cIdx];
      const dir = corridor.oneWay ? 1 : (rng() < 0.5 ? 1 : -1);
      const baseSpeed = spec.minSpeed + rng() * (spec.maxSpeed - spec.minSpeed);
      const startS = Math.max(0.4, Math.min(corridor.totalLen - 0.4, ((i + 0.35 + rng() * 0.4) / Math.max(1, spec.count)) * corridor.totalLen));
      const colorHex = spec.palette[i % spec.palette.length];
      const trailerHex = TRUCK_TRAILER_COLORS[i % TRUCK_TRAILER_COLORS.length];

      const entity = {
        id: `${spec.prefix}_${String(i + 1).padStart(2, '0')}`,
        kind: spec.kind,
        groupName: spec.kind === 'car' ? 'Cars' : spec.kind === 'pickup' || spec.kind === 'van' ? 'Vans' : spec.kind === 'truck' ? 'Trucks' : 'Buses',
        slot: i,
        poolIndex: seq,
        corridorIndex: cIdx,
        corridorId: corridor.id,
        s: startS,
        dir, // +1 toward toDistrict, -1 toward fromDistrict
        baseSpeed,
        speed: baseSpeed * 0.85,
        length: spec.length,
        width: spec.width,
        colorHex,
        trailerHex,
        active: true,
        manualVisible: true,
        visible: true,
        trip,
        isSimulation: true,
        position: { x: 0, y: 0, z: 0 },
        yaw: 0,
        pitch: 0,
      };
      entities.push(entity);
      indices[spec.kind].push(entity);
    }
  }

  // Build InstancedMesh batches (detail + distant proxy)
  const carDetailBody = createInstancedPart('Cars_DetailBody', geoCarBody, bodyMat, indices.car.length, isSoftwareGl);
  const carDetailCabin = createInstancedPart('Cars_DetailCabin', geoCarCabin, glassMat, indices.car.length, isSoftwareGl);
  const carDetailFWheels = createInstancedPart('Cars_FrontWheels', geoAxleWheels, wheelMat, indices.car.length, isSoftwareGl);
  const carDetailRWheels = createInstancedPart('Cars_RearWheels', geoRearWheels, wheelMat, indices.car.length, isSoftwareGl);
  const carProxy = createInstancedPart('Cars_LODProxy', geoCarProxy, bodyMat, indices.car.length, isSoftwareGl);
  carsGroup.add(carDetailBody, carDetailCabin, carDetailFWheels, carDetailRWheels, carProxy);

  const pickupDetailBody = createInstancedPart('Pickups_DetailBody', geoPickupBody, bodyMat, indices.pickup.length, isSoftwareGl);
  const pickupDetailCab = createInstancedPart('Pickups_DetailCab', geoPickupCab, glassMat, indices.pickup.length, isSoftwareGl);
  const pickupProxy = createInstancedPart('Pickups_LODProxy', geoPickupBody, bodyMat, indices.pickup.length, isSoftwareGl);
  const vanDetailBody = createInstancedPart('Vans_DetailBody', geoVanBody, bodyMat, indices.van.length, isSoftwareGl);
  const vanDetailGlass = createInstancedPart('Vans_DetailGlass', geoVanGlass, glassMat, indices.van.length, isSoftwareGl);
  const vanProxy = createInstancedPart('Vans_LODProxy', geoVanBody, bodyMat, indices.van.length, isSoftwareGl);
  vansGroup.add(pickupDetailBody, pickupDetailCab, pickupProxy, vanDetailBody, vanDetailGlass, vanProxy);

  const truckDetailCab = createInstancedPart('Trucks_DetailCab', geoTruckCab, bodyMat, indices.truck.length, isSoftwareGl);
  const truckDetailTrailer = createInstancedPart('Trucks_DetailTrailer', geoTruckTrailer, trailerMat, indices.truck.length, isSoftwareGl);
  const truckProxy = createInstancedPart('Trucks_LODProxy', geoTruckProxy, trailerMat, indices.truck.length, isSoftwareGl);
  trucksGroup.add(truckDetailCab, truckDetailTrailer, truckProxy);

  const busDetailBody = createInstancedPart('Buses_DetailBody', geoBusBody, bodyMat, indices.bus.length, isSoftwareGl);
  const busDetailWindows = createInstancedPart('Buses_DetailWindows', geoBusWindows, glassMat, indices.bus.length, isSoftwareGl);
  const busDetailStripe = createInstancedPart('Buses_DetailStripe', geoBusStripe, busBandMat, indices.bus.length, isSoftwareGl);
  const busProxy = createInstancedPart('Buses_LODProxy', geoBusProxy, bodyMat, indices.bus.length, isSoftwareGl);
  busesGroup.add(busDetailBody, busDetailWindows, busDetailStripe, busProxy);

  // Set per-instance paint colors once
  indices.car.forEach((e, i) => {
    tmpColor.setHex(e.colorHex);
    carDetailBody.setColorAt(i, tmpColor);
    carProxy.setColorAt(i, tmpColor);
  });
  indices.pickup.forEach((e, i) => {
    tmpColor.setHex(e.colorHex);
    pickupDetailBody.setColorAt(i, tmpColor);
    pickupProxy.setColorAt(i, tmpColor);
  });
  indices.van.forEach((e, i) => {
    tmpColor.setHex(e.colorHex);
    vanDetailBody.setColorAt(i, tmpColor);
    vanProxy.setColorAt(i, tmpColor);
  });
  indices.truck.forEach((e, i) => {
    tmpColor.setHex(e.colorHex);
    truckDetailCab.setColorAt(i, tmpColor);
    tmpColor.setHex(e.trailerHex);
    truckDetailTrailer.setColorAt(i, tmpColor);
    truckProxy.setColorAt(i, tmpColor);
  });
  indices.bus.forEach((e, i) => {
    tmpColor.setHex(e.colorHex);
    busDetailBody.setColorAt(i, tmpColor);
    busProxy.setColorAt(i, tmpColor);
  });

  const allInstanced = [
    carDetailBody, carDetailCabin, carDetailFWheels, carDetailRWheels, carProxy,
    pickupDetailBody, pickupDetailCab, pickupProxy,
    vanDetailBody, vanDetailGlass, vanProxy,
    truckDetailCab, truckDetailTrailer, truckProxy,
    busDetailBody, busDetailWindows, busDetailStripe, busProxy,
  ];
  allInstanced.forEach((m) => {
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  const byId = new Map(entities.map((e) => [e.id, e]));
  const sampleOut = { x: 0, y: 0, z: 0, tx: 0, tz: 1, slope: 0, curvature: 0 };
  const dummy = new THREE.Object3D();
  const hiddenMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  const byCorridorDir = new Map();

  let lodMode = 'detail';
  let collisionAvoidanceEvents = 0;
  let authorizedTransitions = 0;

  // Group entities by corridor + direction for fast O(k log k) headway checking
  const bucketKey = (cIdx, dir) => `${cIdx}:${dir}`;
  const rebuildLaneBuckets = () => {
    byCorridorDir.clear();
    for (const e of entities) {
      const k = bucketKey(e.corridorIndex, e.dir);
      let list = byCorridorDir.get(k);
      if (!list) {
        list = [];
        byCorridorDir.set(k, list);
      }
      list.push(e);
    }
  };
  rebuildLaneBuckets();

  let targetActiveCount = Math.min(
    entities.length,
    currentClock?.targetActiveVehicles ?? Math.min(40, entities.length)
  );
  // Spread pool activation across vehicle classes evenly so trucks/buses/vans stay visible at low counts
  const activationOrder = [];
  const maxKindLen = Math.max(indices.car.length, indices.pickup.length, indices.van.length, indices.truck.length, indices.bus.length);
  for (let k = 0; k < maxKindLen; k++) {
    for (const kind of ['bus', 'truck', 'van', 'pickup', 'car']) {
      if (indices[kind][k]) activationOrder.push(indices[kind][k]);
    }
  }
  const syncPoolActivation = () => {
    const desired = manualMaxActive !== null
      ? manualMaxActive
      : (currentClock?.targetActiveVehicles ?? 40);
    targetActiveCount = Math.max(0, Math.min(entities.length, Math.round(desired)));
    for (let i = 0; i < activationOrder.length; i++) {
      const e = activationOrder[i];
      const shouldBeActive = i < targetActiveCount;
      if (shouldBeActive && !e.active && router) {
        e.trip = router.generateTrip(currentClock?.period || 'morning', e.kind, rng, currentClock?.simMinutes ?? 450);
      }
      e.active = shouldBeActive;
      e.visible = e.active && e.manualVisible;
    }
  };
  syncPoolActivation();

  const applyMatrices = () => {
    for (const e of entities) {
      if (!e.visible || !e.active) {
        dummy.matrix.copy(hiddenMatrix);
      } else {
        dummy.position.set(e.position.x, e.position.y, e.position.z);
        dummy.rotation.set(e.pitch, e.yaw, 0, 'YXZ');
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
      }
      const i = e.slot;
      if (e.kind === 'car') {
        carDetailBody.setMatrixAt(i, dummy.matrix);
        carDetailCabin.setMatrixAt(i, dummy.matrix);
        carDetailFWheels.setMatrixAt(i, dummy.matrix);
        carDetailRWheels.setMatrixAt(i, dummy.matrix);
        carProxy.setMatrixAt(i, dummy.matrix);
      } else if (e.kind === 'pickup') {
        pickupDetailBody.setMatrixAt(i, dummy.matrix);
        pickupDetailCab.setMatrixAt(i, dummy.matrix);
        pickupProxy.setMatrixAt(i, dummy.matrix);
      } else if (e.kind === 'van') {
        vanDetailBody.setMatrixAt(i, dummy.matrix);
        vanDetailGlass.setMatrixAt(i, dummy.matrix);
        vanProxy.setMatrixAt(i, dummy.matrix);
      } else if (e.kind === 'truck') {
        truckDetailCab.setMatrixAt(i, dummy.matrix);
        truckDetailTrailer.setMatrixAt(i, dummy.matrix);
        truckProxy.setMatrixAt(i, dummy.matrix);
      } else if (e.kind === 'bus') {
        busDetailBody.setMatrixAt(i, dummy.matrix);
        busDetailWindows.setMatrixAt(i, dummy.matrix);
        busDetailStripe.setMatrixAt(i, dummy.matrix);
        busProxy.setMatrixAt(i, dummy.matrix);
      }
    }
    allInstanced.forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
    });
  };

  const setLodVisibility = (useProxy) => {
    const showDetail = !useProxy;
    carDetailBody.visible = showDetail;
    carDetailCabin.visible = showDetail;
    carDetailFWheels.visible = showDetail;
    carDetailRWheels.visible = showDetail;
    carProxy.visible = useProxy;

    pickupDetailBody.visible = showDetail;
    pickupDetailCab.visible = showDetail;
    pickupProxy.visible = useProxy;
    vanDetailBody.visible = showDetail;
    vanDetailGlass.visible = showDetail;
    vanProxy.visible = useProxy;

    truckDetailCab.visible = showDetail;
    truckDetailTrailer.visible = showDetail;
    truckProxy.visible = useProxy;

    busDetailBody.visible = showDetail;
    busDetailWindows.visible = showDetail;
    busDetailStripe.visible = showDetail;
    busProxy.visible = useProxy;
    lodMode = useProxy ? 'proxy' : 'detail';
  };
  setLodVisibility(false);

  const syncEntityTransform = (e) => {
    const corridor = corridors[e.corridorIndex];
    sampleCorridor(corridor, e.s, sampleOut);

    // Travel direction vector
    const fwdX = sampleOut.tx * e.dir;
    const fwdZ = sampleOut.tz * e.dir;
    // Right-hand side vector for a Y-up coordinate system: cross(forward, up) = (-fwdZ, fwdX)
    const rightX = -fwdZ;
    const rightZ = fwdX;

    const laneOff = corridor.oneWay ? 0 : (corridor.laneOffset ?? RIGHT_HAND_LANE_OFFSET);
    e.position.x = sampleOut.x + rightX * laneOff;
    e.position.z = sampleOut.z + rightZ * laneOff;
    const laneTerrainY = terrain.getElevationAt(e.position.x, e.position.z) + ROAD_SURFACE_LIFT;
    e.position.y = corridor.elevated
      ? sampleOut.y + 0.018
      : Math.max(sampleOut.y, laneTerrainY) + (corridor.roadClass === 'highway' ? 0.016 : 0.002);
    const targetYaw = Math.atan2(fwdX, fwdZ);
    // Smooth shortest-angle yaw transition around bends
    let dyaw = targetYaw - e.yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    e.yaw += dyaw * 0.35;
    const dirSlope = sampleOut.slope * e.dir;
    e.pitch = -Math.atan(Math.max(-0.35, Math.min(0.35, dirSlope)));
    return sampleOut;
  };

  const update = (dt, camera, clockState = null) => {
    if (clockState) {
      const prevTarget = currentClock?.targetActiveVehicles;
      currentClock = clockState;
      if (prevTarget !== clockState.targetActiveVehicles) syncPoolActivation();
    }
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    if (camera) {
      const dist = camera.position.length();
      const wantProxy = dist > LOD_SWITCH_DISTANCE;
      if ((wantProxy && lodMode !== 'proxy') || (!wantProxy && lodMode !== 'detail')) {
        setLodVisibility(wantProxy);
      }
    }

    // Same-lane headway collision avoidance across active pooled agents only
    let laneFlipped = false;
    for (const list of byCorridorDir.values()) {
      if (list.length > 1) {
        const sign = list[0].dir;
        list.sort((a, b) => (b.s - a.s) * sign);
      }
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.active) continue;
        const corridor = corridors[e.corridorIndex];
        sampleCorridor(corridor, e.s, sampleOut);

        const curveFactor = 1 / (1 + sampleOut.curvature * 14);
        const grade = sampleOut.slope * e.dir;
        const gradeFactor = grade > 0 ? Math.max(0.62, 1 - grade * 1.1) : Math.min(1.12, 1 - grade * 0.35);
        let targetSpeed = e.baseSpeed * curveFactor * gradeFactor;

        if (i > 0) {
          const ahead = list[i - 1];
          if (ahead.active) {
            const gap = (ahead.s - e.s) * e.dir - (ahead.length * 0.5 + e.length * 0.5);
            const safeGap = 0.24 + e.length * 1.4;
            if (gap < safeGap) {
              collisionAvoidanceEvents++;
              const brakeT = Math.max(0, gap / safeGap);
              targetSpeed = Math.min(targetSpeed, ahead.speed * brakeT * 0.9);
            }
          }
        }

        const accel = targetSpeed > e.speed ? 1.8 : 3.2;
        e.speed += Math.max(-accel * clampedDt, Math.min(accel * clampedDt, targetSpeed - e.speed));
        e.speed = Math.max(0, e.speed);
        e.s += e.dir * e.speed * clampedDt;

        // Follow planned destination route strictly along authorized road-graph edges
        const endMargin = Math.min(0.18, corridor.totalLen * 0.12);
        const atEnd = e.dir > 0 && e.s >= corridor.totalLen - endMargin;
        const atStart = e.dir < 0 && e.s <= endMargin;
        if (atEnd || atStart) {
          const edges = authorizedEdgesByRoad.get(corridor.id) || [];
          const tNow = e.s / Math.max(0.01, corridor.totalLen);
          const nextPlannedId = e.trip?.routeCorridors?.[e.trip.routeStep + 1] || null;
          const candidate =
            (nextPlannedId && edges.find((ed) => ed.toRoadId === nextPlannedId && Math.abs((ed.fromT ?? (atEnd ? 1 : 0)) - tNow) < 0.35)) ||
            edges.find((ed) => Math.abs((ed.fromT ?? (atEnd ? 1 : 0)) - tNow) < 0.25);

          if (candidate && corridorIndexById.has(candidate.toRoadId)) {
            const nextIdx = corridorIndexById.get(candidate.toRoadId);
            const nextCor = corridors[nextIdx];
            e.corridorIndex = nextIdx;
            e.corridorId = nextCor.id;
            e.s = Math.max(0.08, Math.min(nextCor.totalLen - 0.08, (candidate.toT ?? 0) * nextCor.totalLen));
            e.dir = nextCor.oneWay ? 1 : (e.s > nextCor.totalLen * 0.5 ? -1 : 1);
            if (e.trip) {
              if (candidate.toRoadId === nextPlannedId) e.trip.routeStep++;
              else if (router && e.trip.routeStep >= e.trip.routeCorridors.length - 1) {
                e.trip = router.generateTrip(currentClock?.period || 'morning', e.kind, rng, currentClock?.simMinutes ?? 450);
              }
            }
            authorizedTransitions++;
            laneFlipped = true;
          } else {
            if (router) {
              e.trip = router.generateTrip(currentClock?.period || 'morning', e.kind, rng, currentClock?.simMinutes ?? 450);
            }
            if (corridor.oneWay) {
              e.s = 0.08;
              e.dir = 1;
            } else if (atEnd) {
              e.s = corridor.totalLen - endMargin;
              e.dir = -1;
              e.speed *= 0.45;
              laneFlipped = true;
            } else {
              e.s = endMargin;
              e.dir = 1;
              e.speed *= 0.45;
              laneFlipped = true;
            }
          }
        }

        syncEntityTransform(e);
      }
    }

    if (laneFlipped) rebuildLaneBuckets();
    applyMatrices();
  };

  entities.forEach(syncEntityTransform);
  applyMatrices();

  const getTripTypeBreakdown = () => {
    const counts = {};
    for (const e of entities) {
      if (!e.active || !e.trip) continue;
      counts[e.trip.tripType] = (counts[e.trip.tripType] || 0) + 1;
    }
    return counts;
  };

  const stats = {
    isSimulation: true,
    totalVehicles: entities.length,
    poolSize: entities.length,
    get activeCount() { return targetActiveCount; },
    cars: indices.car.length,
    pickups: indices.pickup.length,
    vans: indices.van.length,
    trucks: indices.truck.length,
    buses: indices.bus.length,
    corridorCount: corridors.length,
    get collisionAvoidanceEvents() { return collisionAvoidanceEvents; },
    get authorizedTransitions() { return authorizedTransitions; },
    get tripTypeBreakdown() { return getTripTypeBreakdown(); },
    get lodMode() { return lodMode; },
  };

  return {
    group: rootGroup,
    entities,
    stats,
    update,
    setClockState: (state) => {
      currentClock = state;
      syncPoolActivation();
      applyMatrices();
    },
    setMaxActiveVehicles: (n) => {
      manualMaxActive = n === null ? null : Math.max(0, Math.min(entities.length, Math.round(Number(n) || 0)));
      syncPoolActivation();
      applyMatrices();
      return targetActiveCount;
    },
    getVehicleById: (id) => byId.get(id) || null,
    getVehicleTrip: (id) => {
      const e = byId.get(id);
      return e?.trip ? { vehicleId: e.id, vehicleKind: e.kind, active: e.active, ...e.trip } : null;
    },
    getActiveTrips: () =>
      entities
        .filter((e) => e.active && e.trip)
        .map((e) => ({ vehicleId: e.id, vehicleKind: e.kind, corridorId: e.corridorId, ...e.trip })),
    getTripsByType: (type) =>
      entities
        .filter((e) => e.active && e.trip && e.trip.tripType === type)
        .map((e) => ({ vehicleId: e.id, vehicleKind: e.kind, corridorId: e.corridorId, ...e.trip })),
    setVehicleVisible: (id, visible) => {
      const e = byId.get(id);
      if (!e) return false;
      e.manualVisible = Boolean(visible);
      e.visible = e.active && e.manualVisible;
      applyMatrices();
      return true;
    },
    setAllVisible: (visible) => {
      const flag = Boolean(visible);
      entities.forEach((e) => {
        e.manualVisible = flag;
        e.visible = e.active && e.manualVisible;
      });
      applyMatrices();
    },
    exportMetadata: () =>
      entities.map((e) => ({
        id: e.id,
        kind: e.kind,
        groupName: e.groupName,
        corridorId: e.corridorId,
        direction: e.dir > 0 ? 'forward' : 'reverse',
        baseSpeed: Number(e.baseSpeed.toFixed(3)),
        length: e.length,
        active: e.active,
        tripType: e.trip?.tripType || null,
        originId: e.trip?.originId || null,
        destinationId: e.trip?.destinationId || null,
        originDistrict: e.trip?.originDistrict || null,
        destinationDistrict: e.trip?.destinationDistrict || null,
        isSimulation: true,
      })),
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      byId.clear();
      byCorridorDir.clear();
      carsGroup.clear();
      vansGroup.clear();
      trucksGroup.clear();
      busesGroup.clear();
      rootGroup.clear();
    },
  };
}
