import * as THREE from "three";
import { MapControls } from "three/addons/controls/MapControls.js";
import { CAMERA_LIMITS } from "./camera.js";

const BOUND_RADIUS = 210;
const KEY_ACTIONS = {
  KeyW: "forward", ArrowUp: "forward",
  KeyS: "back", ArrowDown: "back",
  KeyA: "left", ArrowLeft: "left",
  KeyD: "right", ArrowRight: "right",
  KeyQ: "rotate-left", KeyE: "rotate-right",
  Equal: "zoom-in", NumpadAdd: "zoom-in",
  Minus: "zoom-out", NumpadSubtract: "zoom-out",
};

/**
 * Controles tipo mapa: arrastrar para desplazarse, botón derecho / dos dedos para rotar, rueda para zoom.
 * Suma teclado (WASD, flechas, Q/E, +/-) con movimiento continuo mientras la tecla está presionada.
 */
export function createControls(camera, domElement, { isKeyboardEnabled }) {
  const controls = new MapControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.screenSpacePanning = false;
  controls.minDistance = CAMERA_LIMITS.minDistance;
  controls.maxDistance = CAMERA_LIMITS.maxDistance;
  controls.maxPolarAngle = CAMERA_LIMITS.maxPolar;
  controls.minPolarAngle = CAMERA_LIMITS.minPolar;
  controls.zoomToCursor = true;
  controls.panSpeed = 1.1;
  controls.rotateSpeed = 0.55;
  controls.target.set(0, 4, 40);

  const pressed = new Set();
  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const spherical = new THREE.Spherical();

  const onKeyDown = (event) => {
    const action = KEY_ACTIONS[event.code];
    if (!action || !isKeyboardEnabled() || event.ctrlKey || event.metaKey || event.altKey) return;
    pressed.add(action);
    event.preventDefault();
  };
  const onKeyUp = (event) => pressed.delete(KEY_ACTIONS[event.code]);
  const onBlur = () => pressed.clear();

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);

  // Mantiene el foco de la cámara dentro de la isla.
  const clampTarget = () => {
    const { target } = controls;
    const distance = Math.hypot(target.x, target.z);
    if (distance > BOUND_RADIUS) {
      const factor = BOUND_RADIUS / distance;
      const dx = target.x * factor - target.x;
      const dz = target.z * factor - target.z;
      target.x += dx;
      target.z += dz;
      camera.position.x += dx;
      camera.position.z += dz;
    }
  };
  controls.addEventListener("change", clampTarget);

  const orbit = (angle, zoomFactor = 1) => {
    offset.copy(camera.position).sub(controls.target);
    spherical.setFromVector3(offset);
    spherical.theta += angle;
    spherical.radius = THREE.MathUtils.clamp(spherical.radius * zoomFactor, controls.minDistance, controls.maxDistance);
    offset.setFromSpherical(spherical);
    camera.position.copy(controls.target).add(offset);
  };

  const applyKeyboard = (delta) => {
    if (pressed.size === 0 || !controls.enabled) return;
    const distance = camera.position.distanceTo(controls.target);
    const speed = distance * 0.9 * delta;
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    right.crossVectors(forward, camera.up).normalize();

    const move = new THREE.Vector3();
    if (pressed.has("forward")) move.add(forward);
    if (pressed.has("back")) move.sub(forward);
    if (pressed.has("right")) move.add(right);
    if (pressed.has("left")) move.sub(right);
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      camera.position.add(move);
      controls.target.add(move);
    }
    if (pressed.has("rotate-left")) orbit(1.4 * delta);
    if (pressed.has("rotate-right")) orbit(-1.4 * delta);
    if (pressed.has("zoom-in")) orbit(0, 1 - 1.4 * delta);
    if (pressed.has("zoom-out")) orbit(0, 1 + 1.4 * delta);
    clampTarget();
  };

  const update = (delta) => {
    applyKeyboard(delta);
    if (controls.enabled) controls.update(delta);
  };

  return { controls, update };
}
