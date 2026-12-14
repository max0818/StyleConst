(function () {
  "use strict";
  const SC = window.StyleConst;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function escapeRegex(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function plural(n, one, few, many) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
  }

  function parseCss(text) {
    const cleaned = text.replace(/\/\*[\s\S]*?\*\//g, "");
    const rules = [];
    const re = /([^{}]+)\{([^{}]*)\}/g;
    let m;
    while ((m = re.exec(cleaned))) {
      const selector = m[1].trim();
      const body = m[2];
      const props = [];
      const decls = body.split(";").map((s) => s.trim()).filter(Boolean);
      for (const decl of decls) {
        const idx = decl.indexOf(":");
        if (idx === -1) continue;
        const prop = decl.slice(0, idx).trim();
        const value = decl.slice(idx + 1).trim();
        if (prop) props.push({ prop, value });
      }
      if (selector && props.length) rules.push({ selector, props });
    }
    return rules;
  }

  function getKnownProps() {
    const set = new Set();
    SC.data.propertyCategories.forEach((cat) => {
      cat.properties.forEach((p) => set.add(p.css));
    });
    return set;
  }

  function getKnownSuffixes() {
    const set = new Set();
    SC.data.elementCategories.forEach((cat) => {
      cat.elements.forEach((e) => set.add(e.suffix));
    });
    return set;
  }

  function validateRules(rules, currentTitle) {
    const errors = [];
    const knownProps = getKnownProps();
    const knownSuffixes = getKnownSuffixes();

    let foundPrefix = null;
    for (const rule of rules) {
      if (rule.selector === ":root") {
        for (const { prop, value } of rule.props) {
          if (prop === "--project-title") {
            const m = value.match(/^["'](.+)["']$/);
            if (m) foundPrefix = m[1];
            else errors.push(`Правило :root: --project-title должен быть строкой в кавычках (найдено: ${value})`);
          }
        }
      }
    }

    const effectivePrefix = foundPrefix || currentTitle;
    if (!/^[a-z][a-z0-9-]*$/.test(effectivePrefix)) {
      errors.push(`Некорректный префикс проекта: "${effectivePrefix}"`);
    }

    const prefixRe = new RegExp(
      `^\\.${escapeRegex(effectivePrefix)}-([a-z0-9-]+)(?::(hover|active|focus))?$`
    );

    for (const rule of rules) {
      if (rule.selector === ":root") {
        for (const { prop } of rule.props) {
          if (prop === "--project-title") continue;
          if (/^--user-variable-[a-zA-Z0-9_-]+$/.test(prop)) continue;
          errors.push(`Правило :root: недопустимая переменная "${prop}"`);
        }
        continue;
      }

      const m = rule.selector.match(prefixRe);
      if (!m) {
        errors.push(`Недопустимый селектор: "${rule.selector}"`);
        continue;
      }
      const suffix = m[1];
      if (!knownSuffixes.has(suffix)) {
        errors.push(`Неизвестный элемент в селекторе: "${rule.selector}"`);
        continue;
      }
      for (const { prop, value } of rule.props) {
        if (!knownProps.has(prop)) {
          errors.push(`Неизвестное свойство "${prop}" в "${rule.selector}"`);
        }
        if (!value) {
          errors.push(`Пустое значение для "${prop}" в "${rule.selector}"`);
        }
      }
    }

    return { errors, foundPrefix };
  }

  function applyImport(rules, foundPrefix) {
    SC.state.elements = {};
    SC.state.variables = {};
    SC.stateHelpers.initElementsState();

    if (foundPrefix) SC.state.projectTitle = foundPrefix;

    const prefix = SC.state.projectTitle;
    const prefixRe = new RegExp(
      `^\\.${escapeRegex(prefix)}-([a-z0-9-]+)(?::(hover|active|focus))?$`
    );

    for (const rule of rules) {
      if (rule.selector === ":root") {
        for (const { prop, value } of rule.props) {
          if (prop === "--project-title") continue;
          const m = prop.match(/^--user-variable-(.+)$/);
          if (m) SC.state.variables[m[1]] = { value };
        }
        continue;
      }

      const m = rule.selector.match(prefixRe);
      if (!m) continue;
      const suffix = m[1];
      const stateName = m[2] || "base";
      const el = SC.stateHelpers.getElementBySuffix(suffix);
      if (!el) continue;

      const elState = SC.stateHelpers.getElementState(el.id);
      if (stateName !== "base") elState.enabledStates[stateName] = true;
      if (!elState.states[stateName]) elState.states[stateName] = {};
      for (const { prop, value } of rule.props) {
        elState.states[stateName][prop] = { enabled: true, value };
      }
    }
  }

  function exportCss() {
    const css = SC.preview.buildCss();
    const blob = new Blob([css], { type: "text/css;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${SC.state.projectTitle}.css`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    SC.ui.showToast("Файл скачан", "success");
  }

  async function copyCss() {
    try {
      await navigator.clipboard.writeText(SC.preview.buildCss());
      SC.ui.showToast("CSS скопирован в буфер", "success");
    } catch (e) {
      SC.ui.showToast("Не удалось скопировать", "error");
    }
  }

  function triggerImport() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".css,text/css";
    input.addEventListener("change", () => {
      const file = input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => handleImportText(String(reader.result));
      reader.onerror = () => SC.ui.showToast("Ошибка чтения файла", "error");
      reader.readAsText(file);
    });
    input.click();
  }

  function handleImportText(text) {
    const rules = parseCss(text);
    if (rules.length === 0) {
      SC.ui.showToast("Файл не содержит CSS-правил", "error");
      return;
    }

    const { errors, foundPrefix } = validateRules(rules, SC.state.projectTitle);

    if (errors.length) {
      SC.ui.openModal({
        title: `Импорт отклонён: ${errors.length} ${plural(errors.length, "ошибка", "ошибки", "ошибок")}`,
        bodyHtml: `
          <p style="margin-top: 0; color: var(--muted);">Структура файла не соответствует StyleConst:</p>
          <ul style="margin: 0; padding-left: 20px; font-family: ui-monospace, monospace; font-size: 12px; line-height: 1.6;">
            ${errors.slice(0, 50).map((e) => `<li>${escapeHtml(e)}</li>`).join("")}
          </ul>
          ${errors.length > 50 ? `<p style="color: var(--muted);">…и ещё ${errors.length - 50}</p>` : ""}
        `
      });
      return;
    }

    if (!confirm("Импорт заменит текущие стили и переменные. Продолжить?")) return;

    if (SC.history && SC.history.forceHistorySnapshot) SC.history.forceHistorySnapshot();
    applyImport(rules, foundPrefix);
    if (SC.history) SC.history.scheduleCommit();

    if (SC.panels) { SC.panels.renderLeft(); SC.panels.renderRight(); }
    if (SC.preview && SC.preview.renderFull) SC.preview.renderFull();

    SC.ui.showToast("CSS импортирован", "success");
  }

  SC.fileIO = {
    exportCss,
    copyCss,
    triggerImport,
    handleImportText,
    parseCss,
    validateRules,
    applyImport
  };
})();