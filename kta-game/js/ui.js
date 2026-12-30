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
    showMapWeapons: true,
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
          ...(K.Luxury ? K.Luxury.exportSaveData() : {}),
          sameerData: K.SameerTrading ? K.SameerTrading.exportSaveData() : null,
          zyracStudioData: K.Zyrac ? K.Zyrac.exportSaveData() : null,
          ktrCustoms: K.Customs ? K.Customs.exportSaveData() : null,
          ktrRaces: K.Races ? K.Races.exportSaveData() : null,
          ktrHeists: K.Heists ? K.Heists.exportSaveData() : null,
          ktrGameplay: K.Gameplay ? K.Gameplay.exportSaveData() : null,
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

    toggleComicChat(forceState) {
      const bar = document.getElementById('comic-chat-bar');
      if (!bar) return;
      const open = typeof forceState === 'boolean' ? forceState : bar.classList.contains('d-none');
      bar.classList.toggle('d-none', !open);
      const btn = document.getElementById('btn-open-comic-chat');
      if (btn) btn.classList.toggle('active', open);
      if (open) {
        const inp = document.getElementById('comic-chat-input');
        if (inp && !K.IS_MOBILE) setTimeout(() => inp.focus(), 40);
      }
    },

    sendLiveComicChat(rawText) {
      const msg = String(rawText || '').trim();
      if (!msg) return;
      if (K.Player && K.Player.say) K.Player.say(msg, 4.0);
      if (K.AudioFX) K.AudioFX.cash();

      const pPos = K.Player.position;
      const inDxb = !!(K.World && K.World.isDubai());

      // 1. Inside or right outside FM / MF Hospital -> Doctor or Compounder replies live with 3D comic bubble!
      if (!inDxb && K.MFClinic && K.MFClinic.isNearClinic(pPos)) {
        K.MFClinic.sendHospitalChat(msg);
        return;
      }

      // 1A. Inside or right outside Dubai Healthcare Blvd Hospital -> Dr. Nadia / Paramedic Tariq replies live!
      if (inDxb && K.DubaiHospital && K.DubaiHospital.isNearHospital(pPos)) {
        K.DubaiHospital.sendHospitalChat(msg);
        return;
      }

      // 1B. Inside or right outside Sameer Trading -> Sameer Bhai replies & bargains live with 3D comic bubble!
      if (!inDxb && K.SameerTrading && K.SameerTrading.isNearShop(pPos)) {
        K.SameerTrading.sendShopChat(msg);
        return;
      }

      // 1C. Inside or right outside ZYRAC Software Studio HQ -> ZYRAC Developers reply live with 3D comic bubble!
      if (!inDxb && K.Zyrac && K.Zyrac.isNearHQ(pPos)) {
        K.Zyrac.sendStudioChat(msg);
        return;
      }

      // 2. Nearest World Hero responds in-character with universe-styled 3D comic bubble!
      const nearHero = (!inDxb && K.Superheroes) ? K.Superheroes.findNearestWorldHero(pPos, 15.0) : null;
      if (nearHero && nearHero.rig && nearHero.rig.root) {
        const dx = pPos.x - nearHero.pos.x, dz = pPos.z - nearHero.pos.z;
        nearHero.rig.root.rotation.y = Math.atan2(dx, dz);
        const hReply = this.buildSmartReply(nearHero, msg, true);
        if (K.Superheroes.sayHero) K.Superheroes.sayHero(nearHero, hReply, 4.2);
        return;
      }

      // 3. Nearest Kalupur Local replies live with contextual Hinglish/Gujarati 3D comic bubble!
      if (!inDxb && K.NPCs) {
        const nearNpc = K.NPCs.findNearest(pPos, 15.0);
        if (nearNpc) {
          const dx = pPos.x - nearNpc.pos.x, dz = pPos.z - nearNpc.pos.z;
          nearNpc.rig.root.rotation.y = Math.atan2(dx, dz);
          K.NPCs.say(nearNpc, this.buildSmartReply(nearNpc, msg, false), 4.2);
          return;
        }
      }

      // 3B. Nearest Ambient Kalupur Crowd Citizen replies live with 3D comic bubble!
      if (!inDxb && K.Crowds && K.Crowds.citizens) {
        let bestA = null, dMinA = 14.0;
        for (let i = 0; i < K.Crowds.citizens.length; i++) {
          const c = K.Crowds.citizens[i];
          if (c.isDead || c.knockdownTimer > 0) continue;
          const d = Math.hypot(c.pos.x - pPos.x, c.pos.z - pPos.z);
          if (d < dMinA) { dMinA = d; bestA = c; }
        }
        if (bestA) {
          bestA.rig.root.rotation.y = Math.atan2(pPos.x - bestA.pos.x, pPos.z - bestA.pos.z);
          K.Crowds.say(bestA, this.buildSmartReply({ name: 'Kalupur Local' }, msg, false), 4.0);
          return;
        }
      }

      // 3C. Nearby Pursuing KTR Patrol Officer replies with Police comic bubble!
      if (K.PoliceSystem && K.PoliceSystem.officers && K.PoliceSystem.officers.length > 0) {
        let bestO = null, dMinO = 16.0;
        for (let i = 0; i < K.PoliceSystem.officers.length; i++) {
          const o = K.PoliceSystem.officers[i];
          if (o.isDead) continue;
          const d = Math.hypot(o.pos.x - pPos.x, o.pos.z - pPos.z);
          if (d < dMinO) { dMinO = d; bestO = o; }
        }
        if (bestO) {
          if (bestO.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(bestO.speechSprite); else bestO.rig.root.remove(bestO.speechSprite);
          }
          const sp = K.Textures.createSpeechSprite('BAHAS BAND KARO! KTR PATROL!', { speaker: 'KTR PATROL', bg: '#EFF6FF', accent: '#2563EB' });
          sp.scale.set(3.45, 0.96, 1); sp.position.set(0, 2.58, 0);
          bestO.rig.root.add(sp); bestO.speechSprite = sp; bestO.speechTimer = 3.5;
          return;
        }
      }

      // 4. Nearest Dubai Emirati citizen replies live!
      if (inDxb && K.Dubai && K.Dubai.citizens) {
        let bestC = null, dMin = 15.0;
        for (let i = 0; i < K.Dubai.citizens.length; i++) {
          const c = K.Dubai.citizens[i];
          if (c.isDead || c.knockdownTimer > 0) continue;
          const d = Math.hypot(c.pos.x - pPos.x, c.pos.z - pPos.z);
          if (d < dMin) { dMin = d; bestC = c; }
        }
        if (bestC) {
          bestC.rig.root.rotation.y = Math.atan2(pPos.x - bestC.pos.x, pPos.z - bestC.pos.z);
          if (bestC.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(bestC.speechSprite); else bestC.rig.root.remove(bestC.speechSprite);
          }
          const low = msg.toLowerCase();
          const dReply = low.includes('race') ? 'Yalla habibi! Meet me on Sheikh Zayed Road!'
            : low.includes('burj') ? 'Take the lift to Level 154 — best view in Dubai!'
            : 'Marhaba habibi! Welcome to Dubai, enjoy the supercars!';
          const sp = K.Textures.createSpeechSprite(dReply, { speaker: 'DUBAI LOCAL', bg: '#FFF7E4', accent: '#FACC15' });
          sp.scale.set(3.5, 0.96, 1); sp.position.set(0, 2.48, 0);
          bestC.rig.root.add(sp); bestC.speechSprite = sp; bestC.speechTimer = 4.2;
        }
      }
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
      if (K.Customs && K.Customs.syncDrivingBounceBtn) K.Customs.syncDrivingBounceBtn();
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

    buildSmartReply(target, rawText, isHero = false) {
      const low = String(rawText || '').toLowerCase();
      if (isHero) {
        if (target.id === 'salman_khan') {
          if (low.includes('bahar') || low.includes('mil') || low.includes('fight') || low.includes('mar')) return 'Main aa jaun kya apni par?! Bahar mil tu, abhi Dabangg style mein batata hoon!';
          if (low.includes('driver') || low.includes('car') || low.includes('gaadi') || low.includes('footpath')) return 'Arey gaadi main nahi, mera driver chala raha tha! Footpath se door rehna!';
          if (low.includes('shaadi') || low.includes('shadi') || low.includes('marry')) return 'Ek baar jo maine commitment kar di... abhi single hi mast hoon bhai!';
          if (low.includes('dubai')) return 'Dubai mein Burj Khalifa ke neeche Bhai ka swagat full royal hota hai!';
          if (low.includes('hi') || low.includes('hello') || low.includes('bhai') || low.includes('kem cho')) return 'Swagat nahi karoge hamara Kalupur mein?! Press [Z] ya [N] — full Bhaijaan power!';
          return 'Main aa jaun kya apni par?! Bahar mil tu — Bhai dil mein aate hain, samajh mein nahi!';
        }
        if (target.id === 'max_verstappen') {
          if (low.includes('race') || low.includes('f1') || low.includes('fast')) return 'Simply lovely! Hop in the RB22 #3 and open Straight Mode!';
          if (low.includes('dubai')) return 'Sheikh Zayed Road in an F1 car? Full send, mate!';
          return target.quote;
        }
        if (low.includes('fight') || low.includes('power') || low.includes('help')) return `Press [Z] for ${target.powerName} — I’ve got your back in Kalupur!`;
        if (low.includes('hi') || low.includes('hello') || low.includes('kem cho')) return `Hey Faiz! ${target.name} ready for action!`;
        return target.quote || 'Ready whenever you are!';
      }
      if (low.includes('race') || low.includes('rixa') || low.includes('car')) return 'Chalo Kalupur Tower se Tankshal tak full drift race!';
      if (low.includes('chai') || low.includes('food') || low.includes('bhaji')) return 'Garam adrak cutting chai aur maskabun ready che bhai!';
      if (low.includes('dubai')) return 'Dubai mein Burj Khalifa aur supercars full royal scene hai!';
      if (low.includes('kem cho') || low.includes('hi') || low.includes('hello') || low.includes('namaste')) return 'Ekdum majama Faiz bhai! Kalupur mein full vibe che!';
      if (target.choices && target.choices.length) return target.choices[Math.floor(Math.random() * target.choices.length)].reply;
      return (target.lines && target.lines[0]) || target.greeting || 'Wah bhai wah! Full power!';
    },

    appendDialogueBubble(sender, text, isPlayer = false, isHero = false) {
      const feed = document.getElementById('npc-modal-text');
      if (!feed) return;
      const item = document.createElement('div');
      item.className = `mfc-bubble ${isPlayer ? 'mfc-bubble-player' : isHero ? 'mfc-bubble-hero' : 'mfc-bubble-doctor'}`;
      item.innerHTML = `<span class="mfc-bubble-tag font-mono">${String(sender).toUpperCase()}</span><span>${String(text).replace(/</g, '&lt;')}</span>`;
      feed.appendChild(item);
      while (feed.children.length > 10) feed.removeChild(feed.firstChild);
      feed.scrollTop = feed.scrollHeight;
    },

    sendModalComicChat(rawText) {
      const msg = String(rawText || '').trim();
      if (!msg || !this.activeDialogueTarget) return;
      const { kind, entity } = this.activeDialogueTarget;
      const who = (this.profile && this.profile.name) ? this.profile.name : 'FAIZ';
      this.appendDialogueBubble(who, msg, true, false);
      if (K.Player && K.Player.say) K.Player.say(msg, 3.8);

      const isHero = kind === 'hero';
      const reply = this.buildSmartReply(entity, msg, isHero);
      this.appendDialogueBubble(entity.name, reply, false, isHero);
      if (isHero) {
        if (K.Superheroes && K.Superheroes.sayHero) K.Superheroes.sayHero(entity, reply, 4.2);
      } else {
        if (K.NPCs && K.NPCs.say) K.NPCs.say(entity, reply, 4.2);
        const res = K.NPCs.addPoints(entity.id, 10);
        document.getElementById('npc-modal-status').textContent = entity.isFriend ? 'Friend' : 'Local';
        document.getElementById('npc-modal-pts').textContent = `${entity.points} / 100`;
        document.getElementById('npc-modal-bar').style.width = `${entity.points}%`;
        this.saveGame();
        if (res && res.newlyUnlocked) this.showToast(`${entity.name} is now your friend!`);
      }
      if (K.AudioFX) K.AudioFX.cash();
    },

    openDialogue(npc) {
      this.activeDialogueTarget = { kind: 'npc', entity: npc };
      document.getElementById('npc-modal-name').textContent = npc.name;
      document.getElementById('npc-modal-role').textContent = `${npc.role} · ${npc.area}`;
      document.getElementById('npc-modal-status').textContent = npc.isFriend ? 'Friend' : 'Local';
      document.getElementById('npc-modal-pts').textContent = `${npc.points} / 100`;
      document.getElementById('npc-modal-bar').style.width = `${npc.points}%`;

      const feed = document.getElementById('npc-modal-text');
      feed.innerHTML = '';
      this.appendDialogueBubble(npc.name, npc.greeting, false, false);
      if (K.NPCs && K.NPCs.say) K.NPCs.say(npc, npc.greeting, 3.8);

      const inp = document.getElementById('npc-chat-input');
      if (inp) { inp.value = ''; inp.placeholder = `Chat live with ${npc.name}...`; }

      const box = document.getElementById('npc-modal-choices');
      box.innerHTML = '';
      npc.choices.forEach((ch) => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-sm btn-subtle text-start';
        btn.textContent = ch.text;
        btn.addEventListener('click', () => {
          const who = (this.profile && this.profile.name) ? this.profile.name : 'FAIZ';
          this.appendDialogueBubble(who, ch.text, true, false);
          this.appendDialogueBubble(npc.name, ch.reply, false, false);
          if (K.Player && K.Player.say) K.Player.say(ch.text, 3.2);
          if (K.NPCs && K.NPCs.say) K.NPCs.say(npc, ch.reply, 4.0);
          const res = K.NPCs.addPoints(npc.id, ch.pts);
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
      this.activeDialogueTarget = { kind: 'hero', entity: hero };
      const isPlaying = K.Superheroes.activeHeroId === hero.id;
      const inSquad = K.Superheroes.squadIds.includes(hero.id);
      document.getElementById('npc-modal-name').textContent = `${hero.name} (${hero.universe})`;
      document.getElementById('npc-modal-role').textContent = `Power [Z]: ${hero.powerName}${hero.transformName ? ` · [N]: ${hero.transformName}` : ''}${hero.canFly ? ' · Flight' : ''}`;
      document.getElementById('npc-modal-status').textContent = hero.universe === 'F1' ? 'F1 World Champion' : hero.universe === 'Anime' ? 'Anime Legend' : hero.universe === 'DC' ? 'DC Legend' : 'Marvel Hero';
      document.getElementById('npc-modal-pts').textContent = '100 / 100';
      document.getElementById('npc-modal-bar').style.width = '100%';

      const feed = document.getElementById('npc-modal-text');
      feed.innerHTML = '';
      this.appendDialogueBubble(hero.name, hero.quote, false, true);
      if (K.Superheroes && K.Superheroes.sayHero) K.Superheroes.sayHero(hero, hero.quote, 4.0);

      const inp = document.getElementById('npc-chat-input');
      if (inp) { inp.value = ''; inp.placeholder = `Chat live with ${hero.name}...`; }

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
        const isBolly = h.universe === 'Bollywood';
        const isF1 = h.universe === 'F1';
        const isDC = h.universe === 'DC';
        const isAnime = h.universe === 'Anime';
        const badgeCls = isBolly ? 'bg-info text-dark' : isF1 ? 'bg-warning text-dark' : isAnime ? 'bg-primary' : isDC ? 'bg-info text-dark' : 'bg-danger';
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
      const W = 540, H = 440;
      const scaleX = canvas.width / W, scaleY = canvas.height / H;
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      if (K.World && K.World.isDubai()) {
        const toD = (x, z) => ({ mx: ((x + 530) / 1100) * W, my: ((z + 450) / 900) * H });
        ctx.fillStyle = '#181A22'; ctx.fillRect(0, 0, W, H);
        const seaEdge = toD(-135, 0).mx;
        ctx.fillStyle = '#0B556E'; ctx.fillRect(0, 0, seaEdge, H);
        const bL = toD(-136, -190), bR = toD(-112.5, 355);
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
        const m1 = toD(-12, -285), m2 = toD(-12, 265);
        ctx.save(); ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.6; ctx.setLineDash([5, 3]);
        ctx.beginPath(); ctx.moveTo(m1.mx, m1.my); ctx.lineTo(m2.mx, m2.my); ctx.stroke(); ctx.restore();
        K.DUBAI_ROADS.forEach((rd) => {
          ctx.strokeStyle = '#475569'; ctx.lineWidth = rd.width * 0.42 + 1.5; ctx.lineCap = 'round';
          ctx.beginPath();
          rd.pts.forEach(([px, pz], idx) => { const m = toD(px, pz); if (idx === 0) ctx.moveTo(m.mx, m.my); else ctx.lineTo(m.mx, m.my); });
          ctx.stroke();
          ctx.strokeStyle = '#1E2430'; ctx.lineWidth = rd.width * 0.36; ctx.stroke();
        });
        if (K.DubaiHospital && K.DubaiHospital.ambulance) {
          const amb = K.DubaiHospital.ambulance;
          const dam = toD(amb.position.x, amb.position.z);
          if (amb.state === 'dispatch' && amb.targetPatient) {
            const ptM = toD(amb.targetPatient.pos.x, amb.targetPatient.pos.z);
            ctx.save(); ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
            ctx.beginPath(); ctx.moveTo(dam.mx, dam.my); ctx.lineTo(ptM.mx, ptM.my); ctx.stroke(); ctx.restore();
          }
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(dam.mx, dam.my, 4.8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.0; ctx.stroke();
        }
        this.drawMapPoliceOverlay(ctx, toD, W / 1100);
        this.drawDeoverlappedLabels(ctx, K.DUBAI_LANDMARKS, toD);
        // Toggleable Dubai Weapon Pickups Overlay!
        if (this.showMapWeapons && K.Weapons && K.Weapons.pickups) {
          this.drawMapWeaponPickups(ctx, 'dubai', toD);
        }
        if (K.Map.activeWaypoint) {
          const wp = toD(K.Map.activeWaypoint.x, K.Map.activeWaypoint.z);
          ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(wp.mx, wp.my, 7.5, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#E85D04'; ctx.beginPath(); ctx.arc(wp.mx, wp.my, 3.0, 0, Math.PI * 2); ctx.fill();
        }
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
      // If user loaded a live OpenStreetMap Overpass area, render it cleanly on the Full Map!
      if (K.MapData && K.MapData.osmOverlay && K.MapData.osmOverlay.roads && K.MapData.osmOverlay.roads.length) {
        const ov = K.MapData.osmOverlay;
        const toO = (x, z) => ({ mx: ((x + 480) / 960) * W, my: ((z + 400) / 800) * H });
        ctx.fillStyle = '#0F131B'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(51, 65, 85, 0.65)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
        ctx.lineWidth = 0.8;
        (ov.buildings || []).forEach((b) => {
          const p = toO(b.x - b.w / 2, b.z - b.d / 2);
          ctx.fillRect(p.mx, p.my, (b.w / 960) * W, (b.d / 800) * H);
          ctx.strokeRect(p.mx, p.my, (b.w / 960) * W, (b.d / 800) * H);
        });
        ov.roads.forEach((rd) => {
          ctx.strokeStyle = rd.brts ? '#DC2626' : rd.style === 'arterial' ? '#F59E0B' : rd.style === 'pol_lane' ? '#94A3B8' : '#38BDF8';
          ctx.lineWidth = rd.brts ? 4.2 : rd.style === 'arterial' ? 3.0 : rd.style === 'pol_lane' ? 1.2 : 1.8;
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath();
          rd.pts.forEach(([px, pz], idx) => { const m = toO(px, pz); if (idx === 0) ctx.moveTo(m.mx, m.my); else ctx.lineTo(m.mx, m.my); });
          ctx.stroke();
        });
        (ov.shops || []).slice(0, 60).forEach((sh) => {
          const m = toO(sh.x, sh.z);
          ctx.fillStyle = '#4ADE80'; ctx.beginPath(); ctx.arc(m.mx, m.my, 2.6, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'; ctx.fillRect(10, 10, 290, 26);
        ctx.fillStyle = '#FACC15'; ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(`LIVE OSM: ${ov.meta.area} (${ov.roads.length} RDS)`, 18, 23);
        return;
      }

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
        const amb = K.MFClinic.ambulance;
        const am = toM(amb.position.x, amb.position.z);
        if (amb.state === 'dispatch' && amb.targetPatient) {
          const ptM = toM(amb.targetPatient.pos.x, amb.targetPatient.pos.z);
          ctx.save(); ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
          ctx.beginPath(); ctx.moveTo(am.mx, am.my); ctx.lineTo(ptM.mx, ptM.my); ctx.stroke(); ctx.restore();
        }
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(am.mx, am.my, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.0; ctx.stroke();
      }
      this.drawMapPoliceOverlay(ctx, toM, W / 1020);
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

      this.drawDeoverlappedLabels(ctx, K.LANDMARKS, toM);

      // Toggleable Ahmedabad Weapon Pickups Overlay!
      if (this.showMapWeapons && K.Weapons && K.Weapons.pickups) {
        this.drawMapWeaponPickups(ctx, 'ahmedabad', toM);
      }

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

      if (K.Map.activeWaypoint) {
        const wp = toM(K.Map.activeWaypoint.x, K.Map.activeWaypoint.z);
        ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(wp.mx, wp.my, 7.5, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#E85D04'; ctx.beginPath(); ctx.arc(wp.mx, wp.my, 3.0, 0, Math.PI * 2); ctx.fill();
      }
      const pp = toM(K.Player.position.x, K.Player.position.z);
      ctx.fillStyle = '#E29B47'; ctx.beginPath(); ctx.arc(pp.mx, pp.my, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
    },

    // De-overlapped clean landmark labels on full map
    drawDeoverlappedLabels(ctx, list, proj) {
      const placed = [];
      ctx.font = '600 9px Inter, sans-serif';
      for (let i = 0; i < list.length; i++) {
        const lm = list[i];
        const m = proj(lm.x, lm.z);
        ctx.fillStyle = lm.color;
        ctx.beginPath(); ctx.arc(m.mx, m.my, 4.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#09090B'; ctx.lineWidth = 1.2; ctx.stroke();
        const shortName = lm.name.split('(')[0].split('·')[0].trim();
        const lx = m.mx + 7;
        let ly = m.my + 3;
        for (let k = 0; k < placed.length; k++) {
          if (Math.abs(lx - placed[k].x) < 76 && Math.abs(ly - placed[k].y) < 11) {
            ly += 11;
          }
        }
        placed.push({ x: lx, y: ly });
        ctx.fillStyle = 'rgba(9, 9, 11, 0.72)';
        ctx.fillRect(lx - 2, ly - 8, Math.min(110, ctx.measureText(shortName).width + 4), 10);
        ctx.fillStyle = '#F3F4F6';
        ctx.fillText(shortName, lx, ly);
      }
    },

    // GTA-Style Police Vision Cones + LKP Search Circle + Flashing Red/Blue Blips (Cruisers & Foot Officers)!
    drawMapPoliceOverlay(ctx, proj, pxScale) {
      if (!K.PoliceSystem) return;
      const ps = K.PoliceSystem;
      const wanted = ps.wantedStars > 0;
      const flash = Math.floor(performance.now() / 220) % 2 === 0;
      ctx.save();
      // 1. LKP Search Ring when in SEARCH mode
      if (wanted && ps.evading && ps.lastKnownPos) {
        const lkp = proj(ps.lastKnownPos.x, ps.lastKnownPos.z);
        ctx.strokeStyle = flash ? 'rgba(239,68,68,0.82)' : 'rgba(59,130,246,0.82)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.arc(lkp.mx, lkp.my, 38 * pxScale, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      // 2. Cruiser Vision Cones (when wanted) + Flashing Red/Blue Blips (or calm blue badge in PATROL!)
      for (let i = 0; i < ps.cruisers.length; i++) {
        const pc = ps.cruisers[i];
        const m = proj(pc.position.x, pc.position.z);
        if (wanted) {
          const rPx = (ps.visionRange || 38) * pxScale;
          const dirAng = Math.atan2(Math.cos(pc.rotationY), Math.sin(pc.rotationY));
          ctx.fillStyle = flash ? 'rgba(239, 68, 68, 0.22)' : 'rgba(59, 130, 246, 0.22)';
          ctx.beginPath();
          ctx.moveTo(m.mx, m.my);
          ctx.arc(m.mx, m.my, rPx, dirAng - (ps.visionHalfAngle || 0.7), dirAng + (ps.visionHalfAngle || 0.7));
          ctx.closePath();
          ctx.fill();
        }
        if (K.Sprites25D && K.Sprites25D.drawVehicleSprite25D && pxScale >= 0.5) {
          K.Sprites25D.drawVehicleSprite25D(ctx, pc, m.mx, m.my, pxScale, -(pc.rotationY || 0) + Math.PI, performance.now() * 0.001);
        } else {
          ctx.fillStyle = wanted ? (flash ? '#EF4444' : '#3B82F6') : '#60A5FA';
          ctx.beginPath(); ctx.arc(m.mx, m.my, wanted ? 4.2 : 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.1; ctx.stroke();
        }
      }
      // 3. On-Foot Patrol / Military Commandos Blips
      for (let i = 0; i < (ps.officers ? ps.officers.length : 0); i++) {
        const o = ps.officers[i];
        if (o.isDead) continue;
        const m = proj(o.pos.x, o.pos.z);
        ctx.fillStyle = flash ? '#3B82F6' : '#EF4444';
        ctx.beginPath(); ctx.arc(m.mx, m.my, 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 0.8; ctx.stroke();
      }
      ctx.restore();
    },

    // Draw Moving Traffic Vehicles + Mission / Heist / Race Blips on Circular Radar!
    drawRadarDynamicEntities(ctx, focusX, focusZ, sc) {
      // 1. Live Layered Pre-Rendered 2.5D Traffic Vehicle Sprites on Radar (with Tires, Cones & Signals!)
      const nowSec = performance.now() * 0.001;
      if (K.Traffic && K.Traffic.vehicles) {
        const tList = K.Traffic.vehicles;
        for (let i = 0; i < tList.length; i++) {
          const tv = tList[i];
          if (!tv || !tv.position || tv.wrecked) continue;
          const tx = (tv.position.x - focusX) * sc, tz = (tv.position.z - focusZ) * sc;
          if (tx * tx + tz * tz > 8600) continue;
          if (K.Sprites25D && K.Sprites25D.drawVehicleSprite25D) {
            K.Sprites25D.drawVehicleSprite25D(ctx, tv, tx, tz, sc, -(tv.rotationY || 0) + Math.PI, nowSec);
          } else {
            ctx.save(); ctx.translate(tx, tz); ctx.rotate(-(tv.rotationY || 0));
            ctx.fillStyle = 'rgba(203, 213, 225, 0.72)'; ctx.fillRect(-1.8, -3.0, 3.6, 6.0); ctx.restore();
          }
        }
      }
      // 2. Active AI Racers Blips
      if (K.Races && K.Races.active && K.Races.aiRacers) {
        K.Races.aiRacers.forEach((ai) => {
          const ax = (ai.position.x - focusX) * sc, az = (ai.position.z - focusZ) * sc;
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath(); ctx.arc(ax, az, 3.4, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#09090B'; ctx.lineWidth = 1.0; ctx.stroke();
        });
      }
      // 3. Active Mission / Heist / Waypoint Pulsing Golden Marker
      const pulse = 5.2 + Math.sin(performance.now() * 0.008) * 1.4;
      if (K.Missions && K.Missions.activeMission) {
        const st = K.Missions.activeMission.steps && K.Missions.activeMission.steps[K.Missions.stepIndex];
        if (st && typeof st.x === 'number') {
          const mx = (st.x - focusX) * sc, mz = (st.z - focusZ) * sc;
          ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.arc(mx, mz, pulse, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#E85D04'; ctx.beginPath(); ctx.arc(mx, mz, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (K.Heists && K.Heists.active && K.Heists.def) {
        const tgt = K.Heists.mode === 'turf'
          ? { x: K.Heists.def.x, z: K.Heists.def.z }
          : (K.Heists.stage === 'escape' ? K.Heists.def.escapePos : K.Heists.def.targetPos);
        if (tgt) {
          const hx = (tgt.x - focusX) * sc, hz = (tgt.z - focusZ) * sc;
          ctx.strokeStyle = K.Heists.stage === 'escape' ? '#22C55E' : '#EF4444';
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.arc(hx, hz, pulse, 0, Math.PI * 2); ctx.stroke();
        }
      }
    },

    drawMapWeaponPickups(ctx, city, proj) {
      const cat = (K.Weapons && K.Weapons.catalog) ? K.Weapons.catalog : {};
      const list = (K.Weapons && K.Weapons.pickups) ? K.Weapons.pickups : [];
      ctx.save();
      ctx.font = '700 8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < list.length; i++) {
        const pk = list[i];
        if (pk.city !== city) continue;
        const spec = cat[pk.weaponId];
        const col = (spec && spec.accent) ? spec.accent : '#E85D04';
        const m = proj(pk.pos.x, pk.pos.z);
        ctx.save();
        ctx.translate(m.mx, m.my);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = pk.active ? col : 'rgba(100,116,139,0.55)';
        ctx.fillRect(-4.0, -4.0, 8.0, 8.0);
        ctx.strokeStyle = '#09090B';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-4.0, -4.0, 8.0, 8.0);
        ctx.restore();
        const shortLbl = spec ? spec.shortName.replace('MP5 SMG', 'MP5').replace('M249 LMG', 'LMG').replace('SHOTGUN', 'SHG').replace('SNIPER', 'SNP') : pk.weaponId.toUpperCase();
        ctx.fillStyle = 'rgba(9, 9, 11, 0.78)';
        ctx.fillRect(m.mx - 15, m.my - 15, 30, 9);
        ctx.fillStyle = pk.active ? '#FEF08A' : '#94A3B8';
        ctx.fillText(shortLbl, m.mx, m.my - 10.5);
      }
      ctx.restore();
    },

    // Offscreen Cached Static Minimap Background (Renders Roads, Water, Landmarks ONCE -> 1-Blit Fast Radar!)
    getMinimapBgCache(city) {
      if (!this._mmCache) this._mmCache = {};
      if (this._mmCache[city]) return this._mmCache[city];
      const sc = 0.72;
      const hi = 2; // 2x Retina Offscreen Radar Cache for crystal-clear roads & landmarks!
      const isDxb = city === 'dubai';
      const minX = isDxb ? -540 : -550;
      const maxX = isDxb ? 580 : 500;
      const minZ = isDxb ? -460 : -220;
      const maxZ = isDxb ? 460 : 480;
      const logW = Math.ceil((maxX - minX) * sc);
      const logH = Math.ceil((maxZ - minZ) * sc);
      const c = document.createElement('canvas');
      c.width = logW * hi;
      c.height = logH * hi;
      const g = c.getContext('2d');
      g.setTransform(hi, 0, 0, hi, 0, 0);
      const ox = -minX * sc, oz = -minZ * sc;
      g.fillStyle = '#12151C'; g.fillRect(0, 0, logW, logH);
      g.save(); g.translate(ox, oz);

      if (isDxb) {
        g.fillStyle = '#0B556E'; g.fillRect(-540 * sc, -460 * sc, 405 * sc, 920 * sc);
        g.fillStyle = '#C59B63'; g.fillRect(-136 * sc, -190 * sc, 23.5 * sc, 545 * sc);
        g.fillStyle = '#B88952'; g.fillRect(332 * sc, -460 * sc, 248 * sc, 920 * sc);
        g.fillStyle = '#D2A66E';
        g.beginPath(); g.arc(-295 * sc, -185 * sc, 35 * sc, 0, Math.PI * 2); g.fill();
        g.fillRect(-472 * sc, -130 * sc, 100 * sc, 240 * sc);
        g.fillRect(-350 * sc, -80 * sc, 200 * sc, 24 * sc);
        g.fillRect(-350 * sc, 36 * sc, 200 * sc, 24 * sc);
        g.fillStyle = '#166534'; g.fillRect(88 * sc, -370 * sc, 74 * sc, 48 * sc);
        g.fillStyle = '#0891B2'; g.fillRect(29 * sc, 16 * sc, 46 * sc, 36 * sc);
        g.strokeStyle = '#EF4444'; g.lineWidth = 3.2 * sc;
        g.beginPath(); g.moveTo(-12 * sc, -285 * sc); g.lineTo(-12 * sc, 265 * sc); g.stroke();
        K.DUBAI_ROADS.forEach((rd) => {
          g.strokeStyle = '#475569'; g.lineWidth = rd.width * sc + 2.0; g.lineCap = 'round';
          g.beginPath();
          rd.pts.forEach(([px, pz], idx) => { if (idx === 0) g.moveTo(px * sc, pz * sc); else g.lineTo(px * sc, pz * sc); });
          g.stroke();
          g.strokeStyle = '#212632'; g.lineWidth = rd.width * sc; g.stroke();
        });
        // Render Crisp Real Building Outlines on Dubai Circular Radar!
        if (K.Physics && K.Physics.banks && K.Physics.banks.dubai) {
          const bList = K.Physics.banks.dubai.aabbs || [];
          g.fillStyle = 'rgba(38, 46, 62, 0.78)';
          g.strokeStyle = 'rgba(148, 163, 184, 0.42)';
          g.lineWidth = 0.85;
          for (let bi = 0; bi < bList.length; bi++) {
            const b = bList[bi];
            if (b.vehicleOnly) continue;
            const bw = b.maxX - b.minX, bd = b.maxZ - b.minZ;
            if (bw < 3.0 || bd < 3.0 || bw > 140 || bd > 140) continue;
            g.fillRect(b.minX * sc, b.minZ * sc, bw * sc, bd * sc);
            g.strokeRect(b.minX * sc, b.minZ * sc, bw * sc, bd * sc);
          }
        }
        K.DUBAI_LANDMARKS.forEach((lm) => {
          g.fillStyle = lm.color; g.beginPath();
          g.arc(lm.x * sc, lm.z * sc, 3.0, 0, Math.PI * 2); g.fill();
        });
      } else {
        g.fillStyle = '#0E7490'; g.beginPath(); g.arc(274 * sc, 312 * sc, 82 * sc, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#16A34A'; g.beginPath(); g.arc(274 * sc, 312 * sc, 23 * sc, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#FACC15'; g.lineWidth = 6 * sc;
        g.beginPath(); g.moveTo(192 * sc, 312 * sc); g.lineTo(251 * sc, 312 * sc); g.stroke();
        g.strokeStyle = '#38BDF8'; g.lineWidth = 3.5 * sc;
        g.beginPath(); g.moveTo(186 * sc, -162 * sc); g.lineTo(186 * sc, 266 * sc); g.stroke();
        g.fillStyle = '#0B4F6C'; g.fillRect(-418 * sc, -220 * sc, 136 * sc, 480 * sc);
        g.fillStyle = '#14532D'; g.fillRect(-514 * sc, -56 * sc, 42 * sc, 158 * sc);
        g.strokeStyle = '#38BDF8'; g.lineWidth = 11 * sc;
        g.beginPath(); g.moveTo(-446 * sc, 22 * sc); g.lineTo(-254 * sc, 22 * sc); g.stroke();
        g.strokeStyle = '#64748B'; g.lineWidth = 11 * sc;
        g.beginPath(); g.moveTo(-446 * sc, 146 * sc); g.lineTo(-254 * sc, 146 * sc); g.stroke();
        K.KALUPUR_ROADS.forEach((rd) => {
          g.strokeStyle = '#475569'; g.lineWidth = rd.width * sc + 2.2; g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath();
          rd.pts.forEach(([px, pz], idx) => { if (idx === 0) g.moveTo(px * sc, pz * sc); else g.lineTo(px * sc, pz * sc); });
          g.stroke();
        });
        K.KALUPUR_ROADS.forEach((rd) => {
          g.strokeStyle = '#212632'; g.lineWidth = rd.width * sc; g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath();
          rd.pts.forEach(([px, pz], idx) => { if (idx === 0) g.moveTo(px * sc, pz * sc); else g.lineTo(px * sc, pz * sc); });
          g.stroke();
          if (rd.brts || rd.style === 'brts') {
            g.save(); g.strokeStyle = '#B91C1C'; g.lineWidth = Math.max(2.6, rd.width * sc * 0.34);
            g.stroke(); g.restore();
          } else if (rd.style === 'arterial' || rd.divider) {
            g.save(); g.strokeStyle = 'rgba(234, 179, 8, 0.45)'; g.lineWidth = 1.0; g.setLineDash([4, 4]);
            g.stroke(); g.restore();
          }
        });
        g.save(); g.strokeStyle = '#EF4444'; g.lineWidth = 1.8; g.setLineDash([4, 3]);
        g.beginPath();
        K.KALUPUR_MAP_BORDER.forEach((pt, idx) => { if (idx === 0) g.moveTo(pt.x * sc, pt.z * sc); else g.lineTo(pt.x * sc, pt.z * sc); });
        g.stroke(); g.restore();
        if (K.Map.railLoop && K.Map.railLoop.pts) {
          g.save(); g.strokeStyle = 'rgba(96, 165, 250, 0.78)'; g.lineWidth = 2.0; g.setLineDash([4, 3]);
          g.beginPath();
          K.Map.railLoop.pts.forEach((pt, idx) => { if (idx === 0) g.moveTo(pt.x * sc, pt.z * sc); else g.lineTo(pt.x * sc, pt.z * sc); });
          g.closePath(); g.stroke(); g.restore();
        }
        // Render Crisp Real Building Outlines on Kalupur Circular Radar!
        const amdAabbs = (K.Physics && K.Physics.banks && K.Physics.banks.ahmedabad)
          ? K.Physics.banks.ahmedabad.aabbs
          : (K.Physics ? K.Physics.aabbs : []);
        if (amdAabbs && amdAabbs.length) {
          g.fillStyle = 'rgba(38, 45, 58, 0.78)';
          g.strokeStyle = 'rgba(148, 163, 184, 0.42)';
          g.lineWidth = 0.85;
          for (let bi = 0; bi < amdAabbs.length; bi++) {
            const b = amdAabbs[bi];
            if (b.vehicleOnly) continue;
            const bw = b.maxX - b.minX, bd = b.maxZ - b.minZ;
            if (bw < 3.0 || bd < 3.0 || bw > 120 || bd > 120) continue;
            g.fillRect(b.minX * sc, b.minZ * sc, bw * sc, bd * sc);
            g.strokeRect(b.minX * sc, b.minZ * sc, bw * sc, bd * sc);
          }
        }
        K.LANDMARKS.forEach((lm) => {
          g.fillStyle = lm.color; g.beginPath(); g.arc(lm.x * sc, lm.z * sc, 2.8, 0, Math.PI * 2); g.fill();
        });
      }
      g.restore();
      const entry = { canvas: c, ox, oz, sc, logW, logH };
      this._mmCache[city] = entry;
      return entry;
    },

    renderMinimap() {
      if (!this._mmCanvas) this._mmCanvas = document.getElementById('minimap-canvas');
      const canvas = this._mmCanvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const W = 176, H = 176, sc = 0.72;
      const sx = canvas.width / W, sy = canvas.height / H;
      ctx.setTransform(sx, 0, 0, sy, 0, 0);
      const focusX = (K.Combat && K.Combat.droneActive) ? K.Combat.dronePos.x : K.Player.position.x;
      const focusZ = (K.Combat && K.Combat.droneActive) ? K.Combat.dronePos.z : K.Player.position.z;
      const isDxb = !!(K.World && K.World.isDubai());

      ctx.fillStyle = '#12151C'; ctx.fillRect(0, 0, W, H);
      const bg = this.getMinimapBgCache(isDxb ? 'dubai' : 'ahmedabad');
      ctx.drawImage(bg.canvas, W / 2 - (focusX * sc + bg.ox), H / 2 - (focusZ * sc + bg.oz), bg.logW, bg.logH);

      ctx.save(); ctx.translate(W / 2, H / 2);

      this.drawRadarDynamicEntities(ctx, focusX, focusZ, sc);

      if (isDxb) {
        if (K.DubaiHospital && K.DubaiHospital.ambulance) {
          const amb = K.DubaiHospital.ambulance;
          const dax = (amb.position.x - focusX) * sc, daz = (amb.position.z - focusZ) * sc;
          if (amb.state === 'dispatch' && amb.targetPatient) {
            ctx.save(); ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 2]);
            ctx.beginPath(); ctx.moveTo(dax, daz); ctx.lineTo((amb.targetPatient.pos.x - focusX) * sc, (amb.targetPatient.pos.z - focusZ) * sc); ctx.stroke(); ctx.restore();
          }
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(dax, daz, 4.0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#0EA5E9'; ctx.lineWidth = 1.8; ctx.stroke();
        }
        this.drawMapPoliceOverlay(ctx, (x, z) => ({ mx: (x - focusX) * sc, my: (z - focusZ) * sc }), sc);
        if (K.Map.activeWaypoint) {
          ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2; ctx.beginPath();
          ctx.arc((K.Map.activeWaypoint.x - focusX) * sc, (K.Map.activeWaypoint.z - focusZ) * sc, 5.5, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.rotate(-(K.Combat && K.Combat.droneActive ? K.Combat.droneYaw : K.Player.rotationY) + Math.PI);
        ctx.fillStyle = (K.Combat && K.Combat.droneActive) ? '#38BDF8' : '#FFFFFF';
        ctx.strokeStyle = '#090A0F'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, -7.5); ctx.lineTo(5.2, 5.5); ctx.lineTo(0, 2.8); ctx.lineTo(-5.2, 5.5); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
        return;
      }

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


      if (K.MFClinic && K.MFClinic.ambulance) {
        const amb = K.MFClinic.ambulance;
        const ax = (amb.position.x - focusX) * sc, az = (amb.position.z - focusZ) * sc;
        if (amb.state === 'dispatch' && amb.targetPatient) {
          ctx.save(); ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 2]);
          ctx.beginPath(); ctx.moveTo(ax, az); ctx.lineTo((amb.targetPatient.pos.x - focusX) * sc, (amb.targetPatient.pos.z - focusZ) * sc); ctx.stroke(); ctx.restore();
        }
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

      this.drawMapPoliceOverlay(ctx, (x, z) => ({ mx: (x - focusX) * sc, my: (z - focusZ) * sc }), sc);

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
      ctx.fillStyle = (K.Combat && K.Combat.droneActive) ? '#38BDF8' : '#FFFFFF';
      ctx.strokeStyle = '#090A0F'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, -7.5); ctx.lineTo(5.2, 5.5); ctx.lineTo(0, 2.8); ctx.lineTo(-5.2, 5.5); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    },

    // Smooth 60 FPS GTA Cash Counter Animation ($000,500 rolling up/down smoothly!)
    _displayCash: null,
    _lastRealCash: null,
    _cashDeltaTimer: 0,
    formatGtaCash(val) {
      const n = Math.max(0, Math.round(val));
      const raw = String(n).padStart(6, '0');
      return '$' + raw.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },
    tickSmoothCash(dt) {
      if (!K.Player) return;
      const target = K.Player.cash || 0;
      if (this._displayCash === null) {
        this._displayCash = target;
        this._lastRealCash = target;
      }
      if (target !== this._lastRealCash) {
        const diff = target - this._lastRealCash;
        this._lastRealCash = target;
        this._cashDeltaTimer = 2.0;
        if (!this._elCashDelta) this._elCashDelta = document.getElementById('gta-cash-delta');
        if (this._elCashDelta) {
          this._elCashDelta.textContent = `${diff >= 0 ? '+' : '-'}$${Math.abs(diff).toLocaleString('en-US')}`;
          this._elCashDelta.classList.remove('d-none', 'is-loss', 'is-gain');
          this._elCashDelta.classList.add(diff >= 0 ? 'is-gain' : 'is-loss');
        }
      }
      if (this._cashDeltaTimer > 0) {
        this._cashDeltaTimer -= dt;
        if (this._cashDeltaTimer <= 0 && this._elCashDelta) this._elCashDelta.classList.add('d-none');
      }
      const gap = target - this._displayCash;
      if (Math.abs(gap) > 0.4) {
        const step = gap * (1 - Math.exp(-8.5 * dt));
        this._displayCash += Math.abs(step) < 0.5 ? Math.sign(gap) * Math.min(Math.abs(gap), 1) : step;
      } else {
        this._displayCash = target;
      }
      if (!this._elGtaCash) this._elGtaCash = document.getElementById('gta-cash-counter');
      if (this._elGtaCash) {
        const txt = this.formatGtaCash(this._displayCash);
        if (this._elGtaCash.textContent !== txt) this._elGtaCash.textContent = txt;
      }
    },

    updateHUD() {
      // Health, Armor & Stamina Vitals (Synced to Both Top-Left & GTA Bottom-Left Radar Dock!)
      if (K.Combat) {
        const hpPct = Math.max(0, Math.min(100, K.Combat.health));
        const maxAr = K.Combat.getMaxArmor ? K.Combat.getMaxArmor() : 100;
        const arPct = Math.max(0, Math.min(100, (K.Combat.armor / maxAr) * 100));
        const stPct = Math.max(0, Math.min(100, typeof K.Combat.stamina === 'number' ? K.Combat.stamina : 100));

        document.getElementById('hud-hp-bar').style.width = `${hpPct}%`;
        document.getElementById('hud-hp-val').textContent = Math.round(hpPct);
        document.getElementById('hud-armor-bar').style.width = `${arPct}%`;
        document.getElementById('hud-armor-val').textContent = Math.round(K.Combat.armor);

        const rHp = document.getElementById('radar-hp-bar');
        const rAr = document.getElementById('radar-armor-bar');
        const rSt = document.getElementById('radar-stamina-bar');
        if (rHp) {
          rHp.style.width = `${hpPct}%`;
          rHp.classList.toggle('is-low', hpPct <= 30);
        }
        if (rAr) rAr.style.width = `${arPct}%`;
        if (rSt) {
          rSt.style.width = `${stPct}%`;
          rSt.classList.toggle('is-exhausted', !!K.Combat.staminaExhausted);
        }
      }


      document.getElementById('hud-friend-count').textContent = K.NPCs.getFriendCount();
      const inDxb = !!(K.World && K.World.isDubai());
      const aedVal = Math.floor(K.Player.cash / (K.AED_RATE || 25));
      document.getElementById('hud-cash').textContent = inDxb ? `AED ${aedVal} · ₹${K.Player.cash}` : `₹${K.Player.cash}`;
      const mCash = document.getElementById('hud-cash-mobile');
      if (mCash) mCash.textContent = inDxb ? `AED ${aedVal}` : `₹${K.Player.cash}`;
      document.getElementById('hud-coords').textContent = `${Math.round(K.Player.position.x)}, ${Math.round(K.Player.position.z)}`;
      const rcTag = document.getElementById('radar-city-tag');
      if (rcTag) rcTag.textContent = inDxb ? 'DUBAI' : 'KALUPUR';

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

      // Update Always-Visible Top-Right GTA 5 SVG Wanted Stars + Search-Mode Slow Flash + Radar Glow!
      const wStars = K.PoliceSystem.wantedStars;
      const isSearching = (wStars > 0 && (K.PoliceSystem.aiState === 'SEARCH' || !!K.PoliceSystem.evading));
      const gtaStarsBox = document.getElementById('gta-wanted-stars');
      if (gtaStarsBox) {
        gtaStarsBox.classList.toggle('is-wanted', wStars > 0);
        gtaStarsBox.classList.toggle('is-searching', isSearching);
        gtaStarsBox.querySelectorAll('.gta-star-svg').forEach((svg, idx) => {
          const on = idx < wStars;
          svg.classList.toggle('active', on);
          svg.classList.toggle('siren-alt', on && !isSearching && K.PoliceSystem.sirenPhase);
        });
      }
      const rFrame = document.getElementById('gta-radar-frame');
      if (rFrame) {
        rFrame.classList.toggle('radar-wanted-red', wStars > 0 && !isSearching && K.PoliceSystem.sirenPhase);
        rFrame.classList.toggle('radar-wanted-blue', wStars > 0 && !isSearching && !K.PoliceSystem.sirenPhase);
        rFrame.classList.toggle('radar-searching', isSearching);
      }

      const wPill = document.getElementById('wanted-pill');
      if (wStars > 0) {
        wPill.classList.remove('d-none');
        wPill.classList.toggle('is-evading', isSearching);
        document.querySelectorAll('#wanted-stars-box .wanted-star').forEach((st, idx) => {
          const on = idx < wStars;
          st.classList.toggle('active', on);
          st.classList.toggle('siren-alt', on && !isSearching && K.PoliceSystem.sirenPhase);
          st.classList.toggle('star-flash', on && isSearching && K.PoliceSystem.sirenPhase);
        });
        const mins = Math.floor(K.PoliceSystem.escapeTimer / 60);
        const secs = Math.floor(K.PoliceSystem.escapeTimer % 60);
        const tStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        let wStatus = isSearching ? `SEARCH ${tStr}` : 'PURSUIT';
        if (wStars === 1) wStatus = `SEARCH ${tStr}`;
        else if (!isSearching && wStars === 2) wStatus = 'PURSUIT · 2★';
        else if (!isSearching && wStars === 3) wStatus = 'CHASE · LATHI';
        else if (!isSearching && wStars === 4) wStatus = 'MILITARY · KILL';
        else if (!isSearching && wStars >= 5) wStatus = 'LOCKDOWN · KILL';
        document.getElementById('wanted-timer-text').textContent = wStatus;
        document.getElementById('wanted-units-text').textContent = `${K.PoliceSystem.cruisers.length}${wStars >= 4 ? 'MIL' : 'KTR'}${K.PoliceSystem.chopper ? '+AIR' : ''}`;
      } else {
        wPill.classList.add('d-none');
        wPill.classList.remove('is-evading');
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
            if (this.activeGig.id === 'sameer_delivery' && K.SameerTrading && K.SameerTrading.completeDelivery) {
              K.SameerTrading.completeDelivery(this.activeGig);
            } else {
              K.Player.addCash(this.activeGig.reward);
              K.AudioFX.cash();
              this.showToast(`Gig Completed! Earned +₹${this.activeGig.reward}`);
            }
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
        const nearDxbHosp = !!(inDxb && K.DubaiHospital && K.DubaiHospital.isNearHospital(K.Player.position));
        const nearZipline = !!(K.DubaiLife && K.DubaiLife.isNearZipline(K.Player.position));
        const nearDesertCamp = !!(K.DubaiLife && K.DubaiLife.isNearDesertCamp(K.Player.position));
        const luxAct = K.Luxury ? K.Luxury.getContextAction(K.Player.position) : null;
        const nearDxbFountain = inDxb && Math.hypot(K.Player.position.x - 34, K.Player.position.z - 34) < 18;
        const nearKarak = inDxb && Math.hypot(K.Player.position.x - 240, K.Player.position.z + 40) < 16;

        const canBoardNow = !!(nearVeh || nearFriendRide);
        const canActNow = !!(luxAct || nearHero || nearNpc || nearMinaret || nearManek || nearHosp || nearAtalCenter || nearZyrac || nearSameer || nearClinic || nearElev || nearKartRace || nearAmdGate || nearDxbGate || nearBurjLift || nearFrameLift || nearMotf || nearDxbHosp || nearZipline || nearDesertCamp || nearDxbFountain || nearKarak);
        // Always-Reachable Fixed Thumb Buttons (stay stably anchored, glow bright when context is ready!)
        if (tRide) {
          tRide.classList.remove('d-none');
          tRide.classList.toggle('t-highlight', canBoardNow);
          tRide.classList.toggle('t-idle-dim', !canBoardNow);
        }
        if (tTalk) {
          tTalk.classList.remove('d-none');
          tTalk.classList.toggle('t-highlight', canActNow);
          tTalk.classList.toggle('t-idle-dim', !canActNow);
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
        } else if (luxAct) {
          setPrompt('T', luxAct.desktop, luxAct.mobile);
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
        } else if (nearDxbHosp) {
          setPrompt('T', 'Dubai Healthcare Hospital (ER 998) · Dr. Nadia, ICU & Live Chat', 'Dubai ER 998');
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
          setPrompt('T', 'FM / MF Hospital · Live Comic Chat, Doctor & 3-Bed ICU', 'FM Hospital · Chat');
        } else if (nearSameer) {
          const sp = K.SameerTrading.getContextPrompt ? K.SameerTrading.getContextPrompt(K.Player.position) : null;
          setPrompt('T', sp ? sp.desktop : 'Shop Bakery & Cake Raw Materials at Sameer Trading Co.', sp ? sp.mobile : 'Shop Sameer Trading');
        } else if (nearZyrac) {
          const ap = K.Zyrac.activeProject;
          const wc = K.Zyrac.walkinClient;
          if (ap) {
            setPrompt('T', `ZYRAC Live Sprint (${Math.round(ap.progress * 100)}%) · Boost ${ap.title} [I: Big Wall]`, `Boost ${ap.category} (${Math.round(ap.progress * 100)}%)`);
          } else if (wc && wc.state !== 'leaving') {
            setPrompt('T', `ZYRAC HQ: Accept ${wc.category} for ${wc.name} (+₹${wc.payout}) [I: Big Wall]`, `Build ${wc.category} (+₹${wc.payout})`);
          } else {
            setPrompt('T', 'Open ZYRAC Studio HQ · Dev Team & Big Portfolio Wall [I: Next Slide]', 'ZYRAC Studio HQ');
          }
        } else if (nearAtalCenter) {
          setPrompt('T', 'Launch Atal Bridge Fountain & Kite Show! [I: LEDs]', 'Launch Fountain & Kite Show');
        } else if (nearVeh) {
          setPrompt('E', nearVeh.isTraffic ? `Hijack & Drive ${nearVeh.label}` : `Drive ${nearVeh.label}`, nearVeh.isTraffic ? `Take ${nearVeh.label}` : `Drive ${nearVeh.label}`);
        } else {
          prompt.classList.add('d-none');
        }
      } else {
        prompt.classList.add('d-none');
        if (tRide) { tRide.classList.remove('t-highlight'); tRide.classList.add('t-idle-dim'); }
        if (tTalk) { tTalk.classList.remove('t-highlight'); tTalk.classList.add('t-idle-dim'); }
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
      if (K.Luxury && K.Luxury.executeContextAction(K.Player.position)) return;
      if (K.World && K.World.isDubai() && K.Dubai) {
        if (Math.hypot(K.Player.position.x - 265, K.Player.position.z + 244) < 22) { K.World.flyTo('ahmedabad'); return; }
        if ((K.Player.position.y > 115 && Math.hypot(K.Player.position.x - 88, K.Player.position.z - 4) < 16) || Math.hypot(K.Player.position.x - 58, K.Player.position.z - 4) < 16) { K.Dubai.openBurjLiftModal(); return; }
        if ((K.Player.position.y > 75 && Math.abs(K.Player.position.x - 125) < 28 && Math.abs(K.Player.position.z + 345) < 8) || Math.hypot(K.Player.position.x - 125, K.Player.position.z + 333) < 16) { K.Dubai.useDubaiFrameLift(); return; }
        if (K.DubaiLife && K.DubaiLife.isNearZipline(K.Player.position)) { K.DubaiLife.startMarinaZipline(); return; }
        if (K.DubaiLife && K.DubaiLife.isNearDesertCamp(K.Player.position)) { K.DubaiLife.startDesertSafariRally(); return; }
        if (K.DubaiHospital && K.DubaiHospital.isNearHospital(K.Player.position)) { K.DubaiHospital.openHospitalModal(); return; }
        if (Math.hypot(K.Player.position.x + 42, K.Player.position.z + 128) < 20) { K.Dubai.triggerMuseumTour(); return; }
        if (Math.hypot(K.Player.position.x - 240, K.Player.position.z + 40) < 16) { K.Dubai.eatKarakChai(); return; }
        if (Math.hypot(K.Player.position.x - 34, K.Player.position.z - 34) < 18) { K.Dubai.triggerFountainShow(); if (K.DubaiLife) K.DubaiLife.triggerSkyDroneShow(); return; }
        this.showToast('Walk near Burj Khalifa Lift, Dubai Hospital ER 998, Penthouse, Dubai Frame, Museum, or Marina Zipline!');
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
        const aisle = K.SameerTrading.getNearestAisle ? K.SameerTrading.getNearestAisle(K.Player.position) : null;
        K.SameerTrading.openShopModal(aisle ? aisle.cat : null); return;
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
      this.showToast('Walk near FM / MF Hospital, Sameer Trading, ZYRAC HQ, Kalupur Loft, or any Local/Hero!');
    },

    handleBoardOrExitKey() {
      if (K.Combat && K.Combat.droneActive) { K.Combat.toggleDrone(false); return; }
      if (K.Multiplayer && K.Multiplayer.ridingAsPassenger) { K.Multiplayer.exitPassenger(); return; }
      if (!K.Player.currentVehicle && K.Multiplayer && K.Multiplayer.canBoardFriendRide()) {
        K.Multiplayer.togglePassenger(); return;
      }
      const res = K.Player.toggleVehicle();
      if (res && res.action === 'enter') this.showToast(`Driving ${res.vehicle.label}`);
      else if (!res) this.showToast((K.World && K.World.isDubai()) ? 'Move closer to any Supercar, Sky-Taxi, Dubai Metro, or Yacht to board!' : 'Move closer to any Vehicle, Express Train, Metro, or Friend’s Ride to board!');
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
          K.Player.teleport(31, -36);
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
          K.Player.teleport(31, -36);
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
      // Interactive Click / Tap Anywhere on Full Map to Set a Live GPS Waypoint!
      const fullMapCanvas = document.getElementById('fullmap-canvas');
      if (fullMapCanvas) {
        fullMapCanvas.style.cursor = 'crosshair';
        fullMapCanvas.addEventListener('click', (e) => {
          const rect = fullMapCanvas.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const u = (e.clientX - rect.left) / rect.width;
          const v = (e.clientY - rect.top) / rect.height;
          let wx, wz;
          if (K.World && K.World.isDubai()) {
            wx = u * 1100 - 530;
            wz = v * 900 - 450;
          } else {
            wx = u * 1020 - 535;
            wz = v * 670 - 195;
          }
          K.Map.setWaypoint('Custom GPS Pin', wx, wz);
          this.renderFullMap();
          this.showToast(`GPS Pin dropped at (${Math.round(wx)}, ${Math.round(wz)})!`);
          if (K.AudioFX) K.AudioFX.cash();
        });
      }
      // Real Ahmedabad MapData & OpenStreetMap Overpass API Controls
      const osmFetch = document.getElementById('btn-osm-fetch');
      if (osmFetch) osmFetch.addEventListener('click', () => {
        const sel = document.getElementById('map-osm-preset');
        if (K.MapData) K.MapData.loadFromOverpass(sel ? sel.value : 'kalupur');
      });
      const osmExport = document.getElementById('btn-osm-export');
      if (osmExport) osmExport.addEventListener('click', () => { if (K.MapData) K.MapData.exportJSON(); });
      const osmReset = document.getElementById('btn-osm-reset');
      if (osmReset) osmReset.addEventListener('click', () => { if (K.MapData) K.MapData.clearOsmOverlay(); });

      const mapGunToggle = document.getElementById('btn-map-toggle-weapons');
      if (mapGunToggle) {
        mapGunToggle.addEventListener('click', () => {
          this.showMapWeapons = !this.showMapWeapons;
          mapGunToggle.classList.toggle('btn-sandstone', this.showMapWeapons);
          mapGunToggle.classList.toggle('btn-subtle', !this.showMapWeapons);
          const count = (K.Weapons && K.Weapons.pickups) ? K.Weapons.pickups.filter((pk) => pk.city === (K.World ? K.World.activeCity : 'ahmedabad')).length : 0;
          mapGunToggle.innerHTML = this.showMapWeapons
            ? `<i class="bi bi-crosshair2 me-1"></i>Weapons ON (${count})`
            : `<i class="bi bi-crosshair2 me-1"></i>Weapons OFF`;
          this.renderFullMap();
        });
      }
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
        ['all', 'bollywood', 'f1', 'anime', 'marvel', 'dc'].forEach((k) => {
          const b = document.getElementById(`hero-filter-${k}`);
          if (b) b.className = `btn px-1 ${(f.toLowerCase() === k) ? 'btn-sandstone' : 'btn-subtle'}`;
        });
        this.refreshPhoneHeroes();
      };
      document.getElementById('hero-filter-all').addEventListener('click', () => setHFilter('All'));
      const bollyFilterBtn = document.getElementById('hero-filter-bollywood');
      if (bollyFilterBtn) bollyFilterBtn.addEventListener('click', () => setHFilter('Bollywood'));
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
        const stName = K.AudioFX.getRadioStationName ? K.AudioFX.getRadioStationName() : (on ? 'Radio On' : 'Radio Off');
        document.getElementById('m-radio-label').textContent = on ? stName.split(' ')[0] : 'Radio';
        document.getElementById('radio-label').textContent = stName;
        this.showToast(on ? `Radio Tuned: ${stName}` : 'Radio OFF');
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
        K.Player.position.set(48.5, 14.48, -36.5);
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
          try { if (navigator.vibrate) navigator.vibrate(14); } catch (_) {}
          tChute.classList.add('pressed');
          if (K.Aviation) K.Aviation.deployParachute();
          setTimeout(() => tChute.classList.remove('pressed'), 160);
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
      const phWardBtn = document.getElementById('phone-open-wardrobe');
      if (phWardBtn) phWardBtn.addEventListener('click', () => { this.togglePhone(false); if (K.Luxury) K.Luxury.openWardrobeModal(); });
      const phLoftBtn = document.getElementById('phone-go-loft');
      if (phLoftBtn) phLoftBtn.addEventListener('click', () => {
        this.togglePhone(false);
        if (K.World && K.World.isDubai()) {
          K.Player.teleport(46, 88);
          this.showToast('Arrived at Burj-View Sky Penthouse Lobby! Press T / ACT to buy or enter!');
        } else {
          K.Player.teleport(-48, -45);
          this.showToast('Arrived at Kalupur Tower Rooftop Loft Lobby! Press T / ACT to buy or enter!');
        }
      });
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

      // Dubai Healthcare Blvd Hospital (ER 998) Modal Controls & Live Comic Chat
      const dhDoc = document.getElementById('dxb-hosp-talk-doc');
      if (dhDoc) dhDoc.addEventListener('click', () => { if (K.DubaiHospital) K.DubaiHospital.sendHospitalChat('Marhaba Dr. Nadia!', 'doctor'); });
      const dhMed = document.getElementById('dxb-hosp-talk-med');
      if (dhMed) dhMed.addEventListener('click', () => { if (K.DubaiHospital) K.DubaiHospital.sendHospitalChat('Paramedic Tariq status?', 'compounder'); });
      const dhFull = document.getElementById('dxb-hosp-heal-full');
      if (dhFull) dhFull.addEventListener('click', () => { if (K.DubaiHospital) K.DubaiHospital.healPlayerFull(); });
      const dhQuick = document.getElementById('dxb-hosp-heal-quick');
      if (dhQuick) dhQuick.addEventListener('click', () => { if (K.DubaiHospital) K.DubaiHospital.healPlayerQuick(); });
      const dhAmb = document.getElementById('dxb-hosp-dispatch-amb');
      if (dhAmb) dhAmb.addEventListener('click', () => { if (K.DubaiHospital) { K.DubaiHospital.dispatchAmbulance(true); K.DubaiHospital.renderHospitalModal(); } });
      const dhForm = document.getElementById('dxb-hosp-chat-form');
      if (dhForm) {
        dhForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = document.getElementById('dxb-hosp-chat-input');
          if (inp && inp.value.trim() && K.DubaiHospital) {
            K.DubaiHospital.sendHospitalChat(inp.value.trim());
            inp.value = '';
          }
        });
      }
      document.querySelectorAll('[data-dxb-hosp-quick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (K.DubaiHospital) K.DubaiHospital.sendHospitalChat(btn.getAttribute('data-dxb-hosp-quick'));
        });
      });
      const mfcChatForm = document.getElementById('mfc-chat-form');
      if (mfcChatForm) {
        mfcChatForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = document.getElementById('mfc-chat-input');
          if (inp && inp.value.trim() && K.MFClinic) {
            K.MFClinic.sendHospitalChat(inp.value.trim());
            inp.value = '';
          }
        });
      }
      document.querySelectorAll('[data-mfc-quick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (K.MFClinic) K.MFClinic.sendHospitalChat(btn.getAttribute('data-mfc-quick'));
        });
      });

      // Universal NPC & Hero Modal Live Comic Chat Form
      const npcChatForm = document.getElementById('npc-chat-form');
      if (npcChatForm) {
        npcChatForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = document.getElementById('npc-chat-input');
          if (inp && inp.value.trim()) {
            this.sendModalComicChat(inp.value.trim());
            inp.value = '';
          }
        });
      }

      // Live World-Wide Comic Speech Bubble Chat Bar [B]
      const openComicBtn = document.getElementById('btn-open-comic-chat');
      if (openComicBtn) openComicBtn.addEventListener('click', () => this.toggleComicChat());
      const mComicBtn = document.getElementById('m-btn-comic-chat');
      if (mComicBtn) mComicBtn.addEventListener('click', () => { this.toggleMobileDrawer(false); this.toggleComicChat(true); });
      const closeComicBtn = document.getElementById('btn-close-comic-chat');
      if (closeComicBtn) closeComicBtn.addEventListener('click', () => this.toggleComicChat(false));
      const comicForm = document.getElementById('comic-chat-form');
      if (comicForm) {
        comicForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = document.getElementById('comic-chat-input');
          if (inp && inp.value.trim()) {
            this.sendLiveComicChat(inp.value.trim());
            inp.value = '';
          }
        });
      }
      document.querySelectorAll('[data-comic-quick]').forEach((btn) => {
        btn.addEventListener('click', () => this.sendLiveComicChat(btn.getAttribute('data-comic-quick')));
      });
      const samDelBtn = document.getElementById('sameer-deliver-btn');
      if (samDelBtn) samDelBtn.addEventListener('click', () => { if (K.SameerTrading) K.SameerTrading.startBakeryDelivery(); });
      const samCheckoutBtn = document.getElementById('sameer-checkout-btn');
      if (samCheckoutBtn) samCheckoutBtn.addEventListener('click', () => { if (K.SameerTrading) K.SameerTrading.checkoutCart(); });
      const samClearBtn = document.getElementById('sameer-clear-cart-btn');
      if (samClearBtn) samClearBtn.addEventListener('click', () => { if (K.SameerTrading) K.SameerTrading.clearCart(); });
      const samRestockBtn = document.getElementById('sameer-restock-btn');
      if (samRestockBtn) samRestockBtn.addEventListener('click', () => { if (K.SameerTrading) K.SameerTrading.restockAll(true); });
      ['catalog', 'orders', 'bag', 'chat'].forEach((tb) => {
        const b = document.getElementById(`sameer-tab-${tb}`);
        if (b) b.addEventListener('click', () => {
          if (K.SameerTrading) { K.SameerTrading.activeTab = tb; K.SameerTrading.renderShopModal(); }
        });
      });
      const samSearch = document.getElementById('sameer-search-input');
      if (samSearch) samSearch.addEventListener('input', (e) => {
        if (K.SameerTrading) { K.SameerTrading.searchQuery = e.target.value || ''; K.SameerTrading.renderShopModal(); }
      });
      const samChatForm = document.getElementById('sameer-chat-form');
      if (samChatForm) {
        samChatForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = document.getElementById('sameer-chat-input');
          if (inp && inp.value.trim() && K.SameerTrading) {
            K.SameerTrading.sendShopChat(inp.value.trim());
            inp.value = '';
          }
        });
      }
      document.querySelectorAll('[data-sameer-quick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (K.SameerTrading) K.SameerTrading.sendShopChat(btn.getAttribute('data-sameer-quick'));
        });
      });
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
          K.Player.teleport(31, -36);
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
      // KTR Customs Garage & "Meter Down!" Crazy Rixa / Dubai VIP Chauffeur Controls
      const openCustoms = (tab) => {
        this.toggleMobileDrawer(false);
        if (this.phoneOpen) this.togglePhone(false);
        if (K.Customs) K.Customs.openModal(tab);
      };
      const btnCustoms = document.getElementById('btn-open-customs');
      if (btnCustoms) btnCustoms.addEventListener('click', () => openCustoms());
      const mBtnCustoms = document.getElementById('m-btn-customs');
      if (mBtnCustoms) mBtnCustoms.addEventListener('click', () => openCustoms());
      ['mod', 'meter'].forEach((tb) => {
        const b = document.getElementById(`customs-tab-${tb}`);
        if (b) b.addEventListener('click', () => { if (K.Customs) { K.Customs.activeTab = tb; K.Customs.renderModal(); } });
      });
      const cHyd = document.getElementById('customs-hyd-btn');
      if (cHyd) cHyd.addEventListener('click', () => { if (K.Customs) K.Customs.installHydraulics(); });
      const cPlateForm = document.getElementById('customs-plate-form');
      if (cPlateForm) {
        cPlateForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = document.getElementById('customs-plate-input');
          if (inp && K.Customs) K.Customs.applyCustomPlate(inp.value);
        });
      }
      const cMeterBtn = document.getElementById('customs-meter-toggle');
      if (cMeterBtn) cMeterBtn.addEventListener('click', () => {
        if (!K.Customs) return;
        if (K.Customs.meterActive) K.Customs.stopMeterMode(false);
        else K.Customs.startMeterMode();
      });
      // Activities Hub (Races, Heists & Turf, 20 Collectibles, Challenges & PNG Flex Card!)
      const openHub = (tab) => {
        this.toggleMobileDrawer(false);
        if (this.phoneOpen) this.togglePhone(false);
        if (K.Gameplay) K.Gameplay.openHub(tab);
      };
      const mHub = document.getElementById('m-btn-hub');
      if (mHub) mHub.addEventListener('click', () => openHub());
      const dHub = document.getElementById('btn-open-hub');
      if (dHub) dHub.addEventListener('click', () => openHub());
      ['races', 'heists', 'collectibles', 'challenges', 'flex'].forEach((tb) => {
        const b = document.getElementById(`hub-tab-${tb}`);
        if (b) b.addEventListener('click', () => { if (K.Gameplay) { K.Gameplay.activeHubTab = tb; K.Gameplay.renderHubModal(); } });
      });
      const dlFlex = document.getElementById('hub-download-flex');
      if (dlFlex) dlFlex.addEventListener('click', () => { if (K.Gameplay) K.Gameplay.downloadFlexCard(); });
      const sqDis = document.getElementById('sq-dismiss-btn');
      if (sqDis) sqDis.addEventListener('click', () => { if (K.Gameplay) K.Gameplay.dismissStarter(); });
      const rQuit = document.getElementById('race-hud-quit');
      if (rQuit) rQuit.addEventListener('click', () => { if (K.Races) K.Races.abortRace(false); });
      const hQuit = document.getElementById('heist-hud-quit');
      if (hQuit) hQuit.addEventListener('click', () => { if (K.Heists) K.Heists.abort(false); });

      const mStop = document.getElementById('meter-hud-stop');
      if (mStop) mStop.addEventListener('click', () => { if (K.Customs) K.Customs.stopMeterMode(false); });

      const zmVip = document.getElementById('zm-vip-cheat');
      if (zmVip) zmVip.addEventListener('click', () => {
        if (K.Cheats) K.Cheats.applyCode('ZYRACFREE');
        if (this.zyracModal) this.zyracModal.hide();
      });

      // ZYRAC Studio HQ Live Command Center Tabs, Project Sprint, Dev Upgrades, Big Display & Office Chat!
      ['desk', 'devs', 'portfolio', 'chat'].forEach((tb) => {
        const b = document.getElementById(`zm-tab-${tb}`);
        if (b) b.addEventListener('click', () => {
          if (K.Zyrac) { K.Zyrac.activeModalTab = tb; K.Zyrac.syncStudioModalUI(); }
        });
      });
      const zmAcc = document.getElementById('zm-accept-project');
      if (zmAcc) zmAcc.addEventListener('click', () => { if (K.Zyrac) K.Zyrac.acceptWalkinProject(); });
      const zmUp = document.getElementById('zm-upgrade-devs');
      if (zmUp) zmUp.addEventListener('click', () => { if (K.Zyrac) K.Zyrac.upgradeDevTeam(); });
      const zmNextWall = document.getElementById('zm-next-wall-slide');
      if (zmNextWall) zmNextWall.addEventListener('click', () => {
        if (K.Zyrac) { K.Zyrac.cycleBigDisplay(); K.Zyrac.syncStudioModalUI(); }
      });
      const zmChatForm = document.getElementById('zm-chat-form');
      if (zmChatForm) {
        zmChatForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = document.getElementById('zm-chat-input');
          if (inp && inp.value.trim() && K.Zyrac) {
            K.Zyrac.sendStudioChat(inp.value.trim());
            inp.value = '';
          }
        });
      }
      document.querySelectorAll('[data-zm-quick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (K.Zyrac) K.Zyrac.sendStudioChat(btn.getAttribute('data-zm-quick'));
        });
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
        ['jump', 'flyDown', 'steerLeft', 'steerRight', 'gas', 'brake', 'drift', 'nitro', 'fire'].forEach((k) => { this.touchInput[k] = false; });
        this.touchInput.steerAnalog = 0;
        document.querySelectorAll('#mobile-controls .pressed, #mobile-controls .active').forEach((el) => {
          if (el.id !== 't-sprint-toggle') el.classList.remove('pressed', 'active');
        });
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
      // Mobile HIT / FIRE button with Full Pointer Capture (No Jitter Cutoff While Holding Full-Auto!)
      const tHitEl = document.getElementById('t-hit');
      if (tHitEl) {
        let hitPtr = null;
        const stopFire = (e) => {
          if (e && hitPtr !== null && e.pointerId !== undefined && e.pointerId !== hitPtr) return;
          hitPtr = null;
          this.touchInput.fire = false;
          tHitEl.classList.remove('active', 'pressed');
        };
        tHitEl.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          hitPtr = e.pointerId;
          try { tHitEl.setPointerCapture(e.pointerId); } catch (_) {}
          haptic(10);
          tHitEl.classList.add('active', 'pressed');
          this.touchInput.fire = true;
          const cy = K.Main && K.Main.getCameraYaw ? K.Main.getCameraYaw() : (K.Player.rotationY + Math.PI);
          const cp = K.Main && K.Main.getCameraPitch ? K.Main.getCameraPitch() : 0.25;
          if (K.Weapons && K.Weapons.isGunEquipped()) {
            K.Weapons.triggerFire(cy, cp);
          } else if (K.Player.punchNearestLocal(cy, cp)) {
            this.showToast('Impact! Police alerted!');
          }
        });
        tHitEl.addEventListener('pointerup', stopFire);
        tHitEl.addEventListener('pointercancel', stopFire);
        tHitEl.addEventListener('lostpointercapture', stopFire);
      }
      bindTap('t-gun-cycle', () => { if (K.Weapons) K.Weapons.cycleWeapon(); });
      bindTap('t-reload-btn', () => { if (K.Weapons) K.Weapons.startReload(); });
      bindTap('t-bounce', () => { if (K.Customs) K.Customs.triggerHydraulicBounce(); });
      bindTap('t-horn', () => {
        if (K.Player.currentVehicle) {
          const cv = K.Player.currentVehicle;
          K.AudioFX.horn(cv.type, cv._customHorn || (K.Customs && K.Customs.activeHornId));
          K.Map.scatterPigeons(K.Player.position, 18);
          const ryT = K.Player.currentVehicle.rotationY;
          const hFwdT = new THREE.Vector3(Math.sin(ryT), 0, Math.cos(ryT));
          if (K.Crowds) K.Crowds.reactToHorn(K.Player.position, hFwdT, 18);
          if (K.Traffic && K.Traffic.reactToPlayerHorn) K.Traffic.reactToPlayerHorn(K.Player.position, hFwdT);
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

      // Unified Modern #interact-prompt Tap Handler (Zero stale coordinates — works for ALL Ahmedabad & Mega-Dubai spots!)
      document.getElementById('interact-prompt').addEventListener('click', () => {
        haptic(10);
        if (K.Player.currentVehicle) return;
        if (K.Multiplayer && K.Multiplayer.canBoardFriendRide()) { K.Multiplayer.togglePassenger(); return; }
        const nearVeh = K.Player.findNearestVehicle(4.5);
        if (nearVeh && nearVeh.isTrain) { this.handleBoardOrExitKey(); return; }
        if (K.Luxury && K.Luxury.getContextAction(K.Player.position)) { this.triggerContextAction(); return; }
        const inDxbTap = !!(K.World && K.World.isDubai());
        if (inDxbTap) {
          const p = K.Player.position;
          const hasDxbAct = (K.DubaiHospital && K.DubaiHospital.isNearHospital(p)) ||
            (K.DubaiLife && (K.DubaiLife.isNearZipline(p) || K.DubaiLife.isNearDesertCamp(p))) ||
            Math.hypot(p.x - 265, p.z + 244) < 22 ||
            ((p.y > 115 && Math.hypot(p.x - 88, p.z - 4) < 16) || Math.hypot(p.x - 58, p.z - 4) < 16) ||
            ((p.y > 75 && Math.abs(p.x - 125) < 28 && Math.abs(p.z + 345) < 8) || Math.hypot(p.x - 125, p.z + 333) < 16) ||
            Math.hypot(p.x + 42, p.z + 128) < 20 ||
            Math.hypot(p.x - 240, p.z + 40) < 16 ||
            Math.hypot(p.x - 34, p.z - 34) < 18;
          if (hasDxbAct) { this.triggerContextAction(); return; }
          this.handleBoardOrExitKey();
          return;
        }
        const nearHero = K.Superheroes ? K.Superheroes.findNearestWorldHero(K.Player.position, 4.8) : null;
        if (nearHero) { this.openHeroDialogue(nearHero); return; }
        const nearNpc = K.NPCs.findNearest(K.Player.position, 4.5);
        if (nearNpc) { this.openDialogue(nearNpc); return; }
        const p = K.Player.position;
        const hasAmdAct = Math.hypot(p.x - 156, p.z + 146) < 15 ||
          (K.MFClinic && K.MFClinic.isNearClinic(p)) ||
          (K.SameerTrading && K.SameerTrading.isNearShop(p)) ||
          (K.Zyrac && (K.Zyrac.isNearElevator(p) || K.Zyrac.isNearHQ(p))) ||
          (K.Kankaria && K.Kankaria.isNearKartStart(p)) ||
          (p.x > -436 && p.x < -264 && Math.abs(p.z - 22) < 10.5 && p.y > 0.6) ||
          Math.hypot(p.x + 44, p.z - 196) < 22 ||
          Math.hypot(p.x + 178, p.z + 119) < 12 ||
          Math.hypot(p.x - 186, p.z - 168) < 16;
        if (hasAmdAct) { this.triggerContextAction(); return; }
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
