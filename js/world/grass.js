import * as THREE from "three";
import { createRandom, fbm } from "../utils/helpers.js";

// Césped 3D: matas de hojas instanciadas que se mecen con el viento.
// Media lo muestra cerca de la cámara; alta lo dibuja en toda la isla y suma flores silvestres.
// Se construye recién la primera vez que se activa, así la calidad baja no paga su costo.

const SPACING = 1.1;
const BLADES_PER_TUFT = 6;
const BLADE_SEGMENTS = 3;
// Distancia a la cámara donde las matas se encogen hasta desaparecer.
const FADE = { medium: [90, 150], high: [1400, 1600] };
// Capa propia: la cámara principal la ve, pero el reflejo del agua y los rayos de selección no.
export const GRASS_LAYER = 1;

function createTuftGeometry() {
  const random = createRandom(7);
  const positions = [];
  const colors = [];
  const indices = [];

  for (let b = 0; b < BLADES_PER_TUFT; b++) {
    const angle = random() * Math.PI * 2;
    const radius = random() * 0.38;
    const baseX = Math.cos(angle) * radius;
    const baseZ = Math.sin(angle) * radius;
    const facing = random() * Math.PI;
    const sideX = Math.cos(facing);
    const sideZ = Math.sin(facing);
    const height = 0.55 + random() * 0.6;
    const halfWidth = 0.05 + random() * 0.03;
    const lean = (random() - 0.5) * 0.5;
    const first = positions.length / 3;

    for (let s = 0; s <= BLADE_SEGMENTS; s++) {
      const t = s / BLADE_SEGMENTS;
      const width = s === BLADE_SEGMENTS ? 0 : halfWidth * (1 - t * 0.8);
      const x = baseX + Math.cos(angle) * lean * t * t;
      const z = baseZ + Math.sin(angle) * lean * t * t;
      const shade = 0.55 + t * 0.55; // base en sombra, punta iluminada
      for (const side of s === BLADE_SEGMENTS ? [0] : [-1, 1]) {
        positions.push(x + sideX * width * side, height * t, z + sideZ * width * side);
        colors.push(shade, shade, shade);
      }
    }
    for (let s = 0; s < BLADE_SEGMENTS; s++) {
      const a = first + s * 2;
      if (s === BLADE_SEGMENTS - 1) indices.push(a, a + 1, a + 2);
      else indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  return finishGeometry(positions, colors, indices);
}

// Flor: corola de cinco pétalos mirando hacia arriba, sobre la altura media de las matas.
function createFlowerGeometry() {
  const positions = [0, 0.62, 0];
  const colors = [1.15, 1.05, 0.6]; // centro amarillento
  const indices = [];
  const petals = 10;
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2;
    const radius = i % 2 ? 0.07 : 0.15;
    positions.push(Math.cos(angle) * radius, 0.6 + (i % 2 ? 0 : 0.03), Math.sin(angle) * radius);
    colors.push(1, 1, 1);
    indices.push(0, 1 + i, 1 + ((i + 1) % petals));
  }
  return finishGeometry(positions, colors, indices);
}

function finishGeometry(positions, colors, indices) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  // Normales hacia arriba: las hojas se iluminan como el suelo y no se ven negras de perfil.
  const normals = new Float32Array(positions.length);
  for (let i = 1; i < normals.length; i += 3) normals[i] = 1;
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}

function createGrassMaterial(uniforms) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;\nuniform float uFadeStart;\nuniform float uFadeEnd;")
      .replace(
        "#include <project_vertex>",
        /* glsl */ `
        vec3 tuftOrigin = instanceMatrix[3].xyz;
        float fade = 1.0 - smoothstep(uFadeStart, uFadeEnd, distance(tuftOrigin, cameraPosition));
        transformed *= fade;
        vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
        // Viento en coordenadas del mundo: ráfagas que recorren la isla en la misma dirección.
        float gust = sin(uTime * 1.3 + tuftOrigin.x * 0.08 + tuftOrigin.z * 0.05) * 0.6
                   + sin(uTime * 2.9 + tuftOrigin.x * 0.31 - tuftOrigin.z * 0.23) * 0.4;
        float bend = transformed.y * transformed.y;
        mvPosition.xz += vec2(0.8, 0.45) * (gust * 0.22 + 0.12) * bend;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`,
      );
  };
  return material;
}

const FLOWER_COLORS = ["#fff8ee", "#ffd34d", "#c9a4ff", "#ff9fb4", "#fff8ee"].map((hex) => new THREE.Color(hex));

/**
 * @param {THREE.Scene} scene
 * @param {object} terrain heightAt, slopeAt, colorAt y roadDistance del terreno.
 * @param {{x:number, z:number, radius:number}[]} blockers zonas sin césped (edificios y explanadas).
 */
export function createGrass(scene, { heightAt, slopeAt, colorAt, roadDistance }, blockers) {
  const uniforms = { uTime: { value: 0 }, uFadeStart: { value: 0 }, uFadeEnd: { value: 1 } };
  let meshes = null;

  const build = () => {
    const random = createRandom(99);
    const tufts = [];
    const flowers = [];
    for (let x = -215; x <= 215; x += SPACING) {
      for (let z = -215; z <= 215; z += SPACING) {
        const px = x + (random() - 0.5) * SPACING;
        const pz = z + (random() - 0.5) * SPACING;
        const h = heightAt(px, pz);
        if (h < 1.9 || h > 30 || slopeAt(px, pz) > 0.6) continue;
        // Claros naturales: el césped se ralea en manchas en vez de cubrir todo por igual.
        if (random() > 0.35 + fbm(px * 0.05 - 9, pz * 0.05 + 4, 3)) continue;
        if (roadDistance(px, pz) < 3.4) continue;
        if (blockers.some((b) => Math.hypot(px - b.x, pz - b.z) < b.radius)) continue;
        tufts.push([px, h - 0.05, pz]);
        // Las flores se agrupan en praderas.
        if (random() < 0.22 * Math.max(0, fbm(px * 0.03 + 50, pz * 0.03 - 20, 2) - 0.45) * 6) flowers.push([px + 0.3, h - 0.05, pz - 0.2]);
      }
    }

    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const color = new THREE.Color();
    const material = createGrassMaterial(uniforms);

    const instance = (geometry, spots, colorFor) => {
      const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
      spots.forEach(([x, y, z], i) => {
        const size = 0.75 + random() * 0.6;
        rotation.setFromAxisAngle(up, random() * Math.PI * 2);
        matrix.compose(position.set(x, y, z), rotation, scale.set(size, size * (0.8 + random() * 0.5), size));
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, colorFor(x, z, color));
      });
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.layers.set(GRASS_LAYER);
      mesh.userData.skipAmbientOcclusion = true;
      scene.add(mesh);
      return mesh;
    };

    return {
      grass: instance(createTuftGeometry(), tufts, (x, z, target) => colorAt(x, z, target).multiplyScalar(0.9 + random() * 0.35)),
      flowers: instance(createFlowerGeometry(), flowers, (x, z, target) => target.copy(FLOWER_COLORS[Math.floor(random() * FLOWER_COLORS.length)])),
    };
  };

  return {
    /** @param {"low"|"medium"|"high"} level */
    setQuality(level) {
      const fade = FADE[level];
      if (fade && !meshes) meshes = build();
      if (!meshes) return;
      meshes.grass.visible = Boolean(fade);
      meshes.flowers.visible = level === "high";
      if (fade) [uniforms.uFadeStart.value, uniforms.uFadeEnd.value] = fade;
    },
    update(elapsed) {
      uniforms.uTime.value = elapsed;
    },
  };
}
