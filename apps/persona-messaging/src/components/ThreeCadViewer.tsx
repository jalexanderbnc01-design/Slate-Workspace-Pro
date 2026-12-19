import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Play, Pause, Eye, Grid, Maximize2, RotateCcw, Box, Layers, Zap } from 'lucide-react';

interface ThreeCadViewerProps {
  modelPreset?: 'MODULAR_HABITAT' | 'GEODESIC_DOME' | 'CYBER_BRIDGE' | 'PARAMETRIC_FACADE' | 'NEURAL_CIRCUIT' | 'URBAN_GRID' | 'APPLE_GLASS';
  height?: string;
  interactive?: boolean;
  className?: string;
}

export const ThreeCadViewer: React.FC<ThreeCadViewerProps> = ({
  modelPreset = 'MODULAR_HABITAT',
  height = '320px',
  interactive = true,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [wireframe, setWireframe] = useState(false);
  const [isRotating, setIsRotating] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [explodedView, setExplodedView] = useState(false);
  const [activePreset, setActivePreset] = useState(modelPreset);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const gridHelperRef = useRef<THREE.GridHelper | null>(null);

  useEffect(() => {
    setActivePreset(modelPreset);
  }, [modelPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Dimensions
    const width = container.clientWidth || 600;
    const heightPx = container.clientHeight || 320;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0d14);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / heightPx, 0.1, 1000);
    camera.position.set(12, 12, 16);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, heightPx);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // Clear previous children
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = isRotating;
    controls.autoRotateSpeed = 1.8;
    controls.enabled = interactive;
    controlsRef.current = controls;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 1.2);
    dirLight1.position.set(20, 30, 20);
    dirLight1.castShadow = true;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x10b981, 0.8);
    dirLight2.position.set(-20, -10, -20);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xf59e0b, 1.5, 30);
    pointLight.position.set(0, 5, 0);
    scene.add(pointLight);

    // Grid Helper
    const gridHelper = new THREE.GridHelper(30, 30, 0x0ea5e9, 0x1e293b);
    gridHelper.position.y = -2;
    gridHelper.visible = showGrid;
    scene.add(gridHelper);
    gridHelperRef.current = gridHelper;

    // Build Model Group
    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    buildGeometryForPreset(activePreset, modelGroup, wireframe, explodedView);

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (controlsRef.current) {
        controlsRef.current.autoRotate = isRotating;
        controlsRef.current.update();
      }
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    // Resize Handler
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.dispose();
      }
    };
  }, [activePreset]);

  // Handle live toggle updates without rebuilding whole canvas
  useEffect(() => {
    if (gridHelperRef.current) {
      gridHelperRef.current.visible = showGrid;
    }
    if (controlsRef.current) {
      controlsRef.current.autoRotate = isRotating;
    }
  }, [showGrid, isRotating]);

  useEffect(() => {
    if (modelGroupRef.current) {
      buildGeometryForPreset(activePreset, modelGroupRef.current, wireframe, explodedView);
    }
  }, [wireframe, explodedView, activePreset]);

  const handleResetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(12, 12, 16);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className={`relative bg-slate-950 border border-slate-800 rounded-[10px] overflow-hidden group ${className}`}>
      {/* 3D Canvas Mount Point */}
      <div ref={mountRef} style={{ height }} className="w-full cursor-grab active:cursor-grabbing" />

      {/* Top HUD Overlay */}
      <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
        <div className="flex items-center space-x-2 bg-slate-900/90 backdrop-blur border border-cyan-500/30 px-2.5 py-1 rounded-[6px] text-xs font-mono text-cyan-300 pointer-events-auto">
          <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span className="font-bold tracking-wider">{activePreset}</span>
          <span className="text-slate-500">|</span>
          <span className="text-emerald-400">3D CAD REALTIME</span>
        </div>

        <div className="flex items-center space-x-1.5 bg-slate-900/90 backdrop-blur border border-slate-700/80 p-1 rounded-[6px] pointer-events-auto">
          <button
            onClick={() => setWireframe(!wireframe)}
            title="Toggle Wireframe Mode"
            className={`p-1.5 rounded-[6px] text-xs font-mono transition ${
              wireframe ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setShowGrid(!showGrid)}
            title="Toggle Axis Grid"
            className={`p-1.5 rounded-[6px] text-xs font-mono transition ${
              showGrid ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setExplodedView(!explodedView)}
            title="Toggle Exploded View"
            className={`p-1.5 rounded-[6px] text-xs font-mono transition ${
              explodedView ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsRotating(!isRotating)}
            title={isRotating ? 'Pause Orbit Rotation' : 'Start Orbit Rotation'}
            className="p-1.5 rounded-[6px] text-xs text-slate-400 hover:text-slate-200 transition"
          >
            {isRotating ? <Pause className="w-3.5 h-3.5 text-cyan-400" /> : <Play className="w-3.5 h-3.5 text-slate-400" />}
          </button>

          <button
            onClick={handleResetCamera}
            title="Reset Viewport Camera"
            className="p-1.5 rounded-[6px] text-xs text-slate-400 hover:text-slate-200 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Preset Selector Bar */}
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] font-mono text-slate-400 pointer-events-none">
        <div className="flex items-center space-x-1.5 bg-slate-900/90 backdrop-blur border border-slate-800 p-1 rounded-[6px] pointer-events-auto">
          {(['MODULAR_HABITAT', 'GEODESIC_DOME', 'CYBER_BRIDGE', 'PARAMETRIC_FACADE', 'NEURAL_CIRCUIT', 'URBAN_GRID', 'APPLE_GLASS'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setActivePreset(p)}
              className={`px-2 py-0.5 rounded-[6px] transition ${
                activePreset === p
                  ? 'bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/40'
                  : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              {p.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="hidden sm:flex items-center space-x-2 bg-slate-900/80 px-2 py-1 rounded-[6px] border border-slate-800">
          <span className="text-slate-500">ZOOM: SCROLL</span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-500">ORBIT: DRAG</span>
        </div>
      </div>
    </div>
  );
};

// Helper function to procedurally build 3D geometry for different CAD presets
function buildGeometryForPreset(
  preset: string,
  group: THREE.Group,
  wireframe: boolean,
  exploded: boolean
) {
  // Clear group
  while (group.children.length > 0) {
    const obj = group.children[0];
    group.remove(obj);
  }

  const expOffset = exploded ? 2.2 : 0;

  if (preset === 'MODULAR_HABITAT') {
    // Interlocking ParametricLiving Cells
    const matOuter = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      wireframe,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0.85,
    });
    const matInner = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      wireframe,
      roughness: 0.4,
    });
    const matCore = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      wireframe,
      emissive: 0x7c2d12,
    });

    // Central core pillar
    const coreGeo = new THREE.CylinderGeometry(0.8, 0.8, 10, 16);
    const coreMesh = new THREE.Mesh(coreGeo, matCore);
    group.add(coreMesh);

    // 4 Modular ring cells
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const radius = 4 + expOffset;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = (i % 3) * 2.5 - 2.5;

      const cellGroup = new THREE.Group();
      cellGroup.position.set(x, y, z);
      cellGroup.rotation.y = -angle;

      const boxGeo = new THREE.BoxGeometry(2.8, 2.2, 3.5);
      const cellMesh = new THREE.Mesh(boxGeo, matOuter);
      cellGroup.add(cellMesh);

      const winGeo = new THREE.BoxGeometry(2.2, 1.6, 3.7);
      const winMesh = new THREE.Mesh(winGeo, matInner);
      cellGroup.add(winMesh);

      group.add(cellGroup);
    }
  } else if (preset === 'GEODESIC_DOME') {
    // Geodesic Dome
    const matDome = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      wireframe: true,
      metalness: 0.9,
      roughness: 0.1,
    });
    const matGlass = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.4,
      roughness: 0.1,
    });

    const geo = new THREE.IcosahedronGeometry(5.5, 2);
    const domeMesh = new THREE.Mesh(geo, matDome);
    group.add(domeMesh);

    const glassMesh = new THREE.Mesh(geo, matGlass);
    glassMesh.scale.set(0.98, 0.98, 0.98);
    group.add(glassMesh);

    if (exploded) {
      domeMesh.scale.set(1.3, 1.3, 1.3);
    }
  } else if (preset === 'CYBER_BRIDGE') {
    // Cable-Stayed Suspension Cyber Bridge
    const matPillar = new THREE.MeshStandardMaterial({ color: 0x334155, wireframe });
    const matDeck = new THREE.MeshStandardMaterial({ color: 0x0284c7, wireframe });
    const matCables = new THREE.LineBasicMaterial({ color: 0x38bdf8 });

    // Deck
    const deckGeo = new THREE.BoxGeometry(1.8, 0.4, 20);
    const deck = new THREE.Mesh(deckGeo, matDeck);
    deck.position.y = 0;
    group.add(deck);

    // Towers
    [-5, 5].forEach((zPos) => {
      const towerGroup = new THREE.Group();
      towerGroup.position.set(0, expOffset, zPos);

      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 9, 8), matPillar);
      p1.position.x = -1.2;
      p1.position.y = 3.5;
      towerGroup.add(p1);

      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 9, 8), matPillar);
      p2.position.x = 1.2;
      p2.position.y = 3.5;
      towerGroup.add(p2);

      // Cable lines
      for (let i = -7; i <= 7; i += 2) {
        const points = [];
        points.push(new THREE.Vector3(0, 7, zPos));
        points.push(new THREE.Vector3(0, 0, zPos + i));
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const cable = new THREE.Line(lineGeo, matCables);
        group.add(cable);
      }

      group.add(towerGroup);
    });
  } else if (preset === 'PARAMETRIC_FACADE') {
    // Wave Facade
    const matLouvers = new THREE.MeshStandardMaterial({ color: 0x34d399, wireframe, metalness: 0.7 });
    for (let x = -5; x <= 5; x += 1.2) {
      for (let y = -4; y <= 4; y += 1.2) {
        const wave = Math.sin(x * 0.5 + y * 0.5) * 1.5;
        const geo = new THREE.BoxGeometry(0.9, 0.9, 0.2 + expOffset);
        const mesh = new THREE.Mesh(geo, matLouvers);
        mesh.position.set(x, y, wave);
        mesh.rotation.x = wave * 0.3;
        mesh.rotation.y = wave * 0.4;
        group.add(mesh);
      }
    }
  } else if (preset === 'NEURAL_CIRCUIT') {
    // Circuit Matrix
    const matNodes = new THREE.MeshStandardMaterial({ color: 0xf59e0b, wireframe });
    const matTraces = new THREE.LineBasicMaterial({ color: 0x10b981 });

    const nodesPos: THREE.Vector3[] = [];
    for (let i = 0; i < 24; i++) {
      const pos = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 10
      );
      nodesPos.push(pos);

      const nodeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 12), matNodes);
      nodeMesh.position.copy(pos);
      group.add(nodeMesh);
    }

    // Connect close nodes
    for (let i = 0; i < nodesPos.length; i++) {
      for (let j = i + 1; j < nodesPos.length; j++) {
        if (nodesPos[i].distanceTo(nodesPos[j]) < 4.5) {
          const lineGeo = new THREE.BufferGeometry().setFromPoints([nodesPos[i], nodesPos[j]]);
          const line = new THREE.Line(lineGeo, matTraces);
          group.add(line);
        }
      }
    }
  } else if (preset === 'APPLE_GLASS') {
    // Apple Glass Spatial Headset / AR Glasses CAD Assembly
    const matVisorGlass = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.05,
      metalness: 0.85,
      transparent: true,
      opacity: 0.82,
      wireframe,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    const matAluChassis = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.2,
      metalness: 0.95,
      wireframe,
    });

    const matLensGlowing = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x0284c7,
      emissiveIntensity: 0.6,
      wireframe,
    });

    const matStrap = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.6,
      wireframe,
    });

    const matHudNodes = new THREE.LineBasicMaterial({
      color: 0x00f0ff,
    });

    // 1. Curved Glass Shield Visor
    const visorGroup = new THREE.Group();
    visorGroup.position.z = exploded ? expOffset * 1.5 : 0;

    // Curved front glass ellipsoid segment
    const visorGeo = new THREE.CylinderGeometry(4.2, 4.0, 2.8, 32, 1, true, -Math.PI * 0.42, Math.PI * 0.84);
    const visorMesh = new THREE.Mesh(visorGeo, matVisorGlass);
    visorMesh.rotation.y = Math.PI / 2;
    visorGroup.add(visorMesh);

    // Front glass cap
    const capGeo = new THREE.SphereGeometry(4.1, 32, 16, 0, Math.PI, 0.4, 2.0);
    const capMesh = new THREE.Mesh(capGeo, matVisorGlass);
    capMesh.rotation.x = Math.PI / 2;
    capMesh.scale.set(1, 0.6, 0.45);
    capMesh.position.z = 0.5;
    visorGroup.add(capMesh);

    group.add(visorGroup);

    // 2. Aluminium Unibody Chassis
    const chassisGroup = new THREE.Group();

    // Metallic Rim Frame
    const rimGeo = new THREE.TorusGeometry(3.8, 0.22, 16, 48, Math.PI * 1.8);
    const rimMesh = new THREE.Mesh(rimGeo, matAluChassis);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.scale.set(1, 0.6, 0.7);
    chassisGroup.add(rimMesh);

    // Digital Crown Knob (top right)
    const crownGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.4, 16);
    const crownMesh = new THREE.Mesh(crownGeo, matAluChassis);
    crownMesh.position.set(2.8, 1.3, -0.2);
    crownMesh.rotation.z = -Math.PI / 4;
    chassisGroup.add(crownMesh);

    // Top Ventilation Grille
    const ventGeo = new THREE.BoxGeometry(3.2, 0.12, 0.6);
    const ventMesh = new THREE.Mesh(ventGeo, matAluChassis);
    ventMesh.position.set(0, 1.4, -0.2);
    chassisGroup.add(ventMesh);

    group.add(chassisGroup);

    // 3. Inner Dual Micro-OLED Optical Lenses
    const lensGroup = new THREE.Group();
    lensGroup.position.z = exploded ? -expOffset * 1.2 : 0;

    [-1.6, 1.6].forEach((xPos) => {
      // Micro-OLED Display Lens Ring
      const lensGeo = new THREE.CylinderGeometry(1.0, 1.0, 0.5, 24);
      const lensMesh = new THREE.Mesh(lensGeo, matLensGlowing);
      lensMesh.position.set(xPos, 0, -0.4);
      lensMesh.rotation.x = Math.PI / 2;
      lensGroup.add(lensMesh);

      // Camera Sensor Ring
      const camRingGeo = new THREE.TorusGeometry(1.15, 0.08, 12, 24);
      const camRingMesh = new THREE.Mesh(camRingGeo, matAluChassis);
      camRingMesh.position.set(xPos, 0, -0.2);
      lensGroup.add(camRingMesh);
    });

    group.add(lensGroup);

    // 4. Comfort Headband & Spatial Audio Pods
    const strapGroup = new THREE.Group();
    strapGroup.position.z = exploded ? -expOffset * 2.2 : 0;

    // Side Audio Pods
    [-4.1, 4.1].forEach((xPos) => {
      const podGeo = new THREE.BoxGeometry(0.5, 0.8, 1.8);
      const podMesh = new THREE.Mesh(podGeo, matAluChassis);
      podMesh.position.set(xPos, 0, -1.2);
      strapGroup.add(podMesh);
    });

    // Ribbed Audio Strap Ring
    const strapGeo = new THREE.TorusGeometry(4.2, 0.3, 16, 32, Math.PI * 1.1);
    const strapMesh = new THREE.Mesh(strapGeo, matStrap);
    strapMesh.position.set(0, 0, -2.8);
    strapMesh.rotation.x = Math.PI / 2;
    strapGroup.add(strapMesh);

    group.add(strapGroup);

    // 5. Projected AR Passthrough Spatial HUD Overlay
    const hudGroup = new THREE.Group();
    hudGroup.position.z = exploded ? expOffset * 3.2 : 2.8;

    // Projected Floating HUD Reticle Grid
    const ringPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const theta = (i / 32) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(theta) * 2.5, Math.sin(theta) * 1.2, 0));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    const ringLine = new THREE.Line(ringGeo, matHudNodes);
    hudGroup.add(ringLine);

    // Floating AR Spatial Node Dots
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const dotMesh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), matLensGlowing);
      dotMesh.position.set(Math.cos(ang) * 3.2, Math.sin(ang) * 1.6, (Math.sin(i) - 0.5) * 0.8);
      hudGroup.add(dotMesh);
    }

    group.add(hudGroup);
  } else {
    // URBAN_GRID
    const matBldg = new THREE.MeshStandardMaterial({ color: 0x0284c7, wireframe, roughness: 0.3 });
    for (let x = -4; x <= 4; x += 2) {
      for (let z = -4; z <= 4; z += 2) {
        const h = Math.abs(Math.sin(x * 3 + z * 5)) * 6 + 1.5;
        const bldgGeo = new THREE.BoxGeometry(1.5, h, 1.5);
        const mesh = new THREE.Mesh(bldgGeo, matBldg);
        mesh.position.set(x, h / 2 - 2 + (exploded ? (x + z) * 0.2 : 0), z);
        group.add(mesh);
      }
    }
  }
}
