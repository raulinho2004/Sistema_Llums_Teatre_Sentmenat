/* Motor híbrid d'il·luminació 3D amb lluminàries detallades, gels visibles i ressaltat de grups */
(function () {
  const { THEATRE_GEO, GEL_SPECS, getFixtureEffectiveColor } = window.TC_DATA;

  function makeRadialPoolTexture(hardness) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 126);
    const inner = Math.min(0.88, 0.25 + hardness * 0.62);
    g.addColorStop(0, "rgba(255,255,255,1.0)");
    g.addColorStop(inner * 0.65, "rgba(255,255,255,0.88)");
    g.addColorStop(inner, "rgba(255,255,255,0.42)");
    g.addColorStop(1, "rgba(255,255,255,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  function makeFresnelLensTexture() {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "rgba(0,0,0,0.28)";
    ctx.lineWidth = 3;
    for (let r = 14; r <= 58; r += 11) {
      ctx.beginPath();
      ctx.arc(64, 64, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    return new THREE.CanvasTexture(c);
  }

  function makeGoboTexture(goboIdx) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = "#FFFFFF";
    const cx = 128, cy = 128;
    if (goboIdx === 0) {
      const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 118);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.82, "rgba(255,255,255,0.92)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, 118, 0, Math.PI * 2); ctx.fill();
    } else if (goboIdx === 1) {
      ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 68, cy + Math.sin(a) * 68, 17, 0, Math.PI * 2); ctx.fill();
      }
    } else if (goboIdx === 2) {
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const r = i % 2 === 0 ? 105 : 36;
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill();
    } else if (goboIdx === 3) {
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 108, 0, Math.PI * 2); ctx.clip();
      for (let y = 30; y < 230; y += 36) ctx.fillRect(15, y, 226, 18);
      ctx.restore();
    } else if (goboIdx === 4) {
      for (let i = 0; i < 16; i++) {
        const a = i * 2.399, rad = 18 + (i % 5) * 20;
        ctx.save(); ctx.translate(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); ctx.rotate(a);
        ctx.beginPath(); ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else {
      ctx.lineWidth = 22; ctx.strokeStyle = "#FFFFFF";
      ctx.beginPath(); ctx.arc(cx, cy, 84, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  function createBeamMaterial() {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xffffff) },
        uOpacity: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          float axial = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
          float rim = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.55);
          float alpha = axial * rim * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }

  function buildHangingYoke(span, drop, mat) {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(span, 0.022, 0.032), mat);
    top.position.y = -0.07;
    const armGeo = new THREE.BoxGeometry(0.022, drop, 0.030);
    const left = new THREE.Mesh(armGeo, mat);
    left.position.set(-span / 2 + 0.011, -0.07 - drop / 2, 0);
    const right = new THREE.Mesh(armGeo, mat);
    right.position.set(span / 2 - 0.011, -0.07 - drop / 2, 0);
    g.add(top, left, right);
    return g;
  }

  function createLightingEngine(stageCtx) {
    const { scene } = stageCtx;

    const texSoft = makeRadialPoolTexture(0.25);
    const texMedium = makeRadialPoolTexture(0.55);
    const texSharp = makeRadialPoolTexture(0.88);
    const texFresnelLens = makeFresnelLensTexture();
    const goboTextures = [0, 1, 2, 3, 4, 5].map(makeGoboTexture);

    const unitConeGeo = new THREE.CylinderGeometry(0.072, 1.0, 1.0, 26, 1, true);
    unitConeGeo.translate(0, -0.5, 0);
    unitConeGeo.rotateX(-Math.PI / 2);

    const floorDiscGeo = new THREE.PlaneGeometry(1, 1);
    floorDiscGeo.rotateX(-Math.PI / 2);

    // Pool dinàmic de 10 SpotLights físics reals
    const POOL_SIZE = 10;
    const spotPool = [];
    for (let i = 0; i < POOL_SIZE; i++) {
      const light = new THREE.SpotLight(0xffffff, 0, 22, Math.PI / 4, 0.55, 1.45);
      light.castShadow = i < 3;
      if (light.castShadow) {
        light.shadow.mapSize.width = 512;
        light.shadow.mapSize.height = 512;
        light.shadow.bias = -0.0005;
        light.shadow.camera.near = 0.8;
        light.shadow.camera.far = 18;
      }
      scene.add(light);
      scene.add(light.target);
      spotPool.push(light);
    }

    const fixtureNodes = new Map();
    const pickableMeshes = [];

    const bodyDarkMat = new THREE.MeshStandardMaterial({ color: 0x171b24, roughness: 0.48, metalness: 0.58 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x2f3747, roughness: 0.42, metalness: 0.72 });
    const clampMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.82 });
    const parMetalMat = new THREE.MeshStandardMaterial({ color: 0x474542, roughness: 0.36, metalness: 0.78 });

    function tagPickable(mesh, fid) {
      mesh.userData.fixtureId = fid;
      pickableMeshes.push(mesh);
      return mesh;
    }

    function buildFixtureMesh(fixture) {
      const root = new THREE.Group();
      root.userData.fixtureId = fixture.id;

      // Garra C-clamp a la barra
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.06, 10), clampMat);
      clamp.rotation.z = Math.PI / 2;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), clampMat);
      stem.position.y = -0.04;
      root.add(clamp, stem);

      // Grup de gir horitzontal (yoke / pan) + cap pivotable
      const panPivot = new THREE.Group();
      root.add(panPivot);

      const headPivot = new THREE.Group();
      headPivot.position.y = fixture.type === "moving_head" ? -0.30 : -0.22;
      root.add(headPivot);

      const lensMat = new THREE.MeshBasicMaterial({
        color: 0x222631,
        map: fixture.type === "fresnel" ? texFresnelLens : null,
      });

      // Anell de selecció 3D (es mostra en focus individual o en TOTS els del grup!)
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
      const selectRing = new THREE.Mesh(new THREE.RingGeometry(0.21, 0.26, 28), ringMat);
      selectRing.rotation.x = Math.PI / 2;
      selectRing.position.y = -0.15;
      root.add(selectRing);

      let barnFlaps = [];
      let gelPaneMat = null;

      if (fixture.type === "fresnel") {
        panPivot.add(buildHangingYoke(0.29, 0.16, trimMat));
        // Carcassa amb aletes de refrigeració
        const housing = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.23, 0.30), bodyDarkMat), fixture.id);
        const topRibs = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.035, 0.24), trimMat);
        topRibs.position.y = 0.125;
        const bezel = new THREE.Mesh(new THREE.RingGeometry(0.095, 0.12, 20), trimMat);
        bezel.position.z = 0.153;
        headPivot.add(housing, topRibs, bezel);

        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.096, 20), lensMat);
        lens.position.z = 0.152;
        headPivot.add(lens);

        // Portafiltres visible amb làmina translúcida del color real del gel!
        const frameRing = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.245, 0.012), trimMat);
        frameRing.position.z = 0.164;
        gelPaneMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
        const gelPane = new THREE.Mesh(new THREE.PlaneGeometry(0.195, 0.195), gelPaneMat);
        gelPane.position.z = 0.171;
        headPivot.add(frameRing, gelPane);

        // 4 viseres (pales) bisellades animades
        const flapMat = new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: 0.55, metalness: 0.45, side: THREE.DoubleSide });
        [
          { pos: [0, 0.122, 0.172], size: [0.22, 0.135], axis: "x", sign: -1 },
          { pos: [0, -0.122, 0.172], size: [0.22, 0.135], axis: "x", sign: 1 },
          { pos: [-0.122, 0, 0.172], size: [0.135, 0.22], axis: "y", sign: -1 },
          { pos: [0.122, 0, 0.172], size: [0.135, 0.22], axis: "y", sign: 1 },
        ].forEach((fs) => {
          const piv = new THREE.Group();
          piv.position.set(fs.pos[0], fs.pos[1], fs.pos[2]);
          const flap = new THREE.Mesh(new THREE.PlaneGeometry(fs.size[0], fs.size[1]), flapMat);
          flap.position.z = 0.068;
          flap.rotation.y = fs.axis === "y" ? Math.PI / 2 : 0;
          flap.rotation.x = fs.axis === "x" ? Math.PI / 2 : 0;
          piv.add(flap);
          headPivot.add(piv);
          barnFlaps.push({ piv, axis: fs.axis, sign: fs.sign });
        });
      } else if (fixture.type === "recorte") {
        panPivot.add(buildHangingYoke(0.26, 0.16, trimMat));
        const rear = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.20, 0.25), bodyDarkMat), fixture.id);
        rear.position.z = -0.10;
        const gate = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.08, 16), trimMat);
        gate.rotation.x = Math.PI / 2;
        gate.position.z = 0.05;
        // 4 llengüetes de ganivetes sobresortint del cos
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          const tab = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.075, 0.025), clampMat);
          tab.position.set(Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0.05);
          tab.rotation.z = a + Math.PI / 2;
          headPivot.add(tab);
        }
        const barrel = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.10, 0.34, 16), bodyDarkMat), fixture.id);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.z = 0.22;
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.072, 18), lensMat);
        lens.position.z = 0.394;
        headPivot.add(rear, gate, barrel, lens);
      } else if (fixture.type === "par_led") {
        panPivot.add(buildHangingYoke(0.25, 0.15, trimMat));
        const can = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.098, 0.22, 16), bodyDarkMat), fixture.id);
        can.rotation.x = Math.PI / 2;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 8, 18), trimMat);
        rim.position.z = 0.11;
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.098, 18), lensMat);
        lens.position.z = 0.112;
        headPivot.add(can, rim, lens);
      } else if (fixture.type === "par_inc") {
        panPivot.add(buildHangingYoke(0.26, 0.16, parMetalMat));
        const can = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.102, 0.36, 18), parMetalMat), fixture.id);
        can.rotation.x = Math.PI / 2;
        const rearCap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.07, 16), bodyDarkMat);
        rearCap.rotation.x = Math.PI / 2;
        rearCap.position.z = -0.20;
        const gelFrame = new THREE.Mesh(new THREE.RingGeometry(0.102, 0.125, 18), trimMat);
        gelFrame.position.z = 0.184;
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.102, 18), lensMat);
        lens.position.z = 0.182;
        headPivot.add(can, rearCap, gelFrame, lens);
      } else if (fixture.type === "moving_head") {
        // Base amb pantalla LCD frontal
        const base = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.105, 0.24), bodyDarkMat), fixture.id);
        base.position.y = -0.10;
        const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.035), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        lcd.position.set(0, -0.10, 0.122);
        root.add(base, lcd);

        // Braços en U giratoris (panPivot)
        const yoke = buildHangingYoke(0.26, 0.22, trimMat);
        yoke.position.y = -0.08;
        panPivot.add(yoke);

        const headBox = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.16, 0.25), bodyDarkMat), fixture.id);
        const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 0.06, 16), trimMat);
        nose.rotation.x = Math.PI / 2;
        nose.position.z = 0.145;
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.068, 18), lensMat);
        lens.position.z = 0.178;
        headPivot.add(headBox, nose, lens);
      }

      const beamMat = createBeamMaterial();
      const beamCone = new THREE.Mesh(unitConeGeo, beamMat);
      beamCone.position.z = 0.16;
      beamCone.visible = false;
      headPivot.add(beamCone);

      const poolMat = new THREE.MeshBasicMaterial({
        map: texSoft,
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const floorPool = new THREE.Mesh(floorDiscGeo, poolMat);
      floorPool.position.y = THEATRE_GEO.stageHeight + 0.012;
      floorPool.visible = false;
      scene.add(floorPool);

      scene.add(root);
      return { root, panPivot, headPivot, lensMat, ringMat, barnFlaps, gelPaneMat, beamCone, beamMat, floorPool, poolMat };
    }

    function getFixtureWorldPos(f) {
      if (!f || !f.bar || !THEATRE_GEO.bars[f.bar]) return null;
      const bc = THEATRE_GEO.bars[f.bar];
      return new THREE.Vector3(f.x, THEATRE_GEO.stageHeight + bc.yAboveStage - 0.2, bc.z);
    }

    function syncFixtures(fixtures, state, selectedIds, nowSec) {
      const SH = THEATRE_GEO.stageHeight;
      const master = state.master / 100;
      const hazeFrac = state.haze / 100;
      const curtainOpen = stageCtx.getCurtainOpenness();
      const activeForPool = [];

      fixtures.forEach((f) => {
        let node = fixtureNodes.get(f.id);
        if (!node) {
          node = buildFixtureMesh(f);
          fixtureNodes.set(f.id, node);
        }

        if (!f.bar || !THEATRE_GEO.bars[f.bar]) {
          node.root.visible = false;
          node.floorPool.visible = false;
          return;
        }

        node.root.visible = true;
        const barCfg = THEATRE_GEO.bars[f.bar];
        const worldPos = new THREE.Vector3(f.x, SH + barCfg.yAboveStage, barCfg.z);
        node.root.position.copy(worldPos);

        // Ressaltat simultani (individual o tot el grup!)
        const isSel = selectedIds.has(f.id);
        node.ringMat.opacity = isSel ? 0.92 : 0.0;
        node.ringMat.color.setHex(state.selection.mode === "group" ? 0xf59e0b : 0x38bdf8);

        const pivotWorld = new THREE.Vector3(worldPos.x, worldPos.y - (f.type === "moving_head" ? 0.30 : 0.22), worldPos.z);
        const targetVec = new THREE.Vector3(f.target.x, f.target.y, f.target.z);
        const dx = targetVec.x - pivotWorld.x;
        const dz = targetVec.z - pivotWorld.z;
        if (Math.hypot(dx, dz) < 0.02) targetVec.z += 0.02;

        // Gir horitzontal realista de la lira (Pan)
        node.panPivot.rotation.y = Math.atan2(dx, dz);
        node.headPivot.lookAt(targetVec);

        // Viseres i portafiltres visible en Fresnels
        if (node.barnFlaps.length > 0) {
          const trimAngle = 0.25 + (f.barndoors / 100) * 0.72;
          node.barnFlaps.forEach((bf) => {
            if (bf.axis === "x") bf.piv.rotation.x = bf.sign * trimAngle;
            else bf.piv.rotation.y = bf.sign * trimAngle;
          });
        }
        if (node.gelPaneMat) {
          if (f.gel === "none") {
            node.gelPaneMat.opacity = 0.0;
          } else {
            const gCol = f.gel === "custom" ? f.customColor : (GEL_SPECS[f.gel] || GEL_SPECS.none).hex;
            node.gelPaneMat.color.set(gCol);
            node.gelPaneMat.opacity = 0.55;
          }
        }

        // Estrobo i flux efectiu
        let strobeMul = 1.0;
        if (f.strobe > 0 && f.dimmer > 0) {
          strobeMul = ((nowSec * f.strobe) % 1) < 0.35 ? 1.0 : 0.0;
        }
        const { hex, trans } = getFixtureEffectiveColor(f);
        const col = new THREE.Color(hex);
        const effFlux = (f.dimmer / 100) * master * strobeMul * trans;

        let beamDeg = f.zoom;
        if (f.type === "fresnel") beamDeg = Math.max(14, f.zoom * (1 - (f.barndoors / 100) * 0.22));
        else if (f.type === "par_inc") beamDeg = f.frost ? 36 : 18;
        else if (f.type === "par_led") beamDeg = 42;
        else if (f.type === "moving_head") beamDeg = 16;
        const halfRad = THREE.MathUtils.degToRad(beamDeg / 2);

        const isBehindCurtain = f.bar === "barra1" || f.bar === "barra2" || f.bar === "barra3";
        const curtainBlock = isBehindCurtain && curtainOpen < 0.12 ? 0.15 : 1.0;

        if (effFlux > 0.01) {
          const lensCol = col.clone().lerp(new THREE.Color(0xffffff), 0.35);
          node.lensMat.color.copy(lensCol).multiplyScalar(0.35 + effFlux * 0.95);
        } else {
          node.lensMat.color.setHex(0x1f2430);
        }

        // Feix volumètric (fum)
        if (effFlux > 0.01 && hazeFrac > 0.01) {
          const dirVec = targetVec.clone().sub(pivotWorld).normalize();
          let beamLen = pivotWorld.distanceTo(targetVec);
          if (dirVec.y < -0.08) {
            const tFloor = (SH - pivotWorld.y) / dirVec.y;
            if (tFloor > 0.6 && tFloor < 14) beamLen = tFloor;
          }
          if (!isBehindCurtain && curtainOpen < 0.12 && dirVec.z < -0.05) {
            const tCurt = (-THEATRE_GEO.apronDepth + 0.15 - pivotWorld.z) / dirVec.z;
            if (tCurt > 0.5 && tCurt < beamLen) beamLen = tCurt;
          }
          const radius = Math.min(5.2, Math.tan(halfRad) * beamLen);
          node.beamCone.visible = true;
          node.beamCone.scale.set(radius, radius, beamLen);
          node.beamMat.uniforms.uColor.value.copy(col);
          const densityMul = Math.min(1.35, 32 / Math.max(15, beamDeg));
          node.beamMat.uniforms.uOpacity.value = Math.min(0.42, effFlux * hazeFrac * 0.24 * densityMul * curtainBlock);
        } else {
          node.beamCone.visible = false;
        }

        // Projecció additiva al terra
        if (effFlux > 0.01) {
          const dirVec = targetVec.clone().sub(pivotWorld).normalize();
          if (dirVec.y < -0.05) {
            const tFloor = (SH - pivotWorld.y) / dirVec.y;
            const hitX = pivotWorld.x + dirVec.x * tFloor;
            const hitZ = pivotWorld.z + dirVec.z * tFloor;
            const insideCurtain = curtainOpen > 0.12 || hitZ > -THEATRE_GEO.apronDepth;
            if (tFloor > 0.5 && tFloor < 16 && hitZ <= 0.4 && hitZ >= -6.7 && Math.abs(hitX) <= 5.7 && insideCurtain) {
              const diam = Math.min(9.5, 2 * Math.tan(halfRad) * tFloor);
              const sinInc = Math.max(0.42, Math.abs(dirVec.y));
              const stretch = Math.min(1.85, 1 / sinInc);
              node.floorPool.visible = true;
              node.floorPool.position.set(hitX, SH + 0.014, hitZ);
              node.floorPool.rotation.y = Math.atan2(dirVec.x, dirVec.z);
              node.floorPool.scale.set(diam, 1, diam * stretch);
              node.poolMat.color.copy(col);

              if (f.type === "moving_head") node.poolMat.map = goboTextures[f.mhGobo] || goboTextures[0];
              else if (f.type === "recorte") node.poolMat.map = f.focus > 55 ? texSharp : texMedium;
              else if (f.type === "par_inc") node.poolMat.map = f.frost ? texSoft : texMedium;
              else node.poolMat.map = texSoft;

              const areaFactor = Math.pow(32 / Math.max(16, beamDeg), 0.58);
              const typeBoost = f.type === "par_inc" ? 1.25 : f.type === "moving_head" ? 1.35 : 0.78;
              node.poolMat.opacity = Math.min(0.62, effFlux * 0.28 * areaFactor * typeBoost);
            } else {
              node.floorPool.visible = false;
            }
          } else {
            node.floorPool.visible = false;
          }

          activeForPool.push({ fixture: f, pos: pivotWorld, target: targetVec, color: col, halfRad, effFlux: effFlux * curtainBlock, beamDeg });
        } else {
          node.floorPool.visible = false;
        }
      });

      activeForPool.sort((a, b) => b.effFlux - a.effFlux);
      for (let i = 0; i < POOL_SIZE; i++) {
        const sp = spotPool[i];
        if (i < activeForPool.length) {
          const item = activeForPool[i];
          const areaMul = Math.pow(34 / Math.max(16, item.beamDeg), 0.45);
          const wattsBoost = item.fixture.type === "par_inc" ? 1.55 : item.fixture.type === "moving_head" ? 1.2 : 1.0;
          sp.position.copy(item.pos);
          sp.target.position.copy(item.target);
          sp.target.updateMatrixWorld();
          sp.color.copy(item.color);
          sp.angle = Math.min(Math.PI * 0.46, item.halfRad);
          sp.penumbra = item.fixture.type === "recorte" ? 1 - (item.fixture.focus / 100) * 0.85 : item.fixture.type === "moving_head" ? 0.18 : 0.68;
          sp.intensity = item.effFlux * 3.5 * areaMul * wattsBoost;
        } else {
          sp.intensity = 0;
        }
      }
    }

    return { syncFixtures, pickableMeshes, getFixtureWorldPos };
  }

  window.TC_LIGHTING = { createLightingEngine };
})();
