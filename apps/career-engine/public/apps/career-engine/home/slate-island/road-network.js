/**
 * Slate Island Hierarchical Road Network & Interchange Graph.
 *
 * Transforms the 12 prebuilt GLB roads into a formal 7-class transportation hierarchy:
 *   highway | major_arterial | secondary_arterial | collector | local_road | ramp | frontage_road
 *
 * Key engineering invariants:
 *   - Original 12 GLB road corridors & 13 bridge decks remain preserved as base corridors.
 *   - Central Command (CC) uses an elevated directional highway interchange with bypass viaduct
 *     and tangent-matched curved ramps instead of forcing 6 roads into one flat point.
 *   - PM & PP use diamond interchanges separating highway/arterial flow from district collectors.
 *   - LG uses a trumpet interchange splitting the western spine smoothly toward R11.
 *   - PK, BD, CM, RD use low-speed controlled roundabouts linking into collector loops; SS uses a loop terminus.
 *   - Every crossing stores an explicit connection rule (`at_grade_intersection`, `merge`, `diverge`,
 *     `ramp_connection`, `overpass`, `underpass`, `no_connection`). Physical overlap NEVER implies connectivity.
 *   - Buildings access local, frontage, or collector roads—never directly onto highways.
 */

export const ROAD_CLASSES = {
  highway: {
    id: 'highway',
    label: 'Divided Highway',
    width: 0.275,
    carriagewayWidth: 0.115,
    medianWidth: 0.045,
    shoulderWidth: 0.025,
    laneOffset: 0.082,
    speedFactor: 1.32,
    directBuildingAccess: false,
    divided: true,
    setback: 0.10,
  },
  major_arterial: {
    id: 'major_arterial',
    label: 'Major Arterial',
    width: 0.165,
    carriagewayWidth: 0.072,
    medianWidth: 0.016,
    shoulderWidth: 0.018,
    laneOffset: 0.036,
    speedFactor: 1.05,
    directBuildingAccess: false,
    divided: false,
    setback: 0.08,
  },
  secondary_arterial: {
    id: 'secondary_arterial',
    label: 'Secondary Arterial',
    width: 0.135,
    carriagewayWidth: 0.058,
    medianWidth: 0.0,
    shoulderWidth: 0.014,
    laneOffset: 0.027,
    speedFactor: 0.90,
    directBuildingAccess: true,
    divided: false,
    setback: 0.06,
  },
  collector: {
    id: 'collector',
    label: 'Collector Road',
    width: 0.105,
    carriagewayWidth: 0.045,
    medianWidth: 0.0,
    shoulderWidth: 0.010,
    laneOffset: 0.023,
    speedFactor: 0.68,
    directBuildingAccess: true,
    divided: false,
    setback: 0.045,
  },
  frontage_road: {
    id: 'frontage_road',
    label: 'Frontage Road',
    width: 0.088,
    carriagewayWidth: 0.038,
    medianWidth: 0.0,
    shoulderWidth: 0.008,
    laneOffset: 0.019,
    speedFactor: 0.56,
    directBuildingAccess: true,
    divided: false,
    setback: 0.035,
  },
  local_road: {
    id: 'local_road',
    label: 'Local Road',
    width: 0.078,
    carriagewayWidth: 0.034,
    medianWidth: 0.0,
    shoulderWidth: 0.007,
    laneOffset: 0.016,
    speedFactor: 0.45,
    directBuildingAccess: true,
    divided: false,
    setback: 0.03,
  },
  ramp: {
    id: 'ramp',
    label: 'Interchange Ramp',
    width: 0.095,
    carriagewayWidth: 0.075,
    medianWidth: 0.0,
    shoulderWidth: 0.010,
    laneOffset: 0.0,
    speedFactor: 0.78,
    directBuildingAccess: false,
    divided: false,
    setback: 0.06,
  },
};

export const CONNECTION_TYPES = {
  AT_GRADE: 'at_grade_intersection',
  MERGE: 'merge',
  DIVERGE: 'diverge',
  RAMP: 'ramp_connection',
  OVERPASS: 'overpass',
  UNDERPASS: 'underpass',
  NO_CONNECTION: 'no_connection',
};

const BASE_ROAD_CLASS_MAP = {
  R01: 'highway',
  R02: 'highway',
  R03: 'major_arterial',
  R04: 'highway',
  R05: 'highway',
  R06: 'major_arterial',
  R07: 'secondary_arterial',
  R08: 'secondary_arterial',
  R09: 'highway',
  R10: 'highway',
  R11: 'secondary_arterial',
  R12: 'major_arterial',
};

const HUB_INTERCHANGE_TYPES = {
  CC: 'directional_highway',
  PM: 'diamond',
  PP: 'diamond',
  LG: 'trumpet',
  PK: 'roundabout',
  BD: 'roundabout',
  CM: 'roundabout',
  RD: 'roundabout',
  SS: 'collector_loop',
};

const OVERPASS_MIN_CLEARANCE = 0.48; // Minimum vertical separation (world units) between crossing decks
const ROAD_SURFACE_LIFT = 0.036;
const BRIDGE_MIN_DECK_TOP_Y = 0.085;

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

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/**
 * Evaluates a cubic Hermite curve between (p0, t0) and (p1, t1) for smooth tangent-matched ramps.
 */
function sampleHermiteCurve(p0, t0, p1, t1, samples = 24, yFn = null) {
  const dist = Math.hypot(p1.x - p0.x, p1.z - p0.z);
  const handleLen = Math.max(0.45, dist * 0.62);
  const m0x = t0.x * handleLen;
  const m0z = t0.z * handleLen;
  const m1x = t1.x * handleLen;
  const m1z = t1.z * handleLen;

  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;

    const x = h00 * p0.x + h10 * m0x + h01 * p1.x + h11 * m1x;
    const z = h00 * p0.z + h10 * m0z + h01 * p1.z + h11 * m1z;
    const y = yFn ? yFn(t, x, z) : p0.y + (p1.y - p0.y) * smoothstep(t);
    pts.push({ x, y, z });
  }
  return pts;
}

/**
 * Builds an arc-length-parameterized polyline with tangent & length helpers.
 */
function finalizePolyline(pts) {
  const cumLen = new Float32Array(pts.length);
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    cumLen[i] = total;
  }
  return { pts, cumLen, totalLen: total };
}

function samplePolylineAt(poly, tNorm) {
  const { pts, cumLen, totalLen } = poly;
  if (!pts.length) return { x: 0, y: 0, z: 0, tx: 1, tz: 0 };
  if (pts.length === 1) return { ...pts[0], tx: 1, tz: 0 };
  const sc = clamp(tNorm, 0, 1) * totalLen;
  let lo = 0;
  let hi = cumLen.length - 2;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cumLen[mid + 1] < sc) lo = mid + 1;
    else hi = mid;
  }
  const s0 = cumLen[lo];
  const s1 = cumLen[lo + 1];
  const f = s1 - s0 > 1e-6 ? (sc - s0) / (s1 - s0) : 0;
  const a = pts[lo];
  const b = pts[lo + 1];
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const hl = Math.hypot(dx, dz) || 1;
  return {
    x: a.x + dx * f,
    y: a.y + (b.y - a.y) * f,
    z: a.z + dz * f,
    tx: dx / hl,
    tz: dz / hl,
  };
}

/**
 * Generates an offset parallel curve from a sampled polyline while keeping
 * points cleanly on land (or clamped near shoreline).
 */
function buildOffsetCurve(poly, startT, endT, offsetDist, samples, terrain) {
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const t = startT + (endT - startT) * (i / samples);
    const s = samplePolylineAt(poly, t);
    // Perpendicular right-hand vector (-tz, tx)
    const nx = -s.tz;
    const nz = s.tx;
    let ox = s.x + nx * offsetDist;
    let oz = s.z + nz * offsetDist;
    // Keep frontage road strictly on dry land by gently pulling inward if touching coastline
    if (!terrain.isLandAt(ox, oz)) {
      let bestScale = 0;
      for (const sc of [0.85, 0.72, 0.60, 0.48]) {
        const tx = s.x + nx * offsetDist * sc;
        const tz = s.z + nz * offsetDist * sc;
        if (terrain.isLandAt(tx, tz)) {
          ox = tx;
          oz = tz;
          bestScale = sc;
          break;
        }
      }
      if (bestScale === 0) continue;
    }
    const y = terrain.getElevationAt(ox, oz) + ROAD_SURFACE_LIFT;
    pts.push({ x: ox, y, z: oz });
  }
  return pts;
}

/**
 * Computes evenly spaced support pier positions along any elevated deck polyline.
 */
function generateSupportPiers(poly, terrain, spacing = 0.78, minHeight = 0.14) {
  const piers = [];
  const total = poly.totalLen;
  if (total < 0.35) return piers;
  const count = Math.max(2, Math.floor(total / spacing));
  for (let i = 1; i < count; i++) {
    const s = samplePolylineAt(poly, i / count);
    const groundY = terrain.getElevationAt(s.x, s.z);
    const clearance = s.y - groundY;
    if (clearance >= minHeight) {
      piers.push({
        x: s.x,
        z: s.z,
        topY: s.y - 0.04,
        bottomY: Math.min(groundY - 0.12, -0.05),
        height: Math.max(0.18, (s.y - 0.04) - Math.min(groundY - 0.12, -0.05)),
        tx: s.tx,
        tz: s.tz,
      });
    }
  }
  return piers;
}

/**
 * Generates a smooth closed circular/elliptical collector loop around a hub coordinate,
 * gently nudging individual loop points inland when hugging a coastline.
 */
function buildCollectorLoopPoints(cx, cz, radiusX, radiusZ, samples, terrain, elevOffset = 0.032) {
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const ang = (i / samples) * Math.PI * 2;
    let rScale = 1.0;
    let px = cx + Math.cos(ang) * radiusX * rScale;
    let pz = cz + Math.sin(ang) * radiusZ * rScale;
    if (!terrain.isLandAt(px, pz)) {
      for (const s of [0.88, 0.76, 0.65, 0.55]) {
        const tx = cx + Math.cos(ang) * radiusX * s;
        const tz = cz + Math.sin(ang) * radiusZ * s;
        if (terrain.isLandAt(tx, tz)) {
          px = tx;
          pz = tz;
          break;
        }
      }
    }
    const y = terrain.getElevationAt(px, pz) + elevOffset;
    pts.push({ x: px, y, z: pz });
  }
  return pts;
}

/**
 * Checks if two 2D segments intersect properly and returns intersection parameter.
 */
function segmentIntersectXZ(a, b, c, d) {
  const rX = b.x - a.x;
  const rZ = b.z - a.z;
  const sX = d.x - c.x;
  const sZ = d.z - c.z;
  const denom = rX * sZ - rZ * sX;
  if (Math.abs(denom) < 1e-8) return null;
  const t = ((c.x - a.x) * sZ - (c.z - a.z) * sX) / denom;
  const u = ((c.x - a.x) * rZ - (c.z - a.z) * rX) / denom;
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return { t, u, x: a.x + t * rX, z: a.z + t * rZ };
  }
  return null;
}

/**
 * Creates the full hierarchical Slate Island road network, interchanges, elevated ramps,
 * collector loops, frontage roads, local spurs, and explicit directed connection graph.
 */
export function buildHierarchicalRoadNetwork(roadRegistry, terrain) {
  const bridgeMap = new Map();
  for (const b of roadRegistry?.bridges || []) bridgeMap.set(b.id, b);

  // 1. Parse and classify all 12 base GLB road corridors
  const baseCorridors = [];
  const baseById = new Map();
  const hubAccum = new Map();

  for (const r of roadRegistry?.roads || []) {
    const rawPts = r.centerline_pixel || [];
    if (rawPts.length < 2) continue;

    const roadClass = BASE_ROAD_CLASS_MAP[r.id] || 'major_arterial';
    const spec = ROAD_CLASSES[roadClass];

    const bridges = (r.bridge_nodes || [])
      .map((bid) => bridgeMap.get(bid))
      .filter(Boolean)
      .map((b) => {
        const s = pixelToWorldXZ(b.start_pixel[0], b.start_pixel[1], roadRegistry, terrain);
        const e = pixelToWorldXZ(b.end_pixel[0], b.end_pixel[1], roadRegistry, terrain);
        const dx = e.x - s.x;
        const dz = e.z - s.z;
        const lenSq = dx * dx + dz * dz || 1;
        const startY = Math.max(BRIDGE_MIN_DECK_TOP_Y, terrain.getElevationAt(s.x, s.z) + ROAD_SURFACE_LIFT + 0.008);
        const endY = Math.max(BRIDGE_MIN_DECK_TOP_Y, terrain.getElevationAt(e.x, e.z) + ROAD_SURFACE_LIFT + 0.008);
        const archLift = Math.min(0.06, Math.max(0.012, ((Number(b.length_m) || 100) / 1800) * 0.06));
        return { sx: s.x, sz: s.z, dx, dz, lenSq, startY, endY, archLift };
      });

    const step = Math.max(1, Math.floor(rawPts.length / 120));
    const pts = [];
    for (let i = 0; i < rawPts.length; i += step) {
      const p = pixelToWorldXZ(rawPts[i][0], rawPts[i][1], roadRegistry, terrain);
      let y = terrain.getElevationAt(p.x, p.z) + ROAD_SURFACE_LIFT;
      for (const br of bridges) {
        const t = ((p.x - br.sx) * br.dx + (p.z - br.sz) * br.dz) / br.lenSq;
        if (t >= -0.05 && t <= 1.05) {
          const px = br.sx + br.dx * t;
          const pz = br.sz + br.dz * t;
          if (Math.hypot(p.x - px, p.z - pz) < 0.28) {
            const tc = clamp(t, 0, 1);
            const deckY = Math.max(
              BRIDGE_MIN_DECK_TOP_Y,
              br.startY + (br.endY - br.startY) * tc + Math.sin(tc * Math.PI) * br.archLift
            );
            if (deckY > y) y = deckY;
          }
        }
      }
      pts.push({ x: p.x, y, z: p.z });
    }
    const lastPx = rawPts[rawPts.length - 1];
    const lastW = pixelToWorldXZ(lastPx[0], lastPx[1], roadRegistry, terrain);
    const lastP = pts[pts.length - 1];
    if (Math.hypot(lastW.x - lastP.x, lastW.z - lastP.z) > 0.02) {
      pts.push({ x: lastW.x, y: terrain.getElevationAt(lastW.x, lastW.z) + ROAD_SURFACE_LIFT, z: lastW.z });
    }

    const poly = finalizePolyline(pts);
    const corridor = {
      id: r.id,
      meshName: r.mesh,
      roadClass,
      label: spec.label,
      fromDistrict: r.from_city,
      toDistrict: r.to_city,
      width: spec.width,
      carriagewayWidth: spec.carriagewayWidth,
      medianWidth: spec.medianWidth,
      shoulderWidth: spec.shoulderWidth,
      laneOffset: spec.laneOffset,
      divided: spec.divided,
      elevated: false,
      directBuildingAccess: spec.directBuildingAccess,
      oneWay: false,
      source: 'glb_upgraded',
      ...poly,
    };
    baseCorridors.push(corridor);
    baseById.set(r.id, corridor);

    // Record hub anchors & incoming/outgoing corridor tangents
    const addHub = (city, pt, tangentIntoHub, dirSign) => {
      if (!city) return;
      let h = hubAccum.get(city);
      if (!h) {
        h = { city, sumX: 0, sumZ: 0, count: 0, legs: [] };
        hubAccum.set(city, h);
      }
      h.sumX += pt.x;
      h.sumZ += pt.z;
      h.count++;
      h.legs.push({ roadId: r.id, roadClass, pt, tx: tangentIntoHub.x, tz: tangentIntoHub.z, dirSign });
    };
    const sSample = samplePolylineAt(poly, 0.03);
    const eSample = samplePolylineAt(poly, 0.97);
    addHub(r.from_city, poly.pts[0], { x: sSample.tx, z: sSample.tz }, 1);
    addHub(r.to_city, poly.pts[poly.pts.length - 1], { x: -eSample.tx, z: -eSample.tz }, -1);
  }

  // 2. Build Hub Metadata & Interchange Assignments
  const hubs = new Map();
  const interchanges = [];
  const ramps = [];
  const viaducts = [];
  const roundabouts = [];
  const collectors = [];
  const frontageRoads = [];
  const localRoads = [];
  const connections = [];
  const allPiers = [];

  const registerConnection = (def) => {
    connections.push({
      id: def.id,
      type: def.type,
      fromRoadId: def.fromRoadId,
      toRoadId: def.toRoadId,
      fromT: def.fromT ?? 0,
      toT: def.toT ?? 0,
      laneIndex: def.laneIndex ?? 0,
      elevationDelta: Number((def.elevationDelta ?? 0).toFixed(3)),
      authorized: def.authorized ?? (
        def.type === CONNECTION_TYPES.AT_GRADE ||
        def.type === CONNECTION_TYPES.MERGE ||
        def.type === CONNECTION_TYPES.DIVERGE ||
        def.type === CONNECTION_TYPES.RAMP
      ),
      interchangeId: def.interchangeId || null,
      x: Number((def.x ?? 0).toFixed(3)),
      y: Number((def.y ?? 0).toFixed(3)),
      z: Number((def.z ?? 0).toFixed(3)),
    });
  };

  for (const [city, h] of hubAccum.entries()) {
    const cx = h.sumX / h.count;
    const cz = h.sumZ / h.count;
    const baseY = terrain.getElevationAt(cx, cz) + ROAD_SURFACE_LIFT;
    const type = HUB_INTERCHANGE_TYPES[city] || 'roundabout';
    hubs.set(city, { city, x: cx, y: baseY, z: cz, degree: h.count, type, legs: h.legs });
  }

  // 3. CENTRAL COMMAND (CC): Elevated Directional Highway Interchange + Bypass Viaduct + Collector Ring
  const ccHub = hubs.get('CC');
  if (ccHub) {
    const icId = 'CC_DirectionalInterchange';
    const deckY = ccHub.y + OVERPASS_MIN_CLEARANCE + 0.12; // ~0.60 world units clear above ground road

    // A. Continuous elevated east-west bypass viaduct (R10 west <-> R05/R09 east)
    const r10 = baseById.get('R10');
    const r05 = baseById.get('R05');
    const r09 = baseById.get('R09');
    const r01 = baseById.get('R01');
    const r02 = baseById.get('R02');
    const r04 = baseById.get('R04');

    const westEntry = r10 ? samplePolylineAt(r10, 0.84) : { x: ccHub.x - 2.6, y: ccHub.y, z: ccHub.z + 0.4, tx: 1, tz: -0.15 };
    const eastExit = r05 ? samplePolylineAt(r05, 0.16) : { x: ccHub.x + 2.6, y: ccHub.y, z: ccHub.z + 0.4, tx: 1, tz: 0.15 };

    const viaductPts = sampleHermiteCurve(
      { x: westEntry.x, y: terrain.getElevationAt(westEntry.x, westEntry.z) + ROAD_SURFACE_LIFT, z: westEntry.z },
      { x: westEntry.tx, z: westEntry.tz },
      { x: eastExit.x, y: terrain.getElevationAt(eastExit.x, eastExit.z) + ROAD_SURFACE_LIFT, z: eastExit.z },
      { x: eastExit.tx, z: eastExit.tz },
      36,
      (t, x, z) => {
        const gY = terrain.getElevationAt(x, z) + ROAD_SURFACE_LIFT;
        // Smooth flat-topped bell profile creating clear overpass headroom across the CC core
        const bell = Math.pow(Math.sin(t * Math.PI), 0.72);
        return Math.max(gY, gY * (1 - bell) + deckY * bell);
      }
    );
    const viaductPoly = finalizePolyline(viaductPts);
    const viaductId = 'Viaduct_CC_Bypass_EW';
    const viaductPiers = generateSupportPiers(viaductPoly, terrain, 0.65, 0.14);
    viaductPiers.forEach((p, idx) => allPiers.push({ ...p, id: `Pier_${viaductId}_${idx}`, ownerId: viaductId }));

    viaducts.push({
      id: viaductId,
      interchangeId: icId,
      roadClass: 'highway',
      label: 'CC Elevated Bypass Viaduct (E-W)',
      width: ROAD_CLASSES.highway.width,
      carriagewayWidth: ROAD_CLASSES.highway.carriagewayWidth,
      medianWidth: ROAD_CLASSES.highway.medianWidth,
      shoulderWidth: ROAD_CLASSES.highway.shoulderWidth,
      laneOffset: ROAD_CLASSES.highway.laneOffset,
      divided: true,
      elevated: true,
      directBuildingAccess: false,
      oneWay: false,
      parapets: true,
      piers: viaductPiers,
      source: 'procedural_viaduct',
      ...viaductPoly,
    });

    // Mark explicit overpass/underpass (NO direct turn connection!) with north-south corridors
    for (const nsId of ['R01', 'R02', 'R04']) {
      if (baseById.has(nsId)) {
        registerConnection({
          id: `Cross_CC_${viaductId}_${nsId}`,
          type: CONNECTION_TYPES.OVERPASS,
          fromRoadId: viaductId,
          toRoadId: nsId,
          elevationDelta: OVERPASS_MIN_CLEARANCE + 0.12,
          authorized: false,
          interchangeId: icId,
          x: ccHub.x,
          y: deckY,
          z: ccHub.z,
        });
      }
    }

    // B. CC Ground-level District Collector Ring (outside the interchange center)
    const ccLoopPts = buildCollectorLoopPoints(ccHub.x, ccHub.z, 1.55, 1.38, 40, terrain);
    const ccLoopPoly = finalizePolyline(ccLoopPts);
    const ccLoopId = 'Collector_CC_Loop';
    collectors.push({
      id: ccLoopId,
      city: 'CC',
      interchangeId: icId,
      roadClass: 'collector',
      label: 'Central Command Collector Loop',
      width: ROAD_CLASSES.collector.width,
      laneOffset: ROAD_CLASSES.collector.laneOffset,
      closed: true,
      elevated: false,
      directBuildingAccess: true,
      source: 'procedural_collector',
      ...ccLoopPoly,
    });

    // C. 6 Independent Tangent-Matched Curved Directional Ramps around CC
    const makeCCRamp = (id, label, fromId, fromT, fromSample, toId, toT, toSample, elevLiftPeak = 0.0, fromFlip = false, toFlip = false) => {
      const t0 = { x: fromSample.tx * (fromFlip ? -1 : 1), z: fromSample.tz * (fromFlip ? -1 : 1) };
      const t1 = { x: toSample.tx * (toFlip ? -1 : 1), z: toSample.tz * (toFlip ? -1 : 1) };
      const pts = sampleHermiteCurve(
        { x: fromSample.x, y: fromSample.y, z: fromSample.z },
        t0,
        { x: toSample.x, y: toSample.y, z: toSample.z },
        t1,
        28,
        (t, x, z) => {
          const base = fromSample.y + (toSample.y - fromSample.y) * smoothstep(t);
          const gY = terrain.getElevationAt(x, z) + ROAD_SURFACE_LIFT;
          const arch = Math.sin(t * Math.PI) * elevLiftPeak;
          return Math.max(gY, base + arch);
        }
      );
      const poly = finalizePolyline(pts);
      const rampPiers = generateSupportPiers(poly, terrain, 0.72, 0.14);
      rampPiers.forEach((p, idx) => allPiers.push({ ...p, id: `Pier_${id}_${idx}`, ownerId: id }));

      ramps.push({
        id,
        interchangeId: icId,
        roadClass: 'ramp',
        label,
        fromRoadId: fromId,
        toRoadId: toId,
        width: ROAD_CLASSES.ramp.width,
        laneOffset: 0,
        oneWay: true,
        elevated: Math.max(fromSample.y, toSample.y) - ccHub.y > 0.16 || elevLiftPeak > 0.08,
        directBuildingAccess: false,
        parapets: true,
        taperLength: 0.25,
        piers: rampPiers,
        source: 'procedural_ramp',
        ...poly,
      });

      registerConnection({
        id: `Conn_${id}_Diverge`,
        type: CONNECTION_TYPES.DIVERGE,
        fromRoadId: fromId,
        toRoadId: id,
        fromT,
        toT: 0,
        interchangeId: icId,
        x: fromSample.x,
        y: fromSample.y,
        z: fromSample.z,
      });
      registerConnection({
        id: `Conn_${id}_Merge`,
        type: CONNECTION_TYPES.MERGE,
        fromRoadId: id,
        toRoadId: toId,
        fromT: 1,
        toT,
        interchangeId: icId,
        x: toSample.x,
        y: toSample.y,
        z: toSample.z,
      });
    };

    // Diverge/merge onto elevated bypass viaduct & north/south/east/west corridors
    makeCCRamp('Ramp_CC_Bypass_W', 'CC Westbound Highway Ramp', 'R10', 0.84, westEntry, viaductId, 0, samplePolylineAt(viaductPoly, 0.02), 0.0);
    makeCCRamp('Ramp_CC_Bypass_E', 'CC Eastbound Highway Ramp', viaductId, 1, samplePolylineAt(viaductPoly, 0.98), 'R05', 0.16, eastExit, 0.0);

    if (r01) {
      const sR01 = samplePolylineAt(r01, 0.86);
      const sV = samplePolylineAt(viaductPoly, 0.34);
      makeCCRamp('Ramp_CC_NW_Dir', 'CC Directional Ramp (PK → Viaduct E)', 'R01', 0.86, sR01, viaductId, 0.34, sV, 0.14);
      makeCCRamp('Ramp_CC_Collector_W', 'CC Collector Slip (R01 → Loop)', 'R01', 0.90, samplePolylineAt(r01, 0.90), ccLoopId, 0.62, samplePolylineAt(ccLoopPoly, 0.62), 0.0);
    }
    if (r02) {
      const sR02 = samplePolylineAt(r02, 0.86);
      const sV = samplePolylineAt(viaductPoly, 0.56);
      makeCCRamp('Ramp_CC_NE_Dir', 'CC Directional Ramp (BD → Viaduct W)', 'R02', 0.86, sR02, viaductId, 0.56, sV, 0.16, false, true);
    }
    if (r04) {
      const sR04 = samplePolylineAt(r04, 0.86);
      const sL = samplePolylineAt(ccLoopPoly, 0.82);
      makeCCRamp('Ramp_CC_PM_Collector', 'CC Diamond Slip (PM → Loop)', 'R04', 0.86, sR04, ccLoopId, 0.82, sL, 0.0);
    }
    if (r09) {
      const sV = samplePolylineAt(viaductPoly, 0.72);
      const sR09 = samplePolylineAt(r09, 0.16);
      makeCCRamp('Ramp_CC_SE_Dir', 'CC Directional Ramp (Viaduct → RD)', viaductId, 0.72, sV, 'R09', 0.16, sR09, 0.12);
    }
    // Authorized ramp tie from CC Collector back onto western highway R10
    if (r10) {
      makeCCRamp('Ramp_CC_Collector_OutW', 'CC Collector On-Ramp (Loop → R10)', ccLoopId, 0.45, samplePolylineAt(ccLoopPoly, 0.45), 'R10', 0.80, samplePolylineAt(r10, 0.80), 0.0, false, true);
    }

    interchanges.push({
      id: icId,
      city: 'CC',
      type: 'directional_highway',
      label: 'Central Command Elevated Directional Interchange',
      x: ccHub.x,
      y: ccHub.y,
      z: ccHub.z,
      overpassY: deckY,
      clearance: Number((deckY - ccHub.y).toFixed(3)),
      radius: 1.75,
      viaductIds: [viaductId],
      rampIds: ramps.filter((r) => r.interchangeId === icId).map((r) => r.id),
      collectorId: ccLoopId,
    });
  }

  // 4. PM & PP: DIAMOND INTERCHANGES (Overpass + 4 slip ramps + district collector loop)
  for (const city of ['PM', 'PP']) {
    const hub = hubs.get(city);
    if (!hub) continue;
    const icId = `${city}_DiamondInterchange`;
    const loopPts = buildCollectorLoopPoints(hub.x, hub.z, 1.15, 1.05, 32, terrain);
    const loopPoly = finalizePolyline(loopPts);
    const loopId = `Collector_${city}_Loop`;

    collectors.push({
      id: loopId,
      city,
      interchangeId: icId,
      roadClass: 'collector',
      label: `${city} District Collector Loop`,
      width: ROAD_CLASSES.collector.width,
      laneOffset: ROAD_CLASSES.collector.laneOffset,
      closed: true,
      elevated: false,
      directBuildingAccess: true,
      source: 'procedural_collector',
      ...loopPoly,
    });

    // Build an elevated short overpass deck crossing the collector ring cleanly
    const primaryLeg = hub.legs[0];
    const dirX = primaryLeg ? primaryLeg.tx : 1;
    const dirZ = primaryLeg ? primaryLeg.tz : 0;
    const spanHalf = 1.12;
    const overDeckY = hub.y + OVERPASS_MIN_CLEARANCE + 0.06;
    const oPts = sampleHermiteCurve(
      { x: hub.x - dirX * spanHalf, y: terrain.getElevationAt(hub.x - dirX * spanHalf, hub.z - dirZ * spanHalf) + ROAD_SURFACE_LIFT, z: hub.z - dirZ * spanHalf },
      { x: dirX, z: dirZ },
      { x: hub.x + dirX * spanHalf, y: terrain.getElevationAt(hub.x + dirX * spanHalf, hub.z + dirZ * spanHalf) + ROAD_SURFACE_LIFT, z: hub.z + dirZ * spanHalf },
      { x: dirX, z: dirZ },
      28,
      (t, x, z) => {
        const gY = terrain.getElevationAt(x, z) + ROAD_SURFACE_LIFT;
        const bell = Math.pow(Math.sin(t * Math.PI), 0.78);
        return Math.max(gY, gY * (1 - bell) + overDeckY * bell);
      }
    );
    const oPoly = finalizePolyline(oPts);
    const oId = `Viaduct_${city}_Overpass`;
    const oPiers = generateSupportPiers(oPoly, terrain, 0.62, 0.14);
    oPiers.forEach((p, idx) => allPiers.push({ ...p, id: `Pier_${oId}_${idx}`, ownerId: oId }));

    viaducts.push({
      id: oId,
      interchangeId: icId,
      roadClass: 'major_arterial',
      label: `${city} Diamond Overpass Deck`,
      width: ROAD_CLASSES.major_arterial.width,
      laneOffset: ROAD_CLASSES.major_arterial.laneOffset,
      divided: false,
      elevated: true,
      directBuildingAccess: false,
      oneWay: false,
      parapets: true,
      piers: oPiers,
      source: 'procedural_viaduct',
      ...oPoly,
    });

    registerConnection({
      id: `Cross_${city}_Overpass`,
      type: CONNECTION_TYPES.OVERPASS,
      fromRoadId: oId,
      toRoadId: loopId,
      elevationDelta: OVERPASS_MIN_CLEARANCE + 0.06,
      authorized: false,
      interchangeId: icId,
      x: hub.x,
      y: overDeckY,
      z: hub.z,
    });

    // 4 Diamond slip ramps tying legs into the collector loop cleanly
    const rampIds = [];
    for (let k = 0; k < Math.min(4, 4); k++) {
      const fromOver = k < 2;
      const oT = k === 0 ? 0.12 : k === 1 ? 0.88 : k === 2 ? 0.18 : 0.82;
      const lT = (k * 0.25 + 0.12) % 1;
      const sO = samplePolylineAt(oPoly, oT);
      const sL = samplePolylineAt(loopPoly, lT);
      const rId = `Ramp_${city}_Diamond_0${k + 1}`;
      const rPts = sampleHermiteCurve(
        fromOver ? { x: sO.x, y: sO.y, z: sO.z } : { x: sL.x, y: sL.y, z: sL.z },
        fromOver ? { x: sO.tx, z: sO.tz } : { x: sL.tx, z: sL.tz },
        fromOver ? { x: sL.x, y: sL.y, z: sL.z } : { x: sO.x, y: sO.y, z: sO.z },
        fromOver ? { x: sL.tx, z: sL.tz } : { x: sO.tx, z: sO.tz },
        20
      );
      const rPoly = finalizePolyline(rPts);
      ramps.push({
        id: rId,
        interchangeId: icId,
        roadClass: 'ramp',
        label: `${city} Diamond Slip Ramp ${k + 1}`,
        fromRoadId: fromOver ? oId : loopId,
        toRoadId: fromOver ? loopId : oId,
        width: ROAD_CLASSES.ramp.width * 0.9,
        laneOffset: 0,
        oneWay: true,
        elevated: false,
        directBuildingAccess: false,
        parapets: false,
        piers: [],
        source: 'procedural_ramp',
        ...rPoly,
      });
      rampIds.push(rId);
      registerConnection({
        id: `Conn_${rId}`,
        type: CONNECTION_TYPES.RAMP,
        fromRoadId: fromOver ? oId : loopId,
        toRoadId: fromOver ? loopId : oId,
        fromT: fromOver ? oT : lT,
        toT: fromOver ? lT : oT,
        interchangeId: icId,
        x: sO.x,
        y: sO.y,
        z: sO.z,
      });
    }

    interchanges.push({
      id: icId,
      city,
      type: 'diamond',
      label: `${city} Diamond Interchange`,
      x: hub.x,
      y: hub.y,
      z: hub.z,
      overpassY: overDeckY,
      clearance: Number((overDeckY - hub.y).toFixed(3)),
      radius: 1.32,
      viaductIds: [oId],
      rampIds,
      collectorId: loopId,
    });
  }

  // 5. LG: TRUMPET INTERCHANGE (Western Highway Spine <-> R11 Coastal Spur)
  const lgHub = hubs.get('LG');
  if (lgHub) {
    const icId = 'LG_TrumpetInterchange';
    const loopPts = buildCollectorLoopPoints(lgHub.x, lgHub.z, 1.05, 0.95, 30, terrain);
    const loopPoly = finalizePolyline(loopPts);
    const loopId = 'Collector_LG_Loop';

    collectors.push({
      id: loopId,
      city: 'LG',
      interchangeId: icId,
      roadClass: 'collector',
      label: 'LG District Collector Loop',
      width: ROAD_CLASSES.collector.width,
      laneOffset: ROAD_CLASSES.collector.laneOffset,
      closed: true,
      elevated: false,
      directBuildingAccess: true,
      source: 'procedural_collector',
      ...loopPoly,
    });

    const r10 = baseById.get('R10');
    const r11 = baseById.get('R11');
    const r12 = baseById.get('R12');
    const rampIds = [];

    if (r10 && r11) {
      const sA = samplePolylineAt(r10, 0.14);
      const sB = samplePolylineAt(r11, 0.16);
      const peakY = Math.max(sA.y, sB.y) + OVERPASS_MIN_CLEARANCE;
      const tPts = sampleHermiteCurve(
        { x: sA.x, y: sA.y, z: sA.z },
        { x: -sA.tx, z: -sA.tz },
        { x: sB.x, y: sB.y, z: sB.z },
        { x: sB.tx, z: sB.tz },
        28,
        (t, x, z) => {
          const base = terrain.getElevationAt(x, z) + ROAD_SURFACE_LIFT;
          return Math.max(base, sA.y + (sB.y - sA.y) * smoothstep(t) + Math.sin(t * Math.PI) * (peakY - Math.max(sA.y, sB.y)));
        }
      );
      const tPoly = finalizePolyline(tPts);
      const tPiers = generateSupportPiers(tPoly, terrain, 0.65, 0.14);
      tPiers.forEach((p, idx) => allPiers.push({ ...p, id: `Pier_LG_TrumpetLoop_${idx}`, ownerId: 'Ramp_LG_Trumpet_Loop' }));

      ramps.push({
        id: 'Ramp_LG_Trumpet_Loop',
        interchangeId: icId,
        roadClass: 'ramp',
        label: 'LG Trumpet Elevated Loop Ramp (R10 → R11)',
        fromRoadId: 'R10',
        toRoadId: 'R11',
        width: ROAD_CLASSES.ramp.width,
        laneOffset: 0,
        oneWay: true,
        elevated: true,
        directBuildingAccess: false,
        parapets: true,
        piers: tPiers,
        source: 'procedural_ramp',
        ...tPoly,
      });
      rampIds.push('Ramp_LG_Trumpet_Loop');
      registerConnection({
        id: 'Conn_LG_Trumpet_Diverge',
        type: CONNECTION_TYPES.DIVERGE,
        fromRoadId: 'R10',
        toRoadId: 'Ramp_LG_Trumpet_Loop',
        fromT: 0.14,
        toT: 0,
        interchangeId: icId,
        x: sA.x,
        y: sA.y,
        z: sA.z,
      });
      registerConnection({
        id: 'Conn_LG_Trumpet_Merge',
        type: CONNECTION_TYPES.MERGE,
        fromRoadId: 'Ramp_LG_Trumpet_Loop',
        toRoadId: 'R11',
        fromT: 1,
        toT: 0.16,
        interchangeId: icId,
        x: sB.x,
        y: sB.y,
        z: sB.z,
      });
    }

    if (r12 && r11) {
      const sA = samplePolylineAt(r12, 0.86);
      const sB = samplePolylineAt(r11, 0.12);
      const slipPts = sampleHermiteCurve(
        { x: sA.x, y: sA.y, z: sA.z },
        { x: sA.tx, z: sA.tz },
        { x: sB.x, y: sB.y, z: sB.z },
        { x: sB.tx, z: sB.tz },
        20
      );
      const slipPoly = finalizePolyline(slipPts);
      ramps.push({
        id: 'Ramp_LG_Trumpet_Outer',
        interchangeId: icId,
        roadClass: 'ramp',
        label: 'LG Trumpet Outer Slip (R12 → R11)',
        fromRoadId: 'R12',
        toRoadId: 'R11',
        width: ROAD_CLASSES.ramp.width,
        laneOffset: 0,
        oneWay: true,
        elevated: false,
        directBuildingAccess: false,
        parapets: false,
        piers: [],
        source: 'procedural_ramp',
        ...slipPoly,
      });
      rampIds.push('Ramp_LG_Trumpet_Outer');
      registerConnection({
        id: 'Conn_LG_Outer_Ramp',
        type: CONNECTION_TYPES.RAMP,
        fromRoadId: 'R12',
        toRoadId: 'R11',
        fromT: 0.86,
        toT: 0.12,
        interchangeId: icId,
        x: sA.x,
        y: sA.y,
        z: sA.z,
      });
    }

    interchanges.push({
      id: icId,
      city: 'LG',
      type: 'trumpet',
      label: 'LG Trumpet Interchange',
      x: lgHub.x,
      y: lgHub.y,
      z: lgHub.z,
      radius: 1.25,
      viaductIds: [],
      rampIds,
      collectorId: loopId,
    });
  }

  // 6. PK, BD, CM, RD: Controlled Low-Speed Roundabouts + District Collector Loops
  for (const city of ['PK', 'BD', 'CM', 'RD']) {
    const hub = hubs.get(city);
    if (!hub) continue;
    const rbId = `Roundabout_${city}`;
    const innerRadius = 0.22;
    const outerRadius = 0.40;
    roundabouts.push({
      id: rbId,
      city,
      x: hub.x,
      y: hub.y,
      z: hub.z,
      innerRadius,
      outerRadius,
      roadClass: 'secondary_arterial',
      label: `${city} Controlled Roundabout`,
      roadIds: hub.legs.map((l) => l.roadId),
    });

    const loopPts = buildCollectorLoopPoints(hub.x, hub.z, 0.96, 0.88, 28, terrain);
    const loopPoly = finalizePolyline(loopPts);
    const loopId = `Collector_${city}_Loop`;
    collectors.push({
      id: loopId,
      city,
      interchangeId: rbId,
      roadClass: 'collector',
      label: `${city} District Collector Loop`,
      width: ROAD_CLASSES.collector.width,
      laneOffset: ROAD_CLASSES.collector.laneOffset,
      closed: true,
      elevated: false,
      directBuildingAccess: true,
      source: 'procedural_collector',
      ...loopPoly,
    });

    // Authorize at-grade roundabout connections between connected arterial legs
    for (let i = 0; i < hub.legs.length; i++) {
      const a = hub.legs[i];
      registerConnection({
        id: `Conn_${rbId}_${a.roadId}_Loop`,
        type: CONNECTION_TYPES.AT_GRADE,
        fromRoadId: a.roadId,
        toRoadId: loopId,
        fromT: a.dirSign > 0 ? 0.02 : 0.98,
        toT: (i / Math.max(1, hub.legs.length)) % 1,
        interchangeId: rbId,
        x: hub.x,
        y: hub.y,
        z: hub.z,
      });
      for (let j = i + 1; j < hub.legs.length; j++) {
        const b = hub.legs[j];
        registerConnection({
          id: `Conn_${rbId}_${a.roadId}_${b.roadId}`,
          type: CONNECTION_TYPES.AT_GRADE,
          fromRoadId: a.roadId,
          toRoadId: b.roadId,
          fromT: a.dirSign > 0 ? 0.02 : 0.98,
          toT: b.dirSign > 0 ? 0.02 : 0.98,
          interchangeId: rbId,
          x: hub.x,
          y: hub.y,
          z: hub.z,
        });
      }
    }

    interchanges.push({
      id: rbId,
      city,
      type: 'roundabout',
      label: `${city} Controlled Roundabout`,
      x: hub.x,
      y: hub.y,
      z: hub.z,
      radius: outerRadius,
      viaductIds: [],
      rampIds: [],
      collectorId: loopId,
    });
  }

  // 7. SS: Controlled Turnaround & Collector Loop Terminus
  const ssHub = hubs.get('SS');
  if (ssHub) {
    const loopPts = buildCollectorLoopPoints(ssHub.x, ssHub.z, 0.85, 0.78, 26, terrain);
    const loopPoly = finalizePolyline(loopPts);
    const loopId = 'Collector_SS_Loop';
    collectors.push({
      id: loopId,
      city: 'SS',
      interchangeId: 'SS_CollectorLoop',
      roadClass: 'collector',
      label: 'SS Terminus Collector Loop',
      width: ROAD_CLASSES.collector.width,
      laneOffset: ROAD_CLASSES.collector.laneOffset,
      closed: true,
      elevated: false,
      directBuildingAccess: true,
      source: 'procedural_collector',
      ...loopPoly,
    });
    if (baseById.has('R11')) {
      registerConnection({
        id: 'Conn_SS_R11_Loop',
        type: CONNECTION_TYPES.AT_GRADE,
        fromRoadId: 'R11',
        toRoadId: loopId,
        fromT: 0.98,
        toT: 0.0,
        interchangeId: 'SS_CollectorLoop',
        x: ssHub.x,
        y: ssHub.y,
        z: ssHub.z,
      });
    }
    interchanges.push({
      id: 'SS_CollectorLoop',
      city: 'SS',
      type: 'collector_loop',
      label: 'SS Collector Loop Terminus',
      x: ssHub.x,
      y: ssHub.y,
      z: ssHub.z,
      radius: 0.88,
      viaductIds: [],
      rampIds: [],
      collectorId: loopId,
    });
  }

  // 8. Frontage Roads: Controlled-offset parallel service lanes alongside highway corridors
  const frontageSpecs = [
    { roadId: 'R01', startT: 0.68, endT: 0.91, side: 1, offset: 0.285 },
    { roadId: 'R02', startT: 0.70, endT: 0.90, side: -1, offset: 0.285 },
    { roadId: 'R04', startT: 0.68, endT: 0.90, side: 1, offset: 0.285 },
    { roadId: 'R05', startT: 0.14, endT: 0.42, side: 1, offset: 0.285 },
    { roadId: 'R09', startT: 0.14, endT: 0.42, side: -1, offset: 0.285 },
    { roadId: 'R10', startT: 0.64, endT: 0.86, side: 1, offset: 0.285 },
  ];
  for (const fs of frontageSpecs) {
    const base = baseById.get(fs.roadId);
    if (!base) continue;
    const pts = buildOffsetCurve(base, fs.startT, fs.endT, fs.offset * fs.side, 20, terrain);
    if (pts.length < 3) continue;
    const poly = finalizePolyline(pts);
    const id = `Frontage_${fs.roadId}_${fs.side > 0 ? 'R' : 'L'}`;
    frontageRoads.push({
      id,
      parentRoadId: fs.roadId,
      roadClass: 'frontage_road',
      label: `${fs.roadId} Service Frontage Road`,
      offsetDist: fs.offset * fs.side,
      width: ROAD_CLASSES.frontage_road.width,
      laneOffset: ROAD_CLASSES.frontage_road.laneOffset,
      elevated: false,
      directBuildingAccess: true,
      source: 'procedural_frontage',
      ...poly,
    });
    // Local connector link between frontage road and nearest collector loop / arterial end
    registerConnection({
      id: `Conn_${id}_End`,
      type: CONNECTION_TYPES.AT_GRADE,
      fromRoadId: id,
      toRoadId: base.id,
      fromT: 1,
      toT: fs.endT,
      authorized: false, // Highway access goes via collector/ramp, never direct mid-highway tap
      x: poly.pts[poly.pts.length - 1].x,
      y: poly.pts[poly.pts.length - 1].y,
      z: poly.pts[poly.pts.length - 1].z,
    });
  }

  // 9. Explicit Crossing Audit: Tag any unlinked base-road geometric crossings as NO_CONNECTION
  for (let i = 0; i < baseCorridors.length; i++) {
    for (let j = i + 1; j < baseCorridors.length; j++) {
      const A = baseCorridors[i];
      const B = baseCorridors[j];
      const shareHub =
        A.fromDistrict === B.fromDistrict || A.fromDistrict === B.toDistrict ||
        A.toDistrict === B.fromDistrict || A.toDistrict === B.toDistrict;
      if (shareHub) continue;
      // Strided crossing check on interior spans
      let hit = null;
      for (let ai = 2; ai < A.pts.length - 3 && !hit; ai += 4) {
        for (let bi = 2; bi < B.pts.length - 3; bi += 4) {
          hit = segmentIntersectXZ(A.pts[ai], A.pts[ai + 4] || A.pts[A.pts.length - 1], B.pts[bi], B.pts[bi + 4] || B.pts[B.pts.length - 1]);
          if (hit) break;
        }
      }
      if (hit) {
        registerConnection({
          id: `Cross_NoConn_${A.id}_${B.id}`,
          type: CONNECTION_TYPES.NO_CONNECTION,
          fromRoadId: A.id,
          toRoadId: B.id,
          authorized: false,
          x: hit.x,
          y: terrain.getElevationAt(hit.x, hit.z) + ROAD_SURFACE_LIFT,
          z: hit.z,
        });
      }
    }
  }

  // 10. Local Road helper so spatial planner can spawn local spur streets to buildings
  const addLocalRoad = (id, label, sx, sz, ex, ez) => {
    const segs = Math.max(4, Math.ceil(Math.hypot(ex - sx, ez - sz) / 0.35));
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = sx + (ex - sx) * t;
      const z = sz + (ez - sz) * t;
      pts.push({ x, y: terrain.getElevationAt(x, z) + ROAD_SURFACE_LIFT, z });
    }
    const poly = finalizePolyline(pts);
    const local = {
      id,
      roadClass: 'local_road',
      label,
      width: ROAD_CLASSES.local_road.width,
      laneOffset: ROAD_CLASSES.local_road.laneOffset,
      elevated: false,
      directBuildingAccess: true,
      source: 'procedural_local',
      ...poly,
    };
    localRoads.push(local);
    return local;
  };

  // Helper returning all surface/elevated corridors that support local building access
  const getAccessCorridors = () => [...collectors, ...frontageRoads, ...localRoads];

  // Helper returning all corridors in the network for tree exclusion & spatial queries
  const getAllCorridors = () => [
    ...baseCorridors,
    ...viaducts,
    ...ramps,
    ...collectors,
    ...frontageRoads,
    ...localRoads,
  ];

  const getAuthorizedOutgoingEdges = (roadId) =>
    connections.filter((c) => c.authorized && c.fromRoadId === roadId);

  return {
    classes: ROAD_CLASSES,
    connectionTypes: CONNECTION_TYPES,
    baseCorridors,
    viaducts,
    ramps,
    roundabouts,
    collectors,
    frontageRoads,
    localRoads,
    interchanges,
    connections,
    piers: allPiers,
    hubs: Object.fromEntries(hubs.entries()),
    addLocalRoad,
    getAccessCorridors,
    getAllCorridors,
    getAuthorizedOutgoingEdges,
    getStats() {
      return {
        baseRoadCount: baseCorridors.length,
        highwayCount: baseCorridors.filter((c) => c.roadClass === 'highway').length,
        majorArterialCount: baseCorridors.filter((c) => c.roadClass === 'major_arterial').length,
        secondaryArterialCount: baseCorridors.filter((c) => c.roadClass === 'secondary_arterial').length,
        viaductCount: viaducts.length,
        rampCount: ramps.length,
        roundaboutCount: roundabouts.length,
        collectorCount: collectors.length,
        frontageCount: frontageRoads.length,
        localRoadCount: localRoads.length,
        interchangeCount: interchanges.length,
        pierCount: allPiers.length,
        connectionCount: connections.length,
        authorizedConnectionCount: connections.filter((c) => c.authorized).length,
        blockedCrossingCount: connections.filter((c) => !c.authorized).length,
      };
    },
  };
}
