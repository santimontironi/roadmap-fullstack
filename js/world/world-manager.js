import * as THREE from "three";
import { createRenderer, createRenderPipeline, createQualityGovernor } from "./renderer.js";
import { createScene } from "./scene.js";
import { createCamera, createCameraDirector, viewFor } from "./camera.js";
import { createControls } from "./controls.js";
import { createTerrain } from "./terrain.js";
import { createLights, createSky, createWater, createClouds, createMotes, createVegetation } from "./environment.js";
import { createGrass, GRASS_LAYER } from "./grass.js";
import { createFauna } from "./fauna.js";
import { buildRoadNetwork, allRoadPolylines, createRoadMeshes } from "./paths.js";
import { footprintOf } from "./buildings.js";
import { createLocationSite, createRegionMonument, createLabelLayer } from "./regions.js";
import { createInteractions } from "./interactions.js";
import { createDayNight } from "./day-night.js";
import { escapeHtml } from "../utils/dom.js";
import { ROMAN_NUMERALS as ROMAN } from "../utils/helpers.js";

const HOME_TARGET = new THREE.Vector3(0, 4, 0);
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

/**
 * Construye el mundo 3D y expone una API pequeña para la interfaz.
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas
 * @param {HTMLElement} options.labelsContainer
 * @param {object[]} options.regions
 * @param {object[]} options.locations
 * @param {(ratio:number) => void} options.onLoadProgress
 * @param {(id:string|null, screen:{x:number,y:number}, moveOnly?:boolean) => void} options.onHover
 * @param {(id:string) => void} options.onSelect
 * @param {() => boolean} options.isInputEnabled
 * @param {"low"|"medium"|"high"} options.quality
 */
export async function createWorld({ canvas, labelsContainer, regions, locations, onLoadProgress, onHover, onSelect, isInputEnabled, quality }) {
  const renderer = createRenderer(canvas);
  const scene = createScene();
  const camera = createCamera(canvas.clientWidth / canvas.clientHeight);
  camera.layers.enable(GRASS_LAYER);
  const { controls, update: updateControls } = createControls(camera, canvas, { isKeyboardEnabled: () => isInputEnabled() && !intro });
  const director = createCameraDirector(camera, controls);
  const regionById = new Map(regions.map((region) => [region.id, region]));
  let intro = true;
  let paused = false;

  // 1. Terreno con caminos y explanadas.
  const network = buildRoadNetwork(regions, locations, footprintOf);
  const pads = [
    ...locations.map((location) => ({ x: location.position[0], z: location.position[1], radius: footprintOf(location.kind) + 1 })),
    ...regions.map((region) => ({ x: region.hub[0], z: region.hub[1], radius: footprintOf("monument") + 2 })),
  ];
  const terrain = createTerrain({ roads: allRoadPolylines(network), pads, regions });
  scene.add(terrain.mesh);
  onLoadProgress(0.3);
  await nextFrame();

  // 2. Ambiente.
  const lights = createLights(scene);
  const { sun } = lights;
  const sky = createSky(scene);
  const water = createWater(scene, sun);
  const clouds = createClouds(scene);
  const motes = createMotes(scene, terrain.heightAt);
  const roads = createRoadMeshes(network, terrain.heightAt);
  scene.add(roads.group);
  const blockers = pads.map((pad) => ({ ...pad, radius: pad.radius + 2 }));
  const grass = createGrass(scene, terrain, blockers);
  const fauna = createFauna(scene, terrain);
  const vegetation = createVegetation(scene, {
    heightAt: terrain.heightAt,
    slopeAt: terrain.slopeAt,
    roadDistance: terrain.roadDistance,
    blockers,
    villages: [
      { center: regionById.get("foundations").hub, count: 7, spread: 26 },
      { center: regionById.get("web-village").hub, count: 12, spread: 34 },
      { center: regionById.get("frontend").hub, count: 6, spread: 26 },
      { center: regionById.get("deployment").hub, count: 8, spread: 24 },
      { center: regionById.get("backend").hub, count: 5, spread: 22 },
    ],
  });
  onLoadProgress(0.55);
  await nextFrame();

  // 3. Sitios interactivos y monumentos de región.
  await document.fonts.load("800 64px Cinzel").catch(() => undefined);
  const sites = new Map();
  const sitesList = await Promise.all(
    locations.map((location, index) =>
      createLocationSite(location, {
        accent: regionById.get(location.region).color,
        groundY: terrain.padHeight(index),
        seed: index * 97 + 13,
      }),
    ),
  );
  sitesList.forEach((site) => {
    sites.set(site.id, site);
    scene.add(site.root);
  });
  const hitTargets = sitesList.flatMap((site) => site.hitTargets);

  const monuments = new Map();
  regions.forEach((region, index) => {
    const monument = createRegionMonument(region, { groundY: terrain.padHeight(locations.length + index), seed: index * 31 });
    monuments.set(region.id, monument);
    scene.add(monument.root);
  });
  onLoadProgress(0.85);

  // 4. Etiquetas.
  const labels = createLabelLayer(labelsContainer, camera);
  const regionProgressElements = new Map();
  for (const region of regions) {
    const label = labels.add({
      anchor: monuments.get(region.id).labelAnchor,
      className: "world-label--region",
      minDistance: 25,
      html: `
        <span class="world-label__eyebrow">REGIÓN ${ROMAN[region.order - 1]}</span>
        <span class="world-label__title">${escapeHtml(region.name)}</span>
        <span class="world-label__progress">0%</span>`,
    });
    regionProgressElements.set(region.id, label.element.querySelector(".world-label__progress"));
  }
  for (const location of locations) {
    labels.add({
      anchor: sites.get(location.id).labelAnchor,
      className: "world-label--location",
      maxDistance: 120,
      html: escapeHtml(location.name),
    });
  }

  // 5. Interacción.
  const interactions = createInteractions({
    domElement: canvas,
    camera,
    getTargets: () => hitTargets,
    isEnabled: () => !intro && !paused && isInputEnabled(),
    onHover: (id, screen, moveOnly) => {
      if (!moveOnly) for (const site of sites.values()) site.setHovered(site.id === id);
      onHover(id, screen, moveOnly);
    },
    onSelect,
  });

  // Sombras estáticas: se dibujan una sola vez tras construir la escena (y al cambiar la calidad).
  sun.target.position.set(0, 0, 0);
  const pipeline = createRenderPipeline({ renderer, scene, camera, sun });

  const handleResize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    pipeline.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  window.addEventListener("resize", handleResize);
  const governQuality = createQualityGovernor(renderer, pipeline.ceiling, handleResize);
  // Además del pipeline (resolución, sombras y post-procesado), cada parte del mundo ajusta su detalle.
  const applyQuality = (level) => {
    pipeline.setQuality(level);
    water.setQuality(level);
    grass.setQuality(level);
    terrain.setQuality(level);
    fauna.setQuality(level);
    vegetation.setHighDetail(level !== "low");
    clouds.material.flatShading = level === "low"; // nubes suaves en media y alta
    clouds.material.needsUpdate = true;
  };
  applyQuality(quality);
  const dayNight = createDayNight({
    renderer, scene, sky, lights, water, clouds, motes,
    onBlend: pipeline.setNight,
    getGlowGain: pipeline.glowGain,
  });

  // Vista de presentación: órbita lenta alrededor de la isla.
  controls.enabled = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.35;
  controls.target.copy(HOME_TARGET);
  camera.position.copy(viewFor(HOME_TARGET, 400, 0, 0.92).position);

  const timer = new THREE.Timer();
  timer.connect(document);
  const lastCamera = new THREE.Matrix4();
  renderer.setAnimationLoop((timestamp) => {
    timer.update(timestamp);
    const delta = Math.min(timer.getDelta(), 0.1);
    const time = timer.getElapsed();
    if (paused) return;

    if (intro) controls.update(delta);
    else if (!director.update(delta)) updateControls(delta);

    dayNight.update(delta);
    water.update(time);
    grass.update(time);
    terrain.update(time);
    fauna.update(time);
    vegetation.update(time);
    clouds.update(delta);
    motes.update(time);
    for (const site of sites.values()) site.update(time);

    const cameraMoved = !lastCamera.equals(camera.matrixWorld);
    lastCamera.copy(camera.matrixWorld);
    interactions.update(cameraMoved);
    labels.update();
    pipeline.render(delta);
    governQuality(delta);
  });

  onLoadProgress(1);

  const currentAzimuth = () => new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)).theta;
  const currentDistance = () => camera.position.distanceTo(controls.target);

  return {
    /** Sale de la presentación y vuela a la primera región. */
    async enter(regionId) {
      intro = false;
      controls.autoRotate = false;
      const region = regionById.get(regionId);
      await director.flyTo(viewFor(monuments.get(region.id).focusPoint, 120, 0.15, 0.95), 2.6);
    },
    flyToRegion(regionId) {
      const monument = monuments.get(regionId);
      return monument ? director.flyTo(viewFor(monument.focusPoint, 125, currentAzimuth(), 0.92), 1.8) : Promise.resolve();
    },
    flyToLocation(locationId) {
      const site = sites.get(locationId);
      return site ? director.flyTo(viewFor(site.focusPoint, site.viewDistance, currentAzimuth(), 0.9), 1.3) : Promise.resolve();
    },
    home: () => director.flyTo(viewFor(HOME_TARGET, 400, 0, 0.92), 1.8),
    zoom(direction) {
      const distance = THREE.MathUtils.clamp(currentDistance() * (direction > 0 ? 0.7 : 1.4), controls.minDistance, controls.maxDistance);
      const polar = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)).phi;
      return director.flyTo(viewFor(controls.target, distance, currentAzimuth(), polar), 0.5);
    },
    rotate(direction) {
      const polar = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)).phi;
      return director.flyTo(viewFor(controls.target, currentDistance(), currentAzimuth() + direction * (Math.PI / 4), polar), 0.6);
    },
    setLocationStatus: (id, status) => sites.get(id)?.setStatus(status),
    setBranchLit: (id, lit) => roads.setBranchLit(id, lit),
    setRegionProgress(regionId, ratio, complete) {
      const element = regionProgressElements.get(regionId);
      if (element) element.textContent = `${Math.round(ratio * 100)}%`;
      monuments.get(regionId)?.setComplete(complete);
      roads.setMainLit(regionId, complete);
    },
    setNight: (night, options) => dayNight.set(night, options),
    setQuality(level) {
      applyQuality(level);
      dayNight.refresh();
    },
    setPaused(value) {
      paused = value;
    },
  };
}
