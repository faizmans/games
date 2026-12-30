window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Kankaria Lake Master Spatial Constants (South-East past Jhulta Minara)
  const LAKE_CX = 274;
  const LAKE_CZ = 312;
  const LAKE_R = 82;            // Circular Water Basin Radius (164m diameter!)
  const ISLAND_R = 23;          // Central Naginawadi Island Radius
  const PROM_R_OUT = 112;       // Outer Circular Lakefront Promenade Radius
  const TRACK_R = 94;           // Atal Express Mini-Train Loop Track Radius
  const LAKE_WATER_Y = -1.25;   // Shimmering Lake Water Elevation
  const LAKE_BED_Y = -3.80;

  // Go-Karting Arena Center (East of Kankaria Lake)
  const KART_CX = 408;
  const KART_CZ = 282;
  const KART_RX = 34;
  const KART_RZ = 46;

  // Balvatika Glass Observation Tower (South-West rim of Kankaria)
  const BALVATIKA_X = 166;
  const BALVATIKA_Z = 376;

  function buildAtalExpressMesh() {
    const grp = new THREE.Group();
    const redMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.3, metalness: 0.4 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.35, metalness: 0.35 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.35 });
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x16A34A, roughness: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, metalness: 0.82, roughness: 0.22 });

    // Vintage Joyride Steam-Style Mini Locomotive (front)
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 2.5, 14), redMat);
    boiler.rotation.x = Math.PI / 2; boiler.position.set(0, 1.05, 1.35); boiler.castShadow = true; grp.add(boiler);
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.85, 10), darkMat);
    chimney.position.set(0, 1.92, 2.05); grp.add(chimney);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.75, 1.65), yellowMat);
    cab.position.set(0, 1.25, -0.55); cab.castShadow = true; grp.add(cab);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.14, 1.95), redMat);
    roof.position.set(0, 2.2, -0.55); grp.add(roof);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.35, 0.35), goldMat);
    bumper.position.set(0, 0.45, 2.65); grp.add(bumper);

    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: 0xFEF08A }));
    hl.position.set(0, 1.12, 2.65); grp.add(hl);

    // 2 Open-Air Colorful Passenger Joyride Coaches trailing behind
    const coachMats = [blueMat, greenMat];
    [-4.2, -8.2].forEach((cz, idx) => {
      const c = new THREE.Group();
      c.position.z = cz;
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 3.2), coachMats[idx]);
      base.position.y = 0.65; base.castShadow = true; c.add(base);
      const cRoof = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.12, 3.4), yellowMat);
      cRoof.position.y = 2.08; cRoof.castShadow = true; c.add(cRoof);
      [[-0.8, -1.4], [0.8, -1.4], [-0.8, 1.4], [0.8, 1.4]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.15, 6), goldMat);
        post.position.set(px, 1.5, pz); c.add(post);
      });
      if (idx === 0) {
        const sign = K.Textures.createShopBoard('ATAL EXPRESS · KANKARIA', 'અટલ એક્સપ્રેસ · ZYRAC', '#0F172A', '#FACC15', 2.8, 0.46);
        sign.position.set(-0.90, 0.72, 0); sign.rotation.y = -Math.PI / 2; c.add(sign);
        const signR = sign.clone(); signR.position.x = 0.90; signR.rotation.y = Math.PI / 2; c.add(signR);
      }
      grp.add(c);
    });

    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 12),
      new THREE.MeshBasicMaterial({ color: 0xFEF9C3, transparent: true, opacity: 0.15, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.22, 8.8); beam.visible = false;
    grp.add(beam);

    grp.userData = { wheels: [], frontWheelPivots: [], headlights: [hl], brakeLights: [], lightBeams: [beam] };
    return grp;
  }

  function buildGoKartMesh(colorHex = 0x38BDF8) {
    const g = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.25, metalness: 0.65 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.8 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.85, roughness: 0.2 });
    const wheels = [], frontWheelPivots = [], headlights = [], brakeLights = [], lightBeams = [];

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.20, 2.05), frameMat);
    chassis.position.y = 0.24; chassis.castShadow = true; g.add(chassis);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.26, 0.68), frameMat);
    nose.position.set(0, 0.42, 0.72); nose.rotation.x = 0.18; nose.castShadow = true; g.add(nose);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.56), darkMat);
    seat.position.set(0, 0.46, -0.22); g.add(seat);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.06, 0.26), darkMat);
    wing.position.set(0, 0.68, -0.92); g.add(wing);
    const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), rimMat);
    steerCol.position.set(0, 0.58, 0.36); steerCol.rotation.x = -0.55; g.add(steerCol);

    [[-0.64, 0.68, true], [0.64, 0.68, true], [-0.66, -0.68, false], [0.66, -0.68, false]].forEach((wp) => {
      const piv = new THREE.Group(); piv.position.set(wp[0], 0.20, wp[1]);
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.18, 12), darkMat);
      tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.20, 8), rimMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim); piv.add(wg); g.add(piv);
      wheels.push(wg); if (wp[2]) frontWheelPivots.push(piv);
    });

    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: 0xFEF9C3 }));
    hl.position.set(0, 0.38, 1.06); g.add(hl); headlights.push(hl);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: 0x7F1D1D }));
    bl.position.set(0, 0.36, -1.04); g.add(bl); brakeLights.push(bl);

    g.userData = { wheels, frontWheelPivots, headlights, brakeLights, lightBeams };
    return g;
  }

  const Kankaria = {
    scene: null,
    waterMesh: null,
    waterGeo: null,
    waterBase: null,
    waterMat: null,
    atalTrain: null,
    trainAngle: Math.PI, // Starts near West Naginawadi Entrance Gate
    trainAngularVel: 0,
    fountainJets: [],
    lampHalos: [],
    towerLights: [],
    goKarts: [],
    kartRace: { active: false, lap: 0, cp: 0, timer: 0 },

    build(scene) {
      this.scene = scene;
      this.fountainJets = [];
      this.lampHalos = [];
      this.towerLights = [];
      this.goKarts = [];

      this.buildTerrainAndLake(scene);
      this.buildLinkRoadAndPromenade(scene);
      this.buildNaginawadiIslandAndBridge(scene);
      this.buildAtalExpressLoop(scene);
      this.buildBalvatikaGlassTower(scene);
      this.buildGoKartArena(scene);
    },

    buildTerrainAndLake(scene) {
      const T = K.Textures;

      // Clean Circular Ring Land Surrounding Kankaria Lake (Zero Z-fighting with sunken lake basin!)
      const landTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#2E342D'; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 1600; i++) {
          ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)';
          ctx.fillRect(Math.random() * W, Math.random() * H, 4, 4);
        }
      });
      landTex.wrapS = landTex.wrapT = THREE.RepeatWrapping;
      landTex.repeat.set(16, 16);

      // Exact Circular Lake Collar (R: 82..120m) Bridging the 164x164m Ground Cutout Corners with ZERO Overlap on Kalupur!
      const lakeParkRing = new THREE.Mesh(
        new THREE.RingGeometry(LAKE_R, 120, 56),
        new THREE.MeshStandardMaterial({ map: landTex, roughness: 0.92 })
      );
      lakeParkRing.rotation.x = -Math.PI / 2;
      lakeParkRing.position.set(LAKE_CX, 0.018, LAKE_CZ);
      lakeParkRing.receiveShadow = true;
      scene.add(lakeParkRing);

      // Heritage Sandstone Circular Retaining Wall around Kankaria Lake (34-sided polygon!)
      const stoneMat = new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#B5835A'), roughness: 0.84 });
      const wallCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(LAKE_R, LAKE_R, 4.1, 34, 1, true),
        new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#B5835A'), roughness: 0.84, side: THREE.BackSide })
      );
      wallCyl.position.set(LAKE_CX, -1.95, LAKE_CZ);
      scene.add(wallCyl);

      // Lakebed Disc
      const bed = new THREE.Mesh(
        new THREE.CircleGeometry(LAKE_R + 1, 34),
        new THREE.MeshStandardMaterial({ color: 0x0F2933, roughness: 0.96 })
      );
      bed.rotation.x = -Math.PI / 2;
      bed.position.set(LAKE_CX, LAKE_BED_Y, LAKE_CZ);
      scene.add(bed);

      // Animated Shimmering Kankaria Lake Water Surface
      const wGeo = new THREE.CircleGeometry(LAKE_R, 36);
      wGeo.rotateX(-Math.PI / 2);
      const wTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        const g = ctx.createRadialGradient(W / 2, H / 2, 16, W / 2, H / 2, W / 2);
        g.addColorStop(0, '#0E7490');
        g.addColorStop(0.65, '#0B5373');
        g.addColorStop(1, '#083344');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)'; ctx.lineWidth = 2;
        for (let i = 0; i < 36; i++) {
          ctx.beginPath();
          ctx.arc(W / 2, H / 2, 18 + i * 3.2, 0, Math.PI * 1.4);
          ctx.stroke();
        }
      });
      wTex.wrapS = wTex.wrapT = THREE.RepeatWrapping;
      wTex.repeat.set(4, 4);

      const wMat = new THREE.MeshStandardMaterial({
        map: wTex, color: 0x1A8FB0, roughness: 0.14, metalness: 0.56, transparent: true, opacity: 0.88
      });
      const wMesh = new THREE.Mesh(wGeo, wMat);
      wMesh.position.set(LAKE_CX, LAKE_WATER_Y, LAKE_CZ);
      wMesh.receiveShadow = true;
      scene.add(wMesh);

      this.waterMesh = wMesh;
      this.waterMat = wMat;
    },

    buildLinkRoadAndPromenade(scene) {
      const T = K.Textures;

      // Circular Sandstone Promenade Ring around Kankaria Lake (R: 82 -> 108)
      const promTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#A07C5E'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(40,22,12,0.22)'; ctx.lineWidth = 2;
        for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      });
      promTex.wrapS = promTex.wrapT = THREE.RepeatWrapping;
      promTex.repeat.set(14, 14);

      const prom = new THREE.Mesh(
        new THREE.RingGeometry(LAKE_R, PROM_R_OUT, 48),
        new THREE.MeshStandardMaterial({ map: promTex, roughness: 0.84 })
      );
      prom.rotation.x = -Math.PI / 2;
      prom.position.set(LAKE_CX, 0.08, LAKE_CZ);
      prom.receiveShadow = true;
      scene.add(prom);

      // Kankaria Lake Link Rd is rendered with full sidewalks, kerbs & markings by K.Map & K.RoadGraph!

      // Grand Kankaria Lakefront Entrance Arch at West Gate (x: 174, z: 312)
      const gateGrp = new THREE.Group();
      gateGrp.position.set(174, 0, LAKE_CZ);
      const stoneMat = new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#C28D5B'), roughness: 0.82 });
      [-7.5, 7.5].forEach((dz) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 7.2, 2.6), stoneMat);
        pier.position.set(0, 3.6, dz); pier.castShadow = true; gateGrp.add(pier);
        K.Physics.addStaticBox(174, LAKE_CZ + dz, 2.6, 2.6);
      });
      const topArch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.0, 17.6), stoneMat);
      topArch.position.set(0, 7.6, 0); topArch.castShadow = true; gateGrp.add(topArch);
      const gateBoard = T.createShopBoard('KANKARIA LAKEFRONT · NAGINAWADI', 'કાંકરિયા તળાવ · ATAL EXPRESS · BALVATIKA', '#1A130D', '#F59E0B', 14.5, 2.2);
      gateBoard.position.set(-1.55, 7.8, 0); gateBoard.rotation.y = -Math.PI / 2; gateGrp.add(gateBoard);
      const gateBoardE = gateBoard.clone(); gateBoardE.position.x = 1.55; gateBoardE.rotation.y = Math.PI / 2; gateGrp.add(gateBoardE);
      scene.add(gateGrp);

      // Decorative Lakefront Heritage Lamps & Palm Trees around the 360° Promenade!
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.8, roughness: 0.3 });
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xFEF08A });
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const lx = LAKE_CX + Math.cos(a) * (LAKE_R + 3.2);
        const lz = LAKE_CZ + Math.sin(a) * (LAKE_R + 3.2);
        // Leave opening at Naginawadi Causeway Bridge (angle ≈ PI)
        if (Math.abs(Math.sin(a)) < 0.14 && Math.cos(a) < 0) continue;
        const lg = new THREE.Group(); lg.position.set(lx, 0, lz);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 5.2, 8), poleMat);
        pole.position.y = 2.6; lg.add(pole);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), bulbMat);
        bulb.position.y = 5.25; lg.add(bulb);
        const halo = T.createGlowSprite('#FACC15');
        halo.scale.set(4.0, 4.0, 1); halo.position.y = 5.25; lg.add(halo);
        this.lampHalos.push(halo);
        scene.add(lg);
      }

      // Spawn a Kankaria Speedboat docked inside the lake for water exploration!
      if (K.Flood) {
        const lakeBoat = K.Flood.createWatercraft('Speedboat', LAKE_CX - 54, LAKE_CZ + 36, 0x38BDF8);
        lakeBoat.label = 'Kankaria Lake Cruiser';
        lakeBoat.position.y = LAKE_WATER_Y;
      }
    },

    buildNaginawadiIslandAndBridge(scene) {
      const T = K.Textures;
      const g = new THREE.Group();
      scene.add(g);

      const stoneMat = new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#C9A278'), roughness: 0.8 });
      const lawnMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.88 });
      const domeMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.35, metalness: 0.2 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.85, roughness: 0.22 });

      // 1. Central Naginawadi Island Plinth & Lush Garden
      const base = new THREE.Mesh(new THREE.CylinderGeometry(ISLAND_R, ISLAND_R + 1.8, 4.3, 28), stoneMat);
      base.position.set(LAKE_CX, -1.9, LAKE_CZ); base.receiveShadow = true; g.add(base);
      const garden = new THREE.Mesh(new THREE.CircleGeometry(ISLAND_R - 1.5, 28), lawnMat);
      garden.rotation.x = -Math.PI / 2; garden.position.set(LAKE_CX, 0.28, LAKE_CZ); garden.receiveShadow = true; g.add(garden);

      // Ornate Sultanate Naginawadi Summer Pavilion & Glowing Central Dome
      const pavDeck = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 11.2, 0.6, 16), stoneMat);
      pavDeck.position.set(LAKE_CX, 0.55, LAKE_CZ); g.add(pavDeck);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 5.4, 10), stoneMat);
        col.position.set(LAKE_CX + Math.cos(a) * 8.4, 3.5, LAKE_CZ + Math.sin(a) * 8.4);
        col.castShadow = true; g.add(col);
      }
      const roofRing = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.8, 0.9, 16), stoneMat);
      roofRing.position.set(LAKE_CX, 6.4, LAKE_CZ); roofRing.castShadow = true; g.add(roofRing);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(6.2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
      dome.position.set(LAKE_CX, 6.8, LAKE_CZ); dome.castShadow = true; g.add(dome);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 8), goldMat);
      finial.position.set(LAKE_CX, 13.8, LAKE_CZ); g.add(finial);

      const nSign = T.createShopBoard('NAGINAWADI · KANKARIA ISLAND', 'નગીનાવાડી · MUSICAL FOUNTAIN GARDEN', '#1B140E', '#FACC15', 11.0, 1.9);
      nSign.position.set(LAKE_CX - 10.6, 5.6, LAKE_CZ); nSign.rotation.y = -Math.PI / 2; g.add(nSign);

      // 2. Naginawadi Causeway Bridge (West Rim x = 192 -> Island Edge x = 251, z = 312)
      const brLen = (LAKE_CX - ISLAND_R) - (LAKE_CX - LAKE_R) + 4; // ~63m
      const brMidX = LAKE_CX - (LAKE_R + ISLAND_R) * 0.5;
      const causeway = new THREE.Mesh(new THREE.BoxGeometry(brLen, 0.45, 9.2), stoneMat);
      causeway.position.set(brMidX, 0.20, LAKE_CZ); causeway.receiveShadow = true; causeway.castShadow = true;
      g.add(causeway);

      // Supporting Arched Bridge Piers in Lake & Illuminated Sandstone Railings
      const railMat = new THREE.MeshStandardMaterial({ color: 0xFDE68A, roughness: 0.55 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
      [-4.35, 4.35].forEach((rz) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(brLen, 0.95, 0.28), stoneMat);
        rail.position.set(brMidX, 0.85, LAKE_CZ + rz); g.add(rail);
        const led = new THREE.Mesh(new THREE.BoxGeometry(brLen, 0.10, 0.12), glowMat);
        led.position.set(brMidX, 1.36, LAKE_CZ + rz); g.add(led);
      });
      for (let px = LAKE_CX - LAKE_R + 10; px <= LAKE_CX - ISLAND_R - 8; px += 14) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, 4.2, 10), stoneMat);
        pier.position.set(px, -1.9, LAKE_CZ); g.add(pier);
        [-4.35, 4.35].forEach((rz) => {
          const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFACC15 }));
          lamp.position.set(px, 2.2, LAKE_CZ + rz); g.add(lamp);
        });
      }
    },

    buildAtalExpressLoop(scene) {
      // Narrow-gauge Circular Steel Rail Track around Kankaria Promenade (R = 94m)
      const railMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.85, roughness: 0.25 });
      [TRACK_R - 0.72, TRACK_R + 0.72].forEach((r) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 6, 72), railMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(LAKE_CX, 0.16, LAKE_CZ);
        scene.add(ring);
      });

      // Build Drivable Atal Express Mini-Train!
      const mesh = buildAtalExpressMesh();
      scene.add(mesh);

      const startX = LAKE_CX + Math.cos(this.trainAngle) * TRACK_R;
      const startZ = LAKE_CZ + Math.sin(this.trainAngle) * TRACK_R;

      this.atalTrain = {
        type: 'Express Train',
        label: 'Atal Express Mini-Train (Kankaria)',
        isTrain: true,
        isAtalExpress: true,
        mesh,
        position: new THREE.Vector3(startX, 0.14, startZ),
        vel: new THREE.Vector3(),
        vy: 0, suspY: 0, suspVel: 0,
        rotationY: 0, steerAngle: 0,
        maxSpeed: 22, accel: 14, mass: 12000,
        isDrifting: false, flatTires: false, lightsOn: true,
        hullCircles: [{ x: 0, z: 0, r: 1.4 }],
        driverSeat: new THREE.Vector3(0, 1.35, -0.55),
        catSeat: new THREE.Vector3(0.45, 1.48, -0.35),
        friendSeats: [new THREE.Vector3(-0.4, 1.15, -4.0), new THREE.Vector3(0.4, 1.15, -4.0)],
        wheels: mesh.userData.wheels,
        frontWheelPivots: mesh.userData.frontWheelPivots,
        headlights: mesh.userData.headlights,
        brakeLights: mesh.userData.brakeLights,
        lightBeams: mesh.userData.lightBeams
      };
    },

    buildBalvatikaGlassTower(scene) {
      const T = K.Textures;
      const g = new THREE.Group();
      g.position.set(BALVATIKA_X, 0, BALVATIKA_Z);

      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x38BDF8, roughness: 0.08, metalness: 0.85, transparent: true, opacity: 0.56
      });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.82, roughness: 0.25 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xF472B6 });

      // Sleek Sculpted Tapered Glass Observation Tower (34m tall!)
      const base = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.8, 4.5, 16), steelMat);
      base.position.y = 2.25; base.castShadow = true; g.add(base);

      const core = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.8, 22, 16), glassMat);
      core.position.y = 15.2; core.castShadow = true; g.add(core);

      // Glowing Spiraling Observation Rings & Panoramic Sky Pod!
      [9.5, 16.5, 23.5].forEach((ry, idx) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(5.6 - idx * 0.45, 0.22, 8, 24), glowMat);
        ring.rotation.x = Math.PI / 2; ring.position.y = ry; g.add(ring);
        this.towerLights.push(ring.material);
      });

      const obsDeck = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 6.2, 4.2, 18), glassMat);
      obsDeck.position.y = 28.2; obsDeck.castShadow = true; g.add(obsDeck);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(8.0, 3.6, 18), steelMat);
      cap.position.y = 32.1; g.add(cap);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.24, 5.5, 8), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
      spire.position.y = 36.2; g.add(spire);

      const board = T.createShopBoard('BALVATIKA GLASS TOWER · KANKARIA', 'બાલવાટિકા · MIRROR HOUSE & KIDS CITY', '#1A0F24', '#F472B6', 13.5, 2.3);
      board.position.set(0, 6.2, -9.2); board.rotation.y = Math.PI; g.add(board);
      const boardE = board.clone(); boardE.position.set(9.2, 6.2, 0); boardE.rotation.y = Math.PI / 2; g.add(boardE);

      scene.add(g);
      K.Physics.addStaticCircle(BALVATIKA_X, BALVATIKA_Z, 9.6);
    },

    buildGoKartArena(scene) {
      const T = K.Textures;
      const g = new THREE.Group();
      g.position.set(KART_CX, 0, KART_CZ);

      // Oval Motorsport Asphalt Circuit (outer 40x52, inner 26x38)
      const trackShape = new THREE.Shape();
      trackShape.absellipse(0, 0, KART_RX + 7, KART_RZ + 7, 0, Math.PI * 2, false, 0);
      const hole = new THREE.Path();
      hole.absellipse(0, 0, KART_RX - 7, KART_RZ - 7, 0, Math.PI * 2, true, 0);
      trackShape.holes.push(hole);

      const trackGeo = new THREE.ShapeGeometry(trackShape, 40);
      trackGeo.rotateX(-Math.PI / 2);
      const trackMesh = new THREE.Mesh(
        trackGeo,
        new THREE.MeshStandardMaterial({ color: 0x1E222A, roughness: 0.72 })
      );
      trackMesh.position.y = 0.12; trackMesh.receiveShadow = true; g.add(trackMesh);

      // Red & White Motorsport Tyre Kerb Barriers around Inner & Outer Oval!
      const redMat = new THREE.MeshStandardMaterial({ color: 0xEF4444, roughness: 0.55 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.55 });
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const m = i % 2 === 0 ? redMat : whiteMat;
        const outTyre = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.65, 10), m);
        outTyre.position.set(Math.cos(a) * (KART_RX + 7.6), 0.35, Math.sin(a) * (KART_RZ + 7.6));
        g.add(outTyre);
        if (i % 2 === 0) {
          const inTyre = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.65, 10), m);
          inTyre.position.set(Math.cos(a) * (KART_RX - 7.6), 0.35, Math.sin(a) * (KART_RZ - 7.6));
          g.add(inTyre);
        }
      }

      // Start / Finish Gantry Arch on West Straightaway (x = KART_CX - KART_RX, z = KART_CZ)
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.75, roughness: 0.3 });
      const archG = new THREE.Group();
      archG.position.set(-KART_RX, 0, 0);
      [-6.8, 6.8].forEach((ox) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.2, 0.45), steelMat);
        p.position.set(ox, 3.1, 0); archG.add(p);
      });
      const banner = T.createShopBoard('KANKARIA GO-KART ARENA · ZYRAC', 'PRESS T FOR 3-LAP TIME TRIAL (+₹500)', '#090D16', '#38BDF8', 14.0, 2.1);
      banner.position.set(0, 6.2, 0); archG.add(banner);
      const bannerB = banner.clone(); bannerB.rotation.y = Math.PI; bannerB.position.z = -0.1; archG.add(bannerB);
      g.add(archG);

      // Center Infield Grass & ZYRAC Trackside Sponsor Board
      const infield = new THREE.Mesh(
        new THREE.CircleGeometry(18, 24),
        new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 })
      );
      infield.rotation.x = -Math.PI / 2; infield.position.y = 0.09; g.add(infield);

      scene.add(g);

      // Spawn 2 Nimble Drivable Go-Karts on the Starting Grid!
      [
        { label: 'ZYRAC Turbo Go-Kart #01', ox: -KART_RX - 1.8, oz: 5.5, col: 0x38BDF8 },
        { label: 'Kankaria Drift Kart #07', ox: -KART_RX + 1.8, oz: 8.5, col: 0xF97316 }
      ].forEach((ks) => {
        const km = buildGoKartMesh(ks.col);
        km.position.set(KART_CX + ks.ox, 0.12, KART_CZ + ks.oz);
        scene.add(km);
        const kObj = {
          type: 'Go-Kart',
          label: ks.label,
          color: ks.col,
          mesh: km,
          position: new THREE.Vector3(KART_CX + ks.ox, 0.12, KART_CZ + ks.oz),
          vel: new THREE.Vector3(), vy: 0, suspY: 0, suspVel: 0,
          rotationY: Math.PI, steerAngle: 0,
          maxSpeed: 31, accel: 34, mass: 195,
          hullCircles: [{ x: 0, z: 0.65, r: 0.64 }, { x: 0, z: -0.65, r: 0.64 }],
          driverSeat: new THREE.Vector3(0, 0.42, -0.22),
          catSeat: new THREE.Vector3(0, 0.62, 0.42),
          friendSeats: [new THREE.Vector3(0, 0.48, -0.78)],
          isDrifting: false, flatTires: false, lightsOn: true,
          wheels: km.userData.wheels, frontWheelPivots: km.userData.frontWheelPivots,
          headlights: km.userData.headlights, brakeLights: km.userData.brakeLights,
          lightBeams: km.userData.lightBeams
        };
        K.Player.vehicles.push(kObj);
        this.goKarts.push(kObj);
      });
    },

    startKartTimeTrial() {
      this.kartRace = { active: true, lap: 1, cp: 0, timer: 0 };
      K.AudioFX.missionComplete();
      K.UI.showToast('KANKARIA GO-KART 3-LAP TIME TRIAL STARTED! Race around the oval (+₹500)!');
    },

    isNearKartStart(pos) {
      if (K.World && K.World.isDubai()) return false;
      return Math.hypot(pos.x - (KART_CX - KART_RX), pos.z - KART_CZ) < 11;
    },

    isInLakeWater(x, z) {
      const d = Math.hypot(x - LAKE_CX, z - LAKE_CZ);
      if (d >= LAKE_R || d <= ISLAND_R) return false;
      // Exclude Naginawadi Causeway Bridge deck footprint
      if (x < LAKE_CX - ISLAND_R + 1 && x > LAKE_CX - LAKE_R - 1 && Math.abs(z - LAKE_CZ) < 4.9) return false;
      return true;
    },

    getGroundInfo(x, z, currentY = 0) {
      const d = Math.hypot(x - LAKE_CX, z - LAKE_CZ);
      if (d < LAKE_R + 2) {
        // Central Naginawadi Island
        if (d <= ISLAND_R) {
          return { y: 0.25, slopeX: 0, slopeZ: 0, surface: 'naginawadi_island' };
        }
        // Naginawadi Causeway Bridge (West Rim -> Island)
        if (x < LAKE_CX - ISLAND_R + 2 && x > LAKE_CX - LAKE_R - 2 && Math.abs(z - LAKE_CZ) <= 4.9 && currentY >= -0.8) {
          return { y: 0.42, slopeX: 0, slopeZ: 0, surface: 'naginawadi_bridge' };
        }
        // Kankaria Lake Basin Water Floor
        if (d < LAKE_R) {
          return { y: LAKE_BED_Y, slopeX: 0, slopeZ: 0, surface: 'kankaria_lakebed' };
        }
      }
      return null;
    },

    getAreaName(x, z) {
      if (Math.hypot(x - BALVATIKA_X, z - BALVATIKA_Z) < 28) return 'Balvatika Glass Tower · Kankaria';
      if (Math.hypot(x - KART_CX, z - KART_CZ) < 58) return 'Kankaria Go-Karting Arena';
      const d = Math.hypot(x - LAKE_CX, z - LAKE_CZ);
      if (d <= ISLAND_R + 4) return 'Naginawadi Island · Kankaria Lake';
      if (d < PROM_R_OUT + 22) return 'Kankaria Lakefront · Atal Express';
      return null;
    },

    update(dt, t, isNight) {
      // 1. Animate Kankaria Lake Water Shimmer
      if (this.waterMat && this.waterMat.map) {
        this.waterMat.color.setHex(isNight ? 0x0B4F6C : 0x1A8FB0);
        this.waterMat.map.offset.x = (t * 0.012) % 1;
        this.waterMat.map.offset.y = (t * 0.010) % 1;
      }

      // 2. Lamp Halos & Balvatika Tower Neon Cycling
      for (let i = 0; i < this.lampHalos.length; i++) this.lampHalos[i].visible = isNight;
      const tCols = [0xF472B6, 0x38BDF8, 0xFACC15, 0xA855F7];
      const ci = Math.floor(t * 1.4) % tCols.length;
      for (let i = 0; i < this.towerLights.length; i++) {
        this.towerLights[i].color.setHex(tCols[(ci + i) % tCols.length]);
      }

      // 3. Musical Fountain Water Jets around Naginawadi Island!
      const nearLake = !K.Perf || K.Perf.withinLOD(LAKE_CX, LAKE_CZ, K.Player.position, 1.45);
      if (nearLake && Math.random() < 0.40 && this.fountainJets.length < 24) {
        const a = Math.random() * Math.PI * 2;
        const r = ISLAND_R + 6;
        const fCol = tCols[Math.floor(Math.random() * tCols.length)];
        const fGeo = K.Perf ? K.Perf.getGeo('kJetGeo', () => new THREE.SphereGeometry(0.22, 5, 5)) : new THREE.SphereGeometry(0.22, 5, 5);
        const fMat = K.Perf ? K.Perf.getMat(`kJet_${fCol}`, () => new THREE.MeshBasicMaterial({ color: fCol, transparent: true, opacity: 0.84, depthWrite: false })) : new THREE.MeshBasicMaterial({ color: fCol, transparent: true, opacity: 0.84 });
        const drop = new THREE.Mesh(fGeo, fMat);
        drop.position.set(LAKE_CX + Math.cos(a) * r, LAKE_WATER_Y + 0.2, LAKE_CZ + Math.sin(a) * r);
        this.scene.add(drop);
        this.fountainJets.push({
          mesh: drop,
          vel: new THREE.Vector3(-Math.cos(a) * 2.2, 8.8 + Math.random() * 2.5, -Math.sin(a) * 2.2),
          life: 1.15
        });
      }
      for (let i = this.fountainJets.length - 1; i >= 0; i--) {
        const fj = this.fountainJets[i];
        fj.life -= dt;
        fj.vel.y -= 16 * dt;
        fj.mesh.position.addScaledVector(fj.vel, dt);
        if (fj.life <= 0 || fj.mesh.position.y < LAKE_WATER_Y) {
          this.scene.remove(fj.mesh);
          this.fountainJets.splice(i, 1);
        }
      }

      // 4. Atal Express Mini-Train Loop (Auto-Cruises OR Driven by Player around the 360° Kankaria Loop!)
      if (this.atalTrain) {
        const at = this.atalTrain;
        if (K.Player.currentVehicle !== at) {
          this.trainAngle = (this.trainAngle + 0.088 * dt) % (Math.PI * 2);
        }
        const tx = LAKE_CX + Math.cos(this.trainAngle) * TRACK_R;
        const tz = LAKE_CZ + Math.sin(this.trainAngle) * TRACK_R;
        // Tangent vector for counter-clockwise motion around Kankaria Lake
        const tanX = -Math.sin(this.trainAngle);
        const tanZ = Math.cos(this.trainAngle);
        at.position.set(tx, 0.14, tz);
        at.rotationY = Math.atan2(tanX, tanZ);
        at.mesh.position.copy(at.position);
        at.mesh.rotation.set(0, at.rotationY, 0);
        if (at.lightBeams) at.lightBeams.forEach((b) => (b.visible = isNight && at.lightsOn));
      }

      // 5. Go-Kart 3-Lap Time Trial Tracker
      if (this.kartRace.active) {
        this.kartRace.timer += dt;
        const px = K.Player.position.x - KART_CX;
        const pz = K.Player.position.z - KART_CZ;
        if (this.kartRace.cp === 0 && px > 18) {
          this.kartRace.cp = 1; // Passed East straightaway halfway mark!
        } else if (this.kartRace.cp === 1 && px < -18 && Math.abs(pz) < 12) {
          this.kartRace.cp = 0;
          this.kartRace.lap++;
          K.AudioFX.cash();
          if (this.kartRace.lap > 3) {
            this.kartRace.active = false;
            K.Player.addCash(500);
            K.AudioFX.missionComplete();
            K.UI.saveGame();
            K.UI.showToast(`GO-KART 3-LAP WINNER (${this.kartRace.timer.toFixed(1)}s)! Earned +₹500!`);
          } else {
            K.UI.showToast(`Go-Kart Lap ${this.kartRace.lap} / 3!`);
          }
        }
      }
    }
  };

  K.Kankaria = Kankaria;
})(window.KALUPUR);
