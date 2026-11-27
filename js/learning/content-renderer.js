import { escapeHtml, inlineMarkup, icon, emblemHtml, STATUS_LABELS } from "../utils/dom.js";
import { renderCodeBlock } from "./code-blocks.js";

// Convierte los datos educativos en HTML. No conoce el modal ni el mundo 3D.

const LEVEL_LABELS = { principiante: "Principiante", intermedio: "Intermedio", desafio: "Desafío" };

function renderBlock(block) {
  if (typeof block === "string") return `<p>${inlineMarkup(block)}</p>`;
  if (block.code !== undefined) return renderCodeBlock(block);
  if (block.h) return `<h4>${inlineMarkup(block.h)}</h4>`;
  if (block.list) return `<ul>${block.list.map((item) => `<li>${inlineMarkup(item)}</li>`).join("")}</ul>`;
  if (block.steps) return `<ol>${block.steps.map((item) => `<li>${inlineMarkup(item)}</li>`).join("")}</ol>`;
  if (block.tip) return `<aside class="callout"><span class="callout__label">Consejo</span><p>${inlineMarkup(block.tip)}</p></aside>`;
  if (block.warn) return `<aside class="callout callout--warn"><span class="callout__label">Cuidado</span><p>${inlineMarkup(block.warn)}</p></aside>`;
  if (block.table) {
    const head = block.table.head.map((cell) => `<th scope="col">${inlineMarkup(cell)}</th>`).join("");
    const rows = block.table.rows.map((row) => `<tr>${row.map((cell) => `<td>${inlineMarkup(cell)}</td>`).join("")}</tr>`).join("");
    return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  if (block.figure) {
    // Figuras explicativas generadas con la skill Anatomy (assets/figures).
    return `<figure class="doc-figure"><img src="${block.figure}" alt="${escapeHtml(block.alt ?? "")}" loading="lazy"></figure>`;
  }
  console.warn("Bloque de contenido desconocido", block);
  return "";
}

const renderBlocks = (blocks = []) => blocks.map(renderBlock).join("");

function statusSwitchHtml({ name, legend, current, scope, conceptId = "" }) {
  const options = Object.entries(STATUS_LABELS)
    .map(([value, label]) => {
      const id = `${name}-${value}`;
      return `
        <input type="radio" id="${id}" name="${name}" value="${value}" ${value === current ? "checked" : ""}
          data-status-scope="${scope}" data-concept-id="${conceptId}">
        <label for="${id}"><span class="status-dot" data-status="${value}"></span>${label}</label>`;
    })
    .join("");
  return `<fieldset class="status-switch"><legend>${escapeHtml(legend)}</legend>${options}</fieldset>`;
}

function techChips(ids, ctx) {
  const techs = ids.map((id) => ctx.getTechnology(id)).filter(Boolean);
  if (!techs.length) return "";
  return `<div class="chips">${techs
    .map((tech) => `<button class="chip" type="button" data-open-tech="${tech.id}">${emblemHtml(tech, "sm")}${escapeHtml(tech.name)}</button>`)
    .join("")}</div>`;
}

function fact(iconName, label, text) {
  return `<div class="fact"><p class="fact__label">${icon(iconName)}${label}</p><p>${inlineMarkup(text)}</p></div>`;
}

function header(eyebrow, title, lead) {
  return `
    <p class="doc__eyebrow">${escapeHtml(eyebrow)}</p>
    <h2 class="doc__title" id="doc-title">${escapeHtml(title)}</h2>
    ${lead ? `<p class="doc__lead">${inlineMarkup(lead)}</p>` : ""}`;
}

export function renderOverview(tech, ctx) {
  const region = ctx.getRegion(tech.region);
  const meta = `
    <div class="doc__meta">
      <span><span class="status-dot" data-status="${ctx.techStatus}"></span> ${STATUS_LABELS[ctx.techStatus]}</span>
      <span>${tech.concepts.length} ${tech.isProject ? "etapas" : "conceptos"}</span>
      ${tech.exercises?.length ? `<span>${tech.exercises.length} ejercicios</span>` : ""}
      ${tech.optional ? `<span class="tag tag--optional">Alternativa opcional</span>` : ""}
      ${tech.docs ? `<a href="${tech.docs.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(tech.docs.label)} ↗</a>` : ""}
    </div>`;

  const body = tech.isProject
    ? `
      ${renderBlocks(tech.description)}
      <div class="facts">
        ${fact("target", "Dificultad", `${"★".repeat(tech.difficulty)}${"☆".repeat(7 - tech.difficulty)} — nivel ${tech.difficulty} de 7`)}
        ${fact("compass", "Tecnologías", tech.stack.join(", "))}
      </div>
      <h3>Objetivos</h3>${renderBlocks([{ list: tech.objectives }])}
      <h3>Requisitos funcionales</h3>${renderBlocks([{ list: tech.requirements }])}
      <h3>Resultado esperado</h3>${renderBlocks([{ list: tech.outcome }])}`
    : `
      <h3>¿Qué es?</h3>${renderBlocks(tech.description)}
      <div class="facts">
        ${fact("target", "Objetivo", tech.goal)}
        ${fact("compass", "Por qué importa", tech.importance)}
      </div>
      <h3>¿Dónde se usa?</h3>${renderBlocks([{ list: tech.applications }])}`;

  const prerequisites = tech.prerequisites?.length
    ? `<h3>Antes de empezar</h3><p>Conviene haber recorrido:</p>${techChips(tech.prerequisites, ctx)}`
    : "";

  return `
    ${header(`${region.name} · ${tech.isProject ? "Proyecto" : "Introducción"}`, tech.name, tech.intro)}
    ${meta}
    <hr class="doc__rule">
    ${body}
    ${prerequisites}
    <div class="doc__footer">
      <div class="doc__status">
        <span>Estado de ${tech.isProject ? "este proyecto" : "esta tecnología"}:</span>
        ${statusSwitchHtml({ name: `tech-${tech.id}`, legend: `Estado de ${tech.name}`, current: ctx.techStatus, scope: "tech" })}
      </div>
      <button class="btn btn--ghost btn--sm btn--ink" type="button" data-fly-to="${tech.id}">
        ${icon("fly")} Ver en el mapa
      </button>
      ${ctx.pager}
    </div>`;
}

export function renderConcept(tech, concept, index, ctx) {
  const status = ctx.conceptStatus(concept.id);
  return `
    ${header(`${tech.name} · ${tech.isProject ? "Etapa" : "Concepto"} ${index + 1} de ${tech.concepts.length}`, concept.title, concept.summary)}
    <hr class="doc__rule">
    ${renderBlocks(concept.body)}
    <div class="doc__footer">
      <div class="doc__status">
        <span>Tu estado:</span>
        ${statusSwitchHtml({ name: `concept-${tech.id}-${concept.id}`, legend: `Estado de ${concept.title}`, current: status, scope: "concept", conceptId: concept.id })}
      </div>
      ${ctx.pager}
    </div>`;
}

export function renderExercises(tech, ctx) {
  const items = tech.exercises
    .map(
      (exercise, i) => `
      <article class="exercise" aria-labelledby="exercise-${i}">
        <header class="exercise__head">
          <span class="tag tag--level" data-level="${exercise.level}">${LEVEL_LABELS[exercise.level]}</span>
          <h3 class="exercise__title" id="exercise-${i}">${escapeHtml(exercise.title)}</h3>
        </header>
        <dl>
          <div><dt>Objetivo</dt><dd>${inlineMarkup(exercise.goal)}</dd></div>
          <div><dt>Consigna</dt><dd>${inlineMarkup(exercise.task)}</dd></div>
          <div><dt>Requisitos</dt><dd><ul>${exercise.requirements.map((r) => `<li>${inlineMarkup(r)}</li>`).join("")}</ul></dd></div>
          <div><dt>Resultado esperado</dt><dd>${inlineMarkup(exercise.expected)}</dd></div>
          <div><dt>Conceptos involucrados</dt><dd>${exercise.concepts.map(escapeHtml).join(" · ")}</dd></div>
        </dl>
      </article>`,
    )
    .join("");

  return `
    ${header(`${tech.name} · Práctica`, tech.isProject ? "Desafíos extra" : "Ejercicios", "La práctica es lo que convierte la lectura en habilidad. Resolvelos en tu editor y en tu navegador; avanzá de nivel cuando el anterior te resulte cómodo.")}
    <hr class="doc__rule">
    ${items}
    <div class="doc__footer">${ctx.pager}</div>`;
}

export function renderNextSteps(tech, ctx) {
  return `
    ${header(`${tech.name} · Cierre`, "Relaciones y siguientes pasos", null)}
    <hr class="doc__rule">
    ${tech.closing ? renderBlocks(tech.closing) : ""}
    ${tech.related?.length ? `<h3>Tecnologías relacionadas</h3>${techChips(tech.related, ctx)}` : ""}
    ${tech.next?.length ? `<h3>Qué aprender después</h3>${techChips(tech.next, ctx)}` : ""}
    <div class="doc__footer">${ctx.pager}</div>`;
}
