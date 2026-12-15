(function () {
  "use strict";
  const SC = window.StyleConst;
  const STORAGE_KEY = "styleconst:v1";
  const HISTORY_LIMIT = 50;
  const COMMIT_DEBOUNCE = 400;
  const SAVE_DEBOUNCE = 300;

  let past = [];
  let future = [];
  let lastCommitted = null;
  let commitTimer = null;
  let saveTimer = null;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getSnapshot() {
    return {
      projectTitle: SC.state.projectTitle || "mystyle",
      variables: deepClone(SC.state.variables || {}),
      elements: deepClone(SC.state.elements || {})
    };
  }

  function snapshotsEqual(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function applySnapshot(snap) {
    SC.state.projectTitle = snap.projectTitle;
    SC.state.variables = snap.variables || {};
    SC.state.elements = snap.elements || {};
  }

  function updateHistoryUI() {
    const canUndo = past.length > 0;
    const canRedo = future.length > 0;
    document.querySelectorAll('[data-action="undo"]').forEach((b) => { b.disabled = !canUndo; });
    document.querySelectorAll('[data-action="redo"]').forEach((b) => { b.disabled = !canRedo; });
  }

  function refreshAll() {
    if (SC.panels) {
      SC.panels.renderLeft();
      SC.panels.renderRight();
    }
    if (SC.preview && SC.preview.render) SC.preview.render();
  }

  function commitNow() {
    if (commitTimer) { clearTimeout(commitTimer); commitTimer = null; }
    const current = getSnapshot();
    if (!lastCommitted) {
      lastCommitted = current;
      updateHistoryUI();
      return;
    }
    if (snapshotsEqual(current, lastCommitted)) return;
    past.push(lastCommitted);
    if (past.length > HISTORY_LIMIT) past.shift();
    future = [];
    lastCommitted = current;
    updateHistoryUI();
  }

  function scheduleCommit() {
    scheduleSave();
    if (commitTimer) clearTimeout(commitTimer);
    commitTimer = setTimeout(() => {
      commitTimer = null;
      commitNow();
    }, COMMIT_DEBOUNCE);
  }

  function undo() {
    if (commitTimer) { clearTimeout(commitTimer); commitTimer = null; commitNow(); }
    if (past.length === 0) return;
    const prev = past.pop();
    future.push(getSnapshot());
    applySnapshot(prev);
    lastCommitted = deepClone(prev);
    updateHistoryUI();
    scheduleSave();
    refreshAll();
  }

  function redo() {
    if (future.length === 0) return;
    const next = future.pop();
    past.push(getSnapshot());
    applySnapshot(next);
    lastCommitted = deepClone(next);
    updateHistoryUI();
    scheduleSave();
    refreshAll();
  }

  function resetAll() {
    if (commitTimer) { clearTimeout(commitTimer); commitTimer = null; }

    const current = getSnapshot();
    past.push(current);
    if (past.length > HISTORY_LIMIT) past.shift();
    future = [];

    SC.state.elements = {};
    SC.state.variables = {};
    SC.stateHelpers.initElementsState();

    lastCommitted = getSnapshot();
    updateHistoryUI();
    scheduleSave();
    refreshAll();
  }

  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, SAVE_DEBOUNCE);
  }

  function saveNow() {
    saveTimer = null;
    try {
      const payload = {
        version: 1,
        projectTitle: SC.state.projectTitle,
        variables: SC.state.variables || {},
        elements: SC.state.elements || {},
        ui: {
          selectedCategory: SC.state.ui.selectedCategory || null,
          freezeState: !!SC.state.ui.freezeState,
          freezeStateName: SC.state.ui.freezeStateName || "hover",
          previewBg: SC.state.ui.previewBg || "light",
          leftCollapsed: !!SC.state.ui.leftCollapsed,
          rightCollapsed: !!SC.state.ui.rightCollapsed
        }
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.warn("StyleConst: save failed", e);
    }
  }

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") return false;

	  if (data.ui.previewBg) SC.state.ui.previewBg = data.ui.previewBg;
      if (data.projectTitle) SC.state.projectTitle = data.projectTitle;
      if (data.variables) SC.state.variables = data.variables;
      if (data.elements) {
        for (const id in data.elements) {
          if (!Object.prototype.hasOwnProperty.call(data.elements, id)) continue;
          SC.state.elements[id] = data.elements[id];
        }
      }
      if (data.ui) {
        if (data.ui.selectedCategory) SC.state.ui.selectedCategory = data.ui.selectedCategory;
        if (typeof data.ui.freezeState === "boolean") SC.state.ui.freezeState = data.ui.freezeState;
        if (data.ui.freezeStateName) {
          SC.state.ui.freezeStateName = ["hover", "active", "focus"].includes(data.ui.freezeStateName)
            ? data.ui.freezeStateName
            : "hover";
        }
		if (typeof data.ui.leftCollapsed === "boolean") SC.state.ui.leftCollapsed = data.ui.leftCollapsed;
        if (typeof data.ui.rightCollapsed === "boolean") SC.state.ui.rightCollapsed = data.ui.rightCollapsed;
      }
      return true;
    } catch (e) {
      console.warn("StyleConst: load failed", e);
      return false;
    }
  }

  function forceHistorySnapshot() {
    const current = getSnapshot();
    past.push(current);
    if (past.length > HISTORY_LIMIT) past.shift();
    future = [];
    lastCommitted = null;
    updateHistoryUI();
  }

  function clearStorage() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
  }

  SC.notifyChange = function () {
    scheduleCommit();
    if (SC.preview && SC.preview.scheduleRender) SC.preview.scheduleRender();
  };

  SC.history = {
    init() {
      SC.state.variables = SC.state.variables || {};
      SC.state.ui = SC.state.ui || {};
      if (typeof SC.state.ui.freezeState !== "boolean") SC.state.ui.freezeState = false;
      if (!["hover", "active", "focus"].includes(SC.state.ui.freezeStateName)) {
        SC.state.ui.freezeStateName = "hover";
      }
	  if (typeof SC.state.ui.leftCollapsed !== "boolean") SC.state.ui.leftCollapsed = false;
      if (typeof SC.state.ui.rightCollapsed !== "boolean") SC.state.ui.rightCollapsed = false;

      const loaded = loadFromStorage();
      SC.stateHelpers.initElementsState();

      lastCommitted = getSnapshot();
      updateHistoryUI();
      return loaded;
    },
    scheduleCommit,
    commitNow,
    undo,
    redo,
    resetAll,
    scheduleSave,
    saveNow,
	forceHistorySnapshot,
    clearStorage
  };
})();