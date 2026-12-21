window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // =========================================================================
  // 1. AUTHENTIC EMIRATI TRADITIONAL CLOTHING RIGS (KANDURA/GHUTRA/AGAL/BISHT & ABAYA/SHAYLA)
  // =========================================================================
  function buildEmiratiManRig(opts = {}) {
    const robeCol = opts.robeCol || '#F8FAFC';
    const isRedShemagh = !!opts.redShemagh;
    const hasBisht = !!opts.bisht;

    const rig = K.Characters.createRealisticHumanRig({
      skin: opts.skin || '#d99b66',
      shirt: robeCol,
      pants: robeCol,
      hair: '#141416'
    });

    const robeMat = new THREE.MeshStandardMaterial({ color: robeCol, roughness: 0.52, metalness: 0.04 });
    const agalMat = new THREE.MeshStandardMaterial({ color: 0x0B0B0D, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 0.80, roughness: 0.24 });

    // Flowing ankle-length Kandura / Thobe robe over lower body (sleek cylindrical drape!)
    const kanduraSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.245, 0.84, 14), robeMat);
    kanduraSkirt.scale.set(1.12, 1, 0.82);
    kanduraSkirt.position.y = 0.50;
    kanduraSkirt.castShadow = true;
    rig.pelvisGrp.add(kanduraSkirt);

    // Traditional Emirati Tarboosh (hanging white tassel at collar)
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.014, 0.20, 6), robeMat);
    tassel.position.set(0.02, 1.44, 0.168);
    rig.upperGrp.add(tassel);

    // Optional Ceremonial Black & 24K-Gold Trimmed Bisht Cloak on VIP Emiratis!
    if (hasBisht) {
      const bishtMat = new THREE.MeshStandardMaterial({ color: opts.bishtCol || 0x161412, roughness: 0.62, side: THREE.DoubleSide });
      const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 1.24, 14, 1, true, Math.PI * 0.22, Math.PI * 1.56), bishtMat);
      cloak.position.y = 0.94;
      rig.body.add(cloak);
      [-0.17, 0.17].forEach((gx) => {
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.22, 0.025), goldMat);
        trim.position.set(gx, 0.94, 0.175);
        rig.body.add(trim);
      });
    }

    // Authentic Ghutra (Crisp White) or Red-and-White Checkered Shemagh Headcloth + Black Agal Ring!
    const headTex = isRedShemagh ? K.Textures.makeCanvasTexture(64, 64, (ctx, W, H) => {
      ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#DC2626';
      for (let y = 0; y < H; y += 8) {
        for (let x = 0; x < W; x += 8) {
          if (((x + y) / 8) % 2 === 0) ctx.fillRect(x, y, 4, 4);
        }
      }
    }, 'dxb_shemagh_tex') : null;
    const ghutraMat = headTex
      ? new THREE.MeshStandardMaterial({ map: headTex, roughness: 0.68, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.58, side: THREE.DoubleSide });

    const headCap = new THREE.Mesh(new THREE.SphereGeometry(0.146, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), ghutraMat);
    headCap.position.set(0, 0.025, -0.005);
    rig.headGrp.add(headCap);

    // Flowing Ghutra drape down sides & back of neck/shoulders
    const drapeBack = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.195, 0.32, 12, 1, true, Math.PI * 0.32, Math.PI * 1.36), ghutraMat);
    drapeBack.position.set(0, -0.10, -0.015);
    rig.headGrp.add(drapeBack);

    // Iconic Black Double-Cord Agal Crown resting neatly atop the Ghutra!
    const agal1 = new THREE.Mesh(new THREE.TorusGeometry(0.126, 0.019, 8, 18), agalMat);
    agal1.rotation.x = Math.PI / 2 - 0.08; agal1.position.set(0, 0.112, -0.005);
    const agal2 = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.017, 8, 18), agalMat);
    agal2.rotation.x = Math.PI / 2 - 0.08; agal2.position.set(0, 0.136, -0.005);
    rig.headGrp.add(agal1, agal2);

    return rig;
  }

  function buildEmiratiWomanRig(opts = {}) {
    const rig = K.Characters.createRealisticHumanRig({
      skin: opts.skin || '#e8b98a',
      shirt: '#0B0B0D',
      pants: '#09090B',
      hair: '#0B0B0D'
    });

    const abayaMat = new THREE.MeshStandardMaterial({ color: 0x0B0B0E, roughness: 0.62, side: THREE.DoubleSide });
    const trimMat = new THREE.MeshStandardMaterial({ color: opts.trimCol || 0xD4AF37, metalness: 0.72, roughness: 0.28 });

    // Graceful slender proportions under a flowing full-length Black Abaya
    rig.leftArm.shoulder.scale.set(0.84, 1, 0.84);
    rig.rightArm.shoulder.scale.set(0.84, 1, 0.84);

    const abayaSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.275, 0.90, 14), abayaMat);
    abayaSkirt.scale.set(1.06, 1, 0.88);
    abayaSkirt.position.y = 0.48;
    abayaSkirt.castShadow = true;
    rig.pelvisGrp.add(abayaSkirt);

    // Subtle embroidered gold/pearl front placket & hem piping
    const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.268, 0.012, 6, 18), trimMat);
    hemTrim.rotation.x = Math.PI / 2; hemTrim.position.y = 0.04;
    rig.pelvisGrp.add(hemTrim);
    const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.52, 0.015), trimMat);
    frontTrim.position.set(0, 1.28, 0.165);
    rig.upperGrp.add(frontTrim);

    // Flowing Black Shayla Headscarf Wrap framing face & shoulders
    const shaylaTop = new THREE.Mesh(new THREE.SphereGeometry(0.148, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.64), abayaMat);
    shaylaTop.position.set(0, 0.02, -0.008);
    const shaylaWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.140, 0.185, 0.30, 12, 1, true, Math.PI * 0.28, Math.PI * 1.44), abayaMat);
    shaylaWrap.position.set(0, -0.10, -0.015);
    const shaylaScarf = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.44, 0.18), abayaMat);
    shaylaScarf.position.set(-0.12, 1.35, 0.04); shaylaScarf.rotation.z = 0.10;
    rig.headGrp.add(shaylaTop, shaylaWrap);
    rig.upperGrp.add(shaylaScarf);

    return rig;
  }

  // =========================================================================
  // 2. SURPRISE #1 — 64-DRONE INSTANCED 3D SKY LIGHT SHOW FORMATIONS!
  //    (1 Single GPU Draw Call -> Ultra-Fast, Zero Mobile Heat!)
  // =========================================================================
  const DRONE_COUNT = 64;
  const DRONE_CENTER = new THREE.Vector3(58, 56, 26); // Floating dramatically over Burj Lake & Burj Khalifa!

  function buildDroneFormations() {
    const forms = [];
    // Formation 0: Official ZYRAC Geometric 'Z' Emblem (Signal Orange & Crisp White!)
    const fZ = [];
    for (let i = 0; i < DRONE_COUNT; i++) {
      let x = 0, y = 0, z = 0, col = 0xE85D04;
      if (i < 16) { // Top bar of Z
        x = -12 + (i / 15) * 24; y = 11; col = 0xE85D04;
      } else if (i < 32) { // Diagonal slash of Z
        const u = (i - 16) / 15;
        x = 12 - u * 24; y = 11 - u * 22; col = 0xFFFFFF;
      } else if (i < 48) { // Bottom bar of Z
        x = -12 + ((i - 32) / 15) * 24; y = -11; col = 0xE85D04;
      } else { // Outer diamond halo frame
        const a = ((i - 48) / 16) * Math.PI * 2;
        x = Math.cos(a) * 19; y = Math.sin(a) * 16; z = Math.sin(a * 2) * 3; col = 0x38BDF8;
      }
      fZ.push({ x, y, z, col });
    }
    forms.push({ name: 'ZYRAC GLOBAL EMBLEM', pts: fZ });

    // Formation 1: Majestic Soaring Arabian Falcon Wings (24K Gold & Cyan!)
    const fFalcon = [];
    for (let i = 0; i < DRONE_COUNT; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const k = Math.floor(i / 2) / 31; // 0..1
      let x = side * (2 + k * 24);
      let y = Math.sin(k * Math.PI) * 12 - k * 4 + (i < 8 ? 5 : 0);
      let z = Math.cos(k * Math.PI) * 4;
      let col = k < 0.35 ? 0xFACC15 : (k < 0.72 ? 0xF59E0B : 0x38BDF8);
      if (i < 6) { x = 0; y = 6 - i * 2.4; z = 1.5; col = 0xFFFFFF; }
      fFalcon.push({ x, y, z, col });
    }
    forms.push({ name: 'ARABIAN GOLDEN FALCON', pts: fFalcon });

    // Formation 2: Dubai Illuminated Crescent Moon & Radiant Star (Emerald & Gold!)
    const fCrescent = [];
    for (let i = 0; i < DRONE_COUNT; i++) {
      if (i < 42) {
        const a = -1.25 + (i / 41) * (Math.PI * 1.45);
        const r = i % 2 === 0 ? 15.5 : 12.2;
        fCrescent.push({ x: Math.cos(a) * r - 4, y: Math.sin(a) * r, z: 0, col: 0xFACC15 });
      } else {
        const k = i - 42;
        const a = (k / 22) * Math.PI * 2;
        const r = (k % 2 === 0) ? 7.2 : 3.2;
        fCrescent.push({ x: 10 + Math.cos(a) * r, y: 3 + Math.sin(a) * r, z: 1.5, col: 0x30D158 });
      }
    }
    forms.push({ name: 'DUBAI CRESCENT & STAR', pts: fCrescent });

    // Formation 3: Formula 1 Speed Silhouette (Red Bull Crimson, Blue & Yellow!)
    const fF1 = [];
    for (let i = 0; i < DRONE_COUNT; i++) {
      const u = i / (DRONE_COUNT - 1);
      let x = -22 + u * 44;
      let y = -4 + Math.sin(u * Math.PI) * 7;
      let z = 0;
      let col = 0x38BDF8;
      if (i % 4 === 0) { y = -5.5; col = 0xE11D48; }
      else if (u > 0.72) { y = -3 + (1 - u) * 14; col = 0xFACC15; }
      else if (u < 0.16) { y = 4.5; col = 0xE11D48; }
      fF1.push({ x, y, z, col });
    }
    forms.push({ name: 'DUBAI GRAND PRIX F1', pts: fF1 });

    return forms;
  }

  // =========================================================================
  // 3. SURPRISE #2 — FLYABLE DUBAI eVTOL 6-ROTOR ELECTRIC AIR-TAXI!
  // =========================================================================
  function buildEvtolSkyTaxiMesh() {
    const g = new THREE.Group();
    const pearlMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.16, metalness: 0.42, envMapIntensity: 1.5 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x090D16, roughness: 0.06, metalness: 0.92, transparent: true, opacity: 0.85 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x151820, roughness: 0.34, metalness: 0.65 });
    const orangeMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
    const rotorMat = new THREE.MeshBasicMaterial({ color: 0x7DD3FC, transparent: true, opacity: 0.55 });

    // Sleek Teardrop Autonomous Passenger Cabin
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.12, 3.65), pearlMat);
    hull.position.set(0, 1.18, 0); hull.castShadow = true; g.add(hull);
    const dome = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.78, 2.35), glassMat);
    dome.position.set(0, 1.58, 0.25); g.add(dome);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.12, 3.45), orangeMat);
    stripe.position.set(0, 0.98, 0); g.add(stripe);

    // Sleek Aerodynamic Canard Wing & Rear Swept Wing with 6 Electric VTOL Ducted Rotors!
    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.12, 0.88), pearlMat);
    mainWing.position.set(0, 1.72, -0.35); mainWing.castShadow = true; g.add(mainWing);
    const vTailL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.15, 0.85), carbonMat);
    vTailL.position.set(-1.35, 2.0, -2.05); vTailL.rotation.z = 0.35; g.add(vTailL);
    const vTailR = vTailL.clone(); vTailR.position.x = 1.35; vTailR.rotation.z = -0.35; g.add(vTailR);

    // Carbon Landing Skids
    [-0.95, 0.95].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.1, 8), carbonMat);
      skid.rotation.x = Math.PI / 2; skid.position.set(sx, 0.18, 0); g.add(skid);
      [-0.75, 0.75].forEach((sz) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.58, 6), carbonMat);
        strut.position.set(sx, 0.45, sz); g.add(strut);
      });
    });

    // 6 Electric VTOL Rotors with Glowing Cyan Rings!
    const evtolRotors = [];
    const podPos = [
      [-2.85, 1.82, 0.15], [2.85, 1.82, 0.15],
      [-1.75, 1.82, -0.45], [1.75, 1.82, -0.45],
      [-1.35, 2.55, -2.05], [1.35, 2.55, -2.05]
    ];
    podPos.forEach(([px, py, pz]) => {
      const duct = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 8, 16), cyanGlow);
      duct.rotation.x = Math.PI / 2; duct.position.set(px, py, pz); g.add(duct);
      const rGrp = new THREE.Group(); rGrp.position.set(px, py, pz);
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.025, 0.10), rotorMat);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.025, 0.98), rotorMat);
      rGrp.add(b1, b2); g.add(rGrp);
      evtolRotors.push(rGrp);
    });

    const board = K.Textures.createShopBoard('DUBAI SKY-TAXI · eVTOL', 'FLY TO BURJ TOP & BURJ AL ARAB [E]', '#090D16', '#38BDF8', 2.4, 0.42);
    board.position.set(1.02, 1.24, -0.2); board.rotation.y = Math.PI / 2; g.add(board);

    g.userData = { evtolRotors, mainRotor: evtolRotors[0], tailRotor: evtolRotors[4], isEvtol: true, wheels: [], frontWheelPivots: [], headlights: [], brakeLights: [], lightBeams: [] };
    return g;
  }

  // =========================================================================
  // 4. CONSTANTS FOR NEW DUBAI ACTIVITIES (ZIPLINE, DESERT CAMP, SPEED TRAPS, FALCON)
  // =========================================================================
  const ZIP_START = new THREE.Vector3(-92, 19.5, 160);
  const ZIP_END   = new THREE.Vector3(-140, 0.4, 178);
  const CAMP_X = 415;
  const CAMP_Z = 215;

  const RALLY_RINGS = [
    { x: 435, z: 165 },
    { x: 465, z: 105 },
    { x: 420, z: 50 },
    { x: 470, z: -20 },
    { x: 410, z: -85 },
    { x: 415, z: 215 }
  ];

  const SPEED_TRAPS = [
    { name: 'SZR North Speed-Trap', x: 12, z: -158, cd: 0 },
    { name: 'SZR South Speed-Trap', x: 12, z: 118,  cd: 0 }
  ];

  const EMIRATI_CHATTER = [
    'Marhaba habibi! Welcome to Dubai!',
    'Wallah, look at Burj Khalifa shining tonight!',
    'Try the XLine Marina Zipline — crazy view!',
    'Catch the Sky Drone Show over Burj Lake!',
    'Fresh Arabic Qahwa waiting at Al Qudra Desert Camp!',
    'Mashallah, that supercar sounds unreal!'
  ];

  const DubaiLife = {
    root: null,
    built: false,
    // 1. Sky Drone Show & Fireworks
    droneMesh: null,
    droneFormations: [],
    dronePos: [],
    droneShowActive: false,
    droneShowTimer: 0,
    droneFormIdx: 0,
    droneDummy: new THREE.Object3D(),
    fireworkRockets: [],
    fireworkSparks: [],
    fwSpawnTimer: 0,
    // 2. XLine Marina Zipline
    ziplineActive: false,
    ziplineT: 0,
    // 3. Al Qudra Desert Safari Camp & Dune Rally
    campFireSparks: [],
    rallyActive: false,
    rallyIdx: 0,
    rallyRingMesh: null,
    rallyTimer: 0,
    // 4. Speed Trap & Burj Al Arab Helipad Touchdown
    bestSpeedKmh: 0,
    baaHelipadAwardedCd: 0,
    // 5. Soaring Arabian Golden Falcon & Flyable eVTOL Sky-Taxis
    falcon: null,
    evtolList: [],
    chatterCd: 2.5,

    build(dubaiRoot) {
      if (this.built || !dubaiRoot) return;
      this.built = true;
      this.root = dubaiRoot;
      this.droneFormations = buildDroneFormations();
      this.dronePos = [];
      this.fireworkRockets = [];
      this.fireworkSparks = [];
      this.campFireSparks = [];
      this.evtolList = [];

      this.spawnTraditionalEmiratiCrowds(dubaiRoot);
      this.buildSkyDroneShowSystem(dubaiRoot);
      this.buildMarinaZipline(dubaiRoot);
      this.buildAlQudraDesertCamp(dubaiRoot);
      this.buildSpeedTrapGantries(dubaiRoot);
      this.buildArabianFalcon(dubaiRoot);
      this.spawnDubaiSkyTaxis(dubaiRoot);
    },

    // A. SPAWN 56+ TRADITIONAL EMIRATI MEN (KANDURA/GHUTRA/AGAL/BISHT) & WOMEN (ABAYA/SHAYLA) ACROSS 9 HUBS!
    spawnTraditionalEmiratiCrowds(g) {
      if (!K.Dubai) return;
      const hubs = [
        { cx: 52,   cz: -14,  r: 12, count: 9 },  // Burj Khalifa North Promenade (clear of Fountain & Tower!)
        { cx: 132,  cz: 18,   r: 16, count: 8 },  // The Dubai Mall Fashion Ave Valet
        { cx: -22,  cz: -128, r: 14, count: 6 },  // Museum of the Future Plaza
        { cx: 125,  cz: -326, r: 16, count: 6 },  // Dubai Frame · Zabeel Park
        { cx: -272, cz: -185, r: 16, count: 6 },  // Burj Al Arab Private Island Plaza
        { cx: -390, cz: -10,  r: 18, count: 6 },  // Atlantis The Palm Crescent
        { cx: -106, cz: 195,  r: 18, count: 6 },  // Dubai Marina & JBR Walk
        { cx: 234,  cz: -40,  r: 14, count: 6 },  // Deira Gold Souk
        { cx: CAMP_X, cz: CAMP_Z, r: 14, count: 5 } // Al Qudra Bedouin Desert Safari Camp
      ];

      const robes = ['#FFFFFF', '#F8FAFC', '#F5EFE6', '#EAE2D3'];
      const skins = ['#e6b486', '#d99b66', '#c68642', '#f1c27d'];
      const abayaTrims = [0xD4AF37, 0xE2E8F0, 0x38BDF8, 0xF59E0B];

      let idx = 0;
      hubs.forEach((h, hIdx) => {
        for (let i = 0; i < h.count; i++) {
          idx++;
          const a = (i / h.count) * Math.PI * 2 + hIdx * 0.4;
          const rad = 3.5 + (i % 3) * 3.8;
          const sx = h.cx + Math.cos(a) * rad;
          const sz = h.cz + Math.sin(a) * rad;
          const gy = K.Dubai.getGroundInfo(sx, sz, 1.0).y;

          const isWoman = (idx % 5 === 1 || idx % 5 === 3);
          const rig = isWoman
            ? buildEmiratiWomanRig({ skin: skins[idx % skins.length], trimCol: abayaTrims[idx % abayaTrims.length] })
            : buildEmiratiManRig({
              skin: skins[idx % skins.length],
              robeCol: robes[idx % robes.length],
              redShemagh: (idx % 3 === 0),
              bisht: (idx % 6 === 0 || hIdx === 8)
            });

          rig.root.position.set(sx, gy, sz);
          g.add(rig.root);

          K.Dubai.citizens.push({
            hub: h,
            isEmirati: true,
            rig,
            pos: new THREE.Vector3(sx, gy, sz),
            vel: new THREE.Vector3(),
            vy: 0,
            r: 0.34,
            hp: 100,
            isDead: false,
            deadTimer: 0,
            inVehicle: false,
            knockdownTimer: 0,
            tumbleSpeed: 0,
            goal: new THREE.Vector3(sx + Math.cos(a + 1.2) * 5, gy, sz + Math.sin(a + 1.2) * 5),
            walkCycle: Math.random() * 6.28,
            baseSpeed: 1.40 + (idx % 4) * 0.14,
            speechSprite: null,
            speechTimer: 0
          });
        }
      });
    },

    // B. 64-DRONE INSTANCED 3D SKY LIGHT SHOW ABOVE BURJ LAKE!
    buildSkyDroneShowSystem(g) {
      const geo = new THREE.SphereGeometry(0.46, 6, 6);
      const mat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
      const inst = new THREE.InstancedMesh(geo, mat, DRONE_COUNT);
      inst.frustumCulled = false; // Prevent r128 origin bounding-sphere culling when looking toward Burj Lake!
      inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      inst.visible = false;
      const cTmp = new THREE.Color();
      for (let i = 0; i < DRONE_COUNT; i++) {
        const pt = this.droneFormations[0].pts[i];
        const p = new THREE.Vector3(DRONE_CENTER.x + pt.x, DRONE_CENTER.y + pt.y, DRONE_CENTER.z + pt.z);
        this.dronePos.push(p);
        this.droneDummy.position.copy(p);
        this.droneDummy.updateMatrix();
        inst.setMatrixAt(i, this.droneDummy.matrix);
        cTmp.setHex(pt.col);
        inst.setColorAt(i, cTmp);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      g.add(inst);
      this.droneMesh = inst;
    },

    triggerSkyDroneShow(silent = false) {
      this.droneShowActive = true;
      this.droneShowTimer = 36.0;
      this.droneFormIdx = (this.droneFormIdx + 1) % this.droneFormations.length;
      if (this.droneMesh) this.droneMesh.visible = true;
      this.launchFireworkRocket();
      this.launchFireworkRocket();
      if (K.Dubai && K.Dubai.triggerFountainShow && !K.Dubai.fountainActive) {
        K.Dubai.fountainActive = true;
        K.Dubai.fountainTimer = 26.0;
      }
      if (!silent) {
        if (K.AudioFX) K.AudioFX.fountainChime();
        if (K.UI) K.UI.showToast(`DUBAI SKY DRONE SHOW & FIREWORKS LIVE: ${this.droneFormations[this.droneFormIdx].name}! Look Up at Burj Lake!`);
      }
    },

    launchFireworkRocket() {
      if (!this.root || this.fireworkRockets.length >= 4) return;
      const colors = [0xE85D04, 0x38BDF8, 0xFACC15, 0xEC4899, 0x4ADE80, 0xFFFFFF];
      const col = colors[Math.floor(Math.random() * colors.length)];
      const rx = 38 + Math.random() * 44;
      const rz = 16 + Math.random() * 34;
      const m = new THREE.Mesh(
        K.Perf ? K.Perf.getGeo('fwShell', () => new THREE.SphereGeometry(0.32, 6, 6)) : new THREE.SphereGeometry(0.32, 6, 6),
        K.Perf ? K.Perf.getMat(`fwM_${col}`, () => new THREE.MeshBasicMaterial({ color: col })) : new THREE.MeshBasicMaterial({ color: col })
      );
      m.position.set(rx, 0.5, rz);
      this.root.add(m);
      this.fireworkRockets.push({
        mesh: m,
        pos: new THREE.Vector3(rx, 0.5, rz),
        vy: 38 + Math.random() * 18,
        burstY: 46 + Math.random() * 42,
        col
      });
    },

    burstFirework(pos, col) {
      if (!this.root) return;
      const count = K.IS_MOBILE ? 14 : 22;
      const geo = K.Perf ? K.Perf.getGeo('fwSpark', () => new THREE.SphereGeometry(0.28, 5, 5)) : new THREE.SphereGeometry(0.28, 5, 5);
      const mat = K.Perf ? K.Perf.getMat(`fwSp_${col}`, () => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95 })) : new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95 });
      for (let i = 0; i < count; i++) {
        if (this.fireworkSparks.length >= (K.IS_MOBILE ? 55 : 95)) break;
        const m = new THREE.Mesh(geo, mat);
        m.position.copy(pos);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const spd = 12 + Math.random() * 14;
        this.root.add(m);
        this.fireworkSparks.push({
          mesh: m,
          pos: pos.clone(),
          vel: new THREE.Vector3(Math.sin(phi) * Math.cos(theta) * spd, Math.cos(phi) * spd, Math.sin(phi) * Math.sin(theta) * spd),
          life: 1.3 + Math.random() * 0.65
        });
      }
      const dP = Math.hypot(K.Player.position.x - pos.x, K.Player.position.z - pos.z);
      if (dP < 240 && K.AudioFX && K.AudioFX.firecrackerBoom) K.AudioFX.firecrackerBoom();
    },

    // C. XLINE DUBAI MARINA ZIPLINE TOWER & STEEL CABLE (-92, 160 -> -140, 178)
    buildMarinaZipline(g) {
      const T = K.Textures;
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85, roughness: 0.24 });
      const orangeMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });

      // Launch Tower beside JBR Beach / Dubai Marina Walk (-92, 160)
      const tower = new THREE.Group();
      tower.position.set(ZIP_START.x, 0, ZIP_START.z);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, ZIP_START.y, 10), steelMat);
      col.position.y = ZIP_START.y * 0.5; col.castShadow = true; tower.add(col);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.5, 5.5), steelMat);
      deck.position.y = ZIP_START.y; tower.add(deck);

      // Glowing Ground Launch Ring at base (-92, 160) so player presses T to zip right from the tower plaza!
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.0, 2.8, 24),
        new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.16; tower.add(ring);

      const sign = T.createShopBoard('XLINE DUBAI MARINA ZIPLINE', 'FLY OVER MARINA WATER AT 78 KM/H [T]', '#090D16', '#E85D04', 10.5, 1.85);
      sign.position.set(0, 4.6, 2.5); tower.add(sign);
      g.add(tower);
      K.Physics.addStaticCircle(ZIP_START.x, ZIP_START.z, 1.55, ZIP_START.y + 1.0);

      // Physical Steel Zipline Cable stretching from Tower Deck down to Marina Pier!
      const dir = ZIP_END.clone().sub(ZIP_START);
      const len = dir.length();
      const mid = ZIP_START.clone().add(ZIP_END).multiplyScalar(0.5);
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len, 6), orangeMat);
      cable.position.copy(mid);
      cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      g.add(cable);
    },

    startMarinaZipline() {
      if (this.ziplineActive) return;
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      if (K.Aviation && K.Aviation.skydiving) K.Aviation.endSkydive();
      if (K.Superheroes) K.Superheroes.isFlying = false;
      this.ziplineActive = true;
      this.ziplineT = 0;
      if (K.UI && K.UI.touchInput) K.UI.touchInput.fire = false;
      if (K.Weapons) { K.Weapons.reloadTimer = 0; K.Weapons.syncHeldMeshes(); K.Weapons.syncHUD(); }
      K.Player.position.copy(ZIP_START);
      K.Player.vel.set(0, 0, 0); K.Player.vy = 0;
      if (K.AudioFX) K.AudioFX.fountainChime();
      if (K.UI) K.UI.showToast('XLINE DUBAI MARINA ZIPLINE! Soaring over Marina yachts at 78 km/h!');
    },

    // D. AL QUDRA BEDOUIN DESERT SAFARI CAMP, QAHWA MAJLIS & 6-RING DUNE RALLY!
    buildAlQudraDesertCamp(g) {
      const T = K.Textures;
      const gy = K.Dubai ? K.Dubai.getGroundInfo(CAMP_X, CAMP_Z, 2.0).y : 0;
      const camp = new THREE.Group();
      camp.position.set(CAMP_X, gy, CAMP_Z);

      const tentMat = new THREE.MeshStandardMaterial({ color: 0xF5EFE6, roughness: 0.85, side: THREE.DoubleSide });
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0x991B1B, roughness: 0.82 });
      const carpetMat = new THREE.MeshStandardMaterial({ color: 0xB91C1C, roughness: 0.90 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.72, roughness: 0.25 });
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x451A03, roughness: 0.90 });

      // Red & Gold Persian Majlis Carpet
      const carpet = new THREE.Mesh(new THREE.BoxGeometry(14, 0.12, 10), carpetMat);
      carpet.position.y = 0.08; camp.add(carpet);
      const border = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.08, 10.5), goldMat);
      border.position.y = 0.05; camp.add(border);

      // Bedouin Majlis Canopy Tent + Twin Lantern Poles
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(8.2, 4.4, 4), tentMat);
      canopy.position.set(0, 5.2, -3.5); canopy.rotation.y = Math.PI / 4; canopy.castShadow = true; camp.add(canopy);
      const trimBand = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.45, 11.4), stripeMat);
      trimBand.position.set(0, 3.1, -3.5); camp.add(trimBand);
      [[-5.2, -8.5], [5.2, -8.5], [-5.2, 1.5], [5.2, 1.5]].forEach(([px, pz]) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 3.4, 6), woodMat);
        pole.position.set(px, 1.7, pz); camp.add(pole);
      });

      // Glowing Desert Campfire Pit in front of Majlis!
      const fireRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.22, 8, 14), woodMat);
      fireRing.rotation.x = Math.PI / 2; fireRing.position.set(0, 0.22, 4.2); camp.add(fireRing);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.45, 7), new THREE.MeshBasicMaterial({ color: 0xF97316 }));
      flame.position.set(0, 0.85, 4.2); camp.add(flame);
      this.campFlame = flame;
      const fireGlow = T.createGlowSprite('#F97316');
      fireGlow.scale.set(5.5, 5.5, 1); fireGlow.position.set(0, 1.6, 4.2); camp.add(fireGlow);

      // Interactive Safari Ring + Signboard
      const actRing = new THREE.Mesh(
        new THREE.RingGeometry(2.2, 3.0, 24),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
      );
      actRing.rotation.x = -Math.PI / 2; actRing.position.set(0, 0.18, 8.2); camp.add(actRing);
      const sign = T.createShopBoard('AL QUDRA DESERT SAFARI CAMP', 'ARABIC QAHWA & 6-RING DUNE RALLY (+₹650) [T]', '#1B1108', '#FACC15', 14.5, 2.3);
      sign.position.set(0, 4.8, 9.5); camp.add(sign);
      g.add(camp);
      K.Physics.addStaticCircle(CAMP_X, CAMP_Z + 4.2, 1.45, gy + 3.0);
      if (K.Physics.addVehicleOnlyBox) K.Physics.addVehicleOnlyBox(CAMP_X, CAMP_Z - 3.5, 11.6, 10.6, gy + 5.5);

      // Golden Checkpoint Ring Mesh for the 6-Ring Desert Dune Rally!
      const rMesh = new THREE.Mesh(
        new THREE.TorusGeometry(4.6, 0.34, 10, 24),
        new THREE.MeshBasicMaterial({ color: 0xFACC15 })
      );
      rMesh.visible = false;
      g.add(rMesh);
      this.rallyRingMesh = rMesh;
    },

    startDesertSafariRally() {
      // Drink Arabic Qahwa & Dates (restore HP + Armor) + Start 6-Ring Dune Rally!
      if (K.Combat) K.Combat.heal(60, 50);
      this.rallyActive = true;
      this.rallyIdx = 0;
      this.rallyTimer = 75.0;
      this.placeRallyRing();
      if (K.AudioFX) K.AudioFX.fountainChime();
      if (K.UI) K.UI.showToast('Arabic Qahwa Served (+60 HP, +50 Armor) · AL QUDRA DUNE RALLY STARTED (6 Rings · +₹650)!');
    },

    placeRallyRing() {
      if (!this.rallyRingMesh) return;
      const pt = RALLY_RINGS[this.rallyIdx];
      const gy = K.Dubai ? K.Dubai.getGroundInfo(pt.x, pt.z, 2.0).y : 0;
      this.rallyRingMesh.position.set(pt.x, gy + 4.4, pt.z);
      this.rallyRingMesh.visible = true;
      if (K.Map) K.Map.setWaypoint(`Desert Rally Ring ${this.rallyIdx + 1}/${RALLY_RINGS.length}`, pt.x, pt.z);
    },

    // E. SHEIKH ZAYED ROAD (E11) SUPERCAR SPEED-TRAP RADAR GANTRIES!
    buildSpeedTrapGantries(g) {
      const T = K.Textures;
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.78, roughness: 0.28 });
      const ledMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });

      SPEED_TRAPS.forEach((tr) => {
        const gg = new THREE.Group();
        gg.position.set(tr.x, 0, tr.z);
        [-13.0, 13.0].forEach((lx) => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 9.2, 8), steelMat);
          leg.position.set(lx, 4.6, 0); gg.add(leg);
        });
        const beam = new THREE.Mesh(new THREE.BoxGeometry(27.0, 0.65, 0.65), steelMat);
        beam.position.set(0, 9.0, 0); gg.add(beam);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(25.5, 0.14, 0.70), ledMat);
        strip.position.set(0, 8.6, 0); gg.add(strip);
        const board = T.createShopBoard('SZR SPEED TRAP · 240+ KM/H PRIZE', 'FLOOR IT IN SUPERCAR OR F1 (+₹600)', '#090D16', '#FACC15', 14.5, 2.0);
        board.position.set(0, 10.6, 0); gg.add(board);
        g.add(gg);
      });
    },

    // F. SOARING 3D ARABIAN GOLDEN FALCON!
    buildArabianFalcon(g) {
      const fg = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.6 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.45 });
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.25, 8), bodyMat);
      body.rotation.x = Math.PI / 2; fg.add(body);
      const wingL = new THREE.Group(); wingL.position.set(-0.20, 0.05, 0);
      const wMeshL = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.06, 0.48), goldMat);
      wMeshL.position.x = -0.78; wingL.add(wMeshL);
      const wingR = new THREE.Group(); wingR.position.set(0.20, 0.05, 0);
      const wMeshR = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.06, 0.48), goldMat);
      wMeshR.position.x = 0.78; wingR.add(wMeshR);
      fg.add(wingL, wingR);
      fg.position.set(70, 42, 18);
      g.add(fg);
      this.falcon = { group: fg, wingL, wingR, angle: 0 };
    },

    // G. FLYABLE DUBAI eVTOL 6-ROTOR ELECTRIC AIR-TAXI PARKED AT MUSEUM OF THE FUTURE!
    spawnDubaiSkyTaxis(g) {
      const spots = [
        { x: -10, z: -144, label: 'Dubai eVTOL Sky-Taxi #01' },
        { x: 134, z: -12,  label: 'Dubai Mall Sky-Taxi #02' }
      ];
      spots.forEach((sp) => {
        const mesh = buildEvtolSkyTaxiMesh();
        mesh.position.set(sp.x, 0.14, sp.z);
        g.add(mesh);
        const vObj = {
          type: 'Dubai Sky-Taxi',
          label: sp.label,
          city: 'dubai',
          isHelicopter: true,
          isEvtol: true,
          mesh,
          position: new THREE.Vector3(sp.x, 0.14, sp.z),
          vel: new THREE.Vector3(),
          vy: 0, suspY: 0, suspVel: 0,
          rotationY: 0, pitch: 0, roll: 0, steerAngle: 0,
          maxSpeed: 54, accel: 36, mass: 1150,
          hullCircles: [{ x: 0, z: 0, r: 2.2 }],
          driverSeat: new THREE.Vector3(0, 1.02, 0.45),
          friendSeats: [new THREE.Vector3(-0.48, 1.02, -0.55), new THREE.Vector3(0.48, 1.02, -0.55)],
          isDrifting: false, flatTires: false, lightsOn: true,
          ...mesh.userData
        };
        K.Player.vehicles.push(vObj);
        this.evtolList.push(vObj);
      });
    },

    isNearZipline(pos) {
      return !!(K.World && K.World.isDubai()) && Math.hypot(pos.x - ZIP_START.x, pos.z - ZIP_START.z) < 14;
    },

    isNearDesertCamp(pos) {
      return !!(K.World && K.World.isDubai()) && Math.hypot(pos.x - CAMP_X, pos.z - CAMP_Z) < 18;
    },

    resetActivities(clearSkyShow = false) {
      if (this.ziplineActive) {
        this.ziplineActive = false;
        if (K.Player && K.Player.rig) K.Player.rig.body.rotation.x = 0;
        if (K.Weapons) { K.Weapons.syncHeldMeshes(); K.Weapons.syncHUD(); }
      }
      if (this.rallyActive) {
        this.rallyActive = false;
        if (this.rallyRingMesh) this.rallyRingMesh.visible = false;
        if (K.Map) K.Map.clearWaypoint();
      }
      if (clearSkyShow) {
        this.droneShowActive = false;
        if (this.droneMesh) this.droneMesh.visible = false;
        for (let i = this.fireworkRockets.length - 1; i >= 0; i--) {
          if (this.root && this.fireworkRockets[i].mesh) this.root.remove(this.fireworkRockets[i].mesh);
        }
        this.fireworkRockets = [];
        for (let i = this.fireworkSparks.length - 1; i >= 0; i--) {
          if (this.root && this.fireworkSparks[i].mesh) this.root.remove(this.fireworkSparks[i].mesh);
        }
        this.fireworkSparks = [];
      }
    },

    update(dt, t, isNight) {
      if (!this.built || !(K.World && K.World.isDubai())) return;

      // 1. Spin all 6 electric rotors on Flyable Dubai eVTOL Sky-Taxis!
      for (let i = 0; i < this.evtolList.length; i++) {
        const ev = this.evtolList[i];
        const spinning = (K.Player.currentVehicle === ev) || ev.position.y > 0.6;
        const rSpd = spinning ? 26.0 : 2.2;
        if (ev.evtolRotors) {
          for (let r = 0; r < ev.evtolRotors.length; r++) {
            ev.evtolRotors[r].rotation.y += dt * rSpd * (r % 2 === 0 ? 1 : -1);
          }
        }
      }

      // 2. Auto-enable Dubai Sky Drone Show at Night when player is near Downtown!
      const dDowntown = Math.hypot(K.Player.position.x - 60, K.Player.position.z - 20);
      if (isNight && !this.droneShowActive && dDowntown < 210) {
        this.triggerSkyDroneShow(true);
      }

      // 3. Animate 64-Drone Instanced Sky Light Show & Fireworks!
      if (this.droneShowActive && this.droneMesh) {
        this.droneShowTimer -= dt;
        const fIdx = Math.floor((36 - Math.max(0, this.droneShowTimer)) / 7.5 + this.droneFormIdx) % this.droneFormations.length;
        const targetForm = this.droneFormations[fIdx].pts;
        const rotAng = t * 0.35;
        const cR = Math.cos(rotAng), sR = Math.sin(rotAng);
        const colTmp = new THREE.Color();

        for (let i = 0; i < DRONE_COUNT; i++) {
          const tp = targetForm[i];
          const tx = DRONE_CENTER.x + tp.x * cR - tp.z * sR;
          const ty = DRONE_CENTER.y + tp.y + Math.sin(t * 2.2 + i * 0.2) * 0.45;
          const tz = DRONE_CENTER.z + tp.x * sR + tp.z * cR;
          const cur = this.dronePos[i];
          cur.x += (tx - cur.x) * Math.min(1, dt * 2.6);
          cur.y += (ty - cur.y) * Math.min(1, dt * 2.6);
          cur.z += (tz - cur.z) * Math.min(1, dt * 2.6);
          this.droneDummy.position.copy(cur);
          const sc = 0.85 + Math.sin(t * 6 + i) * 0.25;
          this.droneDummy.scale.setScalar(sc);
          this.droneDummy.updateMatrix();
          this.droneMesh.setMatrixAt(i, this.droneDummy.matrix);
          colTmp.setHex(tp.col);
          this.droneMesh.setColorAt(i, colTmp);
        }
        this.droneMesh.instanceMatrix.needsUpdate = true;
        if (this.droneMesh.instanceColor) this.droneMesh.instanceColor.needsUpdate = true;

        // Periodic Fireworks Rockets over Burj Lake during the show!
        this.fwSpawnTimer -= dt;
        if (this.fwSpawnTimer <= 0 && dDowntown < 260) {
          this.fwSpawnTimer = 2.2 + Math.random() * 1.6;
          this.launchFireworkRocket();
        }
        if (this.droneShowTimer <= 0 && !isNight) {
          this.droneShowActive = false;
          this.droneMesh.visible = false;
        }
      }

      // Update Rising Firework Rockets & Gravity Sparks
      for (let i = this.fireworkRockets.length - 1; i >= 0; i--) {
        const rk = this.fireworkRockets[i];
        rk.pos.y += rk.vy * dt;
        rk.mesh.position.copy(rk.pos);
        if (rk.pos.y >= rk.burstY) {
          this.burstFirework(rk.pos, rk.col);
          this.root.remove(rk.mesh);
          this.fireworkRockets.splice(i, 1);
        }
      }
      for (let i = this.fireworkSparks.length - 1; i >= 0; i--) {
        const sp = this.fireworkSparks[i];
        sp.life -= dt;
        sp.vel.y -= 9.8 * dt;
        sp.vel.multiplyScalar(Math.pow(0.45, dt));
        sp.pos.addScaledVector(sp.vel, dt);
        sp.mesh.position.copy(sp.pos);
        sp.mesh.scale.setScalar(Math.max(0.15, sp.life * 0.8));
        if (sp.life <= 0) {
          this.root.remove(sp.mesh);
          this.fireworkSparks.splice(i, 1);
        }
      }

      // 4. Animate XLine Dubai Marina Zipline Ride Physics!
      if (this.ziplineActive) {
        this.ziplineT += dt / 5.4;
        const p = ZIP_START.clone().lerp(ZIP_END, Math.min(1, this.ziplineT));
        // Slight realistic catenary cable sag in the middle!
        p.y -= Math.sin(Math.min(1, this.ziplineT) * Math.PI) * 1.85;
        K.Player.position.copy(p);
        K.Player.vel.set(0, 0, 0); K.Player.vy = 0;
        K.Player.rotationY = Math.atan2(ZIP_END.x - ZIP_START.x, ZIP_END.z - ZIP_START.z);
        if (K.Player.rig) {
          K.Player.rig.root.position.copy(p);
          K.Player.rig.root.rotation.y = K.Player.rotationY;
          K.Player.rig.leftArm.shoulder.rotation.set(-2.9, 0, 0.18);
          K.Player.rig.rightArm.shoulder.rotation.set(-2.9, 0, -0.18);
          K.Player.rig.body.rotation.x = 0.22;
        }
        if (this.ziplineT >= 1.0) {
          this.ziplineActive = false;
          if (K.Player.rig) K.Player.rig.body.rotation.x = 0;
          K.Player.position.set(ZIP_END.x, 0.15, ZIP_END.z);
          K.Player.isGrounded = true;
          if (K.Weapons) { K.Weapons.syncHeldMeshes(); K.Weapons.syncHUD(); }
          K.Player.cash += 350;
          if (K.AudioFX) K.AudioFX.missionComplete();
          if (K.UI) {
            K.UI.saveGame();
            K.UI.triggerStuntBonus('XLINE MARINA ZIPLINE', 350, '78 km/h Over Dubai Marina');
          }
        }
      }

      // 5. Al Qudra Desert Camp Campfire Flicker & 6-Ring Dune Rally Progress!
      if (this.campFlame) {
        this.campFlame.scale.set(0.9 + Math.sin(t * 14) * 0.15, 0.85 + Math.cos(t * 18) * 0.25, 0.9 + Math.sin(t * 12) * 0.15);
      }
      if (this.rallyActive && this.rallyRingMesh) {
        this.rallyRingMesh.rotation.y = t * 2.2;
        this.rallyTimer -= dt;
        const pt = RALLY_RINGS[this.rallyIdx];
        const dRing = Math.hypot(K.Player.position.x - pt.x, K.Player.position.z - pt.z);
        if (dRing < 7.8) {
          this.rallyIdx++;
          if (K.AudioFX) K.AudioFX.cash();
          if (this.rallyIdx >= RALLY_RINGS.length) {
            this.rallyActive = false;
            this.rallyRingMesh.visible = false;
            if (K.Map) K.Map.clearWaypoint();
            K.Player.cash += 650;
            if (K.AudioFX) K.AudioFX.missionComplete();
            if (K.UI) {
              K.UI.saveGame();
              K.UI.triggerStuntBonus('AL QUDRA DUNE CHAMPION', 650, 'Desert Safari Rally Completed!');
            }
          } else {
            this.placeRallyRing();
            if (K.UI) K.UI.showToast(`Desert Ring ${this.rallyIdx}/${RALLY_RINGS.length} cleared! Keep pushing!`);
          }
        } else if (this.rallyTimer <= 0) {
          this.rallyActive = false;
          this.rallyRingMesh.visible = false;
          if (K.UI) K.UI.showToast('Desert Rally time expired — return to Al Qudra Camp to retry!');
        }
      }

      // 6. Sheikh Zayed Road Supercar Speed-Trap Radar Detection!
      const cv = K.Player.currentVehicle;
      for (let i = 0; i < SPEED_TRAPS.length; i++) {
        const tr = SPEED_TRAPS[i];
        if (tr.cd > 0) { tr.cd -= dt; continue; }
        if (cv && !cv.isHelicopter && !cv.isTrain) {
          const dx = Math.abs(cv.position.x - tr.x);
          const dz = Math.abs(cv.position.z - tr.z);
          const kmh = Math.round(K.Player.speed * 3.6);
          if (dx < 14 && dz < 5.5 && kmh >= 150) {
            tr.cd = 9.0;
            const isRecord = kmh > this.bestSpeedKmh;
            if (isRecord) this.bestSpeedKmh = kmh;
            const bonus = kmh >= 240 ? 600 : kmh >= 195 ? 300 : 120;
            K.Player.cash += bonus;
            if (K.AudioFX) K.AudioFX.cash();
            if (K.UI) {
              K.UI.saveGame();
              K.UI.triggerStuntBonus(`SZR TRAP · ${kmh} KM/H`, bonus, isRecord ? 'NEW DUBAI SPEED RECORD!' : tr.name);
            }
          }
        }
      }

      // 7. Burj Al Arab 66m Cantilevered Helipad Precision Touchdown Challenge!
      if (this.baaHelipadAwardedCd > 0) this.baaHelipadAwardedCd -= dt;
      if (cv && cv.isHelicopter && this.baaHelipadAwardedCd <= 0) {
        const dPad = Math.hypot(cv.position.x - (-295 + 8.8), cv.position.z - (-185));
        if (dPad < 6.8 && Math.abs(cv.position.y - 66.0) < 1.2 && K.Player.speed < 2.8) {
          this.baaHelipadAwardedCd = 45.0;
          K.Player.cash += 600;
          if (K.AudioFX) K.AudioFX.missionComplete();
          if (K.UI) {
            K.UI.saveGame();
            K.UI.triggerStuntBonus('BURJ AL ARAB HELIPAD', 600, '7-Star Precision Touchdown!');
          }
        }
      }

      // 8. Soaring Arabian Golden Falcon Flight Cycle!
      if (this.falcon) {
        this.falcon.angle += dt * 0.28;
        const cx = K.Player.position.x > 260 ? CAMP_X : 72;
        const cz = K.Player.position.x > 260 ? CAMP_Z : 16;
        const rad = 34;
        const fx = cx + Math.cos(this.falcon.angle) * rad;
        const fz = cz + Math.sin(this.falcon.angle) * rad;
        const fy = 36 + Math.sin(t * 0.9) * 5;
        this.falcon.group.position.set(fx, fy, fz);
        this.falcon.group.rotation.y = -this.falcon.angle;
        const flap = Math.sin(t * 6.5) * 0.42;
        this.falcon.wingL.rotation.z = flap;
        this.falcon.wingR.rotation.z = -flap;
      }

      // 9. Occasional Friendly Emirati Ambient Speech Bubbles near Player!
      this.chatterCd -= dt;
      if (this.chatterCd <= 0 && K.Dubai && K.Dubai.citizens) {
        this.chatterCd = 7.5 + Math.random() * 5.0;
        for (let i = 0; i < K.Dubai.citizens.length; i++) {
          const c = K.Dubai.citizens[i];
          if (!c.isEmirati || c.isDead || c.knockdownTimer > 0) continue;
          const d = Math.hypot(c.pos.x - K.Player.position.x, c.pos.z - K.Player.position.z);
          if (d < 15 && !c.speechSprite) {
            const sp = K.Textures.createSpeechSprite(EMIRATI_CHATTER[Math.floor(Math.random() * EMIRATI_CHATTER.length)], {
              speaker: 'DUBAI LOCAL',
              bg: '#FFF7E4',
              accent: '#FACC15'
            });
            sp.scale.set(3.45, 0.96, 1); sp.position.set(0, 2.52, 0);
            c.rig.root.add(sp); c.speechSprite = sp; c.speechTimer = 3.8;
            break;
          }
        }
      }
      if (K.Dubai && K.Dubai.citizens) {
        for (let i = 0; i < K.Dubai.citizens.length; i++) {
          const c = K.Dubai.citizens[i];
          if (c.speechTimer > 0) {
            c.speechTimer -= dt;
            if (c.speechTimer <= 0 && c.speechSprite) {
              if (K.Perf) K.Perf.disposeObject(c.speechSprite); else c.rig.root.remove(c.speechSprite);
              c.speechSprite = null;
            }
          }
        }
      }
    }
  };

  K.DubaiLife = DubaiLife;
  K.DubaiLife.buildEvtolSkyTaxiMesh = buildEvtolSkyTaxiMesh;
  K.DubaiLife.buildEmiratiManRig = buildEmiratiManRig;
  K.DubaiLife.buildEmiratiWomanRig = buildEmiratiWomanRig;
})(window.KALUPUR);
