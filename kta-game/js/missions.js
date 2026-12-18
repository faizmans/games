window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const Missions = {
    completedIds: [],
    unlockedRides: { superbike: false, hypercar: false },
    spawnedRides: { superbike: false, hypercar: false },
    activeMission: null,
    stepIndex: 0,
    timer: 0,

    init(profile) {
      this.completedIds = Array.isArray(profile.completedMissions) ? [...profile.completedMissions] : [];
      this.unlockedRides = {
        superbike: !!(profile.unlockedRides && profile.unlockedRides.superbike) || this.completedIds.length >= 2,
        hypercar: !!(profile.unlockedRides && profile.unlockedRides.hypercar) || this.completedIds.length >= 5
      };
      this.spawnUnlockedRides();
    },

    spawnUnlockedRides() {
      if (this.unlockedRides.superbike && !this.spawnedRides.superbike) {
        this.spawnedRides.superbike = true;
        K.Player.addVehicleSpec({
          type: 'Superbike',
          label: 'Kalupur Hayabusa GT',
          city: 'ahmedabad',
          targetRoot: K.World ? K.World.ahmedabadRoot : null,
          x: -2, z: -53,
          color: 0xE29B47,
          maxSpeed: 40, accel: 34, mass: 220,
          hullCircles: [{ x: 0, z: 0.65, r: 0.50 }, { x: 0, z: -0.65, r: 0.50 }],
          driverSeat: new THREE.Vector3(0, 0.88, -0.15),
          catSeat: new THREE.Vector3(0, 1.08, 0.34),
          friendSeats: [new THREE.Vector3(0, 0.96, -0.68), new THREE.Vector3(0, 0.96, -0.82)]
        });
      }

      if (this.unlockedRides.hypercar && !this.spawnedRides.hypercar) {
        this.spawnedRides.hypercar = true;
        K.Player.addVehicleSpec({
          type: 'Hypercar',
          label: 'Amdavad Apex V12',
          city: 'ahmedabad',
          targetRoot: K.World ? K.World.ahmedabadRoot : null,
          x: 4, z: -56,
          color: 0xE29B47,
          maxSpeed: 45, accel: 38, mass: 1240,
          hullCircles: [{ x: 0, z: 1.45, r: 1.08 }, { x: 0, z: 0, r: 1.12 }, { x: 0, z: -1.45, r: 1.08 }],
          driverSeat: new THREE.Vector3(-0.46, 0.48, -0.05),
          catSeat: new THREE.Vector3(0.46, 0.56, 0.45),
          friendSeats: [new THREE.Vector3(0.46, 0.48, -0.05), new THREE.Vector3(0, 0.48, -0.85)]
        });
      }
    },

    unlockRideByPurchase(key, cost) {
      if (this.unlockedRides[key]) {
        K.UI.showToast('Already unlocked! Check Kalupur Tower parking bay.');
        return;
      }
      if (K.Player.cash < cost) {
        K.UI.showToast(`Need ₹${cost} — complete Story Missions to earn big payouts!`);
        return;
      }
      K.Player.cash -= cost;
      this.unlockedRides[key] = true;
      this.spawnUnlockedRides();
      K.AudioFX.missionComplete();
      K.UI.saveGame();
      K.UI.showToast(`UNLOCKED! Your new ${key === 'superbike' ? 'Hayabusa GT Superbike' : 'Apex V12 Hypercar'} is parked at Kalupur Tower!`);
    },

    startMission(missionId) {
      const m = K.STORY_MISSIONS.find((x) => x.id === missionId);
      if (!m) return;
      const needCity = m.city || 'ahmedabad';
      if (K.World && K.World.activeCity !== needCity) {
        K.World.flyTo(needCity, {
          free: true,
          shipRixa: true,
          onArrive: () => this.startMission(missionId)
        });
        return;
      }
      this.activeMission = m;
      this.stepIndex = 0;
      this.timer = m.timeLimit;
      if (m.onStartCrime) {
        K.PoliceSystem.reportCrime(m.onStartCrime);
      }
      const step = m.steps[0];
      K.Map.setWaypoint(step.label, step.x, step.z);
      K.UI.showToast(`MISSION STARTED: ${m.title}`);
      this.updateHUD();
    },

    abortMission() {
      if (!this.activeMission) return;
      this.activeMission = null;
      K.Map.clearWaypoint();
      this.updateHUD();
      K.UI.showToast('Mission cancelled.');
    },

    failMission(reason) {
      this.activeMission = null;
      K.Map.clearWaypoint();
      this.updateHUD();
      K.UI.showToast(`MISSION FAILED: ${reason}`);
    },

    completeMission() {
      const m = this.activeMission;
      this.activeMission = null;
      K.Map.clearWaypoint();

      K.Player.addCash(m.reward);
      K.AudioFX.missionComplete();
      if (!this.completedIds.includes(m.id)) this.completedIds.push(m.id);

      let unlockMsg = '';
      if (this.completedIds.length >= 2 && !this.unlockedRides.superbike) {
        this.unlockedRides.superbike = true;
        this.spawnUnlockedRides();
        unlockMsg = ' + UNLOCKED Custom Superbike at Kalupur Tower!';
      }
      if (this.completedIds.length >= 5 && !this.unlockedRides.hypercar) {
        this.unlockedRides.hypercar = true;
        this.spawnUnlockedRides();
        unlockMsg = ' + UNLOCKED Apex V12 Hypercar at Kalupur Tower!';
      }

      K.UI.saveGame();
      this.updateHUD();
      K.UI.showToast(`MISSION PASSED! +₹${m.reward}${unlockMsg}`);
    },

    update(dt) {
      if (!this.activeMission) return;
      if ((K.World && K.World.isFlyingTransition) || (K.Perf && K.Perf.modalOpen)) return;
      const bustedEl = document.getElementById('busted-overlay');
      const wastedEl = document.getElementById('wasted-overlay');
      if ((bustedEl && !bustedEl.classList.contains('d-none')) || (wastedEl && !wastedEl.classList.contains('d-none'))) return;

      this.timer -= dt;
      if (this.timer <= 0) {
        this.failMission('Time ran out!');
        return;
      }

      // Only evaluate checkpoints in the mission's target city!
      const missionCity = this.activeMission.city || 'ahmedabad';
      const activeCity = K.World ? K.World.activeCity : 'ahmedabad';
      if (activeCity !== missionCity) {
        this.updateHUD();
        return;
      }

      const step = this.activeMission.steps[this.stepIndex];
      const dist = Math.hypot(K.Player.position.x - step.x, K.Player.position.z - step.z);
      const trainOK = !step.requireTrain || (K.Player.currentVehicle && K.Player.currentVehicle.isTrain);

      if (dist < step.radius && trainOK) {
        if (step.clearWantedOnComplete) K.PoliceSystem.clearWanted();
        this.stepIndex++;
        if (this.stepIndex >= this.activeMission.steps.length) {
          this.completeMission();
        } else {
          const next = this.activeMission.steps[this.stepIndex];
          K.Map.setWaypoint(next.label, next.x, next.z);
          K.AudioFX.cash();
          K.UI.showToast(`Objective Updated: ${next.label}`);
        }
      }
      this.updateHUD();
    },

    updateHUD() {
      const card = document.getElementById('mission-hud-card');
      if (!card) return;
      if (!this.activeMission) {
        card.classList.add('d-none');
        return;
      }
      card.classList.remove('d-none');
      const step = this.activeMission.steps[this.stepIndex];
      const mins = Math.floor(this.timer / 60);
      const secs = Math.floor(this.timer % 60);
      document.getElementById('mission-hud-title').textContent = this.activeMission.title;
      document.getElementById('mission-hud-timer').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      document.getElementById('mission-hud-obj').textContent = step ? step.label : '';
      document.getElementById('mission-hud-step').textContent = `STEP ${this.stepIndex + 1}/${this.activeMission.steps.length}`;
    }
  };

  K.Missions = Missions;
})(window.KALUPUR);
