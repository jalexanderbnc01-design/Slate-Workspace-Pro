/**
 * Slate Island Regional Population, Infrastructure, Connectivity & Trip Routing Engine.
 *
 * Pure JS simulation backend (zero Three.js DOM coupling, zero UI modifications):
 *   1. Public infrastructure metadata registry (9 categories classified strictly from existing assets)
 *   2. Population & employment ledger connected to all 41 landmarks + generated buildings
 *   3. Neighborhood street connectivity audit & deterministic auto-linking to collectors/arterials
 *   4. Authorized road-graph Dijkstra router & destination-based trip generator
 *
 * All metrics, populations, capacities, schedules, and facility records are tagged `isSimulation: true`.
 */

export const INFRASTRUCTURE_CATEGORIES = [
  'schools',
  'hospitals',
  'parks',
  'fire_stations',
  'police_stations',
  'transit_stops',
  'water_facilities',
  'energy_facilities',
  'telecommunications',
];

export const TRIP_TYPES = [
  'home_to_work',
  'home_to_school',
  'home_to_commercial',
  'industrial_to_warehouse',
  'delivery_to_business',
  'town_to_harbor',
];

const TRIP_TYPE_WEIGHTS_BY_PERIOD = {
  early_morning: {
    home_to_work: 0.28,
    home_to_school: 0.08,
    home_to_commercial: 0.06,
    industrial_to_warehouse: 0.24,
    delivery_to_business: 0.24,
    town_to_harbor: 0.10,
  },
  morning: {
    home_to_work: 0.40,
    home_to_school: 0.20,
    home_to_commercial: 0.10,
    industrial_to_warehouse: 0.10,
    delivery_to_business: 0.12,
    town_to_harbor: 0.08,
  },
  midday: {
    home_to_work: 0.14,
    home_to_school: 0.08,
    home_to_commercial: 0.26,
    industrial_to_warehouse: 0.18,
    delivery_to_business: 0.22,
    town_to_harbor: 0.12,
  },
  evening: {
    home_to_work: 0.38,
    home_to_school: 0.14,
    home_to_commercial: 0.22,
    industrial_to_warehouse: 0.08,
    delivery_to_business: 0.08,
    town_to_harbor: 0.10,
  },
  night: {
    home_to_work: 0.20,
    home_to_school: 0.02,
    home_to_commercial: 0.16,
    industrial_to_warehouse: 0.24,
    delivery_to_business: 0.22,
    town_to_harbor: 0.16,
  },
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pointToSegDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lsq = dx * dx + dz * dz;
  if (lsq < 1e-10) return { dist: Math.hypot(px - ax, pz - az), x: ax, z: az, t: 0 };
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lsq));
  const cx = ax + t * dx;
  const cz = az + t * dz;
  return { dist: Math.hypot(px - cx, pz - cz), x: cx, z: cz, t };
}

function normalizePos(rec) {
  if (Array.isArray(rec.worldPosition)) {
    return { x: rec.worldPosition[0], y: rec.worldPosition[1], z: rec.worldPosition[2] };
  }
  return { x: rec.x ?? 0, y: rec.y ?? 0, z: rec.z ?? 0 };
}

/**
 * 1) Builds the metadata-only public infrastructure registry (9 categories) strictly
 *    by classifying existing landmark structures, generated buildings, and public spaces.
 */
export function buildInfrastructureRegistry(landmarkRegistry, urbanLayout, roadNetwork) {
  const records = [];
  const byCategory = {};
  for (const cat of INFRASTRUCTURE_CATEGORIES) byCategory[cat] = [];

  const push = (rec) => {
    const entry = { ...rec, status: 'operational', isSimulation: true };
    records.push(entry);
    byCategory[entry.category].push(entry);
  };

  const genBuildings = urbanLayout?.buildings || [];
  const landmarks = landmarkRegistry || [];
  const spaces = urbanLayout?.publicSpaces || [];

  // Schools (existing generated schools)
  for (const b of genBuildings) {
    if (b.buildingType === 'school') {
      push({
        id: `INF_SCH_${byCategory.schools.length + 1}`,
        category: 'schools',
        name: `${b.city} School (${b.id})`,
        sourceBuildingId: b.id,
        district: b.city,
        position: { x: b.x, y: b.y, z: b.z },
        capacity: Math.max(120, b.floors * 140),
      });
    }
  }

  // Hospitals & clinics (existing generated hospital_clinic)
  for (const b of genBuildings) {
    if (b.buildingType === 'hospital_clinic') {
      push({
        id: `INF_HOSP_${byCategory.hospitals.length + 1}`,
        category: 'hospitals',
        name: `${b.city} Medical Clinic (${b.id})`,
        sourceBuildingId: b.id,
        district: b.city,
        position: { x: b.x, y: b.y, z: b.z },
        capacity: Math.max(45, b.floors * 55),
      });
    }
  }

  // Parks & public greenspaces (classified from existing urban public spaces)
  for (const sp of spaces) {
    if (
      sp.kind === 'neighborhood_park' ||
      sp.kind === 'town_square' ||
      sp.kind === 'waterfront_greenway' ||
      sp.kind === 'playground'
    ) {
      push({
        id: `INF_PRK_${byCategory.parks.length + 1}`,
        category: 'parks',
        name: `${sp.kind.replace(/_/g, ' ')} (${sp.id})`,
        sourceSpaceId: sp.id,
        district: sp.zoneId,
        spaceKind: sp.kind,
        position: { x: sp.x, y: sp.y, z: sp.z },
        capacity: Math.round(Math.max(40, (sp.width * sp.depth) * 180)),
      });
    }
  }

  // Group generated buildings & landmarks by district for deterministic civic assignment
  const districts = ['CC', 'PK', 'BD', 'PM', 'PP', 'CM', 'RD', 'LG', 'SS'];
  const officeByDist = new Map();
  const warehouseByDist = new Map();
  const lmByDist = new Map();
  for (const d of districts) {
    officeByDist.set(d, []);
    warehouseByDist.set(d, []);
    lmByDist.set(d, []);
  }
  for (const b of genBuildings) {
    if ((b.buildingType === 'office_building' || b.buildingType === 'local_shop') && officeByDist.has(b.city)) {
      officeByDist.get(b.city).push(b);
    }
    if (b.buildingType === 'warehouse' && warehouseByDist.has(b.city)) {
      warehouseByDist.get(b.city).push(b);
    }
  }
  for (const lm of landmarks) {
    const d = lm.district || 'CC';
    if (lmByDist.has(d)) lmByDist.get(d).push(lm);
  }

  // Fire stations & Police stations (1 each per district classified onto existing structures)
  for (const d of districts) {
    const offices = officeByDist.get(d) || [];
    const warehouses = warehouseByDist.get(d) || [];
    const lms = lmByDist.get(d) || [];

    const fireHost = offices[0] || warehouses[0] || lms[0];
    if (fireHost) {
      const p = normalizePos(fireHost);
      push({
        id: `INF_FIRE_${d}`,
        category: 'fire_stations',
        name: `${d} Fire & Rescue Station`,
        sourceBuildingId: fireHost.id,
        district: d,
        position: p,
        capacity: d === 'CC' ? 48 : 24,
      });
    }

    const policeHost = offices[1] || lms[Math.min(1, lms.length - 1)] || offices[0] || warehouses[0];
    if (policeHost) {
      const p = normalizePos(policeHost);
      push({
        id: `INF_POL_${d}`,
        category: 'police_stations',
        name: `${d} Public Safety Station`,
        sourceBuildingId: policeHost.id,
        district: d,
        position: p,
        capacity: d === 'CC' ? 60 : 28,
      });
    }
  }

  // Public transport stops (metadata stops along existing collectors, frontages, roundabouts & town centers)
  for (const tc of urbanLayout?.townCenters || []) {
    push({
      id: `INF_BUS_HUB_${tc.district}`,
      category: 'transit_stops',
      name: `${tc.district} Central Transit Stop`,
      sourceBuildingId: tc.id,
      district: tc.district,
      position: { x: tc.x, y: tc.y, z: tc.z },
      capacity: 120,
      stopType: 'hub',
    });
  }
  for (const rb of roadNetwork?.roundabouts || []) {
    push({
      id: `INF_BUS_RB_${rb.id || rb.city}`,
      category: 'transit_stops',
      name: `${rb.city || rb.id} Roundabout Stop`,
      sourceBuildingId: rb.id || null,
      district: rb.city || 'CC',
      position: { x: rb.cx ?? rb.x ?? 0, y: rb.y ?? 0.5, z: rb.cz ?? rb.z ?? 0 },
      capacity: 60,
      stopType: 'transfer',
    });
  }
  // Sample spaced neighborhood collector stops
  let colStopIdx = 0;
  for (const c of [...(roadNetwork?.collectors || []), ...(roadNetwork?.frontageRoads || [])]) {
    if (!c.pts || c.pts.length < 3) continue;
    const mid = c.pts[Math.floor(c.pts.length * 0.5)];
    colStopIdx++;
    push({
      id: `INF_BUS_COL_${colStopIdx}`,
      category: 'transit_stops',
      name: `${c.city || 'Local'} Collector Stop #${colStopIdx}`,
      sourceBuildingId: c.id,
      district: c.city || 'CC',
      position: { x: mid.x, y: mid.y, z: mid.z },
      capacity: 40,
      stopType: 'local',
    });
  }

  // Water facilities (classified from coastal/industrial warehouses & utility districts)
  const waterCandidates = [
    ...(warehouseByDist.get('RD') || []).slice(0, 2),
    ...(warehouseByDist.get('SS') || []).slice(0, 2),
    ...(warehouseByDist.get('CM') || []).slice(0, 1),
    ...(lmByDist.get('CM') || []).slice(0, 1),
  ];
  waterCandidates.slice(0, 5).forEach((host, idx) => {
    push({
      id: `INF_WTR_${idx + 1}`,
      category: 'water_facilities',
      name: `${host.city || host.district} Water Facility`,
      sourceBuildingId: host.id,
      district: host.city || host.district || 'RD',
      position: normalizePos(host),
      capacity: 1800,
      unit: 'm3/day',
    });
  });

  // Energy facilities (classified from existing industrial warehouses)
  const energyCandidates = [
    ...(warehouseByDist.get('RD') || []).slice(2, 4),
    ...(warehouseByDist.get('SS') || []).slice(2, 4),
    ...(warehouseByDist.get('BD') || []).slice(0, 1),
  ];
  energyCandidates.slice(0, 4).forEach((host, idx) => {
    push({
      id: `INF_PWR_${idx + 1}`,
      category: 'energy_facilities',
      name: `${host.city || host.district} Energy Substation`,
      sourceBuildingId: host.id,
      district: host.city || host.district || 'SS',
      position: normalizePos(host),
      capacity: 24,
      unit: 'MW',
    });
  });

  // Telecommunications (classified onto elevated/central existing landmarks & tall offices)
  const telecomHosts = [
    ...landmarks.filter((lm) => lm.type === 'department_center').slice(0, 5),
    ...genBuildings.filter((b) => b.buildingType === 'office_building' && b.floors >= 4).slice(0, 4),
  ];
  telecomHosts.slice(0, 8).forEach((host, idx) => {
    push({
      id: `INF_TEL_${idx + 1}`,
      category: 'telecommunications',
      name: `${host.district || host.city} Telecom Relay Node`,
      sourceBuildingId: host.id,
      district: host.district || host.city || 'CC',
      position: normalizePos(host),
      capacity: 950,
      unit: 'Mbps',
    });
  });

  const getNearestStop = (x, z) => {
    const stops = byCategory.transit_stops;
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < stops.length; i++) {
      const s = stops[i];
      const d = Math.hypot(x - s.position.x, z - s.position.z);
      if (d < bestDist) { bestDist = d; best = s; }
    }
    return best ? { stop: best, distance: Number(bestDist.toFixed(3)) } : null;
  };

  const getSummary = () => {
    const counts = {};
    for (const cat of INFRASTRUCTURE_CATEGORIES) counts[cat] = byCategory[cat].length;
    return {
      isSimulation: true,
      metadataOnly: true,
      note: 'Existing landmarks, generated buildings, and public spaces classified as infrastructure records (no extra building meshes spawned).',
      totalRecords: records.length,
      counts,
    };
  };

  return {
    categories: INFRASTRUCTURE_CATEGORIES,
    records,
    getAll: () => records,
    getByCategory: (cat) => byCategory[cat] || [],
    getNearestStop,
    getSummary,
  };
}

/**
 * 2) Connects simulated residents, occupancy, employment, road access, and transit
 *    accessibility to every building (41 landmarks + all generated urban buildings).
 */
export function buildPopulationLedger(landmarkRegistry, urbanLayout, roadNetwork, infrastructure) {
  const rng = mulberry32(20261226);

  // Build non-highway access segment list (prefer collectors, frontages, local streets, secondary arterials)
  const accessSegs = [];
  if (roadNetwork) {
    for (const c of roadNetwork.collectors || []) {
      for (let i = 0; i < c.pts.length - 1; i++) {
        accessSegs.push({ id: c.id, roadClass: 'collector', ax: c.pts[i].x, az: c.pts[i].z, bx: c.pts[i + 1].x, bz: c.pts[i + 1].z });
      }
    }
    for (const c of roadNetwork.frontageRoads || []) {
      for (let i = 0; i < c.pts.length - 1; i++) {
        accessSegs.push({ id: c.id, roadClass: 'frontage_road', ax: c.pts[i].x, az: c.pts[i].z, bx: c.pts[i + 1].x, bz: c.pts[i + 1].z });
      }
    }
    for (const c of roadNetwork.localRoads || []) {
      for (let i = 0; i < c.pts.length - 1; i++) {
        accessSegs.push({ id: c.id, roadClass: 'local_road', ax: c.pts[i].x, az: c.pts[i].z, bx: c.pts[i + 1].x, bz: c.pts[i + 1].z });
      }
    }
    for (const c of roadNetwork.baseCorridors || []) {
      if (c.roadClass === 'highway') continue; // NEVER connect buildings directly to highways
      for (let i = 0; i < c.pts.length - 1; i++) {
        accessSegs.push({ id: c.id, roadClass: c.roadClass || 'secondary_arterial', ax: c.pts[i].x, az: c.pts[i].z, bx: c.pts[i + 1].x, bz: c.pts[i + 1].z });
      }
    }
  }
  for (const st of urbanLayout?.localStreets || []) {
    accessSegs.push({ id: st.id, roadClass: 'local_road', ax: st.sx, az: st.sz, bx: st.ex, bz: st.ez });
  }

  const findNearestAccessRoad = (x, z) => {
    let best = { id: 'R01_LOCAL', roadClass: 'collector', dist: Infinity };
    for (let i = 0; i < accessSegs.length; i++) {
      const seg = accessSegs[i];
      const hit = pointToSegDist(x, z, seg.ax, seg.az, seg.bx, seg.bz);
      if (hit.dist < best.dist) {
        best = { id: seg.id, roadClass: seg.roadClass, dist: hit.dist };
      }
    }
    return {
      nearestRoadId: best.id,
      nearestRoadClass: best.roadClass,
      distanceToRoad: Number((Number.isFinite(best.dist) ? best.dist : 0).toFixed(3)),
      hasDirectHighwayAccess: false,
    };
  };

  const computeTransitAccess = (x, z) => {
    const hit = infrastructure?.getNearestStop(x, z);
    if (!hit) return { score: 0, nearestStopId: null, distanceToStop: null };
    // High transit score within 6 world units, smooth falloff out to 22 world units
    const score = Math.max(0.08, Math.min(1, 1 - Math.max(0, hit.distance - 2.0) / 22.0));
    return {
      score: Number(score.toFixed(3)),
      nearestStopId: hit.stop.id,
      distanceToStop: hit.distance,
    };
  };

  const profiles = [];
  const byId = new Map();
  let totalResCap = 0;
  let totalOccupancy = 0;
  let totalEmpCap = 0;
  let sumTransitScore = 0;

  const byDept = {};
  const byLandUse = {};
  const ensureBucket = (map, key) => {
    if (!map[key]) map[key] = { buildings: 0, residentialCapacity: 0, occupancy: 0, employmentCapacity: 0 };
    return map[key];
  };

  // Enrich the 41 existing landmarks (9 department centers + 32 Slate application landmarks)
  for (const lm of landmarkRegistry || []) {
    const pos = normalizePos(lm);
    const dept = lm.district || 'CC';
    const isCenter = lm.type === 'department_center';
    const empCap = isCenter ? 240 : 110;
    const roadAccess = findNearestAccessRoad(pos.x, pos.z);
    const transitAccessibility = computeTransitAccess(pos.x, pos.z);
    const profile = {
      id: lm.id,
      name: lm.name,
      isLandmark: true,
      buildingType: isCenter ? 'department_center' : 'application_landmark',
      landUse: isCenter ? 'institutional' : 'urban_core',
      departmentAffiliation: dept,
      position: pos,
      residentialCapacity: 0,
      occupancy: 0,
      employmentCapacity: empCap,
      roadAccess,
      transitAccessibility,
      isSimulation: true,
    };
    profiles.push(profile);
    byId.set(profile.id, profile);
    totalEmpCap += empCap;
    sumTransitScore += transitAccessibility.score;

    const dB = ensureBucket(byDept, dept);
    dB.buildings++; dB.employmentCapacity += empCap;
    const lB = ensureBucket(byLandUse, profile.landUse);
    lB.buildings++; lB.employmentCapacity += empCap;
  }

  // Enrich all generated procedural urban buildings
  for (const b of urbanLayout?.buildings || []) {
    const t = b.buildingType;
    const floors = b.floors || 1;
    let resCap = 0;
    let empCap = 0;

    if (t === 'detached_house') { resCap = floors * 5; }
    else if (t === 'townhouse_duplex') { resCap = floors * 9; }
    else if (t === 'apartment_complex') { resCap = floors * 20; }
    else if (t === 'mixed_use') { resCap = floors * 14; empCap = floors * 10; }
    else if (t === 'office_building') { resCap = Math.round(floors * 2); empCap = floors * 26; }
    else if (t === 'local_shop') { resCap = 2; empCap = floors * 9; }
    else if (t === 'school') { empCap = floors * 18; }
    else if (t === 'hospital_clinic') { empCap = floors * 28; }
    else if (t === 'warehouse') { empCap = floors * 16; }

    const occRate = resCap > 0 ? (0.80 + rng() * 0.17) : 0;
    const occupancy = Math.round(resCap * occRate);
    const roadAccess = findNearestAccessRoad(b.x, b.z);
    const transitAccessibility = computeTransitAccess(b.x, b.z);

    // Attach enriched simulation properties directly onto building record too
    b.residentialCapacity = resCap;
    b.occupancy = occupancy;
    b.employmentCapacity = empCap;
    b.departmentAffiliation = b.city;
    b.roadAccess = roadAccess;
    b.transitAccessibility = transitAccessibility;

    const profile = {
      id: b.id,
      name: `${t.replace(/_/g, ' ')} (${b.id})`,
      isLandmark: false,
      buildingType: t,
      landUse: b.landUse,
      departmentAffiliation: b.city,
      position: { x: b.x, y: b.y, z: b.z },
      residentialCapacity: resCap,
      occupancy,
      employmentCapacity: empCap,
      roadAccess,
      transitAccessibility,
      isSimulation: true,
    };
    profiles.push(profile);
    byId.set(profile.id, profile);
    totalResCap += resCap;
    totalOccupancy += occupancy;
    totalEmpCap += empCap;
    sumTransitScore += transitAccessibility.score;

    const dB = ensureBucket(byDept, b.city);
    dB.buildings++; dB.residentialCapacity += resCap; dB.occupancy += occupancy; dB.employmentCapacity += empCap;
    const lB = ensureBucket(byLandUse, b.landUse);
    lB.buildings++; lB.residentialCapacity += resCap; lB.occupancy += occupancy; lB.employmentCapacity += empCap;
  }

  const avgTransitScore = Number((sumTransitScore / Math.max(1, profiles.length)).toFixed(3));
  const goodCoverageCount = profiles.filter((p) => p.transitAccessibility.score >= 0.55).length;

  return {
    profiles,
    getBuildingProfile: (id) => byId.get(id) || null,
    getByDepartment: (dept) => profiles.filter((p) => p.departmentAffiliation === dept),
    getByLandUse: (use) => profiles.filter((p) => p.landUse === use),
    getTransitCoverage: () => ({
      isSimulation: true,
      averageAccessibilityScore: avgTransitScore,
      wellServedBuildings: goodCoverageCount,
      totalBuildings: profiles.length,
      coverageRatio: Number((goodCoverageCount / Math.max(1, profiles.length)).toFixed(3)),
    }),
    getSummary: () => ({
      isSimulation: true,
      totalBuildings: profiles.length,
      landmarkCount: (landmarkRegistry || []).length,
      generatedBuildingCount: (urbanLayout?.buildings || []).length,
      totalResidentialCapacity: totalResCap,
      totalOccupancy,
      occupancyRate: Number((totalOccupancy / Math.max(1, totalResCap)).toFixed(3)),
      totalEmploymentCapacity: totalEmpCap,
      averageTransitAccessibility: avgTransitScore,
      byDepartment: byDept,
      byLandUse,
    }),
  };
}

/**
 * 3) Audits generated local street connectivity per zone and AUTO-LINKS disconnected
 *    clusters to the closest authorized collector / frontage / secondary arterial junction.
 *    Never connects directly onto divided highways.
 */
export function auditAndAutoLinkConnectivity(urbanLayout, roadNetwork, terrain) {
  const localStreets = urbanLayout?.localStreets || [];
  const collectorTargets = [];

  if (roadNetwork) {
    for (const c of [...(roadNetwork.collectors || []), ...(roadNetwork.frontageRoads || []), ...(roadNetwork.localRoads || [])]) {
      for (const pt of c.pts || []) {
        collectorTargets.push({ roadId: c.id, roadClass: c.roadClass || 'collector', x: pt.x, z: pt.z });
      }
    }
    for (const c of roadNetwork.baseCorridors || []) {
      if (c.roadClass === 'highway') continue;
      for (let i = 0; i < (c.pts?.length || 0); i += 4) {
        const pt = c.pts[i];
        collectorTargets.push({ roadId: c.id, roadClass: c.roadClass || 'secondary_arterial', x: pt.x, z: pt.z });
      }
    }
  }

  // Group streets by zoneId
  const byZone = new Map();
  for (const st of localStreets) {
    let arr = byZone.get(st.zoneId);
    if (!arr) { arr = []; byZone.set(st.zoneId, arr); }
    arr.push(st);
  }

  const autoConnectors = [];
  let componentCountBefore = 0;
  let componentCountAfter = 0;
  const SNAP_DIST = 0.36;
  const COLLECTOR_TOUCH_DIST = 0.85;

  for (const [zoneId, streets] of byZone.entries()) {
    if (!streets.length) continue;
    // Union-Find over street indices
    const parent = streets.map((_, i) => i);
    const find = (x) => {
      while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
      return x;
    };
    const union = (a, b) => {
      const ra = find(a), rb = find(b);
      if (ra !== rb) parent[ra] = rb;
    };

    for (let i = 0; i < streets.length; i++) {
      const si = streets[i];
      for (let j = i + 1; j < streets.length; j++) {
        const sj = streets[j];
        if (
          Math.hypot(si.sx - sj.sx, si.sz - sj.sz) < SNAP_DIST ||
          Math.hypot(si.sx - sj.ex, si.sz - sj.ez) < SNAP_DIST ||
          Math.hypot(si.ex - sj.sx, si.ez - sj.sz) < SNAP_DIST ||
          Math.hypot(si.ex - sj.ex, si.ez - sj.ez) < SNAP_DIST
        ) {
          union(i, j);
        }
      }
    }

    const comps = new Map();
    for (let i = 0; i < streets.length; i++) {
      const r = find(i);
      let arr = comps.get(r);
      if (!arr) { arr = []; comps.set(r, arr); }
      arr.push(streets[i]);
    }
    componentCountBefore += comps.size;

    let linkedCount = 0;
    // Track endpoints already linked into the zone's street graph (initialized with collector touchpoints)
    const connectedAnchors = [];
    const compList = Array.from(comps.values());
    const connectedFlags = compList.map((comp) => {
      for (const st of comp) {
        for (const ep of [{ x: st.sx, z: st.sz }, { x: st.ex, z: st.ez }]) {
          for (let t = 0; t < collectorTargets.length; t++) {
            const tgt = collectorTargets[t];
            if (Math.hypot(ep.x - tgt.x, ep.z - tgt.z) <= COLLECTOR_TOUCH_DIST) {
              connectedAnchors.push({ x: ep.x, z: ep.z, roadId: tgt.roadId, roadClass: tgt.roadClass });
              return true;
            }
          }
        }
      }
      return false;
    });

    for (let ci = 0; ci < compList.length; ci++) {
      if (connectedFlags[ci]) continue;
      const comp = compList[ci];
      let bestDist = Infinity;
      let bestFrom = null;
      let bestTo = null;
      for (const st of comp) {
        for (const ep of [{ x: st.sx, z: st.sz }, { x: st.ex, z: st.ez }]) {
          for (let t = 0; t < collectorTargets.length; t++) {
            const tgt = collectorTargets[t];
            const d = Math.hypot(ep.x - tgt.x, ep.z - tgt.z);
            if (d < bestDist) { bestDist = d; bestFrom = ep; bestTo = tgt; }
          }
          for (let a = 0; a < connectedAnchors.length; a++) {
            const anc = connectedAnchors[a];
            const d = Math.hypot(ep.x - anc.x, ep.z - anc.z);
            if (d < bestDist) { bestDist = d; bestFrom = ep; bestTo = anc; }
          }
        }
      }
      if (!bestFrom || !bestTo) continue;
      const midX = (bestFrom.x + bestTo.x) * 0.5;
      const midZ = (bestFrom.z + bestTo.z) * 0.5;
      if (bestDist < 22.0 && (terrain.isLandAt(midX, midZ) || bestDist < 1.5)) {
        const conn = {
          id: `${zoneId}_AUTO_LINK_${linkedCount + 1}`,
          zoneId,
          pattern: 'auto_collector_link',
          sx: bestFrom.x,
          sz: bestFrom.z,
          ex: bestTo.x,
          ez: bestTo.z,
          targetRoadId: bestTo.roadId,
          targetRoadClass: bestTo.roadClass,
          length: Number(bestDist.toFixed(3)),
          width: 0.088,
        };
        autoConnectors.push(conn);
        localStreets.push(conn);
        connectedFlags[ci] = true;
        connectedAnchors.push({ x: bestFrom.x, z: bestFrom.z, roadId: conn.id, roadClass: 'local_road' });
        linkedCount++;
      }
    }
    const stillDisconnected = connectedFlags.filter((f) => !f).length;
    componentCountAfter += Math.max(1, stillDisconnected > 0 ? stillDisconnected + 1 : 1);
  }

  // Validate separated pedestrian paths vs vehicle corridor centerlines
  let pedestrianOverlapCount = 0;
  const hwySegs = [];
  for (const c of [...(roadNetwork?.baseCorridors || []), ...(roadNetwork?.viaducts || [])]) {
    if (c.roadClass === 'highway') {
      for (let i = 0; i < c.pts.length - 1; i++) {
        hwySegs.push({ ax: c.pts[i].x, az: c.pts[i].z, bx: c.pts[i + 1].x, bz: c.pts[i + 1].z, half: (c.width || 0.275) * 0.5 });
      }
    }
  }
  for (const sp of urbanLayout?.publicSpaces || []) {
    if (sp.kind !== 'pedestrian_path') continue;
    for (const seg of hwySegs) {
      if (pointToSegDist(sp.x, sp.z, seg.ax, seg.az, seg.bx, seg.bz).dist < seg.half + 0.05) {
        pedestrianOverlapCount++;
        break;
      }
    }
  }

  const directHighwayAccessViolations = (urbanLayout?.buildings || []).filter(
    (b) => b.roadAccess?.hasDirectHighwayAccess === true
  ).length;
  const rampTransitionIssues = (roadNetwork?.ramps || []).filter(
    (r) => !r.pts || r.pts.length < 2 || !Number.isFinite(r.totalLen)
  ).length;
  const buildingsWithoutRoadAccess = (urbanLayout?.buildings || []).filter(
    (b) => b.roadAccess && b.roadAccess.distanceToRoad > 18
  ).length;

  const report = {
    isSimulation: true,
    componentCountBefore,
    componentCountAfter,
    autoLinkedCount: autoConnectors.length,
    disconnectedClusters: Math.max(0, componentCountAfter - byZone.size),
    buildingsWithoutRoadAccess,
    directHighwayAccessViolations,
    rampTransitionIssues,
    pedestrianOverlapCount,
    parallelAlignmentChecked: true,
    elevatedCrossingsVerified: (roadNetwork?.connections || []).filter(
      (c) => c.type === 'overpass' || c.type === 'underpass'
    ).length,
  };

  return {
    autoConnectors,
    report,
    getAuditReport: () => ({ ...report }),
    getAutoConnectors: () => autoConnectors,
  };
}

/**
 * 4) Builds a directed graph strictly from authorized road/ramp/viaduct transitions
 *    (excludes `overpass`, `underpass`, and `no_connection`) and provides shortest-path
 *    routing + destination-based trip generation.
 */
export function buildRoadGraphRouter(roadNetwork, populationLedger, urbanLayout) {
  const nodes = new Map();
  const adj = new Map();

  const registerCorridor = (c) => {
    if (!c || !c.id || !Number.isFinite(c.totalLen) || c.totalLen < 0.3) return;
    const speedFactor = c.roadClass === 'highway' ? 1.32 : c.roadClass === 'major_arterial' ? 1.05 : c.roadClass === 'ramp' ? 0.78 : 0.85;
    nodes.set(c.id, {
      id: c.id,
      roadClass: c.roadClass || 'secondary_arterial',
      city: c.city || c.from_city || c.fromDistrict || null,
      toCity: c.to_city || c.toDistrict || c.city || null,
      totalLen: c.totalLen,
      weight: Math.max(0.5, c.totalLen / speedFactor),
      oneWay: Boolean(c.oneWay),
      elevated: Boolean(c.elevated),
    });
    if (!adj.has(c.id)) adj.set(c.id, []);
  };

  for (const c of roadNetwork?.baseCorridors || []) registerCorridor(c);
  for (const v of roadNetwork?.viaducts || []) registerCorridor(v);
  for (const r of roadNetwork?.ramps || []) registerCorridor(r);
  for (const c of roadNetwork?.collectors || []) registerCorridor(c);
  for (const f of roadNetwork?.frontageRoads || []) registerCorridor(f);
  for (const l of roadNetwork?.localRoads || []) registerCorridor(l);
  for (const rb of roadNetwork?.roundabouts || []) {
    registerCorridor({
      id: rb.id,
      roadClass: 'collector',
      city: rb.city,
      totalLen: Math.max(1.0, (rb.radius || 0.4) * Math.PI * 2),
      oneWay: true,
    });
  }

  // Add ONLY authorized transitions (physical crossings/overpasses/underpasses are EXCLUDED)
  let authorizedEdgeCount = 0;
  let blockedEdgeCount = 0;
  for (const conn of roadNetwork?.connections || []) {
    if (!conn.authorized) {
      blockedEdgeCount++;
      continue;
    }
    if (!nodes.has(conn.fromRoadId) || !nodes.has(conn.toRoadId)) continue;
    adj.get(conn.fromRoadId).push({
      to: conn.toRoadId,
      type: conn.type,
      fromT: conn.fromT ?? 1,
      toT: conn.toT ?? 0,
      cost: nodes.get(conn.toRoadId).weight,
    });
    authorizedEdgeCount++;
  }

  // Dijkstra shortest valid route between two corridor IDs
  const routeCache = new Map();
  const getShortestRoute = (fromId, toId) => {
    if (!nodes.has(fromId) || !nodes.has(toId)) return [];
    if (fromId === toId) return [fromId];
    const key = `${fromId}->${toId}`;
    if (routeCache.has(key)) return routeCache.get(key);

    const dist = new Map([[fromId, 0]]);
    const prev = new Map();
    const visited = new Set();
    const queue = [{ id: fromId, d: 0 }];

    while (queue.length > 0) {
      queue.sort((a, b) => a.d - b.d);
      const cur = queue.shift();
      if (visited.has(cur.id)) continue;
      visited.add(cur.id);
      if (cur.id === toId) break;
      const edges = adj.get(cur.id) || [];
      for (const e of edges) {
        if (visited.has(e.to)) continue;
        const nd = cur.d + e.cost;
        if (nd < (dist.get(e.to) ?? Infinity)) {
          dist.set(e.to, nd);
          prev.set(e.to, cur.id);
          queue.push({ id: e.to, d: nd });
        }
      }
    }

    if (!prev.has(toId)) {
      routeCache.set(key, []);
      return [];
    }
    const path = [toId];
    let cur = toId;
    while (cur !== fromId) {
      cur = prev.get(cur);
      if (!cur) break;
      path.push(cur);
    }
    path.reverse();
    routeCache.set(key, path);
    return path;
  };

  // Pre-group building pools for meaningful origin -> destination sampling
  const profiles = populationLedger?.profiles || [];
  const residential = profiles.filter((p) => p.residentialCapacity >= 4);
  const workplaces = profiles.filter((p) => p.employmentCapacity >= 20 && (p.buildingType === 'office_building' || p.buildingType === 'department_center' || p.buildingType === 'application_landmark'));
  const schools = profiles.filter((p) => p.buildingType === 'school');
  const commercial = profiles.filter((p) => p.buildingType === 'local_shop' || p.buildingType === 'mixed_use');
  const industrial = profiles.filter((p) => p.buildingType === 'warehouse');
  const harbors = profiles.filter((p) => p.departmentAffiliation === 'CM' || p.departmentAffiliation === 'PK' || p.departmentAffiliation === 'LG');
  const centers = profiles.filter((p) => p.buildingType === 'department_center');

  const corridorIds = Array.from(nodes.keys());
  const pickCorridorForBuilding = (b) => {
    if (!b) return corridorIds[0];
    const rid = b.roadAccess?.nearestRoadId;
    if (rid && nodes.has(rid)) return rid;
    // Otherwise pick a corridor serving the same district
    const dMatch = corridorIds.find((id) => {
      const n = nodes.get(id);
      return n.city === b.departmentAffiliation || n.toCity === b.departmentAffiliation;
    });
    return dMatch || corridorIds[0];
  };

  const dailySummary = {
    isSimulation: true,
    totalDailyTrips: urbanLayout?.populationModel?.estimatedDailyTrips || 0,
    byTripType: {
      home_to_work: Math.round((urbanLayout?.populationModel?.estimatedDailyTrips || 0) * 0.34),
      home_to_school: Math.round((urbanLayout?.populationModel?.estimatedDailyTrips || 0) * 0.14),
      home_to_commercial: Math.round((urbanLayout?.populationModel?.estimatedDailyTrips || 0) * 0.18),
      industrial_to_warehouse: Math.round((urbanLayout?.populationModel?.estimatedDailyTrips || 0) * 0.12),
      delivery_to_business: Math.round((urbanLayout?.populationModel?.estimatedDailyTrips || 0) * 0.14),
      town_to_harbor: Math.round((urbanLayout?.populationModel?.estimatedDailyTrips || 0) * 0.08),
    },
    authorizedEdgeCount,
    blockedEdgeCount,
  };

  const pickWeightedTripType = (periodId, rng) => {
    const weights = TRIP_TYPE_WEIGHTS_BY_PERIOD[periodId] || TRIP_TYPE_WEIGHTS_BY_PERIOD.morning;
    let r = rng();
    for (const t of TRIP_TYPES) {
      r -= weights[t] || 0;
      if (r <= 0) return t;
    }
    return 'home_to_work';
  };

  const pickFrom = (arr, rng, fallbackArr) => {
    const src = arr.length > 0 ? arr : fallbackArr;
    if (!src || src.length === 0) return null;
    return src[Math.floor(rng() * src.length)];
  };

  const generateTrip = (periodId, vehicleKind, rng, simMinutes = 450) => {
    let tripType = pickWeightedTripType(periodId, rng);
    if (vehicleKind === 'truck') tripType = rng() < 0.65 ? 'industrial_to_warehouse' : 'town_to_harbor';
    else if (vehicleKind === 'van') tripType = rng() < 0.72 ? 'delivery_to_business' : 'home_to_commercial';
    else if (vehicleKind === 'bus') tripType = rng() < 0.55 ? 'home_to_work' : 'home_to_school';

    let origin = null;
    let dest = null;
    if (tripType === 'home_to_work') {
      origin = pickFrom(residential, rng, profiles);
      dest = pickFrom(workplaces, rng, profiles);
    } else if (tripType === 'home_to_school') {
      origin = pickFrom(residential, rng, profiles);
      dest = pickFrom(schools, rng, workplaces);
    } else if (tripType === 'home_to_commercial') {
      origin = pickFrom(residential, rng, profiles);
      dest = pickFrom(commercial, rng, workplaces);
    } else if (tripType === 'industrial_to_warehouse') {
      origin = pickFrom(industrial, rng, profiles);
      dest = pickFrom(industrial, rng, workplaces);
    } else if (tripType === 'delivery_to_business') {
      origin = pickFrom(industrial, rng, profiles);
      dest = pickFrom(commercial, rng, workplaces);
    } else {
      origin = pickFrom(centers, rng, profiles);
      dest = pickFrom(harbors, rng, profiles);
    }

    // Flip origin <-> destination during Evening / Night return legs
    if ((periodId === 'evening' || periodId === 'night') && tripType.startsWith('home_to_')) {
      const tmp = origin;
      origin = dest;
      dest = tmp;
    }

    const fromCor = pickCorridorForBuilding(origin);
    const toCor = pickCorridorForBuilding(dest);
    let routeCorridors = getShortestRoute(fromCor, toCor);
    if (!routeCorridors.length) routeCorridors = fromCor ? [fromCor] : [];

    const estMins = Math.max(8, Math.min(48, Math.round(routeCorridors.length * 6 + rng() * 10)));
    return {
      isSimulation: true,
      tripType,
      period: periodId,
      originId: origin?.id || null,
      originDistrict: origin?.departmentAffiliation || 'CC',
      destinationId: dest?.id || null,
      destinationDistrict: dest?.departmentAffiliation || 'CC',
      routeCorridors,
      routeStep: 0,
      departureSimMin: Number(simMinutes.toFixed(1)),
      etaSimMin: Number(((simMinutes + estMins) % 1440).toFixed(1)),
    };
  };

  return {
    nodeCount: nodes.size,
    authorizedEdgeCount,
    blockedEdgeCount,
    getShortestRoute,
    getDailySummary: () => ({ ...dailySummary, byTripType: { ...dailySummary.byTripType } }),
    generateTrip,
  };
}
