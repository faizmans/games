window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const Physics = {
    banks: {},
    activeCity: 'ahmedabad',
    activePolygon: null,
    aabbs: [],
    staticCircles: [],
    speedBreakers: [],
    stuntRamps: [],
    props: [],
    bloodDecals: [],
    bloodParticles: [],
    dustParticles: [],
    cashDrops: [],
    explosions: [],
    cameraShake: 0,
    scene: null,

    init(scene) {
      this.scene = scene;
      this.activeCity = 'ahmedabad';
      this.activePolygon = K.KALUPUR_POLYGON;
      this.banks = {
        ahmedabad: { aabbs: [], staticCircles: [], speedBreakers: [], stuntRamps: [], props: [] },
        dubai: { aabbs: [], staticCircles: [], speedBreakers: [], stuntRamps: [], props: [] }
      };
      this.loadBank('ahmedabad');
      this.bloodDecals = [];
      this.bloodParticles = [];
      this.dustParticles = [];
      this.cashDrops = [];
      this.explosions = [];
    },

    loadBank(city) {
      if (!this.banks[city]) {
        this.banks[city] = { aabbs: [], staticCircles: [], speedBreakers: [], stuntRamps: [], props: [], gridAabb: null, gridCirc: null, gridKeyLen: -1 };
      }
      const b = this.banks[city];
      this.activeCity = city;
      this.activePolygon = city === 'dubai' ? K.DUBAI_POLYGON : K.KALUPUR_POLYGON;
      this.aabbs = b.aabbs;
      this.staticCircles = b.staticCircles;
      this.speedBreakers = b.speedBreakers;
      this.stuntRamps = b.stuntRamps;
      this.props = b.props;
      this._activeBank = b;
      this._qTick = this._qTick || 0;
    },

    // 32m x 32m Spatial Hash Grid (auto-rebuilds lazily only when static collider count changes -> O(1) wall queries!)
    ensureSpatialGrid() {
      const b = this._activeBank;
      if (!b) return null;
      const sig = b.aabbs.length * 10000 + b.staticCircles.length;
      if (b.gridKeyLen === sig && b.gridAabb && b.gridCirc) return b;
      const CELL = 32;
      const gA = new Map();
      const gC = new Map();
      const put = (map, cx, cz, item) => {
        const k = ((cx + 512) << 11) | (cz + 512);
        let arr = map.get(k);
        if (!arr) { arr = []; map.set(k, arr); }
        arr.push(item);
      };
      for (let i = 0; i < b.aabbs.length; i++) {
        const box = b.aabbs[i];
        const x0 = Math.floor(box.minX / CELL), x1 = Math.floor(box.maxX / CELL);
        const z0 = Math.floor(box.minZ / CELL), z1 = Math.floor(box.maxZ / CELL);
        for (let cx = x0; cx <= x1; cx++) {
          for (let cz = z0; cz <= z1; cz++) put(gA, cx, cz, box);
        }
      }
      for (let i = 0; i < b.staticCircles.length; i++) {
        const sc = b.staticCircles[i];
        const x0 = Math.floor((sc.x - sc.r) / CELL), x1 = Math.floor((sc.x + sc.r) / CELL);
        const z0 = Math.floor((sc.z - sc.r) / CELL), z1 = Math.floor((sc.z + sc.r) / CELL);
        for (let cx = x0; cx <= x1; cx++) {
          for (let cz = z0; cz <= z1; cz++) put(gC, cx, cz, sc);
        }
      }
      b.gridAabb = gA;
      b.gridCirc = gC;
      b.gridKeyLen = sig;
      return b;
    },

    switchCity(city) {
      this.loadBank(city);
      // Clear transient effects so decals/cash from one city never float in the other
      for (let i = this.bloodDecals.length - 1; i >= 0; i--) {
        this.scene.remove(this.bloodDecals[i].mesh);
        if (this.bloodDecals[i].mesh.material) this.bloodDecals[i].mesh.material.dispose();
      }
      this.bloodDecals = [];
      for (let i = this.cashDrops.length - 1; i >= 0; i--) {
        if (K.Perf) K.Perf.disposeObject(this.cashDrops[i].mesh); else this.scene.remove(this.cashDrops[i].mesh);
      }
      this.cashDrops = [];
    },

    addStaticBox(cx, cz, w, d, maxY = 13.4) {
      this.aabbs.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, maxY });
    },

    // Doorway Vehicle Stopper: Blocks cars/buses/F1/rixas from driving into walkable interiors while letting players & NPCs walk straight through!
    addVehicleOnlyBox(cx, cz, w, d, maxY = 4.6) {
      this.aabbs.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, maxY, vehicleOnly: true });
    },

    // Fast 3D Segment vs Solid Wall AABB Check (Prevents boarding vehicles through solid walls/glass!)
    hasLineOfSight(x1, y1, z1, x2, y2, z2) {
      const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
      for (let i = 0; i < this.aabbs.length; i++) {
        const b = this.aabbs[i];
        if (b.vehicleOnly) continue;
        const maxY = b.maxY !== undefined ? b.maxY : 13.4;
        const minY = -2.0;
        let tmin = 0, tmax = 1;
        const axes = [
          [x1, dx, b.minX, b.maxX],
          [y1, dy, minY, maxY],
          [z1, dz, b.minZ, b.maxZ]
        ];
        let hit = true;
        for (let a = 0; a < 3; a++) {
          const [o, d, lo, hi] = axes[a];
          if (Math.abs(d) < 1e-6) {
            if (o < lo || o > hi) { hit = false; break; }
          } else {
            let t1 = (lo - o) / d, t2 = (hi - o) / d;
            if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
            tmin = Math.max(tmin, t1);
            tmax = Math.min(tmax, t2);
            if (tmin > tmax) { hit = false; break; }
          }
        }
        if (hit && tmin >= 0 && tmin <= 1) return false;
      }
      return true;
    },

    addStaticCircle(x, z, r, maxY = 13.4) {
      this.staticCircles.push({ x, z, r, maxY });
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
      const poly = this.activePolygon || K.KALUPUR_POLYGON;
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

    resolveCircleWorld(pos, r, vel, yOverride, isVehicle = false) {
      let hit = false;
      const entY = typeof yOverride === 'number' ? yOverride : (typeof pos.y === 'number' ? pos.y : 0);
      if (entY < -2.6) {
        if (this.clampToKalupurPolygon(pos, r)) hit = true;
        return hit;
      }
      const bank = this.ensureSpatialGrid();
      const qTick = ++this._qTick;
      const cx0 = Math.floor((pos.x - r) / 32), cx1 = Math.floor((pos.x + r) / 32);
      const cz0 = Math.floor((pos.z - r) / 32), cz1 = Math.floor((pos.z + r) / 32);

      for (let gx = cx0; gx <= cx1; gx++) {
        for (let gz = cz0; gz <= cz1; gz++) {
          const cellKey = ((gx + 512) << 11) | (gz + 512);
          const listA = bank ? bank.gridAabb.get(cellKey) : this.aabbs;
          if (listA) {
            for (let i = 0; i < listA.length; i++) {
              const b = listA[i];
              if (b._qt === qTick) continue;
              b._qt = qTick;
              if (b.vehicleOnly && !isVehicle) continue;
              if (entY > (b.maxY !== undefined ? b.maxY : 13.4)) continue;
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
                    const tx = -nz, tz = nx;
                    const vt = vel.x * tx + vel.z * tz;
                    const restit = Math.abs(vn) > 6.5 ? 0.14 : 0.06;
                    const newVn = -vn * restit;
                    const newVt = vt * 0.88;
                    vel.x = nx * newVn + tx * newVt;
                    vel.z = nz * newVn + tz * newVt;
                    if (Math.abs(vt) > 5.5 && Math.random() < 0.45) {
                      this.spawnDust(pos.x - nx * r * 0.8, (pos.y || 0) + 0.55, pos.z - nz * r * 0.8, 0xFACC15);
                    }
                  }
                }
              }
            }
          }
          const listC = bank ? bank.gridCirc.get(cellKey) : this.staticCircles;
          if (listC) {
            for (let i = 0; i < listC.length; i++) {
              const sc = listC[i];
              if (sc._qt === qTick) continue;
              sc._qt = qTick;
              if (entY > (sc.maxY !== undefined ? sc.maxY : 13.4)) continue;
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
                    const tx = -nz, tz = nx;
                    const vt = vel.x * tx + vel.z * tz;
                    const restit = Math.abs(vn) > 6.5 ? 0.14 : 0.06;
                    const newVn = -vn * restit;
                    const newVt = vt * 0.88;
                    vel.x = nx * newVn + tx * newVt;
                    vel.z = nz * newVn + tz * newVt;
                    if (Math.abs(vt) > 5.5 && Math.random() < 0.45) {
                      this.spawnDust(pos.x - nx * r * 0.8, (pos.y || 0) + 0.55, pos.z - nz * r * 0.8, 0xFACC15);
                    }
                  }
                }
              }
            }
          }
          if (!bank) break;
        }
        if (!bank) break;
      }

      if (this.clampToKalupurPolygon(pos, r)) hit = true;
      return hit;
    },

    isSpotClear(x, z, r, y = 0, isVehicle = false) {
      if (y < -2.6) {
        return this.pointInPolygon(x, z, this.activePolygon || K.KALUPUR_POLYGON);
      }
      const bank = this.ensureSpatialGrid();
      const cx0 = Math.floor((x - r) / 32), cx1 = Math.floor((x + r) / 32);
      const cz0 = Math.floor((z - r) / 32), cz1 = Math.floor((z + r) / 32);
      for (let gx = cx0; gx <= cx1; gx++) {
        for (let gz = cz0; gz <= cz1; gz++) {
          const cellKey = ((gx + 512) << 11) | (gz + 512);
          const listA = bank ? bank.gridAabb.get(cellKey) : this.aabbs;
          if (listA) {
            for (let i = 0; i < listA.length; i++) {
              const b = listA[i];
              if (b.vehicleOnly && !isVehicle) continue;
              if (y > (b.maxY !== undefined ? b.maxY : 13.4)) continue;
              const cx = Math.max(b.minX, Math.min(x, b.maxX));
              const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
              if ((x - cx) * (x - cx) + (z - cz) * (z - cz) < r * r) return false;
            }
          }
          const listC = bank ? bank.gridCirc.get(cellKey) : this.staticCircles;
          if (listC) {
            for (let i = 0; i < listC.length; i++) {
              const sc = listC[i];
              if (y > (sc.maxY !== undefined ? sc.maxY : 13.4)) continue;
              if (Math.hypot(x - sc.x, z - sc.z) < r + sc.r) return false;
            }
          }
          if (!bank) break;
        }
        if (!bank) break;
      }
      return this.pointInPolygon(x, z, this.activePolygon || K.KALUPUR_POLYGON);
    },

    // Zero-Allocation Pooled Vehicle World Circles (mutates reusable v._wc in-place!)
    getVehicleWorldCircles(v) {
      const hcs = v.hullCircles;
      const n = hcs.length;
      if (!v._wc || v._wc.length !== n) {
        v._wc = new Array(n);
        for (let i = 0; i < n; i++) v._wc[i] = { x: 0, z: 0, r: hcs[i].r };
      }
      const s = Math.sin(v.rotationY), c = Math.cos(v.rotationY);
      const vx = v.position.x, vz = v.position.z;
      for (let i = 0; i < n; i++) {
        const hc = hcs[i];
        const out = v._wc[i];
        out.x = vx + hc.x * c + hc.z * s;
        out.z = vz - hc.x * s + hc.z * c;
        out.r = hc.r;
      }
      return v._wc;
    },

    spawnBloodSplatter(x, y, z, vx, vz) {
      if (!this.scene) return;
      const dropGeo = K.Perf ? K.Perf.getGeo('bloodDrop', () => new THREE.SphereGeometry(0.095, 5, 5)) : new THREE.SphereGeometry(0.095, 5, 5);
      const dropMat = K.Perf ? K.Perf.getMat('bloodMat', () => new THREE.MeshBasicMaterial({ color: 0xDC2626 })) : new THREE.MeshBasicMaterial({ color: 0xDC2626 });
      const count = (K.Perf && K.Perf.mode === 'cool') ? 6 : 10;
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(dropGeo, dropMat);
        m.scale.setScalar(0.75 + Math.random() * 0.6);
        m.position.set(x, y + 0.9, z);
        this.scene.add(m);
        const floorY = Math.max(0.14, (typeof y === 'number' ? y : 0) + 0.02);
        this.bloodParticles.push({
          mesh: m,
          floorY,
          vel: new THREE.Vector3(vx * 0.35 + (Math.random() - 0.5) * 6, 2.5 + Math.random() * 4.2, vz * 0.35 + (Math.random() - 0.5) * 6),
          life: 0.85
        });
      }
      const pudGeo = K.Perf ? K.Perf.getGeo('bloodPud', () => new THREE.CircleGeometry(0.85, 12)) : new THREE.CircleGeometry(0.85, 12);
      const puddle = new THREE.Mesh(
        pudGeo,
        new THREE.MeshBasicMaterial({ color: 0x991B1B, transparent: true, opacity: 0.82, depthWrite: false })
      );
      puddle.scale.setScalar(0.75 + Math.random() * 0.55);
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.set(x, Math.max(0.138, (typeof y === 'number' ? y : 0) + 0.024), z);
      this.scene.add(puddle);
      this.bloodDecals.push({ mesh: puddle, life: 24 });
      if (this.bloodDecals.length > 26) {
        const old = this.bloodDecals.shift();
        this.scene.remove(old.mesh);
        old.mesh.material.dispose();
      }
    },

    spawnCashDrop(x, z, amount) {
      if (!this.scene) return;
      const cGeo = K.Perf ? K.Perf.getGeo('cashDropGeo', () => new THREE.BoxGeometry(0.45, 0.14, 0.24)) : new THREE.BoxGeometry(0.45, 0.14, 0.24);
      const cMat = K.Perf ? K.Perf.getMat('cashDropMat', () => new THREE.MeshStandardMaterial({ color: 0x16A34A, roughness: 0.4, metalness: 0.2 })) : new THREE.MeshStandardMaterial({ color: 0x16A34A, roughness: 0.4, metalness: 0.2 });
      const stack = new THREE.Mesh(cGeo, cMat);
      stack.position.set(x, 0.28, z);
      stack.castShadow = true;
      this.scene.add(stack);
      this.cashDrops.push({ mesh: stack, pos: new THREE.Vector3(x, 0.28, z), amount, life: 45 });
    },

    spawnDust(x, y, z, colorHex = 0x9CA3AF) {
      const cap = K.Perf ? K.Perf.getProfile().maxParticles : 48;
      if (!this.scene || this.dustParticles.length >= cap) return;
      const geo = K.Perf ? K.Perf.getGeo('dustGeo', () => new THREE.SphereGeometry(0.17, 5, 5)) : new THREE.SphereGeometry(0.17, 5, 5);
      const mat = K.Perf ? K.Perf.getMat(`dust_${colorHex}`, () => new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.48, depthWrite: false })) : new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.48, depthWrite: false });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.dustParticles.push({
        mesh: m,
        vel: new THREE.Vector3((Math.random() - 0.5) * 1.8, 0.9 + Math.random() * 1.2, (Math.random() - 0.5) * 1.8),
        life: 0.52
      });
    },

    triggerShake(amt) {
      this.cameraShake = Math.min(1.0, Math.max(this.cameraShake, amt));
    },

    damageVehicle(v, amount, reason = 'Vehicle collision') {
      if (!v || v.isTrain || v.isWatercraft || v.isHelicopter || v.isAmbulance) return;
      if (v === (K.Player && K.Player.currentVehicle) && K.Cheats && K.Cheats.godMode) return;
      const now = performance.now();
      if (v._lastDmgMs && (now - v._lastDmgMs) < 260) return;
      v._lastDmgMs = now;
      if (typeof v.hp !== 'number') v.hp = 100;
      const armorScale = (v.type === 'AMTS Bus' || v.type === 'Luxury SUV' || v.isPolice) ? 0.68 : 1.0;
      const dmg = Math.max(1, Math.min(28, Math.round(amount * armorScale)));
      const prevHp = v.hp;
      v.hp = Math.max(0, v.hp - dmg);

      if (v === (K.Player && K.Player.currentVehicle)) {
        if (prevHp > 65 && v.hp <= 65 && K.UI && K.UI.showToast) {
          K.UI.showToast('Engine smoking! Pull into Imtiaz’s Garage (FREE) or repair via Phone (₹60).');
        } else if (prevHp > 35 && v.hp <= 35 && K.UI && K.UI.showToast) {
          K.UI.showToast('CRITICAL ENGINE DAMAGE! Power dropping — repair soon!');
        } else if (prevHp > 0 && v.hp <= 0) {
          v.wrecked = true;
          if (K.AudioFX && K.AudioFX.crash) K.AudioFX.crash(1.0);
          if (K.UI && K.UI.haptic) K.UI.haptic([30, 35, 45]);
          if (K.UI && K.UI.showToast) {
            K.UI.showToast('ENGINE STALLED! Limp mode active — repair via Phone (₹60), Imtiaz’s Garage (FREE), or HESOYAM!');
          }
        }
      } else if (v.hp <= 0) {
        v.wrecked = true;
      }
      // Engine Fire Fuse at <= 25 HP -> 3.0s blazing warning then Chain-Reaction Explosion!
      if (v.hp <= 25 && !v._exploded && !v._fireFuse) {
        v._fireFuse = v.hp <= 0 ? 0.35 : 3.0;
        if (v === (K.Player && K.Player.currentVehicle) && K.UI) {
          K.UI.showToast('ENGINE ON FIRE!! BAIL OUT [E / EXIT] — EXPLODING IN 3s!');
        }
      }
    },

    explodeAt(pos, radius = 11.5, force = 16.5, sourceVeh = null) {
      if (!this.scene || !pos) return;
      if (K.AudioFX && K.AudioFX.explosion) K.AudioFX.explosion();
      this.triggerShake(1.15);
      if (K.UI && K.UI.haptic) K.UI.haptic([45, 30, 65]);
      if (K.Gameplay && K.Gameplay.onEvent) K.Gameplay.onEvent('explosion');

      // Expanding 3D Fireball + Shockwave Ring + Fiery Ember Bursts
      const fb = new THREE.Mesh(
        new THREE.SphereGeometry(1.4, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xFF6B00, transparent: true, opacity: 0.92 })
      );
      fb.position.set(pos.x, (pos.y || 0) + 1.0, pos.z);
      this.scene.add(fb);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.8, 1.5, 24),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(pos.x, (pos.y || 0) + 0.25, pos.z);
      this.scene.add(ring);
      this.explosions.push({ fb, ring, life: 0.72, maxLife: 0.72 });

      for (let i = 0; i < 12; i++) {
        this.spawnDust(pos.x + (Math.random() - 0.5) * 2.4, (pos.y || 0) + 0.6 + Math.random() * 1.6, pos.z + (Math.random() - 0.5) * 2.4, i % 2 === 0 ? 0xF97316 : 0x1F2937);
      }

      // Eject & damage player if inside exploding car or caught inside blast radius!
      if (sourceVeh && K.Player && K.Player.currentVehicle === sourceVeh) {
        K.Player.toggleVehicle();
        if (K.Combat) K.Combat.takeDamage(55, 'Caught in a burning vehicle explosion!');
      } else if (K.Player) {
        const dp = Math.hypot(K.Player.position.x - pos.x, K.Player.position.z - pos.z);
        if (dp < radius) {
          const falloff = 1 - dp / radius;
          const nx = (K.Player.position.x - pos.x) / (dp || 1), nz = (K.Player.position.z - pos.z) / (dp || 1);
          K.Player.vel.x += nx * force * falloff;
          K.Player.vel.z += nz * force * falloff;
          K.Player.vy = Math.max(K.Player.vy || 0, 6.0 * falloff);
          if (K.Combat) K.Combat.takeDamage(Math.round(48 * falloff), 'Blast wave from vehicle explosion!');
        }
      }

      // Char the exploding vehicle visually so burnt-out wrecks are unmistakable!
      if (sourceVeh && sourceVeh.mesh) {
        sourceVeh.mesh.traverse((ch) => {
          if (ch.isMesh && ch.material && !Array.isArray(ch.material) && ch.material.isMeshStandardMaterial && !ch.material.transparent) {
            if (!ch.userData._ktrClonedMat) { ch.material = ch.material.clone(); ch.userData._ktrClonedMat = true; }
            if (ch.userData._ktrOrigHex === undefined && ch.material.color) ch.userData._ktrOrigHex = ch.material.color.getHex();
            if (ch.material.color) ch.material.color.setHex(0x161618);
            ch.material.roughness = 0.94;
          }
        });
      }

      // Fling & Chain-Damage Adjacent Vehicles STRICTLY in the Active City!
      const activeCityVehs = (K.Player && K.Player.getActiveCityVehicles) ? K.Player.getActiveCityVehicles() : (K.Player ? K.Player.vehicles : []);
      const allV = activeCityVehs.concat(K.Traffic ? K.Traffic.vehicles : []).concat(K.PoliceSystem ? K.PoliceSystem.cruisers : []);
      for (let i = 0; i < allV.length; i++) {
        const v = allV[i];
        if (!v || v === sourceVeh || v.isTrain || v.isHelicopter || !v.position) continue;
        const dv = Math.hypot(v.position.x - pos.x, v.position.z - pos.z);
        if (dv < radius) {
          const f = 1 - dv / radius;
          const nx = (v.position.x - pos.x) / (dv || 1), nz = (v.position.z - pos.z) / (dv || 1);
          v.vel.x += nx * force * f; v.vel.z += nz * force * f;
          v.vy = (v.vy || 0) + 5.2 * f;
          if (!v._exploded && !v.isAmbulance) {
            v._lastDmgMs = 0;
            this.damageVehicle(v, Math.round(62 * f), 'Chain explosion');
          }
        }
      }

      // Blast nearby humans / hostiles / officers!
      const inDxb = !!(K.World && K.World.isDubai());
      const ppl = (inDxb ? (K.Dubai && K.Dubai.citizens ? K.Dubai.citizens : []) : (K.NPCs ? K.NPCs.list.concat(K.NPCs.ambientList) : []).concat(K.Crowds ? K.Crowds.citizens : []))
        .concat(K.Heists ? K.Heists.getHostiles() : [])
        .concat(K.PoliceSystem ? K.PoliceSystem.officers : []);
      for (let i = 0; i < ppl.length; i++) {
        const h = ppl[i];
        if (!h || h.isDead || h.inVehicle || !h.pos) continue;
        const dh = Math.hypot(h.pos.x - pos.x, h.pos.z - pos.z);
        if (dh < radius) {
          const nx = (h.pos.x - pos.x) / (dh || 1), nz = (h.pos.z - pos.z) / (dh || 1);
          if (K.NPCs && K.NPCs.applyDamage) K.NPCs.applyDamage(h, 110, nx, nz, 14, 7.2, 14, { lethal: true, cash: 40 });
        }
      }
      // City-wide panic reflex to explosion blast wave (pedestrians & drivers flee!)
      if (inDxb && K.Dubai && K.Dubai.panicNearby) K.Dubai.panicNearby(pos, 38, false);
      else if (!inDxb && K.NPCs && K.NPCs.panicNearby) K.NPCs.panicNearby(pos, 38, false);
      if (K.Traffic && K.Traffic.reactToGunfire) K.Traffic.reactToGunfire(pos, 40);
      if (K.PoliceSystem) K.PoliceSystem.reportCrime(2);
    },

    repairVehicle(v) {
      if (!v) return;
      v.hp = 100;
      v.wrecked = false;
      v.flatTires = false;
      v._fireFuse = 0;
      v._exploded = false;
      if (v.mesh) {
        v.mesh.traverse((ch) => {
          if (ch.isMesh && ch.material && !Array.isArray(ch.material) && ch.userData && ch.userData._ktrOrigHex !== undefined) {
            if (ch.material.color) ch.material.color.setHex(ch.userData._ktrOrigHex);
            ch.material.roughness = 0.28;
          }
        });
      }
    },

    stepSubsteps(dt, allVehicles, allHumans) {
      const steps = K.Perf ? K.Perf.getPhysicsSubsteps(K.Player ? K.Player.speed : 0) : 3;
      const subDt = dt / steps;
      const Player = K.Player;
      const PoliceSystem = K.PoliceSystem;
      const NPCs = K.NPCs;
      const AudioFX = K.AudioFX;

      const posTmp = this._posTmp || (this._posTmp = { x: 0, z: 0 });
      const isDubaiCity = !!(K.World && K.World.activeCity === 'dubai');
      const vCount = allVehicles.length;
      const hCount = allHumans.length;

      for (let s = 0; s < steps; s++) {
        // 1. Pre-update pooled world circles once per substep + NaN/speed safety clamp & wall collisions!
        for (let i = 0; i < vCount; i++) {
          const v = allVehicles[i];
          if (v.isTrain) continue;
          if (!Number.isFinite(v.vel.x) || !Number.isFinite(v.vel.z)) v.vel.set(0, 0, 0);
          const vMag = Math.hypot(v.vel.x, v.vel.z);
          if (vMag > 85) { v.vel.x = (v.vel.x / vMag) * 85; v.vel.z = (v.vel.z / vMag) * 85; }
          if (typeof v.vy === 'number') {
            if (!Number.isFinite(v.vy)) v.vy = 0;
            else v.vy = Math.max(-42, Math.min(32, v.vy));
          }
          const circles = this.getVehicleWorldCircles(v);
          const moving = (v === Player.currentVehicle) || Math.abs(v.vel.x) > 0.03 || Math.abs(v.vel.z) > 0.03 || v.isPolice || v.isAmbulance;
          if (!moving) continue;
          for (let c = 0; c < circles.length; c++) {
            const hc = circles[c];
            const beforeX = hc.x, beforeZ = hc.z;
            posTmp.x = hc.x; posTmp.z = hc.z;
            const hitWorld = this.resolveCircleWorld(posTmp, hc.r, v.vel, v.position.y || 0, true);
            const hitRf = isDubaiCity ? (K.Dubai ? K.Dubai.constrainEntity(posTmp, hc.r, v.vel, v.position.y || 0, true) : false) : (K.Riverfront ? K.Riverfront.constrainEntity(posTmp, hc.r, v.vel, v.position.y || 0, true) : false);
            if (hitWorld || hitRf) {
              v.position.x += posTmp.x - beforeX;
              v.position.z += posTmp.z - beforeZ;
              const spd = Math.hypot(v.vel.x, v.vel.z);
              if (spd > 6 && s === 0) {
                AudioFX.crash(Math.min(1, spd / 24));
                this.spawnDust(hc.x, (v.position.y || 0) + 0.65, hc.z, 0xFEF08A);
                if (spd > 8.5) this.damageVehicle(v, (spd - 7.5) * 1.35, 'Wall impact');
                if (v === Player.currentVehicle) { this.triggerShake(Math.min(0.7, spd / 32)); if (spd > 15 && K.Combat) K.Combat.takeDamage(Math.min(24, (spd - 13) * 1.4), 'High-speed wall crash!'); }
              }
            }
          }
        }

        for (let i = 0; i < vCount; i++) {
          const vA = allVehicles[i];
          if (vA.isTrain) continue;
          const cA = vA._wc || this.getVehicleWorldCircles(vA);
          for (let j = i + 1; j < vCount; j++) {
            const vB = allVehicles[j];
            if (vB.isTrain) continue;
            // Broad-phase AABB rejection skips ~98% of distant vehicle pairs!
            if (Math.abs(vA.position.x - vB.position.x) > 10.5 || Math.abs(vA.position.z - vB.position.z) > 10.5) continue;
            const cB = vB._wc || this.getVehicleWorldCircles(vB);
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
                    // Realistic off-center torque impulse spins cars on T-bone / glancing hits!
                    const rAx = cA[a].x - vA.position.x, rAz = cA[a].z - vA.position.z;
                    const rBx = cB[b].x - vB.position.x, rBz = cB[b].z - vB.position.z;
                    const torqueA = (rAx * (-nz) - rAz * (-nx)) * (imp / vA.mass) * 0.24;
                    const torqueB = (rBx * nz - rBz * nx) * (imp / vB.mass) * 0.24;
                    vA.angVel = Math.max(-4.5, Math.min(4.5, (vA.angVel || 0) + torqueA));
                    vB.angVel = Math.max(-4.5, Math.min(4.5, (vB.angVel || 0) + torqueB));
                    vA.suspVel = (vA.suspVel || 0) + Math.min(2.2, Math.abs(velAlongN) * 0.12);
                    vB.suspVel = (vB.suspVel || 0) + Math.min(2.2, Math.abs(velAlongN) * 0.12);
                    const impactSpd = Math.abs(velAlongN);
                    if (impactSpd > 5.0 && s === 0) {
                      AudioFX.crash(Math.min(1, impactSpd / 22));
                      this.spawnDust((cA[a].x + cB[b].x) * 0.5, 0.7, (cA[a].z + cB[b].z) * 0.5, 0xFACC15);
                      if (impactSpd > 6.5) {
                        const baseDmg = (impactSpd - 5.5) * 1.15;
                        this.damageVehicle(vA, baseDmg * (0.65 + ratioA * 0.7), 'Vehicle collision');
                        this.damageVehicle(vB, baseDmg * (0.65 + ratioB * 0.7), 'Vehicle collision');
                      }
                      if (vA === Player.currentVehicle || vB === Player.currentVehicle) {
                        this.triggerShake(Math.min(0.8, impactSpd / 24));
                        if (vA.isPolice || vB.isPolice) {
                          PoliceSystem.reportCrime(1, 'police_ram');
                          if (impactSpd > 8 && K.Combat) K.Combat.takeDamage(Math.min(20, impactSpd * 0.9), 'Rammed by KTR Patrol Cruiser!');
                        } else if ((vA.isTraffic || vB.isTraffic) && impactSpd > 10.5) {
                          PoliceSystem.reportCrime(1, 'traffic_hit');
                        }
                      }
                      const hitByPlayer = (vA === Player.currentVehicle || vB === Player.currentVehicle);
                      if (vA.isTraffic) { vA.stunTimer = 1.6; if (K.Traffic && K.Traffic.reactToImpact) K.Traffic.reactToImpact(vA, impactSpd, hitByPlayer); }
                      if (vB.isTraffic) { vB.stunTimer = 1.6; if (K.Traffic && K.Traffic.reactToImpact) K.Traffic.reactToImpact(vB, impactSpd, hitByPlayer); }
                    }
                  }
                }
              }
            }
          }
        }

        for (let i = 0; i < vCount; i++) {
          const v = allVehicles[i];
          if (v.isTrain) continue;
          const vSpd = Math.hypot(v.vel.x, v.vel.z);
          const circles = v._wc || this.getVehicleWorldCircles(v);
          const vx = v.position.x, vz = v.position.z;
          for (let h = 0; h < hCount; h++) {
            const hum = allHumans[h];
            if (hum.inVehicle) continue;
            // Broad-phase distance rejection skips ~98% of distant vehicle-human checks!
            if (Math.abs(vx - hum.pos.x) > 7.5 || Math.abs(vz - hum.pos.z) > 7.5) continue;
            for (let c = 0; c < circles.length; c++) {
              const dx = hum.pos.x - circles[c].x, dz = hum.pos.z - circles[c].z;
              const minD = hum.r + circles[c].r, dSq = dx * dx + dz * dz;
              if (dSq < minD * minD && Math.abs((v.position.y || 0) - (hum.pos.y || 0)) < 2.2) {
                const d = Math.sqrt(dSq) || 0.001;
                const nx = dx / d, nz = dz / d, pen = minD - d;
                hum.pos.x += nx * pen; hum.pos.z += nz * pen;
                if (!hum.isPlayer && !hum.isDead && !v.isAmbulance && vSpd > 5.8 && hum.knockdownTimer <= 0) {
                  const hitDmg = vSpd > 13.0 ? 120 : Math.round(vSpd * 6.5);
                  const dirLen = Math.hypot(v.vel.x + nx * 4, v.vel.z + nz * 4) || 1;
                  const hdx = (v.vel.x + nx * 4) / dirLen, hdz = (v.vel.z + nz * 4) / dirLen;
                  const fMag = Math.min(24, vSpd * 1.15 + 5.0);
                  if (hum.isOfficer && PoliceSystem && PoliceSystem.damageOfficer) {
                    PoliceSystem.damageOfficer(hum, hitDmg, new THREE.Vector3(hdx, 0, hdz), fMag, vSpd > 14);
                  } else if (NPCs && NPCs.applyDamage) {
                    NPCs.applyDamage(hum, hitDmg, hdx, hdz, fMag, Math.min(8.0, 3.0 + vSpd * 0.16), 9.5, {
                      lethal: vSpd > 13.0,
                      cash: 35 + Math.floor(Math.random() * 45)
                    });
                  }
                  AudioFX.crash(0.9);
                  if (v === Player.currentVehicle) {
                    this.triggerShake(0.48);
                    PoliceSystem.reportCrime(vSpd > 13.0 ? 2 : 1);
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
          if (hA.inVehicle || hA._inAmbulance || hA._inClinicBed) continue;
          this.resolveCircleWorld(hA.pos, hA.r || 0.38, hA.vel, hA.pos.y || 0, false);
          if (K.World && K.World.activeCity === 'dubai') { if (K.Dubai) K.Dubai.constrainEntity(hA.pos, hA.r || 0.38, hA.vel, hA.pos.y || 0, false); } else if (K.Riverfront) K.Riverfront.constrainEntity(hA.pos, hA.r || 0.38, hA.vel, hA.pos.y || 0, false);
          if (hA.isDead) continue;
          for (let j = i + 1; j < allHumans.length; j++) {
            const hB = allHumans[j];
            if (hB.inVehicle || hB._inAmbulance || hB._inClinicBed || hB.isDead) continue;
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



        for (let p = 0; p < this.props.length; p++) {
          const pr = this.props[p];
          if (K.Anime && K.Anime.isFrozenAt(pr.pos.x, pr.pos.z)) continue;
          if (pr.baseY === undefined) pr.baseY = pr.pos.y;
          pr.pos.x += pr.vel.x * subDt;
          pr.pos.z += pr.vel.z * subDt;

          // True 3D Gravity & Elastic Bounce for Struck Crates, Cones & Barricades!
          if (pr.pos.y > pr.baseY + 0.01 || (pr.vy && Math.abs(pr.vy) > 0.05)) {
            pr.vy = (pr.vy || 0) - 21.5 * subDt;
            pr.pos.y += pr.vy * subDt;
            if (pr.pos.y <= pr.baseY) {
              pr.pos.y = pr.baseY;
              if (Math.abs(pr.vy) > 1.8) {
                pr.vy = -pr.vy * 0.42;
                pr.vel.multiplyScalar(0.76);
                pr.tumbleX = (pr.tumbleX || 0) * 0.65;
                pr.tumbleZ = (pr.tumbleZ || 0) * 0.65;
              } else {
                pr.vy = 0;
              }
            }
          }
          // Ground friction vs low air drag
          const dragPow = pr.pos.y > pr.baseY + 0.05 ? 0.65 : 0.12;
          pr.vel.multiplyScalar(Math.pow(dragPow, subDt));
          this.resolveCircleWorld(pr.pos, pr.r, pr.vel);
          pr.mesh.position.copy(pr.pos);

          const hSpd = Math.hypot(pr.vel.x, pr.vel.z);
          if (hSpd > 0.15 || pr.pos.y > pr.baseY + 0.05) {
            pr.mesh.rotation.y += (pr.spin || 0) * subDt;
            pr.mesh.rotation.x += (pr.tumbleX || 0) * subDt;
            pr.mesh.rotation.z += (pr.tumbleZ || 0) * subDt;
            pr.spin = (pr.spin || 0) * Math.pow(0.35, subDt);
            pr.tumbleX = (pr.tumbleX || 0) * Math.pow(0.35, subDt);
            pr.tumbleZ = (pr.tumbleZ || 0) * Math.pow(0.35, subDt);
          } else {
            // Gently settle upright when stationary
            pr.mesh.rotation.x *= Math.pow(0.15, subDt);
            pr.mesh.rotation.z *= Math.pow(0.15, subDt);
          }

          // Player on-foot physical bump against rolling clinic IV stands, trolleys & street props!
          if (K.Player && !K.Player.currentVehicle && Math.abs((K.Player.position.y || 0) - pr.pos.y) < 1.8) {
            const pdx = pr.pos.x - K.Player.position.x, pdz = pr.pos.z - K.Player.position.z;
            const pMin = (pr.r || 0.4) + 0.42;
            const pdSq = pdx * pdx + pdz * pdz;
            if (pdSq < pMin * pMin) {
              const pd = Math.sqrt(pdSq) || 0.01;
              const pSpd = K.Player.speed || 0;
              pr.pos.x += (pdx / pd) * (pMin - pd);
              pr.pos.z += (pdz / pd) * (pMin - pd);
              pr.vel.x += (pdx / pd) * (1.8 + pSpd * 0.72);
              pr.vel.z += (pdz / pd) * (1.8 + pSpd * 0.72);
              pr.spin = (Math.random() > 0.5 ? 1 : -1) * (2.5 + pSpd * 0.5);
              if (pSpd > 3.5) {
                pr.tumbleX = (Math.random() - 0.5) * 3.8;
                pr.tumbleZ = (Math.random() - 0.5) * 3.8;
              }
            }
          }

          for (let i = 0; i < allVehicles.length; i++) {
            const v = allVehicles[i];
            if (v.isTrain) continue;
            const circles = this.getVehicleWorldCircles(v);
            for (let c = 0; c < circles.length; c++) {
              const dx = pr.pos.x - circles[c].x, dz = pr.pos.z - circles[c].z;
              const minD = pr.r + circles[c].r;
              if (dx * dx + dz * dz < minD * minD) {
                const d = Math.hypot(dx, dz) || 0.01;
                const vSpd = Math.hypot(v.vel.x, v.vel.z);
                pr.pos.x += (dx / d) * (minD - d);
                pr.pos.z += (dz / d) * (minD - d);
                pr.vel.x = v.vel.x * 1.25 + (dx / d) * (3.5 + vSpd * 0.25);
                pr.vel.z = v.vel.z * 1.25 + (dz / d) * (3.5 + vSpd * 0.25);
                pr.vy = Math.min(9.5, 2.4 + vSpd * 0.34);
                pr.spin = (Math.random() > 0.5 ? 1 : -1) * (5 + vSpd * 0.45);
                pr.tumbleX = (Math.random() - 0.5) * (6 + vSpd * 0.5);
                pr.tumbleZ = (Math.random() - 0.5) * (6 + vSpd * 0.5);
              }
            }
          }
        }
      }
    },

    updateEffects(dt) {
      this.cameraShake = Math.max(0, this.cameraShake - dt * 2.8);

      // Tick Hood Smoke, Burning Engine Fuses & Expanding 3D Fireball Explosions (Active City Only!)
      const cityPlayerVehs = (K.Player && K.Player.getActiveCityVehicles) ? K.Player.getActiveCityVehicles() : (K.Player ? K.Player.vehicles : []);
      const activeVehs = cityPlayerVehs.concat(K.Traffic ? K.Traffic.vehicles : []).concat(K.PoliceSystem ? K.PoliceSystem.cruisers : []);
      for (let i = 0; i < activeVehs.length; i++) {
        const v = activeVehs[i];
        if (!v || v.isTrain || v.isHelicopter || !v.position || typeof v.hp !== 'number') continue;
        if (v.hp <= 55 && !v._exploded && Math.random() < (v.hp <= 25 ? 0.52 : 0.16)) {
          const fx = Math.sin(v.rotationY || 0), fz = Math.cos(v.rotationY || 0);
          this.spawnDust(v.position.x + fx * 1.1, (v.position.y || 0) + 0.95, v.position.z + fz * 1.1, v.hp <= 25 ? (Math.random() > 0.35 ? 0xF97316 : 0xFACC15) : 0x374151);
        }
        if (v._fireFuse > 0 && !v._exploded) {
          v._fireFuse -= dt;
          if (v._fireFuse <= 0) {
            v._exploded = true;
            v.hp = 0; v.wrecked = true;
            this.explodeAt(v.position, 12.0, 17.5, v);
          }
        }
      }

      for (let i = this.explosions.length - 1; i >= 0; i--) {
        const ex = this.explosions[i];
        ex.life -= dt;
        const p = 1 - Math.max(0, ex.life / ex.maxLife);
        ex.fb.scale.setScalar(1 + p * 5.2);
        ex.fb.material.opacity = Math.max(0, (1 - p) * 0.92);
        ex.ring.scale.setScalar(1 + p * 7.8);
        ex.ring.material.opacity = Math.max(0, (1 - p) * 0.85);
        if (ex.life <= 0) {
          this.scene.remove(ex.fb); this.scene.remove(ex.ring);
          ex.fb.geometry.dispose(); ex.fb.material.dispose();
          ex.ring.geometry.dispose(); ex.ring.material.dispose();
          this.explosions.splice(i, 1);
        }
      }

      for (let i = this.bloodParticles.length - 1; i >= 0; i--) {
        const bp = this.bloodParticles[i];
        bp.life -= dt;
        bp.vel.y -= 18 * dt;
        bp.mesh.position.addScaledVector(bp.vel, dt);
        if (bp.mesh.position.y <= (bp.floorY || 0.14) || bp.life <= 0) {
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
          if (bd.mesh.material) bd.mesh.material.dispose();
          this.bloodDecals.splice(i, 1);
        }
      }

      for (let i = this.dustParticles.length - 1; i >= 0; i--) {
        const dp = this.dustParticles[i];
        dp.life -= dt;
        dp.mesh.position.addScaledVector(dp.vel, dt);
        const sCurve = Math.sin(Math.min(1, dp.life / 0.52) * Math.PI);
        dp.mesh.scale.setScalar(Math.max(0.05, 0.55 + sCurve * 1.45));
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
          if (K.Perf) K.Perf.disposeObject(cd.mesh); else this.scene.remove(cd.mesh);
          this.cashDrops.splice(i, 1);
          continue;
        }
        if (cd.life <= 0) {
          if (K.Perf) K.Perf.disposeObject(cd.mesh); else this.scene.remove(cd.mesh);
          this.cashDrops.splice(i, 1);
        }
      }
    }
  };

  K.Physics = Physics;
})(window.KALUPUR);
