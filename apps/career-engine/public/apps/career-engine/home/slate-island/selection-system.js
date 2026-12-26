/**
 * Slate Island Interactive Object Selection & Unified Registry System.
 *
 * Provides raycast picking across all 7 requested categories without modifying any
 * Slate Vision UI widgets, panels, HUD, or original object PBR materials:
 *   - Landmark buildings (9 department centers + 32 Slate application landmarks)
 *   - Generated residential / commercial / civic / industrial buildings
 *   - Roads, bridges, viaducts, ramps, and collectors
 *   - Pooled road vehicles (64 slots) and maritime vessels (25)
 *   - Public spaces (parks, plazas, squares, playgrounds, greenways, parking)
 *   - Infrastructure facilities (428 metadata-only records)
 *   - Population zones (14 polygons)
 *
 * Highlights the selected object with a subtle luminous amber (#e58a45) wireframe outline
 * and exposes `window.__slateIsland.selection` with strict separation between
 * `simulationData` (`isSimulation: true`) and real `slateData`.
 */

import * as THREE from './vendor/three.module.js';
import {
  getSlateDataForLandmark,
  launchMappedApplication,
  listAllLandmarkAppMappings,
} from './slate-app-mapping.js';

export const SELECTION_EVENT_NAME = 'slate-island:selection-change';
const OUTLINE_COLOR = 0xe58a45; // Slate Workspace Pro accent token

const DEFAULT_NON_APP_SLATE_DATA = Object.freeze({
  appId: null,
  label: null,
  departmentId: null,
  kind: null,
  registered: false,
  connectionStatus: 'not_applicable',
  capabilities: [],
  liveDataConnected: false,
  tasksAndApprovalsConnected: false,
});

export function buildUnifiedObjectRegistry({
  landmarkRegistry = [],
  urbanLayout = null,
  populationLedger = null,
  infrastructure = null,
  roadNetwork = null,
  roadTraffic = null,
  maritimeTraffic = null,
  transportation = null,
  terrain = null,
}) {
  const records = [];
  const byId = new Map();
  const byCategory = new Map();

  const add = (rec) => {
    records.push(rec);
    byId.set(rec.id, rec);
    let arr = byCategory.get(rec.category);
    if (!arr) { arr = []; byCategory.set(rec.category, arr); }
    arr.push(rec);
  };

  // 1) Landmarks (9 department centers + 32 application landmarks)
  for (const lm of landmarkRegistry) {
    const profile = populationLedger?.getBuildingProfile(lm.id) || null;
    const slateData = getSlateDataForLandmark(lm);
    add({
      id: lm.id,
      name: lm.name,
      category: 'landmark',
      department: lm.district || 'CC',
      worldPosition: [...lm.worldPosition],
      bounds: {
        width: Math.max(0.8, lm.footprint?.width || 1.6),
        height: Math.max(0.8, lm.footprint?.height || 1.5),
        depth: Math.max(0.8, lm.footprint?.depth || 1.4),
        rotationY: lm.rotationY || 0,
      },
      focusDistance: 18,
      applicationId: slateData.appId,
      dataSource: slateData.registered ? 'hybrid' : 'simulated',
      connectionStatus: slateData.connectionStatus,
      simulationData: {
        isSimulation: true,
        landmarkType: lm.type,
        buildingSubtype: lm.subtype,
        employmentCapacity: profile?.employmentCapacity ?? 0,
        residentialCapacity: profile?.residentialCapacity ?? 0,
        occupancy: profile?.occupancy ?? 0,
        roadAccess: profile?.roadAccess ?? null,
        transitAccessibility: profile?.transitAccessibility ?? null,
      },
      slateData,
    });
  }

  // 2) Generated procedural urban buildings
  for (const b of urbanLayout?.buildings || []) {
    const profile = populationLedger?.getBuildingProfile(b.id) || null;
    add({
      id: b.id,
      name: `${(b.buildingType || 'building').replace(/_/g, ' ')} (${b.id})`,
      category: 'building',
      department: b.city || 'CC',
      worldPosition: [b.x, b.y, b.z],
      bounds: {
        width: b.width,
        height: b.height + 0.14,
        depth: b.depth,
        rotationY: b.rotationY || 0,
      },
      focusDistance: 14,
      applicationId: null,
      dataSource: 'simulated',
      connectionStatus: 'not_applicable',
      simulationData: {
        isSimulation: true,
        buildingType: b.buildingType,
        landUse: b.landUse,
        floors: b.floors,
        zoneId: b.zoneId,
        parcelId: b.parcelId,
        residentialCapacity: profile?.residentialCapacity ?? b.residentialCapacity ?? 0,
        occupancy: profile?.occupancy ?? b.occupancy ?? 0,
        employmentCapacity: profile?.employmentCapacity ?? b.employmentCapacity ?? 0,
        dailyTripDemand: b.dailyTripDemand ?? 0,
        roadAccess: profile?.roadAccess ?? b.roadAccess ?? null,
        transitAccessibility: profile?.transitAccessibility ?? b.transitAccessibility ?? null,
      },
      slateData: DEFAULT_NON_APP_SLATE_DATA,
    });
  }

  // 3) Roads, bridges, viaducts, ramps, collectors
  const roadList = transportation?.api?.roads || roadNetwork?.baseCorridors || [];
  for (const r of roadList) {
    const pts = r.pts || [];
    const mid = pts.length ? pts[Math.floor(pts.length * 0.5)] : { x: 0, y: 0.5, z: 0 };
    add({
      id: r.id,
      name: r.name || `${r.id} (${r.roadClass || 'corridor'})`,
      category: 'road',
      department: r.fromDistrict || r.from_city || r.city || 'CC',
      worldPosition: [mid.x ?? 0, mid.y ?? 0.5, mid.z ?? 0],
      bounds: { width: 1.4, height: 0.35, depth: 1.4, rotationY: 0 },
      focusDistance: 28,
      applicationId: null,
      dataSource: 'simulated',
      connectionStatus: 'not_applicable',
      simulationData: {
        isSimulation: true,
        roadClass: r.roadClass || 'secondary_arterial',
        totalLen: r.totalLen ?? null,
        elevated: Boolean(r.elevated),
        oneWay: Boolean(r.oneWay),
      },
      slateData: DEFAULT_NON_APP_SLATE_DATA,
    });
  }
  for (const extra of [
    ...(roadNetwork?.viaducts || []),
    ...(roadNetwork?.ramps || []),
    ...(roadNetwork?.collectors || []),
    ...(roadNetwork?.frontageRoads || []),
  ]) {
    if (byId.has(extra.id)) continue;
    const pts = extra.pts || [];
    const mid = pts.length ? pts[Math.floor(pts.length * 0.5)] : { x: 0, y: 0.8, z: 0 };
    add({
      id: extra.id,
      name: extra.id.replace(/_/g, ' '),
      category: 'road',
      department: extra.city || 'CC',
      worldPosition: [mid.x, mid.y, mid.z],
      bounds: { width: 1.0, height: 0.32, depth: 1.0, rotationY: 0 },
      focusDistance: 22,
      applicationId: null,
      dataSource: 'simulated',
      connectionStatus: 'not_applicable',
      simulationData: {
        isSimulation: true,
        roadClass: extra.roadClass || 'ramp',
        elevated: Boolean(extra.elevated),
        totalLen: extra.totalLen ?? null,
      },
      slateData: DEFAULT_NON_APP_SLATE_DATA,
    });
  }
  for (const br of transportation?.api?.bridges || []) {
    const pos = br.worldPosition || [0, 0.5, 0];
    add({
      id: br.id,
      name: br.name || br.id,
      category: 'bridge',
      department: br.district || 'CC',
      worldPosition: Array.isArray(pos) ? [...pos] : [pos.x || 0, pos.y || 0.5, pos.z || 0],
      bounds: { width: 1.5, height: 0.4, depth: 1.5, rotationY: 0 },
      focusDistance: 22,
      applicationId: null,
      dataSource: 'simulated',
      connectionStatus: 'not_applicable',
      simulationData: { isSimulation: true, roadId: br.roadId || null, lengthM: br.length_m || null },
      slateData: DEFAULT_NON_APP_SLATE_DATA,
    });
  }

  // 4) Pooled road vehicles
  for (const v of roadTraffic?.entities || []) {
    add({
      id: v.id,
      name: `${v.kind.toUpperCase()} ${v.id}`,
      category: 'vehicle',
      department: v.trip?.originDistrict || 'CC',
      worldPosition: [v.position.x, v.position.y, v.position.z],
      bounds: {
        width: Math.max(0.08, v.width * 2.2),
        height: 0.12,
        depth: Math.max(0.14, v.length * 1.4),
        rotationY: v.yaw || 0,
      },
      focusDistance: 14,
      applicationId: null,
      dataSource: 'simulated',
      connectionStatus: 'not_applicable',
      dynamicRef: { kind: 'vehicle', entity: v },
      simulationData: {
        isSimulation: true,
        vehicleKind: v.kind,
        get active() { return v.active; },
        get corridorId() { return v.corridorId; },
        get trip() { return v.trip; },
      },
      slateData: DEFAULT_NON_APP_SLATE_DATA,
    });
  }

  // 5) Maritime vessels
  for (const ves of maritimeTraffic?.entities || []) {
    add({
      id: ves.id,
      name: `${ves.kind} (${ves.id})`,
      category: 'vessel',
      department: 'CM',
      worldPosition: [ves.position.x, ves.position.y, ves.position.z],
      bounds: {
        width: Math.max(0.35, ves.width * 1.35),
        height: 0.55,
        depth: Math.max(0.75, ves.length * 1.15),
        rotationY: ves.yaw || 0,
      },
      focusDistance: 18,
      applicationId: null,
      dataSource: 'simulated',
      connectionStatus: 'not_applicable',
      dynamicRef: { kind: 'vessel', entity: ves },
      simulationData: {
        isSimulation: true,
        vesselKind: ves.kind,
        purpose: ves.purpose,
        originHub: ves.originHub,
        destinationHub: ves.destinationHub,
        schedulePeriod: ves.schedulePeriod,
        routeId: ves.routeId,
      },
      slateData: DEFAULT_NON_APP_SLATE_DATA,
    });
  }

  // 6) Public spaces
  for (const sp of urbanLayout?.publicSpaces || []) {
    add({
      id: sp.id,
      name: `${(sp.kind || 'public_space').replace(/_/g, ' ')} (${sp.id})`,
      category: 'public_space',
      department: sp.zoneId || 'CC',
      worldPosition: [sp.x, sp.y, sp.z],
      bounds: {
        width: Math.max(0.25, sp.width),
        height: 0.16,
        depth: Math.max(0.25, sp.depth),
        rotationY: sp.rotationY || 0,
      },
      focusDistance: 16,
      applicationId: null,
      dataSource: 'simulated',
      connectionStatus: 'not_applicable',
      simulationData: { isSimulation: true, spaceKind: sp.kind, zoneId: sp.zoneId },
      slateData: DEFAULT_NON_APP_SLATE_DATA,
    });
  }

  // 7) Infrastructure metadata records
  for (const inf of infrastructure?.records || []) {
    add({
      id: inf.id,
      name: inf.name,
      category: 'infrastructure',
      department: inf.district || 'CC',
      worldPosition: [inf.position.x, inf.position.y, inf.position.z],
      bounds: { width: 0.85, height: 0.7, depth: 0.85, rotationY: 0 },
      focusDistance: 16,
      applicationId: null,
      dataSource: 'simulated',
      connectionStatus: 'not_applicable',
      simulationData: {
        isSimulation: true,
        infraCategory: inf.category,
        capacity: inf.capacity,
        unit: inf.unit || 'units',
        status: inf.status,
        sourceBuildingId: inf.sourceBuildingId || null,
        sourceSpaceId: inf.sourceSpaceId || null,
      },
      slateData: DEFAULT_NON_APP_SLATE_DATA,
    });
  }

  // 8) Population zones
  for (const z of urbanLayout?.zones || []) {
    const cx = z.centroid?.x ?? z.anchor?.x ?? 0;
    const cz = z.centroid?.z ?? z.anchor?.z ?? 0;
    const cy = terrain ? terrain.getElevationAt(cx, cz) + 0.3 : 0.6;
    const spanX = Math.max(2.0, (z.bounds?.maxX ?? cx + 2) - (z.bounds?.minX ?? cx - 2));
    const spanZ = Math.max(2.0, (z.bounds?.maxZ ?? cz + 2) - (z.bounds?.minZ ?? cz - 2));
    add({
      id: z.id,
      name: z.name || z.id,
      category: 'population_zone',
      department: z.city || 'CC',
      worldPosition: [cx, cy, cz],
      bounds: { width: spanX * 0.9, height: 0.8, depth: spanZ * 0.9, rotationY: 0 },
      focusDistance: Math.max(36, Math.min(90, Math.max(spanX, spanZ) * 2.2)),
      applicationId: null,
      dataSource: 'simulated',
      connectionStatus: 'not_applicable',
      simulationData: {
        isSimulation: true,
        landUse: z.landUse,
        streetPattern: z.streetPattern,
        density: z.density,
        targetPopulation: z.targetPopulation,
        status: z.status,
      },
      slateData: DEFAULT_NON_APP_SLATE_DATA,
    });
  }

  return { records, byId, byCategory };
}

function buildUrbanInstanceMaps(urbanLayout) {
  const buildingsByZone = new Map();
  for (const b of urbanLayout?.buildings || []) {
    let arr = buildingsByZone.get(b.zoneId);
    if (!arr) { arr = []; buildingsByZone.set(b.zoneId, arr); }
    arr.push(b);
  }
  const map = new Map();
  for (const [zoneId, list] of buildingsByZone.entries()) {
    map.set(`${zoneId}_Foundations`, list.map((b) => b.id));
    map.set(`${zoneId}_Proxy`, list.map((b) => b.id));
    map.set(`${zoneId}_WallsStucco`, list.filter((b) => b.buildingType !== 'office_building' && b.buildingType !== 'warehouse').map((b) => b.id));
    map.set(`${zoneId}_WallsOffice`, list.filter((b) => b.buildingType === 'office_building').map((b) => b.id));
    map.set(`${zoneId}_WallsIndustrial`, list.filter((b) => b.buildingType === 'warehouse').map((b) => b.id));
  }
  const spaces = urbanLayout?.publicSpaces || [];
  const byKind = (k) => spaces.filter((s) => s.kind === k).map((s) => s.id);
  map.set('UrbanTownSquares', byKind('town_square'));
  map.set('UrbanCivicPlazas', byKind('civic_plaza'));
  map.set('UrbanNeighborhoodParks', byKind('neighborhood_park'));
  map.set('UrbanPlaygroundLawns', byKind('playground'));
  map.set('UrbanPlaygroundPads', byKind('playground'));
  map.set('UrbanPedestrianPaths', byKind('pedestrian_path'));
  map.set('UrbanParkingLots', byKind('parking_lot'));
  map.set('UrbanWaterfrontGreenways', byKind('waterfront_greenway'));
  map.set('UrbanRoadsideLandscapes', byKind('roadside_landscape'));
  return map;
}

function buildVehicleInstanceMaps(roadTraffic) {
  const map = new Map();
  const buckets = { car: [], pickup: [], van: [], truck: [], bus: [] };
  for (const e of roadTraffic?.entities || []) {
    if (buckets[e.kind]) buckets[e.kind].push(e.id);
  }
  for (const name of ['Cars_DetailBody', 'Cars_DetailCabin', 'Cars_LODProxy']) map.set(name, buckets.car);
  for (const name of ['Pickups_DetailBody', 'Pickups_DetailCab', 'Pickups_LODProxy']) map.set(name, buckets.pickup);
  for (const name of ['Vans_DetailBody', 'Vans_DetailGlass', 'Vans_LODProxy']) map.set(name, buckets.van);
  for (const name of ['Trucks_DetailCab', 'Trucks_DetailTrailer', 'Trucks_LODProxy']) map.set(name, buckets.truck);
  for (const name of ['Buses_DetailBody', 'Buses_DetailWindows', 'Buses_LODProxy']) map.set(name, buckets.bus);
  return map;
}

function buildVesselInstanceMaps(maritimeTraffic) {
  const map = new Map();
  const buckets = { cargo: [], ferry: [], fishing: [], cruiser: [], speedboat: [], sailboat: [], tugboat: [] };
  for (const e of maritimeTraffic?.entities || []) {
    if (buckets[e.kind]) buckets[e.kind].push(e.id);
  }
  for (const name of ['CargoShips_Hull', 'CargoShips_Bridge', 'CargoShips_ContainersA', 'CargoShips_ContainersB', 'CargoShips_LODProxy']) map.set(name, buckets.cargo);
  for (const name of ['Ferries_Hull', 'Ferries_Deck', 'Ferries_Bridge', 'Ferries_LODProxy']) map.set(name, buckets.ferry);
  for (const name of ['FishingBoats_Hull', 'FishingBoats_Cabin', 'FishingBoats_Mast']) map.set(name, buckets.fishing);
  for (const name of ['Cruisers_Hull', 'Cruisers_Cabin']) map.set(name, buckets.cruiser);
  for (const name of ['Speedboats_Hull', 'Speedboats_Screen']) map.set(name, buckets.speedboat);
  for (const name of ['Sailboats_Hull', 'Sailboats_Mast', 'Sailboats_Sails']) map.set(name, buckets.sailboat);
  for (const name of ['Tugboats_Hull', 'Tugboats_House', 'Tugboats_Funnel']) map.set(name, buckets.tugboat);
  return map;
}

function snapshotEntry(entry) {
  if (!entry) return null;
  const pos = entry.dynamicRef?.entity?.position
    ? [entry.dynamicRef.entity.position.x, entry.dynamicRef.entity.position.y, entry.dynamicRef.entity.position.z]
    : [...entry.worldPosition];
  return {
    id: entry.id,
    name: entry.name,
    category: entry.category,
    department: entry.department,
    worldPosition: pos,
    applicationId: entry.applicationId,
    dataSource: entry.dataSource,
    connectionStatus: entry.connectionStatus,
    simulationData: { ...entry.simulationData },
    slateData: { ...entry.slateData },
  };
}

export function createSelectionSystem({
  scene,
  camera,
  domElement,
  camCtrl,
  terrain,
  landmarkRegistry,
  buildingsGroup,
  urbanLayout,
  urbanScene,
  populationLedger,
  infrastructure,
  connectivity,
  roadNetwork,
  transportation,
  roadTraffic,
  maritimeTraffic,
}) {
  let registry = buildUnifiedObjectRegistry({
    landmarkRegistry,
    urbanLayout,
    populationLedger,
    infrastructure,
    roadNetwork,
    roadTraffic,
    maritimeTraffic,
    transportation,
    terrain,
  });
  let urbanInstanceMap = buildUrbanInstanceMaps(urbanLayout);
  const vehicleInstanceMap = buildVehicleInstanceMaps(roadTraffic);
  const vesselInstanceMap = buildVesselInstanceMaps(maritimeTraffic);

  // Subtle luminous amber accent wireframe outline (NEVER alters original object materials!)
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  const edgesGeo = new THREE.EdgesGeometry(unitBoxGeo);
  unitBoxGeo.dispose();
  const outlineMat = new THREE.LineBasicMaterial({
    color: OUTLINE_COLOR,
    transparent: true,
    opacity: 0.92,
    depthTest: false,
  });
  const outlineMesh = new THREE.LineSegments(edgesGeo, outlineMat);
  outlineMesh.name = 'SlateSelectionWireframeOutline';
  outlineMesh.visible = false;
  outlineMesh.renderOrder = 20;
  outlineMesh.frustumCulled = false;
  scene.add(outlineMesh);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const listeners = new Set();
  let selectedEntry = null;

  const syncOutline = () => {
    if (!selectedEntry) {
      outlineMesh.visible = false;
      return;
    }
    const b = selectedEntry.bounds;
    const dyn = selectedEntry.dynamicRef?.entity;
    const px = dyn ? dyn.position.x : selectedEntry.worldPosition[0];
    const py = dyn ? dyn.position.y : selectedEntry.worldPosition[1];
    const pz = dyn ? dyn.position.z : selectedEntry.worldPosition[2];
    const rotY = dyn ? (dyn.yaw || 0) : (b.rotationY || 0);

    const pad = selectedEntry.category === 'population_zone' ? 1.0 : 1.12;
    outlineMesh.position.set(px, py + b.height * 0.5, pz);
    outlineMesh.rotation.set(0, rotY, 0);
    outlineMesh.scale.set(Math.max(0.12, b.width * pad), Math.max(0.12, b.height * pad), Math.max(0.12, b.depth * pad));
    outlineMesh.visible = true;
  };

  const emitChange = () => {
    const payload = snapshotEntry(selectedEntry);
    for (const cb of listeners) {
      try {
        cb(payload);
      } catch {
        // Isolate subscriber errors
      }
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(SELECTION_EVENT_NAME, { detail: payload }));
    }
  };

  const selectById = (id) => {
    if (!id) return clear();
    const hit = registry.byId.get(id) || null;
    if (!hit) return null;
    selectedEntry = hit;
    syncOutline();
    emitChange();
    return snapshotEntry(selectedEntry);
  };

  const clear = () => {
    if (!selectedEntry) return null;
    selectedEntry = null;
    syncOutline();
    emitChange();
    return null;
  };

  const focus = () => {
    if (!selectedEntry || !camCtrl || typeof camCtrl.focusOn !== 'function') return false;
    const dyn = selectedEntry.dynamicRef?.entity;
    const x = dyn ? dyn.position.x : selectedEntry.worldPosition[0];
    const y = dyn ? dyn.position.y : selectedEntry.worldPosition[1];
    const z = dyn ? dyn.position.z : selectedEntry.worldPosition[2];
    camCtrl.focusOn(x, y, z, selectedEntry.focusDistance || 18, false);
    return true;
  };

  const resolveObjectHit = (hit) => {
    const obj = hit.object;
    if (!obj) return null;

    // InstancedMesh resolution (generated buildings, public spaces, vehicles, vessels)
    if (obj.isInstancedMesh && hit.instanceId !== undefined && hit.instanceId !== null) {
      const list =
        urbanInstanceMap.get(obj.name) ||
        vehicleInstanceMap.get(obj.name) ||
        vesselInstanceMap.get(obj.name);
      if (list && list[hit.instanceId]) {
        return registry.byId.get(list[hit.instanceId]) || null;
      }
    }

    // Walk up parents for landmark buildings, zone overlays, or road/bridge meshes
    let cur = obj;
    while (cur) {
      if (cur.userData?.buildingId && registry.byId.has(cur.userData.buildingId)) {
        return registry.byId.get(cur.userData.buildingId);
      }
      if (cur.userData?.zoneId && registry.byId.has(cur.userData.zoneId)) {
        return registry.byId.get(cur.userData.zoneId);
      }
      if (cur.userData?.id && registry.byId.has(cur.userData.id)) {
        return registry.byId.get(cur.userData.id);
      }
      if (cur.name && registry.byId.has(cur.name)) {
        return registry.byId.get(cur.name);
      }
      // Match road GLB/corridor prefix e.g. R01_...
      if (typeof cur.name === 'string') {
        const m = /^(R\d{2}|Viaduct_[A-Za-z0-9_]+|Ramp_[A-Za-z0-9_]+|Collector_[A-Za-z0-9_]+|Frontage_[A-Za-z0-9_]+)/.exec(cur.name);
        if (m && registry.byId.has(m[1])) {
          return registry.byId.get(m[1]);
        }
      }
      cur = cur.parent;
    }
    return null;
  };

  const pickAtClientPoint = (clientX, clientY) => {
    if (!domElement || !camera) return null;
    const rect = domElement.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return null;
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const targets = [];
    if (buildingsGroup) targets.push(buildingsGroup);
    if (urbanScene?.group) {
      const bGrp = urbanScene.group.getObjectByName('Buildings');
      const pGrp = urbanScene.group.getObjectByName('PublicSpaces');
      if (bGrp) targets.push(bGrp);
      if (pGrp) targets.push(pGrp);
      if (urbanScene.overlaysGroup?.visible) targets.push(urbanScene.overlaysGroup);
    }
    if (roadTraffic?.group) targets.push(roadTraffic.group);
    if (maritimeTraffic?.group) targets.push(maritimeTraffic.group);
    if (transportation?.group) targets.push(transportation.group);

    const hits = raycaster.intersectObjects(targets, true);
    for (let i = 0; i < hits.length; i++) {
      const rec = resolveObjectHit(hits[i]);
      if (rec) return rec;
    }
    return null;
  };

  let downX = 0;
  let downY = 0;
  const onPointerDown = (ev) => {
    downX = ev.clientX;
    downY = ev.clientY;
  };
  const onPointerUp = (ev) => {
    if (ev.button !== 0) return;
    if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 5) return; // Ignore camera orbit drags
    const hit = pickAtClientPoint(ev.clientX, ev.clientY);
    if (hit) selectById(hit.id);
    else clear();
  };
  const onDoubleClick = (ev) => {
    const hit = pickAtClientPoint(ev.clientX, ev.clientY);
    if (hit) {
      selectById(hit.id);
      focus();
    }
  };
  const onKeyDown = (ev) => {
    if (ev.code === 'Escape' && selectedEntry) {
      clear();
    }
  };

  if (domElement) {
    domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
    domElement.addEventListener('pointerup', onPointerUp, { passive: true });
    domElement.addEventListener('dblclick', onDoubleClick);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
  }

  const getKnownDefects = () => ({
    isDocumentedDefectList: true,
    items: [
      {
        id: 'DEFECT_RAMP_DENSITY',
        area: 'Highway Interchanges & Ramps',
        description: 'Some interchange ramp transitions appear crowded/overlapping visually in aerial views; scheduled for later transportation polish.',
        status: 'documented_deferred',
      },
      {
        id: 'DEFECT_DISCONNECTED_STREETS',
        area: 'Local Neighborhood Street Graph',
        description: 'Remaining disconnected street components (including isolated coastal fjord pockets) documented for future refinement.',
        remainingComponents: connectivity?.report?.componentCountAfter ?? 17,
        disconnectedClusters: connectivity?.report?.disconnectedClusters ?? 5,
        status: 'documented_deferred',
      },
    ],
  });

  return {
    getCurrent: () => snapshotEntry(selectedEntry),
    selectById,
    clear,
    focus,
    openApplication: () => launchMappedApplication(selectedEntry, typeof window !== 'undefined' ? window : null),
    subscribe(cb) {
      if (typeof cb !== 'function') return () => {};
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getRegistry: () => registry.records.map((r) => snapshotEntry(r)),
    getByCategory: (cat) => (registry.byCategory.get(cat) || []).map((r) => snapshotEntry(r)),
    getAppMappings: () => listAllLandmarkAppMappings(landmarkRegistry),
    getKnownDefects,
    getStats: () => ({
      totalSelectableObjects: registry.records.length,
      byCategory: Object.fromEntries(Array.from(registry.byCategory.entries()).map(([k, v]) => [k, v.length])),
      registeredAppLandmarks: listAllLandmarkAppMappings(landmarkRegistry).filter((m) => m.registered).length,
      unregisteredLandmarks: listAllLandmarkAppMappings(landmarkRegistry).filter((m) => !m.registered).length,
      selectedId: selectedEntry?.id || null,
    }),
    refreshUrbanData({ urbanLayout: nextUrban, urbanScene: nextScene, populationLedger: nextPop, infrastructure: nextInfra, connectivity: nextConn }) {
      urbanLayout = nextUrban;
      urbanScene = nextScene;
      populationLedger = nextPop;
      infrastructure = nextInfra;
      connectivity = nextConn;
      registry = buildUnifiedObjectRegistry({
        landmarkRegistry,
        urbanLayout,
        populationLedger,
        infrastructure,
        roadNetwork,
        roadTraffic,
        maritimeTraffic,
        transportation,
        terrain,
      });
      urbanInstanceMap = buildUrbanInstanceMaps(urbanLayout);
      if (selectedEntry && !registry.byId.has(selectedEntry.id)) clear();
    },
    update() {
      if (selectedEntry?.dynamicRef) syncOutline();
    },
    dispose() {
      if (domElement) {
        domElement.removeEventListener('pointerdown', onPointerDown);
        domElement.removeEventListener('pointerup', onPointerUp);
        domElement.removeEventListener('dblclick', onDoubleClick);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', onKeyDown);
      }
      listeners.clear();
      outlineMesh.removeFromParent();
      edgesGeo.dispose();
      outlineMat.dispose();
    },
  };
}
