import { requireElement } from "../utils/dom.js";

/**
 * Diálogo de configuración (música, efectos, modo noche) y botón rápido de día/noche.
 * Solo refleja y modifica el almacén de preferencias: no conoce el audio ni el mundo.
 */
export function createSettingsPanel({ settings }) {
  const dialog = requireElement("#settings-dialog");
  const dayNightButton = requireElement("#daynight-toggle");
  const switches = [...dialog.querySelectorAll("[data-setting]")];

  const render = () => {
    for (const control of switches) control.setAttribute("aria-checked", String(settings.get(control.dataset.setting)));
    const night = settings.get("night");
    dayNightButton.setAttribute("aria-pressed", String(night));
    dayNightButton.setAttribute("aria-label", night ? "Activar modo día" : "Activar modo noche");
  };

  const toggle = (key) => settings.set(key, !settings.get(key));

  requireElement("#settings-open").addEventListener("click", () => dialog.showModal());
  dayNightButton.addEventListener("click", () => toggle("night"));
  for (const control of switches) control.addEventListener("click", () => toggle(control.dataset.setting));

  settings.subscribe(render);
  render();

  return { toggleNight: () => toggle("night") };
}
