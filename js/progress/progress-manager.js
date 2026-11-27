import { createProgressStorage } from "./progress-storage.js";

/**
 * Estado de aprendizaje de conceptos y tecnologías, con cálculo de progreso por tecnología, región y total.
 * Solo las tecnologías del camino principal (no opcionales) cuentan para el progreso de región y general.
 */
export function createProgressManager(roadmap) {
  const storage = createProgressStorage({
    isKnownTechnology: (techId) => Boolean(roadmap.getTechnology(techId)),
    isKnownConcept: (techId, conceptId) => roadmap.getConceptIds(techId).includes(conceptId),
  });
  let state = storage.load();
  const listeners = new Set();

  const emit = (event) => {
    for (const listener of listeners) listener(event);
  };

  const persist = () => {
    if (!storage.save(state)) emit({ type: "storage-error" });
  };

  const getConceptStatus = (techId, conceptId) => state.concepts[techId]?.[conceptId] ?? "not-started";
  const getTechStatus = (techId) => state.technologies[techId] ?? "not-started";

  const writeConcept = (techId, conceptId, status) => {
    if (status === "not-started") {
      delete state.concepts[techId]?.[conceptId];
    } else {
      state.concepts[techId] ??= {};
      state.concepts[techId][conceptId] = status;
    }
  };

  const writeTech = (techId, status) => {
    if (status === "not-started") delete state.technologies[techId];
    else state.technologies[techId] = status;
  };

  // La tecnología acompaña a sus conceptos: todos completos → completada; alguno empezado → en progreso.
  const syncTechnology = (techId) => {
    const ids = roadmap.getConceptIds(techId);
    const statuses = ids.map((id) => getConceptStatus(techId, id));
    const current = getTechStatus(techId);
    let next = current;
    if (ids.length && statuses.every((s) => s === "completed")) next = "completed";
    else if (current === "completed") next = "in-progress";
    else if (current === "not-started" && statuses.some((s) => s !== "not-started")) next = "in-progress";
    writeTech(techId, next);
  };

  const technologyRatio = (techId) => {
    if (getTechStatus(techId) === "completed") return 1;
    const ids = roadmap.getConceptIds(techId);
    if (!ids.length) return getTechStatus(techId) === "in-progress" ? 0.5 : 0;
    const score = ids.reduce((sum, id) => {
      const status = getConceptStatus(techId, id);
      return sum + (status === "completed" ? 1 : status === "in-progress" ? 0.35 : 0);
    }, 0);
    return Math.min(0.99, score / ids.length);
  };

  const requiredOf = (techs) => techs.filter((tech) => !tech.optional);
  const averageOf = (techs) => (techs.length ? techs.reduce((sum, tech) => sum + technologyRatio(tech.id), 0) / techs.length : 0);

  const regionRatio = (regionId) => averageOf(requiredOf(roadmap.getTechnologiesByRegion(regionId)));
  const isRegionComplete = (regionId) => {
    const required = requiredOf(roadmap.getTechnologiesByRegion(regionId));
    return required.length > 0 && required.every((tech) => getTechStatus(tech.id) === "completed");
  };

  const notifyTechChange = (techId, before) => {
    const after = getTechStatus(techId);
    const regionId = roadmap.getTechnology(techId).region;
    emit({ type: "change", techId, regionId, before, after });
    if (before !== "completed" && after === "completed") {
      emit({ type: "technology-completed", techId });
      if (isRegionComplete(regionId)) emit({ type: "region-completed", regionId });
    }
  };

  return {
    getConceptStatus,
    getTechStatus,
    technologyRatio,
    regionRatio,
    isRegionComplete,
    overallRatio: () => averageOf(requiredOf(roadmap.getAllTechnologies())),

    setConceptStatus(techId, conceptId, status) {
      const before = getTechStatus(techId);
      writeConcept(techId, conceptId, status);
      syncTechnology(techId);
      persist();
      notifyTechChange(techId, before);
    },

    setTechStatus(techId, status) {
      const before = getTechStatus(techId);
      writeTech(techId, status);
      if (status === "completed") {
        for (const id of roadmap.getConceptIds(techId)) writeConcept(techId, id, "completed");
      } else if (status === "not-started") {
        delete state.concepts[techId];
      } else if (before === "completed") {
        // Al reabrir una tecnología completada, sus conceptos pasan a "en progreso" para no contradecir el estado.
        for (const id of roadmap.getConceptIds(techId)) writeConcept(techId, id, "in-progress");
      }
      persist();
      notifyTechChange(techId, before);
    },

    countByStatus() {
      const counts = { "not-started": 0, "in-progress": 0, completed: 0 };
      for (const tech of requiredOf(roadmap.getAllTechnologies())) counts[getTechStatus(tech.id)]++;
      return counts;
    },

    reset() {
      state = storage.clear();
      emit({ type: "reset" });
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
