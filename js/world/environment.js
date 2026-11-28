import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Water } from "three/addons/objects/Water.js";
import { createRandom, fbm, tileableFbm } from "../utils/helpers.js";
import { createCanvasTexture } from "../utils/resource-manager.js";
import { createCottageGeometry, createRockGeometry, windowMaterial } from "./buildings.js";
import { SKY } from "./scene.js";

// Ambiente: luces, cielo, agua, nubes, partículas, vegetación y aldeas decorativas.

export function createLights(scene) {
  const hemisphere = new THREE.HemisphereLight("#d7e6f5", "#5d4a33", 1.35);
  scene.add(hemisphere);

  const sun = new THREE.DirectionalLight("#ffe1b0", 2.8);
  sun.position.set(-170, 210, 150);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -235, right: 235, top: 235, bottom: -235, near: 20, far: 720 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.5;
  scene.add(sun, sun.target);
  return { hemisphere, sun };
}

export function createSky(scene) {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: SKY.top.clone() },
      horizonColor: { value: SKY.horizon.clone() },
      sunDirection: { value: new THREE.Vector3(-170, 210, 150).normalize() },
      night: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDirection;
      void main() {
        vDirection = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 sunDirection;
      uniform float night;
      varying vec3 vDirection;

      float hash(vec3 p) {
        return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
      }

      void main() {
        vec3 direction = normalize(vDirection);
        float height = clamp(direction.y, 0.0, 1.0);
        vec3 color = mix(horizonColor, topColor, pow(height, 0.55));
        float facing = max(dot(direction, sunDirection), 0.0);

        // Día: resplandor del sol. Noche: disco y halo de la luna en la misma dirección.
        color += vec3(1.0, 0.85, 0.6) * pow(facing, 64.0) * 0.6 * (1.0 - night);
        float moon = smoothstep(0.99935, 0.9996, facing) + pow(facing, 220.0) * 0.4;
        color += vec3(0.85, 0.9, 1.0) * moon * night;

        // Estrellas: celdas pseudoaleatorias que se desvanecen hacia el horizonte.
        float star = step(0.9978, hash(floor(direction * 240.0))) * smoothstep(0.02, 0.3, direction.y);
        color += vec3(star) * night * 0.85;
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), material);
  sky.name = "sky";
  sky.frustumCulled = false;
  scene.add(sky);
  return { uniforms: material.uniforms };
}

// Mapa de normales repetible a partir de ruido fractal sin costuras (sin descargar texturas).
function createWaterNormalTexture(size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  const image = context.createImageData(size, size);
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) heights[y * size + x] = tileableFbm(x / size, y / size, 6, 5);
  }
  const heightAt = (x, y) => heights[((y + size) % size) * size + ((x + size) % size)];
  const normal = new THREE.Vector3();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = heightAt(x + 1, y) - heightAt(x - 1, y);
      const dy = heightAt(x, y + 1) - heightAt(x, y - 1);
      normal.set(-dx * 18, -dy * 18, 1).normalize();
      const i = (y * size + x) * 4;
      image.data[i] = (normal.x * 0.5 + 0.5) * 255;
      image.data[i + 1] = (normal.y * 0.5 + 0.5) * 255;
      image.data[i + 2] = (normal.z * 0.5 + 0.5) * 255;
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(90, 90);
  return texture;
}

/**
 * Agua simple para calidad baja y media; en alta se reemplaza por agua con reflejos reales de la isla,
 * oleaje animado en varias capas y brillo especular del sol (addon `Water` de Three.js).
 * `color` es compartido por ambas versiones, así el ciclo día/noche las tiñe por igual.
 */
export function createWater(scene, sun) {
  const color = new THREE.Color("#3d7d8b");
  const normalMap = createWaterNormalTexture();
  const geometry = new THREE.PlaneGeometry(2600, 2600);
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.22,
    metalness: 0.05,
    transparent: true,
    opacity: 0.84,
    normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
  });
  const simple = new THREE.Mesh(geometry, material);
  simple.rotation.x = -Math.PI / 2;
  simple.name = "water";
  simple.receiveShadow = true;
  scene.add(simple);

  let reflective = null;
  const createReflective = () => {
    const mesh = new Water(geometry, {
      textureWidth: 1024,
      textureHeight: 1024,
      waterNormals: normalMap,
      sunDirection: sun.position.clone().normalize(),
      distortionScale: 2.6,
      alpha: 0.86,
      fog: true,
    });
    const { uniforms } = mesh.material;
    uniforms.waterColor.value = color;
    uniforms.sunColor.value = sun.color;
    uniforms.size.value = 3.2;
    // Transparente para ver el lecho poco profundo y para quedar fuera de la oclusión ambiental.
    mesh.material.transparent = true;
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    mesh.name = "water";
    scene.add(mesh);
    return mesh;
  };

  return {
    color,
    setReflective(enabled) {
      if (enabled && !reflective) reflective = createReflective();
      simple.visible = !enabled;
      if (reflective) reflective.visible = enabled;
    },
    update: (time) => {
      normalMap.offset.set(time * 0.012, time * 0.007);
      if (reflective?.visible) reflective.material.uniforms.time.value = time * 0.6;
    },
  };
}

export function createClouds(scene) {
  const random = createRandom(31);
  const puff = new THREE.IcosahedronGeometry(1, 1);
  const parts = [];
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: "#fbf6ec", roughness: 1, flatShading: true, transparent: true, opacity: 0.92 });

  for (let c = 0; c < 9; c++) {
    for (let p = 0; p < 6; p++) {
      const scale = 7 + random() * 9;
      const geometry = puff.clone();
      geometry.scale(scale * 1.4, scale * 0.75, scale);
      geometry.translate((random() - 0.5) * 34, random() * 6, (random() - 0.5) * 16);
      parts.push(geometry);
    }
    const cloud = new THREE.Mesh(mergeGeometries(parts.splice(0)), material);
    cloud.position.set((random() - 0.5) * 640, 95 + random() * 40, (random() - 0.5) * 560);
    cloud.userData.speed = 2 + random() * 3;
    group.add(cloud);
  }
  puff.dispose();
  scene.add(group);

  return {
    material,
    update: (delta) => {
      for (const cloud of group.children) {
        cloud.position.x += cloud.userData.speed * delta;
        if (cloud.position.x > 360) cloud.position.x = -360;
      }
    },
  };
}

// Motas de luz flotando sobre la isla: partículas moderadas para dar atmósfera.
export function createMotes(scene, heightAt) {
  const random = createRandom(12);
  const count = 260;
  const base = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const x = (random() - 0.5) * 360;
    const z = (random() - 0.5) * 360;
    base.set([x, Math.max(1, heightAt(x, z)) + 2 + random() * 14, z], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  const positions = base.slice();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const context = sprite.getContext("2d");
  const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, "rgba(255,240,200,1)");
  gradient.addColorStop(1, "rgba(255,240,200,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 32, 32);

  const material = new THREE.PointsMaterial({
    size: 1.4,
    map: createCanvasTexture(sprite),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.75,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);

  return {
    material,
    update: (time) => {
      for (let i = 0; i < count; i++) {
        positions[i * 3] = base[i * 3] + Math.sin(time * 0.3 + i) * 1.5;
        positions[i * 3 + 1] = base[i * 3 + 1] + Math.sin(time * 0.6 + i * 1.7) * 0.8;
      }
      geometry.attributes.position.needsUpdate = true;
    },
  };
}

function createTreeGeometries() {
  const tint = (geometry, color) => {
    const c = new THREE.Color(color);
    const prepared = geometry.index ? geometry.toNonIndexed() : geometry;
    prepared.deleteAttribute("uv");
    const colors = new Float32Array(prepared.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([c.r, c.g, c.b], i);
    prepared.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return prepared;
  };
  const trunk = (height) => tint(new THREE.CylinderGeometry(0.25, 0.4, height, 5).translate(0, height / 2, 0), "#5c3f27");

  const pine = mergeGeometries([
    trunk(1.6),
    tint(new THREE.ConeGeometry(2.1, 3.4, 7).translate(0, 2.8, 0), "#3e6b3a"),
    tint(new THREE.ConeGeometry(1.6, 2.8, 7).translate(0, 4.4, 0), "#457541"),
    tint(new THREE.ConeGeometry(1.0, 2.2, 7).translate(0, 5.8, 0), "#4f8048"),
  ]);
  const broadleaf = mergeGeometries([
    trunk(2),
    tint(new THREE.IcosahedronGeometry(2.1, 0).translate(0, 3.6, 0), "#6c9a45"),
    tint(new THREE.IcosahedronGeometry(1.4, 0).translate(0.9, 4.6, 0.4), "#7aa64f"),
  ]);
  return { pine, broadleaf };
}

/**
 * Bosques, rocas y cabañas distribuidos sobre el terreno, evitando caminos, agua y edificios.
 */
export function createVegetation(scene, { heightAt, slopeAt, roadDistance, blockers, villages }) {
  const random = createRandom(2024);
  const isBlocked = (x, z, margin) => blockers.some((b) => Math.hypot(x - b.x, z - b.z) < b.radius + margin);
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 });
  const { pine, broadleaf } = createTreeGeometries();
  const trees = { pine: [], broadleaf: [] };

  for (let x = -220; x <= 220; x += 4.2) {
    for (let z = -220; z <= 220; z += 4.2) {
      const px = x + (random() - 0.5) * 3.6;
      const pz = z + (random() - 0.5) * 3.6;
      const forest = fbm(px * 0.018 + 40, pz * 0.018 - 13, 3);
      if (forest < 0.5 || random() > (forest - 0.5) * 3.2) continue;
      const h = heightAt(px, pz);
      if (h < 1.8 || h > 34 || slopeAt(px, pz) > 0.8) continue;
      if (roadDistance(px, pz) < 4.5 || isBlocked(px, pz, 4)) continue;
      const type = h > 13 || pz < -60 ? "pine" : random() < 0.55 ? "broadleaf" : "pine";
      trees[type].push({ x: px, y: h - 0.2, z: pz, scale: 0.8 + random() * 0.65, rotation: random() * Math.PI * 2 });
    }
  }

  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const color = new THREE.Color();

  const instanced = (geometry, items, mat, colorJitter = 0.12) => {
    const mesh = new THREE.InstancedMesh(geometry, mat, items.length);
    items.forEach((item, i) => {
      quaternion.setFromAxisAngle(up, item.rotation);
      const scale = item.scaleVector ?? new THREE.Vector3(item.scale, item.scale, item.scale);
      matrix.compose(new THREE.Vector3(item.x, item.y, item.z), quaternion, scale);
      mesh.setMatrixAt(i, matrix);
      const shade = 1 - colorJitter + random() * colorJitter * 2;
      mesh.setColorAt(i, color.setRGB(shade, shade, shade));
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
    return mesh;
  };

  instanced(pine, trees.pine, material);
  instanced(broadleaf, trees.broadleaf, material);

  // Rocas: más abundantes en las montañas y en la costa.
  const rocks = [];
  for (let i = 0; i < 520 && rocks.length < 260; i++) {
    const x = (random() - 0.5) * 420;
    const z = (random() - 0.5) * 420;
    const h = heightAt(x, z);
    const mountainous = h > 14 || slopeAt(x, z) > 0.5;
    if (h < 0.6 || (!mountainous && random() > 0.25)) continue;
    if (roadDistance(x, z) < 4 || isBlocked(x, z, 3)) continue;
    const s = 0.6 + random() * (mountainous ? 2.6 : 1.2);
    rocks.push({ x, y: h - s * 0.3, z, rotation: random() * 6, scaleVector: new THREE.Vector3(s * 1.3, s, s) });
  }
  const rockMaterial = new THREE.MeshStandardMaterial({ color: "#8b857a", flatShading: true, roughness: 1 });
  instanced(createRockGeometry(), rocks, rockMaterial, 0.18);

  // Cabañas alrededor de los centros de algunas regiones para que se sientan habitadas.
  const cottages = [];
  for (const village of villages) {
    for (let attempt = 0; attempt < 60 && cottages.filter((c) => c.village === village).length < village.count; attempt++) {
      const angle = random() * Math.PI * 2;
      const distance = 12 + random() * village.spread;
      const x = village.center[0] + Math.cos(angle) * distance;
      const z = village.center[1] + Math.sin(angle) * distance;
      const h = heightAt(x, z);
      if (h < 1.6 || slopeAt(x, z) > 0.45 || roadDistance(x, z) < 5 || isBlocked(x, z, 4)) continue;
      if (cottages.some((c) => Math.hypot(c.x - x, c.z - z) < 7)) continue;
      cottages.push({ village, x, y: h - 0.1, z, scale: 0.9 + random() * 0.3, rotation: random() * Math.PI * 2 });
    }
  }
  const cottageMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 });
  const cottage = createCottageGeometry();
  instanced(cottage.body, cottages, cottageMaterial, 0.08);
  instanced(cottage.glow, cottages, windowMaterial, 0);
}
