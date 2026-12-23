window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const ZYRAC_SLIDES = [
    {
      kicker: 'AHMEDABAD SOFTWARE ENGINEERING STUDIO · BY FAIZ',
      title: 'ZYRAC',
      sub: 'CUSTOM WEBSITES · MOBILE APPS · SAAS · AI',
      footer: 'zyrac.in  ·  @zyrac__  ·  HANDCRAFTED CODE',
      bg1: '#111113', bg2: '#1C1917', accent: '#E85D04', highlight: '#FF7B29', lightCard: false
    },
    {
      kicker: 'NEW IN AHMEDABAD · CLASS 5 TO 12 STUDENTS',
      title: 'AI LAB BY ZYRAC',
      sub: 'PRACTICAL AI TOOLS & SMART STUDY WORKFLOWS',
      footer: 'IN-PERSON COACHING BY FAIZ  ·  zyrac.in',
      bg1: '#FFFFFF', bg2: '#FFF7ED', accent: '#E85D04', highlight: '#111113', lightCard: true
    },
    {
      kicker: 'NO TEMPLATES. NO WIX. 100% BESPOKE ENGINEERING.',
      title: 'BUILT BY ZYRAC',
      sub: 'WEBSITES · iOS & ANDROID · DESKTOP · AI AUTOMATIONS',
      footer: 'DM @zyrac__  ·  zyrac.in  ·  AHMEDABAD ↔ DUBAI',
      bg1: '#111113', bg2: '#23140B', accent: '#E85D04', highlight: '#FFFFFF', lightCard: false
    },
    {
      kicker: 'GROWING LOCAL BUSINESSES · AHMEDABAD TO DUBAI',
      title: 'ZYRAC GLOBAL',
      sub: 'STOREFRONTS · DASHBOARDS · WHATSAPP AUTOMATION',
      footer: 'FOUNDED BY FAIZ  ·  zyrac.in  ·  @zyrac__',
      bg1: '#141416', bg2: '#1F1612', accent: '#E85D04', highlight: '#FF7B29', lightCard: false
    }
  ];

  // 5 Unlockable Custom ZYRAC Edition GT Car Liveries
  const ZYRAC_LIVERIES = [
    { id: 'zyrac_signature', name: 'ZYRAC Signature Black & Orange', reqClients: 0, bodyHex: 0x111113, glowHex: 0xE85D04, textCol: '#E85D04' },
    { id: 'zyrac_blaze',     name: 'ZYRAC Blaze Orange Edition',     reqClients: 1, bodyHex: 0xE85D04, glowHex: 0xFFFFFF, textCol: '#FF7B29' },
    { id: 'zyrac_arctic',    name: 'ZYRAC Pure White & Orange',      reqClients: 2, bodyHex: 0xF8FAFC, glowHex: 0xE85D04, textCol: '#FFFFFF' },
    { id: 'zyrac_titanium',  name: 'Carbon Graphite Stealth',        reqClients: 3, bodyHex: 0x27272A, glowHex: 0xFF7B29, textCol: '#FF7B29' },
    { id: 'founder_gold',    name: '24K Founder Gold & Obsidian',    reqClients: 5, bodyHex: 0xE29B47, glowHex: 0xE85D04, textCol: '#FACC15' }
  ];

  // Flagship Real ZYRAC Portfolio Projects Displayed Live on the Giant Studio Wall Screen!
  const DEFAULT_PORTFOLIO = [
    { id: 'p_studio55', title: 'Studio55 Editorial Storefront', client: 'Saniya · Studio55', category: 'WEBSITE', stack: 'HTML5 · CSS3 · Vanilla JS · Supabase', status: 'LIVE', accent: '#EC4899', payout: 650, desc: 'Luxury boutique dress catalog, WhatsApp bag & private owner dashboard' },
    { id: 'p_otm',      title: 'Over The Moon Burger POS & KDS', client: 'Over The Moon · Khamasa', category: 'SOFTWARE', stack: 'Python · Django · SQLite · WhatsApp', status: 'LIVE', accent: '#F97316', payout: 950, desc: 'Full-stack restaurant billing POS, live Kitchen Display & delivery tracker' },
    { id: 'p_sameer',   title: 'Sameer Trading Wholesale Portal', client: 'Sameer Trading Co.', category: 'WEBSITE', stack: 'HTML5 · GSAP · Lenis · Live POS', status: 'LIVE', accent: '#F59E0B', payout: 600, desc: 'Kalupur wholesale bakery raw material catalog with GST Pakka billing' },
    { id: 'p_chalk',    title: 'Chalk Offline Desktop Suite', client: 'ZYRAC Product', category: 'SOFTWARE', stack: 'Django · PyInstaller .exe · Ed25519', status: 'LIVE', accent: '#38BDF8', payout: 1100, desc: 'Standalone Windows executable with cryptographic machine-ID licensing' },
    { id: 'p_ailab',    title: 'AI Lab by ZYRAC Coaching Portal', client: 'Classes 5–12 · Ahmedabad', category: 'AI / SAAS', stack: 'Practical AI · Smart Study Workflows', status: 'LIVE', accent: '#4ADE80', payout: 750, desc: 'In-person practical AI curriculum & student consultancy platform' },
    { id: 'p_ktr',      title: 'Kalupur Theft Rixa 3D Sandbox', client: 'ZYRAC Interactive', category: 'MOBILE APP', stack: 'Three.js · WebGL · PWA · WebAudio', status: 'LIVE', accent: '#E85D04', payout: 1400, desc: 'Open-world Ahmedabad ↔ Mega-Dubai 3D browser & mobile game' }
  ];

  // Realistic Ahmedabad & Dubai Walk-In Clients Coming for Websites, Software, Mobile Apps & AI!
  const WALKIN_CLIENTS = [
    { id: 'c_saniya',   name: 'Saniya (Studio55)',         projectTitle: 'Studio55 Festive Lookbook Site',  category: 'WEBSITE',    stack: 'Glassmorphism UI · Supabase · WhatsApp', payout: 650,  buildSec: 9.5,  brief: 'Need custom festive fashion website + live inventory panel!', skin: '#f1c27d', shirt: '#EC4899', pants: '#1E2430', leads: ['rohan', 'priya'] },
    { id: 'c_kaushal',  name: 'Kaushal (Tail Space Cafe)', projectTitle: 'Tail Space Cafe POS & QR Menu',   category: 'SOFTWARE',   stack: 'Django POS · QR Ordering · KDS',         payout: 920,  buildSec: 11.0, brief: 'Need pet cafe table booking & live kitchen POS software!',   skin: '#d99b66', shirt: '#10B981', pants: '#111827', leads: ['priya', 'aarav'] },
    { id: 'c_gargi',    name: 'Gargi (Chubbys Desserts)',  projectTitle: 'Chubbys Dessert Delivery App',    category: 'MOBILE APP', stack: 'Flutter iOS/Android · Live Order Track',  payout: 880,  buildSec: 10.5, brief: 'Need iOS & Android dessert ordering app with loyalty coins!', skin: '#f1c27d', shirt: '#F97316', pants: '#1F2937', leads: ['kabir', 'priya'] },
    { id: 'c_harshad',  name: 'Harshadbhai (Tankshal)',    projectTitle: 'Tankshal Wholesale Billing .exe', category: 'SOFTWARE',   stack: 'Offline Desktop .exe · GST · Udhaar',    payout: 1080, buildSec: 12.0, brief: 'Need offline Windows saree stock & GST billing software!',   skin: '#b57445', shirt: '#0284C7', pants: '#1E293B', leads: ['aarav', 'priya'] },
    { id: 'c_bushra',   name: 'Bushra (Home Bakery)',      projectTitle: 'Bushra Custom Cake Storefront',   category: 'WEBSITE',    stack: 'Responsive Store · Cake Builder · WA',   payout: 580,  buildSec: 8.5,  brief: 'Need custom cake ordering website with WhatsApp checkout!',  skin: '#f1c27d', shirt: '#A855F7', pants: '#1F2937', leads: ['rohan', 'priya'] },
    { id: 'c_sameer',   name: 'Sameer Bhai (Bakery)',      projectTitle: 'Sameer B2B Wholesale Order App',  category: 'MOBILE APP', stack: 'Flutter Android · Stock Sync · Billing', payout: 960,  buildSec: 11.0, brief: 'Need wholesale baker mobile app for daily Kalupur orders!',  skin: '#d99b66', shirt: '#F59E0B', pants: '#1E293B', leads: ['kabir', 'aarav'] },
    { id: 'c_clinic',   name: 'Dr. Fatima (FM Hospital)',  projectTitle: 'FM Hospital Smart Token & ER App',category: 'SOFTWARE',   stack: 'Django · Live Ward Monitor · Alerts',    payout: 1020, buildSec: 11.5, brief: 'Need patient token queue & live ambulance dispatch software!',skin: '#e6b486', shirt: '#0F766E', pants: '#0F172A', leads: ['priya', 'kabir'] },
    { id: 'c_dubai',    name: 'Tariq (Dubai Yachts)',      projectTitle: 'Marina Superyacht Booking Site',  category: 'WEBSITE',    stack: 'Apple Pro UI · AED Booking · 3D Tour',   payout: 1350, buildSec: 12.0, brief: 'Need luxury Dubai Marina yacht booking website in AED!',     skin: '#d99b66', shirt: '#F8FAFC', pants: '#18181B', leads: ['rohan', 'kabir'] },
    { id: 'c_ayaz',     name: 'Ayaz Bhai (Reel Studio)',   projectTitle: 'ZYRAC AI Script & Edit Suite',    category: 'AI / SAAS',  stack: 'Python AI Agent · Hinglish Hooks',       payout: 840,  buildSec: 10.0, brief: 'Need AI automation tool for Hinglish Instagram Reel scripts!',skin: '#b57445', shirt: '#6366F1', pants: '#0F172A', leads: ['aarav', 'rohan'] },
    { id: 'c_parent',   name: 'Mehta Sir (AI Lab)',        projectTitle: 'AI Lab Class 5–12 Student App',   category: 'AI / SAAS',  stack: 'Safe AI Sandbox · Project Tracker',      payout: 760,  buildSec: 9.5,  brief: 'Enroll batch & build student AI Lab progress dashboard!',    skin: '#d99b66', shirt: '#14B8A6', pants: '#1E2430', leads: ['aarav', 'kabir'] }
  ];

  // 4 Dedicated ZYRAC Engineering Team Members Working Live Inside HQ!
  const DEV_SPECS = [
    {
      id: 'rohan', name: 'Rohan', role: 'Frontend & UI/UX Dev', specialty: 'WEBSITE',
      skin: '#e6b486', shirt: '#E85D04', pants: '#18181B', accent: '#E85D04',
      deskLocal: { x: -4.2, z: -3.2 }, seatLocal: { x: -4.2, z: -2.15 }, seatYaw: Math.PI,
      screenTitle: 'ROHAN · FRONTEND UI',
      idleLines: ['Polishing Apple glassmorphism CSS!', 'Zero templates — 100% custom code!', '60 FPS animations looking clean!'],
      workLines: ['Building responsive hero & UI!', 'Pushing custom SVG & smooth scroll!', 'Mobile portrait layout verified!']
    },
    {
      id: 'priya', name: 'Priya', role: 'Backend & Django Lead', specialty: 'SOFTWARE',
      skin: '#f1c27d', shirt: '#0EA5E9', pants: '#0F172A', accent: '#38BDF8',
      deskLocal: { x: -0.4, z: -3.2 }, seatLocal: { x: -0.4, z: -2.15 }, seatYaw: Math.PI,
      screenTitle: 'PRIYA · DJANGO API',
      idleLines: ['PostgreSQL & SQLite WAL tuned!', 'Checking zyrac.in server uptime — 99.9%!', 'Writing clean REST endpoints!'],
      workLines: ['Django models & auth API live!', 'Connecting live DB & webhooks!', 'Zero-error migration deployed!']
    },
    {
      id: 'kabir', name: 'Kabir', role: 'Mobile App & Flutter Dev', specialty: 'MOBILE APP',
      skin: '#d99b66', shirt: '#22C55E', pants: '#1E293B', accent: '#4ADE80',
      deskLocal: { x: 3.4, z: -3.2 }, seatLocal: { x: 3.4, z: -2.15 }, seatYaw: Math.PI,
      screenTitle: 'KABIR · FLUTTER APP',
      idleLines: ['Testing iOS & Android build!', 'Push notifications & offline cache ready!', '60 FPS native gestures smooth!'],
      workLines: ['Compiling Flutter APK & iOS IPA!', 'Wiring live order tracker screen!', 'Mobile app QA passed 100%!']
    },
    {
      id: 'aarav', name: 'Aarav', role: 'Desktop Software & AI Eng', specialty: 'AI / SAAS',
      skin: '#c68642', shirt: '#A855F7', pants: '#111827', accent: '#C084FC',
      deskLocal: { x: 2.8, z: 2.6 }, seatLocal: { x: 1.95, z: 2.6 }, seatYaw: Math.PI / 2,
      screenTitle: 'AARAV · AI & .EXE',
      idleLines: ['Training AI Lab student demos!', 'Ed25519 offline license check green!', 'Automating WhatsApp workflows!'],
      workLines: ['Packaging offline Windows .exe!', 'Running AI pipeline & prompt tests!', 'Automated billing & export ready!']
    }
  ];

  const CAT_COLORS = {
    'WEBSITE':    '#E85D04',
    'SOFTWARE':   '#38BDF8',
    'MOBILE APP': '#4ADE80',
    'AI / SAAS':  '#C084FC'
  };

  function drawZyracLogoMark(ctx, cx, cy, size, mode = 'card') {
    if (K.Textures && K.Textures.drawZyracLogo) {
      K.Textures.drawZyracLogo(ctx, cx, cy, size, { mode });
    }
  }

  function rr(ctx, x, y, w, h, r) {
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function createZyracBillboardTexture(slide) {
    return K.Textures.makeCanvasTexture(1024, 384, (ctx, W, H) => {
      const isLight = !!slide.lightCard;
      const grd = ctx.createLinearGradient(0, 0, W, H);
      grd.addColorStop(0, slide.bg1);
      grd.addColorStop(1, slide.bg2);
      ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = isLight ? 'rgba(17, 17, 19, 0.06)' : 'rgba(232, 93, 4, 0.10)';
      ctx.lineWidth = 1.5;
      for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, W - 20, H - 20);
      ctx.fillStyle = '#E85D04'; ctx.fillRect(10, 10, 18, H - 20);

      drawZyracLogoMark(ctx, 144, H * 0.5, 176, isLight ? 'light' : 'card');

      const tx = 266;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = isLight ? '#E85D04' : '#FF7B29';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(slide.kicker, tx, 78);

      ctx.fillStyle = isLight ? '#111113' : '#FFFFFF';
      ctx.font = '700 92px "Space Grotesk", sans-serif';
      ctx.fillText(slide.title, tx, 174);

      ctx.fillStyle = isLight ? '#3F3F46' : '#E4E4E7';
      ctx.font = '600 28px Inter, sans-serif';
      ctx.fillText(slide.sub, tx, 258);

      ctx.fillStyle = isLight ? '#111113' : '#E85D04';
      ctx.beginPath(); rr(ctx, tx, 298, W - tx - 44, 48, 10); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(slide.footer, tx + 22, 323);
    });
  }

  function createZyracKioskTexture(variantIdx) {
    const isLight = variantIdx % 2 === 1;
    return K.Textures.makeCanvasTexture(256, 512, (ctx, W, H) => {
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, isLight ? '#FFFFFF' : '#111113');
      grd.addColorStop(1, isLight ? '#FFF7ED' : '#1F1510');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 7; ctx.strokeRect(8, 8, W - 16, H - 16);
      drawZyracLogoMark(ctx, W / 2, 118, 122, isLight ? 'light' : 'card');

      ctx.textAlign = 'center';
      ctx.fillStyle = isLight ? '#111113' : '#FFFFFF';
      ctx.font = '700 44px "Space Grotesk", sans-serif';
      ctx.fillText(isLight ? 'AI LAB' : 'ZYRAC', W / 2, 232);
      ctx.fillStyle = '#E85D04';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText(isLight ? 'BY ZYRAC · FAIZ' : 'SOFTWARE BY FAIZ', W / 2, 276);
      ctx.fillStyle = isLight ? '#3F3F46' : '#E4E4E7';
      ctx.font = '600 17px Inter, sans-serif';
      ctx.fillText(isLight ? 'CLASS 5–12 AI' : 'WEBSITES & APPS', W / 2, 336);
      ctx.fillText(isLight ? 'STUDY WORKFLOWS' : 'SAAS & AI TOOLS', W / 2, 366);
      ctx.fillText('AHMEDABAD · DUBAI', W / 2, 396);
      ctx.fillStyle = '#E85D04'; ctx.fillRect(36, 434, W - 72, 42);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText('zyrac.in', W / 2, 456);
    });
  }

  function createPoleBannerTexture(isLab) {
    return K.Textures.makeCanvasTexture(128, 384, (ctx, W, H) => {
      const grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, isLab ? '#FFFFFF' : '#111113');
      grd.addColorStop(1, isLab ? '#FFF7ED' : '#23130A');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 6; ctx.strokeRect(5, 5, W - 10, H - 10);
      drawZyracLogoMark(ctx, W / 2, 76, 76, isLab ? 'light' : 'card');
      ctx.textAlign = 'center';
      ctx.fillStyle = isLab ? '#111113' : '#FFFFFF';
      ctx.font = '700 26px "Space Grotesk", sans-serif';
      ctx.fillText(isLab ? 'AI LAB' : 'ZYRAC', W / 2, 164);
      ctx.fillStyle = '#E85D04';
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.fillText(isLab ? 'CLASS 5–12' : 'BY FAIZ', W / 2, 198);
      ctx.fillStyle = isLab ? '#3F3F46' : '#E4E4E7';
      ctx.font = '600 14px Inter, sans-serif';
      ctx.fillText(isLab ? 'AI TOOLS' : 'WEBSITES', W / 2, 246);
      ctx.fillText(isLab ? 'COACHING' : 'APPS · AI', W / 2, 272);
      ctx.fillStyle = '#E85D04'; ctx.fillRect(14, 320, W - 28, 34);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.fillText('zyrac.in', W / 2, 338);
    });
  }

  function createCodeMonitorTexture(label, accent, active = false) {
    return K.Textures.makeCanvasTexture(256, 128, (ctx, W, H) => {
      ctx.fillStyle = active ? '#07131C' : '#0B1120'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = active ? '#142638' : '#1E293B'; ctx.fillRect(0, 0, W, 22);
      ctx.fillStyle = accent; ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(label, 8, 15);
      // Traffic light window dots
      ['#EF4444', '#FACC15', '#22C55E'].forEach((dc, di) => {
        ctx.fillStyle = dc; ctx.beginPath(); ctx.arc(W - 34 + di * 11, 11, 3.2, 0, Math.PI * 2); ctx.fill();
      });
      const cols = ['#38BDF8', '#4ADE80', '#FACC15', '#F472B6', '#E85D04', '#CBD5E1'];
      for (let y = 32; y < H - 10; y += 13) {
        const ind = (y % 26 === 0) ? 12 : 24;
        ctx.fillStyle = cols[(Math.round(y / 13) + (active ? 2 : 0)) % cols.length];
        ctx.fillRect(ind, y, 42 + ((y * 47) % 140), 5.5);
      }
      if (active) {
        ctx.fillStyle = '#22C55E'; ctx.fillRect(8, H - 14, W - 16, 6);
      }
    });
  }

  const Zyrac = {
    scene: null,
    hqPos: new THREE.Vector3(44, 0, -40),
    interactPos: new THREE.Vector3(46.5, 0, -37.2),
    elevatorPos: new THREE.Vector3(49.8, 0, -35.6),
    roofElevatorPos: new THREE.Vector3(49.8, 14.48, -35.6),

    slideTextures: [],
    screenMaterials: [],
    ledBorders: [],
    rotEmblem: null,
    holoRing: null,
    hqRing: null,
    doorLeft: null,
    doorRight: null,
    doorOpenAmt: 0,
    helipadLights: [],
    serverLeds: [],
    zyracCar: null,
    zyracCarBodyMat: null,
    zyracCarGlowMat: null,
    airship: null,
    riverYacht: null,
    deliveryDrones: [],

    // Living Engineering Team, Big Display Wall & Walk-In Project Pipeline!
    devs: [],
    bigDisplayCanvas: null,
    bigDisplayCtx: null,
    bigDisplayTex: null,
    bigDisplayMesh: null,
    displaySlideIdx: 0,
    displayTimer: 0,
    shippedProjects: DEFAULT_PORTFOLIO.slice(),
    activeProject: null, // { client, title, category, stack, payout, progress, buildSec, stageIdx, leads, boosted }
    devSpeedLevel: 1,    // 1..3 upgradeable team workstation speed!

    clientsServed: 0,
    activeLiveryIdx: 0,
    walkinClient: null,
    walkinRespawnTimer: 1.5,
    clientCursor: 0,
    activeModalTab: 'desk',

    slideIndex: 0,
    slideTimer: 0,
    sprintCooldown: 0,
    _lastDisplayDrawTick: -1,
    _lastModalTick: -1,

    initProfile(profile) {
      this.clientsServed = (profile && typeof profile.zyracClients === 'number') ? profile.zyracClients : 0;
      this.activeLiveryIdx = (profile && typeof profile.zyracLiveryIdx === 'number') ? profile.zyracLiveryIdx : 0;
      if (profile && profile.zyracStudioData) {
        const sd = profile.zyracStudioData;
        if (typeof sd.devSpeedLevel === 'number') this.devSpeedLevel = Math.max(1, Math.min(3, sd.devSpeedLevel));
        if (Array.isArray(sd.customShipped) && sd.customShipped.length > 0) {
          this.shippedProjects = DEFAULT_PORTFOLIO.concat(sd.customShipped);
        }
      }
      this.applyCarLivery(this.activeLiveryIdx, true);
      this.redrawBigDisplay();
    },

    exportSaveData() {
      const defaultIds = new Set(DEFAULT_PORTFOLIO.map((p) => p.id));
      return {
        devSpeedLevel: this.devSpeedLevel,
        customShipped: this.shippedProjects.filter((p) => !defaultIds.has(p.id)).slice(-12)
      };
    },

    build(scene) {
      this.scene = scene;
      this.slideTextures = ZYRAC_SLIDES.map((s) => createZyracBillboardTexture(s));
      this.screenMaterials = [];
      this.ledBorders = [];
      this.deliveryDrones = [];
      this.helipadLights = [];
      this.serverLeds = [];
      this.devs = [];
      this.slideIndex = 0;
      this.slideTimer = 0;
      this.displaySlideIdx = 0;
      this.displayTimer = 0;
      this.sprintCooldown = 0;
      this.doorOpenAmt = 0;
      this.walkinClient = null;
      this.walkinRespawnTimer = 1.2;
      this.activeProject = null;

      this.buildWalkableZyracHQ(scene, this.hqPos.x, this.hqPos.z);
      this.buildCityBillboards(scene);
      this.buildGandhiRoadGantry(scene, 16, 127);
      this.buildDigitalKiosks(scene);
      this.buildStreetBanners(scene);
      this.buildZyracAirship(scene);
      this.buildZyracRiverYacht(scene);
      this.buildDeliveryDrones(scene);
      this.spawnZyracEditionCar(scene, 30, -44);
      this.redrawBigDisplay();
    },

    // =====================================================================
    // LIVE DYNAMIC BIG WALL DISPLAY RENDERER (SHOWS ALL BUILT PROJECTS + LIVE SPRINT!)
    // =====================================================================
    initBigDisplayCanvas() {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 512;
      const ctx = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      this.bigDisplayCanvas = c;
      this.bigDisplayCtx = ctx;
      this.bigDisplayTex = tex;
      return tex;
    },

    redrawBigDisplay() {
      if (!this.bigDisplayCtx || !this.bigDisplayTex) return;
      const ctx = this.bigDisplayCtx;
      const W = 1024, H = 512;

      // Dark Apple-Pro Studio Canvas Background + Subtle Orange Engineering Grid
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#0D0E12');
      bg.addColorStop(1, '#171412');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(232, 93, 4, 0.09)';
      ctx.lineWidth = 1.5;
      for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Top Brand Header Bar
      ctx.fillStyle = '#14151B'; ctx.fillRect(0, 0, W, 68);
      ctx.fillStyle = '#E85D04'; ctx.fillRect(0, 66, W, 4);
      drawZyracLogoMark(ctx, 44, 34, 44, 'card');

      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF'; ctx.font = '700 26px "Space Grotesk", sans-serif';
      ctx.fillText('ZYRAC LIVE STUDIO WALL', 80, 34);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#4ADE80'; ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText(`BUILT: ${this.shippedProjects.length} PROJECTS · TEAM LV.${this.devSpeedLevel} · zyrac.in`, W - 26, 34);

      // CASE A: LIVE ACTIVE BUILD PROGRESS DASHBOARD ON THE BIG DISPLAY!
      if (this.activeProject) {
        const ap = this.activeProject;
        const pct = Math.round(ap.progress * 100);
        const col = CAT_COLORS[ap.category] || '#E85D04';

        // Left: Live Build Pipeline Card
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        ctx.beginPath(); rr(ctx, 28, 92, 600, 392, 18); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.stroke();

        ctx.fillStyle = col;
        ctx.beginPath(); rr(ctx, 50, 114, 175, 34, 8); ctx.fill();
        ctx.fillStyle = '#09090B'; ctx.textAlign = 'center'; ctx.font = '800 16px "JetBrains Mono", monospace';
        ctx.fillText(`BUILDING · ${ap.category}`, 137, 131);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#FFFFFF'; ctx.font = '700 34px "Space Grotesk", sans-serif';
        ctx.fillText(ap.title.slice(0, 32), 50, 188);
        ctx.fillStyle = '#94A3B8'; ctx.font = '600 20px Inter, sans-serif';
        ctx.fillText(`Client: ${ap.client}  ·  Stack: ${ap.stack}`, 50, 228);

        // 4-Stage Engineering Sprint Progress Bar
        const stages = ['UI/UX', 'CODE', 'API / QA', 'DEPLOY'];
        const barX = 50, barY = 278, barW = 556, barH = 34;
        ctx.fillStyle = '#09090B';
        ctx.beginPath(); rr(ctx, barX, barY, barW, barH, 10); ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath(); rr(ctx, barX + 3, barY + 3, Math.max(12, (barW - 6) * ap.progress), barH - 6, 8); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'right'; ctx.font = '800 26px "JetBrains Mono", monospace';
        ctx.fillText(`${pct}%`, barX + barW, barY - 16);

        ctx.textAlign = 'left'; ctx.font = '700 15px "JetBrains Mono", monospace';
        stages.forEach((st, idx) => {
          const sx = barX + idx * 142;
          const done = ap.progress >= (idx + 1) * 0.25;
          const cur = ap.progress >= idx * 0.25 && !done;
          ctx.fillStyle = done ? '#4ADE80' : cur ? '#FACC15' : '#64748B';
          ctx.fillText(`${done ? '✓' : cur ? '▶' : '○'} ${st}`, sx, barY + 58);
        });

        // Live Git Commit Terminal Output
        ctx.fillStyle = '#070B12';
        ctx.beginPath(); rr(ctx, 50, 362, 556, 100, 10); ctx.fill();
        ctx.font = '600 15px "JetBrains Mono", monospace';
        ctx.fillStyle = '#4ADE80'; ctx.fillText(`$ git commit -m "${ap.category.toLowerCase()}: ${ap.title.slice(0, 26)}"`, 66, 392);
        ctx.fillStyle = '#38BDF8'; ctx.fillText(`> Active Devs: ${ap.leads.map((id) => id.toUpperCase()).join(' + ')} · Tests Passing`, 66, 420);
        ctx.fillStyle = '#FACC15'; ctx.fillText(`> Payout on Deploy: +₹${ap.payout} · Adding to Showcase Wall...`, 66, 446);

        // Right Column: Live Developer Assignments
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        ctx.beginPath(); rr(ctx, 650, 92, 346, 392, 18); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#FF7B29'; ctx.font = '700 17px "JetBrains Mono", monospace';
        ctx.fillText('ACTIVE DEV TEAM', 674, 126);

        DEV_SPECS.forEach((dv, di) => {
          const dy = 160 + di * 78;
          const isLead = ap.leads.includes(dv.id);
          ctx.fillStyle = isLead ? 'rgba(232,93,4,0.18)' : 'rgba(255,255,255,0.04)';
          ctx.beginPath(); rr(ctx, 670, dy, 306, 64, 10); ctx.fill();
          ctx.fillStyle = dv.accent; ctx.fillRect(670, dy, 6, 64);
          ctx.fillStyle = '#FFFFFF'; ctx.font = '700 18px "Space Grotesk", sans-serif';
          ctx.fillText(dv.name, 688, dy + 22);
          ctx.fillStyle = isLead ? '#4ADE80' : '#94A3B8'; ctx.font = '700 13px "JetBrains Mono", monospace';
          ctx.fillText(isLead ? `CODING · ${dv.specialty}` : `SUPPORT · ${dv.role.split(' ')[0]}`, 688, dy + 46);
        });

        this.bigDisplayTex.needsUpdate = true;
        return;
      }

      // CASE B: PORTFOLIO SHOWCASE — CYCLES THROUGH EVERY WEBSITE, SOFTWARE & APP MADE BY ZYRAC!
      const total = this.shippedProjects.length;
      const idx = ((this.displaySlideIdx % total) + total) % total;
      const proj = this.shippedProjects[idx];
      const col = proj.accent || CAT_COLORS[proj.category] || '#E85D04';

      // Left Featured Live Project Showcase Frame
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.beginPath(); rr(ctx, 28, 92, 626, 392, 18); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.stroke();

      // Simulated Browser / App Mockup Header inside Display
      ctx.fillStyle = '#181A22';
      ctx.beginPath(); rr(ctx, 48, 112, 586, 42, 10); ctx.fill();
      ['#EF4444', '#FACC15', '#22C55E'].forEach((dc, di) => {
        ctx.fillStyle = dc; ctx.beginPath(); ctx.arc(72 + di * 18, 133, 5.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#CBD5E1'; ctx.textAlign = 'left'; ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillText(`https://zyrac.in/work/${proj.id}`, 134, 133);

      // Category Badge + LIVE Pill
      ctx.fillStyle = col;
      ctx.beginPath(); rr(ctx, 48, 174, 148, 32, 8); ctx.fill();
      ctx.fillStyle = '#09090B'; ctx.textAlign = 'center'; ctx.font = '800 15px "JetBrains Mono", monospace';
      ctx.fillText(proj.category, 122, 190);

      ctx.fillStyle = 'rgba(34,197,94,0.18)';
      ctx.beginPath(); rr(ctx, 208, 174, 152, 32, 8); ctx.fill();
      ctx.fillStyle = '#4ADE80'; ctx.fillText('● SHIPPED LIVE', 284, 190);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF'; ctx.font = '700 38px "Space Grotesk", sans-serif';
      ctx.fillText(proj.title.slice(0, 29), 48, 246);

      ctx.fillStyle = '#FACC15'; ctx.font = '600 20px Inter, sans-serif';
      ctx.fillText(`Client: ${proj.client}`, 48, 290);

      ctx.fillStyle = '#E2E8F0'; ctx.font = '500 18px Inter, sans-serif';
      const desc = String(proj.desc || '');
      ctx.fillText(desc.slice(0, 58), 48, 330);
      if (desc.length > 58) ctx.fillText(desc.slice(58, 114), 48, 358);

      // Tech Stack Bar + Slide Counter
      ctx.fillStyle = '#0B0D14';
      ctx.beginPath(); rr(ctx, 48, 396, 586, 64, 12); ctx.fill();
      ctx.fillStyle = '#38BDF8'; ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.fillText(`STACK: ${proj.stack}`, 66, 420);
      ctx.fillStyle = '#94A3B8'; ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(`SHOWCASE ${idx + 1} / ${total}  ·  VALUE ₹${proj.payout}  ·  PRESS [I] TO NEXT`, 66, 444);

      // Right Panel: Live Shipped Portfolio Wall Index (All Built Products!)
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.beginPath(); rr(ctx, 672, 92, 324, 392, 18); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#FF7B29'; ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.fillText(`BUILT AT ZYRAC (${total})`, 692, 124);

      const startShow = Math.max(0, Math.min(total - 6, idx - 2));
      for (let k = 0; k < Math.min(6, total); k++) {
        const pIdx = startShow + k;
        const item = this.shippedProjects[pIdx];
        const y = 148 + k * 54;
        const isCur = pIdx === idx;
        ctx.fillStyle = isCur ? 'rgba(232,93,4,0.24)' : 'rgba(255,255,255,0.03)';
        ctx.beginPath(); rr(ctx, 688, y, 292, 46, 8); ctx.fill();
        if (isCur) { ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.fillStyle = item.accent || CAT_COLORS[item.category] || '#E85D04';
        ctx.fillRect(688, y, 5, 46);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '700 14px "Space Grotesk", sans-serif';
        ctx.fillText(item.title.slice(0, 26), 702, y + 17);
        ctx.fillStyle = '#94A3B8'; ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText(`${item.category} · ${item.client.slice(0, 18)}`, 702, y + 35);
      }

      this.bigDisplayTex.needsUpdate = true;
    },

    // =====================================================================
    // 1. REALISTIC WALKABLE ZYRAC OFFICE HQ + 4 WORKING DEVELOPERS + BIG DISPLAY
    // =====================================================================
    buildWalkableZyracHQ(scene, x, z) {
      const T = K.Textures;
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const darkMetal = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.26, metalness: 0.76 });
      const wallInterior = new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.52, metalness: 0.22 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.08, metalness: 0.82, transparent: true, opacity: 0.24 });
      const cyanGlow = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      const warmWood = new THREE.MeshStandardMaterial({ color: 0x8B5E3C, roughness: 0.58 });
      const slatWood = new THREE.MeshStandardMaterial({ color: 0x6D452A, roughness: 0.65 });
      const sofaMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.62 });
      const plantPotMat = new THREE.MeshStandardMaterial({ color: 0x27272A, roughness: 0.7 });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.72 });

      // Sleek Polished Dark-Slate Studio Floor inside HQ (16 x 12)
      const floorTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#141416'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(232, 93, 4, 0.16)'; ctx.lineWidth = 2;
        for (let i = 0; i < W; i += 32) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke();
        }
      }, 'zyrac_studio_floor');
      floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
      const floor = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.24, 12.2), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.24, metalness: 0.35 }));
      floor.position.y = 0.06; floor.receiveShadow = true; g.add(floor);

      // Spacious Open Architectural Forecourt Plaza in front of ZYRAC HQ so the office stands out clearly!
      const forecourt = new THREE.Mesh(
        new THREE.PlaneGeometry(10.5, 13.4),
        new THREE.MeshStandardMaterial({ color: 0x1B1D24, roughness: 0.62, metalness: 0.15 })
      );
      forecourt.rotation.x = -Math.PI / 2;
      forecourt.position.set(-13.3, 0.08, 0);
      forecourt.receiveShadow = true;
      g.add(forecourt);
      const plazaStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 13.4), cyanGlow);
      plazaStrip.rotation.x = -Math.PI / 2;
      plazaStrip.position.set(-18.5, 0.09, 0);
      g.add(plazaStrip);

      // GROUND FLOOR HOLLOW WALKABLE WALLS (Height 5.2m) — Wide 4.4m Open West Glass Entrance!
      const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 12.0), wallInterior);
      eastWall.position.set(7.78, 2.6, 0); eastWall.castShadow = true; g.add(eastWall);
      const northWall = new THREE.Mesh(new THREE.BoxGeometry(16.0, 5.2, 0.45), wallInterior);
      northWall.position.set(0, 2.6, -5.78); northWall.castShadow = true; g.add(northWall);
      const southWall = new THREE.Mesh(new THREE.BoxGeometry(16.0, 5.2, 0.45), wallInterior);
      southWall.position.set(0, 2.6, 5.78); southWall.castShadow = true; g.add(southWall);

      // Acoustic Wooden Wall Slats along South Lounge Wall for Warm Apple-Studio Realism!
      for (let sx = -6.6; sx <= 1.2; sx += 0.42) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.6, 0.10), slatWood);
        slat.position.set(sx, 2.4, 5.48); g.add(slat);
      }

      // West Front Storefront: Left & Right Panoramic Glass Wings
      [-4.1, 4.1].forEach((wz) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.2, 3.8), glassMat);
        panel.position.set(-7.88, 2.6, wz); g.add(panel);
      });
      const doorTransom = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.4, 4.6), darkMetal);
      doorTransom.position.set(-7.88, 4.5, 0); g.add(doorTransom);

      // Automatic Sliding Glass Doors!
      const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 3.7, 2.18), glassMat);
      doorL.position.set(-7.88, 1.9, -1.10);
      const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 3.7, 2.18), glassMat);
      doorR.position.set(-7.88, 1.9, 1.10);
      g.add(doorL, doorR);
      this.doorLeft = doorL;
      this.doorRight = doorR;

      // Ground Floor Bright Recessed Architectural Ceiling LEDs
      [-3.2, 0, 3.2].forEach((cz) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.08, 0.25), new THREE.MeshBasicMaterial({ color: 0xFFFBEB }));
        strip.position.set(0, 5.12, cz); g.add(strip);
      });

      // === UPPER TOWER FLOORS (y: 5.2 -> 14.2m) ===
      const upperTex = T.makeCanvasTexture(512, 256, (ctx, W, H) => {
        ctx.fillStyle = '#111113'; ctx.fillRect(0, 0, W, H);
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 4; col++) {
            const wx = 20 + col * 122, wy = 24 + row * 114;
            ctx.fillStyle = '#221712'; ctx.fillRect(wx, wy, 102, 82);
            ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 2.5; ctx.strokeRect(wx, wy, 102, 82);
          }
        }
      });
      const upperBlock = new THREE.Mesh(new THREE.BoxGeometry(16, 9.0, 12), new THREE.MeshStandardMaterial({ map: upperTex, roughness: 0.28, metalness: 0.58 }));
      upperBlock.position.y = 9.7; upperBlock.castShadow = true; upperBlock.receiveShadow = true; g.add(upperBlock);

      const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 7.6), darkMetal);
      canopy.position.set(-9.4, 3.9, 0); canopy.castShadow = true; g.add(canopy);
      const canopyLed = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, 7.6), cyanGlow);
      canopyLed.position.set(-11.0, 3.9, 0); g.add(canopyLed);
      [[-8.06, -6.06], [8.06, -6.06], [-8.06, 6.06], [8.06, 6.06]].forEach(([cx, cz]) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 14.2, 0.18), cyanGlow);
        strip.position.set(cx, 7.1, cz); g.add(strip);
      });

      // === INTERIOR 1: GIANT LIVE PORTFOLIO & SPRINT LED VIDEO WALL (EAST BACK WALL!) ===
      const bigTex = this.initBigDisplayCanvas();
      const bigBezel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.05, 8.10), darkMetal);
      bigBezel.position.set(7.44, 2.75, -0.45); g.add(bigBezel);
      const bigScreen = new THREE.Mesh(new THREE.PlaneGeometry(7.80, 3.85), new THREE.MeshBasicMaterial({ map: bigTex }));
      bigScreen.position.set(7.32, 2.75, -0.45); bigScreen.rotation.y = -Math.PI / 2;
      g.add(bigScreen);
      this.bigDisplayMesh = bigScreen;
      const wallGlowTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 8.12), cyanGlow);
      wallGlowTop.position.set(7.38, 4.80, -0.45); g.add(wallGlowTop);

      // === INTERIOR 2: 42U LIVE SERVER RACK (NE CORNER) WITH BLINKING STATUS LEDs! ===
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 3.4, 1.15), darkMetal);
      rack.position.set(6.8, 1.88, -4.85); rack.castShadow = true; g.add(rack);
      const rackCols = [0x4ADE80, 0x38BDF8, 0xE85D04, 0x4ADE80, 0xFACC15];
      for (let li = 0; li < 5; li++) {
        const lMat = new THREE.MeshBasicMaterial({ color: rackCols[li] });
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.55), lMat);
        led.position.set(6.20, 0.85 + li * 0.52, -4.85); g.add(led);
        this.serverLeds.push({ mat: lMat, col: rackCols[li], phase: li * 1.1 });
      }

      // === INTERIOR 3: 4 REALISTIC ENGINEERING WORKSTATIONS + LIVE WORKING DEVELOPERS! ===
      const buildWorkstation = (devSpec) => {
        const wg = new THREE.Group();
        wg.position.set(devSpec.deskLocal.x, 0.18, devSpec.deskLocal.z);
        const isEastFacing = devSpec.seatYaw === Math.PI / 2;
        if (isEastFacing) wg.rotation.y = -Math.PI / 2;

        // Walnut Desk + Matte Steel Legs
        const top = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.09, 1.05), warmWood);
        top.position.y = 0.84; top.castShadow = true; wg.add(top);
        [-0.96, 0.96].forEach((lx) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.84, 0.90), darkMetal);
          leg.position.set(lx, 0.42, 0); wg.add(leg);
        });

        // Dual Wide Engineering Monitors + Mechanical Keyboard + Mouse
        const monMatL = new THREE.MeshBasicMaterial({ map: createCodeMonitorTexture(devSpec.screenTitle, devSpec.accent, false) });
        const monMatR = new THREE.MeshBasicMaterial({ map: createCodeMonitorTexture('LIVE PREVIEW · GIT', '#4ADE80', false) });
        const mL = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.50, 0.05), monMatL);
        mL.position.set(-0.46, 1.26, -0.26); mL.rotation.y = 0.14;
        const mR = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.50, 0.05), monMatR);
        mR.position.set(0.46, 1.26, -0.26); mR.rotation.y = -0.14;
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.36, 0.10), darkMetal);
        stand.position.set(0, 1.05, -0.32);
        const kb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.035, 0.22), darkMetal);
        kb.position.set(0, 0.90, 0.18);
        const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.042, 0.11, 8), new THREE.MeshStandardMaterial({ color: 0xE85D04, roughness: 0.4 }));
        mug.position.set(0.78, 0.94, 0.22);
        wg.add(mL, mR, stand, kb, mug);
        g.add(wg);

        // Ergonomic Swivel Office Chair
        const ch = new THREE.Group();
        ch.position.set(devSpec.seatLocal.x, 0.18, devSpec.seatLocal.z);
        ch.rotation.y = devSpec.seatYaw;
        const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 10), darkMetal); cBase.position.y = 0.06;
        const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 8), darkMetal); cStem.position.y = 0.28;
        const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.09, 0.52), sofaMat); cSeat.position.y = 0.50;
        const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.70, 0.08), sofaMat); cBack.position.set(0, 0.88, -0.24);
        ch.add(cBase, cStem, cSeat, cBack);
        g.add(ch);

        // Articulated 3D ZYRAC Developer Rig!
        const rig = K.Characters.createRealisticHumanRig({
          skin: devSpec.skin, shirt: devSpec.shirt, pants: devSpec.pants
        });
        const worldSeat = new THREE.Vector3(x + devSpec.seatLocal.x, 0.22, z + devSpec.seatLocal.z);
        rig.root.position.copy(worldSeat);
        rig.root.rotation.y = devSpec.seatYaw;
        rig.setSeated(true);

        const tag = T.createSpeechSprite(`${devSpec.name} · ${devSpec.specialty}`);
        tag.scale.set(2.25, 0.40, 1);
        tag.position.set(0, 2.18, 0);
        rig.root.add(tag);
        scene.add(rig.root);

        this.devs.push({
          ...devSpec,
          rig,
          seatPos: worldSeat.clone(),
          pos: worldSeat.clone(),
          target: worldSeat.clone(),
          state: 'coding', // 'coding' | 'walking_to_review' | 'reviewing' | 'walking_back'
          stateTimer: 10 + Math.random() * 14,
          typePhase: Math.random() * 6.28,
          walkCycle: 0,
          monMatL,
          monMatR,
          idleTexL: monMatL.map,
          activeTexL: createCodeMonitorTexture(`${devSpec.name.toUpperCase()} · CODING`, '#4ADE80', true),
          speechSprite: null,
          speechTimer: 0
        });
      };
      DEV_SPECS.forEach(buildWorkstation);

      // North Wall Sprint Kanban Board + AI Lab by ZYRAC Wall Banner
      const labScreen = T.createZyracBrandedBoard('ZYRAC ENGINEERING & AI LAB', 'WEBSITES · SOFTWARE · APPS · CLASS 5–12 AI', 9.2, 1.9, { invert: true });
      labScreen.position.set(-0.6, 3.15, -5.45); g.add(labScreen);

      // === INTERIOR 4: CLIENT WAITING LOUNGE SOFA & COFFEE TABLE (SW CORNER!) ===
      const sofa = new THREE.Group();
      sofa.position.set(-3.6, 0.18, 4.35);
      const sSeat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.44, 0.96), sofaMat); sSeat.position.y = 0.24;
      const sBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 0.20), sofaMat); sBack.position.set(0, 0.64, 0.40);
      const sArmL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.96), sofaMat); sArmL.position.set(-1.62, 0.36, 0);
      const sArmR = sArmL.clone(); sArmR.position.x = 1.62;
      sofa.add(sSeat, sBack, sArmL, sArmR);
      g.add(sofa);

      const cTable = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 0.76), warmWood);
      cTable.position.set(-3.6, 0.39, 2.95); g.add(cTable);

      // Potted Indoor Studio Plants flanking the Glass Entrance
      [[-6.8, -4.6], [-6.8, 4.6]].forEach(([px, pz]) => {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.56, 10), plantPotMat);
        pot.position.set(px, 0.46, pz); g.add(pot);
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), leafMat);
        bush.position.set(px, 1.05, pz); g.add(bush);
      });

      // === INTERIOR 5: ROOFTOP HELIPAD ELEVATOR PAD (SE Corner inside HQ!) ===
      const elevPad = new THREE.Mesh(
        new THREE.RingGeometry(1.05, 1.48, 24),
        new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.90, side: THREE.DoubleSide })
      );
      elevPad.rotation.x = -Math.PI / 2; elevPad.position.set(5.8, 0.20, 4.4); g.add(elevPad);
      const elevSign = T.createZyracBrandedBoard('ROOFTOP HELIPAD LIFT', 'PRESS T → ZYRAC AIR-1 CHOPPER', 3.4, 0.85);
      elevSign.position.set(5.8, 2.35, 5.42); elevSign.rotation.y = Math.PI; g.add(elevSign);

      // Interactive Consultation & Project Desk Ring inside HQ!
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.35, 1.88, 28),
        new THREE.MeshBasicMaterial({ color: 0x4ADE80, transparent: true, opacity: 0.80, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.set(0.3, 0.20, 2.2); g.add(ring);
      this.hqRing = ring;

      // === ROOFTOP DECK (y = 14.48m): ILLUMINATED ZYRAC HELIPAD ("H") + ELEVATOR DOWN! ===
      const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.52, 12.8), darkMetal);
      roofDeck.position.y = 14.22; roofDeck.receiveShadow = true; g.add(roofDeck);

      const heliTex = T.makeCanvasTexture(512, 512, (ctx, W, H) => {
        ctx.fillStyle = '#111113'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.arc(W / 2, H / 2, 215, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.setLineDash([26, 16]);
        ctx.beginPath(); ctx.arc(W / 2, H / 2, 185, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        drawZyracLogoMark(ctx, W / 2, H / 2 - 18, 220, 'dark');
        ctx.fillStyle = '#E85D04'; ctx.font = 'bold 32px "JetBrains Mono", monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('ZYRAC HELIPAD · AIR-1', W / 2, H - 56);
      });
      const helipadDisc = new THREE.Mesh(new THREE.CircleGeometry(5.3, 32), new THREE.MeshBasicMaterial({ map: heliTex }));
      helipadDisc.rotation.x = -Math.PI / 2; helipadDisc.position.set(-0.5, 14.50, 0); g.add(helipadDisc);

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const lMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
        const l = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lMat);
        l.position.set(-0.5 + Math.cos(a) * 5.45, 14.58, Math.sin(a) * 5.45);
        g.add(l);
        this.helipadLights.push(lMat);
      }

      const roofElevPad = elevPad.clone();
      roofElevPad.position.set(5.8, 14.52, 4.4); g.add(roofElevPad);

      const emblemTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#E85D04'; ctx.lineWidth = 12; ctx.strokeRect(6, 6, W - 12, H - 12);
        drawZyracLogoMark(ctx, W / 2, H / 2, 224, 'light');
      });
      const emblemBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), new THREE.MeshBasicMaterial({ map: emblemTex }));
      emblemBox.position.set(6.2, 18.2, -4.4); g.add(emblemBox);
      this.rotEmblem = emblemBox;

      const holoRing = new THREE.Mesh(
        new THREE.TorusGeometry(3.2, 0.08, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.78 })
      );
      holoRing.position.set(6.2, 18.2, -4.4); holoRing.rotation.x = Math.PI / 2.6; g.add(holoRing);
      this.holoRing = holoRing;

      const skyBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 1.9, 44, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      skyBeam.position.set(6.2, 37, -4.4); g.add(skyBeam);

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 2.4, 10), darkMetal);
      pedestal.position.set(6.2, 15.6, -4.4); g.add(pedestal);

      // Exterior Fascia Signage
      const frontBoard = T.createZyracBrandedBoard('ZYRAC STUDIO · WALK IN!', 'WEBSITES · SOFTWARE · APPS · AI LAB', 11.4, 2.2);
      frontBoard.position.set(-8.15, 5.4, 0); frontBoard.rotation.y = -Math.PI / 2; g.add(frontBoard);
      const labBoard = T.createZyracBrandedBoard('ZYRAC SOFTWARE FIRM · BY FAIZ', 'LIVE DEV TEAM · PORTFOLIO WALL · zyrac.in', 13.6, 2.2, { invert: true });
      labBoard.position.set(0, 5.4, 6.15); g.add(labBoard);

      scene.add(g);

      // HOLLOW PERIMETER COLLIDERS + Vehicle-Only Glass Doorway Stopper!
      K.Physics.addStaticBox(x + 7.8, z, 0.8, 12.0);
      K.Physics.addStaticBox(x, z - 5.8, 16.0, 0.8);
      K.Physics.addStaticBox(x, z + 5.8, 16.0, 0.8);
      K.Physics.addStaticBox(x - 7.8, z - 4.1, 0.8, 3.8);
      K.Physics.addStaticBox(x - 7.8, z + 4.1, 0.8, 3.8);
      if (K.Physics.addVehicleOnlyBox) K.Physics.addVehicleOnlyBox(x - 7.8, z, 0.8, 4.6, 4.6);
    },

    getRooftopInfo(x, z, currentY = 0) {
      if (currentY >= 12.0 && x >= this.hqPos.x - 8.5 && x <= this.hqPos.x + 8.5 && z >= this.hqPos.z - 6.5 && z <= this.hqPos.z + 6.5) {
        return { y: 14.48, slopeX: 0, slopeZ: 0, surface: 'zyrac_helipad' };
      }
      return null;
    },

    // =====================================================================
    // LIVE WALK-IN CLIENTS, DEV TEAM SPRINTS & BIG DISPLAY UPDATES!
    // =====================================================================
    sayDev(dev, text, dur = 3.6) {
      if (!dev || !dev.rig || !dev.rig.root || !text) return;
      if (dev.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(dev.speechSprite); else dev.rig.root.remove(dev.speechSprite);
        dev.speechSprite = null;
      }
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: `${dev.name.toUpperCase()} · DEV`,
        bg: '#FFF7E4',
        accent: dev.accent || '#E85D04'
      });
      sp.scale.set(3.45, 0.96, 1);
      sp.position.set(0, 2.66, 0);
      dev.rig.root.add(sp);
      dev.speechSprite = sp;
      dev.speechTimer = dur;
    },

    sayClient(wc, text, dur = 4.2) {
      if (!wc || !wc.rig || !wc.rig.root || !text) return;
      if (wc.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(wc.speechSprite); else wc.rig.root.remove(wc.speechSprite);
        wc.speechSprite = null;
      }
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: `${wc.name} · ${wc.category}`,
        bg: '#FFF7E4',
        accent: CAT_COLORS[wc.category] || '#E85D04'
      });
      sp.scale.set(3.65, 0.98, 1);
      sp.position.set(0, 2.58, 0);
      wc.rig.root.add(sp);
      wc.speechSprite = sp;
      wc.speechTimer = dur;
    },

    spawnWalkinClient() {
      if (this.walkinClient) return;
      const data = WALKIN_CLIENTS[this.clientCursor % WALKIN_CLIENTS.length];
      this.clientCursor++;

      const rig = K.Characters.createRealisticHumanRig(data);
      const startPos = new THREE.Vector3(this.hqPos.x - 11.5, 0.14, this.hqPos.z);
      rig.root.position.copy(startPos);
      this.scene.add(rig.root);

      const wc = {
        ...data,
        rig,
        pos: startPos,
        target: new THREE.Vector3(this.hqPos.x - 1.2, 0.18, this.hqPos.z + 1.4),
        state: 'entering', // entering -> waiting -> to_sofa -> seated_wait -> leaving
        walkCycle: 0,
        speechSprite: null,
        speechTimer: 0
      };
      this.sayClient(wc, data.brief, 18.0);
      this.walkinClient = wc;
      this.syncStudioModalUI();
    },

    getAgencyLevel() {
      return Math.min(5, 1 + Math.floor(this.clientsServed / 1));
    },

    getNextPayout() {
      if (this.walkinClient && this.walkinClient.payout) return this.walkinClient.payout;
      const tiers = [550, 750, 950, 1200, 1500];
      return tiers[Math.min(tiers.length - 1, this.clientsServed)];
    },

    // Accept the Walk-In Client's Website / Software / App Brief & Assign the ZYRAC Developers!
    acceptWalkinProject() {
      if (this.activeProject) {
        // Already coding -> Founder Code Boost (+26% instant sprint progress!)
        this.activeProject.progress = Math.min(0.99, this.activeProject.progress + 0.26);
        this.redrawBigDisplay();
        if (K.AudioFX) K.AudioFX.cash();
        const leadDev = this.devs.find((d) => this.activeProject.leads.includes(d.id)) || this.devs[0];
        if (leadDev) this.sayDev(leadDev, 'Faiz bhai reviewed the PR! Deploying fast!', 3.2);
        if (K.UI) K.UI.showToast(`Founder Code Boost! ${this.activeProject.title} at ${Math.round(this.activeProject.progress * 100)}%!`);
        this.syncStudioModalUI();
        return true;
      }

      if (!this.walkinClient) this.spawnWalkinClient();
      const wc = this.walkinClient;
      if (!wc || wc.state === 'leaving') {
        if (K.UI) K.UI.showToast('Next walk-in client arriving at ZYRAC HQ in a moment!');
        return false;
      }

      const speedMult = this.devSpeedLevel === 3 ? 1.75 : this.devSpeedLevel === 2 ? 1.35 : 1.0;
      this.activeProject = {
        id: `ship_${Date.now()}`,
        client: wc.name,
        title: wc.projectTitle,
        category: wc.category,
        stack: wc.stack,
        desc: wc.brief,
        payout: wc.payout,
        accent: CAT_COLORS[wc.category] || '#E85D04',
        leads: wc.leads || ['rohan', 'priya'],
        progress: 0.04,
        buildSec: (wc.buildSec || 10.0) / speedMult,
        lastMilestone: 0
      };

      // Send client to the lounge sofa to watch the Big Display while developers code!
      wc.state = 'to_sofa';
      wc.target.set(this.hqPos.x - 3.6, 0.18, this.hqPos.z + 3.4);
      this.sayClient(wc, `Awesome! Watching the Big Display while your team builds my ${wc.category}!`, 4.2);

      // Pull assigned developers straight back to their desks & light up their coding screens!
      this.devs.forEach((d) => {
        const isLead = this.activeProject.leads.includes(d.id);
        if (isLead) {
          d.pos.copy(d.seatPos);
          d.rig.root.position.copy(d.seatPos);
          d.rig.root.rotation.y = d.seatYaw;
          d.rig.setSeated(true);
          d.state = 'coding';
          d.monMatL.map = d.activeTexL;
          d.monMatL.needsUpdate = true;
          this.sayDev(d, d.workLines[0], 3.8);
        }
      });

      this.redrawBigDisplay();
      if (K.AudioFX) K.AudioFX.fountainChime();
      this.appendStudioChat('FAIZ', `Accepted ${wc.projectTitle} (${wc.category}) — Team, start sprint!`, 'player');
      this.appendStudioChat('DEV TEAM', `${this.activeProject.leads.map((s) => s.toUpperCase()).join(' & ')} coding ${wc.projectTitle} live on the Big Display!`, 'doctor');
      if (K.UI) K.UI.showToast(`ZYRAC Dev Team coding ${wc.projectTitle} (${wc.category}) live on the Big Display!`);
      this.syncStudioModalUI();
      return true;
    },

    finishActiveProject() {
      const ap = this.activeProject;
      if (!ap) return;
      this.activeProject = null;

      // Permanently add finished project to the Big Display Portfolio Showcase!
      const shippedEntry = {
        id: ap.id,
        title: ap.title,
        client: ap.client,
        category: ap.category,
        stack: ap.stack,
        status: 'LIVE',
        accent: ap.accent,
        payout: ap.payout,
        desc: ap.desc
      };
      this.shippedProjects.push(shippedEntry);
      this.displaySlideIdx = this.shippedProjects.length - 1;
      this.displayTimer = 0;

      // Reset dev monitors to idle glow
      this.devs.forEach((d) => {
        d.monMatL.map = d.idleTexL;
        d.monMatL.needsUpdate = true;
      });

      const prevLv = this.getAgencyLevel();
      this.clientsServed++;
      const newLv = this.getAgencyLevel();
      K.Player.addCash(ap.payout);
      if (K.AudioFX) K.AudioFX.missionComplete();

      const unlockedLiv = ZYRAC_LIVERIES.find((l) => l.reqClients === this.clientsServed);
      let extraMsg = '';
      if (unlockedLiv) {
        const lIdx = ZYRAC_LIVERIES.indexOf(unlockedLiv);
        this.applyCarLivery(lIdx, true);
        extraMsg = ` + UNLOCKED Livery: ${unlockedLiv.name}!`;
      } else if (newLv > prevLv) {
        extraMsg = ` · Studio Lv.${newLv}!`;
      }

      if (this.walkinClient) {
        this.walkinClient.rig.setSeated(false);
        this.walkinClient.state = 'leaving';
        this.walkinClient.target.set(this.hqPos.x - 13.5, 0.14, this.hqPos.z);
        this.sayClient(this.walkinClient, `Love how ${ap.title} looks on the Big Display! Paid ₹${ap.payout}!`, 4.6);
      }

      this.redrawBigDisplay();
      this.appendStudioChat('DEPLOYED', `${ap.title} (${ap.category}) shipped & featured on the Big Display (+₹${ap.payout})!`, 'doctor');
      if (K.UI) {
        K.UI.saveGame();
        K.UI.triggerStuntBonus(`${ap.category} SHIPPED`, ap.payout, `${ap.title}${extraMsg}`);
      }
      this.syncStudioModalUI();
    },

    // Backward-compatible [T] handler inside HQ: opens live Studio Modal (or boosts active sprint!)
    runClientSprint() {
      this.openStudioModal();
    },

    openStudioModal() {
      this.syncStudioModalUI();
      const el = document.getElementById('zyracModal');
      if (el && typeof bootstrap !== 'undefined') {
        if (K.UI && K.UI.zyracModal) K.UI.zyracModal.show();
        else new bootstrap.Modal(el).show();
      }
    },

    upgradeDevTeam() {
      if (this.devSpeedLevel >= 3) {
        if (K.UI) K.UI.showToast('ZYRAC Engineering Team is already at Max Level 3 (1.75× Speed)!');
        return false;
      }
      const cost = this.devSpeedLevel === 1 ? 650 : 1200;
      const godFree = !!(K.Cheats && K.Cheats.godMode);
      if (!godFree && K.Player.cash < cost) {
        if (K.UI) K.UI.showToast(`Need ₹${cost} to upgrade ZYRAC Dev Workstations to Lv.${this.devSpeedLevel + 1}!`);
        return false;
      }
      if (!godFree) K.Player.cash -= cost;
      this.devSpeedLevel++;
      if (K.AudioFX) K.AudioFX.missionComplete();
      this.devs.forEach((d) => this.sayDev(d, `Upgraded to Lv.${this.devSpeedLevel} workstations! Shipping way faster!`, 3.4));
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast(`ZYRAC Dev Team upgraded to Lv.${this.devSpeedLevel}! Faster Website, Software & App builds!`);
      }
      this.redrawBigDisplay();
      this.syncStudioModalUI();
      return true;
    },

    showProjectOnBigDisplay(idx) {
      if (idx < 0 || idx >= this.shippedProjects.length) return;
      this.displaySlideIdx = idx;
      this.displayTimer = 0;
      this.redrawBigDisplay();
      if (K.AudioFX) K.AudioFX.cash();
      const p = this.shippedProjects[idx];
      if (K.UI) K.UI.showToast(`Big Studio Display showing: ${p.title} (${p.category})`);
      this.syncStudioModalUI();
    },

    cycleBigDisplay() {
      if (this.shippedProjects.length === 0) return;
      this.displaySlideIdx = (this.displaySlideIdx + 1) % this.shippedProjects.length;
      this.displayTimer = 0;
      this.redrawBigDisplay();
    },

    appendStudioChat(sender, text, roleClass) {
      const feed = document.getElementById('zm-chat-box');
      if (!feed) return;
      const item = document.createElement('div');
      item.className = `mfc-bubble mfc-bubble-${roleClass}`;
      item.innerHTML = `<span class="mfc-bubble-tag font-mono">${sender}</span><span>${String(text).replace(/</g, '&lt;')}</span>`;
      feed.appendChild(item);
      while (feed.children.length > 8) feed.removeChild(feed.firstChild);
      feed.scrollTop = feed.scrollHeight;
    },

    sendStudioChat(rawText) {
      const msg = String(rawText || '').trim();
      if (!msg) return;
      if (K.Player && K.Player.say) K.Player.say(msg, 3.8);
      this.appendStudioChat('FAIZ', msg, 'player');

      const low = msg.toLowerCase();
      let speakerDev = this.devs[0];
      let reply = '';
      if (low.includes('app') || low.includes('flutter') || low.includes('kabir') || low.includes('mobile')) {
        speakerDev = this.devs.find((d) => d.id === 'kabir') || speakerDev;
        reply = 'Flutter iOS & Android builds compile clean — zero lag, offline ready!';
      } else if (low.includes('backend') || low.includes('django') || low.includes('priya') || low.includes('api') || low.includes('server')) {
        speakerDev = this.devs.find((d) => d.id === 'priya') || speakerDev;
        reply = 'Django APIs, Supabase auth & database servers running at 99.9% uptime!';
      } else if (low.includes('ai') || low.includes('desktop') || low.includes('exe') || low.includes('aarav') || low.includes('software')) {
        speakerDev = this.devs.find((d) => d.id === 'aarav') || speakerDev;
        reply = 'Offline Windows .exe packaging & AI Lab student workflows are 100% live!';
      } else if (low.includes('display') || low.includes('screen') || low.includes('portfolio') || low.includes('wall')) {
        this.cycleBigDisplay();
        reply = `Switched the Big Studio Display! Showing all ${this.shippedProjects.length} shipped ZYRAC projects!`;
      } else if (low.includes('start') || low.includes('build') || low.includes('ship') || low.includes('accept')) {
        this.acceptWalkinProject();
        return;
      } else {
        speakerDev = this.devs[Math.floor(Math.random() * this.devs.length)] || speakerDev;
        reply = this.activeProject
          ? `Heads down coding ${this.activeProject.title} (${Math.round(this.activeProject.progress * 100)}%) — check the Big Display!`
          : 'All 4 ZYRAC developers are online! Accept a walk-in Website, Software, or App client anytime!';
      }

      if (speakerDev) this.sayDev(speakerDev, reply, 4.0);
      this.appendStudioChat(speakerDev ? speakerDev.name.toUpperCase() : 'ZYRAC TEAM', reply, 'doctor');
      if (K.AudioFX) K.AudioFX.cash();
    },

    applyCarLivery(idx, silent = false) {
      const liv = ZYRAC_LIVERIES[idx] || ZYRAC_LIVERIES[0];
      if (this.clientsServed < liv.reqClients) {
        if (!silent) K.UI.showToast(`Serve ${liv.reqClients} walk-in client(s) inside ZYRAC HQ to unlock ${liv.name}!`);
        return false;
      }
      this.activeLiveryIdx = idx;
      if (this.zyracCar) {
        this.zyracCar.color = liv.bodyHex;
        if (this.zyracCarBodyMat) this.zyracCarBodyMat.color.setHex(liv.bodyHex);
        if (this.zyracCarGlowMat) this.zyracCarGlowMat.color.setHex(liv.glowHex);
      }
      if (!silent) {
        K.AudioFX.cash();
        K.UI.saveGame();
        K.UI.showToast(`Applied ZYRAC GT Livery: ${liv.name}!`);
      }
      this.syncStudioModalUI();
      return true;
    },

    cycleCarLivery() {
      const unlocked = ZYRAC_LIVERIES.map((l, i) => ({ ...l, i })).filter((l) => this.clientsServed >= l.reqClients);
      if (unlocked.length <= 1) {
        K.UI.showToast('Accept & ship client projects inside ZYRAC HQ to unlock 4 exclusive GT liveries!');
        return;
      }
      const curPos = unlocked.findIndex((u) => u.i === this.activeLiveryIdx);
      const nxt = unlocked[(curPos + 1) % unlocked.length];
      this.applyCarLivery(nxt.i);
    },

    syncStudioModalUI() {
      const stEl = document.getElementById('zm-agency-stats');
      if (stEl) {
        const liv = ZYRAC_LIVERIES[this.activeLiveryIdx] || ZYRAC_LIVERIES[0];
        stEl.textContent = `Projects Built: ${this.shippedProjects.length} · Clients Shipped: ${this.clientsServed} · Team Lv.${this.devSpeedLevel} · ${liv.name}`;
      }

      ['desk', 'devs', 'portfolio', 'chat'].forEach((tb) => {
        const b = document.getElementById(`zm-tab-${tb}`);
        const p = document.getElementById(`zm-pane-${tb}`);
        if (b) b.classList.toggle('active', this.activeModalTab === tb);
        if (p) p.classList.toggle('d-none', this.activeModalTab !== tb);
      });

      // 1. Live Client & Active Sprint Desk Card
      const deskBox = document.getElementById('zm-live-client-box');
      const acceptBtn = document.getElementById('zm-accept-project');
      if (deskBox) {
        if (this.activeProject) {
          const ap = this.activeProject;
          const pct = Math.round(ap.progress * 100);
          deskBox.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="badge font-mono" style="background:${ap.accent};color:#09090B;font-size:0.60rem;">CODING · ${ap.category}</span>
              <span class="font-mono text-success fw-bold" style="font-size:0.70rem;">${pct}% · +₹${ap.payout}</span>
            </div>
            <div class="small fw-bold text-light">${ap.title}</div>
            <div class="font-mono text-secondary mb-2" style="font-size:0.62rem;">Client: ${ap.client} · Stack: ${ap.stack}</div>
            <div style="height:7px;border-radius:99px;background:rgba(255,255,255,0.12);overflow:hidden;">
              <div style="height:100%;width:${pct}%;background:${ap.accent};transition:width 0.14s linear;"></div>
            </div>`;
          if (acceptBtn) {
            acceptBtn.disabled = false;
            acceptBtn.innerHTML = `<i class="bi bi-lightning-charge-fill me-1"></i>Founder Code Boost (+26% Sprint Speed)`;
          }
        } else if (this.walkinClient && this.walkinClient.state !== 'leaving') {
          const wc = this.walkinClient;
          const col = CAT_COLORS[wc.category] || '#E85D04';
          deskBox.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="badge font-mono" style="background:${col};color:#09090B;font-size:0.60rem;">WALK-IN · ${wc.category}</span>
              <span class="font-mono text-warning fw-bold" style="font-size:0.72rem;">Payout +₹${wc.payout}</span>
            </div>
            <div class="small fw-bold text-light">${wc.projectTitle}</div>
            <div class="text-secondary" style="font-size:0.68rem;"><strong>${wc.name}:</strong> "${wc.brief}"</div>
            <div class="font-mono text-info mt-1" style="font-size:0.60rem;">Stack: ${wc.stack}</div>`;
          if (acceptBtn) {
            acceptBtn.disabled = false;
            acceptBtn.innerHTML = `<i class="bi bi-code-slash me-1"></i>Accept ${wc.category} &amp; Assign Dev Team (+₹${wc.payout})`;
          }
        } else {
          deskBox.innerHTML = `<div class="small text-secondary">Waiting for next Ahmedabad / Dubai client to walk through ZYRAC HQ doors...</div>`;
          if (acceptBtn) {
            acceptBtn.disabled = false;
            acceptBtn.innerHTML = `<i class="bi bi-person-plus me-1"></i>Call Next Walk-In Client`;
          }
        }
      }

      // 2. Live Developers Status List + Workstation Upgrade Button
      const devBox = document.getElementById('zm-devs-list');
      const upBtn = document.getElementById('zm-upgrade-devs');
      if (upBtn) {
        if (this.devSpeedLevel >= 3) {
          upBtn.disabled = true;
          upBtn.textContent = 'Workstations Maxed (Lv.3 · 1.75× Build Speed)';
        } else {
          const nextCost = this.devSpeedLevel === 1 ? 650 : 1200;
          upBtn.disabled = false;
          upBtn.textContent = `Upgrade All 4 Dev Workstations to Lv.${this.devSpeedLevel + 1} (₹${nextCost})`;
        }
      }
      if (devBox) {
        devBox.innerHTML = '';
        this.devs.forEach((d) => {
          const isLead = !!(this.activeProject && this.activeProject.leads.includes(d.id));
          const statusTxt = isLead
            ? `CODING ${this.activeProject.category}`
            : d.state === 'reviewing' ? 'CHECKING BIG DISPLAY' : d.state === 'coding' ? 'ON DUTY · READY' : 'WALKING OFFICE';
          const row = document.createElement('div');
          row.className = 'list-tile d-flex justify-content-between align-items-center py-2 px-2';
          if (isLead) row.style.borderColor = d.accent;
          row.innerHTML = `
            <div>
              <div class="small fw-bold text-light">${d.name} <span class="font-mono text-secondary" style="font-size:0.60rem;">· ${d.role}</span></div>
              <div class="font-mono" style="font-size:0.60rem;color:${d.accent};">${statusTxt}</div>
            </div>
            <span class="badge font-mono ${isLead ? 'bg-success' : 'bg-dark border border-secondary'}" style="font-size:0.58rem;">${d.specialty}</span>`;
          devBox.appendChild(row);
        });
      }

      // 3. Big Display Wall Portfolio List (Every Built Website, Software & App!)
      const portBox = document.getElementById('zm-portfolio-list');
      if (portBox) {
        portBox.innerHTML = '';
        this.shippedProjects.forEach((p, idx) => {
          const isShown = !this.activeProject && (this.displaySlideIdx % this.shippedProjects.length) === idx;
          const col = p.accent || CAT_COLORS[p.category] || '#E85D04';
          const row = document.createElement('div');
          row.className = 'list-tile d-flex justify-content-between align-items-center gap-2 py-2 px-2';
          if (isShown) row.style.borderColor = '#E85D04';
          row.innerHTML = `
            <div class="min-w-0">
              <div class="d-flex align-items-center gap-1 flex-wrap">
                <span class="badge font-mono" style="background:${col};color:#09090B;font-size:0.54rem;">${p.category}</span>
                <span class="small fw-semibold text-light">${p.title}</span>
              </div>
              <div class="font-mono text-secondary" style="font-size:0.60rem;">${p.client} · ${p.stack}</div>
            </div>
            <button type="button" class="btn btn-sm ${isShown ? 'zyrac-btn-orange' : 'btn-subtle'} font-mono flex-shrink-0 py-0 px-2" style="font-size:0.62rem;">
              ${isShown ? 'On Wall' : 'Show Wall'}
            </button>`;
          row.querySelector('button').addEventListener('click', () => this.showProjectOnBigDisplay(idx));
          portBox.appendChild(row);
        });
      }
    },

    useRooftopElevator() {
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      const goingUp = K.Player.position.y < 7.0;
      const destY = goingUp ? 14.48 : 0.18;
      K.Player.position.set(this.hqPos.x + 4.8, destY, this.hqPos.z + 3.6);
      K.Player.vel.set(0, 0, 0);
      K.Player.vy = 0;
      if (K.Player.rig) K.Player.rig.root.position.copy(K.Player.position);
      K.AudioFX.fountainChime();
      K.UI.showToast(goingUp
        ? 'Arrived on ZYRAC HQ Rooftop Helipad! Press E to fly ZYRAC Air-1 Chopper!'
        : 'Returned to ZYRAC Software Studio Ground Floor!');
    },

    isNearElevator(pos) {
      if (K.World && K.World.isDubai()) return false;
      const onGroundElev = pos.y < 3.0 && Math.hypot(pos.x - this.elevatorPos.x, pos.z - this.elevatorPos.z) < 3.2;
      const onRoofElev = pos.y > 12.0 && Math.hypot(pos.x - this.roofElevatorPos.x, pos.z - this.roofElevatorPos.z) < 3.5;
      return onGroundElev || onRoofElev;
    },

    isInsideStudio(pos) {
      if (!pos || (K.World && K.World.isDubai())) return false;
      return pos.y < 4.5 && pos.x > this.hqPos.x - 8.2 && pos.x < this.hqPos.x + 8.2 && pos.z > this.hqPos.z - 6.0 && pos.z < this.hqPos.z + 6.0;
    },

    isNearHQ(pos) {
      if (!pos || (K.World && K.World.isDubai())) return false;
      return this.isInsideStudio(pos) || Math.hypot(pos.x - (this.hqPos.x - 10), pos.z - this.hqPos.z) < 4.5;
    },

    // =====================================================================
    // 2. BILLBOARDS, GANTRY, KIOSKS, STREET BANNERS, BLIMP, YACHT & DRONES
    // =====================================================================
    makeBillboardPanel(w, h, doubleSided = true) {
      const grp = new THREE.Group();
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x111113, metalness: 0.82, roughness: 0.24 });
      const ledMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      this.ledBorders.push(ledMat);

      const box = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, h + 0.6, 0.45), frameMat);
      box.castShadow = true; grp.add(box);
      const topLed = new THREE.Mesh(new THREE.BoxGeometry(w + 0.72, 0.16, 0.52), ledMat);
      topLed.position.y = h / 2 + 0.32;
      const botLed = topLed.clone(); botLed.position.y = -h / 2 - 0.32;
      grp.add(topLed, botLed);

      const scrMat = new THREE.MeshBasicMaterial({ map: this.slideTextures[0] });
      this.screenMaterials.push(scrMat);
      const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), scrMat);
      front.position.z = 0.24; grp.add(front);
      if (doubleSided) {
        const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), scrMat);
        back.position.z = -0.24; back.rotation.y = Math.PI; grp.add(back);
      }
      return grp;
    },

    buildCityBillboards(scene) {
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.32 });
      const rooftops = [
        { x: 4, y: 14.0, z: -22, rotY: Math.PI + 0.35, w: 13.5, h: 5.0 },
        { x: 50, y: 16.0, z: -16, rotY: 0.15, w: 15.0, h: 5.4 },
        { x: 148, y: 14.0, z: 34, rotY: Math.PI / 2 - 0.12, w: 13.5, h: 5.0 },
        { x: -13, y: 12.0, z: 196, rotY: -Math.PI / 2, w: 14.5, h: 5.2 },
        { x: -16, y: 14.0, z: 48, rotY: Math.PI, w: 15.5, h: 5.6 }
      ];
      rooftops.forEach((rb) => {
        const g = new THREE.Group(); g.position.set(rb.x, rb.y, rb.z); g.rotation.y = rb.rotY;
        [-rb.w * 0.34, rb.w * 0.34].forEach((px) => {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.2, 8), steelMat);
          strut.position.set(px, 1.1, 0); g.add(strut);
        });
        const panel = this.makeBillboardPanel(rb.w, rb.h, true);
        panel.position.y = 2.0 + rb.h * 0.5; g.add(panel);
        scene.add(g);
      });

      const pylons = [
        { x: -226, z: 2, rotY: -Math.PI / 2 + 0.22, w: 14.0, h: 5.2, poleH: 7.5 },
        { x: -476, z: -4, rotY: Math.PI / 2 - 0.15, w: 14.0, h: 5.2, poleH: 7.5 },
        { x: 204, z: 204, rotY: Math.PI / 4, w: 14.0, h: 5.2, poleH: 7.5 }
      ];
      pylons.forEach((py) => {
        const g = new THREE.Group(); g.position.set(py.x, 0, py.z); g.rotation.y = py.rotY;
        const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 2.0), steelMat); base.position.y = 0.45; g.add(base);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, py.poleH, 12), steelMat); pole.position.y = py.poleH * 0.5; g.add(pole);
        const panel = this.makeBillboardPanel(py.w, py.h, true); panel.position.y = py.poleH + py.h * 0.48; g.add(panel);
        scene.add(g); K.Physics.addStaticCircle(py.x, py.z, 1.0);
      });
    },

    buildGandhiRoadGantry(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI / 2 - 0.08;
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
      [-8.4, 8.4].forEach((px) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.40, 9.2, 10), steelMat);
        leg.position.set(px, 4.6, 0); g.add(leg);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.55, 0.55), steelMat); beam.position.set(0, 7.6, 0); g.add(beam);
      const panel = this.makeBillboardPanel(14.5, 3.6, true); panel.position.set(0, 9.6, 0); g.add(panel);
      scene.add(g);
    },

    buildDigitalKiosks(scene) {
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.78, roughness: 0.28 });
      const spots = [
        { x: -22, z: -62, rotY: 0.4 }, { x: -232, z: 34, rotY: -Math.PI / 2 },
        { x: -448, z: 36, rotY: Math.PI / 2 }, { x: -28, z: 120, rotY: 0 },
        { x: 158, z: 22, rotY: -Math.PI / 2 }, { x: 184, z: 298, rotY: -Math.PI / 2 }
      ];
      spots.forEach((sp, idx) => {
        const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = sp.rotY;
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.28, 0.55), frameMat); base.position.y = 0.14; g.add(base);
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.75, 0.28), frameMat); body.position.y = 1.65; g.add(body);
        const scrMat = new THREE.MeshBasicMaterial({ map: createZyracKioskTexture(idx) });
        const f = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 2.52), scrMat); f.position.set(0, 1.68, 0.15); g.add(f);
        const b = f.clone(); b.position.z = -0.15; b.rotation.y = Math.PI; g.add(b);
        scene.add(g); K.Physics.addStaticCircle(sp.x, sp.z, 0.65);
      });
    },

    buildStreetBanners(scene) {
      const matMain = new THREE.MeshBasicMaterial({ map: createPoleBannerTexture(false), side: THREE.DoubleSide });
      const matLab = new THREE.MeshBasicMaterial({ map: createPoleBannerTexture(true), side: THREE.DoubleSide });
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.3 });
      const bannerSpots = [
        { x: -24, z: -42, rotY: 0.6 }, { x: -66, z: -2, rotY: 0.5 }, { x: -124, z: 62, rotY: 0.4 },
        { x: 162, z: -12, rotY: 0 }, { x: 162, z: 72, rotY: 0 }, { x: 52, z: 114, rotY: Math.PI / 2 },
        { x: -58, z: 164, rotY: 0 }, { x: -234, z: -26, rotY: 0 }, { x: -234, z: 76, rotY: 0 }, { x: -470, z: 54, rotY: 0 }
      ];
      bannerSpots.forEach((sp, idx) => {
        const g = new THREE.Group(); g.position.set(sp.x, 0, sp.z); g.rotation.y = sp.rotY;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, 6.4, 8), poleMat); pole.position.y = 3.2; g.add(pole);
        const armTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.06), poleMat); armTop.position.set(0.62, 5.75, 0);
        const armBot = armTop.clone(); armBot.position.set(0.62, 3.05, 0); g.add(armTop, armBot);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.65), idx % 2 === 0 ? matMain : matLab); flag.position.set(0.62, 4.4, 0); g.add(flag);
        scene.add(g);
      });
    },

    buildZyracAirship(scene) {
      const g = new THREE.Group();
      const hullMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.24, metalness: 0.68 });
      const finMat = new THREE.MeshStandardMaterial({ color: 0x1C1917, roughness: 0.32, metalness: 0.72 });
      const cyanMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      this.ledBorders.push(cyanMat);

      const body = new THREE.Mesh(new THREE.SphereGeometry(5.2, 24, 16), hullMat);
      body.scale.set(1.0, 0.88, 2.75); g.add(body);
      const eqRing = new THREE.Mesh(new THREE.TorusGeometry(5.25, 0.14, 8, 36), cyanMat);
      eqRing.scale.set(1.0, 2.65, 1.0); eqRing.rotation.x = Math.PI / 2; g.add(eqRing);
      const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 4.6), finMat); vFin.position.set(0, 0, -11.5);
      const hFin = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 4.6), finMat); hFin.position.set(0, 0, -11.5);
      const gondola = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 5.4), finMat); gondola.position.set(0, -5.0, 0.5);
      g.add(vFin, hFin, gondola);

      const props = [];
      [-1.8, 1.8].forEach((px) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.12), cyanMat);
        p.position.set(px, -4.8, -1.8); g.add(p); props.push(p);
      });
      const scrMat = new THREE.MeshBasicMaterial({ map: this.slideTextures[0] });
      this.screenMaterials.push(scrMat);
      const leftScreen = new THREE.Mesh(new THREE.PlaneGeometry(16.5, 5.6), scrMat);
      leftScreen.position.set(-5.32, 0, 0); leftScreen.rotation.y = -Math.PI / 2;
      const rightScreen = new THREE.Mesh(new THREE.PlaneGeometry(16.5, 5.6), scrMat);
      rightScreen.position.set(5.32, 0, 0); rightScreen.rotation.y = Math.PI / 2;
      g.add(leftScreen, rightScreen);
      const noseBeacon = K.Textures.createGlowSprite('#E85D04');
      noseBeacon.scale.set(6.5, 6.5, 1); noseBeacon.position.set(0, 0, 14.5); g.add(noseBeacon);

      g.position.set(-80, 48, -20);
      scene.add(g);
      this.airship = { group: g, props, angle: 0.4 };
    },

    buildZyracRiverYacht(scene) {
      const g = new THREE.Group();
      const hullMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.2, metalness: 0.72 });
      const cyanMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      this.ledBorders.push(cyanMat);
      [-1.4, 1.4].forEach((px) => {
        const pontoon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 9.5), hullMat);
        pontoon.position.set(px, 0.35, 0); g.add(pontoon);
      });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 8.6), hullMat); deck.position.y = 0.78;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.12, 8.7), cyanMat); trim.position.y = 0.82;
      const scrMat = new THREE.MeshBasicMaterial({ map: this.slideTextures[0] });
      this.screenMaterials.push(scrMat);
      const boardBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 7.6), hullMat); boardBack.position.y = 2.45;
      const sL = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.75), scrMat); sL.position.set(-0.18, 2.45, 0); sL.rotation.y = -Math.PI / 2;
      const sR = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.75), scrMat); sR.position.set(0.18, 2.45, 0); sR.rotation.y = Math.PI / 2;
      g.add(deck, trim, boardBack, sL, sR);
      g.position.set(-372, -1.9, 120);
      scene.add(g);
      this.riverYacht = { group: g, dir: -1, z: 120 };
    },

    buildDeliveryDrones(scene) {
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x111113, metalness: 0.78, roughness: 0.25 });
      const cyanMat = new THREE.MeshBasicMaterial({ color: 0xE85D04 });
      const pkgTex = K.Textures.makeCanvasTexture(128, 128, (ctx, W, H) => {
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
        drawZyracLogoMark(ctx, W / 2, H / 2, 110, 'light');
      });
      const pkgMat = new THREE.MeshBasicMaterial({ map: pkgTex });
      const routes = [
        { cx: -10, cz: -30, rx: 48, rz: 36, y: 12.5, spd: 0.42 },
        { cx: 274, cz: 312, rx: 68, rz: 68, y: 15.0, spd: -0.34 },
        { cx: -320, cz: 22, rx: 95, rz: 44, y: 16.0, spd: 0.30 }
      ];
      routes.forEach((rt, idx) => {
        const dg = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.9), darkMat);
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), pkgMat); box.position.y = -0.52;
        dg.add(body, box);
        const rotors = [];
        [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]].forEach(([rx, rz]) => {
          const r = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.08), cyanMat);
          r.position.set(rx, 0.16, rz); dg.add(r); rotors.push(r);
        });
        scene.add(dg);
        this.deliveryDrones.push({ group: dg, rotors, ...rt, phase: idx * 2.1 });
      });
    },

    spawnZyracEditionCar(scene, x, z) {
      const liv = ZYRAC_LIVERIES[this.activeLiveryIdx] || ZYRAC_LIVERIES[0];
      const vObj = K.Player.addVehicleSpec({
        type: 'Hypercar',
        label: 'ZYRAC Edition GT (by Faiz)',
        x, z,
        rotationY: -0.6,
        color: liv.bodyHex,
        maxSpeed: 46, accel: 39, mass: 1220,
        hullCircles: [{ x: 0, z: 1.45, r: 1.08 }, { x: 0, z: 0, r: 1.12 }, { x: 0, z: -1.45, r: 1.08 }],
        driverSeat: new THREE.Vector3(-0.46, 0.48, -0.05),
        catSeat: new THREE.Vector3(0.46, 0.56, 0.45),
        friendSeats: [new THREE.Vector3(0.46, 0.48, -0.05), new THREE.Vector3(0, 0.48, -0.85)]
      });

      vObj.mesh.traverse((ch) => {
        if (ch.isMesh && ch.material && ch.material.color && ch.material.color.getHex() === liv.bodyHex && !this.zyracCarBodyMat) {
          this.zyracCarBodyMat = ch.material;
        }
      });

      const sideBadge = K.Textures.createZyracBrandedBoard('ZYRAC · zyrac.in', 'SOFTWARE BY FAIZ', 1.68, 0.36);
      sideBadge.position.set(1.05, 0.46, 0.05); sideBadge.rotation.y = Math.PI / 2;
      const sideBadgeL = sideBadge.clone();
      sideBadgeL.position.set(-1.05, 0.46, 0.05); sideBadgeL.rotation.y = -Math.PI / 2;

      const hoodTex = K.Textures.makeCanvasTexture(128, 128, (ctx, W, H) => {
        drawZyracLogoMark(ctx, W / 2, H / 2, 118, 'card');
      }, 'zyrac_gt_hood_emblem');
      const hoodEmblem = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64), new THREE.MeshBasicMaterial({ map: hoodTex, transparent: true }));
      hoodEmblem.rotation.x = -Math.PI / 2;
      hoodEmblem.position.set(0, 0.84, 1.25);

      const glowMat = new THREE.MeshBasicMaterial({ color: liv.glowHex, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
      this.zyracCarGlowMat = glowMat;
      const underGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.4), glowMat);
      underGlow.rotation.x = -Math.PI / 2; underGlow.position.y = 0.14;

      vObj.mesh.add(sideBadge, sideBadgeL, hoodEmblem, underGlow);
      this.zyracCar = vObj;
    },

    summonZyracCar() {
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      const yaw = K.Player.rotationY;
      const sx = K.Player.position.x + Math.sin(yaw) * 4.8;
      const sz = K.Player.position.z + Math.cos(yaw) * 4.8;
      const tmp = { x: sx, z: sz };
      K.Physics.resolveCircleWorld(tmp, 1.6, null, K.Player.position.y);
      const gi = K.Riverfront ? K.Riverfront.getGroundInfo(tmp.x, tmp.z, K.Player.position.y) : { y: 0.125 };
      const activeCity = K.World ? K.World.activeCity : 'ahmedabad';
      const activeRoot = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : this.scene;
      if (!this.zyracCar) {
        this.spawnZyracEditionCar(activeRoot, tmp.x, tmp.z);
      } else {
        if (this.zyracCar.mesh && activeRoot && this.zyracCar.mesh.parent !== activeRoot) {
          activeRoot.add(this.zyracCar.mesh);
        }
        this.zyracCar.city = activeCity;
        this.zyracCar.position.set(tmp.x, gi.y, tmp.z);
        this.zyracCar.vel.set(0, 0, 0);
        this.zyracCar.vy = 0;
        this.zyracCar.rotationY = yaw;
        if (K.Physics && K.Physics.repairVehicle) K.Physics.repairVehicle(this.zyracCar);
        else this.zyracCar.flatTires = false;
        if (this.zyracCar.mesh) {
          this.zyracCar.mesh.position.set(tmp.x, gi.y, tmp.z);
          this.zyracCar.mesh.rotation.set(0, yaw, 0, 'YXZ');
        }
      }
      K.UI.showToast('Summoned ZYRAC Edition GT (by Faiz)! Press E / RIDE to drive!');
    },

    cycleBillboardSlide() {
      this.slideIndex = (this.slideIndex + 1) % this.slideTextures.length;
      const tex = this.slideTextures[this.slideIndex];
      for (let i = 0; i < this.screenMaterials.length; i++) {
        this.screenMaterials[i].map = tex;
        this.screenMaterials[i].needsUpdate = true;
      }
      this.slideTimer = 0;
    },

    update(dt, t) {
      if (this.sprintCooldown > 0) this.sprintCooldown = Math.max(0, this.sprintCooldown - dt);

      // 1. Automatic Sliding Glass Doors
      const doorWorldX = this.hqPos.x - 7.9, doorWorldZ = this.hqPos.z;
      const playerNearDoor = K.Player.position.y < 3.5 && Math.hypot(K.Player.position.x - doorWorldX, K.Player.position.z - doorWorldZ) < 4.8;
      const clientNearDoor = this.walkinClient && Math.hypot(this.walkinClient.pos.x - doorWorldX, this.walkinClient.pos.z - doorWorldZ) < 4.5;
      const tgtOpen = (playerNearDoor || clientNearDoor) ? 1 : 0;
      this.doorOpenAmt += (tgtOpen - this.doorOpenAmt) * Math.min(1, dt * 8);
      if (this.doorLeft && this.doorRight) {
        this.doorLeft.position.z = -1.10 - this.doorOpenAmt * 1.85;
        this.doorRight.position.z = 1.10 + this.doorOpenAmt * 1.85;
      }

      // 2. Blinking 42U Server Rack LEDs
      for (let i = 0; i < this.serverLeds.length; i++) {
        const sl = this.serverLeds[i];
        const on = Math.sin(t * (this.activeProject ? 9.5 : 3.5) + sl.phase) > -0.2;
        sl.mat.color.setHex(on ? sl.col : 0x18181B);
      }

      // 3. Active Engineering Sprint Progress + Live Big Display Redraw!
      if (this.activeProject) {
        const ap = this.activeProject;
        ap.progress = Math.min(1.0, ap.progress + dt / Math.max(3.5, ap.buildSec));
        const pctStep = Math.floor(ap.progress * 20);
        if (pctStep !== this._lastDisplayDrawTick) {
          this._lastDisplayDrawTick = pctStep;
          this.redrawBigDisplay();
        }
        // Periodic developer comic updates at 33% and 68%!
        if (ap.progress >= 0.33 && ap.lastMilestone < 1) {
          ap.lastMilestone = 1;
          const d = this.devs.find((x) => x.id === ap.leads[0]);
          if (d && this.isNearHQ(K.Player.position)) this.sayDev(d, d.workLines[1], 3.4);
        } else if (ap.progress >= 0.68 && ap.lastMilestone < 2) {
          ap.lastMilestone = 2;
          const d = this.devs.find((x) => x.id === ap.leads[1]) || this.devs[0];
          if (d && this.isNearHQ(K.Player.position)) this.sayDev(d, d.workLines[2], 3.4);
        }
        if (ap.progress >= 1.0) {
          this.finishActiveProject();
        }
      } else {
        // Cycle through ALL built projects on the Big Display every 5.2 seconds!
        this.displayTimer += dt;
        if (this.displayTimer >= 5.2) {
          this.cycleBigDisplay();
        }
      }

      // 4. Live 4-Developer Studio Animation & Behavior Loop!
      const playerNearHQ = Math.hypot(K.Player.position.x - this.hqPos.x, K.Player.position.z - this.hqPos.z) < 42;
      for (let i = 0; i < this.devs.length; i++) {
        const d = this.devs[i];
        if (d.speechTimer > 0) {
          d.speechTimer -= dt;
          if (d.speechTimer <= 0 && d.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(d.speechSprite); else d.rig.root.remove(d.speechSprite);
            d.speechSprite = null;
          }
        }
        if (!playerNearHQ) continue;

        const isActiveLead = !!(this.activeProject && this.activeProject.leads.includes(d.id));
        if (d.state === 'coding') {
          d.typePhase += dt * (isActiveLead ? 12.5 : 6.2);
          const lTap = Math.sin(d.typePhase) * 0.14;
          const rTap = Math.cos(d.typePhase * 1.15) * 0.14;
          d.rig.leftArm.shoulder.rotation.set(-0.95 + lTap * 0.5, 0, 0.14);
          d.rig.leftArm.elbow.rotation.set(-0.68 + lTap, 0, 0);
          d.rig.rightArm.shoulder.rotation.set(-0.95 + rTap * 0.5, 0, -0.14);
          d.rig.rightArm.elbow.rotation.set(-0.68 + rTap, 0, 0);
          d.rig.headGrp.rotation.y = Math.sin(t * 0.9 + i * 1.7) * 0.24;
          d.rig.headGrp.rotation.x = 0.12 + Math.sin(t * 2.1 + i) * 0.04;

          d.stateTimer -= dt;
          if (!isActiveLead && d.stateTimer <= 0) {
            // Stand up briefly to check the Big Display Wall or Server Rack!
            d.state = 'walking_to_review';
            d.rig.setSeated(false);
            d.target.set(this.hqPos.x + 4.4, 0.18, this.hqPos.z - 0.5 + (i % 2 === 0 ? -1.4 : 0.8));
          }
        } else if (d.state === 'walking_to_review' || d.state === 'walking_back') {
          const dx = d.target.x - d.pos.x, dz = d.target.z - d.pos.z, dist = Math.hypot(dx, dz);
          if (dist > 0.28) {
            const spd = 1.85;
            d.pos.x += (dx / dist) * spd * dt;
            d.pos.z += (dz / dist) * spd * dt;
            d.rig.root.position.set(d.pos.x, 0.18, d.pos.z);
            d.rig.root.rotation.y = Math.atan2(dx, dz);
            d.walkCycle += dt * 5.4;
            if (K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(d.rig, d.walkCycle, spd, t + i, { blend: 1 });
          } else if (d.state === 'walking_to_review') {
            d.state = 'reviewing';
            d.stateTimer = 4.2;
            d.rig.root.rotation.y = Math.PI / 2; // Face Big Display Wall!
            if (K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(d.rig, 0, 0, t, { blend: 0 });
            if (this.isInsideStudio(K.Player.position) && !d.speechSprite) {
              this.sayDev(d, d.idleLines[Math.floor(Math.random() * d.idleLines.length)], 3.4);
            }
          } else {
            d.state = 'coding';
            d.stateTimer = 14 + Math.random() * 12;
            d.pos.copy(d.seatPos);
            d.rig.root.position.copy(d.seatPos);
            d.rig.root.rotation.y = d.seatYaw;
            d.rig.setSeated(true);
          }
        } else if (d.state === 'reviewing') {
          d.stateTimer -= dt;
          if (d.stateTimer <= 0) {
            d.state = 'walking_back';
            d.target.copy(d.seatPos);
          }
        }
      }

      // 5. Walk-In Client AI Loop (Enter -> Brief -> Watch Big Display on Sofa -> Celebrate & Leave!)
      if (!this.walkinClient) {
        this.walkinRespawnTimer -= dt;
        if (this.walkinRespawnTimer <= 0) this.spawnWalkinClient();
      } else {
        const wc = this.walkinClient;
        if (wc.speechTimer > 0 && wc.state !== 'waiting') {
          wc.speechTimer -= dt;
          if (wc.speechTimer <= 0 && wc.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(wc.speechSprite); else wc.rig.root.remove(wc.speechSprite);
            wc.speechSprite = null;
          }
        }
        const dx = wc.target.x - wc.pos.x, dz = wc.target.z - wc.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          const spd = 2.15;
          wc.pos.x += (dx / dist) * spd * dt;
          wc.pos.z += (dz / dist) * spd * dt;
          wc.rig.root.position.set(wc.pos.x, this.isInsideStudio(wc.pos) ? 0.18 : 0.14, wc.pos.z);
          wc.rig.root.rotation.y = Math.atan2(dx, dz);
          wc.walkCycle += dt * 5.8;
          if (K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(wc.rig, wc.walkCycle, spd, t, { blend: 1 });
        } else {
          if (wc.state === 'entering') {
            wc.state = 'waiting';
            wc.rig.root.rotation.y = Math.PI / 2;
            if (K.Characters.applyRealisticGait) K.Characters.applyRealisticGait(wc.rig, 0, 0, t, { blend: 0 });
          } else if (wc.state === 'to_sofa') {
            wc.state = 'seated_wait';
            wc.rig.root.position.set(this.hqPos.x - 3.6, 0.22, this.hqPos.z + 4.25);
            wc.rig.root.rotation.y = Math.PI * 0.72; // Facing Big Display Wall!
            wc.rig.setSeated(true);
          } else if (wc.state === 'leaving') {
            if (K.Perf) K.Perf.disposeObject(wc.rig.root); else this.scene.remove(wc.rig.root);
            this.walkinClient = null;
            this.walkinRespawnTimer = 3.5;
            this.syncStudioModalUI();
          }
        }
      }

      // Live refresh #zyracModal while open during an active build!
      const zmEl = document.getElementById('zyracModal');
      if (zmEl && zmEl.classList.contains('show') && this.activeProject && Math.floor(t * 4) !== this._lastModalTick) {
        this._lastModalTick = Math.floor(t * 4);
        this.syncStudioModalUI();
      }

      // 6. Helipad Lights, Rooftop Emblem, Airship, River Yacht, Delivery Drones & Billboards
      const pulseHeli = Math.sin(t * 5.0) > 0 ? 0xE85D04 : 0x5C2202;
      for (let i = 0; i < this.helipadLights.length; i++) this.helipadLights[i].color.setHex(pulseHeli);

      if (this.rotEmblem) {
        this.rotEmblem.rotation.y = t * 0.85;
        this.rotEmblem.position.y = 18.2 + Math.sin(t * 2.2) * 0.25;
      }
      if (this.holoRing) {
        this.holoRing.rotation.z = -t * 0.7;
        this.holoRing.rotation.y = t * 0.45;
      }
      if (this.hqRing) {
        this.hqRing.scale.setScalar(1 + Math.sin(t * 3.5) * 0.08);
      }

      if (this.airship) {
        this.airship.angle += dt * 0.068;
        const a = this.airship.angle;
        const nx = -40 + Math.cos(a) * 295;
        const nz = 80 + Math.sin(a) * 190;
        const ny = 52 + Math.sin(t * 0.7) * 2.2;
        const dx = nx - this.airship.group.position.x, dz = nz - this.airship.group.position.z;
        this.airship.group.position.set(nx, ny, nz);
        this.airship.group.rotation.y = Math.atan2(dx, dz);
        this.airship.props.forEach((p) => { p.rotation.z += dt * 26; });
      }

      if (this.riverYacht) {
        const ry = this.riverYacht;
        ry.z += ry.dir * 5.8 * dt;
        if (ry.z < -155) ry.dir = 1;
        if (ry.z > 195) ry.dir = -1;
        const waveY = K.Flood ? K.Flood.getWaveHeight(-372, ry.z) : -1.9;
        ry.group.position.set(-372, waveY - 0.12, ry.z);
        ry.group.rotation.y = ry.dir > 0 ? 0 : Math.PI;
        ry.group.rotation.z = Math.sin(t * 1.9) * 0.04;
      }

      for (let i = 0; i < this.deliveryDrones.length; i++) {
        const dr = this.deliveryDrones[i];
        const a = t * dr.spd + dr.phase;
        const nx = dr.cx + Math.cos(a) * dr.rx, nz = dr.cz + Math.sin(a) * dr.rz;
        const dx = nx - dr.group.position.x, dz = nz - dr.group.position.z;
        dr.group.position.set(nx, dr.y + Math.sin(t * 3 + i) * 0.45, nz);
        dr.group.rotation.y = Math.atan2(dx, dz);
        dr.rotors.forEach((r) => { r.rotation.y += dt * 38; });
      }

      this.slideTimer += dt;
      if (this.slideTimer >= 5.5) this.cycleBillboardSlide();

      const accentHex = ZYRAC_SLIDES[this.slideIndex].accent;
      for (let i = 0; i < this.ledBorders.length; i++) this.ledBorders[i].color.setHex(accentHex);
    },

    getLiveries() {
      return ZYRAC_LIVERIES;
    }
  };

  K.Zyrac = Zyrac;
})(window.KALUPUR);
