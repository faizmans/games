window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  let scene, camera, renderer, sunLight, hemiLight, skyMesh;
  let timeIndex = 0;
  let cameraYaw = Math.PI;
  let cameraPitch = 0.28;
  let cameraDist = K.IS_MOBILE ? 9.6 : 8.8;
  let isDragging = false;
  let prevMouse = { x: 0, y: 0 };
  const keys = {};

  function applyTimeMode() {
    const m = K.TIME_MODES[timeIndex];
    const w = K.Weather ? K.Weather.getMode() : { fogAdd: 0, rainRate: 0, isSandstorm: false };
    const inDxb = !!(K.World && K.World.isDubai());
    const fogHex = w.isSandstorm ? (m.isNight ? 0x452A14 : 0xB8874D) : (w.rainRate > 0.8 ? 0x1A202C : (inDxb && !m.isNight ? 0xC8D6E5 : m.fog));
    scene.fog = new THREE.FogExp2(fogHex, (inDxb ? 0.00058 : 0.0025) + w.fogAdd);
    sunLight.color.setHex(m.sunCol);
    sunLight.intensity = m.sunInt * (w.rainRate > 0 ? 0.65 : 1.0);
    hemiLight.color.setHex(m.hemiSky);
    hemiLight.groundColor.setHex(m.hemiGnd);
    hemiLight.intensity = m.hemiInt;

    const topCol = w.isSandstorm ? '#7C4D1E' : (w.rainRate > 0.8 ? '#0F172A' : m.skyTop);
    const botCol = w.isSandstorm ? '#D9A05B' : (w.rainRate > 0.8 ? '#334155' : m.skyBot);
    if (K.Cinematic && K.Cinematic.syncSkyAndGrading) {
      K.Cinematic.syncSkyAndGrading(m, w, inDxb);
    }
    if (K.Perf && renderer && scene) {
      K.Perf.buildProceduralEnvMap(renderer, scene, topCol, botCol, m.isNight ? '#38BDF8' : '#E29B47');
    }

    const tl = document.getElementById('time-label');
    if (tl) tl.textContent = m.name;
    document.getElementById('phone-clock').textContent = m.clock;
    document.querySelector('#btn-time-toggle i').className = `bi ${m.icon}`;
  }

  let _bustedEl = null, _wastedEl = null, _uwOverlayEl = null;
  function clearHeldInputs() {
    for (const k in keys) keys[k] = false;
    if (K.UI && K.UI.touchInput) {
      K.UI.touchInput.gas = false; K.UI.touchInput.brake = false;
      K.UI.touchInput.steerLeft = false; K.UI.touchInput.steerRight = false;
      K.UI.touchInput.steerAnalog = 0; K.UI.touchInput.drift = false;
      K.UI.touchInput.nitro = false; K.UI.touchInput.fire = false;
      K.UI.touchInput.jump = false; K.UI.touchInput.flyDown = false;
      K.UI.touchInput.joyX = 0; K.UI.touchInput.joyY = 0;
    }
  }

  function isInputBlocked() {
    if (K.Preloader && K.Preloader.active) return true;
    if (K.Combat && K.Combat.recoveringOnBed) return true;
    if (K.World && K.World.isFlyingTransition) return true;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (!_bustedEl) _bustedEl = document.getElementById('busted-overlay');
    if (!_wastedEl) _wastedEl = document.getElementById('wasted-overlay');
    if (_bustedEl && !_bustedEl.classList.contains('d-none')) return true;
    if (_wastedEl && !_wastedEl.classList.contains('d-none')) return true;
    if (K.Perf && typeof K.Perf._bsModalCount === 'number') return K.Perf._bsModalCount > 0;
    return document.querySelectorAll('.modal.show').length > 0;
  }

  function setupInputListeners() {
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (K.Perf) {
        const p = K.Perf.getProfile();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, p.maxDpr) * (K.Perf.dprScale || 1));
      }
      if (K.Cinematic && K.Cinematic.resize) K.Cinematic.resize();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => setTimeout(onResize, 180));
    // Clear held keys/touch pedals on window blur, tab switch, or Bootstrap modal open (prevents stuck-gas flow bug!)
    window.addEventListener('blur', clearHeldInputs);
    document.addEventListener('shown.bs.modal', clearHeldInputs);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearHeldInputs();
      else if (clock) clock.getDelta();
    });

    window.addEventListener('keydown', (e) => {
      if (isInputBlocked()) return;
      keys[e.code] = true;

      if (e.code === 'KeyE') {
        K.UI.handleBoardOrExitKey();
      } else if (e.code === 'KeyT') {
        K.UI.triggerContextAction();
      } else if (e.code === 'KeyQ' && !K.Player.currentVehicle) {
        if (K.Weapons && K.Weapons.isGunEquipped()) {
          K.Weapons.triggerFire(cameraYaw, cameraPitch);
        } else if (K.Player.punchNearestLocal(cameraYaw, cameraPitch)) {
          K.UI.showToast('Impact! KTR Patrol alerted!');
        }
      } else if (e.code === 'Digit1') {
        K.Combat.setGadget('fists');
      } else if (e.code === 'Digit2') {
        K.Combat.setGadget('bat');
      } else if (e.code === 'Digit3') {
        if (K.Weapons) K.Weapons.equip('pistol');
      } else if (e.code === 'Digit4') {
        if (K.Weapons) K.Weapons.equip('deagle');
      } else if (e.code === 'Digit5') {
        if (K.Weapons) K.Weapons.equip('shotgun');
      } else if (e.code === 'Digit6') {
        if (K.Weapons) K.Weapons.equip('smg');
      } else if (e.code === 'Digit7') {
        if (K.Weapons) K.Weapons.equip('m4a1');
      } else if (e.code === 'Digit8') {
        if (K.Weapons) K.Weapons.equip('ak47');
      } else if (e.code === 'Minus') {
        if (K.Weapons) K.Weapons.equip('lmg');
      } else if (e.code === 'Equal') {
        if (K.Weapons) K.Weapons.equip('sniper');
      } else if (e.code === 'BracketLeft') {
        if (K.Weapons) K.Weapons.cycleWeapon(-1);
      } else if (e.code === 'BracketRight') {
        if (K.Weapons) K.Weapons.cycleWeapon(1);
      } else if (e.code === 'KeyX') {
        K.Combat.throwFirecracker();
      } else if (e.code === 'KeyC') {
        K.Combat.toggleDrone();
      } else if (e.code === 'KeyZ') {
        K.Superheroes.useSuperpower();
      } else if (e.code === 'KeyB') {
        if (K.UI && K.UI.toggleComicChat) K.UI.toggleComicChat();
      } else if (e.code === 'KeyK') {
        if (K.Player.currentVehicle && K.Customs && K.Customs.triggerHydraulicBounce()) {
          // Hydraulic lowrider hop while driving!
        } else {
          K.Superheroes.cycleHero();
        }
      } else if (e.code === 'KeyN') {
        K.Anime.triggerTransform();
      } else if (e.code === 'KeyH' && K.Player.currentVehicle) {
        const cv = K.Player.currentVehicle;
        K.AudioFX.horn(cv.type, cv._customHorn || (K.Customs && K.Customs.activeHornId));
        K.Map.scatterPigeons(K.Player.position, 18);
        const ryH = K.Player.currentVehicle.rotationY;
        const hFwd = new THREE.Vector3(Math.sin(ryH), 0, Math.cos(ryH));
        if (K.Crowds) K.Crowds.reactToHorn(K.Player.position, hFwd, 18);
        if (K.Traffic && K.Traffic.reactToPlayerHorn) K.Traffic.reactToPlayerHorn(K.Player.position, hFwd);
      } else if (e.code === 'KeyL' && K.Player.currentVehicle) {
        const on = K.Player.toggleHeadlights();
        K.UI.showToast(on ? 'Headlights ON' : 'Headlights OFF');
      } else if (e.code === 'KeyU') {
        K.Weather.cycle();
      } else if (e.code === 'KeyO') {
        K.Flood.cyclePreset();
      } else if (e.code === 'KeyJ') {
        K.Flood.summonWatercraft('Jet Ski');
      } else if (e.code === 'KeyY') {
        K.Flood.summonWatercraft('Speedboat');
      } else if (e.code === 'KeyI') {
        if (K.World && K.World.isDubai() && K.Dubai) K.Dubai.cycleBurjLED();
        else if (K.Zyrac && K.Zyrac.isInsideStudio(K.Player.position)) {
          K.Zyrac.cycleBigDisplay();
          K.UI.showToast('Switched ZYRAC Big Studio Display to next built project!');
        } else K.Riverfront.cycleLEDMode();
      } else if (e.code === 'KeyR') {
        if (K.Weapons && K.Weapons.isGunEquipped() && !K.Player.currentVehicle) {
          K.Weapons.startReload();
        } else {
          const on = K.AudioFX.toggleRadio();
          const stName = K.AudioFX.getRadioStationName ? K.AudioFX.getRadioStationName() : (on ? 'Radio On' : 'Radio Off');
          document.getElementById('radio-label').textContent = stName;
          const mRad = document.getElementById('m-radio-label');
          if (mRad) mRad.textContent = on ? stName.split(' ')[0] : 'Radio';
          K.UI.showToast(on ? `Radio Tuned: ${stName}` : 'Radio OFF');
        }

      } else if (e.code === 'KeyG') {
        K.UI.toggleStreetView();
      } else if (e.code === 'KeyM') {
        K.UI.renderFullMap(); if (K.UI.mapModal) K.UI.mapModal.show();
      } else if (e.code === 'KeyV') {
        K.UI.togglePhotoMode();
      } else if (e.code === 'Digit0') {
        K.Cheats.clearPoliceNow();
      } else if (e.code === 'Digit9') {
        K.Cheats.setNeverWanted(!K.Cheats.neverWanted);
      } else if (e.code === 'Slash' || e.code === 'Backquote') {
        e.preventDefault(); K.Cheats.toggleCheatPrompt(true);
      } else if (e.code === 'Tab') {
        e.preventDefault(); K.UI.togglePhone();
      }
      if (K.Cheats && !e.ctrlKey && !e.altKey && !e.metaKey) {
        K.Cheats.onKeyChar(e.key);
      }
    });

    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    const dom = renderer.domElement;
    let downPt = { x: 0, y: 0, t: 0 };
    dom.addEventListener('mousedown', (e) => {
      isDragging = true;
      prevMouse = { x: e.clientX, y: e.clientY };
      downPt = { x: e.clientX, y: e.clientY, t: performance.now() };
    });
    window.addEventListener('mouseup', (e) => {
      if (isDragging && e.button === 0 && !isInputBlocked() && !K.Player.currentVehicle && !(K.UI && K.UI.streetViewMode) && K.Weapons && K.Weapons.isGunEquipped()) {
        const moved = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
        if (moved < 6 && (performance.now() - downPt.t) < 280) {
          K.Weapons.triggerFire(cameraYaw, cameraPitch);
        }
      }
      isDragging = false;
    });
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x, dy = e.clientY - prevMouse.y;
      prevMouse = { x: e.clientX, y: e.clientY };
      K.Main.orbitCamera(dx, dy, 0.0055, 0.0045);
    });
    dom.addEventListener('wheel', (e) => K.Main.zoomCamera(e.deltaY * 0.008), { passive: true });

    // iOS Safari & Mobile WebAudio Auto-Resume on Any User Gesture (Recovers cleanly after lock/tab switch!)
    const resumeAudioOnGesture = () => {
      try {
        if (K.AudioFX && !K.AudioFX.muted) {
          const c = K.AudioFX.ensure();
          if (c && c.state === 'suspended') c.resume();
        }
      } catch (_) {}
    };
    window.addEventListener('touchstart', resumeAudioOnGesture, { passive: true });
    window.addEventListener('pointerdown', resumeAudioOnGesture, { passive: true });
    window.addEventListener('keydown', resumeAudioOnGesture, { passive: true });
  }

  async function initEngine() {
    const pre = K.Preloader;
    const runStage = (id, title, sub, fn) => (pre && pre.runStageTask ? pre.runStageTask(id, title, sub, fn) : Promise.resolve().then(fn));
    if (pre) {
      pre.init();
      // Real Async Asset Preloader: Images, Web Fonts, Audio PCM Buffers & Offscreen Canvas PBR Maps!
      await pre.preloadAssets(7);
    }

    let ahmedabadRoot, dubaiRoot, profile;
    // STAGE 1: Core WebGL Renderer, Procedural Atmospheric Sky & Cinematic Post Pipeline
    await runStage('world:renderer', 'Initializing WebGL...', 'Configuring PBR renderer, soft shadows & atmospheric sky', () => {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.65, 1150);
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, K.IS_MOBILE ? 1.65 : 2.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputEncoding = THREE.sRGBEncoding;
    document.getElementById('game-container').appendChild(renderer.domElement);
    let contextLost = false;
    renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      contextLost = true;
    }, false);
    renderer.domElement.addEventListener('webglcontextrestored', () => {
      contextLost = false;
      try { renderer.compile(scene, camera); } catch (_) {}
      if (K.UI) K.UI.showToast('Graphics context restored cleanly!');
    }, false);

    skyMesh = (K.Cinematic && K.Cinematic.buildSkyDome)
      ? K.Cinematic.buildSkyDome(scene)
      : new THREE.Mesh(new THREE.SphereGeometry(1350, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide }));
    if (!skyMesh.parent) scene.add(skyMesh);

    hemiLight = new THREE.HemisphereLight(0xF59E6C, 0x22201E, 0.78);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xFFB074, 1.52);
    sunLight.castShadow = true;
    const shRes = K.IS_MOBILE ? 1024 : 2048;
    sunLight.shadow.mapSize.width = shRes; sunLight.shadow.mapSize.height = shRes;
    sunLight.shadow.camera.near = 10; sunLight.shadow.camera.far = K.IS_MOBILE ? 185 : 240;
    const d = K.IS_MOBILE ? 46 : 74;
    sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d; sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.00035;
    sunLight.shadow.normalBias = 0.045;
    sunLight.shadow.radius = 3.5;
    scene.add(sunLight); scene.add(sunLight.target);

    if (K.Cinematic && K.Cinematic.init) K.Cinematic.init(renderer, scene, camera, sunLight);

    ahmedabadRoot = new THREE.Group();
    dubaiRoot = new THREE.Group();
    dubaiRoot.visible = false;
    scene.add(ahmedabadRoot, dubaiRoot);

    profile = K.UI.loadSave();
    if (K.Perf) K.Perf.init(renderer, scene, sunLight, profile.perfMode, camera);
    if (pre && K.Perf) pre.syncPerfPills(K.Perf.mode);
    if (K.World) K.World.init(scene, ahmedabadRoot, dubaiRoot, profile);
    K.Physics.init(scene);
    if (K.RoadGraph) K.RoadGraph.init(K.KALUPUR_ROADS, 'ahmedabad', 'LHD');
    });

    // STAGE 2: Real Kalupur Old City Architecture, PBR Roads, Wet Reflections & Signals
    await runStage('world:kalupur', 'Building Kalupur Old City...', 'Raising Kalupur Tower, Attarwala Chamber, Darwaza & wet road reflections', () => {
    K.Map.build(ahmedabadRoot);
    if (K.Map.waypointGroup) scene.add(K.Map.waypointGroup);
    K.Businesses.init(ahmedabadRoot, profile);
    K.Combat.init(scene, profile);
    K.Weather.init(scene);
    K.Flood.init(ahmedabadRoot);
    K.PoliceSystem.init(scene);
    K.Cheats.init(profile);

    });

    // STAGE 3: Sabarmati Riverfront, Atal Bridge, Metro & Kankaria Lake
    await runStage('world:riverfront', 'Building Riverfront & Metro...', 'Constructing Atal Bridge glass deck, Blue Line Metro & Kankaria Lake', () => {
    if (K.Luxury) K.Luxury.initProfile(profile);
    if (K.Customs) K.Customs.initProfile(profile);
    if (K.Races) K.Races.initProfile(profile);
    if (K.Heists) K.Heists.initProfile(profile);
    if (K.Gameplay) K.Gameplay.initProfile(profile);
    const spawn = K.SPAWN_POINTS[profile.home] || K.SPAWN_POINTS['Kalupur Tower'];
    K.Player.position.set(spawn.x, 0, spawn.z);
    K.Player.init(scene, profile);
    K.Riverfront.build(ahmedabadRoot);
    K.Metro.build(ahmedabadRoot);
    K.Kankaria.build(ahmedabadRoot);

    });

    // STAGE 4: ZYRAC HQ Studio Interior, Sameer Trading, Hospitals & Fleet
    await runStage('world:interiors', 'Building Studios & Interiors...', 'Loading ZYRAC HQ, Sameer Trading POS, FM/MF Hospital & fleet', () => {
    K.Zyrac.build(ahmedabadRoot);
    K.Zyrac.initProfile(profile);
    if (K.SameerTrading) {
      K.SameerTrading.initProfile(profile);
      K.SameerTrading.build(ahmedabadRoot);
    }
    if (K.MFClinic) K.MFClinic.build(ahmedabadRoot);
    if (K.Luxury) K.Luxury.buildAhmedabad(ahmedabadRoot);
    if (K.Heists) K.Heists.buildCityTurfRings('ahmedabad', ahmedabadRoot);
    if (K.Gameplay) K.Gameplay.buildCityCollectibles('ahmedabad', ahmedabadRoot);
    if (K.Weapons) {
      K.Weapons.init(scene, ahmedabadRoot, profile);
      if (K.Player.rig) K.Weapons.attachModelsToRig(K.Player.rig);
    }
    K.Aviation.init(scene);

    });

    // STAGE 5: Populating Citizens, Locals, Superheroes & Salman Khan Cameo
    await runStage('world:citizens', 'Spawning Crowds & Heroes...', 'Populating Kalupur locals, patrols, superheroes & cameos', () => {
    K.Anime.init(scene);
    K.Superheroes.init(scene, profile, ahmedabadRoot);
    K.NPCs.init(ahmedabadRoot, profile.friendships);
    if (K.Crowds) K.Crowds.init(ahmedabadRoot);

    });

    // STAGE 6: Dispatching Traffic, Story Missions, Street View & UI + Static Matrix Freeze
    await runStage('world:systems', 'Configuring Traffic & UI...', 'Dispatching vehicles, missions, radar cache & GPU matrix optimization', () => {
    K.Traffic.init(ahmedabadRoot);
    K.Missions.init(profile);
    K.Multiplayer.init(scene);
    K.StreetView.init(scene, camera, renderer.domElement);
    K.UI.init(profile, scene, renderer.domElement);

    applyTimeMode();
    setupInputListeners();

    // Zero-Removal GPU Turbo Pass (Shadow Pruning + Mobile Matte Lambert + Static Matrix Freeze!)
    if (K.Perf) {
      if (K.Perf.optimizeSceneShadows) K.Perf.optimizeSceneShadows(ahmedabadRoot);
      if (K.Perf.optimizeMaterialsForMobile) K.Perf.optimizeMaterialsForMobile(ahmedabadRoot);
      if (K.Perf.freezeStaticMatrices) {
        const dynAmd = [];
        (K.Player.vehicles || []).forEach((v) => dynAmd.push(v.mesh));
        (K.Traffic.vehicles || []).forEach((v) => dynAmd.push(v.mesh));
        (K.NPCs.list || []).forEach((n) => dynAmd.push(n.rig && n.rig.root));
        (K.NPCs.ambientList || []).forEach((a) => dynAmd.push(a.rig && a.rig.root));
        if (K.Crowds) (K.Crowds.citizens || []).forEach((c) => dynAmd.push(c.rig && c.rig.root));
        if (K.Superheroes) (K.Superheroes.worldHeroes || []).forEach((w) => dynAmd.push(w.rig && w.rig.root));
        if (K.Map) {
          if (K.Map.trainObj) { dynAmd.push(K.Map.trainObj.mesh); (K.Map.trainObj.coaches || []).forEach((c) => dynAmd.push(c)); }
          (K.Map.pigeons || []).forEach((p) => dynAmd.push(p.mesh));
          (K.Map.dogs || []).forEach((d) => dynAmd.push(d.mesh));
          (K.Map.clockHands || []).forEach((ch) => { dynAmd.push(ch.minPivot, ch.hrPivot); });
          (K.Map.minarets || []).forEach((mn) => dynAmd.push(mn.pivot));
          dynAmd.push(K.Map.templeFlag, K.Map.waypointGroup);
        }
        if (K.Riverfront) {
          dynAmd.push(K.Riverfront.riverMesh, K.Riverfront.cruiseBoat && K.Riverfront.cruiseBoat.mesh);
          (K.Riverfront.kites || []).forEach((k) => dynAmd.push(k.mesh));
          (K.Riverfront.lanterns || []).forEach((lt) => dynAmd.push(lt.mesh));
        }
        if (K.Flood) dynAmd.push(K.Flood.waterMesh);
        if (K.Metro) {
          if (K.Metro.metroTrain) dynAmd.push(K.Metro.metroTrain.mesh);
          (K.Metro.escalatorSteps || []).forEach((es) => dynAmd.push(es.mesh));
          (K.Metro.turnstileFlaps || []).forEach((tf) => dynAmd.push(tf.pivot));
        }
        if (K.Kankaria && K.Kankaria.atalTrain) dynAmd.push(K.Kankaria.atalTrain.mesh);
        if (K.Zyrac) {
          dynAmd.push(
            K.Zyrac.rotEmblem, K.Zyrac.doorLeft, K.Zyrac.doorRight, K.Zyrac.holoRing, K.Zyrac.hqRing,
            K.Zyrac.bigDisplayMesh,
            K.Zyrac.airship && K.Zyrac.airship.group,
            K.Zyrac.riverYacht && K.Zyrac.riverYacht.group,
            K.Zyrac.walkinClient && K.Zyrac.walkinClient.rig && K.Zyrac.walkinClient.rig.root
          );
          (K.Zyrac.devs || []).forEach((dv) => dynAmd.push(dv.rig && dv.rig.root));
          (K.Zyrac.deliveryDrones || []).forEach((dr) => dynAmd.push(dr.group));
        }
        if (K.SameerTrading) {
          dynAmd.push(K.SameerTrading.buyRing, K.SameerTrading.ownerRig && K.SameerTrading.ownerRig.root);
          (K.SameerTrading.aisleRings || []).forEach((ar) => dynAmd.push(ar));
          (K.SameerTrading.shoppers || []).forEach((s) => dynAmd.push(s.rig && s.rig.root));
        }
        if (K.MFClinic) {
          dynAmd.push(K.MFClinic.consultRing, K.MFClinic.roofBeacon, K.MFClinic.doctor && K.MFClinic.doctor.rig.root, K.MFClinic.compounder && K.MFClinic.compounder.rig.root, K.MFClinic.ambulance && K.MFClinic.ambulance.mesh);
          (K.MFClinic.clinicProps || []).forEach((pr) => dynAmd.push(pr.mesh));
        }
        if (K.Luxury && K.Luxury.amdTurntables) K.Luxury.amdTurntables.forEach((tt) => dynAmd.push(tt.pivot));
        if (K.Weapons) (K.Weapons.pickups || []).forEach((pk) => dynAmd.push(pk.group));
        if (K.Combat) (K.Combat.destructibles || []).forEach((d) => dynAmd.push(d.mesh));
        if (K.Physics) (K.Physics.props || []).forEach((pr) => dynAmd.push(pr.mesh));
        if (K.Gameplay) K.Gameplay.getDynamicCollectibleMeshes('ahmedabad').forEach((m) => dynAmd.push(m));
        K.Perf.freezeStaticMatrices(ahmedabadRoot, dynAmd);
      }
    }

    });

    // Pre-allocated scratch buffers eliminate per-frame GC stutters on mobile!
    const _allVehicles = [];
    const _allHumans = [];
    const _camTarget = new THREE.Vector3();
    const _camLookSmooth = new THREE.Vector3();
    const _camGoal = new THREE.Vector3();
    let _camSnapNext = false;

    // STAGE 7: Pre-compile WebGL & Cinematic Shaders + Warm 2 Real Frames Behind Overlay (Zero Flicker!)
    await runStage('world:shaders', 'Initializing shaders...', 'Compiling PBR, planar reflection & film-grade shaders + warming viewport', () => {
      const initTarget = K.Player.position.clone().add(new THREE.Vector3(0, 1.55, 0));
      camera.position.set(
        initTarget.x + Math.sin(cameraYaw) * Math.cos(cameraPitch) * cameraDist,
        initTarget.y + Math.sin(cameraPitch) * cameraDist,
        initTarget.z + Math.cos(cameraYaw) * Math.cos(cameraPitch) * cameraDist
      );
      _camLookSmooth.copy(initTarget);
      camera.lookAt(_camLookSmooth);
      skyMesh.position.copy(K.Player.position);
      sunLight.position.copy(K.Player.position).add(K.TIME_MODES[timeIndex].sunOff);
      sunLight.target.position.copy(K.Player.position);
      if (K.Player.syncTransforms) K.Player.syncTransforms(0, K.TIME_MODES[timeIndex].isNight);
      if (K.Traffic.syncTransforms) K.Traffic.syncTransforms();
      try { renderer.compile(scene, camera); } catch (_) {}
      if (K.Cinematic && K.Cinematic.renderFrame) {
        K.Cinematic.renderFrame(0.016, initTarget);
        K.Cinematic.renderFrame(0.032, initTarget);
      } else {
        renderer.render(scene, camera);
      }
      if (K.UI) {
        K.UI.updateHUD();
        K.UI.renderMinimap();
      }
    });

    const clock = new THREE.Clock();
    let worldStarted = !pre;
    if (pre) {
      pre.markReady(() => {
        worldStarted = true;
        clock.getDelta();
        K.UI.showToast('Welcome to Kalupur Theft Rixa — Ahmedabad & Mega-Dubai Live!');
        if (K.UI && K.UI.showMobileOnboardingIfNeeded) K.UI.showMobileOnboardingIfNeeded();
      });
    }
    const _playerHuman = { pos: K.Player.position, vel: K.Player.vel, r: K.Player.r, isPlayer: true, inVehicle: false, knockdownTimer: 0 };
    const pushArr = (dst, src) => { if (!src) return; for (let k = 0; k < src.length; k++) dst.push(src[k]); };

    function animate(nowMs) {
      requestAnimationFrame(animate);
      if (!worldStarted || contextLost) return;
      if (K.Perf && !K.Perf.shouldRenderFrame(nowMs || performance.now())) return;
      const dt = Math.min(clock.getDelta(), 0.04);
      const t = clock.elapsedTime;
      const playerActive = K.Player.isMoving || isDragging || !K.Player.isGrounded || (K.Combat && K.Combat.droneActive);
      const ticks = K.Perf ? K.Perf.tickThrottles(dt, playerActive) : { minimap: true, hud: true, water: true };
      const mode = K.TIME_MODES[timeIndex];
      const isNight = mode.isNight;
      const inDubai = !!(K.World && K.World.isDubai());

      _allVehicles.length = 0;
      const curCity = inDubai ? 'dubai' : 'ahmedabad';
      for (let i = 0; i < K.Player.vehicles.length; i++) {
        const pv = K.Player.vehicles[i];
        if ((pv.city || 'ahmedabad') === curCity) _allVehicles.push(pv);
      }
      pushArr(_allVehicles, K.Traffic.vehicles);
      pushArr(_allVehicles, K.PoliceSystem.cruisers);
      if (K.Races && K.Races.active) pushArr(_allVehicles, K.Races.aiRacers);
      if (!inDubai && K.MFClinic && K.MFClinic.ambulance) _allVehicles.push(K.MFClinic.ambulance);
      if (inDubai && K.DubaiHospital && K.DubaiHospital.ambulance) _allVehicles.push(K.DubaiHospital.ambulance);
      const allVehicles = _allVehicles;

      _playerHuman.inVehicle = K.Player.inVehicle;
      _allHumans.length = 0;
      _allHumans.push(_playerHuman);
      pushArr(_allHumans, K.PoliceSystem && K.PoliceSystem.officers);
      if (inDubai) {
        pushArr(_allHumans, K.Dubai && K.Dubai.citizens);
        if (K.DubaiHospital && K.DubaiHospital.getStaffList) pushArr(_allHumans, K.DubaiHospital.getStaffList());
      } else {
        pushArr(_allHumans, K.NPCs.list);
        pushArr(_allHumans, K.NPCs.ambientList);
        pushArr(_allHumans, K.Crowds && K.Crowds.citizens);
        pushArr(_allHumans, K.SameerTrading && K.SameerTrading.shoppers);
        if (K.MFClinic && K.MFClinic.getStaffList) pushArr(_allHumans, K.MFClinic.getStaffList());
      }
      if (K.Heists) pushArr(_allHumans, K.Heists.getHostiles());
      if (K.Gameplay) pushArr(_allHumans, K.Gameplay.getStreetEventHostiles());
      const allHumans = _allHumans;

      if (K.Combat && K.Combat.recoveringOnBed) K.Combat.updateBedRecovery(dt, t);
      if (!isInputBlocked() && !(K.World && K.World.isFlyingTransition)) {
        K.Player.update(dt, keys, cameraYaw, K.UI.touchInput);
        K.Combat.update(dt, t, keys, cameraYaw, K.UI.touchInput);
        if (K.Weapons) K.Weapons.update(dt, t, keys, cameraYaw, K.UI.touchInput, cameraPitch);
        K.Superheroes.update(dt, t, keys, cameraYaw, K.UI.touchInput);
        K.Anime.update(dt, t);
      }
      K.Traffic.update(dt, allVehicles, allHumans);
      K.PoliceSystem.update(dt, t);
      K.Missions.update(dt);
      K.Businesses.update(dt, t, isNight, mode.name);
      try {
        if (K.Luxury) K.Luxury.update(dt);
        if (K.Customs) K.Customs.update(dt, t);
        if (K.Races) K.Races.update(dt, t);
        if (K.Heists) K.Heists.update(dt, t);
        if (K.Gameplay) K.Gameplay.update(dt, t);
      } catch (subErr) {
        if (!window._ktrSubErrLogged) { window._ktrSubErrLogged = true; console.error('Subsystem update error:', subErr); }
      }
      K.Multiplayer.update(dt);

      if (inDubai) {
        if (K.Dubai) K.Dubai.update(dt, t, isNight, ticks.water);
      } else {
        K.NPCs.update(dt, t, K.Player);
        if (K.Crowds) K.Crowds.update(dt, t, K.Player, allVehicles, isNight);
      }

      K.Physics.stepSubsteps(dt, allVehicles, allHumans);
      K.Physics.updateEffects(dt);

      K.Player.syncTransforms(t, isNight);
      K.Traffic.syncTransforms();
      K.PoliceSystem.syncTransforms(isNight);
      K.Weather.update(dt, K.Combat.droneActive ? K.Combat.dronePos : K.Player.position);
      K.Flood.update(dt, t, isNight, ticks.water);
      K.Aviation.update(dt, t, isNight);

      if (inDubai) {
        if (K.Map.waypointGroup && K.Map.waypointGroup.visible) K.Map.waypointGroup.rotation.y = t * 1.4;
      } else {
        K.NPCs.syncTransforms();
        K.Map.update(dt, t, isNight);
        K.Riverfront.update(dt, t, isNight, ticks.water);
        K.Metro.update(dt, t);
        K.Kankaria.update(dt, t, isNight);
        K.Zyrac.update(dt, t);
        if (K.SameerTrading) K.SameerTrading.update(dt, t);
        if (K.MFClinic) K.MFClinic.update(dt, t, isNight);
      }

      if ((K.Player.currentVehicle || K.Multiplayer.ridingAsPassenger) && K.Player.isMoving && !isDragging && !(K.Player.currentVehicle && K.Player.currentVehicle.isMetro)) {
        const behind = K.Player.rotationY + Math.PI;
        let diff = behind - cameraYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        cameraYaw += diff * (1 - Math.exp(-3.4 * dt));
      }

      const focusPos = K.Combat.droneActive ? K.Combat.dronePos : K.Player.position;
      sunLight.position.copy(focusPos).add(mode.sunOff);
      sunLight.target.position.copy(focusPos);

      if (K.Combat && K.Combat.recoveringOnBed && K.Combat.bedData) {
        const bp = K.Combat.bedData.worldPos;
        const orb = t * 0.28;
        _camGoal.set(bp.x + 3.2 + Math.sin(orb) * 0.6, bp.y + 1.85, bp.z + 1.8 + Math.cos(orb) * 0.6);
        camera.position.lerp(_camGoal, 1 - Math.exp(-7.5 * dt));
        camera.lookAt(bp.x, bp.y + 0.15, bp.z);
      } else if (K.Combat.droneActive) {
        const dp = K.Combat.dronePos;
        const dist = 5.4;
        const cx = dp.x + Math.sin(cameraYaw) * Math.cos(cameraPitch) * dist;
        const cy = dp.y + Math.sin(cameraPitch) * dist + 1.1;
        const cz = dp.z + Math.cos(cameraYaw) * Math.cos(cameraPitch) * dist;
        _camGoal.set(cx, cy, cz);
        camera.position.lerp(_camGoal, 1 - Math.exp(-14.0 * dt));
        camera.lookAt(dp.x, dp.y - 0.6, dp.z);
      } else {
        const target = _camTarget.copy(K.Player.position);
        target.y += K.Player.currentVehicle ? (K.Player.currentVehicle.isTrain ? 3.2 : 1.35) : 1.55;
        // Over-the-shoulder tactical camera shift when holding a firearm so player torso NEVER blocks center crosshair!
        if (!K.Player.currentVehicle && K.Weapons && K.Weapons.isGunEquipped() && !(K.UI && K.UI.streetViewMode)) {
          const rShiftX = Math.cos(cameraYaw);
          const rShiftZ = -Math.sin(cameraYaw);
          target.x += rShiftX * 0.55;
          target.z += rShiftZ * 0.55;
          target.y += 0.08;
        }
        if (K.Physics.cameraShake > 0.01) {
          target.x += (Math.random() - 0.5) * K.Physics.cameraShake * 0.45;
          target.y += (Math.random() - 0.5) * K.Physics.cameraShake * 0.45;
        }

        if (K.UI.streetViewMode && K.StreetView) {
          K.StreetView.updateCamera(dt, t, camera, cameraYaw, cameraPitch);
        } else {
          const inMetro = K.Metro && K.Metro.isPlayerUnderground();
          const inStudio = (K.Zyrac && K.Zyrac.isInsideStudio(K.Player.position)) || (K.SameerTrading && K.SameerTrading.isInsideShop(K.Player.position)) || (K.MFClinic && K.MFClinic.isInsideClinic(K.Player.position)) || (K.Dubai && K.Dubai.isInsideMuseum && K.Dubai.isInsideMuseum(K.Player.position)) || (K.DubaiHospital && K.DubaiHospital.isInsideHospital(K.Player.position));
          const inRes = K.Luxury ? K.Luxury.isInsideResidence(K.Player.position) : null;
          const inHeli = K.Player.currentVehicle && K.Player.currentVehicle.isHelicopter;
          const inSkydive = K.Aviation && K.Aviation.skydiving;
          let dist = cameraDist;
          if (inMetro) dist = Math.min(cameraDist, K.Player.currentVehicle ? 11.5 : 5.4);
          else if (inStudio) dist = Math.min(cameraDist, 5.2);
          else if (inRes) dist = Math.min(cameraDist, 5.8);
          else if (inHeli) dist = Math.max(cameraDist, 15.5);
          else if (inSkydive) dist = Math.max(cameraDist, 11.5);
          else if (K.Player.currentVehicle && K.Player.currentVehicle.isTrain) dist = Math.max(cameraDist, 18);

          const effPitch = (inMetro || inStudio || inRes) ? Math.min(cameraPitch, 0.26) : cameraPitch;
          const cx = target.x + Math.sin(cameraYaw) * Math.cos(effPitch) * dist;
          let cy = target.y + Math.sin(effPitch) * dist;
          const cz = target.z + Math.cos(cameraYaw) * Math.cos(effPitch) * dist;
          if (inMetro) cy = Math.min(cy, -4.45);
          if (inStudio) cy = Math.min(cy, 4.65);
          if (inRes) cy = Math.max(inRes.floorY + 0.65, Math.min(cy, inRes.ceilY - 0.55));
          // Prevent camera from dipping below ground/deck when tilting UP to admire the top of Burj Khalifa!
          const camFloor = K.Riverfront ? K.Riverfront.getGroundInfo(cx, cz, target.y).y : 0;
          if (!inMetro && !inHeli && !inSkydive) {
            cy = Math.max(cy, Math.max(camFloor + 0.55, target.y - 1.05));
          }
          _camGoal.set(cx, cy, cz);
          if (_camSnapNext || camera.position.distanceToSquared(_camGoal) > 1600) {
            camera.position.copy(_camGoal);
            _camLookSmooth.copy(target);
            _camSnapNext = false;
          } else {
            // Frame-rate independent exponential spring damping -> silky-smooth at 60Hz, 90Hz & 120Hz!
            const posAlpha = 1 - Math.exp(-(K.Player.currentVehicle ? 11.5 : 10.0) * dt);
            const lookAlpha = 1 - Math.exp(-16.5 * dt);
            camera.position.lerp(_camGoal, posAlpha);
            _camLookSmooth.lerp(target, lookAlpha);
          }
          camera.lookAt(_camLookSmooth);
          // Dynamic Speed-Sensitive FOV (58° cruising -> up to 69° high-speed/NITRO rush, 0 GPU cost!)
          const spd = K.Player.currentVehicle ? K.Player.speed : 0;
          const nitroBoost = (K.Player.currentVehicle && (keys['ShiftLeft'] || keys['ShiftRight'] || K.UI.touchInput.nitro)) ? 3.5 : 0;
          const targetFov = 58 + Math.min(8.5, Math.max(0, (spd - 8) * 0.28)) + (spd > 10 ? nitroBoost : 0);
          if (Math.abs(camera.fov - targetFov) > 0.08) {
            camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 5.5);
            camera.updateProjectionMatrix();
          }
        }
      }
      skyMesh.position.copy(focusPos);

      if (!_uwOverlayEl) _uwOverlayEl = document.getElementById('underwater-overlay');
      if (_uwOverlayEl && K.Flood) {
        const camWaveY = K.Flood.getWaveHeight(camera.position.x, camera.position.z);
        _uwOverlayEl.classList.toggle('d-none', camWaveY < -50 || camera.position.y > camWaveY + 0.12);
      }
      if (K.UI && K.UI.tickSmoothCash) K.UI.tickSmoothCash(dt);
      if (ticks.hud) K.UI.updateHUD();
      if (ticks.minimap) K.UI.renderMinimap();
      if (K.Perf) K.Perf.scheduleShadowPass(playerActive);
      if (K.Cinematic && K.Cinematic.renderFrame) K.Cinematic.renderFrame(t, focusPos);
      else renderer.render(scene, camera);
    }

    animate();
  }

  K.Main = {
    applyTimeMode,
    isNightOrGolden() {
      const m = K.TIME_MODES[timeIndex];
      return m.isNight || m.name === 'Golden Hour';
    },
    cycleTimeMode() {
      timeIndex = (timeIndex + 1) % K.TIME_MODES.length;
      applyTimeMode();
    },
    setStreetViewCamera(sv) {
      camera.fov = sv ? 68 : 58;
      camera.updateProjectionMatrix();
      cameraPitch = sv ? 0.04 : 0.28;
    },
    orbitCamera(dx, dy, sx, sy) {
      cameraYaw -= dx * sx;
      const sv = K.UI.streetViewMode;
      cameraPitch = Math.max(sv ? -1.15 : -0.88, Math.min(sv ? 1.18 : 0.95, cameraPitch + dy * sy));
    },
    setCameraYaw(yaw) {
      cameraYaw = yaw;
    },
    getCameraYaw() {
      return cameraYaw;
    },
    getCameraPitch() {
      return cameraPitch;
    },
    getCamera() {
      return camera;
    },
    recenterCamera() {
      cameraYaw = K.Player.rotationY + Math.PI;
      cameraPitch = K.UI.streetViewMode ? 0.04 : 0.28;
      _camSnapNext = true;
    },
    snapCamera() {
      _camSnapNext = true;
    },
    zoomCamera(delta) {
      if (K.UI.streetViewMode && K.StreetView) {
        K.StreetView.adjustZoom(-delta * 0.22);
        return;
      }
      cameraDist = Math.max(5.2, Math.min(24, cameraDist + delta));
    },
    downloadSnapshot() {
      if (K.Cinematic && K.Cinematic.renderFrame) K.Cinematic.renderFrame(clock.elapsedTime, K.Player.position);
      else renderer.render(scene, camera);
      const link = document.createElement('a');
      link.download = `kalupur-theft-rixa-${Date.now()}.png`;
      link.href = renderer.domElement.toDataURL('image/png');
      link.click();
      K.UI.showToast('Snapshot saved!');
    }
  };

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initEngine);
  } else {
    initEngine();
  }
})(window.KALUPUR);
