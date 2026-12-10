/* Teatre del Coro — Persistència automàtica per dispositiu (localStorage) i Historial Desfer / Refer */
(function () {
  const STORAGE_KEY = "tc_coro_3d_state_v4";
  const MAX_HISTORY = 60;

  function cloneVal(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function captureSnapshot(state, THEATRE_GEO) {
    return {
      version: 4,
      lang: state.lang,
      activeScene: state.activeScene,
      master: state.master,
      haze: state.haze,
      houseLights: state.houseLights,
      curtain: state.curtain,
      showSeats: state.showSeats,
      showDrapes: state.showDrapes,
      propSeq: state.propSeq,
      barHeights: {
        barra1: Number(THEATRE_GEO.bars.barra1.yAboveStage.toFixed(2)),
        barra2: Number(THEATRE_GEO.bars.barra2.yAboveStage.toFixed(2)),
        barra3: Number(THEATRE_GEO.bars.barra3.yAboveStage.toFixed(2)),
      },
      fixtures: state.fixtures.map((f) => ({
        id: f.id,
        bar: f.bar,
        x: Number((f.x || 0).toFixed(3)),
        dir: f.dir,
        dmx: f.dmx === null || f.dmx === undefined ? null : Number(f.dmx),
        dimmer: f.dimmer,
        zoom: f.zoom,
        gel: f.gel,
        customColor: f.customColor,
        barndoors: f.barndoors,
        rgbw: { r: f.rgbw.r, g: f.rgbw.g, b: f.rgbw.b, w: f.rgbw.w },
        focus: f.focus,
        frost: !!f.frost,
        strobe: f.strobe,
        mhColor: f.mhColor,
        mhGobo: f.mhGobo,
        target: {
          x: Number((f.target.x || 0).toFixed(2)),
          y: Number((f.target.y || 1.1).toFixed(2)),
          z: Number((f.target.z || -2.0).toFixed(2)),
        },
      })),
      props: state.props.map((p) => ({
        id: p.id,
        type: p.type,
        name_ca: p.name_ca,
        name_es: p.name_es,
        x: Number((p.x || 0).toFixed(2)),
        z: Number((p.z || -2.0).toFixed(2)),
        rotY: Number((p.rotY || 0).toFixed(3)),
        scale: Number((p.scale || 1.0).toFixed(2)),
        visible: p.visible !== false,
        color: p.color || null,
      })),
    };
  }

  function applySnapshot(snap, state, THEATRE_GEO, stageCtx, setHouseLightsLevel) {
    if (!snap || snap.version !== 4 || !Array.isArray(snap.fixtures)) return false;

    state.lang = snap.lang === "es" ? "es" : "ca";
    state.exportLang = state.lang;
    state.activeScene = snap.activeScene ?? null;
    state.master = typeof snap.master === "number" ? snap.master : 100;
    state.haze = typeof snap.haze === "number" ? snap.haze : 34;
    state.houseLights = typeof snap.houseLights === "number" ? snap.houseLights : 0;
    state.curtain = typeof snap.curtain === "number" ? snap.curtain : 100;
    state.showSeats = snap.showSeats !== false;
    state.showDrapes = snap.showDrapes !== false;
    if (typeof snap.propSeq === "number") state.propSeq = snap.propSeq;

    // Restaurar focus mantenint metadades oficials base
    const byId = new Map(snap.fixtures.map((x) => [x.id, x]));
    state.fixtures.forEach((f) => {
      const s = byId.get(f.id);
      if (!s) return;
      f.bar = s.bar ?? null;
      f.x = typeof s.x === "number" ? s.x : f.x;
      f.dir = s.dir || f.dir;
      f.dmx = s.dmx === null || s.dmx === undefined ? null : Number(s.dmx);
      f.dimmer = typeof s.dimmer === "number" ? s.dimmer : 0;
      f.zoom = typeof s.zoom === "number" ? s.zoom : f.zoom;
      f.gel = s.gel || "none";
      f.customColor = s.customColor || f.customColor;
      f.barndoors = typeof s.barndoors === "number" ? s.barndoors : f.barndoors;
      if (s.rgbw) f.rgbw = { r: s.rgbw.r, g: s.rgbw.g, b: s.rgbw.b, w: s.rgbw.w };
      f.focus = typeof s.focus === "number" ? s.focus : f.focus;
      f.frost = !!s.frost;
      f.strobe = typeof s.strobe === "number" ? s.strobe : 0;
      f.mhColor = typeof s.mhColor === "number" ? s.mhColor : 0;
      f.mhGobo = typeof s.mhGobo === "number" ? s.mhGobo : 0;
      if (s.target) f.target = { x: s.target.x, y: s.target.y, z: s.target.z };
    });

    // Restaurar alçades de barres motoritzades 1–3
    if (snap.barHeights && stageCtx) {
      ["barra1", "barra2", "barra3"].forEach((bk) => {
        const y = snap.barHeights[bk];
        if (typeof y === "number") stageCtx.updateBarHeight(bk, y);
      });
    }

    // Restaurar actors i atrezzo
    if (Array.isArray(snap.props)) {
      state.props = cloneVal(snap.props);
    }

    // Mantenir selecció vàlida després d'un Undo/Redo
    if (state.selection.mode === "prop" && !state.props.some((p) => p.id === state.selection.propId)) {
      if (state.props.length > 0) state.selection.propId = state.props[0].id;
      else state.selection.mode = "group";
    }
    if (state.selection.mode === "single") {
      const sf = state.fixtures.find((x) => x.id === state.selection.fixtureId);
      if (!sf || !sf.bar) state.selection.mode = "group";
    }
    const stf = state.fixtures.find((x) => x.id === state.studioFixtureId && x.bar !== null);
    if (!stf) {
      const firstHung = state.fixtures.find((x) => x.bar !== null);
      state.studioFixtureId = firstHung ? firstHung.id : null;
    }

    // Sincronitzar escena 3D i controls de barra superior
    if (stageCtx) {
      stageCtx.setCurtain(state.curtain);
      stageCtx.plateaGroup.visible = state.showSeats;
      stageCtx.drapesGroup.visible = state.showDrapes;
    }
    if (setHouseLightsLevel) setHouseLightsLevel(state.houseLights);

    const hz = document.getElementById("ctrl-haze");
    const hzv = document.getElementById("val-haze");
    if (hz) hz.value = state.haze;
    if (hzv) hzv.textContent = `${state.haze}%`;

    document.documentElement.lang = state.lang;
    const lca = document.getElementById("lang-ca");
    const les = document.getElementById("lang-es");
    const eca = document.getElementById("exp-lang-ca");
    const ees = document.getElementById("exp-lang-es");
    if (lca) lca.classList.toggle("active", state.lang === "ca");
    if (les) les.classList.toggle("active", state.lang === "es");
    if (eca) eca.classList.toggle("active", state.lang === "ca");
    if (ees) ees.classList.toggle("active", state.lang === "es");

    return true;
  }

  function writeStorageRaw(jsonStr) {
    try {
      window.localStorage.setItem(STORAGE_KEY, jsonStr);
      return true;
    } catch (_err) {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, jsonStr);
        return true;
      } catch (_err2) {
        return false;
      }
    }
  }

  function loadFromStorage() {
    let raw = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (_err) {
      raw = null;
    }
    if (!raw) {
      try {
        raw = window.sessionStorage.getItem(STORAGE_KEY);
      } catch (_err2) {
        raw = null;
      }
    }
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 4 && Array.isArray(parsed.fixtures) && parsed.fixtures.length >= 30) {
        return parsed;
      }
    } catch (_err3) {
      return null;
    }
    return null;
  }

  function createHistoryManager() {
    let stack = [];
    let cursor = -1;
    let saveTimer = null;
    let latestUnsavedJson = null;

    function scheduleWrite(jsonStr, immediate) {
      latestUnsavedJson = jsonStr;
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      if (immediate) {
        writeStorageRaw(jsonStr);
        latestUnsavedJson = null;
      } else {
        saveTimer = setTimeout(() => {
          if (latestUnsavedJson !== null) {
            writeStorageRaw(latestUnsavedJson);
            latestUnsavedJson = null;
          }
          saveTimer = null;
        }, 180);
      }
    }

    function init(initialSnap) {
      const json = JSON.stringify(initialSnap);
      stack = [{ json, snap: cloneVal(initialSnap) }];
      cursor = 0;
    }

    function commit(snap, immediate = false) {
      const json = JSON.stringify(snap);
      if (cursor >= 0 && stack[cursor].json === json) {
        scheduleWrite(json, immediate);
        return false;
      }
      if (cursor < stack.length - 1) {
        stack = stack.slice(0, cursor + 1);
      }
      stack.push({ json, snap: cloneVal(snap) });
      if (stack.length > MAX_HISTORY) {
        stack.shift();
      }
      cursor = stack.length - 1;
      scheduleWrite(json, immediate);
      return true;
    }

    // Guarda en localStorage durant un moviment continu (oninput) sense crear passos intermedis a Undo
    function persistDraft(snap) {
      scheduleWrite(JSON.stringify(snap), false);
    }

    function canUndo() { return cursor > 0; }
    function canRedo() { return cursor >= 0 && cursor < stack.length - 1; }

    function undo() {
      if (!canUndo()) return null;
      cursor -= 1;
      scheduleWrite(stack[cursor].json, true);
      return cloneVal(stack[cursor].snap);
    }

    function redo() {
      if (!canRedo()) return null;
      cursor += 1;
      scheduleWrite(stack[cursor].json, true);
      return cloneVal(stack[cursor].snap);
    }

    function flush(currentSnap) {
      if (currentSnap) {
        writeStorageRaw(JSON.stringify(currentSnap));
        latestUnsavedJson = null;
      } else if (latestUnsavedJson !== null) {
        writeStorageRaw(latestUnsavedJson);
        latestUnsavedJson = null;
      }
    }

    function getCounts() {
      return { undoSteps: Math.max(0, cursor), redoSteps: Math.max(0, stack.length - 1 - cursor) };
    }

    return { init, commit, persistDraft, canUndo, canRedo, undo, redo, flush, getCounts };
  }

  window.TC_HISTORY = {
    STORAGE_KEY,
    captureSnapshot,
    applySnapshot,
    loadFromStorage,
    createHistoryManager,
  };
})();
