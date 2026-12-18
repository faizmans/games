window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const WEATHER_MODES = [
    { id: 'clear', label: 'Clear', icon: 'bi-brightness-high', rainRate: 0, gripAdd: 0, brakeMult: 1.0, fogAdd: 0 },
    { id: 'monsoon', label: 'Monsoon', icon: 'bi-cloud-rain-fill', rainRate: 0.65, gripAdd: 0.08, brakeMult: 0.82, fogAdd: 0.0014 },
    { id: 'storm', label: 'Heavy Storm', icon: 'bi-cloud-lightning-rain-fill', rainRate: 1.0, gripAdd: 0.14, brakeMult: 0.68, fogAdd: 0.0026 }
  ];

  const Weather = {
    modeIndex: 0,
    rainLines: null,
    rainDrops: [],
    puddles: [],
    lightningTimer: 5,
    flashAlpha: 0,
    scene: null,

    init(scene) {
      this.scene = scene;
      this.puddles = [];
      this.buildRainStreaks(scene);
      this.buildReflectivePuddles(scene);
      this.applyWeatherUI();
    },

    getMode() {
      const m = WEATHER_MODES[this.modeIndex];
      if (K.World && K.World.isDubai()) {
        if (this.modeIndex === 0) return { ...m, label: 'Desert Sun', icon: 'bi-sun-fill', isSandstorm: false };
        if (this.modeIndex === 1) return { ...m, label: 'Haboob Wind', icon: 'bi-wind', gripAdd: 0.05, brakeMult: 0.88, fogAdd: 0.0022, isSandstorm: true };
        return { ...m, label: 'Sandstorm', icon: 'bi-tornado', gripAdd: 0.09, brakeMult: 0.78, fogAdd: 0.0040, isSandstorm: true };
      }
      return m;
    },

    isWet() {
      return this.modeIndex > 0 && !(K.World && K.World.isDubai());
    },

    cycle() {
      this.modeIndex = (this.modeIndex + 1) % WEATHER_MODES.length;
      const m = this.getMode();
      K.AudioFX.setRainAmbience(m.rainRate);
      this.applyWeatherUI();
      if (K.Map && K.Map.setWetRoadSheen) K.Map.setWetRoadSheen(m.rainRate);
      if (K.Main && K.Main.applyTimeMode) K.Main.applyTimeMode();
      K.UI.showToast(`Weather: ${m.label}${m.isSandstorm ? ' — Golden Haboob sandstorm blowing across Dubai!' : m.rainRate > 0 ? ' — Slick roads & hydroplane drift active!' : ''}`);
    },

    applyWeatherUI() {
      const m = this.getMode();
      const lbl = document.getElementById('weather-label');
      const icn = document.getElementById('weather-icon');
      const btn = document.getElementById('btn-weather-toggle');
      if (lbl) lbl.textContent = m.label;
      if (icn) icn.className = `bi ${m.icon}`;
      if (btn) btn.classList.toggle('active', this.modeIndex > 0);
      const inDubai = !!(K.World && K.World.isDubai());
      this.puddles.forEach((p) => { p.visible = !inDubai && this.modeIndex > 0; });
      if (this.rainLines) {
        this.rainLines.visible = this.modeIndex > 0;
        this.rainLines.material.color.setHex(inDubai ? 0xF5C378 : 0xBAE6FD);
        this.rainLines.material.opacity = inDubai ? 0.48 : 0.42;
      }
      if (this.modeIndex === 0 || inDubai) {
        this.flashAlpha = 0;
        const flashEl = document.getElementById('lightning-flash');
        if (flashEl) flashEl.style.opacity = '0';
      }
    },

    buildRainStreaks(scene) {
      const count = K.IS_MOBILE ? 450 : 900;
      const positions = new Float32Array(count * 6);
      this.rainDrops = [];
      for (let i = 0; i < count; i++) {
        const rx = (Math.random() - 0.5) * 95;
        const ry = Math.random() * 34;
        const rz = (Math.random() - 0.5) * 95;
        const spd = 28 + Math.random() * 14;
        this.rainDrops.push({ rx, ry, rz, spd });
        const idx = i * 6;
        positions[idx] = rx; positions[idx + 1] = ry; positions[idx + 2] = rz;
        positions[idx + 3] = rx; positions[idx + 4] = ry - 1.2; positions[idx + 5] = rz;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.42 });
      this.rainLines = new THREE.LineSegments(geo, mat);
      this.rainLines.frustumCulled = false;
      this.rainLines.visible = false;
      scene.add(this.rainLines);
    },

    buildReflectivePuddles(scene) {
      const puddleMat = new THREE.MeshStandardMaterial({
        color: 0x1E293B,
        roughness: 0.05,
        metalness: 0.88,
        transparent: true,
        opacity: 0.65
      });
      const spots = [
        [-14, -52, 4.2], [-66, -10, 4.8], [46, 4, 4.5], [172, 16, 5.2], [174, 72, 4.6],
        [76, 122, 4.4], [-96, 72, 4.8], [-150, -6, 4.0], [-40, 130, 5.0], [136, 108, 3.8],
        [168, 166, 4.5], [-60, -150, 4.5], [124, 62, 4.0], [156, -68, 4.8]
      ];
      spots.forEach(([x, z, r]) => {
        const m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), puddleMat);
        m.rotation.x = -Math.PI / 2;
        m.scale.set(1.3, 0.82, 1);
        m.position.set(x, 0.132, z);
        m.visible = false;
        scene.add(m);
        this.puddles.push(m);
      });
    },

    update(dt, playerPos) {
      const m = this.getMode();
      if (this.modeIndex === 0) return;

      // Update 3D Rain Streaks centered around player
      const posAttr = this.rainLines.geometry.attributes.position;
      const arr = posAttr.array;
      const isSand = !!m.isSandstorm;
      const windX = isSand ? (this.modeIndex === 2 ? 26.0 : 14.0) : (this.modeIndex === 2 ? 7.5 : 2.2);
      const streakLen = isSand ? 0.35 : (this.modeIndex === 2 ? 1.85 : 1.25);
      const fallMult = isSand ? 0.18 : (this.modeIndex === 2 ? 1.35 : 0.95);

      for (let i = 0; i < this.rainDrops.length; i++) {
        const d = this.rainDrops[i];
        d.ry -= d.spd * fallMult * dt;
        d.rx += windX * dt;
        if (d.ry < 0) {
          d.ry = 30 + Math.random() * 6;
          d.rx = (Math.random() - 0.5) * 95;
          d.rz = (Math.random() - 0.5) * 95;
        }
        const wx = playerPos.x + d.rx;
        const wz = playerPos.z + d.rz;
        const idx = i * 6;
        arr[idx] = wx;
        arr[idx + 1] = d.ry;
        arr[idx + 2] = wz;
        arr[idx + 3] = wx + windX * (isSand ? 0.10 : 0.04);
        arr[idx + 4] = d.ry - streakLen;
        arr[idx + 5] = wz;
      }
      posAttr.needsUpdate = true;

      // Tire Water Spray (Ahmedabad Monsoon) or Golden Sand Plume (Dubai Haboob)
      const pv = K.Player.currentVehicle;
      if (pv && !pv.isTrain && K.Player.speed > 5 && Math.random() < (this.modeIndex === 2 ? 0.65 : 0.4)) {
        const fx = Math.sin(pv.rotationY), fz = Math.cos(pv.rotationY);
        K.Physics.spawnDust(pv.position.x - fx * 1.25, (pv.position.y || 0) + 0.16, pv.position.z - fz * 1.25, isSand ? 0xE2B87A : 0xBAE6FD);
      }

      // Periodic Lightning Flashes & Thunder in Heavy Storm
      const flashEl = document.getElementById('lightning-flash');
      if (this.modeIndex === 2 && !isSand) {
        this.lightningTimer -= dt;
        if (this.lightningTimer <= 0) {
          this.lightningTimer = 7 + Math.random() * 11;
          this.flashAlpha = 0.85;
          K.AudioFX.thunder();
        }
      }
      if (this.flashAlpha > 0) {
        this.flashAlpha = Math.max(0, this.flashAlpha - dt * 3.5);
        if (flashEl) flashEl.style.opacity = String(this.flashAlpha);
      } else if (flashEl && flashEl.style.opacity !== '0') {
        flashEl.style.opacity = '0';
      }
    }
  };

  K.Weather = Weather;
})(window.KALUPUR);
