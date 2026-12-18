window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // 14 Verified Open Release Locations across Ahmedabad — Shuffled so EVERY arrest respawns somewhere different!
  const BUSTED_RESPAWN_SPOTS = [
    { id: 'zyrac_hq', name: 'ZYRAC Software HQ (by Faiz)', x: 14, z: -36 },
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

  const PoliceSystem = {
    wantedStars: 0,
    escapeTimer: 0,
    cruisers: [],
    roadblocks: [],
    chopper: null,
    spotlightHitTime: 0,
    chopperAudioTimer: 0,
    sirenClock: 0,
    sirenPhase: false,
    bustedCooldown: 0,
    bustHoldTimer: 0,
    respawnQueue: [],
    lastRespawnId: null,
    pendingRespawnSpot: null,
    scene: null,

    init(scene) {
      this.scene = scene;
      this.wantedStars = 0;
      this.escapeTimer = 0;
      this.bustHoldTimer = 0;
      this.cruisers = [];
      this.roadblocks = [];
      this.chopper = null;
      this.spotlightHitTime = 0;
    },

    reportCrime(starAdd = 1) {
      if (K.Cheats && K.Cheats.neverWanted) {
        if (this.wantedStars > 0) this.clearWanted();
        return;
      }
      const wasZero = this.wantedStars === 0;
      const prevStars = this.wantedStars;
      this.wantedStars = Math.min(5, this.wantedStars + starAdd);
      this.escapeTimer = 300;
      if (wasZero) {
        K.UI.showToast('WANTED! Evade KTR Rixa Patrol for 05:00 to clear stars!');
      } else if (prevStars < 3 && this.wantedStars >= 3) {
        K.UI.showToast('3★ ALERT! KTR Patrol Roadblocks & Spike Strips deployed!');
      } else if (prevStars < 4 && this.wantedStars >= 4) {
        K.UI.showToast('4★ ALERT! KTR Air Patrol Helicopter & Searchlight inbound!');
      }
      this.syncCruiserCount();
      if (this.wantedStars >= 3 && this.roadblocks.length < 2) this.deployRoadblock();
      if (this.wantedStars >= 4 && !this.chopper) this.spawnChopper();
    },

    clearWanted() {
      this.wantedStars = 0;
      this.escapeTimer = 0;
      this.spotlightHitTime = 0;
      for (let i = this.cruisers.length - 1; i >= 0; i--) {
        const pc = this.cruisers[i];
        if (K.Player.currentVehicle === pc) continue;
        if (K.Perf) K.Perf.disposeObject(pc.mesh); else this.scene.remove(pc.mesh);
        this.cruisers.splice(i, 1);
      }
      this.clearRoadblocks();
      this.despawnChopper();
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
        pos: new THREE.Vector3(K.Player.position.x + 38, 26, K.Player.position.z - 38),
        spotPos: new THREE.Vector3(K.Player.position.x, 0.16, K.Player.position.z)
      };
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

    syncCruiserCount() {
      const desired = this.wantedStars === 0 ? 0 : Math.min(3, Math.ceil(this.wantedStars / 2));
      while (this.cruisers.length < desired) this.spawnCruiser();
    },

    spawnCruiser() {
      const rg = K.RoadGraph;
      const best = (rg && rg.ready)
        ? rg.getBestSpawnOnRoad(K.Player.position, 44, 145, 9.5)
        : { x: 174, z: 75, rotY: 0, edgeId: 0 };
      const spawnY = K.Riverfront ? K.Riverfront.getGroundInfo(best.x, best.z, 6.0).y : 0;

      const inDxb = !!(K.World && K.World.isDubai());
      const mesh = inDxb ? K.Vehicles.buildDubaiPoliceMesh() : K.Vehicles.buildPoliceInterceptorMesh();
      mesh.position.set(best.x, spawnY, best.z);
      this.scene.add(mesh);

      const cop1 = K.Characters.createRealisticHumanRig({ skin: '#b57445', shirt: '#D2B48C', pants: '#A1887F' });
      cop1.setSeated(true); cop1.root.position.set(-0.46, 0.58, -0.05); mesh.add(cop1.root);
      const cop2 = K.Characters.createRealisticHumanRig({ skin: '#d99b66', shirt: '#D2B48C', pants: '#A1887F' });
      cop2.setSeated(true); cop2.root.position.set(0.46, 0.58, -0.05); mesh.add(cop2.root);

      this.cruisers.push({
        type: inDxb ? 'Dubai Super Patrol' : 'Police Interceptor', city: inDxb ? 'dubai' : 'ahmedabad', label: inDxb ? 'KTR Dubai Super-Patrol' : 'KTR Patrol Cruiser', isPolice: true, mesh,
        position: new THREE.Vector3(best.x, spawnY, best.z), vel: new THREE.Vector3(),
        vy: 0, suspY: 0, suspVel: 0, flatTires: false, hp: 100, wrecked: false, lightsOn: true,
        rotationY: best.rotY || 0,
        currentEdgeId: best.edgeId ?? -1,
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
      if (K.Cheats && K.Cheats.neverWanted) {
        if (this.wantedStars > 0 || this.cruisers.length > 0 || this.chopper) this.clearWanted();
        return;
      }

      if (this.wantedStars > 0) {
        this.escapeTimer = Math.max(0, this.escapeTimer - dt);
        if (this.escapeTimer <= 0) {
          this.clearWanted();
          K.UI.showToast('ESCAPED! KTR Rixa Patrol lost your trail. Stars cleared!');
          return;
        }
        this.sirenClock += dt;
        if (this.sirenClock >= 0.34) {
          this.sirenClock = 0;
          this.sirenPhase = !this.sirenPhase;
          K.AudioFX.sirenTick(this.sirenPhase);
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
        const targetX = K.Player.position.x + Math.cos(ch.orbitAngle) * 26;
        const targetZ = K.Player.position.z + Math.sin(ch.orbitAngle) * 26;
        ch.pos.x += (targetX - ch.pos.x) * Math.min(1, dt * 1.4);
        ch.pos.z += (targetZ - ch.pos.z) * Math.min(1, dt * 1.4);
        ch.pos.y = 25 + Math.sin(t * 1.6) * 1.2;

        ch.mesh.position.copy(ch.pos);
        ch.mesh.rotation.y = Math.atan2(K.Player.position.x - ch.pos.x, K.Player.position.z - ch.pos.z);
        ch.mesh.rotation.x = 0.14;
        ch.mesh.userData.mainRotor.rotation.y += dt * 24;
        ch.mesh.userData.tailRotor.rotation.x += dt * 32;
        ch.mesh.userData.redStrobe.visible = this.sirenPhase;
        ch.mesh.userData.blueStrobe.visible = !this.sirenPhase;

        const sweepX = K.Player.position.x + Math.sin(t * 1.35) * 4.5;
        const sweepZ = K.Player.position.z + Math.cos(t * 1.1) * 4.5;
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

        const sheltered = (K.Metro && K.Metro.isPlayerUnderground()) || (K.Zyrac && K.Zyrac.isInsideStudio(K.Player.position));
        if (!sheltered && Math.hypot(K.Player.position.x - ch.spotPos.x, K.Player.position.z - ch.spotPos.z) < 5.2) {
          this.spotlightHitTime += dt;
          if (this.spotlightHitTime > 2.5 && this.wantedStars < 5) {
            this.spotlightHitTime = 0;
            this.wantedStars = 5;
            this.escapeTimer = 300;
            this.syncCruiserCount();
            K.UI.showToast('5★ MAX ALERT! Caught in KTR Air Patrol Spotlight!');
          }
        }
      }

      for (let i = 0; i < this.cruisers.length; i++) {
        const pc = this.cruisers[i];
        const redOn = this.sirenPhase;
        pc.redBeacon.material.color.setHex(redOn ? 0xFF2A2A : 0x450A0A);
        pc.blueBeacon.material.color.setHex(!redOn ? 0x3B82F6 : 0x172554);
        pc.redHalo.visible = redOn;
        pc.blueHalo.visible = !redOn;

        if (K.Player.currentVehicle === pc) continue;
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
        const aimX = distracted ? K.Combat.distractionPos.x : K.Player.position.x;
        const aimZ = distracted ? K.Combat.distractionPos.z : K.Player.position.z;
        const distToPlayer = Math.hypot(K.Player.position.x - pc.position.x, K.Player.position.z - pc.position.z);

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
            // Standard high-speed A* road routing across intersections & bridges
            pc.pathTimer = (pc.pathTimer || 0) - dt;
            if (pc.pathTimer <= 0 && goalSnap) {
              pc.pathTimer = 0.45 + i * 0.08;
              pc.roadPath = rg.findPath(pc.position.x, pc.position.z, goalSnap.x, goalSnap.z, 8.0);
            }

            if (goalSnap && pcSnap && pcSnap.edgeId === goalSnap.edgeId) {
              const flankLane = ((i % 3) - 1) * Math.min(1.8, goalSnap.halfWidth * 0.25);
              const e = goalSnap.edge;
              const lx = e.dz, lz = -e.dx;
              navX = goalSnap.x + lx * flankLane;
              navZ = goalSnap.z + lz * flankLane;
              if (!goalSnap.inDrivableArea && !targetIsDryOffRoad && Math.hypot(navX - pc.position.x, navZ - pc.position.z) < 4.5) {
                holdAtRoadCurb = true;
              }
            } else if (pc.roadPath && pc.roadPath.length > 0) {
              while (pc.roadPath.length > 1) {
                const nd = rg.nodes[pc.roadPath[0]];
                if (Math.hypot(nd.x - pc.position.x, nd.z - pc.position.z) < 8.5) {
                  pc.roadPath.shift();
                } else {
                  break;
                }
              }
              const nextNode = rg.nodes[pc.roadPath[0]];
              if (pc.roadPath.length >= 2) {
                const e = rg.getEdgeBetween(pc.roadPath[0], pc.roadPath[1]);
                if (e) {
                  const lp = rg.getLanePoint(pc.roadPath[0], pc.roadPath[1], e.id, 0.2, 0.16);
                  navX = lp.x; navZ = lp.z;
                } else {
                  navX = nextNode.x; navZ = nextNode.z;
                }
              } else if (goalSnap) {
                const dToLast = Math.hypot(nextNode.x - pc.position.x, nextNode.z - pc.position.z);
                if (dToLast < 9.0) {
                  navX = goalSnap.x; navZ = goalSnap.z;
                  if (!goalSnap.inDrivableArea && !targetIsDryOffRoad && Math.hypot(navX - pc.position.x, navZ - pc.position.z) < 4.5) {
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

        // Dual-Whisker Obstacle & Water Avoidance during Off-Road Pursuit!
        let reversingOut = false;
        if (offRoadMode) {
          pc.unstuckTimer = Math.max(0, (pc.unstuckTimer || 0) - dt);
          const curSpd = Math.hypot(pc.vel.x, pc.vel.z);
          if (curSpd < 1.35 && distToPlayer > 4.5 && pc.unstuckTimer <= 0) {
            pc.stuckAccum = (pc.stuckAccum || 0) + dt;
            if (pc.stuckAccum > 0.85) {
              pc.stuckAccum = 0;
              pc.unstuckTimer = 0.72;
              pc.unstuckDir = (i % 2 === 0 ? 1 : -1);
            }
          } else if (curSpd >= 1.35) {
            pc.stuckAccum = 0;
          }

          if (pc.unstuckTimer > 0) {
            reversingOut = true;
          } else {
            const probeDist = 5.4;
            const probeSafe = (ang) => {
              const px = pc.position.x + Math.sin(ang) * probeDist;
              const pz = pc.position.z + Math.cos(ang) * probeDist;
              if (!K.Physics.isSpotClear(px, pz, 1.35, pc.position.y || 0)) return false;
              const pg = K.Riverfront ? K.Riverfront.getGroundInfo(px, pz, (pc.position.y || 0) + 0.5) : { y: 0 };
              const pw = K.Flood ? K.Flood.getWaveHeight(px, pz) : -99;
              return pw < pg.y + 0.55;
            };
            if (!probeSafe(targetYaw)) {
              const leftClear = probeSafe(targetYaw + 0.52);
              const rightClear = probeSafe(targetYaw - 0.52);
              if (leftClear && !rightClear) targetYaw += 0.65;
              else if (rightClear && !leftClear) targetYaw -= 0.65;
              else targetYaw += (i % 2 === 0 ? 0.92 : -0.92);
            }
          }
        }

        let diff = targetYaw - pc.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;

        if (reversingOut) {
          pc.steerAngle = (pc.unstuckDir || 1) * 0.5;
          pc.rotationY += (pc.unstuckDir || 1) * 1.9 * dt;
        } else {
          pc.steerAngle = Math.max(-0.55, Math.min(0.55, diff));
          pc.rotationY += Math.max(-3.1 * dt, Math.min(3.1 * dt, diff));
        }

        // Wrecked & damaged KTR Patrol cruisers emit engine smoke and lose pursuit speed!
        if (typeof pc.hp !== 'number') pc.hp = 100;
        if (pc.hp <= 65 && Math.random() < (pc.hp <= 0 ? 0.42 : pc.hp <= 35 ? 0.24 : 0.12)) {
          const fx = Math.sin(pc.rotationY), fz = Math.cos(pc.rotationY);
          const col = pc.hp <= 0 ? (Math.random() < 0.28 ? 0xEF4444 : 0x18181B) : (pc.hp <= 35 ? 0x27272A : 0x94A3B8);
          K.Physics.spawnDust(pc.position.x + fx * 1.25, (pc.position.y || 0) + 0.88, pc.position.z + fz * 1.25, col);
        }
        const hpScale = pc.hp <= 0 ? 0.0 : (pc.hp <= 35 ? 0.65 : (pc.hp <= 65 ? 0.88 : 1.0));
        const chaseSpeed = Math.min(27, 15.5 + this.wantedStars * 2.1) * (offRoadMode ? 0.74 : 1.0) * hpScale;
        const turnSlow = Math.max(0.45, 1.0 - Math.abs(diff) * 0.52);
        let desiredSpd = pc.hp <= 0 ? 0 : (reversingOut ? -5.2 : (holdAtRoadCurb ? 0 : (distToNav < 4.5 ? 5.5 : chaseSpeed * turnSlow)));
        if (distToPlayer < 4.2 && !holdAtRoadCurb && !reversingOut && pc.hp > 0) desiredSpd = Math.min(desiredSpd, 4.5);

        pc.vel.x += (Math.sin(pc.rotationY) * desiredSpd - pc.vel.x) * Math.min(1, dt * 4.2);
        pc.vel.z += (Math.cos(pc.rotationY) * desiredSpd - pc.vel.z) * Math.min(1, dt * 4.2);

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
          pc.brakeLights.forEach((bl) => bl.material.color.setHex(holdAtRoadCurb ? 0xFF2222 : 0x7F1D1D));
        }

        const spd = Math.hypot(pc.vel.x, pc.vel.z);
        pc.wheels.forEach((w) => (w.rotation.x += (spd * dt) / 0.34));
        pc.frontWheelPivots.forEach((p) => (p.rotation.y = pc.steerAngle * 0.6));

        const dyPlayer = Math.abs((K.Player.position.y || 0) - (pc.position.y || 0));
        const canBustHere = (pc.hp === undefined || pc.hp > 0) && dyPlayer < 2.4 && !(K.Aviation && K.Aviation.skydiving) && !(K.Metro && K.Metro.isPlayerUnderground()) && !(K.Player.currentVehicle && K.Player.currentVehicle.isTrain);
        if (this.wantedStars > 0 && canBustHere && distToPlayer < 3.8 && K.Player.speed < 3.2 && this.bustedCooldown <= 0) {
          this.bustHoldTimer += dt;
          if (this.bustHoldTimer >= 1.35) {
            this.bustHoldTimer = 0;
            this.triggerBusted();
            return;
          }
        } else if (distToPlayer >= 5.0) {
          this.bustHoldTimer = Math.max(0, this.bustHoldTimer - dt * 0.6);
        }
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
          { id: 'dxb_t3', name: 'DXB Terminal 3 Arrivals', x: 218, z: -210 },
          { id: 'dxb_burj', name: 'Burj Khalifa Boulevard', x: 52, z: 4 },
          { id: 'dxb_palm', name: 'Palm Jumeirah Crescent', x: -272, z: -10 },
          { id: 'dxb_marina', name: 'Dubai Marina & JBR Walk', x: -105, z: 175 },
          { id: 'dxb_souk', name: 'Deira Gold Souk', x: 210, z: -40 }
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
      if (K.Player.currentVehicle) K.Player.toggleVehicle();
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
