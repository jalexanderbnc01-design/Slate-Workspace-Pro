/**
 * Slate Island Hierarchical Interchange, Viaduct, Ramp, Collector & Frontage 3D Builder.
 *
 * Renders every class of the hierarchical transportation network as independent,
 * named, selectable/editable Three.js objects inside `SlateTransportation/RoadInfrastructure`:
 *   - DividedHighwaysAndMedians (parallel carriageways + raised concrete median barriers)
 *   - Interchanges (CC directional, PM/PP diamond, LG trumpet, PK/BD/CM/RD roundabouts, SS loop)
 *   - ElevatedRampsAndViaducts (matching concrete decks, side parapets, grounded tapered piers)
 *   - CollectorAndFrontageNetwork (district collector loops, offset frontage roads, local spurs)
 */

import * as THREE from './vendor/three.module.js';

function createProceduralTexture(width, height, drawFn, maxAnisotropy = 4, repeatX = 1, repeatY = 1) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createRibbonGeometry(pts, width, uvRepeatLen = 0.85, yOffset = 0, closed = false) {
  const n = pts.length;
  if (n < 2) return null;
  const positions = new Float32Array(n * 2 * 3);
  const uvs = new Float32Array(n * 2 * 2);
  const indices = [];
  const hw = width * 0.5;
  let arcLen = 0;

  for (let i = 0; i < n; i++) {
    const p = pts[i];
    if (i > 0) arcLen += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);

    let dx = 0;
    let dz = 0;
    if (i === 0) {
      dx = closed ? pts[1].x - pts[n - 2].x : pts[1].x - p.x;
      dz = closed ? pts[1].z - pts[n - 2].z : pts[1].z - p.z;
    } else if (i === n - 1) {
      dx = closed ? pts[1].x - pts[n - 2].x : p.x - pts[i - 1].x;
      dz = closed ? pts[1].z - pts[n - 2].z : p.z - pts[i - 1].z;
    } else {
      dx = pts[i + 1].x - pts[i - 1].x;
      dz = pts[i + 1].z - pts[i - 1].z;
    }
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;

    const vi = i * 2 * 3;
    positions[vi] = p.x + nx * hw;
    positions[vi + 1] = p.y + yOffset;
    positions[vi + 2] = p.z + nz * hw;
    positions[vi + 3] = p.x - nx * hw;
    positions[vi + 4] = p.y + yOffset;
    positions[vi + 5] = p.z - nz * hw;

    const v = arcLen / Math.max(0.05, uvRepeatLen);
    const ui = i * 2 * 2;
    uvs[ui] = 0;
    uvs[ui + 1] = v;
    uvs[ui + 2] = 1;
    uvs[ui + 3] = v;

    if (i < n - 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds a solid extruded deck box ribbon (top surface + bottom soffit + vertical side cheeks)
 * so elevated viaducts and ramps read as realistic concrete bridge structures from all angles.
 */
function createDeckBoxGeometry(pts, width, thickness = 0.068, lateralOffset = 0, topLift = 0) {
  const n = pts.length;
  if (n < 2) return null;
  const hw = width * 0.5;
  // 4 verts per cross section: 0=topL, 1=topR, 2=botR, 3=botL
  const positions = new Float32Array(n * 4 * 3);
  const indices = [];

  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const prev = i > 0 ? pts[i - 1] : p;
    const next = i < n - 1 ? pts[i + 1] : p;
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;
    const cx = p.x + nx * lateralOffset;
    const cz = p.z + nz * lateralOffset;
    const ty = p.y + topLift;
    const by = ty - thickness;

    const vi = i * 4 * 3;
    positions[vi] = cx + nx * hw;
    positions[vi + 1] = ty;
    positions[vi + 2] = cz + nz * hw;
    positions[vi + 3] = cx - nx * hw;
    positions[vi + 4] = ty;
    positions[vi + 5] = cz - nz * hw;
    positions[vi + 6] = cx - nx * (hw * 0.92);
    positions[vi + 7] = by;
    positions[vi + 8] = cz - nz * (hw * 0.92);
    positions[vi + 9] = cx + nx * (hw * 0.92);
    positions[vi + 10] = by;
    positions[vi + 11] = cz + nz * (hw * 0.92);

    if (i < n - 1) {
      const a = i * 4;
      const b = (i + 1) * 4;
      // Top
      indices.push(a, b, a + 1, a + 1, b, b + 1);
      // Right side
      indices.push(a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
      // Bottom soffit
      indices.push(a + 2, b + 2, a + 3, a + 3, b + 2, b + 3);
      // Left side
      indices.push(a + 3, b + 3, a, a, b + 3, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function createHierarchyMaterials(maxAnisotropy = 4) {
  const highwayTex = createProceduralTexture(256, 256, (ctx, w, h) => {
    // Dark weathered divided highway asphalt with dual-lane white dashes + solid edge lines
    ctx.fillStyle = '#2d333b';
    ctx.fillRect(0, 0, w, h);
    // Subtle outer gravel/asphalt shoulders
    ctx.fillStyle = '#484f58';
    ctx.fillRect(0, 0, 22, h);
    ctx.fillRect(w - 22, 0, 22, h);
    // Center concrete median strip
    ctx.fillStyle = '#8b9198';
    ctx.fillRect(w * 0.43, 0, w * 0.14, h);
    ctx.fillStyle = '#c9b458';
    ctx.fillRect(w * 0.415, 0, 4, h);
    ctx.fillRect(w * 0.57, 0, 4, h);
    // Outer solid white lines
    ctx.fillStyle = '#dce1e6';
    ctx.fillRect(24, 0, 4, h);
    ctx.fillRect(w - 28, 0, 4, h);
    // Dashed lane dividers per carriageway
    for (let y = 12; y < h; y += 64) {
      ctx.fillRect(w * 0.25, y, 4, 34);
      ctx.fillRect(w * 0.74, y, 4, 34);
    }
  }, maxAnisotropy);

  const collectorTex = createProceduralTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#424852';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#5c636e';
    ctx.fillRect(0, 0, 10, h);
    ctx.fillRect(w - 10, 0, 10, h);
    ctx.fillStyle = '#cdd3da';
    ctx.fillRect(11, 0, 3, h);
    ctx.fillRect(w - 14, 0, 3, h);
    ctx.fillStyle = '#d3c27a';
    for (let y = 6; y < h; y += 36) {
      ctx.fillRect(w * 0.5 - 1.5, y, 3, 18);
    }
  }, maxAnisotropy);

  const rampTex = createProceduralTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#3b414a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#7b828b';
    ctx.fillRect(0, 0, 14, h);
    ctx.fillRect(w - 14, 0, 14, h);
    ctx.fillStyle = '#e0e5ea';
    ctx.fillRect(16, 0, 3, h);
    ctx.fillRect(w - 19, 0, 3, h);
  }, maxAnisotropy);

  const concreteTex = createProceduralTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#9aa1a8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8b9299';
    for (let y = 0; y < h; y += 32) ctx.fillRect(0, y, w, 2);
  }, maxAnisotropy);

  const highwayMat = new THREE.MeshStandardMaterial({
    name: 'SlateHighwayDividedAsphalt',
    color: highwayTex ? 0xffffff : 0x333942,
    map: highwayTex || null,
    roughness: 0.87,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -3,
  });

  const collectorMat = new THREE.MeshStandardMaterial({
    name: 'SlateCollectorAsphalt',
    color: collectorTex ? 0xffffff : 0x474e58,
    map: collectorTex || null,
    roughness: 0.90,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const localMat = new THREE.MeshStandardMaterial({
    name: 'SlateLocalFrontageAsphalt',
    color: 0x525964,
    roughness: 0.92,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });

  const rampAsphaltMat = new THREE.MeshStandardMaterial({
    name: 'SlateRampAsphalt',
    color: rampTex ? 0xffffff : 0x3f4650,
    map: rampTex || null,
    roughness: 0.86,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -4,
  });

  const concreteDeckMat = new THREE.MeshStandardMaterial({
    name: 'SlateViaductConcrete',
    color: concreteTex ? 0xffffff : 0x9aa1a8,
    map: concreteTex || null,
    roughness: 0.82,
    metalness: 0.05,
  });

  const medianBarrierMat = new THREE.MeshStandardMaterial({
    name: 'SlateConcreteMedianBarrier',
    color: 0xb2b8bf,
    roughness: 0.80,
    metalness: 0.05,
  });

  const roundaboutIslandMat = new THREE.MeshStandardMaterial({
    name: 'SlateRoundaboutIslandGrass',
    color: 0x56784f,
    roughness: 0.94,
    metalness: 0.0,
  });

  const textures = [highwayTex, collectorTex, rampTex, concreteTex].filter(Boolean);
  const materials = [
    highwayMat,
    collectorMat,
    localMat,
    rampAsphaltMat,
    concreteDeckMat,
    medianBarrierMat,
    roundaboutIslandMat,
  ];
  return {
    highwayMat,
    collectorMat,
    localMat,
    rampAsphaltMat,
    concreteDeckMat,
    medianBarrierMat,
    roundaboutIslandMat,
    textures,
    materials,
  };
}

/**
 * Builds all hierarchical transportation 3D structures and returns groups + disposal lists.
 */
export function buildHierarchicalInfrastructure(roadNetwork, terrain, { maxAnisotropy = 4, isSoftwareGl = false } = {}) {
  const matSet = createHierarchyMaterials(maxAnisotropy);
  const geometries = [];
  const registerGeo = (g) => { if (g) geometries.push(g); return g; };
  const meshRegistry = new Map();

  const dividedGroup = new THREE.Group();
  dividedGroup.name = 'DividedHighwaysAndMedians';

  const interchangesGroup = new THREE.Group();
  interchangesGroup.name = 'Interchanges';

  const elevatedGroup = new THREE.Group();
  elevatedGroup.name = 'ElevatedRampsAndViaducts';

  const localNetGroup = new THREE.Group();
  localNetGroup.name = 'CollectorAndFrontageNetwork';

  // 1. Divided Highway Overlays & Raised Concrete Center Median Barriers
  for (const hwy of roadNetwork.baseCorridors) {
    if (!hwy.divided) continue;
    const roadOverlayGeo = registerGeo(createRibbonGeometry(hwy.pts, hwy.width, 0.9, 0.012));
    if (roadOverlayGeo) {
      const m = new THREE.Mesh(roadOverlayGeo, matSet.highwayMat);
      m.name = `${hwy.id}_DividedCarriageway`;
      m.receiveShadow = !isSoftwareGl;
      m.renderOrder = 2;
      m.userData = { id: m.name, roadId: hwy.id, roadClass: 'highway', type: 'divided_carriageway', selectable: true, editable: true };
      dividedGroup.add(m);
      meshRegistry.set(m.name, m);
    }

    const medianGeo = registerGeo(createDeckBoxGeometry(hwy.pts, 0.036, 0.038, 0, 0.044));
    if (medianGeo) {
      const med = new THREE.Mesh(medianGeo, matSet.medianBarrierMat);
      med.name = `${hwy.id}_MedianBarrier`;
      med.castShadow = !isSoftwareGl;
      med.receiveShadow = !isSoftwareGl;
      med.renderOrder = 3;
      med.userData = { id: med.name, roadId: hwy.id, roadClass: 'highway', type: 'median_barrier', selectable: true, editable: true };
      dividedGroup.add(med);
      meshRegistry.set(med.name, med);
    }
  }

  // 2. Elevated Viaducts & Independent Curved Ramps (Matching concrete decks, parapets, medians)
  const addElevatedCorridor = (cor, isViaduct) => {
    const cGroup = new THREE.Group();
    cGroup.name = cor.id;
    cGroup.userData = {
      id: cor.id,
      roadClass: cor.roadClass,
      type: isViaduct ? 'viaduct' : 'ramp',
      interchangeId: cor.interchangeId || null,
      elevated: Boolean(cor.elevated),
      oneWay: Boolean(cor.oneWay),
      fromRoadId: cor.fromRoadId || null,
      toRoadId: cor.toRoadId || null,
      selectable: true,
      editable: true,
    };

    const topGeo = registerGeo(
      createRibbonGeometry(cor.pts, cor.width * 0.94, 0.72, 0.015)
    );
    if (topGeo) {
      const topMesh = new THREE.Mesh(topGeo, isViaduct && cor.divided ? matSet.highwayMat : matSet.rampAsphaltMat);
      topMesh.name = `${cor.id}_Surface`;
      topMesh.receiveShadow = !isSoftwareGl;
      topMesh.renderOrder = 4;
      cGroup.add(topMesh);
    }

    if (cor.elevated || cor.parapets) {
      const deckGeo = registerGeo(createDeckBoxGeometry(cor.pts, cor.width * 1.06, 0.072, 0, 0.012));
      if (deckGeo) {
        const deckMesh = new THREE.Mesh(deckGeo, matSet.concreteDeckMat);
        deckMesh.name = `${cor.id}_ConcreteDeck`;
        deckMesh.castShadow = !isSoftwareGl;
        deckMesh.receiveShadow = !isSoftwareGl;
        cGroup.add(deckMesh);
      }

      // Left & right concrete side parapets
      for (const side of [-1, 1]) {
        const pGeo = registerGeo(createDeckBoxGeometry(cor.pts, 0.018, 0.055, side * (cor.width * 0.50), 0.054));
        if (pGeo) {
          const pm = new THREE.Mesh(pGeo, matSet.medianBarrierMat);
          pm.name = `${cor.id}_Parapet_${side > 0 ? 'L' : 'R'}`;
          pm.castShadow = !isSoftwareGl;
          cGroup.add(pm);
        }
      }

      // Center median barrier on divided viaduct spans
      if (cor.divided) {
        const medGeo = registerGeo(createDeckBoxGeometry(cor.pts, 0.032, 0.048, 0, 0.054));
        if (medGeo) {
          const mm = new THREE.Mesh(medGeo, matSet.medianBarrierMat);
          mm.name = `${cor.id}_Median`;
          cGroup.add(mm);
        }
      }
    }

    elevatedGroup.add(cGroup);
    meshRegistry.set(cor.id, cGroup);
  };

  for (const v of roadNetwork.viaducts) addElevatedCorridor(v, true);
  for (const r of roadNetwork.ramps) addElevatedCorridor(r, false);

  // 3. Instanced Grounded Tapered Concrete Support Piers for all elevated decks & ramps
  const piers = roadNetwork.piers || [];
  let pierMesh = null;
  if (piers.length > 0) {
    const pierGeo = registerGeo(new THREE.CylinderGeometry(0.052, 0.068, 1.0, 10));
    pierMesh = new THREE.InstancedMesh(pierGeo, matSet.concreteDeckMat, piers.length);
    pierMesh.name = 'ElevatedViaductPiers';
    pierMesh.castShadow = !isSoftwareGl;
    pierMesh.receiveShadow = !isSoftwareGl;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < piers.length; i++) {
      const p = piers[i];
      dummy.position.set(p.x, p.bottomY + p.height * 0.5, p.z);
      dummy.scale.set(1, p.height, 1);
      dummy.rotation.set(0, Math.atan2(p.tx, p.tz), 0);
      dummy.updateMatrix();
      pierMesh.setMatrixAt(i, dummy.matrix);
    }
    pierMesh.instanceMatrix.needsUpdate = true;
    pierMesh.computeBoundingSphere();
    pierMesh.userData = { type: 'support_piers', count: piers.length };
    elevatedGroup.add(pierMesh);
  }

  // 4. Interchange Markers & Controlled Low-Speed Roundabouts
  const roundaboutsGroup = new THREE.Group();
  roundaboutsGroup.name = 'LocalRoundabouts';
  interchangesGroup.add(roundaboutsGroup);

  for (const ic of roadNetwork.interchanges) {
    if (ic.type === 'roundabout') continue;
    const ig = new THREE.Group();
    ig.name = ic.id;
    ig.position.set(ic.x, ic.y, ic.z);
    ig.userData = { ...ic, selectable: true, editable: true };
    interchangesGroup.add(ig);
    meshRegistry.set(ic.id, ig);
  }

  for (const rb of roadNetwork.roundabouts) {
    const rbGroup = new THREE.Group();
    rbGroup.name = rb.id;
    const gY = terrain.getElevationAt(rb.x, rb.z);

    // Asphalt annular ring
    const ringGeo = registerGeo(new THREE.RingGeometry(rb.innerRadius, rb.outerRadius, 32));
    ringGeo.rotateX(-Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, matSet.collectorMat);
    ringMesh.name = `${rb.id}_Ring`;
    ringMesh.position.set(rb.x, gY + 0.044, rb.z);
    ringMesh.receiveShadow = !isSoftwareGl;
    ringMesh.renderOrder = 3;
    rbGroup.add(ringMesh);

    // Outer concrete apron curb
    const curbGeo = registerGeo(new THREE.CylinderGeometry(rb.innerRadius + 0.02, rb.innerRadius + 0.035, 0.055, 28));
    const curbMesh = new THREE.Mesh(curbGeo, matSet.medianBarrierMat);
    curbMesh.name = `${rb.id}_Curb`;
    curbMesh.position.set(rb.x, gY + 0.042, rb.z);
    curbMesh.receiveShadow = !isSoftwareGl;
    rbGroup.add(curbMesh);

    // Landscaped green central island
    const islandGeo = registerGeo(new THREE.CylinderGeometry(rb.innerRadius - 0.015, rb.innerRadius - 0.01, 0.068, 24));
    const islandMesh = new THREE.Mesh(islandGeo, matSet.roundaboutIslandMat);
    islandMesh.name = `${rb.id}_Island`;
    islandMesh.position.set(rb.x, gY + 0.048, rb.z);
    islandMesh.receiveShadow = !isSoftwareGl;
    rbGroup.add(islandMesh);

    rbGroup.userData = { ...rb, type: 'roundabout', selectable: true, editable: true };
    roundaboutsGroup.add(rbGroup);
    meshRegistry.set(rb.id, rbGroup);
  }

  // 5. Collector Loops, Parallel Frontage Roads & Local Spurs
  const addFlatCorridor = (cor, mat, lift) => {
    const geo = registerGeo(createRibbonGeometry(cor.pts, cor.width, 0.65, lift, Boolean(cor.closed)));
    if (!geo) return;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = cor.id;
    mesh.receiveShadow = !isSoftwareGl;
    mesh.renderOrder = 2;
    mesh.userData = {
      id: cor.id,
      roadClass: cor.roadClass,
      label: cor.label,
      city: cor.city || null,
      parentRoadId: cor.parentRoadId || null,
      directBuildingAccess: true,
      selectable: true,
      editable: true,
    };
    localNetGroup.add(mesh);
    meshRegistry.set(cor.id, mesh);
  };

  for (const c of roadNetwork.collectors) addFlatCorridor(c, matSet.collectorMat, 0.008);
  for (const f of roadNetwork.frontageRoads) addFlatCorridor(f, matSet.localMat, 0.006);
  for (const l of roadNetwork.localRoads) addFlatCorridor(l, matSet.localMat, 0.005);

  return {
    dividedGroup,
    interchangesGroup,
    elevatedGroup,
    localNetGroup,
    meshRegistry,
    stats: {
      dividedHighwayCount: dividedGroup.children.filter((c) => c.name.endsWith('_DividedCarriageway')).length,
      medianBarrierCount: dividedGroup.children.filter((c) => c.name.endsWith('_MedianBarrier')).length,
      viaductCount: roadNetwork.viaducts.length,
      rampCount: roadNetwork.ramps.length,
      roundaboutCount: roadNetwork.roundabouts.length,
      collectorCount: roadNetwork.collectors.length,
      frontageCount: roadNetwork.frontageRoads.length,
      localRoadCount: roadNetwork.localRoads.length,
      pierCount: piers.length,
    },
    setVisible(flag) {
      dividedGroup.visible = flag;
      interchangesGroup.visible = flag;
      elevatedGroup.visible = flag;
      localNetGroup.visible = flag;
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      matSet.textures.forEach((t) => t.dispose());
      matSet.materials.forEach((m) => m.dispose());
      meshRegistry.clear();
      dividedGroup.clear();
      interchangesGroup.clear();
      elevatedGroup.clear();
      localNetGroup.clear();
    },
  };
}
