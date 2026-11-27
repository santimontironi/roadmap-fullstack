import * as THREE from "three";
import { createBuilding, footprintOf } from "./buildings.js";
import { createCanvasTexture, loadImage } from "../utils/resource-manager.js";

// Sitios del mapa: cada lugar del roadmap tiene edificio, emblema, anillo de estado, faro y zona de selección.
// Cada región tiene un monumento central y una etiqueta flotante.

const STATUS_COLORS = {
  "not-started": "#cfc8b8",
  "in-progress": "#e09a3a",
  completed: "#7bd35f",
};

const EMBLEM_SIZE = 256;
const HOVER_EMISSIVE = new THREE.Color("#6b4a1a");
const NO_EMISSIVE = new THREE.Color("#000000");

function createBeamMaterial() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createLinearGradient(0, 0, 0, 128);
  // alphaMap usa el canal verde (no el alfa): el degradado va de negro (transparente) a gris (semiopaco).
  gradient.addColorStop(0, "rgb(0,0,0)");
  gradient.addColorStop(0.7, "rgb(45,45,45)");
  gradient.addColorStop(1, "rgb(110,110,110)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 4, 128);
  return new THREE.MeshBasicMaterial({
    color: "#9fdc6a",
    alphaMap: new THREE.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  });
}

const beamGeometry = new THREE.CylinderGeometry(0.9, 2.2, 40, 16, 1, true).translate(0, 20, 0);
let beamMaterial = null;

function drawEmblem(canvas, { image, mark, status, optional }) {
  const context = canvas.getContext("2d");
  const c = EMBLEM_SIZE / 2;
  context.clearRect(0, 0, EMBLEM_SIZE, EMBLEM_SIZE);

  // Anillo exterior con el color del estado (punteado si es una alternativa opcional).
  context.lineWidth = 16;
  context.strokeStyle = STATUS_COLORS[status];
  context.setLineDash(optional ? [22, 12] : []);
  context.beginPath();
  context.arc(c, c, c - 12, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);

  const disc = context.createRadialGradient(c * 0.8, c * 0.7, 10, c, c, c - 20);
  disc.addColorStop(0, "#fbf6ea");
  disc.addColorStop(1, "#e2d2ad");
  context.fillStyle = disc;
  context.beginPath();
  context.arc(c, c, c - 21, 0, Math.PI * 2);
  context.fill();
  context.lineWidth = 5;
  context.strokeStyle = "#a9832f";
  context.stroke();

  if (image) {
    const size = EMBLEM_SIZE * 0.5;
    context.drawImage(image, c - size / 2, c - size / 2, size, size);
  } else {
    const fontSize = mark.length > 2 ? 64 : 84;
    context.font = `800 ${fontSize}px Cinzel, Georgia, serif`;
    context.fillStyle = "#3a2a1d";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(mark, c, c + 4);
  }

  // Insignia de estado: no depende solo del color.
  if (status !== "not-started") {
    const bx = EMBLEM_SIZE - 50;
    const by = EMBLEM_SIZE - 50;
    context.fillStyle = STATUS_COLORS[status];
    context.beginPath();
    context.arc(bx, by, 34, 0, Math.PI * 2);
    context.fill();
    context.lineWidth = 6;
    context.strokeStyle = "#1c140e";
    context.stroke();
    context.lineWidth = 9;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    if (status === "completed") {
      context.moveTo(bx - 14, by + 1);
      context.lineTo(bx - 4, by + 12);
      context.lineTo(bx + 15, by - 12);
    } else {
      context.moveTo(bx - 13, by);
      context.lineTo(bx + 13, by);
    }
    context.stroke();
  }
}

/**
 * Crea un sitio interactivo para un lugar del roadmap.
 */
export async function createLocationSite(location, { accent, groundY, seed }) {
  const footprint = footprintOf(location.kind);
  const building = createBuilding(location.kind, { accent, seed, groundY });
  const root = new THREE.Group();
  root.name = `site:${location.id}`;
  root.position.set(location.position[0], groundY, location.position[1]);
  building.group.rotation.y = location.rotation ?? 0;
  root.add(building.group);

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = EMBLEM_SIZE;
  const image = location.logo ? await loadImage(location.logo) : null;
  const emblemState = { image, mark: location.mark ?? location.name.slice(0, 2), status: "not-started", optional: Boolean(location.optional) };
  drawEmblem(canvas, emblemState);
  const texture = createCanvasTexture(canvas);
  const emblem = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, fog: false }));
  const emblemScale = location.kind === "citadel" || location.kind === "castle" ? 9 : 7;
  emblem.scale.setScalar(emblemScale);
  emblem.position.y = building.height + 4.5;
  emblem.renderOrder = 10;
  emblem.userData.locationId = location.id;
  root.add(emblem);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(footprint + 0.6, footprint + 1.6, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: STATUS_COLORS["not-started"], transparent: true, opacity: 0.75, polygonOffset: true, polygonOffsetFactor: -4 }),
  );
  ring.position.y = 0.1;
  root.add(ring);

  beamMaterial ??= createBeamMaterial();
  const beam = new THREE.Mesh(beamGeometry, beamMaterial);
  beam.position.y = building.height + 8;
  beam.visible = false;
  root.add(beam);

  // Zona de selección invisible: más grande que el edificio para facilitar el clic y el toque.
  const proxy = new THREE.Mesh(
    new THREE.CylinderGeometry(footprint + 1, footprint + 1, building.height + 6, 12).translate(0, (building.height + 6) / 2, 0),
    new THREE.MeshBasicMaterial(),
  );
  proxy.visible = false;
  proxy.userData.locationId = location.id;
  root.add(proxy);

  let hovered = false;

  return {
    id: location.id,
    root,
    hitTargets: [proxy, emblem],
    labelAnchor: new THREE.Vector3(location.position[0], groundY + building.height + 10, location.position[1]),
    focusPoint: new THREE.Vector3(location.position[0], groundY + building.height * 0.4, location.position[1]),
    viewDistance: Math.max(45, footprint * 4.5),
    setStatus(status) {
      if (status === emblemState.status) return;
      emblemState.status = status;
      drawEmblem(canvas, emblemState);
      texture.needsUpdate = true;
      ring.material.color.set(STATUS_COLORS[status]);
      beam.visible = status === "completed";
    },
    setHovered(value) {
      hovered = value;
      building.material.emissive.copy(value ? HOVER_EMISSIVE : NO_EMISSIVE);
      emblem.scale.setScalar(emblemScale * (value ? 1.18 : 1));
      ring.material.opacity = value ? 1 : 0.75;
    },
    update(time) {
      if (building.hasAnimation) building.update(time);
      if (hovered) ring.scale.setScalar(1 + Math.sin(time * 5) * 0.04);
      else if (ring.scale.x !== 1) ring.scale.setScalar(1);
    },
  };
}

export function createRegionMonument(region, { groundY, seed }) {
  const building = createBuilding("monument", { accent: region.color, seed, groundY });
  building.group.position.set(region.hub[0], groundY, region.hub[1]);
  beamMaterial ??= createBeamMaterial();
  const beam = new THREE.Mesh(beamGeometry, beamMaterial);
  beam.position.y = building.height;
  beam.scale.set(1.4, 1.6, 1.4);
  beam.visible = false;
  building.group.add(beam);
  return {
    root: building.group,
    labelAnchor: new THREE.Vector3(region.hub[0], groundY + 24, region.hub[1]),
    focusPoint: new THREE.Vector3(region.hub[0], groundY, region.hub[1]),
    setComplete: (complete) => { beam.visible = complete; },
  };
}

/**
 * Etiquetas HTML ancladas a puntos del mundo (regiones siempre, lugares solo de cerca).
 */
export function createLabelLayer(container, camera) {
  const labels = [];
  const projected = new THREE.Vector3();

  const add = ({ anchor, html, className, maxDistance = Infinity, minDistance = 0 }) => {
    const element = document.createElement("div");
    element.className = `world-label ${className}`;
    element.innerHTML = html;
    container.append(element);
    const label = { anchor, element, maxDistance, minDistance, visible: true };
    labels.push(label);
    return label;
  };

  const update = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    for (const label of labels) {
      const distance = camera.position.distanceTo(label.anchor);
      projected.copy(label.anchor).project(camera);
      const inView = projected.z < 1 && Math.abs(projected.x) < 1.1 && Math.abs(projected.y) < 1.1;
      const visible = inView && distance < label.maxDistance && distance > label.minDistance;
      if (visible !== label.visible) {
        label.visible = visible;
        label.element.style.opacity = visible ? "1" : "0";
      }
      if (!visible) continue;
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      label.element.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
  };

  return { add, update };
}
