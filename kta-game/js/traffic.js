window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Authentic Ahmedabad Vehicle Fleet (AMTS Red Buses, Janmarg BRTS Blue/White Buses, Green/Yellow Autos, White Hatchbacks & Activa Scooters!)
  const FLEET_TEMPLATES = [
    { type: 'BRTS Bus', color: 0x0284C7, speed: 10.5, mass: 3800, minRoadW: 15.0, preferBrts: true, hullCircles: [{ x: 0, z: 2.2, r: 1.25 }, { x: 0, z: 0, r: 1.25 }, { x: 0, z: -2.2, r: 1.25 }], driverSeat: [ -0.55, 1.35, 2.7 ] },
    { type: 'BRTS Bus', color: 0x0284C7, speed: 10.2, mass: 3800, minRoadW: 15.0, preferBrts: true, hullCircles: [{ x: 0, z: 2.2, r: 1.25 }, { x: 0, z: 0, r: 1.25 }, { x: 0, z: -2.2, r: 1.25 }], driverSeat: [ -0.55, 1.35, 2.7 ] },
    { type: 'AMTS Bus', color: 0xDC2626, speed: 9.6, mass: 3600, minRoadW: 11.5, hullCircles: [{ x: 0, z: 2.1, r: 1.25 }, { x: 0, z: 0, r: 1.25 }, { x: 0, z: -2.1, r: 1.25 }], driverSeat: [ -0.55, 1.35, 2.6 ] },
    { type: 'AMTS Bus', color: 0xDC2626, speed: 9.2, mass: 3600, minRoadW: 11.5, hullCircles: [{ x: 0, z: 2.1, r: 1.25 }, { x: 0, z: 0, r: 1.25 }, { x: 0, z: -2.1, r: 1.25 }], driverSeat: [ -0.55, 1.35, 2.6 ] },
    { type: 'Auto-Rickshaw', color: 0x15803D, speed: 10.8, mass: 380, minRoadW: 6.5, hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }], driverSeat: [ 0, 0.44, 0.24 ] },
    { type: 'Auto-Rickshaw', color: 0x166534, speed: 10.4, mass: 380, minRoadW: 6.5, hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }], driverSeat: [ 0, 0.44, 0.24 ] },
    { type: 'Auto-Rickshaw', color: 0x15803D, speed: 11.0, mass: 380, minRoadW: 6.5, hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }], driverSeat: [ 0, 0.44, 0.24 ] },
    { type: 'Auto-Rickshaw', color: 0x166534, speed: 10.6, mass: 380, minRoadW: 6.5, hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }], driverSeat: [ 0, 0.44, 0.24 ] },
    { type: 'Scooter', color: 0xF8FAFC, speed: 12.2, mass: 165, minRoadW: 6.5, hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }], driverSeat: [ 0, 0.72, -0.05 ] },
    { type: 'Scooter', color: 0xCBD5E1, speed: 11.8, mass: 165, minRoadW: 6.5, hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }], driverSeat: [ 0, 0.72, -0.05 ] },
    { type: 'Scooter', color: 0x0EA5E9, speed: 11.5, mass: 165, minRoadW: 6.5, hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }], driverSeat: [ 0, 0.72, -0.05 ] },
    { type: 'Scooter', color: 0x991B1B, speed: 11.9, mass: 165, minRoadW: 6.5, hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }], driverSeat: [ 0, 0.72, -0.05 ] },
    { type: 'Hatchback', color: 0xF8FAFC, speed: 13.0, mass: 1020, minRoadW: 9.0, hullCircles: [{ x: 0, z: 1.25, r: 0.96 }, { x: 0, z: 0, r: 0.98 }, { x: 0, z: -1.25, r: 0.96 }], driverSeat: [ -0.44, 0.58, -0.05 ] },
    { type: 'Hatchback', color: 0xFFFFFF, speed: 12.6, mass: 1020, minRoadW: 9.0, hullCircles: [{ x: 0, z: 1.25, r: 0.96 }, { x: 0, z: 0, r: 0.98 }, { x: 0, z: -1.25, r: 0.96 }], driverSeat: [ -0.44, 0.58, -0.05 ] },
    { type: 'Hatchback', color: 0xE2E8F0, speed: 13.2, mass: 1020, minRoadW: 9.0, hullCircles: [{ x: 0, z: 1.25, r: 0.96 }, { x: 0, z: 0, r: 0.98 }, { x: 0, z: -1.25, r: 0.96 }], driverSeat: [ -0.44, 0.58, -0.05 ] },
    { type: 'Hatchback', color: 0xF1F5F9, speed: 12.8, mass: 1020, minRoadW: 9.0, hullCircles: [{ x: 0, z: 1.25, r: 0.96 }, { x: 0, z: 0, r: 0.98 }, { x: 0, z: -1.25, r: 0.96 }], driverSeat: [ -0.44, 0.58, -0.05 ] },
    { type: 'Mini Tempo', color: 0x0F766E, speed: 10.0, mass: 950, minRoadW: 9.5, hullCircles: [{ x: 0, z: 1.25, r: 0.98 }, { x: 0, z: 0, r: 1.02 }, { x: 0, z: -1.25, r: 1.02 }], driverSeat: [ -0.42, 0.86, 0.95 ] },
    { type: 'Mini Tempo', color: 0x2563EB, speed: 9.8, mass: 950, minRoadW: 9.5, hullCircles: [{ x: 0, z: 1.25, r: 0.98 }, { x: 0, z: 0, r: 1.02 }, { x: 0, z: -1.25, r: 1.02 }], driverSeat: [ -0.42, 0.86, 0.95 ] }
  ];

  // Preferred spread-out starting districts across Kalupur, Riverfront & Kankaria Link
  const SPAWN_ANCHORS = [
    [174, 48], [-244, 60], [160, -64], [-100, 136], [-116, 66], [100, 102],
    [-462, 60], [-350, 146], [-156, -4], [44, 4], [-244, -80], [174, 240],
    [-44, 164], [124, 52], [-40, -120], [-212, 82]
  ];

  const Traffic = {
    vehicles: [],

    init(scene) {
      this.vehicles = [];
      const rg = K.RoadGraph;
      if (!rg || !rg.ready || rg.edges.length === 0) return;

      const usedEdges = new Set();

      FLEET_TEMPLATES.forEach((tpl, idx) => {
        const anchor = SPAWN_ANCHORS[idx % SPAWN_ANCHORS.length];
        // Pick the closest valid road edge matching minRoadW
        let chosen = null, bestD = Infinity;
        for (let i = 0; i < rg.edges.length; i++) {
          const e = rg.edges[i];
          if (e.width < tpl.minRoadW || e.isRoundabout || e.len < 16) continue;
          const mx = (e.ax + e.bx) * 0.5, mz = (e.az + e.bz) * 0.5;
          const d = Math.hypot(mx - anchor[0], mz - anchor[1]) + (usedEdges.has(e.id) ? 35 : 0);
          if (d < bestD) { bestD = d; chosen = e; }
        }
        if (!chosen) chosen = rg.edges[idx % rg.edges.length];
        usedEdges.add(chosen.id);

        const flip = (idx % 2 === 1);
        const fromNode = flip ? chosen.b : chosen.a;
        const toNode = flip ? chosen.a : chosen.b;
        const startT = 0.25 + ((idx * 17) % 50) / 100;
        const lp = rg.getLanePoint(fromNode, toNode, chosen.id, startT, 0.24);
        const startY = K.Riverfront ? K.Riverfront.getGroundInfo(lp.x, lp.z, 6.0).y : 0;

        const mesh = K.Vehicles.buildDetailedVehicleMesh(tpl.type, tpl.color);
        mesh.position.set(lp.x, startY, lp.z);
        scene.add(mesh);

        const dSeat = new THREE.Vector3(tpl.driverSeat[0], tpl.driverSeat[1], tpl.driverSeat[2]);
        const driver = K.Characters.createRealisticHumanRig({
          skin: idx % 2 === 0 ? '#b57445' : '#d99b66',
          shirt: tpl.type === 'Auto-Rickshaw' ? '#D2B48C' : '#334155',
          pants: '#111827'
        });
        driver.setSeated(true);
        driver.root.position.copy(dSeat);
        mesh.add(driver.root);

        const isBrts = tpl.type === 'BRTS Bus';
        const isBus = tpl.type === 'AMTS Bus' || isBrts;
        const isCar = tpl.type === 'Sports Car' || tpl.type === 'Hatchback';
        const isRixa = tpl.type === 'Auto-Rickshaw';
        const isTempo = tpl.type === 'Mini Tempo';

        this.vehicles.push({
          ...tpl,
          driverSeat: dSeat,
          label: isBrts ? 'Janmarg BRTS AC Bus' : isBus ? 'AMTS Red City Bus' : tpl.type === 'Hatchback' ? 'GJ-01 White Hatchback' : isCar ? 'Kalupur Street Coupe' : isRixa ? 'Amdavad Green-Yellow Auto' : isTempo ? 'City Cargo Tempo' : 'Activa Street Scooter',
          isTraffic: true,
          mesh,
          driverRig: driver,
          maxSpeed: isBus ? 22 : isCar ? 35 : isTempo ? 21 : isRixa ? 21 : 23,
          accel: isBus ? 14 : isCar ? 27 : isTempo ? 16 : isRixa ? 19 : 20,
          catSeat: isBus ? new THREE.Vector3(0.55, 1.42, 2.5) : isCar ? new THREE.Vector3(0.46, 0.62, 0.42) : isRixa ? new THREE.Vector3(0, 0.84, -0.56) : isTempo ? new THREE.Vector3(0.42, 0.86, 1.05) : new THREE.Vector3(0, 0.56, 0.36),
          friendSeats: isBus ? [new THREE.Vector3(0.55, 1.35, 1.2), new THREE.Vector3(-0.55, 1.35, 0.2)] : isCar ? [new THREE.Vector3(0.46, 0.56, -0.05), new THREE.Vector3(0, 0.56, -0.85)] : isRixa ? [new THREE.Vector3(-0.34, 0.42, -0.52), new THREE.Vector3(0.34, 0.42, -0.52)] : [new THREE.Vector3(0, 0.74, -0.58), new THREE.Vector3(0, 0.74, -0.82)],
          position: new THREE.Vector3(lp.x, startY, lp.z),
          vel: new THREE.Vector3(),
          vy: 0, suspY: 0, suspVel: 0,
          rotationY: Math.atan2(lp.fx, lp.fz),
          steerAngle: 0,
          isDrifting: false, flatTires: false, lightsOn: true,
          // Road-Graph Navigation State
          fromNode,
          toNode,
          currentEdgeId: chosen.id,
          stunTimer: 0,
          stuckTimer: 0,
          wheels: mesh.userData.wheels,
          frontWheelPivots: mesh.userData.frontWheelPivots,
          headlights: mesh.userData.headlights || [],
          brakeLights: mesh.userData.brakeLights || [],
          lightBeams: mesh.userData.lightBeams || []
        });
      });
    },

    // Pick next legal connected road edge at intersection node (preferring forward/turning over U-turn!)
    pickNextEdge(tv) {
      const rg = K.RoadGraph;
      const curNode = rg.nodes[tv.toNode];
      if (!curNode || curNode.adj.length === 0) return;

      const prevNode = rg.nodes[tv.fromNode];
      const inDx = prevNode ? (curNode.x - prevNode.x) : Math.sin(tv.rotationY);
      const inDz = prevNode ? (curNode.z - prevNode.z) : Math.cos(tv.rotationY);
      const inLen = Math.hypot(inDx, inDz) || 1;
      const ifx = inDx / inLen, ifz = inDz / inLen;

      // Filter connected outgoing edges matching vehicle road width requirement (keeps AMTS Buses on wide roads!)
      const allValid = curNode.adj.filter((nb) => {
        const e = rg.edges[nb.edgeId];
        return e && e.width >= (tv.minRoadW || 8.0);
      });
      const pool = allValid.length > 0 ? allValid : curNode.adj;

      // Avoid immediate U-turn unless at a dead-end (Manek Chowk, Shak Market, Kankaria Gate)
      const nonUturn = pool.filter((nb) => nb.to !== tv.fromNode);
      const choices = nonUturn.length > 0 ? nonUturn : pool;

      // Weight choices slightly toward continuing straight or smooth turns (like real urban traffic!)
      let totalW = 0;
      const weights = choices.map((nb) => {
        const nxt = rg.nodes[nb.to];
        const odx = nxt.x - curNode.x, odz = nxt.z - curNode.z;
        const olen = Math.hypot(odx, odz) || 1;
        const dot = (odx / olen) * ifx + (odz / olen) * ifz;
        const e = rg.edges[nb.edgeId];
        // Slight preference for straighter continuation & wider main roads
        const w = Math.max(0.25, (dot + 1.35)) * (e.width >= 12 ? 1.35 : 1.0);
        totalW += w;
        return w;
      });

      let r = Math.random() * totalW;
      let picked = choices[0];
      for (let i = 0; i < choices.length; i++) {
        r -= weights[i];
        if (r <= 0) { picked = choices[i]; break; }
      }

      tv.fromNode = tv.toNode;
      tv.toNode = picked.to;
      tv.currentEdgeId = picked.edgeId;
    },

    update(dt, allVehicles, allHumans) {
      const rg = K.RoadGraph;
      if (!rg || !rg.ready) return;

      const inDubai = !!(K.World && K.World.isDubai());
      for (let i = 0; i < this.vehicles.length; i++) {
        const tv = this.vehicles[i];
        if (K.Anime && K.Anime.isFrozenAt(tv.position.x, tv.position.z)) continue;

        // Clean up Traffic Driver 3D Speech Bubble
        if (tv.speechTimer > 0) {
          tv.speechTimer -= dt;
          if (tv.speechTimer <= 0 && tv.speechSprite) {
            if (K.Perf) K.Perf.disposeObject(tv.speechSprite); else if (tv.mesh) tv.mesh.remove(tv.speechSprite);
            tv.speechSprite = null;
          }
        }
        // Apply Real Off-Center Crash Yaw Spin (angVel) from T-Bone / Side Impacts!
        if (tv.angVel && Math.abs(tv.angVel) > 0.01) {
          tv.rotationY += tv.angVel * dt;
          tv.angVel *= Math.pow(0.08, dt);
        }
        if ((tv.panicTimer || 0) > 0) tv.panicTimer = Math.max(0, tv.panicTimer - dt);

        // Vertical gravity if knocked airborne by superhero/anime powers
        const gBase = K.Riverfront ? K.Riverfront.getGroundInfo(tv.position.x, tv.position.z, tv.position.y + 0.5) : { y: 0, slopeX: 0 };
        if (!tv.isFloating && (tv.position.y > gBase.y + 0.25 || (tv.vy && tv.vy > 0.5))) {
          tv.vy = (tv.vy || 0) - 24 * dt;
          tv.position.y += tv.vy * dt;
          if (tv.position.y <= gBase.y) {
            tv.position.y = gBase.y;
            if (Math.abs(tv.vy) > 5) { tv.vy = -tv.vy * 0.25; K.AudioFX.crash(0.5); }
            else tv.vy = 0;
          }
        }

        // Realistic Traffic Vehicle Damage, Engine Smoke & Wrecked Breakdown Physics!
        if (typeof tv.hp !== 'number') tv.hp = 100;
        if (tv.hp <= 65 && Math.random() < (tv.hp <= 0 ? 0.36 : tv.hp <= 35 ? 0.20 : 0.08)) {
          const eSign = (tv.type === 'Auto-Rickshaw' || tv.type === 'AMTS Bus') ? -1.1 : 1.25;
          const sx = tv.position.x + Math.sin(tv.rotationY) * eSign;
          const sz = tv.position.z + Math.cos(tv.rotationY) * eSign;
          const col = tv.hp <= 0 ? (Math.random() < 0.28 ? 0xEF4444 : 0x18181B) : (tv.hp <= 35 ? 0x27272A : 0x94A3B8);
          K.Physics.spawnDust(sx, (tv.position.y || 0) + 0.85, sz, col);
        }
        if (tv.hp <= 0 || tv.wrecked) {
          tv.vel.multiplyScalar(Math.pow(0.08, dt));
          tv.position.x += tv.vel.x * dt;
          tv.position.z += tv.vel.z * dt;
          tv.wreckTimer = (tv.wreckTimer || 0) + dt;
          const dPlayer = K.Player ? Math.hypot(K.Player.position.x - tv.position.x, K.Player.position.z - tv.position.z) : 99;
          if (tv.wreckTimer > 22 && dPlayer > 48 && rg.edges.length > 0) {
            // Tow wrecked car out of sight and cycle a fresh vehicle back onto a distant road!
            const sp = rg.getBestSpawnOnRoad(K.Player.position, 65, 160, 8.5);
            tv.hp = 100; tv.wrecked = false; tv.flatTires = false; tv.wreckTimer = 0; tv.stunTimer = 0;
            tv.position.set(sp.x, 0.125, sp.z); tv.rotationY = sp.rotY || 0; tv.vel.set(0, 0, 0);
            tv.currentEdgeId = sp.edgeId ?? 0;
          }
          continue;
        }

        if (tv.stunTimer > 0) {
          tv.stunTimer -= dt;
          tv.vel.multiplyScalar(Math.pow(0.12, dt));
          tv.position.x += tv.vel.x * dt;
          tv.position.z += tv.vel.z * dt;
          rg.constrainToRoad(tv, dt);
          if (!tv.isFloating && K.Riverfront) {
            const gInf = K.Riverfront.getGroundInfo(tv.position.x, tv.position.z, tv.position.y + 0.5);
            if (tv.position.y <= gInf.y + 0.45 && (tv.vy || 0) <= 0.5) {
              tv.position.y = gInf.y;
              tv.floodPitch = -Math.atan((gInf.slopeX || 0) * Math.sin(tv.rotationY));
            }
          }
          continue;
        }

        // Compute smooth look-ahead target strictly along our current road edge's Indian Left-Hand lane!
        const edge = rg.edges[tv.currentEdgeId];
        if (!edge) { this.pickNextEdge(tv); continue; }

        const nFrom = rg.nodes[tv.fromNode];
        const nTo = rg.nodes[tv.toNode];
        const edx = nTo.x - nFrom.x, edz = nTo.z - nFrom.z;
        const eLen = Math.hypot(edx, edz) || 1;
        const progT = ((tv.position.x - nFrom.x) * edx + (tv.position.z - nFrom.z) * edz) / (eLen * eLen);

        // Advance smoothly to next connected road edge just as we enter the intersection apron!
        const reachDist = Math.hypot(nTo.x - tv.position.x, nTo.z - tv.position.z);
        if (progT >= 0.94 || reachDist < Math.max(4.2, edge.width * 0.42)) {
          this.pickNextEdge(tv);
        }

        const lookAheadT = Math.min(1.0, Math.max(0.06, progT + Math.min(0.45, 7.5 / eLen)));
        const targetPt = rg.getLanePoint(tv.fromNode, tv.toNode, tv.currentEdgeId, lookAheadT, 0.24);
        const dx = targetPt.x - tv.position.x;
        const dz = targetPt.z - tv.position.z;

        const targetYaw = Math.atan2(dx, dz);
        let diff = targetYaw - tv.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        tv.rotationY += Math.max(-3.1 * dt, Math.min(3.1 * dt, diff));

        const fwdX = Math.sin(tv.rotationY), fwdZ = Math.cos(tv.rotationY);
        let blocked = false;
        const probeDist = tv.type === 'AMTS Bus' ? 6.2 : 4.6;
        const probeX = tv.position.x + fwdX * probeDist;
        const probeZ = tv.position.z + fwdZ * probeDist;

        for (let j = 0; j < allVehicles.length; j++) {
          const other = allVehicles[j];
          if (other !== tv && !other.isTrain && !other.isHelicopter && Math.hypot(probeX - other.position.x, probeZ - other.position.z) < 3.5) {
            blocked = true; break;
          }
        }
        if (!blocked && (tv.panicTimer || 0) <= 0) {
          if (inDubai) {
            if (K.Dubai && K.Dubai.isRedLightAhead && K.Dubai.isRedLightAhead(tv.position.x, tv.position.z, fwdX, fwdZ)) blocked = true;
          } else {
            if (K.Map && K.Map.isRedLightAhead && K.Map.isRedLightAhead(tv.position.x, tv.position.z, fwdX, fwdZ)) blocked = true;
          }
        }
        if (!blocked) {
          for (let h = 0; h < allHumans.length; h++) {
            const hum = allHumans[h];
            if (!hum.inVehicle && hum.knockdownTimer <= 0 && Math.hypot(probeX - hum.pos.x, probeZ - hum.pos.z) < 2.5) {
              blocked = true;
              if (hum.isPlayer && Math.random() < 0.015) K.AudioFX.horn(tv.type);
              break;
            }
          }
        }

        // Slow naturally when negotiating tight turns or Kalupur Tower Roundabout
        const turnSlow = Math.max(0.48, 1.0 - Math.abs(diff) * 0.55);
        const dmgSpdScale = tv.hp <= 35 ? 0.58 : (tv.hp <= 65 ? 0.85 : 1.0);
        const panicBoost = (tv.panicTimer || 0) > 0 ? 1.48 : 1.0;
        const targetSpd = blocked ? 0 : tv.speed * turnSlow * dmgSpdScale * panicBoost;

        tv.vel.x += (fwdX * targetSpd - tv.vel.x) * Math.min(1, dt * 4.5);
        tv.vel.z += (fwdZ * targetSpd - tv.vel.z) * Math.min(1, dt * 4.5);
        tv.position.x += tv.vel.x * dt;
        tv.position.z += tv.vel.z * dt;

        // STRICT ROAD-ONLY CONTAINMENT: Automated vehicles NEVER wander off actual drivable roads!
        rg.constrainToRoad(tv, dt);

        // Smooth bridge / terrain height alignment (e.g. Gandhi–Riverfront Arch Bridge!)
        if (!tv.isFloating && K.Riverfront) {
          const gInf = K.Riverfront.getGroundInfo(tv.position.x, tv.position.z, tv.position.y + 0.65);
          if (tv.position.y <= gInf.y + 0.65 && (tv.vy || 0) <= 0.5) {
            tv.position.y += (gInf.y - tv.position.y) * Math.min(1, dt * 16);
            tv.floodPitch = -Math.atan((gInf.slopeX || 0) * Math.sin(tv.rotationY));
          }
        }

        // Anti-deadlock recovery: if stuck behind a parked car for >5s, re-route smoothly along road!
        const spd = Math.hypot(tv.vel.x, tv.vel.z);
        if (spd < 0.45 && !blocked) {
          tv.stuckTimer += dt;
          if (tv.stuckTimer > 4.5) {
            tv.stuckTimer = 0;
            this.pickNextEdge(tv);
          }
        } else {
          tv.stuckTimer = 0;
        }

        tv.wheels.forEach((w) => (w.rotation.x += spd * dt * 2.5));
        const steerY = Math.max(-0.55, Math.min(0.55, diff));
        tv.frontWheelPivots.forEach((p) => (p.rotation.y = steerY));
        if (tv.mesh && tv.mesh.userData) {
          if (tv.mesh.userData.handlebarPivot) tv.mesh.userData.handlebarPivot.rotation.y = steerY * 0.9;
          if (tv.mesh.userData.wiperPivot) {
            const wet = K.Weather && K.Weather.isWet();
            tv.mesh.userData.wiperPivot.rotation.z = wet ? Math.sin(performance.now() * 0.005 + i) * 0.70 : -0.58;
          }
        }
        if (tv.brakeLights) {
          tv.brakeLights.forEach((bl) => bl.material.color.setHex(blocked ? 0xFF2A2A : 0x7F1D1D));
        }
        if (tv.mesh && tv.mesh.userData) {
          const udT = tv.mesh.userData;
          const sigB = Math.floor(performance.now() / 300) % 2 === 0;
          if (udT.turnSignalsL) udT.turnSignalsL.forEach((s) => s.material.color.setHex((sigB && steerY > 0.16) ? 0xF59E0B : 0x78350F));
          if (udT.turnSignalsR) udT.turnSignalsR.forEach((s) => s.material.color.setHex((sigB && steerY < -0.16) ? 0xF59E0B : 0x78350F));
        }
      }
    },

    sayDriver(tv, text, dur = 3.2) {
      if (!tv || !tv.mesh || tv.wrecked || !text) return;
      if (tv.speechSprite) {
        if (K.Perf) K.Perf.disposeObject(tv.speechSprite); else tv.mesh.remove(tv.speechSprite);
        tv.speechSprite = null;
      }
      const sp = K.Textures.createSpeechSprite(text, {
        speaker: (tv.label || 'DRIVER').slice(0, 18),
        bg: '#FFF7E4',
        accent: '#F59E0B'
      });
      sp.scale.set(3.45, 0.92, 1);
      sp.position.set(0, 2.55, 0);
      tv.mesh.add(sp);
      tv.speechSprite = sp;
      tv.speechTimer = dur;
    },

    reactToImpact(tv, impactSpd, isPlayerHit = false) {
      if (!tv || !tv.isTraffic || tv.wrecked) return;
      const inDxb = !!(K.World && K.World.isDubai());
      if (isPlayerHit && !tv.speechSprite) {
        const lines = inDxb
          ? ['YALLA! WATCH THE PAINT!', 'HABIBI WHO GAVE YOU LICENSE?!', 'HEY! CALL RTA INSURANCE!']
          : ['AREY BHAI ANDHA HAI KYA?!', 'MERI GAADI THOK DI BHAI!', 'OYE RIXA DEKH KE CHALA!', 'BAPU ROAD TERA NAHI CHE!'];
        this.sayDriver(tv, lines[Math.floor(Math.random() * lines.length)], 3.2);
        if (K.AudioFX && Math.random() < 0.7) K.AudioFX.horn(tv.type);
      }
      if (impactSpd > 11) tv.panicTimer = Math.max(tv.panicTimer || 0, 5.0);
    },

    reactToGunfire(origin, radius = 32) {
      if (!origin || !this.vehicles) return;
      const inDxb = !!(K.World && K.World.isDubai());
      let shouted = false;
      for (let i = 0; i < this.vehicles.length; i++) {
        const tv = this.vehicles[i];
        if (!tv || tv.wrecked || tv.hp <= 0) continue;
        if (Math.hypot(tv.position.x - origin.x, tv.position.z - origin.z) < radius) {
          tv.panicTimer = Math.max(tv.panicTimer || 0, 6.5);
          tv.stunTimer = 0;
          if (!shouted && !tv.speechSprite) {
            shouted = true;
            this.sayDriver(tv, inDxb ? 'SHOTS FIRED! FLOOR IT!!' : 'GOLI CHALI!! BHAGAO GAADI!', 3.2);
          }
        }
      }
    },

    reactToPlayerHorn(origin, fwd) {
      if (!origin || !this.vehicles) return;
      const inDxb = !!(K.World && K.World.isDubai());
      for (let i = 0; i < this.vehicles.length; i++) {
        const tv = this.vehicles[i];
        if (!tv || tv.wrecked) continue;
        const dx = tv.position.x - origin.x, dz = tv.position.z - origin.z;
        const d = Math.hypot(dx, dz);
        if (d < 14 && d > 1.0) {
          const ahead = (dx * fwd.x + dz * fwd.z) / d;
          if (ahead > 0.55) {
            if (K.AudioFX) K.AudioFX.horn(tv.type);
            if (!tv.speechSprite) {
              this.sayDriver(tv, inDxb ? 'YALLA WAIT A SECOND!' : 'AREY UDA KE LE JAAUN KYA?!', 2.8);
            }
            break;
          }
        }
      }
    },

    syncTransforms() {
      const refP = (K.Combat && K.Combat.droneActive) ? K.Combat.dronePos : (K.Player ? K.Player.position : null);
      const cullSq = Math.pow((K.Perf ? K.Perf.getProfile().lodDist : 92) * 1.75, 2);
      for (let i = 0; i < this.vehicles.length; i++) {
        const tv = this.vehicles[i];
        if (refP) {
          const dx = tv.position.x - refP.x, dz = tv.position.z - refP.z;
          const vis = (dx * dx + dz * dz) <= cullSq;
          tv.mesh.visible = vis;
          if (!vis) continue;
        }
        tv.mesh.position.set(tv.position.x, tv.position.y || 0, tv.position.z);
        tv.mesh.rotation.set(tv.floodPitch || 0, tv.rotationY, tv.floodRoll || 0, 'YXZ');
      }
    }
  };

  K.Traffic = Traffic;
})(window.KALUPUR);
