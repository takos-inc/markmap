import "./style.css";
import { Transformer, builtInPlugins } from "markmap-lib";
import { Markmap, deriveOptions, globalCSS } from "markmap-view";
import type { IPureNode } from "markmap-common";
import { TEMPLATES } from "./templates";

// Inject markmap-view built-in CSS once locally (zero external CDN requests)
const styleEl = document.createElement("style");
styleEl.textContent = globalCSS;
document.head.appendChild(styleEl);

// Enable only offline-safe plugins (exclude katex/hljs/npmUrl CDN asset loaders)
const offlinePlugins = builtInPlugins.filter(
  (plugin) => !["katex", "hljs", "npmUrl"].includes(plugin.name),
);
const transformer = new Transformer(offlinePlugins);

const STORAGE_KEY = "takosumi.markmap.markdown.v1";

function countNodes(node: IPureNode, depth = 1): { count: number; maxDepth: number } {
  let count = 1;
  let maxDepth = depth;
  if (node.children) {
    for (const child of node.children) {
      const sub = countNodes(child, depth + 1);
      count += sub.count;
      if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
    }
  }
  return { count, maxDepth };
}

function setFoldDepth(node: IPureNode, targetDepth: number, currentDepth = 0): void {
  if (!node.payload) node.payload = {};
  if (targetDepth < 0) {
    node.payload.fold = 0;
  } else {
    node.payload.fold = currentDepth >= targetDepth ? 1 : 0;
  }
  if (node.children) {
    for (const child of node.children) {
      setFoldDepth(child, targetDepth, currentDepth + 1);
    }
  }
}

const app = document.getElementById("app")!;
app.innerHTML = `
  <div class="shell">
    <header class="topbar">
      <div class="brand">
        <img src="/favicon.svg" alt="Markmap" />
        <span>Markmap</span>
        <span class="brand-sub">Markdown Mindmap Editor</span>
      </div>
      <div class="toolbar">
        <select id="template-select" aria-label="Choose template">
          ${TEMPLATES.map((t) => `<option value="${t.id}">${t.label}</option>`).join("")}
        </select>
        <button id="btn-theme" type="button" title="Toggle Light/Dark theme">Light Mode</button>
        <button id="btn-copy-md" type="button">Copy MD</button>
        <button id="btn-export-svg" type="button">Export SVG</button>
        <button id="btn-export-html" type="button" class="primary">Export HTML</button>
      </div>
    </header>

    <main class="workspace">
      <section class="editor-pane">
        <div class="pane-header">
          <span>Markdown Input</span>
          <span id="editor-stats" class="status-pill">0 lines</span>
        </div>
        <textarea id="md-editor" class="editor-input" spellcheck="false" aria-label="Markdown source"></textarea>
      </section>

      <section class="canvas-pane">
        <div class="pane-header">
          <span>Interactive Mindmap (click circles to fold/unfold, drag to pan, scroll to zoom)</span>
          <span id="map-stats" class="status-pill">0 nodes</span>
        </div>
        <div class="mindmap-wrap">
          <svg id="mindmap"></svg>
          <div class="canvas-controls">
            <button id="btn-zoom-in" type="button" title="Zoom In">+</button>
            <button id="btn-zoom-out" type="button" title="Zoom Out">&minus;</button>
            <button id="btn-fit" type="button" title="Fit to View">Fit</button>
            <button id="btn-expand" type="button" title="Expand All">Expand</button>
            <button id="btn-collapse" type="button" title="Fold Level 2">Fold L2</button>
          </div>
        </div>
      </section>
    </main>
  </div>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
`;

const editor = document.getElementById("md-editor") as HTMLTextAreaElement;
const svgEl = document.getElementById("mindmap") as unknown as SVGSVGElement;
const templateSelect = document.getElementById("template-select") as HTMLSelectElement;
const editorStats = document.getElementById("editor-stats")!;
const mapStats = document.getElementById("map-stats")!;
const themeBtn = document.getElementById("btn-theme") as HTMLButtonElement;
const toastEl = document.getElementById("toast")!;

let toastTimer: number | undefined;
function showToast(msg: string) {
  toastEl.textContent = msg;
  toastEl.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("visible"), 2000);
}

const initialMd = localStorage.getItem(STORAGE_KEY) || TEMPLATES[0].markdown;
editor.value = initialMd;

let mm: Markmap | null = null;
let currentRoot: IPureNode | null = null;

function renderMindmap(fitView = false) {
  const md = editor.value;
  localStorage.setItem(STORAGE_KEY, md);

  const lines = md.split(/\r?\n/).length;
  editorStats.textContent = `${lines} lines · ${md.length} chars`;

  const { root, frontmatter } = transformer.transform(md);
  currentRoot = root;

  const opts = deriveOptions(
    (frontmatter as { markmap?: Record<string, unknown> } | undefined)?.markmap,
  );
  if (!mm) {
    mm = Markmap.create(svgEl, opts, root);
    window.setTimeout(() => mm?.fit(), 50);
  } else {
    mm.setOptions(opts);
    mm.setData(root);
    if (fitView) {
      mm.fit();
    }
  }

  const stats = countNodes(root);
  mapStats.textContent = `${stats.count} nodes · depth ${stats.maxDepth}`;
}

let debounceTimer: number | undefined;
editor.addEventListener("input", () => {
  window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => renderMindmap(false), 120);
});

templateSelect.addEventListener("change", () => {
  const tpl = TEMPLATES.find((t) => t.id === templateSelect.value);
  if (tpl) {
    editor.value = tpl.markdown;
    renderMindmap(true);
    showToast(`Loaded "${tpl.label}"`);
  }
});

themeBtn.addEventListener("click", () => {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  if (isLight) {
    document.documentElement.removeAttribute("data-theme");
    themeBtn.textContent = "Light Mode";
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    themeBtn.textContent = "Dark Mode";
  }
});

document.getElementById("btn-zoom-in")!.addEventListener("click", () => mm?.rescale(1.25));
document.getElementById("btn-zoom-out")!.addEventListener("click", () => mm?.rescale(0.8));
document.getElementById("btn-fit")!.addEventListener("click", () => mm?.fit());
document.getElementById("btn-expand")!.addEventListener("click", () => {
  if (!currentRoot || !mm) return;
  setFoldDepth(currentRoot, -1);
  mm.setData(currentRoot);
  mm.fit();
});
document.getElementById("btn-collapse")!.addEventListener("click", () => {
  if (!currentRoot || !mm) return;
  setFoldDepth(currentRoot, 2);
  mm.setData(currentRoot);
  mm.fit();
});

function buildStandaloneSvg(): string {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  const rect = svgEl.getBoundingClientRect();
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(Math.max(800, Math.round(rect.width))));
  clone.setAttribute("height", String(Math.max(600, Math.round(rect.height))));
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--canvas-bg").trim() || "#0f172a";
  const fg = getComputedStyle(document.documentElement).getPropertyValue("--text").trim() || "#e6edf7";
  clone.setAttribute("style", `background:${bg};color:${fg};font-family:system-ui,sans-serif;`);
  const styleNode = document.createElementNS("http://www.w3.org/2000/svg", "style");
  styleNode.textContent = globalCSS;
  clone.insertBefore(styleNode, clone.firstChild);
  return new XMLSerializer().serializeToString(clone);
}

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

document.getElementById("btn-copy-md")!.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(editor.value);
    showToast("Markdown copied to clipboard");
  } catch {
    showToast("Clipboard unavailable in this context");
  }
});

document.getElementById("btn-export-svg")!.addEventListener("click", () => {
  downloadBlob("mindmap.svg", buildStandaloneSvg(), "image/svg+xml;charset=utf-8");
  showToast("Exported mindmap.svg");
});

document.getElementById("btn-export-html")!.addEventListener("click", () => {
  const svgMarkup = buildStandaloneSvg();
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Markmap Export</title>
<style>html,body{margin:0;padding:0;height:100%;width:100%;overflow:hidden;}svg{width:100%;height:100%;display:block;}</style>
</head>
<body>${svgMarkup}</body>
</html>`;
  downloadBlob("mindmap.html", html, "text/html;charset=utf-8");
  showToast("Exported mindmap.html");
});

renderMindmap(true);
window.addEventListener("resize", () => mm?.fit());
