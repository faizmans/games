window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const METRO_X = 186;           // Underground Blue Line Tunnel Spine X
  const METRO_FLOOR_Y = -10.5;   // Underground Platform & Concourse Floor
  const METRO_CEIL_Y = -3.8;     // Spacious 6.7m High Underground Vault Ceiling
  const TRACK_X = 191.5;         // Track center on east side of platform
  const PLAT_MIN_X = 179.2;      // West concourse wall
  const PLAT_EDGE_X = 188.6;     // Yellow safety platform edge

  // 4 Underground Blue Line Stations with Glowing Street-Level Escalator Portals!
  const STATIONS = [
    {
      id: 'shahpur', name: 'Shahpur Metro', gu: 'શાહપુર મેટ્રો · BLUE LINE',
      z: -148, portalZ: -162, color: '#38BDF8'
    },
    {
      id: 'gheekanta', name: 'Gheekanta Metro', gu: 'ઘીકાંટા મેટ્રો · BLUE LINE',
      z: -38, portalZ: -52, color: '#0EA5E9'
    },
    {
      id: 'kalupur', name: 'Kalupur Metro (Ahmedabad Jn)', gu: 'કાલુપુર મેટ્રો સ્ટેશન · BLUE LINE',
      z: 108, portalZ: 88, color: '#2563EB'
    },
    {
      id: 'kankaria_east', name: 'Kankaria East Metro', gu: 'કાંકરિયા પૂર્વ મેટ્રો · BLUE LINE',
      z: 266, portalZ: 248, color: '#06B6D4'
    }
  ];

  // Escalator Geometry: Each station has a glowing sloped shaft from (portalZ, y=0) -> (portalZ + 14, y=-10.5)
  const ESC_LEN = 14.0;
  const ESC_HALF_W = 2.6;

  function buildMetroTrainMesh() {
    const grp = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.22, metalness: 0.42 });
    const blueStripe = new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.28, metalness: 0.5 });
    const darkGlass = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.08, metalness: 0.9 });
    const innerGlow = new THREE.MeshBasicMaterial({ color: 0xBAE6FD });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xE0F2FE });
    const blMat = new THREE.MeshBasicMaterial({ color: 0xEF4444 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });

    const headlights = [], brakeLights = [], lightBeams = [];

    // 3-Car Articulated Ahmedabad Metro Rake (Lead Car + Middle Car + Rear Car)
    [-11.8, 0, 11.8].forEach((cz, idx) => {
      const car = new THREE.Group();
      car.position.z = cz;

      const body = new THREE.Mesh(new THREE.BoxGeometry(2.9, 3.15, 11.0), whiteMat);
      body.position.y = 1.95; body.castShadow = true; car.add(body);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.56, 11.05), blueStripe);
      stripe.position.y = 1.25; car.add(stripe);

      const roofAC = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.34, 9.4), steelMat);
      roofAC.position.y = 3.65; car.add(roofAC);

      // Illuminated Side Passenger Windows & Doors
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(2.95, 1.05, 9.6), darkGlass);
      winBand.position.y = 2.38; car.add(winBand);

      [-3.2, 0, 3.2].forEach((dz) => {
        const doorGlow = new THREE.Mesh(new THREE.BoxGeometry(2.98, 1.85, 1.25), innerGlow);
        doorGlow.position.set(0, 1.92, dz); car.add(doorGlow);
      });

      // Bogie undercarriage
      [-3.4, 3.4].forEach((bz) => {
        const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 2.2), steelMat);
        bogie.position.set(0, 0.32, bz); car.add(bogie);
      });

      // Side GMRC & ZYRAC Branding Banner on middle car
      if (idx === 1) {
        const adL = K.Textures.createShopBoard('AHMEDABAD METRO · BLUE LINE', 'POWERED BY ZYRAC · zyrac.in', '#0B1324', '#38BDF8', 7.4, 0.86);
        adL.position.set(-1.49, 1.26, 0); adL.rotation.y = -Math.PI / 2; car.add(adL);
        const adR = adL.clone(); adR.position.x = 1.49; adR.rotation.y = Math.PI / 2; car.add(adR);
      }

      // Aerodynamic Nose Cab on Lead (-11.8) & Rear (+11.8) cars
      if (idx === 0 || idx === 2) {
        const dirSign = idx === 0 ? -1 : 1;
        const nose = new THREE.Mesh(new THREE.BoxGeometry(2.86, 2.8, 1.2), blueStripe);
        nose.position.set(0, 1.85, dirSign * 5.8); car.add(nose);
        const cabWin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 0.16), darkGlass);
        cabWin.position.set(0, 2.35, dirSign * 6.44); car.add(cabWin);
        const dest = K.Textures.createShopBoard('BLUE LINE · KALUPUR', 'SHAHPUR ↔ KANKARIA EAST', '#090D16', '#38BDF8', 2.2, 0.42);
        dest.position.set(0, 3.12, dirSign * 6.44);
        if (dirSign < 0) dest.rotation.y = Math.PI;
        car.add(dest);

        [-0.95, 0.95].forEach((hx) => {
          const hl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.20, 0.10), hlMat.clone());
          hl.position.set(hx, 1.12, dirSign * 6.46); car.add(hl);
          headlights.push(hl);
        });
      }

      grp.add(car);
    });

    // Flexible rubber gangway bellows between the 3 cars
    [-5.9, 5.9].forEach((gz) => {
      const bellow = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.7, 1.2), steelMat);
      bellow.position.set(0, 1.9, gz); grp.add(bellow);
    });

    const beamN = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 22),
      new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })
    );
    beamN.rotation.x = -Math.PI / 2; beamN.position.set(0, 0.25, -28);
    grp.add(beamN);
    lightBeams.push(beamN);

    grp.userData = { wheels: [], frontWheelPivots: [], headlights, brakeLights, lightBeams };
    return grp;
  }

  const Metro = {
    scene: null,
    stations: STATIONS,
    metroTrain: null,
    turnstileFlaps: [],
    escalatorSteps: [],
    stationAnnounced: '',
    autoWaitTimer: 0,
    autoDir: 1, // +1 south toward Kankaria East, -1 north toward Shahpur

    build(scene) {
      this.scene = scene;
      this.turnstileFlaps = [];
      this.escalatorSteps = [];

      this.buildTunnel(scene);
      STATIONS.forEach((st) => this.buildStation(scene, st));
      this.buildMetroTrain(scene);
    },

    buildTunnel(scene) {
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.82 });
      const ceilMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.85 });
      const trackBedMat = new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.92 });
      const railMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.88, roughness: 0.22 });
      const blueLed = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });

      const tLen = 490;
      const tMidZ = 55;

      // Trackbed Floor
      const bed = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.4, tLen), trackBedMat);
      bed.position.set(TRACK_X, METRO_FLOOR_Y - 0.55, tMidZ);
      scene.add(bed);

      // Tunnel East Wall, Ceiling & Twin Steel Rails
      const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.2, tLen), wallMat);
      eastWall.position.set(TRACK_X + 4.4, METRO_FLOOR_Y + 3.4, tMidZ);
      const ceil = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.5, tLen), ceilMat);
      ceil.position.set(METRO_X + 1.5, METRO_CEIL_Y + 0.25, tMidZ);
      scene.add(eastWall, ceil);

      [TRACK_X - 0.95, TRACK_X + 0.95].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, tLen), railMat);
        rail.position.set(rx, METRO_FLOOR_Y - 0.28, tMidZ);
        scene.add(rail);
      });

      // Continuous Glowing Blue-Line LED Strip along Tunnel Wall & Ceiling Rib Arches
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, tLen), blueLed);
      strip.position.set(TRACK_X + 4.05, METRO_FLOOR_Y + 2.8, tMidZ);
      scene.add(strip);

      const ledLampMat = new THREE.MeshBasicMaterial({ color: 0xE0F2FE });
      for (let z = -180; z <= 290; z += 18) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.4), ledLampMat);
        lamp.position.set(METRO_X + 2.0, METRO_CEIL_Y - 0.08, z);
        scene.add(lamp);
      }
    },

    buildStation(scene, st) {
      const T = K.Textures;
      const g = new THREE.Group();
      scene.add(g);

      const tileTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2;
        for (let i = 0; i < W; i += 32) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke();
        }
      });
      tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
      tileTex.repeat.set(4, 12);

      const platMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.45, metalness: 0.15 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.6 });
      const blueMat = new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.35, metalness: 0.55 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.36, roughness: 0.08, metalness: 0.85 });
      const yellowSafety = new THREE.MeshBasicMaterial({ color: 0xFACC15 });
      const ledMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });

      // 1. STREET-LEVEL GLOWING METRO ENTRANCE CANOPY (y = 0)
      const portalGrp = new THREE.Group();
      portalGrp.position.set(METRO_X - 2.0, 0, st.portalZ);

      const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 8.6), blueMat);
      canopyRoof.position.set(0, 4.1, 2.2); canopyRoof.castShadow = true; portalGrp.add(canopyRoof);
      const canopyGlow = new THREE.Mesh(new THREE.BoxGeometry(6.95, 0.12, 8.75), ledMat);
      canopyGlow.position.set(0, 3.92, 2.2); portalGrp.add(canopyGlow);

      [[-3.1, -1.8], [3.1, -1.8], [-3.1, 6.2], [3.1, 6.2]].forEach(([px, pz]) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.1, 8), wallMat);
        col.position.set(px, 2.05, pz); portalGrp.add(col);
      });

      const portalSign = T.createShopBoard(`METRO · ${st.name.toUpperCase()}`, `${st.gu} · WALK DOWN ESCALATOR`, '#0B1324', '#38BDF8', 6.4, 1.35);
      portalSign.position.set(0, 4.95, -2.1); portalSign.rotation.y = Math.PI; portalGrp.add(portalSign);
      const portalSignBack = portalSign.clone();
      portalSignBack.position.set(0, 4.95, 6.5); portalSignBack.rotation.y = 0; portalGrp.add(portalSignBack);

      // Glowing Cyan Entrance Guide Ring on Street Level
      const entryRing = new THREE.Mesh(
        new THREE.RingGeometry(1.6, 2.2, 24),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      entryRing.rotation.x = -Math.PI / 2; entryRing.position.set(0, 0.15, -2.8);
      portalGrp.add(entryRing);
      g.add(portalGrp);

      // 2. GLOWING SLOPED ESCALATOR SHAFT (portalZ -> portalZ + 14, y: 0 -> -10.5m)
      const escMidZ = st.portalZ + ESC_LEN * 0.5;
      const escDiag = Math.hypot(ESC_LEN, Math.abs(METRO_FLOOR_Y));
      const escTilt = Math.atan2(Math.abs(METRO_FLOOR_Y), ESC_LEN);

      const rampDeck = new THREE.Mesh(
        new THREE.BoxGeometry(ESC_HALF_W * 2, 0.35, escDiag + 0.6),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 })
      );
      rampDeck.position.set(METRO_X - 2.0, METRO_FLOOR_Y * 0.5 - 0.18, escMidZ);
      rampDeck.rotation.x = escTilt;
      g.add(rampDeck);

      // Glowing Cyan Glass Escalator Handrails & Animated Step Strips
      [-ESC_HALF_W, 0, ESC_HALF_W].forEach((ox) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, escDiag), glassMat);
        rail.position.set(METRO_X - 2.0 + ox, METRO_FLOOR_Y * 0.5 + 0.55, escMidZ);
        rail.rotation.x = escTilt;
        g.add(rail);
        const railLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, escDiag), ledMat);
        railLed.position.set(METRO_X - 2.0 + ox, METRO_FLOOR_Y * 0.5 + 1.08, escMidZ);
        railLed.rotation.x = escTilt;
        g.add(railLed);
      });

      // Animated Glowing Step Bars moving down/up the escalators!
      for (let s = 0; s < 10; s++) {
        const frac = s / 10;
        const stepBar = new THREE.Mesh(new THREE.BoxGeometry(ESC_HALF_W * 1.85, 0.08, 0.24), ledMat);
        g.add(stepBar);
        this.escalatorSteps.push({ mesh: stepBar, st, frac });
      }

      // 3. UNDERGROUND CONCOURSE & PLATFORM HALL (y = -10.5m)
      const hallLen = 46;
      const plat = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.5, hallLen), platMat);
      plat.position.set(METRO_X - 2.2, METRO_FLOOR_Y - 0.25, st.z);
      plat.receiveShadow = true;
      g.add(plat);

      // Yellow Tactile Safety Line along Platform Edge
      const tact = new THREE.Mesh(new THREE.PlaneGeometry(0.45, hallLen), yellowSafety);
      tact.rotation.x = -Math.PI / 2;
      tact.position.set(PLAT_EDGE_X - 0.35, METRO_FLOOR_Y + 0.02, st.z);
      g.add(tact);

      // West Station Wall + Illuminated Station Nameplate + ZYRAC Metro Lightbox!
      const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.8, hallLen), wallMat);
      westWall.position.set(PLAT_MIN_X - 0.25, METRO_FLOOR_Y + 3.4, st.z);
      g.add(westWall);

      const stBoard = T.createShopBoard(st.name.toUpperCase(), `${st.gu} · BOARD METRO [E]`, '#090D16', st.color, 11.5, 2.0);
      stBoard.position.set(PLAT_MIN_X + 0.1, METRO_FLOOR_Y + 3.6, st.z);
      stBoard.rotation.y = Math.PI / 2;
      g.add(stBoard);

      // Unique ZYRAC Underground Metro Lightbox Ad at Every Station!
      const zAd = T.createShopBoard('ZYRAC · SOFTWARE BY FAIZ', 'WEBSITES · APPS · AI LAB · zyrac.in', '#090D16', '#38BDF8', 7.8, 1.85);
      zAd.position.set(PLAT_MIN_X + 0.1, METRO_FLOOR_Y + 2.4, st.z + 12.5);
      zAd.rotation.y = Math.PI / 2;
      g.add(zAd);

      // Station Pillar Columns with Glowing Blue Accent Rings
      [-14, -4, 6, 16].forEach((dz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 6.6, 10), wallMat);
        col.position.set(METRO_X - 1.2, METRO_FLOOR_Y + 3.3, st.z + dz);
        g.add(col);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 14), ledMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(METRO_X - 1.2, METRO_FLOOR_Y + 4.8, st.z + dz);
        g.add(ring);
      });

      // 4. INTERACTIVE AFC TICKET TURNSTILES (between Escalator bottom & Platform!)
      const tsZ = st.portalZ + ESC_LEN + 2.4;
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.78, roughness: 0.25 });
      const flapMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.72 });

      for (let t = 0; t < 3; t++) {
        const tx = METRO_X - 4.4 + t * 2.2;
        const gate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 1.35), bodyMat);
        gate.position.set(tx, METRO_FLOOR_Y + 0.52, tsZ);
        const scanner = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.26), new THREE.MeshBasicMaterial({ color: 0x22C55E }));
        scanner.position.set(tx, METRO_FLOOR_Y + 1.08, tsZ - 0.45);
        g.add(gate, scanner);

        if (t < 2) {
          const flapPivot = new THREE.Group();
          flapPivot.position.set(tx + 0.18, METRO_FLOOR_Y + 0.55, tsZ);
          const flap = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 0.06), flapMat);
          flap.position.x = 0.88;
          flapPivot.add(flap);
          g.add(flapPivot);
          this.turnstileFlaps.push({
            pivot: flapPivot,
            x: tx + 1.1,
            z: tsZ,
            openAmt: 0,
            beeped: false
          });
        }
      }
    },

    buildMetroTrain(scene) {
      const mesh = buildMetroTrainMesh();
      mesh.position.set(TRACK_X, METRO_FLOOR_Y - 0.15, 108);
      scene.add(mesh);

      this.metroTrain = {
        type: 'Express Train',
        label: 'Ahmedabad Metro (Blue Line)',
        isTrain: true,
        isMetro: true,
        mesh,
        position: new THREE.Vector3(TRACK_X, METRO_FLOOR_Y - 0.15, 108),
        vel: new THREE.Vector3(),
        vy: 0, suspY: 0, suspVel: 0,
        rotationY: 0, steerAngle: 0,
        maxSpeed: 36, accel: 19, mass: 42000,
        isDrifting: false, flatTires: false, lightsOn: true,
        hullCircles: [{ x: 0, z: 0, r: 2.0 }],
        driverSeat: new THREE.Vector3(0, 1.85, -16.8),
        catSeat: new THREE.Vector3(0.65, 1.95, -16.2),
        friendSeats: [new THREE.Vector3(-0.65, 1.85, -16.2), new THREE.Vector3(0, 1.85, -14.8)],
        wheels: mesh.userData.wheels,
        frontWheelPivots: mesh.userData.frontWheelPivots,
        headlights: mesh.userData.headlights,
        brakeLights: mesh.userData.brakeLights,
        lightBeams: mesh.userData.lightBeams
      };
    },

    // Elevation query for Glowing Escalators & Underground Blue Line Platforms!
    getGroundInfo(x, z, currentY = 0) {
      // 1. Check Escalator Shafts (allows smooth walking DOWN from street y=0 and UP from underground y=-10.5!)
      for (let i = 0; i < STATIONS.length; i++) {
        const st = STATIONS[i];
        if (Math.abs(x - (METRO_X - 2.0)) <= ESC_HALF_W + 0.5 && z >= st.portalZ - 0.5 && z <= st.portalZ + ESC_LEN + 0.8) {
          const frac = Math.max(0, Math.min(1, (z - st.portalZ) / ESC_LEN));
          const escY = frac * METRO_FLOOR_Y;
          if (currentY <= escY + 2.4 && currentY >= escY - 2.8) {
            return { y: escY, slopeX: 0, slopeZ: METRO_FLOOR_Y / ESC_LEN, surface: 'metro_escalator' };
          }
        }
      }

      // 2. Underground Station Platform & Tunnel Floor (when entity is already underground y < -3.2m)
      if (currentY < -3.2 && x >= PLAT_MIN_X - 1.0 && x <= TRACK_X + 4.5 && z >= -190 && z <= 305) {
        return { y: METRO_FLOOR_Y, slopeX: 0, slopeZ: 0, surface: 'metro_underground' };
      }

      return null;
    },

    // Constrain Underground Player cleanly inside Platforms, Escalator Shafts & Tunnel Walls
    constrainEntity(pos, r, vel, y) {
      if (y > -2.6) return false;
      let hit = false;
      if (pos.x < PLAT_MIN_X + r) {
        pos.x = PLAT_MIN_X + r;
        if (vel && vel.x < 0) vel.x = 0;
        hit = true;
      }
      if (pos.x > PLAT_EDGE_X - r && y > METRO_FLOOR_Y - 0.5) {
        // Gentle platform safety curb (keeps player on platform unless boarding Metro)
        pos.x = PLAT_EDGE_X - r;
        if (vel && vel.x > 0) vel.x = 0;
        hit = true;
      }
      return hit;
    },

    isPlayerUnderground() {
      if (K.World && K.World.isDubai()) return false;
      return K.Player.position.y < -2.6 || (K.Player.currentVehicle && K.Player.currentVehicle.isMetro);
    },

    getNearestStationName(z) {
      let best = STATIONS[2], dMin = Infinity;
      for (let i = 0; i < STATIONS.length; i++) {
        const d = Math.abs(z - STATIONS[i].z);
        if (d < dMin) { dMin = d; best = STATIONS[i]; }
      }
      return best.name;
    },

    teleportToStation(stationId = 'kalupur') {
      const st = STATIONS.find((s) => s.id === stationId) || STATIONS[2];
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      K.Player.position.set(METRO_X - 2.0, METRO_FLOOR_Y, st.z);
      K.Player.vel.set(0, 0, 0);
      if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);
      K.Cat.position.set(METRO_X - 3.2, METRO_FLOOR_Y, st.z - 1.2);
      K.Cat.mesh.position.copy(K.Cat.position);
      K.UI.showToast(`Arrived at Underground ${st.name} (Blue Line)! Board 3-Car Metro [E]!`);
    },

    update(dt, t) {
      // 1. Animate Glowing Escalator Steps
      for (let i = 0; i < this.escalatorSteps.length; i++) {
        const es = this.escalatorSteps[i];
        const f = (es.frac + t * 0.24) % 1.0;
        es.mesh.position.set(METRO_X - 2.0, f * METRO_FLOOR_Y + 0.06, es.st.portalZ + f * ESC_LEN);
      }

      // 2. Smooth Escalator Conveyor Assist when player stands on glowing escalator!
      if (!K.Player.currentVehicle && K.Player.groundSurface === 'metro_escalator' && K.Player.speed < 0.35) {
        // Gentle automatic glide down if facing south (+Z), up if facing north (-Z)
        const dirZ = Math.cos(K.Player.rotationY) >= 0 ? 1 : -1;
        K.Player.position.z += dirZ * 1.9 * dt;
      }

      // 3. Interactive Glowing AFC Turnstile Flaps (swing open with chime when you walk through!)
      const pPos = K.Player.position;
      for (let i = 0; i < this.turnstileFlaps.length; i++) {
        const tf = this.turnstileFlaps[i];
        const near = pPos.y < -5.5 && Math.hypot(pPos.x - tf.x, pPos.z - tf.z) < 2.6;
        const targetOpen = near ? 1 : 0;
        tf.openAmt += (targetOpen - tf.openAmt) * Math.min(1, dt * 11);
        tf.pivot.rotation.y = tf.openAmt * (Math.PI * 0.46);
        if (near && !tf.beeped) {
          tf.beeped = true;
          K.AudioFX.cash();
        } else if (!near) {
          tf.beeped = false;
        }
      }

      // 4. Autonomous 3-Car Ahmedabad Metro Train Operation (stops at all 4 Blue Line Stations!)
      if (this.metroTrain) {
        const mt = this.metroTrain;
        if (K.Player.currentVehicle !== mt) {
          if (this.autoWaitTimer > 0) {
            this.autoWaitTimer -= dt;
            mt.vel.z *= Math.pow(0.05, dt);
          } else {
            const cruiseSpd = 16.5;
            mt.vel.z += (this.autoDir * cruiseSpd - mt.vel.z) * Math.min(1, dt * 2.5);
            mt.position.z += mt.vel.z * dt;

            // Stop briefly at each Blue Line station!
            for (let s = 0; s < STATIONS.length; s++) {
              const st = STATIONS[s];
              if (Math.abs(mt.position.z - st.z) < 0.7 && Math.abs(mt.vel.z) > 1.0) {
                mt.position.z = st.z + this.autoDir * 0.8;
                this.autoWaitTimer = 4.5;
                if (st.id === 'kankaria_east') this.autoDir = -1;
                if (st.id === 'shahpur') this.autoDir = 1;
                break;
              }
            }
            if (mt.position.z > 282) { mt.position.z = 282; this.autoDir = -1; }
            if (mt.position.z < -172) { mt.position.z = -172; this.autoDir = 1; }
          }
          mt.mesh.position.copy(mt.position);
        } else {
          // Player is driving the 3-Car Blue Line Metro! Announce station arrivals cleanly.
          for (let s = 0; s < STATIONS.length; s++) {
            const st = STATIONS[s];
            if (Math.abs(mt.position.z - st.z) < 7 && this.stationAnnounced !== st.id) {
              this.stationAnnounced = st.id;
              K.AudioFX.fountainChime();
              K.UI.showToast(`Next Stop: ${st.name} (${st.gu}) — Press E to step onto platform!`);
            }
          }
        }
      }
    }
  };

  K.Metro = Metro;
})(window.KALUPUR);
