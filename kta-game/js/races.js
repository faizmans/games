window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const RACES = [
    {
      id: 'amd_riverfront',
      city: 'ahmedabad',
      name: 'Kalupur–Riverfront Grand Circuit',
      type: 'Circuit · 2 Laps',
      laps: 2,
      entryFee: 200,
      prize1: 950,
      prize2: 450,
      prize3: 220,
      startYaw: 0,
      aiTypes: [
        { type: 'Sports Car', label: 'Amdavad GT Rival', color: 0xEF4444, spd: 32.5 },
        { type: 'KTR Turbo Rixa', label: 'Turbo Rixa Champ', color: 0xFACC15, spd: 30.8 },
        { type: 'Superbike', label: 'Riverfront Hayabusa', color: 0x38BDF8, spd: 31.8 }
      ],
      checkpoints: [
        { x: -244, z: 22 },
        { x: -244, z: 146 },
        { x: -115, z: 137 },
        { x: -44,  z: 132 },
        { x: 76,   z: 122 },
        { x: 124,  z: 82 },
        { x: 174,  z: 16 },
        { x: 44,   z: 4 },
        { x: -66,  z: -12 },
        { x: -212, z: 18 }
      ]
    },
    {
      id: 'amd_kalupur_drag',
      city: 'ahmedabad',
      name: 'Kalupur Central Spine Drag',
      type: 'Drag · 1 Sprint',
      laps: 1,
      entryFee: 150,
      prize1: 680,
      prize2: 320,
      prize3: 160,
      startYaw: Math.PI / 2,
      aiTypes: [
        { type: 'KTR Turbo Rixa', label: 'Kalupur Nitro Rixa', color: 0xE85D04, spd: 31.5 },
        { type: 'Sports Car', label: 'Relief Rd Coupe', color: 0x22C55E, spd: 33.2 },
        { type: 'Superbike', label: 'Tankshal Drag Bike', color: 0xA855F7, spd: 32.2 }
      ],
      checkpoints: [
        { x: -212, z: 18 },
        { x: -156, z: -4 },
        { x: -66,  z: -12 },
        { x: 44,   z: 4 },
        { x: 124,  z: 14 },
        { x: 174,  z: 16 }
      ]
    },
    {
      id: 'dxb_szr_drag',
      city: 'dubai',
      name: 'Sheikh Zayed Rd Supercar Drag',
      type: 'E11 Drag · 1 Sprint',
      laps: 1,
      entryFee: 400,
      prize1: 1650,
      prize2: 750,
      prize3: 400,
      startYaw: 0,
      aiTypes: [
        { type: 'Bugatti',     label: 'Sheikh Chiron SS', color: 0x1D4ED8, spd: 52.0 },
        { type: 'Lamborghini', label: 'Dubai SVJ Rival',  color: 0x84CC16, spd: 49.5 },
        { type: 'Ferrari',     label: 'E11 SF90 Corsa',   color: 0xDC2626, spd: 48.2 }
      ],
      checkpoints: [
        { x: 12, z: -220 },
        { x: 12, z: -128 },
        { x: 12, z: -10 },
        { x: 12, z: 70 },
        { x: 12, z: 165 },
        { x: 12, z: 265 },
        { x: 12, z: 340 }
      ]
    },
    {
      id: 'dxb_burj_circuit',
      city: 'dubai',
      name: 'Downtown Burj Supercar Circuit',
      type: 'Circuit · 2 Laps',
      laps: 2,
      entryFee: 500,
      prize1: 2100,
      prize2: 950,
      prize3: 500,
      startYaw: Math.PI / 2,
      aiTypes: [
        { type: 'Porsche 911', label: 'Burj GT3 RS',      color: 0xF97316, spd: 45.5 },
        { type: 'McLaren',     label: 'Downtown 720S',    color: 0x38BDF8, spd: 47.0 },
        { type: 'Ferrari',     label: 'Mall Valet SF90',  color: 0xFACC15, spd: 46.2 }
      ],
      checkpoints: [
        { x: 12,  z: -60 },
        { x: 135, z: -60 },
        { x: 135, z: 70 },
        { x: 12,  z: 70 }
      ]
    }
  ];

  const Races = {
    active: false,
    raceDef: null,
    countdown: 0,
    lastBeepSec: 4,
    elapsed: 0,
    playerLap: 1,
    playerCp: 0,
    aiRacers: [],
    gateMesh: null,
    bestTimes: {},
    racesWon: 0,
    racesCompleted: 0,
    _lastHudTick: -1,

    initProfile(profile) {
      if (profile && profile.ktrRaces) {
        if (profile.ktrRaces.bestTimes) this.bestTimes = { ...profile.ktrRaces.bestTimes };
        if (typeof profile.ktrRaces.racesWon === 'number') this.racesWon = profile.ktrRaces.racesWon;
        if (typeof profile.ktrRaces.racesCompleted === 'number') this.racesCompleted = profile.ktrRaces.racesCompleted;
      }
    },

    exportSaveData() {
      return {
        bestTimes: { ...this.bestTimes },
        racesWon: this.racesWon,
        racesCompleted: this.racesCompleted
      };
    },

    getRacesForCity(city) {
      return RACES.filter((r) => r.city === city);
    },

    clearVisuals() {
      for (let i = 0; i < this.aiRacers.length; i++) {
        const ai = this.aiRacers[i];
        if (ai.mesh && ai.mesh.parent) ai.mesh.parent.remove(ai.mesh);
        if (K.Perf && ai.mesh) K.Perf.disposeObject(ai.mesh);
      }
      this.aiRacers = [];
      if (this.gateMesh) {
        if (this.gateMesh.parent) this.gateMesh.parent.remove(this.gateMesh);
        if (K.Perf) K.Perf.disposeObject(this.gateMesh);
        this.gateMesh = null;
      }
    },

    buildCheckpointGate() {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(4.6, 0.32, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0xFACC15 })
      );
      ring.position.y = 4.6;
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(4.2, 4.8, 18, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      beam.position.y = 9.0;
      g.add(ring, beam);
      return g;
    },

    positionGateAt(cpIdx) {
      if (!this.raceDef) return;
      const cps = this.raceDef.checkpoints;
      const cp = cps[cpIdx % cps.length];
      const nxt = cps[(cpIdx + 1) % cps.length];
      const root = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : K.Player.scene;
      if (!this.gateMesh) {
        this.gateMesh = this.buildCheckpointGate();
        root.add(this.gateMesh);
      }
      const gy = K.Riverfront ? K.Riverfront.getGroundInfo(cp.x, cp.z, 2.0).y : 0.125;
      this.gateMesh.position.set(cp.x, gy, cp.z);
      this.gateMesh.rotation.y = Math.atan2(nxt.x - cp.x, nxt.z - cp.z);
      if (K.Map) K.Map.setWaypoint(`Race Gate ${cpIdx + 1}/${cps.length}`, cp.x, cp.z);
    },

    startRace(raceId) {
      const def = RACES.find((r) => r.id === raceId);
      if (!def) return false;
      const curCity = K.World ? K.World.activeCity : 'ahmedabad';
      if (def.city !== curCity) {
        if (K.UI) K.UI.showToast(`Fly to ${def.city === 'dubai' ? 'Dubai' : 'Ahmedabad'} first to enter ${def.name}!`);
        return false;
      }
      if (this.active) this.abortRace(true);
      if (K.Missions && K.Missions.activeMission) K.Missions.failMission('Entered Street Race');
      if (K.Heists && K.Heists.active) K.Heists.abort(true);

      const godFree = !!(K.Cheats && K.Cheats.godMode);
      if (!godFree && K.Player.cash < def.entryFee) {
        if (K.UI) K.UI.showToast(`Need ₹${def.entryFee} entry fee for ${def.name}!`);
        return false;
      }
      if (!godFree) K.Player.cash -= def.entryFee;

      // Ensure player is inside a road vehicle (auto-spawn a competitive ride if on foot!)
      let pv = K.Player.currentVehicle;
      if (!pv || pv.isTrain || pv.isHelicopter || pv.isWatercraft) {
        if (pv) K.Player.toggleVehicle();
        const defaultCar = curCity === 'dubai' ? 'Porsche 911' : 'KTR Turbo Rixa';
        K.Player.spawnAnyVehicle(defaultCar);
        pv = K.Player.spawnedVehicles[K.Player.spawnedVehicles.length - 1];
        if (pv) K.Player.toggleVehicle(pv);
      }
      if (pv && K.Physics && K.Physics.repairVehicle) K.Physics.repairVehicle(pv);

      const cp0 = def.checkpoints[0];
      const cp1 = def.checkpoints[1];
      const startYaw = Math.atan2(cp1.x - cp0.x, cp1.z - cp0.z);
      const fwdX = Math.sin(startYaw), fwdZ = Math.cos(startYaw);
      const rightX = fwdZ, rightZ = -fwdX;
      const gy0 = K.Riverfront ? K.Riverfront.getGroundInfo(cp0.x, cp0.z, 2.0).y : 0.125;

      // Place Player on Pole Grid Slot #1
      if (pv) {
        pv.position.set(cp0.x - rightX * 2.4, gy0, cp0.z - rightZ * 2.4);
        pv.vel.set(0, 0, 0); pv.vy = 0; pv.rotationY = startYaw;
        if (pv.mesh) { pv.mesh.position.copy(pv.position); pv.mesh.rotation.set(0, startYaw, 0, 'YXZ'); }
        K.Player.position.copy(pv.position);
        K.Player.rotationY = startYaw;
      }

      // Spawn 3 Competitive AI Racers on Grid Slots #2, #3, #4!
      const root = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : K.Player.scene;
      this.clearVisuals();
      const gridOffsets = [
        { side: 2.4,  back: 0.4 },
        { side: -2.4, back: 6.2 },
        { side: 2.4,  back: 6.6 }
      ];
      def.aiTypes.forEach((tpl, idx) => {
        const go = gridOffsets[idx];
        const ax = cp0.x + rightX * go.side - fwdX * go.back;
        const az = cp0.z + rightZ * go.side - fwdZ * go.back;
        const ay = K.Riverfront ? K.Riverfront.getGroundInfo(ax, az, 2.0).y : 0.125;
        const mesh = K.Vehicles.buildDetailedVehicleMesh(tpl.type, tpl.color);
        mesh.position.set(ax, ay, az);
        mesh.rotation.set(0, startYaw, 0, 'YXZ');
        root.add(mesh);

        this.aiRacers.push({
          ...tpl,
          isRaceAI: true,
          mass: 1450,
          hp: 100,
          hullCircles: [{ x: 0, z: 1.35, r: 1.04 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.04 }],
          mesh,
          position: new THREE.Vector3(ax, ay, az),
          vel: new THREE.Vector3(),
          vy: 0,
          rotationY: startYaw,
          steerAngle: 0,
          lap: 1,
          cpIdx: 1,
          finished: false,
          finishTime: 0,
          laneOff: (idx - 1) * 2.1,
          wheels: mesh.userData.wheels || [],
          frontWheelPivots: mesh.userData.frontWheelPivots || []
        });
      });

      this.active = true;
      this.raceDef = def;
      this.countdown = 3.2;
      this.lastBeepSec = 4;
      this.elapsed = 0;
      this.playerLap = 1;
      this.playerCp = 1;
      this.positionGateAt(1);
      this.syncHUD();

      if (K.Main && K.Main.recenterCamera) K.Main.recenterCamera();
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast(`${def.name} — Grid Ready! 3... 2... 1... GO!`);
      }
      return true;
    },

    getPlayerPositionRank() {
      if (!this.raceDef) return 1;
      const cps = this.raceDef.checkpoints;
      const calcScore = (lap, cpIdx, pos) => {
        const cp = cps[cpIdx % cps.length];
        const d = Math.hypot(cp.x - pos.x, cp.z - pos.z);
        return (lap * cps.length + cpIdx) * 10000 - d;
      };
      const pScore = calcScore(this.playerLap, this.playerCp, K.Player.position);
      let rank = 1;
      for (let i = 0; i < this.aiRacers.length; i++) {
        const ai = this.aiRacers[i];
        const aScore = ai.finished ? (9999999 - ai.finishTime * 100) : calcScore(ai.lap, ai.cpIdx, ai.position);
        if (aScore > pScore) rank++;
      }
      return rank;
    },

    finishRace(place) {
      const def = this.raceDef;
      const finishSec = this.elapsed;
      this.active = false;
      this.clearVisuals();
      if (K.Map) K.Map.clearWaypoint();
      this.syncHUD();

      this.racesCompleted++;
      let prize = 0;
      if (place === 1) { prize = def.prize1; this.racesWon++; }
      else if (place === 2) prize = def.prize2;
      else if (place === 3) prize = def.prize3;

      const prevBest = this.bestTimes[def.id];
      const isNewPB = !prevBest || finishSec < prevBest;
      if (isNewPB) this.bestTimes[def.id] = Number(finishSec.toFixed(2));

      if (prize > 0) K.Player.addCash(prize);
      if (K.AudioFX) K.AudioFX.missionComplete();
      if (K.Gameplay && K.Gameplay.onEvent) K.Gameplay.onEvent('race_finish', { place, raceId: def.id });

      const ord = place === 1 ? '1ST PLACE 🏆' : place === 2 ? '2ND PLACE 🥈' : place === 3 ? '3RD PLACE 🥉' : '4TH PLACE';
      if (K.UI) {
        K.UI.saveGame();
        if (K.UI.triggerStuntBonus && prize > 0) {
          K.UI.triggerStuntBonus(ord, prize, `${def.name} · ${finishSec.toFixed(1)}s${isNewPB ? ' · NEW PB!' : ''}`);
        } else {
          K.UI.showToast(`${ord} in ${def.name}! Time: ${finishSec.toFixed(1)}s${prize > 0 ? ` (+₹${prize})` : ''}`);
        }
      }
    },

    abortRace(silent = false) {
      if (!this.active) return;
      this.active = false;
      this.raceDef = null;
      this.clearVisuals();
      if (K.Map) K.Map.clearWaypoint();
      this.syncHUD();
      if (!silent && K.UI) K.UI.showToast('Street Race forfeited.');
    },

    syncHUD() {
      const pill = document.getElementById('race-hud-pill');
      if (!pill) return;
      pill.classList.toggle('d-none', !this.active);
      if (!this.active || !this.raceDef) return;
      const posEl = document.getElementById('race-hud-pos');
      const lapEl = document.getElementById('race-hud-lap');
      const tmEl = document.getElementById('race-hud-timer');
      if (posEl) {
        posEl.textContent = this.countdown > 0
          ? `GET READY · ${Math.ceil(this.countdown)}`
          : `POS ${this.getPlayerPositionRank()} / ${this.aiRacers.length + 1}`;
      }
      if (lapEl) lapEl.textContent = `LAP ${this.playerLap}/${this.raceDef.laps} · CP ${this.playerCp}/${this.raceDef.checkpoints.length}`;
      if (tmEl) tmEl.textContent = `${this.elapsed.toFixed(1)}s`;
    },

    update(dt, t) {
      if (!this.active || !this.raceDef) return;

      if (this.gateMesh) {
        this.gateMesh.children[0].scale.setScalar(1 + Math.sin(t * 5) * 0.05);
      }

      // 1. Launch Countdown (Hold grid cleanly for 3-2-1-GO!)
      if (this.countdown > 0) {
        this.countdown -= dt;
        const sec = Math.ceil(this.countdown);
        if (sec < this.lastBeepSec && sec >= 0) {
          this.lastBeepSec = sec;
          if (K.AudioFX && K.AudioFX.raceBeep) K.AudioFX.raceBeep(sec === 0);
          if (sec === 0 && K.UI) K.UI.showToast('GO!! FLOOR THE THROTTLE!');
        }
        if (K.Player.currentVehicle) K.Player.currentVehicle.vel.multiplyScalar(0.5);
        this.syncHUD();
        return;
      }

      this.elapsed += dt;
      const cps = this.raceDef.checkpoints;

      // 2. Check Player Checkpoint Crossing
      const pTgt = cps[this.playerCp % cps.length];
      if (Math.hypot(K.Player.position.x - pTgt.x, K.Player.position.z - pTgt.z) < 12.5) {
        if (K.AudioFX) K.AudioFX.cash();
        this.playerCp++;
        if (this.playerCp >= cps.length) {
          if (this.playerLap >= this.raceDef.laps) {
            this.finishRace(this.getPlayerPositionRank());
            return;
          } else {
            this.playerLap++;
            this.playerCp = 0;
            if (K.UI) K.UI.showToast(`FINAL LAP ${this.playerLap}/${this.raceDef.laps}!`);
          }
        }
        this.positionGateAt(this.playerCp);
      }

      // 3. Step Competitive AI Racers (Smooth Checkpoint Steering + Fair Rubber-Banding!)
      const pProgress = this.playerLap * cps.length + this.playerCp;
      for (let i = 0; i < this.aiRacers.length; i++) {
        const ai = this.aiRacers[i];
        if (ai.finished) {
          ai.vel.multiplyScalar(Math.pow(0.15, dt));
          ai.position.addScaledVector(ai.vel, dt);
          ai.mesh.position.copy(ai.position);
          continue;
        }
        const cp = cps[ai.cpIdx % cps.length];
        const dx = cp.x + ai.laneOff - ai.position.x;
        const dz = cp.z - ai.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 10.0) {
          ai.cpIdx++;
          if (ai.cpIdx >= cps.length) {
            if (ai.lap >= this.raceDef.laps) {
              ai.finished = true;
              ai.finishTime = this.elapsed;
              continue;
            } else {
              ai.lap++;
              ai.cpIdx = 0;
            }
          }
        }

        const wantYaw = Math.atan2(dx, dz);
        let dYaw = wantYaw - ai.rotationY;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        ai.steerAngle = Math.max(-0.55, Math.min(0.55, dYaw));
        ai.rotationY += dYaw * Math.min(1, dt * 5.2);

        const aiProg = ai.lap * cps.length + ai.cpIdx;
        const rubber = aiProg > pProgress + 1 ? 0.86 : (aiProg < pProgress - 1 ? 1.16 : 1.0);
        const turnSlow = Math.abs(dYaw) > 0.45 ? 0.62 : 1.0;
        const tgtSpd = ai.spd * rubber * turnSlow;

        const fx = Math.sin(ai.rotationY), fz = Math.cos(ai.rotationY);
        ai.vel.x += (fx * tgtSpd - ai.vel.x) * Math.min(1, dt * 2.8);
        ai.vel.z += (fz * tgtSpd - ai.vel.z) * Math.min(1, dt * 2.8);
        ai.position.x += ai.vel.x * dt;
        ai.position.z += ai.vel.z * dt;
        if (K.Physics && K.Physics.resolveCircleWorld) {
          K.Physics.resolveCircleWorld(ai.position, 1.15, ai.vel, ai.position.y, true);
        }
        const gi = K.Riverfront ? K.Riverfront.getGroundInfo(ai.position.x, ai.position.z, ai.position.y + 1.0) : { y: 0.125 };
        ai.position.y += (gi.y - ai.position.y) * Math.min(1, dt * 14);

        const curSpd = Math.hypot(ai.vel.x, ai.vel.z);
        ai.wheels.forEach((w) => (w.rotation.x += (curSpd * dt) / 0.34));
        ai.frontWheelPivots.forEach((p) => (p.rotation.y = ai.steerAngle * 0.65));
        ai.mesh.position.copy(ai.position);
        ai.mesh.rotation.set(0, ai.rotationY, 0, 'YXZ');
      }

      if (Math.floor(t * 5) !== this._lastHudTick) {
        this._lastHudTick = Math.floor(t * 5);
        this.syncHUD();
      }
    }
  };

  K.Races = Races;
})(window.KALUPUR);
