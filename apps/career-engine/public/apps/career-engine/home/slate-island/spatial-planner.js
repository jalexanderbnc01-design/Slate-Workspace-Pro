/**
 * Slate Island Shared Spatial Validation & Zoning Engine.
 *
 * Reusable urban-planning validator enforcing consistent clearance rules across
 * buildings, access driveways, vegetation, and future Slate Island infrastructure:
 *   Proposed object → Land/water check → Terrain slope check →
 *   Road/junction/bridge clearance check → Footprint overlap check → Approved placement.
 *
 * All setback defaults are configurable simulation planning parameters (1 world unit = 100 m),
 * not real-world zoning requirements.
 */

const DEFAULT_ZONING_RULES = {
  primaryRoadHalfWidth: 0.0675,   // 6.75 m (18 m total road width)
  primaryRoadShoulder: 0.022,     // 2.2 m paved/gravel shoulder per side
  primaryRoadSetback: 0.08,       // 8 m default setback from primary road edge
  secondaryRoadSetback: 0.05,     // 5 m default setback from secondary roads
  localStreetSetback: 0.03,       // 3 m default setback from local streets
  intersectionExtraSetback: 0.08, // 8 m clearance beyond junction apron rim
  bridgeApproachExtra: 0.10,      // 10 m clearance beyond bridge decks
  maxBuildingSlope: 0.44,
  neighborGap: 0.24,
  treeRoadExclusionHalf: 0.56,    // Keeps wide tree crowns completely off road shoulders
  treeJunctionExclusionExtra: 0.72,
  treeBridgeExclusionHalf: 0.65,
  treeDriveExclusionHalf: 0.36,
};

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

function pointToSegmentDistSq(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lsq = dx * dx + dz * dz;
  if (lsq < 1e-10) {
    return { dSq: (px - ax) ** 2 + (pz - az) ** 2, cx: ax, cz: az, tx: 1, tz: 0, t: 0 };
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lsq));
  const cx = ax + t * dx;
  const cz = az + t * dz;
  const len = Math.sqrt(lsq);
  return {
    dSq: (px - cx) ** 2 + (pz - cz) ** 2,
    cx,
    cz,
    tx: dx / len,
    tz: dz / len,
    t,
  };
}

/**
 * Checks whether two oriented 2D rectangles (OBBs) overlap with a given padding gap.
 * Uses the Separating Axis Theorem (SAT) for exact footprint collision auditing.
 */
function obbsOverlap(a, b, gap = 0) {
  const ca = Math.cos(a.rotationY || 0);
  const sa = Math.sin(a.rotationY || 0);
  const cb = Math.cos(b.rotationY || 0);
  const sb = Math.sin(b.rotationY || 0);

  const hwA = (a.width || 1) * 0.5 + gap * 0.5;
  const hdA = (a.depth || 1) * 0.5 + gap * 0.5;
  const hwB = (b.width || 1) * 0.5 + gap * 0.5;
  const hdB = (b.depth || 1) * 0.5 + gap * 0.5;

  const dx = b.x - a.x;
  const dz = b.z - a.z;

  const axes = [
    [ca, -sa],
    [sa, ca],
    [cb, -sb],
    [sb, cb],
  ];

  for (let i = 0; i < 4; i++) {
    const ax = axes[i][0];
    const az = axes[i][1];
    const projDist = Math.abs(dx * ax + dz * az);
    const rA = hwA * Math.abs(ca * ax + -sa * az) + hdA * Math.abs(sa * ax + ca * az);
    const rB = hwB * Math.abs(cb * ax + -sb * az) + hdB * Math.abs(sb * ax + cb * az);
    if (projDist > rA + rB) return false;
  }
  return true;
}

/**
 * Exact distance from a 2D point to an oriented rectangle (OBB). Returns 0 if inside.
 */
function pointToOBBDist(px, pz, cx, cz, width, depth, rotY) {
  const cos = Math.cos(rotY || 0);
  const sin = Math.sin(rotY || 0);
  const dx = px - cx;
  const dz = pz - cz;
  // Inverse of Three.js Y rotation (wx = cx + lx*cos + lz*sin, wz = cz - lx*sin + lz*cos)
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;
  const ex = Math.max(0, Math.abs(lx) - width * 0.5);
  const ez = Math.max(0, Math.abs(lz) - depth * 0.5);
  return Math.hypot(ex, ez);
}

/**
 * Exact minimum Euclidean distance between a 2D line segment (ax,az)-(bx,bz)
 * and an oriented rectangle (OBB). Returns 0 if the segment intersects or lies inside the OBB.
 */
function segmentToOBBDist(ax, az, bx, bz, cx, cz, width, depth, rotY) {
  const cos = Math.cos(rotY || 0);
  const sin = Math.sin(rotY || 0);
  const hw = width * 0.5;
  const hd = depth * 0.5;

  const dax = ax - cx;
  const daz = az - cz;
  const dbx = bx - cx;
  const dbz = bz - cz;

  const x1 = dax * cos - daz * sin;
  const z1 = dax * sin + daz * cos;
  const x2 = dbx * cos - dbz * sin;
  const z2 = dbx * sin + dbz * cos;

  // Quick reject: both endpoints inside AABB
  if (Math.abs(x1) <= hw && Math.abs(z1) <= hd) return 0;
  if (Math.abs(x2) <= hw && Math.abs(z2) <= hd) return 0;

  // Liang-Barsky segment-AABB intersection check
  const dx = x2 - x1;
  const dz = z2 - z1;
  let t0 = 0;
  let t1 = 1;
  const clip = (p, q) => {
    if (Math.abs(p) < 1e-12) return q >= 0;
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };
  if (
    clip(-dx, x1 + hw) &&
    clip(dx, hw - x1) &&
    clip(-dz, z1 + hd) &&
    clip(dz, hd - z1)
  ) {
    return 0;
  }

  // Segment does not intersect AABB: min distance is across 2 endpoints to AABB
  // and 4 AABB corners to segment.
  let bestSq = Math.min(
    Math.max(0, Math.abs(x1) - hw) ** 2 + Math.max(0, Math.abs(z1) - hd) ** 2,
    Math.max(0, Math.abs(x2) - hw) ** 2 + Math.max(0, Math.abs(z2) - hd) ** 2
  );
  const corners = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
  for (let i = 0; i < 4; i++) {
    const res = pointToSegmentDistSq(corners[i][0], corners[i][1], x1, z1, x2, z2);
    if (res.dSq < bestSq) bestSq = res.dSq;
  }
  return Math.sqrt(bestSq);
}

/**
 * Minimum distance from an oriented rectangle's boundary (approximated via perimeter samples + center)
 * to a road/bridge/junction query function.
 */
function getOBBPerimeterPoints(cx, cz, width, depth, rotY) {
  const cos = Math.cos(rotY || 0);
  const sin = Math.sin(rotY || 0);
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const locals = [
    [0, 0],
    [-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd],
    [0, -hd], [0, hd], [-hw, 0], [hw, 0],
    [-hw * 0.5, -hd], [hw * 0.5, -hd],
    [-hw * 0.5, hd], [hw * 0.5, hd],
  ];
  return locals.map(([lx, lz]) => ({
    x: cx + lx * cos + lz * sin,
    z: cz - lx * sin + lz * cos,
  }));
}

/**
 * Builds the shared spatial validation & zoning planner from active terrain + road registry.
 */
export function createSpatialPlanner(terrain, roadRegistry, userRules = {}, roadNetwork = null) {
  const rules = { ...DEFAULT_ZONING_RULES, ...userRules };

  const roadSegments = [];
  const hubAccum = new Map();
  const bridgeSegments = [];

  for (const r of roadRegistry?.roads || []) {
    const raw = r.centerline_pixel || [];
    if (raw.length < 2) continue;

    // Collect hub endpoint degrees for rounded junction aprons
    const sPt = pixelToWorldXZ(raw[0][0], raw[0][1], roadRegistry, terrain);
    const ePt = pixelToWorldXZ(raw[raw.length - 1][0], raw[raw.length - 1][1], roadRegistry, terrain);
    const addHub = (city, pt) => {
      if (!city) return;
      let h = hubAccum.get(city);
      if (!h) {
        h = { city, sumX: 0, sumZ: 0, count: 0, roadIds: [] };
        hubAccum.set(city, h);
      }
      h.sumX += pt.x;
      h.sumZ += pt.z;
      h.count++;
      h.roadIds.push(r.id);
    };
    addHub(r.from_city, sPt);
    addHub(r.to_city, ePt);

    // Subsample centerline densely for exact distance queries
    const step = Math.max(1, Math.floor(raw.length / 95));
    let prev = pixelToWorldXZ(raw[0][0], raw[0][1], roadRegistry, terrain);
    for (let i = step; i < raw.length; i += step) {
      const cur = pixelToWorldXZ(raw[i][0], raw[i][1], roadRegistry, terrain);
      roadSegments.push({ roadId: r.id, ax: prev.x, az: prev.z, bx: cur.x, bz: cur.z });
      prev = cur;
    }
    const last = pixelToWorldXZ(raw[raw.length - 1][0], raw[raw.length - 1][1], roadRegistry, terrain);
    if (Math.hypot(last.x - prev.x, last.z - prev.z) > 0.01) {
      roadSegments.push({ roadId: r.id, ax: prev.x, az: prev.z, bx: last.x, bz: last.z });
    }
  }

  for (const b of roadRegistry?.bridges || []) {
    const s = pixelToWorldXZ(b.start_pixel[0], b.start_pixel[1], roadRegistry, terrain);
    const e = pixelToWorldXZ(b.end_pixel[0], b.end_pixel[1], roadRegistry, terrain);
    bridgeSegments.push({ id: b.id, route: b.route, ax: s.x, az: s.z, bx: e.x, bz: e.z });
  }

  // Create rounded asphalt junction apron descriptors at every district hub
  const junctionAprons = [];
  for (const h of hubAccum.values()) {
    const cx = h.sumX / h.count;
    const cz = h.sumZ / h.count;
    const radius =
      h.count >= 5 ? 0.36 :
      h.count >= 3 ? 0.28 :
      h.count === 2 ? 0.23 : 0.20;
    junctionAprons.push({
      id: `Junction_${h.city}`,
      city: h.city,
      x: cx,
      z: cz,
      y: terrain.getElevationAt(cx, cz) + 0.038,
      radius,
      degree: h.count,
      roadIds: [...h.roadIds],
    });
  }

  // Precompute grid-bucketed bounds for fast segment lookup
  const findNearestRoadInfo = (x, z) => {
    let bestDSq = Infinity;
    let best = null;
    for (let i = 0; i < roadSegments.length; i++) {
      const seg = roadSegments[i];
      const res = pointToSegmentDistSq(x, z, seg.ax, seg.az, seg.bx, seg.bz);
      if (res.dSq < bestDSq) {
        bestDSq = res.dSq;
        best = {
          dist: Math.sqrt(res.dSq),
          roadId: seg.roadId,
          cx: res.cx,
          cz: res.cz,
          tx: res.tx,
          tz: res.tz,
        };
      }
    }
    return best;
  };

  const findNearestJunction = (x, z) => {
    let bestD = Infinity;
    let best = null;
    for (let i = 0; i < junctionAprons.length; i++) {
      const j = junctionAprons[i];
      const d = Math.hypot(x - j.x, z - j.z);
      if (d < bestD) {
        bestD = d;
        best = { ...j, dist: d, edgeDist: d - j.radius };
      }
    }
    return best;
  };

  const findNearestBridge = (x, z) => {
    let bestDSq = Infinity;
    let best = null;
    for (let i = 0; i < bridgeSegments.length; i++) {
      const b = bridgeSegments[i];
      const res = pointToSegmentDistSq(x, z, b.ax, b.az, b.bx, b.bz);
      if (res.dSq < bestDSq) {
        bestDSq = res.dSq;
        best = { id: b.id, dist: Math.sqrt(res.dSq), cx: res.cx, cz: res.cz };
      }
    }
    return best;
  };

  const primaryReservedHalf =
    rules.primaryRoadHalfWidth + rules.primaryRoadShoulder + rules.primaryRoadSetback;
  const bridgeReservedHalf =
    0.079 + rules.primaryRoadShoulder + rules.bridgeApproachExtra;

  /**
   * Validates any proposed object placement through the full 4-stage zoning pipeline.
   */
  const validatePlacement = (candidate, placedList = [], options = {}) => {
    const cx = candidate.x;
    const cz = candidate.z;
    const width = candidate.width || 1.2;
    const depth = candidate.depth || 1.0;
    const rotY = candidate.rotationY || 0;
    const allowWaterCorners = Boolean(options.allowWaterCorners);
    const ignoreId = options.ignoreId || candidate.id || null;

    const pts = getOBBPerimeterPoints(cx, cz, width, depth, rotY);
    const issues = [];

    // 1. Land & water check
    const centerOnLand = terrain.isLandAt(cx, cz);
    const allCornersOnLand = pts.every((p) => terrain.isLandAt(p.x, p.z));
    const onLand = allowWaterCorners ? centerOnLand : centerOnLand && allCornersOnLand;
    if (!onLand) issues.push(centerOnLand ? 'footprint_corner_in_water' : 'center_in_water');

    // 2. Terrain slope check
    const slope = terrain.getSlopeAt(cx, cz);
    const maxSlope = options.maxSlope ?? rules.maxBuildingSlope;
    const slopeOk = slope <= maxSlope;
    if (!slopeOk) issues.push(`slope_exceeds_${maxSlope.toFixed(2)}`);

    // 3. Exact road / junction / bridge / viaduct / ramp / roundabout clearance check against full oriented footprint (OBB)
    let minRoadCenterDist = Infinity;
    const nearestRoad = findNearestRoadInfo(cx, cz);
    for (let i = 0; i < roadSegments.length; i++) {
      const seg = roadSegments[i];
      const dist = segmentToOBBDist(seg.ax, seg.az, seg.bx, seg.bz, cx, cz, width, depth, rotY);
      if (dist < minRoadCenterDist) {
        minRoadCenterDist = dist;
        if (minRoadCenterDist === 0) break;
      }
    }

    let minJunctionEdge = Infinity;
    let nearestJunction = null;
    for (let i = 0; i < junctionAprons.length; i++) {
      const j = junctionAprons[i];
      const edgeDist = pointToOBBDist(j.x, j.z, cx, cz, width, depth, rotY) - j.radius;
      if (edgeDist < minJunctionEdge) {
        minJunctionEdge = edgeDist;
        nearestJunction = { ...j, dist: edgeDist + j.radius, edgeDist };
      }
    }

    let minBridgeDist = Infinity;
    for (let i = 0; i < bridgeSegments.length; i++) {
      const b = bridgeSegments[i];
      const dist = segmentToOBBDist(b.ax, b.az, b.bx, b.bz, cx, cz, width, depth, rotY);
      if (dist < minBridgeDist) {
        minBridgeDist = dist;
        if (minBridgeDist === 0) break;
      }
    }

    // Check hierarchical viaducts, ramps, and roundabouts (never allow buildings beneath overpasses or clipping ramps!)
    let hierarchyClear = true;
    if (roadNetwork) {
      for (let i = 0; i < roadNetwork.roundabouts.length && hierarchyClear; i++) {
        const rb = roadNetwork.roundabouts[i];
        if (pointToOBBDist(rb.x, rb.z, cx, cz, width, depth, rotY) < rb.outerRadius + 0.08) {
          hierarchyClear = false;
          issues.push(`roundabout_obstruction(${rb.id})`);
        }
      }
      const checkCorridorList = (list, halfReserve, label) => {
        for (let i = 0; i < list.length && hierarchyClear; i++) {
          const pts = list[i].pts;
          for (let k = 0; k < pts.length - 1; k++) {
            const dist = segmentToOBBDist(pts[k].x, pts[k].z, pts[k + 1].x, pts[k + 1].z, cx, cz, width, depth, rotY);
            if (dist < halfReserve) {
              hierarchyClear = false;
              issues.push(`${label}_conflict(${list[i].id})`);
              break;
            }
          }
        }
      };
      checkCorridorList(roadNetwork.viaducts, 0.24, 'viaduct');
      checkCorridorList(roadNetwork.ramps, 0.14, 'ramp');
    }

    const effectivePrimaryHalf = roadNetwork ? Math.max(primaryReservedHalf, 0.24) : primaryReservedHalf;
    const roadEdgeSetback = minRoadCenterDist - (rules.primaryRoadHalfWidth + rules.primaryRoadShoulder);
    const roadClear = minRoadCenterDist >= effectivePrimaryHalf;
    const junctionClear = minJunctionEdge >= rules.intersectionExtraSetback;
    const bridgeClear = minBridgeDist >= bridgeReservedHalf;

    if (!roadClear) issues.push(`road_setback_violation(${(roadEdgeSetback * 100).toFixed(1)}m)`);
    if (!junctionClear) issues.push(`intersection_obstruction(${(minJunctionEdge * 100).toFixed(1)}m)`);
    if (!bridgeClear) issues.push(`bridge_approach_violation(${(minBridgeDist * 100).toFixed(1)}m)`);

    // 4. Neighboring oriented building footprint overlap check
    const neighborGap = options.neighborGap ?? rules.neighborGap;
    let neighborsClear = true;
    for (let i = 0; i < placedList.length; i++) {
      const other = placedList[i];
      if (ignoreId && other.id === ignoreId) continue;
      if (obbsOverlap({ x: cx, z: cz, width, depth, rotationY: rotY }, other, neighborGap)) {
        neighborsClear = false;
        issues.push(`overlaps_${other.id}`);
        break;
      }
    }

    return {
      approved: onLand && slopeOk && roadClear && junctionClear && bridgeClear && hierarchyClear && neighborsClear,
      checks: { onLand, slopeOk, roadClear, junctionClear, bridgeClear, hierarchyClear, neighborsClear },
      issues,
      nearestRoad,
      nearestJunction,
      roadEdgeSetbackMeters: Number((roadEdgeSetback * 100).toFixed(2)),
      slope: Number(slope.toFixed(3)),
    };
  };

  /**
   * Deterministic spiral search for the nearest valid dry site within the structure's district.
   */
  const findNearestValidSite = (origX, origZ, baseRec, placedList, options = {}) => {
    const maxRadius = options.maxSearchRadius ?? 6.2;
    const radialStep = 0.22;
    const angleSteps = 16;

    for (let r = radialStep; r <= maxRadius; r += radialStep) {
      for (let a = 0; a < angleSteps; a++) {
        const ang = (a / angleSteps) * Math.PI * 2;
        const cx = origX + Math.cos(ang) * r;
        const cz = origZ + Math.sin(ang) * r;

        // Orient building cleanly to face the nearest road or hub junction
        const ri = findNearestRoadInfo(cx, cz);
        const ji = findNearestJunction(cx, cz);
        const target =
          ji && ri && ji.dist < ri.dist + 0.6
            ? { x: ji.x, z: ji.z }
            : ri
            ? { x: ri.cx, z: ri.cz }
            : null;
        const rotY = target ? Math.atan2(target.x - cx, target.z - cz) : baseRec.rotationY;

        const res = validatePlacement(
          {
            id: baseRec.id,
            x: cx,
            z: cz,
            width: baseRec.width,
            depth: baseRec.depth,
            rotationY: rotY,
          },
          placedList,
          { allowWaterCorners: false, ignoreId: baseRec.id }
        );
        if (res.approved) {
          return { x: cx, z: cz, rotationY: rotY, validation: res, shift: r };
        }
      }
    }

    // Fallback: relax allCornersOnLand only for tight waterfront districts, still enforcing strict road/junction/bridge clearance
    for (let r = radialStep; r <= maxRadius + 1.5; r += radialStep) {
      for (let a = 0; a < angleSteps; a++) {
        const ang = (a / angleSteps) * Math.PI * 2;
        const cx = origX + Math.cos(ang) * r;
        const cz = origZ + Math.sin(ang) * r;
        const ri = findNearestRoadInfo(cx, cz);
        const rotY = ri ? Math.atan2(ri.cx - cx, ri.cz - cz) : baseRec.rotationY;
        const res = validatePlacement(
          { id: baseRec.id, x: cx, z: cz, width: baseRec.width, depth: baseRec.depth, rotationY: rotY },
          placedList,
          { allowWaterCorners: true, ignoreId: baseRec.id, maxSlope: 0.55 }
        );
        if (res.approved) {
          return { x: cx, z: cz, rotationY: rotY, validation: res, shift: r };
        }
      }
    }

    return null;
  };

  /**
   * Resolves all building & department-center spatial conflicts against roads, junctions,
   * bridges, and neighbors—generating paved local access driveways connecting entrances to roads.
   */
  const resolveBuildingsAndAccess = (records) => {
    const placed = [];
    const accessDrives = [];
    const correctedConflicts = [];
    const unresolvedConflicts = [];

    // Process department centers first so districts anchor gracefully around junctions
    const ordered = [
      ...records.filter((r) => r.type === 'department_center'),
      ...records.filter((r) => r.type !== 'department_center'),
    ];

    for (const rec of ordered) {
      const w = rec.baseWidth * rec.scaleFactor;
      const d = rec.baseDepth * rec.scaleFactor;
      const initialCheck = validatePlacement(
        { id: rec.id, x: rec.x, z: rec.z, width: w, depth: d, rotationY: rec.rotationY },
        placed,
        { allowWaterCorners: false, ignoreId: rec.id }
      );

      let chosen = {
        x: rec.x,
        z: rec.z,
        rotationY: rec.rotationY,
        validation: initialCheck,
        shift: 0,
      };

      if (!initialCheck.approved) {
        const relocated = findNearestValidSite(
          rec.origX,
          rec.origZ,
          { id: rec.id, width: w, depth: d, rotationY: rec.rotationY },
          placed
        );
        if (relocated) {
          chosen = relocated;
          rec.x = relocated.x;
          rec.z = relocated.z;
          rec.rotationY = relocated.rotationY;
          rec.adjusted = true;
          rec.adjustmentReasons.push(
            `Relocated ${relocated.shift.toFixed(2)} units off ${initialCheck.issues.join(', ')} to clear road/junction setback`
          );
          correctedConflicts.push({
            id: rec.id,
            type: rec.type,
            issuesBefore: initialCheck.issues,
            shiftWorld: Number(relocated.shift.toFixed(3)),
            newRoadSetbackMeters: relocated.validation.roadEdgeSetbackMeters,
            rotatedToRoad: true,
          });
        } else {
          unresolvedConflicts.push({
            id: rec.id,
            type: rec.type,
            issues: initialCheck.issues,
          });
        }
      } else if (initialCheck.nearestRoad && initialCheck.nearestRoad.dist < 2.2) {
        // Rotate close buildings cleanly to face the nearest road
        rec.rotationY = Math.atan2(
          initialCheck.nearestRoad.cx - rec.x,
          initialCheck.nearestRoad.cz - rec.z
        );
      }

      placed.push({ id: rec.id, x: rec.x, z: rec.z, width: w, depth: d, rotationY: rec.rotationY });

      // Build paved local access driveway connecting building entrance side ONLY to
      // local_road / frontage_road / collector (never directly to a divided highway!).
      let connectTarget = null;
      let accessKind = 'road';
      if (roadNetwork) {
        const accessList = roadNetwork.getAccessCorridors();
        let bestDSq = Infinity;
        let bestAccess = null;
        for (const ac of accessList) {
          for (let i = 0; i < ac.pts.length - 1; i++) {
            const a = ac.pts[i];
            const b = ac.pts[i + 1];
            const res = pointToSegmentDistSq(rec.x, rec.z, a.x, a.z, b.x, b.z);
            if (res.dSq < bestDSq) {
              bestDSq = res.dSq;
              bestAccess = { x: res.cx, z: res.cz, kind: ac.roadClass, refId: ac.id, dist: Math.sqrt(res.dSq) };
            }
          }
        }
        if (bestAccess && bestAccess.dist <= 8.5) {
          if (bestAccess.dist > 1.25 && typeof roadNetwork.addLocalRoad === 'function') {
            // Spawn a short neighborhood local street spur from the collector/frontage road toward the building
            const dirX = (rec.x - bestAccess.x) / bestAccess.dist;
            const dirZ = (rec.z - bestAccess.z) / bestAccess.dist;
            const spurEndX = rec.x - dirX * Math.max(0.55, Math.min(d, w) * 0.55);
            const spurEndZ = rec.z - dirZ * Math.max(0.55, Math.min(d, w) * 0.55);
            const localSpur = roadNetwork.addLocalRoad(
              `Local_${rec.id}`,
              `Local Access Street (${rec.id})`,
              bestAccess.x,
              bestAccess.z,
              spurEndX,
              spurEndZ
            );
            connectTarget = { x: spurEndX, z: spurEndZ, kind: 'local_road', refId: localSpur.id };
            accessKind = 'local_road';
          } else {
            connectTarget = { x: bestAccess.x, z: bestAccess.z, kind: bestAccess.kind, refId: bestAccess.refId };
            accessKind = bestAccess.kind;
          }
        }
      } else {
        const ri = findNearestRoadInfo(rec.x, rec.z);
        const ji = findNearestJunction(rec.x, rec.z);
        connectTarget =
          ji && ri && ji.dist < ri.dist + 0.55
            ? { x: ji.x, z: ji.z, kind: 'junction', refId: ji.id }
            : ri
            ? { x: ri.cx, z: ri.cz, kind: 'road', refId: ri.roadId }
            : null;
        if (connectTarget) accessKind = connectTarget.kind;
      }

      if (connectTarget) {
        const dist = Math.hypot(connectTarget.x - rec.x, connectTarget.z - rec.z);
        if (dist > 0.16 && dist <= 8.5) {
          const dirX = (connectTarget.x - rec.x) / dist;
          const dirZ = (connectTarget.z - rec.z) / dist;
          const startOffset = Math.min(d, w) * 0.45;
          const sx = rec.x + dirX * startOffset;
          const sz = rec.z + dirZ * startOffset;
          accessDrives.push({
            id: `Access_${rec.id}`,
            buildingId: rec.id,
            targetKind: accessKind,
            targetId: connectTarget.refId,
            sx,
            sz,
            ex: connectTarget.x,
            ez: connectTarget.z,
            width: rec.type === 'department_center' ? 0.115 : 0.082,
          });
        }
      }
    }

    return {
      accessDrives,
      junctionAprons,
      auditReport: {
        totalChecked: ordered.length,
        correctedCount: correctedConflicts.length,
        unresolvedCount: unresolvedConflicts.length,
        correctedConflicts,
        unresolvedConflicts,
      },
    };
  };

  /**
   * Checks whether a proposed tree position encroaches on any road corridor, shoulder,
   * junction apron, bridge approach, access driveway, or building exclusion pad.
   */
  const isTreeBlocked = (x, z, buildingPads = [], accessDrives = []) => {
    // 1. Building & plaza pads
    for (let i = 0; i < buildingPads.length; i++) {
      const p = buildingPads[i];
      if ((x - p.x) ** 2 + (z - p.z) ** 2 < p.radius * p.radius) return true;
    }

    // 2. Junction aprons
    for (let i = 0; i < junctionAprons.length; i++) {
      const j = junctionAprons[i];
      const r = j.radius + rules.treeJunctionExclusionExtra;
      if ((x - j.x) ** 2 + (z - j.z) ** 2 < r * r) return true;
    }

    // 3. Road corridors (shoulders + crown clearance buffer)
    const roadRSq = rules.treeRoadExclusionHalf ** 2;
    for (let i = 0; i < roadSegments.length; i++) {
      const s = roadSegments[i];
      if (pointToSegmentDistSq(x, z, s.ax, s.az, s.bx, s.bz).dSq < roadRSq) return true;
    }

    // 4. Bridge decks & approaches
    const bridgeRSq = rules.treeBridgeExclusionHalf ** 2;
    for (let i = 0; i < bridgeSegments.length; i++) {
      const b = bridgeSegments[i];
      if (pointToSegmentDistSq(x, z, b.ax, b.az, b.bx, b.bz).dSq < bridgeRSq) return true;
    }

    // 5. Local access driveways
    const driveRSq = rules.treeDriveExclusionHalf ** 2;
    for (let i = 0; i < accessDrives.length; i++) {
      const d = accessDrives[i];
      if (pointToSegmentDistSq(x, z, d.sx, d.sz, d.ex, d.ez).dSq < driveRSq) return true;
    }

    // 6. Hierarchical corridors: viaducts, ramps, collectors, frontage roads, local streets, roundabouts & piers
    if (roadNetwork) {
      for (let i = 0; i < roadNetwork.roundabouts.length; i++) {
        const rb = roadNetwork.roundabouts[i];
        const r = rb.outerRadius + 0.45;
        if ((x - rb.x) ** 2 + (z - rb.z) ** 2 < r * r) return true;
      }
      for (let i = 0; i < roadNetwork.piers.length; i++) {
        const p = roadNetwork.piers[i];
        if ((x - p.x) ** 2 + (z - p.z) ** 2 < 0.2025) return true;
      }
      const extraGroups = [
        [roadNetwork.viaducts, 0.62],
        [roadNetwork.ramps, 0.48],
        [roadNetwork.collectors, 0.42],
        [roadNetwork.frontageRoads, 0.38],
        [roadNetwork.localRoads, 0.36],
      ];
      for (let g = 0; g < extraGroups.length; g++) {
        const [list, buf] = extraGroups[g];
        const bSq = buf * buf;
        for (let i = 0; i < list.length; i++) {
          const pts = list[i].pts;
          for (let j = 0; j < pts.length - 1; j++) {
            if (pointToSegmentDistSq(x, z, pts[j].x, pts[j].z, pts[j + 1].x, pts[j + 1].z).dSq < bSq) return true;
          }
        }
      }
    }

    return false;
  };

  return {
    rules,
    junctionAprons,
    roadSegments,
    bridgeSegments,
    findNearestRoadInfo,
    findNearestJunction,
    findNearestBridge,
    validatePlacement,
    findNearestValidSite,
    resolveBuildingsAndAccess,
    isTreeBlocked,
  };
}
