window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const UI = {
    profileModal: null,
    mapModal: null,
    dialogueModal: null,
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
      joyX: 0, joyY: 0, joyMag: 0, sprintToggle: false, jump: false,
      steerLeft: false, steerRight: false, gas: false, brake: false, drift: false, nitro: false
    },

    defaultProfile() {
      return {
        name: 'Faiz', nick: '@faiz', home: 'Kalupur Tower', modelMode: 'procedural',
        bio: 'Cruising Kalupur Tower, Tankshal & Manek Chowk with my cat.',
        skin: '#d99b66', shirt: '#D95D39', pants: '#1E2430',
        catName: 'Milo', catCoat: 'Ginger', catCollar: '#E29B47',
        cash: 500, health: 100, armor: 50,
        friendships: {}, completedMissions: [],
        unlockedRides: { superbike: false, hypercar: false },
        businesses: {}, vaultCash: 0, activeHeroId: null
      };
    },

    loadSave() {
      try {
        const raw = localStorage.getItem(K.STORAGE_KEY);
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
          activeHeroId: K.Superheroes ? K.Superheroes.activeHeroId : null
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
      }

      this.fillProfileForm(profile);
      this.syncProfileHUD(profile);
      this.populateLandmarkList();
      this.bindDOMEvents(scene);
      this.setupMobileTouchControls(domElement);
    },

    showToast(msg) {
      const area = document.getElementById('toast-area');
      if (!area) return;
      const div = document.createElement('div');
      div.className = 'toast show align-items-center text-bg-dark border border-secondary mb-2';
      div.style.pointerEvents = 'auto';
      div.innerHTML = `<div class="d-flex"><div class="toast-body small">${msg}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
      area.appendChild(div);
      setTimeout(() => div.remove(), 3400);
    },

    showAreaBanner(area) {
      if (area === this.lastArea) return;
      this.lastArea = area;
      const el = document.getElementById('hud-area-name');
      if (el) el.innerHTML = `<i class="bi bi-geo-alt me-1"></i>${area}`;
      const banner = document.getElementById('area-banner');
      document.getElementById('area-banner-title').textContent = area.toUpperCase();
      banner.classList.add('show');
      clearTimeout(this.bannerTimeout);
      this.bannerTimeout = setTimeout(() => banner.classList.remove('show'), 2200);
    },

    syncProfileHUD(p) {
      const initChar = (p.name || 'F').charAt(0).toUpperCase();
      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setTxt('hud-avatar', initChar); setTxt('hud-player-name', p.name); setTxt('hud-player-nick', p.nick);
      setTxt('hud-cat-name', p.catName); setTxt('phone-avatar', initChar);
      setTxt('phone-player-name', p.name); setTxt('phone-player-nick', p.nick);
      setTxt('phone-player-bio', p.bio); setTxt('phone-player-home', p.home);
      setTxt('phone-cat-name', p.catName); setTxt('phone-cat-coat', p.catCoat);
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
      document.getElementById('input-cat-name').value = p.catName;
      document.getElementById('input-cat-coat').value = p.catCoat;
      document.getElementById('input-cat-collar').value = p.catCollar;
    },

    syncMobileControlMode() {
      const mc = document.getElementById('mobile-controls');
      if (!mc) return;
      const driving = !!K.Player.currentVehicle;
      document.getElementById('touch-foot-left').classList.toggle('d-none', driving);
      document.getElementById('touch-foot-right').classList.toggle('d-none', driving);
      document.getElementById('touch-drive-left').classList.toggle('d-none', !driving);
      document.getElementById('touch-drive-right').classList.toggle('d-none', !driving);
      const isTrain = !!(K.Player.currentVehicle && K.Player.currentVehicle.isTrain);
      const isBoat = !!(K.Player.currentVehicle && K.Player.currentVehicle.isWatercraft);
      document.getElementById('t-steer-left').classList.toggle('d-none', isTrain);
      document.getElementById('t-steer-right').classList.toggle('d-none', isTrain);
      const gasBtn = document.getElementById('t-gas');
      const driftBtn = document.getElementById('t-drift');
      if (gasBtn) gasBtn.innerHTML = `<i class="bi bi-caret-up-fill"></i>${isBoat ? 'THROTTLE' : 'GAS'}`;
      if (driftBtn) driftBtn.innerHTML = `<i class="bi bi-slash-circle"></i>${isBoat ? 'CARVE' : 'DRIFT'}`;
      this.touchInput.steerLeft = false; this.touchInput.steerRight = false;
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

    togglePhone(forceState) {
      this.phoneOpen = typeof forceState === 'boolean' ? forceState : !this.phoneOpen;
      document.getElementById('smartphone-overlay').classList.toggle('d-none', !this.phoneOpen);
      document.getElementById('mobile-more-menu').classList.add('d-none');
      if (this.phoneOpen) {
        this.refreshPhoneMissions();
        this.refreshPhoneHeroes();
        this.refreshPhoneEmpire();
        this.refreshPhoneFriends();
        this.refreshPhoneGigs();
        this.refreshPhoneUnlocks();
        document.getElementById('phone-cash-val').textContent = `₹${K.Player.cash}`;
        document.getElementById('phone-clear-wanted-btn').classList.toggle('d-none', K.PoliceSystem.wantedStars === 0);
        const hasFlat = !!(K.Player.currentVehicle && K.Player.currentVehicle.flatTires);
        document.getElementById('phone-repair-tires-btn').classList.toggle('d-none', !hasFlat);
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
      document.getElementById('npc-modal-status').textContent = hero.universe === 'Anime' ? 'Anime Legend' : hero.universe === 'DC' ? 'DC Legend' : 'Marvel Hero';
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
        const isDC = h.universe === 'DC';
        const isAnime = h.universe === 'Anime';
        const badgeCls = isAnime ? 'bg-primary' : isDC ? 'bg-info text-dark' : 'bg-danger';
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
          K.Map.setWaypoint(b.name, b.x, b.z);
          this.showToast(`GPS set to ${b.name}`);
          this.togglePhone(false);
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
            K.Map.setWaypoint(r.name, -6, -54);
            this.showToast(`GPS set to your ${r.name} at Kalupur Tower!`);
            this.togglePhone(false);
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
          K.Map.setWaypoint(n.name, n.pos.x, n.pos.z);
          this.showToast(`GPS set to ${n.name}`);
          this.togglePhone(false);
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
          if (K.Missions.activeMission) K.Missions.abortMission();
          this.activeGig = g;
          K.Map.setWaypoint(g.title, g.x, g.z);
          this.showToast(`Gig started: ${g.title} (+₹${g.reward})`);
          this.togglePhone(false);
        });
        box.appendChild(tile);
      });
    },

    populateLandmarkList() {
      const box = document.getElementById('map-landmark-list');
      box.innerHTML = '';
      K.LANDMARKS.forEach((lm) => {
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
          K.Cat.callToPlayer(K.Player.position);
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
      const toM = (x, z) => ({ mx: ((x + 535) / 795) * W, my: ((z + 195) / 450) * H });

      ctx.fillStyle = '#141720'; ctx.fillRect(0, 0, W, H);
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

      K.KALUPUR_ROADS.forEach((rd) => {
        ctx.strokeStyle = '#334155'; ctx.lineWidth = rd.width * 0.45; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        rd.pts.forEach(([px, pz], idx) => { const m = toM(px, pz); if (idx === 0) ctx.moveTo(m.mx, m.my); else ctx.lineTo(m.mx, m.my); });
        ctx.stroke();
      });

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

      // Live Sabarmati River Channel, Flower Park & Bridges on Radar Minimap
      ctx.fillStyle = '#0B4F6C';
      ctx.fillRect((-418 - focusX) * sc, (-220 - focusZ) * sc, 136 * sc, 480 * sc);
      ctx.fillStyle = '#14532D';
      ctx.fillRect((-514 - focusX) * sc, (-56 - focusZ) * sc, 42 * sc, 158 * sc);
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 11 * sc;
      ctx.beginPath(); ctx.moveTo((-446 - focusX) * sc, (22 - focusZ) * sc); ctx.lineTo((-254 - focusX) * sc, (22 - focusZ) * sc); ctx.stroke();
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 11 * sc;
      ctx.beginPath(); ctx.moveTo((-446 - focusX) * sc, (146 - focusZ) * sc); ctx.lineTo((-254 - focusX) * sc, (146 - focusZ) * sc); ctx.stroke();

      K.KALUPUR_ROADS.forEach((rd) => {
        ctx.strokeStyle = '#2B313E'; ctx.lineWidth = rd.width * sc; ctx.lineCap = 'round';
        ctx.beginPath();
        rd.pts.forEach(([px, pz], idx) => {
          const x = (px - focusX) * sc, y = (pz - focusZ) * sc;
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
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

      if (K.Map.trainObj) {
        const tx = (K.Map.trainObj.position.x - focusX) * sc;
        const tz = (K.Map.trainObj.position.z - focusZ) * sc;
        ctx.fillStyle = '#60A5FA'; ctx.fillRect(tx - 2.5, tz - 12, 5, 24);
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

      ctx.fillStyle = '#F59E0B'; ctx.beginPath();
      ctx.arc((K.Cat.position.x - focusX) * sc, (K.Cat.position.z - focusZ) * sc, 2.6, 0, Math.PI * 2); ctx.fill();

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

      document.getElementById('hud-cat-level').textContent = K.Cat.level;
      document.getElementById('hud-cat-bar').style.width = `${K.Cat.bondXP}%`;
      document.getElementById('hud-cat-mood').textContent = K.Cat.mood;
      document.getElementById('phone-cat-level').textContent = K.Cat.level;
      document.getElementById('phone-cat-bar').style.width = `${K.Cat.bondXP}%`;
      document.getElementById('hud-friend-count').textContent = K.NPCs.getFriendCount();
      document.getElementById('hud-cash').textContent = `₹${K.Player.cash}`;
      const mCash = document.getElementById('hud-cash-mobile');
      if (mCash) mCash.textContent = `₹${K.Player.cash}`;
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
        document.getElementById('wanted-units-text').textContent = `${K.PoliceSystem.cruisers.length}PCR${K.PoliceSystem.chopper ? '+AIR' : ''}`;
      } else {
        wPill.classList.add('d-none');
      }

      const speedo = document.getElementById('speedometer-card');
      if (K.Player.currentVehicle || (K.Multiplayer && K.Multiplayer.ridingAsPassenger)) {
        speedo.classList.remove('d-none');
        if (K.Multiplayer && K.Multiplayer.ridingAsPassenger) {
          document.getElementById('vehicle-label').textContent = `${K.Multiplayer.remote.name}'s ${K.Multiplayer.remote.vehType || 'Ride'}`;
          document.getElementById('speed-val').textContent = Math.round(K.Multiplayer.remote.speed * 2.4);
          document.getElementById('drift-pill').classList.add('d-none');
          document.getElementById('flat-tire-pill').classList.add('d-none');
          document.getElementById('slick-pill').classList.add('d-none');
          document.getElementById('vehicle-passengers-note').innerHTML = `<i class="bi bi-people-fill text-info me-1"></i>Riding Passenger [E to Exit]`;
        } else {
          document.getElementById('vehicle-label').textContent = K.Player.currentVehicle.label;
          document.getElementById('speed-val').textContent = Math.round(K.Player.speed * 2.4);
          document.getElementById('drift-pill').classList.toggle('d-none', !K.Player.currentVehicle.isDrifting);
          document.getElementById('flat-tire-pill').classList.toggle('d-none', !K.Player.currentVehicle.flatTires);
          document.getElementById('slick-pill').classList.toggle('d-none', !K.Weather.isWet() || K.Player.currentVehicle.isTrain || K.Player.currentVehicle.isWatercraft);
          const flEl = document.getElementById('float-pill');
          if (flEl) {
            const floating = !!(K.Player.currentVehicle.isWatercraft || K.Player.currentVehicle.isFloating);
            flEl.classList.toggle('d-none', !floating);
            flEl.textContent = K.Player.currentVehicle.isWatercraft ? 'WATERCRAFT' : 'FLOATING';
          }
          const paxCount = K.NPCs.hangoutIds.length;
          document.getElementById('vehicle-passengers-note').innerHTML =
            `<i class="bi bi-heart-fill text-warning me-1"></i>Cat${paxCount > 0 ? ` + ${paxCount} friend${paxCount > 1 ? 's' : ''}` : ''} aboard`;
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
          if (this.activeGig && this.activeGig.title === K.Map.activeWaypoint.name) {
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
        const nearMinaret = Math.hypot(K.Player.position.x - 186, K.Player.position.z - 168) < 16;
        const nearManek = Math.hypot(K.Player.position.x + 44, K.Player.position.z - 196) < 22;
        const nearHosp = Math.hypot(K.Player.position.x + 178, K.Player.position.z + 119) < 12;
        const nearAtalCenter = K.Player.position.x > -436 && K.Player.position.x < -264 && Math.abs(K.Player.position.z - 22) < 9.5 && K.Player.position.y > 0.8;

        if (tRide) tRide.classList.toggle('t-highlight', !!(nearVeh || nearFriendRide));
        if (tTalk) tTalk.classList.toggle('t-highlight', !!(nearHero || nearNpc || nearMinaret || nearManek || nearHosp || nearAtalCenter));

        if (nearFriendRide) {
          prompt.classList.remove('d-none');
          document.getElementById('interact-key').textContent = 'E';
          document.getElementById('interact-text').textContent = `Ride Passenger with ${K.Multiplayer.remote.name}`;
        } else if (nearVeh && nearVeh.isTrain) {
          prompt.classList.remove('d-none');
          document.getElementById('interact-key').textContent = 'E';
          document.getElementById('interact-text').textContent = 'Board & Drive Express Train';
        } else if (nearHero) {
          prompt.classList.remove('d-none');
          document.getElementById('interact-key').textContent = 'T';
          document.getElementById('interact-text').textContent = `Meet / Play as ${nearHero.name} (${nearHero.universe})`;
        } else if (nearNpc) {
          prompt.classList.remove('d-none');
          document.getElementById('interact-key').textContent = 'T';
          document.getElementById('interact-text').textContent = `Talk to ${nearNpc.name}`;
        } else if (nearManek) {
          prompt.classList.remove('d-none');
          document.getElementById('interact-key').textContent = 'T';
          document.getElementById('interact-text').textContent = 'Eat Manek Chowk Pav Bhaji & Kulfi (₹40)';
        } else if (nearHosp) {
          prompt.classList.remove('d-none');
          document.getElementById('interact-key').textContent = 'T';
          document.getElementById('interact-text').textContent = 'Civil Hospital Heal & Armor Refill (₹60)';
        } else if (nearMinaret) {
          prompt.classList.remove('d-none');
          document.getElementById('interact-key').textContent = 'T';
          document.getElementById('interact-text').textContent = 'Shake Jhulta Minara!';
        } else if (nearAtalCenter) {
          prompt.classList.remove('d-none');
          document.getElementById('interact-key').textContent = 'T';
          document.getElementById('interact-text').textContent = 'Launch Atal Bridge Fountain & Kite Show! [I: LEDs]';
        } else if (nearVeh) {
          prompt.classList.remove('d-none');
          document.getElementById('interact-key').textContent = 'E';
          document.getElementById('interact-text').textContent = nearVeh.isTraffic ? `Hijack & Drive ${nearVeh.label}` : `Drive ${nearVeh.label}`;
        } else {
          prompt.classList.add('d-none');
        }
      } else {
        prompt.classList.add('d-none');
        if (tRide) tRide.classList.remove('t-highlight');
        if (tTalk) tTalk.classList.remove('t-highlight');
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
      const nearHero = K.Superheroes ? K.Superheroes.findNearestWorldHero(K.Player.position, 4.8) : null;
      if (nearHero) { this.openHeroDialogue(nearHero); return; }
      const nearNpc = K.NPCs.findNearest(K.Player.position, 4.6);
      if (nearNpc) { this.openDialogue(nearNpc); return; }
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
          catName: document.getElementById('input-cat-name').value.trim() || 'Milo',
          catCoat: document.getElementById('input-cat-coat').value,
          catCollar: document.getElementById('input-cat-collar').value,
          isFirstTime: false
        };
        if (modeChanged) K.Player.setModelMode(this.profile.modelMode, this.profile);
        else K.Player.buildAvatar(this.profile);
        K.Cat.buildCat(scene, this.profile);
        if (K.Businesses) K.Businesses.syncOwned3DMarkers();
        if (homeChanged) {
          const sp = K.SPAWN_POINTS[this.profile.home] || K.SPAWN_POINTS['Kalupur Tower'];
          K.Player.teleport(sp.x, sp.z);
          K.Cat.callToPlayer(K.Player.position);
        }
        this.syncProfileHUD(this.profile);
        this.saveGame();
        if (this.profileModal) this.profileModal.hide();
        this.showToast(`Profile saved for ${this.profile.name} & ${this.profile.catName}`);
      });

      const handleGLB = (e) => {
        const f = e.target.files[0];
        if (f) K.Player.loadPlayerGLB(URL.createObjectURL(f), f.name);
        document.getElementById('mobile-more-menu').classList.add('d-none');
      };
      document.getElementById('quick-glb-input').addEventListener('change', handleGLB);
      document.getElementById('mobile-glb-input').addEventListener('change', handleGLB);

      document.getElementById('btn-time-toggle').addEventListener('click', () => K.Main.cycleTimeMode());
      document.getElementById('btn-weather-toggle').addEventListener('click', () => K.Weather.cycle());
      document.getElementById('btn-flood-toggle').addEventListener('click', () => K.Flood.cyclePreset());
      document.getElementById('pill-summon-jetski').addEventListener('click', () => K.Flood.summonWatercraft('Jet Ski'));
      document.getElementById('pill-summon-boat').addEventListener('click', () => K.Flood.summonWatercraft('Speedboat'));
      document.getElementById('m-btn-jetski').addEventListener('click', () => {
        document.getElementById('mobile-more-menu').classList.add('d-none');
        K.Flood.summonWatercraft('Jet Ski');
      });
      document.getElementById('m-btn-boat').addEventListener('click', () => {
        document.getElementById('mobile-more-menu').classList.add('d-none');
        K.Flood.summonWatercraft('Speedboat');
      });
      document.getElementById('m-btn-boat-race').addEventListener('click', () => {
        document.getElementById('mobile-more-menu').classList.add('d-none');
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
        K.Player.teleport(-252, 22);
        K.Cat.callToPlayer(K.Player.position);
        this.showToast('Arrived at Atal Foot Overbridge — Sabarmati Riverfront!');
        this.togglePhone(false);
      });
      document.getElementById('phone-atal-led').addEventListener('click', () => K.Riverfront.cycleLEDMode());
      document.getElementById('phone-atal-fountain').addEventListener('click', () => { K.Riverfront.triggerFountainAndKiteShow(); this.togglePhone(false); });
      document.getElementById('m-btn-atal-led').addEventListener('click', () => {
        document.getElementById('mobile-more-menu').classList.add('d-none');
        K.Riverfront.cycleLEDMode();
      });
      document.getElementById('m-btn-atal-fountain').addEventListener('click', () => {
        document.getElementById('mobile-more-menu').classList.add('d-none');
        K.Riverfront.triggerFountainAndKiteShow();
      });
      document.querySelectorAll('[data-spawn-veh]').forEach((btn) => {
        btn.addEventListener('click', () => {
          K.Player.spawnAnyVehicle(btn.getAttribute('data-spawn-veh'));
          this.togglePhone(false);
        });
      });
      document.getElementById('btn-open-map').addEventListener('click', () => {
        document.getElementById('mobile-more-menu').classList.add('d-none');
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
      document.getElementById('gadget-cracker-btn').addEventListener('click', () => K.Combat.throwFirecracker());
      document.getElementById('gadget-drone-btn').addEventListener('click', () => K.Combat.toggleDrone());
      // Superheroes Buttons & Phone Roster Filters
      document.getElementById('gadget-hero-switch-btn').addEventListener('click', () => K.Superheroes.cycleHero());
      document.getElementById('gadget-hero-power-btn').addEventListener('click', () => K.Superheroes.useSuperpower());
      document.getElementById('m-btn-hero-switch').addEventListener('click', () => {
        document.getElementById('mobile-more-menu').classList.add('d-none');
        K.Superheroes.cycleHero();
      });
      document.getElementById('m-btn-hero-power').addEventListener('click', () => {
        document.getElementById('mobile-more-menu').classList.add('d-none');
        K.Superheroes.useSuperpower();
      });
      document.getElementById('btn-hero-reset-faiz').addEventListener('click', () => {
        K.Superheroes.equipHero(null);
        this.refreshPhoneHeroes();
      });
      document.getElementById('gadget-anime-transform-btn').addEventListener('click', () => K.Anime.triggerTransform());
      document.getElementById('m-btn-anime-transform').addEventListener('click', () => {
        document.getElementById('mobile-more-menu').classList.add('d-none');
        K.Anime.triggerTransform();
      });
      const setHFilter = (f) => {
        this.heroFilter = f;
        ['all', 'anime', 'marvel', 'dc'].forEach((k) => {
          const b = document.getElementById(`hero-filter-${k}`);
          if (b) b.className = `btn px-1 ${(f.toLowerCase() === k) ? 'btn-sandstone' : 'btn-subtle'}`;
        });
        this.refreshPhoneHeroes();
      };
      document.getElementById('hero-filter-all').addEventListener('click', () => setHFilter('All'));
      document.getElementById('hero-filter-anime').addEventListener('click', () => setHFilter('Anime'));
      document.getElementById('hero-filter-marvel').addEventListener('click', () => setHFilter('Marvel'));
      document.getElementById('hero-filter-dc').addEventListener('click', () => setHFilter('DC'));


      const moreMenu = document.getElementById('mobile-more-menu');
      document.getElementById('btn-mobile-more').addEventListener('click', () => moreMenu.classList.toggle('d-none'));
      document.getElementById('m-btn-drone').addEventListener('click', () => { moreMenu.classList.add('d-none'); K.Combat.toggleDrone(); });
      document.getElementById('m-btn-cracker').addEventListener('click', () => { moreMenu.classList.add('d-none'); K.Combat.throwFirecracker(); });
      document.getElementById('m-btn-bat').addEventListener('click', () => {
        moreMenu.classList.add('d-none');
        K.Combat.setGadget(K.Combat.activeGadget === 'bat' ? 'fists' : 'bat');
      });
      document.getElementById('m-btn-sv').addEventListener('click', () => { moreMenu.classList.add('d-none'); this.toggleStreetView(); });
      document.getElementById('m-btn-photo').addEventListener('click', () => { moreMenu.classList.add('d-none'); this.togglePhotoMode(true); });
      document.getElementById('m-btn-profile').addEventListener('click', () => { moreMenu.classList.add('d-none'); if (this.profileModal) this.profileModal.show(); });
      document.getElementById('m-btn-touch').addEventListener('click', () => { moreMenu.classList.add('d-none'); this.setTouchVisible(!this.touchVisible); });
      document.getElementById('m-btn-radio').addEventListener('click', () => {
        const on = K.AudioFX.toggleRadio();
        document.getElementById('m-radio-label').textContent = on ? 'Radio On' : 'Radio';
        document.getElementById('radio-label').textContent = on ? 'Radio On' : 'Radio Off';
        this.showToast(on ? 'Amdavad Street Radio ON' : 'Radio OFF');
        moreMenu.classList.add('d-none');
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

      // Busted & Wasted Respawn
      document.getElementById('btn-busted-continue').addEventListener('click', () => {
        document.getElementById('busted-overlay').classList.add('d-none');
        const sp = K.SPAWN_POINTS['Kalupur Tower'];
        K.Player.teleport(sp.x, sp.z);
        K.Cat.callToPlayer(K.Player.position);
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
        if (K.Player.currentVehicle && K.Player.currentVehicle.flatTires) {
          if (K.Player.cash >= 60) {
            K.Player.cash -= 60; K.Player.currentVehicle.flatTires = false; this.saveGame(); this.togglePhone(false);
            this.showToast('Tires patched! Back to full grip (-₹60)');
          } else this.showToast('Need ₹60 — or pull into Imtiaz’s Garage for FREE!');
        }
      });

      document.getElementById('quick-shove-btn').addEventListener('click', () => { if (K.Player.punchNearestLocal()) this.showToast('Impact! Police alerted!'); });
      document.getElementById('quick-pet-btn').addEventListener('click', () => { K.Cat.pet(); this.showToast(`${this.profile.catName} purred!`); });
      document.getElementById('quick-feed-btn').addEventListener('click', () => { K.Cat.feed(); this.showToast(`Fed ${this.profile.catName}!`); });
      document.getElementById('quick-ball-btn').addEventListener('click', () => K.Cat.throwBall(K.Player));
      document.getElementById('quick-radio-btn').addEventListener('click', () => {
        const on = K.AudioFX.toggleRadio();
        document.getElementById('radio-label').textContent = on ? 'Radio On' : 'Radio Off';
        document.getElementById('m-radio-label').textContent = on ? 'Radio On' : 'Radio';
        this.showToast(on ? 'Amdavad Street Radio ON' : 'Radio OFF');
      });

      document.getElementById('phone-pet-cat').addEventListener('click', () => { K.Cat.pet(); this.showToast(`${this.profile.catName} purred!`); });
      document.getElementById('phone-feed-cat').addEventListener('click', () => { K.Cat.feed(); this.showToast(`Fed ${this.profile.catName}!`); });
      document.getElementById('phone-ball-cat').addEventListener('click', () => { this.togglePhone(false); K.Cat.throwBall(K.Player); });
      document.getElementById('phone-call-cat').addEventListener('click', () => { K.Cat.callToPlayer(K.Player.position); this.togglePhone(false); });
      document.getElementById('phone-stop-all-hangouts').addEventListener('click', () => {
        K.NPCs.clearAllHangouts(); this.refreshPhoneFriends(); this.showToast('Ended all hangouts.');
      });
    },

    setupMobileTouchControls(domElement) {
      this.setTouchVisible(K.IS_MOBILE);

      const joyBase = document.getElementById('joy-base');
      const joyKnob = document.getElementById('joy-knob');
      let joyPtr = null;
      const maxR = 40;

      const updateJoy = (clientX, clientY) => {
        const rect = joyBase.getBoundingClientRect();
        const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
        let dx = clientX - cx, dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
        joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        this.touchInput.joyX = dx / maxR; this.touchInput.joyY = dy / maxR; this.touchInput.joyMag = Math.min(1, dist / maxR);
      };
      const resetJoy = () => {
        joyPtr = null; joyKnob.style.transform = 'translate(-50%, -50%)';
        this.touchInput.joyX = 0; this.touchInput.joyY = 0; this.touchInput.joyMag = 0;
      };

      joyBase.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); joyPtr = e.pointerId; joyBase.setPointerCapture(e.pointerId); updateJoy(e.clientX, e.clientY); });
      joyBase.addEventListener('pointermove', (e) => { if (e.pointerId !== joyPtr) return; e.preventDefault(); updateJoy(e.clientX, e.clientY); });
      joyBase.addEventListener('pointerup', (e) => { if (e.pointerId === joyPtr) resetJoy(); });
      joyBase.addEventListener('pointercancel', (e) => { if (e.pointerId === joyPtr) resetJoy(); });

      const sprintBtn = document.getElementById('t-sprint-toggle');
      sprintBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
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
          this.touchInput[prop] = true; el.classList.add('pressed');
        });
        const end = (e) => {
          if (e.pointerId !== activePtr) return;
          activePtr = null; this.touchInput[prop] = false; el.classList.remove('pressed');
        };
        el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      };

      bindHold('t-steer-left', 'steerLeft'); bindHold('t-steer-right', 'steerRight');
      bindHold('t-gas', 'gas'); bindHold('t-brake', 'brake');
      bindHold('t-drift', 'drift'); bindHold('t-nitro', 'nitro');

      const bindTap = (id, fn) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          el.classList.add('pressed'); fn();
          setTimeout(() => el.classList.remove('pressed'), 140);
        });
      };

      bindTap('t-ride', () => this.handleBoardOrExitKey());
      bindTap('t-exit-veh', () => K.Player.toggleVehicle());
      bindTap('t-talk', () => this.triggerContextAction());
      bindHold('t-jump', 'jump');
      bindTap('t-hit', () => { if (K.Player.punchNearestLocal()) this.showToast('Impact! Police alerted!'); });
      bindTap('t-horn', () => {
        if (K.Player.currentVehicle) {
          K.AudioFX.horn(K.Player.currentVehicle.type);
          K.Map.scatterPigeons(K.Player.position, 18);
        }
      });
      bindTap('t-lights', () => { const on = K.Player.toggleHeadlights(); this.showToast(on ? 'Headlights ON' : 'Headlights OFF'); });
      bindTap('t-pet', () => { K.Cat.pet(); this.showToast(`${this.profile.catName} purred!`); });
      bindTap('t-feed', () => { K.Cat.feed(); this.showToast(`Fed ${this.profile.catName}!`); });
      bindTap('t-ball', () => K.Cat.throwBall(K.Player));
      bindTap('t-hero-power', () => K.Superheroes.useSuperpower());
      bindTap('t-anime-transform', () => K.Anime.triggerTransform());

      document.getElementById('interact-prompt').addEventListener('click', () => {
        if (K.Player.currentVehicle) return;
        if (K.Multiplayer && K.Multiplayer.canBoardFriendRide()) { K.Multiplayer.togglePassenger(); return; }
        const nearVeh = K.Player.findNearestVehicle(4.5);
        if (nearVeh && nearVeh.isTrain) { this.handleBoardOrExitKey(); return; }
        const nearHero = K.Superheroes ? K.Superheroes.findNearestWorldHero(K.Player.position, 4.8) : null;
        if (nearHero) { this.openHeroDialogue(nearHero); return; }
        const nearNpc = K.NPCs.findNearest(K.Player.position, 4.5);
        if (nearNpc) { this.openDialogue(nearNpc); return; }
        if ((K.Player.position.x > -436 && K.Player.position.x < -264 && Math.abs(K.Player.position.z - 22) < 10.5 && K.Player.position.y > 0.6) ||
            Math.hypot(K.Player.position.x + 44, K.Player.position.z - 196) < 22 ||
            Math.hypot(K.Player.position.x + 178, K.Player.position.z + 119) < 12 ||
            Math.hypot(K.Player.position.x - 186, K.Player.position.z - 168) < 16) {
          this.triggerContextAction(); return;
        }
        this.handleBoardOrExitKey();
      });

      const activeTouches = new Map();
      let prevPinch = 0;
      domElement.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') return;
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size === 2) {
          const pts = Array.from(activeTouches.values());
          prevPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        }
      });
      domElement.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'touch' || !activeTouches.has(e.pointerId)) return;
        const prev = activeTouches.get(e.pointerId);
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size === 1) {
          K.Main.orbitCamera(e.clientX - prev.x, e.clientY - prev.y, 0.0065, 0.005);
        } else if (activeTouches.size === 2) {
          const pts = Array.from(activeTouches.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (prevPinch > 0) K.Main.zoomCamera(-(dist - prevPinch) * 0.03);
          prevPinch = dist;
        }
      });
      const dropTouch = (e) => {
        if (e.pointerType !== 'touch') return;
        activeTouches.delete(e.pointerId);
        if (activeTouches.size < 2) prevPinch = 0;
      };
      domElement.addEventListener('pointerup', dropTouch);
      domElement.addEventListener('pointercancel', dropTouch);
    }
  };

  K.UI = UI;
})(window.KALUPUR);
