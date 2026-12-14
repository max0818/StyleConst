(function () {
  "use strict";

  const SC = window.StyleConst;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function closeModal() {
    const root = $("#modal-root");
    if (root) root.innerHTML = "";
    document.removeEventListener("keydown", onEsc);
  }

  function onEsc(e) {
    if (e.key === "Escape") closeModal();
  }

  function openModal({ title, bodyHtml }) {
    closeModal();
    const root = $("#modal-root");
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header">
          <div class="modal-title"></div>
          <button type="button" class="modal-close" aria-label="Закрыть">×</button>
        </div>
        <div class="modal-body"></div>
      </div>
    `;

    $(".modal-title", overlay).textContent = title;
    $(".modal-body", overlay).innerHTML = bodyHtml;

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
    $(".modal-close", overlay).addEventListener("click", closeModal);

    root.appendChild(overlay);
    document.addEventListener("keydown", onEsc);
  }

  function showLicense() {
    const text = `MIT License

Copyright (c) 2026 StyleConst

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

    openModal({
      title: "Лицензия MIT",
      bodyHtml: `<pre>${escapeHtml(text)}</pre>`
    });
  }

  function showStub(label) {
    openModal({
      title: "Раздел в разработке",
      bodyHtml: `<p>Меню «${escapeHtml(label)}» будет реализовано на следующих этапах.</p>`
    });
  }

  function bindMenu() {
    $$(".menu button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.menu;
        if (id === "license") {
          showLicense();
        } else {
          showStub(btn.textContent.trim());
        }
      });
    });
  }

  function bindViewToggle() {
    const buttons = $$(".view-toggle button");
    const frame = $("#preview-frame");
    const code = $("#code-view");

    function setViewMode(mode) {
      SC.state.ui.viewMode = mode;
      buttons.forEach((b) => b.classList.toggle("active", b.dataset.view === mode));
      const isPreview = mode === "preview";
      frame.hidden = !isPreview;
      code.hidden = isPreview;
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => setViewMode(btn.dataset.view));
    });

    setViewMode(SC.state.ui.viewMode);
  }

  function bindFreezeState() {
    const cb = $("#freeze-state");
    const sel = $("#freeze-state-select");

    function sync() {
      SC.state.ui.freezeState = cb.checked;
      SC.state.ui.freezeStateName = sel.value;
      sel.disabled = !cb.checked;
    }

    cb.addEventListener("change", sync);
    sel.addEventListener("change", sync);
    sync();
  }

  function initPreviewStub() {
    const frame = $("#preview-frame");
    frame.srcdoc = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; height: 100%; }
  body {
    background: #0b0b0b;
    color: #e6e6e6;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    display: grid;
    place-items: center;
  }
  .hint { opacity: 0.6; font-size: 14px; }
</style>
</head>
<body>
  <div class="hint">Превью появится на следующем этапе</div>
</body>
</html>`;
  }

  function init() {
    bindMenu();
    bindViewToggle();
    bindFreezeState();
    initPreviewStub();
    console.log("StyleConst", SC.version, "initialized");
  }

  document.addEventListener("DOMContentLoaded", init);
})();