window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const Combat = {
    health: 100,
    armor: 50,
    stamina: 100,
    staminaExhausted: false,
    activeGadget: 'fists', // 'fists' | 'bat'
    damageFlashAlpha: 0,
    hurtCooldown: 0,

    // Firecracker Distraction state
    crackers: [],
    sparks: [],
    distractionPos: null,
    distractionTimer: 0,

    // Flyable Mini-Drone state
    recoveringOnBed: false,
    bedTimer: 0,
    bedDuration: 15.0,
    bedCity: 'ahmedabad',
    bedData: null,
    _wastedAutoTimer: null,
    _lastBedSpeakSec: -1,
    droneActive: false,
    droneMesh: null,
    dronePos: new THREE.Vector3(),
    droneYaw: 0,
    dronePitch: -0.22,

    // Destructible Stalls & Glass Storefronts
    destructibles: [],
    debris: [],
    scene: null,

    init(scene, profile) {
      this.scene = scene;
      this.health = (profile && typeof profile.health === 'number') ? Math.max(20, profile.health) : 100;
      this.armor = (profile && typeof profile.armor === 'number') ? profile.armor : 50;
      this.stamina = 100;
      this.staminaExhausted = false;
      this.activeGadget = 'fists';
      this.crackers = [];
      this.sparks = [];
      this.destructibles = [];
      this.debris = [];
      this.distractionPos = null;
      this.distractionTimer = 0;
      this.droneActive = false;

      this.buildDestructibles(scene);
      this.buildDroneMesh(scene);
    },

    setGadget(name) {
      this.activeGadget = name;
      if (K.Weapons && (name === 'fists' || name === 'bat')) {
        K.Weapons.equip(null, true);
      }
      if (K.Player.cricketBat) {
        K.Player.cricketBat.visible = (name === 'bat');
      }
      const fBtn = document.getElementById('gadget-fists-btn');
      const bBtn = document.getElementById('gadget-bat-btn');
      if (fBtn) fBtn.classList.toggle('active', name === 'fists');
      if (bBtn) bBtn.classList.toggle('active', name === 'bat');
      if (K.Weapons) K.Weapons.syncHUD();
      K.UI.showToast(name === 'bat' ? 'Equipped Cricket Bat! Press Q to smash stalls & glass!' : 'Equipped Fists');
    },

    takeDamage(amount, reason) {
      if ((K.Cheats && K.Cheats.godMode) || this.hurtCooldown > 0 || this.health <= 0) return;
      this.hurtCooldown = 0.45;
      let rem = Math.round(amount);
      if (this.armor > 0) {
        const absorbed = Math.min(this.armor, rem);
        this.armor -= absorbed;
        rem -= absorbed;
      }
      if (rem > 0) {
        this.health = Math.max(0, this.health - rem);
      }
      this.damageFlashAlpha = 0.88;
      K.AudioFX.hurt();
      K.Physics.triggerShake(0.5);

      if (this.health <= 0) {
        this.triggerWasted(reason || 'Severe street injuries in Kalupur.');
      }
    },

    getMaxArmor() {
      return (K.Gameplay && K.Gameplay.getCollectedCount && K.Gameplay.getCollectedCount() >= 5) ? 125 : 100;
    },

    heal(hpAdd, armorAdd) {
      this.health = Math.min(100, this.health + hpAdd);
      this.armor = Math.min(this.getMaxArmor(), this.armor + armorAdd);
      this.stamina = 100;
      this.staminaExhausted = false;
      K.AudioFX.heal();
    },

    triggerWasted(reason) {
      if (this.recoveringOnBed) return;
      if (this.droneActive) this.toggleDrone(false);
      if (K.UI && K.UI.touchInput) K.UI.touchInput.fire = false;
      if (K.DubaiLife && K.DubaiLife.resetActivities) K.DubaiLife.resetActivities(false);
      if (K.Customs && K.Customs.stopMeterMode) K.Customs.stopMeterMode(true);
      if (K.Races && K.Races.abortRace) K.Races.abortRace(true);
      if (K.Heists && K.Heists.abort) K.Heists.abort(true);
      if (K.Gameplay && K.Gameplay.clearStreetEvent) K.Gameplay.clearStreetEvent();
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      if (K.Weapons) { K.Weapons.equip('none', true); K.Weapons.syncHUD(); }
      if (K.Multiplayer && K.Multiplayer.ridingAsPassenger) K.Multiplayer.exitPassenger();
      K.PoliceSystem.clearWanted();
      if (K.Missions && K.Missions.activeMission) K.Missions.failMission('You were WASTED!');
      const bill = Math.min(K.Player.cash, 120);
      K.Player.cash -= bill;
      const inDubai = !!(K.World && K.World.isDubai());
      const desc = document.getElementById('wasted-desc');
      if (desc) {
        desc.textContent = inDubai
          ? `${reason} Ambulance rushing you to Dubai Healthcare Blvd Hospital (ER 998) ICU Bed (15s recovery). Bill: ₹${bill}`
          : `${reason} 108 Ambulance rushing you to FM / MF Hospital ICU Bed (15s recovery). Bill: ₹${bill}`;
      }
      if (K.UI && K.UI.haptic) K.UI.haptic([35, 30, 50]);
      document.getElementById('wasted-overlay').classList.remove('d-none');
      if (this._wastedAutoTimer) clearTimeout(this._wastedAutoTimer);
      this._wastedAutoTimer = setTimeout(() => {
        if (!document.getElementById('wasted-overlay').classList.contains('d-none')) {
          this.respawnAtHospital();
        }
      }, 2200);
    },

    respawnAtHospital() {
      if (this._wastedAutoTimer) { clearTimeout(this._wastedAutoTimer); this._wastedAutoTimer = null; }
      document.getElementById('wasted-overlay').classList.add('d-none');
      const inDubai = !!(K.World && K.World.isDubai());
      const hosp = inDubai ? K.DubaiHospital : K.MFClinic;
      const bed = (hosp && hosp.admitPlayerToBed) ? hosp.admitPlayerToBed() : null;

      if (!bed) {
        this.health = 100;
        this.armor = Math.max(this.armor, 30);
        const sp = inDubai
          ? (K.DUBAI_SPAWN_POINTS['Dubai Hospital'] || { x: 186, z: -69 })
          : (K.SPAWN_POINTS['FM / MF Hospital (Kalupur Tower)'] || { x: -4, z: -49 });
        K.Player.teleport(sp.x, sp.z);
        K.UI.saveGame();
        return;
      }

      this.recoveringOnBed = true;
      this.bedDuration = 15.0;
      this.bedTimer = 15.0;
      this.bedCity = inDubai ? 'dubai' : 'ahmedabad';
      this.bedData = bed;
      this._lastBedSpeakSec = 15;
      this.health = 5;

      if (K.Aviation && K.Aviation.skydiving) K.Aviation.endSkydive();
      if (K.Superheroes) K.Superheroes.isFlying = false;
      K.Player.vel.set(0, 0, 0);
      K.Player.vy = 0;
      K.Player.isGrounded = true;
      K.Player.position.copy(bed.worldPos);
      if (K.Player.rig && K.Player.rig.root) {
        K.Player.rig.setSeated(false);
        K.Player.rig.root.position.copy(bed.worldPos);
        K.Player.rig.root.rotation.set(0, Math.PI / 2, 0);
        K.Player.rig.body.rotation.set(Math.PI / 2, 0, 0);
      }

      const hud = document.getElementById('bed-recovery-hud');
      const titleEl = document.getElementById('bed-rec-title');
      if (titleEl) titleEl.textContent = inDubai ? 'DUBAI ER 998 · ICU BED #1 RECOVERY' : 'FM / MF HOSPITAL · ICU BED #1 RECOVERY';
      if (hud) hud.classList.remove('d-none');
      if (K.UI) K.UI.showToast(inDubai
        ? 'Woke up on Dubai ER 998 ICU Bed! Recovering for 15 seconds...'
        : 'Woke up on FM / MF Hospital ICU Bed! Recovering for 15 seconds...');
    },

    updateBedRecovery(dt, t) {
      if (!this.recoveringOnBed || !this.bedData) return;
      this.bedTimer = Math.max(0, this.bedTimer - dt);
      const frac = 1.0 - (this.bedTimer / this.bedDuration);
      this.health = Math.max(5, Math.min(100, Math.round(5 + frac * 95)));

      K.Player.vel.set(0, 0, 0);
      K.Player.vy = 0;
      K.Player.position.copy(this.bedData.worldPos);
      if (K.Player.rig && K.Player.rig.root) {
        K.Player.rig.root.position.copy(this.bedData.worldPos);
        K.Player.rig.root.rotation.set(0, Math.PI / 2, 0);
        K.Player.rig.body.rotation.set(Math.PI / 2, 0, 0);
      }

      const secLeft = Math.ceil(this.bedTimer);
      const tmEl = document.getElementById('bed-rec-timer');
      const barEl = document.getElementById('bed-rec-bar');
      const hpEl = document.getElementById('bed-rec-hp');
      if (tmEl) tmEl.textContent = `${secLeft}s`;
      if (barEl) barEl.style.width = `${Math.round(frac * 100)}%`;
      if (hpEl) hpEl.textContent = `${this.health} HP · ${Math.round(frac * 100)}%`;

      if (secLeft !== this._lastBedSpeakSec) {
        this._lastBedSpeakSec = secLeft;
        const hosp = this.bedCity === 'dubai' ? K.DubaiHospital : K.MFClinic;
        if (hosp && hosp.sayStaff) {
          if (secLeft === 13) {
            hosp.sayStaff(hosp.doctor, this.bedCity === 'dubai'
              ? 'Vitals stabilizing habibi! Rest on Bed #1 for 15 seconds!'
              : 'Pulse stable ho rahi hai Faiz bhai! 15 seconds ICU bed par rest karo!', 4.0);
          } else if (secLeft === 7) {
            const asst = hosp.compounder || hosp.medic;
            hosp.sayStaff(asst, this.bedCity === 'dubai'
              ? 'Saline drip 50% complete — almost back to full strength!'
              : 'Saline drip aur glucose lag gaya hai — bas 7 seconds aur!', 3.8);
          }
        }
      }

      if (this.bedTimer <= 0) {
        this.finishBedRecovery();
      }
    },

    finishBedRecovery() {
      const bed = this.bedData;
      const inDubai = this.bedCity === 'dubai';
      const hosp = inDubai ? K.DubaiHospital : K.MFClinic;
      this.recoveringOnBed = false;
      this.bedTimer = 0;
      this.bedData = null;
      this.health = 100;
      this.armor = Math.max(this.armor, 35);

      const standX = bed && bed.docStand ? bed.docStand.x + 0.65 : (inDubai ? 186 : -4);
      const standZ = bed && bed.docStand ? bed.docStand.z : (inDubai ? -80 : -40);
      K.Player.position.set(standX, 0.18, standZ);
      K.Player.vel.set(0, 0, 0);
      K.Player.vy = 0;
      K.Player.isGrounded = true;
      if (K.Player.rig && K.Player.rig.root) {
        K.Player.rig.body.rotation.set(0, 0, 0);
        K.Player.rig.root.rotation.set(0, 0, 0);
        K.Player.rig.root.position.copy(K.Player.position);
      }

      if (hosp && hosp.dischargePlayerFromBed) hosp.dischargePlayerFromBed();
      const hud = document.getElementById('bed-recovery-hud');
      if (hud) hud.classList.add('d-none');
      if (K.AudioFX) K.AudioFX.heal();
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast(inDubai
          ? 'Reborn & fully recovered on Dubai ER 998 ICU Bed! Full Health restored!'
          : 'Reborn & fully recovered on FM / MF Hospital ICU Bed! Full Health restored!');
      }
    },

    // Throw Sutli Bomb / Firecracker Distraction to Lure Police Away!
    throwFirecracker() {
      if (this.droneActive) return;
      const pPos = K.Player.position;
      const yaw = K.Player.rotationY;
      const fx = Math.sin(yaw), fz = Math.cos(yaw);

      const mesh = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.28, 8),
        new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.45 })
      );
      const fuse = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xFEF08A })
      );
      fuse.position.y = 0.17;
      mesh.add(body, fuse);
      mesh.position.set(pPos.x + fx * 0.9, pPos.y + 1.35, pPos.z + fz * 0.9);
      this.scene.add(mesh);

      this.crackers.push({
        mesh,
        pos: mesh.position.clone(),
        vel: new THREE.Vector3(fx * 13.5, 5.4, fz * 13.5),
        fuseTimer: 1.55
      });
      K.UI.showToast('Firecracker thrown! KTR Patrol will investigate the blast!');
    },

    explodeCracker(pos) {
      K.AudioFX.firecrackerBoom();
      K.Physics.triggerShake(0.45);
      K.Map.scatterPigeons(pos, 26);
      K.NPCs.panicNearby(pos, 22);

      // Lure KTR Rixa Patrol Cruisers toward the firecracker blast for 12 seconds!
      this.distractionPos = pos.clone();
      this.distractionTimer = 12.0;

      // Smash any destructibles within blast radius
      this.checkSmashRadius(pos, 5.5);

      // Visual golden/red firecracker spark burst
      const colors = [0xFACC15, 0xF97316, 0xEF4444, 0xFFFFFF];
      for (let i = 0; i < 22; i++) {
        const sp = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 6, 6),
          new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
        );
        sp.position.copy(pos).add(new THREE.Vector3(0, 0.35, 0));
        this.scene.add(sp);
        this.sparks.push({
          mesh: sp,
          vel: new THREE.Vector3((Math.random() - 0.5) * 14, 3.5 + Math.random() * 8, (Math.random() - 0.5) * 14),
          life: 0.75 + Math.random() * 0.35
        });
      }
      if (K.PoliceSystem.wantedStars > 0) {
        K.UI.showToast('BOOM! Nearby KTR Patrol cruisers diverted to the blast!');
      }
    },

    // Flyable Mini-Drone Camera over Kalupur
    buildDroneMesh(scene) {
      const g = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.75, roughness: 0.25 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.54), bodyMat);
      core.castShadow = true; g.add(core);
      const camLens = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), glowMat);
      camLens.position.set(0, -0.05, 0.28); g.add(camLens);

      const rotors = [];
      [[-0.34, 0.34], [0.34, 0.34], [-0.34, -0.34], [0.34, -0.34]].forEach(([rx, rz]) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.45), bodyMat);
        arm.position.set(rx * 0.5, 0, rz * 0.5);
        arm.rotation.y = Math.atan2(rx, rz);
        g.add(arm);
        const r = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.05), glowMat);
        r.position.set(rx, 0.10, rz);
        g.add(r);
        rotors.push(r);
      });
      g.userData.rotors = rotors;
      g.visible = false;
      this.droneMesh = g;
      scene.add(g);
    },

    toggleDrone(forceState) {
      const next = typeof forceState === 'boolean' ? forceState : !this.droneActive;
      if (next && K.Player.currentVehicle) {
        K.UI.showToast('Exit your vehicle first to launch the Mini-Drone!');
        return;
      }
      if (next && K.Metro && K.Metro.isPlayerUnderground()) {
        K.UI.showToast('Step outside the Underground Metro to fly the Mini-Drone!');
        return;
      }
      if (next && ((K.Zyrac && K.Zyrac.isInsideStudio(K.Player.position)) || (K.SameerTrading && K.SameerTrading.isInsideShop(K.Player.position)) || (K.MFClinic && K.MFClinic.isInsideClinic(K.Player.position)) || (K.Dubai && K.Dubai.isInsideMuseum && K.Dubai.isInsideMuseum(K.Player.position)) || (K.DubaiHospital && K.DubaiHospital.isInsideHospital(K.Player.position)) || (K.Luxury && K.Luxury.isInsideResidence(K.Player.position)))) {
        K.UI.showToast('Step outside into the open air to launch the Mini-Drone!');
        return;
      }
      this.droneActive = next;
      const hud = document.getElementById('drone-hud');
      const btn = document.getElementById('gadget-drone-btn');
      if (hud) hud.classList.toggle('d-none', !next);
      if (btn) btn.classList.toggle('active', next);

      if (next) {
        this.dronePos.set(K.Player.position.x, K.Player.position.y + 4.5, K.Player.position.z);
        this.droneYaw = K.Player.rotationY + Math.PI;
        this.dronePitch = -0.25;
        this.droneMesh.visible = true;
        this.droneMesh.position.copy(this.dronePos);
        K.UI.showToast((K.World && K.World.isDubai()) ? 'Mini-Drone launched! Fly over Burj Khalifa & Palm Jumeirah!' : 'Mini-Drone launched! Fly over Kalupur & Manek Chowk!');
      } else {
        this.droneMesh.visible = false;
        K.UI.showToast('Mini-Drone recalled.');
      }
    },

    // Destructible Roadside Stalls & Glass Storefront Windows
    buildDestructibles(scene) {
      const targetRoot = (K.World && K.World.ahmedabadRoot) ? K.World.ahmedabadRoot : scene;
      const stallWood = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.85 });
      const awningCols = [0xDC2626, 0x0284C7, 0x16A34A, 0xD97706];
      const stallCoords = [
        [-22, -48], [-82, 54], [-58, 122], [18, 120], [108, 72],
        [152, 98], [-34, 174], [-58, 182], [-48, -142], [162, 62]
      ];
      stallCoords.forEach(([sx, sz], idx) => {
        const g = new THREE.Group();
        g.position.set(sx, 0, sz);
        const counter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 1.3), stallWood);
        counter.position.y = 0.58; counter.castShadow = true; g.add(counter);
        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(2.7, 0.14, 1.65),
          new THREE.MeshStandardMaterial({ color: awningCols[idx % 4], roughness: 0.65 })
        );
        roof.position.y = 2.35; roof.castShadow = true; g.add(roof);
        [[-1.1, -0.55], [1.1, -0.55], [-1.1, 0.55], [1.1, 0.55]].forEach(([px, pz]) => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 6), stallWood);
          p.position.set(px, 1.15, pz); g.add(p);
        });
        targetRoot.add(g);
        this.destructibles.push({
          kind: 'stall', city: 'ahmedabad', mesh: g, pos: new THREE.Vector3(sx, 1.0, sz),
          r: 1.5, intact: true, respawnTimer: 0
        });
      });

      // Breakable Glass Storefront Windows
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x38BDF8, roughness: 0.08, metalness: 0.85, transparent: true, opacity: 0.55
      });
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.6 });
      const glassCoords = [
        [-82, -25.8, 0], [50, -9.8, 0], [-158, -16.3, 0], [4, -16.3, 0],
        [-95.2, 84, Math.PI / 2], [132.8, 108, Math.PI / 2], [-14, 105.2, 0], [32, 103.2, 0]
      ];
      glassCoords.forEach(([gx, gz, ry]) => {
        const g = new THREE.Group();
        g.position.set(gx, 0, gz);
        g.rotation.y = ry;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 0.14), glassMat.clone());
        pane.position.y = 1.65; g.add(pane);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.22), frameMat);
        frame.position.y = 2.98; g.add(frame);
        targetRoot.add(g);
        this.destructibles.push({
          kind: 'glass', city: 'ahmedabad', mesh: g, pos: new THREE.Vector3(gx, 1.5, gz),
          r: 2.1, intact: true, respawnTimer: 0
        });
      });
    },

    smashDestructible(d, hitVel) {
      if (!d.intact) return;
      d.intact = false;
      d.mesh.visible = false;
      d.respawnTimer = 45;

      const isGlass = d.kind === 'glass';
      if (isGlass) K.AudioFX.glassShatter();
      else K.AudioFX.woodSmash();
      if (K.PoliceSystem && K.PoliceSystem.reportCrime) {
        K.PoliceSystem.reportCrime(1, 'property');
      }

      const shardMat = isGlass
        ? new THREE.MeshStandardMaterial({ color: 0x7DD3FC, roughness: 0.1, metalness: 0.85, transparent: true, opacity: 0.8 })
        : new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.85 });

      for (let i = 0; i < 12; i++) {
        const geo = isGlass
          ? new THREE.BoxGeometry(0.28, 0.28, 0.04)
          : new THREE.BoxGeometry(0.55, 0.12, 0.16);
        const m = new THREE.Mesh(geo, shardMat);
        m.position.set(d.pos.x + (Math.random() - 0.5) * 1.2, 0.8 + Math.random() * 1.4, d.pos.z + (Math.random() - 0.5) * 1.2);
        this.scene.add(m);
        this.debris.push({
          mesh: m,
          vel: new THREE.Vector3(
            (hitVel ? hitVel.x * 0.4 : 0) + (Math.random() - 0.5) * 7,
            2.5 + Math.random() * 4.5,
            (hitVel ? hitVel.z * 0.4 : 0) + (Math.random() - 0.5) * 7
          ),
          rotVel: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8),
          life: 2.8
        });
      }

      K.Physics.spawnCashDrop(d.pos.x, d.pos.z, isGlass ? 55 : 40);
      K.Physics.triggerShake(0.32);
      K.NPCs.panicNearby(d.pos, 14);
      if (Math.random() < 0.65) K.PoliceSystem.reportCrime(1);
      K.UI.showToast(isGlass ? 'Shattered storefront glass! Grab the dropped ₹!' : 'Smashed roadside stall! Grab the dropped ₹!');
    },

    checkSmashRadius(origin, radius, hitVel) {
      let smashed = false;
      const activeCity = K.World ? K.World.activeCity : 'ahmedabad';
      for (let i = 0; i < this.destructibles.length; i++) {
        const d = this.destructibles[i];
        if (!d.intact || (d.city || 'ahmedabad') !== activeCity) continue;
        if (Math.hypot(origin.x - d.pos.x, origin.z - d.pos.z) < radius + d.r) {
          this.smashDestructible(d, hitVel);
          smashed = true;
        }
      }
      return smashed;
    },

    update(dt, t, keys, cameraYaw, touchInput) {
      if (this.hurtCooldown > 0) this.hurtCooldown = Math.max(0, this.hurtCooldown - dt);
      if (this.distractionTimer > 0) {
        this.distractionTimer = Math.max(0, this.distractionTimer - dt);
        if (this.distractionTimer <= 0) this.distractionPos = null;
      }

      // Red damage flash decay
      const dFlash = document.getElementById('damage-flash');
      if (this.damageFlashAlpha > 0) {
        this.damageFlashAlpha = Math.max(0, this.damageFlashAlpha - dt * 2.6);
        if (dFlash) dFlash.style.opacity = String(this.damageFlashAlpha);
      } else if (dFlash && dFlash.style.opacity !== '0') {
        dFlash.style.opacity = '0';
      }

      // Update thrown Firecrackers
      for (let i = this.crackers.length - 1; i >= 0; i--) {
        const cr = this.crackers[i];
        cr.fuseTimer -= dt;
        cr.vel.y -= 18 * dt;
        cr.pos.addScaledVector(cr.vel, dt);
        if (cr.pos.y <= 0.16) {
          cr.pos.y = 0.16;
          cr.vel.y = -cr.vel.y * 0.35;
          cr.vel.x *= 0.6; cr.vel.z *= 0.6;
        }
        K.Physics.resolveCircleWorld(cr.pos, 0.16, cr.vel);
        cr.mesh.position.copy(cr.pos);
        cr.mesh.rotation.x += dt * 7;
        if (Math.random() < 0.6) K.Physics.spawnDust(cr.pos.x, cr.pos.y + 0.18, cr.pos.z, 0xFEF08A);
        if (cr.fuseTimer <= 0) {
          if (K.Perf) K.Perf.disposeObject(cr.mesh); else this.scene.remove(cr.mesh);
          this.explodeCracker(cr.pos);
          this.crackers.splice(i, 1);
        }
      }

      // Update explosion sparks
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life -= dt;
        sp.vel.y -= 15 * dt;
        sp.mesh.position.addScaledVector(sp.vel, dt);
        sp.mesh.scale.setScalar(Math.max(0.05, sp.life));
        if (sp.life <= 0) {
          if (K.Perf) K.Perf.disposeObject(sp.mesh); else this.scene.remove(sp.mesh);
          this.sparks.splice(i, 1);
        }
      }

      // Update destructible debris & auto-respawn
      for (let i = this.debris.length - 1; i >= 0; i--) {
        const db = this.debris[i];
        db.life -= dt;
        db.vel.y -= 20 * dt;
        db.mesh.position.addScaledVector(db.vel, dt);
        if (db.mesh.position.y <= 0.16) {
          db.mesh.position.y = 0.16;
          db.vel.y = -db.vel.y * 0.3;
          db.vel.x *= 0.7; db.vel.z *= 0.7;
        }
        db.mesh.rotation.x += db.rotVel.x * dt;
        db.mesh.rotation.y += db.rotVel.y * dt;
        if (db.life <= 0) {
          if (K.Perf) K.Perf.disposeObject(db.mesh); else this.scene.remove(db.mesh);
          this.debris.splice(i, 1);
        }
      }

      for (let i = 0; i < this.destructibles.length; i++) {
        const d = this.destructibles[i];
        if (!d.intact) {
          d.respawnTimer -= dt;
          if (d.respawnTimer <= 0) {
            d.intact = true;
            d.mesh.visible = true;
          }
        }
      }

      // Fast Player Vehicle smashing destructibles
      const pv = K.Player.currentVehicle;
      if (pv && !pv.isTrain && K.Player.speed > 7.5) {
        this.checkSmashRadius(pv.position, 1.9, pv.vel);
      }

      // Update Flyable Mini-Drone
      if (this.droneActive && this.droneMesh) {
        let mx = 0, mz = 0, my = 0;
        if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
        if (touchInput.joyMag > 0.08) { mx = touchInput.joyX; mz = touchInput.joyY; }
        if (keys['Space'] || touchInput.jump) my += 1;
        if (keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.sprintToggle) my -= 1;

        const spd = 22;
        if (Math.hypot(mx, mz) > 0.05) {
          const ang = Math.atan2(mx, mz) + cameraYaw;
          this.dronePos.x += Math.sin(ang) * spd * dt;
          this.dronePos.z += Math.cos(ang) * spd * dt;
          this.droneYaw = ang;
        }
        this.dronePos.y = Math.max(2.2, Math.min(58, this.dronePos.y + my * 14 * dt));
        K.Physics.clampToKalupurPolygon(this.dronePos, 2);

        this.droneMesh.position.copy(this.dronePos);
        this.droneMesh.rotation.y = this.droneYaw;
        this.droneMesh.userData.rotors.forEach((r) => (r.rotation.y += dt * 36));

        const altEl = document.getElementById('drone-alt');
        const rdEl = document.getElementById('drone-road');
        if (altEl) altEl.textContent = `ALT: ${Math.round(this.dronePos.y)}m`;
        if (rdEl) rdEl.textContent = K.Map.getAreaName(this.dronePos.x, this.dronePos.z);
      }
    }
  };

  K.Combat = Combat;
})(window.KALUPUR);
