/**
 * Procedural multi-part architectural factories for Slate Island's 9 department center
 * plaza compounds and 32 designated buildings.
 *
 * Every assembly is pivoted at y = 0 (finished plaza / ground-floor deck) and includes
 * a deep textured masonry foundation skirt extending downward to `-foundationDepth`
 * so structures sit flush on sloped terrain with zero floating corners.
 *
 * Each builder returns { lod0, lod1, hvacAnchors, lampAnchors } and registers every
 * created BufferGeometry inside `geoTracker` for deterministic disposal.
 */

import * as THREE from './vendor/three.module.js';

function createGeoCache(geoTracker) {
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  unitBox.translate(0, 0.5, 0); // pivot at bottom-center
  geoTracker.push(unitBox);

  const unitCyl8 = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
  unitCyl8.translate(0, 0.5, 0);
  geoTracker.push(unitCyl8);

  const unitCyl12 = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
  unitCyl12.translate(0, 0.5, 0);
  geoTracker.push(unitCyl12);

  const unitCyl16 = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
  unitCyl16.translate(0, 0.5, 0);
  geoTracker.push(unitCyl16);

  const domeGeo = new THREE.SphereGeometry(0.5, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.5);
  geoTracker.push(domeGeo);

  const gableUnit = (() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0, 1);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5);
    geoTracker.push(g);
    return g;
  })();

  const hipUnit = (() => {
    const g = new THREE.ConeGeometry(0.7071, 1, 4);
    g.rotateY(Math.PI * 0.25);
    g.translate(0, 0.5, 0);
    geoTracker.push(g);
    return g;
  })();

  const sawtoothUnit = (() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(-0.5, 1);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5);
    geoTracker.push(g);
    return g;
  })();

  return { unitBox, unitCyl8, unitCyl12, unitCyl16, domeGeo, gableUnit, hipUnit, sawtoothUnit };
}

function addPart(parent, geo, mat, sx, sy, sz, x = 0, y = 0, z = 0, { cast = true, receive = true, rotY = 0, rotX = 0, rotZ = 0 } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  if (rotY) m.rotation.y = rotY;
  if (rotX) m.rotation.x = rotX;
  if (rotZ) m.rotation.z = rotZ;
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

function addFoundationSkirt(parent, geo, mats, w, d, depth, isSoftwareGl) {
  const cast = !isSoftwareGl;
  // Deep retaining masonry skirt running from y = 0 down to -depth
  const f = new THREE.Mesh(geo.unitBox, mats.foundation);
  f.scale.set(w, depth, d);
  f.position.set(0, -depth, 0);
  f.castShadow = false;
  f.receiveShadow = cast;
  parent.add(f);

  // Crisp water-table stone lip at y = 0
  const lip = new THREE.Mesh(geo.unitBox, mats.concreteLight);
  lip.scale.set(w + 0.04, 0.07, d + 0.04);
  lip.position.set(0, -0.02, 0);
  lip.castShadow = cast;
  lip.receiveShadow = cast;
  parent.add(lip);
}

function addEntrance(parent, geo, mats, accentMat, w, d, sideZ, scale = 1, isSoftwareGl = false) {
  const cast = !isSoftwareGl;
  const doorW = Math.min(w * 0.42, 0.36 * scale);
  const doorH = 0.24 * scale;
  const zSign = sideZ >= 0 ? 1 : -1;
  const faceZ = zSign * (d * 0.5 + 0.005);

  // Dark recessed doorway glazing
  addPart(parent, geo.unitBox, mats.entranceDark, doorW, doorH, 0.04, 0, 0.04, faceZ, { cast: false, receive: false });
  // Projecting entrance canopy with subtle district accent edge
  addPart(parent, geo.unitBox, mats.metalRoof, doorW + 0.16 * scale, 0.035 * scale, 0.16 * scale, 0, doorH + 0.045, faceZ + zSign * 0.07 * scale, { cast, receive: cast });
  addPart(parent, geo.unitBox, accentMat, doorW + 0.18 * scale, 0.02 * scale, 0.03, 0, doorH + 0.055, faceZ + zSign * 0.15 * scale, { cast: false, receive: false });
}

function addParapetRoof(parent, geo, mats, accentMat, w, d, yBase, h, isSoftwareGl, withAccentTrim = true) {
  const cast = !isSoftwareGl;
  // Slightly recessed membrane/slate roof deck
  addPart(parent, geo.unitBox, mats.slateRoof, w - 0.06, 0.04, d - 0.06, 0, yBase, 0, { cast: false, receive: cast });
  // Crisp perimeter parapet cornice
  addPart(parent, geo.unitBox, mats.limestone, w + 0.04, h, 0.045, 0, yBase, d * 0.5 - 0.015, { cast, receive: cast });
  addPart(parent, geo.unitBox, mats.limestone, w + 0.04, h, 0.045, 0, yBase, -d * 0.5 + 0.015, { cast, receive: cast });
  addPart(parent, geo.unitBox, mats.limestone, 0.045, h, d - 0.04, w * 0.5 - 0.015, yBase, 0, { cast, receive: cast });
  addPart(parent, geo.unitBox, mats.limestone, 0.045, h, d - 0.04, -w * 0.5 + 0.015, yBase, 0, { cast, receive: cast });
  if (withAccentTrim) {
    addPart(parent, geo.unitBox, accentMat, w + 0.055, 0.032, d + 0.055, 0, yBase - 0.018, 0, { cast: false, receive: cast });
  }
}

function addColonnade(parent, geo, mat, count, spanW, h, r, y, z, isSoftwareGl) {
  const cast = !isSoftwareGl;
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / (count - 1) - 0.5;
    addPart(parent, geo.unitCyl8, mat, r * 2, h, r * 2, t * spanW, y, z, { cast, receive: cast });
  }
}

function addSawtoothBay(parent, geo, roofMat, glassMat, w, d, yBase, h, bays, isSoftwareGl) {
  const cast = !isSoftwareGl;
  const bayW = w / bays;
  for (let i = 0; i < bays; i++) {
    const bx = -w * 0.5 + (i + 0.5) * bayW;
    addPart(parent, geo.sawtoothUnit, roofMat, bayW * 0.98, h, d * 0.96, bx, yBase, 0, { cast, receive: cast });
    addPart(parent, geo.unitBox, glassMat, 0.02, h * 0.72, d * 0.88, bx - bayW * 0.46, yBase + 0.02, 0, { cast: false, receive: false });
  }
}

function addPlazaBase(parent, geo, mats, accentBandMat, w, d, foundationDepth, isSoftwareGl) {
  const cast = !isSoftwareGl;
  addFoundationSkirt(parent, geo, mats, w, d, foundationDepth, isSoftwareGl);
  // Main stone paved plaza slab
  addPart(parent, geo.unitBox, mats.plazaPaving, w - 0.06, 0.08, d - 0.06, 0, 0.04, 0, { cast: false, receive: cast });
  // Subtle district-tinted courtyard border inlay
  addPart(parent, geo.unitBox, accentBandMat, w * 0.84, 0.022, d * 0.84, 0, 0.115, 0, { cast: false, receive: cast });
  addPart(parent, geo.unitBox, mats.plazaPaving, w * 0.76, 0.028, d * 0.76, 0, 0.122, 0, { cast: false, receive: cast });
  // Low perimeter corner hedge planters
  const hx = w * 0.41;
  const hz = d * 0.40;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(parent, geo.unitBox, mats.hedgeGreen, 0.24, 0.08, 0.18, sx * hx, 0.12, sz * hz, { cast: false, receive: cast });
    }
  }
}

function buildLod1Shell(geo, mats, accentMat, w, d, h, roofStyle, foundationDepth) {
  const g = new THREE.Group();
  const f = new THREE.Mesh(geo.unitBox, mats.foundation);
  f.scale.set(w, foundationDepth, d);
  f.position.set(0, -foundationDepth, 0);
  g.add(f);

  addPart(g, geo.unitBox, mats.limestone, w * 0.88, h, d * 0.84, 0, 0.04, 0, { cast: false, receive: false });
  addPart(g, geo.unitBox, accentMat, w * 0.90, 0.06, d * 0.86, 0, h * 0.92, 0, { cast: false, receive: false });

  if (roofStyle === 'dome') {
    addPart(g, geo.domeGeo, mats.copperDome, w * 0.46, h * 0.55, w * 0.46, 0, h, 0, { cast: false, receive: false });
  } else if (roofStyle === 'pitched') {
    addPart(g, geo.gableUnit, mats.slateRoof, w * 0.90, h * 0.38, d * 0.86, 0, h, 0, { cast: false, receive: false });
  } else if (roofStyle === 'tower') {
    addPart(g, geo.unitBox, mats.curtainGlass, w * 0.48, h * 0.72, d * 0.52, 0, h, 0, { cast: false, receive: false });
  } else {
    addPart(g, geo.unitBox, mats.slateRoof, w * 0.84, 0.08, d * 0.80, 0, h + 0.04, 0, { cast: false, receive: false });
  }
  return g;
}

/**
 * Factory initializer returning buildCenter() and buildBuilding() bound to shared geometries/materials.
 */
export function createBuildingFactory(matLib, geoTracker, isSoftwareGl) {
  const geo = createGeoCache(geoTracker);
  const mats = matLib.shared;
  const cast = !isSoftwareGl;

  function makeCompoundLampAnchors(w, d, y = 0.12) {
    const lx = w * 0.34;
    const lz = d * 0.39;
    return [
      [-lx, y, lz],
      [lx, y, lz],
      [-lx, y, -lz],
      [lx, y, -lz],
    ];
  }

  /**
   * Builds one of the 9 Department Center plaza centerpiece compounds.
   */
  function buildDepartmentCenter(entry) {
    const { district, footprint, foundationDepth } = entry;
    const w = footprint.width;
    const d = footprint.depth;
    const accent = matLib.getAccent(district);
    const band = matLib.getPlazaBand(district);

    const lod0 = new THREE.Group();
    lod0.name = `Center_${district}_LOD0`;
    addPlazaBase(lod0, geo, mats, band, w, d, foundationDepth, isSoftwareGl);

    const hvacAnchors = [];
    const lampAnchors = makeCompoundLampAnchors(w, d, 0.12);
    const deckY = 0.14;
    let lod1Roof = 'flat';
    let lod1H = 1.05;

    switch (district) {
      case 'CC': {
        // Grand civic capitol compound with domed rotunda, pedimented portico & flanking wings
        lod1Roof = 'dome';
        lod1H = 1.0;
        const cw = w * 0.40;
        const cd = d * 0.48;
        const wingW = w * 0.25;
        const wingD = d * 0.38;

        // Flanking wings
        for (const s of [-1, 1]) {
          addPart(lod0, geo.unitBox, mats.limestoneFacade, wingW, 0.56, wingD, s * (cw * 0.5 + wingW * 0.44), deckY, -0.06, { cast, receive: cast });
          addParapetRoof(lod0, geo, mats, accent, wingW, wingD, deckY + 0.56, 0.065, isSoftwareGl);
          hvacAnchors.push([s * (cw * 0.5 + wingW * 0.44), deckY + 0.60, -0.06, 0.12]);
        }
        // Central capitol block
        addPart(lod0, geo.unitBox, mats.limestoneFacade, cw, 0.78, cd, 0, deckY, -0.04, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, cw, cd, deckY + 0.78, 0.075, isSoftwareGl);
        // Front colonnaded portico + pediment
        addPart(lod0, geo.unitBox, mats.limestone, cw * 0.72, 0.07, 0.28, 0, deckY, cd * 0.5 + 0.08, { cast, receive: cast });
        addColonnade(lod0, geo, mats.limestone, 4, cw * 0.56, 0.54, 0.036, deckY + 0.07, cd * 0.5 + 0.17, isSoftwareGl);
        addPart(lod0, geo.unitBox, mats.limestone, cw * 0.74, 0.08, 0.26, 0, deckY + 0.61, cd * 0.5 + 0.08, { cast, receive: cast });
        addPart(lod0, geo.gableUnit, mats.limestone, cw * 0.76, 0.20, 0.28, 0, deckY + 0.69, cd * 0.5 + 0.08, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, cw * 0.78, 0.03, 0.04, 0, deckY + 0.68, cd * 0.5 + 0.21, { cast: false, receive: false });
        // Rotunda drum + copper/bronze dome + lantern cupola
        addPart(lod0, geo.unitCyl16, mats.limestone, cw * 0.68, 0.34, cw * 0.68, 0, deckY + 0.81, -0.04, { cast, receive: cast });
        addPart(lod0, geo.unitCyl16, accent, cw * 0.71, 0.04, cw * 0.71, 0, deckY + 1.13, -0.04, { cast: false, receive: false });
        addPart(lod0, geo.domeGeo, mats.copperDome, cw * 0.64, 0.56, cw * 0.64, 0, deckY + 1.15, -0.04, { cast, receive: cast });
        addPart(lod0, geo.unitCyl8, mats.limestone, 0.16, 0.18, 0.16, 0, deckY + 1.41, -0.04, { cast, receive: cast });
        addPart(lod0, geo.unitCyl8, mats.bronzeMetal, 0.04, 0.26, 0.04, 0, deckY + 1.56, -0.04, { cast: false, receive: false });
        break;
      }

      case 'PK': {
        // Academic library & university quad compound with gabled slate roofs & glass reading atrium
        lod1Roof = 'pitched';
        lod1H = 0.88;
        const cw = w * 0.42;
        const cd = d * 0.44;
        const wingW = w * 0.24;
        const wingD = d * 0.56;

        // Flanking brick university wings facing the quad
        for (const s of [-1, 1]) {
          const wx = s * (w * 0.32);
          addPart(lod0, geo.unitBox, mats.brickFacade, wingW, 0.54, wingD, wx, deckY, 0.06, { cast, receive: cast });
          addPart(lod0, geo.gableUnit, mats.slateRoof, wingW + 0.08, 0.24, wingD + 0.06, wx, deckY + 0.54, 0.06, { cast, receive: cast });
          addPart(lod0, geo.unitBox, accent, wingW + 0.09, 0.03, wingD + 0.06, wx, deckY + 0.53, 0.06, { cast: false, receive: false });
        }
        // Central grand library hall
        addPart(lod0, geo.unitBox, mats.limestoneFacade, cw, 0.72, cd, 0, deckY, -0.18, { cast, receive: cast });
        addPart(lod0, geo.gableUnit, mats.slateRoof, cw + 0.10, 0.30, cd + 0.08, 0, deckY + 0.72, -0.18, { cast, receive: cast });
        // Glass reading skylight spine along roof ridge
        addPart(lod0, geo.unitBox, mats.atriumGlass, cw * 0.44, 0.20, cd * 0.86, 0, deckY + 0.84, -0.18, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, cw, cd, 1, 1.0, isSoftwareGl);
        hvacAnchors.push([0, deckY + 0.72, -0.32, 0.12]);
        break;
      }

      case 'BD': {
        // Modern commercial tower plaza with podium & stepped curtain-wall twin tower
        lod1Roof = 'tower';
        lod1H = 1.15;
        // Wide podium base
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.74, 0.36, d * 0.62, 0, deckY, -0.02, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w * 0.76, 0.045, d * 0.64, 0, deckY + 0.36, -0.02, { cast: false, receive: false });
        // Main commercial tower
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.34, 1.56, d * 0.36, -w * 0.11, deckY + 0.38, -0.08, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.concreteLight, w * 0.36, 0.08, d * 0.38, -w * 0.11, deckY + 1.94, -0.08, { cast, receive: cast });
        // Accent vertical fin blade
        addPart(lod0, geo.unitBox, accent, 0.06, 1.66, d * 0.39, -w * 0.28, deckY + 0.38, -0.08, { cast, receive: cast });
        // Stepped partner wing tower
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.24, 1.06, d * 0.30, w * 0.19, deckY + 0.38, -0.02, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.metalRoof, w * 0.26, 0.06, d * 0.32, w * 0.19, deckY + 1.44, -0.02, { cast, receive: cast });
        addEntrance(lod0, geo, mats, accent, w * 0.74, d * 0.62, 1, 1.15, isSoftwareGl);
        hvacAnchors.push([-w * 0.11, deckY + 2.02, -0.08, 0.14]);
        hvacAnchors.push([w * 0.19, deckY + 1.50, -0.02, 0.12]);
        break;
      }

      case 'PM': {
        // Engineering headquarters & sawtooth fabrication wing compound
        lod1Roof = 'flat';
        lod1H = 0.86;
        // Central concrete engineering studio hall
        addPart(lod0, geo.unitBox, mats.concreteLight, w * 0.42, 0.76, d * 0.44, 0, deckY, -0.10, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.38, 0.34, d * 0.46, 0, deckY + 0.34, -0.10, { cast: false, receive: false });
        addParapetRoof(lod0, geo, mats, accent, w * 0.44, d * 0.46, deckY + 0.76, 0.07, isSoftwareGl);
        // Structural rooftop truss frame
        addPart(lod0, geo.unitBox, mats.steelDark, w * 0.48, 0.04, 0.04, 0, deckY + 0.90, -0.10, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.steelDark, 0.04, 0.14, 0.04, -w * 0.20, deckY + 0.78, -0.10, { cast: false, receive: false });
        addPart(lod0, geo.unitBox, mats.steelDark, 0.04, 0.14, 0.04, w * 0.20, deckY + 0.78, -0.10, { cast: false, receive: false });
        // Flanking sawtooth engineering workshop wings
        for (const s of [-1, 1]) {
          const wx = s * (w * 0.32);
          addPart(lod0, geo.unitBox, mats.ribbedCladding, w * 0.24, 0.42, d * 0.56, wx, deckY, 0.08, { cast, receive: cast });
          addSawtoothBay(lod0, geo, mats.metalRoof, mats.atriumGlass, w * 0.24, d * 0.56, deckY + 0.42, 0.18, 3, isSoftwareGl);
          addPart(lod0, geo.unitBox, accent, w * 0.25, 0.03, d * 0.57, wx, deckY + 0.41, 0.08, { cast: false, receive: false });
        }
        hvacAnchors.push([0, deckY + 0.80, -0.10, 0.14]);
        break;
      }

      case 'PP': {
        // Personnel, corporate & training quad with auditorium centerpiece & colonnade wings
        lod1Roof = 'flat';
        lod1H = 0.95;
        // Central auditorium / corporate core
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w * 0.44, 0.84, d * 0.42, 0, deckY, -0.12, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.30, 0.56, 0.14, 0, deckY + 0.12, d * 0.10, { cast: false, receive: false });
        addParapetRoof(lod0, geo, mats, accent, w * 0.46, d * 0.44, deckY + 0.84, 0.075, isSoftwareGl);
        // Sculpted curved awning drum over entry
        addPart(lod0, geo.unitCyl12, mats.metalRoof, w * 0.34, 0.05, 0.32, 0, deckY + 0.62, d * 0.18, { cast, receive: cast });
        // Flanking corporate & financial wings
        for (const s of [-1, 1]) {
          const wx = s * (w * 0.32);
          addPart(lod0, geo.unitBox, s < 0 ? mats.curtainGlass : mats.limestoneFacade, w * 0.23, 0.66, d * 0.50, wx, deckY, 0.08, { cast, receive: cast });
          addParapetRoof(lod0, geo, mats, accent, w * 0.24, d * 0.52, deckY + 0.66, 0.06, isSoftwareGl);
          hvacAnchors.push([wx, deckY + 0.70, 0.08, 0.12]);
        }
        hvacAnchors.push([0, deckY + 0.88, -0.12, 0.14]);
        break;
      }

      case 'CM': {
        // Mixed-use retail galleria & communications spire compound
        lod1Roof = 'tower';
        lod1H = 0.88;
        // Two retail wings bridged by glass galleria atrium
        for (const s of [-1, 1]) {
          addPart(lod0, geo.unitBox, mats.limestoneFacade, w * 0.26, 0.56, d * 0.62, s * (w * 0.26), deckY, 0.04, { cast, receive: cast });
          addParapetRoof(lod0, geo, mats, accent, w * 0.27, d * 0.64, deckY + 0.56, 0.06, isSoftwareGl);
          addPart(lod0, geo.unitBox, accent, w * 0.28, 0.035, 0.14, s * (w * 0.26), deckY + 0.22, d * 0.36, { cast: false, receive: false });
        }
        // Central glass galleria arcade
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.28, 0.44, d * 0.54, 0, deckY, 0.04, { cast: false, receive: false });
        addPart(lod0, geo.unitCyl12, mats.atriumGlass, w * 0.26, 0.52, d * 0.18, 0, deckY + 0.42, 0.04, { cast: false, receive: false, rotX: Math.PI * 0.5 });
        // Corner communications tower + slender antenna mast
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.20, 1.06, d * 0.22, w * 0.28, deckY + 0.56, -d * 0.18, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w * 0.22, 0.05, d * 0.24, w * 0.28, deckY + 1.62, -d * 0.18, { cast: false, receive: false });
        addPart(lod0, geo.unitCyl8, mats.metalRoof, 0.035, 0.72, 0.035, w * 0.28, deckY + 1.67, -d * 0.18, { cast: false, receive: false });
        hvacAnchors.push([-w * 0.26, deckY + 0.60, 0.04, 0.12]);
        break;
      }

      case 'RD': {
        // Archive repository & louver-clad data bastion compound
        lod1Roof = 'flat';
        lod1H = 0.78;
        // Central concrete & vaulted archive hall
        addPart(lod0, geo.unitBox, mats.concreteLight, w * 0.44, 0.66, d * 0.46, 0, deckY, -0.08, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.45, 0.09, d * 0.47, 0, deckY + 0.48, -0.08, { cast: false, receive: false });
        addParapetRoof(lod0, geo, mats, accent, w * 0.46, d * 0.48, deckY + 0.66, 0.07, isSoftwareGl);
        // Vaulted archive skylight ridge
        addPart(lod0, geo.unitBox, mats.metalRoof, w * 0.34, 0.14, d * 0.24, 0, deckY + 0.70, -0.08, { cast, receive: cast });
        // Flanking louver data center & ribbed warehouse bays
        addPart(lod0, geo.unitBox, mats.louverPanel, w * 0.24, 0.50, d * 0.58, -w * 0.33, deckY, 0.04, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w * 0.25, d * 0.60, deckY + 0.50, 0.055, isSoftwareGl);
        addPart(lod0, geo.unitBox, mats.ribbedCladding, w * 0.24, 0.46, d * 0.58, w * 0.33, deckY, 0.04, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w * 0.25, d * 0.60, deckY + 0.46, 0.055, isSoftwareGl);
        hvacAnchors.push([-w * 0.33, deckY + 0.54, 0.04, 0.14]);
        hvacAnchors.push([-w * 0.33, deckY + 0.54, -0.18, 0.14]);
        hvacAnchors.push([w * 0.33, deckY + 0.50, 0.04, 0.14]);
        break;
      }

      case 'LG': {
        // Neoclassical courthouse & administrative ministry compound
        lod1Roof = 'dome';
        lod1H = 0.90;
        // Symmetrical administrative wings
        for (const s of [-1, 1]) {
          const wx = s * (w * 0.31);
          addPart(lod0, geo.unitBox, mats.limestoneFacade, w * 0.24, 0.58, d * 0.46, wx, deckY, -0.04, { cast, receive: cast });
          addPart(lod0, geo.hipRoof || geo.hipUnit, mats.slateRoof, w * 0.28, 0.20, d * 0.50, wx, deckY + 0.58, -0.04, { cast, receive: cast });
          addPart(lod0, geo.unitBox, accent, w * 0.26, 0.03, d * 0.48, wx, deckY + 0.57, -0.04, { cast: false, receive: false });
        }
        // Central elevated courthouse temple block
        addPart(lod0, geo.unitBox, mats.limestone, w * 0.38, 0.14, d * 0.54, 0, deckY, 0.02, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w * 0.36, 0.72, d * 0.46, 0, deckY + 0.14, -0.04, { cast, receive: cast });
        // Grand front colonnade + classical pediment
        addColonnade(lod0, geo, mats.limestone, 6, w * 0.30, 0.62, 0.03, deckY + 0.14, d * 0.24, isSoftwareGl);
        addPart(lod0, geo.unitBox, mats.limestone, w * 0.38, 0.07, 0.24, 0, deckY + 0.76, d * 0.18, { cast, receive: cast });
        addPart(lod0, geo.gableUnit, mats.limestone, w * 0.40, 0.22, 0.26, 0, deckY + 0.83, d * 0.18, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w * 0.41, 0.03, 0.04, 0, deckY + 0.82, d * 0.31, { cast: false, receive: false });
        // Low classical cupola dome
        addPart(lod0, geo.unitCyl12, mats.limestone, w * 0.24, 0.18, w * 0.24, 0, deckY + 0.86, -0.04, { cast, receive: cast });
        addPart(lod0, geo.domeGeo, mats.slateRoof, w * 0.22, 0.28, w * 0.22, 0, deckY + 1.04, -0.04, { cast, receive: cast });
        break;
      }

      case 'SS':
      default: {
        // Fortified systems & security control campus with radar mast & armored wings
        lod1Roof = 'flat';
        lod1H = 0.82;
        // Central armored control block
        addPart(lod0, geo.unitBox, mats.concreteDark, w * 0.42, 0.74, d * 0.46, 0, deckY, -0.06, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.louverPanel, w * 0.44, 0.22, d * 0.48, 0, deckY + 0.36, -0.06, { cast: false, receive: false });
        addPart(lod0, geo.unitBox, mats.steelDark, w * 0.46, 0.07, d * 0.50, 0, deckY + 0.74, -0.06, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w * 0.47, 0.035, d * 0.51, 0, deckY + 0.72, -0.06, { cast: false, receive: false });
        // Rooftop telemetry/radar mast + radome
        addPart(lod0, geo.unitCyl12, mats.limestone, 0.24, 0.24, 0.24, -w * 0.10, deckY + 0.81, -0.08, { cast, receive: cast });
        addPart(lod0, geo.domeGeo, mats.limestone, 0.26, 0.26, 0.26, -w * 0.10, deckY + 1.05, -0.08, { cast, receive: cast });
        addPart(lod0, geo.unitCyl8, mats.steelDark, 0.04, 0.58, 0.04, w * 0.12, deckY + 0.81, -0.08, { cast: false, receive: false });
        // Flanking fortified tech blockhouses
        for (const s of [-1, 1]) {
          const wx = s * (w * 0.32);
          addPart(lod0, geo.unitBox, mats.louverPanel, w * 0.22, 0.48, d * 0.54, wx, deckY, 0.08, { cast, receive: cast });
          addParapetRoof(lod0, geo, mats, accent, w * 0.23, d * 0.56, deckY + 0.48, 0.055, isSoftwareGl);
          hvacAnchors.push([wx, deckY + 0.52, 0.08, 0.13]);
        }
        break;
      }
    }

    const lod1 = buildLod1Shell(geo, mats, accent, w, d, lod1H, lod1Roof, foundationDepth);
    return { lod0, lod1, hvacAnchors, lampAnchors };
  }

  /**
   * Builds one of the 32 designated buildings using specialized district subtypes.
   */
  function buildDistrictBuilding(entry) {
    const { id, district, footprint, height, foundationDepth } = entry;
    const w = footprint.width;
    const d = footprint.depth;
    const h = height;
    const accent = matLib.getAccent(district);

    const lod0 = new THREE.Group();
    lod0.name = `Building_${id}_LOD0`;
    addFoundationSkirt(lod0, geo, mats, w + 0.12, d + 0.12, foundationDepth, isSoftwareGl);

    const hvacAnchors = [];
    const lampAnchors = [];
    let lod1Roof = 'flat';

    switch (id) {
      case 'CC-01': // Home Pavilion
        lod1Roof = 'pitched';
        addPart(lod0, geo.unitBox, mats.plazaPaving, w + 0.10, 0.09, d + 0.10, 0, 0.02, 0, { cast: false, receive: cast });
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w * 0.78, h * 0.72, d * 0.72, 0, 0.10, 0, { cast, receive: cast });
        addPart(lod0, geo.hipUnit, mats.slateRoof, w * 0.96, h * 0.42, d * 0.90, 0, 0.10 + h * 0.72, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w * 0.84, 0.04, d * 0.78, 0, 0.10 + h * 0.70, 0, { cast: false, receive: false });
        addColonnade(lod0, geo, mats.limestone, 4, w * 0.70, h * 0.70, 0.032, 0.10, d * 0.42, isSoftwareGl);
        lampAnchors.push([-w * 0.42, 0.11, d * 0.44], [w * 0.42, 0.11, d * 0.44]);
        break;

      case 'CC-02': // Command Center
        addPart(lod0, geo.unitBox, mats.concreteLight, w, h * 0.85, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.92, h * 0.34, d * 1.02, 0, h * 0.38, 0, { cast: false, receive: false });
        addParapetRoof(lod0, geo, mats, accent, w, d, h * 0.85 + 0.04, 0.07, isSoftwareGl);
        addPart(lod0, geo.unitCyl8, mats.steelDark, w * 0.44, h * 0.28, w * 0.44, 0, h * 0.92, 0, { cast, receive: cast });
        addPart(lod0, geo.unitCyl8, mats.metalRoof, 0.03, 0.42, 0.03, 0, h * 1.20, 0, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, w, d, 1, 0.95, isSoftwareGl);
        hvacAnchors.push([w * 0.26, h * 0.90, -d * 0.22, 0.11]);
        break;

      case 'CC-03': // Data Steward
        addPart(lod0, geo.unitBox, mats.concreteLight, w, h * 0.62, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.louverPanel, w * 0.84, h * 0.44, d * 0.80, 0, h * 0.66, 0, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w * 0.86, d * 0.82, h * 1.10, 0.06, isSoftwareGl);
        addEntrance(lod0, geo, mats, accent, w, d, 1, 0.9, isSoftwareGl);
        hvacAnchors.push([-w * 0.22, h * 1.14, 0, 0.12], [w * 0.22, h * 1.14, 0, 0.12]);
        break;

      case 'CC-04': // Slate AI
        lod1Roof = 'tower';
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.94, h * 0.72, d * 0.92, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.metalRoof, w * 0.98, 0.045, d * 0.96, 0, h * 0.76, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.64, h * 0.48, d * 0.64, 0, h * 0.80, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w * 0.68, 0.045, d * 0.68, 0, h * 1.28, 0, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, w * 0.94, d * 0.92, 1, 1.0, isSoftwareGl);
        break;

      case 'PK-01': // Slate Notes (warm brick studio library)
        lod1Roof = 'pitched';
        addPart(lod0, geo.unitBox, mats.brickFacade, w, h * 0.76, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.gableUnit, mats.slateRoof, w + 0.08, h * 0.40, d + 0.06, 0, h * 0.80, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w + 0.08, 0.035, d + 0.06, 0, h * 0.78, 0, { cast: false, receive: false });
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.34, h * 0.22, d * 0.42, 0, h * 0.96, 0, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, w, d, 1, 0.85, isSoftwareGl);
        break;

      case 'PK-02': // Foundry (monitor-roof innovation loft)
        addPart(lod0, geo.unitBox, mats.brickFacade, w, h * 0.82, d, 0, 0.04, 0, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w, d, h * 0.86, 0.06, isSoftwareGl);
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.72, 0.18, d * 0.34, 0, h * 0.90, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.metalRoof, w * 0.76, 0.04, d * 0.38, 0, h * 1.08, 0, { cast, receive: cast });
        addEntrance(lod0, geo, mats, accent, w, d, 1, 0.9, isSoftwareGl);
        break;

      case 'PK-03': // Slate Calendar (octagonal/round observatory hall)
        lod1Roof = 'dome';
        addPart(lod0, geo.unitCyl12, mats.limestoneFacade, w * 0.86, h * 0.82, d * 0.86, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitCyl12, accent, w * 0.90, 0.045, d * 0.90, 0, h * 0.84, 0, { cast: false, receive: false });
        addPart(lod0, geo.domeGeo, mats.atriumGlass, w * 0.66, h * 0.48, d * 0.66, 0, h * 0.88, 0, { cast, receive: cast });
        addEntrance(lod0, geo, mats, accent, w * 0.65, d * 0.74, 1, 0.85, isSoftwareGl);
        break;

      case 'PK-04': // Knowledge Base (two-wing reference library)
        lod1Roof = 'pitched';
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w, h * 0.74, d * 0.68, 0, 0.04, -d * 0.12, { cast, receive: cast });
        addPart(lod0, geo.hipUnit, mats.slateRoof, w + 0.08, h * 0.36, d * 0.74, 0, h * 0.78, -d * 0.12, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.limestone, w * 0.46, h * 0.54, d * 0.38, 0, 0.04, d * 0.28, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w * 0.48, 0.035, d * 0.40, 0, h * 0.58, d * 0.28, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, w * 0.46, d * 0.38, 1, 0.8, isSoftwareGl);
        break;

      case 'BD-01': // Relationship Management (mid-rise curtain-wall office)
        lod1Roof = 'tower';
        addPart(lod0, geo.unitBox, mats.curtainGlass, w, h, d, 0, 0.04, 0, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w, d, h + 0.04, 0.06, isSoftwareGl);
        addPart(lod0, geo.unitBox, mats.concreteLight, 0.05, h * 0.96, d + 0.03, -w * 0.22, 0.04, 0, { cast: false, receive: false });
        addPart(lod0, geo.unitBox, mats.concreteLight, 0.05, h * 0.96, d + 0.03, w * 0.22, 0.04, 0, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, w, d, 1, 0.95, isSoftwareGl);
        hvacAnchors.push([0, h + 0.08, 0, 0.12]);
        break;

      case 'BD-02': // Account Brief (cantilevered glass executive block)
        addPart(lod0, geo.unitBox, mats.concreteDark, w * 0.72, h * 0.38, d * 0.74, -w * 0.08, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 1.02, h * 0.62, d * 0.86, w * 0.04, h * 0.42, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w * 1.05, 0.045, d * 0.89, w * 0.04, h * 1.04, 0, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, w * 0.72, d * 0.74, 1, 0.85, isSoftwareGl);
        hvacAnchors.push([w * 0.04, h * 1.09, 0, 0.11]);
        break;

      case 'BD-03': // Contracts & Opportunities (stepped commercial tower with podium)
        lod1Roof = 'tower';
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w, h * 0.34, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.62, h * 0.88, d * 0.66, -w * 0.10, h * 0.38, -d * 0.06, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w * 0.65, 0.05, d * 0.69, -w * 0.10, h * 1.26, -d * 0.06, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, w, d, 1, 0.95, isSoftwareGl);
        hvacAnchors.push([-w * 0.10, h * 1.31, -d * 0.06, 0.12]);
        break;

      case 'BD-04': // Strategy Builder (twin-wing atrium office)
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.38, h * 0.90, d, -w * 0.28, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.38, h * 0.76, d, w * 0.28, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.24, h * 0.56, d * 0.70, 0, 0.04, 0, { cast: false, receive: false });
        addPart(lod0, geo.unitBox, accent, w * 0.96, 0.04, 0.06, 0, h * 0.94, d * 0.44, { cast: false, receive: false });
        hvacAnchors.push([-w * 0.28, h * 0.94, 0, 0.10]);
        break;

      case 'PM-01': // Smart Sheets (horizontal cantilevered engineering bar)
        addPart(lod0, geo.unitBox, mats.concreteLight, w, h * 0.80, d * 0.78, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 1.02, h * 0.30, d * 0.62, 0, h * 0.36, 0, { cast: false, receive: false });
        addParapetRoof(lod0, geo, mats, accent, w, d * 0.78, h * 0.84, 0.055, isSoftwareGl);
        addEntrance(lod0, geo, mats, accent, w, d * 0.78, 1, 0.9, isSoftwareGl);
        hvacAnchors.push([-w * 0.24, h * 0.88, 0, 0.11], [w * 0.24, h * 0.88, 0, 0.11]);
        break;

      case 'PM-02': // Construction Operations (sawtooth fabrication yard & crane bay)
        addPart(lod0, geo.unitBox, mats.ribbedCladding, w, h * 0.68, d, 0, 0.04, 0, { cast, receive: cast });
        addSawtoothBay(lod0, geo, mats.metalRoof, mats.atriumGlass, w, d, h * 0.72, 0.22, 4, isSoftwareGl);
        addPart(lod0, geo.unitBox, accent, w + 0.04, 0.04, d + 0.04, 0, h * 0.71, 0, { cast: false, receive: false });
        // Side gantry beam accent
        addPart(lod0, geo.unitBox, mats.steelDark, 0.06, 0.42, 0.06, w * 0.56, 0.04, -d * 0.32, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.steelDark, 0.06, 0.42, 0.06, w * 0.56, 0.04, d * 0.32, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, 0.08, 0.06, d * 0.76, w * 0.56, 0.44, 0, { cast, receive: cast });
        break;

      case 'PM-03': // Work Orders (dispatch depot with canopy & loading bays)
        addPart(lod0, geo.unitBox, mats.ribbedCladding, w, h * 0.66, d * 0.78, 0, 0.04, -d * 0.08, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w, d * 0.78, h * 0.70, 0.05, isSoftwareGl);
        addPart(lod0, geo.unitBox, mats.metalRoof, w * 0.96, 0.04, d * 0.34, 0, h * 0.42, d * 0.34, { cast, receive: cast });
        addColonnade(lod0, geo, mats.steelDark, 4, w * 0.80, h * 0.38, 0.024, 0.04, d * 0.46, isSoftwareGl);
        hvacAnchors.push([0, h * 0.74, -d * 0.08, 0.12]);
        break;

      case 'PM-04': // Project Control (elevated glazed observation control block)
        addPart(lod0, geo.unitBox, mats.concreteDark, w * 0.64, h * 0.46, d * 0.66, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.curtainGlass, w, h * 0.42, d * 0.86, 0, h * 0.50, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w + 0.06, 0.045, d * 0.90, 0, h * 0.92, 0, { cast: false, receive: false });
        addPart(lod0, geo.unitBox, mats.metalRoof, w * 0.94, 0.05, d * 0.82, 0, h * 0.96, 0, { cast, receive: cast });
        break;

      case 'PP-01': // Human Core (warm limestone & glass L-shaped people center)
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w, h * 0.82, d * 0.56, 0, 0.04, -d * 0.20, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.46, h * 0.68, d * 0.44, -w * 0.24, 0.04, d * 0.22, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w, d * 0.56, h * 0.86, 0.055, isSoftwareGl);
        addPart(lod0, geo.unitBox, accent, w * 0.48, 0.035, d * 0.46, -w * 0.24, h * 0.72, d * 0.22, { cast: false, receive: false });
        hvacAnchors.push([w * 0.22, h * 0.90, -d * 0.20, 0.11]);
        break;

      case 'PP-02': // Career Engine (stepped corporate glass mid-rise)
        lod1Roof = 'tower';
        addPart(lod0, geo.unitBox, mats.curtainGlass, w, h * 0.74, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w + 0.04, 0.04, d + 0.04, 0, h * 0.78, 0, { cast: false, receive: false });
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w * 0.68, h * 0.44, d * 0.70, 0, h * 0.82, 0, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w * 0.68, d * 0.70, h * 1.26, 0.05, isSoftwareGl);
        addEntrance(lod0, geo, mats, accent, w, d, 1, 0.9, isSoftwareGl);
        break;

      case 'PP-03': // Trinity Financial (tri-bay colonnaded stone bank hall)
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w, h * 0.86, d, 0, 0.04, 0, { cast, receive: cast });
        addColonnade(lod0, geo, mats.limestone, 5, w * 0.84, h * 0.74, 0.034, 0.08, d * 0.52, isSoftwareGl);
        addPart(lod0, geo.unitBox, mats.limestone, w + 0.08, 0.09, d + 0.14, 0, h * 0.84, 0.02, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w + 0.10, 0.035, d + 0.16, 0, h * 0.93, 0.02, { cast: false, receive: false });
        hvacAnchors.push([0, h * 0.96, -0.04, 0.12]);
        break;

      case 'PP-04': // Training Center (wide pitched-skylight lecture pavilion)
        lod1Roof = 'pitched';
        addPart(lod0, geo.unitBox, mats.concreteLight, w, h * 0.68, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.gableUnit, mats.metalRoof, w + 0.08, h * 0.34, d + 0.06, 0, h * 0.72, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.52, 0.16, d * 0.92, 0, h * 0.84, 0, { cast: false, receive: false });
        addPart(lod0, geo.unitBox, accent, w + 0.08, 0.035, d + 0.06, 0, h * 0.70, 0, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, w, d, 1, 0.95, isSoftwareGl);
        break;

      case 'CM-01': // E-Commerce (retail block + rear fulfillment hall)
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w * 0.92, h * 0.76, d * 0.44, 0, 0.04, d * 0.24, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.ribbedCladding, w, h * 0.62, d * 0.58, 0, 0.04, -d * 0.20, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w * 0.92, d * 0.44, h * 0.80, 0.055, isSoftwareGl);
        addPart(lod0, geo.unitBox, accent, w * 0.96, 0.05, 0.14, 0, h * 0.30, d * 0.48, { cast: false, receive: false });
        hvacAnchors.push([-w * 0.24, h * 0.66, -d * 0.20, 0.13], [w * 0.24, h * 0.66, -d * 0.20, 0.13]);
        break;

      case 'CM-02': // Communications (broadcast block + twin lattice masts)
        addPart(lod0, geo.unitBox, mats.concreteLight, w, h * 0.78, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.curtainGlass, w * 0.86, h * 0.26, d * 1.02, 0, h * 0.36, 0, { cast: false, receive: false });
        addParapetRoof(lod0, geo, mats, accent, w, d, h * 0.82, 0.06, isSoftwareGl);
        addPart(lod0, geo.unitCyl8, mats.metalRoof, 0.036, h * 0.95, 0.036, -w * 0.26, h * 0.88, -d * 0.12, { cast: false, receive: false });
        addPart(lod0, geo.unitCyl8, mats.metalRoof, 0.028, h * 0.68, 0.028, w * 0.26, h * 0.88, d * 0.12, { cast: false, receive: false });
        break;

      case 'CM-03': // Marketing Center (creative studio & rounded showroom)
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w * 0.84, h * 0.82, d * 0.84, -w * 0.06, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitCyl12, mats.atriumGlass, d * 0.62, h * 0.78, d * 0.62, w * 0.28, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitCyl12, accent, d * 0.66, 0.045, d * 0.66, w * 0.28, h * 0.82, 0, { cast: false, receive: false });
        addParapetRoof(lod0, geo, mats, accent, w * 0.84, d * 0.84, h * 0.86, 0.05, isSoftwareGl);
        break;

      case 'RD-01': // Asset & Project Library (vaulted masonry archive)
        lod1Roof = 'pitched';
        addPart(lod0, geo.unitBox, mats.concreteLight, w, h * 0.72, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitCyl12, mats.metalRoof, d * 0.84, w * 0.94, h * 0.56, 0, h * 0.74, 0, { cast, receive: cast, rotZ: Math.PI * 0.5 });
        addPart(lod0, geo.unitBox, accent, w + 0.05, 0.04, d + 0.05, 0, h * 0.72, 0, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, w, d, 1, 0.9, isSoftwareGl);
        break;

      case 'RD-02': // File Browser (long ribbed industrial storage warehouse)
        addPart(lod0, geo.unitBox, mats.ribbedCladding, w, h * 0.66, d, 0, 0.04, 0, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w, d, h * 0.70, 0.05, isSoftwareGl);
        addPart(lod0, geo.unitBox, mats.metalRoof, w * 0.88, 0.12, d * 0.28, 0, h * 0.74, 0, { cast, receive: cast });
        hvacAnchors.push([-w * 0.30, h * 0.74, -d * 0.28, 0.12], [w * 0.30, h * 0.74, d * 0.28, 0.12]);
        break;

      case 'RD-03': // Universal Preview (glass showcase pavilion + concrete vault)
        addPart(lod0, geo.unitBox, mats.concreteLight, w * 0.58, h * 0.84, d * 0.88, -w * 0.20, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.44, h * 0.72, d * 0.80, w * 0.28, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, accent, w + 0.04, 0.04, d * 0.86, 0, h * 0.76, 0, { cast: false, receive: false });
        hvacAnchors.push([-w * 0.20, h * 0.88, 0, 0.11]);
        break;

      case 'LG-01': // Governance Center (symmetrical civic hall with low dome)
        lod1Roof = 'dome';
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w, h * 0.78, d, 0, 0.04, 0, { cast, receive: cast });
        addColonnade(lod0, geo, mats.limestone, 4, w * 0.62, h * 0.68, 0.03, 0.08, d * 0.52, isSoftwareGl);
        addPart(lod0, geo.unitBox, accent, w + 0.06, 0.035, d + 0.06, 0, h * 0.82, 0, { cast: false, receive: false });
        addPart(lod0, geo.unitCyl12, mats.limestone, w * 0.46, 0.14, w * 0.46, 0, h * 0.85, 0, { cast, receive: cast });
        addPart(lod0, geo.domeGeo, mats.slateRoof, w * 0.42, h * 0.34, w * 0.42, 0, h * 0.99, 0, { cast, receive: cast });
        break;

      case 'LG-02': // Compliance Center (pilastered brick & stone office)
        lod1Roof = 'pitched';
        addPart(lod0, geo.unitBox, mats.brickFacade, w, h * 0.82, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.hipUnit, mats.slateRoof, w + 0.08, h * 0.32, d + 0.08, 0, h * 0.86, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.limestone, w + 0.06, 0.05, d + 0.06, 0, h * 0.84, 0, { cast: false, receive: false });
        addEntrance(lod0, geo, mats, accent, w, d, 1, 0.85, isSoftwareGl);
        break;

      case 'LG-03': // Policy Archive (fortified neoclassical records hall)
        addPart(lod0, geo.unitBox, mats.limestone, w, h * 0.80, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.limestoneFacade, w * 0.86, h * 0.62, d * 1.02, 0, 0.14, 0, { cast: false, receive: false });
        addPart(lod0, geo.gableUnit, mats.limestone, w * 0.80, h * 0.24, 0.20, 0, h * 0.84, d * 0.44, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w, d, h * 0.84, 0.06, isSoftwareGl);
        break;

      case 'SS-01': // Slate Security (angled concrete command bunker + sensor dome)
        addPart(lod0, geo.unitBox, mats.concreteDark, w, h * 0.72, d, 0, 0.04, 0, { cast, receive: cast });
        addPart(lod0, geo.unitBox, mats.louverPanel, w * 1.02, h * 0.22, d * 1.02, 0, h * 0.36, 0, { cast: false, receive: false });
        addPart(lod0, geo.unitBox, accent, w + 0.04, 0.04, d + 0.04, 0, h * 0.76, 0, { cast: false, receive: false });
        addPart(lod0, geo.unitCyl12, mats.limestone, 0.20, 0.16, 0.20, w * 0.22, h * 0.80, -d * 0.16, { cast, receive: cast });
        addPart(lod0, geo.domeGeo, mats.limestone, 0.22, 0.22, 0.22, w * 0.22, h * 0.96, -d * 0.16, { cast, receive: cast });
        hvacAnchors.push([-w * 0.24, h * 0.80, d * 0.10, 0.12]);
        break;

      case 'SS-02': // Integration Hub (modular louver-clad tech node)
        addPart(lod0, geo.unitBox, mats.louverPanel, w, h * 0.78, d, 0, 0.04, 0, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w, d, h * 0.82, 0.055, isSoftwareGl);
        addPart(lod0, geo.unitBox, mats.atriumGlass, w * 0.36, h * 0.56, 0.10, 0, 0.12, d * 0.50, { cast: false, receive: false });
        hvacAnchors.push([-w * 0.26, h * 0.86, 0, 0.13], [w * 0.26, h * 0.86, 0, 0.13]);
        break;

      case 'SS-03': // System Operations (control center + twin chiller stacks & mast)
      default:
        addPart(lod0, geo.unitBox, mats.concreteDark, w, h * 0.76, d, 0, 0.04, 0, { cast, receive: cast });
        addParapetRoof(lod0, geo, mats, accent, w, d, h * 0.80, 0.06, isSoftwareGl);
        addPart(lod0, geo.unitCyl8, mats.metalRoof, 0.12, h * 0.62, 0.12, -w * 0.28, h * 0.84, -d * 0.24, { cast, receive: cast });
        addPart(lod0, geo.unitCyl8, mats.metalRoof, 0.12, h * 0.52, 0.12, -w * 0.10, h * 0.84, -d * 0.24, { cast, receive: cast });
        addPart(lod0, geo.unitCyl8, mats.steelDark, 0.032, 0.52, 0.032, w * 0.28, h * 0.84, d * 0.18, { cast: false, receive: false });
        hvacAnchors.push([w * 0.16, h * 0.84, -d * 0.10, 0.13]);
        break;
    }

    const lod1 = buildLod1Shell(geo, mats, accent, w, d, h, lod1Roof, foundationDepth);
    return { lod0, lod1, hvacAnchors, lampAnchors };
  }

  return { buildDepartmentCenter, buildDistrictBuilding, geo };
}
