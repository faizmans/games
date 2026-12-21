window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Positioned directly beside Attarwala Chamber (-28, -86) with a 2.2m Old City alley gap!
  const SHOP_X = -46;
  const SHOP_Z = -86;
  const SHOP_W = 14.0; // X: [-53 .. -39]
  const SHOP_D = 11.0; // Z: [-91.5 .. -80.5] (Open entrance faces South toward Kalupur Tower!)

  const PRODUCTS = [
    { id: 'dark_compound', name: 'Dark Compound Chocolate (500g)', cat: 'Chocolate', price: 180, hp: 25, armor: 0, desc: 'Glossy dark baking chocolate slab for ganache & truffles' },
    { id: 'whip_cream',    name: 'Non-Dairy Whipping Cream (1L)',  cat: 'Dairy',     price: 195, hp: 30, armor: 0, desc: 'Chilled high-peak frosting cream for layered cakes' },
    { id: 'cake_premix',   name: 'Chocolate & Vanilla Premix (1kg)', cat: 'Premix',  price: 220, hp: 35, armor: 0, desc: 'Eggless soft sponge commercial bakery premix' },
    { id: 'fondant',       name: 'Sugar Fondant & Gum Paste (500g)', cat: 'Decor',   price: 160, hp: 15, armor: 20, desc: 'Smooth rollable white fondant for designer cakes' },
    { id: 'colors_sprink', name: 'Gel Food Colors & Sprinkles Kit', cat: 'Decor',    price: 140, hp: 20, armor: 10, desc: '6 vivid gel colors + rainbow & golden sugar pearls' },
    { id: 'choco_chips',   name: 'Choco Chips & Dutch Cocoa Tin',  cat: 'Chocolate', price: 210, hp: 30, armor: 15, desc: 'Bake-stable dark chips + unsweetened cocoa powder' },
    { id: 'cake_boxes',    name: 'Gold Cake Boards & Boxes (10x)', cat: 'Packaging', price: 120, hp: 10, armor: 10, desc: 'Sturdy 10-inch gold MDF bases + window pastry boxes' },
    { id: 'master_bundle', name: 'Wholesale Master Baker Combo',   cat: 'Bundle',    price: 540, hp: 100, armor: 50, desc: 'Full stock bundle + restores 100 HP & +50 Armor!' }
  ];

  // Autonomous Ahmedabad bakery shoppers visiting Sameer Trading!
  const SHOPPER_PROFILES = [
    { name: 'Bushra (Home Baker)', skin: '#f1c27d', shirt: '#EC4899', pants: '#1F2937', line: '2kg Dark Compound aur Whipping Cream pack kar do!', bagCol: 0xF59E0B, spend: 480 },
    { name: 'Gargi (Chubbys Desserts)', skin: '#f1c27d', shirt: '#F97316', pants: '#1E2430', line: 'Vanilla Premix aur Rainbow Sprinkles fresh stock hai?', bagCol: 0x38BDF8, spend: 640 },
    { name: 'Rameshbhai (Bakery)', skin: '#b57445', shirt: '#E2E8F0', pants: '#334155', line: '5L Whipping Cream aur 10-inch Gold Cake Boards chahiye!', bagCol: 0xEF4444, spend: 890 },
    { name: 'Amina Ben', skin: '#d99b66', shirt: '#10B981', pants: '#1E293B', line: 'Birthday cake ke liye White Fondant aur Gel Colors dena!', bagCol: 0xFACC15, spend: 360 },
    { name: 'Kaushal (Cafe Chef)', skin: '#d99b66', shirt: '#0284C7', pants: '#0F172A', line: 'Dutch Cocoa powder aur Choco Chips bulk mein chahiye.', bagCol: 0xA855F7, spend: 720 },
    { name: 'Farhan (Pastry Shop)', skin: '#b57445', shirt: '#D97706', pants: '#18181B', line: 'Red Velvet Premix aur Window Cake Boxes ready rakhna!', bagCol: 0x22C55E, spend: 540 }
  ];

  // Key interior waypoints (world coordinates inside Sameer Trading!)
  const WP_STREET_L  = new THREE.Vector3(SHOP_X - 7.5, 0.125, SHOP_Z + 8.6);
  const WP_STREET_R  = new THREE.Vector3(SHOP_X + 7.5, 0.125, SHOP_Z + 8.6);
  const WP_DOOR_OUT  = new THREE.Vector3(SHOP_X, 0.125, SHOP_Z + 7.0);
  const WP_DOOR_IN   = new THREE.Vector3(SHOP_X, 0.18, SHOP_Z + 3.4);
  const WP_AISLES = [
    { pos: new THREE.Vector3(SHOP_X - 4.4, 0.18, SHOP_Z + 1.0), faceYaw: -Math.PI / 2, label: 'Whipping Cream & Choco Fridge' },
    { pos: new THREE.Vector3(SHOP_X - 4.4, 0.18, SHOP_Z - 2.2), faceYaw: -Math.PI / 2, label: 'Compound Chocolate Rack' },
    { pos: new THREE.Vector3(SHOP_X - 0.8, 0.18, SHOP_Z - 3.3), faceYaw: Math.PI,      label: 'Cake Premix & Boxes Wall' },
    { pos: new THREE.Vector3(SHOP_X - 1.5, 0.18, SHOP_Z + 0.2), faceYaw: Math.PI / 2,  label: 'Fondant & Gel Colors Gondola' }
  ];
  const WP_CHECKOUT = new THREE.Vector3(SHOP_X + 3.3, 0.18, SHOP_Z - 0.4);

  function makeSalePopSprite(text) {
    const tex = K.Textures.makeCanvasTexture(200, 56, (ctx, W, H) => {
      ctx.fillStyle = 'rgba(17, 17, 19, 0.90)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(6, 6, W - 12, H - 12, 12);
      else ctx.rect(6, 6, W - 12, H - 12);
      ctx.fill();
      ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#4ADE80';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, W / 2, H / 2 + 1);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(1.75, 0.48, 1);
    return sp;
  }

  const SameerTrading = {
    scene: null,
    root: null,
    shopPos: new THREE.Vector3(SHOP_X, 0, SHOP_Z),
    counterPos: new THREE.Vector3(SHOP_X + 4.8, 0.18, SHOP_Z - 0.4),
    ownerRig: null,
    shoppers: [],
    salePops: [],
    spawnTimer: 0.8,
    shopperCursor: 0,
    customersServed: 14,
    shopRevenue: 6420,
    playerBag: {},
    pendingDelivery: false,
    modal: null,

    build(ahmedabadRoot) {
      this.scene = ahmedabadRoot;
      this.root = ahmedabadRoot;
      this.shoppers = [];
      this.salePops = [];
      this.spawnTimer = 0.6;

      const T = K.Textures;
      const g = new THREE.Group();
      g.position.set(SHOP_X, 0, SHOP_Z);

      const wallOutMat = new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#D6B892'), roughness: 0.78 });
      const wallInMat = new THREE.MeshStandardMaterial({ color: 0xFFF7ED, roughness: 0.65 });
      const darkTrim = new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.42, metalness: 0.55 });
      const chocoAccent = new THREE.MeshStandardMaterial({ color: 0x7C2D12, roughness: 0.48 });
      const goldTrim = new THREE.MeshStandardMaterial({ color: 0xE29B47, metalness: 0.72, roughness: 0.28 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0xE0F2FE, roughness: 0.08, metalness: 0.75, transparent: true, opacity: 0.26 });
      const shelfWood = new THREE.MeshStandardMaterial({ color: 0x9A6B42, roughness: 0.65 });
      const metalShelf = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.68, roughness: 0.30 });

      // 1. Tiled Cream & Warm-Caramel Interior Floor (14m x 11m)
      const floorTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#F5EFE6'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(124, 45, 18, 0.14)'; ctx.lineWidth = 2;
        for (let i = 0; i < W; i += 32) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke();
        }
      }, 'sameer_floor_tex');
      floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
      const floor = new THREE.Mesh(new THREE.BoxGeometry(SHOP_W + 0.4, 0.24, SHOP_D + 0.4), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.32 }));
      floor.position.y = 0.06; floor.receiveShadow = true; g.add(floor);

      const step = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.4), new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.82 }));
      step.position.set(0, 0.07, SHOP_D / 2 + 0.65); step.receiveShadow = true; g.add(step);

      // 2. Hollow Walkable Perimeter Walls (4.8m Ground Floor Height) — Wide 4.6m Open South Entrance!
      const northWall = new THREE.Mesh(new THREE.BoxGeometry(SHOP_W, 4.8, 0.42), wallInMat);
      northWall.position.set(0, 2.4, -SHOP_D / 2 + 0.21); northWall.castShadow = true; g.add(northWall);
      const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.8, SHOP_D), wallInMat);
      eastWall.position.set(SHOP_W / 2 - 0.21, 2.4, 0); eastWall.castShadow = true; g.add(eastWall);
      const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.8, SHOP_D), wallInMat);
      westWall.position.set(-SHOP_W / 2 + 0.21, 2.4, 0); westWall.castShadow = true; g.add(westWall);

      [-4.65, 4.65].forEach((wx) => {
        const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.0, 0.36), chocoAccent);
        lowerWall.position.set(wx, 0.5, SHOP_D / 2 - 0.18); g.add(lowerWall);
        const glassPane = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.8, 0.14), glassMat);
        glassPane.position.set(wx, 2.4, SHOP_D / 2 - 0.18); g.add(glassPane);
        const topTransom = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.0, 0.36), darkTrim);
        topTransom.position.set(wx, 4.3, SHOP_D / 2 - 0.18); g.add(topTransom);
      });
      const doorTransom = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.0, 0.40), darkTrim);
      doorTransom.position.set(0, 4.3, SHOP_D / 2 - 0.18); g.add(doorTransom);

      [-2.2, 1.8].forEach((cz) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.08, 0.28), new THREE.MeshBasicMaterial({ color: 0xFFFBEB }));
        strip.position.set(0, 4.72, cz); g.add(strip);
      });

      const upperTex = T.createOldCityBuildingTexture('#8C6244', '#7C2D12', '#FDE68A');
      const upperBlock = new THREE.Mesh(new THREE.BoxGeometry(SHOP_W, 5.8, SHOP_D), new THREE.MeshStandardMaterial({ map: upperTex, roughness: 0.76 }));
      upperBlock.position.y = 7.7; upperBlock.castShadow = true; upperBlock.receiveShadow = true; g.add(upperBlock);
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(SHOP_W + 0.5, 0.9, SHOP_D + 0.5), wallOutMat);
      parapet.position.y = 11.0; g.add(parapet);

      const awning = new THREE.Mesh(new THREE.BoxGeometry(SHOP_W + 0.4, 0.18, 2.2), chocoAccent);
      awning.position.set(0, 4.15, SHOP_D / 2 + 1.0); awning.rotation.x = 0.22; awning.castShadow = true; g.add(awning);
      const awningTrim = new THREE.Mesh(new THREE.BoxGeometry(SHOP_W + 0.42, 0.12, 0.14), goldTrim);
      awningTrim.position.set(0, 3.92, SHOP_D / 2 + 2.08); g.add(awningTrim);

      const mainSign = T.createShopBoard('SAMEER TRADING CO.', 'WHOLESALE BAKERY & CAKE RAW MATERIALS · સમેર ટ્રેડિંગ', '#2B1106', '#F59E0B', 13.0, 2.25);
      mainSign.position.set(0, 5.45, SHOP_D / 2 + 0.26); g.add(mainSign);

      // 3. DETAILED 3D BAKERY & CAKE RAW MATERIALS SHELVES & PRODUCTS!
      const buildShelfUnit = (lx, lz, rotY, shelfW, itemsFn) => {
        const sg = new THREE.Group();
        sg.position.set(lx, 0.18, lz);
        sg.rotation.y = rotY;
        const back = new THREE.Mesh(new THREE.BoxGeometry(shelfW, 2.8, 0.10), darkTrim);
        back.position.set(0, 1.4, -0.34); sg.add(back);
        [-shelfW * 0.48, shelfW * 0.48].forEach((px) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.8, 0.72), metalShelf);
          post.position.set(px, 1.4, 0); sg.add(post);
        });
        [0.42, 1.08, 1.74, 2.40].forEach((sy, levelIdx) => {
          const plank = new THREE.Mesh(new THREE.BoxGeometry(shelfW, 0.07, 0.72), shelfWood);
          plank.position.set(0, sy, 0); sg.add(plank);
          if (itemsFn) itemsFn(sg, sy + 0.04, levelIdx, shelfW);
        });
        g.add(sg);
      };

      const creamBoxMat = new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.4 });
      const creamWhiteMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.35 });
      const darkChocoMat = new THREE.MeshStandardMaterial({ color: 0x3B1D0E, roughness: 0.42 });
      const milkChocoMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.42 });
      const goldWrapMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, metalness: 0.65, roughness: 0.3 });
      const premixVanMat = new THREE.MeshStandardMaterial({ color: 0xFEF3C7, roughness: 0.72 });
      const premixRedMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.65 });
      const cakeBoxMat = new THREE.MeshStandardMaterial({ color: 0xFFFBEB, roughness: 0.55 });
      const gelCols = [0xEF4444, 0x3B82F6, 0xFACC15, 0x22C55E, 0xEC4899, 0xA855F7].map(
        (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.32 })
      );

      // A. WEST WALL — Chilled Whipping Cream Display + Compound Chocolate Slabs!
      buildShelfUnit(-SHOP_W / 2 + 0.82, 1.2, Math.PI / 2, 3.8, (sg, y, lvl) => {
        for (let x = -1.45; x <= 1.45; x += 0.42) {
          const h = lvl < 2 ? 0.42 : 0.34;
          const mat = (lvl % 2 === 0) ? creamWhiteMat : creamBoxMat;
          const carton = new THREE.Mesh(new THREE.BoxGeometry(0.26, h, 0.28), mat);
          carton.position.set(x, y + h / 2, 0.05); sg.add(carton);
        }
      });
      const chillSign = T.createShopBoard('WHIPPING CREAM · DAIRY', 'RICH CREAM · BUTTER · CHEESE', '#0C4A6E', '#38BDF8', 3.4, 0.62);
      chillSign.position.set(-SHOP_W / 2 + 0.46, 3.38, 1.2); chillSign.rotation.y = Math.PI / 2; g.add(chillSign);

      buildShelfUnit(-SHOP_W / 2 + 0.82, -2.6, Math.PI / 2, 3.4, (sg, y, lvl) => {
        for (let x = -1.25; x <= 1.25; x += 0.50) {
          const slab = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.18, 0.32), lvl % 2 === 0 ? darkChocoMat : milkChocoMat);
          slab.position.set(x, y + 0.09, 0.04); sg.add(slab);
          const wrap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.34), goldWrapMat);
          wrap.position.set(x, y + 0.14, 0.04); sg.add(wrap);
        }
      });
      const chocoSign = T.createShopBoard('COMPOUND CHOCOLATES', 'DARK · MILK · WHITE · COCOA', '#3B1D0E', '#F59E0B', 3.2, 0.62);
      chocoSign.position.set(-SHOP_W / 2 + 0.46, 3.38, -2.6); chocoSign.rotation.y = Math.PI / 2; g.add(chocoSign);

      // B. NORTH BACK WALL — Cake Premixes, Cake Boards & Window Cake Boxes!
      buildShelfUnit(-1.2, -SHOP_D / 2 + 0.82, 0, 7.6, (sg, y, lvl) => {
        if (lvl === 0) {
          for (let x = -3.1; x <= 3.1; x += 0.88) {
            const sack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.46, 0.44), (Math.round(x * 10) % 2 === 0) ? premixVanMat : premixRedMat);
            sack.position.set(x, y + 0.23, 0.04); sg.add(sack);
          }
        } else if (lvl === 1 || lvl === 2) {
          for (let x = -3.1; x <= 3.1; x += 0.92) {
            const box = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.36, 0.50), cakeBoxMat);
            box.position.set(x, y + 0.18, 0.02); sg.add(box);
            const board = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 14), goldTrim);
            board.position.set(x, y + 0.38, 0.02); sg.add(board);
          }
        } else {
          for (let x = -3.0; x <= 3.0; x += 0.78) {
            const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.34, 12), (Math.round(x) % 2 === 0) ? creamWhiteMat : chocoAccent);
            tub.position.set(x, y + 0.17, 0.02); sg.add(tub);
          }
        }
      });
      const backSign = T.createShopBoard('CAKE PREMIX · FONDANT · CAKE BOXES', 'ALL BAKERY RAW MATERIALS AT WHOLESALE RATE', '#2B1106', '#FACC15', 7.4, 0.95);
      backSign.position.set(-1.2, 3.52, -SHOP_D / 2 + 0.46); g.add(backSign);

      // C. CENTER DISPLAY GONDOLA — Colorful Gel Food Colors, Sprinkles & Choco Chips!
      const gondola = new THREE.Group();
      gondola.position.set(-0.6, 0.18, 0.2);
      const gBase = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.38, 3.6), shelfWood);
      gBase.position.y = 0.69; gBase.castShadow = true; gondola.add(gBase);
      const gTop = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 3.7), goldTrim);
      gTop.position.y = 1.40; gondola.add(gTop);
      for (let gz = -1.45; gz <= 1.45; gz += 0.48) {
        [-0.34, 0.34].forEach((gx, ci) => {
          const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 10), gelCols[Math.abs(Math.round(gz * 3) + ci) % gelCols.length]);
          jar.position.set(gx, 1.58, gz); gondola.add(jar);
          const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10), creamWhiteMat);
          lid.position.set(gx, 1.74, gz); gondola.add(lid);
        });
      }
      g.add(gondola);

      // D. EAST BILLING COUNTER, POS REGISTER & SHOPKEEPER SAMEER BHAI!
      const counter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 4.4), chocoAccent);
      counter.position.set(4.35, 0.70, -0.4); counter.castShadow = true; g.add(counter);
      const counterTop = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 4.55), goldTrim);
      counterTop.position.set(4.35, 1.24, -0.4); g.add(counterTop);
      const posScreen = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.46), darkTrim);
      posScreen.position.set(4.32, 1.50, -1.05); posScreen.rotation.y = 0.22; g.add(posScreen);
      const scaleBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.42), metalShelf);
      scaleBase.position.set(4.32, 1.32, 0.45); g.add(scaleBase);
      const counterBoard = T.createShopBoard('BILLING COUNTER · SAMEER BHAI', 'PRESS T / ACT TO BUY BAKERY STOCK', '#111113', '#F59E0B', 3.4, 0.72);
      counterBoard.position.set(SHOP_W / 2 - 0.46, 3.0, -0.4); counterBoard.rotation.y = -Math.PI / 2; g.add(counterBoard);

      const buyRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.32, 24),
        new THREE.MeshBasicMaterial({ color: 0xF59E0B, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
      );
      buyRing.rotation.x = -Math.PI / 2; buyRing.position.set(2.9, 0.20, -0.4); g.add(buyRing);
      this.buyRing = buyRing;

      const ownerRig = K.Characters.createRealisticHumanRig({
        skin: '#d99b66', shirt: '#F8FAFC', pants: '#1E293B'
      });
      ownerRig.root.position.set(5.45, 0.18, -0.4);
      ownerRig.root.rotation.y = -Math.PI / 2;
      const ownerTag = T.createSpeechSprite('Sameer Bhai · Bakery Wholesale');
      ownerTag.scale.set(2.4, 0.42, 1);
      ownerTag.position.set(0, 2.28, 0);
      ownerRig.root.add(ownerTag);
      g.add(ownerRig.root);
      this.ownerRig = ownerRig;

      ahmedabadRoot.add(g);

      // 4. HOLLOW WALKABLE PERIMETER COLLIDERS
      K.Physics.addStaticBox(SHOP_X, SHOP_Z - SHOP_D / 2 + 0.2, SHOP_W, 0.7);
      K.Physics.addStaticBox(SHOP_X + SHOP_W / 2 - 0.2, SHOP_Z, 0.7, SHOP_D);
      K.Physics.addStaticBox(SHOP_X - SHOP_W / 2 + 0.2, SHOP_Z, 0.7, SHOP_D);
      K.Physics.addStaticBox(SHOP_X - 4.65, SHOP_Z + SHOP_D / 2 - 0.2, 4.6, 0.65);
      K.Physics.addStaticBox(SHOP_X + 4.65, SHOP_Z + SHOP_D / 2 - 0.2, 4.6, 0.65);
      K.Physics.addStaticBox(SHOP_X + 4.35, SHOP_Z - 0.4, 1.35, 4.5, 1.4);
      K.Physics.addStaticBox(SHOP_X - 0.6, SHOP_Z + 0.2, 1.45, 3.7, 1.8);
      if (K.Physics.addVehicleOnlyBox) K.Physics.addVehicleOnlyBox(SHOP_X, SHOP_Z + SHOP_D / 2 - 0.2, 4.8, 0.7, 4.6);
    },

    isInsideShop(pos) {
      if (K.World && K.World.isDubai()) return false;
      return pos.y < 4.5
        && pos.x > SHOP_X - SHOP_W / 2 - 0.4 && pos.x < SHOP_X + SHOP_W / 2 + 0.4
        && pos.z > SHOP_Z - SHOP_D / 2 - 0.4 && pos.z < SHOP_Z + SHOP_D / 2 + 0.8;
    },

    isNearShop(pos) {
      if (K.World && K.World.isDubai()) return false;
      return this.isInsideShop(pos) || Math.hypot(pos.x - SHOP_X, pos.z - (SHOP_Z + SHOP_D / 2 + 1.5)) < 4.5;
    },

    spawnShopper() {
      if (!this.root || this.shoppers.length >= (K.IS_MOBILE ? 2 : 3)) return;
      const spec = SHOPPER_PROFILES[this.shopperCursor % SHOPPER_PROFILES.length];
      const fromLeft = this.shopperCursor % 2 === 0;
      this.shopperCursor++;

      const rig = K.Characters.createRealisticHumanRig({ skin: spec.skin, shirt: spec.shirt, pants: spec.pants });
      const startPos = (fromLeft ? WP_STREET_L : WP_STREET_R).clone();
      rig.root.position.copy(startPos);

      const bag = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.28, 0.16),
        new THREE.MeshStandardMaterial({ color: spec.bagCol, roughness: 0.6 })
      );
      bag.position.set(0, -0.32, 0.05);
      bag.visible = false;
      rig.rightArm.elbow.add(bag);

      this.root.add(rig.root);

      const aisle = WP_AISLES[Math.floor(Math.random() * WP_AISLES.length)];
      this.shoppers.push({
        isShopper: true,
        spec,
        rig,
        bag,
        pos: startPos.clone(),
        vel: new THREE.Vector3(),
        vy: 0,
        r: 0.34,
        hp: 100,
        isDead: false,
        deadTimer: 0,
        knockdownTimer: 0,
        tumbleSpeed: 0,
        walkCycle: Math.random() * 6,
        state: 'to_door',
        aisle,
        exitStreet: fromLeft ? WP_STREET_R : WP_STREET_L,
        waitTimer: 0,
        speechSprite: null,
        speechTimer: 0
      });
    },

    sayShopper(sh, text, dur = 3.6) {
      if (!sh || sh.isDead || sh._inAmbulance || sh._inClinicBed) return;
      if (sh.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(sh.speechSprite); else sh.rig.root.remove(sh.speechSprite);
        sh.speechSprite = null;
      }
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: (sh.spec && sh.spec.name) ? sh.spec.name.split('(')[0].trim() : 'CUSTOMER',
        bg: '#FFF7E4',
        accent: '#F59E0B'
      });
      sp.scale.set(3.45, 0.96, 1);
      sp.position.set(0, 2.52, 0);
      sh.rig.root.add(sp);
      sh.speechSprite = sp;
      sh.speechTimer = dur;
    },

    sayOwner(text, dur = 3.8) {
      if (!this.ownerRig || !this.ownerRig.root || !text) return;
      if (this.ownerSpeechSprite) {
        if (K.Perf) K.Perf.disposeObject(this.ownerSpeechSprite); else this.ownerRig.root.remove(this.ownerSpeechSprite);
        this.ownerSpeechSprite = null;
      }
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: 'SAMEER BHAI',
        bg: '#FFF7E4',
        accent: '#F59E0B'
      });
      sp.scale.set(3.5, 0.96, 1);
      sp.position.set(0, 2.74, 0);
      this.ownerRig.root.add(sp);
      this.ownerSpeechSprite = sp;
      this.ownerSpeechTimer = dur;
    },

    spawnSalePop(amount) {
      if (!this.root) return;
      const sp = makeSalePopSprite(`+₹${amount} SALE`);
      sp.position.set(SHOP_X + 4.3, 2.35, SHOP_Z - 0.4);
      this.root.add(sp);
      this.salePops.push({ sprite: sp, life: 1.65 });
    },

    openShopModal() {
      this.renderShopModal();
      const el = document.getElementById('sameerModal');
      if (el && typeof bootstrap !== 'undefined') {
        if (!this.modal) this.modal = new bootstrap.Modal(el);
        this.modal.show();
      }
    },

    buyProduct(prodId) {
      const item = PRODUCTS.find((p) => p.id === prodId);
      if (!item) return;
      if (K.Player.cash < item.price) {
        K.UI.showToast(`Need ₹${item.price} for ${item.name}!`);
        return;
      }
      K.Player.cash -= item.price;
      this.playerBag[item.id] = (this.playerBag[item.id] || 0) + 1;
      this.shopRevenue += item.price;
      this.customersServed++;
      if (K.Combat && (item.hp > 0 || item.armor > 0)) {
        K.Combat.heal(item.hp, item.armor);
      }
      if (K.AudioFX) K.AudioFX.cash();
      this.spawnSalePop(item.price);
      this.sayOwner(`Fresh ${item.cat} packed! Shukriya bhai!`, 3.6);
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast(`Bought ${item.name} (-₹${item.price}) from Sameer Trading!`);
      }
      this.renderShopModal();
    },

    startBakeryDelivery() {
      const totalItems = Object.values(this.playerBag).reduce((a, b) => a + b, 0);
      if (totalItems <= 0) {
        K.UI.showToast('Buy any bakery raw material first to deliver a wholesale order!');
        return;
      }
      if (this.modal) this.modal.hide();
      this.pendingDelivery = true;
      const reward = Math.min(950, 260 + totalItems * 140);
      if (K.UI) {
        K.UI.activeGig = { id: 'sameer_delivery', title: 'Bakery Supply Drop · Manek Chowk', x: -44, z: 186, reward };
        K.Map.setWaypoint('Bakery Supply Drop · Manek Chowk', -44, 186);
        K.UI.showToast(`Bakery Supply Delivery started! Drop stock at Manek Chowk for +₹${reward}!`);
      }
      this.playerBag = {};
    },

    renderShopModal() {
      const statsEl = document.getElementById('sameer-shop-stats');
      const cashEl = document.getElementById('sameer-player-cash');
      const listEl = document.getElementById('sameer-products-list');
      const delBtn = document.getElementById('sameer-deliver-btn');
      if (statsEl) statsEl.textContent = `Shop Sales Today: ${this.customersServed} Buyers · ₹${this.shopRevenue.toLocaleString('en-IN')}`;
      if (cashEl) cashEl.textContent = `Wallet: ₹${K.Player.cash}`;
      const bagTotal = Object.values(this.playerBag).reduce((a, b) => a + b, 0);
      if (delBtn) {
        delBtn.disabled = bagTotal <= 0;
        delBtn.textContent = bagTotal > 0
          ? `Deliver ${bagTotal} Stock Pack${bagTotal > 1 ? 's' : ''} to Manek Chowk (+₹${Math.min(950, 260 + bagTotal * 140)})`
          : 'Buy Raw Materials Above to Unlock Delivery Profit';
      }
      if (!listEl) return;
      listEl.innerHTML = '';
      PRODUCTS.forEach((p) => {
        const qty = this.playerBag[p.id] || 0;
        const row = document.createElement('div');
        row.className = 'list-tile d-flex justify-content-between align-items-center gap-2 py-2 px-2';
        row.innerHTML = `
          <div class="min-w-0">
            <div class="small fw-semibold text-light">${p.name} ${qty > 0 ? `<span class="badge bg-success font-mono ms-1">x${qty}</span>` : ''}</div>
            <div class="text-secondary" style="font-size:0.66rem;">${p.desc}</div>
          </div>
          <button type="button" class="btn btn-sm btn-sandstone font-mono fw-bold flex-shrink-0 px-2 py-1" style="font-size:0.70rem;">₹${p.price}</button>`;
        row.querySelector('button').addEventListener('click', () => this.buyProduct(p.id));
        listEl.appendChild(row);
      });
    },

    update(dt, t) {
      if (K.World && K.World.isDubai()) return;

      if (this.buyRing) {
        this.buyRing.scale.setScalar(1 + Math.sin(t * 3.4) * 0.08);
      }

      if (this.ownerRig) {
        this.ownerRig.leftArm.shoulder.rotation.x = Math.sin(t * 2.1) * 0.06;
        this.ownerRig.rightArm.shoulder.rotation.x = -Math.sin(t * 2.1) * 0.06;
        if (this.ownerSpeechTimer > 0) {
          this.ownerSpeechTimer -= dt;
          if (this.ownerSpeechTimer <= 0 && this.ownerSpeechSprite) {
            if (K.Perf) K.Perf.disposeObject(this.ownerSpeechSprite); else this.ownerRig.root.remove(this.ownerSpeechSprite);
            this.ownerSpeechSprite = null;
          }
        }
      }

      for (let i = this.salePops.length - 1; i >= 0; i--) {
        const sp = this.salePops[i];
        sp.life -= dt;
        sp.sprite.position.y += dt * 0.85;
        sp.sprite.material.opacity = Math.max(0, Math.min(1, sp.life));
        if (sp.life <= 0) {
          if (K.Perf) K.Perf.disposeObject(sp.sprite); else this.root.remove(sp.sprite);
          this.salePops.splice(i, 1);
        }
      }

      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.shoppers.length < (K.IS_MOBILE ? 2 : 3)) {
        this.spawnShopper();
        this.spawnTimer = 4.5 + Math.random() * 4.0;
      }

      const moveTo = (sh, target, spd) => {
        const dx = target.x - sh.pos.x, dz = target.z - sh.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.35) return true;
        sh.pos.x += (dx / d) * spd * dt;
        sh.pos.z += (dz / d) * spd * dt;
        sh.pos.y = this.isInsideShop(sh.pos) ? 0.18 : 0.125;
        sh.rig.root.position.copy(sh.pos);
        sh.rig.root.rotation.y = Math.atan2(dx, dz);
        sh.walkCycle += dt * (1.8 + spd * 1.5);
        if (K.Characters && K.Characters.applyRealisticGait) {
          K.Characters.applyRealisticGait(sh.rig, sh.walkCycle, spd, t, { blend: 1 });
        }
        return false;
      };

      for (let i = this.shoppers.length - 1; i >= 0; i--) {
        const sh = this.shoppers[i];
        if (sh._inAmbulance || sh._inClinicBed) continue;
        if (sh.isDead && sh.speechSprite) {
          if (K.Perf) K.Perf.disposeObject(sh.speechSprite); else sh.rig.root.remove(sh.speechSprite);
          sh.speechSprite = null; sh.speechTimer = 0;
        }
        if (sh.isDead || sh.knockdownTimer > 0) {
          if (K.NPCs && K.NPCs.stepKnockdown) {
            K.NPCs.stepKnockdown(sh, dt);
            sh.rig.root.position.copy(sh.pos);
          }
          // Permanently remove dead shopper once out of player sight so a fresh shopper walks in from street!
          const dP = Math.hypot(K.Player.position.x - sh.pos.x, K.Player.position.z - sh.pos.z);
          if (sh.isDead && !sh._ambClaimed && ((sh.deadTimer <= 0 && dP > 24) || sh.deadTimer < -18)) {
            if (K.Perf) K.Perf.disposeObject(sh.rig.root); else this.root.remove(sh.rig.root);
            this.shoppers.splice(i, 1);
          }
          continue;
        }
        if (sh.speechTimer > 0) {
          sh.speechTimer -= dt;
          if (sh.speechTimer <= 0 && sh.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(sh.speechSprite); else sh.rig.root.remove(sh.speechSprite);
            sh.speechSprite = null;
          }
        }

        if (sh.state === 'to_door') {
          if (moveTo(sh, WP_DOOR_OUT, 1.85)) sh.state = 'enter';
        } else if (sh.state === 'enter') {
          if (moveTo(sh, WP_DOOR_IN, 1.75)) sh.state = 'browse';
        } else if (sh.state === 'browse') {
          if (moveTo(sh, sh.aisle.pos, 1.65)) {
            sh.state = 'wait_browse';
            sh.waitTimer = 3.2 + Math.random() * 2.2;
            sh.rig.root.rotation.y = sh.aisle.faceYaw;
            if (K.Characters && K.Characters.applyRealisticGait) {
              K.Characters.applyRealisticGait(sh.rig, 0, 0, t, { blend: 0 });
            }
            const dP = Math.hypot(K.Player.position.x - sh.pos.x, K.Player.position.z - sh.pos.z);
            if (dP < 26) this.sayShopper(sh, sh.spec.line, 3.4);
          }
        } else if (sh.state === 'wait_browse') {
          sh.waitTimer -= dt;
          if (sh.waitTimer <= 0) sh.state = 'to_counter';
        } else if (sh.state === 'to_counter') {
          if (moveTo(sh, WP_CHECKOUT, 1.70)) {
            sh.state = 'checkout';
            sh.waitTimer = 2.4;
            sh.rig.root.rotation.y = Math.PI / 2;
            if (K.Characters && K.Characters.applyRealisticGait) {
              K.Characters.applyRealisticGait(sh.rig, 0, 0, t, { blend: 0 });
            }
          }
        } else if (sh.state === 'checkout') {
          sh.waitTimer -= dt;
          if (sh.waitTimer <= 0) {
            sh.bag.visible = true;
            this.customersServed++;
            this.shopRevenue += sh.spec.spend;
            const dP = Math.hypot(K.Player.position.x - SHOP_X, K.Player.position.z - SHOP_Z);
            if (dP < 24) {
              this.spawnSalePop(sh.spec.spend);
              if (K.AudioFX) K.AudioFX.cash();
            }
            sh.state = 'exit_door';
          }
        } else if (sh.state === 'exit_door') {
          if (moveTo(sh, WP_DOOR_OUT, 1.75)) sh.state = 'leave';
        } else if (sh.state === 'leave') {
          if (moveTo(sh, sh.exitStreet, 1.85)) {
            if (K.Perf) K.Perf.disposeObject(sh.rig.root); else this.root.remove(sh.rig.root);
            this.shoppers.splice(i, 1);
          }
        }
      }
    }
  };

  K.SameerTrading = SameerTrading;
})(window.KALUPUR);
