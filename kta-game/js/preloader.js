window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const DESKTOP_FIELD_NOTES = [
    'Press H near Tankshal Market or Kalupur Tower — pedestrians step aside for your horn.',
    'Walk straight through the sliding glass doors of ZYRAC HQ to ship client websites or take the lift to the rooftop helipad.',
    'Board the 3-Car Blue Line Metro via the glowing street escalators near Ahmedabad Junction.',
    'Switch to Street View [G] for 360-degree eye-level walking, optical zoom, and cockpit driving.',
    'Automated traffic & KTR Rixa Patrol follow real roads via A* routing — while you can drive anywhere! Built purely for play & entertainment.',
    'Fly direct from Kalupur (AMD) to Dubai (DXB) via Phone → Travel or SVPI Airport Gate — even ship your KTR Turbo Rixa #01!'
  ];

  const MOBILE_FIELD_NOTES = [
    'Touch anywhere on the bottom-left to walk — push past the outer ring to auto-sprint.',
    'Drag anywhere on the screen to look 360° around Kalupur — double-tap to recenter the camera.',
    'Tap the circular minimap anytime to open the full map and fast-travel to Atal Bridge, ZYRAC HQ, or Kankaria Lake.',
    'While driving, slide your left thumb across the arrows or tap STICK for smooth analog steering.',
    'Walk into ZYRAC HQ through the sliding glass doors and tap ACT to ship websites or ride up to the helipad.',
    'Tap Fly Dubai in Menu or Phone → Travel to explore Burj Khalifa, Palm Jumeirah & Dubai Marina! Cool Mode keeps phones ice-cold.'
  ];

  const FIELD_NOTES = K.IS_MOBILE ? MOBILE_FIELD_NOTES : DESKTOP_FIELD_NOTES;

  // Key blueprint landmarks highlighted on the live drafting canvas
  const MAP_PINS = [
    { label: 'KALUPUR TOWER', x: -6, z: -68, col: '#E29B47', major: true },
    { label: 'ZYRAC HQ', x: 24, z: -40, col: '#38BDF8', major: true },
    { label: 'ATAL BRIDGE', x: -350, z: 22, col: '#38BDF8', major: true },
    { label: 'AHMEDABAD JN', x: 204, z: 48, col: '#F4F1EA', major: true },
    { label: 'KANKARIA LAKE', x: 274, z: 312, col: '#22D3EE', major: true },
    { label: 'MANEK CHOWK', x: -44, z: 196, col: '#F97316', major: false },
    { label: 'MANDIR 1822', x: -146, z: -86, col: '#F5B041', major: false },
    { label: 'DARWAZA', x: 145, z: -112, col: '#D95D39', major: false },
    { label: 'TANKSHAL', x: -76, z: 84, col: '#E29B47', major: false },
    { label: 'JHULTA MINARA', x: 186, z: 168, col: '#E29B47', major: false }
  ];

  // Citizen crowd cluster centers that ripple onto the blueprint when people load
  const CITIZEN_CLUSTERS = [
    { x: -10, z: -62, n: 10 },
    { x: -104, z: 70, n: 10 },
    { x: 142, z: 106, n: 8 },
    { x: 186, z: 50, n: 10 },
    { x: -44, z: 188, n: 11 },
    { x: -62, z: -146, n: 7 },
    { x: -142, z: -62, n: 6 },
    { x: 36, z: 124, n: 7 },
    { x: -350, z: 22, n: 7 },
    { x: 274, z: 312, n: 8 },
    { x: 24, z: -40, n: 6 }
  ];

  const Preloader = {
    active: true,
    ready: false,
    dismissed: false,
    rafId: null,
    canvas: null,
    ctx: null,
    startTime: 0,

    targetPct: 0,
    displayPct: 0,
    stageIdx: 0,
    stats: { landmarks: 0, people: 0, vehicles: 0, modules: 0 },
    targetStats: { landmarks: 0, people: 0, vehicles: 0, modules: 0 },
    citizenDots: [],
    noteIdx: 0,
    noteTimer: null,
    onEnterCallback: null,

    init() {
      this.active = true;
      this.ready = false;
      this.dismissed = false;
      this.startTime = performance.now();
      this.targetPct = 4;
      this.displayPct = 0;
      this.stageIdx = 0;

      // Pre-generate deterministic citizen coordinates for the live crowd ripple layer
      this.citizenDots = [];
      let seed = 1337;
      const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      CITIZEN_CLUSTERS.forEach((cl) => {
        for (let i = 0; i < cl.n; i++) {
          const ang = rand() * Math.PI * 2;
          const rad = 4 + rand() * 24;
          this.citizenDots.push({
            x: cl.x + Math.cos(ang) * rad,
            z: cl.z + Math.sin(ang) * rad,
            delay: rand() * 0.85,
            phase: rand() * Math.PI * 2,
            isHero: i === 0 && rand() > 0.55
          });
        }
      });

      this.canvas = document.getElementById('pre-blueprint-canvas');
      if (this.canvas) {
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => { if (this.active) this.resizeCanvas(); });
      }

      // Bind Enter Kalupur button & keyboard shortcut
      const enterBtn = document.getElementById('pre-enter-btn');
      if (enterBtn) {
        enterBtn.addEventListener('click', () => this.enterWorld());
      }
      window.addEventListener('keydown', (e) => {
        if (!this.active || !this.ready || this.dismissed) return;
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          this.enterWorld();
        }
      });

      // Thermal mode selector pills right inside the preloader
      ['cool', 'balanced', 'ultra'].forEach((modeId) => {
        const btn = document.getElementById(`pre-perf-${modeId}`);
        if (!btn) return;
        btn.addEventListener('click', () => {
          if (K.Perf) K.Perf.setMode(modeId, true);
          this.syncPerfPills(modeId);
        });
      });

      // Rotate authentic Kalupur field notes
      this.renderFieldNote();
      this.noteTimer = setInterval(() => {
        if (!this.active) { clearInterval(this.noteTimer); return; }
        this.noteIdx = (this.noteIdx + 1) % FIELD_NOTES.length;
        this.renderFieldNote();
      }, 4200);

      // Start smooth blueprint drafting loop
      const loop = (now) => {
        if (!this.active) return;
        this.renderFrame(now);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    },

    resizeCanvas() {
      if (!this.canvas) return;
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(260, Math.floor(rect.width));
      const h = Math.max(190, Math.floor(rect.height));
      if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
        this.canvas.width = w * dpr;
        this.canvas.height = h * dpr;
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.cssW = w;
      this.cssH = h;
    },

    renderFieldNote() {
      const el = document.getElementById('pre-field-note');
      if (!el) return;
      el.style.opacity = '0';
      setTimeout(() => {
        if (!el) return;
        el.textContent = FIELD_NOTES[this.noteIdx];
        el.style.opacity = '1';
      }, 180);
    },

    syncPerfPills(activeMode) {
      ['cool', 'balanced', 'ultra'].forEach((id) => {
        const b = document.getElementById(`pre-perf-${id}`);
        if (b) b.classList.toggle('active', id === activeMode);
      });
    },

    // Yield 1 real animation frame so browser paints smooth drafting progress between heavy 3D builds!
    nextFrame() {
      return new Promise((resolve) => {
        requestAnimationFrame(() => setTimeout(resolve, 14));
      });
    },

    setStage(pct, codeTag, headline, subline, stageIdx, statPatch) {
      this.targetPct = Math.max(this.targetPct, Math.min(100, pct));
      if (typeof stageIdx === 'number') this.stageIdx = stageIdx;
      if (statPatch) Object.assign(this.targetStats, statPatch);

      const tagEl = document.getElementById('pre-stage-code');
      const headEl = document.getElementById('pre-stage-title');
      const subEl = document.getElementById('pre-stage-sub');
      if (tagEl) tagEl.textContent = codeTag;
      if (headEl) headEl.textContent = headline;
      if (subEl) subEl.textContent = subline;

      // Append concise ledger entry
      const logEl = document.getElementById('pre-ledger-list');
      if (logEl) {
        // Mark previous active item as done
        logEl.querySelectorAll('.pre-ledger-item.is-active').forEach((n) => {
          n.classList.remove('is-active');
          n.classList.add('is-done');
        });
        const row = document.createElement('div');
        row.className = 'pre-ledger-item is-active';
        row.innerHTML = `<span class="pre-led-dot"></span><span class="pre-led-code">${codeTag}</span><span class="pre-led-txt">${headline}</span>`;
        logEl.appendChild(row);
        while (logEl.children.length > 5) logEl.removeChild(logEl.firstChild);
      }
    },

    markReady(onEnter) {
      this.ready = true;
      this.targetPct = 100;
      this.onEnterCallback = onEnter;
      if (K.Perf) this.syncPerfPills(K.Perf.mode);
      const coolBtn = document.getElementById('pre-perf-cool');
      if (coolBtn && K.IS_MOBILE) coolBtn.textContent = 'Cool · Best';

      const logEl = document.getElementById('pre-ledger-list');
      if (logEl) {
        logEl.querySelectorAll('.pre-ledger-item.is-active').forEach((n) => {
          n.classList.remove('is-active');
          n.classList.add('is-done');
        });
      }

      const tagEl = document.getElementById('pre-stage-code');
      const headEl = document.getElementById('pre-stage-title');
      const subEl = document.getElementById('pre-stage-sub');
      if (tagEl) tagEl.textContent = 'READY · 380001';
      if (headEl) headEl.textContent = 'Kalupur Theft Rixa Is Live';
      if (subEl) subEl.textContent = K.IS_MOBILE ? 'Touch controls, Cool thermal mode & 110+ citizens ready.' : 'All 31 modules, Kalupur + Dubai dual-realm engine, Right-Hand Drive & Anti-Heat governor compiled.';

      const enterBtn = document.getElementById('pre-enter-btn');
      const perfBox = document.getElementById('pre-perf-row');
      if (enterBtn) {
        enterBtn.disabled = false;
        enterBtn.classList.add('is-ready');
      }
      if (perfBox) perfBox.classList.add('is-ready');
    },

    enterWorld() {
      if (!this.ready || this.dismissed) return;
      this.dismissed = true;

      // Unlock WebAudio cleanly on this real user gesture!
      try { if (K.AudioFX) K.AudioFX.ensure(); } catch (_) {}

      const root = document.getElementById('zyrac-preloader');
      if (root) root.classList.add('is-exiting');
      document.body.classList.remove('preloader-active');

      if (typeof this.onEnterCallback === 'function') {
        this.onEnterCallback();
      }

      setTimeout(() => {
        this.active = false;
        if (this.rafId) cancelAnimationFrame(this.rafId);
        if (this.noteTimer) clearInterval(this.noteTimer);
        if (root) root.remove();
      }, 760);
    },

    // =====================================================================
    // LIVE ARCHITECTURAL CARTOGRAPHY BLUEPRINT RENDERER (REAL MAP GEOMETRY!)
    // =====================================================================
    renderFrame(now) {
      // Smoothly ease displayed percentage & telemetry counters
      this.displayPct += (this.targetPct - this.displayPct) * 0.14;
      if (this.targetPct === 100 && this.displayPct > 99.6) this.displayPct = 100;

      const pctRound = Math.round(this.displayPct);
      const pctEl = document.getElementById('pre-pct-num');
      const barEl = document.getElementById('pre-bar-fill');
      if (pctEl) pctEl.textContent = String(pctRound).padStart(3, '0');
      if (barEl) barEl.style.width = `${this.displayPct.toFixed(1)}%`;

      ['landmarks', 'people', 'vehicles', 'modules'].forEach((k) => {
        this.stats[k] += (this.targetStats[k] - this.stats[k]) * 0.18;
        const el = document.getElementById(`pre-stat-${k}`);
        if (el) el.textContent = Math.round(this.stats[k]);
      });

      if (!this.ctx || !this.cssW) return;
      const ctx = this.ctx;
      const W = this.cssW, H = this.cssH;
      const t = (now - this.startTime) * 0.001;
      const p = this.displayPct / 100;

      ctx.clearRect(0, 0, W, H);

      // Fit world bounds [-535..485] x [-195..470] cleanly with aspect preservation
      const worldMinX = -535, worldW = 1020;
      const worldMinZ = -195, worldH = 665;
      const pad = Math.min(W, H) * 0.09;
      const scale = Math.min((W - pad * 2) / worldW, (H - pad * 2) / worldH);
      const ox = (W - worldW * scale) * 0.5;
      const oy = (H - worldH * scale) * 0.5;
      const toXY = (wx, wz) => [ox + (wx - worldMinX) * scale, oy + (wz - worldMinZ) * scale];

      // 1. Subtle Architectural Drafting Grid
      ctx.strokeStyle = 'rgba(244, 241, 234, 0.045)';
      ctx.lineWidth = 1;
      const step = 28;
      ctx.beginPath();
      for (let gx = (W % step) * 0.5; gx < W; gx += step) { ctx.moveTo(gx, 0); ctx.lineTo(gx, H); }
      for (let gy = (H % step) * 0.5; gy < H; gy += step) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
      ctx.stroke();

      // 2. Stage >= 0.08: Sabarmati River Contour & Kankaria Lake Basin
      const waterProg = Math.max(0, Math.min(1, (p - 0.05) / 0.25));
      if (waterProg > 0) {
        const [rx0, ry0] = toXY(-418, -185);
        const [rx1, ry1] = toXY(-282, 240);
        ctx.fillStyle = `rgba(56, 189, 248, ${(0.09 * waterProg).toFixed(3)})`;
        ctx.fillRect(rx0, ry0, rx1 - rx0, (ry1 - ry0) * waterProg);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(0.34 * waterProg).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(rx0, ry0); ctx.lineTo(rx0, ry0 + (ry1 - ry0) * waterProg);
        ctx.moveTo(rx1, ry0); ctx.lineTo(rx1, ry0 + (ry1 - ry0) * waterProg);
        ctx.stroke();

        // Kankaria Circular Lake + Naginawadi Island
        const [kx, ky] = toXY(274, 312);
        const kr = 82 * scale;
        ctx.fillStyle = `rgba(56, 189, 248, ${(0.08 * waterProg).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(kx, ky, kr, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * waterProg); ctx.stroke();
        if (waterProg > 0.85) {
          ctx.fill();
          ctx.strokeStyle = 'rgba(226, 155, 71, 0.55)';
          ctx.beginPath(); ctx.arc(kx, ky, 23 * scale, 0, Math.PI * 2); ctx.stroke();
        }
      }

      // 3. Stage >= 0.14: Real Kalupur Road Network Drafting Itself Stroke-by-Stroke!
      const roadProg = Math.max(0, Math.min(1, (p - 0.12) / 0.34));
      if (roadProg > 0 && K.KALUPUR_ROADS) {
        const totalRoads = K.KALUPUR_ROADS.length;
        const drawnFloat = roadProg * totalRoads;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < totalRoads; i++) {
          const frac = Math.max(0, Math.min(1, drawnFloat - i));
          if (frac <= 0) break;
          const rd = K.KALUPUR_ROADS[i];
          ctx.strokeStyle = rd.divider ? 'rgba(226, 155, 71, 0.58)' : 'rgba(244, 241, 234, 0.28)';
          ctx.lineWidth = Math.max(1.1, rd.width * scale * 0.42);
          ctx.beginPath();
          const segs = rd.pts.length - 1;
          for (let s = 0; s < segs; s++) {
            const sFrac = Math.max(0, Math.min(1, frac * segs - s));
            if (sFrac <= 0) break;
            const [x1, y1] = toXY(rd.pts[s][0], rd.pts[s][1]);
            const [x2, y2] = toXY(rd.pts[s + 1][0], rd.pts[s + 1][1]);
            if (s === 0) ctx.moveTo(x1, y1);
            ctx.lineTo(x1 + (x2 - x1) * sFrac, y1 + (y2 - y1) * sFrac);
          }
          ctx.stroke();
        }
      }

      // 4. Stage >= 0.28: Kalupur Historic Red-Line District Border
      const borderProg = Math.max(0, Math.min(1, (p - 0.26) / 0.24));
      if (borderProg > 0 && K.KALUPUR_MAP_BORDER) {
        const pts = K.KALUPUR_MAP_BORDER;
        const count = Math.floor(borderProg * (pts.length - 1));
        ctx.save();
        ctx.strokeStyle = 'rgba(217, 93, 57, 0.72)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        for (let i = 0; i <= count; i++) {
          const [bx, by] = toXY(pts[i].x, pts[i].z);
          if (i === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 5. Stage >= 0.44: Atal Foot Overbridge & Underground Blue Line Metro Spine
      const infraProg = Math.max(0, Math.min(1, (p - 0.42) / 0.20));
      if (infraProg > 0) {
        const [ax1, ay1] = toXY(-446, 22);
        const [ax2, ay2] = toXY(-254, 22);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ax1, ay1);
        ctx.lineTo(ax1 + (ax2 - ax1) * infraProg, ay1);
        ctx.stroke();

        // Underground Blue Line Metro Spine
        const [mx1, my1] = toXY(186, -162);
        const [mx2, my2] = toXY(186, 266);
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(mx1, my1);
        ctx.lineTo(mx1, my1 + (my2 - my1) * infraProg);
        ctx.stroke();
        ctx.restore();
      }

      // 6. Stage >= 0.65: Real Living Kalupur Crowds Rippling onto the Blueprint!
      const crowdProg = Math.max(0, Math.min(1, (p - 0.64) / 0.24));
      if (crowdProg > 0) {
        for (let i = 0; i < this.citizenDots.length; i++) {
          const cd = this.citizenDots[i];
          if (crowdProg < cd.delay) continue;
          const fade = Math.min(1, (crowdProg - cd.delay) * 5);
          const [cx, cy] = toXY(cd.x + Math.sin(t * 0.9 + cd.phase) * 2.2, cd.z + Math.cos(t * 0.8 + cd.phase) * 2.2);
          ctx.fillStyle = cd.isHero
            ? `rgba(250, 204, 21, ${(0.88 * fade).toFixed(3)})`
            : `rgba(244, 241, 234, ${(0.55 * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(cx, cy, cd.isHero ? 2.2 : 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 7. Stage >= 0.34: Architectural Landmark Pins & Crisp Coordinate Labels
      const pinProg = Math.max(0, Math.min(1, (p - 0.34) / 0.36));
      if (pinProg > 0) {
        const showMajorOnly = W < 420;
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.textBaseline = 'middle';
        MAP_PINS.forEach((pin, idx) => {
          if (showMajorOnly && !pin.major) return;
          const threshold = idx / MAP_PINS.length;
          if (pinProg < threshold) return;
          const appear = Math.min(1, (pinProg - threshold) * 5);
          const [px, py] = toXY(pin.x, pin.z);

          // Expanding brass registration ping on first appearance
          if (appear < 1) {
            ctx.strokeStyle = pin.col;
            ctx.globalAlpha = 1 - appear;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(px, py, 3 + appear * 14, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }

          // Subtle live pulse on ZYRAC HQ & Kalupur Tower
          if (pin.label === 'ZYRAC HQ' || pin.label === 'KALUPUR TOWER') {
            const pulse = (t * 0.7 + idx * 0.5) % 1;
            ctx.strokeStyle = pin.col;
            ctx.globalAlpha = (1 - pulse) * 0.38;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(px, py, 4 + pulse * 12, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }

          ctx.fillStyle = pin.col;
          ctx.beginPath();
          ctx.arc(px, py, pin.major ? 3.2 : 2.3, 0, Math.PI * 2);
          ctx.fill();

          // Crisp offset drafting label
          ctx.fillStyle = `rgba(244, 241, 234, ${(0.82 * appear).toFixed(3)})`;
          const alignRight = pin.x > 160;
          ctx.textAlign = alignRight ? 'right' : 'left';
          ctx.fillText(pin.label, px + (alignRight ? -7 : 7), py - 1);
        });
      }

      // 8. Subtle Vertical Architectural Survey Scanline sweeping across blueprint while building
      if (!this.ready) {
        const scanX = ((t * 110) % (W + 80)) - 40;
        const grad = ctx.createLinearGradient(scanX - 36, 0, scanX + 4, 0);
        grad.addColorStop(0, 'rgba(226, 155, 71, 0)');
        grad.addColorStop(1, 'rgba(226, 155, 71, 0.14)');
        ctx.fillStyle = grad;
        ctx.fillRect(scanX - 36, 0, 40, H);
        ctx.strokeStyle = 'rgba(226, 155, 71, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(scanX, 0); ctx.lineTo(scanX, H); ctx.stroke();
      }
    }
  };

  K.Preloader = Preloader;
})(window.KALUPUR);
