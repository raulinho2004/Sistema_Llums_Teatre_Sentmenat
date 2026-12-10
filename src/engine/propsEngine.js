/* Teatre del Coro — Motor d'Actors mòbils i Atrezzo 3D (Escenografia) */
(function () {
  const { THEATRE_GEO } = window.TC_DATA;
  const SH = THEATRE_GEO.stageHeight;

  const PROP_CATALOG = [
    { type: "actor",          icon: "🧍", defaultX: 0.0,  defaultZ: -1.8, cat: "actors" },
    { type: "mic_stand",      icon: "🎤", defaultX: 0.0,  defaultZ: -1.2, cat: "audio"  },
    { type: "lectern",        icon: "📖", defaultX: -1.6, defaultZ: -1.3, cat: "drama"  },
    { type: "cardboard_tree", icon: "🌳", defaultX: -2.8, defaultZ: -4.2, cat: "decor"  },
    { type: "cardboard_bush", icon: "🌿", defaultX: 2.5,  defaultZ: -4.0, cat: "decor"  },
    { type: "crate",          icon: "📦", defaultX: -1.9, defaultZ: -3.1, cat: "decor"  },
    { type: "table",          icon: "🪑", defaultX: 1.4,  defaultZ: -2.8, cat: "drama"  },
    { type: "chair",          icon: "💺", defaultX: 0.6,  defaultZ: -2.5, cat: "drama"  },
    { type: "monitor",        icon: "🔊", defaultX: -1.2, defaultZ: -0.55, cat: "audio" },
  ];

  function createInitialProps() {
    return [
      {
        id: "actor_1",
        type: "actor",
        name_ca: "Actor 1 (Esquerra)",
        name_es: "Actor 1 (Izquierda)",
        x: -2.10,
        z: -2.20,
        rotY: 0.14,
        scale: 1.0,
        visible: true,
        color: "#384359",
      },
      {
        id: "actor_2",
        type: "actor",
        name_ca: "Actor 2 (Centre)",
        name_es: "Actor 2 (Centro)",
        x: 0.00,
        z: -1.85,
        rotY: 0.0,
        scale: 1.0,
        visible: true,
        color: "#223859",
      },
      {
        id: "actor_3",
        type: "actor",
        name_ca: "Actor 3 (Dreta)",
        name_es: "Actor 3 (Derecha)",
        x: 2.10,
        z: -2.20,
        rotY: -0.14,
        scale: 1.0,
        visible: true,
        color: "#5d2836",
      },
    ];
  }

  // Textures procedurals per a fusta, cartró pintat i reixeta
  function makeCardboardTexture(mode) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");

    if (mode === "kraft") {
      ctx.fillStyle = "#b58b5b";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 6) {
        ctx.fillStyle = y % 12 === 0 ? "rgba(80,50,20,0.12)" : "rgba(255,235,200,0.06)";
        ctx.fillRect(0, y, 256, 3);
      }
      for (let i = 0; i < 1200; i++) {
        ctx.fillStyle = `rgba(60,38,18,${(Math.random() * 0.12).toFixed(2)})`;
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 1);
      }
    } else if (mode === "tree") {
      // Pintat artesanal de decorat de teatre (verd fullatge + pinzellades)
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0.0, "#4ea04c");
      g.addColorStop(0.55, "#2f7436");
      g.addColorStop(1.0, "#1d4e26");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      // Pinzellades de fulles
      for (let i = 0; i < 140; i++) {
        const px = Math.random() * 256;
        const py = Math.random() * 256;
        const r = 8 + Math.random() * 18;
        ctx.fillStyle = i % 3 === 0 ? "rgba(130,210,100,0.22)" : i % 3 === 1 ? "rgba(22,65,28,0.24)" : "rgba(76,158,68,0.2)";
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Textura subtil de cartró ondulat sota la pintura
      ctx.strokeStyle = "rgba(0,0,0,0.06)";
      ctx.lineWidth = 1;
      for (let y = 0; y < 256; y += 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
      }
    } else if (mode === "bush") {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0.0, "#5cb354");
      g.addColorStop(0.65, "#2f7a38");
      g.addColorStop(1.0, "#1c4a24");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(145,220,108,0.22)" : "rgba(20,58,26,0.22)";
        ctx.beginPath();
        ctx.arc(Math.random() * 256, Math.random() * 256, 6 + Math.random() * 14, 0, Math.PI * 2);
        ctx.fill();
      }
      // Petites floretes pintades de teatre
      const flColors = ["#fde047", "#f9a8d4", "#fef3c7"];
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = flColors[i % flColors.length];
        ctx.beginPath();
        ctx.arc(28 + Math.random() * 200, 35 + Math.random() * 170, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (mode === "wood") {
      ctx.fillStyle = "#926239";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 32) {
        ctx.fillStyle = y % 64 === 0 ? "rgba(255,220,175,0.08)" : "rgba(45,25,10,0.10)";
        ctx.fillRect(0, y, 256, 31);
        ctx.fillStyle = "rgba(35,18,6,0.35)";
        ctx.fillRect(0, y + 31, 256, 1.5);
      }
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = "rgba(55,32,14,0.12)";
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 24 + Math.random() * 48, 1.5);
      }
    } else if (mode === "grille") {
      ctx.fillStyle = "#161920";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#08090c";
      for (let y = 4; y < 256; y += 8) {
        for (let x = 4; x < 256; x += 8) {
          ctx.beginPath();
          ctx.arc(x + ((y / 8) % 2) * 4, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createPropsEngine(scene) {
    const rootGroup = new THREE.Group();
    rootGroup.name = "ScenographyProps";
    scene.add(rootGroup);

    // Materials compartits
    const kraftTex = makeCardboardTexture("kraft");
    const treeTex = makeCardboardTexture("tree");
    const bushTex = makeCardboardTexture("bush");
    const woodTex = makeCardboardTexture("wood");
    const grilleTex = makeCardboardTexture("grille");

    const matSkin = new THREE.MeshStandardMaterial({ color: 0xe6c7ad, roughness: 0.72, metalness: 0.02 });
    const matHair = new THREE.MeshStandardMaterial({ color: 0x2a201b, roughness: 0.85, metalness: 0.02 });
    const matBaseDark = new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.65, metalness: 0.25 });
    const matMetalDark = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.38, metalness: 0.82 });
    const matChrome = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.92 });
    const matPine = new THREE.MeshStandardMaterial({ color: 0xc99f6a, roughness: 0.82, metalness: 0.04 });
    const matWood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.76, metalness: 0.05 });
    const matDarkWood = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x6e4728, roughness: 0.68, metalness: 0.08 });
    const matKraft = new THREE.MeshStandardMaterial({ map: kraftTex, roughness: 0.92, metalness: 0.0 });
    const matTreeFront = new THREE.MeshStandardMaterial({ map: treeTex, roughness: 0.86, metalness: 0.0 });
    const matBushFront = new THREE.MeshStandardMaterial({ map: bushTex, roughness: 0.88, metalness: 0.0 });
    const matBark = new THREE.MeshStandardMaterial({ color: 0x6e472b, roughness: 0.9, metalness: 0.0 });
    const matPaper = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0.0 });
    const matMonitorBody = new THREE.MeshStandardMaterial({ color: 0x151820, roughness: 0.68, metalness: 0.2 });
    const matGrille = new THREE.MeshStandardMaterial({ map: grilleTex, roughness: 0.5, metalness: 0.65 });
    const matSandbag = new THREE.MeshStandardMaterial({ color: 0x2e2a25, roughness: 0.95, metalness: 0.0 });

    const ringGeo = new THREE.RingGeometry(0.32, 0.40, 36).rotateX(-Math.PI / 2);
    const arrowGeo = new THREE.ConeGeometry(0.08, 0.18, 3).rotateX(Math.PI / 2);
    const selMat = new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });

    // === CONSTRUCTORS 3D PER TIPUS ===
    function buildActorMesh(colorHex) {
      const g = new THREE.Group();
      const matSuit = new THREE.MeshStandardMaterial({ color: colorHex || "#384359", roughness: 0.78, metalness: 0.04 });
      const matTrousers = new THREE.MeshStandardMaterial({ color: 0x1c212c, roughness: 0.82, metalness: 0.04 });

      // Peana discreta
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 24), matBaseDark);
      base.position.y = 0.015;
      g.add(base);

      // Cames + sabates
      [-0.085, 0.085].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.050, 0.84, 14), matTrousers);
        leg.position.set(lx, 0.45, 0);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.06, 0.19), matBaseDark);
        shoe.position.set(lx, 0.055, 0.04);
        g.add(leg, shoe);
      });

      // Tors esculpit (LatheGeometry)
      const torsoPts = [
        new THREE.Vector2(0.00, 0.00),
        new THREE.Vector2(0.15, 0.03),
        new THREE.Vector2(0.135, 0.20),
        new THREE.Vector2(0.195, 0.48),
        new THREE.Vector2(0.215, 0.57),
        new THREE.Vector2(0.08, 0.62),
        new THREE.Vector2(0.00, 0.62),
      ];
      const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 18), matSuit);
      torso.scale.set(1.06, 1, 0.66);
      torso.position.y = 0.84;
      g.add(torso);

      // Braços naturals + mans
      [-1, 1].forEach((s) => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.56, 12), matSuit);
        arm.position.set(s * 0.23, 1.13, 0.03);
        arm.rotation.z = s * 0.11;
        arm.rotation.x = -0.09;
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), matSkin);
        hand.position.set(s * 0.26, 0.85, 0.06);
        g.add(arm, hand);
      });

      // Coll, cap, cabell i nas subtil (per veure l'orientació facial!)
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.058, 0.10, 12), matSkin);
      neck.position.y = 1.48;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 18, 16), matSkin);
      head.scale.set(0.92, 1.08, 0.98);
      head.position.y = 1.62;
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.116, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), matHair);
      hair.scale.set(0.95, 1.05, 1.02);
      hair.position.set(0, 1.635, -0.012);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.042, 8).rotateX(Math.PI / 2), matSkin);
      nose.position.set(0, 1.615, 0.112);
      g.add(neck, head, hair, nose);
      return g;
    }

    function buildMicStandMesh() {
      const g = new THREE.Group();
      // Trípode 3 potes
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.08, 12), matMetalDark);
      hub.position.y = 0.09;
      g.add(hub);
      for (let i = 0; i < 3; i++) {
        const ang = (i * Math.PI * 2) / 3 + Math.PI / 6;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.011, 0.34, 8), matMetalDark);
        leg.position.set(Math.cos(ang) * 0.15, 0.05, Math.sin(ang) * 0.15);
        leg.rotation.z = Math.cos(ang) * 1.25;
        leg.rotation.x = -Math.sin(ang) * 1.25;
        g.add(leg);
      }
      // Mast vertical + rosques
      const lowerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.85, 10), matMetalDark);
      lowerTube.position.y = 0.52;
      const clutch = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.06, 10), matBaseDark);
      clutch.position.y = 0.94;
      const upperTube = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.45, 10), matChrome);
      upperTube.position.y = 1.15;
      const boomJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 10).rotateZ(Math.PI / 2), matBaseDark);
      boomJoint.position.y = 1.38;
      // Braç girafa
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 10), matMetalDark);
      boom.position.set(0, 1.46, 0.11);
      boom.rotation.x = 1.18;
      // Micròfon tipus SM58
      const micHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.011, 0.14, 10), matMetalDark);
      micHandle.position.set(0, 1.59, 0.40);
      micHandle.rotation.x = 1.38;
      const micGrille = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), matChrome);
      micGrille.position.set(0, 1.605, 0.48);
      // Cable XLR enrotllat discret a terra
      const cable = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.007, 6, 20).rotateX(Math.PI / 2), matBaseDark);
      cable.position.set(0.08, 0.01, -0.08);
      g.add(lowerTube, clutch, upperTube, boomJoint, boom, micHandle, micGrille, cable);
      return g;
    }

    function buildLecternMesh() {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.045, 0.42), matDarkWood);
      base.position.y = 0.0225;
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.06, 0.12), matDarkWood);
      col.position.set(0, 0.56, -0.04);
      const frontModesty = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, 0.03), matWood);
      frontModesty.position.set(0, 0.56, 0.06);
      const deskGroup = new THREE.Group();
      deskGroup.position.set(0, 1.12, 0.02);
      deskGroup.rotation.x = -0.34; // inclinat cap a l'actor que parla cap al públic (+Z)
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.03, 0.42), matDarkWood);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.025), matDarkWood);
      lip.position.set(0, 0.025, -0.195);
      // Fulls de guió blancs
      const page1 = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.006, 0.29), matPaper);
      page1.position.set(-0.11, 0.018, 0.01);
      page1.rotation.y = 0.04;
      const page2 = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.006, 0.29), matPaper);
      page2.position.set(0.11, 0.021, 0.0);
      page2.rotation.y = -0.05;
      // Micròfon coll de cigne al faristol
      const goose = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.26, 8), matMetalDark);
      goose.position.set(0.19, 0.13, 0.12);
      goose.rotation.x = -0.35;
      const capsule = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), matBaseDark);
      capsule.position.set(0.19, 0.25, 0.06);
      deskGroup.add(board, lip, page1, page2, goose, capsule);
      g.add(base, col, frontModesty, deskGroup);
      return g;
    }

    function buildCardboardTreeMesh() {
      const g = new THREE.Group();

      // Silueta plana retallada de cartró (tronc + copa ondulada teatral)
      const crownShape = new THREE.Shape();
      crownShape.moveTo(-0.22, 0.85);
      crownShape.bezierCurveTo(-0.75, 0.88, -0.92, 1.38, -0.64, 1.66);
      crownShape.bezierCurveTo(-0.82, 2.02, -0.45, 2.38, -0.10, 2.30);
      crownShape.bezierCurveTo(0.05, 2.52, 0.45, 2.45, 0.52, 2.15);
      crownShape.bezierCurveTo(0.88, 2.08, 0.92, 1.56, 0.65, 1.35);
      crownShape.bezierCurveTo(0.82, 1.02, 0.48, 0.82, 0.22, 0.85);
      crownShape.closePath();

      const extrudeOpts = { depth: 0.032, bevelEnabled: false, curveSegments: 10 };
      const crownGeo = new THREE.ExtrudeGeometry(crownShape, extrudeOpts);
      crownGeo.translate(0, 0, -0.016);
      // Cara frontal pintada + cantells/darrere de cartró kraft!
      const crown = new THREE.Mesh(crownGeo, [matTreeFront, matKraft]);
      g.add(crown);

      // Cara posterior kraft explícita (per veure el cartró marró pel darrere!)
      const backCrown = new THREE.Mesh(new THREE.ShapeGeometry(crownShape, 10), matKraft);
      backCrown.rotation.y = Math.PI;
      backCrown.position.z = -0.017;
      g.add(backCrown);

      // Tronc pla retallat de cartró
      const trunkShape = new THREE.Shape();
      trunkShape.moveTo(-0.24, 0);
      trunkShape.lineTo(-0.15, 0.92);
      trunkShape.lineTo(0.15, 0.92);
      trunkShape.lineTo(0.26, 0);
      trunkShape.closePath();
      const trunkGeo = new THREE.ExtrudeGeometry(trunkShape, extrudeOpts);
      trunkGeo.translate(0, 0, -0.016);
      const trunk = new THREE.Mesh(trunkGeo, [matBark, matKraft]);
      const backTrunk = new THREE.Mesh(new THREE.ShapeGeometry(trunkShape), matKraft);
      backTrunk.rotation.y = Math.PI;
      backTrunk.position.z = -0.017;
      g.add(trunk, backTrunk);

      // Peu posterior teatral de fusta en triangle (cavallet d'atrezzo + sac de sorra!)
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.75, 0.045), matPine);
      spine.position.set(0, 0.88, -0.042);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.72), matPine);
      foot.position.set(0, 0.023, -0.39);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.48, 0.040), matPine);
      brace.position.set(0, 0.68, -0.36);
      brace.rotation.x = 0.48;
      const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 0.035), matPine);
      crossBar.position.set(0, 1.38, -0.04);
      const sandbag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.10, 0.18), matSandbag);
      sandbag.position.set(0, 0.06, -0.58);
      g.add(spine, foot, brace, crossBar, sandbag);

      return g;
    }

    function buildCardboardBushMesh() {
      const g = new THREE.Group();
      const bushShape = new THREE.Shape();
      bushShape.moveTo(-0.74, 0);
      bushShape.bezierCurveTo(-0.82, 0.34, -0.60, 0.68, -0.34, 0.62);
      bushShape.bezierCurveTo(-0.24, 0.96, 0.24, 0.98, 0.34, 0.64);
      bushShape.bezierCurveTo(0.62, 0.72, 0.84, 0.34, 0.74, 0);
      bushShape.closePath();

      const bushGeo = new THREE.ExtrudeGeometry(bushShape, { depth: 0.028, bevelEnabled: false, curveSegments: 10 });
      bushGeo.translate(0, 0, -0.014);
      const bush = new THREE.Mesh(bushGeo, [matBushFront, matKraft]);
      const backBush = new THREE.Mesh(new THREE.ShapeGeometry(bushShape, 10), matKraft);
      backBush.rotation.y = Math.PI;
      backBush.position.z = -0.015;

      // 2 suports triangulars de fusta al darrere
      [-0.36, 0.36].forEach((bx) => {
        const vPost = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.035), matPine);
        vPost.position.set(bx, 0.28, -0.034);
        const hFoot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.38), matPine);
        hFoot.position.set(bx, 0.018, -0.21);
        const diag = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.55, 0.03), matPine);
        diag.position.set(bx, 0.24, -0.20);
        diag.rotation.x = 0.62;
        g.add(vPost, hFoot, diag);
      });
      g.add(bush, backBush);
      return g;
    }

    function buildCrateMesh() {
      const g = new THREE.Group();
      const s = 0.66;
      const core = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), matWood);
      core.position.y = s / 2;
      g.add(core);
      // Marc de llistons exteriors
      const bar = 0.055;
      [-1, 1].forEach((sx) => {
        [-1, 1].forEach((sz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(bar, s + 0.01, bar), matDarkWood);
          post.position.set(sx * (s / 2 - bar / 2 + 0.01), s / 2, sz * (s / 2 - bar / 2 + 0.01));
          g.add(post);
        });
      });
      [0.03, s - 0.03].forEach((ry) => {
        [-1, 1].forEach((sz) => {
          const railX = new THREE.Mesh(new THREE.BoxGeometry(s + 0.02, bar, 0.025), matDarkWood);
          railX.position.set(0, ry, sz * (s / 2 + 0.008));
          g.add(railX);
        });
        [-1, 1].forEach((sx) => {
          const railZ = new THREE.Mesh(new THREE.BoxGeometry(0.025, bar, s + 0.02), matDarkWood);
          railZ.position.set(sx * (s / 2 + 0.008), ry, 0);
          g.add(railZ);
        });
      });
      // Llistons diagonals de caixa teatral
      [-1, 1].forEach((sz) => {
        const diag = new THREE.Mesh(new THREE.BoxGeometry(s * 1.15, 0.045, 0.02), matDarkWood);
        diag.position.set(0, s / 2, sz * (s / 2 + 0.006));
        diag.rotation.z = Math.PI / 4;
        g.add(diag);
      });
      return g;
    }

    function buildTableMesh() {
      const g = new THREE.Group();
      const w = 1.44, d = 0.78, h = 0.76;
      const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.048, d), matWood);
      top.position.y = h - 0.024;
      const apronF = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, 0.09, 0.028), matDarkWood);
      apronF.position.set(0, h - 0.09, d / 2 - 0.07);
      const apronB = apronF.clone();
      apronB.position.z = -(d / 2 - 0.07);
      const apronL = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.09, d - 0.14), matDarkWood);
      apronL.position.set(-(w / 2 - 0.07), h - 0.09, 0);
      const apronR = apronL.clone();
      apronR.position.x = w / 2 - 0.07;
      g.add(top, apronF, apronB, apronL, apronR);
      [-1, 1].forEach((sx) => {
        [-1, 1].forEach((sz) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, h - 0.04, 0.06), matDarkWood);
          leg.position.set(sx * (w / 2 - 0.08), (h - 0.04) / 2, sz * (d / 2 - 0.08));
          g.add(leg);
        });
      });
      return g;
    }

    function buildChairMesh() {
      const g = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.042, 0.44), matWood);
      seat.position.y = 0.45;
      g.add(seat);
      // 4 potes
      [-0.19, 0.19].forEach((lx) => {
        [-0.18, 0.18].forEach((lz) => {
          const hLeg = lz < 0 ? 0.89 : 0.44;
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.038, hLeg, 0.038), matDarkWood);
          leg.position.set(lx, hLeg / 2, lz);
          g.add(leg);
        });
      });
      // Travessers del respatller
      [0.64, 0.76, 0.86].forEach((ry) => {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.06, 0.024), matWood);
        slat.position.set(0, ry, -0.18);
        g.add(slat);
      });
      return g;
    }

    function buildMonitorMesh() {
      const g = new THREE.Group();
      // Cunya de monitor de terra (Yamaha DBR style) inclinada 42° cap a l'actor!
      const shape = new THREE.Shape();
      shape.moveTo(-0.18, 0);
      shape.lineTo(0.18, 0);
      shape.lineTo(0.18, 0.10);
      shape.lineTo(-0.08, 0.30);
      shape.lineTo(-0.18, 0.24);
      shape.closePath();

      const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.46, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
      bodyGeo.translate(0, 0, -0.23);
      bodyGeo.rotateY(-Math.PI / 2); // cara inclinada mirant cap a -Z o +Z (ara mira cap a +Z)
      const body = new THREE.Mesh(bodyGeo, matMonitorBody);
      body.position.y = 0.012;
      g.add(body);

      const grille = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), matGrille);
      grille.position.set(0, 0.224, 0.062);
      grille.rotation.x = -0.915;
      g.add(grille);

      // LED verd d'encesa lateral discret
      const led = new THREE.Mesh(new THREE.CircleGeometry(0.009, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
      led.position.set(0.243, 0.07, -0.08);
      led.rotation.y = Math.PI / 2;
      g.add(led);
      return g;
    }

    function buildPropVisual(p) {
      const wrap = new THREE.Group();
      let model;
      if (p.type === "actor") model = buildActorMesh(p.color);
      else if (p.type === "mic_stand") model = buildMicStandMesh();
      else if (p.type === "lectern") model = buildLecternMesh();
      else if (p.type === "cardboard_tree") model = buildCardboardTreeMesh();
      else if (p.type === "cardboard_bush") model = buildCardboardBushMesh();
      else if (p.type === "crate") model = buildCrateMesh();
      else if (p.type === "table") model = buildTableMesh();
      else if (p.type === "chair") model = buildChairMesh();
      else model = buildMonitorMesh();

      const pickMeshes = [];
      model.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
          obj.userData.propId = p.id;
          pickMeshes.push(obj);
        }
      });
      wrap.add(model);

      // Anell verd de selecció + fletxa d'orientació a terra
      const selGroup = new THREE.Group();
      const ring = new THREE.Mesh(ringGeo, selMat);
      ring.position.y = 0.018;
      const arrow = new THREE.Mesh(arrowGeo, selMat);
      arrow.position.set(0, 0.024, 0.48);
      selGroup.add(ring, arrow);
      selGroup.visible = false;
      wrap.add(selGroup);

      return { wrap, selGroup, pickMeshes, type: p.type, color: p.color };
    }

    const entries = new Map();
    let pickableMeshes = [];

    function syncProps(props, selectedPropId) {
      const alive = new Set();
      let rebuildPickList = false;

      props.forEach((p) => {
        alive.add(p.id);
        let entry = entries.get(p.id);
        if (!entry || entry.type !== p.type || entry.color !== p.color) {
          if (entry) rootGroup.remove(entry.wrap);
          entry = buildPropVisual(p);
          rootGroup.add(entry.wrap);
          entries.set(p.id, entry);
          rebuildPickList = true;
        }
        entry.wrap.visible = p.visible !== false;
        entry.wrap.position.set(p.x, SH, p.z);
        entry.wrap.rotation.y = p.rotY || 0;
        const sc = p.scale || 1.0;
        entry.wrap.scale.set(sc, sc, sc);
        entry.selGroup.visible = p.visible !== false && p.id === selectedPropId;
      });

      // Eliminar props esborrats
      entries.forEach((entry, id) => {
        if (!alive.has(id)) {
          rootGroup.remove(entry.wrap);
          entries.delete(id);
          rebuildPickList = true;
        }
      });

      if (rebuildPickList) {
        pickableMeshes = [];
        entries.forEach((entry) => {
          entry.pickMeshes.forEach((m) => pickableMeshes.push(m));
        });
      }
    }

    return {
      rootGroup,
      syncProps,
      getPickableMeshes: () => pickableMeshes.filter((m) => {
        let cur = m;
        while (cur) {
          if (cur.visible === false) return false;
          cur = cur.parent;
        }
        return true;
      }),
    };
  }

  window.TC_PROPS = {
    PROP_CATALOG,
    createInitialProps,
    createPropsEngine,
  };
})();
