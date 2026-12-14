(function () {
  "use strict";

  const SC = window.StyleConst;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  // --- Модалки ---
  function closeModal() {
    const root = $("#modal-root");
    if (root) root.innerHTML = "";
    document.removeEventListener("keydown", onModalEsc);
  }

  function onModalEsc(e) { if (e.key === "Escape") closeModal(); }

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
    overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
    $(".modal-close", overlay).addEventListener("click", closeModal);
    root.appendChild(overlay);
    document.addEventListener("keydown", onModalEsc);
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
    openModal({ title: "Лицензия MIT", bodyHtml: `<pre>${escapeHtml(text)}</pre>` });
  }

  function showStub(label) {
    openModal({
      title: "Раздел в разработке",
      bodyHtml: `<p>Меню «${escapeHtml(label)}» будет реализовано на следующих этапах.</p>`
    });
  }

  // --- Меню ---
  function closeAllDropdowns() {
    $$(".menu-dropdown").forEach((d) => { d.hidden = true; });
    $$(".menu-btn").forEach((b) => b.classList.remove("open"));
  }

  function handleAction(action) {
    switch (action) {
      case "undo": SC.history.undo(); break;
      case "redo": SC.history.redo(); break;
      case "reset-all":
        if (confirm("Сбросить все стили и переменные? Действие можно отменить (Ctrl+Z).")) {
          SC.history.resetAll();
        }
        break;
      case "view-preview": SC.setViewMode("preview"); break;
      case "view-code": SC.setViewMode("code"); break;
    }
  }

  function bindMenu() {
    const menu = $(".menu");
    if (!menu) return;

    menu.addEventListener("click", (e) => {
      const btn = e.target.closest(".menu-btn");
      if (btn) {
        const item = btn.closest(".menu-item");
        const dropdown = item.querySelector(".menu-dropdown");
        if (!dropdown) {
          const menuId = item.dataset.menu;
          if (menuId === "license") showLicense();
          else showStub(btn.textContent.trim());
          closeAllDropdowns();
          return;
        }
        const isOpen = !dropdown.hidden;
        closeAllDropdowns();
        if (!isOpen) {
          dropdown.hidden = false;
          btn.classList.add("open");
        }
        return;
      }
      const actionBtn = e.target.closest("[data-action]");
      if (actionBtn) {
        handleAction(actionBtn.dataset.action);
        closeAllDropdowns();
      }
    });

    document.addEventListener("click", (e) => {
      if (!menu.contains(e.target)) closeAllDropdowns();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllDropdowns();
    });
  }

  // --- Переключатель Превью / CSS-код ---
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
      if (!isPreview && SC.preview && SC.preview.renderCodeView) {
        SC.preview.renderCodeView();
      }
    }

    buttons.forEach((btn) => btn.addEventListener("click", () => setViewMode(btn.dataset.view)));
    SC.setViewMode = setViewMode;
    setViewMode(SC.state.ui.viewMode);
  }

  // --- Заморозка состояния ---
  function bindFreezeState() {
    const cb = $("#freeze-state");
    const sel = $("#freeze-state-select");

    cb.checked = !!SC.state.ui.freezeState;
    sel.value = SC.state.ui.freezeStateName || "base";
    sel.disabled = !cb.checked;

    function sync() {
      SC.state.ui.freezeState = cb.checked;
      SC.state.ui.freezeStateName = sel.value;
      sel.disabled = !cb.checked;
      if (SC.history) SC.history.scheduleSave();
      if (SC.preview && SC.preview.scheduleRender) SC.preview.scheduleRender();
    }

    cb.addEventListener("change", sync);
    sel.addEventListener("change", sync);
  }

  // --- Горячие клавиши ---
  function bindKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        SC.history.undo();
      } else if (key === "y" || (key === "z" && e.shiftKey)) {
        e.preventDefault();
        SC.history.redo();
      }
    });
  }

  // --- Инициализация ---
  function init() {
    SC.history.init();

    if (!SC.state.ui.selectedCategory && SC.data.elementCategories.length) {
      SC.state.ui.selectedCategory = SC.data.elementCategories[0].id;
    }

    bindMenu();
    bindViewToggle();
    bindFreezeState();
    bindKeyboardShortcuts();

    SC.panels.renderLeft();
    SC.panels.renderRight();
    SC.preview.render();

    console.log("StyleConst", SC.version, "initialized");
  }

  document.addEventListener("DOMContentLoaded", init);
})();