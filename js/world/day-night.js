import * as THREE from "three";
import { clamp, easeInOutCubic } from "../utils/helpers.js";
import { windowMaterial } from "./buildings.js";

// Ciclo día/noche: interpola colores e intensidades entre dos ambientes.
// La luna ocupa la misma dirección que el sol, así el mapa de sombras estático sigue siendo válido.

const TRANSITION_SECONDS = 2.2;

const DAY = {
  skyTop: new THREE.Color("#6f9fc4"),
  skyHorizon: new THREE.Color("#e9d7b0"),
  hemiSky: new THREE.Color("#d7e6f5"),
  hemiGround: new THREE.Color("#5d4a33"),
  hemiIntensity: 1.35,
  sunColor: new THREE.Color("#ffe1b0"),
  sunIntensity: 2.8,
  water: new THREE.Color("#3d7d8b"),
  clouds: new THREE.Color("#fbf6ec"),
  motes: new THREE.Color("#fff0c8"),
  motesSize: 1.4,
  exposure: 1.05,
  windows: 0,
};

const NIGHT = {
  skyTop: new THREE.Color("#070d22"),
  skyHorizon: new THREE.Color("#25304f"),
  hemiSky: new THREE.Color("#8092c4"),
  hemiGround: new THREE.Color("#2a2438"),
  hemiIntensity: 1.0,
  sunColor: new THREE.Color("#a9bcff"),
  sunIntensity: 1.25,
  water: new THREE.Color("#183247"),
  clouds: new THREE.Color("#7a84a8"),
  motes: new THREE.Color("#d6ff7a"),
  motesSize: 2.1,
  exposure: 1.05,
  windows: 1.6,
};

/**
 * @param {object} options
 * @param {(t:number) => void} options.onBlend avisa la mezcla día/noche al pipeline (resplandor).
 * @param {() => number} options.getGlowGain multiplicador del brillo de ventanas según la calidad gráfica.
 */
export function createDayNight({ renderer, scene, sky, lights, water, clouds, motes, onBlend, getGlowGain }) {
  let value = 0; // 0 = día, 1 = noche
  let from = 0;
  let to = 0;
  let elapsed = TRANSITION_SECONDS;

  const apply = (t) => {
    const mix = (a, b, target) => target.copy(a).lerp(b, t);
    mix(DAY.skyTop, NIGHT.skyTop, sky.uniforms.topColor.value);
    mix(DAY.skyHorizon, NIGHT.skyHorizon, sky.uniforms.horizonColor.value);
    sky.uniforms.night.value = t;
    scene.fog.color.copy(sky.uniforms.horizonColor.value);
    scene.background.copy(sky.uniforms.horizonColor.value);

    mix(DAY.hemiSky, NIGHT.hemiSky, lights.hemisphere.color);
    mix(DAY.hemiGround, NIGHT.hemiGround, lights.hemisphere.groundColor);
    lights.hemisphere.intensity = THREE.MathUtils.lerp(DAY.hemiIntensity, NIGHT.hemiIntensity, t);
    mix(DAY.sunColor, NIGHT.sunColor, lights.sun.color);
    lights.sun.intensity = THREE.MathUtils.lerp(DAY.sunIntensity, NIGHT.sunIntensity, t);

    mix(DAY.water, NIGHT.water, water.material.color);
    mix(DAY.clouds, NIGHT.clouds, clouds.material.color);
    mix(DAY.motes, NIGHT.motes, motes.material.color);
    motes.material.size = THREE.MathUtils.lerp(DAY.motesSize, NIGHT.motesSize, t);
    renderer.toneMappingExposure = THREE.MathUtils.lerp(DAY.exposure, NIGHT.exposure, t);
    windowMaterial.emissiveIntensity = THREE.MathUtils.lerp(DAY.windows, NIGHT.windows, t) * getGlowGain();
    onBlend(t);
  };

  return {
    /** Reaplica el ambiente actual (por ejemplo, tras cambiar la calidad gráfica). */
    refresh: () => apply(value),
    /** Cambia de ambiente; `instant` evita la transición (por ejemplo, al restaurar la preferencia guardada). */
    set(night, { instant = false } = {}) {
      to = night ? 1 : 0;
      from = value;
      elapsed = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? TRANSITION_SECONDS : 0;
      if (elapsed >= TRANSITION_SECONDS) {
        value = to;
        apply(value);
      }
    },
    update(delta) {
      if (elapsed >= TRANSITION_SECONDS) return;
      elapsed += delta;
      value = THREE.MathUtils.lerp(from, to, easeInOutCubic(clamp(elapsed / TRANSITION_SECONDS, 0, 1)));
      apply(value);
    },
  };
}
