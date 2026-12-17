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
    const w = K.Weather ? K.Weather.getMode() : { fogAdd: 0, rainRate: 0 };
    scene.fog = new THREE.FogExp2(w.rainRate > 0.8 ? 0x1A202C : m.fog, 0.0026 + w.fogAdd);
    sunLight.color.setHex(m.sunCol);
    sunLight.intensity = m.sunInt * (w.rainRate > 0 ? 0.65 : 1.0);
    hemiLight.color.setHex(m.hemiSky);
    hemiLight.groundColor.setHex(m.hemiGnd);
    hemiLight.intensity = m.hemiInt;

    if (skyMesh) {
      skyMesh.material.map = K.Textures.makeCanvasTexture(32, 256, (ctx) => {
        const g = ctx.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, w.rainRate > 0.8 ? '#0F172A' : m.skyTop);
        g.addColorStop(1, w.rainRate > 0.8 ? '#334155' : m.skyBot);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 32, 256);
      });
      skyMesh.material.needsUpdate = true;
    }

    const tl = document.getElementById('time-label');
    if (tl) tl.textContent = m.name;
    document.getElementById('phone-clock').textContent = m.clock;
    document.querySelector('#btn-time-toggle i').className = `bi ${m.icon}`;
  }

  function isInputBlocked() {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (!document.getElementById('busted-overlay').classList.contains('d-none')) return true;
    if (!document.getElementById('wasted-overlay').classList.contains('d-none')) return true;
    return document.querySelectorAll('.modal.show').length > 0;
  }

  function setupInputListeners() {
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => setTimeout(onResize, 180));

    window.addEventListener('keydown', (e) => {
      if (isInputBlocked()) return;
      keys[e.code] = true;

      if (e.code === 'KeyE') {
        K.UI.handleBoardOrExitKey();
      } else if (e.code === 'KeyT') {
        K.UI.triggerContextAction();
      } else if (e.code === 'KeyQ' && !K.Player.currentVehicle) {
        if (K.Player.punchNearestLocal()) K.UI.showToast('Impact! Police alerted!');
      } else if (e.code === 'Digit1') {
        K.Combat.setGadget('fists');
      } else if (e.code === 'Digit2') {
        K.Combat.setGadget('bat');
      } else if (e.code === 'KeyX') {
        K.Combat.throwFirecracker();
      } else if (e.code === 'KeyC') {
        K.Combat.toggleDrone();
      } else if (e.code === 'KeyZ') {
        K.Superheroes.useSuperpower();
      } else if (e.code === 'KeyK') {
        K.Superheroes.cycleHero();
      } else if (e.code === 'KeyN') {
        K.Anime.triggerTransform();
      } else if (e.code === 'KeyH' && K.Player.currentVehicle) {
        K.AudioFX.horn(K.Player.currentVehicle.type);
        K.Map.scatterPigeons(K.Player.position, 18);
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
        K.Riverfront.cycleLEDMode();
      } else if (e.code === 'KeyR') {
        const on = K.AudioFX.toggleRadio();
        document.getElementById('radio-label').textContent = on ? 'Radio On' : 'Radio Off';
        K.UI.showToast(on ? 'Amdavad Street Radio ON' : 'Radio OFF');
      } else if (e.code === 'KeyP') {
        K.Cat.pet(); K.UI.showToast(`${K.UI.profile.catName} purred!`);
      } else if (e.code === 'KeyF') {
        K.Cat.feed(); K.UI.showToast(`Fed ${K.UI.profile.catName}!`);
      } else if (e.code === 'KeyB') {
        K.Cat.throwBall(K.Player);
      } else if (e.code === 'KeyG') {
        K.UI.toggleStreetView();
      } else if (e.code === 'KeyM') {
        K.UI.renderFullMap(); if (K.UI.mapModal) K.UI.mapModal.show();
      } else if (e.code === 'KeyV') {
        K.UI.togglePhotoMode();
      } else if (e.code === 'Tab') {
        e.preventDefault(); K.UI.togglePhone();
      }
    });

    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', (e) => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY }; });
    window.addEventListener('mouseup', () => { isDragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x, dy = e.clientY - prevMouse.y;
      prevMouse = { x: e.clientX, y: e.clientY };
      K.Main.orbitCamera(dx, dy, 0.0055, 0.0045);
    });
    dom.addEventListener('wheel', (e) => K.Main.zoomCamera(e.deltaY * 0.008), { passive: true });
  }

  function initEngine() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 820);
    renderer = new THREE.WebGLRenderer({ antialias: !K.IS_MOBILE, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, K.IS_MOBILE ? 1.6 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputEncoding = THREE.sRGBEncoding;
    document.getElementById('game-container').appendChild(renderer.domElement);

    skyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(520, 20, 14),
      new THREE.MeshBasicMaterial({ side: THREE.BackSide })
    );
    scene.add(skyMesh);

    hemiLight = new THREE.HemisphereLight(0xF59E6C, 0x22201E, 0.72);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xFFB074, 1.45);
    sunLight.castShadow = true;
    const shRes = K.IS_MOBILE ? 1024 : 2048;
    sunLight.shadow.mapSize.width = shRes; sunLight.shadow.mapSize.height = shRes;
    sunLight.shadow.camera.near = 10; sunLight.shadow.camera.far = 230;
    const d = K.IS_MOBILE ? 60 : 78;
    sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d; sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight); scene.add(sunLight.target);

    const profile = K.UI.loadSave();
    K.Physics.init(scene);
    K.Map.build(scene);
    K.Businesses.init(scene, profile);
    K.Combat.init(scene, profile);
    K.Weather.init(scene);
    K.Flood.init(scene);
    K.PoliceSystem.init(scene);

    const spawn = K.SPAWN_POINTS[profile.home] || K.SPAWN_POINTS['Kalupur Tower'];
    K.Player.position.set(spawn.x, 0, spawn.z);
    K.Player.init(scene, profile);
    K.Riverfront.build(scene);
    K.Anime.init(scene);
    K.Superheroes.init(scene, profile);
    K.Cat.position.set(spawn.x + 1.4, 0, spawn.z + 1.1);
    K.Cat.init(scene, profile);
    K.NPCs.init(scene, profile.friendships);
    K.Traffic.init(scene);
    K.Missions.init(profile);
    K.Multiplayer.init(scene);
    K.StreetView.init(scene, camera, renderer.domElement);
    K.UI.init(profile, scene, renderer.domElement);

    applyTimeMode();
    setupInputListeners();

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const mode = K.TIME_MODES[timeIndex];
      const isNight = mode.isNight;

      const allVehicles = K.Player.vehicles.concat(K.Traffic.vehicles).concat(K.PoliceSystem.cruisers);
      const playerHuman = {
        pos: K.Player.position, vel: K.Player.vel, r: K.Player.r,
        isPlayer: true, inVehicle: K.Player.inVehicle, knockdownTimer: 0
      };
      const allHumans = [playerHuman].concat(K.NPCs.list).concat(K.NPCs.ambientList);

      if (!isInputBlocked()) {
        K.Player.update(dt, keys, cameraYaw, K.UI.touchInput);
        K.Combat.update(dt, t, keys, cameraYaw, K.UI.touchInput);
        K.Superheroes.update(dt, t, keys, cameraYaw, K.UI.touchInput);
        K.Anime.update(dt, t);
      }
      K.Traffic.update(dt, allVehicles, allHumans);
      K.PoliceSystem.update(dt, t);
      K.NPCs.update(dt, t, K.Player);
      K.Cat.update(dt, t, K.Player);
      K.Missions.update(dt);
      K.Businesses.update(dt, t, isNight, mode.name);
      K.Multiplayer.update(dt);

      K.Physics.stepSubsteps(dt, allVehicles, allHumans, K.Cat);
      K.Physics.updateEffects(dt);

      K.Player.syncTransforms(t, isNight);
      K.Traffic.syncTransforms();
      K.PoliceSystem.syncTransforms(isNight);
      K.NPCs.syncTransforms();
      K.Map.update(dt, t, isNight);
      K.Weather.update(dt, K.Combat.droneActive ? K.Combat.dronePos : K.Player.position);
      K.Flood.update(dt, t, isNight);
      K.Riverfront.update(dt, t, isNight);

      if ((K.Player.currentVehicle || K.Multiplayer.ridingAsPassenger) && K.Player.isMoving && !isDragging && !(K.Player.currentVehicle && K.Player.currentVehicle.isTrain)) {
        const behind = K.Player.rotationY + Math.PI;
        let diff = behind - cameraYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        cameraYaw += diff * Math.min(1, dt * 3.0);
      }

      const focusPos = K.Combat.droneActive ? K.Combat.dronePos : K.Player.position;
      sunLight.position.copy(focusPos).add(mode.sunOff);
      sunLight.target.position.copy(focusPos);

      if (K.Combat.droneActive) {
        const dp = K.Combat.dronePos;
        const dist = 5.4;
        const cx = dp.x + Math.sin(cameraYaw) * Math.cos(cameraPitch) * dist;
        const cy = dp.y + Math.sin(cameraPitch) * dist + 1.1;
        const cz = dp.z + Math.cos(cameraYaw) * Math.cos(cameraPitch) * dist;
        camera.position.lerp(new THREE.Vector3(cx, cy, cz), 0.22);
        camera.lookAt(dp.x, dp.y - 0.6, dp.z);
      } else {
        const target = K.Player.position.clone();
        target.y += K.Player.currentVehicle ? (K.Player.currentVehicle.isTrain ? 3.2 : 1.35) : 1.55;
        if (K.Physics.cameraShake > 0.01) {
          target.x += (Math.random() - 0.5) * K.Physics.cameraShake * 0.45;
          target.y += (Math.random() - 0.5) * K.Physics.cameraShake * 0.45;
        }

        if (K.UI.streetViewMode && K.StreetView) {
          K.StreetView.updateCamera(dt, t, camera, cameraYaw, cameraPitch);
        } else {
          const dist = K.Player.currentVehicle && K.Player.currentVehicle.isTrain ? Math.max(cameraDist, 18) : cameraDist;
          const cx = target.x + Math.sin(cameraYaw) * Math.cos(cameraPitch) * dist;
          const cy = target.y + Math.sin(cameraPitch) * dist;
          const cz = target.z + Math.cos(cameraYaw) * Math.cos(cameraPitch) * dist;
          camera.position.lerp(new THREE.Vector3(cx, cy, cz), 0.16);
          camera.lookAt(target);
        }
      }
      skyMesh.position.copy(focusPos);

      const uwEl = document.getElementById('underwater-overlay');
      if (uwEl && K.Flood) {
        const camWaveY = K.Flood.getWaveHeight(camera.position.x, camera.position.z);
        uwEl.classList.toggle('d-none', camWaveY < -50 || camera.position.y > camWaveY + 0.12);
      }
      K.UI.updateHUD();
      K.UI.renderMinimap();
      renderer.render(scene, camera);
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
      cameraPitch = Math.max(sv ? -1.15 : 0.1, Math.min(sv ? 1.18 : 0.95, cameraPitch + dy * sy));
    },
    setCameraYaw(yaw) {
      cameraYaw = yaw;
    },
    zoomCamera(delta) {
      if (K.UI.streetViewMode && K.StreetView) {
        K.StreetView.adjustZoom(-delta * 0.22);
        return;
      }
      cameraDist = Math.max(5.2, Math.min(24, cameraDist + delta));
    },
    downloadSnapshot() {
      renderer.render(scene, camera);
      const link = document.createElement('a');
      link.download = `kalupur-v8-${Date.now()}.png`;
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
