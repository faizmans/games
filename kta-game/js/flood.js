window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const FLOOD_PRESETS = [
    { name: 'Dry', depth: 0.0, desc: 'Normal dry streets' },
    { name: 'Street Flood', depth: 0.95, desc: '0.95m monsoon waterlogging — scooters float!' },
    { name: 'Deep Flood', depth: 2.05, desc: '2.05m flood — cars bob & drift, boats ready!' },
    { name: '3m Monsoon Surge', depth: 3.00, desc: '3.0m Full Kalupur Submersion — Jet Ski & Speedboat Paradise!' }
  ];

  // Buoyancy float threshold (meters of water needed to lift tires off road)
  const BUOYANCY_DRAFT = {
    'Scooter': 0.48,
    'Superbike': 0.54,
    'KTR Turbo Rixa': 0.66,
    'Auto-Rickshaw': 0.64,
    'Sports Car': 0.76,
    'Hypercar': 0.72,
    'Police Interceptor': 0.78,
    'Mini Tempo': 0.92,
    'AMTS Bus': 1.38
  };

  // Flood Boat Race Circuit around Kalupur Tower, Tankshal Rd, Gandhi Rd & Panchkuva Darwaza
  const BOAT_RACE_CHECKPOINTS = [
    { label: 'Kalupur Tower Channel', x: -16, z: -52 },
    { label: 'Tankshal Junction Buoy', x: -58, z: -6 },
    { label: 'Tankshal City Market Canal', x: -112, z: 68 },
    { label: 'Gandhi Rd Grand Waterway', x: -44, z: 132 },
    { label: 'Panchkuva Darwaza Arch', x: 76, z: 122 },
    { label: 'Reid Rd Canal Turn', x: 124, z: 82 },
    { label: 'Kalupur Rd Surge', x: 170, z: 16 },
    { label: 'Kalupur Tower Finish', x: -12, z: -54 }
  ];

  const Flood = {
    scene: null,
    waterMesh: null,
    waterGeo: null,
    baseVerts: null,
    waterMat: null,
    waterLevel: 0.0,
    targetLevel: 0.0,
    presetIndex: 0,
    time: 0,

    // Active Splash Rings & Water Foam Particles
    ripples: [],
    splashes: [],

    // Summoned Watercraft References
    jetSki: null,
    speedboat: null,

    // Boat Race Mini-Challenge State
    raceActive: false,
    raceIndex: 0,
    raceTimer: 0,
    buoyGroup: null,

    init(scene) {
      this.scene = scene;
      this.waterLevel = 0.0;
      this.targetLevel = 0.0;
      this.presetIndex = 0;
      this.ripples = [];
      this.splashes = [];
      this.jetSki = null;
      this.speedboat = null;
      this.raceActive = false;

      this.buildWaterSurface(scene);
      this.buildRaceBuoy(scene);
      this.syncUI();
    },

    isActive() {
      return this.waterLevel > 0.06 || this.targetLevel > 0.06;
    },

    buildWaterSurface(scene) {
      const segs = K.IS_MOBILE ? 44 : 80;
      const geo = new THREE.PlaneGeometry(820, 560, segs, segs);
      geo.rotateX(-Math.PI / 2);

      // Procedural Animated Monsoon Water Foam & Caustic Texture
      const waterTex = K.Textures.makeCanvasTexture(256, 256, (ctx, W, H) => {
        const grd = ctx.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, '#0C4A6E');
        grd.addColorStop(0.5, '#0F766E');
        grd.addColorStop(1, '#115E59');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);

        // Subtle wave streaks & sunlit caustic filaments
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 42; i++) {
          const x = Math.random() * W, y = Math.random() * H;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 18, y - 6, x + 36, y + 3);
          ctx.stroke();
        }
        for (let i = 0; i < 240; i++) {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
          ctx.fillRect(Math.random() * W, Math.random() * H, 4, 2);
        }
      });
      waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping;
      waterTex.repeat.set(22, 22);

      const mat = new THREE.MeshStandardMaterial({
        map: waterTex,
        color: 0x1E88A8,
        roughness: 0.14,
        metalness: 0.52,
        transparent: true,
        opacity: 0.80,
        side: THREE.DoubleSide
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(-140, -0.25, 20);
      mesh.receiveShadow = true;
      mesh.visible = false;
      scene.add(mesh);

      this.waterMesh = mesh;
      this.waterGeo = geo;
      this.waterMat = mat;
      this.baseVerts = new Float32Array(geo.attributes.position.array);
    },

    buildRaceBuoy(scene) {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(4.2, 0.35, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8 })
      );
      ring.rotation.x = Math.PI / 2;
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(3.8, 3.8, 34, 18, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
      );
      beam.position.y = 17;
      g.add(ring, beam);
      g.visible = false;
      scene.add(g);
      this.buoyGroup = g;
    },

    // =====================================================================
    // ANALYTICAL MULTI-WAVE HEIGHT, SLOPE & STREET CURRENT FIELD
    // =====================================================================
    getWaveAmp() {
      if (this.waterLevel <= 0.05) return 0;
      const stormBoost = (K.Weather && K.Weather.modeIndex === 2) ? 1.45 : (K.Weather && K.Weather.modeIndex === 1 ? 1.18 : 1.0);
      return Math.min(0.42, (0.08 + (this.waterLevel / 3.0) * 0.26) * stormBoost);
    },

    // Exact wave elevation at world (x, z) at time t (handles both Flood Mode AND Live Sabarmati River!)
    getWaveHeight(x, z, t = this.time) {
      if (K.World && K.World.isDubai() && K.Dubai) return K.Dubai.getWaveHeight(x, z, t);
      const inRiver = K.Riverfront && K.Riverfront.isInRiverChannel(x, z);
      const inKankaria = K.Kankaria && K.Kankaria.isInLakeWater(x, z);
      const baseLvl = inRiver
        ? Math.max(-1.90, this.waterLevel)
        : inKankaria
          ? Math.max(-1.25, this.waterLevel)
          : (this.waterLevel > 0.02 ? this.waterLevel : -99);
      if (baseLvl < -50) return -99;
      const amp = (inRiver || inKankaria) && this.waterLevel <= 0.05 ? 0.14 : this.getWaveAmp();
      const w1 = Math.sin(x * 0.075 + z * 0.055 + t * 2.15) * 0.48;
      const w2 = Math.cos(x * 0.048 - z * 0.095 + t * 1.68) * 0.30;
      const w3 = Math.sin((x - z) * 0.135 - t * 2.85) * 0.14;
      const w4 = Math.cos((x + z) * 0.21 + t * 3.4) * 0.08;
      return baseLvl + amp * (w1 + w2 + w3 + w4);
    },

    // Analytical partial derivatives dh/dx, dh/dz for accurate wave pitch & roll!
    getWaveSlope(x, z, t = this.time) {
      const inRiver = K.Riverfront && K.Riverfront.isInRiverChannel(x, z);
      if (!inRiver && this.waterLevel <= 0.02) return { dhdx: 0, dhdz: 0 };
      const amp = inRiver && this.waterLevel <= 0.05 ? 0.15 : this.getWaveAmp();
      const p1 = x * 0.075 + z * 0.055 + t * 2.15;
      const p2 = x * 0.048 - z * 0.095 + t * 1.68;
      const p3 = (x - z) * 0.135 - t * 2.85;
      const dhdx = amp * (0.48 * 0.075 * Math.cos(p1) - 0.30 * 0.048 * Math.sin(p2) + 0.14 * 0.135 * Math.cos(p3));
      const dhdz = amp * (0.48 * 0.055 * Math.cos(p1) + 0.30 * 0.095 * Math.sin(p2) - 0.14 * 0.135 * Math.cos(p3));
      return { dhdx, dhdz };
    },

    // Realistic Kalupur Street Flood Current Vector (flows down Tankshal Rd & Kalupur channels!)
    getCurrentVelocity(x, z) {
      if (this.waterLevel < 0.45) return { cx: 0, cz: 0 };
      const scale = Math.min(1.0, (this.waterLevel - 0.35) / 2.2) * (K.Weather && K.Weather.modeIndex === 2 ? 1.45 : 1.0);
      // Tankshal Rd diagonal flow (NE -> SW toward Manek Chowk / Gandhi Rd)
      if (x < 40 && z > -100 && z < 130) {
        return { cx: -1.45 * scale, cz: 1.55 * scale };
      }
      // Kalupur Rd eastern drainage surge (North -> South)
      if (x > 130) {
        return { cx: 0.25 * scale, cz: 1.85 * scale };
      }
      // Gandhi Rd westward flow toward Panchkuva / Manek Chowk
      if (z >= 115) {
        return { cx: -1.35 * scale, cz: 0.35 * scale };
      }
      // Default gentle monsoon runoff
      return { cx: -0.95 * scale, cz: 1.15 * scale };
    },

    // =====================================================================
    // FLOOD LEVEL CONTROLS & PRESETS
    // =====================================================================
    setTargetDepth(meters, silent = false) {
      if (K.World && K.World.isDubai() && meters > 0.05) {
        if (!silent) K.UI.showToast('Dubai is a desert peninsula — use Weather [U] for Haboob Sandstorms or head to JBR Beach / Dubai Marina for boats!');
        return;
      }
      const clamped = Math.max(0, Math.min(3.0, Number(meters) || 0));
      const wasDry = this.targetLevel <= 0.05;
      this.targetLevel = clamped;

      if (clamped < 0.1) this.presetIndex = 0;
      else if (clamped < 1.45) this.presetIndex = 1;
      else if (clamped < 2.55) this.presetIndex = 2;
      else this.presetIndex = 3;

      if (wasDry && clamped > 0.2) {
        // Automatically switch weather to Monsoon Rain if currently Clear
        if (K.Weather && K.Weather.modeIndex === 0) K.Weather.cycle();
        this.ensureDefaultWatercraft();
      }
      if (clamped <= 0.05 && this.raceActive) {
        this.stopBoatRace(true);
      }

      this.syncUI();
      if (!silent) {
        K.UI.showToast(clamped <= 0.05
          ? 'Floodwater draining — Kalupur streets drying out!'
          : `MONSOON FLOOD: Rising to ${clamped.toFixed(1)}m! Vehicles bob & drift — summon a Jet Ski or Speedboat!`);
      }
    },

    cyclePreset() {
      this.presetIndex = (this.presetIndex + 1) % FLOOD_PRESETS.length;
      const p = FLOOD_PRESETS[this.presetIndex];
      this.setTargetDepth(p.depth);
    },

    syncUI() {
      const btn = document.getElementById('btn-flood-toggle');
      const lbl = document.getElementById('flood-label');
      const pill = document.getElementById('flood-depth-pill');
      const pillVal = document.getElementById('flood-depth-val');
      const slider = document.getElementById('flood-depth-slider');
      const sliderVal = document.getElementById('flood-slider-val');

      const active = this.targetLevel > 0.05 || this.waterLevel > 0.05;
      if (btn) btn.classList.toggle('active', active);
      if (lbl) lbl.textContent = active ? `${this.targetLevel.toFixed(1)}m` : 'Flood';
      if (pill) pill.classList.toggle('d-none', !active);
      if (pillVal) pillVal.textContent = `${this.waterLevel.toFixed(1)}m`;
      if (slider && Math.abs(Number(slider.value) - this.targetLevel) > 0.05) {
        slider.value = this.targetLevel.toFixed(1);
      }
      if (sliderVal) sliderVal.textContent = `${this.targetLevel.toFixed(1)}m`;
    },

    // =====================================================================
    // SUMMON & MANAGE JET SKI & SPEEDBOAT WATERCRAFT
    // =====================================================================
    ensureDefaultWatercraft() {
      if (!this.jetSki) this.createWatercraft('Jet Ski', -12, -52, 0x06B6D4);
      if (!this.speedboat) this.createWatercraft('Speedboat', 64, 122, 0xEF4444);
    },

    createWatercraft(type, x, z, color, opts = {}) {
      const isJet = type === 'Jet Ski';
      const mesh = isJet ? K.Vehicles.buildJetSkiMesh(color) : K.Vehicles.buildSpeedboatMesh(color);
      const wy = Math.max(0, this.getWaveHeight(x, z));
      mesh.position.set(x, wy, z);
      const targetRoot = opts.root || ((K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : this.scene);
      targetRoot.add(mesh);

      const vObj = {
        type,
        city: opts.city || (K.World ? K.World.activeCity : 'ahmedabad'),
        label: isJet ? 'Kalupur AquaJet Ski' : 'Sabarmati Speedboat V8',
        isWatercraft: true,
        color,
        mesh,
        position: new THREE.Vector3(x, wy, z),
        vel: new THREE.Vector3(),
        vy: 0,
        pitch: 0, roll: 0, pitchVel: 0, rollVel: 0,
        suspY: 0, suspVel: 0,
        rotationY: 0, steerAngle: 0,
        maxSpeed: isJet ? 35 : 39,
        accel: isJet ? 28 : 24,
        mass: isJet ? 290 : 1250,
        hullHalfL: isJet ? 1.25 : 2.35,
        hullHalfW: isJet ? 0.56 : 1.12,
        draftOffset: isJet ? 0.16 : 0.28,
        hullCircles: isJet
          ? [{ x: 0, z: 0.75, r: 0.62 }, { x: 0, z: -0.75, r: 0.62 }]
          : [{ x: 0, z: 1.65, r: 1.12 }, { x: 0, z: 0, r: 1.18 }, { x: 0, z: -1.65, r: 1.12 }],
        driverSeat: isJet ? new THREE.Vector3(0, 0.80, -0.18) : new THREE.Vector3(-0.46, 0.84, -0.05),
        catSeat: isJet ? new THREE.Vector3(0, 0.92, 0.36) : new THREE.Vector3(0.46, 0.94, 0.58),
        friendSeats: isJet
          ? [new THREE.Vector3(0, 0.84, -0.75), new THREE.Vector3(0, 0.84, -0.95)]
          : [new THREE.Vector3(0.46, 0.84, -0.05), new THREE.Vector3(0, 0.84, -1.45)],
        isDrifting: false,
        flatTires: false,
        lightsOn: true,
        wasAirborne: false,
        wheels: mesh.userData.wheels,
        frontWheelPivots: mesh.userData.frontWheelPivots,
        headlights: mesh.userData.headlights,
        brakeLights: mesh.userData.brakeLights,
        lightBeams: mesh.userData.lightBeams
      };

      K.Player.vehicles.push(vObj);
      if (!opts.skipGlobalRef) {
        if (isJet) this.jetSki = vObj;
        else this.speedboat = vObj;
      }
      return vObj;
    },

    summonWatercraft(type) {
      if (K.World && K.World.isDubai()) {
        // In Dubai, summon directly into the Arabian Gulf / Dubai Marina!
        const gx = Math.min(-148, K.Player.position.x);
        const gz = Math.max(45, Math.min(230, K.Player.position.z));
        const craft = this.createWatercraft(type, gx, gz, type === 'Jet Ski' ? 0x38BDF8 : 0xFACC15, { city: 'dubai', root: K.World.dubaiRoot, skipGlobalRef: true });
        craft.label = type === 'Jet Ski' ? 'Dubai Gulf AquaJet' : 'Dubai Marina V8 Boat';
        craft.position.y = K.Dubai.getWaveHeight(gx, gz) + 0.3;
        K.AudioFX.waterSplash(0.8);
        K.UI.showToast(`Launched ${craft.label} at Dubai Marina / Arabian Gulf!`);
        return;
      }
      // Automatically raise floodwater to 2.2m if Kalupur is currently dry!
      const nearRiver = K.Player.position.x < -230;
      if (!nearRiver && this.targetLevel < 1.2) {
        this.setTargetDepth(2.4, true);
      }
      const pPos = K.Player.position;
      const yaw = K.Player.rotationY;
      let sx = pPos.x + Math.sin(yaw) * 4.5;
      let sz = pPos.z + Math.cos(yaw) * 4.5;
      const testPos = { x: sx, z: sz };
      K.Physics.resolveCircleWorld(testPos, 1.8, null);
      sx = testPos.x; sz = testPos.z;

      let craft = type === 'Jet Ski' ? this.jetSki : this.speedboat;
      if (!craft) {
        craft = this.createWatercraft(type, sx, sz, type === 'Jet Ski' ? 0x06B6D4 : 0xEF4444);
      } else {
        if (K.Player.currentVehicle === craft) K.Player.toggleVehicle();
        craft.position.set(sx, Math.max(0.2, this.getWaveHeight(sx, sz) + 0.6), sz);
        craft.vel.set(0, 0, 0);
        craft.vy = -1.5;
        craft.rotationY = yaw;
      }

      this.spawnRipple(sx, sz, 4.5);
      this.spawnSplashBurst(sx, Math.max(0.3, this.waterLevel), sz, 10, 0.8);
      K.AudioFX.waterSplash(0.85);
      K.UI.showToast(`Summoned ${craft.label}! Press E / RIDE to race across flooded Kalupur!`);
    },

    // =====================================================================
    // TOWER <-> PANCHKUVA DARWAZA FLOOD BOAT RACE
    // =====================================================================
    startBoatRace() {
      if (K.World && K.World.isDubai()) {
        K.World.ensureCity('ahmedabad', () => this.startBoatRace());
        return;
      }
      if (this.targetLevel < 2.0) this.setTargetDepth(2.8, true);
      if (!K.Player.currentVehicle || !K.Player.currentVehicle.isWatercraft) {
        this.summonWatercraft('Jet Ski');
      }
      this.raceActive = true;
      this.raceIndex = 0;
      this.raceTimer = 0;
      const cp = BOAT_RACE_CHECKPOINTS[0];
      this.buoyGroup.visible = true;
      this.buoyGroup.position.set(cp.x, Math.max(0.2, this.waterLevel), cp.z);
      K.Map.setWaypoint(`Boat Race: ${cp.label}`, cp.x, cp.z);
      K.UI.showToast('KALUPUR FLOOD BOAT RACE STARTED! Hit all 8 glowing buoys (+₹450 prize)!');
    },

    stopBoatRace(silent = false) {
      this.raceActive = false;
      if (this.buoyGroup) this.buoyGroup.visible = false;
      if (!silent) K.UI.showToast('Flood Boat Race stopped.');
    },

    // =====================================================================
    // SPLASH & FOAM WAKE VISUAL EFFECTS
    // =====================================================================
    spawnRipple(x, z, maxScale = 3.5) {
      if (this.ripples.length > 36 || (this.waterLevel < 0.08 && !(K.Riverfront && K.Riverfront.isInRiverChannel(x, z)))) return;
      const ring = new THREE.Mesh(
        (K.Perf ? K.Perf.getGeo('rippleGeo', () => new THREE.RingGeometry(0.32, 0.52, 16)) : new THREE.RingGeometry(0.32, 0.52, 16)),
        new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, this.getWaveHeight(x, z) + 0.05, z);
      this.scene.add(ring);
      this.ripples.push({ mesh: ring, life: 0.72, maxLife: 0.72, maxScale });
    },

    spawnSplashBurst(x, y, z, count = 8, power = 1.0) {
      if (this.splashes.length > 75) return;
      const mat = new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.75 });
      for (let i = 0; i < count; i++) {
        const sGeo = K.Perf ? K.Perf.getGeo('splashGeo', () => new THREE.SphereGeometry(0.14, 5, 5)) : new THREE.SphereGeometry(0.14, 5, 5);
        const drop = new THREE.Mesh(sGeo, K.Perf ? K.Perf.getMat('splashMat', () => new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.72, depthWrite: false })) : mat.clone());
        drop.position.set(x + (Math.random() - 0.5) * 0.8, y + 0.15, z + (Math.random() - 0.5) * 0.8);
        this.scene.add(drop);
        this.splashes.push({
          mesh: drop,
          vel: new THREE.Vector3((Math.random() - 0.5) * 5.2 * power, (2.8 + Math.random() * 4.4) * power, (Math.random() - 0.5) * 5.2 * power),
          life: 0.65 + Math.random() * 0.25
        });
      }
    },

    // =====================================================================
    // TRUE 4-POINT ARCHIMEDES BUOYANCY & PLANING PHYSICS FOR WATERCRAFT
    // =====================================================================
    stepWatercraftPhysics(v, dt, gas, brakeOrRev, left, right, boost, carve, isPlayerControlled) {
      const fx = Math.sin(v.rotationY), fz = Math.cos(v.rotationY);
      const rx = Math.cos(v.rotationY), rz = -Math.sin(v.rotationY);

      // 4 Hull Buoyancy Probe Points (Bow, Stern, Port, Starboard)
      const hL = v.hullHalfL || 1.5, hW = v.hullHalfW || 0.8;
      const hBow = this.getWaveHeight(v.position.x + fx * hL, v.position.z + fz * hL);
      const hStern = this.getWaveHeight(v.position.x - fx * hL, v.position.z - fz * hL);
      const hPort = this.getWaveHeight(v.position.x - rx * hW, v.position.z - rz * hW);
      const hStbd = this.getWaveHeight(v.position.x + rx * hW, v.position.z + rz * hW);
      const avgWaveY = (hBow + hStern + hPort + hStbd) * 0.25;

      const inDubaiSea = K.World && K.World.isDubai() && K.Dubai && K.Dubai.isInGulfWater(v.position.x, v.position.z);
      const inRiver = inDubaiSea || (!(K.World && K.World.isDubai()) && ((K.Riverfront && K.Riverfront.isInRiverChannel(v.position.x, v.position.z)) || (K.Kankaria && K.Kankaria.isInLakeWater(v.position.x, v.position.z))));
      const hasWater = inRiver || this.waterLevel > 0.28;
      const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y) : { y: 0 };
      const inWater = hasWater && avgWaveY > gInfo.y + 0.25 && v.position.y <= avgWaveY + 0.45;
      const targetFloatY = avgWaveY - (v.draftOffset || 0.2);

      // Vertical Buoyancy vs Gravity Integration
      if (hasWater && avgWaveY > gInfo.y + 0.25) {
        if (v.position.y <= avgWaveY + 0.15) {
          // Splash down if returning from a wave jump!
          if (v.wasAirborne && v.vy < -3.8) {
            this.spawnRipple(v.position.x, v.position.z, v.type === 'Speedboat' ? 7.5 : 5.2);
            this.spawnSplashBurst(v.position.x, avgWaveY, v.position.z, 12, Math.min(1.6, Math.abs(v.vy) / 6));
            K.AudioFX.waterSplash(Math.min(1.0, Math.abs(v.vy) / 10));
            if (isPlayerControlled) K.Physics.triggerShake(Math.min(0.45, Math.abs(v.vy) / 22));
          }
          v.wasAirborne = false;

          // Archimedes spring-damper buoyancy force
          const subDepth = targetFloatY - v.position.y;
          const buoyAccel = subDepth * 34.0 - v.vy * 5.8;
          v.vy += buoyAccel * dt;
          v.position.y += v.vy * dt;
        } else {
          // Airborne over a big wave crest!
          v.wasAirborne = true;
          v.vy -= 22.0 * dt;
          v.position.y += v.vy * dt;
        }
        if (v.position.y < gInfo.y + 0.05) { v.position.y = gInfo.y + 0.05; v.vy = Math.max(0, v.vy); }
      } else {
        // Beached on dry road
        v.wasAirborne = false;
        v.vy -= 22 * dt;
        v.position.y = Math.max(gInfo.y, v.position.y + v.vy * dt);
        if (v.position.y <= gInfo.y) v.vy = 0;
      }

      // Forward & Lateral Hydrodynamic Velocity Decomposition
      let fwdVel = v.vel.x * fx + v.vel.z * fz;
      let latVel = v.vel.x * rx + v.vel.z * rz;

      const waterMult = (hasWater && avgWaveY > gInfo.y + 0.25) ? 1.0 : 0.22; // Very slow if beached on dry asphalt
      if (inWater || !hasWater) {
        if (gas) fwdVel += v.accel * boost * waterMult * dt;
        else if (brakeOrRev) fwdVel -= v.accel * (fwdVel > 0.8 ? 1.45 : 0.65) * waterMult * dt;
        else fwdVel *= Math.pow(0.32, dt);

        if (carve) fwdVel *= Math.pow(0.55, dt);
      }

      const maxSpd = v.maxSpeed * boost * waterMult;
      fwdVel = Math.max(-maxSpd * 0.35, Math.min(maxSpd, fwdVel));

      // Quadratic hydrodynamic keel lateral grip (smooth water carving!)
      const keelGrip = carve ? 0.92 : (v.type === 'Jet Ski' ? 0.82 : 0.86);
      latVel *= Math.pow(keelGrip, dt * 60);

      // Wave-Crest Launch Physics: hitting rising wave at high speed launches boat airborne!
      const wavePitchSlope = (hBow - hStern) / (2 * hL);
      if (inWater && fwdVel > 16 && wavePitchSlope > 0.045 && !v.wasAirborne) {
        v.vy = Math.max(v.vy, Math.min(8.2, fwdVel * wavePitchSlope * 4.5));
      }

      // Rudder / Jet-Nozzle Steering Torque
      const targetSteer = (left - right) * (v.type === 'Jet Ski' ? 0.72 : 0.54);
      v.steerAngle += (targetSteer - v.steerAngle) * Math.min(1, dt * 8.5);
      const steerAuth = (hasWater && avgWaveY > gInfo.y + 0.25) ? Math.max(0.45, Math.min(1.0, Math.abs(fwdVel) / 4.5)) : 0.25;
      const dirSign = fwdVel >= -0.2 ? 1 : -1;
      v.rotationY += (carve ? 2.85 : 2.25) * v.steerAngle * steerAuth * dirSign * dt;

      // Recombine with street flood current drift
      const cur = this.getCurrentVelocity(v.position.x, v.position.z);
      const nFx = Math.sin(v.rotationY), nFz = Math.cos(v.rotationY);
      const nRx = Math.cos(v.rotationY), nRz = -Math.sin(v.rotationY);
      v.vel.x = nFx * fwdVel + nRx * latVel + cur.cx * 0.45 * dt * 10;
      v.vel.z = nFz * fwdVel + nRz * latVel + cur.cz * 0.45 * dt * 10;

      v.position.x += v.vel.x * dt;
      v.position.z += v.vel.z * dt;

      // Realistic Wave Pitch (bow up on planing + wave slope) & Inward Banking Roll!
      const waveRollSlope = (hStbd - hPort) / (2 * hW);
      const planingLift = inWater ? -Math.min(0.24, Math.max(0, fwdVel) * 0.0075) : 0;
      const targetPitch = (inWater ? -Math.atan(wavePitchSlope) * 1.15 : 0) + planingLift + (v.wasAirborne ? -Math.max(-0.32, Math.min(0.32, v.vy * 0.035)) : 0);
      const bankAngle = -v.steerAngle * Math.min(v.type === 'Jet Ski' ? 0.48 : 0.28, Math.abs(fwdVel) * 0.016);
      const targetRoll = (inWater ? Math.atan(waveRollSlope) * 1.1 : 0) + bankAngle;

      v.pitch += (targetPitch - (v.pitch || 0)) * Math.min(1, dt * 8.5);
      v.roll += (targetRoll - (v.roll || 0)) * Math.min(1, dt * 8.5);
      v.isDrifting = carve && Math.abs(fwdVel) > 6 && (left || right);

      // Foamy Wake Trails & Bow Spray Particles
      if (inWater && Math.abs(fwdVel) > 2.2) {
        if (Math.random() < (Math.abs(fwdVel) > 12 ? 0.72 : 0.4)) {
          this.spawnRipple(v.position.x - nFx * hL * 0.9, v.position.z - nFz * hL * 0.9, v.type === 'Speedboat' ? 4.4 : 3.0);
          K.Physics.spawnDust(v.position.x - nFx * hL * 1.05, avgWaveY + 0.18, v.position.z - nFz * hL * 1.05, 0xE0F2FE);
        }
      }
    },

    // =====================================================================
    // BUOYANCY & CURRENT DRIFT FOR LAND VEHICLES (PARKED, TRAFFIC & POLICE)
    // =====================================================================
    applyVehicleBuoyancy(v, dt, isPlayerDriving) {
      const inDubaiSea = K.World && K.World.isDubai() && K.Dubai && K.Dubai.isInGulfWater(v.position.x, v.position.z);
      const inRiver = inDubaiSea || (!(K.World && K.World.isDubai()) && ((K.Riverfront && K.Riverfront.isInRiverChannel(v.position.x, v.position.z)) || (K.Kankaria && K.Kankaria.isInLakeWater(v.position.x, v.position.z))));
      if (v.isTrain || v.isWatercraft || (!inRiver && this.waterLevel <= 0.05)) {
        if (!v.isWatercraft) { v.floodPitch = 0; v.floodRoll = 0; v.isFloating = false; }
        return;
      }

      const waveY = this.getWaveHeight(v.position.x, v.position.z);
      const draft = BUOYANCY_DRAFT[v.type] || 0.76;
      const submergence = waveY - v.position.y;

      const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y) : { y: 0 };
      const depthHere = waveY - gInfo.y;
      if (depthHere > draft && v.position.y <= waveY + 0.6) {
        // Vehicle is buoyant — lifts off the road, bobs on waves, tilts to wave slope, and drifts down Tankshal/Kalupur currents!
        v.isFloating = true;
        const targetY = waveY - draft * 0.62;
        const buoyAcc = (targetY - v.position.y) * 20.0 - (v.vy || 0) * 4.5;
        v.vy = (v.vy || 0) + buoyAcc * dt;
        v.position.y = Math.max(gInfo.y, v.position.y + v.vy * dt);

        // Street flood current drift (stronger on unmanned/parked cars, gentle nudge on active ones)
        const cur = this.getCurrentVelocity(v.position.x, v.position.z);
        const driftFactor = isPlayerDriving ? 0.45 : (v.isTraffic ? 0.85 : 1.05);
        v.vel.x += (cur.cx * driftFactor - v.vel.x * 0.35) * dt * 1.8;
        v.vel.z += (cur.cz * driftFactor - v.vel.z * 0.35) * dt * 1.8;

        // Gentle yaw rotation when drifting freely
        if (!isPlayerDriving && !v.isPolice) {
          v.rotationY += Math.sin(this.time * 0.9 + v.position.x * 0.1) * 0.22 * dt;
        }
        if (v.isTraffic && waveY > draft + 0.35) {
          v.stunTimer = Math.max(v.stunTimer || 0, 0.4); // Traffic stalls & floats in deep flood!
        }

        // Local wave surface pitch & roll
        const sl = this.getWaveSlope(v.position.x, v.position.z);
        const fx = Math.sin(v.rotationY), fz = Math.cos(v.rotationY);
        const rx = Math.cos(v.rotationY), rz = -Math.sin(v.rotationY);
        const pitchS = sl.dhdx * fx + sl.dhdz * fz;
        const rollS = sl.dhdx * rx + sl.dhdz * rz;
        v.floodPitch = (v.floodPitch || 0) + (-Math.atan(pitchS) * 1.25 - (v.floodPitch || 0)) * Math.min(1, dt * 6);
        v.floodRoll = (v.floodRoll || 0) + (Math.atan(rollS) * 1.25 - (v.floodRoll || 0)) * Math.min(1, dt * 6);

        if (Math.random() < 0.04) this.spawnRipple(v.position.x, v.position.z, 2.8);
      } else {
        // Shallow water: tires still touch asphalt, hydrodynamic drag slows wheels & throws spray
        v.isFloating = false;
        v.floodPitch = (v.floodPitch || 0) * Math.pow(0.05, dt);
        v.floodRoll = (v.floodRoll || 0) * Math.pow(0.05, dt);
        if (submergence > 0.15) {
          const drag = Math.max(0.55, 1.0 - submergence * 0.45);
          v.vel.x *= Math.pow(drag, dt * 2.5);
          v.vel.z *= Math.pow(drag, dt * 2.5);
          const spd = Math.hypot(v.vel.x, v.vel.z);
          if (spd > 3.5 && Math.random() < 0.35) {
            K.Physics.spawnDust(v.position.x, waveY + 0.15, v.position.z, 0xBAE6FD);
          }
        }
      }
    },

    // =====================================================================
    // MAIN PER-FRAME UPDATE (WATER VERTICES, BUOYANCY, SWIMMING & BOAT RACE)
    // =====================================================================
    update(dt, t, isNight, waterTick = true) {
      this.time = t;

      // Smoothly rise or recede floodwater toward target depth
      const diff = this.targetLevel - this.waterLevel;
      if (Math.abs(diff) > 0.002) {
        const rate = diff > 0 ? 0.58 : 0.72;
        this.waterLevel += Math.sign(diff) * Math.min(Math.abs(diff), rate * dt);
        K.AudioFX.setWaveAmbience(this.waterLevel);
        this.syncUI();
      }

      const activeCity = K.World ? K.World.activeCity : 'ahmedabad';
      if (this.waterLevel <= 0.02) {
        if (this.waterMesh) this.waterMesh.visible = false;
        // Still simulate live Sabarmati River / Arabian Gulf buoyancy ONLY for active-city vehicles!
        for (let i = 0; i < K.Player.vehicles.length; i++) {
          const v = K.Player.vehicles[i];
          if ((v.city || 'ahmedabad') !== activeCity) continue;
          if (v.isWatercraft && !v.isCruise && v !== K.Player.currentVehicle) {
            this.stepWatercraftPhysics(v, dt, 0, 0, 0, 0, 1.0, false, false);
          } else if (!v.isWatercraft) {
            this.applyVehicleBuoyancy(v, dt, v === K.Player.currentVehicle);
          }
        }
        for (let i = this.ripples.length - 1; i >= 0; i--) {
          const rp = this.ripples[i]; rp.life -= dt;
          const prog = 1 - Math.max(0, rp.life / rp.maxLife);
          rp.mesh.scale.setScalar(1 + prog * rp.maxScale);
          rp.mesh.material.opacity = (1 - prog) * 0.65;
          if (rp.life <= 0) { this.scene.remove(rp.mesh); if (rp.mesh.material) rp.mesh.material.dispose(); this.ripples.splice(i, 1); }
        }
        for (let i = this.splashes.length - 1; i >= 0; i--) {
          const sp = this.splashes[i]; sp.life -= dt; sp.vel.y -= 18 * dt;
          sp.mesh.position.addScaledVector(sp.vel, dt);
          sp.mesh.scale.setScalar(Math.max(0.05, sp.life * 1.4));
          if (sp.life <= 0) { this.scene.remove(sp.mesh); this.splashes.splice(i, 1); }
        }
        return;
      }

      // Animate 3D Gerstner-like Flood Mesh & Scrolling Water Caustics
      this.waterMesh.visible = true;
      this.waterMesh.position.y = 0;
      this.waterMat.color.setHex(isNight ? 0x0C4A6E : 0x1E88A8);
      this.waterMat.map.offset.x = (t * 0.032) % 1;
      this.waterMat.map.offset.y = -(t * 0.038) % 1;

      if (waterTick) {
      const posAttr = this.waterGeo.attributes.position;
      const arr = posAttr.array;
      const base = this.baseVerts;
      const amp = this.getWaveAmp();
      const wl = this.waterLevel;
      const offZ = this.waterMesh.position.z;

      for (let i = 0; i < arr.length; i += 3) {
        const vx = base[i] + this.waterMesh.position.x;
        const vz = base[i + 2] + offZ;
        const w1 = Math.sin(vx * 0.075 + vz * 0.055 + t * 2.15) * 0.48;
        const w2 = Math.cos(vx * 0.048 - vz * 0.095 + t * 1.68) * 0.30;
        const w3 = Math.sin((vx - vz) * 0.135 - t * 2.85) * 0.14;
        arr[i + 1] = wl + amp * (w1 + w2 + w3);
      }
      posAttr.needsUpdate = true;
      }

      // Apply Buoyancy & Drift to Active-City Vehicles (Idle Watercraft, Parked Cars, Traffic, Police)
      for (let i = 0; i < K.Player.vehicles.length; i++) {
        const v = K.Player.vehicles[i];
        if ((v.city || 'ahmedabad') !== activeCity) continue;
        if (v.isWatercraft) {
          if (v !== K.Player.currentVehicle) {
            this.stepWatercraftPhysics(v, dt, 0, 0, 0, 0, 1.0, false, false);
          }
        } else {
          this.applyVehicleBuoyancy(v, dt, v === K.Player.currentVehicle);
        }
      }
      for (let i = 0; i < K.Traffic.vehicles.length; i++) {
        this.applyVehicleBuoyancy(K.Traffic.vehicles[i], dt, false);
      }
      for (let i = 0; i < K.PoliceSystem.cruisers.length; i++) {
        const pc = K.PoliceSystem.cruisers[i];
        this.applyVehicleBuoyancy(pc, dt, pc === K.Player.currentVehicle);
      }

      // Float Loose Street Props (Crates, Cones, Milk Cans, Barricades) on Floodwater!
      for (let i = 0; i < K.Physics.props.length; i++) {
        const pr = K.Physics.props[i];
        if (K.Anime && K.Anime.isFrozenAt(pr.pos.x, pr.pos.z)) continue;
        const wy = this.getWaveHeight(pr.pos.x, pr.pos.z);
        if (wy > 0.35) {
          const targetY = wy - pr.r * 0.25;
          pr.pos.y += (targetY - pr.pos.y) * Math.min(1, dt * 6);
          const cur = this.getCurrentVelocity(pr.pos.x, pr.pos.z);
          pr.vel.x += (cur.cx * 0.9 - pr.vel.x) * dt * 1.4;
          pr.vel.z += (cur.cz * 0.9 - pr.vel.z) * dt * 1.4;
          pr.mesh.position.y = pr.pos.y;
          pr.mesh.rotation.z = Math.sin(t * 2.5 + i) * 0.16;
        }
      }

      // Buoyantly Float NPCs & World Heroes above Deep Water so nobody drowns out of sight
      const floatHumans = K.NPCs.list.concat(K.NPCs.ambientList);
      for (let i = 0; i < floatHumans.length; i++) {
        const h = floatHumans[i];
        if (h.inVehicle || h.knockdownTimer > 0) continue;
        const wy = this.getWaveHeight(h.pos.x, h.pos.z);
        if (wy > 1.15) {
          const swimY = wy - 1.12;
          h.pos.y += (swimY - h.pos.y) * Math.min(1, dt * 8);
        } else if (h.pos.y > 0.01) {
          h.pos.y = Math.max(0, h.pos.y - 6 * dt);
        }
      }
      if (K.Superheroes) {
        for (let i = 0; i < K.Superheroes.worldHeroes.length; i++) {
          const wh = K.Superheroes.worldHeroes[i];
          if (!wh.rig.root.visible || wh.canFly) continue;
          const wy = this.getWaveHeight(wh.pos.x, wh.pos.z);
          if (wy > 1.15) wh.pos.y = wy - 1.12;
          else wh.pos.y = 0;
        }
      }

      // Update Splash Ripples & Water Droplets
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.life -= dt;
        const prog = 1 - Math.max(0, rp.life / rp.maxLife);
        rp.mesh.scale.setScalar(1 + prog * rp.maxScale);
        rp.mesh.material.opacity = (1 - prog) * 0.65;
        rp.mesh.position.y = this.getWaveHeight(rp.mesh.position.x, rp.mesh.position.z) + 0.05;
        if (rp.life <= 0) {
          this.scene.remove(rp.mesh);
          if (rp.mesh.material) rp.mesh.material.dispose();
          this.ripples.splice(i, 1);
        }
      }
      for (let i = this.splashes.length - 1; i >= 0; i--) {
        const sp = this.splashes[i];
        sp.life -= dt;
        sp.vel.y -= 18 * dt;
        sp.mesh.position.addScaledVector(sp.vel, dt);
        sp.mesh.scale.setScalar(Math.max(0.05, sp.life * 1.4));
        if (sp.life <= 0) {
          this.scene.remove(sp.mesh);
          this.splashes.splice(i, 1);
        }
      }

      // Update Flood Boat Race Checkpoints
      if (this.raceActive && this.buoyGroup) {
        this.raceTimer += dt;
        const cp = BOAT_RACE_CHECKPOINTS[this.raceIndex];
        this.buoyGroup.position.set(cp.x, this.getWaveHeight(cp.x, cp.z) + 0.15, cp.z);
        this.buoyGroup.rotation.y = t * 1.8;

        const d = Math.hypot(K.Player.position.x - cp.x, K.Player.position.z - cp.z);
        if (d < 10.5) {
          this.raceIndex++;
          K.AudioFX.cash();
          if (this.raceIndex >= BOAT_RACE_CHECKPOINTS.length) {
            this.raceActive = false;
            this.buoyGroup.visible = false;
            K.Map.clearWaypoint();
            K.Player.addCash(450);
            K.AudioFX.missionComplete();
            K.UI.saveGame();
            K.UI.showToast(`BOAT RACE COMPLETE in ${this.raceTimer.toFixed(1)}s! Won +₹450!`);
          } else {
            const nxt = BOAT_RACE_CHECKPOINTS[this.raceIndex];
            K.Map.setWaypoint(`Boat Race (${this.raceIndex + 1}/${BOAT_RACE_CHECKPOINTS.length}): ${nxt.label}`, nxt.x, nxt.z);
            K.UI.showToast(`Checkpoint ${this.raceIndex}/${BOAT_RACE_CHECKPOINTS.length}! Next: ${nxt.label}`);
          }
        }
      }
    }
  };

  K.Flood = Flood;
})(window.KALUPUR);
