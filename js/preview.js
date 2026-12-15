(function () {
  "use strict";
  const SC = window.StyleConst;

  const BASE_STYLES = `
    html, body {
      margin: 0; padding: 0;
      background: #ffffff; color: #111111;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      font-size: 16px; line-height: 1.5;
    }
    body { padding: 16px; }
    .demo-section {
      margin-bottom: 24px; padding-bottom: 16px;
      border-bottom: 1px solid #e0e0e0;
    }
    .demo-section:last-child { border-bottom: 0; }
    .demo-section-title {
      margin: 0 0 12px; font-size: 11px;
      text-transform: uppercase; letter-spacing: 0.8px;
      color: #888; font-weight: 600;
    }
	.demo-form-row {
      margin-bottom: 10px;
    }
  `;

  let renderTimer = null;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function getPrefix() { return SC.stateHelpers.getPrefix(); }

  function buildDemoHtml() {
    const prefix = getPrefix();
    let html = "";
    SC.data.elementCategories.forEach((cat) => {
      const sectionHtml = (cat.demoHtml || "").replace(/mystyle-/g, `${prefix}-`);
      html += `<section class="demo-section" data-category="${cat.id}">`;
      html += `<h3 class="demo-section-title">${cat.title}</h3>`;
      html += sectionHtml;
      html += `</section>`;
    });
    return html;
  }

  function collectProps(stateObj) {
    const out = {};
    if (!stateObj) return out;
    for (const css in stateObj) {
      if (!Object.prototype.hasOwnProperty.call(stateObj, css)) continue;
      const rec = stateObj[css];
      if (!rec || !rec.enabled) continue;
      const v = rec.value == null ? "" : String(rec.value);
      if (v.trim() === "") continue;
      out[css] = v;
    }
    return out;
  }

  function elementCssLines(el, freeze, freezeName) {
    const prefix = getPrefix();
    const elState = SC.state.elements[el.id];
    if (!elState) return [];
    const selector = `.${prefix}-${el.suffix}`;
    const lines = [];

    const baseProps = collectProps(elState.states.base);
    let merged = { ...baseProps };
    if (freeze && freezeName !== "base" && elState.enabledStates[freezeName]) {
      const frozenProps = collectProps(elState.states[freezeName]);
      merged = { ...merged, ...frozenProps };
    }

    if (Object.keys(merged).length) {
      lines.push(`${selector} {`);
      for (const k in merged) lines.push(`  ${k}: ${merged[k]};`);
      lines.push("}");
    }

    ["hover", "active", "focus"].forEach((ps) => {
      if (!elState.enabledStates[ps]) return;
      if (freeze && ps === freezeName) return;
      const props = collectProps(elState.states[ps]);
      if (Object.keys(props).length) {
        lines.push(`${selector}:${ps} {`);
        for (const k in props) lines.push(`  ${k}: ${props[k]};`);
        lines.push("}");
      }
    });

    return lines;
  }

  function buildCss() {
    const prefix = getPrefix();
    const lines = [];
    lines.push(":root {");
    lines.push(`  --project-title: "${prefix}";`);
    if (SC.state.variables) {
      for (const name in SC.state.variables) {
        if (!Object.prototype.hasOwnProperty.call(SC.state.variables, name)) continue;
        const v = SC.state.variables[name];
        if (!v || v.value == null) continue;
        const val = String(v.value).trim();
        if (!val) continue;
        lines.push(`  --user-variable-${name}: ${val};`);
      }
    }
    lines.push("}");

    const freeze = !!SC.state.ui.freezeState;
    const freezeName = SC.state.ui.freezeStateName || "base";

    SC.data.elementCategories.forEach((cat) => {
      cat.elements.forEach((el) => {
        const block = elementCssLines(el, freeze, freezeName);
        if (block.length) lines.push(...block);
      });
    });

    return lines.join("\n");
  }

  // B10: CSS одного элемента (без :root)
  function getElementCss(elId) {
    const el = SC.stateHelpers.getElementById(elId);
    if (!el) return "";
    const freeze = !!SC.state.ui.freezeState;
    const freezeName = SC.state.ui.freezeStateName || "base";
    return elementCssLines(el, freeze, freezeName).join("\n");
  }

  function bgCssRule() {
    const bg = SC.state.ui.previewBg || "light";
    if (bg === "dark") return "body { background: #1a1a1a; color: #e6e6e6; }";
    if (bg === "checker") return "body { background: repeating-conic-gradient(#ccc 0% 25%, #fff 0% 50%) 50% / 20px 20px; color: #111; }";
    return "";
  }

  function buildDocument() {
    const prefix = getPrefix();
    const prefixJson = JSON.stringify(prefix + "-");
    const userCss = buildCss();
    const bgRule = bgCssRule();
    return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<style>${BASE_STYLES}</style>
<style id="bg-styles">${bgRule}</style>
<style id="user-styles">${userCss}</style>
</head>
<body>${buildDemoHtml()}
<script>
(function () {
  var PREFIX = ${prefixJson};
  document.addEventListener("click", function (e) {
    var el = e.target;
    while (el && el !== document.body) {
      if (el.classList && el.classList.length) {
        var cls = null;
        for (var i = 0; i < el.classList.length; i++) {
          if (el.classList[i].indexOf(PREFIX) === 0) { cls = el.classList[i]; break; }
        }
        if (cls) {
          e.preventDefault();
          window.parent.postMessage({ type: "sc-element-click", suffix: cls.slice(PREFIX.length) }, "*");
          return;
        }
      }
      el = el.parentElement;
    }
  });
})();
<\/script>
</body>
</html>`;
  }

  // --- Подсветка синтаксиса ---
  function highlightValue(rawValue) {
    let result = escapeHtml(rawValue);
    result = result.replace(/(&quot;[\s\S]*?&quot;|&#39;[\s\S]*?&#39;)/g,
      '<span class="tok-string">$1</span>');
    result = result.replace(/var\((--[a-zA-Z0-9_-]+)\)/g,
      '<span class="tok-fn">var</span>(<span class="tok-var">$1</span>)');
    result = result.replace(/(#[0-9a-fA-F]{3,8})\b/g,
      '<span class="tok-color">$1</span>');
    result = result.replace(/(\d+\.?\d*)(px|%|rem|em|vh|vw|deg|s|ms|fr)\b/g,
      '<span class="tok-number">$1$2</span>');
    return result;
  }

  function highlightSelector(rawSelector) {
    let result = escapeHtml(rawSelector);
    result = result.replace(/(@[a-z-]+)/g, '<span class="tok-at">$1</span>');
    result = result.replace(/(\.[a-zA-Z0-9_-]+)/g, '<span class="tok-class">$1</span>');
    result = result.replace(/(:{1,2}[a-z-]+)/g, '<span class="tok-pseudo">$1</span>');
    return result;
  }

  function highlightLine(line) {
    if (!line) return "";
    if (/^\s*\/\*/.test(line)) return `<span class="tok-comment">${escapeHtml(line)}</span>`;
    const propMatch = line.match(/^(\s*)(--[a-zA-Z0-9_-]+|[a-z-]+)(\s*:\s*)(.*?)(;?)(\s*)$/);
    if (propMatch) {
      const [, indent, prop, sep, value, semi] = propMatch;
      const propClass = prop.startsWith("--") ? "tok-var" : "tok-prop";
      return escapeHtml(indent) +
        `<span class="${propClass}">${escapeHtml(prop)}</span>` +
        escapeHtml(sep) + highlightValue(value) +
        `<span class="tok-punct">${escapeHtml(semi)}</span>`;
    }
    const selMatch = line.match(/^([^{}]*)(\{)(\s*)$/);
    if (selMatch) {
      const [, sel, brace, tail] = selMatch;
      return highlightSelector(sel) + `<span class="tok-punct">${brace}</span>` + escapeHtml(tail);
    }
    if (/^\s*\}\s*$/.test(line)) {
      return `<span class="tok-punct">${escapeHtml(line)}</span>`;
    }
    return escapeHtml(line);
  }

  function renderCodeView() {
    const gutterEl = document.getElementById("code-gutter");
    const contentEl = document.getElementById("code-content");
    if (!contentEl) return;
    const css = buildCss();
    const lines = css.split("\n");
    if (gutterEl) gutterEl.textContent = lines.map((_, i) => i + 1).join("\n");
    contentEl.innerHTML = lines.map(highlightLine).join("\n");
  }

  function scrollToCategory(categoryId) {
    const frame = document.getElementById("preview-frame");
    if (!frame) return;
    try {
      const doc = frame.contentDocument;
      if (!doc) return;
      const section = doc.querySelector('.demo-section[data-category="' + categoryId + '"]');
      if (section && section.scrollIntoView) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (e) { /* ignore */ }
  }

  function renderPreview() {
    const frame = document.getElementById("preview-frame");
    if (frame) {
      const css = buildCss();
      let updated = false;
      try {
        const doc = frame.contentDocument;
        if (doc) {
          const styleEl = doc.getElementById("user-styles");
          if (styleEl) { styleEl.textContent = css; updated = true; }
        }
      } catch (e) { /* ignore */ }
      if (!updated) frame.srcdoc = buildDocument();
    }
    renderCodeView();
  }

  function renderFull() {
    const frame = document.getElementById("preview-frame");
    if (!frame) return;
    frame.srcdoc = buildDocument();
    renderCodeView();
  }

  // B9: обновление фона без полной пересборки
  function updateBg() {
    const frame = document.getElementById("preview-frame");
    if (!frame) return;
    try {
      const doc = frame.contentDocument;
      if (!doc) return;
      const bgStyle = doc.getElementById("bg-styles");
      if (bgStyle) {
        bgStyle.textContent = bgCssRule();
        return;
      }
    } catch (e) { /* ignore */ }
    renderFull();
  }

  // B13: печать
  function printPreview() {
    const frame = document.getElementById("preview-frame");
    if (!frame) return;
    if (SC.state.ui.viewMode !== "preview" && SC.setViewMode) {
      SC.setViewMode("preview");
    }
    setTimeout(() => {
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch (e) {
        if (SC.ui && SC.ui.showToast) SC.ui.showToast("Не удалось открыть печать", "error");
      }
    }, 100);
  }

  function scheduleRender() {
    if (renderTimer) clearTimeout(renderTimer);
    renderTimer = setTimeout(() => { renderTimer = null; renderPreview(); }, 120);
  }

  window.addEventListener("message", (e) => {
    if (e.data && e.data.type === "sc-element-click" && e.data.suffix) {
      const el = SC.stateHelpers.getElementBySuffix(e.data.suffix);
      if (el && SC.panels && SC.panels.focusElement) SC.panels.focusElement(el.id);
    }
  });

  SC.preview = {
    render: renderPreview,
    renderFull,
    scheduleRender,
    renderCodeView,
    buildDocument,
    buildDemoHtml,
    buildCss,
    getElementCss,
    updateBg,
    printPreview,
    scrollToCategory
  };
})();