(function () {
  "use strict";
  const SC = window.StyleConst;

  const TABS = [
    { id: "color", title: "Цвет" },
    { id: "number", title: "Числовые" },
    { id: "background", title: "Фон" },
    { id: "shadow", title: "Тени" },
    { id: "border", title: "Рамка" },
    { id: "cursor", title: "Курсор" },
    { id: "align", title: "Выравнивание" },
    { id: "misc", title: "Разные" }
  ];

  const UNITS = ["px", "%", "rem", "em", "vh", "vw", "s", "ms", "deg", "fr"];

  function getTabsForType(type) {
    if (!type) return TABS;
    const found = TABS.filter((t) => t.id === type);
    return found.length ? found : TABS;
  }

  // --- A2: drag & drop ---
  function enableDragSort(list, onChange) {
    let dragItem = null;

    list.addEventListener("dragstart", (e) => {
      const handle = e.target.closest(".drag-handle");
      if (!handle) return;
      const item = handle.closest(".sortable-item");
      if (!item || !list.contains(item)) return;
      dragItem = item;
      item.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", "");
    });

    list.addEventListener("dragend", () => {
      if (dragItem) {
        dragItem.classList.remove("dragging");
        dragItem = null;
        onChange();
      }
    });

    list.addEventListener("dragover", (e) => {
      if (!dragItem) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      const target = e.target.closest(".sortable-item");
      if (!target || target === dragItem || !list.contains(target)) return;
      const rect = target.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      if (after) {
        if (target.nextSibling !== dragItem) list.insertBefore(dragItem, target.nextSibling);
      } else {
        if (target !== dragItem.nextSibling) list.insertBefore(dragItem, target);
      }
    });
  }

  function createDragHandle() {
    const h = document.createElement("span");
    h.className = "drag-handle";
    h.textContent = "⋮⋮";
    h.draggable = true;
    h.title = "Перетащите для изменения порядка";
    return h;
  }

  // --- Цвет ---
  function buildColorTab(initialValue) {
    const wrap = document.createElement("div");
    wrap.className = "value-modal-tab-content";
    wrap.dataset.tab = "color";
    wrap.innerHTML = `
      <div class="field-row">
        <label>Цвет</label>
        <input type="color" class="color-picker" value="#4f8cff">
        <input type="text" class="color-hex" value="#4f8cff" placeholder="#4f8cff">
      </div>
      <div class="field-row">
        <label>Формат</label>
        <select class="color-format">
          <option value="hex">hex</option>
          <option value="rgb">rgb</option>
          <option value="rgba">rgba</option>
          <option value="hsl">hsl</option>
          <option value="hsla">hsla</option>
        </select>
      </div>
    `;

    const picker = wrap.querySelector(".color-picker");
    const hexInput = wrap.querySelector(".color-hex");
    const formatSel = wrap.querySelector(".color-format");
    let updateResult = () => {};

    function hexToRgb(hex) {
      const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
      if (!m) return null;
      return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    }
    function rgbToHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h, s, l = (max + min) / 2;
      if (max === min) { h = s = 0; }
      else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
    }

    function getValue() {
      const hex = hexInput.value.trim();
      const fmt = formatSel.value;
      if (fmt === "hex") return hex;
      const rgb = hexToRgb(hex);
      if (!rgb) return hex;
      if (fmt === "rgb") return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      if (fmt === "rgba") return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 1)`;
      const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
      if (fmt === "hsl") return `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`;
      if (fmt === "hsla") return `hsla(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%, 1)`;
      return hex;
    }

    picker.addEventListener("input", () => {
      hexInput.value = picker.value;
      updateResult();
    });
    hexInput.addEventListener("input", () => {
      if (/^#[0-9a-fA-F]{6}$/.test(hexInput.value.trim())) picker.value = hexInput.value.trim();
      updateResult();
    });
    formatSel.addEventListener("change", () => updateResult());

    if (initialValue && /^#[0-9a-fA-F]{6}$/.test(initialValue.trim())) {
      picker.value = initialValue.trim();
      hexInput.value = initialValue.trim();
    }

    return {
      el: wrap, getValue,
      getPreview: () => ({ style: { background: hexInput.value || "#4f8cff" } }),
      setOnUpdate: (fn) => { updateResult = fn; }
    };
  }

  // --- Числовые ---
  function buildNumberTab(initialValue, prop) {
    const wrap = document.createElement("div");
    wrap.className = "value-modal-tab-content";
    wrap.dataset.tab = "number";
    wrap.innerHTML = `
      <div class="sortable-list"></div>
      <button type="button" class="btn-secondary add-item">+ Добавить значение</button>
    `;
    const list = wrap.querySelector(".sortable-list");
    const addBtn = wrap.querySelector(".add-item");
    let updateResult = () => {};

    const units = (prop && Array.isArray(prop.units))
      ? (prop.units.length ? prop.units : [""])
      : UNITS;

    const defaultUnit = units.includes("px") ? "px" : (units[0] || "");

    enableDragSort(list, () => updateResult());

    function addItem(value, unit) {
      const item = document.createElement("div");
      item.className = "sortable-item";

      item.appendChild(createDragHandle());

      const valInput = document.createElement("input");
      valInput.type = "text";
      valInput.placeholder = "10";
      valInput.value = value != null ? value : "";
      valInput.style.width = "90px";

      const unitSel = document.createElement("select");
      units.forEach((u) => {
        const opt = document.createElement("option");
        opt.value = u;
        opt.textContent = u || "(без единицы)";
        unitSel.appendChild(opt);
      });
      unitSel.value = (unit != null && units.includes(unit)) ? unit : defaultUnit;

      const actions = document.createElement("div");
      actions.className = "item-actions";

      const up = document.createElement("button");
      up.type = "button"; up.textContent = "↑"; up.title = "Вверх";
      up.addEventListener("click", () => {
        if (item.previousElementSibling) {
          list.insertBefore(item, item.previousElementSibling);
          updateResult();
        }
      });

      const down = document.createElement("button");
      down.type = "button"; down.textContent = "↓"; down.title = "Вниз";
      down.addEventListener("click", () => {
        if (item.nextElementSibling) {
          list.insertBefore(item.nextElementSibling, item);
          updateResult();
        }
      });

      const del = document.createElement("button");
      del.type = "button"; del.textContent = "×"; del.title = "Удалить";
      del.addEventListener("click", () => { item.remove(); updateResult(); });

      actions.appendChild(up);
      actions.appendChild(down);
      actions.appendChild(del);

      valInput.addEventListener("input", () => updateResult());
      unitSel.addEventListener("change", () => updateResult());

      item.appendChild(valInput);
      item.appendChild(unitSel);
      item.appendChild(actions);
      list.appendChild(item);
      updateResult();
    }

    addBtn.addEventListener("click", () => addItem("", defaultUnit));

    function getValue() {
      const parts = [];
      list.querySelectorAll(".sortable-item").forEach((item) => {
        const v = item.querySelector("input").value.trim();
        const u = item.querySelector("select").value;
        if (v) parts.push(v + u);
      });
      return parts.join(" ");
    }

    if (initialValue) {
      initialValue.trim().split(/\s+/).forEach((p) => {
        const m = p.match(/^(-?\d*\.?\d+)([a-z%]*)$/i);
        if (m) {
          const u = m[2] || "";
          addItem(m[1], units.includes(u) ? u : defaultUnit);
        } else {
          addItem(p, defaultUnit);
        }
      });
    }

    return {
      el: wrap, getValue,
      setOnUpdate: (fn) => { updateResult = fn; }
    };
  }

  // --- Фон ---
  function buildBackgroundTab(initialValue) {
    const wrap = document.createElement("div");
    wrap.className = "value-modal-tab-content";
    wrap.dataset.tab = "background";
    wrap.innerHTML = `
      <div class="sortable-list"></div>
      <button type="button" class="btn-secondary add-layer">+ Добавить слой</button>
    `;
    const list = wrap.querySelector(".sortable-list");
    const addBtn = wrap.querySelector(".add-layer");
    let updateResult = () => {};

    enableDragSort(list, () => updateResult());

    function addLayer(type, value) {
      const item = document.createElement("div");
      item.className = "sortable-item";

      item.appendChild(createDragHandle());

      const typeSel = document.createElement("select");
      ["color", "url", "linear-gradient", "radial-gradient"].forEach((t) => {
        const opt = document.createElement("option");
        opt.value = t; opt.textContent = t;
        typeSel.appendChild(opt);
      });
      typeSel.value = type || "color";

      const mainInput = document.createElement("input");
      mainInput.type = "text";
      mainInput.placeholder = "#4f8cff";
      mainInput.value = value || "";
      mainInput.style.flex = "1 1 0";

      const actions = document.createElement("div");
      actions.className = "item-actions";
      const del = document.createElement("button");
      del.type = "button"; del.textContent = "×";
      del.addEventListener("click", () => { item.remove(); updateResult(); });
      actions.appendChild(del);

      typeSel.addEventListener("change", () => {
        if (typeSel.value === "url") mainInput.placeholder = "https://…";
        else if (typeSel.value.includes("gradient")) mainInput.placeholder = "#fff, #000";
        else mainInput.placeholder = "#4f8cff";
        updateResult();
      });
      mainInput.addEventListener("input", () => updateResult());

      item.appendChild(typeSel);
      item.appendChild(mainInput);
      item.appendChild(actions);
      list.appendChild(item);
      updateResult();
    }

    addBtn.addEventListener("click", () => addLayer("color", ""));

    function getValue() {
      const parts = [];
      list.querySelectorAll(".sortable-item").forEach((item) => {
        const type = item.querySelector("select").value;
        const val = item.querySelector("input").value.trim();
        if (!val) return;
        if (type === "color") parts.push(val);
        else if (type === "url") parts.push(val.startsWith("url(") ? val : `url(${val})`);
        else parts.push(`${type}(${val})`);
      });
      return parts.join(", ");
    }

    if (initialValue) addLayer("color", initialValue);

    return {
      el: wrap, getValue,
      getPreview: () => ({ style: { background: getValue() || "#4f8cff" } }),
      setOnUpdate: (fn) => { updateResult = fn; }
    };
  }

  // --- Тени ---
  function buildShadowTab(initialValue) {
    const wrap = document.createElement("div");
    wrap.className = "value-modal-tab-content";
    wrap.dataset.tab = "shadow";
    wrap.innerHTML = `
      <div class="sortable-list"></div>
      <button type="button" class="btn-secondary add-shadow">+ Добавить тень</button>
    `;
    const list = wrap.querySelector(".sortable-list");
    const addBtn = wrap.querySelector(".add-shadow");
    let updateResult = () => {};

    enableDragSort(list, () => updateResult());

    function addShadow(data) {
      data = data || {};
      const item = document.createElement("div");
      item.className = "sortable-item";
      item.style.flexWrap = "wrap";
      item.style.alignItems = "center";

      item.appendChild(createDragHandle());

      const inputs = {};
      [["x", "0"], ["y", "0"], ["blur", "0"], ["spread", "0"]].forEach(([key, ph]) => {
        const inp = document.createElement("input");
        inp.type = "text";
        inp.placeholder = ph;
        inp.value = data[key] || "";
        inp.style.width = "50px";
        inp.title = key;
        inp.addEventListener("input", () => updateResult());
        inputs[key] = inp;
        item.appendChild(inp);
      });

      const colorWrap = document.createElement("span");
      colorWrap.style.cssText = "display:inline-flex;gap:4px;align-items:center;";
      const colorPick = document.createElement("input");
      colorPick.type = "color";
      colorPick.value = "#000000";
      colorPick.style.cssText = "width:26px;height:22px;padding:0;border:1px solid var(--border);background:transparent;border-radius:3px;cursor:pointer;";
      const colorInp = document.createElement("input");
      colorInp.type = "text";
      colorInp.placeholder = "#000";
      colorInp.value = data.color || "#000000";
      colorInp.style.width = "70px";

      colorPick.addEventListener("input", () => { colorInp.value = colorPick.value; updateResult(); });
      colorInp.addEventListener("input", () => {
        if (/^#[0-9a-fA-F]{6}$/.test(colorInp.value.trim())) colorPick.value = colorInp.value.trim();
        updateResult();
      });
      colorWrap.appendChild(colorPick);
      colorWrap.appendChild(colorInp);
      item.appendChild(colorWrap);

      const insetLabel = document.createElement("label");
      insetLabel.style.cssText = "display:flex;align-items:center;gap:4px;font-size:11px;color:var(--muted);";
      const insetCb = document.createElement("input");
      insetCb.type = "checkbox";
      insetCb.checked = !!data.inset;
      insetCb.addEventListener("change", () => updateResult());
      insetLabel.appendChild(insetCb);
      insetLabel.appendChild(document.createTextNode("inset"));
      item.appendChild(insetLabel);

      const del = document.createElement("button");
      del.type = "button"; del.className = "btn-remove"; del.textContent = "×";
      del.addEventListener("click", () => { item.remove(); updateResult(); });
      item.appendChild(del);

      item._getData = () => ({
        x: inputs.x.value.trim() || "0",
        y: inputs.y.value.trim() || "0",
        blur: inputs.blur.value.trim() || "0",
        spread: inputs.spread.value.trim() || "0",
        color: colorInp.value.trim() || "#000000",
        inset: insetCb.checked
      });

      list.appendChild(item);
      updateResult();
    }

    addBtn.addEventListener("click", () => addShadow());

    function getValue() {
      const parts = [];
      list.querySelectorAll(".sortable-item").forEach((item) => {
        const d = item._getData();
        const px = (v) => /^-?\d*\.?\d+$/.test(v) ? v + "px" : v;
        parts.push(`${d.inset ? "inset " : ""}${px(d.x)} ${px(d.y)} ${px(d.blur)} ${px(d.spread)} ${d.color}`);
      });
      return parts.join(", ");
    }

    if (initialValue && initialValue !== "none") addShadow();

    return {
      el: wrap, getValue,
      getPreview: () => ({ style: { boxShadow: getValue() || "none", background: "#ffffff" } }),
      setOnUpdate: (fn) => { updateResult = fn; }
    };
  }

  // --- Рамка ---
  function buildBorderTab(initialValue) {
    const wrap = document.createElement("div");
    wrap.className = "value-modal-tab-content";
    wrap.dataset.tab = "border";
    wrap.innerHTML = `
      <div class="field-row">
        <label>Ширина</label>
        <input type="text" class="border-width" placeholder="1" value="1">
        <select class="border-width-unit">
          <option value="px">px</option>
          <option value="rem">rem</option>
          <option value="em">em</option>
        </select>
      </div>
      <div class="field-row">
        <label>Стиль</label>
        <select class="border-style">
          <option value="solid">solid</option>
          <option value="dashed">dashed</option>
          <option value="dotted">dotted</option>
          <option value="double">double</option>
          <option value="none">none</option>
        </select>
      </div>
      <div class="field-row">
        <label>Цвет</label>
        <input type="color" class="border-color" value="#000000">
        <input type="text" class="border-color-hex" value="#000000">
      </div>
    `;
    const widthInp = wrap.querySelector(".border-width");
    const widthUnit = wrap.querySelector(".border-width-unit");
    const styleSel = wrap.querySelector(".border-style");
    const colorPick = wrap.querySelector(".border-color");
    const colorHex = wrap.querySelector(".border-color-hex");
    let updateResult = () => {};

    widthInp.addEventListener("input", () => updateResult());
    widthUnit.addEventListener("change", () => updateResult());
    styleSel.addEventListener("change", () => updateResult());
    colorPick.addEventListener("input", () => { colorHex.value = colorPick.value; updateResult(); });
    colorHex.addEventListener("input", () => {
      if (/^#[0-9a-fA-F]{6}$/.test(colorHex.value.trim())) colorPick.value = colorHex.value.trim();
      updateResult();
    });

    function getValue() {
      const w = widthInp.value.trim();
      const wu = widthUnit.value;
      const widthVal = /^-?\d*\.?\d+$/.test(w) ? w + wu : w;
      return `${widthVal} ${styleSel.value} ${colorHex.value.trim()}`;
    }

    return {
      el: wrap, getValue,
      getPreview: () => ({ style: { border: getValue() } }),
      setOnUpdate: (fn) => { updateResult = fn; }
    };
  }

  function buildCursorTab(initialValue) {
    const wrap = document.createElement("div");
    wrap.className = "value-modal-tab-content";
    wrap.dataset.tab = "cursor";
    wrap.innerHTML = `
      <div class="field-row">
        <label>Курсор</label>
        <select class="cursor-select">
          <option value="auto">auto</option>
          <option value="default">default</option>
          <option value="pointer">pointer</option>
          <option value="text">text</option>
          <option value="move">move</option>
          <option value="not-allowed">not-allowed</option>
          <option value="grab">grab</option>
          <option value="crosshair">crosshair</option>
          <option value="wait">wait</option>
          <option value="help">help</option>
        </select>
      </div>
    `;
    const sel = wrap.querySelector(".cursor-select");
    let updateResult = () => {};
    sel.addEventListener("change", () => updateResult());
    if (initialValue) sel.value = initialValue;
    return {
      el: wrap,
      getValue: () => sel.value,
      getPreview: () => ({ style: { cursor: sel.value }, text: sel.value }),
      setOnUpdate: (fn) => { updateResult = fn; }
    };
  }

  function buildAlignTab(initialValue) {
    const wrap = document.createElement("div");
    wrap.className = "value-modal-tab-content";
    wrap.dataset.tab = "align";
    wrap.innerHTML = `
      <div class="field-row">
        <label>Значение</label>
        <select class="align-select">
          <option value="left">left</option>
          <option value="center">center</option>
          <option value="right">right</option>
          <option value="justify">justify</option>
          <option value="start">start</option>
          <option value="end">end</option>
          <option value="baseline">baseline</option>
          <option value="stretch">stretch</option>
          <option value="flex-start">flex-start</option>
          <option value="flex-end">flex-end</option>
        </select>
      </div>
    `;
    const sel = wrap.querySelector(".align-select");
    let updateResult = () => {};
    sel.addEventListener("change", () => updateResult());
    if (initialValue) sel.value = initialValue;
    return {
      el: wrap,
      getValue: () => sel.value,
      getPreview: () => ({ style: { textAlign: sel.value }, className: "preview-text", text: "Пример текста для выравнивания" }),
      setOnUpdate: (fn) => { updateResult = fn; }
    };
  }

  // --- Разные (улучшенная) ---
  function buildMiscTab(initialValue, prop) {
    const wrap = document.createElement("div");
    wrap.className = "value-modal-tab-content";
    wrap.dataset.tab = "misc";
    wrap.innerHTML = `
      <div class="field-row">
        <label>Значение</label>
        <input type="text" class="misc-input" placeholder="inherit">
      </div>
      <div class="misc-quick"></div>
    `;
    const input = wrap.querySelector(".misc-input");
    const quick = wrap.querySelector(".misc-quick");
    input.value = initialValue || "";

    if (prop && prop.hints && prop.hints.length) {
      const dlId = "sc-misc-hints-" + (prop.id || "x");
      if (!document.getElementById(dlId)) {
        const dl = document.createElement("datalist");
        dl.id = dlId;
        prop.hints.forEach((h) => {
          const opt = document.createElement("option");
          opt.value = h;
          dl.appendChild(opt);
        });
        document.body.appendChild(dl);
      }
      input.setAttribute("list", dlId);
    }

    quick.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:8px;";
    ["inherit", "initial", "unset", "revert", "none", "auto"].forEach((v) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-secondary";
      btn.textContent = v;
      btn.style.cssText = "padding:2px 8px;font-size:11px;";
      btn.addEventListener("click", () => {
        input.value = v;
        updateResult();
      });
      quick.appendChild(btn);
    });

    let updateResult = () => {};
    input.addEventListener("input", () => updateResult());

    return {
      el: wrap,
      getValue: () => input.value.trim(),
      getPreview: () => ({ text: input.value.trim() || "—", className: "preview-text" }),
      setOnUpdate: (fn) => { updateResult = fn; }
    };
  }

  function openValueModal({ initialValue, onApply, title, onClose, type, prop }) {
    const tabs = getTabsForType(type);

    const bodyHtml = `
      <div class="value-modal-tabs" ${tabs.length <= 1 ? "hidden" : ""}></div>
      <div class="value-modal-content"></div>
      <div class="value-modal-preview-wrap">
        <span class="value-modal-preview-label">Превью</span>
        <div class="value-modal-preview-box" id="value-preview-box"></div>
      </div>
      <div class="value-modal-footer">
        <input type="text" class="value-modal-result" readonly placeholder="Результат">
        <button type="button" class="btn-primary apply-btn">Применить</button>
      </div>
    `;
    SC.ui.openModal({ title: title || "Выбор значения", bodyHtml, onClose });

    const root = document.getElementById("modal-root");
    const modal = root.querySelector(".modal");
    modal.classList.add("value-modal");

    const tabsEl = modal.querySelector(".value-modal-tabs");
    const contentEl = modal.querySelector(".value-modal-content");
    const resultInput = modal.querySelector(".value-modal-result");
    const applyBtn = modal.querySelector(".apply-btn");
    const previewBox = modal.querySelector("#value-preview-box");
    const previewWrap = modal.querySelector(".value-modal-preview-wrap");

    const tabBuilders = {
      color: buildColorTab,
      number: buildNumberTab,
      background: buildBackgroundTab,
      shadow: buildShadowTab,
      border: buildBorderTab,
      cursor: buildCursorTab,
      align: buildAlignTab,
      misc: buildMiscTab
    };

    const instances = {};
    tabs.forEach((tab) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "value-modal-tab";
      btn.dataset.tab = tab.id;
      btn.textContent = tab.title;
      btn.addEventListener("click", () => switchTab(tab.id));
      tabsEl.appendChild(btn);

      const inst = tabBuilders[tab.id](initialValue, prop);
      inst.setOnUpdate(() => updateResult());
      instances[tab.id] = inst;
      contentEl.appendChild(inst.el);
    });

    let activeTab = tabs[0].id;

    function updatePreview(val) {
      previewBox.removeAttribute("style");
      previewBox.className = "value-modal-preview-box";
      previewBox.textContent = "";

      if (!val || !val.trim()) {
        previewBox.classList.add("preview-empty");
        return;
      }

      const inst = instances[activeTab];
      if (!inst || !inst.getPreview) return;
      const preview = inst.getPreview();
      if (!preview) return;

      if (preview.className) previewBox.classList.add(preview.className);
      if (preview.style) Object.assign(previewBox.style, preview.style);
      if (preview.text) previewBox.textContent = preview.text;
    }

    function updateResult() {
      const inst = instances[activeTab];
      if (!inst) return;
      const val = inst.getValue();
      resultInput.value = val;
      const hasPreview = typeof inst.getPreview === "function";
      if (previewWrap) previewWrap.hidden = !hasPreview;
      updatePreview(val);
    }

    function switchTab(id) {
      activeTab = id;
      tabsEl.querySelectorAll(".value-modal-tab").forEach((b) =>
        b.classList.toggle("active", b.dataset.tab === id));
      contentEl.querySelectorAll(".value-modal-tab-content").forEach((c) =>
        c.classList.toggle("active", c.dataset.tab === id));
      updateResult();
    }

    applyBtn.addEventListener("click", () => {
      const val = resultInput.value;
      if (onApply) onApply(val);
      SC.ui.closeModal();
    });

    switchTab(activeTab);
  }

  SC.valueModal = { open: openValueModal };
})();