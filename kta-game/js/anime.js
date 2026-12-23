window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const ANIME_ROSTER = [
    {
      id: 'goku', name: 'Goku', universe: 'Anime', area: 'Kalupur Tower',
      x: -10, z: -48, scale: 1.05, speedMult: 1.62, jumpMult: 1.95, canFly: true,
      skin: '#F1C27D', shirt: '#EA580C', pants: '#EA580C', hair: '#111827', accent: '#38BDF8',
      powerName: 'Kamehameha Beam', transformName: 'Super Saiyan',
      powerType: 'kamehameha', powerColor: 0x38BDF8,
      quote: 'Hey, I’m Goku! Press N for Super Saiyan & Z for Kamehameha!'
    },
    {
      id: 'naruto', name: 'Naruto', universe: 'Anime', area: 'Tankshal City Market',
      x: -94, z: 62, scale: 1.00, speedMult: 1.65, jumpMult: 2.05, canFly: false,
      skin: '#F1C27D', shirt: '#F97316', pants: '#F97316', hair: '#FACC15', accent: '#38BDF8',
      powerName: 'Rasengan Dash', transformName: 'Shadow Clones + Kurama',
      powerType: 'rasengan', powerColor: 0x38BDF8,
      quote: 'Believe it! Press N for Shadow Clones & Z for Rasengan Dash!'
    },
    {
      id: 'gojo', name: 'Gojo Satoru', universe: 'Anime', area: 'Swaminarayan Mandir',
      x: -128, z: -56, scale: 1.08, speedMult: 1.55, jumpMult: 1.85, canFly: true,
      skin: '#FDE8D7', shirt: '#0F172A', pants: '#0F172A', hair: '#F8FAFC', accent: '#A855F7',
      powerName: 'Hollow Purple', transformName: 'Domain Expansion',
      powerType: 'hollow_purple', powerColor: 0xA855F7,
      quote: 'Throughout Kalupur and Ahmedabad, I alone am the honored one.'
    },
    {
      id: 'luffy', name: 'Luffy', universe: 'Anime', area: 'Manek Chowk Night Market',
      x: -44, z: 178, scale: 1.00, speedMult: 1.58, jumpMult: 2.15, canFly: false,
      skin: '#F1C27D', shirt: '#DC2626', pants: '#1D4ED8', hair: '#111827', accent: '#FACC15',
      powerName: 'Rubber Stretch Punch', transformName: 'Gear 5 (Sun God)',
      powerType: 'rubber_punch', powerColor: 0xEF4444,
      quote: 'Gomu Gomu no...! I’m gonna be King of Manek Chowk Pav Bhaji!'
    }
  ];

  // =====================================================================
  // CUSTOM 3D ANIME CHARACTER RIG BUILDER
  // =====================================================================
  function buildAnimeRig(hero) {
    const rig = K.Characters.createRealisticHumanRig({
      skin: hero.skin, shirt: hero.shirt, pants: hero.pants, hair: hero.hair
    });
    const body = rig.body;
    const animeData = { id: hero.id };

    if (hero.id === 'goku') {
      // Blue martial arts undershirt collar, sash & wristbands
      const blueMat = new THREE.MeshStandardMaterial({ color: 0x1D4ED8, roughness: 0.65 });
      const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.11, 14), blueMat);
      sash.position.y = 1.02; body.add(sash);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.08, 12), blueMat);
      collar.position.y = 1.52; body.add(collar);
      [rig.leftArm.elbow, rig.rightArm.elbow].forEach((el) => {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.08, 10), blueMat);
        band.position.y = -0.20; el.add(band);
      });

      // Iconic Goku Multi-Spike Hair Crown (swaps to blazing gold on Super Saiyan!)
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.25 });
      const spikes = [];
      const spikeSpecs = [
        [0, 0.19, 0, 0, 0, 0.11, 0.26],
        [-0.12, 0.15, -0.02, 0.15, 0.72, 0.09, 0.24],
        [0.12, 0.15, -0.02, 0.15, -0.72, 0.09, 0.24],
        [-0.15, 0.08, -0.05, 0.22, 1.05, 0.08, 0.22],
        [0.15, 0.08, -0.05, 0.22, -1.05, 0.08, 0.22],
        [0, 0.14, -0.11, -0.65, 0, 0.09, 0.24],
        [-0.06, 0.14, 0.08, 0.55, 0.32, 0.06, 0.16],
        [0.06, 0.14, 0.08, 0.55, -0.32, 0.06, 0.16]
      ];
      spikeSpecs.forEach(([sx, sy, sz, rx, rz, r, h]) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), hairMat);
        sp.position.set(sx, sy, sz); sp.rotation.set(rx, 0, rz);
        rig.headGrp.add(sp); spikes.push(sp);
      });

      // Super Saiyan Volumetric Golden Ki Aura Shell
      const auraGrp = new THREE.Group();
      const innerAura = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.72, 2.25, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xFEF08A, transparent: true, opacity: 0.34, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      innerAura.position.y = 1.12;
      const outerAura = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.98, 2.55, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xF59E0B, transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      outerAura.position.y = 1.25;
      auraGrp.add(innerAura, outerAura);
      auraGrp.visible = false;
      rig.root.add(auraGrp);

      animeData.hairMat = hairMat;
      animeData.ssjAura = auraGrp;
    } else if (hero.id === 'naruto') {
      // Shippuden Black Shoulder Trim + Konoha Metal Forehead Protector + Spiky Blonde Hair
      const blackMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.7 });
      const topJacket = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.22, 0.22, 14), blackMat);
      topJacket.scale.set(1.16, 1, 0.74); topJacket.position.y = 1.44; body.add(topJacket);

      const bandMat = new THREE.MeshStandardMaterial({ color: 0x1E3A8A, roughness: 0.65 });
      const metalMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.92, roughness: 0.18 });
      const headband = new THREE.Mesh(new THREE.CylinderGeometry(0.146, 0.146, 0.055, 14), bandMat);
      headband.position.y = 0.075; rig.headGrp.add(headband);
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.048, 0.025), metalMat);
      plate.position.set(0, 0.075, 0.14); rig.headGrp.add(plate);

      const blondeMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.55 });
      [[-0.09, 0.16, 0, 0.4], [0, 0.19, 0, 0], [0.09, 0.16, 0, -0.4], [-0.07, 0.15, -0.08, 0.3], [0.07, 0.15, -0.08, -0.3]].forEach(([sx, sy, sz, rz]) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 5), blondeMat);
        sp.position.set(sx, sy, sz); sp.rotation.z = rz; rig.headGrp.add(sp);
      });

      // Nine-Tails Kurama Chakra Cloak Aura
      const kuramaAura = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.78, 2.25, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xFB923C, transparent: true, opacity: 0.30, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      kuramaAura.position.y = 1.12;
      kuramaAura.visible = false;
      rig.root.add(kuramaAura);
      animeData.kuramaAura = kuramaAura;
    } else if (hero.id === 'gojo') {
      // High-collar Jujutsu uniform, spiky silver-white hair, removable black blindfold + glowing Six Eyes + Infinity Aura
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.13, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0x090D16, roughness: 0.6 }));
      collar.position.y = 1.56; body.add(collar);

      const whiteHair = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.45 });
      [[-0.08, 0.18, 0.02, 0.35], [0, 0.21, 0, 0], [0.08, 0.18, 0.02, -0.35], [-0.11, 0.14, -0.04, 0.6], [0.11, 0.14, -0.04, -0.6], [0, 0.17, -0.09, 0]].forEach(([sx, sy, sz, rz]) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.20, 5), whiteHair);
        sp.position.set(sx, sy, sz); sp.rotation.z = rz; rig.headGrp.add(sp);
      });

      const blindfold = new THREE.Mesh(
        new THREE.CylinderGeometry(0.145, 0.145, 0.075, 14),
        new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.85 })
      );
      blindfold.position.y = 0.025;
      rig.headGrp.add(blindfold);

      // Glowing Six Eyes underneath the blindfold
      const sixEyes = new THREE.Group();
      [-0.044, 0.044].forEach((ex) => {
        const e = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
        e.position.set(ex, 0.025, 0.122);
        sixEyes.add(e);
      });
      sixEyes.visible = false;
      rig.headGrp.add(sixEyes);

      // Subtle Infinity Spatial Barrier Aura
      const infAura = new THREE.Mesh(
        new THREE.SphereGeometry(1.45, 20, 14),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.09, wireframe: true, depthWrite: false })
      );
      infAura.position.y = 1.05;
      rig.root.add(infAura);

      animeData.blindfold = blindfold;
      animeData.sixEyes = sixEyes;
      animeData.infinityAura = infAura;
    } else if (hero.id === 'luffy') {
      // Iconic Yellow Straw Hat with Red Band + Chest Scar + Gear 5 White Steam Scarf
      const strawMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.72 });
      const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.55 });
      const hatGrp = new THREE.Group();
      hatGrp.position.set(0, 0.11, -0.01);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.025, 18), strawMat);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), strawMat);
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.172, 0.045, 16), ribbonMat);
      ribbon.position.y = 0.025;
      hatGrp.add(brim, dome, ribbon);
      rig.headGrp.add(hatGrp);

      // Open vest chest stripe
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.04), new THREE.MeshStandardMaterial({ color: hero.skin, roughness: 0.65 }));
      chest.position.set(0, 1.28, 0.155); body.add(chest);

      // Gear 5 Floating White Cloud Hagoromo Scarf
      const hagoromo = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.075, 10, 22),
        new THREE.MeshBasicMaterial({ color: 0xF8FAFC, transparent: true, opacity: 0.88 })
      );
      hagoromo.position.set(0, 1.56, -0.10);
      hagoromo.rotation.x = 0.55;
      hagoromo.visible = false;
      body.add(hagoromo);

      animeData.hatGrp = hatGrp;
      animeData.hagoromo = hagoromo;
    }

    rig.animeData = animeData;
    rig.root.scale.setScalar(hero.scale || 1.0);
    return rig;
  }

  // =====================================================================
  // MAIN ANIME PHYSICS & ABILITY CONTROLLER
  // =====================================================================
  const Anime = {
    roster: ANIME_ROSTER,
    scene: null,

    // Transformation states
    gokuSSJ: false,
    narutoKurama: false,
    luffyGear5: false,

    // 1. Goku Kamehameha Active State
    kame: null,

    // 2. Naruto Shadow Clones & Rasengan Dash
    clones: [],
    rasengan: null,
    smokes: [],

    // 3. Gojo Hollow Purple & Unlimited Void Domain Expansion
    hollowPurple: null,
    domain: {
      active: false,
      timer: 0,
      center: new THREE.Vector3(),
      radius: 48,
      mesh: null,
      frozenRings: []
    },

    // 4. Luffy Elastic Rubber Stretch Arm
    rubberArm: null,

    init(scene) {
      this.scene = scene;
      this.gokuSSJ = false;
      this.narutoKurama = false;
      this.luffyGear5 = false;
      this.kame = null;
      this.clones = [];
      this.rasengan = null;
      this.smokes = [];
      this.hollowPurple = null;
      this.rubberArm = null;
      this.domain.active = false;
      this.domain.timer = 0;
    },

    isAnimeHero(hero) {
      return !!(hero && hero.universe === 'Anime');
    },

    clearHollowPurple() {
      if (!this.hollowPurple) return;
      const hp = this.hollowPurple;
      if (hp.blueOrb) { if (K.Perf) K.Perf.disposeObject(hp.blueOrb); else this.scene.remove(hp.blueOrb); }
      if (hp.redOrb) { if (K.Perf) K.Perf.disposeObject(hp.redOrb); else this.scene.remove(hp.redOrb); }
      if (hp.purpleMesh) { if (K.Perf) K.Perf.disposeObject(hp.purpleMesh); else this.scene.remove(hp.purpleMesh); }
      this.hollowPurple = null;
      if (!this.domain.active && K.Player.rig && K.Player.rig.animeData && K.Player.rig.animeData.blindfold) {
        K.Player.rig.animeData.blindfold.visible = true;
        K.Player.rig.animeData.sixEyes.visible = false;
      }
    },

    resetAllEffects() {
      this.clearKamehameha();
      this.clearRasengan();
      this.clearRubberArm();
      this.clearClones();
      this.clearHollowPurple();
      if (this.domain && this.domain.active) this.endDomainExpansion();
      for (let i = this.smokes.length - 1; i >= 0; i--) {
        if (K.Perf) K.Perf.disposeObject(this.smokes[i].mesh); else this.scene.remove(this.smokes[i].mesh);
      }
      this.smokes = [];
    },

    onHeroChanged(newHero) {
      // Cleanly reset character-specific physics states on swap
      this.clearKamehameha();
      this.clearRasengan();
      this.clearRubberArm();
      this.clearClones();
      this.clearHollowPurple();
      if (this.domain.active && (!newHero || newHero.id !== 'gojo')) {
        this.endDomainExpansion();
      }
      this.gokuSSJ = false;
      this.narutoKurama = false;
      this.luffyGear5 = false;
      this.syncTransformHUD();
    },

    getSpeedBonus(hero) {
      if (!hero) return 1.0;
      if (hero.id === 'goku' && this.gokuSSJ) return 1.42;
      if (hero.id === 'naruto' && this.narutoKurama) return 1.35;
      if (hero.id === 'luffy' && this.luffyGear5) return 1.35;
      return 1.0;
    },

    getJumpBonus(hero) {
      if (!hero) return 1.0;
      if (hero.id === 'goku' && this.gokuSSJ) return 1.35;
      if (hero.id === 'luffy' && this.luffyGear5) return 1.45;
      return 1.0;
    },

    // True Physics Freeze Check used by Traffic, Police, NPCs & Physics!
    isFrozenAt(x, z) {
      if (!this.domain.active) return false;
      return Math.hypot(x - this.domain.center.x, z - this.domain.center.z) <= this.domain.radius;
    },

    syncTransformHUD() {
      const hero = K.Superheroes ? K.Superheroes.getActiveHero() : null;
      const isSalman = !!(hero && hero.id === 'salman_khan');
      const isAnime = this.isAnimeHero(hero);
      const hasSpecial = isAnime || isSalman;
      const tBtn = document.getElementById('gadget-anime-transform-btn');
      const mBtn = document.getElementById('t-anime-transform');
      if (tBtn) {
        tBtn.classList.toggle('d-none', !hasSpecial);
        if (hasSpecial) {
          let active = false;
          if (isSalman) active = !!(K.Superheroes && K.Superheroes.bhaijaanShirtless);
          else if (hero.id === 'goku') active = this.gokuSSJ;
          else if (hero.id === 'naruto') active = this.clones.length > 0;
          else if (hero.id === 'gojo') active = this.domain.active;
          else if (hero.id === 'luffy') active = this.luffyGear5;
          tBtn.classList.toggle('active', active);
          tBtn.innerHTML = `<i class="bi bi-fire text-warning"></i> ${hero.transformName} [N]`;
        }
      }
      if (mBtn) mBtn.classList.toggle('d-none', !hasSpecial);
    },

    // =====================================================================
    // SECONDARY ABILITY / TRANSFORMATION [N]
    // =====================================================================
    triggerTransform() {
      const hero = K.Superheroes ? K.Superheroes.getActiveHero() : null;
      if (hero && hero.id === 'salman_khan' && K.Superheroes && K.Superheroes.triggerBhaijaanSpecial) {
        K.Superheroes.triggerBhaijaanSpecial();
        this.syncTransformHUD();
        return;
      }
      if (!this.isAnimeHero(hero)) {
        K.UI.showToast('Switch to Salman Khan, Goku, Naruto, Gojo, or Luffy to use [N] Special!');
        return;
      }
      if (K.Player.currentVehicle || (K.Combat && K.Combat.droneActive)) {
        K.UI.showToast('Exit vehicle/drone first!');
        return;
      }

      if (hero.id === 'goku') {
        this.gokuSSJ = !this.gokuSSJ;
        const ad = K.Player.rig && K.Player.rig.animeData;
        if (ad && ad.hairMat) {
          ad.hairMat.color.setHex(this.gokuSSJ ? 0xFDE047 : 0x111827);
          ad.hairMat.emissive = new THREE.Color(this.gokuSSJ ? 0xF59E0B : 0x000000);
          ad.hairMat.emissiveIntensity = this.gokuSSJ ? 0.55 : 0;
        }
        if (ad && ad.ssjAura) ad.ssjAura.visible = this.gokuSSJ;
        if (this.gokuSSJ) {
          K.AudioFX.animeKiCharge();
          K.Superheroes.spawnPulseRing(K.Player.position, 0xFACC15, 11);
          K.Superheroes.applyAreaImpact(K.Player.position, 9.5, 0, 0);
          K.Physics.triggerShake(0.55);
          K.UI.showToast('SUPER SAIYAN ACTIVATED! Golden Ki Aura + Flight Speed Boost!');
        } else {
          K.UI.showToast('Returned to Base Goku.');
        }
        this.syncTransformHUD();
        return;
      }

      if (hero.id === 'naruto') {
        this.spawnShadowClones();
        this.narutoKurama = true;
        const ad = K.Player.rig && K.Player.rig.animeData;
        if (ad && ad.kuramaAura) ad.kuramaAura.visible = true;
        this.syncTransformHUD();
        return;
      }

      if (hero.id === 'gojo') {
        if (this.domain.active) this.endDomainExpansion();
        else this.startDomainExpansion();
        this.syncTransformHUD();
        return;
      }

      if (hero.id === 'luffy') {
        this.luffyGear5 = !this.luffyGear5;
        const ad = K.Player.rig && K.Player.rig.animeData;
        if (ad && ad.hagoromo) ad.hagoromo.visible = this.luffyGear5;
        if (K.Player.rig) {
          K.Player.rig.body.traverse((obj) => {
            if (obj.isMesh && obj.material && obj.material.color && obj !== ad.hagoromo) {
              if (this.luffyGear5) {
                obj.userData.origHex = obj.userData.origHex ?? obj.material.color.getHex();
                if (obj.userData.origHex === 0x111827 || obj.userData.origHex === 0xDC2626) {
                  obj.material.color.setHex(0xF8FAFC);
                }
              } else if (obj.userData.origHex !== undefined) {
                obj.material.color.setHex(obj.userData.origHex);
              }
            }
          });
        }
        if (this.luffyGear5) {
          K.AudioFX.heroTransform();
          K.Superheroes.spawnPulseRing(K.Player.position, 0xF8FAFC, 10);
          K.UI.showToast('GEAR 5 — SUN GOD NIKA! Elastic Bounce + Giant 20m Stretch Punch!');
        } else {
          K.UI.showToast('Returned to Classic Straw Hat Luffy.');
        }
        this.syncTransformHUD();
      }
    },

    // =====================================================================
    // PRIMARY ANIME SUPERPOWER [Z]
    // =====================================================================
    triggerAnimePower(hero) {
      if (hero.id === 'goku') { this.startKamehameha(); return true; }
      if (hero.id === 'naruto') { this.startRasenganDash(); return true; }
      if (hero.id === 'gojo') { this.startHollowPurple(); return true; }
      if (hero.id === 'luffy') { this.startRubberStretchPunch(); return true; }
      return false;
    },

    // ---------------------------------------------------------------------
    // 1. GOKU: 2-PHASE KAMEHAMEHA BEAM WITH CONTINUOUS RAY-CYLINDER PHYSICS
    // ---------------------------------------------------------------------
    startKamehameha() {
      if (this.kame) return;
      K.AudioFX.animeKiCharge();
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xE0F2FE })
      );
      const outerOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending })
      );
      const grp = new THREE.Group();
      grp.add(orb, outerOrb);
      this.scene.add(grp);

      this.kame = {
        phase: 'charge',
        timer: 0.85,
        chargeGrp: grp,
        beamGrp: null,
        rings: [],
        origin: K.Player.position.clone(),
        dir: new THREE.Vector3(Math.sin(K.Player.rotationY), 0, Math.cos(K.Player.rotationY)).normalize(),
        beamLength: 44
      };
      K.UI.showToast('GOKU: KA... ME... HA... ME...');
    },

    clearKamehameha() {
      if (!this.kame) return;
      if (this.kame.chargeGrp) { if (K.Perf) K.Perf.disposeObject(this.kame.chargeGrp); else this.scene.remove(this.kame.chargeGrp); }
      if (this.kame.beamGrp) { if (K.Perf) K.Perf.disposeObject(this.kame.beamGrp); else this.scene.remove(this.kame.beamGrp); }
      this.kame = null;
    },

    // ---------------------------------------------------------------------
    // 2. NARUTO: SHADOW CLONES + RASENGAN VORTEX DASH
    // ---------------------------------------------------------------------
    spawnSmokePoof(pos) {
      for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.32 + Math.random() * 0.25, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xF1F5F9, transparent: true, opacity: 0.85 })
        );
        m.position.set(pos.x + (Math.random() - 0.5) * 0.9, pos.y + 0.5 + Math.random() * 0.9, pos.z + (Math.random() - 0.5) * 0.9);
        this.scene.add(m);
        this.smokes.push({ mesh: m, life: 0.65, vel: new THREE.Vector3((Math.random() - 0.5) * 2.4, 1.5, (Math.random() - 0.5) * 2.4) });
      }
    },

    spawnShadowClones() {
      this.clearClones();
      K.AudioFX.animeNinjaPoof();
      const narutoSpec = ANIME_ROSTER.find((h) => h.id === 'naruto');
      const offsets = [[-2.0, -1.2], [2.0, -1.2], [-3.4, -2.8], [3.4, -2.8]];
      const yaw = K.Player.rotationY;

      offsets.forEach(([ox, oz], idx) => {
        const worldOff = new THREE.Vector3(ox, 0, oz).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
        const startPos = K.Player.position.clone().add(worldOff);
        startPos.y = 0;
        K.Physics.resolveCircleWorld(startPos, 0.36, null);

        const rig = buildAnimeRig(narutoSpec);
        rig.root.position.copy(startPos);
        this.scene.add(rig.root);
        this.spawnSmokePoof(startPos);

        this.clones.push({
          rig,
          pos: startPos,
          vel: new THREE.Vector3(),
          vy: 0,
          formOff: new THREE.Vector3(ox, 0, oz),
          walkCycle: idx * 1.4,
          life: 24.0,
          dashing: false
        });
      });
      K.UI.showToast('KAGE BUNSHIN NO JUTSU! 4 Shadow Clones sprinting beside you!');
    },

    clearClones() {
      for (let i = 0; i < this.clones.length; i++) {
        this.spawnSmokePoof(this.clones[i].pos);
        if (K.Perf) K.Perf.disposeObject(this.clones[i].rig.root); else this.scene.remove(this.clones[i].rig.root);
      }
      this.clones = [];
    },

    startRasenganDash() {
      if (this.rasengan) return;
      K.AudioFX.animeKiCharge();
      // Auto-summon Shadow Clones if none active for cinematic tandem rush
      if (this.clones.length === 0) this.spawnShadowClones();

      const rGrp = new THREE.Group();
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
      );
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 8, 20), new THREE.MeshBasicMaterial({ color: 0xBAE6FD }));
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 20), new THREE.MeshBasicMaterial({ color: 0x7DD3FC }));
      ring2.rotation.x = Math.PI / 2;
      rGrp.add(core, shell, ring1, ring2);
      this.scene.add(rGrp);

      const yaw = K.Player.rotationY;
      this.rasengan = {
        mesh: rGrp,
        ring1, ring2,
        dir: new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).normalize(),
        timer: 0.72,
        detonated: false
      };
      this.clones.forEach((c) => { c.dashing = true; });
      K.UI.showToast('NARUTO: RASENGAN DASH!!');
    },

    detonateRasengan(pos, dir) {
      K.AudioFX.heroShockwave();
      K.Physics.triggerShake(0.72);
      K.Superheroes.spawnPulseRing(pos, 0x38BDF8, 13);
      if (K.Combat) K.Combat.checkSmashRadius(pos, 7.5, dir.clone().multiplyScalar(22));

      // Spiraling Vortex Impulse Physics on all nearby vehicles & police!
      const allV = K.Player.vehicles.concat(K.Traffic.vehicles).concat(K.PoliceSystem.cruisers);
      for (let i = 0; i < allV.length; i++) {
        const v = allV[i];
        if (v.isTrain) continue;
        const dx = v.position.x - pos.x, dz = v.position.z - pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 12.5) {
          const nx = dx / (d || 1), nz = dz / (d || 1);
          // Tangential swirl vector (-nz, nx) + radial blast!
          const power = (1 - d / 12.5) * 26;
          v.vel.x += (nx * 0.75 - nz * 0.65) * power + dir.x * 12;
          v.vel.z += (nz * 0.75 + nx * 0.65) * power + dir.z * 12;
          v.vy = Math.max(v.vy || 0, 8.2);
          v.rotationY += 1.4;
          if (v.isTraffic) v.stunTimer = 2.4;
        }
      }
      K.NPCs.ambientList.forEach((hum) => {
        const dx = hum.pos.x - pos.x, dz = hum.pos.z - pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 11 && hum.knockdownTimer <= 0) {
          hum.knockdownTimer = 5.5;
          hum.vel.set((dx / (d || 1)) * 15, 0, (dz / (d || 1)) * 15);
          hum.vy = 7.5; hum.tumbleSpeed = 16;
          K.Physics.spawnCashDrop(hum.pos.x, hum.pos.z, 40);
        }
      });
      this.clones.forEach((c) => { c.dashing = false; });
    },

    clearRasengan() {
      if (!this.rasengan) return;
      if (K.Perf) K.Perf.disposeObject(this.rasengan.mesh); else this.scene.remove(this.rasengan.mesh);
      this.rasengan = null;
    },

    // ---------------------------------------------------------------------
    // 3. GOJO: HOLLOW PURPLE (BLUE + RED CONVERGENCE) & DOMAIN EXPANSION
    // ---------------------------------------------------------------------
    startHollowPurple() {
      if (this.hollowPurple) return;
      K.AudioFX.animeKiCharge();
      const yaw = K.Player.rotationY;
      const fx = Math.sin(yaw), fz = Math.cos(yaw);

      const blueOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8 })
      );
      const redOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xEF4444 })
      );
      this.scene.add(blueOrb, redOrb);

      const ad = K.Player.rig && K.Player.rig.animeData;
      if (ad && ad.blindfold && ad.sixEyes) {
        ad.blindfold.visible = false; ad.sixEyes.visible = true;
      }

      this.hollowPurple = {
        phase: 'converge',
        timer: 0.72,
        angle: 0,
        blueOrb, redOrb,
        purpleMesh: null,
        pos: new THREE.Vector3(K.Player.position.x + fx * 2.5, K.Player.position.y + 1.5, K.Player.position.z + fz * 2.5),
        dir: new THREE.Vector3(fx, 0, fz).normalize()
      };
      K.UI.showToast('GOJO: Lapse Blue + Reversal Red... HOLLOW PURPLE!!');
    },

    startDomainExpansion() {
      K.AudioFX.animeDomainOpen();
      K.Physics.triggerShake(0.55);
      const center = K.Player.position.clone();
      const domGrp = new THREE.Group();
      domGrp.position.set(center.x, 0, center.z);

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(this.domain.radius, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x090418, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false })
      );
      const wire = new THREE.Mesh(
        new THREE.SphereGeometry(this.domain.radius - 0.4, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x818CF8, transparent: true, opacity: 0.22, wireframe: true, depthWrite: false })
      );
      const voidRing = new THREE.Mesh(
        new THREE.TorusGeometry(16, 0.35, 10, 48),
        new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.75 })
      );
      voidRing.position.y = 18; voidRing.rotation.x = Math.PI / 2.6;

      // Floating Infinite Void Stars inside the Dome
      const starGeo = new THREE.BufferGeometry();
      const starPts = [];
      for (let i = 0; i < 160; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 6 + Math.random() * (this.domain.radius - 8);
        starPts.push(Math.cos(a) * r, 2 + Math.random() * 34, Math.sin(a) * r);
      }
      starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPts, 3));
      const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xE0F2FE, size: 0.55 }));

      domGrp.add(dome, wire, voidRing, stars);
      domGrp.scale.setScalar(0.05);
      this.scene.add(domGrp);

      // Reveal Gojo's glowing Six Eyes
      const ad = K.Player.rig && K.Player.rig.animeData;
      if (ad && ad.blindfold && ad.sixEyes) {
        ad.blindfold.visible = false; ad.sixEyes.visible = true;
      }

      this.domain.active = true;
      this.domain.timer = 9.0;
      this.domain.center.copy(center);
      this.domain.mesh = domGrp;
      this.domain.voidRing = voidRing;

      // Slight eerie levitation lift on frozen vehicles inside Domain!
      const allV = K.Traffic.vehicles.concat(K.PoliceSystem.cruisers);
      allV.forEach((v) => {
        if (!v.isTrain && this.isFrozenAt(v.position.x, v.position.z)) {
          v.position.y = Math.max(v.position.y, 1.35);
        }
      });

      const overlay = document.getElementById('domain-overlay');
      if (overlay) overlay.classList.remove('d-none');
      K.UI.showToast('DOMAIN EXPANSION: UNLIMITED VOID! Traffic & KTR Patrol frozen mid-air for 9s!');
    },

    endDomainExpansion() {
      if (!this.domain.active) return;
      this.domain.active = false;
      this.domain.timer = 0;
      if (this.domain.mesh) {
        if (K.Perf) K.Perf.disposeObject(this.domain.mesh); else this.scene.remove(this.domain.mesh);
        this.domain.mesh = null;
      }
      const ad = K.Player.rig && K.Player.rig.animeData;
      if (ad && ad.blindfold && ad.sixEyes) {
        ad.blindfold.visible = true; ad.sixEyes.visible = false;
      }
      const overlay = document.getElementById('domain-overlay');
      if (overlay) overlay.classList.add('d-none');
      K.Superheroes.spawnPulseRing(this.domain.center, 0x818CF8, 22);
      K.UI.showToast('Domain Expansion collapsed — Time resumed in Kalupur!');
    },

    // ---------------------------------------------------------------------
    // 4. LUFFY: ELASTIC RUBBER STRETCH PUNCH (GOMU GOMU NO PISTOL / BAZOOKA)
    // ---------------------------------------------------------------------
    startRubberStretchPunch() {
      if (this.rubberArm) return;
      K.AudioFX.animeRubberSnap();
      const yaw = K.Player.rotationY;
      const isG5 = this.luffyGear5;

      const armMat = new THREE.MeshStandardMaterial({
        color: isG5 ? 0xF8FAFC : 0xF1C27D, roughness: 0.5
      });
      const fistMat = new THREE.MeshStandardMaterial({
        color: isG5 ? 0xFFFFFF : 0x1E1B24, // Armament Haki black or Gear 5 Giant White Fist!
        metalness: isG5 ? 0.25 : 0.72,
        roughness: 0.28
      });

      const grp = new THREE.Group();
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(isG5 ? 0.14 : 0.085, isG5 ? 0.14 : 0.085, 1.0, 10), armMat);
      seg.rotation.x = Math.PI / 2;
      seg.position.z = 0.5;
      const fist = new THREE.Mesh(new THREE.SphereGeometry(isG5 ? 0.85 : 0.42, 14, 12), fistMat);
      fist.scale.set(1.05, 0.95, 1.2);
      fist.castShadow = true;
      grp.add(seg, fist);
      this.scene.add(grp);

      this.rubberArm = {
        grp, seg, fist,
        dir: new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).normalize(),
        yaw,
        ext: 0.5,
        vel: isG5 ? 78 : 64,
        maxExt: isG5 ? 20.0 : 15.5,
        phase: 'extend', // 'extend' -> 'recoil'
        hitSet: new Set()
      };
      K.UI.showToast(isG5 ? 'LUFFY: GOMU GOMU NO GIGANT PISTOL (GEAR 5)!!' : 'LUFFY: GOMU GOMU NO PISTOL!!');
    },

    clearRubberArm() {
      if (!this.rubberArm) return;
      if (K.Perf) K.Perf.disposeObject(this.rubberArm.grp); else this.scene.remove(this.rubberArm.grp);
      this.rubberArm = null;
    },

    // =====================================================================
    // PER-FRAME ACCURATE PHYSICS SIMULATION LOOP
    // =====================================================================
    update(dt, t) {
      const hero = K.Superheroes ? K.Superheroes.getActiveHero() : null;
      const pPos = K.Player.position;

      // Update Ninja Smoke Puffs
      for (let i = this.smokes.length - 1; i >= 0; i--) {
        const sm = this.smokes[i];
        sm.life -= dt;
        sm.mesh.position.addScaledVector(sm.vel, dt);
        sm.mesh.scale.addScalar(dt * 2.2);
        sm.mesh.material.opacity = Math.max(0, sm.life * 1.4);
        if (sm.life <= 0) {
          if (K.Perf) K.Perf.disposeObject(sm.mesh); else this.scene.remove(sm.mesh);
          this.smokes.splice(i, 1);
        }
      }

      // Passive Hero Visuals & Physics
      if (hero && K.Player.rig && K.Player.rig.animeData) {
        const ad = K.Player.rig.animeData;
        if (hero.id === 'goku' && this.gokuSSJ && ad.ssjAura) {
          ad.ssjAura.rotation.y += dt * 5.2;
          const pulse = 1 + Math.sin(t * 18) * 0.08;
          ad.ssjAura.scale.set(pulse, 1 + Math.sin(t * 14) * 0.05, pulse);
          if (Math.random() < 0.55) {
            K.Physics.spawnDust(pPos.x + (Math.random() - 0.5) * 1.1, pPos.y + 0.3, pPos.z + (Math.random() - 0.5) * 1.1, 0xFACC15);
          }
        }
        if (hero.id === 'naruto' && this.narutoKurama && ad.kuramaAura) {
          ad.kuramaAura.rotation.y -= dt * 4.5;
        }
        if (hero.id === 'luffy' && this.luffyGear5 && ad.hagoromo) {
          ad.hagoromo.rotation.z = Math.sin(t * 5) * 0.25;
          ad.hagoromo.position.y = 1.56 + Math.sin(t * 6) * 0.06;
        }
        if (hero.id === 'gojo' && ad.infinityAura) {
          ad.infinityAura.rotation.y += dt * 0.9;
          // PASSIVE INFINITY BARRIER: Asymptotically halts speeding cars/police before they touch Gojo!
          if (!K.Player.currentVehicle) {
            const threats = K.Traffic.vehicles.concat(K.PoliceSystem.cruisers);
            for (let i = 0; i < threats.length; i++) {
              const v = threats[i];
              if (v.isTrain) continue;
              const dx = v.position.x - pPos.x, dz = v.position.z - pPos.z;
              const d = Math.hypot(dx, dz);
              if (d < 7.5 && d > 0.1) {
                const damp = Math.pow(0.015, dt * (7.5 / Math.max(2.2, d)));
                v.vel.multiplyScalar(damp);
                if (d < 3.4) {
                  v.position.x = pPos.x + (dx / d) * 3.4;
                  v.position.z = pPos.z + (dz / d) * 3.4;
                  if (Math.random() < 0.35) K.Physics.spawnDust(pPos.x + (dx / d) * 1.6, 0.9, pPos.z + (dz / d) * 1.6, 0x38BDF8);
                }
              }
            }
          }
        }
      }

      // === 1. UPDATE GOKU KAMEHAMEHA ===
      if (this.kame) {
        const km = this.kame;
        km.timer -= dt;
        const yaw = K.Player.rotationY;
        const fx = Math.sin(yaw), fz = Math.cos(yaw);
        km.dir.set(fx, 0, fz).normalize();

        if (km.phase === 'charge') {
          if (K.Player.rig) {
            K.Player.rig.leftArm.shoulder.rotation.x = 0.65;
            K.Player.rig.rightArm.shoulder.rotation.x = 0.65;
          }
          const prog = 1 - Math.max(0, km.timer / 0.85);
          km.chargeGrp.position.set(pPos.x - fz * 0.45, pPos.y + 1.12, pPos.z + fx * 0.45);
          km.chargeGrp.scale.setScalar(0.5 + prog * 2.2);
          if (Math.random() < 0.7) {
            K.Physics.spawnDust(pPos.x + (Math.random() - 0.5) * 3, pPos.y + 0.4, pPos.z + (Math.random() - 0.5) * 3, 0x38BDF8);
          }

          if (km.timer <= 0) {
            // Transition to FIRING PHASE!
            km.phase = 'fire';
            km.timer = 1.4;
            if (K.Perf) K.Perf.disposeObject(km.chargeGrp); else this.scene.remove(km.chargeGrp); km.chargeGrp = null;
            K.AudioFX.animeBeamBlast();
            K.Physics.triggerShake(0.8);

            const bGrp = new THREE.Group();
            const core = new THREE.Mesh(
              new THREE.CylinderGeometry(0.45, 0.58, km.beamLength, 14),
              new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
            );
            core.rotation.x = Math.PI / 2; core.position.z = km.beamLength / 2;
            const sheath = new THREE.Mesh(
              new THREE.CylinderGeometry(1.05, 1.35, km.beamLength, 16),
              new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending, depthWrite: false })
            );
            sheath.rotation.x = Math.PI / 2; sheath.position.z = km.beamLength / 2;
            const muzzle = new THREE.Mesh(
              new THREE.SphereGeometry(1.35, 14, 12),
              new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
            );
            bGrp.add(core, sheath, muzzle);

            km.rings = [];
            for (let r = 0; r < 5; r++) {
              const rg = new THREE.Mesh(
                new THREE.TorusGeometry(1.45, 0.14, 8, 20),
                new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.78 })
              );
              rg.position.z = r * 8.5;
              bGrp.add(rg);
              km.rings.push(rg);
            }
            this.scene.add(bGrp);
            km.beamGrp = bGrp;
            K.UI.showToast('HAAAAAAA!!');
          }
        } else if (km.phase === 'fire') {
          if (K.Player.rig) {
            K.Player.rig.leftArm.shoulder.rotation.x = -1.55;
            K.Player.rig.rightArm.shoulder.rotation.x = -1.55;
          }
          km.origin.set(pPos.x + fx * 1.1, pPos.y + 1.28, pPos.z + fz * 1.1);
          km.beamGrp.position.copy(km.origin);
          km.beamGrp.rotation.y = yaw;
          const fade = Math.min(1, km.timer * 2.5);
          km.beamGrp.scale.set(fade, fade, 1);

          km.rings.forEach((rg) => {
            rg.position.z = (rg.position.z + dt * 52) % km.beamLength;
          });

          // Continuous Ray-Cylinder Physics Impulse along the 44m beam!
          const ox = km.origin.x, oz = km.origin.z, dx = km.dir.x, dz = km.dir.z;
          const cityVehs = K.Player.getActiveCityVehicles ? K.Player.getActiveCityVehicles() : K.Player.vehicles;
          const allV = cityVehs.concat(K.Traffic.vehicles).concat(K.PoliceSystem.cruisers);
          for (let i = 0; i < allV.length; i++) {
            const v = allV[i];
            if (v.isTrain) continue;
            const vx = v.position.x - ox, vz = v.position.z - oz;
            const proj = vx * dx + vz * dz;
            if (proj > 0 && proj < km.beamLength) {
              const perp = Math.abs(vx * (-dz) + vz * dx);
              if (perp < 3.6) {
                v.vel.x += dx * 52 * dt;
                v.vel.z += dz * 52 * dt;
                v.vy = Math.max(v.vy || 0, 5.2);
                if (v.isTraffic) v.stunTimer = 2.5;
              }
            }
          }
          // Smash destructibles along ray
          if (K.Combat) {
            for (let s = 3; s <= km.beamLength; s += 5) {
              K.Combat.checkSmashRadius(new THREE.Vector3(ox + dx * s, 1.2, oz + dz * s), 2.5, km.dir.clone().multiplyScalar(28));
            }
          }
          const hpPeds = (K.World && K.World.isDubai() && K.Dubai) ? (K.Dubai.citizens || []) : K.NPCs.ambientList;
          hpPeds.forEach((hum) => {
            const vx = hum.pos.x - ox, vz = hum.pos.z - oz;
            const proj = vx * dx + vz * dz;
            if (proj > 0 && proj < km.beamLength && Math.abs(vx * (-dz) + vz * dx) < 2.8 && hum.knockdownTimer <= 0) {
              hum.knockdownTimer = 5.5;
              hum.vel.set(dx * 18, 0, dz * 18);
              hum.vy = 6.5; hum.tumbleSpeed = 14;
              K.Physics.spawnCashDrop(hum.pos.x, hum.pos.z, 35);
            }
          });

          if (km.timer <= 0) this.clearKamehameha();
        }
      }

      // === 2. UPDATE NARUTO SHADOW CLONES & RASENGAN DASH ===
      if (this.rasengan) {
        const rs = this.rasengan;
        rs.timer -= dt;
        rs.ring1.rotation.z += dt * 24;
        rs.ring2.rotation.y += dt * 28;

        // Propel Naruto forward during dash
        const dashSpd = 26;
        K.Player.vel.x = rs.dir.x * dashSpd;
        K.Player.vel.z = rs.dir.z * dashSpd;
        K.Player.position.x += rs.dir.x * dashSpd * dt * 0.45;
        K.Player.position.z += rs.dir.z * dashSpd * dt * 0.45;

        const rPos = new THREE.Vector3(
          K.Player.position.x + rs.dir.x * 0.95,
          K.Player.position.y + 1.15,
          K.Player.position.z + rs.dir.z * 0.95
        );
        rs.mesh.position.copy(rPos);
        if (Math.random() < 0.65) K.Physics.spawnDust(rPos.x, rPos.y, rPos.z, 0x7DD3FC);

        // Check direct impact against vehicles/police/destructibles
        let collided = false;
        const allV = K.Traffic.vehicles.concat(K.PoliceSystem.cruisers);
        for (let i = 0; i < allV.length; i++) {
          if (Math.hypot(rPos.x - allV[i].position.x, rPos.z - allV[i].position.z) < 2.6) {
            collided = true; break;
          }
        }
        if (collided || rs.timer <= 0) {
          this.detonateRasengan(rPos, rs.dir);
          this.clearRasengan();
        }
      }

      // Update autonomous Shadow Clones with real collision & tackle physics
      for (let i = this.clones.length - 1; i >= 0; i--) {
        const cl = this.clones[i];
        cl.life -= dt;
        if (cl.life <= 0) {
          this.spawnSmokePoof(cl.pos);
          if (K.Perf) K.Perf.disposeObject(cl.rig.root); else this.scene.remove(cl.rig.root);
          this.clones.splice(i, 1);
          continue;
        }

        const worldGoal = K.Player.position.clone().add(
          cl.formOff.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), K.Player.rotationY)
        );
        const dx = worldGoal.x - cl.pos.x, dz = worldGoal.z - cl.pos.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 32) {
          cl.pos.copy(worldGoal); cl.pos.y = 0;
        } else if (dist > 0.45) {
          const spd = cl.dashing ? 22 : Math.min(16, 4.2 + dist * 2.6);
          cl.vel.x += ((dx / dist) * spd - cl.vel.x) * Math.min(1, dt * 10);
          cl.vel.z += ((dz / dist) * spd - cl.vel.z) * Math.min(1, dt * 10);
          cl.pos.x += cl.vel.x * dt;
          cl.pos.z += cl.vel.z * dt;
          cl.rig.root.rotation.y = Math.atan2(dx, dz);
          cl.walkCycle += dt * (spd * 2.1);
          const sw = Math.sin(cl.walkCycle) * 0.62;
          cl.rig.leftLeg.hip.rotation.x = sw; cl.rig.rightLeg.hip.rotation.x = -sw;
          cl.rig.leftArm.shoulder.rotation.x = 0.85; cl.rig.rightArm.shoulder.rotation.x = 0.85; // Naruto ninja run arms back!
        } else {
          cl.rig.leftLeg.hip.rotation.x = 0; cl.rig.rightLeg.hip.rotation.x = 0;
          cl.rig.leftArm.shoulder.rotation.x = 0; cl.rig.rightArm.shoulder.rotation.x = 0;
        }

        // Mirror Naruto's jump height & resolve building collisions
        cl.pos.y += (K.Player.position.y - cl.pos.y) * Math.min(1, dt * 8);
        K.Physics.resolveCircleWorld(cl.pos, 0.36, cl.vel);
        cl.rig.root.position.copy(cl.pos);

        // Clone Tackle Impact on Police Cruisers & Props
        let popped = false;
        for (let p = 0; p < K.PoliceSystem.cruisers.length; p++) {
          const pc = K.PoliceSystem.cruisers[p];
          if (Math.hypot(cl.pos.x - pc.position.x, cl.pos.z - pc.position.z) < 2.2) {
            pc.vel.x += cl.vel.x * 1.4; pc.vel.z += cl.vel.z * 1.4; pc.vy = 4.5;
            K.AudioFX.animeNinjaPoof();
            popped = true; break;
          }
        }
        if (popped) {
          this.spawnSmokePoof(cl.pos);
          if (K.Perf) K.Perf.disposeObject(cl.rig.root); else this.scene.remove(cl.rig.root);
          this.clones.splice(i, 1);
        }
      }

      // === 3. UPDATE GOJO HOLLOW PURPLE & DOMAIN EXPANSION ===
      if (this.hollowPurple) {
        const hp = this.hollowPurple;
        hp.timer -= dt;
        if (hp.phase === 'converge') {
          const prog = 1 - Math.max(0, hp.timer / 0.72);
          hp.angle += dt * (8 + prog * 18);
          const sep = (1 - prog) * 2.2;
          const center = new THREE.Vector3(
            K.Player.position.x + hp.dir.x * 2.6,
            K.Player.position.y + 1.55,
            K.Player.position.z + hp.dir.z * 2.6
          );
          hp.blueOrb.position.set(center.x + Math.cos(hp.angle) * sep, center.y + Math.sin(hp.angle) * sep * 0.4, center.z + Math.sin(hp.angle) * sep);
          hp.redOrb.position.set(center.x - Math.cos(hp.angle) * sep, center.y - Math.sin(hp.angle) * sep * 0.4, center.z - Math.sin(hp.angle) * sep);

          if (hp.timer <= 0) {
            if (K.Perf) { K.Perf.disposeObject(hp.blueOrb); K.Perf.disposeObject(hp.redOrb); } else this.scene.remove(hp.blueOrb, hp.redOrb);
            hp.phase = 'travel';
            hp.timer = 3.2;
            hp.pos.copy(center);

            const pGrp = new THREE.Group();
            const core = new THREE.Mesh(new THREE.SphereGeometry(1.55, 20, 14), new THREE.MeshBasicMaterial({ color: 0xF5D0FE }));
            const plasma = new THREE.Mesh(
              new THREE.SphereGeometry(2.35, 20, 14),
              new THREE.MeshBasicMaterial({ color: 0x9333EA, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })
            );
            const ring = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.16, 8, 28), new THREE.MeshBasicMaterial({ color: 0xE879F9 }));
            pGrp.add(core, plasma, ring);
            pGrp.position.copy(hp.pos);
            this.scene.add(pGrp);
            hp.purpleMesh = pGrp;
            hp.ring = ring;
            K.AudioFX.animeBeamBlast();
            K.Physics.triggerShake(0.75);
          }
        } else if (hp.phase === 'travel') {
          hp.pos.addScaledVector(hp.dir, 24 * dt);
          hp.purpleMesh.position.copy(hp.pos);
          hp.purpleMesh.rotation.y += dt * 9;
          hp.ring.rotation.x += dt * 14;
          if (Math.random() < 0.7) K.Physics.spawnDust(hp.pos.x, hp.pos.y, hp.pos.z, 0xC084FC);

          // Gravitational Pull + Erasure Obliteration Physics!
          if (K.Combat) K.Combat.checkSmashRadius(hp.pos, 4.2, hp.dir.clone().multiplyScalar(25));
          const allV = K.Player.vehicles.concat(K.Traffic.vehicles).concat(K.PoliceSystem.cruisers);
          for (let i = 0; i < allV.length; i++) {
            const v = allV[i];
            if (v.isTrain) continue;
            const dx = hp.pos.x - v.position.x, dz = hp.pos.z - v.position.z;
            const d = Math.hypot(dx, dz);
            if (d < 4.2) {
              v.vel.x = hp.dir.x * 26 - (dx / (d || 1)) * 10;
              v.vel.z = hp.dir.z * 26 - (dz / (d || 1)) * 10;
              v.vy = 9.5;
              if (v.isTraffic) v.stunTimer = 2.8;
            } else if (d < 12.0) {
              // Pull inward toward Hollow Purple sphere!
              v.vel.x += (dx / d) * 18 * dt;
              v.vel.z += (dz / d) * 18 * dt;
            }
          }
          K.Physics.props.forEach((pr) => {
            const dx = hp.pos.x - pr.pos.x, dz = hp.pos.z - pr.pos.z;
            const d = Math.hypot(dx, dz);
            if (d < 11) { pr.vel.x += (dx / (d || 1)) * 28 * dt; pr.vel.z += (dz / (d || 1)) * 28 * dt; pr.spin = 18; }
          });
          K.NPCs.ambientList.forEach((hum) => {
            const d = Math.hypot(hp.pos.x - hum.pos.x, hp.pos.z - hum.pos.z);
            if (d < 4.5 && hum.knockdownTimer <= 0) {
              hum.knockdownTimer = 6.0; hum.vel.set(hp.dir.x * 18, 0, hp.dir.z * 18); hum.vy = 8.5; hum.tumbleSpeed = 16;
              K.Physics.spawnCashDrop(hum.pos.x, hum.pos.z, 45);
            }
          });

          if (hp.timer <= 0) {
            if (K.Perf) K.Perf.disposeObject(hp.purpleMesh); else this.scene.remove(hp.purpleMesh);
            this.hollowPurple = null;
            if (!this.domain.active && K.Player.rig && K.Player.rig.animeData && K.Player.rig.animeData.blindfold) {
              K.Player.rig.animeData.blindfold.visible = true;
              K.Player.rig.animeData.sixEyes.visible = false;
            }
          }
        }
      }

      // Domain Expansion Timer & Dome Animation
      if (this.domain.active) {
        this.domain.timer -= dt;
        if (this.domain.mesh) {
          const curS = this.domain.mesh.scale.x;
          this.domain.mesh.scale.setScalar(curS + (1 - curS) * Math.min(1, dt * 8));
          this.domain.voidRing.rotation.z += dt * 0.9;
        }
        const tEl = document.getElementById('domain-timer-val');
        if (tEl) tEl.textContent = `${Math.max(0, this.domain.timer).toFixed(1)}s`;
        if (this.domain.timer <= 0) this.endDomainExpansion();
      }

      // === 4. UPDATE LUFFY ELASTIC RUBBER STRETCH PUNCH ===
      if (this.rubberArm) {
        const ra = this.rubberArm;
        const shOrigin = new THREE.Vector3(
          K.Player.position.x + Math.cos(ra.yaw) * 0.28,
          K.Player.position.y + 1.38,
          K.Player.position.z - Math.sin(ra.yaw) * 0.28
        );

        if (ra.phase === 'extend') {
          ra.ext += ra.vel * dt;
          ra.vel *= Math.pow(0.45, dt); // Elastic tension slows near peak stretch
          const fistWorld = shOrigin.clone().addScaledVector(ra.dir, ra.ext);

          // Swept-Sphere Impact Collision Check at Giant Fist Tip!
          if (K.Combat && K.Combat.checkSmashRadius(fistWorld, this.luffyGear5 ? 2.4 : 1.6, ra.dir.clone().multiplyScalar(24))) {
            K.Physics.triggerShake(0.45);
          }

          let directHit = false;
          const allV = K.Player.vehicles.concat(K.Traffic.vehicles).concat(K.PoliceSystem.cruisers);
          for (let i = 0; i < allV.length; i++) {
            const v = allV[i];
            if (v.isTrain || ra.hitSet.has(v)) continue;
            if (Math.hypot(fistWorld.x - v.position.x, fistWorld.z - v.position.z) < (this.luffyGear5 ? 3.2 : 2.3)) {
              ra.hitSet.add(v);
              const imp = this.luffyGear5 ? 36 : 26;
              v.vel.x += ra.dir.x * imp;
              v.vel.z += ra.dir.z * imp;
              v.vy = this.luffyGear5 ? 10.5 : 7.0;
              if (v.isTraffic) v.stunTimer = 2.6;
              K.AudioFX.heroShockwave();
              K.Superheroes.spawnPulseRing(fistWorld, this.luffyGear5 ? 0xFFFFFF : 0xEF4444, this.luffyGear5 ? 10 : 6.5);
              K.Physics.triggerShake(0.68);
              directHit = true;
            }
          }
          K.NPCs.ambientList.forEach((hum) => {
            if (!ra.hitSet.has(hum) && hum.knockdownTimer <= 0 && Math.hypot(fistWorld.x - hum.pos.x, fistWorld.z - hum.pos.z) < 2.2) {
              ra.hitSet.add(hum);
              hum.knockdownTimer = 5.5;
              hum.vel.set(ra.dir.x * 18, 0, ra.dir.z * 18);
              hum.vy = 7.2; hum.tumbleSpeed = 14;
              K.AudioFX.batCrack();
              K.Physics.spawnCashDrop(hum.pos.x, hum.pos.z, 40);
            }
          });

          if (directHit || ra.ext >= ra.maxExt || ra.vel < 12) {
            ra.phase = 'recoil';
            ra.vel = 68;
          }
        } else {
          // Snappy Elastic Recoil back to Luffy's shoulder!
          ra.ext -= ra.vel * dt;
          if (ra.ext <= 0.35) {
            this.clearRubberArm();
            return;
          }
        }

        // Update 3D stretched rubber mesh from shoulder to fist tip
        ra.grp.position.copy(shOrigin);
        ra.grp.rotation.y = ra.yaw;
        ra.seg.scale.set(1, 1, Math.max(0.2, ra.ext));
        ra.seg.position.z = ra.ext * 0.5;
        ra.fist.position.z = ra.ext;
      }
    }
  };

  Anime.buildAnimeRig = buildAnimeRig;
  K.Anime = Anime;
})(window.KALUPUR);
