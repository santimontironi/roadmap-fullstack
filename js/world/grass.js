import * as THREE from "three";
import { createRandom, fbm } from "../utils/helpers.js";

// Césped 3D para la calidad alta: matas de hojas instanciadas que se mecen con el viento.
// Se construye recién la primera vez que se activa, así las otras calidades no pagan su costo.

const SPACING = 1.15;
const BLADES_PER_TUFT = 6;
const BLADE_SEGMENTS = 3;
const FADE = { start: 120, end: 190 }; // distancia a la cámara donde las matas se encogen hasta desaparecer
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

function createGrassMaterial(time) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <project_vertex>",
        /* glsl */ `
        vec3 tuftOrigin = instanceMatrix[3].xyz;
        float fade = 1.0 - smoothstep(${FADE.start.toFixed(1)}, ${FADE.end.toFixed(1)}, distance(tuftOrigin, cameraPosition));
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

/**
 * @param {THREE.Scene} scene
 * @param {object} terrain heightAt, slopeAt, colorAt y roadDistance del terreno.
 * @param {{x:number, z:number, radius:number}[]} blockers zonas sin césped (edificios y explanadas).
 */
export function createGrass(scene, { heightAt, slopeAt, colorAt, roadDistance }, blockers) {
  const time = { value: 0 };
  let mesh = null;

  const build = () => {
    const random = createRandom(99);
    const spots = [];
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
        spots.push([px, h - 0.05, pz]);
      }
    }

    const instances = new THREE.InstancedMesh(createTuftGeometry(), createGrassMaterial(time), spots.length);
    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const color = new THREE.Color();
    spots.forEach(([x, y, z], i) => {
      const size = 0.75 + random() * 0.6;
      rotation.setFromAxisAngle(up, random() * Math.PI * 2);
      matrix.compose(position.set(x, y, z), rotation, scale.set(size, size * (0.8 + random() * 0.5), size));
      instances.setMatrixAt(i, matrix);
      colorAt(x, z, color).multiplyScalar(0.9 + random() * 0.35);
      instances.setColorAt(i, color);
    });
    instances.receiveShadow = true;
    instances.frustumCulled = false;
    instances.layers.set(GRASS_LAYER);
    instances.userData.skipAmbientOcclusion = true;
    instances.name = "grass";
    scene.add(instances);
    return instances;
  };

  return {
    setEnabled(enabled) {
      if (enabled && !mesh) mesh = build();
      if (mesh) mesh.visible = enabled;
    },
    update(elapsed) {
      time.value = elapsed;
    },
  };
}
