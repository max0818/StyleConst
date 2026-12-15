(function () {
  "use strict";
  const SC = window.StyleConst;

  const PSEUDO_STATES = [
    { id: "base", label: "по умолчанию", checkbox: false },
    { id: "hover", label: ":hover", checkbox: true },
    { id: "active", label: ":active", checkbox: true },
    { id: "focus", label: ":focus", checkbox: true }
  ];

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  // --- B11: поиск ---
  function applyLeftSearch(query) {
    const q = (query || "").toLowerCase().trim();
    const container = document.getElementById("element-tree");
    if (!container) return;
    container.querySelectorAll(".category-item").forEach((btn) => {
      const cat = SC.data.elementCategories.find((c) => c.id === btn.dataset.categoryId);
      if (!cat) return;
      const titleMatch = !q || cat.title.toLowerCase().includes(q);
      const elementMatch = q && cat.elements.some((el) =>
        el.label.toLowerCase().includes(q) || el.suffix.toLowerCase().includes(q)
      );
      btn.hidden = !(titleMatch || elementMatch);
    });
  }

  function applyRightSearch(query) {
    const q = (query || "").toLowerCase().trim();
    const container = document.getElementById("property-list");
    if (!container) return;

    container.querySelectorAll(".element-details").forEach((elDetails) => {
      const elId = elDetails.dataset.elementId;
      const el = SC.stateHelpers.getElementById(elId);
      if (!el) return;

      const elMatch = !q ||
        el.label.toLowerCase().includes(q) ||
        el.suffix.toLowerCase().includes(q);

      elDetails.querySelectorAll(".prop-row").forEach((row) => {
        const nameEl = row.querySelector(".prop-name");
        const propName = nameEl ? nameEl.textContent.toLowerCase() : "";
        row.hidden = !(elMatch || propName.includes(q));
      });

      elDetails.querySelectorAll(".prop-group").forEach((group) => {
        const visibleRows = group.querySelectorAll(".prop-row:not([hidden])").length;
        group.hidden = visibleRows === 0;
      });

      const hasVisibleProps = elDetails.querySelectorAll(".prop-row:not([hidden])").length > 0;
      elDetails.hidden = !elMatch && !hasVisibleProps;

      if (q && hasVisibleProps && !elDetails.open) {
        elDetails.open = true;
      }
    });
  }

  // --- Левая панель ---
  function renderLeftPanel() {
    const container = document.getElementById("element-tree");
    if (!container) return;
    container.innerHTML = "";

    SC.data.elementCategories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "category-item";
      btn.dataset.categoryId = cat.id;
      btn.innerHTML = `
        <span class="category-name">${escapeHtml(cat.title)}</span>
        <span class="category-count">${cat.elements.length}</span>
      `;
      if (SC.state.ui.selectedCategory === cat.id) btn.classList.add("active");
      btn.addEventListener("click", () => {
        SC.state.ui.selectedCategory = cat.id;
        renderLeftPanel();
        renderRightPanel();
        if (SC.preview && SC.preview.scrollToCategory) {
          SC.preview.scrollToCategory(cat.id);
        }
      });
      container.appendChild(btn);
    });

    applyLeftSearch(SC.state.ui.leftSearch || "");
  }

  // --- B10: копирование правила ---
  function copyElementRule(elId, elLabel) {
    const css = SC.preview.getElementCss(elId);
    if (!css) {
      if (SC.ui) SC.ui.showToast("Правило пусто — скопировать нечего", "info");
      return;
    }
    navigator.clipboard.writeText(css).then(() => {
      if (SC.ui) SC.ui.showToast("Правило скопировано: " + elLabel, "success");
    }).catch(() => {
      if (SC.ui) SC.ui.showToast("Не удалось скопировать", "error");
    });
  }

  // --- A7: сброс ---
  function resetElement(elId, elLabel) {
    if (!confirm(`Сбросить все стили элемента «${elLabel}»?`)) return;
    const elState = SC.stateHelpers.getElementState(elId);
    elState.enabledStates = { hover: false, active: false, focus: false };
    elState.states = { base: {}, hover: {}, active: {}, focus: {} };
    if (SC.notifyChange) SC.notifyChange();
    renderRightPanel();
  }

  function resetState(elId, stateName, elLabel) {
    if (!confirm(`Сбросить стили состояния «${stateName}» у элемента «${elLabel}»?`)) return;
    const elState = SC.stateHelpers.getElementState(elId);
    elState.states[stateName] = {};
    if (stateName !== "base") elState.enabledStates[stateName] = false;
    if (SC.notifyChange) SC.notifyChange();
    renderRightPanel();
  }

  // --- Правая панель ---
  function renderRightPanel() {
    const container = document.getElementById("property-list");
    if (!container) return;

    // Сохраняем открытые элементы
    const openIds = new Set();
    container.querySelectorAll(".element-details[open]").forEach((d) => {
      openIds.add(d.dataset.elementId);
    });

    container.innerHTML = "";

    if (!SC.state.ui.selectedCategory) {
      container.innerHTML = `<div class="empty">Выберите категорию слева</div>`;
      return;
    }

    const cat = SC.stateHelpers.getCategoryById(SC.state.ui.selectedCategory);
    if (!cat) return;

    const hasMatchingOpen = cat.elements.some((el) => openIds.has(el.id));
    const shouldOpenFirst = !hasMatchingOpen;

    const prefix = SC.stateHelpers.getPrefix();

    cat.elements.forEach((el, idx) => {
      const elState = SC.stateHelpers.getElementState(el.id);
      const selector = `.${prefix}-${el.suffix}`;

      const elDetails = document.createElement("details");
      elDetails.className = "element-details";
      elDetails.dataset.elementId = el.id;
      elDetails.open = openIds.has(el.id) || (shouldOpenFirst && idx === 0);

      const summary = document.createElement("summary");
      summary.className = "element-summary";
      summary.innerHTML = `
        <span class="element-label">${escapeHtml(el.label)}</span>
        <code class="element-selector">${escapeHtml(selector)}</code>
      `;

      // B10: копировать правило
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "element-copy";
      copyBtn.title = "Копировать правило";
      copyBtn.textContent = "⧉";
      copyBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        copyElementRule(el.id, el.label);
      });
      summary.appendChild(copyBtn);

      // A7: сбросить элемент
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "element-reset";
      resetBtn.title = "Сбросить элемент";
      resetBtn.textContent = "×";
      resetBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        resetElement(el.id, el.label);
      });
      summary.appendChild(resetBtn);

      elDetails.appendChild(summary);

      const statesWrap = document.createElement("div");
      statesWrap.className = "element-states";

      PSEUDO_STATES.forEach((ps) => {
        const stateDetails = document.createElement("details");
        stateDetails.className = "state-details";
        stateDetails.dataset.state = ps.id;
        if (ps.id === "base") stateDetails.open = true;

        const isEnabled = ps.checkbox ? !!elState.enabledStates[ps.id] : true;

        const stateSummary = document.createElement("summary");
        stateSummary.className = "state-summary";
        stateSummary.innerHTML = `
          ${ps.checkbox ? `<input type="checkbox" class="state-checkbox" data-state="${ps.id}" ${isEnabled ? "checked" : ""}>` : ""}
          <span class="state-label">${escapeHtml(ps.label)}</span>
        `;

        // A7: сбросить состояние
        const stateResetBtn = document.createElement("button");
        stateResetBtn.type = "button";
        stateResetBtn.className = "state-reset";
        stateResetBtn.title = "Сбросить состояние";
        stateResetBtn.textContent = "×";
        stateResetBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          resetState(el.id, ps.id, el.label);
        });
        stateSummary.appendChild(stateResetBtn);

        stateDetails.appendChild(stateSummary);

        const propsContainer = document.createElement("div");
        propsContainer.className = "state-properties";
        propsContainer.dataset.elementId = el.id;
        propsContainer.dataset.state = ps.id;
        stateDetails.appendChild(propsContainer);

        if (ps.id === "base") {
          propsContainer.appendChild(SC.controls.buildPropsForState(el.id, "base"));
        } else if (elState.enabledStates[ps.id]) {
          propsContainer.appendChild(SC.controls.buildPropsForState(el.id, ps.id));
        }

        if (ps.checkbox) {
          const cb = stateSummary.querySelector("input.state-checkbox");
          cb.addEventListener("click", (e) => e.stopPropagation());
          cb.addEventListener("change", () => {
            elState.enabledStates[ps.id] = cb.checked;
            if (cb.checked) {
              stateDetails.open = true;
              propsContainer.innerHTML = "";
              propsContainer.appendChild(SC.controls.buildPropsForState(el.id, ps.id));
            } else {
              propsContainer.innerHTML = "";
            }
            if (SC.notifyChange) SC.notifyChange();
          });
        }

        statesWrap.appendChild(stateDetails);
      });

      elDetails.appendChild(statesWrap);
      container.appendChild(elDetails);
    });

    applyRightSearch(SC.state.ui.rightSearch || "");
  }

  function focusElement(elId) {
    const el = SC.stateHelpers.getElementById(elId);
    if (!el) return;
    const cat = SC.stateHelpers.getCategoryByElementId(elId);
    if (!cat) return;

    if (SC.state.ui.selectedCategory !== cat.id) {
      SC.state.ui.selectedCategory = cat.id;
      renderLeftPanel();
      renderRightPanel();
    }

    const detail = document.querySelector(`.element-details[data-element-id="${elId}"]`);
    if (detail) {
      detail.open = true;
      detail.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // B12: свернуть/развернуть всё
  function collapseAll() {
    document.querySelectorAll("#property-list details").forEach((d) => { d.open = false; });
  }
  function expandAll() {
    document.querySelectorAll("#property-list details").forEach((d) => { d.open = true; });
  }

  SC.panels = {
    renderLeft: renderLeftPanel,
    renderRight: renderRightPanel,
    focusElement,
    applyLeftSearch,
    applyRightSearch,
    collapseAll,
    expandAll
  };
})();