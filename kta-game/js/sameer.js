window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Positioned directly beside Attarwala Chamber (-28, -86) with a 2.2m Old City alley gap!
  const SHOP_X = -46;
  const SHOP_Z = -86;
  const SHOP_W = 14.0; // X: [-53 .. -39]
  const SHOP_D = 11.0; // Z: [-91.5 .. -80.5] (Open entrance faces South toward Kalupur Tower!)

  // Authentic 16-Product Kalupur Wholesale Bakery Raw Material Catalog (6 Categories!)
  const CATEGORIES = ['All', 'Chocolate', 'Dairy', 'Premix', 'Glazes', 'Decor', 'Packaging'];

  const PRODUCTS = [
    { id: 'dark_compound',      name: 'Dark Compound Slab (500g)',          cat: 'Chocolate', unit: '500g',  price: 160, maxStock: 18, hp: 25, armor: 0,  aisle: 'Chocolate', desc: 'Glossy dark baking chocolate for truffle ganache & coatings' },
    { id: 'milk_white_comp',    name: 'Milk & White Compound Duo (1kg)',    cat: 'Chocolate', unit: '1kg',   price: 195, maxStock: 14, hp: 30, armor: 5,  aisle: 'Chocolate', desc: 'Smooth moulding compound bars for drips & pralines' },
    { id: 'choco_chips',        name: 'Bake-Stable Choco Chips (1kg)',      cat: 'Chocolate', unit: '1kg',   price: 240, maxStock: 14, hp: 32, armor: 10, aisle: 'Chocolate', desc: 'Rich dark chocolate chips that hold shape in muffins & cookies' },
    { id: 'dutch_cocoa',        name: 'Dutch Alkalized Cocoa Tin (500g)',   cat: 'Chocolate', unit: '500g',  price: 210, maxStock: 12, hp: 22, armor: 10, aisle: 'Chocolate', desc: 'Deep-color unsweetened cocoa powder for brownies & sponges' },
    { id: 'choco_sauce',        name: 'Chocolate Truffle Sauce (1L)',       cat: 'Chocolate', unit: '1L',    price: 265, maxStock: 10, hp: 35, armor: 10, aisle: 'Chocolate', desc: 'Pourable café-grade chocolate topping & waffle drizzle' },
    { id: 'whip_cream',         name: 'Non-Dairy Whipping Cream (1L)',      cat: 'Dairy',     unit: '1L',    price: 175, maxStock: 18, hp: 30, armor: 0,  aisle: 'Dairy',     desc: 'Chilled high-peak frosting cream — holds shape in Ahmedabad heat' },
    { id: 'heavy_whip_case',    name: 'Whip Topping Bulk Pack (2L)',        cat: 'Dairy',     unit: '2L',    price: 320, maxStock: 10, hp: 45, armor: 15, aisle: 'Dairy',     desc: 'Commercial baker’s twin-pack whipping cream at wholesale rate' },
    { id: 'vanilla_premix',     name: 'Eggless Vanilla Sponge Premix (1kg)',cat: 'Premix',    unit: '1kg',   price: 200, maxStock: 16, hp: 35, armor: 0,  aisle: 'Premix',    desc: 'Fluffy commercial sponge premix — just add water & oil' },
    { id: 'choco_red_premix',   name: 'Chocolate & Red Velvet Premix (1kg)',cat: 'Premix',    unit: '1kg',   price: 235, maxStock: 14, hp: 40, armor: 5,  aisle: 'Premix',    desc: 'Rich velvety cake premix for patisserie & celebration cakes' },
    { id: 'yeast_baking',       name: 'Active Dry Yeast & Baking Powder',   cat: 'Premix',    unit: 'Pack',  price: 125, maxStock: 16, hp: 15, armor: 5,  aisle: 'Premix',    desc: 'Fast-rising bread yeast & double-acting baking powder combo' },
    { id: 'kiwi_mango_glaze',   name: 'Kiwi & Mango Mirror Glaze (1kg)',    cat: 'Glazes',    unit: '1kg',   price: 340, maxStock: 10, hp: 30, armor: 20, aisle: 'Decor',     desc: 'Glossy fruit cold-glaze buckets for bakery pastry shine' },
    { id: 'fruit_crush',        name: 'Berry & Litchi Fruit Crush (1L)',    cat: 'Glazes',    unit: '1L',    price: 220, maxStock: 12, hp: 35, armor: 10, aisle: 'Decor',     desc: 'Real fruit crush for cake fillings, mocktails & milkshakes' },
    { id: 'gel_colors',         name: 'Gel Food Colors 6-Shade Kit',        cat: 'Decor',     unit: '6x20g', price: 140, maxStock: 15, hp: 15, armor: 10, aisle: 'Decor',     desc: 'Concentrated chef gel colors — vivid shades without thinning cream' },
    { id: 'liquid_colors',      name: 'Liquid Colors & Essence Trio',       cat: 'Decor',     unit: '3x100ml',price: 115, maxStock: 16, hp: 12, armor: 8,  aisle: 'Decor',     desc: 'Pink, Orange & Blue food colors + Vanilla/Coconut essence' },
    { id: 'fondant',            name: 'Smooth White Sugar Fondant (500g)',  cat: 'Decor',     unit: '500g',  price: 165, maxStock: 14, hp: 20, armor: 15, aisle: 'Decor',     desc: 'Pliable crack-free fondant & gum paste for theme cakes' },
    { id: 'cake_boxes',         name: '10" Gold Boards & Cake Boxes (10x)', cat: 'Packaging', unit: '10 Set',price: 125, maxStock: 20, hp: 0,  armor: 15, aisle: 'Premix',    desc: 'Sturdy gold MDF cake bases + transparent window pastry boxes' },
    { id: 'master_bundle',      name: 'Master Baker Wholesale Carton',      cat: 'Packaging', unit: 'Carton',price: 560, maxStock: 8,  hp: 100,armor: 50, aisle: 'Chocolate', desc: 'Complete bakery starter carton + restores 100 HP & +50 Armor!' }
  ];

  // Real Ahmedabad Wholesale Bakery Clients for Profitable Delivery Orders!
  const DELIVERY_CLIENTS = [
    { id: 'bushra',  name: 'Bushra’s Home Bakery',     area: 'Tankshal Market',        x: -106, z: 74,  margin: 1.52, bonus: 140 },
    { id: 'gargi',   name: 'Gargi · Chubbys Desserts', area: 'Manek Chowk Night Plaza',x: -44,  z: 186, margin: 1.56, bonus: 160 },
    { id: 'kaushal', name: 'Kaushal · Tail Space Cafe',area: 'Sabarmati Riverfront',   x: -248, z: 34,  margin: 1.62, bonus: 180 },
    { id: 'sindhi',  name: 'Sindhi Market Pastry Hub', area: 'Sindhi Market · Revdi',  x: 138,  z: 108, margin: 1.55, bonus: 150 },
    { id: 'station', name: 'Ahmedabad Jn Cafe Stall',  area: 'Station Forecourt',      x: 188,  z: 52,  margin: 1.60, bonus: 170 }
  ];

  // Autonomous Ahmedabad bakery shoppers visiting Sameer Trading!
  const SHOPPER_PROFILES = [
    { name: 'Bushra (Home Baker)', skin: '#f1c27d', shirt: '#EC4899', pants: '#1F2937', line: '2kg Dark Compound aur Whipping Cream pack kar do!', bagCol: 0xF59E0B, spend: 480, wants: ['dark_compound', 'whip_cream'] },
    { name: 'Gargi (Chubbys Desserts)', skin: '#f1c27d', shirt: '#F97316', pants: '#1E2430', line: 'Vanilla Premix aur Gel Colors fresh stock hai?', bagCol: 0x38BDF8, spend: 640, wants: ['vanilla_premix', 'gel_colors'] },
    { name: 'Rameshbhai (Bakery)', skin: '#b57445', shirt: '#E2E8F0', pants: '#334155', line: '5L Whipping Cream aur 10-inch Gold Cake Boards chahiye!', bagCol: 0xEF4444, spend: 890, wants: ['heavy_whip_case', 'cake_boxes'] },
    { name: 'Amina Ben', skin: '#d99b66', shirt: '#10B981', pants: '#1E293B', line: 'Birthday cake ke liye White Fondant aur Fruit Crush dena!', bagCol: 0xFACC15, spend: 385, wants: ['fondant', 'fruit_crush'] },
    { name: 'Kaushal (Cafe Chef)', skin: '#d99b66', shirt: '#0284C7', pants: '#0F172A', line: 'Dutch Cocoa powder aur Choco Chips bulk mein chahiye.', bagCol: 0xA855F7, spend: 720, wants: ['dutch_cocoa', 'choco_chips'] },
    { name: 'Farhan (Pastry Shop)', skin: '#b57445', shirt: '#D97706', pants: '#18181B', line: 'Red Velvet Premix aur Mango Mirror Glaze ready rakhna!', bagCol: 0x22C55E, spend: 575, wants: ['choco_red_premix', 'kiwi_mango_glaze'] }
  ];

  // Safe Obstacle-Free Interior Waypoints (Never Clips Through Center Gondola!)
  const WP_STREET_L  = new THREE.Vector3(SHOP_X - 7.8, 0.125, SHOP_Z + 8.6);
  const WP_STREET_R  = new THREE.Vector3(SHOP_X + 7.8, 0.125, SHOP_Z + 8.6);
  const WP_DOOR_OUT  = new THREE.Vector3(SHOP_X, 0.125, SHOP_Z + 7.0);
  const WP_DOOR_IN   = new THREE.Vector3(SHOP_X, 0.18, SHOP_Z + 3.5);
  const WP_CORRIDOR_S = new THREE.Vector3(SHOP_X + 1.6, 0.18, SHOP_Z + 3.2);
  const WP_CORRIDOR_N = new THREE.Vector3(SHOP_X + 1.6, 0.18, SHOP_Z - 3.0);

  const WP_AISLES = [
    { pos: new THREE.Vector3(SHOP_X - 4.4, 0.18, SHOP_Z + 1.2), faceYaw: -Math.PI / 2, cat: 'Dairy',     label: 'Whipping Cream Chiller',  via: 'south' },
    { pos: new THREE.Vector3(SHOP_X - 4.4, 0.18, SHOP_Z - 2.4), faceYaw: -Math.PI / 2, cat: 'Chocolate', label: 'Compound Chocolate Rack', via: 'north' },
    { pos: new THREE.Vector3(SHOP_X - 1.2, 0.18, SHOP_Z - 3.3), faceYaw: Math.PI,      cat: 'Premix',    label: 'Cake Premix & Boxes Wall',via: 'north' },
    { pos: new THREE.Vector3(SHOP_X - 2.0, 0.18, SHOP_Z + 0.2), faceYaw: Math.PI / 2,  cat: 'Decor',     label: 'Colors, Glazes & Fondant',via: 'south' }
  ];

  // 3 Distinct Orderly Checkout Queue Slots in front of Sameer Bhai's Billing Counter!
  const WP_QUEUE = [
    new THREE.Vector3(SHOP_X + 3.1, 0.18, SHOP_Z - 0.4),
    new THREE.Vector3(SHOP_X + 3.1, 0.18, SHOP_Z + 1.1),
    new THREE.Vector3(SHOP_X + 2.9, 0.18, SHOP_Z + 2.5)
  ];

  function makeSalePopSprite(text) {
    const tex = K.Textures.makeCanvasTexture(200, 56, (ctx, W, H) => {
      ctx.fillStyle = 'rgba(17, 17, 19, 0.92)';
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
    sp.scale.set(1.8, 0.50, 1);
    return sp;
  }

  const SameerTrading = {
    scene: null,
    root: null,
    shopPos: new THREE.Vector3(SHOP_X, 0, SHOP_Z),
    counterPos: new THREE.Vector3(SHOP_X + 4.8, 0.18, SHOP_Z - 0.4),
    ownerRig: null,
    buyRing: null,
    aisleRings: [],
    shoppers: [],
    salePops: [],
    spawnTimer: 0.8,
    restockTimer: 75.0,
    shopperCursor: 0,
    customersServed: 14,
    shopRevenue: 6420,
    loyaltyOrders: 0,
    invoiceCounter: 1042,
    activeCategory: 'All',
    activeTab: 'catalog', // 'catalog' | 'orders' | 'bag' | 'chat'
    searchQuery: '',
    cart: {},
    playerBag: {},
    stock: {},
    haggleDiscountActive: false,
    haggleUsedToday: false,
    activeOrders: [],
    activeDeliveryMeta: null,
    lastInvoice: null,
    pendingDelivery: false,
    modal: null,
    products: PRODUCTS,
    categories: CATEGORIES,

    initStockAndOrders() {
      PRODUCTS.forEach((p) => {
        if (typeof this.stock[p.id] !== 'number') this.stock[p.id] = p.maxStock;
      });
      if (!this.activeOrders || this.activeOrders.length < 3) {
        this.activeOrders = [];
        for (let i = 0; i < 3; i++) this.activeOrders.push(this.generateClientOrder(i));
      }
    },

    initProfile(profile) {
      if (profile && profile.sameerData) {
        const d = profile.sameerData;
        if (typeof d.customersServed === 'number') this.customersServed = d.customersServed;
        if (typeof d.shopRevenue === 'number') this.shopRevenue = d.shopRevenue;
        if (typeof d.loyaltyOrders === 'number') this.loyaltyOrders = d.loyaltyOrders;
        if (typeof d.invoiceCounter === 'number') this.invoiceCounter = d.invoiceCounter;
        if (d.playerBag && typeof d.playerBag === 'object') this.playerBag = { ...d.playerBag };
        if (d.stock && typeof d.stock === 'object') this.stock = { ...d.stock };
      }
      this.initStockAndOrders();
    },

    exportSaveData() {
      return {
        customersServed: this.customersServed,
        shopRevenue: this.shopRevenue,
        loyaltyOrders: this.loyaltyOrders,
        invoiceCounter: this.invoiceCounter,
        playerBag: { ...this.playerBag },
        stock: { ...this.stock }
      };
    },

    getLoyaltyTier() {
      if (this.loyaltyOrders >= 8) return { name: 'GOLD VIP BAKER', pct: 0.12, badge: 'bg-warning text-dark', nextAt: null };
      if (this.loyaltyOrders >= 3) return { name: 'SILVER BAKER', pct: 0.05, badge: 'bg-info text-dark', nextAt: 8 };
      return { name: 'REGULAR BUYER', pct: 0.0, badge: 'bg-secondary', nextAt: 3 };
    },

    generateClientOrder(seedIdx = 0) {
      const usedClients = new Set((this.activeOrders || []).map((o) => o.client.id));
      let client = DELIVERY_CLIENTS.find((c) => !usedClients.has(c.id));
      if (!client) client = DELIVERY_CLIENTS[(seedIdx + Math.floor(Math.random() * DELIVERY_CLIENTS.length)) % DELIVERY_CLIENTS.length];

      // Pick 2 distinct everyday wholesale items (excluding master_bundle)
      const pool = PRODUCTS.filter((p) => p.id !== 'master_bundle');
      const p1 = pool[(seedIdx * 5 + Math.floor(Math.random() * pool.length)) % pool.length];
      let p2 = pool[(seedIdx * 3 + 4 + Math.floor(Math.random() * pool.length)) % pool.length];
      if (p2.id === p1.id) p2 = pool[(pool.indexOf(p1) + 3) % pool.length];

      const q1 = 1 + (Math.floor(Math.random() * 2));
      const q2 = 1 + (Math.floor(Math.random() * 2));
      const items = [
        { id: p1.id, qty: q1 },
        { id: p2.id, qty: q2 }
      ];
      const baseCost = p1.price * q1 + p2.price * q2;
      const payout = Math.round(baseCost * client.margin) + client.bonus;
      return {
        uid: `ord_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
        client,
        items,
        baseCost,
        payout,
        expressSec: 75,
        expressBonus: 150
      };
    },

    build(ahmedabadRoot) {
      this.scene = ahmedabadRoot;
      this.root = ahmedabadRoot;
      this.shoppers = [];
      this.salePops = [];
      this.aisleRings = [];
      this.spawnTimer = 0.6;
      this.initStockAndOrders();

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

      const mainSign = T.createShopBoard('SAMEER TRADING CO.', 'SHOP 11 · ATTARWALA CHAMBER · BAKERY WHOLESALE · સમેર ટ્રેડિંગ', '#2B1106', '#F59E0B', 13.4, 2.25);
      mainSign.position.set(0, 5.45, SHOP_D / 2 + 0.26); g.add(mainSign);

      // Hanging Wholesale Promo Banner inside above Gondola!
      const promoBoard = T.createShopBoard('WHOLESALE DEAL · 3+ PACKS = 10% OFF', 'LIVE CLIENT ORDERS · INSTANT PAKKA BILL · PRESS T', '#111113', '#FACC15', 5.2, 0.78);
      promoBoard.position.set(-0.6, 3.85, 0.2); g.add(promoBoard);

      // 3. DETAILED 3D BAKERY & CAKE RAW MATERIALS SHELVES + CHILLED FRIDGE!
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

      // A. WEST WALL — Illuminated Glass-Door Dairy Chiller Fridge + Compound Chocolate Slabs!
      buildShelfUnit(-SHOP_W / 2 + 0.82, 1.2, Math.PI / 2, 3.8, (sg, y, lvl) => {
        for (let x = -1.45; x <= 1.45; x += 0.42) {
          const h = lvl < 2 ? 0.42 : 0.34;
          const mat = (lvl % 2 === 0) ? creamWhiteMat : creamBoxMat;
          const carton = new THREE.Mesh(new THREE.BoxGeometry(0.26, h, 0.28), mat);
          carton.position.set(x, y + h / 2, 0.05); sg.add(carton);
        }
      });
      // Glass Chiller Front Door & Cool Blue Interior LED Strip
      const chillerGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.75, 3.75), new THREE.MeshStandardMaterial({ color: 0xBAE6FD, roughness: 0.08, metalness: 0.85, transparent: true, opacity: 0.24 }));
      chillerGlass.position.set(-SHOP_W / 2 + 1.24, 1.56, 1.2); g.add(chillerGlass);
      const chillerLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.6), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
      chillerLed.position.set(-SHOP_W / 2 + 1.12, 2.94, 1.2); g.add(chillerLed);

      const chillSign = T.createShopBoard('CHILLED WHIPPING CREAM', 'NON-DAIRY WHIP · DAIRY · 4°C', '#0C4A6E', '#38BDF8', 3.4, 0.62);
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
      const backSign = T.createShopBoard('CAKE PREMIX · YEAST · CAKE BOXES', 'ALL BAKERY RAW MATERIALS AT WHOLESALE RATE', '#2B1106', '#FACC15', 7.4, 0.95);
      backSign.position.set(-1.2, 3.52, -SHOP_D / 2 + 0.46); g.add(backSign);

      // C. CENTER DISPLAY GONDOLA — Colorful Gel Food Colors, Glazes, Crushes & Fondant!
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

      // Interactive Glowing Aisle Floor Markers (walk up & press T to open filtered shelf!)
      WP_AISLES.forEach((a) => {
        const r = new THREE.Mesh(
          new THREE.RingGeometry(0.45, 0.64, 20),
          new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
        );
        r.rotation.x = -Math.PI / 2;
        r.position.set(a.pos.x - SHOP_X, 0.20, a.pos.z - SHOP_Z);
        g.add(r);
        this.aisleRings.push(r);
      });

      // D. EAST BILLING COUNTER, POS REGISTER, DIGITAL SCALE & SHOPKEEPER SAMEER BHAI!
      const counter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 4.4), chocoAccent);
      counter.position.set(4.35, 0.70, -0.4); counter.castShadow = true; g.add(counter);
      const counterTop = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 4.55), goldTrim);
      counterTop.position.set(4.35, 1.24, -0.4); g.add(counterTop);
      const posScreen = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.48), darkTrim);
      posScreen.position.set(4.32, 1.50, -1.05); posScreen.rotation.y = 0.22; g.add(posScreen);
      const posLed = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshBasicMaterial({ color: 0x22C55E }));
      posLed.position.set(4.27, 1.50, -1.05); posLed.rotation.y = -Math.PI / 2 + 0.22; g.add(posLed);
      const scaleBase = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 0.44), metalShelf);
      scaleBase.position.set(4.32, 1.32, 0.55); g.add(scaleBase);
      const scaleDisp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.28), new THREE.MeshBasicMaterial({ color: 0xEF4444 }));
      scaleDisp.position.set(4.12, 1.52, 0.55); g.add(scaleDisp);

      const counterBoard = T.createShopBoard('BILLING COUNTER · SAMEER BHAI', 'CART · PAKKA BILL · BULK ORDERS [T]', '#111113', '#F59E0B', 3.6, 0.72);
      counterBoard.position.set(SHOP_W / 2 - 0.46, 3.0, -0.4); counterBoard.rotation.y = -Math.PI / 2; g.add(counterBoard);

      const buyRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.32, 24),
        new THREE.MeshBasicMaterial({ color: 0xF59E0B, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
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
      if (!pos || (K.World && K.World.isDubai())) return false;
      return pos.y < 4.5
        && pos.x > SHOP_X - SHOP_W / 2 - 0.4 && pos.x < SHOP_X + SHOP_W / 2 + 0.4
        && pos.z > SHOP_Z - SHOP_D / 2 - 0.4 && pos.z < SHOP_Z + SHOP_D / 2 + 0.8;
    },

    isNearShop(pos) {
      if (!pos || (K.World && K.World.isDubai())) return false;
      return this.isInsideShop(pos) || Math.hypot(pos.x - SHOP_X, pos.z - (SHOP_Z + SHOP_D / 2 + 1.5)) < 4.5;
    },

    getNearestAisle(pos) {
      if (!this.isInsideShop(pos)) return null;
      let best = null, dMin = 2.6;
      for (let i = 0; i < WP_AISLES.length; i++) {
        const d = Math.hypot(pos.x - WP_AISLES[i].pos.x, pos.z - WP_AISLES[i].pos.z);
        if (d < dMin) { dMin = d; best = WP_AISLES[i]; }
      }
      return best;
    },

    getContextPrompt(pos) {
      if (!this.isNearShop(pos)) return null;
      const aisle = this.getNearestAisle(pos);
      if (aisle) {
        return {
          desktop: `Browse ${aisle.label} (${aisle.cat}) · Sameer Trading`,
          mobile: `${aisle.cat} Aisle`
        };
      }
      return {
        desktop: 'Sameer Trading Co. · Wholesale Cart, Orders & Sameer Bhai',
        mobile: 'Sameer Trading'
      };
    },

    // =========================================================================
    // WHOLESALE SHOPPING CART, DISCOUNTS, GST PAKKA BILL & BAG LOGIC
    // =========================================================================
    getCartCount() {
      return Object.values(this.cart).reduce((a, b) => a + (b || 0), 0);
    },

    getBagCount() {
      return Object.values(this.playerBag).reduce((a, b) => a + (b || 0), 0);
    },

    getBagValue() {
      let val = 0;
      for (const [id, qty] of Object.entries(this.playerBag)) {
        if (!qty) continue;
        const p = PRODUCTS.find((x) => x.id === id);
        if (p) val += p.price * qty;
      }
      return val;
    },

    adjustCart(prodId, delta) {
      const item = PRODUCTS.find((p) => p.id === prodId);
      if (!item) return;
      const avail = this.stock[prodId] || 0;
      const cur = this.cart[prodId] || 0;
      const next = Math.max(0, Math.min(avail, cur + delta));
      if (delta > 0 && avail <= cur) {
        if (K.UI) K.UI.showToast(avail <= 0 ? `${item.name} is out of stock — tap Restock!` : `Only ${avail} in stock right now!`);
        return;
      }
      if (next <= 0) delete this.cart[prodId];
      else this.cart[prodId] = next;
      this.renderShopModal();
    },

    clearCart() {
      this.cart = {};
      this.renderShopModal();
    },

    computeBill() {
      let subtotal = 0;
      let lineBulkDisc = 0;
      let itemCount = 0;
      const lines = [];
      for (const [id, qty] of Object.entries(this.cart)) {
        if (!qty || qty <= 0) continue;
        const p = PRODUCTS.find((x) => x.id === id);
        if (!p) continue;
        const lineSub = p.price * qty;
        subtotal += lineSub;
        itemCount += qty;
        const bulk = qty >= 3 ? Math.round(lineSub * 0.10) : 0;
        lineBulkDisc += bulk;
        lines.push({ item: p, qty, lineSub, bulk });
      }
      const cartBulkDisc = subtotal >= 850 ? Math.round(subtotal * 0.12) : 0;
      const wholesaleDiscount = Math.max(lineBulkDisc, cartBulkDisc);
      const tier = this.getLoyaltyTier();
      const loyaltyDiscount = Math.round((subtotal - wholesaleDiscount) * tier.pct);
      const haggleDiscount = this.haggleDiscountActive ? Math.round((subtotal - wholesaleDiscount - loyaltyDiscount) * 0.08) : 0;
      const totalDiscount = wholesaleDiscount + loyaltyDiscount + haggleDiscount;
      const taxable = Math.max(0, subtotal - totalDiscount);
      const gst = Math.round(taxable * 0.05);
      const grandTotal = taxable + gst;
      return { lines, itemCount, subtotal, wholesaleDiscount, loyaltyDiscount, haggleDiscount, totalDiscount, taxable, gst, grandTotal, tier };
    },

    checkoutCart() {
      const bill = this.computeBill();
      if (bill.itemCount <= 0) {
        if (K.UI) K.UI.showToast('Add bakery items to your cart first!');
        return false;
      }
      const godFree = !!(K.Cheats && K.Cheats.godMode);
      const payable = godFree ? 0 : bill.grandTotal;
      if (K.Player.cash < payable) {
        if (K.UI) K.UI.showToast(`Need ₹${payable} to complete checkout (you have ₹${K.Player.cash})!`);
        return false;
      }

      // Verify stock atomically before deducting
      for (let i = 0; i < bill.lines.length; i++) {
        const ln = bill.lines[i];
        if ((this.stock[ln.item.id] || 0) < ln.qty) {
          if (K.UI) K.UI.showToast(`Stock changed for ${ln.item.name} — adjust quantity!`);
          this.renderShopModal();
          return false;
        }
      }

      K.Player.cash -= payable;
      bill.lines.forEach((ln) => {
        this.stock[ln.item.id] = Math.max(0, (this.stock[ln.item.id] || 0) - ln.qty);
        this.playerBag[ln.item.id] = (this.playerBag[ln.item.id] || 0) + ln.qty;
      });
      this.shopRevenue += bill.grandTotal;
      this.customersServed++;
      this.loyaltyOrders++;
      this.invoiceCounter++;
      this.haggleDiscountActive = false;

      this.lastInvoice = {
        no: `STC-${this.invoiceCounter}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        ...bill,
        paid: payable
      };
      this.cart = {};

      if (K.AudioFX) K.AudioFX.cash();
      this.spawnSalePop(bill.grandTotal);
      this.sayOwner(`Pakka Bill #${this.lastInvoice.no} ready! Shukriya Faiz bhai!`, 4.0);
      this.appendChatBubble('SAMEER BHAI', `Pakka Bill #${this.lastInvoice.no} (₹${payable}) generated! ${bill.itemCount} packs packed in your bag!`, 'doctor');
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast(`Paid ₹${payable} · Bill #${this.lastInvoice.no} · ${bill.itemCount} packs added to Bag!`);
      }
      this.renderShopModal();
      return true;
    },

    // Backward-compatible quick-buy alias
    buyProduct(prodId) {
      this.adjustCart(prodId, 1);
      return this.checkoutCart();
    },

    consumeBagItem(prodId) {
      const qty = this.playerBag[prodId] || 0;
      const item = PRODUCTS.find((p) => p.id === prodId);
      if (!item || qty <= 0) return;
      if (item.hp <= 0 && item.armor <= 0) {
        if (K.UI) K.UI.showToast(`${item.name} is packaging stock — deliver it for profit!`);
        return;
      }
      this.playerBag[prodId] = qty - 1;
      if (this.playerBag[prodId] <= 0) delete this.playerBag[prodId];
      if (K.Combat) K.Combat.heal(item.hp, item.armor);
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast(`Enjoyed ${item.name}! +${item.hp} HP${item.armor > 0 ? ` · +${item.armor} Armor` : ''}`);
      }
      this.renderShopModal();
    },

    resellBagItem(prodId) {
      const qty = this.playerBag[prodId] || 0;
      const item = PRODUCTS.find((p) => p.id === prodId);
      if (!item || qty <= 0) return;
      const refund = Math.round(item.price * 0.85);
      this.playerBag[prodId] = qty - 1;
      if (this.playerBag[prodId] <= 0) delete this.playerBag[prodId];
      this.stock[prodId] = Math.min(item.maxStock, (this.stock[prodId] || 0) + 1);
      K.Player.cash += refund;
      if (K.AudioFX) K.AudioFX.cash();
      this.sayOwner(`Surplus ${item.cat} wapas le liya — ₹${refund} credit!`, 3.2);
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast(`Returned 1× ${item.name} for ₹${refund} wholesale credit.`);
      }
      this.renderShopModal();
    },

    restockAll(manual = false) {
      PRODUCTS.forEach((p) => { this.stock[p.id] = p.maxStock; });
      this.restockTimer = 75.0;
      if (manual) {
        if (K.AudioFX) K.AudioFX.cash();
        this.sayOwner('Fresh wholesale tempo unload ho gaya — sabhi racks 100% full!', 3.8);
        this.appendChatBubble('SAMEER BHAI', 'Fresh wholesale stock unloaded! All 17 items back to 100% inventory!', 'doctor');
        if (K.UI) {
          K.UI.saveGame();
          K.UI.showToast('Sameer Trading restocked all 17 wholesale bakery items!');
        }
        this.renderShopModal();
      }
    },

    // =========================================================================
    // LIVE CLIENT WHOLESALE ORDERS & GUARANTEED-PROFIT DELIVERY SYSTEM
    // =========================================================================
    canFulfillOrder(order) {
      return order.items.every((it) => (this.playerBag[it.id] || 0) >= it.qty);
    },

    addOrderMissingToCart(orderUid) {
      const ord = this.activeOrders.find((o) => o.uid === orderUid);
      if (!ord) return;
      let added = 0;
      ord.items.forEach((it) => {
        const have = this.playerBag[it.id] || 0;
        const need = Math.max(0, it.qty - have);
        if (need > 0) {
          const avail = this.stock[it.id] || 0;
          const put = Math.min(avail, need);
          if (put > 0) {
            this.cart[it.id] = Math.min(avail, (this.cart[it.id] || 0) + put);
            added += put;
          }
        }
      });
      this.activeTab = 'catalog';
      if (K.UI) K.UI.showToast(added > 0 ? `Loaded ${added} needed packs for ${ord.client.name} into Cart! Checkout now.` : 'You already have all items for this order in your Bag!');
      this.renderShopModal();
    },

    startClientOrderDelivery(orderUid) {
      const idx = this.activeOrders.findIndex((o) => o.uid === orderUid);
      if (idx === -1) return;
      const ord = this.activeOrders[idx];
      if (!this.canFulfillOrder(ord)) {
        this.addOrderMissingToCart(orderUid);
        return;
      }
      // Deduct required items from playerBag
      ord.items.forEach((it) => {
        this.playerBag[it.id] = Math.max(0, (this.playerBag[it.id] || 0) - it.qty);
        if (this.playerBag[it.id] <= 0) delete this.playerBag[it.id];
      });
      if (this.modal) this.modal.hide();
      this.pendingDelivery = true;
      this.activeDeliveryMeta = {
        orderUid: ord.uid,
        clientName: ord.client.name,
        startedAt: performance.now(),
        expressSec: ord.expressSec,
        expressBonus: ord.expressBonus,
        baseReward: ord.payout
      };
      // Replace accepted order with a fresh client order
      this.activeOrders.splice(idx, 1, this.generateClientOrder(idx + 2));

      const title = `Bakery Order · ${ord.client.name}`;
      if (K.UI) {
        K.UI.activeGig = { id: 'sameer_delivery', title, x: ord.client.x, z: ord.client.z, reward: ord.payout };
        K.Map.setWaypoint(title, ord.client.x, ord.client.z);
        K.UI.saveGame();
        K.UI.showToast(`Deliver to ${ord.client.name} (${ord.client.area}) for +₹${ord.payout} (+₹${ord.expressBonus} if under ${ord.expressSec}s)!`);
      }
      this.sayOwner(`Order packed for ${ord.client.name}! Express delivery bonus milega!`, 4.0);
    },

    // Custom Bulk Drop for whatever stock is sitting in playerBag (always 1.48x+ profit!)
    startBakeryDelivery() {
      const totalItems = this.getBagCount();
      if (totalItems <= 0) {
        K.UI.showToast('Checkout bakery items into your Bag first to start a profitable delivery!');
        return;
      }
      const bagVal = this.getBagValue();
      const client = DELIVERY_CLIENTS[this.loyaltyOrders % DELIVERY_CLIENTS.length];
      const reward = Math.round(bagVal * 1.48) + 120;
      if (this.modal) this.modal.hide();
      this.pendingDelivery = true;
      this.activeDeliveryMeta = {
        clientName: client.name,
        startedAt: performance.now(),
        expressSec: 75,
        expressBonus: 120,
        baseReward: reward
      };
      this.playerBag = {};
      const title = `Bulk Bakery Drop · ${client.name}`;
      if (K.UI) {
        K.UI.activeGig = { id: 'sameer_delivery', title, x: client.x, z: client.z, reward };
        K.Map.setWaypoint(title, client.x, client.z);
        K.UI.saveGame();
        K.UI.showToast(`Bulk Delivery to ${client.name} started! Profit payout: +₹${reward}!`);
      }
    },

    completeDelivery(gig) {
      this.pendingDelivery = false;
      this.loyaltyOrders++;
      let bonus = 0;
      let label = 'WHOLESALE DELIVERY';
      if (this.activeDeliveryMeta) {
        const elapsed = (performance.now() - this.activeDeliveryMeta.startedAt) * 0.001;
        if (elapsed <= this.activeDeliveryMeta.expressSec) {
          bonus = this.activeDeliveryMeta.expressBonus;
          label = `EXPRESS DELIVERY (${Math.round(elapsed)}s)`;
        }
        this.activeDeliveryMeta = null;
      }
      const totalPay = (gig ? gig.reward : 0) + bonus;
      K.Player.addCash(totalPay);
      if (K.AudioFX) K.AudioFX.missionComplete();
      if (K.UI) {
        K.UI.saveGame();
        if (K.UI.triggerStuntBonus) {
          K.UI.triggerStuntBonus(label, totalPay, bonus > 0 ? `Includes +₹${bonus} Express Tip!` : 'Sameer Trading Wholesale Profit');
        } else {
          K.UI.showToast(`Delivery Complete! Earned +₹${totalPay}`);
        }
      }
      return totalPay;
    },

    // =========================================================================
    // LIVE COMIC BUBBLE CHAT & BARGAINING WITH SAMEER BHAI
    // =========================================================================
    appendChatBubble(sender, text, roleClass) {
      const feed = document.getElementById('sameer-chat-box');
      if (!feed) return;
      const item = document.createElement('div');
      item.className = `mfc-bubble mfc-bubble-${roleClass}`;
      item.innerHTML = `<span class="mfc-bubble-tag font-mono">${sender}</span><span>${String(text).replace(/</g, '&lt;')}</span>`;
      feed.appendChild(item);
      while (feed.children.length > 8) feed.removeChild(feed.firstChild);
      feed.scrollTop = feed.scrollHeight;
    },

    sendShopChat(rawText) {
      const msg = String(rawText || '').trim();
      if (!msg) return;
      if (K.Player && K.Player.say) K.Player.say(msg, 3.8);
      this.appendChatBubble('FAIZ', msg, 'player');

      const low = msg.toLowerCase();
      let reply = '';
      if (low.includes('discount') || low.includes('kam') || low.includes('bargain') || low.includes('less') || low.includes('sasta')) {
        if (!this.haggleDiscountActive && !this.haggleUsedToday) {
          this.haggleDiscountActive = true;
          this.haggleUsedToday = true;
          reply = 'Arre Faiz bhai apne hain! Special 8% Kalupur Bhai discount laga diya aapke cart par!';
        } else if (this.haggleDiscountActive) {
          reply = '8% special discount already active hai cart mein — 3+ packs lo toh aur 10% bulk off milega!';
        } else {
          reply = '3+ packs par 10% aur ₹850+ cart par 12% wholesale off hamesha chalu hai bhai!';
        }
      } else if (low.includes('restock') || low.includes('stock') || low.includes('mal') || low.includes('fresh')) {
        this.restockAll(false);
        reply = 'Fresh Morde-style Compound, Whipping Cream aur Premix abhi shelves par load kar diya!';
      } else if (low.includes('order') || low.includes('deliver') || low.includes('profit') || low.includes('client')) {
        reply = 'Orders tab dekho — Bushra, Gargi aur Kaushal ke bulk orders deliver karke 50%+ profit kamao!';
      } else if (low.includes('choco') || low.includes('cream') || low.includes('glaze') || low.includes('premix')) {
        reply = 'Sabhi 17 bakery raw materials wholesale GST pakka bill ke saath ready hain!';
      } else {
        reply = 'Aao Faiz bhai! Shop No. 11 Attarwala Chamber — wholesale bakery stock 100% fresh che!';
      }

      this.sayOwner(reply, 4.2);
      this.appendChatBubble('SAMEER BHAI', reply, 'doctor');
      if (K.AudioFX) K.AudioFX.cash();
      this.renderShopModal();
    },

    // =========================================================================
    // MODAL RENDERING (CATALOG + CART + CLIENT ORDERS + BAG + LIVE CHAT)
    // =========================================================================
    openShopModal(preselectCategory = null) {
      if (preselectCategory && CATEGORIES.includes(preselectCategory)) {
        this.activeCategory = preselectCategory;
        this.activeTab = 'catalog';
      }
      this.renderShopModal();
      const el = document.getElementById('sameerModal');
      if (el && typeof bootstrap !== 'undefined') {
        if (!this.modal) this.modal = new bootstrap.Modal(el);
        this.modal.show();
      }
    },

    renderShopModal() {
      this.initStockAndOrders();
      const statsEl = document.getElementById('sameer-shop-stats');
      const cashEl = document.getElementById('sameer-player-cash');
      const tierEl = document.getElementById('sameer-loyalty-badge');
      const tier = this.getLoyaltyTier();

      if (statsEl) statsEl.textContent = `${this.customersServed} Buyers · ₹${this.shopRevenue.toLocaleString('en-IN')}`;
      if (cashEl) cashEl.textContent = `₹${K.Player.cash}`;
      if (tierEl) {
        tierEl.className = `badge font-mono ${tier.badge}`;
        tierEl.textContent = `${tier.name}${tier.pct > 0 ? ` (-${Math.round(tier.pct * 100)}%)` : ''}`;
      }

      // Sync top modal tab pills & badges
      const bagCnt = this.getBagCount();
      const bagTabEl = document.getElementById('sameer-tab-bag-lbl');
      if (bagTabEl) bagTabEl.textContent = `My Bag (${bagCnt})`;
      const ordTabEl = document.getElementById('sameer-tab-ord-lbl');
      if (ordTabEl) ordTabEl.textContent = `Orders (${this.activeOrders.length})`;

      ['catalog', 'orders', 'bag', 'chat'].forEach((tb) => {
        const b = document.getElementById(`sameer-tab-${tb}`);
        const p = document.getElementById(`sameer-pane-${tb}`);
        if (b) b.classList.toggle('active', this.activeTab === tb);
        if (p) p.classList.toggle('d-none', this.activeTab !== tb);
      });

      // 1. CATEGORY FILTER PILLS + PRODUCT CATALOG
      const catBar = document.getElementById('sameer-cat-pills');
      if (catBar) {
        catBar.innerHTML = '';
        CATEGORIES.forEach((c) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn btn-sm font-mono py-0 px-2 ${this.activeCategory === c ? 'btn-sandstone' : 'btn-subtle'}`;
          btn.style.fontSize = '0.62rem';
          btn.textContent = c;
          btn.addEventListener('click', () => { this.activeCategory = c; this.renderShopModal(); });
          catBar.appendChild(btn);
        });
      }

      const listEl = document.getElementById('sameer-products-list');
      if (listEl) {
        listEl.innerHTML = '';
        const q = (this.searchQuery || '').trim().toLowerCase();
        const filtered = PRODUCTS.filter((p) => {
          if (this.activeCategory !== 'All' && p.cat !== this.activeCategory) return false;
          if (q && !p.name.toLowerCase().includes(q) && !p.cat.toLowerCase().includes(q) && !p.desc.toLowerCase().includes(q)) return false;
          return true;
        });
        if (filtered.length === 0) {
          listEl.innerHTML = '<div class="small text-secondary text-center py-3">No matching bakery raw materials found.</div>';
        }
        filtered.forEach((p) => {
          const inCart = this.cart[p.id] || 0;
          const stk = this.stock[p.id] || 0;
          const row = document.createElement('div');
          row.className = 'list-tile d-flex justify-content-between align-items-center gap-2 py-2 px-2';
          if (inCart > 0) row.style.borderColor = 'rgba(245, 158, 11, 0.72)';
          const stkTag = stk <= 0
            ? '<span class="badge bg-danger font-mono" style="font-size:0.55rem;">OUT</span>'
            : stk <= 3
              ? `<span class="badge bg-warning text-dark font-mono" style="font-size:0.55rem;">LOW ${stk}</span>`
              : `<span class="font-mono text-secondary" style="font-size:0.58rem;">Stock: ${stk}</span>`;
          row.innerHTML = `
            <div class="min-w-0">
              <div class="d-flex align-items-center flex-wrap gap-1">
                <span class="small fw-semibold text-light">${p.name}</span>
                ${stkTag}
                ${inCart >= 3 ? '<span class="badge bg-success font-mono" style="font-size:0.54rem;">-10% BULK</span>' : ''}
              </div>
              <div class="text-secondary" style="font-size:0.64rem;">${p.desc}</div>
              <div class="font-mono text-warning mt-1" style="font-size:0.66rem;">₹${p.price} <span class="text-secondary">/ ${p.unit}${p.hp > 0 ? ` · +${p.hp}HP` : ''}${p.armor > 0 ? ` +${p.armor}AR` : ''}</span></div>
            </div>
            <div class="d-flex align-items-center gap-1 flex-shrink-0">
              <button type="button" class="btn btn-sm btn-subtle px-2 py-0 font-mono fw-bold" data-dec ${inCart <= 0 ? 'disabled' : ''}>−</button>
              <span class="font-mono text-light fw-bold text-center" style="min-width:20px;font-size:0.74rem;">${inCart}</span>
              <button type="button" class="btn btn-sm btn-sandstone px-2 py-0 font-mono fw-bold" data-inc ${stk <= inCart ? 'disabled' : ''}>+</button>
            </div>`;
          row.querySelector('[data-dec]').addEventListener('click', () => this.adjustCart(p.id, -1));
          row.querySelector('[data-inc]').addEventListener('click', () => this.adjustCart(p.id, 1));
          listEl.appendChild(row);
        });
      }

      // 2. LIVE CART BILL & PAKKA INVOICE SUMMARY
      const bill = this.computeBill();
      const billBox = document.getElementById('sameer-cart-summary');
      const checkoutBtn = document.getElementById('sameer-checkout-btn');
      const clearBtn = document.getElementById('sameer-clear-cart-btn');
      if (billBox) {
        if (bill.itemCount > 0) {
          billBox.classList.remove('d-none');
          billBox.innerHTML = `
            <div class="d-flex justify-content-between font-mono" style="font-size:0.66rem;"><span>Subtotal (${bill.itemCount} packs)</span><span>₹${bill.subtotal}</span></div>
            ${bill.wholesaleDiscount > 0 ? `<div class="d-flex justify-content-between font-mono text-success" style="font-size:0.64rem;"><span>Wholesale Bulk Discount</span><span>−₹${bill.wholesaleDiscount}</span></div>` : ''}
            ${bill.loyaltyDiscount > 0 ? `<div class="d-flex justify-content-between font-mono text-info" style="font-size:0.64rem;"><span>${bill.tier.name} Discount</span><span>−₹${bill.loyaltyDiscount}</span></div>` : ''}
            ${bill.haggleDiscount > 0 ? `<div class="d-flex justify-content-between font-mono text-warning" style="font-size:0.64rem;"><span>Sameer Bhai Bargain (8%)</span><span>−₹${bill.haggleDiscount}</span></div>` : ''}
            <div class="d-flex justify-content-between font-mono text-secondary" style="font-size:0.63rem;"><span>GST (5% Wholesale)</span><span>+₹${bill.gst}</span></div>
            <div class="d-flex justify-content-between font-mono fw-bold text-light border-top border-light border-opacity-10 pt-1 mt-1" style="font-size:0.74rem;"><span>NET PAYABLE</span><span class="text-warning">₹${bill.grandTotal}</span></div>`;
        } else {
          billBox.classList.add('d-none');
        }
      }
      if (checkoutBtn) {
        checkoutBtn.disabled = bill.itemCount <= 0;
        checkoutBtn.textContent = bill.itemCount > 0
          ? `Checkout & Print Pakka Bill · ₹${bill.grandTotal}`
          : 'Add Items (+) to Checkout';
      }
      if (clearBtn) clearBtn.classList.toggle('d-none', bill.itemCount <= 0);

      // Printed Pakka Invoice Preview
      const invBox = document.getElementById('sameer-last-invoice');
      if (invBox) {
        if (this.lastInvoice) {
          invBox.classList.remove('d-none');
          invBox.innerHTML = `
            <div class="d-flex justify-content-between align-items-center font-mono text-success fw-bold" style="font-size:0.64rem;">
              <span><i class="bi bi-receipt me-1"></i>PAKKA BILL #${this.lastInvoice.no} · PAID</span>
              <span>${this.lastInvoice.time} · ₹${this.lastInvoice.paid}</span>
            </div>
            <div class="text-secondary font-mono" style="font-size:0.60rem;">Sameer Trading Co. · Shop 11 Attarwala Chamber · Saved ${this.lastInvoice.totalDiscount > 0 ? `₹${this.lastInvoice.totalDiscount}` : '₹0'}</div>`;
        } else {
          invBox.classList.add('d-none');
        }
      }

      // 3. WHOLESALE CLIENT ORDERS BOARD
      const ordList = document.getElementById('sameer-orders-list');
      if (ordList) {
        ordList.innerHTML = '';
        this.activeOrders.forEach((ord) => {
          const ready = this.canFulfillOrder(ord);
          const profitEst = Math.max(80, ord.payout - ord.baseCost);
          const itemsHtml = ord.items.map((it) => {
            const p = PRODUCTS.find((x) => x.id === it.id);
            const have = this.playerBag[it.id] || 0;
            const ok = have >= it.qty;
            return `<span class="badge font-mono ${ok ? 'bg-success' : 'bg-dark border border-secondary'}" style="font-size:0.60rem;">${have}/${it.qty} ${p ? p.name.split('(')[0].trim() : it.id}</span>`;
          }).join(' ');
          const card = document.createElement('div');
          card.className = 'list-tile p-2';
          if (ready) card.style.borderColor = '#4ADE80';
          card.innerHTML = `
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <div>
                <div class="small fw-bold text-light">${ord.client.name}</div>
                <div class="font-mono text-secondary" style="font-size:0.60rem;">${ord.client.area} · Express Bonus +₹${ord.expressBonus} (&lt;${ord.expressSec}s)</div>
              </div>
              <div class="text-end">
                <div class="font-mono fw-bold text-success" style="font-size:0.74rem;">+₹${ord.payout}</div>
                <div class="font-mono text-warning" style="font-size:0.56rem;">~₹${profitEst} profit</div>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-1 mb-2">${itemsHtml}</div>
            <button type="button" class="btn btn-sm ${ready ? 'btn-success' : 'btn-sandstone'} w-100 py-1 fw-semibold" style="font-size:0.68rem;">
              ${ready ? `Dispatch Order to ${ord.client.area} (+₹${ord.payout})` : 'Load Missing Items Into Cart'}
            </button>`;
          card.querySelector('button').addEventListener('click', () => {
            if (ready) this.startClientOrderDelivery(ord.uid);
            else this.addOrderMissingToCart(ord.uid);
          });
          ordList.appendChild(card);
        });
      }

      // 4. PLAYER INVENTORY BAG TAB & BULK DROP BUTTON
      const bagList = document.getElementById('sameer-bag-list');
      const delBtn = document.getElementById('sameer-deliver-btn');
      const bagVal = this.getBagValue();
      if (delBtn) {
        delBtn.disabled = bagCnt <= 0;
        delBtn.textContent = bagCnt > 0
          ? `Bulk Deliver All ${bagCnt} Pack${bagCnt > 1 ? 's' : ''} (+₹${Math.round(bagVal * 1.48) + 120} Guaranteed Profit)`
          : 'Checkout Items Into Your Bag to Deliver for Profit';
      }
      if (bagList) {
        bagList.innerHTML = '';
        const entries = Object.entries(this.playerBag).filter(([, q]) => q > 0);
        if (entries.length === 0) {
          bagList.innerHTML = '<div class="small text-secondary text-center py-3">Your wholesale carry bag is empty. Buy items from Catalog or load a Client Order!</div>';
        } else {
          entries.forEach(([id, qty]) => {
            const p = PRODUCTS.find((x) => x.id === id);
            if (!p) return;
            const row = document.createElement('div');
            row.className = 'list-tile d-flex justify-content-between align-items-center gap-2 py-2 px-2';
            row.innerHTML = `
              <div class="min-w-0">
                <div class="small fw-semibold text-light">${p.name} <span class="badge bg-warning text-dark font-mono ms-1">x${qty}</span></div>
                <div class="font-mono text-secondary" style="font-size:0.60rem;">Value: ₹${p.price * qty}${p.hp > 0 ? ` · Eat: +${p.hp}HP/+${p.armor}AR` : ''}</div>
              </div>
              <div class="d-flex gap-1 flex-shrink-0">
                ${(p.hp > 0 || p.armor > 0) ? '<button type="button" class="btn btn-sm btn-success py-0 px-2" style="font-size:0.64rem;" data-use>Use</button>' : ''}
                <button type="button" class="btn btn-sm btn-subtle py-0 px-2" style="font-size:0.64rem;" data-sell>Return ₹${Math.round(p.price * 0.85)}</button>
              </div>`;
            const useB = row.querySelector('[data-use]');
            if (useB) useB.addEventListener('click', () => this.consumeBagItem(id));
            row.querySelector('[data-sell]').addEventListener('click', () => this.resellBagItem(id));
            bagList.appendChild(row);
          });
        }
      }
    },

    // =========================================================================
    // AUTONOMOUS BAKERY SHOPPERS (ZERO GONDOLA CLIPPING + REAL CHECKOUT QUEUE!)
    // =========================================================================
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
        queueSlot: -1,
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

    claimQueueSlot(sh) {
      const taken = new Set(this.shoppers.filter((o) => o !== sh && o.queueSlot >= 0).map((o) => o.queueSlot));
      for (let q = 0; q < WP_QUEUE.length; q++) {
        if (!taken.has(q)) { sh.queueSlot = q; return q; }
      }
      sh.queueSlot = WP_QUEUE.length - 1;
      return sh.queueSlot;
    },

    update(dt, t) {
      if (K.World && K.World.isDubai()) return;

      // Auto supplier restock cycle every 75s
      this.restockTimer -= dt;
      if (this.restockTimer <= 0) {
        this.restockTimer = 75.0;
        PRODUCTS.forEach((p) => {
          this.stock[p.id] = Math.min(p.maxStock, (this.stock[p.id] || 0) + 4);
        });
      }

      if (this.buyRing) {
        this.buyRing.scale.setScalar(1 + Math.sin(t * 3.4) * 0.08);
      }
      for (let i = 0; i < this.aisleRings.length; i++) {
        this.aisleRings[i].scale.setScalar(1 + Math.sin(t * 2.8 + i) * 0.07);
      }

      // Sameer Bhai faces Player when inside shop, otherwise faces front counter customer!
      if (this.ownerRig) {
        this.ownerRig.leftArm.shoulder.rotation.x = Math.sin(t * 2.1) * 0.06;
        this.ownerRig.rightArm.shoulder.rotation.x = -Math.sin(t * 2.1) * 0.06;
        let faceYaw = -Math.PI / 2;
        if (K.Player && this.isInsideShop(K.Player.position)) {
          faceYaw = Math.atan2(K.Player.position.x - (SHOP_X + 5.45), K.Player.position.z - (SHOP_Z - 0.4));
        } else {
          const frontCust = this.shoppers.find((s) => s.queueSlot === 0 && s.state === 'checkout');
          if (frontCust) faceYaw = Math.atan2(frontCust.pos.x - (SHOP_X + 5.45), frontCust.pos.z - (SHOP_Z - 0.4));
        }
        let dYaw = faceYaw - this.ownerRig.root.rotation.y;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        this.ownerRig.root.rotation.y += dYaw * Math.min(1, dt * 6);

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
          sh.queueSlot = -1;
          if (K.NPCs && K.NPCs.stepKnockdown) {
            K.NPCs.stepKnockdown(sh, dt);
            sh.rig.root.position.copy(sh.pos);
          }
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
          if (moveTo(sh, WP_DOOR_IN, 1.75)) sh.state = 'to_aisle_entry';
        } else if (sh.state === 'to_aisle_entry') {
          // Route cleanly around the center gondola via West side!
          const entryPt = sh.aisle.via === 'north'
            ? new THREE.Vector3(SHOP_X - 3.6, 0.18, SHOP_Z + 2.8)
            : sh.aisle.pos;
          if (moveTo(sh, entryPt, 1.70)) sh.state = 'browse';
        } else if (sh.state === 'browse') {
          if (moveTo(sh, sh.aisle.pos, 1.65)) {
            sh.state = 'wait_browse';
            sh.waitTimer = 2.8 + Math.random() * 2.0;
            sh.rig.root.rotation.y = sh.aisle.faceYaw;
            if (K.Characters && K.Characters.applyRealisticGait) {
              K.Characters.applyRealisticGait(sh.rig, 0, 0, t, { blend: 0 });
            }
            const dP = Math.hypot(K.Player.position.x - sh.pos.x, K.Player.position.z - sh.pos.z);
            if (dP < 26) this.sayShopper(sh, sh.spec.line, 3.4);
          }
        } else if (sh.state === 'wait_browse') {
          sh.waitTimer -= dt;
          if (sh.waitTimer <= 0) sh.state = 'around_gondola';
        } else if (sh.state === 'around_gondola') {
          const wpCorr = sh.aisle.via === 'north' ? WP_CORRIDOR_N : WP_CORRIDOR_S;
          if (moveTo(sh, wpCorr, 1.72)) {
            this.claimQueueSlot(sh);
            sh.state = 'to_counter';
          }
        } else if (sh.state === 'to_counter') {
          // Advance cleanly toward front queue slot whenever it opens!
          if (sh.queueSlot > 0) {
            const frontFree = !this.shoppers.some((o) => o !== sh && o.queueSlot === sh.queueSlot - 1);
            if (frontFree) sh.queueSlot--;
          }
          const qTgt = WP_QUEUE[Math.max(0, Math.min(WP_QUEUE.length - 1, sh.queueSlot))];
          if (moveTo(sh, qTgt, 1.68)) {
            sh.rig.root.rotation.y = sh.queueSlot === 0 ? Math.PI / 2 : Math.PI;
            if (K.Characters && K.Characters.applyRealisticGait) {
              K.Characters.applyRealisticGait(sh.rig, 0, 0, t, { blend: 0 });
            }
            if (sh.queueSlot === 0) {
              sh.state = 'checkout';
              sh.waitTimer = 2.4;
            }
          }
        } else if (sh.state === 'checkout') {
          sh.waitTimer -= dt;
          if (sh.waitTimer <= 0) {
            sh.bag.visible = true;
            sh.queueSlot = -1;
            this.customersServed++;
            this.shopRevenue += sh.spec.spend;
            // Deplete real shelf stock subtly when NPC bakers buy!
            if (sh.spec && sh.spec.wants) {
              sh.spec.wants.forEach((pid) => {
                if ((this.stock[pid] || 0) > 2) this.stock[pid]--;
              });
            }
            const dP = Math.hypot(K.Player.position.x - SHOP_X, K.Player.position.z - SHOP_Z);
            if (dP < 24) {
              this.spawnSalePop(sh.spec.spend);
              if (K.AudioFX) K.AudioFX.cash();
            }
            sh.state = 'exit_corridor';
          }
        } else if (sh.state === 'exit_corridor') {
          if (moveTo(sh, WP_DOOR_IN, 1.78)) sh.state = 'exit_door';
        } else if (sh.state === 'exit_door') {
          if (moveTo(sh, WP_DOOR_OUT, 1.80)) sh.state = 'leave';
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
