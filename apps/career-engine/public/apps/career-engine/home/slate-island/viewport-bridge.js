/**
 * Slate Vision Viewport Bridge for Slate Island 3D Terrain.
 *
 * Mounts the real-time Three.js canvas behind all existing Slate Vision overlays inside
 * <main class="camera" id="camera"> without modifying any existing UI widgets, toolbars,
 * panels, or styles. Provides:
 *   - Singleton lifecycle guard (no duplicate canvases on repeated opens)
 *   - Automatic ResizeObserver tracking
 *   - Automatic render pausing when Slate Vision / Home overlay is hidden
 *   - Software WebGL guard & GPU sync-fence pacing (afterDraw)
 *   - Clean disposal of all GPU resources and event listeners
 *   - Public read-only query API on window.__slateIsland for future district/telemetry layers
 */

import * as THREE from './vendor/three.module.js';
import { loadSlateIslandData } from './terrain-loader.js';
import { buildSlateIslandTerrain } from './terrain.js';
import {
  applyCoastalBiomeColors,
  createTerrainMaterial,
  createOceanSurface,
} from './terrain-materials.js';
import { setupSlateIslandEnvironment } from './environment.js';
import { createSlateIslandCameraController } from './camera-controller.js';
import {
  loadBuildingPlacementData,
  prepareBuildingLayout,
  buildSlateIslandBuildings,
} from './buildings.js';
import {
  loadRoadRegistryData,
  loadRoadsGltf,
  buildSlateTransportation,
} from './transportation.js';
import { buildRoadTraffic } from './road-traffic.js';
import {
  loadMaritimeRoutesData,
  buildMaritimeTraffic,
} from './maritime-traffic.js';
import { createSpatialPlanner } from './spatial-planner.js';
import { buildHierarchicalRoadNetwork } from './road-network.js';
import { loadPopulationZonesData, generateUrbanLayout } from './urban-generator.js';
import { buildUrbanSceneGroup } from './urban-renderer.js';
import { createSimulationClock } from './simulation-clock.js';
import {
  buildInfrastructureRegistry,
  buildPopulationLedger,
  auditAndAutoLinkConnectivity,
  buildRoadGraphRouter,
} from './regional-simulation.js';
import { createSelectionSystem } from './selection-system.js';

const MOUNT_ID = 'slateIslandMount';
const DEFAULT_ASSETS_URL = new URL('./assets/', import.meta.url).href;

function detectSoftwareWebGL() {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function isElementChainVisible(el) {
  if (!el || document.hidden) return false;
  if (el.offsetWidth < 2 || el.offsetHeight < 2) return false;

  // Check enclosing frameElement visibility inside parent document (#cameraFrame / #settingsOverlay)
  try {
    let win = window;
    while (win && win.frameElement) {
      const fe = win.frameElement;
      if (fe.hidden || fe.style.display === 'none') return false;
      const parentOv = fe.parentElement;
      if (parentOv && (parentOv.hidden || parentOv.style.display === 'none')) return false;
      const rect = fe.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return false;
      win = win.parent !== win ? win.parent : null;
    }
  } catch {
    // Cross-origin frame access guard
  }
  return true;
}

export async function mountSlateIslandViewport(options = {}) {
  // Singleton guard: prevent duplicate canvases on repeated opens
  if (window.__slateIslandController && typeof window.__slateIslandController.dispose === 'function') {
    window.__slateIslandController.resize();
    return window.__slateIslandController;
  }

  const cameraEl = options.container || document.getElementById('camera');
  if (!cameraEl) {
    throw new Error('Slate Vision viewport (#camera) not found.');
  }

  // Remove any stale mount container before inserting fresh layer
  const existingMount = document.getElementById(MOUNT_ID);
  if (existingMount) existingMount.remove();

  // Disable old unused imported-scene placeholder (avoids Cloudinary requests or flashes)
  const importedScene = document.getElementById('slateCameraImportedScene');
  if (importedScene) {
    importedScene.style.display = 'none';
    importedScene.setAttribute('aria-hidden', 'true');
  }

  // Create dedicated isolated background mount container inside #camera behind all HUD layers
  const mount = document.createElement('div');
  mount.id = MOUNT_ID;
  mount.className = 'slate-island-viewport';
  mount.setAttribute('tabindex', '0');
  mount.setAttribute('role', 'img');
  mount.setAttribute('aria-label', 'Interactive 3D Slate Island terrain viewport');
  Object.assign(mount.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    zIndex: '0',
    outline: 'none',
    pointerEvents: 'auto',
    background: '#b6d3ea',
  });

  // Insert as first child so all existing HUD/widgets/rails render cleanly above it
  cameraEl.insertBefore(mount, cameraEl.firstChild);

  const isSoftwareGl = detectSoftwareWebGL();
  const initialW = Math.max(2, cameraEl.clientWidth || window.innerWidth || 1280);
  const initialH = Math.max(2, cameraEl.clientHeight || window.innerHeight || 720);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(initialW, initialH, false);

  const canvas = renderer.domElement;
  canvas.id = 'slateIslandCanvas';
  Object.assign(canvas.style, {
    display: 'block',
    width: '100%',
    height: '100%',
    outline: 'none',
  });
  mount.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, initialW / initialH, 0.6, 1800);

  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  // Load authoritative heightmap, land mask, building placement map, road GLB, maritime routes, and population zones locally
  const assetsBaseUrl = options.assetsBaseUrl || DEFAULT_ASSETS_URL;
  const [islandData, placementData, roadRegistryData, roadsGltf, maritimeRoutesData, populationZonesData] = await Promise.all([
    loadSlateIslandData(assetsBaseUrl),
    loadBuildingPlacementData(assetsBaseUrl),
    loadRoadRegistryData(assetsBaseUrl),
    loadRoadsGltf(assetsBaseUrl),
    loadMaritimeRoutesData(assetsBaseUrl),
    loadPopulationZonesData(assetsBaseUrl),
  ]);
  const terrain = buildSlateIslandTerrain(islandData, options.terrainConfig);
  applyCoastalBiomeColors(terrain);

  const terrainMatBundle = createTerrainMaterial(maxAnisotropy);
  const terrainMesh = new THREE.Mesh(terrain.geometry, terrainMatBundle.material);
  terrainMesh.name = 'SlateIslandTerrain';
  terrainMesh.castShadow = !isSoftwareGl;
  terrainMesh.receiveShadow = !isSoftwareGl;
  scene.add(terrainMesh);

  const ocean = createOceanSurface(terrain, maxAnisotropy);
  scene.add(ocean.group);

  // Hierarchical 7-class road network, interchanges, elevated viaducts, ramps, collectors & explicit connection graph
  const roadNetwork = buildHierarchicalRoadNetwork(roadRegistryData, terrain);

  // Shared spatial validation & zoning system (used across buildings, driveways, trees & future infrastructure)
  const spatialPlanner = createSpatialPlanner(terrain, roadRegistryData, {}, roadNetwork);

  // Resolve all road/junction/bridge/footprint conflicts & generate paved access driveways tied to local/frontage/collector roads
  const buildingLayout = prepareBuildingLayout(placementData, terrain, spatialPlanner);

  // Generate deterministic procedural neighborhoods (default: Town stage), auto-link disconnected local streets,
  // and build regional simulation ledgers before rendering and scattering vegetation.
  const simulationClock = createSimulationClock({ startHour: 7.5, secondsPerSimHour: 25 });
  let urbanLayout = generateUrbanLayout(
    populationZonesData,
    terrain,
    spatialPlanner,
    roadNetwork,
    buildingLayout.registry,
    options.growthStage || populationZonesData.defaultGrowthStage || 'town'
  );
  let connectivity = auditAndAutoLinkConnectivity(urbanLayout, roadNetwork, terrain);
  let infrastructure = buildInfrastructureRegistry(buildingLayout.registry, urbanLayout, roadNetwork);
  let populationLedger = buildPopulationLedger(buildingLayout.registry, urbanLayout, roadNetwork, infrastructure);
  let roadGraphRouter = buildRoadGraphRouter(roadNetwork, populationLedger, urbanLayout);

  let urbanScene = buildUrbanSceneGroup(urbanLayout, terrain, { maxAnisotropy, isSoftwareGl });
  const urbanBuildingMap = new Map(urbanLayout.buildings.map((b) => [b.id, b]));
  scene.add(urbanScene.group);

  const env = setupSlateIslandEnvironment(
    scene,
    renderer,
    terrain,
    isSoftwareGl,
    buildingLayout.treeExclusionPads,
    (x, z) =>
      spatialPlanner.isTreeBlocked(x, z, buildingLayout.treeExclusionPads, buildingLayout.accessDrives) ||
      urbanLayout.isUrbanTreeBlocked(x, z)
  );

  const buildings = buildSlateIslandBuildings(buildingLayout, {
    maxAnisotropy,
    isSoftwareGl,
  });
  scene.add(buildings.group);

  // Guard against duplicate transportation group before adding prebuilt 25-mesh road network + hierarchy + driveways
  const staleTransport = scene.getObjectByName('SlateTransportation');
  if (staleTransport) scene.remove(staleTransport);
  const transportation = buildSlateTransportation(roadsGltf, roadRegistryData, terrain, {
    isSoftwareGl,
    maxAnisotropy,
    junctionAprons: spatialPlanner.junctionAprons,
    accessDrives: buildingLayout.accessDrives,
    roadNetwork,
  });

  // Mount environmental traffic simulations directly inside SlateTransportation
  const roadTraffic = buildRoadTraffic(roadRegistryData, terrain, {
    isSoftwareGl,
    fleet: options.roadFleet,
    roadNetwork,
    router: roadGraphRouter,
    clockState: simulationClock.getState(),
  });
  const maritimeTraffic = buildMaritimeTraffic(maritimeRoutesData, terrain, {
    isSoftwareGl,
    fleet: options.maritimeFleet,
  });
  transportation.group.add(roadTraffic.group);
  transportation.group.add(maritimeTraffic.group);
  scene.add(transportation.group);

  const camCtrl = createSlateIslandCameraController({
    camera,
    domElement: canvas,
    focusTarget: mount,
    terrain,
    isSoftwareGl,
  });

  const selectionSystem = createSelectionSystem({
    scene,
    camera,
    domElement: canvas,
    camCtrl,
    terrain,
    landmarkRegistry: buildingLayout.registry,
    buildingsGroup: buildings.group,
    urbanLayout,
    urbanScene,
    populationLedger,
    infrastructure,
    connectivity,
    roadNetwork,
    transportation,
    roadTraffic,
    maritimeTraffic,
  });

  if (!isSoftwareGl && typeof renderer.compile === 'function') {
    renderer.compile(scene, camera);
  }

  let disposed = false;
  let frameId = 0;
  let running = false;
  let trafficPaused = false;
  let isIntersecting = true;
  let lastTime = performance.now();
  let frameCount = 0;

  const afterDraw = (cb) => {
    const gl = renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed || !running) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  };

  const renderFrame = (now) => {
    if (disposed || !running) return;
    if (!isIntersecting || !isElementChainVisible(cameraEl)) {
      stopLoop();
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    camCtrl.update(dt);
    ocean.update(dt);
    urbanScene.updateLod(camera);
    if (!trafficPaused) {
      const clockState = simulationClock.update(dt);
      roadTraffic.update(dt, camera, clockState);
      maritimeTraffic.update(dt, camera, clockState);
    }
    selectionSystem.update();

    renderer.render(scene, camera);
    frameCount++;

    if (isSoftwareGl) {
      afterDraw(() => renderFrame(performance.now()));
    } else {
      frameId = window.requestAnimationFrame(renderFrame);
    }
  };

  const startLoop = () => {
    if (disposed || running) return;
    if (!isIntersecting || !isElementChainVisible(cameraEl)) return;
    running = true;
    lastTime = performance.now();
    frameId = window.requestAnimationFrame(renderFrame);
  };

  const stopLoop = () => {
    if (!running) return;
    running = false;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    frameId = 0;
  };

  const syncVisibility = () => {
    if (disposed) return;
    if (isIntersecting && isElementChainVisible(cameraEl)) {
      resize();
      startLoop();
    } else {
      stopLoop();
    }
  };

  const resize = () => {
    if (disposed) return;
    const w = Math.max(2, cameraEl.clientWidth || 0);
    const h = Math.max(2, cameraEl.clientHeight || 0);
    if (w < 2 || h < 2) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const resizeObserver = new ResizeObserver(() => {
    resize();
    syncVisibility();
  });
  resizeObserver.observe(cameraEl);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isIntersecting = entry ? entry.isIntersecting : true;
      syncVisibility();
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(cameraEl);

  const mutationObservers = [];
  try {
    let win = window;
    while (win && win.frameElement) {
      const fe = win.frameElement;
      const mo = new MutationObserver(syncVisibility);
      mo.observe(fe, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
      mutationObservers.push(mo);
      if (fe.parentElement) {
        const pmo = new MutationObserver(syncVisibility);
        pmo.observe(fe.parentElement, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
        mutationObservers.push(pmo);
      }
      win = win.parent !== win ? win.parent : null;
    }
  } catch {
    // Ignore cross-origin parent restriction
  }

  const onVisibilityChange = () => syncVisibility();
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('resize', resize);

  const onContextLost = (ev) => {
    ev.preventDefault();
    stopLoop();
  };
  const onContextRestored = () => {
    syncVisibility();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  const controller = {
    version: '1.0.0',
    isSoftwareGl,
    terrain,
    scene,
    camera,
    renderer,
    buildings: buildings.registry,
    getBuildingById: (id) => buildings.getBuildingById(id),
    transportation: transportation.api,
    getTransportationObjectById: (id) => transportation.getObjectById(id),
    roadNetwork: {
      classes: roadNetwork.classes,
      connectionTypes: roadNetwork.connectionTypes,
      interchanges: roadNetwork.interchanges,
      viaducts: roadNetwork.viaducts,
      ramps: roadNetwork.ramps,
      roundabouts: roadNetwork.roundabouts,
      collectors: roadNetwork.collectors,
      frontageRoads: roadNetwork.frontageRoads,
      localRoads: roadNetwork.localRoads,
      connections: roadNetwork.connections,
      piers: roadNetwork.piers,
      getAuthorizedOutgoingEdges: roadNetwork.getAuthorizedOutgoingEdges,
      getStats: roadNetwork.getStats,
    },
    urban: {
      isSimulation: true,
      note: 'Derived procedural urban simulation (not live population telemetry).',
      get zones() { return urbanLayout.zoneSummaries; },
      get townCenters() { return urbanLayout.townCenters; },
      get blocks() { return urbanLayout.blocks; },
      get buildings() { return urbanLayout.buildings; },
      get parcels() { return urbanLayout.parcels; },
      get localStreets() { return urbanLayout.localStreets; },
      get culDeSacs() { return urbanLayout.culDeSacs; },
      get parks() { return urbanLayout.parks; },
      get publicSpaces() { return urbanLayout.publicSpaces; },
      get patternCounts() { return urbanLayout.patternCounts; },
      get populationModel() { return urbanLayout.populationModel; },
      getGrowthStage: () => urbanLayout.growthStage,
      setGrowthStage: (stage) => {
        if (!populationZonesData?.growthStages?.[stage]) return false;
        const wasVisible = urbanScene.isZoneOverlaysVisible();
        scene.remove(urbanScene.group);
        urbanScene.dispose();
        urbanLayout = generateUrbanLayout(
          populationZonesData,
          terrain,
          spatialPlanner,
          roadNetwork,
          buildingLayout.registry,
          stage
        );
        connectivity = auditAndAutoLinkConnectivity(urbanLayout, roadNetwork, terrain);
        infrastructure = buildInfrastructureRegistry(buildingLayout.registry, urbanLayout, roadNetwork);
        populationLedger = buildPopulationLedger(buildingLayout.registry, urbanLayout, roadNetwork, infrastructure);
        roadGraphRouter = buildRoadGraphRouter(roadNetwork, populationLedger, urbanLayout);
        urbanScene = buildUrbanSceneGroup(urbanLayout, terrain, { maxAnisotropy, isSoftwareGl });
        urbanScene.setZoneOverlaysVisible(wasVisible);
        urbanBuildingMap.clear();
        for (const b of urbanLayout.buildings) urbanBuildingMap.set(b.id, b);
        scene.add(urbanScene.group);
        selectionSystem.refreshUrbanData({
          urbanLayout,
          urbanScene,
          populationLedger,
          infrastructure,
          connectivity,
        });
        return urbanLayout.getStats();
      },
      setZoneOverlaysVisible: (flag) => urbanScene.setZoneOverlaysVisible(flag),
      isZoneOverlaysVisible: () => urbanScene.isZoneOverlaysVisible(),
      getBuildingById: (id) => urbanBuildingMap.get(id) || null,
      getStats: () => ({ ...urbanLayout.getStats(), chunkCount: urbanScene.chunkCount, lodMode: urbanScene.lodMode, overlaysVisible: urbanScene.isZoneOverlaysVisible() }),
    },
    clock: {
      isSimulation: true,
      getState: () => simulationClock.getState(),
      setHour: (h) => {
        const st = simulationClock.setHour(h);
        roadTraffic.setClockState(st);
        return st;
      },
      setPeriod: (name) => {
        const st = simulationClock.setPeriod(name);
        roadTraffic.setClockState(st);
        return st;
      },
      setSpeed: (secPerSimHour) => simulationClock.setSpeed(secPerSimHour),
      pause: () => simulationClock.pause(),
      resume: () => simulationClock.resume(),
      subscribe: (cb) => simulationClock.subscribe(cb),
    },
    population: {
      isSimulation: true,
      getSummary: () => populationLedger.getSummary(),
      getBuildingProfile: (id) => populationLedger.getBuildingProfile(id),
      getByDepartment: (dept) => populationLedger.getByDepartment(dept),
      getByLandUse: (use) => populationLedger.getByLandUse(use),
      getTransitCoverage: () => populationLedger.getTransitCoverage(),
    },
    infrastructure: {
      isSimulation: true,
      get categories() { return infrastructure.categories; },
      getAll: () => infrastructure.getAll(),
      getByCategory: (cat) => infrastructure.getByCategory(cat),
      getSummary: () => infrastructure.getSummary(),
      getNearestStop: (x, z) => infrastructure.getNearestStop(x, z),
    },
    connectivity: {
      isSimulation: true,
      getAuditReport: () => connectivity.getAuditReport(),
      getAutoConnectors: () => connectivity.getAutoConnectors(),
      getShortestRoute: (fromId, toId) => roadGraphRouter.getShortestRoute(fromId, toId),
    },
    trips: {
      isSimulation: true,
      getDailySummary: () => roadGraphRouter.getDailySummary(),
      getActiveTrips: () => roadTraffic.getActiveTrips(),
      getTripsByType: (type) => roadTraffic.getTripsByType(type),
      setMaxActiveVehicles: (n) => roadTraffic.setMaxActiveVehicles(n),
    },
    spatialPlanner: {
      rules: spatialPlanner.rules,
      junctionAprons: spatialPlanner.junctionAprons,
      accessDrives: buildingLayout.accessDrives,
      auditReport: buildingLayout.spatialAudit,
      validatePlacement: spatialPlanner.validatePlacement,
      isTreeBlocked: (x, z) =>
        spatialPlanner.isTreeBlocked(x, z, buildingLayout.treeExclusionPads, buildingLayout.accessDrives) ||
        urbanLayout.isUrbanTreeBlocked(x, z),
    },
    traffic: {
      isSimulation: true,
      note: 'Environmental traffic simulation only (not operational Slate data).',
      road: {
        stats: roadTraffic.stats,
        getVehicleById: roadTraffic.getVehicleById,
        getVehicleTrip: roadTraffic.getVehicleTrip,
        getActiveTrips: roadTraffic.getActiveTrips,
        getTripsByType: roadTraffic.getTripsByType,
        setMaxActiveVehicles: roadTraffic.setMaxActiveVehicles,
        setVehicleVisible: roadTraffic.setVehicleVisible,
        setAllVisible: roadTraffic.setAllVisible,
        exportMetadata: roadTraffic.exportMetadata,
      },
      maritime: {
        stats: maritimeTraffic.stats,
        routes: maritimeTraffic.routes,
        getVesselById: maritimeTraffic.getVesselById,
        getVesselJourney: maritimeTraffic.getVesselJourney,
        getJourneysByPurpose: maritimeTraffic.getJourneysByPurpose,
        setVesselVisible: maritimeTraffic.setVesselVisible,
        setAllVisible: maritimeTraffic.setAllVisible,
        exportMetadata: maritimeTraffic.exportMetadata,
      },
      setPaused: (flag) => { trafficPaused = Boolean(flag); },
      isPaused: () => trafficPaused,
      exportAll: () => ({
        isSimulation: true,
        vehicles: roadTraffic.exportMetadata(),
        vessels: maritimeTraffic.exportMetadata(),
      }),
    },
    selection: {
      getCurrent: () => selectionSystem.getCurrent(),
      selectById: (id) => selectionSystem.selectById(id),
      clear: () => selectionSystem.clear(),
      focus: () => selectionSystem.focus(),
      openApplication: () => selectionSystem.openApplication(),
      subscribe: (cb) => selectionSystem.subscribe(cb),
      getRegistry: () => selectionSystem.getRegistry(),
      getByCategory: (cat) => selectionSystem.getByCategory(cat),
      getAppMappings: () => selectionSystem.getAppMappings(),
      getKnownDefects: () => selectionSystem.getKnownDefects(),
      getStats: () => selectionSystem.getStats(),
    },
    resetCamera: (instant = false) => camCtrl.resetView(instant),
    focusViewport: () => camCtrl.focus(),
    resize,
    pause: stopLoop,
    resume: startLoop,
    getStats() {
      return {
        ready: !disposed,
        running,
        frameCount,
        isSoftwareGl,
        sourceWidth: islandData.width,
        sourceHeight: islandData.height,
        bitDepth: islandData.bitDepth,
        minRaw: islandData.minRaw,
        maxRaw: islandData.maxRaw,
        minElevationM: islandData.minElevationM,
        maxElevationM: islandData.maxElevationM,
        meshSegmentsX: terrain.segmentsX,
        meshSegmentsZ: terrain.segmentsZ,
        vertexCount: terrain.geometry.attributes.position.count,
        triangleCount: terrain.geometry.index ? terrain.geometry.index.count / 3 : 0,
        worldWidth: terrain.worldWidth,
        worldDepth: terrain.worldDepth,
        maxElevationWorld: terrain.maxElevationWorld,
        treeCount: env.treeCount,
        coniferCount: env.coniferCount,
        broadleafCount: env.broadleafCount,
        centerCount: buildings.stats.centerCount,
        buildingCount: buildings.stats.buildingCount,
        totalStructures: buildings.stats.totalStructures,
        adjustedStructures: buildings.stats.adjustedCount,
        accessDriveCount: transportation.stats.accessDriveCount,
        junctionCount: transportation.stats.junctionCount,
        spatialCorrectedConflicts: buildingLayout.spatialAudit?.correctedCount ?? 0,
        spatialUnresolvedConflicts: buildingLayout.spatialAudit?.unresolvedCount ?? 0,
        hvacInstanceCount: buildings.stats.hvacInstanceCount,
        lampInstanceCount: buildings.stats.lampInstanceCount,
        buildingWaterHits: buildings.stats.waterHits,
        buildingOverlaps: buildings.stats.remainingOverlaps,
        roadCount: transportation.stats.roadCount,
        bridgeCount: transportation.stats.bridgeCount,
        transportationMeshCount: transportation.stats.totalMeshes,
        interchangeCount: roadNetwork.interchanges.length,
        viaductCount: roadNetwork.viaducts.length,
        rampCount: roadNetwork.ramps.length,
        roundaboutCount: roadNetwork.roundabouts.length,
        collectorCount: roadNetwork.collectors.length,
        frontageCount: roadNetwork.frontageRoads.length,
        localRoadCount: roadNetwork.localRoads.length,
        pierCount: roadNetwork.piers.length,
        authorizedConnectionCount: roadNetwork.connections.filter((c) => c.authorized).length,
        blockedCrossingCount: roadNetwork.connections.filter((c) => !c.authorized).length,
        authorizedTransitions: roadTraffic.stats.authorizedTransitions,
        minBridgeBottomClearance: transportation.stats.minBridgeBottomClearance,
        maxAvgRoadAdjustment: transportation.stats.maxAvgRoadAdjustment,
        roadTrafficCount: roadTraffic.stats.totalVehicles,
        maritimeTrafficCount: maritimeTraffic.stats.totalVessels,
        totalTrafficCount: roadTraffic.stats.totalVehicles + maritimeTraffic.stats.totalVessels,
        maritimeRouteCount: maritimeTraffic.stats.routeCount,
        urbanGrowthStage: urbanLayout.growthStage,
        urbanZoneCount: urbanLayout.zones.length,
        urbanBlockCount: urbanLayout.blocks.length,
        urbanBuildingCount: urbanLayout.buildings.length,
        urbanParcelCount: urbanLayout.parcels.length,
        urbanParkCount: urbanLayout.parks.length,
        urbanPublicSpaceCount: urbanLayout.publicSpaces.length,
        urbanLocalStreetCount: urbanLayout.localStreets.length,
        urbanCulDeSacCount: urbanLayout.culDeSacs.length,
        urbanDerivedPopulation: urbanLayout.getStats().derivedPopulation,
        urbanDailyTripDemand: urbanLayout.populationModel?.estimatedDailyTrips ?? 0,
        urbanCivicFacilities: urbanLayout.populationModel?.civicFacilities ?? { schools: 0, hospitalsAndClinics: 0 },
        simTime: simulationClock.getState().formattedTime,
        simPeriod: simulationClock.getState().period,
        activeRoadVehicles: roadTraffic.stats.activeCount,
        roadVehiclePoolSize: roadTraffic.stats.poolSize,
        autoLinkedStreetCount: connectivity.report.autoLinkedCount,
        infrastructureRecordCount: infrastructure.records.length,
        totalResidentialCapacity: populationLedger.getSummary().totalResidentialCapacity,
        totalEmploymentCapacity: populationLedger.getSummary().totalEmploymentCapacity,
        selectableObjectCount: selectionSystem.getStats().totalSelectableObjects,
        selectedObjectId: selectionSystem.getStats().selectedId,
        trafficPaused,
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        cameraPosition: camera.position.toArray(),
        cameraTarget: camCtrl.controls.target.toArray(),
      };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      mutationObservers.forEach((mo) => mo.disconnect());
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      selectionSystem.dispose();
      camCtrl.dispose();
      simulationClock.dispose();
      roadTraffic.dispose();
      maritimeTraffic.dispose();
      transportation.dispose();
      urbanScene.dispose();
      buildings.dispose();
      env.dispose();
      terrain.geometry.dispose();
      terrainMatBundle.material.dispose();
      terrainMatBundle.textures.forEach((t) => t.dispose());
      ocean.geometries.forEach((g) => g.dispose());
      ocean.materials.forEach((m) => m.dispose());
      ocean.textures.forEach((t) => t.dispose());
      renderer.dispose();
      mount.remove();
      if (window.__slateIslandController === controller) {
        delete window.__slateIslandController;
      }
      if (window.__slateIsland === controller) {
        delete window.__slateIsland;
      }
    },
  };

  window.__slateIslandController = controller;
  window.__slateIsland = controller;

  window.addEventListener('beforeunload', () => controller.dispose(), { once: true });

  // Render first frame synchronously if visible so initial paint never flashes empty background
  if (isElementChainVisible(cameraEl)) {
    renderer.render(scene, camera);
    frameCount++;
    startLoop();
  }

  return controller;
}

// Auto-mount cleanly inside Slate Vision iframe when DOM is ready
const autoBoot = () => {
  if (!document.getElementById('camera')) return;
  mountSlateIslandViewport().catch((err) => {
    console.error('[SlateIsland] Initialization failed:', err);
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', autoBoot, { once: true });
} else {
  autoBoot();
}
