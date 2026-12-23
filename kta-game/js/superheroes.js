window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const SALMAN_DIALOGUES = [
    'Main aa jaun kya apni par?! Bahar mil tu!',
    'Swagat nahi karoge hamara Kalupur mein?!',
    'Ek baar jo maine commitment kar di, phir apne aap ki bhi nahi sunta!',
    'Bahar mil! Footpath se door rehna — gaadi driver chala raha hai!',
    'Bhai dil mein aate hain, samajh mein nahi — ab bahar mil!',
    'Aaj gaadi tera Bhai chalayega... nahi ruk, driver chalayega!'
  ];

  const SALMAN_POWER_SHOUTS = [
    'MAIN AA JAUN KYA APNI PAR?!',
    'BAHAR MIL TU! ABHI BATATA HOON!',
    'SWAGAT NAHI KAROGE HAMARA?!',
    'COMMITMENT KAR DI TOH KAR DI!!',
    'DRIVER CHALA RAHA THA SIR!'
  ];

  const HERO_ROSTER = [
    // === BOLLYWOOD MEGASTAR CAMEO (1) ===
    {
      id: 'salman_khan', name: 'Salman Khan (Bhaijaan)', universe: 'Bollywood', area: 'Kalupur Tower Chowk',
      x: -10.5, z: -53.2, scale: 1.08, speedMult: 1.46, jumpMult: 1.65, canFly: false,
      skin: '#d99b66', shirt: '#141519', pants: '#1E3A5F', hair: '#111216', accent: '#22D3EE',
      powerName: 'Main Aa Jaun Apni Par!', transformName: 'Bahar Mil! (SUV & Flex)',
      powerType: 'bhaijaan', powerColor: 0x22D3EE,
      quote: 'Main aa jaun kya apni par?! Bahar mil tu — Swagat nahi karoge hamara!'
    },
    // === FORMULA 1 WORLD CHAMPION (1) ===
    {
      id: 'max_verstappen', name: 'Max Verstappen #3', universe: 'F1', area: 'Kalupur Tower Chowk',
      x: -20.2, z: -55.2, scale: 1.02, speedMult: 1.38, jumpMult: 1.25, canFly: false,
      skin: '#f1c27d', shirt: '#0E296B', pants: '#0B1A44', hair: '#C8A165', accent: '#FACC15',
      powerName: 'Summon RB22 #3', powerType: 'f1_summon', powerColor: 0xE11D48,
      quote: 'Simply lovely! Let’s push the RB22 #3 through Kalupur in Straight Mode!'
    },
    // === MARVEL HEROES (14) ===
    {
      id: 'ironman', name: 'Iron Man', universe: 'Marvel', area: 'Kalupur Tower',
      x: -4, z: -56, scale: 1.04, speedMult: 1.45, jumpMult: 1.5, canFly: true,
      skin: '#FACC15', shirt: '#B91C1C', pants: '#991B1B', hair: '#B91C1C', accent: '#38BDF8',
      powerName: 'Repulsor Beam', powerType: 'beam', powerColor: 0x38BDF8,
      quote: 'JARVIS, scan Kalupur Tower — arc reactor at 100%!'
    },
    {
      id: 'spiderman', name: 'Spider-Man', universe: 'Marvel', area: 'Tankshal City Market',
      x: -102, z: 68, scale: 0.98, speedMult: 1.55, jumpMult: 2.15, canFly: false,
      skin: '#DC2626', shirt: '#DC2626', pants: '#1D4ED8', hair: '#DC2626', accent: '#FFFFFF',
      powerName: 'Web-Zip Blast', powerType: 'web', powerColor: 0xF8FAFC,
      quote: 'Friendly neighborhood Spider-Man swinging over Tankshal!'
    },
    {
      id: 'thor', name: 'Thor', universe: 'Marvel', area: 'Swaminarayan Mandir',
      x: -136, z: -64, scale: 1.12, speedMult: 1.35, jumpMult: 1.65, canFly: true,
      skin: '#F1C27D', shirt: '#1E293B', pants: '#0F172A', hair: '#FACC15', accent: '#38BDF8', cape: '#B91C1C',
      powerName: 'Mjolnir Lightning', powerType: 'lightning', powerColor: 0x7DD3FC,
      quote: 'By Odin’s beard! Kalupur’s heritage shines like Asgard!'
    },
    {
      id: 'hulk', name: 'Hulk', universe: 'Marvel', area: 'Kalupur Chokha & Shak Market',
      x: -56, z: -146, scale: 1.48, speedMult: 1.35, jumpMult: 2.45, canFly: false,
      skin: '#22C55E', shirt: '#16A34A', pants: '#6B21A8', hair: '#111827', accent: '#4ADE80',
      powerName: 'Hulk Gamma Smash', powerType: 'shockwave', powerColor: 0x4ADE80,
      quote: 'HULK SMASH TRAFFIC! Hulk like Kalupur chai too!'
    },
    {
      id: 'cap', name: 'Captain America', universe: 'Marvel', area: 'Panchkuva Darwaza',
      x: 58, z: 118, scale: 1.06, speedMult: 1.48, jumpMult: 1.65, canFly: false,
      skin: '#F1C27D', shirt: '#1D4ED8', pants: '#1E3A8A', hair: '#1D4ED8', accent: '#EF4444',
      powerName: 'Vibranium Shield Throw', powerType: 'shield', powerColor: 0xEF4444,
      quote: 'I can patrol Kalupur all day!'
    },
    {
      id: 'strange', name: 'Doctor Strange', universe: 'Marvel', area: 'Moti Baluchwad Pol',
      x: 34, z: -74, scale: 1.02, speedMult: 1.3, jumpMult: 1.5, canFly: true,
      skin: '#F1C27D', shirt: '#1E3A8A', pants: '#0F172A', hair: '#18181B', accent: '#F97316', cape: '#DC2626',
      powerName: 'Eldritch Magic Blast', powerType: 'shockwave', powerColor: 0xF97316,
      quote: 'I checked 14,000,605 timelines — Kalupur wins every time!'
    },
    {
      id: 'panther', name: 'Black Panther', universe: 'Marvel', area: 'Sindhi Market',
      x: 142, z: 102, scale: 1.04, speedMult: 1.72, jumpMult: 1.95, canFly: false,
      skin: '#111318', shirt: '#111318', pants: '#090A0F', hair: '#111318', accent: '#A855F7',
      powerName: 'Vibranium Kinetic Pulse', powerType: 'shockwave', powerColor: 0xA855F7,
      quote: 'Wakanda Forever — Sindhi Market textiles are royalty!'
    },
    {
      id: 'deadpool', name: 'Deadpool', universe: 'Marvel', area: 'Manek Chowk Night Market',
      x: -36, z: 184, scale: 1.02, speedMult: 1.52, jumpMult: 1.85, canFly: false,
      skin: '#B91C1C', shirt: '#B91C1C', pants: '#18181B', hair: '#B91C1C', accent: '#FACC15',
      powerName: 'Chimichanga Chaos Burst', powerType: 'chaos', powerColor: 0xEF4444,
      quote: 'Forget chimichangas, Manek Chowk Pav Bhaji is peak cinema!'
    },
    {
      id: 'wolverine', name: 'Wolverine', universe: 'Marvel', area: 'Jayanti Dalal Rd',
      x: -196, z: 62, scale: 0.98, speedMult: 1.48, jumpMult: 1.75, canFly: false, regen: true,
      skin: '#E5B486', shirt: '#EAB308', pants: '#1D4ED8', hair: '#111827', accent: '#CBD5E1',
      powerName: 'Adamantium Claw Dash', powerType: 'dash', powerColor: 0xE2E8F0,
      quote: 'SNIKT! Best there is at what I do, bub.'
    },
    {
      id: 'widow', name: 'Black Widow', universe: 'Marvel', area: 'Hotel Sagar Inn',
      x: 44, z: -4, scale: 0.96, speedMult: 1.55, jumpMult: 1.75, canFly: false,
      skin: '#F1C27D', shirt: '#111827', pants: '#090A0F', hair: '#C2410C', accent: '#38BDF8',
      powerName: "Widow's Bite Shock", powerType: 'beam', powerColor: 0x38BDF8,
      quote: 'Red in my ledger, blue on my gauntlets. Eyes on Kalupur Rd.'
    },
    {
      id: 'scarlet', name: 'Scarlet Witch', universe: 'Marvel', area: 'Hotel Gitanjali',
      x: -74, z: -18, scale: 0.98, speedMult: 1.35, jumpMult: 1.6, canFly: true,
      skin: '#F1C27D', shirt: '#991B1B', pants: '#450A0A', hair: '#7C2D12', accent: '#F43F5E', cape: '#B91C1C',
      powerName: 'Chaos Magic Wave', powerType: 'shockwave', powerColor: 0xF43F5E,
      quote: 'Reality bends around Kalupur whenever I raise my hands.'
    },
    {
      id: 'antman', name: 'Ant-Man', universe: 'Marvel', area: 'Gandhi Rd',
      x: -18, z: 124, scale: 1.0, speedMult: 1.4, jumpMult: 1.65, canFly: false,
      skin: '#94A3B8', shirt: '#DC2626', pants: '#1F2937', hair: '#94A3B8', accent: '#38BDF8',
      powerName: 'Pym Size-Shift (Giant/Tiny)', powerType: 'size', powerColor: 0x38BDF8,
      quote: 'Press Z to shrink tiny or go GIANT-MAN over Gandhi Rd!'
    },
    {
      id: 'venom', name: 'Venom', universe: 'Marvel', area: 'Ahmedabad Junction',
      x: 184, z: 38, scale: 1.28, speedMult: 1.45, jumpMult: 2.2, canFly: false,
      skin: '#090A0F', shirt: '#090A0F', pants: '#090A0F', hair: '#090A0F', accent: '#FFFFFF',
      powerName: 'Symbiote Tendril Slam', powerType: 'shockwave', powerColor: 0xE2E8F0,
      quote: 'WE ARE VENOM! Let us drive the Ahmedabad Express Train!'
    },
    {
      id: 'thanos', name: 'Thanos', universe: 'Marvel', area: 'Jhulta Minara',
      x: 168, z: 158, scale: 1.38, speedMult: 1.28, jumpMult: 1.85, canFly: false,
      skin: '#7E22CE', shirt: '#CA8A04', pants: '#1E1B4B', hair: '#CA8A04', accent: '#FACC15',
      powerName: 'Infinity Gauntlet Snap', powerType: 'snap', powerColor: 0xFACC15,
      quote: 'I am inevitable... and these shaking minarets are impressive.'
    },

    // === DC LEGENDS (2) ===
    {
      id: 'superman', name: 'Superman', universe: 'DC', area: 'Kalupur Tower',
      x: 2, z: -60, scale: 1.12, speedMult: 1.75, jumpMult: 2.1, canFly: true,
      skin: '#F1C27D', shirt: '#1D4ED8', pants: '#1D4ED8', hair: '#0F172A', accent: '#EF4444', cape: '#DC2626',
      powerName: 'Heat Vision Laser', powerType: 'heatvision', powerColor: 0xEF4444,
      quote: 'Up, up, and away! Protecting every street of Kalupur!'
    },
    {
      id: 'wonderwoman', name: 'Wonder Woman', universe: 'DC', area: 'Manek Chowk Night Market',
      x: -52, z: 184, scale: 1.04, speedMult: 1.58, jumpMult: 2.1, canFly: false,
      skin: '#E5B486', shirt: '#B91C1C', pants: '#1D4ED8', hair: '#111827', accent: '#FACC15',
      powerName: 'Bracelet Shockwave', powerType: 'shockwave', powerColor: 0xFACC15,
      quote: 'For truth and justice — and Manek Chowk Kulfi!'
    }
  ];

  function makeHeroBadge(name, universe, isSquad) {
    const isDC = universe === 'DC';
    const isAnime = universe === 'Anime';
    const isBolly = universe === 'Bollywood';
    const borderCol = isSquad ? '#4ADE80' : (isBolly ? '#22D3EE' : isAnime ? '#E879F9' : isDC ? '#38BDF8' : '#FACC15');
    const bgCol = isBolly ? 'rgba(20, 14, 8, 0.94)' : isAnime ? 'rgba(28, 10, 48, 0.92)' : isDC ? 'rgba(12, 24, 52, 0.90)' : 'rgba(38, 12, 16, 0.90)';
    const tex = K.Textures.makeCanvasTexture(320, 64, (ctx, W, H) => {
      ctx.fillStyle = bgCol;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(8, 8, W - 16, H - 16, 14); else ctx.rect(8, 8, W - 16, H - 16); ctx.fill();
      ctx.strokeStyle = borderCol; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = borderCol;
      ctx.font = 'bold 21px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`${isBolly ? '🕶' : isAnime ? '✦' : isDC ? '★' : '⚡'} ${name.toUpperCase()}`, W / 2, H / 2);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(2.25, 0.46, 1);
    return sp;
  }

  function buildHeroRig(hero) {
    if (hero.universe === 'Anime' && K.Anime && K.Anime.buildAnimeRig) return K.Anime.buildAnimeRig(hero);
    const rig = K.Characters.createRealisticHumanRig({
      skin: hero.skin, shirt: hero.shirt, pants: hero.pants, hair: hero.hair
    });
    const body = rig.body;
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.85, roughness: 0.22 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.9, roughness: 0.18 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.55 });

    // Flowing Cape for Superman, Thor, Doctor Strange, Scarlet Witch
    if (hero.cape) {
      const capePivot = new THREE.Group();
      capePivot.position.set(0, 1.52, -0.18);
      const capeMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 1.15, 0.04),
        new THREE.MeshStandardMaterial({ color: hero.cape, roughness: 0.65, side: THREE.DoubleSide })
      );
      capeMesh.position.set(0, -0.56, -0.05);
      capeMesh.rotation.x = 0.16;
      capeMesh.castShadow = true;
      capePivot.add(capeMesh);
      body.add(capePivot);
      rig.capePivot = capePivot;
    }

    // Hero-Specific Signature Props, Emblems & Armor Details
    if (hero.id === 'salman_khan') {
      // Iconic Salman Khan (Bhaijaan) 3D Cameo Rig:
      // Fitted Black Leather Jacket over White Tee, Silver-Turquoise Firoza Bracelet,
      // Front Aviator Shades + Classic Dabangg Back-Collar Shades, Gold Chain & Shirtless Flex Mesh!
      const leatherMat = new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.34, metalness: 0.32 });
      const whiteTeeMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.65 });
      const skinChestMat = new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.56 });
      const firozaMat = new THREE.MeshStandardMaterial({ color: 0x06B6D4, metalness: 0.35, roughness: 0.14, emissive: 0x0891B2, emissiveIntensity: 0.55 });
      const shadeLens = new THREE.MeshStandardMaterial({ color: 0x05070B, roughness: 0.05, metalness: 0.96 });
      const beltLeather = new THREE.MeshStandardMaterial({ color: 0x1F1612, roughness: 0.45 });

      // Broad Macho Shoulder Pads & Open Black Leather Jacket Lapels over White Tee (Hidden in Shirtless Flex Mode!)
      const jacketGrp = new THREE.Group();
      [-0.14, 0.14].forEach((jx) => {
        const sideJ = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.54, 0.25), leatherMat);
        sideJ.position.set(jx, 1.29, 0.01); jacketGrp.add(sideJ);
      });
      const teeCenter = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.50, 0.24), whiteTeeMat);
      teeCenter.position.set(0, 1.29, 0.02); jacketGrp.add(teeCenter);
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.24), leatherMat);
      collar.position.set(0, 1.56, -0.02); jacketGrp.add(collar);
      // Iconic Dabangg Aviators Tucked on the Back Collar!
      const backShade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.03), shadeLens);
      backShade.position.set(0, 1.54, -0.155); jacketGrp.add(backShade);
      body.add(jacketGrp);

      // Sculpted Shirtless Bhaijaan Flex Torso (Toggled via [N] "Bahar Mil!" Transform!)
      const flexGrp = new THREE.Group();
      flexGrp.visible = false;
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.26), skinChestMat);
      chest.position.set(0, 1.40, 0.01); flexGrp.add(chest);
      const abs = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.23), skinChestMat);
      abs.position.set(0, 1.14, 0.01); flexGrp.add(abs);
      // Stylized 6-pack contour bars
      [-0.06, 0.06].forEach((ax) => {
        [1.22, 1.13, 1.05].forEach((ay) => {
          const pack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), skinChestMat);
          pack.position.set(ax, ay, 0.12); flexGrp.add(pack);
        });
      });
      body.add(flexGrp);

      // Gold Neck Chain + Dabangg Metallic Belt & Golden Buckle
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 8, 16), goldMat);
      chain.rotation.x = Math.PI / 2 + 0.35; chain.position.set(0, 1.53, 0.04); body.add(chain);
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.075, 0.25), beltLeather);
      belt.position.set(0, 0.99, 0); body.add(belt);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.085, 0.04), goldMat);
      buckle.position.set(0, 0.99, 0.132); body.add(buckle);

      // SIGNATURE SILVER & TURQUOISE FIROZA BRACELET ON RIGHT WRIST!
      const brBand = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 8, 16), silverMat);
      brBand.rotation.x = Math.PI / 2; brBand.position.set(0, -0.21, 0);
      const firozaStone = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.028, 0.056), firozaMat);
      firozaStone.position.set(0.045, -0.21, 0.02);
      const firozaAura = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.012, 8, 18),
        new THREE.MeshBasicMaterial({ color: 0x22D3EE, transparent: true, opacity: 0.8 })
      );
      firozaAura.rotation.x = Math.PI / 2; firozaAura.position.set(0, -0.21, 0);
      firozaAura.visible = false;
      rig.rightArm.elbow.add(brBand, firozaStone, firozaAura);

      // Signature Gold-Rimmed Aviator Sunglasses on Face!
      [-0.056, 0.056].forEach((gx) => {
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.052, 0.02), shadeLens);
        lens.position.set(gx, 0.028, 0.128); rig.headGrp.add(lens);
        const rim = new THREE.Mesh(new THREE.BoxGeometry(0.090, 0.058, 0.012), goldMat);
        rim.position.set(gx, 0.028, 0.124); rig.headGrp.add(rim);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.016), goldMat);
      bridge.position.set(0, 0.042, 0.132); rig.headGrp.add(bridge);

      rig.bhaijaanData = { jacketGrp, flexGrp, firozaAura, shirtless: false };
    } else if (hero.id === 'max_verstappen') {
      // Authentic 2026 Oracle Red Bull Racing Fireproof Suit + Sculpted Max Verstappen #3 Dutch Lion Helmet!
      const suitBlue = new THREE.MeshStandardMaterial({ color: 0x10307E, roughness: 0.26, metalness: 0.34, envMapIntensity: 1.45 });
      const suitRed = new THREE.MeshStandardMaterial({ color: 0xE11D48, roughness: 0.28, metalness: 0.25 });
      const suitYel = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.24, metalness: 0.45 });
      const helmWhite = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.10, metalness: 0.55, envMapIntensity: 1.65 });
      const visorIridescent = new THREE.MeshStandardMaterial({ color: 0xFF8C1A, roughness: 0.05, metalness: 0.96, envMapIntensity: 1.85 });
      const carbonH = new THREE.MeshStandardMaterial({ color: 0x101218, roughness: 0.30, metalness: 0.72 });
      const gloveMat = new THREE.MeshStandardMaterial({ color: 0x0B1A44, roughness: 0.45 });
      const bootMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.38 });

      // Red Bull Racing side torso piping, yellow shoulder flashes & Mobil 1 sleeve cuffs
      [-0.21, 0.21].forEach((sx) => {
        const pipe = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.48, 0.145), suitRed);
        pipe.position.set(sx, 1.28, 0); body.add(pipe);
        const shFlash = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.042, 0.165), suitYel);
        shFlash.position.set(sx * 1.15, 1.54, 0); body.add(shFlash);
      });
      // Fireproof Racing Belt + Harness Shoulder Straps
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.075, 0.26), suitRed);
      belt.position.set(0, 1.03, 0); body.add(belt);

      // High-Detail 2026 Oracle Red Bull Ford #3 Chest & Back Suit Graphics!
      const chestTex = K.Textures.makeCanvasTexture(192, 192, (ctx, W, H) => {
        const gr = ctx.createLinearGradient(0, 0, W, H);
        gr.addColorStop(0, '#123488'); gr.addColorStop(1, '#091536');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        // Subtle 2026 jacquard diagonal weave
        ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 2;
        for (let d = -H; d < W; d += 14) { ctx.beginPath(); ctx.moveTo(d, H); ctx.lineTo(d + H, 0); ctx.stroke(); }
        // ORACLE Chest Script
        ctx.fillStyle = '#E11D48'; ctx.fillRect(18, 12, W - 36, 26);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 18px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('ORACLE', W / 2, 25);
        // Yellow Sun + Red Bull Slash
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(W / 2, 72, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#E11D48'; ctx.fillRect(26, 66, W - 52, 12);
        // Driver #3 + Red Bull Ford
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 54px "Space Grotesk", sans-serif';
        ctx.fillText('3', W / 2, 134);
        ctx.fillStyle = '#38BDF8'; ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.fillText('RED BULL FORD', W / 2, 174);
      }, 'max_verstappen_2026_suit');
      const chestBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.34), new THREE.MeshBasicMaterial({ map: chestTex }));
      chestBadge.position.set(0, 1.33, 0.176); body.add(chestBadge);
      const backBadge = chestBadge.clone();
      backBadge.position.set(0, 1.33, -0.176); backBadge.rotation.y = Math.PI; body.add(backBadge);

      // Alpinestars Nomex Racing Gloves & High-Top F1 Racing Boots!
      [rig.leftArm.elbow, rig.rightArm.elbow].forEach((elb) => {
        const glove = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.125, 0.056), gloveMat);
        glove.position.set(0, -0.255, 0);
        const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.025, 0.060), suitRed);
        cuff.position.set(0, -0.195, 0);
        elb.add(glove, cuff);
      });
      [rig.leftLeg.ankle, rig.rightLeg.ankle].forEach((ank) => {
        const boot = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.095, 0.24), bootMat);
        boot.position.set(0, 0.01, 0.04);
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.024, 0.09), suitRed);
        strap.position.set(0, 0.04, 0.06);
        ank.add(boot, strap);
      });

      // Carbon HANS Device Collar + Shoulder Tether Yoke
      const hans = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.030, 8, 16), carbonH);
      hans.rotation.x = Math.PI / 2 + 0.15; hans.position.set(0, 1.56, 0.01); body.add(hans);
      [-0.10, 0.10].forEach((hx) => {
        const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.14, 0.03), carbonH);
        yoke.position.set(hx, 1.49, 0.155); body.add(yoke);
      });

      // Authentic Sculpted Schuberth SF4 Max Verstappen 2026 Racing Helmet!
      const lionCrownTex = K.Textures.makeCanvasTexture(128, 128, (ctx, W, H) => {
        ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, W, H);
        // Sculpted Dutch Lion Crest in Metallic Gold & Crimson
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(W / 2, H / 2, 46, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#E11D48'; ctx.lineWidth = 6; ctx.stroke();
        ctx.fillStyle = '#0E296B';
        ctx.beginPath();
        ctx.moveTo(W * 0.30, H * 0.34); ctx.lineTo(W * 0.50, H * 0.20); ctx.lineTo(W * 0.70, H * 0.34);
        ctx.lineTo(W * 0.64, H * 0.74); ctx.lineTo(W * 0.50, H * 0.84); ctx.lineTo(W * 0.36, H * 0.74);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FACC15'; ctx.font = '800 32px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('MV3', W / 2, H * 0.54);
      }, 'max_lion_crown_2026');

      const cheekTex = K.Textures.makeCanvasTexture(96, 64, (ctx, W, H) => {
        ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#10307E';
        ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(W, H * 0.2); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(W * 0.45, H * 0.48, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#E11D48'; ctx.fillRect(10, H * 0.42, W - 20, 10);
      }, 'max_cheek_rb');

      const hShell = new THREE.Mesh(new THREE.SphereGeometry(0.156, 18, 16), helmWhite);
      hShell.scale.set(0.98, 1.03, 1.14); hShell.position.set(0, 0.022, 0.005); hShell.castShadow = true; rig.headGrp.add(hShell);
      const chinBar = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.095, 0.14), suitBlue);
      chinBar.position.set(0, -0.056, 0.102); rig.headGrp.add(chinBar);
      const chinLip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.05), carbonH);
      chinLip.position.set(0, -0.098, 0.148); rig.headGrp.add(chinLip);
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.088, 18, 1, true, -Math.PI * 0.37, Math.PI * 0.74), visorIridescent);
      visor.position.set(0, 0.024, 0.030); rig.headGrp.add(visor);
      const visorStrip = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.026, 0.032), suitRed);
      visorStrip.position.set(0, 0.074, 0.152); rig.headGrp.add(visorStrip);
      // 3D Top Dutch Lion Crest Disc + Side Cheek Graphics + Rear Aero Diffuser Winglet + 4-Star Gold Plate!
      const lionDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.098, 0.018, 16), [suitYel, new THREE.MeshBasicMaterial({ map: lionCrownTex }), suitYel]);
      lionDisc.position.set(0, 0.172, -0.005); rig.headGrp.add(lionDisc);
      [-0.148, 0.148].forEach((cx) => {
        const ch = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.09), new THREE.MeshBasicMaterial({ map: cheekTex }));
        ch.position.set(cx, -0.015, 0.01); ch.rotation.y = cx > 0 ? Math.PI / 2 : -Math.PI / 2; rig.headGrp.add(ch);
      });
      const rearSpoiler = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.036, 0.08), suitRed);
      rearSpoiler.position.set(0, 0.062, -0.162); rearSpoiler.rotation.x = 0.28; rig.headGrp.add(rearSpoiler);
      const starsPlate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.024, 0.015), suitYel);
      starsPlate.position.set(0, -0.02, -0.172); rig.headGrp.add(starsPlate);
    } else if (hero.id === 'ironman') {
      const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
      arc.rotation.x = Math.PI / 2; arc.position.set(0, 1.34, 0.17); body.add(arc);
      const helm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.24), goldMat);
      helm.position.set(0, 0.01, 0.03); rig.headGrp.add(helm);
      [-0.05, 0.05].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.022, 0.03), new THREE.MeshBasicMaterial({ color: 0xBAE6FD }));
        eye.position.set(ex, 0.03, 0.15); rig.headGrp.add(eye);
      });
    } else if (hero.id === 'spiderman') {
      [-0.052, 0.052].forEach((ex) => {
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.042, 0.03), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
        lens.position.set(ex, 0.02, 0.125); lens.rotation.z = ex < 0 ? -0.25 : 0.25; rig.headGrp.add(lens);
      });
      const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.03), new THREE.MeshBasicMaterial({ color: 0x090A0F }));
      emblem.position.set(0, 1.34, 0.17); emblem.rotation.z = Math.PI / 4; body.add(emblem);
    } else if (hero.id === 'thor') {
      const hammer = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.42, 8), new THREE.MeshStandardMaterial({ color: 0x78350F }));
      shaft.position.y = -0.18;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.30), silverMat);
      head.position.y = -0.42; head.castShadow = true;
      hammer.add(shaft, head);
      hammer.position.set(0, -0.24, 0.04); hammer.rotation.x = Math.PI / 2;
      rig.rightArm.elbow.add(hammer);
      [-0.1, 0.1].forEach((dx) => {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 10), silverMat);
        disc.rotation.x = Math.PI / 2; disc.position.set(dx, 1.36, 0.165); body.add(disc);
      });
    } else if (hero.id === 'cap') {
      const shield = new THREE.Group();
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 18), redMat);
      const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.048, 16), silverMat);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.054, 14), new THREE.MeshStandardMaterial({ color: 0x1D4ED8, metalness: 0.6 }));
      shield.add(outer, mid, inner);
      shield.rotation.z = Math.PI / 2;
      shield.position.set(-0.08, -0.22, 0.04);
      rig.leftArm.elbow.add(shield);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), silverMat);
      star.position.set(0, 1.35, 0.17); body.add(star);
    } else if (hero.id === 'strange') {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshBasicMaterial({ color: 0x4ADE80 }));
      eye.position.set(0, 1.44, 0.17); body.add(eye);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 8, 18), new THREE.MeshBasicMaterial({ color: 0xF97316 }));
      ring.position.set(0, -0.28, 0.06); rig.rightArm.elbow.add(ring);
    } else if (hero.id === 'panther') {
      [-0.08, 0.08].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.10, 4), new THREE.MeshStandardMaterial({ color: 0x111318 }));
        ear.position.set(ex, 0.14, 0); rig.headGrp.add(ear);
      });
      const neckGlow = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 16), new THREE.MeshBasicMaterial({ color: 0xA855F7 }));
      neckGlow.rotation.x = Math.PI / 2; neckGlow.position.set(0, 1.52, 0); body.add(neckGlow);
    } else if (hero.id === 'deadpool') {
      [-1, 1].forEach((s) => {
        const katana = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.05, 0.025), silverMat);
        katana.position.set(0, 1.32, -0.20); katana.rotation.z = s * 0.42; body.add(katana);
      });
      [-0.05, 0.05].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.036, 0.03), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
        eye.position.set(ex, 0.02, 0.125); rig.headGrp.add(eye);
      });
    } else if (hero.id === 'wolverine') {
      [rig.leftArm.elbow, rig.rightArm.elbow].forEach((el) => {
        [-0.035, 0, 0.035].forEach((cx) => {
          const claw = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.28, 0.014), silverMat);
          claw.position.set(cx, -0.40, 0.03); el.add(claw);
        });
      });
      [-0.10, 0.10].forEach((wx) => {
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 4), new THREE.MeshStandardMaterial({ color: 0x111827 }));
        fin.position.set(wx, 0.12, 0); fin.rotation.z = wx < 0 ? 0.55 : -0.55; rig.headGrp.add(fin);
      });
    } else if (hero.id === 'widow') {
      [rig.leftArm.elbow, rig.rightArm.elbow].forEach((el) => {
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.09, 10), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
        cuff.position.y = -0.20; el.add(cuff);
      });
    } else if (hero.id === 'scarlet') {
      const tiara = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.04), redMat);
      tiara.position.set(0, 0.09, 0.12); rig.headGrp.add(tiara);
      [rig.leftArm.elbow, rig.rightArm.elbow].forEach((el) => {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: 0xF43F5E, transparent: true, opacity: 0.85 }));
        orb.position.y = -0.28; el.add(orb);
      });
    } else if (hero.id === 'antman') {
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.07, 0.06), new THREE.MeshBasicMaterial({ color: 0xEF4444 }));
      visor.position.set(0, 0.02, 0.12); rig.headGrp.add(visor);
      [-0.06, 0.06].forEach((ax) => {
        const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), silverMat);
        ant.position.set(ax, 0.16, 0.04); ant.rotation.z = ax < 0 ? 0.35 : -0.35; rig.headGrp.add(ant);
      });
    } else if (hero.id === 'venom') {
      const spider = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.03), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
      spider.position.set(0, 1.32, 0.17); body.add(spider);
      [-0.055, 0.055].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.04), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
        eye.position.set(ex, 0.03, 0.125); eye.rotation.z = ex < 0 ? -0.35 : 0.35; rig.headGrp.add(eye);
      });
    } else if (hero.id === 'thanos') {
      const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.24, 0.15), goldMat);
      gauntlet.position.y = -0.24; rig.leftArm.elbow.add(gauntlet);
      const stoneCols = [0xA855F7, 0x3B82F6, 0xEF4444, 0xF97316, 0x22C55E, 0xFACC15];
      stoneCols.forEach((sc, idx) => {
        const st = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), new THREE.MeshBasicMaterial({ color: sc }));
        st.position.set(-0.045 + (idx % 3) * 0.045, -0.20 - Math.floor(idx / 3) * 0.06, 0.085);
        rig.leftArm.elbow.add(st);
      });
    } else if (hero.id === 'superman') {
      // Iconic Yellow & Red S-Crest Shield on Chest + Red Trunks
      const crestTex = K.Textures.makeCanvasTexture(128, 128, (ctx, W, H) => {
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.moveTo(20, 20); ctx.lineTo(108, 20); ctx.lineTo(120, 56); ctx.lineTo(64, 114); ctx.lineTo(8, 56); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 10; ctx.stroke();
        ctx.fillStyle = '#DC2626'; ctx.font = 'bold 72px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('S', W / 2, H * 0.54);
      });
      const crest = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({ map: crestTex, transparent: true }));
      crest.position.set(0, 1.35, 0.175); body.add(crest);
      const trunks = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.20, 12), redMat);
      trunks.position.y = 0.92; body.add(trunks);
    } else if (hero.id === 'wonderwoman') {
      // Golden Tiara, Godkiller Sword & Golden Amazonian Shield
      const tiara = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.075, 0.04), goldMat);
      tiara.position.set(0, 0.09, 0.12); rig.headGrp.add(tiara);
      const wEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.04), goldMat);
      wEmblem.position.set(0, 1.40, 0.17); body.add(wEmblem);
      const lasso = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 8, 14), goldMat);
      lasso.position.set(0.18, 0.98, 0.06); body.add(lasso);
      const sword = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.78, 0.02), silverMat);
      sword.position.set(0, -0.58, 0.05); sword.rotation.x = Math.PI / 2; rig.rightArm.elbow.add(sword);
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.045, 16), goldMat);
      shield.rotation.z = Math.PI / 2; shield.position.set(-0.08, -0.22, 0.04); rig.leftArm.elbow.add(shield);
    }

    rig.root.scale.setScalar(hero.scale || 1.0);
    return rig;
  }

  const Superheroes = {
    roster: HERO_ROSTER,
    worldHeroes: [],
    squadIds: [],
    activeHeroId: null, // null = Default Faiz
    antSizeStage: 0,    // 0 = Normal, 1 = Giant (2.4x), 2 = Tiny (0.38x)
    isFlying: false,
    powerCooldown: 0,
    bhaijaanPowerIdx: 0,
    bhaijaanBuffTimer: 0,
    bhaijaanShirtless: false,
    fxList: [],
    scene: null,

    init(scene, profile, worldRoot) {
      const heroContainer = worldRoot || scene;
      this.scene = scene;
      this.worldRoot = heroContainer;
      this.worldHeroes = [];
      this.squadIds = [];
      this.fxList = [];
      this.activeHeroId = (profile && profile.activeHeroId) || null;
      this.antSizeStage = 0;
      this.isFlying = false;

      if (K.Anime && Array.isArray(K.Anime.roster)) {
        K.Anime.roster.forEach((ah) => {
          if (!HERO_ROSTER.some((x) => x.id === ah.id)) HERO_ROSTER.push(ah);
        });
      }
      HERO_ROSTER.forEach((hero) => {
        const rig = buildHeroRig(hero);
        const badge = makeHeroBadge(hero.name, hero.universe, false);
        badge.position.set(0, 2.25, 0);
        rig.root.add(badge);
        rig.root.position.set(hero.x, 0, hero.z);
        heroContainer.add(rig.root);

        this.worldHeroes.push({
          ...hero,
          rig, badge, speechSprite: null, speechTimer: 0, chatTimer: 5 + Math.random() * 9,
          pos: new THREE.Vector3(hero.x, 0, hero.z),
          homePos: new THREE.Vector3(hero.x, 0, hero.z),
          vel: new THREE.Vector3(), vy: 0, r: 0.42 * (hero.scale || 1),
          inVehicle: false, knockdownTimer: 0, walkCycle: Math.random() * 6
        });
      });

      if (this.activeHeroId) {
        this.equipHero(this.activeHeroId, true);
      }
    },

    getActiveHero() {
      if (!this.activeHeroId) return null;
      return HERO_ROSTER.find((h) => h.id === this.activeHeroId) || null;
    },

    equipHero(heroId, silent = false) {
      const prev = this.activeHeroId;
      this.activeHeroId = heroId || null;
      this.antSizeStage = 0;
      this.isFlying = false;
      this.bhaijaanShirtless = false;
      this.bhaijaanBuffTimer = 0;

      // Hide the world copy of the hero we're playing as, show the previous one
      this.worldHeroes.forEach((wh) => {
        wh.rig.root.visible = (wh.id !== this.activeHeroId);
      });

      K.Player.buildAvatar(K.UI.profile || K.UI.defaultProfile());

      const hero = this.getActiveHero();
      if (hero) {
        if (!silent) {
          K.AudioFX.heroTransform();
          this.spawnPulseRing(K.Player.position, hero.powerColor, 4.5);
          K.UI.showToast(`TRANSFORMED INTO ${hero.name.toUpperCase()} (${hero.universe})! Power [Z]: ${hero.powerName}${hero.transformName ? ` · [N]: ${hero.transformName}` : ''}`);
        }
      } else if (!silent && prev) {
        K.AudioFX.heroTransform();
        K.UI.showToast('Switched back to Faiz (Classic Mode)');
      }

      if (K.Anime) K.Anime.onHeroChanged(hero);
      this.syncHeroHUD();
      if (!silent) K.UI.saveGame();
    },

    cycleHero() {
      if (!this.activeHeroId) {
        this.equipHero(HERO_ROSTER[0].id);
        return;
      }
      const idx = HERO_ROSTER.findIndex((h) => h.id === this.activeHeroId);
      if (idx === -1 || idx === HERO_ROSTER.length - 1) this.equipHero(null);
      else this.equipHero(HERO_ROSTER[idx + 1].id);
    },

    toggleSquad(heroId) {
      if (heroId === this.activeHeroId) {
        K.UI.showToast('You are currently playing as this hero!');
        return;
      }
      const wh = this.worldHeroes.find((h) => h.id === heroId);
      if (!wh) return;
      const idx = this.squadIds.indexOf(heroId);
      const homeContainer = this.worldRoot || (K.World && K.World.ahmedabadRoot) || this.scene;
      if (idx !== -1) {
        this.squadIds.splice(idx, 1);
        if (wh.inVehicle) { wh.inVehicle = false; homeContainer.add(wh.rig.root); wh.rig.setSeated(false); }
        wh.pos.copy(wh.homePos); wh.rig.root.position.copy(wh.homePos);
        this.refreshHeroBadge(wh, false);
        K.UI.showToast(`${wh.name} returned to ${wh.area}.`);
        return;
      }
      if (this.squadIds.length >= 3) {
        const old = this.worldHeroes.find((h) => h.id === this.squadIds.shift());
        if (old) {
          if (old.inVehicle) { old.inVehicle = false; homeContainer.add(old.rig.root); old.rig.setSeated(false); }
          old.pos.copy(old.homePos); old.rig.root.position.copy(old.homePos);
          this.refreshHeroBadge(old, false);
        }
      }
      this.squadIds.push(heroId);
      this.refreshHeroBadge(wh, true);
      K.AudioFX.heroTransform();
      K.UI.showToast(`${wh.name} joined your Kalupur Hero Squad!`);
    },

    refreshHeroBadge(wh, isSquad) {
      if (K.Perf) K.Perf.disposeObject(wh.badge); else wh.rig.root.remove(wh.badge);
      wh.badge = makeHeroBadge(wh.name, wh.universe, isSquad);
      wh.badge.position.set(0, 2.25, 0);
      wh.rig.root.add(wh.badge);
    },

    sayHero(wh, text, dur = 4.0) {
      if (!wh || !wh.rig || !wh.rig.root || !text) return;
      if (wh.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(wh.speechSprite); else wh.rig.root.remove(wh.speechSprite);
        wh.speechSprite = null;
      }
      const accent = wh.universe === 'Bollywood' ? '#22D3EE' : wh.universe === 'F1' ? '#E11D48' : wh.universe === 'Anime' ? '#A855F7' : wh.universe === 'DC' ? '#38BDF8' : '#E85D04';
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: wh.name,
        bg: '#FFF7E4',
        accent
      });
      sp.scale.set(3.55, 0.98, 1);
      sp.position.set(0, 2.78, 0);
      wh.rig.root.add(sp);
      wh.speechSprite = sp;
      wh.speechTimer = dur;
    },

    findNearestWorldHero(pPos, maxDist = 4.8) {
      if (K.World && K.World.isDubai()) return null;
      let best = null, dMin = maxDist;
      for (let i = 0; i < this.worldHeroes.length; i++) {
        const wh = this.worldHeroes[i];
        if (!wh.rig.root.visible) continue;
        const d = pPos.distanceTo(wh.pos);
        if (d < dMin) { dMin = d; best = wh; }
      }
      return best;
    },

    syncHeroHUD() {
      const hero = this.getActiveHero();
      const pill = document.getElementById('hud-hero-pill');
      const pBtn = document.getElementById('gadget-hero-power-btn');
      const mBtn = document.getElementById('t-hero-power');
      if (pill) {
        pill.classList.toggle('d-none', !hero);
        if (hero) pill.textContent = hero.name;
      }
      if (pBtn) {
        pBtn.classList.toggle('d-none', !hero);
        if (hero) pBtn.innerHTML = `<i class="bi bi-lightning-charge-fill text-warning"></i> ${hero.powerName} [Z]`;
      }
      if (mBtn) mBtn.classList.toggle('d-none', !hero);
      const jBtn = document.getElementById('t-jump');
      if (jBtn) {
        jBtn.innerHTML = (hero && hero.canFly)
          ? '<i class="bi bi-arrow-up-circle-fill"></i>FLY ↑'
          : '<i class="bi bi-arrow-up-circle-fill"></i>JUMP';
      }
      if (K.Anime) K.Anime.syncTransformHUD();
    },

    // === ACTIVE SUPERPOWER EXECUTION [Z] ===
    useSuperpower() {
      const hero = this.getActiveHero();
      if (!hero) {
        K.UI.showToast('Pick a Marvel Hero, Superman, or Wonder Woman in Phone → Heroes (or press K)!');
        return;
      }
      if (K.Player.currentVehicle || (K.Combat && K.Combat.droneActive)) {
        K.UI.showToast('Exit vehicle/drone to unleash superpowers!');
        return;
      }
      if (this.powerCooldown > 0) return;
      this.powerCooldown = 0.85;

      if (hero.universe === 'Anime' && K.Anime && K.Anime.triggerAnimePower(hero)) {
        return;
      }

      const pPos = K.Player.position;
      const yaw = K.Player.rotationY;
      const fx = Math.sin(yaw), fz = Math.cos(yaw);

      if (hero.powerType === 'bhaijaan') {
        // === SALMAN KHAN SIGNATURE [Z]: "MAIN AA JAUN KYA APNI PAR?!" BOLLYWOOD ACTION BLAST! ===
        const shout = SALMAN_POWER_SHOUTS[this.bhaijaanPowerIdx % SALMAN_POWER_SHOUTS.length];
        this.bhaijaanPowerIdx++;
        if (K.Player && K.Player.say) K.Player.say(shout, 4.2);
        if (K.AudioFX && K.AudioFX.bhaijaanEntry) K.AudioFX.bhaijaanEntry();
        else if (K.AudioFX) K.AudioFX.heroShockwave();

        // 1. Expanding Turquoise Firoza Bracelet + Golden Dabangg Shockwave Rings!
        this.spawnPulseRing(pPos, 0x22D3EE, 16.5);
        this.spawnPulseRing(pPos, 0xFACC15, 11.5);

        // 2. Spinning 3D Golden Dabangg Belt-Buckle & Aviators Boomerang Throw!
        const buckleDisc = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.24, 0.42),
          new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.92, roughness: 0.16, emissive: 0xE85D04, emissiveIntensity: 0.35 })
        );
        buckleDisc.position.set(pPos.x + fx * 1.2, pPos.y + 1.32, pPos.z + fz * 1.2);
        this.scene.add(buckleDisc);
        this.fxList.push({
          mesh: buckleDisc, life: 1.05, maxLife: 1.05, kind: 'boomerang',
          start: pPos.clone(), dir: new THREE.Vector3(fx, 0, fz), hitDone: false
        });

        // 3. Classic Bollywood Physics Chaos: Launch ALL nearby cars into comedic slow-mo air flips!
        const inDxb = !!(K.World && K.World.isDubai());
        const cityVehs = K.Player.getActiveCityVehicles ? K.Player.getActiveCityVehicles() : K.Player.vehicles;
        const allV = cityVehs.concat(K.Traffic ? K.Traffic.vehicles : []).concat(K.PoliceSystem ? K.PoliceSystem.cruisers : []);
        for (let i = 0; i < allV.length; i++) {
          const v = allV[i];
          if (!v || v.isTrain || v.isHelicopter || !v.position) continue;
          const dx = v.position.x - pPos.x, dz = v.position.z - pPos.z;
          const d = Math.hypot(dx, dz);
          if (d < 17.5 && d > 0.2) {
            const f = (1 - d / 17.5);
            v.vel.x += (dx / d) * (15 + f * 14);
            v.vel.z += (dz / d) * (15 + f * 14);
            v.vy = Math.max(v.vy || 0, 10.5 + f * 4.5);
            v.pitchVel = (Math.random() > 0.5 ? 1 : -1) * 6.5;
            if (v.isTraffic) v.stunTimer = 3.2;
          }
        }

        // Blast nearby hostiles / police / props & scare nearby crowds!
        this.applyAreaImpact(pPos, 15.5, fx * 22, fz * 22);
        if (K.PoliceSystem && K.PoliceSystem.officers) {
          K.PoliceSystem.officers.forEach((o) => {
            if (o.isDead) return;
            const dx = o.pos.x - pPos.x, dz = o.pos.z - pPos.z, d = Math.hypot(dx, dz);
            if (d < 15.5) K.PoliceSystem.damageOfficer(o, 65, new THREE.Vector3(dx / (d || 1), 0.3, dz / (d || 1)), 15, false);
          });
        }
        if (K.Heists && K.Heists.getHostiles) {
          K.Heists.getHostiles().forEach((h) => {
            if (h.isDead) return;
            const dx = h.pos.x - pPos.x, dz = h.pos.z - pPos.z, d = Math.hypot(dx, dz);
            if (d < 15.5 && K.NPCs) K.NPCs.applyDamage(h, 95, dx / (d || 1), dz / (d || 1), 15, 7.0, 14, { lethal: true, cash: 55 });
          });
        }
        if (!inDxb && K.NPCs && K.NPCs.panicNearby) K.NPCs.panicNearby(pPos, 20, false);
        else if (inDxb && K.Dubai && K.Dubai.panicNearby) K.Dubai.panicNearby(pPos, 20, false);

        // 4. "Bhaijaan Swagger Buff" (8s Glowing Firoza Wrist + +20 HP + Drops 1 Wanted Star!)
        this.bhaijaanBuffTimer = 8.0;
        if (K.Player.rig && K.Player.rig.bhaijaanData && K.Player.rig.bhaijaanData.firozaAura) {
          K.Player.rig.bhaijaanData.firozaAura.visible = true;
        }
        if (K.Combat) K.Combat.heal(20, 15);
        let starNote = '';
        if (K.PoliceSystem && K.PoliceSystem.wantedStars > 0) {
          if (K.PoliceSystem.wantedStars === 1) K.PoliceSystem.clearWanted();
          else K.PoliceSystem.wantedStars = Math.max(0, K.PoliceSystem.wantedStars - 1);
          starNote = ' · -1★ ("Driver chala raha tha sir!")';
        }
        if (K.Physics) K.Physics.triggerShake(0.78);
        K.UI.showToast(`SALMAN KHAN: "${shout}"${starNote}`);
        return;
      }

      if (hero.powerType === 'f1_summon') {
        // Max Verstappen Signature [Z]: Summon Red Bull RB22 #3 right beside him (repaired & 100% ERS!)
        const activeCity = K.World ? K.World.activeCity : 'ahmedabad';
        const activeRoot = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : this.scene;
        const tmp = { x: pPos.x + fx * 4.8, z: pPos.z + fz * 4.8 };
        if (K.Physics) K.Physics.resolveCircleWorld(tmp, 1.8, null, pPos.y);
        const gi = K.Riverfront ? K.Riverfront.getGroundInfo(tmp.x, tmp.z, pPos.y + 0.5) : { y: 0.125 };
        let f1 = (K.Player.vehicles || []).find((v) => v.type === 'F1 Car');
        if (!f1) {
          K.Player.spawnAnyVehicle('F1 Car');
          f1 = (K.Player.vehicles || []).find((v) => v.type === 'F1 Car');
        } else {
          if (f1.mesh && activeRoot && f1.mesh.parent !== activeRoot) activeRoot.add(f1.mesh);
          f1.city = activeCity;
          f1.position.set(tmp.x, gi.y, tmp.z);
          f1.vel.set(0, 0, 0); f1.vy = 0; f1.rotationY = yaw;
          if (K.Physics && K.Physics.repairVehicle) K.Physics.repairVehicle(f1);
          f1.ersBattery = 100;
          if (f1.mesh) { f1.mesh.position.set(tmp.x, gi.y, tmp.z); f1.mesh.rotation.set(0, yaw, 0, 'YXZ'); }
        }
        if (f1) f1.ersBattery = 100;
        this.spawnPulseRing(new THREE.Vector3(tmp.x, gi.y, tmp.z), 0xE11D48, 6.5);
        if (K.AudioFX) {
          if (K.AudioFX.exhaustPop) K.AudioFX.exhaustPop(false);
          K.AudioFX.missionComplete();
        }
        K.UI.showToast('Max Verstappen: 2026 Red Bull Ford RB22 #3 ready (100% 350kW ERS)! Press E / RIDE!');
        return;
      }

      if (hero.powerType === 'size') {
        // Ant-Man Size-Shift: Normal -> Giant-Man (2.4x) -> Tiny (0.38x)
        this.antSizeStage = (this.antSizeStage + 1) % 3;
        const sc = this.antSizeStage === 1 ? 2.4 : this.antSizeStage === 2 ? 0.38 : 1.0;
        K.Player.rig.root.scale.setScalar(sc);
        K.AudioFX.heroTransform();
        this.spawnPulseRing(pPos, 0x38BDF8, sc * 3.5);
        const label = this.antSizeStage === 1 ? 'GIANT-MAN MODE (2.4x)!' : this.antSizeStage === 2 ? 'TINY ANT-MAN MODE!' : 'Normal Size Restored';
        K.UI.showToast(`Ant-Man Pym Particles: ${label}`);
        return;
      }

      if (hero.powerType === 'beam' || hero.powerType === 'heatvision') {
        K.AudioFX.heroLaser();
        const isTwin = hero.powerType === 'heatvision';
        const offsets = isTwin ? [-0.08, 0.08] : [0];
        offsets.forEach((ox) => {
          const beam = new THREE.Mesh(
            new THREE.CylinderGeometry(isTwin ? 0.045 : 0.14, isTwin ? 0.045 : 0.22, 26, 8),
            new THREE.MeshBasicMaterial({ color: hero.powerColor, transparent: true, opacity: 0.92 })
          );
          beam.rotation.x = Math.PI / 2;
          beam.rotation.z = -yaw;
          beam.position.set(
            pPos.x + fx * 13.5 + Math.cos(yaw) * ox,
            pPos.y + (isTwin ? 1.75 : 1.35),
            pPos.z + fz * 13.5 - Math.sin(yaw) * ox
          );
          this.scene.add(beam);
          this.fxList.push({ mesh: beam, life: 0.35, kind: 'fade' });
        });
        this.applyAreaImpact(new THREE.Vector3(pPos.x + fx * 10, pPos.y, pPos.z + fz * 10), 7.5, fx * 22, fz * 22);
        K.Physics.triggerShake(0.35);
        K.UI.showToast(`${hero.name} fired ${hero.powerName}!`);
        return;
      }

      if (hero.powerType === 'lightning') {
        K.AudioFX.thunder();
        const strikePos = new THREE.Vector3(pPos.x + fx * 10, 0, pPos.z + fz * 10);
        const bolt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.55, 48, 8),
          new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.95 })
        );
        bolt.position.set(strikePos.x, 24, strikePos.z);
        this.scene.add(bolt);
        this.fxList.push({ mesh: bolt, life: 0.42, kind: 'fade' });
        this.spawnPulseRing(strikePos, 0x38BDF8, 12);
        this.applyAreaImpact(strikePos, 11.5, fx * 16, fz * 16);
        K.Physics.triggerShake(0.65);
        K.UI.showToast('THOR summoned a Mjolnir Lightning Strike!');
        return;
      }

      if (hero.powerType === 'shield') {
        K.AudioFX.heroWeb();
        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16),
          new THREE.MeshStandardMaterial({ color: 0xDC2626, metalness: 0.75, roughness: 0.25 })
        );
        disc.position.set(pPos.x + fx * 1.2, pPos.y + 1.3, pPos.z + fz * 1.2);
        this.scene.add(disc);
        this.fxList.push({
          mesh: disc, life: 1.1, maxLife: 1.1, kind: 'boomerang',
          start: pPos.clone(), dir: new THREE.Vector3(fx, 0, fz), hitDone: false
        });
        K.UI.showToast('Captain America threw the Vibranium Shield!');
        return;
      }

      if (hero.powerType === 'web') {
        K.AudioFX.heroWeb();
        const strand = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, 18, 6),
          new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.85 })
        );
        strand.rotation.x = Math.PI / 2; strand.rotation.z = -yaw;
        strand.position.set(pPos.x + fx * 9, pPos.y + 1.4, pPos.z + fz * 9);
        this.scene.add(strand);
        this.fxList.push({ mesh: strand, life: 0.35, kind: 'fade' });
        // Web-zip launch forward & upward!
        K.Player.vel.x = fx * 22;
        K.Player.vel.z = fz * 22;
        K.Player.vy = 10.5;
        K.Player.isGrounded = false;
        this.applyAreaImpact(new THREE.Vector3(pPos.x + fx * 7, pPos.y, pPos.z + fz * 7), 5.5, fx * 12, fz * 12);
        K.UI.showToast('Spider-Man Web-Zip!');
        return;
      }

      if (hero.powerType === 'dash') {
        K.AudioFX.batCrack();
        K.Player.vel.x = fx * 20; K.Player.vel.z = fz * 20;
        this.spawnPulseRing(pPos, hero.powerColor, 6);
        this.applyAreaImpact(new THREE.Vector3(pPos.x + fx * 3.5, pPos.y, pPos.z + fz * 3.5), 5.2, fx * 18, fz * 18);
        K.UI.showToast('Wolverine Adamantium Berserker Slash!');
        return;
      }

      if (hero.powerType === 'chaos') {
        K.AudioFX.firecrackerBoom();
        this.spawnPulseRing(pPos, 0xEF4444, 10);
        if (K.Combat) K.Combat.throwFirecracker();
        this.applyAreaImpact(pPos, 9, fx * 14, fz * 14);
        K.UI.showToast('Deadpool Chaos Burst!');
        return;
      }

      // Shockwave / Hulk Smash / Infinity Snap / Wonder Woman Bracelets / Black Panther / Strange / Scarlet Witch / Venom
      K.AudioFX.heroShockwave();
      const rad = hero.powerType === 'snap' ? 18 : 12.5;
      this.spawnPulseRing(pPos, hero.powerColor, rad);
      this.applyAreaImpact(pPos, rad, fx * 16, fz * 16);
      K.Physics.triggerShake(hero.powerType === 'snap' ? 0.85 : 0.62);
      K.UI.showToast(`${hero.name} unleashed ${hero.powerName}!`);
    },

    // === SALMAN KHAN SECONDARY [N]: "BAHAR MIL!" SHIRTLESS FLEX + VIP WHITE SUV SUMMON ===
    triggerBhaijaanSpecial() {
      const hero = this.getActiveHero();
      if (!hero || hero.id !== 'salman_khan') return false;
      if (K.Player.currentVehicle || (K.Combat && K.Combat.droneActive)) {
        K.UI.showToast('Exit vehicle first for Bhaijaan "Bahar Mil!" Flex!');
        return true;
      }
      this.bhaijaanShirtless = !this.bhaijaanShirtless;
      const bd = K.Player.rig && K.Player.rig.bhaijaanData;
      if (bd) {
        if (bd.jacketGrp) bd.jacketGrp.visible = !this.bhaijaanShirtless;
        if (bd.flexGrp) bd.flexGrp.visible = this.bhaijaanShirtless;
        if (bd.firozaAura) bd.firozaAura.visible = this.bhaijaanShirtless;
      }
      const pPos = K.Player.position;
      const yaw = K.Player.rotationY;
      const fx = Math.sin(yaw), fz = Math.cos(yaw);

      // Summon Bhai's Gleaming Pearl-White VIP SUV right beside him!
      if (this.bhaijaanShirtless) {
        const tmp = { x: pPos.x + fx * 4.8, z: pPos.z + fz * 4.8 };
        if (K.Physics) K.Physics.resolveCircleWorld(tmp, 1.8, null, pPos.y);
        K.Player.spawnAnyVehicle('Luxury SUV');
        const suv = K.Player.spawnedVehicles[K.Player.spawnedVehicles.length - 1];
        if (suv) {
          const gi = K.Riverfront ? K.Riverfront.getGroundInfo(tmp.x, tmp.z, pPos.y + 0.5) : { y: 0.125 };
          suv.label = 'Bhaijaan VIP White SUV (Driver Mode)';
          suv.position.set(tmp.x, gi.y, tmp.z);
          suv.rotationY = yaw;
          if (suv.mesh) { suv.mesh.position.copy(suv.position); suv.mesh.rotation.set(0, yaw, 0, 'YXZ'); }
          if (K.Customs) {
            if (K.Customs.applyPaint) K.Customs.applyPaint('pearl_white', 'gloss', suv, true);
            if (K.Customs.applyCustomPlate) K.Customs.applyCustomPlate('BHAI 2727', suv, true);
          }
        }
        if (K.Player.say) K.Player.say('BAHAR MIL TU! Aaj gaadi driver chalayega — footpath se door rehna!', 4.4);
        if (K.AudioFX && K.AudioFX.bhaijaanEntry) K.AudioFX.bhaijaanEntry();
        this.spawnPulseRing(pPos, 0x22D3EE, 8.5);
        if (K.Combat) K.Combat.heal(40, 30);
        K.UI.showToast('BHAIJAAN SHIRTLESS FLEX + VIP WHITE SUV SUMMONED! "Bahar mil tu!"');
      } else {
        if (K.Player.say) K.Player.say('Jacket wapas pehen li — Swagat nahi karoge hamara?!', 3.6);
        if (K.AudioFX) K.AudioFX.heroTransform();
        K.UI.showToast('Salman Khan: Classic Black Leather Jacket Restored!');
      }
      return true;
    },

    spawnPulseRing(center, colorHex, maxRadius) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.6, 1.4, 28),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(center.x, Math.max(0.25, center.y + 0.25), center.z);
      this.scene.add(ring);
      this.fxList.push({ mesh: ring, life: 0.55, maxLife: 0.55, maxRadius, kind: 'ring' });
    },

    applyAreaImpact(origin, radius, pushX, pushZ) {
      const inDubai = !!(K.World && K.World.isDubai());
      if (K.Combat) K.Combat.checkSmashRadius(origin, radius, new THREE.Vector3(pushX, 0, pushZ));
      if (!inDubai && K.Map) K.Map.scatterPigeons(origin, radius + 12);

      // Push active-city vehicles & police cruisers in blast radius
      const cityVehs = K.Player.getActiveCityVehicles ? K.Player.getActiveCityVehicles() : K.Player.vehicles;
      const allV = cityVehs.concat(K.Traffic.vehicles).concat(K.PoliceSystem.cruisers);
      for (let i = 0; i < allV.length; i++) {
        const v = allV[i];
        if (v.isTrain) continue;
        const dx = v.position.x - origin.x, dz = v.position.z - origin.z;
        const d = Math.hypot(dx, dz);
        if (d < radius && d > 0.1) {
          const factor = (1 - d / radius) * 20;
          v.vel.x += (dx / d) * factor;
          v.vel.z += (dz / d) * factor;
          v.vy = Math.max(v.vy || 0, 5.5);
          if (v.isTraffic) v.stunTimer = 2.0;
        }
      }

      // Knock back nearby pedestrians, heist guards, rival gangsters, street thieves & patrol officers!
      const hostilesArea = (K.Heists && K.Heists.getHostiles ? K.Heists.getHostiles() : [])
        .concat(K.Gameplay && K.Gameplay.getStreetEventHostiles ? K.Gameplay.getStreetEventHostiles() : []);
      const pedPool = (inDubai
        ? (K.Dubai && K.Dubai.citizens ? K.Dubai.citizens : [])
        : K.NPCs.ambientList.concat(K.Crowds ? K.Crowds.citizens : [])).concat(hostilesArea);
      if (K.PoliceSystem && K.PoliceSystem.officers) {
        K.PoliceSystem.officers.forEach((o) => {
          if (o.isDead) return;
          const dx = o.pos.x - origin.x, dz = o.pos.z - origin.z, d = Math.hypot(dx, dz);
          if (d < radius) K.PoliceSystem.damageOfficer(o, 55, new THREE.Vector3(dx / (d || 1), 0.25, dz / (d || 1)), 12, false);
        });
      }
      pedPool.forEach((hum) => {
        if (hum.isDead) return;
        const dx = hum.pos.x - origin.x, dz = hum.pos.z - origin.z;
        const d = Math.hypot(dx, dz);
        if (d < radius && hum.knockdownTimer <= 0) {
          K.NPCs.applyDamage(hum, 110, dx / (d || 1), dz / (d || 1), 12, 6.2, 10, { lethal: true, cash: 35 });
        }
      });

      // Blast loose props
      K.Physics.props.forEach((pr) => {
        const dx = pr.pos.x - origin.x, dz = pr.pos.z - origin.z;
        const d = Math.hypot(dx, dz);
        if (d < radius) {
          pr.vel.x += (dx / (d || 1)) * 14;
          pr.vel.z += (dz / (d || 1)) * 14;
          pr.spin = 12;
        }
      });
    },

    update(dt, t, keys, cameraYaw, touchInput) {
      if (this.powerCooldown > 0) this.powerCooldown = Math.max(0, this.powerCooldown - dt);

      const activeHero = this.getActiveHero();

      // Salman Khan Firoza Aura Buff Timer
      if (this.bhaijaanBuffTimer > 0) {
        this.bhaijaanBuffTimer = Math.max(0, this.bhaijaanBuffTimer - dt);
        if (this.bhaijaanBuffTimer <= 0 && K.Player.rig && K.Player.rig.bhaijaanData && K.Player.rig.bhaijaanData.firozaAura && !this.bhaijaanShirtless) {
          K.Player.rig.bhaijaanData.firozaAura.visible = false;
        }
      }

      // Wolverine passive healing regeneration
      if (activeHero && activeHero.regen && K.Combat && K.Combat.health > 0 && K.Combat.health < 100) {
        K.Combat.health = Math.min(100, K.Combat.health + dt * 4.5);
      }

      // Flight & Cape Animation for Active Hero
      if (activeHero && !K.Player.currentVehicle && !(K.Combat && K.Combat.droneActive)) {
        if (activeHero.canFly) {
          const climb = !!(keys['Space'] || touchInput.jump);
          const descend = !!(keys['ShiftLeft'] || keys['ShiftRight'] || touchInput.flyDown || (touchInput.sprintToggle && !this.isFlying));
          const wasFlying = this.isFlying;
          if (climb && K.Player.position.y > 0.4) this.isFlying = true;
          if (this.isFlying) {
            if (climb) K.Player.vy = 11.5;
            else if (descend) K.Player.vy = -12.0;
            else K.Player.vy = Math.sin(t * 3) * 0.6;

            const gFly = K.Riverfront ? K.Riverfront.getGroundInfo(K.Player.position.x, K.Player.position.z, K.Player.position.y).y : 0;
            const minFlyY = Math.max(-10.5, gFly);
            const maxHeroY = (K.World && K.World.isDubai()) ? 290 : 72;
            K.Player.position.y = Math.max(minFlyY, Math.min(maxHeroY, K.Player.position.y + K.Player.vy * dt));
            if (K.Player.position.y <= minFlyY + 0.06 && descend) {
              K.Player.position.y = minFlyY; K.Player.vy = 0; K.Player.isGrounded = true; this.isFlying = false;
            }
            // Glowing flight thruster / aura particles
            if (Math.random() < 0.55) {
              K.Physics.spawnDust(K.Player.position.x, K.Player.position.y + 0.3, K.Player.position.z, activeHero.powerColor);
            }
          }
          if (wasFlying !== this.isFlying) {
            if (this.isFlying && K.UI && K.UI.touchInput) K.UI.touchInput.fire = false;
            if (K.Weapons) { K.Weapons.syncHeldMeshes(); K.Weapons.syncHUD(); }
          }
        }
        if (K.Player.rig && K.Player.rig.capePivot) {
          K.Player.rig.capePivot.rotation.x = 0.16 + Math.min(0.65, K.Player.speed * 0.07) + Math.sin(t * 7) * 0.08;
        }
      } else {
        this.isFlying = false;
      }

      // Update Superpower Visual FX
      for (let i = this.fxList.length - 1; i >= 0; i--) {
        const fx = this.fxList[i];
        fx.life -= dt;
        if (fx.kind === 'ring') {
          const prog = 1 - Math.max(0, fx.life / fx.maxLife);
          fx.mesh.scale.setScalar(1 + prog * fx.maxRadius);
          fx.mesh.material.opacity = Math.max(0, (1 - prog) * 0.9);
        } else if (fx.kind === 'fade') {
          fx.mesh.material.opacity = Math.max(0, fx.life * 2.5);
        } else if (fx.kind === 'boomerang') {
          const prog = 1 - Math.max(0, fx.life / fx.maxLife);
          const dist = Math.sin(prog * Math.PI) * 16;
          fx.mesh.position.set(
            K.Player.position.x + fx.dir.x * dist,
            K.Player.position.y + 1.3,
            K.Player.position.z + fx.dir.z * dist
          );
          fx.mesh.rotation.y += dt * 24;
          if (!fx.hitDone && prog > 0.35) {
            fx.hitDone = true;
            this.applyAreaImpact(fx.mesh.position, 5.5, fx.dir.x * 16, fx.dir.z * 16);
          }
        }
        if (fx.life <= 0) {
          if (K.Perf) K.Perf.disposeObject(fx.mesh); else this.scene.remove(fx.mesh);
          this.fxList.splice(i, 1);
        }
      }

      // World Heroes reside in Ahmedabad — skip updates while exploring Dubai
      if (K.World && K.World.isDubai()) return;

      // Update All World Heroes & Recruited Hero Squad (with Zero-Removal Distance Culling!)
      const heroRef = (K.Combat && K.Combat.droneActive) ? K.Combat.dronePos : K.Player.position;
      const heroCullSq = Math.pow((K.Perf ? K.Perf.getProfile().lodDist : 92) * 1.35, 2);
      for (let i = 0; i < this.worldHeroes.length; i++) {
        const wh = this.worldHeroes[i];
        if (wh.id === this.activeHeroId) { wh.rig.root.visible = false; continue; }
        const sqIdxPre = this.squadIds.indexOf(wh.id);
        if (sqIdxPre === -1) {
          const dSqH = (wh.pos.x - heroRef.x) ** 2 + (wh.pos.z - heroRef.z) ** 2;
          const visH = dSqH <= heroCullSq;
          wh.rig.root.visible = visH;
          if (!visH) continue;
          if (wh.rig.setDetailLOD) wh.rig.setDetailLOD(dSqH < 484);
        } else {
          wh.rig.root.visible = true;
          if (wh.rig.setDetailLOD) wh.rig.setDetailLOD(true);
        }

        if (wh.speechTimer > 0) {
          wh.speechTimer -= dt;
          if (wh.speechTimer <= 0 && wh.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(wh.speechSprite); else wh.rig.root.remove(wh.speechSprite);
            wh.speechSprite = null;
          }
        }

        const sqIdx = this.squadIds.indexOf(wh.id);
        if (sqIdx !== -1) {
          const angleOff = (sqIdx - 1) * 1.1;
          const distBack = 2.6 + sqIdx * 0.7;
          const tx = K.Player.position.x - Math.sin(K.Player.rotationY + angleOff) * distBack;
          const tz = K.Player.position.z - Math.cos(K.Player.rotationY + angleOff) * distBack;
          const sqG = K.Riverfront ? K.Riverfront.getGroundInfo(tx, tz, (K.Player.position.y || 0) + 0.5) : { y: 0.125 };
          const target = new THREE.Vector3(tx, wh.canFly && this.isFlying ? K.Player.position.y : sqG.y, tz);
          const dx = target.x - wh.pos.x, dz = target.z - wh.pos.z, dist = Math.hypot(dx, dz);
          if (dist > 34) {
            wh.pos.copy(target);
          } else if (dist > 0.75) {
            const spd = Math.min(16, 4.2 + dist * 2.2);
            wh.pos.x += (dx / dist) * spd * dt;
            wh.pos.z += (dz / dist) * spd * dt;
            wh.pos.y += (target.y - wh.pos.y) * Math.min(1, dt * 4);
            wh.rig.root.rotation.y = Math.atan2(dx, dz);
            wh.walkCycle += dt * (spd * 1.8);
            const sw = Math.sin(wh.walkCycle) * 0.52;
            wh.rig.leftLeg.hip.rotation.x = sw; wh.rig.rightLeg.hip.rotation.x = -sw;
            wh.rig.leftArm.shoulder.rotation.x = -sw * 0.55; wh.rig.rightArm.shoulder.rotation.x = sw * 0.55;
          } else {
            wh.rig.leftLeg.hip.rotation.x = 0; wh.rig.rightLeg.hip.rotation.x = 0;
          }
          wh.rig.root.position.copy(wh.pos);
        } else {
          // Idle Hero Patrol / Hover at Landmark
          const d = K.Player.position.distanceTo(wh.pos);
          if (d < 10) {
            wh.rig.root.rotation.y = Math.atan2(K.Player.position.x - wh.pos.x, K.Player.position.z - wh.pos.z);
          }
          if (wh.canFly) {
            wh.rig.root.position.set(wh.pos.x, 0.55 + Math.sin(t * 2.2 + i) * 0.28, wh.pos.z);
          } else {
            wh.rig.root.position.copy(wh.pos);
          }
          wh.chatTimer -= dt;
          if (wh.chatTimer <= 0 && d < 14) {
            wh.chatTimer = 10 + Math.random() * 8;
            const line = wh.id === 'salman_khan'
              ? SALMAN_DIALOGUES[Math.floor(Math.random() * SALMAN_DIALOGUES.length)]
              : wh.quote;
            this.sayHero(wh, line, 4.2);
          }
        }
        if (wh.rig.capePivot) {
          wh.rig.capePivot.rotation.x = 0.18 + Math.sin(t * 4 + i) * 0.08;
        }
      }
    }
  };

  Superheroes.buildHeroRig = buildHeroRig;
  K.Superheroes = Superheroes;
})(window.KALUPUR);
