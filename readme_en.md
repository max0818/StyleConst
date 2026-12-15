# StyleConst

### Overview

**StyleConst** is a browser-based visual CSS editor that helps developers and designers quickly create, tweak, and export stylesheets. It combines a structured property panel with a real-time preview and clean CSS output — no build tools, frameworks, or external libraries required.

### Features

- **Three-panel workspace:** HTML element categories (left), live preview / CSS code (center), CSS properties (right).
- **Collapsible side panels** with state persisted in `localStorage`.
- **Structured HTML categories:** Typography, Lists, Links, Tables, Forms (including individual `input` types), and Interactive elements (`details`, `summary`, `dialog`).
- **CSS property groups:** Box Model, Colors & Background, Typography, Borders & Shadows, Transforms, Transitions, Interface, Tables (contextual), and Lists.
- **Per-property controls:** Enable/disable checkbox + text input, `datalist` hints, and `var(--user-variable-*)` autocomplete.
- **Live preview in an isolated `iframe`:** Click any element in the preview to jump to its settings.
- **Pseudo-classes:** `:hover`, `:active`, and `:focus` configured per element, plus a global **Freeze state** toggle.
- **Context-aware value picker:** Each property opens a modal tailored to its type (Color, Numbers, Background, Shadow, Border, Cursor, Align, Misc) with live preview, drag-and-drop sortable lists, and color pickers.
- **CSS Code view:** Line numbers and lightweight syntax highlighting.
- **History & persistence:** Debounced Undo/Redo stack, `localStorage` auto-save, and reset.
- **Project management:** Rename project (updates class prefix `.mystyle-*` and `--project-title`), manage CSS custom variables (`--user-variable-*`).
- **Import / Export CSS:** Download `.css`, copy to clipboard, copy a single element's rule, or import with strict structure validation.
- **UX extras:** Search in both panels, expand/collapse all property groups, preview background switcher (light / dark / checker), and Print / PDF export.

### Getting Started

1. Clone or download the project files.
2. Open `index.html` in a modern browser.
   - For reliable `localStorage` and clipboard behavior, serve the folder via a local HTTP server (e.g., VS Code Live Server, `python -m http.server`, or `npx serve`).

No installation, bundling, or dependencies are needed.

### Project Structure

```text
.
├── index.html
├── css/
│   └── app.css
└── js/
    ├── namespace.js
    ├── elements.js
    ├── properties.js
    ├── state.js
    ├── controls.js
    ├── panels.js
    ├── preview.js
    ├── history.js
    ├── file-io.js
    ├── value-modal.js
    ├── variables.js
    └── app.js
```

### CSS Output Example

```css
:root {
  --project-title: "mystyle";
  --user-variable-color1: #4f8cff;
}

.mystyle-button {
  background-color: var(--user-variable-color1);
  border-radius: 6px;
}

.mystyle-button:hover {
  background-color: #3a72d8;
}
```

### Keyboard Shortcuts

- `Ctrl+Z` / `Cmd+Z` — Undo
- `Ctrl+Y` / `Ctrl+Shift+Z` / `Cmd+Shift+Z` — Redo
- `Esc` — Close modal or dropdown

### License

[MIT License](license_ru.md)

---