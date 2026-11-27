import { requireElement, emblemHtml, STATUS_LABELS } from "../utils/dom.js";
import { percent } from "../utils/helpers.js";
import { buildViews, renderNavigation, renderPager } from "./concepts-navigation.js";
import { renderOverview, renderConcept, renderExercises, renderNextSteps } from "./content-renderer.js";
import { enableCopyButtons } from "./code-blocks.js";

/**
 * Códice: panel educativo amplio con índice de conceptos, contenido y progreso.
 * Se puede saltar entre conceptos y tecnologías sin cerrarlo.
 */
export function createLearningModal({ roadmap, progress, notify, onFlyTo, onOpenChange }) {
  const dialog = requireElement("#codex");
  const el = {
    emblem: requireElement("#codex-emblem"),
    breadcrumb: requireElement("#codex-breadcrumb"),
    title: requireElement("#codex-title"),
    progressLabel: requireElement("#codex-progress-label"),
    progressFill: requireElement("#codex-progress-fill"),
    nav: requireElement("#codex-nav"),
    content: requireElement("#codex-content"),
    prevTech: requireElement("#codex-prev-tech"),
    nextTech: requireElement("#codex-next-tech"),
    close: requireElement("#codex-close"),
    menu: requireElement("#codex-menu"),
  };

  let tech = null;
  let views = [];
  let viewKey = "overview";

  const conceptStatus = (conceptId) => progress.getConceptStatus(tech.id, conceptId);

  const renderSidebar = () => {
    const ratio = progress.technologyRatio(tech.id);
    const status = progress.getTechStatus(tech.id);
    el.progressLabel.textContent = `${percent(ratio)}% · ${STATUS_LABELS[status]}`;
    el.progressFill.style.width = `${percent(ratio)}%`;
    el.nav.innerHTML = renderNavigation(tech, views, viewKey, conceptStatus);
  };

  const renderContent = () => {
    const view = views.find((item) => item.key === viewKey) ?? views[0];
    const ctx = {
      getTechnology: roadmap.getTechnology,
      getRegion: roadmap.getRegion,
      techStatus: progress.getTechStatus(tech.id),
      conceptStatus,
      pager: renderPager(views, view.key),
    };
    let html;
    if (view.type === "overview") html = renderOverview(tech, ctx);
    else if (view.type === "concept") {
      const index = tech.concepts.findIndex((concept) => concept.id === view.conceptId);
      html = renderConcept(tech, tech.concepts[index], index, ctx);
    } else if (view.type === "exercises") html = renderExercises(tech, ctx);
    else html = renderNextSteps(tech, ctx);
    el.content.innerHTML = `<div class="doc">${html}</div>`;
  };

  const renderHeader = () => {
    const region = roadmap.getRegion(tech.region);
    el.emblem.outerHTML = emblemHtml(tech, "lg").replace('class="emblem', 'id="codex-emblem" class="emblem');
    el.emblem = requireElement("#codex-emblem");
    el.breadcrumb.textContent = `Región ${region.order} · ${region.name}`;
    el.title.textContent = tech.name;

    const { previous, next } = roadmap.getAdjacent(tech.id);
    for (const [button, target, prefix] of [[el.prevTech, previous, "Anterior"], [el.nextTech, next, "Siguiente"]]) {
      button.disabled = !target;
      button.dataset.openTech = target?.id ?? "";
      button.querySelector(".codex__tech-nav-label").textContent = target ? target.name : prefix;
      button.setAttribute("aria-label", target ? `${prefix}: ${target.name}` : `Sin ${prefix.toLowerCase()}`);
    }
  };

  const setNavOpen = (open) => {
    dialog.classList.toggle("is-nav-open", open);
    el.menu.setAttribute("aria-expanded", String(open));
  };

  const goTo = (key) => {
    viewKey = views.some((view) => view.key === key) ? key : "overview";
    renderSidebar();
    renderContent();
    setNavOpen(false);
    el.content.scrollTop = 0;
    el.content.focus({ preventScroll: true });
  };

  const open = (techId, key = "overview") => {
    const next = roadmap.getTechnology(techId);
    if (!next) {
      notify("No se encontró el contenido de este lugar.", "close");
      return;
    }
    tech = next;
    views = buildViews(tech);
    renderHeader();
    if (!dialog.open) {
      dialog.showModal();
      onOpenChange(true);
    }
    goTo(key);
  };

  // Cuando cambia el progreso se refrescan índice y contenido, preservando el foco del selector usado.
  const refresh = () => {
    if (!dialog.open || !tech) return;
    const focusedId = document.activeElement?.id;
    const scroll = el.content.scrollTop;
    renderSidebar();
    renderContent();
    el.content.scrollTop = scroll;
    if (focusedId) document.getElementById(focusedId)?.focus({ preventScroll: true });
  };

  dialog.addEventListener("click", (event) => {
    const viewButton = event.target.closest("[data-view]");
    if (viewButton) return goTo(viewButton.dataset.view);

    const techButton = event.target.closest("[data-open-tech]");
    if (techButton?.dataset.openTech) return open(techButton.dataset.openTech);

    const flyButton = event.target.closest("[data-fly-to]");
    if (flyButton) {
      dialog.close();
      onFlyTo(flyButton.dataset.flyTo);
    }
  });

  dialog.addEventListener("change", (event) => {
    const input = event.target.closest("input[data-status-scope]");
    if (!input || !tech) return;
    if (input.dataset.statusScope === "tech") progress.setTechStatus(tech.id, input.value);
    else progress.setConceptStatus(tech.id, input.dataset.conceptId, input.value);
  });

  el.close.addEventListener("click", () => dialog.close());
  // Escape explícito: no depende del código de tecla con el que cada navegador dispara "cancel".
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    if (dialog.classList.contains("is-nav-open")) setNavOpen(false);
    else dialog.close();
  });
  el.menu.addEventListener("click", () => setNavOpen(!dialog.classList.contains("is-nav-open")));
  dialog.addEventListener("close", () => {
    setNavOpen(false);
    onOpenChange(false);
  });

  enableCopyButtons(el.content, {
    onCopied: () => notify("Código copiado al portapapeles", "check"),
    onError: () => notify("No se pudo copiar: seleccioná el código manualmente.", "close"),
  });

  progress.subscribe(refresh);

  return { open, isOpen: () => dialog.open };
}
