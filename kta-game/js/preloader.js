window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const COCKPIT_TIPS = K.IS_MOBILE ? [
    'Tap HORN or WIPER right here — or hit START ENGINE when meter drops!',
    'Menu button (top-right) flies you straight from Ahmedabad to Dubai.',
    'COOL mode keeps Retina HD razor-sharp while keeping your phone cool.',
    'Hold DRIFT or hit ramps in KTR Turbo Rixa #01 for live cash combos!'
  ] : [
    'Click glass for WIPER or hit HORN — press [Enter] to fire the engine!',
    'Hop into KTR Turbo Rixa #01 [E] or fly direct to Burj Khalifa, Dubai.',
    'Walk into ZYRAC Studio HQ [T] or take the lift to the Rooftop Helipad.',
    'Press [G] for 360° Street View, [C] for Mini-Drone Cam, [U] for Weather.'
  ];

  // Authentic 7-segment display bitmasks [a, b, c, d, e, f, g]
  const SEG_MAP = {
    '0': [1, 1, 1, 1, 1, 1, 0],
    '1': [0, 1, 1, 0, 0, 0, 0],
    '2': [1, 1, 0, 1, 1, 0, 1],
    '3': [1, 1, 1, 1, 0, 0, 1],
    '4': [0, 1, 1, 0, 0, 1, 1],
    '5': [1, 0, 1, 1, 0, 1, 1],
    '6': [1, 0, 1, 1, 1, 1, 1],
    '7': [1, 1, 1, 0, 0, 0, 0],
    '8': [1, 1, 1, 1, 1, 1, 1],
    '9': [1, 1, 1, 1, 0, 1, 1]
  };

  // Polygon paths for a single crisp beveled 7-segment digit (32x40 cell)
  const SEG_POLYS = [
    '5,2 25,2 22,6 8,6',       // a (top)
    '26,3 29,6 27,18 23,16',   // b (top-right)
    '25,21 27,34 23,37 21,23', // c (bottom-right)
    '5,38 23,38 20,34 8,34',   // d (bottom)
    '4,21 8,23 6,34 2,36',     // e (bottom-left)
    '5,3 9,6 7,17 3,19',       // f (top-left)
    '6,19 24,19 22,22 7,22'    // g (middle)
  ];

  const Preloader = {
    active: true,
    ready: false,
    dismissed: false,
    rafId: null,
    canvas: null,
    ctx: null,
    startTime: 0,
    lastNow: 0,
    targetPct: 0,
    displayPct: 0,
    lastRenderedInt: -1,
    cssW: 0,
    cssH: 0,
    tipIdx: 0,
    tipTimer: null,
    onEnterCallback: null,

    // Interactive Cockpit Physics State
    parallaxX: 0,
    parallaxY: 0,
    targetParX: 0,
    targetParY: 0,
    charmAngle: 0.12,
    charmVel: 0,
    wiperActive: false,
    wiperPhase: 0,
    wiperAngle: -1.18,
    highBeamAlpha: 0,
    droplets: [],
    ledCells: [],
    segElems: [],

    init() {
      this.active = true;
      this.ready = false;
      this.dismissed = false;
      this.startTime = performance.now();
      this.lastNow = this.startTime;
      this.targetPct = 4;
      this.displayPct = 0;
      this.lastRenderedInt = -1;

      this.buildLedStrip();
      this.buildSevenSegmentSvg();
      this.seedDroplets();

      this.canvas = document.getElementById('pre-blueprint-canvas');
      if (this.canvas) {
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => { if (this.active) this.resizeCanvas(); });
      }

      // Interactive Windshield: Tap glass to sweep wiper, move pointer for cockpit parallax!
      const bay = document.getElementById('pre-windshield-bay');
      if (bay) {
        bay.addEventListener('pointermove', (e) => {
          const r = bay.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
            const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
            this.charmVel += (nx - this.targetParX) * 1.6;
            this.targetParX = nx;
            this.targetParY = ny;
          }
        }, { passive: true });
        bay.addEventListener('click', (e) => {
          if (e.target && e.target.closest('a, button')) return;
          this.triggerWiper(true);
        });
      }

      const wiperBtn = document.getElementById('pre-wiper-btn');
      if (wiperBtn) wiperBtn.addEventListener('click', () => this.triggerWiper(true));

      const hornBtn = document.getElementById('pre-horn-btn');
      if (hornBtn) hornBtn.addEventListener('click', () => this.triggerHorn());

      const enterBtn = document.getElementById('pre-enter-btn');
      if (enterBtn) enterBtn.addEventListener('click', () => this.enterWorld());

      window.addEventListener('keydown', (e) => {
        if (!this.active || this.dismissed) return;
        if (this.ready && (e.code === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          this.enterWorld();
        } else if (e.code === 'KeyH') {
          this.triggerHorn();
        }
      });

      ['cool', 'balanced', 'ultra'].forEach((modeId) => {
        const btn = document.getElementById(`pre-perf-${modeId}`);
        if (!btn) return;
        btn.addEventListener('click', () => {
          if (K.Perf) K.Perf.setMode(modeId, true);
          this.syncPerfPills(modeId);
          this.playClickTone(540, true);
        });
      });

      // Kick off one welcoming initial wiper sweep as the windshield clears!
      setTimeout(() => { if (this.active) this.triggerWiper(false); }, 320);

      const loop = (now) => {
        if (!this.active) return;
        this.renderFrame(now);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    },

    buildLedStrip() {
      const strip = document.getElementById('pre-led-strip');
      if (!strip) return;
      strip.innerHTML = '';
      this.ledCells = [];
      for (let i = 0; i < 20; i++) {
        const d = document.createElement('span');
        d.className = 'pre-led-cell' + (i >= 17 ? ' is-peak' : '');
        strip.appendChild(d);
        this.ledCells.push(d);
      }
    },

    buildSevenSegmentSvg() {
      const svg = document.getElementById('pre-seg-svg');
      if (!svg) return;
      const NS = 'http://www.w3.org/2000/svg';
      svg.innerHTML = '';
      this.segElems = [];
      for (let d = 0; d < 3; d++) {
        const grp = document.createElementNS(NS, 'g');
        grp.setAttribute('transform', `translate(${d * 36 + 2}, 0)`);
        const polys = [];
        for (let s = 0; s < 7; s++) {
          const p = document.createElementNS(NS, 'polygon');
          p.setAttribute('points', SEG_POLYS[s]);
          p.setAttribute('fill', '#1E1815');
          grp.appendChild(p);
          polys.push(p);
        }
        svg.appendChild(grp);
        this.segElems.push(polys);
      }
      this.updateSevenSegment(0);
    },

    updateSevenSegment(num) {
      const clamped = Math.max(0, Math.min(100, Math.round(num)));
      if (clamped === this.lastRenderedInt) return;
      this.lastRenderedInt = clamped;

      const str = String(clamped).padStart(3, '0');
      for (let d = 0; d < 3; d++) {
        const mask = SEG_MAP[str[d]] || SEG_MAP['0'];
        const isLeadingZero = (d === 0 && clamped < 100) || (d === 1 && clamped < 10);
        const polys = this.segElems[d];
        if (!polys) continue;
        for (let s = 0; s < 7; s++) {
          if (isLeadingZero) {
            polys[s].setAttribute('fill', '#161312');
          } else {
            polys[s].setAttribute('fill', mask[s] ? (clamped === 100 ? '#FFFFFF' : '#E85D04') : '#1E1815');
          }
        }
      }

      const pctEl = document.getElementById('pre-pct-num');
      if (pctEl) pctEl.textContent = String(clamped);
      const barEl = document.getElementById('pre-bar-fill');
      if (barEl) barEl.style.width = `${clamped}%`;

      const litCount = Math.round((clamped / 100) * this.ledCells.length);
      for (let i = 0; i < this.ledCells.length; i++) {
        this.ledCells[i].classList.toggle('is-lit', i < litCount);
      }
    },

    seedDroplets() {
      this.droplets = [];
      for (let i = 0; i < 34; i++) {
        this.droplets.push({
          nx: 0.06 + Math.random() * 0.88,
          ny: 0.14 + Math.random() * 0.78,
          r: 1.4 + Math.random() * 2.4,
          alpha: 0.22 + Math.random() * 0.35
        });
      }
    },

    triggerWiper(fromUser = false) {
      if (this.wiperActive) return;
      this.wiperActive = true;
      this.wiperPhase = 0;
      this.charmVel += (Math.random() > 0.5 ? 1 : -1) * 1.4;
      const btn = document.getElementById('pre-wiper-btn');
      if (btn) {
        btn.classList.add('is-pressed');
        setTimeout(() => btn.classList.remove('is-pressed'), 220);
      }
      this.playClickTone(320, fromUser);
    },

    triggerHorn() {
      this.highBeamAlpha = 1.0;
      this.charmVel += (Math.random() > 0.5 ? 1 : -1) * 3.8;
      const btn = document.getElementById('pre-horn-btn');
      if (btn) {
        btn.classList.add('is-pressed');
        setTimeout(() => btn.classList.remove('is-pressed'), 220);
      }
      try {
        if (K.AudioFX && K.AudioFX.horn) K.AudioFX.horn('Auto-Rickshaw');
      } catch (_) {}
      try {
        if (K.IS_MOBILE && navigator && navigator.vibrate) navigator.vibrate(18);
      } catch (_) {}
    },

    playClickTone(freq, allowUnlock = false) {
      try {
        if (!K.AudioFX || K.AudioFX.muted) return;
        const c = allowUnlock && K.AudioFX.ensure ? K.AudioFX.ensure() : K.AudioFX.ctx;
        if (!c) return;
        const fire = () => {
          const osc = c.createOscillator(), g = c.createGain();
          osc.connect(g); g.connect(K.AudioFX.getOut ? K.AudioFX.getOut() : c.destination);
          const now = c.currentTime;
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.032, now);
          g.gain.exponentialRampToValueAtTime(0.0005, now + 0.045);
          osc.start(now); osc.stop(now + 0.05);
        };
        if (c.state === 'suspended' && allowUnlock) {
          c.resume().then(fire).catch(() => {});
        } else if (c.state === 'running') {
          fire();
        }
      } catch (_) {}
    },

    resizeCanvas() {
      if (!this.canvas) return;
      const bay = this.canvas.parentElement;
      const rect = bay ? bay.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight * 0.55 };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(150, Math.floor(rect.height));
      if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.cssW = w;
      this.cssH = h;
    },

    syncPerfPills(activeMode) {
      ['cool', 'balanced', 'ultra'].forEach((id) => {
        const b = document.getElementById(`pre-perf-${id}`);
        if (b) b.classList.toggle('active', id === activeMode);
      });
    },

    nextFrame() {
      return new Promise((resolve) => {
        requestAnimationFrame(() => setTimeout(resolve, 12));
      });
    },

    setStage(pct, _codeTag, headline, subline) {
      this.targetPct = Math.max(this.targetPct, Math.min(100, pct));
      const headEl = document.getElementById('pre-stage-title');
      const subEl = document.getElementById('pre-stage-sub');
      if (headEl && headline) headEl.textContent = headline.toUpperCase();
      if (subEl && subline) subEl.textContent = subline;
    },

    markReady(onEnter) {
      this.ready = true;
      this.targetPct = 100;
      this.onEnterCallback = onEnter;
      if (K.Perf) this.syncPerfPills(K.Perf.mode);

      // Flip the physical FOR HIRE metal flag DOWN to HIRED!
      const flag = document.getElementById('pre-meter-flag');
      const flagTxt = document.getElementById('pre-flag-text');
      const lamp = document.getElementById('pre-meter-lamp');
      const stTxt = document.getElementById('pre-meter-state');
      if (flag) flag.classList.add('is-down');
      if (flagTxt) flagTxt.textContent = 'HIRED';
      if (lamp) lamp.classList.add('is-hired');
      if (stTxt) stTxt.textContent = 'READY';

      const headEl = document.getElementById('pre-stage-title');
      const subEl = document.getElementById('pre-stage-sub');
      if (headEl) headEl.textContent = 'METER DOWN · READY';
      if (subEl) subEl.textContent = COCKPIT_TIPS[0];

      this.tipTimer = setInterval(() => {
        if (!this.active) { clearInterval(this.tipTimer); return; }
        this.tipIdx = (this.tipIdx + 1) % COCKPIT_TIPS.length;
        if (subEl) subEl.textContent = COCKPIT_TIPS[this.tipIdx];
      }, 4200);

      const enterBtn = document.getElementById('pre-enter-btn');
      if (enterBtn) {
        enterBtn.disabled = false;
        enterBtn.classList.add('is-ready');
      }
      this.charmVel += 2.2;
    },

    enterWorld() {
      if (!this.ready || this.dismissed) return;
      this.dismissed = true;
      try {
        if (K.AudioFX) {
          K.AudioFX.ensure();
          if (K.AudioFX.missionComplete) K.AudioFX.missionComplete();
        }
      } catch (_) {}
      try {
        if (K.IS_MOBILE && navigator && navigator.vibrate) navigator.vibrate([18, 25, 32]);
      } catch (_) {}

      const root = document.getElementById('zyrac-preloader');
      if (root) root.classList.add('is-exiting');
      document.body.classList.remove('preloader-active');

      if (typeof this.onEnterCallback === 'function') this.onEnterCallback();

      setTimeout(() => {
        this.active = false;
        if (this.rafId) cancelAnimationFrame(this.rafId);
        if (this.tipTimer) clearInterval(this.tipTimer);
        if (root) root.remove();
      }, 560);
    },

    renderFrame(now) {
      const dt = Math.min(0.05, Math.max(0.004, (now - this.lastNow) * 0.001));
      this.lastNow = now;
      const t = (now - this.startTime) * 0.001;

      this.displayPct += (this.targetPct - this.displayPct) * Math.min(1, dt * 8.5);
      if (this.targetPct === 100 && this.displayPct > 99.4) this.displayPct = 100;
      this.updateSevenSegment(this.displayPct);

      // Update cockpit parallax & hanging charm pendulum physics
      this.parallaxX += (this.targetParX - this.parallaxX) * Math.min(1, dt * 6);
      this.parallaxY += (this.targetParY - this.parallaxY) * Math.min(1, dt * 6);
      const bump = Math.sin(t * 2.9) * 0.18 + Math.sin(t * 7.1) * 0.06;
      const charmAcc = -24 * this.charmAngle - 2.6 * this.charmVel + bump;
      this.charmVel += charmAcc * dt;
      this.charmAngle = Math.max(-0.68, Math.min(0.68, this.charmAngle + this.charmVel * dt));

      // Update high-beam decay
      if (this.highBeamAlpha > 0) this.highBeamAlpha = Math.max(0, this.highBeamAlpha - dt * 2.6);

      // Update windshield wiper arc (-1.18 rad -> +1.18 rad -> -1.18 rad)
      if (this.wiperActive) {
        this.wiperPhase += dt * 1.55;
        if (this.wiperPhase >= 1) {
          this.wiperActive = false;
          this.wiperPhase = 0;
          this.wiperAngle = -1.18;
        } else {
          const swing = Math.sin(this.wiperPhase * Math.PI);
          this.wiperAngle = -1.18 + swing * 2.36;
        }
      }

      if (!this.ctx || !this.cssW) return;
      const ctx = this.ctx, W = this.cssW, H = this.cssH;
      const px = this.parallaxX * 14;
      const py = this.parallaxY * 7;
      const vpX = W * 0.5 - px;
      const horY = H * 0.56 - py;

      // 1. Crisp Architectural Twilight Sky (Matte Charcoal -> Terracotta -> Vivid ZYRAC Orange Horizon)
      const sky = ctx.createLinearGradient(0, 0, 0, horY + 10);
      sky.addColorStop(0.0, '#0B0B0E');
      sky.addColorStop(0.54, '#18141A');
      sky.addColorStop(0.84, '#4B1F0F');
      sky.addColorStop(1.0, '#E85D04');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Clean Geometric Setting Sun Disc behind Kalupur Horizon
      const sunR = Math.min(W, H) * 0.14;
      ctx.fillStyle = 'rgba(232, 93, 4, 0.34)';
      ctx.beginPath(); ctx.arc(vpX, horY, sunR * 1.65, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FF7B29';
      ctx.beginPath(); ctx.arc(vpX, horY, sunR * 0.72, Math.PI, 0); ctx.fill();

      // Subtle Crisp Stars in upper sky
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      for (let i = 0; i < 24; i++) {
        const sx = ((i * 89.7) % W);
        const sy = ((i * 37.3) % (horY * 0.52));
        ctx.globalAlpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.8 + i));
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }
      ctx.globalAlpha = 1;

      // 2. Horizon Landmarks: Old City Pols (Left) · Kalupur Tower (Center) · Atal Arch & Burj Spire (Right)
      const sScale = Math.min(1.0, H / 380);
      ctx.fillStyle = '#0E0E12';
      ctx.fillRect(0, horY, W, H - horY);

      // Stepped Old City Rooftops
      for (let i = 0; i < 16; i++) {
        const bx = (i / 16) * W - px * 0.4;
        const bw = W / 15;
        const bh = (18 + ((i * 41) % 38)) * sScale;
        ctx.fillStyle = '#111115';
        ctx.fillRect(bx, horY - bh, bw, bh + 2);
      }

      // Kalupur Clock Tower centered near vanishing point
      const ktX = vpX - W * 0.08;
      const ktH = 66 * sScale;
      ctx.fillStyle = '#09090B';
      ctx.fillRect(ktX - 9 * sScale, horY - ktH, 18 * sScale, ktH + 2);
      ctx.beginPath();
      ctx.moveTo(ktX - 11 * sScale, horY - ktH);
      ctx.lineTo(ktX, horY - ktH - 18 * sScale);
      ctx.lineTo(ktX + 11 * sScale, horY - ktH);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ktX, horY - ktH * 0.72, 3.6 * sScale, 0, Math.PI * 2);
      ctx.fill();

      // Atal Bridge Geometric Rib Arch (Mid-Right)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(vpX + W * 0.06, horY);
      ctx.quadraticCurveTo(vpX + W * 0.22, horY - 40 * sScale, vpX + W * 0.36, horY);
      ctx.stroke();

      // Burj Khalifa Needle Silhouette (Far Right)
      const bkX = vpX + W * 0.39;
      ctx.fillStyle = '#09090B';
      ctx.fillRect(bkX - 7 * sScale, horY - 38 * sScale, 14 * sScale, 40 * sScale);
      ctx.fillRect(bkX - 4 * sScale, horY - 68 * sScale, 8 * sScale, 32 * sScale);
      ctx.fillRect(bkX - 1.5 * sScale, horY - 102 * sScale, 3 * sScale, 36 * sScale);
      if (Math.sin(t * 4) > 0) {
        ctx.fillStyle = '#E85D04';
        ctx.beginPath(); ctx.arc(bkX, horY - 103 * sScale, 2.2, 0, Math.PI * 2); ctx.fill();
      }

      // 3. 1ST-PERSON PERSPECTIVE KALUPUR ROAD (Scrolling smoothly into the horizon!)
      const roadWBot = W * 0.92;
      const roadWTop = W * 0.07;
      ctx.fillStyle = '#151519';
      ctx.beginPath();
      ctx.moveTo(vpX - roadWTop * 0.5, horY);
      ctx.lineTo(vpX + roadWTop * 0.5, horY);
      ctx.lineTo(vpX + roadWBot * 0.5, H);
      ctx.lineTo(vpX - roadWBot * 0.5, H);
      ctx.closePath();
      ctx.fill();

      // High-Beam Headlight Cone on Road when HORN is tapped!
      if (this.highBeamAlpha > 0.01) {
        const hb = ctx.createLinearGradient(vpX, H, vpX, horY);
        hb.addColorStop(0, `rgba(255, 245, 214, ${0.46 * this.highBeamAlpha})`);
        hb.addColorStop(1, 'rgba(255, 245, 214, 0)');
        ctx.fillStyle = hb;
        ctx.beginPath();
        ctx.moveTo(vpX - roadWTop * 0.9, horY);
        ctx.lineTo(vpX + roadWTop * 0.9, horY);
        ctx.lineTo(vpX + roadWBot * 0.44, H);
        ctx.lineTo(vpX - roadWBot * 0.44, H);
        ctx.closePath();
        ctx.fill();
      }

      // Crisp Perspective Curb Lines (ZYRAC Orange Left/Right Edge Stripes)
      ctx.strokeStyle = 'rgba(232, 93, 4, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(vpX - roadWTop * 0.5, horY); ctx.lineTo(vpX - roadWBot * 0.5, H);
      ctx.moveTo(vpX + roadWTop * 0.5, horY); ctx.lineTo(vpX + roadWBot * 0.5, H);
      ctx.stroke();

      // Scrolling Depth-Projected Center Dashes + Passing Streetlamps!
      const speed = this.ready ? 1.35 : 0.72;
      const scroll = (t * speed) % 1;
      for (let i = 0; i < 8; i++) {
        const z1 = (i + (1 - scroll)) / 8;
        const z2 = Math.min(1, z1 + 0.055);
        const y1 = horY + Math.pow(z1, 2.2) * (H - horY);
        const y2 = horY + Math.pow(z2, 2.2) * (H - horY);
        const w1 = 1 + Math.pow(z1, 2.0) * 6;

        // Center road dash
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.fillRect(vpX - w1 * 0.5, y1, w1, Math.max(1.5, y2 - y1));

        // Left & Right Streetlamp Poles rushing past!
        const edgeX = (roadWTop * 0.5 + (roadWBot * 0.5 - roadWTop * 0.5) * Math.pow(z1, 2.2)) * 1.06;
        const poleH = (12 + Math.pow(z1, 2.0) * 95) * sScale;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1 + z1 * 1.4;
        [-1, 1].forEach((side) => {
          const lx = vpX + side * edgeX;
          ctx.beginPath();
          ctx.moveTo(lx, y1);
          ctx.lineTo(lx, y1 - poleH);
          ctx.stroke();
          ctx.fillStyle = side < 0 ? '#FF7B29' : '#FFF7ED';
          ctx.beginPath();
          ctx.arc(lx - side * 4 * z1, y1 - poleH, 1.2 + z1 * 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // 4. Windshield Glass Mist Droplets (Wiped away cleanly by the wiper blade!)
      const pivX = W * 0.5;
      const pivY = H + 6;
      const bladeLen = Math.min(W * 0.52, H * 0.88);
      for (let i = 0; i < this.droplets.length; i++) {
        const dr = this.droplets[i];
        const dx = dr.nx * W, dy = dr.ny * H;
        if (this.wiperActive) {
          const dist = Math.hypot(dx - pivX, dy - pivY);
          const ang = Math.atan2(dx - pivX, pivY - dy);
          if (dist < bladeLen && Math.abs(ang - this.wiperAngle) < 0.18) {
            dr.alpha = 0.0;
          }
        } else if (dr.alpha < 0.34) {
          dr.alpha = Math.min(0.34, dr.alpha + dt * 0.045);
        }
        if (dr.alpha > 0.02) {
          ctx.fillStyle = `rgba(255, 255, 255, ${dr.alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(dx, dy, dr.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. AUTHENTIC BAJAJ RE SINGLE CENTER-MOUNTED WINDSHIELD WIPER BLADE!
      ctx.save();
      ctx.translate(pivX, pivY);
      ctx.rotate(this.wiperAngle);
      ctx.strokeStyle = '#09090B';
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -bladeLen); ctx.stroke();
      ctx.strokeStyle = '#3F3F46';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(0, -bladeLen * 0.28); ctx.lineTo(0, -bladeLen * 0.98); ctx.stroke();
      ctx.restore();

      // 6. SWINGING REARVIEW MIRROR & HANGING ZYRAC ORANGE CHARM (REAL PENDULUM PHYSICS!)
      const mirX = W * 0.5 + px * 0.35;
      const mirY = Math.max(44, H * 0.14);
      // Mirror mount stalk
      ctx.fillStyle = '#09090B';
      ctx.fillRect(mirX - 3, 0, 6, mirY);
      // Mirror body housing
      ctx.fillStyle = '#111113';
      ctx.strokeStyle = '#2E2E36';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(mirX - 42, mirY - 9, 84, 18, 4);
      else ctx.rect(mirX - 42, mirY - 9, 84, 18);
      ctx.fill(); ctx.stroke();
      // Subtle amber sunset reflection inside mirror glass
      ctx.fillStyle = 'rgba(232, 93, 4, 0.22)';
      ctx.fillRect(mirX - 36, mirY - 5, 72, 10);

      // Hanging cord & Official ZYRAC Orange Tag Charm swinging underneath!
      ctx.save();
      ctx.translate(mirX, mirY + 9);
      ctx.rotate(this.charmAngle);
      const cordLen = Math.min(34, H * 0.13);
      ctx.strokeStyle = '#D4D4D8';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, cordLen); ctx.stroke();
      // Sleek matte black & vivid orange tag charm
      ctx.fillStyle = '#111113';
      ctx.strokeStyle = '#E85D04';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-10, cordLen, 20, 20, 3);
      else ctx.rect(-10, cordLen, 20, 20);
      ctx.fill(); ctx.stroke();
      if (K.Textures && K.Textures.drawZyracLogo) {
        K.Textures.drawZyracLogo(ctx, 0, cordLen + 10, 14, { mode: 'dark', border: false });
      } else {
        ctx.fillStyle = '#E85D04';
        ctx.fillRect(-5, cordLen + 8, 10, 4);
      }
      ctx.restore();
    }
  };

  K.Preloader = Preloader;
})(window.KALUPUR);
