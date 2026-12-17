window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const Physics = {
    aabbs: [],
    staticCircles: [],
    speedBreakers: [],
    stuntRamps: [],
    props: [],
    bloodDecals: [],
    bloodParticles: [],
    dustParticles: [],
    cashDrops: [],
    cameraShake: 0,
    scene: null,

    init(scene) {
      this.scene = scene;
      this.aabbs = [];
      this.staticCircles = [];
      this.speedBreakers = [];
      this.stuntRamps = [];
      this.props = [];
      this.bloodDecals = [];
      this.bloodParticles = [];
      this.dustParticles = [];
      this.cashDrops = [];
    },

    addStaticBox(cx, cz, w, d) {
      this.aabbs.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
    },

    addStaticCircle(x, z, r) {
      this.staticCircles.push({ x, z, r });
    },

    pointInPolygon(x, z, poly) {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i].x, zi = poly[i].z, xj = poly[j].x, zj = poly[j].z;
        const intersect = ((zi > z) !== (zj > z)) && (x < ((xj - xi) * (z - zi)) / ((zj - zi) || 1e-6) + xi);
        if (intersect) inside = !inside;
      }
      return inside;
    },

    clampToKalupurPolygon(pos, radius) {
      const poly = K.KALUPUR_POLYGON;
      if (!this.pointInPolygon(pos.x, pos.z, poly)) {
        let bestX = pos.x, bestZ = pos.z, bestDist = Infinity;
        for (let i = 0; i < poly.length - 1; i++) {
          const a = poly[i], b = poly[i + 1];
          const abx = b.x - a.x, abz = b.z - a.z;
          const lenSq = abx * abx + abz * abz || 1;
          const t = Math.max(0, Math.min(1, ((pos.x - a.x) * abx + (pos.z - a.z) * abz) / lenSq));
          const cx = a.x + t * abx, cz = a.z + t * abz;
          const d = Math.hypot(pos.x - cx, pos.z - cz);
          if (d < bestDist) { bestDist = d; bestX = cx; bestZ = cz; }
        }
        const toCenterX = -bestX, toCenterZ = -bestZ;
        const lenC = Math.hypot(toCenterX, toCenterZ) || 1;
        pos.x = bestX + (toCenterX / lenC) * (radius + 0.5);
        pos.z = bestZ + (toCenterZ / lenC) * (radius + 0.5);
        return true;
      }
      return false;
    },

    resolveCircleWorld(pos, r, vel) {
      let hit = false;
      for (let i = 0; i < this.aabbs.length; i++) {
        const b = this.aabbs[i];
        const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
        const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
        const dx = pos.x - closestX, dz = pos.z - closestZ;
        const dSq = dx * dx + dz * dz;
        if (dSq < r * r) {
          hit = true;
          const d = Math.sqrt(dSq);
          let nx = 0, nz = 1, pen = r;
          if (d > 1e-5) {
            nx = dx / d; nz = dz / d; pen = r - d;
          } else {
            const lP = Math.abs(pos.x - b.minX), rP = Math.abs(b.maxX - pos.x);
            const tP = Math.abs(pos.z - b.minZ), bP = Math.abs(b.maxZ - pos.z);
            const minP = Math.min(lP, rP, tP, bP);
            if (minP === lP) { nx = -1; nz = 0; pen = lP + r; }
            else if (minP === rP) { nx = 1; nz = 0; pen = rP + r; }
            else if (minP === tP) { nx = 0; nz = -1; pen = tP + r; }
            else { nx = 0; nz = 1; pen = bP + r; }
          }
          pos.x += nx * pen;
          pos.z += nz * pen;
          if (vel) {
            const vn = vel.x * nx + vel.z * nz;
            if (vn < 0) {
              vel.x -= 1.25 * vn * nx;
              vel.z -= 1.25 * vn * nz;
            }
          }
        }
      }

      for (let i = 0; i < this.staticCircles.length; i++) {
        const sc = this.staticCircles[i];
        const dx = pos.x - sc.x, dz = pos.z - sc.z;
        const minD = r + sc.r, dSq = dx * dx + dz * dz;
        if (dSq < minD * minD) {
          hit = true;
          const d = Math.sqrt(dSq) || 0.001;
          const nx = dx / d, nz = dz / d, pen = minD - d;
          pos.x += nx * pen; pos.z += nz * pen;
          if (vel) {
            const vn = vel.x * nx + vel.z * nz;
            if (vn < 0) {
              vel.x -= 1.25 * vn * nx;
              vel.z -= 1.25 * vn * nz;
            }
          }
        }
      }

      if (this.clampToKalupurPolygon(pos, r)) hit = true;
      return hit;
    },

    isSpotClear(x, z, r) {
      for (let i = 0; i < this.aabbs.length; i++) {
        const b = this.aabbs[i];
        const cx = Math.max(b.minX, Math.min(x, b.maxX));
        const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
        if ((x - cx) * (x - cx) + (z - cz) * (z - cz) < r * r) return false;
      }
      for (let i = 0; i < this.staticCircles.length; i++) {
        const sc = this.staticCircles[i];
        if (Math.hypot(x - sc.x, z - sc.z) < r + sc.r) return false;
      }
      return this.pointInPolygon(x, z, K.KALUPUR_POLYGON);
    },

    getVehicleWorldCircles(v) {
      const s = Math.sin(v.rotationY), c = Math.cos(v.rotationY);
      return v.hullCircles.map((hc) => ({
        x: v.position.x + hc.x * c + hc.z * s,
        z: v.position.z - hc.x * s + hc.z * c,
        r: hc.r
      }));
    },

    spawnBloodSplatter(x, y, z, vx, vz) {
      if (!this.scene) return;
      const dropMat = new THREE.MeshBasicMaterial({ color: 0xDC2626 });
      for (let i = 0; i < 12; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.08 + Math.random() * 0.06, 6, 6), dropMat);
        m.position.set(x, y + 0.9, z);
        this.scene.add(m);
        this.bloodParticles.push({
          mesh: m,
          vel: new THREE.Vector3(vx * 0.35 + (Math.random() - 0.5) * 6, 2.5 + Math.random() * 4.2, vz * 0.35 + (Math.random() - 0.5) * 6),
          life: 0.9
        });
      }
      const puddle = new THREE.Mesh(
        new THREE.CircleGeometry(0.65 + Math.random() * 0.55, 14),
        new THREE.MeshBasicMaterial({ color: 0x991B1B, transparent: true, opacity: 0.85, depthWrite: false })
      );
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.set(x, 0.135, z);
      this.scene.add(puddle);
      this.bloodDecals.push({ mesh: puddle, life: 28 });
      if (this.bloodDecals.length > 45) {
        const old = this.bloodDecals.shift();
        this.scene.remove(old.mesh);
      }
    },

    spawnCashDrop(x, z, amount) {
      if (!this.scene) return;
      const stack = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.14, 0.24),
        new THREE.MeshStandardMaterial({ color: 0x16A34A, roughness: 0.4, metalness: 0.2 })
      );
      stack.position.set(x, 0.28, z);
      stack.castShadow = true;
      this.scene.add(stack);
      this.cashDrops.push({ mesh: stack, pos: new THREE.Vector3(x, 0.28, z), amount, life: 45 });
    },

    spawnDust(x, y, z, colorHex = 0x9CA3AF) {
      if (!this.scene || this.dustParticles.length > 65) return;
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 6, 6),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.52 })
      );
      m.position.set(x, y, z);
      this.scene.add(m);
      this.dustParticles.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 1.8, 0.9 + Math.random() * 1.2, (Math.random() - 0.5) * 1.8),
        life: 0.55
      });
    },

    triggerShake(amt) {
      this.cameraShake = Math.min(1.0, Math.max(this.cameraShake, amt));
    },

    stepSubsteps(dt, allVehicles, allHumans, cat) {
      const steps = 4;
      const subDt = dt / steps;
      const Player = K.Player;
      const PoliceSystem = K.PoliceSystem;
      const NPCs = K.NPCs;
      const AudioFX = K.AudioFX;

      for (let s = 0; s < steps; s++) {
        for (let i = 0; i < allVehicles.length; i++) {
          const v = allVehicles[i];
          if (v.isTrain) continue;
          const circles = this.getVehicleWorldCircles(v);
          for (let c = 0; c < circles.length; c++) {
            const hc = circles[c];
            const beforeX = hc.x, beforeZ = hc.z;
            const posTmp = { x: hc.x, z: hc.z };
            const hitWorld = this.resolveCircleWorld(posTmp, hc.r, v.vel);
            const hitRf = K.Riverfront ? K.Riverfront.constrainEntity(posTmp, hc.r, v.vel, v.position.y || 0, true) : false;
            if (hitWorld || hitRf) {
              v.position.x += posTmp.x - beforeX;
              v.position.z += posTmp.z - beforeZ;
              const spd = Math.hypot(v.vel.x, v.vel.z);
              if (spd > 6 && s === 0) {
                AudioFX.crash(Math.min(1, spd / 24));
                if (v === Player.currentVehicle) { this.triggerShake(Math.min(0.7, spd / 32)); if (spd > 15 && K.Combat) K.Combat.takeDamage(Math.min(24, (spd - 13) * 1.4), 'High-speed wall crash!'); }
              }
            }
          }
        }

        for (let i = 0; i < allVehicles.length; i++) {
          if (allVehicles[i].isTrain) continue;
          for (let j = i + 1; j < allVehicles.length; j++) {
            if (allVehicles[j].isTrain) continue;
            const vA = allVehicles[i], vB = allVehicles[j];
            const cA = this.getVehicleWorldCircles(vA), cB = this.getVehicleWorldCircles(vB);
            for (let a = 0; a < cA.length; a++) {
              for (let b = 0; b < cB.length; b++) {
                const dx = cB[b].x - cA[a].x, dz = cB[b].z - cA[a].z;
                const minD = cA[a].r + cB[b].r, dSq = dx * dx + dz * dz;
                if (dSq < minD * minD && Math.abs((vA.position.y || 0) - (vB.position.y || 0)) < 2.6) {
                  const d = Math.sqrt(dSq) || 0.001;
                  const nx = dx / d, nz = dz / d, pen = minD - d;
                  const totalM = vA.mass + vB.mass;
                  const ratioA = vB.mass / totalM, ratioB = vA.mass / totalM;
                  vA.position.x -= nx * pen * ratioA;
                  vA.position.z -= nz * pen * ratioA;
                  vB.position.x += nx * pen * ratioB;
                  vB.position.z += nz * pen * ratioB;

                  const rvx = vB.vel.x - vA.vel.x, rvz = vB.vel.z - vA.vel.z;
                  const velAlongN = rvx * nx + rvz * nz;
                  if (velAlongN < 0) {
                    const imp = -(1.3 * velAlongN) / (1 / vA.mass + 1 / vB.mass);
                    vA.vel.x -= (imp / vA.mass) * nx;
                    vA.vel.z -= (imp / vA.mass) * nz;
                    vB.vel.x += (imp / vB.mass) * nx;
                    vB.vel.z += (imp / vB.mass) * nz;
                    const impactSpd = Math.abs(velAlongN);
                    if (impactSpd > 5.0 && s === 0) {
                      AudioFX.crash(Math.min(1, impactSpd / 22));
                      this.spawnDust((cA[a].x + cB[b].x) * 0.5, 0.7, (cA[a].z + cB[b].z) * 0.5, 0xFACC15);
                      if (vA === Player.currentVehicle || vB === Player.currentVehicle) {
                        this.triggerShake(Math.min(0.8, impactSpd / 24));
                        if (vA.isPolice || vB.isPolice) { PoliceSystem.reportCrime(1); if (impactSpd > 8 && K.Combat) K.Combat.takeDamage(Math.min(20, impactSpd * 0.9), 'Rammed by Gujarat Police PCR!'); }
                      }
                      if (vA.isTraffic) vA.stunTimer = 1.6;
                      if (vB.isTraffic) vB.stunTimer = 1.6;
                    }
                  }
                }
              }
            }
          }
        }

        for (let i = 0; i < allVehicles.length; i++) {
          const v = allVehicles[i];
          if (v.isTrain) continue;
          const vSpd = Math.hypot(v.vel.x, v.vel.z);
          const circles = this.getVehicleWorldCircles(v);
          for (let h = 0; h < allHumans.length; h++) {
            const hum = allHumans[h];
            if (hum.inVehicle) continue;
            for (let c = 0; c < circles.length; c++) {
              const dx = hum.pos.x - circles[c].x, dz = hum.pos.z - circles[c].z;
              const minD = hum.r + circles[c].r, dSq = dx * dx + dz * dz;
              if (dSq < minD * minD && Math.abs((v.position.y || 0) - (hum.pos.y || 0)) < 2.2) {
                const d = Math.sqrt(dSq) || 0.001;
                const nx = dx / d, nz = dz / d, pen = minD - d;
                hum.pos.x += nx * pen; hum.pos.z += nz * pen;
                if (!hum.isPlayer && vSpd > 5.8 && hum.knockdownTimer <= 0) {
                  hum.knockdownTimer = 5.5;
                  hum.vel.x = v.vel.x * 1.15 + nx * 6.0;
                  hum.vel.z = v.vel.z * 1.15 + nz * 6.0;
                  hum.vy = Math.min(8.2, 3.0 + vSpd * 0.16);
                  hum.tumbleSpeed = (Math.random() > 0.5 ? 1 : -1) * 9.5;
                  this.spawnBloodSplatter(hum.pos.x, hum.pos.y, hum.pos.z, v.vel.x, v.vel.z);
                  this.spawnCashDrop(hum.pos.x + nx * 0.8, hum.pos.z + nz * 0.8, 35 + Math.floor(Math.random() * 45));
                  AudioFX.crash(0.9);
                  if (v === Player.currentVehicle) {
                    this.triggerShake(0.48);
                    PoliceSystem.reportCrime(1);
                    NPCs.panicNearby(hum.pos, 18);
                  }
                } else if (hum.isPlayer && vSpd > 7.0) {
                  hum.vel.x = v.vel.x * 0.75 + nx * 4.5;
                  hum.vel.z = v.vel.z * 0.75 + nz * 4.5;
                  this.triggerShake(0.42);
                  if (K.Combat) K.Combat.takeDamage(Math.min(28, vSpd * 1.6), 'Run over by traffic in Kalupur!');
                }
              }
            }
          }
        }

        for (let i = 0; i < allHumans.length; i++) {
          const hA = allHumans[i];
          if (hA.inVehicle) continue;
          this.resolveCircleWorld(hA.pos, hA.r, hA.vel);
          if (K.Riverfront) K.Riverfront.constrainEntity(hA.pos, hA.r, hA.vel, hA.pos.y || 0, false);
          for (let j = i + 1; j < allHumans.length; j++) {
            const hB = allHumans[j];
            if (hB.inVehicle) continue;
            const dx = hB.pos.x - hA.pos.x, dz = hB.pos.z - hA.pos.z;
            const minD = hA.r + hB.r, dSq = dx * dx + dz * dz;
            if (dSq < minD * minD) {
              const d = Math.sqrt(dSq) || 0.001;
              const nx = dx / d, nz = dz / d, pen = (minD - d) * 0.5;
              hA.pos.x -= nx * pen; hA.pos.z -= nz * pen;
              hB.pos.x += nx * pen; hB.pos.z += nz * pen;
            }
          }
        }

        if (cat && !Player.currentVehicle) {
          this.resolveCircleWorld(cat.position, 0.34, null);
        }

        for (let p = 0; p < this.props.length; p++) {
          const pr = this.props[p];
          if (K.Anime && K.Anime.isFrozenAt(pr.pos.x, pr.pos.z)) continue;
          pr.pos.x += pr.vel.x * subDt;
          pr.pos.z += pr.vel.z * subDt;
          pr.vel.multiplyScalar(Math.pow(0.14, subDt));
          this.resolveCircleWorld(pr.pos, pr.r, pr.vel);
          pr.mesh.position.copy(pr.pos);
          if (Math.hypot(pr.vel.x, pr.vel.z) > 0.2) pr.mesh.rotation.y += pr.spin * subDt;
          for (let i = 0; i < allVehicles.length; i++) {
            const v = allVehicles[i];
            if (v.isTrain) continue;
            const circles = this.getVehicleWorldCircles(v);
            for (let c = 0; c < circles.length; c++) {
              const dx = pr.pos.x - circles[c].x, dz = pr.pos.z - circles[c].z;
              const minD = pr.r + circles[c].r;
              if (dx * dx + dz * dz < minD * minD) {
                const d = Math.hypot(dx, dz) || 0.01;
                pr.pos.x += (dx / d) * (minD - d);
                pr.pos.z += (dz / d) * (minD - d);
                pr.vel.x = v.vel.x * 1.3 + (dx / d) * 4;
                pr.vel.z = v.vel.z * 1.3 + (dz / d) * 4;
                pr.spin = 8;
              }
            }
          }
        }
      }
    },

    updateEffects(dt) {
      this.cameraShake = Math.max(0, this.cameraShake - dt * 2.8);

      for (let i = this.bloodParticles.length - 1; i >= 0; i--) {
        const bp = this.bloodParticles[i];
        bp.life -= dt;
        bp.vel.y -= 18 * dt;
        bp.mesh.position.addScaledVector(bp.vel, dt);
        if (bp.mesh.position.y <= 0.14 || bp.life <= 0) {
          this.scene.remove(bp.mesh);
          this.bloodParticles.splice(i, 1);
        }
      }

      for (let i = this.bloodDecals.length - 1; i >= 0; i--) {
        const bd = this.bloodDecals[i];
        bd.life -= dt;
        if (bd.life < 4) bd.mesh.material.opacity = Math.max(0, (bd.life / 4) * 0.85);
        if (bd.life <= 0) {
          this.scene.remove(bd.mesh);
          this.bloodDecals.splice(i, 1);
        }
      }

      for (let i = this.dustParticles.length - 1; i >= 0; i--) {
        const dp = this.dustParticles[i];
        dp.life -= dt;
        dp.mesh.position.addScaledVector(dp.vel, dt);
        dp.mesh.scale.addScalar(dt * 1.6);
        dp.mesh.material.opacity = Math.max(0, dp.life);
        if (dp.life <= 0) {
          this.scene.remove(dp.mesh);
          this.dustParticles.splice(i, 1);
        }
      }

      for (let i = this.cashDrops.length - 1; i >= 0; i--) {
        const cd = this.cashDrops[i];
        cd.life -= dt;
        cd.mesh.rotation.y += dt * 2.4;
        if (K.Player.position.distanceTo(cd.pos) < 2.2) {
          K.Player.addCash(cd.amount);
          K.AudioFX.cash();
          K.UI.showToast(`Picked up ₹${cd.amount}!`);
          this.scene.remove(cd.mesh);
          this.cashDrops.splice(i, 1);
          continue;
        }
        if (cd.life <= 0) {
          this.scene.remove(cd.mesh);
          this.cashDrops.splice(i, 1);
        }
      }
    }
  };

  K.Physics = Physics;
})(window.KALUPUR);
