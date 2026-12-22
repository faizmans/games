window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // =========================================================================
  // 1. LUXURY WARDROBE CATALOG (WORN DIRECTLY ON FAIZ — NO HERO SWAP!)
  // =========================================================================
  const OUTFIT_ORDER = ['casual', 'kandura', 'mafia', 'streetwear', 'f1suit'];

  const OUTFITS = {
    casual: {
      id: 'casual',
      name: 'Signature Casual',
      tag: 'DEFAULT',
      price: 0,
      desc: 'Faiz’s custom Kalupur kurta/shirt & trousers from Profile.'
    },
    kandura: {
      id: 'kandura',
      name: 'Emirati Kandura & Ghutra',
      tag: 'DUBAI ROYAL',
      price: 350,
      desc: 'Crisp white ankle-length Kandura with tarboosh, pure white Ghutra & jet-black Agal.'
    },
    mafia: {
      id: 'mafia',
      name: 'Classic Mafia Suit',
      tag: 'GODFATHER',
      price: 450,
      desc: 'Tailored charcoal pinstripe double-breasted suit, crimson silk tie, lapel rose & classic Fedora.'
    },
    streetwear: {
      id: 'streetwear',
      name: 'Luxury Streetwear',
      tag: 'BESPOKE',
      price: 300,
      desc: 'Tailored obsidian jacket over crisp white linen tee, straight denim, gold chain & Jordan sneakers.'
    },
    f1suit: {
      id: 'f1suit',
      name: '2026 F1 Race Suit (#3)',
      tag: 'MOTORSPORT',
      price: 500,
      desc: 'Oracle Red Bull Racing 2026 fireproof navy/crimson suit, carbon HANS collar & racing gloves.'
    }
  };

  // Displayable Supercar & Hero Vehicle Options for the 3-Car Rotating Showroom Turntables!
  const SHOWROOM_CARS = [
    { type: 'Bugatti',       label: 'Bugatti Chiron SS',        color: 0x1D4ED8 },
    { type: 'Lamborghini',   label: 'Lamborghini Aventador SVJ',color: 0x84CC16 },
    { type: 'Ferrari',       label: 'Ferrari SF90 Stradale',    color: 0xD40000 },
    { type: 'Porsche 911',   label: 'Porsche 911 GT3 RS',       color: 0xDC2626 },
    { type: 'McLaren',       label: 'McLaren 720S',             color: 0xF97316 },
    { type: 'Rolls-Royce',   label: 'Rolls-Royce Cullinan VIP', color: 0x111217 },
    { type: 'F1 Car',        label: 'Red Bull RB22 #3 (2026)',  color: 0x0E296B },
    { type: 'KTR Turbo Rixa',label: 'KTR Turbo Rixa #01',       color: 0xE29B47 },
    { type: 'Hypercar',      label: 'Amdavad Apex V12',         color: 0xE29B47 },
    { type: 'Superbike',     label: 'Kalupur Hayabusa GT',      color: 0xE85D04 }
  ];

  // Exact Verified Collision-Free Luxury Residence Constants
  const PENTHOUSE = {
    id: 'dubai_penthouse',
    city: 'dubai',
    name: 'Burj-View Sky Penthouse',
    price: 1200,
    x: 46, z: 102, w: 22, d: 18,
    floorY: 58.0, ceilY: 63.4, heliY: 63.8,
    lobbyPos: new THREE.Vector3(46, 0.14, 89.2),
    driveOutPos: new THREE.Vector3(46, 0.14, 82.0),
    driveOutYaw: 0,
    liftInPos: new THREE.Vector3(46, 58.0, 108.6),
    wardrobePos: new THREE.Vector3(38.5, 58.0, 106.5),
    rackPos: new THREE.Vector3(54.2, 58.0, 104.2),
    safePos: new THREE.Vector3(53.8, 58.0, 108.4),
    turntableSlots: [
      { x: 39.4, z: 97.4 },
      { x: 46.0, z: 97.4 },
      { x: 52.6, z: 97.4 }
    ],
    carScale: 0.92
  };

  const LOFT = {
    id: 'kalupur_loft',
    city: 'ahmedabad',
    name: 'Kalupur Tower Rooftop Loft',
    price: 800,
    x: -48, z: -56, w: 16, d: 12,
    floorY: 18.0, ceilY: 23.0, heliY: 23.4,
    lobbyPos: new THREE.Vector3(-48, 0.14, -47.2),
    driveOutPos: new THREE.Vector3(-48, 0.14, -42.0),
    driveOutYaw: Math.PI / 2,
    liftInPos: new THREE.Vector3(-48, 18.0, -51.6),
    wardrobePos: new THREE.Vector3(-53.6, 18.0, -52.2),
    rackPos: new THREE.Vector3(-42.0, 18.0, -54.0),
    safePos: new THREE.Vector3(-42.2, 18.0, -51.8),
    turntableSlots: [
      { x: -52.8, z: -58.6 },
      { x: -48.0, z: -58.6 },
      { x: -43.2, z: -58.6 }
    ],
    carScale: 0.72
  };

  // =========================================================================
  // 2. BESPOKE 3D OUTFIT RIG BUILDER FOR FAIZ (AND WARDROBE MANNEQUINS!)
  // =========================================================================
  function buildFaizOutfitRig(profile, outfitId) {
    const id = OUTFITS[outfitId] ? outfitId : 'casual';
    const skin = (profile && profile.skin) || '#d99b66';

    if (id === 'casual') {
      return K.Characters.createRealisticHumanRig({
        skin,
        shirt: (profile && profile.shirt) || '#D95D39',
        pants: (profile && profile.pants) || '#1E2430'
      });
    }

    if (id === 'kandura') {
      // Emirati Kandura + White Ghutra + Double-Cord Black Agal on Faiz!
      const rig = K.Characters.createRealisticHumanRig({
        skin, shirt: '#F8FAFC', pants: '#F8FAFC', hair: '#14151A'
      });
      const robeMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.48, metalness: 0.04 });
      const agalMat = new THREE.MeshStandardMaterial({ color: 0x09090B, roughness: 0.62 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 0.82, roughness: 0.22 });
      const ghutraMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.56, side: THREE.DoubleSide });

      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.245, 0.84, 14), robeMat);
      skirt.scale.set(1.12, 1, 0.82); skirt.position.y = 0.50; skirt.castShadow = true;
      rig.pelvisGrp.add(skirt);

      // Collar Tarboosh Tassel + Gold Collar Pin
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.014, 0.22, 6), robeMat);
      tassel.position.set(0.02, 1.44, 0.168);
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), goldMat);
      pin.position.set(0, 1.53, 0.165);
      rig.upperGrp.add(tassel, pin);

      // Crisp White Ghutra Drape + Black Agal Double Ring
      const gCap = new THREE.Mesh(new THREE.SphereGeometry(0.146, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), ghutraMat);
      gCap.position.set(0, 0.025, -0.005);
      const gDrape = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.195, 0.32, 12, 1, true, Math.PI * 0.32, Math.PI * 1.36), ghutraMat);
      gDrape.position.set(0, -0.10, -0.015);
      const ag1 = new THREE.Mesh(new THREE.TorusGeometry(0.126, 0.019, 8, 18), agalMat);
      ag1.rotation.x = Math.PI / 2 - 0.08; ag1.position.set(0, 0.112, -0.005);
      const ag2 = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.017, 8, 18), agalMat);
      ag2.rotation.x = Math.PI / 2 - 0.08; ag2.position.set(0, 0.136, -0.005);
      rig.headGrp.add(gCap, gDrape, ag1, ag2);
      return rig;
    }

    if (id === 'mafia') {
      // Classic Godfather Pinstripe Suit + Crimson Silk Tie + Pocket Rose + Black Fedora!
      const rig = K.Characters.createRealisticHumanRig({
        skin, shirt: '#14151A', pants: '#111217', hair: '#14151A'
      });
      const pinTex = K.Textures.makeCanvasTexture(128, 128, (ctx, W, H) => {
        ctx.fillStyle = '#14161D'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.26)';
        for (let x = 4; x < W; x += 12) ctx.fillRect(x, 0, 2, H);
      }, 'faiz_mafia_pinstripe');
      pinTex.wrapS = pinTex.wrapT = THREE.RepeatWrapping; pinTex.repeat.set(2, 2);
      const suitMat = new THREE.MeshStandardMaterial({ map: pinTex, roughness: 0.48, metalness: 0.12 });
      const whiteShirtMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.55 });
      const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xB91C1C, roughness: 0.35 });
      const hatMat = new THREE.MeshStandardMaterial({ color: 0x0B0C10, roughness: 0.65 });

      // Tailored Pinstripe Over-Jacket & Lapels
      const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.236, 0.210, 0.54, 14), suitMat);
      jacket.scale.set(1.16, 1, 0.78); jacket.position.y = 1.29; jacket.castShadow = true;
      rig.upperGrp.add(jacket);

      // Crisp White Dress Shirt V + Crimson Silk Tie + Iconic Red Lapel Rose!
      const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.03), whiteShirtMat);
      shirtV.position.set(0, 1.41, 0.165);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.29, 0.036), crimsonMat);
      tie.position.set(0, 1.38, 0.172);
      const rose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), crimsonMat);
      rose.position.set(0.105, 1.44, 0.172);
      rig.upperGrp.add(shirtV, tie, rose);

      // Classic Sculpted Mafia Fedora Hat with Crimson Hatband!
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.022, 18), hatMat);
      brim.position.set(0, 0.095, 0.01); brim.rotation.x = 0.08;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.145, 0.14, 14), hatMat);
      crown.position.set(0, 0.165, 0.0); crown.rotation.x = 0.08;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.146, 0.032, 14), crimsonMat);
      band.position.set(0, 0.115, 0.005); band.rotation.x = 0.08;
      rig.headGrp.add(brim, crown, band);
      return rig;
    }

    if (id === 'streetwear') {
      // Tailored Zara-Inspired Obsidian Bomber Jacket + Crisp White Linen Tee + Straight Denim + Jordan Sneakers!
      const rig = K.Characters.createRealisticHumanRig({
        skin, shirt: '#181A20', pants: '#273A54', hair: '#14151A'
      });
      const whiteTeeMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.65 });
      const jacketMat = new THREE.MeshStandardMaterial({ color: 0x16181F, roughness: 0.42, metalness: 0.15 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.90, roughness: 0.18 });
      const sneakerRed = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.42 });

      // Open Layered Overshirt / Bomber Panels over Crisp White Linen Tee
      const tee = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.04), whiteTeeMat);
      tee.position.set(0, 1.29, 0.158);
      [-0.14, 0.14].forEach((jx) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.50, 0.18), jacketMat);
        panel.position.set(jx, 1.29, 0.08);
        rig.upperGrp.add(panel);
      });
      // Subtle Metallic Chain Pendant + Aviator Shades
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.008, 6, 14, Math.PI), goldMat);
      chain.rotation.z = Math.PI; chain.position.set(0, 1.49, 0.175);
      rig.upperGrp.add(tee, chain);

      const shades = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.044, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x090D16, metalness: 0.92, roughness: 0.08 })
      );
      shades.position.set(0, 0.022, 0.125);
      rig.headGrp.add(shades);

      // Red & White High-Top Sneaker Accents on Ankles!
      [rig.leftLeg.ankle, rig.rightLeg.ankle].forEach((ank) => {
        const hiTop = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.075, 0.23), sneakerRed);
        hiTop.position.set(0, 0.005, 0.042);
        ank.add(hiTop);
      });
      return rig;
    }

    // f1suit: 2026 Oracle Red Bull Racing Fireproof Suit on Faiz (Open Face — Still Faiz!)
    const rig = K.Characters.createRealisticHumanRig({
      skin, shirt: '#0E296B', pants: '#0B1A44', hair: '#14151A'
    });
    const suitRed = new THREE.MeshStandardMaterial({ color: 0xE11D48, roughness: 0.32 });
    const suitYel = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.30 });
    const carbonH = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.35, metalness: 0.65 });

    [-0.21, 0.21].forEach((sx) => {
      const pipe = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.46, 0.14), suitRed);
      pipe.position.set(sx, 1.28, 0); rig.body.add(pipe);
      const shFlash = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.16), suitYel);
      shFlash.position.set(sx * 1.15, 1.54, 0); rig.body.add(shFlash);
    });

    const chestTex = K.Textures.makeCanvasTexture(128, 128, (ctx, W, H) => {
      ctx.fillStyle = '#0E296B'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath(); ctx.arc(W / 2, 34, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E11D48'; ctx.fillRect(14, 30, W - 28, 10);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 32px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('FAIZ #3', W / 2, 88);
    }, 'faiz_f1_suit_tex');
    const chestBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.26), new THREE.MeshBasicMaterial({ map: chestTex }));
    chestBadge.position.set(0, 1.37, 0.175); rig.body.add(chestBadge);
    const backBadge = chestBadge.clone();
    backBadge.position.set(0, 1.37, -0.175); backBadge.rotation.y = Math.PI; rig.body.add(backBadge);

    // Carbon HANS Device + Racing Cap on Faiz (Face visible so he stays unmistakably Faiz!)
    const hans = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 14), carbonH);
    hans.rotation.x = Math.PI / 2 + 0.15; hans.position.set(0, 1.56, 0.01); rig.body.add(hans);
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.144, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: 0x0E296B, roughness: 0.5 })
    );
    capDome.position.set(0, 0.032, 0);
    const capPeak = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.12), suitRed);
    capPeak.position.set(0, 0.055, 0.145); capPeak.rotation.x = 0.12;
    rig.headGrp.add(capDome, capPeak);

    return rig;
  }

  // =========================================================================
  // 3. SHARED 3D LUXURY RESIDENCE BUILDER (PENTHOUSE & KALUPUR ROOFTOP LOFT!)
  // =========================================================================
  function buildResidenceStructure(root, spec, isDubai, slotStore, carTypes) {
    const T = K.Textures;
    const g = new THREE.Group();
    g.position.set(spec.x, 0, spec.z);

    const towerMat = isDubai
      ? new THREE.MeshStandardMaterial({ color: 0x161B28, roughness: 0.16, metalness: 0.82, envMapIntensity: 1.5 })
      : new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#C89E74'), roughness: 0.78 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x7DD3FC, roughness: 0.06, metalness: 0.88, transparent: true, opacity: 0.24 });
    const marbleTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
      ctx.fillStyle = '#181A20'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.18)'; ctx.lineWidth = 2;
      for (let i = 0; i < W; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1.5;
      for (let k = 0; k < 14; k++) {
        ctx.beginPath(); ctx.moveTo((k * 41) % W, 0); ctx.lineTo((k * 83) % W, H); ctx.stroke();
      }
    }, 'luxury_marble_floor');
    marbleTex.wrapS = marbleTex.wrapT = THREE.RepeatWrapping; marbleTex.repeat.set(5, 4);
    const floorMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.18, metalness: 0.22 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111217, roughness: 0.35, metalness: 0.65 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 0.88, roughness: 0.20 });
    const orangeGlow = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
    const greenGlow = new THREE.MeshBasicMaterial({ color: 0x30D158 });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });

    // A. Main Tower Shaft below the Sky Penthouse / Rooftop Loft!
    const shaftH = spec.floorY;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(spec.w, shaftH, spec.d), towerMat);
    shaft.position.y = shaftH * 0.5; shaft.castShadow = true; shaft.receiveShadow = true; g.add(shaft);

    // Subtle Illuminated Architectural Corner Trim Strips up the tower
    [-spec.w / 2, spec.w / 2].forEach((cx) => {
      [-spec.d / 2, spec.d / 2].forEach((cz) => {
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.28, shaftH, 0.28), goldMat);
        trim.position.set(cx, shaftH * 0.5, cz); g.add(trim);
      });
    });

    // Ground-Floor VIP Lobby Canopy, Glowing Lift Ring & Signboard
    const frontZ = isDubai ? (-spec.d / 2) : (spec.d / 2);
    const frontSignDir = isDubai ? -1 : 1;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.35, 3.6), darkMat);
    canopy.position.set(0, 4.2, frontZ + frontSignDir * 1.8); g.add(canopy);
    const cStrip = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.10, 0.12), orangeGlow);
    cStrip.position.set(0, 4.02, frontZ + frontSignDir * 3.55); g.add(cStrip);

    const lobbyRing = new THREE.Mesh(
      new THREE.RingGeometry(1.7, 2.35, 28),
      new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
    );
    lobbyRing.rotation.x = -Math.PI / 2;
    lobbyRing.position.set(spec.lobbyPos.x - spec.x, 0.16, spec.lobbyPos.z - spec.z);
    g.add(lobbyRing);

    const lBoard = T.createShopBoard(
      isDubai ? 'BURJ-VIEW SKY PENTHOUSE' : 'KALUPUR TOWER ROOFTOP LOFT',
      isDubai ? '3-CAR TURNTABLE · WARDROBE · SAFE [T]' : 'PRIVATE SKY LOFT · 3-CAR SHOWROOM [T]',
      '#111217', '#D4AF37', isDubai ? 14.5 : 12.0, 2.2
    );
    lBoard.position.set(0, 5.8, frontZ + frontSignDir * 0.35);
    if (isDubai) lBoard.rotation.y = Math.PI;
    g.add(lBoard);

    // B. WALKABLE PANORAMIC GLASS-WALLED PENTHOUSE / LOFT SUITE!
    const fy = spec.floorY;
    const suiteH = spec.ceilY - spec.floorY;

    // Polished Obsidian Marble Floor Slab
    const suiteFloor = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.6, 0.45, spec.d + 0.6), floorMat);
    suiteFloor.position.y = fy - 0.22; suiteFloor.receiveShadow = true; g.add(suiteFloor);

    // Roof Slab + Landable Private Rooftop Helipad above!
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.8, 0.45, spec.d + 0.8), darkMat);
    roofSlab.position.y = spec.ceilY + 0.22; roofSlab.receiveShadow = true; g.add(roofSlab);

    const heliRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.0, 24),
      new THREE.MeshBasicMaterial({ color: 0xE85D04, side: THREE.DoubleSide })
    );
    heliRing.rotation.x = -Math.PI / 2; heliRing.position.y = spec.heliY + 0.05; g.add(heliRing);

    // Warm Recessed Architectural Ceiling LED Cove Strips
    [-spec.d * 0.24, spec.d * 0.24].forEach((cz) => {
      const led = new THREE.Mesh(new THREE.BoxGeometry(spec.w - 2.4, 0.08, 0.22), new THREE.MeshBasicMaterial({ color: 0xFFFBEB }));
      led.position.set(0, spec.ceilY - 0.06, cz); g.add(led);
    });

    // Panoramic Floor-to-Ceiling Glass Walls (North, South, East, West — Open Sky-View!)
    const nGlass = new THREE.Mesh(new THREE.BoxGeometry(spec.w, suiteH, 0.14), glassMat);
    nGlass.position.set(0, fy + suiteH * 0.5, -spec.d / 2 + 0.08); g.add(nGlass);
    const sGlass = new THREE.Mesh(new THREE.BoxGeometry(spec.w, suiteH, 0.14), glassMat);
    sGlass.position.set(0, fy + suiteH * 0.5, spec.d / 2 - 0.08); g.add(sGlass);
    const eGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, suiteH, spec.d), glassMat);
    eGlass.position.set(spec.w / 2 - 0.08, fy + suiteH * 0.5, 0); g.add(eGlass);
    const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, suiteH, spec.d), glassMat);
    wGlass.position.set(-spec.w / 2 + 0.08, fy + suiteH * 0.5, 0); g.add(wGlass);

    // Sleek Corner Mullion Columns framing the Burj Khalifa / Kalupur Tower panoramic view!
    [-spec.w / 2 + 0.18, spec.w / 2 - 0.18].forEach((mx) => {
      [-spec.d / 2 + 0.18, spec.d / 2 - 0.18].forEach((mz) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.36, suiteH, 0.36), darkMat);
        col.position.set(mx, fy + suiteH * 0.5, mz); g.add(col);
      });
    });

    // C. 3-CAR ILLUMINATED ROTATING TURNTABLE SHOWROOM PLATFORMS!
    const turntables = [];
    const discR = isDubai ? 2.65 : 2.05;
    spec.turntableSlots.forEach((sl, idx) => {
      const tg = new THREE.Group();
      tg.position.set(sl.x - spec.x, fy, sl.z - spec.z);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(discR, discR + 0.18, 0.20, 24), darkMat);
      base.position.y = 0.10; base.receiveShadow = true; tg.add(base);

      const glowRing = new THREE.Mesh(
        new THREE.TorusGeometry(discR + 0.04, 0.045, 6, 28),
        idx === 1 ? orangeGlow : cyanGlow
      );
      glowRing.rotation.x = Math.PI / 2; glowRing.position.y = 0.21; tg.add(glowRing);

      const pivot = new THREE.Group();
      pivot.position.y = 0.20;
      tg.add(pivot);
      g.add(tg);

      const entry = {
        slotIdx: idx,
        worldPos: new THREE.Vector3(sl.x, fy, sl.z),
        pivot,
        carMesh: null,
        carType: carTypes[idx] || (isDubai ? 'Bugatti' : 'F1 Car'),
        scale: spec.carScale,
        radius: discR
      };
      turntables.push(entry);
    });

    // D. WALKABLE LUXURY WARDROBE ALCOVE (4 ILLUMINATED 3D OUTFIT MANNEQUINS!)
    const wGrp = new THREE.Group();
    wGrp.position.set(spec.wardrobePos.x - spec.x, fy, spec.wardrobePos.z - spec.z);
    const wPlinth = new THREE.Mesh(new THREE.BoxGeometry(isDubai ? 5.6 : 4.2, 0.18, 1.35), darkMat);
    wPlinth.position.y = 0.09; wGrp.add(wPlinth);
    const wBack = new THREE.Mesh(new THREE.BoxGeometry(isDubai ? 5.6 : 4.2, 2.8, 0.12), darkMat);
    wBack.position.set(0, 1.4, 0.62); wGrp.add(wBack);
    const wBar = new THREE.Mesh(new THREE.BoxGeometry(isDubai ? 5.2 : 3.8, 0.06, 0.08), goldMat);
    wBar.position.set(0, 2.75, 0.45); wGrp.add(wBar);

    const manOffsets = isDubai ? [-1.95, -0.65, 0.65, 1.95] : [-1.42, -0.48, 0.48, 1.42];
    ['kandura', 'mafia', 'streetwear', 'f1suit'].forEach((oid, mi) => {
      const mRig = buildFaizOutfitRig({ skin: '#d99b66' }, oid);
      mRig.root.scale.setScalar(isDubai ? 0.88 : 0.78);
      mRig.root.position.set(manOffsets[mi], 0.18, 0.05);
      mRig.root.rotation.y = Math.PI; // Facing North into the room!
      wGrp.add(mRig.root);
    });

    const wSign = T.createShopBoard('LUXURY WARDROBE', 'KANDURA · MAFIA · STREETWEAR · F1 [T]', '#111217', '#D4AF37', isDubai ? 4.8 : 3.8, 0.72);
    wSign.position.set(0, 3.25, 0.50); wSign.rotation.y = Math.PI; wGrp.add(wSign);
    const wRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.25, 20), new THREE.MeshBasicMaterial({ color: 0xD4AF37, transparent: true, opacity: 0.78, side: THREE.DoubleSide }));
    wRing.rotation.x = -Math.PI / 2; wRing.position.set(0, 0.05, -1.6); wGrp.add(wRing);
    g.add(wGrp);

    // E. ILLUMINATED TACTICAL WEAPON RACK (EAST WALL)
    const rGrp = new THREE.Group();
    rGrp.position.set(spec.rackPos.x - spec.x, fy, spec.rackPos.z - spec.z);
    const peg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 3.2), darkMat);
    peg.position.set(0.65, 1.45, 0); rGrp.add(peg);
    const rLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.0), orangeGlow);
    rLed.position.set(0.55, 2.55, 0); rGrp.add(rLed);
    // Stylized gun silhouettes mounted horizontally along the obsidian pegboard
    [0.85, 1.35, 1.85].forEach((gy, gi) => {
      const gunBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 1.35 + gi * 0.35), new THREE.MeshStandardMaterial({ color: gi === 1 ? 0xD4AF37 : 0xCBD5E1, metalness: 0.85, roughness: 0.22 }));
      gunBar.position.set(0.50, gy, 0); rGrp.add(gunBar);
    });
    const rSign = T.createShopBoard('TACTICAL WEAPON RACK', 'FREE 100% MAX AMMO RESTOCK [T]', '#111217', '#E85D04', 3.0, 0.65);
    rSign.position.set(0.52, 2.95, 0); rSign.rotation.y = -Math.PI / 2; rGrp.add(rSign);
    const rRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 20), new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.78, side: THREE.DoubleSide }));
    rRing.rotation.x = -Math.PI / 2; rRing.position.set(-0.9, 0.05, 0); rGrp.add(rRing);
    g.add(rGrp);

    // F. ARMORED INSTANT CASH SAFE (SE CORNER)
    const sGrp = new THREE.Group();
    sGrp.position.set(spec.safePos.x - spec.x, fy, spec.safePos.z - spec.z);
    const vault = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 1.05), darkMat);
    vault.position.y = 0.725; vault.castShadow = true; sGrp.add(vault);
    const dial = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.035, 8, 16), goldMat);
    dial.position.set(0, 0.82, -0.54); sGrp.add(dial);
    const statusLed = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.04), greenGlow);
    statusLed.position.set(0, 1.24, -0.54); sGrp.add(statusLed);
    const sSign = T.createShopBoard('INSTANT CASH SAFE', 'COLLECT EMPIRE & VIP BONUS [T]', '#111217', '#30D158', 2.8, 0.62);
    sSign.position.set(0, 2.15, -0.2); sSign.rotation.y = Math.PI; sGrp.add(sSign);
    const sRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.15, 20), new THREE.MeshBasicMaterial({ color: 0x30D158, transparent: true, opacity: 0.78, side: THREE.DoubleSide }));
    sRing.rotation.x = -Math.PI / 2; sRing.position.set(0, 0.05, -1.4); sGrp.add(sRing);
    g.add(sGrp);

    // G. PRIVATE SKY-LIFT TERMINAL DOOR (SOUTH WALL)
    const liftDoor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 0.18), goldMat);
    liftDoor.position.set(spec.liftInPos.x - spec.x, fy + 1.4, spec.d / 2 - 0.16); g.add(liftDoor);
    const liftRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.25, 20), new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.82, side: THREE.DoubleSide }));
    liftRing.rotation.x = -Math.PI / 2; liftRing.position.set(spec.liftInPos.x - spec.x, fy + 0.05, spec.liftInPos.z - spec.z - 0.8); g.add(liftRing);
    const liftSign = T.createShopBoard('PRIVATE ELEVATOR', 'RIDE DOWN TO STREET [T]', '#111217', '#38BDF8', 2.6, 0.58);
    liftSign.position.set(spec.liftInPos.x - spec.x, fy + 3.25, spec.d / 2 - 0.25); liftSign.rotation.y = Math.PI; g.add(liftSign);

    root.add(g);

    // Height-aware solid tower shaft collider ONLY below the penthouse/loft floor (y <= floorY - 1.5m) so the suite & helipad above are 100% walkable!
    K.Physics.addStaticBox(spec.x, spec.z, spec.w, spec.d, spec.floorY - 1.5);

    slotStore.push(...turntables);
    return g;
  }

  // =========================================================================
  // 4. K.LUXURY CONTROLLER (STATE, SAVE/LOAD, PHYSICS, MODALS & UPDATE LOOP!)
  // =========================================================================
  const Luxury = {
    outfits: OUTFITS,
    outfitOrder: OUTFIT_ORDER,
    showroomCatalog: SHOWROOM_CARS,
    penthouse: PENTHOUSE,
    loft: LOFT,

    activeOutfit: 'casual',
    unlockedOutfits: { casual: true },
    ownedPenthouse: false,
    ownedLoft: false,
    dubaiTurntableTypes: ['Bugatti', 'Lamborghini', 'Ferrari'],
    amdTurntableTypes: ['F1 Car', 'Porsche 911', 'KTR Turbo Rixa'],

    dubaiTurntables: [],
    amdTurntables: [],
    builtAhmedabad: false,
    builtDubai: false,
    vipSafeBonus: 750,
    vipSafeTimer: 0,
    activeResModal: null,
    wardrobeModal: null,
    showroomModal: null,

    initProfile(profile) {
      if (!profile) return;
      this.activeOutfit = (profile.activeOutfit && OUTFITS[profile.activeOutfit]) ? profile.activeOutfit : 'casual';
      this.unlockedOutfits = { casual: true, ...(profile.unlockedOutfits || {}) };
      this.ownedPenthouse = !!profile.ownedPenthouse;
      this.ownedLoft = !!profile.ownedLoft;
      if (Array.isArray(profile.dubaiTurntableTypes) && profile.dubaiTurntableTypes.length === 3) {
        this.dubaiTurntableTypes = profile.dubaiTurntableTypes.slice();
      }
      if (Array.isArray(profile.amdTurntableTypes) && profile.amdTurntableTypes.length === 3) {
        this.amdTurntableTypes = profile.amdTurntableTypes.slice();
      }
    },

    exportSaveData() {
      return {
        activeOutfit: this.activeOutfit,
        unlockedOutfits: { ...this.unlockedOutfits },
        ownedPenthouse: this.ownedPenthouse,
        ownedLoft: this.ownedLoft,
        dubaiTurntableTypes: this.dubaiTurntableTypes.slice(),
        amdTurntableTypes: this.amdTurntableTypes.slice()
      };
    },

    buildAhmedabad(ahmedabadRoot) {
      if (this.builtAhmedabad || !ahmedabadRoot) return;
      this.builtAhmedabad = true;
      this.amdTurntables = [];
      buildResidenceStructure(ahmedabadRoot, LOFT, false, this.amdTurntables, this.amdTurntableTypes);
      this.amdTurntables.forEach((tt, idx) => this.mountTurntableCar(tt, this.amdTurntableTypes[idx]));
    },

    buildDubai(dubaiRoot) {
      if (this.builtDubai || !dubaiRoot) return;
      this.builtDubai = true;
      this.dubaiTurntables = [];
      buildResidenceStructure(dubaiRoot, PENTHOUSE, true, this.dubaiTurntables, this.dubaiTurntableTypes);
      this.dubaiTurntables.forEach((tt, idx) => this.mountTurntableCar(tt, this.dubaiTurntableTypes[idx]));
    },

    mountTurntableCar(tt, carType) {
      if (!tt || !tt.pivot) return;
      if (tt.carMesh) {
        if (K.Perf) K.Perf.disposeObject(tt.carMesh); else tt.pivot.remove(tt.carMesh);
        tt.carMesh = null;
      }
      const entry = SHOWROOM_CARS.find((c) => c.type === carType) || SHOWROOM_CARS[0];
      let mesh;
      if (entry.type === 'KTR Turbo Rixa') mesh = K.Vehicles.buildKtrTurboRixaMesh();
      else mesh = K.Vehicles.buildDetailedVehicleMesh(entry.type, entry.color);
      mesh.scale.setScalar(tt.scale || 0.9);
      mesh.position.set(0, 0.02, 0);
      tt.pivot.add(mesh);
      tt.carMesh = mesh;
      tt.carType = entry.type;
    },

    setTurntableCar(city, slotIdx, carType) {
      const arr = city === 'dubai' ? this.dubaiTurntableTypes : this.amdTurntableTypes;
      const tts = city === 'dubai' ? this.dubaiTurntables : this.amdTurntables;
      if (slotIdx < 0 || slotIdx > 2) return;
      arr[slotIdx] = carType;
      if (tts[slotIdx]) this.mountTurntableCar(tts[slotIdx], carType);
      if (K.UI) K.UI.saveGame();
      this.renderShowroomModal();
      const spec = SHOWROOM_CARS.find((c) => c.type === carType);
      if (K.UI && spec) K.UI.showToast(`Turntable #${slotIdx + 1} updated to ${spec.label}!`);
    },

    driveOutFromTurntable(slotIdx) {
      const inDxb = !!(K.World && K.World.isDubai());
      const res = inDxb ? PENTHOUSE : LOFT;
      const carType = (inDxb ? this.dubaiTurntableTypes : this.amdTurntableTypes)[slotIdx] || 'Bugatti';
      if (this.showroomModal) { try { this.showroomModal.hide(); } catch (_) {} }
      if (K.Player.currentVehicle) K.Player.toggleVehicle();

      // Teleport smoothly down to street valet plaza, spawn that exact car & board it immediately!
      K.Player.position.set(res.driveOutPos.x, res.driveOutPos.y, res.driveOutPos.z);
      K.Player.rotationY = res.driveOutYaw;
      K.Player.vel.set(0, 0, 0); K.Player.vy = 0; K.Player.isGrounded = true;
      if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);

      K.Player.spawnAnyVehicle(carType);
      const spawned = K.Player.spawnedVehicles[K.Player.spawnedVehicles.length - 1];
      if (spawned) {
        spawned.position.set(res.driveOutPos.x, res.driveOutPos.y, res.driveOutPos.z);
        spawned.rotationY = res.driveOutYaw;
        if (spawned.mesh) { spawned.mesh.position.copy(spawned.position); spawned.mesh.rotation.set(0, res.driveOutYaw, 0, 'YXZ'); }
        // Board the exact newly spawned turntable supercar directly (never grabs a passing traffic car!)
        K.Player.position.set(res.driveOutPos.x + 1.4, res.driveOutPos.y, res.driveOutPos.z);
        K.Player.toggleVehicle(spawned);
      }
      if (K.Main && K.Main.recenterCamera) K.Main.recenterCamera();
    },

    // =========================================================================
    // ACCURATE 3D ELEVATION, INTERIOR DETECTION & WALL CONTAINMENT PHYSICS!
    // =========================================================================
    getGroundInfo(city, x, z, currentY = 0) {
      const res = city === 'dubai' ? PENTHOUSE : LOFT;
      const hw = res.w * 0.5 + 0.4, hd = res.d * 0.5 + 0.4;
      if (Math.abs(x - res.x) <= hw && Math.abs(z - res.z) <= hd) {
        if (currentY >= res.heliY - 1.6) {
          return { y: res.heliY, slopeX: 0, slopeZ: 0, surface: `${res.id}_helipad` };
        }
        if (currentY >= res.floorY - 2.5 && currentY < res.ceilY + 0.4) {
          return { y: res.floorY, slopeX: 0, slopeZ: 0, surface: res.id };
        }
      }
      return null;
    },

    isInsideResidence(pos) {
      if (!pos) return null;
      const inDxb = !!(K.World && K.World.isDubai());
      const res = inDxb ? PENTHOUSE : LOFT;
      const hw = res.w * 0.5 + 0.5, hd = res.d * 0.5 + 0.5;
      if (pos.y >= res.floorY - 1.5 && pos.y <= res.ceilY + 0.1 && Math.abs(pos.x - res.x) <= hw && Math.abs(pos.z - res.z) <= hd) {
        return res;
      }
      return null;
    },

    // Keep player safely inside panoramic glass walls & around rotating car turntables (zero clipping!)
    constrainPlayerInside(pos, r = 0.36) {
      const res = this.isInsideResidence(pos);
      if (!res) return false;
      let hit = false;
      const minX = res.x - res.w * 0.5 + r + 0.25;
      const maxX = res.x + res.w * 0.5 - r - 0.25;
      const minZ = res.z - res.d * 0.5 + r + 0.25;
      const maxZ = res.z + res.d * 0.5 - r - 0.25;
      if (pos.x < minX) { pos.x = minX; hit = true; }
      if (pos.x > maxX) { pos.x = maxX; hit = true; }
      if (pos.z < minZ) { pos.z = minZ; hit = true; }
      if (pos.z > maxZ) { pos.z = maxZ; hit = true; }

      // Push cleanly around the 3 rotating car turntables!
      const tts = res.city === 'dubai' ? this.dubaiTurntables : this.amdTurntables;
      for (let i = 0; i < tts.length; i++) {
        const tt = tts[i];
        const dx = pos.x - tt.worldPos.x, dz = pos.z - tt.worldPos.z;
        const minD = tt.radius + r - 0.15;
        const dSq = dx * dx + dz * dz;
        if (dSq < minD * minD) {
          const d = Math.sqrt(dSq) || 0.001;
          pos.x = tt.worldPos.x + (dx / d) * minD;
          pos.z = tt.worldPos.z + (dz / d) * minD;
          hit = true;
        }
      }
      return hit;
    },

    // Unified Context Trigger Detector for Both Cities (Lobby Buy/Enter + Inside Wardrobe, Rack, Safe, Turntables, Lift!)
    getContextAction(pos) {
      if (!pos) return null;
      const inDxb = !!(K.World && K.World.isDubai());
      const res = inDxb ? PENTHOUSE : LOFT;
      const owned = inDxb ? this.ownedPenthouse : this.ownedLoft;

      // 1. Inside the Residence Suite
      if (this.isInsideResidence(pos)) {
        if (Math.hypot(pos.x - res.wardrobePos.x, pos.z - res.wardrobePos.z) < 3.4) {
          return { kind: 'wardrobe', res, desktop: 'Open Luxury Wardrobe (Kandura · Mafia · Streetwear · F1)', mobile: 'Luxury Wardrobe' };
        }
        if (Math.hypot(pos.x - res.rackPos.x, pos.z - res.rackPos.z) < 3.2) {
          return { kind: 'rack', res, desktop: 'Tactical Weapon Rack — Free 100% Max Ammo Restock', mobile: 'Weapon Rack Ammo' };
        }
        if (Math.hypot(pos.x - res.safePos.x, pos.z - res.safePos.z) < 3.0) {
          const total = (K.Businesses ? K.Businesses.vaultCash : 0) + this.vipSafeBonus;
          return { kind: 'safe', res, desktop: `Open Instant Cash Safe (Collect ₹${total})`, mobile: `Cash Safe (₹${total})` };
        }
        const tts = inDxb ? this.dubaiTurntables : this.amdTurntables;
        for (let i = 0; i < tts.length; i++) {
          if (Math.hypot(pos.x - tts[i].worldPos.x, pos.z - tts[i].worldPos.z) < tts[i].radius + 1.8) {
            return { kind: 'showroom', res, slotIdx: i, desktop: `3-Car Turntable Showroom (Swap or Drive Out)`, mobile: '3-Car Showroom' };
          }
        }
        if (Math.hypot(pos.x - res.liftInPos.x, pos.z - res.liftInPos.z) < 3.2) {
          return { kind: 'lift_down', res, desktop: `Take Private Lift Down to ${inDxb ? 'Downtown Burj Blvd' : 'Kalupur Street'}`, mobile: 'Lift to Street' };
        }
        return null;
      }

      // 2. Ground Lobby Entrance
      if (pos.y < 3.5 && Math.hypot(pos.x - res.lobbyPos.x, pos.z - res.lobbyPos.z) < 5.5) {
        if (owned) {
          return { kind: 'lift_up', res, desktop: `Enter Your ${res.name} (Private Sky-Lift)`, mobile: `Enter ${inDxb ? 'Penthouse' : 'Kalupur Loft'}` };
        }
        return { kind: 'buy_res', res, desktop: `Buy ${res.name} (₹${res.price}) · 3-Car Turntable & Wardrobe`, mobile: `Buy ${inDxb ? 'Penthouse' : 'Loft'} (₹${res.price})` };
      }
      return null;
    },

    executeContextAction(pos) {
      const act = this.getContextAction(pos);
      if (!act) return false;
      if (act.kind === 'buy_res') {
        this.buyOrEnterResidence(act.res.city);
      } else if (act.kind === 'lift_up') {
        this.enterResidence(act.res.city);
      } else if (act.kind === 'lift_down') {
        this.exitResidence(act.res.city);
      } else if (act.kind === 'wardrobe') {
        this.openWardrobeModal();
      } else if (act.kind === 'showroom') {
        this.openShowroomModal();
      } else if (act.kind === 'rack') {
        this.useWeaponRack();
      } else if (act.kind === 'safe') {
        this.collectCashSafe();
      }
      return true;
    },

    buyOrEnterResidence(city) {
      const isDxb = city === 'dubai';
      const res = isDxb ? PENTHOUSE : LOFT;
      const owned = isDxb ? this.ownedPenthouse : this.ownedLoft;
      if (owned) {
        this.enterResidence(city);
        return true;
      }
      const vipFree = !!(K.Cheats && K.Cheats.godMode);
      const cost = vipFree ? 0 : res.price;
      if (K.Player.cash < cost) {
        if (K.UI) K.UI.showToast(`Need ₹${cost} to purchase ${res.name}! (Earn cash via missions/safes or use HESOYAM)`);
        return false;
      }
      K.Player.cash -= cost;
      if (isDxb) this.ownedPenthouse = true;
      else this.ownedLoft = true;
      if (K.AudioFX) K.AudioFX.missionComplete();
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast(`PURCHASED ${res.name.toUpperCase()}! Welcome home, Faiz!`);
      }
      this.enterResidence(city);
      return true;
    },

    enterResidence(city) {
      const isDxb = city === 'dubai';
      const res = isDxb ? PENTHOUSE : LOFT;
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      if (K.Aviation && K.Aviation.skydiving) K.Aviation.endSkydive();
      if (K.Superheroes) K.Superheroes.isFlying = false;
      K.Player.position.set(res.liftInPos.x, res.floorY, res.liftInPos.z - 1.6);
      K.Player.vel.set(0, 0, 0); K.Player.vy = 0; K.Player.isGrounded = true;
      K.Player.rotationY = Math.PI; // Facing North straight toward the 3-Car Turntable & Burj Khalifa / Kalupur Tower!
      if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);
      if (K.Main && K.Main.recenterCamera) K.Main.recenterCamera();
      if (K.AudioFX) K.AudioFX.fountainChime();
      if (K.UI) K.UI.showToast(`${res.name} — Explore your 3-Car Turntable, Wardrobe, Weapon Rack & Cash Safe!`);
    },

    exitResidence(city) {
      const isDxb = city === 'dubai';
      const res = isDxb ? PENTHOUSE : LOFT;
      K.Player.position.set(res.lobbyPos.x, 0.14, res.lobbyPos.z);
      K.Player.vel.set(0, 0, 0); K.Player.vy = 0; K.Player.isGrounded = true;
      if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);
      if (K.Main && K.Main.recenterCamera) K.Main.recenterCamera();
      if (K.AudioFX) K.AudioFX.fountainChime();
    },

    // =========================================================================
    // OUTFIT EQUIP / UNLOCK, WEAPON RACK & INSTANT CASH SAFE LOGIC
    // =========================================================================
    unlockOrEquipOutfit(outfitId) {
      const sp = OUTFITS[outfitId];
      if (!sp) return false;
      if (!this.unlockedOutfits[outfitId]) {
        const vipFree = !!(K.Cheats && K.Cheats.godMode);
        const cost = vipFree ? 0 : sp.price;
        if (K.Player.cash < cost) {
          if (K.UI) K.UI.showToast(`Need ₹${cost} to unlock ${sp.name}!`);
          return false;
        }
        K.Player.cash -= cost;
        this.unlockedOutfits[outfitId] = true;
        if (K.AudioFX) K.AudioFX.cash();
      }
      this.activeOutfit = outfitId;
      // Ensure we are on Faiz (without losing his identity!) so the outfit appears immediately!
      if (K.Superheroes && K.Superheroes.activeHeroId) {
        K.Superheroes.equipHero(null, true);
      } else if (K.Player && K.UI && K.UI.profile) {
        K.Player.buildAvatar(K.UI.profile);
      }
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast(`Faiz is now wearing: ${sp.name}!`);
      }
      this.renderWardrobeModal();
      return true;
    },

    useWeaponRack() {
      if (!K.Weapons) return;
      let ownedAny = false;
      K.Weapons.order.forEach((id) => {
        if (K.Weapons.owned[id]) {
          ownedAny = true;
          const sp = K.Weapons.catalog[id];
          K.Weapons.magAmmo[id] = sp.magSize;
          K.Weapons.reserveAmmo[id] = sp.maxReserve;
        }
      });
      if (!ownedAny) {
        K.Weapons.grantWeapon('pistol', true, true);
        K.Weapons.grantWeapon('deagle', false, true);
        if (K.UI) K.UI.showToast('Weapon Rack unlocked complimentary 9mm Pistol & Desert Eagle .50 AE + Max Ammo!');
      } else {
        if (K.UI) K.UI.showToast('Tactical Weapon Rack: 100% Max Ammo refilled across all owned firearms!');
      }
      if (K.AudioFX && K.AudioFX.gunReload) K.AudioFX.gunReload();
      K.Weapons.syncHUD();
      if (K.UI) K.UI.saveGame();
    },

    collectCashSafe() {
      let total = 0;
      if (K.Businesses && K.Businesses.vaultCash > 0) {
        total += K.Businesses.vaultCash;
        K.Businesses.vaultCash = 0;
      }
      if (this.vipSafeBonus > 0) {
        total += this.vipSafeBonus;
        this.vipSafeBonus = 0;
      }
      if (total <= 0) {
        if (K.UI) K.UI.showToast('Cash Safe is empty right now — next VIP dividend ready soon!');
        return;
      }
      K.Player.cash += total;
      if (K.AudioFX) K.AudioFX.cash();
      if (K.UI) {
        K.UI.saveGame();
        K.UI.triggerStuntBonus('SAFE COLLECTED', total, 'VIP Penthouse Cash Safe');
      }
    },

    // =========================================================================
    // APPLE PRO DARK MODALS (WARDROBE & 3-CAR TURNTABLE SHOWROOM)
    // =========================================================================
    openWardrobeModal() {
      this.renderWardrobeModal();
      const el = document.getElementById('wardrobeModal');
      if (el && typeof bootstrap !== 'undefined') {
        if (!this.wardrobeModal) this.wardrobeModal = new bootstrap.Modal(el);
        this.wardrobeModal.show();
      }
    },

    renderWardrobeModal() {
      const box = document.getElementById('wardrobe-outfits-list');
      const cashEl = document.getElementById('wardrobe-wallet-val');
      if (cashEl) cashEl.textContent = `₹${K.Player.cash}`;
      if (!box) return;
      box.innerHTML = '';
      OUTFIT_ORDER.forEach((id) => {
        const sp = OUTFITS[id];
        const unlocked = !!this.unlockedOutfits[id];
        const active = this.activeOutfit === id && !(K.Superheroes && K.Superheroes.activeHeroId);
        const row = document.createElement('div');
        row.className = 'list-tile d-flex justify-content-between align-items-center gap-2 py-2 px-2';
        if (active) row.style.borderColor = '#E85D04';
        row.innerHTML = `
          <div class="min-w-0">
            <div class="d-flex align-items-center gap-2">
              <span class="small fw-semibold text-light">${sp.name}</span>
              <span class="badge pro-pill pro-pill-neutral font-mono">${sp.tag}</span>
            </div>
            <div class="text-secondary" style="font-size:0.66rem;">${sp.desc}</div>
          </div>
          <button type="button" class="btn btn-sm ${active ? 'zyrac-btn-orange' : unlocked ? 'btn-sandstone' : 'btn-subtle'} font-mono flex-shrink-0 px-2 py-1" style="font-size:0.68rem;">
            ${active ? 'Wearing' : unlocked ? 'Wear' : `₹${sp.price}`}
          </button>`;
        row.querySelector('button').addEventListener('click', () => this.unlockOrEquipOutfit(id));
        box.appendChild(row);
      });
    },

    openShowroomModal() {
      this.renderShowroomModal();
      const el = document.getElementById('showroomModal');
      if (el && typeof bootstrap !== 'undefined') {
        if (!this.showroomModal) this.showroomModal = new bootstrap.Modal(el);
        this.showroomModal.show();
      }
    },

    renderShowroomModal() {
      const inDxb = !!(K.World && K.World.isDubai());
      const city = inDxb ? 'dubai' : 'ahmedabad';
      const arr = inDxb ? this.dubaiTurntableTypes : this.amdTurntableTypes;
      const box = document.getElementById('showroom-slots-list');
      const titleEl = document.getElementById('showroom-modal-title');
      if (titleEl) titleEl.textContent = inDxb ? 'BURJ-VIEW 3-CAR TURNTABLE' : 'KALUPUR LOFT 3-CAR TURNTABLE';
      if (!box) return;
      box.innerHTML = '';

      arr.forEach((carType, idx) => {
        const cur = SHOWROOM_CARS.find((c) => c.type === carType) || SHOWROOM_CARS[0];
        const card = document.createElement('div');
        card.className = 'list-tile p-2';
        const optsHtml = SHOWROOM_CARS.map((c) => `<option value="${c.type}" ${c.type === cur.type ? 'selected' : ''}>${c.label}</option>`).join('');
        card.innerHTML = `
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="font-mono small fw-bold text-warning">TURNTABLE #${idx + 1}</span>
            <button type="button" class="btn btn-sm btn-sandstone py-0 px-2 fw-semibold" style="font-size:0.68rem;" data-drive>Drive Out</button>
          </div>
          <select class="form-select form-select-sm bg-dark border-secondary text-light" style="font-size:0.74rem;" data-pick>${optsHtml}</select>`;
        card.querySelector('[data-pick]').addEventListener('change', (e) => this.setTurntableCar(city, idx, e.target.value));
        card.querySelector('[data-drive]').addEventListener('click', () => this.driveOutFromTurntable(idx));
        box.appendChild(card);
      });
    },

    closeModals() {
      if (this.wardrobeModal) { try { this.wardrobeModal.hide(); } catch (_) {} }
      if (this.showroomModal) { try { this.showroomModal.hide(); } catch (_) {} }
    },

    update(dt) {
      // Passive VIP Residence Safe dividend (+₹750 every 90s when owning Penthouse or Loft!)
      if (this.ownedPenthouse || this.ownedLoft) {
        this.vipSafeTimer += dt;
        if (this.vipSafeTimer >= 90) {
          this.vipSafeTimer = 0;
          this.vipSafeBonus = Math.min(3000, this.vipSafeBonus + 750);
        }
      }

      // Rotate the 3 Showroom Car Turntables smoothly when player is inside their residence!
      const inRes = this.isInsideResidence(K.Player ? K.Player.position : null);
      if (inRes) {
        const tts = inRes.city === 'dubai' ? this.dubaiTurntables : this.amdTurntables;
        for (let i = 0; i < tts.length; i++) {
          if (tts[i].pivot) tts[i].pivot.rotation.y += dt * 0.44;
        }
        // Physical interior glass wall & turntable containment
        if (K.Player && !K.Player.currentVehicle) {
          this.constrainPlayerInside(K.Player.position, K.Player.r || 0.36);
        }
      }
    }
  };

  K.Luxury = Luxury;
  K.Luxury.buildFaizOutfitRig = buildFaizOutfitRig;
})(window.KALUPUR);
