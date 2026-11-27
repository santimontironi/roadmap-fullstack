import * as THREE from "three";

const MAX_PIXEL_RATIO = 1.5;
const MIN_PIXEL_RATIO = 0.75;

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // La escena es estática: el mapa de sombras se dibuja una vez y se congela.
  renderer.shadowMap.autoUpdate = false;
  return renderer;
}

// Baja la resolución si el promedio de cuadros cae por debajo de ~45 fps (y la recupera si sobra margen).
export function createQualityGovernor(renderer, onChange) {
  let ratio = renderer.getPixelRatio();
  let accumulated = 0;
  let frames = 0;

  return (delta) => {
    accumulated += delta;
    frames++;
    if (accumulated < 2) return;
    const average = accumulated / frames;
    accumulated = 0;
    frames = 0;
    const ceiling = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    let next = ratio;
    if (average > 1 / 45 && ratio > MIN_PIXEL_RATIO) next = Math.max(MIN_PIXEL_RATIO, ratio - 0.25);
    else if (average < 1 / 58 && ratio < ceiling) next = Math.min(ceiling, ratio + 0.25);
    if (next !== ratio) {
      ratio = next;
      renderer.setPixelRatio(ratio);
      onChange();
    }
  };
}
