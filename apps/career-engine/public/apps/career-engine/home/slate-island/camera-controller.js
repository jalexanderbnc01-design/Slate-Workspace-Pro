/**
 * Interactive aerial camera controller for Slate Island:
 *   - Left mouse drag: orbit around island
 *   - Right mouse drag: pan across island plane
 *   - Scroll wheel: zoom
 *   - W / A / S / D: move camera horizontally relative to facing
 *   - Shift: speed boost
 *   - Q / E: lower / raise camera altitude
 *   - Home: smoothly reset to full-island aerial framing
 *
 * Keyboard controls ONLY operate when the 3D viewport element is focused
 * and never steal keystrokes from text inputs, widgets, or panels.
 */

import * as THREE from './vendor/three.module.js';
import { OrbitControls } from './vendor/OrbitControls.js';

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

function isEditableElement(el) {
  if (!el || el === document.body || el === document.documentElement) return false;
  const tag = (el.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button') return true;
  if (el.isContentEditable) return true;
  return false;
}

export function createSlateIslandCameraController({
  camera,
  domElement,
  focusTarget,
  terrain,
  isSoftwareGl,
}) {
  const controls = new OrbitControls(camera, domElement);
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  };
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.075;
  controls.screenSpacePanning = false;
  controls.minPolarAngle = 0.09;
  controls.maxPolarAngle = Math.PI * 0.468; // never dive below ocean surface
  controls.minDistance = 14;
  controls.maxDistance = 420;
  controls.panSpeed = 0.9;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.95;

  // Compute aspect-aware default aerial framing so the ENTIRE island fits comfortably
  // inside the Slate Vision viewport between edge panels and rails.
  const computeDefaultFraming = () => {
    const aspect = Math.max(0.6, camera.aspect || 1.6);
    const radiusX = terrain.worldWidth * 0.52;
    const radiusZ = terrain.worldDepth * 0.52;
    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const vFactor = Math.tan(fovRad * 0.5);
    const hFactor = vFactor * aspect;

    // Angled ~38° above horizon looking gently north-northeast from south-southwest
    const distV = radiusZ / (vFactor * 0.72);
    const distH = radiusX / (hFactor * 0.78);
    const dist = Math.max(205, Math.min(340, Math.max(distV, distH) * 0.96));

    const target = new THREE.Vector3(0, 1.2, 2.0);
    const azimuth = THREE.MathUtils.degToRad(18);
    const elevation = THREE.MathUtils.degToRad(37);
    const cosEl = Math.cos(elevation);

    const pos = new THREE.Vector3(
      target.x + Math.sin(azimuth) * cosEl * dist,
      target.y + Math.sin(elevation) * dist,
      target.z + Math.cos(azimuth) * cosEl * dist
    );

    return { pos, target };
  };

  let resetActive = false;
  const resetGoalPos = new THREE.Vector3();
  const resetGoalTarget = new THREE.Vector3();

  const applyDefaultFraming = (instant = false) => {
    const { pos, target } = computeDefaultFraming();
    if (instant) {
      resetActive = false;
      camera.position.copy(pos);
      controls.target.copy(target);
      controls.update();
    } else {
      resetGoalPos.copy(pos);
      resetGoalTarget.copy(target);
      resetActive = true;
    }
  };

  applyDefaultFraming(true);

  const pressedKeys = new Set();
  let viewportFocused = false;

  const isViewportFocused = () => {
    if (!viewportFocused) return false;
    if (isEditableElement(document.activeElement)) return false;
    return true;
  };

  const setFocused = (focused) => {
    viewportFocused = Boolean(focused);
    if (!viewportFocused) pressedKeys.clear();
  };

  const onFocusIn = () => setFocused(true);
  const onFocusOut = () => setFocused(false);
  const onWindowBlur = () => pressedKeys.clear();

  const onPointerDown = () => {
    if (focusTarget && typeof focusTarget.focus === 'function') {
      try {
        focusTarget.focus({ preventScroll: true });
      } catch {
        focusTarget.focus();
      }
    }
    setFocused(true);
  };

  const MOVEMENT_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ShiftLeft', 'ShiftRight']);

  const onKeyDown = (ev) => {
    if (!isViewportFocused()) return;

    if (ev.code === 'Home') {
      ev.preventDefault();
      applyDefaultFraming(false);
      return;
    }

    if (MOVEMENT_KEYS.has(ev.code)) {
      ev.preventDefault();
      resetActive = false;
      pressedKeys.add(ev.code);
    }
  };

  const onKeyUp = (ev) => {
    pressedKeys.delete(ev.code);
  };

  const onControlsStart = () => {
    resetActive = false;
  };

  controls.addEventListener('start', onControlsStart);
  domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
  focusTarget.addEventListener('focus', onFocusIn);
  focusTarget.addEventListener('blur', onFocusOut);
  window.addEventListener('blur', onWindowBlur);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // Clamp pan target softly inside surrounding ocean basin so users cannot lose the island
  const maxPanX = terrain.worldWidth * 0.72;
  const maxPanZ = terrain.worldDepth * 0.72;

  const update = (dt) => {
    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    let active = false;

    if (resetActive) {
      const lambda = 6.5;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, resetGoalPos.x, lambda, clampedDt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, resetGoalPos.y, lambda, clampedDt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, resetGoalPos.z, lambda, clampedDt);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, resetGoalTarget.x, lambda, clampedDt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, resetGoalTarget.y, lambda, clampedDt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, resetGoalTarget.z, lambda, clampedDt);

      if (
        camera.position.distanceToSquared(resetGoalPos) < 0.04 &&
        controls.target.distanceToSquared(resetGoalTarget) < 0.02
      ) {
        camera.position.copy(resetGoalPos);
        controls.target.copy(resetGoalTarget);
        resetActive = false;
      }
      active = true;
    }

    if (pressedKeys.size > 0 && isViewportFocused()) {
      const boost = pressedKeys.has('ShiftLeft') || pressedKeys.has('ShiftRight') ? 2.75 : 1.0;
      const distFactor = Math.max(0.45, Math.min(2.2, camera.position.distanceTo(controls.target) / 140));
      const speed = 64 * distFactor * boost * clampedDt;

      _move.set(0, 0, 0);
      camera.getWorldDirection(_forward);
      _forward.y = 0;
      if (_forward.lengthSq() > 1e-6) _forward.normalize();
      else _forward.set(0, 0, -1);

      _right.crossVectors(_forward, _up).normalize();

      if (pressedKeys.has('KeyW')) _move.add(_forward);
      if (pressedKeys.has('KeyS')) _move.sub(_forward);
      if (pressedKeys.has('KeyD')) _move.add(_right);
      if (pressedKeys.has('KeyA')) _move.sub(_right);

      if (_move.lengthSq() > 1e-6) {
        _move.normalize().multiplyScalar(speed);
        camera.position.add(_move);
        controls.target.add(_move);
        active = true;
      }

      let vert = 0;
      if (pressedKeys.has('KeyE')) vert += speed * 0.78;
      if (pressedKeys.has('KeyQ')) vert -= speed * 0.78;

      if (vert !== 0) {
        const nextY = THREE.MathUtils.clamp(camera.position.y + vert, 4.5, 340);
        const applied = nextY - camera.position.y;
        camera.position.y = nextY;
        // Keep vertical viewing tilt smooth by shifting target slightly when descending close to ground
        const groundAtTarget = Math.max(0, terrain.getElevationAt(controls.target.x, controls.target.z));
        controls.target.y = THREE.MathUtils.clamp(controls.target.y + applied * 0.25, groundAtTarget * 0.5, 22);
        active = true;
      }
    }

    // Soft containment inside the surrounding ocean basin
    const clampedX = THREE.MathUtils.clamp(controls.target.x, -maxPanX, maxPanX);
    const clampedZ = THREE.MathUtils.clamp(controls.target.z, -maxPanZ, maxPanZ);
    if (clampedX !== controls.target.x || clampedZ !== controls.target.z) {
      const dx = clampedX - controls.target.x;
      const dz = clampedZ - controls.target.z;
      controls.target.x += dx;
      controls.target.z += dz;
      camera.position.x += dx;
      camera.position.z += dz;
    }

    // Ensure camera always remains safely above ocean & terrain elevation
    const groundUnderCam = Math.max(0, terrain.getElevationAt(camera.position.x, camera.position.z));
    if (camera.position.y < groundUnderCam + 2.2) {
      camera.position.y = groundUnderCam + 2.2;
    }

    controls.update();
    return active || pressedKeys.size > 0;
  };

  const focusOn = (x, y, z, distance = 22, instant = false) => {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
    const targetY = Math.max(Number.isFinite(y) ? y : 0, terrain.getElevationAt(x, z));
    const goalTarget = new THREE.Vector3(x, targetY, z);

    // Preserve current horizontal viewing azimuth where possible so focus feels natural
    let dx = camera.position.x - controls.target.x;
    let dz = camera.position.z - controls.target.z;
    const hLen = Math.hypot(dx, dz);
    if (hLen > 1e-4) {
      dx /= hLen;
      dz /= hLen;
    } else {
      dx = 0.30;
      dz = 0.954;
    }

    const clampedDist = THREE.MathUtils.clamp(distance, controls.minDistance, controls.maxDistance);
    const elevation = THREE.MathUtils.degToRad(36);
    const cosEl = Math.cos(elevation);
    const goalPos = new THREE.Vector3(
      goalTarget.x + dx * cosEl * clampedDist,
      goalTarget.y + Math.sin(elevation) * clampedDist,
      goalTarget.z + dz * cosEl * clampedDist
    );
    const groundUnderGoal = Math.max(0, terrain.getElevationAt(goalPos.x, goalPos.z));
    if (goalPos.y < groundUnderGoal + 2.5) {
      goalPos.y = groundUnderGoal + 2.5;
    }

    if (instant) {
      resetActive = false;
      camera.position.copy(goalPos);
      controls.target.copy(goalTarget);
      controls.update();
    } else {
      resetGoalPos.copy(goalPos);
      resetGoalTarget.copy(goalTarget);
      resetActive = true;
    }
    return true;
  };

  return {
    controls,
    update,
    resetView: (instant = false) => applyDefaultFraming(instant),
    focusOn,
    focus: () => {
      if (focusTarget) focusTarget.focus({ preventScroll: true });
      setFocused(true);
    },
    isFocused: isViewportFocused,
    dispose() {
      controls.removeEventListener('start', onControlsStart);
      domElement.removeEventListener('pointerdown', onPointerDown);
      focusTarget.removeEventListener('focus', onFocusIn);
      focusTarget.removeEventListener('blur', onFocusOut);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.dispose();
    },
  };
}
