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
  `;

  let renderTimer = null;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function getPrefix() {
    return SC.stateHelpers.getPrefix();
  }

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
        const elState = SC.state.elements[el.id];
        if (!elState) return;
        const selector = `.${prefix}-${el.suffix}`;

        const baseProps = collectProps(elState.states.base);
        let merged = { ...baseProps };

        if (freeze && freezeName !== "base" && elState.enabledStates[freezeName]) {
          const frozenProps = collectProps(elState.states[freezeName]);
          merged = { ...merged, ...frozenProps };
        }

        if (Object.keys(merged).length) {
          lines.push(`${selector} {`);
          for (const k in merged) {
            lines.push(`  ${k}: ${merged[k]};`);
          }
          lines.push("}");
        }

        ["hover", "active", "focus"].forEach((ps) => {
          if (!elState.enabledStates[ps]) return;
          if (freeze && ps === freezeName) return;
          const props = collectProps(elState.states[ps]);
          if (Object.keys(props).length) {
            lines.push(`${selector}:${ps} {`);
            for (const k in props) {
              lines.push(`  ${k}: ${props[k]};`);
            }
            lines.push("}");
          }
        });
      });
    });

    return lines.join("\n");
  }

  function buildDocument() {
    const prefix = getPrefix();
    const prefixJson = JSON.stringify(prefix + "-");
    const userCss = buildCss();
    return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<style>${BASE_STYLES}</style>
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

  // --- Подсветка синтаксиса CSS ---
  function highlightValue(rawValue) {
    let result = escapeHtml(rawValue);

    // Строки
    result = result.replace(/(&quot;[\s\S]*?&quot;|&#39;[\s\S]*?&#39;)/g,
      '<span class="tok-string">$1</span>');

    // var(--name)
    result = result.replace(/var\((--[a-zA-Z0-9_-]+)\)/g,
      '<span class="tok-fn">var</span>(<span class="tok-var">$1</span>)');

    // Hex-цвета
    result = result.replace(/(#[0-9a-fA-F]{3,8})\b/g,
      '<span class="tok-color">$1</span>');

    // Числа с единицами
    result = result.replace(/(\d+\.?\d*)(px|%|rem|em|vh|vw|deg|s|ms|fr)\b/g,
      '<span class="tok-number">$1$2</span>');

    return result;
  }

  function highlightSelector(rawSelector) {
    let result = escapeHtml(rawSelector);

    // At-rules
    result = result.replace(/(@[a-z-]+)/g, '<span class="tok-at">$1</span>');

    // Классы
    result = result.replace(/(\.[a-zA-Z0-9_-]+)/g, '<span class="tok-class">$1</span>');

    // Псевдоклассы и псевдоэлементы
    result = result.replace(/(:{1,2}[a-z-]+)/g, '<span class="tok-pseudo">$1</span>');

    return result;
  }

  function highlightLine(line) {
    if (!line) return "";

    // Комментарий (строка целиком)
    if (/^\s*\/\*/.test(line)) {
      return `<span class="tok-comment">${escapeHtml(line)}</span>`;
    }

    // Строка свойства: whitespace + prop + : + value + ;?
    const propMatch = line.match(/^(\s*)(--[a-zA-Z0-9_-]+|[a-z-]+)(\s*:\s*)(.*?)(;?)(\s*)$/);
    if (propMatch) {
      const [, indent, prop, sep, value, semi] = propMatch;
      const propClass = prop.startsWith("--") ? "tok-var" : "tok-prop";
      return (
        escapeHtml(indent) +
        `<span class="${propClass}">${escapeHtml(prop)}</span>` +
        escapeHtml(sep) +
        highlightValue(value) +
        `<span class="tok-punct">${escapeHtml(semi)}</span>`
      );
    }

    // Строка селектора: ...{
    const selMatch = line.match(/^([^{}]*)(\{)(\s*)$/);
    if (selMatch) {
      const [, sel, brace, tail] = selMatch;
      return highlightSelector(sel) + `<span class="tok-punct">${brace}</span>` + escapeHtml(tail);
    }

    // Закрывающая скобка
    if (/^\s*\}\s*$/.test(line)) {
      return `<span class="tok-punct">${escapeHtml(line)}</span>`;
    }

    // Пустая строка или что-то иное
    return escapeHtml(line);
  }

  function renderCodeView() {
    const gutterEl = document.getElementById("code-gutter");
    const contentEl = document.getElementById("code-content");
    if (!contentEl) return;

    const css = buildCss();
    const lines = css.split("\n");

    if (gutterEl) {
      gutterEl.textContent = lines.map((_, i) => i + 1).join("\n");
    }
    contentEl.innerHTML = lines.map(highlightLine).join("\n");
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
          if (styleEl) {
            styleEl.textContent = css;
            updated = true;
          }
        }
      } catch (e) { /* ignore */ }
      if (!updated) {
        frame.srcdoc = buildDocument();
      }
    }
    renderCodeView();
  }

  function renderFull() {
    const frame = document.getElementById("preview-frame");
    if (!frame) return;
    frame.srcdoc = buildDocument();
    renderCodeView();
  }

  function scheduleRender() {
    if (renderTimer) clearTimeout(renderTimer);
    renderTimer = setTimeout(() => {
      renderTimer = null;
      renderPreview();
    }, 120);
  }

  window.addEventListener("message", (e) => {
    if (e.data && e.data.type === "sc-element-click" && e.data.suffix) {
      const el = SC.stateHelpers.getElementBySuffix(e.data.suffix);
      if (el && SC.panels && SC.panels.focusElement) {
        SC.panels.focusElement(el.id);
      }
    }
  });

  SC.preview = {
    render: renderPreview,
    renderFull,
    scheduleRender,
    renderCodeView,
    buildDocument,
    buildDemoHtml,
    buildCss
  };
})();