import { requireElement, escapeHtml } from "../utils/dom.js";
import { percent, ROMAN_NUMERALS as ROMAN } from "../utils/helpers.js";

/**
 * Lista de regiones (navegación accesible sin usar el mapa) y botones de cámara.
 */
export function createNavigation({ roadmap, progress, onRegion, onCamera }) {
  const nav = requireElement("#region-nav");
  const list = requireElement("#region-nav-list");
  const toggle = requireElement("#region-nav-toggle");
  let currentRegion = null;

  list.innerHTML = roadmap
    .getRegions()
    .map(
      (region) => `
      <li>
        <button class="region-nav__item" type="button" data-sound="none" data-region="${region.id}" style="--region-color: ${region.color}">
          <span class="region-nav__num" aria-hidden="true">${ROMAN[region.order - 1]}</span>
          <span class="region-nav__text">
            <span class="region-nav__name">${escapeHtml(region.name)}</span>
            <span class="region-nav__meta">
              <span class="meter" aria-hidden="true"><span class="meter__fill"></span></span>
              <span class="region-nav__percent">0%</span>
            </span>
          </span>
        </button>
      </li>`,
    )
    .join("");

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));

  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-region]");
    if (!button) return;
    setOpen(false);
    onRegion(button.dataset.region);
  });

  requireElement(".map-controls").addEventListener("click", (event) => {
    const button = event.target.closest("[data-camera]");
    if (button) onCamera(button.dataset.camera);
  });

  const update = () => {
    for (const region of roadmap.getRegions()) {
      const button = list.querySelector(`[data-region="${region.id}"]`);
      const value = percent(progress.regionRatio(region.id));
      const complete = progress.isRegionComplete(region.id);
      button.querySelector(".meter__fill").style.width = `${value}%`;
      button.querySelector(".region-nav__percent").textContent = complete ? "Completa" : `${value}%`;
      button.classList.toggle("is-complete", complete);
      button.setAttribute("aria-label", `Región ${region.order}: ${region.name}, ${complete ? "completa" : `${value}% completado`}`);
    }
  };

  const setCurrent = (regionId) => {
    currentRegion = regionId;
    for (const button of list.querySelectorAll("[data-region]")) {
      button.setAttribute("aria-current", String(button.dataset.region === currentRegion));
    }
  };

  update();
  return { update, setCurrent, close: () => setOpen(false) };
}
