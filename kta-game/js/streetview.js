window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Iconic Ahmedabad Street View Panorama Spots for Quick Hopping
  const PANORAMA_SPOTS = [
    { name: 'ZYRAC Software HQ (by Faiz)', x: 28, z: -38, yaw: -Math.PI / 2 },
    { name: 'Kalupur Tower Chowk', x: -14, z: -54, yaw: Math.PI },
    { name: 'Atal Bridge Glass Deck', x: -350, z: 22, yaw: Math.PI / 2 },
    { name: 'Sabarmati Riverfront East', x: -252, z: 22, yaw: Math.PI / 2 },
    { name: 'Flower Park & I ♥ AMDAVAD', x: -454, z: 22, yaw: -Math.PI / 2 },
    { name: 'Shree Swaminarayan Mandir', x: -142, z: -58, yaw: Math.PI },
    { name: 'Manek Chowk Night Plaza', x: -44, z: 174, yaw: 0 },
    { name: 'Jhulta Minara (Sidi Bashir)', x: 166, z: 168, yaw: -Math.PI / 2 },
    { name: 'Ahmedabad Jn Platform 1', x: 196, z: 50, yaw: -Math.PI / 2 }
  ];

  // Realistic Per-Vehicle Driver Eye Offsets (local vehicle frame)
  const VEHICLE_EYE_OFFSETS = {
    'Scooter': new THREE.Vector3(0, 1.56, -0.04),
    'Superbike': new THREE.Vector3(0, 1.48, 0.08),
    'KTR Turbo Rixa': new THREE.Vector3(0, 1.52, 0.26),
    'Auto-Rickshaw': new THREE.Vector3(0, 1.52, 0.26),
    'Sports Car': new THREE.Vector3(-0.44, 1.24, -0.02),
    'F1 Car': new THREE.Vector3(0, 0.96, -0.08),
    'Porsche 911': new THREE.Vector3(-0.44, 1.14, -0.04),
    'Lamborghini': new THREE.Vector3(-0.46, 1.06, 0.0),
    'Ferrari': new THREE.Vector3(-0.45, 1.08, -0.02),
    'Bugatti': new THREE.Vector3(-0.46, 1.12, -0.02),
    'McLaren': new THREE.Vector3(-0.44, 1.08, -0.02),
    'Rolls-Royce': new THREE.Vector3(-0.50, 1.66, -0.04),
    'Hypercar': new THREE.Vector3(-0.44, 1.14, 0.02),
    'Police Interceptor': new THREE.Vector3(-0.44, 1.28, -0.02),
    'Mini Tempo': new THREE.Vector3(-0.40, 1.66, 0.96),
    'AMTS Bus': new THREE.Vector3(-0.55, 2.26, 2.75),
    'Riverfront Buggy': new THREE.Vector3(-0.36, 1.58, 0.02),
    'Jet Ski': new THREE.Vector3(0, 1.52, -0.10),
    'Speedboat': new THREE.Vector3(-0.46, 1.56, 0.04),
    'River Cruise': new THREE.Vector3(0, 4.48, 2.85),
    'Express Train': new THREE.Vector3(0, 3.22, 6.2),
    'Helicopter': new THREE.Vector3(-0.44, 2.02, 0.95),
    'Dubai Sky-Taxi': new THREE.Vector3(0, 1.72, 0.55),
    'Go-Kart': new THREE.Vector3(0, 1.12, -0.16),
    'Dubai Taxi': new THREE.Vector3(-0.44, 1.24, -0.02),
    'Luxury SUV': new THREE.Vector3(-0.46, 1.62, -0.05),
    'Desert Buggy': new THREE.Vector3(-0.34, 1.38, -0.06),
    'Dubai Super Patrol': new THREE.Vector3(-0.44, 1.18, 0.0)
  };

  const StreetView = {
    active: false,
    scene: null,
    camera: null,
    zoomLevel: 1.0,       // 1.0x (72 deg FOV) up to 2.6x (28 deg telephoto)
    targetZoom: 1.0,
    spotIndex: 0,

    // Smooth Click/Tap-to-Walk Autopilot in Street View
    moveTarget: null,
    targetRing: null,
    reticleMesh: null,
    chevronGroup: null,
    chevrons: [],

    // Raycasting helpers
    raycaster: new THREE.Raycaster(),
    pointerNDC: new THREE.Vector2(),
    downPos: { x: 0, y: 0, time: 0 },
    smoothEye: new THREE.Vector3(),
    smoothRoll: 0,

    init(scene, camera, domElement) {
      this.scene = scene;
      this.camera = camera;
      this.active = false;
      this.zoomLevel = 1.0;
      this.targetZoom = 1.0;
      this.moveTarget = null;

      this.buildGroundVisuals(scene);
      this.bindPointerNavigation(domElement);
    },

    buildGroundVisuals(scene) {
      // 1. Google Street View Glowing Ground Hover Reticle Disc
      const retGrp = new THREE.Group();
      const outer = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.56, 28),
        new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
      );
      outer.rotation.x = -Math.PI / 2;
      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(0.36, 24),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
      );
      inner.rotation.x = -Math.PI / 2;
      retGrp.add(outer, inner);
      retGrp.visible = false;
      scene.add(retGrp);
      this.reticleMesh = retGrp;

      // 2. Active Click-to-Walk Destination Marker Ring
      const destRing = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.76, 28),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      destRing.rotation.x = -Math.PI / 2;
      destRing.visible = false;
      scene.add(destRing);
      this.targetRing = destRing;

      // 3. Three Translucent 3D Road Navigation Chevrons Ahead of Player
      const cGrp = new THREE.Group();
      const chevShape = new THREE.Shape();
      chevShape.moveTo(0, 0.65);
      chevShape.lineTo(0.72, -0.25);
      chevShape.lineTo(0.45, -0.45);
      chevShape.lineTo(0, 0.14);
      chevShape.lineTo(-0.45, -0.45);
      chevShape.lineTo(-0.72, -0.25);
      chevShape.closePath();

      const chevGeo = new THREE.ShapeGeometry(chevShape);
      chevGeo.rotateX(-Math.PI / 2);

      this.chevrons = [];
      for (let i = 0; i < 3; i++) {
        const m = new THREE.Mesh(
          chevGeo,
          new THREE.MeshBasicMaterial({
            color: 0xE0F2FE,
            transparent: true,
            opacity: 0.55 - i * 0.12,
            side: THREE.DoubleSide,
            depthWrite: false
          })
        );
        cGrp.add(m);
        this.chevrons.push(m);
      }
      cGrp.visible = false;
      scene.add(cGrp);
      this.chevronGroup = cGrp;
    },

    bindPointerNavigation(domElement) {
      if (!domElement) return;

      const projectToGround = (clientX, clientY) => {
        if (!this.camera) return null;
        this.pointerNDC.x = (clientX / window.innerWidth) * 2 - 1;
        this.pointerNDC.y = -(clientY / window.innerHeight) * 2 + 1;
        this.raycaster.setFromCamera(this.pointerNDC, this.camera);
        const ro = this.raycaster.ray.origin;
        const rd = this.raycaster.ray.direction;
        if (rd.y >= -0.04) return null; // Looking up at sky/buildings, not road

        // Iterative ground-height intersection (accurate on Atal Bridge, ramps & lower riverfront!)
        let estY = K.Player.position.y;
        let hitX = ro.x, hitZ = ro.z;
        for (let iter = 0; iter < 3; iter++) {
          const tHit = (estY - ro.y) / rd.y;
          if (tHit <= 1.2 || tHit > 52) return null;
          hitX = ro.x + rd.x * tHit;
          hitZ = ro.z + rd.z * tHit;
          const gi = K.Riverfront ? K.Riverfront.getGroundInfo(hitX, hitZ, K.Player.position.y + 1.0) : { y: 0 };
          estY = gi.y;
        }
        return { x: hitX, y: estY, z: hitZ };
      };

      domElement.addEventListener('pointermove', (e) => {
        if (!this.active || K.Player.currentVehicle || e.pointerType === 'touch') {
          if (this.reticleMesh) this.reticleMesh.visible = false;
          return;
        }
        const pt = projectToGround(e.clientX, e.clientY);
        if (pt) {
          this.reticleMesh.position.set(pt.x, pt.y + 0.16, pt.z);
          this.reticleMesh.visible = true;
        } else {
          this.reticleMesh.visible = false;
        }
      });

      domElement.addEventListener('pointerdown', (e) => {
        if (!this.active) return;
        this.downPos = { x: e.clientX, y: e.clientY, time: performance.now() };
      });

      domElement.addEventListener('pointerup', (e) => {
        if (!this.active || K.Player.currentVehicle || (K.Combat && K.Combat.droneActive)) return;
        const moveDist = Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y);
        const dtMs = performance.now() - this.downPos.time;
        // Clean click / quick tap (not a 360° pan drag!) -> Walk smoothly to that street point!
        if (moveDist < 9 && dtMs < 320) {
          const pt = projectToGround(e.clientX, e.clientY);
          if (pt && K.Physics.pointInPolygon(pt.x, pt.z, K.Physics.activePolygon || K.KALUPUR_POLYGON)) {
            this.moveTarget = new THREE.Vector3(pt.x, pt.y, pt.z);
            this.targetRing.position.set(pt.x, pt.y + 0.17, pt.z);
            this.targetRing.visible = true;
            K.AudioFX.footstep('ground', false, false);
          }
        }
      });
    },

    resetForCitySwitch() {
      this.cancelAutopilot();
      this.spotIndex = 0;
    },

    setActive(on) {
      this.active = !!on;
      this.cancelAutopilot();
      if (this.reticleMesh) this.reticleMesh.visible = false;
      if (this.chevronGroup) this.chevronGroup.visible = this.active && !K.Player.currentVehicle;

      const overlay = document.getElementById('streetview-vignette');
      const compass = document.getElementById('sv-compass-bar');
      if (overlay) overlay.classList.toggle('d-none', !this.active);
      if (compass) compass.classList.toggle('d-none', !this.active);

      if (this.active) {
        this.zoomLevel = 1.0;
        this.targetZoom = 1.0;
        this.smoothEye.copy(K.Player.position).add(new THREE.Vector3(0, 1.68, 0));
        this.updateZoomLabel();
      }
      this.syncHeadVisibility();
    },

    // Prevent camera from EVER clipping into the player's own skull/hair in Street View!
    syncHeadVisibility() {
      if (!K.Player.rig) return;
      const hideHead = this.active && !(K.Combat && K.Combat.droneActive);
      if (K.Player.rig.headGrp) K.Player.rig.headGrp.visible = !hideHead;
      if (K.Player.glbModel) K.Player.glbModel.visible = !hideHead;
    },

    adjustZoom(delta) {
      this.targetZoom = Math.max(1.0, Math.min(2.6, this.targetZoom + delta));
      this.updateZoomLabel();
    },

    updateZoomLabel() {
      const zEl = document.getElementById('sv-zoom-val');
      if (zEl) zEl.textContent = `${this.targetZoom.toFixed(1)}x`;
    },

    jumpPanorama(dir = 1) {
      const dubaiSpots = [
        { name: 'Burj Khalifa Fountain Plaza', x: 46, z: 14, yaw: -Math.PI / 2 },
        { name: 'Sheikh Zayed Rd · Museum of the Future', x: -8, z: -128, yaw: Math.PI / 2 },
        { name: 'Palm Jumeirah Grand Arch', x: -274, z: -10, yaw: Math.PI / 2 },
        { name: 'Dubai Marina & Ain Wheel', x: -115, z: 175, yaw: Math.PI / 2 },
        { name: 'Deira Gold Souk & Karak Chai', x: 212, z: -40, yaw: -Math.PI / 2 },
        { name: 'DXB Airport Terminal 3', x: 218, z: -210, yaw: Math.PI }
      ];
      const pool = (K.World && K.World.isDubai()) ? dubaiSpots : PANORAMA_SPOTS;
      this.spotIndex = (this.spotIndex + dir + pool.length) % pool.length;
      const sp = pool[this.spotIndex];
      this.cancelAutopilot();
      K.Player.teleport(sp.x, sp.z);
      if (K.Main && K.Main.setCameraYaw) K.Main.setCameraYaw(sp.yaw);
      K.UI.showToast(`Street View Panorama: ${sp.name}`);
    },

    cancelAutopilot() {
      this.moveTarget = null;
      if (this.targetRing) this.targetRing.visible = false;
    },

    getAutopilotInput(playerPos) {
      if (!this.moveTarget) return null;
      const dx = this.moveTarget.x - playerPos.x;
      const dz = this.moveTarget.z - playerPos.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.85) {
        this.cancelAutopilot();
        return null;
      }
      return { mx: dx / d, mz: dz / d, mag: Math.min(1.0, d / 2.5) };
    },

    // Calibrated Real-World Ahmedabad WGS84 Latitude / Longitude & Elevation!
    getRealGPS(x, y, z) {
      if (K.World && K.World.isDubai()) {
        // Anchored to Burj Khalifa (82, 4) = 25.1972° N, 55.2744° E!
        const lat = 25.1972 - (z - 4) * 0.000045;
        const lng = 55.2744 + (x - 82) * 0.000062;
        return { latStr: `${lat.toFixed(5)}° N`, lngStr: `${lng.toFixed(5)}° E`, altASL: Math.round(6 + y), pin: 'DXB UAE' };
      }
      // Anchored to Kalupur Tower (-6, -68) = 23.0268° N, 72.5968° E and Atal Bridge (-350, 22) = 23.0169° N, 72.5762° E
      const lat = 23.0268 - (z + 68) * 0.0000385;
      const lng = 72.5968 + (x + 6) * 0.0000595;
      const altASL = Math.round(53 + y);
      const pin = x < -420 ? '380009' : '380001';
      return {
        latStr: `${lat.toFixed(5)}° N`,
        lngStr: `${lng.toFixed(5)}° E`,
        altASL,
        pin
      };
    },

    getHeadingCompass(cameraYaw) {
      // Camera looks along (-sin(yaw), -cos(yaw)); North is -Z (yaw = 0 -> 0° N)
      const deg = ((Math.round(((-cameraYaw * 180) / Math.PI) % 360) + 360) % 360);
      const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      const dir = dirs[Math.round(deg / 45) % 8];
      return { deg, dir };
    },

    findLandmarkInView(camPos, lookDir) {
      let best = null, bestScore = 0.86;
      const lmList = (K.World && K.World.getActiveLandmarks) ? K.World.getActiveLandmarks() : K.LANDMARKS;
      for (let i = 0; i < lmList.length; i++) {
        const lm = lmList[i];
        const dx = lm.x - camPos.x, dz = lm.z - camPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 6 || dist > 210) continue;
        const dot = (dx / dist) * lookDir.x + (dz / dist) * lookDir.z;
        if (dot > bestScore) {
          bestScore = dot;
          best = { name: lm.name, dist: Math.round(dist) };
        }
      }
      return best;
    },

    // =====================================================================
    // PER-FRAME REALISTIC FIRST-PERSON / STREET VIEW CAMERA & HUD UPDATE
    // =====================================================================
    updateCamera(dt, t, camera, cameraYaw, cameraPitch) {
      if (!this.active) return;

      this.syncHeadVisibility();

      // Smooth Optical Zoom FOV Interpolation (72° wide -> 28° telephoto)
      this.zoomLevel += (this.targetZoom - this.zoomLevel) * Math.min(1, dt * 10);
      const desiredFov = 72 / this.zoomLevel;
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov = desiredFov;
        camera.updateProjectionMatrix();
      }

      const p = K.Player;
      const v = p.currentVehicle;
      const lookDir = new THREE.Vector3(
        -Math.sin(cameraYaw) * Math.cos(cameraPitch),
        -Math.sin(cameraPitch),
        -Math.cos(cameraYaw) * Math.cos(cameraPitch)
      ).normalize();

      const targetEye = new THREE.Vector3();
      let desiredRoll = 0;

      if (v) {
        // AUTHENTIC VEHICLE COCKPIT / DASHBOARD PERSPECTIVE!
        const localEye = (VEHICLE_EYE_OFFSETS[v.type] || new THREE.Vector3(-0.44, 1.32, 0)).clone();
        localEye.applyQuaternion(v.mesh.quaternion);
        targetEye.copy(v.mesh.position).add(localEye);
        // Subtle road/wave micro-vibration + steering roll feel
        if (p.speed > 1) {
          targetEye.y += Math.sin(t * 24) * Math.min(0.014, p.speed * 0.0005);
        }
        desiredRoll = (v.roll || 0) * 0.35 - (v.steerAngle || 0) * Math.min(0.04, p.speed * 0.0014);
      } else {
        // BIOMECHANICAL EYE-LEVEL HUMAN HEAD-BOB, LATERAL SWAY & BREATHING!
        const blend = p.gaitBlend || 0;
        const runRatio = Math.max(0, Math.min(1, (p.speed - 3.6) / 3.2));
        const bobY = (-Math.cos(p.walkCycle * 2) * 0.5 + 0.5) * (0.042 + runRatio * 0.055) * blend;
        const breathY = Math.sin(t * 2.15) * 0.010 * (1 - blend);
        const swayLat = Math.sin(p.walkCycle) * (0.028 + runRatio * 0.016) * blend;
        const landDip = (p.landingSquash || 0) * 0.16;

        const rightX = Math.cos(cameraYaw), rightZ = -Math.sin(cameraYaw);
        const eyeH = p.isSwimming ? 1.44 : (1.68 + bobY + breathY - landDip);
        targetEye.set(
          p.position.x + rightX * swayLat,
          p.position.y + eyeH,
          p.position.z + rightZ * swayLat
        );
        desiredRoll = Math.sin(p.walkCycle) * (0.011 + runRatio * 0.010) * blend;
      }

      // Camera shake from crashes / powers
      if (K.Physics.cameraShake > 0.01) {
        targetEye.x += (Math.random() - 0.5) * K.Physics.cameraShake * 0.25;
        targetEye.y += (Math.random() - 0.5) * K.Physics.cameraShake * 0.25;
      }

      // Crisp eye tracking without laggy motion sickness
      this.smoothEye.lerp(targetEye, Math.min(1, dt * 22));
      camera.position.copy(this.smoothEye);
      const lookAtPt = this.smoothEye.clone().addScaledVector(lookDir, 18);
      camera.lookAt(lookAtPt);

      // Subtle horizon banking roll during gait sway or vehicle turning
      this.smoothRoll += (desiredRoll - this.smoothRoll) * Math.min(1, dt * 12);
      camera.rotation.z += this.smoothRoll;

      // Update 3D Ground Navigation Chevrons ahead of the viewer along gaze direction!
      if (this.chevronGroup) {
        const showChev = !v && !p.isSwimming && !(K.Superheroes && K.Superheroes.isFlying);
        this.chevronGroup.visible = showChev;
        if (showChev) {
          const flatDirX = -Math.sin(cameraYaw), flatDirZ = -Math.cos(cameraYaw);
          const chevYaw = Math.atan2(flatDirX, flatDirZ);
          for (let i = 0; i < this.chevrons.length; i++) {
            const dist = 3.2 + i * 2.6 + ((t * 1.4) % 1.0) * 0.5;
            const cx = p.position.x + flatDirX * dist;
            const cz = p.position.z + flatDirZ * dist;
            const gi = K.Riverfront ? K.Riverfront.getGroundInfo(cx, cz, p.position.y + 0.6) : { y: 0 };
            const ch = this.chevrons[i];
            ch.position.set(cx, gi.y + 0.18, cz);
            ch.rotation.y = chevYaw + Math.PI;
            ch.material.opacity = (0.58 - i * 0.14) * (0.8 + 0.2 * Math.sin(t * 4 - i));
          }
        }
      }

      if (this.targetRing && this.targetRing.visible) {
        const pulse = 1 + Math.sin(t * 7) * 0.15;
        this.targetRing.scale.setScalar(pulse);
      }

      // Update Live Street View Telemetry HUD (GPS, Compass, Elevation, Landmark Sightline)
      const gps = this.getRealGPS(p.position.x, p.position.y, p.position.z);
      const hdg = this.getHeadingCompass(cameraYaw);
      const lmAhead = this.findLandmarkInView(this.smoothEye, lookDir);

      const gpsEl = document.getElementById('sv-gps-coords');
      const degEl = document.getElementById('sv-compass-deg');
      const dirEl = document.getElementById('sv-compass-dir');
      const sightEl = document.getElementById('sv-sightline-lm');
      if (gpsEl) gpsEl.textContent = `${gps.latStr}, ${gps.lngStr} · ${gps.altASL}m ASL · PIN ${gps.pin}`;
      if (degEl) degEl.textContent = `${String(hdg.deg).padStart(3, '0')}°`;
      if (dirEl) dirEl.textContent = hdg.dir;
      if (sightEl) {
        if (lmAhead) {
          sightEl.classList.remove('d-none');
          sightEl.textContent = `${lmAhead.name} · ${lmAhead.dist}m`;
        } else {
          sightEl.classList.add('d-none');
        }
      }
    }
  };

  K.StreetView = StreetView;
})(window.KALUPUR);
