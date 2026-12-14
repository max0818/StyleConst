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

  function buildDocument() {
    const prefix = getPrefix();
    const prefixJson = JSON.stringify(prefix + "-");
    return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<style>${BASE_STYLES}</style>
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

  function renderPreview() {
    const frame = document.getElementById("preview-frame");
    if (!frame) return;
    frame.srcdoc = buildDocument();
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
    buildDocument: buildDocument,
    buildDemoHtml: buildDemoHtml
  };
})();