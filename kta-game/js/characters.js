window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Shared Anatomical Human Geometries (Reused across all 45+ humans so mobile GPU stays cool!)
  const HGEO = {};
  function hGeo(key, fn) {
    if (!HGEO[key]) HGEO[key] = fn();
    return HGEO[key];
  }

  function createRealisticHumanRig(opts) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const getHM = (k, fn) => (K.Perf && K.Perf.getMat ? K.Perf.getMat(k, fn) : fn());
    const skinHex = String(opts.skin || '#d99b66');
    const shirtHex = String(opts.shirt || '#D95D39');
    const pantsHex = String(opts.pants || '#1E2430');
    const hairHex = String(opts.hair || '#14151A');
    const skinMat = getHM('h_skin_' + skinHex, () => new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.58, metalness: 0.04 }));
    const outfitStyle = opts.outfitStyle || 'casual';
    const isDenimPants = opts.denim || pantsHex.toLowerCase().includes('1e3a') || pantsHex.toLowerCase().includes('1e40');
    const shirtTex = (K.Sprites25D && K.Sprites25D.createHumanClothingTexture)
      ? K.Sprites25D.createHumanClothingTexture(outfitStyle, shirtHex, opts.accent || '#FACC15')
      : null;
    const pantsTex = (isDenimPants && K.Sprites25D && K.Sprites25D.createHumanClothingTexture)
      ? K.Sprites25D.createHumanClothingTexture('denim', pantsHex, '#F59E0B')
      : null;
    const shirtMat = getHM(`h_shirt_${outfitStyle}_${shirtHex}`, () => new THREE.MeshStandardMaterial({ color: shirtTex ? 0xFFFFFF : shirtHex, map: shirtTex, roughness: 0.74, metalness: 0.04 }));
    const pantsMat = getHM(`h_pants_${isDenimPants ? 'dn_' : ''}${pantsHex}`, () => new THREE.MeshStandardMaterial({ color: pantsTex ? 0xFFFFFF : pantsHex, map: pantsTex, roughness: 0.82, metalness: 0.04 }));

    // Grounded Soft Blurred Contact Shadow Directly Beneath Character's Feet!
    const hShTex = (K.Sprites25D && K.Sprites25D.createSoftDropShadowTexture) ? K.Sprites25D.createSoftDropShadowTexture() : null;
    const contactShadowMat = getHM('h_contactShadow', () => new THREE.MeshBasicMaterial({ map: hShTex, color: 0xFFFFFF, transparent: true, opacity: 0.62, depthWrite: false }));
    const contactShadow = new THREE.Mesh(hGeo('hShadow', () => new THREE.PlaneGeometry(0.86, 0.86)), contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.016;
    root.add(contactShadow);
    const hairMat = getHM('h_hair_' + hairHex, () => new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.78, metalness: 0.06 }));
    const collarMat = getHM('h_collar', () => new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.72 }));
    const beltMat = getHM('h_belt', () => new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.52, metalness: 0.18 }));
    const buckleMat = getHM('h_buckle', () => new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85, roughness: 0.2 }));
    const shoeUpperMat = getHM('h_shoeUp', () => new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.62 }));
    const shoeSoleMat = getHM('h_shoeSole', () => new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.72 }));
    const scleraMat = getHM('h_sclera', () => new THREE.MeshBasicMaterial({ color: 0xF8FAFC }));
    const irisMat = getHM('h_iris', () => new THREE.MeshBasicMaterial({ color: 0x1C1410 }));
    const lipMat = getHM('h_lip', () => new THREE.MeshStandardMaterial({ color: 0x8F4D42, roughness: 0.72 }));
    const detailParts = [];

    // Pelvis & Upper-Torso Counter-Twist Hierarchy (keeps y=0 origin so all Hero/Anime props align 100% accurately!)
    const pelvisGrp = new THREE.Group();
    body.add(pelvisGrp);
    const pelvis = new THREE.Mesh(hGeo('pelvis', () => new THREE.CylinderGeometry(0.165, 0.172, 0.22, 12)), pantsMat);
    pelvis.scale.set(1.12, 1, 0.76);
    pelvis.position.y = 0.92; pelvis.castShadow = true; pelvisGrp.add(pelvis);

    // Belt + Metallic Buckle
    const belt = new THREE.Mesh(hGeo('belt', () => new THREE.CylinderGeometry(0.172, 0.172, 0.048, 12)), beltMat);
    belt.scale.set(1.14, 1, 0.78); belt.position.y = 1.02; pelvisGrp.add(belt);
    const buckle = new THREE.Mesh(hGeo('buckle', () => new THREE.BoxGeometry(0.055, 0.046, 0.025)), buckleMat);
    buckle.position.set(0, 1.02, 0.135); pelvisGrp.add(buckle); detailParts.push(buckle);

    const upperGrp = new THREE.Group();
    body.add(upperGrp);
    // Anatomically Tapered Athletic Torso (Waist -> Sculpted Chest & Shoulders!)
    const lowerTorso = new THREE.Mesh(hGeo('lTorso', () => new THREE.CylinderGeometry(0.188, 0.162, 0.25, 14)), shirtMat);
    lowerTorso.scale.set(1.14, 1, 0.72); lowerTorso.position.y = 1.15; lowerTorso.castShadow = true; upperGrp.add(lowerTorso);

    const chest = new THREE.Mesh(hGeo('chest', () => new THREE.CylinderGeometry(0.222, 0.186, 0.31, 14)), shirtMat);
    chest.scale.set(1.18, 1, 0.74); chest.position.y = 1.40; chest.castShadow = true; upperGrp.add(chest);

    // Traditional Indian Kurta Tunic Skirt Hem Over Hips when outfitStyle === 'kurta'!
    if (outfitStyle === 'kurta') {
      const kurtaHem = new THREE.Mesh(hGeo('kurtaHem', () => new THREE.CylinderGeometry(0.185, 0.215, 0.32, 12)), shirtMat);
      kurtaHem.scale.set(1.12, 1, 0.78);
      kurtaHem.position.y = 0.86; kurtaHem.castShadow = true; pelvisGrp.add(kurtaHem);
    }
    // Commuter / Student 3D Backpack with Dual Straps when opts.backpack is set!
    if (opts.backpack) {
      const bpHex = typeof opts.backpack === 'string' ? opts.backpack : '#1E293B';
      const bpMat = getHM('h_bp_' + bpHex, () => new THREE.MeshStandardMaterial({ color: bpHex, roughness: 0.78 }));
      const pack = new THREE.Mesh(hGeo('bpMain', () => new THREE.BoxGeometry(0.28, 0.38, 0.15)), bpMat);
      pack.position.set(0, 1.32, -0.19); pack.castShadow = true; upperGrp.add(pack);
      const pouch = new THREE.Mesh(hGeo('bpPouch', () => new THREE.BoxGeometry(0.22, 0.16, 0.06)), collarMat);
      pouch.position.set(0, 1.24, -0.27); upperGrp.add(pouch);
      [-0.12, 0.12].forEach((sx) => {
        const strap = new THREE.Mesh(hGeo('bpStrap', () => new THREE.BoxGeometry(0.04, 0.36, 0.26)), bpMat);
        strap.position.set(sx, 1.38, -0.02); upperGrp.add(strap);
      });
    }

    // Subtle Jacket/Kurta Collar & Chest Placket Detail
    const collar = new THREE.Mesh(hGeo('collar', () => new THREE.TorusGeometry(0.105, 0.022, 6, 14)), collarMat);
    collar.rotation.x = Math.PI / 2 + 0.14; collar.position.set(0, 1.545, 0.015); upperGrp.add(collar);
    const placket = new THREE.Mesh(hGeo('placket', () => new THREE.BoxGeometry(0.036, 0.28, 0.015)), collarMat);
    placket.position.set(0, 1.38, 0.162); upperGrp.add(placket);

    // Sculpted Neck
    const neck = new THREE.Mesh(hGeo('neck', () => new THREE.CylinderGeometry(0.058, 0.068, 0.13, 10)), skinMat);
    neck.position.y = 1.60; upperGrp.add(neck);

    // === REALISTIC SCULPTED HEAD & FACE (Jawline, Ears, Brows, Multi-Layer Blinking Eyes, Layered Hair!) ===
    const headGrp = new THREE.Group(); headGrp.position.y = 1.74;
    const cranium = new THREE.Mesh(hGeo('cranium', () => new THREE.SphereGeometry(0.130, 14, 12)), skinMat);
    cranium.scale.set(0.90, 1.07, 0.96); cranium.castShadow = true; headGrp.add(cranium);

    const jaw = new THREE.Mesh(hGeo('jaw', () => new THREE.CylinderGeometry(0.095, 0.065, 0.095, 10)), skinMat);
    jaw.scale.set(0.96, 1, 0.92); jaw.position.set(0, -0.072, 0.018); headGrp.add(jaw);

    // Sculpted Ears
    [-0.115, 0.115].forEach((ex) => {
      const ear = new THREE.Mesh(hGeo('ear', () => new THREE.SphereGeometry(0.026, 6, 6)), skinMat);
      ear.scale.set(0.45, 1.15, 0.72); ear.position.set(ex, 0.0, -0.008); headGrp.add(ear); detailParts.push(ear);
    });

    // Sculpted Nose Bridge + Mouth
    const nose = new THREE.Mesh(hGeo('nose', () => new THREE.ConeGeometry(0.020, 0.058, 6)), skinMat);
    nose.rotation.x = Math.PI / 2 + 0.18; nose.position.set(0, -0.014, 0.122); headGrp.add(nose); detailParts.push(nose);
    const mouth = new THREE.Mesh(hGeo('mouth', () => new THREE.BoxGeometry(0.048, 0.011, 0.014)), lipMat);
    mouth.position.set(0, -0.062, 0.106); headGrp.add(mouth); detailParts.push(mouth);

    // Realistic Multi-Layer Eyes (Sclera + Iris + Animated Blink Eyelid!) & Eyebrows
    const eyelids = [];
    [-0.042, 0.042].forEach((ex) => {
      const scl = new THREE.Mesh(hGeo('sclera', () => new THREE.SphereGeometry(0.018, 8, 6)), scleraMat);
      scl.scale.set(1.15, 0.72, 0.65); scl.position.set(ex, 0.018, 0.112); headGrp.add(scl);
      const ir = new THREE.Mesh(hGeo('iris', () => new THREE.SphereGeometry(0.010, 6, 6)), irisMat);
      ir.position.set(ex, 0.018, 0.122); headGrp.add(ir);
      const lid = new THREE.Mesh(hGeo('lid', () => new THREE.BoxGeometry(0.036, 0.022, 0.016)), skinMat);
      lid.position.set(ex, 0.022, 0.123); lid.scale.y = 0.05; headGrp.add(lid);
      eyelids.push(lid);
      const brow = new THREE.Mesh(hGeo('brow', () => new THREE.BoxGeometry(0.040, 0.010, 0.012)), hairMat);
      brow.position.set(ex, 0.042, 0.118); brow.rotation.z = ex < 0 ? 0.08 : -0.08; headGrp.add(brow);
      detailParts.push(scl, ir, lid, brow);
    });

    // Layered Stylized Hair + Distinct Hair Styles, Baseball Caps, Peaked Gujarat Police Caps & Helmets!
    const hairCap = new THREE.Mesh(hGeo('hairCap', () => new THREE.SphereGeometry(0.136, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)), hairMat);
    hairCap.scale.set(0.93, 1.06, 0.99); hairCap.position.set(0, 0.018, -0.008); headGrp.add(hairCap);
    if (opts.hairStyle === 'bun') {
      const bun = new THREE.Mesh(hGeo('hBun', () => new THREE.SphereGeometry(0.068, 8, 8)), hairMat);
      bun.position.set(0, 0.06, -0.14); headGrp.add(bun);
    } else if (opts.hairStyle === 'curly') {
      const curl = new THREE.Mesh(hGeo('hCurl', () => new THREE.SphereGeometry(0.128, 10, 8)), hairMat);
      curl.scale.set(1.06, 0.72, 1.08); curl.position.set(0, 0.11, -0.01); headGrp.add(curl);
    } else {
      const hairTop = new THREE.Mesh(hGeo('hairTop', () => new THREE.SphereGeometry(0.105, 10, 8)), hairMat);
      hairTop.scale.set(1.02, 0.58, 1.15); hairTop.position.set(0.008, 0.118, 0.016); hairTop.rotation.x = -0.14; headGrp.add(hairTop);
    }

    if (opts.headwear === 'cap' || opts.headwear === 'police_cap') {
      const cCol = opts.hatColor || (opts.headwear === 'police_cap' ? '#8B6D43' : '#1E3A8A');
      const capMat = getHM('h_cap_' + cCol, () => new THREE.MeshStandardMaterial({ color: cCol, roughness: 0.68 }));
      const crown = new THREE.Mesh(hGeo('capCrown', () => new THREE.CylinderGeometry(0.128, 0.134, 0.085, 12)), capMat);
      crown.position.set(0, 0.115, 0); headGrp.add(crown);
      const brim = new THREE.Mesh(hGeo('capBrim', () => new THREE.BoxGeometry(0.19, 0.018, 0.13)), collarMat);
      brim.position.set(0, 0.075, 0.135); brim.rotation.x = 0.12; headGrp.add(brim);
      if (opts.headwear === 'police_cap') {
        const badge = new THREE.Mesh(hGeo('polBadge', () => new THREE.BoxGeometry(0.044, 0.042, 0.018)), getHM('polGold', () => new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.85, roughness: 0.2 })));
        badge.position.set(0, 0.118, 0.134); headGrp.add(badge);
      }
    }

    upperGrp.add(headGrp);

    // === ARTICULATED REALISTIC ARMS (Deltoid Cap + Tapered Forearm + Wristwatch + Sculpted Hand) ===
    function makeArm(side) {
      const shoulder = new THREE.Group(); shoulder.position.set(side * 0.275, 1.50, 0);
      const delt = new THREE.Mesh(hGeo('delt', () => new THREE.SphereGeometry(0.064, 8, 8)), shirtMat);
      delt.scale.set(0.95, 1.05, 0.95); shoulder.add(delt);
      const upper = new THREE.Mesh(hGeo('uArm', () => new THREE.CylinderGeometry(0.055, 0.046, 0.27, 10)), shirtMat);
      upper.position.y = -0.14; upper.castShadow = true; shoulder.add(upper);

      const elbow = new THREE.Group(); elbow.position.y = -0.28;
      const fore = new THREE.Mesh(hGeo('fArm', () => new THREE.CylinderGeometry(0.044, 0.034, 0.25, 10)), skinMat);
      fore.position.y = -0.125; fore.castShadow = true; elbow.add(fore);

      if (side < 0) {
        // Subtle metallic wristwatch on left wrist!
        const watch = new THREE.Mesh(hGeo('watch', () => new THREE.CylinderGeometry(0.038, 0.038, 0.022, 8)), buckleMat);
        watch.position.y = -0.22; elbow.add(watch); detailParts.push(watch);
      }

      const hand = new THREE.Mesh(hGeo('hand', () => new THREE.BoxGeometry(0.048, 0.088, 0.034)), skinMat);
      hand.position.y = -0.275; elbow.add(hand);
      const thumb = new THREE.Mesh(hGeo('thumb', () => new THREE.BoxGeometry(0.018, 0.038, 0.018)), skinMat);
      thumb.position.set(-side * 0.028, -0.26, 0.014); thumb.rotation.z = side * 0.35; elbow.add(thumb); detailParts.push(thumb);

      shoulder.add(elbow); upperGrp.add(shoulder);
      return { shoulder, elbow };
    }
    const leftArm = makeArm(-1), rightArm = makeArm(1);

    // === ARTICULATED REALISTIC LEGS (Contoured Thighs + Calves + Detailed Two-Tone Sneakers!) ===
    function makeLeg(side) {
      const hip = new THREE.Group(); hip.position.set(side * 0.108, 0.88, 0);
      const thigh = new THREE.Mesh(hGeo('thigh', () => new THREE.CylinderGeometry(0.084, 0.066, 0.42, 10)), pantsMat);
      thigh.position.y = -0.21; thigh.castShadow = true; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -0.42;
      const shin = new THREE.Mesh(hGeo('shin', () => new THREE.CylinderGeometry(0.064, 0.048, 0.40, 10)), pantsMat);
      shin.position.y = -0.20; shin.castShadow = true; knee.add(shin);

      const ankle = new THREE.Group(); ankle.position.set(0, -0.40, 0);
      const shoeUp = new THREE.Mesh(hGeo('shoeUp', () => new THREE.BoxGeometry(0.106, 0.056, 0.22)), shoeUpperMat);
      shoeUp.position.set(0, -0.008, 0.042); shoeUp.castShadow = true; ankle.add(shoeUp);
      const sole = new THREE.Mesh(hGeo('shoeSole', () => new THREE.BoxGeometry(0.112, 0.026, 0.236)), shoeSoleMat);
      sole.position.set(0, -0.042, 0.044); ankle.add(sole); detailParts.push(sole);

      knee.add(ankle);
      hip.add(knee); pelvisGrp.add(hip);
      return { hip, knee, ankle };
    }
    const leftLeg = makeLeg(-1), rightLeg = makeLeg(1);

    let _detailVisible = true;
    return {
      root, body, pelvisGrp, upperGrp, headGrp, eyelids, leftArm, rightArm, leftLeg, rightLeg, detailParts, contactShadow,
      blinkSeed: Math.random() * 6.0,
      setDetailLOD(showDetail) {
        if (showDetail === _detailVisible) return;
        _detailVisible = showDetail;
        for (let di = 0; di < detailParts.length; di++) detailParts[di].visible = showDetail;
      },
      setSeated(isSeated) {
        if (contactShadow) contactShadow.visible = !isSeated;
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

    const behavior = opts.behavior || (blend < 0.05 ? 'idle_look' : (runRatio > 0.55 ? 'flee' : 'stroll'));

    // Dedicated Startled / Cowering Pose (Hands Raised Defensively + Slight Crouch!)
    if (behavior === 'startled' || behavior === 'cower') {
      const tremble = Math.sin(t * 18.0) * 0.025;
      rig.body.position.set(tremble, -0.14, 0);
      rig.body.rotation.set(0.18, 0, tremble * 1.4);
      if (rig.pelvisGrp) rig.pelvisGrp.rotation.set(-0.12, 0, 0);
      if (rig.upperGrp) rig.upperGrp.rotation.set(0.14, 0, 0);
      rig.leftLeg.hip.rotation.x = -0.34; rig.rightLeg.hip.rotation.x = -0.26;
      rig.leftLeg.knee.rotation.x = 0.54; rig.rightLeg.knee.rotation.x = 0.46;
      rig.leftArm.shoulder.rotation.set(-2.35, 0, 0.28);
      rig.leftArm.elbow.rotation.x = -0.92;
      if (!skipRightArm) {
        rig.rightArm.shoulder.rotation.set(-2.35, 0, -0.28);
        rig.rightArm.elbow.rotation.x = -0.92;
      }
      if (rig.headGrp) { rig.headGrp.rotation.x = -0.16; rig.headGrp.rotation.y = Math.sin(t * 6.5) * 0.24; }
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

    // Forward Athletic Lean (pronounced fleeing sprint lean + uphill slopes!) + Banking into Turns!
    const fleeLeanBonus = behavior === 'flee' ? 0.14 : 0;
    const forwardLean = (0.04 + runRatio * 0.18 + fleeLeanBonus) * blend + Math.max(-0.12, Math.min(0.18, slope * 0.45)) * blend + squash * 0.18;
    const bankRoll = Math.max(-0.22, Math.min(0.22, -turnRate * (0.045 + runRatio * 0.045))) + (sL * 0.035 * blend);
    rig.body.rotation.set(forwardLean, 0, bankRoll);

    // Authentic Pelvis Twist vs Upper-Torso Counter-Rotation + Head Gaze Stabilization!
    if (rig.pelvisGrp && rig.upperGrp) {
      const hipTwist = sL * (0.10 + runRatio * 0.06) * blend;
      const chestTwist = -sL * (0.09 + runRatio * 0.07) * blend;
      rig.pelvisGrp.rotation.y = hipTwist;
      rig.pelvisGrp.rotation.z = -sL * 0.042 * blend;
      rig.upperGrp.rotation.y = chestTwist;
      // Head gaze: looks naturally left/right while idle ('idle_look'), or stabilizes into turns while walking/fleeing!
      const idleLookYaw = (behavior === 'idle_look' && blend < 0.12)
        ? Math.sin(t * 0.85 + (rig.blinkSeed || 0)) * 0.42
        : 0;
      rig.headGrp.rotation.y = -chestTwist * 0.72 + Math.max(-0.28, Math.min(0.28, turnRate * 0.09)) + idleLookYaw;
      rig.headGrp.rotation.x = -forwardLean * 0.45 + Math.sin(t * 1.4) * 0.02 * (1 - blend);
      // Natural Periodic Eye Blinking every ~4.2 seconds!
      if (rig.eyelids) {
        const bPhase = (t + (rig.blinkSeed || 0)) % 4.2;
        const blinkAmt = bPhase < 0.14 ? Math.sin((bPhase / 0.14) * Math.PI) : 0.04;
        for (let bi = 0; bi < rig.eyelids.length; bi++) rig.eyelids[bi].scale.y = Math.max(0.04, blinkAmt);
      }
    }
  }

  /* =====================================================================
     PLAYER CONTROLLER (REALISTIC WALK, EASY DRIVING, WET HYDROPLANING & TRAIN)
     ===================================================================== */
  const Player = {
    rig: null, glbModel: null, cricketBat: null, usingGLB: false, scene: null,
    vehicles: [], spawnedVehicles: [], MAX_SPAWNED_VEHICLES: 5, currentVehicle: null,
    position: new THREE.Vector3(-14, 0, -54), vel: new THREE.Vector3(),
    vy: 0, r: 0.36, isPlayer: true, inVehicle: false, rotationY: 0,
    isGrounded: true, isSwimming: false, isMoving: false, speed: 0, walkCycle: 0, prevWalkSin: 0, gaitBlend: 0, turnRate: 0, landingSquash: 0, groundSlope: 0, groundSurface: 'ground', punchCooldown: 0, staggerTimer: 0,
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
        : (K.Luxury && K.Luxury.buildFaizOutfitRig
          ? K.Luxury.buildFaizOutfitRig(profile, K.Luxury.activeOutfit)
          : createRealisticHumanRig({ skin: profile.skin, shirt: profile.shirt, pants: profile.pants }));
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
      if (K.Weapons && K.Weapons.attachModelsToRig) K.Weapons.attachModelsToRig(this.rig);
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
      const mesh = spec.type === 'KTR Turbo Rixa' ? K.Vehicles.buildKtrTurboRixaMesh() : K.Vehicles.buildDetailedVehicleMesh(spec.type, spec.color);
      const initY = spec.y !== undefined ? spec.y : (K.Riverfront ? K.Riverfront.getGroundInfo(spec.x, spec.z, 0.6).y : 0.125);
      mesh.position.set(spec.x, initY, spec.z);
      mesh.rotation.y = spec.rotationY || 0;
      const cityTag = spec.city || (K.World ? K.World.activeCity : 'ahmedabad');
      const rootTarget = spec.targetRoot || (K.World ? (cityTag === 'dubai' ? K.World.dubaiRoot : K.World.ahmedabadRoot) : this.scene);
      (rootTarget || this.scene).add(mesh);
      const vObj = {
        ...spec,
        city: cityTag,
        mesh,
        position: new THREE.Vector3(spec.x, initY, spec.z),
        vel: new THREE.Vector3(),
        vy: 0, suspY: 0, suspVel: 0, rotationY: spec.rotationY || 0, steerAngle: 0,
        isDrifting: false, flatTires: false, hp: 100, wrecked: false, lightsOn: true,
        wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots,
        headlights: mesh.userData.headlights, brakeLights: mesh.userData.brakeLights,
        lightBeams: mesh.userData.lightBeams
      };
      this.vehicles.push(vObj);
      return vObj;
    },

    spawnVehicles(scene) {
      this.vehicles = [];
      this.spawnedVehicles = [];
      const specs = [
        {
          type: 'KTR Turbo Rixa', label: 'KTR Turbo Rixa #01', x: -16.0, z: -50.8, rotationY: 0.48, color: 0xE29B47, maxSpeed: 29, accel: 25, mass: 410,
          hullCircles: [{ x: 0, z: 0.88, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.88, r: 0.88 }],
          driverSeat: new THREE.Vector3(0, 0.44, 0.24), catSeat: new THREE.Vector3(0, 0.84, -0.56),
          friendSeats: [new THREE.Vector3(-0.34, 0.42, -0.52), new THREE.Vector3(0.34, 0.42, -0.52)]
        },
        {
          type: 'F1 Car', label: 'Red Bull RB22 #3 (2026)', x: -22.5, z: -56.5, rotationY: 0.72, color: 0x0E296B, maxSpeed: 74, accel: 58, mass: 770,
          ersBattery: 100, f1Gear: 1, f1AeroMode: 'CORNER',
          hullCircles: [{ x: 0, z: 1.60, r: 0.92 }, { x: 0, z: 0, r: 0.98 }, { x: 0, z: -1.60, r: 0.98 }],
          driverSeat: new THREE.Vector3(0, 0.34, -0.05),
          friendSeats: [new THREE.Vector3(0, 0.44, -0.65), new THREE.Vector3(0, 0.44, -0.95)]
        },
        {
          type: 'Scooter', label: 'Kalupur Scooter', x: -19.2, z: -55.0, rotationY: -0.35, color: 0xE5E7EB, maxSpeed: 22, accel: 19, mass: 165,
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
          driverSeat: new THREE.Vector3(0, 0.44, 0.24), catSeat: new THREE.Vector3(0, 0.84, -0.56),
          friendSeats: [new THREE.Vector3(-0.34, 0.42, -0.52), new THREE.Vector3(0.34, 0.42, -0.52)]
        },
        {
          type: 'Auto-Rickshaw', label: 'Panchkuva Rixa', x: 52, z: 125, color: 0xEAB308, maxSpeed: 20, accel: 17, mass: 380,
          hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }],
          driverSeat: new THREE.Vector3(0, 0.44, 0.24), catSeat: new THREE.Vector3(0, 0.84, -0.56),
          friendSeats: [new THREE.Vector3(-0.34, 0.42, -0.52), new THREE.Vector3(0.34, 0.42, -0.52)]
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

    getActiveCityVehicles() {
      const curCity = K.World ? K.World.activeCity : 'ahmedabad';
      return this.vehicles.filter((v) => (v.city || 'ahmedabad') === curCity);
    },

    getAllDrivableVehicles() {
      const inDxb = !!(K.World && K.World.isDubai());
      const list = this.getActiveCityVehicles().concat(K.Traffic ? K.Traffic.vehicles : []).concat(K.PoliceSystem.cruisers);
      if (inDxb) {
        if (K.Dubai && K.Dubai.metroTrain) list.push(K.Dubai.metroTrain);
      } else {
        if (K.Map.trainObj) list.push(K.Map.trainObj);
        if (K.Metro && K.Metro.metroTrain) list.push(K.Metro.metroTrain);
        if (K.Kankaria && K.Kankaria.atalTrain) list.push(K.Kankaria.atalTrain);
      }
      return list;
    },

    // Cleanly dispose & evict oldest spawned vehicle once cap (5) is reached to prevent mobile GPU/CPU lag!
    enforceSpawnedVehicleCap() {
      while (this.spawnedVehicles.length > this.MAX_SPAWNED_VEHICLES) {
        const removeIdx = this.spawnedVehicles.findIndex((sv) => sv !== this.currentVehicle);
        if (removeIdx === -1) break;
        const old = this.spawnedVehicles.splice(removeIdx, 1)[0];
        const vIdx = this.vehicles.indexOf(old);
        if (vIdx !== -1) this.vehicles.splice(vIdx, 1);
        if (old.isEvtol && K.DubaiLife && K.DubaiLife.evtolList) {
          const eIdx = K.DubaiLife.evtolList.indexOf(old);
          if (eIdx !== -1) K.DubaiLife.evtolList.splice(eIdx, 1);
        }
        if (old.mesh) {
          if (K.Perf && K.Perf.disposeObject) K.Perf.disposeObject(old.mesh);
          else if (old.mesh.parent) old.mesh.parent.remove(old.mesh);
          else this.scene.remove(old.mesh);
        }
      }
    },

    // Universal 1-Tap Vehicle Spawner (Capped to 5 active spawned rides for silky mobile performance!)
    spawnAnyVehicle(typeKey) {
      if (typeKey === 'Helicopter') {
        if (K.Aviation) K.Aviation.summonHelicopter();
        return;
      }
      if (typeKey === 'Jet Ski' || typeKey === 'Speedboat') {
        if (K.Flood) K.Flood.summonWatercraft(typeKey);
        return;
      }
      if (typeKey === 'River Cruise') {
        if (K.World && K.World.isDubai() && K.Dubai && K.Dubai.yacht) {
          const yt = K.Dubai.yacht;
          yt.position.set(-152, -0.58, 175);
          yt.vel.set(0, 0, 0);
          K.UI.showToast('Dubai Marina Super Yacht docked at Pier! Teleporting you to the Marina...');
          this.teleport(-132, 175);
          return;
        }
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

      if (K.Metro && K.Metro.isPlayerUnderground()) {
        K.UI.showToast('Take the Metro escalator up to street level to spawn road vehicles!');
        return;
      }
      if ((K.Zyrac && K.Zyrac.isInsideStudio(this.position)) || (K.SameerTrading && K.SameerTrading.isInsideShop(this.position)) || (K.MFClinic && K.MFClinic.isInsideClinic(this.position)) || (K.Dubai && K.Dubai.isInsideMuseum && K.Dubai.isInsideMuseum(this.position)) || (K.DubaiHospital && K.DubaiHospital.isInsideHospital(this.position)) || (K.Luxury && K.Luxury.isInsideResidence(this.position))) {
        K.UI.showToast('Step outside onto the street to spawn a road vehicle!');
        return;
      }

      if (this.currentVehicle) this.toggleVehicle();
      const yaw = this.rotationY;
      const sx = this.position.x + Math.sin(yaw) * 4.5;
      const sz = this.position.z + Math.cos(yaw) * 4.5;
      const tmp = { x: sx, z: sz };
      K.Physics.resolveCircleWorld(tmp, 1.8, null, this.position.y);
      if (K.World && K.World.isDubai() && K.Dubai) K.Dubai.constrainEntity(tmp, 1.8, null, this.position.y);
      else if (K.Riverfront) K.Riverfront.constrainEntity(tmp, 1.8, null, this.position.y, true);

      const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(tmp.x, tmp.z, this.position.y) : { y: 0 };
      const catalog = {
        'KTR Turbo Rixa': { type: 'KTR Turbo Rixa', label: 'KTR Turbo Rixa #01', color: 0xE29B47, maxSpeed: 29, accel: 25, mass: 410, hullCircles: [{ x: 0, z: 0.88, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.88, r: 0.88 }], driverSeat: new THREE.Vector3(0, 0.44, 0.24), catSeat: new THREE.Vector3(0, 0.84, -0.56), friendSeats: [new THREE.Vector3(-0.34, 0.42, -0.52), new THREE.Vector3(0.34, 0.42, -0.52)] },
        'Scooter': { type: 'Scooter', label: 'Kalupur Scooter', color: 0x38BDF8, maxSpeed: 23, accel: 20, mass: 165, hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }], driverSeat: new THREE.Vector3(0, 0.72, -0.05), catSeat: new THREE.Vector3(0, 0.56, 0.36), friendSeats: [new THREE.Vector3(0, 0.74, -0.58), new THREE.Vector3(0, 0.74, -0.82)] },
        'Auto-Rickshaw': { type: 'Auto-Rickshaw', label: 'Amdavad Rixa', color: 0xEAB308, maxSpeed: 21, accel: 18, mass: 380, hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }], driverSeat: new THREE.Vector3(0, 0.44, 0.24), catSeat: new THREE.Vector3(0, 0.84, -0.56), friendSeats: [new THREE.Vector3(-0.34, 0.42, -0.52), new THREE.Vector3(0.34, 0.42, -0.52)] },
        'Sports Car': { type: 'Sports Car', label: 'Amdavad GT Coupe', color: 0xF43F5E, maxSpeed: 36, accel: 29, mass: 1150, hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }], driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05), catSeat: new THREE.Vector3(0.46, 0.62, 0.42), friendSeats: [new THREE.Vector3(0.46, 0.56, -0.05), new THREE.Vector3(0, 0.56, -0.85)] },
        'Superbike': { type: 'Superbike', label: 'Kalupur Hayabusa GT', color: 0xE29B47, maxSpeed: 40, accel: 34, mass: 220, hullCircles: [{ x: 0, z: 0.65, r: 0.50 }, { x: 0, z: -0.65, r: 0.50 }], driverSeat: new THREE.Vector3(0, 0.88, -0.15), catSeat: new THREE.Vector3(0, 1.08, 0.34), friendSeats: [new THREE.Vector3(0, 0.96, -0.68), new THREE.Vector3(0, 0.96, -0.82)] },
        'F1 Car': { type: 'F1 Car', label: 'Red Bull RB22 #3 (2026)', color: 0x0E296B, maxSpeed: 74, accel: 58, mass: 770, ersBattery: 100, f1Gear: 1, f1AeroMode: 'CORNER', hullCircles: [{ x: 0, z: 1.60, r: 0.92 }, { x: 0, z: 0, r: 0.98 }, { x: 0, z: -1.60, r: 0.98 }], driverSeat: new THREE.Vector3(0, 0.34, -0.05), friendSeats: [new THREE.Vector3(0, 0.44, -0.65), new THREE.Vector3(0, 0.44, -0.95)] },
        'Porsche 911': { type: 'Porsche 911', label: 'Porsche 911 GT3 RS', color: 0xDC2626, maxSpeed: 54, accel: 46, mass: 1450, hullCircles: [{ x: 0, z: 1.42, r: 1.02 }, { x: 0, z: 0, r: 1.06 }, { x: 0, z: -1.42, r: 1.06 }], driverSeat: new THREE.Vector3(-0.44, 0.50, -0.08), friendSeats: [new THREE.Vector3(0.44, 0.50, -0.08)] },
        'Lamborghini': { type: 'Lamborghini', label: 'Lamborghini Aventador SVJ', color: 0x84CC16, maxSpeed: 60, accel: 50, mass: 1525, hullCircles: [{ x: 0, z: 1.50, r: 1.08 }, { x: 0, z: 0, r: 1.12 }, { x: 0, z: -1.50, r: 1.10 }], driverSeat: new THREE.Vector3(-0.46, 0.44, -0.05), friendSeats: [new THREE.Vector3(0.46, 0.44, -0.05)] },
        'Ferrari': { type: 'Ferrari', label: 'Ferrari SF90 Stradale', color: 0xD40000, maxSpeed: 58, accel: 52, mass: 1570, hullCircles: [{ x: 0, z: 1.48, r: 1.06 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.48, r: 1.06 }], driverSeat: new THREE.Vector3(-0.45, 0.46, -0.06), friendSeats: [new THREE.Vector3(0.45, 0.46, -0.06)] },
        'Bugatti': { type: 'Bugatti', label: 'Bugatti Chiron Super Sport', color: 0x1D4ED8, maxSpeed: 69, accel: 56, mass: 1995, hullCircles: [{ x: 0, z: 1.55, r: 1.10 }, { x: 0, z: 0, r: 1.14 }, { x: 0, z: -1.55, r: 1.12 }], driverSeat: new THREE.Vector3(-0.46, 0.48, -0.06), friendSeats: [new THREE.Vector3(0.46, 0.48, -0.06)] },
        'McLaren': { type: 'McLaren', label: 'McLaren 720S', color: 0xF97316, maxSpeed: 57, accel: 49, mass: 1419, hullCircles: [{ x: 0, z: 1.46, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.46, r: 1.06 }], driverSeat: new THREE.Vector3(-0.44, 0.45, -0.06), friendSeats: [new THREE.Vector3(0.44, 0.45, -0.06)] },
        'Rolls-Royce': { type: 'Rolls-Royce', label: 'Rolls-Royce Cullinan VIP', color: 0x111217, maxSpeed: 42, accel: 33, mass: 2660, hullCircles: [{ x: 0, z: 1.65, r: 1.16 }, { x: 0, z: 0, r: 1.18 }, { x: 0, z: -1.65, r: 1.16 }], driverSeat: new THREE.Vector3(-0.50, 0.96, -0.05), friendSeats: [new THREE.Vector3(0.50, 0.96, -0.05), new THREE.Vector3(0, 0.96, -1.05)] },
        'Dubai Sky-Taxi': { type: 'Dubai Sky-Taxi', label: 'Dubai eVTOL Flying Sky-Taxi', color: 0xF8FAFC, isHelicopter: true, isEvtol: true, maxSpeed: 54, accel: 36, mass: 1150, hullCircles: [{ x: 0, z: 0, r: 2.2 }], driverSeat: new THREE.Vector3(0, 1.02, 0.45), friendSeats: [new THREE.Vector3(-0.48, 1.02, -0.55), new THREE.Vector3(0.48, 1.02, -0.55)] },
        'Hypercar': { type: 'Hypercar', label: 'Amdavad Apex V12', color: 0xE29B47, maxSpeed: 45, accel: 38, mass: 1240, hullCircles: [{ x: 0, z: 1.45, r: 1.08 }, { x: 0, z: 0, r: 1.12 }, { x: 0, z: -1.45, r: 1.08 }], driverSeat: new THREE.Vector3(-0.46, 0.48, -0.05), catSeat: new THREE.Vector3(0.46, 0.56, 0.45), friendSeats: [new THREE.Vector3(0.46, 0.48, -0.05), new THREE.Vector3(0, 0.48, -0.85)] },
        'Mini Tempo': { type: 'Mini Tempo', label: 'City Cargo Tempo', color: 0x2563EB, maxSpeed: 20, accel: 16, mass: 950, hullCircles: [{ x: 0, z: 1.25, r: 0.98 }, { x: 0, z: 0, r: 1.02 }, { x: 0, z: -1.25, r: 1.02 }], driverSeat: new THREE.Vector3(-0.42, 0.86, 0.95), catSeat: new THREE.Vector3(0.42, 0.86, 1.05), friendSeats: [new THREE.Vector3(0.42, 0.86, 0.82), new THREE.Vector3(-0.35, 0.86, -0.65)] },
        'AMTS Bus': { type: 'AMTS Bus', label: 'AMTS City Bus', color: 0xDC2626, maxSpeed: 22, accel: 14, mass: 3600, hullCircles: [{ x: 0, z: 2.1, r: 1.25 }, { x: 0, z: 0, r: 1.25 }, { x: 0, z: -2.1, r: 1.25 }], driverSeat: new THREE.Vector3(-0.55, 1.35, 2.6), catSeat: new THREE.Vector3(0.55, 1.42, 2.5), friendSeats: [new THREE.Vector3(0.55, 1.35, 1.2), new THREE.Vector3(-0.55, 1.35, 0.2)] },
        'Riverfront Buggy': { type: 'Riverfront Buggy', label: 'Sabarmati Eco E-Buggy', color: 0x10B981, maxSpeed: 24, accel: 20, mass: 480, hullCircles: [{ x: 0, z: 0.9, r: 0.85 }, { x: 0, z: -0.9, r: 0.85 }], driverSeat: new THREE.Vector3(-0.36, 0.82, -0.02), catSeat: new THREE.Vector3(0.36, 0.86, 0.35), friendSeats: [new THREE.Vector3(0.36, 0.82, -0.02), new THREE.Vector3(0, 0.82, -0.95)] },
        'Police Interceptor': { type: 'Police Interceptor', label: 'KTR Patrol Cruiser', color: 0x111827, maxSpeed: 36, accel: 30, mass: 1280, hullCircles: [{ x: 0, z: 1.4, r: 1.08 }, { x: 0, z: 0, r: 1.1 }, { x: 0, z: -1.4, r: 1.08 }], driverSeat: new THREE.Vector3(-0.46, 0.58, -0.05), catSeat: new THREE.Vector3(0.46, 0.64, 0.42), friendSeats: [new THREE.Vector3(0.46, 0.58, -0.05), new THREE.Vector3(0, 0.58, -0.88)] },
        'Dubai Taxi': { type: 'Dubai Taxi', label: 'Dubai RTA Taxi', color: 0xF3E6C8, maxSpeed: 34, accel: 27, mass: 1220, hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }], driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05), catSeat: new THREE.Vector3(0.46, 0.62, 0.42), friendSeats: [new THREE.Vector3(0.46, 0.56, -0.05), new THREE.Vector3(0, 0.56, -0.85)] },
        'Luxury SUV': { type: 'Luxury SUV', label: 'Dubai VIP Matte G-SUV', color: 0x111318, maxSpeed: 38, accel: 31, mass: 1950, hullCircles: [{ x: 0, z: 1.48, r: 1.12 }, { x: 0, z: 0, r: 1.15 }, { x: 0, z: -1.48, r: 1.12 }], driverSeat: new THREE.Vector3(-0.48, 0.92, -0.08), catSeat: new THREE.Vector3(0.48, 0.98, 0.42), friendSeats: [new THREE.Vector3(0.48, 0.92, -0.08), new THREE.Vector3(0, 0.92, -0.95)] },
        'Desert Buggy': { type: 'Desert Buggy', label: 'Arabian Dune Sand Buggy', color: 0xF97316, maxSpeed: 35, accel: 33, mass: 680, hullCircles: [{ x: 0, z: 1.15, r: 0.95 }, { x: 0, z: -1.15, r: 0.95 }], driverSeat: new THREE.Vector3(-0.34, 0.68, -0.10), catSeat: new THREE.Vector3(0.34, 0.74, 0.35), friendSeats: [new THREE.Vector3(0.34, 0.68, -0.10)] },
        'Dubai Super Patrol': { type: 'Dubai Super Patrol', label: 'KTR Dubai Super-Patrol', color: 0xF8FAFC, maxSpeed: 42, accel: 34, mass: 1320, hullCircles: [{ x: 0, z: 1.45, r: 1.08 }, { x: 0, z: 0, r: 1.12 }, { x: 0, z: -1.45, r: 1.08 }], driverSeat: new THREE.Vector3(-0.46, 0.52, -0.05), catSeat: new THREE.Vector3(0.46, 0.58, 0.42), friendSeats: [new THREE.Vector3(0.46, 0.52, -0.05)] }
      };
      const spec = catalog[typeKey];
      if (!spec) return;
      let vObj;
      const activeCity = K.World ? K.World.activeCity : 'ahmedabad';
      const activeRoot = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : this.scene;
      if (typeKey === 'Dubai Sky-Taxi' && K.DubaiLife && K.DubaiLife.buildEvtolSkyTaxiMesh) {
        const mesh = K.DubaiLife.buildEvtolSkyTaxiMesh();
        mesh.position.set(tmp.x, gInfo.y, tmp.z);
        mesh.rotation.y = yaw;
        activeRoot.add(mesh);
        vObj = { ...spec, city: activeCity, mesh, position: new THREE.Vector3(tmp.x, gInfo.y, tmp.z), vel: new THREE.Vector3(), vy: 0, suspY: 0, suspVel: 0, rotationY: yaw, pitch: 0, roll: 0, steerAngle: 0, isDrifting: false, flatTires: false, lightsOn: true, ...mesh.userData };
        this.vehicles.push(vObj);
        if (K.DubaiLife.evtolList) K.DubaiLife.evtolList.push(vObj);
      } else if (typeKey === 'Riverfront Buggy') {
        const mesh = K.Vehicles.buildRiverfrontBuggyMesh(spec.color);
        mesh.position.set(tmp.x, gInfo.y, tmp.z);
        mesh.rotation.y = yaw;
        activeRoot.add(mesh);
        vObj = { ...spec, city: activeCity, mesh, position: new THREE.Vector3(tmp.x, gInfo.y, tmp.z), vel: new THREE.Vector3(), vy: 0, suspY: 0, suspVel: 0, rotationY: yaw, steerAngle: 0, isDrifting: false, flatTires: false, lightsOn: true, wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots, headlights: mesh.userData.headlights, brakeLights: mesh.userData.brakeLights, lightBeams: mesh.userData.lightBeams };
        this.vehicles.push(vObj);
      } else if (typeKey === 'Police Interceptor') {
        const mesh = K.Vehicles.buildPoliceInterceptorMesh();
        mesh.position.set(tmp.x, gInfo.y, tmp.z);
        mesh.rotation.y = yaw;
        activeRoot.add(mesh);
        vObj = { ...spec, city: activeCity, mesh, position: new THREE.Vector3(tmp.x, gInfo.y, tmp.z), vel: new THREE.Vector3(), vy: 0, suspY: 0, suspVel: 0, rotationY: yaw, steerAngle: 0, isDrifting: false, flatTires: false, lightsOn: true, wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots, headlights: mesh.userData.headlights, brakeLights: mesh.userData.brakeLights, lightBeams: mesh.userData.lightBeams };
        this.vehicles.push(vObj);
      } else {
        vObj = this.addVehicleSpec({ ...spec, x: tmp.x, y: gInfo.y, z: tmp.z, rotationY: yaw });
      }
      vObj.isSpawned = true;
      this.spawnedVehicles.push(vObj);
      this.enforceSpawnedVehicleCap();
      K.UI.showToast(`Spawned ${vObj.label} (${this.spawnedVehicles.length}/${this.MAX_SPAWNED_VEHICLES} active)! Press E / RIDE!`);
    },

    findNearestVehicle(maxDist = 4.6) {
      let best = null, dMin = maxDist;
      const all = this.getAllDrivableVehicles();
      for (let i = 0; i < all.length; i++) {
        const v = all[i];
        // Never allow hijacking destroyed 0% HP wrecked traffic cars!
        if (v.isTraffic && (v.wrecked || (typeof v.hp === 'number' && v.hp <= 0))) continue;
        // Prevent accidentally boarding Underground Metro from street level or Rooftop Heli from inside HQ!
        if (Math.abs((this.position.y || 0) - (v.position.y || 0)) > 4.5) continue;
        const limit = v.isAtalExpress ? 8.5 : v.isMetro ? 15.5 : v.isTrain ? 14.5 : (v.isHelicopter ? 6.2 : v.isCruise ? 10.5 : v.isWatercraft ? Math.max(dMin, 6.5) : (v.type === 'AMTS Bus' ? Math.max(dMin, 5.6) : dMin));
        let d = (v.isTrain || v.isWatercraft)
          ? Math.hypot(this.position.x - v.position.x, this.position.z - v.position.z)
          : this.position.distanceTo(v.position);
        // Allow boarding the Border Express Train from the locomotive OR any of its 4 articulated coaches!
        if (v.isLoopTrain && v.coaches && v.coaches.length) {
          for (let ci = 0; ci < v.coaches.length; ci++) {
            const cd = Math.hypot(this.position.x - v.coaches[ci].position.x, this.position.z - v.coaches[ci].position.z);
            if (cd < d) d = cd;
          }
        }
        if (d < limit) {
          if (v.isTrain) return v;
          // Prevent boarding vehicles straight through solid building walls/glass!
          if (!v.isWatercraft && K.Physics && K.Physics.hasLineOfSight) {
            if (!K.Physics.hasLineOfSight(this.position.x, (this.position.y || 0) + 1.0, this.position.z, v.position.x, (v.position.y || 0) + 1.0, v.position.z)) {
              continue;
            }
          }
          dMin = d; best = v;
        }
      }
      return best;
    },

    toggleVehicle(forcedVehicle = null) {
      if (this.currentVehicle) {
        const v = this.currentVehicle;
        let safePos = null;
        if (v.isHelicopter) {
          const gCheck = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y) : { y: 0 };
          const agl = v.position.y - Math.max(0, gCheck.y);
          if (agl > 7.5 && K.Aviation) {
            this.currentVehicle = null;
            this.inVehicle = false;
            this.scene.add(this.rig.root);
            this.rig.setSeated(false);
            K.AudioFX.stopEngine();
            const bailPos = v.position.clone().add(new THREE.Vector3(Math.cos(v.rotationY) * 2.4, -0.5, -Math.sin(v.rotationY) * 2.4));
            K.Aviation.startSkydive(bailPos, v.vel);
            K.UI.syncMobileControlMode();
            return { action: 'bailout', vehicle: v };
          }
          // Ledge-safe & height-aware rooftop/ground helicopter exit check
          const heliOffsets = [
            new THREE.Vector3(-2.4, 0, 0), new THREE.Vector3(2.4, 0, 0),
            new THREE.Vector3(0, 0, -2.6), new THREE.Vector3(0, 0, 2.6)
          ];
          for (const off of heliOffsets) {
            const cand = v.position.clone().add(off.applyAxisAngle(new THREE.Vector3(0, 1, 0), v.rotationY));
            const candG = K.Riverfront ? K.Riverfront.getGroundInfo(cand.x, cand.z, v.position.y + 0.5) : { y: gCheck.y };
            if (Math.abs(candG.y - gCheck.y) < 1.8 && K.Physics.isSpotClear(cand.x, cand.z, 0.55, v.position.y)) {
              cand.y = candG.y;
              safePos = cand;
              break;
            }
          }
          if (!safePos) safePos = new THREE.Vector3(v.position.x, gCheck.y, v.position.z);
        } else if (v.isDubaiMetro) {
          safePos = new THREE.Vector3(-8.2, 7.5, Math.max(-235, Math.min(225, v.position.z)));
        } else if (v.isMetro) {
          safePos = new THREE.Vector3(186.2, -10.5, Math.max(-165, Math.min(280, v.position.z)));
        } else if (v.isAtalExpress) {
          const outAng = K.Kankaria ? K.Kankaria.trainAngle : 0;
          safePos = new THREE.Vector3(274 + Math.cos(outAng) * 98.2, 0.14, 312 + Math.sin(outAng) * 98.2);
        } else if (v.isLoopTrain) {
          // Step safely off the Border Express Train ANYWHERE along the 3.11 km map border!
          const rightX = Math.cos(v.rotationY), rightZ = -Math.sin(v.rotationY);
          const exitOffsets = [
            new THREE.Vector3(-rightX * 3.6, 0, -rightZ * 3.6), // Inner city side (Platform 1 / Halt side!)
            new THREE.Vector3(rightX * 3.6, 0, rightZ * 3.6),   // Outer side
            new THREE.Vector3(-rightX * 5.2, 0, -rightZ * 5.2)
          ];
          for (let ei = 0; ei < exitOffsets.length; ei++) {
            const cand = v.position.clone().add(exitOffsets[ei]);
            if (!K.Physics.isSpotClear(cand.x, cand.z, 0.55, v.position.y)) continue;
            const cg = K.Riverfront ? K.Riverfront.getGroundInfo(cand.x, cand.z, v.position.y + 0.5) : { y: 0.125 };
            const cw = K.Flood ? K.Flood.getWaveHeight(cand.x, cand.z) : -99;
            if (cw < cg.y + 0.65 && Math.abs(cg.y - v.position.y) < 2.2) {
              cand.y = cg.y;
              safePos = cand;
              break;
            }
          }
          if (!safePos) safePos = new THREE.Vector3(v.position.x - rightX * 2.8, v.position.y, v.position.z - rightZ * 2.8);
        } else if (v.isTrain) {
          safePos = new THREE.Vector3(210.5, 0, Math.max(-50, Math.min(110, v.position.z)));
        } else {
          const baseG = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y + 0.4) : { y: v.position.y };
          const sideOffsets = [
            new THREE.Vector3(-1.85, 0, 0), new THREE.Vector3(1.85, 0, 0),
            new THREE.Vector3(0, 0, -2.5), new THREE.Vector3(0, 0, 2.5)
          ];
          let fallbackClear = null;
          for (const off of sideOffsets) {
            const cand = v.position.clone().add(off.applyAxisAngle(new THREE.Vector3(0, 1, 0), v.rotationY));
            if (!K.Physics.isSpotClear(cand.x, cand.z, 0.5, v.position.y)) continue;
            if (!fallbackClear) fallbackClear = cand;
            const candG = K.Riverfront ? K.Riverfront.getGroundInfo(cand.x, cand.z, v.position.y + 0.5) : { y: baseG.y };
            if (Math.abs(candG.y - baseG.y) < 1.6) {
              cand.y = candG.y;
              safePos = cand;
              break;
            }
          }
          if (!safePos && fallbackClear) safePos = fallbackClear;
        }
        if (!safePos) safePos = v.position.clone();

        this.currentVehicle = null;
        this.inVehicle = false;
        this.scene.add(this.rig.root);
        this.rig.setSeated(false);
        const exitGround = K.Riverfront ? K.Riverfront.getGroundInfo(safePos.x, safePos.z, v.position.y) : { y: 0 };
        const exitWave = K.Flood ? K.Flood.getWaveHeight(safePos.x, safePos.z) : -99;
        const exitY = v.isDubaiMetro ? 7.5 : v.isMetro ? -10.5 : (exitWave > exitGround.y + 1.05) ? Math.max(exitGround.y, exitWave - 1.12) : exitGround.y;
        this.position.set(safePos.x, exitY, safePos.z);
        this.vel.set(0, 0, 0);
        this.rig.root.position.copy(this.position);
        K.AudioFX.stopEngine();
        if (K.UI && K.UI.touchInput) K.UI.touchInput.fire = false;
        if (K.Weapons) { K.Weapons.syncHeldMeshes(); K.Weapons.syncHUD(); }
        K.UI.syncMobileControlMode();
        return { action: 'exit', vehicle: v };
      } else {
        if (!forcedVehicle && K.PoliceSystem && K.PoliceSystem.pullOutLockTimer > 0) {
          if (K.UI) K.UI.showToast('Police pulled you out of the car! Escape on foot!');
          return null;
        }
        const near = forcedVehicle || this.findNearestVehicle(4.6);
        if (!near) return null;
        if (near._exploded) {
          if (K.UI) K.UI.showToast('This vehicle is burnt out! Summon a fresh ride or type HESOYAM to repair.');
          return null;
        }
        if (near.isPolice && near.cops) {
          near.cops.forEach((c) => { if (K.Perf) K.Perf.disposeObject(c.root); else near.mesh.remove(c.root); });
          near.cops = [];
          K.PoliceSystem.reportCrime(2);
        }
        if (near.isTraffic) {
          // Street Takeover: eject NPC driver and claim ANY moving AMTS Bus, Auto-Rickshaw, Car, Scooter or Tempo!
          if (near.driverRig) {
            if (K.Perf) K.Perf.disposeObject(near.driverRig.root); else near.mesh.remove(near.driverRig.root);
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
        // Reset Ant-Man Giant/Tiny size back to 1.0x when boarding a vehicle so driver fits cleanly inside cabin!
        if (K.Superheroes && K.Superheroes.antSizeStage !== 0) {
          K.Superheroes.antSizeStage = 0;
          if (this.rig && this.rig.root) this.rig.root.scale.setScalar(1.0);
        }
        this.currentVehicle = near;
        this.inVehicle = true;
        near.mesh.add(this.rig.root);
        this.rig.root.position.copy(near.driverSeat);
        this.rig.root.rotation.set(0, 0, 0);
        this.rig.setSeated(true);
        K.AudioFX.startEngine(near.type);
        if (near.isTrain) K.AudioFX.trainHorn();
        if (K.UI && K.UI.touchInput) K.UI.touchInput.fire = false;
        if (K.Weapons) { K.Weapons.reloadTimer = 0; K.Weapons.syncHeldMeshes(); K.Weapons.syncHUD(); }
        K.UI.syncMobileControlMode();
        return { action: 'enter', vehicle: near };
      }
    },

    punchNearestLocal(cameraYaw, cameraPitch) {
      if (this.currentVehicle || this.isSwimming || (K.Combat && K.Combat.droneActive) || (K.Aviation && K.Aviation.skydiving)) return false;
      if (K.Weapons && K.Weapons.isGunEquipped()) {
        return K.Weapons.triggerFire(
          typeof cameraYaw === 'number' ? cameraYaw : (this.rotationY + Math.PI),
          cameraPitch
        );
      }
      if (this.punchCooldown > 0) return false;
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

      // Also let player fight back against on-foot KTR Patrol Danda Officers!
      if (K.PoliceSystem && K.PoliceSystem.officers) {
        K.PoliceSystem.officers.forEach((off) => {
          if (off.knockdownTimer <= 0 && off.pos.distanceTo(this.position) < reach) {
            const force = isBat ? 12.5 : 8.5;
            K.PoliceSystem.damageOfficer(off, isBat ? 48 : 28, new THREE.Vector3(pushX, 0, pushZ), force, false);
            if (!isBat) K.AudioFX.crash(0.65);
            hitAny = true;
          }
        });
      }
      const inDxbPunch = !!(K.World && K.World.isDubai());
      const hospStaff = inDxbPunch
        ? (K.DubaiHospital && K.DubaiHospital.getStaffList ? K.DubaiHospital.getStaffList() : [])
        : (K.MFClinic && K.MFClinic.getStaffList ? K.MFClinic.getStaffList() : []);
      const hostilesPunch = (K.Heists ? K.Heists.getHostiles() : []).concat(K.Gameplay ? K.Gameplay.getStreetEventHostiles() : []);
      const punchPool = ((inDxbPunch && K.Dubai)
        ? (K.Dubai.citizens || []).concat(hospStaff)
        : K.NPCs.list.concat(K.NPCs.ambientList).concat(K.Crowds ? K.Crowds.citizens : []).concat(K.SameerTrading ? K.SameerTrading.shoppers : []).concat(hospStaff)).concat(hostilesPunch);
      punchPool.forEach((n) => {
        if (!n.inVehicle && !n.isDead && !n._inAmbulance && !n._inClinicBed && n.knockdownTimer <= 0 && n.pos.distanceTo(this.position) < reach) {
          const force = isBat ? 12.5 : 7.8;
          const dmg = isBat ? 65 : 28;
          const killed = K.NPCs.applyDamage(n, dmg, pushX, pushZ, force, isBat ? 5.6 : 3.8, isBat ? 12.0 : 7.8, {
            cash: (isBat ? 45 : 25) + Math.floor(Math.random() * 40)
          });
          if (!isBat) K.AudioFX.crash(0.65);
          if (!n.isHostile && !n.isStreetThief) K.PoliceSystem.reportCrime(n.isHospitalStaff ? (killed ? 3 : 2) : 1);
          if (n.isHospitalStaff) {
            if (inDxbPunch && K.DubaiHospital && K.DubaiHospital.alertThreat) K.DubaiHospital.alertThreat(this.position, true, false);
            else if (!inDxbPunch && K.MFClinic && K.MFClinic.alertThreat) K.MFClinic.alertThreat(this.position, true, false);
          }
          if (inDxbPunch && K.Dubai && K.Dubai.panicNearby) K.Dubai.panicNearby(n.pos, 18, false);
          else K.NPCs.panicNearby(n.pos, 18, false);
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
      if (K.Aviation && K.Aviation.skydiving) K.Aviation.endSkydive();
      if (K.Superheroes) K.Superheroes.isFlying = false;
      if (this.currentVehicle) {
        if (this.currentVehicle.isTrain) this.toggleVehicle();
        else {
          this.currentVehicle.position.set(x, 0, z);
          this.currentVehicle.vel.set(0, 0, 0);
          this.currentVehicle.vy = 0;
          this.currentVehicle.mesh.position.set(x, 0, z);
        }
      }
      const tpG = K.Riverfront ? K.Riverfront.getGroundInfo(x, z, 6.0) : { y: 0 };
      if (this.currentVehicle) { this.currentVehicle.position.y = tpG.y; this.currentVehicle.mesh.position.y = tpG.y; }
      this.position.set(x, tpG.y, z);
      this.vel.set(0, 0, 0);
      this.vy = 0;
      this.isGrounded = true;
      if (!this.currentVehicle) this.rig.root.position.copy(this.position);
      if (K.Main && K.Main.snapCamera) K.Main.snapCamera();
    },

    say(text, duration = 3.8) {
      if (!this.rig || !this.rig.root || !text) return;
      if (this.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(this.speechSprite); else this.rig.root.remove(this.speechSprite);
        this.speechSprite = null;
      }
      const hero = K.Superheroes ? K.Superheroes.getActiveHero() : null;
      const who = hero ? hero.name : ((K.UI && K.UI.profile && K.UI.profile.name) ? K.UI.profile.name : 'FAIZ');
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: who,
        bg: '#FEF08A',
        accent: '#E85D04'
      });
      sp.scale.set(3.45, 0.96, 1);
      sp.position.set(0, 2.52, 0);
      this.rig.root.add(sp);
      this.speechSprite = sp;
      this.speechTimer = duration;
    },

    update(dt, keys, cameraYaw, touchInput) {
      if (this.speechTimer > 0) {
        this.speechTimer -= dt;
        if (this.speechTimer <= 0 && this.speechSprite) {
          if (K.Perf) K.Perf.disposeObject(this.speechSprite); else if (this.rig && this.rig.root) this.rig.root.remove(this.speechSprite);
          this.speechSprite = null;
        }
      }
      if ((K.Combat && K.Combat.droneActive) || (K.Multiplayer && K.Multiplayer.ridingAsPassenger)) return;
      if (K.DubaiLife && K.DubaiLife.ziplineActive) return;
      if (K.Aviation && K.Aviation.skydiving) {
        K.Aviation.updateSkydive(dt, performance.now() * 0.001, keys, cameraYaw, touchInput);
        return;
      }
      if (this.punchCooldown > 0) this.punchCooldown = Math.max(0, this.punchCooldown - dt);
      if (this.staggerTimer > 0) this.staggerTimer = Math.max(0, this.staggerTimer - dt);

      const activeCity = K.World ? K.World.activeCity : 'ahmedabad';
      for (let i = 0; i < this.vehicles.length; i++) {
        const v = this.vehicles[i];
        if ((v.city || 'ahmedabad') !== activeCity) continue;
        if (v !== this.currentVehicle && !v.isWatercraft && !v.isHelicopter) {
          if (K.Anime && K.Anime.isFrozenAt(v.position.x, v.position.z)) continue;
          if (v.angVel && Math.abs(v.angVel) > 0.01) {
            v.rotationY += v.angVel * dt;
            v.angVel *= Math.pow(0.08, dt);
          }
          v.vel.multiplyScalar(Math.pow(0.08, dt));
          v.position.x += v.vel.x * dt;
          v.position.z += v.vel.z * dt;
          const ig = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y) : { y: 0 };
          if (!v.isFloating) {
            if (v.position.y > ig.y + 0.08 || (v.vy && v.vy > 0)) {
              v.vy = (v.vy || 0) - 24 * dt;
              v.position.y += v.vy * dt;
              if (v.position.y <= ig.y) {
                v.position.y = ig.y;
                if (Math.abs(v.vy) > 4.5) { v.vy = -v.vy * 0.28; K.AudioFX.crash(0.45); }
                else v.vy = 0;
              }
            } else if (Math.abs(v.position.y - ig.y) > 0.004) {
              v.position.y += (ig.y - v.position.y) * Math.min(1, dt * 14);
              v.vy = 0;
            }
          }
          // Emit light engine smoke on damaged parked vehicles too (low frequency for zero mobile heat)
          if (typeof v.hp === 'number' && v.hp <= 65 && Math.random() < (v.hp <= 35 ? 0.14 : 0.06)) {
            const isRearEng = (v.type === 'Auto-Rickshaw' || v.type === 'KTR Turbo Rixa');
            const eSign = isRearEng ? -1.05 : 1.25;
            const sx = v.position.x + Math.sin(v.rotationY) * eSign;
            const sz = v.position.z + Math.cos(v.rotationY) * eSign;
            K.Physics.spawnDust(sx, (v.position.y || 0) + 0.85, sz, v.hp <= 35 ? 0x27272A : 0x94A3B8);
          }
        }
      }

      if (this.currentVehicle) {
        const v = this.currentVehicle;
        const gas = (keys['KeyW'] || keys['ArrowUp'] || touchInput.gas) ? 1 : 0;
        const brakeOrRev = (keys['KeyS'] || keys['ArrowDown'] || touchInput.brake) ? 1 : 0;
        const left = (keys['KeyA'] || keys['ArrowLeft'] || touchInput.steerLeft) ? 1 : 0;
        const right = (keys['KeyD'] || keys['ArrowRight'] || touchInput.steerRight) ? 1 : 0;
        const hasUnlimNitro = !!(K.Gameplay && K.Gameplay.hasUnlimitedNitro && K.Gameplay.hasUnlimitedNitro());
        const boostHeld = !!(keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.nitro);
        const boost = boostHeld ? (hasUnlimNitro ? 1.36 : 1.28) : 1.0;
        const handbrake = !!(keys['Space'] || touchInput.drift);

        // SPECIAL BUOYANT PLANING PHYSICS FOR JET SKI & SPEEDBOAT
        if (v.isWatercraft && K.Flood) {
          const wcLeft = (touchInput && touchInput.steerAnalog < -0.15) ? Math.min(1, -touchInput.steerAnalog) : left;
          const wcRight = (touchInput && touchInput.steerAnalog > 0.15) ? Math.min(1, touchInput.steerAnalog) : right;
          K.Flood.stepWatercraftPhysics(v, dt, gas, brakeOrRev, wcLeft, wcRight, boost, handbrake, true);
          if (K.Combat && typeof K.Combat.stamina === 'number') {
          K.Combat.stamina = Math.min(100, K.Combat.stamina + dt * 28);
          if (K.Combat.stamina >= 25) K.Combat.staminaExhausted = false;
        }
        this.position.set(v.position.x, v.position.y, v.position.z);
          this.rotationY = v.rotationY;
          this.speed = Math.hypot(v.vel.x, v.vel.z);
          this.isMoving = this.speed > 0.35;
          K.AudioFX.updateEngine(this.speed / v.maxSpeed, gas || brakeOrRev, boost > 1);
          return;
        }

        // SPECIAL 3D HELICOPTER FLIGHT PHYSICS FOR ZYRAC AIR-1!
        if (v.isHelicopter && K.Aviation) {
          K.Aviation.stepHelicopterPhysics(v, dt, keys, touchInput);
          this.position.copy(v.position);
          this.rotationY = v.rotationY;
          this.speed = Math.hypot(v.vel.x, v.vel.z);
          this.isMoving = this.speed > 0.4 || Math.abs(v.vy) > 0.4;
          return;
        }

        // SPECIAL CIRCULAR LOOP RAIL PHYSICS FOR ATAL EXPRESS MINI-TRAIN (KANKARIA LAKE)!
        if (v.isAtalExpress && K.Kankaria) {
          const throttle = (gas ? 1 : 0) - (brakeOrRev ? 1 : 0);
          const tgtAngVel = throttle * 0.24 * boost;
          K.Kankaria.trainAngularVel += (tgtAngVel - K.Kankaria.trainAngularVel) * Math.min(1, dt * 3.5);
          if (handbrake) K.Kankaria.trainAngularVel *= Math.pow(0.05, dt);
          K.Kankaria.trainAngle = (K.Kankaria.trainAngle + K.Kankaria.trainAngularVel * dt + Math.PI * 2) % (Math.PI * 2);
          this.position.copy(v.position);
          this.rotationY = v.rotationY;
          this.speed = Math.abs(K.Kankaria.trainAngularVel * 94);
          this.isMoving = this.speed > 0.3;
          K.AudioFX.updateEngine(this.speed / v.maxSpeed, gas || brakeOrRev, boost > 1);
          return;
        }

        // SPECIAL RAIL PHYSICS FOR DRIVABLE EXPRESS TRAIN & UNDERGROUND 3-CAR AHMEDABAD METRO!
        if (v.isTrain) {
          if (v.isMetro) {
            if (gas) v.vel.z += v.accel * boost * dt;
            else if (brakeOrRev) v.vel.z -= v.accel * 1.15 * dt;
            else v.vel.z *= Math.pow(0.45, dt);
            if (handbrake) v.vel.z *= Math.pow(0.08, dt);
            const maxSpd = v.maxSpeed * boost;
            v.vel.z = Math.max(-maxSpd, Math.min(maxSpd, v.vel.z));
            const minZ = v.isDubaiMetro ? -265 : -175;
            const maxZ = v.isDubaiMetro ? 245 : 286;
            v.position.z = Math.max(minZ, Math.min(maxZ, v.position.z + v.vel.z * dt));
            v.mesh.position.copy(v.position);
            this.position.copy(v.position);
            this.rotationY = v.vel.z >= 0 ? 0 : Math.PI;
            this.speed = Math.abs(v.vel.z);
            this.isMoving = this.speed > 0.3;
            K.AudioFX.updateEngine(this.speed / v.maxSpeed, gas || brakeOrRev, boost > 1);
            return;
          }
          // FULL 360° MAP-BORDER CLOSED LOOP EXPRESS RAIL PHYSICS!
          let rSpd = v.railSpeed || 0;
          if (gas) {
            rSpd += v.accel * boost * dt;
          } else if (brakeOrRev) {
            if (rSpd > 0.8) rSpd -= v.accel * 1.75 * dt;
            else rSpd -= v.accel * 0.95 * dt;
          } else {
            rSpd *= Math.pow(0.62, dt);
          }
          if (handbrake) {
            rSpd *= Math.pow(0.08, dt);
            if (Math.abs(rSpd) > 6 && Math.random() < 0.55) {
              K.Physics.spawnDust(v.position.x, v.position.y + 0.25, v.position.z, 0xFACC15);
            }
          }
          const maxSpd = v.maxSpeed * boost;
          rSpd = Math.max(-maxSpd * 0.62, Math.min(maxSpd, rSpd));
          v.railSpeed = Math.abs(rSpd) < 0.04 && !gas && !brakeOrRev ? 0 : rSpd;

          if (K.Map && K.Map.positionExpressTrain && K.Map.railLoop) {
            K.Map.positionExpressTrain((v.railS || 0) + v.railSpeed * dt);
            const fx = Math.sin(v.rotationY), fz = Math.cos(v.rotationY);
            v.vel.set(fx * v.railSpeed, 0, fz * v.railSpeed);

            // Real Train Momentum: sweep obstructing cars cleanly off the border tracks!
            if (Math.abs(v.railSpeed) > 4.5) {
              const noseX = v.position.x + fx * (v.railSpeed >= 0 ? 7.6 : -7.6);
              const noseZ = v.position.z + fz * (v.railSpeed >= 0 ? 7.6 : -7.6);
              const sweepVehs = this.getActiveCityVehicles().concat(K.Traffic ? K.Traffic.vehicles : []).concat(K.PoliceSystem ? K.PoliceSystem.cruisers : []);
              for (let si = 0; si < sweepVehs.length; si++) {
                const ov = sweepVehs[si];
                if (ov === v || ov.isTrain) continue;
                const dx = ov.position.x - noseX, dz = ov.position.z - noseZ;
                const d = Math.hypot(dx, dz);
                if (d < 3.6 && Math.abs((ov.position.y || 0) - v.position.y) < 2.5) {
                  const nx = dx / (d || 1), nz = dz / (d || 1);
                  ov.vel.x += nx * 18 + fx * v.railSpeed * 0.6;
                  ov.vel.z += nz * 18 + fz * v.railSpeed * 0.6;
                  ov.vy = Math.max(ov.vy || 0, 5.5);
                  if (K.Physics && K.Physics.damageVehicle) K.Physics.damageVehicle(ov, 30, 'Struck by Border Express Train');
                  if (K.AudioFX) K.AudioFX.crash(0.95);
                }
              }
            }
          }

          this.position.copy(v.position);
          this.rotationY = v.railSpeed < -0.5 ? (v.rotationY + Math.PI) : v.rotationY;
          this.speed = Math.abs(v.railSpeed);
          this.isMoving = this.speed > 0.3;
          K.AudioFX.updateEngine(this.speed / v.maxSpeed, gas || brakeOrRev, boost > 1);
          return;
        }

        // Free Full Auto-Repair (Engine + Tires) at Imtiaz's Garage on Jayanti Dalal Rd (Ahmedabad only!)
        const needsImtiaz = v.flatTires || (typeof v.hp === 'number' && v.hp < 96);
        if (activeCity === 'ahmedabad' && needsImtiaz && Math.hypot(v.position.x + 206, v.position.z - 58) < 7.5) {
          K.Physics.repairVehicle(v);
          K.AudioFX.heal();
          K.UI.showToast("Imtiaz rebuilt your engine & patched tires for FREE!");
        }

        const wMode = K.Weather.getMode();
        const fwdX = Math.sin(v.rotationY), fwdZ = Math.cos(v.rotationY);
        const rightX = Math.cos(v.rotationY), rightZ = -Math.sin(v.rotationY);

        let fwdVel = v.vel.x * fwdX + v.vel.z * fwdZ;
        let latVel = v.vel.x * rightX + v.vel.z * rightZ;

        if (typeof v.hp !== 'number') v.hp = 100;
        const isF1Car = v.type === 'F1 Car';
        const isMaxDriver = !!(K.Superheroes && K.Superheroes.activeHeroId === 'max_verstappen');
        const dmgMult = v.hp <= 0 ? 0.16 : (v.hp <= 35 ? 0.72 : (v.hp <= 65 ? 0.90 : 1.0));
        const flatMult = (v.flatTires ? 0.52 : 1.0) * dmgMult;

        // Real 2026 Formula 1 350kW ERS Battery, Kinetic Braking Regen & Active Aero (Straight vs Corner Mode)!
        let effBoost = v.hp <= 0 ? 1.0 : boost;
        if (isF1Car) {
          if (typeof v.ersBattery !== 'number' || hasUnlimNitro) v.ersBattery = 100;
          const wantErs = boost > 1.05 && gas && (hasUnlimNitro || v.ersBattery > 1) && v.hp > 0;
          if (wantErs) {
            if (!hasUnlimNitro) v.ersBattery = Math.max(0, v.ersBattery - dt * (isMaxDriver ? 15.0 : 18.5));
            effBoost = hasUnlimNitro ? 1.32 : 1.26; // Straight Mode + 350kW MGU-K Override (~335+ km/h!)
          } else {
            effBoost = 1.0;
          }
          // 2026 FIA Active Aero: Straight Mode (X-Mode) opens BOTH front & rear flaps (-55% drag -> 345+ km/h!);
          // Corner Mode (Z-Mode) snaps flaps closed for massive cornering downforce!
          const straightAero = !brakeOrRev && !handbrake && (wantErs || (fwdVel > 34 && Math.abs(v.steerAngle || 0) < 0.13));
          v.f1AeroMode = straightAero ? 'STRAIGHT' : 'CORNER';
          if (straightAero && !wantErs && gas) effBoost = Math.max(effBoost, 1.10);
          v.f1Harvesting = false;
        }

        let braking = false;
        if (gas) {
          fwdVel += v.accel * effBoost * flatMult * dt;
        } else if (brakeOrRev) {
          if (fwdVel > 0.7) {
            // F1 Carbon-Ceramic Brakes stop ~2.5x sharper & harvest kinetic energy back into ERS battery!
            const brakePower = isF1Car ? 2.55 : 1.9;
            fwdVel -= v.accel * brakePower * wMode.brakeMult * dt;
            braking = true;
            if (isF1Car) {
              v.ersBattery = Math.min(100, (v.ersBattery || 0) + dt * (isMaxDriver ? 36 : 28));
              v.f1Harvesting = true;
            }
          } else {
            fwdVel -= v.accel * 0.62 * dmgMult * dt;
          }
        } else {
          fwdVel *= Math.pow(0.24, dt);
          if (isF1Car && fwdVel > 8) {
            v.ersBattery = Math.min(100, (v.ersBattery || 0) + dt * (isMaxDriver ? 14 : 10));
            v.f1Harvesting = true;
          }
        }

        if (handbrake) {
          fwdVel *= Math.pow(0.22, dt);
          braking = true;
        }

        const maxSpd = v._exploded ? 0 : (v.maxSpeed * effBoost * flatMult);
        fwdVel = v._exploded ? 0 : Math.max(-maxSpd * 0.4, Math.min(maxSpd, fwdVel));
        if (hasUnlimNitro && boostHeld && gas && fwdVel > 12 && Math.random() < 0.45 && K.Physics) {
          K.Physics.spawnDust(v.position.x - fwdX * 1.9, (v.position.y || 0) + 0.32, v.position.z - fwdZ * 1.9, 0x38BDF8);
        }

        // Surface-Aware Pacejka-Inspired Tire Traction (Asphalt vs Wet vs Stone vs Go-Kart Slicks!)
        const curG = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y) : { surface: 'ground' };
        const isF1 = v.type === 'F1 Car';
        const isKart = v.type === 'Go-Kart';
        const isExotic = v.type === 'Porsche 911' || v.type === 'Lamborghini' || v.type === 'Ferrari' || v.type === 'Bugatti' || v.type === 'McLaren';
        const isBuggy = v.type === 'Desert Buggy' || v.type === 'Luxury SUV' || v.type === 'Rolls-Royce';
        const isHeavy = v.type === 'AMTS Bus' || v.type === 'Mini Tempo';
        const onSand = curG.surface === 'sand';
        const onDubaiTarmac = curG.surface === 'dubai_tarmac';
        if (onSand && !isBuggy && Math.abs(fwdVel) > 6) {
          fwdVel *= Math.pow(0.86, dt);
        }
        if (onSand && Math.abs(fwdVel) > 3.5 && Math.random() < 0.45) {
          K.Physics.spawnDust(v.position.x - fwdX * 1.25, v.position.y + 0.24, v.position.z - fwdZ * 1.25, 0xE2B87A);
        }
        // True Speed-Squared (v^2) F1 Aerodynamic Downforce + Max Verstappen Apex Precision!
        const f1DownforceBonus = isF1
          ? -Math.min(0.14, (fwdVel * fwdVel) * 0.000042) * (v.f1AeroMode === 'CORNER' ? 1.15 : 0.65)
          : 0;
        const maxApexBonus = isMaxDriver ? -0.04 : 0;
        const surfGripMod = isF1 ? (-0.12 + f1DownforceBonus)
          : isKart ? -0.08
          : onDubaiTarmac ? -0.035
          : onSand ? (isBuggy ? 0.02 : 0.085)
          : (curG.surface === 'atal_bridge' || curG.surface === 'lower_promenade') ? 0.03 : 0;
        const slipRatio = Math.min(1, Math.abs(latVel) / Math.max(4.0, Math.abs(fwdVel) + 2.0));
        const baseGrip = handbrake ? 0.915 : (isF1 ? 0.66 : isExotic ? 0.71 : isHeavy ? 0.81 : 0.765);
        const lateralGrip = Math.max(0.48, Math.min(0.96, baseGrip + wMode.gripAdd + surfGripMod + maxApexBonus + slipRatio * 0.03));

        // Real 8-Speed Sequential F1 Gear Computation + Physical Active-Aero Wing Flap Actuation!
        if (isF1) {
          const absKmh = Math.abs(fwdVel) * 3.6;
          if (fwdVel < -0.5) v.f1Gear = 'R';
          else if (absKmh < 3) v.f1Gear = 'N';
          else if (absKmh < 65) v.f1Gear = 1;
          else if (absKmh < 105) v.f1Gear = 2;
          else if (absKmh < 145) v.f1Gear = 3;
          else if (absKmh < 185) v.f1Gear = 4;
          else if (absKmh < 225) v.f1Gear = 5;
          else if (absKmh < 265) v.f1Gear = 6;
          else if (absKmh < 300) v.f1Gear = 7;
          else v.f1Gear = 8;

          if (v.mesh && v.mesh.userData && v.mesh.userData.aeroFlaps) {
            const fl = v.mesh.userData.aeroFlaps;
            const tgtFront = v.f1AeroMode === 'STRAIGHT' ? 0.02 : -0.22;
            const tgtRear = v.f1AeroMode === 'STRAIGHT' ? 0.04 : -0.34;
            fl.front.rotation.x += (tgtFront - fl.front.rotation.x) * Math.min(1, dt * 14);
            fl.rear.rotation.x += (tgtRear - fl.rear.rotation.x) * Math.min(1, dt * 14);
          }
          if (v.mesh && v.mesh.userData) {
            const ud = v.mesh.userData;
            if (ud.rainLight) {
              const flashOn = v.f1Harvesting && Math.sin(performance.now() * 0.024) > 0;
              ud.rainLight.material.color.setHex((braking || flashOn) ? 0xFF2A2A : 0x5A0A0A);
            }
            // Rotate the 3D F1 cockpit steering wheel in sync with front wheel steer angle!
            if (ud.f1WheelPivot) {
              ud.f1WheelPivot.rotation.z = -(v.steerAngle || 0) * 1.35;
            }
            // Glowing hot carbon-ceramic brake discs under heavy F1 braking!
            if (ud.brakeGlowMat) {
              const hot = braking && Math.abs(fwdVel) > 12;
              v._brakeHeat = Math.max(0, Math.min(1, (v._brakeHeat || 0) + (hot ? dt * 3.8 : -dt * 1.4)));
              if (v._brakeHeat > 0.15) {
                const rC = Math.round(60 + v._brakeHeat * 195);
                const gC = Math.round(28 + v._brakeHeat * 92);
                const bC = Math.round(20 + v._brakeHeat * 10);
                ud.brakeGlowMat.color.setRGB(rC / 255, gC / 255, bC / 255);
              } else {
                ud.brakeGlowMat.color.setHex(0x262626);
              }
            }
            if (ud.ersSafetyLedMat) {
              ud.ersSafetyLedMat.color.setHex(v.f1Harvesting ? 0xFACC15 : (effBoost > 1.15 ? 0x38BDF8 : 0x30D158));
            }
          }
          // Authentic F1 underfloor titanium skid-block sparks above 215 km/h!
          if (Math.abs(fwdVel) > 59 && Math.random() < 0.42) {
            K.Physics.spawnDust(v.position.x - fwdX * 1.9 + (Math.random() - 0.5) * 0.5, (v.position.y || 0) + 0.16, v.position.z - fwdZ * 1.9 + (Math.random() - 0.5) * 0.5, Math.random() < 0.6 ? 0xFEF08A : 0xF97316);
          }
        }
        latVel *= Math.pow(lateralGrip, dt * 60);

        v.isDrifting = (handbrake || wMode.rainRate > 0.8) && Math.abs(fwdVel) > 7.5 && (left || right);
        if (v.isDrifting) {
          K.Physics.spawnDust(v.position.x - fwdX * 1.2, 0.2, v.position.z - fwdZ * 1.2, wMode.rainRate > 0 ? 0xBAE6FD : 0xCBD5E1);
          K.Map.scatterPigeons(v.position, 14);
        }
        if (v.flatTires && Math.abs(fwdVel) > 3 && Math.random() < 0.35) {
          K.Physics.spawnDust(v.position.x - fwdX * 1.1, (v.position.y || 0) + 0.18, v.position.z - fwdZ * 1.1, 0x27272A);
        }
        // Progressive Engine Smoke & Sparks based on Vehicle Health (Rear hatch on Rixas, Front hood on cars!)
        if (typeof v.hp === 'number' && v.hp <= 65) {
          const smokeChance = v.hp <= 0 ? 0.58 : (v.hp <= 35 ? 0.36 : 0.18);
          if (Math.random() < smokeChance) {
            const isRearEng = (v.type === 'Auto-Rickshaw' || v.type === 'KTR Turbo Rixa');
            const eSign = isRearEng ? -1.05 : (v.type === 'AMTS Bus' ? -2.4 : 1.25);
            const sx = v.position.x + fwdX * eSign + (Math.random() - 0.5) * 0.25;
            const sz = v.position.z + fwdZ * eSign + (Math.random() - 0.5) * 0.25;
            const sy = (v.position.y || 0) + (isRearEng ? 0.92 : 0.88);
            const col = v.hp <= 0
              ? (Math.random() < 0.32 ? 0xEF4444 : 0x18181B)
              : (v.hp <= 35 ? (Math.random() < 0.20 ? 0xF97316 : 0x27272A) : 0x94A3B8);
            K.Physics.spawnDust(sx, sy, sz, col);
          }
        }

        const wobble = v.flatTires && Math.abs(fwdVel) > 3 ? Math.sin(performance.now() * 0.015) * 0.14 : 0;
        const analogSteer = (touchInput && typeof touchInput.steerAnalog === 'number' && Math.abs(touchInput.steerAnalog) > 0.04) ? -touchInput.steerAnalog : 0;
        const rawSteerInput = Math.abs(analogSteer) > 0.04 ? analogSteer : (left - right);
        // Smooth speed-sensitive steering + gentle drift counter-steer assist so every car feels planted & fun!
        const speedSteerCap = isF1 ? (Math.abs(fwdVel) > 48 ? 0.34 : 0.56) : (Math.abs(fwdVel) > 36 ? 0.40 : 0.56);
        const counterAssist = (v.isDrifting && Math.abs(rawSteerInput) < 0.05) ? Math.max(-0.22, Math.min(0.22, -latVel * 0.035)) : 0;
        const targetSteer = rawSteerInput * speedSteerCap + counterAssist + wobble;
        const steerResp = isF1 ? 13.0 : (isExotic ? 11.2 : 9.5);
        v.steerAngle += (targetSteer - v.steerAngle) * Math.min(1, dt * steerResp);
        if (Math.abs(fwdVel) > 0.35) {
          const dir = fwdVel >= 0 ? 1 : -1;
          const lowSpdBoost = Math.min(1, Math.abs(fwdVel) / 4.5);
          const highSpdDamp = 1 - Math.min(0.32, Math.abs(fwdVel) / 65);
          const isRixaVeh = (v.type === 'Auto-Rickshaw' || v.type === 'KTR Turbo Rixa');
          const wbAgility = v.type === 'AMTS Bus' ? 0.76 : (v.type === 'KTR Turbo Rixa' ? 1.34 : v.type === 'F1 Car' ? 1.30 : v.type === 'Auto-Rickshaw' ? 1.28 : (v.type === 'Go-Kart' || v.type === 'Scooter' ? 1.22 : 1.0));
          const turnRate = (handbrake ? 2.65 : 2.15) * wbAgility * v.steerAngle * lowSpdBoost * highSpdDamp * dir;
          v.rotationY += turnRate * dt;
        }

        // Apply Off-Center Crash Yaw Spin (angVel) & Damping!
        if (v.angVel && Math.abs(v.angVel) > 0.01) {
          v.rotationY += v.angVel * dt;
          v.angVel *= Math.pow(0.06, dt);
        }

        const nFwdX = Math.sin(v.rotationY), nFwdZ = Math.cos(v.rotationY);
        const nRightX = Math.cos(v.rotationY), nRightZ = -Math.sin(v.rotationY);
        const prevFwdVel = v.prevFwdVel !== undefined ? v.prevFwdVel : fwdVel;
        const longAccel = Math.max(-28, Math.min(28, (fwdVel - prevFwdVel) / Math.max(0.01, dt)));
        v.prevFwdVel = fwdVel;

        // Real Spring-Damper Weight-Transfer Pitch (Rear Squat on Gas, Nose-Dive on Brakes!) & Centripetal Body Roll!
        const tgtDynPitch = Math.max(-0.085, Math.min(0.095, -longAccel * (v.type === 'AMTS Bus' ? 0.0042 : 0.0030)));
        const latG = v.steerAngle * Math.min(1.6, Math.abs(fwdVel) * 0.065) * (fwdVel >= 0 ? 1 : -1);
        const rollGain = (v.type === 'Superbike' || v.type === 'Scooter') ? -0.34 : (v.type === 'F1 Car' ? 0.022 : isExotic ? 0.048 : v.type === 'Auto-Rickshaw' ? 0.165 : v.type === 'AMTS Bus' ? 0.14 : v.type === 'KTR Turbo Rixa' ? 0.115 : 0.082);
        const tgtDynRoll = Math.max(-0.42, Math.min(0.42, latG * rollGain));

        v.pitchVel = (v.pitchVel || 0) + ((tgtDynPitch - (v.dynPitch || 0)) * 56 - (v.pitchVel || 0) * 9.5) * dt;
        v.dynPitch = (v.dynPitch || 0) + v.pitchVel * dt;
        v.rollVel = (v.rollVel || 0) + ((tgtDynRoll - (v.dynRoll || 0)) * 52 - (v.rollVel || 0) * 9.0) * dt;
        v.dynRoll = (v.dynRoll || 0) + v.rollVel * dt;

        v.vel.x = nFwdX * fwdVel + nRightX * latVel;
        v.vel.z = nFwdZ * fwdVel + nRightZ * latVel;

        v.position.x += v.vel.x * dt;
        v.position.z += v.vel.z * dt;

        v.rampCooldown = Math.max(0, (v.rampCooldown || 0) - dt);
        const curGroundY = (curG && typeof curG.y === 'number') ? curG.y : 0;
        if (v.rampCooldown <= 0 && Math.abs(v.position.y - curGroundY) < 0.42 && fwdVel > 6.5) {
          for (let r = 0; r < K.Physics.stuntRamps.length; r++) {
            const rp = K.Physics.stuntRamps[r];
            if (Math.hypot(v.position.x - rp.x, v.position.z - rp.z) < rp.radius) {
              if (rp.dirX !== undefined && (nFwdX * rp.dirX + nFwdZ * rp.dirZ) < 0.45) continue;
              v.vy = rp.launchVy;
              v.pitchVel = -3.6; // Realistic nose-up ramp launch pitch!
              v.position.y = Math.max(v.position.y, curGroundY + 0.08);
              v.rampCooldown = 0.55;
              break;
            }
          }
        }
        // 4-Corner Independent Wheel Ground-Height Sampling (FL, FR, RL, RR) for True Bridge/Ramp/Curb Pitch & Roll!
        const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(v.position.x, v.position.z, v.position.y) : { y: 0, slopeX: 0, slopeZ: 0, surface: 'ground' };
        const halfWB = v.type === 'AMTS Bus' ? 2.1 : (v.type === 'Scooter' || v.type === 'Go-Kart' ? 0.65 : 1.32);
        const halfTR = v.type === 'Scooter' || v.type === 'Superbike' ? 0.25 : 0.88;
        let slopeFwd = gInfo.slopeX * nFwdX + gInfo.slopeZ * nFwdZ;
        let slopeRight = gInfo.slopeX * nRightX + gInfo.slopeZ * nRightZ;
        if (K.Riverfront && !v.isFloating) {
          if (v.type === 'Auto-Rickshaw' || v.type === 'KTR Turbo Rixa') {
            // Authentic 3-Wheeler Delta-Triangle Ground Sampling (1 Single Front Wheel + 2 Rear Axle Wheels!)
            const yF  = K.Riverfront.getGroundInfo(v.position.x + nFwdX * 1.12, v.position.z + nFwdZ * 1.12, v.position.y + 0.5).y;
            const yRL = K.Riverfront.getGroundInfo(v.position.x - nFwdX * 0.84 - nRightX * 0.68, v.position.z - nFwdZ * 0.84 - nRightZ * 0.68, v.position.y + 0.5).y;
            const yRR = K.Riverfront.getGroundInfo(v.position.x - nFwdX * 0.84 + nRightX * 0.68, v.position.z - nFwdZ * 0.84 + nRightZ * 0.68, v.position.y + 0.5).y;
            const yRearMid = (yRL + yRR) * 0.5;
            if (Math.abs(yF - yRearMid) < 2.2) {
              slopeFwd = (yF - yRearMid) / 1.96;
              slopeRight = (yRR - yRL) / 1.36;
            }
          } else {
            const yFL = K.Riverfront.getGroundInfo(v.position.x + nFwdX * halfWB - nRightX * halfTR, v.position.z + nFwdZ * halfWB - nRightZ * halfTR, v.position.y + 0.5).y;
            const yFR = K.Riverfront.getGroundInfo(v.position.x + nFwdX * halfWB + nRightX * halfTR, v.position.z + nFwdZ * halfWB + nRightZ * halfTR, v.position.y + 0.5).y;
            const yRL = K.Riverfront.getGroundInfo(v.position.x - nFwdX * halfWB - nRightX * halfTR, v.position.z - nFwdZ * halfWB - nRightZ * halfTR, v.position.y + 0.5).y;
            const yRR = K.Riverfront.getGroundInfo(v.position.x - nFwdX * halfWB + nRightX * halfTR, v.position.z - nFwdZ * halfWB + nRightZ * halfTR, v.position.y + 0.5).y;
            if (Math.abs((yFL + yFR) - (yRL + yRR)) < 3.5) {
              slopeFwd = ((yFL + yFR) * 0.5 - (yRL + yRR) * 0.5) / (halfWB * 2);
              slopeRight = ((yFR + yRR) * 0.5 - (yFL + yRL) * 0.5) / (halfTR * 2);
            }
          }
        }

        if (!v.isFloating) {
          if (v.position.y > gInfo.y + 0.22 || v.vy > 0.5) {
            v.airTime = (v.airTime || 0) + dt;
            v.vy -= 24 * dt;
            v.position.y += v.vy * dt;
            if (v.position.y <= gInfo.y) {
              v.position.y = gInfo.y;
              if (v.vy < -4.2) {
                v.suspVel = Math.max(-5.5, v.vy * 0.42);
                v.pitchVel = (v.pitchVel || 0) + Math.min(2.6, Math.abs(v.vy) * 0.16);
                if (K.AudioFX && Math.abs(v.vy) > 7.5) K.AudioFX.crash(Math.min(0.75, Math.abs(v.vy) / 22));
                if (K.Physics) K.Physics.spawnDust(v.position.x, gInfo.y + 0.16, v.position.z, 0xD6C39A);
                K.Physics.triggerShake(Math.min(0.55, Math.abs(v.vy) * 0.055));
                if (K.UI && K.UI.haptic) K.UI.haptic(24);
              }
              if ((v.airTime || 0) >= 0.48 && K.UI && K.UI.triggerStuntBonus) {
                const bonus = Math.min(250, Math.round(65 + v.airTime * 110));
                K.UI.triggerStuntBonus('BIG AIR STUNT', bonus, `${v.airTime.toFixed(1)}s Airtime`);
              }
              v.airTime = 0;
              v.vy = 0;
            }
          } else {
            v.airTime = 0;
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

        if (Math.abs(v.position.y) < 0.6) for (let b = 0; b < K.Physics.speedBreakers.length; b++) {
          const sb = K.Physics.speedBreakers[b];
          if (Math.hypot(v.position.x - sb.x, v.position.z - sb.z) < sb.radius && Math.abs(fwdVel) > 4) {
            v.suspVel = Math.min(3.2, Math.abs(fwdVel) * 0.14);
          }
        }
        v.suspVel += (-95 * v.suspY - 12 * v.suspVel) * dt;
        v.suspY = Math.max(-0.14, Math.min(0.22, v.suspY + v.suspVel * dt));

        const wRad = (v.type === 'Scooter') ? 0.26 : (v.type === 'Auto-Rickshaw' || v.type === 'KTR Turbo Rixa' || v.type === 'Go-Kart') ? 0.28 : (v.type === 'Superbike') ? 0.32 : (v.type === 'AMTS Bus' || v.type === 'Desert Buggy') ? 0.44 : 0.34;
        v.wheels.forEach((w) => (w.rotation.x += (fwdVel * dt) / wRad));
        const forkAngle = v.steerAngle * ((v.type === 'Auto-Rickshaw' || v.type === 'KTR Turbo Rixa') ? 0.82 : 0.65);
        v.frontWheelPivots.forEach((p) => (p.rotation.y = forkAngle));
        if (v.mesh && v.mesh.userData) {
          const ud = v.mesh.userData;
          if (ud.handlebarPivot) ud.handlebarPivot.rotation.y = forkAngle * 0.92;
          if (ud.charmPivot) {
            const tgtCharm = Math.max(-0.55, Math.min(0.55, -latG * 0.34));
            v.charmSwing = (v.charmSwing || 0) + (tgtCharm - (v.charmSwing || 0)) * Math.min(1, dt * 8);
            ud.charmPivot.rotation.z = v.charmSwing + Math.sin(performance.now() * 0.004) * 0.04;
          }
        }
        if ((v.type === 'KTR Turbo Rixa' || v.type === 'F1 Car') && boost > 1.05 && gas && Math.random() < 0.6) {
          K.Physics.spawnDust(v.position.x - nFwdX * (v.type === 'F1 Car' ? 2.25 : 1.45), v.position.y + 0.26, v.position.z - nFwdZ * (v.type === 'F1 Car' ? 2.25 : 1.45), v.type === 'F1 Car' ? 0xFACC15 : 0x38BDF8);
        }
        // Brightening Red Brake Lights on Deceleration + Blinking Amber Turn Signals on Steering!
        const decelNow = braking || (longAccel < -3.2 && fwdVel > 1.5);
        v.brakeLights.forEach((bl) => bl.material.color.setHex(decelNow ? 0xFF2A2A : 0x7F1D1D));
        if (v.mesh && v.mesh.userData) {
          const udSig = v.mesh.userData;
          const sigBlink = Math.floor(performance.now() / 280) % 2 === 0;
          const sigLeft = sigBlink && v.steerAngle > 0.14;
          const sigRight = sigBlink && v.steerAngle < -0.14;
          if (udSig.turnSignalsL) udSig.turnSignalsL.forEach((s) => s.material.color.setHex(sigLeft ? 0xF59E0B : 0x78350F));
          if (udSig.turnSignalsR) udSig.turnSignalsR.forEach((s) => s.material.color.setHex(sigRight ? 0xF59E0B : 0x78350F));
        }

        this.position.set(v.position.x, v.position.y, v.position.z);
        this.rotationY = v.rotationY;
        this.speed = Math.hypot(v.vel.x, v.vel.z);
        this.isMoving = this.speed > 0.4;

        // Top-Rated Arcade Stunt, Drift & Near-Miss Combo Engine!
        if (v.isDrifting && Math.abs(latVel) > 2.2) {
          v.driftSec = (v.driftSec || 0) + dt;
        } else if ((v.driftSec || 0) >= 0.72) {
          const dBonus = Math.min(180, Math.round(25 + v.driftSec * 42));
          if (K.UI && K.UI.triggerStuntBonus) K.UI.triggerStuntBonus('CLEAN DRIFT', dBonus, `${v.driftSec.toFixed(1)}s Slide`);
          v.driftSec = 0;
        } else {
          v.driftSec = Math.max(0, (v.driftSec || 0) - dt * 2.5);
        }
        v.nearMissCd = Math.max(0, (v.nearMissCd || 0) - dt);
        if (this.speed > 17.5 && v.nearMissCd <= 0 && K.Traffic && K.Traffic.vehicles) {
          const tList = K.Traffic.vehicles;
          for (let ti = 0; ti < tList.length; ti++) {
            const tv = tList[ti];
            const d = Math.hypot(v.position.x - tv.position.x, v.position.z - tv.position.z);
            if (d > 2.0 && d < 3.45 && Math.abs((v.position.y || 0) - (tv.position.y || 0)) < 1.5) {
              v.nearMissCd = 2.4;
              if (K.UI && K.UI.triggerStuntBonus) K.UI.triggerStuntBonus('NEAR MISS', 30, `${Math.round(this.speed * 3.6)} km/h`);
              break;
            }
          }
        }

        // Live Engine RPM Synthesizer & Tire Drift Screech Update!
        const isReversing = fwdVel < -0.5;
        K.AudioFX.updateEngine(this.speed / v.maxSpeed, gas || brakeOrRev, boost > 1, isReversing, braking);
        if (K.AudioFX.setDriftScreech) {
          const screechAmt = (v.isDrifting && Math.abs(latVel) > 2.0 && !v.isFloating)
            ? Math.min(1.0, (Math.abs(latVel) - 1.8) * 0.18)
            : 0;
          K.AudioFX.setDriftScreech(screechAmt);
        }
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

      const wantSprint = !!(keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.sprintToggle || touchInput.joyMag > 0.92);
      const hero = K.Superheroes ? K.Superheroes.getActiveHero() : null;
      const flying = !!(K.Superheroes && K.Superheroes.isFlying);
      const infStamina = !!(flying || (K.Cheats && K.Cheats.godMode) || (K.Gameplay && K.Gameplay.hasUnlimitedNitro && K.Gameplay.hasUnlimitedNitro()));
      let sprinting = wantSprint;
      if (K.Combat && typeof K.Combat.stamina === 'number') {
        if (infStamina) {
          K.Combat.stamina = Math.min(100, K.Combat.stamina + dt * 45);
          K.Combat.staminaExhausted = false;
        } else {
          const movingHard = mag > 0.15 && (wantSprint || this.isSwimming);
          if (K.Combat.staminaExhausted && K.Combat.stamina < 24) sprinting = false;
          if (sprinting && movingHard) {
            const drainRate = hero ? 10.5 : (this.isSwimming ? 15.0 : 18.5);
            K.Combat.stamina = Math.max(0, K.Combat.stamina - dt * drainRate);
            if (K.Combat.stamina <= 0.5) { K.Combat.staminaExhausted = true; sprinting = false; }
          } else {
            const regenRate = mag < 0.1 ? 26.0 : 14.5;
            K.Combat.stamina = Math.min(100, K.Combat.stamina + dt * regenRate);
            if (K.Combat.stamina >= 25) K.Combat.staminaExhausted = false;
          }
        }
      }
      const spdMult = (hero ? hero.speedMult : 1.0) * (K.Anime ? K.Anime.getSpeedBonus(hero) : 1.0);
      const staggerMult = (this.staggerTimer > 0 && !flying) ? 0.52 : 1.0;
      const inAirOrSwim = flying || this.isSwimming || !!(K.Aviation && K.Aviation.skydiving);
      const gunWeight = (inAirOrSwim || !K.Weapons) ? 1.0 : K.Weapons.getCarrySpeedMult();
      const baseSpd = (flying ? 18.5 : (sprinting ? 5.9 : 3.5)) * gunWeight;
      const slopePace = flying ? 1.0 : Math.max(0.76, Math.min(1.14, 1.0 - (this.groundSlope || 0) * 0.65));
      const targetSpd = baseSpd * spdMult * slopePace * staggerMult * mag;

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
      if (wasSwimming !== this.isSwimming) {
        if (this.isSwimming && K.UI && K.UI.touchInput) K.UI.touchInput.fire = false;
        if (K.Weapons) { K.Weapons.syncHeldMeshes(); K.Weapons.syncHUD(); }
      }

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
      const activeCity = K.World ? K.World.activeCity : 'ahmedabad';
      const refP = (K.Combat && K.Combat.droneActive) ? K.Combat.dronePos : this.position;
      const vehCullSq = Math.pow((K.Perf ? K.Perf.getProfile().lodDist : 92) * 1.85, 2);
      for (let i = 0; i < this.vehicles.length; i++) {
        const v = this.vehicles[i];
        if ((v.city || 'ahmedabad') !== activeCity || v.isHelicopter) continue;
        // Zero-removal distance visibility culling for far parked rides!
        if (v !== this.currentVehicle && !v.isTrain && !v.isCruise) {
          const dxV = v.position.x - refP.x, dzV = v.position.z - refP.z;
          const vis = (dxV * dxV + dzV * dzV) <= vehCullSq;
          v.mesh.visible = vis;
          if (!vis) continue;
        } else {
          v.mesh.visible = true;
        }
        if (v.isWatercraft) {
          v.mesh.position.set(v.position.x, v.position.y, v.position.z);
          v.mesh.rotation.set(v.pitch || 0, v.rotationY, v.roll || 0, 'YXZ');
          if (v.lightBeams) v.lightBeams.forEach((b) => (b.visible = isNight && v.lightsOn));
          continue;
        }
        const fwdX = Math.sin(v.rotationY), fwdZ = Math.cos(v.rotationY);
        const fwdVel = v.vel.x * fwdX + v.vel.z * fwdZ;
        const leanFactor = v.type === 'Superbike' ? 0.36 : 0.08;
        const idleVib = (v === this.currentVehicle && v.mesh && v.mesh.userData && v.mesh.userData.isRixa)
          ? Math.sin(t * 42) * (this.speed < 2 ? 0.0055 : 0.0018) : 0;
        v.mesh.position.set(v.position.x, v.position.y + v.suspY + idleVib, v.position.z);
        const basePitch = v.isFloating ? (v.floodPitch || 0) : ((v.terrainPitch || 0) + (v.dynPitch || 0) + (v.position.y > 0.45 ? Math.max(-0.24, Math.min(0.24, -(v.vy || 0) * 0.025)) : 0));
        const baseRoll = v.isFloating ? (v.floodRoll || 0) : ((v.terrainRoll || 0) + (v.dynRoll || 0));
        v.mesh.rotation.set(basePitch, v.rotationY, baseRoll, 'YXZ');
        if (v.mesh && v.mesh.userData && v.mesh.userData.wiperPivot) {
          const wet = K.Weather && K.Weather.isWet();
          v.mesh.userData.wiperPivot.rotation.z = wet ? Math.sin(t * (K.Weather.modeIndex === 2 ? 7.5 : 4.8)) * 0.72 : -0.58;
        }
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
      if (K.Aviation && K.Aviation.skydiving) {
        if (K.Aviation.parachuteOpen) {
          this.rig.body.rotation.set(0.14, 0, Math.sin(t * 2.4) * 0.04);
          this.rig.leftArm.shoulder.rotation.set(-2.7, 0, 0.25);
          this.rig.rightArm.shoulder.rotation.set(-2.7, 0, -0.25);
          this.rig.leftLeg.hip.rotation.x = -0.35;
          this.rig.rightLeg.hip.rotation.x = -0.25;
          this.rig.leftLeg.knee.rotation.x = 0.45;
          this.rig.rightLeg.knee.rotation.x = 0.45;
        } else {
          this.rig.body.rotation.set(1.22, 0, Math.sin(t * 8) * 0.08);
          this.rig.leftArm.shoulder.rotation.set(-0.6, 0, 0.95);
          this.rig.rightArm.shoulder.rotation.set(-0.6, 0, -0.95);
          this.rig.leftLeg.hip.rotation.x = 0.25;
          this.rig.rightLeg.hip.rotation.x = 0.25;
        }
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

      const gunOut = !!(K.Weapons && K.Weapons.isGunEquipped());
      applyRealisticGait(this.rig, this.walkCycle, this.speed, t, {
        blend: this.gaitBlend,
        turnRate: this.turnRate,
        slope: this.groundSlope,
        landingSquash: this.landingSquash,
        grounded: this.isGrounded,
        vy: this.vy,
        skipRightArm: this.punchCooldown > 0 || gunOut
      });
      if (gunOut && this.rig && this.rig.rightArm) {
        const kick = K.Weapons ? (K.Weapons.recoilAnim || 0) : 0;
        const elev = K.Weapons ? (K.Weapons.aimPitchAngle || 0) : 0;
        this.rig.rightArm.shoulder.rotation.x = Math.max(-2.65, Math.min(-0.45, -1.48 - elev - kick));
        this.rig.rightArm.shoulder.rotation.z = 0.06;
        this.rig.rightArm.elbow.rotation.x = -0.14;
      }
    }
  };

  /* =====================================================================
     16 NAMED KALUPUR LOCALS + 26 AMBIENT PEDESTRIANS (42 TOTAL)
     ===================================================================== */
  const NPC_LIST_DATA = [
    {
      id: 'raju', name: 'Raju Kaka', role: 'Chai & Maskabun Stall', area: 'Kalupur Tower',
      x: -13, z: -59, skin: '#b57445', shirt: '#E29B47', pants: '#1E293B',
      greeting: 'Kem cho bhai! Kalupur Tower ni garma-garam adrak chai ane maskabun ready che. Aaje saanje mast mosam che ne?',
      ambientLines: ['Garma-garam chai!', 'Kalupur ni asli maja!', 'Maskabun fresh che bhai!'],
      choices: [
        { text: 'Ek cutting adrak chai aur maskabun laga do!', pts: 60, reply: 'Done bhai! Ab se tum hamare Kalupur ke VIP guest ho.' },
        { text: 'Kalupur Tower ke paas aapki chai sabse best hai!', pts: 45, reply: 'Shukriya dost! Roz aate rehna.' },
        { text: 'Bas chakkar lagane aaya tha.', pts: 20, reply: 'Koi nahi, jab mann kare aa jana!' }
      ]
    },
    {
      id: 'priyankaben', name: 'Priyankaben', role: 'Temple Heritage Guide', area: 'Swaminarayan Mandir',
      x: -144, z: -64, skin: '#d99b66', shirt: '#D95D39', pants: '#7C2D12',
      greeting: 'Jai Swaminarayan! 1822 mein bane is mandir ki lakdi ki nakshikaam dekhi aapne? Subah ke time yahan bahut sukoon milta hai.',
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
      ctx.fillStyle = 'rgba(14, 15, 19, 0.85)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(12, 8, 232, 40, 12); else ctx.rect(12, 8, 232, 40); ctx.fill();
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

    panicNearby(origin, radius = 16, isBrandish = false) {
      if (K.Crowds) K.Crowds.panicNearby(origin, radius, isBrandish);
      if (K.MFClinic && K.MFClinic.alertThreat) K.MFClinic.alertThreat(origin, !isBrandish, isBrandish);
      this.list.concat(this.ambientList).forEach((hum) => {
        if (hum.isDead || hum._inAmbulance || hum._inClinicBed) return;
        if (hum.pos.distanceTo(origin) < radius && hum.knockdownTimer <= 0) {
          const wasCalm = (hum.panicTimer || 0) <= 0.2;
          hum.panicTimer = Math.max(hum.panicTimer || 0, isBrandish ? 6.0 : 7.5);
          if (wasCalm && hum.name && Math.random() < (isBrandish ? 0.45 : 0.65)) {
            this.say(hum, isBrandish ? 'AREY BANDUK!! BHAGO!' : 'GOLI CHALI! BACHAO!', 3.0);
          }
        }
      });
    },

    say(npc, text, duration = 3.8) {
      if (!npc || npc.isDead || npc._inAmbulance || npc._inClinicBed) return;
      if (npc.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(npc.speechSprite); else npc.rig.root.remove(npc.speechSprite);
        npc.speechSprite = null;
      }
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: npc.name || 'KALUPUR LOCAL',
        bg: '#FFF7E4',
        accent: npc.isFriend ? '#30D158' : '#E85D04'
      });
      sp.scale.set(3.45, 0.96, 1);
      sp.position.set(0, 2.62, 0);
      npc.rig.root.add(sp);
      npc.speechSprite = sp;
      npc.speechTimer = duration;
    },

    findNearest(pPos, maxDist = 4.6) {
      if (K.World && K.World.isDubai()) return null;
      let best = null, dMin = maxDist;
      for (let i = 0; i < this.list.length; i++) {
        const n = this.list[i];
        if (n.isDead || n._inAmbulance || n._inClinicBed || n.knockdownTimer > 0) continue;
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
      const homeRoot = (K.World && K.World.ahmedabadRoot) ? K.World.ahmedabadRoot : this.scene;
      if (idx !== -1) {
        this.hangoutIds.splice(idx, 1);
        if (npc.inVehicle) { npc.inVehicle = false; homeRoot.add(npc.rig.root); npc.rig.setSeated(false); }
        if (!npc.isDead && !npc._inAmbulance && !npc._inClinicBed) {
          npc.pos.copy(npc.homePos); npc.rig.root.position.copy(npc.homePos);
        }
        return { action: 'removed', npc };
      }
      if (npc.isDead || npc._inAmbulance || npc._inClinicBed) {
        if (K.UI) K.UI.showToast(`${npc.name} is injured / at FM / MF Hospital right now!`);
        return { action: 'unavailable', npc };
      }
      if (this.hangoutIds.length >= 2) {
        const oldNpc = this.list.find((n) => n.id === this.hangoutIds.shift());
        if (oldNpc) {
          if (oldNpc.inVehicle) { oldNpc.inVehicle = false; homeRoot.add(oldNpc.rig.root); oldNpc.rig.setSeated(false); }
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

    // Realistic Mortality System: Killed people stay down (NEVER resurrect right in front of you!)
    applyDamage(hum, dmg, dirX, dirZ, force = 8.0, vy = 4.2, tumble = 9.5, opts = {}) {
      if (!hum || hum.isDead) return false;
      if (typeof hum.hp !== 'number') hum.hp = 100;
      hum.hp = Math.max(0, hum.hp - dmg);
      const killed = hum.hp <= 0 || !!opts.lethal;
      hum.vel.set(dirX * force, 0, dirZ * force);
      hum.vy = vy;
      hum.tumbleSpeed = (Math.random() > 0.5 ? 1 : -1) * tumble;
      if (K.Physics) K.Physics.spawnBloodSplatter(hum.pos.x, hum.pos.y || 0, hum.pos.z, dirX * force, dirZ * force);

      if (killed) {
        hum.hp = 0;
        hum.isDead = true;
        if (hum.id && this.hangoutIds) {
          const hi = this.hangoutIds.indexOf(hum.id);
          if (hi !== -1) this.hangoutIds.splice(hi, 1);
        }
        hum.knockdownTimer = 2.4;
        hum.deadTimer = 18.0;
        if (hum.speechSprite) {
          if (K.Perf) K.Perf.disposeObject(hum.speechSprite); else if (hum.rig && hum.rig.root) hum.rig.root.remove(hum.speechSprite);
          hum.speechSprite = null; hum.speechTimer = 0;
        }
        if (opts.cash && K.Physics) {
          K.Physics.spawnCashDrop(hum.pos.x + dirX * 0.55, hum.pos.z + dirZ * 0.55, opts.cash);
        }
      } else {
        hum.knockdownTimer = Math.max(hum.knockdownTimer || 0, 3.6);
        hum.panicTimer = 8.0;
        if (opts.cash && K.Physics) {
          K.Physics.spawnCashDrop(hum.pos.x + dirX * 0.55, hum.pos.z + dirZ * 0.55, Math.round(opts.cash * 0.6));
        }
      }
      return killed;
    },

    // Cleanly replace a dead citizen with a fresh pedestrian out of player sight (never resurrecting in place!)
    respawnDeadReplacement(hum) {
      hum.isDead = false;
      hum.hp = 100;
      hum.deadTimer = 0;
      hum.knockdownTimer = 0;
      hum.vel.set(0, 0, 0);
      hum.vy = 0;
      hum.tumbleSpeed = 0;
      hum.rig.body.rotation.set(0, 0, 0);
      hum.rig.setSeated(false);
      hum.rig.root.visible = true;
      if (hum.homePos) {
        hum.pos.copy(hum.homePos);
      } else if (hum.hub) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.max(4, (hum.hub.r || 12) * 0.85);
        hum.pos.set(hum.hub.cx + Math.cos(a) * r, 0.125, hum.hub.cz + Math.sin(a) * r);
      } else if (hum.pA) {
        hum.pos.copy(hum.pA);
        hum.toB = true;
      } else if (hum.isShopper) {
        hum.pos.set(-46, 0.125, -76);
        hum.state = 'leave';
        hum.exitStreet = new THREE.Vector3(-64, 0.125, -75);
      }
      const gInf = K.Riverfront ? K.Riverfront.getGroundInfo(hum.pos.x, hum.pos.z, 1.0) : { y: 0.125 };
      hum.pos.y = gInf.y;
      hum.rig.root.position.copy(hum.pos);
    },

    stepKnockdown(hum, dt) {
      if (hum._inAmbulance || hum._inClinicBed) return;
      hum.vy -= 22 * dt;
      hum.pos.x += hum.vel.x * dt; hum.pos.z += hum.vel.z * dt; hum.pos.y += hum.vy * dt;
      // Realistic Indoor/Outdoor Wall & Furniture Collision for Knocked-Down / Shot Ragdolls!
      if (K.Physics && K.Physics.resolveCircleWorld) {
        K.Physics.resolveCircleWorld(hum.pos, hum.r || 0.36, hum.vel, hum.pos.y || 0, false);
      }
      const kdGround = K.Riverfront ? K.Riverfront.getGroundInfo(hum.pos.x, hum.pos.z, hum.pos.y + 0.5).y : 0;
      const kdFloor = kdGround + 0.16;
      if (hum.pos.y <= kdFloor) {
        hum.pos.y = kdFloor;
        if (hum.vy < -2.4) {
          hum.vy = -hum.vy * 0.30;
          K.Physics.spawnDust(hum.pos.x, kdFloor, hum.pos.z, 0xA8A29E);
        } else {
          hum.vy = 0;
        }
        hum.vel.multiplyScalar(Math.pow(0.03, dt));
      } else {
        hum.vel.multiplyScalar(Math.pow(0.55, dt));
      }

      // Hold injured/unconscious victim stable while an Emergency Ambulance is en route!
      if (hum._ambClaimed && !hum.isDead) {
        hum.knockdownTimer = Math.max(hum.knockdownTimer || 0, 8.0);
      }
      if (hum.isDead) {
        hum.knockdownTimer = Math.max(0, (hum.knockdownTimer || 0) - dt);
        const speedNow = Math.hypot(hum.vel.x, hum.vel.z);
        const settleFlail = speedNow > 0.6 ? Math.sin(hum.knockdownTimer * 10) * Math.min(0.6, speedNow * 0.15) : 0;
        hum.rig.body.rotation.x = Math.PI / 2;
        hum.rig.body.rotation.z += hum.tumbleSpeed * dt;
        hum.tumbleSpeed *= Math.pow(0.06, dt);
        hum.rig.leftArm.shoulder.rotation.set(-1.35 + settleFlail, 0, 0.85);
        hum.rig.rightArm.shoulder.rotation.set(-1.05 - settleFlail, 0, -0.78);
        hum.rig.leftLeg.hip.rotation.x = 0.12;
        hum.rig.rightLeg.hip.rotation.x = -0.18;
        hum.rig.leftLeg.knee.rotation.x = 0.25;
        hum.rig.rightLeg.knee.rotation.x = 0.18;

        hum.deadTimer = (hum.deadTimer !== undefined ? hum.deadTimer : 18.0) - dt;
        const dPlayer = K.Player ? Math.hypot(K.Player.position.x - hum.pos.x, K.Player.position.z - hum.pos.z) : 99;
        if (!hum._ambClaimed && ((hum.deadTimer <= 0 && dPlayer > 28) || hum.deadTimer < -20)) {
          this.respawnDeadReplacement(hum);
        }
        return;
      }

      hum.knockdownTimer -= dt;
      const flail = Math.sin(hum.knockdownTimer * 12) * Math.min(1, Math.hypot(hum.vel.x, hum.vel.z) * 0.25 + (hum.pos.y > kdFloor + 0.1 ? 0.8 : 0));
      hum.rig.leftArm.shoulder.rotation.set(-1.3 + flail * 0.8, 0, 0.75);
      hum.rig.rightArm.shoulder.rotation.set(-1.1 - flail * 0.8, 0, -0.75);
      hum.rig.leftLeg.hip.rotation.x = 0.25 + flail * 0.45;
      hum.rig.rightLeg.hip.rotation.x = -0.15 - flail * 0.45;
      hum.rig.leftLeg.knee.rotation.x = 0.45;
      hum.rig.rightLeg.knee.rotation.x = 0.35;

      if (hum.knockdownTimer < 0.75) {
        const upFrac = Math.max(0, hum.knockdownTimer / 0.75);
        hum.rig.body.rotation.x = (Math.PI / 2) * upFrac;
        hum.rig.body.rotation.z *= upFrac;
      } else {
        hum.rig.body.rotation.x = Math.PI / 2;
        hum.rig.body.rotation.z += hum.tumbleSpeed * dt;
        hum.tumbleSpeed *= Math.pow(0.12, dt);
      }
      if (hum.knockdownTimer <= 0) {
        hum.pos.y = kdGround;
        hum.rig.body.rotation.set(0, 0, 0);
        hum.rig.setSeated(false);
        hum.panicTimer = Math.max(hum.panicTimer || 0, 6.0);
      }
    },

    update(dt, t, player) {
      const refP = (K.Combat && K.Combat.droneActive) ? K.Combat.dronePos : player.position;
      const npcCullSq = Math.pow((K.Perf ? K.Perf.getProfile().lodDist : 92) * 1.35, 2);
      for (let i = 0; i < this.list.length; i++) {
        const npc = this.list[i];
        const homeRoot = (K.World && K.World.ahmedabadRoot) ? K.World.ahmedabadRoot : this.scene;
        if (npc.speechTimer > 0) {
          npc.speechTimer -= dt;
          if (npc.speechTimer <= 0 && npc.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(npc.speechSprite); else npc.rig.root.remove(npc.speechSprite);
            npc.speechSprite = null;
          }
        }
        if (npc._inAmbulance || npc._inClinicBed) continue;
        if (npc.isDead || npc.knockdownTimer > 0) {
          if (npc.inVehicle) { npc.inVehicle = false; homeRoot.add(npc.rig.root); npc.rig.setSeated(false); }
          this.stepKnockdown(npc, dt);
          continue;
        }
        const hangIdx = this.hangoutIds.indexOf(npc.id);
        if (hangIdx === -1 && !npc.inVehicle) {
          const dSqN = (npc.pos.x - refP.x) ** 2 + (npc.pos.z - refP.z) ** 2;
          const vis = dSqN <= npcCullSq;
          npc.rig.root.visible = vis;
          if (!vis) continue;
          if (npc.rig.setDetailLOD) npc.rig.setDetailLOD(dSqN < 484);
        } else {
          npc.rig.root.visible = true;
          if (npc.rig.setDetailLOD) npc.rig.setDetailLOD(true);
        }
        if (hangIdx !== -1 && player.currentVehicle) {
          const v = player.currentVehicle;
          const seat = v.friendSeats[hangIdx] || v.friendSeats[0];
          if (!npc.inVehicle) { npc.inVehicle = true; v.mesh.add(npc.rig.root); npc.rig.setSeated(true); }
          npc.rig.root.position.copy(seat); npc.rig.root.rotation.set(0, 0, 0); npc.pos.copy(v.position);
          continue;
        } else if (npc.inVehicle) {
          npc.inVehicle = false; homeRoot.add(npc.rig.root); npc.rig.setSeated(false);
          const ex = player.position.x + (hangIdx === 0 ? -1.4 : 1.4), ez = player.position.z - 1.2;
          const eg = K.Riverfront ? K.Riverfront.getGroundInfo(ex, ez, (player.position.y || 0) + 0.5) : { y: 0.125 };
          npc.pos.set(ex, eg.y, ez);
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
        if (amb._inAmbulance || amb._inClinicBed) continue;
        if (amb.isDead || amb.knockdownTimer > 0) { amb.rig.root.visible = true; this.stepKnockdown(amb, dt); continue; }
        const dSqA = (amb.pos.x - refP.x) ** 2 + (amb.pos.z - refP.z) ** 2;
        const visA = dSqA <= npcCullSq;
        amb.rig.root.visible = visA;
        if (!visA) continue;
        if (amb.rig.setDetailLOD) amb.rig.setDetailLOD(dSqA < 484);
        if (amb.panicTimer > 0) amb.panicTimer -= dt;
        const goal = amb.toB ? amb.pB : amb.pA;
        const dx = goal.x - amb.pos.x, dz = goal.z - amb.pos.z, d = Math.hypot(dx, dz);
        if (d < 0.8) amb.toB = !amb.toB;
        else {
          const spd = amb.panicTimer > 0 ? 4.2 : 1.75;
          amb.pos.x += (dx / d) * spd * dt; amb.pos.z += (dz / d) * spd * dt;
          amb.rig.root.rotation.y = Math.atan2(dx, dz);
          amb.walkCycle += dt * (amb.panicTimer > 0 ? 9.8 : 4.6);
          if (!K.Perf || K.Perf.withinLOD(amb.pos.x, amb.pos.z, player.position, 0.85)) {
            applyRealisticGait(amb.rig, amb.walkCycle, spd, t + i * 0.7, { blend: 1 });
          }
        }
      }
    },

    syncTransforms() {
      for (let i = 0; i < this.list.length; i++) {
        const npc = this.list[i];
        if (!npc.inVehicle) npc.rig.root.position.copy(npc.pos);
      }
      for (let i = 0; i < this.ambientList.length; i++) {
        const ambH = this.ambientList[i];
        if (!ambH._inAmbulance && !ambH._inClinicBed) ambH.rig.root.position.copy(ambH.pos);
      }
    }
  };

  K.Characters = { createRealisticHumanRig, applyRealisticGait };
  K.Player = Player;
  K.NPCs = NPCs;
})(window.KALUPUR);
