window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const Traffic = {
    vehicles: [],

    init(scene) {
      this.vehicles = [];
      const routes = [
        {
          type: 'AMTS Bus', color: 0xDC2626, speed: 9.8, mass: 3600,
          hullCircles: [{ x: 0, z: 2.1, r: 1.25 }, { x: 0, z: 0, r: 1.25 }, { x: 0, z: -2.1, r: 1.25 }],
          driverSeat: new THREE.Vector3(-0.55, 1.35, 2.6),
          waypoints: [
            { x: 171, z: 138 }, { x: 180, z: 82 }, { x: 179, z: 16 }, { x: 172, z: -28 }, { x: 156, z: -88 }, { x: 138, z: -132 },
            { x: 130, z: -132 }, { x: 148, z: -88 }, { x: 164, z: -28 }, { x: 170, z: 16 }, { x: 171, z: 82 }, { x: 162, z: 138 }
          ]
        },
        {
          type: 'Auto-Rickshaw', color: 0xEAB308, speed: 11.2, mass: 380,
          hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }],
          driverSeat: new THREE.Vector3(0, 0.78, 0.35),
          waypoints: [{ x: 170, z: -26 }, { x: 171, z: 82 }, { x: 180, z: 82 }, { x: 179, z: 16 }, { x: 172, z: -26 }]
        },
        {
          type: 'Auto-Rickshaw', color: 0xEAB308, speed: 10.6, mass: 380,
          hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }],
          driverSeat: new THREE.Vector3(0, 0.78, 0.35),
          waypoints: [
            { x: -195, z: 143 }, { x: -65, z: 133 }, { x: 76, z: 122 }, { x: 124, z: 82 }, { x: 171, z: 44 },
            { x: 124, z: 82 }, { x: 76, z: 122 }, { x: -65, z: 133 }
          ]
        },
        {
          type: 'Scooter', color: 0xF8FAFC, speed: 12.2, mass: 165,
          hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }],
          driverSeat: new THREE.Vector3(0, 0.72, -0.05),
          waypoints: [
            { x: -202, z: 14 }, { x: -156, z: -6 }, { x: -66, z: -14 }, { x: 44, z: 2 }, { x: 164, z: 14 },
            { x: 164, z: 18 }, { x: 44, z: 7 }, { x: -66, z: -9 }, { x: -156, z: -1 }, { x: -202, z: 20 }
          ]
        },
        {
          type: 'Scooter', color: 0x0EA5E9, speed: 11.8, mass: 165,
          hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }],
          driverSeat: new THREE.Vector3(0, 0.72, -0.05),
          waypoints: [
            { x: 156, z: 18 }, { x: 44, z: 7 }, { x: -66, z: -9 }, { x: -156, z: -1 },
            { x: -156, z: -6 }, { x: -66, z: -14 }, { x: 44, z: 2 }, { x: 156, z: 14 }
          ]
        },
        {
          type: 'Sports Car', color: 0xF43F5E, speed: 13.5, mass: 1150,
          hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }],
          driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05),
          waypoints: [
            { x: 180, z: 80 }, { x: 179, z: 16 }, { x: 172, z: -28 }, { x: 156, z: -88 },
            { x: 148, z: -88 }, { x: 164, z: -28 }, { x: 170, z: 16 }, { x: 171, z: 80 }
          ]
        },
        {
          type: 'Sports Car', color: 0x8B5CF6, speed: 12.8, mass: 1150,
          hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }],
          driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05),
          waypoints: [
            { x: -195, z: 145 }, { x: -65, z: 135 }, { x: 58, z: 124 },
            { x: 58, z: 120 }, { x: -65, z: 131 }, { x: -195, z: 141 }
          ]
        },
        {
          type: 'Mini Tempo', color: 0x0F766E, speed: 10.2, mass: 950,
          hullCircles: [{ x: 0, z: 1.25, r: 0.98 }, { x: 0, z: 0, r: 1.02 }, { x: 0, z: -1.25, r: 1.02 }],
          driverSeat: new THREE.Vector3(-0.42, 0.86, 0.95),
          waypoints: [
            { x: -172, z: 132 }, { x: -116, z: 66 }, { x: -56, z: -8 }, { x: -18, z: -54 },
            { x: -56, z: -8 }, { x: -116, z: 66 }
          ]
        },
        {
          type: 'Scooter', color: 0xD95D39, speed: 11.4, mass: 165,
          hullCircles: [{ x: 0, z: 0.48, r: 0.52 }, { x: 0, z: -0.48, r: 0.52 }],
          driverSeat: new THREE.Vector3(0, 0.72, -0.05),
          waypoints: [{ x: 122, z: 148 }, { x: 124, z: 82 }, { x: 124, z: 18 }, { x: 124, z: 82 }]
        },
        {
          type: 'Sports Car', color: 0x22D3EE, speed: 14.2, mass: 1150,
          hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }],
          driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05),
          waypoints: [
            { x: -241, z: -150 }, { x: -241, z: 22 }, { x: -241, z: 146 }, { x: -460, z: 146 },
            { x: -460, z: 22 }, { x: -460, z: -140 }, { x: -465, z: -140 }, { x: -465, z: 146 },
            { x: -247, z: 146 }, { x: -247, z: -150 }
          ]
        },
        {
          type: 'Auto-Rickshaw', color: 0xEAB308, speed: 11.0, mass: 380,
          hullCircles: [{ x: 0, z: 0.85, r: 0.82 }, { x: 0, z: 0, r: 0.88 }, { x: 0, z: -0.85, r: 0.88 }],
          driverSeat: new THREE.Vector3(0, 0.78, 0.35),
          waypoints: [
            { x: -247, z: 160 }, { x: -247, z: -120 }, { x: -241, z: -120 }, { x: -241, z: 160 }
          ]
        }
      ];

      routes.forEach((rt, idx) => {
        const mesh = K.Vehicles.buildDetailedVehicleMesh(rt.type, rt.color);
        const start = rt.waypoints[0];
        mesh.position.set(start.x, 0, start.z);
        scene.add(mesh);

        const driver = K.Characters.createRealisticHumanRig({
          skin: idx % 2 === 0 ? '#b57445' : '#d99b66',
          shirt: rt.type === 'Auto-Rickshaw' ? '#D2B48C' : '#334155',
          pants: '#111827'
        });
        driver.setSeated(true);
        driver.root.position.copy(rt.driverSeat);
        mesh.add(driver.root);

        const isBus = rt.type === 'AMTS Bus';
        const isCar = rt.type === 'Sports Car';
        const isRixa = rt.type === 'Auto-Rickshaw';
        const isTempo = rt.type === 'Mini Tempo';
        this.vehicles.push({
          ...rt,
          label: isBus ? 'AMTS City Bus' : isCar ? 'Kalupur Street Coupe' : isRixa ? 'Amdavad Auto-Rickshaw' : isTempo ? 'City Cargo Tempo' : 'Street Scooter',
          isTraffic: true, mesh, driverRig: driver,
          maxSpeed: isBus ? 22 : isCar ? 35 : isTempo ? 21 : isRixa ? 21 : 23,
          accel: isBus ? 14 : isCar ? 27 : isTempo ? 16 : 19,
          catSeat: isBus ? new THREE.Vector3(0.55, 1.42, 2.5) : isCar ? new THREE.Vector3(0.46, 0.62, 0.42) : isRixa ? new THREE.Vector3(0.42, 0.72, -0.55) : isTempo ? new THREE.Vector3(0.42, 0.86, 1.05) : new THREE.Vector3(0, 0.56, 0.36),
          friendSeats: isBus ? [new THREE.Vector3(0.55, 1.35, 1.2), new THREE.Vector3(-0.55, 1.35, 0.2)] : isCar ? [new THREE.Vector3(0.46, 0.56, -0.05), new THREE.Vector3(0, 0.56, -0.85)] : isRixa ? [new THREE.Vector3(-0.36, 0.72, -0.55), new THREE.Vector3(0.05, 0.72, -0.58)] : [new THREE.Vector3(0, 0.74, -0.58), new THREE.Vector3(0, 0.74, -0.82)],
          position: new THREE.Vector3(start.x, 0, start.z),
          vel: new THREE.Vector3(), vy: 0, suspY: 0, suspVel: 0, rotationY: 0, steerAngle: 0,
          isDrifting: false, flatTires: false, lightsOn: true, wpIndex: 1, stunTimer: 0,
          wheels: mesh.userData.wheels, frontWheelPivots: mesh.userData.frontWheelPivots,
          headlights: mesh.userData.headlights || [], brakeLights: mesh.userData.brakeLights || [],
          lightBeams: mesh.userData.lightBeams || []
        });
      });
    },

    update(dt, allVehicles, allHumans) {
      for (let i = 0; i < this.vehicles.length; i++) {
        const tv = this.vehicles[i];
        // Frozen mid-air / mid-road inside Gojo's Unlimited Void Domain Expansion!
        if (K.Anime && K.Anime.isFrozenAt(tv.position.x, tv.position.z)) continue;

        // Realistic 3D vertical gravity arc when launched by Anime/Hero powers
        if (!tv.isFloating && (tv.position.y > 0 || (tv.vy && tv.vy > 0))) {
          tv.vy = (tv.vy || 0) - 24 * dt;
          tv.position.y += tv.vy * dt;
          if (tv.position.y <= 0) {
            tv.position.y = 0;
            if (Math.abs(tv.vy) > 5) { tv.vy = -tv.vy * 0.25; K.AudioFX.crash(0.5); }
            else tv.vy = 0;
          }
        }

        if (tv.stunTimer > 0) {
          tv.stunTimer -= dt;
          tv.vel.multiplyScalar(Math.pow(0.12, dt));
          tv.position.x += tv.vel.x * dt; tv.position.z += tv.vel.z * dt;
        if (!tv.isFloating && K.Riverfront) {
          const gInf = K.Riverfront.getGroundInfo(tv.position.x, tv.position.z, tv.position.y);
          if (tv.position.y <= gInf.y + 0.45 && (tv.vy || 0) <= 0.5) {
            tv.position.y = gInf.y;
            tv.floodPitch = -Math.atan(gInf.slopeX * Math.sin(tv.rotationY));
          }
        }
          continue;
        }

        const wp = tv.waypoints[tv.wpIndex];
        const dx = wp.x - tv.position.x, dz = wp.z - tv.position.z;
        if (Math.hypot(dx, dz) < 3.5) tv.wpIndex = (tv.wpIndex + 1) % tv.waypoints.length;

        const targetYaw = Math.atan2(dx, dz);
        let diff = targetYaw - tv.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        tv.rotationY += Math.max(-2.6 * dt, Math.min(2.6 * dt, diff));

        const fwdX = Math.sin(tv.rotationY), fwdZ = Math.cos(tv.rotationY);
        let blocked = false;
        const probeX = tv.position.x + fwdX * 4.4, probeZ = tv.position.z + fwdZ * 4.4;

        for (let j = 0; j < allVehicles.length; j++) {
          const other = allVehicles[j];
          if (other !== tv && !other.isTrain && Math.hypot(probeX - other.position.x, probeZ - other.position.z) < 3.6) { blocked = true; break; }
        }
        if (!blocked) {
          for (let h = 0; h < allHumans.length; h++) {
            const hum = allHumans[h];
            if (!hum.inVehicle && hum.knockdownTimer <= 0 && Math.hypot(probeX - hum.pos.x, probeZ - hum.pos.z) < 2.6) { blocked = true; break; }
          }
        }

        const targetSpd = blocked ? 0 : tv.speed;
        tv.vel.x += (fwdX * targetSpd - tv.vel.x) * Math.min(1, dt * 4.2);
        tv.vel.z += (fwdZ * targetSpd - tv.vel.z) * Math.min(1, dt * 4.2);
        tv.position.x += tv.vel.x * dt; tv.position.z += tv.vel.z * dt;
        if (!tv.isFloating && K.Riverfront) {
          const gInf = K.Riverfront.getGroundInfo(tv.position.x, tv.position.z, tv.position.y);
          if (tv.position.y <= gInf.y + 0.55 && (tv.vy || 0) <= 0.5) {
            tv.position.y = gInf.y;
            tv.floodPitch = -Math.atan(gInf.slopeX * Math.sin(tv.rotationY));
          }
        }

        const spd = Math.hypot(tv.vel.x, tv.vel.z);
        tv.wheels.forEach((w) => (w.rotation.x += spd * dt * 2.5));
        tv.frontWheelPivots.forEach((p) => (p.rotation.y = Math.max(-0.4, Math.min(0.4, diff))));
      }
    },

    syncTransforms() {
      for (let i = 0; i < this.vehicles.length; i++) {
        const tv = this.vehicles[i];
        tv.mesh.position.set(tv.position.x, tv.position.y || 0, tv.position.z);
        tv.mesh.rotation.set(tv.floodPitch || 0, tv.rotationY, tv.floodRoll || 0, 'YXZ');
      }
    }
  };

  K.Traffic = Traffic;
})(window.KALUPUR);
