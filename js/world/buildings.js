import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createRandom } from "../utils/helpers.js";

// Edificios procedurales low-poly. Cada edificio se compone de piezas simples con color por vértice
// y se fusiona en una sola geometría: una draw call por edificio.

const C = {
  stone: "#a39d90",
  stoneLight: "#d6cfbf",
  stoneDark: "#6f6a60",
  plaster: "#e6d8b6",
  wood: "#8a5f3a",
  woodDark: "#4e3522",
  thatch: "#b8914f",
  roofRed: "#93402c",
  slate: "#4c5562",
  iron: "#3c3b3a",
  gold: "#d9ac3f",
  white: "#efeae0",
  red: "#a8392c",
  water: "#3f7f8c",
  dark: "#1d1712",
  sail: "#e9e0cc",
};

// Radio aproximado de la explanada que necesita cada tipo de edificio.
const FOOTPRINT = {
  hall: 8, library: 7, tower: 5, castle: 17, fortress: 9, forge: 7, stones: 8, beacon: 5, mill: 5,
  well: 7, gate: 10, temple: 8, warehouse: 8, mine: 7, lighthouse: 5, harbor: 8, citadel: 19, monument: 5,
};

export const footprintOf = (kind) => FOOTPRINT[kind] ?? 7;

// Material compartido por todas las ventanas: el ciclo día/noche solo cambia su brillo.
export const windowMaterial = new THREE.MeshStandardMaterial({
  color: C.dark,
  emissive: "#ffb24a",
  emissiveIntensity: 0,
  roughness: 0.8,
});

// Prototipos unitarios apoyados en y = 0, sin índices ni UV, listos para fusionar.
function prepare(geometry) {
  const prepared = geometry.index ? geometry.toNonIndexed() : geometry;
  prepared.deleteAttribute("uv");
  return prepared;
}

const PROTO = {
  box: prepare(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)),
  cyl: prepare(new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, 0.5, 0)),
  frustum: prepare(new THREE.CylinderGeometry(0.75, 1, 1, 10).translate(0, 0.5, 0)),
  cone: prepare(new THREE.ConeGeometry(1, 1, 10).translate(0, 0.5, 0)),
  pyramid: prepare(new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0)),
  // Prisma triangular (techo a dos aguas): ancho 1 en X, alto 1, largo 1 en Z.
  prism: prepare(new THREE.CylinderGeometry(1, 1, 1, 3).rotateX(-Math.PI / 2).scale(1 / Math.sqrt(3), 1 / 1.5, 1).translate(0, 1 / 3, 0)),
  rock: prepare(new THREE.DodecahedronGeometry(1, 0)),
  ball: prepare(new THREE.IcosahedronGeometry(1, 1)),
};

class PartKit {
  constructor() {
    this.parts = [];
    this.glowParts = []; // ventanas y puertas: se iluminan de noche
    this.matrix = new THREE.Matrix4();
    this.euler = new THREE.Euler();
    this.quaternion = new THREE.Quaternion();
    this.color = new THREE.Color();
  }

  add(proto, color, [x, y, z], [sx, sy, sz], [rx, ry, rz] = [0, 0, 0]) {
    const geometry = PROTO[proto].clone();
    this.quaternion.setFromEuler(this.euler.set(rx, ry, rz));
    this.matrix.compose(new THREE.Vector3(x, y, z), this.quaternion, new THREE.Vector3(sx, sy, sz));
    geometry.applyMatrix4(this.matrix);
    this.color.set(color);
    const count = geometry.attributes.position.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) colors.set([this.color.r, this.color.g, this.color.b], i * 3);
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    (color === C.dark ? this.glowParts : this.parts).push(geometry);
    return this;
  }

  box(color, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { return this.add("box", color, [x, y, z], [w, h, d], [rx, ry, rz]); }
  cyl(color, x, y, z, r, h) { return this.add("cyl", color, [x, y, z], [r, h, r]); }
  frustum(color, x, y, z, r, h) { return this.add("frustum", color, [x, y, z], [r, h, r]); }
  cone(color, x, y, z, r, h) { return this.add("cone", color, [x, y, z], [r, h, r]); }
  pyramid(color, x, y, z, w, h) { return this.add("pyramid", color, [x, y, z], [w * 0.72, h, w * 0.72]); }
  roof(color, x, y, z, width, height, length, ry = 0) { return this.add("prism", color, [x, y, z], [width, height, length], [0, ry, 0]); }

  merge() {
    return PartKit.#mergeAndRelease(this.parts);
  }

  mergeGlow() {
    return this.glowParts.length ? PartKit.#mergeAndRelease(this.glowParts) : null;
  }

  static #mergeAndRelease(parts) {
    const geometry = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    parts.length = 0;
    return geometry;
  }
}

// Almenas alrededor de un rectángulo.
function merlons(kit, color, cx, y, cz, w, d, step = 1.6) {
  for (let x = -w / 2; x <= w / 2 + 0.01; x += step) {
    kit.box(color, cx + x, y, cz - d / 2, 0.7, 0.8, 0.7).box(color, cx + x, y, cz + d / 2, 0.7, 0.8, 0.7);
  }
  for (let z = -d / 2 + step; z < d / 2 - 0.01; z += step) {
    kit.box(color, cx - w / 2, y, cz + z, 0.7, 0.8, 0.7).box(color, cx + w / 2, y, cz + z, 0.7, 0.8, 0.7);
  }
}

function roundTower(kit, x, z, radius, height, roofColor) {
  kit.cyl(C.stoneDark, x, 0, z, radius + 0.4, 0.6)
    .cyl(C.stone, x, 0.6, z, radius, height)
    .cyl(C.stoneDark, x, height + 0.6, z, radius + 0.35, 0.5)
    .cone(roofColor, x, height + 1.1, z, radius + 0.7, radius * 1.7);
  for (let i = 0; i < 3; i++) {
    const angle = i * 2.1 + 0.4;
    kit.box(C.dark, x + Math.sin(angle) * radius, height * (0.45 + i * 0.15), z + Math.cos(angle) * radius, 0.5, 1, 0.5, angle);
  }
}

function banner(kit, x, y, z, color, ry = 0) {
  kit.box(C.woodDark, x, y, z, 0.15, 3.2, 0.15).box(color, x, y + 1.6, z + 0.75, 0.08, 1.5, 1.4, ry);
}

// Cada constructor devuelve la altura total para ubicar el emblema encima,
// y puede registrar llamas o piezas animadas en `extras`.
const BUILDERS = {
  hall(kit, { accent }) {
    kit.box(C.stoneDark, 0, 0, 0, 11.6, 0.8, 7.4)
      .box(C.plaster, 0, 0.8, 0, 10.4, 3.4, 6.2)
      .roof(C.thatch, 0, 4.2, 0, 7.6, 3.8, 11.8, Math.PI / 2)
      .box(C.woodDark, 5.25, 0.8, 0, 0.25, 2.4, 1.6)
      .box(accent, 5.3, 3.5, 0, 0.12, 0.9, 2.6);
    for (const x of [-5.1, -1.7, 1.7, 5.1]) {
      kit.box(C.woodDark, x, 0.8, 3.15, 0.35, 3.4, 0.25).box(C.woodDark, x, 0.8, -3.15, 0.35, 3.4, 0.25);
    }
    for (const x of [-3.4, 0, 3.4]) kit.box(C.dark, x, 2.2, 3.12, 1, 1, 0.12).box(C.dark, x, 2.2, -3.12, 1, 1, 0.12);
    for (const side of [-1, 1]) {
      kit.box(C.woodDark, side * 5.9, 7.2, 0.5, 0.3, 2.2, 0.3, 0, 0.6).box(C.woodDark, side * 5.9, 7.2, -0.5, 0.3, 2.2, 0.3, 0, -0.6);
    }
    return 8.8;
  },

  library(kit, { accent }) {
    kit.box(C.stoneDark, 0, 0, 0, 8.6, 0.6, 8.6)
      .box(C.stone, 0, 0.6, 0, 8, 5, 8)
      .pyramid(C.slate, 0, 5.6, 0, 8.8, 3.2)
      .box(C.woodDark, 0, 0.6, 4.05, 1.6, 2.6, 0.2);
    for (const x of [-2.6, 2.6]) kit.box(C.dark, x, 2.6, 4.05, 0.9, 1.6, 0.15);
    roundTower(kit, 3, -3, 2.4, 13, accent);
    banner(kit, -3.6, 5.6, 3.6, accent);
    return 19;
  },

  tower(kit, { accent }) {
    roundTower(kit, 0, 0, 3.2, 11, accent);
    kit.box(C.woodDark, 0, 0.6, 3.15, 1.3, 2.4, 0.3);
    banner(kit, 3.4, 0, 1.6, accent);
    return 17.5;
  },

  castle(kit, { accent }) {
    const half = 12;
    kit.box(C.stoneDark, 0, 0, 0, 26, 0.6, 26)
      .box(C.stone, 0, 0.6, -half, 24, 5.5, 1.8)
      .box(C.stone, -half, 0.6, 0, 1.8, 5.5, 24)
      .box(C.stone, half, 0.6, 0, 1.8, 5.5, 24)
      .box(C.stone, -7.5, 0.6, half, 9, 5.5, 1.8)
      .box(C.stone, 7.5, 0.6, half, 9, 5.5, 1.8)
      .box(C.stone, 0, 4.2, half, 6, 1.9, 1.8)
      .box(C.woodDark, 0, 0.6, half, 3.4, 3.6, 0.6);
    merlons(kit, C.stone, 0, 6.1, 0, 24, 24, 2);
    for (const [x, z] of [[-half, -half], [half, -half], [-half, half], [half, half]]) roundTower(kit, x, z, 2.8, 9, accent);
    kit.box(C.stone, 0, 0.6, -2, 10, 13, 10).pyramid(C.slate, 0, 13.6, -2, 11, 5.5);
    merlons(kit, C.stoneLight, 0, 13.6, -2, 10, 10, 2.5);
    for (const x of [-2.5, 2.5]) kit.box(C.dark, x, 8, 3.05, 1, 2, 0.15);
    banner(kit, -4, 13.6, -6.5, accent);
    banner(kit, 4, 13.6, -6.5, accent);
    return 22;
  },

  fortress(kit, { accent }) {
    kit.box(C.stoneDark, 0, 0, 0, 11, 0.6, 11)
      .box(C.stone, 0, 0.6, 0, 8.6, 10, 8.6)
      .box(C.woodDark, 0, 0.6, 4.35, 2, 3, 0.2)
      .box(C.stone, 0, 0.6, 6.6, 6, 3.6, 4)
      .roof(C.roofRed, 0, 4.2, 6.6, 4.4, 2, 6.4, Math.PI / 2);
    merlons(kit, C.stone, 0, 10.6, 0, 8.6, 8.6, 1.7);
    for (const [x, z] of [[-4.3, -4.3], [4.3, -4.3], [-4.3, 4.3], [4.3, 4.3]]) {
      kit.cyl(C.stoneLight, x, 0.6, z, 1.3, 12).cone(accent, x, 12.6, z, 1.8, 3);
    }
    for (const x of [-2, 2]) kit.box(C.dark, x, 6.5, 4.35, 0.8, 1.6, 0.15);
    return 16;
  },

  forge(kit, { accent }, extras) {
    kit.box(C.stoneDark, 0, 0, 0, 9, 0.5, 7)
      .box(C.wood, 0, 0.5, 0, 8, 3.4, 5.4)
      .roof(C.roofRed, 0, 3.9, 0, 6.6, 2.6, 9, Math.PI / 2)
      .box(C.stoneDark, 2.9, 0.5, -1.4, 1.5, 8, 1.5)
      .box(C.dark, -1.5, 0.5, 2.72, 2.6, 2.2, 0.1)
      .box(C.iron, -2.4, 0.5, 4.4, 0.6, 0.8, 0.6)
      .box(C.iron, -2.4, 1.3, 4.4, 1.5, 0.45, 0.7)
      .box(accent, 3.2, 3.2, 2.75, 1.2, 0.8, 0.1);
    for (let i = 0; i < 4; i++) kit.add("cyl", C.woodDark, [3 + (i % 2) * 0.6, 0.75 + Math.floor(i / 2) * 0.55, 4], [0.28, 2.2, 0.28], [0, 0, Math.PI / 2]);
    extras.flames.push({ position: [2.9, 8.9, -1.4], scale: 0.9 });
    extras.flames.push({ position: [-1.5, 1.2, 2.85], scale: 0.7 });
    return 10;
  },

  stones(kit, { accent, random }, extras) {
    kit.cyl(C.stoneDark, 0, 0, 0, 7.6, 0.25);
    const count = 9;
    const tops = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const height = 3.6 + random() * 1.6;
      const x = Math.sin(angle) * 6;
      const z = Math.cos(angle) * 6;
      kit.box(C.stone, x, 0.25, z, 1.4, height, 0.9, angle);
      tops.push({ x, z, height, angle });
    }
    for (let i = 0; i < count; i += 3) {
      const a = tops[i];
      const b = tops[(i + 1) % count];
      const y = Math.min(a.height, b.height) + 0.25;
      kit.box(C.stoneLight, (a.x + b.x) / 2, y, (a.z + b.z) / 2, 4.6, 0.7, 1, (a.angle + b.angle) / 2 + Math.PI / 2);
    }
    kit.box(C.stoneDark, 0, 0.25, 0, 2.6, 1, 1.8).box(accent, 0, 1.25, 0, 1.8, 0.12, 1.1);
    extras.crystals.push({ position: [0, 2.2, 0], scale: 0.8 });
    return 7;
  },

  beacon(kit, { accent }, extras) {
    for (const [x, z] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) kit.box(C.woodDark, x, 0, z, 0.45, 9.4, 0.45);
    for (const y of [3, 6.2]) {
      kit.box(C.wood, 0, y, -1.8, 3.6, 0.3, 0.3).box(C.wood, 0, y, 1.8, 3.6, 0.3, 0.3)
        .box(C.wood, -1.8, y, 0, 0.3, 0.3, 3.6).box(C.wood, 1.8, y, 0, 0.3, 0.3, 3.6);
    }
    kit.box(C.wood, 0, 9.2, 0, 5.2, 0.45, 5.2).cyl(C.iron, 0, 9.65, 0, 1.1, 0.9);
    for (const [x, z, w, d] of [[0, -2.5, 5.2, 0.15], [0, 2.5, 5.2, 0.15], [-2.5, 0, 0.15, 5.2], [2.5, 0, 0.15, 5.2]]) kit.box(C.woodDark, x, 9.65, z, w, 0.9, d);
    banner(kit, 2.4, 9.65, 2.4, accent);
    extras.flames.push({ position: [0, 10.5, 0], scale: 1.5 });
    return 13;
  },

  mill(kit, { accent }, extras) {
    kit.cyl(C.stoneDark, 0, 0, 0, 3.8, 0.5)
      .frustum(C.plaster, 0, 0.5, 0, 3.2, 9)
      .cone(C.thatch, 0, 9.5, 0, 3.0, 3.6)
      .box(C.woodDark, 0, 0.5, 3.05, 1.3, 2.4, 0.4)
      .box(C.dark, 0, 5.5, 2.75, 0.8, 1.1, 0.2)
      .box(accent, 0, 3.6, 3.0, 1.6, 0.5, 0.2)
      .box(C.woodDark, 0, 8.4, 2.7, 0.5, 0.5, 1.4);
    extras.rotors.push({ position: [0, 8.65, 3.45] });
    return 13.5;
  },

  well(kit, { accent }, extras) {
    kit.cyl(C.stoneDark, 0, 0, 0, 7, 0.25)
      .cyl(C.stone, 0, 0.25, 0, 2.3, 1.3)
      .cyl(C.water, 0, 0.3, 0, 1.85, 1.3)
      .box(C.woodDark, -2, 0.25, 0, 0.35, 4, 0.35)
      .box(C.woodDark, 2, 0.25, 0, 0.35, 4, 0.35)
      .box(C.wood, 0, 3.6, 0, 4.4, 0.25, 0.25)
      .roof(C.roofRed, 0, 4.2, 0, 3.2, 1.8, 5);
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const x = Math.sin(angle) * 5.4;
      const z = Math.cos(angle) * 5.4;
      kit.box(C.stoneLight, x, 0.25, z, 0.9, 2.2, 0.9, angle).box(accent, x, 2.45, z, 1.1, 0.2, 1.1, angle);
      extras.crystals.push({ position: [x, 3.2, z], scale: 0.45 });
    }
    return 7;
  },

  gate(kit, { accent }) {
    for (const side of [-1, 1]) {
      kit.box(C.stone, side * 4.4, 0, 0, 3.4, 10, 3.4)
        .pyramid(accent, side * 4.4, 10, 0, 4.2, 3)
        .box(C.stone, side * 9.5, 0, 0, 7, 5, 1.6)
        .box(C.dark, side * 4.4, 6.5, 1.72, 0.7, 1.4, 0.1)
        .box(C.woodDark, side * 2.2, 0, 1.6, 0.25, 4.4, 2.2, side * 0.9);
    }
    kit.box(C.stone, 0, 5.2, 0, 5.4, 3, 3);
    merlons(kit, C.stone, 0, 8.2, 0, 5.4, 3, 1.35);
    return 14;
  },

  temple(kit, { accent }, extras) {
    kit.box(C.stoneLight, 0, 0, 0, 12, 0.6, 9)
      .box(C.stoneLight, 0, 0.6, 0, 11, 0.6, 8)
      .box(C.stoneLight, 0, 6.2, 0, 11, 0.9, 8)
      .roof(C.stoneLight, 0, 7.1, 0, 8.6, 2.4, 11.4, Math.PI / 2)
      .box(accent, 0, 6.35, 4.05, 6, 0.55, 0.1)
      .box(C.stone, 0, 1.2, -1.5, 6, 3.5, 3);
    for (const x of [-4.6, -1.55, 1.55, 4.6]) {
      kit.cyl(C.white, x, 1.2, 3.2, 0.5, 5).cyl(C.white, x, 1.2, -3.2, 0.5, 5);
    }
    extras.crystals.push({ position: [0, 5.6, -1.5], scale: 0.7 });
    return 10;
  },

  warehouse(kit, { accent, random }) {
    kit.box(C.stoneDark, 0, 0, 0, 11, 0.4, 8)
      .box(C.wood, 0, 0.4, -0.5, 10, 4.6, 6.6)
      .roof(C.slate, 0, 5, -0.5, 7.4, 2.6, 10.8, Math.PI / 2)
      .box(C.dark, 0, 0.4, 2.85, 3.2, 3.4, 0.1);
    const crateColors = ["#2496ed", "#1d6fb8", accent, "#2496ed"];
    for (let i = 0; i < 7; i++) {
      const x = -4 + (i % 4) * 1.75;
      const y = 0.4 + Math.floor(i / 4) * 1.6;
      kit.box(crateColors[i % crateColors.length], x + random() * 0.2, y, 4.4, 1.55, 1.55, 1.55, random() * 0.2);
    }
    kit.box(C.woodDark, 4.6, 0.4, 4.2, 0.4, 7.5, 0.4).box(C.woodDark, 3.4, 7.6, 4.2, 3, 0.35, 0.35)
      .box(C.iron, 2.2, 5.6, 4.2, 0.08, 2, 0.08).box("#2496ed", 2.2, 4.4, 4.2, 1.3, 1.2, 1.3);
    return 10;
  },

  mine(kit, { accent }, extras) {
    kit.add("rock", C.stoneDark, [0, 0.5, -3.6], [7.5, 5.5, 6])
      .add("rock", C.stone, [-4.5, 0, -1.5], [3, 2.5, 3])
      .box(C.dark, 0, 0, 0.6, 2.8, 3.4, 1.4)
      .box(C.woodDark, -1.7, 0, 1.3, 0.5, 3.8, 0.5)
      .box(C.woodDark, 1.7, 0, 1.3, 0.5, 3.8, 0.5)
      .box(C.woodDark, 0, 3.8, 1.3, 4.2, 0.5, 0.6)
      .box(accent, 0, 4.3, 1.4, 1.6, 0.5, 0.2);
    for (let z = 1.6; z < 10; z += 1.2) kit.box(C.wood, 0, 0, z, 2.4, 0.15, 0.4);
    kit.box(C.iron, -0.6, 0.15, 5.8, 0.15, 0.15, 8.4).box(C.iron, 0.6, 0.15, 5.8, 0.15, 0.15, 8.4)
      .box(C.iron, 0, 0.6, 6.5, 1.6, 1, 2.2).box("#5a5048", 0, 1.6, 6.5, 1.3, 0.4, 1.8);
    extras.flames.push({ position: [2.2, 3.4, 1.6], scale: 0.5 });
    return 8;
  },

  lighthouse(kit, { accent }, extras) {
    kit.cyl(C.stoneDark, 0, 0, 0, 3.6, 1.5)
      .frustum(C.white, 0, 1.5, 0, 2.6, 5)
      .frustum(C.red, 0, 6.5, 0, 1.95, 4.5)
      .frustum(C.white, 0, 11, 0, 1.5, 4)
      .cyl(C.stoneDark, 0, 15, 0, 2.2, 0.45)
      .cyl(C.iron, 0, 15.45, 0, 1.3, 0.3)
      .cone(accent, 0, 17.6, 0, 1.7, 1.9)
      .box(C.woodDark, 0, 1.5, 2.55, 1.1, 2.2, 0.2);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      kit.box(C.iron, Math.sin(angle) * 1.25, 15.7, Math.cos(angle) * 1.25, 0.15, 1.9, 0.15);
    }
    extras.flames.push({ position: [0, 16.6, 0], scale: 1.3, beacon: true });
    return 20;
  },

  harbor(kit, { accent, groundY }) {
    const waterY = -groundY;
    kit.box(C.wood, -4, 0, -2, 4.4, 2.8, 3.6)
      .roof(C.thatch, -4, 2.8, -2, 4.4, 1.8, 5)
      .box(C.wood, 0, 0.1, 10, 3.2, 0.35, 20);
    for (let z = 1; z <= 20; z += 3) {
      kit.box(C.woodDark, -1.5, waterY - 2, z, 0.4, 2.4 - waterY, 0.4).box(C.woodDark, 1.5, waterY - 2, z, 0.4, 2.4 - waterY, 0.4);
    }
    // Barco vikingo amarrado junto al muelle.
    const sx = 5.2;
    const sz = 14;
    kit.add("ball", C.woodDark, [sx, waterY + 0.2, sz], [2, 1.3, 6.8])
      .box(C.wood, sx, waterY + 0.9, sz, 3.3, 0.25, 11)
      .box(C.woodDark, sx, waterY + 0.9, sz + 6.6, 0.4, 3.2, 0.4, 0, -0.35)
      .box(C.woodDark, sx, waterY + 0.9, sz - 6.6, 0.4, 3.2, 0.4, 0, 0.35)
      .box(C.woodDark, sx, waterY + 1, sz, 0.3, 8, 0.3)
      .box(C.sail, sx, waterY + 3.4, sz, 4.8, 3.8, 0.12)
      .box(C.red, sx, waterY + 4.6, sz + 0.01, 4.82, 0.8, 0.12)
      .box(C.red, sx, waterY + 3.4, sz + 0.01, 4.82, 0.8, 0.12);
    for (let i = 0; i < 5; i++) {
      for (const side of [-1, 1]) {
        kit.add("cyl", i % 2 ? accent : C.gold, [sx + side * 1.75, waterY + 1.15, sz - 4 + i * 2], [0.55, 0.12, 0.55], [0, 0, Math.PI / 2]);
      }
    }
    banner(kit, 1.6, 0.45, 19, accent);
    return 9;
  },

  // Obelisco en el centro de cada región, con estandarte del color de la región.
  monument(kit, { accent }) {
    kit.cyl(C.stoneDark, 0, 0, 0, 4.2, 0.3)
      .box(C.stone, 0, 0.3, 0, 2.6, 0.8, 2.6)
      .box(C.stoneLight, 0, 1.1, 0, 1.6, 6.5, 1.6)
      .pyramid(C.gold, 0, 7.6, 0, 1.7, 1.4);
    banner(kit, 2.6, 0.3, -1, accent);
    banner(kit, -2.6, 0.3, -1, accent);
    return 9;
  },

  citadel(kit, { accent }, extras) {
    const half = 15;
    kit.box(C.stoneDark, 0, 0, 0, 32, 0.6, 32)
      .box(C.stoneLight, 0, 0.6, -half, 30, 7, 2)
      .box(C.stoneLight, -half, 0.6, 0, 2, 7, 30)
      .box(C.stoneLight, half, 0.6, 0, 2, 7, 30)
      .box(C.stoneLight, -9.5, 0.6, half, 11, 7, 2)
      .box(C.stoneLight, 9.5, 0.6, half, 11, 7, 2)
      .box(C.stoneLight, 0, 5.2, half, 8, 2.4, 2)
      .box(C.woodDark, 0, 0.6, half, 4, 4.6, 0.6);
    merlons(kit, C.stoneLight, 0, 7.6, 0, 30, 30, 2.5);
    for (const [x, z] of [[-half, -half], [half, -half], [-half, half], [half, half]]) {
      kit.cyl(C.stoneLight, x, 0.6, z, 3.2, 13).cyl(C.stone, x, 13.6, z, 3.6, 0.6).cone(C.gold, x, 14.2, z, 3.8, 6);
    }
    kit.box(C.stoneLight, 0, 0.6, -1, 14, 8, 14)
      .box(C.stoneLight, 0, 8.6, -1, 10, 7, 10)
      .box(C.white, 0, 15.6, -1, 6, 6, 6)
      .cone(C.gold, 0, 21.6, -1, 3.6, 8);
    merlons(kit, C.stone, 0, 8.6, -1, 14, 14, 2.3);
    for (const [x, z] of [[-6, -7], [6, -7], [-6, 5], [6, 5]]) kit.cyl(C.white, x, 0.6, z, 1.4, 20).cone(accent, x, 20.6, z, 1.9, 5);
    for (const x of [-2, 2]) kit.box(C.dark, x, 11, 4.05, 1, 2.2, 0.15);
    banner(kit, -5, 7.6, half - 0.5, accent);
    banner(kit, 5, 7.6, half - 0.5, accent);
    extras.crystals.push({ position: [0, 30.5, -1], scale: 1.2 });
    return 32;
  },
};

// Cabaña decorativa para aldeas (se instancia muchas veces con InstancedMesh).
export function createCottageGeometry() {
  const kit = new PartKit();
  kit.box(C.plaster, 0, 0, 0, 4, 2.6, 3)
    .roof(C.thatch, 0, 2.6, 0, 3.6, 2.1, 4.6, Math.PI / 2)
    .box(C.woodDark, 0, 0, 1.52, 0.9, 1.7, 0.08)
    .box(C.stoneDark, 1.3, 2.2, -0.6, 0.6, 2.4, 0.6)
    .box(C.dark, -1.2, 1.1, 1.52, 0.7, 0.6, 0.08)
    .box(C.dark, 1.2, 1.1, 1.52, 0.7, 0.6, 0.08)
    .box(C.dark, 0, 1.1, -1.52, 0.8, 0.6, 0.08);
  return { body: kit.merge(), glow: kit.mergeGlow() };
}

export function createRockGeometry() {
  return PROTO.rock.clone();
}

const flameGeometry = new THREE.OctahedronGeometry(0.6, 0);
const flameMaterial = new THREE.MeshBasicMaterial({ color: "#ffb24a" });
const crystalMaterial = new THREE.MeshBasicMaterial({ color: "#9fe3ff" });
const rotorGeometry = (() => {
  const kit = new PartKit();
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    // Las cajas parten del centro (y = 0) hacia afuera; la vela va desplazada a un costado del brazo.
    kit.add("box", C.woodDark, [0, 0, 0], [0.3, 6, 0.2], [0, 0, angle]);
    kit.add("box", C.sail, [0.65 * Math.cos(angle) - Math.sin(angle), 0.65 * Math.sin(angle) + Math.cos(angle), 0.08], [1, 5, 0.08], [0, 0, angle]);
  }
  return kit.merge();
})();

/**
 * Construye un edificio listo para la escena.
 * @returns {{ group: THREE.Group, material: THREE.Material, height: number, update: (time:number) => void }}
 */
export function createBuilding(kind, { accent, seed, groundY }) {
  const builder = BUILDERS[kind];
  if (!builder) throw new Error(`Tipo de edificio desconocido: ${kind}`);

  const kit = new PartKit();
  const extras = { flames: [], crystals: [], rotors: [] };
  const height = builder(kit, { accent, random: createRandom(seed), groundY }, extras);

  const material = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, metalness: 0.02 });
  const mesh = new THREE.Mesh(kit.merge(), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const group = new THREE.Group();
  group.add(mesh);
  const glow = kit.mergeGlow();
  if (glow) group.add(new THREE.Mesh(glow, windowMaterial));

  const animated = [];
  for (const flame of extras.flames) {
    const object = new THREE.Mesh(flameGeometry, flameMaterial);
    object.position.fromArray(flame.position);
    object.scale.setScalar(flame.scale);
    object.userData.baseScale = flame.scale;
    group.add(object);
    animated.push({ object, type: "flame", phase: seed % 7 });
  }
  for (const crystal of extras.crystals) {
    const object = new THREE.Mesh(flameGeometry, crystalMaterial);
    object.position.fromArray(crystal.position);
    object.scale.set(crystal.scale, crystal.scale * 1.8, crystal.scale);
    group.add(object);
    animated.push({ object, type: "crystal", baseY: crystal.position[1] });
  }
  for (const rotor of extras.rotors) {
    const object = new THREE.Mesh(rotorGeometry, material);
    object.position.fromArray(rotor.position);
    object.castShadow = true;
    group.add(object);
    animated.push({ object, type: "rotor" });
  }

  const update = (time) => {
    for (const item of animated) {
      if (item.type === "flame") {
        const s = item.object.userData.baseScale * (0.85 + Math.sin(time * 9 + item.phase) * 0.12);
        item.object.scale.set(s, s * 1.5, s);
        item.object.rotation.y = time * 2;
      } else if (item.type === "crystal") {
        item.object.rotation.y = time * 0.8;
        item.object.position.y = item.baseY + Math.sin(time * 1.6) * 0.25;
      } else {
        item.object.rotation.z = time * 0.6;
      }
    }
  };

  return { group, material, height, update, hasAnimation: animated.length > 0 };
}
