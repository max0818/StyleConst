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

  let currentOnClose = null;

  function closeModal() {
    const cb = currentOnClose;
    currentOnClose = null;
    const root = $("#modal-root");
    if (root) root.innerHTML = "";
    document.removeEventListener("keydown", onModalEsc);
    if (typeof cb === "function") cb();
  }

  function onModalEsc(e) { if (e.key === "Escape") closeModal(); }

  function openModal({ title, bodyHtml, onClose }) {
    closeModal();
    currentOnClose = typeof onClose === "function" ? onClose : null;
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

  function showToast(message, type) {
    type = type || "info";
    let root = document.getElementById("toast-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "toast-root";
      document.body.appendChild(root);
    }
    const toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.textContent = message;
    root.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("toast-show"));
    setTimeout(() => {
      toast.classList.remove("toast-show");
      setTimeout(() => toast.remove(), 250);
    }, 3000);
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

  function openRenameModal() {
    const current = SC.state.projectTitle;
    openModal({
      title: "Название проекта",
      bodyHtml: `
        <p style="margin: 0 0 12px 0; color: var(--muted); font-size: 12px; line-height: 1.5;">
          Префикс CSS-классов и переменная <code>--project-title</code>.
          Только латиница, цифры и дефис; начинать с буквы; строчные буквы.
        </p>
        <input type="text" id="rename-input" value="${escapeHtml(current)}"
          style="width: 100%; padding: 8px; background: #1a1a1a; border: 1px solid var(--border);
                 border-radius: 4px; color: var(--text); font-size: 14px;">
        <div id="rename-error" style="color: #ff6b6b; font-size: 12px; margin-top: 8px; min-height: 16px;"></div>
        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px;">
          <button type="button" data-cancel
            style="padding: 6px 12px; background: transparent; border: 1px solid var(--border);
                   color: var(--text); border-radius: 4px; cursor: pointer;">Отмена</button>
          <button type="button" data-ok
            style="padding: 6px 12px; background: var(--accent); border: 0; color: #fff;
                   border-radius: 4px; cursor: pointer;">OK</button>
        </div>
      `
    });

    const root = document.getElementById("modal-root");
    const input = root.querySelector("#rename-input");
    const errorEl = root.querySelector("#rename-error");
    const okBtn = root.querySelector("[data-ok]");
    const cancelBtn = root.querySelector("[data-cancel]");

    input.focus();
    input.select();

    function validate(val) {
      if (!val) return "Введите название";
      if (!/^[a-z][a-z0-9-]*$/.test(val)) return "Только строчная латиница, цифры и дефис; начинать с буквы";
      return null;
    }

    function submit() {
      const val = input.value.trim();
      const err = validate(val);
      if (err) { errorEl.textContent = err; return; }
      if (val === SC.state.projectTitle) { closeModal(); return; }

      SC.state.projectTitle = val;
      closeModal();
      if (SC.history) SC.history.scheduleCommit();
      if (SC.panels) { SC.panels.renderLeft(); SC.panels.renderRight(); }
      if (SC.preview && SC.preview.renderFull) SC.preview.renderFull();
      const brandEl = document.getElementById("brand-project");
      if (brandEl) brandEl.textContent = val;
      showToast('Проект переименован в "' + val + '"', "success");
    }

    okBtn.addEventListener("click", submit);
    cancelBtn.addEventListener("click", closeModal);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
    input.addEventListener("input", () => { errorEl.textContent = ""; });
  }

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
      case "rename-project": openRenameModal(); break;
      case "export-css": SC.fileIO.exportCss(); break;
      case "copy-css": SC.fileIO.copyCss(); break;
      case "import-css": SC.fileIO.triggerImport(); break;
      case "open-variables": SC.variables.open(); break;
      case "print-preview": SC.preview.printPreview(); break;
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

  function bindFreezeState() {
    const cb = $("#freeze-state");
    const sel = $("#freeze-state-select");
    const allowed = ["hover", "active", "focus"];

    let fn = SC.state.ui.freezeStateName;
    if (!allowed.includes(fn)) {
      fn = "hover";
      SC.state.ui.freezeStateName = fn;
    }

    cb.checked = !!SC.state.ui.freezeState;
    sel.value = fn;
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

  // B9: тумблер фона
  function bindBgToggle() {
    const buttons = $$(".bg-toggle button");
    const current = SC.state.ui.previewBg || "light";

    buttons.forEach((b) => {
      b.classList.toggle("active", b.dataset.bg === current);
    });

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        SC.state.ui.previewBg = btn.dataset.bg;
        buttons.forEach((b) => b.classList.toggle("active", b.dataset.bg === btn.dataset.bg));
        if (SC.preview && SC.preview.updateBg) SC.preview.updateBg();
        else if (SC.preview && SC.preview.renderFull) SC.preview.renderFull();
        if (SC.history) SC.history.scheduleSave();
      });
    });
  }

  // B11: поиск
  function bindSearch() {
    const left = $("#search-categories");
    const right = $("#search-properties");

    if (left) {
      left.value = SC.state.ui.leftSearch || "";
      left.addEventListener("input", () => {
        SC.state.ui.leftSearch = left.value;
        if (SC.panels && SC.panels.applyLeftSearch) SC.panels.applyLeftSearch(left.value);
      });
    }
    if (right) {
      right.value = SC.state.ui.rightSearch || "";
      right.addEventListener("input", () => {
        SC.state.ui.rightSearch = right.value;
        if (SC.panels && SC.panels.applyRightSearch) SC.panels.applyRightSearch(right.value);
      });
    }
  }

  // B12: свернуть/развернуть всё
  function bindCollapseExpand() {
    const collapseBtn = $("#btn-collapse-all");
    const expandBtn = $("#btn-expand-all");
    if (collapseBtn) {
      collapseBtn.addEventListener("click", () => {
        if (SC.panels && SC.panels.collapseAll) SC.panels.collapseAll();
      });
    }
    if (expandBtn) {
      expandBtn.addEventListener("click", () => {
        if (SC.panels && SC.panels.expandAll) SC.panels.expandAll();
      });
    }
  }

  function applyPanelCollapse() {
    const workspace = $(".workspace");
    const left = $(".panel-left");
    const right = $(".panel-right");
    if (!workspace || !left || !right) return;

    const lc = !!SC.state.ui.leftCollapsed;
    const rc = !!SC.state.ui.rightCollapsed;

    workspace.classList.toggle("left-collapsed", lc);
    workspace.classList.toggle("right-collapsed", rc);
    left.classList.toggle("collapsed", lc);
    right.classList.toggle("collapsed", rc);

    $$('.panel-toggle[data-panel="left"]').forEach((b) => {
      b.title = lc ? "Развернуть панель" : "Свернуть панель";
    });
    $$('.panel-toggle[data-panel="right"]').forEach((b) => {
      b.title = rc ? "Развернуть панель" : "Свернуть панель";
    });
  }

  function bindPanelToggles() {
    $$(".panel-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const side = btn.dataset.panel;
        if (side === "left") SC.state.ui.leftCollapsed = !SC.state.ui.leftCollapsed;
        else if (side === "right") SC.state.ui.rightCollapsed = !SC.state.ui.rightCollapsed;
        applyPanelCollapse();
        if (SC.history) SC.history.scheduleSave();
      });
    });
  }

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

  function init() {
    SC.ui = { openModal, closeModal, showToast };

    SC.history.init();

    if (!SC.state.ui.selectedCategory && SC.data.elementCategories.length) {
      SC.state.ui.selectedCategory = SC.data.elementCategories[0].id;
    }

    const brandEl = document.getElementById("brand-project");
    if (brandEl) brandEl.textContent = SC.state.projectTitle;

    bindMenu();
    bindViewToggle();
    bindFreezeState();
    bindBgToggle();
    bindSearch();
    bindCollapseExpand();
    bindPanelToggles();
    applyPanelCollapse();
    bindKeyboardShortcuts();

    SC.panels.renderLeft();
    SC.panels.renderRight();
    SC.preview.render();

    console.log("StyleConst", SC.version, "initialized");
  }

  document.addEventListener("DOMContentLoaded", init);
})();