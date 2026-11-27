import { requireElement, escapeHtml } from "../utils/dom.js";
import { percent } from "../utils/helpers.js";

const RING_LENGTH = 2 * Math.PI * 46;

/**
 * Resumen del progreso: total, por región y opción de reiniciar (con confirmación dentro del panel).
 */
export function createProgressPanel({ roadmap, progress, notify }) {
  const dialog = requireElement("#progress-panel");
  const body = requireElement("#progress-body");
  const hudFill = requireElement("#hud-progress-fill");
  const hudLabel = requireElement("#hud-progress-label");
  let confirming = false;

  const render = () => {
    const total = percent(progress.overallRatio());
    const counts = progress.countByStatus();
    const regions = roadmap
      .getRegions()
      .map((region) => {
        const value = percent(progress.regionRatio(region.id));
        return `
          <li class="progress-region__item">
            <div class="progress-region__row">
              <span>${region.order}. ${escapeHtml(region.name)}</span>
              <span>${progress.isRegionComplete(region.id) ? "Completa" : `${value}%`}</span>
            </div>
            <span class="meter" aria-hidden="true"><span class="meter__fill" style="width: ${value}%"></span></span>
          </li>`;
      })
      .join("");

    body.innerHTML = `
      <section class="progress-summary" aria-label="Progreso general">
        <div class="progress-ring" role="img" aria-label="${total}% del camino principal completado">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle class="progress-ring__track" cx="50" cy="50" r="46"></circle>
            <circle class="progress-ring__value" cx="50" cy="50" r="46"
              stroke-dasharray="${RING_LENGTH}" stroke-dashoffset="${RING_LENGTH * (1 - total / 100)}"></circle>
          </svg>
          <span class="progress-ring__label">${total}%</span>
        </div>
        <div class="progress-stats">
          <span><strong>${counts.completed}</strong> tecnologías completadas</span>
          <span><strong>${counts["in-progress"]}</strong> en progreso</span>
          <span><strong>${counts["not-started"]}</strong> sin empezar</span>
          <span>Las alternativas opcionales no cuentan para el total.</span>
        </div>
      </section>
      <section class="progress-region">
        <h3>Por región</h3>
        <ol class="progress-region__list">${regions}</ol>
      </section>
      <div class="progress-reset">
        ${
          confirming
            ? `<span>¿Seguro? Se borrará todo tu progreso guardado en este navegador.</span>
               <button class="btn btn--danger btn--sm" type="button" data-reset="confirm">Sí, reiniciar</button>
               <button class="btn btn--ghost btn--sm" type="button" data-reset="cancel">Cancelar</button>`
            : `<span>El progreso se guarda en este navegador (LocalStorage).</span>
               <button class="btn btn--ghost btn--sm" type="button" data-reset="ask">Reiniciar progreso</button>`
        }
      </div>`;
  };

  const updateHud = () => {
    const total = percent(progress.overallRatio());
    hudFill.style.width = `${total}%`;
    hudLabel.textContent = `${total}% del reino`;
  };

  body.addEventListener("click", (event) => {
    const action = event.target.closest("[data-reset]")?.dataset.reset;
    if (!action) return;
    if (action === "confirm") {
      progress.reset();
      notify("Progreso reiniciado", "check");
    }
    confirming = action === "ask";
    render();
    body.querySelector("[data-reset]")?.focus();
  });

  dialog.addEventListener("close", () => {
    confirming = false;
  });

  const open = () => {
    confirming = false;
    render();
    dialog.showModal();
  };

  updateHud();
  return {
    open,
    refresh: () => {
      updateHud();
      if (dialog.open) render();
    },
  };
}
