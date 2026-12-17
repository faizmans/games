window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  function createRealisticHumanRig(opts) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const skinMat = new THREE.MeshStandardMaterial({ color: opts.skin || '#d99b66', roughness: 0.62 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirt || '#D95D39', roughness: 0.72 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pants || '#1E2430', roughness: 0.82 });
    const hairMat = new THREE.MeshStandardMaterial({ color: opts.hair || '#14151A', roughness: 0.88 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xF3F4F6, roughness: 0.5 });

    // Pelvis & Upper-Torso Counter-Twist Hierarchy (keeps y=0 origin so all Hero/Anime props align accurately!)
    const pelvisGrp = new THREE.Group();
    body.add(pelvisGrp);
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.22, 12), pantsMat);
    pelvis.position.y = 0.92; pelvis.castShadow = true; pelvisGrp.add(pelvis);

    const upperGrp = new THREE.Group();
    body.add(upperGrp);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.54, 14), shirtMat);
    torso.scale.set(1.15, 1, 0.72); torso.position.y = 1.28; torso.castShadow = true; upperGrp.add(torso);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 10), skinMat);
    neck.position.y = 1.59; upperGrp.add(neck);

    const headGrp = new THREE.Group(); headGrp.position.y = 1.74;
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), skinMat);
    cranium.scale.set(0.92, 1.08, 0.98); cranium.castShadow = true; headGrp.add(cranium);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.06, 6), skinMat);
    nose.rotation.x = Math.PI / 2; nose.position.set(0, -0.01, 0.13); headGrp.add(nose);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    [-0.044, 0.044].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), eyeMat);
      eye.position.set(ex, 0.02, 0.118); headGrp.add(eye);
    });
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.142, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.position.y = 0.015; headGrp.add(hair); upperGrp.add(headGrp);

    function makeArm(side) {
      const shoulder = new THREE.Group(); shoulder.position.set(side * 0.28, 1.50, 0);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.28, 10), shirtMat);
      upper.position.y = -0.14; upper.castShadow = true; shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -0.28;
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.26, 10), skinMat);
      fore.position.y = -0.13; fore.castShadow = true; elbow.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
      hand.position.y = -0.27; elbow.add(hand);
      shoulder.add(elbow); upperGrp.add(shoulder);
      return { shoulder, elbow };
    }
    const leftArm = makeArm(-1), rightArm = makeArm(1);

    function makeLeg(side) {
      const hip = new THREE.Group(); hip.position.set(side * 0.11, 0.88, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.068, 0.42, 10), pantsMat);
      thigh.position.y = -0.21; thigh.castShadow = true; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -0.42;
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.052, 0.40, 10), pantsMat);
      shin.position.y = -0.20; shin.castShadow = true; knee.add(shin);
      // Articulated Ankle Pivot for authentic heel-strike & toe-off rolling!
      const ankle = new THREE.Group(); ankle.position.set(0, -0.40, 0);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.23), shoeMat);
      shoe.position.set(0, -0.02, 0.045); shoe.castShadow = true; ankle.add(shoe);
      knee.add(ankle);
      hip.add(knee); pelvisGrp.add(hip);
      return { hip, knee, ankle };
    }
    const leftLeg = makeLeg(-1), rightLeg = makeLeg(1);

    return {
      root, body, pelvisGrp, upperGrp, headGrp, leftArm, rightArm, leftLeg, rightLeg,
      setSeated(isSeated) {
        if (isSeated) {
          body.position.set(0, -0.42, 0);
          body.rotation.set(0, 0, 0);
          pelvisGrp.rotation.set(0, 0, 0);
          upperGrp.rotation.set(0, 0, 0);
          headGrp.rotation.set(0, 0, 0);
          leftLeg.hip.rotation.x = -1.35; rightLeg.hip.rotation.x = -1.35;
          leftLeg.knee.rotation.x = 1.35; rightLeg.knee.rotation.x = 1.35;
          leftLeg.ankle.rotation.x = 0.15; rightLeg.ankle.rotation.x = 0.15;
          leftArm.shoulder.rotation.set(-0.65, 0, 0); rightArm.shoulder.rotation.set(-0.65, 0, 0);
          leftArm.elbow.rotation.x = -0.45; rightArm.elbow.rotation.x = -0.45;
        } else {
          body.position.set(0, 0, 0);
          body.rotation.set(0, 0, 0);
          pelvisGrp.rotation.set(0, 0, 0);
          upperGrp.rotation.set(0, 0, 0);
          headGrp.rotation.set(0, 0, 0);
          leftLeg.hip.rotation.x = 0; rightLeg.hip.rotation.x = 0;
          leftLeg.knee.rotation.x = 0; rightLeg.knee.rotation.x = 0;
          leftLeg.ankle.rotation.x = 0; rightLeg.ankle.rotation.x = 0;
          leftArm.shoulder.rotation.set(0, 0, 0); rightArm.shoulder.rotation.set(0, 0, 0);
          leftArm.elbow.rotation.x = 0; rightArm.elbow.rotation.x = 0;
        }
      }
    };
  }


  // =====================================================================
  // REALISTIC BIOMECHANICAL HUMAN WALKING / JOGGING / SPRINTING GAIT ENGINE
  // =====================================================================
  function applyRealisticGait(rig, phase, speed, t, opts = {}) {
    if (!rig || !rig.leftLeg || !rig.rightLeg) return;
    const blend = Math.max(0, Math.min(1, opts.blend !== undefined ? opts.blend : (speed > 0.2 ? Math.min(1, speed / 1.8) : 0)));
    const runRatio = Math.max(0, Math.min(1, (speed - 3.6) / 3.2)); // 0 = walk, 1 = full athletic sprint
    const turnRate = opts.turnRate || 0;
    const slope = opts.slope || 0;
    const squash = opts.landingSquash || 0;
    const skipRightArm = !!opts.skipRightArm;
    const grounded = opts.grounded !== false;

    // Mid-air natural athletic jump pose
    if (!grounded) {
      const airPitch = Math.max(-0.22, Math.min(0.28, -(opts.vy || 0) * 0.028));
      rig.body.rotation.set(airPitch, 0, 0);
      rig.body.position.set(0, 0, 0);
      if (rig.pelvisGrp) rig.pelvisGrp.rotation.set(0, 0, 0);
      if (rig.upperGrp) rig.upperGrp.rotation.set(0, 0, 0);
      rig.leftLeg.hip.rotation.x = -0.42;
      rig.leftLeg.knee.rotation.x = 0.72;
      if (rig.leftLeg.ankle) rig.leftLeg.ankle.rotation.x = 0.28;
      rig.rightLeg.hip.rotation.x = 0.22;
      rig.rightLeg.knee.rotation.x = 0.48;
      if (rig.rightLeg.ankle) rig.rightLeg.ankle.rotation.x = 0.22;
      rig.leftArm.shoulder.rotation.set(-0.55, 0, 0.18);
      rig.leftArm.elbow.rotation.x = -0.65;
      if (!skipRightArm) {
        rig.rightArm.shoulder.rotation.set(-0.35, 0, -0.18);
        rig.rightArm.elbow.rotation.x = -0.65;
      }
      return;
    }

    // Smooth Idle Breathing & Weight Shift
    const breath = Math.sin(t * 2.15) * 0.011;
    const idleShift = Math.sin(t * 0.95) * 0.014 * (1 - blend);

    // Biomechanical Asymmetric Leg Kinematics (Separate Swing Clearance vs Stance Cushion!)
    const sL = Math.sin(phase), cL = Math.cos(phase);
    const sR = -sL, cR = -cL;

    const strideAmp = (0.42 + runRatio * 0.44) * blend;
    const hipL = sL * strideAmp - (slope > 0 ? Math.max(0, sL) * slope * 0.45 : 0);
    const hipR = sR * strideAmp - (slope > 0 ? Math.max(0, sR) * slope * 0.45 : 0);

    // Knee bends sharply during forward swing (c < 0 => lifting foot behind -> forward) + subtle shock-absorption on heel-strike!
    const swingKneeL = Math.max(0, -cL) * (0.62 + runRatio * 0.68) * blend;
    const stanceKneeL = Math.max(0, sL * 0.14) * blend;
    const kneeL = swingKneeL + stanceKneeL + squash * 0.58;

    const swingKneeR = Math.max(0, -cR) * (0.62 + runRatio * 0.68) * blend;
    const stanceKneeR = Math.max(0, sR * 0.14) * blend;
    const kneeR = swingKneeR + stanceKneeR + squash * 0.58;

    // Ankle Articulation: dorsiflex (toes up) on heel-strike, plantarflex (push-off) on toe-off!
    const ankleL = (-sL * 0.24 - Math.max(0, -cL) * 0.22) * blend - squash * 0.22;
    const ankleR = (-sR * 0.24 - Math.max(0, -cR) * 0.22) * blend - squash * 0.22;

    rig.leftLeg.hip.rotation.x = hipL - squash * 0.34;
    rig.rightLeg.hip.rotation.x = hipR - squash * 0.34;
    rig.leftLeg.knee.rotation.x = kneeL;
    rig.rightLeg.knee.rotation.x = kneeR;
    if (rig.leftLeg.ankle) rig.leftLeg.ankle.rotation.x = ankleL;
    if (rig.rightLeg.ankle) rig.rightLeg.ankle.rotation.x = ankleR;

    // Natural Opposite Arm Swing + Dynamic Elbow Flexion (pumps higher while running!)
    const armAmp = (0.36 + runRatio * 0.52) * blend;
    const armOut = 0.045 + runRatio * 0.05;
    rig.leftArm.shoulder.rotation.x = (-sL * armAmp) + Math.sin(t * 2.15) * 0.025 * (1 - blend);
    rig.leftArm.shoulder.rotation.z = armOut;
    rig.leftArm.elbow.rotation.x = -(0.16 + blend * (0.18 + Math.max(0, -sL) * 0.28 + runRatio * 0.72));

    if (!skipRightArm) {
      rig.rightArm.shoulder.rotation.x = (-sR * armAmp) - Math.sin(t * 2.15) * 0.025 * (1 - blend);
      rig.rightArm.shoulder.rotation.z = -armOut;
      rig.rightArm.elbow.rotation.x = -(0.16 + blend * (0.18 + Math.max(0, -sR) * 0.28 + runRatio * 0.72));
    }

    // Center-of-Mass Double-Frequency Vertical Bounce (lowest at footstrike, highest at mid-stance!)
    const stepBounce = (-Math.cos(phase * 2) * 0.5 + 0.5) * (0.032 + runRatio * 0.046) * blend;
    const lateralSway = sL * (0.022 + runRatio * 0.012) * blend + idleShift;
    rig.body.position.set(lateralSway, stepBounce + breath - squash * 0.16, 0);

    // Forward Athletic Lean (increases with sprint & uphill slopes) + Banking into Turns!
    const forwardLean = (0.04 + runRatio * 0.18) * blend + Math.max(-0.12, Math.min(0.18, slope * 0.45)) * blend + squash * 0.18;
    const bankRoll = Math.max(-0.22, Math.min(0.22, -turnRate * (0.045 + runRatio * 0.045))) + (sL * 0.035 * blend);
    rig.body.rotation.set(forwardLean, 0, bankRoll);

    // Authentic Pelvis Twist vs Upper-Torso Counter-Rotation + Head Gaze Stabilization!
    if (rig.pelvisGrp && rig.upperGrp) {
      const hipTwist = sL * (0.10 + runRatio * 0.06) * blend;
      const chestTwist = -sL * (0.09 + runRatio * 0.07) * blend;
      rig.pelvisGrp.rotation.y = hipTwist;
      rig.pelvisGrp.rotation.z = -sL * 0.042 * blend;
      rig.upperGrp.rotation.y = chestTwist;
      // Head smoothly stabilizes against torso twist & subtly looks into turns
      rig.headGrp.rotation.y = -chestTwist * 0.72 + Math.max(-0.28, Math.min(0.28, turnRate * 0.09));
      rig.headGrp.rotation.x = -forwardLean * 0.45 + Math.sin(t * 1.4) * 0.02 * (1 - blend);
    }
  }

  /* =====================================================================
     PLAYER CONTROLLER (REALISTIC WALK, EASY DRIVING, WET HYDROPLANING & TRAIN)
     ===================================================================== */
  const Player = {
    rig: null, glbModel: null, cricketBat: null, usingGLB: false, scene: null,
    vehicles: [], currentVehicle: null,
    position: new THREE.Vector3(-14, 0, -54), vel: new THREE.Vector3(),
    vy: 0, r: 0.36, isPlayer: true, inVehicle: false, rotationY: 0,
    isGrounded: true, isSwimming: false, isMoving: false, speed: 0, walkCycle: 0, prevWalkSin: 0, gaitBlend: 0, turnRate: 0, landingSquash: 0, groundSlope: 0, groundSurface: 'ground', punchCooldown: 0,
    cash: 500,

    init(scene, profile) {
      this.scene = scene;
      this.cash = typeof profile.cash === 'number' ? profile.cash : 500;
      this.buildAvatar(profile);
      if (profile.modelMode === 'glb') this.loadPlayerGLB('models/player.glb', 'player.glb', true);
      this.spawnVehicles(scene);
    },

    buildAvatar(profile) {
      if (this.rig) this.scene.remove(this.rig.root);
            const activeHero = K.Superheroes ? K.Superheroes.getActiveHero() : null;
      this.rig = activeHero
        ? K.Superheroes.buildHeroRig(activeHero)
        : createRealisticHumanRig({ skin: profile.skin, shirt: profile.shirt, pants: profile.pants });
      // Attach 3D Wooden Cricket Bat to Right Hand (toggled via Combat gadget)
      const batGrp = new THREE.Group();
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.024, 0.30, 8),
        new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.9 })
      );
      handle.position.y = -0.10;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.62, 0.045),
        new THREE.MeshStandardMaterial({ color: 0xE5C185, roughness: 0.62 })
      );
      blade.position.y = -0.52;
      blade.castShadow = true;
      batGrp.add(handle, blade);
      batGrp.position.set(0, -0.26, 0.05);
      batGrp.rotation.x = Math.PI / 2;
      batGrp.visible = !!(K.Combat && K.Combat.activeGadget === 'bat');
      this.rig.rightArm.elbow.add(batGrp);
      this.cricketBat = batGrp;
      this.rig.root.position.copy(this.position);
      if (this.usingGLB && this.glbModel && !(K.Superheroes && K.Superheroes.getActiveHero())) {
        this.rig.body.visible = false;
        this.rig.root.add(this.glbModel);
      }
      this.scene.add(this.rig.root);
    },

    loadPlayerGLB(url, filename, silentFail = false) {
      if (typeof THREE.GLTFLoader === 'undefined') return;
      const loader = new THREE.GLTFLoader();
      loader.load(
        url,
        (gltf) => {
          if (this.glbModel) this.rig.root.remove(this.glbModel);
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3(); box.getSize(size);
          model.scale.setScalar(size.y > 0.01 ? 1.82 / size.y : 1.0);
          const sBox = new THREE.Box3().setFromObject(model);
          model.position.y = -sBox.min.y;
          model.traverse((ch) => { if (ch.isMesh) { ch.castShadow = true; ch.receiveShadow = true; } });
          this.glbModel = model; this.usingGLB = true;
          this.rig.body.visible = false; this.rig.root.add(model);
          const glbLbl = document.getElementById('glb-btn-label');
          if (glbLbl) glbLbl.textContent = 'GLB Loaded';
          K.UI.showToast(`Loaded 3D character: ${filename}`);
        },
        undefined,
        () => { if (!silentFail) K.UI.showToast('Unable to read .GLB file.'); }
      );
    },

    setModelMode(mode, profile) {
      if (mode === 'procedural') { this.usingGLB = false; this.buildAvatar(profile); }
      else if (this.glbModel) { this.usingGLB = true; this.buildAvatar(profile); }
      else { this.loadPlayerGLB('models/player.glb', 'player.glb'); }
    },

    addCash(amt) { this.cash += amt; },

    addVehicleSpec(spec) {
      const mesh = K.Vehicles.buildDetailedVehicleMesh(spec.type, spec.color);
      mesh.position.set(spec.x, 0, spec.z);
      this.scene.add(mesh);
      const vObj = {
        ...spec,
        mesh,
        position: new THREE.Vector3(spec.x, 0, spec.z),
        vel: new THREE.Vector3(),
        vy: 0, suspY: 0, suspVel: 0, rotationY: spec.rotationY || 0, steerAngle: 0,
        isDrifting: false, flatTires: false, lightsOn: true,
        wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots,
        headlights: mesh.userData.headlights, brakeLights: mesh.userData.brakeLights,
        lightBeams: mesh.userData.lightBeams
      };
      this.vehicles.push(vObj);
      return vObj;
    },

    spawnVehicles(scene) {
      this.vehicles = [];
      const specs = [
        {
          type: 'Scooter', label: 'Kalupur Scooter', x: -16, z: -50, color: 0xE5E7EB, maxSpeed: 22, accel: 19, mass: 165,
          hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }],
          driverSeat: new THREE.Vector3(0, 0.72, -0.05), catSeat: new THREE.Vector3(0, 0.56, 0.36),
          friendSeats: [new THREE.Vector3(0, 0.74, -0.58), new THREE.Vector3(0, 0.74, -0.82)]
        },
        {
          type: 'Scooter', label: 'Mandir Street Scooter', x: -136, z: -56, color: 0x38BDF8, maxSpeed: 22, accel: 19, mass: 165,
          hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }],
          driverSeat: new THREE.Vector3(0, 0.72, -0.05), catSeat: new THREE.Vector3(0, 0.56, 0.36),
          friendSeats: [new THREE.Vector3(0, 0.74, -0.58), new THREE.Vector3(0, 0.74, -0.82)]
        },
        {
          type: 'Auto-Rickshaw', label: 'Kalupur Station Rixa', x: 184, z: 62, color: 0xEAB308, maxSpeed: 20, accel: 17, mass: 380,
          hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }],
          driverSeat: new THREE.Vector3(0, 0.78, 0.35), catSeat: new THREE.Vector3(0.42, 0.72, -0.55),
          friendSeats: [new THREE.Vector3(-0.36, 0.72, -0.55), new THREE.Vector3(0.05, 0.72, -0.58)]
        },
        {
          type: 'Auto-Rickshaw', label: 'Panchkuva Rixa', x: 52, z: 125, color: 0xEAB308, maxSpeed: 20, accel: 17, mass: 380,
          hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }],
          driverSeat: new THREE.Vector3(0, 0.78, 0.35), catSeat: new THREE.Vector3(0.42, 0.72, -0.55),
          friendSeats: [new THREE.Vector3(-0.36, 0.72, -0.55), new THREE.Vector3(0.05, 0.72, -0.58)]
        },
        {
          type: 'Sports Car', label: 'GT Coupe', x: 162, z: 12, color: 0xD95D39, maxSpeed: 34, accel: 27, mass: 1150,
          hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }],
          driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05), catSeat: new THREE.Vector3(0.46, 0.62, 0.42),
          friendSeats: [new THREE.Vector3(0.46, 0.56, -0.05), new THREE.Vector3(0, 0.56, -0.85)]
        },
        {
          type: 'Sports Car', label: 'Amdavad V8 Roadster', x: -66, z: -6, color: 0xE29B47, maxSpeed: 35, accel: 28, mass: 1180,
          hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }],
          driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05), catSeat: new THREE.Vector3(0.46, 0.62, 0.42),
          friendSeats: [new THREE.Vector3(0.46, 0.56, -0.05), new THREE.Vector3(0, 0.56, -0.85)]
        },
        {
          type: 'Mini Tempo', label: 'Tankshal Delivery Tempo', x: -108, z: 72, color: 0x2563EB, maxSpeed: 19, accel: 15, mass: 950,
          hullCircles: [{ x: 0, z: 1.25, r: 0.98 }, { x: 0, z: 0, r: 1.02 }, { x: 0, z: -1.25, r: 1.02 }],
          driverSeat: new THREE.Vector3(-0.42, 0.86, 0.95), catSeat: new THREE.Vector3(0.42, 0.86, 1.05),
          friendSeats: [new THREE.Vector3(0.42, 0.86, 0.82), new THREE.Vector3(-0.35, 0.86, -0.65)]
        }
      ];
      specs.forEach((s) => this.addVehicleSpec(s));
    },

    getAllDrivableVehicles() {
      const list = this.vehicles.concat(K.Traffic ? K.Traffic.vehicles : []).concat(K.PoliceSystem.cruisers);
      if (K.Map.trainObj) list.push(K.Map.trainObj);
      return list;
    },

    // Universal 1-Tap Vehicle Spawner so player can summon & drive ANY vehicle class anytime!
    spawnAnyVehicle(typeKey) {
      if (this.currentVehicle) this.toggleVehicle();
      const yaw = this.rotationY;
      const sx = this.position.x + Math.sin(yaw) * 4.5;
      const sz = this.position.z + Math.cos(yaw) * 4.5;
      const tmp = { x: sx, z: sz };
      K.Physics.resolveCircleWorld(tmp, 1.5, null);

      if (typeKey === 'Jet Ski' || typeKey === 'Speedboat') {
        if (K.Flood) K.Flood.summonWatercraft(typeKey);
        return;
      }
      if (typeKey === 'River Cruise') {
        if (K.Riverfront && K.Riverfront.cruiseBoat) {
          const cb = K.Riverfront.cruiseBoat;
          cb.position.set(-312, Math.max(-1.9, K.Flood ? K.Flood.waterLevel : 0), 82);
          cb.vel.set(0, 0, 0);
          K.UI.showToast('Sabarmati River Cruise docked at Boating Jetty! Teleporting you aboard...');
          this.teleport(-284, 82);
          this.position.y = -1.25;
        }
        return;
      }

      const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(tmp.x, tmp.z, this.position.y) : { y: 0 };
      const catalog = {
        'Scooter': { type: 'Scooter', label: 'Kalupur Scooter', color: 0x38BDF8, maxSpeed: 23, accel: 20, mass: 165, hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }], driverSeat: new THREE.Vector3(0, 0.72, -0.05), catSeat: new THREE.Vector3(0, 0.56, 0.36), friendSeats: [new THREE.Vector3(0, 0.74, -0.58), new THREE.Vector3(0, 0.74, -0.82)] },
        'Auto-Rickshaw': { type: 'Auto-Rickshaw', label: 'Amdavad Rixa', color: 0xEAB308, maxSpeed: 21, accel: 18, mass: 380, hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }], driverSeat: new THREE.Vector3(0, 0.78, 0.35), catSeat: new THREE.Vector3(0.42, 0.72, -0.55), friendSeats: [new THREE.Vector3(-0.36, 0.72, -0.55), new THREE.Vector3(0.05, 0.72, -0.58)] },
        'Sports Car': { type: 'Sports Car', label: 'Amdavad GT Coupe', color: 0xF43F5E, maxSpeed: 36, accel: 29, mass: 1150, hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }], driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05), catSeat: new THREE.Vector3(0.46, 0.62, 0.42), friendSeats: [new THREE.Vector3(0.46, 0.56, -0.05), new THREE.Vector3(0, 0.56, -0.85)] },
        'Superbike': { type: 'Superbike', label: 'Kalupur Hayabusa GT', color: 0xE29B47, maxSpeed: 40, accel: 34, mass: 220, hullCircles: [{ x: 0, z: 0.65, r: 0.50 }, { x: 0, z: -0.65, r: 0.50 }], driverSeat: new THREE.Vector3(0, 0.88, -0.15), catSeat: new THREE.Vector3(0, 1.08, 0.34), friendSeats: [new THREE.Vector3(0, 0.96, -0.68), new THREE.Vector3(0, 0.96, -0.82)] },
        'Hypercar': { type: 'Hypercar', label: 'Amdavad Apex V12', color: 0xE29B47, maxSpeed: 45, accel: 38, mass: 1240, hullCircles: [{ x: 0, z: 1.45, r: 1.08 }, { x: 0, z: 0, r: 1.12 }, { x: 0, z: -1.45, r: 1.08 }], driverSeat: new THREE.Vector3(-0.46, 0.48, -0.05), catSeat: new THREE.Vector3(0.46, 0.56, 0.45), friendSeats: [new THREE.Vector3(0.46, 0.48, -0.05), new THREE.Vector3(0, 0.48, -0.85)] },
        'Mini Tempo': { type: 'Mini Tempo', label: 'City Cargo Tempo', color: 0x2563EB, maxSpeed: 20, accel: 16, mass: 950, hullCircles: [{ x: 0, z: 1.25, r: 0.98 }, { x: 0, z: 0, r: 1.02 }, { x: 0, z: -1.25, r: 1.02 }], driverSeat: new THREE.Vector3(-0.42, 0.86, 0.95), catSeat: new THREE.Vector3(0.42, 0.86, 1.05), friendSeats: [new THREE.Vector3(0.42, 0.86, 0.82), new THREE.Vector3(-0.35, 0.86, -0.65)] },
        'AMTS Bus': { type: 'AMTS Bus', label: 'AMTS City Bus', color: 0xDC2626, maxSpeed: 22, accel: 14, mass: 3600, hullCircles: [{ x: 0, z: 2.1, r: 1.25 }, { x: 0, z: 0, r: 1.25 }, { x: 0, z: -2.1, r: 1.25 }], driverSeat: new THREE.Vector3(-0.55, 1.35, 2.6), catSeat: new THREE.Vector3(0.55, 1.42, 2.5), friendSeats: [new THREE.Vector3(0.55, 1.35, 1.2), new THREE.Vector3(-0.55, 1.35, 0.2)] },
        'Riverfront Buggy': { type: 'Riverfront Buggy', label: 'Sabarmati Eco E-Buggy', color: 0x10B981, maxSpeed: 24, accel: 20, mass: 480, hullCircles: [{ x: 0, z: 0.9, r: 0.85 }, { x: 0, z: -0.9, r: 0.85 }], driverSeat: new THREE.Vector3(-0.36, 0.82, -0.02), catSeat: new THREE.Vector3(0.36, 0.86, 0.35), friendSeats: [new THREE.Vector3(0.36, 0.82, -0.02), new THREE.Vector3(0, 0.82, -0.95)] },
        'Police Interceptor': { type: 'Police Interceptor', label: 'Gujarat Police PCR', color: 0x111827, maxSpeed: 36, accel: 30, mass: 1280, hullCircles: [{ x: 0, z: 1.4, r: 1.08 }, { x: 0, z: 0, r: 1.1 }, { x: 0, z: -1.4, r: 1.08 }], driverSeat: new THREE.Vector3(-0.46, 0.58, -0.05), catSeat: new THREE.Vector3(0.46, 0.64, 0.42), friendSeats: [new THREE.Vector3(0.46, 0.58, -0.05), new THREE.Vector3(0, 0.58, -0.88)] }
      };
      const spec = catalog[typeKey];
      if (!spec) return;
      let vObj;
      if (typeKey === 'Riverfront Buggy') {
        const mesh = K.Vehicles.buildRiverfrontBuggyMesh(spec.color);
        mesh.position.set(tmp.x, gInfo.y, tmp.z);
        this.scene.add(mesh);
        vObj = { ...spec, mesh, position: new THREE.Vector3(tmp.x, gInfo.y, tmp.z), vel: new THREE.Vector3(), vy: 0, suspY: 0, suspVel: 0, rotationY: yaw, steerAngle: 0, isDrifting: false, flatTires: false, lightsOn: true, wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots, headlights: mesh.userData.headlights, brakeLights: mesh.userData.brakeLights, lightBeams: mesh.userData.lightBeams };
        this.vehicles.push(vObj);
      } else if (typeKey === 'Police Interceptor') {
        const mesh = K.Vehicles.buildPoliceInterceptorMesh();
        mesh.position.set(tmp.x, gInfo.y, tmp.z);
        this.scene.add(mesh);
        vObj = { ...spec, mesh, position: new THREE.Vector3(tmp.x, gInfo.y, tmp.z), vel: new THREE.Vector3(), vy: 0, suspY: 0, suspVel: 0, rotationY: yaw, steerAngle: 0, isDrifting: false, flatTires: false, lightsOn: true, wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots, headlights: mesh.userData.headlights, brakeLights: mesh.userData.brakeLights, lightBeams: mesh.userData.lightBeams };
        this.vehicles.push(vObj);
      } else {
        vObj = this.addVehicleSpec({ ...spec, x: tmp.x, z: tmp.z, rotationY: yaw });
        vObj.position.y = gInfo.y;
      }
      K.UI.showToast(`Spawned ${vObj.label}! Press E / RIDE to drive!`);
    },

    findNearestVehicle(maxDist = 4.6) {
      let best = null, dMin = maxDist;
      const all = this.getAllDrivableVehicles();
      for (let i = 0; i < all.length; i++) {
        const v = all[i];
        // Generous boarding radius for the huge Express Train on Platform 1
        const limit = v.isTrain ? 14.5 : (v.isCruise ? 10.5 : v.isWatercraft ? Math.max(dMin, 6.5) : (v.type === 'AMTS Bus' ? Math.max(dMin, 5.6) : dMin));
        const d = (v.isTrain || v.isWatercraft)
          ? Math.hypot(this.position.x - v.position.x, this.position.z - v.position.z)
          : this.position.distanceTo(v.position);
        if (d < limit) {
          if (v.isTrain) return v;
          dMin = d; best = v;
        }
      }
      return best;
    },

    toggleVehicle() {
      if (this.currentVehicle) {
        const v = this.currentVehicle;
        let safePos = null;
        if (v.isTrain) {
          // Step safely back onto Ahmedabad Junction Platform 1
          safePos = new THREE.Vector3(210.5, 0, Math.max(-50, Math.min(110, v.position.z)));
        } else {
          const sideOffsets = [
            new THREE.Vector3(-1.85, 0, 0), new THREE.Vector3(1.85, 0, 0),
            new THREE.Vector3(0, 0, -2.5), new THREE.Vector3(0, 0, 2.5)
          ];
          for (const off of sideOffsets) {
            const cand = v.position.clone().add(off.applyAxisAngle(new THREE.Vector3(0, 1, 0), v.rotationY));
            if (K.Physics.isSpotClear(cand.x, cand.z, 0.5)) { safePos = cand; break; }
          }
        }
        if (!safePos) safePos = v.position.clone();

        this.currentVehicle = null;
        this.inVehicle = false;
        this.scene.add(this.rig.root);
        this.rig.setSeated(false);
        const exitGround = K.Riverfront ? K.Riverfront.getGroundInfo(safePos.x, safePos.z, v.position.y) : { y: 0 };
        const exitWave = K.Flood ? K.Flood.getWaveHeight(safePos.x, safePos.z) : -99;
        const exitY = (exitWave > exitGround.y + 1.05) ? Math.max(exitGround.y, exitWave - 1.12) : exitGround.y;
        this.position.set(safePos.x, exitY, safePos.z);
        this.vel.set(0, 0, 0);
        this.rig.root.position.copy(this.position);
        K.AudioFX.stopEngine();
        K.UI.syncMobileControlMode();
        return { action: 'exit', vehicle: v };
      } else {
        const near = this.findNearestVehicle(4.6);
        if (!near) return null;
        if (near.isPolice && near.cops) {
          near.cops.forEach((c) => near.mesh.remove(c.root));
          near.cops = [];
          K.PoliceSystem.reportCrime(2);
        }
        if (near.isTraffic) {
          // Classic GTA Hijack: eject NPC driver and claim ANY moving AMTS Bus, Auto-Rickshaw, Car, Scooter or Tempo!
          if (near.driverRig) {
            near.mesh.remove(near.driverRig.root);
            near.driverRig = null;
          }
          const tIdx = K.Traffic.vehicles.indexOf(near);
          if (tIdx !== -1) K.Traffic.vehicles.splice(tIdx, 1);
          near.isTraffic = false;
          near.stunTimer = 0;
          if (!this.vehicles.includes(near)) this.vehicles.push(near);
          K.NPCs.panicNearby(near.position, 14);
          K.UI.showToast(`Hijacked ${near.label}! Driver: "Arey bhai meri gaadi!!"`);
        }
        this.currentVehicle = near;
        this.inVehicle = true;
        near.mesh.add(this.rig.root);
        this.rig.root.position.copy(near.driverSeat);
        this.rig.root.rotation.set(0, 0, 0);
        this.rig.setSeated(true);
        K.AudioFX.startEngine(near.type);
        if (near.isTrain) K.AudioFX.trainHorn();
        K.UI.syncMobileControlMode();
        return { action: 'enter', vehicle: near };
      }
    },

    punchNearestLocal() {
      if (this.currentVehicle || (K.Combat && K.Combat.droneActive) || this.punchCooldown > 0) return false;
      const isBat = !!(K.Combat && K.Combat.activeGadget === 'bat');
      this.punchCooldown = isBat ? 0.42 : 0.48;
      this.rig.rightArm.shoulder.rotation.x = isBat ? -2.25 : -1.75;
      const reach = isBat ? 3.2 : 2.2;
      const pushX = Math.sin(this.rotationY), pushZ = Math.cos(this.rotationY);
      let hitAny = false;

      if (isBat) K.AudioFX.batCrack();

      // Smash nearby roadside stalls or glass storefronts!
      if (K.Combat) {
        const hitOrigin = new THREE.Vector3(this.position.x + pushX * 1.4, 1.0, this.position.z + pushZ * 1.4);
        if (K.Combat.checkSmashRadius(hitOrigin, isBat ? 1.7 : 0.9, new THREE.Vector3(pushX * 9, 0, pushZ * 9))) {
          hitAny = true;
        }
      }

      K.NPCs.list.concat(K.NPCs.ambientList).forEach((n) => {
        if (!n.inVehicle && n.knockdownTimer <= 0 && n.pos.distanceTo(this.position) < reach) {
          const force = isBat ? 12.5 : 7.8;
          n.knockdownTimer = isBat ? 6.0 : 4.5;
          n.vel.set(pushX * force, 0, pushZ * force);
          n.vy = isBat ? 5.8 : 4.0; n.tumbleSpeed = isBat ? 12.5 : 8.2;
          K.Physics.spawnBloodSplatter(n.pos.x, n.pos.y, n.pos.z, pushX * force, pushZ * force);
          K.Physics.spawnCashDrop(n.pos.x + pushX * 0.6, n.pos.z + pushZ * 0.6, (isBat ? 45 : 25) + Math.floor(Math.random() * 40));
          if (!isBat) K.AudioFX.crash(0.65);
          K.PoliceSystem.reportCrime(1);
          K.NPCs.panicNearby(n.pos, 16);
          hitAny = true;
        }
      });
      return hitAny;
    },

    toggleHeadlights() {
      if (!this.currentVehicle) return false;
      const v = this.currentVehicle;
      v.lightsOn = !v.lightsOn;
      v.headlights.forEach((h) => h.material.color.setHex(v.lightsOn ? 0xFEF9C3 : 0x374151));
      return v.lightsOn;
    },

    teleport(x, z) {
      if (this.currentVehicle) {
        if (this.currentVehicle.isTrain) this.toggleVehicle();
        else {
          this.currentVehicle.position.set(x, 0, z);
          this.currentVehicle.vel.set(0, 0, 0);
          this.currentVehicle.mesh.position.set(x, 0, z);
        }
      }
      const tpG = K.Riverfront ? K.Riverfront.getGroundInfo(x, z, 6.0) : { y: 0 };
      if (this.currentVehicle) { this.currentVehicle.position.y = tpG.y; this.currentVehicle.mesh.position.y = tpG.y; }
      this.position.set(x, tpG.y, z);
      this.vel.set(0, 0, 0);
      if (!this.currentVehicle) this.rig.root.position.copy(this.position);
    },

    update(dt, keys, cameraYaw, touchInput) {
      if ((K.Combat && K.Combat.droneActive) || (K.Multiplayer && K.Multiplayer.ridingAsPassenger)) return;
      if (this.punchCooldown > 0) this.punchCooldown = Math.max(0, this.punchCooldown - dt);

      for (let i = 0; i < this.vehicles.length; i++) {
        const v = this.vehicles[i];
        if (v !== this.currentVehicle && !v.isWatercraft) {
          if (K.Anime && K.Anime.isFrozenAt(v.position.x, v.position.z)) continue;
          v.vel.multiplyScalar(Math.pow(0.08, dt));
          v.position.x += v.vel.x * dt;
          v.position.z += v.vel.z * dt;
          const ig = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y) : { y: 0 };
          if (!v.isFloating && (v.position.y > ig.y + 0.05 || (v.vy && v.vy > 0))) {
            v.vy = (v.vy || 0) - 24 * dt;
            v.position.y += v.vy * dt;
            if (v.position.y <= ig.y) {
              v.position.y = ig.y;
              if (Math.abs(v.vy) > 4.5) { v.vy = -v.vy * 0.28; K.AudioFX.crash(0.45); }
              else v.vy = 0;
            }
          }
        }
      }

      if (this.currentVehicle) {
        const v = this.currentVehicle;
        const gas = (keys['KeyW'] || keys['ArrowUp'] || touchInput.gas) ? 1 : 0;
        const brakeOrRev = (keys['KeyS'] || keys['ArrowDown'] || touchInput.brake) ? 1 : 0;
        const left = (keys['KeyA'] || keys['ArrowLeft'] || touchInput.steerLeft) ? 1 : 0;
        const right = (keys['KeyD'] || keys['ArrowRight'] || touchInput.steerRight) ? 1 : 0;
        const boost = (keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.nitro) ? 1.28 : 1.0;
        const handbrake = !!(keys['Space'] || touchInput.drift);

        // SPECIAL BUOYANT PLANING PHYSICS FOR JET SKI & SPEEDBOAT
        if (v.isWatercraft && K.Flood) {
          K.Flood.stepWatercraftPhysics(v, dt, gas, brakeOrRev, left, right, boost, handbrake, true);
          this.position.set(v.position.x, v.position.y, v.position.z);
          this.rotationY = v.rotationY;
          this.speed = Math.hypot(v.vel.x, v.vel.z);
          this.isMoving = this.speed > 0.35;
          K.AudioFX.updateEngine(this.speed / v.maxSpeed, gas || brakeOrRev, boost > 1);
          return;
        }

        // SPECIAL RAIL PHYSICS FOR DRIVABLE EXPRESS TRAIN
        if (v.isTrain) {
          if (gas) v.vel.z -= v.accel * boost * dt;       // Drive North along rail yard
          else if (brakeOrRev) v.vel.z += v.accel * 1.15 * dt; // Brake / Reverse South
          else v.vel.z *= Math.pow(0.55, dt);

          if (handbrake) v.vel.z *= Math.pow(0.15, dt);
          const maxSpd = v.maxSpeed * boost;
          v.vel.z = Math.max(-maxSpd, Math.min(maxSpd * 0.65, v.vel.z));
          v.position.z += v.vel.z * dt;
          if (v.position.z < -178) { v.position.z = -178; v.vel.z = 0; }
          if (v.position.z > 165) { v.position.z = 165; v.vel.z = 0; }
          v.mesh.position.copy(v.position);

          this.position.set(v.position.x, v.position.y, v.position.z);
          this.rotationY = Math.PI;
          this.speed = Math.abs(v.vel.z);
          this.isMoving = this.speed > 0.3;
          K.AudioFX.updateEngine(this.speed / v.maxSpeed, gas || brakeOrRev, boost > 1);
          return;
        }

        // Free Auto-Repair at Imtiaz's Garage on Jayanti Dalal Rd
        if (v.flatTires && Math.hypot(v.position.x + 206, v.position.z - 58) < 7.0) {
          v.flatTires = false;
          K.UI.showToast("Imtiaz patched your tires for FREE!");
        }

        const wMode = K.Weather.getMode();
        const fwdX = Math.sin(v.rotationY), fwdZ = Math.cos(v.rotationY);
        const rightX = Math.cos(v.rotationY), rightZ = -Math.sin(v.rotationY);

        let fwdVel = v.vel.x * fwdX + v.vel.z * fwdZ;
        let latVel = v.vel.x * rightX + v.vel.z * rightZ;

        const flatMult = v.flatTires ? 0.52 : 1.0;
        let braking = false;
        if (gas) {
          fwdVel += v.accel * boost * flatMult * dt;
        } else if (brakeOrRev) {
          if (fwdVel > 0.7) {
            fwdVel -= v.accel * 1.9 * wMode.brakeMult * dt;
            braking = true;
          } else {
            fwdVel -= v.accel * 0.62 * dt;
          }
        } else {
          fwdVel *= Math.pow(0.24, dt);
        }

        if (handbrake) {
          fwdVel *= Math.pow(0.22, dt);
          braking = true;
        }

        const maxSpd = v.maxSpeed * boost * flatMult;
        fwdVel = Math.max(-maxSpd * 0.4, Math.min(maxSpd, fwdVel));

        // Weather-aware Hydroplane Drifting Grip!
        const baseGrip = handbrake ? 0.90 : 0.78;
        const lateralGrip = Math.min(0.955, baseGrip + wMode.gripAdd);
        latVel *= Math.pow(lateralGrip, dt * 60);

        v.isDrifting = (handbrake || wMode.rainRate > 0.8) && Math.abs(fwdVel) > 7.5 && (left || right);
        if (v.isDrifting) {
          K.Physics.spawnDust(v.position.x - fwdX * 1.2, 0.2, v.position.z - fwdZ * 1.2, wMode.rainRate > 0 ? 0xBAE6FD : 0xCBD5E1);
          K.Map.scatterPigeons(v.position, 14);
        }
        if (v.flatTires && Math.abs(fwdVel) > 3 && Math.random() < 0.35) {
          K.Physics.spawnDust(v.position.x - fwdX * 1.1, 0.18, v.position.z - fwdZ * 1.1, 0x27272A);
        }

        const wobble = v.flatTires && Math.abs(fwdVel) > 3 ? Math.sin(performance.now() * 0.015) * 0.14 : 0;
        const targetSteer = (left - right) * 0.56 + wobble;
        v.steerAngle += (targetSteer - v.steerAngle) * Math.min(1, dt * 9.5);
        if (Math.abs(fwdVel) > 0.35) {
          const dir = fwdVel >= 0 ? 1 : -1;
          const lowSpdBoost = Math.min(1, Math.abs(fwdVel) / 4.5);
          const highSpdDamp = 1 - Math.min(0.32, Math.abs(fwdVel) / 65);
          const turnRate = (handbrake ? 2.65 : 2.15) * v.steerAngle * lowSpdBoost * highSpdDamp * dir;
          v.rotationY += turnRate * dt;
        }

        const nFwdX = Math.sin(v.rotationY), nFwdZ = Math.cos(v.rotationY);
        const nRightX = Math.cos(v.rotationY), nRightZ = -Math.sin(v.rotationY);
        v.vel.x = nFwdX * fwdVel + nRightX * latVel;
        v.vel.z = nFwdZ * fwdVel + nRightZ * latVel;

        v.position.x += v.vel.x * dt;
        v.position.z += v.vel.z * dt;

        if (v.position.y <= 0.01 && Math.abs(fwdVel) > 6.5) {
          for (let r = 0; r < K.Physics.stuntRamps.length; r++) {
            const rp = K.Physics.stuntRamps[r];
            if (Math.hypot(v.position.x - rp.x, v.position.z - rp.z) < rp.radius) {
              v.vy = rp.launchVy; v.position.y = 0.08; break;
            }
          }
        }
        // True 3D Terrain, Atal Bridge Arch & Ramp Elevation + Slope Gravity Physics!
        const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y) : { y: 0, slopeX: 0, slopeZ: 0, surface: 'ground' };
        const slopeFwd = gInfo.slopeX * nFwdX + gInfo.slopeZ * nFwdZ;
        const slopeRight = gInfo.slopeX * nRightX + gInfo.slopeZ * nRightZ;

        if (!v.isFloating) {
          if (v.position.y > gInfo.y + 0.22 || v.vy > 0.5) {
            v.vy -= 24 * dt;
            v.position.y += v.vy * dt;
            if (v.position.y <= gInfo.y) {
              v.position.y = gInfo.y;
              if (v.vy < -6) K.Physics.triggerShake(0.35);
              v.vy = 0;
            }
          } else {
            // Hug the bridge arch / ramp deck cleanly and apply uphill/downhill gravitational force!
            v.position.y += (gInfo.y - v.position.y) * Math.min(1, dt * 18);
            v.vy = 0;
            v.vel.x -= nFwdX * slopeFwd * 10.5 * dt;
            v.vel.z -= nFwdZ * slopeFwd * 10.5 * dt;
          }
          v.terrainPitch = -Math.atan(slopeFwd);
          v.terrainRoll = Math.atan(slopeRight);
        } else {
          v.terrainPitch = 0; v.terrainRoll = 0;
        }

        for (let b = 0; b < K.Physics.speedBreakers.length; b++) {
          const sb = K.Physics.speedBreakers[b];
          if (Math.hypot(v.position.x - sb.x, v.position.z - sb.z) < sb.radius && Math.abs(fwdVel) > 4) {
            v.suspVel = Math.min(3.2, Math.abs(fwdVel) * 0.14);
          }
        }
        v.suspVel += (-95 * v.suspY - 12 * v.suspVel) * dt;
        v.suspY += v.suspVel * dt;

        v.wheels.forEach((w) => (w.rotation.x += fwdVel * dt * 2.5));
        v.frontWheelPivots.forEach((p) => (p.rotation.y = v.steerAngle * 0.65));
        v.brakeLights.forEach((bl) => bl.material.color.setHex(braking ? 0xFF2222 : 0x7F1D1D));

        this.position.set(v.position.x, v.position.y, v.position.z);
        this.rotationY = v.rotationY;
        this.speed = Math.hypot(v.vel.x, v.vel.z);
        this.isMoving = this.speed > 0.4;

        // Live Engine RPM Synthesizer Update
        K.AudioFX.updateEngine(this.speed / v.maxSpeed, gas || brakeOrRev, boost > 1);
        return;
      }

      // ON-FOOT REALISTIC WALK / JOG / JUMP
      let mx = 0, mz = 0;
      if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

      let mag = Math.hypot(mx, mz);
      if (mag > 0) { mx /= mag; mz /= mag; mag = 1; }
      if (touchInput.joyMag > 0.08) {
        mx = touchInput.joyX; mz = touchInput.joyY; mag = touchInput.joyMag;
      }

      const sprinting = !!(keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.sprintToggle);
      const hero = K.Superheroes ? K.Superheroes.getActiveHero() : null;
      const flying = !!(K.Superheroes && K.Superheroes.isFlying);
      const spdMult = (hero ? hero.speedMult : 1.0) * (K.Anime ? K.Anime.getSpeedBonus(hero) : 1.0);
      const baseSpd = flying ? 18.5 : (sprinting ? 5.9 : 3.5);
      const targetSpd = baseSpd * spdMult * mag;

      // Support Street View Click/Tap-to-Walk Autopilot if active!
      if (mag <= 0.08 && K.StreetView && K.StreetView.active && K.StreetView.moveTarget) {
        const svDir = K.StreetView.getAutopilotInput(this.position);
        if (svDir) {
          mx = svDir.mx; mz = svDir.mz; mag = svDir.mag;
        }
      } else if (mag > 0.08 && K.StreetView && K.StreetView.moveTarget) {
        K.StreetView.cancelAutopilot();
      }

      const prevYaw = this.rotationY;
      if (mag > 0.08) {
        const ang = (K.StreetView && K.StreetView.active && K.StreetView.moveTarget)
          ? Math.atan2(mx, mz)
          : (Math.atan2(mx, mz) + cameraYaw);
        let diff = ang - this.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const turnStep = diff * Math.min(1, dt * (K.UI.streetViewMode ? 14 : 10.5));
        this.rotationY += turnStep;
        this.turnRate += ((turnStep / Math.max(0.008, dt)) - this.turnRate) * Math.min(1, dt * 10);

        // Smooth organic human acceleration (not instant robotic velocity!)
        const accelRate = sprinting ? 9.5 : 11.5;
        this.vel.x += (Math.sin(ang) * targetSpd - this.vel.x) * Math.min(1, dt * accelRate);
        this.vel.z += (Math.cos(ang) * targetSpd - this.vel.z) * Math.min(1, dt * accelRate);
        this.speed = Math.hypot(this.vel.x, this.vel.z);
        this.isMoving = this.speed > 0.22;
        // Realistic cadence: walk stride length ~0.72m -> freq scales smoothly with speed
        const cadence = 1.65 + (this.speed * 1.48);
        this.walkCycle += dt * cadence;
        if (sprinting && this.speed > 4.5) K.Map.scatterPigeons(this.position, 8.5);
      } else {
        this.vel.x *= Math.pow(0.0008, dt);
        this.vel.z *= Math.pow(0.0008, dt);
        this.speed = Math.hypot(this.vel.x, this.vel.z);
        this.isMoving = this.speed > 0.20;
        this.turnRate *= Math.pow(0.02, dt);
        if (this.speed > 0.20) this.walkCycle += dt * (1.65 + this.speed * 1.48);
      }
      this.gaitBlend += ((this.isMoving ? Math.min(1, this.speed / 1.55) : 0) - this.gaitBlend) * Math.min(1, dt * 9.5);
      if (this.landingSquash > 0) this.landingSquash = Math.max(0, this.landingSquash - dt * 4.2);

      // Phase-Locked Realistic Footstep Audio & Ground Dust/Splash on exact foot-plant!
      if (this.isGrounded && !this.isSwimming && !(K.Superheroes && K.Superheroes.isFlying) && this.speed > 0.45) {
        const curSin = Math.sin(this.walkCycle);
        if ((this.prevWalkSin < 0 && curSin >= 0) || (this.prevWalkSin > 0 && curSin <= 0)) {
          const isWet = (K.Weather && K.Weather.isWet()) || (K.Flood && K.Flood.waterLevel > 0.08 && this.position.y < K.Flood.waterLevel + 0.15);
          K.AudioFX.footstep(this.groundSurface || 'ground', sprinting || this.speed > 4.4, isWet);
          if (isWet || this.speed > 4.2) {
            K.Physics.spawnDust(this.position.x, this.position.y + 0.08, this.position.z, isWet ? 0xBAE6FD : 0xA8A29E);
          }
        }
        this.prevWalkSin = curSin;
      }

      if ((keys['Space'] || touchInput.jump) && this.isGrounded) {
        const jMult = (hero ? hero.jumpMult : 1.0) * (K.Anime ? K.Anime.getJumpBonus(hero) : 1.0);
        this.vy = 7.4 * jMult;
        this.isGrounded = false;
        if (hero && hero.canFly) {
          K.Superheroes.isFlying = true;
        } else {
          touchInput.jump = false;
        }
      }

      const pGround = K.Riverfront ? K.Riverfront.getGroundInfo(this.position.x, this.position.z, this.position.y) : { y: 0 };
      const waveY = K.Flood ? K.Flood.getWaveHeight(this.position.x, this.position.z) : -99;
      const waterDepthHere = waveY - pGround.y;
      const inDeepWater = waterDepthHere > 1.05 && this.position.y <= waveY - 0.55;
      const wasSwimming = this.isSwimming;
      this.isSwimming = inDeepWater && !(K.Superheroes && K.Superheroes.isFlying);

      // Big splash when jumping off Atal Bridge into Sabarmati River!
      if (!wasSwimming && this.isSwimming && this.vy < -4.5 && K.Flood) {
        K.Flood.spawnRipple(this.position.x, this.position.z, 5.5);
        K.Flood.spawnSplashBurst(this.position.x, waveY, this.position.z, 14, Math.min(1.6, Math.abs(this.vy) / 8));
        K.AudioFX.waterSplash(Math.min(1.0, Math.abs(this.vy) / 10));
      }

      if (K.Superheroes && K.Superheroes.isFlying) {
        this.position.x += this.vel.x * dt;
        this.position.z += this.vel.z * dt;
      } else if (this.isSwimming) {
        // Real Buoyant Swimming in Sabarmati River or Flooded Kalupur!
        const swimTargetY = waveY - 1.15;
        const buoyAcc = (swimTargetY - this.position.y) * 24 - this.vy * 6.5;
        this.vy += buoyAcc * dt;
        const cur = K.Flood ? K.Flood.getCurrentVelocity(this.position.x, this.position.z) : { cx: 0, cz: 0 };
        this.position.x += (this.vel.x * 0.72 + cur.cx * 0.45) * dt;
        this.position.z += (this.vel.z * 0.72 + cur.cz * 0.45) * dt;
        this.position.y = Math.max(pGround.y, this.position.y + this.vy * dt);
        this.isGrounded = true;
        if (this.isMoving && Math.random() < 0.22 && K.Flood) {
          K.Flood.spawnRipple(this.position.x, this.position.z, 1.9);
        }
      } else {
        this.vy -= 22 * dt;
        this.position.x += this.vel.x * dt;
        this.position.z += this.vel.z * dt;
        this.position.y += this.vy * dt;
        const gAfter = K.Riverfront ? K.Riverfront.getGroundInfo(this.position.x, this.position.z, this.position.y) : { y: 0, slopeX: 0, slopeZ: 0, surface: 'ground' };
        this.groundSurface = gAfter.surface || 'ground';
        this.groundSlope = (gAfter.slopeX || 0) * Math.sin(this.rotationY) + (gAfter.slopeZ || 0) * Math.cos(this.rotationY);
        if (this.position.y <= gAfter.y) {
          const impactVy = Math.abs(this.vy);
          this.position.y = gAfter.y;
          if (K.Anime && K.Anime.luffyGear5 && hero && hero.id === 'luffy' && this.vy < -10.5) {
            this.vy = Math.abs(this.vy) * 0.56;
            this.isGrounded = false;
            K.AudioFX.animeRubberSnap();
            K.Physics.spawnDust(this.position.x, gAfter.y + 0.25, this.position.z, 0xF8FAFC);
          } else {
            if (!this.isGrounded && impactVy > 3.2) {
              this.landingSquash = Math.min(1.0, impactVy / 10.5);
              K.AudioFX.footstep(this.groundSurface, true, K.Weather && K.Weather.isWet());
            }
            this.vy = 0; this.isGrounded = true;
          }
        }
      }
    },

    syncTransforms(t, isNight) {
      for (let i = 0; i < this.vehicles.length; i++) {
        const v = this.vehicles[i];
        if (v.isWatercraft) {
          v.mesh.position.set(v.position.x, v.position.y, v.position.z);
          v.mesh.rotation.set(v.pitch || 0, v.rotationY, v.roll || 0, 'YXZ');
          if (v.lightBeams) v.lightBeams.forEach((b) => (b.visible = isNight && v.lightsOn));
          continue;
        }
        const fwdX = Math.sin(v.rotationY), fwdZ = Math.cos(v.rotationY);
        const fwdVel = v.vel.x * fwdX + v.vel.z * fwdZ;
        const leanFactor = v.type === 'Superbike' ? 0.36 : 0.08;
        v.mesh.position.set(v.position.x, v.position.y + v.suspY, v.position.z);
        const basePitch = v.isFloating ? (v.floodPitch || 0) : ((v.terrainPitch || 0) + (fwdVel > 2 ? -0.016 : 0));
        const baseRoll = v.isFloating ? (v.floodRoll || 0) : ((v.terrainRoll || 0) + v.steerAngle * Math.min(leanFactor, Math.abs(fwdVel) * (v.type === 'Superbike' ? 0.015 : 0.003)));
        v.mesh.rotation.set(basePitch, v.rotationY, baseRoll, 'YXZ');
        if (v.lightBeams) v.lightBeams.forEach((b) => (b.visible = isNight && v.lightsOn));
      }

      if (this.currentVehicle) return;

      this.rig.root.position.copy(this.position);
      this.rig.root.rotation.y = this.rotationY;

      if (this.usingGLB && this.glbModel && !(K.Superheroes && K.Superheroes.getActiveHero())) {
        const bob = this.isMoving && this.isGrounded ? Math.abs(Math.sin(this.walkCycle)) * 0.045 : 0;
        this.rig.root.position.y += bob;
        return;
      }
      if (K.Superheroes && K.Superheroes.isFlying) {
        this.rig.body.rotation.x = this.isMoving ? 0.55 : 0.12;
        this.rig.leftArm.shoulder.rotation.x = this.isMoving ? -2.4 : -0.35;
        this.rig.rightArm.shoulder.rotation.x = this.isMoving ? -2.4 : -0.35;
        this.rig.leftLeg.hip.rotation.x = 0.25;
        this.rig.rightLeg.hip.rotation.x = 0.25;
        return;
      } else if (this.isSwimming) {
        const stroke = t * (this.isMoving ? 7.2 : 3.2);
        this.rig.body.rotation.x = this.isMoving ? 0.75 : 0.22;
        this.rig.leftArm.shoulder.rotation.x = -1.6 + Math.sin(stroke) * 0.95;
        this.rig.rightArm.shoulder.rotation.x = -1.6 - Math.sin(stroke) * 0.95;
        this.rig.leftArm.elbow.rotation.x = -0.45;
        this.rig.rightArm.elbow.rotation.x = -0.45;
        this.rig.leftLeg.hip.rotation.x = Math.sin(stroke * 1.4) * 0.45;
        this.rig.rightLeg.hip.rotation.x = -Math.sin(stroke * 1.4) * 0.45;
        return;
      } else {
        this.rig.body.rotation.x = 0;
      }

      applyRealisticGait(this.rig, this.walkCycle, this.speed, t, {
        blend: this.gaitBlend,
        turnRate: this.turnRate,
        slope: this.groundSlope,
        landingSquash: this.landingSquash,
        grounded: this.isGrounded,
        vy: this.vy,
        skipRightArm: this.punchCooldown > 0
      });
    }
  };

  /* =====================================================================
     ARTICULATED 3D CAT COMPANION (MILO)
     ===================================================================== */
  const COAT_PALETTES = {
    Ginger: { body: 0xD97724, belly: 0xF5D0A9, stripe: 0x9A3412 },
    Tuxedo: { body: 0x18181B, belly: 0xF3F4F6, stripe: 0xF3F4F6 },
    White: { body: 0xF3F4F6, belly: 0xE5E7EB, stripe: 0xFDA4AF },
    Black: { body: 0x121318, belly: 0x1F2430, stripe: 0x374151 },
    Calico: { body: 0xF3F4F6, belly: 0xD97724, stripe: 0x18181B }
  };

  function makeCatLabel(name) {
    const tex = K.Textures.makeCanvasTexture(256, 56, (ctx, W, H) => {
      ctx.fillStyle = 'rgba(14, 15, 19, 0.84)'; ctx.beginPath(); ctx.roundRect(16, 8, 224, 40, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(226, 155, 71, 0.65)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#FDE68A'; ctx.font = '600 22px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(name, W / 2, H / 2);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(1.55, 0.36, 1);
    return sp;
  }

  const Cat = {
    mesh: null, parts: {}, hearts: [], bowlMesh: null, bowlTimer: 0,
    ballMesh: null, ballPos: null, ballVel: new THREE.Vector3(), fetchingBall: false,
    scene: null, position: new THREE.Vector3(-12.5, 0, -52.5),
    rotationY: 0, bondXP: 25, level: 1, mood: 'Following', trotCycle: 0,

    init(scene, profile) { this.scene = scene; this.buildCat(scene, profile); },

    buildCat(scene, profile) {
      if (this.mesh) scene.remove(this.mesh);
      const pal = COAT_PALETTES[profile.catCoat] || COAT_PALETTES.Ginger;
      const g = new THREE.Group();
      const furMat = new THREE.MeshStandardMaterial({ color: pal.body, roughness: 0.78 });
      const bellyMat = new THREE.MeshStandardMaterial({ color: pal.belly, roughness: 0.8 });
      const stripeMat = new THREE.MeshStandardMaterial({ color: pal.stripe, roughness: 0.75 });
      const pinkMat = new THREE.MeshStandardMaterial({ color: 0xFDA4AF, roughness: 0.6 });
      const collarMat = new THREE.MeshStandardMaterial({ color: profile.catCollar || '#E29B47', emissive: profile.catCollar || '#E29B47', emissiveIntensity: 0.35 });

      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), furMat);
      torso.scale.set(0.85, 0.88, 1.85); torso.position.set(0, 0.28, 0); torso.castShadow = true; g.add(torso);
      const chest = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), bellyMat);
      chest.scale.set(0.85, 0.9, 1.1); chest.position.set(0, 0.27, 0.16); g.add(chest);

      const headGrp = new THREE.Group(); headGrp.position.set(0, 0.42, 0.28);
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), furMat);
      skull.scale.set(1.06, 0.96, 1.0); skull.castShadow = true; headGrp.add(skull);
      const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), bellyMat);
      muzzle.scale.set(1.1, 0.82, 0.95); muzzle.position.set(0, -0.025, 0.11); headGrp.add(muzzle);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), pinkMat);
      nose.position.set(0, -0.01, 0.17); headGrp.add(nose);

      [-1, 1].forEach((side) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 4), stripeMat);
        ear.position.set(side * 0.075, 0.13, 0); ear.rotation.z = -side * 0.22; headGrp.add(ear);
        const inner = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.07, 4), pinkMat);
        inner.position.set(side * 0.073, 0.125, 0.015); inner.rotation.z = -side * 0.22; headGrp.add(inner);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), new THREE.MeshBasicMaterial({ color: 0x4ADE80 }));
        eye.position.set(side * 0.055, 0.025, 0.115);
        const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.026, 0.01), new THREE.MeshBasicMaterial({ color: 0x090A0F }));
        pupil.position.set(side * 0.055, 0.025, 0.136);
        headGrp.add(eye, pupil);
        for (let w = -1; w <= 1; w += 2) {
          const whisk = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.14, 4), new THREE.MeshBasicMaterial({ color: 0xE5E7EB }));
          whisk.rotation.z = Math.PI / 2; whisk.rotation.y = side * w * 0.18;
          whisk.position.set(side * 0.11, -0.02 + w * 0.012, 0.12); headGrp.add(whisk);
        }
      });
      g.add(headGrp);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 8, 16), collarMat);
      collar.rotation.x = Math.PI / 2; collar.position.set(0, 0.34, 0.20);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.85, roughness: 0.2 }));
      bell.position.set(0, 0.30, 0.31); g.add(collar, bell);

      const legs = [[-0.085, 0.20, 0.16], [0.085, 0.20, 0.16], [-0.085, 0.20, -0.18], [0.085, 0.20, -0.18]].map((p) => {
        const pivot = new THREE.Group(); pivot.position.set(p[0], p[1], p[2]);
        const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.18, 8), furMat); limb.position.y = -0.09; limb.castShadow = true;
        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), bellyMat); paw.position.set(0, -0.18, 0.015);
        pivot.add(limb, paw); g.add(pivot); return pivot;
      });

      const tailSegs = [];
      let parentObj = g;
      for (let s = 0; s < 4; s++) {
        const segPivot = new THREE.Group();
        segPivot.position.set(0, s === 0 ? 0.32 : 0.11, s === 0 ? -0.26 : 0);
        const segMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.024 - s * 0.003, 0.028 - s * 0.003, 0.12, 8), stripeMat);
        segMesh.position.y = 0.06; segPivot.add(segMesh); parentObj.add(segPivot);
        tailSegs.push(segPivot); parentObj = segPivot;
      }

      const tag = makeCatLabel(profile.catName || 'Milo');
      tag.position.set(0, 0.84, 0.1); g.add(tag);
      g.position.copy(this.position); this.mesh = g;
      this.parts = { torso, headGrp, legs, tailSegs };
      scene.add(g);
    },

    spawnHearts() {
      const tex = K.Textures.makeCanvasTexture(64, 64, (ctx) => {
        ctx.font = '40px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('❤️', 32, 32);
      });
      for (let i = 0; i < 5; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
        sp.scale.set(0.42, 0.42, 1);
        sp.position.set(this.position.x + (Math.random() - 0.5) * 0.8, this.position.y + 0.72 + Math.random() * 0.3, this.position.z + (Math.random() - 0.5) * 0.8);
        this.scene.add(sp);
        this.hearts.push({ sprite: sp, life: 1.1, vy: 1.1 + Math.random() * 0.5 });
      }
    },

    pet() { K.AudioFX.meow('purr'); this.spawnHearts(); this.addBond(20); this.mood = 'Purring'; },

    feed() {
      K.AudioFX.meow('eat'); this.spawnHearts(); this.addBond(30); this.mood = 'Enjoying milk';
      if (this.bowlMesh) this.scene.remove(this.bowlMesh);
      const bowl = new THREE.Group();
      bowl.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0xD95D39, roughness: 0.5 })));
      bowl.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.085, 12), new THREE.MeshBasicMaterial({ color: 0xFFFFFF })));
      bowl.position.set(this.position.x + 0.32, 0.16, this.position.z + 0.22);
      this.scene.add(bowl); this.bowlMesh = bowl; this.bowlTimer = 6.5;
    },

    throwBall(player) {
      if (player.currentVehicle) { K.UI.showToast('Exit your vehicle first to play fetch!'); return; }
      if (!this.ballMesh) {
        this.ballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), new THREE.MeshStandardMaterial({ color: 0xEF4444, roughness: 0.35 }));
        this.ballMesh.castShadow = true; this.scene.add(this.ballMesh);
      }
      const fx = Math.sin(player.rotationY), fz = Math.cos(player.rotationY);
      this.ballPos = new THREE.Vector3(player.position.x + fx * 0.8, 1.1, player.position.z + fz * 0.8);
      this.ballVel.set(fx * 11.5, 4.8, fz * 11.5);
      this.fetchingBall = true; this.mood = 'Chasing ball!';
      K.UI.showToast('Threw fetch ball for your cat!');
    },

    addBond(pts) {
      this.bondXP += pts;
      while (this.bondXP >= 100) { this.bondXP -= 100; this.level = Math.min(10, this.level + 1); }
    },

    callToPlayer(pPos) {
      this.fetchingBall = false;
      this.position.set(pPos.x + 1.3, 0, pPos.z + 1.0);
      this.mesh.position.copy(this.position);
      K.AudioFX.meow('purr');
    },

    update(dt, t, player) {
      for (let i = this.hearts.length - 1; i >= 0; i--) {
        const h = this.hearts[i]; h.life -= dt; h.sprite.position.y += h.vy * dt; h.sprite.material.opacity = Math.max(0, h.life);
        if (h.life <= 0) { this.scene.remove(h.sprite); this.hearts.splice(i, 1); }
      }
      if (this.bowlTimer > 0) {
        this.bowlTimer -= dt;
        if (this.bowlTimer <= 0 && this.bowlMesh) { this.scene.remove(this.bowlMesh); this.bowlMesh = null; }
      }
      if (this.ballMesh && this.ballPos) {
        if (this.ballPos.y > 0.24 || Math.abs(this.ballVel.y) > 0.1) {
          this.ballVel.y -= 18 * dt; this.ballPos.addScaledVector(this.ballVel, dt);
          if (this.ballPos.y <= 0.24) { this.ballPos.y = 0.24; this.ballVel.y = -this.ballVel.y * 0.45; this.ballVel.x *= 0.65; this.ballVel.z *= 0.65; }
        } else {
          this.ballVel.multiplyScalar(Math.pow(0.15, dt)); this.ballPos.addScaledVector(this.ballVel, dt);
        }
        K.Physics.resolveCircleWorld(this.ballPos, 0.14, this.ballVel);
        this.ballMesh.position.copy(this.ballPos);
      }

      if (this.parts.tailSegs) {
        this.parts.tailSegs.forEach((seg, idx) => {
          seg.rotation.z = Math.sin(t * 4.5 - idx * 0.65) * 0.24;
          seg.rotation.x = idx === 0 ? -0.45 : 0.12;
        });
      }

      if (player.currentVehicle) {
        this.fetchingBall = false;
        const v = player.currentVehicle;
        const seatWorld = v.catSeat.clone().applyQuaternion(v.mesh.quaternion);
        this.position.copy(v.mesh.position).add(seatWorld);
        this.mesh.position.copy(this.position);
        this.mesh.quaternion.copy(v.mesh.quaternion);
        this.parts.torso.rotation.x = -0.35; this.parts.torso.position.y = 0.34;
        this.parts.headGrp.position.set(0, 0.50, 0.22);
        this.parts.legs.forEach((l) => (l.rotation.x = 0));
        this.mood = 'Riding along';
        return;
      }

      if (this.fetchingBall && this.ballPos) {
        const dx = this.ballPos.x - this.position.x, dz = this.ballPos.z - this.position.z, d = Math.hypot(dx, dz);
        if (d < 0.55) {
          this.fetchingBall = false; this.scene.remove(this.ballMesh); this.ballMesh = null; this.ballPos = null;
          this.spawnHearts(); this.addBond(15); K.AudioFX.meow('purr'); K.UI.showToast('Your cat brought the ball back!');
        } else {
          this.position.x += (dx / d) * 7.8 * dt; this.position.z += (dz / d) * 7.8 * dt;
          this.rotationY = Math.atan2(dx, dz); this.trotCycle += dt * 18;
          const sw = Math.sin(this.trotCycle) * 0.65;
          this.parts.legs[0].rotation.x = sw; this.parts.legs[1].rotation.x = -sw;
          this.parts.legs[2].rotation.x = -sw; this.parts.legs[3].rotation.x = sw;
          this.mesh.position.copy(this.position); this.mesh.rotation.set(0, this.rotationY, 0);
          return;
        }
      }

      const off = new THREE.Vector3(
        -Math.sin(player.rotationY) * 1.45 + Math.cos(player.rotationY) * 0.85, 0,
        -Math.cos(player.rotationY) * 1.45 - Math.sin(player.rotationY) * 0.85
      );
      const target = player.position.clone().add(off);
      const dx = target.x - this.position.x, dz = target.z - this.position.z, dist = Math.hypot(dx, dz);

      if (dist > 26) {
        this.position.set(target.x, 0, target.z);
      } else if (dist > 0.45) {
        const spd = Math.min(8.5, 3.2 + dist * 1.8);
        this.position.x += (dx / dist) * spd * dt; this.position.z += (dz / dist) * spd * dt;
        this.rotationY = Math.atan2(dx, dz); this.trotCycle += dt * (spd * 2.8);
        const sw = Math.sin(this.trotCycle) * 0.55;
        this.parts.legs[0].rotation.x = sw; this.parts.legs[1].rotation.x = -sw;
        this.parts.legs[2].rotation.x = -sw; this.parts.legs[3].rotation.x = sw;
        this.parts.torso.rotation.x = 0; this.parts.torso.position.y = 0.28 + Math.abs(Math.sin(this.trotCycle)) * 0.04;
        this.parts.headGrp.position.set(0, 0.42, 0.28);
        this.mood = 'Following';
      } else {
        this.parts.legs.forEach((l) => (l.rotation.x = 0));
        this.parts.torso.rotation.x = -0.38; this.parts.torso.position.y = 0.34;
        this.parts.headGrp.position.set(0, 0.51, 0.22);
        this.mood = 'Sitting beside you';
      }

      const cGround = K.Riverfront ? K.Riverfront.getGroundInfo(this.position.x, this.position.z, player.position.y) : { y: 0 };
      const cWaveY = K.Flood ? K.Flood.getWaveHeight(this.position.x, this.position.z) : -99;
      if (cWaveY > cGround.y + 0.35 && cGround.surface !== 'atal_bridge' && cGround.surface !== 'road_bridge') {
        this.position.y = Math.max(cGround.y, cWaveY - 0.28);
        this.mood = 'Doggy-paddling!';
        const pSw = Math.sin(t * 11) * 0.55;
        this.parts.legs[0].rotation.x = pSw; this.parts.legs[1].rotation.x = -pSw;
        this.parts.legs[2].rotation.x = -pSw; this.parts.legs[3].rotation.x = pSw;
      } else {
        this.position.y = cGround.y;
      }
      this.mesh.position.copy(this.position);
      this.mesh.rotation.set(0, this.rotationY, 0);
    }
  };

  /* =====================================================================
     16 NAMED KALUPUR LOCALS + 26 AMBIENT PEDESTRIANS (42 TOTAL)
     ===================================================================== */
  const NPC_LIST_DATA = [
    {
      id: 'raju', name: 'Raju Kaka', role: 'Chai & Maskabun Stall', area: 'Kalupur Tower',
      x: -13, z: -59, skin: '#b57445', shirt: '#E29B47', pants: '#1E293B',
      greeting: 'Kem cho bhai! Kalupur Tower ni garma-garam adrak chai ane maskabun ready che. Tamari cat ne pan thodu doodh aapiye?',
      ambientLines: ['Garma-garam chai!', 'Kalupur ni asli maja!', 'Maskabun fresh che bhai!'],
      choices: [
        { text: 'Ek cutting chai aur cat ke liye milk bowl laga do!', pts: 60, reply: 'Done bhai! Ab se tum aur tumhari cat hamare VIP guest ho.' },
        { text: 'Kalupur Tower ke paas aapki chai sabse best hai!', pts: 45, reply: 'Shukriya dost! Roz aate rehna.' },
        { text: 'Bas chakkar lagane aaya tha.', pts: 20, reply: 'Koi nahi, jab mann kare aa jana!' }
      ]
    },
    {
      id: 'priyankaben', name: 'Priyankaben', role: 'Temple Heritage Guide', area: 'Swaminarayan Mandir',
      x: -144, z: -64, skin: '#d99b66', shirt: '#D95D39', pants: '#7C2D12',
      greeting: 'Jai Swaminarayan! 1822 mein bane is mandir ki lakdi ki nakshikaam dekhi aapne? Aapki cat toh badi shaant hai.',
      ambientLines: ['Aa nakshikaam 200 varsh juni che.', 'Mandir nu aangan ketlu shant che.'],
      choices: [
        { text: 'Mandir ki architecture aur carving sach mein adbhut hai!', pts: 60, reply: 'Bahut dhanyavaad! Chalo mandir ke aas-paas walk karte hain.' },
        { text: 'Kabhi saath mein Kalupur heritage walk karte hain.', pts: 45, reply: 'Zaroor! Mujhe guide karne mein khushi hogi.' },
        { text: 'Bas darshan karne aaya tha.', pts: 25, reply: 'Darshan karke prasanna raho!' }
      ]
    },
    {
      id: 'harshad', name: 'Harshadbhai', role: 'Wholesale Cloth Merchant', area: 'Tankshal City Market',
      x: -98, z: 76, skin: '#b57445', shirt: '#0284C7', pants: '#1F2937',
      greeting: 'Aavo aavo! Tankshal Market mein pure Gujarat se kapda vyapari aate hain. Aaj kya dikhaun?',
      ambientLines: ['Surat ane Ahmedabad nu best cotton!', 'Bhaav ekdum wholesale che!'],
      choices: [
        { text: 'Aapka Tankshal Market ka business toh full Dhamaka hai!', pts: 55, reply: 'Sab uparwale ki meherbani hai bhai!' },
        { text: 'Chalo thodi der bazaar ghoomte hain saath mein.', pts: 50, reply: 'Chalo! Thoda break bhi ho jayega.' },
        { text: 'Bas market dekhne aaya tha.', pts: 20, reply: 'Zaroor dekho bhai!' }
      ]
    },
    {
      id: 'jignesh', name: 'Jignesh', role: 'Kalupur Auto-Rickshaw Pro', area: 'Ahmedabad Junction',
      x: 186, z: 54, skin: '#d99b66', shirt: '#15803D', pants: '#111827',
      greeting: 'Station se Panchkuva ya Jhulta Minara — Jignesh ni rixa sabse fast! Aur Platform 1 pe Express Train bhi chal rahi hai!',
      ambientLines: ['Panchkuva! Jhulta Minara! Chalo!', 'Platform 1 pe train ready hai bhai!'],
      choices: [
        { text: 'Bhai tum toh Kalupur ke asli Drift King ho!', pts: 60, reply: 'Haha pakka! Kabhi bhi saath ghoomna ho toh bula lena.' },
        { text: 'Station Road ka traffic tum bina ruke nikal lete ho.', pts: 45, reply: 'Roz ka kaam hai bhai, ekdum smooth!' },
        { text: 'Aaj main khud drive kar raha hoon.', pts: 25, reply: 'Badiya, aaram se chalana!' }
      ]
    },
    {
      id: 'sohail', name: 'Sohail Bhai', role: 'Darwaza Gatekeeper & Historian', area: 'Panchkuva Darwaza',
      x: 64, z: 114, skin: '#8d5524', shirt: '#EAB308', pants: '#1E293B',
      greeting: 'Salaam dost! 1871 mein bana Panchkuva Darwaza seedha Sindhi Market aur Jhulta Minara ko jodta hai!',
      ambientLines: ['Aa darwajo 1871 ma banyo hato.', 'Aage Jhulta Minara zaroor dekhna!'],
      choices: [
        { text: 'Old City ke darwazo ki history sunne mein bada maza aata hai!', pts: 60, reply: 'Shukriya bhai! Aao saath chalte hain.' },
        { text: 'Gandhi Road ka evening crowd kamaal ka hai.', pts: 45, reply: 'Ekdum sahi kaha, yahan raunak rehti hai.' },
        { text: 'Bas nikal raha tha yahan se.', pts: 20, reply: 'Khuda hafiz, phir milenge!' }
      ]
    },
    {
      id: 'meera', name: 'Meera', role: 'Street Photographer', area: 'Moti Baluchwad Pol',
      x: 27, z: -76, skin: '#f1c27d', shirt: '#EC4899', pants: '#1E2430',
      greeting: 'Hey! Golden hour mein Moti Baluchwad ki carved jharokhas aur chabutra shoot kar rahi thi. Monsoon rain mein bhi mast lagta hai!',
      ambientLines: ['Golden light is hitting the wooden jharokha!', 'Wait, hold still for one candid!'],
      choices: [
        { text: 'Ek mast candid photo hamari aur cat ki bhi click kar do!', pts: 60, reply: 'Done! Look how well your cat posed!' },
        { text: 'Kalupur ki pols photography ke liye best hain.', pts: 45, reply: 'Totally! Every corner tells a story.' },
        { text: 'Maybe later, abhi thoda kaam hai.', pts: 20, reply: 'No worries, milte hain!' }
      ]
    },
    {
      id: 'karan', name: 'Karan', role: 'Hotel Sagar Inn Manager', area: 'Station Link Road',
      x: 50, z: -6, skin: '#d99b66', shirt: '#6366F1', pants: '#111827',
      greeting: 'Welcome to Hotel Sagar Inn! Station se aane wale travellers ka favorite stop hai ye.',
      ambientLines: ['Rooms available, check-in fast!', 'Station 2 minute door hai.'],
      choices: [
        { text: 'Aapki hospitality aur location dono top-notch hain!', pts: 55, reply: 'Thank you! Kabhi bhi chai ke liye andar aana.' },
        { text: 'Chalo thodi der Kalupur Road pe ghoomte hain.', pts: 50, reply: 'Sure! Shift abhi khatam hui hai.' },
        { text: 'Bas aas-paas dekh raha tha.', pts: 20, reply: 'Have a great time in Kalupur!' }
      ]
    },
    {
      id: 'neha', name: 'Neha', role: 'Gandhi Rd Book & Snack Vendor', area: 'Gandhi Rd',
      x: -48, z: 124, skin: '#f1c27d', shirt: '#10B981', pants: '#1E293B',
      greeting: 'Hi! Purani kitaabein aur garma-garam fafda-jalebi — Gandhi Road ki shaam isi se banti hai!',
      ambientLines: ['Classic Gujarati novels & hot jalebi!', 'Evening rush on Gandhi Rd!'],
      choices: [
        { text: 'Ek plate fafda-jalebi aur ek novel pack kar do!', pts: 60, reply: 'Best combo! Tum toh mere favorite customer ban gaye.' },
        { text: 'Gandhi Road ka vibe sabse lively hai.', pts: 45, reply: 'Haan, shaam ko toh pair rakhne ki jagah nahi hoti!' },
        { text: 'Abhi bhookh nahi hai.', pts: 20, reply: 'Jab bhookh lage tab aa jana!' }
      ]
    },
    {
      id: 'chetan', name: 'Chetanbhai', role: 'Farsan & Gathiya Master', area: 'Panchpatti Rd',
      x: -32, z: -102, skin: '#b57445', shirt: '#F59E0B', pants: '#1E293B',
      greeting: 'Garma-garam vanela gathiya ane papaya sambharo! Aage hi Kalupur Chokha ane Shak Market che!',
      ambientLines: ['Gathiya fresh utrya che!', 'Sambharo extra lejo bhai!'],
      choices: [
        { text: 'Ek plate gathiya aur mirchi laga do Chetanbhai!', pts: 60, reply: 'Wah bhai wah! Asli Amdavadi swaad!' },
        { text: 'Aapki khushboo poore Panchpatti road par aati hai.', pts: 45, reply: 'Sab aap logo ka prem che!' },
        { text: 'Abhi pet bhara hai.', pts: 20, reply: 'Koi vaat nahi, saanje aavjo!' }
      ]
    },
    {
      id: 'salma', name: 'Salma Apa', role: 'Handloom Dupatta Artisan', area: 'Revdi Bazar',
      x: 116, z: 48, skin: '#d99b66', shirt: '#DB2777', pants: '#31102F',
      greeting: 'Aadaab! Revdi Bazar aur paas wale Sindhi Market mein bandhani aur handloom work ki poori gali hai!',
      ambientLines: ['Bandhani ane patola designs!', 'Handmade work from Kutch & Ahmedabad!'],
      choices: [
        { text: 'Aapka handloom craftsmanship kamaal ka hai!', pts: 60, reply: 'Bahut shukriya beta! Chalo bazaar dikhati hoon.' },
        { text: 'Revdi Bazar ki rangat hi alag hai.', pts: 45, reply: 'Bilkul, tyohaar ke time toh aur chamakta hai.' },
        { text: 'Bas guzar raha tha.', pts: 20, reply: 'Khush raho!' }
      ]
    },
    {
      id: 'devang', name: 'Devang', role: 'Hotel Gitanjali Host', area: 'Tankshal Junction',
      x: -80, z: -22, skin: '#d99b66', shirt: '#0EA5E9', pants: '#0F172A',
      greeting: 'Hey bro! Hotel Gitanjali junction se Tankshal aur Station dono seedha connect hote hain. Mast cat hai!',
      ambientLines: ['Center point of Kalupur!', 'Need directions to any pol?'],
      choices: [
        { text: 'Chalo bhai saath mein Kalupur ka round lagate hain!', pts: 60, reply: 'Let’s go! Main ready hoon.' },
        { text: 'Ye junction sabse busy crossroads hai.', pts: 45, reply: '24/7 chalta rehta hai ye area!' },
        { text: 'Thanks, chalta hoon.', pts: 20, reply: 'See you around!' }
      ]
    },
    {
      id: 'bhavesh', name: 'Bhavesh', role: 'Station Coolie & Porter', area: 'Kalupur Rd',
      x: 188, z: 22, skin: '#8d5524', shirt: '#DC2626', pants: '#1E293B',
      greeting: 'Namaste saab! Platform 1 se aap WAP-7 Express Train bhi board kar sakte ho! Seedha station ke beech se andar jao!',
      ambientLines: ['Platform 1 par WAP-7 Express ready che!', 'Ahmedabad Junction Zindabad!'],
      choices: [
        { text: 'Aap log station ki asli jaan ho Bhavesh bhai!', pts: 60, reply: 'Dil khush kar diya bhai aapne! Saath chalte hain.' },
        { text: 'Kalupur station ka architecture royal lagta hai.', pts: 45, reply: 'Haan, heritage look hai poora!' },
        { text: 'Sab set hai bhai.', pts: 20, reply: 'Thik hai saab!' }
      ]
    },
    {
      id: 'kavita', name: 'Kavita', role: 'Heritage Sketch Artist', area: 'Pole Rd',
      x: 108, z: -104, skin: '#f1c27d', shirt: '#8B5CF6', pants: '#1E293B',
      greeting: 'Hi! Main purane carved wooden doors aur Jhulta Minara ke watercolor sketches banati hoon.',
      ambientLines: ['Capturing Old City wooden carvings...', 'The chabutra sparrows look so peaceful.'],
      choices: [
        { text: 'Hamari cat ka ek chhota sketch bana do please!', pts: 60, reply: 'Done! Ye dekho kitna cute sketch bana hai!' },
        { text: 'Pole Road ki shanti aur art dono amazing hain.', pts: 45, reply: 'Thank you so much!' },
        { text: 'Nice drawings!', pts: 20, reply: 'Shukriya!' }
      ]
    },
    {
      id: 'imtiaz', name: 'Imtiaz', role: 'Vintage Scooter Mechanic', area: 'Jayanti Dalal Rd',
      x: -203, z: 58, skin: '#b57445', shirt: '#475569', pants: '#111827',
      greeting: 'Oye ustaad! Scooter ho ya Superbike, engine ki awaaz sunke fault bata deta hoon. Flat tires? Garage pe laao, free fix!',
      ambientLines: ['2-stroke aur 4-stroke dono expert!', 'Flat tire free fix at my garage!'],
      choices: [
        { text: 'Ustaad hamari ride ko ekdum top condition mein rakhna!', pts: 60, reply: 'Pakka! Ab se tumhari gaadi meri zimmedari.' },
        { text: 'Jayanti Dalal Road par aapka garage famous hai.', pts: 45, reply: '20 saal se yahi seva kar rahe hain!' },
        { text: 'Abhi gaadi mast chal rahi hai.', pts: 20, reply: 'Badiya, dhyaan se chalana!' }
      ]
    },
    // 2 NEW LOCALS FOR THE EXPANDED KALUPUR DISTRICTS
    {
      id: 'lakhpat', name: 'Lakhpatbhai', role: 'Sindhi Market Saree King', area: 'Sindhi Market',
      x: 138, z: 106, skin: '#d99b66', shirt: '#FB7185', pants: '#1E293B',
      greeting: 'Aavo aavo! Sindhi Market mein shaadi ki shopping aur best bridal sarees yahin milti hain!',
      ambientLines: ['Sindhi Market special collection!', 'Best bridal sarees in Ahmedabad!'],
      choices: [
        { text: 'Sindhi Market ki energy aur rangat lajawab hai!', pts: 60, reply: 'Bilkul bhai! Kabhi bhi chai peene aa jana!' },
        { text: 'Revdi Bazar se seedha yahan aana sabse easy hai.', pts: 45, reply: 'Haan, poora Old City yahin se juda hai.' },
        { text: 'Bas market dekhne aaya tha.', pts: 20, reply: 'Zaroor ghoomo bhai!' }
      ]
    },
    {
      id: 'ramesh', name: 'Rameshbhai', role: 'Chokha & Shak Market Trader', area: 'Kalupur Chokha & Shak Market',
      x: -62, z: -146, skin: '#b57445', shirt: '#22C55E', pants: '#1F2937',
      greeting: 'Subah 5 baje se Kalupur Shak Market aur Chokha Bazar mein taza sabzi aur Basmati chawal aate hain!',
      ambientLines: ['Fresh sabzi ane Basmati chokha!', 'Kalupur wholesale mandi!'],
      choices: [
        { text: 'Poore Ahmedabad ka kitchen aapki mandi se chalta hai!', pts: 60, reply: 'Haha sahi kaha bhai! Chalo saath chai peete hain!' },
        { text: 'Mandi ka rush dekhne mein bada maza aata hai.', pts: 45, reply: 'Subah aao toh aur bhi maza aaye!' },
        { text: 'Bas nikal raha tha.', pts: 20, reply: 'Aavjo bhai!' }
      ]
    }
  ];

  function makeNpcBadge(name, isFriend) {
    const tex = K.Textures.makeCanvasTexture(256, 56, (ctx, W, H) => {
      ctx.fillStyle = 'rgba(14, 15, 19, 0.85)'; ctx.beginPath(); ctx.roundRect(12, 8, 232, 40, 12); ctx.fill();
      ctx.strokeStyle = isFriend ? '#4ADE80' : 'rgba(255, 255, 255, 0.25)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = isFriend ? '#4ADE80' : '#F3F4F6';
      ctx.font = '600 22px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(name, W / 2, H / 2);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(1.85, 0.42, 1);
    return sp;
  }

  const NPCs = {
    list: [], ambientList: [], hangoutIds: [], scene: null,

    init(scene, savedFriendships) {
      this.scene = scene; this.list = []; this.ambientList = [];

      NPC_LIST_DATA.forEach((data) => {
        const rig = createRealisticHumanRig(data);
        const pts = (savedFriendships && savedFriendships[data.id]) || 0;
        const isFriend = pts >= 100;
        const badge = makeNpcBadge(data.name, isFriend);
        badge.position.set(0, 2.08, 0);
        rig.root.add(badge); rig.root.position.set(data.x, 0, data.z);
        scene.add(rig.root);

        this.list.push({
          ...data, rig, badge, speechSprite: null, speechTimer: 0, chatTimer: 4 + Math.random() * 8,
          pos: new THREE.Vector3(data.x, 0, data.z), vel: new THREE.Vector3(), vy: 0, r: 0.35,
          inVehicle: false, knockdownTimer: 0, tumbleSpeed: 0, panicTimer: 0,
          homePos: new THREE.Vector3(data.x, 0, data.z), points: pts, isFriend, walkCycle: Math.random() * 6
        });
      });

      const ambientConfigs = [
        { x: 185, z: 32, x2: 185, z2: 88, skin: '#d99b66', shirt: '#3B82F6', pants: '#1E293B' },
        { x: 158, z: -22, x2: 158, z2: -74, skin: '#b57445', shirt: '#EC4899', pants: '#1F2937' },
        { x: -138, z: -48, x2: -115, z2: -22, skin: '#f1c27d', shirt: '#F59E0B', pants: '#1E293B' },
        { x: -102, z: 58, x2: -74, z2: 26, skin: '#d99b66', shirt: '#10B981', pants: '#111827' },
        { x: -58, z: 125, x2: 28, z2: 120, skin: '#b57445', shirt: '#E29B47', pants: '#1E293B' },
        { x: 64, z: 112, x2: 116, z2: 72, skin: '#8d5524', shirt: '#6366F1', pants: '#1E293B' },
        { x: -162, z: -12, x2: -94, z2: -16, skin: '#d99b66', shirt: '#D95D39', pants: '#1F2937' },
        { x: -24, z: -18, x2: 46, z2: -10, skin: '#f1c27d', shirt: '#14B8A6', pants: '#1E293B' },
        { x: 82, z: -10, x2: 146, z2: -4, skin: '#b57445', shirt: '#F43F5E', pants: '#111827' },
        { x: 18, z: -72, x2: 52, z2: -94, skin: '#d99b66', shirt: '#8B5CF6', pants: '#1E293B' },
        { x: -46, z: -108, x2: -22, z2: -82, skin: '#b57445', shirt: '#0284C7', pants: '#1E293B' },
        { x: -203, z: 32, x2: -203, z2: 118, skin: '#d99b66', shirt: '#84CC16', pants: '#1E293B' },
        { x: 188, z: 18, x2: 188, z2: 96, skin: '#8d5524', shirt: '#F97316', pants: '#1E293B' },
        { x: 162, z: 18, x2: 162, z2: 88, skin: '#f1c27d', shirt: '#06B6D4', pants: '#111827' },
        { x: -158, z: 128, x2: -92, z2: 124, skin: '#d99b66', shirt: '#A855F7', pants: '#1E293B' },
        { x: 42, z: 116, x2: 96, z2: 108, skin: '#b57445', shirt: '#22C55E', pants: '#1F2937' },
        { x: 116, z: 22, x2: 116, z2: 78, skin: '#d99b66', shirt: '#EAB308', pants: '#1E293B' },
        { x: -84, z: 42, x2: -54, z2: 10, skin: '#f1c27d', shirt: '#F43F5E', pants: '#1E293B' },
        { x: -138, z: -68, x2: -106, z2: -68, skin: '#b57445', shirt: '#FB923C', pants: '#1E293B' },
        { x: 92, z: -96, x2: 132, z2: -98, skin: '#d99b66', shirt: '#38BDF8', pants: '#111827' },
        { x: -16, z: -56, x2: 16, z2: -66, skin: '#8d5524', shirt: '#10B981', pants: '#1E293B' },
        { x: 146, z: -68, x2: 164, z2: -112, skin: '#f1c27d', shirt: '#EC4899', pants: '#1E293B' },
        { x: 134, z: 108, x2: 158, z2: 108, skin: '#b57445', shirt: '#FB7185', pants: '#1F2937' },
        { x: 158, z: 164, x2: 174, z2: 170, skin: '#d99b66', shirt: '#F59E0B', pants: '#1E293B' },
        { x: -82, z: -154, x2: -44, z2: -154, skin: '#f1c27d', shirt: '#4ADE80', pants: '#1E293B' },
        { x: 182, z: -24, x2: 182, z2: 44, skin: '#b57445', shirt: '#E29B47', pants: '#111827' }
      ];

      ambientConfigs.forEach((ac) => {
        const rig = createRealisticHumanRig(ac);
        rig.root.position.set(ac.x, 0, ac.z);
        scene.add(rig.root);
        this.ambientList.push({
          rig, pos: new THREE.Vector3(ac.x, 0, ac.z), vel: new THREE.Vector3(), vy: 0, r: 0.34,
          inVehicle: false, knockdownTimer: 0, tumbleSpeed: 0, panicTimer: 0,
          pA: new THREE.Vector3(ac.x, 0, ac.z), pB: new THREE.Vector3(ac.x2, 0, ac.z2),
          toB: true, walkCycle: Math.random() * 6
        });
      });
    },

    panicNearby(origin, radius = 16) {
      this.list.concat(this.ambientList).forEach((hum) => {
        if (hum.pos.distanceTo(origin) < radius && hum.knockdownTimer <= 0) hum.panicTimer = 5.0;
      });
    },

    say(npc, text, duration = 3.5) {
      if (npc.speechSprite) npc.rig.root.remove(npc.speechSprite);
      const sp = K.Textures.createSpeechSprite(text);
      sp.position.set(0, 2.52, 0);
      npc.rig.root.add(sp);
      npc.speechSprite = sp;
      npc.speechTimer = duration;
    },

    findNearest(pPos, maxDist = 4.6) {
      let best = null, dMin = maxDist;
      for (let i = 0; i < this.list.length; i++) {
        const n = this.list[i];
        if (n.knockdownTimer > 0) continue;
        const d = pPos.distanceTo(n.pos);
        if (d < dMin) { dMin = d; best = n; }
      }
      return best;
    },

    addPoints(npcId, pts) {
      const npc = this.list.find((n) => n.id === npcId);
      if (!npc) return null;
      const was = npc.isFriend;
      npc.points = Math.min(100, npc.points + pts);
      npc.isFriend = npc.points >= 100;
      if (!was && npc.isFriend) {
        npc.rig.root.remove(npc.badge);
        npc.badge = makeNpcBadge(npc.name, true);
        npc.badge.position.set(0, 2.08, 0);
        npc.rig.root.add(npc.badge);
      }
      return { npc, newlyUnlocked: !was && npc.isFriend };
    },

    toggleHangout(npcId) {
      const idx = this.hangoutIds.indexOf(npcId);
      const npc = this.list.find((n) => n.id === npcId);
      if (!npc) return { action: 'none' };
      if (idx !== -1) {
        this.hangoutIds.splice(idx, 1);
        if (npc.inVehicle) { npc.inVehicle = false; this.scene.add(npc.rig.root); npc.rig.setSeated(false); }
        npc.pos.copy(npc.homePos); npc.rig.root.position.copy(npc.homePos);
        return { action: 'removed', npc };
      }
      if (this.hangoutIds.length >= 2) {
        const oldNpc = this.list.find((n) => n.id === this.hangoutIds.shift());
        if (oldNpc) {
          if (oldNpc.inVehicle) { oldNpc.inVehicle = false; this.scene.add(oldNpc.rig.root); oldNpc.rig.setSeated(false); }
          oldNpc.pos.copy(oldNpc.homePos); oldNpc.rig.root.position.copy(oldNpc.homePos);
        }
      }
      this.hangoutIds.push(npcId);
      this.say(npc, 'Chalo saath mein Kalupur ghoomte hain!', 3.8);
      return { action: 'added', npc };
    },

    clearAllHangouts() { [...this.hangoutIds].forEach((id) => this.toggleHangout(id)); },
    getFriendCount() { return this.list.filter((n) => n.isFriend).length; },
    getFriendshipMap() { const m = {}; this.list.forEach((n) => (m[n.id] = n.points)); return m; },

    stepKnockdown(hum, dt) {
      hum.knockdownTimer -= dt; hum.vy -= 22 * dt;
      hum.pos.x += hum.vel.x * dt; hum.pos.z += hum.vel.z * dt; hum.pos.y += hum.vy * dt;
      hum.vel.multiplyScalar(Math.pow(0.18, dt));
      if (hum.pos.y <= 0.16) { hum.pos.y = 0.16; hum.vy = 0; hum.vel.multiplyScalar(Math.pow(0.04, dt)); }
      hum.rig.body.rotation.x = Math.PI / 2; hum.rig.body.rotation.z += hum.tumbleSpeed * dt;
      hum.tumbleSpeed *= Math.pow(0.1, dt);
      if (hum.knockdownTimer <= 0) { hum.pos.y = 0; hum.rig.body.rotation.set(0, 0, 0); }
    },

    update(dt, t, player) {
      for (let i = 0; i < this.list.length; i++) {
        const npc = this.list[i];
        if (npc.speechTimer > 0) {
          npc.speechTimer -= dt;
          if (npc.speechTimer <= 0 && npc.speechSprite) { npc.rig.root.remove(npc.speechSprite); npc.speechSprite = null; }
        }
        if (npc.knockdownTimer > 0) {
          if (npc.inVehicle) { npc.inVehicle = false; this.scene.add(npc.rig.root); npc.rig.setSeated(false); }
          this.stepKnockdown(npc, dt);
          continue;
        }
        const hangIdx = this.hangoutIds.indexOf(npc.id);
        if (hangIdx !== -1 && player.currentVehicle) {
          const v = player.currentVehicle;
          const seat = v.friendSeats[hangIdx] || v.friendSeats[0];
          if (!npc.inVehicle) { npc.inVehicle = true; v.mesh.add(npc.rig.root); npc.rig.setSeated(true); }
          npc.rig.root.position.copy(seat); npc.rig.root.rotation.set(0, 0, 0); npc.pos.copy(v.position);
          continue;
        } else if (npc.inVehicle) {
          npc.inVehicle = false; this.scene.add(npc.rig.root); npc.rig.setSeated(false);
          npc.pos.set(player.position.x + (hangIdx === 0 ? -1.4 : 1.4), 0, player.position.z - 1.2);
        }

        if (hangIdx !== -1) {
          const sideSign = hangIdx === 0 ? -1 : 1;
          const off = new THREE.Vector3(
            -Math.sin(player.rotationY) * 2.1 + Math.cos(player.rotationY) * (1.15 * sideSign), 0,
            -Math.cos(player.rotationY) * 2.1 - Math.sin(player.rotationY) * (1.15 * sideSign)
          );
          const target = player.position.clone().add(off);
          const dx = target.x - npc.pos.x, dz = target.z - npc.pos.z, dist = Math.hypot(dx, dz);
          if (dist > 26) npc.pos.set(target.x, 0, target.z);
          else if (dist > 0.7) {
            const spd = Math.min(7.5, 3.0 + dist * 1.8);
            npc.pos.x += (dx / dist) * spd * dt; npc.pos.z += (dz / dist) * spd * dt;
            npc.rig.root.rotation.y = Math.atan2(dx, dz);
            npc.walkCycle += dt * (1.65 + spd * 1.45);
            applyRealisticGait(npc.rig, npc.walkCycle, spd, t, { blend: 1 });
          } else {
            applyRealisticGait(npc.rig, npc.walkCycle, 0, t, { blend: 0 });
          }
        } else {
          npc.rig.leftLeg.hip.rotation.x = 0; npc.rig.rightLeg.hip.rotation.x = 0;
          npc.rig.leftArm.shoulder.rotation.x = Math.sin(t * 2 + i) * 0.05;
          npc.rig.rightArm.shoulder.rotation.x = -Math.sin(t * 2 + i) * 0.05;
          const d = player.position.distanceTo(npc.pos);
          if (d < 8) npc.rig.root.rotation.y = Math.atan2(player.position.x - npc.pos.x, player.position.z - npc.pos.z);
          npc.chatTimer -= dt;
          if (npc.chatTimer <= 0 && d < 16) {
            npc.chatTimer = 10 + Math.random() * 10;
            this.say(npc, npc.ambientLines[Math.floor(Math.random() * npc.ambientLines.length)], 3.0);
          }
        }
      }

      for (let i = 0; i < this.ambientList.length; i++) {
        const amb = this.ambientList[i];
        if (K.Anime && K.Anime.isFrozenAt(amb.pos.x, amb.pos.z)) continue;
        if (amb.knockdownTimer > 0) { this.stepKnockdown(amb, dt); continue; }
        if (amb.panicTimer > 0) amb.panicTimer -= dt;
        const goal = amb.toB ? amb.pB : amb.pA;
        const dx = goal.x - amb.pos.x, dz = goal.z - amb.pos.z, d = Math.hypot(dx, dz);
        if (d < 0.8) amb.toB = !amb.toB;
        else {
          const spd = amb.panicTimer > 0 ? 4.2 : 1.75;
          amb.pos.x += (dx / d) * spd * dt; amb.pos.z += (dz / d) * spd * dt;
          amb.rig.root.rotation.y = Math.atan2(dx, dz);
          amb.walkCycle += dt * (amb.panicTimer > 0 ? 9.8 : 4.6);
          applyRealisticGait(amb.rig, amb.walkCycle, spd, t + i * 0.7, { blend: 1 });
        }
      }
    },

    syncTransforms() {
      for (let i = 0; i < this.list.length; i++) {
        const npc = this.list[i];
        if (!npc.inVehicle) npc.rig.root.position.copy(npc.pos);
      }
      for (let i = 0; i < this.ambientList.length; i++) {
        this.ambientList[i].rig.root.position.copy(this.ambientList[i].pos);
      }
    }
  };

  K.Characters = { createRealisticHumanRig, applyRealisticGait };
  K.Player = Player;
  K.Cat = Cat;
  K.NPCs = NPCs;
})(window.KALUPUR);
