window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const UI = {
    profileModal: null,
    mapModal: null,
    dialogueModal: null,
    zyracModal: null,
    legalModal: null,
    phoneOpen: false,
    photoMode: false,
    streetViewMode: false,
    touchVisible: K.IS_MOBILE,
    lastArea: '',
    bannerTimeout: null,
    activeGig: null,
    heroFilter: 'All',
    profile: null,

    touchInput: {
      joyX: 0, joyY: 0, joyMag: 0, sprintToggle: false, jump: false, flyDown: false,
      steerLeft: false, steerRight: false, steerAnalog: 0, steerMode: 'arrows',
      gas: false, brake: false, drift: false, nitro: false, fire: false
    },
    mobileMenuOpen: false,

    defaultProfile() {
      return {
        name: 'Faiz', nick: '@faiz', home: 'Kalupur Tower', modelMode: 'procedural',
        bio: 'Cruising Kalupur Tower, Tankshal & Manek Chowk.',
        skin: '#d99b66', shirt: '#D95D39', pants: '#1E2430',
        cash: 500, health: 100, armor: 50,
        friendships: {}, completedMissions: [],
        unlockedRides: { superbike: false, hypercar: false },
        businesses: {}, vaultCash: 0, activeHeroId: null,
        neverWanted: false, godMode: false, muted: false,
        zyracClients: 0, zyracLiveryIdx: 0, shippedRixaUnlocked: false, perfMode: K.IS_MOBILE ? 'cool' : 'ultra'
      };
    },

    loadSave() {
      try {
        const raw = localStorage.getItem(K.STORAGE_KEY) || (K.LEGACY_STORAGE_KEY && localStorage.getItem(K.LEGACY_STORAGE_KEY));
        if (raw) return { ...this.defaultProfile(), ...JSON.parse(raw), isFirstTime: false };
      } catch (e) {}
      return { ...this.defaultProfile(), isFirstTime: true };
    },

    saveGame() {
      if (!this.profile) return;
      try {
        const data = {
          ...this.profile,
          cash: K.Player.cash,
          health: K.Combat ? K.Combat.health : 100,
          armor: K.Combat ? K.Combat.armor : 50,
          friendships: K.NPCs.getFriendshipMap(),
          completedMissions: K.Missions.completedIds,
          unlockedRides: K.Missions.unlockedRides,
          businesses: K.Businesses ? K.Businesses.owned : {},
          vaultCash: K.Businesses ? K.Businesses.vaultCash : 0,
          activeHeroId: K.Superheroes ? K.Superheroes.activeHeroId : null,
          neverWanted: K.Cheats ? K.Cheats.neverWanted : false,
          godMode: K.Cheats ? K.Cheats.godMode : false,
          muted: K.AudioFX ? K.AudioFX.muted : false,
          zyracClients: K.Zyrac ? K.Zyrac.clientsServed : 0,
          zyracLiveryIdx: K.Zyrac ? K.Zyrac.activeLiveryIdx : 0,
          shippedRixaUnlocked: K.Dubai ? K.Dubai.shippedRixaUnlocked : false,
          weapons: K.Weapons ? K.Weapons.exportSaveData() : {},
          perfMode: K.Perf ? K.Perf.mode : 'cool'
        };
        delete data.isFirstTime;
        localStorage.setItem(K.STORAGE_KEY, JSON.stringify(data));
      } catch (e) {}
    },

    init(profile, scene, domElement) {
      this.profile = profile;
      if (typeof bootstrap !== 'undefined') {
        this.profileModal = new bootstrap.Modal(document.getElementById('profileModal'));
        this.mapModal = new bootstrap.Modal(document.getElementById('mapModal'));
        this.dialogueModal = new bootstrap.Modal(document.getElementById('dialogueModal'));
        const zmEl = document.getElementById('zyracModal');
        if (zmEl) this.zyracModal = new bootstrap.Modal(zmEl);
        const lgEl = document.getElementById('legalModal');
        if (lgEl) this.legalModal = new bootstrap.Modal(lgEl);
      }

      this.fillProfileForm(profile);
      this.syncProfileHUD(profile);
      this.populateLandmarkList();
      this.bindDOMEvents(scene);
      this.setupMobileTouchControls(domElement);
      if (K.Cheats) K.Cheats.syncUI();
      if (K.AudioFX) K.AudioFX.init(profile.muted);
    },

    haptic(pattern = 14) {
      try {
        if (K.IS_MOBILE && navigator && typeof navigator.vibrate === 'function') {
          navigator.vibrate(pattern);
        }
      } catch (_) {}
    },

    triggerStuntBonus(title, cashReward, detail = '') {
      if (cashReward > 0) K.Player.addCash(cashReward);
      if (K.AudioFX && K.AudioFX.cash) K.AudioFX.cash();
      this.haptic(16);
      const pill = document.getElementById('stunt-combo-pill');
      if (!pill) {
        this.showToast(`${title}! +₹${cashReward}${detail ? ` (${detail})` : ''}`);
        return;
      }
      const tEl = document.getElementById('stunt-combo-title');
      const rEl = document.getElementById('stunt-combo-reward');
      if (tEl) tEl.textContent = detail ? `${title} · ${detail}` : title;
      if (rEl) rEl.textContent = `+₹${cashReward}`;
      pill.classList.remove('d-none');
      pill.classList.remove('pop');
      void pill.offsetWidth;
      pill.classList.add('pop');
      clearTimeout(this.stuntTimer);
      this.stuntTimer = setTimeout(() => pill.classList.add('d-none'), 2100);
    },

    showToast(msg) {
      const area = document.getElementById('toast-area');
      if (!area) return;
      const text = String(msg || '').trim();
      if (!text) return;

      const ttl = K.IS_MOBILE ? 2400 : 2800;
      const maxVisible = K.IS_MOBILE ? 1 : 2;

      const dismiss = (node) => {
        if (!node || node._ktrLeaving) return;
        node._ktrLeaving = true;
        clearTimeout(node._ktrTimer);
        node.classList.remove('is-visible');
        node.classList.add('is-leaving');
        setTimeout(() => { if (node.parentNode) node.remove(); }, 180);
      };

      // Deduplicate: if identical message is already active, refresh its timer instead of stacking!
      const activeNodes = Array.from(area.children).filter((n) => !n._ktrLeaving);
      const existing = activeNodes.find((n) => n.dataset.msg === text);
      if (existing) {
        clearTimeout(existing._ktrTimer);
        existing.classList.remove('is-pulse');
        void existing.offsetWidth;
        existing.classList.add('is-pulse');
        existing._ktrTimer = setTimeout(() => dismiss(existing), ttl);
        return;
      }

      // Enforce strict compact cap (1 on mobile, 2 on desktop) so messages never stack over the 3D view!
      while (activeNodes.length >= maxVisible) {
        const oldest = activeNodes.shift();
        dismiss(oldest);
      }

      const div = document.createElement('div');
      div.className = 'ktr-toast';
      div.dataset.msg = text;

      const txtSpan = document.createElement('span');
      txtSpan.className = 'ktr-toast-text';
      txtSpan.textContent = text;

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'ktr-toast-close';
      closeBtn.setAttribute('aria-label', 'Dismiss notification');
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dismiss(div);
      });

      div.addEventListener('click', () => dismiss(div));
      div.appendChild(txtSpan);
      div.appendChild(closeBtn);
      area.appendChild(div);

      requestAnimationFrame(() => div.classList.add('is-visible'));
      div._ktrTimer = setTimeout(() => dismiss(div), ttl);
    },

    showAreaBanner(area) {
      if (area === this.lastArea) return;
      this.lastArea = area;
      const el = document.getElementById('hud-area-name');
      if (el) el.innerHTML = `<i class="bi bi-geo-alt me-1"></i>${area}`;
      const banner = document.getElementById('area-banner');
      const titleEl = document.getElementById('area-banner-title');
      if (titleEl) titleEl.textContent = area.toUpperCase();
      if (banner) {
        banner.classList.add('show');
        document.body.classList.add('area-banner-open');
      }
      clearTimeout(this.bannerTimeout);
      this.bannerTimeout = setTimeout(() => {
        if (banner) banner.classList.remove('show');
        document.body.classList.remove('area-banner-open');
      }, 1900);
    },

    syncProfileHUD(p) {
      const initChar = (p.name || 'F').charAt(0).toUpperCase();
      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setTxt('hud-avatar', initChar); setTxt('hud-player-name', p.name); setTxt('hud-player-nick', p.nick);
      setTxt('phone-avatar', initChar);
      setTxt('phone-player-name', p.name); setTxt('phone-player-nick', p.nick);
      setTxt('phone-player-bio', p.bio); setTxt('phone-player-home', p.home);
    },

    fillProfileForm(p) {
      document.getElementById('input-name').value = p.name;
      document.getElementById('input-nick').value = p.nick;
      document.getElementById('input-home').value = p.home;
      document.getElementById('input-model-mode').value = p.modelMode || 'procedural';
      document.getElementById('input-bio').value = p.bio;
      document.getElementById('input-skin').value = p.skin;
      document.getElementById('input-shirt').value = p.shirt;
      document.getElementById('input-pants').value = p.pants;
    },

    syncMobileControlMode() {
      const mc = document.getElementById('mobile-controls');
      if (!mc) return;
      const driving = !!K.Player.currentVehicle;
      document.body.classList.toggle('driving-mode', driving);
      const jZone = document.getElementById('joy-touch-zone');
      if (jZone) jZone.classList.toggle('d-none', driving);
      document.getElementById('touch-foot-left').classList.toggle('d-none', driving);
      document.getElementById('touch-foot-right').classList.toggle('d-none', driving);
      document.getElementById('touch-drive-left').classList.toggle('d-none', !driving);
      document.getElementById('touch-drive-right').classList.toggle('d-none', !driving);
      const isTrain = !!(K.Player.currentVehicle && K.Player.currentVehicle.isTrain);
      const isBoat = !!(K.Player.currentVehicle && K.Player.currentVehicle.isWatercraft);
      const isHeli = !!(K.Player.currentVehicle && K.Player.currentVehicle.isHelicopter);
      const useStick = this.touchInput.steerMode === 'stick';
      const pad = document.getElementById('t-steer-pad');
      const sld = document.getElementById('t-steer-slider');
      const smBtn = document.getElementById('t-steer-mode');
      if (pad) pad.classList.toggle('d-none', isTrain || useStick);
      if (sld) sld.classList.toggle('d-none', isTrain || !useStick);
      if (smBtn) {
        smBtn.classList.toggle('d-none', isTrain);
        smBtn.innerHTML = useStick
          ? '<i class="bi bi-arrows-expand-vertical text-info"></i>ARROWS'
          : '<i class="bi bi-sliders2 text-info"></i>STICK';
      }
      document.getElementById('t-steer-left').classList.toggle('d-none', isTrain);
      document.getElementById('t-steer-right').classList.toggle('d-none', isTrain);
      const gasBtn = document.getElementById('t-gas');
      const brakeBtn = document.getElementById('t-brake');
      const driftBtn = document.getElementById('t-drift');
      const nitroBtn = document.getElementById('t-nitro');
      const exitBtn = document.getElementById('t-exit-veh');
      if (gasBtn) gasBtn.innerHTML = `<i class="bi bi-caret-up-fill"></i>${isHeli ? 'FWD' : isBoat ? 'THROTTLE' : 'GAS'}`;
      if (brakeBtn) brakeBtn.innerHTML = `<i class="bi bi-caret-down-fill"></i>${isHeli ? 'BACK' : 'BRAKE<br/>REV'}`;
      if (driftBtn) {
        driftBtn.classList.toggle('d-none', isTrain);
        driftBtn.innerHTML = isHeli ? '<i class="bi bi-arrow-down-circle"></i>DOWN ↓' : `<i class="bi bi-slash-circle"></i>${isBoat ? 'CARVE' : 'DRIFT'}`;
      }
      const lightsBtn = document.getElementById('t-lights');
      if (lightsBtn) lightsBtn.classList.toggle('d-none', isBoat);
      const isF1Veh = !!(K.Player.currentVehicle && K.Player.currentVehicle.type === 'F1 Car');
      if (nitroBtn) nitroBtn.innerHTML = isHeli ? '<i class="bi bi-arrow-up-circle-fill"></i>CLIMB' : isF1Veh ? '<i class="bi bi-lightning-charge-fill"></i>ERS' : '<i class="bi bi-fire"></i>NITRO';
      if (exitBtn) exitBtn.innerHTML = isHeli ? '<i class="bi bi-parachute"></i>BAIL OUT' : '<i class="bi bi-box-arrow-right"></i>EXIT';
      this.touchInput.steerLeft = false; this.touchInput.steerRight = false; this.touchInput.steerAnalog = 0;
      this.touchInput.gas = false; this.touchInput.brake = false;
      this.touchInput.drift = false; this.touchInput.nitro = false;
    },

    setTouchVisible(show) {
      this.touchVisible = show;
      document.body.classList.toggle('touch-active', show);
      const mc = document.getElementById('mobile-controls');
      if (mc) mc.classList.toggle('d-none', !show || this.photoMode);
      const btn = document.getElementById('btn-toggle-touch');
      if (btn) btn.classList.toggle('active', show);
      this.syncMobileControlMode();
    },

    toggleMobileDrawer(forceState) {
      const menu = document.getElementById('mobile-more-menu');
      const bd = document.getElementById('mobile-sheet-backdrop');
      if (!menu) return;
      const show = typeof forceState === 'boolean' ? forceState : menu.classList.contains('d-none');
      this.mobileMenuOpen = show;
      menu.classList.toggle('d-none', !show);
      if (show) {
        if (this.phoneOpen) this.togglePhone(false);
        // Clear any active touch hold so car/walk stops cleanly while browsing the menu
        this.touchInput.gas = false; this.touchInput.brake = false;
        this.touchInput.steerLeft = false; this.touchInput.steerRight = false;
        this.touchInput.steerAnalog = 0; this.touchInput.joyMag = 0; this.touchInput.fire = false;
      }
      if (bd) bd.classList.toggle('d-none', !(show || (this.phoneOpen && this.touchVisible)));
    },

    showMobileOnboardingIfNeeded() {
      if (!K.IS_MOBILE) return;
      const hint = document.getElementById('mobile-gesture-hint');
      if (!hint) return;
      try {
        if (localStorage.getItem('kalupur_mobile_hint_seen_v16')) return;
        localStorage.setItem('kalupur_mobile_hint_seen_v16', '1');
      } catch (_) {}
      hint.classList.remove('d-none');
      const dismiss = () => {
        if (!hint.classList.contains('d-none')) hint.classList.add('d-none');
      };
      const btn = document.getElementById('btn-dismiss-gesture-hint');
      if (btn) btn.addEventListener('click', dismiss, { once: true });
      hint.addEventListener('pointerdown', (e) => {
        if (e.target === hint) dismiss();
      }, { once: true });
      setTimeout(dismiss, 6200);
    },

    togglePhone(forceState) {
      this.phoneOpen = typeof forceState === 'boolean' ? forceState : !this.phoneOpen;
      document.getElementById('smartphone-overlay').classList.toggle('d-none', !this.phoneOpen);
      this.toggleMobileDrawer(false);
      this.mobileMenuOpen = false;
      const bd = document.getElementById('mobile-sheet-backdrop');
      if (bd) bd.classList.toggle('d-none', !(this.phoneOpen && this.touchVisible));
      if (this.phoneOpen) {
        this.refreshPhoneMissions();
        this.refreshPhoneHeroes();
        this.refreshPhoneEmpire();
        this.refreshPhoneFriends();
        this.refreshPhoneGigs();
        this.refreshPhoneUnlocks();
        this.refreshPhoneArmory();
        document.getElementById('phone-cash-val').textContent = `₹${K.Player.cash}`;
        document.getElementById('phone-clear-wanted-btn').classList.toggle('d-none', K.PoliceSystem.wantedStars === 0);
        const pv = K.Player.currentVehicle;
        const needsFix = !!(pv && !pv.isTrain && (pv.flatTires || (typeof pv.hp === 'number' && pv.hp < 96)));
        const repBtn = document.getElementById('phone-repair-tires-btn');
        if (repBtn) {
          repBtn.classList.toggle('d-none', !needsFix);
          if (needsFix) {
            const hpPct = typeof pv.hp === 'number' ? Math.round(pv.hp) : 100;
            repBtn.textContent = hpPct < 96 ? `Repair Engine (${hpPct}%) & Tires (₹60)` : 'Patch Flat Tires (₹60)';
          }
        }
      }
    },

    togglePhotoMode(forceState) {
      this.photoMode = typeof forceState === 'boolean' ? forceState : !this.photoMode;
      ['hud-top-left', 'hud-top-right', 'hud-bottom-left', 'hud-bottom-right'].forEach((id) => {
        document.getElementById(id).classList.toggle('d-none', this.photoMode);
      });
      document.getElementById('mobile-controls').classList.toggle('d-none', this.photoMode || !this.touchVisible);
      document.getElementById('photo-mode-bar').classList.toggle('d-none', !this.photoMode);
    },

    toggleStreetView(forceState) {
      this.streetViewMode = typeof forceState === 'boolean' ? forceState : !this.streetViewMode;
      document.body.classList.toggle('streetview-active', this.streetViewMode);
      const btn = document.getElementById('btn-street-view');
      const bar = document.getElementById('streetview-bar');
      if (btn) btn.classList.toggle('active', this.streetViewMode);
      if (bar) bar.classList.toggle('d-none', !this.streetViewMode);
      if (K.StreetView) K.StreetView.setActive(this.streetViewMode);
      K.Main.setStreetViewCamera(this.streetViewMode);
      this.showToast(this.streetViewMode ? 'Street View 360° ON — Drag to look, click/tap road to walk, scroll/+/- to zoom!' : 'Third-Person Camera restored');
    },

    openDialogue(npc) {
      document.getElementById('npc-modal-name').textContent = npc.name;
      document.getElementById('npc-modal-role').textContent = `${npc.role} · ${npc.area}`;
      document.getElementById('npc-modal-status').textContent = npc.isFriend ? 'Friend' : 'Local';
      document.getElementById('npc-modal-pts').textContent = `${npc.points} / 100`;
      document.getElementById('npc-modal-bar').style.width = `${npc.points}%`;
      document.getElementById('npc-modal-text').textContent = `"${npc.greeting}"`;

      const box = document.getElementById('npc-modal-choices');
      box.innerHTML = '';
      npc.choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-sm btn-subtle text-start';
        btn.textContent = ch.text;
        btn.addEventListener('click', () => {
          const res = K.NPCs.addPoints(npc.id, ch.pts);
          document.getElementById('npc-modal-text').innerHTML = `<strong style="color:var(--sandstone-gold);">${npc.name}:</strong> "${ch.reply}"`;
          document.getElementById('npc-modal-status').textContent = npc.isFriend ? 'Friend' : 'Local';
          document.getElementById('npc-modal-pts').textContent = `${npc.points} / 100`;
          document.getElementById('npc-modal-bar').style.width = `${npc.points}%`;
          this.saveGame();
          if (res && res.newlyUnlocked) this.showToast(`${npc.name} is now your friend!`);
          box.innerHTML = '';
          const hangBtn = document.createElement('button');
          hangBtn.className = 'btn btn-sm btn-sandstone';
          const isHanging = K.NPCs.hangoutIds.includes(npc.id);
          hangBtn.textContent = isHanging ? `End Hangout with ${npc.name}` : `Invite ${npc.name} to Hang Out`;
          hangBtn.addEventListener('click', () => {
            if (!npc.isFriend) K.NPCs.addPoints(npc.id, 100);
            const out = K.NPCs.toggleHangout(npc.id);
            this.showToast(out.action === 'added' ? `${npc.name} joined your hangout!` : `${npc.name} returned to ${npc.area}.`);
            this.saveGame();
            this.dialogueModal.hide();
          });
          box.appendChild(hangBtn);
        });
        box.appendChild(btn);
      });
      this.dialogueModal.show();
    },


    openHeroDialogue(hero) {
      const isPlaying = K.Superheroes.activeHeroId === hero.id;
      const inSquad = K.Superheroes.squadIds.includes(hero.id);
      document.getElementById('npc-modal-name').textContent = `${hero.name} (${hero.universe})`;
      document.getElementById('npc-modal-role').textContent = `Power [Z]: ${hero.powerName}${hero.transformName ? ` · [N]: ${hero.transformName}` : ''}${hero.canFly ? ' · Flight' : ''}`;
      document.getElementById('npc-modal-status').textContent = hero.universe === 'F1' ? 'F1 World Champion' : hero.universe === 'Anime' ? 'Anime Legend' : hero.universe === 'DC' ? 'DC Legend' : 'Marvel Hero';
      document.getElementById('npc-modal-pts').textContent = '100 / 100';
      document.getElementById('npc-modal-bar').style.width = '100%';
      document.getElementById('npc-modal-text').textContent = `"${hero.quote}"`;

      const box = document.getElementById('npc-modal-choices');
      box.innerHTML = '';

      const playBtn = document.createElement('button');
      playBtn.className = 'btn btn-sm btn-sandstone';
      playBtn.textContent = isPlaying ? 'Switch Back to Faiz' : `Play As ${hero.name} (Unlock Powers [Z])`;
      playBtn.addEventListener('click', () => {
        K.Superheroes.equipHero(isPlaying ? null : hero.id);
        this.dialogueModal.hide();
      });
      box.appendChild(playBtn);

      if (!isPlaying) {
        const squadBtn = document.createElement('button');
        squadBtn.className = `btn btn-sm ${inSquad ? 'btn-outline-danger' : 'btn-subtle'}`;
        squadBtn.textContent = inSquad ? `Dismiss ${hero.name} from Squad` : `Recruit ${hero.name} to Hero Squad`;
        squadBtn.addEventListener('click', () => {
          K.Superheroes.toggleSquad(hero.id);
          this.dialogueModal.hide();
        });
        box.appendChild(squadBtn);
      }

      this.dialogueModal.show();
    },

    refreshPhoneHeroes() {
      const box = document.getElementById('phone-heroes-list');
      const sum = document.getElementById('hero-active-summary');
      if (!box || !K.Superheroes) return;

      const cur = K.Superheroes.getActiveHero();
      if (sum) sum.textContent = cur ? `Playing as: ${cur.name} (${cur.powerName})` : 'Playing as: Faiz (Default)';

      const list = K.Superheroes.roster.filter((h) => this.heroFilter === 'All' || h.universe === this.heroFilter);
      box.innerHTML = '';
      list.forEach((h) => {
        const active = K.Superheroes.activeHeroId === h.id;
        const inSquad = K.Superheroes.squadIds.includes(h.id);
        const isF1 = h.universe === 'F1';
        const isDC = h.universe === 'DC';
        const isAnime = h.universe === 'Anime';
        const badgeCls = isF1 ? 'bg-warning text-dark' : isAnime ? 'bg-primary' : isDC ? 'bg-info text-dark' : 'bg-danger';
        const tile = document.createElement('div');
        tile.className = 'list-tile';
        if (active) tile.style.borderColor = '#FACC15';
        tile.innerHTML = `
          <div class="d-flex justify-content-between align-items-center gap-1">
            <div>
              <div class="fw-semibold small">${h.name} ${active ? '<i class="bi bi-lightning-charge-fill text-warning"></i>' : ''}</div>
              <div class="text-secondary" style="font-size:0.67rem;">${h.powerName}${h.transformName ? ` · ${h.transformName}` : ''}${h.canFly ? ' · Flight' : ''}</div>
            </div>
            <span class="badge ${badgeCls} font-mono" style="font-size:0.62rem;">${h.universe}</span>
          </div>
          <div class="d-flex gap-1 mt-2">
            <button class="btn btn-sm ${active ? 'btn-outline-warning' : 'btn-sandstone'} py-0 px-2 flex-fill" style="font-size:0.7rem;" data-play>
              ${active ? 'Playing' : 'Play As'}
            </button>
            <button class="btn btn-sm ${inSquad ? 'btn-outline-danger' : 'btn-subtle'} py-0 px-2" style="font-size:0.7rem;" data-squad>
              ${inSquad ? 'Leave' : 'Squad'}
            </button>
            <button class="btn btn-sm btn-subtle py-0 px-2" style="font-size:0.7rem;" data-gps>GPS</button>
          </div>`;
        tile.querySelector('[data-play]').addEventListener('click', () => {
          K.Superheroes.equipHero(active ? null : h.id);
          this.refreshPhoneHeroes();
          this.togglePhone(false);
        });
        tile.querySelector('[data-squad]').addEventListener('click', () => {
          K.Superheroes.toggleSquad(h.id);
          this.refreshPhoneHeroes();
        });
        tile.querySelector('[data-gps]').addEventListener('click', () => {
          const wh = K.Superheroes.worldHeroes.find((w) => w.id === h.id);
          const tx = wh ? wh.pos.x : h.x, tz = wh ? wh.pos.z : h.z;
          K.Map.setWaypoint(`${h.name} (${h.universe})`, tx, tz);
          this.showToast(`GPS set to ${h.name}!`);
          this.togglePhone(false);
        });
        box.appendChild(tile);
      });
    },

    refreshPhoneEmpire() {
      const box = document.getElementById('phone-empire-list');
      const vaultEl = document.getElementById('empire-vault-val');
      const rateEl = document.getElementById('empire-rate-val');
      if (!box || !K.Businesses) return;

      const isNightOrGolden = K.Main.isNightOrGolden();
      if (vaultEl) vaultEl.textContent = `₹${K.Businesses.vaultCash}`;
      if (rateEl) rateEl.textContent = `₹${K.Businesses.getTotalIncomePerMin(isNightOrGolden)} / min`;

      box.innerHTML = '';
      K.BUSINESS_CATALOG.forEach((b) => {
        const lv = K.Businesses.owned[b.id] || 0;
        const nextCost = lv === 0 ? b.buyCost : K.Businesses.getUpgradeCost(b, lv);
        const perMin = lv > 0 ? K.Businesses.getBusinessIncomePerTick(b, lv, isNightOrGolden) * 5 : b.incomeBase * 5;
        const tile = document.createElement('div');
        tile.className = 'list-tile';
        tile.innerHTML = `
          <div class="d-flex justify-content-between align-items-start gap-1">
            <div>
              <div class="fw-semibold small">${b.name}</div>
              <div class="text-secondary" style="font-size:0.68rem;">${b.area} · ${b.desc}</div>
            </div>
            <span class="badge ${lv > 0 ? 'bg-warning text-dark' : 'bg-secondary'} font-mono">${lv > 0 ? `Lv.${lv}` : 'For Sale'}</span>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-2 gap-1">
            <span class="font-mono text-success" style="font-size:0.7rem;">${lv > 0 ? `+₹${perMin}/m` : `Est. ₹${perMin}/m`}</span>
            <div class="d-flex gap-1">
              <button class="btn btn-sm btn-subtle py-0 px-2" style="font-size:0.7rem;" data-gps>GPS</button>
              <button class="btn btn-sm ${lv >= 3 ? 'btn-outline-success' : 'btn-sandstone'} py-0 px-2" style="font-size:0.7rem;" data-buy ${lv >= 3 ? 'disabled' : ''}>
                ${lv === 0 ? `Buy ₹${nextCost}` : lv < 3 ? `Upgrade ₹${nextCost}` : 'MAX'}
              </button>
            </div>
          </div>`;
        tile.querySelector('[data-gps]').addEventListener('click', () => {
          const targetCity = b.city || 'ahmedabad';
          this.togglePhone(false);
          const setWp = () => {
            K.Map.setWaypoint(b.name, b.x, b.z);
            this.showToast(`GPS set to ${b.name}`);
          };
          if (K.World && K.World.ensureCity) K.World.ensureCity(targetCity, setWp);
          else setWp();
        });
        tile.querySelector('[data-buy]').addEventListener('click', () => {
          K.Businesses.buyOrUpgrade(b.id);
          this.refreshPhoneEmpire();
          document.getElementById('phone-cash-val').textContent = `₹${K.Player.cash}`;
        });
        box.appendChild(tile);
      });
    },

    refreshPhoneMissions() {
      const box = document.getElementById('phone-missions-list');
      const prog = document.getElementById('phone-missions-progress');
      if (prog) prog.textContent = `${K.Missions.completedIds.length} / ${K.STORY_MISSIONS.length}`;
      box.innerHTML = '';
      K.STORY_MISSIONS.forEach((m) => {
        const done = K.Missions.completedIds.includes(m.id);
        const active = K.Missions.activeMission && K.Missions.activeMission.id === m.id;
        const tile = document.createElement('div');
        tile.className = 'list-tile';
        tile.innerHTML = `
          <div class="d-flex justify-content-between align-items-start gap-1">
            <div>
              <div class="fw-semibold small">${m.title} ${done ? '<i class="bi bi-check-circle-fill text-success"></i>' : ''}</div>
              <div class="text-secondary" style="font-size:0.69rem;">${m.desc}</div>
            </div>
            <span class="badge bg-success font-mono">+₹${m.reward}</span>
          </div>
          <button class="btn btn-sm ${active ? 'btn-outline-warning' : 'btn-sandstone'} w-100 mt-2 py-0" style="font-size:0.73rem;">
            ${active ? 'Mission Active...' : done ? 'Replay Mission' : 'Start Mission'}
          </button>`;
        tile.querySelector('button').addEventListener('click', () => {
          this.activeGig = null;
          K.Missions.startMission(m.id);
          this.togglePhone(false);
        });
        box.appendChild(tile);
      });
    },

    refreshPhoneArmory() {
      const box = document.getElementById('phone-armory-list');
      if (!box || !K.Weapons) return;
      box.innerHTML = '';
      K.Weapons.order.forEach((id) => {
        const sp = K.Weapons.catalog[id];
        const owned = !!K.Weapons.owned[id];
        const eq = K.Weapons.equipped === id;
        const row = document.createElement('div');
        row.className = 'd-flex justify-content-between align-items-center py-1 border-bottom border-light border-opacity-10';
        const ammoStr = owned ? `${K.Weapons.magAmmo[id] || 0}/${K.Weapons.reserveAmmo[id] || 0}` : 'Map Pickup';
        row.innerHTML = `
          <div>
            <div class="fw-semibold" style="font-size:0.70rem;color:${eq ? '#FF7B29' : '#F8FAFC'};">[${sp.key}] ${sp.name}</div>
            <div class="font-mono text-secondary" style="font-size:0.60rem;">DMG ${sp.damage}${sp.pellets > 1 ? '×' + sp.pellets : ''} · ${ammoStr}</div>
          </div>
          <button class="btn btn-sm ${eq ? 'zyrac-btn-orange' : owned ? 'btn-sandstone' : 'btn-subtle'} py-0 px-2" style="font-size:0.64rem;">
            ${eq ? 'Equipped' : owned ? 'Equip' : 'GPS Pickup'}
          </button>`;
        row.querySelector('button').addEventListener('click', () => {
          if (owned) {
            K.Weapons.equip(id);
            this.refreshPhoneArmory();
          } else {
            const pk = K.Weapons.getNearestPickupFor(id);
            if (pk) {
              K.Map.setWaypoint(`${sp.shortName} Pickup`, pk.pos.x, pk.pos.z);
              this.showToast(`GPS set to ${sp.name} pickup at ${pk.area}!`);
              this.togglePhone(false);
            } else {
              this.showToast(`Explore street corners to pick up ${sp.name}!`);
            }
          }
        });
        box.appendChild(row);
      });
    },

    refreshPhoneUnlocks() {
      const box = document.getElementById('phone-unlocks-list');
      if (!box) return;
      box.innerHTML = '';
      const rides = [
        { key: 'superbike', name: 'Kalupur Hayabusa GT (Superbike)', req: 'Complete 2 Missions or Buy ₹1,200', cost: 1200 },
        { key: 'hypercar', name: 'Amdavad Apex V12 (Hypercar)', req: 'Complete 5 Missions or Buy ₹2,500', cost: 2500 }
      ];
      rides.forEach((r) => {
        const unlocked = K.Missions.unlockedRides[r.key];
        const tile = document.createElement('div');
        tile.className = 'p-2 rounded-3 bg-dark border border-light border-opacity-10';
        tile.innerHTML = `
          <div class="d-flex justify-content-between align-items-center">
            <span class="small fw-semibold">${r.name}</span>
            <span class="badge ${unlocked ? 'bg-success' : 'bg-secondary'}">${unlocked ? 'Unlocked' : 'Locked'}</span>
          </div>
          <div class="text-secondary mb-2" style="font-size:0.68rem;">${unlocked ? 'Parked at Kalupur Tower Chowk' : r.req}</div>
          <button class="btn btn-sm ${unlocked ? 'btn-subtle' : 'btn-sandstone'} w-100 py-0" style="font-size:0.72rem;">
            ${unlocked ? 'Set GPS to Kalupur Tower' : `Unlock Now (₹${r.cost})`}
          </button>`;
        tile.querySelector('button').addEventListener('click', () => {
          if (unlocked) {
            this.togglePhone(false);
            const setWp = () => {
              K.Map.setWaypoint(r.name, -6, -54);
              this.showToast(`GPS set to your ${r.name} at Kalupur Tower!`);
            };
            if (K.World && K.World.ensureCity) K.World.ensureCity('ahmedabad', setWp);
            else setWp();
          } else {
            K.Missions.unlockRideByPurchase(r.key, r.cost);
            this.refreshPhoneUnlocks();
            document.getElementById('phone-cash-val').textContent = `₹${K.Player.cash}`;
          }
        });
        box.appendChild(tile);
      });
    },

    refreshPhoneFriends() {
      const banner = document.getElementById('phone-hangout-banner');
      const namesEl = document.getElementById('phone-hangout-names');
      const actEl = document.getElementById('phone-hangout-activities');
      if (K.NPCs.hangoutIds.length > 0) {
        banner.classList.remove('d-none');
        const names = K.NPCs.hangoutIds.map((id) => K.NPCs.list.find((n) => n.id === id)?.name).filter(Boolean);
        namesEl.textContent = `With: ${names.join(' & ')}`;
        actEl.innerHTML = '';
        K.HANGOUT_ACTIVITIES.forEach((act) => {
          const b = document.createElement('button');
          b.className = 'btn btn-sm btn-subtle text-start py-1 px-2';
          b.style.fontSize = '0.7rem';
          b.textContent = `${act.title} (${act.spot})`;
          b.addEventListener('click', () => {
            K.Map.setWaypoint(act.title, act.x, act.z);
            this.showToast(`Hangout GPS set: ${act.title}`);
            this.togglePhone(false);
          });
          actEl.appendChild(b);
        });
      } else {
        banner.classList.add('d-none');
      }

      const list = document.getElementById('phone-friends-list');
      list.innerHTML = '';
      K.NPCs.list.forEach((n) => {
        const hanging = K.NPCs.hangoutIds.includes(n.id);
        const tile = document.createElement('div');
        tile.className = 'list-tile';
        tile.innerHTML = `
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="fw-semibold small">${n.name} ${n.isFriend ? '<i class="bi bi-check-circle-fill text-success"></i>' : ''}</div>
              <div class="text-secondary" style="font-size:0.7rem;">${n.role} · ${n.area}</div>
            </div>
            <span class="font-mono small text-secondary">${n.points}%</span>
          </div>
          <div class="d-flex gap-1 mt-2">
            <button class="btn btn-sm btn-subtle py-0 px-2 flex-fill" style="font-size:0.72rem;" data-gps="${n.id}">GPS</button>
            <button class="btn btn-sm ${hanging ? 'btn-outline-danger' : 'btn-sandstone'} py-0 px-2 flex-fill" style="font-size:0.72rem;" data-hang="${n.id}">
              ${hanging ? 'Stop' : 'Hang Out'}
            </button>
          </div>`;
        tile.querySelector('[data-gps]').addEventListener('click', () => {
          this.togglePhone(false);
          const setWp = () => {
            K.Map.setWaypoint(n.name, n.pos.x, n.pos.z);
            this.showToast(`GPS set to ${n.name}`);
          };
          if (K.World && K.World.ensureCity) K.World.ensureCity('ahmedabad', setWp);
          else setWp();
        });
        tile.querySelector('[data-hang]').addEventListener('click', () => {
          if (!n.isFriend) K.NPCs.addPoints(n.id, 100);
          const out = K.NPCs.toggleHangout(n.id);
          if (out.action === 'added') this.showToast(`${n.name} is hanging out with you!`);
          this.refreshPhoneFriends();
        });
        list.appendChild(tile);
      });
    },

    refreshPhoneGigs() {
      const box = document.getElementById('phone-gigs-list');
      box.innerHTML = '';
      K.GIGS.forEach((g) => {
        const isCurrent = this.activeGig && this.activeGig.id === g.id;
        const tile = document.createElement('div');
        tile.className = 'list-tile';
        tile.innerHTML = `
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <div class="fw-semibold small">${g.title}</div>
              <div class="text-secondary" style="font-size:0.7rem;">${g.sub}</div>
            </div>
            <span class="badge bg-success font-mono">+₹${g.reward}</span>
          </div>
          <button class="btn btn-sm ${isCurrent ? 'btn-outline-warning' : 'btn-subtle'} w-100 mt-2 py-0" style="font-size:0.73rem;">
            ${isCurrent ? 'Active GPS Run...' : 'Accept Quick Gig'}
          </button>`;
        tile.querySelector('button').addEventListener('click', () => {
          this.togglePhone(false);
          const startG = () => {
            if (K.Missions.activeMission) K.Missions.abortMission();
            this.activeGig = g;
            K.Map.setWaypoint(g.title, g.x, g.z);
            this.showToast(`Gig started: ${g.title} (+₹${g.reward})`);
          };
          if (K.World && K.World.ensureCity) K.World.ensureCity('ahmedabad', startG);
          else startG();
        });
        box.appendChild(tile);
      });
    },

    populateLandmarkList() {
      const box = document.getElementById('map-landmark-list');
      box.innerHTML = '';
      const inDxb = !!(K.World && K.World.isDubai());
      const mapTitle = document.querySelector('#mapModal .modal-title');
      if (mapTitle) {
        mapTitle.textContent = inDxb
          ? 'DUBAI PENINSULA · SHEIKH ZAYED RD, BURJ KHALIFA & PALM JUMEIRAH MAP'
          : 'KALUPUR, SABARMATI RIVERFRONT & ATAL BRIDGE MAP';
      }
      const lmList = (K.World && K.World.getActiveLandmarks) ? K.World.getActiveLandmarks() : K.LANDMARKS;
      lmList.forEach((lm) => {
        const item = document.createElement('div');
        item.className = 'list-tile d-flex justify-content-between align-items-center gap-2';
        item.innerHTML = `
          <div>
            <div class="fw-semibold small" style="color:${lm.color}">${lm.name}</div>
            <div class="text-secondary" style="font-size:0.71rem;">${lm.desc}</div>
          </div>
          <div class="d-flex gap-1 flex-shrink-0">
            <button class="btn btn-sm btn-subtle py-0 px-2">GPS</button>
            <button class="btn btn-sm btn-sandstone py-0 px-2">Go</button>
          </div>`;
        const btns = item.querySelectorAll('button');
        btns[0].addEventListener('click', () => {
          K.Map.setWaypoint(lm.name, lm.spawnX, lm.spawnZ);
          this.showToast(`GPS set to ${lm.name}`);
          this.mapModal.hide();
        });
        btns[1].addEventListener('click', () => {
          K.Player.teleport(lm.spawnX, lm.spawnZ);
          this.showToast(`Arrived at ${lm.name}`);
          this.mapModal.hide();
        });
        box.appendChild(item);
      });
    },

    renderFullMap() {
      const canvas = document.getElementById('fullmap-canvas');
      const ctx = canvas.getContext('2d');
      const W = canvas.width, H = canvas.height;
      if (K.World && K.World.isDubai()) {
        const toD = (x, z) => ({ mx: ((x + 530) / 1100) * W, my: ((z + 450) / 900) * H });
        ctx.fillStyle = '#181A22'; ctx.fillRect(0, 0, W, H);
        const seaEdge = toD(-124, 0).mx;
        ctx.fillStyle = '#0B556E'; ctx.fillRect(0, 0, seaEdge, H);
        const bL = toD(-132, -190), bR = toD(-98, 355);
        ctx.fillStyle = '#C59B63'; ctx.fillRect(bL.mx, bL.my, bR.mx - bL.mx, bR.my - bL.my);
        const dL = toD(332, -450).mx;
        ctx.fillStyle = '#B88952'; ctx.fillRect(dL, 0, W - dL, H);
        // Burj Al Arab Private Island
        const baaC = toD(-295, -185);
        ctx.fillStyle = '#D2A66E'; ctx.beginPath(); ctx.arc(baaC.mx, baaC.my, 16, 0, Math.PI * 2); ctx.fill();
        // Expanded Palm Jumeirah Atlantis Crescent & Fronds
        const cTop = toD(-470, -130), cBot = toD(-372, 110);
        ctx.fillRect(cTop.mx, cTop.my, cBot.mx - cTop.mx, cBot.my - cTop.my);
        [-68, 48].forEach((fz) => {
          const f1 = toD(-350, fz - 12), f2 = toD(-150, fz + 12);
          ctx.fillRect(f1.mx, f1.my, f2.mx - f1.mx, f2.my - f1.my);
        });
        // Zabeel Park (Dubai Frame)
        const zp1 = toD(88, -370), zp2 = toD(162, -320);
        ctx.fillStyle = '#166534'; ctx.fillRect(zp1.mx, zp1.my, zp2.mx - zp1.mx, zp2.my - zp1.my);
        const fl1 = toD(29, 16), fl2 = toD(75, 52);
        ctx.fillStyle = '#0891B2'; ctx.fillRect(fl1.mx, fl1.my, fl2.mx - fl1.mx, fl2.my - fl1.my);
        const m1 = toD(-12, -260), m2 = toD(-12, 250);
        ctx.save(); ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.6; ctx.setLineDash([5, 3]);
        ctx.beginPath(); ctx.moveTo(m1.mx, m1.my); ctx.lineTo(m2.mx, m2.my); ctx.stroke(); ctx.restore();
        K.DUBAI_ROADS.forEach((rd) => {
          ctx.strokeStyle = '#475569'; ctx.lineWidth = rd.width * 0.42 + 1.5; ctx.lineCap = 'round';
          ctx.beginPath();
          rd.pts.forEach(([px, pz], idx) => { const m = toD(px, pz); if (idx === 0) ctx.moveTo(m.mx, m.my); else ctx.lineTo(m.mx, m.my); });
          ctx.stroke();
          ctx.strokeStyle = '#1E2430'; ctx.lineWidth = rd.width * 0.36; ctx.stroke();
        });
        K.DUBAI_LANDMARKS.forEach((lm) => {
          const m = toD(lm.x, lm.z);
          ctx.fillStyle = lm.color; ctx.beginPath(); ctx.arc(m.mx, m.my, 4.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#F3F4F6'; ctx.font = '600 9px Inter, sans-serif'; ctx.fillText(lm.name, m.mx + 7, m.my + 3);
        });
        const pp = toD(K.Player.position.x, K.Player.position.z);
        ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.arc(pp.mx, pp.my, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
        return;
      }
      const toM = (x, z) => ({ mx: ((x + 535) / 1020) * W, my: ((z + 195) / 670) * H });

      ctx.fillStyle = '#141720'; ctx.fillRect(0, 0, W, H);
      // Kankaria Circular Lake, Naginawadi Island, Go-Kart Arena & Underground Blue Line Metro!
      const kkC = toM(274, 312);
      const kkR = (82 / 1020) * W;
      ctx.fillStyle = '#0E7490'; ctx.beginPath(); ctx.arc(kkC.mx, kkC.my, kkR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#16A34A'; ctx.beginPath(); ctx.arc(kkC.mx, kkC.my, kkR * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(kkC.mx - kkR, kkC.my); ctx.lineTo(kkC.mx - kkR * 0.28, kkC.my); ctx.stroke();
      const gkC = toM(408, 282);
      ctx.strokeStyle = '#F97316'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(gkC.mx, gkC.my, (34 / 1020) * W, (46 / 670) * H, 0, 0, Math.PI * 2); ctx.stroke();
      const mTop = toM(186, -162), mBot = toM(186, 266);
      ctx.save(); ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.5; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(mTop.mx, mTop.my); ctx.lineTo(mBot.mx, mBot.my); ctx.stroke(); ctx.restore();
      // Sabarmati River Channel & West Flower Park
      const rivL = toM(-418, -195).mx, rivR = toM(-282, -195).mx;
      ctx.fillStyle = '#0C4A6E'; ctx.fillRect(rivL, 0, rivR - rivL, H);
      const fpL = toM(-514, -56), fpR = toM(-472, 102);
      ctx.fillStyle = '#14532D'; ctx.fillRect(fpL.mx, fpL.my, fpR.mx - fpL.mx, fpR.my - fpL.my);
      // Atal Bridge (Glowing Cyan Arch) & Gandhi-Riverfront Road Bridge
      const atA = toM(-446, 22), atB = toM(-254, 22);
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(atA.mx, atA.my); ctx.lineTo(atB.mx, atB.my); ctx.stroke();
      const rdA = toM(-446, 146), rdB = toM(-254, 146);
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(rdA.mx, rdA.my); ctx.lineTo(rdB.mx, rdB.my); ctx.stroke();
      const rx = toM(208, -195).mx;
      ctx.fillStyle = '#1E2430'; ctx.fillRect(rx, 0, W - rx, H);
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 1;
      for (let t = 0; t < 5; t++) { ctx.beginPath(); ctx.moveTo(rx + 6 + t * 5, 0); ctx.lineTo(rx + 6 + t * 5, H); ctx.stroke(); }

      // Crisp 2-pass AAA game map roads: outer light sidewalk/curb border + inner dark asphalt + golden arterial centerlines
      K.KALUPUR_ROADS.forEach((rd) => {
        ctx.strokeStyle = '#475569'; ctx.lineWidth = rd.width * 0.52 + 1.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        rd.pts.forEach(([px, pz], idx) => { const m = toM(px, pz); if (idx === 0) ctx.moveTo(m.mx, m.my); else ctx.lineTo(m.mx, m.my); });
        ctx.stroke();
      });
      K.KALUPUR_ROADS.forEach((rd) => {
        ctx.strokeStyle = '#1E2430'; ctx.lineWidth = rd.width * 0.46; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        rd.pts.forEach(([px, pz], idx) => { const m = toM(px, pz); if (idx === 0) ctx.moveTo(m.mx, m.my); else ctx.lineTo(m.mx, m.my); });
        ctx.stroke();
        if (rd.divider || rd.style === 'arterial') {
          ctx.strokeStyle = 'rgba(234, 179, 8, 0.55)'; ctx.lineWidth = 1.0;
          ctx.stroke();
        }
      });

      // Full 3.11 km Map-Border Express Railway Loop on Full Map!
      if (K.Map.railLoop && K.Map.railLoop.pts) {
        ctx.save();
        ctx.strokeStyle = '#60A5FA'; ctx.lineWidth = 2.6; ctx.setLineDash([7, 4]);
        ctx.beginPath();
        K.Map.railLoop.pts.forEach((pt, i) => { const m = toM(pt.x, pt.z); if (i === 0) ctx.moveTo(m.mx, m.my); else ctx.lineTo(m.mx, m.my); });
        ctx.closePath(); ctx.stroke(); ctx.restore();
      }
      if (K.MFClinic && K.MFClinic.ambulance) {
        const am = toM(K.MFClinic.ambulance.position.x, K.MFClinic.ambulance.position.z);
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(am.mx, am.my, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.0; ctx.stroke();
      }
      if (K.Map.trainObj) {
        const tm = toM(K.Map.trainObj.position.x, K.Map.trainObj.position.z);
        ctx.save(); ctx.translate(tm.mx, tm.my); ctx.rotate(-K.Map.trainObj.rotationY);
        ctx.fillStyle = '#E85D04'; ctx.fillRect(-3.5, -10, 7, 20);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-2.5, 4, 5, 5);
        ctx.restore();
      }

      ctx.save(); ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.4; ctx.setLineDash([5, 4]);
      ctx.beginPath();
      K.KALUPUR_MAP_BORDER.forEach((pt, i) => { const m = toM(pt.x, pt.z); if (i === 0) ctx.moveTo(m.mx, m.my); else ctx.lineTo(m.mx, m.my); });
      ctx.stroke(); ctx.restore();

      K.LANDMARKS.forEach((lm) => {
        const m = toM(lm.x, lm.z);
        ctx.fillStyle = lm.color; ctx.beginPath(); ctx.arc(m.mx, m.my, 4.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F3F4F6'; ctx.font = '600 9px Inter, sans-serif'; ctx.fillText(lm.name, m.mx + 7, m.my + 3);
      });

      if (K.Superheroes) {
        K.Superheroes.worldHeroes.forEach((wh) => {
          if (!wh.rig.root.visible) return;
          const hm = toM(wh.pos.x, wh.pos.z);
          ctx.fillStyle = wh.universe === 'Anime' ? '#E879F9' : wh.universe === 'DC' ? '#38BDF8' : '#F43F5E';
          ctx.beginPath(); ctx.arc(hm.mx, hm.my, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.1; ctx.stroke();
        });
      }

      if (K.Multiplayer && K.Multiplayer.connected) {
        const fp = toM(K.Multiplayer.remote.pos.x, K.Multiplayer.remote.pos.z);
        ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.arc(fp.mx, fp.my, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.8; ctx.stroke();
      }

      const pp = toM(K.Player.position.x, K.Player.position.z);
      ctx.fillStyle = '#E29B47'; ctx.beginPath(); ctx.arc(pp.mx, pp.my, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
    },

    renderMinimap() {
      const canvas = document.getElementById('minimap-canvas');
      const ctx = canvas.getContext('2d');
      const W = canvas.width, H = canvas.height, sc = 0.72;
      const focusX = (K.Combat && K.Combat.droneActive) ? K.Combat.dronePos.x : K.Player.position.x;
      const focusZ = (K.Combat && K.Combat.droneActive) ? K.Combat.dronePos.z : K.Player.position.z;

      ctx.fillStyle = '#12151C'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(W / 2, H / 2);

      if (K.World && K.World.isDubai()) {
        ctx.fillStyle = '#0B556E';
        ctx.fillRect((-420 - focusX) * sc, (-320 - focusZ) * sc, 296 * sc, 640 * sc);
        ctx.fillStyle = '#C59B63';
        ctx.fillRect((-132 - focusX) * sc, (18 - focusZ) * sc, 34 * sc, 237 * sc);
        ctx.fillStyle = '#B88952';
        ctx.fillRect((258 - focusX) * sc, (-320 - focusZ) * sc, 130 * sc, 640 * sc);
        ctx.fillStyle = '#D2A66E';
        ctx.fillRect((-358 - focusX) * sc, (-102 - focusZ) * sc, 82 * sc, 184 * sc);
        ctx.fillRect((-265 - focusX) * sc, (-68 - focusZ) * sc, 120 * sc, 20 * sc);
        ctx.fillRect((-265 - focusX) * sc, (28 - focusZ) * sc, 120 * sc, 20 * sc);
        ctx.fillStyle = '#0891B2';
        ctx.fillRect((29 - focusX) * sc, (16 - focusZ) * sc, 46 * sc, 36 * sc);
        ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 3.2 * sc;
        ctx.beginPath(); ctx.moveTo((-12 - focusX) * sc, (-260 - focusZ) * sc); ctx.lineTo((-12 - focusX) * sc, (250 - focusZ) * sc); ctx.stroke();
        K.DUBAI_ROADS.forEach((rd) => {
          ctx.strokeStyle = '#475569'; ctx.lineWidth = rd.width * sc + 2.0; ctx.lineCap = 'round';
          ctx.beginPath();
          rd.pts.forEach(([px, pz], idx) => { const x = (px - focusX) * sc, y = (pz - focusZ) * sc; if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
          ctx.stroke();
          ctx.strokeStyle = '#212632'; ctx.lineWidth = rd.width * sc; ctx.stroke();
        });
        K.DUBAI_LANDMARKS.forEach((lm) => {
          ctx.fillStyle = lm.color; ctx.beginPath();
          ctx.arc((lm.x - focusX) * sc, (lm.z - focusZ) * sc, 3.0, 0, Math.PI * 2); ctx.fill();
        });
        K.PoliceSystem.cruisers.forEach((pc) => {
          ctx.fillStyle = K.PoliceSystem.sirenPhase ? '#10B981' : '#3B82F6'; ctx.beginPath();
          ctx.arc((pc.position.x - focusX) * sc, (pc.position.z - focusZ) * sc, 4.0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1; ctx.stroke();
        });

        if (K.Map.activeWaypoint) {
          ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2; ctx.beginPath();
          ctx.arc((K.Map.activeWaypoint.x - focusX) * sc, (K.Map.activeWaypoint.z - focusZ) * sc, 5.5, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.rotate(-(K.Combat && K.Combat.droneActive ? K.Combat.droneYaw : K.Player.rotationY) + Math.PI);
        ctx.fillStyle = (K.Combat && K.Combat.droneActive) ? '#38BDF8' : '#F3F4F6';
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4.5, 5); ctx.lineTo(-4.5, 5); ctx.closePath(); ctx.fill();
        ctx.restore();
        return;
      }
      // Live Kankaria Lake, Naginawadi Island & Blue Line Metro on Radar Minimap
      ctx.fillStyle = '#0E7490'; ctx.beginPath();
      ctx.arc((274 - focusX) * sc, (312 - focusZ) * sc, 82 * sc, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#16A34A'; ctx.beginPath();
      ctx.arc((274 - focusX) * sc, (312 - focusZ) * sc, 23 * sc, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 6 * sc;
      ctx.beginPath(); ctx.moveTo((192 - focusX) * sc, (312 - focusZ) * sc); ctx.lineTo((251 - focusX) * sc, (312 - focusZ) * sc); ctx.stroke();
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3.5 * sc;
      ctx.beginPath(); ctx.moveTo((186 - focusX) * sc, (-162 - focusZ) * sc); ctx.lineTo((186 - focusX) * sc, (266 - focusZ) * sc); ctx.stroke();

      // Live Sabarmati River Channel, Flower Park & Bridges on Radar Minimap
      ctx.fillStyle = '#0B4F6C';
      ctx.fillRect((-418 - focusX) * sc, (-220 - focusZ) * sc, 136 * sc, 480 * sc);
      ctx.fillStyle = '#14532D';
      ctx.fillRect((-514 - focusX) * sc, (-56 - focusZ) * sc, 42 * sc, 158 * sc);
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 11 * sc;
      ctx.beginPath(); ctx.moveTo((-446 - focusX) * sc, (22 - focusZ) * sc); ctx.lineTo((-254 - focusX) * sc, (22 - focusZ) * sc); ctx.stroke();
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 11 * sc;
      ctx.beginPath(); ctx.moveTo((-446 - focusX) * sc, (146 - focusZ) * sc); ctx.lineTo((-254 - focusX) * sc, (146 - focusZ) * sc); ctx.stroke();

      // Crisp 2-pass KTR game minimap roads: subtle curb edge + dark asphalt + lane centerlines
      K.KALUPUR_ROADS.forEach((rd) => {
        ctx.strokeStyle = '#475569'; ctx.lineWidth = rd.width * sc + 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        rd.pts.forEach(([px, pz], idx) => {
          const x = (px - focusX) * sc, y = (pz - focusZ) * sc;
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
      });
      K.KALUPUR_ROADS.forEach((rd) => {
        ctx.strokeStyle = '#212632'; ctx.lineWidth = rd.width * sc; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        rd.pts.forEach(([px, pz], idx) => {
          const x = (px - focusX) * sc, y = (pz - focusZ) * sc;
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        if (rd.style === 'arterial' || rd.divider) {
          ctx.save(); ctx.strokeStyle = 'rgba(234, 179, 8, 0.45)'; ctx.lineWidth = 1.0; ctx.setLineDash([4, 4]);
          ctx.stroke(); ctx.restore();
        }
      });

      ctx.save(); ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]);
      ctx.beginPath();
      K.KALUPUR_MAP_BORDER.forEach((pt, idx) => {
        const x = (pt.x - focusX) * sc, y = (pt.z - focusZ) * sc;
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke(); ctx.restore();

      K.PoliceSystem.roadblocks.forEach((rb) => {
        ctx.save(); ctx.translate((rb.x - focusX) * sc, (rb.z - focusZ) * sc);
        ctx.rotate(-rb.rotY); ctx.fillStyle = '#FACC15'; ctx.fillRect(-5, -1.8, 10, 3.6); ctx.restore();
      });

      if (K.Flood && K.Flood.waterLevel > 0.1) {
        ctx.fillStyle = `rgba(14, 165, 233, ${Math.min(0.32, (K.Flood.waterLevel / 3.0) * 0.30)})`;
        ctx.fillRect(-W / 2, -H / 2, W, H);
        K.Player.vehicles.forEach((v) => {
          if (!v.isWatercraft) return;
          ctx.fillStyle = v.type === 'Jet Ski' ? '#22D3EE' : '#F87171';
          ctx.beginPath();
          ctx.arc((v.position.x - focusX) * sc, (v.position.z - focusZ) * sc, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.2; ctx.stroke();
        });
      }

      if (K.Map.railLoop && K.Map.railLoop.pts) {
        ctx.save(); ctx.strokeStyle = 'rgba(96, 165, 250, 0.78)'; ctx.lineWidth = 2.0; ctx.setLineDash([4, 3]);
        ctx.beginPath();
        K.Map.railLoop.pts.forEach((pt, idx) => {
          const x = (pt.x - focusX) * sc, y = (pt.z - focusZ) * sc;
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.closePath(); ctx.stroke(); ctx.restore();
      }
      if (K.MFClinic && K.MFClinic.ambulance) {
        const ax = (K.MFClinic.ambulance.position.x - focusX) * sc;
        const az = (K.MFClinic.ambulance.position.z - focusZ) * sc;
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ax, az, 4.0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 1.8; ctx.stroke();
      }
      if (K.Map.trainObj) {
        const tx = (K.Map.trainObj.position.x - focusX) * sc;
        const tz = (K.Map.trainObj.position.z - focusZ) * sc;
        ctx.save(); ctx.translate(tx, tz); ctx.rotate(-K.Map.trainObj.rotationY);
        ctx.fillStyle = '#E85D04'; ctx.fillRect(-2.8, -11, 5.6, 22);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-2.0, 5, 4.0, 5);
        ctx.restore();
      }

      K.LANDMARKS.forEach((lm) => {
        ctx.fillStyle = lm.color; ctx.beginPath();
        ctx.arc((lm.x - focusX) * sc, (lm.z - focusZ) * sc, 2.8, 0, Math.PI * 2); ctx.fill();
      });

      if (K.Superheroes) {
        K.Superheroes.worldHeroes.forEach((wh) => {
          if (!wh.rig.root.visible) return;
          ctx.fillStyle = wh.universe === 'Anime' ? '#E879F9' : wh.universe === 'DC' ? '#38BDF8' : '#F43F5E';
          ctx.beginPath();
          ctx.arc((wh.pos.x - focusX) * sc, (wh.pos.z - focusZ) * sc, 3.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1; ctx.stroke();
        });
      }

      if (K.Map.trafficSignals) {
        K.Map.trafficSignals.forEach((sig) => {
          ctx.fillStyle = sig.nsState === 'green' ? '#22C55E' : sig.nsState === 'yellow' ? '#FACC15' : '#EF4444';
          ctx.beginPath();
          ctx.arc((sig.x - focusX) * sc, (sig.z - focusZ) * sc, 2.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      K.NPCs.list.forEach((n) => {
        ctx.fillStyle = n.isFriend ? '#4ADE80' : '#9CA3AF'; ctx.beginPath();
        ctx.arc((n.pos.x - focusX) * sc, (n.pos.z - focusZ) * sc, 2.3, 0, Math.PI * 2); ctx.fill();
      });

      K.PoliceSystem.cruisers.forEach((pc) => {
        ctx.fillStyle = K.PoliceSystem.sirenPhase ? '#EF4444' : '#3B82F6'; ctx.beginPath();
        ctx.arc((pc.position.x - focusX) * sc, (pc.position.z - focusZ) * sc, 4.0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1; ctx.stroke();
      });

      if (K.Multiplayer && K.Multiplayer.connected) {
        ctx.fillStyle = '#38BDF8'; ctx.beginPath();
        ctx.arc((K.Multiplayer.remote.pos.x - focusX) * sc, (K.Multiplayer.remote.pos.z - focusZ) * sc, 4.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.stroke();
      }



      if (K.Map.activeWaypoint) {
        ctx.strokeStyle = '#E29B47'; ctx.lineWidth = 2; ctx.beginPath();
        ctx.arc((K.Map.activeWaypoint.x - focusX) * sc, (K.Map.activeWaypoint.z - focusZ) * sc, 5.5, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.rotate(-(K.Combat && K.Combat.droneActive ? K.Combat.droneYaw : K.Player.rotationY) + Math.PI);
      ctx.fillStyle = (K.Combat && K.Combat.droneActive) ? '#38BDF8' : '#F3F4F6';
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4.5, 5); ctx.lineTo(-4.5, 5); ctx.closePath(); ctx.fill();
      ctx.restore();
    },

    updateHUD() {
      // Health & Armor Vitals
      if (K.Combat) {
        document.getElementById('hud-hp-bar').style.width = `${K.Combat.health}%`;
        document.getElementById('hud-hp-val').textContent = Math.round(K.Combat.health);
        document.getElementById('hud-armor-bar').style.width = `${K.Combat.armor}%`;
        document.getElementById('hud-armor-val').textContent = Math.round(K.Combat.armor);
      }


      document.getElementById('hud-friend-count').textContent = K.NPCs.getFriendCount();
      const inDxb = !!(K.World && K.World.isDubai());
      const aedVal = Math.floor(K.Player.cash / (K.AED_RATE || 25));
      document.getElementById('hud-cash').textContent = inDxb ? `AED ${aedVal} · ₹${K.Player.cash}` : `₹${K.Player.cash}`;
      const mCash = document.getElementById('hud-cash-mobile');
      if (mCash) mCash.textContent = inDxb ? `AED ${aedVal}` : `₹${K.Player.cash}`;
      document.getElementById('hud-coords').textContent = `${Math.round(K.Player.position.x)}, ${Math.round(K.Player.position.z)}`;

      // Uncollected Empire Safe Pill
      const vPill = document.getElementById('hud-vault-pill');
      if (vPill && K.Businesses) {
        vPill.classList.toggle('d-none', K.Businesses.vaultCash <= 0);
        vPill.textContent = `+₹${K.Businesses.vaultCash}`;
      }

      const hCount = K.NPCs.hangoutIds.length;
      document.getElementById('hud-hangout-pill').classList.toggle('d-none', hCount === 0);
      document.getElementById('hud-hangout-count').textContent = hCount;
      const hmPill = document.getElementById('hud-hangout-pill-m');
      if (hmPill) {
        hmPill.classList.toggle('d-none', hCount === 0);
        document.getElementById('hud-hangout-count-m').textContent = hCount;
      }

      const wPill = document.getElementById('wanted-pill');
      if (K.PoliceSystem.wantedStars > 0) {
        wPill.classList.remove('d-none');
        document.querySelectorAll('#wanted-stars-box .wanted-star').forEach((st, idx) => {
          st.classList.toggle('active', idx < K.PoliceSystem.wantedStars);
          st.classList.toggle('siren-alt', idx < K.PoliceSystem.wantedStars && K.PoliceSystem.sirenPhase);
        });
        const mins = Math.floor(K.PoliceSystem.escapeTimer / 60);
        const secs = Math.floor(K.PoliceSystem.escapeTimer % 60);
        document.getElementById('wanted-timer-text').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        document.getElementById('wanted-units-text').textContent = `${K.PoliceSystem.cruisers.length}KTR${K.PoliceSystem.chopper ? '+AIR' : ''}`;
      } else {
        wPill.classList.add('d-none');
      }

      const speedo = document.getElementById('speedometer-card');
      if (K.Player.currentVehicle || (K.Multiplayer && K.Multiplayer.ridingAsPassenger)) {
        speedo.classList.remove('d-none');
        if (K.Multiplayer && K.Multiplayer.ridingAsPassenger) {
          document.getElementById('vehicle-label').textContent = `${K.Multiplayer.remote.name}'s ${K.Multiplayer.remote.vehType || 'Ride'}`;
          document.getElementById('speed-val').textContent = Math.round(K.Multiplayer.remote.speed * 3.6);
          document.getElementById('drift-pill').classList.add('d-none');
          document.getElementById('flat-tire-pill').classList.add('d-none');
          document.getElementById('slick-pill').classList.add('d-none');
          const dmgPill = document.getElementById('veh-dmg-pill');
          if (dmgPill) dmgPill.classList.add('d-none');
          const hpWrap = document.getElementById('veh-hp-wrap');
          if (hpWrap) hpWrap.classList.add('d-none');
          const f1Row = document.getElementById('f1-telem-row');
          if (f1Row) f1Row.classList.add('d-none');
          document.getElementById('vehicle-passengers-note').innerHTML = `<i class="bi bi-people-fill text-info me-1"></i>Riding Passenger [E to Exit]`;
        } else {
          const cv = K.Player.currentVehicle;
          document.getElementById('vehicle-label').textContent = cv.label;
          const dispKmh = Math.round(K.Player.speed * 3.6);
          document.getElementById('speed-val').textContent = dispKmh;
          const sBar = document.getElementById('speedo-bar-fill');
          if (sBar) {
            const maxKmh = Math.max(40, Math.round((cv.maxSpeed || 30) * 3.6 * 1.25));
            const pct = Math.min(100, Math.round((dispKmh / maxKmh) * 100));
            sBar.style.width = `${pct}%`;
            sBar.classList.toggle('is-nitro', pct > 78);
          }
          // Live 2026 F1 Telemetry Strip (Gear 1-8 · Active Aero · 350kW ERS Battery!)
          const f1Row = document.getElementById('f1-telem-row');
          if (f1Row) {
            const isF1Veh = cv.type === 'F1 Car';
            f1Row.classList.toggle('d-none', !isF1Veh);
            if (isF1Veh) {
              const gEl = document.getElementById('f1-gear-val');
              const aEl = document.getElementById('f1-aero-val');
              const eEl = document.getElementById('f1-ers-val');
              if (gEl) gEl.textContent = `G${cv.f1Gear || 1}`;
              if (aEl) {
                const st = cv.f1AeroMode === 'STRAIGHT';
                aEl.textContent = st ? 'STRAIGHT' : 'CORNER';
                aEl.className = 'f1-aero-chip font-mono ' + (st ? 'is-straight' : 'is-corner');
              }
              if (eEl) eEl.textContent = `ERS ${Math.round(cv.ersBattery !== undefined ? cv.ersBattery : 100)}%`;
            }
          }

          // Vehicle Engine Health Bar & Smoking / Stalled Badge
          const showHp = !cv.isTrain && !cv.isWatercraft && !cv.isHelicopter;
          const vHp = typeof cv.hp === 'number' ? Math.max(0, Math.min(100, Math.round(cv.hp))) : 100;
          const hpWrap = document.getElementById('veh-hp-wrap');
          const hpFill = document.getElementById('veh-hp-fill');
          const hpTxt = document.getElementById('veh-hp-pct');
          const dmgPill = document.getElementById('veh-dmg-pill');
          if (hpWrap && hpFill) {
            hpWrap.classList.toggle('d-none', !showHp);
            hpFill.style.width = `${vHp}%`;
            hpFill.className = 'veh-hp-fill ' + (vHp <= 35 ? 'is-crit' : vHp <= 65 ? 'is-warn' : 'is-ok');
            if (hpTxt) hpTxt.textContent = `${vHp}%`;
          }
          if (dmgPill) {
            const isCrit = showHp && vHp <= 65;
            dmgPill.classList.toggle('d-none', !isCrit);
            if (isCrit) {
              dmgPill.textContent = vHp <= 0 ? 'STALLED' : vHp <= 35 ? 'CRITICAL' : 'SMOKING';
              dmgPill.className = 'badge font-mono ' + (vHp <= 35 ? 'bg-danger' : 'bg-warning text-dark');
            }
          }
          document.getElementById('drift-pill').classList.toggle('d-none', !cv.isDrifting);
          document.getElementById('flat-tire-pill').classList.toggle('d-none', !cv.flatTires);
          document.getElementById('slick-pill').classList.toggle('d-none', !K.Weather.isWet() || cv.isTrain || cv.isWatercraft);
          const flEl = document.getElementById('float-pill');
          if (flEl) {
            const floating = !!(K.Player.currentVehicle.isWatercraft || K.Player.currentVehicle.isFloating);
            flEl.classList.toggle('d-none', !floating);
            flEl.textContent = K.Player.currentVehicle.isWatercraft ? 'WATERCRAFT' : 'FLOATING';
          }
          const paxCount = K.NPCs.hangoutIds.length;
          const paxEl = document.getElementById('vehicle-passengers-note');
          if (paxEl) {
            paxEl.classList.toggle('d-none', paxCount === 0);
            if (paxCount > 0) paxEl.innerHTML = `<i class="bi bi-people-fill text-warning me-1"></i>${paxCount} friend${paxCount > 1 ? 's' : ''} aboard`;
          }
        }
      } else {
        speedo.classList.add('d-none');
      }

      const wpBanner = document.getElementById('hud-waypoint-banner');
      if (K.Map.activeWaypoint) {
        const dist = Math.round(Math.hypot(K.Player.position.x - K.Map.activeWaypoint.x, K.Player.position.z - K.Map.activeWaypoint.z));
        wpBanner.classList.remove('d-none');
        document.getElementById('hud-waypoint-name').textContent = K.Map.activeWaypoint.name;
        document.getElementById('hud-waypoint-dist').textContent = `${dist}m`;
        if (dist < 10 && !K.Missions.activeMission) {
          if (this.activeGig && !(K.World && K.World.isDubai()) && this.activeGig.title === K.Map.activeWaypoint.name) {
            K.Player.addCash(this.activeGig.reward);
            K.AudioFX.cash();
            this.showToast(`Gig Completed! Earned +₹${this.activeGig.reward}`);
            this.activeGig = null;
            this.saveGame();
          } else {
            this.showToast(`Arrived at ${K.Map.activeWaypoint.name}`);
          }
          K.Map.clearWaypoint();
        }
      } else {
        wpBanner.classList.add('d-none');
      }

      const prompt = document.getElementById('interact-prompt');
      const tRide = document.getElementById('t-ride');
      const tTalk = document.getElementById('t-talk');
      if (!K.Player.currentVehicle && !(K.Combat && K.Combat.droneActive) && !(K.Multiplayer && K.Multiplayer.ridingAsPassenger) && !this.photoMode) {
        const nearHero = K.Superheroes ? K.Superheroes.findNearestWorldHero(K.Player.position, 4.6) : null;
        const nearNpc = K.NPCs.findNearest(K.Player.position, 4.4);
        const nearVeh = K.Player.findNearestVehicle(4.4);
        const nearFriendRide = K.Multiplayer && K.Multiplayer.canBoardFriendRide();
        const nearMinaret = !inDxb && Math.hypot(K.Player.position.x - 186, K.Player.position.z - 168) < 16;
        const nearManek = !inDxb && Math.hypot(K.Player.position.x + 44, K.Player.position.z - 196) < 22;
        const nearHosp = !inDxb && Math.hypot(K.Player.position.x + 178, K.Player.position.z + 119) < 12;
        const nearAtalCenter = !inDxb && K.Player.position.x > -436 && K.Player.position.x < -264 && Math.abs(K.Player.position.z - 22) < 9.5 && K.Player.position.y > 0.8;
        const nearElev = K.Zyrac && K.Zyrac.isNearElevator(K.Player.position);
        const nearZyrac = K.Zyrac && K.Zyrac.isNearHQ(K.Player.position);
        const nearSameer = K.SameerTrading && K.SameerTrading.isNearShop(K.Player.position);
        const nearClinic = K.MFClinic && K.MFClinic.isNearClinic(K.Player.position);
        const nearKartRace = K.Kankaria && K.Kankaria.isNearKartStart(K.Player.position);
        const nearAmdGate = !inDxb && Math.hypot(K.Player.position.x - 156, K.Player.position.z + 146) < 15;
        const nearDxbGate = inDxb && Math.hypot(K.Player.position.x - 265, K.Player.position.z + 244) < 22;
        const nearBurjLift = inDxb && ((K.Player.position.y > 115 && Math.hypot(K.Player.position.x - 88, K.Player.position.z - 4) < 16) || Math.hypot(K.Player.position.x - 58, K.Player.position.z - 4) < 16);
        const nearFrameLift = inDxb && ((K.Player.position.y > 75 && Math.abs(K.Player.position.x - 125) < 28 && Math.abs(K.Player.position.z + 345) < 8) || Math.hypot(K.Player.position.x - 125, K.Player.position.z + 333) < 16);
        const nearMotf = inDxb && Math.hypot(K.Player.position.x + 42, K.Player.position.z + 128) < 20;
        const nearZipline = !!(K.DubaiLife && K.DubaiLife.isNearZipline(K.Player.position));
        const nearDesertCamp = !!(K.DubaiLife && K.DubaiLife.isNearDesertCamp(K.Player.position));
        const nearDxbFountain = inDxb && Math.hypot(K.Player.position.x - 34, K.Player.position.z - 34) < 18;
        const nearKarak = inDxb && Math.hypot(K.Player.position.x - 240, K.Player.position.z + 40) < 16;

        const canBoardNow = !!(nearVeh || nearFriendRide);
        const canActNow = !!(nearHero || nearNpc || nearMinaret || nearManek || nearHosp || nearAtalCenter || nearZyrac || nearSameer || nearClinic || nearElev || nearKartRace || nearAmdGate || nearDxbGate || nearBurjLift || nearFrameLift || nearMotf || nearZipline || nearDesertCamp || nearDxbFountain || nearKarak);
        // Context-Aware Buttons: ONLY appear on screen when needed!
        if (tRide) {
          tRide.classList.toggle('d-none', !canBoardNow);
          tRide.classList.toggle('t-highlight', canBoardNow);
        }
        if (tTalk) {
          tTalk.classList.toggle('d-none', !canActNow);
          tTalk.classList.toggle('t-highlight', canActNow);
        }

        const mob = this.touchVisible;
        const setPrompt = (keyLbl, desktopTxt, mobileTxt) => {
          prompt.classList.remove('d-none');
          document.getElementById('interact-key').textContent = mob ? 'TAP' : keyLbl;
          document.getElementById('interact-text').textContent = mob ? (mobileTxt || desktopTxt) : desktopTxt;
        };

        if (nearFriendRide) {
          setPrompt('E', `Ride Passenger with ${K.Multiplayer.remote.name}`, `Ride with ${K.Multiplayer.remote.name}`);
        } else if (nearVeh && nearVeh.isHelicopter) {
          setPrompt('E', 'Fly ZYRAC Air-1 Helicopter (Space: Climb, E mid-air: Skydive!)', 'Fly ZYRAC Air-1 Chopper');
        } else if (nearVeh && nearVeh.isDubaiMetro) {
          setPrompt('E', 'Board & Drive 3-Car Dubai Metro (Red Line Elevated)', 'Drive Dubai Metro');
        } else if (nearVeh && nearVeh.isMetro) {
          setPrompt('E', 'Board & Drive 3-Car Ahmedabad Metro (Blue Line)', 'Drive Blue Line Metro');
        } else if (nearVeh && nearVeh.isAtalExpress) {
          setPrompt('E', 'Board & Drive Atal Express Mini-Train (Kankaria Loop)', 'Drive Atal Express Train');
        } else if (nearVeh && nearVeh.isTrain) {
          setPrompt('E', 'Board & Drive Express Train', 'Drive Express Train');
        } else if (nearAmdGate) {
          setPrompt('T', 'Board Direct Flight to DUBAI (AMD → DXB · ₹350)', 'Fly to Dubai (DXB)');
        } else if (nearDxbGate) {
          setPrompt('T', 'Board Return Flight to KALUPUR (DXB → AMD · FREE)', 'Fly Back to Kalupur');
        } else if (nearBurjLift) {
          setPrompt('T', 'Burj Khalifa High-Speed Lift (Levels 124 / 148 / 154 Summit)', 'Burj Khalifa Lift');
        } else if (nearFrameLift) {
          setPrompt('T', K.Player.position.y > 40 ? 'Dubai Frame Lift Down to Zabeel Park' : 'Ride Dubai Frame Lift to 84m Glass Sky-Bridge!', K.Player.position.y > 40 ? 'Lift to Zabeel Park' : 'Dubai Frame 84m Bridge');
        } else if (nearZipline) {
          setPrompt('T', 'Ride XLine Dubai Marina Zipline (78 km/h · +₹350)', 'Marina Zipline');
        } else if (nearDesertCamp) {
          setPrompt('T', 'Al Qudra Desert Camp · Arabic Qahwa & 6-Ring Dune Rally (+₹650)', 'Desert Safari & Rally');
        } else if (nearMotf) {
          setPrompt('T', 'Museum of the Future · Launch 2071 Holographic Tour', 'Museum 2071 Tour');
        } else if (nearKarak) {
          setPrompt('T', 'Drink Deira Karak Chai & Shawarma (AED 5 / ₹125)', 'Karak Chai & Shawarma');
        } else if (nearDxbFountain) {
          setPrompt('T', 'Launch The Dubai Fountain Musical Show! [I: Burj LEDs]', 'Dubai Fountain Show');
        } else if (nearElev) {
          setPrompt('T', K.Player.position.y > 7 ? 'Elevator Down to ZYRAC Studio Floor' : 'Elevator Up to ZYRAC Rooftop Helipad (Air-1 Chopper!)', K.Player.position.y > 7 ? 'Lift to Studio Floor' : 'Lift to Rooftop Helipad');
        } else if (nearKartRace) {
          setPrompt('T', 'Start Kankaria Go-Kart 3-Lap Time Trial (+₹500)', 'Start Go-Kart Race (+₹500)');
        } else if (nearHero) {
          setPrompt('T', `Meet / Play as ${nearHero.name} (${nearHero.universe})`, `Play as ${nearHero.name}`);
        } else if (nearNpc) {
          setPrompt('T', `Talk to ${nearNpc.name}`, `Talk to ${nearNpc.name}`);
        } else if (nearManek) {
          setPrompt('T', 'Eat Manek Chowk Pav Bhaji & Kulfi (₹40)', 'Eat Pav Bhaji & Kulfi (₹40)');
        } else if (nearHosp) {
          setPrompt('T', 'Civil Hospital Heal & Armor Refill (₹60)', 'Heal & Armor (₹60)');
        } else if (nearMinaret) {
          setPrompt('T', 'Shake Jhulta Minara!', 'Shake Jhulta Minara');
        } else if (nearClinic) {
          setPrompt('T', 'Talk to Doctor & Compounder · MF Clinic Ward', 'MF Clinic · Doctor');
        } else if (nearSameer) {
          setPrompt('T', 'Shop Bakery & Cake Raw Materials at Sameer Trading Co.', 'Shop Sameer Trading');
        } else if (nearZyrac) {
          const wc = K.Zyrac.walkinClient;
          const payout = K.Zyrac.getNextPayout();
          setPrompt('T',
            wc ? `Ship Website for ${wc.name} (+₹${payout} & Unlock GT Liveries!)` : `ZYRAC Studio: Ship Custom Project (+₹${payout})`,
            wc ? `Ship for ${wc.name} (+₹${payout})` : `Ship ZYRAC Project (+₹${payout})`
          );
        } else if (nearAtalCenter) {
          setPrompt('T', 'Launch Atal Bridge Fountain & Kite Show! [I: LEDs]', 'Launch Fountain & Kite Show');
        } else if (nearVeh) {
          setPrompt('E', nearVeh.isTraffic ? `Hijack & Drive ${nearVeh.label}` : `Drive ${nearVeh.label}`, nearVeh.isTraffic ? `Take ${nearVeh.label}` : `Drive ${nearVeh.label}`);
        } else {
          prompt.classList.add('d-none');
        }
      } else {
        prompt.classList.add('d-none');
        if (tRide) { tRide.classList.add('d-none'); tRide.classList.remove('t-highlight'); }
        if (tTalk) { tTalk.classList.add('d-none'); tTalk.classList.remove('t-highlight'); }
      }

      const flyDownBtn = document.getElementById('t-fly-down');
      if (flyDownBtn) {
        flyDownBtn.classList.toggle('d-none', !(K.Superheroes && K.Superheroes.isFlying));
      }
      const currentArea = K.Map.getAreaName(K.Player.position.x, K.Player.position.z);
      this.showAreaBanner(currentArea);
      if (this.streetViewMode) {
        const svRoad = document.getElementById('sv-road-name');
        if (svRoad) svRoad.textContent = `${K.Map.getNearestRoadName(K.Player.position.x, K.Player.position.z)} · ${currentArea}`;
      }
    },

    triggerContextAction() {
      if (K.Player.currentVehicle || (K.Combat && K.Combat.droneActive)) return;
      if (K.World && K.World.isDubai() && K.Dubai) {
        if (Math.hypot(K.Player.position.x - 265, K.Player.position.z + 244) < 22) { K.World.flyTo('ahmedabad'); return; }
        if ((K.Player.position.y > 115 && Math.hypot(K.Player.position.x - 88, K.Player.position.z - 4) < 16) || Math.hypot(K.Player.position.x - 58, K.Player.position.z - 4) < 16) { K.Dubai.openBurjLiftModal(); return; }
        if ((K.Player.position.y > 75 && Math.abs(K.Player.position.x - 125) < 28 && Math.abs(K.Player.position.z + 345) < 8) || Math.hypot(K.Player.position.x - 125, K.Player.position.z + 333) < 16) { K.Dubai.useDubaiFrameLift(); return; }
        if (K.DubaiLife && K.DubaiLife.isNearZipline(K.Player.position)) { K.DubaiLife.startMarinaZipline(); return; }
        if (K.DubaiLife && K.DubaiLife.isNearDesertCamp(K.Player.position)) { K.DubaiLife.startDesertSafariRally(); return; }
        if (Math.hypot(K.Player.position.x + 42, K.Player.position.z + 128) < 20) { K.Dubai.triggerMuseumTour(); return; }
        if (Math.hypot(K.Player.position.x - 240, K.Player.position.z + 40) < 16) { K.Dubai.eatKarakChai(); return; }
        if (Math.hypot(K.Player.position.x - 34, K.Player.position.z - 34) < 18) { K.Dubai.triggerFountainShow(); if (K.DubaiLife) K.DubaiLife.triggerSkyDroneShow(); return; }
        this.showToast('Walk near Burj Khalifa Lift, Dubai Frame, Museum of the Future, Dubai Fountain, or DXB Terminal 3!');
        return;
      }
      if (Math.hypot(K.Player.position.x - 156, K.Player.position.z + 146) < 15 && K.World) {
        K.World.flyTo('dubai'); return;
      }
      const nearHero = K.Superheroes ? K.Superheroes.findNearestWorldHero(K.Player.position, 4.8) : null;
      if (nearHero) { this.openHeroDialogue(nearHero); return; }
      const nearNpc = K.NPCs.findNearest(K.Player.position, 4.6);
      if (nearNpc) { this.openDialogue(nearNpc); return; }
      if (K.Zyrac && K.Zyrac.isNearElevator(K.Player.position)) {
        K.Zyrac.useRooftopElevator(); return;
      }
      if (K.Kankaria && K.Kankaria.isNearKartStart(K.Player.position)) {
        K.Kankaria.startKartTimeTrial(); return;
      }
      if (K.MFClinic && K.MFClinic.isNearClinic(K.Player.position)) {
        K.MFClinic.openClinicModal(); return;
      }
      if (K.SameerTrading && K.SameerTrading.isNearShop(K.Player.position)) {
        K.SameerTrading.openShopModal(); return;
      }
      if (K.Zyrac && K.Zyrac.isNearHQ(K.Player.position)) {
        K.Zyrac.runClientSprint(); return;
      }
      if (Math.hypot(K.Player.position.x + 44, K.Player.position.z - 196) < 22) {
        K.Businesses.eatAtManekChowk(); return;
      }
      if (Math.hypot(K.Player.position.x + 178, K.Player.position.z + 119) < 12) {
        if (K.Player.cash >= 60) {
          K.Player.cash -= 60; K.Combat.heal(100, 100); this.saveGame();
          this.showToast('Civil Hospital Medics patched you up! Full HP & Armor (-₹60)');
        } else this.showToast('Need ₹60 for Civil Hospital Full Medkit & Armor!');
        return;
      }
      if (K.Player.position.x > -436 && K.Player.position.x < -264 && Math.abs(K.Player.position.z - 22) < 10.5 && K.Player.position.y > 0.6) {
        K.Riverfront.triggerFountainAndKiteShow(); return;
      }
      if (Math.hypot(K.Player.position.x - 186, K.Player.position.z - 168) < 16) {
        K.Map.triggerMinaretShake(); return;
      }
      this.showToast('Walk near a Local, Manek Chowk Stall, Civil Hospital, or Jhulta Minara!');
    },

    handleBoardOrExitKey() {
      if (K.Combat && K.Combat.droneActive) { K.Combat.toggleDrone(false); return; }
      if (K.Multiplayer && K.Multiplayer.ridingAsPassenger) { K.Multiplayer.exitPassenger(); return; }
      if (!K.Player.currentVehicle && K.Multiplayer && K.Multiplayer.canBoardFriendRide()) {
        K.Multiplayer.togglePassenger(); return;
      }
      const res = K.Player.toggleVehicle();
      if (res && res.action === 'enter') this.showToast(`Driving ${res.vehicle.label}`);
      else if (!res) this.showToast('Move closer to a Vehicle, Platform 1 Train, or Friend’s Ride!');
    },

    bindDOMEvents(scene) {
      document.getElementById('btn-save-profile').addEventListener('click', () => {
        const homeChanged = document.getElementById('input-home').value !== this.profile.home;
        const modeChanged = document.getElementById('input-model-mode').value !== this.profile.modelMode;
        this.profile = {
          ...this.profile,
          name: document.getElementById('input-name').value.trim() || 'Faiz',
          nick: document.getElementById('input-nick').value.trim() || '@faiz',
          home: document.getElementById('input-home').value,
          modelMode: document.getElementById('input-model-mode').value,
          bio: document.getElementById('input-bio').value.trim(),
          skin: document.getElementById('input-skin').value,
          shirt: document.getElementById('input-shirt').value,
          pants: document.getElementById('input-pants').value,
          isFirstTime: false
        };
        if (modeChanged) K.Player.setModelMode(this.profile.modelMode, this.profile);
        else K.Player.buildAvatar(this.profile);
        if (K.Businesses) K.Businesses.syncOwned3DMarkers();
        if (homeChanged) {
          const sp = K.SPAWN_POINTS[this.profile.home] || K.SPAWN_POINTS['Kalupur Tower'];
          const goHome = () => {
            K.Player.teleport(sp.x, sp.z);
          };
          if (K.World && K.World.ensureCity) K.World.ensureCity('ahmedabad', goHome);
          else goHome();
        }
        this.syncProfileHUD(this.profile);
        this.saveGame();
        if (this.profileModal) this.profileModal.hide();
        this.showToast(`Profile saved for ${this.profile.name}`);
      });

      const handleGLB = (e) => {
        const f = e.target.files[0];
        if (f) K.Player.loadPlayerGLB(URL.createObjectURL(f), f.name);
        this.toggleMobileDrawer(false);
      };
      document.getElementById('quick-glb-input').addEventListener('change', handleGLB);
      document.getElementById('mobile-glb-input').addEventListener('change', handleGLB);

      document.getElementById('btn-time-toggle').addEventListener('click', () => K.Main.cycleTimeMode());
      document.getElementById('btn-weather-toggle').addEventListener('click', () => K.Weather.cycle());
      document.getElementById('btn-flood-toggle').addEventListener('click', () => K.Flood.cyclePreset());
      document.getElementById('pill-summon-jetski').addEventListener('click', () => K.Flood.summonWatercraft('Jet Ski'));
      document.getElementById('pill-summon-boat').addEventListener('click', () => K.Flood.summonWatercraft('Speedboat'));
      document.getElementById('m-btn-jetski').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        K.Flood.summonWatercraft('Jet Ski');
      });
      document.getElementById('m-btn-boat').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        K.Flood.summonWatercraft('Speedboat');
      });
      document.getElementById('m-btn-boat-race').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        K.Flood.startBoatRace();
      });
      const flSlider = document.getElementById('flood-depth-slider');
      if (flSlider) {
        flSlider.addEventListener('input', (e) => K.Flood.setTargetDepth(parseFloat(e.target.value), true));
        flSlider.addEventListener('change', (e) => K.Flood.setTargetDepth(parseFloat(e.target.value), false));
      }
      document.getElementById('flood-pre-0').addEventListener('click', () => K.Flood.setTargetDepth(0.0));
      document.getElementById('flood-pre-1').addEventListener('click', () => K.Flood.setTargetDepth(1.0));
      document.getElementById('flood-pre-2').addEventListener('click', () => K.Flood.setTargetDepth(2.0));
      document.getElementById('flood-pre-3').addEventListener('click', () => K.Flood.setTargetDepth(3.0));
      document.getElementById('phone-summon-jetski').addEventListener('click', () => { K.Flood.summonWatercraft('Jet Ski'); this.togglePhone(false); });
      document.getElementById('phone-summon-boat').addEventListener('click', () => { K.Flood.summonWatercraft('Speedboat'); this.togglePhone(false); });
      document.getElementById('phone-start-boat-race').addEventListener('click', () => { K.Flood.startBoatRace(); this.togglePhone(false); });
      document.getElementById('phone-tp-atal').addEventListener('click', () => {
        this.togglePhone(false);
        const goAtal = () => {
          K.Player.teleport(-252, 22);
          this.showToast('Arrived at Atal Foot Overbridge — Sabarmati Riverfront!');
        };
        if (K.World && K.World.ensureCity) K.World.ensureCity('ahmedabad', goAtal);
        else goAtal();
      });
      document.getElementById('phone-atal-led').addEventListener('click', () => {
        if (K.World && K.World.isDubai() && K.Dubai) K.Dubai.cycleBurjLED();
        else K.Riverfront.cycleLEDMode();
      });
      document.getElementById('phone-tp-zyrac').addEventListener('click', () => {
        this.togglePhone(false);
        const goHQ = () => {
          K.Player.teleport(14, -36);
          this.showToast('Arrived at ZYRAC Software Studio & AI Lab (by Faiz)!');
        };
        if (K.World && K.World.ensureCity) K.World.ensureCity('ahmedabad', goHQ);
        else goHQ();
      });
      document.getElementById('phone-spawn-zyrac-gt').addEventListener('click', () => {
        if (K.Zyrac) K.Zyrac.summonZyracCar();
        this.togglePhone(false);
      });
      document.getElementById('phone-zyrac-slide').addEventListener('click', () => {
        if (K.Zyrac) { K.Zyrac.cycleBillboardSlide(); this.showToast('Switched all ZYRAC Ahmedabad LED Billboards!'); }
      });
      document.getElementById('m-btn-zyrac-hq').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        const goHQ = () => {
          K.Player.teleport(14, -36);
          this.showToast('Arrived at ZYRAC Software Studio HQ (by Faiz)!');
        };
        if (K.World && K.World.ensureCity) K.World.ensureCity('ahmedabad', goHQ);
        else goHQ();
      });
      document.getElementById('m-btn-zyrac-gt').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        if (K.Zyrac) K.Zyrac.summonZyracCar();
      });
      document.getElementById('phone-atal-fountain').addEventListener('click', () => {
        this.togglePhone(false);
        if (K.World && K.World.isDubai() && K.Dubai) K.Dubai.triggerFountainShow();
        else K.Riverfront.triggerFountainAndKiteShow();
      });
      document.getElementById('m-btn-atal-led').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        if (K.World && K.World.isDubai() && K.Dubai) K.Dubai.cycleBurjLED();
        else K.Riverfront.cycleLEDMode();
      });
      document.getElementById('m-btn-atal-fountain').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        if (K.World && K.World.isDubai() && K.Dubai) K.Dubai.triggerFountainShow();
        else K.Riverfront.triggerFountainAndKiteShow();
      });
      document.querySelectorAll('[data-spawn-veh]').forEach((btn) => {
        btn.addEventListener('click', () => {
          K.Player.spawnAnyVehicle(btn.getAttribute('data-spawn-veh'));
          this.togglePhone(false);
        });
      });
      document.getElementById('btn-open-map').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        this.renderFullMap(); if (this.mapModal) this.mapModal.show();
      });
      document.getElementById('btn-open-phone').addEventListener('click', () => this.togglePhone());
      document.getElementById('btn-close-phone').addEventListener('click', () => this.togglePhone(false));
      document.getElementById('btn-street-view').addEventListener('click', () => this.toggleStreetView());
      document.getElementById('sv-exit-btn').addEventListener('click', () => this.toggleStreetView(false));
      document.getElementById('sv-zoom-in').addEventListener('click', () => K.StreetView && K.StreetView.adjustZoom(0.35));
      document.getElementById('sv-zoom-out').addEventListener('click', () => K.StreetView && K.StreetView.adjustZoom(-0.35));
      document.getElementById('sv-prev-spot').addEventListener('click', () => K.StreetView && K.StreetView.jumpPanorama(-1));
      document.getElementById('sv-next-spot').addEventListener('click', () => K.StreetView && K.StreetView.jumpPanorama(1));
      document.getElementById('btn-photo-mode').addEventListener('click', () => this.togglePhotoMode(true));
      document.getElementById('btn-exit-photo').addEventListener('click', () => this.togglePhotoMode(false));
      document.getElementById('btn-snap-photo').addEventListener('click', () => K.Main.downloadSnapshot());
      document.getElementById('btn-open-profile').addEventListener('click', () => { if (this.profileModal) this.profileModal.show(); });
      document.getElementById('phone-edit-profile-btn').addEventListener('click', () => { this.togglePhone(false); if (this.profileModal) this.profileModal.show(); });
      document.getElementById('btn-toggle-help').addEventListener('click', () => document.getElementById('controls-popover').classList.toggle('d-none'));
      document.getElementById('btn-toggle-touch').addEventListener('click', () => this.setTouchVisible(!this.touchVisible));
      document.getElementById('btn-clear-gps').addEventListener('click', () => K.Map.clearWaypoint());
      document.getElementById('btn-abort-mission').addEventListener('click', () => K.Missions.abortMission());
      document.getElementById('btn-exit-drone').addEventListener('click', () => K.Combat.toggleDrone(false));

      // Gadgets Bar (Desktop & Mobile More Drawer)
      document.getElementById('gadget-fists-btn').addEventListener('click', () => K.Combat.setGadget('fists'));
      document.getElementById('gadget-bat-btn').addEventListener('click', () => K.Combat.setGadget('bat'));
      const gGun = document.getElementById('gadget-gun-btn');
      if (gGun) gGun.addEventListener('click', () => { if (K.Weapons) K.Weapons.cycleWeapon(); });
      const gRld = document.getElementById('gadget-reload-btn');
      if (gRld) gRld.addEventListener('click', () => { if (K.Weapons) K.Weapons.startReload(); });
      document.getElementById('gadget-cracker-btn').addEventListener('click', () => K.Combat.throwFirecracker());
      document.getElementById('gadget-drone-btn').addEventListener('click', () => K.Combat.toggleDrone());
      // Superheroes Buttons & Phone Roster Filters
      document.getElementById('gadget-hero-switch-btn').addEventListener('click', () => K.Superheroes.cycleHero());
      document.getElementById('gadget-hero-power-btn').addEventListener('click', () => K.Superheroes.useSuperpower());
      document.getElementById('m-btn-hero-switch').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        K.Superheroes.cycleHero();
      });
      document.getElementById('m-btn-hero-power').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        K.Superheroes.useSuperpower();
      });
      document.getElementById('btn-hero-reset-faiz').addEventListener('click', () => {
        K.Superheroes.equipHero(null);
        this.refreshPhoneHeroes();
      });
      document.getElementById('gadget-anime-transform-btn').addEventListener('click', () => K.Anime.triggerTransform());
      document.getElementById('m-btn-anime-transform').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        K.Anime.triggerTransform();
      });
      const setHFilter = (f) => {
        this.heroFilter = f;
        ['all', 'f1', 'anime', 'marvel', 'dc'].forEach((k) => {
          const b = document.getElementById(`hero-filter-${k}`);
          if (b) b.className = `btn px-1 ${(f.toLowerCase() === k) ? 'btn-sandstone' : 'btn-subtle'}`;
        });
        this.refreshPhoneHeroes();
      };
      document.getElementById('hero-filter-all').addEventListener('click', () => setHFilter('All'));
      const f1FilterBtn = document.getElementById('hero-filter-f1');
      if (f1FilterBtn) f1FilterBtn.addEventListener('click', () => setHFilter('F1'));
      document.getElementById('hero-filter-anime').addEventListener('click', () => setHFilter('Anime'));
      document.getElementById('hero-filter-marvel').addEventListener('click', () => setHFilter('Marvel'));
      document.getElementById('hero-filter-dc').addEventListener('click', () => setHFilter('DC'));


      const moreMenu = document.getElementById('mobile-more-menu');
      document.getElementById('btn-mobile-more').addEventListener('click', () => this.toggleMobileDrawer());
      const closeMoreBtn = document.getElementById('btn-close-mobile-menu');
      if (closeMoreBtn) closeMoreBtn.addEventListener('click', () => this.toggleMobileDrawer(false));
      const sheetBd = document.getElementById('mobile-sheet-backdrop');
      if (sheetBd) {
        sheetBd.addEventListener('click', () => {
          this.toggleMobileDrawer(false);
          if (this.phoneOpen) this.togglePhone(false);
        });
      }
      const toggleFullscreen = () => {
        const docEl = document.documentElement;
        const inFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
        if (!inFs) {
          const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
          if (req) {
            Promise.resolve(req.call(docEl)).catch(() => {
              this.showToast('Tip: Add to Home Screen on iOS for full edge-to-edge mode!');
            });
          } else {
            this.showToast('Tip: Tap Share → Add to Home Screen for full edge-to-edge mode!');
          }
        } else {
          const ex = document.exitFullscreen || document.webkitExitFullscreen;
          if (ex) Promise.resolve(ex.call(document)).catch(() => {});
        }
      };
      const fsBtn = document.getElementById('btn-mobile-fullscreen');
      const fsIcon = document.getElementById('mobile-fs-icon');
      const mFsBtn = document.getElementById('m-btn-fullscreen');
      if (mFsBtn) mFsBtn.addEventListener('click', () => { this.toggleMobileDrawer(false); toggleFullscreen(); });
      if (fsBtn) {
        fsBtn.addEventListener('click', toggleFullscreen);
        const syncFs = () => {
          const inFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
          if (fsIcon) fsIcon.className = inFs ? 'bi bi-fullscreen-exit text-info' : 'bi bi-fullscreen';
          fsBtn.classList.toggle('active', inFs);
        };
        document.addEventListener('fullscreenchange', syncFs);
        document.addEventListener('webkitfullscreenchange', syncFs);
      }
      document.getElementById('m-btn-drone').addEventListener('click', () => { this.toggleMobileDrawer(false); K.Combat.toggleDrone(); });
      document.getElementById('m-btn-cracker').addEventListener('click', () => { this.toggleMobileDrawer(false); K.Combat.throwFirecracker(); });
      document.getElementById('m-btn-bat').addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        K.Combat.setGadget(K.Combat.activeGadget === 'bat' ? 'fists' : 'bat');
      });
      document.getElementById('m-btn-sv').addEventListener('click', () => { this.toggleMobileDrawer(false); this.toggleStreetView(); });
      document.getElementById('m-btn-photo').addEventListener('click', () => { this.toggleMobileDrawer(false); this.togglePhotoMode(true); });
      document.getElementById('m-btn-profile').addEventListener('click', () => { this.toggleMobileDrawer(false); if (this.profileModal) this.profileModal.show(); });
      document.getElementById('m-btn-touch').addEventListener('click', () => { this.toggleMobileDrawer(false); this.setTouchVisible(!this.touchVisible); });
      const muteBtn = document.getElementById('btn-mute-toggle');
      if (muteBtn) muteBtn.addEventListener('click', () => K.AudioFX && K.AudioFX.toggleMute());
      const mMuteBtn = document.getElementById('m-btn-mute');
      if (mMuteBtn) mMuteBtn.addEventListener('click', () => K.AudioFX && K.AudioFX.toggleMute());

      // Safe 2-Tap Reset Save Progress (Mobile & WebView Friendly — No Blocked Native Prompts!)
      const resetBtn = document.getElementById('phone-reset-save-btn');
      if (resetBtn) {
        let resetArmed = false;
        let resetTimer = null;
        resetBtn.addEventListener('click', () => {
          if (!resetArmed) {
            resetArmed = true;
            resetBtn.className = 'btn btn-sm btn-danger w-100 py-1 fw-bold';
            resetBtn.innerHTML = '<i class="bi bi-exclamation-triangle-fill me-1"></i>Tap Again to Confirm Reset';
            this.showToast('Tap Reset Progress again within 5 seconds to erase saved data!');
            clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
              resetArmed = false;
              resetBtn.className = 'btn btn-sm btn-outline-danger w-100 py-1';
              resetBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i>Reset Progress';
            }, 5000);
          } else {
            clearTimeout(resetTimer);
            this.profile = null;
            try {
              localStorage.removeItem(K.STORAGE_KEY);
              if (K.LEGACY_STORAGE_KEY) localStorage.removeItem(K.LEGACY_STORAGE_KEY);
              localStorage.removeItem('kalupur_mobile_hint_seen_v16');
            } catch (_) {}
            window.location.reload();
          }
        });
      }

      document.getElementById('m-btn-radio').addEventListener('click', () => {
        const on = K.AudioFX.toggleRadio();
        document.getElementById('m-radio-label').textContent = on ? 'Radio On' : 'Radio';
        document.getElementById('radio-label').textContent = on ? 'Radio On' : 'Radio Off';
        this.showToast(on ? 'Amdavad Street Radio ON' : 'Radio OFF');
        this.toggleMobileDrawer(false);
      });

      // Empire Safe Collection
      document.getElementById('btn-collect-vault').addEventListener('click', () => {
        K.Businesses.collectVault();
        this.refreshPhoneEmpire();
        document.getElementById('phone-cash-val').textContent = `₹${K.Player.cash}`;
      });

      // Co-op PeerJS & Offline LAN Buttons
      document.getElementById('btn-coop-host').addEventListener('click', () => K.Multiplayer.hostRoom());
      document.getElementById('btn-coop-join').addEventListener('click', () => K.Multiplayer.joinRoom(document.getElementById('input-coop-code').value));
      document.getElementById('btn-copy-code').addEventListener('click', () => {
        if (navigator.clipboard && K.Multiplayer.roomCode) {
          navigator.clipboard.writeText(K.Multiplayer.roomCode).catch(() => {});
          this.showToast(`Copied Room Code: ${K.Multiplayer.roomCode}`);
        }
      });
      document.getElementById('btn-coop-passenger').addEventListener('click', () => { K.Multiplayer.togglePassenger(); this.togglePhone(false); });
      document.getElementById('btn-coop-tp').addEventListener('click', () => { K.Multiplayer.teleportToFriend(); this.togglePhone(false); });
      document.getElementById('btn-coop-race-ping').addEventListener('click', () => { K.Multiplayer.sendRacePing(); this.togglePhone(false); });
      document.getElementById('btn-coop-chase').addEventListener('click', () => { K.Multiplayer.launchCoopChase(); this.togglePhone(false); });
      document.getElementById('btn-coop-disconnect').addEventListener('click', () => K.Multiplayer.disconnect());
      document.getElementById('btn-lan-offer').addEventListener('click', () => K.Multiplayer.createOfflineOffer());
      document.getElementById('btn-lan-apply').addEventListener('click', () => K.Multiplayer.applyOfflineSDP(document.getElementById('lan-sdp-box').value));

      // v21 Kalupur <-> Dubai Travel & Flight Controls
      const toggleFlightCity = () => {
        if (!K.World) return;
        K.World.flyTo(K.World.isDubai() ? 'ahmedabad' : 'dubai');
      };
      const flyTop = document.getElementById('btn-fly-city');
      if (flyTop) flyTop.addEventListener('click', toggleFlightCity);
      const flyMob = document.getElementById('m-btn-fly-city');
      if (flyMob) flyMob.addEventListener('click', () => { this.toggleMobileDrawer(false); toggleFlightCity(); });
      const flyPhoneBtn = document.getElementById('phone-fly-action-btn');
      if (flyPhoneBtn) flyPhoneBtn.addEventListener('click', toggleFlightCity);
      const skipFlBtn = document.getElementById('btn-skip-flight');
      if (skipFlBtn) skipFlBtn.addEventListener('click', () => K.World && K.World.skipFlight());
      const chkShip = document.getElementById('chk-ship-rixa');
      if (chkShip) {
        chkShip.addEventListener('change', () => {
          if (K.World) K.World.shipRixaChecked = chkShip.checked;
        });
      }
      const pSky = document.getElementById('phone-dxb-skylift');
      if (pSky) pSky.addEventListener('click', () => { if (K.Dubai) K.Dubai.useBurjSkyLift(); this.togglePhone(false); });
      const pDxbLed = document.getElementById('phone-dxb-led');
      if (pDxbLed) pDxbLed.addEventListener('click', () => { if (K.Dubai) K.Dubai.cycleBurjLED(); });
      const pDxbFnt = document.getElementById('phone-dxb-fountain');
      if (pDxbFnt) pDxbFnt.addEventListener('click', () => { if (K.Dubai) K.Dubai.triggerFountainShow(); this.togglePhone(false); });
      document.querySelectorAll('[data-dxb-tp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const spot = K.DUBAI_SPAWN_POINTS && K.DUBAI_SPAWN_POINTS[btn.getAttribute('data-dxb-tp')];
          if (spot) {
            K.Player.teleport(spot.x, spot.z);
            this.showToast(`Arrived at ${btn.getAttribute('data-dxb-tp')}, Dubai!`);
            this.togglePhone(false);
          }
        });
      });

      // v13 Thermal-Safe Graphics & Performance Controls (No-Heat Mobile Mode!)
      const pTop = document.getElementById('btn-perf-toggle');
      if (pTop) pTop.addEventListener('click', () => K.Perf && K.Perf.cycleMode());
      const pMob = document.getElementById('m-btn-perf');
      if (pMob) pMob.addEventListener('click', () => K.Perf && K.Perf.cycleMode());
      ['cool', 'balanced', 'ultra'].forEach((pm) => {
        const pb = document.getElementById(`phone-perf-${pm}`);
        if (pb) pb.addEventListener('click', () => K.Perf && K.Perf.setMode(pm));
      });
      if (K.Perf) K.Perf.syncUI();

      // v12 Quick Bindings: ZYRAC Helicopter, Rooftop Helipad, GT Liveries, Underground Metro & Kankaria Lake!
      const goHelipad = () => {
        this.toggleMobileDrawer(false);
        if (this.phoneOpen) this.togglePhone(false);
        if (this.zyracModal) this.zyracModal.hide();
        if (K.World && K.World.isDubai()) {
          if (K.Player.currentVehicle) K.Player.toggleVehicle();
          K.Player.teleport(268, -214);
          this.showToast('Arrived at DXB VIP Helipad! Press E / RIDE to fly ZYRAC Air-1 Chopper!');
          return;
        }
        if (K.Player.currentVehicle) K.Player.toggleVehicle();
        K.Player.position.set(28.5, 14.48, -36.5);
        K.Player.vel.set(0, 0, 0);
        if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);
        this.showToast('Arrived at ZYRAC HQ Rooftop Helipad! Press E / RIDE to fly ZYRAC Air-1 Chopper!');
      };
      const zmHeli = document.getElementById('zm-summon-heli');
      if (zmHeli) zmHeli.addEventListener('click', () => { if (K.Aviation) K.Aviation.summonHelicopter(); if (this.zyracModal) this.zyracModal.hide(); });
      const zmPad = document.getElementById('zm-go-helipad');
      if (zmPad) zmPad.addEventListener('click', goHelipad);
      const zmLiv = document.getElementById('zm-cycle-livery');
      if (zmLiv) zmLiv.addEventListener('click', () => { if (K.Zyrac) K.Zyrac.cycleCarLivery(); });

      const mHeli = document.getElementById('m-btn-zyrac-heli');
      if (mHeli) mHeli.addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        if (K.Aviation) K.Aviation.summonHelicopter();
      });
      const mMetro = document.getElementById('m-btn-metro');
      if (mMetro) mMetro.addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        if (K.World && K.World.isDubai()) {
          K.Player.teleport(-8, 0);
          this.showToast('Arrived at Dubai Metro Red Line (Burj Khalifa Station)! Board [E]!');
          return;
        }
        if (K.Metro) K.Metro.teleportToStation('kalupur');
      });
      const mKank = document.getElementById('m-btn-kankaria');
      if (mKank) mKank.addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        const goKank = () => {
          K.Player.teleport(170, 312);
          this.showToast('Arrived at Kankaria Lakefront, Naginawadi & Atal Express!');
        };
        if (K.World && K.World.ensureCity) K.World.ensureCity('ahmedabad', goKank);
        else goKank();
      });
      const pHeli = document.getElementById('phone-spawn-zyrac-heli');
      if (pHeli) pHeli.addEventListener('click', () => { if (K.Aviation) K.Aviation.summonHelicopter(); this.togglePhone(false); });
      const pMetro = document.getElementById('phone-tp-metro');
      if (pMetro) pMetro.addEventListener('click', () => {
        this.togglePhone(false);
        if (K.World && K.World.isDubai()) {
          K.Player.teleport(-8, 0);
          this.showToast('Arrived at Dubai Metro Red Line! Board [E]!');
          return;
        }
        if (K.Metro) K.Metro.teleportToStation('kalupur');
      });
      const pKank = document.getElementById('phone-tp-kankaria');
      if (pKank) pKank.addEventListener('click', () => {
        this.togglePhone(false);
        const goKank = () => {
          K.Player.teleport(170, 312);
          this.showToast('Arrived at Kankaria Lakefront!');
        };
        if (K.World && K.World.ensureCity) K.World.ensureCity('ahmedabad', goKank);
        else goKank();
      });

      const tChute = document.getElementById('t-chute-btn');
      if (tChute) {
        tChute.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          if (K.Aviation) K.Aviation.deployParachute();
        });
      }

      // v11 Enhanced Controls, ZYRAC Showcase Modal & Clickable Radar Minimap
      const openZyracShowcase = () => {
        this.toggleMobileDrawer(false);
        if (this.phoneOpen) this.togglePhone(false);
        if (K.Zyrac) K.Zyrac.syncStudioModalUI();
        if (this.zyracModal) this.zyracModal.show();
      };
      const zPill = document.getElementById('zyrac-brand-pill');
      if (zPill) zPill.addEventListener('click', openZyracShowcase);
      const dxbDroneBtn = document.getElementById('phone-dxb-droneshow');
      if (dxbDroneBtn) dxbDroneBtn.addEventListener('click', () => { this.togglePhone(false); if (K.DubaiLife) K.DubaiLife.triggerSkyDroneShow(); });
      const burjGo0 = document.getElementById('burj-go-ground');
      if (burjGo0) burjGo0.addEventListener('click', () => { if (K.Dubai) K.Dubai.goToBurjFloor(0); });
      const burjGo124 = document.getElementById('burj-go-124');
      if (burjGo124) burjGo124.addEventListener('click', () => { if (K.Dubai) K.Dubai.goToBurjFloor(124); });
      const burjGo148 = document.getElementById('burj-go-148');
      if (burjGo148) burjGo148.addEventListener('click', () => { if (K.Dubai) K.Dubai.goToBurjFloor(148); });
      const burjGo154 = document.getElementById('burj-go-154');
      if (burjGo154) burjGo154.addEventListener('click', () => { if (K.Dubai) K.Dubai.goToBurjFloor(154); });
      const mfcDocTalk = document.getElementById('mfc-talk-doc');
      if (mfcDocTalk) mfcDocTalk.addEventListener('click', () => { if (K.MFClinic) K.MFClinic.talkToDoctor(); });
      const mfcCompTalk = document.getElementById('mfc-talk-comp');
      if (mfcCompTalk) mfcCompTalk.addEventListener('click', () => { if (K.MFClinic) K.MFClinic.talkToCompounder(); });
      const mfcHealFull = document.getElementById('mfc-heal-full');
      if (mfcHealFull) mfcHealFull.addEventListener('click', () => { if (K.MFClinic) K.MFClinic.healPlayerFull(); });
      const mfcHealQuick = document.getElementById('mfc-heal-quick');
      if (mfcHealQuick) mfcHealQuick.addEventListener('click', () => { if (K.MFClinic) K.MFClinic.healPlayerQuick(); });
      const mfcAmbBtn = document.getElementById('mfc-dispatch-amb');
      if (mfcAmbBtn) mfcAmbBtn.addEventListener('click', () => { if (K.MFClinic) { K.MFClinic.dispatchAmbulance(true); K.MFClinic.renderClinicModal(); } });
      const samDelBtn = document.getElementById('sameer-deliver-btn');
      if (samDelBtn) samDelBtn.addEventListener('click', () => { if (K.SameerTrading) K.SameerTrading.startBakeryDelivery(); });
      const mZBrand = document.getElementById('m-btn-zyrac-brand');
      if (mZBrand) mZBrand.addEventListener('click', openZyracShowcase);
      const openLegalNotice = () => {
        this.toggleMobileDrawer(false);
        if (this.phoneOpen) this.togglePhone(false);
        if (this.zyracModal) this.zyracModal.hide();
        if (this.legalModal) this.legalModal.show();
      };
      ['btn-open-legal-pre', 'btn-open-legal-phone', 'btn-open-legal-zyrac', 'm-btn-legal'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', openLegalNotice);
      });
      const pZModal = document.getElementById('btn-phone-zyrac-modal');
      if (pZModal) pZModal.addEventListener('click', openZyracShowcase);

      const zmGoHq = document.getElementById('zm-go-hq');
      if (zmGoHq) zmGoHq.addEventListener('click', () => {
        if (this.zyracModal) this.zyracModal.hide();
        const goHQ = () => {
          K.Player.teleport(14, -36);
          this.showToast('Arrived at ZYRAC Software Studio HQ (by Faiz)!');
        };
        if (K.World && K.World.ensureCity) K.World.ensureCity('ahmedabad', goHQ);
        else goHQ();
      });
      const zmSpawnGt = document.getElementById('zm-spawn-gt');
      if (zmSpawnGt) zmSpawnGt.addEventListener('click', () => {
        if (K.Zyrac) K.Zyrac.summonZyracCar();
        if (this.zyracModal) this.zyracModal.hide();
      });
      const zmCycleAds = document.getElementById('zm-cycle-ads');
      if (zmCycleAds) zmCycleAds.addEventListener('click', () => {
        if (K.Zyrac) { K.Zyrac.cycleBillboardSlide(); this.showToast('Switched all ZYRAC Billboards, Sky-Blimp & River Yacht!'); }
      });
      const zmVip = document.getElementById('zm-vip-cheat');
      if (zmVip) zmVip.addEventListener('click', () => {
        if (K.Cheats) K.Cheats.applyCode('ZYRACFREE');
        if (this.zyracModal) this.zyracModal.hide();
      });

      const mTime = document.getElementById('m-btn-time');
      if (mTime) mTime.addEventListener('click', () => { K.Main.cycleTimeMode(); });
      const mWeather = document.getElementById('m-btn-weather');
      if (mWeather) mWeather.addEventListener('click', () => { K.Weather.cycle(); });
      const mFlood = document.getElementById('m-btn-flood');
      if (mFlood) mFlood.addEventListener('click', () => { K.Flood.cyclePreset(); });
      const mCheatBar = document.getElementById('m-btn-cheat-bar');
      if (mCheatBar) mCheatBar.addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        if (K.Cheats) K.Cheats.toggleCheatPrompt(true);
      });

      // Tap Radar Minimap to open Full Interactive Map anytime!
      const radarEl = document.querySelector('#hud-bottom-left .radar-frame');
      if (radarEl) {
        radarEl.style.cursor = 'pointer';
        radarEl.title = 'Tap to open Full Map [M]';
        radarEl.addEventListener('click', () => {
          this.toggleMobileDrawer(false);
          this.renderFullMap();
          if (this.mapModal) this.mapModal.show();
        });
      }

      // Auto-close Mobile Drawer & Controls Popover when tapping outside on 3D canvas
      const gameDom = document.getElementById('game-container');
      if (gameDom) {
        gameDom.addEventListener('pointerdown', () => {
          if (this.mobileMenuOpen) this.toggleMobileDrawer(false);
          const cp = document.getElementById('controls-popover');
          if (cp && !cp.classList.contains('d-none')) cp.classList.add('d-none');
        });
      }

      // Cheat Code System Bindings (Toolbar, Wanted Pill, Busted Screen, Quick Bar, Phone & Mobile Drawer)
      const npBtn = document.getElementById('btn-nopolice-toggle');
      if (npBtn) npBtn.addEventListener('click', () => K.Cheats.setNeverWanted(!K.Cheats.neverWanted));
      const wFreeBtn = document.getElementById('btn-wanted-escape');
      if (wFreeBtn) wFreeBtn.addEventListener('click', () => K.Cheats.clearPoliceNow());
      const bFreeBtn = document.getElementById('btn-busted-nopolice');
      if (bFreeBtn) bFreeBtn.addEventListener('click', () => K.Cheats.setNeverWanted(true));
      const mNpBtn = document.getElementById('m-btn-nopolice');
      if (mNpBtn) mNpBtn.addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        K.Cheats.setNeverWanted(!K.Cheats.neverWanted);
      });
      const mFreeBtn = document.getElementById('m-btn-clear-police');
      if (mFreeBtn) mFreeBtn.addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        K.Cheats.clearPoliceNow();
      });

      const quickCheatForm = document.getElementById('quick-cheat-form');
      const quickCheatInp = document.getElementById('quick-cheat-input');
      if (quickCheatForm && quickCheatInp) {
        quickCheatForm.addEventListener('submit', (e) => {
          e.preventDefault();
          K.Cheats.applyCode(quickCheatInp.value);
          K.Cheats.toggleCheatPrompt(false);
        });
        quickCheatInp.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') K.Cheats.toggleCheatPrompt(false);
        });
      }
      const qClose = document.getElementById('btn-close-cheat-bar');
      if (qClose) qClose.addEventListener('click', () => K.Cheats.toggleCheatPrompt(false));
      const openCheatBarBtn = document.getElementById('btn-open-cheat-bar');
      if (openCheatBarBtn) openCheatBarBtn.addEventListener('click', () => K.Cheats.toggleCheatPrompt());

      // Phone Cheats Tab Form & 1-Tap Buttons
      const phoneCheatForm = document.getElementById('phone-cheat-form');
      const phoneCheatInp = document.getElementById('phone-cheat-input');
      if (phoneCheatForm && phoneCheatInp) {
        phoneCheatForm.addEventListener('submit', (e) => {
          e.preventDefault();
          if (K.Cheats.applyCode(phoneCheatInp.value)) {
            phoneCheatInp.value = '';
          }
        });
      }
      document.getElementById('cheat-btn-aezakmi').addEventListener('click', () => K.Cheats.applyCode('AEZAKMI'));
      document.getElementById('cheat-btn-leavemealone').addEventListener('click', () => { K.Cheats.applyCode('LEAVEMEALONE'); this.togglePhone(false); });
      document.getElementById('cheat-btn-zyracfree').addEventListener('click', () => { K.Cheats.applyCode('ZYRACFREE'); this.togglePhone(false); });
      document.getElementById('cheat-btn-hesoyam').addEventListener('click', () => K.Cheats.applyCode('HESOYAM'));
      document.getElementById('cheat-btn-baguvix').addEventListener('click', () => K.Cheats.applyCode('BAGUVIX'));

      // Busted & Wasted Respawn (Dynamic Different Location Every Time!)
      document.getElementById('btn-busted-continue').addEventListener('click', () => {
        document.getElementById('busted-overlay').classList.add('d-none');
        const sp = (K.PoliceSystem && K.PoliceSystem.pendingRespawnSpot)
          || (K.PoliceSystem && K.PoliceSystem.pickNextRespawnSpot())
          || K.SPAWN_POINTS['ZYRAC Software HQ'];
        K.PoliceSystem.pendingRespawnSpot = null;
        K.Player.teleport(sp.x, sp.z);
        this.showToast(`Released by KTR Rixa Patrol at ${sp.name}!`);
        this.saveGame();
      });
      document.getElementById('btn-wasted-continue').addEventListener('click', () => K.Combat.respawnAtHospital());

      // Phone Gear: Armor Vest & Medkit
      document.getElementById('phone-buy-armor-btn').addEventListener('click', () => {
        if (K.Player.cash >= 150) {
          K.Player.cash -= 150; K.Combat.heal(0, 100); this.saveGame();
          document.getElementById('phone-cash-val').textContent = `₹${K.Player.cash}`;
          this.showToast('Equipped Kevlar Armor Vest! (+100 Armor, -₹150)');
        } else this.showToast('Need ₹150 for Kevlar Armor Vest!');
      });
      document.getElementById('phone-buy-med-btn').addEventListener('click', () => {
        if (K.Player.cash >= 60) {
          K.Player.cash -= 60; K.Combat.heal(100, 0); this.saveGame();
          document.getElementById('phone-cash-val').textContent = `₹${K.Player.cash}`;
          this.showToast('Used First-Aid Medkit! (+100 HP, -₹60)');
        } else this.showToast('Need ₹60 for Medkit — or eat Pav Bhaji at Manek Chowk for ₹40!');
      });

      document.getElementById('phone-clear-wanted-btn').addEventListener('click', () => {
        if (K.Player.cash >= 100) {
          K.Player.cash -= 100; K.PoliceSystem.clearWanted(); this.saveGame(); this.togglePhone(false);
          this.showToast('Cleared Wanted Stars (-₹100)');
        } else this.showToast('Need ₹100 to clear Wanted Stars!');
      });

      document.getElementById('phone-repair-tires-btn').addEventListener('click', () => {
        const pv = K.Player.currentVehicle;
        if (pv && (pv.flatTires || (typeof pv.hp === 'number' && pv.hp < 96))) {
          if (K.Player.cash >= 60) {
            K.Player.cash -= 60;
            if (K.Physics && K.Physics.repairVehicle) K.Physics.repairVehicle(pv);
            else { pv.flatTires = false; pv.hp = 100; pv.wrecked = false; }
            K.AudioFX.heal();
            this.saveGame();
            this.togglePhone(false);
            this.showToast('Vehicle fully repaired & tires patched! (-₹60)');
          } else this.showToast('Need ₹60 — or pull into Imtiaz’s Garage for FREE!');
        }
      });

      document.getElementById('quick-shove-btn').addEventListener('click', () => {
        const cy = K.Main && K.Main.getCameraYaw ? K.Main.getCameraYaw() : (K.Player.rotationY + Math.PI);
        const cp = K.Main && K.Main.getCameraPitch ? K.Main.getCameraPitch() : 0.25;
        if (K.Weapons && K.Weapons.isGunEquipped()) K.Weapons.triggerFire(cy, cp);
        else if (K.Player.punchNearestLocal(cy, cp)) this.showToast('Impact! KTR Patrol alerted!');
      });

      document.getElementById('quick-radio-btn').addEventListener('click', () => {
        const on = K.AudioFX.toggleRadio();
        document.getElementById('radio-label').textContent = on ? 'Radio On' : 'Radio Off';
        document.getElementById('m-radio-label').textContent = on ? 'Radio On' : 'Radio';
        this.showToast(on ? 'Amdavad Street Radio ON' : 'Radio OFF');
      });


      document.getElementById('phone-stop-all-hangouts').addEventListener('click', () => {
        K.NPCs.clearAllHangouts(); this.refreshPhoneFriends(); this.showToast('Ended all hangouts.');
      });
    },

    setupMobileTouchControls(domElement) {
      this.setTouchVisible(K.IS_MOBILE);

      const mcRoot = document.getElementById('mobile-controls');
      const preventCtx = (e) => { if (this.touchVisible) e.preventDefault(); };
      if (mcRoot) mcRoot.addEventListener('contextmenu', preventCtx);
      if (domElement) domElement.addEventListener('contextmenu', preventCtx);

      // =====================================================================
      // 1. DYNAMIC FLOATING LEFT-THUMB JOYSTICK (Generous Lower-Left Zone!)
      // =====================================================================
      const joyZone = document.getElementById('joy-touch-zone');
      const joyBase = document.getElementById('joy-base');
      const joyKnob = document.getElementById('joy-knob');
      let joyPtr = null;
      let joyCenterX = 0, joyCenterY = 0;

      const haptic = (ms = 10) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {} };

      const updateJoyFromPoint = (clientX, clientY) => {
        const rect = joyBase.getBoundingClientRect();
        const effMax = Math.max(36, rect.width * 0.40);
        let dx = clientX - joyCenterX;
        let dy = clientY - joyCenterY;
        const dist = Math.hypot(dx, dy);
        if (dist > effMax) { dx = (dx / dist) * effMax; dy = (dy / dist) * effMax; }
        joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        const norm = Math.min(1, dist / effMax);
        this.touchInput.joyX = dx / effMax;
        this.touchInput.joyY = dy / effMax;
        this.touchInput.joyMag = norm < 0.08 ? 0 : norm;
        joyBase.classList.toggle('active', norm > 0.12);
        joyBase.classList.toggle('sprinting', norm > 0.82);
        // Auto-sprint seamlessly past 82% outer ring!
        if (norm > 0.82 && !this.touchInput.sprintToggle) {
          this.touchInput.joyMag = 0.96;
        }
      };

      const resetJoy = () => {
        joyPtr = null;
        joyBase.style.transform = '';
        joyKnob.style.transform = 'translate(-50%, -50%)';
        joyBase.classList.remove('active', 'sprinting');
        this.touchInput.joyX = 0; this.touchInput.joyY = 0; this.touchInput.joyMag = 0;
      };

      const startFloatingJoy = (e, captureEl) => {
        if (joyPtr !== null) return;
        e.preventDefault(); e.stopPropagation();
        joyPtr = e.pointerId;
        try { captureEl.setPointerCapture(e.pointerId); } catch (_) {}
        const rect = joyBase.getBoundingClientRect();
        const restX = rect.left + rect.width * 0.5;
        const restY = rect.top + rect.height * 0.5;
        // Glide joystick smoothly under thumb (clamped within comfortable lower-left bounds)
        const offX = Math.max(-24, Math.min(86, e.clientX - restX));
        const offY = Math.max(-72, Math.min(26, e.clientY - restY));
        joyBase.style.transform = `translate(${offX}px, ${offY}px)`;
        joyCenterX = restX + offX;
        joyCenterY = restY + offY;
        updateJoyFromPoint(e.clientX, e.clientY);
      };

      [joyBase, joyZone].forEach((el) => {
        if (!el) return;
        el.addEventListener('pointerdown', (e) => startFloatingJoy(e, el));
        el.addEventListener('pointermove', (e) => { if (e.pointerId !== joyPtr) return; e.preventDefault(); updateJoyFromPoint(e.clientX, e.clientY); });
        el.addEventListener('pointerup', (e) => { if (e.pointerId === joyPtr) resetJoy(); });
        el.addEventListener('pointercancel', (e) => { if (e.pointerId === joyPtr) resetJoy(); });
        el.addEventListener('lostpointercapture', (e) => { if (e.pointerId === joyPtr) resetJoy(); });
      });

      // =====================================================================
      // 2. SLIDE-THROUGH DRIVING ARROWS + SMOOTH ANALOG STEERING SLIDER!
      // =====================================================================
      const steerPad = document.getElementById('t-steer-pad');
      const steerLBtn = document.getElementById('t-steer-left');
      const steerRBtn = document.getElementById('t-steer-right');
      let steerPadPtr = null;

      const updateSlideSteer = (clientX) => {
        if (!steerPad) return;
        const r = steerPad.getBoundingClientRect();
        const mid = r.left + r.width * 0.5;
        const isLeft = clientX < mid;
        this.touchInput.steerLeft = isLeft;
        this.touchInput.steerRight = !isLeft;
        if (steerLBtn) steerLBtn.classList.toggle('pressed', isLeft);
        if (steerRBtn) steerRBtn.classList.toggle('pressed', !isLeft);
      };
      const resetSlideSteer = () => {
        steerPadPtr = null;
        this.touchInput.steerLeft = false;
        this.touchInput.steerRight = false;
        if (steerLBtn) steerLBtn.classList.remove('pressed');
        if (steerRBtn) steerRBtn.classList.remove('pressed');
      };
      if (steerPad) {
        steerPad.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          steerPadPtr = e.pointerId;
          try { steerPad.setPointerCapture(e.pointerId); } catch (_) {}
          haptic(8);
          updateSlideSteer(e.clientX);
        });
        steerPad.addEventListener('pointermove', (e) => {
          if (e.pointerId !== steerPadPtr) return;
          e.preventDefault();
          updateSlideSteer(e.clientX);
        });
        steerPad.addEventListener('pointerup', (e) => { if (e.pointerId === steerPadPtr) resetSlideSteer(); });
        steerPad.addEventListener('pointercancel', (e) => { if (e.pointerId === steerPadPtr) resetSlideSteer(); });
        steerPad.addEventListener('lostpointercapture', (e) => { if (e.pointerId === steerPadPtr) resetSlideSteer(); });
      }

      // Smooth Analog Steering Slider (#t-steer-slider)
      const steerSlider = document.getElementById('t-steer-slider');
      const steerThumb = document.getElementById('t-steer-thumb');
      let sliderPtr = null;
      const updateAnalogSteer = (clientX) => {
        if (!steerSlider || !steerThumb) return;
        const r = steerSlider.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const maxDx = Math.max(36, r.width * 0.36);
        const dx = Math.max(-maxDx, Math.min(maxDx, clientX - cx));
        this.touchInput.steerAnalog = dx / maxDx;
        steerThumb.style.transform = `translate(calc(-50% + ${dx}px), -50%)`;
        steerSlider.classList.add('active');
      };
      const resetAnalogSteer = () => {
        sliderPtr = null;
        this.touchInput.steerAnalog = 0;
        if (steerThumb) steerThumb.style.transform = 'translate(-50%, -50%)';
        if (steerSlider) steerSlider.classList.remove('active');
      };
      if (steerSlider) {
        steerSlider.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          sliderPtr = e.pointerId;
          try { steerSlider.setPointerCapture(e.pointerId); } catch (_) {}
          updateAnalogSteer(e.clientX);
        });
        steerSlider.addEventListener('pointermove', (e) => {
          if (e.pointerId !== sliderPtr) return;
          e.preventDefault(); updateAnalogSteer(e.clientX);
        });
        steerSlider.addEventListener('pointerup', (e) => { if (e.pointerId === sliderPtr) resetAnalogSteer(); });
        steerSlider.addEventListener('pointercancel', (e) => { if (e.pointerId === sliderPtr) resetAnalogSteer(); });
        steerSlider.addEventListener('lostpointercapture', (e) => { if (e.pointerId === sliderPtr) resetAnalogSteer(); });
      }

      const resetAllTouchInputs = () => {
        resetJoy();
        resetSlideSteer();
        resetAnalogSteer();
        ['jump', 'flyDown', 'steerLeft', 'steerRight', 'gas', 'brake', 'drift', 'nitro'].forEach((k) => { this.touchInput[k] = false; });
        this.touchInput.steerAnalog = 0;
        document.querySelectorAll('#mobile-controls .pressed').forEach((el) => el.classList.remove('pressed'));
      };
      window.addEventListener('blur', resetAllTouchInputs);
      document.addEventListener('visibilitychange', () => { if (document.hidden) resetAllTouchInputs(); });

      const sprintBtn = document.getElementById('t-sprint-toggle');
      sprintBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        haptic(8);
        this.touchInput.sprintToggle = !this.touchInput.sprintToggle;
        sprintBtn.classList.toggle('active', this.touchInput.sprintToggle);
      });

      const bindHold = (id, prop) => {
        const el = document.getElementById(id);
        if (!el) return;
        let activePtr = null;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          activePtr = e.pointerId;
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
          haptic(8);
          this.touchInput[prop] = true; el.classList.add('pressed');
        });
        const end = (e) => {
          if (e.pointerId !== activePtr) return;
          activePtr = null; this.touchInput[prop] = false; el.classList.remove('pressed');
        };
        el.addEventListener('pointerup', end);
        el.addEventListener('pointercancel', end);
        el.addEventListener('lostpointercapture', end);
      };

      bindHold('t-gas', 'gas'); bindHold('t-brake', 'brake');
      bindHold('t-drift', 'drift'); bindHold('t-nitro', 'nitro');

      const bindTap = (id, fn) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          haptic(10);
          el.classList.add('pressed'); fn();
          setTimeout(() => el.classList.remove('pressed'), 150);
        });
      };

      bindTap('t-steer-mode', () => {
        resetSlideSteer();
        resetAnalogSteer();
        this.touchInput.steerMode = this.touchInput.steerMode === 'arrows' ? 'stick' : 'arrows';
        this.syncMobileControlMode();
        this.showToast(this.touchInput.steerMode === 'stick' ? 'Steering: Smooth Analog Slider' : 'Steering: Slide-Through Arrows');
      });
      const mCamBtn = document.getElementById('m-btn-cam-reset');
      if (mCamBtn) mCamBtn.addEventListener('click', () => {
        this.toggleMobileDrawer(false);
        if (K.Main && K.Main.recenterCamera) K.Main.recenterCamera();
        this.showToast('Camera recentered');
      });
      bindTap('t-ride', () => this.handleBoardOrExitKey());
      bindTap('t-exit-veh', () => K.Player.toggleVehicle());
      bindTap('t-talk', () => this.triggerContextAction());
      bindHold('t-jump', 'jump');
      // Mobile HIT / FIRE button: tap for melee or semi-auto shot, HOLD for full-auto SMG / AK-47!
      const tHitEl = document.getElementById('t-hit');
      if (tHitEl) {
        const stopFire = () => { this.touchInput.fire = false; tHitEl.classList.remove('active'); };
        tHitEl.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          tHitEl.classList.add('active');
          this.touchInput.fire = true;
          const cy = K.Main && K.Main.getCameraYaw ? K.Main.getCameraYaw() : (K.Player.rotationY + Math.PI);
          const cp = K.Main && K.Main.getCameraPitch ? K.Main.getCameraPitch() : 0.25;
          if (K.Weapons && K.Weapons.isGunEquipped()) {
            K.Weapons.triggerFire(cy, cp);
          } else if (K.Player.punchNearestLocal(cy, cp)) {
            this.showToast('Impact! KTR Patrol alerted!');
          }
        });
        tHitEl.addEventListener('pointerup', stopFire);
        tHitEl.addEventListener('pointercancel', stopFire);
        tHitEl.addEventListener('pointerleave', stopFire);
      }
      bindTap('t-gun-cycle', () => { if (K.Weapons) K.Weapons.cycleWeapon(); });
      bindTap('t-reload-btn', () => { if (K.Weapons) K.Weapons.startReload(); });
      bindTap('t-horn', () => {
        if (K.Player.currentVehicle) {
          K.AudioFX.horn(K.Player.currentVehicle.type);
          K.Map.scatterPigeons(K.Player.position, 18);
          if (K.Crowds) {
            const ry = K.Player.currentVehicle.rotationY;
            K.Crowds.reactToHorn(K.Player.position, new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), 18);
          }
        }
      });
      bindTap('t-lights', () => { const on = K.Player.toggleHeadlights(); this.showToast(on ? 'Headlights ON' : 'Headlights OFF'); });
      bindHold('t-fly-down', 'flyDown');

      bindTap('t-hero-power', () => K.Superheroes.useSuperpower());
      bindTap('t-anime-transform', () => K.Anime.triggerTransform());

      // Swipe-Down-to-Close on AmdavadOS Phone & Mobile Quick Menu Bottom Sheets
      const bindSwipeClose = (el, onClose) => {
        if (!el) return;
        let startY = 0, dragging = false;
        el.addEventListener('touchstart', (e) => {
          if (e.touches.length !== 1) return;
          const scrollEl = el.querySelector('.phone-scroll') || el;
          if (scrollEl.scrollTop <= 2) {
            startY = e.touches[0].clientY;
            dragging = true;
          }
        }, { passive: true });
        el.addEventListener('touchend', (e) => {
          if (!dragging) return;
          dragging = false;
          const dy = (e.changedTouches[0] ? e.changedTouches[0].clientY : startY) - startY;
          if (dy > 76) onClose();
        }, { passive: true });
      };
      bindSwipeClose(document.getElementById('mobile-more-menu'), () => this.toggleMobileDrawer(false));
      bindSwipeClose(document.getElementById('smartphone-overlay'), () => { if (this.phoneOpen) this.togglePhone(false); });

      document.getElementById('interact-prompt').addEventListener('click', () => {
        haptic(10);
        if (K.Player.currentVehicle) return;
        if (K.Multiplayer && K.Multiplayer.canBoardFriendRide()) { K.Multiplayer.togglePassenger(); return; }
        const nearVeh = K.Player.findNearestVehicle(4.5);
        if (nearVeh && nearVeh.isTrain) { this.handleBoardOrExitKey(); return; }
        const nearHero = K.Superheroes ? K.Superheroes.findNearestWorldHero(K.Player.position, 4.8) : null;
        if (nearHero) { this.openHeroDialogue(nearHero); return; }
        const nearNpc = K.NPCs.findNearest(K.Player.position, 4.5);
        if (nearNpc) { this.openDialogue(nearNpc); return; }
        const inDxbTap = !!(K.World && K.World.isDubai());
        if ((!inDxbTap && Math.hypot(K.Player.position.x - 156, K.Player.position.z + 146) < 15) || (inDxbTap && (Math.hypot(K.Player.position.x - 235, K.Player.position.z + 218) < 16 || Math.hypot(K.Player.position.x - 56, K.Player.position.z - 4) < 15 || (K.Player.position.y > 100 && Math.hypot(K.Player.position.x - 82, K.Player.position.z - 4) < 15) || Math.hypot(K.Player.position.x - 222, K.Player.position.z + 40) < 15 || Math.hypot(K.Player.position.x - 34, K.Player.position.z - 32) < 18)) || (K.Zyrac && (K.Zyrac.isNearElevator(K.Player.position) || K.Zyrac.isNearHQ(K.Player.position))) || (K.Kankaria && K.Kankaria.isNearKartStart(K.Player.position)) ||
            (K.Player.position.x > -436 && K.Player.position.x < -264 && Math.abs(K.Player.position.z - 22) < 10.5 && K.Player.position.y > 0.6) ||
            Math.hypot(K.Player.position.x + 44, K.Player.position.z - 196) < 22 ||
            Math.hypot(K.Player.position.x + 178, K.Player.position.z + 119) < 12 ||
            Math.hypot(K.Player.position.x - 186, K.Player.position.z - 168) < 16) {
          this.triggerContextAction(); return;
        }
        this.handleBoardOrExitKey();
      });

      // Smooth 360° Touch Camera Orbit + Pinch Zoom + Double-Tap Recenter!
      const activeTouches = new Map();
      let prevPinch = 0;
      let lastTapTime = 0, tapStartPos = null;

      domElement.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') return;
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size === 1) {
          tapStartPos = { x: e.clientX, y: e.clientY, t: performance.now() };
        } else if (activeTouches.size === 2) {
          tapStartPos = null;
          const pts = Array.from(activeTouches.values());
          prevPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        }
      });
      domElement.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'touch' || !activeTouches.has(e.pointerId)) return;
        const prev = activeTouches.get(e.pointerId);
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size === 1) {
          K.Main.orbitCamera(e.clientX - prev.x, e.clientY - prev.y, 0.0068, 0.0052);
        } else if (activeTouches.size === 2) {
          const pts = Array.from(activeTouches.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (prevPinch > 0) K.Main.zoomCamera(-(dist - prevPinch) * 0.03);
          prevPinch = dist;
        }
      });
      const dropTouch = (e) => {
        if (e.pointerType !== 'touch') return;
        if (activeTouches.size === 1 && tapStartPos && !this.streetViewMode) {
          const moved = Math.hypot(e.clientX - tapStartPos.x, e.clientY - tapStartPos.y);
          const now = performance.now();
          if (moved < 12 && now - tapStartPos.t < 240) {
            if (now - lastTapTime < 310) {
              if (K.Main && K.Main.recenterCamera) K.Main.recenterCamera();
              lastTapTime = 0;
            } else {
              lastTapTime = now;
            }
          }
        }
        activeTouches.delete(e.pointerId);
        if (activeTouches.size < 2) prevPinch = 0;
      };
      domElement.addEventListener('pointerup', dropTouch);
      domElement.addEventListener('pointercancel', dropTouch);
    }
  };

  K.UI = UI;
})(window.KALUPUR);
