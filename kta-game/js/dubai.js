window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const SEA_WATER_Y = -1.65;
  const SEA_BED_Y = -4.2;
  const METRO_X = -12;
  const METRO_Y = 7.5;
  const BURJ_X = 88;
  const BURJ_Z = 4;
  // 3 Walkable Real Burj Khalifa Observation Decks (Scaling 828m tower -> 238m spire!)
  const BURJ_L124_Y = 128.0; // Level 124/125 "At The Top" (452m real)
  const BURJ_L148_Y = 160.0; // Level 148 "SKY Deck" (555m real)
  const BURJ_L154_Y = 198.0; // Level 154 "The Lounge & Spire Summit" (585m+ real, right below 40m spire to 238m!)
  const BURJ_DECK_Y = BURJ_L154_Y;

  // New Iconic Real Dubai Landmarks Constants
  const MOTF_X = -42;
  const MOTF_Z = -128;
  const BAA_X = -295;
  const BAA_Z = -185;
  const BAA_HELI_Y = 66.0;   // Landable Burj Al Arab Cantilevered Helipad!
  const FRAME_X = 125;
  const FRAME_Z = -345;
  const FRAME_BRIDGE_Y = 84.0; // Walkable 84m Glass Sky-Bridge atop Dubai Frame!

  const BURJ_LED_MODES = [
    { id: 'uae', name: 'UAE Heritage', colors: [0xEF4444, 0x22C55E, 0xF8FAFC, 0x18181B] },
    { id: 'tiranga', name: 'India–UAE Tiranga Tribute', colors: [0xFF9933, 0xFFFFFF, 0x138808] },
    { id: 'gold', name: '24K Dubai Gold', colors: [0xFACC15, 0xF59E0B, 0xFEF08A, 0xE29B47] },
    { id: 'zyrac', name: 'ZYRAC Global · zyrac.in', colors: [0xE85D04, 0xFF7B29, 0xFFFFFF, 0x111113] }
  ];

  // Walkable ramps from SZR sidewalk (x=-4, y=0) up to Elevated Dubai Metro Stations (x=-12, y=7.5m)
  const METRO_STATIONS = [
    { id: 'dxb_metro_ap', name: 'DXB Airport Metro', z: -235 },
    { id: 'dxb_metro_burj', name: 'Burj Khalifa / Dubai Mall Metro', z: 0 },
    { id: 'dxb_metro_marina', name: 'Dubai Marina Metro', z: 190 }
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
    trafficSignals: [],
    salikScanners: [],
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
      this.root = dubaiRoot;
      this.burjLedMats = [];
      this.lampHalos = [];
      this.roadMaterials = [];
      this.trafficSignals = [];
      this.salikScanners = [];
      this.fountainJets = [];
      this.trafficVehicles = [];
      this.citizens = [];

      K.Physics.loadBank('dubai');
      K.RoadGraph.init(K.DUBAI_ROADS, 'dubai', 'RHD');

      const steps = [
        ['terrain',   () => this.buildTerrainSeaAndBeaches(dubaiRoot)],
        ['roads',     () => this.buildDubaiRoads(dubaiRoot)],
        ['burj',      () => this.buildBurjKhalifaAndFountain(dubaiRoot)],
        ['mall',      () => this.buildDubaiMallAndValet(dubaiRoot)],
        ['motf',      () => this.buildMuseumOfTheFutureAndSkyline(dubaiRoot)],
        ['burjArab',  () => this.buildBurjAlArabIsland(dubaiRoot)],
        ['frame',     () => this.buildDubaiFrameZabeel(dubaiRoot)],
        ['metro',     () => this.buildElevatedDubaiMetro(dubaiRoot)],
        ['palm',      () => this.buildPalmJumeirahAndArchHotel(dubaiRoot)],
        ['marina',    () => this.buildMarinaJBRAndAinWheel(dubaiRoot)],
        ['deira',     () => this.buildDeiraGoldSoukAndKarak(dubaiRoot)],
        ['airport',   () => this.buildDxbAirportTerminal(dubaiRoot)],
        ['vehicles',  () => this.spawnDubaiVehiclesAndTraffic(dubaiRoot)],
        ['crowds',    () => this.spawnDubaiCrowds(dubaiRoot)],
        ['dubaiLife', () => { if (K.DubaiLife) K.DubaiLife.build(dubaiRoot); }],
        ['penthouse', () => { if (K.Luxury) K.Luxury.buildDubai(dubaiRoot); }],
        ['hospital',  () => { if (K.DubaiHospital) K.DubaiHospital.build(dubaiRoot); }],
        ['turfs',     () => { if (K.Heists) K.Heists.buildCityTurfRings('dubai', dubaiRoot); }],
        ['collects',  () => { if (K.Gameplay) K.Gameplay.buildCityCollectibles('dubai', dubaiRoot); }]
      ];
      for (let i = 0; i < steps.length; i++) {
        try { steps[i][1](); } catch (err) { console.error(`Dubai.build [${steps[i][0]}] error:`, err); }
      }

      if (K.Perf) {
        if (K.Perf.optimizeSceneShadows) K.Perf.optimizeSceneShadows(dubaiRoot);
        if (K.Perf.optimizeMaterialsForMobile) K.Perf.optimizeMaterialsForMobile(dubaiRoot);
        if (K.Perf.freezeStaticMatrices) {
          const dyn = [this.seaMesh, this.ainWheel, this.motfHolo, this.burjBeacon, this.burjBeaconHalo];
          if (this.metroTrain) dyn.push(this.metroTrain.mesh);
          if (this.yacht) dyn.push(this.yacht.mesh);
          this.trafficVehicles.forEach((v) => dyn.push(v.mesh));
          this.citizens.forEach((c) => dyn.push(c.rig && c.rig.root));
          (K.Player.vehicles || []).forEach((v) => { if (v.city === 'dubai') dyn.push(v.mesh); });
          if (K.DubaiLife) {
            dyn.push(K.DubaiLife.droneMesh, K.DubaiLife.campFlame, K.DubaiLife.rallyRingMesh);
            if (K.DubaiLife.falcon) dyn.push(K.DubaiLife.falcon.group);
          }
          if (K.Luxury && K.Luxury.dubaiTurntables) K.Luxury.dubaiTurntables.forEach((tt) => dyn.push(tt.pivot));
          if (K.DubaiHospital) {
            dyn.push(K.DubaiHospital.consultRing, K.DubaiHospital.roofBeacon, K.DubaiHospital.doctor && K.DubaiHospital.doctor.rig.root, K.DubaiHospital.medic && K.DubaiHospital.medic.rig.root, K.DubaiHospital.ambulance && K.DubaiHospital.ambulance.mesh);
            (K.DubaiHospital.hospProps || []).forEach((pr) => dyn.push(pr.mesh));
          }
          if (K.Gameplay) K.Gameplay.getDynamicCollectibleMeshes('dubai').forEach((m) => dyn.push(m));
          K.Perf.freezeStaticMatrices(dubaiRoot, dyn);
        }
      }
      this.built = true;
    },

    // 1. Coastal Peninsula Ground, Golden JBR Sand Beach, Rolling Desert Rim Dunes & Arabian Gulf Water!
    buildTerrainSeaAndBeaches(g) {
      const T = K.Textures;

      // Smooth PBR Urban Dubai Granite & Sandstone Base Ground (Zero Pixelation!)
      const dxbGndPbr = T.createGroundPBRMaps('#3A352F', 'rgba(255,244,224,0.04)', 'dxb_urban');
      const uMap = dxbGndPbr.map.clone(); uMap.needsUpdate = true; uMap.repeat.set(18, 34);
      const uRgh = dxbGndPbr.roughnessMap.clone(); uRgh.needsUpdate = true; uRgh.repeat.set(18, 34);
      const uBmp = dxbGndPbr.bumpMap.clone(); uBmp.needsUpdate = true; uBmp.repeat.set(18, 34);

      const mainGround = new THREE.Mesh(
        new THREE.PlaneGeometry(444.5, 920),
        new THREE.MeshStandardMaterial({
          map: uMap, roughnessMap: uRgh, bumpMap: uBmp, bumpScale: 0.03,
          roughness: 0.88, metalness: 0.05, envMapIntensity: 0.95
        })
      );
      mainGround.rotation.x = -Math.PI / 2;
      mainGround.position.set(109.75, 0, 0);
      mainGround.receiveShadow = true;
      g.add(mainGround);

      // Smooth Golden Arabian Sand PBR Texture (Wind-rippled dunes, zero blocky rectangles!)
      const sandPbr = T.createGroundPBRMaps('#D8B27C', 'rgba(255,245,220,0.09)', 'dxb_sand');
      const sMap = sandPbr.map.clone(); sMap.needsUpdate = true; sMap.repeat.set(8, 20);
      const sBmp = sandPbr.bumpMap.clone(); sBmp.needsUpdate = true; sBmp.repeat.set(8, 20);
      const sandMat = new THREE.MeshStandardMaterial({
        map: sMap, bumpMap: sBmp, bumpScale: 0.045, roughness: 0.92, metalness: 0.02
      });

      // Clean JBR & Jumeirah Golden Sand Beach Strip strictly WEST of JBR Blvd (x ∈ [-136, -112.5], ZERO overlap with road!)
      const jbrBeach = new THREE.Mesh(new THREE.BoxGeometry(23.5, 0.36, 545), sandMat);
      jbrBeach.position.set(-124.25, -0.10, 82); jbrBeach.receiveShadow = true; g.add(jbrBeach);
      // Tiled Corniche Seafront Promenade Curb separating JBR Blvd from Golden Sand Beach
      const cornicheWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.24, 545), new THREE.MeshStandardMaterial({ color: 0xE2D6C5, roughness: 0.62 }));
      cornicheWall.position.set(-112.6, 0.04, 82); cornicheWall.receiveShadow = true; g.add(cornicheWall);
      // Shimmering Turquoise Shoreline Sea-Foam Strip along JBR Beach water edge
      const foamStrip = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 545), new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.38, depthWrite: false }));
      foamStrip.rotation.x = -Math.PI / 2; foamStrip.position.set(-135.8, SEA_WATER_Y + 0.10, 82); g.add(foamStrip);

      // Exact Non-Overlapping Eastern Al Qudra Arabian Desert Dunes (x ∈ [332, 580], fine mesh so sand NEVER pokes through Al Qudra Hwy!)
      const duneGeo = new THREE.PlaneGeometry(248, 920, 26, 64);
      duneGeo.rotateX(-Math.PI / 2);
      const dPos = duneGeo.attributes.position;
      for (let i = 0; i < dPos.count; i++) {
        const wx = dPos.getX(i) + 456;
        const wz = dPos.getZ(i);
        const h = this.getDesertDuneHeight(wx, wz);
        dPos.setY(i, Math.abs(wz - 265) < 18 ? -0.02 : h);
      }
      duneGeo.computeVertexNormals();
      const dunes = new THREE.Mesh(duneGeo, sandMat);
      dunes.position.set(456, 0, 0);
      dunes.receiveShadow = true;
      g.add(dunes);

      // Vast Turquoise Arabian Gulf Sea Surface (West of Coastline x ∈ [-560, -110], z ∈ [-470, 470])
      const segX = K.IS_MOBILE ? 24 : 38;
      const segZ = K.IS_MOBILE ? 36 : 58;
      const sGeo = new THREE.PlaneGeometry(460, 940, segX, segZ);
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
      seaMesh.position.set(-340, 0, 0);
      seaMesh.receiveShadow = true;
      g.add(seaMesh);

      this.seaMesh = seaMesh;
      this.seaGeo = sGeo;
      this.seaMat = sMat;
      this.seaBase = new Float32Array(sGeo.attributes.position.array);
    },

    getDesertDuneHeight(x, z) {
      // Keep Al Qudra Desert Highway corridor (z ∈ [247..283]) completely flat & below tarmac while surrounding dunes roll dramatically!
      if (x <= 332) return 0;
      const hwyFlat = Math.min(1, Math.max(0, (Math.abs(z - 265) - 18) / 18));
      const blend = Math.min(1, (x - 332) / 34) * hwyFlat;
      return blend * (2.6 + Math.sin(x * 0.045 + z * 0.025) * 2.1 + Math.cos(z * 0.038 - x * 0.022) * 1.6);
    },

    // 2. TRUE GRAPH-DRIVEN ZERO-BLINKING DUBAI E11 SUPERHIGHWAYS, FLUSH CAUSEWAYS, SALIK GATES & SMART SIGNALS!
    buildDubaiRoads(g) {
      const T = K.Textures;
      const dxbAspPbr = T.createAsphaltPBRMaps('arterial');
      const junctionMat = new THREE.MeshStandardMaterial({
        map: T.createDubaiJunctionTexture(), roughnessMap: dxbAspPbr.roughnessMap, bumpMap: dxbAspPbr.bumpMap,
        bumpScale: 0.028, roughness: 0.62, metalness: 0.14, envMapIntensity: 1.35,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      });
      this.roadMaterials.push(junctionMat);
      const swMat = new THREE.MeshStandardMaterial({ color: 0xC8BEB0, roughness: 0.72 });
      const medMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.55 });
      const planterMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.85 });
      const railSteel = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.86, roughness: 0.22 });
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x64748B, metalness: 0.84, roughness: 0.22 });
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xE0F2FE });
      const salikOrange = new THREE.MeshStandardMaterial({ color: 0xE85D04, roughness: 0.24, metalness: 0.52 });
      const studMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });

      // Strict Zero-Blink Elevation Stack across ALL Dubai Superhighways & Causeways:
      // Ground = 0.000 | Deck/Sidewalk Top = 0.060 | Apron = 0.068 | Asphalt = 0.125 [-1] | Junction = 0.146 [-2]
      const Y_ROAD = 0.125;
      const Y_JUNC = 0.146;
      const Y_SW_TOP = 0.060;
      const Y_APRON = 0.068;
      const plainBendMat = new THREE.MeshStandardMaterial({
        color: 0x151922, roughness: 0.46, metalness: 0.14,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      });
      this.roadMaterials.push(plainBendMat);

      if (K.RoadGraph && K.RoadGraph.ready && K.RoadGraph.edges.length > 0) {
        K.RoadGraph.edges.forEach((e) => {
          const fullLen = e.len;
          if (fullLen < 1.0) return;
          const ang = Math.atan2(e.dx, e.dz);
          const nA = K.RoadGraph.nodes[e.a], nB = K.RoadGraph.nodes[e.b];
          const jRadA = nA ? (nA.junctionRadius || 0) : 0;
          const jRadB = nB ? (nB.junctionRadius || 0) : 0;
          const rawMidX = (e.ax + e.bx) * 0.5;
          const isCauseway = (e.name.includes('Palm') || e.name.includes('Burj Al Arab')) && rawMidX < -118;

          // Colinear straight highway splits (jRad===0) meet seamlessly; true intersections tuck under jDisc!
          const aTrim = jRadA > 0 ? Math.min(fullLen * 0.44, Math.max(0, jRadA - 1.25)) : -0.04;
          const bTrim = jRadB > 0 ? Math.min(fullLen * 0.44, Math.max(0, jRadB - 1.25)) : -0.04;
          const aspLen = Math.max(1.2, fullLen - aTrim - bTrim);
          const aspMidOff = (aTrim - bTrim) * 0.5;
          const amx = (e.ax + e.bx) * 0.5 + e.dx * aspMidOff;
          const amz = (e.az + e.bz) * 0.5 + e.dz * aspMidOff;

          const swTrimA = jRadA > 0 ? Math.min(fullLen * 0.46, jRadA + 0.25) : -0.04;
          const swTrimB = jRadB > 0 ? Math.min(fullLen * 0.46, jRadB + 0.25) : -0.04;
          const swLen = fullLen - swTrimA - swTrimB;
          const swMidOff = (swTrimA - swTrimB) * 0.5;
          const smx = (e.ax + e.bx) * 0.5 + e.dx * swMidOff;
          const smz = (e.az + e.bz) * 0.5 + e.dz * swMidOff;

          if (swLen > 1.5) {
            const deckH = isCauseway ? 2.26 : 0.12;
            const deckY = isCauseway ? (Y_SW_TOP - deckH * 0.5) : (Y_SW_TOP - deckH * 0.5);
            const baseDeck = new THREE.Mesh(new THREE.BoxGeometry(e.width + 4.0, deckH, swLen), swMat);
            baseDeck.position.set(smx, deckY, smz);
            baseDeck.rotation.y = ang; baseDeck.receiveShadow = true; g.add(baseDeck);
          }

          const tex = T.createDubaiAsphaltTexture(e.style || 'city');
          const dRep = Math.max(1.2, Math.round(aspLen / 18));
          tex.repeat.set(1, dRep);
          const dPbr = T.createAsphaltPBRMaps(e.style || 'city');
          const dRgh = dPbr.roughnessMap.clone(); dRgh.needsUpdate = true; dRgh.repeat.set(1, dRep);
          const dBmp = dPbr.bumpMap.clone(); dBmp.needsUpdate = true; dBmp.repeat.set(1, dRep);
          const rMat = new THREE.MeshStandardMaterial({
            map: tex, roughnessMap: dRgh, bumpMap: dBmp, bumpScale: 0.028,
            roughness: 0.60, metalness: 0.14, envMapIntensity: 1.35,
            polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
          });
          this.roadMaterials.push(rMat);

          const road = new THREE.Mesh(new THREE.PlaneGeometry(e.width, aspLen), rMat);
          road.rotation.x = -Math.PI / 2; road.rotation.z = -ang;
          road.position.set(amx, Y_ROAD, amz); road.receiveShadow = true; g.add(road);

          // Landscaped Raised Center Median Strictly Between Intersections!
          const medLen = swLen - 12.0;
          if (e.divider && medLen > 12) {
            const med = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.28, medLen), medMat);
            med.position.set(smx, Y_ROAD + 0.14, smz); med.rotation.y = ang; g.add(med);
            const strip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, medLen - 1.2), planterMat);
            strip.position.set(smx, Y_ROAD + 0.30, smz); strip.rotation.y = ang; g.add(strip);
          }

          // Illuminated Steel Coastal Highway Guardrails along Palm Trunk & Burj Al Arab Causeways!
          if (isCauseway && swLen > 16) {
            const halfRail = e.width * 0.5 + 0.9;
            const perpX = Math.cos(ang), perpZ = -Math.sin(ang);
            [-1, 1].forEach((side) => {
              const rx = smx + perpX * halfRail * side;
              const rz = smz + perpZ * halfRail * side;
              const rail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.85, swLen - 4), railSteel);
              rail.position.set(rx, Y_ROAD + 0.44, rz); rail.rotation.y = ang; g.add(rail);
              const led = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, swLen - 4), studMat);
              led.position.set(rx - perpX * 0.16 * side, Y_ROAD + 0.72, rz - perpZ * 0.16 * side); led.rotation.y = ang; g.add(led);
            });
          }
        });
      }

      // Seamless Dubai Crosswalk Aprons ONLY at True 3/4-Way Intersections + Clean Plain Tarmac Caps at Bends!
      if (K.RoadGraph && K.RoadGraph.junctions) {
        K.RoadGraph.junctions.forEach((jn) => {
          const swApron = new THREE.Mesh(new THREE.CircleGeometry(jn.radius + 2.0, 28), swMat);
          swApron.rotation.x = -Math.PI / 2;
          swApron.position.set(jn.x, Y_APRON, jn.z);
          swApron.receiveShadow = true;
          g.add(swApron);

          const jDisc = new THREE.Mesh(new THREE.CircleGeometry(jn.radius + 0.5, 28), jn.isCrosswalk ? junctionMat : plainBendMat);
          jDisc.rotation.x = -Math.PI / 2;
          jDisc.position.set(jn.x, Y_JUNC, jn.z);
          jDisc.receiveShadow = true;
          g.add(jDisc);
        });
      }

      if (K.Cinematic && K.Cinematic.buildWetRoadOverlay) K.Cinematic.buildWetRoadOverlay('dubai', g);

      // Intersection-Safe Helper: guarantees ZERO street lamps or palms EVER stand inside an intersection!
      const isClearOfJunctions = (px, pz, minClear = 18) => {
        if (!K.RoadGraph || !K.RoadGraph.junctions) return true;
        for (let j = 0; j < K.RoadGraph.junctions.length; j++) {
          const jn = K.RoadGraph.junctions[j];
          if (Math.hypot(px - jn.x, pz - jn.z) < Math.max(minClear, jn.radius + 8)) return false;
        }
        return true;
      };

      const addDubaiLamp = (lx, lz, rotY = 0, yOff = 0) => {
        const lg = new THREE.Group(); lg.position.set(lx, yOff, lz); lg.rotation.y = rotY;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 8.0, 8), poleMat);
        pole.position.y = 4.0; lg.add(pole);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 0.12), poleMat);
        arm.position.set(0, 7.9, 0); lg.add(arm);
        [-1.75, 1.75].forEach((bx) => {
          const b = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.24), bulbMat);
          b.position.set(bx, 7.82, 0); lg.add(b);
        });
        const halo = T.createGlowSprite('#BAE6FD');
        halo.scale.set(5.8, 5.8, 1); halo.position.set(0, 7.8, 0); lg.add(halo);
        this.lampHalos.push(halo);
        g.add(lg);
      };

      // Full-Length Sleek Twin-Arm LED Highway Lamps along Sheikh Zayed Rd (z: -385..385), strictly outside every intersection!
      for (let z = -375; z <= 375; z += 44) {
        if (isClearOfJunctions(12, z, 20)) {
          addDubaiLamp(12, z, 0, 0.12);
          if (Math.abs(z) < 280 && z % 88 !== 0) this.addDubaiPalm(g, 25.5, 0.08, z);
        }
      }
      // Highway Lamps along Zabeel/Frame Blvd, DXB Express, Palm Causeway & Al Qudra Highway!
      for (let x = 50; x <= 210; x += 55) {
        if (isClearOfJunctions(x, -310, 18)) addDubaiLamp(x, -310, Math.PI / 2, 0.12);
        if (isClearOfJunctions(x, -235, 18)) addDubaiLamp(x, -235, Math.PI / 2, 0.12);
      }
      for (let x = 60; x <= 415; x += 58) {
        if (isClearOfJunctions(x, 265, 18)) addDubaiLamp(x, 265, Math.PI / 2, 0.12);
      }
      for (let x = -355; x <= -145; x += 52) {
        if (isClearOfJunctions(x, -10, 18)) addDubaiLamp(x, -10, Math.PI / 2, 0.13);
      }

      // Iconic Orange-Gold Dubai SALIK Toll Gate Arches + Highway Directional Gantries on Sheikh Zayed Rd!
      const buildSalikGantry = (gz, title, sub) => {
        const gantry = new THREE.Group(); gantry.position.set(12, 0, gz);
        [-13.0, 13.0].forEach((ox) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 9.6, 1.25), salikOrange);
          leg.position.set(ox, 4.8, 0); gantry.add(leg);
        });
        const arch = new THREE.Mesh(new THREE.BoxGeometry(27.2, 1.35, 1.35), salikOrange);
        arch.position.set(0, 9.4, 0); gantry.add(arch);
        const scanMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
        const scanBar = new THREE.Mesh(new THREE.BoxGeometry(24.5, 0.16, 0.45), scanMat);
        scanBar.position.set(0, 8.65, 0); gantry.add(scanBar);
        this.salikScanners.push(scanMat);

        const sFront = T.createShopBoard(title, sub, '#065F46', '#F8FAFC', 20.5, 2.8);
        sFront.position.set(0, 9.8, 0.72); gantry.add(sFront);
        const sBack = sFront.clone(); sBack.position.z = -0.72; sBack.rotation.y = Math.PI; gantry.add(sBack);
        g.add(gantry);
      };
      buildSalikGantry(-90,  'SALIK · SHEIKH ZAYED RD (E11)', 'BURJ KHALIFA ↓  ·  PALM JUMEIRAH ←  ·  DXB T3 ↑');
      buildSalikGantry(125,  'SALIK · DUBAI MARINA & AL QUDRA', 'JBR BEACH ←  ·  AL QUDRA DUNES →  ·  DOWNTOWN ↑');

      // 6 Working Animated Smart Dubai Traffic Signals at Major Intersections!
      const sigSpots = [
        { x: 12,  z: -60,  phase: 0 },
        { x: 12,  z: 70,   phase: 5 },
        { x: 12,  z: 165,  phase: 2 },
        { x: 12,  z: -10,  phase: 7 },
        { x: 135, z: -60,  phase: 4 },
        { x: 135, z: 70,   phase: 9 }
      ];
      const darkBox = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.4, metalness: 0.6 });
      sigSpots.forEach((sp) => {
        const sg = new THREE.Group(); sg.position.set(sp.x + 12.6, 0, sp.z - 8.8);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 8), poleMat);
        post.position.y = 3.1; sg.add(post);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 0.14), poleMat);
        arm.position.set(-2.8, 5.9, 0); sg.add(arm);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.45, 0.42), darkBox);
        head.position.set(-4.6, 5.4, 0); sg.add(head);
        const rMat = new THREE.MeshBasicMaterial({ color: 0x3F0D0D });
        const yMat = new THREE.MeshBasicMaterial({ color: 0x422006 });
        const gMat = new THREE.MeshBasicMaterial({ color: 0x22C55E });
        [rMat, yMat, gMat].forEach((lm, li) => {
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), lm);
          bulb.position.set(-4.6, 5.82 - li * 0.42, 0.22); sg.add(bulb);
        });
        g.add(sg);
        this.trafficSignals.push({ x: sp.x, z: sp.z, phase: sp.phase, rMat, yMat, gMat, state: 'green' });
      });

      // 2 Thrilling Dubai Stunt Launch Ramps (Al Qudra Desert Launcher + JBR Coastal Jump) in Dubai Physics Bank!
      const addDubaiRamp = (rx, rz, rotY, launchVy, label) => {
        const rg = new THREE.Group(); rg.position.set(rx, 0.12, rz); rg.rotation.y = rotY;
        const wedge = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.5, 5.2), salikOrange);
        wedge.position.set(0, 0.45, 0); wedge.rotation.x = -0.26; rg.add(wedge);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.08, 5.3), new THREE.MeshBasicMaterial({ color: 0xFACC15 }));
        stripe.position.set(0, 1.18, 0); stripe.rotation.x = -0.26; rg.add(stripe);
        g.add(rg);
        if (K.Physics && K.Physics.stuntRamps) {
          K.Physics.stuntRamps.push({ x: rx, z: rz, radius: 3.4, launchVy, dirX: Math.sin(rotY), dirZ: Math.cos(rotY), label });
        }
      };
      addDubaiRamp(315, 265, Math.PI / 2, 13.5, 'AL QUDRA DUNE JUMP');
      addDubaiRamp(-105, 255, 0, 12.2, 'JBR MARINA LAUNCH');
    },

    // 3. ICONIC BURJ KHALIFA (165m Y-SHAPED TIERED TOWER + 142m SKY-DECK + DUBAI FOUNTAIN!)
    buildBurjKhalifaAndFountain(g) {
      const T = K.Textures;
      const bGrp = new THREE.Group();
      bGrp.position.set(BURJ_X, 0, BURJ_Z);

      // Authentic Reflective Silver-Blue Aluminum Curtain Wall + Horizontal Mechanical Floor Bands!
      const glassTex = T.makeCanvasTexture(512, 512, (ctx, W, H) => {
        const grd = ctx.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, '#D8E8F4');
        grd.addColorStop(0.45, '#5B7A96');
        grd.addColorStop(0.8, '#8BA9C4');
        grd.addColorStop(1, '#3E556B');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
        // Fine Stainless Vertical Tubular Fins (Signature Burj Khalifa Glint!)
        ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)'; ctx.lineWidth = 2;
        for (let x = 0; x < W; x += 18) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        // Crisp Horizontal Floor Spandrels
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)'; ctx.lineWidth = 2;
        for (let y = 0; y < H; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        // Mechanical Equipment Floor Dark Louver Band
        ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
        ctx.fillRect(0, H * 0.48, W, 14);
      }, 'dxb_burj_facade_v38');
      glassTex.wrapS = glassTex.wrapT = THREE.RepeatWrapping;
      glassTex.repeat.set(3, 6);

      const burjMat = new THREE.MeshStandardMaterial({
        map: glassTex, color: 0xD2E6F5, roughness: 0.11, metalness: 0.88, envMapIntensity: 1.65
      });
      const steelTrim = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.94, roughness: 0.14 });
      const deckFloorMat = new THREE.MeshStandardMaterial({ color: 0x181B22, metalness: 0.48, roughness: 0.35 });
      const glassRailMat = new THREE.MeshStandardMaterial({ color: 0xBAE6FD, roughness: 0.08, metalness: 0.82, transparent: true, opacity: 0.34 });
      const loungeGold = new THREE.MeshStandardMaterial({ color: 0xD4B475, metalness: 0.72, roughness: 0.25 });

      // Grand Stone Podium Base
      const podium = new THREE.Mesh(new THREE.CylinderGeometry(18.5, 20.5, 4.2, 12), steelTrim);
      podium.position.y = 2.1; podium.receiveShadow = true; bGrp.add(podium);

      // Central Hexagonal Buttressed Core (7 Tapered Tiers Rising All the Way to y = 200m!)
      const coreTiers = [
        { r: 8.2, h: 40, y: 20 },
        { r: 6.9, h: 36, y: 58 },
        { r: 5.6, h: 34, y: 93 },
        { r: 4.5, h: 30, y: 125 },
        { r: 3.4, h: 26, y: 153 },
        { r: 2.4, h: 22, y: 177 },
        { r: 1.6, h: 14, y: 195 }
      ];
      coreTiers.forEach((tr) => {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(tr.r * 0.93, tr.r, tr.h, 6), burjMat);
        c.position.y = tr.y; c.castShadow = true; bGrp.add(c);
      });

      // 3 Radial Y-Shaped Hymenocallis Lobes with 6 Authentic Counter-Clockwise Spiral Setbacks!
      for (let w = 0; w < 3; w++) {
        const ang = (w / 3) * Math.PI * 2 + 0.35;
        const wingLevels = [
          { dist: 12.2, rad: 4.6, h: 28 + w * 7 },
          { dist: 9.8,  rad: 4.0, h: 56 + w * 8 },
          { dist: 7.6,  rad: 3.4, h: 86 + w * 8 },
          { dist: 5.6,  rad: 2.8, h: 118 + w * 7 },
          { dist: 3.9,  rad: 2.2, h: 152 + w * 6 },
          { dist: 2.4,  rad: 1.6, h: 184 + w * 4 }
        ];
        wingLevels.forEach((wl, li) => {
          const wx = Math.cos(ang) * wl.dist;
          const wz = Math.sin(ang) * wl.dist;
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(wl.rad * 0.92, wl.rad, wl.h, 12), burjMat);
          cyl.position.set(wx, wl.h * 0.5, wz); cyl.castShadow = true; bGrp.add(cyl);

          // Metallic Nose Cap on every setback roof
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(wl.rad * 0.94, wl.rad * 0.94, 0.45, 12), steelTrim);
          cap.position.set(wx, wl.h + 0.2, wz); bGrp.add(cap);

          // Full-Height Programmable LED Facade Ribbons!
          const ledMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.42, wl.h - 2, 0.42), ledMat);
          strip.position.set(Math.cos(ang) * (wl.dist + wl.rad * 0.96), wl.h * 0.5, Math.sin(ang) * (wl.dist + wl.rad * 0.96));
          bGrp.add(strip);
          this.burjLedMats.push({ mat: ledMat, band: li + w });
        });
      }

      // === 3 WALKABLE REAL BURJ KHALIFA OBSERVATION DECKS (LEVEL 124/125, LEVEL 148 SKY, LEVEL 154 SUMMIT!) ===
      const deckDefs = [
        { y: BURJ_L124_Y, r: 12.6, col: 0x38BDF8, label: 'LEVEL 124/125 · AT THE TOP (452m)' },
        { y: BURJ_L148_Y, r: 10.6, col: 0xFACC15, label: 'LEVEL 148 · AT THE TOP SKY (555m)' },
        { y: BURJ_L154_Y, r: 9.2,  col: 0x4ADE80, label: 'LEVEL 154 · THE LOUNGE SUMMIT (585m+)' }
      ];
      deckDefs.forEach((dk, di) => {
        const slab = new THREE.Mesh(new THREE.CylinderGeometry(dk.r, dk.r - 1.2, 0.95, 24), deckFloorMat);
        slab.position.y = dk.y - 0.48; slab.receiveShadow = true; bGrp.add(slab);

        // Panoramic Glass Observation Balustrade with Open West BASE-Jump Gap!
        const rail = new THREE.Mesh(
          new THREE.CylinderGeometry(dk.r - 0.15, dk.r - 0.15, 1.35, 24, 1, true, 0.35, Math.PI * 1.68),
          glassRailMat
        );
        rail.position.y = dk.y + 0.68; bGrp.add(rail);

        const glow = new THREE.Mesh(
          new THREE.RingGeometry(dk.r - 1.8, dk.r - 0.5, 24),
          new THREE.MeshBasicMaterial({ color: dk.col, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
        );
        glow.rotation.x = -Math.PI / 2; glow.position.y = dk.y + 0.05; bGrp.add(glow);

        // Brass Panoramic Viewing Telescopes & VIP Lounge Sofas on the Deck!
        [0.4, 2.2, 4.1].forEach((ta) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 1.35, 8), loungeGold);
          post.position.set(Math.cos(ta) * (dk.r - 1.2), dk.y + 0.68, Math.sin(ta) * (dk.r - 1.2));
          bGrp.add(post);
        });
        if (di === 2) {
          const dBoard = T.createShopBoard('BURJ KHALIFA SUMMIT · LEVEL 154', 'THE LOUNGE · PRESS T FOR LIFT · JUMP TO SKYDIVE!', '#090D16', '#4ADE80', 7.8, 1.35);
          dBoard.position.set(0, dk.y + 3.2, -3.5); bGrp.add(dBoard);
        }
      });

      // Iconic 40m Telescopic Stainless-Steel Pinnacle Spire Rising All the Way to y = 238m!
      const spireLow = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.55, 18, 10), steelTrim);
      spireLow.position.y = 208; bGrp.add(spireLow);
      const spireHigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.82, 22, 8), steelTrim);
      spireHigh.position.y = 228; bGrp.add(spireHigh);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.92, 10, 10), new THREE.MeshBasicMaterial({ color: 0xFF2A2A }));
      beacon.position.y = 239.5; bGrp.add(beacon);
      const beaconHalo = T.createGlowSprite('#FF3B30');
      beaconHalo.scale.set(6.5, 6.5, 1); beaconHalo.position.y = 239.5; bGrp.add(beaconHalo);
      this.burjBeacon = beacon;
      this.burjBeaconHalo = beaconHalo;

      // Ground Entrance Plaza & Glowing "BURJ KHALIFA HIGH-SPEED LIFT [T]" Ring at (58, 4)
      const liftRing = new THREE.Mesh(
        new THREE.RingGeometry(2.4, 3.3, 28),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
      );
      liftRing.rotation.x = -Math.PI / 2; liftRing.position.set(-30, 0.16, 0); bGrp.add(liftRing);
      const burjSign = T.createShopBoard('BURJ KHALIFA · 828m', 'HIGH-SPEED LIFT TO L124 / L148 / L154 TOP [T] · LED [I]', '#090D16', '#38BDF8', 15.5, 2.5);
      burjSign.position.set(-20.5, 5.8, 0); burjSign.rotation.y = -Math.PI / 2; bGrp.add(burjSign);

      g.add(bGrp);
      // Stepped Height-Aware Burj Colliders: Outer Tower (y<=122m) + Tapered Central Steel Core Shaft (y<=158m & y<=240m) so players cannot walk through the center spire!
      K.Physics.addStaticCircle(BURJ_X, BURJ_Z, 16.5, 122.0);
      K.Physics.addStaticCircle(BURJ_X, BURJ_Z, 4.4, 158.0);
      K.Physics.addStaticCircle(BURJ_X, BURJ_Z, 2.8, 240.0);

      // === DUBAI FOUNTAIN & BURJ LAKE (x: 52, z: 32) ===
      const lakeMat = new THREE.MeshStandardMaterial({
        color: 0x06B6D4, roughness: 0.10, metalness: 0.65, transparent: true, opacity: 0.88
      });
      const fPool = new THREE.Mesh(new THREE.BoxGeometry(46, 0.25, 36), lakeMat);
      fPool.position.set(52, 0.08, 34); g.add(fPool);
      const fRim = new THREE.Mesh(new THREE.BoxGeometry(48, 0.58, 38), new THREE.MeshStandardMaterial({ color: 0xE2D6C5, roughness: 0.65 }));
      fRim.position.set(52, 0.02, 34); g.add(fRim);
      const fGlow = new THREE.Mesh(new THREE.BoxGeometry(46.6, 0.08, 36.6), new THREE.MeshBasicMaterial({ color: 0x22D3EE, transparent: true, opacity: 0.55 }));
      fGlow.position.set(52, 0.24, 34); g.add(fGlow);
      if (K.Physics.addVehicleOnlyBox) K.Physics.addVehicleOnlyBox(52, 34, 47.0, 37.0, 2.2);
      const fSign = T.createShopBoard('THE DUBAI FOUNTAIN', 'DOWNTOWN DUBAI · PRESS T FOR SHOW', '#0B1324', '#22D3EE', 10.5, 1.8);
      fSign.position.set(27.5, 3.8, 34); fSign.rotation.y = -Math.PI / 2; g.add(fSign);
    },

    // 3B. THE DUBAI MALL — FASHION AVENUE FACADE & SUPERCAR VALET PLAZA (162, 18)
    buildDubaiMallAndValet(g) {
      const T = K.Textures;
      const dm = new THREE.Group();
      dm.position.set(164, 0, 18);
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0xE6DDD0, roughness: 0.52, metalness: 0.15 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x7DD3FC, roughness: 0.08, metalness: 0.88, envMapIntensity: 1.5 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 0.86, roughness: 0.22 });

      const mainMall = new THREE.Mesh(new THREE.BoxGeometry(36, 18, 76), stoneMat);
      mainMall.position.y = 9; mainMall.castShadow = true; mainMall.receiveShadow = true; dm.add(mainMall);
      const atriumGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 14.5, 34), glassMat);
      atriumGlass.position.set(-18.2, 7.5, 0); dm.add(atriumGlass);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.45, 38), goldMat);
      canopy.position.set(-22.5, 5.2, 0); dm.add(canopy);
      const mallSign = T.createShopBoard('THE DUBAI MALL · FASHION AVENUE', 'SUPERCAR VALET · AQUARIUM · BURJ ACCESS', '#111217', '#D4AF37', 22, 3.0);
      mallSign.position.set(-18.8, 14.8, 0); mallSign.rotation.y = -Math.PI / 2; dm.add(mallSign);

      g.add(dm);
      K.Physics.addStaticBox(164, 18, 36, 76);
    },

    // 4. EXACT REALISTIC MUSEUM OF THE FUTURE (WALKABLE 2071 ATRIUM!), ZYRAC HUB & SZR SKYLINE!
    buildMuseumOfTheFutureAndSkyline(g) {
      const T = K.Textures;

      // MUSEUM OF THE FUTURE (Shaun Killa Asymmetric Brushed-Steel Calligraphy Torus + Walkable Lobby at -42, -128!)
      const mGrp = new THREE.Group();
      mGrp.position.set(MOTF_X, 0, MOTF_Z);

      // Terraced Lush Green Mound (Representing Earth/Past) with Open East Entry Portal facing SZR!
      const grassMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.86 });
      const whiteLobby = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.28, metalness: 0.18 });
      const holoCyan = new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.72, wireframe: true });
      const moundBack = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 24.5, 5.6, 24, 1, false, Math.PI * 0.24, Math.PI * 1.52), grassMat);
      moundBack.position.y = 2.8; moundBack.receiveShadow = true; mGrp.add(moundBack);
      const moundTop = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 16.5, 0.5, 24), grassMat);
      moundTop.position.y = 5.6; mGrp.add(moundTop);

      // Walkable Futuristic White Atrium Floor (Open +X Entrance facing Sheikh Zayed Rd!)
      const atriumFloor = new THREE.Mesh(new THREE.CircleGeometry(15.5, 24), whiteLobby);
      atriumFloor.rotation.x = -Math.PI / 2; atriumFloor.position.y = 0.16; atriumFloor.receiveShadow = true; mGrp.add(atriumFloor);

      // Central Rotating Holographic 2071 Earth & DNA Library Vault inside Lobby!
      const holoPedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.6, 0.9, 16), whiteLobby);
      holoPedestal.position.y = 0.6; mGrp.add(holoPedestal);
      const holoEarth = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 2), holoCyan);
      holoEarth.position.y = 2.85; mGrp.add(holoEarth);
      this.motfHolo = holoEarth;
      const dnaPillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 4.6, 12),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.52 })
      );
      dnaPillar.position.set(-4.5, 2.4, -3.5); mGrp.add(dnaPillar);
      // OSS Hope 2071 Space Capsule (100% Three.js r128 safe: Cylinder + Rounded Dome Caps!)
      const podMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.82, roughness: 0.18 });
      const spacePod = new THREE.Group();
      spacePod.position.set(-4.5, 1.8, 3.8);
      const podBody = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.6, 12), podMat);
      const podTop = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 8), podMat); podTop.position.y = 0.8;
      const podBot = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 8), podMat); podBot.position.y = -0.8;
      spacePod.add(podBody, podTop, podBot); mGrp.add(spacePod);

      // Exact 1,024-Panel Stainless Steel Facade Texture with Glowing Arabic Calligraphy Quotes!
      const motfTex = T.makeCanvasTexture(1024, 512, (ctx, W, H) => {
        const grd = ctx.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, '#E2E8F0'); grd.addColorStop(0.5, '#CBD5E1'); grd.addColorStop(1, '#94A3B8');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
        // Subtle 1,024-panel stainless diagrid seams
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.24)'; ctx.lineWidth = 2;
        for (let i = -H; i < W + H; i += 44) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H * 0.65, H); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(i, H); ctx.lineTo(i + H * 0.65, 0); ctx.stroke();
        }
        // Iconic Illuminated Arabic Calligraphy Windows (Thuluth Ribbon Script!)
        ctx.fillStyle = '#0B132B';
        ctx.font = '700 54px serif';
        ctx.textAlign = 'center';
        const lines = [
          'المستقبل لمن يستطيع تخيله وتصميمه وتنفيذه',
          'لن نعيش مئات السنين ولكن يمكن أن نبدع شيئاً يستمر',
          'المستقبل لا يُنتظر بل يُصنع اليوم · دبي ٢٠٧١'
        ];
        lines.forEach((txt, idx) => {
          const y = 115 + idx * 145;
          ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 5;
          ctx.strokeText(txt, W * 0.5, y);
          ctx.fillStyle = '#0F172A';
          ctx.fillText(txt, W * 0.5, y);
        });
      }, 'dxb_motf_real_v38');
      motfTex.wrapS = motfTex.wrapT = THREE.RepeatWrapping;
      motfTex.repeat.set(2, 1);

      // Sculpted Asymmetric Torus Sitting Above the Mound (77m real height -> 42m game scale!)
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(16.8, 5.6, 20, 48),
        new THREE.MeshStandardMaterial({ map: motfTex, metalness: 0.90, roughness: 0.14, envMapIntensity: 1.65 })
      );
      torus.scale.set(1.24, 0.94, 0.82);
      torus.position.y = 22.8;
      torus.rotation.y = Math.PI / 2;
      torus.rotation.z = -0.14; // Signature forward architectural lean!
      torus.castShadow = true;
      mGrp.add(torus);

      // Glowing Entry Ring & Plaque facing SZR (+X)
      const motfRing = new THREE.Mesh(
        new THREE.RingGeometry(2.0, 2.7, 24),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
      );
      motfRing.rotation.x = -Math.PI / 2; motfRing.position.set(16.5, 0.18, 0); mGrp.add(motfRing);
      const mBoard = T.createShopBoard('MUSEUM OF THE FUTURE · 2071', 'متحف المستقبل · WALK INSIDE ATRIUM [T]', '#090D16', '#38BDF8', 15.0, 2.3);
      mBoard.position.set(19.5, 4.8, 0); mBoard.rotation.y = Math.PI / 2; mGrp.add(mBoard);
      g.add(mGrp);

      // Hollow perimeter colliders leaving East (+X) entrance walkable!
      K.Physics.addStaticBox(MOTF_X - 15.5, MOTF_Z, 3.0, 24.0);
      K.Physics.addStaticBox(MOTF_X, MOTF_Z - 14.5, 24.0, 3.0);
      K.Physics.addStaticBox(MOTF_X, MOTF_Z + 14.5, 24.0, 3.0);
      if (K.Physics.addVehicleOnlyBox) K.Physics.addVehicleOnlyBox(MOTF_X + 14.0, MOTF_Z, 1.2, 16.0, 5.0);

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

      // High-Res 512x512 Reflective Architectural Curtain-Wall PBR Glass Skyscrapers (Zero Blocky Pixels!)
      const skyPbr = T.createDubaiSkyscraperPBR('#1A2E47');
      const skyTex = skyPbr.map.clone(); skyTex.needsUpdate = true; skyTex.repeat.set(1, 3);
      const skyRgh = skyPbr.roughnessMap.clone(); skyRgh.needsUpdate = true; skyRgh.repeat.set(1, 3);
      const skyBmp = skyPbr.bumpMap.clone(); skyBmp.needsUpdate = true; skyBmp.repeat.set(1, 3);

      const towers = [
        { x: -38, z: -215, w: 22, h: 68, d: 20, tint: 0x93C5FD, style: 'spire' },
        { x: -38, z: -64,  w: 22, h: 86, d: 22, tint: 0xBAE6FD, style: 'emirates' },
        { x: -38, z: 108,  w: 20, h: 72, d: 20, tint: 0xFDE68A, style: 'stepped' },
        { x: -38, z: 208,  w: 22, h: 88, d: 20, tint: 0xCBD5E1, style: 'twist' },
        { x: 54,  z: -130, w: 24, h: 82, d: 22, tint: 0xBAE6FD, style: 'emirates' },
        { x: 96,  z: -130, w: 22, h: 62, d: 20, tint: 0xFDE68A, style: 'stepped' },
        { x: 174, z: -130, w: 22, h: 66, d: 22, tint: 0x93C5FD, style: 'spire' },
        { x: 84,  z: 108,  w: 24, h: 68, d: 22, tint: 0xCBD5E1, style: 'stepped' },
        { x: 174, z: 108,  w: 22, h: 54, d: 20, tint: 0xFDE68A, style: 'spire' },
        { x: 54,  z: 205,  w: 24, h: 64, d: 22, tint: 0x93C5FD, style: 'twist' }
      ];
      const podiumMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.35, metalness: 0.65 });
      const spireMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.92, roughness: 0.16 });
      towers.forEach((tw, idx) => {
        const mat = K.Perf.getMat(`dxbSky_${tw.tint}`, () =>
          new THREE.MeshStandardMaterial({
            map: skyTex, roughnessMap: skyRgh, bumpMap: skyBmp, bumpScale: 0.045,
            color: tw.tint, roughness: 0.82, metalness: 0.72, envMapIntensity: 1.70
          })
        );
        const crownMat = K.Perf.getMat(idx % 2 === 0 ? 'dxbCrownCyan' : 'dxbCrownGold', () =>
          new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x38BDF8 : 0xFACC15 })
        );
        // Illuminated Lobby Podium Base
        const pod = new THREE.Mesh(new THREE.BoxGeometry(tw.w + 1.6, 5.2, tw.d + 1.6), podiumMat);
        pod.position.set(tw.x, 2.6, tw.z); g.add(pod);

        if (tw.style === 'twist') {
          // Iconic Cayan-Tower Inspired Twisting Marina Glass Skyscraper!
          for (let s = 0; s < 5; s++) {
            const sh = tw.h / 5;
            const seg = new THREE.Mesh(new THREE.BoxGeometry(tw.w * (1 - s * 0.04), sh + 0.2, tw.d * (1 - s * 0.04)), mat);
            seg.position.set(tw.x, sh * (s + 0.5), tw.z);
            seg.rotation.y = s * 0.18;
            seg.castShadow = true; g.add(seg);
          }
        } else {
          const m = new THREE.Mesh(new THREE.BoxGeometry(tw.w, tw.h * 0.72, tw.d), mat);
          m.position.set(tw.x, tw.h * 0.36, tw.z); m.castShadow = true; m.receiveShadow = true; g.add(m);
          const upper = new THREE.Mesh(new THREE.BoxGeometry(tw.w * 0.78, tw.h * 0.28, tw.d * 0.78), mat);
          upper.position.set(tw.x, tw.h * 0.86, tw.z); upper.castShadow = true; g.add(upper);
          if (tw.style === 'emirates') {
            const slant = new THREE.Mesh(new THREE.ConeGeometry(tw.w * 0.52, 16, 4), mat);
            slant.position.set(tw.x, tw.h + 8, tw.z); slant.rotation.y = Math.PI / 4; g.add(slant);
            const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.35, 16, 6), spireMat);
            needle.position.set(tw.x, tw.h + 22, tw.z); g.add(needle);
          } else if (tw.style === 'spire') {
            const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.45, 18, 8), spireMat);
            needle.position.set(tw.x, tw.h + 9, tw.z); g.add(needle);
          }
        }
        const crown = new THREE.Mesh(new THREE.BoxGeometry(tw.w * 0.82, 0.55, tw.d * 0.82), crownMat);
        crown.position.set(tw.x, tw.h + 0.3, tw.z); g.add(crown);
        K.Physics.addStaticBox(tw.x, tw.z, tw.w, tw.d, tw.h);
      });
    },

    // 4B. BURJ AL ARAB JUMEIRAH (PRIVATE ISLAND, SAIL HOTEL & LANDABLE 66m HELIPAD at -295, -185!)
    buildBurjAlArabIsland(g) {
      const T = K.Textures;
      const baa = new THREE.Group();
      baa.position.set(BAA_X, 0, BAA_Z);

      const sandMat = new THREE.MeshStandardMaterial({ color: 0xD8B27C, roughness: 0.88 });
      const whiteSail = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.22, metalness: 0.25 });
      const exoSteel = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85, roughness: 0.24 });
      const blueGlass = new THREE.MeshStandardMaterial({ color: 0x0EA5E9, roughness: 0.12, metalness: 0.88, envMapIntensity: 1.5 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.85, roughness: 0.20 });

      // Private Triangular Man-Made Island Plinth
      const island = new THREE.Mesh(new THREE.CylinderGeometry(34, 38, 2.4, 24), sandMat);
      island.position.y = -0.95; island.receiveShadow = true; baa.add(island);
      const plaza = new THREE.Mesh(new THREE.CylinderGeometry(31, 31, 0.24, 24), new THREE.MeshStandardMaterial({ color: 0xE2DDD5, roughness: 0.65 }));
      plaza.position.y = 0.04; plaza.receiveShadow = true; baa.add(plaza);

      // Iconic Billowing White Sail Tower (78m game height!)
      const spine = new THREE.Mesh(new THREE.BoxGeometry(5.5, 76, 12), exoSteel);
      spine.position.set(-7.5, 38, 0); spine.castShadow = true; baa.add(spine);

      // Tapered Curved Billowing Sail Belly facing East toward Jumeirah Beach!
      for (let i = 0; i < 6; i++) {
        const y = 7 + i * 12;
        const bulge = Math.sin((i + 0.8) / 6.6 * Math.PI) * 14 + 5;
        const wZ = 22 - i * 2.2;
        const seg = new THREE.Mesh(new THREE.BoxGeometry(bulge, 11.8, wZ), i % 2 === 0 ? whiteSail : blueGlass);
        seg.position.set(-4.5 + bulge * 0.42, y, 0);
        seg.castShadow = true; baa.add(seg);
      }

      // Diagonal Steel V-Exoskeleton Struts wrapping the Sail!
      [-10.5, 10.5].forEach((sz) => {
        const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 72, 8), exoSteel);
        brace.position.set(1.5, 36, sz); brace.rotation.z = 0.12; baa.add(brace);
      });

      // Sky-View Cantilevered Restaurant Bar near top (y = 60m)
      const skyBar = new THREE.Mesh(new THREE.BoxGeometry(10, 4.5, 24), blueGlass);
      skyBar.position.set(2, 60, 0); baa.add(skyBar);

      // WORLD-FAMOUS CANTILEVERED CIRCULAR ROOFTOP HELIPAD (y = 66m, Landable by ZYRAC Air-1!)
      const heliPad = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 6.4, 1.1, 20), new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.6 }));
      heliPad.position.set(8.8, BAA_HELI_Y - 0.55, 0); heliPad.receiveShadow = true; baa.add(heliPad);
      const hRing = new THREE.Mesh(
        new THREE.RingGeometry(5.4, 6.4, 24),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, side: THREE.DoubleSide })
      );
      hRing.rotation.x = -Math.PI / 2; hRing.position.set(8.8, BAA_HELI_Y + 0.04, 0); baa.add(hRing);

      // Top Mast Spire (y = 88m)
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.65, 18, 8), goldMat);
      mast.position.set(-7.5, 84, 0); baa.add(mast);

      const baaBoard = T.createShopBoard('BURJ AL ARAB JUMEIRAH', '7-STAR ICONIC SAIL HOTEL · 66m HELIPAD', '#091529', '#FACC15', 16.5, 2.5);
      baaBoard.position.set(26, 4.6, 0); baaBoard.rotation.y = Math.PI / 2; baa.add(baaBoard);
      g.add(baa);
      K.Physics.addStaticCircle(BAA_X - 2, BAA_Z, 15.0, 62.0);
    },

    // 4C. DUBAI FRAME (92m 24K-GOLD PICTURE FRAME + WALKABLE 84m GLASS SKY-BRIDGE at 125, -345!)
    buildDubaiFrameZabeel(g) {
      const T = K.Textures;
      const fr = new THREE.Group();
      fr.position.set(FRAME_X, 0, FRAME_Z);

      // Ornate 24K-Gold Filigree Lattice Texture!
      const goldTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        const gr = ctx.createLinearGradient(0, 0, W, H);
        gr.addColorStop(0, '#FDE047'); gr.addColorStop(0.5, '#D4AF37'); gr.addColorStop(1, '#B45309');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(255, 251, 235, 0.55)'; ctx.lineWidth = 4;
        for (let x = 24; x < W; x += 48) {
          for (let y = 24; y < H; y += 48) {
            ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.stroke();
          }
        }
      }, 'dxb_frame_gold_tex');
      goldTex.wrapS = goldTex.wrapT = THREE.RepeatWrapping; goldTex.repeat.set(2, 6);
      const goldFrameMat = new THREE.MeshStandardMaterial({ map: goldTex, metalness: 0.88, roughness: 0.18, envMapIntensity: 1.6 });
      const glassBridgeMat = new THREE.MeshStandardMaterial({ color: 0xBAE6FD, roughness: 0.08, metalness: 0.85, transparent: true, opacity: 0.45 });

      // Zabeel Park Green Lawn Plaza
      const park = new THREE.Mesh(new THREE.BoxGeometry(74, 0.26, 48), new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.9 }));
      park.position.y = 0.08; park.receiveShadow = true; fr.add(park);

      // Twin 90m Golden Vertical Towers (Left x=-24, Right x=+24)
      [-24, 24].forEach((tx) => {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(8.5, 90, 9.5), goldFrameMat);
        tower.position.set(tx, 45, 0); tower.castShadow = true; fr.add(tower);
        K.Physics.addStaticBox(FRAME_X + tx, FRAME_Z, 9.0, 10.0, 82.0);
      });

      // Top 84m Walkable Glass Sky-Bridge Crown + Protective Glass Railings!
      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(58, 7.5, 10.2), goldFrameMat);
      topBeam.position.set(0, 87.8, 0); topBeam.castShadow = true; fr.add(topBeam);
      const glassFloor = new THREE.Mesh(new THREE.BoxGeometry(48, 0.45, 7.6), glassBridgeMat);
      glassFloor.position.set(0, FRAME_BRIDGE_Y - 0.22, 0); fr.add(glassFloor);
      [-3.7, 3.7].forEach((rz) => {
        const gRail = new THREE.Mesh(new THREE.BoxGeometry(46, 1.35, 0.16), glassBridgeMat);
        gRail.position.set(0, FRAME_BRIDGE_Y + 0.68, rz); fr.add(gRail);
      });

      // Glowing Lift Ring at Base (125, -334)
      const fRing = new THREE.Mesh(
        new THREE.RingGeometry(2.2, 3.0, 24),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
      );
      fRing.rotation.x = -Math.PI / 2; fRing.position.set(0, 0.24, 12); fr.add(fRing);
      const fBoard = T.createShopBoard('DUBAI FRAME · ZABEEL PARK', 'برواز دبي · 84m GLASS SKY-BRIDGE LIFT [T]', '#1B1408', '#FACC15', 16.5, 2.4);
      fBoard.position.set(0, 5.8, 6.2); fr.add(fBoard);

      g.add(fr);
    },

    // 5. ELEVATED DUBAI METRO RED LINE VIADUCT (y = 7.5m) + DRIVABLE 3-CAR METRO!
    buildElevatedDubaiMetro(g) {
      const T = K.Textures;
      const concMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.65 });
      const railMat = new THREE.MeshStandardMaterial({ color: 0x64748B, metalness: 0.85, roughness: 0.25 });
      const domeMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.72, roughness: 0.20 });
      const cyanLed = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });

      // Continuous Elevated Viaduct Deck along x = -12 (z: -285 -> 265, y = 7.5m)
      const deck = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.75, 550), concMat);
      deck.position.set(METRO_X, METRO_Y - 0.38, -10); deck.castShadow = true; deck.receiveShadow = true; g.add(deck);

      // Steel Rails + Side Parapets
      [METRO_X - 1.1, METRO_X + 1.1].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 550), railMat);
        rail.position.set(rx, METRO_Y + 0.08, -10); g.add(rail);
      });
      [METRO_X - 3.3, METRO_X + 3.3].forEach((px) => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 550), concMat);
        wall.position.set(px, METRO_Y + 0.45, -10); g.add(wall);
      });

      // Sculpted Concrete Viaduct Support Piers (leaving ALL SZR cross-roads 100% clear!)
      for (let z = -275; z <= 255; z += 32) {
        if (Math.abs(z + 10) < 16 || Math.abs(z + 185) < 16 || Math.abs(z + 235) < 18 || Math.abs(z - 165) < 16) continue;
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

      // Expanded Palm Fronds radiating North & South off the Trunk Causeway!
      [-68, 48].forEach((fz) => {
        const frond = new THREE.Mesh(new THREE.BoxGeometry(195, 1.6, 24), sandMat);
        frond.position.set(-250, -0.58, fz); frond.receiveShadow = true; g.add(frond);
        for (let vx = -330; vx <= -175; vx += 30) {
          const villa = new THREE.Mesh(new THREE.BoxGeometry(12, 5.8, 11), villaMat);
          villa.position.set(vx, 3.0, fz); villa.castShadow = true; g.add(villa);
        }
      });

      // Expanded Crescent Island Plinth at West Tip (top at y = 0.04m cleanly below Crescent Road y = 0.130m!)
      const crescent = new THREE.Mesh(new THREE.BoxGeometry(98, 2.2, 240), sandMat);
      crescent.position.set(-422, -1.06, -10); crescent.receiveShadow = true; g.add(crescent);

      // Iconic ATLANTIS, THE PALM Coral-Pink Twin Arabesque Towers & Royal Arch!
      const hGrp = new THREE.Group();
      hGrp.position.set(-432, 0, -10);

      [-30, 30].forEach((dz) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(26, 42, 38), stoneMat);
        wing.position.set(0, 21, dz); wing.castShadow = true; wing.receiveShadow = true; hGrp.add(wing);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(4.8, 16, 8), domeMat);
        spire.position.set(0, 50, dz); hGrp.add(spire);
        K.Physics.addStaticBox(-432, -10 + dz, 26, 38);
      });
      const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(24, 18, 24), stoneMat);
      bridgeTop.position.set(0, 31, 0); bridgeTop.castShadow = true; hGrp.add(bridgeTop);
      const centerCrown = new THREE.Mesh(new THREE.SphereGeometry(8.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
      centerCrown.position.set(0, 40, 0); hGrp.add(centerCrown);

      const archBoard = T.createShopBoard('ATLANTIS, THE PALM', 'PALM JUMEIRAH CRESCENT · DUBAI', '#291210', '#F59E0B', 20, 3.0);
      archBoard.position.set(12.5, 28, 0); archBoard.rotation.y = Math.PI / 2; hGrp.add(archBoard);
      g.add(hGrp);

      // Line Palm Jumeirah Trunk Causeway along BOTH outer coastal boardwalks (leaving center 4 lanes 100% open & glitch-free!)
      for (let px = -360; px <= -140; px += 36) {
        this.addDubaiPalm(g, px, 0.06, -19.8);
        this.addDubaiPalm(g, px, 0.06, -0.2);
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

      // Marina Boat Pier & Smooth Sloped Boardwalk Access Ramp from JBR Beach (-124 -> -133)!
      const pierRamp = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.26, 8.5), woodMat);
      pierRamp.position.set(-128.5, -0.32, 175); pierRamp.rotation.z = 0.085; pierRamp.receiveShadow = true; g.add(pierRamp);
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
      const sGrp = new THREE.Group(); sGrp.position.set(258, 0, -40);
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
      K.Physics.addStaticBox(258, -40, 18, 42);
    },

    // 9. DXB AIRPORT TERMINAL 3, PARKED WIDEBODY JET & RETURN FLIGHT GATE (235, -210)
    buildDxbAirportTerminal(g) {
      const T = K.Textures;
      const aGrp = new THREE.Group(); aGrp.position.set(288, 0, -274);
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
      gateRing.rotation.x = -Math.PI / 2; gateRing.position.set(-23, 0.16, 30); aGrp.add(gateRing);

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
      K.Physics.addStaticBox(288, -274, 58, 24);
    },

    // 10. SPAWN DRIVABLE DUBAI SIGNATURE VEHICLES & RHD AUTONOMOUS TRAFFIC!
    spawnDubaiVehiclesAndTraffic(g) {
      const addDubaiRide = (spec) => {
        const vObj = K.Player.addVehicleSpec({ ...spec, city: 'dubai', targetRoot: g });
        return vObj;
      };

      // Signature Real Luxury & Supercars Parked Across Iconic Dubai Landmarks!
      addDubaiRide({
        type: 'Porsche 911', label: 'Porsche 911 GT3 RS', x: 134, z: 4, rotationY: -Math.PI / 2, color: 0xDC2626,
        maxSpeed: 54, accel: 46, mass: 1450,
        hullCircles: [{ x: 0, z: 1.42, r: 1.02 }, { x: 0, z: 0, r: 1.06 }, { x: 0, z: -1.42, r: 1.06 }],
        driverSeat: new THREE.Vector3(-0.44, 0.50, -0.08), friendSeats: [new THREE.Vector3(0.44, 0.50, -0.08)]
      });
      addDubaiRide({
        type: 'Lamborghini', label: 'Lamborghini Aventador SVJ', x: 46, z: -10, rotationY: 0.35, color: 0x84CC16,
        maxSpeed: 60, accel: 50, mass: 1525,
        hullCircles: [{ x: 0, z: 1.50, r: 1.08 }, { x: 0, z: 0, r: 1.12 }, { x: 0, z: -1.50, r: 1.10 }],
        driverSeat: new THREE.Vector3(-0.46, 0.44, -0.05), friendSeats: [new THREE.Vector3(0.46, 0.44, -0.05)]
      });
      addDubaiRide({
        type: 'Ferrari', label: 'Ferrari SF90 Stradale', x: 134, z: 24, rotationY: -Math.PI / 2, color: 0xD40000,
        maxSpeed: 58, accel: 52, mass: 1570,
        hullCircles: [{ x: 0, z: 1.48, r: 1.06 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.48, r: 1.06 }],
        driverSeat: new THREE.Vector3(-0.45, 0.46, -0.06), friendSeats: [new THREE.Vector3(0.45, 0.46, -0.06)]
      });
      addDubaiRide({
        type: 'Bugatti', label: 'Bugatti Chiron Super Sport', x: -260, z: -185, rotationY: Math.PI / 2, color: 0x1D4ED8,
        maxSpeed: 69, accel: 56, mass: 1995,
        hullCircles: [{ x: 0, z: 1.55, r: 1.10 }, { x: 0, z: 0, r: 1.14 }, { x: 0, z: -1.55, r: 1.12 }],
        driverSeat: new THREE.Vector3(-0.46, 0.48, -0.06), friendSeats: [new THREE.Vector3(0.46, 0.48, -0.06)]
      });
      addDubaiRide({
        type: 'McLaren', label: 'McLaren 720S', x: -16, z: -116, rotationY: 0.4, color: 0xF97316,
        maxSpeed: 57, accel: 49, mass: 1419,
        hullCircles: [{ x: 0, z: 1.46, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.46, r: 1.06 }],
        driverSeat: new THREE.Vector3(-0.44, 0.45, -0.06), friendSeats: [new THREE.Vector3(0.44, 0.45, -0.06)]
      });
      addDubaiRide({
        type: 'Rolls-Royce', label: 'Rolls-Royce Cullinan VIP', x: 134, z: 36, rotationY: -Math.PI / 2, color: 0x111217,
        maxSpeed: 42, accel: 33, mass: 2660,
        hullCircles: [{ x: 0, z: 1.65, r: 1.16 }, { x: 0, z: 0, r: 1.18 }, { x: 0, z: -1.65, r: 1.16 }],
        driverSeat: new THREE.Vector3(-0.50, 0.96, -0.05), friendSeats: [new THREE.Vector3(0.50, 0.96, -0.05), new THREE.Vector3(0, 0.96, -1.05)]
      });
      addDubaiRide({
        type: 'F1 Car', label: 'Red Bull RB22 #3 (Dubai)', x: 125, z: -316, rotationY: Math.PI, color: 0x0E296B,
        maxSpeed: 74, accel: 58, mass: 770, ersBattery: 100, f1Gear: 1, f1AeroMode: 'CORNER',
        hullCircles: [{ x: 0, z: 1.60, r: 0.92 }, { x: 0, z: 0, r: 0.98 }, { x: 0, z: -1.60, r: 0.98 }],
        driverSeat: new THREE.Vector3(0, 0.34, -0.05), friendSeats: [new THREE.Vector3(0, 0.44, -0.65)]
      });
      addDubaiRide({
        type: 'Dubai Taxi', label: 'Dubai RTA Taxi', x: 242, z: -228, rotationY: -Math.PI / 2, color: 0xF3E6C8,
        maxSpeed: 33, accel: 26, mass: 1220,
        hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }],
        driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05), friendSeats: [new THREE.Vector3(0.46, 0.56, -0.05)]
      });
      addDubaiRide({
        type: 'Lamborghini', label: 'Atlantis Giallo Aventador', x: -378, z: -4, rotationY: Math.PI / 2, color: 0xFACC15,
        maxSpeed: 60, accel: 50, mass: 1525,
        hullCircles: [{ x: 0, z: 1.50, r: 1.08 }, { x: 0, z: 0, r: 1.12 }, { x: 0, z: -1.50, r: 1.10 }],
        driverSeat: new THREE.Vector3(-0.46, 0.44, -0.05), friendSeats: [new THREE.Vector3(0.46, 0.44, -0.05)]
      });
      addDubaiRide({
        type: 'Desert Buggy', label: 'Al Qudra Dune Sand Buggy', x: 375, z: 256, rotationY: Math.PI / 2, color: 0xF97316,
        maxSpeed: 35, accel: 33, mass: 680,
        hullCircles: [{ x: 0, z: 1.15, r: 0.95 }, { x: 0, z: -1.15, r: 0.95 }],
        driverSeat: new THREE.Vector3(-0.34, 0.68, -0.10), friendSeats: [new THREE.Vector3(0.34, 0.68, -0.10)]
      });

      // Spawn 10 Right-Hand Drive Autonomous Dubai Traffic Vehicles on SZR, Downtown, Palm & Deira!
      const rg = K.RoadGraph;
      const templates = [
        { type: 'Dubai Taxi',  color: 0xF3E6C8, speed: 15.5, mass: 1220 },
        { type: 'Dubai Taxi',  color: 0xF3E6C8, speed: 15.0, mass: 1220 },
        { type: 'Porsche 911', color: 0xDC2626, speed: 20.5, mass: 1450 },
        { type: 'Lamborghini', color: 0x84CC16, speed: 21.5, mass: 1525 },
        { type: 'Ferrari',     color: 0xD40000, speed: 21.0, mass: 1570 },
        { type: 'Bugatti',     color: 0x1D4ED8, speed: 22.5, mass: 1995 },
        { type: 'McLaren',     color: 0xF97316, speed: 20.8, mass: 1419 },
        { type: 'Rolls-Royce', color: 0x111217, speed: 16.2, mass: 2660 },
        { type: 'Luxury SUV',  color: 0xF8FAFC, speed: 16.5, mass: 1950 },
        { type: 'Porsche 911', color: 0x38BDF8, speed: 20.0, mass: 1450 }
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

        const isSuv = tpl.type === 'Luxury SUV' || tpl.type === 'Rolls-Royce';
        const dSeat = tpl.type === 'Rolls-Royce'
          ? new THREE.Vector3(-0.50, 0.96, -0.05)
          : isSuv ? new THREE.Vector3(-0.48, 0.92, -0.08) : new THREE.Vector3(-0.46, 0.50, -0.05);
        const driver = K.Characters.createRealisticHumanRig({ skin: '#d99b66', shirt: '#F8FAFC', pants: '#111827' });
        driver.setSeated(true); driver.root.position.copy(dSeat); mesh.add(driver.root);

        this.trafficVehicles.push({
          ...tpl, city: 'dubai', isTraffic: true, mesh, driverRig: driver, minRoadW: 10,
          label: tpl.type === 'Dubai Taxi' ? 'Dubai RTA Taxi' : tpl.type === 'Porsche 911' ? 'Porsche 911 GT3 RS' : tpl.type === 'Lamborghini' ? 'Lamborghini Aventador SVJ' : tpl.type === 'Ferrari' ? 'Ferrari SF90 Stradale' : tpl.type === 'Bugatti' ? 'Bugatti Chiron Super Sport' : tpl.type === 'McLaren' ? 'McLaren 720S' : tpl.type === 'Rolls-Royce' ? 'Rolls-Royce Cullinan VIP' : 'Dubai VIP SUV',
          maxSpeed: tpl.type === 'Bugatti' ? 68 : tpl.type === 'Lamborghini' ? 60 : tpl.type === 'Ferrari' ? 58 : tpl.type === 'McLaren' ? 57 : tpl.type === 'Porsche 911' ? 54 : tpl.type === 'Rolls-Royce' ? 42 : 36,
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
        { cx: 48,   cz: -14, r: 10, count: 7 },
        { cx: -112, cz: 195, r: 14, count: 6 },
        { cx: 234,  cz: -40, r: 11, count: 6 },
        { cx: -386, cz: -34, r: 10, count: 5 }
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
      // Burj Al Arab Causeway (z=-185) & Private Island (-295, -185)!
      if (Math.abs(z - BAA_Z) <= 10.0 && x >= -270 && x <= -115) return false;
      if (Math.hypot(x - BAA_X, z - BAA_Z) <= 35.5) return false;
      // Expanded Palm Jumeirah Trunk Causeway, Fronds & Atlantis Crescent Island!
      if (Math.abs(z + 10) <= 10.5 && x >= -398 && x <= -115) return false;
      if ((Math.abs(z + 68) <= 12.5 || Math.abs(z - 48) <= 12.5) && x >= -350 && x <= -150) return false;
      if (x >= -472 && x <= -372 && z >= -130 && z <= 110) return false;
      // Ain Wheel Island & Marina Pier
      if (Math.hypot(x + 195, z - 185) <= 17) return false;
      if (x >= -153 && x <= -131 && z >= 167 && z <= 183) return false;
      return true;
    },

    getWaveHeight(x, z, t = (K.Flood ? K.Flood.time : 0)) {
      if (!this.isInGulfWater(x, z)) return -99;
      return SEA_WATER_Y + 0.16 * (Math.sin(x * 0.08 + z * 0.05 + t * 2.1) * 0.6 + Math.cos(z * 0.09 - t * 1.7) * 0.4);
    },

    getGroundInfo(x, z, currentY = 0) {
      // 0. Burj-View Sky Penthouse Floor (y = 58.0m) & Private Rooftop Helipad (y = 63.8m)!
      if (K.Luxury && K.Luxury.getGroundInfo) {
        const pRes = K.Luxury.getGroundInfo('dubai', x, z, currentY);
        if (pRes) return pRes;
      }
      // 1A. Burj Khalifa 3 Walkable Observation Decks (Level 154 Summit -> Level 148 SKY -> Level 124/125 At The Top!)
      const dBurj = Math.hypot(x - BURJ_X, z - BURJ_Z);
      if (currentY >= BURJ_L154_Y - 5 && dBurj <= 9.6) {
        return { y: BURJ_L154_Y, slopeX: 0, slopeZ: 0, surface: 'burj_summit' };
      }
      if (currentY >= BURJ_L148_Y - 5 && dBurj <= 11.0) {
        return { y: BURJ_L148_Y, slopeX: 0, slopeZ: 0, surface: 'burj_skydeck' };
      }
      if (currentY >= BURJ_L124_Y - 5 && dBurj <= 13.0) {
        return { y: BURJ_L124_Y, slopeX: 0, slopeZ: 0, surface: 'burj_l124' };
      }

      // 1B. Dubai Frame Walkable 84m Glass Sky-Bridge!
      if (currentY >= FRAME_BRIDGE_Y - 5 && Math.abs(x - FRAME_X) <= 26.5 && Math.abs(z - FRAME_Z) <= 4.4) {
        return { y: FRAME_BRIDGE_Y, slopeX: 0, slopeZ: 0, surface: 'dubai_frame_bridge' };
      }

      // 1C. Burj Al Arab Landable 66m Cantilevered Rooftop Helipad!
      if (currentY >= BAA_HELI_Y - 5 && Math.hypot(x - (BAA_X + 8.8), z - BAA_Z) <= 7.8) {
        return { y: BAA_HELI_Y, slopeX: 0, slopeZ: 0, surface: 'baa_helipad' };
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
      if (currentY >= 5.2 && x >= METRO_X - 3.8 && x <= METRO_X + 6.5 && z >= -285 && z <= 265) {
        return { y: METRO_Y, slopeX: 0, slopeZ: 0, surface: 'dubai_metro' };
      }

      // 4A. Burj Al Arab Causeway & Private Island Plaza (Flush y = 0.130 tarmac!)
      if (Math.abs(z - BAA_Z) <= 10.0 && x >= -270 && x <= -115) {
        return { y: 0.130, slopeX: 0, slopeZ: 0, surface: 'dubai_tarmac' };
      }
      if (Math.hypot(x - BAA_X, z - BAA_Z) <= 35.5) {
        return { y: 0.16, slopeX: 0, slopeZ: 0, surface: 'dubai_tarmac' };
      }

      // 4B. Expanded Palm Jumeirah Trunk Causeway, Fronds & Atlantis Crescent Island (Flush y = 0.130!)
      if (Math.abs(z + 10) <= 10.5 && x >= -398 && x <= -115) {
        return { y: 0.130, slopeX: 0, slopeZ: 0, surface: 'dubai_tarmac' };
      }
      if ((Math.abs(z + 68) <= 12.5 || Math.abs(z - 48) <= 12.5) && x >= -350 && x <= -150) {
        return { y: 0.130, slopeX: 0, slopeZ: 0, surface: 'sand' };
      }
      if (x >= -472 && x <= -372 && z >= -130 && z <= 110) {
        return { y: 0.130, slopeX: 0, slopeZ: 0, surface: 'dubai_tarmac' };
      }

      // 5. Smooth Sloped JBR-to-Marina Pier Boardwalk Ramp & Boat Pier Deck!
      if (x >= -133.2 && x <= -123.8 && z >= 170.5 && z <= 179.5) {
        const tRamp = Math.max(0, Math.min(1, (-123.8 - x) / 9.4));
        return { y: 0.08 - tRamp * 0.76, slopeX: 0.08, slopeZ: 0, surface: 'dubai_pier' };
      }
      if (x >= -153 && x <= -131 && z >= 167 && z <= 183) {
        return { y: -0.68, slopeX: 0, slopeZ: 0, surface: 'dubai_pier' };
      }

      // 6. Arabian Gulf Seabed
      if (this.isInGulfWater(x, z)) {
        return { y: SEA_BED_Y, slopeX: 0, slopeZ: 0, surface: 'gulf_seabed' };
      }

      // 6B. Walkable Dubai Hospital & Museum of the Future Interior Floors (exact y = 0.18m!)
      if (currentY < 4.5) {
        const probeD = { x, y: currentY, z };
        if ((K.DubaiHospital && K.DubaiHospital.isInsideHospital(probeD)) || this.isInsideMuseum(probeD)) {
          return { y: 0.18, slopeX: 0, slopeZ: 0, surface: 'interior' };
        }
      }

      // 7. Paved Dubai Superhighways & Boulevards ALWAYS take priority over beach sand & Al Qudra dunes!
      if (K.RoadGraph && K.RoadGraph.ready && K.RoadGraph.activeCity === 'dubai') {
        const rSnap = K.RoadGraph.projectToRoad(x, z, -1);
        if (rSnap) {
          if (rSnap.inDrivableArea) return { y: 0.130, slopeX: 0, slopeZ: 0, surface: 'dubai_tarmac' };
          if (rSnap.dist <= rSnap.halfWidth + 2.0) return { y: 0.068, slopeX: 0, slopeZ: 0, surface: 'dubai_tarmac' };
        }
      }

      // 8. JBR & Jumeirah Golden Sand Beach (strictly West of JBR Blvd Corniche Wall!)
      if (x >= -136 && x <= -112.5 && z >= -190 && z <= 355) {
        return { y: 0.08, slopeX: 0, slopeZ: 0, surface: 'sand' };
      }

      // 9. Eastern Al Qudra Arabian Desert Dunes (True Analytical Dune Height & Slope off-road!)
      if (x > 332) {
        const y0 = this.getDesertDuneHeight(x, z);
        const yX = this.getDesertDuneHeight(x + 1.0, z);
        const yZ = this.getDesertDuneHeight(x, z + 1.0);
        return { y: y0, slopeX: yX - y0, slopeZ: yZ - y0, surface: 'sand' };
      }

      const rdY = (K.Riverfront && K.Riverfront.getRoadSurfaceY) ? K.Riverfront.getRoadSurfaceY(x, z, K.DUBAI_ROADS) : 0.125;
      return { y: rdY, slopeX: 0, slopeZ: 0, surface: 'dubai_tarmac' };
    },

    constrainEntity(pos, r, vel, y, isVehicle) {
      // Guardrails on Palm Jumeirah Trunk Causeway & Burj Al Arab Causeway so supercars stay safely on the tarmac!
      if (isVehicle && y > -0.2) {
        if (pos.x < -125 && pos.x > -374 && Math.abs(pos.z + 10) < 12.0) {
          const dz = pos.z + 10, lim = 9.4 - r;
          if (Math.abs(dz) > lim) {
            pos.z = -10 + Math.sign(dz) * lim;
            if (vel && Math.sign(vel.z) === Math.sign(dz)) vel.z *= -0.3;
            return true;
          }
        }
        if (pos.x < -125 && pos.x > -262 && Math.abs(pos.z - BAA_Z) < 11.5) {
          const dz = pos.z - BAA_Z, lim = 8.8 - r;
          if (Math.abs(dz) > lim) {
            pos.z = BAA_Z + Math.sign(dz) * lim;
            if (vel && Math.sign(vel.z) === Math.sign(dz)) vel.z *= -0.3;
            return true;
          }
        }
      }
      // Dubai Frame 84m Sky-Bridge North/South Glass Safety Railings (prevents accidental walk-off!)
      if (!isVehicle && y >= FRAME_BRIDGE_Y - 2 && Math.abs(pos.x - FRAME_X) <= 26.0 && Math.abs(pos.z - FRAME_Z) <= 4.8) {
        const dzF = pos.z - FRAME_Z, limF = 3.4 - r;
        if (Math.abs(dzF) > limF) {
          pos.z = FRAME_Z + Math.sign(dzF) * limF;
          if (vel && Math.sign(vel.z) === Math.sign(dzF)) vel.z = 0;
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

    openBurjLiftModal() {
      const el = document.getElementById('burjLiftModal');
      if (el && typeof bootstrap !== 'undefined') {
        if (!this.burjModal) this.burjModal = new bootstrap.Modal(el);
        this.burjModal.show();
      } else {
        this.goToBurjFloor(K.Player.position.y < 50 ? 154 : 0);
      }
    },

    goToBurjFloor(level) {
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      if (this.burjModal) { try { this.burjModal.hide(); } catch (_) {} }
      if (level === 124) {
        K.Player.position.set(BURJ_X - 10.2, BURJ_L124_Y, BURJ_Z);
        K.UI.showToast('BURJ KHALIFA LEVEL 124/125 · At The Top (452m)! Enjoy 360° Dubai views!');
      } else if (level === 148) {
        K.Player.position.set(BURJ_X - 8.6, BURJ_L148_Y, BURJ_Z);
        K.UI.showToast('BURJ KHALIFA LEVEL 148 · SKY Deck (555m)! Walk off West edge to BASE-Jump!');
      } else if (level === 154) {
        K.Player.position.set(BURJ_X - 7.4, BURJ_L154_Y, BURJ_Z);
        K.UI.showToast('BURJ KHALIFA LEVEL 154 · THE LOUNGE SUMMIT (TOP)! Gaze across all of Dubai or Skydive!');
      } else {
        K.Player.position.set(54, 0.125, 4);
        K.UI.showToast('Returned to Burj Khalifa Ground Plaza!');
      }
      K.Player.vel.set(0, 0, 0); K.Player.vy = 0; K.Player.isGrounded = true;
      if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);
      if (K.Main && K.Main.recenterCamera) K.Main.recenterCamera();
      K.AudioFX.fountainChime();
    },

    useBurjSkyLift() {
      this.openBurjLiftModal();
    },

    useDubaiFrameLift() {
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      if (K.Player.position.y < 40) {
        K.Player.position.set(FRAME_X, FRAME_BRIDGE_Y, FRAME_Z);
        K.UI.showToast('DUBAI FRAME 84m GLASS SKY-BRIDGE! Look South to Burj Khalifa & North to Old Dubai!');
      } else {
        K.Player.position.set(FRAME_X, 0.25, FRAME_Z + 14);
        K.UI.showToast('Returned to Zabeel Park Ground Plaza!');
      }
      K.Player.vel.set(0, 0, 0); K.Player.vy = 0; K.Player.isGrounded = true;
      if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);
      K.AudioFX.fountainChime();
    },

    panicNearby(origin, radius = 20, isBrandish = false) {
      if (!origin || !this.citizens) return;
      let shouted = false;
      for (let i = 0; i < this.citizens.length; i++) {
        const c = this.citizens[i];
        if (!c || c.isDead || c._inAmbulance || c._inClinicBed || (c.knockdownTimer || 0) > 0) continue;
        const dx = c.pos.x - origin.x, dz = c.pos.z - origin.z;
        const d = Math.hypot(dx, dz);
        if (d < radius) {
          const wasCalm = (c.panicTimer || 0) <= 0.2;
          c.panicTimer = Math.max(c.panicTimer || 0, isBrandish ? 6.0 : 7.5);
          const nx = dx / (d || 1), nz = dz / (d || 1);
          c.goal.set(c.pos.x + nx * 24, 0, c.pos.z + nz * 24);
          if (wasCalm && !shouted && !c.speechSprite) {
            shouted = true;
            const sp = K.Textures.createSpeechSprite(isBrandish ? 'HE HAS A GUN!! RUN!' : 'CALL DUBAI POLICE 999!', {
              speaker: 'DUBAI LOCAL', bg: '#FFF7E4', accent: '#EF4444'
            });
            sp.scale.set(3.4, 0.94, 1); sp.position.set(0, 2.52, 0);
            c.rig.root.add(sp); c.speechSprite = sp; c.speechTimer = 3.2;
          }
        }
      }
    },

    // Accurate Dubai Traffic Signal Query for RHD Autonomous Traffic Stopping!
    isRedLightAhead(x, z, fx, fz) {
      if (!this.trafficSignals || !this.trafficSignals.length) return false;
      for (let i = 0; i < this.trafficSignals.length; i++) {
        const s = this.trafficSignals[i];
        const dx = s.x - x, dz = s.z - z;
        const dist = Math.hypot(dx, dz);
        if (dist > 8.0 && dist < 21.0) {
          const approaching = (dx * fx + dz * fz) / dist;
          if (approaching > 0.72 && (s.state === 'red' || s.state === 'yellow')) return true;
        }
      }
      return false;
    },

    sayCitizen(c, text, dur = 3.2, accent = '#38BDF8') {
      if (!c || c.isDead || !c.rig || !c.rig.root || !text) return;
      if (c.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(c.speechSprite); else c.rig.root.remove(c.speechSprite);
        c.speechSprite = null;
      }
      const sp = K.Textures.createSpeechSprite(text, { speaker: 'DUBAI LOCAL', bg: '#FFF7E4', accent });
      sp.scale.set(3.4, 0.94, 1); sp.position.set(0, 2.52, 0);
      c.rig.root.add(sp);
      c.speechSprite = sp;
      c.speechTimer = dur;
    },

    isInsideMuseum(pos) {
      return !!(K.World && K.World.isDubai()) && pos.y < 5.6 && Math.hypot(pos.x - MOTF_X, pos.z - MOTF_Z) < 16.5;
    },

    triggerMuseumTour() {
      K.AudioFX.fountainChime();
      K.UI.showToast('MUSEUM OF THE FUTURE 2071: OSS Hope Space Station, DNA Library & Future Dubai Activated!');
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
      if (K.DubaiHospital && K.DubaiHospital.isInsideHospital(K.Player.position)) return 'Dubai Healthcare Blvd Hospital · ER 998';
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
      if (this.burjBeacon) {
        const blink = Math.sin(t * 4.5) > 0;
        this.burjBeacon.visible = blink;
        if (this.burjBeaconHalo) this.burjBeaconHalo.visible = blink;
      }
      if (this.motfHolo) {
        this.motfHolo.rotation.y = t * 0.65;
        this.motfHolo.position.y = 2.85 + Math.sin(t * 2.0) * 0.18;
      }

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
            const vx = base[i] - 340, vz = base[i + 2];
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
                if (st.z <= -230) this.metroDir = 1;
                break;
              }
            }
            if (mt.position.z > 240) { mt.position.z = 240; this.metroDir = -1; }
            if (mt.position.z < -265) { mt.position.z = -265; this.metroDir = 1; }
          }
          mt.mesh.position.copy(mt.position);
        }
        if (mt.lightBeams) mt.lightBeams.forEach((b) => (b.visible = isNight && mt.lightsOn));
      }

      // 6B. Animate Smart Dubai Traffic Signals & Glowing SALIK Toll Scanners!
      for (let i = 0; i < this.trafficSignals.length; i++) {
        const sg = this.trafficSignals[i];
        const cyc = (t + sg.phase) % 14.0;
        const st = cyc < 6.5 ? 'green' : cyc < 8.0 ? 'yellow' : 'red';
        if (st !== sg.state) {
          sg.state = st;
          sg.rMat.color.setHex(st === 'red' ? 0xEF4444 : 0x3F0D0D);
          sg.yMat.color.setHex(st === 'yellow' ? 0xFACC15 : 0x422006);
          sg.gMat.color.setHex(st === 'green' ? 0x22C55E : 0x064E3B);
        }
      }
      const salikPulse = Math.sin(t * 6.0) > 0 ? 0x38BDF8 : 0x0284C7;
      for (let i = 0; i < this.salikScanners.length; i++) this.salikScanners[i].color.setHex(salikPulse);

      // 7. Autonomous Dubai Marina Luxury Yacht Cruising off JBR (Live 3D Mesh Transform Synced!)
      if (this.yacht && K.Player.currentVehicle !== this.yacht) {
        const yc = this.yacht;
        yc.position.z += yc.autoCruiseDir * 5.2 * dt;
        if (yc.position.z > 240) yc.autoCruiseDir = -1;
        if (yc.position.z < 45) yc.autoCruiseDir = 1;
        yc.rotationY = yc.autoCruiseDir > 0 ? 0 : Math.PI;
        yc.position.y = this.getWaveHeight(yc.position.x, yc.position.z, t) - 0.38;
        yc.pitch = Math.sin(t * 1.5) * 0.025;
        yc.roll = Math.cos(t * 1.2) * 0.03;
        if (yc.mesh) {
          yc.mesh.position.copy(yc.position);
          yc.mesh.rotation.set(yc.pitch, yc.rotationY, yc.roll, 'YXZ');
        }
      }

      // 8. Lightweight LOD-Culled Dubai Pedestrian Movement
      const refP = K.Player.position;
      const lodSq = Math.pow(K.Perf ? K.Perf.getProfile().lodDist * 1.2 : 110, 2);
      for (let i = 0; i < this.citizens.length; i++) {
        const c = this.citizens[i];
        if (c._inAmbulance || c._inClinicBed) continue;
        const dSq = (c.pos.x - refP.x) ** 2 + (c.pos.z - refP.z) ** 2;
        if (dSq > lodSq) { c.rig.root.visible = false; continue; }
        c.rig.root.visible = true;
        if (c.rig.setDetailLOD) c.rig.setDetailLOD(dSq < 484);
        // Clean up expired speech bubbles on Dubai citizens (fixes permanently stuck panic bubbles!)
        if (c.speechTimer > 0) {
          c.speechTimer -= dt;
          if (c.speechTimer <= 0 && c.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(c.speechSprite); else c.rig.root.remove(c.speechSprite);
            c.speechSprite = null;
          }
        }
        if (c.isDead || c.knockdownTimer > 0 || c._ambClaimed) { K.NPCs.stepKnockdown(c, dt); c.rig.root.position.copy(c.pos); continue; }

        // Oncoming Vehicle Dodge Reflex for Dubai Pedestrians + Startled Reaction!
        if ((c.dodgeTimer || 0) > 0) c.dodgeTimer = Math.max(0, c.dodgeTimer - dt);
        if ((c.dodgeTimer || 0) <= 0 && dSq < 2500) {
          const pvD = K.Player && K.Player.currentVehicle;
          if (pvD && !pvD.isTrain && !pvD.isHelicopter && K.Player.speed > 5.0) {
            const rx = c.pos.x - pvD.position.x, rz = c.pos.z - pvD.position.z;
            const distV = Math.hypot(rx, rz);
            if (distV < 9.5) {
              const vSpd = Math.hypot(pvD.vel.x, pvD.vel.z) || 1;
              const fwdDot = (rx * pvD.vel.x + rz * pvD.vel.z) / (distV * vSpd);
              if (fwdDot > 0.55) {
                const side = (rx * (-pvD.vel.z) + rz * pvD.vel.x) >= 0 ? 1 : -1;
                c.dodgeTimer = 1.15;
                c.goal.set(c.pos.x + (-pvD.vel.z / vSpd) * side * 6.5, 0, c.pos.z + (pvD.vel.x / vSpd) * side * 6.5);
                c.panicTimer = Math.max(c.panicTimer || 0, 2.2);
                if (!c.speechSprite && Math.random() < 0.45) {
                  this.sayCitizen(c, 'YALLA HABIBI WATCH OUT!!', 2.8, '#F59E0B');
                }
              }
            }
          }
        }
        // Star-Struck Admiration when cruising slowly in a Supercar / F1 or walking as Salman Khan / Hero!
        if (dSq < 64 && !c.speechSprite && (c.panicTimer || 0) <= 0 && Math.random() < dt * 0.22) {
          const aHero = K.Superheroes && K.Superheroes.getActiveHero ? K.Superheroes.getActiveHero() : null;
          const pvAdm = K.Player && K.Player.currentVehicle;
          if (aHero && aHero.id === 'salman_khan') this.sayCitizen(c, 'WALLAH SALMAN BHAI IN DUBAI!!', 3.4, '#22D3EE');
          else if (pvAdm && (pvAdm.type === 'F1 Car' || pvAdm.type === 'Bugatti' || pvAdm.type === 'Lamborghini' || pvAdm.type === 'Ferrari')) {
            this.sayCitizen(c, `MASHALLAH ${pvAdm.type.toUpperCase()}!!`, 3.2, '#FACC15');
          }
        }
        const dx = c.goal.x - c.pos.x, dz = c.goal.z - c.pos.z, d = Math.hypot(dx, dz);
        if (d < 1.2) {
          const a = Math.random() * Math.PI * 2;
          c.goal.set(c.hub.cx + Math.cos(a) * c.hub.r, 0, c.hub.cz + Math.sin(a) * c.hub.r);
        } else {
          if ((c.panicTimer || 0) > 0) c.panicTimer = Math.max(0, c.panicTimer - dt);
          const curSpd = (c.panicTimer || 0) > 0 ? 3.85 : c.baseSpeed;
          const nx = c.pos.x + (dx / d) * curSpd * dt;
          const nz = c.pos.z + (dz / d) * curSpd * dt;
          const inFountain = nx > 27 && nx < 77 && nz > 14 && nz < 54;
          const inSea = this.isInGulfWater(nx, nz);
          if (inFountain || inSea) {
            const a = Math.random() * Math.PI * 2;
            c.goal.set(c.hub.cx + Math.cos(a) * (c.hub.r * 0.7), 0, c.hub.cz + Math.sin(a) * (c.hub.r * 0.7));
          } else {
            c.pos.x = nx; c.pos.z = nz;
            if (K.Physics && K.Physics.resolveCircleWorld(c.pos, c.r, null, c.pos.y)) {
              const a = Math.random() * Math.PI * 2;
              c.goal.set(c.hub.cx + Math.cos(a) * (c.hub.r * 0.75), 0, c.hub.cz + Math.sin(a) * (c.hub.r * 0.75));
            }
            c.pos.y = this.getGroundInfo(c.pos.x, c.pos.z, 2.0).y;
            c.rig.root.rotation.y = Math.atan2(dx, dz);
            c.walkCycle += dt * (curSpd > 2.5 ? 8.8 : 4.4);
            K.Characters.applyRealisticGait(c.rig, c.walkCycle, curSpd, t + i, { blend: 1, behavior: (c.dodgeTimer || 0) > 0 ? 'startled' : ((c.panicTimer || 0) > 0 ? 'flee' : 'stroll') });
          }
        }
        c.rig.root.position.copy(c.pos);
      }
      if (K.DubaiLife) K.DubaiLife.update(dt, t, isNight);
      if (K.DubaiHospital) K.DubaiHospital.update(dt, t, isNight);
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
      if (K.Combat && K.Combat.recoveringOnBed) {
        if (K.UI) K.UI.showToast('Wait for your 15s Hospital ICU recovery to finish before flying!');
        return;
      }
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
      if (K.Weapons) {
        if (K.Weapons.clearAllBullets) K.Weapons.clearAllBullets();
        K.Weapons.reloadTimer = 0;
        K.Weapons.syncHUD();
      }
      if (K.MFClinic && K.MFClinic.resetForCitySwitch) K.MFClinic.resetForCitySwitch();
      if (Dubai.burjModal) { try { Dubai.burjModal.hide(); } catch (_) {} }
      if (K.DubaiLife && K.DubaiLife.resetActivities) K.DubaiLife.resetActivities(true);
      if (K.Luxury && K.Luxury.closeModals) K.Luxury.closeModals();
      if (K.DubaiHospital && K.DubaiHospital.resetForCitySwitch) K.DubaiHospital.resetForCitySwitch();
      if (K.Customs && K.Customs.resetForCitySwitch) K.Customs.resetForCitySwitch();
      if (K.Races && K.Races.abortRace) K.Races.abortRace(true);
      if (K.Heists && K.Heists.abort) K.Heists.abort(true);
      if (K.Gameplay && K.Gameplay.clearStreetEvent) K.Gameplay.clearStreetEvent();
      if (K.SameerTrading && K.SameerTrading.modal) { try { K.SameerTrading.modal.hide(); } catch (_) {} }
      if (K.Gameplay && K.Gameplay.hubModal) { try { K.Gameplay.hubModal.hide(); } catch (_) {} }
      if (K.UI) {
        ['mapModal', 'profileModal', 'zyracModal', 'legalModal'].forEach((mk) => {
          if (K.UI[mk]) { try { K.UI[mk].hide(); } catch (_) {} }
        });
      }
      if (K.Flood && K.Flood.raceActive) K.Flood.stopBoatRace(true);
      if (K.Kankaria && K.Kankaria.kartRace) K.Kankaria.kartRace.active = false;
      if (K.StreetView && K.StreetView.resetForCitySwitch) K.StreetView.resetForCitySwitch();
      if (K.UI) {
        K.UI.activeGig = null;
        if (K.UI.touchInput) K.UI.touchInput.fire = false;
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
      if (rTitle) rTitle.innerHTML = toDubai ? 'AMD (KALUPUR) <i class="bi bi-airplane-fill mx-2" style="color:#E85D04;font-size:1.25rem;vertical-align:middle;"></i> DXB (DUBAI)' : 'DXB (DUBAI) <i class="bi bi-airplane-fill mx-2" style="color:#E85D04;font-size:1.25rem;vertical-align:middle;display:inline-block;transform:rotate(180deg);"></i> AMD (KALUPUR)';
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
          if (K.Weapons && K.Weapons.spawnCityPickups) K.Weapons.spawnCityPickups('dubai', this.dubaiRoot);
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
          else { h.position.set(43.5, 14.48, -40); }
          h.vel.set(0, 0, 0); h.vy = 0; h.mesh.position.copy(h.position);
        }

        // Spawn Player at Destination Arrival Gate!
        const sp = opts.spawnPos || (toDubai ? K.DUBAI_SPAWN_POINTS['DXB Terminal 3'] : K.SPAWN_POINTS['Kalupur Tower']);
        K.Player.teleport(sp.x, sp.z);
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
