import * as THREE from "three";
import { clamp, lerp, smoothstep, fbm, tileableFbm, distanceToPolyline } from "../utils/helpers.js";
import { createGrayTexture } from "../utils/resource-manager.js";

// Geografía fija de la isla: el relieve se calcula de forma procedural y determinista.
const WORLD_SIZE = 520;
const SEGMENTS = 240;
const ISLAND_RADIUS = 212;

const GEOGRAPHY = {
  river: [[106, -78], [72, -32], [46, 18], [22, 68], [-14, 104], [-50, 134], [-76, 176], [-96, 236]],
  lake: { center: [140, 100], radius: 24 },
  bay: { center: [36, -192], radius: 34 },
  peaks: { center: [168, -92], radius: 115 },
  plateau: { center: [-108, -128], radius: 62, height: 17 },
  hill: { center: [-146, -10], radius: 34, height: 7 },
};

const COLORS = {
  deep: new THREE.Color("#1f4450"),
  shallow: new THREE.Color("#7a9a8c"),
  sand: new THREE.Color("#cdb98a"),
  grassA: new THREE.Color("#6f9a4a"),
  grassB: new THREE.Color("#4f7a35"),
  dirt: new THREE.Color("#9c8058"),
  rock: new THREE.Color("#7f786c"),
  snow: new THREE.Color("#eef0ee"),
};

function distanceTo(x, z, [cx, cz]) {
  return Math.hypot(x - cx, z - cz);
}

// Índice espacial simple de segmentos para medir distancias a caminos sin recorrerlos todos.
function createSegmentIndex(polylines, cellSize = 24) {
  const cells = new Map();
  const key = (cx, cz) => `${cx}|${cz}`;
  for (const line of polylines) {
    for (let i = 0; i < line.length - 1; i++) {
      const segment = [line[i], line[i + 1]];
      const minX = Math.floor(Math.min(segment[0][0], segment[1][0]) / cellSize);
      const maxX = Math.floor(Math.max(segment[0][0], segment[1][0]) / cellSize);
      const minZ = Math.floor(Math.min(segment[0][1], segment[1][1]) / cellSize);
      const maxZ = Math.floor(Math.max(segment[0][1], segment[1][1]) / cellSize);
      for (let cx = minX; cx <= maxX; cx++) {
        for (let cz = minZ; cz <= maxZ; cz++) {
          const k = key(cx, cz);
          if (!cells.has(k)) cells.set(k, []);
          cells.get(k).push(segment);
        }
      }
    }
  }
  // Devuelve la distancia al segmento más cercano dentro del radio de una celda; si no hay, Infinity.
  return (x, z) => {
    const cx = Math.floor(x / cellSize);
    const cz = Math.floor(z / cellSize);
    let best = Infinity;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const segments = cells.get(key(cx + dx, cz + dz));
        if (!segments) continue;
        for (const segment of segments) best = Math.min(best, distanceToPolyline(x, z, segment));
      }
    }
    return best;
  };
}

// Relieve natural sin caminos ni explanadas.
function naturalHeight(x, z) {
  const { lake, bay, peaks, plateau, hill } = GEOGRAPHY;
  const edgeNoise = (fbm(x * 0.011 + 7.3, z * 0.011 - 2.1) - 0.5) * 70;
  const land = 1 - smoothstep(ISLAND_RADIUS - 60, ISLAND_RADIUS, Math.hypot(x, z * 1.04) + edgeNoise);

  const rolling = 2.5 + fbm(x * 0.012, z * 0.012) * 9;
  const detail = (fbm(x * 0.06 + 11, z * 0.06 - 5, 3) - 0.5) * 2.4;

  const peakMask = 1 - smoothstep(25, peaks.radius, distanceTo(x, z, peaks.center));
  const ridge = 1 - Math.abs(2 * fbm(x * 0.022 + 3, z * 0.022 + 9, 5) - 1);
  const mountain = peakMask * peakMask * (18 + ridge * 62);

  let h = rolling + detail + mountain;
  h = lerp(h, plateau.height + detail * 0.4, 1 - smoothstep(plateau.radius * 0.55, plateau.radius, distanceTo(x, z, plateau.center)));
  h += hill.height * (1 - smoothstep(0, hill.radius, distanceTo(x, z, hill.center)));

  h = lerp(-14, h, land);
  h = lerp(h, -10, 1 - smoothstep(bay.radius * 0.7, bay.radius * 1.8, distanceTo(x, z, bay.center)));
  h = lerp(h, -4.5, 1 - smoothstep(lake.radius * 0.75, lake.radius * 1.3, distanceTo(x, z, lake.center)));
  return h;
}

function smoothHeight(x, z) {
  // Versión suavizada (sin detalle) que usan caminos y explanadas.
  return (naturalHeight(x - 3, z) + naturalHeight(x + 3, z) + naturalHeight(x, z - 3) + naturalHeight(x, z + 3)) / 4;
}

/**
 * Crea el terreno.
 * @param {{ roads: number[][][], pads: {x:number, z:number, radius:number}[], regions: {hub:number[], color:string}[] }} options
 */
export function createTerrain({ roads, pads, regions }) {
  const roadDistance = createSegmentIndex(roads);
  const sitePads = pads.map((pad) => ({ ...pad, height: Math.max(1.4, smoothHeight(pad.x, pad.z)) }));
  const tints = regions.map((region) => ({ hub: region.hub, color: new THREE.Color(region.color) }));

  const computeHeight = (x, z) => {
    let h = naturalHeight(x, z);

    const road = roadDistance(x, z);
    const roadMask = 1 - smoothstep(2.5, 7, road);
    if (roadMask > 0) h = lerp(h, Math.max(smoothHeight(x, z), 0.2), roadMask * 0.85);

    const river = distanceToPolyline(x, z, GEOGRAPHY.river);
    h = lerp(h, Math.min(h, 1.6), 1 - smoothstep(5, 20, river));
    h = lerp(h, -2.4, 1 - smoothstep(3, 8, river));

    for (const pad of sitePads) {
      const d = Math.hypot(x - pad.x, z - pad.z);
      if (d < pad.radius + 10) h = lerp(h, pad.height, 1 - smoothstep(pad.radius, pad.radius + 10, d));
    }
    return { h, roadMask };
  };

  const geometry = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, SEGMENTS, SEGMENTS);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  const vertexCount = position.count;
  const heights = new Float32Array(vertexCount);
  const roadMasks = new Float32Array(vertexCount);

  for (let i = 0; i < vertexCount; i++) {
    const { h, roadMask } = computeHeight(position.getX(i), position.getZ(i));
    heights[i] = h;
    roadMasks[i] = roadMask;
    position.setY(i, h);
  }

  const gridSize = SEGMENTS + 1;
  const cellSize = WORLD_SIZE / SEGMENTS;
  const half = WORLD_SIZE / 2;

  // Interpolación bilineal de un valor por vértice de la malla (`stride` valores por vértice).
  const sampleGrid = (values, x, z, stride = 1, offset = 0) => {
    const gx = clamp((x + half) / cellSize, 0, SEGMENTS - 0.001);
    const gz = clamp((z + half) / cellSize, 0, SEGMENTS - 0.001);
    const ix = Math.floor(gx);
    const iz = Math.floor(gz);
    const fx = gx - ix;
    const fz = gz - iz;
    const at = (i) => values[i * stride + offset];
    const i00 = iz * gridSize + ix;
    const top = lerp(at(i00), at(i00 + 1), fx);
    const bottom = lerp(at(i00 + gridSize), at(i00 + gridSize + 1), fx);
    return lerp(top, bottom, fz);
  };

  // Altura interpolada sobre la malla: permite apoyar objetos en el terreno.
  const heightAt = (x, z) => sampleGrid(heights, x, z);

  const slopeAt = (x, z) => {
    const dx = heightAt(x + 1.5, z) - heightAt(x - 1.5, z);
    const dz = heightAt(x, z + 1.5) - heightAt(x, z - 1.5);
    return Math.hypot(dx, dz) / 3;
  };

  paintTerrain(geometry, heights, roadMasks, slopeAt, tints);
  geometry.computeVertexNormals();

  const colors = geometry.attributes.color.array;
  // Color del suelo en un punto (el césped lo usa para fundirse con el terreno).
  const colorAt = (x, z, target) => target.setRGB(sampleGrid(colors, x, z, 3, 0), sampleGrid(colors, x, z, 3, 1), sampleGrid(colors, x, z, 3, 2));

  const material = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "terrain";
  mesh.receiveShadow = true;

  const shore = addShoreline(material);
  let detailMap = null;
  /**
   * Baja: facetas. Media: sombreado suave y textura de detalle (grano de tierra y hierba).
   * Alta: además relieve fino con esa textura, arena mojada y espuma que va y viene en la orilla.
   */
  const setQuality = (level) => {
    const detailed = level !== "low";
    if (detailed && !detailMap) detailMap = createDetailTexture();
    material.flatShading = !detailed;
    material.map = detailed ? detailMap : null;
    material.bumpMap = level === "high" ? detailMap : null;
    material.bumpScale = 1.5;
    shore.enabled.value = level === "high" ? 1 : 0;
    material.needsUpdate = true;
  };

  return { mesh, heightAt, slopeAt, colorAt, roadDistance, setQuality, update: shore.update, padHeight: (index) => sitePads[index].height };
}

// Orilla viva: oscurece y abrillanta la arena cerca del agua y dibuja bandas de espuma animadas.
function addShoreline(material) {
  const uniforms = { uTime: { value: 0 }, uShore: { value: 0 } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vShoreWorld;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvShoreWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vShoreWorld;\nuniform float uTime;\nuniform float uShore;")
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        float shoreLevel = vShoreWorld.y;
        float wet = uShore * (1.0 - smoothstep(0.1, 1.0, shoreLevel)) * step(-0.4, shoreLevel);
        float swash = sin(shoreLevel * 10.0 - uTime * 1.4 + sin(vShoreWorld.x * 0.12 + vShoreWorld.z * 0.09) * 3.0);
        float foam = uShore * smoothstep(0.55, 1.0, swash) * (1.0 - smoothstep(0.0, 0.45, shoreLevel)) * step(-0.05, shoreLevel);
        diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - wet * 0.4), vec3(0.95, 0.97, 0.96), foam * 0.85);`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.3, wet * (1.0 - foam));");
  };
  return {
    enabled: uniforms.uShore,
    update: (time) => {
      uniforms.uTime.value = time;
    },
  };
}

// Textura gris repetible que multiplica los colores del terreno: variación fina sin descargar imágenes.
const createDetailTexture = () =>
  createGrayTexture(1024, (u, v) => 0.7 + tileableFbm(u, v, 8, 4) * 0.22 + tileableFbm(u, v, 64, 2) * 0.14, WORLD_SIZE / 14);

function paintTerrain(geometry, heights, roadMasks, slopeAt, tints) {
  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const color = new THREE.Color();
  const tint = new THREE.Color();

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    const h = heights[i];
    const slope = slopeAt(x, z);

    if (h < -0.4) {
      color.copy(COLORS.shallow).lerp(COLORS.deep, smoothstep(-0.4, -9, h));
    } else if (h < 1.1) {
      color.copy(COLORS.sand);
    } else {
      color.copy(COLORS.grassA).lerp(COLORS.grassB, fbm(x * 0.03, z * 0.03, 3));
      regionTint(x, z, tints, tint);
      color.lerp(tint, 0.2);
      color.lerp(COLORS.sand, 1 - smoothstep(1.1, 2.2, h));
      color.lerp(COLORS.dirt, roadMasks[i] * 0.55);
      color.lerp(COLORS.rock, smoothstep(0.55, 1.1, slope) * 0.9 + smoothstep(26, 40, h) * 0.6);
      color.lerp(COLORS.snow, smoothstep(44, 56, h + fbm(x * 0.05, z * 0.05) * 8));
    }
    colors.set([color.r, color.g, color.b], i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

function regionTint(x, z, tints, target) {
  let total = 0;
  let r = 0;
  let g = 0;
  let b = 0;
  for (const { hub, color } of tints) {
    const d2 = (x - hub[0]) ** 2 + (z - hub[1]) ** 2;
    const weight = Math.exp(-d2 / (2 * 55 * 55));
    total += weight;
    r += color.r * weight;
    g += color.g * weight;
    b += color.b * weight;
  }
  if (total < 1e-4) return target.copy(COLORS.grassA);
  return target.setRGB(r / total, g / total, b / total);
}
