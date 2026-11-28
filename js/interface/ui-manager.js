import { requireElement, escapeHtml, STATUS_LABELS } from "../utils/dom.js";

const HINT_VISIBLE_MS = 9000;

/**
 * Pantalla de bienvenida, HUD, tooltip del mapa, diálogos de ayuda y atajos de teclado globales.
 */
export function createUiManager({ roadmap, progress }) {
  const welcome = requireElement("#welcome");
  const startButton = requireElement("#welcome-start");
  const loaderBar = requireElement("#welcome-loader-bar");
  const loaderText = requireElement("#welcome-loader-text");
  const errorBox = requireElement("#welcome-error");
  const hud = requireElement("#hud");
  const tooltip = requireElement("#world-tooltip");
  const help = requireElement("#help-dialog");
  const hint = requireElement("#controls-hint");
  let entered = false;

  // Botones de cierre genéricos para los diálogos secundarios.
  document.addEventListener("click", (event) => {
    const closer = event.target.closest("[data-close-dialog]");
    if (closer) closer.closest("dialog").close();
  });
  requireElement("#help-open").addEventListener("click", () => help.showModal());

  // Quita el telón de carga para que el mundo aparezca detrás del menú.
  const finishLoading = () => {
    welcome.classList.remove("is-loading");
    loaderBar.parentElement.classList.add("is-done");
    loaderText.hidden = true;
  };

  const anyDialogOpen = () => Boolean(document.querySelector("dialog[open]"));

  return {
    isWorldInputEnabled: () => entered && !anyDialogOpen(),

    setLoadProgress(ratio) {
      const percent = `${Math.round(ratio * 100)}%`;
      loaderBar.style.width = percent;
      loaderText.textContent = `Levantando el reino… ${percent}`;
    },


    // Habilita el botón de inicio y resuelve cuando el usuario entra al reino.
    waitForStart() {
      finishLoading();
      startButton.disabled = false;
      startButton.querySelector(".btn__label").textContent = "Entrar al reino";
      startButton.focus();
      return new Promise((resolve) => {
        startButton.addEventListener("click", () => {
          welcome.classList.add("is-leaving");
          welcome.addEventListener("transitionend", () => (welcome.hidden = true), { once: true });
          hud.hidden = false;
          document.body.classList.add("is-exploring");
          entered = true;
          setTimeout(() => hint.classList.add("is-faded"), HINT_VISIBLE_MS);
          resolve();
        }, { once: true });
      });
    },

    showFatalError(message) {
      errorBox.textContent = message;
      errorBox.hidden = false;
      finishLoading();
      startButton.querySelector(".btn__label").textContent = "No se pudo cargar el reino";
    },

    showTooltip(locationId, screen) {
      if (!locationId) {
        tooltip.hidden = true;
        return;
      }
      const tech = roadmap.getTechnology(locationId);
      if (!tech) return;
      const status = progress.getTechStatus(locationId);
      tooltip.innerHTML = `
        <span class="world-tooltip__region">${escapeHtml(roadmap.getRegion(tech.region).name)}</span>
        <span class="world-tooltip__name">${escapeHtml(tech.name)}</span>
        <span class="world-tooltip__status"><span class="status-dot" data-status="${status}"></span>${STATUS_LABELS[status]}${tech.optional ? " · Alternativa" : ""}</span>
        <span class="world-tooltip__cta">Clic para abrir el códice</span>`;
      tooltip.hidden = false;
      const x = Math.min(screen.x + 18, window.innerWidth - tooltip.offsetWidth - 12);
      const y = Math.min(screen.y + 18, window.innerHeight - tooltip.offsetHeight - 12);
      tooltip.style.transform = `translate(${x}px, ${y}px)`;
    },

    hideTooltip() {
      tooltip.hidden = true;
    },

    // Un solo listener para el sonido de todos los botones. data-sound elige el efecto ("none" lo silencia
    // cuando la acción ya reproduce su propio sonido, como viajar a una región o abrir un edificio).
    bindSounds(play) {
      document.addEventListener("click", (event) => {
        const control = event.target.closest("button, label[for]");
        if (!control || control.disabled) return;
        const sound = control.dataset.sound ?? "click";
        if (sound !== "none") play(sound);
      });
    },

    // Atajos: H vista general, N día/noche, 1–8 regiones, ? ayuda.
    bindShortcuts({ onHome, onRegion, onToggleNight }) {
      window.addEventListener("keydown", (event) => {
        if (!entered || anyDialogOpen() || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.target.closest?.("input, textarea, select")) return;
        if (event.key === "h" || event.key === "H") onHome();
        else if (event.key === "n" || event.key === "N") onToggleNight();
        else if (event.key === "?") help.showModal();
        else if (/^[1-8]$/.test(event.key)) {
          const region = roadmap.getRegions()[Number(event.key) - 1];
          if (region) onRegion(region.id);
        }
      });
    },
  };
}
