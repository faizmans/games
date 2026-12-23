window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const HELIPAD_X = 43.5;
  const HELIPAD_Y = 14.48;
  const HELIPAD_Z = -40;

  function buildZyracHeliMesh() {
    const g = new THREE.Group();
    const obsidian = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.18, metalness: 0.78 });
    const cyanMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.08, metalness: 0.92, transparent: true, opacity: 0.62 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.88, roughness: 0.2 });

    // Sleek Executive Fuselage & Panoramic Nose Dome
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.65, 4.6), obsidian);
    cabin.position.set(0, 1.55, 0.2); cabin.castShadow = true; g.add(cabin);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.12, 16, 12), glassMat);
    nose.scale.set(0.98, 0.72, 1.25); nose.position.set(0, 1.55, 2.35); g.add(nose);
    const accentBand = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.16, 4.4), cyanMat);
    accentBand.position.set(0, 1.22, 0.2); g.add(accentBand);

    // Side ZYRAC Air-1 Liveries
    const sideL = K.Textures.createZyracBrandedBoard('ZYRAC AIR-1 · BY FAIZ', 'zyrac.in · EXECUTIVE CHOPPER', 2.85, 0.58);
    sideL.position.set(-1.16, 1.52, -0.1); sideL.rotation.y = -Math.PI / 2; g.add(sideL);
    const sideR = sideL.clone(); sideR.position.x = 1.16; sideR.rotation.y = Math.PI / 2; g.add(sideR);

    // Tail Boom & Vertical Fin
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 4.8), obsidian);
    boom.position.set(0, 1.72, -4.3); boom.castShadow = true; g.add(boom);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.8, 0.95), obsidian);
    fin.position.set(0, 2.25, -6.5); g.add(fin);
    const finLed = new THREE.Mesh(new THREE.BoxGeometry(0.20, 1.6, 0.12), cyanMat);
    finLed.position.set(0, 2.25, -6.95); g.add(finLed);

    // Twin Landing Skids
    [-1.08, 1.08].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 4.0, 8), chromeMat);
      skid.rotation.x = Math.PI / 2; skid.position.set(sx, 0.14, 0.2); g.add(skid);
      [-1.0, 1.1].forEach((sz) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 6), chromeMat);
        strut.position.set(sx * 0.85, 0.48, sz);
        strut.rotation.z = sx > 0 ? 0.35 : -0.35;
        g.add(strut);
      });
    });

    // Main 4-Blade Rotor Hub
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.65, 10), chromeMat);
    mast.position.set(0, 2.65, 0.2); g.add(mast);
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 2.95, 0.2);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.06, 0.30), chromeMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.06, 10.2), chromeMat);
    mainRotor.add(b1, b2);
    g.add(mainRotor);

    // Tail Rotor
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.28, 2.25, -6.5);
    tailRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.75, 0.16), cyanMat));
    g.add(tailRotor);

    // Searchlight & Aviation Strobe
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: 0xFEF9C3 }));
    hl.position.set(0, 0.92, 2.45); g.add(hl);
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(4.2, 22, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.set(0, -10.2, 6.5); beam.rotation.x = 0.28; beam.visible = false;
    g.add(beam);

    g.userData = { mainRotor, tailRotor, wheels: [], frontWheelPivots: [], headlights: [hl], brakeLights: [], lightBeams: [beam] };
    return g;
  }

  // Vibrant Uttarayan Kite-Patterned Skydiving Parachute Canopy!
  function buildUttarayanParachuteMesh() {
    const g = new THREE.Group();

    const kiteTex = K.Textures.makeCanvasTexture(512, 256, (ctx, W, H) => {
      // Multi-color Ahmedabad Uttarayan Patang (Diamond Kite) Patchwork Canopy!
      const colors = ['#F97316', '#38BDF8', '#EC4899', '#FACC15', '#22C55E', '#8B5CF6', '#EF4444', '#06B6D4'];
      const cols = 8;
      const cellW = W / cols;
      for (let i = 0; i < cols; i++) {
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(i * cellW, 0, cellW, H);
        // Inner white diamond patang motif on every panel
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.moveTo(i * cellW + cellW * 0.5, 16);
        ctx.lineTo((i + 1) * cellW - 6, H * 0.5);
        ctx.lineTo(i * cellW + cellW * 0.5, H - 16);
        ctx.lineTo(i * cellW + 6, H * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 4;
        ctx.strokeRect(i * cellW, 0, cellW, H);
      }
      // Bold Official ZYRAC Brand Banner across Center Canopy!
      ctx.fillStyle = '#111113';
      ctx.fillRect(W * 0.18, H * 0.32, W * 0.64, H * 0.36);
      ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 6;
      ctx.strokeRect(W * 0.18, H * 0.32, W * 0.64, H * 0.36);
      if (K.Textures.drawZyracLogo) K.Textures.drawZyracLogo(ctx, W * 0.27, H * 0.50, 62, { mode: 'card' });
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px "Space Grotesk", sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('ZYRAC · SKY', W * 0.36, H * 0.50);
    });

    // Curved Ram-Air Parachute Canopy Arc
    const canopyGeo = new THREE.CylinderGeometry(3.4, 3.4, 2.35, 18, 1, true, -Math.PI * 0.42, Math.PI * 0.84);
    canopyGeo.rotateZ(Math.PI / 2);
    canopyGeo.rotateY(Math.PI / 2);
    const canopy = new THREE.Mesh(
      canopyGeo,
      new THREE.MeshStandardMaterial({ map: kiteTex, roughness: 0.55, side: THREE.DoubleSide })
    );
    canopy.position.set(0, 1.4, 0);
    canopy.castShadow = true;
    g.add(canopy);

    // 4 Taut Parachute Riser Lines down to Player's Harness
    const lineMat = new THREE.LineBasicMaterial({ color: 0xE2E8F0 });
    [[-2.5, 0.7], [2.5, 0.7], [-2.5, -0.7], [2.5, -0.7]].forEach(([lx, lz]) => {
      const pts = [new THREE.Vector3(lx, 3.4, lz), new THREE.Vector3(lx * 0.1, 0, 0)];
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
    });

    g.visible = false;
    return g;
  }

  const Aviation = {
    scene: null,
    heli: null,
    rotorSpeed: 0,
    rotorAudioTimer: 0,

    // Skydiving & Uttarayan Parachute State
    skydiving: false,
    parachuteOpen: false,
    chuteMesh: null,

    init(scene) {
      this.scene = scene;
      this.rotorSpeed = 0;
      this.skydiving = false;
      this.parachuteOpen = false;

      this.spawnZyracHelicopter(scene);
      this.chuteMesh = buildUttarayanParachuteMesh();
      scene.add(this.chuteMesh);
    },

    spawnZyracHelicopter(scene) {
      const mesh = buildZyracHeliMesh();
      mesh.position.set(HELIPAD_X, HELIPAD_Y, HELIPAD_Z);
      scene.add(mesh);

      this.heli = {
        type: 'Helicopter',
        label: 'ZYRAC Air-1 Helicopter (by Faiz)',
        city: 'ahmedabad',
        isHelicopter: true,
        color: 0xE85D04,
        mesh,
        position: new THREE.Vector3(HELIPAD_X, HELIPAD_Y, HELIPAD_Z),
        vel: new THREE.Vector3(),
        vy: 0, pitch: 0, roll: 0, suspY: 0, suspVel: 0,
        rotationY: -Math.PI / 2, steerAngle: 0,
        maxSpeed: 42, accel: 26, mass: 2600,
        hullCircles: [{ x: 0, z: 1.4, r: 1.2 }, { x: 0, z: -1.4, r: 1.2 }],
        driverSeat: new THREE.Vector3(-0.46, 1.25, 0.75),
        catSeat: new THREE.Vector3(0.46, 1.35, 0.85),
        friendSeats: [new THREE.Vector3(0.46, 1.25, 0.75), new THREE.Vector3(0, 1.25, -0.35)],
        isDrifting: false, flatTires: false, lightsOn: true,
        wheels: mesh.userData.wheels,
        frontWheelPivots: mesh.userData.frontWheelPivots,
        headlights: mesh.userData.headlights,
        brakeLights: mesh.userData.brakeLights,
        lightBeams: mesh.userData.lightBeams
      };

      K.Player.vehicles.push(this.heli);
    },

    summonHelicopter() {
      if (!this.heli) return;
      if (K.Metro && K.Metro.isPlayerUnderground()) {
        K.UI.showToast('Take the Metro escalator up to street level to summon ZYRAC Air-1 Helicopter!');
        return;
      }
      if ((K.Zyrac && K.Zyrac.isInsideStudio(K.Player.position)) || (K.SameerTrading && K.SameerTrading.isInsideShop(K.Player.position)) || (K.MFClinic && K.MFClinic.isInsideClinic(K.Player.position)) || (K.Dubai && K.Dubai.isInsideMuseum && K.Dubai.isInsideMuseum(K.Player.position)) || (K.DubaiHospital && K.DubaiHospital.isInsideHospital(K.Player.position)) || (K.Luxury && K.Luxury.isInsideResidence(K.Player.position))) {
        K.UI.showToast('Step outside onto open ground to summon ZYRAC Air-1 Helicopter!');
        return;
      }
      if (K.Player.currentVehicle === this.heli) {
        K.UI.showToast('You are already piloting ZYRAC Air-1!');
        return;
      }
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      const yaw = K.Player.rotationY;
      const tmp = { x: K.Player.position.x + Math.sin(yaw) * 6.5, z: K.Player.position.z + Math.cos(yaw) * 6.5 };
      if (K.Physics) K.Physics.resolveCircleWorld(tmp, 2.4, null, K.Player.position.y);
      if (K.World && K.World.isDubai() && K.Dubai) K.Dubai.constrainEntity(tmp, 2.4, null, K.Player.position.y);
      else if (K.Riverfront) K.Riverfront.constrainEntity(tmp, 2.4, null, K.Player.position.y, true);

      const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(tmp.x, tmp.z, K.Player.position.y + 0.5) : { y: 0.125 };
      this.heli.city = K.World ? K.World.activeCity : 'ahmedabad';
      this.heli.position.set(tmp.x, Math.max(0, gInfo.y), tmp.z);
      this.heli.vel.set(0, 0, 0);
      this.heli.vy = 0;
      this.heli.pitch = 0; this.heli.roll = 0;
      this.heli.rotationY = yaw;
      this.heli.mesh.position.copy(this.heli.position);
      this.heli.mesh.rotation.set(0, yaw, 0, 'YXZ');
      K.UI.showToast('Summoned ZYRAC Air-1 Helicopter! Press E / RIDE to fly & bail out to skydive!');
    },

    // Trigger Mid-Air Bailout when exiting helicopter high above ground!
    startSkydive(fromPos, initVel) {
      this.skydiving = true;
      this.parachuteOpen = false;
      this.chuteMesh.visible = false;
      K.Player.position.copy(fromPos);
      K.Player.vel.copy(initVel).multiplyScalar(0.5);
      K.Player.vy = -2.5;
      K.Player.isGrounded = false;
      if (K.UI && K.UI.touchInput) K.UI.touchInput.fire = false;
      if (K.Weapons) { K.Weapons.reloadTimer = 0; K.Weapons.syncHeldMeshes(); K.Weapons.syncHUD(); }
      K.UI.showToast('SKYDIVING! Press SPACE / JUMP to deploy Uttarayan Kite Parachute!');
      this.syncChuteHUD();
    },

    deployParachute() {
      if (!this.skydiving || this.parachuteOpen) return false;
      this.parachuteOpen = true;
      this.chuteMesh.visible = true;
      K.Player.vy = Math.max(K.Player.vy * 0.22, -2.6); K.Physics.triggerShake(0.32); this.chuteScale = 0.25;
      K.AudioFX.fountainChime();
      K.UI.showToast('UTTARAYAN KITE PARACHUTE DEPLOYED! Steer with WASD / Joystick to land anywhere!');
      this.syncChuteHUD();
      return true;
    },

    endSkydive() {
      if (!this.skydiving) return;
      this.skydiving = false;
      this.parachuteOpen = false;
      if (this.chuteMesh) this.chuteMesh.visible = false;
      if (K.Weapons) { K.Weapons.syncHeldMeshes(); K.Weapons.syncHUD(); }
      this.syncChuteHUD();
    },

    syncChuteHUD() {
      const btn = document.getElementById('t-chute-btn');
      if (btn) btn.classList.toggle('d-none', !(this.skydiving && !this.parachuteOpen));
    },

    // Real-Working Cyclic-Tilt & Collective-Lift Helicopter Aerodynamics!
    stepHelicopterPhysics(v, dt, keys, touchInput) {
      const fwd = (keys['KeyW'] || keys['ArrowUp'] || touchInput.gas) ? 1 : 0;
      const back = (keys['KeyS'] || keys['ArrowDown'] || touchInput.brake) ? 1 : 0;
      const left = (keys['KeyA'] || keys['ArrowLeft'] || touchInput.steerLeft) ? 1 : 0;
      const right = (keys['KeyD'] || keys['ArrowRight'] || touchInput.steerRight) ? 1 : 0;
      const up = (keys['Space'] || touchInput.nitro) ? 1 : 0;
      const down = (keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.drift) ? 1 : 0;

      // Realistic Turbine Rotor Spool-Up (lift scales smoothly with rotor RPM!)
      const rpmTarget = (up || fwd || back || v.position.y > 1.0) ? 30.0 : 21.0;
      this.rotorSpeed += (rpmTarget - this.rotorSpeed) * Math.min(1, dt * 2.8);
      const liftAuth = Math.min(1, this.rotorSpeed / 22.0);

      const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y) : { y: 0 };
      const minY = Math.max(0, gInfo.y);
      const agl = Math.max(0, v.position.y - minY);
      const airborne = agl > 0.35;

      // Tail-rotor damped yaw torque
      const yawInput = left - right;
      v.yawVel = (v.yawVel || 0) + (yawInput * 2.15 - (v.yawVel || 0) * 3.8) * dt;
      v.rotationY += v.yawVel * dt;

      // Cyclic Pitch & Bank Roll (tilt rotor disc -> horizontal acceleration follows real tilt!)
      const tgtPitch = airborne ? (fwd - back) * 0.28 : 0;
      const tgtRoll = airborne ? (-yawInput * 0.30) : 0;
      v.pitch = (v.pitch || 0) + (tgtPitch - (v.pitch || 0)) * Math.min(1, dt * 4.8);
      v.roll = (v.roll || 0) + (tgtRoll - (v.roll || 0)) * Math.min(1, dt * 5.2);

      // Rotor Thrust Vector projected horizontally by cyclic pitch + quadratic aerodynamic air drag!
      const fx = Math.sin(v.rotationY), fz = Math.cos(v.rotationY);
      const rx = Math.cos(v.rotationY), rz = -Math.sin(v.rotationY);
      const thrustMag = airborne ? Math.sin(v.pitch) * 62.0 * liftAuth : 0;
      const bankSide = airborne ? -Math.sin(v.roll) * 14.0 * liftAuth : 0;
      const hSpd = Math.hypot(v.vel.x, v.vel.z);
      const airDrag = 0.42 + hSpd * 0.018;

      v.vel.x += (fx * thrustMag + rx * bankSide - v.vel.x * airDrag) * dt;
      v.vel.z += (fz * thrustMag + rz * bankSide - v.vel.z * airDrag) * dt;

      const nSpd = Math.hypot(v.vel.x, v.vel.z);
      if (nSpd > v.maxSpeed) {
        v.vel.x = (v.vel.x / nSpd) * v.maxSpeed;
        v.vel.z = (v.vel.z / nSpd) * v.maxSpeed;
      }

      // Collective Vertical Lift + Realistic Ground-Effect Cushion within 4m of Helipad/Street!
      const groundEffect = agl < 4.0 ? (1 - agl / 4.0) * 1.4 : 0;
      const tiltLoss = Math.max(0, 1 - Math.cos(v.pitch) * Math.cos(v.roll)) * 6.5;
      const targetVy = up ? (15.5 * liftAuth) : down ? -13.5 : (groundEffect * 0.25 - tiltLoss * 0.2);
      v.vy += (targetVy - v.vy) * Math.min(1, dt * 3.8);

      v.position.x += v.vel.x * dt;
      v.position.z += v.vel.z * dt;
      v.position.y += v.vy * dt;

      // Rotor Downwash Dust Swirl near ground or helipad!
      if (agl < 6.5 && this.rotorSpeed > 18 && Math.random() < 0.35) {
        const a = Math.random() * Math.PI * 2;
        K.Physics.spawnDust(v.position.x + Math.cos(a) * 3.2, minY + 0.15, v.position.z + Math.sin(a) * 3.2, 0xCBD5E1);
      }

      K.Physics.clampToKalupurPolygon(v.position, 2.5);
      if (v.position.y <= minY) {
        v.position.y = minY;
        if (v.vy < -5.5) K.Physics.triggerShake(0.28);
        v.vy = Math.max(0, v.vy);
        v.vel.multiplyScalar(Math.pow(0.06, dt));
      }
      const maxAlt = (K.World && K.World.isDubai()) ? 310 : 118;
      if (v.position.y > maxAlt) { v.position.y = maxAlt; v.vy = Math.min(0, v.vy); }

      v.mesh.position.copy(v.position);
      v.mesh.rotation.set(v.pitch, v.rotationY, v.roll, 'YXZ');

      if (!v.isEvtol) {
        this.rotorAudioTimer += dt;
        if (this.rotorAudioTimer >= Math.max(0.11, 0.22 - this.rotorSpeed * 0.003)) {
          this.rotorAudioTimer = 0;
          K.AudioFX.chopperThump();
        }
      }
    },

    // Smooth Skydiving & Uttarayan Parachute Gliding Physics!
    updateSkydive(dt, t, keys, cameraYaw, touchInput) {
      if (!this.skydiving) return;
      const p = K.Player;

      // Deploy parachute on Space/Jump or auto-deploy safely at 16m altitude!
      const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(p.position.x, p.position.z, p.position.y) : { y: 0 };
      const agl = p.position.y - Math.max(0, gInfo.y);

      if (!this.parachuteOpen && (keys['Space'] || touchInput.jump || agl < 16.5)) {
        this.deployParachute();
      }

      let mx = 0, mz = 0;
      if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
      if (touchInput.joyMag > 0.08) { mx = touchInput.joyX; mz = touchInput.joyY; }

      if (this.parachuteOpen) {
        // Gentle steerable gliding flight under the Uttarayan Kite Parachute!
        const turnInput = -mx;
        p.rotationY += turnInput * 1.9 * dt;
        const fx = Math.sin(p.rotationY), fz = Math.cos(p.rotationY);
        const glideSpd = mz < -0.1 ? 15.5 : (mz > 0.1 ? 4.5 : 10.5);
        p.vel.x += (fx * glideSpd - p.vel.x) * Math.min(1, dt * 3.8);
        p.vel.z += (fz * glideSpd - p.vel.z) * Math.min(1, dt * 3.8);
        const flare = agl < 5.0 ? 0.58 : 1.0; const sinkRate = (mz < -0.1 ? -5.2 : (mz > 0.1 ? -2.3 : -3.4)) * flare;
        p.vy += (sinkRate - p.vy) * Math.min(1, dt * 4.5);

        p.position.x += p.vel.x * dt;
        p.position.z += p.vel.z * dt;
        p.position.y += p.vy * dt;

        // Position Parachute Canopy cleanly overhead, swaying gently!
        this.chuteScale = Math.min(1.0, (this.chuteScale || 1.0) + dt * 3.8); this.chuteMesh.scale.setScalar(this.chuteScale); this.chuteMesh.position.set(p.position.x, p.position.y + 1.55, p.position.z);
        this.chuteMesh.rotation.set(0.12, p.rotationY, turnInput * 0.25 + Math.sin(t * 2.5) * 0.04, 'YXZ');
      } else {
        // Freefall skydiving descent with horizontal air control!
        if (Math.hypot(mx, mz) > 0.05) {
          const ang = Math.atan2(mx, mz) + cameraYaw;
          p.rotationY = ang;
          p.vel.x += (Math.sin(ang) * 14 - p.vel.x) * Math.min(1, dt * 3);
          p.vel.z += (Math.cos(ang) * 14 - p.vel.z) * Math.min(1, dt * 3);
        }
        p.vy = Math.max(-24, p.vy - 14 * dt);
        p.position.x += p.vel.x * dt;
        p.position.z += p.vel.z * dt;
        p.position.y += p.vy * dt;
        if (Math.random() < 0.65) {
          K.Physics.spawnDust(p.position.x + (Math.random() - 0.5) * 1.2, p.position.y + 0.8, p.position.z + (Math.random() - 0.5) * 1.2, 0xE0F2FE);
        }
      }

      K.Physics.clampToKalupurPolygon(p.position, 1.0);
      p.speed = Math.hypot(p.vel.x, p.vel.z);
      p.isMoving = true;
      p.isGrounded = false;

      // Soft Touchdown Check (land cleanly on ground, roofs, Atal Bridge, Naginawadi, or splash into water!)
      const gAfter = K.Riverfront ? K.Riverfront.getGroundInfo(p.position.x, p.position.z, p.position.y) : { y: 0 };
      const waveY = K.Flood ? K.Flood.getWaveHeight(p.position.x, p.position.z) : -99;
      const landY = Math.max(gAfter.y, waveY > -50 ? waveY - 1.1 : -99);
      if (p.position.y <= landY + 0.1) {
        p.position.y = landY;
        p.vy = 0;
        p.isGrounded = true;
        p.landingSquash = 0.7;
        this.endSkydive();
        K.AudioFX.footstep('ground', true, false);
        K.UI.showToast(`Smooth Parachute Landing at ${K.Map.getAreaName(p.position.x, p.position.z)}!`);
      }
    },

    update(dt, t, isNight) {
      if (this.heli) {
        const v = this.heli;
        const piloted = K.Player.currentVehicle === v;
        if (!piloted) {
          // Gently spin down rotors & settle helicopter safely if bailed out mid-air!
          this.rotorSpeed = Math.max(0, this.rotorSpeed - dt * 5.5);
          const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y) : { y: 0 };
          const minY = Math.max(0, gInfo.y);
          if (v.position.y > minY + 0.05) {
            v.vy = Math.max(-10, (v.vy || 0) - 9 * dt);
            v.position.y = Math.max(minY, v.position.y + v.vy * dt);
            v.vel.multiplyScalar(Math.pow(0.4, dt));
            v.position.x += v.vel.x * dt;
            v.position.z += v.vel.z * dt;
            v.mesh.position.copy(v.position);
          } else {
            v.position.y = minY; v.vy = 0; v.pitch *= 0.9; v.roll *= 0.9;
            v.mesh.position.copy(v.position);
            v.mesh.rotation.set(v.pitch, v.rotationY, v.roll, 'YXZ');
          }
        }
        v.mesh.userData.mainRotor.rotation.y += this.rotorSpeed * dt;
        v.mesh.userData.tailRotor.rotation.x += this.rotorSpeed * 1.4 * dt;
        if (v.lightBeams) v.lightBeams.forEach((b) => (b.visible = isNight && v.lightsOn && piloted));
      }

      // Spin 6 electric rotors & auto-settle any unpiloted Dubai eVTOL Sky-Taxi in BOTH Ahmedabad and Dubai!
      const curCity = K.World ? K.World.activeCity : 'ahmedabad';
      const vehs = (K.Player && K.Player.vehicles) ? K.Player.vehicles : [];
      for (let i = 0; i < vehs.length; i++) {
        const ev = vehs[i];
        if (!ev.isEvtol || (ev.city || 'ahmedabad') !== curCity) continue;
        const piloted = K.Player.currentVehicle === ev;
        const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(ev.position.x, ev.position.z, ev.position.y) : { y: 0 };
        const minY = Math.max(0, gInfo.y);
        if (!piloted) {
          if (ev.position.y > minY + 0.05) {
            ev.vy = Math.max(-9, (ev.vy || 0) - 8 * dt);
            ev.position.y = Math.max(minY, ev.position.y + ev.vy * dt);
            ev.vel.multiplyScalar(Math.pow(0.4, dt));
            ev.position.x += ev.vel.x * dt;
            ev.position.z += ev.vel.z * dt;
            ev.mesh.position.copy(ev.position);
          } else {
            ev.position.y = minY; ev.vy = 0; ev.pitch *= 0.9; ev.roll *= 0.9;
            ev.mesh.position.copy(ev.position);
            ev.mesh.rotation.set(ev.pitch, ev.rotationY, ev.roll, 'YXZ');
          }
        }
        if (ev.evtolRotors) {
          const rSpd = (piloted || ev.position.y > minY + 0.5) ? 26.0 : 2.2;
          for (let r = 0; r < ev.evtolRotors.length; r++) {
            ev.evtolRotors[r].rotation.y += dt * rSpd * (r % 2 === 0 ? 1 : -1);
          }
        }
      }
    }
  };

  K.Aviation = Aviation;
})(window.KALUPUR);
