window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const HEIST_DEFS = [
    {
      id: 'amd_cashvan',
      city: 'ahmedabad',
      name: 'Kalupur Armored Cash-Van Heist',
      reward: 3200,
      starHeat: 3,
      guardCount: 3,
      crackSec: 6.0,
      targetPos: { x: -106, z: 74, label: 'Tankshal Cash-Van Ambush' },
      escapePos: { x: -198, z: 58, label: 'Imtiaz’s Garage Safe Drop' }
    },
    {
      id: 'dxb_goldsouk',
      city: 'dubai',
      name: 'Deira Gold Souk Vault Heist',
      reward: 4500,
      starHeat: 4,
      guardCount: 4,
      crackSec: 7.0,
      targetPos: { x: 234, z: -40, label: 'Deira Gold Souk Vault' },
      escapePos: { x: -105, z: 175, label: 'Dubai Marina Getaway Boat' }
    }
  ];

  const TURF_ZONES = [
    { id: 'turf_tankshal', city: 'ahmedabad', name: 'Tankshal Cargo Yard',  x: -116, z: 88,  income: 120, reward: 650, waves: 2 },
    { id: 'turf_revdi',    city: 'ahmedabad', name: 'Revdi Bazar Back-Alley', x: 132, z: 96, income: 140, reward: 750, waves: 2 },
    { id: 'turf_kankaria', city: 'ahmedabad', name: 'Kankaria West Docks',  x: 178,  z: 252, income: 160, reward: 850, waves: 2 },
    { id: 'turf_deira',    city: 'dubai',     name: 'Deira Creek Dockyard', x: 226,  z: 22,  income: 220, reward: 1200, waves: 2 }
  ];

  function buildHostileRig(isGuard) {
    const rig = K.Characters.createRealisticHumanRig({
      skin: Math.random() > 0.5 ? '#c68642' : '#d99b66',
      shirt: isGuard ? '#1E293B' : '#991B1B',
      pants: '#111318',
      hatColor: isGuard ? '#0F172A' : '#450A0A'
    });
    const gunMat = K.Perf ? K.Perf.getMat('hostileGun', () => new THREE.MeshStandardMaterial({ color: 0x111216, metalness: 0.85, roughness: 0.25 })) : new THREE.MeshStandardMaterial({ color: 0x111216, metalness: 0.85 });
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.09, 0.36), gunMat);
    barrel.position.set(0, -0.24, 0.14);
    rig.rightArm.elbow.add(barrel);

    const badge = K.Textures.createSpeechSprite(isGuard ? 'ARMED GUARD' : 'RIVAL CREW', {
      speaker: 'HOSTILE',
      bg: '#1F0B0B',
      accent: '#EF4444'
    });
    badge.scale.set(2.3, 0.58, 1);
    badge.position.set(0, 2.38, 0);
    rig.root.add(badge);
    return rig;
  }

  const Heists = {
    active: false,
    mode: null, // 'heist' | 'turf'
    def: null,
    stage: 'idle', // heist: 'approach' | 'fight' | 'crack' | 'escape'; turf: 'wave'
    wave: 1,
    crackProgress: 0,
    hostiles: [],
    propMesh: null,
    beaconMesh: null,
    turfRings: {},
    ownedTurfs: {},
    heistsCleared: 0,
    incomeTick: 0,
    _lastHudTick: -1,

    initProfile(profile) {
      if (profile && profile.ktrHeists) {
        if (profile.ktrHeists.ownedTurfs) this.ownedTurfs = { ...profile.ktrHeists.ownedTurfs };
        if (typeof profile.ktrHeists.heistsCleared === 'number') this.heistsCleared = profile.ktrHeists.heistsCleared;
      }
    },

    exportSaveData() {
      return {
        ownedTurfs: { ...this.ownedTurfs },
        heistsCleared: this.heistsCleared
      };
    },

    getHeistsForCity(city) { return HEIST_DEFS.filter((h) => h.city === city); },
    getTurfsForCity(city) { return TURF_ZONES.filter((t) => t.city === city); },

    getOwnedTurfCount() {
      return Object.values(this.ownedTurfs).filter(Boolean).length;
    },

    getHostiles() {
      return this.hostiles;
    },

    buildCityTurfRings(city, root) {
      if (!root) return;
      TURF_ZONES.filter((tz) => tz.city === city).forEach((tz) => {
        const owned = !!this.ownedTurfs[tz.id];
        const gy = K.Riverfront ? K.Riverfront.getGroundInfo(tz.x, tz.z, 2.0).y : 0.125;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(4.2, 5.2, 28),
          new THREE.MeshBasicMaterial({ color: owned ? 0x22C55E : 0xEF4444, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(tz.x, gy + 0.06, tz.z);
        root.add(ring);
        this.turfRings[tz.id] = ring;
      });
    },

    clearActiveVisuals() {
      for (let i = 0; i < this.hostiles.length; i++) {
        const h = this.hostiles[i];
        if (h.rig && h.rig.root && h.rig.root.parent) h.rig.root.parent.remove(h.rig.root);
        if (K.Perf && h.rig && h.rig.root) K.Perf.disposeObject(h.rig.root);
      }
      this.hostiles = [];
      if (this.propMesh) {
        if (this.propMesh.parent) this.propMesh.parent.remove(this.propMesh);
        if (K.Perf) K.Perf.disposeObject(this.propMesh);
        this.propMesh = null;
      }
      if (this.beaconMesh) {
        if (this.beaconMesh.parent) this.beaconMesh.parent.remove(this.beaconMesh);
        if (K.Perf) K.Perf.disposeObject(this.beaconMesh);
        this.beaconMesh = null;
      }
    },

    placeBeacon(x, z, colorHex) {
      if (this.beaconMesh) {
        if (this.beaconMesh.parent) this.beaconMesh.parent.remove(this.beaconMesh);
        if (K.Perf) K.Perf.disposeObject(this.beaconMesh);
      }
      const root = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : K.Player.scene;
      const g = new THREE.Group();
      const gy = K.Riverfront ? K.Riverfront.getGroundInfo(x, z, 2.0).y : 0.125;
      g.position.set(x, gy, z);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.6, 3.4, 28),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08;
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 2.4, 18, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      col.position.y = 9.0;
      g.add(ring, col);
      root.add(g);
      this.beaconMesh = g;
    },

    spawnHostileSquad(cx, cz, count, isGuard) {
      const root = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : K.Player.scene;
      for (let i = 0; i < count; i++) {
        const a = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.4;
        const rad = 4.5 + (i % 2) * 2.5;
        const sx = cx + Math.cos(a) * rad;
        const sz = cz + Math.sin(a) * rad;
        const sy = K.Riverfront ? K.Riverfront.getGroundInfo(sx, sz, 2.0).y : 0.125;
        const rig = buildHostileRig(isGuard);
        rig.root.position.set(sx, sy, sz);
        root.add(rig.root);
        this.hostiles.push({
          isHostile: true,
          name: isGuard ? 'Vault Security' : 'Rival Gangster',
          rig,
          pos: new THREE.Vector3(sx, sy, sz),
          vel: new THREE.Vector3(),
          vy: 0, r: 0.40,
          hp: isGuard ? 90 : 75,
          isDead: false,
          knockdownTimer: 0,
          deadTimer: 0,
          tumbleSpeed: 0,
          inVehicle: false,
          walkCycle: Math.random() * 6,
          shootCd: 1.0 + Math.random() * 1.1,
          speed: 3.1 + Math.random() * 0.5
        });
      }
    },

    startHeist(heistId) {
      const def = HEIST_DEFS.find((h) => h.id === heistId);
      if (!def) return false;
      const curCity = K.World ? K.World.activeCity : 'ahmedabad';
      if (def.city !== curCity) {
        if (K.UI) K.UI.showToast(`Fly to ${def.city === 'dubai' ? 'Dubai' : 'Ahmedabad'} first for ${def.name}!`);
        return false;
      }
      if (this.active) this.abort(true);
      if (K.Races && K.Races.active) K.Races.abortRace(true);

      this.active = true;
      this.mode = 'heist';
      this.def = def;
      this.stage = 'approach';
      this.crackProgress = 0;
      this.clearActiveVisuals();

      // Spawn Armored Cash Van prop for Ahmedabad Heist or Vault Crate for Dubai!
      const root = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : K.Player.scene;
      const tp = def.targetPos;
      const gy = K.Riverfront ? K.Riverfront.getGroundInfo(tp.x, tp.z, 2.0).y : 0.125;
      const prop = new THREE.Group();
      if (def.id === 'amd_cashvan') {
        const vanBody = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.1, 5.0), new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.65, roughness: 0.35 }));
        vanBody.position.y = 1.25;
        const goldStripe = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.35, 5.04), new THREE.MeshBasicMaterial({ color: 0xFACC15 }));
        goldStripe.position.y = 1.3;
        prop.add(vanBody, goldStripe);
      } else {
        const vault = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 0.88, roughness: 0.20 }));
        vault.position.y = 1.1;
        prop.add(vault);
      }
      prop.position.set(tp.x, gy, tp.z);
      root.add(prop);
      this.propMesh = prop;

      this.placeBeacon(tp.x, tp.z, 0xEF4444);
      if (K.Map) K.Map.setWaypoint(tp.label, tp.x, tp.z);
      this.syncHUD();
      if (K.UI) K.UI.showToast(`HEIST STARTED: ${def.name}! Head to ${tp.label} (+₹${def.reward})!`);
      return true;
    },

    startTurfWar(turfId) {
      const tz = TURF_ZONES.find((t) => t.id === turfId);
      if (!tz) return false;
      const curCity = K.World ? K.World.activeCity : 'ahmedabad';
      if (tz.city !== curCity) {
        if (K.UI) K.UI.showToast(`Fly to ${tz.city === 'dubai' ? 'Dubai' : 'Ahmedabad'} first for ${tz.name}!`);
        return false;
      }
      if (this.active) this.abort(true);
      if (K.Races && K.Races.active) K.Races.abortRace(true);

      this.active = true;
      this.mode = 'turf';
      this.def = tz;
      this.stage = 'wave';
      this.wave = 1;
      this.clearActiveVisuals();

      // Teleport nearby if player is far away so they jump straight into the turf action!
      if (Math.hypot(K.Player.position.x - tz.x, K.Player.position.z - tz.z) > 38) {
        K.Player.teleport(tz.x - 14, tz.z);
      }
      if (K.Weapons && !K.Weapons.isGunEquipped()) K.Weapons.equip('smg', true);

      this.spawnHostileSquad(tz.x, tz.z, 3, false);
      this.placeBeacon(tz.x, tz.z, 0xEF4444);
      if (K.Map) K.Map.setWaypoint(`Turf War · ${tz.name}`, tz.x, tz.z);
      this.syncHUD();
      if (K.UI) K.UI.showToast(`TURF WAR AT ${tz.name}! Clear Wave 1/2 of Rival Crew!`);
      return true;
    },

    abort(silent = false) {
      if (!this.active) return;
      this.active = false;
      this.mode = null;
      this.def = null;
      this.stage = 'idle';
      this.clearActiveVisuals();
      if (K.Map) K.Map.clearWaypoint();
      this.syncHUD();
      if (!silent && K.UI) K.UI.showToast('Operation aborted.');
    },

    syncHUD() {
      const pill = document.getElementById('heist-hud-pill');
      if (!pill) return;
      pill.classList.toggle('d-none', !this.active);
      if (!this.active || !this.def) return;
      const tit = document.getElementById('heist-hud-title');
      const obj = document.getElementById('heist-hud-obj');
      const alive = this.hostiles.filter((h) => !h.isDead).length;
      if (tit) tit.textContent = this.mode === 'heist' ? this.def.name : `TURF · ${this.def.name}`;
      if (obj) {
        if (this.mode === 'turf') {
          obj.textContent = `Wave ${this.wave}/${this.def.waves} · ${alive} Rival${alive === 1 ? '' : 's'} Left`;
        } else if (this.stage === 'approach') {
          obj.textContent = `Reach ${this.def.targetPos.label}`;
        } else if (this.stage === 'fight') {
          obj.textContent = `Eliminate Guards (${alive} Left)`;
        } else if (this.stage === 'crack') {
          obj.textContent = `Hold Near Vault: Cracking ${Math.round(this.crackProgress * 100)}%`;
        } else if (this.stage === 'escape') {
          obj.textContent = `ESCAPE to ${this.def.escapePos.label}!`;
        }
      }
    },

    update(dt, t) {
      // Passive Turf Empire Income (every 20s feeds straight into K.Businesses.vaultCash!)
      const ownedCount = this.getOwnedTurfCount();
      if (ownedCount > 0 && K.Businesses) {
        this.incomeTick += dt;
        if (this.incomeTick >= 20.0) {
          this.incomeTick = 0;
          let add = 0;
          TURF_ZONES.forEach((tz) => { if (this.ownedTurfs[tz.id]) add += Math.round(tz.income / 3); });
          if (add > 0) K.Businesses.vaultCash = (K.Businesses.vaultCash || 0) + add;
        }
      }

      if (!this.active || !this.def) return;
      if (this.beaconMesh) this.beaconMesh.rotation.y = t * 1.6;

      // Step Active Hostile Enemies (Move, Take Aim, Fire Real Bullets & Ragdoll when Shot!)
      for (let i = this.hostiles.length - 1; i >= 0; i--) {
        const h = this.hostiles[i];
        if (h.isDead || h.knockdownTimer > 0) {
          if (h.isDead && !h._countedKill) {
            h._countedKill = true;
            if (K.Gameplay && K.Gameplay.onEvent) K.Gameplay.onEvent('hostile_killed');
          }
          if (K.NPCs && K.NPCs.stepKnockdown) {
            K.NPCs.stepKnockdown(h, dt);
            h.rig.root.position.copy(h.pos);
          }
          continue;
        }
        const dx = K.Player.position.x - h.pos.x;
        const dz = K.Player.position.z - h.pos.z;
        const dist = Math.hypot(dx, dz);
        const yaw = Math.atan2(dx, dz);

        let spd = 0;
        if (dist > 11.5 && dist < 55) {
          spd = h.speed;
          h.pos.x += (dx / dist) * spd * dt;
          h.pos.z += (dz / dist) * spd * dt;
          if (K.Physics) K.Physics.resolveCircleWorld(h.pos, h.r, null, h.pos.y, false);
          h.walkCycle += dt * 6.0;
        }
        const gi = K.Riverfront ? K.Riverfront.getGroundInfo(h.pos.x, h.pos.z, h.pos.y + 1.0) : { y: 0.125 };
        h.pos.y = gi.y;
        h.rig.root.position.copy(h.pos);
        h.rig.root.rotation.y = yaw;
        if (K.Characters && K.Characters.applyRealisticGait) {
          K.Characters.applyRealisticGait(h.rig, h.walkCycle, spd, t + i, { blend: spd > 0.2 ? 1 : 0, skipRightArm: true });
        }
        h.rig.rightArm.shoulder.rotation.set(-1.35, 0, 0);

        h.shootCd -= dt;
        if (dist < 28 && h.shootCd <= 0 && K.Weapons) {
          h.shootCd = 1.25 + Math.random() * 0.85;
          const mzl = new THREE.Vector3(h.pos.x, h.pos.y + 1.38, h.pos.z);
          const aim = new THREE.Vector3(
            K.Player.position.x - mzl.x + (Math.random() - 0.5) * 1.4,
            (K.Player.position.y + 1.1) - mzl.y,
            K.Player.position.z - mzl.z + (Math.random() - 0.5) * 1.4
          ).normalize();
          K.Weapons.spawnEnemyBullet(mzl, aim, 9);
          if (K.AudioFX && K.AudioFX.gunshot) K.AudioFX.gunshot('pistol');
        }
      }

      const aliveCount = this.hostiles.filter((h) => !h.isDead).length;

      // Mode A: Turf War Wave Progression
      if (this.mode === 'turf') {
        if (aliveCount === 0) {
          if (this.wave < this.def.waves) {
            this.wave++;
            this.spawnHostileSquad(this.def.x, this.def.z, 3, false);
            if (K.UI) K.UI.showToast(`Wave ${this.wave}/${this.def.waves} Rival Reinforcements arriving!`);
          } else {
            const tz = this.def;
            this.ownedTurfs[tz.id] = true;
            if (this.turfRings[tz.id]) this.turfRings[tz.id].material.color.setHex(0x22C55E);
            K.Player.addCash(tz.reward);
            if (K.AudioFX) K.AudioFX.missionComplete();
            if (K.Gameplay && K.Gameplay.onEvent) K.Gameplay.onEvent('turf_captured', { turfId: tz.id });
            this.active = false;
            this.clearActiveVisuals();
            if (K.Map) K.Map.clearWaypoint();
            this.syncHUD();
            if (K.UI) {
              K.UI.saveGame();
              if (K.UI.triggerStuntBonus) K.UI.triggerStuntBonus('TURF CAPTURED', tz.reward, `${tz.name} · +₹${tz.income}/min Vault Income!`);
              else K.UI.showToast(`Captured ${tz.name}! +₹${tz.reward} & +₹${tz.income}/min passive income!`);
            }
            return;
          }
        }
      } else if (this.mode === 'heist') {
        // Mode B: 4-Stage Multi-Step Heist Progression
        const tp = this.def.targetPos;
        const ep = this.def.escapePos;
        const dTgt = Math.hypot(K.Player.position.x - tp.x, K.Player.position.z - tp.z);

        if (this.stage === 'approach' && dTgt < 26) {
          this.stage = 'fight';
          this.spawnHostileSquad(tp.x, tp.z, this.def.guardCount, true);
          if (K.Weapons && !K.Weapons.isGunEquipped()) K.Weapons.equip('m4a1', true);
          if (K.UI) K.UI.showToast(`AMBUSH! Neutralize all ${this.def.guardCount} Armed Security Guards!`);
        } else if (this.stage === 'fight' && aliveCount === 0) {
          this.stage = 'crack';
          this.placeBeacon(tp.x, tp.z, 0xFACC15);
          if (K.UI) K.UI.showToast('Guards down! Stand beside the vault to crack it open!');
        } else if (this.stage === 'crack') {
          if (dTgt < 7.5 && !K.Player.currentVehicle) {
            this.crackProgress = Math.min(1.0, this.crackProgress + dt / this.def.crackSec);
            if (this.crackProgress >= 1.0) {
              this.stage = 'escape';
              this.placeBeacon(ep.x, ep.z, 0x22C55E);
              if (K.Map) K.Map.setWaypoint(ep.label, ep.x, ep.z);
              if (K.AudioFX) K.AudioFX.cash();
              if (K.PoliceSystem) K.PoliceSystem.reportCrime(this.def.starHeat);
              if (K.UI) K.UI.showToast(`VAULT CRACKED! Escape to ${ep.label} with the loot!`);
            }
          }
        } else if (this.stage === 'escape') {
          const dEsc = Math.hypot(K.Player.position.x - ep.x, K.Player.position.z - ep.z);
          if (dEsc < 13.0) {
            const def = this.def;
            this.heistsCleared++;
            K.Player.addCash(def.reward);
            if (K.PoliceSystem) K.PoliceSystem.clearWanted();
            if (K.AudioFX) K.AudioFX.missionComplete();
            if (K.Gameplay && K.Gameplay.onEvent) K.Gameplay.onEvent('heist_complete', { heistId: def.id });
            this.active = false;
            this.clearActiveVisuals();
            if (K.Map) K.Map.clearWaypoint();
            this.syncHUD();
            if (K.UI) {
              K.UI.saveGame();
              if (K.UI.triggerStuntBonus) K.UI.triggerStuntBonus('HEIST COMPLETE 💰', def.reward, def.name);
              else K.UI.showToast(`${def.name} COMPLETE! Earned +₹${def.reward}!`);
            }
            return;
          }
        }
      }

      if (Math.floor(t * 4) !== this._lastHudTick) {
        this._lastHudTick = Math.floor(t * 4);
        this.syncHUD();
      }
    }
  };

  K.Heists = Heists;
})(window.KALUPUR);
