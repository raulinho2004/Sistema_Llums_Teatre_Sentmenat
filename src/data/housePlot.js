/* Dades oficials del Teatre del Coro (Sentmenat) — Geometria, Inventari Real, 10 Grups i House Plot Base */
(function () {
  const STAGE_H = 1.10;

  const THEATRE_GEO = {
    stageHeight: STAGE_H,
    bocaWidth: 7.35,
    apronDepth: 1.74,
    backstageDepth: 4.67,
    totalStageDepth: 6.41,
    pintaHeight: 7.57,
    bambolinaClearHeight: 4.30,
    bars: {
      frontal: { id: "frontal", z: 3.53, yAboveStage: 5.60, length: 6.00, halfSpan: 2.92, motorized: false },
      proscenio: { id: "proscenio", z: 0.00, yAboveStage: 5.35, length: 6.20, halfSpan: 2.65, motorized: false },
      barra1: { id: "barra1", z: -3.29, yAboveStage: 5.20, minY: 4.20, maxY: 6.57, length: 10.00, halfSpan: 4.75, motorized: true },
      barra2: { id: "barra2", z: -4.47, yAboveStage: 5.20, minY: 4.20, maxY: 6.57, length: 10.00, halfSpan: 4.75, motorized: true },
      barra3: { id: "barra3", z: -5.57, yAboveStage: 5.20, minY: 4.20, maxY: 6.57, length: 10.00, halfSpan: 4.75, motorized: true },
    },
  };

  // Els 10 grups de control conjunt (incloent els 8 demanats + Retalls i Caps Mòbils)
  const GROUP_ORDER = [
    "frontal_white",
    "warm",
    "cold",
    "carrers_led",
    "cenitales",
    "contras_par64",
    "contres_led",
    "contras_pc",
    "recortes",
    "moviles",
  ];

  const GROUP_META = {
    frontal_white: { color: "#FFF2D6", type: "fresnel" },
    warm:          { color: "#FB923C", type: "fresnel" },
    cold:          { color: "#38BDF8", type: "fresnel" },
    carrers_led:   { color: "#A855F7", type: "par_led" },
    cenitales:     { color: "#E2E8F0", type: "fresnel" },
    contras_par64: { color: "#F59E0B", type: "par_inc" },
    contres_led:   { color: "#EC4899", type: "par_led" },
    contras_pc:    { color: "#FDE68A", type: "fresnel" },
    recortes:      { color: "#2DD4BF", type: "recorte" },
    moviles:       { color: "#818CF8", type: "moving_head" },
  };

  const GEL_SPECS = {
    none:   { hex: "#FFE8C8", trans: 1.00, kind: "neutral", short: "N" },
    lee202: { hex: "#D6ECFF", trans: 0.72, kind: "cold",    short: "F" },
    lee201: { hex: "#A8D8FF", trans: 0.62, kind: "cold",    short: "F" },
    lee117: { hex: "#76C7FF", trans: 0.56, kind: "cold",    short: "F" },
    lee152: { hex: "#FFD28E", trans: 0.85, kind: "warm",    short: "C" },
    lee162: { hex: "#FFC06E", trans: 0.80, kind: "warm",    short: "C" },
    lee147: { hex: "#FF9942", trans: 0.70, kind: "warm",    short: "C" },
    custom: { hex: "#C084FC", trans: 0.75, kind: "custom",  short: "G" },
  };

  const MH_COLOR_WHEEL = [
    "#FFFFFF", "#FF2E2E", "#FF7B1C", "#FFD23F",
    "#22E564", "#18E0FF", "#2563EB", "#E838F5",
  ];

  const FIXTURE_SPECS = {
    fresnel:     { model: "Ignition Teatro LED Spot 100 FR", channels: 6,  minZoom: 17, maxZoom: 82, defaultZoom: 34, watts: 100 },
    recorte:     { model: "Eurolite LED PFE-100 RGBW",       channels: 9,  minZoom: 14, maxZoom: 41, defaultZoom: 24, watts: 100 },
    par_led:     { model: "Stairville PAR64 CX-3 RGBW",      channels: 8,  minZoom: 38, maxZoom: 38, defaultZoom: 38, watts: 60 },
    par_inc:     { model: "PAR 64 1000W",                    channels: 1,  minZoom: 18, maxZoom: 36, defaultZoom: 18, watts: 1000 },
    moving_head: { model: "Varytec Hero Spot 90",            channels: 16, minZoom: 15, maxZoom: 15, defaultZoom: 15, watts: 90 },
  };

  function defaultTargetFor(bar, x, dir) {
    const faceY = STAGE_H + 1.55;
    if (dir === "cenital") return { x, y: STAGE_H, z: THEATRE_GEO.bars[bar].z };
    if (dir === "right") return { x: 0.4, y: STAGE_H + 0.6, z: THEATRE_GEO.bars[bar].z + 0.35 };
    if (dir === "left") return { x: -0.4, y: STAGE_H + 0.6, z: THEATRE_GEO.bars[bar].z + 0.35 };
    if (dir === "down") return { x: x * 0.85, y: STAGE_H + 0.3, z: -2.2 };
    if (bar === "proscenio") return { x: x * 1.05, y: STAGE_H + 0.4, z: -3.2 };
    return { x: x * 1.02, y: faceY - 0.5, z: -2.2 };
  }

  function getFixtureName(f, lang) {
    return lang === "es" ? f.name_es : f.name_ca;
  }

  function makeFixture(cfg) {
    const spec = FIXTURE_SPECS[cfg.type];
    const target = cfg.target || (cfg.bar ? defaultTargetFor(cfg.bar, cfg.x, cfg.dir) : { x: 0, y: STAGE_H, z: -2.5 });
    return {
      id: cfg.id,
      type: cfg.type,
      name_ca: cfg.name_ca,
      name_es: cfg.name_es,
      bar: cfg.bar,
      x: cfg.x ?? 0,
      dir: cfg.dir || "up",
      dmx: cfg.dmx !== undefined ? cfg.dmx : null,
      group: cfg.group,
      dimmer: cfg.dimmer ?? 0,
      zoom: cfg.zoom ?? spec.defaultZoom,
      gel: cfg.gel || "none",
      customColor: cfg.customColor || "#C084FC",
      barndoors: cfg.barndoors ?? 20,
      rgbw: cfg.rgbw ? { ...cfg.rgbw } : { r: 255, g: 245, b: 225, w: 255 },
      focus: cfg.focus ?? 75,
      frost: cfg.frost ?? false,
      strobe: 0,
      mhColor: cfg.mhColor ?? 0,
      mhGobo: cfg.mhGobo ?? 0,
      target: { ...target },
      officialBar: cfg.bar,
      officialX: cfg.x ?? 0,
      officialGel: cfg.gel || "none",
      officialDmx: cfg.dmx !== undefined ? cfg.dmx : null,
    };
  }

  function createInitialFixtures() {
    return [
      // === TRUSS FRONTAL (9: PC·R·PC | F·R·C | PC·R·PC) ===
      makeFixture({
        id: "fr_01", type: "fresnel", name_ca: "Frontal Blanc 1 (Esq)", name_es: "Frontal Blanco 1 (Izq)",
        bar: "frontal", x: -2.85, dir: "up", dmx: 19, group: "frontal_white", dimmer: 85, zoom: 34, gel: "none", barndoors: 25,
        target: { x: -2.65, y: STAGE_H + 0.5, z: -1.9 },
      }),
      makeFixture({
        id: "rec_01", type: "recorte", name_ca: "Retall Esquerra", name_es: "Recorte Izquierda",
        bar: "frontal", x: -2.18, dir: "up", dmx: 43, group: "recortes", dimmer: 0, zoom: 22,
        rgbw: { r: 255, g: 240, b: 215, w: 255 }, target: { x: -2.1, y: STAGE_H + 0.5, z: -0.9 },
      }),
      makeFixture({
        id: "fr_02", type: "fresnel", name_ca: "Frontal Blanc 2 (C-Esq)", name_es: "Frontal Blanco 2 (C-Izq)",
        bar: "frontal", x: -1.48, dir: "up", dmx: 13, group: "frontal_white", dimmer: 85, zoom: 36, gel: "none", barndoors: 20,
        target: { x: -0.85, y: STAGE_H + 0.5, z: -2.1 },
      }),
      makeFixture({
        id: "fr_03", type: "fresnel", name_ca: "Frontal Fred Centre", name_es: "Frontal Frío Centro",
        bar: "frontal", x: -0.62, dir: "up", dmx: 460, group: "cold", dimmer: 0, zoom: 50, gel: "lee201", barndoors: 30,
        target: { x: 0.0, y: STAGE_H + 0.5, z: -2.0 },
      }),
      makeFixture({
        id: "rec_02", type: "recorte", name_ca: "Retall Centre (Corbata)", name_es: "Recorte Centro (Corbata)",
        bar: "frontal", x: 0.00, dir: "up", dmx: 25, group: "recortes", dimmer: 0, zoom: 24,
        rgbw: { r: 255, g: 242, b: 220, w: 255 }, target: { x: 0.0, y: STAGE_H + 0.5, z: -0.85 },
      }),
      makeFixture({
        id: "fr_04", type: "fresnel", name_ca: "Frontal Càlid Centre", name_es: "Frontal Cálido Centro",
        bar: "frontal", x: 0.62, dir: "up", dmx: 470, group: "warm", dimmer: 0, zoom: 50, gel: "lee152", barndoors: 30,
        target: { x: 0.0, y: STAGE_H + 0.5, z: -2.0 },
      }),
      makeFixture({
        id: "fr_05", type: "fresnel", name_ca: "Frontal Blanc 3 (C-Dreta)", name_es: "Frontal Blanco 3 (C-Dcha)",
        bar: "frontal", x: 1.48, dir: "up", dmx: 97, group: "frontal_white", dimmer: 85, zoom: 36, gel: "none", barndoors: 20,
        target: { x: 0.85, y: STAGE_H + 0.5, z: -2.1 },
      }),
      makeFixture({
        id: "rec_03", type: "recorte", name_ca: "Retall Dreta", name_es: "Recorte Derecha",
        bar: "frontal", x: 2.18, dir: "up", dmx: 34, group: "recortes", dimmer: 0, zoom: 22,
        rgbw: { r: 255, g: 240, b: 215, w: 255 }, target: { x: 2.1, y: STAGE_H + 0.5, z: -0.9 },
      }),
      makeFixture({
        id: "fr_06", type: "fresnel", name_ca: "Frontal Blanc 4 (Dreta)", name_es: "Frontal Blanco 4 (Dcha)",
        bar: "frontal", x: 2.85, dir: "up", dmx: 115, group: "frontal_white", dimmer: 85, zoom: 34, gel: "none", barndoors: 25,
        target: { x: 2.65, y: STAGE_H + 0.5, z: -1.9 },
      }),

      // === BARRA PROSCENI (4: 121 F, 219 C | 103 C, 207 F) ===
      makeFixture({
        id: "fr_07", type: "fresnel", name_ca: "Prosceni Fred Esq", name_es: "Proscenio Frío Izq",
        bar: "proscenio", x: -2.15, dir: "up", dmx: 121, group: "cold", dimmer: 0, zoom: 42, gel: "lee201", barndoors: 30,
        target: { x: -2.15, y: STAGE_H + 0.4, z: -3.2 },
      }),
      makeFixture({
        id: "fr_08", type: "fresnel", name_ca: "Prosceni Càlid Esq", name_es: "Proscenio Cálido Izq",
        bar: "proscenio", x: -1.45, dir: "up", dmx: 219, group: "warm", dimmer: 0, zoom: 42, gel: "lee152", barndoors: 30,
        target: { x: -2.15, y: STAGE_H + 0.4, z: -3.2 },
      }),
      makeFixture({
        id: "fr_09", type: "fresnel", name_ca: "Prosceni Càlid Dreta", name_es: "Proscenio Cálido Dcha",
        bar: "proscenio", x: 1.45, dir: "up", dmx: 103, group: "warm", dimmer: 0, zoom: 42, gel: "lee152", barndoors: 30,
        target: { x: 2.15, y: STAGE_H + 0.4, z: -3.2 },
      }),
      makeFixture({
        id: "fr_10", type: "fresnel", name_ca: "Prosceni Fred Dreta", name_es: "Proscenio Frío Dcha",
        bar: "proscenio", x: 2.15, dir: "up", dmx: 207, group: "cold", dimmer: 0, zoom: 42, gel: "lee201", barndoors: 30,
        target: { x: 2.15, y: STAGE_H + 0.4, z: -3.2 },
      }),

      // === BARRA 1 · CARRER 1 ===
      makeFixture({
        id: "pl_01", type: "par_led", name_ca: "Carrer 1 Esq (PAR LED)", name_es: "Calle 1 Izq (PAR LED)",
        bar: "barra1", x: -4.65, dir: "right", dmx: 145, group: "carrers_led", dimmer: 0,
        rgbw: { r: 40, g: 130, b: 255, w: 40 }, target: { x: -0.6, y: STAGE_H + 0.5, z: -3.1 },
      }),
      makeFixture({
        id: "fr_11", type: "fresnel", name_ca: "Zenital Centre (B1)", name_es: "Cenital Centro (B1)",
        bar: "barra1", x: 0.00, dir: "cenital", dmx: 127, group: "cenitales", dimmer: 30, zoom: 55, gel: "none", barndoors: 10,
        target: { x: 0.0, y: STAGE_H, z: -3.29 },
      }),
      makeFixture({
        id: "pl_02", type: "par_led", name_ca: "Carrer 1 Dreta (PAR LED)", name_es: "Calle 1 Dcha (PAR LED)",
        bar: "barra1", x: 4.65, dir: "left", dmx: 153, group: "carrers_led", dimmer: 0,
        rgbw: { r: 40, g: 130, b: 255, w: 40 }, target: { x: 0.6, y: STAGE_H + 0.5, z: -3.1 },
      }),

      // === BARRA 2 · CARRER 2 ===
      makeFixture({
        id: "pl_03", type: "par_led", name_ca: "Carrer 2 Esq (PAR LED)", name_es: "Calle 2 Izq (PAR LED)",
        bar: "barra2", x: -4.65, dir: "right", dmx: 161, group: "carrers_led", dimmer: 0,
        rgbw: { r: 40, g: 130, b: 255, w: 40 }, target: { x: -0.6, y: STAGE_H + 0.5, z: -4.3 },
      }),
      makeFixture({
        id: "mh_01", type: "moving_head", name_ca: "Cap Mòbil 1", name_es: "Cabeza Móvil 1",
        bar: "barra2", x: -3.25, dir: "cenital", dmx: 480, group: "moviles", dimmer: 0, mhColor: 5, mhGobo: 1,
        target: { x: -2.0, y: STAGE_H, z: -2.0 },
      }),
      makeFixture({
        id: "fr_12", type: "fresnel", name_ca: "Zenital Esq (B2)", name_es: "Cenital Izq (B2)",
        bar: "barra2", x: -2.18, dir: "cenital", dmx: 201, group: "cenitales", dimmer: 30, zoom: 55, gel: "none", barndoors: 10,
        target: { x: -2.35, y: STAGE_H, z: -4.7 },
      }),
      makeFixture({
        id: "mh_02", type: "moving_head", name_ca: "Cap Mòbil 2", name_es: "Cabeza Móvil 2",
        bar: "barra2", x: -1.10, dir: "cenital", dmx: 225, group: "moviles", dimmer: 0, mhColor: 7, mhGobo: 2,
        target: { x: -0.7, y: STAGE_H, z: -2.4 },
      }),
      makeFixture({
        id: "mh_03", type: "moving_head", name_ca: "Cap Mòbil 3", name_es: "Cabeza Móvil 3",
        bar: "barra2", x: 1.10, dir: "cenital", dmx: 241, group: "moviles", dimmer: 0, mhColor: 7, mhGobo: 2,
        target: { x: 0.7, y: STAGE_H, z: -2.4 },
      }),
      makeFixture({
        id: "fr_13", type: "fresnel", name_ca: "Zenital Dreta (B2)", name_es: "Cenital Dcha (B2)",
        bar: "barra2", x: 2.18, dir: "cenital", dmx: 213, group: "cenitales", dimmer: 30, zoom: 55, gel: "none", barndoors: 10,
        target: { x: 2.35, y: STAGE_H, z: -4.7 },
      }),
      makeFixture({
        id: "mh_04", type: "moving_head", name_ca: "Cap Mòbil 4 (Pendent)", name_es: "Cabeza Móvil 4 (Pendiente)",
        bar: "barra2", x: 3.25, dir: "cenital", dmx: null, group: "moviles", dimmer: 0, mhColor: 5, mhGobo: 1,
        target: { x: 2.0, y: STAGE_H, z: -2.0 },
      }),
      makeFixture({
        id: "pl_04", type: "par_led", name_ca: "Carrer 2 Dreta (PAR LED)", name_es: "Calle 2 Dcha (PAR LED)",
        bar: "barra2", x: 4.65, dir: "left", dmx: 169, group: "carrers_led", dimmer: 0,
        rgbw: { r: 40, g: 130, b: 255, w: 40 }, target: { x: 0.6, y: STAGE_H + 0.5, z: -4.3 },
      }),

      // === BARRA 3 · CONTRES ===
      makeFixture({
        id: "pl_05", type: "par_led", name_ca: "Contra PAR LED 1", name_es: "Contra PAR LED 1",
        bar: "barra3", x: -3.60, dir: "down", dmx: 177, group: "contres_led", dimmer: 0,
        rgbw: { r: 60, g: 120, b: 255, w: 30 }, target: { x: -2.8, y: STAGE_H + 0.2, z: -2.6 },
      }),
      makeFixture({
        id: "pi_01", type: "par_inc", name_ca: "Contra PAR 64 #1", name_es: "Contra PAR 64 #1",
        bar: "barra3", x: -2.80, dir: "down", dmx: 1, group: "contras_par64", dimmer: 0, frost: false,
        target: { x: -2.3, y: STAGE_H + 0.2, z: -2.5 },
      }),
      makeFixture({
        id: "fr_14", type: "fresnel", name_ca: "Contra PC Esq", name_es: "Contra PC Izq",
        bar: "barra3", x: -2.00, dir: "down", dmx: 133, group: "contras_pc", dimmer: 40, zoom: 50, gel: "none", barndoors: 25,
        target: { x: -1.65, y: STAGE_H + 0.2, z: -2.4 },
      }),
      makeFixture({
        id: "pl_06", type: "par_led", name_ca: "Contra PAR LED 2", name_es: "Contra PAR LED 2",
        bar: "barra3", x: -1.20, dir: "down", dmx: 185, group: "contres_led", dimmer: 0,
        rgbw: { r: 60, g: 120, b: 255, w: 30 }, target: { x: -1.0, y: STAGE_H + 0.2, z: -2.6 },
      }),
      makeFixture({
        id: "pi_02", type: "par_inc", name_ca: "Contra PAR 64 #2", name_es: "Contra PAR 64 #2",
        bar: "barra3", x: -0.40, dir: "down", dmx: 2, group: "contras_par64", dimmer: 0, frost: false,
        target: { x: -0.5, y: STAGE_H + 0.2, z: -2.5 },
      }),
      makeFixture({
        id: "pi_03", type: "par_inc", name_ca: "Contra PAR 64 #3", name_es: "Contra PAR 64 #3",
        bar: "barra3", x: 0.40, dir: "down", dmx: 3, group: "contras_par64", dimmer: 0, frost: false,
        target: { x: 0.5, y: STAGE_H + 0.2, z: -2.5 },
      }),
      makeFixture({
        id: "pl_07", type: "par_led", name_ca: "Contra PAR LED 3", name_es: "Contra PAR LED 3",
        bar: "barra3", x: 1.20, dir: "down", dmx: 193, group: "contres_led", dimmer: 0,
        rgbw: { r: 60, g: 120, b: 255, w: 30 }, target: { x: 1.0, y: STAGE_H + 0.2, z: -2.6 },
      }),
      makeFixture({
        id: "fr_15", type: "fresnel", name_ca: "Contra PC Dreta", name_es: "Contra PC Dcha",
        bar: "barra3", x: 2.00, dir: "down", dmx: 139, group: "contras_pc", dimmer: 40, zoom: 50, gel: "none", barndoors: 25,
        target: { x: 1.65, y: STAGE_H + 0.2, z: -2.4 },
      }),
      makeFixture({
        id: "pi_04", type: "par_inc", name_ca: "Contra PAR 64 #4", name_es: "Contra PAR 64 #4",
        bar: "barra3", x: 2.80, dir: "down", dmx: 4, group: "contras_par64", dimmer: 0, frost: false,
        target: { x: 2.3, y: STAGE_H + 0.2, z: -2.5 },
      }),
      makeFixture({
        id: "pl_08", type: "par_led", name_ca: "Contra PAR LED 4", name_es: "Contra PAR LED 4",
        bar: "barra3", x: 3.60, dir: "down", dmx: 400, group: "contres_led", dimmer: 0,
        rgbw: { r: 60, g: 120, b: 255, w: 30 }, target: { x: 2.8, y: STAGE_H + 0.2, z: -2.6 },
      }),

      // === MAGATZEM DEL TEATRE (4 Retalls RGBW extra + 1 PAR 64 extra) ===
      makeFixture({ id: "rec_04", type: "recorte", name_ca: "Retall Extra #4", name_es: "Recorte Extra #4", bar: null, x: 0, dir: "up", dmx: null, group: "recortes", dimmer: 0, zoom: 24 }),
      makeFixture({ id: "rec_05", type: "recorte", name_ca: "Retall Extra #5", name_es: "Recorte Extra #5", bar: null, x: 0, dir: "up", dmx: null, group: "recortes", dimmer: 0, zoom: 24 }),
      makeFixture({ id: "rec_06", type: "recorte", name_ca: "Retall Extra #6", name_es: "Recorte Extra #6", bar: null, x: 0, dir: "up", dmx: null, group: "recortes", dimmer: 0, zoom: 24 }),
      makeFixture({ id: "rec_07", type: "recorte", name_ca: "Retall Extra #7", name_es: "Recorte Extra #7", bar: null, x: 0, dir: "up", dmx: null, group: "recortes", dimmer: 0, zoom: 24 }),
      makeFixture({ id: "pi_05", type: "par_inc", name_ca: "PAR 64 Extra #5", name_es: "PAR 64 Extra #5", bar: null, x: 0, dir: "down", dmx: null, group: "contras_par64", dimmer: 0, frost: false }),
    ];
  }

  function applyScene(fixtures, sceneId, sceneCtrl) {
    fixtures.forEach((f) => { f.dimmer = 0; f.strobe = 0; });
    const byGroup = (g) => fixtures.filter((f) => f.bar && f.group === g);
    const byId = (id) => fixtures.find((f) => f.id === id);

    if (sceneId === "blackout") return;
    if (sceneId === "white_base") {
      sceneCtrl.curtain = 100;
      byGroup("frontal_white").forEach((f) => { f.dimmer = 85; f.zoom = 35; });
      byGroup("cenitales").forEach((f) => { f.dimmer = 30; f.zoom = 56; });
      byGroup("contras_pc").forEach((f) => { f.dimmer = 40; f.zoom = 50; });
    } else if (sceneId === "white_full") {
      sceneCtrl.curtain = 100;
      byGroup("frontal_white").forEach((f) => { f.dimmer = 100; f.zoom = 36; });
      byGroup("warm").forEach((f) => { f.dimmer = 85; });
      byGroup("cold").forEach((f) => { f.dimmer = 68; });
      byGroup("cenitales").forEach((f) => { f.dimmer = 45; f.zoom = 60; });
      byGroup("contras_pc").forEach((f) => { f.dimmer = 55; f.zoom = 52; });
    } else if (sceneId === "corbata") {
      sceneCtrl.curtain = 0;
      const rc = byId("rec_02");
      if (rc && rc.bar) {
        rc.dimmer = 95; rc.zoom = 26;
        rc.rgbw = { r: 255, g: 240, b: 215, w: 255 };
        rc.target = { x: 0, y: STAGE_H + 0.5, z: -0.85 };
      }
      ["fr_02", "fr_05"].forEach((id) => {
        const f = byId(id);
        if (f && f.bar) { f.dimmer = 45; f.zoom = 34; }
      });
    } else if (sceneId === "cold_theater") {
      sceneCtrl.curtain = 100;
      byGroup("cold").forEach((f) => { f.dimmer = 92; f.zoom = f.bar === "frontal" ? 50 : 42; });
      byGroup("contras_pc").forEach((f) => { f.dimmer = 35; });
      byGroup("carrers_led").forEach((f) => { f.dimmer = 55; f.rgbw = { r: 15, g: 135, b: 255, w: 35 }; });
      byGroup("contres_led").forEach((f) => { f.dimmer = 50; f.rgbw = { r: 10, g: 100, b: 255, w: 25 }; });
    } else if (sceneId === "warm_theater") {
      sceneCtrl.curtain = 100;
      byGroup("warm").forEach((f) => { f.dimmer = 92; f.zoom = f.bar === "frontal" ? 50 : 42; });
      byGroup("contras_par64").forEach((f) => { f.dimmer = 62; });
      byGroup("contras_pc").forEach((f) => { f.dimmer = 25; });
      byGroup("carrers_led").forEach((f) => { f.dimmer = 35; f.rgbw = { r: 255, g: 135, b: 25, w: 10 }; });
    } else if (sceneId === "cenital_pool") {
      sceneCtrl.curtain = 100;
      const c1 = byId("fr_11");
      if (c1 && c1.bar) { c1.dimmer = 100; c1.zoom = 20; }
      byGroup("contras_pc").forEach((f) => { f.dimmer = 20; });
    } else if (sceneId === "concert") {
      sceneCtrl.curtain = 100;
      sceneCtrl.haze = Math.max(sceneCtrl.haze, 58);
      byGroup("frontal_white").forEach((f) => { f.dimmer = 52; f.zoom = 34; });
      byGroup("recortes").forEach((f, idx) => {
        f.dimmer = idx === 1 ? 85 : 50;
        f.rgbw = idx === 1 ? { r: 255, g: 240, b: 220, w: 255 } : { r: 190, g: 60, b: 255, w: 40 };
      });
      byGroup("carrers_led").forEach((f) => { f.dimmer = 90; f.rgbw = { r: 255, g: 30, b: 140, w: 0 }; });
      byGroup("contres_led").forEach((f) => { f.dimmer = 90; f.rgbw = { r: 0, g: 195, b: 255, w: 0 }; });
      byGroup("moviles").forEach((f, idx) => {
        if (f.bar) {
          f.dimmer = f.id === "mh_04" && f.dmx === null ? 0 : 95;
          f.mhColor = idx % 2 === 0 ? 5 : 7;
          f.mhGobo = idx % 2 === 0 ? 1 : 2;
        }
      });
      byGroup("contras_par64").forEach((f) => { f.dimmer = 45; });
    }
  }

  function getFixtureEffectiveColor(f) {
    if (f.type === "fresnel") {
      if (f.gel === "custom") return { hex: f.customColor || "#C084FC", trans: 0.75 };
      const g = GEL_SPECS[f.gel] || GEL_SPECS.none;
      return { hex: g.hex, trans: g.trans };
    }
    if (f.type === "recorte" || f.type === "par_led") {
      const { r, g, b, w } = f.rgbw;
      const rr = Math.min(255, r + w * 0.92);
      const gg = Math.min(255, g + w * 0.86);
      const bb = Math.min(255, b + w * 0.78);
      const maxv = Math.max(rr, gg, bb, 1);
      const scale = Math.min(1, 255 / maxv);
      const hex = "#" + [rr, gg, bb].map((v) => Math.round(Math.min(255, v * scale)).toString(16).padStart(2, "0")).join("");
      const flux = Math.min(1, (rr + gg + bb) / (255 * 2.2));
      return { hex, trans: Math.max(0.15, flux) };
    }
    if (f.type === "par_inc") {
      const d = f.dimmer / 100;
      const r = 255;
      const g = Math.round(148 + 82 * Math.pow(d, 0.7));
      const b = Math.round(52 + 120 * Math.pow(d, 1.35));
      return { hex: "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join(""), trans: 1.0 };
    }
    if (f.type === "moving_head") {
      return { hex: MH_COLOR_WHEEL[f.mhColor] || "#FFFFFF", trans: 0.95 };
    }
    return { hex: "#FFFFFF", trans: 1.0 };
  }

  window.TC_DATA = {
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
  };
})();
