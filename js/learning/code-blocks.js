import { escapeHtml, icon } from "../utils/dom.js";

// Resaltado de sintaxis liviano para los lenguajes del roadmap y botón de copiar.

const JS_KEYWORDS = "const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|import|export|from|default|async|await|try|catch|finally|throw|typeof|instanceof|in|of|this|null|undefined|true|false|interface|type|enum|implements|readonly|public|private|as|keyof|void|super";
const SQL_KEYWORDS = "select|from|where|insert|into|values|update|set|delete|create|table|primary|key|foreign|references|join|inner|left|right|on|group|by|order|asc|desc|limit|offset|and|or|not|null|default|unique|index|begin|commit|rollback|alter|add|drop|as|count|sum|avg|having|serial|integer|int|text|varchar|boolean|timestamp|numeric|date|in|is|cascade|distinct|exists|returning";
const SHELL_COMMANDS = "sudo|cd|ls|mkdir|git|npm|npx|node|echo|cat|touch|rm|cp|mv|docker|pwd|chmod|chown|ssh|scp|curl|export|apt|systemctl|grep|nano|clear|man|whoami|exit|psql|mongosh|journalctl|tail|less|code|ping|nslookup|dig|certbot|ufw|pm2|nginx|tar|history";

const RULES = {
  js: [
    ["comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
    ["string", /`(?:\\[\s\S]|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/y],
    ["tag", /<\/?[A-Za-z][\w.]*|\/?>(?=\s*[\n<{A-Za-z)]|$)/y],
    ["keyword", new RegExp(`\\b(?:${JS_KEYWORDS})\\b`, "y")],
    ["number", /\b\d+(?:\.\d+)?\b/y],
    ["function", /\b[A-Za-z_$][\w$]*(?=\s*\()/y],
    ["type", /\b[A-Z][\w]*\b/y],
    ["property", /(?<=\.)[A-Za-z_$][\w$]*/y],
    ["operator", /=>|===|!==|[=+\-*/<>!&|?:]+/y],
  ],
  html: [
    ["comment", /<!--[\s\S]*?-->/y],
    ["tag", /<\/?[\w-]+|\/?>/y],
    ["attr", /[\w:@-]+(?==)/y],
    ["string", /"[^"]*"|'[^']*'/y],
  ],
  css: [
    ["comment", /\/\*[\s\S]*?\*\//y],
    ["keyword", /@[\w-]+|!important/y],
    ["property", /[\w-]+(?=\s*:(?!:))/y],
    ["string", /"[^"]*"|'[^']*'/y],
    ["number", /#[0-9a-fA-F]{3,8}\b|-?\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|fr|s|ms|deg)?/y],
    ["function", /\b[\w-]+(?=\()/y],
  ],
  sql: [
    ["comment", /--[^\n]*/y],
    ["string", /'(?:''|[^'])*'/y],
    ["keyword", new RegExp(`\\b(?:${SQL_KEYWORDS})\\b`, "iy")],
    ["number", /\b\d+(?:\.\d+)?\b/y],
    ["function", /\b\w+(?=\()/y],
  ],
  shell: [
    ["comment", /#[^\n]*/y],
    ["string", /"(?:\\.|[^"\\])*"|'[^']*'/y],
    ["keyword", new RegExp(`\\b(?:${SHELL_COMMANDS})\\b`, "y")],
    ["attr", /(?<=\s)--?[\w-]+/y],
    ["property", /\$\{?\w+\}?/y],
    ["operator", /&&|\|\||[|>]/y],
  ],
  json: [
    ["property", /"(?:\\.|[^"\\])*"(?=\s*:)/y],
    ["string", /"(?:\\.|[^"\\])*"/y],
    ["keyword", /\b(?:true|false|null)\b/y],
    ["number", /-?\b\d+(?:\.\d+)?\b/y],
  ],
  prisma: [
    ["comment", /\/\/[^\n]*/y],
    ["keyword", /\b(?:model|datasource|generator|enum)\b/y],
    ["attr", /@@?[\w.]+/y],
    ["type", /\b(?:String|Int|Boolean|DateTime|Float|Decimal|Json)\b|\b[A-Z]\w*\b/y],
    ["string", /"[^"]*"/y],
    ["function", /\b\w+(?=\()/y],
  ],
  dockerfile: [
    ["comment", /#[^\n]*/y],
    ["keyword", /^\s*(?:FROM|RUN|COPY|WORKDIR|CMD|EXPOSE|ENV|ARG|ENTRYPOINT|USER|AS)\b|\bAS\b/my],
    ["string", /"[^"]*"/y],
  ],
  yaml: [
    ["comment", /#[^\n]*/y],
    ["property", /^\s*-?\s*[\w.-]+(?=:)/my],
    ["string", /"[^"]*"|'[^']*'/y],
    ["keyword", /\b(?:true|false|null)\b/y],
    ["number", /\b\d+(?:\.\d+)?\b/y],
  ],
};

const ALIASES = { javascript: "js", jsx: "js", ts: "js", tsx: "js", typescript: "js", bash: "shell", sh: "shell", terminal: "shell", env: "shell" };
const LABELS = { js: "JavaScript", jsx: "JSX", ts: "TypeScript", tsx: "TSX", html: "HTML", css: "CSS", sql: "SQL", bash: "Terminal", shell: "Terminal", json: "JSON", prisma: "Prisma", dockerfile: "Dockerfile", yaml: "YAML", env: ".env", text: "Texto" };

function highlight(code, language) {
  const rules = RULES[ALIASES[language] ?? language];
  if (!rules) return escapeHtml(code);
  let html = "";
  let plain = "";
  let index = 0;

  while (index < code.length) {
    let matched = null;
    for (const [type, regex] of rules) {
      regex.lastIndex = index;
      const match = regex.exec(code);
      if (match && match[0].length) {
        matched = { type, text: match[0] };
        break;
      }
    }
    if (matched) {
      html += escapeHtml(plain) + `<span class="tok-${matched.type}">${escapeHtml(matched.text)}</span>`;
      plain = "";
      index += matched.text.length;
    } else {
      // Avanza palabra a palabra para no partir identificadores (ej.: "items" no debe marcar "in").
      const word = /[\w$]+|./sy;
      word.lastIndex = index;
      const chunk = word.exec(code)[0];
      plain += chunk;
      index += chunk.length;
    }
  }
  return html + escapeHtml(plain);
}

export function renderCodeBlock({ code, lang = "text", file, caption }) {
  const source = code.replace(/^\n+|\s+$/g, "");
  return `
    <figure class="code-block">
      <div class="code-block__bar">
        <span><span class="code-block__lang">${escapeHtml(LABELS[lang] ?? lang)}</span>${file ? ` · <span class="code-block__file">${escapeHtml(file)}</span>` : ""}</span>
        <button class="code-block__copy" type="button" data-copy-code aria-label="Copiar código">${icon("copy")}<span>Copiar</span></button>
      </div>
      <pre><code>${highlight(source, lang)}</code></pre>
      ${caption ? `<figcaption class="code-block__caption">${escapeHtml(caption)}</figcaption>` : ""}
    </figure>`;
}

async function writeClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Alternativa para contextos sin API de portapapeles (por ejemplo, HTTP sin localhost).
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("El navegador no permitió copiar.");
}

// Delegación: un único listener para todos los botones de copiar del contenedor.
export function enableCopyButtons(container, { onCopied, onError }) {
  container.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy-code]");
    if (!button) return;
    const code = button.closest(".code-block").querySelector("pre").textContent;
    const label = button.querySelector("span");
    try {
      await writeClipboard(code);
      button.classList.add("is-copied");
      label.textContent = "Copiado";
      onCopied();
      setTimeout(() => {
        button.classList.remove("is-copied");
        label.textContent = "Copiar";
      }, 1800);
    } catch (error) {
      console.warn(error);
      onError();
    }
  });
}
