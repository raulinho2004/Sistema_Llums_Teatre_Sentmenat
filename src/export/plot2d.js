/* Generador dinámico de Planos 2D (SVG, PNG y PDF imprimible 2 págs.) fiel al diseño oficial */
(function () {
  const { GEL_SPECS, FIXTURE_SPECS } = window.TC_DATA;

  // Coordenadas Y en el plano 2D (idénticas a generar_planos.py)
  const BAR_Y_2D = {
    frontal: -3.53,
    proscenio: 0.0,
    barra1: 3.29,
    barra2: 4.47,
    barra3: 5.57,
  };

  function isRigModified(fixtures) {
    return fixtures.some(
      (f) =>
        f.bar !== f.officialBar ||
        Math.abs((f.x || 0) - (f.officialX || 0)) > 0.08 ||
        (f.type === "fresnel" && f.gel !== f.officialGel)
    );
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildPlotSvg(fixtures, opts) {
    const lang = opts.lang || "es";
    const includeDmx = opts.includeDmx !== false;
    const T = window.TC_I18N[lang] || window.TC_I18N.es;

    const W = 1920;
    const H = 1200;
    const ox = 655;
    const oy = 825;
    const scale = 65.0;

    const pt = (xm, ym) => [ox + xm * scale, oy - ym * scale];
    const polyStr = (arr) => arr.map(([x, y]) => pt(x, y).map((v) => v.toFixed(1)).join(",")).join(" ");
    const roofY = (xm) => 6.85 + ((xm + 7.1) / 14.1) * (9.75 - 6.85);

    const hung = fixtures.filter((f) => f.bar !== null);
    const warehouse = fixtures.filter((f) => f.bar === null);
    const modified = isRigModified(fixtures);

    const parts = [];

    // Defs
    parts.push(`<defs>
      <linearGradient id="rgbwGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#EF4444"/><stop offset="33%" stop-color="#22C55E"/>
        <stop offset="66%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#F8FAFC"/>
      </linearGradient>
      <linearGradient id="rgbwRing" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#EF4444"/><stop offset="35%" stop-color="#FACC15"/>
        <stop offset="65%" stop-color="#22C55E"/><stop offset="100%" stop-color="#3B82F6"/>
      </linearGradient>
      <linearGradient id="warmIncGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FEF3C7"/><stop offset="100%" stop-color="#F59E0B"/>
      </linearGradient>
      <filter id="softShadow" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#0F172A" flood-opacity="0.18"/>
      </filter>
    </defs>`);

    parts.push(`<rect width="${W}" height="${H}" fill="#F1F5F9"/>`);

    // Cabecera
    const badgeColor = modified ? "#B45309" : "#059669";
    const subPrefix = modified ? T.plotSubtitleCustom : T.plotSubtitleOfficial;
    parts.push(`
      <rect x="32" y="20" width="${W - 64}" height="76" rx="12" fill="#0F172A"/>
      <rect x="52" y="34" width="290" height="22" rx="11" fill="${badgeColor}"/>
      <text x="197" y="49" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="800" fill="#FFFFFF" letter-spacing="0.7">${escapeXml(T.plotBadge)}</text>
      <text x="358" y="52" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">${escapeXml(T.plotTitle)}</text>
      <text x="54" y="81" font-family="Segoe UI, Arial, sans-serif" font-size="13.5" fill="#CBD5E1">${escapeXml(subPrefix)} ${hung.length} ${escapeXml(T.plotFixturesWord)}</text>
    `);

    // === ARQUITECTURA (idéntica a la plantilla oficial pág. 7) ===
    const [x0, y0] = pt(-8.8, 10.6);
    const [x1, y1] = pt(10.0, -4.55);
    parts.push(`<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(y1 - y0).toFixed(1)}" rx="8" fill="#DCDCD7" stroke="#B8B8B0" stroke-width="1.5"/>`);

    parts.push(`<polygon points="${polyStr([[-7.1, -4.55], [-7.1, roofY(-7.1)], [7.0, roofY(7.0)], [7.0, -4.55]])}" fill="#FFFFFF" stroke="#64748B" stroke-width="1.4"/>`);
    parts.push(`<polygon points="${polyStr([[-5.85, -4.55], [-5.85, -3.10], [-5.45, -3.10], [-5.45, -2.55], [-6.20, -2.55], [-6.20, 0.00], [6.20, 0.00], [6.20, -2.55], [5.45, -2.55], [5.45, -3.10], [5.85, -3.10], [5.85, -4.55]])}" fill="#C5D5E0" stroke="#64748B" stroke-width="1.2"/>`);

    [-1, 1].forEach((sign) => {
      const [bx0, by0] = pt(sign < 0 ? -5.85 : 4.95, -2.65);
      const [bx1, by1] = pt(sign < 0 ? -4.95 : 5.85, -4.55);
      parts.push(`<rect x="${Math.min(bx0, bx1).toFixed(1)}" y="${Math.min(by0, by1).toFixed(1)}" width="${Math.abs(bx1 - bx0).toFixed(1)}" height="${Math.abs(by1 - by0).toFixed(1)}" fill="#FFFFFF" stroke="#64748B" stroke-width="1.1"/>`);
    });

    parts.push(`<polygon points="${polyStr([[-7.10, 1.55], [-7.10, roofY(-7.10)], [-5.30, roofY(-5.30)], [-5.30, 6.72], [-6.05, 6.42], [-6.35, 5.95], [-6.35, 1.80], [-5.90, 1.80], [-5.90, 1.55]])}" fill="#C5D5E0" stroke="#64748B" stroke-width="1.2"/>`);

    // Bloque superior derecho
    const slLen = Math.hypot(14.1, 2.9);
    const nx = 2.9 / slLen, ny = -14.1 / slLen, dBlk = 0.85;
    const pa = [2.15, roofY(2.15)], pb = [6.15, roofY(6.15)];
    const pc = [pb[0] + nx * dBlk, pb[1] + ny * dBlk], pd = [pa[0] + nx * dBlk, pa[1] + ny * dBlk];
    parts.push(`<polygon points="${polyStr([pa, pb, pc, pd])}" fill="#C5D5E0" stroke="#64748B" stroke-width="1.2"/>`);

    // Escaleras laterales y hombros
    [-1, 1].forEach((sign) => {
      const exA = Math.min(sign * 7.1, sign * 6.2), exB = Math.max(sign * 7.1, sign * 6.2);
      const [xa, ya] = pt(exA, 0.1), [xb, yb] = pt(exB, -1.15);
      parts.push(`<rect x="${xa.toFixed(1)}" y="${ya.toFixed(1)}" width="${(xb - xa).toFixed(1)}" height="${(yb - ya).toFixed(1)}" fill="#FFFFFF" stroke="#64748B" stroke-width="1.1"/>`);
      for (let k = 1; k < 6; k++) {
        const sy = 0.1 - k * (1.25 / 6);
        const [s1, y1s] = pt(exA, sy), [s2, y2s] = pt(exB, sy);
        parts.push(`<line x1="${s1.toFixed(1)}" y1="${y1s.toFixed(1)}" x2="${s2.toFixed(1)}" y2="${y2s.toFixed(1)}" stroke="#64748B" stroke-width="0.9"/>`);
      }
      const vxA = Math.min(sign * 6.2, sign * 4.55), vxB = Math.max(sign * 6.2, sign * 4.55);
      const [vx1, vy1] = pt(vxA, 1.45), [vx2, vy2] = pt(vxB, 0);
      parts.push(`<rect x="${vx1.toFixed(1)}" y="${vy1.toFixed(1)}" width="${(vx2 - vx1).toFixed(1)}" height="${(vy2 - vy1).toFixed(1)}" fill="#C5D5E0" stroke="#64748B" stroke-width="1.1"/>`);
      for (let k = 1; k < 6; k++) {
        const sx = vxA + k * (1.65 / 6);
        const [p1x, p1y] = pt(sx, 1.45), [p2x, p2y] = pt(sx, 0);
        parts.push(`<line x1="${p1x.toFixed(1)}" y1="${p1y.toFixed(1)}" x2="${p2x.toFixed(1)}" y2="${p2y.toFixed(1)}" stroke="#64748B" stroke-width="0.85"/>`);
      }
      const ombro = [
        [sign > 0 ? 7.0 : -7.1, 1.45], [sign * 4.55, 1.45], [sign * 4.55, 1.65], [sign * 3.675, 1.65],
        [sign * 3.675, 1.88], [sign * 4.75, 1.88], [sign * 4.75, 1.68], [sign > 0 ? 7.0 : -7.1, 1.68],
      ];
      parts.push(`<polygon points="${polyStr(ombro)}" fill="#C5D5E0" stroke="#475569" stroke-width="1.2"/>`);
    });

    // Borde proscenio, línea telón, caja escénica
    const [pL, pLy] = pt(-4.55, 0), [pR, pRy] = pt(4.55, 0);
    parts.push(`<line x1="${pL.toFixed(1)}" y1="${pLy.toFixed(1)}" x2="${pR.toFixed(1)}" y2="${pRy.toFixed(1)}" stroke="#475569" stroke-width="1.6"/>`);
    const [tL, tLy] = pt(-3.675, 1.74), [tR, tRy] = pt(3.675, 1.74);
    parts.push(`<line x1="${tL.toFixed(1)}" y1="${tLy.toFixed(1)}" x2="${tR.toFixed(1)}" y2="${tRy.toFixed(1)}" stroke="#94A3B8" stroke-width="1.1" stroke-dasharray="6,4"/>`);
    const [r1x, r1y] = pt(-3.95, 6.41), [r2x, r2y] = pt(3.95, 1.74);
    parts.push(`<rect x="${r1x.toFixed(1)}" y="${r1y.toFixed(1)}" width="${(r2x - r1x).toFixed(1)}" height="${(r2y - r1y).toFixed(1)}" fill="none" stroke="#94A3B8" stroke-width="0.95"/>`);
    const [bL, bLy] = pt(-4.8, 6.41), [bR, bRy] = pt(4.8, 6.41);
    parts.push(`<line x1="${bL.toFixed(1)}" y1="${bLy.toFixed(1)}" x2="${bR.toFixed(1)}" y2="${bRy.toFixed(1)}" stroke="#64748B" stroke-width="1.2"/>`);

    // Escala frontal central unificada (sense baranes, fidel a la reforma actual del teatre)
    {
      const [sx1, sy1] = pt(-1.28, 0.0);
      const [sx2, sy2] = pt(1.28, -1.38);
      parts.push(`<rect x="${sx1.toFixed(1)}" y="${sy1.toFixed(1)}" width="${(sx2 - sx1).toFixed(1)}" height="${(sy2 - sy1).toFixed(1)}" fill="#FFFFFF" stroke="#475569" stroke-width="1.35"/>`);
      for (let k = 1; k < 6; k++) {
        const yStep = -(k / 6) * 1.38;
        const [lx1, ly1] = pt(-1.28, yStep), [lx2, ly2] = pt(1.28, yStep);
        parts.push(`<line x1="${lx1.toFixed(1)}" y1="${ly1.toFixed(1)}" x2="${lx2.toFixed(1)}" y2="${ly2.toFixed(1)}" stroke="#64748B" stroke-width="0.95"/>`);
      }
    }

    // === 5 BARRAS ===
    const [txL, tyTop] = pt(-3.0, BAR_Y_2D.frontal + 0.14);
    const [txR, tyBot] = pt(3.0, BAR_Y_2D.frontal - 0.14);
    parts.push(`<rect x="${txL.toFixed(1)}" y="${tyTop.toFixed(1)}" width="${(txR - txL).toFixed(1)}" height="${(tyBot - tyTop).toFixed(1)}" fill="#FFFFFF" fill-opacity="0.7" stroke="#0F172A" stroke-width="2.2"/>`);
    const bayW = (txR - txL) / 20;
    for (let i = 0; i < 20; i++) {
      const xa = txL + i * bayW, xb = xa + bayW;
      parts.push(`<line x1="${xa.toFixed(1)}" y1="${tyTop.toFixed(1)}" x2="${xa.toFixed(1)}" y2="${tyBot.toFixed(1)}" stroke="#0F172A" stroke-width="1.0"/>`);
      parts.push(`<line x1="${xa.toFixed(1)}" y1="${(i % 2 === 0 ? tyBot : tyTop).toFixed(1)}" x2="${xb.toFixed(1)}" y2="${(i % 2 === 0 ? tyTop : tyBot).toFixed(1)}" stroke="#0F172A" stroke-width="1.15"/>`);
    }

    // Proscenio + Barras 1-3
    const barSpans = { proscenio: 3.05, barra1: 5.0, barra2: 5.0, barra3: 5.0 };
    Object.entries(barSpans).forEach(([k, sp]) => {
      const [bx1, by] = pt(-sp, BAR_Y_2D[k]), [bx2] = pt(sp, BAR_Y_2D[k]);
      parts.push(`<line x1="${bx1.toFixed(1)}" y1="${by.toFixed(1)}" x2="${bx2.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#0F172A" stroke-width="4.2" stroke-linecap="round"/>`);
      parts.push(`<line x1="${bx1.toFixed(1)}" y1="${(by - 4.5).toFixed(1)}" x2="${bx1.toFixed(1)}" y2="${(by + 4.5).toFixed(1)}" stroke="#0F172A" stroke-width="2.0"/>`);
      parts.push(`<line x1="${bx2.toFixed(1)}" y1="${(by - 4.5).toFixed(1)}" x2="${bx2.toFixed(1)}" y2="${(by + 4.5).toFixed(1)}" stroke="#0F172A" stroke-width="2.0"/>`);
    });

    // Etiquetas de barras + orientación
    const [lx] = pt(7.25, 0);
    ["barra3", "barra2", "barra1", "proscenio", "frontal"].forEach((k) => {
      const [, ly] = pt(0, BAR_Y_2D[k]);
      const [bRight] = pt(k.startsWith("barra") ? 5.05 : 3.25, BAR_Y_2D[k]);
      parts.push(`<line x1="${(bRight + 6).toFixed(1)}" y1="${ly.toFixed(1)}" x2="${(lx - 6).toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#94A3B8" stroke-width="0.9" stroke-dasharray="3,3"/>`);
      parts.push(`<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#334155">${escapeXml(T.bars[k].toUpperCase())}</text>`);
    });
    const [cx, cyTop] = pt(0, 7.2);
    const [, cyCorb] = pt(0, 0.92);
    const [, cyPlat] = pt(0, -2.05);
    parts.push(`<text x="${cx.toFixed(1)}" y="${cyTop.toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#64748B" letter-spacing="2.2">${escapeXml(T.plotStageBack)}</text>`);
    parts.push(`<text x="${cx.toFixed(1)}" y="${cyCorb.toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="10.5" font-weight="600" fill="#94A3B8" letter-spacing="1.6">${escapeXml(T.plotApron)}</text>`);
    parts.push(`<text x="${cx.toFixed(1)}" y="${cyPlat.toFixed(1)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#475569" letter-spacing="2.4">${escapeXml(T.plotAudience)}</text>`);

    // Helpers de iconos
    function drawFresnel(cxp, cyp, f) {
      let fill = "#FFFDF5", stroke = "#1E293B", textCol = "#334155", badge = "N", beamCol = "#FEF08A";
      const gSpec = GEL_SPECS[f.gel] || GEL_SPECS.none;
      if (f.gel === "custom") {
        fill = f.customColor || "#E9D5FF"; stroke = "#581C87"; textCol = "#3B0764"; badge = "G"; beamCol = fill;
      } else if (gSpec.kind === "cold") {
        fill = "#BAE6FD"; stroke = "#0369A1"; textCol = "#0C4A6E"; badge = "F"; beamCol = "#38BDF8";
      } else if (gSpec.kind === "warm") {
        fill = "#FDBA74"; stroke = "#9A3412"; textCol = "#7C2D12"; badge = "C"; beamCol = "#FB923C";
      }
      if (f.dir === "cenital") {
        return `<g transform="translate(${cxp.toFixed(1)},${cyp.toFixed(1)})" filter="url(#softShadow)">
          <rect x="-13" y="-13" width="26" height="26" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="2.1"/>
          <circle cx="0" cy="0" r="9.5" fill="none" stroke="${stroke}" stroke-width="1.1" stroke-opacity="0.55"/>
          <circle cx="0" cy="0" r="6" fill="none" stroke="${stroke}" stroke-width="0.9" stroke-opacity="0.45"/>
          <text x="0" y="4.2" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="800" fill="${textCol}">${badge}</text>
        </g>`;
      }
      const rot = f.dir === "down" ? 180 : f.dir === "right" ? 90 : f.dir === "left" ? 270 : 0;
      return `<g transform="translate(${cxp.toFixed(1)},${cyp.toFixed(1)})" filter="url(#softShadow)">
        <g transform="rotate(${rot})">
          <polygon points="-8,-13 -15,-27 15,-27 8,-13" fill="${beamCol}" fill-opacity="0.30"/>
          <line x1="-11" y1="-11" x2="-15" y2="-17" stroke="${stroke}" stroke-width="2.0" stroke-linecap="round"/>
          <line x1="11" y1="-11" x2="15" y2="-17" stroke="${stroke}" stroke-width="2.0" stroke-linecap="round"/>
          <rect x="-11.5" y="-11" width="23" height="21" rx="3.5" fill="${fill}" stroke="${stroke}" stroke-width="2.1"/>
          <path d="M -9,-11 Q 0,-15.5 9,-11" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
        </g>
        <text x="0" y="3.8" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="800" fill="${textCol}">${badge}</text>
      </g>`;
    }

    function drawRecorte(cxp, cyp, dir) {
      const rot = dir === "down" ? 180 : dir === "right" ? 90 : dir === "left" ? 270 : 0;
      return `<g transform="translate(${cxp.toFixed(1)},${cyp.toFixed(1)})" filter="url(#softShadow)">
        <g transform="rotate(${rot})">
          <polygon points="-5,-18 -11,-32 11,-32 5,-18" fill="url(#rgbwGrad)" fill-opacity="0.28"/>
          <path d="M -9,13 L -10,-4 L -6,-18 L 6,-18 L 10,-4 L 9,13 Z" fill="#1E1B4B" stroke="#0F172A" stroke-width="1.8"/>
          <rect x="-7" y="-19" width="14" height="4.5" rx="1.5" fill="url(#rgbwGrad)" stroke="#0F172A" stroke-width="1.1"/>
          <circle cx="0" cy="1" r="6.8" fill="#FFFFFF" stroke="url(#rgbwRing)" stroke-width="2.4"/>
        </g>
        <text x="0" y="4.5" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="10" font-weight="800" fill="#1E1B4B">R</text>
      </g>`;
    }

    function drawParLed(cxp, cyp, dir) {
      const rotMap = { up: 0, right: 90, down: 180, left: 270 };
      const txtOff = { up: [0, 5.2], down: [0, -0.5], right: [-2.5, 3.0], left: [2.5, 3.0] };
      const rot = rotMap[dir] ?? 0;
      const [tx, ty] = txtOff[dir] || [0, 5.2];
      return `<g transform="translate(${cxp.toFixed(1)},${cyp.toFixed(1)})" filter="url(#softShadow)">
        <g transform="rotate(${rot})">
          <polygon points="-7,-11 -13,-24 13,-24 7,-11" fill="url(#rgbwGrad)" fill-opacity="0.25"/>
          <path d="M -9.5,-10 L 9.5,-10 L 8.5,5 Q 8.5,11 0,11 Q -8.5,11 -8.5,5 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="1.8"/>
          <rect x="-9.5" y="-11.5" width="19" height="4.8" rx="1.2" fill="url(#rgbwGrad)" stroke="#1E293B" stroke-width="1.2"/>
        </g>
        <text x="${tx}" y="${ty}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="7.6" font-weight="800" fill="#0F172A">LED</text>
      </g>`;
    }

    function drawParInc(cxp, cyp, dir) {
      const rot = dir === "up" ? 0 : 180;
      const ty = dir === "up" ? 4.8 : 0.5;
      return `<g transform="translate(${cxp.toFixed(1)},${cyp.toFixed(1)})" filter="url(#softShadow)">
        <g transform="rotate(${rot})">
          <polygon points="-7,-12 -12,-25 12,-25 7,-12" fill="#F59E0B" fill-opacity="0.24"/>
          <path d="M -9.5,-11 L 9.5,-11 L 8,7 Q 8,12 0,12 Q -8,12 -8,7 Z" fill="url(#warmIncGrad)" stroke="#92400E" stroke-width="1.9"/>
          <line x1="-9.5" y1="-6.5" x2="9.5" y2="-6.5" stroke="#92400E" stroke-width="1.3"/>
        </g>
        <text x="0" y="${ty}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="7.8" font-weight="800" fill="#78350F">1kW</text>
      </g>`;
    }

    function drawMovingHead(cxp, cyp) {
      return `<g transform="translate(${cxp.toFixed(1)},${cyp.toFixed(1)})" filter="url(#softShadow)">
        <rect x="-11" y="-11" width="22" height="22" rx="4" fill="#334155" stroke="#0F172A" stroke-width="1.8"/>
        <circle cx="0" cy="0" r="7.5" fill="#A855F7" fill-opacity="0.25" stroke="#C084FC" stroke-width="2.0"/>
        <circle cx="0" cy="0" r="3.2" fill="#E9D5FF"/>
      </g>`;
    }

    function drawPA(cxp, cyp) {
      return `<g transform="translate(${cxp.toFixed(1)},${cyp.toFixed(1)})">
        <polygon points="-9,-8 9,-8 6,9 -6,9" fill="#475569" stroke="#0F172A" stroke-width="1.4"/>
        <text x="0" y="2.8" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="7.5" font-weight="800" fill="#FFFFFF">PA</text>
      </g>`;
    }

    function drawDmxBadge(cxp, cyp, dmxVal) {
      const txt = dmxVal === null || dmxVal === undefined ? "?" : String(dmxVal);
      const isUnk = txt === "?";
      const w = txt.length <= 1 ? 18 : txt.length === 2 ? 23 : 28;
      return `<g transform="translate(${cxp.toFixed(1)},${(cyp + 22).toFixed(1)})">
        <rect x="${(-w / 2).toFixed(1)}" y="-6.8" width="${w}" height="13.6" rx="3.4" fill="${isUnk ? "#FEF3C7" : "#FFFFFF"}" stroke="${isUnk ? "#B45309" : "#334155"}" stroke-width="1.1"${isUnk ? ' stroke-dasharray="2.2,1.6"' : ""}/>
        <text x="0" y="3.3" text-anchor="middle" font-family="Consolas, Segoe UI, Arial, sans-serif" font-size="9.2" font-weight="800" fill="${isUnk ? "#92400E" : "#0F172A"}">${escapeXml(txt)}</text>
      </g>`;
    }

    // PA en extremos barra proscenio
    const [paLx, paLy] = pt(-3.0, BAR_Y_2D.proscenio + 0.22);
    const [paRx, paRy] = pt(3.0, BAR_Y_2D.proscenio + 0.22);
    parts.push(drawPA(paLx, paLy), drawPA(paRx, paRy));

    // Dibujar todos los focos colgados
    const dmxLayer = [];
    hung.forEach((f) => {
      const ym = BAR_Y_2D[f.bar];
      if (ym === undefined) return;
      const [fx, fy] = pt(f.x, ym);
      if (f.type === "fresnel") parts.push(drawFresnel(fx, fy, f));
      else if (f.type === "recorte") parts.push(drawRecorte(fx, fy, f.dir));
      else if (f.type === "par_led") parts.push(drawParLed(fx, fy, f.dir));
      else if (f.type === "par_inc") parts.push(drawParInc(fx, fy, f.dir));
      else if (f.type === "moving_head") parts.push(drawMovingHead(fx, fy));
      if (includeDmx) dmxLayer.push(drawDmxBadge(fx, fy, f.dmx));
    });
    parts.push(...dmxLayer);

    // === PANEL LATERAL DERECHO (LEYENDA + RESUMEN DINÁMICO) ===
    const sx = 1405, sy = 110, sw = 483;
    parts.push(`<rect x="${sx}" y="${sy}" width="${sw}" height="1065" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>`);
    parts.push(`<text x="${sx + 22}" y="${sy + 32}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="800" fill="#0F172A" letter-spacing="0.8">${escapeXml(T.plotLegendTitle)}</text>`);
    parts.push(`<line x1="${sx + 22}" y1="${sy + 42}" x2="${sx + sw - 22}" y2="${sy + 42}" stroke="#E2E8F0" stroke-width="1.5"/>`);

    const legendItems = [
      { draw: (x, y) => drawFresnel(x, y, { gel: "none", dir: "up" }), t: lang === "ca" ? "Fresnel LED Sense Filtrar (Neutre)" : "Fresnel LED Sin Filtrar (Neutro)", s: "Ignition Teatro LED Spot 100 FR" },
      { draw: (x, y) => drawFresnel(x, y, { gel: "lee201", dir: "up" }), t: lang === "ca" ? "Fresnel LED Filtre Fred (CTB)" : "Fresnel LED Filtro Frío (CTB)", s: "Lee 201 / 202 · ~5000–5500K" },
      { draw: (x, y) => drawFresnel(x, y, { gel: "lee152", dir: "up" }), t: lang === "ca" ? "Fresnel LED Filtre Càlid (Àmbar)" : "Fresnel LED Filtro Cálido (Ámbar)", s: "Lee 152 / 162 / 103 · Càlid/Cálido" },
      { draw: (x, y) => drawFresnel(x, y, { gel: "none", dir: "cenital" }), t: lang === "ca" ? "Fresnel Zenital (cap a terra)" : "Fresnel Cenital (hacia el suelo)", s: "Zoom DMX 17°–82°" },
      { draw: (x, y) => drawRecorte(x, y, "up"), t: lang === "ca" ? "Retall LED RGBW (Eurolite PFE-100)" : "Recorte LED RGBW (Eurolite PFE-100)", s: "14°–41° · 7 uds. en inventari" },
      { draw: (x, y) => drawParLed(x, y, "up"), t: "PAR LED RGBW (Stairville CX-3)", s: lang === "ca" ? "8 uds. (carrers i contres)" : "8 uds. (calles y contras)" },
      { draw: (x, y) => drawParInc(x, y, "up"), t: lang === "ca" ? "PAR 64 1000W Incandescent" : "PAR 64 1000W Incandescente", s: "Halogen / Halógeno 1kW" },
      { draw: (x, y) => drawMovingHead(x, y), t: lang === "ca" ? "Cap Mòbil (Varytec Hero Spot 90)" : "Cabeza Móvil (Varytec Hero Spot 90)", s: "16 ch DMX · Gobos/Color" },
      { draw: (x, y) => drawPA(x, y), t: "PA Principal (Mackie SRM 750)", s: lang === "ca" ? "Extrems de Barra Prosceni" : "Extremos de Barra Proscenio" },
    ];
    let ry = sy + 70;
    legendItems.forEach((it) => {
      parts.push(it.draw(sx + 44, ry));
      parts.push(`<text x="${sx + 76}" y="${ry - 2}" font-family="Segoe UI, Arial, sans-serif" font-size="12.2" font-weight="700" fill="#1E293B">${escapeXml(it.t)}</text>`);
      parts.push(`<text x="${sx + 76}" y="${ry + 14}" font-family="Segoe UI, Arial, sans-serif" font-size="10.8" fill="#64748B">${escapeXml(it.s)}</text>`);
      ry += 46;
    });

    // Resumen dinámico por barra
    const sec2Y = ry + 18;
    parts.push(`<text x="${sx + 22}" y="${sec2Y}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="800" fill="#0F172A" letter-spacing="0.8">${escapeXml(T.plotSummaryTitle)} (${hung.length})</text>`);
    parts.push(`<line x1="${sx + 22}" y1="${sec2Y + 10}" x2="${sx + sw - 22}" y2="${sec2Y + 10}" stroke="#E2E8F0" stroke-width="1.5"/>`);

    let by = sec2Y + 32;
    ["frontal", "proscenio", "barra1", "barra2", "barra3"].forEach((bk) => {
      const bf = hung.filter((f) => f.bar === bk);
      const cnt = { fN: 0, fF: 0, fC: 0, fG: 0, rec: 0, pl: 0, pi: 0, mh: 0 };
      bf.forEach((f) => {
        if (f.type === "fresnel") {
          const k = f.gel === "custom" ? "custom" : (GEL_SPECS[f.gel] || GEL_SPECS.none).kind;
          if (k === "cold") cnt.fF++;
          else if (k === "warm") cnt.fC++;
          else if (k === "custom") cnt.fG++;
          else cnt.fN++;
        } else if (f.type === "recorte") cnt.rec++;
        else if (f.type === "par_led") cnt.pl++;
        else if (f.type === "par_inc") cnt.pi++;
        else if (f.type === "moving_head") cnt.mh++;
      });
      const segs = [];
      const fTot = cnt.fN + cnt.fF + cnt.fC + cnt.fG;
      if (fTot > 0) {
        const sub = [];
        if (cnt.fN) sub.push(`${cnt.fN}N`);
        if (cnt.fF) sub.push(`${cnt.fF}F`);
        if (cnt.fC) sub.push(`${cnt.fC}C`);
        if (cnt.fG) sub.push(`${cnt.fG}G`);
        segs.push(`${fTot} Fresnel (${sub.join("+")})`);
      }
      if (cnt.rec) segs.push(`${cnt.rec} ${lang === "ca" ? (cnt.rec === 1 ? "Retall" : "Retalls") : (cnt.rec === 1 ? "Recorte" : "Recortes")}`);
      if (cnt.mh) segs.push(`${cnt.mh} ${lang === "ca" ? (cnt.mh === 1 ? "Mòbil" : "Mòbils") : (cnt.mh === 1 ? "Móvil" : "Móviles")}`);
      if (cnt.pi) segs.push(`${cnt.pi} PAR 64`);
      if (cnt.pl) segs.push(`${cnt.pl} PAR LED`);
      if (bk === "proscenio") segs.push("2 PA");

      parts.push(`<rect x="${sx + 20}" y="${by - 15}" width="${sw - 40}" height="44" rx="6" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1"/>`);
      parts.push(`<text x="${sx + 30}" y="${by + 1}" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="800" fill="#0F172A">${escapeXml(T.bars[bk])}</text>`);
      parts.push(`<text x="${sx + 30}" y="${by + 19}" font-family="Segoe UI, Arial, sans-serif" font-size="11" fill="#475569">${escapeXml(segs.join(" · ") || "—")}</text>`);
      by += 52;
    });

    // Totales
    const totF = hung.filter((f) => f.type === "fresnel").length;
    const totR = hung.filter((f) => f.type === "recorte").length;
    const totPL = hung.filter((f) => f.type === "par_led").length;
    const totPI = hung.filter((f) => f.type === "par_inc").length;
    const totMH = hung.filter((f) => f.type === "moving_head").length;
    parts.push(`<rect x="${sx + 20}" y="${by - 4}" width="${sw - 40}" height="32" rx="6" fill="#0F172A"/>`);
    parts.push(`<text x="${sx + Math.floor(sw / 2)}" y="${by + 16}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11.2" font-weight="700" fill="#F8FAFC">TOTAL: ${totF} Fresnel · ${totR} ${lang === "ca" ? "Retalls" : "Recortes"} · ${totPL} PAR LED · ${totPI} PAR 64 · ${totMH} ${lang === "ca" ? "Mòbils" : "Móviles"}</text>`);

    // Nota almacén
    const whRec = warehouse.filter((f) => f.type === "recorte").length;
    const whOther = warehouse.length - whRec;
    parts.push(`<text x="${sx + 22}" y="${by + 54}" font-family="Segoe UI, Arial, sans-serif" font-size="11.2" font-weight="700" fill="#8B1E24">${escapeXml(T.plotWarehouseNote)} ${whRec} ${lang === "ca" ? (whRec === 1 ? "Retall RGBW" : "Retalls RGBW") : (whRec === 1 ? "Recorte RGBW" : "Recortes RGBW")}${whOther > 0 ? ` + ${whOther} ${lang === "ca" ? (whOther === 1 ? "altre" : "altres") : (whOther === 1 ? "otro" : "otros")}` : ""}</text>`);

    // Pie DMX
    const dmxNote = includeDmx ? T.plotDmxFooter : T.plotNoDmxFooter;
    parts.push(`<rect x="${sx + 20}" y="${sy + 1020}" width="${sw - 40}" height="30" rx="6" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1"/>`);
    parts.push(`<text x="${sx + Math.floor(sw / 2)}" y="${sy + 1039}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="10.6" font-weight="700" fill="#1E293B">${escapeXml(dmxNote)}</text>`);

    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n${parts.join("\n")}\n</svg>`;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 300);
  }

  function downloadSvg(fixtures, opts) {
    const svg = buildPlotSvg(fixtures, opts);
    const suffix = opts.lang === "ca" ? "CAT" : "ES";
    downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), `Esquema_Teatre_del_Coro_${suffix}.svg`);
  }

  function downloadPng(fixtures, opts) {
    const svg = buildPlotSvg(fixtures, opts);
    const img = new Image();
    const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 2400;
      canvas.height = 1500;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#F1F5F9";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((pngBlob) => {
        const suffix = opts.lang === "ca" ? "CAT" : "ES";
        downloadBlob(pngBlob, `Esquema_Teatre_del_Coro_${suffix}.png`);
      }, "image/png");
    };
    img.src = url;
  }

  function openPrintablePdf(fixtures, opts) {
    const lang = opts.lang || "es";
    const includeDmx = opts.includeDmx !== false;
    const svg = buildPlotSvg(fixtures, opts).replace(/^<\?xml[^>]*\?>\s*/, "").replace('width="1920" height="1200"', 'style="width:100%;height:100%;max-height:168mm;display:block;"');
    const hung = fixtures.filter((f) => f.bar !== null);
    const wh = fixtures.filter((f) => f.bar === null);

    const byType = (t) => hung.filter((f) => f.type === t);
    const dmxList = (arr) =>
      includeDmx ? `<br/><strong>DMX:</strong> <code>${arr.map((f) => (f.dmx ?? "?")).join(", ")}</code>` : "";

    const isCa = lang === "ca";
    const rows = [
      {
        t: "Fresnel LED",
        m: FIXTURE_SPECS.fresnel.model,
        q: `${byType("fresnel").length} / 15`,
        p: `${byType("fresnel").length} ${isCa ? "penjats" : "colgados"}${dmxList(byType("fresnel"))}`,
        c: isCa ? "100 W 3000K · Zoom DMX 17°–82° · Viseres i portafiltres" : "100 W 3000K · Zoom DMX 17°–82° · Viseras y portafiltros",
      },
      {
        t: isCa ? "Retalls LED RGBW" : "Recortes LED RGBW",
        m: FIXTURE_SPECS.recorte.model,
        q: `${byType("recorte").length} / 7`,
        p: `${byType("recorte").length} ${isCa ? "penjats" : "colgados"} (+${wh.filter((f) => f.type === "recorte").length} ${isCa ? "al magatzem" : "en almacén"})${dmxList(byType("recorte"))}`,
        c: isCa ? "100 W RGBW · Zoom 14°–41° · Ganivetes" : "100 W RGBW · Zoom 14°–41° · Cuchillas",
      },
      {
        t: "PAR LED RGBW",
        m: FIXTURE_SPECS.par_led.model,
        q: `${byType("par_led").length} / 8`,
        p: `${byType("par_led").length} ${isCa ? "penjats" : "colgados"}${dmxList(byType("par_led"))}`,
        c: isCa ? "8 canals DMX · Bany de color RGBW" : "8 canales DMX · Baño de color RGBW",
      },
      {
        t: isCa ? "PAR 64 Incandescent" : "PAR 64 Incandescente",
        m: FIXTURE_SPECS.par_inc.model,
        q: `${byType("par_inc").length} / 5`,
        p: `${byType("par_inc").length} ${isCa ? "penjats" : "colgados"}${dmxList(byType("par_inc"))}`,
        c: isCa ? "Halogen 1000 W · Dimmer DMX (1 ch)" : "Halógeno 1000 W · Dimmer DMX (1 ch)",
      },
      {
        t: isCa ? "Caps Mòbils" : "Cabezas Móviles",
        m: FIXTURE_SPECS.moving_head.model,
        q: `${byType("moving_head").length} / 4`,
        p: `${byType("moving_head").length} ${isCa ? "penjats" : "colgados"}${dmxList(byType("moving_head"))}`,
        c: "90 W · 16 ch DMX · Gobos / Color",
      },
    ];

    const html = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"/>
      <title>${isCa ? "Esquema de llums" : "Esquema de luces"} — Teatre del Coro (Sentmenat)</title>
      <style>
        @page { size: A4 landscape; margin: 0; }
        * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: "Segoe UI", Arial, sans-serif; color: #0F172A; }
        .page { width: 297mm; height: 210mm; padding: 8mm 10mm; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always; position: relative; }
        .page:last-child { page-break-after: auto; }
        .strip { position: absolute; left: 0; top: 0; bottom: 0; width: 3.5mm; background: #8B1E24; }
        .hdr { border-bottom: 2px solid #8B1E24; padding: 0 0 2.5mm 3mm; margin-bottom: 3mm; display: flex; justify-content: space-between; align-items: center; }
        .hdr h1 { font-size: 16pt; } .hdr span { color: #8B1E24; }
        .box { flex: 1; background: #F1F5F9; border: 1px solid #CBD5E1; border-radius: 6px; padding: 2mm; margin-left: 3mm; overflow: hidden; }
        table { width: calc(100% - 3mm); margin-left: 3mm; border-collapse: collapse; font-size: 8.2pt; }
        th { background: #0F172A; color: #FFF; padding: 2.2mm; text-align: left; }
        td { padding: 2.2mm; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
        code { background: #E2E8F0; padding: 0.2mm 1.2mm; border-radius: 3px; font-weight: 700; font-size: 7.5pt; }
        .note { margin: 4mm 0 0 3mm; padding: 3.5mm 4.5mm; background: #FEF2F2; border-left: 4px solid #8B1E24; border-radius: 6px; font-size: 8.5pt; line-height: 1.45; }
        .ftr { border-top: 1px solid #E2E8F0; padding: 2mm 0 0 3mm; font-size: 7.6pt; color: #64748B; display: flex; justify-content: space-between; }
      </style></head><body>
      <section class="page"><div class="strip"></div>
        <div class="hdr"><h1>${isCa ? "Esquema de llums" : "Esquema de luces"} — <span>Teatre del Coro</span> (Sentmenat)</h1><div><strong>${isCa ? "Plànol · 1/2" : "Plano · 1/2"}</strong></div></div>
        <div class="box">${svg}</div>
        <div class="ftr"><span><strong>Teatre del Coro (Sentmenat)</strong> · ${isCa ? "Esquema d'il·luminació per a produccions" : "Esquema de iluminación para producciones"}</span><span>${isCa ? "Pàgina 1 / 2" : "Página 1 / 2"}</span></div>
      </section>
      <section class="page"><div class="strip"></div>
        <div class="hdr"><h1>${isCa ? "Inventari de focus" : "Inventario de luminarias"} — <span>Teatre del Coro</span> (Sentmenat)</h1><div><strong>${isCa ? "Inventari · 2/2" : "Inventario · 2/2"}</strong></div></div>
        <div style="flex:1;">
          <table><thead><tr><th>${isCa ? "Tipus" : "Tipo"}</th><th>${isCa ? "Model" : "Modelo"}</th><th>${isCa ? "Quantitat" : "Cantidad"}</th><th>${isCa ? "Estat / Patch" : "Estado / Patch"}</th><th>${isCa ? "Característiques" : "Características"}</th></tr></thead>
          <tbody>${rows.map((r) => `<tr><td><strong>${r.t}</strong></td><td>${r.m}</td><td><strong>${r.q}</strong></td><td>${r.p}</td><td>${r.c}</td></tr>`).join("")}</tbody></table>
          <div class="note"><strong>${isCa ? "Notes per a companyies:" : "Notas para compañías:"}</strong> ${isCa
            ? "Aquesta configuració és molt versàtil per a qualsevol bolo. Disposem de fins a 7 retalls RGBW (Eurolite PFE-100) i els focus es poden moure i adaptar sempre que el muntatge ho requereixi. Boca: 7,35 m · Corbata: 1,74 m · Fons útil: 6,41 m · Control: DasLight 5 / DMX512."
            : "Esta configuración es muy versátil para cualquier bolo. Disponemos de hasta 7 recortes RGBW (Eurolite PFE-100) y los focos se pueden mover y adaptar siempre que el espectáculo lo requiera. Boca: 7,35 m · Corbata: 1,74 m · Fondo útil: 6,41 m · Control: DasLight 5 / DMX512."}</div>
        </div>
        <div class="ftr"><span><strong>Teatre del Coro (Sentmenat)</strong> · ${isCa ? "Esquema d'il·luminació per a produccions" : "Esquema de iluminación para producciones"}</span><span>${isCa ? "Pàgina 2 / 2" : "Página 2 / 2"}</span></div>
      </section>
      <script>window.onload = () => setTimeout(() => window.print(), 250);</script></body></html>`;

    const win = window.open("", "_blank");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
    }
  }

  window.TC_EXPORT = {
    isRigModified,
    buildPlotSvg,
    downloadSvg,
    downloadPng,
    openPrintablePdf,
  };
})();
