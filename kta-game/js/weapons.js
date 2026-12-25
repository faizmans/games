window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const WEAPON_ORDER = ['pistol', 'deagle', 'shotgun', 'smg', 'm4a1', 'ak47', 'lmg', 'sniper'];

  const WEAPON_CATALOG = {
    pistol: {
      id: 'pistol',
      name: '9mm Service Pistol',
      shortName: 'PISTOL',
      key: '3',
      auto: false,
      damage: 34,
      pellets: 1,
      muzzleVel: 96,
      drag: 0.14,
      gravity: 9.81,
      falloffStart: 26,
      falloffEnd: 74,
      minDmgMult: 0.55,
      fireRate: 0.23,
      spread: 0.016,
      bloomAdd: 0.012,
      maxBloom: 0.062,
      magSize: 12,
      startReserve: 60,
      maxReserve: 120,
      reloadSec: 1.10,
      recoilKick: 0.20,
      shake: 0.13,
      vehDmg: 7,
      knockback: 7.4,
      range: 76,
      carrySpeedMult: 1.00,
      tracerCol: 0xFEF08A,
      accent: '#F59E0B'
    },
    deagle: {
      id: 'deagle',
      name: 'Desert Eagle .50 AE',
      shortName: 'DEAGLE',
      key: '4',
      auto: false,
      damage: 68,
      pellets: 1,
      muzzleVel: 130,
      drag: 0.11,
      gravity: 9.81,
      falloffStart: 34,
      falloffEnd: 92,
      minDmgMult: 0.62,
      fireRate: 0.42,
      spread: 0.014,
      bloomAdd: 0.028,
      maxBloom: 0.095,
      magSize: 7,
      startReserve: 35,
      maxReserve: 70,
      reloadSec: 1.35,
      recoilKick: 0.38,
      shake: 0.28,
      vehDmg: 17,
      knockback: 13.5,
      range: 96,
      carrySpeedMult: 0.98,
      tracerCol: 0xFDE047,
      accent: '#E29B47'
    },
    shotgun: {
      id: 'shotgun',
      name: '12G Pump Shotgun',
      shortName: 'SHOTGUN',
      key: '5',
      auto: false,
      damage: 24,
      pellets: 6,
      muzzleVel: 78,
      drag: 0.38,
      gravity: 9.81,
      falloffStart: 14,
      falloffEnd: 40,
      minDmgMult: 0.28,
      fireRate: 0.76,
      spread: 0.110,
      bloomAdd: 0.032,
      maxBloom: 0.155,
      magSize: 6,
      startReserve: 30,
      maxReserve: 60,
      reloadSec: 1.65,
      recoilKick: 0.44,
      shake: 0.34,
      vehDmg: 18,
      knockback: 15.0,
      range: 44,
      carrySpeedMult: 0.96,
      tracerCol: 0xFDBA74,
      accent: '#E85D04'
    },
    smg: {
      id: 'smg',
      name: 'MP5 Compact SMG',
      shortName: 'MP5 SMG',
      key: '6',
      auto: true,
      damage: 23,
      pellets: 1,
      muzzleVel: 92,
      drag: 0.18,
      gravity: 9.81,
      falloffStart: 22,
      falloffEnd: 64,
      minDmgMult: 0.48,
      fireRate: 0.092,
      spread: 0.034,
      bloomAdd: 0.010,
      maxBloom: 0.100,
      magSize: 30,
      startReserve: 120,
      maxReserve: 240,
      reloadSec: 1.30,
      recoilKick: 0.13,
      shake: 0.10,
      vehDmg: 6,
      knockback: 5.8,
      range: 68,
      carrySpeedMult: 0.97,
      tracerCol: 0x7DD3FC,
      accent: '#38BDF8'
    },
    m4a1: {
      id: 'm4a1',
      name: 'M4A1 Tactical Carbine',
      shortName: 'M4A1',
      key: '7',
      auto: true,
      damage: 35,
      pellets: 1,
      muzzleVel: 134,
      drag: 0.08,
      gravity: 9.81,
      falloffStart: 48,
      falloffEnd: 112,
      minDmgMult: 0.65,
      fireRate: 0.104,
      spread: 0.017,
      bloomAdd: 0.009,
      maxBloom: 0.075,
      magSize: 30,
      startReserve: 120,
      maxReserve: 240,
      reloadSec: 1.40,
      recoilKick: 0.18,
      shake: 0.14,
      vehDmg: 11,
      knockback: 8.6,
      range: 115,
      carrySpeedMult: 0.94,
      tracerCol: 0xBAE6FD,
      accent: '#0A84FF'
    },
    ak47: {
      id: 'ak47',
      name: 'AK-47 Assault Rifle',
      shortName: 'AK-47',
      key: '8',
      auto: true,
      damage: 42,
      pellets: 1,
      muzzleVel: 120,
      drag: 0.10,
      gravity: 9.81,
      falloffStart: 44,
      falloffEnd: 104,
      minDmgMult: 0.62,
      fireRate: 0.126,
      spread: 0.024,
      bloomAdd: 0.013,
      maxBloom: 0.098,
      magSize: 30,
      startReserve: 120,
      maxReserve: 240,
      reloadSec: 1.55,
      recoilKick: 0.25,
      shake: 0.19,
      vehDmg: 14,
      knockback: 10.2,
      range: 108,
      carrySpeedMult: 0.93,
      tracerCol: 0xFDE047,
      accent: '#EF4444'
    },
    lmg: {
      id: 'lmg',
      name: 'M249 SAW LMG',
      shortName: 'M249 LMG',
      key: '-',
      auto: true,
      damage: 33,
      pellets: 1,
      muzzleVel: 126,
      drag: 0.10,
      gravity: 9.81,
      falloffStart: 42,
      falloffEnd: 106,
      minDmgMult: 0.60,
      fireRate: 0.086,
      spread: 0.036,
      bloomAdd: 0.011,
      maxBloom: 0.125,
      magSize: 60,
      startReserve: 180,
      maxReserve: 300,
      reloadSec: 2.35,
      recoilKick: 0.20,
      shake: 0.16,
      vehDmg: 13,
      knockback: 8.8,
      range: 110,
      carrySpeedMult: 0.86,
      tracerCol: 0xFDBA74,
      accent: '#30D158'
    },
    sniper: {
      id: 'sniper',
      name: 'M24 Bolt Sniper',
      shortName: 'SNIPER',
      key: '=',
      auto: false,
      damage: 105,
      pellets: 1,
      muzzleVel: 196,
      drag: 0.04,
      gravity: 9.81,
      falloffStart: 120,
      falloffEnd: 200,
      minDmgMult: 0.82,
      fireRate: 1.02,
      spread: 0.002,
      bloomAdd: 0.014,
      maxBloom: 0.028,
      magSize: 5,
      startReserve: 25,
      maxReserve: 50,
      reloadSec: 1.85,
      recoilKick: 0.44,
      shake: 0.30,
      vehDmg: 28,
      knockback: 18.0,
      range: 185,
      carrySpeedMult: 0.92,
      tracerCol: 0xFFFFFF,
      accent: '#A855F7'
    }
  };

  // 30 Curated Weapon Pickups Spread Across EVERY District of Ahmedabad (22) & Dubai (8)!
  const PICKUP_SPOTS = {
    ahmedabad: [
      { weaponId: 'pistol',  x: -14.5, z: -50.5, area: 'Kalupur Tower Chowk' },
      { weaponId: 'deagle',  x: 6.2,   z: -40.5, area: 'FM / MF Hospital Side Lane' },
      { weaponId: 'shotgun', x: -24.0, z: -45.5, area: 'Kalupur Market Lane' },
      { weaponId: 'smg',     x: -55.5, z: -84.0, area: 'Sameer Trading Alley' },
      { weaponId: 'pistol',  x: 32.0,  z: -32.5, area: 'ZYRAC HQ Courtyard' },
      { weaponId: 'm4a1',    x: 142.0, z: -96.0, area: 'Kalupur Darwaza Gate' },
      { weaponId: 'm4a1',    x: 152.0, z: -144.0, area: 'SVPI Airport Gate' },
      { weaponId: 'smg',     x: -104,  z: 68,    area: 'Tankshal City Market' },
      { weaponId: 'deagle',  x: -138,  z: -56,   area: 'Swaminarayan Mandir Gate' },
      { weaponId: 'shotgun', x: -40,   z: 168,   area: 'Manek Chowk Night Plaza' },
      { weaponId: 'm4a1',    x: 62,    z: 124,   area: 'Panchkuva Darwaza' },
      { weaponId: 'smg',     x: 140,   z: 102,   area: 'Sindhi Market' },
      { weaponId: 'ak47',    x: 182,   z: 48,    area: 'Ahmedabad Jn Forecourt' },
      { weaponId: 'lmg',     x: 174,   z: 164,   area: 'Jhulta Minara Courtyard' },
      { weaponId: 'shotgun', x: -60,   z: -144,  area: 'Chokha & Shak Market' },
      { weaponId: 'deagle',  x: -166,  z: -110,  area: 'Civil Hospital Outpost' },
      { weaponId: 'ak47',    x: -248,  z: 34,    area: 'Sabarmati Riverfront East' },
      { weaponId: 'm4a1',    x: -464,  z: 24,    area: 'Riverfront Flower Park West' },
      { weaponId: 'ak47',    x: 174,   z: 304,   area: 'Kankaria Lakefront' },
      { weaponId: 'lmg',     x: 376,   z: 278,   area: 'Kankaria Go-Karting Arena' },
      { weaponId: 'sniper',  x: 41.0,  z: -38.0, y: 14.48, area: 'ZYRAC HQ Rooftop' },
      { weaponId: 'sniper',  x: -350,  z: 22.0,  y: 5.55,  area: 'Atal Bridge Center' }
    ],
    dubai: [
      { weaponId: 'pistol',  x: 256,   z: -242, area: 'DXB Terminal 3' },
      { weaponId: 'deagle',  x: 242,   z: -40,  area: 'Deira Gold Souk' },
      { weaponId: 'deagle',  x: 125,   z: -326, area: 'Dubai Frame Plaza' },
      { weaponId: 'shotgun', x: -14,   z: -124, area: 'Museum of the Future' },
      { weaponId: 'smg',     x: -108,  z: 172,  area: 'Dubai Marina Walk' },
      { weaponId: 'm4a1',    x: 48,    z: 8,    area: 'Burj Khalifa Plaza' },
      { weaponId: 'm4a1',    x: -264,  z: -176, area: 'Burj Al Arab Island' },
      { weaponId: 'ak47',    x: -18,   z: 48,   area: 'ZYRAC Global Dubai Hub' },
      { weaponId: 'lmg',     x: 405,   z: 226,  area: 'Al Qudra Safari Camp' },
      { weaponId: 'sniper',  x: -380,  z: -10,  area: 'Atlantis Palm Arch' }
    ]
  };

  function buildGunGeometryGroup(weaponId) {
    const g = new THREE.Group();
    const gunMetal = K.Perf ? K.Perf.getMat('gunMetal', () => new THREE.MeshStandardMaterial({ color: 0x1F242D, metalness: 0.78, roughness: 0.28 })) : new THREE.MeshStandardMaterial({ color: 0x1F242D, metalness: 0.78, roughness: 0.28 });
    const chromeMetal = K.Perf ? K.Perf.getMat('gunChrome', () => new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.90, roughness: 0.18 })) : new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.90, roughness: 0.18 });
    const darkGrip = K.Perf ? K.Perf.getMat('gunGrip', () => new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.85 })) : new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.85 });
    const woodMat = K.Perf ? K.Perf.getMat('gunWood', () => new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.65 })) : new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.65 });
    const oliveMat = K.Perf ? K.Perf.getMat('gunOlive', () => new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.62 })) : new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.62 });
    const orangeMat = K.Perf ? K.Perf.getMat('gunAccent', () => new THREE.MeshBasicMaterial({ color: 0xE85D04 })) : new THREE.MeshBasicMaterial({ color: 0xE85D04 });

    let muzzleZ = 0.36;
    if (weaponId === 'pistol') {
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.065, 0.28), gunMetal);
      slide.position.set(0, 0.03, 0.08);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.13, 0.065), darkGrip);
      grip.position.set(0, -0.05, -0.01); grip.rotation.x = 0.22;
      const sight = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.025), orangeMat);
      sight.position.set(0, 0.068, 0.20);
      g.add(slide, grip, sight);
      muzzleZ = 0.24;
    } else if (weaponId === 'deagle') {
      // Heavy Chrome-Finish .50 AE Desert Eagle
      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.085, 0.36), chromeMetal);
      slide.position.set(0, 0.035, 0.12);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.022, 0.26), darkGrip);
      rail.position.set(0, 0.082, 0.15);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.145, 0.075), darkGrip);
      grip.position.set(0, -0.055, -0.01); grip.rotation.x = 0.24;
      g.add(slide, rail, grip);
      muzzleZ = 0.32;
    } else if (weaponId === 'shotgun') {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.66, 8), gunMetal);
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.04, 0.26);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 8), darkGrip);
      tube.rotation.x = Math.PI / 2; tube.position.set(0, 0.005, 0.20);
      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.20), woodMat);
      pump.position.set(0, 0.005, 0.25);
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.28), woodMat);
      stock.position.set(0, -0.01, -0.14); stock.rotation.x = 0.12;
      g.add(barrel, tube, pump, stock);
      muzzleZ = 0.62;
    } else if (weaponId === 'smg') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.095, 0.34), gunMetal);
      body.position.set(0, 0.02, 0.09);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 8), darkGrip);
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.03, 0.32);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.20, 0.045), darkGrip);
      mag.position.set(0, -0.10, 0.14); mag.rotation.x = -0.14;
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.12, 0.055), darkGrip);
      grip.position.set(0, -0.06, -0.02); grip.rotation.x = 0.2;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.018, 0.16), orangeMat);
      stripe.position.set(0, 0.05, 0.12);
      g.add(body, barrel, mag, grip, stripe);
      muzzleZ = 0.42;
    } else if (weaponId === 'm4a1') {
      // Tactical M4A1 Carbine with Quad-Rail Handguard, Reflex Sight & Collapsible Stock
      const rec = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.092, 0.34), darkGrip);
      rec.position.set(0, 0.02, 0.08);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.065, 0.26), gunMetal);
      rail.position.set(0, 0.028, 0.34);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.24, 8), gunMetal);
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.032, 0.54);
      const reflex = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.052, 0.09), darkGrip);
      reflex.position.set(0, 0.092, 0.10);
      const dot = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.014), orangeMat);
      dot.position.set(0, 0.095, 0.145);
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.11, 0.24), darkGrip);
      stock.position.set(0, 0.005, -0.18);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.18, 0.056), gunMetal);
      mag.position.set(0, -0.09, 0.16); mag.rotation.x = -0.16;
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.05), darkGrip);
      grip.position.set(0, -0.06, -0.02); grip.rotation.x = 0.22;
      g.add(rec, rail, barrel, reflex, dot, stock, mag, grip);
      muzzleZ = 0.68;
    } else if (weaponId === 'ak47') {
      const rec = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.34), gunMetal);
      rec.position.set(0, 0.02, 0.08);
      const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.068, 0.22), woodMat);
      handguard.position.set(0, 0.025, 0.32);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.28, 8), gunMetal);
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.035, 0.50);
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.26), woodMat);
      stock.position.set(0, -0.01, -0.16); stock.rotation.x = 0.14;
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.21, 0.06), darkGrip);
      mag.position.set(0, -0.10, 0.18); mag.rotation.x = -0.32;
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.05), woodMat);
      grip.position.set(0, -0.06, -0.02); grip.rotation.x = 0.22;
      g.add(rec, handguard, barrel, stock, mag, grip);
      muzzleZ = 0.66;
    } else if (weaponId === 'lmg') {
      // Heavy Belt-Fed M249 SAW Light Machine Gun with Box Ammo Drum!
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.115, 0.44), gunMetal);
      body.position.set(0, 0.025, 0.12);
      const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.075, 0.28), darkGrip);
      shroud.position.set(0, 0.032, 0.44);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.28, 8), gunMetal);
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.036, 0.64);
      const boxMag = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.14), oliveMat);
      boxMag.position.set(0, -0.09, 0.18);
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.12, 0.26), darkGrip);
      stock.position.set(0, 0.0, -0.20);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.055), darkGrip);
      grip.position.set(0, -0.065, -0.04); grip.rotation.x = 0.20;
      g.add(body, shroud, barrel, boxMag, stock, grip);
      muzzleZ = 0.80;
    } else {
      // M24 Bolt Sniper Rifle
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.085, 0.44), darkGrip);
      body.position.set(0, 0.02, 0.06);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.56, 8), gunMetal);
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.035, 0.52);
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.26, 10), gunMetal);
      scope.rotation.x = Math.PI / 2; scope.position.set(0, 0.10, 0.12);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.015, 10), orangeMat);
      lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.10, 0.255);
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.11, 0.28), darkGrip);
      stock.position.set(0, -0.005, -0.22);
      g.add(body, barrel, scope, lens, stock);
      muzzleZ = 0.82;
    }

    const flashMat = new THREE.MeshBasicMaterial({ color: 0xFEF08A, transparent: true, opacity: 0.95 });
    const flash = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), flashMat);
    flash.position.set(0, 0.035, muzzleZ);
    flash.visible = false;
    g.add(flash);
    g.userData = { muzzleZ, flash };
    return g;
  }

  function makePickupLabel(text, accent) {
    const tex = K.Textures.makeCanvasTexture(224, 52, (ctx, W, H) => {
      ctx.fillStyle = 'rgba(17, 17, 19, 0.92)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(6, 6, W - 12, H - 12, 10);
      else ctx.rect(6, 6, W - 12, H - 12);
      ctx.fill();
      ctx.strokeStyle = accent || '#E85D04';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 21px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, W / 2, H / 2 + 1);
    }, `wp_lbl_${text}`);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(1.55, 0.36, 1);
    return sp;
  }

  function segmentAABB(p0, p1, b) {
    const maxY = b.maxY !== undefined ? b.maxY : 13.4;
    const minY = -2.0;
    const dx = p1.x - p0.x, dy = p1.y - p0.y, dz = p1.z - p0.z;
    let tmin = 0, tmax = 1;
    const axes = [
      [p0.x, dx, b.minX, b.maxX],
      [p0.y, dy, minY, maxY],
      [p0.z, dz, b.minZ, b.maxZ]
    ];
    for (let i = 0; i < 3; i++) {
      const [o, d, lo, hi] = axes[i];
      if (Math.abs(d) < 1e-6) {
        if (o < lo || o > hi) return null;
      } else {
        let t1 = (lo - o) / d;
        let t2 = (hi - o) / d;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) return null;
      }
    }
    return tmin;
  }

  function segmentCircleXZ(p0, p1, cx, cz, r) {
    const dx = p1.x - p0.x, dz = p1.z - p0.z;
    const fx = p0.x - cx, fz = p0.z - cz;
    const a = dx * dx + dz * dz;
    if (a < 1e-8) return (fx * fx + fz * fz <= r * r) ? 0 : null;
    const b = 2 * (fx * dx + fz * dz);
    const c = fx * fx + fz * fz - r * r;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const sq = Math.sqrt(disc);
    const t1 = (-b - sq) / (2 * a);
    const t2 = (-b + sq) / (2 * a);
    if (t1 >= 0 && t1 <= 1) return t1;
    if (t2 >= 0 && t2 <= 1) return 0;
    return null;
  }

  // 3D segment vs sphere (used for shooting the 4★ Police Helicopter out of the sky!)
  function segmentSphere3D(p0, p1, c, r) {
    const dx = p1.x - p0.x, dy = p1.y - p0.y, dz = p1.z - p0.z;
    const fx = p0.x - c.x, fy = p0.y - c.y, fz = p0.z - c.z;
    const a = dx * dx + dy * dy + dz * dz;
    if (a < 1e-8) return (fx * fx + fy * fy + fz * fz <= r * r) ? 0 : null;
    const b = 2 * (fx * dx + fy * dy + fz * dz);
    const cc = fx * fx + fy * fy + fz * fz - r * r;
    const disc = b * b - 4 * a * cc;
    if (disc < 0) return null;
    const sq = Math.sqrt(disc);
    const t1 = (-b - sq) / (2 * a);
    if (t1 >= 0 && t1 <= 1) return t1;
    return null;
  }

  const Weapons = {
    catalog: WEAPON_CATALOG,
    order: WEAPON_ORDER,
    scene: null,
    owned: {},
    magAmmo: {},
    reserveAmmo: {},
    equipped: null,

    fireCooldown: 0,
    reloadTimer: 0,
    bloom: 0,
    recoilAnim: 0,
    aimPitchAngle: 0,
    muzzleFlashTimer: 0,
    hitmarkerTimer: 0,
    lockedTargetKind: null,
    _aimRayOrigin: new THREE.Vector3(),
    _aimRayDir: new THREE.Vector3(),
    _aimEndPt: new THREE.Vector3(),
    _aimHitPt: new THREE.Vector3(),
    heldMeshes: {},
    bullets: [],
    casings: [],
    pickups: [],
    builtCities: {},

    init(scene, ahmedabadRoot, profile) {
      this.scene = scene;
      this.owned = {};
      this.magAmmo = {};
      this.reserveAmmo = {};
      this.equipped = null;
      this.fireCooldown = 0;
      this.reloadTimer = 0;
      this.bloom = 0;
      this.recoilAnim = 0;
      this.aimPitchAngle = 0;
      this.muzzleFlashTimer = 0;
      this.bullets = [];
      this.casings = [];
      this.pickups = [];
      this.builtCities = {};

      if (profile && profile.weapons && typeof profile.weapons === 'object') {
        WEAPON_ORDER.forEach((id) => {
          if (profile.weapons[id]) {
            const spec = WEAPON_CATALOG[id];
            this.owned[id] = true;
            this.magAmmo[id] = typeof profile.weapons[id].mag === 'number' ? profile.weapons[id].mag : spec.magSize;
            this.reserveAmmo[id] = typeof profile.weapons[id].res === 'number' ? profile.weapons[id].res : spec.startReserve;
          }
        });
      }

      this.spawnCityPickups('ahmedabad', ahmedabadRoot || scene);
      this.syncHUD();
    },

    exportSaveData() {
      const out = {};
      WEAPON_ORDER.forEach((id) => {
        if (this.owned[id]) {
          out[id] = { mag: this.magAmmo[id] || 0, res: this.reserveAmmo[id] || 0 };
        }
      });
      return out;
    },

    isGunEquipped() {
      return !!(this.equipped && WEAPON_CATALOG[this.equipped]);
    },

    getActiveSpec() {
      return this.equipped ? WEAPON_CATALOG[this.equipped] : null;
    },

    getCarrySpeedMult() {
      const sp = this.getActiveSpec();
      return sp ? (sp.carrySpeedMult || 1.0) : 1.0;
    },

    attachModelsToRig(rig) {
      this.heldMeshes = {};
      if (!rig || !rig.rightArm || !rig.rightArm.elbow) return;
      WEAPON_ORDER.forEach((id) => {
        const gm = buildGunGeometryGroup(id);
        gm.position.set(0, -0.26, 0.05);
        gm.rotation.set(Math.PI / 2, 0, 0);
        gm.visible = (this.equipped === id);
        rig.rightArm.elbow.add(gm);
        this.heldMeshes[id] = gm;
      });
    },

    syncHeldMeshes() {
      const hideGun = !!(K.Player && (K.Player.currentVehicle || K.Player.isSwimming)) || !!(K.Aviation && K.Aviation.skydiving) || !!(K.Superheroes && K.Superheroes.isFlying) || !!(K.DubaiLife && K.DubaiLife.ziplineActive);
      WEAPON_ORDER.forEach((id) => {
        if (this.heldMeshes[id]) {
          this.heldMeshes[id].visible = (!hideGun && this.equipped === id);
        }
      });
    },

    spawnCityPickups(city, root) {
      if (this.builtCities[city] || !root) return;
      this.builtCities[city] = true;
      const list = PICKUP_SPOTS[city] || [];

      list.forEach((spot) => {
        const spec = WEAPON_CATALOG[spot.weaponId];
        if (!spec) return;
        const grp = new THREE.Group();
        const baseY = spot.y !== undefined ? spot.y : (K.Riverfront ? K.Riverfront.getGroundInfo(spot.x, spot.z, 2.0).y : 0.125);
        grp.position.set(spot.x, baseY, spot.z);

        const gunMesh = buildGunGeometryGroup(spot.weaponId);
        gunMesh.scale.setScalar(1.65);
        gunMesh.position.y = 0.88;
        grp.add(gunMesh);

        const ringGeo = K.Perf ? K.Perf.getGeo('wpRingGeo', () => new THREE.RingGeometry(0.55, 0.72, 24)) : new THREE.RingGeometry(0.55, 0.72, 24);
        const ringMat = K.Perf ? K.Perf.getMat(`wpRing_${spec.id}`, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(spec.accent), transparent: true, opacity: 0.78, side: THREE.DoubleSide })) : new THREE.MeshBasicMaterial({ color: 0xE85D04, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.06;
        grp.add(ring);

        const lbl = makePickupLabel(spec.shortName, spec.accent);
        lbl.position.set(0, 1.58, 0);
        grp.add(lbl);

        root.add(grp);
        this.pickups.push({
          city,
          weaponId: spot.weaponId,
          area: spot.area,
          pos: new THREE.Vector3(spot.x, baseY, spot.z),
          group: grp,
          gunMesh,
          ring,
          active: true,
          respawnTimer: 0
        });
      });
    },

    grantWeapon(weaponId, autoEquip = false, silent = false) {
      const spec = WEAPON_CATALOG[weaponId];
      if (!spec) return false;
      const wasOwned = !!this.owned[weaponId];
      this.owned[weaponId] = true;
      if (!wasOwned) {
        this.magAmmo[weaponId] = spec.magSize;
        this.reserveAmmo[weaponId] = spec.startReserve;
      } else {
        this.reserveAmmo[weaponId] = Math.min(spec.maxReserve, (this.reserveAmmo[weaponId] || 0) + spec.magSize * 2);
      }
      if (autoEquip || !this.equipped) {
        this.equip(weaponId, true);
      }
      if (!silent) {
        if (K.AudioFX && K.AudioFX.weaponPickup) K.AudioFX.weaponPickup();
        if (K.UI && K.UI.haptic) K.UI.haptic(18);
        if (K.UI && K.UI.showToast) {
          K.UI.showToast(wasOwned
            ? `+${spec.magSize * 2} ammo for ${spec.name}!`
            : `Picked up ${spec.name}! Press Q / FIRE to shoot, R to reload.`);
        }
      }
      this.syncHUD();
      if (K.UI && K.UI.saveGame) K.UI.saveGame();
      return true;
    },

    unlockAllWeapons(silent = false) {
      WEAPON_ORDER.forEach((id) => {
        const spec = WEAPON_CATALOG[id];
        this.owned[id] = true;
        this.magAmmo[id] = spec.magSize;
        this.reserveAmmo[id] = spec.maxReserve;
      });
      this.equip('m4a1', true);
      if (!silent && K.AudioFX && K.AudioFX.weaponPickup) K.AudioFX.weaponPickup();
      this.syncHUD();
      if (K.UI && K.UI.saveGame) K.UI.saveGame();
    },

    equip(weaponId, silent = false) {
      if (!weaponId || weaponId === 'fists' || weaponId === 'bat') {
        this.equipped = null;
        this.reloadTimer = 0;
        this.syncHeldMeshes();
        this.syncHUD();
        return true;
      }
      const spec = WEAPON_CATALOG[weaponId];
      if (!spec) return false;
      if (!this.owned[weaponId]) {
        if (!silent && K.UI) K.UI.showToast(`${spec.name} not picked up yet! Check Phone → Armory GPS or find street pickups.`);
        return false;
      }
      this.equipped = weaponId;
      this.reloadTimer = 0;
      if (K.Combat) {
        K.Combat.activeGadget = weaponId;
        if (K.Player && K.Player.cricketBat) K.Player.cricketBat.visible = false;
      }
      this.syncHeldMeshes();
      this.syncHUD();
      if (!silent) {
        if (K.AudioFX && K.AudioFX.weaponPickup) K.AudioFX.weaponPickup();
        if (K.UI) K.UI.showToast(`Equipped ${spec.name} (${this.magAmmo[weaponId]}/${this.reserveAmmo[weaponId]})`);
      }
      return true;
    },

    cycleWeapon(dir = 1) {
      const slots = ['fists', 'bat'].concat(WEAPON_ORDER.filter((id) => this.owned[id]));
      const cur = this.equipped || (K.Combat ? K.Combat.activeGadget : 'fists');
      const idx = slots.indexOf(cur);
      const next = slots[(idx + dir + slots.length) % slots.length];
      if (next === 'fists' || next === 'bat') {
        if (K.Combat) K.Combat.setGadget(next);
      } else {
        this.equip(next);
      }
    },

    startReload() {
      if (!this.equipped || this.reloadTimer > 0) return false;
      if (K.Player && (K.Player.currentVehicle || K.Player.isSwimming)) return false;
      if (K.DubaiLife && K.DubaiLife.ziplineActive) return false;
      const spec = WEAPON_CATALOG[this.equipped];
      const mag = this.magAmmo[this.equipped] || 0;
      const res = this.reserveAmmo[this.equipped] || 0;
      if (mag >= spec.magSize) return false;
      if (res <= 0) {
        if (K.UI) K.UI.showToast(`Out of reserve ammo for ${spec.shortName}! Grab a street pickup.`);
        return false;
      }
      this.reloadTimer = spec.reloadSec;
      if (K.AudioFX && K.AudioFX.gunReload) K.AudioFX.gunReload();
      this.syncHUD();
      return true;
    },

    finishReload() {
      if (!this.equipped) return;
      const spec = WEAPON_CATALOG[this.equipped];
      const mag = this.magAmmo[this.equipped] || 0;
      const res = this.reserveAmmo[this.equipped] || 0;
      const need = Math.min(spec.magSize - mag, res);
      this.magAmmo[this.equipped] = mag + need;
      this.reserveAmmo[this.equipped] = res - need;
      this.reloadTimer = 0;
      this.syncHUD();
    },

    // True 3D Crosshair Raycast: traces directly from exact center of screen through camera to find
    // exact 3D world point under the crosshair (walls, vehicles, chopper, officers, citizens, ground) -> ZERO parallax!
    computeCrosshairTargetPoint(cameraYaw, cameraPitch) {
      const cam = (K.Main && K.Main.getCamera) ? K.Main.getCamera() : null;
      const spec = this.getActiveSpec();
      const maxRange = spec ? Math.max(90, spec.range || 120) : 120;
      const pPos = K.Player.position;

      const rayO = this._aimRayOrigin;
      const rayD = this._aimRayDir;
      if (cam) {
        cam.getWorldPosition(rayO);
        cam.getWorldDirection(rayD).normalize();
      } else {
        const pitch = typeof cameraPitch === 'number' ? cameraPitch : 0.25;
        const elev = Math.max(-0.85, Math.min(0.85, -pitch));
        rayO.set(pPos.x, pPos.y + 1.55, pPos.z);
        rayD.set(-Math.sin(cameraYaw) * Math.cos(elev), Math.sin(elev), -Math.cos(cameraYaw) * Math.cos(elev)).normalize();
      }

      // Skip hits behind the player along the camera-to-player ray so camera never shoots behind Faiz!
      const playerDistAlongRay = Math.max(0, (pPos.x - rayO.x) * rayD.x + ((pPos.y + 1.35) - rayO.y) * rayD.y + (pPos.z - rayO.z) * rayD.z);
      const minT = Math.min(0.45, (playerDistAlongRay + 0.45) / maxRange);

      const rayE = this._aimEndPt.copy(rayO).addScaledVector(rayD, maxRange);
      let bestT = 1.0;
      let hitKind = null;

      // 1. Walls & Buildings (ignore vehicleOnly doorway stoppers)
      const aabbs = K.Physics ? K.Physics.aabbs : [];
      for (let i = 0; i < aabbs.length; i++) {
        if (aabbs[i].vehicleOnly) continue;
        const t = segmentAABB(rayO, rayE, aabbs[i]);
        if (t !== null && t > minT && t < bestT) { bestT = t; hitKind = 'wall'; }
      }

      // 2. Ground Plane Intersection (when aiming downward)
      if (rayD.y < -0.015) {
        const gApprox = pPos.y || 0;
        const tG = (gApprox - rayO.y) / (rayD.y * maxRange);
        if (tG > minT && tG < bestT) { bestT = tG; hitKind = 'ground'; }
      }

      // 3. Vehicles (cars, cruisers, ambulances)
      const inDubai = !!(K.World && K.World.isDubai());
      const cityVehs = K.Player.getActiveCityVehicles ? K.Player.getActiveCityVehicles() : K.Player.vehicles;
      const ambArr = (!inDubai && K.MFClinic && K.MFClinic.ambulance) ? [K.MFClinic.ambulance] : (inDubai && K.DubaiHospital && K.DubaiHospital.ambulance ? [K.DubaiHospital.ambulance] : []);
      const allVehs = cityVehs.concat(K.Traffic ? K.Traffic.vehicles : []).concat(K.PoliceSystem ? K.PoliceSystem.cruisers : []).concat(ambArr);
      for (let i = 0; i < allVehs.length; i++) {
        const v = allVehs[i];
        if (v.isTrain || v === K.Player.currentVehicle) continue;
        const t = segmentSphere3D(rayO, rayE, { x: v.position.x, y: (v.position.y || 0) + 1.05, z: v.position.z }, 1.85);
        if (t !== null && t > minT && t < bestT) { bestT = t; hitKind = 'vehicle'; }
      }

      // 4. 4★ Police Helicopter (generous 3.5m sphere)
      const chopper = (K.PoliceSystem && K.PoliceSystem.chopper && K.PoliceSystem.chopper.hp > 0) ? K.PoliceSystem.chopper : null;
      if (chopper) {
        const t = segmentSphere3D(rayO, rayE, chopper.pos, 3.6);
        if (t !== null && t > minT && t < bestT) { bestT = t; hitKind = 'enemy'; }
      }

      // 5. Patrol Officers (exact torso/head hit sphere, magnetized gently inside 0.72m radius!)
      const officers = (K.PoliceSystem && K.PoliceSystem.officers) ? K.PoliceSystem.officers : [];
      for (let i = 0; i < officers.length; i++) {
        const o = officers[i];
        if (o.isDead || o.hp <= 0) continue;
        const t = segmentSphere3D(rayO, rayE, { x: o.pos.x, y: (o.pos.y || 0) + 1.24, z: o.pos.z }, 0.72);
        if (t !== null && t > minT && t < bestT) { bestT = t; hitKind = 'enemy'; }
      }

      // 6. Civilians + Hospital Staff (Doctor, Compounder, Dr. Nadia, Paramedic Tariq -> Red Crosshair Lock!)
      const hospStaffAim = inDubai
        ? (K.DubaiHospital && K.DubaiHospital.getStaffList ? K.DubaiHospital.getStaffList() : [])
        : (K.MFClinic && K.MFClinic.getStaffList ? K.MFClinic.getStaffList() : []);
      const hostilesAim = (K.Heists ? K.Heists.getHostiles() : []).concat(K.Gameplay ? K.Gameplay.getStreetEventHostiles() : []);
      const civs = (inDubai
        ? (K.Dubai && K.Dubai.citizens ? K.Dubai.citizens : []).concat(hospStaffAim)
        : K.NPCs.list.concat(K.NPCs.ambientList).concat(K.Crowds ? K.Crowds.citizens : []).concat(K.SameerTrading ? K.SameerTrading.shoppers : []).concat(hospStaffAim)).concat(hostilesAim);
      for (let i = 0; i < civs.length; i++) {
        const c = civs[i];
        if (c.inVehicle || c.isDead || c._inAmbulance || c._inClinicBed) continue;
        const t = segmentSphere3D(rayO, rayE, { x: c.pos.x, y: (c.pos.y || 0) + 1.22, z: c.pos.z }, 0.66);
        if (t !== null && t > minT && t < bestT) { bestT = t; hitKind = 'person'; }
      }

      this.lockedTargetKind = hitKind;
      return this._aimHitPt.copy(rayO).addScaledVector(rayD, bestT * maxRange);
    },

    getAimDirection(cameraYaw, cameraPitch, muzzleOrigin) {
      const targetPt = this.computeCrosshairTargetPoint(cameraYaw, cameraPitch);
      const pPos = K.Player.position;
      const fromX = muzzleOrigin ? muzzleOrigin.x : pPos.x;
      const fromY = muzzleOrigin ? muzzleOrigin.y : (pPos.y + 1.38);
      const fromZ = muzzleOrigin ? muzzleOrigin.z : pPos.z;
      const dir = new THREE.Vector3(targetPt.x - fromX, targetPt.y - fromY, targetPt.z - fromZ);
      if (dir.lengthSq() < 0.04) {
        dir.copy(this._aimRayDir);
      } else {
        dir.normalize();
      }
      this.aimPitchAngle = Math.asin(Math.max(-0.92, Math.min(0.92, dir.y)));
      return dir;
    },

    flashHitmarker(isKill = false) {
      this.hitmarkerTimer = isKill ? 0.24 : 0.16;
      const hm = document.getElementById('gun-hitmarker');
      if (hm) {
        hm.classList.remove('d-none');
        hm.classList.toggle('is-kill', !!isKill);
      }
    },

    spawnShellCasing(origin, yaw, rightX, rightZ) {
      if (!this.scene) return;
      const cap = K.IS_MOBILE ? 14 : 28;
      if (this.casings.length >= cap) {
        const old = this.casings.shift();
        if (old && old.mesh && old.mesh.parent) old.mesh.parent.remove(old.mesh);
      }
      const geo = K.Perf ? K.Perf.getGeo('brassShellGeo', () => new THREE.CylinderGeometry(0.012, 0.012, 0.048, 6)) : new THREE.CylinderGeometry(0.012, 0.012, 0.048, 6);
      const mat = K.Perf ? K.Perf.getMat('brassShellMat', () => new THREE.MeshStandardMaterial({ color: 0xEAB308, metalness: 0.88, roughness: 0.24 })) : new THREE.MeshStandardMaterial({ color: 0xEAB308, metalness: 0.88, roughness: 0.24 });
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(origin);
      this.scene.add(m);
      this.casings.push({
        mesh: m,
        pos: origin.clone(),
        vel: new THREE.Vector3(
          rightX * (1.8 + Math.random() * 1.4) - Math.sin(yaw) * 0.6,
          1.4 + Math.random() * 1.1,
          rightZ * (1.8 + Math.random() * 1.4) - Math.cos(yaw) * 0.6
        ),
        rotSpd: new THREE.Vector3(12 + Math.random() * 10, 14 + Math.random() * 10, 8),
        life: 1.45
      });
    },

    triggerFire(cameraYaw, cameraPitch) {
      if (!this.equipped || this.fireCooldown > 0 || this.reloadTimer > 0) return false;
      if (!K.Player || K.Player.currentVehicle || (K.Combat && K.Combat.droneActive)) return false;
      if (K.Player.isSwimming || (K.Aviation && K.Aviation.skydiving) || (K.Superheroes && K.Superheroes.isFlying) || (K.DubaiLife && K.DubaiLife.ziplineActive)) return false;

      const spec = WEAPON_CATALOG[this.equipped];
      const mag = this.magAmmo[this.equipped] || 0;
      if (mag <= 0) {
        if (K.AudioFX && K.AudioFX.gunDryClick) K.AudioFX.gunDryClick();
        this.fireCooldown = 0.28;
        this.startReload();
        return false;
      }

      this.magAmmo[this.equipped] = mag - 1;
      this.fireCooldown = spec.fireRate;
      this.recoilAnim = Math.min(0.68, this.recoilAnim + spec.recoilKick);
      this.muzzleFlashTimer = 0.055;

      // 1. Face player toward exact 3D crosshair hit point, compute muzzle position, then aim muzzle directly at hit point!
      const pPos = K.Player.position;
      const targetPt = this.computeCrosshairTargetPoint(cameraYaw, cameraPitch);
      const faceYaw = Math.atan2(targetPt.x - pPos.x, targetPt.z - pPos.z);
      K.Player.rotationY = faceYaw;

      const fwdX = Math.sin(faceYaw), fwdZ = Math.cos(faceYaw);
      const rightX = Math.cos(faceYaw), rightZ = -Math.sin(faceYaw);
      const origin = new THREE.Vector3(
        pPos.x + fwdX * 0.68 + rightX * 0.22,
        pPos.y + 1.38,
        pPos.z + fwdZ * 0.68 + rightZ * 0.22
      );
      const aimDir = this.getAimDirection(cameraYaw, cameraPitch, origin);

      // Movement & Airborne Physics Spread Penalty (Standing still = pinpoint accuracy!)
      const moveBloom = !K.Player.isGrounded ? 0.065 : (K.Player.speed > 4.6 ? 0.038 : (K.Player.speed > 0.5 ? 0.014 : 0));
      const effSpread = spec.spread + this.bloom + moveBloom;
      for (let p = 0; p < spec.pellets; p++) {
        const sx = (Math.random() - 0.5) * 2 * effSpread;
        const sy = (Math.random() - 0.5) * 1.6 * effSpread;
        const sz = (Math.random() - 0.5) * 2 * effSpread;
        const dir = new THREE.Vector3(aimDir.x + sx, aimDir.y + sy, aimDir.z + sz).normalize();
        this.spawnBullet(origin, dir, spec, true);
      }

      // Eject physical bouncing brass shell casing!
      this.spawnShellCasing(
        new THREE.Vector3(pPos.x + rightX * 0.28, pPos.y + 1.38, pPos.z + rightZ * 0.28),
        K.Player.rotationY, rightX, rightZ
      );

      this.bloom = Math.min(spec.maxBloom, this.bloom + spec.bloomAdd);

      const held = this.heldMeshes[this.equipped];
      if (held && held.userData && held.userData.flash) {
        held.userData.flash.visible = true;
        held.userData.flash.rotation.z = Math.random() * Math.PI;
      }

      if (K.AudioFX && K.AudioFX.gunshot) K.AudioFX.gunshot(this.equipped);
      if (K.Physics) K.Physics.triggerShake(spec.shake);
      if (K.UI && K.UI.haptic) K.UI.haptic((spec.id === 'shotgun' || spec.id === 'sniper' || spec.id === 'deagle') ? 24 : 12);

      if (K.Traffic && K.Traffic.reactToGunfire) K.Traffic.reactToGunfire(pPos, 32);
      if (K.World && K.World.isDubai()) {
        if (K.Dubai && K.Dubai.panicNearby) K.Dubai.panicNearby(pPos, 28, false);
        if (K.DubaiHospital && K.DubaiHospital.alertThreat) K.DubaiHospital.alertThreat(pPos, true, false);
      } else {
        if (K.Map) K.Map.scatterPigeons(pPos, 28);
        if (K.NPCs) K.NPCs.panicNearby(pPos, 26, false);
        if (K.Crowds) K.Crowds.panicNearby(pPos, 28, false);
        if (K.MFClinic && K.MFClinic.alertThreat) K.MFClinic.alertThreat(pPos, true, false);
      }

      if (this.magAmmo[this.equipped] <= 0 && (this.reserveAmmo[this.equipped] || 0) > 0) {
        setTimeout(() => { if (this.equipped === spec.id && (this.magAmmo[spec.id] || 0) <= 0) this.startReload(); }, 180);
      }

      this.syncHUD();
      return true;
    },

    spawnEnemyBullet(origin, dir, damage = 11) {
      const enemySpec = {
        muzzleVel: 66,
        drag: 0.14,
        gravity: 9.81,
        falloffStart: 24,
        falloffEnd: 52,
        minDmgMult: 0.6,
        damage,
        knockback: 4.5,
        vehDmg: 5,
        range: 52,
        tracerCol: 0xFF6B6B
      };
      this.spawnBullet(origin, dir, enemySpec, false);
    },

    spawnBullet(origin, dir, spec, fromPlayer) {
      if (!this.scene) return;
      const cap = K.IS_MOBILE ? 30 : 52;
      if (this.bullets.length >= cap) {
        const old = this.bullets.shift();
        if (old && old.mesh && old.mesh.parent) old.mesh.parent.remove(old.mesh);
      }
      const geo = K.Perf ? K.Perf.getGeo('bulletTracerGeo', () => new THREE.BoxGeometry(0.045, 0.045, 0.95)) : new THREE.BoxGeometry(0.045, 0.045, 0.95);
      const colKey = `bulletMat_${spec.tracerCol}`;
      const mat = K.Perf ? K.Perf.getMat(colKey, () => new THREE.MeshBasicMaterial({ color: spec.tracerCol })) : new THREE.MeshBasicMaterial({ color: spec.tracerCol });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin);
      mesh.lookAt(origin.clone().add(dir));
      this.scene.add(mesh);

      this.bullets.push({
        mesh,
        pos: origin.clone(),
        prevPos: origin.clone(),
        vel: dir.clone().multiplyScalar(spec.muzzleVel),
        muzzleVel: spec.muzzleVel,
        drag: spec.drag || 0.10,
        gravity: spec.gravity || 9.81,
        falloffStart: spec.falloffStart || 30,
        falloffEnd: spec.falloffEnd || 90,
        minDmgMult: spec.minDmgMult || 0.55,
        distTraveled: 0,
        damage: spec.damage,
        knockback: spec.knockback,
        vehDmg: spec.vehDmg || 6,
        fromPlayer,
        life: Math.min(2.4, (spec.range || 80) / Math.max(20, spec.muzzleVel) * 1.25)
      });
    },

    clearAllBullets() {
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        if (b.mesh && b.mesh.parent) b.mesh.parent.remove(b.mesh);
      }
      this.bullets = [];
      for (let i = this.casings.length - 1; i >= 0; i--) {
        const c = this.casings[i];
        if (c.mesh && c.mesh.parent) c.mesh.parent.remove(c.mesh);
      }
      this.casings = [];
    },

    update(dt, t, keys, cameraYaw, touchInput, cameraPitch) {
      if (this.fireCooldown > 0) this.fireCooldown = Math.max(0, this.fireCooldown - dt);
      if (this.bloom > 0) this.bloom = Math.max(0, this.bloom - dt * 0.18);
      if (this.recoilAnim > 0) this.recoilAnim = Math.max(0, this.recoilAnim - dt * 2.9);

      if (this.muzzleFlashTimer > 0) {
        this.muzzleFlashTimer -= dt;
        if (this.muzzleFlashTimer <= 0) {
          WEAPON_ORDER.forEach((id) => {
            const hm = this.heldMeshes[id];
            if (hm && hm.userData && hm.userData.flash) hm.userData.flash.visible = false;
          });
        }
      }

      if (this.reloadTimer > 0) {
        this.reloadTimer -= dt;
        if (this.reloadTimer <= 0) this.finishReload();
      }

      this.syncHeldMeshes();

      // Update live crosshair lock color, dynamic bloom ring, hitmarker decay & vertical gun arm elevation!
      if (this.hitmarkerTimer > 0) {
        this.hitmarkerTimer -= dt;
        if (this.hitmarkerTimer <= 0) {
          const hm = document.getElementById('gun-hitmarker');
          if (hm) hm.classList.add('d-none');
        }
      }
      if (this.isGunEquipped() && !K.Player.currentVehicle && !(K.Combat && K.Combat.droneActive)) {
        // Live Gun-Brandishing Threat Detection (every 0.35s): Hospital staff & nearby people panic and run when you show a gun!
        this._brandishTick = (this._brandishTick || 0) - dt;
        if (this._brandishTick <= 0) {
          this._brandishTick = 0.35;
          const pPosB = K.Player.position;
          if (K.World && K.World.isDubai()) {
            if (K.DubaiHospital && K.DubaiHospital.alertThreat) K.DubaiHospital.alertThreat(pPosB, false, true);
            if (K.Dubai && K.Dubai.panicNearby) K.Dubai.panicNearby(pPosB, 11.0, true);
          } else {
            if (K.MFClinic && K.MFClinic.alertThreat) K.MFClinic.alertThreat(pPosB, false, true);
            if (K.NPCs && K.NPCs.panicNearby) K.NPCs.panicNearby(pPosB, 10.0, true);
          }
        }
        const liveDir = this.getAimDirection(cameraYaw, cameraPitch);
        // Smoothly rotate player toward camera look yaw while aiming/standing so gun aligns with crosshair!
        if (K.Player.speed < 0.35) {
          const wantYaw = Math.atan2(liveDir.x, liveDir.z);
          let yDiff = wantYaw - K.Player.rotationY;
          while (yDiff > Math.PI) yDiff -= Math.PI * 2;
          while (yDiff < -Math.PI) yDiff += Math.PI * 2;
          K.Player.rotationY += yDiff * Math.min(1, dt * 10);
        }
        const xh = document.getElementById('gun-crosshair');
        if (xh) {
          xh.classList.toggle('is-enemy', this.lockedTargetKind === 'enemy' || this.lockedTargetKind === 'person');
          xh.classList.toggle('is-veh', this.lockedTargetKind === 'vehicle');
          const gap = Math.round(16 + Math.min(18, (this.bloom * 180) + (K.Player.speed > 4.5 ? 6 : K.Player.speed > 0.5 ? 3 : 0)));
          xh.style.width = `${gap}px`;
          xh.style.height = `${gap}px`;
        }
      }

      const spec = this.getActiveSpec();
      if (spec && spec.auto && !K.Player.currentVehicle && !(K.Combat && K.Combat.droneActive)) {
        const holdingFire = !!(keys['KeyQ'] || (touchInput && touchInput.fire));
        if (holdingFire) this.triggerFire(cameraYaw, cameraPitch);
      }

      // 1. Animate & Collect World Weapon Pickups (ON FOOT ONLY — no high-speed car pickup vacuum!)
      const activeCity = K.World ? K.World.activeCity : 'ahmedabad';
      const pPos = K.Player.position;
      const canCollect = !K.Player.currentVehicle && !(K.Aviation && K.Aviation.skydiving) && !(K.DubaiLife && K.DubaiLife.ziplineActive);
      for (let i = 0; i < this.pickups.length; i++) {
        const pk = this.pickups[i];
        if (pk.city !== activeCity) continue;
        if (!pk.active) {
          pk.respawnTimer -= dt;
          if (pk.respawnTimer <= 0) {
            pk.active = true;
            pk.group.visible = true;
          }
          continue;
        }
        pk.gunMesh.rotation.y = t * 1.9 + i;
        pk.gunMesh.position.y = 0.86 + Math.sin(t * 3.0 + i) * 0.11;
        pk.ring.scale.setScalar(0.95 + Math.sin(t * 4.0 + i) * 0.08);

        if (canCollect) {
          const dXZ = Math.hypot(pPos.x - pk.pos.x, pPos.z - pk.pos.z);
          const dY = Math.abs((pPos.y || 0) - pk.pos.y);
          if (dXZ < 2.15 && dY < 2.3) {
            pk.active = false;
            pk.respawnTimer = 30;
            pk.group.visible = false;
            this.grantWeapon(pk.weaponId, !this.equipped || !this.owned[pk.weaponId]);
          }
        }
      }

      // 2. Step Ejected Brass Shell Casings with Real Gravity & Bounce!
      for (let i = this.casings.length - 1; i >= 0; i--) {
        const c = this.casings[i];
        c.life -= dt;
        c.vel.y -= 18 * dt;
        c.pos.addScaledVector(c.vel, dt);
        const cg = K.Riverfront ? K.Riverfront.getGroundInfo(c.pos.x, c.pos.z, c.pos.y + 0.3).y : 0.125;
        if (c.pos.y <= cg + 0.025) {
          c.pos.y = cg + 0.025;
          c.vel.y = Math.abs(c.vel.y) > 0.6 ? -c.vel.y * 0.38 : 0;
          c.vel.x *= 0.65; c.vel.z *= 0.65;
          c.rotSpd.multiplyScalar(0.5);
        }
        c.mesh.position.copy(c.pos);
        c.mesh.rotation.x += c.rotSpd.x * dt;
        c.mesh.rotation.y += c.rotSpd.y * dt;
        if (c.life <= 0) {
          if (c.mesh.parent) c.mesh.parent.remove(c.mesh);
          this.casings.splice(i, 1);
        }
      }

      // 3. Step Swept Ballistic Projectiles!
      this.stepBullets(dt, activeCity);
    },

    stepBullets(dt, activeCity) {
      if (this.bullets.length === 0) return;

      const inDubai = activeCity === 'dubai';
      const aabbs = K.Physics ? K.Physics.aabbs : [];
      const circles = K.Physics ? K.Physics.staticCircles : [];
      const props = K.Physics ? K.Physics.props : [];
      const cityVehs = K.Player.getActiveCityVehicles ? K.Player.getActiveCityVehicles() : K.Player.vehicles;
      const ambArr = (!inDubai && K.MFClinic && K.MFClinic.ambulance) ? [K.MFClinic.ambulance] : (inDubai && K.DubaiHospital && K.DubaiHospital.ambulance ? [K.DubaiHospital.ambulance] : []);
      const allVehs = cityVehs.concat(K.Traffic ? K.Traffic.vehicles : []).concat(K.PoliceSystem ? K.PoliceSystem.cruisers : []).concat(ambArr);
      const officers = (K.PoliceSystem && K.PoliceSystem.officers) ? K.PoliceSystem.officers : [];
      const chopper = (K.PoliceSystem && K.PoliceSystem.chopper && K.PoliceSystem.chopper.hp > 0) ? K.PoliceSystem.chopper : null;
      const hospStaffPool = inDubai
        ? (K.DubaiHospital && K.DubaiHospital.getStaffList ? K.DubaiHospital.getStaffList() : [])
        : (K.MFClinic && K.MFClinic.getStaffList ? K.MFClinic.getStaffList() : []);
      const hostilesPool = (K.Heists ? K.Heists.getHostiles() : []).concat(K.Gameplay ? K.Gameplay.getStreetEventHostiles() : []);
      const civPool = (inDubai
        ? (K.Dubai && K.Dubai.citizens ? K.Dubai.citizens : []).concat(hospStaffPool)
        : K.NPCs.list.concat(K.NPCs.ambientList).concat(K.Crowds ? K.Crowds.citizens : []).concat(K.SameerTrading ? K.SameerTrading.shoppers : []).concat(hospStaffPool)).concat(hostilesPool);

      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        b.life -= dt;
        b.prevPos.copy(b.pos);

        // True Ballistic Aerodynamic Drag + Earth Gravity Drop!
        const dragFactor = Math.exp(-b.drag * dt);
        b.vel.multiplyScalar(dragFactor);
        b.vel.y -= b.gravity * dt;
        b.pos.addScaledVector(b.vel, dt);
        b.distTraveled += b.pos.distanceTo(b.prevPos);

        // Distance-based ballistic energy falloff multiplier
        let dmgMult = 1.0;
        if (b.distTraveled > b.falloffStart) {
          const span = Math.max(1, b.falloffEnd - b.falloffStart);
          const frac = Math.min(1, (b.distTraveled - b.falloffStart) / span);
          dmgMult = 1.0 - frac * (1.0 - b.minDmgMult);
        }

        let hitT = 2.0;
        let hitKind = null;
        let hitTarget = null;
        let hitY = b.pos.y;

        // A. Building & Wall AABBs (Zero shooting through cover, while open doorways allow bullets!)
        for (let j = 0; j < aabbs.length; j++) {
          if (aabbs[j].vehicleOnly) continue;
          const tHit = segmentAABB(b.prevPos, b.pos, aabbs[j]);
          if (tHit !== null && tHit < hitT) {
            hitT = tHit; hitKind = 'wall'; hitTarget = null;
          }
        }
        // B. Static Pillars / Trees
        for (let j = 0; j < circles.length; j++) {
          const sc = circles[j];
          const maxY = sc.maxY !== undefined ? sc.maxY : 13.4;
          if (Math.min(b.prevPos.y, b.pos.y) > maxY) continue;
          const tHit = segmentCircleXZ(b.prevPos, b.pos, sc.x, sc.z, sc.r);
          if (tHit !== null && tHit < hitT) {
            hitT = tHit; hitKind = 'wall'; hitTarget = null;
          }
        }

        // B2. Loose Street Props (Crates, Cones, Milk Cans, Barricades -> Physical Impulse Transfer!)
        for (let j = 0; j < props.length; j++) {
          const pr = props[j];
          const py = pr.pos.y || 0;
          if (Math.min(b.prevPos.y, b.pos.y) > py + 1.2 || Math.max(b.prevPos.y, b.pos.y) < py - 0.5) continue;
          const tHit = segmentCircleXZ(b.prevPos, b.pos, pr.pos.x, pr.pos.z, pr.r || 0.55);
          if (tHit !== null && tHit < hitT) {
            hitT = tHit; hitKind = 'prop'; hitTarget = pr;
          }
        }

        // C. Vehicles (Traffic, Parked Cars, Patrol Cruisers & Emergency Ambulances!)
        for (let j = 0; j < allVehs.length; j++) {
          const v = allVehs[j];
          if (v.isTrain) continue;
          if (b.fromPlayer && v === K.Player.currentVehicle) continue;
          const vy = v.position.y || 0;
          if (Math.min(b.prevPos.y, b.pos.y) > vy + 2.5 || Math.max(b.prevPos.y, b.pos.y) < vy) continue;
          const hcs = K.Physics.getVehicleWorldCircles(v);
          for (let c = 0; c < hcs.length; c++) {
            const tHit = segmentCircleXZ(b.prevPos, b.pos, hcs[c].x, hcs[c].z, hcs[c].r);
            if (tHit !== null && tHit < hitT) {
              hitT = tHit; hitKind = 'vehicle'; hitTarget = v;
              hitY = b.prevPos.y + (b.pos.y - b.prevPos.y) * tHit;
            }
          }
        }

        // C2. 4★ Police Air Patrol Helicopter (3D Sphere Hit — Shoot It Down!)
        if (b.fromPlayer && chopper) {
          const tHit = segmentSphere3D(b.prevPos, b.pos, chopper.pos, 3.2);
          if (tHit !== null && tHit < hitT) {
            hitT = tHit; hitKind = 'chopper'; hitTarget = chopper;
          }
        }

        // D. People (Patrol Officers + Civilians) OR Player (for Enemy Shots!)
        if (b.fromPlayer) {
          for (let j = 0; j < officers.length; j++) {
            const o = officers[j];
            if (o.isDead) continue;
            const oy = o.pos.y || 0;
            if (Math.min(b.prevPos.y, b.pos.y) > oy + 1.9 || Math.max(b.prevPos.y, b.pos.y) < oy) continue;
            const tHit = segmentCircleXZ(b.prevPos, b.pos, o.pos.x, o.pos.z, 0.50);
            if (tHit !== null && tHit < hitT) {
              hitT = tHit; hitKind = 'officer'; hitTarget = o;
              hitY = b.prevPos.y + (b.pos.y - b.prevPos.y) * tHit;
            }
          }
          for (let j = 0; j < civPool.length; j++) {
            const c = civPool[j];
            if (c.inVehicle || c.isDead || c._inAmbulance || c._inClinicBed) continue;
            const cy = c.pos.y || 0;
            if (Math.min(b.prevPos.y, b.pos.y) > cy + 1.9 || Math.max(b.prevPos.y, b.pos.y) < cy) continue;
            const tHit = segmentCircleXZ(b.prevPos, b.pos, c.pos.x, c.pos.z, 0.48);
            if (tHit !== null && tHit < hitT) {
              hitT = tHit; hitKind = 'person'; hitTarget = c;
              hitY = b.prevPos.y + (b.pos.y - b.prevPos.y) * tHit;
            }
          }
        } else {
          const py = K.Player.position.y || 0;
          const inVehMil = !!(K.Player.currentVehicle && K.PoliceSystem && K.PoliceSystem.wantedStars >= 4);
          const pRad = inVehMil ? 0.92 : 0.52;
          if (!(Math.min(b.prevPos.y, b.pos.y) > py + 2.1 || Math.max(b.prevPos.y, b.pos.y) < py)) {
            const tHit = segmentCircleXZ(b.prevPos, b.pos, K.Player.position.x, K.Player.position.z, pRad);
            if (tHit !== null && tHit < hitT) {
              hitT = tHit; hitKind = 'player'; hitTarget = K.Player;
            }
          }
        }

        // E. Ground / Water Surface Check
        const gInf = K.Riverfront ? K.Riverfront.getGroundInfo(b.pos.x, b.pos.z, b.pos.y + 0.5) : { y: 0 };
        if (b.pos.y <= gInf.y && hitT > 1.0) {
          hitT = 1.0; hitKind = 'ground'; hitY = gInf.y;
        }

        if (hitKind !== null) {
          const hx = b.prevPos.x + (b.pos.x - b.prevPos.x) * hitT;
          const hy = b.prevPos.y + (b.pos.y - b.prevPos.y) * hitT;
          const hz = b.prevPos.z + (b.pos.z - b.prevPos.z) * hitT;
          const dirN = b.vel.clone().normalize();
          const effDmg = Math.max(4, Math.round(b.damage * dmgMult));
          const effForce = b.knockback * (0.55 + 0.45 * dmgMult);

          if (hitKind === 'wall' || hitKind === 'ground') {
            K.Physics.spawnDust(hx, Math.max(0.15, hy), hz, hitKind === 'wall' ? 0xFEF08A : 0xA8A29E);
            if (b.fromPlayer && K.Combat) {
              K.Combat.checkSmashRadius(new THREE.Vector3(hx, hy, hz), 1.15, dirN.clone().multiplyScalar(11));
            }
          } else if (hitKind === 'prop' && hitTarget) {
            hitTarget.vel.x += dirN.x * effForce * 0.9;
            hitTarget.vel.z += dirN.z * effForce * 0.9;
            hitTarget.vy = (hitTarget.vy || 0) + 2.4;
            hitTarget.spin = (Math.random() > 0.5 ? 1 : -1) * 14;
            K.Physics.spawnDust(hx, hy, hz, 0xFACC15);
          } else if (hitKind === 'chopper' && hitTarget) {
            K.Physics.spawnDust(hx, hy, hz, 0xF97316);
            if (b.fromPlayer) this.flashHitmarker(false);
            if (K.PoliceSystem && K.PoliceSystem.damageChopper) {
              K.PoliceSystem.damageChopper(Math.round(effDmg * 0.85));
            }
          } else if (hitKind === 'vehicle' && hitTarget) {
            K.Physics.spawnDust(hx, hy, hz, 0xFACC15);
            if (b.fromPlayer) this.flashHitmarker(false);
            if (!hitTarget.isAmbulance) {
              K.Physics.damageVehicle(hitTarget, Math.max(2, Math.round(b.vehDmg * dmgMult)), 'Gunfire');
              if (hitY < (hitTarget.position.y || 0) + 0.55 && !hitTarget.flatTires) {
                hitTarget.flatTires = true;
                if (hitTarget === K.Player.currentVehicle && K.UI) K.UI.showToast('Tire shot out! Grip reduced!');
              }
            }
            hitTarget.suspVel = (hitTarget.suspVel || 0) + 0.8;
            if (hitTarget.isTraffic) hitTarget.stunTimer = 1.6;
            if (b.fromPlayer && K.PoliceSystem) K.PoliceSystem.reportCrime(hitTarget.isPolice ? 2 : 1);
          } else if (hitKind === 'officer' && hitTarget) {
            const isHead = hitY > (hitTarget.pos.y || 0) + 1.42;
            const dmg = Math.round(effDmg * (isHead ? 1.85 : 1.0));
            const wasAlive = !hitTarget.isDead;
            if (K.PoliceSystem && K.PoliceSystem.damageOfficer) {
              K.PoliceSystem.damageOfficer(hitTarget, dmg, dirN, effForce * (isHead ? 1.35 : 1.0), isHead);
            }
            if (b.fromPlayer) this.flashHitmarker(wasAlive && hitTarget.isDead);
          } else if (hitKind === 'person' && hitTarget) {
            const isHead = hitY > (hitTarget.pos.y || 0) + 1.42;
            const force = effForce * (isHead ? 1.35 : 1.0);
            const dmg = Math.round(effDmg * (isHead ? 3.2 : 1.45));
            const killed = K.NPCs.applyDamage(hitTarget, dmg, dirN.x, dirN.z, force, isHead ? 5.4 : 4.0, isHead ? 14 : 9.5, {
              lethal: isHead || dmg >= 60,
              cash: (isHead ? 55 : 30) + Math.floor(Math.random() * 35)
            });
            if (b.fromPlayer) this.flashHitmarker(killed);
            if (hitTarget.isHospitalStaff) {
              if (inDubai && K.DubaiHospital && K.DubaiHospital.alertThreat) K.DubaiHospital.alertThreat(K.Player.position, true, false);
              else if (!inDubai && K.MFClinic && K.MFClinic.alertThreat) K.MFClinic.alertThreat(K.Player.position, true, false);
              if (K.PoliceSystem) K.PoliceSystem.reportCrime(killed ? 3 : 2);
            } else if (!hitTarget.isHostile && !hitTarget.isStreetThief) {
              if (K.PoliceSystem) K.PoliceSystem.reportCrime(killed ? 2 : 1);
            }
            if (isHead && K.UI && K.UI.triggerStuntBonus) K.UI.triggerStuntBonus('HEADSHOT', 40);
          } else if (hitKind === 'player') {
            if (K.Combat) K.Combat.takeDamage(effDmg, 'Shot by KTR Patrol Armed Unit!');
            K.Player.vel.x += dirN.x * 3.5;
            K.Player.vel.z += dirN.z * 3.5;
            K.Physics.spawnDust(hx, hy, hz, 0xEF4444);
          }

          if (b.mesh && b.mesh.parent) b.mesh.parent.remove(b.mesh);
          this.bullets.splice(i, 1);
          continue;
        }

        if (b.life <= 0) {
          if (b.mesh && b.mesh.parent) b.mesh.parent.remove(b.mesh);
          this.bullets.splice(i, 1);
          continue;
        }
        b.mesh.position.copy(b.pos);
        b.mesh.lookAt(b.pos.clone().add(b.vel));
      }
    },

    getNearestPickupFor(weaponId) {
      const city = K.World ? K.World.activeCity : 'ahmedabad';
      const pPos = K.Player.position;
      let best = null, dMin = Infinity;
      for (let i = 0; i < this.pickups.length; i++) {
        const pk = this.pickups[i];
        if (pk.city !== city || pk.weaponId !== weaponId) continue;
        const d = Math.hypot(pk.pos.x - pPos.x, pk.pos.z - pPos.z);
        if (d < dMin) { dMin = d; best = pk; }
      }
      return best;
    },

    syncHUD() {
      const spec = this.getActiveSpec();
      const pill = document.getElementById('weapon-hud-pill');
      const xhair = document.getElementById('gun-crosshair');
      const inVeh = !!(K.Player && K.Player.currentVehicle);
      const inAir = !!(K.Player && K.Player.isSwimming) || !!(K.Aviation && K.Aviation.skydiving) || !!(K.Superheroes && K.Superheroes.isFlying) || !!(K.DubaiLife && K.DubaiLife.ziplineActive);

      if (pill) {
        pill.classList.toggle('d-none', !spec || inVeh || inAir);
        if (spec) {
          const nEl = document.getElementById('weapon-hud-name');
          const aEl = document.getElementById('weapon-hud-ammo');
          if (nEl) nEl.textContent = spec.shortName;
          if (aEl) {
            aEl.textContent = this.reloadTimer > 0
              ? 'RELOAD...'
              : `${this.magAmmo[spec.id] || 0} / ${this.reserveAmmo[spec.id] || 0}`;
          }
        }
      }
      if (xhair) {
        xhair.classList.toggle('d-none', !spec || inVeh || inAir || (K.Combat && K.Combat.droneActive));
      }

      const fBtn = document.getElementById('gadget-fists-btn');
      const bBtn = document.getElementById('gadget-bat-btn');
      const gBtn = document.getElementById('gadget-gun-btn');
      const rBtn = document.getElementById('gadget-reload-btn');
      if (fBtn) fBtn.classList.toggle('active', !spec && (!K.Combat || K.Combat.activeGadget === 'fists'));
      if (bBtn) bBtn.classList.toggle('active', !spec && !!(K.Combat && K.Combat.activeGadget === 'bat'));
      if (gBtn) {
        const ownedCount = WEAPON_ORDER.filter((id) => this.owned[id]).length;
        gBtn.classList.toggle('active', !!spec);
        gBtn.innerHTML = spec
          ? `<i class="bi bi-crosshair2" style="color:#E85D04;"></i> ${spec.shortName}`
          : `<i class="bi bi-crosshair2"></i> Guns (${ownedCount})`;
      }
      if (rBtn) rBtn.classList.toggle('d-none', !spec);

      const tHit = document.getElementById('t-hit');
      if (tHit) {
        tHit.innerHTML = spec
          ? '<i class="bi bi-crosshair2"></i>FIRE'
          : '<i class="bi bi-lightning-charge-fill"></i>HIT';
      }
      const ownedCountMob = WEAPON_ORDER.filter((id) => this.owned[id]).length;
      const tGun = document.getElementById('t-gun-cycle');
      if (tGun) {
        tGun.classList.toggle('d-none', ownedCountMob === 0);
        tGun.innerHTML = spec
          ? `<i class="bi bi-crosshair2" style="color:#FF7B29;"></i>${spec.shortName}`
          : '<i class="bi bi-crosshair2"></i>GUN';
      }
      const tRld = document.getElementById('t-reload-btn');
      if (tRld) {
        const needsReload = !!(spec && (this.magAmmo[spec.id] || 0) < spec.magSize && (this.reserveAmmo[spec.id] || 0) > 0);
        tRld.classList.toggle('d-none', !needsReload);
      }
    }
  };

  K.Weapons = Weapons;
})(window.KALUPUR);
