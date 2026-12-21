window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const ZYRAC_SLIDES = [
    {
      kicker: 'AHMEDABAD SOFTWARE ENGINEERING STUDIO · BY FAIZ',
      title: 'ZYRAC',
      sub: 'CUSTOM WEBSITES · MOBILE APPS · SAAS · AI',
      footer: 'zyrac.in  ·  @zyrac__  ·  HANDCRAFTED CODE',
      bg1: '#111113', bg2: '#1C1917', accent: '#E85D04', highlight: '#FF7B29', lightCard: false
    },
    {
      kicker: 'NEW IN AHMEDABAD · CLASS 5 TO 12 STUDENTS',
      title: 'AI LAB BY ZYRAC',
      sub: 'PRACTICAL AI TOOLS & SMART STUDY WORKFLOWS',
      footer: 'IN-PERSON COACHING BY FAIZ  ·  zyrac.in',
      bg1: '#FFFFFF', bg2: '#FFF7ED', accent: '#E85D04', highlight: '#111113', lightCard: true
    },
    {
      kicker: 'NO TEMPLATES. NO WIX. 100% BESPOKE ENGINEERING.',
      title: 'BUILT BY ZYRAC',
      sub: 'WEBSITES · iOS & ANDROID · DESKTOP · AI AUTOMATIONS',
      footer: 'DM @zyrac__  ·  zyrac.in  ·  AHMEDABAD ↔ DUBAI',
      bg1: '#111113', bg2: '#23140B', accent: '#E85D04', highlight: '#FFFFFF', lightCard: false
    },
    {
      kicker: 'GROWING LOCAL BUSINESSES · AHMEDABAD TO DUBAI',
      title: 'ZYRAC GLOBAL',
      sub: 'STOREFRONTS · DASHBOARDS · WHATSAPP AUTOMATION',
      footer: 'FOUNDED BY FAIZ  ·  zyrac.in  ·  @zyrac__',
      bg1: '#141416', bg2: '#1F1612', accent: '#E85D04', highlight: '#FF7B29', lightCard: false
    }
  ];

  // 5 Unlockable Custom ZYRAC Edition GT Car Liveries (Signature Black & Orange is Default!)
  const ZYRAC_LIVERIES = [
    { id: 'zyrac_signature', name: 'ZYRAC Signature Black & Orange', reqClients: 0, bodyHex: 0x111113, glowHex: 0xE85D04, textCol: '#E85D04' },
    { id: 'zyrac_blaze', name: 'ZYRAC Blaze Orange Edition', reqClients: 1, bodyHex: 0xE85D04, glowHex: 0xFFFFFF, textCol: '#FF7B29' },
    { id: 'zyrac_arctic', name: 'ZYRAC Pure White & Orange', reqClients: 2, bodyHex: 0xF8FAFC, glowHex: 0xE85D04, textCol: '#FFFFFF' },
    { id: 'zyrac_titanium', name: 'Carbon Graphite Stealth', reqClients: 3, bodyHex: 0x27272A, glowHex: 0xFF7B29, textCol: '#FF7B29' },
    { id: 'founder_gold', name: '24K Founder Gold & Obsidian', reqClients: 5, bodyHex: 0xE29B47, glowHex: 0xE85D04, textCol: '#FACC15' }
  ];

  // Ahmedabad Shop-Owner Walk-In Client Briefs!
  const WALKIN_CLIENTS = [
    { name: 'Saniya (Studio55)', brief: 'Need custom fashion storefront + inventory dashboard!', skin: '#f1c27d', shirt: '#EC4899', pants: '#1E2430' },
    { name: 'Gargi (Chubbys Desserts)', brief: 'Need custom dessert ordering site with WhatsApp alerts!', skin: '#f1c27d', shirt: '#F97316', pants: '#1F2937' },
    { name: 'Kaushal (Tail Space Cafe)', brief: 'Need pet cafe table booking & QR menu web app!', skin: '#d99b66', shirt: '#10B981', pants: '#111827' },
    { name: 'Harshadbhai (Tankshal Cloth)', brief: 'Need B2B wholesale saree catalog & invoice portal!', skin: '#b57445', shirt: '#0284C7', pants: '#1E293B' },
    { name: 'Raju Kaka (Chai Express)', brief: 'Need live Kalupur chai delivery app with order tracker!', skin: '#b57445', shirt: '#E29B47', pants: '#1E293B' },
    { name: 'Parent (AI Lab Inquiry)', brief: 'Enroll my Class 9 student into AI Lab by ZYRAC!', skin: '#d99b66', shirt: '#6366F1', pants: '#0F172A' }
  ];

  function drawZyracLogoMark(ctx, cx, cy, size, mode = 'card') {
    if (K.Textures && K.Textures.drawZyracLogo) {
      K.Textures.drawZyracLogo(ctx, cx, cy, size, { mode });
    }
  }

  function createZyracBillboardTexture(slide) {
    return K.Textures.makeCanvasTexture(1024, 384, (ctx, W, H) => {
      const isLight = !!slide.lightCard;
      const grd = ctx.createLinearGradient(0, 0, W, H);
      grd.addColorStop(0, slide.bg1);
      grd.addColorStop(1, slide.bg2);
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = isLight ? 'rgba(17, 17, 19, 0.06)' : 'rgba(232, 93, 4, 0.10)';
      ctx.lineWidth = 1.5;
      for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      ctx.strokeStyle = '#E85D04';
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, W - 20, H - 20);
      ctx.fillStyle = '#E85D04';
      ctx.fillRect(10, 10, 18, H - 20);

      drawZyracLogoMark(ctx, 144, H * 0.5, 176, isLight ? 'light' : 'card');

      const tx = 266;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = isLight ? '#E85D04' : '#FF7B29';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(slide.kicker, tx, 78);

      ctx.fillStyle = isLight ? '#111113' : '#FFFFFF';
      ctx.font = '700 92px "Space Grotesk", sans-serif';
      ctx.fillText(slide.title, tx, 174);

      ctx.fillStyle = isLight ? '#3F3F46' : '#E4E4E7';
      ctx.font = '600 28px Inter, sans-serif';
      ctx.fillText(slide.sub, tx, 258);

      ctx.fillStyle = isLight ? '#111113' : '#E85D04';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(tx, 298, W - tx - 44, 48, 10);
      else ctx.rect(tx, 298, W - tx - 44, 48);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(slide.footer, tx + 22, 323);
    });
  }

  function createZyracKioskTexture(variantIdx) {
    const isLight = variantIdx % 2 === 1;
    return K.Textures.makeCanvasTexture(256, 512, (ctx, W, H) => {
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, isLight ? '#FFFFFF' : '#111113');
      grd.addColorStop(1, isLight ? '#FFF7ED' : '#1F1510');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#E85D04';
      ctx.lineWidth = 7;
      ctx.strokeRect(8, 8, W - 16, H - 16);
      drawZyracLogoMark(ctx, W / 2, 118, 122, isLight ? 'light' : 'card');

      ctx.textAlign = 'center';
      ctx.fillStyle = isLight ? '#111113' : '#FFFFFF';
      ctx.font = '700 44px "Space Grotesk", sans-serif';
      ctx.fillText(isLight ? 'AI LAB' : 'ZYRAC', W / 2, 232);
      ctx.fillStyle = '#E85D04';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText(isLight ? 'BY ZYRAC · FAIZ' : 'SOFTWARE BY FAIZ', W / 2, 276);
      ctx.fillStyle = isLight ? '#3F3F46' : '#E4E4E7';
      ctx.font = '600 17px Inter, sans-serif';
      ctx.fillText(isLight ? 'CLASS 5–12 AI' : 'WEBSITES & APPS', W / 2, 336);
      ctx.fillText(isLight ? 'STUDY WORKFLOWS' : 'SAAS & AI TOOLS', W / 2, 366);
      ctx.fillText('AHMEDABAD · DUBAI', W / 2, 396);
      ctx.fillStyle = '#E85D04';
      ctx.fillRect(36, 434, W - 72, 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText('zyrac.in', W / 2, 456);
    });
  }

  function createPoleBannerTexture(isLab) {
    return K.Textures.makeCanvasTexture(128, 384, (ctx, W, H) => {
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, isLab ? '#FFFFFF' : '#111113');
      grd.addColorStop(1, isLab ? '#FFF7ED' : '#23130A');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#E85D04';
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, W - 10, H - 10);
      drawZyracLogoMark(ctx, W / 2, 76, 76, isLab ? 'light' : 'card');
      ctx.textAlign = 'center';
      ctx.fillStyle = isLab ? '#111113' : '#FFFFFF';
      ctx.font = '700 26px "Space Grotesk", sans-serif';
      ctx.fillText(isLab ? 'AI LAB' : 'ZYRAC', W / 2, 164);
      ctx.fillStyle = '#E85D04';
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.fillText(isLab ? 'CLASS 5–12' : 'BY FAIZ', W / 2, 198);
      ctx.fillStyle = isLab ? '#3F3F46' : '#E4E4E7';
      ctx.font = '600 14px Inter, sans-serif';
      ctx.fillText(isLab ? 'AI TOOLS' : 'WEBSITES', W / 2, 246);
      ctx.fillText(isLab ? 'COACHING' : 'APPS · AI', W / 2, 272);
      ctx.fillStyle = '#E85D04';
      ctx.fillRect(14, 320, W - 28, 34);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.fillText('zyrac.in', W / 2, 338);
    });
  }

  function createCodeMonitorTexture(label, accent) {
    return K.Textures.makeCanvasTexture(256, 144, (ctx, W, H) => {
      ctx.fillStyle = '#0B1120'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#1E293B'; ctx.fillRect(0, 0, W, 22);
      ctx.fillStyle = accent; ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillText(label, 10, 15);
      const cols = ['#38BDF8', '#4ADE80', '#FACC15', '#F472B6', '#CBD5E1'];
      for (let y = 34; y < H - 10; y += 14) {
        const ind = (y % 28 === 0) ? 14 : 26;
        ctx.fillStyle = cols[(y / 14) % cols.length];
        ctx.fillRect(ind, y, 50 + ((y * 37) % 130), 6);
      }
    });
  }

  const Zyrac = {
    scene: null,
    hqPos: new THREE.Vector3(24, 0, -40),
    interactPos: new THREE.Vector3(26.5, 0, -37.2), // Inside ZYRAC Studio Founder Desk
    elevatorPos: new THREE.Vector3(29.8, 0, -35.6), // Inside SE corner -> Rooftop Helipad!
    roofElevatorPos: new THREE.Vector3(29.8, 14.48, -35.6),
    slideTextures: [],
    screenMaterials: [],
    ledBorders: [],
    rotEmblem: null,
    holoRing: null,
    hqRing: null,
    doorLeft: null,
    doorRight: null,
    doorOpenAmt: 0,
    helipadLights: [],
    zyracCar: null,
    zyracCarBodyMat: null,
    zyracCarGlowMat: null,
    airship: null,
    riverYacht: null,
    deliveryDrones: [],

    // Studio Progression & Walk-In Shop-Owner Client System!
    clientsServed: 0,
    activeLiveryIdx: 0,
    walkinClient: null,
    walkinRespawnTimer: 2.0,
    clientCursor: 0,

    slideIndex: 0,
    slideTimer: 0,
    sprintCooldown: 0,

    initProfile(profile) {
      this.clientsServed = (profile && typeof profile.zyracClients === 'number') ? profile.zyracClients : 0;
      this.activeLiveryIdx = (profile && typeof profile.zyracLiveryIdx === 'number') ? profile.zyracLiveryIdx : 0;
      this.applyCarLivery(this.activeLiveryIdx, true);
    },

    build(scene) {
      this.scene = scene;
      this.slideTextures = ZYRAC_SLIDES.map((s) => createZyracBillboardTexture(s));
      this.screenMaterials = [];
      this.ledBorders = [];
      this.deliveryDrones = [];
      this.helipadLights = [];
      this.slideIndex = 0;
      this.slideTimer = 0;
      this.sprintCooldown = 0;
      this.doorOpenAmt = 0;
      this.walkinClient = null;
      this.walkinRespawnTimer = 1.5;

      this.buildWalkableZyracHQ(scene, this.hqPos.x, this.hqPos.z);
      this.buildCityBillboards(scene);
      this.buildGandhiRoadGantry(scene, 16, 127);
      this.buildDigitalKiosks(scene);
      this.buildStreetBanners(scene);
      this.buildZyracAirship(scene);
      this.buildZyracRiverYacht(scene);
      this.buildDeliveryDrones(scene);
      this.spawnZyracEditionCar(scene, 11, -44);
    },

    // =====================================================================
    // 1. WALKABLE ZYRAC HQ & AI LAB INTERIOR + ROOFTOP HELIPAD (x: 24, z: -40)
    // =====================================================================
    buildWalkableZyracHQ(scene, x, z) {
      const T = K.Textures;
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const darkMetal = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.26, metalness: 0.76 });
      const wallInterior = new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.52, metalness: 0.22 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.08, metalness: 0.82, transparent: true, opacity: 0.24 });
      const cyanGlow = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      const warmWood = new THREE.MeshStandardMaterial({ color: 0x9A6B42, roughness: 0.65 });

      // Sleek Polished Dark-Slate Studio Floor inside HQ (16 x 12)
      const floorTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#141416'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(232, 93, 4, 0.18)'; ctx.lineWidth = 2;
        for (let i = 0; i < W; i += 32) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke();
        }
      });
      floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
      const floor = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.24, 12.2), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.25, metalness: 0.35 }));
      floor.position.y = 0.06; floor.receiveShadow = true; g.add(floor);

      // GROUND FLOOR HOLLOW WALKABLE WALLS (Height 5.2m) — Wide 4.4m Open West Glass Entrance!
      const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 12.0), wallInterior);
      eastWall.position.set(7.78, 2.6, 0); eastWall.castShadow = true; g.add(eastWall);
      const northWall = new THREE.Mesh(new THREE.BoxGeometry(16.0, 5.2, 0.45), wallInterior);
      northWall.position.set(0, 2.6, -5.78); northWall.castShadow = true; g.add(northWall);
      const southWall = new THREE.Mesh(new THREE.BoxGeometry(16.0, 5.2, 0.45), wallInterior);
      southWall.position.set(0, 2.6, 5.78); southWall.castShadow = true; g.add(southWall);

      // West Front Storefront: Left & Right Panoramic Glass Wings (z ∈ [-6, -2.2] & [2.2, 6])
      [-4.1, 4.1].forEach((wz) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 3.8), glassMat);
        panel.position.set(-7.88, 2.6, wz); g.add(panel);
      });
      const doorTransom = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.4, 4.6), darkMetal);
      doorTransom.position.set(-7.88, 4.5, 0); g.add(doorTransom);

      // Automatic Sliding Glass Doors!
      const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 3.7, 2.18), glassMat);
      doorL.position.set(-7.88, 1.9, -1.10);
      const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 3.7, 2.18), glassMat);
      doorR.position.set(-7.88, 1.9, 1.10);
      g.add(doorL, doorR);
      this.doorLeft = doorL;
      this.doorRight = doorR;

      // Ground Floor Bright Ceiling LED Strips
      [-3.2, 0, 3.2].forEach((cz) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.08, 0.25), new THREE.MeshBasicMaterial({ color: 0xE0F2FE }));
        strip.position.set(0, 5.12, cz); g.add(strip);
      });

      // === UPPER TOWER FLOORS (y: 5.2 -> 14.2m) ===
      const upperTex = T.makeCanvasTexture(512, 256, (ctx, W, H) => {
        ctx.fillStyle = '#111113'; ctx.fillRect(0, 0, W, H);
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 4; col++) {
            const wx = 20 + col * 122, wy = 24 + row * 114;
            ctx.fillStyle = '#221712'; ctx.fillRect(wx, wy, 102, 82);
            ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 2.5; ctx.strokeRect(wx, wy, 102, 82);
          }
        }
      });
      const upperBlock = new THREE.Mesh(new THREE.BoxGeometry(16, 9.0, 12), new THREE.MeshStandardMaterial({ map: upperTex, roughness: 0.28, metalness: 0.58 }));
      upperBlock.position.y = 9.7; upperBlock.castShadow = true; upperBlock.receiveShadow = true; g.add(upperBlock);

      // Entrance Canopy & Glowing Corner Columns
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 7.6), darkMetal);
      canopy.position.set(-9.4, 3.9, 0); canopy.castShadow = true; g.add(canopy);
      const canopyLed = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, 7.6), cyanGlow);
      canopyLed.position.set(-11.0, 3.9, 0); g.add(canopyLed);
      [[-8.06, -6.06], [8.06, -6.06], [-8.06, 6.06], [8.06, 6.06]].forEach(([cx, cz]) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 14.2, 0.18), cyanGlow);
        strip.position.set(cx, 7.1, cz); g.add(strip);
      });

      // === INTERIOR 1: GLOWING Z LOGO FEATURE WALL (East Back Wall inside HQ!) ===
      const featTex = T.makeCanvasTexture(512, 256, (ctx, W, H) => {
        const grd = ctx.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, '#111113'); grd.addColorStop(1, '#1E140E');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, W - 16, H - 16);
        drawZyracLogoMark(ctx, 118, H / 2, 148, 'card');
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 64px "Space Grotesk", sans-serif';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('ZYRAC', 214, 102);
        ctx.fillStyle = '#E85D04'; ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText('FOUNDED BY FAIZ · zyrac.in', 216, 154);
        ctx.fillStyle = '#E4E4E7'; ctx.font = '600 16px Inter, sans-serif';
        ctx.fillText('CUSTOM CODE · APPS · AI LAB', 216, 188);
      });
      const featWall = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.4), new THREE.MeshBasicMaterial({ map: featTex }));
      featWall.position.set(7.45, 2.7, -0.6); featWall.rotation.y = -Math.PI / 2; g.add(featWall);

      // === INTERIOR 2: FOUNDER'S DUAL-MONITOR DEV WORKSTATION (South-East Zone) ===
      const deskGrp = new THREE.Group();
      deskGrp.position.set(3.2, 0.18, 2.6);
      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.10, 3.4), warmWood);
      deskTop.position.y = 0.86; deskTop.castShadow = true; deskGrp.add(deskTop);
      [-1.4, 1.4].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.86, 0.10), darkMetal);
        leg.position.set(0, 0.43, lz); deskGrp.add(leg);
      });
      // Dual Glowing Curved Dev Monitors (VS Code + Live ZYRAC Preview!)
      const mon1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 1.18), new THREE.MeshBasicMaterial({ map: createCodeMonitorTexture('VS CODE · ZYRAC.IN', '#E85D04') }));
      mon1.position.set(0.25, 1.38, -0.65); mon1.rotation.y = 0.18;
      const mon2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 1.18), new THREE.MeshBasicMaterial({ map: createCodeMonitorTexture('AI AUTOMATION · LIVE', '#4ADE80') }));
      mon2.position.set(0.25, 1.38, 0.65); mon2.rotation.y = -0.18;
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.72), darkMetal);
      kb.position.set(-0.32, 0.93, 0);
      deskGrp.add(mon1, mon2, kb);
      g.add(deskGrp);

      // === INTERIOR 3: AI LAB BY ZYRAC CLASSROOM (North Wing inside HQ!) ===
      const labScreen = T.createZyracBrandedBoard('AI LAB BY ZYRAC · CLASS 5–12', 'PRACTICAL AI TOOLS & SMART STUDY', 7.8, 2.2, { invert: true });
      labScreen.position.set(-0.6, 2.8, -5.45); g.add(labScreen);

      [-3.2, -0.4, 2.4].forEach((dx, idx) => {
        const stDesk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.95), warmWood);
        stDesk.position.set(dx, 0.86, -3.4); g.add(stDesk);
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.82, 0.85), darkMetal); legL.position.set(dx - 0.75, 0.41, -3.4);
        const legR = legL.clone(); legR.position.x = dx + 0.75; g.add(legL, legR);
        // Open Glowing Student AI Laptop
        const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.36), darkMetal);
        lapBase.position.set(dx, 0.92, -3.35);
        const lapScr = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.03), new THREE.MeshBasicMaterial({ map: createCodeMonitorTexture(`AI LAB #0${idx + 1}`, '#FACC15') }));
        lapScr.position.set(dx, 1.09, -3.54); lapScr.rotation.x = -0.18;
        g.add(lapBase, lapScr);
      });

      // === INTERIOR 4: ROOFTOP HELIPAD ELEVATOR PAD (SE Corner inside HQ!) ===
      const elevPad = new THREE.Mesh(
        new THREE.RingGeometry(1.05, 1.48, 24),
        new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.90, side: THREE.DoubleSide })
      );
      elevPad.rotation.x = -Math.PI / 2; elevPad.position.set(5.8, 0.20, 4.4); g.add(elevPad);
      const elevSign = T.createZyracBrandedBoard('ROOFTOP HELIPAD LIFT', 'PRESS T → ZYRAC AIR-1 CHOPPER', 3.4, 0.85);
      elevSign.position.set(5.8, 2.35, 5.42); elevSign.rotation.y = Math.PI; g.add(elevSign);

      // Interactive Consultation Ring inside HQ!
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.4, 1.95, 28),
        new THREE.MeshBasicMaterial({ color: 0x4ADE80, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.set(0.5, 0.20, 2.4); g.add(ring);
      this.hqRing = ring;

      // === ROOFTOP DECK (y = 14.48m): ILLUMINATED ZYRAC HELIPAD ("H") + ELEVATOR DOWN! ===
      const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.52, 12.8), darkMetal);
      roofDeck.position.y = 14.22; roofDeck.receiveShadow = true; g.add(roofDeck);

      const heliTex = T.makeCanvasTexture(512, 512, (ctx, W, H) => {
        ctx.fillStyle = '#111113'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.arc(W / 2, H / 2, 215, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.setLineDash([26, 16]);
        ctx.beginPath(); ctx.arc(W / 2, H / 2, 185, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        drawZyracLogoMark(ctx, W / 2, H / 2 - 18, 220, 'dark');
        ctx.fillStyle = '#E85D04'; ctx.font = 'bold 32px "JetBrains Mono", monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('ZYRAC HELIPAD · AIR-1', W / 2, H - 56);
      });
      const helipadDisc = new THREE.Mesh(new THREE.CircleGeometry(5.3, 32), new THREE.MeshBasicMaterial({ map: heliTex }));
      helipadDisc.rotation.x = -Math.PI / 2; helipadDisc.position.set(-0.5, 14.50, 0); g.add(helipadDisc);

      // 8 Blinking ZYRAC Orange Perimeter Helipad Lights
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const lMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
        const l = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lMat);
        l.position.set(-0.5 + Math.cos(a) * 5.45, 14.58, Math.sin(a) * 5.45);
        g.add(l);
        this.helipadLights.push(lMat);
      }

      // Rooftop Return Elevator Pad (SE Corner)
      const roofElevPad = elevPad.clone();
      roofElevPad.position.set(5.8, 14.52, 4.4); g.add(roofElevPad);

      // Rotating 3D Glowing Z Monogram Mast shifted neatly to NE roof corner so Helipad is 100% clear!
      const emblemTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 12; ctx.strokeRect(6, 6, W - 12, H - 12);
        drawZyracLogoMark(ctx, W / 2, H / 2, 224, 'light');
      });
      const emblemBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), new THREE.MeshBasicMaterial({ map: emblemTex }));
      emblemBox.position.set(6.2, 18.2, -4.4); g.add(emblemBox);
      this.rotEmblem = emblemBox;

      const holoRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.2, 0.08, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.78 })
      );
      holoRing.position.set(6.2, 18.2, -4.4); holoRing.rotation.x = Math.PI / 2.6; g.add(holoRing);
      this.holoRing = holoRing;

      const skyBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 1.9, 44, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      skyBeam.position.set(6.2, 37, -4.4); g.add(skyBeam);

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 2.4, 10), darkMetal);
      pedestal.position.set(6.2, 15.6, -4.4); g.add(pedestal);

      // Exterior Fascia Signage (Official ZYRAC Black + Orange + White + Logo!)
      const frontBoard = T.createZyracBrandedBoard('ZYRAC STUDIO · WALK IN!', 'CUSTOM WEBSITES · AI LAB · HELIPAD', 11.4, 2.2);
      frontBoard.position.set(-8.15, 5.4, 0); frontBoard.rotation.y = -Math.PI / 2; g.add(frontBoard);
      const labBoard = T.createZyracBrandedBoard('AI LAB BY ZYRAC · CLASS 5–12', 'PRACTICAL AI COACHING · zyrac.in', 13.6, 2.2, { invert: true });
      labBoard.position.set(0, 5.4, 6.15); g.add(labBoard);

      scene.add(g);

      // HOLLOW PERIMETER COLLIDERS so Player & Clients walk right inside the West Glass Entrance!
      K.Physics.addStaticBox(x + 7.8, z, 0.8, 12.0);       // East Back Wall
      K.Physics.addStaticBox(x, z - 5.8, 16.0, 0.8);       // North Wall
      K.Physics.addStaticBox(x, z + 5.8, 16.0, 0.8);       // South Wall
      K.Physics.addStaticBox(x - 7.8, z - 4.1, 0.8, 3.8);  // West Front North Wing
      K.Physics.addStaticBox(x - 7.8, z + 4.1, 0.8, 3.8);  // West Front South Wing
      if (K.Physics.addVehicleOnlyBox) K.Physics.addVehicleOnlyBox(x - 7.8, z, 0.8, 4.6, 4.6); // Keep vehicles outside glass doors!
    },

    // Rooftop Helipad Surface Elevation Query!
    getRooftopInfo(x, z, currentY = 0) {
      if (currentY >= 12.0 && x >= this.hqPos.x - 8.5 && x <= this.hqPos.x + 8.5 && z >= this.hqPos.z - 6.5 && z <= this.hqPos.z + 6.5) {
        return { y: 14.48, slopeX: 0, slopeZ: 0, surface: 'zyrac_helipad' };
      }
      return null;
    },

    // =====================================================================
    // WALK-IN AHMEDABAD SHOP-OWNER CLIENT SYSTEM & CUSTOM GT LIVERIES!
    // =====================================================================
    spawnWalkinClient() {
      if (this.walkinClient) return;
      const data = WALKIN_CLIENTS[this.clientCursor % WALKIN_CLIENTS.length];
      this.clientCursor++;

      const rig = K.Characters.createRealisticHumanRig(data);
      const startPos = new THREE.Vector3(this.hqPos.x - 11.5, 0, this.hqPos.z);
      rig.root.position.copy(startPos);

      const badge = K.Textures.createSpeechSprite(data.brief, {
        speaker: data.name,
        bg: '#FFF7E4',
        accent: '#E85D04'
      });
      badge.scale.set(3.65, 0.98, 1);
      badge.position.set(0, 2.56, 0);
      rig.root.add(badge);

      this.scene.add(rig.root);
      this.walkinClient = {
        ...data,
        rig,
        pos: startPos,
        target: new THREE.Vector3(this.hqPos.x + 0.5, 0, this.hqPos.z + 2.4),
        state: 'entering', // entering -> waiting -> leaving
        walkCycle: 0
      };
    },

    getAgencyLevel() {
      return Math.min(5, 1 + Math.floor(this.clientsServed / 1));
    },

    getNextPayout() {
      const tiers = [450, 650, 900, 1200, 1600];
      return tiers[Math.min(tiers.length - 1, this.clientsServed)];
    },

    completeWalkinClient() {
      const payout = this.getNextPayout();
      const prevLv = this.getAgencyLevel();
      this.clientsServed++;
      const newLv = this.getAgencyLevel();

      K.Player.addCash(payout);
      K.AudioFX.missionComplete();

      // Check if a new custom ZYRAC Edition GT livery just unlocked!
      const unlockedLiv = ZYRAC_LIVERIES.find((l) => l.reqClients === this.clientsServed);
      let extraMsg = '';
      if (unlockedLiv) {
        const lIdx = ZYRAC_LIVERIES.indexOf(unlockedLiv);
        this.applyCarLivery(lIdx, true);
        extraMsg = ` + UNLOCKED Livery: ${unlockedLiv.name}!`;
      } else if (newLv > prevLv) {
        extraMsg = ` · Agency Lv.${newLv} (Higher payouts unlocked!)`;
      }

      if (this.walkinClient) {
        const cName = this.walkinClient.name;
        this.walkinClient.state = 'leaving';
        this.walkinClient.target.set(this.hqPos.x - 13.5, 0, this.hqPos.z);
        K.UI.showToast(`Shipped custom project for ${cName}! Earned +₹${payout}${extraMsg}`);
      } else {
        K.UI.showToast(`Shipped ZYRAC custom project! Earned +₹${payout}${extraMsg}`);
      }

      K.UI.saveGame();
      this.syncStudioModalUI();
    },

    applyCarLivery(idx, silent = false) {
      const liv = ZYRAC_LIVERIES[idx] || ZYRAC_LIVERIES[0];
      if (this.clientsServed < liv.reqClients) {
        if (!silent) K.UI.showToast(`Serve ${liv.reqClients} walk-in client(s) inside ZYRAC HQ to unlock ${liv.name}!`);
        return false;
      }
      this.activeLiveryIdx = idx;
      if (this.zyracCar) {
        this.zyracCar.color = liv.bodyHex;
        if (this.zyracCarBodyMat) this.zyracCarBodyMat.color.setHex(liv.bodyHex);
        if (this.zyracCarGlowMat) this.zyracCarGlowMat.color.setHex(liv.glowHex);
      }
      if (!silent) {
        K.AudioFX.cash();
        K.UI.saveGame();
        K.UI.showToast(`Applied ZYRAC GT Livery: ${liv.name}!`);
      }
      this.syncStudioModalUI();
      return true;
    },

    cycleCarLivery() {
      const unlocked = ZYRAC_LIVERIES.map((l, i) => ({ ...l, i })).filter((l) => this.clientsServed >= l.reqClients);
      if (unlocked.length <= 1) {
        K.UI.showToast('Walk inside ZYRAC HQ and press T to serve shop owners & unlock 4 exclusive GT liveries!');
        return;
      }
      const curPos = unlocked.findIndex((u) => u.i === this.activeLiveryIdx);
      const nxt = unlocked[(curPos + 1) % unlocked.length];
      this.applyCarLivery(nxt.i);
    },

    syncStudioModalUI() {
      const stEl = document.getElementById('zm-agency-stats');
      if (stEl) {
        const liv = ZYRAC_LIVERIES[this.activeLiveryIdx] || ZYRAC_LIVERIES[0];
        stEl.textContent = `Clients Shipped: ${this.clientsServed} · Next Payout: ₹${this.getNextPayout()} · Livery: ${liv.name}`;
      }
    },

    useRooftopElevator() {
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      const goingUp = K.Player.position.y < 7.0;
      const destY = goingUp ? 14.48 : 0.18;
      K.Player.position.set(this.hqPos.x + 4.8, destY, this.hqPos.z + 3.6);
      K.Player.vel.set(0, 0, 0);
      K.Player.vy = 0;
      if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);
      K.AudioFX.fountainChime();
      K.UI.showToast(goingUp
        ? 'Arrived on ZYRAC HQ Rooftop Helipad! Press E to fly ZYRAC Air-1 Chopper!'
        : 'Returned to ZYRAC Studio & AI Lab Ground Floor!');
    },

    isNearElevator(pos) {
      if (K.World && K.World.isDubai()) return false;
      const onGroundElev = pos.y < 3.0 && Math.hypot(pos.x - this.elevatorPos.x, pos.z - this.elevatorPos.z) < 3.2;
      const onRoofElev = pos.y > 12.0 && Math.hypot(pos.x - this.roofElevatorPos.x, pos.z - this.roofElevatorPos.z) < 3.5;
      return onGroundElev || onRoofElev;
    },

    isInsideStudio(pos) {
      if (K.World && K.World.isDubai()) return false;
      return pos.y < 4.5 && pos.x > this.hqPos.x - 8.2 && pos.x < this.hqPos.x + 8.2 && pos.z > this.hqPos.z - 6.0 && pos.z < this.hqPos.z + 6.0;
    },

    isNearHQ(pos) {
      if (K.World && K.World.isDubai()) return false;
      return this.isInsideStudio(pos) || Math.hypot(pos.x - (this.hqPos.x - 10), pos.z - this.hqPos.z) < 4.5;
    },

    runClientSprint() {
      if (this.sprintCooldown > 0) {
        K.UI.showToast(`ZYRAC Dev Team deploying next sprint in ${Math.ceil(this.sprintCooldown)}s!`);
        return;
      }
      this.sprintCooldown = 6;
      this.completeWalkinClient();
    },

    // =====================================================================
    // 2. BILLBOARDS, GANTRY, KIOSKS, STREET BANNERS, BLIMP, YACHT & DRONES
    // =====================================================================
    makeBillboardPanel(w, h, doubleSided = true) {
      const grp = new THREE.Group();
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x111113, metalness: 0.82, roughness: 0.24 });
      const ledMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      this.ledBorders.push(ledMat);

      const box = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h + 0.6, 0.45), frameMat);
      box.castShadow = true; grp.add(box);
      const topLed = new THREE.Mesh(new THREE.BoxGeometry(w + 0.72, 0.16, 0.52), ledMat);
      topLed.position.y = h / 2 + 0.32;
      const botLed = topLed.clone(); botLed.position.y = -h / 2 - 0.32;
      grp.add(topLed, botLed);

      const scrMat = new THREE.MeshBasicMaterial({ map: this.slideTextures[0] });
      this.screenMaterials.push(scrMat);
      const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), scrMat);
      front.position.z = 0.24; grp.add(front);
      if (doubleSided) {
        const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), scrMat);
        back.position.z = -0.24; back.rotation.y = Math.PI; grp.add(back);
      }
      return grp;
    },

    buildCityBillboards(scene) {
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.32 });
      const rooftops = [
        { x: 4, y: 14.0, z: -22, rotY: Math.PI + 0.35, w: 13.5, h: 5.0 },
        { x: 50, y: 16.0, z: -16, rotY: 0.15, w: 15.0, h: 5.4 },
        { x: 148, y: 14.0, z: 34, rotY: Math.PI / 2 - 0.12, w: 13.5, h: 5.0 },
        { x: -13, y: 12.0, z: 196, rotY: -Math.PI / 2, w: 14.5, h: 5.2 },
        { x: -16, y: 14.0, z: 48, rotY: Math.PI, w: 15.5, h: 5.6 }
      ];
      rooftops.forEach((rb) => {
        const g = new THREE.Group(); g.position.set(rb.x, rb.y, rb.z); g.rotation.y = rb.rotY;
        [-rb.w * 0.34, rb.w * 0.34].forEach((px) => {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.2, 8), steelMat);
          strut.position.set(px, 1.1, 0); g.add(strut);
        });
        const panel = this.makeBillboardPanel(rb.w, rb.h, true);
        panel.position.y = 2.0 + rb.h * 0.5; g.add(panel);
        scene.add(g);
      });

      const pylons = [
        { x: -226, z: 2, rotY: -Math.PI / 2 + 0.22, w: 14.0, h: 5.2, poleH: 7.5 },
        { x: -476, z: -4, rotY: Math.PI / 2 - 0.15, w: 14.0, h: 5.2, poleH: 7.5 },
        // Kankaria Lakefront Mega ZYRAC Pylon Billboard!
        { x: 204, z: 204, rotY: Math.PI / 4, w: 14.0, h: 5.2, poleH: 7.5 }
      ];
      pylons.forEach((py) => {
        const g = new THREE.Group(); g.position.set(py.x, 0, py.z); g.rotation.y = py.rotY;
        const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 2.0), steelMat); base.position.y = 0.45; g.add(base);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, py.poleH, 12), steelMat); pole.position.y = py.poleH * 0.5; g.add(pole);
        const panel = this.makeBillboardPanel(py.w, py.h, true); panel.position.y = py.poleH + py.h * 0.48; g.add(panel);
        scene.add(g); K.Physics.addStaticCircle(py.x, py.z, 1.0);
      });
    },

    buildGandhiRoadGantry(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI / 2 - 0.08;
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
      [-8.4, 8.4].forEach((px) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.40, 9.2, 10), steelMat);
        leg.position.set(px, 4.6, 0); g.add(leg);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.55, 0.55), steelMat); beam.position.set(0, 7.6, 0); g.add(beam);
      const panel = this.makeBillboardPanel(14.5, 3.6, true); panel.position.set(0, 9.6, 0); g.add(panel);
      scene.add(g);
    },

    buildDigitalKiosks(scene) {
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.78, roughness: 0.28 });
      const spots = [
        { x: -22, z: -62, rotY: 0.4 }, { x: -232, z: 34, rotY: -Math.PI / 2 },
        { x: -448, z: 36, rotY: Math.PI / 2 }, { x: -28, z: 120, rotY: 0 },
        { x: 158, z: 22, rotY: -Math.PI / 2 }, { x: 184, z: 298, rotY: -Math.PI / 2 }
      ];
      spots.forEach((sp, idx) => {
        const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = sp.rotY;
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.28, 0.55), frameMat); base.position.y = 0.14; g.add(base);
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.75, 0.28), frameMat); body.position.y = 1.65; g.add(body);
        const scrMat = new THREE.MeshBasicMaterial({ map: createZyracKioskTexture(idx) });
        const f = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 2.52), scrMat); f.position.set(0, 1.68, 0.15); g.add(f);
        const b = f.clone(); b.position.z = -0.15; b.rotation.y = Math.PI; g.add(b);
        scene.add(g); K.Physics.addStaticCircle(sp.x, sp.z, 0.65);
      });
    },

    buildStreetBanners(scene) {
      const matMain = new THREE.MeshBasicMaterial({ map: createPoleBannerTexture(false), side: THREE.DoubleSide });
      const matLab = new THREE.MeshBasicMaterial({ map: createPoleBannerTexture(true), side: THREE.DoubleSide });
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.3 });
      const bannerSpots = [
        { x: -24, z: -42, rotY: 0.6 }, { x: -66, z: -2, rotY: 0.5 }, { x: -124, z: 62, rotY: 0.4 },
        { x: 162, z: -12, rotY: 0 }, { x: 162, z: 72, rotY: 0 }, { x: 52, z: 114, rotY: Math.PI / 2 },
        { x: -58, z: 164, rotY: 0 }, { x: -234, z: -26, rotY: 0 }, { x: -234, z: 76, rotY: 0 }, { x: -470, z: 54, rotY: 0 }
      ];
      bannerSpots.forEach((sp, idx) => {
        const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = sp.rotY;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, 6.4, 8), poleMat); pole.position.y = 3.2; g.add(pole);
        const armTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.06), poleMat); armTop.position.set(0.62, 5.75, 0);
        const armBot = armTop.clone(); armBot.position.set(0.62, 3.05, 0); g.add(armTop, armBot);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.65), idx % 2 === 0 ? matMain : matLab); flag.position.set(0.62, 4.4, 0); g.add(flag);
        scene.add(g);
      });
    },

    buildZyracAirship(scene) {
      const g = new THREE.Group();
      const hullMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.24, metalness: 0.68 });
      const finMat = new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.32, metalness: 0.72 });
      const cyanMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      this.ledBorders.push(cyanMat);

      const body = new THREE.Mesh(new THREE.SphereGeometry(5.2, 24, 16), hullMat);
      body.scale.set(1.0, 0.88, 2.75); g.add(body);
      const eqRing = new THREE.Mesh(new THREE.TorusGeometry(5.25, 0.14, 8, 36), cyanMat);
      eqRing.scale.set(1.0, 2.65, 1.0); eqRing.rotation.x = Math.PI / 2; g.add(eqRing);
      const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 4.6), finMat); vFin.position.set(0, 0, -11.5);
      const hFin = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 4.6), finMat); hFin.position.set(0, 0, -11.5);
      const gondola = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 5.4), finMat); gondola.position.set(0, -5.0, 0.5);
      g.add(vFin, hFin, gondola);

      const props = [];
      [-1.8, 1.8].forEach((px) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.12), cyanMat);
        p.position.set(px, -4.8, -1.8); g.add(p); props.push(p);
      });
      const scrMat = new THREE.MeshBasicMaterial({ map: this.slideTextures[0] });
      this.screenMaterials.push(scrMat);
      const leftScreen = new THREE.Mesh(new THREE.PlaneGeometry(16.5, 5.6), scrMat);
      leftScreen.position.set(-5.32, 0, 0); leftScreen.rotation.y = -Math.PI / 2;
      const rightScreen = new THREE.Mesh(new THREE.PlaneGeometry(16.5, 5.6), scrMat);
      rightScreen.position.set(5.32, 0, 0); rightScreen.rotation.y = Math.PI / 2;
      g.add(leftScreen, rightScreen);
      const noseBeacon = K.Textures.createGlowSprite('#E85D04');
      noseBeacon.scale.set(6.5, 6.5, 1); noseBeacon.position.set(0, 0, 14.5); g.add(noseBeacon);

      g.position.set(-80, 48, -20);
      scene.add(g);
      this.airship = { group: g, props, angle: 0.4 };
    },

    buildZyracRiverYacht(scene) {
      const g = new THREE.Group();
      const hullMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.2, metalness: 0.72 });
      const cyanMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      this.ledBorders.push(cyanMat);
      [-1.4, 1.4].forEach((px) => {
        const pontoon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 9.5), hullMat);
        pontoon.position.set(px, 0.35, 0); g.add(pontoon);
      });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 8.6), hullMat); deck.position.y = 0.78;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.12, 8.7), cyanMat); trim.position.y = 0.82;
      const scrMat = new THREE.MeshBasicMaterial({ map: this.slideTextures[0] });
      this.screenMaterials.push(scrMat);
      const boardBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 7.6), hullMat); boardBack.position.y = 2.45;
      const sL = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.75), scrMat); sL.position.set(-0.18, 2.45, 0); sL.rotation.y = -Math.PI / 2;
      const sR = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.75), scrMat); sR.position.set(0.18, 2.45, 0); sR.rotation.y = Math.PI / 2;
      g.add(deck, trim, boardBack, sL, sR);
      g.position.set(-372, -1.9, 120);
      scene.add(g);
      this.riverYacht = { group: g, dir: -1, z: 120 };
    },

    buildDeliveryDrones(scene) {
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x111113, metalness: 0.78, roughness: 0.25 });
      const cyanMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      const pkgTex = K.Textures.makeCanvasTexture(128, 128, (ctx, W, H) => {
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
        drawZyracLogoMark(ctx, W / 2, H / 2, 110, 'light');
      });
      const pkgMat = new THREE.MeshBasicMaterial({ map: pkgTex });
      const routes = [
        { cx: -10, cz: -30, rx: 48, rz: 36, y: 12.5, spd: 0.42 },
        { cx: 274, cz: 312, rx: 68, rz: 68, y: 15.0, spd: -0.34 }, // Orbiting Kankaria Lake!
        { cx: -320, cz: 22, rx: 95, rz: 44, y: 16.0, spd: 0.30 }
      ];
      routes.forEach((rt, idx) => {
        const dg = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.9), darkMat);
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), pkgMat); box.position.y = -0.52;
        dg.add(body, box);
        const rotors = [];
        [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]].forEach(([rx, rz]) => {
          const r = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.08), cyanMat);
          r.position.set(rx, 0.16, rz); dg.add(r); rotors.push(r);
        });
        scene.add(dg);
        this.deliveryDrones.push({ group: dg, rotors, ...rt, phase: idx * 2.1 });
      });
    },

    spawnZyracEditionCar(scene, x, z) {
      const liv = ZYRAC_LIVERIES[this.activeLiveryIdx] || ZYRAC_LIVERIES[0];
      const vObj = K.Player.addVehicleSpec({
        type: 'Hypercar',
        label: 'ZYRAC Edition GT (by Faiz)',
        x, z,
        rotationY: -0.6,
        color: liv.bodyHex,
        maxSpeed: 46, accel: 39, mass: 1220,
        hullCircles: [{ x: 0, z: 1.45, r: 1.08 }, { x: 0, z: 0, r: 1.12 }, { x: 0, z: -1.45, r: 1.08 }],
        driverSeat: new THREE.Vector3(-0.46, 0.48, -0.05),
        catSeat: new THREE.Vector3(0.46, 0.56, 0.45),
        friendSeats: [new THREE.Vector3(0.46, 0.48, -0.05), new THREE.Vector3(0, 0.48, -0.85)]
      });

      // Capture main body material for live custom livery swapping!
      vObj.mesh.traverse((ch) => {
        if (ch.isMesh && ch.material && ch.material.color && ch.material.color.getHex() === liv.bodyHex && !this.zyracCarBodyMat) {
          this.zyracCarBodyMat = ch.material;
        }
      });

      const sideBadge = K.Textures.createZyracBrandedBoard('ZYRAC · zyrac.in', 'SOFTWARE BY FAIZ', 1.68, 0.36);
      sideBadge.position.set(1.05, 0.46, 0.05); sideBadge.rotation.y = Math.PI / 2;
      const sideBadgeL = sideBadge.clone();
      sideBadgeL.position.set(-1.05, 0.46, 0.05); sideBadgeL.rotation.y = -Math.PI / 2;

      const hoodTex = K.Textures.makeCanvasTexture(128, 128, (ctx, W, H) => {
        drawZyracLogoMark(ctx, W / 2, H / 2, 118, 'card');
      }, 'zyrac_gt_hood_emblem');
      const hoodEmblem = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64), new THREE.MeshBasicMaterial({ map: hoodTex, transparent: true }));
      hoodEmblem.rotation.x = -Math.PI / 2;
      hoodEmblem.position.set(0, 0.84, 1.25);

      const glowMat = new THREE.MeshBasicMaterial({ color: liv.glowHex, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
      this.zyracCarGlowMat = glowMat;
      const underGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.4), glowMat);
      underGlow.rotation.x = -Math.PI / 2; underGlow.position.y = 0.14;

      vObj.mesh.add(sideBadge, sideBadgeL, hoodEmblem, underGlow);
      this.zyracCar = vObj;
    },

    summonZyracCar() {
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      const yaw = K.Player.rotationY;
      const sx = K.Player.position.x + Math.sin(yaw) * 4.8;
      const sz = K.Player.position.z + Math.cos(yaw) * 4.8;
      const tmp = { x: sx, z: sz };
      K.Physics.resolveCircleWorld(tmp, 1.6, null, K.Player.position.y);
      const gi = K.Riverfront ? K.Riverfront.getGroundInfo(tmp.x, tmp.z, K.Player.position.y) : { y: 0.125 };
      const activeCity = K.World ? K.World.activeCity : 'ahmedabad';
      const activeRoot = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : this.scene;
      if (!this.zyracCar) {
        this.spawnZyracEditionCar(activeRoot, tmp.x, tmp.z);
      } else {
        if (this.zyracCar.mesh && activeRoot && this.zyracCar.mesh.parent !== activeRoot) {
          activeRoot.add(this.zyracCar.mesh);
        }
        this.zyracCar.city = activeCity;
        this.zyracCar.position.set(tmp.x, gi.y, tmp.z);
        this.zyracCar.vel.set(0, 0, 0);
        this.zyracCar.vy = 0;
        this.zyracCar.rotationY = yaw;
        if (K.Physics && K.Physics.repairVehicle) K.Physics.repairVehicle(this.zyracCar);
        else this.zyracCar.flatTires = false;
        if (this.zyracCar.mesh) {
          this.zyracCar.mesh.position.set(tmp.x, gi.y, tmp.z);
          this.zyracCar.mesh.rotation.set(0, yaw, 0, 'YXZ');
        }
      }
      K.UI.showToast('Summoned ZYRAC Edition GT (by Faiz)! Press E / RIDE to drive!');
    },

    cycleBillboardSlide() {
      this.slideIndex = (this.slideIndex + 1) % this.slideTextures.length;
      const tex = this.slideTextures[this.slideIndex];
      for (let i = 0; i < this.screenMaterials.length; i++) {
        this.screenMaterials[i].map = tex;
        this.screenMaterials[i].needsUpdate = true;
      }
      this.slideTimer = 0;
    },

    update(dt, t) {
      if (this.sprintCooldown > 0) this.sprintCooldown = Math.max(0, this.sprintCooldown - dt);

      // Automatic Sliding Glass Doors open smoothly whenever Player or a Walk-In Client approaches!
      const doorWorldX = this.hqPos.x - 7.9, doorWorldZ = this.hqPos.z;
      const playerNearDoor = K.Player.position.y < 3.5 && Math.hypot(K.Player.position.x - doorWorldX, K.Player.position.z - doorWorldZ) < 4.8;
      const clientNearDoor = this.walkinClient && Math.hypot(this.walkinClient.pos.x - doorWorldX, this.walkinClient.pos.z - doorWorldZ) < 4.5;
      const tgtOpen = (playerNearDoor || clientNearDoor) ? 1 : 0;
      this.doorOpenAmt += (tgtOpen - this.doorOpenAmt) * Math.min(1, dt * 8);
      if (this.doorLeft && this.doorRight) {
        this.doorLeft.position.z = -1.10 - this.doorOpenAmt * 1.85;
        this.doorRight.position.z = 1.10 + this.doorOpenAmt * 1.85;
      }

      // Walk-In Ahmedabad Shop-Owner Client AI Loop inside ZYRAC HQ!
      if (!this.walkinClient) {
        this.walkinRespawnTimer -= dt;
        if (this.walkinRespawnTimer <= 0) this.spawnWalkinClient();
      } else {
        const wc = this.walkinClient;
        const dx = wc.target.x - wc.pos.x, dz = wc.target.z - wc.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          const spd = 2.4;
          wc.pos.x += (dx / dist) * spd * dt;
          wc.pos.z += (dz / dist) * spd * dt;
          wc.rig.root.position.set(wc.pos.x, 0.16, wc.pos.z);
          wc.rig.root.rotation.y = Math.atan2(dx, dz);
          wc.walkCycle += dt * 6.5;
          if (K.Characters.applyRealisticGait) {
            K.Characters.applyRealisticGait(wc.rig, wc.walkCycle, spd, t, { blend: 1 });
          }
        } else {
          if (wc.state === 'entering') {
            wc.state = 'waiting';
            wc.rig.root.rotation.y = Math.PI / 2;
            if (K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(wc.rig, 0, 0, t, { blend: 0 });
          } else if (wc.state === 'leaving') {
            if (K.Perf) K.Perf.disposeObject(wc.rig.root); else this.scene.remove(wc.rig.root);
            this.walkinClient = null;
            this.walkinRespawnTimer = 4.0;
          }
        }
      }

      // Blinking ZYRAC Orange Perimeter Helipad Lights
      const pulseHeli = Math.sin(t * 5.0) > 0 ? 0xE85D04 : 0x5C2202;
      for (let i = 0; i < this.helipadLights.length; i++) this.helipadLights[i].color.setHex(pulseHeli);

      if (this.rotEmblem) {
        this.rotEmblem.rotation.y = t * 0.85;
        this.rotEmblem.position.y = 18.2 + Math.sin(t * 2.2) * 0.25;
      }
      if (this.holoRing) {
        this.holoRing.rotation.z = -t * 0.7;
        this.holoRing.rotation.y = t * 0.45;
      }
      if (this.hqRing) {
        this.hqRing.scale.setScalar(1 + Math.sin(t * 3.5) * 0.08);
      }

      if (this.airship) {
        this.airship.angle += dt * 0.068;
        const a = this.airship.angle;
        const nx = -40 + Math.cos(a) * 295;
        const nz = 80 + Math.sin(a) * 190;
        const ny = 52 + Math.sin(t * 0.7) * 2.2;
        const dx = nx - this.airship.group.position.x, dz = nz - this.airship.group.position.z;
        this.airship.group.position.set(nx, ny, nz);
        this.airship.group.rotation.y = Math.atan2(dx, dz);
        this.airship.props.forEach((p) => { p.rotation.z += dt * 26; });
      }

      if (this.riverYacht) {
        const ry = this.riverYacht;
        ry.z += ry.dir * 5.8 * dt;
        if (ry.z < -155) ry.dir = 1;
        if (ry.z > 195) ry.dir = -1;
        const waveY = K.Flood ? K.Flood.getWaveHeight(-372, ry.z) : -1.9;
        ry.group.position.set(-372, waveY - 0.12, ry.z);
        ry.group.rotation.y = ry.dir > 0 ? 0 : Math.PI;
        ry.group.rotation.z = Math.sin(t * 1.9) * 0.04;
      }

      for (let i = 0; i < this.deliveryDrones.length; i++) {
        const dr = this.deliveryDrones[i];
        const a = t * dr.spd + dr.phase;
        const nx = dr.cx + Math.cos(a) * dr.rx, nz = dr.cz + Math.sin(a) * dr.rz;
        const dx = nx - dr.group.position.x, dz = nz - dr.group.position.z;
        dr.group.position.set(nx, dr.y + Math.sin(t * 3 + i) * 0.45, nz);
        dr.group.rotation.y = Math.atan2(dx, dz);
        dr.rotors.forEach((r) => { r.rotation.y += dt * 38; });
      }

      this.slideTimer += dt;
      if (this.slideTimer >= 5.5) this.cycleBillboardSlide();

      const accentHex = ZYRAC_SLIDES[this.slideIndex].accent;
      for (let i = 0; i < this.ledBorders.length; i++) this.ledBorders[i].color.set(accentHex);
    },

    getLiveries() {
      return ZYRAC_LIVERIES;
    }
  };

  K.Zyrac = Zyrac;
})(window.KALUPUR);
