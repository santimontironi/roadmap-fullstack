// Preferencias del usuario (sonido y ambiente) persistidas en LocalStorage, separadas del progreso.

const STORAGE_KEY = "developer-kingdom:settings";
const DEFAULTS = { music: true, sfx: true, night: false };

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    // Solo se aceptan claves conocidas con valores booleanos.
    return Object.fromEntries(
      Object.entries(DEFAULTS).map(([key, fallback]) => [key, typeof saved?.[key] === "boolean" ? saved[key] : fallback]),
    );
  } catch (error) {
    console.warn("No se pudieron leer las preferencias; se usan los valores por defecto.", error);
    return { ...DEFAULTS };
  }
}

export function createSettingsStore() {
  const settings = load();
  const listeners = new Set();

  return {
    get: (key) => settings[key],
    set(key, value) {
      if (!(key in DEFAULTS) || settings[key] === value) return;
      settings[key] = value;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch (error) {
        console.warn("No se pudieron guardar las preferencias.", error);
      }
      for (const listener of listeners) listener(key, value);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
