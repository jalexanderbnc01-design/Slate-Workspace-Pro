/**
 * Slate Island Regional Urban Planning & Neighborhood Generator (v2).
 *
 * Replaces uniform rectangular grids with geographically responsive towns featuring:
 *   - 7 district-matched street patterns (radial_grid, traditional_grid, curved_suburban,
 *     hillside_contour, waterfront_crescent, industrial_service, civic_campus, rural_lanes)
 *   - Distance-from-center density decay (downtown -> inner -> suburbs -> rural outskirts)
 *   - 9 distinct building archetypes (detached_house, townhouse_duplex, apartment_complex,
 *     mixed_use, office_building, local_shop, school, warehouse, hospital_clinic)
 *   - Full public spaces (town_square, civic_plaza, neighborhood_park, playground,
 *     pedestrian_path, parking_lot, waterfront_greenway, roadside_landscape)
 *   - Generous coastal greenway shoreline buffers & landscaped highway/bridge corridor buffers
 *   - Derived simulated population-demand ledger (`isSimulation: true`)
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pointInPolygonXZ(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const zi = poly[i].z;
    const xj = poly[j].x;
    const zj = poly[j].z;
    const intersect = zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pixelToWorldXZ(px, py, coordSys, terrain) {
  const wPx = Number(coordSys?.width_px) || 1206;
  const hPx = Number(coordSys?.height_px) || 1305;
  const u = px / Math.max(1, wPx - 1);
  const v = py / Math.max(1, hPx - 1);
  return {
    x: (u - 0.5) * terrain.worldWidth,
    z: (v - 0.5) * terrain.worldDepth,
  };
}

function pointToSegDistSq(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lsq = dx * dx + dz * dz;
  if (lsq < 1e-10) return (px - ax) ** 2 + (pz - az) ** 2;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lsq));
  return (px - (ax + t * dx)) ** 2 + (pz - (az + t * dz)) ** 2;
}

function obbsOverlap(a, b, gap = 0) {
  const ca = Math.cos(a.rotationY || 0);
  const sa = Math.sin(a.rotationY || 0);
  const cb = Math.cos(b.rotationY || 0);
  const sb = Math.sin(b.rotationY || 0);

  const hwA = a.width * 0.5 + gap * 0.5;
  const hdA = a.depth * 0.5 + gap * 0.5;
  const hwB = b.width * 0.5 + gap * 0.5;
  const hdB = b.depth * 0.5 + gap * 0.5;

  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const axes = [[ca, -sa], [sa, ca], [cb, -sb], [sb, cb]];
  for (let i = 0; i < 4; i++) {
    const ax = axes[i][0];
    const az = axes[i][1];
    const dist = Math.abs(dx * ax + dz * az);
    const rA = hwA * Math.abs(ca * ax - sa * az) + hdA * Math.abs(sa * ax + ca * az);
    const rB = hwB * Math.abs(cb * ax - sb * az) + hdB * Math.abs(sb * ax + cb * az);
    if (dist > rA + rB) return false;
  }
  return true;
}

function getFootprintCorners(cx, cz, width, depth, rotY) {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const hw = width * 0.5;
  const hd = depth * 0.5;
  return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([lx, lz]) => ({
    x: cx + lx * cos + lz * sin,
    z: cz - lx * sin + lz * cos,
  }));
}

const BUILDING_ARCHETYPES = {
  detached_house: { label: 'Detached House', category: 'residential', roof: 'pitched_terracotta', resFactor: 4, tripsPerUnit: 6, floorH: 0.088 },
  townhouse_duplex: { label: 'Townhouse / Duplex', category: 'residential', roof: 'hipped_slate', resFactor: 8, tripsPerUnit: 5, floorH: 0.092 },
  apartment_complex: { label: 'Apartment Complex', category: 'residential', roof: 'flat_parapet', resFactor: 18, tripsPerUnit: 4, floorH: 0.098 },
  mixed_use: { label: 'Mixed-Use Building', category: 'mixed', roof: 'flat_parapet', resFactor: 13, tripsPerUnit: 7, floorH: 0.102 },
  office_building: { label: 'Office Building', category: 'commercial', roof: 'flat_parapet', resFactor: 2, tripsPerUnit: 12, floorH: 0.112 },
  local_shop: { label: 'Local Shop', category: 'commercial', roof: 'pitched_terracotta', resFactor: 1, tripsPerUnit: 14, floorH: 0.095 },
  school: { label: 'School Campus', category: 'civic', roof: 'hipped_slate', resFactor: 0, tripsPerUnit: 18, floorH: 0.108 },
  warehouse: { label: 'Warehouse / Logistics', category: 'industrial', roof: 'industrial_shed', resFactor: 0, tripsPerUnit: 9, floorH: 0.135 },
  hospital_clinic: { label: 'Hospital / Clinic', category: 'civic', roof: 'flat_parapet', resFactor: 0, tripsPerUnit: 20, floorH: 0.115 },
};

function selectBuildingType(landUse, dNorm, rng, zoneCivicCounts) {
  const r = rng();
  // Ensure each district receives at least one school/clinic in inner/mid ring where appropriate
  if ((landUse === 'institutional' || landUse === 'suburban' || landUse === 'mixed_use') && dNorm > 0.18 && dNorm < 0.78) {
    if (zoneCivicCounts.school < 1 && r < 0.08) { zoneCivicCounts.school++; return 'school'; }
    if (zoneCivicCounts.hospital_clinic < 1 && r < 0.14 && landUse !== 'suburban') { zoneCivicCounts.hospital_clinic++; return 'hospital_clinic'; }
  }

  if (landUse === 'urban_core') {
    if (dNorm < 0.42) return r < 0.46 ? 'office_building' : r < 0.78 ? 'mixed_use' : 'apartment_complex';
    return r < 0.40 ? 'apartment_complex' : r < 0.72 ? 'mixed_use' : 'local_shop';
  }
  if (landUse === 'mixed_use') {
    if (dNorm < 0.38) return r < 0.38 ? 'mixed_use' : r < 0.65 ? 'local_shop' : 'apartment_complex';
    if (dNorm < 0.72) return r < 0.40 ? 'apartment_complex' : r < 0.74 ? 'townhouse_duplex' : 'local_shop';
    return r < 0.55 ? 'detached_house' : 'townhouse_duplex';
  }
  if (landUse === 'suburban') {
    if (dNorm < 0.34) return r < 0.52 ? 'townhouse_duplex' : 'local_shop';
    return r < 0.78 ? 'detached_house' : 'townhouse_duplex';
  }
  if (landUse === 'waterfront') {
    if (dNorm < 0.45) return r < 0.48 ? 'mixed_use' : r < 0.80 ? 'local_shop' : 'apartment_complex';
    return r < 0.52 ? 'townhouse_duplex' : 'detached_house';
  }
  if (landUse === 'institutional') {
    return r < 0.28 ? 'school' : r < 0.40 ? 'hospital_clinic' : r < 0.80 ? 'office_building' : 'local_shop';
  }
  if (landUse === 'industrial') {
    return r < 0.82 ? 'warehouse' : 'office_building';
  }
  return r < 0.84 ? 'detached_house' : 'warehouse'; // rural outskirts
}

export async function loadPopulationZonesData(assetsBaseUrl) {
  const base = assetsBaseUrl.endsWith('/') ? assetsBaseUrl : `${assetsBaseUrl}/`;
  const res = await fetch(`${base}slate_island_population_zones.json`, { cache: 'default' });
  if (!res.ok) throw new Error(`Failed to load population zones (${res.status}).`);
  return res.json();
}

export function generateUrbanLayout(zonesData, terrain, spatialPlanner, roadNetwork, landmarkRegistry, stageName = null) {
  const coordSys = zonesData?.coordinate_system || { width_px: 1206, height_px: 1305 };
  const stageKey = stageName && zonesData?.growthStages?.[stageName]
    ? stageName
    : (zonesData?.defaultGrowthStage || 'town');
  const stage = zonesData?.growthStages?.[stageKey] || {
    label: 'Town',
    densityMultiplier: 0.74,
    floorCapMultiplier: 0.86,
    lotFillProbability: 0.66,
  };

  // Town center lookup from the 9 existing department center landmarks
  const townCenters = (landmarkRegistry || [])
    .filter((r) => r.type === 'department_center')
    .map((r) => ({
      id: `TownCenter_${r.district || r.id}`,
      district: r.district || r.id,
      name: r.name,
      x: r.worldPosition[0],
      y: r.worldPosition[1],
      z: r.worldPosition[2],
    }));
  const centerByCity = new Map(townCenters.map((tc) => [tc.district, tc]));

  const zones = (zonesData?.zones || []).map((z) => {
    const polygonWorld = (z.polygonPixel || []).map(([px, py]) => pixelToWorldXZ(px, py, coordSys, terrain));
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    let sumX = 0, sumZ = 0;
    for (const p of polygonWorld) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
      sumX += p.x;
      sumZ += p.z;
    }
    const n = Math.max(1, polygonWorld.length);
    const tc = centerByCity.get(z.city);
    return {
      ...z,
      polygonWorld,
      bounds: { minX, maxX, minZ, maxZ },
      centroid: { x: sumX / n, z: sumZ / n },
      anchor: tc ? { x: tc.x, z: tc.z } : { x: sumX / n, z: sumZ / n },
      radius: Math.max(4.0, Math.hypot(maxX - minX, maxZ - minZ) * 0.5),
    };
  });

  const conservationPolys = zones.filter((z) => z.landUse === 'conservation').map((z) => z.polygonWorld);
  const urbanCorePolys = zones.filter((z) => z.landUse === 'urban_core').map((z) => z.polygonWorld);

  const landmarkOBBs = (landmarkRegistry || []).map((rec) => ({
    id: rec.id,
    x: rec.worldPosition[0],
    z: rec.worldPosition[2],
    width: rec.footprint.width + 0.55,
    depth: rec.footprint.depth + 0.55,
    rotationY: rec.rotationY || 0,
  }));

  // Collect highway, viaduct, ramp & collector segments for generous landscaped buffers
  const highwaySegs = [];
  const collectorSegs = [];
  if (roadNetwork) {
    for (const c of [...(roadNetwork.baseCorridors || []), ...(roadNetwork.viaducts || []), ...(roadNetwork.ramps || [])]) {
      const target = (c.roadClass === 'highway' || c.roadClass === 'ramp' || c.elevated) ? highwaySegs : collectorSegs;
      for (let i = 0; i < c.pts.length - 1; i++) {
        target.push({
          ax: c.pts[i].x, az: c.pts[i].z,
          bx: c.pts[i + 1].x, bz: c.pts[i + 1].z,
          half: (c.width || 0.14) * 0.5,
        });
      }
    }
    for (const list of [roadNetwork.collectors, roadNetwork.frontageRoads, roadNetwork.localRoads]) {
      for (const c of list || []) {
        for (let i = 0; i < c.pts.length - 1; i++) {
          collectorSegs.push({
            ax: c.pts[i].x, az: c.pts[i].z,
            bx: c.pts[i + 1].x, bz: c.pts[i + 1].z,
            half: (c.width || 0.10) * 0.5,
          });
        }
      }
    }
  }

  const placedGenerated = [];
  const allBlocks = [];
  const allParcels = [];
  const allLocalStreets = [];
  const allCulDeSacs = [];
  const allPublicSpaces = [];
  const zoneSummaries = [];
  const patternCounts = {};
  const typeCounts = {};
  const populationByType = {};
  const publicSpaceCounts = {};

  const rejectionCounts = {
    water: 0,
    shoreGreenway: 0,
    slope: 0,
    conservation: 0,
    highwayBuffer: 0,
    roadOrInterchange: 0,
    collectorRoad: 0,
    landmarkOverlap: 0,
    neighborOverlap: 0,
    outsidePolygon: 0,
  };

  let totalDerivedPopulation = 0;
  let totalDailyTrips = 0;
  const maxSlopeByUse = {
    urban_core: 0.28,
    mixed_use: 0.30,
    suburban: 0.33,
    rural: 0.35,
    industrial: 0.24,
    institutional: 0.28,
    waterfront: 0.28,
  };

  const orderWeight = { urban_core: 0, institutional: 1, waterfront: 2, mixed_use: 3, industrial: 4, suburban: 5, rural: 6, conservation: 7 };
  const orderedZones = [...zones].sort((a, b) => (orderWeight[a.landUse] ?? 9) - (orderWeight[b.landUse] ?? 9));

  for (const zone of orderedZones) {
    if (zone.landUse === 'conservation') {
      zoneSummaries.push({
        id: zone.id, name: zone.name, city: zone.city, landUse: zone.landUse,
        streetPattern: 'none', status: zone.status,
        streetCount: 0, blockCount: 0, parcelCount: 0, buildingCount: 0, publicSpaceCount: 0, derivedPopulation: 0,
      });
      continue;
    }

    const pattern = zone.streetPattern || 'traditional_grid';
    patternCounts[pattern] = (patternCounts[pattern] || 0) + 1;

    const rng = mulberry32(zone.seed || 4242);
    const angleRad = ((zone.blockOrientationDeg || 0) * Math.PI) / 180;
    const cosA = Math.cos(angleRad);
    const sinA = Math.sin(angleRad);
    const cx = zone.centroid.x;
    const cz = zone.centroid.z;
    const anchorX = zone.anchor.x;
    const anchorZ = zone.anchor.z;
    const maxSlope = maxSlopeByUse[zone.landUse] ?? 0.30;
    const shoreBuf = zone.shoreBufferUnits ?? 2.2;
    const hwyBuf = zone.highwayBufferUnits ?? 0.78;
    const zoneCivicCounts = { school: 0, hospital_clinic: 0 };

    const toWorld = (lx, lz) => ({ x: cx + lx * cosA + lz * sinA, z: cz - lx * sinA + lz * cosA });
    const halfSpanX = Math.max(2.6, (zone.bounds.maxX - zone.bounds.minX) * 0.52);
    const halfSpanZ = Math.max(2.6, (zone.bounds.maxZ - zone.bounds.minZ) * 0.52);

    const isSafeStreetPt = (x, z, extraShore = 0.0) => {
      if (!pointInPolygonXZ(x, z, zone.polygonWorld)) return false;
      if (zone.landUse !== 'urban_core' && urbanCorePolys.some((p) => pointInPolygonXZ(x, z, p))) return false;
      if (conservationPolys.some((p) => pointInPolygonXZ(x, z, p))) return false;
      if (!terrain.isLandAt(x, z)) return false;
      if (terrain.getSignedShoreDistanceAt(x, z) < Math.max(0.95, shoreBuf * 0.55 + extraShore)) return false;
      if (terrain.getSlopeAt(x, z) > maxSlope + 0.04) return false;
      return true;
    };

    const zoneStreets = [];
    const zoneBlocks = [];
    const zoneParcels = [];
    const zoneBuildings = [];
    const zoneSpaces = [];
    const candidateSites = [];
    let zonePop = 0;

    const addStreetPolyline = (pts, width, kind = pattern) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        if (!isSafeStreetPt(a.x, a.z) || !isSafeStreetPt(b.x, b.z)) continue;
        if (Math.hypot(b.x - a.x, b.z - a.z) < 0.28) continue;
        zoneStreets.push({
          id: `${zone.id}_ST_${zoneStreets.length + 1}`,
          zoneId: zone.id,
          pattern: kind,
          sx: a.x, sz: a.z, ex: b.x, ez: b.z,
          width,
        });
      }
    };

    const baseSpacing = {
      urban_core: 1.60, mixed_use: 1.88, waterfront: 1.78, institutional: 2.15,
      suburban: 1.98, industrial: 2.38, rural: 2.95,
    }[zone.landUse] || 2.0;
    const blockSpacing = baseSpacing / Math.sqrt(Math.max(0.55, Math.min(1.22, stage.densityMultiplier)));

    // --- STAGE 1: DISTRICT-MATCHED STREET PATTERNS & PARCEL CANDIDATES ---
    if (pattern === 'radial_grid') {
      // Concentric rings around CC town center + 8 radial avenue spokes + central town square!
      zoneSpaces.push({
        id: `${zone.id}_SP_Square`,
        zoneId: zone.id,
        kind: 'town_square',
        x: anchorX, y: terrain.getElevationAt(anchorX, anchorZ) + 0.018, z: anchorZ,
        width: 1.35, depth: 1.35, rotationY: angleRad,
      });
      const rings = [2.1, 3.55, 5.0];
      const spokeCount = 8;
      for (const r of rings) {
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const ang = (i / 24) * Math.PI * 2;
          pts.push({ x: anchorX + Math.cos(ang) * r, z: anchorZ + Math.sin(ang) * r });
        }
        addStreetPolyline(pts, 0.105, 'radial_ring');
      }
      for (let s = 0; s < spokeCount; s++) {
        const ang = (s / spokeCount) * Math.PI * 2 + angleRad;
        const pts = [];
        for (let k = 0; k <= 8; k++) {
          const rad = 1.65 + (k / 8) * 3.85;
          pts.push({ x: anchorX + Math.cos(ang) * rad, z: anchorZ + Math.sin(ang) * rad });
        }
        addStreetPolyline(pts, 0.105, 'radial_spoke');
      }
      // Radial parcels flanking each ring band
      const ringBands = [2.75, 4.25, 5.75];
      ringBands.forEach((rb, bi) => {
        const cnt = 14 + bi * 8;
        for (let i = 0; i < cnt; i++) {
          const ang = (i / cnt) * Math.PI * 2 + bi * 0.14;
          const wx = anchorX + Math.cos(ang) * rb;
          const wz = anchorZ + Math.sin(ang) * rb;
          candidateSites.push({ x: wx, z: wz, rotY: -ang + Math.PI * 0.5, cellW: 0.92, cellD: 0.85, blockIdx: bi * 10 + (i % 6) });
        }
      });
    } else if (pattern === 'curved_suburban') {
      // Gently curved sinusoidal neighborhood loops + perpendicular cul-de-sac spurs
      const rowCount = Math.max(3, Math.floor((halfSpanZ * 2) / blockSpacing));
      const startLZ = -((rowCount * blockSpacing) * 0.5);
      for (let r = 0; r <= rowCount; r++) {
        const lzBase = startLZ + r * blockSpacing;
        const pts = [];
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const lx = -halfSpanX + t * (halfSpanX * 2);
          const wave = Math.sin(t * Math.PI * 2 + r * 0.8) * 0.55;
          pts.push(toWorld(lx, lzBase + wave));
        }
        addStreetPolyline(pts, 0.088, 'curved_suburban');

        // Cul-de-sac spur off alternating loops
        if (r < rowCount && r % 2 === 0) {
          const lx = (rng() - 0.5) * halfSpanX * 0.9;
          const p0 = toWorld(lx, lzBase + Math.sin(0.5 * Math.PI * 2 + r * 0.8) * 0.55);
          const p1 = toWorld(lx, lzBase + blockSpacing * 0.48);
          addStreetPolyline([p0, p1], 0.076, 'cul_de_sac');
          if (isSafeStreetPt(p1.x, p1.z)) {
            allCulDeSacs.push({ id: `${zone.id}_CDS_${r}`, x: p1.x, z: p1.z, radius: 0.22 });
          }
        }
        // Sample parcels neatly along curved street shoulders
        for (let i = 1; i < steps; i += 2) {
          const p = pts[i];
          const pNext = pts[Math.min(steps, i + 1)];
          const tx = pNext.x - p.x;
          const tz = pNext.z - p.z;
          const tl = Math.hypot(tx, tz) || 1;
          const nx = -tz / tl;
          const nz = tx / tl;
          for (const side of [-1, 1]) {
            candidateSites.push({
              x: p.x + nx * side * 0.62,
              z: p.z + nz * side * 0.62,
              rotY: Math.atan2(tx, tz),
              cellW: 0.96, cellD: 0.84,
              blockIdx: r * 10 + i,
            });
          }
        }
      }
    } else if (pattern === 'hillside_contour') {
      // Contour-following terraced hillside streets curving with local slope orientation
      const rowCount = Math.max(3, Math.floor((halfSpanZ * 2) / blockSpacing));
      const startLZ = -((rowCount * blockSpacing) * 0.5);
      for (let r = 0; r <= rowCount; r++) {
        const lz = startLZ + r * blockSpacing;
        const pts = [];
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const lx = -halfSpanX + t * (halfSpanX * 2);
          const curve = Math.cos(t * Math.PI * 1.6 + r * 0.65) * 0.72;
          pts.push(toWorld(lx, lz + curve));
        }
        addStreetPolyline(pts, 0.084, 'hillside_contour');
        for (let i = 1; i < steps; i += 2) {
          const p = pts[i];
          const pNext = pts[Math.min(steps, i + 1)];
          const tx = pNext.x - p.x, tz = pNext.z - p.z;
          const tl = Math.hypot(tx, tz) || 1;
          const nx = -tz / tl, nz = tx / tl;
          for (const side of [-1, 1]) {
            candidateSites.push({
              x: p.x + nx * side * 0.66,
              z: p.z + nz * side * 0.66,
              rotY: Math.atan2(tx, tz),
              cellW: 0.90, cellD: 0.82,
              blockIdx: r * 8 + i,
            });
          }
        }
      }
    } else if (pattern === 'waterfront_crescent') {
      // Coastal streets hugging shore distance iso-lines behind a WIDE coastal greenway promenade!
      const bandCount = 3;
      const ptsPerBand = 20;
      for (let b = 0; b < bandCount; b++) {
        const targetShore = shoreBuf + b * 1.45;
        const pts = [];
        for (let i = 0; i <= ptsPerBand; i++) {
          const t = i / ptsPerBand;
          const lx = -halfSpanX + t * (halfSpanX * 2);
          const lz = -halfSpanZ * 0.72 + (b * 1.35) + Math.sin(t * Math.PI * 1.8) * 0.55;
          const wp = toWorld(lx, lz);
          if (terrain.getSignedShoreDistanceAt(wp.x, wp.z) >= targetShore * 0.65 && isSafeStreetPt(wp.x, wp.z, 0.25)) {
            pts.push(wp);
          }
        }
        if (pts.length >= 2) {
          addStreetPolyline(pts, b === 0 ? 0.095 : 0.085, 'waterfront_crescent');
          // Coastal greenway promenade pads along seaward side of band 0!
          if (b === 0) {
            for (let i = 0; i < pts.length; i += 2) {
              const p = pts[i];
              zoneSpaces.push({
                id: `${zone.id}_GW_${zoneSpaces.length + 1}`,
                zoneId: zone.id,
                kind: 'waterfront_greenway',
                x: p.x, y: terrain.getElevationAt(p.x, p.z) + 0.016, z: p.z,
                width: 1.05, depth: 0.75, rotationY: angleRad,
              });
            }
          }
          for (let i = 0; i < pts.length - 1; i++) {
            const p = pts[i], pn = pts[i + 1];
            const tx = pn.x - p.x, tz = pn.z - p.z;
            const tl = Math.hypot(tx, tz) || 1;
            const nx = -tz / tl, nz = tx / tl;
            for (const side of [-1, 1]) {
              candidateSites.push({
                x: p.x + nx * side * 0.64,
                z: p.z + nz * side * 0.64,
                rotY: Math.atan2(tx, tz),
                cellW: 0.88, cellD: 0.78,
                blockIdx: b * 10 + i,
              });
            }
          }
        }
      }
    } else {
      // traditional_grid | civic_campus | industrial_service | rural_lanes
      const gridCols = Math.max(2, Math.floor((halfSpanX * 2) / blockSpacing));
      const gridRows = Math.max(2, Math.floor((halfSpanZ * 2) / blockSpacing));
      const startLX = -((gridCols * blockSpacing) * 0.5);
      const startLZ = -((gridRows * blockSpacing) * 0.5);
      const stW = pattern === 'industrial_service' ? 0.118 : pattern === 'civic_campus' ? 0.10 : 0.088;

      for (let r = 0; r <= gridRows; r++) {
        const lz = startLZ + r * blockSpacing;
        const pts = [];
        for (let s = 0; s <= gridCols * 2; s++) {
          const lx = startLX + (s / (gridCols * 2)) * (gridCols * blockSpacing);
          const wobble = pattern === 'rural_lanes' ? Math.sin(s * 0.8 + r) * 0.42 : 0;
          pts.push(toWorld(lx, lz + wobble));
        }
        addStreetPolyline(pts, stW, pattern);
      }
      for (let c = 0; c <= gridCols; c++) {
        const lx = startLX + c * blockSpacing;
        const pts = [];
        for (let s = 0; s <= gridRows * 2; s++) {
          const lz = startLZ + (s / (gridRows * 2)) * (gridRows * blockSpacing);
          const wobble = pattern === 'rural_lanes' ? Math.cos(s * 0.8 + c) * 0.35 : 0;
          pts.push(toWorld(lx + wobble, lz));
        }
        addStreetPolyline(pts, stW, pattern);
      }

      const subX = pattern === 'industrial_service' || pattern === 'rural_lanes' ? 1 : 2;
      const subZ = pattern === 'rural_lanes' ? 1 : 2;
      const margin = 0.17;
      const cW = (blockSpacing - margin * 2) / subX;
      const cD = (blockSpacing - margin * 2) / subZ;
      for (let r = 0; r < gridRows; r++) {
        for (let c = 0; c < gridCols; c++) {
          const bx = startLX + c * blockSpacing;
          const bz = startLZ + r * blockSpacing;
          for (let sx = 0; sx < subX; sx++) {
            for (let sz = 0; sz < subZ; sz++) {
              const wp = toWorld(bx + margin + (sx + 0.5) * cW, bz + margin + (sz + 0.5) * cD);
              candidateSites.push({ x: wp.x, z: wp.z, rotY: angleRad, cellW: cW, cellD: cD, blockIdx: r * gridCols + c });
            }
          }
        }
      }
    }

    // Track distinct urban blocks generated inside this zone
    const blockIdsSeen = new Set();
    for (const s of candidateSites) {
      const bid = `${zone.id}_BLK_${s.blockIdx}`;
      if (!blockIdsSeen.has(bid)) {
        blockIdsSeen.add(bid);
        zoneBlocks.push({ id: bid, zoneId: zone.id, streetPattern: pattern });
      }
    }

    // --- STAGE 2, 3 & 4: PARCELS, BUFFERS, DENSITY DECAY, 9 BUILDING TYPES & PUBLIC SPACES ---
    for (let si = 0; si < candidateSites.length; si++) {
      const site = candidateSites[si];
      if (!pointInPolygonXZ(site.x, site.z, zone.polygonWorld)) { rejectionCounts.outsidePolygon++; continue; }
      if (zone.landUse !== 'urban_core' && urbanCorePolys.some((p) => pointInPolygonXZ(site.x, site.z, p))) continue;
      if (conservationPolys.some((p) => pointInPolygonXZ(site.x, site.z, p))) { rejectionCounts.conservation++; continue; }

      // Radial distance-from-center decay (downtown 0.0 -> outer edge 1.0)
      const dNorm = Math.min(1, Math.hypot(site.x - anchorX, site.z - anchorZ) / zone.radius);
      const decayFactor = Math.max(0.45, 1.05 - dNorm * 0.58);

      // Generous coastal greenway buffer check
      const shoreDist = terrain.getSignedShoreDistanceAt(site.x, site.z);
      if (!terrain.isLandAt(site.x, site.z)) { rejectionCounts.water++; continue; }
      if (shoreDist < shoreBuf) {
        rejectionCounts.shoreGreenway++;
        if (rng() < 0.32 && shoreDist >= 0.9) {
          zoneSpaces.push({
            id: `${zone.id}_GW_${zoneSpaces.length + 1}`,
            zoneId: zone.id,
            kind: 'waterfront_greenway',
            x: site.x, y: terrain.getElevationAt(site.x, site.z) + 0.015, z: site.z,
            width: site.cellW * 0.85, depth: site.cellD * 0.72, rotationY: site.rotY,
          });
        }
        continue;
      }

      // Slope check
      const slope = terrain.getSlopeAt(site.x, site.z);
      if (slope > maxSlope) { rejectionCounts.slope++; continue; }

      // Generous highway/viaduct/ramp landscaped buffer check
      let inHwyBuffer = false;
      for (let i = 0; i < highwaySegs.length; i++) {
        const seg = highwaySegs[i];
        const minSq = (seg.half + hwyBuf) ** 2;
        if (pointToSegDistSq(site.x, site.z, seg.ax, seg.az, seg.bx, seg.bz) < minSq) {
          inHwyBuffer = true;
          break;
        }
      }
      if (inHwyBuffer) {
        rejectionCounts.highwayBuffer++;
        if (rng() < 0.25) {
          zoneSpaces.push({
            id: `${zone.id}_VL_${zoneSpaces.length + 1}`,
            zoneId: zone.id,
            kind: 'roadside_landscape',
            x: site.x, y: terrain.getElevationAt(site.x, site.z) + 0.014, z: site.z,
            width: site.cellW * 0.78, depth: site.cellD * 0.65, rotationY: site.rotY,
          });
        }
        continue;
      }

      // Growth stage + radial decay fill probability (balanced town fabric with purposeful public spaces & natural yards)
      const densityBase = Math.max(0.45, Math.min(1.0, 0.50 + zone.density * 0.55));
      const fillProb = Math.min(0.94, stage.lotFillProbability * densityBase * Math.max(0.62, decayFactor));
      if (rng() > fillProb) {
        // Leave ~45% of open lots as natural unpaved green yard so coastal trees weave through neighborhoods
        if (rng() < 0.45 && zone.landUse !== 'urban_core') continue;
        const pr = rng();
        let pKind = 'neighborhood_park';
        if (zone.landUse === 'industrial') {
          pKind = pr < 0.55 ? 'parking_lot' : 'roadside_landscape';
        } else if (zone.landUse === 'urban_core') {
          pKind = pr < 0.52 ? 'civic_plaza' : pr < 0.78 ? 'parking_lot' : 'neighborhood_park';
        } else if (zone.landUse === 'institutional') {
          pKind = pr < 0.50 ? 'civic_plaza' : pr < 0.72 ? 'neighborhood_park' : 'parking_lot';
        } else if (zone.landUse === 'waterfront') {
          pKind = pr < 0.52 ? 'waterfront_greenway' : pr < 0.80 ? 'civic_plaza' : 'parking_lot';
        } else if (zone.landUse === 'suburban' || zone.landUse === 'mixed_use') {
          pKind = pr < 0.44 ? 'neighborhood_park' : pr < 0.68 ? 'playground' : pr < 0.84 ? 'civic_plaza' : 'parking_lot';
        } else if (zone.landUse === 'rural') {
          pKind = 'neighborhood_park';
        }
        zoneSpaces.push({
          id: `${zone.id}_SP_${zoneSpaces.length + 1}`,
          zoneId: zone.id,
          kind: pKind,
          x: site.x, y: terrain.getElevationAt(site.x, site.z) + 0.015, z: site.z,
          width: site.cellW * 0.84, depth: site.cellD * 0.82, rotationY: site.rotY,
        });
        if ((pKind === 'neighborhood_park' || pKind === 'civic_plaza' || pKind === 'playground') && rng() < 0.42) {
          zoneSpaces.push({
            id: `${zone.id}_FP_${zoneSpaces.length + 1}`,
            zoneId: zone.id,
            kind: 'pedestrian_path',
            x: site.x, y: terrain.getElevationAt(site.x, site.z) + 0.018, z: site.z,
            width: 0.14, depth: site.cellD * 1.15, rotationY: site.rotY + Math.PI * 0.5,
          });
        }
        continue;
      }

      // Select one of 9 building archetypes based on landUse + radial distance
      const bType = selectBuildingType(zone.landUse, dNorm, rng, zoneCivicCounts);
      const arch = BUILDING_ARCHETYPES[bType];

      const sizeMod = bType === 'warehouse' ? 0.90 : bType === 'office_building' ? 0.72 : bType === 'detached_house' ? 0.48 : bType === 'local_shop' ? 0.54 : bType === 'school' || bType === 'hospital_clinic' ? 0.82 : 0.66;
      const bw = Math.max(0.28, Math.min(1.22, site.cellW * sizeMod * (0.86 + rng() * 0.22)));
      const bd = Math.max(0.24, Math.min(0.98, site.cellD * sizeMod * (0.86 + rng() * 0.20)));
      const rotY = site.rotY + (rng() < 0.3 ? Math.PI * 0.5 : 0);

      const corners = getFootprintCorners(site.x, site.z, bw, bd, rotY);
      if (!corners.every((pt) => terrain.isLandAt(pt.x, pt.z))) { rejectionCounts.water++; continue; }
      if (corners.some((pt) => conservationPolys.some((poly) => pointInPolygonXZ(pt.x, pt.z, poly)))) { rejectionCounts.conservation++; continue; }

      if (spatialPlanner) {
        const check = spatialPlanner.validatePlacement(
          { id: 'tmp_u2', x: site.x, z: site.z, width: bw, depth: bd, rotationY: rotY },
          [],
          { allowWaterCorners: false, maxSlope }
        );
        if (!check.checks.roadClear || !check.checks.junctionClear || !check.checks.bridgeClear || !check.checks.hierarchyClear) {
          rejectionCounts.roadOrInterchange++;
          continue;
        }
      }

      let hitsCollector = false;
      for (let i = 0; i < collectorSegs.length; i++) {
        const seg = collectorSegs[i];
        const minSq = (seg.half + Math.max(bw, bd) * 0.50 + 0.08) ** 2;
        if (pointToSegDistSq(site.x, site.z, seg.ax, seg.az, seg.bx, seg.bz) < minSq) {
          hitsCollector = true;
          break;
        }
      }
      if (hitsCollector) { rejectionCounts.collectorRoad++; continue; }

      const cand = { x: site.x, z: site.z, width: bw, depth: bd, rotationY: rotY };
      let hitsLandmark = false;
      for (let i = 0; i < landmarkOBBs.length; i++) {
        if (obbsOverlap(cand, landmarkOBBs[i], 0.20)) { hitsLandmark = true; break; }
      }
      if (hitsLandmark) { rejectionCounts.landmarkOverlap++; continue; }

      let hitsNeighbor = false;
      for (let i = 0; i < placedGenerated.length; i++) {
        if (obbsOverlap(cand, placedGenerated[i], 0.11)) { hitsNeighbor = true; break; }
      }
      if (hitsNeighbor) { rejectionCounts.neighborOverlap++; continue; }

      // Floor count scaled by archetype + radial distance decay + growth stage
      const [minF, maxF] = zone.floorsRange || [1, 3];
      let baseFloors = minF + rng() * (maxF - minF);
      if (bType === 'office_building' || bType === 'apartment_complex') baseFloors *= 1.15;
      if (bType === 'detached_house' || bType === 'local_shop' || bType === 'warehouse') baseFloors = 1 + rng() * 1.4;
      const floors = Math.max(1, Math.round(baseFloors * decayFactor * stage.floorCapMultiplier));
      const height = Number((floors * arch.floorH + 0.04).toFixed(3));

      let minY = terrain.getElevationAt(site.x, site.z);
      let maxY = minY;
      for (const cPt of corners) {
        const cy = terrain.getElevationAt(cPt.x, cPt.z);
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
      }
      const baseY = maxY + 0.01;
      const foundationDepth = Math.max(0.24, baseY - minY + 0.26);
      const estResidents = Math.round(floors * arch.resFactor);
      const dailyTrips = Math.round(floors * arch.tripsPerUnit);
      zonePop += estResidents;
      totalDailyTrips += dailyTrips;

      typeCounts[bType] = (typeCounts[bType] || 0) + 1;
      populationByType[bType] = (populationByType[bType] || 0) + estResidents;

      const id = `${zone.id}_B_${String(zoneBuildings.length + 1).padStart(3, '0')}`;
      const parcelId = `${zone.id}_P_${String(zoneParcels.length + 1).padStart(3, '0')}`;
      const streetRef = zoneStreets[Math.min(zoneStreets.length - 1, si % Math.max(1, zoneStreets.length))]?.id || null;

      zoneParcels.push({
        id: parcelId,
        zoneId: zone.id,
        blockId: `${zone.id}_BLK_${site.blockIdx}`,
        streetId: streetRef,
        landUse: zone.landUse,
        assignment: id,
        x: Number(site.x.toFixed(3)),
        z: Number(site.z.toFixed(3)),
        width: Number(site.cellW.toFixed(3)),
        depth: Number(site.cellD.toFixed(3)),
        rotationY: Number(rotY.toFixed(4)),
        elevationM: Number(terrain.getElevationMetersAt(site.x, site.z).toFixed(1)),
        slope: Number(slope.toFixed(3)),
        setbacksM: zone.setbacksM,
      });

      const bRec = {
        id,
        parcelId,
        zoneId: zone.id,
        city: zone.city,
        landUse: zone.landUse,
        buildingType: bType,
        x: Number(site.x.toFixed(3)),
        y: Number(baseY.toFixed(3)),
        z: Number(site.z.toFixed(3)),
        width: Number(bw.toFixed(3)),
        depth: Number(bd.toFixed(3)),
        height,
        floors,
        foundationDepth: Number(foundationDepth.toFixed(3)),
        rotationY: Number(rotY.toFixed(4)),
        roofType: arch.roof,
        toneIndex: Math.floor(rng() * 5),
        dNorm: Number(dNorm.toFixed(3)),
        estimatedResidents: estResidents,
        dailyTripDemand: dailyTrips,
        isSimulation: true,
        isGenerated: true,
      };
      placedGenerated.push(bRec);
      zoneBuildings.push(bRec);
    }

    for (const sp of zoneSpaces) {
      publicSpaceCounts[sp.kind] = (publicSpaceCounts[sp.kind] || 0) + 1;
    }

    totalDerivedPopulation += zonePop;
    allBlocks.push(...zoneBlocks);
    allParcels.push(...zoneParcels);
    allLocalStreets.push(...zoneStreets);
    allPublicSpaces.push(...zoneSpaces);

    zoneSummaries.push({
      id: zone.id,
      name: zone.name,
      city: zone.city,
      landUse: zone.landUse,
      streetPattern: pattern,
      status: zone.status,
      streetCount: zoneStreets.length,
      blockCount: zoneBlocks.length,
      parcelCount: zoneParcels.length,
      buildingCount: zoneBuildings.length,
      publicSpaceCount: zoneSpaces.length,
      targetPopulation: zone.targetPopulation,
      derivedPopulation: zonePop,
    });
  }

  const isUrbanTreeBlocked = (x, z) => {
    for (let i = 0; i < placedGenerated.length; i++) {
      const b = placedGenerated[i];
      const pad = Math.max(b.width, b.depth) * 0.56 + 0.14;
      if ((x - b.x) ** 2 + (z - b.z) ** 2 < pad * pad) return true;
    }
    for (let i = 0; i < allPublicSpaces.length; i++) {
      const sp = allPublicSpaces[i];
      if (sp.kind === 'town_square' || sp.kind === 'civic_plaza' || sp.kind === 'parking_lot' || sp.kind === 'playground') {
        const pad = Math.max(sp.width, sp.depth) * 0.48;
        if ((x - sp.x) ** 2 + (z - sp.z) ** 2 < pad * pad) return true;
      }
    }
    for (let i = 0; i < allLocalStreets.length; i++) {
      const st = allLocalStreets[i];
      if (pointToSegDistSq(x, z, st.sx, st.sz, st.ex, st.ez) < 0.09) return true;
    }
    return false;
  };

  const populationModel = {
    isSimulation: true,
    note: 'Simulated urban population, facility counts & daily trip demand derived from generated building types (not live Slate data).',
    growthStage: stageKey,
    totalSimulatedPopulation: totalDerivedPopulation,
    estimatedDailyTrips: totalDailyTrips,
    buildingTypeCounts: { ...typeCounts },
    populationByType: { ...populationByType },
    publicSpaceCounts: { ...publicSpaceCounts },
    civicFacilities: {
      schools: typeCounts.school || 0,
      hospitalsAndClinics: typeCounts.hospital_clinic || 0,
    },
    openSpaceRatio: Number(
      (allPublicSpaces.length / Math.max(1, placedGenerated.length + allPublicSpaces.length)).toFixed(3)
    ),
  };

  return {
    growthStage: stageKey,
    growthStageLabel: stage.label,
    zones,
    zoneSummaries,
    townCenters,
    blocks: allBlocks,
    localStreets: allLocalStreets,
    culDeSacs: allCulDeSacs,
    parcels: allParcels,
    buildings: placedGenerated,
    parks: allPublicSpaces,
    publicSpaces: allPublicSpaces,
    conservationPolys,
    rejectionCounts,
    patternCounts,
    populationModel,
    isUrbanTreeBlocked,
    getStats() {
      return {
        isSimulation: true,
        growthStage: stageKey,
        growthStageLabel: stage.label,
        zoneCount: zones.length,
        conservationZoneCount: conservationPolys.length,
        townCenterCount: townCenters.length,
        blockCount: allBlocks.length,
        localStreetCount: allLocalStreets.length,
        culDeSacCount: allCulDeSacs.length,
        parcelCount: allParcels.length,
        buildingCount: placedGenerated.length,
        parkCount: allPublicSpaces.length,
        publicSpaceCount: allPublicSpaces.length,
        derivedPopulation: totalDerivedPopulation,
        estimatedDailyTrips: totalDailyTrips,
        rejectionCounts: { ...rejectionCounts },
      };
    },
  };
}
