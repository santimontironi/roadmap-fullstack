// Persistencia del progreso en LocalStorage, con validación de los datos guardados.

const STORAGE_KEY = "developer-kingdom:progress";
const VERSION = 1;
const STATUSES = ["not-started", "in-progress", "completed"];

const isStatus = (value) => STATUSES.includes(value);
const emptyState = () => ({ version: VERSION, technologies: {}, concepts: {} });

// Descarta cualquier entrada inválida o que ya no exista en el roadmap.
function sanitize(raw, isKnownConcept, isKnownTechnology) {
  const state = emptyState();
  if (!raw || typeof raw !== "object" || raw.version !== VERSION) return state;

  for (const [techId, status] of Object.entries(raw.technologies ?? {})) {
    if (isKnownTechnology(techId) && isStatus(status) && status !== "not-started") state.technologies[techId] = status;
  }
  for (const [techId, concepts] of Object.entries(raw.concepts ?? {})) {
    if (!isKnownTechnology(techId) || !concepts || typeof concepts !== "object") continue;
    for (const [conceptId, status] of Object.entries(concepts)) {
      if (isKnownConcept(techId, conceptId) && isStatus(status) && status !== "not-started") {
        state.concepts[techId] ??= {};
        state.concepts[techId][conceptId] = status;
      }
    }
  }
  return state;
}

export function createProgressStorage({ isKnownConcept, isKnownTechnology }) {
  const load = () => {
    try {
      const text = localStorage.getItem(STORAGE_KEY);
      return text ? sanitize(JSON.parse(text), isKnownConcept, isKnownTechnology) : emptyState();
    } catch (error) {
      console.warn("No se pudo leer el progreso guardado; se empieza de cero.", error);
      return emptyState();
    }
  };

  const save = (state) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.warn("No se pudo guardar el progreso.", error);
      return false;
    }
  };

  const clear = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("No se pudo borrar el progreso.", error);
    }
    return emptyState();
  };

  return { load, save, clear };
}
