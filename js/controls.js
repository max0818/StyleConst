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

  // --- Datalist hints (A6) ---
  const datalistCache = {};

  function getOrCreateDatalist(propId, hints) {
    if (datalistCache[propId]) return datalistCache[propId].id;
    const dl = document.createElement("datalist");
    dl.id = "sc-hints-" + propId;
    hints.forEach((h) => {
      const opt = document.createElement("option");
      opt.value = h;
      dl.appendChild(opt);
    });
    document.body.appendChild(dl);
    datalistCache[propId] = { id: dl.id, el: dl };
    return dl.id;
  }

  // --- Autocomplete var(--user-variable-*) (A5) ---
  function attachVarAutocomplete(input) {
    let dropdown = null;
    let items = [];
    let selectedIndex = -1;

    function getMatchingVariables(query) {
      const vars = Object.keys(SC.state.variables || {});
      const q = query.toLowerCase();
      return vars
        .map((n) => "var(--user-variable-" + n + ")")
        .filter((v) => !q || v.toLowerCase().includes(q));
    }

    function close() {
      if (dropdown) { dropdown.remove(); dropdown = null; }
      items = [];
      selectedIndex = -1;
    }

    function highlight() {
      if (!dropdown) return;
      dropdown.querySelectorAll(".var-autocomplete-item").forEach((el, i) => {
        el.classList.toggle("active", i === selectedIndex);
      });
    }

    function insertValue(fullVal) {
      const m = input.value.match(/var\(([^)]*)$/);
      if (m) {
        const before = input.value.slice(0, m.index);
        input.value = before + fullVal;
      } else {
        input.value = fullVal;
      }
      input.dispatchEvent(new Event("input", { bubbles: true }));
      close();
    }

    function show(query) {
      const matches = getMatchingVariables(query);
      if (!matches.length) { close(); return; }

      close();
      dropdown = document.createElement("div");
      dropdown.className = "var-autocomplete";

      matches.forEach((m) => {
        const item = document.createElement("div");
        item.className = "var-autocomplete-item";
        item.textContent = m;
        item.addEventListener("mousedown", (e) => {
          e.preventDefault();
          insertValue(m);
        });
        dropdown.appendChild(item);
      });

      items = matches;
      selectedIndex = 0;

      const rect = input.getBoundingClientRect();
      dropdown.style.left = rect.left + "px";
      dropdown.style.top = (rect.bottom + 2) + "px";
      dropdown.style.minWidth = Math.max(rect.width, 200) + "px";
      document.body.appendChild(dropdown);
      highlight();
    }

    input.addEventListener("input", () => {
      const m = input.value.match(/var\(([^)]*)$/);
      if (m) show(m[1]);
      else close();
    });

    input.addEventListener("blur", () => {
      setTimeout(close, 150);
    });

    input.addEventListener("keydown", (e) => {
      if (!dropdown) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedIndex = Math.min(selectedIndex + 1, items.length - 1);
        highlight();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedIndex = Math.max(selectedIndex - 1, 0);
        highlight();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (items[selectedIndex]) insertValue(items[selectedIndex]);
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    });
  }

  function buildPropsForState(elId, stateName) {
    const stateObj = getStateObject(elId, stateName);
    const wrap = document.createElement("div");
    wrap.className = "props-groups";

    SC.data.propertyCategories.forEach((cat) => {
      if (cat.tableOnly && !isTableElement(elId)) return;

      const group = document.createElement("details");
      group.className = "prop-group";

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

        // A6: datalist hints
        if (prop.hints && prop.hints.length) {
          const dlId = getOrCreateDatalist(prop.id, prop.hints);
          input.setAttribute("list", dlId);
        }

        // A5: var autocomplete
        attachVarAutocomplete(input);

        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "btn-more";
        moreBtn.textContent = "…";
        moreBtn.title = "Открыть редактор значений";
        moreBtn.disabled = !enabled;
        moreBtn.addEventListener("click", () => {
          SC.valueModal.open({
            initialValue: input.value,
            prop: prop,
            type: prop.type,
            title: prop.css,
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
    isTableElement,
    attachVarAutocomplete
  };
})();