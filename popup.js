const DEFAULT_FILENAME = "image.svg";
const DEFAULT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120">
  <rect width="240" height="120" fill="#f1f5f9" />
  <circle cx="60" cy="60" r="34" fill="#2563eb" />
  <text x="110" y="68" font-size="26" fill="#111827" font-family="Arial, sans-serif">SVG</text>
</svg>`;

const STORAGE_KEYS = {
  svg: "lastSvgInput",
  filename: "lastFilename"
};

const blockedTags = new Set([
  "script",
  "foreignobject",
  "iframe",
  "object",
  "embed",
  "link",
  "meta"
]);

const filenameInput = document.getElementById("filenameInput");
const svgInput = document.getElementById("svgInput");
const preview = document.getElementById("preview");
const statusEl = document.getElementById("status");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

let currentSanitizedSvg = "";
let renderTimer = 0;
let saveTimer = 0;

function setStatus(message, type = "") {
  statusEl.textContent = message;
  statusEl.className = "status";
  if (type) {
    statusEl.classList.add(type);
  }
}

function normalizeFilename(name) {
  const fallback = DEFAULT_FILENAME;
  if (!name || !name.trim()) {
    return fallback;
  }

  let next = name.trim().replace(/[\\/:*?"<>|]/g, "_");
  if (!next.toLowerCase().endsWith(".svg")) {
    next += ".svg";
  }

  return next || fallback;
}

function sanitizeElementTree(root) {
  const elements = [root, ...root.querySelectorAll("*")];
  for (const el of elements) {
    const tagName = el.tagName.toLowerCase();
    if (blockedTags.has(tagName)) {
      el.remove();
      continue;
    }

    for (const attr of Array.from(el.attributes)) {
      const attrName = attr.name.toLowerCase();
      const value = attr.value || "";

      if (attrName.startsWith("on")) {
        el.removeAttribute(attr.name);
        continue;
      }

      if (
        (attrName === "href" || attrName === "xlink:href") &&
        /^\s*(javascript|vbscript):/i.test(value)
      ) {
        el.removeAttribute(attr.name);
        continue;
      }

      if (attrName === "style" && /url\s*\(\s*['"]?\s*javascript:/i.test(value)) {
        el.removeAttribute(attr.name);
      }
    }
  }
}

function sanitizeAndValidateSvg(raw) {
  if (!raw || !raw.trim()) {
    return { valid: false, message: "Invalid SVG: Paste SVG markup.", sanitized: "" };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(raw, "image/svg+xml");
  if (doc.querySelector("parsererror")) {
    return { valid: false, message: "Invalid SVG: Parsing failed.", sanitized: "" };
  }

  const svgEl = doc.documentElement;
  if (!svgEl || svgEl.tagName.toLowerCase() !== "svg") {
    return { valid: false, message: "Invalid SVG: Root element must be <svg>.", sanitized: "" };
  }

  sanitizeElementTree(svgEl);

  const sanitized = new XMLSerializer().serializeToString(svgEl);
  return { valid: true, message: "", sanitized };
}

function renderSanitizedPreview(sanitizedSvg) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitizedSvg, "image/svg+xml");
  if (doc.querySelector("parsererror")) {
    return false;
  }

  const svgEl = doc.documentElement;
  if (!svgEl || svgEl.tagName.toLowerCase() !== "svg") {
    return false;
  }

  const node = document.importNode(svgEl, true);
  preview.replaceChildren(node);
  return true;
}

function renderPreviewNow() {
  const { valid, message, sanitized } = sanitizeAndValidateSvg(svgInput.value);

  if (!valid) {
    currentSanitizedSvg = "";
    preview.replaceChildren();
    setStatus(message, "error");
    return;
  }

  const rendered = renderSanitizedPreview(sanitized);
  if (!rendered) {
    currentSanitizedSvg = "";
    preview.replaceChildren();
    setStatus("Invalid SVG: Unable to render preview.", "error");
    return;
  }

  currentSanitizedSvg = sanitized;
  setStatus("", "");
}

function scheduleRender() {
  clearTimeout(renderTimer);
  renderTimer = window.setTimeout(() => {
    window.requestAnimationFrame(renderPreviewNow);
  }, 150);
}

function storageGet(keys) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get(keys, (result) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
        return;
      }
      resolve(result);
    });
  });
}

function storageSet(value) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set(value, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
        return;
      }
      resolve();
    });
  });
}

async function persistState() {
  const filename = normalizeFilename(filenameInput.value);
  try {
    await storageSet({
      [STORAGE_KEYS.svg]: svgInput.value,
      [STORAGE_KEYS.filename]: filename
    });
  } catch (_error) {
    setStatus("Could not save your last input.", "error");
  }
}

function schedulePersist() {
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    void persistState();
  }, 300);
}

function downloadSvg() {
  if (!currentSanitizedSvg) {
    setStatus("Invalid SVG: Fix the input before downloading.", "error");
    return;
  }

  const filename = normalizeFilename(filenameInput.value);
  filenameInput.value = filename;
  schedulePersist();

  const blob = new Blob([currentSanitizedSvg], {
    type: "image/svg+xml;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";

  document.body.appendChild(a);
  a.click();
  a.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 0);
  setStatus("Downloaded", "success");
}

async function copySvg() {
  const raw = svgInput.value;
  if (!raw || !raw.trim()) {
    setStatus("Nothing to copy", "error");
    return;
  }

  try {
    await navigator.clipboard.writeText(raw);
    setStatus("Copied", "success");
  } catch (_error) {
    setStatus("Copy failed", "error");
  }
}

function bindEvents() {
  svgInput.addEventListener("input", () => {
    scheduleRender();
    schedulePersist();
  });

  filenameInput.addEventListener("input", () => {
    schedulePersist();
  });

  downloadBtn.addEventListener("click", downloadSvg);
  copyBtn.addEventListener("click", () => {
    void copySvg();
  });
}

async function init() {
  bindEvents();

  try {
    const stored = await storageGet([STORAGE_KEYS.svg, STORAGE_KEYS.filename]);
    const savedSvg = stored[STORAGE_KEYS.svg];
    const savedFilename = stored[STORAGE_KEYS.filename];

    svgInput.value = typeof savedSvg === "string" && savedSvg.trim() ? savedSvg : DEFAULT_SVG;
    filenameInput.value =
      typeof savedFilename === "string" && savedFilename.trim()
        ? normalizeFilename(savedFilename)
        : DEFAULT_FILENAME;
  } catch (_error) {
    svgInput.value = DEFAULT_SVG;
    filenameInput.value = DEFAULT_FILENAME;
  }

  renderPreviewNow();
}

void init();
