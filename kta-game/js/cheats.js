window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const CHEAT_CATALOG = [
    {
      code: 'AEZAKMI',
      aliases: ['NOPATROL', 'NOPOLICE', 'NEVERWANTED', 'PATROLOFF', 'FREEFOREVER'],
      name: 'Never Wanted (KTR Patrol Immunity)',
      desc: 'KTR Rixa Patrol can NEVER chase, spawn roadblocks, or catch you (Toggle ON/OFF).',
      toggleKey: 'neverWanted',
      badge: 'PATROL FREE'
    },
    {
      code: 'LEAVEMEALONE',
      aliases: ['FREEPATROL', 'BYEPATROL', 'BYEPOLICE', 'CLEARSTARS', 'FREEME', 'ESCAPE'],
      name: 'Instant Clear KTR Patrol',
      desc: 'Instantly wipes all 1★–5★ wanted stars, cruisers, spike strips & helicopter.',
      badge: 'CLEAR STARS'
    },
    {
      code: 'ZYRACFREE',
      aliases: ['KTRFREE', 'FAIZBOSS', 'ZYRACVIP', 'FAIZOP'],
      name: 'ZYRAC Founder VIP Mode',
      desc: 'Never Wanted + God Mode + ₹5,000 + summons ZYRAC Edition GT!',
      badge: 'ZYRAC VIP'
    },
    {
      code: 'HESOYAM',
      aliases: ['FULLHEAL', 'RICHKALUPUR'],
      name: 'Full Health, Armor & +₹2,500',
      desc: 'Restores 100 HP, 100 Armor, fixes flat tires & adds ₹2,500 cash.',
      badge: 'HP + CASH'
    },
    {
      code: 'BAGUVIX',
      aliases: ['GODMODE', 'INVINCIBLE'],
      name: 'God Mode (Infinite HP/Armor)',
      desc: 'Never take crash damage or get WASTED (Toggle ON/OFF).',
      toggleKey: 'godMode',
      badge: 'GOD MODE'
    },
    {
      code: 'UZUMYMW',
      aliases: ['GUNS', 'ALLGUNS', 'ARMORY', 'WEAPONS'],
      name: 'Unlock Full Tactical Armory',
      desc: 'Unlocks all 8 Firearms (Pistol, Deagle, Shotgun, MP5, M4A1, AK-47, M249 LMG & Sniper) with max ammo!',
      badge: 'ALL GUNS'
    },
    {
      code: 'BHAIJAAN',
      aliases: ['SALMAN', 'BAHARMIL', 'APNIPAR', 'DABANGG'],
      name: 'Salman Khan Cameo Mode ("Main Aa Jaun Apni Par!")',
      desc: 'Transforms you into Salman Khan (Bhaijaan), fires Dabangg Shockwave & adds +₹1,000!',
      badge: 'BHAIJAAN'
    },
    {
      code: 'TESTALL',
      aliases: ['SELFTEST', 'DIAG'],
      name: 'Run Full Game Diagnostics',
      desc: 'Runs live automated self-tests across all 35 namespaces, weapons, police & UI.',
      badge: 'SELF-TEST'
    }
  ];

  const Cheats = {
    neverWanted: false,
    godMode: false,
    keyBuffer: '',
    bannerTimeout: null,

    init(profile) {
      this.neverWanted = !!(profile && profile.neverWanted);
      this.godMode = !!(profile && profile.godMode);
      this.keyBuffer = '';
      if (this.neverWanted && K.PoliceSystem) {
        K.PoliceSystem.clearWanted();
      }
      this.syncUI();
    },

    showBanner(title, subtitle) {
      const el = document.getElementById('cheat-banner');
      if (el) {
        document.getElementById('cheat-banner-title').textContent = title;
        document.getElementById('cheat-banner-sub').textContent = subtitle || '';
        el.classList.add('show');
        clearTimeout(this.bannerTimeout);
        this.bannerTimeout = setTimeout(() => el.classList.remove('show'), 2800);
      }
      K.AudioFX.missionComplete();
    },

    // Live KTR rolling keystroke cheat buffer (type AEZAKMI, KTRFREE, HESOYAM, etc. anytime!)
    onKeyChar(key) {
      if (!key || key.length !== 1 || !/[a-zA-Z0-9]/.test(key)) return;
      this.keyBuffer = (this.keyBuffer + key.toUpperCase()).slice(-18);
      for (let i = 0; i < CHEAT_CATALOG.length; i++) {
        const ch = CHEAT_CATALOG[i];
        const names = [ch.code].concat(ch.aliases || []);
        for (let j = 0; j < names.length; j++) {
          if (this.keyBuffer.endsWith(names[j])) {
            this.keyBuffer = '';
            this.applyCode(ch.code);
            return;
          }
        }
      }
    },

    applyCode(rawInput) {
      const clean = String(rawInput || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!clean) return false;

      const found = CHEAT_CATALOG.find((c) => c.code === clean || (c.aliases && c.aliases.includes(clean)));
      if (!found) {
        K.UI.showToast(`Unknown cheat "${clean}". Try: AEZAKMI, LEAVEMEALONE, ZYRACFREE, HESOYAM, BAGUVIX`);
        return false;
      }

      if (found.code === 'AEZAKMI') {
        this.setNeverWanted(!this.neverWanted);
        return true;
      }

      if (found.code === 'LEAVEMEALONE') {
        this.clearPoliceNow();
        return true;
      }

      if (found.code === 'ZYRACFREE') {
        this.neverWanted = true;
        this.godMode = true;
        if (K.PoliceSystem) K.PoliceSystem.clearWanted();
        if (K.Combat) K.Combat.heal(100, 100);
        K.Player.addCash(5000);
        if (K.Player.currentVehicle && K.Physics.repairVehicle) K.Physics.repairVehicle(K.Player.currentVehicle);
        if (K.Zyrac) K.Zyrac.summonZyracCar();
        this.dismissBustedOverlayIfOpen();
        this.syncUI();
        K.UI.saveGame();
        this.showBanner('CHEAT ACTIVATED · ZYRACFREE', 'Patrol Immune + God Mode + ₹5,000 + ZYRAC Edition GT!');
        return true;
      }

      if (found.code === 'HESOYAM') {
        if (K.Combat) K.Combat.heal(100, 100);
        K.Player.addCash(2500);
        if (K.Player.currentVehicle && K.Physics.repairVehicle) K.Physics.repairVehicle(K.Player.currentVehicle);
        this.syncUI();
        K.UI.saveGame();
        this.showBanner('CHEAT ACTIVATED · HESOYAM', 'Full Health, Full Armor, Vehicle Fixed & +₹2,500!');
        return true;
      }

      if (found.code === 'UZUMYMW') {
        if (K.Weapons && K.Weapons.unlockAllWeapons) K.Weapons.unlockAllWeapons();
        this.showBanner('CHEAT ACTIVATED · UZUMYMW', 'All 8 Firearms Unlocked (Pistol, Deagle, Shotgun, MP5, M4A1, AK-47, M249, Sniper) + Max Ammo!');
        return true;
      }

      if (found.code === 'BHAIJAAN') {
        if (K.Superheroes) {
          K.Superheroes.equipHero('salman_khan', false);
          K.Superheroes.powerCooldown = 0;
          if (!K.Player.currentVehicle) K.Superheroes.useSuperpower();
        }
        K.Player.addCash(1000);
        K.UI.saveGame();
        this.showBanner('BHAIJAAN MODE · SALMAN KHAN', '"Main aa jaun kya apni par?! Bahar mil tu!" (+₹1,000)');
        return true;
      }

      if (found.code === 'TESTALL') {
        if (K.Diagnostics && K.Diagnostics.runAll) {
          const rep = K.Diagnostics.runAll();
          this.showBanner(`DIAGNOSTICS: ${rep.passed}/${rep.total} PASSED`, rep.failed === 0 ? 'All game systems, ZYRAC branding, physics & UI verified healthy!' : `${rep.failed} check(s) flagged — see browser console.`);
        }
        return true;
      }

      if (found.code === 'BAGUVIX') {
        this.godMode = !this.godMode;
        if (this.godMode && K.Combat) K.Combat.heal(100, 100);
        this.syncUI();
        K.UI.saveGame();
        this.showBanner(
          this.godMode ? 'CHEAT ACTIVATED · BAGUVIX' : 'CHEAT DEACTIVATED · BAGUVIX',
          this.godMode ? 'God Mode ON — Infinite Health & Armor!' : 'God Mode OFF — Normal damage restored.'
        );
        return true;
      }

      return false;
    },

    clearPoliceNow() {
      const hadStars = K.PoliceSystem && K.PoliceSystem.wantedStars > 0;
      if (K.PoliceSystem) K.PoliceSystem.clearWanted();
      if (K.Player.currentVehicle && K.Physics.repairVehicle) K.Physics.repairVehicle(K.Player.currentVehicle);
      this.dismissBustedOverlayIfOpen();
      this.syncUI();
      this.showBanner(
        'CHEAT ACTIVATED · LEAVEMEALONE',
        hadStars ? 'All Wanted Stars, KTR Patrol Cruisers & Chopper Cleared! You are FREE!' : 'Streets clear! Tip: Turn on AEZAKMI to stay Patrol-Free forever.'
      );
    },

    setNeverWanted(on, silent = false) {
      this.neverWanted = !!on;
      if (this.neverWanted) {
        if (K.PoliceSystem) K.PoliceSystem.clearWanted();
        if (K.Player.currentVehicle && K.Physics.repairVehicle) K.Physics.repairVehicle(K.Player.currentVehicle);
        this.dismissBustedOverlayIfOpen();
      }
      this.syncUI();
      K.UI.saveGame();
      if (!silent) {
        this.showBanner(
          this.neverWanted ? 'CHEAT ACTIVATED · AEZAKMI' : 'CHEAT DEACTIVATED · AEZAKMI',
          this.neverWanted ? 'NEVER WANTED ON — KTR Rixa Patrol can NEVER chase or catch you!' : 'KTR Patrol chases re-enabled.'
        );
      }
    },

    dismissBustedOverlayIfOpen() {
      const bEl = document.getElementById('busted-overlay');
      if (bEl && !bEl.classList.contains('d-none')) {
        bEl.classList.add('d-none');
      }
    },

    toggleCheatPrompt(forceState) {
      const bar = document.getElementById('cheat-input-bar');
      const inp = document.getElementById('quick-cheat-input');
      if (!bar || !inp) return;
      const show = typeof forceState === 'boolean' ? forceState : bar.classList.contains('d-none');
      bar.classList.toggle('d-none', !show);
      if (show) {
        inp.value = '';
        setTimeout(() => inp.focus(), 30);
      } else {
        inp.blur();
      }
    },

    syncUI() {
      const nwPill = document.getElementById('hud-nopolice-pill');
      const godPill = document.getElementById('hud-god-pill');
      if (nwPill) nwPill.classList.toggle('d-none', !this.neverWanted);
      if (godPill) godPill.classList.toggle('d-none', !this.godMode);

      const topBtn = document.getElementById('btn-nopolice-toggle');
      if (topBtn) {
        topBtn.classList.toggle('active', this.neverWanted);
        const sp = topBtn.querySelector('span');
        if (sp) sp.textContent = this.neverWanted ? 'No Patrol: ON' : 'No Patrol';
      }
      const mBtn = document.getElementById('m-btn-nopolice');
      if (mBtn) {
        mBtn.classList.toggle('active', this.neverWanted);
        mBtn.innerHTML = `<i class="bi bi-shield-check"></i>${this.neverWanted ? 'No Patrol: ON' : 'No Patrol'}`;
      }

      // Sync Phone Cheats Tab Buttons
      const pNw = document.getElementById('cheat-btn-aezakmi');
      if (pNw) {
        pNw.className = `btn btn-sm ${this.neverWanted ? 'btn-success' : 'btn-sandstone'} py-1 px-2 flex-fill`;
        pNw.textContent = this.neverWanted ? 'Never Wanted: ON' : 'Turn ON Never Wanted';
      }
      const pGod = document.getElementById('cheat-btn-baguvix');
      if (pGod) {
        pGod.className = `btn btn-sm ${this.godMode ? 'btn-success' : 'btn-subtle'} py-1 px-2 flex-fill`;
        pGod.textContent = this.godMode ? 'God Mode: ON' : 'God Mode (BAGUVIX)';
      }
    },

    getCatalog() {
      return CHEAT_CATALOG;
    }
  };

  K.Cheats = Cheats;
})(window.KALUPUR);
