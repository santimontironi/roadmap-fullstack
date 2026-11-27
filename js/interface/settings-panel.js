import { requireElement } from "../utils/dom.js";

/**
 * Diálogo de configuración (música, efectos, modo noche, calidad gráfica) y botón rápido de día/noche.
 * Solo refleja y modifica el almacén de preferencias: no conoce el audio ni el mundo.
 */
export function createSettingsPanel({ settings }) {
  const dialog = requireElement("#settings-dialog");
  const dayNightButton = requireElement("#daynight-toggle");
  const switches = [...dialog.querySelectorAll("[data-setting]")];
  const qualityOptions = [...dialog.querySelectorAll('input[name="quality"]')];

  const render = () => {
    for (const control of switches) control.setAttribute("aria-checked", String(settings.get(control.dataset.setting)));
    for (const option of qualityOptions) option.checked = option.value === settings.get("quality");
    const night = settings.get("night");
    dayNightButton.setAttribute("aria-pressed", String(night));
    dayNightButton.setAttribute("aria-label", night ? "Activar modo día" : "Activar modo noche");
  };

  const toggle = (key) => settings.set(key, !settings.get(key));

  requireElement("#settings-open").addEventListener("click", () => dialog.showModal());
  dayNightButton.addEventListener("click", () => toggle("night"));
  for (const control of switches) control.addEventListener("click", () => toggle(control.dataset.setting));
  for (const option of qualityOptions) option.addEventListener("change", () => settings.set("quality", option.value));

  settings.subscribe(render);
  render();

  return { toggleNight: () => toggle("night") };
}
