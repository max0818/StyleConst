(function () {
  "use strict";
  const SC = window.StyleConst;

  const TABLE_ELEMENT_IDS = new Set([
    "table", "caption", "thead", "tbody", "tfoot", "tr", "th", "td"
  ]);

  function isTableElement(elId) {
    return TABLE_ELEMENT_IDS.has(elId);
  }

  function getStateObject(elId, stateName) {
    const elState = SC.stateHelpers.getElementState(elId);
    if (!elState.states[stateName]) elState.states[stateName] = {};
    return elState.states[stateName];
  }

  function buildPropsForState(elId, stateName) {
    const stateObj = getStateObject(elId, stateName);
    const wrap = document.createElement("div");
    wrap.className = "props-groups";

    SC.data.propertyCategories.forEach((cat) => {
      if (cat.tableOnly && !isTableElement(elId)) return;

      const group = document.createElement("details");
      group.className = "prop-group";
      group.open = true;

      const summary = document.createElement("summary");
      summary.className = "prop-group-summary";
      summary.textContent = cat.title;
      group.appendChild(summary);

      const list = document.createElement("div");
      list.className = "prop-list";

      cat.properties.forEach((prop) => {
        const rec = stateObj[prop.css] || null;
        const enabled = !!(rec && rec.enabled);
        const value = rec ? rec.value : "";

        const row = document.createElement("div");
        row.className = "prop-row";
        if (enabled) row.classList.add("enabled");

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "prop-enabled";
        cb.checked = enabled;
        cb.dataset.css = prop.css;

        const name = document.createElement("label");
        name.className = "prop-name";
        name.textContent = prop.css;
        name.title = prop.css;

        const valueWrap = document.createElement("div");
        valueWrap.className = "prop-value-wrap";

        const input = document.createElement("input");
        input.type = "text";
        input.className = "prop-value";
        input.placeholder = prop.defaultValue || "";
        input.value = value;
        input.disabled = !enabled;
        input.dataset.css = prop.css;

        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "btn-more";
        moreBtn.textContent = "…";
        moreBtn.title = "Открыть редактор значений";
        moreBtn.disabled = !enabled;
        moreBtn.addEventListener("click", () => {
          SC.valueModal.open({
            initialValue: input.value,
            onApply: (val) => {
              input.value = val;
              stateObj[prop.css] = { enabled: true, value: val };
              if (SC.notifyChange) SC.notifyChange();
            }
          });
        });

        valueWrap.appendChild(input);
        valueWrap.appendChild(moreBtn);

        cb.addEventListener("change", () => {
          const cur = stateObj[prop.css] || {};
          const newRec = { enabled: cb.checked, value: cur.value || "" };
          if (cb.checked && !newRec.value) {
            newRec.value = prop.defaultValue || "";
          }
          stateObj[prop.css] = newRec;
          input.disabled = !cb.checked;
		  moreBtn.disabled = !cb.checked;
          if (cb.checked) input.value = newRec.value;
          row.classList.toggle("enabled", cb.checked);
          if (SC.notifyChange) SC.notifyChange();
        });

        input.addEventListener("input", () => {
          stateObj[prop.css] = { enabled: true, value: input.value };
          if (SC.notifyChange) SC.notifyChange();
        });

        row.appendChild(cb);
        row.appendChild(name);
        row.appendChild(valueWrap);
        list.appendChild(row);
      });

      group.appendChild(list);
      wrap.appendChild(group);
    });

    return wrap;
  }

  SC.controls = {
    buildPropsForState,
    isTableElement
  };
})();