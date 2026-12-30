window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const AudioFX = {
    ctx: null,
    masterGain: null,
    muted: false,
    radioOn: false,
    radioTimer: null,
    engineOsc: null,
    engineSub: null,
    engineHarm: null,
    engineShaper: null,
    engineTurbo: null,
    engineTurboGain: null,
    engineNoise: null,
    engineNoiseGain: null,
    engineFilter: null,
    engineGain: null,
    engineType: null,
    _lastGear: 1,
    _wasThrottle: false,
    _revBeepAccum: 0,
    _driftNoise: null,
    _driftGain: null,
    _shaperCurve: null,
    rainNode: null,
    rainGain: null,
    waveNode: null,
    waveGain: null,

    _rainPcm: null,
    _gunPcm: null,
    _prewarmed: false,

    // Precomputes procedural audio distortion curves & noise buffers safely BEFORE Web Audio unlock!
    preloadSynthCaches() {
      if (this._prewarmed) return true;
      const samples = 256;
      const curve = new Float32Array(samples);
      for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * 2.4);
      }
      this._shaperCurve = curve;
      const rLen = 44100;
      const rain = new Float32Array(rLen);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < rLen; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        rain[i] = (b0 + b1 + b2 + w * 0.018) * 0.35;
      }
      this._rainPcm = rain;
      const gun = new Float32Array(11025);
      for (let i = 0; i < gun.length; i++) gun[i] = (Math.random() * 2 - 1) * Math.exp(-i / 2200);
      this._gunPcm = gun;
      this._prewarmed = true;
      return true;
    },

    // Safely creates & unlocks Web Audio API inside a direct user click / tap gesture!
    unlockOnUserGesture() {
      try {
        const c = this.ensure();
        if (c && c.state === 'suspended') {
          const res = c.resume();
          if (res && typeof res.catch === 'function') res.catch(() => {});
        }
        return !!(c && c.state !== 'closed');
      } catch (err) {
        console.warn('[AudioFX] Web Audio unlock skipped:', err);
        return false;
      }
    },

    init(savedMuted) {
      this.muted = !!savedMuted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, this.ctx.currentTime);
      }
      this.syncUI();
    },

    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          this.ctx = new AC();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.muted ? 0 : 1;
          this.masterGain.connect(this.ctx.destination);
        }
      }
      if (this.ctx && this.ctx.state === 'suspended' && !this.muted) {
        this.ctx.resume();
      }
      return this.ctx;
    },

    getOut() {
      const c = this.ensure();
      return (this.masterGain || (c && c.destination));
    },

    setMuted(flag, silent = false) {
      this.muted = !!flag;
      if (this.ctx && this.masterGain) {
        try {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setTargetAtTime(this.muted ? 0.0 : 1.0, now, 0.015);
          if (!this.muted && this.ctx.state === 'suspended') this.ctx.resume();
        } catch (_) {}
      }
      this.syncUI();
      if (!silent) {
        if (K.UI && K.UI.saveGame) K.UI.saveGame();
        if (K.UI && K.UI.showToast) {
          K.UI.showToast(this.muted ? 'All Game Audio Muted' : 'Game Audio Unmuted');
        }
      }
      return this.muted;
    },

    toggleMute() {
      return this.setMuted(!this.muted);
    },

    syncUI() {
      const btn = document.getElementById('btn-mute-toggle');
      const icn = document.getElementById('mute-icon');
      const lbl = document.getElementById('mute-label');
      if (btn) {
        btn.classList.toggle('active', this.muted);
        btn.setAttribute('aria-pressed', String(this.muted));
        btn.title = this.muted ? 'Unmute All Game Audio' : 'Mute All Game Audio';
      }
      if (icn) icn.className = this.muted ? 'bi bi-volume-mute-fill text-danger' : 'bi bi-volume-up-fill text-info';
      if (lbl) lbl.textContent = this.muted ? 'Muted' : 'Sound';
      const mBtn = document.getElementById('m-btn-mute');
      if (mBtn) {
        mBtn.classList.toggle('active', this.muted);
        mBtn.innerHTML = this.muted
          ? '<i class="bi bi-volume-mute-fill text-danger"></i>Audio: OFF'
          : '<i class="bi bi-volume-up-fill text-info"></i>Audio: ON';
      }
    },

    getEngineShaperCurve() {
      if (this._shaperCurve) return this._shaperCurve;
      const n = 256, curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.tanh(x * 2.4); // Warm analog exhaust saturation!
      }
      this._shaperCurve = curve;
      return curve;
    },

    // Authentic Real-World Engine Acoustic Profiles (Firing-Order Harmonics + Exhaust Saturation + 2026 MGU-K Hybrid Whine!)
    getEngineProfile(type) {
      const P = {
        // 2026 Red Bull Ford DM01 1.6L 90° V6 Turbo (no MGU-H -> deeper throatier ~625 Hz peak growl + strong 350kW MGU-K whine!)
        'F1 Car':             { w1: 'sawtooth', w2: 'sawtooth', w3: 'triangle', base: 138, span: 445, subM: 0.5,  h3M: 1.5,  gears: 8, cut: 1350, cutS: 2650, vol: 0.044, turbo: 0.017, tBase: 760,  tSpan: 1750, noise: 0.013, pop: true,  mgukRegen: true,  drive: true },
        // Bugatti Chiron SS: 8.0L Quad-Turbo W16 (seismic baritone thunder + rushing quad-turbo induction!)
        'Bugatti':            { w1: 'sawtooth', w2: 'sawtooth', w3: 'triangle', base: 56,  span: 215, subM: 0.5,  h3M: 2.0,  gears: 7, cut: 580,  cutS: 1550, vol: 0.045, turbo: 0.022, tBase: 980,  tSpan: 1850, noise: 0.015, pop: true,  mgukRegen: false, drive: true },
        // Lamborghini Aventador SVJ: 6.5L NA V12 (soaring 12-cyl musical wail, zero turbo, huge overrun crackle!)
        'Lamborghini':        { w1: 'sawtooth', w2: 'sawtooth', w3: 'sawtooth', base: 94,  span: 360, subM: 1.5,  h3M: 2.0,  gears: 7, cut: 1050, cutS: 2400, vol: 0.043, turbo: 0.0,   tBase: 700,  tSpan: 0,    noise: 0.012, pop: true,  mgukRegen: false, drive: true },
        // Ferrari SF90 Stradale: 4.0L Twin-Turbo Flat-Plane V8 + Front E-Axle hybrid hum!
        'Ferrari':            { w1: 'sawtooth', w2: 'triangle', w3: 'sawtooth', base: 112, span: 345, subM: 2.0,  h3M: 1.5,  gears: 8, cut: 1180, cutS: 2300, vol: 0.041, turbo: 0.011, tBase: 920,  tSpan: 1500, noise: 0.010, pop: true,  mgukRegen: true,  drive: true },
        // Porsche 911 GT3 RS: 4.0L Naturally Aspirated Flat-6 (metallic 9,000 RPM boxer rasp, zero turbo!)
        'Porsche 911':        { w1: 'sawtooth', w2: 'square',   w3: 'triangle', base: 96,  span: 328, subM: 1.5,  h3M: 2.0,  gears: 7, cut: 1020, cutS: 2150, vol: 0.041, turbo: 0.0,   tBase: 700,  tSpan: 0,    noise: 0.010, pop: true,  mgukRegen: false, drive: true },
        // McLaren 720S: 4.0L Twin-Turbo V8 (snappy twin-scroll boost + crisp wastegate flutter!)
        'McLaren':            { w1: 'sawtooth', w2: 'sawtooth', w3: 'triangle', base: 82,  span: 290, subM: 0.5,  h3M: 1.5,  gears: 7, cut: 880,  cutS: 1920, vol: 0.041, turbo: 0.018, tBase: 1080, tSpan: 1700, noise: 0.011, pop: true,  mgukRegen: false, drive: true },
        // Rolls-Royce Cullinan VIP: Silky 6.75L V12 whisper (ultra-refined low torque purr!)
        'Rolls-Royce':        { w1: 'sine',     w2: 'triangle', w3: 'sine',     base: 42,  span: 72,  subM: 0.5,  h3M: 2.0,  gears: 8, cut: 230,  cutS: 320,  vol: 0.019, turbo: 0.0,   tBase: 400,  tSpan: 0,    noise: 0.002, pop: false, mgukRegen: false, drive: false },
        'Hypercar':           { w1: 'sawtooth', w2: 'sawtooth', w3: 'triangle', base: 74,  span: 260, subM: 0.5,  h3M: 1.5,  gears: 6, cut: 780,  cutS: 1650, vol: 0.040, turbo: 0.010, tBase: 960,  tSpan: 1400, noise: 0.010, pop: true,  mgukRegen: false, drive: true },
        'Sports Car':         { w1: 'sawtooth', w2: 'triangle', w3: 'sawtooth', base: 64,  span: 210, subM: 0.5,  h3M: 1.5,  gears: 6, cut: 620,  cutS: 1320, vol: 0.038, turbo: 0.007, tBase: 860,  tSpan: 1200, noise: 0.008, pop: true,  mgukRegen: false, drive: true },
        'Dubai Super Patrol': { w1: 'sawtooth', w2: 'sawtooth', w3: 'triangle', base: 70,  span: 235, subM: 0.5,  h3M: 1.5,  gears: 6, cut: 720,  cutS: 1480, vol: 0.038, turbo: 0.009, tBase: 900,  tSpan: 1350, noise: 0.009, pop: true,  mgukRegen: false, drive: true },
        'Police Interceptor': { w1: 'sawtooth', w2: 'sawtooth', w3: 'triangle', base: 52,  span: 175, subM: 0.5,  h3M: 1.5,  gears: 5, cut: 480,  cutS: 1020, vol: 0.038, turbo: 0.005, tBase: 760,  tSpan: 1100, noise: 0.008, pop: false, mgukRegen: false, drive: true },
        'Luxury SUV':         { w1: 'sawtooth', w2: 'sine',     w3: 'triangle', base: 36,  span: 115, subM: 0.5,  h3M: 1.5,  gears: 6, cut: 300,  cutS: 660,  vol: 0.042, turbo: 0.006, tBase: 680,  tSpan: 950,  noise: 0.009, pop: false, mgukRegen: false, drive: true },
        'KTR Turbo Rixa':     { w1: 'sawtooth', w2: 'square',   w3: 'triangle', base: 56,  span: 158, subM: 0.5,  h3M: 2.0,  gears: 4, cut: 480,  cutS: 920,  vol: 0.035, turbo: 0.012, tBase: 960,  tSpan: 1400, noise: 0.012, pop: true,  mgukRegen: false, drive: true },
        'Auto-Rickshaw':      { w1: 'sawtooth', w2: 'square',   w3: 'triangle', base: 42,  span: 84,  subM: 0.5,  h3M: 2.0,  gears: 4, cut: 300,  cutS: 460,  vol: 0.033, turbo: 0.0,   tBase: 400,  tSpan: 0,    noise: 0.013, pop: false, mgukRegen: false, drive: true },
        'Scooter':            { w1: 'triangle', w2: 'sawtooth', w3: 'sine',     base: 66,  span: 142, subM: 2.0,  h3M: 1.0,  gears: 1, cut: 450,  cutS: 600,  vol: 0.026, turbo: 0.0,   tBase: 400,  tSpan: 0,    noise: 0.005, pop: false, mgukRegen: false, drive: false },
        'Superbike':          { w1: 'sawtooth', w2: 'triangle', w3: 'sawtooth', base: 100, span: 335, subM: 2.0,  h3M: 1.5,  gears: 6, cut: 880,  cutS: 1850, vol: 0.036, turbo: 0.0,   tBase: 700,  tSpan: 0,    noise: 0.007, pop: true,  mgukRegen: false, drive: true },
        'AMTS Bus':           { w1: 'sawtooth', w2: 'square',   w3: 'sine',     base: 32,  span: 74,  subM: 0.5,  h3M: 1.5,  gears: 5, cut: 240,  cutS: 400,  vol: 0.044, turbo: 0.006, tBase: 620,  tSpan: 850,  noise: 0.015, pop: false, mgukRegen: false, drive: true, revBeep: true },
        'Mini Tempo':         { w1: 'sawtooth', w2: 'square',   w3: 'triangle', base: 38,  span: 82,  subM: 0.5,  h3M: 1.5,  gears: 4, cut: 280,  cutS: 440,  vol: 0.036, turbo: 0.0,   tBase: 500,  tSpan: 0,    noise: 0.014, pop: false, mgukRegen: false, drive: true, revBeep: true },
        'Desert Buggy':       { w1: 'sawtooth', w2: 'square',   w3: 'sawtooth', base: 74,  span: 185, subM: 0.5,  h3M: 2.0,  gears: 5, cut: 580,  cutS: 1050, vol: 0.036, turbo: 0.008, tBase: 860,  tSpan: 1200, noise: 0.013, pop: true,  mgukRegen: false, drive: true },
        'Dubai Sky-Taxi':     { w1: 'sine',     w2: 'triangle', w3: 'sine',     base: 195, span: 210, subM: 2.0,  h3M: 1.5,  gears: 1, cut: 780,  cutS: 1100, vol: 0.022, turbo: 0.006, tBase: 1400, tSpan: 900,  noise: 0.004, pop: false, mgukRegen: false, drive: false },
        'Riverfront Buggy':   { w1: 'sine',     w2: 'triangle', w3: 'sine',     base: 185, span: 210, subM: 2.0,  h3M: 1.5,  gears: 1, cut: 880,  cutS: 920,  vol: 0.018, turbo: 0.0,   tBase: 900,  tSpan: 0,    noise: 0.002, pop: false, mgukRegen: false, drive: false },
        'Dubai Taxi':         { w1: 'sawtooth', w2: 'triangle', w3: 'sine',     base: 48,  span: 138, subM: 0.5,  h3M: 1.5,  gears: 5, cut: 410,  cutS: 800,  vol: 0.031, turbo: 0.0,   tBase: 600,  tSpan: 0,    noise: 0.006, pop: false, mgukRegen: false, drive: false }
      };
      return P[type] || { w1: 'sawtooth', w2: 'triangle', w3: 'sine', base: 48, span: 115, subM: 0.5, h3M: 1.5, gears: 4, cut: 360, cutS: 680, vol: 0.034, turbo: 0.0, tBase: 600, tSpan: 0, noise: 0.007, pop: false, mgukRegen: false, drive: false };
    },

    // Realistic Continuous Multi-Harmonic Engine + Exhaust + Turbo Synthesizer!
    startEngine(type) {
      try {
        const c = this.ensure();
        if (!c) return;
        this.stopEngine();

        const prof = this.getEngineProfile(type);
        const osc = c.createOscillator();
        const sub = c.createOscillator();
        const harm = c.createOscillator();
        const hGain = c.createGain();
        const filter = c.createBiquadFilter();
        const gain = c.createGain();

        osc.type = prof.w1; osc.frequency.value = prof.base;
        sub.type = prof.w2; sub.frequency.value = prof.base * prof.subM;
        harm.type = prof.w3; harm.frequency.value = prof.base * prof.h3M;
        hGain.gain.value = 0.28;

        filter.type = 'lowpass';
        filter.Q.value = 2.2;
        filter.frequency.value = prof.cut;
        gain.gain.value = 0.001;

        osc.connect(filter);
        sub.connect(filter);
        harm.connect(hGain); hGain.connect(filter);

        // Filtered Exhaust Rumble Noise Layer (authentic combustion texture!)
        let noiseSrc = null, noiseGain = null;
        if (prof.noise > 0) {
          const nLen = Math.floor(c.sampleRate * 1.0);
          const nBuf = c.createBuffer(1, nLen, c.sampleRate);
          const nData = nBuf.getChannelData(0);
          for (let i = 0; i < nLen; i++) nData[i] = Math.random() * 2 - 1;
          noiseSrc = c.createBufferSource(); noiseSrc.buffer = nBuf; noiseSrc.loop = true;
          const nBp = c.createBiquadFilter(); nBp.type = 'bandpass'; nBp.frequency.value = 180; nBp.Q.value = 1.1;
          noiseGain = c.createGain(); noiseGain.gain.value = 0.001;
          noiseSrc.connect(nBp); nBp.connect(noiseGain); noiseGain.connect(filter);
          noiseSrc.start();
        }

        // High-Frequency Turbo / MGU-K Spool Whistle Oscillator!
        let turboOsc = null, turboGain = null;
        if (prof.turbo > 0) {
          turboOsc = c.createOscillator(); turboOsc.type = 'sine'; turboOsc.frequency.value = prof.tBase;
          turboGain = c.createGain(); turboGain.gain.value = 0.0001;
          turboOsc.connect(turboGain); turboGain.connect(this.getOut());
          turboOsc.start();
        }

        let shaper = null;
        if (prof.drive && c.createWaveShaper) {
          shaper = c.createWaveShaper();
          shaper.curve = this.getEngineShaperCurve();
          shaper.oversample = 'none';
          filter.connect(shaper);
          shaper.connect(gain);
        } else {
          filter.connect(gain);
        }
        gain.connect(this.getOut());
        osc.start(); sub.start(); harm.start();

        this.engineOsc = osc;
        this.engineSub = sub;
        this.engineHarm = harm;
        this.engineShaper = shaper;
        this.engineTurbo = turboOsc;
        this.engineTurboGain = turboGain;
        this.engineNoise = noiseSrc;
        this.engineNoiseGain = noiseGain;
        this.engineFilter = filter;
        this.engineGain = gain;
        this.engineType = type;
        this._lastGear = 1;
        this._wasThrottle = false;
        this._revBeepAccum = 0;
      } catch (e) {}
    },

    // Crisp Exhaust Backfire Pop / Turbo Blow-Off Hiss on Gear Upshifts & Throttle Lift!
    exhaustPop(isTurbo = false) {
      if (this.muted || !this.ctx) return;
      try {
        const c = this.ctx, now = c.currentTime;
        const dur = isTurbo ? 0.14 : 0.09;
        const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * (isTurbo ? 0.045 : 0.018)));
        const src = c.createBufferSource(); src.buffer = buf;
        const f = c.createBiquadFilter();
        f.type = isTurbo ? 'highpass' : 'bandpass';
        f.frequency.value = isTurbo ? 2400 : 280;
        const g = c.createGain();
        g.gain.setValueAtTime(isTurbo ? 0.045 : 0.085, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(f); f.connect(g); g.connect(this.getOut());
        src.start(now); src.stop(now + dur + 0.01);
      } catch (_) {}
    },

    updateEngine(speedRatio, throttle, nitro, reversing = false, braking = false) {
      if (!this.engineOsc || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const r = Math.max(0, Math.min(1.45, speedRatio));
        const boost = nitro ? 1.16 : 1.0;
        const t = this.engineType;
        const prof = this.getEngineProfile(t);

        // Realistic Discrete Gearbox RPM Sawtooth + Idle Lope + Rev-Matched Downshift Blip!
        const gears = prof.gears || 5;
        let curGear = 1, rpmFrac = r;
        if (gears > 1) {
          const gFloat = Math.max(0, Math.min(gears - 0.01, r * (gears - 0.35)));
          curGear = Math.floor(gFloat) + 1;
          const inGear = gFloat - Math.floor(gFloat);
          rpmFrac = Math.min(1.06, 0.24 + inGear * 0.72 + ((curGear - 1) / gears) * 0.16);
        } else {
          rpmFrac = Math.min(1.1, 0.18 + r * 0.85);
        }
        const idleLope = r < 0.03 ? (Math.sin(now * 28) * 0.018) : 0;
        if (r < 0.03) rpmFrac = (throttle ? 0.28 : 0.08) + idleLope;

        // Trigger authentic exhaust bark/pop on upshifts, rev-matched downshift blip under braking, & throttle lift!
        let downshiftBlip = 1.0;
        if (prof.pop && curGear > this._lastGear && throttle && r > 0.20) {
          this.exhaustPop(prof.turbo > 0.010);
        } else if (prof.pop && curGear < this._lastGear && (braking || !throttle) && r > 0.18) {
          downshiftBlip = 1.14;
          this.exhaustPop(false);
        } else if (prof.pop && this._wasThrottle && !throttle && r > 0.48) {
          this.exhaustPop(prof.turbo > 0.010);
        }
        this._lastGear = curGear;
        this._wasThrottle = !!throttle;

        const freq = (prof.base + rpmFrac * prof.span) * boost * downshiftBlip;
        const cut = (prof.cut + rpmFrac * prof.cutS) * boost;
        const harvestingNow = !!(prof.mgukRegen && (braking || !throttle) && r > 0.14);
        const vol = prof.vol * (throttle ? (nitro ? 1.28 : 1.12) : (harvestingNow ? 0.74 : 0.52)) + r * 0.012;

        this.engineOsc.frequency.setTargetAtTime(freq, now, 0.032);
        this.engineSub.frequency.setTargetAtTime(freq * prof.subM, now, 0.032);
        if (this.engineHarm) this.engineHarm.frequency.setTargetAtTime(freq * prof.h3M, now, 0.036);
        this.engineFilter.frequency.setTargetAtTime(Math.min(5800, cut), now, 0.042);
        this.engineGain.gain.setTargetAtTime(vol, now, 0.050);

        if (this.engineNoiseGain) {
          this.engineNoiseGain.gain.setTargetAtTime(prof.noise * (throttle ? (0.85 + rpmFrac) : 0.28), now, 0.055);
        }
        if (this.engineTurbo && this.engineTurboGain) {
          const tSpan = prof.tSpan || 1450;
          // 2026 F1 / SF90 MGU-K Hybrid Whine sings under BOTH full-throttle boost AND braking energy harvesting!
          const tFreq = harvestingNow
            ? (prof.tBase * 1.15 + r * tSpan * 0.92)
            : (prof.tBase + rpmFrac * tSpan * boost);
          this.engineTurbo.frequency.setTargetAtTime(tFreq, now, 0.05);
          const tVol = (throttle && r > 0.14)
            ? prof.turbo * Math.min(1.35, rpmFrac * boost)
            : (harvestingNow ? prof.turbo * 0.85 * Math.min(1.0, r * 1.4) : 0.0001);
          this.engineTurboGain.gain.setTargetAtTime(tVol, now, 0.065);
        }

        // Authentic Reverse Warning Beep for AMTS Bus & Cargo Tempo!
        if (prof.revBeep && reversing && r > 0.02) {
          this._revBeepAccum = (this._revBeepAccum || 0) + 0.016;
          if (this._revBeepAccum >= 0.55) {
            this._revBeepAccum = 0;
            const bo = this.ctx.createOscillator(), bg = this.ctx.createGain();
            bo.type = 'square'; bo.frequency.value = 1120;
            bg.gain.setValueAtTime(0.035, now); bg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
            bo.connect(bg); bg.connect(this.getOut()); bo.start(now); bo.stop(now + 0.18);
          }
        }
      } catch (e) {}
    },

    // Live Continuous Tire Screech Synthesizer while Drifting!
    setDriftScreech(intensity) {
      try {
        if (intensity <= 0.02 || this.muted) {
          if (this._driftGain && this.ctx) {
            this._driftGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
          }
          return;
        }
        const c = this.ensure();
        if (!c) return;
        if (!this._driftNoise) {
          const len = Math.floor(c.sampleRate * 1.2);
          const buf = c.createBuffer(1, len, c.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
          const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
          const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1480; bp.Q.value = 6.5;
          const g = c.createGain(); g.gain.value = 0.0001;
          src.connect(bp); bp.connect(g); g.connect(this.getOut());
          src.start();
          this._driftNoise = src;
          this._driftGain = g;
        }
        this._driftGain.gain.setTargetAtTime(Math.min(0.055, intensity * 0.05), c.currentTime, 0.04);
      } catch (_) {}
    },

    stopEngine() {
      try {
        if (this.engineOsc) { this.engineOsc.stop(); this.engineOsc.disconnect(); }
        if (this.engineSub) { this.engineSub.stop(); this.engineSub.disconnect(); }
        if (this.engineHarm) { this.engineHarm.stop(); this.engineHarm.disconnect(); }
        if (this.engineShaper) this.engineShaper.disconnect();
        if (this.engineTurbo) { this.engineTurbo.stop(); this.engineTurbo.disconnect(); }
        if (this.engineTurboGain) this.engineTurboGain.disconnect();
        if (this.engineNoise) { this.engineNoise.stop(); this.engineNoise.disconnect(); }
        if (this.engineNoiseGain) this.engineNoiseGain.disconnect();
        if (this.engineFilter) this.engineFilter.disconnect();
        if (this.engineGain) this.engineGain.disconnect();
        this.setDriftScreech(0);
      } catch (e) {}
      this.engineOsc = null;
      this.engineSub = null;
      this.engineHarm = null;
      this.engineShaper = null;
      this.engineTurbo = null;
      this.engineTurboGain = null;
      this.engineNoise = null;
      this.engineNoiseGain = null;
      this.engineFilter = null;
      this.engineGain = null;
      this.engineType = null;
    },

    setRainAmbience(intensity) {
      try {
        if (intensity <= 0.01) {
          if (this.rainGain && this.ctx) {
            this.rainGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
          }
          return;
        }
        const c = this.ensure();
        if (!c) return;
        if (!this.rainNode) {
          const bufLen = c.sampleRate * 2;
          const buf = c.createBuffer(1, bufLen, c.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
          const src = c.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          const flt = c.createBiquadFilter();
          flt.type = 'bandpass';
          flt.frequency.value = 1150;
          flt.Q.value = 0.7;
          const g = c.createGain();
          g.gain.value = 0.0001;
          src.connect(flt);
          flt.connect(g);
          g.connect(this.getOut());
          src.start();
          this.rainNode = src;
          this.rainGain = g;
        }
        this.rainGain.gain.setTargetAtTime(intensity * 0.045, c.currentTime, 0.25);
      } catch (e) {}
    },

    thunder() {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const bufLen = Math.floor(c.sampleRate * 1.6);
        const buf = c.createBuffer(1, bufLen, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.55));
        }
        const src = c.createBufferSource();
        src.buffer = buf;
        const flt = c.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = 160;
        const g = c.createGain();
        g.gain.value = 0.24;
        src.connect(flt);
        flt.connect(g);
        g.connect(this.getOut());
        src.start();
      } catch (e) {}
    },

    trainHorn() {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const now = c.currentTime;
        [185, 233].forEach((freq) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.065, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
          osc.connect(g); g.connect(this.getOut());
          osc.start(now); osc.stop(now + 0.98);
        });
      } catch (e) {}
    },

    horn(type, customStyle = 'standard') {
      if (this.muted) return;
      if (type === 'Express Train') { this.trainHorn(); return; }
      try {
        const c = this.ensure();
        if (!c) return;
        const now = c.currentTime;
        const style = customStyle || 'standard';

        if (style === 'dhoom' || style === 'cucaracha') {
          const notes = style === 'dhoom'
            ? [[523, 0, 0.11], [587, 0.12, 0.11], [659, 0.24, 0.12], [784, 0.37, 0.14], [659, 0.52, 0.16]]
            : [[392, 0, 0.09], [392, 0.10, 0.09], [392, 0.20, 0.09], [523, 0.30, 0.20], [659, 0.52, 0.18]];
          notes.forEach(([fr, off, dur]) => {
            const o = c.createOscillator(), g = c.createGain();
            o.type = 'sawtooth'; o.frequency.setValueAtTime(fr, now + off);
            g.gain.setValueAtTime(0.055, now + off);
            g.gain.exponentialRampToValueAtTime(0.001, now + off + dur);
            o.connect(g); g.connect(this.getOut());
            o.start(now + off); o.stop(now + off + dur + 0.01);
          });
          return;
        }
        if (style === 'dubai_air') {
          [220, 277, 330].forEach((fr) => {
            const o = c.createOscillator(), g = c.createGain();
            o.type = 'sawtooth'; o.frequency.setValueAtTime(fr, now);
            g.gain.setValueAtTime(0.042, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
            o.connect(g); g.connect(this.getOut());
            o.start(now); o.stop(now + 0.44);
          });
          return;
        }

        const osc = c.createOscillator(), g = c.createGain();
        osc.connect(g); g.connect(this.getOut());
        osc.type = (type === 'Scooter' || type === 'Superbike') ? 'square' : 'sawtooth';
        const freq = type === 'Scooter' ? 460 : type === 'Superbike' ? 520 : type === 'KTR Turbo Rixa' ? 410 : type === 'Auto-Rickshaw' ? 370 : 275;
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now); osc.stop(now + 0.25);
      } catch (e) {}
    },

    hydraulicBounce() {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const now = c.currentTime;
        // Pneumatic air-hiss burst + deep hydraulic suspension thump!
        const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.20), c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.06));
        const src = c.createBufferSource(); src.buffer = buf;
        const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
        const ng = c.createGain(); ng.gain.setValueAtTime(0.055, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
        src.connect(hp); hp.connect(ng); ng.connect(this.getOut());
        src.start(now); src.stop(now + 0.21);

        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(46, now + 0.18);
        g.gain.setValueAtTime(0.14, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
        o.connect(g); g.connect(this.getOut()); o.start(now); o.stop(now + 0.21);
      } catch (_) {}
    },

    crash(intensity) {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const osc = c.createOscillator(), g = c.createGain();
        osc.connect(g); g.connect(this.getOut());
        const now = c.currentTime;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(115, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.2);
        g.gain.setValueAtTime(Math.min(0.11, intensity * 0.09), now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now); osc.stop(now + 0.23);
      } catch (e) {}
    },

    tirePop() {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const osc = c.createOscillator(), g = c.createGain();
        osc.connect(g); g.connect(this.getOut());
        const now = c.currentTime;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);
        g.gain.setValueAtTime(0.12, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
        osc.start(now); osc.stop(now + 0.32);
      } catch (e) {}
    },

    chopperThump() {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const osc = c.createOscillator(), g = c.createGain();
        osc.connect(g); g.connect(this.getOut());
        const now = c.currentTime;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(72, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.11);
        g.gain.setValueAtTime(0.038, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now); osc.stop(now + 0.13);
      } catch (e) {}
    },

    sirenTick(high) {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const osc = c.createOscillator(), g = c.createGain();
        osc.connect(g); g.connect(this.getOut());
        const now = c.currentTime;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(high ? 780 : 560, now);
        g.gain.setValueAtTime(0.03, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now); osc.stop(now + 0.25);
      } catch (e) {}
    },

    cash() {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const osc = c.createOscillator(), g = c.createGain();
        osc.connect(g); g.connect(this.getOut());
        const now = c.currentTime;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1180, now + 0.08);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now); osc.stop(now + 0.23);
      } catch (e) {}
    },

    missionComplete() {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const now = c.currentTime;
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.1);
          g.gain.setValueAtTime(0.07, now + idx * 0.1);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.35);
          osc.connect(g); g.connect(this.getOut());
          osc.start(now + idx * 0.1); osc.stop(now + idx * 0.1 + 0.36);
        });
      } catch (e) {}
    },


    batCrack() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(g); g.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.16);
      } catch (e) {}
    },

    // Sharp Bamboo/Hardwood Police Danda (Lathi) Whack + Body Thud!
    ambulanceSiren() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const notes = [660, 880, 660, 880];
        notes.forEach((freq, idx) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.24);
          g.gain.setValueAtTime(0.055, now + idx * 0.24);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.24 + 0.22);
          osc.connect(g); g.connect(this.getOut());
          osc.start(now + idx * 0.24); osc.stop(now + idx * 0.24 + 0.23);
        });
      } catch (e) {}
    },

    dandaWhack() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        // High wooden slap transient
        const bufLen = Math.floor(c.sampleRate * 0.11);
        const buf = c.createBuffer(1, bufLen, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.022));
        const src = c.createBufferSource(); src.buffer = buf;
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1350; bp.Q.value = 1.6;
        const ng = c.createGain(); ng.gain.value = 0.24;
        src.connect(bp); bp.connect(ng); ng.connect(this.getOut()); src.start(now);
        // Low chest thump
        const osc = c.createOscillator(), og = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(165, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.12);
        og.gain.setValueAtTime(0.22, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.connect(og); og.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.14);
      } catch (e) {}
    },

    // Physically-Inspired Procedural Gunshot Synthesizer (Tailored per Firearm!)
    gunshot(weaponId = 'pistol') {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const cfg = {
          pistol:  { dur: 0.16, decay: 0.032, hp: 650, lp: 4200, gain: 0.24, punchF: 210, punchG: 0.18 },
          deagle:  { dur: 0.28, decay: 0.068, hp: 280, lp: 3800, gain: 0.34, punchF: 135, punchG: 0.30 },
          shotgun: { dur: 0.34, decay: 0.085, hp: 180, lp: 2400, gain: 0.34, punchF: 120, punchG: 0.30 },
          smg:     { dur: 0.11, decay: 0.022, hp: 850, lp: 4600, gain: 0.19, punchF: 240, punchG: 0.14 },
          m4a1:    { dur: 0.17, decay: 0.038, hp: 520, lp: 4400, gain: 0.25, punchF: 195, punchG: 0.20 },
          ak47:    { dur: 0.22, decay: 0.048, hp: 380, lp: 3600, gain: 0.28, punchF: 165, punchG: 0.24 },
          lmg:     { dur: 0.20, decay: 0.044, hp: 420, lp: 3900, gain: 0.27, punchF: 155, punchG: 0.24 },
          sniper:  { dur: 0.38, decay: 0.095, hp: 320, lp: 5800, gain: 0.35, punchF: 145, punchG: 0.28 }
        }[weaponId] || { dur: 0.16, decay: 0.035, hp: 600, lp: 4000, gain: 0.24, punchF: 200, punchG: 0.18 };

        // 1. Muzzle Blast Noise Burst (Filtered)
        const bufLen = Math.floor(c.sampleRate * cfg.dur);
        const buf = c.createBuffer(1, bufLen, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * cfg.decay));
        }
        const src = c.createBufferSource(); src.buffer = buf;
        const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = cfg.hp;
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cfg.lp;
        const ng = c.createGain(); ng.gain.value = cfg.gain;
        src.connect(hp); hp.connect(lp); lp.connect(ng); ng.connect(this.getOut());
        src.start(now);

        // 2. Concussive Chamber Pressure Punch
        const osc = c.createOscillator(), og = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(cfg.punchF, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.09);
        og.gain.setValueAtTime(cfg.punchG, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
        osc.connect(og); og.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.11);
      } catch (e) {}
    },

    gunReload() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        [0, 0.28].forEach((off, idx) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(idx === 0 ? 420 : 680, now + off);
          osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 220 : 960, now + off + 0.055);
          g.gain.setValueAtTime(0.06, now + off);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.065);
          osc.connect(g); g.connect(this.getOut());
          osc.start(now + off); osc.stop(now + off + 0.07);
        });
      } catch (e) {}
    },

    gunDryClick() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(920, now);
        g.gain.setValueAtTime(0.05, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        osc.connect(g); g.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.035);
      } catch (e) {}
    },

    weaponPickup() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        [520, 780].forEach((f, idx) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.075);
          g.gain.setValueAtTime(0.08, now + idx * 0.075);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.10);
          osc.connect(g); g.connect(this.getOut());
          osc.start(now + idx * 0.075); osc.stop(now + idx * 0.075 + 0.11);
        });
      } catch (e) {}
    },

    glassShatter() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const bufLen = Math.floor(c.sampleRate * 0.35);
        const buf = c.createBuffer(1, bufLen, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.12));
        const src = c.createBufferSource(); src.buffer = buf;
        const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2600;
        const g = c.createGain(); g.gain.value = 0.16;
        src.connect(hp); hp.connect(g); g.connect(this.getOut()); src.start();
      } catch (e) {}
    },

    woodSmash() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const bufLen = Math.floor(c.sampleRate * 0.28);
        const buf = c.createBuffer(1, bufLen, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.08));
        const src = c.createBufferSource(); src.buffer = buf;
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 620;
        const g = c.createGain(); g.gain.value = 0.18;
        src.connect(bp); bp.connect(g); g.connect(this.getOut()); src.start();
      } catch (e) {}
    },

    firecrackerBoom() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const bufLen = Math.floor(c.sampleRate * 0.65);
        const buf = c.createBuffer(1, bufLen, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.16));
        const src = c.createBufferSource(); src.buffer = buf;
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
        const g = c.createGain(); g.gain.value = 0.26;
        src.connect(lp); lp.connect(g); g.connect(this.getOut()); src.start();
      } catch (e) {}
    },

    hurt() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(52, now + 0.18);
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(g); g.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.21);
      } catch (e) {}
    },

    heal() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        [520, 740, 980].forEach((f, idx) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.07);
          g.gain.setValueAtTime(0.055, now + idx * 0.07);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.22);
          osc.connect(g); g.connect(this.getOut());
          osc.start(now + idx * 0.07); osc.stop(now + idx * 0.07 + 0.24);
        });
      } catch (e) {}
    },


    heroLaser() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(980, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.36);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(g); g.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.4);
      } catch (e) {}
    },

    heroShockwave() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        osc.connect(g); g.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.6);
      } catch (e) {}
    },

    heroWeb() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(1450, now + 0.14);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g); g.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.2);
      } catch (e) {}
    },

    heroTransform() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        [330, 440, 659.25, 880].forEach((f, idx) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.06);
          g.gain.setValueAtTime(0.065, now + idx * 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.26);
          osc.connect(g); g.connect(this.getOut());
          osc.start(now + idx * 0.06); osc.stop(now + idx * 0.06 + 0.28);
        });
      } catch (e) {}
    },


    animeKiCharge() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator(), osc2 = c.createOscillator(), g = c.createGain();
        osc.type = 'sawtooth'; osc2.type = 'sine';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(720, now + 0.8);
        osc2.frequency.setValueAtTime(320, now);
        osc2.frequency.exponentialRampToValueAtTime(1440, now + 0.8);
        g.gain.setValueAtTime(0.015, now);
        g.gain.linearRampToValueAtTime(0.10, now + 0.72);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.84);
        osc.connect(g); osc2.connect(g); g.connect(this.getOut());
        osc.start(now); osc2.start(now); osc.stop(now + 0.85); osc2.stop(now + 0.85);
      } catch (e) {}
    },

    animeBeamBlast() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const bufLen = Math.floor(c.sampleRate * 1.25);
        const buf = c.createBuffer(1, bufLen, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.75));
        const src = c.createBufferSource(); src.buffer = buf;
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 540; bp.Q.value = 0.8;
        const g = c.createGain(); g.gain.value = 0.24;
        src.connect(bp); bp.connect(g); g.connect(this.getOut()); src.start();
        const sub = c.createOscillator(), sg = c.createGain();
        sub.type = 'sawtooth'; sub.frequency.setValueAtTime(110, now); sub.frequency.exponentialRampToValueAtTime(52, now + 1.1);
        sg.gain.setValueAtTime(0.11, now); sg.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
        sub.connect(sg); sg.connect(this.getOut()); sub.start(now); sub.stop(now + 1.18);
      } catch (e) {}
    },

    animeNinjaPoof() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const bufLen = Math.floor(c.sampleRate * 0.22);
        const buf = c.createBuffer(1, bufLen, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.06));
        const src = c.createBufferSource(); src.buffer = buf;
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 920;
        const g = c.createGain(); g.gain.value = 0.2;
        src.connect(lp); lp.connect(g); g.connect(this.getOut()); src.start();
      } catch (e) {}
    },

    animeDomainOpen() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        [65.4, 98.0, 196.0, 587.3].forEach((freq, idx) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = idx < 2 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 1.4);
          g.gain.setValueAtTime(0.075, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
          osc.connect(g); g.connect(this.getOut());
          osc.start(now); osc.stop(now + 1.48);
        });
      } catch (e) {}
    },

    animeRubberSnap() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.28);
        g.gain.setValueAtTime(0.13, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(g); g.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.31);
      } catch (e) {}
    },


    setWaveAmbience(level) {
      try {
        if (level <= 0.05) {
          if (this.waveGain && this.ctx) {
            this.waveGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.3);
          }
          return;
        }
        const c = this.ensure(); if (!c) return;
        if (!this.waveNode) {
          const bufLen = c.sampleRate * 2;
          const buf = c.createBuffer(1, bufLen, c.sampleRate);
          const data = buf.getChannelData(0);
          let last = 0;
          for (let i = 0; i < bufLen; i++) {
            const w = Math.random() * 2 - 1;
            last = (last + 0.04 * w) / 1.04;
            data[i] = last * 3.2;
          }
          const src = c.createBufferSource();
          src.buffer = buf; src.loop = true;
          const lp = c.createBiquadFilter();
          lp.type = 'lowpass'; lp.frequency.value = 340;
          const g = c.createGain(); g.gain.value = 0.0001;
          src.connect(lp); lp.connect(g); g.connect(this.getOut());
          src.start();
          this.waveNode = src; this.waveGain = g;
        }
        this.waveGain.gain.setTargetAtTime(Math.min(1, level / 3.0) * 0.048, c.currentTime, 0.35);
      } catch (e) {}
    },

    waterSplash(intensity = 0.6) {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const dur = 0.25 + Math.min(0.45, intensity * 0.35);
        const bufLen = Math.floor(c.sampleRate * dur);
        const buf = c.createBuffer(1, bufLen, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * dur * 0.38));
        }
        const src = c.createBufferSource(); src.buffer = buf;
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 780; bp.Q.value = 0.9;
        const g = c.createGain(); g.gain.value = Math.min(0.22, 0.08 + intensity * 0.14);
        src.connect(bp); bp.connect(g); g.connect(this.getOut()); src.start();

        const osc = c.createOscillator(), og = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);
        og.gain.setValueAtTime(0.06 * Math.min(1, intensity), now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(og); og.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.17);
      } catch (e) {}
    },



    footstep(surface = 'ground', sprinting = false, wet = false) {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        const dur = wet ? 0.13 : (surface === 'atal_bridge' ? 0.11 : 0.085);
        const bufLen = Math.max(256, Math.floor(c.sampleRate * dur));
        const buf = c.createBuffer(1, bufLen, c.sampleRate);
        const d = buf.getChannelData(0);
        const decay = wet ? 0.34 : 0.24;
        for (let i = 0; i < bufLen; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * dur * decay));
        }
        const src = c.createBufferSource(); src.buffer = buf;
        const flt = c.createBiquadFilter();
        flt.type = 'bandpass';
        let freq = 420, q = 1.2, vol = sprinting ? 0.055 : 0.032;
        if (wet) { freq = 1450; q = 0.85; vol *= 1.25; }
        else if (surface === 'atal_bridge') { freq = 680; q = 2.1; vol *= 1.15; }
        else if (surface === 'lower_promenade' || surface === 'ramp') { freq = 540; q = 1.5; }
        flt.frequency.value = freq + (Math.random() - 0.5) * 90;
        flt.Q.value = q;

        const g = c.createGain();
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
        src.connect(flt); flt.connect(g); g.connect(this.getOut());
        src.start(now);

        // Low heel-strike thump resonance
        const osc = c.createOscillator(), og = c.createGain();
        osc.type = 'sine';
        const baseHz = surface === 'atal_bridge' ? 148 : 96;
        osc.frequency.setValueAtTime(baseHz + Math.random() * 14, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.065);
        og.gain.setValueAtTime(sprinting ? 0.048 : 0.025, now);
        og.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
        osc.connect(og); og.connect(this.getOut());
        osc.start(now); osc.stop(now + 0.075);
      } catch (e) {}
    },

    fountainChime() {
      if (this.muted) return;
      try {
        const c = this.ensure(); if (!c) return;
        const now = c.currentTime;
        [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, idx) => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.09);
          g.gain.setValueAtTime(0.06, now + idx * 0.09);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.55);
          osc.connect(g); g.connect(this.getOut());
          osc.start(now + idx * 0.09); osc.stop(now + idx * 0.09 + 0.58);
        });
      } catch (e) {}
    },

    bhaijaanEntry() {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const now = c.currentTime;
        // Dramatic Bollywood bass-drop + double dhol-slap + swagger brass stab!
        const sub = c.createOscillator(), sg = c.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(165, now);
        sub.frequency.exponentialRampToValueAtTime(42, now + 0.42);
        sg.gain.setValueAtTime(0.24, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
        sub.connect(sg); sg.connect(this.getOut());
        sub.start(now); sub.stop(now + 0.48);

        [[220, 0.0, 0.14], [277.2, 0.12, 0.14], [329.6, 0.24, 0.28]].forEach(([fr, off, dur]) => {
          const o = c.createOscillator(), g = c.createGain();
          o.type = 'sawtooth';
          o.frequency.setValueAtTime(fr, now + off);
          g.gain.setValueAtTime(0.055, now + off);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + dur);
          o.connect(g); g.connect(this.getOut());
          o.start(now + off); o.stop(now + off + dur + 0.02);
        });
      } catch (_) {}
    },

    explosion() {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const now = c.currentTime;
        // Sub-bass shockwave boom
        const sub = c.createOscillator(), sg = c.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(115, now);
        sub.frequency.exponentialRampToValueAtTime(26, now + 0.65);
        sg.gain.setValueAtTime(0.26, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
        sub.connect(sg); sg.connect(this.getOut());
        sub.start(now); sub.stop(now + 0.75);

        // Low-pass filtered roaring explosion blast noise
        const len = Math.floor(c.sampleRate * 0.75);
        const buf = c.createBuffer(1, len, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.22));
        const src = c.createBufferSource(); src.buffer = buf;
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(720, now); lp.frequency.exponentialRampToValueAtTime(120, now + 0.70);
        const ng = c.createGain(); ng.gain.setValueAtTime(0.18, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.74);
        src.connect(lp); lp.connect(ng); ng.connect(this.getOut());
        src.start(now); src.stop(now + 0.76);
      } catch (_) {}
    },

    raceBeep(isGo = false) {
      if (this.muted) return;
      try {
        const c = this.ensure();
        if (!c) return;
        const now = c.currentTime;
        const o = c.createOscillator(), g = c.createGain();
        o.type = isGo ? 'sawtooth' : 'triangle';
        o.frequency.setValueAtTime(isGo ? 880 : 440, now);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.36 : 0.16));
        o.connect(g); g.connect(this.getOut());
        o.start(now); o.stop(now + (isGo ? 0.38 : 0.18));
      } catch (_) {}
    },

    radioStationIdx: 0,
    radioStations: [
      { name: 'Radio Off',           bpmMs: 400, wave: 'triangle', notes: [] },
      { name: 'Amdavad Desi Beats',  bpmMs: 280, wave: 'triangle', notes: [261.6, 293.7, 329.6, 392.0, 440.0, 392.0, 523.3, 440.0], bass: 130.8 },
      { name: 'Dubai Habibi Synth',  bpmMs: 310, wave: 'sawtooth', notes: [293.7, 311.1, 370.0, 392.0, 440.0, 466.2, 554.4, 440.0], bass: 146.8 },
      { name: 'F1 Hyper-Synthwave',  bpmMs: 215, wave: 'sawtooth', notes: [220.0, 261.6, 329.6, 440.0, 392.0, 329.6, 293.7, 329.6], bass: 110.0 },
      { name: 'ZYRAC Lo-Fi Coding',  bpmMs: 460, wave: 'sine',     notes: [261.6, 329.6, 392.0, 493.9, 440.0, 392.0, 349.2, 329.6], bass: 130.8 }
    ],

    getRadioStationName() {
      const st = this.radioStations[this.radioStationIdx] || this.radioStations[0];
      return st.name;
    },

    toggleRadio() {
      if (this.radioTimer) { clearInterval(this.radioTimer); this.radioTimer = null; }
      this.radioStationIdx = (this.radioStationIdx + 1) % this.radioStations.length;
      this.radioOn = this.radioStationIdx > 0;
      if (!this.radioOn) return false;

      const st = this.radioStations[this.radioStationIdx];
      let step = 0;
      this.radioTimer = setInterval(() => {
        if (!this.radioOn || this.muted || (K.Perf && K.Perf.paused) || (typeof document !== 'undefined' && document.hidden)) return;
        try {
          const c = this.ensure();
          if (!c) return;
          const now = c.currentTime;
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = st.wave;
          osc.frequency.setValueAtTime(st.notes[step % st.notes.length], now);
          g.gain.setValueAtTime(st.wave === 'sawtooth' ? 0.015 : 0.024, now);
          g.gain.exponentialRampToValueAtTime(0.0008, now + (st.bpmMs * 0.0009));
          osc.connect(g); g.connect(this.getOut());
          osc.start(now); osc.stop(now + st.bpmMs * 0.00095);

          if (step % 2 === 0 && st.bass) {
            const b = c.createOscillator(), bg = c.createGain();
            b.type = 'sine'; b.frequency.setValueAtTime(step % 4 === 0 ? st.bass : st.bass * 1.25, now);
            bg.gain.setValueAtTime(0.026, now); bg.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
            b.connect(bg); bg.connect(this.getOut());
            b.start(now); b.stop(now + 0.18);
          }
          step++;
        } catch (e) {}
      }, st.bpmMs);
      return true;
    }
  };

  K.AudioFX = AudioFX;
})(window.KALUPUR);
