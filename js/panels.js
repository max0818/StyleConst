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
      });
      container.appendChild(btn);
    });
  }

  function renderRightPanel() {
    const container = document.getElementById("property-list");
    if (!container) return;
    container.innerHTML = "";

    if (!SC.state.ui.selectedCategory) {
      container.innerHTML = `<div class="empty">Выберите категорию слева</div>`;
      return;
    }

    const cat = SC.stateHelpers.getCategoryById(SC.state.ui.selectedCategory);
    if (!cat) return;

    const prefix = SC.stateHelpers.getPrefix();

    cat.elements.forEach((el, idx) => {
      const elState = SC.stateHelpers.getElementState(el.id);
      const selector = `.${prefix}-${el.suffix}`;

      const elDetails = document.createElement("details");
      elDetails.className = "element-details";
      elDetails.dataset.elementId = el.id;
      elDetails.open = idx === 0;

      const summary = document.createElement("summary");
      summary.className = "element-summary";
      summary.innerHTML = `
        <span class="element-label">${escapeHtml(el.label)}</span>
        <code class="element-selector">${escapeHtml(selector)}</code>
      `;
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
            if (SC.preview && SC.preview.scheduleRender) SC.preview.scheduleRender();
          });
        }

        statesWrap.appendChild(stateDetails);
      });

      elDetails.appendChild(statesWrap);
      container.appendChild(elDetails);
    });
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

  SC.panels = {
    renderLeft: renderLeftPanel,
    renderRight: renderRightPanel,
    focusElement
  };
})();