(function () {
  "use strict";
  const SC = window.StyleConst;

  SC.state.elements = SC.state.elements || {};
  SC.state.ui.selectedCategory = SC.state.ui.selectedCategory || null;

  SC.stateHelpers = {
    initElementsState() {
      SC.data.elementCategories.forEach((cat) => {
        cat.elements.forEach((el) => {
          if (!SC.state.elements[el.id]) {
            SC.state.elements[el.id] = {
              enabledStates: { hover: false, active: false, focus: false },
              states: { base: {}, hover: {}, active: {}, focus: {} }
            };
          }
        });
      });
    },

    getElementState(elId) {
      if (!SC.state.elements[elId]) {
        SC.state.elements[elId] = {
          enabledStates: { hover: false, active: false, focus: false },
          states: { base: {}, hover: {}, active: {}, focus: {} }
        };
      }
      return SC.state.elements[elId];
    },

    getCategoryById(id) {
      return SC.data.elementCategories.find((c) => c.id === id) || null;
    },

    getCategoryByElementId(elId) {
      for (const cat of SC.data.elementCategories) {
        if (cat.elements.some((e) => e.id === elId)) return cat;
      }
      return null;
    },

    getElementById(elId) {
      for (const cat of SC.data.elementCategories) {
        const el = cat.elements.find((e) => e.id === elId);
        if (el) return el;
      }
      return null;
    },

    getElementBySuffix(suffix) {
      for (const cat of SC.data.elementCategories) {
        const el = cat.elements.find((e) => e.suffix === suffix);
        if (el) return el;
      }
      return null;
    },

    isStateEnabled(elId, stateName) {
      if (stateName === "base") return true;
      const st = SC.state.elements[elId];
      return !!(st && st.enabledStates[stateName]);
    },

    getPrefix() {
      return SC.state.projectTitle || "mystyle";
    }
  };
})();