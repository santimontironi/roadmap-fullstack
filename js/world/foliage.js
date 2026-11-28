import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createRandom, fbm, tileableFbm } from "../utils/helpers.js";
import { createGrayTexture } from "../utils/resource-manager.js";

// Vegetación detallada para la calidad alta: pinos con ramas en capas irregulares, árboles de copa
// frondosa, arbustos y rocas con musgo. Corteza, hojas y roca llevan texturas procedurales con relieve,
// los colores oscurecen hacia el interior (oclusión falsa) y las copas se mecen con el viento.
// Todo se crea recién la primera vez que se elige la calidad alta.

const COLORS = {
  bark: new THREE.Color("#6b4a30"),
  pineDark: new THREE.Color("#22442a"),
  pineLight: new THREE.Color("#5f8f4c"),
  leafDark: new THREE.Color("#3c6a2c"),
  leafLight: new THREE.Color("#94bd5a"),
  rock: new THREE.Color("#8d877c"),
  moss: new THREE.Color("#5e7a3a"),
};

const textures = {
  bark: () => createGrayTexture(512, (u, v) => 0.55 + tileableFbm(u * 6 % 1, v, 4, 3) * 0.35 + tileableFbm(u, v, 32, 2) * 0.15, 2),
  leaves: () => createGrayTexture(512, (u, v) => 0.6 + Math.pow(tileableFbm(u, v, 16, 3), 2) * 0.55 + tileableFbm(u, v, 64, 1) * 0.1, 3),
  rock: () => createGrayTexture(512, (u, v) => 0.62 + tileableFbm(u, v, 6, 5) * 0.3 + tileableFbm(u, v, 48, 2) * 0.12, 2),
};

/** Pinta cada vértice con `colorAt(position, color)` y deja la geometría sin índice para poder fusionarla. */
function paint(geometry, colorAt) {
  const prepared = geometry.index ? geometry.toNonIndexed() : geometry;
  const position = prepared.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const point = new THREE.Vector3();
  const color = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    colorAt(point.fromBufferAttribute(position, i), color);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  prepared.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return prepared;
}

const trunk = (radiusTop, radiusBottom, height) =>
  paint(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 9, 3).translate(0, height / 2, 0), (p, c) =>
    c.copy(COLORS.bark).multiplyScalar(0.7 + Math.min(p.y / height, 1) * 0.3),
  );

/** Masa de hojas irregular: esfera deformada con normales radiales para un sombreado suave. */
function leafBlob(center, radius, seed, detail = 2) {
  const geometry = new THREE.IcosahedronGeometry(1, detail);
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const direction = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    direction.fromBufferAttribute(position, i).normalize();
    const bump = fbm(direction.x * 2.2 + seed, direction.y * 2.2 + direction.z * 1.7, 3);
    const r = radius * (0.78 + bump * 0.45);
    position.setXYZ(i, center.x + direction.x * r, center.y + direction.y * r * 0.85, center.z + direction.z * r);
    normal.setXYZ(i, direction.x, direction.y, direction.z);
  }
  return geometry;
}

function createPine() {
  const layers = [];
  const top = 7.2;
  for (let i = 0; i < 6; i++) {
    const radius = 2.4 - i * 0.36;
    const height = 2.1 - i * 0.12;
    const cone = new THREE.ConeGeometry(radius, height, 20, 4).translate(0, 1.6 + i * 0.95, 0);
    const position = cone.attributes.position;
    const baseY = 1.6 + i * 0.95 - height / 2;
    for (let v = 0; v < position.count; v++) {
      const x = position.getX(v);
      const z = position.getZ(v);
      const ring = Math.hypot(x, z);
      if (ring < 0.01) continue;
      const angle = Math.atan2(z, x);
      // Puntas de rama alternadas y caídas: el borde de cada capa deja de ser un círculo perfecto.
      const tip = (Math.round(((angle + Math.PI) / (Math.PI * 2)) * 20) % 2 ? 1.12 : 0.9) + Math.sin(angle * 3 + i * 1.7) * 0.06;
      const edge = ring / radius;
      position.setX(v, x * tip);
      position.setZ(v, z * tip);
      position.setY(v, position.getY(v) - edge * edge * 0.35);
    }
    cone.computeVertexNormals();
    layers.push(
      paint(cone, (p, c) => {
        const exposure = Math.hypot(p.x, p.z) / radius; // más claro hacia las puntas
        const lift = (p.y - baseY) / height;
        return c.copy(COLORS.pineDark).lerp(COLORS.pineLight, Math.min(1, exposure * 0.6 + (p.y / top) * 0.35 + lift * 0.1));
      }),
    );
  }
  return mergeGeometries([trunk(0.16, 0.36, 2.4), mergeGeometries(layers)], true);
}

function createBroadleaf() {
  const random = createRandom(11);
  const branches = [-0.7, 0.9].map((tilt, i) => {
    const branch = trunk(0.07, 0.14, 1.6);
    branch.rotateZ(tilt).rotateY(i * 2.4).translate(0, 2.1, 0);
    return branch;
  });
  const blobs = [];
  const canopyCenter = new THREE.Vector3(0, 4, 0);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + random();
    const spread = i === 0 ? 0 : 1 + random() * 0.6;
    const center = new THREE.Vector3(Math.cos(angle) * spread, 4 + (random() - 0.3) * 1.2 + (i === 0 ? 0.7 : 0), Math.sin(angle) * spread);
    blobs.push(
      paint(leafBlob(center, i === 0 ? 1.7 : 1.1 + random() * 0.5, i * 13.7, i === 0 ? 3 : 2), (p, c) => {
        const outward = p.clone().sub(canopyCenter);
        const light = 0.45 + (outward.y / 2.6) * 0.3 + (outward.length() / 2.8) * 0.3;
        return c.copy(COLORS.leafDark).lerp(COLORS.leafLight, Math.min(1, Math.max(0, light)));
      }),
    );
  }
  return mergeGeometries([mergeGeometries([trunk(0.2, 0.42, 3), ...branches]), mergeGeometries(blobs)], true);
}

function createBush() {
  const random = createRandom(21);
  const blobs = [];
  for (let i = 0; i < 4; i++) {
    const angle = random() * Math.PI * 2;
    const center = new THREE.Vector3(Math.cos(angle) * 0.6, 0.55 + random() * 0.25, Math.sin(angle) * 0.6);
    blobs.push(
      paint(leafBlob(center, 0.6 + random() * 0.3, 40 + i * 7, 1), (p, c) =>
        c.copy(COLORS.leafDark).lerp(COLORS.leafLight, Math.min(1, 0.25 + p.y * 0.45)),
      ),
    );
  }
  return mergeGeometries(blobs);
}

function createRock() {
  const geometry = new THREE.IcosahedronGeometry(1, 3);
  const position = geometry.attributes.position;
  const direction = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    direction.fromBufferAttribute(position, i).normalize();
    const r = 0.75 + fbm(direction.x * 1.8 + 3, direction.z * 1.8 + direction.y * 1.3, 4) * 0.55;
    position.setXYZ(i, direction.x * r, Math.max(direction.y * r, -0.35), direction.z * r);
  }
  geometry.computeVertexNormals();
  // Musgo en las caras que miran hacia arriba.
  return paint(geometry, (p, c) => c.copy(COLORS.rock).lerp(COLORS.moss, Math.max(0, Math.min(1, (p.y - 0.25) * 1.6)) * 0.7));
}

// Las copas se mecen según la altura sobre el suelo; el tronco queda quieto.
function addWind(material, time) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        vec3 plantOrigin = instanceMatrix[3].xyz;
        float sway = sin(uTime * 1.1 + plantOrigin.x * 0.05 + plantOrigin.z * 0.07) * 0.6
                   + sin(uTime * 2.4 + plantOrigin.x * 0.21) * 0.25;
        float reach = max(transformed.y - 1.4, 0.0);
        float flutter = sin(uTime * 7.0 + position.x * 3.1 + position.z * 2.3) * 0.025 * step(0.01, reach);
        transformed.x += sway * reach * reach * 0.012 + flutter;
        transformed.z += sway * reach * reach * 0.007 + flutter;`,
      );
  };
  return material;
}

/** Geometrías y materiales detallados. Los árboles usan dos materiales: corteza (grupo 0) y hojas (grupo 1). */
export function createDetailedFoliage() {
  const time = { value: 0 };
  const bark = textures.bark();
  const leaves = textures.leaves();
  const rockTexture = textures.rock();
  const barkMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, map: bark, bumpMap: bark, bumpScale: 1, roughness: 0.95 });
  const leafMaterial = addWind(new THREE.MeshStandardMaterial({ vertexColors: true, map: leaves, bumpMap: leaves, bumpScale: 1, roughness: 0.8 }), time);
  const rockMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, map: rockTexture, bumpMap: rockTexture, bumpScale: 1, roughness: 0.92, flatShading: true });

  return {
    pine: { geometry: createPine(), material: [barkMaterial, leafMaterial] },
    broadleaf: { geometry: createBroadleaf(), material: [barkMaterial, leafMaterial] },
    bush: { geometry: createBush(), material: leafMaterial },
    rock: { geometry: createRock(), material: rockMaterial },
    update: (elapsed) => {
      time.value = elapsed;
    },
  };
}
