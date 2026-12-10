/* Teatre del Coro (Sentmenat) v3 — Arquitectura Real Detallada, Escales en L, Cabina i Llum de Platea */
(function () {
  const { THEATRE_GEO } = window.TC_DATA;

  function makeStageFloorTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#13151b";
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      ctx.fillStyle = y % 128 === 0 ? "rgba(255,255,255,0.015)" : "rgba(0,0,0,0.045)";
      ctx.fillRect(0, y, 512, 64);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.032)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    }
    for (let i = 0; i < 3600; i++) {
      ctx.fillStyle = `rgba(255,255,255,${(Math.random() * 0.024).toFixed(3)})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 1);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 5);
    return tex;
  }

  function makeMosaicFloorTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#30343e";
    ctx.fillRect(0, 0, 256, 256);
    const tile = 64;
    for (let gx = 0; gx < 4; gx++) {
      for (let gy = 0; gy < 4; gy++) {
        const x = gx * tile, y = gy * tile;
        ctx.fillStyle = (gx + gy) % 2 === 0 ? "#424854" : "#2b303a";
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        ctx.strokeStyle = "rgba(232,222,208,0.22)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + tile / 2, y + 7);
        ctx.lineTo(x + tile - 7, y + tile / 2);
        ctx.lineTo(x + tile / 2, y + tile - 7);
        ctx.lineTo(x + 7, y + tile / 2);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = "rgba(200,188,172,0.18)";
        ctx.beginPath();
        ctx.arc(x + tile / 2, y + tile / 2, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(11, 11);
    return tex;
  }

  function makeVelvetTexture(midHex, darkHex, hiHex) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    for (let x = 0; x < 256; x += 32) {
      const g = ctx.createLinearGradient(x, 0, x + 32, 0);
      g.addColorStop(0.0, darkHex);
      g.addColorStop(0.35, midHex);
      g.addColorStop(0.55, hiHex);
      g.addColorStop(0.8, midHex);
      g.addColorStop(1.0, darkHex);
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 32, 256);
    }
    const vg = ctx.createLinearGradient(0, 0, 0, 256);
    vg.addColorStop(0, "rgba(0,0,0,0.36)");
    vg.addColorStop(0.18, "rgba(0,0,0,0)");
    vg.addColorStop(0.85, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.44)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
  }

  function makeMedallionTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 512);
    // Cercle oficial granat fidel al logo del Teatre del Coro
    ctx.fillStyle = "#8f1c22";
    ctx.beginPath(); ctx.arc(256, 256, 246, 0, Math.PI * 2); ctx.fill();
    // Doble anell fi blanc/crema prop del perímetre
    ctx.strokeStyle = "#f7efe4";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(256, 256, 224, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(256, 256, 210, 0, Math.PI * 2); ctx.stroke();
    // Tipografia centrada: EL / Teatre / DEL / CORO
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 28px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("EL", 256, 128);
    ctx.font = "italic bold 102px Georgia, 'Times New Roman', serif";
    ctx.fillText("Teatre", 256, 242);
    ctx.font = "600 28px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("DEL", 256, 344);
    ctx.fillText("CORO", 256, 382);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function makeExitSignTexture() {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 48;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0f7a43";
    ctx.fillRect(0, 0, 128, 48);
    ctx.strokeStyle = "#a7f3d0";
    ctx.lineWidth = 3;
    ctx.strokeRect(3, 3, 122, 42);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SORTIDA", 64, 31);
    return new THREE.CanvasTexture(c);
  }

  function createPleatedCloth(width, height, pleatCount, pleatDepth, mat, addGoldHem) {
    const segX = Math.max(24, Math.round(pleatCount * 6));
    const geo = new THREE.PlaneGeometry(width, height, segX, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      const u = (x / width + 0.5) * pleatCount * Math.PI * 2;
      const drape = 0.72 + 0.28 * (0.5 - y / height);
      pos.setZ(i, Math.sin(u) * pleatDepth * drape);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    if (addGoldHem) {
      const hem = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.065, pleatDepth * 2.1),
        new THREE.MeshStandardMaterial({ color: 0xc99c38, roughness: 0.45, metalness: 0.55 })
      );
      hem.position.y = -height / 2 + 0.035;
      mesh.add(hem);
    }
    return mesh;
  }

  function buildTruss3D(length) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x3b4354, metalness: 0.78, roughness: 0.30 });
    const chordGeo = new THREE.CylinderGeometry(0.022, 0.022, length, 10);
    chordGeo.rotateZ(Math.PI / 2);
    const sz = 0.14, sy = 0.14;
    [[-sy, -sz], [-sy, sz], [sy, -sz], [sy, sz]].forEach(([dy, dz]) => {
      const m = new THREE.Mesh(chordGeo, mat);
      m.position.set(0, dy, dz);
      group.add(m);
    });
    const nBays = 18, step = length / nBays;
    const diagGeo = new THREE.CylinderGeometry(0.011, 0.011, Math.hypot(step, sy * 2), 6);
    const vertGeo = new THREE.CylinderGeometry(0.011, 0.011, sy * 2, 6);
    for (let i = 0; i < nBays; i++) {
      const x0 = -length / 2 + (i + 0.5) * step;
      const sign = i % 2 === 0 ? 1 : -1;
      [-sz, sz].forEach((dz) => {
        const d = new THREE.Mesh(diagGeo, mat);
        d.position.set(x0, 0, dz);
        d.rotation.z = sign * Math.atan2(step, sy * 2);
        group.add(d);
      });
      if (i > 0) {
        [-sz, sz].forEach((dz) => {
          const v = new THREE.Mesh(vertGeo, mat);
          v.position.set(-length / 2 + i * step, 0, dz);
          group.add(v);
        });
      }
    }
    const capGeo = new THREE.BoxGeometry(0.025, sy * 2.25, sz * 2.25);
    [-length / 2, length / 2].forEach((ex) => {
      const cap = new THREE.Mesh(capGeo, mat);
      cap.position.x = ex;
      group.add(cap);
    });
    // Cable DMX / corrent negre discret al llarg del cordó superior
    const cable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.010, 0.010, length - 0.1, 6).rotateZ(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x0b0e14 })
    );
    cable.position.set(0, sy + 0.025, -sz);
    group.add(cable);
    return group;
  }

  function buildPASpeaker() {
    const g = new THREE.Group();
    const cabMat = new THREE.MeshStandardMaterial({ color: 0x151820, roughness: 0.62, metalness: 0.28 });
    const grilleMat = new THREE.MeshStandardMaterial({ color: 0x262c38, roughness: 0.42, metalness: 0.72 });
    const coneMat = new THREE.MeshStandardMaterial({ color: 0x0c0e14, roughness: 0.85, metalness: 0.15 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.80, 0.40), cabMat);
    const frontBevel = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.74, 0.04), grilleMat);
    frontBevel.position.z = 0.195;
    const wooferGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.02, 18);
    wooferGeo.rotateX(Math.PI / 2);
    const w1 = new THREE.Mesh(wooferGeo, coneMat); w1.position.set(0, -0.19, 0.21);
    const w2 = new THREE.Mesh(wooferGeo, coneMat); w2.position.set(0, 0.09, 0.21);
    const horn = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.02), coneMat); horn.position.set(0, 0.27, 0.21);
    const logoDot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.01), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    logoDot.position.set(0, -0.34, 0.22);
    const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.10), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.3 }));
    yoke.position.y = 0.43;

    g.add(body, frontBevel, w1, w2, horn, logoDot, yoke);
    g.rotation.x = 0.20;
    return g;
  }

  function createTheatreScene(container) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06080d);
    scene.fog = new THREE.FogExp2(0x06080d, 0.010);

    const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.12, 78);
    camera.position.set(0, 4.45, 11.05);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.85));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // === CÀMERA 100 % LLIURE ===
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.target.set(0, 2.45, -1.6);
    controls.maxDistance = 26;
    controls.minDistance = 0.35;
    controls.minPolarAngle = 0.03;
    controls.maxPolarAngle = Math.PI * 0.97;
    controls.screenSpacePanning = true;
    controls.rotateSpeed = 0.78;
    controls.panSpeed = 0.85;
    controls.zoomSpeed = 1.05;

    // Llums ambientals base + Llums de Platea regulables (0–100 %)
    const ambLight = new THREE.AmbientLight(0xb8c8e0, 0.22);
    const hemiLight = new THREE.HemisphereLight(0xa8bddb, 0x1b1e28, 0.20);
    scene.add(ambLight, hemiLight);

    const houseLights = [];
    [
      [-4.2, 6.4, 5.2],
      [4.2, 6.4, 5.2],
      [-4.5, 3.1, 7.6],
      [4.5, 3.1, 7.6],
    ].forEach(([hx, hy, hz]) => {
      const pl = new THREE.PointLight(0xfff1dc, 0.0, 15.5, 1.55);
      pl.position.set(hx, hy, hz);
      scene.add(pl);
      houseLights.push(pl);
    });

    const SH = THEATRE_GEO.stageHeight; // 1.10 m
    const wallH = SH + THEATRE_GEO.pintaHeight; // 8.67 m

    const floorTex = makeStageFloorTexture();
    const stageFloorMat = new THREE.MeshStandardMaterial({ map: floorTex, color: 0xffffff, roughness: 0.68, metalness: 0.10 });
    const darkWallMat = new THREE.MeshStandardMaterial({ color: 0x12151d, roughness: 0.88, metalness: 0.06 });
    const creamWallMat = new THREE.MeshStandardMaterial({ color: 0x5c5752, roughness: 0.82, metalness: 0.04 });
    const trimCreamMat = new THREE.MeshStandardMaterial({ color: 0x7c756c, roughness: 0.70, metalness: 0.08 });
    const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x4b4844, roughness: 0.84, metalness: 0.04 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x261a16, roughness: 0.65, metalness: 0.12 });
    const warmWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2820, roughness: 0.62, metalness: 0.10 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x2a3140, metalness: 0.76, roughness: 0.32 });
    const whiteRailMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f2, roughness: 0.40, metalness: 0.25 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc9a24c, roughness: 0.36, metalness: 0.72 });

    const stageSurfaceTargets = [];

    // === 1. ESCENARI NEGRE MDF AMB FALDÓ MOLDURAT I SPIKE MARKS ===
    const stageBox = new THREE.Mesh(new THREE.BoxGeometry(11.6, SH, 6.85), stageFloorMat);
    stageBox.position.set(0, SH / 2, -6.85 / 2);
    stageBox.receiveShadow = true;
    scene.add(stageBox);

    const stageTopPlane = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 6.85), stageFloorMat);
    stageTopPlane.rotation.x = -Math.PI / 2;
    stageTopPlane.position.set(0, SH + 0.002, -6.85 / 2);
    stageTopPlane.receiveShadow = true;
    stageTopPlane.userData.isStageTarget = true;
    scene.add(stageTopPlane);
    stageSurfaceTargets.push(stageTopPlane);

    // Moldura del faldó frontal
    const apronLip = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.06, 0.08), darkWoodMat);
    apronLip.position.set(0, SH - 0.025, 0.02);
    const apronKick = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.14, 0.06), darkWoodMat);
    apronKick.position.set(0, 0.07, 0.01);
    scene.add(apronLip, apronKick);

    // Marques de cinta tècnica ("spike marks" en T) al terra de l'escenari
    const tapeMat = new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.32 });
    [[0, -0.35], [0, -2.0], [-2.1, -2.2], [2.1, -2.2], [0, -4.0]].forEach(([tx, tz]) => {
      const hBar = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.028).rotateX(-Math.PI / 2), tapeMat);
      const vBar = new THREE.Mesh(new THREE.PlaneGeometry(0.028, 0.14).rotateX(-Math.PI / 2), tapeMat);
      hBar.position.set(tx, SH + 0.005, tz);
      vBar.position.set(tx, SH + 0.005, tz - 0.05);
      scene.add(hBar, vBar);
    });

    // === 2. GRAN ESCALA CENTRAL ÚNICA AL PROSCENI (reforma actual del teatre!) ===
    const centralStair = new THREE.Group();
    const cWidth = 2.55;
    const cSteps = 6;
    const cStepD = 0.24;
    const treadMat = new THREE.MeshStandardMaterial({ color: 0x252934, roughness: 0.70, metalness: 0.08 });
    for (let i = 0; i < cSteps; i++) {
      const h = SH * ((cSteps - i) / cSteps);
      const zPos = cStepD * 0.5 + i * cStepD;
      const riser = new THREE.Mesh(new THREE.BoxGeometry(cWidth, h, cStepD), darkWoodMat);
      riser.position.set(0, h / 2, zPos);
      riser.receiveShadow = true;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(cWidth + 0.04, 0.032, cStepD + 0.03), treadMat);
      tread.position.set(0, h + 0.012, zPos + 0.012);
      tread.receiveShadow = true;
      // Perfil metàl·lic antilliscant frontal a cada graó
      const nosing = new THREE.Mesh(new THREE.BoxGeometry(cWidth + 0.02, 0.016, 0.018), brassMat);
      nosing.position.set(0, h + 0.024, zPos + cStepD / 2 + 0.022);
      centralStair.add(riser, tread, nosing);
    }
    scene.add(centralStair);

    // === 3. ESCALES LATERALS EN "L" UNINT PROSCENI AMB LES GALERIES SUPERIORS (sense baranes) ===
    const balcY = 3.68;
    const midY = 2.38;
    const balcFloorMat = new THREE.MeshStandardMaterial({ color: 0x3b404c, roughness: 0.78 });

    [-1, 1].forEach((sign) => {
      const lStair = new THREE.Group();
      // Extensió lateral de la corbata (x: ±4.55 -> ±4.85)
      const wingExt = new THREE.Mesh(new THREE.BoxGeometry(1.1, SH, 1.85), stageFloorMat);
      wingExt.position.set(sign * 4.55, SH / 2, -0.82);
      lStair.add(wingExt);

      // Tram 1: cap a la paret lateral (x: ±4.85 -> ±5.85, puja de SH=1.10 a midY=2.38)
      const f1Steps = 5;
      const f1W = 1.00 / f1Steps;
      for (let i = 0; i < f1Steps; i++) {
        const stepH = SH + ((i + 1) / f1Steps) * (midY - SH);
        const sx = sign * (4.85 + (i + 0.5) * f1W);
        const blk = new THREE.Mesh(new THREE.BoxGeometry(f1W + 0.01, stepH, 1.32), darkWoodMat);
        blk.position.set(sx, stepH / 2, -0.66);
        const trd = new THREE.Mesh(new THREE.BoxGeometry(f1W + 0.02, 0.03, 1.35), treadMat);
        trd.position.set(sx, stepH + 0.012, -0.66);
        lStair.add(blk, trd);
      }

      // Replà de cantonada tocant la paret (x: ±5.85 -> ±6.55, z: -1.35 -> +0.15, altura midY=2.38)
      const landing = new THREE.Mesh(new THREE.BoxGeometry(0.75, midY, 1.55), creamWallMat);
      landing.position.set(sign * 6.20, midY / 2, -0.60);
      const landTop = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.04, 1.58), treadMat);
      landTop.position.set(sign * 6.20, midY + 0.02, -0.60);
      lStair.add(landing, landTop);

      // Tram 2: gira 90° i puja paral·lel a la paret fins a la galeria (z: +0.15 -> +1.95, puja de midY=2.38 a balcY=3.68)
      const f2Steps = 6;
      const f2D = 1.80 / f2Steps;
      for (let i = 0; i < f2Steps; i++) {
        const stepH = midY + ((i + 1) / f2Steps) * (balcY - midY);
        const sz = 0.15 + (i + 0.5) * f2D;
        const blk = new THREE.Mesh(new THREE.BoxGeometry(1.58, stepH, f2D + 0.01), creamWallMat);
        blk.position.set(sign * 5.74, stepH / 2, sz);
        const trd = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.032, f2D + 0.02), treadMat);
        trd.position.set(sign * 5.74, stepH + 0.012, sz);
        lStair.add(blk, trd);
      }

      scene.add(lStair);
    });

    // === 4. EMBOCADURA MOLDURADA + MEDALLÓ DEL TEATRE DEL CORO ===
    [-1, 1].forEach((sign) => {
      const ombroW = 3.1;
      const ombro = new THREE.Mesh(new THREE.BoxGeometry(ombroW, wallH, 0.52), creamWallMat);
      ombro.position.set(sign * (THEATRE_GEO.bocaWidth / 2 + ombroW / 2), wallH / 2, -THEATRE_GEO.apronDepth);
      ombro.receiveShadow = true;
      const portalTrim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.45, 0.62), darkWoodMat);
      portalTrim.position.set(sign * (THEATRE_GEO.bocaWidth / 2 + 0.10), SH + 2.72, -THEATRE_GEO.apronDepth);
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.38, wallH - 0.5, 0.16), trimCreamMat);
      pilaster.position.set(sign * (THEATRE_GEO.bocaWidth / 2 + 0.54), wallH / 2, -THEATRE_GEO.apronDepth + 0.30);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 0.24), trimCreamMat);
      cap.position.set(sign * (THEATRE_GEO.bocaWidth / 2 + 0.54), SH + 5.25, -THEATRE_GEO.apronDepth + 0.30);
      scene.add(ombro, portalTrim, pilaster, cap);
    });
    const headerH = wallH - (SH + 5.2);
    const proscHeader = new THREE.Mesh(new THREE.BoxGeometry(THEATRE_GEO.bocaWidth + 0.6, headerH, 0.56), creamWallMat);
    proscHeader.position.set(0, SH + 5.2 + headerH / 2, -THEATRE_GEO.apronDepth);
    const headerCornice = new THREE.Mesh(new THREE.BoxGeometry(THEATRE_GEO.bocaWidth + 1.0, 0.20, 0.72), trimCreamMat);
    headerCornice.position.set(0, SH + 5.24, -THEATRE_GEO.apronDepth + 0.05);
    scene.add(proscHeader, headerCornice);

    // Emblema circular del Teatre del Coro al centre superior de l'embocadura (completament per davant de la cornisa!)
    const medTex = makeMedallionTexture();
    const medRim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 36).rotateX(Math.PI / 2), brassMat);
    medRim.position.set(0, SH + 5.00, -THEATRE_GEO.apronDepth + 0.45);
    const medFace = new THREE.Mesh(new THREE.CircleGeometry(0.39, 36), new THREE.MeshStandardMaterial({ map: medTex, roughness: 0.42 }));
    medFace.position.set(0, SH + 5.00, -THEATRE_GEO.apronDepth + 0.485);
    scene.add(medRim, medFace);

    // === 5. CAIXA ESCÈNICA + PINTA + CORDES DE TRAMOIA + CAIXETINS ===
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, wallH, 8.6), darkWallMat);
    leftWall.position.set(-6.5, wallH / 2, -4.4);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, wallH, 10.6), darkWallMat);
    rightWall.position.set(6.5, wallH / 2, -5.2);
    const backLen = Math.hypot(13.2, 2.55);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(backLen, wallH, 0.35), darkWallMat);
    backWall.position.set(0, wallH / 2, -8.1);
    backWall.rotation.y = Math.atan2(2.55, 13.2);
    scene.add(leftWall, rightWall, backWall);

    // Caixetins tècnics d'àudio/DMX a les parets laterals de l'escenari
    [-6.25, 6.25].forEach((cx) => {
      [-2.8, -5.0].forEach((cz) => {
        const bx = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.24), steelMat);
        bx.position.set(cx, SH + 0.55, cz);
        scene.add(bx);
      });
    });

    // Pinta metàl·lica + escala vertical + barra de cordes de tramoia
    const pintaGroup = new THREE.Group();
    const beamGeoX = new THREE.BoxGeometry(12.6, 0.14, 0.08);
    for (let pz = -6.6; pz <= -1.6; pz += 1.0) {
      const bm = new THREE.Mesh(beamGeoX, steelMat);
      bm.position.set(0, wallH - 0.18, pz);
      pintaGroup.add(bm);
    }
    const beamGeoZ = new THREE.BoxGeometry(0.10, 0.18, 5.4);
    [-4.5, -1.5, 1.5, 4.5].forEach((px) => {
      const bm = new THREE.Mesh(beamGeoZ, steelMat);
      bm.position.set(px, wallH - 0.14, -4.1);
      pintaGroup.add(bm);
    });
    // Escala vertical + passarel·la intermèdia de politges
    [-5.8, -5.35].forEach((lz) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 7.2, 6), steelMat);
      rail.position.set(-6.25, SH + 3.6, lz);
      pintaGroup.add(rail);
    });
    for (let ly = SH + 0.4; ly < SH + 7.1; ly += 0.35) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6), steelMat);
      rung.rotation.x = Math.PI / 2;
      rung.position.set(-6.25, ly, -5.575);
      pintaGroup.add(rung);
    }
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0x8c7b65, roughness: 0.9 });
    for (let rz = -2.4; rz >= -5.0; rz -= 0.42) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 6.8, 5), ropeMat);
      rope.position.set(-6.12, SH + 3.8, rz);
      pintaGroup.add(rope);
    }
    scene.add(pintaGroup);

    // === 6. TELÓ VERMELL I CORTINATGE NEGRE AMB PLECS ===
    const redVelvetTex = makeVelvetTexture("#921c24", "#470a0f", "#b82c35");
    const redCurtainMat = new THREE.MeshStandardMaterial({ map: redVelvetTex, roughness: 0.88, metalness: 0.04, side: THREE.DoubleSide });
    const curtainH = 5.22;
    const curtainHalfW = THEATRE_GEO.bocaWidth / 2 + 0.14;
    const curtainLeft = createPleatedCloth(curtainHalfW, curtainH, 9, 0.075, redCurtainMat, true);
    const curtainRight = createPleatedCloth(curtainHalfW, curtainH, 9, 0.075, redCurtainMat, true);
    curtainLeft.position.set(-curtainHalfW / 2, SH + curtainH / 2, -THEATRE_GEO.apronDepth + 0.12);
    curtainRight.position.set(curtainHalfW / 2, SH + curtainH / 2, -THEATRE_GEO.apronDepth + 0.12);
    curtainLeft.userData.isStageTarget = true;
    curtainRight.userData.isStageTarget = true;
    scene.add(curtainLeft, curtainRight);
    stageSurfaceTargets.push(curtainLeft, curtainRight);

    const redValance = createPleatedCloth(THEATRE_GEO.bocaWidth + 0.2, 0.72, 16, 0.05, redCurtainMat, true);
    redValance.position.set(0, SH + 4.92, -THEATRE_GEO.apronDepth + 0.22);
    scene.add(redValance);

    const drapesGroup = new THREE.Group();
    const blackVelvetTex = makeVelvetTexture("#141720", "#090b10", "#1c202c");
    const blackCurtainMat = new THREE.MeshStandardMaterial({ map: blackVelvetTex, roughness: 0.94, metalness: 0.02, side: THREE.DoubleSide });
    const backdrop = createPleatedCloth(9.60, 5.20, 18, 0.055, blackCurtainMat, false);
    backdrop.position.set(0, SH + 2.60, -THEATRE_GEO.totalStageDepth);
    backdrop.userData.isStageTarget = true;
    drapesGroup.add(backdrop);
    stageSurfaceTargets.push(backdrop);

    [-2.55, -3.90, -5.08].forEach((lz) => {
      [-1, 1].forEach((sign) => {
        const leg = createPleatedCloth(1.38, 5.20, 4, 0.045, blackCurtainMat, false);
        leg.position.set(sign * 4.46, SH + 2.60, lz);
        drapesGroup.add(leg);
      });
      const border = createPleatedCloth(9.60, 1.25, 16, 0.035, blackCurtainMat, false);
      border.position.set(0, SH + THEATRE_GEO.bambolinaClearHeight + 0.62, lz);
      drapesGroup.add(border);
    });
    scene.add(drapesGroup);

    // === 7. PLATEA, SOSTRE AMB BIGUES, GALERIES AMB BUTAQUES I 24 DOWNLIGHTS LED ===
    const plateaGroup = new THREE.Group();
    const mosaicTex = makeMosaicFloorTexture();
    const plateaFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(13.6, 14.0),
      new THREE.MeshStandardMaterial({ map: mosaicTex, roughness: 0.72, metalness: 0.08 })
    );
    plateaFloor.rotation.x = -Math.PI / 2;
    plateaFloor.position.set(0, 0, 7.0);
    plateaGroup.add(plateaFloor);

    // Sostre de la sala (caixa escènica fosca + sostre platea amb bigues moldurades)
    const stageCeiling = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 8.6), darkWallMat);
    stageCeiling.rotation.x = Math.PI / 2;
    stageCeiling.position.set(0, wallH, -4.3);
    scene.add(stageCeiling);

    const hallCeiling = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 14.2), ceilingMat);
    hallCeiling.rotation.x = Math.PI / 2;
    hallCeiling.position.set(0, wallH, 7.0);
    plateaGroup.add(hallCeiling);

    // Bigues transversals del sostre de platea + franges laterals on s'allotgen els downlights
    for (let bz = 1.2; bz <= 12.6; bz += 2.28) {
      const cBeam = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.24, 0.28), trimCreamMat);
      cBeam.position.set(0, wallH - 0.12, bz);
      plateaGroup.add(cBeam);
    }
    [-4.55, 4.55].forEach((sx) => {
      const soffitBand = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.10, 13.6), trimCreamMat);
      soffitBand.position.set(sx, wallH - 0.05, 7.0);
      plateaGroup.add(soffitBand);
    });

    // Parets laterals crema, arrimadero de fusta, pilastres, cortines i galeries (llotges)
    const balusterPositions = [];
    const gallerySeatPositions = [];
    const exitTex = makeExitSignTexture();
    const exitMat = new THREE.MeshBasicMaterial({ map: exitTex });

    [-1, 1].forEach((sign) => {
      const pWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, wallH, 14.0), creamWallMat);
      pWall.position.set(sign * 6.72, wallH / 2, 7.0);
      const wainscot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.35, 13.8), warmWoodMat);
      wainscot.position.set(sign * 6.53, 0.675, 7.0);
      plateaGroup.add(pWall, wainscot);

      for (let wz = 2.0; wz <= 12.2; wz += 2.55) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.20, wallH - 0.3, 0.30), trimCreamMat);
        pil.position.set(sign * 6.50, wallH / 2, wz);
        plateaGroup.add(pil);
      }
      // Cortines granate a les portes de galeria i platea
      [3.3, 7.1, 10.9].forEach((cz) => {
        const gDrape = createPleatedCloth(1.25, 2.75, 4, 0.04, redCurtainMat, false);
        gDrape.rotation.y = sign > 0 ? -Math.PI / 2 : Math.PI / 2;
        gDrape.position.set(sign * 6.45, 5.25, cz);
        plateaGroup.add(gDrape);
      });
      // Senyal lluminosa discreta SORTIDA sobre la porta posterior lateral
      const exSign = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.17), exitMat);
      exSign.rotation.y = sign > 0 ? -Math.PI / 2 : Math.PI / 2;
      exSign.position.set(sign * 6.48, 2.85, 10.9);
      plateaGroup.add(exSign);

      // Voladís de la galeria superior (enllaça exactament a z = +1.95 amb el Tram 2 de l'escala en L!)
      const deckLen = 10.85;
      const deckCenterZ = 1.95 + deckLen / 2;
      const balcDeck = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.24, deckLen), balcFloorMat);
      balcDeck.position.set(sign * 5.75, balcY, deckCenterZ);
      const balcFascia = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, deckLen), whiteRailMat);
      balcFascia.position.set(sign * 4.92, balcY + 0.02, deckCenterZ);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, deckLen), whiteRailMat);
      topBar.position.set(sign * 4.92, balcY + 0.96, deckCenterZ);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, deckLen), whiteRailMat);
      botBar.position.set(sign * 4.92, balcY + 0.24, deckCenterZ);
      plateaGroup.add(balcDeck, balcFascia, topBar, botBar);

      for (let bz = 2.05; bz <= 12.65; bz += 0.22) {
        balusterPositions.push([sign * 4.92, balcY + 0.60, bz]);
      }
      // Butaques a dalt de les galeries laterals (mirant en diagonal cap a l'escenari!)
      for (let gz = 2.6; gz <= 11.6; gz += 0.72) {
        gallerySeatPositions.push([sign * 5.62, balcY + 0.12, gz, sign > 0 ? Math.PI * 0.38 : -Math.PI * 0.38]);
      }
    });

    // InstancedMesh únic per als balaustres blancs verticals de les galeries
    const balInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 6), whiteRailMat, balusterPositions.length);
    const dObj = new THREE.Object3D();
    balusterPositions.forEach(([bx, by, bz], i) => {
      dObj.position.set(bx, by, bz); dObj.rotation.set(0, 0, 0); dObj.updateMatrix();
      balInst.setMatrixAt(i, dObj.matrix);
    });
    balInst.instanceMatrix.needsUpdate = true;
    plateaGroup.add(balInst);

    // === 24 DOWNLIGHTS LED EMPOTRATS RODONS (Llum de Platea 0–100 %) ===
    function makeDownlightGlowTexture() {
      const c = document.createElement("canvas");
      c.width = 128; c.height = 128;
      const ctx = c.getContext("2d");
      const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
      g.addColorStop(0.0, "rgba(255,250,235,0.95)");
      g.addColorStop(0.38, "rgba(255,238,200,0.48)");
      g.addColorStop(0.75, "rgba(255,224,170,0.12)");
      g.addColorStop(1.0, "rgba(255,220,160,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    }
    const downlightDiscMat = new THREE.MeshBasicMaterial({ color: 0x262d3b, side: THREE.DoubleSide });
    const downlightBezelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.7 });
    const downlightHaloMat = new THREE.MeshBasicMaterial({
      map: makeDownlightGlowTexture(),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const dlPositions = [];
    // 12 sota els dos passadissos alts laterals (6 esq + 6 dta)
    [-5.55, 5.55].forEach((dx) => {
      [2.6, 4.3, 6.0, 7.7, 9.4, 11.1].forEach((dz) => dlPositions.push([dx, balcY - 0.135, dz, 0.16]));
    });
    // 12 als laterals del sostre de la sala (centrats entre les bigues, NO al mig!)
    [-4.55, 4.55].forEach((dx) => {
      [2.34, 4.62, 6.90, 9.18, 11.46, 0.55].forEach((dz) => dlPositions.push([dx, wallH - 0.115, dz, 0.21]));
    });
    dlPositions.forEach(([dx, dy, dz, rad]) => {
      // Marc empotrat 3D amb vora fosca per a màxim contrast sobre el sostre crema
      const housing = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.04, 0.036, 22), downlightBezelMat);
      housing.position.set(dx, dy, dz);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(rad * 0.80, 22).rotateX(Math.PI / 2), downlightDiscMat);
      disc.position.set(dx, dy - 0.020, dz);
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(rad * 4.2, rad * 4.2).rotateX(Math.PI / 2), downlightHaloMat);
      halo.position.set(dx, dy - 0.028, dz);
      plateaGroup.add(housing, disc, halo);
    });

    // === BUTAQUES ESCULPIDES (Platea + Galeries superiors en 3 InstancedMesh) ===
    const allSeats = [];
    for (let row = 0; row < 12; row++) {
      const rz = 2.25 + row * 0.84;
      for (let c = 0; c < 4; c++) allSeats.push([-4.75 + c * 0.56, 0, rz, 0]);
      for (let c = 0; c < 8; c++) allSeats.push([-1.96 + c * 0.56, 0, rz, 0]);
      for (let c = 0; c < 4; c++) allSeats.push([3.07 + c * 0.56, 0, rz, 0]);
    }
    gallerySeatPositions.forEach((s) => allSeats.push(s));

    const seatVelvetMat = new THREE.MeshStandardMaterial({ color: 0x8e1e26, roughness: 0.78, metalness: 0.05 });
    const seatFrameMat = new THREE.MeshStandardMaterial({ color: 0x1a1e28, roughness: 0.55, metalness: 0.42 });
    const cushionInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.44, 0.11, 0.42), seatVelvetMat, allSeats.length);
    const backInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 0.54, 0.09), seatVelvetMat, allSeats.length);
    const frameInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.51, 0.48, 0.36), seatFrameMat, allSeats.length);

    allSeats.forEach(([sx, sy, sz, rotY], i) => {
      const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
      dObj.position.set(sx, sy + 0.38, sz); dObj.rotation.set(0.06, rotY, 0); dObj.updateMatrix();
      cushionInst.setMatrixAt(i, dObj.matrix);

      dObj.position.set(sx + sinR * 0.16, sy + 0.67, sz + cosR * 0.16); dObj.rotation.set(-0.14, rotY, 0); dObj.updateMatrix();
      backInst.setMatrixAt(i, dObj.matrix);

      dObj.position.set(sx, sy + 0.25, sz); dObj.rotation.set(0, rotY, 0); dObj.updateMatrix();
      frameInst.setMatrixAt(i, dObj.matrix);
    });
    cushionInst.instanceMatrix.needsUpdate = true;
    backInst.instanceMatrix.needsUpdate = true;
    frameInst.instanceMatrix.needsUpdate = true;
    plateaGroup.add(frameInst, cushionInst, backInst);

    // === CABINA DE CONTROL POSTERIOR (Llotja amb finestra, taula X32 i pantalla DasLight 5!) ===
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(13.8, wallH, 0.32), creamWallMat);
    rearWall.position.set(0, wallH / 2, 13.85);
    const boothDeck = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.26, 2.2), balcFloorMat);
    boothDeck.position.set(0, balcY, 12.75);
    const boothFrontWall = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.05, 0.18), creamWallMat);
    boothFrontWall.position.set(0, balcY + 0.52, 11.72);
    const boothRailTop = new THREE.Mesh(new THREE.BoxGeometry(9.84, 0.08, 0.24), warmWoodMat);
    boothRailTop.position.set(0, balcY + 1.06, 11.72);
    // Marc de la finestra de cabina (pilars laterals + llinda) + interior fosc
    [-3.7, 3.7].forEach((bx) => {
      const bCol = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 0.22), creamWallMat);
      bCol.position.set(bx, balcY + 2.35, 11.74);
      plateaGroup.add(bCol);
    });
    const boothTopHeader = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.4, 0.22), creamWallMat);
    boothTopHeader.position.set(0, balcY + 4.3, 11.74);
    const boothInterior = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.6, 0.14), darkWallMat);
    boothInterior.position.set(0, balcY + 2.3, 13.55);
    const boothGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(5.0, 2.15),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.75, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    boothGlass.position.set(0, balcY + 2.15, 11.76);
    // Consola Behringer X32 + pantalla DasLight 5 visibles dins la finestra de cabina!
    const x32Desk = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.24, 0.70), darkWallMat);
    x32Desk.position.set(-0.95, balcY + 1.24, 12.22);
    const x32Glow = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.24), new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide }));
    x32Glow.rotation.x = 0.55;
    x32Glow.position.set(-0.95, balcY + 1.44, 12.02);
    const dasScreen = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.05), darkWallMat);
    dasScreen.position.set(0.75, balcY + 1.56, 12.22);
    const dasGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.40), new THREE.MeshBasicMaterial({ color: 0x818cf8, side: THREE.DoubleSide }));
    dasGlow.position.set(0.75, balcY + 1.56, 12.18);
    plateaGroup.add(rearWall, boothDeck, boothFrontWall, boothRailTop, boothTopHeader, boothInterior, boothGlass, x32Desk, x32Glow, dasScreen, dasGlow);

    scene.add(plateaGroup);

    // === 8. LES 5 BARRES D'IL·LUMINACIÓ ===
    const barGroups = {};
    const cableMat = new THREE.MeshBasicMaterial({ color: 0x64748b });

    const fCfg = THEATRE_GEO.bars.frontal;
    const frontalGroup = new THREE.Group();
    frontalGroup.add(buildTruss3D(fCfg.length));
    [-2.7, 2.7].forEach((tx) => {
      const cLen = wallH - (SH + fCfg.yAboveStage);
      const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, cLen, 6), cableMat);
      cab.position.set(tx, cLen / 2, 0);
      frontalGroup.add(cab);
    });
    frontalGroup.position.set(0, SH + fCfg.yAboveStage, fCfg.z);
    scene.add(frontalGroup);
    barGroups.frontal = frontalGroup;

    const pCfg = THEATRE_GEO.bars.proscenio;
    const proscGroup = new THREE.Group();
    const pPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, pCfg.length, 12).rotateZ(Math.PI / 2), steelMat);
    proscGroup.add(pPipe);
    [-3.02, 3.02].forEach((px) => {
      const pa = buildPASpeaker();
      pa.position.set(px, -0.44, 0.05);
      proscGroup.add(pa);
    });
    proscGroup.position.set(0, SH + pCfg.yAboveStage, pCfg.z);
    scene.add(proscGroup);
    barGroups.proscenio = proscGroup;

    const barCables = {};
    ["barra1", "barra2", "barra3"].forEach((bid) => {
      const cfg = THEATRE_GEO.bars[bid];
      const bg = new THREE.Group();
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, cfg.length, 12).rotateZ(Math.PI / 2), steelMat);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.09), darkWallMat);
      box.position.set(-4.5, 0.06, 0);
      bg.add(pipe, box);
      bg.position.set(0, SH + cfg.yAboveStage, cfg.z);
      scene.add(bg);
      barGroups[bid] = bg;

      const cables = [];
      [-4.2, 0, 4.2].forEach((cx) => {
        const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), cableMat);
        cab.position.set(cx, 0, cfg.z);
        scene.add(cab);
        cables.push(cab);
      });
      barCables[bid] = cables;
    });

    function updateBarHeight(bid, yAboveStage) {
      const cfg = THEATRE_GEO.bars[bid];
      cfg.yAboveStage = yAboveStage;
      const worldY = SH + yAboveStage;
      if (barGroups[bid]) barGroups[bid].position.y = worldY;
      if (barCables[bid]) {
        const cableLen = Math.max(0.2, wallH - worldY);
        barCables[bid].forEach((cab) => {
          cab.scale.y = cableLen;
          cab.position.y = worldY + cableLen / 2;
        });
      }
    }
    ["barra1", "barra2", "barra3"].forEach((bid) => updateBarHeight(bid, THEATRE_GEO.bars[bid].yAboveStage));

    // === 9. CONTROL DE LLUM DE PLATEA (0–100 %) ===
    const offColor = new THREE.Color(0x262d3b);
    const onColor = new THREE.Color(0xffffff);
    function setHouseLights(pct) {
      const f = Math.max(0, Math.min(100, pct)) / 100;
      downlightDiscMat.color.copy(offColor).lerp(onColor, Math.pow(f, 0.5));
      downlightHaloMat.opacity = f * 0.88;
      houseLights.forEach((pl, idx) => {
        pl.intensity = f * (idx < 2 ? 1.55 : 0.95);
      });
      ambLight.intensity = 0.22 + f * 0.42;
      hemiLight.intensity = 0.20 + f * 0.35;
    }
    setHouseLights(0);

    // === 10. MARCADOR LÀSER (per apuntar focus o col·locar actors/atrezzo) ===
    const aimMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.25, 32),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
    );
    aimMarker.rotation.x = -Math.PI / 2;
    aimMarker.visible = false;
    scene.add(aimMarker);

    // Animació del teló vermell
    let targetCurtainPct = 100, currentCurtainPct = 100;
    function setCurtain(pct, instant = false) {
      targetCurtainPct = Math.max(0, Math.min(100, pct));
      if (instant) currentCurtainPct = targetCurtainPct;
    }
    function updateCurtainAnim() {
      currentCurtainPct += (targetCurtainPct - currentCurtainPct) * 0.14;
      const openFrac = currentCurtainPct / 100;
      const scaleX = Math.max(0.13, 1 - openFrac * 0.87);
      curtainLeft.scale.x = scaleX;
      curtainRight.scale.x = scaleX;
      const halfNow = (curtainHalfW * scaleX) / 2;
      curtainLeft.position.x = -THEATRE_GEO.bocaWidth / 2 - 0.10 + halfNow;
      curtainRight.position.x = THEATRE_GEO.bocaWidth / 2 + 0.10 - halfNow;
    }

    // === CÀMERA PRESETS + VOL LLIURE WASD / QE ===
    const CAMERA_PRESETS = {
      cabina: { pos: [0, 4.45, 11.05], target: [0, 2.45, -1.6] },
      inside: { pos: [0, 2.75, -2.55], target: [0, 5.55, 1.35] },
      front:  { pos: [0, 2.25, 4.35],  target: [0, 2.55, -2.0] },
      top:    { pos: [0, 15.8, 0.3],   target: [0, 1.10, -1.8] },
      side:   { pos: [8.8, 3.85, 1.6], target: [0, 2.75, -2.2] },
      bars:   { pos: [4.3, 6.15, 6.7], target: [0, 5.45, -1.2] },
    };

    let camAnim = null;
    function animateCameraTo(posArr, tgtArr, instant = false) {
      if (instant) {
        camAnim = null;
        camera.position.set(posArr[0], posArr[1], posArr[2]);
        controls.target.set(tgtArr[0], tgtArr[1], tgtArr[2]);
        controls.update();
        return;
      }
      camAnim = {
        startPos: camera.position.clone(),
        startTgt: controls.target.clone(),
        endPos: new THREE.Vector3(posArr[0], posArr[1], posArr[2]),
        endTgt: new THREE.Vector3(tgtArr[0], tgtArr[1], tgtArr[2]),
        t: 0,
      };
    }

    function setCameraPreset(key, instant = false) {
      const p = CAMERA_PRESETS[key];
      if (!p) return;
      animateCameraTo(p.pos, p.target, instant);
    }

    function focusOnWorldPoint(vec3) {
      const destPos = vec3.clone().add(new THREE.Vector3(1.1, -0.7, 2.2));
      destPos.y = Math.max(1.5, Math.min(8.2, destPos.y));
      animateCameraTo([destPos.x, destPos.y, destPos.z], [vec3.x, vec3.y, vec3.z], false);
    }

    controls.addEventListener("start", () => { camAnim = null; });

    const keysDown = new Set();
    window.addEventListener("keydown", (e) => {
      if (e.target && ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "q", "e", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        keysDown.add(k);
        camAnim = null;
      }
    });
    window.addEventListener("keyup", (e) => { keysDown.delete(e.key.toLowerCase()); });

    const tmpFwd = new THREE.Vector3(), tmpRight = new THREE.Vector3(), tmpMove = new THREE.Vector3();
    function updateCameraMotion() {
      if (camAnim) {
        camAnim.t = Math.min(1, camAnim.t + 0.065);
        const ease = 1 - Math.pow(1 - camAnim.t, 3);
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
        controls.target.lerpVectors(camAnim.startTgt, camAnim.endTgt, ease);
        if (camAnim.t >= 1) camAnim = null;
      }
      if (keysDown.size > 0) {
        const spd = 0.11;
        camera.getWorldDirection(tmpFwd);
        tmpRight.crossVectors(tmpFwd, camera.up).normalize();
        tmpMove.set(0, 0, 0);
        if (keysDown.has("w") || keysDown.has("arrowup")) tmpMove.addScaledVector(tmpFwd, spd);
        if (keysDown.has("s") || keysDown.has("arrowdown")) tmpMove.addScaledVector(tmpFwd, -spd);
        if (keysDown.has("d") || keysDown.has("arrowright")) tmpMove.addScaledVector(tmpRight, spd);
        if (keysDown.has("a") || keysDown.has("arrowleft")) tmpMove.addScaledVector(tmpRight, -spd);
        if (keysDown.has("e")) tmpMove.y += spd;
        if (keysDown.has("q")) tmpMove.y -= spd;
        camera.position.add(tmpMove);
        controls.target.add(tmpMove);
      }
      controls.update();
    }

    let lastW = 0, lastH = 0;
    function onResize() {
      const w = container.clientWidth, h = container.clientHeight;
      if (!w || !h || (w === lastW && h === lastH)) return;
      lastW = w; lastH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    }

    return {
      scene,
      camera,
      renderer,
      controls,
      barGroups,
      stageSurfaceTargets,
      drapesGroup,
      plateaGroup,
      aimMarker,
      updateBarHeight,
      setHouseLights,
      setCurtain,
      updateCurtainAnim,
      updateCameraMotion,
      setCameraPreset,
      focusOnWorldPoint,
      onResize,
      getCurtainOpenness: () => currentCurtainPct / 100,
    };
  }

  window.TC_STAGE3D = { createTheatreScene };
})();
