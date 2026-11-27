import { requireElement, escapeHtml, emblemHtml, STATUS_LABELS } from "../utils/dom.js";
import { percent, ROMAN_NUMERALS as ROMAN } from "../utils/helpers.js";

/**
 * Panel con la descripción de una región y la lista de sus lugares.
 */
export function createRegionPanel({ roadmap, progress, onOpenTechnology, onClose }) {
  const panel = requireElement("#region-panel");
  const el = {
    eyebrow: requireElement("#region-panel-eyebrow"),
    title: requireElement("#region-panel-title"),
    subtitle: requireElement("#region-panel-subtitle"),
    description: requireElement("#region-panel-description"),
    fill: requireElement("#region-panel-fill"),
    percent: requireElement("#region-panel-percent"),
    list: requireElement("#region-panel-list"),
  };
  let regionId = null;

  const render = () => {
    const region = roadmap.getRegion(regionId);
    const value = percent(progress.regionRatio(regionId));
    el.eyebrow.textContent = `REGIÓN ${ROMAN[region.order - 1]}`;
    el.title.textContent = region.name;
    el.subtitle.textContent = region.subtitle;
    el.description.textContent = region.description;
    el.fill.style.width = `${value}%`;
    el.percent.textContent = progress.isRegionComplete(regionId) ? "Región completa" : `${value}% completado`;
    el.list.innerHTML = roadmap
      .getTechnologiesByRegion(regionId)
      .map((tech) => {
        const status = progress.getTechStatus(tech.id);
        return `
          <li>
            <button class="location-item" type="button" data-sound="none" data-tech="${tech.id}">
              ${emblemHtml(tech)}
              <span>
                <span class="location-item__name">${escapeHtml(tech.name)}</span>
                <span class="location-item__meta">
                  <span class="status-dot" data-status="${status}"></span>${STATUS_LABELS[status]}
                  ${tech.optional ? '<span class="tag tag--optional">Alternativa</span>' : ""}
                </span>
              </span>
              <span aria-hidden="true">›</span>
            </button>
          </li>`;
      })
      .join("");
  };

  el.list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-tech]");
    if (button) onOpenTechnology(button.dataset.tech);
  });

  panel.querySelector('[data-action="close-region"]').addEventListener("click", () => {
    hide();
    onClose();
  });

  const show = (id) => {
    regionId = id;
    render();
    panel.hidden = false;
  };

  const hide = () => {
    panel.hidden = true;
    regionId = null;
  };

  return {
    show,
    hide,
    isOpen: () => !panel.hidden,
    refresh: () => regionId && render(),
  };
}
