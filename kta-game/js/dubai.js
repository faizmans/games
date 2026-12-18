window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const SEA_WATER_Y = -1.65;
  const SEA_BED_Y = -4.2;
  const METRO_X = -12;
  const METRO_Y = 7.5;
  const BURJ_X = 82;
  const BURJ_Z = 4;
  const BURJ_DECK_Y = 112.0;

  const BURJ_LED_MODES = [
    { id: 'uae', name: 'UAE Heritage', colors: [0xEF4444, 0x22C55E, 0xF8FAFC, 0x18181B] },
    { id: 'tiranga', name: 'India–UAE Tiranga Tribute', colors: [0xFF9933, 0xFFFFFF, 0x138808] },
    { id: 'gold', name: '24K Dubai Gold', colors: [0xFACC15, 0xF59E0B, 0xFEF08A, 0xE29B47] },
    { id: 'zyrac', name: 'ZYRAC Global · zyrac.in', colors: [0xE85D04, 0xFF7B29, 0xFFFFFF, 0x111113] }
  ];

  // Walkable ramps from SZR sidewalk (x=-4, y=0) up to Elevated Dubai Metro Stations (x=-12, y=7.5m)
  const METRO_STATIONS = [
    { id: 'dxb_metro_ap', name: 'DXB Airport Metro', z: -205 },
    { id: 'dxb_metro_burj', name: 'Burj Khalifa / Dubai Mall Metro', z: 0 },
    { id: 'dxb_metro_marina', name: 'Dubai Marina Metro', z: 165 }
  ];

  function buildDubaiMetroMesh() {
    const grp = new THREE.Group();
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.22, metalness: 0.65 });
    const blueBand = new THREE.MeshStandardMaterial({ color: 0x0EA5E9, roughness: 0.25, metalness: 0.55 });
    const redAccent = new THREE.MeshBasicMaterial({ color: 0xEF4444 });
    const darkGlass = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.08, metalness: 0.9 });
    const headlights = [], brakeLights = [], lightBeams = [];

    [-11.6, 0, 11.6].forEach((cz, idx) => {
      const car = new THREE.Group(); car.position.z = cz;
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.9, 3.0, 10.8), silverMat);
      body.position.y = 1.9; body.castShadow = true; car.add(body);
      const band = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.52, 10.85), blueBand);
      band.position.y = 1.15; car.add(band);
      const redLine = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.14, 10.85), redAccent);
      redLine.position.y = 0.80; car.add(redLine);
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.94, 1.0, 9.4), darkGlass);
      win.position.y = 2.35; car.add(win);

      if (idx === 1) {
        const adL = K.Textures.createZyracBrandedBoard('DUBAI METRO · RED LINE', 'SHEIKH ZAYED RD · ZYRAC GLOBAL', 7.4, 0.92);
        adL.position.set(-1.50, 1.25, 0); adL.rotation.y = -Math.PI / 2; car.add(adL);
        const adR = adL.clone(); adR.position.x = 1.50; adR.rotation.y = Math.PI / 2; car.add(adR);
      }
      if (idx === 0 || idx === 2) {
        const dir = idx === 0 ? -1 : 1;
        const nose = new THREE.Mesh(new THREE.BoxGeometry(2.86, 2.7, 1.1), blueBand);
        nose.position.set(0, 1.8, dir * 5.7); car.add(nose);
        const hl = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.22, 0.10), new THREE.MeshBasicMaterial({ color: 0xE0F2FE }));
        hl.position.set(0, 1.15, dir * 6.30); car.add(hl); headlights.push(hl);
      }
      grp.add(car);
    });

    const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 20), new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.25, -24); beam.visible = false;
    grp.add(beam); lightBeams.push(beam);
    grp.userData = { wheels: [], frontWheelPivots: [], headlights, brakeLights, lightBeams };
    return grp;
  }

  // =========================================================================
  // DUBAI 3D REALM MODULE (LAZY-BUILT ON FIRST FLIGHT FOR ZERO BOOT LAG!)
  // =========================================================================
  const Dubai = {
    built: false,
    root: null,
    seaMesh: null,
    seaGeo: null,
    seaBase: null,
    seaMat: null,
    burjLedMats: [],
    burjBeacon: null,
    burjLedIndex: 0,
    ainWheel: null,
    lampHalos: [],
    roadMaterials: [],
    fountainActive: true,
    fountainTimer: 0,
    fountainJets: [],
    metroTrain: null,
    metroDir: 1,
    metroWait: 0,
    yacht: null,
    trafficVehicles: [],
    citizens: [],
    shippedRixaUnlocked: false,

    isActive() {
      return !!(K.World && K.World.activeCity === 'dubai');
    },

    build(dubaiRoot) {
      if (this.built) return;
      this.built = true;
      this.root = dubaiRoot;
      this.burjLedMats = [];
      this.lampHalos = [];
      this.roadMaterials = [];
      this.fountainJets = [];
      this.trafficVehicles = [];
      this.citizens = [];

      // Switch Physics & RoadGraph cleanly to Dubai bank while constructing colliders!
      K.Physics.loadBank('dubai');
      K.RoadGraph.init(K.DUBAI_ROADS, 'dubai', 'RHD');

      this.buildTerrainSeaAndBeaches(dubaiRoot);
      this.buildDubaiRoads(dubaiRoot);
      this.buildBurjKhalifaAndFountain(dubaiRoot);
      this.buildMuseumOfTheFutureAndSkyline(dubaiRoot);
      this.buildElevatedDubaiMetro(dubaiRoot);
      this.buildPalmJumeirahAndArchHotel(dubaiRoot);
      this.buildMarinaJBRAndAinWheel(dubaiRoot);
      this.buildDeiraGoldSoukAndKarak(dubaiRoot);
      this.buildDxbAirportTerminal(dubaiRoot);
      this.spawnDubaiVehiclesAndTraffic(dubaiRoot);
      this.spawnDubaiCrowds(dubaiRoot);
    },

    // 1. Coastal Peninsula Ground, Golden JBR Sand Beach, Rolling Desert Rim Dunes & Arabian Gulf Water!
    buildTerrainSeaAndBeaches(g) {
      const T = K.Textures;

      // Urban Dubai Light-Sandstone & Granite Base Ground (x ∈ [-112, 260], z ∈ [-310, 310])
      const urbanTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#38342E'; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 1600; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,224,0.035)' : 'rgba(0,0,0,0.05)';
          ctx.fillRect((i * 71) % W, (i * 139) % H, 4, 4);
        }
      }, 'dxb_urban_gnd');
      urbanTex.wrapS = urbanTex.wrapT = THREE.RepeatWrapping;
      urbanTex.repeat.set(18, 26);

      const mainGround = new THREE.Mesh(
        new THREE.PlaneGeometry(372, 630),
        new THREE.MeshStandardMaterial({ map: urbanTex, roughness: 0.88 })
      );
      mainGround.rotation.x = -Math.PI / 2;
      mainGround.position.set(74, 0, 0);
      mainGround.receiveShadow = true;
      g.add(mainGround);

      // Golden Arabian Sand Texture (used for JBR Beach + Palm Fronds + Desert Rim Dunes!)
      const sandTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#D8B27C'; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 2000; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,225,0.12)' : 'rgba(146,96,42,0.10)';
          ctx.fillRect((i * 59) % W, (i * 113) % H, 5, 2);
        }
      }, 'dxb_sand_tex');
      sandTex.wrapS = sandTex.wrapT = THREE.RepeatWrapping;
      sandTex.repeat.set(6, 16);
      const sandMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.94 });

      // JBR Golden Sand Beach Strip along West Coast (x ∈ [-134, -96], z ∈ [18, 255])
      const jbrBeach = new THREE.Mesh(new THREE.BoxGeometry(38, 0.35, 238), sandMat);
      jbrBeach.position.set(-115, -0.08, 136); jbrBeach.receiveShadow = true; g.add(jbrBeach);

      // Eastern Arabian Desert Rim Dunes (x ∈ [255, 375], rolling analytical dune height!)
      const duneGeo = new THREE.PlaneGeometry(130, 620, 14, 34);
      duneGeo.rotateX(-Math.PI / 2);
      const dPos = duneGeo.attributes.position;
      for (let i = 0; i < dPos.count; i++) {
        const wx = dPos.getX(i) + 318;
        const wz = dPos.getZ(i);
        dPos.setY(i, this.getDesertDuneHeight(wx, wz));
      }
      duneGeo.computeVertexNormals();
      const dunes = new THREE.Mesh(duneGeo, sandMat);
      dunes.position.set(318, 0, 0);
      dunes.receiveShadow = true;
      g.add(dunes);

      // Turquoise Arabian Gulf Sea Surface (West of Coastline x ∈ [-400, -110])
      const segX = K.IS_MOBILE ? 22 : 34;
      const segZ = K.IS_MOBILE ? 34 : 56;
      const sGeo = new THREE.PlaneGeometry(310, 660, segX, segZ);
      sGeo.rotateX(-Math.PI / 2);
      const seaTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        const grd = ctx.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, '#0891B2');
        grd.addColorStop(0.5, '#0E7490');
        grd.addColorStop(1, '#0C4A6E');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.24)'; ctx.lineWidth = 2;
        for (let i = 0; i < 40; i++) {
          const x = (i * 47) % W, y = (i * 83) % H;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 16, y - 5, x + 34, y + 2); ctx.stroke();
        }
      }, 'dxb_gulf_sea');
      seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping;
      seaTex.repeat.set(10, 18);

      const sMat = new THREE.MeshStandardMaterial({
        map: seaTex, color: 0x14B8A6, roughness: 0.12, metalness: 0.52, transparent: true, opacity: 0.88
      });
      const seaMesh = new THREE.Mesh(sGeo, sMat);
      seaMesh.position.set(-264, 0, 0);
      seaMesh.receiveShadow = true;
      g.add(seaMesh);

      this.seaMesh = seaMesh;
      this.seaGeo = sGeo;
      this.seaMat = sMat;
      this.seaBase = new Float32Array(sGeo.attributes.position.array);
    },

    getDesertDuneHeight(x, z) {
      if (x <= 258) return 0;
      const blend = Math.min(1, (x - 258) / 28);
      return blend * (1.8 + Math.sin(x * 0.055 + z * 0.03) * 1.45 + Math.cos(z * 0.045 - x * 0.025) * 1.15);
    },

    // 2. Smooth Dubai 6-Lane Superhighway & Boulevard Asphalt Network
    buildDubaiRoads(g) {
      const T = K.Textures;
      const junctionMat = new THREE.MeshStandardMaterial({ map: T.createJunctionTexture(), roughness: 0.62, metalness: 0.08 });
      this.roadMaterials.push(junctionMat);
      const swMat = new THREE.MeshStandardMaterial({ color: 0x7A746C, roughness: 0.84 });
      const medMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.65 });
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.82, roughness: 0.25 });
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xE0F2FE });

      let segIdx = 0;
      K.DUBAI_ROADS.forEach((rd) => {
        for (let i = 0; i < rd.pts.length - 1; i++) {
          const [x1, z1] = rd.pts[i], [x2, z2] = rd.pts[i + 1];
          const dx = x2 - x1, dz = z2 - z1;
          const len = Math.hypot(dx, dz);
          if (len < 1) continue;
          const ang = Math.atan2(dx, dz);
          const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
          segIdx++;
          const isPalmCauseway = rd.name.includes('Palm') && mx < -110;
          const yBase = isPalmCauseway ? 0.24 : 0.115 + (segIdx % 10) * 0.0003;

          // Concrete causeway deck if over water, sidewalk slab if on land
          const baseH = isPalmCauseway ? 2.4 : 0.14;
          const baseDeck = new THREE.Mesh(new THREE.BoxGeometry(rd.width + 3.8, baseH, len + 1.4), swMat);
          baseDeck.position.set(mx, isPalmCauseway ? -0.96 : 0.04, mz);
          baseDeck.rotation.y = ang; baseDeck.receiveShadow = true; g.add(baseDeck);

          const tex = T.createAsphaltTexture(rd.style || 'city');
          tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(1, Math.max(1.5, Math.round(len / 14)));
          const rMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0.08 });
          this.roadMaterials.push(rMat);

          const road = new THREE.Mesh(new THREE.PlaneGeometry(rd.width, len + 1.5), rMat);
          road.rotation.x = -Math.PI / 2; road.rotation.z = -ang;
          road.position.set(mx, yBase, mz); road.receiveShadow = true; g.add(road);

          // Palm-lined sleek median on Sheikh Zayed Rd & Palm Causeway!
          if (rd.divider && len > 26) {
            const med = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, len * 0.74), medMat);
            med.position.set(mx, yBase + 0.16, mz); med.rotation.y = ang; g.add(med);
          }
        }
      });

      // Seamless Junction Aprons at every Dubai intersection
      if (K.RoadGraph && K.RoadGraph.junctions) {
        K.RoadGraph.junctions.forEach((jn) => {
          const isPalm = jn.x < -120;
          const jDisc = new THREE.Mesh(new THREE.CircleGeometry(jn.radius, 22), junctionMat);
          jDisc.rotation.x = -Math.PI / 2;
          jDisc.position.set(jn.x, isPalm ? 0.248 : 0.125, jn.z);
          g.add(jDisc);
        });
      }

      // Futuristic Sleek Curved Street Lamps & Palms along Sheikh Zayed Road!
      for (let z = -250; z <= 250; z += 46) {
        if (Math.abs(z + 10) < 18 || Math.abs(z + 210) < 18) continue;
        const lg = new THREE.Group(); lg.position.set(12, 0, z);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 7.6, 8), poleMat);
        pole.position.y = 3.8; lg.add(pole);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 0.12), poleMat);
        arm.position.set(0, 7.5, 0); lg.add(arm);
        [-1.6, 1.6].forEach((bx) => {
          const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), bulbMat);
          b.position.set(bx, 7.45, 0); lg.add(b);
        });
        const halo = T.createGlowSprite('#BAE6FD');
        halo.scale.set(5.5, 5.5, 1); halo.position.set(0, 7.45, 0); lg.add(halo);
        this.lampHalos.push(halo);
        g.add(lg);
      }

      // Iconic Highway Overhead Green Sign Gantry on SZR!
      const gantry = new THREE.Group(); gantry.position.set(12, 0, -90);
      [-12.2, 12.2].forEach((ox) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 9.5, 8), poleMat);
        leg.position.set(ox, 4.75, 0); gantry.add(leg);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.55, 0.55), poleMat);
      beam.position.set(0, 8.6, 0); gantry.add(beam);
      const szrSign = T.createShopBoard('SHEIKH ZAYED RD · E11', 'BURJ KHALIFA ↓  ·  PALM JUMEIRAH ←  ·  DXB ↑', '#065F46', '#F8FAFC', 20, 3.2);
      szrSign.position.set(0, 9.6, 0.35); gantry.add(szrSign);
      const szrSignB = szrSign.clone(); szrSignB.position.z = -0.35; szrSignB.rotation.y = Math.PI; gantry.add(szrSignB);
      g.add(gantry);
    },

    // 3. ICONIC BURJ KHALIFA (165m Y-SHAPED TIERED TOWER + 142m SKY-DECK + DUBAI FOUNTAIN!)
    buildBurjKhalifaAndFountain(g) {
      const T = K.Textures;
      const bGrp = new THREE.Group();
      bGrp.position.set(BURJ_X, 0, BURJ_Z);

      const glassTex = T.makeCanvasTexture(256, 512, (ctx, W, H) => {
        const grd = ctx.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, '#94A3B8');
        grd.addColorStop(0.5, '#334155');
        grd.addColorStop(1, '#64748B');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)'; ctx.lineWidth = 2;
        for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)'; ctx.lineWidth = 3;
        for (let y = 0; y < H; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      }, 'dxb_burj_facade');
      glassTex.wrapS = glassTex.wrapT = THREE.RepeatWrapping;
      glassTex.repeat.set(2, 4);

      const burjMat = new THREE.MeshStandardMaterial({
        map: glassTex, color: 0xB8D8EE, roughness: 0.14, metalness: 0.86, envMapIntensity: 1.5
      });
      const spireMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.92, roughness: 0.18 });

      // Central Hexagonal Core + 3 Spiraling Y-Shaped Setback Wings (Hymenocallis Flower Geometry!)
      const coreTiers = [
        { r: 7.4, h: 42, y: 21 },
        { r: 5.8, h: 36, y: 60 },
        { r: 4.3, h: 34, y: 95 },
        { r: 2.9, h: 26, y: 125 },
        { r: 1.7, h: 16, y: 146 }
      ];
      coreTiers.forEach((tr) => {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(tr.r * 0.92, tr.r, tr.h, 6), burjMat);
        c.position.y = tr.y; c.castShadow = true; bGrp.add(c);
      });

      // 3 Radial Y-Wings with Iconic Staggered Spiral Setbacks + Dynamic Full-Height LED Strips!
      for (let w = 0; w < 3; w++) {
        const ang = (w / 3) * Math.PI * 2 + 0.35;
        const wingLevels = [
          { dist: 9.2, rad: 4.2, h: 28 + w * 8 },
          { dist: 6.8, rad: 3.4, h: 58 + w * 9 },
          { dist: 4.8, rad: 2.6, h: 88 + w * 8 },
          { dist: 3.0, rad: 1.9, h: 112 + w * 6 }
        ];
        wingLevels.forEach((wl, li) => {
          const wx = Math.cos(ang) * wl.dist;
          const wz = Math.sin(ang) * wl.dist;
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(wl.rad * 0.9, wl.rad, wl.h, 10), burjMat);
          cyl.position.set(wx, wl.h * 0.5, wz); cyl.castShadow = true; bGrp.add(cyl);

          // Glowing Vertical LED Show Spine along every wing!
          const ledMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.45, wl.h - 2, 0.45), ledMat);
          strip.position.set(Math.cos(ang) * (wl.dist + wl.rad * 0.95), wl.h * 0.5, Math.sin(ang) * (wl.dist + wl.rad * 0.95));
          bGrp.add(strip);
          this.burjLedMats.push({ mat: ledMat, band: li + w });
        });
      }

      // Walkable 142m "At The Top SKY" Observation Deck Ring (y = 112m) for Parachute BASE-Jumping!
      const deckSlab = new THREE.Mesh(
        new THREE.CylinderGeometry(11.2, 9.6, 1.0, 18),
        new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.72, roughness: 0.25 })
      );
      deckSlab.position.y = BURJ_DECK_Y - 0.5;
      bGrp.add(deckSlab);
      const jumpGlow = new THREE.Mesh(
        new THREE.RingGeometry(8.8, 10.6, 24),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      jumpGlow.rotation.x = -Math.PI / 2; jumpGlow.position.y = BURJ_DECK_Y + 0.06;
      bGrp.add(jumpGlow);

      // Iconic Tapered Pinnacle Spire + Blinking Aviation Strobe at y = 168m!
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 1.35, 22, 8), spireMat);
      spire.position.y = 162; bGrp.add(spire);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 8), new THREE.MeshBasicMaterial({ color: 0xEF4444 }));
      beacon.position.y = 173.5; bGrp.add(beacon);
      this.burjBeacon = beacon;

      // Ground Entrance Plaza & Glowing "AT THE TOP SKY LIFT [T]" Ring at (56, 4)
      const liftRing = new THREE.Mesh(
        new THREE.RingGeometry(2.2, 3.0, 24),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
      );
      liftRing.rotation.x = -Math.PI / 2; liftRing.position.set(-26, 0.16, 0); bGrp.add(liftRing);
      const burjSign = T.createShopBoard('BURJ KHALIFA · 828m', 'AT THE TOP SKY LIFT [T] · LED SHOW [I]', '#090D16', '#38BDF8', 13.5, 2.3);
      burjSign.position.set(-16.5, 5.2, 0); burjSign.rotation.y = -Math.PI / 2; bGrp.add(burjSign);

      g.add(bGrp);
      // Height-aware Burj collider (y <= 106m) so flyers don't clip tower & Sky-Deck (112m) is 100% walkable!
      K.Physics.addStaticCircle(BURJ_X, BURJ_Z, 13.5, 106.0);

      // === DUBAI FOUNTAIN & BURJ LAKE (x: 52, z: 32) ===
      const lakeMat = new THREE.MeshStandardMaterial({
        color: 0x06B6D4, roughness: 0.10, metalness: 0.65, transparent: true, opacity: 0.88
      });
      const fPool = new THREE.Mesh(new THREE.BoxGeometry(46, 0.25, 36), lakeMat);
      fPool.position.set(52, 0.08, 34); g.add(fPool);
      const fRim = new THREE.Mesh(new THREE.BoxGeometry(48, 0.55, 38), new THREE.MeshStandardMaterial({ color: 0xE2D6C5, roughness: 0.72 }));
      fRim.position.set(52, -0.05, 34); g.add(fRim);
      const fSign = T.createShopBoard('THE DUBAI FOUNTAIN', 'DOWNTOWN DUBAI · PRESS T FOR SHOW', '#0B1324', '#22D3EE', 10.5, 1.8);
      fSign.position.set(28, 3.8, 34); fSign.rotation.y = -Math.PI / 2; g.add(fSign);
    },

    // 4. Museum of the Future, ZYRAC Global Dubai Hub & Sheikh Zayed Road Glass Skyscrapers!
    buildMuseumOfTheFutureAndSkyline(g) {
      const T = K.Textures;

      // MUSEUM OF THE FUTURE (Sculpted Silver Torus Monument at -34, -128)
      const mGrp = new THREE.Group();
      mGrp.position.set(-34, 0, -128);
      const mound = new THREE.Mesh(
        new THREE.CylinderGeometry(14, 21, 5.2, 20),
        new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.88 })
      );
      mound.position.y = 2.6; mGrp.add(mound);

      const motfTex = T.makeCanvasTexture(512, 256, (ctx, W, H) => {
        ctx.fillStyle = '#CBD5E1'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 3;
        for (let i = 0; i < W; i += 32) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 48, H); ctx.stroke(); }
        // Stylized Flowing Futuristic Calligraphy Glow Ribbons
        ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 6;
        for (let r = 0; r < 4; r++) {
          ctx.beginPath();
          ctx.moveTo(0, 42 + r * 54);
          ctx.bezierCurveTo(W * 0.3, 18 + r * 54, W * 0.7, 74 + r * 54, W, 42 + r * 54);
          ctx.stroke();
        }
      }, 'dxb_motf_tex');
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(13.5, 4.4, 16, 36),
        new THREE.MeshStandardMaterial({ map: motfTex, metalness: 0.88, roughness: 0.16, envMapIntensity: 1.5 })
      );
      torus.scale.set(1.22, 0.92, 0.85);
      torus.position.y = 17.5;
      torus.rotation.y = Math.PI / 2;
      torus.castShadow = true;
      mGrp.add(torus);

      const mBoard = T.createShopBoard('MUSEUM OF THE FUTURE', 'متحف المستقبل · SHEIKH ZAYED RD', '#0F172A', '#38BDF8', 13.5, 2.2);
      mBoard.position.set(17.5, 4.4, 0); mBoard.rotation.y = Math.PI / 2; mGrp.add(mBoard);
      g.add(mGrp);
      K.Physics.addStaticCircle(-34, -128, 17.5);

      // ZYRAC GLOBAL — DUBAI HUB TOWER (-34, 48)
      const zGrp = new THREE.Group();
      zGrp.position.set(-34, 0, 48);
      const zGlass = new THREE.MeshStandardMaterial({ color: 0x111113, metalness: 0.82, roughness: 0.16 });
      const zCyan = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      const zTower = new THREE.Mesh(new THREE.BoxGeometry(20, 48, 18), zGlass);
      zTower.position.y = 24; zTower.castShadow = true; zGrp.add(zTower);
      [[-10.1, -9.1], [10.1, -9.1], [-10.1, 9.1], [10.1, 9.1]].forEach(([cx, cz]) => {
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.32, 48, 0.32), zCyan);
        l.position.set(cx, 24, cz); zGrp.add(l);
      });
      const zRoofTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 12; ctx.strokeRect(6, 6, W - 12, H - 12);
        if (T.drawZyracLogo) T.drawZyracLogo(ctx, W / 2, H / 2, 224, { mode: 'light' });
      }, 'dxb_zyrac_crown');
      const zCrown = new THREE.Mesh(new THREE.BoxGeometry(6.5, 6.5, 6.5), new THREE.MeshBasicMaterial({ map: zRoofTex }));
      zCrown.position.set(0, 51.4, 0); zGrp.add(zCrown);
      const zSign = T.createZyracBrandedBoard('ZYRAC GLOBAL · DUBAI HUB', 'CUSTOM CODE · APPS · AI · zyrac.in', 16, 3.4);
      zSign.position.set(10.3, 18, 0); zSign.rotation.y = Math.PI / 2; zGrp.add(zSign);
      g.add(zGrp);
      K.Physics.addStaticBox(-34, 48, 20, 18, 48.0);

      // Sleek Sheikh Zayed Road Modern Glass Skyscrapers (Pooled Materials for Zero Mobile Heat!)
      const skyTex = T.makeCanvasTexture(128, 256, (ctx, W, H) => {
        ctx.fillStyle = '#0F172A'; ctx.fillRect(0, 0, W, H);
        for (let y = 8; y < H; y += 16) {
          for (let x = 8; x < W; x += 20) {
            const lit = ((x * 7 + y * 13) % 10) > 2;
            ctx.fillStyle = lit ? '#7DD3FC' : '#1E293B';
            ctx.fillRect(x, y, 13, 9);
          }
        }
      }, 'dxb_skyscraper_tex');
      skyTex.wrapS = skyTex.wrapT = THREE.RepeatWrapping;
      skyTex.repeat.set(2, 4);

      const towers = [
        { x: -38, z: -205, w: 22, h: 64, d: 20, tint: 0x93C5FD },
        { x: -38, z: -64,  w: 22, h: 78, d: 22, tint: 0xBAE6FD },
        { x: -38, z: 108,  w: 20, h: 68, d: 20, tint: 0xFDE68A },
        { x: -38, z: 196,  w: 22, h: 82, d: 20, tint: 0xCBD5E1 },
        { x: 54,  z: -130, w: 24, h: 74, d: 22, tint: 0xBAE6FD },
        { x: 96,  z: -130, w: 22, h: 56, d: 20, tint: 0xFDE68A },
        { x: 174, z: -12,  w: 22, h: 52, d: 22, tint: 0x93C5FD },
        { x: 84,  z: 108,  w: 24, h: 62, d: 22, tint: 0xCBD5E1 },
        { x: 174, z: 108,  w: 22, h: 48, d: 20, tint: 0xFDE68A },
        { x: 54,  z: 205,  w: 24, h: 58, d: 22, tint: 0x93C5FD }
      ];
      towers.forEach((tw, idx) => {
        const mat = K.Perf.getMat(`dxbSky_${tw.tint}`, () =>
          new THREE.MeshStandardMaterial({ map: skyTex, color: tw.tint, roughness: 0.16, metalness: 0.78 })
        );
        const m = new THREE.Mesh(new THREE.BoxGeometry(tw.w, tw.h, tw.d), mat);
        m.position.set(tw.x, tw.h * 0.5, tw.z); m.castShadow = true; m.receiveShadow = true; g.add(m);
        // Illuminated Crown Roof Trim
        const crown = new THREE.Mesh(
          new THREE.BoxGeometry(tw.w + 0.5, 0.55, tw.d + 0.5),
          K.Perf.getMat(idx % 2 === 0 ? 'dxbCrownCyan' : 'dxbCrownGold', () =>
            new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x38BDF8 : 0xFACC15 })
          )
        );
        crown.position.set(tw.x, tw.h + 0.3, tw.z); g.add(crown);
        K.Physics.addStaticBox(tw.x, tw.z, tw.w, tw.d, tw.h);
      });
    },

    // 5. ELEVATED DUBAI METRO RED LINE VIADUCT (y = 7.5m) + DRIVABLE 3-CAR METRO!
    buildElevatedDubaiMetro(g) {
      const T = K.Textures;
      const concMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.65 });
      const railMat = new THREE.MeshStandardMaterial({ color: 0x64748B, metalness: 0.85, roughness: 0.25 });
      const domeMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.72, roughness: 0.20 });
      const cyanLed = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });

      // Continuous Elevated Viaduct Deck along x = -12 (z: -265 -> 255, y = 7.5m)
      const deck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.75, 520), concMat);
      deck.position.set(METRO_X, METRO_Y - 0.38, -5); deck.castShadow = true; deck.receiveShadow = true; g.add(deck);

      // Steel Rails + Side Parapets
      [METRO_X - 1.1, METRO_X + 1.1].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 520), railMat);
        rail.position.set(rx, METRO_Y + 0.08, -5); g.add(rail);
      });
      [METRO_X - 3.3, METRO_X + 3.3].forEach((px) => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 520), concMat);
        wall.position.set(px, METRO_Y + 0.45, -5); g.add(wall);
      });

      // Sculpted Concrete Viaduct Support Piers (leaving SZR cross-roads 100% open!)
      for (let z = -255; z <= 245; z += 32) {
        if (Math.abs(z + 10) < 16 || Math.abs(z + 210) < 16 || Math.abs(z - 150) < 16) continue;
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, METRO_Y - 0.6, 10), concMat);
        pier.position.set(METRO_X, (METRO_Y - 0.6) * 0.5, z); pier.castShadow = true; g.add(pier);
        K.Physics.addStaticCircle(METRO_X, z, 1.25, METRO_Y - 0.8);
      }

      // 3 Futuristic Curved Metallic Dubai Metro Stations + Walkable Glowing Access Ramps!
      METRO_STATIONS.forEach((st) => {
        const shellGeo = new THREE.CylinderGeometry(5.6, 5.6, 26, 16, 1, true, 0, Math.PI);
        shellGeo.rotateZ(Math.PI / 2); shellGeo.rotateY(Math.PI / 2);
        const shell = new THREE.Mesh(shellGeo, domeMat);
        shell.scale.set(1.0, 0.82, 1.0);
        shell.position.set(METRO_X, METRO_Y + 0.8, st.z);
        g.add(shell);

        const stSign = T.createShopBoard(`DUBAI METRO · ${st.name.toUpperCase()}`, 'RED LINE · WALK UP RAMP & PRESS E', '#0F172A', '#EF4444', 11.5, 1.8);
        stSign.position.set(METRO_X + 5.8, METRO_Y + 3.8, st.z); stSign.rotation.y = Math.PI / 2; g.add(stSign);

        // Elevated Station Boarding Deck bridging the ramp cleanly to the Metro tracks!
        const platBridge = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.5, 24), concMat);
        platBridge.position.set(METRO_X + 4.4, METRO_Y - 0.25, st.z); platBridge.receiveShadow = true; g.add(platBridge);

        // Glowing Sloped Pedestrian Ramp from street (x = -4, z = st.z + 16, y = 0) -> platform (x = -8.5, z = st.z + 2, y = 7.5m)
        const rampLen = Math.hypot(14, METRO_Y);
        const rampTilt = Math.atan2(METRO_Y, 14);
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, rampLen), concMat);
        ramp.position.set(METRO_X + 5.0, METRO_Y * 0.5, st.z + 9.0);
        ramp.rotation.x = rampTilt;
        g.add(ramp);
        const rLed = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.08, rampLen), cyanLed);
        rLed.position.set(METRO_X + 5.0, METRO_Y * 0.5 + 0.22, st.z + 9.0);
        rLed.rotation.x = rampTilt;
        g.add(rLed);
      });

      // Drivable 3-Car Dubai Metro Red Line Train!
      const mesh = buildDubaiMetroMesh();
      mesh.position.set(METRO_X, METRO_Y + 0.14, 0);
      g.add(mesh);

      this.metroTrain = {
        type: 'Express Train',
        label: 'Dubai Metro (Red Line Elevated)',
        city: 'dubai',
        isTrain: true,
        isMetro: true,
        isDubaiMetro: true,
        mesh,
        position: new THREE.Vector3(METRO_X, METRO_Y + 0.14, 0),
        vel: new THREE.Vector3(),
        vy: 0, suspY: 0, suspVel: 0,
        rotationY: 0, steerAngle: 0,
        maxSpeed: 40, accel: 20, mass: 42000,
        isDrifting: false, flatTires: false, lightsOn: true,
        hullCircles: [{ x: 0, z: 0, r: 2.0 }],
        driverSeat: new THREE.Vector3(0, 1.85, -16.4),
        catSeat: new THREE.Vector3(0.65, 1.95, -15.8),
        friendSeats: [new THREE.Vector3(-0.65, 1.85, -15.8), new THREE.Vector3(0, 1.85, -14.4)],
        wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots,
        headlights: mesh.userData.headlights, brakeLights: mesh.userData.brakeLights,
        lightBeams: mesh.userData.lightBeams
      };
    },

    // 6. PALM JUMEIRAH FRONDS & ATLANTIS-STYLE GRAND SANDSTONE ARCH HOTEL (-315, -10)
    buildPalmJumeirahAndArchHotel(g) {
      const T = K.Textures;
      const sandMat = new THREE.MeshStandardMaterial({ color: 0xD8B27C, roughness: 0.92 });
      const stoneMat = new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#D4937A'), roughness: 0.72 });
      const domeMat = new THREE.MeshStandardMaterial({ color: 0x0F766E, roughness: 0.35, metalness: 0.45 });
      const villaMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.45 });

      // Palm Fronds radiating North & South off the Trunk Causeway!
      [-58, 38].forEach((fz) => {
        const frond = new THREE.Mesh(new THREE.BoxGeometry(118, 1.6, 22), sandMat);
        frond.position.set(-205, -0.58, fz); frond.receiveShadow = true; g.add(frond);
        for (let vx = -245; vx <= -165; vx += 26) {
          const villa = new THREE.Mesh(new THREE.BoxGeometry(11, 5.2, 10), villaMat);
          villa.position.set(vx, 2.8, fz); villa.castShadow = true; g.add(villa);
        }
      });

      // Crescent Island Plinth at West Tip (x ∈ [-360, -274], z ∈ [-105, 85])
      const crescent = new THREE.Mesh(new THREE.BoxGeometry(82, 2.2, 188), sandMat);
      crescent.position.set(-318, -0.82, -10); crescent.receiveShadow = true; g.add(crescent);

      // Iconic Salmon-Sandstone Grand Arch Hotel (Open 18m Drive-Through Central Arch!)
      const hGrp = new THREE.Group();
      hGrp.position.set(-324, 0, -10);

      [-26, 26].forEach((dz) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(24, 34, 34), stoneMat);
        wing.position.set(0, 17, dz); wing.castShadow = true; wing.receiveShadow = true; hGrp.add(wing);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(4.2, 14, 8), domeMat);
        spire.position.set(0, 41, dz); hGrp.add(spire);
        K.Physics.addStaticBox(-324, -10 + dz, 24, 34);
      });
      // Skybridge Arch connecting both wings high above the road (y = 14 -> 34m)
      const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(22, 16, 20), stoneMat);
      bridgeTop.position.set(0, 26, 0); bridgeTop.castShadow = true; hGrp.add(bridgeTop);
      const centerCrown = new THREE.Mesh(new THREE.SphereGeometry(7.2, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
      centerCrown.position.set(0, 34, 0); hGrp.add(centerCrown);

      const archBoard = T.createShopBoard('PALM CRESCENT GRAND ARCH', 'PALM JUMEIRAH · DUBAI', '#1F1310', '#F59E0B', 18, 2.8);
      archBoard.position.set(11.4, 24, 0); archBoard.rotation.y = Math.PI / 2; hGrp.add(archBoard);
      g.add(hGrp);

      // Line Palm Jumeirah Trunk Causeway with Iconic Date Palms!
      for (let px = -265; px <= -135; px += 26) {
        this.addDubaiPalm(g, px, 0.24, -10);
      }
    },

    addDubaiPalm(g, x, y, z) {
      const trunkMat = K.Perf.getMat('dxbPalmT', () => new THREE.MeshStandardMaterial({ color: 0x78563E, roughness: 0.92 }));
      const leafMat = K.Perf.getMat('dxbPalmL', () => new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.72, side: THREE.DoubleSide }));
      const tg = new THREE.Group(); tg.position.set(x, y, z);
      const trunk = new THREE.Mesh(K.Perf.getGeo('dxbPT', () => new THREE.CylinderGeometry(0.18, 0.28, 5.8, 7)), trunkMat);
      trunk.position.y = 2.9; tg.add(trunk);
      const fGeo = K.Perf.getGeo('dxbPF', () => new THREE.ConeGeometry(0.62, 3.0, 4));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fr = new THREE.Mesh(fGeo, leafMat);
        fr.position.set(Math.cos(a) * 1.25, 5.7, Math.sin(a) * 1.25);
        fr.rotation.z = -Math.PI / 2.6; fr.rotation.y = -a;
        tg.add(fr);
      }
      g.add(tg);
    },

    // 7. DUBAI MARINA, JBR BEACH & GIANT ROTATING AIN OBSERVATION WHEEL (-155, 175)
    buildMarinaJBRAndAinWheel(g) {
      const T = K.Textures;
      const whiteSteel = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, metalness: 0.78, roughness: 0.22 });
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.85 });

      // Giant 64m Illuminated Ain-Style Waterfront Observation Wheel at (-195, 185)!
      const wBase = new THREE.Group(); wBase.position.set(-195, -1.6, 185);
      const island = new THREE.Mesh(new THREE.CylinderGeometry(16, 19, 3.0, 18), new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.75 }));
      island.position.y = 1.0; wBase.add(island);
      [-10, 10].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 42, 8), whiteSteel);
        leg.position.set(0, 21, lz * 0.55); leg.rotation.x = lz > 0 ? 0.22 : -0.22; wBase.add(leg);
      });
      const wheelPivot = new THREE.Group(); wheelPivot.position.set(0, 38, 0);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(26, 0.75, 10, 32), whiteSteel);
      rim.rotation.y = Math.PI / 2; wheelPivot.add(rim);
      const ledRim = new THREE.Mesh(new THREE.TorusGeometry(25.2, 0.28, 6, 32), new THREE.MeshBasicMaterial({ color: 0xF472B6 }));
      ledRim.rotation.y = Math.PI / 2; wheelPivot.add(ledRim);
      for (let s = 0; s < 12; s++) {
        const a = (s / 12) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 52, 6), whiteSteel);
        spoke.rotation.x = a; wheelPivot.add(spoke);
        const pod = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
        pod.position.set(0, Math.cos(a) * 26, Math.sin(a) * 26); wheelPivot.add(pod);
      }
      wBase.add(wheelPivot);
      this.ainWheel = wheelPivot;
      g.add(wBase);

      // JBR Beach Cabanas & Palm Promenade + Wooden Marina Boat Pier!
      const cabanaCols = [0x38BDF8, 0xF97316, 0xEC4899, 0xFACC15];
      for (let cz = 55; cz <= 220; cz += 32) {
        this.addDubaiPalm(g, -112, 0, cz);
        const umb = new THREE.Mesh(new THREE.ConeGeometry(2.4, 0.9, 8), new THREE.MeshStandardMaterial({ color: cabanaCols[(cz / 32) % 4 | 0], roughness: 0.65 }));
        umb.position.set(-124, 2.6, cz + 8); g.add(umb);
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), woodMat);
        st.position.set(-124, 1.3, cz + 8); g.add(st);
      }

      // Marina Boat Pier & Launch Slipway at (-138, 175)
      const pier = new THREE.Mesh(new THREE.BoxGeometry(22, 0.35, 16), woodMat);
      pier.position.set(-142, -0.85, 175); pier.receiveShadow = true; g.add(pier);
      const pierSign = T.createShopBoard('DUBAI MARINA YACHT PIER', 'SUPERYACHT · JET SKI · SPEEDBOAT [E]', '#082F49', '#22D3EE', 11.5, 1.9);
      pierSign.position.set(-130, 3.2, 175); pierSign.rotation.y = Math.PI / 2; g.add(pierSign);

      // Spawn Drivable Dubai Luxury Yacht, Jet Ski & Speedboat floating in Arabian Gulf!
      if (K.Flood) {
        const dJet = K.Flood.createWatercraft('Jet Ski', -158, 184, 0x38BDF8, { city: 'dubai', root: g, skipGlobalRef: true });
        dJet.label = 'Dubai Marina AquaJet'; dJet.position.y = SEA_WATER_Y;
        const dBoat = K.Flood.createWatercraft('Speedboat', -164, 166, 0xFACC15, { city: 'dubai', root: g, skipGlobalRef: true });
        dBoat.label = 'JBR Gold Speedboat V8'; dBoat.position.y = SEA_WATER_Y;
      }

      const yachtMesh = K.Vehicles.buildRiverCruiseMesh();
      yachtMesh.position.set(-182, SEA_WATER_Y, 120);
      g.add(yachtMesh);
      this.yacht = {
        type: 'River Cruise', label: 'Dubai Marina Luxury Yacht', city: 'dubai',
        isWatercraft: true, isCruise: true, color: 0xF8FAFC, mesh: yachtMesh,
        position: new THREE.Vector3(-182, SEA_WATER_Y, 120), vel: new THREE.Vector3(),
        vy: 0, pitch: 0, roll: 0, suspY: 0, suspVel: 0, rotationY: 0, steerAngle: 0,
        maxSpeed: 24, accel: 13, mass: 9500, hullHalfL: 5.4, hullHalfW: 2.1, draftOffset: 0.42,
        hullCircles: [{ x: 0, z: 3.6, r: 2.2 }, { x: 0, z: 0, r: 2.2 }, { x: 0, z: -3.6, r: 2.2 }],
        driverSeat: new THREE.Vector3(0, 3.65, 2.75), catSeat: new THREE.Vector3(0.8, 3.72, 2.9),
        friendSeats: [new THREE.Vector3(-1.0, 3.55, 1.4), new THREE.Vector3(1.0, 3.55, 1.4)],
        isDrifting: false, flatTires: false, lightsOn: true, wasAirborne: false, autoCruiseDir: 1,
        wheels: [], frontWheelPivots: [], headlights: yachtMesh.userData.headlights, brakeLights: [], lightBeams: yachtMesh.userData.lightBeams
      };
      K.Player.vehicles.push(this.yacht);
    },

    // 8. DEIRA GOLD SOUK & KARAK CHAI CORNER (225, -40)
    buildDeiraGoldSoukAndKarak(g) {
      const T = K.Textures;
      const sGrp = new THREE.Group(); sGrp.position.set(240, 0, -40);
      const coralStone = new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#C9A882'), roughness: 0.85 });
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x6B3E26, roughness: 0.82 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.88, roughness: 0.18 });

      const soukHall = new THREE.Mesh(new THREE.BoxGeometry(18, 9.5, 42), coralStone);
      soukHall.position.y = 4.75; soukHall.castShadow = true; sGrp.add(soukHall);
      // Iconic Emirati Barjeel Wind-Tower crowning Deira Gold Souk!
      const barjeel = new THREE.Mesh(new THREE.BoxGeometry(6.5, 8.5, 6.5), coralStone);
      barjeel.position.set(0, 13.5, 0); barjeel.castShadow = true; sGrp.add(barjeel);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.25, 38), woodMat);
      canopy.position.set(-12, 4.4, 0); sGrp.add(canopy);
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.4, 34), goldMat);
      goldTrim.position.set(-9.2, 2.4, 0); sGrp.add(goldTrim);

      const soukSign = T.createShopBoard('DEIRA GOLD SOUK · KARAK CHAI', 'سوق الذهب دبي · KARAK & SHAWARMA (AED 5) [T]', '#1B140B', '#FACC15', 16, 2.5);
      soukSign.position.set(-9.2, 6.8, 0); soukSign.rotation.y = -Math.PI / 2; sGrp.add(soukSign);

      const karakRing = new THREE.Mesh(
        new THREE.RingGeometry(2.0, 2.7, 24),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.82, side: THREE.DoubleSide })
      );
      karakRing.rotation.x = -Math.PI / 2; karakRing.position.set(-18, 0.16, 0); sGrp.add(karakRing);

      g.add(sGrp);
      K.Physics.addStaticBox(240, -40, 18, 42);
    },

    // 9. DXB AIRPORT TERMINAL 3, PARKED WIDEBODY JET & RETURN FLIGHT GATE (235, -210)
    buildDxbAirportTerminal(g) {
      const T = K.Textures;
      const aGrp = new THREE.Group(); aGrp.position.set(245, 0, -242);
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.12, metalness: 0.85, transparent: true, opacity: 0.55 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.72, roughness: 0.24 });

      const term = new THREE.Mesh(new THREE.BoxGeometry(58, 13, 24), glassMat);
      term.position.y = 6.5; term.castShadow = true; aGrp.add(term);
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 62, 16, 1, false, 0, Math.PI), roofMat);
      roof.rotation.z = Math.PI / 2; roof.scale.set(0.35, 1, 1); roof.position.y = 13.0; aGrp.add(roof);

      const dxbSign = T.createShopBoard('DXB INTERNATIONAL · TERMINAL 3', 'FLY BACK TO KALUPUR (AMD) FREE [T]', '#090D16', '#4ADE80', 22, 3.2);
      dxbSign.position.set(0, 9.6, 12.4); aGrp.add(dxbSign);

      // Glowing Green Return-Flight Gate Ring right on Terminal Forecourt (world 235, -218)
      const gateRing = new THREE.Mesh(
        new THREE.RingGeometry(2.8, 3.8, 28),
        new THREE.MeshBasicMaterial({ color: 0x4ADE80, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
      );
      gateRing.rotation.x = -Math.PI / 2; gateRing.position.set(-10, 0.16, 24); aGrp.add(gateRing);

      // Parked Stylized Widebody Jet on DXB Apron (East of Terminal)
      const jet = new THREE.Group(); jet.position.set(58, 0, 8); jet.rotation.y = -0.35;
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.22, metalness: 0.35 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xE29B47, metalness: 0.78, roughness: 0.22 });
      const fuse = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 34, 14), whiteMat);
      fuse.rotation.x = Math.PI / 2; fuse.position.y = 4.2; fuse.castShadow = true; jet.add(fuse);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(32, 0.45, 5.5), whiteMat);
      wing.position.set(0, 3.8, 2); jet.add(wing);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 8.2, 4.8), goldMat);
      tail.position.set(0, 8.2, -14.5); jet.add(tail);
      aGrp.add(jet);

      g.add(aGrp);
      K.Physics.addStaticBox(245, -242, 58, 24);
    },

    // 10. SPAWN DRIVABLE DUBAI SIGNATURE VEHICLES & RHD AUTONOMOUS TRAFFIC!
    spawnDubaiVehiclesAndTraffic(g) {
      const addDubaiRide = (spec) => {
        const vObj = K.Player.addVehicleSpec({ ...spec, city: 'dubai', targetRoot: g });
        return vObj;
      };

      // Signature Dubai Rides Parked Across Iconic Spots
      addDubaiRide({
        type: 'Dubai Taxi', label: 'Dubai RTA Taxi', x: 210, z: -206, rotationY: -Math.PI / 2, color: 0xF3E6C8,
        maxSpeed: 33, accel: 26, mass: 1220,
        hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }],
        driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05), catSeat: new THREE.Vector3(0.46, 0.62, 0.42),
        friendSeats: [new THREE.Vector3(0.46, 0.56, -0.05), new THREE.Vector3(0, 0.56, -0.85)]
      });
      addDubaiRide({
        type: 'Luxury SUV', label: 'Dubai VIP Matte G-SUV', x: 42, z: -6, rotationY: 0.4, color: 0x111318,
        maxSpeed: 38, accel: 31, mass: 1950,
        hullCircles: [{ x: 0, z: 1.48, r: 1.12 }, { x: 0, z: 0, r: 1.15 }, { x: 0, z: -1.48, r: 1.12 }],
        driverSeat: new THREE.Vector3(-0.48, 0.92, -0.08), catSeat: new THREE.Vector3(0.48, 0.98, 0.42),
        friendSeats: [new THREE.Vector3(0.48, 0.92, -0.08), new THREE.Vector3(0, 0.92, -0.95)]
      });
      addDubaiRide({
        type: 'Hypercar', label: 'Dubai Pearl Apex V12', x: -272, z: -4, rotationY: Math.PI / 2, color: 0xF8FAFC,
        maxSpeed: 47, accel: 40, mass: 1240,
        hullCircles: [{ x: 0, z: 1.45, r: 1.08 }, { x: 0, z: 0, r: 1.12 }, { x: 0, z: -1.45, r: 1.08 }],
        driverSeat: new THREE.Vector3(-0.46, 0.48, -0.05), catSeat: new THREE.Vector3(0.46, 0.56, 0.45),
        friendSeats: [new THREE.Vector3(0.46, 0.48, -0.05), new THREE.Vector3(0, 0.48, -0.85)]
      });
      addDubaiRide({
        type: 'Desert Buggy', label: 'Arabian Dune Sand Buggy', x: 256, z: 72, rotationY: Math.PI / 2, color: 0xF97316,
        maxSpeed: 34, accel: 32, mass: 680,
        hullCircles: [{ x: 0, z: 1.15, r: 0.95 }, { x: 0, z: -1.15, r: 0.95 }],
        driverSeat: new THREE.Vector3(-0.34, 0.68, -0.10), catSeat: new THREE.Vector3(0.34, 0.74, 0.35),
        friendSeats: [new THREE.Vector3(0.34, 0.68, -0.10)]
      });
      addDubaiRide({
        type: 'Desert Buggy', label: 'JBR Beach Sand Buggy', x: -116, z: 132, rotationY: 0, color: 0x38BDF8,
        maxSpeed: 34, accel: 32, mass: 680,
        hullCircles: [{ x: 0, z: 1.15, r: 0.95 }, { x: 0, z: -1.15, r: 0.95 }],
        driverSeat: new THREE.Vector3(-0.34, 0.68, -0.10), catSeat: new THREE.Vector3(0.34, 0.74, 0.35),
        friendSeats: [new THREE.Vector3(0.34, 0.68, -0.10)]
      });

      // Spawn 10 Right-Hand Drive Autonomous Dubai Traffic Vehicles on SZR, Downtown, Palm & Deira!
      const rg = K.RoadGraph;
      const templates = [
        { type: 'Dubai Taxi', color: 0xF3E6C8, speed: 15.5, mass: 1220 },
        { type: 'Dubai Taxi', color: 0xF3E6C8, speed: 14.8, mass: 1220 },
        { type: 'Dubai Taxi', color: 0xF3E6C8, speed: 15.2, mass: 1220 },
        { type: 'Luxury SUV', color: 0x111318, speed: 16.5, mass: 1950 },
        { type: 'Luxury SUV', color: 0xF8FAFC, speed: 15.8, mass: 1950 },
        { type: 'Sports Car', color: 0xF43F5E, speed: 18.2, mass: 1150 },
        { type: 'Sports Car', color: 0x38BDF8, speed: 17.8, mass: 1150 },
        { type: 'Hypercar',   color: 0xFACC15, speed: 19.5, mass: 1240 },
        { type: 'Hypercar',   color: 0xE2E8F0, speed: 19.0, mass: 1240 },
        { type: 'Luxury SUV', color: 0x1E293B, speed: 16.0, mass: 1950 }
      ];
      templates.forEach((tpl, idx) => {
        const e = rg.edges[(idx * 3) % rg.edges.length];
        if (!e) return;
        const flip = idx % 2 === 1;
        const fromNode = flip ? e.b : e.a;
        const toNode = flip ? e.a : e.b;
        const lp = rg.getLanePoint(fromNode, toNode, e.id, 0.35 + (idx % 3) * 0.15, 0.24);
        const mesh = K.Vehicles.buildDetailedVehicleMesh(tpl.type, tpl.color);
        mesh.position.set(lp.x, 0.12, lp.z);
        g.add(mesh);

        const isSuv = tpl.type === 'Luxury SUV';
        const dSeat = isSuv ? new THREE.Vector3(-0.48, 0.92, -0.08) : new THREE.Vector3(-0.46, 0.56, -0.05);
        const driver = K.Characters.createRealisticHumanRig({ skin: '#d99b66', shirt: '#F8FAFC', pants: '#111827' });
        driver.setSeated(true); driver.root.position.copy(dSeat); mesh.add(driver.root);

        this.trafficVehicles.push({
          ...tpl, city: 'dubai', isTraffic: true, mesh, driverRig: driver, minRoadW: 10,
          label: tpl.type === 'Dubai Taxi' ? 'Dubai RTA Taxi' : tpl.type === 'Luxury SUV' ? 'Dubai VIP SUV' : tpl.type === 'Hypercar' ? 'Dubai Supercar' : 'SZR GT Coupe',
          maxSpeed: tpl.type === 'Hypercar' ? 45 : tpl.type === 'Luxury SUV' ? 37 : 34,
          accel: 28,
          hullCircles: [{ x: 0, z: 1.38, r: 1.06 }, { x: 0, z: 0, r: 1.10 }, { x: 0, z: -1.38, r: 1.06 }],
          driverSeat: dSeat,
          catSeat: new THREE.Vector3(0.46, isSuv ? 0.98 : 0.62, 0.42),
          friendSeats: [new THREE.Vector3(0.46, isSuv ? 0.92 : 0.56, -0.05)],
          position: new THREE.Vector3(lp.x, 0.12, lp.z), vel: new THREE.Vector3(),
          vy: 0, suspY: 0, suspVel: 0, rotationY: Math.atan2(lp.fx, lp.fz), steerAngle: 0,
          isDrifting: false, flatTires: false, lightsOn: true,
          fromNode, toNode, currentEdgeId: e.id, stunTimer: 0, stuckTimer: 0,
          wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots,
          headlights: mesh.userData.headlights || [], brakeLights: mesh.userData.brakeLights || [],
          lightBeams: mesh.userData.lightBeams || []
        });
      });
    },

    // 11. Lightweight Living Dubai Citizens & Tourists (Burj Plaza, JBR Beach, Deira Souk)
    spawnDubaiCrowds(g) {
      const hubs = [
        { cx: 46, cz: 10, r: 14, count: 7 },
        { cx: -112, cz: 155, r: 14, count: 6 },
        { cx: 215, cz: -40, r: 12, count: 6 },
        { cx: -275, cz: -10, r: 12, count: 5 }
      ];
      const shirts = ['#F8FAFC', '#0EA5E9', '#E29B47', '#1E293B', '#EC4899', '#10B981'];
      let idx = 0;
      hubs.forEach((h) => {
        for (let i = 0; i < h.count; i++) {
          idx++;
          const a = (i / h.count) * Math.PI * 2;
          const sx = h.cx + Math.cos(a) * (3 + (i % 3) * 3.5);
          const sz = h.cz + Math.sin(a) * (3 + (i % 3) * 3.5);
          const rig = K.Characters.createRealisticHumanRig({
            skin: idx % 2 === 0 ? '#f1c27d' : '#d99b66',
            shirt: shirts[idx % shirts.length],
            pants: idx % 3 === 0 ? '#F8FAFC' : '#1E2430'
          });
          rig.root.position.set(sx, 0, sz);
          g.add(rig.root);
          this.citizens.push({
            hub: h, rig, pos: new THREE.Vector3(sx, 0, sz), vel: new THREE.Vector3(),
            vy: 0, r: 0.34, inVehicle: false, knockdownTimer: 0, tumbleSpeed: 0,
            goal: new THREE.Vector3(sx + 6, 0, sz + 4), walkCycle: Math.random() * 6, baseSpeed: 1.55
          });
        }
      });
    },

    // =========================================================================
    // DUBAI ACCURATE 3D ELEVATION, WATER, SAND & GUARDRAIL PHYSICS!
    // =========================================================================
    isInGulfWater(x, z) {
      if (x >= -124) return false;
      // Palm Trunk Causeway & Fronds & Crescent Island are solid land above sea!
      if (Math.abs(z + 10) <= 10.0 && x >= -295 && x <= -115) return false;
      if ((Math.abs(z + 58) <= 11.5 || Math.abs(z - 38) <= 11.5) && x >= -265 && x <= -145) return false;
      if (x >= -360 && x <= -276 && z >= -104 && z <= 84) return false;
      // Ain Wheel Island
      if (Math.hypot(x + 195, z - 185) <= 17) return false;
      // Marina Pier deck
      if (x >= -153 && x <= -131 && z >= 167 && z <= 183) return false;
      return true;
    },

    getWaveHeight(x, z, t = (K.Flood ? K.Flood.time : 0)) {
      if (!this.isInGulfWater(x, z)) return -99;
      return SEA_WATER_Y + 0.16 * (Math.sin(x * 0.08 + z * 0.05 + t * 2.1) * 0.6 + Math.cos(z * 0.09 - t * 1.7) * 0.4);
    },

    getGroundInfo(x, z, currentY = 0) {
      // 1. Burj Khalifa 142m Sky-Deck (y = 112m!)
      if (currentY >= 104 && Math.hypot(x - BURJ_X, z - BURJ_Z) <= 11.5) {
        return { y: BURJ_DECK_Y, slopeX: 0, slopeZ: 0, surface: 'burj_skydeck' };
      }

      // 2. Elevated Dubai Metro Station Ramps (street y=0 -> platform y=7.5m)
      for (let i = 0; i < METRO_STATIONS.length; i++) {
        const st = METRO_STATIONS[i];
        if (Math.abs(x - (METRO_X + 5.0)) <= 2.2 && z >= st.z + 1.5 && z <= st.z + 16.5) {
          const frac = Math.max(0, Math.min(1, (st.z + 16.0 - z) / 14.0));
          const ry = frac * METRO_Y;
          if (currentY >= ry - 2.4 && currentY <= ry + 2.8) {
            return { y: ry, slopeX: 0, slopeZ: -METRO_Y / 14.0, surface: 'dubai_metro_ramp' };
          }
        }
      }

      // 3. Elevated Dubai Metro Red Line Viaduct Deck (x ∈ [-15.8, -5.5], y = 7.5m)
      if (currentY >= 5.2 && x >= METRO_X - 3.8 && x <= METRO_X + 6.5 && z >= -265 && z <= 255) {
        return { y: METRO_Y, slopeX: 0, slopeZ: 0, surface: 'dubai_metro' };
      }

      // 4. Palm Jumeirah Trunk Causeway & Crescent Island
      if (Math.abs(z + 10) <= 10.0 && x >= -295 && x <= -115) {
        return { y: 0.24, slopeX: 0, slopeZ: 0, surface: 'dubai_tarmac' };
      }
      if ((Math.abs(z + 58) <= 11.5 || Math.abs(z - 38) <= 11.5) && x >= -265 && x <= -145) {
        return { y: 0.22, slopeX: 0, slopeZ: 0, surface: 'sand' };
      }
      if (x >= -360 && x <= -276 && z >= -104 && z <= 84) {
        return { y: 0.24, slopeX: 0, slopeZ: 0, surface: 'dubai_tarmac' };
      }

      // 5. Marina Boat Pier
      if (x >= -153 && x <= -131 && z >= 167 && z <= 183) {
        return { y: -0.68, slopeX: 0, slopeZ: 0, surface: 'dubai_pier' };
      }

      // 6. Arabian Gulf Seabed
      if (this.isInGulfWater(x, z)) {
        return { y: SEA_BED_Y, slopeX: 0, slopeZ: 0, surface: 'gulf_seabed' };
      }

      // 7. JBR Golden Sand Beach
      if (x >= -134 && x <= -98 && z >= 18 && z <= 255) {
        return { y: 0.08, slopeX: 0, slopeZ: 0, surface: 'sand' };
      }

      // 8. Eastern Arabian Desert Dunes (True Analytical Dune Height & Slope!)
      if (x > 258) {
        const y0 = this.getDesertDuneHeight(x, z);
        const yX = this.getDesertDuneHeight(x + 1.0, z);
        const yZ = this.getDesertDuneHeight(x, z + 1.0);
        return { y: y0, slopeX: yX - y0, slopeZ: yZ - y0, surface: 'sand' };
      }

      const rdY = (K.Riverfront && K.Riverfront.getRoadSurfaceY) ? K.Riverfront.getRoadSurfaceY(x, z, K.DUBAI_ROADS) : 0.125;
      return { y: rdY, slopeX: 0, slopeZ: 0, surface: 'dubai_tarmac' };
    },

    constrainEntity(pos, r, vel, y, isVehicle) {
      // Gentle guardrail on Palm Causeway so speeding cars don't accidentally tumble into the Gulf
      if (isVehicle && pos.x < -125 && pos.x > -276 && Math.abs(pos.z + 10) < 11.5 && y > -0.2) {
        const dz = pos.z + 10;
        const lim = 9.0 - r;
        if (Math.abs(dz) > lim) {
          pos.z = -10 + Math.sign(dz) * lim;
          if (vel && Math.sign(vel.z) === Math.sign(dz)) vel.z *= -0.3;
          return true;
        }
      }
      return false;
    },

    // =========================================================================
    // INTERACTIVE DUBAI EXPERIENCES (SKY-DECK JUMP, FOUNTAIN, LED, KARAK CHAI)
    // =========================================================================
    cycleBurjLED() {
      this.burjLedIndex = (this.burjLedIndex + 1) % BURJ_LED_MODES.length;
      const m = BURJ_LED_MODES[this.burjLedIndex];
      K.AudioFX.fountainChime();
      K.UI.showToast(`Burj Khalifa LED Facade Show: ${m.name}!`);
    },

    triggerFountainShow() {
      this.fountainActive = true;
      this.fountainTimer = 20.0;
      K.AudioFX.fountainChime();
      K.UI.showToast('THE DUBAI FOUNTAIN MUSICAL SHOW IS LIVE AT BURJ LAKE!');
    },

    useBurjSkyLift() {
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      const goingUp = K.Player.position.y < 50;
      if (goingUp) {
        K.Player.position.set(BURJ_X - 8.5, BURJ_DECK_Y, BURJ_Z);
        K.Player.vel.set(0, 0, 0); K.Player.vy = 0;
        if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);
        K.Cat.callToPlayer(K.Player.position);
        K.AudioFX.fountainChime();
        K.UI.showToast('AT THE TOP SKY (142m)! Walk off the edge to Skydive with your Uttarayan Kite Parachute!');
      } else {
        K.Player.position.set(52, 0, 4);
        K.Player.vel.set(0, 0, 0); K.Player.vy = 0;
        if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);
        K.Cat.callToPlayer(K.Player.position);
        K.UI.showToast('Returned to Burj Khalifa Ground Plaza!');
      }
    },

    eatKarakChai() {
      const costInr = 5 * (K.AED_RATE || 25); // AED 5 = ₹125
      if (K.Player.cash < costInr) {
        K.UI.showToast(`Need ₹${costInr} (AED 5) for Deira Karak Chai & Shawarma!`);
        return;
      }
      K.Player.cash -= costInr;
      K.Combat.heal(50, 35);
      K.UI.saveGame();
      K.UI.showToast(`Enjoyed hot Deira Karak Chai & Chicken Shawarma! (+50 HP, +35 Armor, -AED 5 / ₹${costInr})`);
    },

    getAreaName(x, z) {
      if (K.Player.position.y > 100 && Math.hypot(x - BURJ_X, z - BURJ_Z) < 20) return 'Burj Khalifa · 142m Sky-Deck';
      if (K.Player.position.y > 5.5 && Math.abs(x - METRO_X) < 12) return 'Dubai Metro · Red Line Viaduct';
      let best = null, dMin = Infinity;
      for (const lm of K.DUBAI_LANDMARKS) {
        const d = Math.hypot(x - lm.x, z - lm.z);
        if (d < dMin) { dMin = d; best = lm; }
      }
      if (dMin < 58) return best.area;
      if (x < -130) return 'Arabian Gulf · Palm Jumeirah';
      if (x > 255) return 'Arabian Desert Rim Dunes';
      return 'Sheikh Zayed Rd · Downtown Dubai';
    },

    getNearestRoadName(x, z) {
      let bestName = 'Sheikh Zayed Rd (E11)', bestDist = Infinity;
      for (const rd of K.DUBAI_ROADS) {
        for (let i = 0; i < rd.pts.length - 1; i++) {
          const [ax, az] = rd.pts[i], [bx, bz] = rd.pts[i + 1];
          const abx = bx - ax, abz = bz - az, l2 = abx * abx + abz * abz || 1;
          const t = Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / l2));
          const d = Math.hypot(x - (ax + t * abx), z - (az + t * abz));
          if (d < bestDist) { bestDist = d; bestName = rd.name; }
        }
      }
      return bestName;
    },

    // Per-Frame Update (ONLY runs when activeCity === 'dubai'!)
    update(dt, t, isNight, waterTick = true) {
      if (!this.built || !this.isActive()) return;

      // 1. Trigger Automatic Skydiving if player walks/jumps off Burj Khalifa 142m Sky-Deck!
      if (!K.Player.currentVehicle && K.Aviation && !K.Aviation.skydiving && !(K.Superheroes && K.Superheroes.isFlying)) {
        if (K.Player.position.y > 22 && K.Player.vy < -5.5) {
          K.Aviation.startSkydive(K.Player.position.clone(), K.Player.vel.clone());
        }
      }

      // 2. Animate Burj Khalifa Full-Tower LED Show + Blinking Spire Beacon
      const mode = BURJ_LED_MODES[this.burjLedIndex];
      const cols = mode.colors;
      for (let i = 0; i < this.burjLedMats.length; i++) {
        const it = this.burjLedMats[i];
        const ci = Math.floor((it.band + t * 2.2) % cols.length);
        it.mat.color.setHex(cols[ci < 0 ? 0 : ci]);
      }
      if (this.burjBeacon) this.burjBeacon.visible = Math.sin(t * 4.5) > 0;

      // 3. Rotate Ain Observation Wheel & Toggle Night Lamp Halos
      if (this.ainWheel) this.ainWheel.rotation.x += dt * 0.14;
      for (let i = 0; i < this.lampHalos.length; i++) this.lampHalos[i].visible = isNight;

      // 4. Animate Arabian Gulf Waves (throttled cleanly by K.Perf!)
      if (this.seaMesh && this.seaMat) {
        this.seaMat.color.setHex(isNight ? 0x0C4A6E : 0x14B8A6);
        this.seaMat.map.offset.x = (t * 0.015) % 1;
        this.seaMat.map.offset.y = (t * 0.020) % 1;
        if (waterTick && (!K.Perf || K.Perf.withinLOD(-200, K.Player.position.z, K.Player.position, 2.4))) {
          const pa = this.seaGeo.attributes.position;
          const arr = pa.array, base = this.seaBase;
          for (let i = 0; i < arr.length; i += 3) {
            const vx = base[i] - 264, vz = base[i + 2];
            arr[i + 1] = SEA_WATER_Y + 0.16 * (Math.sin(vx * 0.08 + vz * 0.05 + t * 2.1) * 0.6 + Math.cos(vz * 0.09 - t * 1.7) * 0.4);
          }
          pa.needsUpdate = true;
        }
      }

      // 5. Dubai Fountain Musical Water-Jet Arcs (thermal-capped!)
      const nearFountain = !K.Perf || K.Perf.withinLOD(52, 34, K.Player.position, 1.4);
      const jetCap = (K.Perf && K.Perf.mode === 'cool') ? 22 : 48;
      if (this.fountainActive && nearFountain && Math.random() < 0.6 && this.fountainJets.length < jetCap) {
        const jx = 34 + Math.random() * 36;
        const jz = 22 + Math.random() * 24;
        const col = cols[Math.floor(Math.random() * cols.length)];
        const m = new THREE.Mesh(
          K.Perf.getGeo('dxbJet', () => new THREE.SphereGeometry(0.26, 5, 5)),
          K.Perf.getMat(`dxbJetM_${col}`, () => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false }))
        );
        m.position.set(jx, 0.35, jz);
        this.root.add(m);
        this.fountainJets.push({
          mesh: m,
          vel: new THREE.Vector3((Math.random() - 0.5) * 1.8, 12.5 + Math.sin(t * 3.5 + jx * 0.2) * 5.0, (Math.random() - 0.5) * 1.8),
          life: 1.45
        });
      }
      for (let i = this.fountainJets.length - 1; i >= 0; i--) {
        const fj = this.fountainJets[i];
        fj.life -= dt; fj.vel.y -= 17 * dt;
        fj.mesh.position.addScaledVector(fj.vel, dt);
        if (fj.life <= 0 || fj.mesh.position.y < 0.2) {
          this.root.remove(fj.mesh);
          this.fountainJets.splice(i, 1);
        }
      }

      // 6. Autonomous Dubai Metro Red Line Train (stops at DXB, Burj Khalifa & Dubai Marina!)
      if (this.metroTrain) {
        const mt = this.metroTrain;
        if (K.Player.currentVehicle !== mt) {
          if (this.metroWait > 0) {
            this.metroWait -= dt; mt.vel.z *= Math.pow(0.05, dt);
          } else {
            mt.vel.z += (this.metroDir * 19.0 - mt.vel.z) * Math.min(1, dt * 2.5);
            mt.position.z += mt.vel.z * dt;
            for (let s = 0; s < METRO_STATIONS.length; s++) {
              const st = METRO_STATIONS[s];
              if (Math.abs(mt.position.z - st.z) < 0.8 && Math.abs(mt.vel.z) > 1.0) {
                mt.position.z = st.z + this.metroDir * 0.9;
                this.metroWait = 4.0;
                if (st.z >= 160) this.metroDir = -1;
                if (st.z <= -200) this.metroDir = 1;
                break;
              }
            }
            if (mt.position.z > 230) { mt.position.z = 230; this.metroDir = -1; }
            if (mt.position.z < -240) { mt.position.z = -240; this.metroDir = 1; }
          }
          mt.mesh.position.copy(mt.position);
        }
        if (mt.lightBeams) mt.lightBeams.forEach((b) => (b.visible = isNight && mt.lightsOn));
      }

      // 7. Autonomous Dubai Marina Luxury Yacht Cruising off JBR!
      if (this.yacht && K.Player.currentVehicle !== this.yacht) {
        const yc = this.yacht;
        yc.position.z += yc.autoCruiseDir * 5.0 * dt;
        if (yc.position.z > 240) yc.autoCruiseDir = -1;
        if (yc.position.z < 45) yc.autoCruiseDir = 1;
        yc.rotationY = yc.autoCruiseDir > 0 ? 0 : Math.PI;
        yc.position.y = this.getWaveHeight(yc.position.x, yc.position.z, t) - 0.38;
        yc.pitch = Math.sin(t * 1.5) * 0.025;
        yc.roll = Math.cos(t * 1.2) * 0.03;
      }

      // 8. Lightweight LOD-Culled Dubai Pedestrian Movement
      const refP = K.Player.position;
      const lodSq = Math.pow(K.Perf ? K.Perf.getProfile().lodDist * 1.2 : 110, 2);
      for (let i = 0; i < this.citizens.length; i++) {
        const c = this.citizens[i];
        const dSq = (c.pos.x - refP.x) ** 2 + (c.pos.z - refP.z) ** 2;
        if (dSq > lodSq) { c.rig.root.visible = false; continue; }
        c.rig.root.visible = true;
        if (c.knockdownTimer > 0) { K.NPCs.stepKnockdown(c, dt); c.rig.root.position.copy(c.pos); continue; }
        const dx = c.goal.x - c.pos.x, dz = c.goal.z - c.pos.z, d = Math.hypot(dx, dz);
        if (d < 1.2) {
          const a = Math.random() * Math.PI * 2;
          c.goal.set(c.hub.cx + Math.cos(a) * c.hub.r, 0, c.hub.cz + Math.sin(a) * c.hub.r);
        } else {
          c.pos.x += (dx / d) * c.baseSpeed * dt;
          c.pos.z += (dz / d) * c.baseSpeed * dt;
          c.rig.root.rotation.y = Math.atan2(dx, dz);
          c.walkCycle += dt * 4.4;
          K.Characters.applyRealisticGait(c.rig, c.walkCycle, c.baseSpeed, t + i, { blend: 1 });
        }
        c.rig.root.position.copy(c.pos);
      }
    }
  };

  // =========================================================================
  // DUAL-REALM WORLD & FLIGHT MANAGER (KALUPUR AMD <-> DUBAI DXB)
  // =========================================================================
  const World = {
    activeCity: 'ahmedabad',
    scene: null,
    ahmedabadRoot: null,
    dubaiRoot: null,
    ahmedabadTraffic: null,
    isFlyingTransition: false,
    shipRixaChecked: true,
    flightTimer: null,
    pendingArrive: null,

    init(scene, ahmedabadRoot, dubaiRoot, profile) {
      this.scene = scene;
      this.ahmedabadRoot = ahmedabadRoot;
      this.dubaiRoot = dubaiRoot;
      this.activeCity = 'ahmedabad';
      this.shipRixaChecked = true;
      Dubai.shippedRixaUnlocked = !!(profile && profile.shippedRixaUnlocked);
      this.syncTravelUI();
    },

    getActiveRoot() {
      return this.activeCity === 'dubai' ? this.dubaiRoot : this.ahmedabadRoot;
    },

    isDubai() {
      return this.activeCity === 'dubai';
    },

    getActiveLandmarks() {
      return this.activeCity === 'dubai' ? K.DUBAI_LANDMARKS : K.LANDMARKS;
    },

    getActiveRoads() {
      return this.activeCity === 'dubai' ? K.DUBAI_ROADS : K.KALUPUR_ROADS;
    },

    // Move Hero KTR Turbo Rixa #01 cleanly between Kalupur Tower & DXB Terminal 3 Air-Cargo Bay!
    relocateHeroRixa(targetCity) {
      const heroRixa = K.Player.vehicles.find((v) => v.type === 'KTR Turbo Rixa' && !v.isSpawned);
      if (!heroRixa) return;
      const root = targetCity === 'dubai' ? this.dubaiRoot : this.ahmedabadRoot;
      root.add(heroRixa.mesh);
      heroRixa.city = targetCity;
      if (targetCity === 'dubai') {
        heroRixa.position.set(222, 0, -214);
        heroRixa.rotationY = -Math.PI / 2;
      } else {
        heroRixa.position.set(-16.0, 0, -50.8);
        heroRixa.rotationY = 0.48;
      }
      heroRixa.vel.set(0, 0, 0);
      heroRixa.vy = 0;
      heroRixa.mesh.position.copy(heroRixa.position);
      heroRixa.mesh.rotation.set(0, heroRixa.rotationY, 0);
    },

    flyTo(targetCity, opts = {}) {
      if (this.isFlyingTransition) return;
      if (targetCity === this.activeCity) {
        K.UI.showToast(targetCity === 'dubai' ? 'You are already in Dubai!' : 'You are already in Kalupur, Ahmedabad!');
        return;
      }

      const toDubai = targetCity === 'dubai';
      const vipFree = !!(opts.free || (K.Cheats && K.Cheats.godMode));
      const ticketCost = toDubai ? (vipFree ? 0 : 350) : 0;
      const wantShipRixa = toDubai && (opts.shipRixa !== undefined ? !!opts.shipRixa : this.shipRixaChecked);
      const cargoCost = (wantShipRixa && !Dubai.shippedRixaUnlocked && !vipFree) ? 150 : 0;
      const totalCost = ticketCost + cargoCost;

      if (totalCost > 0 && K.Player.cash < totalCost) {
        K.UI.showToast(`Need ₹${totalCost} for AMD → DXB ticket${cargoCost > 0 ? ' + Rixa Air-Cargo' : ''}! (Or use HESOYAM / ZYRACFREE)`);
        return;
      }
      if (totalCost > 0) K.Player.cash -= totalCost;
      if (wantShipRixa) Dubai.shippedRixaUnlocked = true;

      // Clean exit from vehicle/drone/police/races/hangouts/streetview before boarding flight
      if (K.Combat && K.Combat.droneActive) K.Combat.toggleDrone(false);
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      if (K.Aviation && K.Aviation.skydiving) K.Aviation.endSkydive();
      if (K.Superheroes) K.Superheroes.isFlying = false;
      if (K.PoliceSystem) K.PoliceSystem.clearWanted();
      if (K.NPCs && K.NPCs.clearAllHangouts) K.NPCs.clearAllHangouts();
      if (K.Anime && K.Anime.resetAllEffects) K.Anime.resetAllEffects();
      if (K.Flood && K.Flood.raceActive) K.Flood.stopBoatRace(true);
      if (K.Kankaria && K.Kankaria.kartRace) K.Kankaria.kartRace.active = false;
      if (K.StreetView && K.StreetView.resetForCitySwitch) K.StreetView.resetForCitySwitch();
      if (K.UI) {
        K.UI.activeGig = null;
        if (K.UI.phoneOpen) K.UI.togglePhone(false);
        K.UI.toggleMobileDrawer(false);
      }
      if (K.Map) K.Map.clearWaypoint();

      this.isFlyingTransition = true;
      K.AudioFX.fountainChime();

      // Show sleek Flight Boarding Transition Overlay!
      const ov = document.getElementById('flight-overlay');
      const rTitle = document.getElementById('flight-route-title');
      const rSub = document.getElementById('flight-route-sub');
      const rBar = document.getElementById('flight-progress-fill');
      if (rTitle) rTitle.textContent = toDubai ? 'AMD (KALUPUR)  ✈  DXB (DUBAI)' : 'DXB (DUBAI)  ✈  AMD (KALUPUR)';
      if (rSub) rSub.textContent = toDubai
        ? (wantShipRixa ? 'Emirates-Style Direct · KTR Turbo Rixa #01 loaded in Air-Cargo Bay · Right-Hand Drive active!' : 'Direct Flight to DXB Terminal 3 · Right-Hand Drive & Burj Khalifa Sky-Deck ready!')
        : 'Returning to Kalupur Tower, Old City Ahmedabad (PIN 380001)...';
      if (rBar) { rBar.style.width = '0%'; setTimeout(() => { rBar.style.width = '100%'; }, 40); }
      if (ov) ov.classList.remove('d-none');

      const completeArrival = () => {
        if (!this.isFlyingTransition) return;
        clearTimeout(this.flightTimer);
        this.flightTimer = null;

        // Save Ahmedabad traffic list once before first swap
        if (!this.ahmedabadTraffic && K.Traffic) {
          this.ahmedabadTraffic = K.Traffic.vehicles;
        }

        this.activeCity = targetCity;

        // Lazy-build Dubai on first visit (zero startup overhead!)
        if (toDubai && !Dubai.built) {
          Dubai.build(this.dubaiRoot);
          if (K.Businesses) K.Businesses.syncOwned3DMarkers();
        }
        this.ahmedabadRoot.visible = !toDubai;
        this.dubaiRoot.visible = toDubai;

        K.Physics.switchCity(targetCity);
        K.RoadGraph.switchCity(targetCity);

        // Swap active autonomous traffic array cleanly
        if (K.Traffic) {
          K.Traffic.vehicles = toDubai ? Dubai.trafficVehicles : (this.ahmedabadTraffic || []);
        }

        // Instantly drain Ahmedabad floodwater & stop wave ambience when landing in desert Dubai!
        if (toDubai && K.Flood) {
          K.Flood.targetLevel = 0;
          K.Flood.waterLevel = 0;
          K.Flood.presetIndex = 0;
          if (K.Flood.waterMesh) K.Flood.waterMesh.visible = false;
          if (K.AudioFX && K.AudioFX.setWaveAmbience) K.AudioFX.setWaveAmbience(0);
          if (K.Flood.syncUI) K.Flood.syncUI();
        }
        // Relocate Hero KTR Turbo Rixa #01 if shipped to Dubai (or return it back to Kalupur!)
        if (toDubai && wantShipRixa) this.relocateHeroRixa('dubai');
        else if (!toDubai) this.relocateHeroRixa('ahmedabad');

        // Also relocate ZYRAC Air-1 Helicopter to active city's helipad!
        if (K.Aviation && K.Aviation.heli) {
          const h = K.Aviation.heli;
          h.city = targetCity;
          if (toDubai) { h.position.set(270, 0.2, -214); }
          else { h.position.set(24, 14.48, -40); }
          h.vel.set(0, 0, 0); h.vy = 0; h.mesh.position.copy(h.position);
        }

        // Spawn Player & Cat Milo at Destination Arrival Gate!
        const sp = opts.spawnPos || (toDubai ? K.DUBAI_SPAWN_POINTS['DXB Terminal 3'] : K.SPAWN_POINTS['Kalupur Tower']);
        K.Player.teleport(sp.x, sp.z);
        K.Cat.callToPlayer(K.Player.position);
        if (K.Main && K.Main.recenterCamera) K.Main.recenterCamera();

        // Update Sky/Fog, Far Clip, Weather Labels, Street View & Landmarks List!
        if (K.Perf) K.Perf.applyDprAndClip();
        if (K.Weather) K.Weather.applyWeatherUI();
        if (K.Main && K.Main.applyTimeMode) K.Main.applyTimeMode();
        if (K.UI) {
          K.UI.populateLandmarkList();
          K.UI.lastArea = '';
          K.UI.saveGame();
        }
        this.syncTravelUI();

        this.isFlyingTransition = false;
        this.pendingArrive = null;
        if (ov) ov.classList.add('d-none');
        K.AudioFX.missionComplete();
        if (typeof opts.onArrive === 'function') {
          try { opts.onArrive(); } catch (err) { console.error('onArrive error:', err); }
        } else {
          K.UI.showToast(toDubai
            ? `MARHABA! Welcome to DUBAI (DXB)!${wantShipRixa ? ' Your KTR Turbo Rixa #01 is parked right ahead!' : ' Grab a Dubai Taxi or SUV!'}`
            : 'KEM CHO! Welcome back to Kalupur, Ahmedabad!');
        }
      };

      this.pendingArrive = completeArrival;
      this.flightTimer = setTimeout(completeArrival, 2900);
    },

    ensureCity(targetCity, onReady, opts = {}) {
      if (this.activeCity === targetCity) {
        if (typeof onReady === 'function') onReady();
        return;
      }
      this.flyTo(targetCity, { free: true, shipRixa: true, ...opts, onArrive: onReady });
    },

    skipFlight() {
      if (this.isFlyingTransition && typeof this.pendingArrive === 'function') {
        this.pendingArrive();
      }
    },

    syncTravelUI() {
      const inDxb = this.isDubai();
      const topBtn = document.getElementById('btn-fly-city');
      const topLbl = document.getElementById('fly-city-label');
      if (topBtn) topBtn.classList.toggle('active', inDxb);
      if (topLbl) topLbl.textContent = inDxb ? 'Fly Kalupur' : 'Fly Dubai';

      const mFly = document.getElementById('m-btn-fly-city');
      if (mFly) {
        mFly.innerHTML = inDxb
          ? '<i class="bi bi-airplane-fill text-warning"></i>Fly Kalupur (AMD)'
          : '<i class="bi bi-airplane-fill text-info"></i>Fly Dubai (DXB)';
      }

      const cityTag = document.getElementById('travel-current-city');
      if (cityTag) cityTag.textContent = inDxb ? 'DUBAI · UAE (RHD)' : 'KALUPUR · AHMEDABAD (LHD)';

      const flyBtn = document.getElementById('phone-fly-action-btn');
      if (flyBtn) {
        flyBtn.innerHTML = inDxb
          ? '<i class="bi bi-airplane-engines-fill me-1"></i>Return Flight to Kalupur (AMD) — FREE'
          : '<i class="bi bi-airplane-engines-fill me-1"></i>Fly Kalupur (AMD) → Dubai (DXB) — ₹350';
      }

      const dxbControls = document.getElementById('phone-dubai-controls');
      if (dxbControls) dxbControls.classList.toggle('d-none', !inDxb);
      const rixaRow = document.getElementById('phone-ship-rixa-row');
      if (rixaRow) rixaRow.classList.toggle('d-none', inDxb);
      const radarLbl = document.querySelector('#radar-footer-meta span:first-child');
      if (radarLbl) radarLbl.textContent = inDxb ? 'DUBAI DXB' : 'KALUPUR';
      const kicker = document.querySelector('#area-banner .district-kicker');
      if (kicker) kicker.textContent = inDxb ? 'DUBAI · UNITED ARAB EMIRATES' : 'KALUPUR · OLD CITY';
    }
  };

  K.Dubai = Dubai;
  K.World = World;
})(window.KALUPUR);
