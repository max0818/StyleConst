(function () {
  "use strict";

  const SC = window.StyleConst;
  SC.data = SC.data || {};

  SC.data.modalTabs = [
    { id: "color", title: "Цвет" },
    { id: "number", title: "Числовые" },
    { id: "background", title: "Фон" },
    { id: "shadow", title: "Тени" },
    { id: "border", title: "Рамка" },
    { id: "cursor", title: "Курсор" },
    { id: "align", title: "Выравнивание" },
    { id: "misc", title: "Разные" }
  ];

  const UNITS_LENGTH = ["px", "%", "rem", "em", "vw", "vh"];
  const UNITS_TIME = ["s", "ms"];

  SC.data.propertyCategories = [
    {
      id: "box-model",
      title: "Box Model",
      properties: [
        { id: "width", css: "width", type: "number", units: UNITS_LENGTH, defaultValue: "auto", hints: ["auto", "100%", "fit-content", "max-content"] },
        { id: "height", css: "height", type: "number", units: UNITS_LENGTH, defaultValue: "auto", hints: ["auto", "100%", "100vh"] },
        { id: "min-width", css: "min-width", type: "number", units: UNITS_LENGTH, defaultValue: "0" },
        { id: "max-width", css: "max-width", type: "number", units: UNITS_LENGTH, defaultValue: "none", hints: ["none", "100%"] },
        { id: "min-height", css: "min-height", type: "number", units: UNITS_LENGTH, defaultValue: "0" },
        { id: "max-height", css: "max-height", type: "number", units: UNITS_LENGTH, defaultValue: "none", hints: ["none", "100vh"] },
        { id: "margin-top", css: "margin-top", type: "number", units: UNITS_LENGTH, defaultValue: "0", hints: ["auto"] },
        { id: "margin-right", css: "margin-right", type: "number", units: UNITS_LENGTH, defaultValue: "0", hints: ["auto"] },
        { id: "margin-bottom", css: "margin-bottom", type: "number", units: UNITS_LENGTH, defaultValue: "0", hints: ["auto"] },
        { id: "margin-left", css: "margin-left", type: "number", units: UNITS_LENGTH, defaultValue: "0", hints: ["auto"] },
        { id: "padding-top", css: "padding-top", type: "number", units: UNITS_LENGTH, defaultValue: "0" },
        { id: "padding-right", css: "padding-right", type: "number", units: UNITS_LENGTH, defaultValue: "0" },
        { id: "padding-bottom", css: "padding-bottom", type: "number", units: UNITS_LENGTH, defaultValue: "0" },
        { id: "padding-left", css: "padding-left", type: "number", units: UNITS_LENGTH, defaultValue: "0" },
        { id: "box-sizing", css: "box-sizing", type: "misc", defaultValue: "border-box", hints: ["border-box", "content-box"] },
        { id: "overflow", css: "overflow", type: "misc", defaultValue: "visible", hints: ["visible", "hidden", "scroll", "auto", "clip"] }
      ]
    },
    {
      id: "colors-background",
      title: "Цвета и фон",
      properties: [
        { id: "color", css: "color", type: "color", defaultValue: "#111111" },
        { id: "background-color", css: "background-color", type: "color", defaultValue: "#e8f0fe", hints: ["transparent"] },
        { id: "background-image", css: "background-image", type: "background", defaultValue: "none", hints: ["none"] },
        { id: "background-size", css: "background-size", type: "background", defaultValue: "auto", hints: ["auto", "cover", "contain", "100% 100%"] },
        { id: "background-position", css: "background-position", type: "background", defaultValue: "0 0", hints: ["center", "top", "bottom", "left", "right", "center center", "0 0", "50% 50%"] },
        { id: "background-repeat", css: "background-repeat", type: "background", defaultValue: "repeat", hints: ["repeat", "repeat-x", "repeat-y", "no-repeat", "space", "round"] },
        { id: "opacity", css: "opacity", type: "number", units: [], defaultValue: "1" }
      ]
    },
    {
      id: "typography",
      title: "Типографика",
      properties: [
        { id: "font-family", css: "font-family", type: "misc", defaultValue: "system-ui, sans-serif", hints: ["system-ui, sans-serif", "Arial, sans-serif", "Georgia, serif", "'Courier New', monospace"] },
        { id: "font-size", css: "font-size", type: "number", units: UNITS_LENGTH, defaultValue: "16px" },
        { id: "font-weight", css: "font-weight", type: "number", units: [], defaultValue: "400", hints: ["100", "200", "300", "400", "500", "600", "700", "800", "900", "normal", "bold"] },
        { id: "font-style", css: "font-style", type: "misc", defaultValue: "normal", hints: ["normal", "italic", "oblique"] },
        { id: "line-height", css: "line-height", type: "number", units: ["", "px", "em", "%"], defaultValue: "1.5", hints: ["normal"] },
        { id: "letter-spacing", css: "letter-spacing", type: "number", units: ["px", "em"], defaultValue: "normal", hints: ["normal"] },
        { id: "text-align", css: "text-align", type: "align", defaultValue: "left", hints: ["left", "center", "right", "justify"] },
        { id: "text-decoration", css: "text-decoration", type: "misc", defaultValue: "none", hints: ["none", "underline", "overline", "line-through", "underline dotted"] },
        { id: "text-transform", css: "text-transform", type: "misc", defaultValue: "none", hints: ["none", "uppercase", "lowercase", "capitalize"] },
        { id: "white-space", css: "white-space", type: "misc", defaultValue: "normal", hints: ["normal", "nowrap", "pre", "pre-wrap", "pre-line"] },
        { id: "word-spacing", css: "word-spacing", type: "number", units: ["px", "em"], defaultValue: "normal", hints: ["normal"] },
        { id: "text-indent", css: "text-indent", type: "number", units: UNITS_LENGTH, defaultValue: "0" },
        { id: "vertical-align", css: "vertical-align", type: "align", defaultValue: "baseline", hints: ["baseline", "top", "middle", "bottom", "sub", "super", "text-top", "text-bottom"] }
      ]
    },
    {
      id: "borders-shadows",
      title: "Рамки и тени",
      properties: [
        { id: "border-width", css: "border-width", type: "border", units: ["px", "rem", "em"], defaultValue: "1px" },
        { id: "border-style", css: "border-style", type: "border", defaultValue: "solid", hints: ["solid", "dashed", "dotted", "double", "none", "hidden", "groove", "ridge", "inset", "outset"] },
        { id: "border-color", css: "border-color", type: "color", defaultValue: "#000000", hints: ["transparent"] },
        { id: "border-radius", css: "border-radius", type: "number", units: ["px", "%", "rem", "em"], defaultValue: "0", hints: ["50%"] },
        { id: "outline", css: "outline", type: "border", defaultValue: "none", hints: ["none", "1px solid currentColor", "2px solid #4f8cff"] },
        { id: "box-shadow", css: "box-shadow", type: "shadow", defaultValue: "none", hints: ["none"] },
        { id: "text-shadow", css: "text-shadow", type: "shadow", defaultValue: "none", hints: ["none"] }
      ]
    },
    {
      id: "transforms",
      title: "Трансформации",
      properties: [
        { id: "transform", css: "transform", type: "misc", defaultValue: "none", hints: ["none", "translateX(0)", "rotate(0deg)", "scale(1)", "rotate(45deg)", "scale(1.1)"] },
        { id: "transform-origin", css: "transform-origin", type: "misc", defaultValue: "center", hints: ["center", "top left", "top right", "bottom left", "bottom right", "50% 50%"] }
      ]
    },
    {
      id: "transitions",
      title: "Переходы",
      properties: [
        { id: "transition-property", css: "transition-property", type: "misc", defaultValue: "all", hints: ["all", "none", "background-color", "color", "transform", "opacity", "box-shadow"] },
        { id: "transition-duration", css: "transition-duration", type: "number", units: UNITS_TIME, defaultValue: "0.3s" },
        { id: "transition-timing-function", css: "transition-timing-function", type: "misc", defaultValue: "ease", hints: ["ease", "ease-in", "ease-out", "ease-in-out", "linear", "step-start", "step-end"] },
        { id: "transition-delay", css: "transition-delay", type: "number", units: UNITS_TIME, defaultValue: "0s" }
      ]
    },
    {
      id: "interface",
      title: "Интерфейс",
      properties: [
        { id: "cursor", css: "cursor", type: "cursor", defaultValue: "auto", hints: ["auto", "default", "pointer", "text", "move", "not-allowed", "grab", "crosshair", "wait", "help"] },
        { id: "pointer-events", css: "pointer-events", type: "misc", defaultValue: "auto", hints: ["auto", "none"] },
        { id: "user-select", css: "user-select", type: "misc", defaultValue: "auto", hints: ["auto", "none", "text", "all"] },
        { id: "resize", css: "resize", type: "misc", defaultValue: "none", hints: ["none", "both", "horizontal", "vertical"] },
        { id: "appearance", css: "appearance", type: "misc", defaultValue: "auto", hints: ["auto", "none"] },
        { id: "accent-color", css: "accent-color", type: "color", defaultValue: "#4f8cff" }
      ]
    },
    {
      id: "tables",
      title: "Таблицы",
      tableOnly: true,
      properties: [
        { id: "border-collapse", css: "border-collapse", type: "misc", defaultValue: "separate", hints: ["separate", "collapse"] },
        { id: "border-spacing", css: "border-spacing", type: "number", units: ["px", "rem", "em"], defaultValue: "2px" },
        { id: "table-layout", css: "table-layout", type: "misc", defaultValue: "auto", hints: ["auto", "fixed"] },
        { id: "caption-side", css: "caption-side", type: "misc", defaultValue: "top", hints: ["top", "bottom"] },
        { id: "empty-cells", css: "empty-cells", type: "misc", defaultValue: "show", hints: ["show", "hide"] }
      ]
    },
    {
      id: "lists",
      title: "Списки",
      properties: [
        { id: "list-style-type", css: "list-style-type", type: "misc", defaultValue: "disc", hints: ["disc", "circle", "square", "decimal", "decimal-leading-zero", "lower-roman", "upper-roman", "lower-alpha", "upper-alpha", "none"] },
        { id: "list-style-position", css: "list-style-position", type: "misc", defaultValue: "outside", hints: ["inside", "outside"] },
        { id: "list-style-image", css: "list-style-image", type: "misc", defaultValue: "none", hints: ["none"] }
      ]
    }
  ];
})();