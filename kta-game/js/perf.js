window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const PROFILES = {
    cool: {
      id: 'cool',
      label: 'HD Smooth',
      maxDpr: K.IS_MOBILE ? 1.65 : 1.75,
      targetFps: 60,
      idleFps: 20,
      shadowEnabled: true,
      shadowSize: 1024,
      shadowInterval: 3,
      farClip: 480,
      minimapHz: 14,
      hudHz: 12,
      waterHz: 18,
      lodDist: 105,
      maxParticles: 28,
      substeps: 2,
      envIntensity: 1.15
    },
    balanced: {
      id: 'balanced',
      label: 'Retina HD',
      maxDpr: 2.0,
      targetFps: 60,
      idleFps: 24,
      shadowEnabled: true,
      shadowSize: 1024,
      shadowInterval: 2,
      farClip: 680,
      minimapHz: 20,
      hudHz: 16,
      waterHz: 28,
      lodDist: 160,
      maxParticles: 52,
      substeps: 3,
      envIntensity: 1.25
    },
    ultra: {
      id: 'ultra',
      label: 'Ultra Retina',
      maxDpr: 2.5,
      targetFps: 60,
      idleFps: 30,
      shadowEnabled: true,
      shadowSize: 2048,
      shadowInterval: 1,
      farClip: 880,
      minimapHz: 30,
      hudHz: 24,
      waterHz: 50,
      lodDist: 270,
      maxParticles: 80,
      substeps: 4,
      envIntensity: 1.4
    }
  };

  const Perf = {
    mode: K.IS_MOBILE ? 'cool' : 'ultra',
    renderer: null,
    scene: null,
    sunLight: null,
    camera: null,
    envMap: null,

    // Frame pacing, Long-Play Thermal Governor & Idle Cool-Down state
    paused: false,
    modalOpen: false,
    _bsModalCount: 0,
    lastFrameMs: 0,
    fpsAvg: 60,
    renderMsAvg: 8,
    slowStreak: 0,
    coolStreak: 0,
    dprScale: 1.0,
    thermalLevel: 0, // 0 = Nominal, 1 = Eco DPR trim, 2 = Deep Cool (Shadows paused)
    idleSec: 0,
    isIdle: false,
    frameCount: 0,
    sessionMinutes: 0,

    // Sub-system throttle clocks
    minimapAccum: 0,
    hudAccum: 0,
    waterAccum: 0,
    fpsUiAccum: 0,

    // Shared GPU Geometry & Material Caches (Prevents GC pauses & shader recompiles!)
    geoCache: {},
    matCache: {},

    init(renderer, scene, sunLight, savedMode, camera) {
      this.renderer = renderer;
      this.scene = scene;
      this.sunLight = sunLight;
      this.camera = camera || null;
      this.paused = false;
      this.modalOpen = false;
      this.dprScale = 1.0;
      this.thermalLevel = 0;
      this.idleSec = 0;
      this.isIdle = false;
      this.frameCount = 0;
      this.fpsAvg = 60;

      // Manual shadow-map control: allows skipping shadow pass on idle/alternate frames (massive mobile heat reduction!)
      if (renderer && renderer.shadowMap) {
        renderer.shadowMap.autoUpdate = false;
        renderer.shadowMap.needsUpdate = true;
      }

      // Build lightweight procedural sky+city PBR environment map once (0 runtime cost!)
      this.buildProceduralEnvMap(renderer, scene, '#1E2538', '#D97B43', '#38BDF8');

      // Track Bootstrap modals via events (0 DOM queries per animation frame!)
      this._bsModalCount = 0;
      document.addEventListener('shown.bs.modal', () => { this._bsModalCount++; });
      document.addEventListener('hidden.bs.modal', () => { this._bsModalCount = Math.max(0, this._bsModalCount - 1); });

      // Choose saved quality or smart thermal default (Cool on mobile, Ultra on desktop)
      const initial = (savedMode && PROFILES[savedMode]) ? savedMode : (K.IS_MOBILE ? 'cool' : 'ultra');
      this.setMode(initial, true);

      // Pause WebGL + audio instantly when app goes to background (prevents pocket heating!)
      document.addEventListener('visibilitychange', () => {
        this.paused = document.hidden;
        if (this.paused) {
          try { if (K.AudioFX && K.AudioFX.ctx && K.AudioFX.ctx.state === 'running') K.AudioFX.ctx.suspend(); } catch (_) {}
        } else {
          this.lastFrameMs = performance.now();
          this.idleSec = 0;
          try {
            if (K.AudioFX && !K.AudioFX.muted && K.AudioFX.ctx && K.AudioFX.ctx.state === 'suspended') {
              K.AudioFX.ctx.resume();
            }
          } catch (_) {}
        }
      });

      // Track user activity to exit Idle Thermal Nap immediately on touch/key/mouse
      const wake = () => { this.idleSec = 0; this.isIdle = false; };
      window.addEventListener('pointerdown', wake, { passive: true });
      window.addEventListener('keydown', wake, { passive: true });
    },

    getProfile() {
      return PROFILES[this.mode] || PROFILES.cool;
    },

    applyDprAndClip() {
      const p = this.getProfile();
      if (this.renderer) {
        const minDpr = 1.0;
        const dpr = Math.max(minDpr, Math.min(window.devicePixelRatio || 1, p.maxDpr) * this.dprScale);
        this.renderer.setPixelRatio(dpr);
        const allowShadows = p.shadowEnabled && this.thermalLevel < 2;
        this.renderer.shadowMap.enabled = allowShadows;
        if (allowShadows) this.renderer.shadowMap.needsUpdate = true;
      }
      if (this.camera) {
        const inDubai = K.World && K.World.activeCity === 'dubai';
        const wantNear = (K.UI && K.UI.streetViewMode) ? 0.35 : 0.65;
        const wantFar = inDubai ? Math.max(p.farClip, 1120) : p.farClip;
        if (Math.abs(this.camera.far - wantFar) > 5 || Math.abs(this.camera.near - wantNear) > 0.05) {
          this.camera.near = wantNear;
          this.camera.far = wantFar;
          this.camera.updateProjectionMatrix();
        }
      }
    },

    setMode(modeId, silent = false) {
      if (!PROFILES[modeId]) return;
      this.mode = modeId;
      this.dprScale = 1.0;
      this.thermalLevel = 0;
      this.slowStreak = 0;
      this.coolStreak = 0;
      const p = this.getProfile();

      this.applyDprAndClip();
      if (this.scene && this.envMap) {
        // Keep precomputed PMREM IBL reflections active across ALL modes so metallic cars & glass towers always shine crisply!
        this.scene.environment = this.envMap;
      }
      if (this.sunLight && this.sunLight.shadow) {
        if (this.sunLight.shadow.mapSize.width !== p.shadowSize) {
          this.sunLight.shadow.mapSize.width = p.shadowSize;
          this.sunLight.shadow.mapSize.height = p.shadowSize;
          if (this.sunLight.shadow.map) {
            this.sunLight.shadow.map.dispose();
            this.sunLight.shadow.map = null;
          }
        }
        const sd = modeId === 'cool' ? 34 : modeId === 'balanced' ? 54 : 80;
        this.sunLight.shadow.camera.left = -sd;
        this.sunLight.shadow.camera.right = sd;
        this.sunLight.shadow.camera.top = sd;
        this.sunLight.shadow.camera.bottom = -sd;
        this.sunLight.shadow.camera.updateProjectionMatrix();
        if (this.renderer && this.renderer.shadowMap) this.renderer.shadowMap.needsUpdate = true;
      }

      this.syncUI();
      if (!silent) {
        if (K.UI && K.UI.saveGame) K.UI.saveGame();
        if (K.UI && K.UI.showToast) {
          K.UI.showToast(modeId === 'cool'
            ? 'Graphics Mode: HD SMOOTH (60 FPS VSync + Retina 1.65× Sharpness)'
            : modeId === 'balanced'
              ? 'Graphics Mode: RETINA HD (60 FPS + 2.0× Sharpness & High Detail)'
              : 'Graphics Mode: ULTRA RETINA (60 FPS + 2.5× Max Resolution & 2K Shadows)');
        }
      }
    },

    cycleMode() {
      const order = ['cool', 'balanced', 'ultra'];
      const nxt = order[(order.indexOf(this.mode) + 1) % order.length];
      this.setMode(nxt);
    },

    // Precompute crisp HDR-style procedural sky + sun + city horizon reflection map
    buildProceduralEnvMap(renderer, scene, skyTop, skyBot, accentHex) {
      try {
        const c = document.createElement('canvas');
        c.width = 256; c.height = 128;
        const ctx = c.getContext('2d');
        const grd = ctx.createLinearGradient(0, 0, 0, 128);
        grd.addColorStop(0.0, skyTop);
        grd.addColorStop(0.46, skyBot);
        grd.addColorStop(0.52, '#2B2623');
        grd.addColorStop(1.0, '#121318');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, 256, 128);

        const sunG = ctx.createRadialGradient(72, 34, 2, 72, 34, 24);
        sunG.addColorStop(0, '#FFFFFF');
        sunG.addColorStop(0.35, '#FFF3D1');
        sunG.addColorStop(1, 'rgba(255,210,140,0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(42, 6, 60, 60);

        ctx.fillStyle = 'rgba(255, 224, 150, 0.22)';
        for (let x = 0; x < 256; x += 14) {
          const bh = 4 + ((x * 29) % 10);
          ctx.fillRect(x, 62 - bh, 10, bh);
        }
        ctx.fillStyle = accentHex;
        ctx.globalAlpha = 0.25;
        ctx.fillRect(150, 56, 36, 4);
        ctx.globalAlpha = 1.0;

        const tex = new THREE.CanvasTexture(c);
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.encoding = THREE.sRGBEncoding;

        if (THREE.PMREMGenerator) {
          const pmrem = new THREE.PMREMGenerator(renderer);
          pmrem.compileEquirectangularShader();
          const rt = pmrem.fromEquirectangular(tex);
          if (this.envMap) this.envMap.dispose();
          this.envMap = rt.texture;
          scene.environment = this.envMap;
          tex.dispose();
          pmrem.dispose();
        } else {
          scene.environment = tex;
        }
      } catch (_) {}
    },

    // Smart Frame Pacing Gate:
    // - Fullscreen Modal / Flight Screen open -> 12 FPS (GPU actively cools down!)
    // - Stationary Idle > 4s -> 18–24 FPS Idle Nap
    // - Active Play -> Respects Cool (30) / Balanced (45) / Ultra (60) cap!
    shouldRenderFrame(nowMs) {
      if (this.paused) return false;
      const p = this.getProfile();
      const sheetOpen = !!(K.UI && (K.UI.mobileMenuOpen || K.UI.phoneOpen));
      const modalActive = this._bsModalCount > 0 || sheetOpen || (K.World && K.World.isFlyingTransition);
      this.modalOpen = modalActive;

      let effectiveFps = p.targetFps;
      if (modalActive) effectiveFps = 15;
      else if (this.isIdle && K.IS_MOBILE) effectiveFps = p.idleFps;

      if (effectiveFps >= 60) {
        this.recordFrame(nowMs);
        return true;
      }
      const minStep = (1000 / effectiveFps) - 1.5;
      if (nowMs - this.lastFrameMs < minStep) return false;
      this.recordFrame(nowMs);
      return true;
    },

    recordFrame(nowMs) {
      const elapsed = nowMs - (this.lastFrameMs || nowMs);
      this.lastFrameMs = nowMs;
      this.frameCount++;
      if (elapsed > 2 && elapsed < 250) {
        const instFps = 1000 / elapsed;
        this.fpsAvg = this.fpsAvg * 0.90 + instFps * 0.10;
        const p = this.getProfile();
        // Long-play Thermal Auto-Governor: if real FPS stays below target or GPU stalls, step down cleanly!
        if (!this.modalOpen && !this.isIdle) {
          if (this.fpsAvg < p.targetFps * 0.72) {
            this.slowStreak += elapsed * 0.001;
            this.coolStreak = 0;
            if (this.slowStreak > 3.5) {
              this.slowStreak = 0;
              if (this.thermalLevel < 2 && K.IS_MOBILE) {
                // Step 1 on Mobile: Pause real-time shadow pass FIRST while keeping crisp HD Retina resolution!
                this.thermalLevel = 2;
                this.applyDprAndClip();
              } else if (this.dprScale > 0.80) {
                this.dprScale = Math.max(0.80, this.dprScale - 0.08);
                this.thermalLevel = Math.max(this.thermalLevel, 1);
                this.applyDprAndClip();
              }
            }
          } else if (this.fpsAvg > p.targetFps * 0.92 && this.thermalLevel > 0) {
            this.coolStreak += elapsed * 0.001;
            this.slowStreak = Math.max(0, this.slowStreak - elapsed * 0.0008);
            if (this.coolStreak > 12.0 && this.thermalLevel === 1 && this.dprScale < 0.96) {
              this.coolStreak = 0;
              this.dprScale = Math.min(1.0, this.dprScale + 0.08);
              if (this.dprScale >= 0.98) this.thermalLevel = 0;
              this.applyDprAndClip();
            }
          }
        }
      }
    },

    // Schedule shadow-map updates smartly (every N frames while moving, skipped when idle/modal!)
    scheduleShadowPass(playerMoving) {
      if (!this.renderer || !this.renderer.shadowMap || !this.renderer.shadowMap.enabled) return;
      if (this.modalOpen || this.isIdle) {
        this.renderer.shadowMap.needsUpdate = false;
        return;
      }
      const p = this.getProfile();
      const interval = playerMoving ? p.shadowInterval : Math.max(3, p.shadowInterval * 2);
      this.renderer.shadowMap.needsUpdate = (this.frameCount % interval === 0);
    },

    getPhysicsSubsteps(speed) {
      const base = this.getProfile().substeps || 3;
      if (this.isIdle) return 1;
      if (speed > 18) return Math.min(4, base + 1);
      return base;
    },

    tickThrottles(dt, playerMoving = true) {
      const p = this.getProfile();
      if (playerMoving) {
        this.idleSec = 0;
        this.isIdle = false;
      } else {
        this.idleSec += dt;
        if (this.idleSec > 3.5) this.isIdle = true;
      }
      this.sessionMinutes += dt / 60;

      this.minimapAccum += dt;
      this.hudAccum += dt;
      this.waterAccum += dt;
      this.fpsUiAccum += dt;

      const flags = {
        minimap: !this.modalOpen && this.minimapAccum >= (1 / (this.isIdle ? 4 : p.minimapHz)),
        hud: this.hudAccum >= (1 / p.hudHz),
        water: !this.modalOpen && this.waterAccum >= (1 / (this.isIdle ? 8 : p.waterHz))
      };
      if (flags.minimap) this.minimapAccum = 0;
      if (flags.hud) this.hudAccum = 0;
      if (flags.water) this.waterAccum = 0;

      if (this.fpsUiAccum >= 0.85) {
        this.fpsUiAccum = 0;
        const badge = document.getElementById('hud-fps-pill');
        if (badge) {
          const fps = Math.round(this.fpsAvg);
          const tag = this.thermalLevel >= 2 ? 'ECO' : this.isIdle ? 'IDLE' : (this.mode === 'cool' ? 'COOL' : this.mode === 'balanced' ? 'HD' : 'ULTRA');
          badge.textContent = `${fps} FPS · ${tag}`;
        }
      }
      return flags;
    },

    // 1. Zero-Dependency Static BufferGeometry Merger (Three.js r128 Safe!)
    // Batches all static meshes in a pure-static container group by shared material -> massive draw-call drop!
    mergeStaticGroup(group) {
      if (!group || !group.children || group.children.length < 2) return 0;
      group.updateMatrixWorld(true);
      const invGroup = new THREE.Matrix4().copy(group.matrixWorld).invert();
      const matBuckets = new Map();
      const toRemove = [];

      group.traverse((obj) => {
        if (!obj.isMesh || !obj.geometry || !obj.material || Array.isArray(obj.material)) return;
        const g = obj.geometry;
        if (!g.attributes || !g.attributes.position) return;
        const key = obj.material.uuid + '|' + (obj.castShadow ? 1 : 0) + '|' + (obj.receiveShadow ? 1 : 0);
        if (!matBuckets.has(key)) {
          matBuckets.set(key, { mat: obj.material, cast: obj.castShadow, recv: obj.receiveShadow, list: [] });
        }
        matBuckets.get(key).list.push(obj);
      });

      let mergedCount = 0;
      const localMat = new THREE.Matrix4();
      const normMat = new THREE.Matrix3();
      const vTmp = new THREE.Vector3();

      matBuckets.forEach((bucket) => {
        if (bucket.list.length < 2) return;
        let totalVerts = 0;
        let hasUv = true;
        const prepared = [];
        for (let i = 0; i < bucket.list.length; i++) {
          const m = bucket.list[i];
          const src = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
          const posAttr = src.attributes.position;
          if (!posAttr) continue;
          if (!src.attributes.uv) hasUv = false;
          totalVerts += posAttr.count;
          prepared.push({ mesh: m, geo: src, tempNonIdx: !!m.geometry.index });
        }
        if (totalVerts <= 0 || prepared.length < 2) return;

        const positions = new Float32Array(totalVerts * 3);
        const normals = new Float32Array(totalVerts * 3);
        const uvs = hasUv ? new Float32Array(totalVerts * 2) : null;
        let vOff = 0;

        for (let i = 0; i < prepared.length; i++) {
          const item = prepared[i];
          const src = item.geo;
          const posAttr = src.attributes.position;
          const normAttr = src.attributes.normal;
          const uvAttr = hasUv ? src.attributes.uv : null;

          localMat.multiplyMatrices(invGroup, item.mesh.matrixWorld);
          normMat.getNormalMatrix(localMat);

          for (let k = 0; k < posAttr.count; k++) {
            vTmp.fromBufferAttribute(posAttr, k).applyMatrix4(localMat);
            const pIdx = (vOff + k) * 3;
            positions[pIdx] = vTmp.x;
            positions[pIdx + 1] = vTmp.y;
            positions[pIdx + 2] = vTmp.z;

            if (normAttr) {
              vTmp.fromBufferAttribute(normAttr, k).applyMatrix3(normMat).normalize();
              normals[pIdx] = vTmp.x;
              normals[pIdx + 1] = vTmp.y;
              normals[pIdx + 2] = vTmp.z;
            } else {
              normals[pIdx + 1] = 1;
            }
            if (uvs && uvAttr) {
              const uIdx = (vOff + k) * 2;
              uvs[uIdx] = uvAttr.getX(k);
              uvs[uIdx + 1] = uvAttr.getY(k);
            }
          }
          vOff += posAttr.count;
          if (item.tempNonIdx) src.dispose();
          toRemove.push(item.mesh);
        }

        const mergedGeo = new THREE.BufferGeometry();
        mergedGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        mergedGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
        if (uvs) mergedGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        mergedGeo.computeBoundingSphere();

        const batched = new THREE.Mesh(mergedGeo, bucket.mat);
        batched.castShadow = bucket.cast;
        batched.receiveShadow = bucket.recv;
        batched.updateMatrix();
        batched.matrixAutoUpdate = false;
        group.add(batched);
        mergedCount += prepared.length;
      });

      for (let i = 0; i < toRemove.length; i++) {
        const m = toRemove[i];
        if (m.parent) m.parent.remove(m);
        if (m.geometry && !m.geometry._ktrShared) m.geometry.dispose();
      }
      group.updateMatrix();
      group.matrixAutoUpdate = false;
      return mergedCount;
    },

    // 2. Freeze Static World Matrices (Skips dynamic/animated entities -> 0 wasted per-frame matrix math!)
    freezeStaticMatrices(root, dynamicObjects = []) {
      if (!root) return 0;
      const skip = new Set();
      for (let i = 0; i < dynamicObjects.length; i++) {
        const d = dynamicObjects[i];
        if (!d) continue;
        let anc = d;
        while (anc) { skip.add(anc); anc = anc.parent; }
        if (d.traverse) d.traverse((ch) => skip.add(ch));
      }
      let frozen = 0;
      root.traverse((obj) => {
        if (obj === root || skip.has(obj) || (obj.userData && obj.userData.dynamic)) return;
        obj.updateMatrix();
        obj.matrixAutoUpdate = false;
        frozen++;
      });
      return frozen;
    },

    // 3. Mobile Matte PBR -> Fast Lambert Converter (Cuts fragment shader load ~50% while keeping glossy cars/glass PBR!)
    optimizeMaterialsForMobile(root) {
      if (!root || !K.IS_MOBILE) return 0;
      if (!this._lambertMap) this._lambertMap = new WeakMap();
      let swapped = 0;
      root.traverse((obj) => {
        if (!obj.isMesh || !obj.material || Array.isArray(obj.material)) return;
        const m = obj.material;
        if (!m.isMeshStandardMaterial) return;
        // Preserve full PBR roughness, bump, normal & reflective glass/road/building materials on mobile!
        if (m.roughnessMap || m.bumpMap || m.normalMap || (m.envMapIntensity && m.envMapIntensity > 0.75)) return;
        if ((m.roughness !== undefined ? m.roughness : 0.5) < 0.70 || (m.metalness || 0) > 0.18) return;
        let lam = this._lambertMap.get(m);
        if (!lam) {
          lam = new THREE.MeshLambertMaterial({
            color: m.color ? m.color.clone() : 0xFFFFFF,
            map: m.map || null,
            transparent: !!m.transparent,
            opacity: m.opacity !== undefined ? m.opacity : 1,
            side: m.side !== undefined ? m.side : THREE.FrontSide,
            emissive: m.emissive ? m.emissive.clone() : 0x000000,
            emissiveIntensity: m.emissiveIntensity !== undefined ? m.emissiveIntensity : 1,
            depthWrite: m.depthWrite !== undefined ? m.depthWrite : true,
            polygonOffset: !!m.polygonOffset,
            polygonOffsetFactor: m.polygonOffsetFactor || 0,
            polygonOffsetUnits: m.polygonOffsetUnits || 0
          });
          lam._ktrShared = true;
          this._lambertMap.set(m, lam);
        }
        obj.material = lam;
        swapped++;
      });
      return swapped;
    },

    // Zero-Removal GPU Shadow Optimizer: disables shadow-map casting ONLY on tiny sub-meshes
    // (limbs, hands, rims, small props < 0.55m radius) while keeping 100% of objects & major shadows intact!
    optimizeSceneShadows(root) {
      if (!root) return 0;
      let pruned = 0;
      root.traverse((obj) => {
        if (!obj.isMesh || !obj.castShadow) return;
        const g = obj.geometry;
        if (!g) return;
        if (!g.boundingSphere) g.computeBoundingSphere();
        if (g.boundingSphere && g.boundingSphere.radius < 0.55) {
          obj.castShadow = false;
          pruned++;
        }
      });
      return pruned;
    },

    withinLOD(x, z, refPos, scale = 1.0) {
      const lim = this.getProfile().lodDist * scale;
      const dx = x - refPos.x, dz = z - refPos.z;
      return (dx * dx + dz * dz) <= lim * lim;
    },

    getGeo(key, factoryFn) {
      if (!this.geoCache[key]) {
        const g = factoryFn();
        if (g) g._ktrShared = true;
        this.geoCache[key] = g;
      }
      return this.geoCache[key];
    },

    getMat(key, factoryFn) {
      if (!this.matCache[key]) {
        const m = factoryFn();
        if (m) m._ktrShared = true;
        this.matCache[key] = m;
      }
      return this.matCache[key];
    },

    // Safe GPU memory cleanup for dynamic meshes/sprites/groups (skips shared cached geo/mat/textures!)
    disposeObject(obj) {
      if (!obj) return;
      if (obj.parent) obj.parent.remove(obj);
      const freeMat = (m) => {
        if (!m || m._ktrShared) return;
        if (m.map && !m.map._ktrShared && typeof m.map.dispose === 'function') m.map.dispose();
        if (typeof m.dispose === 'function') m.dispose();
      };
      if (typeof obj.traverse === 'function') {
        obj.traverse((ch) => {
          if (ch.geometry && !ch.geometry._ktrShared && typeof ch.geometry.dispose === 'function') {
            ch.geometry.dispose();
          }
          if (ch.material) {
            if (Array.isArray(ch.material)) ch.material.forEach(freeMat);
            else freeMat(ch.material);
          }
        });
      }
    },

    syncUI() {
      const p = this.getProfile();
      const lbl = document.getElementById('perf-label');
      if (lbl) lbl.textContent = p.label;
      const btn = document.getElementById('btn-perf-toggle');
      if (btn) btn.classList.toggle('active', this.mode === 'cool');
      const mBtn = document.getElementById('m-btn-perf');
      if (mBtn) mBtn.innerHTML = `<i class="bi bi-thermometer-snow text-info"></i>${p.label}`;
      ['cool', 'balanced', 'ultra'].forEach((id) => {
        const pb = document.getElementById(`phone-perf-${id}`);
        if (pb) pb.className = `btn btn-sm flex-fill py-1 ${this.mode === id ? 'btn-sandstone' : 'btn-subtle'}`;
      });
    }
  };

  K.Perf = Perf;
})(window.KALUPUR);
