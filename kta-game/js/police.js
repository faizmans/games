window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // 14 Verified Open Release Locations across Ahmedabad — Shuffled so EVERY arrest respawns somewhere different!
  const BUSTED_RESPAWN_SPOTS = [
    { id: 'zyrac_hq', name: 'ZYRAC Software HQ (by Faiz)', x: 31, z: -36 },
    { id: 'riverfront_east', name: 'Sabarmati Riverfront East', x: -246, z: 42 },
    { id: 'atal_bridge', name: 'Atal Bridge Entrance', x: -252, z: 22 },
    { id: 'flower_park', name: 'Riverfront Flower Park (West)', x: -460, z: 22 },
    { id: 'manek_chowk', name: 'Manek Chowk Night Plaza', x: -44, z: 174 },
    { id: 'mandir', name: 'Shree Swaminarayan Mandir Gate', x: -142, z: -58 },
    { id: 'station', name: 'Ahmedabad Junction Forecourt', x: 188, z: 52 },
    { id: 'darwaza', name: 'Panchkuva Darwaza', x: 54, z: 124 },
    { id: 'jhulta', name: 'Jhulta Minara (Sidi Bashir)', x: 166, z: 168 },
    { id: 'tankshal', name: 'Tankshal City Market', x: -106, z: 74 },
    { id: 'hospital', name: 'Civil Hospital Relief Outpost', x: -168, z: -112 },
    { id: 'sindhi', name: 'Sindhi Market · Revdi Bazar', x: 136, z: 108 },
    { id: 'chokha', name: 'Chokha & Shak Market', x: -62, z: -142 },
    { id: 'tower', name: 'Kalupur Tower Chowk', x: -14, z: -54 }
  ];

  // Accurate 5-Tier Police Escalation Cooldowns:
  // 1★ = Unknown Suspect (Incident Investigation Only), 2★ = Suspect Acknowledged,
  // 3★ = Active Chase + Car Stop -> Pull Out -> Lathicharge, 4★–5★ = Military Shoot-to-Kill!
  // Snappy GTA-style LOS Escape Cooldowns (12–15s for 1★–3★, scaling for 4★–5★ Military)
  const EVADE_SECONDS = [0, 12, 14, 15, 22, 28];

  const PoliceSystem = {
    wantedStars: 0,
    get wantedLevel() { return this.wantedStars; },
    set wantedLevel(v) { this.wantedStars = Math.max(0, Math.min(5, Math.round(Number(v) || 0))); },
    aiState: 'PATROL', // 'PATROL' | 'PURSUIT' | 'SEARCH'
    crimeCooldown: 0,
    lastCrimeType: '',
    patrolSpawnTimer: 2.0,
    escapeTimer: 0,
    evadeDuration: 12,
    suspectKnown: false,
    incidentPos: new THREE.Vector3(),
    pullOutLockTimer: 0,
    pullOutPinTimer: 0,
    chopperFireCd: 0,
    inSight: false,
    evading: false,
    sightLossGrace: 0,
    lastKnownPos: new THREE.Vector3(),
    lastKnownVeh: null,
    carSwappedHidden: false,
    visionRange: 38,
    visionHalfAngle: 0.72,
    cruisers: [],
    officers: [],
    roadblocks: [],
    chopper: null,
    spotlightHitTime: 0,
    chopperAudioTimer: 0,
    sirenClock: 0,
    sirenPhase: false,
    bustedCooldown: 0,
    bustHoldTimer: 0,
    bustProgress: 0,
    respawnQueue: [],
    lastRespawnId: null,
    pendingRespawnSpot: null,
    scene: null,

    init(scene) {
      this.scene = scene;
      this.wantedStars = 0;
      this.aiState = 'PATROL';
      this.crimeCooldown = 0;
      this.lastCrimeType = '';
      this.patrolSpawnTimer = 2.0;
      this.escapeTimer = 0;
      this.evadeDuration = 12;
      this.suspectKnown = false;
      this.pullOutLockTimer = 0;
      this.pullOutPinTimer = 0;
      this.chopperFireCd = 0;
      this.inSight = false;
      this.evading = false;
      this.sightLossGrace = 0;
      this.lastKnownVeh = null;
      this.carSwappedHidden = false;
      this.bustHoldTimer = 0;
      this.bustProgress = 0;
      this.cruisers = [];
      this.officers = [];
      this.roadblocks = [];
      this.chopper = null;
      this.spotlightHitTime = 0;
    },

    reportCrime(starAdd = 1, crimeType = 'general', forceBypassCooldown = false) {
      if (K.Cheats && K.Cheats.neverWanted) {
        if (this.wantedStars > 0) this.clearWanted();
        return;
      }
      if (K.Combat && K.Combat.recoveringOnBed) return;
      // Crime Cooldown: minor repeated bumps/shots won't spike straight to 5★ in one second!
      const isMinor = (starAdd <= 1 && !forceBypassCooldown && crimeType !== 'heist' && crimeType !== 'cop_kill');
      if (this.wantedStars > 0 && isMinor && this.crimeCooldown > 0) {
        // Still refresh last known position & timer if already wanted, without escalating stars immediately
        if (K.Player) {
          this.lastKnownPos.copy(K.Player.position);
          this.escapeTimer = Math.max(this.escapeTimer, this.evadeDuration * 0.75);
        }
        return;
      }
      this.crimeCooldown = isMinor ? 2.6 : 1.1;
      this.lastCrimeType = crimeType;

      const wasZero = this.wantedStars === 0;
      const prevStars = this.wantedStars;
      this.wantedStars = Math.min(5, this.wantedStars + starAdd);
      this.evadeDuration = EVADE_SECONDS[this.wantedStars] || 22;
      this.escapeTimer = this.evadeDuration;
      this.carSwappedHidden = false;

      if (K.Player) {
        this.incidentPos.copy(K.Player.position);
      }

      if (this.wantedStars === 1) {
        // 1★: Police ONLY know an incident happened — they enter SEARCH around incidentPos!
        this.aiState = 'SEARCH';
        this.suspectKnown = false;
        this.inSight = false;
        this.evading = true;
        this.sightLossGrace = 0;
        this.lastKnownPos.copy(this.incidentPos);
        if (wasZero) {
          K.UI.showToast('1★ INCIDENT REPORTED! Police know something happened, NOT who did it — leave calmly!');
        }
      } else {
        // 2★+: Suspect identified — ACTIVE PURSUIT!
        this.aiState = 'PURSUIT';
        this.suspectKnown = true;
        this.inSight = true;
        this.evading = false;
        this.sightLossGrace = 3.0;
        if (K.Player) {
          this.lastKnownPos.copy(K.Player.position);
          this.lastKnownVeh = K.Player.currentVehicle || null;
        }
        if (prevStars < 2 && this.wantedStars === 2) {
          K.UI.showToast('2★ SUSPECT IDENTIFIED! Police now recognize you — patrol units converging!');
        } else if (prevStars < 3 && this.wantedStars === 3) {
          K.UI.showToast('3★ ACTIVE CHASE! Police will STOP your car, PULL you out & LATHICHARGE!');
        } else if (prevStars < 4 && this.wantedStars === 4) {
          K.UI.showToast('4★ MILITARY GRADE! Armored SWAT, Assault Commandos & Attack Chopper — SHOOT TO KILL!');
        } else if (prevStars < 5 && this.wantedStars >= 5) {
          K.UI.showToast('5★ FULL MILITARY LOCKDOWN! Heavy Armored Squads & Lethal Gunship — SURVIVE OR DIE!');
        }
      }

      // Upgrade patrol fleet to Armored Military Trucks on hitting 4★!
      if (prevStars < 4 && this.wantedStars >= 4) {
        for (let i = this.cruisers.length - 1; i >= 0; i--) {
          if (this.cruisers[i] !== K.Player.currentVehicle && !this.cruisers[i].isMilitary) {
            if (K.Perf) K.Perf.disposeObject(this.cruisers[i].mesh); else this.scene.remove(this.cruisers[i].mesh);
            this.cruisers.splice(i, 1);
          }
        }
      }

      this.syncCruiserCount();

      // Deploy on-foot units: NONE at 1★; danda cops at 3★; Military Rifle Commandos at 4★–5★!
      if (this.wantedStars >= 3 && !K.Player.currentVehicle) {
        const wantOff = this.wantedStars >= 5 ? 4 : (this.wantedStars >= 4 ? 3 : 2);
        while (this.officers.length < wantOff) {
          const ang = Math.random() * Math.PI * 2;
          const ox = K.Player.position.x + Math.cos(ang) * 18;
          const oz = K.Player.position.z + Math.sin(ang) * 18;
          if (!this.spawnFootOfficer(ox, oz, this.wantedStars >= 4)) break;
        }
      }
      if (this.wantedStars >= 3 && this.roadblocks.length < 2) this.deployRoadblock();
      if (this.wantedStars >= 4 && !this.chopper) this.spawnChopper();
    },

    clearWanted(despawnAll = true) {
      this.wantedStars = 0;
      this.aiState = 'PATROL';
      this.crimeCooldown = 0;
      this.escapeTimer = 0;
      this.suspectKnown = false;
      this.pullOutLockTimer = 0;
      this.pullOutPinTimer = 0;
      this.chopperFireCd = 0;
      this.inSight = false;
      this.evading = false;
      this.sightLossGrace = 0;
      this.lastKnownVeh = null;
      this.carSwappedHidden = false;
      this.spotlightHitTime = 0;
      this.bustHoldTimer = 0;
      this.bustProgress = 0;
      this.syncBustUI();
      for (let i = this.cruisers.length - 1; i >= 0; i--) {
        const pc = this.cruisers[i];
        if (K.Player.currentVehicle === pc) continue;
        if (!despawnAll && !pc.isMilitary && this.cruisers.length <= 2) {
          // Smoothly transition nearby surviving patrol unit back into calm PATROL mode!
          pc.aiState = 'PATROL';
          pc.offRoadPursuit = false;
          pc.roadPath = [];
          continue;
        }
        if (K.Perf) K.Perf.disposeObject(pc.mesh); else this.scene.remove(pc.mesh);
        this.cruisers.splice(i, 1);
      }
      this.clearOfficers();
      this.clearRoadblocks();
      this.despawnChopper();
    },

    clearOfficers() {
      for (let i = this.officers.length - 1; i >= 0; i--) {
        const o = this.officers[i];
        if (K.Perf) K.Perf.disposeObject(o.rig.root); else this.scene.remove(o.rig.root);
      }
      this.officers = [];
    },

    spawnFootOfficer(x, z, armed = false) {
      const maxOff = K.IS_MOBILE ? 4 : 6;
      if (this.officers.length >= maxOff) return null;
      const tmp = { x, z };
      if (K.Physics) K.Physics.resolveCircleWorld(tmp, 0.55, null, K.Player.position.y || 0);
      const gInfo = K.Riverfront ? K.Riverfront.getGroundInfo(tmp.x, tmp.z, (K.Player.position.y || 0) + 1.0) : { y: 0.125 };
      const wY = K.Flood ? K.Flood.getWaveHeight(tmp.x, tmp.z) : -99;
      if (wY > gInfo.y + 0.65) return null;

      const isMilitary = !!armed;
      const inDxb = !!(K.World && K.World.isDubai());
      const rig = K.Characters.createRealisticHumanRig({
        skin: Math.random() > 0.5 ? '#b57445' : '#d99b66',
        shirt: isMilitary ? '#263322' : (inDxb ? '#14532D' : '#C8A97E'),
        pants: isMilitary ? '#171E15' : (inDxb ? '#0F291E' : '#9C7E54'),
        outfitStyle: 'police',
        headwear: isMilitary ? 'none' : 'police_cap',
        hatColor: isMilitary ? '#111318' : (inDxb ? '#052E16' : '#8B6D43')
      });

      const dandaGrp = new THREE.Group();
      if (isMilitary) {
        const vestMat = K.Perf ? K.Perf.getMat('milVest', () => new THREE.MeshStandardMaterial({ color: 0x16191D, roughness: 0.55, metalness: 0.4 })) : new THREE.MeshStandardMaterial({ color: 0x16191D, roughness: 0.55 });
        const vest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.28), vestMat);
        vest.position.set(0, 1.32, 0); rig.upperGrp.add(vest);
        const helm = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), vestMat);
        helm.position.set(0, 0.03, 0); rig.headGrp.add(helm);

        const gunMat = K.Perf ? K.Perf.getMat('milGun', () => new THREE.MeshStandardMaterial({ color: 0x111216, metalness: 0.85, roughness: 0.25 })) : new THREE.MeshStandardMaterial({ color: 0x111216, metalness: 0.85 });
        const recv = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.46), gunMat);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.42, 6), gunMat);
        barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, 0.36);
        const mag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.07), gunMat);
        mag.position.set(0, -0.12, 0.06); mag.rotation.x = 0.2;
        dandaGrp.add(recv, barrel, mag);
        dandaGrp.position.set(0, -0.24, 0.14);
        rig.rightArm.elbow.add(dandaGrp);
      } else {
        const woodMat = K.Perf ? K.Perf.getMat('dandaWood', () => new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.72 })) : new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.72 });
        const gripMat = K.Perf ? K.Perf.getMat('dandaGrip', () => new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.9 })) : new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.9 });
        const brassMat = K.Perf ? K.Perf.getMat('dandaBrass', () => new THREE.MeshStandardMaterial({ color: 0xE29B47, metalness: 0.85, roughness: 0.25 })) : new THREE.MeshStandardMaterial({ color: 0xE29B47, metalness: 0.85, roughness: 0.25 });
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.023, 0.92, 8), woodMat);
        shaft.position.y = -0.38;
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.20, 8), gripMat);
        grip.position.y = -0.04;
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.08, 8), brassMat);
        tip.position.y = -0.84;
        dandaGrp.add(shaft, grip, tip);
        dandaGrp.position.set(0, -0.25, 0.04);
        dandaGrp.rotation.x = Math.PI / 2.2;
        rig.rightArm.elbow.add(dandaGrp);
      }

      const badgeTex = K.Textures.makeCanvasTexture(176, 38, (ctx, W, H) => {
        ctx.fillStyle = isMilitary ? 'rgba(22, 28, 20, 0.92)' : 'rgba(17, 17, 19, 0.86)';
        ctx.fillRect(4, 4, W - 8, H - 8);
        ctx.strokeStyle = isMilitary ? '#EF4444' : '#3B82F6';
        ctx.lineWidth = 3;
        ctx.strokeRect(4, 4, W - 8, H - 8);
        ctx.fillStyle = isMilitary ? '#FCA5A5' : '#FFFFFF';
        ctx.font = '700 15px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isMilitary ? 'MILITARY SWAT' : 'KTR PATROL', W / 2, H / 2 + 1);
      }, isMilitary ? 'off_badge_military' : 'off_badge_danda');
      const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex, transparent: true }));
      badge.scale.set(1.25, 0.30, 1);
      badge.position.set(0, 2.22, 0);
      rig.root.add(badge);

      rig.root.position.set(tmp.x, gInfo.y, tmp.z);
      this.scene.add(rig.root);

      const officer = {
        isOfficer: true,
        armed: !!armed,
        rig,
        dandaGrp,
        pos: new THREE.Vector3(tmp.x, gInfo.y, tmp.z),
        vel: new THREE.Vector3(),
        vy: 0,
        r: 0.40,
        hp: armed ? 110 : 85,
        inVehicle: false,
        knockdownTimer: 0,
        tumbleSpeed: 0,
        walkCycle: Math.random() * 6,
        swingCooldown: 0.35,
        swingAnim: 0,
        shootCooldown: 1.4 + Math.random() * 0.8,
        speed: (armed ? 5.8 : 6.4) + Math.min(0.6, this.wantedStars * 0.12)
      };
      this.officers.push(officer);
      return officer;
    },

    damageOfficer(o, dmg, dirN, knockback = 8.0, isHead = false) {
      if (!o) return;
      if (o.isDead) return;
      o.hp = Math.max(0, (o.hp || 85) - dmg);
      if (o.hp <= 0) {
        o.isDead = true;
        o.deadTimer = 14.0;
        o.knockdownTimer = 2.4;
      } else {
        o.knockdownTimer = 3.2;
      }
      o.vel.set(dirN.x * knockback, 0, dirN.z * knockback);
      o.vy = isHead ? 5.6 : 4.0;
      o.tumbleSpeed = (Math.random() > 0.5 ? 1 : -1) * (isHead ? 13 : 9);
      K.Physics.spawnBloodSplatter(o.pos.x, o.pos.y, o.pos.z, dirN.x * knockback, dirN.z * knockback);
      this.bustHoldTimer = Math.max(0, this.bustHoldTimer - 0.65);
      this.reportCrime(2);
      if (o.hp <= 0) {
        K.Physics.spawnCashDrop(o.pos.x + dirN.x * 0.5, o.pos.z + dirN.z * 0.5, 65);
        if (K.Weapons && K.Weapons.equipped) {
          const sp = K.Weapons.getActiveSpec();
          if (sp) K.Weapons.reserveAmmo[sp.id] = Math.min(sp.maxReserve, (K.Weapons.reserveAmmo[sp.id] || 0) + sp.magSize);
          K.Weapons.syncHUD();
        }
        if (isHead && K.UI && K.UI.triggerStuntBonus) K.UI.triggerStuntBonus('OFFICER HEADSHOT', 75);
      }
    },

    syncBustUI() {
      const wrap = document.getElementById('bust-progress-wrap');
      const fill = document.getElementById('bust-progress-fill');
      const txt = document.getElementById('bust-progress-txt');
      if (!wrap || !fill) return;
      const pct = Math.max(0, Math.min(100, Math.round((this.bustProgress || 0) * 100)));
      wrap.classList.toggle('d-none', pct <= 2 || this.wantedStars <= 0);
      fill.style.width = `${pct}%`;
      if (txt) txt.textContent = `BUSTING ${pct}%`;
    },

    clearRoadblocks() {
      for (let i = this.roadblocks.length - 1; i >= 0; i--) {
        const rb = this.roadblocks[i];
        if (K.Perf) K.Perf.disposeObject(rb.group); else this.scene.remove(rb.group);
        rb.barricadeProps.forEach((bp) => {
          const idx = K.Physics.props.indexOf(bp);
          if (idx !== -1) K.Physics.props.splice(idx, 1);
          if (K.Perf) K.Perf.disposeObject(bp.mesh); else this.scene.remove(bp.mesh);
        });
      }
      this.roadblocks = [];
    },

    deployRoadblock() {
      const chosen = (K.RoadGraph && K.RoadGraph.ready)
        ? K.RoadGraph.getRoadblockSpot(K.Player.position, this.roadblocks)
        : { x: 174, z: 48, rotY: 0 };

      const group = new THREE.Group();
      group.position.set(chosen.x, 0, chosen.z);
      group.rotation.y = chosen.rotY;

      const stripBase = new THREE.Mesh(
        new THREE.BoxGeometry(9.0, 0.08, 0.65),
        new THREE.MeshStandardMaterial({ color: 0x18181B, metalness: 0.8, roughness: 0.35 })
      );
      stripBase.position.set(0, 0.15, 0);
      group.add(stripBase);
      const spikeMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.95, roughness: 0.15 });
      for (let sx = -4.1; sx <= 4.1; sx += 0.55) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 4), spikeMat);
        sp.position.set(sx, 0.28, 0);
        group.add(sp);
      }
      const stripBeacon = new THREE.Mesh(
        new THREE.BoxGeometry(9.2, 0.03, 0.85),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.35 })
      );
      stripBeacon.position.set(0, 0.13, 0);
      group.add(stripBeacon);
      this.scene.add(group);

      const barricadeProps = [];
      const barTex = K.Textures.makeCanvasTexture(256, 96, (ctx, W, H) => {
        ctx.fillStyle = '#FACC15'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#111827';
        for (let x = -40; x < W; x += 44) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 22, 0); ctx.lineTo(x + 4, H); ctx.lineTo(x - 18, H); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(14, 28, W - 28, 38);
        ctx.fillStyle = '#DC2626'; ctx.font = 'bold 20px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('KTR RIXA PATROL', W / 2, 47);
      });
      const barMat = new THREE.MeshStandardMaterial({ map: barTex, roughness: 0.5 });

      const cosR = Math.cos(chosen.rotY), sinR = Math.sin(chosen.rotY);
      [-3.8, 3.8].forEach((lx) => {
        const wx = chosen.x + lx * cosR, wz = chosen.z - lx * sinR;
        const bm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.15, 0.45), barMat);
        bm.position.set(wx, 0.62, wz); bm.rotation.y = chosen.rotY; bm.castShadow = true;
        this.scene.add(bm);
        const prop = { mesh: bm, pos: new THREE.Vector3(wx, 0.62, wz), vel: new THREE.Vector3(), r: 0.95, spin: 0 };
        K.Physics.props.push(prop);
        barricadeProps.push(prop);
      });

      this.roadblocks.push({ x: chosen.x, z: chosen.z, rotY: chosen.rotY, group, barricadeProps, active: true });
    },

    spawnChopper() {
      const mesh = K.Vehicles.buildPoliceChopperMesh();
      mesh.position.set(K.Player.position.x + 38, 28, K.Player.position.z - 38);
      this.scene.add(mesh);

      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(5.5, 30, 20, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false })
      );
      this.scene.add(cone);

      const groundSpot = new THREE.Mesh(
        new THREE.CircleGeometry(5.2, 24),
        new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.24, depthWrite: false })
      );
      groundSpot.rotation.x = -Math.PI / 2; groundSpot.position.y = 0.16;
      this.scene.add(groundSpot);

      this.chopper = {
        mesh, cone, groundSpot, orbitAngle: 0,
        hp: 220,
        pos: new THREE.Vector3(K.Player.position.x + 38, 26, K.Player.position.z - 38),
        spotPos: new THREE.Vector3(K.Player.position.x, 0.16, K.Player.position.z)
      };
    },

    damageChopper(dmg) {
      if (!this.chopper || this.chopper.hp <= 0) return;
      this.chopper.hp = Math.max(0, this.chopper.hp - dmg);
      this.reportCrime(1);
      if (this.chopper.hp <= 0) {
        const cp = this.chopper.pos.clone();
        for (let i = 0; i < 8; i++) K.Physics.spawnDust(cp.x + (Math.random() - 0.5) * 3, cp.y, cp.z + (Math.random() - 0.5) * 3, i % 2 === 0 ? 0xEF4444 : 0x18181B);
        if (K.AudioFX) K.AudioFX.firecrackerBoom();
        if (K.Physics) K.Physics.triggerShake(0.65);
        this.despawnChopper();
        if (K.UI && K.UI.triggerStuntBonus) K.UI.triggerStuntBonus('CHOPPER DOWNED', 250, 'Air Patrol Forced Back');
      } else if (this.chopper.hp <= 110 && Math.random() < 0.7) {
        K.Physics.spawnDust(this.chopper.pos.x, this.chopper.pos.y, this.chopper.pos.z, 0x27272A);
      }
    },

    despawnChopper() {
      if (!this.chopper) return;
      if (K.Perf) {
        K.Perf.disposeObject(this.chopper.mesh);
        K.Perf.disposeObject(this.chopper.cone);
        K.Perf.disposeObject(this.chopper.groundSpot);
      } else {
        this.scene.remove(this.chopper.mesh);
        this.scene.remove(this.chopper.cone);
        this.scene.remove(this.chopper.groundSpot);
      }
      this.chopper = null;
    },

    isPlayerSheltered() {
      const p = K.Player && K.Player.position;
      if (!p) return false;
      return !!((K.Metro && K.Metro.isPlayerUnderground()) ||
        (K.Zyrac && K.Zyrac.isInsideStudio(p)) ||
        (K.SameerTrading && K.SameerTrading.isInsideShop(p)) ||
        (K.MFClinic && K.MFClinic.isInsideClinic(p)) ||
        (K.Dubai && K.Dubai.isInsideMuseum && K.Dubai.isInsideMuseum(p)) ||
        (K.DubaiHospital && K.DubaiHospital.isInsideHospital(p)) ||
        (K.Luxury && K.Luxury.isInsideResidence(p)));
    },

    // True GTA 5 Cone + Building Line-of-Sight Detection!
    checkUnitSight(ux, uy, uz, uYaw, range, halfAngle) {
      const p = K.Player.position;
      const dx = p.x - ux, dz = p.z - uz;
      const dist = Math.hypot(dx, dz);
      // Reduced detection range if player swapped to a fresh unseen car while evading!
      const effRange = this.carSwappedHidden ? range * 0.55 : range;
      if (dist > effRange) return false;
      if (Math.abs((p.y || 0) - uy) > 12) return false;
      if (dist > 6.5) {
        const angToP = Math.atan2(dx, dz);
        let diff = angToP - uYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) > halfAngle) return false;
      }
      if (K.Physics && K.Physics.hasLineOfSight) {
        if (!K.Physics.hasLineOfSight(ux, uy + 1.35, uz, p.x, (p.y || 0) + 1.25, p.z)) return false;
      }
      return true;
    },

    syncCruiserCount() {
      if (K.Cheats && K.Cheats.neverWanted) return;
      // 0★: 1 calm ambient PATROL cruiser; 1★: 2 patrol units; 2★: 2; 3★: 3 interceptors; 4★–5★: 4 military SWAT!
      const desired = this.wantedStars === 0
        ? (K.IS_MOBILE ? 1 : 2)
        : (this.wantedStars <= 2 ? 2 : (this.wantedStars === 3 ? 3 : 4));
      while (this.cruisers.length < desired) {
        this.spawnCruiser(this.wantedStars === 0 ? 'PATROL' : (this.evading ? 'SEARCH' : 'PURSUIT'));
      }
    },

    // Pick a clean road spawn strictly OUTSIDE the player's camera viewport (36m–82m away) so cars never pop in on screen!
    pickOffscreenRoadSpawn() {
      const rg = K.RoadGraph;
      if (!rg || !rg.ready || !rg.edges.length) return { x: 174, z: 75, rotY: 0, edgeId: 0 };
      const pPos = K.Player.position;
      const cam = (K.Main && K.Main.getCamera) ? K.Main.getCamera() : null;
      const camFwd = cam ? new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion) : null;

      let best = null, bestScore = -1e9;
      for (let i = 0; i < rg.edges.length; i++) {
        const e = rg.edges[i];
        if (e.width < 8.5 || e.isRoundabout || e.len < 16) continue;
        const mx = (e.ax + e.bx) * 0.5, mz = (e.az + e.bz) * 0.5;
        const d = Math.hypot(mx - pPos.x, mz - pPos.z);
        if (d < 34 || d > 96) continue;
        const lp = rg.getLanePoint(e.a, e.b, e.id, 0.5, 0.24);
        if (K.Physics && !K.Physics.isSpotClear(lp.x, lp.z, 2.2, 0, true)) continue;
        if (rg.activeCity === 'dubai' && K.Dubai && K.Dubai.isInGulfWater && K.Dubai.isInGulfWater(lp.x, lp.z)) continue;
        if (K.Flood && K.Flood.getWaveHeight) {
          const gSp = K.Riverfront ? K.Riverfront.getGroundInfo(lp.x, lp.z, 1.0).y : 0.125;
          if (K.Flood.getWaveHeight(lp.x, lp.z) > gSp + 0.55) continue;
        }
        // Prefer spots outside the forward camera cone (behind or flanking player!)
        let visPenalty = 0;
        if (camFwd && cam) {
          const vx = lp.x - cam.position.x, vz = lp.z - cam.position.z;
          const vLen = Math.hypot(vx, vz) || 1;
          const fwdDot = (vx * camFwd.x + vz * camFwd.z) / vLen;
          if (fwdDot > 0.45 && d < 62) visPenalty = -140; // Inside viewport -> strongly avoid!
        }
        const score = 200 - Math.abs(d - 54) + visPenalty + Math.random() * 18;
        if (score > bestScore) {
          bestScore = score;
          best = { x: lp.x, z: lp.z, rotY: Math.atan2(lp.fx, lp.fz), fromNode: e.a, toNode: e.b, edgeId: e.id };
        }
      }
      return best || rg.getBestSpawnOnRoad(pPos, 34, 88, 8.5);
    },

    despawnDistantUnits() {
      const pPos = K.Player ? K.Player.position : null;
      if (!pPos) return;
      for (let i = this.cruisers.length - 1; i >= 0; i--) {
        const pc = this.cruisers[i];
        if (pc === K.Player.currentVehicle) continue;
        const d = Math.hypot(pc.position.x - pPos.x, pc.position.z - pPos.z);
        const maxDist = this.wantedStars > 0 ? 148 : 165;
        if (d > maxDist || (pc.hp <= 0 && d > 58)) {
          if (K.Perf) K.Perf.disposeObject(pc.mesh); else this.scene.remove(pc.mesh);
          this.cruisers.splice(i, 1);
        }
      }
      for (let i = this.officers.length - 1; i >= 0; i--) {
        const o = this.officers[i];
        const d = Math.hypot(o.pos.x - pPos.x, o.pos.z - pPos.z);
        if (d > 92) {
          if (K.Perf) K.Perf.disposeObject(o.rig.root); else this.scene.remove(o.rig.root);
          this.officers.splice(i, 1);
        }
      }
      for (let i = this.roadblocks.length - 1; i >= 0; i--) {
        const rb = this.roadblocks[i];
        if (Math.hypot(rb.x - pPos.x, rb.z - pPos.z) > 168) {
          if (K.Perf) K.Perf.disposeObject(rb.mesh); else this.scene.remove(rb.mesh);
          this.roadblocks.splice(i, 1);
        }
      }
    },

    spawnCruiser(initialState = 'PURSUIT') {
      const best = this.pickOffscreenRoadSpawn();
      const spawnY = K.Riverfront ? K.Riverfront.getGroundInfo(best.x, best.z, 6.0).y : 0;

      const inDxb = !!(K.World && K.World.isDubai());
      const isMil = this.wantedStars >= 4;
      const mesh = isMil && K.Vehicles.buildMilitaryTruckMesh
        ? K.Vehicles.buildMilitaryTruckMesh()
        : (inDxb ? K.Vehicles.buildDubaiPoliceMesh() : (K.Vehicles.buildGujaratPoliceJeepMesh ? K.Vehicles.buildGujaratPoliceJeepMesh() : K.Vehicles.buildPoliceInterceptorMesh()));
      mesh.position.set(best.x, spawnY, best.z);
      this.scene.add(mesh);

      const copShirt = isMil ? '#263322' : '#D2B48C';
      const copPants = isMil ? '#171E15' : '#A1887F';
      const cop1 = K.Characters.createRealisticHumanRig({ skin: '#b57445', shirt: copShirt, pants: copPants });
      cop1.setSeated(true); cop1.root.position.set(-0.46, isMil ? 0.96 : 0.58, -0.05); mesh.add(cop1.root);
      const cop2 = K.Characters.createRealisticHumanRig({ skin: '#d99b66', shirt: copShirt, pants: copPants });
      cop2.setSeated(true); cop2.root.position.set(0.46, isMil ? 0.96 : 0.58, -0.05); mesh.add(cop2.root);

      this.cruisers.push({
        type: isMil ? 'Luxury SUV' : (inDxb ? 'Dubai Super Patrol' : 'Police Interceptor'),
        city: inDxb ? 'dubai' : 'ahmedabad',
        label: isMil ? 'Gujarat SWAT Armored' : (inDxb ? 'KTR Dubai Super-Patrol' : 'Gujarat Police PCR Jeep (GJ-01)'),
        isPolice: true, isMilitary: isMil, aiState: initialState, mesh,
        position: new THREE.Vector3(best.x, spawnY, best.z), vel: new THREE.Vector3(),
        vy: 0, suspY: 0, suspVel: 0, flatTires: false, hp: 100, wrecked: false, lightsOn: true,
        rotationY: best.rotY || 0,
        currentEdgeId: best.edgeId ?? -1,
        patrolFrom: best.fromNode ?? 0,
        patrolTo: best.toNode ?? 0,
        roadPath: [],
        pathTimer: 0,
        steerAngle: 0, maxSpeed: 32, accel: 26, mass: 1280,
        hullCircles: [{ x: 0, z: 1.4, r: 1.08 }, { x: 0, z: 0, r: 1.1 }, { x: 0, z: -1.4, r: 1.08 }],
        driverSeat: new THREE.Vector3(-0.46, 0.58, -0.05),
        catSeat: new THREE.Vector3(0.46, 0.64, 0.42),
        friendSeats: [new THREE.Vector3(0.46, 0.58, -0.05), new THREE.Vector3(0, 0.58, -0.88)],
        cops: [cop1, cop2],
        wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots,
        headlights: mesh.userData.headlights, brakeLights: mesh.userData.brakeLights,
        lightBeams: mesh.userData.lightBeams,
        redBeacon: mesh.userData.redBeacon, blueBeacon: mesh.userData.blueBeacon,
        redHalo: mesh.userData.redHalo, blueHalo: mesh.userData.blueHalo
      });
    },

    update(dt, t) {
      if (this.bustedCooldown > 0) this.bustedCooldown -= dt;
      if (this.crimeCooldown > 0) this.crimeCooldown = Math.max(0, this.crimeCooldown - dt);
      if (this.pullOutLockTimer > 0) this.pullOutLockTimer = Math.max(0, this.pullOutLockTimer - dt);
      if (K.Cheats && K.Cheats.neverWanted) {
        if (this.wantedStars > 0 || this.cruisers.length > 0 || this.chopper) this.clearWanted(true);
        return;
      }

      // Despawn far-away police units automatically to keep FPS high, and top up active fleet outside viewport!
      this.despawnDistantUnits();
      this.patrolSpawnTimer -= dt;
      if (this.patrolSpawnTimer <= 0) {
        this.patrolSpawnTimer = this.wantedStars > 0 ? 2.4 : 4.5;
        this.syncCruiserCount();
      }

      if (this.wantedStars > 0) {
        const shelteredNow = this.isPlayerSheltered();
        let spotted = false;

        if (this.wantedStars === 1) {
          // 1★ ACCURATE LOGIC: Police ONLY know an incident happened at incidentPos — NOT who did it!
          this.suspectKnown = false;
          this.inSight = false;
          this.evading = true;
          const holdingGunAtScene = !!(K.Weapons && K.Weapons.isGunEquipped() && Math.hypot(K.Player.position.x - this.incidentPos.x, K.Player.position.z - this.incidentPos.z) < 16);
          if (holdingGunAtScene) {
            for (let i = 0; i < this.cruisers.length; i++) {
              const pc = this.cruisers[i];
              if (this.checkUnitSight(pc.position.x, pc.position.y || 0, pc.position.z, pc.rotationY, 22, 0.72)) {
                this.reportCrime(1); // Caught holding gun at scene -> escalates to 2★ Suspect Identified!
                break;
              }
            }
          }
          const calmMult = Math.hypot(K.Player.position.x - this.incidentPos.x, K.Player.position.z - this.incidentPos.z) > 28 ? 1.45 : 0.9;
          this.escapeTimer = Math.max(0, this.escapeTimer - dt * calmMult);
          if (this.escapeTimer <= 0) {
            this.clearWanted(false);
            K.UI.showToast('Incident Closed! Police returned to PATROL!');
            return;
          }
        } else {
          // 2★–5★ ACCURATE GTA 5 LOS + VISION CONE DETECTION!
          this.suspectKnown = true;
          for (let i = 0; i < this.cruisers.length; i++) {
            const pc = this.cruisers[i];
            if (pc === K.Player.currentVehicle || (typeof pc.hp === 'number' && pc.hp <= 0)) continue;
            if (this.checkUnitSight(pc.position.x, pc.position.y || 0, pc.position.z, pc.rotationY, this.visionRange, this.visionHalfAngle)) {
              spotted = true; break;
            }
          }
          if (!spotted) {
            for (let i = 0; i < this.officers.length; i++) {
              const o = this.officers[i];
              if (o.isDead || o.knockdownTimer > 0) continue;
              const oYaw = o.rig && o.rig.root ? o.rig.root.rotation.y : 0;
              if (this.checkUnitSight(o.pos.x, o.pos.y || 0, o.pos.z, oYaw, 28, 0.88)) {
                spotted = true; break;
              }
            }
          }
          if (!spotted && !shelteredNow && this.chopper && this.chopper.hp > 0) {
            const dCh = Math.hypot(K.Player.position.x - this.chopper.spotPos.x, K.Player.position.z - this.chopper.spotPos.z);
            if (dCh < 16.0) spotted = true;
          }

          if (!spotted && this.evading && K.Player.currentVehicle && K.Player.currentVehicle !== this.lastKnownVeh) {
            if (!this.carSwappedHidden) {
              this.carSwappedHidden = true;
              if (K.UI) K.UI.showToast('Swapped car out of sight! Police vision reduced & evade speed 2×!');
            }
          }

          if (spotted) {
            if (this.evading && K.UI) K.UI.showToast('SPOTTED! Police switched back to PURSUIT!');
            this.aiState = 'PURSUIT';
            this.inSight = true;
            this.evading = false;
            this.sightLossGrace = 2.6;
            this.carSwappedHidden = false;
            this.lastKnownPos.copy(K.Player.position);
            this.lastKnownVeh = K.Player.currentVehicle || null;
            this.evadeDuration = EVADE_SECONDS[this.wantedStars] || 28;
            this.escapeTimer = this.evadeDuration;
          } else {
            if (this.sightLossGrace > 0) {
              this.sightLossGrace -= dt;
              this.lastKnownPos.lerp(K.Player.position, Math.min(1, dt * 1.4));
            } else {
              if (!this.evading) {
                this.aiState = 'SEARCH';
                this.evading = true;
                this.inSight = false;
                if (K.UI) K.UI.showToast('LINE OF SIGHT BROKEN — Police in SEARCH mode! Stay hidden while stars flash!');
              }
              const stealthMult = (shelteredNow || this.carSwappedHidden) ? 2.0 : 1.0;
              this.escapeTimer = Math.max(0, this.escapeTimer - dt * stealthMult);
              if (this.escapeTimer <= 0) {
                this.clearWanted(false);
                K.UI.showToast('WANTED CLEARED! Police lost your trail and returned to PATROL!');
                return;
              }
            }
          }
        }

        this.sirenClock += dt;
        if (this.sirenClock >= 0.34) {
          this.sirenClock = 0;
          this.sirenPhase = !this.sirenPhase;
          if (this.wantedStars >= 2 && (this.inSight || this.cruisers.some((c) => Math.hypot(c.position.x - K.Player.position.x, c.position.z - K.Player.position.z) < 58))) {
            K.AudioFX.sirenTick(this.sirenPhase);
          }
        }
      }

      if (K.Player.currentVehicle && !K.Player.currentVehicle.isTrain && !K.Player.currentVehicle.flatTires) {
        const pv = K.Player.currentVehicle;
        for (let i = 0; i < this.roadblocks.length; i++) {
          const rb = this.roadblocks[i];
          const dx = pv.position.x - rb.x, dz = pv.position.z - rb.z;
          const cosR = Math.cos(-rb.rotY), sinR = Math.sin(-rb.rotY);
          const lx = dx * cosR - dz * sinR, lz = dx * sinR + dz * cosR;
          if (Math.abs(pv.position.y || 0) < 1.4 && Math.abs(lx) < 4.7 && Math.abs(lz) < 1.15) {
            pv.flatTires = true;
            K.AudioFX.tirePop();
            K.Physics.triggerShake(0.65);
            K.UI.showToast('SPIKE STRIP HIT! Flat tires! Patch in Phone (₹60) or Imtiaz’s Garage (FREE).');
          }
        }
      }

      if (this.chopper && !(K.Anime && K.Anime.isFrozenAt(this.chopper.pos.x, this.chopper.pos.z))) {
        const ch = this.chopper;
        ch.orbitAngle += dt * 0.42;
        // GTA 5 Realism: Chopper orbits Last Known Position (LKP) when evading instead of cheating through roofs!
        const chFocus = this.evading ? this.lastKnownPos : K.Player.position;
        const orbitR = this.evading ? 38 : 26;
        const targetX = chFocus.x + Math.cos(ch.orbitAngle) * orbitR;
        const targetZ = chFocus.z + Math.sin(ch.orbitAngle) * orbitR;
        ch.pos.x += (targetX - ch.pos.x) * Math.min(1, dt * 1.4);
        ch.pos.z += (targetZ - ch.pos.z) * Math.min(1, dt * 1.4);
        ch.pos.y = 25 + Math.sin(t * 1.6) * 1.2;

        ch.mesh.position.copy(ch.pos);
        ch.mesh.rotation.y = Math.atan2(chFocus.x - ch.pos.x, chFocus.z - ch.pos.z);
        ch.mesh.rotation.x = 0.14;
        ch.mesh.userData.mainRotor.rotation.y += dt * 24;
        ch.mesh.userData.tailRotor.rotation.x += dt * 32;
        ch.mesh.userData.redStrobe.visible = this.sirenPhase;
        ch.mesh.userData.blueStrobe.visible = !this.sirenPhase;

        const sweepRad = this.evading ? 18.0 : 4.5;
        const sweepX = chFocus.x + Math.sin(t * 1.15) * sweepRad;
        const sweepZ = chFocus.z + Math.cos(t * 0.92) * sweepRad;
        ch.spotPos.x += (sweepX - ch.spotPos.x) * Math.min(1, dt * 2.2);
        ch.spotPos.z += (sweepZ - ch.spotPos.z) * Math.min(1, dt * 2.2);
        ch.groundSpot.position.set(ch.spotPos.x, 0.16, ch.spotPos.z);

        const mid = ch.pos.clone().add(ch.spotPos).multiplyScalar(0.5);
        ch.cone.position.copy(mid);
        const dirVec = ch.spotPos.clone().sub(ch.pos);
        ch.cone.scale.set(1, dirVec.length() / 30, 1);
        ch.cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dirVec.clone().normalize());

        this.chopperAudioTimer += dt;
        if (this.chopperAudioTimer >= 0.22) {
          this.chopperAudioTimer = 0;
          K.AudioFX.chopperThump();
        }

        if (ch.hp <= 120 && Math.random() < 0.35) K.Physics.spawnDust(ch.pos.x, ch.pos.y, ch.pos.z, 0x27272A);
        const sheltered = (K.Metro && K.Metro.isPlayerUnderground()) || (K.Zyrac && K.Zyrac.isInsideStudio(K.Player.position)) || (K.SameerTrading && K.SameerTrading.isInsideShop(K.Player.position)) || (K.MFClinic && K.MFClinic.isInsideClinic(K.Player.position)) || (K.Dubai && K.Dubai.isInsideMuseum && K.Dubai.isInsideMuseum(K.Player.position)) || (K.DubaiHospital && K.DubaiHospital.isInsideHospital(K.Player.position)) || !!(K.Luxury && K.Luxury.isInsideResidence(K.Player.position));
        // 4★–5★ Military Attack Chopper Aerial Gunfire when player is spotted & unsheltered!
        this.chopperFireCd = Math.max(0, (this.chopperFireCd || 0) - dt);
        if (!sheltered && !this.evading && this.wantedStars >= 4 && this.chopperFireCd <= 0 && K.Weapons) {
          const dChP = Math.hypot(K.Player.position.x - ch.pos.x, K.Player.position.z - ch.pos.z);
          if (dChP < 58) {
            this.chopperFireCd = this.wantedStars >= 5 ? 0.95 : 1.45;
            const mzl = ch.pos.clone().add(new THREE.Vector3(0, -1.6, 0));
            const aim = new THREE.Vector3(
              K.Player.position.x - mzl.x + (Math.random() - 0.5) * 1.8,
              (K.Player.position.y + 1.0) - mzl.y,
              K.Player.position.z - mzl.z + (Math.random() - 0.5) * 1.8
            ).normalize();
            K.Weapons.spawnEnemyBullet(mzl, aim, this.wantedStars >= 5 ? 16 : 12);
            if (K.AudioFX && K.AudioFX.gunshot) K.AudioFX.gunshot('m4a1');
          }
        }
        if (!sheltered && Math.hypot(K.Player.position.x - ch.spotPos.x, K.Player.position.z - ch.spotPos.z) < 6.0) {
          this.spotlightHitTime += dt;
          if (this.spotlightHitTime > 2.5 && this.wantedStars < 5) {
            this.spotlightHitTime = 0;
            this.wantedStars = 5;
            this.evadeDuration = EVADE_SECONDS[5];
            this.escapeTimer = this.evadeDuration;
            this.syncCruiserCount();
            K.UI.showToast('5★ FULL MILITARY LOCKDOWN! Attack Chopper locked on!');
          }
        }
      }

      for (let i = 0; i < this.cruisers.length; i++) {
        const pc = this.cruisers[i];
        // Sync per-unit AI state ('PATROL' | 'PURSUIT' | 'SEARCH')
        pc.aiState = this.wantedStars === 0 ? 'PATROL' : (this.evading ? 'SEARCH' : 'PURSUIT');
        const lightsActive = (pc.aiState === 'PURSUIT' || pc.aiState === 'SEARCH');
        const redOn = lightsActive && this.sirenPhase;
        const blueOn = lightsActive && !this.sirenPhase;
        pc.redBeacon.material.color.setHex(redOn ? 0xFF2A2A : 0x450A0A);
        pc.blueBeacon.material.color.setHex(blueOn ? 0x3B82F6 : 0x172554);
        pc.redHalo.visible = redOn;
        pc.blueHalo.visible = blueOn;

        if (K.Player.currentVehicle === pc) continue;

        // === STATE 1: CALM AMBIENT PATROL (Wanted Level 0 — Follow RoadGraph with Lights OFF!) ===
        if (pc.aiState === 'PATROL') {
          const rgP = K.RoadGraph;
          if (rgP && rgP.ready && rgP.edges.length > 0) {
            let edge = rgP.edges[pc.currentEdgeId];
            if (!edge) {
              const snap = rgP.projectToRoad(pc.position.x, pc.position.z, -1);
              pc.currentEdgeId = snap ? snap.edgeId : 0;
              edge = rgP.edges[pc.currentEdgeId];
              if (edge) { pc.patrolFrom = edge.a; pc.patrolTo = edge.b; }
            }
            if (edge) {
              const nFrom = rgP.nodes[pc.patrolFrom] || rgP.nodes[edge.a];
              const nTo = rgP.nodes[pc.patrolTo] || rgP.nodes[edge.b];
              const edx = nTo.x - nFrom.x, edz = nTo.z - nFrom.z;
              const eLen = Math.hypot(edx, edz) || 1;
              const progT = ((pc.position.x - nFrom.x) * edx + (pc.position.z - nFrom.z) * edz) / (eLen * eLen);
              if (progT >= 0.90 || Math.hypot(nTo.x - pc.position.x, nTo.z - pc.position.z) < 5.5) {
                const adj = nTo.adj.filter((a) => a.to !== pc.patrolFrom);
                const pick = adj.length ? adj[Math.floor(Math.random() * adj.length)] : nTo.adj[0];
                if (pick) { pc.patrolFrom = nTo.id; pc.patrolTo = pick.to; pc.currentEdgeId = pick.edgeId; }
              }
              const lp = rgP.getLanePoint(pc.patrolFrom, pc.patrolTo, pc.currentEdgeId, Math.min(1, Math.max(0.08, progT + 7.5 / eLen)), 0.24);
              const wantY = Math.atan2(lp.x - pc.position.x, lp.z - pc.position.z);
              let dY = wantY - pc.rotationY;
              while (dY > Math.PI) dY -= Math.PI * 2;
              while (dY < -Math.PI) dY += Math.PI * 2;
              pc.steerAngle = Math.max(-0.5, Math.min(0.5, dY));
              pc.rotationY += Math.max(-2.6 * dt, Math.min(2.6 * dt, dY));
              const fX = Math.sin(pc.rotationY), fZ = Math.cos(pc.rotationY);
              const pSpd = (pc.hp <= 0) ? 0 : (11.8 * Math.max(0.45, 1 - Math.abs(dY) * 0.55));
              pc.vel.x += (fX * pSpd - pc.vel.x) * Math.min(1, dt * 4.5);
              pc.vel.z += (fZ * pSpd - pc.vel.z) * Math.min(1, dt * 4.5);
              pc.position.x += pc.vel.x * dt;
              pc.position.z += pc.vel.z * dt;
              rgP.constrainToRoad(pc, dt);
              const gP = K.Riverfront ? K.Riverfront.getGroundInfo(pc.position.x, pc.position.z, pc.position.y + 0.6) : { y: 0.130 };
              pc.position.y += (gP.y - pc.position.y) * Math.min(1, dt * 14);
              const curS = Math.hypot(pc.vel.x, pc.vel.z);
              pc.wheels.forEach((w) => (w.rotation.x += curS * dt * 2.4));
              pc.frontWheelPivots.forEach((p) => (p.rotation.y = pc.steerAngle * 0.65));
            }
          }
          continue;
        }
        if (K.Anime && K.Anime.isFrozenAt(pc.position.x, pc.position.z)) continue;

        const pcGnd = K.Riverfront ? K.Riverfront.getGroundInfo(pc.position.x, pc.position.z, pc.position.y + 0.5).y : 0.125;
        if (!pc.isFloating && (pc.position.y > pcGnd + 0.12 || (pc.vy && pc.vy > 0))) {
          pc.vy = (pc.vy || 0) - 24 * dt;
          pc.position.y += pc.vy * dt;
          if (pc.position.y <= pcGnd) {
            pc.position.y = pcGnd;
            if (Math.abs(pc.vy) > 5) { pc.vy = -pc.vy * 0.28; K.AudioFX.crash(0.6); }
            else pc.vy = 0;
          }
        }

        const rg = K.RoadGraph;
        const distracted = K.Combat && K.Combat.distractionTimer > 0 && K.Combat.distractionPos &&
          Math.hypot(K.Combat.distractionPos.x - pc.position.x, K.Combat.distractionPos.z - pc.position.z) < 75;
        const distToPlayer = Math.hypot(K.Player.position.x - pc.position.x, K.Player.position.z - pc.position.z);
        // GTA 5 Pursuit vs Search Mode: when evading, cruisers fan out and patrol around Last Known Position (LKP)!
        let aimX, aimZ;
        if (distracted) {
          aimX = K.Combat.distractionPos.x;
          aimZ = K.Combat.distractionPos.z;
        } else if (this.wantedStars === 1) {
          // 1★: Patrol unit drives calmly to the INCIDENT SCENE to inspect — does NOT chase player!
          aimX = this.incidentPos.x;
          aimZ = this.incidentPos.z;
        } else if (this.evading) {
          const searchAng = t * 0.35 + i * 2.1;
          const searchR = 22 + (i % 3) * 16;
          aimX = this.lastKnownPos.x + Math.cos(searchAng) * searchR;
          aimZ = this.lastKnownPos.z + Math.sin(searchAng) * searchR;
        } else {
          // Tactical Box-In Pursuit: Cruiser #0 leads/intercepts front, #1/#2 flank left & right to box player in!
          const leadT = (this.wantedStars >= 3 && K.Player.speed > 4.0) ? Math.min(1.05, distToPlayer / 28.0) : 0.25;
          const pFwdX = Math.sin(K.Player.rotationY), pFwdZ = Math.cos(K.Player.rotationY);
          const pRtX = Math.cos(K.Player.rotationY), pRtZ = -Math.sin(K.Player.rotationY);
          const boxSide = i === 0 ? 0 : (i % 2 === 1 ? 1 : -1);
          const boxAhead = (this.wantedStars >= 3 && distToPlayer < 24 && i > 0) ? 3.8 : 0;
          const boxLat = (this.wantedStars >= 3 && distToPlayer < 24) ? boxSide * 3.4 : 0;
          aimX = K.Player.position.x + (K.Player.vel ? K.Player.vel.x : 0) * leadT + pFwdX * boxAhead + pRtX * boxLat;
          aimZ = K.Player.position.z + (K.Player.vel ? K.Player.vel.z : 0) * leadT + pFwdZ * boxAhead + pRtZ * boxLat;
        }

        // HYBRID A* ROAD + DYNAMIC OFF-ROAD PATROL PURSUIT!
        // Cruisers route cleanly via A* roads at long range, then jump curbs onto grass, promenades & desert sand to chase off-road players!
        let navX = aimX, navZ = aimZ;
        let holdAtRoadCurb = false;
        let offRoadMode = false;

        const goalG = K.Riverfront ? K.Riverfront.getGroundInfo(aimX, aimZ, K.Player.position.y + 0.5) : { y: 0.125 };
        const goalWave = K.Flood ? K.Flood.getWaveHeight(aimX, aimZ) : -99;
        const targetIsDryOffRoad = (goalWave < goalG.y + 0.55) && ((K.Player.position.y || 0) > -2.4) && (Math.abs((K.Player.position.y || 0) - (pc.position.y || 0)) < 3.6);

        if (rg && rg.ready) {
          const pcSnap = rg.projectToRoad(pc.position.x, pc.position.z, pc.currentEdgeId ?? -1);
          const goalSnap = rg.projectToRoad(aimX, aimZ, -1);
          if (pcSnap) pc.currentEdgeId = pcSnap.edgeId;

          const playerOffRoad = !!(goalSnap && !goalSnap.inDrivableArea);
          const distAim = Math.hypot(aimX - pc.position.x, aimZ - pc.position.z);

          // Engage Off-Road Pursuit when player ducks off-road within 58m on drivable dry ground!
          if (playerOffRoad && targetIsDryOffRoad && distAim < 58) {
            offRoadMode = true;
            pc.offRoadPursuit = true;
          } else if (!playerOffRoad && distAim > 20 && pcSnap && pcSnap.inDrivableArea) {
            pc.offRoadPursuit = false;
          } else if (pc.offRoadPursuit && targetIsDryOffRoad && distAim < 68) {
            offRoadMode = true;
          } else {
            pc.offRoadPursuit = false;
          }

          if (offRoadMode) {
            // Direct tactical flanking intercept across grass, plazas, riverfront & Dubai sand!
            const flankAngle = ((i % 3) - 1) * 0.42;
            const aimAng = Math.atan2(aimX - pc.position.x, aimZ - pc.position.z) + (distAim > 11 ? flankAngle * 0.35 : 0);
            navX = pc.position.x + Math.sin(aimAng) * Math.min(distAim, 18);
            navZ = pc.position.z + Math.cos(aimAng) * Math.min(distAim, 18);
          } else {
            // Standard high-speed A* road routing with Forward-Progress Node Trimming (ZERO U-turn circling!)
            pc.pathTimer = (pc.pathTimer || 0) - dt;
            if (pc.pathTimer <= 0 && goalSnap) {
              pc.pathTimer = 0.70 + i * 0.10;
              const freshPath = rg.findPath(pc.position.x, pc.position.z, goalSnap.x, goalSnap.z, 8.0);
              // Drop node[0] immediately if cruiser is already ahead of node[0] toward node[1] (prevents looping back!)
              if (freshPath && freshPath.length >= 2) {
                const n0 = rg.nodes[freshPath[0]], n1 = rg.nodes[freshPath[1]];
                const segX = n1.x - n0.x, segZ = n1.z - n0.z;
                const toCarX = pc.position.x - n0.x, toCarZ = pc.position.z - n0.z;
                const segLenSq = segX * segX + segZ * segZ || 1;
                const proj = (toCarX * segX + toCarZ * segZ) / segLenSq;
                if (proj > 0.08 && proj < 1.15) freshPath.shift();
              }
              pc.roadPath = freshPath;
            }

            if (goalSnap && pcSnap && pcSnap.edgeId === goalSnap.edgeId) {
              const flankLane = ((i % 3) - 1) * Math.min(1.6, goalSnap.halfWidth * 0.22);
              const e = goalSnap.edge;
              const lx = e.dz, lz = -e.dx;
              navX = goalSnap.x + lx * flankLane;
              navZ = goalSnap.z + lz * flankLane;
              if (!goalSnap.inDrivableArea && !targetIsDryOffRoad && Math.hypot(navX - pc.position.x, navZ - pc.position.z) < 5.5) {
                holdAtRoadCurb = true;
              }
            } else if (pc.roadPath && pc.roadPath.length > 0) {
              while (pc.roadPath.length > 1) {
                const nd = rg.nodes[pc.roadPath[0]];
                if (Math.hypot(nd.x - pc.position.x, nd.z - pc.position.z) < 10.5) {
                  pc.roadPath.shift();
                } else {
                  break;
                }
              }
              const nextNode = rg.nodes[pc.roadPath[0]];
              if (pc.roadPath.length >= 2) {
                const e = rg.getEdgeBetween(pc.roadPath[0], pc.roadPath[1]);
                const dN0 = Math.hypot(nextNode.x - pc.position.x, nextNode.z - pc.position.z);
                if (e && dN0 < 15.0) {
                  const lp = rg.getLanePoint(pc.roadPath[0], pc.roadPath[1], e.id, 0.28, 0.16);
                  navX = lp.x; navZ = lp.z;
                } else {
                  navX = nextNode.x; navZ = nextNode.z;
                }
              } else if (goalSnap) {
                const dToLast = Math.hypot(nextNode.x - pc.position.x, nextNode.z - pc.position.z);
                if (dToLast < 12.0) {
                  navX = goalSnap.x; navZ = goalSnap.z;
                  if (!goalSnap.inDrivableArea && !targetIsDryOffRoad && Math.hypot(navX - pc.position.x, navZ - pc.position.z) < 5.5) {
                    holdAtRoadCurb = true;
                  }
                } else {
                  navX = nextNode.x; navZ = nextNode.z;
                }
              }
            } else if (goalSnap) {
              navX = goalSnap.x; navZ = goalSnap.z;
            }
          }
        }

        const toNavX = navX - pc.position.x;
        const toNavZ = navZ - pc.position.z;
        const distToNav = Math.hypot(toNavX, toNavZ);
        let targetYaw = holdAtRoadCurb
          ? Math.atan2(K.Player.position.x - pc.position.x, K.Player.position.z - pc.position.z)
          : Math.atan2(toNavX, toNavZ);

        // REALISTIC 5-RAY OBSTACLE AVOIDANCE + 3-POINT REVERSE TURN (ZERO ROUND-AND-ROUND CIRCLING!)
        pc.unstuckTimer = Math.max(0, (pc.unstuckTimer || 0) - dt);
        pc.avoidHold = Math.max(0, (pc.avoidHold || 0) - dt);
        const curSpd = Math.hypot(pc.vel.x, pc.vel.z);

        let rawDiff = targetYaw - pc.rotationY;
        while (rawDiff > Math.PI) rawDiff -= Math.PI * 2;
        while (rawDiff < -Math.PI) rawDiff += Math.PI * 2;

        // Trigger a realistic 3-point reverse turn if stuck OR if target is sharply behind the cruiser!
        const incidentStop = (this.wantedStars === 1 && Math.hypot(this.incidentPos.x - pc.position.x, this.incidentPos.z - pc.position.z) < 10.0);
        const dismountStop = (this.wantedStars >= 2 && !K.Player.currentVehicle && distToPlayer < 12.0 && (pc.hp === undefined || pc.hp > 0));
        const boxedStop = (this.wantedStars >= 2 && K.Player.currentVehicle && distToPlayer < 6.4 && K.Player.speed < 2.5 && (pc.hp === undefined || pc.hp > 0));
        const wantsStop = holdAtRoadCurb || incidentStop || dismountStop || boxedStop;

        if (!wantsStop && pc.unstuckTimer <= 0) {
          if (curSpd < 1.3 && distToPlayer > 6.5) {
            pc.stuckAccum = (pc.stuckAccum || 0) + dt;
            if (pc.stuckAccum > 0.75) {
              pc.stuckAccum = 0;
              pc.unstuckTimer = 0.85;
              pc.unstuckDir = rawDiff >= 0 ? -1 : 1;
            }
          } else if (Math.abs(rawDiff) > 2.05 && distToNav < 18.0 && curSpd < 9.0) {
            // Sharp U-turn needed: execute crisp 3-point reverse instead of orbiting in a wide donut!
            pc.unstuckTimer = 0.75;
            pc.unstuckDir = rawDiff >= 0 ? -1 : 1;
          } else {
            pc.stuckAccum = Math.max(0, (pc.stuckAccum || 0) - dt * 0.5);
          }
        }

        let reversingOut = pc.unstuckTimer > 0 && !wantsStop;
        if (!reversingOut && !wantsStop && K.Physics) {
          const probeDist = Math.min(5.6, Math.max(3.2, distToNav * 0.65));
          const probeSafe = (ang) => {
            const px = pc.position.x + Math.sin(ang) * probeDist;
            const pz = pc.position.z + Math.cos(ang) * probeDist;
            if (!K.Physics.isSpotClear(px, pz, 1.25, pc.position.y || 0, true)) return false;
            const pg = K.Riverfront ? K.Riverfront.getGroundInfo(px, pz, (pc.position.y || 0) + 0.5) : { y: 0 };
            const pw = K.Flood ? K.Flood.getWaveHeight(px, pz) : -99;
            return pw < pg.y + 0.55;
          };
          if (!probeSafe(targetYaw)) {
            const pref = pc.avoidHold > 0 ? (pc.avoidSign || 1) : (rawDiff >= 0 ? 1 : -1);
            const candidates = [0.46 * pref, -0.46 * pref, 0.92 * pref, -0.92 * pref];
            let found = false;
            for (let ci = 0; ci < candidates.length; ci++) {
              if (probeSafe(targetYaw + candidates[ci])) {
                targetYaw += candidates[ci];
                pc.avoidSign = candidates[ci] >= 0 ? 1 : -1;
                pc.avoidHold = 0.55;
                found = true;
                break;
              }
            }
            if (!found) {
              // Completely boxed ahead -> reverse cleanly instead of spinning in circles!
              pc.unstuckTimer = 0.80;
              pc.unstuckDir = -pref;
              reversingOut = true;
            }
          }
        }

        let diff = targetYaw - pc.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        // Speed-realistic steering: stops turret-spinning in place while keeping tight crisp turns!
        const steerAuthority = Math.min(1.0, Math.max(0.28, curSpd / 5.0));
        if (reversingOut) {
          pc.steerAngle = (pc.unstuckDir || 1) * 0.52;
          pc.rotationY += (pc.unstuckDir || 1) * 1.95 * dt;
        } else if (!wantsStop) {
          const maxTurnRate = (Math.abs(diff) > 1.0 ? 3.4 : 2.9) * steerAuthority;
          pc.steerAngle = Math.max(-0.55, Math.min(0.55, diff));
          pc.rotationY += Math.max(-maxTurnRate * dt, Math.min(maxTurnRate * dt, diff));
        }

        // Wrecked & damaged KTR Patrol cruisers emit engine smoke and lose pursuit speed!
        if (typeof pc.hp !== 'number') pc.hp = 100;
        if (pc.hp <= 65 && Math.random() < (pc.hp <= 0 ? 0.42 : pc.hp <= 35 ? 0.24 : 0.12)) {
          const fx = Math.sin(pc.rotationY), fz = Math.cos(pc.rotationY);
          const col = pc.hp <= 0 ? (Math.random() < 0.28 ? 0xEF4444 : 0x18181B) : (pc.hp <= 35 ? 0x27272A : 0x94A3B8);
          K.Physics.spawnDust(pc.position.x + fx * 1.25, (pc.position.y || 0) + 0.88, pc.position.z + fz * 1.25, col);
        }
        const hpScale = pc.hp <= 0 ? 0.0 : (pc.hp <= 35 ? 0.68 : (pc.hp <= 65 ? 0.90 : 1.0));
        const starSpd = this.wantedStars === 1 ? 14.0 : (this.wantedStars === 2 ? 16.0 : (this.wantedStars === 3 ? 28.5 : (this.wantedStars === 4 ? 32.5 : 35.5)));
        const chaseSpeed = starSpd * (offRoadMode ? 0.80 : 1.0) * hpScale;
        // Realistic Corner Braking: slow firmly on sharp turns so turning radius stays small (NO circling!)
        const absD = Math.abs(diff);
        const turnSlow = absD < 0.28 ? 1.0 : absD < 0.95 ? Math.max(0.32, 1.0 - (absD - 0.28) * 0.95) : 0.22;
        let desiredSpd = pc.hp <= 0 ? 0 : (reversingOut ? -6.8 : (wantsStop ? 0 : chaseSpeed * turnSlow));
        if (K.Player.currentVehicle && distToPlayer < 8.5 && K.Player.speed < 4.0 && !reversingOut && !wantsStop && pc.hp > 0) {
          desiredSpd = Math.min(desiredSpd, Math.max(3.5, distToPlayer * 0.9));
        }

        // Responsive cruiser acceleration & real spring-damper roll/pitch physics
        pc.vel.x += (Math.sin(pc.rotationY) * desiredSpd - pc.vel.x) * Math.min(1, dt * 7.2);
        pc.vel.z += (Math.cos(pc.rotationY) * desiredSpd - pc.vel.z) * Math.min(1, dt * 7.2);
        pc.floodRoll = Math.max(-0.14, Math.min(0.14, (pc.steerAngle || 0) * Math.min(1, Math.hypot(pc.vel.x, pc.vel.z) * 0.05) * 0.16));

        // Deploy On-Foot Units: NONE at 1★–2★ (acknowledge/shadow only); Danda Cops at 3★; Military Commandos at 4★–5★!
        pc.deployCd = Math.max(0, (pc.deployCd || 0) - dt);
        if (pc.hp > 0 && pc.deployCd <= 0 && this.wantedStars >= 3) {
          const shouldDeploy = (!K.Player.currentVehicle && distToPlayer < (this.wantedStars >= 4 ? 26.0 : 19.0)) ||
            (K.Player.currentVehicle && distToPlayer < 14.5 && K.Player.speed < 6.5);
          if (shouldDeploy) {
            pc.deployCd = this.wantedStars >= 4 ? 5.2 : 7.0;
            const sideX = pc.position.x + Math.cos(pc.rotationY) * 2.2;
            const sideZ = pc.position.z - Math.sin(pc.rotationY) * 2.2;
            const isMilitaryUnit = this.wantedStars >= 4;
            this.spawnFootOfficer(sideX, sideZ, isMilitaryUnit);
          }
        }

        if (pc.angVel && Math.abs(pc.angVel) > 0.01) {
          pc.rotationY += pc.angVel * dt;
          pc.angVel *= Math.pow(0.08, dt);
        }
        pc.position.x += pc.vel.x * dt;
        pc.position.z += pc.vel.z * dt;

        // Road Containment ONLY when on road-routing mode; off-road pursuit uses real building/water physics!
        if (!offRoadMode && rg && rg.ready) {
          rg.constrainToRoad(pc, dt);
        } else if (offRoadMode && Math.hypot(pc.vel.x, pc.vel.z) > 4.2 && Math.random() < 0.28) {
          const fx = Math.sin(pc.rotationY), fz = Math.cos(pc.rotationY);
          K.Physics.spawnDust(pc.position.x - fx * 1.4, (pc.position.y || 0) + 0.18, pc.position.z - fz * 1.4, 0xD6C39A);
        }

        // Smooth bridge elevation (Gandhi–Riverfront Arch Bridge!)
        if (!pc.isFloating && K.Riverfront) {
          const gInf = K.Riverfront.getGroundInfo(pc.position.x, pc.position.z, pc.position.y + 0.65);
          if (pc.position.y <= gInf.y + 0.65 && (pc.vy || 0) <= 0.5) {
            pc.position.y += (gInf.y - pc.position.y) * Math.min(1, dt * 16);
            pc.floodPitch = -Math.atan((gInf.slopeX || 0) * Math.sin(pc.rotationY));
          }
        }
        if (pc.brakeLights) {
          pc.brakeLights.forEach((bl) => bl.material.color.setHex((wantsStop || absD > 0.75) ? 0xFF2222 : 0x7F1D1D));
        }

        const spd = Math.hypot(pc.vel.x, pc.vel.z);
        pc.wheels.forEach((w) => (w.rotation.x += (spd * dt) / 0.34));
        pc.frontWheelPivots.forEach((p) => (p.rotation.y = pc.steerAngle * 0.6));

        const dyPlayer = Math.abs((K.Player.position.y || 0) - (pc.position.y || 0));
        const canBustHere = (pc.hp === undefined || pc.hp > 0) && dyPlayer < 2.4 && !(K.Aviation && K.Aviation.skydiving) && !(K.Metro && K.Metro.isPlayerUnderground()) && !(K.Player.currentVehicle && K.Player.currentVehicle.isTrain);
        // Only 3★ pins cars to STOP & PULL OUT -> LATHICHARGE! (1★ unknown, 2★ caution, 4★–5★ direct shoot-to-kill!)
        if (this.wantedStars === 3 && canBustHere && distToPlayer < 6.4 && K.Player.speed < 6.5 && this.bustedCooldown <= 0) {
          pc._pinningPlayer = true;
        } else {
          pc._pinningPlayer = false;
        }
      }

      // =====================================================================
      // 3★ ACCURATE CAR STOP → PULL OUT OF CAR → LATHICHARGE ARREST SEQUENCE!
      // =====================================================================
      let arrestRate = 0;
      let pinningCarNow = false;
      for (let i = 0; i < this.cruisers.length; i++) {
        if (this.cruisers[i]._pinningPlayer) {
          if (K.Player.currentVehicle) pinningCarNow = true;
          else if (this.wantedStars === 3) arrestRate += 0.36;
        }
      }

      const pv = K.Player.currentVehicle;
      if (this.wantedStars === 3 && pv && !pv.isTrain && !pv.isHelicopter && !pv.isWatercraft && this.bustedCooldown <= 0) {
        const nearCop = this.officers.find((o) => !o.isDead && o.knockdownTimer <= 0 && Math.hypot(o.pos.x - K.Player.position.x, o.pos.z - K.Player.position.z) < 3.6);
        if ((pinningCarNow || nearCop) && K.Player.speed < 6.5) {
          // Step 1: Police forcibly STOP the car!
          pv.vel.multiplyScalar(Math.pow(0.02, dt));
          this.pullOutPinTimer += dt;
          if (this.pullOutPinTimer >= 0.65) {
            // Step 2: Police PULL player OUT of the car door onto the street!
            this.pullOutPinTimer = 0;
            this.pullOutLockTimer = 2.6;
            const prevVeh = pv;
            K.Player.toggleVehicle();
            K.Player.staggerTimer = 1.65;
            if (prevVeh) prevVeh.vel.set(0, 0, 0);
            if (this.officers.length < 2) {
              this.spawnFootOfficer(K.Player.position.x + 1.8, K.Player.position.z + 1.2, false);
              this.spawnFootOfficer(K.Player.position.x - 1.8, K.Player.position.z - 1.2, false);
            }
            if (K.AudioFX) { K.AudioFX.crash(0.55); if (K.AudioFX.dandaWhack) K.AudioFX.dandaWhack(); }
            if (K.Physics) K.Physics.triggerShake(0.50);
            if (K.UI) {
              if (K.UI.haptic) K.UI.haptic([35, 25, 45]);
              K.UI.showToast('3★ POLICE STOPPED YOUR CAR & PULLED YOU OUT! LATHICHARGE!');
            }
          }
        } else {
          this.pullOutPinTimer = Math.max(0, this.pullOutPinTimer - dt * 1.5);
        }
      } else {
        this.pullOutPinTimer = 0;
      }

      const canOfficerInteract = this.wantedStars > 0 && this.bustedCooldown <= 0 &&
        !K.Player.isSwimming &&
        !(K.Aviation && K.Aviation.skydiving) &&
        !(K.DubaiLife && K.DubaiLife.ziplineActive) &&
        !(K.Superheroes && K.Superheroes.isFlying) &&
        !(K.Metro && K.Metro.isPlayerUnderground()) &&
        !(K.Player.currentVehicle && (K.Player.currentVehicle.isTrain || K.Player.currentVehicle.isHelicopter));

      for (let i = this.officers.length - 1; i >= 0; i--) {
        const o = this.officers[i];
        if (K.Anime && K.Anime.isFrozenAt(o.pos.x, o.pos.z)) continue;

        // Despawn dead officers ONLY out of sight (or far away) — dead officers NEVER stand back up!
        const distP = Math.hypot(K.Player.position.x - o.pos.x, K.Player.position.z - o.pos.z);
        if (distP > 95 || (o.isDead && ((o.deadTimer <= 0 && distP > 24) || o.deadTimer < -12))) {
          if (K.Perf) K.Perf.disposeObject(o.rig.root); else this.scene.remove(o.rig.root);
          this.officers.splice(i, 1);
          continue;
        }

        // Ragdoll knockdown & dead physics (when punched, hit with bat, shot, or run over!)
        if (o.isDead || o.knockdownTimer > 0) {
          K.NPCs.stepKnockdown(o, dt);
          o.rig.root.position.copy(o.pos);
          continue;
        }

        if (o.speechTimer > 0) {
          o.speechTimer -= dt;
          if (o.speechTimer <= 0 && o.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(o.speechSprite); else o.rig.root.remove(o.speechSprite);
            o.speechSprite = null;
          }
        }
        o.shoutCd = Math.max(0, (o.shoutCd || 0) - dt);
        if (canOfficerInteract && distP < 18 && o.shoutCd <= 0 && !o.speechSprite) {
          o.shoutCd = 6.5 + Math.random() * 4.5;
          const copLines = ['ROKO! KTR PATROL!', 'HATH UPAR KARO!', 'GAADI SIDE MEIN LAGAO!', 'STOP RIGHT THERE!'];
          const sp = K.Textures.createSpeechSprite(copLines[Math.floor(Math.random() * copLines.length)], {
            speaker: 'KTR PATROL',
            bg: '#EFF6FF',
            accent: '#2563EB'
          });
          sp.scale.set(3.45, 0.96, 1); sp.position.set(0, 2.58, 0);
          o.rig.root.add(sp); o.speechSprite = sp; o.speechTimer = 3.0;
        }
        o.swingCooldown = Math.max(0, (o.swingCooldown || 0) - dt);
        o.swingAnim = Math.max(0, (o.swingAnim || 0) - dt * 3.8);
        o.shootCooldown = Math.max(0, (o.shootCooldown || 0) - dt);

        const oGoal = this.evading ? this.lastKnownPos : K.Player.position;
        const toPx = oGoal.x - o.pos.x;
        const toPz = oGoal.z - o.pos.z;
        let runYaw = Math.atan2(toPx, toPz);

        // Dual-whisker building & water avoidance for sprint pursuit
        if (distP > 2.4 && K.Physics) {
          const probe = (ang) => {
            const px = o.pos.x + Math.sin(ang) * 2.2;
            const pz = o.pos.z + Math.cos(ang) * 2.2;
            if (!K.Physics.isSpotClear(px, pz, 0.45, o.pos.y)) return false;
            const pg = K.Riverfront ? K.Riverfront.getGroundInfo(px, pz, o.pos.y + 0.5) : { y: 0 };
            const pw = K.Flood ? K.Flood.getWaveHeight(px, pz) : -99;
            return pw < pg.y + 0.65;
          };
          if (!probe(runYaw)) {
            if (probe(runYaw + 0.65)) runYaw += 0.65;
            else if (probe(runYaw - 0.65)) runYaw -= 0.65;
            else runYaw += (i % 2 === 0 ? 1.15 : -1.15);
          }
        }

        const wantDist = K.Player.currentVehicle ? 2.4 : 1.45;
        let spd = 0;
        if (distP > wantDist) {
          spd = o.speed;
          o.vel.x += (Math.sin(runYaw) * spd - o.vel.x) * Math.min(1, dt * 10);
          o.vel.z += (Math.cos(runYaw) * spd - o.vel.z) * Math.min(1, dt * 10);
          o.pos.x += o.vel.x * dt;
          o.pos.z += o.vel.z * dt;
          if (K.Physics) K.Physics.resolveCircleWorld(o.pos, o.r, o.vel, o.pos.y);
          o.walkCycle += dt * (1.8 + spd * 1.45);
        } else {
          o.vel.multiplyScalar(Math.pow(0.02, dt));
          runYaw = Math.atan2(toPx, toPz);
        }

        const og = K.Riverfront ? K.Riverfront.getGroundInfo(o.pos.x, o.pos.z, o.pos.y + 0.6) : { y: 0.125 };
        o.pos.y += (og.y - o.pos.y) * Math.min(1, dt * 16);
        o.rig.root.position.copy(o.pos);
        o.rig.root.rotation.y = runYaw;

        if (K.Characters && K.Characters.applyRealisticGait) {
          K.Characters.applyRealisticGait(o.rig, o.walkCycle, spd, t + i * 0.5, {
            blend: spd > 0.3 ? 1 : 0,
            skipRightArm: o.swingAnim > 0
          });
        }
        // Danda Strike Arm Animation!
        if (o.swingAnim > 0) {
          const swingArc = Math.sin(o.swingAnim * Math.PI);
          o.rig.rightArm.shoulder.rotation.x = -2.45 + swingArc * 1.85;
          o.rig.rightArm.elbow.rotation.x = -0.35;
        }

        // 1. 2★–3★ LATHICHARGE (DANDA BEATDOWN) — Non-lethal arrest at 3★ after pulling player out of car!
        const dyO = Math.abs((K.Player.position.y || 0) - o.pos.y);
        if (!o.armed && this.wantedStars >= 2 && this.wantedStars <= 3 && canOfficerInteract && dyO < 2.2 && distP < (K.Player.currentVehicle ? 3.2 : 2.35)) {
          if (o.swingCooldown <= 0) {
            o.swingCooldown = 0.72;
            o.swingAnim = 1.0;
            if (K.AudioFX && K.AudioFX.dandaWhack) K.AudioFX.dandaWhack();
            if (K.Player.currentVehicle) {
              K.Physics.triggerShake(0.28);
              if (K.UI && K.UI.haptic) K.UI.haptic(20);
              if (K.UI) K.UI.showToast(this.wantedStars === 3 ? 'Officer grabbing your car door! Pulling you out!' : '2★ Officer warning you to pull over!');
            } else if (this.wantedStars === 3) {
              // 3★ LATHICHARGE: Vigorous danda hits + knockback + stagger, non-lethal floor at 14 HP so they ARREST you!
              const nx = toPx / (distP || 1), nz = toPz / (distP || 1);
              K.Player.vel.x += nx * 5.2;
              K.Player.vel.z += nz * 5.2;
              K.Player.staggerTimer = Math.max(K.Player.staggerTimer || 0, 0.72);
              if (K.Combat && K.Combat.health > 15) {
                const lathiDmg = Math.min(11, K.Combat.health - 14);
                if (lathiDmg > 0) K.Combat.takeDamage(lathiDmg, 'Lathicharged by KTR Patrol!');
              }
              if (K.Physics) {
                K.Physics.triggerShake(0.42);
                K.Physics.spawnDust(K.Player.position.x, K.Player.position.y + 1.1, K.Player.position.z, 0xF59E0B);
              }
              if (K.UI && K.UI.haptic) K.UI.haptic([24, 18, 28]);
            }
          }
          if (this.wantedStars === 3 && !K.Player.currentVehicle) {
            const staggerBoost = (K.Player.staggerTimer && K.Player.staggerTimer > 0) ? 1.55 : 1.0;
            arrestRate += 0.68 * staggerBoost;
          }
        }

        // 2. 4★–5★ MILITARY COMMANDOS — DIRECT SHOOT TO KILL (NO LATHICHARGE / NO ARREST, LETHAL RIFLE FIRE!)
        if ((o.armed || this.wantedStars >= 4) && this.wantedStars >= 4 && canOfficerInteract && !this.evading && dyO < 6.0 && distP < 38.0 && o.shootCooldown <= 0 && K.Weapons) {
          o.shootCooldown = this.wantedStars >= 5 ? (0.52 + Math.random() * 0.35) : (0.78 + Math.random() * 0.45);
          const muzzle = new THREE.Vector3(o.pos.x, o.pos.y + 1.38, o.pos.z);
          const spread = this.wantedStars >= 5 ? 0.55 : 0.85;
          const aim = new THREE.Vector3(
            K.Player.position.x - muzzle.x + (Math.random() - 0.5) * spread,
            (K.Player.position.y + 1.12) - muzzle.y,
            K.Player.position.z - muzzle.z + (Math.random() - 0.5) * spread
          ).normalize();
          K.Weapons.spawnEnemyBullet(muzzle, aim, this.wantedStars >= 5 ? 20 : 15);
          if (K.AudioFX && K.AudioFX.gunshot) K.AudioFX.gunshot('m4a1');
          o.swingAnim = 0.35;
        }
      }

      // Accumulate or Decay Live Arrest Progress Bar!
      if (arrestRate > 0 && this.wantedStars > 0 && this.bustedCooldown <= 0) {
        this.bustHoldTimer += dt * arrestRate;
        this.bustProgress = Math.min(1, this.bustHoldTimer / 1.45);
        this.syncBustUI();
        if (this.bustHoldTimer >= 1.45) {
          this.bustHoldTimer = 0;
          this.bustProgress = 0;
          this.syncBustUI();
          this.triggerBusted();
          return;
        }
      } else if (this.bustHoldTimer > 0) {
        this.bustHoldTimer = Math.max(0, this.bustHoldTimer - dt * 0.75);
        this.bustProgress = Math.min(1, this.bustHoldTimer / 1.45);
        this.syncBustUI();
      }
    },

    syncTransforms(isNight) {
      for (let i = 0; i < this.cruisers.length; i++) {
        const pc = this.cruisers[i];
        if (pc.lightBeams) pc.lightBeams.forEach((b) => (b.visible = isNight && pc.lightsOn));
        if (K.Player.currentVehicle === pc) continue;
        pc.mesh.position.set(pc.position.x, pc.position.y || 0, pc.position.z);
        pc.mesh.rotation.set(pc.floodPitch || 0, pc.rotationY, pc.floodRoll || 0, 'YXZ');
      }
    },

    pickNextRespawnSpot() {
      if (K.World && K.World.isDubai()) {
        const dSpots = [
          { id: 'dxb_t3', name: 'DXB Terminal 3 Arrivals', x: 245, z: -235 },
          { id: 'dxb_burj', name: 'Burj Khalifa Boulevard', x: 54, z: 4 },
          { id: 'dxb_palm', name: 'Palm Jumeirah Crescent', x: -378, z: -10 },
          { id: 'dxb_marina', name: 'Dubai Marina & JBR Walk', x: -105, z: 175 },
          { id: 'dxb_souk', name: 'Deira Gold Souk', x: 234, z: -40 }
        ];
        const pick = dSpots.find((s) => s.id !== this.lastRespawnId && Math.hypot(s.x - K.Player.position.x, s.z - K.Player.position.z) > 40) || dSpots[0];
        this.lastRespawnId = pick.id;
        return pick;
      }
      if (!this.respawnQueue || this.respawnQueue.length === 0) {
        // Fisher-Yates shuffle of all 14 Ahmedabad locations
        this.respawnQueue = BUSTED_RESPAWN_SPOTS.slice();
        for (let i = this.respawnQueue.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = this.respawnQueue[i];
          this.respawnQueue[i] = this.respawnQueue[j];
          this.respawnQueue[j] = tmp;
        }
        // Guarantee we NEVER repeat the exact previous spot even across deck reshuffles,
        // and also avoid releasing right next to where you were just caught!
        if (this.lastRespawnId && this.respawnQueue[0].id === this.lastRespawnId) {
          this.respawnQueue.push(this.respawnQueue.shift());
        }
      }
      // Prefer a spot at least 35m away from the arrest spot when available
      let pickIdx = 0;
      for (let i = 0; i < this.respawnQueue.length; i++) {
        const cand = this.respawnQueue[i];
        const d = Math.hypot(cand.x - K.Player.position.x, cand.z - K.Player.position.z);
        if (cand.id !== this.lastRespawnId && d > 35) {
          pickIdx = i;
          break;
        }
      }
      const spot = this.respawnQueue.splice(pickIdx, 1)[0];
      this.lastRespawnId = spot.id;
      return spot;
    },

    triggerBusted() {
      this.bustedCooldown = 5;
      const fine = Math.min(K.Player.cash, 150);
      K.Player.cash -= fine;
      if (K.StreetView && K.StreetView.cancelAutopilot) K.StreetView.cancelAutopilot();
      if (K.UI && K.UI.touchInput) K.UI.touchInput.fire = false;
      if (K.DubaiLife && K.DubaiLife.resetActivities) K.DubaiLife.resetActivities(false);
      if (K.Customs && K.Customs.stopMeterMode) K.Customs.stopMeterMode(true);
      if (K.Races && K.Races.abortRace) K.Races.abortRace(true);
      if (K.Heists && K.Heists.abort) K.Heists.abort(true);
      if (K.Gameplay && K.Gameplay.clearStreetEvent) K.Gameplay.clearStreetEvent();
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
      if (K.Weapons) K.Weapons.syncHUD();
      this.clearWanted();
      if (K.Missions && K.Missions.activeMission) K.Missions.failMission('You were caught by KTR Rixa Patrol!');
      const spot = this.pickNextRespawnSpot();
      this.pendingRespawnSpot = spot;
      document.getElementById('busted-desc').textContent = `KTR Rixa Patrol intercepted you! Game fine deducted: ₹${fine} · Next release drop: ${spot.name}`;
      const btn = document.getElementById('btn-busted-continue');
      if (btn) btn.textContent = `Release at ${spot.name}`;
      document.getElementById('busted-overlay').classList.remove('d-none');
    }
  };

  K.PoliceSystem = PoliceSystem;
})(window.KALUPUR);
