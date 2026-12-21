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
    engineFilter: null,
    engineGain: null,
    engineType: null,
    rainNode: null,
    rainGain: null,
    waveNode: null,
    waveGain: null,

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

    // Realistic Continuous Engine RPM Synthesizer tailored per Vehicle Class
    startEngine(type) {
      try {
        const c = this.ensure();
        if (!c) return;
        this.stopEngine();

        const osc = c.createOscillator();
        const sub = c.createOscillator();
        const filter = c.createBiquadFilter();
        const gain = c.createGain();

        filter.type = 'lowpass';

        if (type === 'Scooter') {
          osc.type = 'triangle';
          sub.type = 'sawtooth';
          osc.frequency.value = 68;
          sub.frequency.value = 136;
          filter.frequency.value = 420;
        } else if (type === 'KTR Turbo Rixa') {
          osc.type = 'sawtooth';
          sub.type = 'triangle';
          osc.frequency.value = 62;
          sub.frequency.value = 31;
          filter.frequency.value = 480;
        } else if (type === 'Auto-Rickshaw') {
          osc.type = 'sawtooth';
          sub.type = 'square';
          osc.frequency.value = 44;
          sub.frequency.value = 22;
          filter.frequency.value = 290;
        } else if (type === 'F1 Car') {
          osc.type = 'sawtooth'; sub.type = 'triangle'; osc.frequency.value = 168; sub.frequency.value = 336; filter.frequency.value = 1850;
        } else if (type === 'Porsche 911' || type === 'Ferrari') {
          osc.type = 'sawtooth'; sub.type = 'triangle'; osc.frequency.value = 112; sub.frequency.value = 224; filter.frequency.value = 1180;
        } else if (type === 'Lamborghini' || type === 'Bugatti' || type === 'McLaren') {
          osc.type = 'sawtooth'; sub.type = 'sawtooth'; osc.frequency.value = 96; sub.frequency.value = 192; filter.frequency.value = 1280;
        } else if (type === 'Rolls-Royce') {
          osc.type = 'sine'; sub.type = 'triangle'; osc.frequency.value = 54; sub.frequency.value = 108; filter.frequency.value = 310;
        } else if (type === 'Go-Kart') {
          osc.type = 'sawtooth'; sub.type = 'square'; osc.frequency.value = 112; sub.frequency.value = 224; filter.frequency.value = 820;
        } else if (type === 'Dubai Sky-Taxi') {
          osc.type = 'sine'; sub.type = 'triangle'; osc.frequency.value = 195; sub.frequency.value = 390; filter.frequency.value = 780;
        } else if (type === 'Helicopter') {
          osc.type = 'triangle'; sub.type = 'sine'; osc.frequency.value = 64; sub.frequency.value = 32; filter.frequency.value = 320;
        } else if (type === 'Superbike') {
          osc.type = 'sawtooth';
          sub.type = 'triangle';
          osc.frequency.value = 92;
          sub.frequency.value = 184;
          filter.frequency.value = 640;
        } else if (type === 'Jet Ski') {
          osc.type = 'sawtooth';
          sub.type = 'triangle';
          osc.frequency.value = 105;
          sub.frequency.value = 210;
          filter.frequency.value = 720;
        } else if (type === 'Riverfront Buggy') {
          osc.type = 'sine';
          sub.type = 'triangle';
          osc.frequency.value = 180;
          sub.frequency.value = 360;
          filter.frequency.value = 900;
        } else if (type === 'River Cruise') {
          osc.type = 'triangle';
          sub.type = 'sine';
          osc.frequency.value = 46;
          sub.frequency.value = 23;
          filter.frequency.value = 280;
        } else if (type === 'Speedboat') {
          osc.type = 'sawtooth';
          sub.type = 'sine';
          osc.frequency.value = 56;
          sub.frequency.value = 28;
          filter.frequency.value = 410;
        } else if (type === 'Express Train') {
          osc.type = 'sine';
          sub.type = 'triangle';
          osc.frequency.value = 54;
          sub.frequency.value = 108;
          filter.frequency.value = 260;
        } else if (type === 'Luxury SUV') {
          osc.type = 'sawtooth'; sub.type = 'sine'; osc.frequency.value = 38; sub.frequency.value = 19; filter.frequency.value = 290;
        } else if (type === 'Desert Buggy') {
          osc.type = 'sawtooth'; sub.type = 'square'; osc.frequency.value = 78; sub.frequency.value = 156; filter.frequency.value = 640;
        } else if (type === 'Police Interceptor' || type === 'Dubai Super Patrol' || type === 'Hypercar' || type === 'Sports Car' || type === 'Dubai Taxi') {
          osc.type = 'sawtooth';
          sub.type = 'sawtooth';
          osc.frequency.value = 52;
          sub.frequency.value = 26;
          filter.frequency.value = 380;
        } else {
          osc.type = 'sawtooth';
          sub.type = 'triangle';
          osc.frequency.value = 48;
          sub.frequency.value = 24;
          filter.frequency.value = 320;
        }

        gain.gain.value = 0.001;
        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(this.getOut());
        osc.start();
        sub.start();

        this.engineOsc = osc;
        this.engineSub = sub;
        this.engineFilter = filter;
        this.engineGain = gain;
        this.engineType = type;
      } catch (e) {}
    },

    updateEngine(speedRatio, throttle, nitro) {
      if (!this.engineOsc || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const r = Math.max(0, Math.min(1.4, speedRatio));
        const boost = nitro ? 1.28 : 1.0;
        const t = this.engineType;
        let baseFreq = 52, span = 120, vol = 0.036, cut = 380;

        if (t === 'F1 Car') {
          // Authentic 8-speed sequential F1 gearbox RPM sawtooth curve (revs 9,500 -> 15,000 RPM per gear!)
          const gearCount = 8;
          const gFloat = Math.max(0, Math.min(gearCount - 0.01, r * (gearCount - 0.4)));
          const gIdx = Math.floor(gFloat);
          const inGear = gFloat - gIdx;
          const gearRpmFrac = Math.min(1.0, 0.38 + inGear * 0.62 + (gIdx / gearCount) * 0.18);
          baseFreq = 162;
          span = 390 * gearRpmFrac / Math.max(0.18, r || 0.18);
          const f1Freq = (162 + gearRpmFrac * 410) * (nitro ? 1.12 : 1.0);
          const f1Vol = (throttle ? 0.042 : 0.018) * (nitro ? 1.18 : 1.0);
          this.engineOsc.frequency.setTargetAtTime(f1Freq, now, 0.03);
          this.engineSub.frequency.setTargetAtTime(f1Freq * 2.0, now, 0.03);
          this.engineFilter.frequency.setTargetAtTime(1400 + gearRpmFrac * 2400, now, 0.04);
          this.engineGain.gain.setTargetAtTime(f1Vol, now, 0.05);
          return;
        } else if (t === 'Porsche 911' || t === 'Ferrari' || t === 'Lamborghini' || t === 'Bugatti' || t === 'McLaren') {
          baseFreq = (t === 'Porsche 911' || t === 'Ferrari') ? 108 : 92;
          span = 315; vol = 0.038; cut = 950 + r * 1850;
        } else if (t === 'Rolls-Royce') {
          baseFreq = 52; span = 88; vol = 0.018; cut = 280 + r * 360;
        } else if (t === 'Scooter') {
          baseFreq = 68; span = 145; vol = 0.026; cut = 460 + r * 620;
        } else if (t === 'KTR Turbo Rixa') {
          baseFreq = 60; span = 148; vol = 0.034; cut = 460 + r * 860;
        } else if (t === 'Auto-Rickshaw') {
          baseFreq = 42; span = 78; vol = 0.032; cut = 280 + r * 420;
        } else if (t === 'Superbike') {
          baseFreq = 95; span = 290; vol = 0.034; cut = 680 + r * 1400;
        } else if (t === 'Jet Ski') {
          baseFreq = 108; span = 240; vol = 0.030; cut = 760 + r * 1150;
        } else if (t === 'Riverfront Buggy') {
          baseFreq = 190; span = 220; vol = 0.016; cut = 900 + r * 950;
        } else if (t === 'River Cruise') {
          baseFreq = 44; span = 72; vol = 0.036; cut = 260 + r * 420;
        } else if (t === 'Speedboat') {
          baseFreq = 54; span = 150; vol = 0.038; cut = 420 + r * 860;
        } else if (t === 'Express Train') {
          baseFreq = 50; span = 90; vol = 0.038; cut = 260 + r * 450;
        } else if (t === 'Hypercar') {
          baseFreq = 62; span = 220; vol = 0.04; cut = 520 + r * 1200;
        } else if (t === 'Luxury SUV') {
          baseFreq = 36; span = 115; vol = 0.042; cut = 300 + r * 640;
        } else if (t === 'Desert Buggy') {
          baseFreq = 78; span = 180; vol = 0.034; cut = 580 + r * 980;
        } else if (t === 'Police Interceptor' || t === 'Dubai Super Patrol' || t === 'Sports Car' || t === 'Dubai Taxi') {
          baseFreq = 50; span = 165; vol = 0.038; cut = 420 + r * 920;
        } else {
          baseFreq = 44; span = 88; vol = 0.03; cut = 320 + r * 480;
        }

        // Simulated 4-gear shift pitch sawtooth for cars/bikes
        const gearSaw = (t === 'Scooter' || t === 'Express Train') ? r : ((r * 3.2) % 1) * 0.55 + r * 0.5;
        const freq = (baseFreq + gearSaw * span) * boost;
        const subMult = (t === 'Scooter' || t === 'Superbike') ? 2.0 : 0.5;

        this.engineOsc.frequency.setTargetAtTime(freq, now, 0.06);
        this.engineSub.frequency.setTargetAtTime(freq * subMult, now, 0.06);
        this.engineFilter.frequency.setTargetAtTime(cut * boost, now, 0.07);
        this.engineGain.gain.setTargetAtTime(vol * (throttle ? 1.15 : 0.65) + r * 0.014, now, 0.08);
      } catch (e) {}
    },

    stopEngine() {
      try {
        if (this.engineOsc) { this.engineOsc.stop(); this.engineOsc.disconnect(); }
        if (this.engineSub) { this.engineSub.stop(); this.engineSub.disconnect(); }
        if (this.engineFilter) this.engineFilter.disconnect();
        if (this.engineGain) this.engineGain.disconnect();
      } catch (e) {}
      this.engineOsc = null;
      this.engineSub = null;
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

    horn(type) {
      if (this.muted) return;
      if (type === 'Express Train') { this.trainHorn(); return; }
      try {
        const c = this.ensure();
        if (!c) return;
        const osc = c.createOscillator(), g = c.createGain();
        osc.connect(g); g.connect(this.getOut());
        const now = c.currentTime;
        osc.type = (type === 'Scooter' || type === 'Superbike') ? 'square' : 'sawtooth';
        const freq = type === 'Scooter' ? 460 : type === 'Superbike' ? 520 : type === 'KTR Turbo Rixa' ? 410 : type === 'Auto-Rickshaw' ? 370 : 275;
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now); osc.stop(now + 0.25);
      } catch (e) {}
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

    toggleRadio() {
      this.radioOn = !this.radioOn;
      if (!this.radioOn) {
        clearInterval(this.radioTimer);
        this.radioTimer = null;
        return false;
      }
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
      let step = 0;
      this.radioTimer = setInterval(() => {
        if (!this.radioOn || this.muted || (K.Perf && K.Perf.paused) || (typeof document !== 'undefined' && document.hidden)) return;
        try {
          const c = this.ensure();
          if (!c) return;
          const osc = c.createOscillator(), g = c.createGain();
          osc.connect(g); g.connect(this.getOut());
          const now = c.currentTime;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(notes[step % notes.length], now);
          g.gain.setValueAtTime(0.024, now);
          g.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);
          osc.start(now); osc.stop(now + 0.36);
          step = (step + (Math.random() > 0.4 ? 1 : 2)) % notes.length;
        } catch (e) {}
      }, 380);
      return true;
    }
  };

  K.AudioFX = AudioFX;
})(window.KALUPUR);
