import * as THREE from "three";
import { easeInOutCubic, clamp } from "../utils/helpers.js";

export const CAMERA_LIMITS = { minDistance: 28, maxDistance: 430, maxPolar: 1.2, minPolar: 0.18 };

export function createCamera(aspect) {
  const camera = new THREE.PerspectiveCamera(45, aspect, 1, 1800);
  camera.position.set(0, 330, 420);
  return camera;
}

// Vista desde la que se mira un punto: altura y distancia según la escala del objetivo.
export function viewFor(target, distance, azimuth = 0.35, polar = 0.95) {
  const offset = new THREE.Vector3().setFromSphericalCoords(distance, polar, azimuth);
  return { position: target.clone().add(offset), target: target.clone() };
}

/**
 * Transiciones suaves de cámara. Mientras hay un vuelo activo, los controles quedan en pausa.
 */
export function createCameraDirector(camera, controls) {
  let flight = null;

  const flyTo = ({ position, target }, duration = 1.6) =>
    new Promise((resolve) => {
      flight?.resolve();
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      flight = {
        fromPosition: camera.position.clone(),
        fromTarget: controls.target.clone(),
        toPosition: position.clone(),
        toTarget: target.clone(),
        duration: reduceMotion ? 0.001 : duration,
        elapsed: 0,
        resolve,
      };
      controls.enabled = false;
    });

  const update = (delta) => {
    if (!flight) return false;
    flight.elapsed += delta;
    const t = easeInOutCubic(clamp(flight.elapsed / flight.duration, 0, 1));
    camera.position.lerpVectors(flight.fromPosition, flight.toPosition, t);
    controls.target.lerpVectors(flight.fromTarget, flight.toTarget, t);
    // Arco suave: la cámara se eleva un poco a mitad del vuelo.
    camera.position.y += Math.sin(t * Math.PI) * flight.fromPosition.distanceTo(flight.toPosition) * 0.12;
    camera.lookAt(controls.target);
    if (t >= 1) {
      const { resolve } = flight;
      flight = null;
      controls.enabled = true;
      controls.update();
      resolve();
    }
    return true;
  };

  return { flyTo, update, isFlying: () => flight !== null };
}
