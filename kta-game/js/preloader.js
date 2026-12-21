window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const COMIC_TIPS = K.IS_MOBILE ? [
    'SMOOTH mode runs ultra-fast with zero lag while keeping every car, hero & landmark intact!',
    'Tap any comic panel for SFX bursts — then hit PLAY NOW to drop straight into Kalupur!',
    'Open Phone → Travel to fly to Mega-Dubai: Burj Khalifa L154, Burj Al Arab & eVTOL Sky-Taxi!',
    'Open Phone → Gear → Wardrobe to wear Kandura, Mafia Suit, Streetwear or 2026 F1 Suit on Faiz!'
  ] : [
    'Press [Enter] once ready to fire up KTR Turbo Rixa #01 at Kalupur Tower!',
    'Drive the 2026 Red Bull RB22 #3 F1, Porsche 911, Lambo SVJ, Ferrari SF90, Bugatti & Rolls-Royce!',
    'Buy your Burj-View Sky Penthouse or Kalupur Loft with 3-Car Rotating Turntables & Cash Safe!',
    'Press [3–8] for 8 ballistic firearms, [E] to board ANY ride, [T] for shop/clinic/lift actions!'
  ];

  const POP_WORDS = ['SKRRRT!', 'VROOM!', 'TURBO!', 'DRS OPEN!', 'MARHABA!', 'KAI PO CHE!'];
  const POP_STYLES = [
    { bg: '#E85D04', fg: '#FFFFFF' },
    { bg: '#FACC15', fg: '#09090B' },
    { bg: '#38BDF8', fg: '#09090B' },
    { bg: '#EF4444', fg: '#FFFFFF' },
    { bg: '#30D158', fg: '#09090B' }
  ];

  const Preloader = {
    active: true,
    ready: false,
    dismissed: false,
    rafId: null,
    targetPct: 0,
    displayPct: 0,
    lastInt: -1,
    tipIdx: 0,
    tipTimer: null,
    onEnterCallback: null,
    popIdx: 0,
    _keyHandler: null,

    init() {
      this.active = true;
      this.ready = false;
      this.dismissed = false;
      this.targetPct = 6;
      this.displayPct = 0;
      this.lastInt = -1;

      const spread = document.getElementById('comic-spread');
      if (spread) {
        // Subtle pointer parallax on desktop for layered comic-art depth
        if (!K.IS_MOBILE) {
          spread.addEventListener('pointermove', (e) => {
            if (!this.active) return;
            const r = spread.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) return;
            const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
            const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
            spread.style.setProperty('--px', (nx * 4).toFixed(2) + 'px');
            spread.style.setProperty('--py', (ny * 3).toFixed(2) + 'px');
          }, { passive: true });
          spread.addEventListener('pointerleave', () => {
            spread.style.setProperty('--px', '0px');
            spread.style.setProperty('--py', '0px');
          }, { passive: true });
        }

        // Interactive Comic Panel Click -> Jagged SVG Starburst Pop + Cycle Tip!
        spread.addEventListener('click', (e) => {
          if (e.target && e.target.closest('button, a')) return;
          this.spawnComicPop(e.clientX, e.clientY);
          this.playPopTone(480 + (this.popIdx % 4) * 75);
          this.tipIdx = (this.tipIdx + 1) % COMIC_TIPS.length;
          const bubble = document.getElementById('comic-tip-text');
          if (bubble) bubble.textContent = COMIC_TIPS[this.tipIdx];
        });
      }

      // 3-Way Comic Quality Mode Switches
      ['cool', 'balanced', 'ultra'].forEach((mode) => {
        const btn = document.getElementById(`pre-perf-${mode}`);
        if (!btn) return;
        btn.addEventListener('click', () => {
          if (K.Perf && K.Perf.setMode) K.Perf.setMode(mode, true);
          this.syncPerfPills(mode);
          this.playPopTone(640);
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

      const bubble = document.getElementById('comic-tip-text');
      if (bubble) bubble.textContent = COMIC_TIPS[0];
      this.tipTimer = setInterval(() => {
        if (!this.active) return;
        this.tipIdx = (this.tipIdx + 1) % COMIC_TIPS.length;
        const b = document.getElementById('comic-tip-text');
        if (b) b.textContent = COMIC_TIPS[this.tipIdx];
      }, 3800);

      this.syncPerfPills(K.Perf ? K.Perf.mode : (K.IS_MOBILE ? 'cool' : 'ultra'));
      this.loop();
    },

    spawnComicPop(cx, cy) {
      const root = document.getElementById('zyrac-preloader');
      if (!root) return;
      const word = POP_WORDS[this.popIdx % POP_WORDS.length];
      const st = POP_STYLES[this.popIdx % POP_STYLES.length];
      this.popIdx++;
      const el = document.createElement('div');
      el.className = 'comic-pop-fx';
      el.style.left = `${cx}px`;
      el.style.top = `${cy}px`;
      el.innerHTML = `
        <svg class="comic-pop-svg" viewBox="0 0 180 86" aria-hidden="true">
          <polygon points="90,3 108,21 138,7 136,30 174,28 152,48 176,68 138,66 142,84 108,71 90,85 72,71 38,84 42,66 4,68 28,48 6,28 44,30 42,7 72,21"
            fill="${st.bg}" stroke="#09090B" stroke-width="4.5" stroke-linejoin="miter"/>
        </svg>
        <span class="comic-pop-txt" style="color:${st.fg};">${word}</span>`;
      root.appendChild(el);
      setTimeout(() => { if (el.parentNode) el.remove(); }, 680);
    },

    playPopTone(freq = 520) {
      try {
        if (K.AudioFX && K.AudioFX.ctx && K.AudioFX.ctx.state === 'running' && !K.AudioFX.muted) {
          const c = K.AudioFX.ctx, now = c.currentTime;
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.48, now + 0.06);
          g.gain.setValueAtTime(0.055, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
          osc.connect(g); g.connect(K.AudioFX.getOut());
          osc.start(now); osc.stop(now + 0.09);
        }
      } catch (_) {}
    },

    syncPerfPills(activeMode) {
      ['cool', 'balanced', 'ultra'].forEach((m) => {
        const el = document.getElementById(`pre-perf-${m}`);
        if (el) el.classList.toggle('active', m === activeMode);
      });
    },

    nextFrame() {
      return new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 16)));
    },

    setStage(pct, _codeTag, headline, subline) {
      this.targetPct = Math.max(this.targetPct, Math.min(100, pct));
      const tEl = document.getElementById('pre-stage-title');
      const sEl = document.getElementById('pre-stage-sub');
      if (tEl && headline) tEl.textContent = headline.toUpperCase();
      if (sEl && subline) sEl.textContent = subline;
    },

    markReady(onEnter) {
      this.onEnterCallback = onEnter;
      this.targetPct = 100;
      this.ready = true;

      const tEl = document.getElementById('pre-stage-title');
      const sEl = document.getElementById('pre-stage-sub');
      const btn = document.getElementById('pre-enter-btn');
      const pre = document.getElementById('zyrac-preloader');

      if (tEl) tEl.textContent = 'ENGINE LIVE · READY TO ROLL!';
      if (sEl) sEl.textContent = K.IS_MOBILE
        ? 'Tap PLAY NOW to drop straight into Kalupur Tower!'
        : 'Press ENTER or click PLAY NOW to hit the streets!';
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
      clearInterval(this.tipTimer);
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this._keyHandler) window.removeEventListener('keydown', this._keyHandler);

      try {
        if (K.AudioFX) {
          K.AudioFX.ensure();
          if (K.AudioFX.ctx && K.AudioFX.ctx.state === 'suspended') K.AudioFX.ctx.resume();
          K.AudioFX.fountainChime();
        }
      } catch (_) {}

      const pre = document.getElementById('zyrac-preloader');
      document.body.classList.remove('preloader-active');
      if (pre) {
        pre.classList.add('is-exiting');
        setTimeout(() => { pre.style.display = 'none'; }, 380);
      }
      if (typeof this.onEnterCallback === 'function') {
        this.onEnterCallback();
      }
    },

    loop() {
      if (!this.active) return;
      this.rafId = requestAnimationFrame(() => this.loop());
      this.displayPct += (this.targetPct - this.displayPct) * 0.14;
      if (this.targetPct >= 100 && this.displayPct > 99.3) this.displayPct = 100;
      const pctInt = Math.round(this.displayPct);
      if (pctInt !== this.lastInt) {
        this.lastInt = pctInt;
        const bar = document.getElementById('pre-bar-fill');
        const num = document.getElementById('pre-pct-num');
        if (bar) bar.style.width = `${pctInt}%`;
        if (num) num.textContent = `${pctInt}%`;
      }
    }
  };

  K.Preloader = Preloader;
})(window.KALUPUR);
