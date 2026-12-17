window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const PoliceSystem = {
    wantedStars: 0,
    escapeTimer: 0,
    cruisers: [],
    roadblocks: [],
    chopper: null,
    spotlightHitTime: 0,
    chopperAudioTimer: 0,
    sirenClock: 0,
    sirenPhase: false,
    bustedCooldown: 0,
    scene: null,

    init(scene) {
      this.scene = scene;
      this.wantedStars = 0;
      this.escapeTimer = 0;
      this.cruisers = [];
      this.roadblocks = [];
      this.chopper = null;
      this.spotlightHitTime = 0;
    },

    reportCrime(starAdd = 1) {
      const wasZero = this.wantedStars === 0;
      const prevStars = this.wantedStars;
      this.wantedStars = Math.min(5, this.wantedStars + starAdd);
      this.escapeTimer = 300;
      if (wasZero) {
        K.UI.showToast('WANTED! Evade Gujarat Police for 05:00 to clear stars!');
      } else if (prevStars < 3 && this.wantedStars >= 3) {
        K.UI.showToast('3★ ALERT! Police Roadblocks & Spike Strips deployed in Kalupur!');
      } else if (prevStars < 4 && this.wantedStars >= 4) {
        K.UI.showToast('4★ ALERT! Police Air Wing Helicopter & Searchlight inbound!');
      }
      this.syncCruiserCount();
      if (this.wantedStars >= 3 && this.roadblocks.length < 2) this.deployRoadblock();
      if (this.wantedStars >= 4 && !this.chopper) this.spawnChopper();
    },

    clearWanted() {
      this.wantedStars = 0;
      this.escapeTimer = 0;
      this.spotlightHitTime = 0;
      for (let i = this.cruisers.length - 1; i >= 0; i--) {
        const pc = this.cruisers[i];
        if (K.Player.currentVehicle === pc) continue;
        this.scene.remove(pc.mesh);
        this.cruisers.splice(i, 1);
      }
      this.clearRoadblocks();
      this.despawnChopper();
    },

    clearRoadblocks() {
      for (let i = this.roadblocks.length - 1; i >= 0; i--) {
        const rb = this.roadblocks[i];
        this.scene.remove(rb.group);
        rb.barricadeProps.forEach((bp) => {
          const idx = K.Physics.props.indexOf(bp);
          if (idx !== -1) K.Physics.props.splice(idx, 1);
          this.scene.remove(bp.mesh);
        });
      }
      this.roadblocks = [];
    },

    deployRoadblock() {
      const spots = [
        { x: 174, z: 16, rotY: 0 },
        { x: -16, z: 129, rotY: Math.PI / 2 },
        { x: -56, z: -8, rotY: 0.7 },
        { x: 124, z: 82, rotY: 0.78 },
        { x: 44, z: 4, rotY: Math.PI / 2 }
      ];
      let chosen = spots[0], bestScore = -1;
      spots.forEach((sp) => {
        const d = Math.hypot(sp.x - K.Player.position.x, sp.z - K.Player.position.z);
        const already = this.roadblocks.some((r) => Math.hypot(r.x - sp.x, r.z - sp.z) < 25);
        if (!already && d > 28 && d < 170) {
          const score = 200 - Math.abs(d - 65);
          if (score > bestScore) { bestScore = score; chosen = sp; }
        }
      });

      const group = new THREE.Group();
      group.position.set(chosen.x, 0, chosen.z);
      group.rotation.y = chosen.rotY;

      const stripBase = new THREE.Mesh(
        new THREE.BoxGeometry(9.0, 0.08, 0.65),
        new THREE.MeshStandardMaterial({ color: 0x18181B, metalness: 0.8, roughness: 0.35 })
      );
      stripBase.position.set(0, 0.15, 0);
      group.add(stripBase);
      const spikeMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.95, roughness: 0.15 });
      for (let sx = -4.1; sx <= 4.1; sx += 0.55) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 4), spikeMat);
        sp.position.set(sx, 0.28, 0);
        group.add(sp);
      }
      const stripBeacon = new THREE.Mesh(
        new THREE.BoxGeometry(9.2, 0.03, 0.85),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.35 })
      );
      stripBeacon.position.set(0, 0.13, 0);
      group.add(stripBeacon);
      this.scene.add(group);

      const barricadeProps = [];
      const barTex = K.Textures.makeCanvasTexture(256, 96, (ctx, W, H) => {
        ctx.fillStyle = '#FACC15'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#111827';
        for (let x = -40; x < W; x += 44) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 22, 0); ctx.lineTo(x + 4, H); ctx.lineTo(x - 18, H); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(14, 28, W - 28, 38);
        ctx.fillStyle = '#DC2626'; ctx.font = 'bold 20px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('GUJARAT POLICE', W / 2, 47);
      });
      const barMat = new THREE.MeshStandardMaterial({ map: barTex, roughness: 0.5 });

      const cosR = Math.cos(chosen.rotY), sinR = Math.sin(chosen.rotY);
      [-3.8, 3.8].forEach((lx) => {
        const wx = chosen.x + lx * cosR, wz = chosen.z - lx * sinR;
        const bm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 0.45), barMat);
        bm.position.set(wx, 0.62, wz); bm.rotation.y = chosen.rotY; bm.castShadow = true;
        this.scene.add(bm);
        const prop = { mesh: bm, pos: new THREE.Vector3(wx, 0.62, wz), vel: new THREE.Vector3(), r: 0.95, spin: 0 };
        K.Physics.props.push(prop);
        barricadeProps.push(prop);
      });

      this.roadblocks.push({ x: chosen.x, z: chosen.z, rotY: chosen.rotY, group, barricadeProps, active: true });
    },

    spawnChopper() {
      const mesh = K.Vehicles.buildPoliceChopperMesh();
      mesh.position.set(K.Player.position.x + 38, 28, K.Player.position.z - 38);
      this.scene.add(mesh);

      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(5.5, 30, 20, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false })
      );
      this.scene.add(cone);

      const groundSpot = new THREE.Mesh(
        new THREE.CircleGeometry(5.2, 24),
        new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.24, depthWrite: false })
      );
      groundSpot.rotation.x = -Math.PI / 2; groundSpot.position.y = 0.16;
      this.scene.add(groundSpot);

      this.chopper = {
        mesh, cone, groundSpot, orbitAngle: 0,
        pos: new THREE.Vector3(K.Player.position.x + 38, 26, K.Player.position.z - 38),
        spotPos: new THREE.Vector3(K.Player.position.x, 0.16, K.Player.position.z)
      };
    },

    despawnChopper() {
      if (!this.chopper) return;
      this.scene.remove(this.chopper.mesh);
      this.scene.remove(this.chopper.cone);
      this.scene.remove(this.chopper.groundSpot);
      this.chopper = null;
    },

    syncCruiserCount() {
      const desired = this.wantedStars === 0 ? 0 : Math.min(3, Math.ceil(this.wantedStars / 2));
      while (this.cruisers.length < desired) this.spawnCruiser();
    },

    spawnCruiser() {
      const candidates = [
        { x: 174, z: 75 }, { x: 158, z: -85 }, { x: -165, z: 132 },
        { x: -155, z: -12 }, { x: 48, z: 118 }
      ];
      let best = candidates[0], bestDist = 0;
      candidates.forEach((c) => {
        const d = Math.hypot(c.x - K.Player.position.x, c.z - K.Player.position.z);
        if (d > bestDist && K.Physics.isSpotClear(c.x, c.z, 2.2)) { bestDist = d; best = c; }
      });

      const mesh = K.Vehicles.buildPoliceInterceptorMesh();
      mesh.position.set(best.x, 0, best.z);
      this.scene.add(mesh);

      const cop1 = K.Characters.createRealisticHumanRig({ skin: '#b57445', shirt: '#D2B48C', pants: '#A1887F' });
      cop1.setSeated(true); cop1.root.position.set(-0.46, 0.58, -0.05); mesh.add(cop1.root);
      const cop2 = K.Characters.createRealisticHumanRig({ skin: '#d99b66', shirt: '#D2B48C', pants: '#A1887F' });
      cop2.setSeated(true); cop2.root.position.set(0.46, 0.58, -0.05); mesh.add(cop2.root);

      this.cruisers.push({
        type: 'Police Interceptor', label: 'Gujarat Police PCR', isPolice: true, mesh,
        position: new THREE.Vector3(best.x, 0, best.z), vel: new THREE.Vector3(),
        vy: 0, suspY: 0, suspVel: 0, flatTires: false, lightsOn: true,
        rotationY: Math.atan2(K.Player.position.x - best.x, K.Player.position.z - best.z),
        steerAngle: 0, maxSpeed: 32, accel: 26, mass: 1280,
        hullCircles: [{ x: 0, z: 1.4, r: 1.08 }, { x: 0, z: 0, r: 1.1 }, { x: 0, z: -1.4, r: 1.08 }],
        driverSeat: new THREE.Vector3(-0.46, 0.58, -0.05),
        catSeat: new THREE.Vector3(0.46, 0.64, 0.42),
        friendSeats: [new THREE.Vector3(0.46, 0.58, -0.05), new THREE.Vector3(0, 0.58, -0.88)],
        cops: [cop1, cop2],
        wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots,
        headlights: mesh.userData.headlights, brakeLights: mesh.userData.brakeLights,
        lightBeams: mesh.userData.lightBeams,
        redBeacon: mesh.userData.redBeacon, blueBeacon: mesh.userData.blueBeacon,
        redHalo: mesh.userData.redHalo, blueHalo: mesh.userData.blueHalo
      });
    },

    update(dt, t) {
      if (this.bustedCooldown > 0) this.bustedCooldown -= dt;

      if (this.wantedStars > 0) {
        this.escapeTimer = Math.max(0, this.escapeTimer - dt);
        if (this.escapeTimer <= 0) {
          this.clearWanted();
          K.UI.showToast('ESCAPED! Gujarat Police lost your trail. Stars cleared!');
          return;
        }
        this.sirenClock += dt;
        if (this.sirenClock >= 0.34) {
          this.sirenClock = 0;
          this.sirenPhase = !this.sirenPhase;
          K.AudioFX.sirenTick(this.sirenPhase);
        }
      }

      if (K.Player.currentVehicle && !K.Player.currentVehicle.isTrain && !K.Player.currentVehicle.flatTires) {
        const pv = K.Player.currentVehicle;
        for (let i = 0; i < this.roadblocks.length; i++) {
          const rb = this.roadblocks[i];
          const dx = pv.position.x - rb.x, dz = pv.position.z - rb.z;
          const cosR = Math.cos(-rb.rotY), sinR = Math.sin(-rb.rotY);
          const lx = dx * cosR - dz * sinR, lz = dx * sinR + dz * cosR;
          if (Math.abs(lx) < 4.7 && Math.abs(lz) < 1.15) {
            pv.flatTires = true;
            K.AudioFX.tirePop();
            K.Physics.triggerShake(0.65);
            K.UI.showToast('SPIKE STRIP HIT! Flat tires! Patch in Phone (₹60) or Imtiaz’s Garage (FREE).');
          }
        }
      }

      if (this.chopper && !(K.Anime && K.Anime.isFrozenAt(this.chopper.pos.x, this.chopper.pos.z))) {
        const ch = this.chopper;
        ch.orbitAngle += dt * 0.42;
        const targetX = K.Player.position.x + Math.cos(ch.orbitAngle) * 26;
        const targetZ = K.Player.position.z + Math.sin(ch.orbitAngle) * 26;
        ch.pos.x += (targetX - ch.pos.x) * Math.min(1, dt * 1.4);
        ch.pos.z += (targetZ - ch.pos.z) * Math.min(1, dt * 1.4);
        ch.pos.y = 25 + Math.sin(t * 1.6) * 1.2;

        ch.mesh.position.copy(ch.pos);
        ch.mesh.rotation.y = Math.atan2(K.Player.position.x - ch.pos.x, K.Player.position.z - ch.pos.z);
        ch.mesh.rotation.x = 0.14;
        ch.mesh.userData.mainRotor.rotation.y += dt * 24;
        ch.mesh.userData.tailRotor.rotation.x += dt * 32;
        ch.mesh.userData.redStrobe.visible = this.sirenPhase;
        ch.mesh.userData.blueStrobe.visible = !this.sirenPhase;

        const sweepX = K.Player.position.x + Math.sin(t * 1.35) * 4.5;
        const sweepZ = K.Player.position.z + Math.cos(t * 1.1) * 4.5;
        ch.spotPos.x += (sweepX - ch.spotPos.x) * Math.min(1, dt * 2.2);
        ch.spotPos.z += (sweepZ - ch.spotPos.z) * Math.min(1, dt * 2.2);
        ch.groundSpot.position.set(ch.spotPos.x, 0.16, ch.spotPos.z);

        const mid = ch.pos.clone().add(ch.spotPos).multiplyScalar(0.5);
        ch.cone.position.copy(mid);
        const dirVec = ch.spotPos.clone().sub(ch.pos);
        ch.cone.scale.set(1, dirVec.length() / 30, 1);
        ch.cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dirVec.clone().normalize());

        this.chopperAudioTimer += dt;
        if (this.chopperAudioTimer >= 0.22) {
          this.chopperAudioTimer = 0;
          K.AudioFX.chopperThump();
        }

        if (Math.hypot(K.Player.position.x - ch.spotPos.x, K.Player.position.z - ch.spotPos.z) < 5.2) {
          this.spotlightHitTime += dt;
          if (this.spotlightHitTime > 2.5 && this.wantedStars < 5) {
            this.spotlightHitTime = 0;
            this.wantedStars = 5;
            this.escapeTimer = 300;
            this.syncCruiserCount();
            K.UI.showToast('5★ MAX ALERT! Caught in Police Chopper Spotlight!');
          }
        }
      }

      for (let i = 0; i < this.cruisers.length; i++) {
        const pc = this.cruisers[i];
        const redOn = this.sirenPhase;
        pc.redBeacon.material.color.setHex(redOn ? 0xFF2A2A : 0x450A0A);
        pc.blueBeacon.material.color.setHex(!redOn ? 0x3B82F6 : 0x172554);
        pc.redHalo.visible = redOn;
        pc.blueHalo.visible = !redOn;

        if (K.Player.currentVehicle === pc) continue;
        if (K.Anime && K.Anime.isFrozenAt(pc.position.x, pc.position.z)) continue;

        if (!pc.isFloating && (pc.position.y > 0 || (pc.vy && pc.vy > 0))) {
          pc.vy = (pc.vy || 0) - 24 * dt;
          pc.position.y += pc.vy * dt;
          if (pc.position.y <= 0) {
            pc.position.y = 0;
            if (Math.abs(pc.vy) > 5) { pc.vy = -pc.vy * 0.28; K.AudioFX.crash(0.6); }
            else pc.vy = 0;
          }
        }

        const flankAngle = (i - 1) * 0.45;
        const distracted = K.Combat && K.Combat.distractionTimer > 0 && K.Combat.distractionPos &&
          Math.hypot(K.Combat.distractionPos.x - pc.position.x, K.Combat.distractionPos.z - pc.position.z) < 75;
        const aimX = distracted ? K.Combat.distractionPos.x : K.Player.position.x;
        const aimZ = distracted ? K.Combat.distractionPos.z : K.Player.position.z;
        const toPlayerX = aimX - pc.position.x;
        const toPlayerZ = aimZ - pc.position.z;
        const distToPlayer = Math.hypot(K.Player.position.x - pc.position.x, K.Player.position.z - pc.position.z);

        const targetYaw = Math.atan2(toPlayerX, toPlayerZ) + (distToPlayer > 14 ? flankAngle * 0.3 : 0);
        let diff = targetYaw - pc.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        pc.steerAngle = Math.max(-0.55, Math.min(0.55, diff));
        pc.rotationY += Math.max(-2.4 * dt, Math.min(2.4 * dt, diff));

        const chaseSpeed = Math.min(26, 15 + this.wantedStars * 2.0);
        const desiredSpd = distToPlayer < 4.5 ? 5 : chaseSpeed;
        pc.vel.x += (Math.sin(pc.rotationY) * desiredSpd - pc.vel.x) * Math.min(1, dt * 3.6);
        pc.vel.z += (Math.cos(pc.rotationY) * desiredSpd - pc.vel.z) * Math.min(1, dt * 3.6);

        pc.position.x += pc.vel.x * dt;
        pc.position.z += pc.vel.z * dt;

        const spd = Math.hypot(pc.vel.x, pc.vel.z);
        pc.wheels.forEach((w) => (w.rotation.x += spd * dt * 2.5));
        pc.frontWheelPivots.forEach((p) => (p.rotation.y = pc.steerAngle * 0.6));

        if (this.wantedStars > 0 && distToPlayer < 4.0 && K.Player.speed < 3.6 && !(K.Player.currentVehicle && K.Player.currentVehicle.isTrain) && this.bustedCooldown <= 0) {
          this.triggerBusted();
          return;
        }
      }
    },

    syncTransforms(isNight) {
      for (let i = 0; i < this.cruisers.length; i++) {
        const pc = this.cruisers[i];
        if (pc.lightBeams) pc.lightBeams.forEach((b) => (b.visible = isNight && pc.lightsOn));
        if (K.Player.currentVehicle === pc) continue;
        pc.mesh.position.set(pc.position.x, pc.position.y || 0, pc.position.z);
        pc.mesh.rotation.set(pc.floodPitch || 0, pc.rotationY, pc.floodRoll || 0, 'YXZ');
      }
    },

    triggerBusted() {
      this.bustedCooldown = 5;
      const fine = Math.min(K.Player.cash, 150);
      K.Player.cash -= fine;
      this.clearWanted();
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      if (K.Missions && K.Missions.activeMission) K.Missions.failMission('You were BUSTED by Gujarat Police!');
      document.getElementById('busted-desc').textContent = `Gujarat Police intercepted you in Kalupur. Fine deducted: ₹${fine}`;
      document.getElementById('busted-overlay').classList.remove('d-none');
    }
  };

  K.PoliceSystem = PoliceSystem;
})(window.KALUPUR);
