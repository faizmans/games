window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Authentic Kalupur & Ahmedabad Street Crowd Chatter (Gujarati + Hinglish)
  const CROWD_CHATTER = [
    'Bhai cutting chai ekdum kadak che!',
    'Tankshal ma aaj bhaav ekdum wholesale che!',
    'Kalupur Tower paase traffic full che!',
    'Sindhi Market ma navu bridal collection aavyu!',
    'Manek Chowk ma raate Pav Bhaji khava jaiye?',
    'Arey bhai, horn sambhdi ne side aapu chu!',
    'ZYRAC ni website joi? Faiz bhai e banavi che!',
    'Swaminarayan Mandir ni carving jordaar che!',
    'Atal Bridge par sunset no view kamaal che!',
    'Platform 1 par Express Train aavi gayi!',
    'Chokha Bazar ma fresh Basmati aavyu che!',
    'Kankaria ma Atal Express ni maja aavi gayi!',
    'Amdavad nu gathiya ane jalebi best che!',
    'AI Lab by ZYRAC ma admission chalu che!',
    'Panchkuva Darwaza 1871 thi ubho che!'
  ];

  const SKIN_TONES = ['#f1c27d', '#d99b66', '#c68642', '#b57445', '#8d5524'];
  const SHIRT_COLORS = [
    '#E29B47', '#D95D39', '#0284C7', '#15803D', '#EC4899', '#F59E0B',
    '#6366F1', '#14B8A6', '#F43F5E', '#8B5CF6', '#EAB308', '#334155',
    '#F8FAFC', '#0EA5E9', '#FB7185', '#22C55E', '#A855F7', '#B45309'
  ];
  const PANTS_COLORS = ['#1E2430', '#111827', '#1F2937', '#374151', '#451A03', '#312E81', '#7C2D12'];

  // Real Busy Hubs Across Kalupur, Old City, Riverfront & Kankaria
  const CROWD_HUBS = [
    { id: 'tower', name: 'Kalupur Tower & Attarwala', cx: -10, cz: -62, r: 16, count: 8, peak: 'all' },
    { id: 'tankshal', name: 'Tankshal City Market', cx: -104, cz: 70, r: 16, count: 8, peak: 'day' },
    { id: 'sindhi', name: 'Sindhi Market & Revdi Bazar', cx: 142, cz: 106, r: 14, count: 7, peak: 'day' },
    { id: 'station', name: 'Ahmedabad Junction Forecourt', cx: 186, cz: 50, r: 16, count: 8, peak: 'all' },
    { id: 'manek', name: 'Manek Chowk Night Bazaar', cx: -44, cz: 188, r: 18, count: 9, peak: 'night' },
    { id: 'chokha', name: 'Chokha & Shak Market', cx: -62, cz: -146, r: 15, count: 6, peak: 'morning' },
    { id: 'mandir', name: 'Swaminarayan Mandir', cx: -142, cz: -62, r: 12, count: 5, peak: 'morning' },
    { id: 'gandhi', name: 'Gandhi Rd & Panchkuva', cx: 36, cz: 124, r: 16, count: 6, peak: 'all' },
    { id: 'atal', name: 'Atal Bridge & Riverfront', cx: -350, cz: 22, r: 28, count: 6, peak: 'night', isBridge: true },
    { id: 'kankaria', name: 'Kankaria Lakefront', cx: 188, cz: 312, r: 18, count: 5, peak: 'all' }
  ];

  // Add subtle authentic Ahmedabad clothing/prop accents (using shared pooled geometries!)
  function addAuthenticAttire(rig, styleIdx, shirtHex) {
    if (!K.Perf || !rig || !rig.upperGrp) return;
    const accentMat = K.Perf.getMat(`crowdAcc_${shirtHex}`, () =>
      new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.72 })
    );
    const bagMat = K.Perf.getMat('crowdBag', () =>
      new THREE.MeshStandardMaterial({ color: 0xD6C3A5, roughness: 0.85 })
    );
    const packMat = K.Perf.getMat('crowdPack', () =>
      new THREE.MeshStandardMaterial({ color: 0x1E3A8A, roughness: 0.75 })
    );

    if (styleIdx % 4 === 0) {
      // Draped Dupatta / Saree Pallu across shoulder!
      const dup = new THREE.Mesh(K.Perf.getGeo('cDup', () => new THREE.BoxGeometry(0.11, 0.56, 0.24)), accentMat);
      dup.position.set(-0.14, 1.32, 0.02);
      dup.rotation.z = 0.24;
      rig.upperGrp.add(dup);
    } else if (styleIdx % 4 === 1) {
      // Market Shopping Cloth Bag in Left Hand!
      const bag = new THREE.Mesh(K.Perf.getGeo('cBag', () => new THREE.BoxGeometry(0.10, 0.28, 0.24)), bagMat);
      bag.position.set(0, -0.36, 0);
      rig.leftArm.elbow.add(bag);
    } else if (styleIdx % 4 === 2) {
      // Student / Commuter Backpack!
      const pack = new THREE.Mesh(K.Perf.getGeo('cPack', () => new THREE.BoxGeometry(0.28, 0.36, 0.14)), packMat);
      pack.position.set(0, 1.34, -0.18);
      rig.upperGrp.add(pack);
    } else {
      // Traditional Cap / Heritage Scarf!
      const cap = new THREE.Mesh(
        K.Perf.getGeo('cCap', () => new THREE.CylinderGeometry(0.115, 0.125, 0.065, 10)),
        K.Perf.getMat('cCapWhite', () => new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.75 }))
      );
      cap.position.set(0, 0.13, 0);
      rig.headGrp.add(cap);
    }
  }

  const Crowds = {
    scene: null,
    citizens: [],
    chatterCooldown: 2.5,

    init(scene) {
      this.scene = scene;
      this.citizens = [];
      let idx = 0;

      CROWD_HUBS.forEach((hub) => {
        for (let i = 0; i < hub.count; i++) {
          idx++;
          // Pick a guaranteed obstacle-free spawn position inside this Kalupur hub!
          let sx = hub.cx, sz = hub.cz;
          for (let tries = 0; tries < 14; tries++) {
            const ang = (i / hub.count) * Math.PI * 2 + tries * 0.7;
            const rad = hub.isBridge ? (Math.random() - 0.5) * 48 : (3.0 + Math.random() * hub.r);
            const candX = hub.isBridge ? (hub.cx + rad) : (hub.cx + Math.cos(ang) * rad);
            const candZ = hub.isBridge ? (hub.cz + (Math.random() - 0.5) * 7.5) : (hub.cz + Math.sin(ang) * rad);
            if (hub.isBridge || K.Physics.isSpotClear(candX, candZ, 0.65)) {
              sx = candX; sz = candZ; break;
            }
          }

          const skin = SKIN_TONES[idx % SKIN_TONES.length];
          const shirt = SHIRT_COLORS[(idx * 5) % SHIRT_COLORS.length];
          const pants = PANTS_COLORS[(idx * 3) % PANTS_COLORS.length];
          const styles = ['casual', 'kurta', 'casual', 'kurta', 'casual'];
          const hairs = ['short', 'parted', 'bun', 'curly'];
          const outfitStyle = styles[idx % styles.length];
          const headwear = (idx % 6 === 1) ? 'cap' : 'none';
          const backpack = (idx % 5 === 2) ? '#1E293B' : false;

          const rig = K.Characters.createRealisticHumanRig({
            skin, shirt, pants, outfitStyle, headwear, backpack,
            denim: idx % 3 === 0,
            hairStyle: hairs[idx % hairs.length],
            hatColor: SHIRT_COLORS[(idx * 7 + 1) % SHIRT_COLORS.length]
          });
          if (!backpack && headwear === 'none') {
            addAuthenticAttire(rig, idx, SHIRT_COLORS[(idx * 7 + 3) % SHIRT_COLORS.length]);
          }

          const gInf = K.Riverfront ? K.Riverfront.getGroundInfo(sx, sz, hub.isBridge ? 6.0 : 0.5) : { y: 0 };
          rig.root.position.set(sx, gInf.y, sz);
          scene.add(rig.root);

          // ~30% form natural Social Conversation Pairs, 70% actively browse shops & walk hubs!
          const isSocial = (i < 2) && !hub.isBridge;
          const partnerIdx = isSocial ? (i === 0 ? this.citizens.length + 1 : this.citizens.length - 1) : -1;

          this.citizens.push({
            id: `crowd_${hub.id}_${i}`,
            hub,
            rig,
            pos: new THREE.Vector3(sx, gInf.y, sz),
            vel: new THREE.Vector3(),
            vy: 0,
            r: 0.34,
            inVehicle: false,
            knockdownTimer: 0,
            tumbleSpeed: 0,
            panicTimer: 0,
            dodgeTimer: 0,
            dodgeDir: new THREE.Vector3(),
            walkCycle: Math.random() * 6.28,
            state: isSocial ? 'chat' : 'walk',
            stateTimer: 2 + Math.random() * 6,
            partnerIdx,
            goal: new THREE.Vector3(sx, gInf.y, sz),
            baseSpeed: 1.45 + (idx % 5) * 0.16,
            speechSprite: null,
            speechTimer: 0
          });
        }
      });

      // Position social pairs neatly facing each other 1.25m apart!
      for (let i = 0; i < this.citizens.length; i++) {
        const c = this.citizens[i];
        if (c.state === 'chat' && c.partnerIdx > i && this.citizens[c.partnerIdx]) {
          const p = this.citizens[c.partnerIdx];
          const px = c.pos.x + 1.25, pz = c.pos.z + 0.25;
          if (K.Physics.isSpotClear(px, pz, 0.5)) {
            p.pos.set(px, c.pos.y, pz);
            p.rig.root.position.copy(p.pos);
          }
          c.rig.root.rotation.y = Math.atan2(p.pos.x - c.pos.x, p.pos.z - c.pos.z);
          p.rig.root.rotation.y = Math.atan2(c.pos.x - p.pos.x, c.pos.z - p.pos.z);
        }
      }
    },

    pickNewGoal(c) {
      const h = c.hub;
      for (let tries = 0; tries < 8; tries++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = h.isBridge ? (Math.random() - 0.5) * 60 : (2.5 + Math.random() * h.r);
        const gx = h.isBridge ? (h.cx + rad) : (h.cx + Math.cos(ang) * rad);
        const gz = h.isBridge ? (h.cz + (Math.random() - 0.5) * 7.8) : (h.cz + Math.sin(ang) * rad);
        if (h.isBridge || K.Physics.isSpotClear(gx, gz, 0.55)) {
          c.goal.set(gx, c.pos.y, gz);
          return;
        }
      }
      c.goal.set(h.cx, c.pos.y, h.cz);
    },

    // Realistic Reaction to Car Horns, Sirens, Firecrackers & Hero Powers!
    reactToHorn(origin, forwardDir, radius = 16) {
      for (let i = 0; i < this.citizens.length; i++) {
        const c = this.citizens[i];
        if (c.knockdownTimer > 0) continue;
        const dx = c.pos.x - origin.x, dz = c.pos.z - origin.z;
        const d = Math.hypot(dx, dz);
        if (d < radius && d > 0.1) {
          // Step briskly perpendicular away from vehicle path!
          const side = (dx * (-forwardDir.z) + dz * forwardDir.x) >= 0 ? 1 : -1;
          c.dodgeDir.set(-forwardDir.z * side + (dx / d) * 0.4, 0, forwardDir.x * side + (dz / d) * 0.4).normalize();
          c.dodgeTimer = 1.6;
        }
      }
    },

    panicNearby(origin, radius = 18, isBrandish = false) {
      let shouted = false;
      for (let i = 0; i < this.citizens.length; i++) {
        const c = this.citizens[i];
        if (c.isDead || c._inAmbulance || c._inClinicBed) continue;
        if (c.knockdownTimer <= 0 && c.pos.distanceTo(origin) < radius) {
          const wasCalm = (c.panicTimer || 0) <= 0.2;
          c.panicTimer = Math.max(c.panicTimer || 0, isBrandish ? 5.5 : 6.8);
          const dx = c.pos.x - origin.x, dz = c.pos.z - origin.z;
          const d = Math.hypot(dx, dz) || 1;
          c.goal.set(c.pos.x + (dx / d) * 20, c.pos.y, c.pos.z + (dz / d) * 20);
          c.state = 'walk';
          if (wasCalm && !shouted && !c.speechSprite) {
            shouted = true;
            this.say(c, isBrandish ? 'BANDUK! BHAGO BHAI!' : 'BACHAO! POLICE KO BULAO!', 3.0);
          }
        }
      }
    },

    say(c, text, dur = 3.6) {
      if (!c || c.isDead || c._inAmbulance || c._inClinicBed) return;
      if (c.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(c.speechSprite); else c.rig.root.remove(c.speechSprite);
        c.speechSprite = null;
      }
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: 'KALUPUR LOCAL',
        bg: '#FFF7E4',
        accent: '#E85D04'
      });
      sp.scale.set(3.4, 0.94, 1);
      sp.position.set(0, 2.52, 0);
      c.rig.root.add(sp);
      c.speechSprite = sp;
      c.speechTimer = dur;
    },

    update(dt, t, player, allVehicles, isNight) {
      const refPos = (K.Combat && K.Combat.droneActive) ? K.Combat.dronePos : player.position;
      const lodDist = K.Perf ? K.Perf.getProfile().lodDist : 110;
      const cullSq = (lodDist * 1.45) * (lodDist * 1.45);
      const animSq = (lodDist * 0.85) * (lodDist * 0.85);

      this.chatterCooldown = Math.max(0, this.chatterCooldown - dt);

      for (let i = 0; i < this.citizens.length; i++) {
        const c = this.citizens[i];

        // Speech bubble cleanup
        if (c.speechTimer > 0) {
          c.speechTimer -= dt;
          if (c.speechTimer <= 0 && c.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(c.speechSprite); else c.rig.root.remove(c.speechSprite);
            c.speechSprite = null;
          }
        }

        // Patients inside FM / MF Hospital ambulance or treatment bed are managed by K.MFClinic!
        if (c._inAmbulance || c._inClinicBed) continue;

        // Thermal-safe visibility culling for distant districts (keeps mobile phones cool!)
        const dxP = c.pos.x - refPos.x, dzP = c.pos.z - refPos.z;
        const dSqP = dxP * dxP + dzP * dzP;
        if (dSqP > cullSq) {
          c.rig.root.visible = false;
          continue;
        }
        c.rig.root.visible = true;
        if (c.rig.setDetailLOD) c.rig.setDetailLOD(dSqP < 484);

        // Frozen inside Gojo's Domain Expansion
        if (K.Anime && K.Anime.isFrozenAt(c.pos.x, c.pos.z)) continue;

        // Ragdoll Knockdown & Mortality Physics (Dead citizens stay down until cleaned up out of sight!)
        if (c.isDead || c.knockdownTimer > 0) {
          K.NPCs.stepKnockdown(c, dt);
          c.rig.root.position.copy(c.pos);
          continue;
        }

        if (c.panicTimer > 0) c.panicTimer -= dt;
        if (c.dodgeTimer > 0) c.dodgeTimer -= dt;

        // Real Oncoming Vehicle Avoidance Reflex (Step aside before getting hit!)
        if (c.dodgeTimer <= 0 && dSqP < 3600) {
          for (let v = 0; v < allVehicles.length; v++) {
            const veh = allVehicles[v];
            if (veh.isTrain || veh.isHelicopter) continue;
            const vSpd = Math.hypot(veh.vel.x, veh.vel.z);
            if (vSpd < 3.5) continue;
            const rx = c.pos.x - veh.position.x, rz = c.pos.z - veh.position.z;
            const distV = Math.hypot(rx, rz);
            if (distV < 8.5) {
              const fwdDot = (rx * veh.vel.x + rz * veh.vel.z) / (distV * vSpd + 0.001);
              if (fwdDot > 0.55) {
                const side = (rx * (-veh.vel.z) + rz * veh.vel.x) >= 0 ? 1 : -1;
                c.dodgeDir.set((-veh.vel.z / vSpd) * side, 0, (veh.vel.x / vSpd) * side).normalize();
                c.dodgeTimer = 1.15;
                if (!c.speechSprite && this.chatterCooldown <= 1.5) {
                  this.chatterCooldown = 3.2;
                  const nearLines = ['AREY DEKH KE CHALA!!', 'BAAL-BAAL BACHA BHAI!', 'OYE BREAK MAAR!!', 'MARWAYEGA KYA?!'];
                  this.say(c, nearLines[Math.floor(Math.random() * nearLines.length)], 2.8);
                }
                break;
              }
            }
          }
        }

        let spd = 0;
        if (c.dodgeTimer > 0) {
          spd = 4.2;
          c.vel.x += (c.dodgeDir.x * spd - c.vel.x) * Math.min(1, dt * 9);
          c.vel.z += (c.dodgeDir.z * spd - c.vel.z) * Math.min(1, dt * 9);
          c.pos.x += c.vel.x * dt; c.pos.z += c.vel.z * dt;
          c.rig.root.rotation.y = Math.atan2(c.vel.x, c.vel.z);
          if (dSqP < animSq) {
            K.Characters.applyRealisticGait(c.rig, c.walkCycle, 0, t + i * 0.4, { blend: 0, behavior: 'startled' });
          }
        } else if (c.state === 'chat' && c.panicTimer <= 0) {
          // Natural gesturing conversation with partner + occasional ambient speech bubble!
          c.vel.multiplyScalar(Math.pow(0.05, dt));
          if (dSqP < 140 && this.chatterCooldown <= 0 && Math.random() < 0.14) {
            this.chatterCooldown = 5.5;
            const aHero = K.Superheroes && K.Superheroes.getActiveHero ? K.Superheroes.getActiveHero() : null;
            const pvAdm = K.Player && K.Player.currentVehicle;
            if (aHero && aHero.id === 'salman_khan') {
              this.say(c, 'AREY SALMAN BHAI KALUPUR MEIN!! EK SELFIE!', 3.6);
            } else if (aHero && aHero.id === 'max_verstappen') {
              this.say(c, 'MAX VERSTAPPEN #3 IN AMDAVAD!!', 3.4);
            } else if (pvAdm && (pvAdm.type === 'F1 Car' || pvAdm.type === 'Bugatti' || pvAdm.type === 'Lamborghini' || pvAdm.type === 'Ferrari' || pvAdm.type === 'Hypercar')) {
              this.say(c, `WAH BHAI KYA ${pvAdm.type.toUpperCase()} CHE!!`, 3.4);
            } else {
              this.say(c, CROWD_CHATTER[Math.floor(Math.random() * CROWD_CHATTER.length)]);
            }
          }
          if (dSqP < animSq) {
            K.Characters.applyRealisticGait(c.rig, 0, 0, t + i * 0.6, { blend: 0 });
            // Expressive conversational hand gesture
            c.rig.rightArm.shoulder.rotation.x = -0.55 + Math.sin(t * 3.4 + i) * 0.25;
            c.rig.rightArm.elbow.rotation.x = -0.85;
            c.rig.headGrp.rotation.x = Math.sin(t * 2.6 + i) * 0.07;
          }
        } else if (c.state === 'browse' && c.panicTimer <= 0) {
          c.stateTimer -= dt;
          c.vel.multiplyScalar(Math.pow(0.05, dt));
          if (c.stateTimer <= 0) {
            c.state = 'walk';
            this.pickNewGoal(c);
          }
          if (dSqP < animSq) K.Characters.applyRealisticGait(c.rig, 0, 0, t + i * 0.5, { blend: 0, behavior: 'idle_look' });
        } else {
          // Active Walking / Market Hustle / Panic Running
          const dx = c.goal.x - c.pos.x, dz = c.goal.z - c.pos.z;
          const d = Math.hypot(dx, dz);
          if (d < 1.1) {
            if (c.panicTimer > 0) {
              this.pickNewGoal(c);
            } else {
              c.state = 'browse';
              c.stateTimer = 2.0 + Math.random() * 4.5;
            }
          } else {
            const boostNight = (c.hub.peak === 'night' && isNight) ? 1.15 : 1.0;
            const targetSpd = (c.panicTimer > 0 ? 4.6 : c.baseSpeed) * boostNight;
            c.vel.x += ((dx / d) * targetSpd - c.vel.x) * Math.min(1, dt * 6.5);
            c.vel.z += ((dz / d) * targetSpd - c.vel.z) * Math.min(1, dt * 6.5);
            c.pos.x += c.vel.x * dt; c.pos.z += c.vel.z * dt;
            spd = Math.hypot(c.vel.x, c.vel.z);
            const targetYaw = Math.atan2(c.vel.x, c.vel.z);
            let diff = targetYaw - c.rig.root.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            c.rig.root.rotation.y += diff * Math.min(1, dt * 8.5);
          }
        }

        // Follow true terrain height (Atal Bridge arch, Kankaria promenade, street level, or flood swim!)
        const gInf = K.Riverfront ? K.Riverfront.getGroundInfo(c.pos.x, c.pos.z, c.hub.isBridge ? 6.0 : c.pos.y + 0.5) : { y: 0 };
        const waveY = K.Flood ? K.Flood.getWaveHeight(c.pos.x, c.pos.z) : -99;
        if (waveY > gInf.y + 1.1 && !c.hub.isBridge) {
          c.pos.y += ((waveY - 1.12) - c.pos.y) * Math.min(1, dt * 7);
        } else {
          c.pos.y = gInf.y;
        }

        // Biomechanical Gait Animation within LOD range ('flee' sprint lean vs 'stroll'!)
        if (spd > 0.25 && dSqP < animSq && c.dodgeTimer <= 0) {
          c.walkCycle += dt * (1.65 + spd * 1.48);
          K.Characters.applyRealisticGait(c.rig, c.walkCycle, spd, t + i * 0.4, {
            blend: 1,
            behavior: c.panicTimer > 0 ? 'flee' : 'stroll'
          });
        }

        // Subtle glance up when player flies overhead as Iron Man / Superman / Goku!
        if (K.Superheroes && K.Superheroes.isFlying && dSqP < 260 && c.rig.headGrp) {
          c.rig.headGrp.rotation.x = -0.45;
        }

        c.rig.root.position.copy(c.pos);
      }
    }
  };

  K.Crowds = Crowds;
})(window.KALUPUR);
