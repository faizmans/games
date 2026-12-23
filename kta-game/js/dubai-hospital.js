window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Prime collision-free spot along Downtown Burj Blvd North (z = -60, 6.5m paved forecourt!)
  const HOSP_X = 186;
  const HOSP_Z = -80;
  const HOSP_W = 16;
  const HOSP_D = 12;
  const HOSP_CEIL_Y = 4.8;

  // Ambulance Bay right in front of South (+Z) ER Portico overlooking Downtown Burj Blvd North
  const BAY_X = 186;
  const BAY_Z = -70.2;
  const BAY_YAW = Math.PI / 2;

  const DOOR_IN = new THREE.Vector3(HOSP_X, 0.18, HOSP_Z + HOSP_D / 2 - 1.2);
  const DOOR_OUT = new THREE.Vector3(HOSP_X, 0.125, HOSP_Z + HOSP_D / 2 + 1.8);

  const DOCTOR_HOME = new THREE.Vector3(HOSP_X + 3.4, 0.18, HOSP_Z - 1.8);
  const MEDIC_HOME = new THREE.Vector3(HOSP_X + 3.3, 0.18, HOSP_Z + 2.0);
  const MED_CABINET_POS = new THREE.Vector3(HOSP_X + 4.3, 0.18, HOSP_Z + 2.2);

  const BED_SPECS = [
    {
      id: 1,
      x: HOSP_X - 4.3, z: HOSP_Z - 2.1,
      docStand: new THREE.Vector3(HOSP_X - 2.35, 0.18, HOSP_Z - 2.1),
      medStand: new THREE.Vector3(HOSP_X - 4.3, 0.18, HOSP_Z - 0.5)
    },
    {
      id: 2,
      x: HOSP_X - 4.3, z: HOSP_Z + 1.8,
      docStand: new THREE.Vector3(HOSP_X - 2.35, 0.18, HOSP_Z + 1.8),
      medStand: new THREE.Vector3(HOSP_X - 4.3, 0.18, HOSP_Z + 3.4)
    }
  ];

  const DOCTOR_LINES = [
    'Marhaba! Dubai Healthcare Blvd ER 998 is open 24×7 — vitals check?',
    'Don’t worry, our 998 ambulance brings injured citizens straight to ICU!',
    'Full checkup here restores 100% HP and 60% Armor right beside Burj Blvd.'
  ];
  const MEDIC_LINES = [
    'Paramedic Tariq on standby! First-aid bandage & saline ready anytime!',
    'Our DCAS 998 ambulance avoids traffic loops and docks right at the bay!',
    'Need emergency dispatch? Hit the red button or say 998!'
  ];

  function drawRoundedRect(ctx, x, y, w, h, r) {
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.rect(x, y, w, h);
    }
  }

  function makeProgressSprite(pct) {
    const tex = K.Textures.makeCanvasTexture(192, 48, (ctx, W, H) => {
      ctx.fillStyle = 'rgba(8, 22, 26, 0.92)';
      ctx.beginPath(); drawRoundedRect(ctx, 6, 6, W - 12, H - 12, 10); ctx.fill();
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3; ctx.stroke();
      const fillW = Math.max(4, Math.round((W - 28) * (pct / 100)));
      ctx.fillStyle = '#0EA5E9';
      ctx.fillRect(14, H - 18, fillW, 8);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`ICU ${pct}%`, W / 2, 19);
    }, `dxb_hosp_prog_${pct}`);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(1.85, 0.46, 1);
    return sp;
  }

  // Dr. Nadia — Female Dubai ER Physician (White Lab Coat over Navy/Teal Scrubs + Stethoscope)
  function buildDubaiDoctorRig() {
    const rig = K.Characters.createRealisticHumanRig({
      skin: '#e8b98a',
      shirt: '#0284C7',
      pants: '#0F172A',
      hair: '#18181B'
    });
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.46 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.86, roughness: 0.20 });

    const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.56, 12, 1, true, Math.PI * 0.2, Math.PI * 1.6), coatMat);
    coatSkirt.position.y = 0.78; rig.pelvisGrp.add(coatSkirt);
    [-0.14, 0.14].forEach((lx) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.18), coatMat);
      panel.position.set(lx, 1.29, 0.08); rig.upperGrp.add(panel);
    });
    const steth = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 6, 14, Math.PI * 1.15), metalMat);
    steth.rotation.x = Math.PI / 2 + 0.18; steth.position.set(0, 1.48, 0.04); rig.upperGrp.add(steth);

    const badge = K.Textures.createSpeechSprite('Dr. Nadia · Dubai ER');
    badge.scale.set(2.35, 0.44, 1);
    badge.position.set(0, 2.26, 0);
    rig.root.add(badge);
    return rig;
  }

  // Paramedic Tariq — Dubai DCAS 998 EMT (Slate-Black Uniform, Teal Accent & Med Kit)
  function buildDubaiParamedicRig() {
    const rig = K.Characters.createRealisticHumanRig({
      skin: '#d99b66',
      shirt: '#111827',
      pants: '#0B0F17',
      hair: '#14151A'
    });
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0x14B8A6 });
    const kitMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.4 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });

    const hiVis = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.055, 0.25), stripeMat);
    hiVis.position.set(0, 1.26, 0.01); rig.upperGrp.add(hiVis);

    const kit = new THREE.Group();
    kit.position.set(0.06, -0.26, 0.06);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.20, 0.14), kitMat);
    const cH = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.03, 0.15), whiteMat);
    const cV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.10, 0.15), whiteMat);
    kit.add(box, cH, cV);
    rig.rightArm.elbow.add(kit);

    const badge = K.Textures.createSpeechSprite('Paramedic Tariq · 998');
    badge.scale.set(2.5, 0.44, 1);
    badge.position.set(0, 2.26, 0);
    rig.root.add(badge);
    return rig;
  }

  // Detailed 3D Dubai DCAS 998 Emergency Ambulance with Hinged Rear Double Doors!
  function buildDubaiAmbulanceMesh() {
    const g = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.18, metalness: 0.35, envMapIntensity: 1.4 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.30, metalness: 0.25 });
    const tealMat = new THREE.MeshStandardMaterial({ color: 0x0D9488, roughness: 0.30, metalness: 0.25 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.55 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.08, metalness: 0.90 });

    const wheels = [], frontWheelPivots = [], lightBeams = [];

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.42, 4.90), darkMat);
    chassis.position.set(0, 0.44, 0); chassis.castShadow = true; g.add(chassis);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.08, 1.56, 1.72), whiteMat);
    cab.position.set(0, 1.38, 1.56); cab.castShadow = true; g.add(cab);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.72, 0.10), glassMat);
    wind.position.set(0, 1.68, 2.40); g.add(wind);

    const box = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.96, 3.16), whiteMat);
    box.position.set(0, 1.62, -0.84); box.castShadow = true; g.add(box);

    // DCAS Emerald & Crimson Side Livery Stripes
    const rBand = new THREE.Mesh(new THREE.BoxGeometry(2.20, 0.22, 4.86), redMat);
    rBand.position.set(0, 1.05, 0.02); g.add(rBand);
    const tBand = new THREE.Mesh(new THREE.BoxGeometry(2.20, 0.14, 3.18), tealMat);
    tBand.position.set(0, 1.30, -0.84); g.add(tBand);

    const sideL = K.Textures.createShopBoard('DUBAI AMBULANCE · 998', 'DCAS 24×7 EMERGENCY ER', '#FFFFFF', '#0D9488', 2.9, 0.62);
    sideL.position.set(-1.10, 1.92, -0.84); sideL.rotation.y = -Math.PI / 2; g.add(sideL);
    const sideR = K.Textures.createShopBoard('DUBAI AMBULANCE · 998', 'DCAS 24×7 EMERGENCY ER', '#FFFFFF', '#0D9488', 2.9, 0.62);
    sideR.position.set(1.10, 1.92, -0.84); sideR.rotation.y = Math.PI / 2; g.add(sideR);

    // Hinged Rear Double Doors
    const doorLeftPivot = new THREE.Group();
    doorLeftPivot.position.set(-1.05, 1.60, -2.42);
    const dL = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.72, 0.09), whiteMat);
    dL.position.set(0.51, 0, 0); doorLeftPivot.add(dL);
    const doorRightPivot = new THREE.Group();
    doorRightPivot.position.set(1.05, 1.60, -2.42);
    const dR = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.72, 0.09), whiteMat);
    dR.position.set(-0.51, 0, 0); doorRightPivot.add(dR);
    g.add(doorLeftPivot, doorRightPivot);

    // Emergency Roof Lightbar + Red/Blue Halos
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.16, 0.34), darkMat);
    bar.position.set(0, 2.70, 0.65); g.add(bar);
    const redBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.20, 0.30), new THREE.MeshBasicMaterial({ color: 0x450A0A }));
    redBeacon.position.set(-0.46, 2.74, 0.65); g.add(redBeacon);
    const blueBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.20, 0.30), new THREE.MeshBasicMaterial({ color: 0x172554 }));
    blueBeacon.position.set(0.46, 2.74, 0.65); g.add(blueBeacon);
    const redHalo = K.Textures.createGlowSprite('#EF4444');
    redHalo.position.set(-0.55, 2.85, 0.65); redHalo.scale.set(3.2, 3.2, 1); redHalo.visible = false; g.add(redHalo);
    const blueHalo = K.Textures.createGlowSprite('#3B82F6');
    blueHalo.position.set(0.55, 2.85, 0.65); blueHalo.scale.set(3.2, 3.2, 1); blueHalo.visible = false; g.add(blueHalo);

    // Headlight ground beam
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 10.5),
      new THREE.MeshBasicMaterial({ color: 0xFEF9C3, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.15, 7.6); beam.visible = false; g.add(beam);
    lightBeams.push(beam);

    // Wheels
    const tireMat = K.Perf ? K.Perf.getMat('ambTire', () => new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.85 })) : new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85, roughness: 0.2 });
    [[-1.02, 1.55, true], [1.02, 1.55, true], [-1.02, -1.45, false], [1.02, -1.45, false]].forEach(([wx, wz, isF]) => {
      const piv = new THREE.Group(); piv.position.set(wx, 0.36, wz);
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 14), tireMat);
      tire.rotation.z = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.28, 10), rimMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim); piv.add(wg); g.add(piv); wheels.push(wg);
      if (isF) frontWheelPivots.push(piv);
    });

    g.userData = { wheels, frontWheelPivots, lightBeams, redBeacon, blueBeacon, redHalo, blueHalo, doorLeftPivot, doorRightPivot };
    return g;
  }

  const DubaiHospital = {
    built: false,
    root: null,
    doctor: null,
    medic: null,
    ambulance: null,
    beds: [],
    discharging: [],
    patientsTreated: 0,
    scanTimer: 1.8,
    sirenClock: 0,
    sirenPhase: false,
    sirenAudioCd: 0,
    docLineIdx: 0,
    medLineIdx: 0,
    roofBeacon: null,
    consultRing: null,
    modal: null,
    _lastModalTick: -1,

    build(dubaiRoot) {
      if (this.built || !dubaiRoot) return;
      this.built = true;
      this.root = dubaiRoot;
      this.beds = [];
      this.discharging = [];
      this.hospProps = [];
      this.patientsTreated = 0;
      this.brandishHold = 0;
      this.brandishPoliceCd = 0;

      const T = K.Textures;
      const g = new THREE.Group();
      g.position.set(HOSP_X, 0, HOSP_Z);

      const wallOutMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.42, metalness: 0.12 });
      const wallInMat = new THREE.MeshStandardMaterial({ color: 0xF0F9FF, roughness: 0.56 });
      const tealMat = new THREE.MeshStandardMaterial({ color: 0x0D9488, roughness: 0.38, metalness: 0.20 });
      const redCrossMat = new THREE.MeshBasicMaterial({ color: 0xDC2626 });
      const darkTrim = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.32, metalness: 0.65 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x7DD3FC, roughness: 0.08, metalness: 0.85, transparent: true, opacity: 0.28 });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85, roughness: 0.22 });
      const mattressMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.72 });
      const blanketMat = new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.75 });

      // 1. Clean Tiled Interior Floor (16m x 12m)
      const floorTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#F0F9FF'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(13, 148, 136, 0.16)'; ctx.lineWidth = 2;
        for (let i = 0; i < W; i += 32) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke();
        }
      }, 'dxb_hosp_floor_tex');
      floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
      const floor = new THREE.Mesh(new THREE.BoxGeometry(HOSP_W + 0.4, 0.24, HOSP_D + 0.4), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.26 }));
      floor.position.y = 0.06; floor.receiveShadow = true; g.add(floor);

      // South (+Z) Ambulance Pad & Entry Ramp
      const bayTex = T.makeCanvasTexture(256, 128, (ctx, W, H) => {
        ctx.fillStyle = '#0F172A'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 8; ctx.setLineDash([18, 10]);
        ctx.strokeRect(8, 8, W - 16, H - 16);
        ctx.setLineDash([]);
        ctx.fillStyle = '#EF4444'; ctx.font = '700 28px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('ER 998 BAY', W / 2, H / 2);
      }, 'dxb_hosp_bay_tex');
      const bayPad = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.4), new THREE.MeshBasicMaterial({ map: bayTex }));
      bayPad.rotation.x = -Math.PI / 2;
      bayPad.position.set(BAY_X - HOSP_X, 0.132, BAY_Z - HOSP_Z);
      g.add(bayPad);

      // 2. Hollow Walkable Perimeter Walls (Wide 5.0m Open SOUTH Entrance facing Burj Blvd!)
      const northWall = new THREE.Mesh(new THREE.BoxGeometry(HOSP_W, HOSP_CEIL_Y, 0.44), wallInMat);
      northWall.position.set(0, HOSP_CEIL_Y / 2, -HOSP_D / 2 + 0.22); northWall.castShadow = true; g.add(northWall);
      const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.44, HOSP_CEIL_Y, HOSP_D), wallInMat);
      eastWall.position.set(HOSP_W / 2 - 0.22, HOSP_CEIL_Y / 2, 0); eastWall.castShadow = true; g.add(eastWall);
      const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.44, HOSP_CEIL_Y, HOSP_D), wallInMat);
      westWall.position.set(-HOSP_W / 2 + 0.22, HOSP_CEIL_Y / 2, 0); westWall.castShadow = true; g.add(westWall);

      [-5.5, 5.5].forEach((wx) => {
        const lower = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.0, 0.36), tealMat);
        lower.position.set(wx, 0.5, HOSP_D / 2 - 0.18); g.add(lower);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(4.9, 2.8, 0.14), glassMat);
        glass.position.set(wx, 2.4, HOSP_D / 2 - 0.18); g.add(glass);
        const top = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.0, 0.36), darkTrim);
        top.position.set(wx, 4.3, HOSP_D / 2 - 0.18); g.add(top);
      });
      const transom = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.0, 0.42), darkTrim);
      transom.position.set(0, 4.3, HOSP_D / 2 - 0.18); g.add(transom);

      // Bright Hospital LED Ceiling Panels
      [-2.2, 2.2].forEach((cz) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.08, 0.34), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
        strip.position.set(0, HOSP_CEIL_Y - 0.08, cz); g.add(strip);
      });

      // Sleek 2-Story Dubai Glass Upper Floor + Red Cross + Portico Canopy!
      const winMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.10, metalness: 0.88, emissive: 0x0C4A6E, emissiveIntensity: 0.45 });
      const upper = new THREE.Mesh(new THREE.BoxGeometry(HOSP_W, 5.6, HOSP_D), wallOutMat);
      upper.position.y = 7.6; upper.castShadow = true; upper.receiveShadow = true; g.add(upper);
      const uBand = new THREE.Mesh(new THREE.BoxGeometry(HOSP_W + 0.24, 0.80, HOSP_D + 0.24), tealMat);
      uBand.position.y = 10.1; g.add(uBand);
      [-5.2, -2.8, 2.8, 5.2].forEach((wx) => {
        const uw = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 0.14), winMat);
        uw.position.set(wx, 7.6, HOSP_D / 2 + 0.04); g.add(uw);
      });

      const cH = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.28), redCrossMat);
      cH.position.set(0, 7.8, HOSP_D / 2 + 0.16);
      const cV = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.6, 0.28), redCrossMat);
      cV.position.set(0, 7.8, HOSP_D / 2 + 0.16);
      const roofBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFF2A2A }));
      roofBeacon.position.set(0, 11.2, HOSP_D / 2 - 0.8);
      this.roofBeacon = roofBeacon;
      g.add(cH, cV, roofBeacon);

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(HOSP_W + 0.6, 0.30, 3.1), tealMat);
      canopy.position.set(0, 4.18, HOSP_D / 2 + 1.45); canopy.castShadow = true; g.add(canopy);
      const canopyGlow = new THREE.Mesh(new THREE.BoxGeometry(HOSP_W + 0.65, 0.10, 0.14), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
      canopyGlow.position.set(0, 4.02, HOSP_D / 2 + 2.98); g.add(canopyGlow);
      [-HOSP_W / 2 + 0.3, HOSP_W / 2 - 0.3].forEach((px) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.15, 8), steelMat);
        col.position.set(px, 2.08, HOSP_D / 2 + 2.75); g.add(col);
      });

      const sign = T.createShopBoard('DUBAI HEALTHCARE HOSPITAL · 998', 'مستشفى دبي · DOCTOR, ICU & 998 AMBULANCE', '#082026', '#38BDF8', 14.5, 2.25);
      sign.position.set(0, 5.45, HOSP_D / 2 + 0.24);
      g.add(sign);

      // 3. 2 Live ICU Beds + ECG Monitors + IV Stands + Doctor & Paramedic Desks
      const ecgTex = T.makeCanvasTexture(256, 128, (ctx, W, H) => {
        ctx.fillStyle = '#06121A'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(8, 72); ctx.lineTo(54, 72); ctx.lineTo(68, 46); ctx.lineTo(82, 98);
        ctx.lineTo(98, 22); ctx.lineTo(116, 92); ctx.lineTo(132, 72); ctx.lineTo(248, 72);
        ctx.stroke();
        ctx.fillStyle = '#7DD3FC'; ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText('DUBAI ER · HR 76', 14, 22);
      }, 'dxb_hosp_ecg_tex');

      BED_SPECS.forEach((bs) => {
        const bg = new THREE.Group();
        bg.position.set(bs.x - HOSP_X, 0.18, bs.z - HOSP_Z);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.14, 1.05), steelMat);
        frame.position.y = 0.56; bg.add(frame);
        const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.18, 0.98), mattressMat);
        mattress.position.y = 0.72; bg.add(mattress);
        const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.68), mattressMat);
        pillow.position.set(-0.78, 0.85, 0); bg.add(pillow);
        const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 1.00), blanketMat);
        blanket.position.set(0.32, 0.82, 0); bg.add(blanket);
        const monScr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.50), new THREE.MeshBasicMaterial({ map: ecgTex }));
        monScr.position.set(-0.80, 1.08, 0.82); monScr.rotation.y = Math.PI / 2; bg.add(monScr);
        g.add(bg);
        // Physical Rolling IV Drip Stand (Dynamic Knockable & Shootable K.Physics.prop!)
        const ivGrp = new THREE.Group();
        const ivBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 8), steelMat);
        ivBase.position.y = 0.03;
        const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.92, 8), steelMat);
        ivPole.position.y = 0.96;
        const ivBag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.08), new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.88 }));
        ivBag.position.set(0.10, 1.72, 0);
        ivGrp.add(ivBase, ivPole, ivBag);
        const ivWx = bs.x - 0.85, ivWz = bs.z - 0.72;
        ivGrp.position.set(ivWx, 0.18, ivWz);
        dubaiRoot.add(ivGrp);
        const ivProp = { mesh: ivGrp, pos: new THREE.Vector3(ivWx, 0.18, ivWz), baseY: 0.18, vel: new THREE.Vector3(), vy: 0, r: 0.28, spin: 0, isMedicalProp: true };
        K.Physics.props.push(ivProp);
        this.hospProps.push(ivProp);

        this.beds.push({
          id: bs.id,
          worldPos: new THREE.Vector3(bs.x, 0.96, bs.z),
          docStand: bs.docStand,
          medStand: bs.medStand,
          patient: null,
          progress: 0,
          progSprite: null,
          lastPctShown: -1
        });
      });

      const docDesk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.86, 2.6), darkTrim);
      docDesk.position.set(5.2, 0.61, -2.0); g.add(docDesk);
      const medDesk = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.94, 2.8), tealMat);
      medDesk.position.set(5.2, 0.66, 2.0); g.add(medDesk);

      const consultRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.32, 24),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
      );
      consultRing.rotation.x = -Math.PI / 2; consultRing.position.set(2.0, 0.20, 0.2); g.add(consultRing);
      this.consultRing = consultRing;

      dubaiRoot.add(g);

      // 4. Hollow Walkable Perimeter Colliders + Vehicle-Only Doorway Barrier!
      K.Physics.addStaticBox(HOSP_X, HOSP_Z - HOSP_D / 2 + 0.2, HOSP_W, 0.7);
      K.Physics.addStaticBox(HOSP_X + HOSP_W / 2 - 0.2, HOSP_Z, 0.7, HOSP_D);
      K.Physics.addStaticBox(HOSP_X - HOSP_W / 2 + 0.2, HOSP_Z, 0.7, HOSP_D);
      K.Physics.addStaticBox(HOSP_X - 5.5, HOSP_Z + HOSP_D / 2 - 0.2, 5.0, 0.65);
      K.Physics.addStaticBox(HOSP_X + 5.5, HOSP_Z + HOSP_D / 2 - 0.2, 5.0, 0.65);
      K.Physics.addStaticBox(HOSP_X + 5.2, HOSP_Z - 2.0, 1.45, 2.6, 1.2);
      K.Physics.addStaticBox(HOSP_X + 5.2, HOSP_Z + 2.0, 1.35, 2.8, 1.2);
      BED_SPECS.forEach((bs) => {
        K.Physics.addStaticBox(bs.x, bs.z, 2.20, 1.00, 1.25);
      });
      if (K.Physics.addVehicleOnlyBox) K.Physics.addVehicleOnlyBox(HOSP_X, HOSP_Z + HOSP_D / 2 - 0.2, 6.0, 0.7, 4.6);

      // 5. Spawn Staff (Dr. Nadia & Paramedic Tariq)
      const docRig = buildDubaiDoctorRig();
      docRig.root.position.copy(DOCTOR_HOME);
      docRig.root.rotation.y = -Math.PI / 2;
      dubaiRoot.add(docRig.root);
      this.doctor = {
        isHospitalStaff: true, staffRole: 'doctor', name: 'Dr. Nadia', rig: docRig,
        homePos: DOCTOR_HOME.clone(), pos: DOCTOR_HOME.clone(), vel: new THREE.Vector3(),
        vy: 0, r: 0.38, hp: 100, isDead: false, knockdownTimer: 0, deadTimer: 0, tumbleSpeed: 0, inVehicle: false,
        aiState: 'duty', panicTimer: 0, handsUpTimer: 0, shiftRespawnTimer: 0,
        fleeGoal: new THREE.Vector3(HOSP_X - 16, 0.125, DOOR_OUT.z + 6),
        walkCycle: 0, speechSprite: null, speechTimer: 0
      };

      const medRig = buildDubaiParamedicRig();
      medRig.root.position.copy(MEDIC_HOME);
      medRig.root.rotation.y = -Math.PI / 2;
      dubaiRoot.add(medRig.root);
      this.medic = {
        isHospitalStaff: true, staffRole: 'medic', name: 'Paramedic Tariq', rig: medRig,
        homePos: MEDIC_HOME.clone(), pos: MEDIC_HOME.clone(), vel: new THREE.Vector3(),
        vy: 0, r: 0.38, hp: 100, isDead: false, knockdownTimer: 0, deadTimer: 0, tumbleSpeed: 0, inVehicle: false,
        aiState: 'duty', panicTimer: 0, handsUpTimer: 0, shiftRespawnTimer: 0,
        fleeGoal: new THREE.Vector3(HOSP_X + 16, 0.125, DOOR_OUT.z + 6),
        walkCycle: 0, fetchPhase: 0, speechSprite: null, speechTimer: 0
      };

      // 6. Spawn Live Rescuing Dubai 998 Ambulance in its Bay!
      const ambMesh = buildDubaiAmbulanceMesh();
      ambMesh.position.set(BAY_X, 0.125, BAY_Z);
      ambMesh.rotation.y = BAY_YAW;
      dubaiRoot.add(ambMesh);
      this.ambulance = {
        type: 'Ambulance',
        label: 'Dubai 998 Emergency Ambulance',
        city: 'dubai',
        isAmbulance: true,
        isTraffic: false,
        mesh: ambMesh,
        position: new THREE.Vector3(BAY_X, 0.125, BAY_Z),
        vel: new THREE.Vector3(),
        vy: 0, rotationY: BAY_YAW, steerAngle: 0,
        mass: 2400, hp: 100, wrecked: false,
        hullCircles: [{ x: 0, z: 1.5, r: 1.12 }, { x: 0, z: 0, r: 1.15 }, { x: 0, z: -1.5, r: 1.12 }],
        state: 'idle',
        sirenActive: false,
        targetPatient: null,
        patientInCab: null,
        stateTimer: 0,
        pathTimer: 0,
        roadPath: [],
        doorOpenAmt: 0,
        ...ambMesh.userData
      };
    },

    isInsideHospital(pos) {
      if (!pos || !(K.World && K.World.isDubai())) return false;
      return pos.y < 4.5 && pos.x > HOSP_X - HOSP_W / 2 - 0.1 && pos.x < HOSP_X + HOSP_W / 2 + 0.1 && pos.z > HOSP_Z - HOSP_D / 2 - 0.1 && pos.z < HOSP_Z + HOSP_D / 2 + 0.1;
    },

    isNearHospital(pos) {
      if (!pos || !(K.World && K.World.isDubai())) return false;
      return this.isInsideHospital(pos) || Math.hypot(pos.x - HOSP_X, pos.z - (HOSP_Z + HOSP_D / 2 + 2.0)) < 5.2;
    },

    getStaffList() {
      const out = [];
      if (this.doctor) out.push(this.doctor);
      if (this.medic) out.push(this.medic);
      return out;
    },

    isStaffOnDuty(staff) {
      return !!(staff && !staff.isDead && (staff.knockdownTimer || 0) <= 0 && staff.aiState === 'duty');
    },

    alertThreat(origin, isGunshot = false, isBrandish = false) {
      if (!origin || !(K.World && K.World.isDubai())) return;
      const list = this.getStaffList();
      const range = isGunshot ? 26.0 : 13.5;
      const playerInside = this.isInsideHospital(origin);
      let alerted = false;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (!s || s.isDead || (s.knockdownTimer || 0) > 0) continue;
        const d = Math.hypot(s.pos.x - origin.x, s.pos.z - origin.z);
        if (!playerInside && d > range) continue;
        if (isBrandish && !playerInside && K.Physics && K.Physics.hasLineOfSight) {
          if (!K.Physics.hasLineOfSight(origin.x, (origin.y || 0) + 1.3, origin.z, s.pos.x, (s.pos.y || 0) + 1.3, s.pos.z)) continue;
        }
        alerted = true;
        const wasDuty = s.aiState === 'duty' || s.aiState === 'return_door_out' || s.aiState === 'return_door_in';
        s.panicTimer = Math.max(s.panicTimer || 0, isGunshot ? 16.0 : 10.5);
        if (wasDuty) {
          s.handsUpTimer = isGunshot ? 0.25 : 0.65;
          s.aiState = this.isInsideHospital(s.pos) ? 'flee_door_in' : 'flee_street';
          s.fleeGoal.set(DOOR_OUT.x + (s.staffRole === 'doctor' ? -15 : 15), 0.125, DOOR_OUT.z + 8);
          this.sayStaff(s, s.staffRole === 'doctor' ? 'GUN IN DUBAI ER!! CALL 999!' : 'EVACUATE! DON’T SHOOT!', 3.8);
        }
      }
      if (alerted && isBrandish && playerInside && this.brandishPoliceCd <= 0) {
        this.brandishHold += 0.35;
        if (this.brandishHold >= 1.4) {
          this.brandishHold = 0;
          this.brandishPoliceCd = 18.0;
          if (K.PoliceSystem) K.PoliceSystem.reportCrime(1);
          if (K.UI) K.UI.showToast('Dubai ER 998 alerted Dubai Super-Patrol!');
        }
      }
    },

    getFreeBed() {
      return this.beds.find((b) => !b.patient && !b.playerOnBed) || null;
    },

    admitPlayerToBed() {
      const bed = this.beds[0];
      if (!bed) return null;
      if (bed.patient) {
        const oldP = bed.patient;
        oldP._inClinicBed = false; oldP._ambClaimed = false;
        oldP.isDead = false; oldP.hp = 100;
        oldP.rig.body.rotation.set(0, 0, 0);
        oldP.pos.set(DOOR_OUT.x, 0.125, DOOR_OUT.z);
        oldP.rig.root.position.copy(oldP.pos);
        bed.patient = null; bed.progress = 0;
      }
      bed.playerOnBed = true;
      [this.doctor, this.medic].forEach((s) => {
        if (!s) return;
        s.isDead = false; s.hp = 100; s.knockdownTimer = 0; s.deadTimer = 0;
        s.handsUpTimer = 0; s.panicTimer = 0; s.aiState = 'duty';
        s.vel.set(0, 0, 0); s.vy = 0; s.rig.body.rotation.set(0, 0, 0);
        s.pos.copy(s.staffRole === 'doctor' ? bed.docStand : bed.medStand);
        s.rig.root.position.copy(s.pos);
      });
      return bed;
    },

    dischargePlayerFromBed() {
      this.beds.forEach((b) => { b.playerOnBed = false; });
      this.patientsTreated++;
      this.sayStaff(this.doctor, 'Alhamdulillah, 100% recovered! Stay safe on Sheikh Zayed Rd!', 4.0);
    },

    findNearestInjuredCitizen() {
      if (!K.Dubai || !K.Dubai.citizens) return null;
      const pool = K.Dubai.citizens;
      let best = null, dBest = Infinity;
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];
        if (!p || p.inVehicle || p._ambClaimed || p._inAmbulance || p._inClinicBed) continue;
        if (!p.isDead && !(p.knockdownTimer > 0.4)) continue;
        if ((p.pos.y || 0) > 2.2) continue;
        if (this.isInsideHospital(p.pos)) continue;
        if (K.Dubai.isInsideMuseum && K.Dubai.isInsideMuseum(p.pos)) continue;
        if (K.Dubai.isInGulfWater && K.Dubai.isInGulfWater(p.pos.x, p.pos.z)) continue;
        const d = Math.hypot(p.pos.x - HOSP_X, p.pos.z - HOSP_Z);
        if (d < dBest) { dBest = d; best = p; }
      }
      return best;
    },

    dispatchAmbulance(manual = false) {
      const amb = this.ambulance;
      if (!amb) return false;
      if (amb.state !== 'idle') {
        if (manual && K.UI) K.UI.showToast('Dubai 998 Ambulance is already on an active rescue call!');
        return false;
      }
      if (!this.getFreeBed()) {
        if (manual && K.UI) K.UI.showToast('Both Dubai Hospital ICU beds are occupied — wait a moment!');
        return false;
      }
      const tgt = this.findNearestInjuredCitizen();
      if (!tgt) {
        if (manual && K.UI) K.UI.showToast('No injured citizens detected in Dubai right now!');
        return false;
      }
      tgt._ambClaimed = true;
      tgt.deadTimer = Math.max(tgt.deadTimer || 0, 120);
      if (!tgt.isDead) tgt.knockdownTimer = Math.max(tgt.knockdownTimer || 0, 45);
      amb.targetPatient = tgt;
      amb.state = 'dispatch';
      amb.sirenActive = true;
      amb.pathTimer = 0;
      amb.roadPath = [];
      amb.stuckAccum = 0;
      amb.tripTimer = 0;
      if (K.AudioFX && K.AudioFX.ambulanceSiren) K.AudioFX.ambulanceSiren();
      if (K.UI) K.UI.showToast('Dubai 998 Ambulance dispatched from Healthcare Blvd!');
      return true;
    },

    sayStaff(staff, text, dur = 4.0) {
      if (!staff || !staff.rig) return;
      if (staff.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(staff.speechSprite); else staff.rig.root.remove(staff.speechSprite);
        staff.speechSprite = null;
      }
      const isDoc = staff === this.doctor;
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: isDoc ? 'DR. NADIA' : 'PARAMEDIC 998',
        bg: '#FFF7E4',
        accent: isDoc ? '#0284C7' : '#0D9488'
      });
      sp.scale.set(3.5, 0.96, 1);
      sp.position.set(0, 2.74, 0);
      staff.rig.root.add(sp);
      staff.speechSprite = sp;
      staff.speechTimer = dur;
    },

    appendComicFeed(sender, text, roleClass) {
      const feed = document.getElementById('dxb-hosp-chat-box');
      if (!feed) return;
      const item = document.createElement('div');
      item.className = `mfc-bubble mfc-bubble-${roleClass}`;
      item.innerHTML = `<span class="mfc-bubble-tag font-mono">${sender}</span><span>${String(text).replace(/</g, '&lt;')}</span>`;
      feed.appendChild(item);
      while (feed.children.length > 8) feed.removeChild(feed.firstChild);
      feed.scrollTop = feed.scrollHeight;
    },

    sendHospitalChat(rawText, forceRole = null) {
      const msg = String(rawText || '').trim();
      if (!msg) return;
      if (K.Player && K.Player.say) K.Player.say(msg, 3.8);
      this.appendComicFeed('FAIZ', msg, 'player');

      const low = msg.toLowerCase();
      const occ = this.beds.filter((b) => !!b.patient).length;
      const busy = this.ambulance && this.ambulance.state !== 'idle';
      let role = forceRole;
      if (!role) role = (low.includes('tariq') || low.includes('998') || low.includes('paramed') || low.includes('amb')) ? 'compounder' : 'doctor';

      let reply;
      if (low.includes('ambulance') || low.includes('998') || low.includes('rescue')) {
        const started = !busy && this.dispatchAmbulance(false);
        reply = started ? 'Dubai 998 unit dispatched immediately! Tracking to ER bay!' : busy ? 'Our 998 ambulance is currently en route on an active call.' : 'All citizens are safe right now — 998 unit is standing by!';
      } else if (low.includes('bed') || low.includes('icu') || low.includes('status')) {
        reply = occ > 0 ? `${occ} patient(s) under live ICU monitoring! ${this.patientsTreated} treated today.` : `Both ICU beds ready! ${this.patientsTreated} patients discharged today.`;
      } else if (low.includes('heal') || low.includes('check') || low.includes('pain')) {
        reply = 'Tap Full ER Checkup (AED 5 / ₹125) or First-Aid (AED 3 / ₹75) to recover right away!';
      } else {
        const pool = role === 'doctor' ? DOCTOR_LINES : MEDIC_LINES;
        reply = pool[(role === 'doctor' ? this.docLineIdx++ : this.medLineIdx++) % pool.length];
      }

      this.sayStaff(role === 'doctor' ? this.doctor : this.medic, reply, 4.2);
      this.appendComicFeed(role === 'doctor' ? 'DR. NADIA' : 'PARAMEDIC TARIQ', reply, role);
      if (K.AudioFX) K.AudioFX.cash();
    },

    healPlayerFull() {
      if (!this.isStaffOnDuty(this.doctor)) {
        K.UI.showToast(this.doctor && this.doctor.isDead ? 'Dr. Nadia is down — shift replacement arriving shortly!' : 'Dr. Nadia evacuated! Holster your weapon & wait!');
        return;
      }
      const cost = 5 * (K.AED_RATE || 25);
      if (K.Player.cash < cost) { K.UI.showToast(`Need ₹${cost} (AED 5) for Dubai ER Full Checkup!`); return; }
      K.Player.cash -= cost;
      if (K.Combat) K.Combat.heal(100, 60);
      this.sayStaff(this.doctor, 'All clear habibi! Full vitals and armor restored!', 3.8);
      if (K.UI) { K.UI.saveGame(); K.UI.showToast(`Dr. Nadia treated you! +100 HP & +60 Armor (-AED 5 / ₹${cost})`); }
      this.renderHospitalModal();
    },

    healPlayerQuick() {
      if (!this.isStaffOnDuty(this.medic)) {
        K.UI.showToast(this.medic && this.medic.isDead ? 'Paramedic Tariq is down — replacement arriving shortly!' : 'Paramedic Tariq evacuated! Holster your weapon & wait!');
        return;
      }
      const cost = 3 * (K.AED_RATE || 25);
      if (K.Player.cash < cost) { K.UI.showToast(`Need ₹${cost} (AED 3) for Paramedic First-Aid!`); return; }
      K.Player.cash -= cost;
      if (K.Combat) K.Combat.heal(50, 25);
      this.sayStaff(this.medic, 'First-aid kit applied! Drive safe on Sheikh Zayed Rd!', 3.8);
      if (K.UI) { K.UI.saveGame(); K.UI.showToast(`Paramedic Tariq patched you up! +50 HP & +25 Armor (-AED 3 / ₹${cost})`); }
      this.renderHospitalModal();
    },

    resetForCitySwitch() {
      if (this.modal) { try { this.modal.hide(); } catch (_) {} }
      const amb = this.ambulance;
      if (amb) {
        if (amb.targetPatient) { amb.targetPatient._ambClaimed = false; amb.targetPatient = null; }
        if (amb.patientInCab) {
          amb.patientInCab._inAmbulance = false;
          amb.patientInCab._ambClaimed = false;
          if (K.NPCs && K.NPCs.respawnDeadReplacement) K.NPCs.respawnDeadReplacement(amb.patientInCab);
          amb.patientInCab = null;
        }
        amb.state = 'idle'; amb.sirenActive = false; amb.tripTimer = 0;
        amb.position.set(BAY_X, 0.125, BAY_Z); amb.vel.set(0, 0, 0); amb.rotationY = BAY_YAW; amb.doorOpenAmt = 0;
        if (amb.mesh) { amb.mesh.position.copy(amb.position); amb.mesh.rotation.set(0, BAY_YAW, 0, 'YXZ'); }
      }
    },

    openHospitalModal() {
      this.renderHospitalModal();
      const el = document.getElementById('dubaiHospitalModal');
      if (el && typeof bootstrap !== 'undefined') {
        if (!this.modal) this.modal = new bootstrap.Modal(el);
        this.modal.show();
      }
    },

    renderHospitalModal() {
      const stEl = document.getElementById('dxb-hosp-amb-status');
      const cntEl = document.getElementById('dxb-hosp-treated-count');
      const bedsEl = document.getElementById('dxb-hosp-beds-status');
      if (!stEl || !bedsEl) return;

      const amb = this.ambulance;
      let txt = 'IDLE IN ER 998 BAY';
      if (amb) {
        if (amb.state === 'dispatch' && amb.targetPatient) {
          txt = `998 EN ROUTE (${Math.round(Math.hypot(amb.targetPatient.pos.x - amb.position.x, amb.targetPatient.pos.z - amb.position.z))}m)`;
        } else if (amb.state === 'loading') txt = 'LOADING STRETCHER';
        else if (amb.state === 'returning') txt = `RETURNING TO ER (${Math.round(Math.hypot(BAY_X - amb.position.x, BAY_Z - amb.position.z))}m)`;
        else if (amb.state === 'unloading') txt = 'ADMITTING TO ICU';
      }
      stEl.textContent = txt;
      if (cntEl) cntEl.textContent = `Treated Today: ${this.patientsTreated}`;

      bedsEl.innerHTML = '';
      this.beds.forEach((b) => {
        const pct = Math.round(b.progress * 100);
        const occ = !!b.patient;
        const row = document.createElement('div');
        row.className = 'list-tile py-2 px-2';
        row.innerHTML = `
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="small fw-semibold ${occ ? 'text-info' : 'text-secondary'}">ICU Bed #${b.id} · ${occ ? 'Dubai Citizen' : 'Available'}</span>
            <span class="font-mono badge ${occ ? 'bg-info text-dark' : 'bg-secondary'}" style="font-size:0.62rem;">${occ ? `TREATING ${pct}%` : 'EMPTY'}</span>
          </div>
          <div style="height:5px;border-radius:99px;background:rgba(255,255,255,0.12);overflow:hidden;">
            <div style="height:100%;width:${occ ? pct : 0}%;background:#38BDF8;transition:width 0.15s linear;"></div>
          </div>`;
        bedsEl.appendChild(row);
      });
    },

    // Precision A* Road + Curbside Navigation (ZERO Circling!)
    driveAmbulanceToward(dt, goalX, goalZ, stopDist) {
      const amb = this.ambulance;
      const rg = K.RoadGraph;
      const distGoal = Math.hypot(goalX - amb.position.x, goalZ - amb.position.z);
      if (distGoal <= stopDist) {
        amb.vel.multiplyScalar(Math.pow(0.015, dt));
        amb.tripTimer = 0;
        return true;
      }

      amb.tripTimer = (amb.tripTimer || 0) + dt;
      if (amb.tripTimer > 20.0) {
        if (distGoal < 28.0) {
          const angG = Math.atan2(goalX - amb.position.x, goalZ - amb.position.z);
          amb.position.x = goalX - Math.sin(angG) * Math.max(2.8, stopDist - 1.2);
          amb.position.z = goalZ - Math.cos(angG) * Math.max(2.8, stopDist - 1.2);
          amb.rotationY = angG; amb.vel.set(0, 0, 0); amb.tripTimer = 0;
          return true;
        } else if (amb.tripTimer > 32.0) {
          const gSnap = (rg && rg.ready) ? rg.projectToRoad(goalX, goalZ, -1) : null;
          if (gSnap) { amb.position.set(gSnap.x, 0.125, gSnap.z); amb.vel.set(0, 0, 0); amb.tripTimer = 10.0; }
        }
      }

      let navX = goalX, navZ = goalZ;
      const offRoad = distGoal < 24.0;
      if (!offRoad && rg && rg.ready) {
        const aSnap = rg.projectToRoad(amb.position.x, amb.position.z, amb.currentEdgeId ?? -1);
        const gSnap = rg.projectToRoad(goalX, goalZ, -1);
        if (aSnap) amb.currentEdgeId = aSnap.edgeId;

        amb.pathTimer -= dt;
        if (amb.pathTimer <= 0 && gSnap) {
          amb.pathTimer = 0.85;
          const fresh = rg.findPath(amb.position.x, amb.position.z, gSnap.x, gSnap.z, 8.0);
          if (fresh && fresh.length >= 2) {
            const n0 = rg.nodes[fresh[0]], n1 = rg.nodes[fresh[1]];
            const sx = n1.x - n0.x, sz = n1.z - n0.z;
            const proj = ((amb.position.x - n0.x) * sx + (amb.position.z - n0.z) * sz) / (sx * sx + sz * sz || 1);
            if (proj > 0.08 && proj < 1.15) fresh.shift();
          }
          amb.roadPath = fresh;
        }

        if (aSnap && gSnap && aSnap.edgeId === gSnap.edgeId) {
          navX = gSnap.x; navZ = gSnap.z;
        } else if (amb.roadPath && amb.roadPath.length > 0) {
          while (amb.roadPath.length > 1) {
            const nd = rg.nodes[amb.roadPath[0]];
            if (Math.hypot(nd.x - amb.position.x, nd.z - amb.position.z) < 10.5) amb.roadPath.shift();
            else break;
          }
          const nxNode = rg.nodes[amb.roadPath[0]];
          navX = nxNode.x; navZ = nxNode.z;
        } else if (gSnap) {
          navX = gSnap.x; navZ = gSnap.z;
        }
      }

      let targetYaw = Math.atan2(navX - amb.position.x, navZ - amb.position.z);
      let rawDiff = targetYaw - amb.rotationY;
      while (rawDiff > Math.PI) rawDiff -= Math.PI * 2;
      while (rawDiff < -Math.PI) rawDiff += Math.PI * 2;

      amb.unstuckTimer = Math.max(0, (amb.unstuckTimer || 0) - dt);
      amb.avoidHold = Math.max(0, (amb.avoidHold || 0) - dt);
      const curSpd = Math.hypot(amb.vel.x, amb.vel.z);

      if (amb.unstuckTimer <= 0) {
        if (curSpd < 1.15 && distGoal > stopDist + 1.0) {
          amb.stuckAccum = (amb.stuckAccum || 0) + dt;
          if (amb.stuckAccum > 0.85) { amb.stuckAccum = 0; amb.unstuckTimer = 0.80; amb.unstuckDir = rawDiff >= 0 ? -1 : 1; }
        } else if (Math.abs(rawDiff) > 1.95 && distGoal < 16.0 && curSpd < 7.5) {
          amb.unstuckTimer = 0.72; amb.unstuckDir = rawDiff >= 0 ? -1 : 1;
        } else {
          amb.stuckAccum = Math.max(0, (amb.stuckAccum || 0) - dt * 0.5);
        }
      }

      let reversing = amb.unstuckTimer > 0;
      if (!reversing && K.Physics && distGoal > stopDist + 1.2) {
        const probeLen = Math.min(4.8, Math.max(2.3, distGoal * 0.52));
        const probeSafe = (ang) => {
          const px = amb.position.x + Math.sin(ang) * probeLen;
          const pz = amb.position.z + Math.cos(ang) * probeLen;
          if (!K.Physics.isSpotClear(px, pz, 1.22, amb.position.y, true)) return false;
          if (K.Dubai && K.Dubai.isInGulfWater && K.Dubai.isInGulfWater(px, pz)) return false;
          return true;
        };
        if (!probeSafe(targetYaw)) {
          const pref = amb.avoidHold > 0 ? (amb.avoidSign || 1) : (rawDiff >= 0 ? 1 : -1);
          const rays = [0.46 * pref, -0.46 * pref, 0.90 * pref, -0.90 * pref];
          let ok = false;
          for (let i = 0; i < rays.length; i++) {
            if (probeSafe(targetYaw + rays[i])) {
              targetYaw += rays[i]; amb.avoidSign = rays[i] >= 0 ? 1 : -1; amb.avoidHold = 0.55; ok = true; break;
            }
          }
          if (!ok) { amb.unstuckTimer = 0.78; amb.unstuckDir = -pref; reversing = true; }
        }
      }

      let diff = targetYaw - amb.rotationY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      if (reversing) {
        amb.steerAngle = (amb.unstuckDir || 1) * 0.50;
        amb.rotationY += (amb.unstuckDir || 1) * 1.85 * dt;
      } else {
        const turnRate = Math.abs(diff) > 0.9 ? 3.4 : 2.9;
        amb.steerAngle = Math.max(-0.55, Math.min(0.55, diff));
        amb.rotationY += Math.max(-turnRate * dt, Math.min(turnRate * dt, diff));
      }

      const maxSpd = offRoad ? 11.5 : 21.0;
      const absD = Math.abs(diff);
      const turnSlow = absD < 0.25 ? 1.0 : absD < 0.95 ? Math.max(0.28, 1.0 - (absD - 0.25) * 0.96) : 0.20;
      const slowApproach = distGoal < 12 ? Math.max(2.2, (distGoal - stopDist) * 0.85 + 2.0) : maxSpd;
      const desiredSpd = reversing ? -5.5 : Math.min(slowApproach, maxSpd * turnSlow);

      amb.vel.x += (Math.sin(amb.rotationY) * desiredSpd - amb.vel.x) * Math.min(1, dt * 6.8);
      amb.vel.z += (Math.cos(amb.rotationY) * desiredSpd - amb.vel.z) * Math.min(1, dt * 6.8);
      amb.position.x += amb.vel.x * dt;
      amb.position.z += amb.vel.z * dt;

      if (K.Physics) K.Physics.resolveCircleWorld(amb.position, 1.32, amb.vel, amb.position.y, true);
      const gInf = K.Dubai ? K.Dubai.getGroundInfo(amb.position.x, amb.position.z, amb.position.y + 0.6) : { y: 0.125 };
      amb.position.y += (gInf.y - amb.position.y) * Math.min(1, dt * 14);
      return false;
    },

    update(dt, t, isNight) {
      if (!this.built || !(K.World && K.World.isDubai())) return;

      if (this.consultRing) this.consultRing.scale.setScalar(1 + Math.sin(t * 3.2) * 0.08);
      if (this.roofBeacon) this.roofBeacon.visible = Math.sin(t * 5.2) > 0;

      const amb = this.ambulance;
      if (amb && amb.state === 'idle') {
        this.scanTimer -= dt;
        if (this.scanTimer <= 0) {
          this.scanTimer = 1.8;
          this.dispatchAmbulance(false);
        }
      }

      if (amb) {
        this.sirenClock += dt;
        if (this.sirenClock >= 0.28) { this.sirenClock = 0; this.sirenPhase = !this.sirenPhase; }
        const lit = amb.sirenActive;
        if (amb.redBeacon) amb.redBeacon.material.color.setHex(lit && this.sirenPhase ? 0xFF2A2A : 0x450A0A);
        if (amb.blueBeacon) amb.blueBeacon.material.color.setHex(lit && !this.sirenPhase ? 0x3B82F6 : 0x172554);
        if (amb.redHalo) amb.redHalo.visible = lit && this.sirenPhase;
        if (amb.blueHalo) amb.blueHalo.visible = lit && !this.sirenPhase;
        if (amb.lightBeams) amb.lightBeams.forEach((b) => (b.visible = isNight || lit));

        if (lit) {
          this.sirenAudioCd -= dt;
          if (this.sirenAudioCd <= 0 && Math.hypot(K.Player.position.x - amb.position.x, K.Player.position.z - amb.position.z) < 70) {
            this.sirenAudioCd = 2.6;
            if (K.AudioFX && K.AudioFX.ambulanceSiren) K.AudioFX.ambulanceSiren();
          }
        }

        let wantDoorsOpen = false;
        if (amb.state === 'dispatch') {
          const p = amb.targetPatient;
          if (!p) {
            amb.targetPatient = null; amb.state = 'returning';
          } else {
            p.deadTimer = Math.max(p.deadTimer || 0, 90);
            if (!p.isDead) p.knockdownTimer = Math.max(p.knockdownTimer || 0, 12);
            if (this.driveAmbulanceToward(dt, p.pos.x, p.pos.z, 6.2)) {
              amb.state = 'loading'; amb.stateTimer = 2.2;
            }
          }
        } else if (amb.state === 'loading') {
          wantDoorsOpen = true;
          amb.vel.multiplyScalar(Math.pow(0.02, dt));
          amb.stateTimer -= dt;
          const p = amb.targetPatient;
          if (p) {
            const backX = amb.position.x - Math.sin(amb.rotationY) * 1.4;
            const backZ = amb.position.z - Math.cos(amb.rotationY) * 1.4;
            p.pos.x += (backX - p.pos.x) * Math.min(1, dt * 3.4);
            p.pos.z += (backZ - p.pos.z) * Math.min(1, dt * 3.4);
            p.pos.y += (amb.position.y + 0.72 - p.pos.y) * Math.min(1, dt * 3.4);
            p.rig.root.position.copy(p.pos);
            p.rig.body.rotation.x = Math.PI / 2;
          }
          if (amb.stateTimer <= 0) {
            if (p) { p._inAmbulance = true; p.rig.root.visible = false; amb.patientInCab = p; }
            amb.targetPatient = null; amb.state = 'returning'; amb.pathTimer = 0;
          }
        } else if (amb.state === 'returning') {
          if (this.driveAmbulanceToward(dt, BAY_X, BAY_Z, 3.8)) {
            amb.position.set(BAY_X, 0.125, BAY_Z); amb.vel.set(0, 0, 0);
            if (amb.patientInCab) { amb.state = 'unloading'; amb.stateTimer = 1.6; }
            else { amb.state = 'idle'; amb.sirenActive = false; }
          }
        } else if (amb.state === 'unloading') {
          wantDoorsOpen = true;
          amb.rotationY += (BAY_YAW - amb.rotationY) * Math.min(1, dt * 5);
          amb.stateTimer -= dt;
          if (amb.stateTimer <= 0) {
            const p = amb.patientInCab; amb.patientInCab = null;
            const bed = this.getFreeBed();
            if (p && bed) {
              p._inAmbulance = false; p._inClinicBed = true; p.rig.root.visible = true;
              p.pos.copy(bed.worldPos); p.rig.root.position.copy(bed.worldPos);
              p.rig.root.rotation.set(0, Math.PI / 2, 0);
              p.rig.body.rotation.set(Math.PI / 2, 0, 0);
              bed.patient = p; bed.progress = 0; bed.lastPctShown = -1;
              this.sayStaff(this.doctor, `Patient admitted to ICU Bed #${bed.id}! Starting saline!`, 3.6);
            } else if (p) {
              p._inAmbulance = false; p._ambClaimed = false;
              K.NPCs.respawnDeadReplacement(p);
            }
            amb.state = 'idle'; amb.sirenActive = false;
          }
        } else {
          amb.rotationY += (BAY_YAW - amb.rotationY) * Math.min(1, dt * 3);
        }

        const tDoor = wantDoorsOpen ? 1.85 : 0;
        amb.doorOpenAmt += (tDoor - amb.doorOpenAmt) * Math.min(1, dt * 6);
        if (amb.doorLeftPivot) amb.doorLeftPivot.rotation.y = -amb.doorOpenAmt;
        if (amb.doorRightPivot) amb.doorRightPivot.rotation.y = amb.doorOpenAmt;
        const spd = Math.hypot(amb.vel.x, amb.vel.z);
        if (amb.wheels) amb.wheels.forEach((w) => (w.rotation.x += (spd * dt) / 0.36));
        if (amb.frontWheelPivots) amb.frontWheelPivots.forEach((pv) => (pv.rotation.y = (amb.steerAngle || 0) * 0.6));
        amb.mesh.position.copy(amb.position);
        amb.mesh.rotation.set(0, amb.rotationY, 0, 'YXZ');
      }

      // Live ICU Treatment Progress
      let activeBed = this.beds.find((b) => b.playerOnBed) || null;
      for (let i = 0; i < this.beds.length; i++) {
        const b = this.beds[i];
        if (!b.patient) continue;
        activeBed = b;
        const dStaffRate = (this.isStaffOnDuty(this.doctor) ? 0.65 : 0) + (this.isStaffOnDuty(this.medic) ? 0.35 : 0);
        b.progress = Math.min(1, b.progress + (dt / 12.0) * dStaffRate);
        const pct = Math.round(b.progress * 100);
        if (pct !== b.lastPctShown && (pct % 10 === 0 || pct === 100)) {
          b.lastPctShown = pct;
          if (b.progSprite) { if (K.Perf) K.Perf.disposeObject(b.progSprite); else this.root.remove(b.progSprite); }
          b.progSprite = makeProgressSprite(pct);
          b.progSprite.position.set(b.worldPos.x, 2.25, b.worldPos.z);
          this.root.add(b.progSprite);
        }
        if (b.progress >= 1.0) {
          const p = b.patient;
          p.isDead = false; p.hp = 100; p.knockdownTimer = 0; p.deadTimer = 0;
          p.rig.body.rotation.set(0, 0, 0);
          p.pos.set(b.worldPos.x + 1.4, 0.18, b.worldPos.z);
          p.rig.root.position.copy(p.pos);
          if (b.progSprite) { if (K.Perf) K.Perf.disposeObject(b.progSprite); else this.root.remove(b.progSprite); b.progSprite = null; }
          b.patient = null; b.progress = 0;
          this.patientsTreated++;
          this.sayStaff(this.doctor, 'Alhamdulillah, fully recovered! Safe discharge now!', 3.6);
          this.discharging.push({ patient: p, stage: 'to_door_in' });
        }
      }

      // Walk recovered patients cleanly out the South entrance
      for (let i = this.discharging.length - 1; i >= 0; i--) {
        const dc = this.discharging[i];
        const p = dc.patient;
        const tgt = dc.stage === 'to_door_in' ? DOOR_IN : DOOR_OUT;
        const dx = tgt.x - p.pos.x, dz = tgt.z - p.pos.z, d = Math.hypot(dx, dz);
        if (d < 0.45) {
          if (dc.stage === 'to_door_in') dc.stage = 'to_door_out';
          else {
            p._inClinicBed = false; p._ambClaimed = false;
            p.pos.set(DOOR_OUT.x, 0.125, DOOR_OUT.z);
            p.rig.root.position.copy(p.pos);
            this.discharging.splice(i, 1);
          }
        } else {
          p.pos.x += (dx / d) * 1.95 * dt; p.pos.z += (dz / d) * 1.95 * dt;
          p.pos.y = this.isInsideHospital(p.pos) ? 0.18 : 0.125;
          p.rig.root.position.copy(p.pos);
          p.rig.root.rotation.y = Math.atan2(dx, dz);
          p.walkCycle = (p.walkCycle || 0) + dt * 5.2;
          if (K.Characters && K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(p.rig, p.walkCycle, 1.95, t, { blend: 1 });
        }
      }

      if (this.brandishPoliceCd > 0) this.brandishPoliceCd = Math.max(0, this.brandishPoliceCd - dt);
      if (!(K.Weapons && K.Weapons.isGunEquipped())) this.brandishHold = Math.max(0, (this.brandishHold || 0) - dt);

      // Staff animation, Ragdoll Mortality, Gun-Brandishing Evacuation & Shift Replacement!
      const stepStaff = (staff, tgt, yaw) => {
        if (!staff) return;
        if (staff.speechTimer > 0) {
          staff.speechTimer -= dt;
          if (staff.speechTimer <= 0 && staff.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(staff.speechSprite); else staff.rig.root.remove(staff.speechSprite);
            staff.speechSprite = null;
          }
        }
        if (staff.isDead || (staff.knockdownTimer || 0) > 0) {
          if (K.NPCs && K.NPCs.stepKnockdown) {
            K.NPCs.stepKnockdown(staff, dt);
            staff.rig.root.position.copy(staff.pos);
          }
          if (staff.isDead) {
            staff.shiftRespawnTimer = (staff.shiftRespawnTimer || 0) + dt;
            const dP = Math.hypot(K.Player.position.x - staff.pos.x, K.Player.position.z - staff.pos.z);
            if (staff.shiftRespawnTimer > 22.0 || (staff.shiftRespawnTimer > 12.0 && dP > 30)) {
              staff.isDead = false; staff.hp = 100; staff.deadTimer = 0; staff.knockdownTimer = 0;
              staff.shiftRespawnTimer = 0; staff.vel.set(0, 0, 0); staff.vy = 0;
              staff.rig.body.rotation.set(0, 0, 0); staff.rig.setSeated(false);
              staff.pos.set(DOOR_OUT.x + (staff.staffRole === 'medic' ? 1.0 : -1.0), 0.125, DOOR_OUT.z + 1.5);
              staff.rig.root.position.copy(staff.pos);
              staff.aiState = 'return_door_out';
              this.sayStaff(staff, 'Replacement Dubai ER shift on duty!', 3.6);
            }
          } else if (staff.knockdownTimer <= 0) {
            staff.aiState = this.isInsideHospital(staff.pos) ? 'flee_door_in' : 'flee_street';
            staff.panicTimer = 14.0;
          }
          return;
        }
        if ((staff.handsUpTimer || 0) > 0) {
          staff.handsUpTimer -= dt;
          staff.rig.root.position.copy(staff.pos);
          staff.rig.root.rotation.y = Math.atan2(K.Player.position.x - staff.pos.x, K.Player.position.z - staff.pos.z);
          if (K.Characters && K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(staff.rig, 0, 0, t, { blend: 0, skipRightArm: true });
          staff.rig.leftArm.shoulder.rotation.set(-2.75, 0, 0.25);
          staff.rig.rightArm.shoulder.rotation.set(-2.75, 0, -0.25);
          return;
        }
        const moveDxbStaff = (goal, spd, panicRun = false) => {
          const dx = goal.x - staff.pos.x, dz = goal.z - staff.pos.z, d = Math.hypot(dx, dz);
          if (d <= 0.42) return true;
          staff.pos.x += (dx / d) * spd * dt; staff.pos.z += (dz / d) * spd * dt;
          if (K.Physics && K.Physics.resolveCircleWorld) K.Physics.resolveCircleWorld(staff.pos, staff.r || 0.36, null, staff.pos.y || 0, false);
          staff.pos.y = this.isInsideHospital(staff.pos) ? 0.18 : 0.125;
          staff.rig.root.position.copy(staff.pos);
          staff.rig.root.rotation.y = Math.atan2(dx, dz);
          staff.walkCycle += dt * (panicRun ? 9.8 : 5.5);
          if (K.Characters && K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(staff.rig, staff.walkCycle, spd, t, { blend: 1 });
          return false;
        };
        if (staff.aiState === 'flee_door_in') { staff.panicTimer = Math.max(0, staff.panicTimer - dt); if (moveDxbStaff(DOOR_IN, 4.4, true)) staff.aiState = 'flee_door_out'; return; }
        if (staff.aiState === 'flee_door_out') { staff.panicTimer = Math.max(0, staff.panicTimer - dt); if (moveDxbStaff(DOOR_OUT, 4.6, true)) staff.aiState = 'flee_street'; return; }
        if (staff.aiState === 'flee_street') {
          const gunNear = !!(K.Weapons && K.Weapons.isGunEquipped() && Math.hypot(K.Player.position.x - HOSP_X, K.Player.position.z - HOSP_Z) < 22);
          if (!gunNear) staff.panicTimer = Math.max(0, staff.panicTimer - dt);
          if (moveDxbStaff(staff.fleeGoal, 4.5, true)) {
            if (K.Characters && K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(staff.rig, 0, 0, t, { blend: 0 });
          }
          if (staff.panicTimer <= 0 && !gunNear) staff.aiState = 'return_door_out';
          return;
        }
        if (staff.aiState === 'return_door_out') { if (moveDxbStaff(DOOR_OUT, 2.2, false)) staff.aiState = 'return_door_in'; return; }
        if (staff.aiState === 'return_door_in') { if (moveDxbStaff(DOOR_IN, 2.0, false)) staff.aiState = 'duty'; return; }

        const dx = tgt.x - staff.pos.x, dz = tgt.z - staff.pos.z, d = Math.hypot(dx, dz);
        if (d > 0.25) {
          moveDxbStaff(tgt, 2.1, false);
        } else {
          staff.rig.root.rotation.y = yaw;
          if (K.Characters && K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(staff.rig, 0, 0, t, { blend: 0 });
          staff.rig.root.position.copy(staff.pos);
        }
      };

      if (activeBed) {
        stepStaff(this.doctor, activeBed.docStand, -Math.PI / 2);
        this.medic.fetchPhase = (this.medic.fetchPhase + dt) % 7.0;
        const mTgt = this.medic.fetchPhase < 2.2 ? MED_CABINET_POS : activeBed.medStand;
        stepStaff(this.medic, mTgt, this.medic.fetchPhase < 2.2 ? Math.PI / 2 : -Math.PI / 2);
      } else {
        const pIn = this.isInsideHospital(K.Player.position);
        stepStaff(this.doctor, DOCTOR_HOME, pIn ? Math.atan2(K.Player.position.x - this.doctor.pos.x, K.Player.position.z - this.doctor.pos.z) : -Math.PI / 2);
        stepStaff(this.medic, MEDIC_HOME, pIn ? Math.atan2(K.Player.position.x - this.medic.pos.x, K.Player.position.z - this.medic.pos.z) : -Math.PI / 2);
      }

      const mEl = document.getElementById('dubaiHospitalModal');
      if (mEl && mEl.classList.contains('show') && Math.floor(t * 2) !== this._lastModalTick) {
        this._lastModalTick = Math.floor(t * 2);
        this.renderHospitalModal();
      }
    }
  };

  K.DubaiHospital = DubaiHospital;
})(window.KALUPUR);
