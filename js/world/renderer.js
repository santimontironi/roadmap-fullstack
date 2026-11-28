import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const MIN_PIXEL_RATIO = 0.75;

// Baja es el render directo original. Media suma sombras más finas y resplandor (ventanas, antorchas,
// cristales y luciérnagas de noche). Alta agrega oclusión ambiental, sombras aún más nítidas y más resolución.
// El detalle del mundo (agua, césped, vegetación, fauna, terreno) lo ajusta cada módulo desde world-manager.js.
const QUALITY_PRESETS = {
  low: { maxPixelRatio: 1.5, shadowSize: 2048, shadowRadius: 1, bloom: false, ambientOcclusion: false },
  medium: { maxPixelRatio: 2, shadowSize: 4096, shadowRadius: 1.5, bloom: true, ambientOcclusion: false },
  high: { maxPixelRatio: 3, shadowSize: 6144, shadowRadius: 1.5, bloom: true, ambientOcclusion: true },
};

// Solo brilla lo que supera el blanco, así los emblemas (blancos, sin iluminar) quedan fuera. Con resplandor
// activo las ventanas emiten más (glowGain) para pasar ese umbral. Es sutil de día y se intensifica de noche.
const BLOOM = { threshold: 1.05, radius: 0.45, dayStrength: 0.08, nightStrength: 0.9, glowGain: 2.4 };

// La oclusión ambiental se calcula solo con geometría opaca: los emblemas (planos transparentes)
// y el agua dejaban manchas oscuras. El césped también se excluye: su viento vive en su propio shader.
// Extiende el ocultamiento que GTAOPass ya hace con puntos y líneas.
class OpaqueGTAOPass extends GTAOPass {
  _overrideVisibility() {
    super._overrideVisibility();
    this.scene.traverse((object) => {
      const skip = object.material?.transparent || object.userData.skipAmbientOcclusion;
      if ((object.isMesh || object.isSprite) && object.visible && skip) {
        object.visible = false;
        this._visibilityCache.push(object);
      }
    });
  }
}

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, QUALITY_PRESETS.low.maxPixelRatio));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // La escena es estática: el mapa de sombras se dibuja una vez y se congela.
  renderer.shadowMap.autoUpdate = false;
  return renderer;
}

/**
 * Pipeline de dibujo según la calidad elegida. El post-procesado se crea recién la primera vez
 * que una calidad lo necesita, así la calidad baja no paga su memoria.
 */
export function createRenderPipeline({ renderer, scene, camera, sun }) {
  let preset = QUALITY_PRESETS.low;
  let post = null;
  let night = 0;

  const size = () => renderer.getSize(new THREE.Vector2());
  const ceiling = () => Math.min(window.devicePixelRatio, preset.maxPixelRatio);

  const applyBloomMix = () => {
    if (!post) return;
    post.bloom.strength = THREE.MathUtils.lerp(BLOOM.dayStrength, BLOOM.nightStrength, night);
  };

  const createPost = () => {
    const { x: width, y: height } = size();
    // Render target con multisampling para no perder el antialiasing nativo al pasar por el composer.
    const target = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EffectComposer(renderer, target);
    const ambientOcclusion = new OpaqueGTAOPass(scene, camera, width, height);
    ambientOcclusion.updateGtaoMaterial({ radius: 4, thickness: 4, distanceFallOff: 1, scale: 1.2, samples: 24 });
    ambientOcclusion.blendIntensity = 0.85;
    const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), BLOOM.dayStrength, BLOOM.radius, BLOOM.threshold);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(ambientOcclusion);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    return { composer, ambientOcclusion, bloom };
  };

  const syncPostSize = () => {
    if (!post) return;
    const { x: width, y: height } = size();
    post.composer.setPixelRatio(renderer.getPixelRatio());
    post.composer.setSize(width, height);
  };

  const usesPost = () => preset.bloom || preset.ambientOcclusion;

  return {
    /** @param {"low"|"medium"|"high"} level */
    setQuality(level) {
      preset = QUALITY_PRESETS[level] ?? QUALITY_PRESETS.low;

      const shadowSize = Math.min(preset.shadowSize, renderer.capabilities.maxTextureSize);
      if (sun.shadow.mapSize.x !== shadowSize) {
        sun.shadow.mapSize.set(shadowSize, shadowSize);
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
      }
      sun.shadow.radius = preset.shadowRadius;
      renderer.shadowMap.needsUpdate = true;

      if (usesPost() && !post) {
        post = createPost();
        applyBloomMix();
      }
      if (post) {
        post.bloom.enabled = preset.bloom;
        post.ambientOcclusion.enabled = preset.ambientOcclusion;
      }

      renderer.setPixelRatio(ceiling());
      syncPostSize();
    },
    /** 0 = día, 1 = noche. */
    setNight(value) {
      night = value;
      applyBloomMix();
    },
    setSize(width, height) {
      renderer.setSize(width, height, false);
      syncPostSize();
    },
    render(delta) {
      if (usesPost()) post.composer.render(delta);
      else renderer.render(scene, camera);
    },
    /** Resolución máxima de la calidad actual (para el regulador de cuadros). */
    ceiling,
    /** Multiplicador del brillo de las luces del reino: solo sube cuando hay resplandor. */
    glowGain: () => (preset.bloom ? BLOOM.glowGain : 1),
  };
}

// Baja la resolución si el promedio de cuadros cae por debajo de ~45 fps (y la recupera si sobra margen).
export function createQualityGovernor(renderer, getCeiling, onChange) {
  let accumulated = 0;
  let frames = 0;

  return (delta) => {
    accumulated += delta;
    frames++;
    if (accumulated < 2) return;
    const average = accumulated / frames;
    accumulated = 0;
    frames = 0;
    const ratio = renderer.getPixelRatio();
    const ceiling = getCeiling();
    let next = Math.min(ratio, ceiling);
    if (average > 1 / 45 && next > MIN_PIXEL_RATIO) next = Math.max(MIN_PIXEL_RATIO, next - 0.25);
    else if (average < 1 / 58 && next < ceiling) next = Math.min(ceiling, next + 0.25);
    if (next !== ratio) {
      renderer.setPixelRatio(next);
      onChange();
    }
  };
}
