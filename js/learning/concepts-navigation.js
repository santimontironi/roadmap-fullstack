import { escapeHtml, icon, STATUS_LABELS } from "../utils/dom.js";

// Secuencia de vistas de una tecnología y su índice lateral.

/** @returns {{ key: string, type: string, title: string, conceptId?: string }[]} */
export function buildViews(tech) {
  const views = [{ key: "overview", type: "overview", title: tech.isProject ? "Resumen del proyecto" : "Introducción" }];
  for (const concept of tech.concepts) views.push({ key: `concept:${concept.id}`, type: "concept", title: concept.title, conceptId: concept.id });
  if (tech.exercises?.length) views.push({ key: "exercises", type: "exercises", title: tech.isProject ? "Desafíos extra" : "Ejercicios" });
  views.push({ key: "next", type: "next", title: "Siguientes pasos" });
  return views;
}

function link(view, currentKey, leading) {
  const current = view.key === currentKey ? ' aria-current="page"' : "";
  return `<li><button class="codex-nav__link" type="button" data-sound="page" data-view="${view.key}"${current}>${leading}<span>${escapeHtml(view.title)}</span></button></li>`;
}

export function renderNavigation(tech, views, currentKey, conceptStatus) {
  const overview = views.find((view) => view.type === "overview");
  const concepts = views.filter((view) => view.type === "concept");
  const practice = views.filter((view) => view.type === "exercises" || view.type === "next");

  const conceptLinks = concepts
    .map((view, i) => {
      const status = conceptStatus(view.conceptId);
      const leading = `<span class="codex-nav__num">${String(i + 1).padStart(2, "0")}</span><span class="status-dot" data-status="${status}" role="img" aria-label="${STATUS_LABELS[status]}"></span>`;
      return link(view, currentKey, leading);
    })
    .join("");

  return `
    <div class="codex-nav__group">
      <ul class="codex-nav__list">${link(overview, currentKey, icon("book"))}</ul>
    </div>
    <div class="codex-nav__group">
      <h3 class="codex-nav__heading">${tech.isProject ? "Etapas" : "Conceptos"}</h3>
      <ul class="codex-nav__list">${conceptLinks}</ul>
    </div>
    <div class="codex-nav__group">
      <h3 class="codex-nav__heading">Práctica y cierre</h3>
      <ul class="codex-nav__list">${practice.map((view) => link(view, currentKey, icon(view.type === "exercises" ? "hammer" : "compass"))).join("")}</ul>
    </div>`;
}

export function renderPager(views, currentKey) {
  const index = views.findIndex((view) => view.key === currentKey);
  const previous = views[index - 1];
  const next = views[index + 1];
  return `
    <nav class="pager" aria-label="Navegación entre secciones">
      ${previous ? `<button class="pager__link" type="button" data-sound="page" data-view="${previous.key}"><span class="pager__hint">← Anterior</span><span class="pager__title">${escapeHtml(previous.title)}</span></button>` : ""}
      ${next ? `<button class="pager__link pager__link--next" type="button" data-sound="page" data-view="${next.key}"><span class="pager__hint">Siguiente →</span><span class="pager__title">${escapeHtml(next.title)}</span></button>` : ""}
    </nav>`;
}
