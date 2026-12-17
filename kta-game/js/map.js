window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const KalupurMap = {
    lampHalos: [],
    roadMaterials: [],
    pigeons: [],
    dogs: [],
    clockHands: [],
    templeFlag: null,
    minarets: [],
    minaretShakeTimer: 0,
    trainObj: null,
    waypointGroup: null,
    activeWaypoint: null,

    build(scene) {
      this.lampHalos = [];
      this.roadMaterials = [];
      this.clockHands = [];
      this.minarets = [];
      this.minaretShakeTimer = 0;

      const T = K.Textures;
      const Physics = K.Physics;

      const groundTex = T.makeCanvasTexture(512, 512, (ctx, W, H) => {
        ctx.fillStyle = '#33302D';
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 4200; i++) {
          ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.065)';
          ctx.fillRect(Math.random() * W, Math.random() * H, 4, 4);
        }
      });
      groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping;
      groundTex.repeat.set(28, 24);
      // East City Ground ends cleanly at East Upper Promenade edge (x = -266) so Sabarmati River basin sits cleanly to the West!
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(540, 560),
        new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.94 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(4, 0, 20);
      ground.receiveShadow = true;
      scene.add(ground);

      this.buildRedLineBoundary(scene);
      this.buildKalupurRoads(scene);
      this.buildKalupurTower(scene, -6, -68);
      this.buildSwaminarayanMandir(scene, -146, -86);
      this.buildKalupurRailwayStation(scene, 204, 48);
      this.buildJhultaMinara(scene, 186, 168);
      this.buildSindhiMarket(scene, 146, 108);
      this.buildChokhaAndShakMarket(scene, -64, -158);
      this.buildPanchkuvaDarwaza(scene, 76, 122);
      this.buildTankshalCityMarket(scene, -76, 84);
      this.buildHotelsAndBlocks(scene);
      this.buildImtiazGarage(scene, -203, 58);
      this.buildCivilHospitalOutpost(scene, -178, -124);
      this.buildChabutra(scene, 30, -82);
      this.buildOverheadUtilityWires(scene);
      this.buildStreetClutterAndProps(scene);
      this.buildPigeonsAndDogs(scene);
      this.buildWaypointBeam(scene);
    },

    setWetRoadSheen(rainRate) {
      const rough = rainRate > 0.8 ? 0.16 : rainRate > 0 ? 0.30 : 0.78;
      const metal = rainRate > 0.8 ? 0.55 : rainRate > 0 ? 0.35 : 0.04;
      for (let i = 0; i < this.roadMaterials.length; i++) {
        this.roadMaterials[i].roughness = rough;
        this.roadMaterials[i].metalness = metal;
      }
    },

    buildRedLineBoundary(scene) {
      const pts = K.KALUPUR_MAP_BORDER.map((p) => new THREE.Vector3(p.x, 0.24, p.z));
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(
        geo,
        new THREE.LineDashedMaterial({ color: 0xEF4444, dashSize: 3.2, gapSize: 1.8 })
      );
      line.computeLineDistances();
      scene.add(line);
    },

    buildKalupurRoads(scene) {
      const T = K.Textures;
      const buildSegment = (x1, z1, x2, z2, width, hasDivider) => {
        const dx = x2 - x1, dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        const ang = Math.atan2(dx, dz);
        const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;

        const sw = new THREE.Mesh(
          new THREE.BoxGeometry(width + 2.8, 0.14, len + 1.5),
          new THREE.MeshStandardMaterial({ color: 0x52525B, roughness: 0.9 })
        );
        sw.position.set(mx, 0.04, mz);
        sw.rotation.y = ang;
        sw.receiveShadow = true;
        scene.add(sw);

        const tex = T.createAsphaltTexture();
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, Math.max(2, Math.round(len / 13)));
        const rMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, metalness: 0.04 });
        this.roadMaterials.push(rMat);
        const road = new THREE.Mesh(new THREE.PlaneGeometry(width, len + 2.0), rMat);
        road.rotation.x = -Math.PI / 2;
        road.rotation.z = -ang;
        road.position.set(mx, 0.115, mz);
        road.receiveShadow = true;
        scene.add(road);

        if (hasDivider && len > 28) {
          const divTex = T.makeCanvasTexture(32, 256, (ctx, W, H) => {
            for (let y = 0; y < H; y += 32) {
              ctx.fillStyle = (y / 32) % 2 === 0 ? '#EAB308' : '#18181B';
              ctx.fillRect(0, y, W, 32);
            }
          });
          divTex.wrapS = divTex.wrapT = THREE.RepeatWrapping;
          divTex.repeat.set(1, Math.max(2, Math.round(len / 12)));
          const kerb = new THREE.Mesh(
            new THREE.BoxGeometry(0.65, 0.34, len * 0.76),
            new THREE.MeshStandardMaterial({ map: divTex, roughness: 0.7 })
          );
          kerb.position.set(mx, 0.24, mz);
          kerb.rotation.y = ang;
          kerb.castShadow = true;
          scene.add(kerb);

          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.55, len * 0.74),
            new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.7, roughness: 0.4 })
          );
          rail.position.set(mx, 0.62, mz);
          rail.rotation.y = ang;
          scene.add(rail);
        }
      };

      K.KALUPUR_ROADS.forEach((road) => {
        for (let i = 0; i < road.pts.length - 1; i++) {
          const [x1, z1] = road.pts[i], [x2, z2] = road.pts[i + 1];
          buildSegment(x1, z1, x2, z2, road.width, !!road.divider && i !== 2 && i !== 4);
        }
      });

      const plazaMat = new THREE.MeshStandardMaterial({ color: 0x262934, roughness: 0.8 });
      this.roadMaterials.push(plazaMat);
      [
        { x: -6, z: -68, r: 15 }, { x: -56, z: -8, r: 10 }, { x: 174, z: 16, r: 13 },
        { x: 76, z: 122, r: 10 }, { x: 124, z: 82, r: 9 }, { x: 168, z: 168, r: 12 }, { x: -62, z: -154, r: 12 }
      ].forEach((pl) => {
        const disc = new THREE.Mesh(new THREE.CircleGeometry(pl.r, 24), plazaMat);
        disc.rotation.x = -Math.PI / 2;
        disc.position.set(pl.x, 0.12, pl.z);
        disc.receiveShadow = true;
        scene.add(disc);
      });

      const addZebra = (x, z, rotY, w = 11) => {
        const g = new THREE.Group();
        g.position.set(x, 0.126, z);
        g.rotation.y = rotY;
        const stripMat = new THREE.MeshBasicMaterial({ color: 0xCBD5E1, transparent: true, opacity: 0.65 });
        for (let sx = -w / 2 + 0.6; sx < w / 2; sx += 1.4) {
          const s = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 2.8), stripMat);
          s.rotation.x = -Math.PI / 2;
          s.position.x = sx;
          g.add(s);
        }
        scene.add(g);
      };
      addZebra(174, 2, 0, 15);
      addZebra(174, 30, 0, 15);
      addZebra(-56, 3, 0, 10);
      addZebra(-16, -54, 0.7, 9);
      addZebra(62, 123, Math.PI / 2 - 0.1, 10);

      this.buildAMTSBusShelter(scene, 144, -120, Math.PI / 2 + 0.25, 'KALUPUR BRTS / AMTS');
      this.buildAMTSBusShelter(scene, 163, -52, Math.PI / 2 + 0.22, 'KALUPUR STATION RD');
      this.buildAMTSBusShelter(scene, 186, -42, -Math.PI / 2 + 0.2, 'AHMEDABAD JN BAY');
      this.buildAMTSBusShelter(scene, 128, 88, Math.PI * 0.75, 'REID RD · REVDI BAZAR');
      this.buildAMTSBusShelter(scene, 92, 114, Math.PI * 0.75, 'PANCHKUVA DARWAZA');

      this.addStreetSign(scene, 162, 24, 'KALUPUR RD · કાલુપુર રોડ');
      this.addStreetSign(scene, -64, 2, 'TANKSHAL RD · ટંકશાળ રોડ');
      this.addStreetSign(scene, -18, 122, 'GANDHI RD · ગાંધી રોડ');
      this.addStreetSign(scene, -28, -94, 'PANCHPATTI · CHOKHA BAZAR');
      this.addStreetSign(scene, 116, 74, 'REID RD / SINDHI MARKET');
      this.addStreetSign(scene, 156, 162, 'JHULTA MINARA RD');
      this.addStreetSign(scene, -203, 28, 'JAYANTI DALAL RD');

      this.buildSpeedBreaker(scene, 175, 48, 0, 14, 1.3);
      this.buildSpeedBreaker(scene, 18, 0, Math.PI / 2 - 0.14, 11, 1.3);
      this.buildSpeedBreaker(scene, -112, -8, Math.PI / 2 - 0.08, 11, 1.3);
      this.buildSpeedBreaker(scene, -30, 130, Math.PI / 2 - 0.08, 11, 1.3);

      this.buildStuntRamp(scene, 168, -10, 0, 2.3, 4.0, 1.6);
      this.buildStuntRamp(scene, -106, 56, 0.7, 2.3, 4.0, 1.5);

      for (let z = -110; z <= 155; z += 44) this.addStreetLamp(scene, 163, z);
      for (let x = -195; x <= 145; x += 48) {
        this.addStreetLamp(scene, x, 10);
        this.addStreetLamp(scene, x, 120);
      }
    },

    buildSpeedBreaker(scene, x, z, rotY, width, length) {
      const tex = K.Textures.makeCanvasTexture(128, 32, (ctx, W, H) => {
        for (let ix = 0; ix < W; ix += 16) {
          ctx.fillStyle = (ix / 16) % 2 === 0 ? '#EAB308' : '#18181B';
          ctx.fillRect(ix, 0, 16, H);
        }
      });
      const bump = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, length), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }));
      bump.position.set(x, 0.13, z); bump.rotation.y = rotY; bump.receiveShadow = true; scene.add(bump);
      K.Physics.speedBreakers.push({ x, z, radius: Math.max(width, length) * 0.52 });
    },

    buildStuntRamp(scene, x, z, rotY, w, l, h) {
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, l), new THREE.MeshStandardMaterial({ color: 0xE29B47, roughness: 0.55, metalness: 0.35 }));
      ramp.position.set(x, h * 0.42, z); ramp.rotation.set(-0.34, rotY, 0, 'YXZ'); ramp.castShadow = true; scene.add(ramp);
      K.Physics.stuntRamps.push({ x, z, radius: Math.max(w, l) * 0.65, launchVy: 9.2 });
    },

    addStreetLamp(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.8, 8), new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.75, roughness: 0.35 }));
      pole.position.y = 3.4; pole.castShadow = true; g.add(pole);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFDE68A }));
      bulb.position.set(0, 6.85, 0); g.add(bulb);
      const halo = K.Textures.createGlowSprite('#FDE047');
      halo.position.set(0, 6.85, 0); g.add(halo);
      this.lampHalos.push(halo);
      scene.add(g);
      K.Physics.addStaticCircle(x, z, 0.24);
    },

    buildAMTSBusShelter(scene, x, z, rotY, label) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x1D4ED8, roughness: 0.4, metalness: 0.65 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.5, metalness: 0.4 });
      const benchMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.5, metalness: 0.5 });
      const back = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.5, 0.12), steelMat); back.position.set(0, 1.35, -0.75); back.castShadow = true; g.add(back);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 1.9), roofMat); roof.position.set(0, 2.65, 0); roof.castShadow = true; g.add(roof);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.55), benchMat); bench.position.set(0, 0.52, -0.35); g.add(bench);
      [-2.0, 2.0].forEach((px) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), steelMat); p.position.set(px, 1.3, 0.75); g.add(p); });
      const board = K.Textures.createShopBoard(label, 'AMTS બસ સ્ટોપ', '#1E3A8A', '#FACC15', 4.2, 0.75);
      board.position.set(0, 2.95, 0.92); g.add(board);
      scene.add(g); K.Physics.addStaticCircle(x, z, 1.5);
    },

    addStreetSign(scene, x, z, text) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 8), new THREE.MeshStandardMaterial({ color: 0x64748B, metalness: 0.7, roughness: 0.4 }));
      pole.position.y = 1.7; g.add(pole);
      const plate = K.Textures.createShopBoard(text, '', '#1D4ED8', '#FFFFFF', 3.4, 0.65);
      plate.position.set(0, 3.3, 0.08); g.add(plate);
      const plateBack = plate.clone(); plateBack.position.set(0, 3.3, -0.08); plateBack.rotation.y = Math.PI; g.add(plateBack);
      scene.add(g); K.Physics.addStaticCircle(x, z, 0.18);
    },

    // NEW LANDMARK 1: Jhulta Minara (Sidi Bashir Mosque) with Interactive Shaking Minarets
    buildJhultaMinara(scene, x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const stoneMat = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#C28D5B'), roughness: 0.85 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x8F562C, roughness: 0.8 });

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(20, 0.6, 26), new THREE.MeshStandardMaterial({ color: 0x9C8978, roughness: 0.88 }));
      plinth.position.y = 0.3; plinth.receiveShadow = true; g.add(plinth);

      // Connecting carved sandstone arch bridge between the twin shaking minarets
      const archWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.6, 10), stoneMat);
      archWall.position.set(0, 4.4, 0); archWall.castShadow = true; g.add(archWall);

      [-6.5, 6.5].forEach((mz, idx) => {
        const pivot = new THREE.Group();
        pivot.position.set(0, 0.6, mz);

        const base = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, 5.5, 12), stoneMat);
        base.position.y = 2.75; base.castShadow = true; pivot.add(base);

        // 3 carved cantilevered balconies
        [5.6, 11.2, 16.8].forEach((by, bIdx) => {
          const r = 2.4 - bIdx * 0.25;
          const balc = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.55, r + 0.35, 0.65, 14), trimMat);
          balc.position.y = by; balc.castShadow = true; pivot.add(balc);
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.18, r, 5.0, 12), stoneMat);
          shaft.position.y = by + 2.7; shaft.castShadow = true; pivot.add(shaft);
        });

        const dome = new THREE.Mesh(new THREE.SphereGeometry(1.65, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), trimMat);
        dome.position.y = 22.0; dome.castShadow = true; pivot.add(dome);

        g.add(pivot);
        this.minarets.push({ pivot, phase: idx * 0.55 });
        K.Physics.addStaticCircle(x, z + mz, 2.8);
      });

      const board = K.Textures.createShopBoard('JHULTA MINARA · SIDI BASHIR', 'ઝૂલતા મિનારા · SHAKING MINARETS', '#1E150F', '#F59E0B', 13, 2.3);
      board.position.set(-10.2, 6.2, 0);
      board.rotation.y = -Math.PI / 2;
      g.add(board);

      scene.add(g);
      K.Physics.addStaticBox(x, z, 3.6, 10.5);
    },

    triggerMinaretShake() {
      this.minaretShakeTimer = 7.5;
      K.UI.showToast('Jhulta Minara resonating! Watch the twin sandstone minarets sway together!');
    },

    // NEW LANDMARK 2: Sindhi Market (off Revdi Bazar)
    buildSindhiMarket(scene, x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const tex = K.Textures.createOldCityBuildingTexture('#3B2F4A', '#DB2777', '#FDE68A');

      [-9.5, 9.5].forEach((dz) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(26, 11, 7.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 }));
        wing.position.set(0, 5.5, dz); wing.castShadow = true; wing.receiveShadow = true; g.add(wing);
        K.Physics.addStaticBox(x, z + dz, 26, 7.5);
      });

      // Colorful Overhead Bazaar Fabric Canopies
      const canopyColors = [0xEC4899, 0xF59E0B, 0x06B6D4, 0xA855F7];
      for (let cx = -10; cx <= 10; cx += 5) {
        const cloth = new THREE.Mesh(
          new THREE.PlaneGeometry(4.6, 12),
          new THREE.MeshStandardMaterial({ color: canopyColors[Math.abs(cx / 5) % 4], roughness: 0.85, side: THREE.DoubleSide })
        );
        cloth.rotation.x = Math.PI / 2;
        cloth.position.set(cx, 5.2, 0);
        g.add(cloth);
      }

      const archSign = K.Textures.createShopBoard('SINDHI MARKET · REVDI BAZAR', 'સિંધી માર્કેટ · કાપડ અને સાડી બજાર', '#1F1024', '#FB7185', 11.5, 2.2);
      archSign.position.set(-13.2, 7.2, 0);
      archSign.rotation.y = -Math.PI / 2;
      g.add(archSign);

      scene.add(g);
    },

    // NEW LANDMARK 3: Kalupur Chokha Bazar & Shak Market (North Hub)
    buildChokhaAndShakMarket(scene, x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const bazarTex = K.Textures.createOldCityBuildingTexture('#3F3F36', '#15803D', '#FEF08A');

      const hall = new THREE.Mesh(new THREE.BoxGeometry(44, 10.5, 13), new THREE.MeshStandardMaterial({ map: bazarTex, roughness: 0.78 }));
      hall.position.set(0, 5.25, -10); hall.castShadow = true; hall.receiveShadow = true; g.add(hall);
      K.Physics.addStaticBox(x, z - 10, 44, 13);

      // Green Vegetable Market Shed Roof & Rice Sacks (Chokha Bazar)
      const shed = new THREE.Mesh(new THREE.BoxGeometry(38, 0.35, 9), new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.65 }));
      shed.position.set(0, 4.4, 0.5); shed.castShadow = true; g.add(shed);

      const sackMat = new THREE.MeshStandardMaterial({ color: 0xD6C3A5, roughness: 0.92 });
      const vegColors = [0x22C55E, 0xEF4444, 0xF97316, 0xEAB308];
      for (let i = 0; i < 8; i++) {
        const sx = -15 + i * 4.2;
        const sack = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 1.05, 10), i < 4 ? sackMat : new THREE.MeshStandardMaterial({ color: vegColors[i % 4], roughness: 0.75 }));
        sack.position.set(sx, 0.62, -1.8);
        sack.castShadow = true;
        g.add(sack);
        K.Physics.props.push({ mesh: sack, pos: new THREE.Vector3(x + sx, 0.62, z - 1.8), vel: new THREE.Vector3(), r: 0.58, spin: 0 });
      }

      const sign = K.Textures.createShopBoard('KALUPUR CHOKHA & SHAK MARKET', 'કાલુપુર ચોખા બજાર · શાક માર્કેટ', '#0F2217', '#4ADE80', 16, 2.6);
      sign.position.set(0, 7.6, -3.2);
      g.add(sign);

      scene.add(g);
    },

    // Ahmedabad Junction Railway Station + Accessible Platform 1 + Drivable Express Train
    buildKalupurRailwayStation(scene, x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const redBrick = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#A3422D'), roughness: 0.84 });
      const buffTrim = new THREE.MeshStandardMaterial({ color: 0xE5D3B3, roughness: 0.78 });
      const shedMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.55, roughness: 0.5 });

      // North & South station wings with open central concourse gap so players walk onto Platform 1!
      const wingN = new THREE.Mesh(new THREE.BoxGeometry(11, 14, 50), redBrick);
      wingN.position.set(-2, 7, -36); wingN.castShadow = true; wingN.receiveShadow = true; g.add(wingN);
      const wingS = new THREE.Mesh(new THREE.BoxGeometry(11, 14, 48), redBrick);
      wingS.position.set(-2, 7, 36); wingS.castShadow = true; wingS.receiveShadow = true; g.add(wingS);

      // Concourse overhead arch spanning the Platform 1 walk-through entrance
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(11.4, 5.5, 24), redBrick);
      bridge.position.set(-2, 11.2, 0); bridge.castShadow = true; g.add(bridge);

      [-46, -20, 0, 20, 46].forEach((dz, idx) => {
        const towerH = idx === 2 ? 24 : 19;
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, towerH, 12), redBrick);
        tower.position.set(-7.6, towerH / 2, dz); tower.castShadow = true; g.add(tower);
        const cupola = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), buffTrim);
        cupola.position.set(-7.6, towerH, dz); g.add(cupola);
      });

      const sign = K.Textures.createShopBoard('AHMEDABAD JUNCTION · PLATFORM 1', 'અમદાવાદ જંક્શન · DRIVE EXPRESS TRAIN', '#111827', '#60A5FA', 18, 3.0);
      sign.position.set(-8.0, 11.8, 0); sign.rotation.y = -Math.PI / 2; g.add(sign);

      // Platform 1 Concrete Boarding Deck
      const platDeck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 165), new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.85 }));
      platDeck.position.set(6.5, 0.28, -4); platDeck.receiveShadow = true; g.add(platDeck);

      const platShed = new THREE.Mesh(new THREE.BoxGeometry(11, 0.35, 150), shedMat);
      platShed.position.set(11.5, 7.6, -4); g.add(platShed);

      // Multi-Track Eastern Rail Yard
      const railMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.85, roughness: 0.25 });
      const oheMat = new THREE.MeshStandardMaterial({ color: 0x64748B, metalness: 0.75, roughness: 0.35 });
      [11.4, 14.6, 18.8, 22.0, 26.2, 29.4].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 410), railMat);
        rail.position.set(rx, 0.14, -10); g.add(rail);
      });

      for (let oz = -180; oz <= 150; oz += 45) {
        const gantry = new THREE.Mesh(new THREE.BoxGeometry(22, 0.28, 0.28), oheMat);
        gantry.position.set(20.5, 8.2, oz); g.add(gantry);
        [10.2, 30.8].forEach((gx) => {
          const mast = new THREE.Mesh(new THREE.BoxGeometry(0.32, 8.4, 0.32), oheMat);
          mast.position.set(gx, 4.2, oz); g.add(mast);
        });
      }

      // Drivable WAP-7 Express Train on Track 1 (world x = 204 + 13 = 217)
      const trainMesh = K.Vehicles.buildExpressTrainMesh();
      trainMesh.position.set(x + 13, 0, z);
      scene.add(trainMesh);

      this.trainObj = {
        type: 'Express Train',
        label: 'Ahmedabad Express (WAP-7)',
        isTrain: true,
        mesh: trainMesh,
        position: new THREE.Vector3(x + 13, 0, z),
        vel: new THREE.Vector3(),
        vy: 0,
        suspY: 0,
        suspVel: 0,
        rotationY: Math.PI, // Facing North along track
        steerAngle: 0,
        maxSpeed: 38,
        accel: 16,
        mass: 50000,
        isDrifting: false,
        flatTires: false,
        lightsOn: true,
        autoCruiseSpeed: 10,
        hullCircles: [{ x: 0, z: 0, r: 2.2 }],
        driverSeat: new THREE.Vector3(0, 2.35, -5.6),
        catSeat: new THREE.Vector3(0.65, 2.45, -5.2),
        friendSeats: [new THREE.Vector3(-0.65, 2.35, -5.2), new THREE.Vector3(0, 2.35, -4.4)],
        wheels: trainMesh.userData.wheels,
        frontWheelPivots: trainMesh.userData.frontWheelPivots,
        headlights: trainMesh.userData.headlights,
        brakeLights: trainMesh.userData.brakeLights,
        lightBeams: trainMesh.userData.lightBeams
      };

      scene.add(g);
      // Colliders only on North/South station wings so Platform 1 concourse is completely walkable!
      K.Physics.addStaticBox(x - 2, z - 36, 11, 50);
      K.Physics.addStaticBox(x - 2, z + 36, 11, 48);
    },


    buildCivilHospitalOutpost(scene, x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.72 });
      const redMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.4 });
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(18, 10, 14), wallMat);
      bldg.position.set(0, 5, -8); bldg.castShadow = true; bldg.receiveShadow = true; g.add(bldg);

      // Glowing Red Medical Cross
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.25), redMat);
      crossH.position.set(0, 7.6, -0.8);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.4, 0.25), redMat);
      crossV.position.set(0, 7.6, -0.8);
      g.add(crossH, crossV);

      const board = K.Textures.createShopBoard('CIVIL HOSPITAL OUTPOST', 'સિવિલ હોસ્પિટલ · HEAL & ARMOR [T]', '#1E1B1B', '#EF4444', 14, 2.2);
      board.position.set(0, 4.4, -0.75);
      g.add(board);

      const healRing = new THREE.Mesh(
        new THREE.RingGeometry(2.6, 3.4, 24),
        new THREE.MeshBasicMaterial({ color: 0x22C55E, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      healRing.rotation.x = -Math.PI / 2;
      healRing.position.set(0, 0.145, 5);
      g.add(healRing);

      scene.add(g);
      K.Physics.addStaticBox(x, z - 8, 18, 14);
    },

    buildImtiazGarage(scene, x, z) {
      const bay = new THREE.Mesh(
        new THREE.RingGeometry(2.6, 3.4, 24),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
      );
      bay.rotation.x = -Math.PI / 2;
      bay.position.set(x - 3, 0.14, z);
      scene.add(bay);
      const board = K.Textures.createShopBoard("IMTIAZ'S GARAGE · FREE TIRE FIX", 'ઇમ્તિયાઝ ગેરેજ · ટાયર પંચર', '#111827', '#FACC15', 6.4, 1.35);
      board.position.set(x + 6, 4.2, z);
      board.rotation.y = -Math.PI / 2;
      scene.add(board);
    },

    buildKalupurTower(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const buffStone = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#C9A679'), roughness: 0.84 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0xF3EDE2, roughness: 0.75 });
      const quoinMat = new THREE.MeshStandardMaterial({ color: 0x9F5838, roughness: 0.82 });
      const archDark = new THREE.MeshStandardMaterial({ color: 0x1F1A17, roughness: 0.9 });

      const island = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.1, 0.36, 20), new THREE.MeshStandardMaterial({ color: 0x78716C, roughness: 0.9 }));
      island.position.y = 0.18; island.receiveShadow = true; g.add(island);

      [
        { y: 2.3, w: 5.4, h: 4.2 }, { y: 6.5, w: 4.8, h: 4.2 },
        { y: 10.6, w: 4.3, h: 4.0 }, { y: 14.8, w: 4.6, h: 4.4 }
      ].forEach((tr, idx) => {
        const block = new THREE.Mesh(new THREE.BoxGeometry(tr.w, tr.h, tr.w), buffStone);
        block.position.y = tr.y; block.castShadow = true; block.receiveShadow = true; g.add(block);
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(tr.w + 0.45, 0.28, tr.w + 0.45), trimMat);
        cornice.position.y = tr.y + tr.h / 2; g.add(cornice);
        const hw = tr.w / 2;
        [[-hw, -hw], [hw, -hw], [-hw, hw], [hw, hw]].forEach(([cx, cz]) => {
          const q = new THREE.Mesh(new THREE.BoxGeometry(0.42, tr.h, 0.42), quoinMat);
          q.position.set(cx, tr.y, cz); g.add(q);
        });
        if (idx < 3) {
          [[0, hw + 0.04, 0], [0, -hw - 0.04, Math.PI], [hw + 0.04, 0, Math.PI / 2], [-hw - 0.04, 0, -Math.PI / 2]].forEach(([wx, wz, ry]) => {
            const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.9), archDark);
            win.position.set(wx, tr.y, wz); win.rotation.y = ry; g.add(win);
          });
        }
      });

      const clockTex = K.Textures.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#FFFDF5'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 116, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#78350F'; ctx.lineWidth = 12; ctx.stroke();
        ctx.fillStyle = '#1C1917';
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(W / 2 + Math.sin(a) * 90, H / 2 - Math.cos(a) * 90, i % 3 === 0 ? 7 : 4, 0, Math.PI * 2); ctx.fill();
        }
      });
      const clockMat = new THREE.MeshBasicMaterial({ map: clockTex });
      const handMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
      [[0, 14.8, 2.34, 0], [0, 14.8, -2.34, Math.PI], [2.34, 14.8, 0, Math.PI / 2], [-2.34, 14.8, 0, -Math.PI / 2]].forEach((f) => {
        const dialGrp = new THREE.Group(); dialGrp.position.set(f[0], f[1], f[2]); dialGrp.rotation.y = f[3];
        dialGrp.add(new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.1), clockMat));
        const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.04), handMat); minHand.position.set(0, 0.42, 0.03);
        const minPivot = new THREE.Group(); minPivot.add(minHand); dialGrp.add(minPivot);
        const hrHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.04), handMat); hrHand.position.set(0, 0.28, 0.04);
        const hrPivot = new THREE.Group(); hrPivot.rotation.z = -1.1; hrPivot.add(hrHand); dialGrp.add(hrPivot);
        this.clockHands.push({ minPivot, hrPivot });
        g.add(dialGrp);
      });

      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 5.2, 4), new THREE.MeshStandardMaterial({ color: 0x7C2D12, roughness: 0.65 }));
      roof.position.y = 19.6; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2.2, 8), trimMat); spire.position.y = 23.0; g.add(spire);
      const sign = K.Textures.createShopBoard('KALUPUR TOWER · EST. 1925', 'કાલુપુર ટાવર', '#161821', '#E29B47', 6.2, 1.55);
      sign.position.set(0, 4.2, 2.85); g.add(sign);

      scene.add(g); K.Physics.addStaticBox(x, z, 6.2, 6.2);
    },

    buildSwaminarayanMandir(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const teakWood = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#9E4A24'), roughness: 0.78 });
      const paintedYellow = new THREE.MeshStandardMaterial({ color: 0xF5C35B, roughness: 0.65 });
      const paintedRed = new THREE.MeshStandardMaterial({ color: 0xB91C1C, roughness: 0.68 });
      const paintedTeal = new THREE.MeshStandardMaterial({ color: 0x0F766E, roughness: 0.65 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.75, roughness: 0.25 });

      const courtyard = new THREE.Mesh(new THREE.BoxGeometry(36, 0.48, 28), new THREE.MeshStandardMaterial({ color: 0xEAE0D0, roughness: 0.78 }));
      courtyard.position.y = 0.24; courtyard.receiveShadow = true; g.add(courtyard);
      const hall = new THREE.Mesh(new THREE.BoxGeometry(28, 9.2, 14), paintedYellow);
      hall.position.set(0, 5.1, -5); hall.castShadow = true; hall.receiveShadow = true; g.add(hall);
      for (let px = -11; px <= 11; px += 3.6) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 6.2, 10), teakWood);
        col.position.set(px, 3.6, 2.6); col.castShadow = true; g.add(col);
      }
      const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(26, 0.9, 3.2), paintedRed);
      porticoRoof.position.set(0, 6.9, 2.4); porticoRoof.castShadow = true; g.add(porticoRoof);

      [-8.2, 0, 8.2].forEach((dx, idx) => {
        const isCenter = idx === 1, shH = isCenter ? 10.5 : 7.4, shR = isCenter ? 4.2 : 3.2;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(shR * 0.78, shR, shH * 0.55, 12), paintedYellow);
        base.position.set(dx, 9.7 + shH * 0.27, -5); base.castShadow = true; g.add(base);
        const top = new THREE.Mesh(new THREE.ConeGeometry(shR * 0.78, shH * 0.52, 12), paintedRed);
        top.position.set(dx, 9.7 + shH * 0.78, -5); top.castShadow = true; g.add(top);
        const kalash = new THREE.Mesh(new THREE.SphereGeometry(isCenter ? 0.65 : 0.48, 12, 10), goldMat);
        kalash.position.set(dx, 9.7 + shH + 0.45, -5); g.add(kalash);
        if (isCenter) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.8, 6), goldMat);
          pole.position.set(0, 9.7 + shH + 2.4, -5); g.add(pole);
          const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ color: 0xF97316, side: THREE.DoubleSide }));
          flag.position.set(1.3, 9.7 + shH + 3.6, -5); this.templeFlag = flag; g.add(flag);
        }
      });

      [-4.2, 4.2].forEach((gx) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(3.6, 7.6, 4.2), paintedYellow);
        pier.position.set(gx, 4.1, 12.5); pier.castShadow = true; g.add(pier);
        const chhatri = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), paintedTeal);
        chhatri.position.set(gx, 8.8, 12.5); g.add(chhatri);
      });
      const gateArch = new THREE.Mesh(new THREE.BoxGeometry(12.2, 2.4, 4.4), paintedRed);
      gateArch.position.set(0, 7.8, 12.5); gateArch.castShadow = true; g.add(gateArch);
      const sign = K.Textures.createShopBoard('SHREE SWAMINARAYAN MANDIR KALUPUR', 'શ્રી સ્વામિનારાયણ મંદિર કાલુપુર · 1822', '#23140D', '#F5B041', 14.5, 2.5);
      sign.position.set(0, 9.6, 14.9); g.add(sign);

      scene.add(g);
      K.Physics.addStaticBox(x, z - 5, 28, 15);
      K.Physics.addStaticBox(x - 4.2, z + 12.5, 3.6, 4.2);
      K.Physics.addStaticBox(x + 4.2, z + 12.5, 3.6, 4.2);
    },

    buildPanchkuvaDarwaza(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const stoneMat = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#B87D4E'), roughness: 0.88 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x8C522B, roughness: 0.85 });
      [-9.6, -5.0, 5.0, 9.6].forEach((pz) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(4.6, 10.2, 2.2), stoneMat);
        pier.position.set(0, 5.1, pz); pier.castShadow = true; pier.receiveShadow = true; g.add(pier);
        K.Physics.addStaticBox(x, z + pz, 4.6, 2.2);
      });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(5.0, 3.4, 21.8), stoneMat);
      lintel.position.set(0, 11.4, 0); lintel.castShadow = true; g.add(lintel);
      for (let mz = -9.6; mz <= 9.6; mz += 2.4) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 1.3), trimMat);
        merlon.position.set(0, 13.6, mz); merlon.castShadow = true; g.add(merlon);
      }
      const signW = K.Textures.createShopBoard('PANCHKUVA DARWAZA · 1871', 'પાંચકુવા દરવાજા', '#1E1610', '#E29B47', 11.5, 2.1);
      signW.position.set(-2.6, 11.4, 0); signW.rotation.y = -Math.PI / 2; g.add(signW);
      const signE = signW.clone(); signE.position.set(2.6, 11.4, 0); signE.rotation.y = Math.PI / 2; g.add(signE);
      scene.add(g);
    },

    buildTankshalCityMarket(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const marketTex = K.Textures.createOldCityBuildingTexture('#334155', '#0284C7', '#FDE68A');
      const mainHall = new THREE.Mesh(new THREE.BoxGeometry(38, 13.5, 24), new THREE.MeshStandardMaterial({ map: marketTex, roughness: 0.68 }));
      mainHall.position.y = 6.75; mainHall.castShadow = true; mainHall.receiveShadow = true; g.add(mainHall);
      const awning = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 22), new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.55, metalness: 0.35 }));
      awning.position.set(-20.4, 3.8, 0); awning.rotation.z = 0.25; awning.castShadow = true; g.add(awning);
      const sign = K.Textures.createShopBoard('TANKSHAL CITY MARKET', 'હોલસેલ કાપડ બજાર · ટંકશાળ', '#0F172A', '#38BDF8', 15, 2.7);
      sign.position.set(-19.2, 8.8, 0); sign.rotation.y = -Math.PI / 2; g.add(sign);
      scene.add(g); K.Physics.addStaticBox(x, z, 38, 24);
    },

    buildHotelsAndBlocks(scene) {
      const buildings = [
        { x: -158, z: -22, w: 16, h: 13, d: 11, wall: '#4338CA', shut: '#64748B', label: 'SUNSHINE DORMITORY', gu: 'સનશાઇન ડોર્મિટરી', col: '#A78BFA', face: 'S' },
        { x: -82, z: -32, w: 16, h: 16, d: 12, wall: '#475569', shut: '#D95D39', label: 'HOTEL GITANJALI', gu: 'હોટેલ ગીતાંજલિ', col: '#F472B6', face: 'S' },
        { x: 4, z: -22, w: 14, h: 14, d: 11, wall: '#57534E', shut: '#0284C7', label: 'KALUPUR GUEST HOUSE', gu: 'કાલુપુર ગેસ્ટ હાઉસ', col: '#F472B6', face: 'S' },
        { x: 50, z: -16, w: 18, h: 16, d: 12, wall: '#334155', shut: '#E29B47', label: 'HOTEL SAGAR INN', gu: 'હોટેલ સાગર ઇન', col: '#FB7185', face: 'S' },
        { x: 176, z: -104, w: 14, h: 15, d: 14, wall: '#475569', shut: '#DB2777', label: 'SHREE MAHAVIR GUEST HOUSE', gu: 'શ્રી મહાવીર ગેસ્ટ હાઉસ', col: '#F472B6', face: 'W' },
        { x: -178, z: 62, w: 26, h: 13, d: 30, wall: '#6B5B4B', shut: '#B45309', label: 'JAYANTI DALAL TEXTILES', gu: 'જયંતી દલાલ રોડ', col: '#E29B47', face: 'E', pol: true },
        { x: -16, z: 48, w: 26, h: 14, d: 24, wall: '#57534E', shut: '#15803D', label: 'KALUPUR KAPAD BAZAR', gu: 'કાપડ બજાર', col: '#4ADE80', face: 'N', pol: true },
        { x: 36, z: 46, w: 26, h: 15, d: 24, wall: '#44403C', shut: '#0369A1', label: 'REVDI WHOLESALE MART', gu: 'રેવડી બજાર', col: '#38BDF8', face: 'N' },
        { x: 86, z: 46, w: 22, h: 15, d: 22, wall: '#334155', shut: '#D97706', label: 'STATION BAZAR STORES', gu: 'સ્ટેશન બજાર', col: '#F59E0B', face: 'N' },
        { x: -14, z: 96, w: 28, h: 13, d: 18, wall: '#4B5563', shut: '#B91C1C', label: 'GANDHI RD BOOKS & FARSAN', gu: 'ગાંધી રોડ બજાર', col: '#F59E0B', face: 'S' },
        { x: 32, z: 94, w: 22, h: 14, d: 18, wall: '#5C4033', shut: '#0F766E', label: 'PANCHKUVA CYCLE MARKET', gu: 'સાયકલ માર્કેટ', col: '#2DD4BF', face: 'S', pol: true },
        { x: 148, z: 34, w: 15, h: 14, d: 13, wall: '#3F3F46', shut: '#CA8A04', label: 'TARPAULIN & CANVAS HUB', gu: 'તાડપત્રી બજાર', col: '#EAB308', face: 'N' },
        { x: -92, z: -84, w: 24, h: 12, d: 18, wall: '#7C5338', shut: '#9A3412', label: 'PANCHPATTI POL HAVELI', gu: 'પાંચપટ્ટી પોળ', col: '#F5B041', face: 'S', pol: true },
        { x: 46, z: -64, w: 22, h: 12, d: 16, wall: '#6D4C3D', shut: '#B45309', label: 'MOTI BALUCHWAD POL', gu: 'મોતી બલુચવાડ પોળ', col: '#4ADE80', face: 'W', pol: true },
        { x: 102, z: -54, w: 24, h: 14, d: 18, wall: '#334155', shut: '#0F766E', label: 'KALUPUR CHOWK PLAZA', gu: 'કાલુપુર ચોક', col: '#2DD4BF', face: 'S' },
        { x: 102, z: -86, w: 18, h: 13, d: 14, wall: '#5C4033', shut: '#D95D39', label: 'POLE RD CARVINGS', gu: 'પોળ રોડ', col: '#E29B47', face: 'N', pol: true }
      ];

      const woodMat = new THREE.MeshStandardMaterial({ color: 0x4A2811, roughness: 0.85 });
      const acMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.5, metalness: 0.3 });
      const tankMat = new THREE.MeshStandardMaterial({ color: 0x111319, roughness: 0.65 });
      const awningColors = [0x0369A1, 0x15803D, 0xB45309, 0x991B1B];

      buildings.forEach((b, idx) => {
        const g = new THREE.Group(); g.position.set(b.x, 0, b.z);
        const tex = K.Textures.createOldCityBuildingTexture(b.wall, b.shut, '#FDE68A');
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.76 }));
        mesh.position.y = b.h / 2; mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.5, 12), tankMat);
        tank.position.set(b.w * 0.25, b.h + 0.75, -b.d * 0.2); g.add(tank);

        const awnMat = new THREE.MeshStandardMaterial({ color: awningColors[idx % awningColors.length], roughness: 0.55, metalness: 0.3 });
        const isZFace = b.face === 'S' || b.face === 'N';
        const signDir = (b.face === 'S' || b.face === 'E') ? 1 : -1;

        if (isZFace) {
          const awn = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.88, 0.14, 1.8), awnMat);
          awn.position.set(0, 3.6, signDir * (b.d / 2 + 0.85)); awn.rotation.x = signDir * 0.22; g.add(awn);
          for (let ax = -b.w * 0.3; ax <= b.w * 0.3; ax += b.w * 0.3) {
            const ac = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.45), acMat);
            ac.position.set(ax, 7.6, signDir * (b.d / 2 + 0.24)); g.add(ac);
          }
          if (b.pol) {
            const jh = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.55, 2.6, 1.35), woodMat);
            jh.position.set(0, 7.2, signDir * (b.d / 2 + 0.65)); jh.castShadow = true; g.add(jh);
          }
        } else {
          const awn = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, b.d * 0.88), awnMat);
          awn.position.set(signDir * (b.w / 2 + 0.85), 3.6, 0); awn.rotation.z = -signDir * 0.22; g.add(awn);
        }

        const board = K.Textures.createShopBoard(b.label, b.gu, '#111319', b.col, Math.min((isZFace ? b.w : b.d) * 0.78, 12), 2.0);
        if (b.face === 'S') board.position.set(0, 5.2, b.d / 2 + 0.16);
        else if (b.face === 'N') { board.position.set(0, 5.2, -b.d / 2 - 0.16); board.rotation.y = Math.PI; }
        else if (b.face === 'E') { board.position.set(b.w / 2 + 0.16, 5.2, 0); board.rotation.y = Math.PI / 2; }
        else { board.position.set(-b.w / 2 - 0.16, 5.2, 0); board.rotation.y = -Math.PI / 2; }
        g.add(board);

        scene.add(g); K.Physics.addStaticBox(b.x, b.z, b.w, b.d);
      });
    },

    buildChabutra(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const stone = new THREE.MeshStandardMaterial({ color: 0xD4B595, roughness: 0.82 });
      const wood = new THREE.MeshStandardMaterial({ color: 0x8C3B2B, roughness: 0.75 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 1.0, 8), stone); base.position.y = 0.5; base.castShadow = true; g.add(base);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 4.4, 8), stone); pillar.position.y = 3.1; pillar.castShadow = true; g.add(pillar);
      const house = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.95, 1.4, 8), wood); house.position.y = 5.9; house.castShadow = true; g.add(house);
      const dome = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 8), stone); dome.position.y = 7.4; dome.castShadow = true; g.add(dome);
      scene.add(g); K.Physics.addStaticCircle(x, z, 1.35);
    },

    buildOverheadUtilityWires(scene) {
      const wireMat = new THREE.LineBasicMaterial({ color: 0x18181B, transparent: true, opacity: 0.72 });
      [
        [[-158, 7.2, -16], [-156, 7.2, 8]], [[-82, 7.5, -24], [-76, 7.5, 8]],
        [[50, 7.5, -8], [46, 7.5, 22]], [[-16, 7.0, 105], [-16, 7.0, 140]],
        [[32, 7.0, 104], [32, 7.0, 138]], [[-92, 6.8, -74], [-40, 6.8, -68]],
        [[46, 6.8, -56], [102, 6.8, -46]], [[-108, 7.2, 56], [-86, 7.2, 72]]
      ].forEach(([a, b]) => {
        for (let k = 0; k < 2; k++) {
          const pts = [], sag = 0.85 + k * 0.45;
          for (let i = 0; i <= 10; i++) {
            const t = i / 10;
            pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t));
          }
          scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
        }
      });
    },

    buildStreetClutterAndProps(scene) {
      const crateMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.85 });
      const coneMat = new THREE.MeshStandardMaterial({ color: 0xD95D39, roughness: 0.5 });
      const canMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.82, roughness: 0.25 });
      const fruitMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.5 });

      for (let i = 0; i < 10; i++) {
        const cx = -100 + (i % 5) * 1.6, cz = 78 + Math.floor(i / 5) * 1.6;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), crateMat);
        m.position.set(cx, 0.55, cz); m.castShadow = true; scene.add(m);
        K.Physics.props.push({ mesh: m, pos: new THREE.Vector3(cx, 0.55, cz), vel: new THREE.Vector3(), r: 0.55, spin: 0 });
      }
      for (let i = 0; i < 10; i++) {
        const kx = 166 + (i % 2) * 1.4, kz = -18 + i * 7;
        const m = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 10), coneMat);
        m.position.set(kx, 0.5, kz); m.castShadow = true; scene.add(m);
        K.Physics.props.push({ mesh: m, pos: new THREE.Vector3(kx, 0.5, kz), vel: new THREE.Vector3(), r: 0.35, spin: 0 });
      }
      for (let i = 0; i < 6; i++) {
        const mx = -14 + (i % 3) * 0.9, mz = -61 + Math.floor(i / 3) * 0.9;
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.72, 12), canMat);
        m.position.set(mx, 0.44, mz); m.castShadow = true; scene.add(m);
        K.Physics.props.push({ mesh: m, pos: new THREE.Vector3(mx, 0.44, mz), vel: new THREE.Vector3(), r: 0.3, spin: 0 });
      }
      for (let i = 0; i < 6; i++) {
        const fx = 66 + (i % 3) * 0.7, fz = 116 + Math.floor(i / 3) * 0.7;
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), fruitMat);
        m.position.set(fx, 0.32, fz); m.castShadow = true; scene.add(m);
        K.Physics.props.push({ mesh: m, pos: new THREE.Vector3(fx, 0.32, fz), vel: new THREE.Vector3(), r: 0.26, spin: 0 });
      }

      const lari = new THREE.Group(); lari.position.set(-16, 0, -64);
      const cartBed = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 1.4), crateMat); cartBed.position.y = 0.85; cartBed.castShadow = true; lari.add(cartBed);
      const ket = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0xD97706, metalness: 0.7, roughness: 0.3 }));
      ket.position.set(-0.5, 1.25, 0); lari.add(ket);
      scene.add(lari); K.Physics.addStaticBox(-16, -64, 2.5, 1.5);
    },

    buildPigeonsAndDogs(scene) {
      this.pigeons = [];
      const pMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.7 });
      const wingMat = new THREE.MeshStandardMaterial({ color: 0x64748B, roughness: 0.7 });
      [
        { x: 28, z: -80 }, { x: 31, z: -81 }, { x: 29, z: -83 }, { x: 32, z: -82 },
        { x: -144, z: -64 }, { x: -142, z: -65 }, { x: -145, z: -63 }, { x: -141, z: -63 },
        { x: 170, z: 164 }, { x: 172, z: 170 }, { x: -10, z: -56 }, { x: 184, z: 62 }
      ].forEach((sp, idx) => {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), pMat); body.scale.set(0.85, 0.9, 1.45); body.position.y = 0.14; g.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), pMat); head.position.set(0, 0.24, 0.14); g.add(head);
        const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.16), wingMat); wingL.position.set(-0.14, 0.17, 0);
        const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.16), wingMat); wingR.position.set(0.14, 0.17, 0);
        g.add(wingL, wingR); g.position.set(sp.x, 0.12, sp.z); scene.add(g);
        this.pigeons.push({
          mesh: g, wingL, wingR, home: new THREE.Vector3(sp.x, 0.12, sp.z), pos: new THREE.Vector3(sp.x, 0.12, sp.z),
          flyTimer: 0, orbitCenter: new THREE.Vector3(sp.x, 0, sp.z), orbitAngle: idx * 0.7,
          orbitRadius: 12 + (idx % 4) * 3.5, orbitHeight: 7.5 + (idx % 3) * 2.2, orbitDir: idx % 2 === 0 ? 1 : -1, phase: idx * 1.1
        });
      });

      this.dogs = [];
      const dogMat = new THREE.MeshStandardMaterial({ color: 0xB45309, roughness: 0.85 });
      [{ x: -18, z: -50 }, { x: 180, z: 52 }].forEach((dp) => {
        const dg = new THREE.Group();
        const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.56), dogMat); dBody.position.y = 0.28; dBody.castShadow = true;
        const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), dogMat); dHead.position.set(0, 0.44, 0.30); dHead.castShadow = true;
        dg.add(dBody, dHead); dg.position.set(dp.x, 0, dp.z); scene.add(dg);
        this.dogs.push({ mesh: dg, home: new THREE.Vector3(dp.x, 0, dp.z), angle: 0 });
      });
    },

    scatterPigeons(origin, radius = 14) {
      this.pigeons.forEach((p) => {
        if (p.pos.distanceTo(origin) < radius && p.flyTimer <= 0) {
          p.flyTimer = 8.5 + Math.random() * 4.5;
          p.orbitCenter.set(p.home.x, 0, p.home.z);
          p.orbitAngle = Math.atan2(p.pos.z - p.orbitCenter.z, p.pos.x - p.orbitCenter.x);
        }
      });
    },

    buildWaypointBeam(scene) {
      const g = new THREE.Group();
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 90, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xE29B47, transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
      beam.position.y = 45; g.add(beam);
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.7, 28), new THREE.MeshBasicMaterial({ color: 0xD95D39, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.28; g.add(ring);
      g.visible = false; this.waypointGroup = g; scene.add(g);
    },

    setWaypoint(name, x, z) {
      this.activeWaypoint = { name, x, z };
      this.waypointGroup.position.set(x, 0, z);
      this.waypointGroup.visible = true;
    },

    clearWaypoint() {
      this.activeWaypoint = null;
      this.waypointGroup.visible = false;
    },

    getAreaName(x, z) {
      let closest = null, minDist = Infinity;
      for (const lm of K.LANDMARKS) {
        const d = Math.hypot(x - lm.x, z - lm.z);
        if (d < minDist) { minDist = d; closest = lm; }
      }
      if (minDist < 42) return closest.area;
      if (x > 152) return 'Kalupur Rd · Ahmedabad Jn';
      if (z > 106) return 'Gandhi Rd · Old City';
      if (x < -434) return 'Sabarmati Riverfront · West Bank';
      if (x <= -282 && x >= -418) return Math.abs(z - 22) < 16 ? 'Atal Bridge · Sabarmati Riverfront' : 'Sabarmati River Waterway';
      if (x < -224) return 'Sabarmati Riverfront · East Promenade';
      if (x < -190) return 'Jayanti Dalal Rd';
      return 'Tankshal Rd · Kalupur';
    },

    getNearestRoadName(x, z) {
      let bestName = 'Kalupur Old City', bestDist = Infinity;
      for (const rd of K.KALUPUR_ROADS) {
        for (let i = 0; i < rd.pts.length - 1; i++) {
          const [ax, az] = rd.pts[i], [bx, bz] = rd.pts[i + 1];
          const abx = bx - ax, abz = bz - az, lenSq = abx * abx + abz * abz || 1;
          const t = Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / lenSq));
          const d = Math.hypot(x - (ax + t * abx), z - (az + t * abz));
          if (d < bestDist) { bestDist = d; bestName = rd.name; }
        }
      }
      return bestName;
    },

    update(dt, t, isNight) {
      // Express Train Auto-Cruise when Player is NOT driving it
      if (this.trainObj) {
        const tr = this.trainObj;
        if (K.Player.currentVehicle !== tr) {
          tr.position.z -= tr.autoCruiseSpeed * dt;
          if (tr.position.z < -170) tr.position.z = 160;
          tr.mesh.position.copy(tr.position);
        }
        if (tr.lightBeams) tr.lightBeams.forEach((b) => (b.visible = isNight && tr.lightsOn));
      }

      // Jhulta Minara Resonant Shaking Animation
      if (this.minaretShakeTimer > 0) this.minaretShakeTimer = Math.max(0, this.minaretShakeTimer - dt);
      const swayAmp = this.minaretShakeTimer > 0 ? 0.048 * Math.min(1, this.minaretShakeTimer / 2) : 0.008;
      for (let i = 0; i < this.minarets.length; i++) {
        const mn = this.minarets[i];
        mn.pivot.rotation.z = Math.sin(t * 4.2 - mn.phase) * swayAmp;
        mn.pivot.rotation.x = Math.cos(t * 3.1 - mn.phase) * swayAmp * 0.45;
      }

      if (this.templeFlag) this.templeFlag.rotation.y = Math.sin(t * 3.8) * 0.25;
      for (const ch of this.clockHands) {
        ch.minPivot.rotation.z = -t * 0.12;
        ch.hrPivot.rotation.z = -1.1 - t * 0.01;
      }
      if (this.waypointGroup && this.waypointGroup.visible) this.waypointGroup.rotation.y = t * 1.4;
      for (let i = 0; i < this.lampHalos.length; i++) this.lampHalos[i].visible = isNight;

      for (let i = 0; i < this.pigeons.length; i++) {
        const p = this.pigeons[i];
        if (p.flyTimer > 0) {
          p.flyTimer -= dt;
          const angSpeed = (4.8 / p.orbitRadius) * p.orbitDir;
          p.orbitAngle += angSpeed * dt;
          const targetX = p.orbitCenter.x + Math.cos(p.orbitAngle) * p.orbitRadius;
          const targetZ = p.orbitCenter.z + Math.sin(p.orbitAngle) * p.orbitRadius;
          const targetY = p.flyTimer > 1.8
            ? p.orbitHeight + Math.sin(t * 1.4 + p.phase) * 0.7
            : p.home.y + (p.flyTimer / 1.8) * (p.orbitHeight - p.home.y);
          const dx = targetX - p.pos.x, dy = targetY - p.pos.y, dz = targetZ - p.pos.z;
          p.pos.x += dx * Math.min(1, dt * 2.6);
          p.pos.y += dy * Math.min(1, dt * 2.2);
          p.pos.z += dz * Math.min(1, dt * 2.6);
          p.mesh.rotation.y = Math.atan2(dx, dz);
          p.mesh.rotation.z = -p.orbitDir * 0.24;
          p.mesh.rotation.x = Math.max(-0.25, Math.min(0.25, -dy * 0.12));
          const glideWindow = Math.sin(t * 1.8 + p.phase) > 0.45 && p.flyTimer < 6.5;
          const flap = glideWindow ? 0.08 : Math.sin(t * 11.5 + p.phase) * 0.52;
          p.wingL.rotation.z = flap; p.wingR.rotation.z = -flap;
        } else {
          p.pos.x += (p.home.x - p.pos.x) * Math.min(1, dt * 2.2);
          p.pos.z += (p.home.z - p.pos.z) * Math.min(1, dt * 2.2);
          p.pos.y = p.home.y + Math.abs(Math.sin(t * 3.5 + p.phase)) * 0.025;
          p.mesh.rotation.set(0, p.mesh.rotation.y, 0);
          p.wingL.rotation.z = 0; p.wingR.rotation.z = 0;
        }
        p.mesh.position.copy(p.pos);
      }

      for (let i = 0; i < this.dogs.length; i++) {
        const d = this.dogs[i];
        d.angle += dt * 0.55;
        d.mesh.position.x = d.home.x + Math.cos(d.angle) * 2.4;
        d.mesh.position.z = d.home.z + Math.sin(d.angle) * 2.4;
        d.mesh.rotation.y = -d.angle;
      }
    }
  };

  K.Map = KalupurMap;
})(window.KALUPUR);
