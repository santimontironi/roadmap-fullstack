// Ayudantes de DOM: referencias validadas y creación de elementos.

export function requireElement(selector, root = document) {
  const element = root.querySelector(selector);
  if (!element) throw new Error(`Elemento requerido no encontrado: ${selector}`);
  return element;
}

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

// Convierte `código` en línea y **negrita** dentro de textos del contenido educativo.
export function inlineMarkup(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

export function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

export const STATUS_LABELS = {
  "not-started": "Sin empezar",
  "in-progress": "En progreso",
  completed: "Completado",
};

// Emblema HTML: logo oficial si existe, si no su monograma.
export function emblemHtml(location, size = "") {
  const sizeClass = size ? ` emblem--${size}` : "";
  const content = location.logo
    ? `<img src="${location.logo}" alt="" loading="lazy" decoding="async">`
    : `<span>${escapeHtml(location.mark)}</span>`;
  return `<span class="emblem${sizeClass}" aria-hidden="true">${content}</span>`;
}
