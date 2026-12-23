window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Verified 100% Collision-Free Prime Plot Right Near Kalupur Tower (-6, -68)!
  // Faces NORTH (-Z) directly toward Kalupur Tower Roundabout & Player Spawn (-14, -54).
  const CLINIC_X = -4.0;
  const CLINIC_Z = -40.0;
  const CLINIC_W = 14.0; // X: [-11.0 .. +3.0] (33m clear west of ZYRAC Software Studio HQ!)
  const CLINIC_D = 11.0; // Z: [-45.5 .. -34.5] (7m clear north of Kalupur Guest House!)

  // Dedicated Ambulance Bay right outside the North Glass Entrance facing Kalupur Tower!
  const BAY_X = -8.6;
  const BAY_Z = -48.6;
  const BAY_YAW = Math.PI / 2; // Facing East along the front plaza, ready to roll out onto Kalupur Tower Roundabout!

  const DOOR_OUT = new THREE.Vector3(CLINIC_X, 0.125, CLINIC_Z - CLINIC_D / 2 - 2.2); // (2.0, 0.125, -47.7)
  const DOOR_IN  = new THREE.Vector3(CLINIC_X, 0.18,  CLINIC_Z - CLINIC_D / 2 + 1.8); // (2.0, 0.18,  -43.7)

  // Three Live ICU / Emergency Treatment Beds inside Enhanced FM / MF Hospital!
  const BED_SPECS = [
    {
      id: 1,
      x: CLINIC_X - 4.3, z: CLINIC_Z - 2.4,
      docStand:  new THREE.Vector3(CLINIC_X - 2.35, 0.18, CLINIC_Z - 2.4),
      compStand: new THREE.Vector3(CLINIC_X - 4.3,  0.18, CLINIC_Z - 3.9)
    },
    {
      id: 2,
      x: CLINIC_X - 4.3, z: CLINIC_Z + 0.7,
      docStand:  new THREE.Vector3(CLINIC_X - 2.35, 0.18, CLINIC_Z + 0.7),
      compStand: new THREE.Vector3(CLINIC_X - 4.3,  0.18, CLINIC_Z - 0.9)
    },
    {
      id: 3,
      x: CLINIC_X - 4.3, z: CLINIC_Z + 3.6,
      docStand:  new THREE.Vector3(CLINIC_X - 2.35, 0.18, CLINIC_Z + 3.6),
      compStand: new THREE.Vector3(CLINIC_X - 4.3,  0.18, CLINIC_Z + 2.0)
    }
  ];

  const DOCTOR_HOME     = new THREE.Vector3(CLINIC_X + 3.6, 0.18, CLINIC_Z + 2.4); // Doctor's consultation desk (SE inside clinic)
  const COMPOUNDER_HOME = new THREE.Vector3(CLINIC_X + 3.6, 0.18, CLINIC_Z - 2.2); // Compounder's pharmacy & reception desk (NE inside clinic)
  const MED_CABINET_POS = new THREE.Vector3(CLINIC_X + 1.8, 0.18, CLINIC_Z - 2.2);

  const DOCTOR_LINES = [
    'Namaste! FM / MF Hospital mein aapka swagat che. Pulse aur BP check kari laiye!',
    'Chinta mat karo, humari ambulance har ghayal ko seedha FM / MF Hospital laati hai!',
    'Compounder, patient ka saline drip aur glucose injection ready rakhna!',
    'Kalupur Tower ke paas 24×7 emergency treatment sirf FM / MF Hospital mein milega!'
  ];

  const COMPOUNDER_LINES = [
    'Ji Doctor! Black uniform mein hamesha emergency duty par ready hoon!',
    'Saline drip, bandage aur injection tray bilkul sterilize karke rakha hai!',
    'Ambulance patient leke aa rahi hai — Bed 1 aur ECG monitor ON kar diya!',
    'Aapko chot lagi ho toh bas bolo, turant first-aid aur dressing kar doongi!'
  ];

  // Build Female Plus-Size / Heavy-Build Doctor Rig (White Lab Coat + Teal Scrubs + Stethoscope + Hair Bun!)
  function buildDoctorRig() {
    const rig = K.Characters.createRealisticHumanRig({
      skin: '#e8b98a',
      shirt: '#F8FAFC', // Crisp White Doctor Coat
      pants: '#0F766E', // Medical Teal Scrubs
      hair: '#1A1412'
    });

    // Authentic heavier / plus-size female silhouette on the upper & lower torso!
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.58 });
    const scrubMat = new THREE.MeshStandardMaterial({ color: 0x0F766E, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1A1412, roughness: 0.72 });
    const stethMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.45 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.9, roughness: 0.2 });
    const redMat = new THREE.MeshBasicMaterial({ color: 0xDC2626 });

    // Widen torso, midsection & hips smoothly for clearly recognizable heavier build
    rig.upperGrp.children.forEach((ch) => {
      if (ch === rig.headGrp || ch === rig.leftArm.shoulder || ch === rig.rightArm.shoulder) return;
      if (ch.geometry && ch.position.y > 1.0 && ch.position.y < 1.52) {
        ch.scale.x *= 1.42;
        ch.scale.z *= 1.56;
      }
    });
    rig.pelvisGrp.children.forEach((ch) => {
      if (ch === rig.leftLeg.hip || ch === rig.rightLeg.hip) return;
      ch.scale.x *= 1.44;
      ch.scale.z *= 1.52;
    });

    // Rounded belly & flared white doctor coat skirt
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), coatMat);
    belly.scale.set(1.25, 0.95, 1.08);
    belly.position.set(0, 1.18, 0.045);
    belly.castShadow = true;
    rig.upperGrp.add(belly);

    const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.38, 14), coatMat);
    coatSkirt.scale.set(1.12, 1, 0.92);
    coatSkirt.position.set(0, 0.84, 0.01);
    coatSkirt.castShadow = true;
    rig.pelvisGrp.add(coatSkirt);

    // Center teal scrub V-panel + red medical cross pocket badge
    const scrubV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.04), scrubMat);
    scrubV.position.set(0, 1.38, 0.24);
    rig.upperGrp.add(scrubV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.016), redMat);
    crossH.position.set(0.14, 1.42, 0.245);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.075, 0.016), redMat);
    crossV.position.set(0.14, 1.42, 0.245);
    rig.upperGrp.add(crossH, crossV);

    // 3D Stethoscope around neck + shiny metallic chestpiece!
    const stethRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.014, 6, 16), stethMat);
    stethRing.rotation.x = Math.PI / 2 + 0.22;
    stethRing.position.set(0, 1.55, 0.05);
    const stethTube = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.24, 6), stethMat);
    stethTube.position.set(0.08, 1.41, 0.23);
    const stethDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.014, 10), chromeMat);
    stethDisc.rotation.x = Math.PI / 2;
    stethDisc.position.set(0.08, 1.29, 0.245);
    rig.upperGrp.add(stethRing, stethTube, stethDisc);

    // Push shoulders & legs outward cleanly to match fuller torso + fuller arms/thighs
    rig.leftArm.shoulder.position.x = -0.355;
    rig.rightArm.shoulder.position.x = 0.355;
    rig.leftArm.shoulder.scale.set(1.24, 1.0, 1.24);
    rig.rightArm.shoulder.scale.set(1.24, 1.0, 1.24);
    rig.leftLeg.hip.position.x = -0.145;
    rig.rightLeg.hip.position.x = 0.145;
    rig.leftLeg.hip.scale.set(1.22, 1.0, 1.22);
    rig.rightLeg.hip.scale.set(1.22, 1.0, 1.22);

    // Rounder female face cheeks + neat tied hair bun at back + glasses
    rig.headGrp.scale.set(1.12, 1.03, 1.08);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), hairMat);
    bun.position.set(0, 0.04, -0.145);
    const sideHairL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), hairMat);
    sideHairL.scale.set(0.75, 1.35, 1.0); sideHairL.position.set(-0.105, -0.02, -0.04);
    const sideHairR = sideHairL.clone(); sideHairR.position.x = 0.105;
    rig.headGrp.add(bun, sideHairL, sideHairR);

    // Floating crisp name badge
    const badge = K.Textures.createSpeechSprite('Doctor · FM / MF Hospital');
    badge.scale.set(2.05, 0.38, 1);
    badge.position.set(0, 2.26, 0);
    rig.root.add(badge);
    return rig;
  }

  // Build Female Slim/Thin Compounder Rig in ALL-BLACK Clothes + Ponytail + Medicine Tray!
  function buildCompounderRig() {
    const rig = K.Characters.createRealisticHumanRig({
      skin: '#e6b486',
      shirt: '#111113', // Sleek Jet Black Kurta/Top
      pants: '#09090B', // Jet Black Slim Trousers
      hair: '#141416'
    });

    const blackClothMat = new THREE.MeshStandardMaterial({ color: 0x0B0B0D, roughness: 0.72 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.75 });
    const trayMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85, roughness: 0.22 });
    const vialMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.15, metalness: 0.4 });
    const syrMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.3 });

    // Slim, thin female proportions across torso, waist, hips, arms & legs!
    rig.upperGrp.children.forEach((ch) => {
      if (ch === rig.headGrp || ch === rig.leftArm.shoulder || ch === rig.rightArm.shoulder) return;
      if (ch.geometry && ch.position.y > 1.0 && ch.position.y < 1.56) {
        ch.scale.x *= 0.74;
        ch.scale.z *= 0.78;
      }
    });
    rig.pelvisGrp.children.forEach((ch) => {
      if (ch === rig.leftLeg.hip || ch === rig.rightLeg.hip) return;
      ch.scale.x *= 0.78;
      ch.scale.z *= 0.80;
    });

    // Black slim kurta tunic hem & black scarf/dupatta draped over shoulder
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.175, 0.28, 12), blackClothMat);
    tunic.scale.set(1.0, 1, 0.78);
    tunic.position.set(0, 0.88, 0);
    rig.pelvisGrp.add(tunic);

    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.42, 0.22), blackClothMat);
    scarf.position.set(-0.11, 1.36, 0.02);
    scarf.rotation.z = 0.08;
    rig.upperGrp.add(scarf);

    // Narrow slender arms & legs
    rig.leftArm.shoulder.position.x = -0.205;
    rig.rightArm.shoulder.position.x = 0.205;
    rig.leftArm.shoulder.scale.set(0.76, 0.98, 0.76);
    rig.rightArm.shoulder.scale.set(0.76, 0.98, 0.76);
    rig.leftLeg.hip.position.x = -0.082;
    rig.rightLeg.hip.position.x = 0.082;
    rig.leftLeg.hip.scale.set(0.76, 1.0, 0.76);
    rig.rightLeg.hip.scale.set(0.76, 1.0, 0.76);

    // Sleek female ponytail & side locks
    rig.headGrp.scale.set(0.92, 0.96, 0.94);
    const pony = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.056, 0.34, 8), hairMat);
    pony.position.set(0, -0.08, -0.145);
    pony.rotation.x = 0.24;
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.092, 10, 8), hairMat);
    hairBack.position.set(0, 0.02, -0.085);
    rig.headGrp.add(pony, hairBack);

    // Stainless Steel Medical Tray with Saline Vial & Syringe held in right hand!
    const trayGrp = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.20), trayMat);
    const vial = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.085, 8), vialMat);
    vial.position.set(-0.06, 0.05, 0);
    const syr = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.14, 6), syrMat);
    syr.rotation.z = Math.PI / 2; syr.position.set(0.04, 0.025, 0.02);
    trayGrp.add(tray, vial, syr);
    trayGrp.position.set(0, -0.26, 0.11);
    rig.rightArm.elbow.add(trayGrp);

    const badge = K.Textures.createSpeechSprite('Compounder · FM / MF Hospital');
    badge.scale.set(2.2, 0.38, 1);
    badge.position.set(0, 2.22, 0);
    rig.root.add(badge);
    return rig;
  }

  // Build Detailed 3D Indian 108-Style FM / MF Hospital Emergency Ambulance with Hinged Rear Doors!
  function buildAmbulanceMesh() {
    const g = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.22, metalness: 0.28, envMapIntensity: 1.25 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.30, metalness: 0.25 });
    const amberMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.32 });
    const darkGlass = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.08, metalness: 0.90 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85, roughness: 0.22 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xFEF9C3 });
    const blMat = new THREE.MeshBasicMaterial({ color: 0x7F1D1D });
    const redBeaconMat = new THREE.MeshBasicMaterial({ color: 0xFF2A2A });
    const blueBeaconMat = new THREE.MeshBasicMaterial({ color: 0x3B82F6 });

    // Grounded Contact Shadow
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.45, 5.65),
      K.Perf ? K.Perf.getMat('vehContactShadow', () => new THREE.MeshBasicMaterial({ color: 0x05070B, transparent: true, opacity: 0.44, depthWrite: false })) : new THREE.MeshBasicMaterial({ color: 0x05070B, transparent: true, opacity: 0.44, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.018; g.add(sh);

    // Front Cab + High-Roof Patient Compartment
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.56, 1.55), whiteMat);
    cab.position.set(0, 1.18, 1.75); cab.castShadow = true; g.add(cab);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.72, 0.65), whiteMat);
    hood.position.set(0, 0.78, 2.55); hood.castShadow = true; g.add(hood);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.68, 0.10), darkGlass);
    windshield.position.set(0, 1.52, 2.50); windshield.rotation.x = -0.18; g.add(windshield);

    // Rear Medical Box (hollow back face for opening double doors!)
    const medBody = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.98, 3.35), whiteMat);
    medBody.position.set(0, 1.42, -0.62); medBody.castShadow = true; g.add(medBody);

    // Vivid Red & Amber Emergency Stripes wrapping all sides
    const stripeRed = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.24, 3.38), redMat);
    stripeRed.position.set(0, 0.96, -0.62); g.add(stripeRed);
    const stripeAmb = new THREE.Mesh(new THREE.BoxGeometry(2.17, 0.10, 3.38), amberMat);
    stripeAmb.position.set(0, 0.76, -0.62); g.add(stripeAmb);

    // Crisp Side Livery Boards ("FM / MF HOSPITAL · AMBULANCE 108")
    const sideBoardL = K.Textures.createShopBoard('FM / MF HOSPITAL · AMBULANCE', '24×7 EMERGENCY · KALUPUR TOWER', '#FFFFFF', '#DC2626', 2.9, 0.64);
    sideBoardL.position.set(-1.10, 1.62, -0.62); sideBoardL.rotation.y = -Math.PI / 2; g.add(sideBoardL);
    const sideBoardR = sideBoardL.clone();
    sideBoardR.position.x = 1.10; sideBoardR.rotation.y = Math.PI / 2; g.add(sideBoardR);

    // Glowing Red Cross on Roof & Front Nose!
    const rCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.28), redMat);
    rCrossH.position.set(0, 2.43, -0.62);
    const rCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.95), redMat);
    rCrossV.position.set(0, 2.43, -0.62);
    g.add(rCrossH, rCrossV);

    const fCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.04), redMat);
    fCrossH.position.set(0, 0.88, 2.89);
    const fCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.04), redMat);
    fCrossV.position.set(0, 0.88, 2.89);
    g.add(fCrossH, fCrossV);

    // Hinged Rear Double Emergency Doors (swing open during patient loading/unloading!)
    const doorLeftPivot = new THREE.Group();
    doorLeftPivot.position.set(-1.02, 1.38, -2.30);
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.72, 0.08), whiteMat);
    doorL.position.set(0.49, 0, 0);
    const doorLStripe = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.24, 0.10), redMat);
    doorLStripe.position.set(0.49, -0.42, 0);
    doorLeftPivot.add(doorL, doorLStripe);
    g.add(doorLeftPivot);

    const doorRightPivot = new THREE.Group();
    doorRightPivot.position.set(1.02, 1.38, -2.30);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.72, 0.08), whiteMat);
    doorR.position.set(-0.49, 0, 0);
    const doorRStripe = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.24, 0.10), redMat);
    doorRStripe.position.set(-0.49, -0.42, 0);
    doorRightPivot.add(doorR, doorRStripe);
    g.add(doorRightPivot);

    // Rooftop Emergency Lightbar (Flashing Red & Blue + Night Halos!)
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.10, 0.34), darkGlass);
    barBase.position.set(0, 2.46, 1.38); g.add(barBase);
    const redBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.28), redBeaconMat);
    redBeacon.position.set(-0.40, 2.58, 1.38);
    const blueBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.28), blueBeaconMat);
    blueBeacon.position.set(0.40, 2.58, 1.38);
    g.add(redBeacon, blueBeacon);
    const redHalo = K.Textures.createGlowSprite('#FF2A2A');
    redHalo.scale.set(2.4, 2.4, 1); redHalo.position.set(-0.45, 2.68, 1.38); redHalo.visible = false;
    const blueHalo = K.Textures.createGlowSprite('#3B82F6');
    blueHalo.scale.set(2.4, 2.4, 1); blueHalo.position.set(0.45, 2.68, 1.38); blueHalo.visible = false;
    g.add(redHalo, blueHalo);

    // Headlights, Brake Lights & Night Beam
    const headlights = [], brakeLights = [];
    [-0.72, 0.72].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), hlMat);
      hl.position.set(hx, 0.78, 2.89); g.add(hl); headlights.push(hl);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), blMat.clone());
      bl.position.set(hx, 0.65, -2.31); g.add(bl); brakeLights.push(bl);
    });
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 11.0),
      new THREE.MeshBasicMaterial({ color: 0xFEF9C3, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.15, 8.3); beam.visible = false;
    g.add(beam);

    // 4 Real Rotating Wheels
    const wheels = [], frontWheelPivots = [];
    [[-1.02, 1.65, true], [1.02, 1.65, true], [-1.02, -1.28, false], [1.02, -1.28, false]].forEach(([wx, wz, isFront]) => {
      const piv = new THREE.Group(); piv.position.set(wx, 0.36, wz);
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 16), tireMat);
      tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.30, 12), rimMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim); piv.add(wg); g.add(piv);
      wheels.push(wg);
      if (isFront) frontWheelPivots.push(piv);
    });

    // Driver inside Ambulance cab
    const drv = K.Characters.createRealisticHumanRig({ skin: '#b57445', shirt: '#E2E8F0', pants: '#1E293B' });
    drv.setSeated(true);
    drv.root.position.set(-0.48, 0.88, 1.72);
    g.add(drv.root);

    g.userData = {
      wheels, frontWheelPivots, headlights, brakeLights, lightBeams: [beam],
      redBeacon, blueBeacon, redHalo, blueHalo, doorLeftPivot, doorRightPivot
    };
    return g;
  }

  function makeProgressSprite(pct, label = 'TREATING') {
    const tex = K.Textures.makeCanvasTexture(224, 58, (ctx, W, H) => {
      ctx.fillStyle = 'rgba(11, 13, 19, 0.90)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(6, 6, W - 12, H - 12, 10);
      else ctx.rect(6, 6, W - 12, H - 12);
      ctx.fill();
      ctx.strokeStyle = '#22C55E'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 17px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`${label} ${Math.round(pct)}%`, W / 2, 22);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(22, 36, W - 44, 10);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(22, 36, Math.max(4, (W - 44) * (pct / 100)), 10);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(2.0, 0.52, 1);
    return sp;
  }

  const MFClinic = {
    root: null,
    clinicPos: new THREE.Vector3(CLINIC_X, 0, CLINIC_Z),
    doctor: null,
    compounder: null,
    beds: [],
    ambulance: null,
    discharging: [],
    patientsTreated: 0,
    sirenPhase: false,
    sirenClock: 0,
    sirenAudioCd: 0,
    scanTimer: 0.8,
    docLineIdx: 0,
    compLineIdx: 0,
    modal: null,

    build(ahmedabadRoot) {
      this.root = ahmedabadRoot;
      this.beds = [];
      this.discharging = [];
      this.clinicProps = [];
      this.patientsTreated = 0;
      this.brandishHold = 0;
      this.brandishPoliceCd = 0;

      const T = K.Textures;
      const g = new THREE.Group();
      g.position.set(CLINIC_X, 0, CLINIC_Z);

      const wallOutMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.62 });
      const wallInMat = new THREE.MeshStandardMaterial({ color: 0xECFDF5, roughness: 0.58 });
      const tealMat = new THREE.MeshStandardMaterial({ color: 0x0F766E, roughness: 0.45 });
      const redCrossMat = new THREE.MeshBasicMaterial({ color: 0xDC2626 });
      const darkTrim = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.40, metalness: 0.55 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0xBAE6FD, roughness: 0.08, metalness: 0.78, transparent: true, opacity: 0.26 });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.80, roughness: 0.25 });
      const mattressMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.72 });
      const blanketMat = new THREE.MeshStandardMaterial({ color: 0x14B8A6, roughness: 0.78 });

      // 1. Clean Hospital Tiled Interior Floor (14m x 11m)
      const floorTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#F0FDF4'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(15, 118, 110, 0.14)'; ctx.lineWidth = 2;
        for (let i = 0; i < W; i += 32) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke();
        }
      }, 'mfclinic_floor_tex');
      floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
      const floor = new THREE.Mesh(new THREE.BoxGeometry(CLINIC_W + 0.4, 0.24, CLINIC_D + 0.4), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.28 }));
      floor.position.y = 0.06; floor.receiveShadow = true; g.add(floor);

      // Front North Access Ramp & Marked Ambulance Dropoff Apron!
      const step = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 1.5), steelMat);
      step.position.set(0, 0.06, -CLINIC_D / 2 - 0.70); step.receiveShadow = true; g.add(step);

      const bayTex = T.makeCanvasTexture(256, 128, (ctx, W, H) => {
        ctx.fillStyle = '#1E293B'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 8; ctx.setLineDash([18, 10]);
        ctx.strokeRect(8, 8, W - 16, H - 16);
        ctx.setLineDash([]);
        ctx.fillStyle = '#EF4444'; ctx.font = '700 28px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('AMBULANCE BAY', W / 2, H / 2);
      }, 'mfclinic_bay_tex');
      const bayPad = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 3.2), new THREE.MeshBasicMaterial({ map: bayTex }));
      bayPad.rotation.x = -Math.PI / 2;
      bayPad.position.set(BAY_X - CLINIC_X, 0.132, BAY_Z - CLINIC_Z);
      g.add(bayPad);

      // 2. Hollow Walkable Perimeter Walls (4.8m Ground Floor) — Wide 4.6m Open NORTH Entrance!
      const southWall = new THREE.Mesh(new THREE.BoxGeometry(CLINIC_W, 4.8, 0.42), wallInMat);
      southWall.position.set(0, 2.4, CLINIC_D / 2 - 0.21); southWall.castShadow = true; g.add(southWall);
      const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.8, CLINIC_D), wallInMat);
      eastWall.position.set(CLINIC_W / 2 - 0.21, 2.4, 0); eastWall.castShadow = true; g.add(eastWall);
      const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.8, CLINIC_D), wallInMat);
      westWall.position.set(-CLINIC_W / 2 + 0.21, 2.4, 0); westWall.castShadow = true; g.add(westWall);

      // North Front Storefront (facing Kalupur Tower!): Left & Right Panoramic Glass Wings
      [-4.65, 4.65].forEach((wx) => {
        const lower = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.0, 0.36), tealMat);
        lower.position.set(wx, 0.5, -CLINIC_D / 2 + 0.18); g.add(lower);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.8, 0.14), glassMat);
        glass.position.set(wx, 2.4, -CLINIC_D / 2 + 0.18); g.add(glass);
        const top = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.0, 0.36), darkTrim);
        top.position.set(wx, 4.3, -CLINIC_D / 2 + 0.18); g.add(top);
      });
      const doorTransom = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.0, 0.40), darkTrim);
      doorTransom.position.set(0, 4.3, -CLINIC_D / 2 + 0.18); g.add(doorTransom);

      // Bright Sterile Hospital Ceiling LED Panels
      [-2.0, 2.0].forEach((cz) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.08, 0.34), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
        strip.position.set(0, 4.72, cz); g.add(strip);
      });

      // Enhanced 2-Story FM / MF Hospital Upper Facade with Illuminated ICU Glass Windows & Rooftop Beacon!
      const hospWinMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.10, metalness: 0.85, emissive: 0x0C4A6E, emissiveIntensity: 0.45 });
      const upperBlock = new THREE.Mesh(new THREE.BoxGeometry(CLINIC_W, 5.6, CLINIC_D), wallOutMat);
      upperBlock.position.y = 7.6; upperBlock.castShadow = true; upperBlock.receiveShadow = true; g.add(upperBlock);
      const upperBand = new THREE.Mesh(new THREE.BoxGeometry(CLINIC_W + 0.24, 0.82, CLINIC_D + 0.24), tealMat);
      upperBand.position.y = 10.1; g.add(upperBand);

      // Panoramic Upper-Floor Hospital ICU Windows facing North toward Kalupur Tower
      [-4.6, -2.5, 2.5, 4.6].forEach((wx) => {
        const uw = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.1, 0.14), hospWinMat);
        uw.position.set(wx, 7.6, -CLINIC_D / 2 - 0.04); g.add(uw);
      });

      // Illuminated 3D Red Cross Emblem on Facade + Rooftop Emergency Beacon Strobe!
      const cH = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.70, 0.28), redCrossMat);
      cH.position.set(0, 7.8, -CLINIC_D / 2 - 0.15);
      const cV = new THREE.Mesh(new THREE.BoxGeometry(0.70, 2.6, 0.28), redCrossMat);
      cV.position.set(0, 7.8, -CLINIC_D / 2 - 0.15);
      const roofCrossH = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 1.15), redCrossMat);
      roofCrossH.position.set(0, 10.56, 0);
      const roofCrossV = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 4.2), redCrossMat);
      roofCrossV.position.set(0, 10.56, 0);
      const roofBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFF2A2A }));
      roofBeacon.position.set(0, 11.2, -CLINIC_D / 2 + 0.8);
      this.roofBeacon = roofBeacon;
      g.add(cH, cV, roofCrossH, roofCrossV, roofBeacon);

      // Extended Ambulance ER Portico Canopy with Support Columns & Main FM / MF HOSPITAL Signboard!
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(CLINIC_W + 0.8, 0.30, 3.2), tealMat);
      canopy.position.set(0, 4.18, -CLINIC_D / 2 - 1.45); canopy.castShadow = true; g.add(canopy);
      const canopyGlow = new THREE.Mesh(new THREE.BoxGeometry(CLINIC_W + 0.85, 0.10, 0.14), new THREE.MeshBasicMaterial({ color: 0x4ADE80 }));
      canopyGlow.position.set(0, 4.02, -CLINIC_D / 2 - 3.04); g.add(canopyGlow);
      [-CLINIC_W / 2 + 0.2, CLINIC_W / 2 - 0.2].forEach((px) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.15, 8), steelMat);
        col.position.set(px, 2.08, -CLINIC_D / 2 - 2.85); g.add(col);
      });
      const mainSign = T.createShopBoard('FM / MF HOSPITAL · 24×7 ER', 'એમ.એફ. હોસ્પિટલ · DOCTOR, ICU & 108 AMBULANCE', '#062C2B', '#4ADE80', 13.6, 2.25);
      mainSign.position.set(0, 5.45, -CLINIC_D / 2 - 0.24);
      mainSign.rotation.y = Math.PI;
      g.add(mainSign);

      // 3. INTERIOR: 2 REAL TREATMENT BEDS + IV DRIP STANDS + LIVE ECG MONITORS!
      const ecgTex = T.makeCanvasTexture(256, 128, (ctx, W, H) => {
        ctx.fillStyle = '#061214'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.18)'; ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        ctx.strokeStyle = '#22C55E'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(8, 72); ctx.lineTo(52, 72); ctx.lineTo(66, 48); ctx.lineTo(78, 96);
        ctx.lineTo(94, 24); ctx.lineTo(110, 92); ctx.lineTo(124, 72); ctx.lineTo(175, 72);
        ctx.lineTo(188, 52); ctx.lineTo(202, 86); ctx.lineTo(214, 34); ctx.lineTo(228, 72); ctx.lineTo(248, 72);
        ctx.stroke();
        ctx.fillStyle = '#4ADE80'; ctx.font = '700 18px "JetBrains Mono", monospace';
        ctx.fillText('HR 78 BPM · SpO2 99%', 14, 22);
      }, 'mfclinic_ecg_tex');

      BED_SPECS.forEach((bs, idx) => {
        const bg = new THREE.Group();
        bg.position.set(bs.x - CLINIC_X, 0.18, bs.z - CLINIC_Z);

        // Hospital Steel Frame + Mattress + Pillow + Teal Blanket
        const frame = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.14, 1.05), steelMat);
        frame.position.y = 0.56; bg.add(frame);
        [[-1.02, -0.44], [1.02, -0.44], [-1.02, 0.44], [1.02, 0.44]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 8), steelMat);
          leg.position.set(lx, 0.28, lz); bg.add(leg);
        });
        const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 1.06), tealMat);
        headboard.position.set(-1.08, 0.82, 0); bg.add(headboard);
        const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.18, 0.98), mattressMat);
        mattress.position.y = 0.72; mattress.castShadow = true; bg.add(mattress);
        const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.68), mattressMat);
        pillow.position.set(-0.78, 0.85, 0); bg.add(pillow);
        const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 1.00), blanketMat);
        blanket.position.set(0.32, 0.82, 0); bg.add(blanket);

        // Physical Rolling IV Drip Stand (Dynamic Knockable & Shootable K.Physics.prop!)
        const ivGrp = new THREE.Group();
        const ivBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 8), steelMat);
        ivBase.position.y = 0.03;
        const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.92, 8), steelMat);
        ivPole.position.y = 0.96;
        const ivHook = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.03), steelMat);
        ivHook.position.y = 1.90;
        const ivBag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.08), new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.88 }));
        ivBag.position.set(0.10, 1.72, 0);
        ivGrp.add(ivBase, ivPole, ivHook, ivBag);
        const ivWx = bs.x - 0.85, ivWz = bs.z - 0.72;
        ivGrp.position.set(ivWx, 0.18, ivWz);
        ahmedabadRoot.add(ivGrp);
        const ivProp = { mesh: ivGrp, pos: new THREE.Vector3(ivWx, 0.18, ivWz), baseY: 0.18, vel: new THREE.Vector3(), vy: 0, r: 0.28, spin: 0, isMedicalProp: true };
        K.Physics.props.push(ivProp);
        this.clinicProps.push(ivProp);

        // Bedside ECG Heart-Rate Monitor!
        const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.42), steelMat);
        monStand.position.set(-0.82, 0.42, 0.82); bg.add(monStand);
        const monScr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.50), new THREE.MeshBasicMaterial({ map: ecgTex }));
        monScr.position.set(-0.80, 1.08, 0.82); monScr.rotation.y = Math.PI / 2; bg.add(monScr);

        g.add(bg);
        this.beds.push({
          id: bs.id,
          worldPos: new THREE.Vector3(bs.x, 0.96, bs.z),
          docStand: bs.docStand,
          compStand: bs.compStand,
          patient: null,
          progress: 0,
          progSprite: null,
          lastPctShown: -1
        });
      });

      // 4. INTERIOR: DOCTOR DESK (SE), COMPOUNDER MEDICINE COUNTER (NE) & WAITING BENCH
      const docDesk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.86, 2.4), darkTrim);
      docDesk.position.set(4.9, 0.61, 2.4); docDesk.castShadow = true; g.add(docDesk);
      const docSign = T.createShopBoard('DR. CABIN · FM / MF HOSPITAL', 'WALK IN & PRESS T / ACT TO CONSULT', '#062C2B', '#4ADE80', 3.6, 0.72);
      docSign.position.set(CLINIC_W / 2 - 0.46, 2.85, 2.4); docSign.rotation.y = -Math.PI / 2; g.add(docSign);

      // Pharmacy & Compounder Medicine Shelf (NE)
      const pharmDesk = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.96, 3.0), tealMat);
      pharmDesk.position.set(4.85, 0.66, -2.2); pharmDesk.castShadow = true; g.add(pharmDesk);
      const medCols = [0x38BDF8, 0xFACC15, 0xEF4444, 0x22C55E, 0xF8FAFC];
      for (let mz = -3.3; mz <= -1.1; mz += 0.36) {
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 8), new THREE.MeshStandardMaterial({ color: medCols[Math.abs(Math.round(mz * 5)) % medCols.length], roughness: 0.35 }));
        bottle.position.set(4.85, 1.25, mz); g.add(bottle);
      }
      const pharmSign = T.createShopBoard('COMPOUNDER · PHARMACY & DRIPS', 'INJECTIONS · FIRST AID · 108 DISPATCH', '#111113', '#F59E0B', 3.6, 0.72);
      pharmSign.position.set(CLINIC_W / 2 - 0.46, 2.85, -2.2); pharmSign.rotation.y = -Math.PI / 2; g.add(pharmSign);

      // Enhanced Hospital Interior Props: X-Ray Lightbox, Crash Cart, Waiting Bench & Stretcher Trolley!
      const xrayTex = T.makeCanvasTexture(128, 128, (ctx, W, H) => {
        ctx.fillStyle = '#0B1726'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#BAE6FD'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(W / 2, 18); ctx.lineTo(W / 2, H - 18); ctx.stroke();
        for (let ry = 28; ry <= 94; ry += 14) {
          ctx.beginPath(); ctx.ellipse(W / 2, ry, 32 - Math.abs(ry - 60) * 0.25, 6, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }, 'mfhosp_xray_tex');
      const xrayBox = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.15, 1.35), new THREE.MeshBasicMaterial({ map: xrayTex }));
      xrayBox.position.set(CLINIC_W / 2 - 0.44, 1.95, 2.4); g.add(xrayBox);

      // Red Emergency Defibrillator Crash Cart between Ward & Doctor Cabin
      const crashCart = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.92, 0.52), new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.35 }));
      crashCart.position.set(1.6, 0.64, 4.5); g.add(crashCart);
      const defib = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.32), darkTrim);
      defib.position.set(1.6, 1.24, 4.5); g.add(defib);

      // Patient Waiting Bench near North-East Entrance
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.48, 0.62), tealMat);
      bench.position.set(2.4, 0.42, -4.4); g.add(bench);

      // Ward Signboard on Back South Wall
      const wardSign = T.createShopBoard('FM / MF HOSPITAL · 3-BED ICU WARD', 'LIVE AMBULANCE RESCUE · DOCTOR & COMPOUNDER ON DUTY', '#062C2B', '#4ADE80', 8.8, 1.05);
      wardSign.position.set(-0.5, 3.35, CLINIC_D / 2 - 0.46); wardSign.rotation.y = Math.PI; g.add(wardSign);

      // Interactive Consultation Floor Ring
      const consultRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.32, 24),
        new THREE.MeshBasicMaterial({ color: 0x22C55E, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      consultRing.rotation.x = -Math.PI / 2; consultRing.position.set(2.4, 0.20, 0.4); g.add(consultRing);
      this.consultRing = consultRing;

      ahmedabadRoot.add(g);

      // 5. HOLLOW WALKABLE PERIMETER COLLIDERS (Open North Glass Entrance!)
      K.Physics.addStaticBox(CLINIC_X, CLINIC_Z + CLINIC_D / 2 - 0.2, CLINIC_W, 0.7);               // South Back Wall
      K.Physics.addStaticBox(CLINIC_X + CLINIC_W / 2 - 0.2, CLINIC_Z, 0.7, CLINIC_D);               // East Wall
      K.Physics.addStaticBox(CLINIC_X - CLINIC_W / 2 + 0.2, CLINIC_Z, 0.7, CLINIC_D);               // West Wall
      K.Physics.addStaticBox(CLINIC_X - 4.65, CLINIC_Z - CLINIC_D / 2 + 0.2, 4.6, 0.65);            // North Left Glass Wing
      K.Physics.addStaticBox(CLINIC_X + 4.65, CLINIC_Z - CLINIC_D / 2 + 0.2, 4.6, 0.65);            // North Right Glass Wing
      K.Physics.addStaticBox(CLINIC_X + 4.9, CLINIC_Z + 2.4, 1.45, 2.5, 1.2);                       // Doctor Desk
      K.Physics.addStaticBox(CLINIC_X + 4.85, CLINIC_Z - 2.2, 1.30, 3.0, 1.2);                      // Compounder Desk
      // Solid Realistic Interior Furniture Colliders (3 ICU Beds, Defibrillator Crash Cart & Waiting Bench — waist-high cover!)
      BED_SPECS.forEach((bs) => {
        K.Physics.addStaticBox(bs.x, bs.z, 2.20, 1.00, 1.25);
      });
      K.Physics.addStaticBox(CLINIC_X + 1.6, CLINIC_Z + 4.5, 0.82, 0.58, 1.35);                     // Defibrillator Crash Cart
      K.Physics.addStaticBox(CLINIC_X + 2.4, CLINIC_Z - 4.4, 2.20, 0.65, 0.85);                     // Waiting Bench
      if (K.Physics.addVehicleOnlyBox) K.Physics.addVehicleOnlyBox(CLINIC_X, CLINIC_Z - CLINIC_D / 2 + 0.2, 4.8, 0.7, 4.6); // Keep vehicles out of ward!

      // 6. SPAWN THE TWO FEMALE STAFF CHARACTERS (DOCTOR + COMPOUNDER)!
      const docRig = buildDoctorRig();
      docRig.root.position.copy(DOCTOR_HOME);
      docRig.root.rotation.y = -Math.PI / 2;
      ahmedabadRoot.add(docRig.root);
      this.doctor = {
        isHospitalStaff: true,
        staffRole: 'doctor',
        name: 'Doctor',
        role: 'Chief Medical Officer · FM / MF Hospital',
        rig: docRig,
        homePos: DOCTOR_HOME.clone(),
        pos: DOCTOR_HOME.clone(),
        vel: new THREE.Vector3(),
        vy: 0, r: 0.38, hp: 100, isDead: false,
        knockdownTimer: 0, deadTimer: 0, tumbleSpeed: 0, inVehicle: false,
        aiState: 'duty', panicTimer: 0, handsUpTimer: 0, shiftRespawnTimer: 0,
        fleeGoal: new THREE.Vector3(CLINIC_X + 16, 0.125, DOOR_OUT.z - 5),
        walkCycle: 0,
        speechSprite: null,
        speechTimer: 0
      };

      const compRig = buildCompounderRig();
      compRig.root.position.copy(COMPOUNDER_HOME);
      compRig.root.rotation.y = -Math.PI / 2;
      ahmedabadRoot.add(compRig.root);
      this.compounder = {
        isHospitalStaff: true,
        staffRole: 'compounder',
        name: 'Compounder',
        role: 'Emergency Compounder · FM / MF Hospital',
        rig: compRig,
        homePos: COMPOUNDER_HOME.clone(),
        pos: COMPOUNDER_HOME.clone(),
        vel: new THREE.Vector3(),
        vy: 0, r: 0.36, hp: 100, isDead: false,
        knockdownTimer: 0, deadTimer: 0, tumbleSpeed: 0, inVehicle: false,
        aiState: 'duty', panicTimer: 0, handsUpTimer: 0, shiftRespawnTimer: 0,
        fleeGoal: new THREE.Vector3(CLINIC_X - 18, 0.125, DOOR_OUT.z - 5),
        walkCycle: 0,
        speechSprite: null,
        speechTimer: 0,
        fetchPhase: 0
      };

      // 7. SPAWN FM / MF HOSPITAL 3D EMERGENCY AMBULANCE IN ITS BAY!
      const ambMesh = buildAmbulanceMesh();
      ambMesh.position.set(BAY_X, 0.125, BAY_Z);
      ambMesh.rotation.y = BAY_YAW;
      ahmedabadRoot.add(ambMesh);

      this.ambulance = {
        type: 'Ambulance',
        city: 'ahmedabad',
        isAmbulance: true,
        mass: 2800,
        hullCircles: [{ x: 0, z: 1.75, r: 1.12 }, { x: 0, z: 0, r: 1.15 }, { x: 0, z: -1.65, r: 1.12 }],
        mesh: ambMesh,
        position: new THREE.Vector3(BAY_X, 0.125, BAY_Z),
        vel: new THREE.Vector3(),
        vy: 0, suspY: 0, suspVel: 0,
        rotationY: BAY_YAW,
        steerAngle: 0,
        state: 'idle', // 'idle' | 'dispatch' | 'loading' | 'returning' | 'unloading'
        targetPatient: null,
        patientInCab: null,
        stateTimer: 0,
        roadPath: [],
        pathTimer: 0,
        currentEdgeId: -1,
        unstuckTimer: 0,
        stuckAccum: 0,
        doorOpenAmt: 0,
        sirenActive: false,
        ...ambMesh.userData
      };
    },

    isInsideClinic(pos) {
      if (K.World && K.World.isDubai()) return false;
      return pos.y < 4.5
        && pos.x > CLINIC_X - CLINIC_W / 2 - 0.4 && pos.x < CLINIC_X + CLINIC_W / 2 + 0.4
        && pos.z > CLINIC_Z - CLINIC_D / 2 - 0.8 && pos.z < CLINIC_Z + CLINIC_D / 2 + 0.4;
    },

    isNearClinic(pos) {
      if (K.World && K.World.isDubai()) return false;
      return this.isInsideClinic(pos) || Math.hypot(pos.x - CLINIC_X, pos.z - (CLINIC_Z - CLINIC_D / 2 - 1.5)) < 4.8;
    },

    sayStaff(staff, text, dur = 4.0) {
      if (!staff || !staff.rig) return;
      if (staff.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(staff.speechSprite); else staff.rig.root.remove(staff.speechSprite);
        staff.speechSprite = null;
      }
      const isDoc = staff === this.doctor;
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: isDoc ? 'DOCTOR' : 'COMPOUNDER',
        bg: '#FFF7E4',
        accent: isDoc ? '#0F766E' : '#FACC15'
      });
      sp.scale.set(3.5, 0.96, 1);
      sp.position.set(0, 2.74, 0);
      staff.rig.root.add(sp);
      staff.speechSprite = sp;
      staff.speechTimer = dur;
    },

    getStaffList() {
      const out = [];
      if (this.doctor) out.push(this.doctor);
      if (this.compounder) out.push(this.compounder);
      return out;
    },

    isStaffOnDuty(staff) {
      return !!(staff && !staff.isDead && (staff.knockdownTimer || 0) <= 0 && staff.aiState === 'duty');
    },

    // Trigger Realistic Fear, Hands-Up & Doorway Evacuation when Player Shows or Fires a Gun!
    alertThreat(origin, isGunshot = false, isBrandish = false) {
      if (!origin || (K.World && K.World.isDubai())) return;
      const list = this.getStaffList();
      const range = isGunshot ? 26.0 : 13.5;
      const playerInside = this.isInsideClinic(origin);
      let alertedAny = false;

      const panicLinesDoc = [
        'AREY BANDUK!! BACHAO! POLICE KO BULAO!',
        'PLEASE MAT MAARO! MAIN DOCTOR HOON!',
        'GUN IN HOSPITAL!! BAHAR BHAGO!'
      ];
      const panicLinesComp = [
        'BANDUK HAI!! DOCTOR BAHAR BHAGO!',
        'AREY BHAI GOLI MAT CHALAO! CALL 100!',
        'EMERGENCY!! KOI POLICE KO BULAO!'
      ];

      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (!s || s.isDead || (s.knockdownTimer || 0) > 0) continue;
        const d = Math.hypot(s.pos.x - origin.x, s.pos.z - origin.z);
        if (!playerInside && d > range) continue;
        // Require line-of-sight for silent gun-brandishing outside the hospital!
        if (isBrandish && !playerInside && K.Physics && K.Physics.hasLineOfSight) {
          if (!K.Physics.hasLineOfSight(origin.x, (origin.y || 0) + 1.3, origin.z, s.pos.x, (s.pos.y || 0) + 1.3, s.pos.z)) continue;
        }
        alertedAny = true;
        const wasDuty = s.aiState === 'duty' || s.aiState === 'return_door_out' || s.aiState === 'return_door_in';
        s.panicTimer = Math.max(s.panicTimer || 0, isGunshot ? 16.0 : 10.5);
        if (wasDuty) {
          s.handsUpTimer = isGunshot ? 0.25 : 0.65;
          s.aiState = this.isInsideClinic(s.pos) ? 'flee_door_in' : 'flee_street';
          const awayX = s.pos.x - origin.x, awayZ = s.pos.z - origin.z;
          const awayD = Math.hypot(awayX, awayZ) || 1;
          const sideBias = s.staffRole === 'doctor' ? 14 : -14;
          s.fleeGoal.set(
            DOOR_OUT.x + sideBias + (awayX / awayD) * 12,
            0.125,
            DOOR_OUT.z - 8 - Math.abs(awayZ / awayD) * 8
          );
          const lines = s.staffRole === 'doctor' ? panicLinesDoc : panicLinesComp;
          this.sayStaff(s, lines[Math.floor(Math.random() * lines.length)], 3.8);
        }
      }

      if (alertedAny && isBrandish && playerInside && this.brandishPoliceCd <= 0) {
        this.brandishHold += 0.35;
        if (this.brandishHold >= 1.4) {
          this.brandishHold = 0;
          this.brandishPoliceCd = 18.0;
          if (K.PoliceSystem) K.PoliceSystem.reportCrime(1);
          if (K.UI) K.UI.showToast('Hospital staff called KTR Patrol! Brandishing a gun in ER!');
        }
      }
    },

    getFreeBed() {
      return this.beds.find((b) => !b.patient && !b.playerOnBed) || null;
    },

    admitPlayerToBed() {
      const bed = this.beds[0];
      if (!bed) return null;
      if (bed.patient) {
        const oldP = bed.patient;
        oldP._inClinicBed = false; oldP._ambClaimed = false;
        oldP.isDead = false; oldP.hp = 100;
        oldP.rig.body.rotation.set(0, 0, 0);
        oldP.pos.set(DOOR_OUT.x, 0.125, DOOR_OUT.z);
        oldP.rig.root.position.copy(oldP.pos);
        bed.patient = null; bed.progress = 0;
      }
      bed.playerOnBed = true;
      [this.doctor, this.compounder].forEach((s) => {
        if (!s) return;
        s.isDead = false; s.hp = 100; s.knockdownTimer = 0; s.deadTimer = 0;
        s.handsUpTimer = 0; s.panicTimer = 0; s.aiState = 'duty';
        s.vel.set(0, 0, 0); s.vy = 0; s.rig.body.rotation.set(0, 0, 0);
        s.pos.copy(s.staffRole === 'doctor' ? bed.docStand : bed.compStand);
        s.rig.root.position.copy(s.pos);
      });
      return bed;
    },

    dischargePlayerFromBed() {
      this.beds.forEach((b) => { b.playerOnBed = false; });
      this.patientsTreated++;
      this.sayStaff(this.doctor, 'Bilkul fit ho gaye Faiz bhai! Ab dhyaan rakhna!', 4.0);
    },

    findNearestInjuredPerson() {
      const pool = []
        .concat(K.NPCs ? K.NPCs.list : [])
        .concat(K.NPCs ? K.NPCs.ambientList : [])
        .concat(K.Crowds ? K.Crowds.citizens : [])
        .concat(K.SameerTrading ? K.SameerTrading.shoppers : []);
      let best = null, dBest = Infinity;
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];
        if (!p || p.inVehicle || p._ambClaimed || p._inAmbulance || p._inClinicBed) continue;
        if (!p.isDead && !(p.knockdownTimer > 0.4 && (typeof p.hp === 'number' ? p.hp < 90 : true))) continue;
        // Skip unreachable targets: elevated rooftops/bridges (>2.2m), deep water, or inside walled interiors!
        if ((p.pos.y || 0) > 2.2) continue;
        if (this.isInsideClinic(p.pos)) continue;
        if (K.Zyrac && K.Zyrac.isInsideStudio(p.pos)) continue;
        if (K.SameerTrading && K.SameerTrading.isInsideShop(p.pos)) continue;
        const wY = K.Flood ? K.Flood.getWaveHeight(p.pos.x, p.pos.z) : -99;
        const gInf = K.Riverfront ? K.Riverfront.getGroundInfo(p.pos.x, p.pos.z, (p.pos.y || 0) + 0.5) : { y: 0.125 };
        if (wY > gInf.y + 0.65) continue;
        const d = Math.hypot(p.pos.x - CLINIC_X, p.pos.z - CLINIC_Z);
        if (d < dBest) { dBest = d; best = p; }
      }
      return best;
    },

    dispatchAmbulance(manual = false) {
      const amb = this.ambulance;
      if (!amb) return false;
      if (amb.state !== 'idle') {
        if (manual && K.UI) K.UI.showToast('FM / MF Hospital Ambulance is already on an active emergency call!');
        return false;
      }
      if (!this.getFreeBed()) {
        if (manual && K.UI) K.UI.showToast('All FM / MF Hospital treatment beds are currently full — wait a few seconds!');
        return false;
      }
      const target = this.findNearestInjuredPerson();
      if (!target) {
        if (manual && K.UI) K.UI.showToast('No injured citizens detected in Ahmedabad right now!');
        return false;
      }

      target._ambClaimed = true;
      target.deadTimer = Math.max(target.deadTimer || 0, 120); // Keep patient present until ambulance rescues them!
      if (!target.isDead) target.knockdownTimer = Math.max(target.knockdownTimer || 0, 45);
      amb.targetPatient = target;
      amb.state = 'dispatch';
      amb.sirenActive = true;
      amb.pathTimer = 0;
      amb.roadPath = [];
      amb.stuckAccum = 0;
      if (K.AudioFX && K.AudioFX.ambulanceSiren) K.AudioFX.ambulanceSiren();
      if (K.UI) K.UI.showToast('FM / MF Hospital Ambulance dispatched! Rescuing injured citizen...');
      return true;
    },

    // Interactive Consultation & Live Ward Monitor Modal!
    resetForCitySwitch() {
      if (this.modal) { try { this.modal.hide(); } catch (_) {} }
      const amb = this.ambulance;
      if (amb) {
        if (amb.targetPatient) { amb.targetPatient._ambClaimed = false; amb.targetPatient = null; }
        if (amb.patientInCab) {
          amb.patientInCab._inAmbulance = false;
          amb.patientInCab._ambClaimed = false;
          if (K.NPCs && K.NPCs.respawnDeadReplacement) K.NPCs.respawnDeadReplacement(amb.patientInCab);
          amb.patientInCab = null;
        }
        amb.state = 'idle';
        amb.sirenActive = false;
        amb.position.set(BAY_X, 0.125, BAY_Z);
        amb.vel.set(0, 0, 0);
        amb.rotationY = BAY_YAW;
        amb.doorOpenAmt = 0;
        if (amb.mesh) { amb.mesh.position.copy(amb.position); amb.mesh.rotation.set(0, BAY_YAW, 0, 'YXZ'); }
      }
    },

    openClinicModal() {
      this.renderClinicModal();
      const el = document.getElementById('mfClinicModal');
      if (el && typeof bootstrap !== 'undefined') {
        if (!this.modal) this.modal = new bootstrap.Modal(el);
        this.modal.show();
      }
    },

    appendComicFeed(sender, text, roleClass) {
      const feed = document.getElementById('mfc-chat-box');
      if (!feed) return;
      const item = document.createElement('div');
      item.className = `mfc-bubble mfc-bubble-${roleClass}`;
      item.innerHTML = `<span class="mfc-bubble-tag font-mono">${sender}</span><span>${String(text).replace(/</g, '&lt;')}</span>`;
      feed.appendChild(item);
      while (feed.children.length > 8) feed.removeChild(feed.firstChild);
      feed.scrollTop = feed.scrollHeight;
    },

    sendHospitalChat(rawText, forceRole = null) {
      const msg = String(rawText || '').trim();
      if (!msg) return;
      if (K.Player && K.Player.say) K.Player.say(msg, 3.8);
      this.appendComicFeed('FAIZ', msg, 'player');

      const low = msg.toLowerCase();
      const occBeds = this.beds.filter((b) => !!b.patient).length;
      const ambBusy = this.ambulance && this.ambulance.state !== 'idle';
      let replyRole = forceRole;
      if (!replyRole) {
        if (low.includes('compound') || low.includes('black') || low.includes('drip') || low.includes('inject') || low.includes('bandage') || low.includes('dawai')) {
          replyRole = 'compounder';
        } else if (low.includes('doc') || low.includes('check') || low.includes('doctor') || low.includes('bp') || low.includes('health')) {
          replyRole = 'doctor';
        } else {
          replyRole = (Math.random() < 0.55) ? 'doctor' : 'compounder';
        }
      }

      let reply = '';
      if (low.includes('ambulance') || low.includes('108') || low.includes('rescue') || low.includes('bhej')) {
        const started = !ambBusy && this.dispatchAmbulance(false);
        reply = started
          ? '108 Ambulance turant bhej di hai! Injured ko seedha FM Hospital layegi!'
          : ambBusy
            ? 'Humari ambulance abhi live rescue call par hai — GPS map par track karo!'
            : 'Abhi sab safe hain, koi injured nahi mila! Ambulance bay mein ready hai!';
      } else if (low.includes('patient') || low.includes('bed') || low.includes('ward') || low.includes('status')) {
        reply = occBeds > 0
          ? `Abhi ${occBeds} patient ICU bed par hain — live ECG monitor aur saline chal raha hai!`
          : `Sabhi 3 ICU beds ready hain! Aaj total ${this.patientsTreated} patients theek kar chuke hain!`;
      } else if (low.includes('pain') || low.includes('chot') || low.includes('heal') || low.includes('checkup') || low.includes('dard')) {
        reply = replyRole === 'doctor'
          ? 'Aao baitho Faiz! ₹50 Full Checkup dabao, turant 100% HP aur Armor fit kar doongi!'
          : 'Main black uniform mein first-aid tray lekar ready hoon — ₹25 First-Aid button dabao!';
      } else if (low.includes('hi') || low.includes('hello') || low.includes('namaste') || low.includes('kem cho') || low.includes('salam')) {
        reply = replyRole === 'doctor'
          ? 'Namaste Faiz! FM Hospital Kalupur Tower mein swagat che — kaise ho?'
          : 'Hello Faiz bhai! Majama! Compounder duty 24×7 full active hai!';
      } else if (low.includes('black') || low.includes('uniform') || low.includes('dress')) {
        reply = 'Black uniform FM Hospital ki signature emergency style hai — sleek aur professional!';
      } else {
        const pool = replyRole === 'doctor' ? DOCTOR_LINES : COMPOUNDER_LINES;
        reply = pool[(replyRole === 'doctor' ? this.docLineIdx++ : this.compLineIdx++) % pool.length];
      }

      const staffObj = replyRole === 'doctor' ? this.doctor : this.compounder;
      this.sayStaff(staffObj, reply, 4.2);
      this.appendComicFeed(replyRole === 'doctor' ? 'DOCTOR' : 'COMPOUNDER', reply, replyRole);
      if (K.AudioFX) K.AudioFX.cash();
    },

    talkToDoctor() {
      if (!this.isStaffOnDuty(this.doctor)) {
        const msg = this.doctor && this.doctor.isDead
          ? 'Doctor is incapacitated — replacement shift arriving soon!'
          : 'Doctor fled outside because of weapon threat! Holster gun & wait!';
        this.appendComicFeed('HOSPITAL ALERT', msg, 'compounder');
        if (K.UI) K.UI.showToast(msg);
        return;
      }
      const line = DOCTOR_LINES[this.docLineIdx % DOCTOR_LINES.length];
      this.docLineIdx++;
      this.sayStaff(this.doctor, line, 4.0);
      this.appendComicFeed('DOCTOR', line, 'doctor');
      if (K.AudioFX) K.AudioFX.cash();
    },

    talkToCompounder() {
      if (!this.isStaffOnDuty(this.compounder)) {
        const msg = this.compounder && this.compounder.isDead
          ? 'Compounder is incapacitated — replacement shift arriving soon!'
          : 'Compounder evacuated outside! Holster gun so staff can return!';
        this.appendComicFeed('HOSPITAL ALERT', msg, 'compounder');
        if (K.UI) K.UI.showToast(msg);
        return;
      }
      const line = COMPOUNDER_LINES[this.compLineIdx % COMPOUNDER_LINES.length];
      this.compLineIdx++;
      this.sayStaff(this.compounder, line, 4.0);
      this.appendComicFeed('COMPOUNDER', line, 'compounder');
      if (K.AudioFX) K.AudioFX.cash();
    },

    healPlayerFull() {
      if (!this.isStaffOnDuty(this.doctor)) {
        K.UI.showToast(this.doctor && this.doctor.isDead
          ? 'Doctor is down! Wait for the replacement Doctor shift to arrive.'
          : 'Doctor fled due to weapon threat! Put your gun away & wait for Doctor to return.');
        return;
      }
      if (K.Player.cash < 50) {
        K.UI.showToast('Need ₹50 for Doctor’s Full Emergency Treatment!');
        return;
      }
      K.Player.cash -= 50;
      if (K.Combat) K.Combat.heal(100, 60);
      this.sayStaff(this.doctor, 'Full injection aur medicine de di hai — ab bilkul fit ho!', 3.8);
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast('Doctor treated you at FM / MF Hospital! +100 HP & +60 Armor (-₹50)');
      }
      this.renderClinicModal();
    },

    healPlayerQuick() {
      if (!this.isStaffOnDuty(this.compounder)) {
        K.UI.showToast(this.compounder && this.compounder.isDead
          ? 'Compounder is down! Wait for replacement shift.'
          : 'Compounder evacuated outside! Put your gun away & wait for return.');
        return;
      }
      if (K.Player.cash < 25) {
        K.UI.showToast('Need ₹25 for Compounder’s First-Aid Bandage!');
        return;
      }
      K.Player.cash -= 25;
      if (K.Combat) K.Combat.heal(50, 20);
      this.sayStaff(this.compounder, 'Dressing aur painkiller done! Dhyan rakhna!', 3.6);
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast('Compounder applied First-Aid! +50 HP & +20 Armor (-₹25)');
      }
      this.renderClinicModal();
    },

    renderClinicModal() {
      const stEl = document.getElementById('mfc-amb-status');
      const cntEl = document.getElementById('mfc-treated-count');
      const bedsEl = document.getElementById('mfc-beds-status');
      if (!stEl || !bedsEl) return;

      const amb = this.ambulance;
      let ambTxt = 'IDLE IN CLINIC BAY';
      if (amb) {
        if (amb.state === 'dispatch' && amb.targetPatient) {
          const d = Math.round(Math.hypot(amb.targetPatient.pos.x - amb.position.x, amb.targetPatient.pos.z - amb.position.z));
          ambTxt = `EN ROUTE TO INJURED (${d}m)`;
        } else if (amb.state === 'loading') ambTxt = 'LOADING STRETCHER';
        else if (amb.state === 'returning') {
          const d = Math.round(Math.hypot(BAY_X - amb.position.x, BAY_Z - amb.position.z));
          ambTxt = `RETURNING TO FM / MF HOSPITAL (${d}m)`;
        } else if (amb.state === 'unloading') ambTxt = 'MOVING PATIENT TO BED';
      }
      const docOk = this.isStaffOnDuty(this.doctor);
      const compOk = this.isStaffOnDuty(this.compounder);
      const staffNote = (docOk && compOk) ? '' : (!docOk && !compOk) ? ' · ER EVACUATED / NO STAFF' : (!docOk ? ' · DR AWAY' : ' · COMP AWAY');
      stEl.textContent = ambTxt + staffNote;
      if (cntEl) cntEl.textContent = `Treated Today: ${this.patientsTreated}`;

      bedsEl.innerHTML = '';
      this.beds.forEach((b) => {
        const pct = Math.round(b.progress * 100);
        const occ = !!b.patient;
        const pName = occ ? (b.patient.name || 'Kalupur Citizen') : 'Available';
        const row = document.createElement('div');
        row.className = 'list-tile py-2 px-2';
        row.innerHTML = `
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="small fw-semibold ${occ ? 'text-success' : 'text-secondary'}">Bed #${b.id} · ${pName}</span>
            <span class="font-mono badge ${occ ? 'bg-success' : 'bg-secondary'}" style="font-size:0.62rem;">${occ ? `TREATING ${pct}%` : 'EMPTY'}</span>
          </div>
          <div style="height:5px;border-radius:99px;background:rgba(255,255,255,0.12);overflow:hidden;">
            <div style="height:100%;width:${occ ? pct : 0}%;background:#22C55E;transition:width 0.15s linear;"></div>
          </div>`;
        bedsEl.appendChild(row);
      });
    },

    // Precision A* Road + Curbside Navigation for FM / MF Hospital Ambulance (ZERO CIRCLING!)
    driveAmbulanceToward(dt, goalX, goalZ, stopDist) {
      const amb = this.ambulance;
      const rg = K.RoadGraph;
      const distGoal = Math.hypot(goalX - amb.position.x, goalZ - amb.position.z);
      if (distGoal <= stopDist) {
        amb.vel.multiplyScalar(Math.pow(0.015, dt));
        amb.tripTimer = 0;
        return true;
      }

      amb.tripTimer = (amb.tripTimer || 0) + dt;
      // Emergency Rescue Guarantee: if jammed by traffic/narrow pol alley after 20s, glide smoothly to curbside!
      if (amb.tripTimer > 20.0) {
        if (distGoal < 26.0) {
          const angG = Math.atan2(goalX - amb.position.x, goalZ - amb.position.z);
          amb.position.x = goalX - Math.sin(angG) * Math.max(2.6, stopDist - 1.2);
          amb.position.z = goalZ - Math.cos(angG) * Math.max(2.6, stopDist - 1.2);
          amb.rotationY = angG;
          amb.vel.set(0, 0, 0);
          amb.tripTimer = 0;
          return true;
        } else if (amb.tripTimer > 32.0) {
          // Teleport onto nearest clear road near incident if completely gridlocked across town!
          const gSnap = (rg && rg.ready) ? rg.projectToRoad(goalX, goalZ, -1) : null;
          if (gSnap) { amb.position.set(gSnap.x, 0.125, gSnap.z); amb.vel.set(0, 0, 0); amb.tripTimer = 10.0; }
        }
      }

      let navX = goalX, navZ = goalZ;
      const offRoadApproach = distGoal < 22.0;

      if (!offRoadApproach && rg && rg.ready) {
        const aSnap = rg.projectToRoad(amb.position.x, amb.position.z, amb.currentEdgeId ?? -1);
        const gSnap = rg.projectToRoad(goalX, goalZ, -1);
        if (aSnap) amb.currentEdgeId = aSnap.edgeId;

        amb.pathTimer -= dt;
        if (amb.pathTimer <= 0 && gSnap) {
          amb.pathTimer = 0.85;
          const freshPath = rg.findPath(amb.position.x, amb.position.z, gSnap.x, gSnap.z, 8.0);
          // Forward-progress trim: skip node[0] if already past it toward node[1] (kills intersection U-turn circles!)
          if (freshPath && freshPath.length >= 2) {
            const n0 = rg.nodes[freshPath[0]], n1 = rg.nodes[freshPath[1]];
            const sx = n1.x - n0.x, sz = n1.z - n0.z;
            const proj = ((amb.position.x - n0.x) * sx + (amb.position.z - n0.z) * sz) / (sx * sx + sz * sz || 1);
            if (proj > 0.08 && proj < 1.15) freshPath.shift();
          }
          amb.roadPath = freshPath;
        }

        if (aSnap && gSnap && aSnap.edgeId === gSnap.edgeId) {
          navX = gSnap.x; navZ = gSnap.z;
        } else if (amb.roadPath && amb.roadPath.length > 0) {
          while (amb.roadPath.length > 1) {
            const nd = rg.nodes[amb.roadPath[0]];
            if (Math.hypot(nd.x - amb.position.x, nd.z - amb.position.z) < 10.5) amb.roadPath.shift();
            else break;
          }
          const nextNode = rg.nodes[amb.roadPath[0]];
          if (amb.roadPath.length >= 2) {
            const e = rg.getEdgeBetween(amb.roadPath[0], amb.roadPath[1]);
            const dN0 = Math.hypot(nextNode.x - amb.position.x, nextNode.z - amb.position.z);
            if (e && dN0 < 14.0) {
              const lp = rg.getLanePoint(amb.roadPath[0], amb.roadPath[1], e.id, 0.28, 0.16);
              navX = lp.x; navZ = lp.z;
            } else {
              navX = nextNode.x; navZ = nextNode.z;
            }
          } else {
            navX = nextNode.x; navZ = nextNode.z;
          }
        } else if (gSnap) {
          navX = gSnap.x; navZ = gSnap.z;
        }
      }

      let targetYaw = Math.atan2(navX - amb.position.x, navZ - amb.position.z);
      let rawDiff = targetYaw - amb.rotationY;
      while (rawDiff > Math.PI) rawDiff -= Math.PI * 2;
      while (rawDiff < -Math.PI) rawDiff += Math.PI * 2;

      // Smart 3-Point Reverse Turn & Stuck Recovery (NEVER drives in infinite circles!)
      amb.unstuckTimer = Math.max(0, (amb.unstuckTimer || 0) - dt);
      amb.avoidHold = Math.max(0, (amb.avoidHold || 0) - dt);
      const curSpd = Math.hypot(amb.vel.x, amb.vel.z);

      if (amb.unstuckTimer <= 0) {
        if (curSpd < 1.15 && distGoal > stopDist + 1.0) {
          amb.stuckAccum = (amb.stuckAccum || 0) + dt;
          if (amb.stuckAccum > 0.85) {
            amb.stuckAccum = 0;
            amb.unstuckTimer = 0.80;
            amb.unstuckDir = rawDiff >= 0 ? -1 : 1;
          }
        } else if (Math.abs(rawDiff) > 1.95 && distGoal < 16.0 && curSpd < 7.5) {
          // Execute a crisp 3-point turn instead of circling around the bay or patient!
          amb.unstuckTimer = 0.72;
          amb.unstuckDir = rawDiff >= 0 ? -1 : 1;
        } else {
          amb.stuckAccum = Math.max(0, (amb.stuckAccum || 0) - dt * 0.5);
        }
      }

      let reversing = amb.unstuckTimer > 0;
      if (!reversing && K.Physics && distGoal > stopDist + 1.2) {
        // Dynamic short probe near bay/patient so walls BEHIND the target never push the ambulance away in circles!
        const probeLen = Math.min(4.8, Math.max(2.3, distGoal * 0.52));
        const probeSafe = (ang) => {
          const px = amb.position.x + Math.sin(ang) * probeLen;
          const pz = amb.position.z + Math.cos(ang) * probeLen;
          if (!K.Physics.isSpotClear(px, pz, 1.22, amb.position.y, true)) return false;
          const pg = K.Riverfront ? K.Riverfront.getGroundInfo(px, pz, amb.position.y + 0.5) : { y: 0 };
          const pw = K.Flood ? K.Flood.getWaveHeight(px, pz) : -99;
          return pw < pg.y + 0.55;
        };
        if (!probeSafe(targetYaw)) {
          const pref = amb.avoidHold > 0 ? (amb.avoidSign || 1) : (rawDiff >= 0 ? 1 : -1);
          const rays = [0.46 * pref, -0.46 * pref, 0.90 * pref, -0.90 * pref];
          let clearFound = false;
          for (let ri = 0; ri < rays.length; ri++) {
            if (probeSafe(targetYaw + rays[ri])) {
              targetYaw += rays[ri];
              amb.avoidSign = rays[ri] >= 0 ? 1 : -1;
              amb.avoidHold = 0.55;
              clearFound = true;
              break;
            }
          }
          if (!clearFound) {
            amb.unstuckTimer = 0.78;
            amb.unstuckDir = -pref;
            reversing = true;
          }
        }
      }

      let diff = targetYaw - amb.rotationY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      if (reversing) {
        amb.steerAngle = (amb.unstuckDir || 1) * 0.50;
        amb.rotationY += (amb.unstuckDir || 1) * 1.85 * dt;
      } else {
        const turnRate = Math.abs(diff) > 0.9 ? 3.4 : 2.9;
        amb.steerAngle = Math.max(-0.55, Math.min(0.55, diff));
        amb.rotationY += Math.max(-turnRate * dt, Math.min(turnRate * dt, diff));
      }

      const maxSpd = offRoadApproach ? 11.0 : 19.5;
      const absD = Math.abs(diff);
      const turnSlow = absD < 0.25 ? 1.0 : absD < 0.95 ? Math.max(0.28, 1.0 - (absD - 0.25) * 0.96) : 0.20;
      const slowApproach = distGoal < 12 ? Math.max(2.0, (distGoal - stopDist) * 0.85 + 2.0) : maxSpd;
      const desiredSpd = reversing ? -5.5 : Math.min(slowApproach, maxSpd * turnSlow);

      amb.vel.x += (Math.sin(amb.rotationY) * desiredSpd - amb.vel.x) * Math.min(1, dt * 6.8);
      amb.vel.z += (Math.cos(amb.rotationY) * desiredSpd - amb.vel.z) * Math.min(1, dt * 6.8);
      amb.position.x += amb.vel.x * dt;
      amb.position.z += amb.vel.z * dt;

      if (K.Physics) K.Physics.resolveCircleWorld(amb.position, 1.32, amb.vel, amb.position.y, true);
      const gInf = K.Riverfront ? K.Riverfront.getGroundInfo(amb.position.x, amb.position.z, amb.position.y + 0.6) : { y: 0.125 };
      amb.position.y += (gInf.y - amb.position.y) * Math.min(1, dt * 14);
      return false;
    },

    update(dt, t, isNight) {
      if (K.World && K.World.isDubai()) return;

      if (this.consultRing) {
        this.consultRing.scale.setScalar(1 + Math.sin(t * 3.2) * 0.08);
      }
      if (this.roofBeacon) {
        this.roofBeacon.visible = Math.sin(t * 5.2) > 0;
      }

      // 1. Auto-Scan & Dispatch Ambulance whenever any Ahmedabad citizen is injured/dead!
      const amb = this.ambulance;
      if (amb && amb.state === 'idle') {
        this.scanTimer -= dt;
        if (this.scanTimer <= 0) {
          this.scanTimer = 1.6;
          this.dispatchAmbulance(false);
        }
      }

      // 2. Update FM / MF Hospital Emergency Ambulance State Machine & Physics!
      if (amb) {
        this.sirenClock += dt;
        if (this.sirenClock >= 0.28) {
          this.sirenClock = 0;
          this.sirenPhase = !this.sirenPhase;
        }
        const lightsLit = amb.sirenActive;
        if (amb.redBeacon) amb.redBeacon.material.color.setHex(lightsLit && this.sirenPhase ? 0xFF2A2A : 0x450A0A);
        if (amb.blueBeacon) amb.blueBeacon.material.color.setHex(lightsLit && !this.sirenPhase ? 0x3B82F6 : 0x172554);
        if (amb.redHalo) amb.redHalo.visible = lightsLit && this.sirenPhase;
        if (amb.blueHalo) amb.blueHalo.visible = lightsLit && !this.sirenPhase;
        if (amb.lightBeams) amb.lightBeams.forEach((b) => (b.visible = isNight || lightsLit));

        if (lightsLit) {
          this.sirenAudioCd -= dt;
          const dP = Math.hypot(K.Player.position.x - amb.position.x, K.Player.position.z - amb.position.z);
          if (this.sirenAudioCd <= 0 && dP < 65) {
            this.sirenAudioCd = 2.6;
            if (K.AudioFX && K.AudioFX.ambulanceSiren) K.AudioFX.ambulanceSiren();
          }
        }

        let wantDoorsOpen = false;
        if (amb.state === 'dispatch') {
          const p = amb.targetPatient;
          if (!p) {
            amb.targetPatient = null;
            amb.state = 'returning';
          } else {
            p.deadTimer = Math.max(p.deadTimer || 0, 90);
            if (!p.isDead) p.knockdownTimer = Math.max(p.knockdownTimer || 0, 12);
            const arrived = this.driveAmbulanceToward(dt, p.pos.x, p.pos.z, 6.2);
            if (arrived) {
              amb.state = 'loading';
              amb.stateTimer = 2.4;
              if (K.UI && Math.hypot(K.Player.position.x - amb.position.x, K.Player.position.z - amb.position.z) < 42) {
                K.UI.showToast('FM / MF Hospital Medics loading injured citizen into Ambulance!');
              }
            }
          }
        } else if (amb.state === 'loading') {
          wantDoorsOpen = true;
          amb.vel.multiplyScalar(Math.pow(0.02, dt));
          amb.stateTimer -= dt;
          const p = amb.targetPatient;
          if (p) {
            // Smoothly slide stretcher/patient into rear of ambulance!
            const backX = amb.position.x - Math.sin(amb.rotationY) * 1.4;
            const backZ = amb.position.z - Math.cos(amb.rotationY) * 1.4;
            p.pos.x += (backX - p.pos.x) * Math.min(1, dt * 3.2);
            p.pos.z += (backZ - p.pos.z) * Math.min(1, dt * 3.2);
            p.pos.y += (amb.position.y + 0.72 - p.pos.y) * Math.min(1, dt * 3.2);
            p.rig.root.position.copy(p.pos);
            p.rig.body.rotation.x = Math.PI / 2;
          }
          if (amb.stateTimer <= 0) {
            if (p) {
              p._inAmbulance = true;
              p.rig.root.visible = false;
              amb.patientInCab = p;
            }
            amb.targetPatient = null;
            amb.state = 'returning';
            amb.pathTimer = 0;
          }
        } else if (amb.state === 'returning') {
          const arrived = this.driveAmbulanceToward(dt, BAY_X, BAY_Z, 3.8);
          if (arrived) {
            amb.position.set(BAY_X, 0.125, BAY_Z);
            amb.vel.set(0, 0, 0);
            if (amb.patientInCab) {
              amb.state = 'unloading';
              amb.stateTimer = 1.6;
            } else {
              amb.state = 'idle';
              amb.sirenActive = false;
            }
          }
        } else if (amb.state === 'unloading') {
          wantDoorsOpen = true;
          amb.rotationY += (BAY_YAW - amb.rotationY) * Math.min(1, dt * 5);
          amb.stateTimer -= dt;
          if (amb.stateTimer <= 0) {
            const p = amb.patientInCab;
            amb.patientInCab = null;
            const bed = this.getFreeBed();
            if (p && bed) {
              p._inAmbulance = false;
              p._inClinicBed = true;
              p.rig.root.visible = true;
              p.pos.copy(bed.worldPos);
              p.rig.root.position.copy(bed.worldPos);
              p.rig.root.rotation.set(0, Math.PI / 2, 0);
              p.rig.body.rotation.set(Math.PI / 2, 0, 0);
              p.rig.leftArm.shoulder.rotation.set(0, 0, 0.12);
              p.rig.rightArm.shoulder.rotation.set(0, 0, -0.12);
              p.rig.leftLeg.hip.rotation.x = 0; p.rig.rightLeg.hip.rotation.x = 0;
              bed.patient = p;
              bed.progress = 0;
              bed.lastPctShown = -1;
              this.sayStaff(this.doctor, 'Patient Bed ' + bed.id + ' par aa gaya! Compounder, drip lagao!', 3.6);
              if (K.UI && Math.hypot(K.Player.position.x - CLINIC_X, K.Player.position.z - CLINIC_Z) < 35) {
                K.UI.showToast(`Patient admitted to FM / MF Hospital Bed #${bed.id}! Walk inside to watch live treatment!`);
              }
            } else if (p) {
              // Fallback discharge if both beds filled
              p._inAmbulance = false; p._ambClaimed = false;
              K.NPCs.respawnDeadReplacement(p);
            }
            amb.state = 'idle';
            amb.sirenActive = false;
          }
        } else {
          // Idle smoothly aligned in FM / MF Hospital Bay
          amb.rotationY += (BAY_YAW - amb.rotationY) * Math.min(1, dt * 3);
        }

        // Animate Rear Double Doors + Wheel Spin + Transform Sync
        const targetDoor = wantDoorsOpen ? 1.85 : 0;
        amb.doorOpenAmt += (targetDoor - amb.doorOpenAmt) * Math.min(1, dt * 6);
        if (amb.doorLeftPivot) amb.doorLeftPivot.rotation.y = -amb.doorOpenAmt;
        if (amb.doorRightPivot) amb.doorRightPivot.rotation.y = amb.doorOpenAmt;

        const spd = Math.hypot(amb.vel.x, amb.vel.z);
        if (amb.wheels) amb.wheels.forEach((w) => (w.rotation.x += (spd * dt) / 0.36));
        if (amb.frontWheelPivots) amb.frontWheelPivots.forEach((fp) => (fp.rotation.y = amb.steerAngle * 0.65));
        if (amb.brakeLights) amb.brakeLights.forEach((bl) => bl.material.color.setHex(spd < 1.0 ? 0xFF2222 : 0x7F1D1D));

        amb.mesh.position.copy(amb.position);
        amb.mesh.rotation.set(0, amb.rotationY, 0, 'YXZ');
      }

      // 3. LIVE IN-CLINIC BED TREATMENT + DOCTOR & COMPOUNDER ANIMATION!
      let activeBed = this.beds.find((b) => b.playerOnBed) || null;
      for (let i = 0; i < this.beds.length; i++) {
        const b = this.beds[i];
        if (!b.patient) continue;
        if (!activeBed) activeBed = b;

        const p = b.patient;
        p.pos.copy(b.worldPos);
        p.rig.root.position.copy(b.worldPos);
        p.rig.root.rotation.set(0, Math.PI / 2, 0);
        p.rig.body.rotation.set(Math.PI / 2, 0, 0);
        p.rig.root.visible = true;

        // Accurate Hospital Logic: Treatment rate depends on staff actually on duty inside the ward!
        const staffRate = (this.isStaffOnDuty(this.doctor) ? 0.65 : 0) + (this.isStaffOnDuty(this.compounder) ? 0.35 : 0);
        b.progress = Math.min(1.0, b.progress + (dt / 13.0) * staffRate);
        const pctStep = Math.floor(b.progress * 10) * 10;
        if (pctStep !== b.lastPctShown) {
          b.lastPctShown = pctStep;
          if (b.progSprite) {
            if (K.Perf) K.Perf.disposeObject(b.progSprite); else this.root.remove(b.progSprite);
          }
          b.progSprite = makeProgressSprite(pctStep, 'TREATING');
          b.progSprite.position.set(b.worldPos.x, 2.22, b.worldPos.z);
          this.root.add(b.progSprite);
        }

        if (b.progress >= 1.0) {
          // PATIENT FULLY RECOVERED! Discharge off the bed & walk out through the front glass door!
          if (b.progSprite) {
            if (K.Perf) K.Perf.disposeObject(b.progSprite); else this.root.remove(b.progSprite);
            b.progSprite = null;
          }
          p.hp = 100;
          p.isDead = false;
          p.knockdownTimer = 0;
          p.deadTimer = 0;
          p.vel.set(0, 0, 0);
          p.vy = 0;
          p.rig.body.rotation.set(0, 0, 0);
          p.rig.setSeated(false);
          p.pos.set(b.docStand.x + 0.6, 0.18, b.docStand.z);
          p.rig.root.position.copy(p.pos);
          b.patient = null;
          b.progress = 0;
          this.patientsTreated++;

          this.sayStaff(this.doctor, 'Bilkul theek ho gaye! Ab aaram se ghar jao!', 3.6);
          this.discharging.push({ patient: p, stage: 'to_door_in' });
        }
      }

      // Walk freshly recovered patients cleanly out the FM / MF Hospital front door!
      for (let i = this.discharging.length - 1; i >= 0; i--) {
        const dc = this.discharging[i];
        const p = dc.patient;
        const tgt = dc.stage === 'to_door_in' ? DOOR_IN : DOOR_OUT;
        const dx = tgt.x - p.pos.x, dz = tgt.z - p.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.45) {
          if (dc.stage === 'to_door_in') {
            dc.stage = 'to_door_out';
          } else {
            p._inClinicBed = false;
            p._ambClaimed = false;
            p.pos.set(DOOR_OUT.x, 0.125, DOOR_OUT.z);
            p.rig.root.position.copy(p.pos);
            p.isDead = false; p.hp = 100; p.knockdownTimer = 0; p.deadTimer = 0;
            if (K.UI && Math.hypot(K.Player.position.x - CLINIC_X, K.Player.position.z - CLINIC_Z) < 42) {
              K.UI.showToast('Patient revived & walking out of FM / MF Hospital healthy!');
            }
            if (p.isShopper) {
              // Discharged bakery shoppers stroll cleanly away down Kalupur street instead of clipping back through walls!
              p.state = 'leave';
              p.exitStreet = new THREE.Vector3(CLINIC_X - 18, 0.125, DOOR_OUT.z - 2.0);
            }
            this.discharging.splice(i, 1);
          }
        } else {
          const spd = 1.95;
          p.pos.x += (dx / d) * spd * dt;
          p.pos.z += (dz / d) * spd * dt;
          p.pos.y = this.isInsideClinic(p.pos) ? 0.18 : 0.125;
          p.rig.root.position.copy(p.pos);
          p.rig.root.rotation.y = Math.atan2(dx, dz);
          p.walkCycle = (p.walkCycle || 0) + dt * 5.2;
          if (K.Characters && K.Characters.applyRealisticGait) {
            K.Characters.applyRealisticGait(p.rig, p.walkCycle, spd, t, { blend: 1 });
          }
        }
      }

      if (this.brandishPoliceCd > 0) this.brandishPoliceCd = Math.max(0, this.brandishPoliceCd - dt);
      if (!(K.Weapons && K.Weapons.isGunEquipped())) this.brandishHold = Math.max(0, (this.brandishHold || 0) - dt);

      // 4. ANIMATE DOCTOR & COMPOUNDER (Full Ragdoll Mortality, Gun-Panic Hands-Up & Doorway Fleeing, Calm Return & Shift Replacement!)
      const stepStaff = (staff, targetPos, faceYaw, treatingNow, isComp) => {
        if (!staff) return;
        if (staff.speechTimer > 0) {
          staff.speechTimer -= dt;
          if (staff.speechTimer <= 0 && staff.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(staff.speechSprite); else staff.rig.root.remove(staff.speechSprite);
            staff.speechSprite = null;
          }
        }

        // A. Shot / Punched Ragdoll & Realistic Shift Replacement Recovery!
        if (staff.isDead || (staff.knockdownTimer || 0) > 0) {
          if (K.NPCs && K.NPCs.stepKnockdown) {
            K.NPCs.stepKnockdown(staff, dt);
            staff.rig.root.position.copy(staff.pos);
          }
          if (staff.isDead) {
            staff.shiftRespawnTimer = (staff.shiftRespawnTimer || 0) + dt;
            const dP = Math.hypot(K.Player.position.x - staff.pos.x, K.Player.position.z - staff.pos.z);
            if (staff.shiftRespawnTimer > 22.0 || (staff.shiftRespawnTimer > 12.0 && dP > 30)) {
              // Fresh Shift Replacement arrives outside the open North Entrance & walks cleanly inside!
              staff.isDead = false; staff.hp = 100; staff.deadTimer = 0; staff.knockdownTimer = 0;
              staff.shiftRespawnTimer = 0; staff.vel.set(0, 0, 0); staff.vy = 0;
              staff.rig.body.rotation.set(0, 0, 0); staff.rig.setSeated(false);
              staff.pos.set(DOOR_OUT.x + (isComp ? 1.0 : -1.0), 0.125, DOOR_OUT.z - 2.0);
              staff.rig.root.position.copy(staff.pos);
              staff.aiState = 'return_door_out';
              this.sayStaff(staff, isComp ? 'New shift Compounder reporting for duty!' : 'Replacement Doctor on duty at FM / MF Hospital!', 3.6);
            }
          } else if (staff.knockdownTimer <= 0) {
            // Survived non-lethal hit -> immediately flee outside!
            staff.aiState = this.isInsideClinic(staff.pos) ? 'flee_door_in' : 'flee_street';
            staff.panicTimer = 14.0;
          }
          return;
        }

        // B. Hands-Up Shock Pose right when Gun is Shown!
        if ((staff.handsUpTimer || 0) > 0) {
          staff.handsUpTimer -= dt;
          staff.rig.root.position.copy(staff.pos);
          staff.rig.root.rotation.y = Math.atan2(K.Player.position.x - staff.pos.x, K.Player.position.z - staff.pos.z);
          if (K.Characters && K.Characters.applyRealisticGait) {
            K.Characters.applyRealisticGait(staff.rig, 0, 0, t, { blend: 0, skipRightArm: true });
          }
          staff.rig.leftArm.shoulder.rotation.set(-2.75, 0, 0.25);
          staff.rig.leftArm.elbow.rotation.set(-0.35, 0, 0);
          staff.rig.rightArm.shoulder.rotation.set(-2.75, 0, -0.25);
          staff.rig.rightArm.elbow.rotation.set(-0.35, 0, 0);
          return;
        }

        const moveStaffTo = (tgt, spd, panicRun = false) => {
          const dx = tgt.x - staff.pos.x, dz = tgt.z - staff.pos.z;
          const d = Math.hypot(dx, dz);
          if (d <= 0.42) return true;
          staff.pos.x += (dx / d) * spd * dt;
          staff.pos.z += (dz / d) * spd * dt;
          if (K.Physics && K.Physics.resolveCircleWorld) {
            K.Physics.resolveCircleWorld(staff.pos, staff.r || 0.36, null, staff.pos.y || 0, false);
          }
          staff.pos.y = this.isInsideClinic(staff.pos) ? 0.18 : (K.Riverfront ? K.Riverfront.getGroundInfo(staff.pos.x, staff.pos.z, 1.0).y : 0.125);
          staff.rig.root.position.copy(staff.pos);
          staff.rig.root.rotation.y = Math.atan2(dx, dz);
          staff.walkCycle += dt * (panicRun ? 9.8 : (2.0 + spd * 1.4));
          if (K.Characters && K.Characters.applyRealisticGait) {
            K.Characters.applyRealisticGait(staff.rig, staff.walkCycle, spd, t, { blend: 1, skipRightArm: isComp && !panicRun });
          }
          if (isComp && !panicRun) {
            staff.rig.rightArm.shoulder.rotation.x = -0.82;
            staff.rig.rightArm.elbow.rotation.x = -0.68;
          }
          return false;
        };

        // C. Doorway-Accurate Evacuation & Calm Return State Machine!
        if (staff.aiState === 'flee_door_in') {
          staff.panicTimer = Math.max(0, (staff.panicTimer || 0) - dt);
          if (moveStaffTo(DOOR_IN, 4.4, true)) staff.aiState = 'flee_door_out';
          return;
        }
        if (staff.aiState === 'flee_door_out') {
          staff.panicTimer = Math.max(0, (staff.panicTimer || 0) - dt);
          if (moveStaffTo(DOOR_OUT, 4.6, true)) staff.aiState = 'flee_street';
          return;
        }
        if (staff.aiState === 'flee_street') {
          const gunOutNear = !!(K.Weapons && K.Weapons.isGunEquipped() && Math.hypot(K.Player.position.x - CLINIC_X, K.Player.position.z - CLINIC_Z) < 22);
          if (!gunOutNear) staff.panicTimer = Math.max(0, (staff.panicTimer || 0) - dt);
          const reached = moveStaffTo(staff.fleeGoal, 4.5, true);
          if (reached) {
            if (K.Characters && K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(staff.rig, 0, 0, t, { blend: 0 });
            staff.rig.root.rotation.y = Math.atan2(K.Player.position.x - staff.pos.x, K.Player.position.z - staff.pos.z);
          }
          if (staff.panicTimer <= 0 && !gunOutNear) {
            staff.aiState = 'return_door_out';
            this.sayStaff(staff, 'Khatra tal gaya... wapas hospital duty par chalte hain.', 3.2);
          }
          return;
        }
        if (staff.aiState === 'return_door_out') {
          if (moveStaffTo(DOOR_OUT, 2.2, false)) staff.aiState = 'return_door_in';
          return;
        }
        if (staff.aiState === 'return_door_in') {
          if (moveStaffTo(DOOR_IN, 2.0, false)) staff.aiState = 'duty';
          return;
        }

        // D. Normal Duty Inside Ward
        const dx = targetPos.x - staff.pos.x, dz = targetPos.z - staff.pos.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.25) {
          moveStaffTo(targetPos, isComp ? 2.15 : 1.55, false);
        } else {
          staff.rig.root.position.copy(staff.pos);
          staff.rig.root.rotation.y = faceYaw;
          if (K.Characters && K.Characters.applyRealisticGait) {
            K.Characters.applyRealisticGait(staff.rig, 0, 0, t, { blend: 0, skipRightArm: true });
          }
          if (treatingNow) {
            staff.rig.body.rotation.x = isComp ? 0.16 : 0.20;
            staff.rig.rightArm.shoulder.rotation.x = -1.15 + Math.sin(t * (isComp ? 4.6 : 3.2)) * 0.24;
            staff.rig.rightArm.elbow.rotation.x = -0.55;
            staff.rig.leftArm.shoulder.rotation.x = -0.75 + Math.cos(t * 2.8) * 0.14;
          } else {
            staff.rig.body.rotation.x = 0;
            staff.rig.rightArm.shoulder.rotation.x = isComp ? -0.78 : Math.sin(t * 1.8) * 0.06;
            staff.rig.rightArm.elbow.rotation.x = isComp ? -0.68 : -0.15;
          }
        }
      };

      if (activeBed) {
        stepStaff(this.doctor, activeBed.docStand, -Math.PI / 2, true, false);
        // Compounder alternates between fetching medicine at pharmacy & assisting beside the bed!
        this.compounder.fetchPhase = (this.compounder.fetchPhase + dt) % 7.0;
        const compTarget = this.compounder.fetchPhase < 2.2 ? MED_CABINET_POS : activeBed.compStand;
        const compYaw = this.compounder.fetchPhase < 2.2 ? Math.PI / 2 : 0;
        stepStaff(this.compounder, compTarget, compYaw, this.compounder.fetchPhase >= 2.2, true);
      } else {
        // Face player gently when player walks into FM / MF Hospital!
        const playerIn = this.isInsideClinic(K.Player.position);
        const docYaw = playerIn ? Math.atan2(K.Player.position.x - this.doctor.pos.x, K.Player.position.z - this.doctor.pos.z) : -Math.PI / 2;
        const compYaw = playerIn ? Math.atan2(K.Player.position.x - this.compounder.pos.x, K.Player.position.z - this.compounder.pos.z) : -Math.PI / 2;
        stepStaff(this.doctor, DOCTOR_HOME, docYaw, false, false);
        stepStaff(this.compounder, COMPOUNDER_HOME, compYaw, false, true);
      }

      // Live-refresh FM / MF Hospital modal if currently open!
      const mEl = document.getElementById('mfClinicModal');
      if (mEl && mEl.classList.contains('show') && Math.floor(t * 2) !== this._lastModalTick) {
        this._lastModalTick = Math.floor(t * 2);
        this.renderClinicModal();
      }
    }
  };

  K.MFClinic = MFClinic;
})(window.KALUPUR);
