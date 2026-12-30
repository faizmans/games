window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Real asset manifest preloaded via Promise.all / onload / document.fonts / offscreen canvas
  const ASSET_MANIFEST = {
    images: [
      { url: 'assets/zyrac-logo.png', label: 'ZYRAC Studio Emblem' }
    ],
    fonts: [
      { desc: '700 1em "Space Grotesk"', label: 'Space Grotesk Display' },
      { desc: '600 1em "Inter"',         label: 'Inter UI Font' },
      { desc: '700 1em "JetBrains Mono"', label: 'JetBrains Mono Telemetry' }
    ],
    audioFiles: [
      // Any optional external audio URLs added here are preloaded with onload/onerror + timeout fallback!
    ]
  };

  function withTimeout(promise, ms, fallbackVal) {
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(val);
      };
      const timer = setTimeout(() => done(fallbackVal), ms);
      promise.then(done).catch(() => done(fallbackVal));
    });
  }

  const Preloader = {
    active: true,
    ready: false,
    dismissed: false,
    onEnterCallback: null,
    _keyHandler: null,

    // Real Dynamic Asset Tracking Counters (ZERO fake timers!)
    totalUnits: 0,
    completedUnits: 0,
    failedAssets: [],
    loadedAssets: [],
    imageCache: {},
    audioCache: {},
    currentPct: 0,

    init() {
      this.active = true;
      this.ready = false;
      this.dismissed = false;
      this.totalUnits = 0;
      this.completedUnits = 0;
      this.failedAssets = [];
      this.loadedAssets = [];
      this.currentPct = 0;

      // 3-Way Graphics Quality Switches
      ['cool', 'balanced', 'ultra'].forEach((mode) => {
        const btn = document.getElementById(`pre-perf-${mode}`);
        if (!btn) return;
        btn.addEventListener('click', () => {
          if (K.Perf && K.Perf.setMode) K.Perf.setMode(mode, true);
          this.syncPerfPills(mode);
          if (K.IS_MOBILE && navigator && navigator.vibrate) {
            try { navigator.vibrate(14); } catch (_) {}
          }
        });
      });

      const enterBtn = document.getElementById('pre-enter-btn');
      if (enterBtn) enterBtn.addEventListener('click', () => this.enterWorld());

      this._keyHandler = (e) => {
        if (!this.active || this.dismissed) return;
        if (this.ready && (e.code === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          this.enterWorld();
        }
      };
      window.addEventListener('keydown', this._keyHandler);

      this.syncPerfPills(K.Perf ? K.Perf.mode : (K.IS_MOBILE ? 'cool' : 'ultra'));
      this.updateProgressUI('Preparing asset manifest...', 'Checking images, fonts, PBR textures & audio');
    },

    getStats() {
      return {
        total: this.totalUnits,
        loaded: this.completedUnits,
        failed: this.failedAssets.length,
        pct: this.currentPct,
        ready: this.ready
      };
    },

    syncPerfPills(activeMode) {
      ['cool', 'balanced', 'ultra'].forEach((m) => {
        const el = document.getElementById(`pre-perf-${m}`);
        if (el) el.classList.toggle('active', m === activeMode);
      });
    },

    // Yields one paint frame so the browser visibly renders the real CSS progress bar transition
    nextFrame() {
      return new Promise((resolve) => requestAnimationFrame(() => resolve()));
    },

    updateProgressUI(statusTitle, statusSub) {
      const pct = this.totalUnits > 0
        ? Math.min(100, Math.round((this.completedUnits / this.totalUnits) * 100))
        : 0;
      this.currentPct = pct;

      const bar = document.getElementById('pre-bar-fill');
      const num = document.getElementById('pre-pct-num');
      const cnt = document.getElementById('pre-asset-count');
      const tEl = document.getElementById('pre-stage-title');
      const sEl = document.getElementById('pre-stage-sub');

      if (bar) bar.style.width = `${pct}%`;
      if (num) num.textContent = `${pct}%`;
      if (cnt && this.totalUnits > 0) cnt.textContent = `${this.completedUnits} / ${this.totalUnits}`;
      if (tEl && statusTitle) tEl.textContent = statusTitle;
      if (sEl && statusSub) sEl.textContent = statusSub;
    },

    markUnitDone(id, ok, statusTitle, statusSub, warnMsg) {
      this.completedUnits = Math.min(this.totalUnits, this.completedUnits + 1);
      if (ok) {
        this.loadedAssets.push(id);
      } else {
        this.failedAssets.push(id);
        console.warn(`[Preloader] Asset fallback (continuing): ${id}`, warnMsg || '');
      }
      this.updateProgressUI(statusTitle, statusSub);
    },

    // =========================================================================
    // REAL INDIVIDUAL ASSET LOADERS (ALWAYS RESOLVE — NEVER STUCK AT 99%!)
    // =========================================================================
    loadImageAsset(entry) {
      const url = typeof entry === 'string' ? entry : entry.url;
      const label = (typeof entry === 'object' && entry.label) ? entry.label : url;
      return withTimeout(new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          this.imageCache[url] = img;
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {}).finally(() => resolve({ ok: true, id: url }));
          } else {
            resolve({ ok: true, id: url });
          }
        };
        img.onerror = (err) => resolve({ ok: false, id: url, err: err && err.type ? err.type : 'load error' });
        img.src = url;
      }), 6000, { ok: false, id: url, err: 'image timeout' }).then((res) => {
        this.markUnitDone(res.id, res.ok, 'Loading images...', label, res.err);
        return res;
      });
    },

    loadFontAsset(entry) {
      const desc = entry.desc;
      const label = entry.label || desc;
      if (!document.fonts || typeof document.fonts.load !== 'function') {
        this.markUnitDone(desc, true, 'Loading typography...', label);
        return Promise.resolve({ ok: true, id: desc });
      }
      return withTimeout(
        document.fonts.load(desc).then(() => ({ ok: true, id: desc })),
        3500,
        { ok: false, id: desc, err: 'font timeout (using fallback stack)' }
      ).then((res) => {
        this.markUnitDone(res.id, res.ok, 'Loading typography...', label, res.err);
        return res;
      });
    },

    loadAudioAsset(entry) {
      const url = typeof entry === 'string' ? entry : entry.url;
      const label = (typeof entry === 'object' && entry.label) ? entry.label : url;
      return withTimeout(new Promise((resolve) => {
        try {
          const audio = new Audio();
          audio.preload = 'auto';
          const finish = (ok, err) => {
            audio.oncanplaythrough = null;
            audio.onloadeddata = null;
            audio.onerror = null;
            if (ok) this.audioCache[url] = audio;
            resolve({ ok, id: url, err });
          };
          audio.oncanplaythrough = () => finish(true);
          audio.onloadeddata = () => finish(true);
          audio.onerror = () => finish(false, 'audio decode/network error');
          audio.src = url;
          audio.load();
        } catch (err) {
          resolve({ ok: false, id: url, err });
        }
      }), 5000, { ok: false, id: url, err: 'audio timeout' }).then((res) => {
        this.markUnitDone(res.id, res.ok, 'Loading audio...', label, res.err);
        return res;
      });
    },

    // =========================================================================
    // MASTER REAL ASYNC PRELOAD PIPELINE (IMAGES + FONTS + AUDIO + CANVAS PBR)
    // =========================================================================
    async preloadAssets(worldTaskCount = 7) {
      const T = K.Textures;
      const canvasTasks = [];
      if (T) {
        canvasTasks.push(
          { id: 'tex:asphalt_kalupur', label: 'Baking Kalupur asphalt & PBR roughness maps...', fn: () => { T.createAsphaltTexture('arterial'); T.createAsphaltTexture('city'); T.createAsphaltTexture('lane'); if (T.createAsphaltPBRMaps) { T.createAsphaltPBRMaps('arterial'); T.createAsphaltPBRMaps('city'); } } },
          { id: 'tex:sidewalk_kerbs',  label: 'Baking sidewalks, kerbs & junction aprons...',    fn: () => { T.createJunctionTexture(); T.createSidewalkTexture(); T.createKerbTexture(); T.createRoadArrowTexture('straight'); T.createRoadArrowTexture('turn'); if (T.createSidewalkPBRMaps) T.createSidewalkPBRMaps(); } },
          { id: 'tex:oldcity_pbr',     label: 'Baking Old City plaster, glass & sandstone PBR...', fn: () => { T.createSandstoneTexture('#C4A17A'); if (T.createBuildingPBRMaps) T.createBuildingPBRMaps(); if (T.createSandstonePBRMaps) T.createSandstonePBRMaps(); if (T.createGroundPBRMaps) T.createGroundPBRMaps('#35312D', 'rgba(220,205,186,0.045)', 'amd_city'); } },
          { id: 'tex:dubai_pbr',       label: 'Baking Dubai superhighway & glass tower PBR...',   fn: () => { T.createDubaiAsphaltTexture('arterial'); T.createDubaiAsphaltTexture('city'); T.createDubaiJunctionTexture(); if (T.createDubaiSkyscraperPBR) T.createDubaiSkyscraperPBR('#1A2E47'); } },
          { id: 'tex:brand_glows',     label: 'Baking ZYRAC signage & volumetric glows...',       fn: () => { T.createGlowSprite('#FDE68A'); T.createGlowSprite('#38BDF8'); T.createGlowSprite('#EF4444'); T.createLicensePlate('GJ-01 ZR 2026', false); } },
          { id: 'tex:veh_sprites25d',  label: 'Pre-rendering layered 2.5D Ahmedabad vehicle sprites...', fn: () => {
            if (K.Sprites25D && K.Sprites25D.createOffscreenVehicleSprite) {
              K.Sprites25D.createOffscreenVehicleSprite('Auto-Rickshaw', 0x15803D);
              K.Sprites25D.createOffscreenVehicleSprite('Hatchback', 0xF8FAFC);
              K.Sprites25D.createOffscreenVehicleSprite('Scooter', 0xCBD5E1);
              K.Sprites25D.createOffscreenVehicleSprite('BRTS Bus', 0x0284C7);
              K.Sprites25D.createOffscreenVehicleSprite('AMTS Bus', 0xDC2626);
              K.Sprites25D.createOffscreenVehicleSprite('Gujarat Police', 0xF8FAFC, { isPolice: true });
              K.Sprites25D.createSoftDropShadowTexture();
              K.Sprites25D.createHeadlightConeTexture();
            }
          } }
        );
      }
      const audioSynthTaskCount = (K.AudioFX && typeof K.AudioFX.preloadSynthCaches === 'function') ? 1 : 0;

      // Exact total real units: Images + Fonts + Audio Files + Synth Buffers + Offscreen Canvas Textures + World/Shader Tasks!
      this.totalUnits =
        ASSET_MANIFEST.images.length +
        ASSET_MANIFEST.fonts.length +
        ASSET_MANIFEST.audioFiles.length +
        audioSynthTaskCount +
        canvasTasks.length +
        worldTaskCount;
      this.completedUnits = 0;
      this.updateProgressUI('Loading images & fonts...', `0 / ${this.totalUnits} assets ready`);
      await this.nextFrame();

      // 1. Preload all Images, Web Fonts, and Audio Files concurrently via Promise.all!
      const parallelPromises = []
        .concat(ASSET_MANIFEST.images.map((im) => this.loadImageAsset(im)))
        .concat(ASSET_MANIFEST.fonts.map((fn) => this.loadFontAsset(fn)))
        .concat(ASSET_MANIFEST.audioFiles.map((au) => this.loadAudioAsset(au)));

      await Promise.all(parallelPromises);

      // 2. Precompute Audio Synth PCM Buffers (Zero Autoplay Violation!)
      if (audioSynthTaskCount > 0) {
        await this.nextFrame();
        try {
          K.AudioFX.preloadSynthCaches();
          this.markUnitDone('audio:synth_buffers', true, 'Preparing audio engine...', 'Engine, rain & ballistic PCM buffers cached');
        } catch (err) {
          this.markUnitDone('audio:synth_buffers', false, 'Preparing audio engine...', 'Audio buffer fallback active', err);
        }
      }

      // 3. Asynchronously Bake All Offscreen Canvas & PBR Roughness/Bump Textures (with frame yields!)
      for (let i = 0; i < canvasTasks.length; i++) {
        const task = canvasTasks[i];
        this.updateProgressUI('Loading textures...', task.label);
        await this.nextFrame();
        try {
          task.fn();
          this.markUnitDone(task.id, true, 'Loading textures...', task.label);
        } catch (err) {
          this.markUnitDone(task.id, false, 'Loading textures...', task.label, err);
        }
      }
    },

    // Runs a real tracked world-building / shader-compilation stage with error fallback!
    async runStageTask(id, statusTitle, statusSub, taskFn) {
      this.updateProgressUI(statusTitle, statusSub);
      await this.nextFrame();
      try {
        await taskFn();
        this.markUnitDone(id, true, statusTitle, statusSub);
      } catch (err) {
        this.markUnitDone(id, false, statusTitle, `${statusSub} (recovered)`, err);
      }
    },

    // Backward-compatible status helper if any module calls setStage
    setStage(_pct, _tag, headline, subline) {
      this.updateProgressUI(headline || 'Loading...', subline || '');
    },

    markReady(onEnter) {
      this.onEnterCallback = onEnter;
      if (this.totalUnits > 0) this.completedUnits = this.totalUnits;
      this.ready = true;
      this.updateProgressUI(
        'Ready',
        K.IS_MOBILE
          ? 'All assets & GPU shaders compiled — tap PLAY / START'
          : 'All assets & GPU shaders compiled — click PLAY / START or press Enter'
      );

      const btn = document.getElementById('pre-enter-btn');
      const pre = document.getElementById('zyrac-preloader');
      if (btn) {
        btn.disabled = false;
        btn.classList.add('is-ready');
      }
      if (pre) pre.classList.add('is-ready');
    },

    enterWorld() {
      if (!this.ready || this.dismissed) return;
      this.dismissed = true;
      this.active = false;
      if (this._keyHandler) window.removeEventListener('keydown', this._keyHandler);

      // Unlock Web Audio API safely inside user gesture!
      try {
        if (K.AudioFX) {
          if (K.AudioFX.unlockOnUserGesture) K.AudioFX.unlockOnUserGesture();
          else K.AudioFX.ensure();
          if (K.AudioFX.fountainChime) K.AudioFX.fountainChime();
        }
      } catch (_) {}

      // Start the live game loop immediately BEFORE fading out so zero frames flicker!
      if (typeof this.onEnterCallback === 'function') {
        this.onEnterCallback();
      }

      const pre = document.getElementById('zyrac-preloader');
      document.body.classList.remove('preloader-active');
      if (pre) {
        pre.classList.add('is-exiting');
        const hideDone = () => {
          pre.style.display = 'none';
          pre.removeEventListener('transitionend', hideDone);
        };
        pre.addEventListener('transitionend', hideDone);
        setTimeout(hideDone, 620);
      }
    }
  };

  K.Preloader = Preloader;
})(window.KALUPUR);
