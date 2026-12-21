window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const Businesses = {
    owned: {}, // { bizId: level (1..3) }
    vaultCash: 0,
    tickTimer: 0,
    nightGroup: null,
    nightHalos: [],
    steamPuffs: [],
    ownedBadges: {},
    scene: null,

    init(scene, profile) {
      this.scene = scene;
      this.owned = (profile && profile.businesses) ? { ...profile.businesses } : {};
      this.vaultCash = (profile && typeof profile.vaultCash === 'number') ? profile.vaultCash : 0;
      this.tickTimer = 0;
      this.nightHalos = [];
      this.steamPuffs = [];
      this.ownedBadges = {};

      this.buildManekChowkPlaza(scene, -44, 196);
      this.syncOwned3DMarkers();
    },

    buildManekChowkPlaza(scene, x, z) {
      const T = K.Textures;
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      // Heritage Sandstone Plaza Slab south of Gandhi Rd
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(66, 0.32, 46),
        new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#574B42'), roughness: 0.88 })
      );
      slab.position.y = 0.16;
      slab.receiveShadow = true;
      g.add(slab);

      // Ornate Manek Chowk Gateway Arch facing North toward Gandhi Rd
      const stoneMat = new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#C28D5B'), roughness: 0.82 });
      [-10, 10].forEach((px) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(3.2, 8.2, 3.2), stoneMat);
        pier.position.set(px, 4.1, -21); pier.castShadow = true; g.add(pier);
        K.Physics.addStaticBox(x + px, z - 21, 3.2, 3.2);
      });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(24, 2.2, 3.4), stoneMat);
      lintel.position.set(0, 8.4, -21); lintel.castShadow = true; g.add(lintel);

      const archBoard = T.createShopBoard('MANEK CHOWK · NIGHT FOOD PLAZA', 'માણેક ચોક · PAV BHAJI · DOSA · KULFI', '#1B110C', '#F97316', 18, 2.8);
      archBoard.position.set(0, 8.5, -19.1);
      g.add(archBoard);

      // Night-Active Street Food Stalls (Brighten up at Night & Golden Hour!)
      const nightGrp = new THREE.Group();
      g.add(nightGrp);
      this.nightGroup = nightGrp;

      const stalls = [
        { ox: -18, oz: 8, title: 'BOMBAY PAV BHAJI', gu: 'મુંબઈ પાંવ ભાજી · ₹40', col: '#EF4444', awning: 0xDC2626 },
        { ox: 0, oz: 12, title: 'GWALIA CHOCOLATE DOSA', gu: 'ગ્વાલિયા ઢોસા · ₹40', col: '#F59E0B', awning: 0xD97706 },
        { ox: 18, oz: 8, title: 'ASHARFI KULFI & GOLA', gu: 'અશરફી કુલ્ફી · ₹40', col: '#38BDF8', awning: 0x0284C7 }
      ];

      const counterMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.55, roughness: 0.35 });
      const tawaMat = new THREE.MeshStandardMaterial({ color: 0x18181B, metalness: 0.85, roughness: 0.25 });
      const tableMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.78 });

      stalls.forEach((st) => {
        const sg = new THREE.Group();
        sg.position.set(st.ox, 0.32, st.oz);

        const base = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.35, 3.2), counterMat);
        base.position.y = 0.68; base.castShadow = true; sg.add(base);

        // Sizzling Tawa / Griddle
        const tawa = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 16), tawaMat);
        tawa.position.set(-1.4, 1.42, 0); sg.add(tawa);

        const canopy = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.22, 4.2), new THREE.MeshStandardMaterial({ color: st.awning, roughness: 0.6 }));
        canopy.position.y = 3.55; canopy.castShadow = true; sg.add(canopy);

        [[-4.0, -1.4], [4.0, -1.4], [-4.0, 1.4], [4.0, 1.4]].forEach(([px, pz]) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.5, 6), tawaMat);
          post.position.set(px, 1.75, pz); sg.add(post);
        });

        const sign = T.createShopBoard(st.title, st.gu, '#111319', st.col, 7.6, 1.35);
        sign.position.set(0, 4.35, -1.65); sign.rotation.y = Math.PI; sg.add(sign);

        // Glowing stall bulb halo
        const halo = T.createGlowSprite(st.col);
        halo.scale.set(6.5, 6.5, 1);
        halo.position.set(0, 3.2, -1.2);
        sg.add(halo);
        this.nightHalos.push(halo);

        // Plastic dining tables in front of each stall
        [-2.2, 2.2].forEach((tx) => {
          const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 1.1), tableMat);
          tbl.position.set(tx, 0.42, -4.4); tbl.castShadow = true; sg.add(tbl);
        });

        nightGrp.add(sg);
        K.Physics.addStaticBox(x + st.ox, z + st.oz, 8.4, 3.4);
      });

      // Overhead Festive String Lights across Manek Chowk Plaza
      const bulbColors = ['#FACC15', '#F97316', '#FB7185', '#38BDF8'];
      for (let i = 0; i < 12; i++) {
        const bx = -24 + i * 4.4;
        const bz = -6 + Math.sin(i * 0.8) * 6;
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 8, 8),
          new THREE.MeshBasicMaterial({ color: bulbColors[i % 4] })
        );
        bulb.position.set(bx, 6.2, bz);
        g.add(bulb);
        const h = T.createGlowSprite(bulbColors[i % 4]);
        h.scale.set(3.8, 3.8, 1);
        h.position.set(bx, 6.2, bz);
        g.add(h);
        this.nightHalos.push(h);
      }

      // Flanking Heritage Sarafa (Jewelry) Bazaar Facades on West & East of Manek Chowk
      const sarafaTex = T.createOldCityBuildingTexture('#4C3A32', '#B45309', '#FDE68A');
      [-31, 31].forEach((dx) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(8, 12, 36), new THREE.MeshStandardMaterial({ map: sarafaTex, roughness: 0.78 }));
        b.position.set(dx, 6, 0); b.castShadow = true; b.receiveShadow = true; g.add(b);
        K.Physics.addStaticBox(x + dx, z, 8, 36);
      });

      scene.add(g);
    },

    eatAtManekChowk() {
      const cost = 40;
      if (K.Player.cash < cost) {
        K.UI.showToast('Need ₹40 for Manek Chowk Pav Bhaji & Kulfi platter!');
        return;
      }
      K.Player.cash -= cost;
      K.Combat.heal(45, 25);
      K.UI.saveGame();
      K.UI.showToast('Ate hot Manek Chowk Pav Bhaji & Kulfi! (+45 HP, +25 Armor, -₹40)');
    },

    getUpgradeCost(biz, currentLevel) {
      return biz.upgradeBase * currentLevel;
    },

    getBusinessIncomePerTick(biz, level, isNightOrGolden) {
      if (!level) return 0;
      const nightBonus = ((biz.id === 'manek_food' || biz.id === 'river_cruise' || biz.id === 'dubai_yacht') && isNightOrGolden) ? 1.85 : 1.0;
      return Math.round(biz.incomeBase * (1 + (level - 1) * 0.75) * nightBonus);
    },

    getTotalIncomePerMin(isNightOrGolden) {
      let perTick = 0;
      K.BUSINESS_CATALOG.forEach((b) => {
        const lv = this.owned[b.id] || 0;
        if (lv > 0) perTick += this.getBusinessIncomePerTick(b, lv, isNightOrGolden);
      });
      // Ticks every 12 seconds = 5 ticks per minute
      return perTick * 5;
    },

    buyOrUpgrade(bizId) {
      const biz = K.BUSINESS_CATALOG.find((b) => b.id === bizId);
      if (!biz) return;
      const curLv = this.owned[bizId] || 0;
      if (curLv >= 3) {
        K.UI.showToast(`${biz.name} is already MAX Level 3!`);
        return;
      }
      const cost = curLv === 0 ? biz.buyCost : this.getUpgradeCost(biz, curLv);
      if (K.Player.cash < cost) {
        K.UI.showToast(`Need ₹${cost} — complete missions or smash crates for cash!`);
        return;
      }
      K.Player.cash -= cost;
      this.owned[bizId] = curLv + 1;
      K.AudioFX.missionComplete();
      this.syncOwned3DMarkers();
      K.UI.saveGame();
      K.UI.showToast(curLv === 0
        ? `PURCHASED ${biz.name}! Passive ₹ income started.`
        : `UPGRADED ${biz.name} to Level ${curLv + 1}!`);
    },

    collectVault() {
      if (this.vaultCash <= 0) {
        K.UI.showToast('Empire Safe is empty — wait a moment for passive earnings!');
        return 0;
      }
      const amt = this.vaultCash;
      this.vaultCash = 0;
      K.Player.addCash(amt);
      K.AudioFX.cash();
      K.UI.saveGame();
      K.UI.showToast(`Collected ₹${amt} from your Kalupur Business Empire!`);
      return amt;
    },

    syncOwned3DMarkers() {
      if (!this.scene) return;
      const ownerName = (K.UI.profile && K.UI.profile.name ? K.UI.profile.name : 'FAIZ').toUpperCase();
      K.BUSINESS_CATALOG.forEach((b) => {
        const lv = this.owned[b.id] || 0;
        if (this.ownedBadges[b.id]) {
          if (this.ownedBadges[b.id].parent) this.ownedBadges[b.id].parent.remove(this.ownedBadges[b.id]);
          else this.scene.remove(this.ownedBadges[b.id]);
          delete this.ownedBadges[b.id];
        }
        const targetContainer = (b.city === 'dubai' && K.World && K.World.dubaiRoot) ? K.World.dubaiRoot : this.scene;
        if (lv > 0 && targetContainer) {
          const tex = K.Textures.makeCanvasTexture(384, 72, (ctx, W, H) => {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
            ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(6, 6, W - 12, H - 12, 14); else ctx.rect(6, 6, W - 12, H - 12); ctx.fill();
            ctx.strokeStyle = '#E29B47'; ctx.lineWidth = 4; ctx.stroke();
            ctx.fillStyle = '#FACC15';
            ctx.font = 'bold 24px "Space Grotesk", sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(`★ ${ownerName}'S EMPIRE · LV.${lv}`, W / 2, H / 2);
          });
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
          sp.scale.set(5.4, 1.05, 1);
          sp.position.set(b.x, 9.2, b.z);
          targetContainer.add(sp);
          this.ownedBadges[b.id] = sp;
        }
      });
    },

    update(dt, t, isNight, timeName) {
      const activeNight = isNight || timeName === 'Golden Hour';
      for (let i = 0; i < this.nightHalos.length; i++) {
        this.nightHalos[i].visible = activeNight;
      }

      // Passive Empire Income Tick every 12 seconds
      const ownedCount = Object.keys(this.owned).length;
      if (ownedCount > 0) {
        this.tickTimer += dt;
        if (this.tickTimer >= 12) {
          this.tickTimer = 0;
          let earned = 0;
          K.BUSINESS_CATALOG.forEach((b) => {
            const lv = this.owned[b.id] || 0;
            if (lv > 0) earned += this.getBusinessIncomePerTick(b, lv, activeNight);
          });
          if (earned > 0) {
            this.vaultCash = Math.min(25000, this.vaultCash + earned);
          }
        }
      }

      // Floating animation on owned 3D empire signs
      Object.values(this.ownedBadges).forEach((sp, idx) => {
        sp.position.y = 9.2 + Math.sin(t * 2.2 + idx) * 0.25;
      });
    }
  };

  K.Businesses = Businesses;
})(window.KALUPUR);
