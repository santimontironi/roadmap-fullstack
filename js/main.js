import { requireElement } from "./utils/dom.js";
import { createRoadmap } from "./learning/roadmap.js";
import { createLearningModal } from "./learning/learning-modal.js";
import { createProgressManager } from "./progress/progress-manager.js";
import { createNotifications } from "./interface/notifications.js";
import { createUiManager } from "./interface/ui-manager.js";
import { createNavigation } from "./interface/navigation.js";
import { createRegionPanel } from "./interface/region-panel.js";
import { createProgressPanel } from "./interface/progress-panel.js";
import { createSettingsPanel } from "./interface/settings-panel.js";
import { createWorld } from "./world/world-manager.js";
import { createAudioManager } from "./audio/audio-manager.js";
import { createSettingsStore } from "./utils/settings-store.js";

// Punto de entrada: conecta datos, progreso, interfaz y mundo 3D.

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

async function start() {
  const roadmap = createRoadmap();
  const progress = createProgressManager(roadmap);
  const notify = createNotifications();
  const ui = createUiManager({ roadmap, progress });
  const settings = createSettingsStore();
  const audio = createAudioManager({ music: settings.get("music"), sfx: settings.get("sfx"), night: settings.get("night") });
  const settingsPanel = createSettingsPanel({ settings });
  ui.bindSounds(audio.play);

  if (!supportsWebGL()) {
    ui.showFatalError("Tu navegador o dispositivo no soporta WebGL, necesario para mostrar el mundo 3D. Probá con una versión reciente de Chrome, Firefox, Edge o Safari.");
    return;
  }

  let world = null;
  let selectLocation = () => {};

  const regionPanel = createRegionPanel({
    roadmap,
    progress,
    onOpenTechnology: (id) => selectLocation(id),
    onClose: () => navigation.setCurrent(null),
  });

  const modal = createLearningModal({
    roadmap,
    progress,
    notify,
    onFlyTo: (id) => world?.flyToLocation(id),
    onOpenChange: (open) => {
      world?.setPaused(open);
      ui.hideTooltip();
      if (open) audio.play("open");
    },
  });

  const showRegion = (regionId) => {
    audio.play("travel");
    regionPanel.show(regionId);
    navigation.setCurrent(regionId);
    return world.flyToRegion(regionId);
  };

  const navigation = createNavigation({
    roadmap,
    progress,
    onRegion: showRegion,
    onCamera: (action) => {
      if (action === "home") world.home();
      else if (action === "zoom-in") world.zoom(1);
      else if (action === "zoom-out") world.zoom(-1);
      else if (action === "rotate-left") world.rotate(1);
      else if (action === "rotate-right") world.rotate(-1);
    },
  });

  const progressPanel = createProgressPanel({ roadmap, progress, notify });
  requireElement("#progress-open").addEventListener("click", progressPanel.open);

  selectLocation = async (id) => {
    const tech = roadmap.getTechnology(id);
    if (!tech) return;
    ui.hideTooltip();
    audio.play("select");
    regionPanel.show(tech.region);
    navigation.setCurrent(tech.region);
    await world.flyToLocation(id);
    modal.open(id);
  };

  // Refleja el progreso en el mundo: emblemas, anillos, faros, caminos y monumentos.
  const syncWorld = () => {
    for (const tech of roadmap.getAllTechnologies()) {
      const status = progress.getTechStatus(tech.id);
      world.setLocationStatus(tech.id, status);
      world.setBranchLit(tech.id, status === "completed");
    }
    for (const region of roadmap.getRegions()) {
      world.setRegionProgress(region.id, progress.regionRatio(region.id), progress.isRegionComplete(region.id));
    }
  };

  try {
    world = await createWorld({
      canvas: requireElement("#world-canvas"),
      labelsContainer: requireElement("#world-labels"),
      regions: roadmap.getRegions(),
      locations: roadmap.getAllTechnologies(),
      onLoadProgress: ui.setLoadProgress,
      onHover: (id, screen) => ui.showTooltip(id, screen),
      onSelect: (id) => selectLocation(id),
      isInputEnabled: ui.isWorldInputEnabled,
    });
  } catch (error) {
    console.error(error);
    ui.showFatalError("Ocurrió un error al construir el mundo 3D. Recargá la página para intentarlo de nuevo.");
    return;
  }

  syncWorld();
  world.setNight(settings.get("night"), { instant: true });

  settings.subscribe((key, value) => {
    if (key === "music") audio.setMusic(value);
    if (key === "sfx") audio.setSfx(value);
    if (key === "night") {
      world.setNight(value);
      audio.setNight(value);
    }
  });

  progress.subscribe((event) => {
    syncWorld();
  world.setNight(settings.get("night"), { instant: true });

  settings.subscribe((key, value) => {
    if (key === "music") audio.setMusic(value);
    if (key === "sfx") audio.setSfx(value);
    if (key === "night") {
      world.setNight(value);
      audio.setNight(value);
    }
  });
    navigation.update();
    regionPanel.refresh();
    progressPanel.refresh();
    if (event.type === "technology-completed") {
      audio.play("complete");
      notify(`¡${roadmap.getTechnology(event.techId).name} completado!`, "check");
    }
    if (event.type === "region-completed") notify(`Región conquistada: ${roadmap.getRegion(event.regionId).name}`, "check");
    if (event.type === "storage-error") notify("No se pudo guardar el progreso en este navegador.", "close");
  });

  ui.bindShortcuts({ onHome: () => world.home(), onRegion: showRegion, onToggleNight: settingsPanel.toggleNight });

  await ui.waitForStart();
  audio.unlock(); // el clic en "Entrar al reino" es el gesto que habilita el audio
  const firstRegion = roadmap.getRegions()[0].id;
  regionPanel.show(firstRegion);
  navigation.setCurrent(firstRegion);
  await world.enter(firstRegion);
}

start();
