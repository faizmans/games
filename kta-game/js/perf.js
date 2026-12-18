window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const PROFILES = {
    cool: {
      id: 'cool',
      label: 'Cool (No Heat)',
      maxDpr: 0.95,
      targetFps: 30,
      idleFps: 18,
      shadowEnabled: true,
      shadowSize: 512,
      shadowInterval: 2,
      farClip: 420,
      minimapHz: 10,
      hudHz: 8,
      waterHz: 14,
      lodDist: 75,
      maxParticles: 26,
      substeps: 2,
      envIntensity: 0.88
    },
    balanced: {
      id: 'balanced',
      label: 'Balanced',
      maxDpr: 1.25,
      targetFps: 45,
      idleFps: 24,
      shadowEnabled: true,
      shadowSize: 1024,
      shadowInterval: 1,
      farClip: 620,
      minimapHz: 18,
      hudHz: 15,
      waterHz: 26,
      lodDist: 135,
      maxParticles: 52,
      substeps: 3,
      envIntensity: 1.15
    },
    ultra: {
      id: 'ultra',
      label: 'Ultra Realism',
      maxDpr: 1.65,
      targetFps: 60,
      idleFps: 30,
      shadowEnabled: true,
      shadowSize: 2048,
      shadowInterval: 1,
      farClip: 820,
      minimapHz: 30,
      hudHz: 24,
      waterHz: 55,
      lodDist: 260,
      maxParticles: 84,
      substeps: 4,
      envIntensity: 1.35
    }
  };

  const Perf = {
    mode: K.IS_MOBILE ? 'cool' : 'ultra',
    renderer: null,
    scene: null,
    sunLight: null,
    camera: null,
    envMap: null,

    // Frame pacing, Long-Play Thermal Governor & Idle Cool-Down state
    paused: false,
    modalOpen: false,
    lastFrameMs: 0,
    fpsAvg: 60,
    renderMsAvg: 8,
    slowStreak: 0,
    coolStreak: 0,
    dprScale: 1.0,
    thermalLevel: 0, // 0 = Nominal, 1 = Eco DPR trim, 2 = Deep Cool (Shadows paused)
    idleSec: 0,
    isIdle: false,
    frameCount: 0,
    sessionMinutes: 0,

    // Sub-system throttle clocks
    minimapAccum: 0,
    hudAccum: 0,
    waterAccum: 0,
    fpsUiAccum: 0,

    // Shared GPU Geometry & Material Caches (Prevents GC pauses & shader recompiles!)
    geoCache: {},
    matCache: {},

    init(renderer, scene, sunLight, savedMode, camera) {
      this.renderer = renderer;
      this.scene = scene;
      this.sunLight = sunLight;
      this.camera = camera || null;
      this.paused = false;
      this.modalOpen = false;
      this.dprScale = 1.0;
      this.thermalLevel = 0;
      this.idleSec = 0;
      this.isIdle = false;
      this.frameCount = 0;
      this.fpsAvg = K.IS_MOBILE ? 30 : 60;

      // Manual shadow-map control: allows skipping shadow pass on idle/alternate frames (massive mobile heat reduction!)
      if (renderer && renderer.shadowMap) {
        renderer.shadowMap.autoUpdate = false;
        renderer.shadowMap.needsUpdate = true;
      }

      // Build lightweight procedural sky+city PBR environment map once (0 runtime cost!)
      this.buildProceduralEnvMap(renderer, scene, '#1E2538', '#D97B43', '#38BDF8');

      // Choose saved quality or smart thermal default (Cool on mobile, Ultra on desktop)
      const initial = (savedMode && PROFILES[savedMode]) ? savedMode : (K.IS_MOBILE ? 'cool' : 'ultra');
      this.setMode(initial, true);

      // Pause WebGL + audio instantly when app goes to background (prevents pocket heating!)
      document.addEventListener('visibilitychange', () => {
        this.paused = document.hidden;
        if (this.paused) {
          try { if (K.AudioFX && K.AudioFX.ctx && K.AudioFX.ctx.state === 'running') K.AudioFX.ctx.suspend(); } catch (_) {}
        } else {
          this.lastFrameMs = performance.now();
          this.idleSec = 0;
          try {
            if (K.AudioFX && !K.AudioFX.muted && K.AudioFX.ctx && K.AudioFX.ctx.state === 'suspended') {
              K.AudioFX.ctx.resume();
            }
          } catch (_) {}
        }
      });

      // Track user activity to exit Idle Thermal Nap immediately on touch/key/mouse
      const wake = () => { this.idleSec = 0; this.isIdle = false; };
      window.addEventListener('pointerdown', wake, { passive: true });
      window.addEventListener('keydown', wake, { passive: true });
    },

    getProfile() {
      return PROFILES[this.mode] || PROFILES.cool;
    },

    applyDprAndClip() {
      const p = this.getProfile();
      if (this.renderer) {
        const dpr = Math.max(0.65, Math.min(window.devicePixelRatio || 1, p.maxDpr) * this.dprScale);
        this.renderer.setPixelRatio(dpr);
        const allowShadows = p.shadowEnabled && this.thermalLevel < 2;
        this.renderer.shadowMap.enabled = allowShadows;
        if (allowShadows) this.renderer.shadowMap.needsUpdate = true;
      }
      if (this.camera) {
        const inDubai = K.World && K.World.activeCity === 'dubai';
        const wantFar = inDubai ? Math.max(p.farClip, 560) : p.farClip;
        if (Math.abs(this.camera.far - wantFar) > 5) {
          this.camera.far = wantFar;
          this.camera.updateProjectionMatrix();
        }
      }
    },

    setMode(modeId, silent = false) {
      if (!PROFILES[modeId]) return;
      this.mode = modeId;
      this.dprScale = 1.0;
      this.thermalLevel = 0;
      this.slowStreak = 0;
      this.coolStreak = 0;
      const p = this.getProfile();

      this.applyDprAndClip();
      if (this.sunLight && this.sunLight.shadow) {
        if (this.sunLight.shadow.mapSize.width !== p.shadowSize) {
          this.sunLight.shadow.mapSize.width = p.shadowSize;
          this.sunLight.shadow.mapSize.height = p.shadowSize;
          if (this.sunLight.shadow.map) {
            this.sunLight.shadow.map.dispose();
            this.sunLight.shadow.map = null;
          }
        }
        const sd = modeId === 'cool' ? 44 : modeId === 'balanced' ? 62 : 82;
        this.sunLight.shadow.camera.left = -sd;
        this.sunLight.shadow.camera.right = sd;
        this.sunLight.shadow.camera.top = sd;
        this.sunLight.shadow.camera.bottom = -sd;
        this.sunLight.shadow.camera.updateProjectionMatrix();
        if (this.renderer && this.renderer.shadowMap) this.renderer.shadowMap.needsUpdate = true;
      }

      this.syncUI();
      if (!silent) {
        if (K.UI && K.UI.saveGame) K.UI.saveGame();
        if (K.UI && K.UI.showToast) {
          K.UI.showToast(modeId === 'cool'
            ? 'Thermal Mode: COOL (30 FPS Anti-Heat Engine — Play Long Sessions Safely!)'
            : modeId === 'balanced'
              ? 'Graphics Mode: BALANCED (Crisp 45 FPS + High Detail)'
              : 'Graphics Mode: ULTRA REALISM (Full 60 FPS + HD Reflections)');
        }
      }
    },

    cycleMode() {
      const order = ['cool', 'balanced', 'ultra'];
      const nxt = order[(order.indexOf(this.mode) + 1) % order.length];
      this.setMode(nxt);
    },

    // Precompute crisp HDR-style procedural sky + sun + city horizon reflection map
    buildProceduralEnvMap(renderer, scene, skyTop, skyBot, accentHex) {
      try {
        const c = document.createElement('canvas');
        c.width = 256; c.height = 128;
        const ctx = c.getContext('2d');
        const grd = ctx.createLinearGradient(0, 0, 0, 128);
        grd.addColorStop(0.0, skyTop);
        grd.addColorStop(0.46, skyBot);
        grd.addColorStop(0.52, '#2B2623');
        grd.addColorStop(1.0, '#121318');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, 256, 128);

        const sunG = ctx.createRadialGradient(72, 34, 2, 72, 34, 24);
        sunG.addColorStop(0, '#FFFFFF');
        sunG.addColorStop(0.35, '#FFF3D1');
        sunG.addColorStop(1, 'rgba(255,210,140,0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(42, 6, 60, 60);

        ctx.fillStyle = 'rgba(255, 224, 150, 0.22)';
        for (let x = 0; x < 256; x += 14) {
          const bh = 4 + ((x * 29) % 10);
          ctx.fillRect(x, 62 - bh, 10, bh);
        }
        ctx.fillStyle = accentHex;
        ctx.globalAlpha = 0.25;
        ctx.fillRect(150, 56, 36, 4);
        ctx.globalAlpha = 1.0;

        const tex = new THREE.CanvasTexture(c);
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.encoding = THREE.sRGBEncoding;

        if (THREE.PMREMGenerator) {
          const pmrem = new THREE.PMREMGenerator(renderer);
          pmrem.compileEquirectangularShader();
          const rt = pmrem.fromEquirectangular(tex);
          if (this.envMap) this.envMap.dispose();
          this.envMap = rt.texture;
          scene.environment = this.envMap;
          tex.dispose();
          pmrem.dispose();
        } else {
          scene.environment = tex;
        }
      } catch (_) {}
    },

    // Smart Frame Pacing Gate:
    // - Fullscreen Modal / Flight Screen open -> 12 FPS (GPU actively cools down!)
    // - Stationary Idle > 4s -> 18–24 FPS Idle Nap
    // - Active Play -> Respects Cool (30) / Balanced (45) / Ultra (60) cap!
    shouldRenderFrame(nowMs) {
      if (this.paused) return false;
      const p = this.getProfile();
      const modalActive = document.querySelectorAll('.modal.show').length > 0 ||
        (K.World && K.World.isFlyingTransition);
      this.modalOpen = modalActive;

      let effectiveFps = p.targetFps;
      if (modalActive) effectiveFps = 12;
      else if (this.isIdle && K.IS_MOBILE) effectiveFps = p.idleFps;

      if (effectiveFps >= 60) {
        this.recordFrame(nowMs);
        return true;
      }
      const minStep = (1000 / effectiveFps) - 1.5;
      if (nowMs - this.lastFrameMs < minStep) return false;
      this.recordFrame(nowMs);
      return true;
    },

    recordFrame(nowMs) {
      const elapsed = nowMs - (this.lastFrameMs || nowMs);
      this.lastFrameMs = nowMs;
      this.frameCount++;
      if (elapsed > 2 && elapsed < 250) {
        const instFps = 1000 / elapsed;
        this.fpsAvg = this.fpsAvg * 0.90 + instFps * 0.10;
        const p = this.getProfile();
        // Long-play Thermal Auto-Governor: if real FPS stays below target or GPU stalls, step down cleanly!
        if (!this.modalOpen && !this.isIdle) {
          if (this.fpsAvg < p.targetFps * 0.72) {
            this.slowStreak += elapsed * 0.001;
            this.coolStreak = 0;
            if (this.slowStreak > 3.2) {
              this.slowStreak = 0;
              if (this.dprScale > 0.75) {
                this.dprScale = Math.max(0.72, this.dprScale - 0.10);
                this.thermalLevel = Math.max(this.thermalLevel, 1);
                this.applyDprAndClip();
              } else if (this.thermalLevel < 2 && K.IS_MOBILE) {
                this.thermalLevel = 2; // Deep Cool: pause real-time shadows to drop GPU heat sharply
                this.applyDprAndClip();
              }
            }
          } else if (this.fpsAvg > p.targetFps * 0.92 && this.thermalLevel > 0) {
            this.coolStreak += elapsed * 0.001;
            this.slowStreak = Math.max(0, this.slowStreak - elapsed * 0.0008);
            if (this.coolStreak > 12.0 && this.thermalLevel === 1 && this.dprScale < 0.96) {
              this.coolStreak = 0;
              this.dprScale = Math.min(1.0, this.dprScale + 0.08);
              if (this.dprScale >= 0.98) this.thermalLevel = 0;
              this.applyDprAndClip();
            }
          }
        }
      }
    },

    // Schedule shadow-map updates smartly (every N frames while moving, skipped when idle/modal!)
    scheduleShadowPass(playerMoving) {
      if (!this.renderer || !this.renderer.shadowMap || !this.renderer.shadowMap.enabled) return;
      if (this.modalOpen || this.isIdle) {
        this.renderer.shadowMap.needsUpdate = false;
        return;
      }
      const p = this.getProfile();
      const interval = playerMoving ? p.shadowInterval : Math.max(3, p.shadowInterval * 2);
      this.renderer.shadowMap.needsUpdate = (this.frameCount % interval === 0);
    },

    getPhysicsSubsteps(speed) {
      const base = this.getProfile().substeps || 3;
      if (this.isIdle) return 1;
      if (speed > 18) return Math.min(4, base + 1);
      return base;
    },

    tickThrottles(dt, playerMoving = true) {
      const p = this.getProfile();
      if (playerMoving) {
        this.idleSec = 0;
        this.isIdle = false;
      } else {
        this.idleSec += dt;
        if (this.idleSec > 4.2) this.isIdle = true;
      }
      this.sessionMinutes += dt / 60;

      this.minimapAccum += dt;
      this.hudAccum += dt;
      this.waterAccum += dt;
      this.fpsUiAccum += dt;

      const flags = {
        minimap: !this.modalOpen && this.minimapAccum >= (1 / (this.isIdle ? 4 : p.minimapHz)),
        hud: this.hudAccum >= (1 / p.hudHz),
        water: !this.modalOpen && this.waterAccum >= (1 / (this.isIdle ? 8 : p.waterHz))
      };
      if (flags.minimap) this.minimapAccum = 0;
      if (flags.hud) this.hudAccum = 0;
      if (flags.water) this.waterAccum = 0;

      if (this.fpsUiAccum >= 0.85) {
        this.fpsUiAccum = 0;
        const badge = document.getElementById('hud-fps-pill');
        if (badge) {
          const fps = Math.round(this.fpsAvg);
          const tag = this.thermalLevel >= 2 ? 'ECO ❄' : this.isIdle ? 'IDLE ❄' : (this.mode === 'cool' ? 'COOL ❄' : this.mode === 'balanced' ? 'BAL' : 'ULTRA');
          badge.textContent = `${fps} FPS · ${tag}`;
        }
      }
      return flags;
    },

    withinLOD(x, z, refPos, scale = 1.0) {
      const lim = this.getProfile().lodDist * scale;
      const dx = x - refPos.x, dz = z - refPos.z;
      return (dx * dx + dz * dz) <= lim * lim;
    },

    getGeo(key, factoryFn) {
      if (!this.geoCache[key]) this.geoCache[key] = factoryFn();
      return this.geoCache[key];
    },

    getMat(key, factoryFn) {
      if (!this.matCache[key]) this.matCache[key] = factoryFn();
      return this.matCache[key];
    },

    syncUI() {
      const p = this.getProfile();
      const lbl = document.getElementById('perf-label');
      if (lbl) lbl.textContent = p.label;
      const btn = document.getElementById('btn-perf-toggle');
      if (btn) btn.classList.toggle('active', this.mode === 'cool');
      const mBtn = document.getElementById('m-btn-perf');
      if (mBtn) mBtn.innerHTML = `<i class="bi bi-thermometer-snow text-info"></i>${p.label}`;
      ['cool', 'balanced', 'ultra'].forEach((id) => {
        const pb = document.getElementById(`phone-perf-${id}`);
        if (pb) pb.className = `btn btn-sm flex-fill py-1 ${this.mode === id ? 'btn-sandstone' : 'btn-subtle'}`;
      });
    }
  };

  K.Perf = Perf;
})(window.KALUPUR);
