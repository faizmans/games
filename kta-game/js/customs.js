window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const PAINTS = [
    { id: 'zyrac_orange', name: 'ZYRAC Blaze Orange', hex: 0xE85D04, css: '#E85D04' },
    { id: 'dubai_gold',   name: '24K Dubai Gold',     hex: 0xE29B47, css: '#E29B47' },
    { id: 'obsidian',     name: 'Stealth Obsidian',   hex: 0x16181F, css: '#27272A' },
    { id: 'royal_em',     name: 'Emerald Royal',      hex: 0x059669, css: '#10B981' },
    { id: 'cyber_cyan',   name: 'Electric Cyan',      hex: 0x0284C7, css: '#38BDF8' },
    { id: 'corsa_red',    name: 'Crimson Corsa',      hex: 0xDC2626, css: '#EF4444' },
    { id: 'pearl_white',  name: 'Arctic Pearl',       hex: 0xF1F5F9, css: '#F8FAFC' },
    { id: 'hyper_violet', name: 'Hyper Violet',       hex: 0x7C3AED, css: '#A855F7' }
  ];

  const FINISHES = [
    { id: 'gloss',  name: 'Gloss',  roughness: 0.16, metalness: 0.58 },
    { id: 'matte',  name: 'Matte',  roughness: 0.72, metalness: 0.12 },
    { id: 'chrome', name: 'Chrome', roughness: 0.06, metalness: 0.96 }
  ];

  const NEONS = [
    { id: 'off',     name: 'OFF',     hex: null,     css: '#334155' },
    { id: 'orange',  name: 'Orange',  hex: 0xE85D04, css: '#E85D04' },
    { id: 'cyan',    name: 'Cyan',    hex: 0x38BDF8, css: '#38BDF8' },
    { id: 'emerald', name: 'Emerald', hex: 0x22C55E, css: '#22C55E' },
    { id: 'pink',    name: 'Pink',    hex: 0xEC4899, css: '#EC4899' },
    { id: 'gold',    name: 'Gold',    hex: 0xFACC15, css: '#FACC15' },
    { id: 'rainbow', name: 'Rainbow', hex: 0xFF7B29, css: 'linear-gradient(90deg,#EF4444,#FACC15,#22C55E,#38BDF8,#A855F7)' }
  ];

  const HORNS = [
    { id: 'standard',  name: 'Standard Street Horn',    cost: 0 },
    { id: 'dhoom',     name: 'Kalupur Musical Rixa',    cost: 120 },
    { id: 'cucaracha', name: 'Classic Lowrider Melody', cost: 160 },
    { id: 'dubai_air', name: 'Dubai V12 Air-Horn',      cost: 200 }
  ];

  const AMD_FARE_SPOTS = [
    { name: 'Kalupur Tower Chowk',         x: -14,  z: -54 },
    { name: 'Sameer Trading Co.',          x: -46,  z: -77 },
    { name: 'FM / MF Hospital',            x: -4,   z: -49 },
    { name: 'ZYRAC Software Studio HQ',    x: 31,   z: -36 },
    { name: 'Manek Chowk Night Plaza',     x: -44,  z: 176 },
    { name: 'Shree Swaminarayan Mandir',   x: -142, z: -58 },
    { name: 'Ahmedabad Junction Station',  x: 184,  z: 52  },
    { name: 'Tankshal City Market',        x: -106, z: 74  },
    { name: 'Sabarmati Riverfront East',   x: -244, z: 22  },
    { name: 'Panchkuva Darwaza',           x: 54,   z: 124 },
    { name: 'Kankaria Lakefront',          x: 170,  z: 312 }
  ];

  const DXB_FARE_SPOTS = [
    { name: 'Burj Khalifa Fountain Plaza', x: 52,   z: 4   },
    { name: 'Dubai Mall Main Entrance',    x: 136,  z: 18  },
    { name: 'Museum of the Future (SZR)',  x: -12,  z: -128},
    { name: 'Dubai Healthcare Hospital',   x: 186,  z: -69 },
    { name: 'Deira Gold Souk & Karak',     x: 234,  z: -40 },
    { name: 'Dubai Marina Yacht Pier',     x: -105, z: 175 },
    { name: 'DXB Airport Terminal 3',      x: 265,  z: -244},
    { name: 'Dubai Frame Zabeel Gate',     x: 125,  z: -333},
    { name: 'Palm Jumeirah Crescent',      x: -368, z: -10 }
  ];

  const AMD_PAX_LINES = [
    (d) => `Bhai ${d} chalo jaldi, time kam che!`,
    (d) => `Meter down karo boss! Seedha ${d} — fast chalao tip dunga!`,
    (d) => `Arey bhai ${d} pahuncha do, mast drift maro rixa mein!`,
    (d) => `${d} urgent jaana hai bhai, full throttle!`
  ];

  const DXB_PAX_LINES = [
    (d) => `Habibi, take me to ${d} — full speed for extra AED tip!`,
    (d) => `VIP transfer to ${d} please! Love this custom ride!`,
    (d) => `Quick ride to ${d}, yalla! Beat the timer for big bonus!`
  ];

  function createCustomPlateTexture(text, isDubai) {
    return K.Textures.makeCanvasTexture(256, 64, (ctx, W, H) => {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#09090B';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W - 6, H - 6);
      if (isDubai) {
        ctx.fillStyle = '#E11D48';
        ctx.fillRect(10, 10, 56, H - 20);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 18px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('DUBAI', 38, H / 2);
      } else {
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(8, 8, 34, H - 16);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('IND', 25, H / 2 + 4);
      }
      ctx.fillStyle = '#09090B';
      ctx.font = '800 28px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(text || 'GJ-01 FAIZ').toUpperCase().slice(0, 12), isDubai ? 156 : 144, H / 2 + 1);
    });
  }

  function createTaxiSignTexture(isDubai) {
    return K.Textures.makeCanvasTexture(256, 64, (ctx, W, H) => {
      ctx.fillStyle = isDubai ? '#111113' : '#FACC15';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = isDubai ? '#E29B47' : '#111113';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W - 6, H - 6);
      ctx.fillStyle = isDubai ? '#FACC15' : '#111113';
      ctx.font = '800 28px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(isDubai ? 'VIP CHAUFFEUR' : 'FOR HIRE · METER', W / 2, H / 2 + 1);
    }, isDubai ? 'ktr_taxi_sign_dxb' : 'ktr_taxi_sign_amd');
  }

  const Customs = {
    modal: null,
    activeTab: 'mod', // 'mod' | 'meter'
    unlockedHorns: { standard: true },
    unlockedHydraulics: false,
    plateText: 'GJ-01 FAIZ',
    selectedFinish: 'gloss',

    // "METER DOWN!" Live Passenger Fare Side-Hustle State
    meterActive: false,
    meterVehicle: null,
    taxiSignMesh: null,
    phase: 'idle', // 'idle' | 'pickup' | 'dropoff'
    paxRig: null,
    paxSpeech: null,
    beaconGroup: null,
    pickupSpot: null,
    dropSpot: null,
    fareBase: 0,
    fareTimer: 0,
    fareMaxTime: 45,
    driftTip: 0,
    streak: 0,
    totalRides: 0,
    totalEarnings: 0,
    bounceCd: 0,
    rainbowHue: 0,

    initProfile(profile) {
      if (profile && profile.ktrCustoms) {
        const d = profile.ktrCustoms;
        if (d.unlockedHorns && typeof d.unlockedHorns === 'object') this.unlockedHorns = { standard: true, ...d.unlockedHorns };
        if (typeof d.unlockedHydraulics === 'boolean') this.unlockedHydraulics = d.unlockedHydraulics;
        if (typeof d.plateText === 'string' && d.plateText.trim()) this.plateText = d.plateText.trim().slice(0, 12);
        if (typeof d.totalRides === 'number') this.totalRides = d.totalRides;
        if (typeof d.totalEarnings === 'number') this.totalEarnings = d.totalEarnings;
      }
    },

    exportSaveData() {
      return {
        unlockedHorns: { ...this.unlockedHorns },
        unlockedHydraulics: this.unlockedHydraulics,
        plateText: this.plateText,
        totalRides: this.totalRides,
        totalEarnings: this.totalEarnings
      };
    },

    getTargetVehicle() {
      if (K.Player && K.Player.currentVehicle && !K.Player.currentVehicle.isTrain && !K.Player.currentVehicle.isHelicopter) {
        return K.Player.currentVehicle;
      }
      if (K.Player && K.Player.findNearestVehicle) {
        const near = K.Player.findNearestVehicle(12);
        if (near && !near.isTrain && !near.isHelicopter) return near;
      }
      const list = (K.Player && K.Player.getActiveCityVehicles) ? K.Player.getActiveCityVehicles() : (K.Player ? K.Player.vehicles : []);
      return list.find((v) => !v.isTrain && !v.isHelicopter && !v.isWatercraft) || null;
    },

    // =========================================================================
    // 1. LIVE 3D CAR CUSTOMIZER (PAINT, FINISH, NEON, HYDRAULICS, PLATE, HORN!)
    // =========================================================================
    applyPaint(paintId, finishId, explicitVeh = null, silent = false) {
      const v = explicitVeh || this.getTargetVehicle();
      if (!v || !v.mesh) { if (!silent && K.UI) K.UI.showToast('Hop inside or stand near a vehicle to customize it!'); return; }
      const paint = PAINTS.find((p) => p.id === paintId) || PAINTS[0];
      const fin = FINISHES.find((f) => f.id === (finishId || this.selectedFinish)) || FINISHES[0];
      this.selectedFinish = fin.id;

      const skipHexes = new Set([0x101216, 0x111216, 0x05070B, 0x09090B, 0x0F172A, 0x111827, 0xCBD5E1, 0xFEF9C3, 0xFF2222, 0x7F1D1D, 0xFFFFFF, 0xF8FAFC]);
      const origHex = typeof v.color === 'number' ? v.color : null;
      let painted = 0;

      // Clone shared body materials once per vehicle so customizing 1 car never repaints traffic!
      v.mesh.traverse((ch) => {
        if (!ch.isMesh || !ch.material || Array.isArray(ch.material)) return;
        if (ch.userData && ch.userData._ktrCustomProp) return;
        const m = ch.material;
        if (!m.isMeshStandardMaterial || m.transparent || m.map) return;
        const hx = m.color ? m.color.getHex() : 0;
        const isBody = (origHex !== null && hx === origHex) || (ch.userData && ch.userData._ktrPaintable) || (!skipHexes.has(hx) && m.roughness < 0.72);
        if (isBody) {
          if (!ch.userData._ktrClonedMat) {
            ch.material = m.clone();
            ch.userData._ktrClonedMat = true;
            ch.userData._ktrPaintable = true;
          }
          ch.material.color.setHex(paint.hex);
          ch.material.roughness = fin.roughness;
          ch.material.metalness = fin.metalness;
          ch.material.needsUpdate = true;
          painted++;
        }
      });

      if (painted === 0) {
        // Fallback: paint largest non-transparent standard mesh
        let biggest = null, maxV = 0;
        v.mesh.traverse((ch) => {
          if (ch.isMesh && ch.material && ch.material.isMeshStandardMaterial && !ch.material.transparent && ch.geometry && ch.geometry.parameters) {
            const pr = ch.geometry.parameters;
            const vol = (pr.width || 1) * (pr.height || 1) * (pr.depth || 1);
            if (vol > maxV) { maxV = vol; biggest = ch; }
          }
        });
        if (biggest) {
          biggest.material = biggest.material.clone();
          biggest.userData._ktrPaintable = true;
          biggest.material.color.setHex(paint.hex);
          biggest.material.roughness = fin.roughness;
          biggest.material.metalness = fin.metalness;
        }
      }

      v.color = paint.hex;
      v._paintId = paint.id;
      v._finishId = fin.id;
      if (!silent) {
        if (K.AudioFX) K.AudioFX.cash();
        if (K.UI) K.UI.showToast(`Painted ${v.label}: ${paint.name} (${fin.name})!`);
        this.renderModal();
      }
    },

    applyNeon(neonId) {
      const v = this.getTargetVehicle();
      if (!v || !v.mesh) { K.UI.showToast('Hop inside or stand near a vehicle to install Neon!'); return; }
      const nSpec = NEONS.find((n) => n.id === neonId) || NEONS[0];
      if (v._neonMesh) {
        if (v._neonMesh.parent) v._neonMesh.parent.remove(v._neonMesh);
        if (K.Perf) K.Perf.disposeObject(v._neonMesh);
        v._neonMesh = null;
      }
      v._neonId = nSpec.id;
      if (nSpec.id === 'off') {
        if (K.UI) K.UI.showToast(`Neon Underglow turned OFF on ${v.label}`);
        this.renderModal();
        return;
      }
      const isBike = v.type === 'Scooter' || v.type === 'Superbike';
      const isRixa = v.type === 'Auto-Rickshaw' || v.type === 'KTR Turbo Rixa';
      const w = isBike ? 1.1 : isRixa ? 1.85 : 2.35;
      const d = isBike ? 2.2 : isRixa ? 3.1 : 4.55;
      const mat = new THREE.MeshBasicMaterial({
        color: nSpec.hex,
        transparent: true,
        opacity: 0.44,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, 0.145, 0);
      mesh.userData._ktrCustomProp = true;
      v.mesh.add(mesh);
      v._neonMesh = mesh;
      if (K.AudioFX) K.AudioFX.cash();
      if (K.UI) K.UI.showToast(`Installed ${nSpec.name} Neon Underglow on ${v.label}!`);
      this.renderModal();
    },

    installHydraulics() {
      const v = this.getTargetVehicle();
      if (!v) { K.UI.showToast('Hop inside or stand near a car/rixa first!'); return; }
      const cost = this.unlockedHydraulics ? 0 : 250;
      const godFree = !!(K.Cheats && K.Cheats.godMode);
      if (!godFree && cost > 0 && K.Player.cash < cost) {
        K.UI.showToast(`Need ₹${cost} to unlock Bouncing Hydraulics Kit!`);
        return;
      }
      if (!godFree && cost > 0) K.Player.cash -= cost;
      this.unlockedHydraulics = true;
      v._hasHydraulics = true;
      if (K.UI) K.UI.saveGame();
      this.triggerHydraulicBounce(v);
      this.syncDrivingBounceBtn();
      this.renderModal();
    },

    triggerHydraulicBounce(targetVeh) {
      const v = targetVeh || (K.Player && K.Player.currentVehicle);
      if (!v || v.isTrain || v.isHelicopter || v.isWatercraft) return false;
      if (!v._hasHydraulics && !this.unlockedHydraulics) {
        if (K.UI) K.UI.showToast('Install Bouncing Hydraulics in Customs Garage first!');
        return false;
      }
      if (this.bounceCd > 0) return false;
      this.bounceCd = 0.55;
      v._hasHydraulics = true;
      v.vy = Math.max(v.vy || 0, 5.2);
      v.suspVel = 9.0;
      v.pitchVel = -5.4; // Classic lowrider front-end nose pop!
      if (K.Physics) {
        K.Physics.triggerShake(0.24);
        K.Physics.spawnDust(v.position.x, (v.position.y || 0) + 0.2, v.position.z, 0x38BDF8);
      }
      if (K.AudioFX && K.AudioFX.hydraulicBounce) K.AudioFX.hydraulicBounce();
      if (K.UI && K.UI.haptic) K.UI.haptic(20);
      return true;
    },

    applyCustomPlate(rawText, explicitVeh = null, silent = false) {
      const v = explicitVeh || this.getTargetVehicle();
      if (!v || !v.mesh) { if (!silent && K.UI) K.UI.showToast('Hop inside or stand near a vehicle to mount your plate!'); return; }
      const clean = String(rawText || '').trim().toUpperCase().slice(0, 12) || (K.World && K.World.isDubai() ? 'DXB 1 FAIZ' : 'GJ-01 FAIZ');
      this.plateText = clean;
      if (v._plateMesh) {
        if (v._plateMesh.parent) v._plateMesh.parent.remove(v._plateMesh);
        if (K.Perf) K.Perf.disposeObject(v._plateMesh);
        v._plateMesh = null;
      }
      const isDxb = !!(K.World && K.World.isDubai());
      const tex = createCustomPlateTexture(clean, isDxb);
      const isRixa = v.type === 'Auto-Rickshaw' || v.type === 'KTR Turbo Rixa';
      const isBike = v.type === 'Scooter' || v.type === 'Superbike';
      const zRear = isBike ? -1.05 : isRixa ? -1.46 : -2.26;
      const yPos = isBike ? 0.52 : isRixa ? 0.54 : 0.56;
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(isBike ? 0.34 : 0.62, isBike ? 0.11 : 0.17, 0.04),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      plate.position.set(0, yPos, zRear);
      plate.rotation.y = Math.PI;
      plate.userData._ktrCustomProp = true;
      v.mesh.add(plate);
      v._plateMesh = plate;
      v._plateText = clean;
      if (!silent) {
        if (K.AudioFX) K.AudioFX.cash();
        if (K.UI) {
          K.UI.saveGame();
          K.UI.showToast(`Mounted Custom Plate [${clean}] on ${v.label}!`);
        }
        this.renderModal();
      }
    },

    selectHorn(hornId) {
      const h = HORNS.find((x) => x.id === hornId);
      if (!h) return;
      const v = this.getTargetVehicle();
      if (!this.unlockedHorns[h.id]) {
        const godFree = !!(K.Cheats && K.Cheats.godMode);
        if (!godFree && K.Player.cash < h.cost) {
          K.UI.showToast(`Need ₹${h.cost} to unlock ${h.name}!`);
          return;
        }
        if (!godFree) K.Player.cash -= h.cost;
        this.unlockedHorns[h.id] = true;
      }
      if (v) v._customHorn = h.id;
      this.activeHornId = h.id;
      if (K.AudioFX) K.AudioFX.horn(v ? v.type : 'Auto-Rickshaw', h.id);
      if (K.UI) {
        K.UI.saveGame();
        K.UI.showToast(`Equipped Horn: ${h.name}! Press [H] / HORN while driving!`);
      }
      this.renderModal();
    },

    syncDrivingBounceBtn() {
      const b = document.getElementById('t-bounce');
      const v = K.Player && K.Player.currentVehicle;
      const show = !!(v && !v.isTrain && !v.isHelicopter && !v.isWatercraft && (v._hasHydraulics || this.unlockedHydraulics));
      if (b) b.classList.toggle('d-none', !show);
    },

    // =========================================================================
    // 2. "METER DOWN!" LIVE CRAZY RIXA (AHMEDABAD) & DUBAI VIP CHAUFFEUR MODE!
    // =========================================================================
    clearMeterVisuals() {
      if (this.taxiSignMesh) {
        if (this.taxiSignMesh.parent) this.taxiSignMesh.parent.remove(this.taxiSignMesh);
        if (K.Perf) K.Perf.disposeObject(this.taxiSignMesh);
        this.taxiSignMesh = null;
      }
      if (this.paxRig) {
        if (this.paxRig.root && this.paxRig.root.parent) this.paxRig.root.parent.remove(this.paxRig.root);
        if (K.Perf) K.Perf.disposeObject(this.paxRig.root);
        this.paxRig = null;
        this.paxSpeech = null;
      }
      if (this.beaconGroup) {
        if (this.beaconGroup.parent) this.beaconGroup.parent.remove(this.beaconGroup);
        if (K.Perf) K.Perf.disposeObject(this.beaconGroup);
        this.beaconGroup = null;
      }
    },

    spawnBeaconAt(x, z, colorHex) {
      if (this.beaconGroup) {
        if (this.beaconGroup.parent) this.beaconGroup.parent.remove(this.beaconGroup);
        if (K.Perf) K.Perf.disposeObject(this.beaconGroup);
      }
      const root = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : K.Player.scene;
      const g = new THREE.Group();
      const gy = K.Riverfront ? K.Riverfront.getGroundInfo(x, z, 1.0).y : 0.125;
      g.position.set(x, gy, z);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.0, 2.75, 28),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08;
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 2.2, 16, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      col.position.y = 8.0;
      g.add(ring, col);
      root.add(g);
      this.beaconGroup = g;
    },

    attachTaxiSign(v) {
      if (!v || !v.mesh) return;
      if (this.taxiSignMesh) {
        if (this.taxiSignMesh.parent) this.taxiSignMesh.parent.remove(this.taxiSignMesh);
        if (K.Perf) K.Perf.disposeObject(this.taxiSignMesh);
      }
      const isDxb = !!(K.World && K.World.isDubai());
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.26, 0.24),
        new THREE.MeshBasicMaterial({ map: createTaxiSignTexture(isDxb) })
      );
      const topY = (v.type === 'Auto-Rickshaw' || v.type === 'KTR Turbo Rixa') ? 2.28 : (v.type === 'F1 Car' ? 1.34 : 1.72);
      sign.position.set(0, topY, 0.12);
      sign.userData._ktrCustomProp = true;
      v.mesh.add(sign);
      this.taxiSignMesh = sign;
    },

    spawnNextPassenger() {
      const inDxb = !!(K.World && K.World.isDubai());
      const spots = inDxb ? DXB_FARE_SPOTS : AMD_FARE_SPOTS;
      const pPos = K.Player.position;

      // Pick a pickup spot 40m..180m away so it's fun to drive to!
      let cands = spots.filter((s) => {
        const d = Math.hypot(s.x - pPos.x, s.z - pPos.z);
        return d > 30 && d < 240;
      });
      if (cands.length === 0) cands = spots;
      const pickup = cands[Math.floor(Math.random() * cands.length)];

      // Pick a destination at least 75m away from pickup!
      let dCands = spots.filter((s) => s.name !== pickup.name && Math.hypot(s.x - pickup.x, s.z - pickup.z) > 70);
      if (dCands.length === 0) dCands = spots.filter((s) => s.name !== pickup.name);
      const drop = dCands[Math.floor(Math.random() * dCands.length)];

      this.pickupSpot = pickup;
      this.dropSpot = drop;
      this.phase = 'pickup';
      const dist = Math.hypot(drop.x - pickup.x, drop.z - pickup.z);
      this.fareBase = Math.round((inDxb ? 240 : 160) + dist * (inDxb ? 1.15 : 0.85));
      this.fareMaxTime = Math.max(32, Math.min(75, Math.round(dist / 6.2 + 18)));
      this.fareTimer = this.fareMaxTime;
      this.driftTip = 0;

      // Spawn waving 3D passenger at pickup spot!
      const root = (K.World && K.World.getActiveRoot) ? K.World.getActiveRoot() : K.Player.scene;
      if (this.paxRig && this.paxRig.root) {
        if (this.paxRig.root.parent) this.paxRig.root.parent.remove(this.paxRig.root);
        if (K.Perf) K.Perf.disposeObject(this.paxRig.root);
      }
      const colors = ['#E85D04', '#38BDF8', '#EC4899', '#22C55E', '#FACC15', '#A855F7'];
      const rig = K.Characters.createRealisticHumanRig({
        skin: Math.random() > 0.5 ? '#d99b66' : '#f1c27d',
        shirt: colors[Math.floor(Math.random() * colors.length)],
        pants: '#1E293B'
      });
      const gy = K.Riverfront ? K.Riverfront.getGroundInfo(pickup.x, pickup.z, 1.0).y : 0.125;
      rig.root.position.set(pickup.x, gy, pickup.z);
      const sp = K.Textures.createSpeechSprite(inDxb ? 'TAXI! VIP RIDE!' : 'OYE RIXA! RUKO BHAI!', {
        speaker: 'PASSENGER',
        bg: '#FFF7E4',
        accent: '#22C55E'
      });
      sp.scale.set(3.2, 0.88, 1);
      sp.position.set(0, 2.55, 0);
      rig.root.add(sp);
      root.add(rig.root);
      this.paxRig = rig;
      this.paxSpeech = sp;

      this.spawnBeaconAt(pickup.x, pickup.z, 0x22C55E);
      if (K.Map) K.Map.setWaypoint(`Pickup · ${pickup.name}`, pickup.x, pickup.z);
      if (K.UI) K.UI.showToast(`METER DOWN! Pick up passenger waving at ${pickup.name} (Est. ₹${this.fareBase})!`);
      this.syncMeterHUD();
    },

    startMeterMode() {
      const v = K.Player && K.Player.currentVehicle;
      if (!v || v.isTrain || v.isHelicopter || v.isWatercraft) {
        if (K.UI) K.UI.showToast('Hop inside any Auto-Rickshaw, Car, Supercar or F1 Car to go FOR HIRE!');
        return false;
      }
      if (K.Missions && K.Missions.activeMission) {
        if (K.UI) K.UI.showToast('Finish or cancel your active Story Mission before starting Meter Down!');
        return false;
      }
      this.meterActive = true;
      this.meterVehicle = v;
      this.streak = 0;
      this.attachTaxiSign(v);
      this.spawnNextPassenger();
      if (K.AudioFX) K.AudioFX.horn(v.type, v._customHorn || this.activeHornId);
      if (this.modal) { try { this.modal.hide(); } catch (_) {} }
      this.renderModal();
      return true;
    },

    stopMeterMode(silent = false) {
      if (!this.meterActive) return;
      this.meterActive = false;
      this.phase = 'idle';
      this.meterVehicle = null;
      this.clearMeterVisuals();
      if (K.Map && K.Map.activeWaypoint && (K.Map.activeWaypoint.name.startsWith('Pickup ·') || K.Map.activeWaypoint.name.startsWith('Drop-Off ·'))) {
        K.Map.clearWaypoint();
      }
      this.syncMeterHUD();
      if (!silent && K.UI) K.UI.showToast('FOR HIRE sign turned OFF. Meter Down mode ended.');
      this.renderModal();
    },

    resetForCitySwitch() {
      if (this.modal) { try { this.modal.hide(); } catch (_) {} }
      this.stopMeterMode(true);
    },

    syncMeterHUD() {
      const pill = document.getElementById('meter-hud-pill');
      if (!pill) return;
      pill.classList.toggle('d-none', !this.meterActive);
      if (!this.meterActive) return;
      const stEl = document.getElementById('meter-hud-stage');
      const tmEl = document.getElementById('meter-hud-timer');
      const fareEl = document.getElementById('meter-hud-fare');
      const mult = Math.min(2.5, 1.0 + this.streak * 0.25);
      if (stEl) {
        stEl.textContent = this.phase === 'pickup'
          ? `PICKUP: ${this.pickupSpot ? this.pickupSpot.name : '...'}`
          : `DROP: ${this.dropSpot ? this.dropSpot.name : '...'}`;
      }
      if (tmEl) {
        const s = Math.max(0, Math.ceil(this.fareTimer));
        tmEl.textContent = this.phase === 'dropoff' ? `${s}s` : 'WAIT';
        tmEl.className = `font-mono fw-bold ${this.phase === 'dropoff' && s <= 10 ? 'text-danger' : 'text-warning'}`;
      }
      if (fareEl) {
        const est = Math.round((this.fareBase + this.driftTip) * mult);
        fareEl.textContent = `₹${est}${this.streak > 0 ? ` · ${mult.toFixed(2)}×` : ''}`;
      }
    },

    openModal(tab) {
      if (tab) this.activeTab = tab;
      this.renderModal();
      const el = document.getElementById('customsModal');
      if (el && typeof bootstrap !== 'undefined') {
        if (!this.modal) this.modal = new bootstrap.Modal(el);
        this.modal.show();
      }
    },

    renderModal() {
      const v = this.getTargetVehicle();
      const vehLbl = document.getElementById('customs-veh-label');
      const cashEl = document.getElementById('customs-cash-label');
      if (vehLbl) vehLbl.textContent = v ? `${v.label} (${v.type})` : 'Walk near or board a Vehicle';
      if (cashEl) cashEl.textContent = `₹${K.Player.cash}`;

      ['mod', 'meter'].forEach((tb) => {
        const b = document.getElementById(`customs-tab-${tb}`);
        const p = document.getElementById(`customs-pane-${tb}`);
        if (b) b.classList.toggle('active', this.activeTab === tb);
        if (p) p.classList.toggle('d-none', this.activeTab !== tb);
      });

      // Paints Grid
      const paintBox = document.getElementById('customs-paint-grid');
      if (paintBox) {
        paintBox.innerHTML = '';
        PAINTS.forEach((pt) => {
          const active = v && v._paintId === pt.id;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn btn-sm py-1 px-2 d-flex align-items-center gap-1 ${active ? 'btn-sandstone' : 'btn-subtle'}`;
          btn.style.fontSize = '0.64rem';
          btn.innerHTML = `<span style="width:12px;height:12px;border-radius:50%;background:${pt.css};border:1px solid rgba(255,255,255,0.4);flex-shrink:0;"></span><span class="text-truncate">${pt.name.split(' ')[0]}</span>`;
          btn.addEventListener('click', () => this.applyPaint(pt.id, this.selectedFinish));
          paintBox.appendChild(btn);
        });
      }

      // Finishes Row
      const finBox = document.getElementById('customs-finish-row');
      if (finBox) {
        finBox.innerHTML = '';
        FINISHES.forEach((f) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn btn-sm flex-fill font-mono py-1 ${this.selectedFinish === f.id ? 'btn-sandstone' : 'btn-subtle'}`;
          btn.style.fontSize = '0.64rem';
          btn.textContent = f.name;
          btn.addEventListener('click', () => {
            this.selectedFinish = f.id;
            if (v) this.applyPaint(v._paintId || 'zyrac_orange', f.id);
            else this.renderModal();
          });
          finBox.appendChild(btn);
        });
      }

      // Neon Grid
      const neonBox = document.getElementById('customs-neon-grid');
      if (neonBox) {
        neonBox.innerHTML = '';
        NEONS.forEach((n) => {
          const active = (v && (v._neonId || 'off') === n.id);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn btn-sm py-1 px-2 font-mono ${active ? 'btn-sandstone' : 'btn-subtle'}`;
          btn.style.fontSize = '0.62rem';
          btn.innerHTML = `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${n.css};margin-right:4px;vertical-align:middle;"></span>${n.name}`;
          btn.addEventListener('click', () => this.applyNeon(n.id));
          neonBox.appendChild(btn);
        });
      }

      // Horns Grid
      const hornBox = document.getElementById('customs-horn-grid');
      if (hornBox) {
        hornBox.innerHTML = '';
        HORNS.forEach((h) => {
          const owned = !!this.unlockedHorns[h.id];
          const eq = (v && (v._customHorn || 'standard') === h.id) || (!v && this.activeHornId === h.id);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn btn-sm py-1 px-2 d-flex justify-content-between align-items-center ${eq ? 'btn-sandstone' : 'btn-subtle'}`;
          btn.style.fontSize = '0.64rem';
          btn.innerHTML = `<span>${h.name}</span><span class="font-mono">${owned ? (eq ? 'ON' : 'USE') : `₹${h.cost}`}</span>`;
          btn.addEventListener('click', () => this.selectHorn(h.id));
          hornBox.appendChild(btn);
        });
      }

      // Hydraulics & Plate Input
      const hydBtn = document.getElementById('customs-hyd-btn');
      if (hydBtn) {
        hydBtn.textContent = this.unlockedHydraulics
          ? 'Test Bouncing Hydraulics Hop! (Unlocked)'
          : 'Install Bouncing Hydraulics Kit (₹250)';
      }
      const plInp = document.getElementById('customs-plate-input');
      if (plInp && !plInp.value) plInp.value = this.plateText;

      // Meter Down Stats & Toggle Button
      const mStats = document.getElementById('customs-meter-stats');
      if (mStats) mStats.textContent = `Rides Completed: ${this.totalRides} · Total Earned: ₹${this.totalEarnings.toLocaleString('en-IN')} · Streak: ${this.streak}`;
      const mBtn = document.getElementById('customs-meter-toggle');
      if (mBtn) {
        mBtn.className = `btn btn-sm w-100 fw-bold py-2 ${this.meterActive ? 'btn-danger' : 'btn-success'}`;
        mBtn.innerHTML = this.meterActive
          ? '<i class="bi bi-stop-circle me-1"></i>Stop Meter Down (Turn OFF For Hire)'
          : '<i class="bi bi-taxi-front-fill me-1"></i>START METER DOWN! (Go FOR HIRE Now)';
      }
    },

    update(dt, t) {
      if (this.bounceCd > 0) this.bounceCd = Math.max(0, this.bounceCd - dt);

      // Animate Rainbow Neon Underglow across any customized player vehicles!
      const vehs = (K.Player && K.Player.vehicles) ? K.Player.vehicles : [];
      this.rainbowHue = (this.rainbowHue + dt * 0.28) % 1;
      for (let i = 0; i < vehs.length; i++) {
        const v = vehs[i];
        if (v._neonId === 'rainbow' && v._neonMesh && v._neonMesh.material) {
          v._neonMesh.material.color.setHSL(this.rainbowHue, 0.95, 0.55);
        }
      }

      if (!this.meterActive) return;

      // If player exited their taxi vehicle or switched to a train/heli, cleanly pause/end
      if (!K.Player.currentVehicle || K.Player.currentVehicle !== this.meterVehicle) {
        if (!K.Player.currentVehicle) return; // Allow hopping out briefly, keep waiting
        this.meterVehicle = K.Player.currentVehicle;
        this.attachTaxiSign(this.meterVehicle);
      }

      const v = this.meterVehicle;
      if (this.beaconGroup) {
        this.beaconGroup.rotation.y = t * 1.8;
        this.beaconGroup.children[0].scale.setScalar(1 + Math.sin(t * 4) * 0.08);
      }

      if (this.phase === 'pickup' && this.pickupSpot) {
        // Animate waving passenger!
        if (this.paxRig) {
          this.paxRig.rightArm.shoulder.rotation.set(-2.5, 0, -0.35 + Math.sin(t * 9.5) * 0.35);
          this.paxRig.root.rotation.y = Math.atan2(v.position.x - this.pickupSpot.x, v.position.z - this.pickupSpot.z);
        }
        const dPick = Math.hypot(v.position.x - this.pickupSpot.x, v.position.z - this.pickupSpot.z);
        if (dPick < 6.8 && K.Player.speed < 12.5) {
          // Passenger boards!
          this.phase = 'dropoff';
          if (this.paxRig && this.paxRig.root) {
            if (this.paxRig.root.parent) this.paxRig.root.parent.remove(this.paxRig.root);
            if (K.Perf) K.Perf.disposeObject(this.paxRig.root);
            this.paxRig = null;
          }
          const inDxb = !!(K.World && K.World.isDubai());
          const pool = inDxb ? DXB_PAX_LINES : AMD_PAX_LINES;
          const line = pool[Math.floor(Math.random() * pool.length)](this.dropSpot.name);
          if (K.Player && K.Player.say) K.Player.say(line, 4.4);
          if (K.AudioFX) K.AudioFX.cash();
          this.spawnBeaconAt(this.dropSpot.x, this.dropSpot.z, 0xFACC15);
          if (K.Map) K.Map.setWaypoint(`Drop-Off · ${this.dropSpot.name}`, this.dropSpot.x, this.dropSpot.z);
          if (K.UI) K.UI.showToast(`PASSENGER ABOARD! Drive to ${this.dropSpot.name} within ${Math.ceil(this.fareTimer)}s!`);
          this.syncMeterHUD();
        }
      } else if (this.phase === 'dropoff' && this.dropSpot) {
        this.fareTimer = Math.max(0, this.fareTimer - dt);
        // Live Drift & High-Speed Thrill Tips!
        if (v.isDrifting) this.driftTip = Math.min(220, this.driftTip + dt * 38);
        else if (K.Player.speed > 26) this.driftTip = Math.min(220, this.driftTip + dt * 9);

        const dDrop = Math.hypot(v.position.x - this.dropSpot.x, v.position.z - this.dropSpot.z);
        if (dDrop < 8.5) {
          this.streak++;
          this.totalRides++;
          const mult = Math.min(2.5, 1.0 + (this.streak - 1) * 0.25);
          const speedBonus = this.fareTimer > 0 ? Math.round(this.fareTimer * 4.5) : 0;
          const totalPay = Math.round((this.fareBase + speedBonus + Math.round(this.driftTip)) * mult);
          this.totalEarnings += totalPay;
          K.Player.addCash(totalPay);
          if (K.AudioFX) K.AudioFX.missionComplete();
          if (K.UI) {
            K.UI.saveGame();
            if (K.UI.triggerStuntBonus) {
              K.UI.triggerStuntBonus(`FARE PAID (${mult.toFixed(2)}×)`, totalPay, `${this.dropSpot.name} · Tip +₹${Math.round(this.driftTip)}`);
            } else {
              K.UI.showToast(`Passenger Dropped! Earned +₹${totalPay} (Streak ${this.streak})!`);
            }
          }
          this.spawnNextPassenger();
        } else if (Math.floor(t * 2) !== this._lastHudTick) {
          this._lastHudTick = Math.floor(t * 2);
          this.syncMeterHUD();
        }
      }
    }
  };

  K.Customs = Customs;
})(window.KALUPUR);
