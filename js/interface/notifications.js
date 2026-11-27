import { requireElement, escapeHtml, icon } from "../utils/dom.js";

const VISIBLE_MS = 2600;
const MAX_TOASTS = 3;

export function createNotifications() {
  const container = requireElement("#toasts");

  return function notify(message, iconName = "check") {
    while (container.children.length >= MAX_TOASTS) container.firstElementChild.remove();
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `${icon(iconName)}<span>${escapeHtml(message)}</span>`;
    container.append(toast);
    // Reabrir el popover lo coloca al frente de la capa superior, encima de cualquier diálogo abierto.
    if (container.matches(":popover-open")) container.hidePopover();
    container.showPopover();
    setTimeout(() => {
      toast.classList.add("is-leaving");
      toast.addEventListener("transitionend", () => toast.remove(), { once: true });
      setTimeout(() => {
        toast.remove();
        if (!container.children.length && container.matches(":popover-open")) container.hidePopover();
      }, 600);
    }, VISIBLE_MS);
  };
}
