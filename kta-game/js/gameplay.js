window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // 20 Hidden Golden Collectibles: 12 Golden Uttarayan Kites (Ahmedabad) + 8 Golden ZYRAC Chips (Dubai)!
  const COLLECTIBLES = [
    // Ahmedabad (12 Golden Kites)
    { id: 'c_amd_1',  city: 'ahmedabad', name: 'Kalupur Tower Courtyard Kite',   x: -6,   y: 1.3,   z: -56 },
    { id: 'c_amd_2',  city: 'ahmedabad', name: 'ZYRAC Studio Rooftop Kite',      x: 42,   y: 15.6,  z: -42 },
    { id: 'c_amd_3',  city: 'ahmedabad', name: 'Sameer Trading Alley Kite',      x: -54,  y: 1.3,   z: -86 },
    { id: 'c_amd_4',  city: 'ahmedabad', name: 'Swaminarayan Mandir Gate Kite',  x: -146, y: 1.3,   z: -62 },
    { id: 'c_amd_5',  city: 'ahmedabad', name: 'Manek Chowk Night Plaza Kite',   x: -44,  y: 1.3,   z: 192 },
    { id: 'c_amd_6',  city: 'ahmedabad', name: 'Atal Bridge Center Glass Kite',  x: -350, y: 8.6,   z: 22  },
    { id: 'c_amd_7',  city: 'ahmedabad', name: 'Riverfront Flower Park Kite',    x: -478, y: 1.3,   z: 22  },
    { id: 'c_amd_8',  city: 'ahmedabad', name: 'Ahmedabad Jn Platform Kite',     x: 192,  y: 1.3,   z: 48  },
    { id: 'c_amd_9',  city: 'ahmedabad', name: 'Jhulta Minara Heritage Kite',    x: 174,  y: 1.3,   z: 168 },
    { id: 'c_amd_10', city: 'ahmedabad', name: 'Kankaria Naginawadi Island Kite',x: 274,  y: 1.3,   z: 312 },
    { id: 'c_amd_11', city: 'ahmedabad', name: 'Kankaria Go-Kart Oval Kite',     x: 408,  y: 1.3,   z: 282 },
    { id: 'c_amd_12', city: 'ahmedabad', name: 'Panchkuva Darwaza Arch Kite',    x: 76,   y: 1.3,   z: 122 },
    // Dubai (8 Golden ZYRAC Chips)
    { id: 'c_dxb_1',  city: 'dubai',     name: 'Burj Khalifa L124 Deck Chip',    x: 80,   y: 129.2, z: 4   },
    { id: 'c_dxb_2',  city: 'dubai',     name: 'Museum of Future Atrium Chip',   x: -42,  y: 1.3,   z: -128},
    { id: 'c_dxb_3',  city: 'dubai',     name: 'Dubai Mall Valet Plaza Chip',    x: 140,  y: 1.3,   z: 18  },
    { id: 'c_dxb_4',  city: 'dubai',     name: 'Dubai Frame Zabeel Base Chip',   x: 125,  y: 1.3,   z: -330},
    { id: 'c_dxb_5',  city: 'dubai',     name: 'Atlantis Palm Crescent Chip',    x: -386, y: 1.3,   z: -10 },
    { id: 'c_dxb_6',  city: 'dubai',     name: 'Burj Al Arab Causeway Chip',     x: -260, y: 1.4,   z: -185},
    { id: 'c_dxb_7',  city: 'dubai',     name: 'Dubai Marina Yacht Pier Chip',   x: -138, y: 0.4,   z: 175 },
    { id: 'c_dxb_8',  city: 'dubai',     name: 'Al Qudra Desert Camp Chip',      x: 415,  y: 4.5,   z: 222 }
  ];

  const RANKS = [
    { name: 'Kalupur Rookie',      minXp: 0,    color: '#94A3B8' },
    { name: 'Old City Hustler',    minXp: 250,  color: '#38BDF8' },
    { name: 'Tankshal Captain',    minXp: 600,  color: '#4ADE80' },
    { name: 'Ahmedabad Don',       minXp: 1100, color: '#F59E0B' },
    { name: 'Sheikh Zayed Tycoon', minXp: 1800, color: '#E85D04' },
    { name: 'Global Legend',       minXp: 2800, color: '#FACC15' }
  ];

  const CHALLENGE_POOL = [
    { id: 'ch_speed',   title: 'Hit 180+ km/h in Any Vehicle',        target: 1, reward: 350, xp: 90,  ev: 'speed_180' },
    { id: 'ch_collect', title: 'Find 2 Golden Kites / ZYRAC Chips',   target: 2, reward: 400, xp: 100, ev: 'collectible' },
    { id: 'ch_hostile', title: 'Defeat 3 Hostiles (Heist/Turf/Thief)',target: 3, reward: 450, xp: 110, ev: 'hostile_killed' },
    { id: 'ch_race',    title: 'Finish Any AI Street or Drag Race',   target: 1, reward: 500, xp: 120, ev: 'race_finish' },
    { id: 'ch_boom',    title: 'Cause a Vehicle Chain Explosion',     target: 1, reward: 420, xp: 100, ev: 'explosion' },
    { id: 'ch_heist',   title: 'Complete a Heist or Capture a Turf',  target: 1, reward: 700, xp: 160, ev: 'heist_or_turf' }
  ];

  function buildGoldenCollectibleMesh(isChip) {
    const g = new THREE.Group();
    const goldMat = K.Perf ? K.Perf.getMat('goldColMat', () => new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.90, roughness: 0.16, emissive: 0x854D0E, emissiveIntensity: 0.45 })) : new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.9 });
    const glowMat = K.Perf ? K.Perf.getMat('goldColGlow', () => new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.55, side: THREE.DoubleSide })) : new THREE.MeshBasicMaterial({ color: 0xE85D04 });
    if (isChip) {
      const chip = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), goldMat);
      g.add(chip);
    } else {
      // Iconic Diamond Uttarayan Kite Shape!
      const kite = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.86, 0.12), goldMat);
      kite.rotation.z = Math.PI / 4;
      g.add(kite);
    }
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.96, 18), glowMat);
    halo.rotation.x = Math.PI / 2;
    g.add(halo);
    return g;
  }

  const Gameplay = {
    hubModal: null,
    activeHubTab: 'races', // 'races' | 'heists' | 'collectibles' | 'challenges' | 'flex'

    // Persistent Progression & Stats
    starterSteps: { board: false, speed: false, visit: false },
    starterDone: false,
    starterDismissed: false,
    collected: {},
    xp: 0,
    topSpeedKmh: 0,
    explosionsCaused: 0,
    hostilesDefeated: 0,
    eventsCleared: 0,
    challengeProgress: {},
    challengeClaimed: {},

    // Live 3D World Objects
    colMeshes: {},
    streetEvent: null, // { type: 'thief'|'cashvan', entity, timer, reward, label }
    nextEventTimer: 42.0,

    initProfile(profile) {
      if (profile && profile.ktrGameplay) {
        const d = profile.ktrGameplay;
        if (d.starterSteps) this.starterSteps = { ...this.starterSteps, ...d.starterSteps };
        if (typeof d.starterDone === 'boolean') this.starterDone = d.starterDone;
        if (typeof d.starterDismissed === 'boolean') this.starterDismissed = d.starterDismissed;
        if (d.collected) this.collected = { ...d.collected };
        if (typeof d.xp === 'number') this.xp = d.xp;
        if (typeof d.topSpeedKmh === 'number') this.topSpeedKmh = d.topSpeedKmh;
        if (typeof d.explosionsCaused === 'number') this.explosionsCaused = d.explosionsCaused;
        if (typeof d.hostilesDefeated === 'number') this.hostilesDefeated = d.hostilesDefeated;
        if (typeof d.eventsCleared === 'number') this.eventsCleared = d.eventsCleared;
        if (d.challengeProgress) this.challengeProgress = { ...d.challengeProgress };
        if (d.challengeClaimed) this.challengeClaimed = { ...d.challengeClaimed };
      }
      this.syncStarterUI();
    },

    exportSaveData() {
      return {
        starterSteps: { ...this.starterSteps },
        starterDone: this.starterDone,
        starterDismissed: this.starterDismissed,
        collected: { ...this.collected },
        xp: this.xp,
        topSpeedKmh: this.topSpeedKmh,
        explosionsCaused: this.explosionsCaused,
        hostilesDefeated: this.hostilesDefeated,
        eventsCleared: this.eventsCleared,
        challengeProgress: { ...this.challengeProgress },
        challengeClaimed: { ...this.challengeClaimed }
      };
    },

    getRank() {
      let cur = RANKS[0];
      for (let i = 0; i < RANKS.length; i++) {
        if (this.xp >= RANKS[i].minXp) cur = RANKS[i];
      }
      const next = RANKS[RANKS.indexOf(cur) + 1] || null;
      return { ...cur, next };
    },

    getCollectedCount() {
      return Object.values(this.collected).filter(Boolean).length;
    },

    hasUnlimitedNitro() {
      return this.getCollectedCount() >= 10;
    },

    addXp(amount) {
      const prevRank = this.getRank().name;
      this.xp += amount;
      const newRank = this.getRank().name;
      if (newRank !== prevRank && K.UI) {
        if (K.AudioFX) K.AudioFX.missionComplete();
        K.UI.showToast(`RANK UP! You are now: ${newRank}!`);
      }
    },

    buildCityCollectibles(city, root) {
      if (!root) return;
      COLLECTIBLES.filter((c) => c.city === city).forEach((c) => {
        if (this.collected[c.id]) return;
        const m = buildGoldenCollectibleMesh(city === 'dubai');
        let y = c.y;
        if (y < 3.0 && K.Riverfront) {
          const gi = K.Riverfront.getGroundInfo(c.x, c.z, 2.0);
          y = Math.max(gi.y + 1.15, c.y);
        }
        m.position.set(c.x, y, c.z);
        root.add(m);
        this.colMeshes[c.id] = { mesh: m, def: c, baseY: y };
      });
    },

    getDynamicCollectibleMeshes(city) {
      return Object.values(this.colMeshes).filter((it) => it.def.city === city).map((it) => it.mesh);
    },

    getStreetEventHostiles() {
      if (this.streetEvent && this.streetEvent.type === 'thief' && this.streetEvent.entity) {
        return [this.streetEvent.entity];
      }
      return [];
    },

    onEvent(evType, data = {}) {
      if (evType === 'hostile_killed') this.hostilesDefeated++;
      if (evType === 'explosion') this.explosionsCaused++;
      if (evType === 'heist_complete' || evType === 'turf_captured') {
        this.addXp(evType === 'heist_complete' ? 240 : 140);
        this.onEvent('heist_or_turf');
      }
      if (evType === 'race_finish') this.addXp(data.place === 1 ? 160 : 80);

      // Update Rotating Session Challenges
      CHALLENGE_POOL.forEach((ch) => {
        if (ch.ev !== evType || this.challengeClaimed[ch.id]) return;
        this.challengeProgress[ch.id] = (this.challengeProgress[ch.id] || 0) + 1;
        if (this.challengeProgress[ch.id] >= ch.target) {
          this.challengeClaimed[ch.id] = true;
          K.Player.addCash(ch.reward);
          this.addXp(ch.xp);
          if (K.AudioFX) K.AudioFX.missionComplete();
          if (K.UI) {
            K.UI.saveGame();
            K.UI.showToast(`CHALLENGE DONE: ${ch.title}! +₹${ch.reward} & +${ch.xp} XP!`);
          }
        }
      });
    },

    // =========================================================================
    // FIRST-60-SECONDS STARTER HOOK UI
    // =========================================================================
    dismissStarter() {
      this.starterDismissed = true;
      this.syncStarterUI();
      if (K.UI) K.UI.saveGame();
    },

    syncStarterUI() {
      const box = document.getElementById('starter-quest-pill');
      if (!box) return;
      const busyHud = !!(
        (K.Races && K.Races.active) ||
        (K.Heists && K.Heists.active) ||
        (K.Customs && K.Customs.meterActive) ||
        (K.Missions && K.Missions.activeMission) ||
        (K.PoliceSystem && K.PoliceSystem.wantedStars >= 2)
      );
      const hide = this.starterDone || this.starterDismissed || busyHud;
      box.classList.toggle('d-none', hide);
      if (hide) return;
      const s = this.starterSteps;
      const setSt = (id, done) => {
        const el = document.getElementById(id);
        if (el) el.style.opacity = done ? '0.45' : '1';
        if (el) el.style.textDecoration = done ? 'line-through' : 'none';
      };
      setSt('sq-step-1', s.board);
      setSt('sq-step-2', s.speed);
      setSt('sq-step-3', s.visit);
    },

    checkStarterCompletion() {
      if (this.starterDone) return;
      let changed = false;
      if (!this.starterSteps.board && K.Player && K.Player.currentVehicle) {
        this.starterSteps.board = true; changed = true;
      }
      if (!this.starterSteps.speed && K.Player && (K.Player.speed * 3.6 >= 95 || (K.Player.currentVehicle && K.Player.currentVehicle.isDrifting))) {
        this.starterSteps.speed = true; changed = true;
      }
      if (!this.starterSteps.visit && K.Player && ((K.Zyrac && K.Zyrac.isNearHQ(K.Player.position)) || (K.SameerTrading && K.SameerTrading.isNearShop(K.Player.position)))) {
        this.starterSteps.visit = true; changed = true;
      }
      if (changed) {
        if (this.starterSteps.board && this.starterSteps.speed && this.starterSteps.visit) {
          this.starterDone = true;
          K.Player.addCash(500);
          this.addXp(150);
          if (K.AudioFX) K.AudioFX.missionComplete();
          if (K.UI) {
            K.UI.saveGame();
            if (K.UI.triggerStuntBonus) K.UI.triggerStuntBonus('STARTER BONUS', 500, 'Welcome to Kalupur Theft Rixa! +150 XP');
            else K.UI.showToast('Starter Checklist Complete! Earned +₹500 & +150 XP!');
          }
        }
        this.syncStarterUI();
      }
    },

    // =========================================================================
    // DYNAMIC POP-UP STREET EVENTS (PURSE SNATCHER & GOLDEN CASH VAN!)
    // =========================================================================
    clearStreetEvent() {
      if (!this.streetEvent) return;
      const se = this.streetEvent;
      if (se.entity && se.entity.rig && se.entity.rig.root && se.entity.rig.root.parent) {
        se.entity.rig.root.parent.remove(se.entity.rig.root);
        if (K.Perf) K.Perf.disposeObject(se.entity.rig.root);
      }
      if (se.beacon && se.beacon.parent) {
        se.beacon.parent.remove(se.beacon);
        if (K.Perf) K.Perf.disposeObject(se.beacon);
      }
      this.streetEvent = null;
    },

    spawnRandomStreetEvent() {
      if (this.streetEvent || (K.Races && K.Races.active) || (K.Heists && K.Heists.active) || (K.Missions && K.Missions.activeMission)) return;
      const root = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : K.Player.scene;
      const pPos = K.Player.position;
      const ang = Math.random() * Math.PI * 2;
      const sx = pPos.x + Math.cos(ang) * 34;
      const sz = pPos.z + Math.sin(ang) * 34;
      if (K.Physics && !K.Physics.isSpotClear(sx, sz, 1.0, 0.2)) return;
      if (K.World && K.World.isDubai() && K.Dubai && K.Dubai.isInGulfWater(sx, sz)) return;
      if (!(K.World && K.World.isDubai()) && K.Riverfront && K.Riverfront.isInRiverChannel && K.Riverfront.isInRiverChannel(sx)) return;

      const sy = K.Riverfront ? K.Riverfront.getGroundInfo(sx, sz, 2.0).y : 0.125;
      const rig = K.Characters.createRealisticHumanRig({ skin: '#c68642', shirt: '#DC2626', pants: '#111827', hatColor: '#18181B' });
      rig.root.position.set(sx, sy, sz);
      const sp = K.Textures.createSpeechSprite('CATCH ME IF YOU CAN!', { speaker: 'PURSE SNATCHER', bg: '#FFF7E4', accent: '#EF4444' });
      sp.scale.set(3.2, 0.85, 1); sp.position.set(0, 2.52, 0);
      rig.root.add(sp);
      root.add(rig.root);

      const entity = {
        isStreetThief: true,
        name: 'Purse Snatcher',
        rig,
        pos: new THREE.Vector3(sx, sy, sz),
        vel: new THREE.Vector3(),
        vy: 0, r: 0.36, hp: 55, isDead: false,
        knockdownTimer: 0, deadTimer: 0, tumbleSpeed: 0, inVehicle: false,
        walkCycle: 0
      };
      this.streetEvent = { type: 'thief', entity, timer: 32.0, reward: 380 };
      if (K.UI) K.UI.showToast('LIVE STREET EVENT: Purse Snatcher running nearby! Stop them for +₹380!');
    },

    // =========================================================================
    // 1-TAP SHAREABLE PNG PLAYER FLEX CARD (1080 × 1350 STORY-READY!)
    // =========================================================================
    renderFlexCardCanvas(canvas) {
      if (!canvas) return;
      const W = canvas.width, H = canvas.height;
      const ctx = canvas.getContext('2d');
      const rr = (x, y, w, h, r) => { if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); };

      const grd = ctx.createLinearGradient(0, 0, W, H);
      grd.addColorStop(0, '#0B0C10');
      grd.addColorStop(0.55, '#161312');
      grd.addColorStop(1, '#1E120A');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);

      // Subtle architectural grid
      ctx.strokeStyle = 'rgba(232, 93, 4, 0.08)'; ctx.lineWidth = 2;
      for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Outer Orange Frame
      ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 10;
      ctx.beginPath(); rr(ctx, 28, 28, W - 56, H - 56, 36); ctx.stroke();

      // Header + ZYRAC Logo
      if (K.Textures && K.Textures.drawZyracLogo) K.Textures.drawZyracLogo(ctx, 130, 128, 110, 'card');
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FF7B29'; ctx.font = '700 28px "JetBrains Mono", monospace';
      ctx.fillText('KALUPUR THEFT RIXA · PLAYER CARD', 210, 102);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '700 52px "Space Grotesk", sans-serif';
      const pName = (K.UI && K.UI.profile && K.UI.profile.name) ? K.UI.profile.name : 'Faiz';
      const pNick = (K.UI && K.UI.profile && K.UI.profile.nick) ? K.UI.profile.nick : '@faiz';
      ctx.fillText(`${pName} (${pNick})`, 210, 158);

      // Rank Banner
      const rank = this.getRank();
      ctx.fillStyle = 'rgba(232, 93, 4, 0.16)';
      ctx.beginPath(); rr(ctx, 64, 224, W - 128, 118, 24); ctx.fill();
      ctx.strokeStyle = rank.color; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#94A3B8'; ctx.font = '700 24px "JetBrains Mono", monospace';
      ctx.fillText('STREET RANK', 102, 264);
      ctx.fillStyle = rank.color; ctx.font = '800 48px "Space Grotesk", sans-serif';
      ctx.fillText(rank.name.toUpperCase(), 102, 310);
      ctx.textAlign = 'right'; ctx.fillStyle = '#FACC15'; ctx.font = '700 34px "JetBrains Mono", monospace';
      ctx.fillText(`${this.xp} XP`, W - 102, 294);

      // 8 Stat Tiles (2x4 Grid)
      const stats = [
        { k: 'WALLET CASH',     v: `₹${(K.Player ? K.Player.cash : 0).toLocaleString('en-IN')}`, c: '#4ADE80' },
        { k: 'TOP SPEED',       v: `${Math.round(this.topSpeedKmh)} KM/H`,                        c: '#38BDF8' },
        { k: 'GOLDEN ITEMS',    v: `${this.getCollectedCount()} / 20`,                            c: '#FACC15' },
        { k: 'RACES WON',       v: `${K.Races ? K.Races.racesWon : 0}`,                           c: '#FB7185' },
        { k: 'HEISTS CLEARED',  v: `${K.Heists ? K.Heists.heistsCleared : 0}`,                    c: '#F97316' },
        { k: 'TURFS OWNED',     v: `${K.Heists ? K.Heists.getOwnedTurfCount() : 0} / 4`,          c: '#22C55E' },
        { k: 'ZYRAC PROJECTS',  v: `${K.Zyrac ? K.Zyrac.shippedProjects.length : 6}`,             c: '#E85D04' },
        { k: 'VEHICLE BOOMS',   v: `${this.explosionsCaused}`,                                    c: '#EF4444' }
      ];
      stats.forEach((st, idx) => {
        const col = idx % 2, row = Math.floor(idx / 2);
        const bx = 64 + col * 488, by = 378 + row * 198;
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        ctx.beginPath(); rr(ctx, bx, by, 464, 174, 22); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#94A3B8'; ctx.font = '700 22px "JetBrains Mono", monospace';
        ctx.fillText(st.k, bx + 32, by + 56);
        ctx.fillStyle = st.c; ctx.font = '800 54px "Space Grotesk", sans-serif';
        ctx.fillText(st.v, bx + 32, by + 124);
      });

      // Footer
      ctx.fillStyle = '#E85D04';
      ctx.beginPath(); rr(ctx, 64, H - 150, W - 128, 86, 20); ctx.fill();
      ctx.textAlign = 'center'; ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 30px "JetBrains Mono", monospace';
      ctx.fillText('PLAY FREE · AHMEDABAD ↔ DUBAI · zyrac.in', W / 2, H - 107);
    },

    downloadFlexCard() {
      const c = document.createElement('canvas');
      c.width = 1080; c.height = 1350;
      this.renderFlexCardCanvas(c);
      const url = c.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kalupur-theft-rixa-flex-card.png';
      a.click();
      if (K.AudioFX) K.AudioFX.cash();
      if (K.UI) K.UI.showToast('Saved your PNG Player Flex Card! Share it on WhatsApp or IG Stories!');
    },

    // =========================================================================
    // ACTIVITIES, RACES, HEISTS, COLLECTIBLES & FLEX CARD HUB MODAL!
    // =========================================================================
    openHub(tab) {
      if (tab) this.activeHubTab = tab;
      this.renderHubModal();
      const el = document.getElementById('hubModal');
      if (el && typeof bootstrap !== 'undefined') {
        if (!this.hubModal) this.hubModal = new bootstrap.Modal(el);
        this.hubModal.show();
      }
    },

    renderHubModal() {
      const rank = this.getRank();
      const curCity = K.World ? K.World.activeCity : 'ahmedabad';
      const rkEl = document.getElementById('hub-rank-badge');
      const xpEl = document.getElementById('hub-xp-label');
      if (rkEl) { rkEl.textContent = rank.name.toUpperCase(); rkEl.style.borderColor = rank.color; rkEl.style.color = rank.color; }
      if (xpEl) xpEl.textContent = `${this.xp} XP · ${this.getCollectedCount()}/20 Golden`;

      ['races', 'heists', 'collectibles', 'challenges', 'flex'].forEach((tb) => {
        const b = document.getElementById(`hub-tab-${tb}`);
        const p = document.getElementById(`hub-pane-${tb}`);
        if (b) b.classList.toggle('active', this.activeHubTab === tb);
        if (p) p.classList.toggle('d-none', this.activeHubTab !== tb);
      });

      // 1. Races Pane
      const rList = document.getElementById('hub-races-list');
      if (rList && K.Races) {
        rList.innerHTML = '';
        K.Races.getRacesForCity(curCity).forEach((rc) => {
          const pb = K.Races.bestTimes[rc.id];
          const row = document.createElement('div');
          row.className = 'list-tile p-2 d-flex justify-content-between align-items-center gap-2';
          row.innerHTML = `
            <div>
              <div class="small fw-bold text-light">${rc.name}</div>
              <div class="font-mono text-secondary" style="font-size:0.62rem;">${rc.type} · Entry ₹${rc.entryFee} · 1st: <span class="text-success">₹${rc.prize1}</span>${pb ? ` · PB ${pb}s` : ''}</div>
            </div>
            <button type="button" class="btn btn-sm btn-sandstone font-mono fw-bold px-2 py-1" style="font-size:0.66rem;">RACE</button>`;
          row.querySelector('button').addEventListener('click', () => {
            if (this.hubModal) this.hubModal.hide();
            K.Races.startRace(rc.id);
          });
          rList.appendChild(row);
        });
      }

      // 2. Heists & Turf Pane
      const hList = document.getElementById('hub-heists-list');
      if (hList && K.Heists) {
        hList.innerHTML = '';
        K.Heists.getHeistsForCity(curCity).forEach((hs) => {
          const row = document.createElement('div');
          row.className = 'list-tile p-2 d-flex justify-content-between align-items-center gap-2';
          row.style.borderColor = 'rgba(239, 68, 68, 0.45)';
          row.innerHTML = `
            <div>
              <div class="small fw-bold text-warning"><i class="bi bi-safe2-fill me-1"></i>${hs.name}</div>
              <div class="font-mono text-secondary" style="font-size:0.62rem;">${hs.guardCount} Armed Guards · ${hs.starHeat}★ Escape · Loot: <span class="text-success fw-bold">+₹${hs.reward}</span></div>
            </div>
            <button type="button" class="btn btn-sm btn-danger font-mono fw-bold px-2 py-1" style="font-size:0.66rem;">HEIST</button>`;
          row.querySelector('button').addEventListener('click', () => {
            if (this.hubModal) this.hubModal.hide();
            K.Heists.startHeist(hs.id);
          });
          hList.appendChild(row);
        });
        K.Heists.getTurfsForCity(curCity).forEach((tz) => {
          const owned = !!K.Heists.ownedTurfs[tz.id];
          const row = document.createElement('div');
          row.className = 'list-tile p-2 d-flex justify-content-between align-items-center gap-2';
          if (owned) row.style.borderColor = '#22C55E';
          row.innerHTML = `
            <div>
              <div class="small fw-bold text-light">${tz.name} ${owned ? '<span class="badge bg-success font-mono" style="font-size:0.54rem;">OWNED</span>' : ''}</div>
              <div class="font-mono text-secondary" style="font-size:0.62rem;">2 Rival Waves · +₹${tz.reward} Capture · +₹${tz.income}/min Passive</div>
            </div>
            <button type="button" class="btn btn-sm ${owned ? 'btn-subtle' : 'btn-outline-warning'} font-mono fw-bold px-2 py-1" style="font-size:0.64rem;">${owned ? 'REPLAY' : 'CAPTURE'}</button>`;
          row.querySelector('button').addEventListener('click', () => {
            if (this.hubModal) this.hubModal.hide();
            K.Heists.startTurfWar(tz.id);
          });
          hList.appendChild(row);
        });
      }

      // 3. Collectibles Pane
      const cList = document.getElementById('hub-collectibles-list');
      if (cList) {
        const cnt = this.getCollectedCount();
        cList.innerHTML = `
          <div class="list-tile p-2 mb-2" style="border-color:rgba(250,204,21,0.5);background:rgba(250,204,21,0.08);">
            <div class="font-mono small fw-bold text-warning">Collected: ${cnt} / 20 Golden Kites &amp; ZYRAC Chips</div>
            <div class="font-mono text-secondary mt-1" style="font-size:0.60rem;">
              ${cnt >= 5 ? '✓' : '○'} 5: +25 Max Armor &nbsp;|&nbsp;
              ${cnt >= 10 ? '✓' : '○'} 10: Unlimited Nitro &nbsp;|&nbsp;
              ${cnt >= 20 ? '✓' : '○'} 20: ₹5,000 Legend Prize
            </div>
          </div>`;
        COLLECTIBLES.filter((c) => c.city === curCity).forEach((c) => {
          const got = !!this.collected[c.id];
          const row = document.createElement('div');
          row.className = 'list-tile py-1 px-2 d-flex justify-content-between align-items-center';
          row.innerHTML = `
            <span class="small ${got ? 'text-success' : 'text-light'}">${got ? '✓ ' : '★ '}${c.name}</span>
            ${got ? '<span class="badge bg-success font-mono" style="font-size:0.55rem;">FOUND</span>' : '<button type="button" class="btn btn-sm btn-subtle py-0 px-2 font-mono" style="font-size:0.60rem;">GPS</button>'}`;
          const btn = row.querySelector('button');
          if (btn) btn.addEventListener('click', () => {
            if (K.Map) K.Map.setWaypoint(c.name, c.x, c.z);
            if (this.hubModal) this.hubModal.hide();
            if (K.UI) K.UI.showToast(`GPS set to ${c.name}!`);
          });
          cList.appendChild(row);
        });
      }

      // 4. Rotating Challenges Pane
      const chList = document.getElementById('hub-challenges-list');
      if (chList) {
        chList.innerHTML = '';
        CHALLENGE_POOL.forEach((ch) => {
          const prog = Math.min(ch.target, this.challengeProgress[ch.id] || 0);
          const done = !!this.challengeClaimed[ch.id];
          const row = document.createElement('div');
          row.className = 'list-tile p-2 d-flex justify-content-between align-items-center';
          if (done) row.style.borderColor = '#4ADE80';
          row.innerHTML = `
            <div>
              <div class="small fw-semibold ${done ? 'text-success' : 'text-light'}">${done ? '✓ ' : ''}${ch.title}</div>
              <div class="font-mono text-secondary" style="font-size:0.62rem;">Reward: +₹${ch.reward} &amp; +${ch.xp} XP</div>
            </div>
            <span class="badge font-mono ${done ? 'bg-success' : 'bg-dark border border-warning text-warning'}" style="font-size:0.62rem;">${prog}/${ch.target}</span>`;
          chList.appendChild(row);
        });
      }

      // 5. Flex Card Live Preview Canvas
      const prevCanvas = document.getElementById('hub-flex-preview');
      if (prevCanvas && this.activeHubTab === 'flex') {
        this.renderFlexCardCanvas(prevCanvas);
      }
    },

    update(dt, t) {
      // Track Top Speed & Speed Challenge
      const kmh = (K.Player ? K.Player.speed : 0) * 3.6;
      if (kmh > this.topSpeedKmh) this.topSpeedKmh = kmh;
      if (kmh >= 180 && !this.challengeClaimed['ch_speed']) this.onEvent('speed_180');

      this.checkStarterCompletion();
      if (!this.starterDone && !this.starterDismissed && Math.floor(t * 2) !== this._lastSqTick) {
        this._lastSqTick = Math.floor(t * 2);
        this.syncStarterUI();
      }

      // Rotate & Check Proximity on Active City Golden Collectibles!
      const curCity = K.World ? K.World.activeCity : 'ahmedabad';
      const pPos = K.Player.position;
      for (const [id, it] of Object.entries(this.colMeshes)) {
        if (it.def.city !== curCity) continue;
        it.mesh.rotation.y = t * 2.2;
        it.mesh.position.y = it.baseY + Math.sin(t * 3.0) * 0.22;
        if (Math.hypot(pPos.x - it.def.x, pPos.z - it.def.z) < 2.8 && Math.abs((pPos.y || 0) - it.baseY) < 3.2) {
          this.collected[id] = true;
          if (it.mesh.parent) it.mesh.parent.remove(it.mesh);
          if (K.Perf) K.Perf.disposeObject(it.mesh);
          delete this.colMeshes[id];

          const total = this.getCollectedCount();
          K.Player.addCash(200);
          this.addXp(55);
          this.onEvent('collectible');
          if (K.AudioFX) K.AudioFX.missionComplete();

          let bonusNote = '';
          if (total === 5) {
            if (K.Combat) K.Combat.heal(0, 100);
            bonusNote = ' · UNLOCKED: +25 Max Armor Boost!';
          } else if (total === 10) {
            bonusNote = ' · UNLOCKED: Unlimited Turbo Nitro!';
          } else if (total === 20) {
            K.Player.addCash(5000);
            bonusNote = ' · ALL 20 FOUND! +₹5,000 LEGEND PRIZE!';
          }
          if (K.UI) {
            K.UI.saveGame();
            K.UI.showToast(`GOLDEN ${curCity === 'dubai' ? 'CHIP' : 'KITE'} (${total}/20) FOUND! +₹200${bonusNote}`);
          }
        }
      }

      // Dynamic Street Events Timer & Active Purse Snatcher Loop
      if (!this.streetEvent) {
        this.nextEventTimer -= dt;
        if (this.nextEventTimer <= 0) {
          this.nextEventTimer = 55.0 + Math.random() * 25.0;
          this.spawnRandomStreetEvent();
        }
      } else {
        const se = this.streetEvent;
        se.timer -= dt;
        const e = se.entity;
        if (e.isDead || e.knockdownTimer > 0) {
          this.eventsCleared++;
          K.Player.addCash(se.reward);
          this.addXp(95);
          this.onEvent('hostile_killed');
          if (K.AudioFX) K.AudioFX.missionComplete();
          if (K.UI) {
            K.UI.saveGame();
            K.UI.showToast(`Purse Snatcher Stopped! Returned bag to owner (+₹${se.reward} Karma Bonus)!`);
          }
          this.clearStreetEvent();
        } else if (se.timer <= 0 || Math.hypot(e.pos.x - pPos.x, e.pos.z - pPos.z) > 105) {
          this.clearStreetEvent();
        } else {
          // Sprint away from player
          const dx = e.pos.x - pPos.x, dz = e.pos.z - pPos.z;
          const d = Math.hypot(dx, dz) || 1;
          const spd = 4.2;
          e.pos.x += (dx / d) * spd * dt;
          e.pos.z += (dz / d) * spd * dt;
          if (K.Physics) K.Physics.resolveCircleWorld(e.pos, e.r, null, e.pos.y, false);
          const gi = K.Riverfront ? K.Riverfront.getGroundInfo(e.pos.x, e.pos.z, e.pos.y + 1.0) : { y: 0.125 };
          e.pos.y = gi.y;
          e.rig.root.position.copy(e.pos);
          e.rig.root.rotation.y = Math.atan2(dx, dz);
          e.walkCycle += dt * 9.0;
          if (K.Characters && K.Characters.applyRealisticGait) {
            K.Characters.applyRealisticGait(e.rig, e.walkCycle, spd, t, { blend: 1 });
          }
        }
      }
    }
  };

  K.Gameplay = Gameplay;
})(window.KALUPUR);
