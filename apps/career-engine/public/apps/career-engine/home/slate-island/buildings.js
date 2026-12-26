/**
 * Slate Island Building Placement, Clearance Guard, Registry & LOD Engine.
 *
 * Uses `slate_island_placement_map.json` as the sole placement authority for the
 * 9 department center plaza compounds and 32 designated buildings. Intentionally
 * ignores `primary_roads` and `local_access` entries (out of scope for this layer).
 */

import * as THREE from './vendor/three.module.js';
import { createBuildingMaterialLibrary } from './building-materials.js';
import { createBuildingFactory } from './building-factories.js';

const PLACEMENT_FILE = 'slate_island_placement_map.json';
const LOD_SWITCH_DISTANCE = 235;
const MIN_CLEARANCE_WORLD = 0.24;

// Architectural-model-scale base footprints (world units; 1 unit = 100 m)
const CENTER_FOOTPRINTS = {
  CC: { width: 2.30, depth: 1.80 },
  PK: { width: 2.40, depth: 1.85 },
  BD: { width: 2.35, depth: 1.85 },
  PM: { width: 2.45, depth: 1.88 },
  PP: { width: 2.40, depth: 1.85 },
  CM: { width: 2.42, depth: 1.85 },
  RD: { width: 2.45, depth: 1.88 },
  LG: { width: 2.40, depth: 1.85 },
  SS: { width: 2.38, depth: 1.85 },
};

// Specialized subtype labels & base proportions for all 32 designated buildings
const BUILDING_SPECS = {
  'CC-01': { subtype: 'civic_pavilion', width: 1.18, depth: 1.00, height: 0.72 },
  'CC-02': { subtype: 'command_hall', width: 1.38, depth: 1.12, height: 0.96 },
  'CC-03': { subtype: 'data_vault', width: 1.28, depth: 1.08, height: 0.88 },
  'CC-04': { subtype: 'research_tower', width: 1.34, depth: 1.20, height: 1.18 },

  'PK-01': { subtype: 'library_hall', width: 1.42, depth: 1.08, height: 0.78 },
  'PK-02': { subtype: 'innovation_loft', width: 1.48, depth: 1.14, height: 0.82 },
  'PK-03': { subtype: 'observatory_hall', width: 1.28, depth: 1.28, height: 0.86 },
  'PK-04': { subtype: 'reference_library', width: 1.34, depth: 1.08, height: 0.78 },

  'BD-01': { subtype: 'commercial_office', width: 1.34, depth: 1.14, height: 1.42 },
  'BD-02': { subtype: 'executive_block', width: 1.32, depth: 1.06, height: 1.12 },
  'BD-03': { subtype: 'commercial_tower', width: 1.44, depth: 1.22, height: 1.38 },
  'BD-04': { subtype: 'atrium_office', width: 1.46, depth: 1.10, height: 1.14 },

  'PM-01': { subtype: 'engineering_office', width: 1.56, depth: 1.02, height: 0.88 },
  'PM-02': { subtype: 'fabrication_yard', width: 1.68, depth: 1.22, height: 0.82 },
  'PM-03': { subtype: 'dispatch_depot', width: 1.48, depth: 1.10, height: 0.76 },
  'PM-04': { subtype: 'control_block', width: 1.36, depth: 1.08, height: 0.92 },

  'PP-01': { subtype: 'people_center', width: 1.42, depth: 1.16, height: 0.88 },
  'PP-02': { subtype: 'corporate_midrise', width: 1.38, depth: 1.16, height: 1.26 },
  'PP-03': { subtype: 'financial_hall', width: 1.48, depth: 1.12, height: 0.94 },
  'PP-04': { subtype: 'training_pavilion', width: 1.52, depth: 1.18, height: 0.84 },

  'CM-01': { subtype: 'retail_fulfillment', width: 1.58, depth: 1.24, height: 0.86 },
  'CM-02': { subtype: 'communications_block', width: 1.42, depth: 1.08, height: 0.94 },
  'CM-03': { subtype: 'showroom_studio', width: 1.44, depth: 1.14, height: 0.88 },

  'RD-01': { subtype: 'vaulted_archive', width: 1.54, depth: 1.18, height: 0.84 },
  'RD-02': { subtype: 'storage_warehouse', width: 1.72, depth: 1.16, height: 0.76 },
  'RD-03': { subtype: 'preview_pavilion', width: 1.46, depth: 1.12, height: 0.82 },

  'LG-01': { subtype: 'civic_hall', width: 1.44, depth: 1.16, height: 0.92 },
  'LG-02': { subtype: 'regulatory_office', width: 1.38, depth: 1.12, height: 0.88 },
  'LG-03': { subtype: 'policy_archive', width: 1.34, depth: 1.08, height: 0.82 },

  'SS-01': { subtype: 'security_bunker', width: 1.42, depth: 1.16, height: 0.86 },
  'SS-02': { subtype: 'tech_data_node', width: 1.44, depth: 1.14, height: 0.88 },
  'SS-03': { subtype: 'ops_control_center', width: 1.48, depth: 1.18, height: 0.90 },
};

export async function loadBuildingPlacementData(assetsBaseUrl) {
  const base = assetsBaseUrl.endsWith('/') ? assetsBaseUrl : `${assetsBaseUrl}/`;
  const url = `${base}${PLACEMENT_FILE}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch placement map (${res.status}): ${url}`);
  }
  return res.json();
}

function pixelToWorld(px, py, coordSys, terrain) {
  const srcW = coordSys?.width || 1206;
  const srcH = coordSys?.height || 1305;
  const x = (px / (srcW - 1) - 0.5) * terrain.worldWidth;
  const z = (py / (srcH - 1) - 0.5) * terrain.worldDepth;
  return { x, z };
}

function footprintRadius(width, depth) {
  return Math.hypot(width * 0.5, depth * 0.5);
}

function sampleFootprintGround(terrain, cx, cz, width, depth, rotY) {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const hw = width * 0.5;
  const hd = depth * 0.5;

  const locals = [
    [0, 0],
    [-hw, -hd],
    [hw, -hd],
    [-hw, hd],
    [hw, hd],
    [0, -hd],
    [0, hd],
    [-hw, 0],
    [hw, 0],
  ];

  let minY = Infinity;
  let maxY = -Infinity;
  let centerY = terrain.getElevationAt(cx, cz);
  let allLand = true;

  for (let i = 0; i < locals.length; i++) {
    const [lx, lz] = locals[i];
    const wx = cx + lx * cos + lz * sin;
    const wz = cz - lx * sin + lz * cos;
    const y = terrain.getElevationAt(wx, wz);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (i === 0) centerY = y;
    if (!terrain.isLandAt(wx, wz)) allLand = false;
  }

  return {
    centerY,
    minY,
    maxY,
    relief: maxY - minY,
    allLand,
    elevationM: terrain.getElevationMetersAt(cx, cz),
    slope: terrain.getSlopeAt(cx, cz),
  };
}

/**
 * Computes grounded world coordinates, non-overlapping footprint scales/positions,
 * foundation skirt depths, tree-clearing pads, and the persistent registry table.
 */
export function prepareBuildingLayout(placementData, terrain, spatialPlanner = null) {
  const coordSys = placementData.coordinate_system || { width: 1206, height: 1305 };
  const cities = Array.isArray(placementData.cities) ? placementData.cities : [];
  const buildings = Array.isArray(placementData.buildings) ? placementData.buildings : [];

  const cityById = new Map();
  const records = [];
  const adjustmentLog = [];

  // 1. Initialize department center plaza compounds
  for (const city of cities) {
    const [px, py] = city.position;
    const { x, z } = pixelToWorld(px, py, coordSys, terrain);
    const base = CENTER_FOOTPRINTS[city.id] || { width: 2.38, depth: 1.85 };
    // Face grand facade toward central harbor / south-facing view for CC
    const rotY = city.id === 'CC' ? 0 : Math.atan2(-x, -z);

    const rec = {
      id: city.id,
      name: city.name,
      district: city.id,
      districtColor: city.color,
      type: 'department_center',
      subtype: 'plaza_compound',
      sourcePosition: [px, py],
      origX: x,
      origZ: z,
      x,
      z,
      rotationY: rotY,
      baseWidth: base.width,
      baseDepth: base.depth,
      height: 1.5,
      scaleFactor: 1.0,
      adjusted: false,
      adjustmentReasons: [],
    };
    cityById.set(city.id, rec);
    records.push(rec);
  }

  // 2. Initialize 32 designated buildings oriented toward their district center
  for (const b of buildings) {
    const [px, py] = b.position;
    const { x, z } = pixelToWorld(px, py, coordSys, terrain);
    const spec = BUILDING_SPECS[b.id] || { subtype: 'standard_building', width: 1.38, depth: 1.12, height: 0.90 };
    const parent = cityById.get(b.district);
    const rotY = parent ? Math.atan2(parent.x - x, parent.z - z) : 0;

    records.push({
      id: b.id,
      name: b.name,
      district: b.district,
      districtColor: parent ? parent.districtColor : '#535B72',
      type: 'building',
      subtype: spec.subtype,
      sourcePosition: [px, py],
      origX: x,
      origZ: z,
      x,
      z,
      rotationY: rotY,
      baseWidth: spec.width,
      baseDepth: spec.depth,
      height: spec.height,
      scaleFactor: 1.0,
      adjusted: false,
      adjustmentReasons: [],
    });
  }

  // 3. Shared spatial validation & zoning conflict resolution (road/junction/bridge setbacks + access driveways)
  let accessDrives = [];
  let spatialAudit = null;
  if (spatialPlanner && typeof spatialPlanner.resolveBuildingsAndAccess === 'function') {
    const resolved = spatialPlanner.resolveBuildingsAndAccess(records);
    accessDrives = resolved.accessDrives;
    spatialAudit = resolved.auditReport;
  }

  // 4. Deterministic pairwise overlap guard (fallback safety net for tight districts)
  const recordMap = new Map(records.map((r) => [r.id, r]));
  const getEffRadius = (r) => footprintRadius(r.baseWidth * r.scaleFactor, r.baseDepth * r.scaleFactor);

  for (let pass = 0; pass < (spatialPlanner ? 0 : 4); pass++) {
    let anyAdjusted = false;
    for (let i = 0; i < records.length; i++) {
      for (let j = i + 1; j < records.length; j++) {
        const a = records[i];
        const b = records[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz) || 0.001;
        const ra = getEffRadius(a);
        const rb = getEffRadius(b);
        const required = ra + rb + MIN_CLEARANCE_WORLD;

        if (dist < required) {
          anyAdjusted = true;
          const deficit = required - dist;
          const ratio = Math.max(0.76, (dist - MIN_CLEARANCE_WORLD) / (ra + rb));

          if (ratio < 1.0) {
            const nextA = Math.max(a.type === 'department_center' ? 0.78 : 0.74, Math.min(a.scaleFactor, ratio));
            const nextB = Math.max(b.type === 'department_center' ? 0.78 : 0.74, Math.min(b.scaleFactor, ratio));
            if (nextA < a.scaleFactor - 0.005) {
              a.scaleFactor = Number(nextA.toFixed(3));
              a.adjusted = true;
              a.adjustmentReasons.push(`Scaled footprint to ${Math.round(a.scaleFactor * 100)}% for clearance with ${b.id}`);
            }
            if (nextB < b.scaleFactor - 0.005) {
              b.scaleFactor = Number(nextB.toFixed(3));
              b.adjusted = true;
              b.adjustmentReasons.push(`Scaled footprint to ${Math.round(b.scaleFactor * 100)}% for clearance with ${a.id}`);
            }
          }

          // Re-check after gentle scaling; nudge secondary building outward if still tight
          const ra2 = getEffRadius(a);
          const rb2 = getEffRadius(b);
          const rem = ra2 + rb2 + MIN_CLEARANCE_WORLD - dist;
          if (rem > 0.01) {
            const target = b.type === 'building' ? b : a;
            const anchor = target === b ? a : b;
            const nx = (target.x - anchor.x) / dist;
            const nz = (target.z - anchor.z) / dist;
            const candX = target.x + nx * (rem + 0.02);
            const candZ = target.z + nz * (rem + 0.02);
            if (terrain.isLandAt(candX, candZ)) {
              target.x = candX;
              target.z = candZ;
              target.adjusted = true;
              target.adjustmentReasons.push(`Shifted ${(rem + 0.02).toFixed(2)} units away from ${anchor.id} to prevent overlap`);
            } else {
              // If edge hits water, shrink slightly further instead of moving onto water
              target.scaleFactor = Math.max(0.68, Number((target.scaleFactor * 0.90).toFixed(3)));
              target.adjusted = true;
              target.adjustmentReasons.push(`Trimmed footprint to ${Math.round(target.scaleFactor * 100)}% near shoreline & ${anchor.id}`);
            }
          } else if (deficit > 0 && !a.adjusted && !b.adjusted) {
            b.adjusted = true;
          }
        }
      }
    }
    if (!anyAdjusted) break;
  }

  // 4. Final terrain elevation sampling, foundation skirt depth, and registry construction
  const registry = [];
  const treeExclusionPads = [];
  let waterHits = 0;

  for (const r of records) {
    const w = r.baseWidth * r.scaleFactor;
    const d = r.baseDepth * r.scaleFactor;
    const radius = footprintRadius(w, d);

    const ground = sampleFootprintGround(terrain, r.x, r.z, w, d, r.rotationY);
    if (!ground.allLand && !terrain.isLandAt(r.x, r.z)) {
      waterHits++;
    }

    // Set ground-floor deck slightly above mid-upper terrain sample so terrain never pokes inside
    const deckY = Math.max(0.08, Math.max(ground.centerY + 0.05, THREE.MathUtils.lerp(ground.centerY, ground.maxY, 0.52) + 0.03));
    // Extrude deep masonry foundation skirt below lowest footprint corner
    const foundationDepth = Math.max(0.65, deckY - ground.minY + 0.55);
    const shiftWorld = Math.hypot(r.x - r.origX, r.z - r.origZ);

    const entry = {
      id: r.id,
      name: r.name,
      district: r.district,
      districtColor: r.districtColor,
      type: r.type,
      subtype: r.subtype,
      sourcePosition: r.sourcePosition,
      worldPosition: [Number(r.x.toFixed(3)), Number(deckY.toFixed(3)), Number(r.z.toFixed(3))],
      elevationM: Number(ground.elevationM.toFixed(1)),
      slope: Number(ground.slope.toFixed(3)),
      terrainReliefWorld: Number(ground.relief.toFixed(3)),
      foundationDepth: Number(foundationDepth.toFixed(3)),
      footprint: {
        width: Number(w.toFixed(3)),
        depth: Number(d.toFixed(3)),
        radius: Number(radius.toFixed(3)),
      },
      height: Number(r.height.toFixed(3)),
      rotationY: Number(r.rotationY.toFixed(4)),
      scaleFactor: r.scaleFactor,
      centerOnLand: terrain.isLandAt(r.x, r.z),
      allCornersOnLand: ground.allLand,
      adjusted: r.adjusted,
      adjustmentNote: r.adjustmentReasons.length > 0 ? r.adjustmentReasons.join('; ') : null,
      shiftWorld: Number(shiftWorld.toFixed(3)),
    };

    registry.push(entry);
    // Pad-only tree clearing radius (tightly encloses footprint + small entry buffer)
    treeExclusionPads.push({
      id: r.id,
      x: r.x,
      z: r.z,
      radius: radius + 0.24,
    });

    if (r.adjusted) {
      adjustmentLog.push({
        id: r.id,
        name: r.name,
        scaleFactor: r.scaleFactor,
        shiftWorld: entry.shiftWorld,
        note: entry.adjustmentNote,
      });
    }
  }

  // Verify zero remaining overlaps after clearance pass
  let remainingOverlaps = 0;
  for (let i = 0; i < registry.length; i++) {
    for (let j = i + 1; j < registry.length; j++) {
      const a = registry[i];
      const b = registry[j];
      const dist = Math.hypot(b.worldPosition[0] - a.worldPosition[0], b.worldPosition[2] - a.worldPosition[2]);
      if (dist < a.footprint.radius + b.footprint.radius) {
        remainingOverlaps++;
      }
    }
  }

  return {
    cities,
    registry,
    recordMap,
    adjustmentLog,
    treeExclusionPads,
    accessDrives,
    spatialAudit,
    stats: {
      totalStructures: registry.length,
      centerCount: registry.filter((r) => r.type === 'department_center').length,
      buildingCount: registry.filter((r) => r.type === 'building').length,
      waterHits,
      remainingOverlaps,
      adjustedCount: adjustmentLog.length,
      accessDriveCount: accessDrives.length,
    },
  };
}

/**
 * Constructs the full 3D building scene group (LOD0/LOD1 assemblies + instanced
 * rooftop HVAC units & plaza lamps) with complete GPU resource disposal.
 */
export function buildSlateIslandBuildings(layout, { maxAnisotropy = 4, isSoftwareGl = false } = {}) {
  const geoTracker = [];
  const matLib = createBuildingMaterialLibrary(layout.cities, maxAnisotropy);
  const factory = createBuildingFactory(matLib, geoTracker, isSoftwareGl);

  const rootGroup = new THREE.Group();
  rootGroup.name = 'SlateIslandBuildings';

  const lodNodes = [];
  const byId = new Map();

  // World-space micro-detail collectors for instanced batching
  const hvacMatrices = [];
  const lampPostMatrices = [];
  const lampGlobeMatrices = [];
  const tmpMat = new THREE.Matrix4();
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpScale = new THREE.Vector3();
  const parentQuat = new THREE.Quaternion();
  const parentPos = new THREE.Vector3();
  const yAxis = new THREE.Vector3(0, 1, 0);

  for (const entry of layout.registry) {
    const built =
      entry.type === 'department_center'
        ? factory.buildDepartmentCenter(entry)
        : factory.buildDistrictBuilding(entry);

    const lod = new THREE.LOD();
    lod.name = `SlateStructure_${entry.id}`;
    lod.position.set(entry.worldPosition[0], entry.worldPosition[1], entry.worldPosition[2]);
    lod.rotation.y = entry.rotationY;
    lod.userData.buildingId = entry.id;
    lod.userData.registry = entry;

    lod.addLevel(built.lod0, 0);
    lod.addLevel(built.lod1, LOD_SWITCH_DISTANCE);

    rootGroup.add(lod);
    lodNodes.push(lod);
    byId.set(entry.id, { entry, lod });

    // Transform local micro-detail anchors into world matrices
    parentPos.set(entry.worldPosition[0], entry.worldPosition[1], entry.worldPosition[2]);
    parentQuat.setFromAxisAngle(yAxis, entry.rotationY);

    for (const [lx, ly, lz, sz = 0.12] of built.hvacAnchors) {
      tmpPos.set(lx, ly, lz).applyQuaternion(parentQuat).add(parentPos);
      tmpScale.set(sz * 1.15, sz * 0.65, sz * 0.95);
      tmpMat.compose(tmpPos, parentQuat, tmpScale);
      hvacMatrices.push(tmpMat.clone());
    }

    for (const [lx, ly, lz] of built.lampAnchors) {
      tmpPos.set(lx, ly, lz).applyQuaternion(parentQuat).add(parentPos);
      tmpScale.set(0.022, 0.22, 0.022);
      tmpMat.compose(tmpPos, tmpQuat.identity(), tmpScale);
      lampPostMatrices.push(tmpMat.clone());

      tmpPos.y += 0.22;
      tmpScale.set(0.055, 0.055, 0.055);
      tmpMat.compose(tmpPos, tmpQuat, tmpScale);
      lampGlobeMatrices.push(tmpMat.clone());
    }
  }

  // Batched InstancedMesh: rooftop HVAC mechanical enclosures
  let hvacMesh = null;
  if (hvacMatrices.length > 0) {
    hvacMesh = new THREE.InstancedMesh(factory.geo.unitBox, matLib.shared.hvacMetal, hvacMatrices.length);
    hvacMesh.name = 'SlateIslandBuildingHVAC';
    hvacMesh.castShadow = false;
    hvacMesh.receiveShadow = !isSoftwareGl;
    hvacMatrices.forEach((m, i) => hvacMesh.setMatrixAt(i, m));
    hvacMesh.instanceMatrix.needsUpdate = true;
    hvacMesh.computeBoundingSphere();
    rootGroup.add(hvacMesh);
  }

  // Batched InstancedMesh: plaza lamp posts & globes
  let lampPostMesh = null;
  let lampGlobeMesh = null;
  if (lampPostMatrices.length > 0) {
    lampPostMesh = new THREE.InstancedMesh(factory.geo.unitCyl8, matLib.shared.steelDark, lampPostMatrices.length);
    lampPostMesh.name = 'SlateIslandPlazaLampPosts';
    lampPostMesh.castShadow = false;
    lampPostMesh.receiveShadow = false;
    lampPostMatrices.forEach((m, i) => lampPostMesh.setMatrixAt(i, m));
    lampPostMesh.instanceMatrix.needsUpdate = true;
    lampPostMesh.computeBoundingSphere();
    rootGroup.add(lampPostMesh);

    const globeGeo = new THREE.SphereGeometry(0.5, 8, 6);
    geoTracker.push(globeGeo);
    lampGlobeMesh = new THREE.InstancedMesh(globeGeo, matLib.shared.lampGlobe, lampGlobeMatrices.length);
    lampGlobeMesh.name = 'SlateIslandPlazaLampGlobes';
    lampGlobeMesh.castShadow = false;
    lampGlobeMesh.receiveShadow = false;
    lampGlobeMatrices.forEach((m, i) => lampGlobeMesh.setMatrixAt(i, m));
    lampGlobeMesh.instanceMatrix.needsUpdate = true;
    lampGlobeMesh.computeBoundingSphere();
    rootGroup.add(lampGlobeMesh);
  }

  const updateLODs = (camera) => {
    for (let i = 0; i < lodNodes.length; i++) {
      lodNodes[i].update(camera);
    }
  };

  return {
    group: rootGroup,
    registry: Object.freeze(layout.registry.map((e) => Object.freeze({ ...e }))),
    adjustmentLog: layout.adjustmentLog,
    treeExclusionPads: layout.treeExclusionPads,
    stats: {
      ...layout.stats,
      hvacInstanceCount: hvacMatrices.length,
      lampInstanceCount: lampPostMatrices.length,
      lodSwitchDistance: LOD_SWITCH_DISTANCE,
    },
    getBuildingById(id) {
      const rec = byId.get(id);
      return rec ? rec.entry : null;
    },
    updateLODs,
    dispose() {
      rootGroup.removeFromParent();
      geoTracker.forEach((g) => g.dispose());
      matLib.dispose();
    },
  };
}
