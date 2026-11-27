import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createRandom } from "../utils/helpers.js";

// Red de caminos: el camino principal une las regiones en orden y cada ramal lleva a un lugar.

const WATER_CLEARANCE = 1.35;
const ROAD_COLOR = new THREE.Color("#a3875e");
const DECK_COLOR = new THREE.Color("#7a5434");
const LIT_COLOR = new THREE.Color("#f0cf72");

function curvePoints(points, spacing = 1.6) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  const count = Math.max(2, Math.ceil(curve.getLength() / spacing));
  return curve.getSpacedPoints(count).map((p) => [p.x, p.z]);
}

function bend(from, to, amount, random) {
  const mx = (from[0] + to[0]) / 2;
  const mz = (from[1] + to[1]) / 2;
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const offset = (random() - 0.5) * 2 * amount;
  const length = Math.hypot(dx, dz) || 1;
  return [mx - (dz / length) * offset, mz + (dx / length) * offset];
}

/**
 * Calcula los trazados 2D (sin alturas). Los usa el terreno para aplanar el suelo.
 * @returns {{ main: {from:string, to:string, points:number[][]}[], branches: {locationId:string, points:number[][]}[] }}
 */
export function buildRoadNetwork(regions, locations, footprintOf) {
  const random = createRandom(7);
  const ordered = [...regions].sort((a, b) => a.order - b.order);

  const main = [];
  for (let i = 0; i < ordered.length - 1; i++) {
    const from = ordered[i].hub;
    const to = ordered[i + 1].hub;
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const middle = bend(from, to, length * 0.14, random);
    main.push({ from: ordered[i].id, to: ordered[i + 1].id, points: curvePoints([from, middle, to]) });
  }

  const hubOf = Object.fromEntries(regions.map((region) => [region.id, region.hub]));
  const branches = locations.map((location) => {
    const hub = hubOf[location.region];
    const [lx, lz] = location.position;
    const dx = lx - hub[0];
    const dz = lz - hub[1];
    const length = Math.hypot(dx, dz) || 1;
    const stop = Math.max(0, length - footprintOf(location.kind) * 0.8);
    const end = [hub[0] + (dx / length) * stop, hub[1] + (dz / length) * stop];
    const middle = bend(hub, end, length * 0.12, random);
    return { locationId: location.id, points: curvePoints([hub, middle, end]) };
  });

  return { main, branches };
}

export const allRoadPolylines = (network) => [...network.main, ...network.branches].map((road) => road.points);

function ribbonGeometry(points, width, heightAt, bridgeSpans) {
  const positions = [];
  const colors = [];
  const indices = [];
  const half = width / 2;
  let span = null;

  points.forEach(([x, z], i) => {
    const [px, pz] = points[Math.max(0, i - 1)];
    const [nx, nz] = points[Math.min(points.length - 1, i + 1)];
    let tx = nx - px;
    let tz = nz - pz;
    const length = Math.hypot(tx, tz) || 1;
    tx /= length;
    tz /= length;

    const ground = heightAt(x, z);
    const overWater = ground < WATER_CLEARANCE - 0.3;
    const y = overWater ? WATER_CLEARANCE : ground + 0.14;
    const color = overWater ? DECK_COLOR : ROAD_COLOR;

    positions.push(x - tz * half, y, z + tx * half, x + tz * half, y, z - tx * half);
    colors.push(color.r, color.g, color.b, color.r, color.g, color.b);

    if (overWater) {
      if (!span) span = { points: [], width };
      span.points.push({ x, z, y, tx, tz });
    } else if (span) {
      bridgeSpans.push(span);
      span = null;
    }

    if (i < points.length - 1) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  if (span) bridgeSpans.push(span);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Barandas y postes de madera para cada tramo de camino sobre el agua.
function bridgeGeometry(spans) {
  const parts = [];
  const post = new THREE.BoxGeometry(0.35, 1.6, 0.35);
  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);

  for (const span of spans) {
    const offset = span.width / 2 + 0.2;
    span.points.forEach((p, i) => {
      if (i % 2 !== 0 && i !== span.points.length - 1) return;
      for (const side of [-1, 1]) {
        const x = p.x - p.tz * offset * side;
        const z = p.z + p.tx * offset * side;
        matrix.makeTranslation(x, p.y - 0.2, z);
        parts.push(post.clone().applyMatrix4(matrix));
      }
    });
    for (const side of [-1, 1]) {
      for (let i = 0; i < span.points.length - 1; i++) {
        const a = span.points[i];
        const b = span.points[i + 1];
        const ax = a.x - a.tz * offset * side;
        const az = a.z + a.tx * offset * side;
        const bx = b.x - b.tz * offset * side;
        const bz = b.z + b.tx * offset * side;
        const length = Math.hypot(bx - ax, bz - az);
        const rail = new THREE.BoxGeometry(0.18, 0.18, length + 0.1);
        quaternion.setFromAxisAngle(up, Math.atan2(bx - ax, bz - az));
        matrix.compose(new THREE.Vector3((ax + bx) / 2, a.y + 0.55, (az + bz) / 2), quaternion, new THREE.Vector3(1, 1, 1));
        parts.push(rail.applyMatrix4(matrix));
      }
    }
  }
  post.dispose();
  return parts.length ? mergeGeometries(parts) : null;
}

/**
 * Construye las mallas de caminos. Cada tramo tiene su material para iluminarse con el progreso.
 */
export function createRoadMeshes(network, heightAt) {
  const group = new THREE.Group();
  group.name = "roads";
  const baseMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const spans = [];
  const segments = { main: new Map(), branches: new Map() };

  const addRoad = (points, width, key, store) => {
    const mesh = new THREE.Mesh(ribbonGeometry(points, width, heightAt, spans), baseMaterial.clone());
    mesh.receiveShadow = true;
    group.add(mesh);
    store.set(key, mesh);
  };

  network.main.forEach((road) => addRoad(road.points, 3.4, road.from, segments.main));
  network.branches.forEach((road) => addRoad(road.points, 2.4, road.locationId, segments.branches));
  baseMaterial.dispose();

  const bridges = bridgeGeometry(spans);
  if (bridges) {
    const mesh = new THREE.Mesh(bridges, new THREE.MeshStandardMaterial({ color: "#5e4029", roughness: 0.9 }));
    mesh.castShadow = true;
    group.add(mesh);
  }

  // Ilumina un tramo cuando el progreso lo desbloquea.
  const setLit = (mesh, lit) => {
    mesh.material.color.copy(lit ? LIT_COLOR : new THREE.Color(1, 1, 1));
    mesh.material.emissive.set(lit ? "#5a3f0c" : "#000000");
  };

  return {
    group,
    setBranchLit: (locationId, lit) => segments.branches.has(locationId) && setLit(segments.branches.get(locationId), lit),
    setMainLit: (regionId, lit) => segments.main.has(regionId) && setLit(segments.main.get(regionId), lit),
  };
}
