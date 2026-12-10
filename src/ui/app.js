/* Controlador principal v3 — Català predeterminat, Llum Platea, Escenografia 3D i Studio de Muntatge/DMX */
(function () {
  const {
    THEATRE_GEO,
    GROUP_ORDER,
    GROUP_META,
    GEL_SPECS,
    MH_COLOR_WHEEL,
    FIXTURE_SPECS,
    defaultTargetFor,
    getFixtureName,
    createInitialFixtures,
    applyScene,
    getFixtureEffectiveColor,
  } = window.TC_DATA;

  const { PROP_CATALOG, createInitialProps, createPropsEngine } = window.TC_PROPS;
  const { captureSnapshot, applySnapshot, loadFromStorage, createHistoryManager } = window.TC_HISTORY;

  // Icones SVG vectorials minimalistes
  const ICONS = {
    export: `<svg class="ic" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 12 15 15"/></svg>`,
    wrench: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    target: `<svg class="ic ic-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg>`,
    reset: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`,
    undo: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>`,
    redo: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg>`,
    expand: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
    sliders: `<svg class="ic" viewBox="0 0 24 24"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`,
    layers: `<svg class="ic" viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    spark: `<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>`,
    eye: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    box: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
    close: `<svg class="ic ic-sm" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    bulb: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>`,
    move: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/></svg>`,
    copy: `<svg class="ic ic-sm" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    trash: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
    bars: `<svg class="ic ic-sm" viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="11" cy="18" r="2"/></svg>`,
    grid: `<svg class="ic ic-sm" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  };

  // Siluetes SVG vectorials per al magatzem d'inventari
  function fixtureSvgIcon(type) {
    if (type === "fresnel") {
      return `<svg width="28" height="28" viewBox="0 0 32 32" fill="none"><rect x="6" y="7" width="20" height="16" rx="3" fill="#334155" stroke="#94a3b8" stroke-width="1.6"/><circle cx="16" cy="15" r="5" fill="#fde68a" stroke="#fff" stroke-width="1.2"/><circle cx="16" cy="15" r="2.2" fill="#f59e0b"/><path d="M9 26h14M16 23v3" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    }
    if (type === "recorte") {
      return `<svg width="28" height="28" viewBox="0 0 32 32" fill="none"><path d="M5 10h13l8 3v6l-8 3H5z" fill="#1e293b" stroke="#2dd4bf" stroke-width="1.6"/><rect x="25" y="12" width="3" height="8" rx="1" fill="#2dd4bf"/><circle cx="12" cy="16" r="2.5" fill="#5eead4"/></svg>`;
    }
    if (type === "par_led") {
      return `<svg width="28" height="28" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="10" fill="#1e1b2e" stroke="#c084fc" stroke-width="1.8"/><circle cx="16" cy="12" r="2" fill="#ef4444"/><circle cx="12" cy="18" r="2" fill="#22c55e"/><circle cx="20" cy="18" r="2" fill="#3b82f6"/><circle cx="16" cy="16" r="1.6" fill="#fff"/></svg>`;
    }
    if (type === "par_inc") {
      return `<svg width="28" height="28" viewBox="0 0 32 32" fill="none"><rect x="9" y="6" width="14" height="19" rx="5" fill="#292524" stroke="#f59e0b" stroke-width="1.6"/><ellipse cx="16" cy="23" rx="6" ry="2.5" fill="#fbbf24"/></svg>`;
    }
    return `<svg width="28" height="28" viewBox="0 0 32 32" fill="none"><rect x="7" y="22" width="18" height="5" rx="2" fill="#1e293b" stroke="#818cf8" stroke-width="1.5"/><path d="M10 22v-9a6 6 0 0 1 12 0v9" stroke="#818cf8" stroke-width="1.6"/><circle cx="16" cy="13" r="4.5" fill="#312e81" stroke="#a5b4fc" stroke-width="1.4"/></svg>`;
  }

  const ACTOR_COLORS = ["#384359", "#223859", "#5d2836", "#2a4a3f", "#53402e", "#5b2a78", "#cbd5e1", "#1e222b"];

  const state = {
    lang: "ca",             // Català predeterminat sempre en obrir
    exportLang: "ca",
    fixtures: createInitialFixtures(),
    props: createInitialProps(),
    propSeq: 4,
    selection: { mode: "group", groupId: "frontal_white", fixtureId: "fr_01", propId: "actor_2" },
    leftTab: "groups",      // 'groups' | 'fixtures' | 'props'
    activeScene: "white_base",
    activeCam: "cabina",
    master: 100,
    haze: 34,
    houseLights: 0,         // Llum de platea 0..100 %
    curtain: 100,
    showActors: true,
    showSeats: true,
    showDrapes: true,
    dockCollapsed: false,
    studioOpen: false,      // Modal Studio de Muntatge Avançat i Patch DMX
    studioTab: "bars",      // 'bars' | 'warehouse' | 'dmx'
    studioFixtureId: "fr_01",
    dmxBarFilter: "all",
    aimMode: false,
    propMoveMode: false,
    exportIncludeDmx: true,
    mobileTab: "groups",    // 'groups' | 'inspector' | 'faders' | 'fixtures' | 'room'
    mobile3dExpanded: false,
  };

  const T = () => window.TC_I18N[state.lang] || window.TC_I18N.ca;
  const fName = (f) => getFixtureName(f, state.lang);
  const pName = (p) => (state.lang === "es" ? p.name_es : p.name_ca);
  const isCompactViewport = () => window.innerWidth <= 1024;

  const history = createHistoryManager();
  let stageCtx = null;
  let lightEngine = null;
  let propsEngine = null;
  let toastTimer = null;

  function updateHistoryButtons() {
    const u = document.getElementById("btn-undo");
    const r = document.getElementById("btn-redo");
    if (u) u.disabled = !history.canUndo();
    if (r) r.disabled = !history.canRedo();
  }

  function commitChange(immediate = false) {
    if (!stageCtx) return;
    history.commit(captureSnapshot(state, THEATRE_GEO), immediate);
    updateHistoryButtons();
  }

  function persistDraftNow() {
    if (!stageCtx) return;
    history.persistDraft(captureSnapshot(state, THEATRE_GEO));
  }

  function showToast(msg) {
    const el = document.getElementById("toast-banner");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.remove("show"); }, 3000);
  }

  function doUndo() {
    const snap = history.undo();
    if (!snap) return;
    applySnapshot(snap, state, THEATRE_GEO, stageCtx, setHouseLightsLevel);
    renderAllUI();
    if (state.studioOpen) renderStudioModal();
    updateHistoryButtons();
  }

  function doRedo() {
    const snap = history.redo();
    if (!snap) return;
    applySnapshot(snap, state, THEATRE_GEO, stageCtx, setHouseLightsLevel);
    renderAllUI();
    if (state.studioOpen) renderStudioModal();
    updateHistoryButtons();
  }

  function setMobileTab(tab) {
    state.mobileTab = tab;
    if (tab === "groups") state.leftTab = "groups";
    else if (tab === "fixtures") state.leftTab = "fixtures";
    else if (tab === "room") state.leftTab = "props";
    applyMobileViewClasses();
    renderAllUI();
  }

  function applyMobileViewClasses() {
    const appEl = document.getElementById("app");
    if (!appEl) return;
    appEl.dataset.mobtab = state.mobileTab;
    appEl.classList.toggle("mob-3d-expanded", state.mobile3dExpanded);
    document.querySelectorAll(".mob-nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mobtab === state.mobileTab);
    });
    const expBtn = document.getElementById("btn-expand-3d");
    if (expBtn) expBtn.classList.toggle("active", state.mobile3dExpanded);
    if (stageCtx) requestAnimationFrame(() => stageCtx.onResize());
  }

  function getGroupMembers(gid) {
    return state.fixtures.filter((f) => f.bar !== null && f.group === gid);
  }

  function getSelectedFixtures() {
    if (state.selection.mode === "group") return getGroupMembers(state.selection.groupId);
    if (state.selection.mode === "single") {
      const f = state.fixtures.find((x) => x.id === state.selection.fixtureId);
      return f && f.bar ? [f] : [];
    }
    return [];
  }

  function getSelectedIdSet() {
    return new Set(getSelectedFixtures().map((f) => f.id));
  }

  function getSelectedProp() {
    if (state.selection.mode !== "prop") return null;
    return state.props.find((p) => p.id === state.selection.propId) || null;
  }

  function cancelInteractiveModes() {
    state.aimMode = false;
    state.propMoveMode = false;
    updateInteractiveBanner();
  }

  function selectGroup(gid, openInspectorOnMobile = false) {
    state.selection.mode = "group";
    state.selection.groupId = gid;
    const members = getGroupMembers(gid);
    if (members.length > 0) state.selection.fixtureId = members[0].id;
    cancelInteractiveModes();
    if (openInspectorOnMobile && isCompactViewport()) {
      state.mobileTab = "inspector";
      applyMobileViewClasses();
    }
    renderAllUI();
  }

  function selectSingle(fid, openInspectorOnMobile = false) {
    state.selection.mode = "single";
    state.selection.fixtureId = fid;
    state.studioFixtureId = fid;
    const f = state.fixtures.find((x) => x.id === fid);
    if (f) state.selection.groupId = f.group;
    state.propMoveMode = false;
    updateInteractiveBanner();
    if (openInspectorOnMobile && isCompactViewport()) {
      state.mobileTab = "inspector";
      applyMobileViewClasses();
    }
    renderAllUI();
  }

  function selectProp(pid, openInspectorOnMobile = false) {
    state.selection.mode = "prop";
    state.selection.propId = pid;
    state.aimMode = false;
    updateInteractiveBanner();
    if (openInspectorOnMobile && isCompactViewport()) {
      state.mobileTab = "inspector";
      applyMobileViewClasses();
    }
    renderAllUI();
  }

  function updateInteractiveBanner() {
    const b = document.getElementById("aim-banner");
    const txt = document.getElementById("t-aimModeActive");
    const active = state.aimMode || state.propMoveMode;
    if (b) {
      b.classList.toggle("show", active);
      b.classList.toggle("prop-mode", state.propMoveMode);
    }
    if (txt) txt.textContent = state.propMoveMode ? T().propMoveActive : T().aimModeActive;
    if (stageCtx) {
      stageCtx.aimMarker.visible = active;
      stageCtx.aimMarker.material.color.setHex(state.propMoveMode ? 0x10b981 : 0x38bdf8);
    }
  }

  function setHouseLightsLevel(pct) {
    const val = Math.max(0, Math.min(100, Math.round(pct)));
    state.houseLights = val;
    if (stageCtx) stageCtx.setHouseLights(val);
    const inp = document.getElementById("ctrl-house");
    const out = document.getElementById("val-house");
    const pill = document.getElementById("house-pill");
    if (inp) inp.value = val;
    if (out) out.textContent = `${val}%`;
    if (pill) pill.classList.toggle("lit", val > 0);
  }

  function addPropOfType(type) {
    const cat = PROP_CATALOG.find((c) => c.type === type) || PROP_CATALOG[0];
    const sameCount = state.props.filter((p) => p.type === type).length + 1;
    // Evitar solapar exactament sobre un altre objecte al punt inicial
    let x = cat.defaultX;
    let z = cat.defaultZ;
    for (let tries = 0; tries < 8; tries++) {
      const clash = state.props.some((p) => Math.hypot(p.x - x, p.z - z) < 0.55);
      if (!clash) break;
      x = Math.max(-3.6, Math.min(3.6, x + (tries % 2 === 0 ? 0.65 : -0.65)));
      z = Math.max(-5.6, Math.min(-0.6, z + 0.35));
    }
    const id = `${type}_${state.propSeq++}`;
    const newProp = {
      id,
      type,
      name_ca: `${window.TC_I18N.ca.propTypes[type]} ${sameCount}`,
      name_es: `${window.TC_I18N.es.propTypes[type]} ${sameCount}`,
      x: Number(x.toFixed(2)),
      z: Number(z.toFixed(2)),
      rotY: type === "monitor" ? Math.PI : 0,
      scale: 1.0,
      visible: true,
      color: type === "actor" ? ACTOR_COLORS[(sameCount - 1) % ACTOR_COLORS.length] : null,
    };
    state.props.push(newProp);
    state.leftTab = "props";
    selectProp(id, true);
    commitChange();
    return newProp;
  }

  function buildDmxUniverseInfo() {
    const slots = Array.from({ length: 513 }, () => []);
    const collidingIds = new Set();
    let occupiedCount = 0;

    state.fixtures.forEach((f) => {
      if (!f.bar || f.dmx === null || f.dmx === undefined) return;
      const start = Number(f.dmx);
      const span = FIXTURE_SPECS[f.type].channels;
      if (!Number.isInteger(start) || start < 1 || start + span - 1 > 512) {
        collidingIds.add(f.id);
        return;
      }
      for (let ch = start; ch < start + span; ch++) {
        slots[ch].push({ fixture: f, isStart: ch === start });
      }
    });

    for (let ch = 1; ch <= 512; ch++) {
      if (slots[ch].length > 0) occupiedCount++;
      if (slots[ch].length > 1) {
        slots[ch].forEach((entry) => collidingIds.add(entry.fixture.id));
      }
    }
    return { slots, collidingIds, occupiedCount };
  }

  function autoPatchPending() {
    const occupied = new Uint8Array(513);
    state.fixtures.forEach((f) => {
      if (!f.bar || f.dmx === null) return;
      const span = FIXTURE_SPECS[f.type].channels;
      for (let c = f.dmx; c < Math.min(513, f.dmx + span); c++) occupied[c] = 1;
    });
    state.fixtures.forEach((f) => {
      if (!f.bar || f.dmx !== null) return;
      const span = FIXTURE_SPECS[f.type].channels;
      for (let start = 1; start <= 513 - span; start++) {
        let ok = true;
        for (let k = 0; k < span; k++) if (occupied[start + k]) { ok = false; break; }
        if (ok) {
          f.dmx = start;
          for (let k = 0; k < span; k++) occupied[start + k] = 1;
          break;
        }
      }
    });
    renderAllUI();
    if (state.studioOpen) renderStudioModal();
    commitChange();
  }

  function findFreeXOnBar(barId) {
    const cfg = THEATRE_GEO.bars[barId];
    const existing = state.fixtures.filter((f) => f.bar === barId).map((f) => f.x);
    const candidates = [0, -0.75, 0.75, -1.5, 1.5, -2.25, 2.25, -2.6, 2.6, -3.2, 3.2, -3.8, 3.8];
    for (const c of candidates) {
      if (Math.abs(c) > cfg.halfSpan) continue;
      if (existing.every((ex) => Math.abs(ex - c) > 0.45)) return c;
    }
    return 0;
  }

  function fixtureBadgeStyle(f) {
    if (f.type === "fresnel") {
      const g = GEL_SPECS[f.gel] || GEL_SPECS.none;
      const bg = f.gel === "custom" ? f.customColor : g.kind === "cold" ? "#38bdf8" : g.kind === "warm" ? "#fb923c" : "#fde68a";
      const lbl = f.dir === "cenital" ? "ZN" : f.dir === "down" ? "CT" : g.short === "N" ? "PC" : g.short;
      return { bg, lbl, fg: "#0b0f17" };
    }
    if (f.type === "recorte") return { bg: "#2dd4bf", lbl: "RT", fg: "#062522" };
    if (f.type === "par_led") return { bg: "#c084fc", lbl: "LED", fg: "#1e0836" };
    if (f.type === "par_inc") return { bg: "#f59e0b", lbl: "P64", fg: "#271402" };
    return { bg: "#818cf8", lbl: "MH", fg: "#0f1033" };
  }

  // === MUNTATGE DEL LAYOUT PRINCIPAL ===
  function mountLayout() {
    document.getElementById("app").innerHTML = `
      <header class="topbar">
        <div class="brand">
          <div class="brand-mark">TC</div>
          <div>
            <span class="brand-title" id="t-appTitle"></span>
            <span class="brand-sub" id="t-appSubtitle"></span>
          </div>
        </div>

        <div class="top-group top-mid-controls">
          <div class="house-pill" id="house-pill">
            <button class="house-btn" id="btn-house-toggle">${ICONS.bulb}<span id="t-houseLights"></span></button>
            <input type="range" class="pro-range" id="ctrl-house" min="0" max="100" value="${state.houseLights}"/>
            <span class="haze-val" id="val-house">${state.houseLights}%</span>
          </div>
          <div class="haze-pill">
            <span id="t-haze"></span>
            <input type="range" class="pro-range" id="ctrl-haze" min="0" max="100" value="${state.haze}"/>
            <span class="haze-val" id="val-haze">${state.haze}%</span>
          </div>
          <div class="pill-bar">
            <button class="btn active" id="btn-curtain"></button>
            <button class="btn active" id="btn-actors"></button>
            <button class="btn active" id="btn-seats"></button>
            <button class="btn active" id="btn-drapes"></button>
          </div>
        </div>

        <div class="top-group top-right-controls">
          <div class="history-pill">
            <button class="btn btn-icon" id="btn-undo" disabled>${ICONS.undo}</button>
            <button class="btn btn-icon" id="btn-redo" disabled>${ICONS.redo}</button>
            <span class="pill-sep"></span>
            <button class="btn btn-reset-top" id="btn-reset-top">${ICONS.reset}<span id="t-resetTop"></span></button>
          </div>
          <button class="btn btn-primary" id="btn-export-modal"></button>
          <div class="lang-switch">
            <button id="lang-ca" class="active">CAT</button>
            <button id="lang-es">ES</button>
          </div>
        </div>
      </header>

      <main class="workspace">
        <!-- PANEL ESQUERRE: GRUPS | FOCUS | ATREZZO -->
        <aside class="panel panel-left">
          <div class="panel-top">
            <div class="status-strip">
              <div class="status-metrics">
                <span class="metric-badge"><span class="metric-dot"></span><span id="kpi-lit">0</span>/<span id="kpi-hung">34</span></span>
                <span id="kpi-wh-wrap" style="color:var(--text-3);"></span>
              </div>
              <span class="status-pill status-official" id="rig-status-pill"></span>
            </div>
            <div class="seg-tabs three">
              <button class="seg-tab active" id="ltab-groups"></button>
              <button class="seg-tab" id="ltab-fixtures"></button>
              <button class="seg-tab" id="ltab-props"></button>
            </div>
          </div>
          <div class="panel-scroll" id="left-body"></div>
        </aside>

        <!-- VIEWPORT 3D -->
        <section class="viewport-wrap">
          <div id="viewport3d"></div>
          <div class="viewport-top-hud">
            <div class="cam-bar" id="cam-bar"></div>
            <div style="display:flex;align-items:center;gap:6px;pointer-events:auto;">
              <button class="btn btn-expand-3d" id="btn-expand-3d">${ICONS.expand}</button>
              <div class="aim-banner" id="aim-banner">
                <span id="t-aimModeActive"></span>
                <button class="btn btn-sm btn-surface" id="btn-aim-cancel"></button>
              </div>
            </div>
          </div>
          <div class="nav-hint" id="t-navHint"></div>
          <div class="rigging-corner">
            <button class="btn rigging-trigger" id="btn-toggle-rigging"></button>
          </div>
          <div class="toast-banner" id="toast-banner"></div>
        </section>

        <!-- PANEL DRET: INSPECTOR CONJUNT DE GRUP / FOCUS / ESCENOGRAFIA -->
        <aside class="panel panel-right">
          <div class="panel-scroll" id="right-panel"></div>
        </aside>
      </main>

      <!-- CONSOLA INFERIOR DE 10 FADERS + MÀSTER -->
      <section class="console-dock" id="console-dock">
        <div class="dock-bar">
          <span id="t-consoleToggle"></span>
          <button class="btn btn-sm" id="btn-dock-collapse">▾</button>
        </div>
        <div class="faders-strip" id="faders-strip"></div>
      </section>

      <!-- BARRA INFERIOR TÀCTIL (NOMÉS TABLET I MÒBIL ≤ 1024px) -->
      <nav class="mobile-nav" id="mobile-nav">
        <button class="mob-nav-btn active" data-mobtab="groups">${ICONS.layers}<span id="t-mobGroups"></span></button>
        <button class="mob-nav-btn" data-mobtab="inspector">${ICONS.spark}<span id="t-mobControl"></span></button>
        <button class="mob-nav-btn" data-mobtab="faders">${ICONS.sliders}<span id="t-mobFaders"></span></button>
        <button class="mob-nav-btn" data-mobtab="fixtures">${ICONS.bars}<span id="t-mobFixtures"></span></button>
        <button class="mob-nav-btn" data-mobtab="room">${ICONS.box}<span id="t-mobRoom"></span></button>
      </nav>

      <!-- STUDIO MODAL DE MUNTATGE AVANÇAT I PATCH DMX PRO -->
      <div class="modal-backdrop" id="studio-modal">
        <div class="studio-modal" id="studio-modal-inner"></div>
      </div>

      <!-- MODAL EXPORTAR PLÀNOL 2D -->
      <div class="modal-backdrop" id="export-modal">
        <div class="modal">
          <div class="modal-hdr">
            <h2 id="t-exportModalTitle"></h2>
            <button class="btn btn-sm btn-surface" id="btn-export-close"></button>
          </div>
          <div class="modal-tools">
            <div class="top-group" style="gap:14px;">
              <label class="checkbox-lbl">
                <input type="checkbox" id="chk-export-dmx" checked/>
                <span id="t-exportIncludeDmx"></span>
              </label>
              <div class="top-group">
                <span style="font-size:11.4px;color:var(--text-2);" id="t-exportLangLabel"></span>
                <div class="lang-switch">
                  <button id="exp-lang-ca" class="active">CAT</button>
                  <button id="exp-lang-es">ES</button>
                </div>
              </div>
            </div>
            <div class="top-group">
              <button class="btn btn-primary" id="btn-dl-png"></button>
              <button class="btn btn-surface" id="btn-dl-svg"></button>
              <button class="btn btn-surface" id="btn-dl-pdf"></button>
            </div>
          </div>
          <div class="modal-preview" id="export-preview"></div>
        </div>
      </div>
    `;
  }

  function updateStaticChrome() {
    const t = T();
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("t-appTitle", t.appTitle);
    set("t-appSubtitle", t.appSubtitle);
    set("t-houseLights", t.houseLights);
    set("t-haze", t.haze);
    set("t-resetTop", t.resetTopBtn);
    set("btn-aim-cancel", t.aimCancel);
    set("t-navHint", isCompactViewport() ? t.touchHint : t.navHint);
    set("t-consoleToggle", t.consoleToggle);
    set("t-mobGroups", t.mobTabGroups);
    set("t-mobControl", t.mobTabControl);
    set("t-mobFaders", t.mobTabFaders);
    set("t-mobFixtures", t.mobTabFixtures);
    set("t-mobRoom", t.mobTabRoom);
    const uBtn = document.getElementById("btn-undo");
    const rBtn = document.getElementById("btn-redo");
    const rstBtn = document.getElementById("btn-reset-top");
    const exp3d = document.getElementById("btn-expand-3d");
    if (uBtn) uBtn.title = t.undoTip;
    if (rBtn) rBtn.title = t.redoTip;
    if (rstBtn) rstBtn.title = t.resetTopTip;
    if (exp3d) exp3d.title = t.expand3dTip;
    updateHistoryButtons();
    set("t-exportModalTitle", t.exportModalTitle);
    set("t-exportIncludeDmx", t.exportIncludeDmx);
    set("t-exportLangLabel", t.exportLangLabel);
    set("btn-dl-png", t.exportBtnPng);
    set("btn-dl-svg", t.exportBtnSvg);
    set("btn-dl-pdf", t.exportBtnPdf);
    set("btn-export-close", t.closeBtn);
    updateInteractiveBanner();

    document.getElementById("btn-export-modal").innerHTML = `${ICONS.export}<span>${t.exportPlot}</span>`;

    const cBtn = document.getElementById("btn-curtain");
    cBtn.textContent = `${t.curtain}: ${state.curtain > 50 ? t.curtainOpen : t.curtainClosed}`;
    cBtn.classList.toggle("active", state.curtain > 50);

    const anyActorVis = state.props.some((p) => p.type === "actor" && p.visible !== false);
    state.showActors = anyActorVis;
    const aBtn = document.getElementById("btn-actors");
    aBtn.textContent = t.actors;
    aBtn.classList.toggle("active", anyActorVis);

    const sBtn = document.getElementById("btn-seats");
    sBtn.textContent = t.seats;
    sBtn.classList.toggle("active", state.showSeats);

    const dBtn = document.getElementById("btn-drapes");
    dBtn.textContent = t.drapes;
    dBtn.classList.toggle("active", state.showDrapes);

    const rigBtn = document.getElementById("btn-toggle-rigging");
    rigBtn.innerHTML = `${ICONS.wrench}<span>${t.riggingBtn}</span>`;
    rigBtn.classList.toggle("active", state.studioOpen);

    // Mètriques i pestanyes esquerra
    const hung = state.fixtures.filter((f) => f.bar !== null);
    const lit = hung.filter((f) => f.dimmer > 0 && state.master > 0).length;
    const wh = state.fixtures.filter((f) => f.bar === null).length;
    set("kpi-lit", lit);
    set("kpi-hung", hung.length);
    set("kpi-wh-wrap", `· ${t.warehouseCount}: ${wh}`);

    const modified = window.TC_EXPORT.isRigModified(state.fixtures);
    const pill = document.getElementById("rig-status-pill");
    pill.textContent = modified ? t.modifiedBadge : t.officialBadge;
    pill.className = `status-pill ${modified ? "status-modified" : "status-official"}`;

    const tg = document.getElementById("ltab-groups");
    const tf = document.getElementById("ltab-fixtures");
    const tp = document.getElementById("ltab-props");
    tg.textContent = t.tabGroupsScenes;
    tf.textContent = `${t.tabFixtures} (${hung.length})`;
    tp.textContent = `${t.tabScenography} (${state.props.length})`;
    tg.classList.toggle("active", state.leftTab === "groups");
    tf.classList.toggle("active", state.leftTab === "fixtures");
    tp.classList.toggle("active", state.leftTab === "props");

    // Càmeres flotants
    const camBar = document.getElementById("cam-bar");
    const cams = [
      ["cabina", t.camCabina, false],
      ["inside", t.camInside, true],
      ["front", t.camFront, false],
      ["top", t.camTop, false],
      ["side", t.camSide, false],
      ["bars", t.camBars, false],
    ];
    camBar.innerHTML = cams
      .map(([k, lbl, isInside]) => `<button class="btn ${state.activeCam === k ? "active" : ""} ${isInside ? "accent-cam" : ""}" data-cam="${k}">${lbl}</button>`)
      .join("");
    camBar.querySelectorAll("button").forEach((b) => {
      b.onclick = () => {
        state.activeCam = b.dataset.cam;
        stageCtx.setCameraPreset(b.dataset.cam, false);
        updateStaticChrome();
      };
    });
  }

  // === PANEL ESQUERRE (GRUPS / FOCUS / ATREZZO) ===
  function renderLeftPanel() {
    const t = T();
    const body = document.getElementById("left-body");

    if (state.leftTab === "groups") {
      let groupsHtml = `<div class="group-list">`;
      GROUP_ORDER.forEach((gid) => {
        const members = getGroupMembers(gid);
        if (members.length === 0) return;
        const avg = Math.round(members.reduce((s, f) => s + f.dimmer, 0) / members.length);
        const isOn = members.some((f) => f.dimmer > 0);
        const isSel = state.selection.mode === "group" && state.selection.groupId === gid;
        const sampleCol = members[0] ? getFixtureEffectiveColor(members[0]).hex : GROUP_META[gid].color;
        groupsHtml += `
          <div class="grp-card ${isSel ? "selected" : ""}" data-selgrp="${gid}">
            <span class="pwr-dot ${isOn ? "on" : ""}" data-pwrgrp="${gid}" style="color:${sampleCol};${isOn ? `background:${sampleCol};` : ""}" title="${isOn ? t.offBtn : t.onBtn}"></span>
            <div>
              <div class="grp-name">${t.groups[gid]}</div>
              <div class="grp-meta">${members.length} ${t.tabFixtures.toLowerCase()}</div>
            </div>
            <span class="grp-val ${isOn ? "on" : ""}">${avg}%</span>
            <div class="grp-bar-bg" style="width:${avg}%;background:${sampleCol};opacity:${isOn ? 0.65 : 0};"></div>
          </div>`;
      });
      groupsHtml += `</div>`;

      const sceneDefs = [
        ["white_base", "#fef08a"],
        ["white_full", "#ffffff"],
        ["cold_theater", "#38bdf8"],
        ["warm_theater", "#fb923c"],
        ["corbata", "#ef4444"],
        ["cenital_pool", "#e2e8f0"],
        ["concert", "#c084fc"],
        ["blackout", "#475569"],
      ];
      const scenesHtml = `<div class="scenes-grid">
        ${sceneDefs.map(([sid, col]) => `
          <button class="scene-chip ${state.activeScene === sid ? "active" : ""}" data-scene="${sid}">
            <span class="scene-dot" style="background:${col}"></span>${t.scenes[sid]}
          </button>`).join("")}
      </div>`;

      body.innerHTML = `
        <div>
          <div class="section-label"><span>${t.groupsTitle}</span></div>
          ${groupsHtml}
        </div>
        <div>
          <div class="section-label"><span>${t.scenesTitle}</span></div>
          ${scenesHtml}
        </div>`;

      body.querySelectorAll(".grp-card").forEach((card) => {
        card.onclick = (e) => {
          const pg = e.target.dataset && e.target.dataset.pwrgrp;
          if (pg) {
            e.stopPropagation();
            const ms = getGroupMembers(pg);
            const anyOn = ms.some((f) => f.dimmer > 0);
            ms.forEach((f) => { f.dimmer = anyOn ? 0 : 85; });
            state.activeScene = null;
            renderAllUI();
            commitChange();
            return;
          }
          selectGroup(card.dataset.selgrp, true);
        };
      });

      body.querySelectorAll(".scene-chip").forEach((b) => {
        b.onclick = () => {
          const sid = b.dataset.scene;
          state.activeScene = sid;
          const sc = { curtain: state.curtain, haze: state.haze };
          applyScene(state.fixtures, sid, sc);
          state.curtain = sc.curtain;
          state.haze = sc.haze;
          stageCtx.setCurtain(state.curtain);
          document.getElementById("ctrl-haze").value = state.haze;
          document.getElementById("val-haze").textContent = `${state.haze}%`;
          renderAllUI();
          commitChange();
        };
      });
    } else if (state.leftTab === "fixtures") {
      const hung = state.fixtures.filter((f) => f.bar !== null);
      const selSet = getSelectedIdSet();
      let html = "";
      ["frontal", "proscenio", "barra1", "barra2", "barra3"].forEach((bk) => {
        const items = hung.filter((f) => f.bar === bk).sort((a, b) => a.x - b.x);
        if (!items.length) return;
        const barLit = items.filter((f) => f.dimmer > 0).length;
        html += `<div class="bar-section"><div class="bar-section-hdr"><span>${t.bars[bk]}</span><span>${barLit}/${items.length}</span></div>`;
        items.forEach((f) => {
          const eff = getFixtureEffectiveColor(f);
          const isOn = f.dimmer > 0;
          const isSingleSel = state.selection.mode === "single" && state.selection.fixtureId === f.id;
          const isGrpMem = state.selection.mode === "group" && selSet.has(f.id);
          html += `<div class="fix-row ${isSingleSel ? "selected" : isGrpMem ? "group-member" : ""}" data-fid="${f.id}">
            <span class="pwr-dot ${isOn ? "on" : ""}" data-pwr="${f.id}" style="color:${eff.hex};${isOn ? `background:${eff.hex};` : ""}"></span>
            <span class="fix-name">${fName(f)}</span>
            <span class="fix-dim ${isOn ? "on" : ""}">${f.dimmer}%</span>
            <span class="dmx-tag ${f.dmx === null ? "unk" : ""}">${f.dmx ?? "?"}</span>
          </div>`;
        });
        html += `</div>`;
      });
      body.innerHTML = html;

      body.querySelectorAll(".fix-row").forEach((row) => {
        row.onclick = (e) => {
          const pid = e.target.dataset && e.target.dataset.pwr;
          if (pid) {
            e.stopPropagation();
            const f = state.fixtures.find((x) => x.id === pid);
            if (f) { f.dimmer = f.dimmer > 0 ? 0 : 85; state.activeScene = null; renderAllUI(); commitChange(); }
            return;
          }
          selectSingle(row.dataset.fid, true);
        };
      });
    } else {
      // Pestanya Escenografia i Atrezzo 3D
      const iconMap = {};
      PROP_CATALOG.forEach((c) => { iconMap[c.type] = c.icon; });

      const activeHtml = state.props.length === 0
        ? `<div class="empty-hint" style="padding:12px 6px;">${t.scenographyHint}</div>`
        : `<div class="prop-list">
            ${state.props.map((p) => {
              const isSel = state.selection.mode === "prop" && state.selection.propId === p.id;
              const vis = p.visible !== false;
              return `<div class="prop-row ${isSel ? "selected" : ""} ${vis ? "" : "hidden-item"}" data-pid="${p.id}">
                <span class="pwr-dot ${vis ? "on" : ""}" data-pvis="${p.id}" style="color:#10b981;${vis ? "background:#10b981;" : ""}" title="${t.propVisible}"></span>
                <span class="prop-ico">${iconMap[p.type] || "📦"}</span>
                <span class="fix-name">${pName(p)}</span>
                <span class="prop-coords">${p.x.toFixed(1)},${p.z.toFixed(1)}</span>
                <button class="prop-del-btn" data-pdel="${p.id}" title="${t.propDelete}">×</button>
              </div>`;
            }).join("")}
          </div>`;

      const catalogHtml = `<div class="prop-cat-grid">
        ${PROP_CATALOG.map((item) => `
          <button class="prop-cat-btn" data-addprop="${item.type}">
            <span class="prop-cat-ico">${item.icon}</span>
            <span>${t.propTypes[item.type]}</span>
          </button>`).join("")}
      </div>`;

      const anyActorVis = state.props.some((p) => p.type === "actor" && p.visible !== false);
      const mobileRoomHtml = `
        <div class="mobile-room-card insp-card">
          <div class="section-label" style="margin:0;"><span>${t.mobRoomTitle}</span></div>
          <div class="ctrl-block">
            <div class="ctrl-head"><span>${t.houseLights}</span><strong id="mob-v-house">${state.houseLights}%</strong></div>
            <input type="range" class="pro-range" style="--slider-col:#fbbf24;" id="mob-ctrl-house" min="0" max="100" value="${state.houseLights}"/>
          </div>
          <div class="ctrl-block">
            <div class="ctrl-head"><span>${t.haze}</span><strong id="mob-v-haze">${state.haze}%</strong></div>
            <input type="range" class="pro-range" id="mob-ctrl-haze" min="0" max="100" value="${state.haze}"/>
          </div>
          <div class="mob-room-toggles">
            <button class="btn btn-sm btn-surface ${state.curtain > 50 ? "active" : ""}" id="mob-curtain">${t.curtain}: ${state.curtain > 50 ? t.curtainOpen : t.curtainClosed}</button>
            <button class="btn btn-sm btn-surface ${anyActorVis ? "active" : ""}" id="mob-actors">${t.actors}</button>
            <button class="btn btn-sm btn-surface ${state.showSeats ? "active" : ""}" id="mob-seats">${t.seats}</button>
            <button class="btn btn-sm btn-surface ${state.showDrapes ? "active" : ""}" id="mob-drapes">${t.drapes}</button>
          </div>
        </div>`;

      body.innerHTML = `
        ${mobileRoomHtml}
        <div>
          <div class="section-label"><span>${t.scenographyTitle}</span><span>${state.props.length}</span></div>
          ${activeHtml}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:8px;">
            <button class="btn btn-sm btn-surface" id="btn-reset-actors" style="justify-content:center;">${t.propResetActors}</button>
            <button class="btn btn-sm btn-surface" id="btn-clear-decor" style="justify-content:center;">${t.propClearDecor}</button>
          </div>
        </div>
        <div>
          <div class="section-label"><span>${t.propCatalogTitle}</span></div>
          ${catalogHtml}
        </div>`;

      // Controls mòbils de sala (només visibles en ≤ 1024px)
      const mHouse = document.getElementById("mob-ctrl-house");
      if (mHouse) {
        mHouse.oninput = (e) => {
          const v = Number(e.target.value);
          setHouseLightsLevel(v);
          document.getElementById("mob-v-house").textContent = `${v}%`;
          persistDraftNow();
        };
        mHouse.onchange = () => commitChange();
      }
      const mHaze = document.getElementById("mob-ctrl-haze");
      if (mHaze) {
        mHaze.oninput = (e) => {
          state.haze = Number(e.target.value);
          document.getElementById("mob-v-haze").textContent = `${state.haze}%`;
          document.getElementById("ctrl-haze").value = state.haze;
          document.getElementById("val-haze").textContent = `${state.haze}%`;
          persistDraftNow();
        };
        mHaze.onchange = () => commitChange();
      }
      const mCurt = document.getElementById("mob-curtain");
      if (mCurt) mCurt.onclick = () => { document.getElementById("btn-curtain").click(); renderLeftPanel(); };
      const mAct = document.getElementById("mob-actors");
      if (mAct) mAct.onclick = () => { document.getElementById("btn-actors").click(); };
      const mSeat = document.getElementById("mob-seats");
      if (mSeat) mSeat.onclick = () => { document.getElementById("btn-seats").click(); renderLeftPanel(); };
      const mDrap = document.getElementById("mob-drapes");
      if (mDrap) mDrap.onclick = () => { document.getElementById("btn-drapes").click(); renderLeftPanel(); };

      body.querySelectorAll(".prop-row").forEach((row) => {
        row.onclick = (e) => {
          const vId = e.target.dataset && e.target.dataset.pvis;
          if (vId) {
            e.stopPropagation();
            const pr = state.props.find((x) => x.id === vId);
            if (pr) { pr.visible = pr.visible === false; renderAllUI(); commitChange(); }
            return;
          }
          const dId = e.target.dataset && e.target.dataset.pdel;
          if (dId) {
            e.stopPropagation();
            state.props = state.props.filter((x) => x.id !== dId);
            if (state.selection.mode === "prop" && state.selection.propId === dId) {
              if (state.props.length > 0) state.selection.propId = state.props[0].id;
              else state.selection.mode = "group";
            }
            renderAllUI();
            commitChange();
            return;
          }
          selectProp(row.dataset.pid, true);
        };
      });

      body.querySelectorAll("button[data-addprop]").forEach((b) => {
        b.onclick = () => addPropOfType(b.dataset.addprop);
      });

      document.getElementById("btn-reset-actors").onclick = () => {
        const nonActors = state.props.filter((p) => p.type !== "actor");
        state.props = [...createInitialProps(), ...nonActors];
        selectProp("actor_2");
        commitChange();
      };
      document.getElementById("btn-clear-decor").onclick = () => {
        state.props = state.props.filter((p) => p.type === "actor");
        if (state.selection.mode === "prop" && !state.props.some((p) => p.id === state.selection.propId)) {
          state.selection.mode = state.props.length ? "prop" : "group";
          if (state.props.length) state.selection.propId = state.props[0].id;
        }
        renderAllUI();
        commitChange();
      };
    }
  }

  // === CONSOLA INFERIOR DE 10 FADERS + MÀSTER ===
  function renderFaders() {
    const t = T();
    const strip = document.getElementById("faders-strip");
    let html = `
      <div class="fader-ch master">
        <div class="fader-top-bar" style="background:var(--crimson-hi);"></div>
        <span class="fader-val" id="fv-master">${state.master}%</span>
        <div class="fader-track-wrap"><input type="range" class="v-fader" id="fs-master" min="0" max="100" value="${state.master}"/></div>
        <button class="fader-lbl-btn" style="cursor:default;color:#fca5a5;">${t.masterLabel}</button>
      </div>`;

    GROUP_ORDER.forEach((g) => {
      const members = getGroupMembers(g);
      const avg = members.length ? Math.round(members.reduce((s, f) => s + f.dimmer, 0) / members.length) : 0;
      const isSel = state.selection.mode === "group" && state.selection.groupId === g;
      const col = members[0] ? getFixtureEffectiveColor(members[0]).hex : GROUP_META[g].color;
      html += `
        <div class="fader-ch ${isSel ? "selected" : ""}">
          <div class="fader-top-bar" style="background:${col};opacity:${avg > 0 ? 1 : 0.28};"></div>
          <span class="fader-val" id="fv-${g}">${avg}%</span>
          <div class="fader-track-wrap"><input type="range" class="v-fader" data-grp="${g}" min="0" max="100" value="${avg}"/></div>
          <button class="fader-lbl-btn" data-opengrp="${g}" title="${t.groupsHint}">${t.groups[g]}</button>
        </div>`;
    });
    strip.innerHTML = html;

    const fsMaster = document.getElementById("fs-master");
    fsMaster.oninput = (e) => {
      state.master = Number(e.target.value);
      document.getElementById("fv-master").textContent = `${state.master}%`;
      persistDraftNow();
    };
    fsMaster.onchange = () => commitChange();
    strip.querySelectorAll("input[data-grp]").forEach((inp) => {
      inp.oninput = (e) => {
        const g = inp.dataset.grp;
        const val = Number(e.target.value);
        state.activeScene = null;
        getGroupMembers(g).forEach((f) => { f.dimmer = val; });
        document.getElementById(`fv-${g}`).textContent = `${val}%`;
        updateStaticChrome();
        renderLeftPanel();
        if (state.selection.mode !== "prop") renderRightPanel();
        persistDraftNow();
      };
      inp.onchange = () => commitChange();
    });
    strip.querySelectorAll("button[data-opengrp]").forEach((btn) => {
      btn.onclick = () => selectGroup(btn.dataset.opengrp, true);
    });
  }

  // === INSPECTOR DRET: GRUP / FOCUS INDIVIDUAL / ACTOR O ATREZZO ===
  function renderPropInspector(panel, p) {
    const t = T();
    const deg = Math.round((((p.rotY || 0) * 180) / Math.PI) % 360 + 360) % 360;
    const sc = p.scale || 1.0;

    panel.innerHTML = `
      <div class="insp-card">
        <div>
          <span class="insp-tag prop">${t.propInspectorTag}</span>
          <div class="insp-title">${pName(p)}</div>
          <div class="insp-sub">${t.propTypes[p.type]}</div>
        </div>

        <button class="btn btn-surface ${state.propMoveMode ? "active" : ""}" id="btn-prop-move" style="justify-content:center;border-color:rgba(16,185,129,0.45);color:#a7f3d0;">
          ${ICONS.move}<span>${t.propMoveBtn}</span>
        </button>

        <label class="checkbox-lbl">
          <input type="checkbox" id="in-prop-vis" ${p.visible !== false ? "checked" : ""}/>
          <span>${t.propVisible}</span>
        </label>

        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.propPosX}</span><strong id="v-px">${p.x.toFixed(2)} m</strong></div>
          <input type="range" class="pro-range" style="--slider-col:#10b981;" id="in-px" min="-4.3" max="4.3" step="0.05" value="${p.x}"/>
        </div>

        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.propPosZ}</span><strong id="v-pz">${p.z.toFixed(2)} m</strong></div>
          <input type="range" class="pro-range" style="--slider-col:#10b981;" id="in-pz" min="-6.1" max="-0.18" step="0.05" value="${p.z}"/>
        </div>

        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.propRotY}</span><strong id="v-prot">${deg}°</strong></div>
          <input type="range" class="pro-range" style="--slider-col:#10b981;" id="in-prot" min="0" max="360" step="5" value="${deg}"/>
        </div>

        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.propScale}</span><strong id="v-pscale">${Math.round(sc * 100)}%</strong></div>
          <input type="range" class="pro-range" style="--slider-col:#10b981;" id="in-pscale" min="0.6" max="1.5" step="0.05" value="${sc}"/>
        </div>

        ${p.type === "actor" ? `
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.propColor}</span></div>
          <div class="swatch-row" id="actor-colors">
            ${ACTOR_COLORS.map((hx) => `<button class="swatch ${p.color === hx ? "active" : ""}" data-acol="${hx}" style="background:${hx};"></button>`).join("")}
          </div>
        </div>` : ""}

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:4px;">
          <button class="btn btn-sm btn-surface" id="btn-prop-dup" style="justify-content:center;">${ICONS.copy}<span>${t.propDuplicate}</span></button>
          <button class="btn btn-sm btn-danger" id="btn-prop-del" style="justify-content:center;">${ICONS.trash}<span>${t.propDelete}</span></button>
        </div>
      </div>`;

    document.getElementById("btn-prop-move").onclick = () => {
      state.propMoveMode = !state.propMoveMode;
      state.aimMode = false;
      updateInteractiveBanner();
      renderRightPanel();
    };
    document.getElementById("in-prop-vis").onchange = (e) => {
      p.visible = e.target.checked;
      renderAllUI();
      commitChange();
    };
    const inPx = document.getElementById("in-px");
    inPx.oninput = (e) => {
      p.x = Number(e.target.value);
      document.getElementById("v-px").textContent = `${p.x.toFixed(2)} m`;
      if (state.leftTab === "props") renderLeftPanel();
      persistDraftNow();
    };
    inPx.onchange = () => commitChange();
    const inPz = document.getElementById("in-pz");
    inPz.oninput = (e) => {
      p.z = Number(e.target.value);
      document.getElementById("v-pz").textContent = `${p.z.toFixed(2)} m`;
      if (state.leftTab === "props") renderLeftPanel();
      persistDraftNow();
    };
    inPz.onchange = () => commitChange();
    const inProt = document.getElementById("in-prot");
    inProt.oninput = (e) => {
      const d = Number(e.target.value);
      p.rotY = (d * Math.PI) / 180;
      document.getElementById("v-prot").textContent = `${d}°`;
      persistDraftNow();
    };
    inProt.onchange = () => commitChange();
    const inPscale = document.getElementById("in-pscale");
    inPscale.oninput = (e) => {
      p.scale = Number(e.target.value);
      document.getElementById("v-pscale").textContent = `${Math.round(p.scale * 100)}%`;
      persistDraftNow();
    };
    inPscale.onchange = () => commitChange();
    const ac = document.getElementById("actor-colors");
    if (ac) ac.querySelectorAll(".swatch").forEach((b) => {
      b.onclick = () => { p.color = b.dataset.acol; renderRightPanel(); commitChange(); };
    });
    document.getElementById("btn-prop-dup").onclick = () => {
      const clone = {
        ...p,
        id: `${p.type}_${state.propSeq++}`,
        name_ca: `${p.name_ca} (2)`,
        name_es: `${p.name_es} (2)`,
        x: Number(Math.max(-4.1, Math.min(4.1, p.x + 0.65)).toFixed(2)),
        z: Number(Math.max(-6.0, Math.min(-0.3, p.z + 0.25)).toFixed(2)),
      };
      state.props.push(clone);
      selectProp(clone.id);
      commitChange();
    };
    document.getElementById("btn-prop-del").onclick = () => {
      state.props = state.props.filter((x) => x.id !== p.id);
      if (state.props.length > 0) selectProp(state.props[0].id);
      else selectGroup("frontal_white");
      commitChange();
    };
  }

  function renderRightPanel() {
    const panel = document.getElementById("right-panel");
    const t = T();

    if (state.selection.mode === "prop") {
      const p = getSelectedProp();
      if (p) { renderPropInspector(panel, p); return; }
      state.selection.mode = "group";
    }

    const targets = getSelectedFixtures();
    if (targets.length === 0) {
      panel.innerHTML = `<div class="empty-hint">${t.inspectorEmpty}</div>`;
      return;
    }

    const isGroup = state.selection.mode === "group";
    const lead = targets[0];
    const fType = isGroup ? (GROUP_META[state.selection.groupId]?.type || lead.type) : lead.type;
    const spec = FIXTURE_SPECS[fType];

    const avgOf = (fn) => Math.round(targets.reduce((s, f) => s + fn(f), 0) / targets.length);
    const sameOf = (fn) => targets.every((f) => fn(f) === fn(lead));

    const dimVal = avgOf((f) => f.dimmer);
    const dimTxt = sameOf((f) => f.dimmer) ? `${dimVal}%` : `~${dimVal}% (${t.mixedValue})`;
    const zoomVal = avgOf((f) => f.zoom);
    const zoomTxt = sameOf((f) => f.zoom) ? `${zoomVal}°` : `~${zoomVal}°`;
    const barnVal = avgOf((f) => f.barndoors);
    const focusVal = avgOf((f) => f.focus);
    const strobeVal = lead.strobe;

    const headerHtml = isGroup
      ? `<div>
          <span class="insp-tag group">${t.groupInspectorTag} · ${targets.length} ${t.fixturesInGroup}</span>
          <div class="insp-title">${t.groups[state.selection.groupId]}</div>
          <div class="insp-sub">${t.fixtureTypes[fType]}</div>
          <div class="member-chips">
            ${targets.map((mf) => `<button class="member-chip" data-jump="${mf.id}">${fName(mf)}</button>`).join("")}
          </div>
        </div>`
      : `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div>
            <span class="insp-tag single">${t.singleInspectorTag}</span>
            <div class="insp-title">${fName(lead)}</div>
            <div class="insp-sub">${t.fixtureTypes[lead.type]} · ${t.bars[lead.bar]}</div>
          </div>
          <span class="dmx-tag ${lead.dmx === null ? "unk" : ""}" style="font-size:11px;padding:3px 7px;">DMX ${lead.dmx ?? "?"}</span>
        </div>`;

    let specificHtml = "";
    if (fType === "fresnel") {
      const commonGel = sameOf((f) => f.gel) ? lead.gel : null;
      specificHtml = `
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.zoom}</span><strong id="v-zoom">${zoomTxt}</strong></div>
          <input type="range" class="pro-range" id="in-zoom" min="${spec.minZoom}" max="${spec.maxZoom}" value="${zoomVal}"/>
        </div>
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.gelFilter}</span></div>
          <div class="gel-grid" id="gel-grid">
            ${Object.keys(GEL_SPECS).map((gk) => {
              const hx = gk === "custom" ? lead.customColor : GEL_SPECS[gk].hex;
              return `<button class="gel-chip ${commonGel === gk ? "active" : ""}" data-gel="${gk}">
                <span class="gel-swatch" style="background:${hx};"></span><span>${t.gels[gk]}</span>
              </button>`;
            }).join("")}
          </div>
          ${commonGel === "custom" ? `<input type="color" id="in-custom-col" value="${lead.customColor}" style="height:30px;width:100%;border:none;background:none;cursor:pointer;margin-top:4px;"/>` : ""}
        </div>
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.barndoors}</span><strong id="v-barn">${barnVal}%</strong></div>
          <input type="range" class="pro-range" id="in-barn" min="0" max="100" value="${barnVal}"/>
        </div>
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.strobe}</span><strong id="v-strobe">${strobeVal} Hz</strong></div>
          <input type="range" class="pro-range" id="in-strobe" min="0" max="10" step="0.5" value="${strobeVal}"/>
        </div>`;
    } else if (fType === "recorte" || fType === "par_led") {
      const presets = [
        ["#FFF0D8", { r: 255, g: 240, b: 210, w: 255 }],
        ["#D8ECFF", { r: 160, g: 215, b: 255, w: 200 }],
        ["#FF3B30", { r: 255, g: 15, b: 15, w: 0 }],
        ["#FF9500", { r: 255, g: 130, b: 10, w: 0 }],
        ["#34C759", { r: 20, g: 255, b: 60, w: 0 }],
        ["#00C7FF", { r: 0, g: 210, b: 255, w: 0 }],
        ["#2563EB", { r: 20, g: 70, b: 255, w: 0 }],
        ["#D946EF", { r: 235, g: 30, b: 255, w: 0 }],
      ];
      const rVal = avgOf((f) => f.rgbw.r);
      const gVal = avgOf((f) => f.rgbw.g);
      const bVal = avgOf((f) => f.rgbw.b);
      const wVal = avgOf((f) => f.rgbw.w);
      specificHtml = `
        ${fType === "recorte" ? `
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.zoom}</span><strong id="v-zoom">${zoomTxt}</strong></div>
          <input type="range" class="pro-range" id="in-zoom" min="${spec.minZoom}" max="${spec.maxZoom}" value="${zoomVal}"/>
        </div>
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.focusSharpness}</span><strong id="v-focus">${focusVal}%</strong></div>
          <input type="range" class="pro-range" id="in-focus" min="0" max="100" value="${focusVal}"/>
        </div>` : ""}
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.rgbwMix}</span></div>
          <div class="swatch-row" id="rgbw-swatches">
            ${presets.map(([hx], idx) => `<button class="swatch" data-pidx="${idx}" style="background:${hx};"></button>`).join("")}
          </div>
          <div class="rgbw-grid">
            <div class="ctrl-block"><div class="ctrl-head"><span>R</span><strong id="v-r">${rVal}</strong></div><input type="range" class="pro-range" style="--slider-col:#ef4444;" id="in-r" min="0" max="255" value="${rVal}"/></div>
            <div class="ctrl-block"><div class="ctrl-head"><span>G</span><strong id="v-g">${gVal}</strong></div><input type="range" class="pro-range" style="--slider-col:#22c55e;" id="in-g" min="0" max="255" value="${gVal}"/></div>
            <div class="ctrl-block"><div class="ctrl-head"><span>B</span><strong id="v-b">${bVal}</strong></div><input type="range" class="pro-range" style="--slider-col:#3b82f6;" id="in-b" min="0" max="255" value="${bVal}"/></div>
            <div class="ctrl-block"><div class="ctrl-head"><span>W</span><strong id="v-w">${wVal}</strong></div><input type="range" class="pro-range" style="--slider-col:#f8fafc;" id="in-w" min="0" max="255" value="${wVal}"/></div>
          </div>
        </div>
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.strobe}</span><strong id="v-strobe">${strobeVal} Hz</strong></div>
          <input type="range" class="pro-range" id="in-strobe" min="0" max="10" step="0.5" value="${strobeVal}"/>
        </div>`;
    } else if (fType === "par_inc") {
      const allFrost = targets.every((f) => f.frost);
      specificHtml = `
        <label class="checkbox-lbl">
          <input type="checkbox" id="in-frost" ${allFrost ? "checked" : ""}/>
          <span>${t.frostDiffuser}</span>
        </label>`;
    } else if (fType === "moving_head") {
      const commonCol = sameOf((f) => f.mhColor) ? lead.mhColor : -1;
      const commonGobo = sameOf((f) => f.mhGobo) ? lead.mhGobo : -1;
      specificHtml = `
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.mhColorWheel}</span><strong>${commonCol >= 0 ? t.mhColors[commonCol] : t.mixedValue}</strong></div>
          <div class="swatch-row" id="mh-colors">
            ${MH_COLOR_WHEEL.map((hx, idx) => `<button class="swatch ${commonCol === idx ? "active" : ""}" data-mhc="${idx}" style="background:${hx};"></button>`).join("")}
          </div>
        </div>
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.mhGoboWheel}</span></div>
          <div class="gobo-grid" id="mh-gobos">
            ${t.gobos.map((gName, idx) => `<button class="btn btn-sm btn-surface ${commonGobo === idx ? "active" : ""}" data-mhg="${idx}" style="justify-content:center;">${gName}</button>`).join("")}
          </div>
        </div>
        ${isGroup ? `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
          <button class="btn btn-sm btn-surface" id="btn-mh-center" style="justify-content:center;">${t.mhFanCenter}</button>
          <button class="btn btn-sm btn-surface" id="btn-mh-spread" style="justify-content:center;">${t.mhFanSpread}</button>
        </div>` : ""}
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.strobe}</span><strong id="v-strobe">${strobeVal} Hz</strong></div>
          <input type="range" class="pro-range" id="in-strobe" min="0" max="10" step="0.5" value="${strobeVal}"/>
        </div>`;
    }

    const aimCardHtml = !isGroup
      ? `<div class="insp-card">
          <div class="section-label" style="margin:0;"><span>${t.aimCoords}</span></div>
          <div style="display:grid;grid-template-columns:1fr auto;gap:5px;">
            <button class="btn btn-surface ${state.aimMode ? "active" : ""}" id="btn-aim-mode" style="justify-content:center;">${ICONS.target}<span>${t.aimModeBtn}</span></button>
            <button class="btn btn-surface" id="btn-focus-cam" title="${t.focusCamBtn}">${ICONS.eye}</button>
          </div>
          <div class="ctrl-block">
            <div class="ctrl-head"><span>X (Esq ↔ Dreta)</span><strong id="v-tx">${lead.target.x.toFixed(2)} m</strong></div>
            <input type="range" class="pro-range" id="in-tx" min="-4.5" max="4.5" step="0.05" value="${lead.target.x}"/>
          </div>
          <div class="ctrl-block">
            <div class="ctrl-head"><span>Z (Fons ↔ Corbata)</span><strong id="v-tz">${lead.target.z.toFixed(2)} m</strong></div>
            <input type="range" class="pro-range" id="in-tz" min="-6.2" max="0.2" step="0.05" value="${lead.target.z}"/>
          </div>
          <button class="btn btn-sm" id="btn-aim-reset" style="justify-content:center;">${ICONS.reset}<span>${t.aimReset}</span></button>
        </div>`
      : "";

    panel.innerHTML = `
      <div class="insp-card">
        ${headerHtml}
        <div class="action-row">
          <button class="btn btn-sm btn-surface ${dimVal > 0 ? "active" : ""}" id="btn-on" style="justify-content:center;">${t.onBtn} 100%</button>
          <button class="btn btn-sm btn-surface" id="btn-off" style="justify-content:center;">${t.offBtn}</button>
          <button class="btn btn-sm btn-surface" id="btn-solo" style="justify-content:center;">${isGroup ? t.soloGroupBtn : t.soloBtn}</button>
        </div>
        <div class="ctrl-block">
          <div class="ctrl-head"><span>${t.dimmer}</span><strong id="v-dim">${dimTxt}</strong></div>
          <input type="range" class="pro-range" id="in-dim" min="0" max="100" value="${dimVal}"/>
        </div>
        ${specificHtml}
      </div>
      ${aimCardHtml}
    `;

    panel.querySelectorAll(".member-chip").forEach((b) => { b.onclick = () => selectSingle(b.dataset.jump); });
    document.getElementById("btn-on").onclick = () => { targets.forEach((f) => { f.dimmer = 100; }); state.activeScene = null; renderAllUI(); commitChange(); };
    document.getElementById("btn-off").onclick = () => { targets.forEach((f) => { f.dimmer = 0; }); state.activeScene = null; renderAllUI(); commitChange(); };
    document.getElementById("btn-solo").onclick = () => {
      const keep = new Set(targets.map((f) => f.id));
      state.fixtures.forEach((f) => { f.dimmer = keep.has(f.id) ? 100 : 0; });
      state.activeScene = null;
      renderAllUI();
      commitChange();
    };
    const inDim = document.getElementById("in-dim");
    inDim.oninput = (e) => {
      const v = Number(e.target.value);
      targets.forEach((f) => { f.dimmer = v; });
      document.getElementById("v-dim").textContent = `${v}%`;
      state.activeScene = null;
      updateStaticChrome();
      renderLeftPanel();
      renderFaders();
      persistDraftNow();
    };
    inDim.onchange = () => commitChange();
    const inZoom = document.getElementById("in-zoom");
    if (inZoom) {
      inZoom.oninput = (e) => {
        const v = Number(e.target.value);
        targets.forEach((f) => { f.zoom = v; });
        document.getElementById("v-zoom").textContent = `${v}°`;
        persistDraftNow();
      };
      inZoom.onchange = () => commitChange();
    }
    const gelGrid = document.getElementById("gel-grid");
    if (gelGrid) gelGrid.querySelectorAll(".gel-chip").forEach((b) => {
      b.onclick = () => { targets.forEach((f) => { f.gel = b.dataset.gel; }); renderAllUI(); commitChange(); };
    });
    const inCustom = document.getElementById("in-custom-col");
    if (inCustom) {
      inCustom.oninput = (e) => {
        targets.forEach((f) => { f.customColor = e.target.value; });
        renderLeftPanel(); renderFaders(); persistDraftNow();
      };
      inCustom.onchange = () => commitChange();
    }
    const inBarn = document.getElementById("in-barn");
    if (inBarn) {
      inBarn.oninput = (e) => {
        const v = Number(e.target.value);
        targets.forEach((f) => { f.barndoors = v; });
        document.getElementById("v-barn").textContent = `${v}%`;
        persistDraftNow();
      };
      inBarn.onchange = () => commitChange();
    }
    const inFocus = document.getElementById("in-focus");
    if (inFocus) {
      inFocus.oninput = (e) => {
        const v = Number(e.target.value);
        targets.forEach((f) => { f.focus = v; });
        document.getElementById("v-focus").textContent = `${v}%`;
        persistDraftNow();
      };
      inFocus.onchange = () => commitChange();
    }
    const inStrobe = document.getElementById("in-strobe");
    if (inStrobe) {
      inStrobe.oninput = (e) => {
        const v = Number(e.target.value);
        targets.forEach((f) => { f.strobe = v; });
        document.getElementById("v-strobe").textContent = `${v} Hz`;
        persistDraftNow();
      };
      inStrobe.onchange = () => commitChange();
    }
    const inFrost = document.getElementById("in-frost");
    if (inFrost) inFrost.onchange = (e) => { targets.forEach((f) => { f.frost = e.target.checked; }); commitChange(); };

    ["r", "g", "b", "w"].forEach((ch) => {
      const el = document.getElementById(`in-${ch}`);
      if (el) {
        el.oninput = (e) => {
          const v = Number(e.target.value);
          targets.forEach((f) => { f.rgbw[ch] = v; });
          document.getElementById(`v-${ch}`).textContent = v;
          renderLeftPanel(); renderFaders(); persistDraftNow();
        };
        el.onchange = () => commitChange();
      }
    });
    const swWrap = document.getElementById("rgbw-swatches");
    if (swWrap) {
      const presets = [
        { r: 255, g: 240, b: 210, w: 255 }, { r: 160, g: 215, b: 255, w: 200 },
        { r: 255, g: 15, b: 15, w: 0 }, { r: 255, g: 130, b: 10, w: 0 },
        { r: 20, g: 255, b: 60, w: 0 }, { r: 0, g: 210, b: 255, w: 0 },
        { r: 20, g: 70, b: 255, w: 0 }, { r: 235, g: 30, b: 255, w: 0 },
      ];
      swWrap.querySelectorAll(".swatch").forEach((b) => {
        b.onclick = () => {
          const pr = presets[Number(b.dataset.pidx)];
          targets.forEach((f) => { f.rgbw = { ...pr }; });
          renderAllUI();
          commitChange();
        };
      });
    }
    const mhCols = document.getElementById("mh-colors");
    if (mhCols) mhCols.querySelectorAll(".swatch").forEach((b) => {
      b.onclick = () => { const idx = Number(b.dataset.mhc); targets.forEach((f) => { f.mhColor = idx; }); renderAllUI(); commitChange(); };
    });
    const mhGobos = document.getElementById("mh-gobos");
    if (mhGobos) mhGobos.querySelectorAll("button").forEach((b) => {
      b.onclick = () => { const idx = Number(b.dataset.mhg); targets.forEach((f) => { f.mhGobo = idx; }); renderRightPanel(); commitChange(); };
    });
    const mhCenter = document.getElementById("btn-mh-center");
    if (mhCenter) mhCenter.onclick = () => { targets.forEach((f) => { f.target = { x: 0, y: THEATRE_GEO.stageHeight + 0.3, z: -2.2 }; }); commitChange(); };
    const mhSpread = document.getElementById("btn-mh-spread");
    if (mhSpread) mhSpread.onclick = () => {
      const xs = [-2.4, -0.8, 0.8, 2.4];
      targets.forEach((f, idx) => { f.target = { x: xs[idx % 4], y: THEATRE_GEO.stageHeight, z: -2.0 }; });
      commitChange();
    };

    if (!isGroup) {
      document.getElementById("btn-aim-mode").onclick = () => {
        state.aimMode = !state.aimMode;
        state.propMoveMode = false;
        updateInteractiveBanner();
        renderRightPanel();
      };
      document.getElementById("btn-focus-cam").onclick = () => {
        const wp = lightEngine.getFixtureWorldPos(lead);
        if (wp) stageCtx.focusOnWorldPoint(wp);
      };
      const inTx = document.getElementById("in-tx");
      const inTz = document.getElementById("in-tz");
      inTx.oninput = (e) => { lead.target.x = Number(e.target.value); document.getElementById("v-tx").textContent = `${lead.target.x.toFixed(2)} m`; persistDraftNow(); };
      inTx.onchange = () => commitChange();
      inTz.oninput = (e) => { lead.target.z = Number(e.target.value); document.getElementById("v-tz").textContent = `${lead.target.z.toFixed(2)} m`; persistDraftNow(); };
      inTz.onchange = () => commitChange();
      document.getElementById("btn-aim-reset").onclick = () => { lead.target = defaultTargetFor(lead.bar, lead.x, lead.dir); renderRightPanel(); commitChange(); };
    }
  }

  // =========================================================================
  // STUDIO MODAL DE MUNTATGE AVANÇAT, MAGATZEM VISUAL I PATCH DMX PRO (512 CH)
  // =========================================================================
  function openStudioModal(tab) {
    if (tab) state.studioTab = tab;
    state.studioOpen = true;
    cancelInteractiveModes();
    const sel = state.fixtures.find((x) => x.id === state.studioFixtureId && x.bar) || state.fixtures.find((x) => x.bar !== null);
    if (sel) state.studioFixtureId = sel.id;
    document.getElementById("studio-modal").classList.add("open");
    renderStudioModal();
    updateStaticChrome();
  }

  function closeStudioModal() {
    state.studioOpen = false;
    document.getElementById("studio-modal").classList.remove("open");
    renderAllUI();
  }

  function renderStudioModal() {
    if (!state.studioOpen) return;
    const t = T();
    const wrap = document.getElementById("studio-modal-inner");
    // Preservar posició d'scroll en re-renderitzar (ex. en editar un canal DMX de la fila 28!)
    const prevTableScroll = wrap.querySelector(".dmx-table-scroll")?.scrollTop || 0;
    const prevDmxScroll = wrap.querySelector(".studio-dmx-wrap")?.scrollTop || 0;
    const prevWhScroll = wrap.querySelector(".studio-wh-wrap")?.scrollTop || 0;
    const whCount = state.fixtures.filter((x) => x.bar === null).length;
    const modified = window.TC_EXPORT.isRigModified(state.fixtures);
    const { slots, collidingIds, occupiedCount } = buildDmxUniverseInfo();

    let bodyHtml = "";
    if (state.studioTab === "bars") {
      bodyHtml = renderStudioBarsHtml(t);
    } else if (state.studioTab === "warehouse") {
      bodyHtml = renderStudioWarehouseHtml(t);
    } else {
      bodyHtml = renderStudioDmxHtml(t, slots, collidingIds, occupiedCount);
    }

    wrap.innerHTML = `
      <div class="studio-hdr">
        <div class="studio-title-wrap">
          <div class="studio-title-row">
            <h2>${t.studioTitle}</h2>
            <span class="status-pill ${modified ? "status-modified" : "status-official"}">${modified ? t.modifiedBadge : t.officialBadge}</span>
          </div>
          <span class="studio-sub">${t.studioSubtitle}</span>
        </div>

        <div class="studio-tabs">
          <button class="studio-tab ${state.studioTab === "bars" ? "active" : ""}" data-stab="bars">${ICONS.bars}<span>${t.studioTabBars}</span></button>
          <button class="studio-tab ${state.studioTab === "warehouse" ? "active" : ""}" data-stab="warehouse">${ICONS.box}<span>${t.studioTabWarehouse} (${whCount})</span></button>
          <button class="studio-tab ${state.studioTab === "dmx" ? "active" : ""}" data-stab="dmx">
            ${ICONS.grid}<span>${t.studioTabDmx}</span>
            ${collidingIds.size > 0 ? `<span class="dmx-status-badge err">${collidingIds.size}</span>` : ""}
          </button>
        </div>

        <div class="top-group">
          <button class="btn btn-sm btn-surface" id="btn-studio-reset">${ICONS.reset}<span>${t.resetHouse}</span></button>
          <button class="btn btn-sm btn-primary" id="btn-studio-close">${ICONS.close}<span>${t.closeBtn}</span></button>
        </div>
      </div>

      <div class="studio-notice-bar">
        <span>⚠ ${t.riggingHint}</span>
        <span style="color:var(--text-3);font-size:10.6px;">${state.studioTab === "bars" ? t.studioDragHint : ""}</span>
      </div>

      <div class="studio-body">${bodyHtml}</div>
    `;

    // Header events
    wrap.querySelectorAll(".studio-tab").forEach((b) => {
      b.onclick = () => { state.studioTab = b.dataset.stab; renderStudioModal(); };
    });
    document.getElementById("btn-studio-close").onclick = closeStudioModal;
    document.getElementById("btn-studio-reset").onclick = () => {
      resetToOfficialHousePlot();
      renderStudioModal();
    };

    if (state.studioTab === "bars") bindStudioBarsEvents(wrap);
    else if (state.studioTab === "warehouse") {
      bindStudioWarehouseEvents(wrap);
      const whEl = wrap.querySelector(".studio-wh-wrap");
      if (whEl) whEl.scrollTop = prevWhScroll;
    } else {
      bindStudioDmxEvents(wrap, slots);
      const dmxEl = wrap.querySelector(".studio-dmx-wrap");
      const tblEl = wrap.querySelector(".dmx-table-scroll");
      if (dmxEl) dmxEl.scrollTop = prevDmxScroll;
      if (tblEl) tblEl.scrollTop = prevTableScroll;
    }
  }

  function renderStudioBarsHtml(t) {
    const xToPct = (x) => ((x + 5.0) / 10.0) * 100;
    const barOrder = ["barra3", "barra2", "barra1", "proscenio", "frontal"];
    const selF = state.fixtures.find((x) => x.id === state.studioFixtureId && x.bar !== null) || state.fixtures.find((x) => x.bar !== null);
    if (selF) state.studioFixtureId = selF.id;

    const lanesHtml = barOrder.map((bk) => {
      const cfg = THEATRE_GEO.bars[bk];
      const items = state.fixtures.filter((f) => f.bar === bk).sort((a, b) => a.x - b.x);
      const spanLeft = xToPct(-cfg.length / 2);
      const spanW = (cfg.length / 10.0) * 100;
      const nodesHtml = items.map((f) => {
        const st = fixtureBadgeStyle(f);
        const leftPct = xToPct(f.x);
        const isSel = selF && f.id === selF.id;
        return `<div class="bar-node ${isSel ? "selected" : ""}" data-nodeid="${f.id}" style="left:${leftPct.toFixed(2)}%;" title="${fName(f)} · X=${f.x.toFixed(2)}m · DMX ${f.dmx ?? "?"}">
          <div class="bar-node-pill" style="background:${st.bg};color:${st.fg};">${st.lbl}</div>
          <span class="bar-node-dmx">${f.dmx ?? "?"}</span>
        </div>`;
      }).join("");

      return `<div class="bar-lane" data-lane="${bk}">
        <div class="bar-lane-hdr">
          <span>${t.bars[bk]} <span style="color:var(--text-3);font-weight:500;">(${items.length})</span></span>
          <span class="bar-lane-meta">${cfg.length.toFixed(1)} m · h = ${cfg.yAboveStage.toFixed(2)} m</span>
        </div>
        <div class="bar-track-area" data-track="${bk}">
          <div class="bar-pipe-span ${bk === "frontal" ? "truss" : ""}" style="left:${spanLeft.toFixed(2)}%;width:${spanW.toFixed(2)}%;"></div>
          ${nodesHtml}
        </div>
      </div>`;
    }).join("");

    // Inspector dret dins el Studio
    let sideHtml = `<div class="empty-hint">${t.studioSelectFixture}</div>`;
    if (selF) {
      const bCfg = THEATRE_GEO.bars[selF.bar];
      const barOpts = ["frontal", "proscenio", "barra1", "barra2", "barra3"]
        .map((bk) => `<option value="${bk}" ${selF.bar === bk ? "selected" : ""}>${t.bars[bk]}</option>`).join("");
      const dirOpts = [["up", t.dirUp], ["cenital", t.dirCenital], ["down", t.dirDown], ["right", t.dirRight], ["left", t.dirLeft]]
        .map(([dk, lbl]) => `<option value="${dk}" ${selF.dir === dk ? "selected" : ""}>${lbl}</option>`).join("");

      sideHtml = `
        <div class="insp-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div>
              <span class="insp-tag single">${t.bars[selF.bar]}</span>
              <div class="insp-title">${fName(selF)}</div>
              <div class="insp-sub">${t.fixtureTypes[selF.type]}</div>
            </div>
            <span class="dmx-tag ${selF.dmx === null ? "unk" : ""}" style="font-size:11px;padding:3px 7px;">DMX ${selF.dmx ?? "?"}</span>
          </div>

          <div class="ctrl-block">
            <div class="ctrl-head"><span>${t.barLabel}</span></div>
            <select class="select-pro" id="st-bar">${barOpts}</select>
          </div>

          <div class="ctrl-block">
            <div class="ctrl-head"><span>${t.posXLabel}</span><strong id="st-vx">${selF.x.toFixed(2)} m</strong></div>
            <input type="range" class="pro-range" id="st-x" min="${-bCfg.halfSpan}" max="${bCfg.halfSpan}" step="0.05" value="${selF.x}"/>
            <span style="font-size:10px;color:var(--text-3);">${t.bocaHint}</span>
          </div>

          <div class="ctrl-block">
            <div class="ctrl-head"><span>${t.orientationLabel}</span></div>
            <select class="select-pro" id="st-dir">${dirOpts}</select>
          </div>

          ${selF.type === "fresnel" ? `
          <div class="ctrl-block">
            <div class="ctrl-head"><span>${t.gelFilter}</span></div>
            <div class="gel-grid" id="st-gel-grid">
              ${["none", "lee201", "lee202", "lee152", "lee162", "lee147"].map((gk) => `
                <button class="gel-chip ${selF.gel === gk ? "active" : ""}" data-stgel="${gk}">
                  <span class="gel-swatch" style="background:${GEL_SPECS[gk].hex};"></span><span>${t.gels[gk]}</span>
                </button>`).join("")}
            </div>
          </div>` : ""}

          <div class="ctrl-block">
            <div class="ctrl-head"><span>${t.studioDmxCols.ch} (${FIXTURE_SPECS[selF.type].channels} ch)</span></div>
            <input type="number" inputmode="numeric" class="select-pro" id="st-dmx" min="1" max="512" placeholder="?" value="${selF.dmx ?? ""}" style="font-family:Consolas,monospace;font-weight:700;"/>
          </div>

          <button class="btn btn-sm btn-danger" id="st-unhang" style="justify-content:center;">${ICONS.box}<span>${t.unhangBtn}</span></button>
        </div>`;
    }

    const heightsHtml = `
      <div class="insp-card">
        <div class="section-label" style="margin:0;"><span>${t.barHeightsTitle}</span></div>
        ${["barra1", "barra2", "barra3"].map((bk) => {
          const bc = THEATRE_GEO.bars[bk];
          return `<div class="ctrl-block">
            <div class="ctrl-head"><span>${t.bars[bk]}</span><strong id="st-bh-${bk}">${bc.yAboveStage.toFixed(2)} m</strong></div>
            <input type="range" class="pro-range" data-stbh="${bk}" min="${bc.minY}" max="${bc.maxY}" step="0.05" value="${bc.yAboveStage}"/>
          </div>`;
        }).join("")}
      </div>`;

    return `
      <div class="studio-bars-layout">
        <div class="bar-editor-stage">
          <div class="stage-dir-label">▲ ${t.studioBackstage} ▲</div>
          <div class="bar-lanes-box" id="bar-lanes-box">
            <div class="mouth-guide-left"></div>
            <div class="mouth-guide-right"></div>
            <div class="center-guide"></div>
            <div class="mouth-badge">${t.studioMouthGuide}</div>
            ${lanesHtml}
            <div class="bar-ruler">
              <span>-5,0 m</span><span>-3,67 m</span><span>-2,0 m</span><span>0,0 m</span><span>+2,0 m</span><span>+3,67 m</span><span>+5,0 m</span>
            </div>
          </div>
          <div class="stage-dir-label">▼ ${t.studioAudience} ▼</div>
        </div>
        <div class="studio-side-insp">
          ${sideHtml}
          ${heightsHtml}
        </div>
      </div>`;
  }

  function bindStudioBarsEvents(wrap) {
    const lanesBox = wrap.querySelector("#bar-lanes-box");
    const selF = state.fixtures.find((x) => x.id === state.studioFixtureId && x.bar !== null);

    // Arrossegar i deixar anar focus sobre les 5 barres!
    wrap.querySelectorAll(".bar-node").forEach((node) => {
      node.onpointerdown = (e) => {
        e.preventDefault();
        const fid = node.dataset.nodeid;
        const fx = state.fixtures.find((x) => x.id === fid);
        if (!fx) return;
        state.studioFixtureId = fid;
        state.selection = { mode: "single", groupId: fx.group, fixtureId: fid, propId: state.selection.propId };
        node.setPointerCapture(e.pointerId);

        const lanes = Array.from(wrap.querySelectorAll(".bar-lane"));
        let activeDropBar = fx.bar;
        const startX = e.clientX, startY = e.clientY;
        let isDragging = false;

        const onMove = (mv) => {
          if (!isDragging && Math.hypot(mv.clientX - startX, mv.clientY - startY) < 4) return;
          isDragging = true;
          const trackRect = lanesBox.getBoundingClientRect();
          const relX = (mv.clientX - trackRect.left) / trackRect.width;
          let meterX = relX * 10.0 - 5.0;

          // Detectar si l'usuari arrossega verticalment a una altra barra
          let targetBar = fx.bar;
          lanes.forEach((ln) => {
            const r = ln.getBoundingClientRect();
            const hit = mv.clientY >= r.top && mv.clientY <= r.bottom;
            ln.classList.toggle("drop-hover", hit && ln.dataset.lane !== fx.bar);
            if (hit) targetBar = ln.dataset.lane;
          });
          activeDropBar = targetBar;

          const bCfg = THEATRE_GEO.bars[targetBar];
          meterX = Math.max(-bCfg.halfSpan, Math.min(bCfg.halfSpan, Math.round(meterX * 20) / 20));
          const dx = meterX - fx.x;
          fx.x = meterX;
          if (fx.dir === "cenital") fx.target.x += dx;

          node.style.left = `${(((fx.x + 5.0) / 10.0) * 100).toFixed(2)}%`;
          const vxEl = wrap.querySelector("#st-vx");
          const sxEl = wrap.querySelector("#st-x");
          if (vxEl && state.studioFixtureId === fx.id) vxEl.textContent = `${fx.x.toFixed(2)} m`;
          if (sxEl && state.studioFixtureId === fx.id) sxEl.value = fx.x;
        };

        const onUp = () => {
          node.removeEventListener("pointermove", onMove);
          node.removeEventListener("pointerup", onUp);
          lanes.forEach((ln) => ln.classList.remove("drop-hover"));
          if (activeDropBar && activeDropBar !== fx.bar) {
            fx.bar = activeDropBar;
            const bc = THEATRE_GEO.bars[fx.bar];
            fx.x = Math.max(-bc.halfSpan, Math.min(bc.halfSpan, fx.x));
            fx.dir = fx.bar === "barra3" ? "down" : fx.bar === "barra1" || fx.bar === "barra2" ? "cenital" : "up";
            fx.target = defaultTargetFor(fx.bar, fx.x, fx.dir);
          }
          renderStudioModal();
          updateStaticChrome();
          if (isDragging) commitChange();
        };

        node.addEventListener("pointermove", onMove);
        node.addEventListener("pointerup", onUp);
      };
    });

    if (selF) {
      const stBar = wrap.querySelector("#st-bar");
      if (stBar) stBar.onchange = (e) => {
        selF.bar = e.target.value;
        const bc = THEATRE_GEO.bars[selF.bar];
        selF.x = Math.max(-bc.halfSpan, Math.min(bc.halfSpan, selF.x));
        selF.dir = selF.bar === "barra3" ? "down" : selF.bar === "barra1" || selF.bar === "barra2" ? "cenital" : "up";
        selF.target = defaultTargetFor(selF.bar, selF.x, selF.dir);
        renderStudioModal();
        commitChange();
      };
      const stX = wrap.querySelector("#st-x");
      if (stX) {
        stX.oninput = (e) => {
          const v = Number(e.target.value);
          const dx = v - selF.x;
          selF.x = v;
          if (selF.dir === "cenital") selF.target.x += dx;
          wrap.querySelector("#st-vx").textContent = `${v.toFixed(2)} m`;
          const nd = wrap.querySelector(`.bar-node[data-nodeid="${selF.id}"]`);
          if (nd) nd.style.left = `${(((v + 5.0) / 10.0) * 100).toFixed(2)}%`;
          persistDraftNow();
        };
        stX.onchange = () => commitChange();
      }
      const stDir = wrap.querySelector("#st-dir");
      if (stDir) stDir.onchange = (e) => {
        selF.dir = e.target.value;
        selF.target = defaultTargetFor(selF.bar, selF.x, selF.dir);
        renderStudioModal();
        commitChange();
      };
      wrap.querySelectorAll("button[data-stgel]").forEach((b) => {
        b.onclick = () => { selF.gel = b.dataset.stgel; renderStudioModal(); commitChange(); };
      });
      const stDmx = wrap.querySelector("#st-dmx");
      if (stDmx) stDmx.onchange = () => {
        const v = stDmx.value.trim();
        selF.dmx = v === "" ? null : Math.max(1, Math.min(512, parseInt(v, 10) || 1));
        renderStudioModal();
        commitChange();
      };
      const stUnhang = wrap.querySelector("#st-unhang");
      if (stUnhang) stUnhang.onclick = () => {
        selF.bar = null;
        selF.dimmer = 0;
        const next = state.fixtures.find((x) => x.bar !== null);
        state.studioFixtureId = next ? next.id : null;
        renderStudioModal();
        commitChange();
      };
    }

    wrap.querySelectorAll("input[data-stbh]").forEach((inp) => {
      inp.oninput = (e) => {
        const bk = inp.dataset.stbh, val = Number(e.target.value);
        stageCtx.updateBarHeight(bk, val);
        wrap.querySelector(`#st-bh-${bk}`).textContent = `${val.toFixed(2)} m`;
        persistDraftNow();
      };
      inp.onchange = () => commitChange();
    });
  }

  function renderStudioWarehouseHtml(t) {
    const wh = state.fixtures.filter((x) => x.bar === null);
    const barOpts = ["frontal", "proscenio", "barra1", "barra2", "barra3"]
      .map((bk) => `<option value="${bk}">${t.bars[bk]}</option>`).join("");

    const types = ["fresnel", "recorte", "par_led", "par_inc", "moving_head"];
    const statsHtml = `<div class="wh-summary-strip">
      ${types.map((tp) => {
        const total = state.fixtures.filter((f) => f.type === tp).length;
        const hung = state.fixtures.filter((f) => f.type === tp && f.bar !== null).length;
        return `<div class="wh-stat-card">
          <div class="wh-svg-badge" style="width:36px;height:36px;">${fixtureSvgIcon(tp)}</div>
          <div>
            <div class="wh-stat-val">${hung}<span style="color:var(--text-3);font-size:12px;">/${total}</span></div>
            <div class="wh-stat-lbl">${t.fixtureTypes[tp].split(" · ")[0]}</div>
          </div>
        </div>`;
      }).join("")}
    </div>`;

    const cardsHtml = wh.length === 0
      ? `<div class="empty-hint" style="padding:48px;">${t.warehouseEmpty}</div>`
      : `<div class="wh-cards-grid">
          ${wh.map((item) => {
            const sp = FIXTURE_SPECS[item.type];
            return `<div class="wh-card">
              <div class="wh-card-head">
                <div class="wh-svg-badge">${fixtureSvgIcon(item.type)}</div>
                <div>
                  <div class="wh-card-title">${fName(item)}</div>
                  <div class="wh-card-model">${sp.model}</div>
                </div>
              </div>
              <div class="wh-meta-pills">
                <span class="wh-pill">${sp.channels} ch DMX</span>
                <span class="wh-pill">${sp.watts} W</span>
                <span class="wh-pill">DMX: ${item.dmx ?? "?"}</span>
              </div>
              <div style="display:flex;gap:6px;align-items:center;margin-top:auto;">
                <select class="select-pro" style="padding:5px 7px;font-size:11.2px;" id="st-whbar-${item.id}">${barOpts}</select>
                <button class="btn btn-sm btn-primary" data-sthang="${item.id}" style="padding:6px 11px;">${t.hangBtn}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;

    return `
      <div class="studio-wh-wrap">
        ${statsHtml}
        <div class="section-label" style="margin:2px 0 0;"><span>${t.warehouseTitle}</span><span>${wh.length} ${t.studioWhAvailable}</span></div>
        ${cardsHtml}
      </div>`;
  }

  function bindStudioWarehouseEvents(wrap) {
    wrap.querySelectorAll("button[data-sthang]").forEach((b) => {
      b.onclick = () => {
        const item = state.fixtures.find((x) => x.id === b.dataset.sthang);
        const selBar = wrap.querySelector(`#st-whbar-${item.id}`).value;
        if (item) {
          const freeX = findFreeXOnBar(selBar);
          item.bar = selBar;
          item.x = freeX;
          item.dir = selBar === "barra3" ? "down" : selBar === "barra1" || selBar === "barra2" ? "cenital" : "up";
          item.target = defaultTargetFor(selBar, item.x, item.dir);
          item.dimmer = 70;
          state.studioFixtureId = item.id;
          state.selection = { mode: "single", groupId: item.group, fixtureId: item.id, propId: state.selection.propId };
          state.studioTab = "bars";
          renderStudioModal();
          commitChange();
        }
      };
    });
  }

  function renderStudioDmxHtml(t, slots, collidingIds, occupiedCount) {
    const barRank = { frontal: 0, proscenio: 1, barra1: 2, barra2: 3, barra3: 4 };
    const hung = state.fixtures
      .filter((x) => x.bar !== null)
      .sort((a, b) => (barRank[a.bar] - barRank[b.bar]) || (a.x - b.x));
    const filtered = state.dmxBarFilter === "all" ? hung : hung.filter((x) => x.bar === state.dmxBarFilter);

    // 16 files × 32 columnes = 512 canals exactes
    let rowsHtml = "";
    for (let r = 0; r < 16; r++) {
      const startCh = r * 32 + 1;
      let cells = "";
      for (let c = 0; c < 32; c++) {
        const ch = startCh + c;
        const occ = slots[ch];
        let cls = "dmx-cell";
        let style = "";
        let dataFix = "";
        if (occ.length > 1) {
          cls += " colliding";
          dataFix = occ[0].fixture.id;
        } else if (occ.length === 1) {
          const fx = occ[0].fixture;
          const st = fixtureBadgeStyle(fx);
          style = `background:${st.bg};opacity:${occ[0].isStart ? "1" : "0.72"};`;
          if (occ[0].isStart) cls += " occ-start";
          if (fx.id === state.studioFixtureId) cls += " highlighted";
          dataFix = fx.id;
        }
        cells += `<div class="${cls}" data-ch="${ch}" data-cfix="${dataFix}" style="${style}"></div>`;
      }
      rowsHtml += `<div class="dmx-map-row"><span class="dmx-row-lbl">${startCh}</span>${cells}</div>`;
    }

    const filterBtns = [
      ["all", t.studioDmxFilterAll],
      ["frontal", t.bars.frontal],
      ["proscenio", t.bars.proscenio],
      ["barra1", t.bars.barra1],
      ["barra2", t.bars.barra2],
      ["barra3", t.bars.barra3],
    ].map(([fk, lbl]) => `<button class="btn btn-sm btn-surface ${state.dmxBarFilter === fk ? "active" : ""}" data-dmxflt="${fk}">${lbl}</button>`).join("");

    return `
      <div class="studio-dmx-wrap">
        <div class="dmx-universe-card">
          <div class="dmx-uni-top">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <strong style="font-size:12.6px;">${t.studioDmxMapTitle}</strong>
              <span class="dmx-status-badge ${collidingIds.size > 0 ? "err" : "ok"}">
                ${collidingIds.size > 0 ? `${t.dmxCollisionWarn} ${collidingIds.size}` : t.dmxOk}
              </span>
              <span style="font-family:Consolas,monospace;font-size:11px;color:var(--text-2);">${occupiedCount} / 512 ch (${Math.round((occupiedCount / 512) * 100)}%)</span>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-sm btn-primary" id="st-dmx-auto">${t.dmxAutoPatch}</button>
              <button class="btn btn-sm btn-surface" id="st-dmx-reset">${t.dmxResetPatch}</button>
            </div>
          </div>

          <div class="dmx-hover-readout" id="dmx-hover-readout">${t.dmxHint}</div>
          <div class="dmx-map-rows" id="dmx-map-rows">${rowsHtml}</div>

          <div class="dmx-legend">
            <span class="dmx-leg-item"><span class="dmx-leg-dot" style="background:#fde68a;"></span>Fresnel N</span>
            <span class="dmx-leg-item"><span class="dmx-leg-dot" style="background:#38bdf8;"></span>Fresnel F</span>
            <span class="dmx-leg-item"><span class="dmx-leg-dot" style="background:#fb923c;"></span>Fresnel C</span>
            <span class="dmx-leg-item"><span class="dmx-leg-dot" style="background:#2dd4bf;"></span>Retall RGBW</span>
            <span class="dmx-leg-item"><span class="dmx-leg-dot" style="background:#c084fc;"></span>PAR LED</span>
            <span class="dmx-leg-item"><span class="dmx-leg-dot" style="background:#f59e0b;"></span>PAR 64</span>
            <span class="dmx-leg-item"><span class="dmx-leg-dot" style="background:#818cf8;"></span>Cap Mòbil</span>
            <span class="dmx-leg-item"><span class="dmx-leg-dot" style="background:#ef4444;"></span>${t.studioDmxCollision}</span>
            <span class="dmx-leg-item"><span class="dmx-leg-dot" style="background:rgba(255,255,255,0.12);"></span>${t.studioDmxFree}</span>
          </div>
        </div>

        <div class="dmx-pro-table-wrap">
          <div class="dmx-filter-bar">
            <div style="display:flex;gap:4px;flex-wrap:wrap;">${filterBtns}</div>
            <span style="font-size:11px;color:var(--text-3);">${filtered.length} ${t.tabFixtures.toLowerCase()}</span>
          </div>
          <div class="dmx-table-scroll">
          <table class="dmx-pro-table">
            <thead>
              <tr>
                <th>${t.studioDmxCols.fixture}</th>
                <th>${t.studioDmxCols.bar}</th>
                <th class="col-model">${t.studioDmxCols.type}</th>
                <th class="col-ch">${t.studioDmxCols.footprint}</th>
                <th>${t.studioDmxCols.ch}</th>
                <th>${t.studioDmxCols.span}</th>
                <th>${t.studioDmxCols.status}</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((hf) => {
                const sp = FIXTURE_SPECS[hf.type];
                const rng = hf.dmx !== null ? `${hf.dmx} – ${hf.dmx + sp.channels - 1}` : "—";
                const isCol = collidingIds.has(hf.id);
                const isUnk = hf.dmx === null;
                const st = fixtureBadgeStyle(hf);
                const badge = isCol
                  ? `<span class="dmx-status-badge err">${t.studioDmxCollision}</span>`
                  : isUnk
                  ? `<span class="dmx-status-badge unk">${t.studioDmxPending}</span>`
                  : `<span class="dmx-status-badge ok">OK</span>`;
                return `<tr id="dmxrow-${hf.id}" class="${isCol ? "dmx-collision" : ""} ${hf.id === state.studioFixtureId ? "row-selected" : ""}">
                  <td><span style="display:inline-flex;align-items:center;gap:7px;font-weight:650;"><span style="width:9px;height:9px;border-radius:3px;background:${st.bg};flex-shrink:0;"></span>${fName(hf)}</span></td>
                  <td style="color:var(--text-2);">${t.bars[hf.bar]}</td>
                  <td class="col-model" style="color:var(--text-3);font-size:10.8px;">${sp.model}</td>
                  <td class="col-ch" style="font-family:Consolas,monospace;">${sp.channels} ch</td>
                  <td><input type="number" inputmode="numeric" min="1" max="512" placeholder="?" data-stdmx="${hf.id}" value="${hf.dmx ?? ""}"/></td>
                  <td style="font-family:Consolas,monospace;color:var(--text-2);">${rng}</td>
                  <td>${badge}</td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
          </div>
        </div>
      </div>`;
  }

  function bindStudioDmxEvents(wrap, slots) {
    const t = T();
    const readout = wrap.querySelector("#dmx-hover-readout");
    const mapBox = wrap.querySelector("#dmx-map-rows");

    if (mapBox) {
      mapBox.addEventListener("mouseover", (e) => {
        const cell = e.target.closest(".dmx-cell");
        if (!cell) return;
        const ch = Number(cell.dataset.ch);
        const occ = slots[ch];
        if (!occ || occ.length === 0) {
          readout.textContent = `Ch ${ch} · ${t.studioDmxFree}`;
        } else if (occ.length === 1) {
          const fx = occ[0].fixture;
          const sp = FIXTURE_SPECS[fx.type].channels;
          readout.textContent = `Ch ${ch} · ${fName(fx)} · ${t.bars[fx.bar]} · ${sp} ch (${fx.dmx}–${fx.dmx + sp - 1})`;
        } else {
          readout.textContent = `⚠ Ch ${ch} · ${t.studioDmxCollision}: ${occ.map((o) => fName(o.fixture)).join(" + ")}`;
        }
      });
      mapBox.addEventListener("click", (e) => {
        const cell = e.target.closest(".dmx-cell");
        if (!cell || !cell.dataset.cfix) return;
        state.studioFixtureId = cell.dataset.cfix;
        state.dmxBarFilter = "all";
        renderStudioModal();
        const row = document.getElementById(`dmxrow-${state.studioFixtureId}`);
        if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    wrap.querySelectorAll("button[data-dmxflt]").forEach((b) => {
      b.onclick = () => {
        const tbl = wrap.querySelector(".dmx-table-scroll");
        if (tbl) tbl.scrollTop = 0;
        state.dmxBarFilter = b.dataset.dmxflt;
        renderStudioModal();
      };
    });
    const btnAuto = wrap.querySelector("#st-dmx-auto");
    if (btnAuto) btnAuto.onclick = autoPatchPending;
    const btnReset = wrap.querySelector("#st-dmx-reset");
    if (btnReset) btnReset.onclick = () => {
      state.fixtures.forEach((x) => { x.dmx = x.officialDmx; });
      renderStudioModal();
      renderAllUI();
      commitChange();
    };
    wrap.querySelectorAll("input[data-stdmx]").forEach((inp) => {
      inp.onchange = () => {
        const fx = state.fixtures.find((x) => x.id === inp.dataset.stdmx);
        if (!fx) return;
        const v = inp.value.trim();
        fx.dmx = v === "" ? null : Math.max(1, Math.min(512, parseInt(v, 10) || 1));
        renderStudioModal();
        renderAllUI();
        commitChange();
      };
    });
  }

  function resetToOfficialHousePlot(skipConfirm = false) {
    if (!skipConfirm && !confirm(T().resetConfirm)) return;
    // Assegurem que l'estat anterior queda al cim de l'historial per poder fer Desfer (↶)!
    commitChange(false);
    state.fixtures = createInitialFixtures();
    state.props = createInitialProps();
    state.propSeq = 4;
    state.selection = { mode: "group", groupId: "frontal_white", fixtureId: "fr_01", propId: "actor_2" };
    state.studioFixtureId = "fr_01";
    state.activeScene = "white_base";
    state.master = 100;
    state.curtain = 100;
    state.haze = 34;
    state.showSeats = true;
    state.showDrapes = true;
    stageCtx.setCurtain(100);
    stageCtx.plateaGroup.visible = true;
    stageCtx.drapesGroup.visible = true;
    setHouseLightsLevel(0);
    ["barra1", "barra2", "barra3"].forEach((bk) => stageCtx.updateBarHeight(bk, 5.20));
    document.getElementById("ctrl-haze").value = 34;
    document.getElementById("val-haze").textContent = "34%";
    renderAllUI();
    commitChange(true);
    showToast(T().resetToast);
  }

  function refreshExportPreview() {
    document.getElementById("export-preview").innerHTML = window.TC_EXPORT.buildPlotSvg(state.fixtures, {
      lang: state.exportLang,
      includeDmx: state.exportIncludeDmx,
    });
  }

  function renderAllUI() {
    updateStaticChrome();
    renderLeftPanel();
    renderFaders();
    renderRightPanel();
  }

  // === INTERACCIÓ 3D (Seleccionar focus o atrezzo · Moure atrezzo amb clic · Apuntar focus) ===
  function setup3DInteractions() {
    const dom = stageCtx.renderer.domElement;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let downX = 0, downY = 0;

    function getNDC(ev) {
      const rect = dom.getBoundingClientRect();
      mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    }

    dom.addEventListener("pointerdown", (e) => { downX = e.clientX; downY = e.clientY; });

    dom.addEventListener("pointermove", (e) => {
      if (!state.aimMode && !state.propMoveMode) return;
      getNDC(e);
      raycaster.setFromCamera(mouse, stageCtx.camera);
      const hits = raycaster.intersectObjects(stageCtx.stageSurfaceTargets, false);
      if (hits.length > 0) {
        stageCtx.aimMarker.visible = true;
        stageCtx.aimMarker.position.copy(hits[0].point);
        stageCtx.aimMarker.position.y = state.propMoveMode ? THEATRE_GEO.stageHeight + 0.025 : hits[0].point.y + 0.03;
      }
    });

    dom.addEventListener("pointerup", (e) => {
      if (e.button !== 0 || Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      getNDC(e);
      raycaster.setFromCamera(mouse, stageCtx.camera);

      // 1) Col·locar actor o objecte d'atrezzo sobre el terra de l'escenari
      if (state.propMoveMode && state.selection.mode === "prop") {
        const hits = raycaster.intersectObjects(stageCtx.stageSurfaceTargets, false);
        const selP = getSelectedProp();
        if (hits.length > 0 && selP) {
          selP.x = Number(Math.max(-4.3, Math.min(4.3, hits[0].point.x)).toFixed(2));
          selP.z = Number(Math.max(-6.1, Math.min(-0.18, hits[0].point.z)).toFixed(2));
          state.propMoveMode = false;
          updateInteractiveBanner();
          renderAllUI();
          commitChange();
        }
        return;
      }

      // 2) Apuntar un focus amb clic
      if (state.aimMode && state.selection.mode === "single") {
        const hits = raycaster.intersectObjects(stageCtx.stageSurfaceTargets, false);
        const sel = state.fixtures.find((x) => x.id === state.selection.fixtureId);
        if (hits.length > 0 && sel) {
          sel.target = {
            x: Number(hits[0].point.x.toFixed(2)),
            y: Number(Math.max(THEATRE_GEO.stageHeight, hits[0].point.y).toFixed(2)),
            z: Number(hits[0].point.z.toFixed(2)),
          };
          state.aimMode = false;
          updateInteractiveBanner();
          renderRightPanel();
          commitChange();
        }
        return;
      }

      // 3) Selecció 3D combinada (focus + actors/atrezzo: guanya el més proper a la càmera!)
      const fixHits = raycaster.intersectObjects(lightEngine.pickableMeshes, false);
      const propHits = raycaster.intersectObjects(propsEngine.getPickableMeshes(), false);
      const topFix = fixHits[0] || null;
      const topProp = propHits[0] || null;

      if (topProp && (!topFix || topProp.distance < topFix.distance)) {
        const pid = topProp.object.userData.propId;
        if (pid) selectProp(pid, true);
      } else if (topFix) {
        const fid = topFix.object.userData.fixtureId;
        if (fid) selectSingle(fid, true);
      }
    });

    dom.addEventListener("dblclick", (e) => {
      getNDC(e);
      raycaster.setFromCamera(mouse, stageCtx.camera);
      const fixHits = raycaster.intersectObjects(lightEngine.pickableMeshes, false);
      const propHits = raycaster.intersectObjects(propsEngine.getPickableMeshes(), false);
      const topFix = fixHits[0] || null;
      const topProp = propHits[0] || null;

      if (topProp && (!topFix || topProp.distance < topFix.distance)) {
        const pid = topProp.object.userData.propId;
        const p = state.props.find((x) => x.id === pid);
        if (p) {
          selectProp(pid);
          stageCtx.focusOnWorldPoint(new THREE.Vector3(p.x, THEATRE_GEO.stageHeight + 0.9, p.z));
        }
      } else if (topFix) {
        const fid = topFix.object.userData.fixtureId;
        const f = state.fixtures.find((x) => x.id === fid);
        if (f) {
          selectSingle(fid);
          const wp = lightEngine.getFixtureWorldPos(f);
          if (wp) stageCtx.focusOnWorldPoint(wp);
        }
      }
    });
  }

  function boot() {
    mountLayout();
    const vp = document.getElementById("viewport3d");
    stageCtx = window.TC_STAGE3D.createTheatreScene(vp);
    propsEngine = createPropsEngine(stageCtx.scene);
    lightEngine = window.TC_LIGHTING.createLightingEngine(stageCtx);
    stageCtx.setCurtain(100, true);
    setHouseLightsLevel(0);

    // Restaurar automàticament l'última sessió guardada d'aquest dispositiu (si existeix)
    const savedSession = loadFromStorage();
    if (savedSession) {
      applySnapshot(savedSession, state, THEATRE_GEO, stageCtx, setHouseLightsLevel);
      stageCtx.setCurtain(state.curtain, true);
    }
    history.init(captureSnapshot(state, THEATRE_GEO));

    // Guardar estat pendent en tancar la pestanya o app mòbil
    const flushNow = () => history.flush(captureSnapshot(state, THEATRE_GEO));
    window.addEventListener("pagehide", flushNow);
    window.addEventListener("beforeunload", flushNow);

    // Controls barra superior
    document.getElementById("btn-undo").onclick = doUndo;
    document.getElementById("btn-redo").onclick = doRedo;
    document.getElementById("btn-reset-top").onclick = () => resetToOfficialHousePlot(false);

    document.getElementById("btn-house-toggle").onclick = () => {
      setHouseLightsLevel(state.houseLights > 0 ? 0 : 80);
      if (state.leftTab === "props") renderLeftPanel();
      commitChange();
    };
    const ctrlHouse = document.getElementById("ctrl-house");
    ctrlHouse.oninput = (e) => {
      setHouseLightsLevel(Number(e.target.value));
      persistDraftNow();
    };
    ctrlHouse.onchange = () => commitChange();
    const ctrlHaze = document.getElementById("ctrl-haze");
    ctrlHaze.oninput = (e) => {
      state.haze = Number(e.target.value);
      document.getElementById("val-haze").textContent = `${state.haze}%`;
      persistDraftNow();
    };
    ctrlHaze.onchange = () => commitChange();
    document.getElementById("btn-curtain").onclick = () => {
      state.curtain = state.curtain > 50 ? 0 : 100;
      stageCtx.setCurtain(state.curtain);
      updateStaticChrome();
      commitChange();
    };
    document.getElementById("btn-actors").onclick = () => {
      const nextVis = !state.props.some((p) => p.type === "actor" && p.visible !== false);
      state.props.forEach((p) => { if (p.type === "actor") p.visible = nextVis; });
      renderAllUI();
      commitChange();
    };
    document.getElementById("btn-seats").onclick = () => { state.showSeats = !state.showSeats; stageCtx.plateaGroup.visible = state.showSeats; updateStaticChrome(); commitChange(); };
    document.getElementById("btn-drapes").onclick = () => { state.showDrapes = !state.showDrapes; stageCtx.drapesGroup.visible = state.showDrapes; updateStaticChrome(); commitChange(); };

    // Pestanyes esquerra
    document.getElementById("ltab-groups").onclick = () => { state.leftTab = "groups"; updateStaticChrome(); renderLeftPanel(); };
    document.getElementById("ltab-fixtures").onclick = () => { state.leftTab = "fixtures"; updateStaticChrome(); renderLeftPanel(); };
    document.getElementById("ltab-props").onclick = () => { state.leftTab = "props"; updateStaticChrome(); renderLeftPanel(); };

    // Navegació inferior mòbil / tablet i expansió 3D
    document.querySelectorAll(".mob-nav-btn").forEach((b) => {
      b.onclick = () => setMobileTab(b.dataset.mobtab);
    });
    document.getElementById("btn-expand-3d").onclick = () => {
      state.mobile3dExpanded = !state.mobile3dExpanded;
      applyMobileViewClasses();
    };

    // Botó discret Muntatge Avançat -> Obre el Studio Modal
    document.getElementById("btn-toggle-rigging").onclick = () => openStudioModal();
    const studioModal = document.getElementById("studio-modal");
    studioModal.onclick = (e) => { if (e.target === studioModal) closeStudioModal(); };

    document.getElementById("btn-aim-cancel").onclick = () => { cancelInteractiveModes(); renderRightPanel(); };
    document.getElementById("btn-dock-collapse").onclick = () => {
      state.dockCollapsed = !state.dockCollapsed;
      document.getElementById("console-dock").classList.toggle("collapsed", state.dockCollapsed);
      document.getElementById("btn-dock-collapse").textContent = state.dockCollapsed ? "▴" : "▾";
      setTimeout(() => stageCtx.onResize(), 50);
    };

    const setLang = (l) => {
      state.lang = l;
      state.exportLang = l;
      document.documentElement.lang = l;
      document.getElementById("lang-ca").classList.toggle("active", l === "ca");
      document.getElementById("lang-es").classList.toggle("active", l === "es");
      document.getElementById("exp-lang-ca").classList.toggle("active", l === "ca");
      document.getElementById("exp-lang-es").classList.toggle("active", l === "es");
      renderAllUI();
      if (state.studioOpen) renderStudioModal();
      commitChange();
    };
    document.getElementById("lang-ca").onclick = () => setLang("ca");
    document.getElementById("lang-es").onclick = () => setLang("es");

    // Modal Exportar 2D
    const modal = document.getElementById("export-modal");
    document.getElementById("btn-export-modal").onclick = () => {
      state.exportLang = state.lang;
      document.getElementById("exp-lang-ca").classList.toggle("active", state.exportLang === "ca");
      document.getElementById("exp-lang-es").classList.toggle("active", state.exportLang === "es");
      document.getElementById("chk-export-dmx").checked = state.exportIncludeDmx;
      refreshExportPreview();
      modal.classList.add("open");
    };
    document.getElementById("btn-export-close").onclick = () => modal.classList.remove("open");
    modal.onclick = (e) => { if (e.target === modal) modal.classList.remove("open"); };
    document.getElementById("chk-export-dmx").onchange = (e) => { state.exportIncludeDmx = e.target.checked; refreshExportPreview(); };
    document.getElementById("exp-lang-ca").onclick = () => {
      state.exportLang = "ca";
      document.getElementById("exp-lang-ca").classList.add("active");
      document.getElementById("exp-lang-es").classList.remove("active");
      refreshExportPreview();
    };
    document.getElementById("exp-lang-es").onclick = () => {
      state.exportLang = "es";
      document.getElementById("exp-lang-es").classList.add("active");
      document.getElementById("exp-lang-ca").classList.remove("active");
      refreshExportPreview();
    };
    document.getElementById("btn-dl-png").onclick = () => window.TC_EXPORT.downloadPng(state.fixtures, { lang: state.exportLang, includeDmx: state.exportIncludeDmx });
    document.getElementById("btn-dl-svg").onclick = () => window.TC_EXPORT.downloadSvg(state.fixtures, { lang: state.exportLang, includeDmx: state.exportIncludeDmx });
    document.getElementById("btn-dl-pdf").onclick = () => window.TC_EXPORT.openPrintablePdf(state.fixtures, { lang: state.exportLang, includeDmx: state.exportIncludeDmx });

    // Teclat: Escape + Ctrl+Z / Ctrl+Y (Undo / Redo)
    window.addEventListener("keydown", (e) => {
      const inField = e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName);
      if ((e.ctrlKey || e.metaKey) && !inField) {
        const k = e.key.toLowerCase();
        if (k === "z" && !e.shiftKey) { e.preventDefault(); doUndo(); return; }
        if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); doRedo(); return; }
      }
      if (e.key === "Escape") {
        if (state.studioOpen) closeStudioModal();
        else if (modal.classList.contains("open")) modal.classList.remove("open");
        else if (state.aimMode || state.propMoveMode) { cancelInteractiveModes(); renderRightPanel(); }
      }
    });

    setup3DInteractions();
    applyMobileViewClasses();
    renderAllUI();

    const handleViewportResize = () => {
      stageCtx.onResize();
      updateStaticChrome();
    };
    window.addEventListener("resize", handleViewportResize);
    window.addEventListener("orientationchange", () => setTimeout(handleViewportResize, 120));
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(() => stageCtx.onResize()).observe(vp);
    }

    window.TC_APP = {
      state,
      history,
      selectGroup,
      selectSingle,
      selectProp,
      addPropOfType,
      setHouseLightsLevel,
      openStudioModal,
      closeStudioModal,
      doUndo,
      doRedo,
      resetToOfficialHousePlot,
      setMobileTab,
      commitChange,
      renderAllUI,
      stageCtx,
    };

    function animate(ms) {
      requestAnimationFrame(animate);
      stageCtx.updateCameraMotion();
      stageCtx.updateCurtainAnim();
      const selPropId = state.selection.mode === "prop" ? state.selection.propId : null;
      propsEngine.syncProps(state.props, selPropId);
      lightEngine.syncFixtures(state.fixtures, state, getSelectedIdSet(), ms * 0.001);
      stageCtx.renderer.render(stageCtx.scene, stageCtx.camera);
    }
    requestAnimationFrame(animate);
  }

  window.addEventListener("DOMContentLoaded", boot);
})();
