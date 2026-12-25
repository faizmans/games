window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // Exact Architectural & Physics Constants (West of Kalupur Old City)
  const RIVER_EAST_X = -282;      // East water embankment edge
  const RIVER_WEST_X = -418;      // West water embankment edge
  const UPPER_EAST_X = -266;      // East Upper -> Lower Promenade retaining wall
  const UPPER_WEST_X = -434;      // West Upper -> Lower Promenade retaining wall
  const LOWER_Y = -1.25;          // Lower Promenade elevation (0.65m above normal river)
  const RIVER_WATER_BASE = -1.90; // Normal live Sabarmati River surface elevation
  const RIVER_BED_Y = -4.60;      // Riverbed elevation

  // Atal Bridge Geometry (Centered at x = -350, z = 22, spanning x = -446 to -254)
  const ATAL_Z = 22;
  const ATAL_CX = -350;
  const ATAL_HALF_SPAN = 96;      // Total span = 192m
  const ATAL_PEAK_Y = 5.45;       // 5.45m above street / 7.35m above Sabarmati River

  // Gandhi-Riverfront Arch Road Bridge (Centered at x = -350, z = 146)
  const ROAD_BR_Z = 146;
  const ROAD_BR_HALF_SPAN = 96;
  const ROAD_BR_PEAK_Y = 4.25;
  const ROAD_BR_HALF_W = 7.6;

  // Driveable Access Ramps between Upper Promenade (y=0) and Lower Promenade (y=-1.25)
  const PROMENADE_RAMPS = [
    { side: 'east', xMin: -282, xMax: -264, zMin: -78, zMax: -62 },
    { side: 'east', xMin: -282, xMax: -264, zMin: 116, zMax: 132 },
    { side: 'west', xMin: -436, xMax: -418, zMin: -78, zMax: -62 },
    { side: 'west', xMin: -436, xMax: -418, zMin: 116, zMax: 132 }
  ];

  const LED_MODES = [
    { id: 'tiranga', name: 'Tiranga Heritage', colors: [0xFF9933, 0xFFFFFF, 0x138808] },
    { id: 'uttarayan', name: 'Uttarayan Kite Rainbow', colors: [0xF97316, 0xEC4899, 0x06B6D4, 0xFACC15, 0x8B5CF6] },
    { id: 'cyber', name: 'Sabarmati Cyber Pulse', colors: [0x38BDF8, 0xA855F7, 0x22D3EE] },
    { id: 'gold', name: 'Golden Amdavad', colors: [0xF59E0B, 0xFDE68A, 0xE29B47] },
    { id: 'zyrac', name: 'ZYRAC Tech Wave', colors: [0x38BDF8, 0x0EA5E9, 0xE29B47, 0x22D3EE] }
  ];

  const Riverfront = {
    scene: null,
    riverMesh: null,
    riverGeo: null,
    riverBaseVerts: null,
    riverMat: null,
    atalLedMeshes: [],
    ledModeIndex: 0,
    lampHalos: [],
    cruiseBoat: null,
    kites: [],
    fountainActive: false,
    fountainTimer: 0,
    fountainJets: [],
    lanterns: [],
    time: 0,

    // =====================================================================
    // ANALYTICAL BRIDGE, RAMP & TERRAIN SURFACE PHYSICS
    // =====================================================================
    getAtalHalfWidth(x) {
      const u = (x - ATAL_CX) / ATAL_HALF_SPAN;
      if (Math.abs(u) >= 1) return 5.3;
      const c = Math.cos(Math.PI * u * 0.5);
      return 5.3 + 2.25 * c * c; // 10.6m ends -> 15.1m wide central plaza!
    },

    getAtalHeightAndSlope(x) {
      const u = (x - ATAL_CX) / ATAL_HALF_SPAN;
      if (Math.abs(u) >= 1) return { y: 0, slopeX: 0 };
      const halfPiU = Math.PI * u * 0.5;
      const c = Math.cos(halfPiU), s = Math.sin(halfPiU);
      const y = ATAL_PEAK_Y * c * c;
      const slopeX = -ATAL_PEAK_Y * (Math.PI / ATAL_HALF_SPAN) * c * s;
      return { y, slopeX };
    },

    getRoadBridgeHeightAndSlope(x) {
      const u = (x - ATAL_CX) / ROAD_BR_HALF_SPAN;
      if (Math.abs(u) >= 1) return { y: 0, slopeX: 0 };
      const halfPiU = Math.PI * u * 0.5;
      const c = Math.cos(halfPiU), s = Math.sin(halfPiU);
      const y = ROAD_BR_PEAK_Y * c * c;
      const slopeX = -ROAD_BR_PEAK_Y * (Math.PI / ROAD_BR_HALF_SPAN) * c * s;
      return { y, slopeX };
    },

    isInRiverChannel(x, z) {
      return x > RIVER_WEST_X - 2 && x < RIVER_EAST_X + 2 && z > -220 && z < 260;
    },

    getBaseWaterLevelAt(x, z) {
      const flood = K.Flood ? K.Flood.waterLevel : 0;
      if (this.isInRiverChannel(x, z)) {
        return Math.max(RIVER_WATER_BASE, flood);
      }
      return flood > 0.02 ? flood : -99;
    },

    // Universal 3D Ground Elevation & Slope Query (Supports Ahmedabad Overpasses AND Dubai Peninsula!)
    getGroundInfo(x, z, currentY = 0) {
      if (K.World && K.World.isDubai() && K.Dubai) return K.Dubai.getGroundInfo(x, z, currentY);
      // 0A. ZYRAC HQ Rooftop Helipad (y = 14.48m) & Kalupur Rooftop Loft (y = 18.0m / 23.4m)
      if (K.Luxury && K.Luxury.getGroundInfo) {
        const lRes = K.Luxury.getGroundInfo('ahmedabad', x, z, currentY);
        if (lRes) return lRes;
      }
      if (K.Zyrac && K.Zyrac.getRooftopInfo) {
        const roof = K.Zyrac.getRooftopInfo(x, z, currentY);
        if (roof) return roof;
      }
      // 0B. Ahmedabad Metro Glowing Escalators & Underground Blue Line Platforms!
      if (K.Metro && K.Metro.getGroundInfo) {
        const met = K.Metro.getGroundInfo(x, z, currentY);
        if (met) return met;
      }
      // 0C. Kankaria Lake Basin, Naginawadi Island & Causeway Bridge!
      if (K.Kankaria && K.Kankaria.getGroundInfo) {
        const kk = K.Kankaria.getGroundInfo(x, z, currentY);
        if (kk) return kk;
      }
      // 1. Check Atal Foot Overbridge (Overpass at z = 22)
      if (x >= ATAL_CX - ATAL_HALF_SPAN - 1 && x <= ATAL_CX + ATAL_HALF_SPAN + 1) {
        const hw = this.getAtalHalfWidth(x);
        if (Math.abs(z - ATAL_Z) <= hw + 0.35) {
          const br = this.getAtalHeightAndSlope(x);
          // Only snap onto bridge deck if entity is on or near bridge deck height (boats below pass cleanly underneath!)
          if (currentY >= br.y - 1.55) {
            return { y: br.y, slopeX: br.slopeX, slopeZ: 0, surface: 'atal_bridge' };
          }
        }
      }

      // 1B. Check North (z=-176) & South (z=232) Sabarmati Border Railway Bridges!
      if (x >= -456 && x <= -244 && (Math.abs(z + 176) <= 4.4 || Math.abs(z - 232) <= 4.4) && K.Map && K.Map.getRailBridgeHeight) {
        const railY = K.Map.getRailBridgeHeight(x, z);
        if (currentY >= railY - 1.65) {
          return { y: railY, slopeX: 0, slopeZ: 0, surface: 'rail_bridge' };
        }
      }

      // 2. Check Gandhi–Riverfront Road Bridge (Overpass at z = 146)
      if (x >= ATAL_CX - ROAD_BR_HALF_SPAN - 1 && x <= ATAL_CX + ROAD_BR_HALF_SPAN + 1) {
        if (Math.abs(z - ROAD_BR_Z) <= ROAD_BR_HALF_W + 0.35) {
          const rb = this.getRoadBridgeHeightAndSlope(x);
          if (currentY >= rb.y - 1.55) {
            return { y: rb.y, slopeX: rb.slopeX, slopeZ: 0, surface: 'road_bridge' };
          }
        }
      }

      // 3. Check Sloping Promenade Access Ramps (Upper y=0 <-> Lower y=-1.25)
      for (let i = 0; i < PROMENADE_RAMPS.length; i++) {
        const rp = PROMENADE_RAMPS[i];
        if (x >= rp.xMin && x <= rp.xMax && z >= rp.zMin && z <= rp.zMax) {
          if (rp.side === 'east') {
            const frac = (x - rp.xMin) / (rp.xMax - rp.xMin); // 0 at -282 (lower) -> 1 at -264 (upper)
            return { y: LOWER_Y * (1 - frac), slopeX: -LOWER_Y / (rp.xMax - rp.xMin), slopeZ: 0, surface: 'ramp' };
          } else {
            const frac = (rp.xMax - x) / (rp.xMax - rp.xMin); // 0 at -418 (lower) -> 1 at -436 (upper)
            return { y: LOWER_Y * (1 - frac), slopeX: LOWER_Y / (rp.xMax - rp.xMin), slopeZ: 0, surface: 'ramp' };
          }
        }
      }

      // 4. Boat Launch Slipways at East & West Boating Jetties (z ∈ [74, 90])
      if (z >= 74 && z <= 90) {
        if (x >= -288 && x <= -278) {
          const frac = (x - (-288)) / 10; // -288 (-2.3m water) -> -278 (-1.25m lower prom)
          return { y: -2.3 + frac * (LOWER_Y - (-2.3)), slopeX: (LOWER_Y + 2.3) / 10, slopeZ: 0, surface: 'slipway' };
        }
        if (x >= -422 && x <= -412) {
          const frac = (-412 - x) / 10;
          return { y: -2.3 + frac * (LOWER_Y - (-2.3)), slopeX: -(LOWER_Y + 2.3) / 10, slopeZ: 0, surface: 'slipway' };
        }
      }

      // 5. Lower Promenades (East & West)
      if ((x >= RIVER_EAST_X && x <= UPPER_EAST_X) || (x >= UPPER_WEST_X && x <= RIVER_WEST_X)) {
        return { y: LOWER_Y, slopeX: 0, slopeZ: 0, surface: 'lower_promenade' };
      }

      // 6. Sabarmati River Basin Floor
      if (x > RIVER_WEST_X && x < RIVER_EAST_X) {
        return { y: RIVER_BED_Y, slopeX: 0, slopeZ: 0, surface: 'riverbed' };
      }

      // 6B. Walkable Interior Tiled Floors (FM / MF Hospital, Sameer Trading Co., ZYRAC Studio HQ -> exact y = 0.18m!)
      if (currentY < 4.5) {
        const probeP = { x, y: currentY, z };
        if ((K.MFClinic && K.MFClinic.isInsideClinic(probeP))
          || (K.SameerTrading && K.SameerTrading.isInsideShop(probeP))
          || (K.Zyrac && K.Zyrac.isInsideStudio(probeP))) {
          return { y: 0.18, slopeX: 0, slopeZ: 0, surface: 'interior' };
        }
      }

      // 7. Standard City Asphalt / Sidewalk / Upper Promenade Ground (y = 0.125m on roads & pavements!)
      return { y: this.getRoadSurfaceY(x, z, K.KALUPUR_ROADS), slopeX: 0, slopeZ: 0, surface: 'ground' };
    },

    getRoadSurfaceY(x, z, roads) {
      // Exact 1-to-1 Graph Elevation: Asphalt & Junctions = 0.130m, Sidewalks = 0.068m, Unpaved = 0.0m!
      if (K.RoadGraph && K.RoadGraph.ready) {
        const snap = K.RoadGraph.projectToRoad(x, z, -1);
        if (snap) {
          if (snap.inDrivableArea) return 0.130;
          if (snap.dist <= snap.halfWidth + 1.85) return 0.068;
        }
      }
      if (!roads) return 0.0;
      for (let i = 0; i < roads.length; i++) {
        const rd = roads[i];
        const hw = (rd.width || 10) * 0.5;
        const pts = rd.pts;
        for (let j = 0; j < pts.length - 1; j++) {
          const ax = pts[j][0], az = pts[j][1];
          const bx = pts[j + 1][0], bz = pts[j + 1][1];
          const abx = bx - ax, abz = bz - az;
          const l2 = abx * abx + abz * abz || 1;
          const t = Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / l2));
          const d = Math.hypot(x - (ax + t * abx), z - (az + t * abz));
          if (d <= hw) return 0.130;
          if (d <= hw + 1.85) return 0.068;
        }
      }
      return 0.0;
    },

    // Physical Guardrails on Atal Bridge, Road Bridge, and Riverfront Retaining Walls
    constrainEntity(pos, r, vel, y, isVehicle) {
      let hit = false;
      if (K.Metro && K.Metro.constrainEntity && K.Metro.constrainEntity(pos, r, vel, y)) {
        return true;
      }

      // A. Atal Bridge Stainless-Steel & Glass Side Railings
      if (pos.x > ATAL_CX - ATAL_HALF_SPAN + 2 && pos.x < ATAL_CX + ATAL_HALF_SPAN - 2) {
        const br = this.getAtalHeightAndSlope(pos.x);
        const hw = this.getAtalHalfWidth(pos.x);
        const dz = pos.z - ATAL_Z;
        if (y >= br.y - 1.35 && y < br.y + 1.45 && Math.abs(dz) <= hw + 1.2) {
          const maxZ = hw - r - 0.15;
          if (Math.abs(dz) > maxZ) {
            pos.z = ATAL_Z + Math.sign(dz) * maxZ;
            if (vel && Math.sign(vel.z) === Math.sign(dz)) vel.z *= -0.35;
            hit = true;
          }
          return hit;
        }
      }

      // B. Gandhi-Riverfront Arch Bridge Side Guardrails
      if (pos.x > ATAL_CX - ROAD_BR_HALF_SPAN + 2 && pos.x < ATAL_CX + ROAD_BR_HALF_SPAN - 2) {
        const rb = this.getRoadBridgeHeightAndSlope(pos.x);
        const dz = pos.z - ROAD_BR_Z;
        if (y >= rb.y - 1.35 && y < rb.y + 1.45 && Math.abs(dz) <= ROAD_BR_HALF_W + 1.2) {
          const maxZ = ROAD_BR_HALF_W - r - 0.2;
          if (Math.abs(dz) > maxZ) {
            pos.z = ROAD_BR_Z + Math.sign(dz) * maxZ;
            if (vel && Math.sign(vel.z) === Math.sign(dz)) vel.z *= -0.35;
            hit = true;
          }
          return hit;
        }
      }

      // C. Upper Promenade Retaining Wall Parapet (prevents accidental drive-off unless at Ramp or Bridge!)
      const atRamp = PROMENADE_RAMPS.some((rp) => pos.z >= rp.zMin + 0.4 && pos.z <= rp.zMax - 0.4);
      const atAtalApproach = Math.abs(pos.z - ATAL_Z) < 6.4;
      const atRoadApproach = Math.abs(pos.z - ROAD_BR_Z) < 8.4;

      if (!atRamp && !atAtalApproach && !atRoadApproach && y > -0.6 && y < 1.15) {
        if (pos.x < UPPER_EAST_X + r && pos.x > UPPER_EAST_X - 2.4) {
          pos.x = UPPER_EAST_X + r;
          if (vel && vel.x < 0) vel.x *= -0.3;
          hit = true;
        } else if (pos.x > UPPER_WEST_X - r && pos.x < UPPER_WEST_X + 2.4) {
          pos.x = UPPER_WEST_X - r;
          if (vel && vel.x > 0) vel.x *= -0.3;
          hit = true;
        }
      }

      // D. Watercraft Channel Containment (keep boats cleanly inside Sabarmati River when flood is dry!)
      const floodLvl = K.Flood ? K.Flood.waterLevel : 0;
      if (floodLvl < 0.35 && y < -0.5) {
        const atSlipway = pos.z >= 74 && pos.z <= 90;
        if (!atSlipway && pos.x > RIVER_EAST_X - r && pos.x < RIVER_EAST_X + 2.5 && y < LOWER_Y - 0.1) {
          pos.x = RIVER_EAST_X - r;
          if (vel && vel.x > 0) vel.x *= -0.35;
          hit = true;
        } else if (!atSlipway && pos.x < RIVER_WEST_X + r && pos.x > RIVER_WEST_X - 2.5 && y < LOWER_Y - 0.1) {
          pos.x = RIVER_WEST_X + r;
          if (vel && vel.x < 0) vel.x *= -0.35;
          hit = true;
        }
      }

      // E. Height-aware Concrete Bridge Piers in Sabarmati River (collides ONLY with boats/swimmers underneath y < 3.4m!)
      if (y < 3.4 && pos.x > RIVER_WEST_X && pos.x < RIVER_EAST_X) {
        const piers = [
          { x: -316, z: ATAL_Z, pr: 2.5 }, { x: -384, z: ATAL_Z, pr: 2.5 },
          { x: -316, z: ROAD_BR_Z, pr: 2.3 }, { x: -384, z: ROAD_BR_Z, pr: 2.3 }
        ];
        for (let i = 0; i < piers.length; i++) {
          const p = piers[i];
          const dx = pos.x - p.x, dz = pos.z - p.z;
          const minD = r + p.pr;
          const dSq = dx * dx + dz * dz;
          if (dSq < minD * minD) {
            const d = Math.sqrt(dSq) || 0.01;
            const nx = dx / d, nz = dz / d;
            pos.x += nx * (minD - d);
            pos.z += nz * (minD - d);
            if (vel) {
              const vn = vel.x * nx + vel.z * nz;
              if (vn < 0) { vel.x -= 1.25 * vn * nx; vel.z -= 1.25 * vn * nz; }
            }
            hit = true;
          }
        }
      }

      return hit;
    },

    // =====================================================================
    // BUILD SABARMATI RIVERFRONT, ATAL BRIDGE, FLOWER PARK & MARINA
    // =====================================================================
    build(scene) {
      this.scene = scene;
      this.atalLedMeshes = [];
      this.lampHalos = [];
      this.kites = [];
      this.fountainJets = [];
      this.lanterns = [];
      this.fountainActive = false;
      this.fountainTimer = 0;

      this.buildRiverBasinAndPromenades(scene);
      this.buildAtalFootOverbridge(scene);
      this.buildGandhiRoadBridge(scene);
      this.buildFlowerParkAndWestBank(scene);
      this.buildBoatingJettiesAndVehicles(scene);
      this.buildUttarayanKites(scene);
    },

    buildRiverBasinAndPromenades(scene) {
      const T = K.Textures;

      // 1. West Bank City Ground (x ∈ [-545, -434])
      const groundTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#33302D'; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 1600; i++) {
          ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
          ctx.fillRect(Math.random() * W, Math.random() * H, 4, 4);
        }
      });
      groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping;
      groundTex.repeat.set(8, 22);
      const westGround = new THREE.Mesh(
        new THREE.PlaneGeometry(120, 560),
        new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.94 })
      );
      westGround.rotation.x = -Math.PI / 2;
      westGround.position.set(-494, 0, 20);
      westGround.receiveShadow = true;
      scene.add(westGround);

      // 2. Sabarmati Sandy Riverbed (y = -4.6m)
      const bed = new THREE.Mesh(
        new THREE.PlaneGeometry(144, 560),
        new THREE.MeshStandardMaterial({ color: 0x16242C, roughness: 0.98 })
      );
      bed.rotation.x = -Math.PI / 2;
      bed.position.set(-350, RIVER_BED_Y, 20);
      scene.add(bed);

      // 3. Live Animated Sabarmati River Water Surface (always active & shimmering!)
      const segsX = K.IS_MOBILE ? 22 : 38;
      const segsZ = K.IS_MOBILE ? 44 : 76;
      const rGeo = new THREE.PlaneGeometry(142, 540, segsX, segsZ);
      rGeo.rotateX(-Math.PI / 2);

      const riverTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, '#0B5373');
        g.addColorStop(0.5, '#0D6E7B');
        g.addColorStop(1, '#09435E');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 46; i++) {
          const x = Math.random() * W, y = Math.random() * H;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - 4, x + 32, y + 3); ctx.stroke();
        }
      });
      riverTex.wrapS = riverTex.wrapT = THREE.RepeatWrapping;
      riverTex.repeat.set(6, 22);

      const rMat = new THREE.MeshStandardMaterial({
        map: riverTex,
        color: 0x1A8FB0,
        roughness: 0.14,
        metalness: 0.56,
        transparent: true,
        opacity: 0.86,
        side: THREE.DoubleSide
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.position.set(-350, 0, 20);
      rMesh.receiveShadow = true;
      scene.add(rMesh);

      this.riverMesh = rMesh;
      this.riverGeo = rGeo;
      this.riverMat = rMat;
      this.riverBaseVerts = new Float32Array(rGeo.attributes.position.array);

      // 4. Two-Tier Sandstone & Granite Promenades (East & West Banks)
      const paverTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#9C7A62'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(40, 24, 16, 0.22)'; ctx.lineWidth = 2;
        for (let y = 0; y < H; y += 32) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
          for (let x = (y % 64 === 0 ? 0 : 16); x < W; x += 32) {
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(226, 155, 71, 0.16)';
        ctx.fillRect(0, 0, 18, H);
      });
      paverTex.wrapS = paverTex.wrapT = THREE.RepeatWrapping;
      paverTex.repeat.set(2, 32);

      const promMat = new THREE.MeshStandardMaterial({ map: paverTex, roughness: 0.82 });
      const wallMat = new THREE.MeshStandardMaterial({ map: T.createSandstoneTexture('#B9926E'), roughness: 0.86 });
      const railMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85, roughness: 0.22 });
      const benchWood = new THREE.MeshStandardMaterial({ color: 0x7C2D12, roughness: 0.78 });

      [
        { side: 'east', upX: -259, lowX: -274, wallX: -266, edgeX: -282, sign: 1 },
        { side: 'west', upX: -441, lowX: -426, wallX: -434, edgeX: -418, sign: -1 }
      ].forEach((bk) => {
        // Upper Promenade Walkway
        const up = new THREE.Mesh(new THREE.BoxGeometry(14, 0.18, 440), promMat);
        up.position.set(bk.upX, 0.05, 20); up.receiveShadow = true; scene.add(up);

        // Lower Promenade Walkway (y = -1.25m)
        const low = new THREE.Mesh(new THREE.BoxGeometry(16, 3.6, 440), wallMat);
        low.position.set(bk.lowX, LOWER_Y - 1.8, 20); low.receiveShadow = true; scene.add(low);
        const lowTop = new THREE.Mesh(new THREE.PlaneGeometry(16, 440), promMat);
        lowTop.rotation.x = -Math.PI / 2; lowTop.position.set(bk.lowX, LOWER_Y + 0.02, 20); lowTop.receiveShadow = true; scene.add(lowTop);

        // Retaining Wall separating Upper & Lower Promenade
        const retWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.45, 440), wallMat);
        retWall.position.set(bk.wallX, -0.58, 20); scene.add(retWall);

        // River-Edge Stainless-Steel Railing along Lower Promenade (leaving Boating Jetty open!)
        [-112, -26, 48, 166].forEach((rz) => {
          const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 62), railMat);
          rBar.position.set(bk.edgeX + bk.sign * 0.35, LOWER_Y + 0.95, rz); scene.add(rBar);
          const rMid = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 62), railMat);
          rMid.position.set(bk.edgeX + bk.sign * 0.35, LOWER_Y + 0.52, rz); scene.add(rMid);
        });

        // Curved Sabarmati Riverfront Palm Trees, Heritage Lamps & Seating Benches
        for (let pz = -165; pz <= 205; pz += 28) {
          if (Math.abs(pz - ATAL_Z) < 15 || Math.abs(pz - ROAD_BR_Z) < 15) continue;
          this.addPalmTree(scene, bk.upX + bk.sign * 4.5, 0, pz);
          this.addRiverfrontLamp(scene, bk.edgeX + bk.sign * 1.4, LOWER_Y, pz);
          if (pz % 56 !== 0) {
            const bench = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 2.2), benchWood);
            bench.position.set(bk.lowX + bk.sign * 4.5, LOWER_Y + 0.3, pz + 8);
            bench.castShadow = true; scene.add(bench);
          }
        }
      });

      // 5. Build 4 Driveable Sloping Stone Ramps (Upper <-> Lower Promenade)
      const rampMat = new THREE.MeshStandardMaterial({ map: paverTex, roughness: 0.78 });
      PROMENADE_RAMPS.forEach((rp) => {
        const w = rp.xMax - rp.xMin;
        const d = rp.zMax - rp.zMin;
        const len = Math.hypot(w, LOWER_Y);
        const tilt = Math.atan2(Math.abs(LOWER_Y), w);
        const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.28, d), rampMat);
        m.position.set((rp.xMin + rp.xMax) * 0.5, LOWER_Y * 0.5 - 0.12, (rp.zMin + rp.zMax) * 0.5);
        m.rotation.z = rp.side === 'east' ? tilt : -tilt;
        m.receiveShadow = true;
        scene.add(m);
      });
    },

    addPalmTree(scene, x, y, z) {
      const g = new THREE.Group(); g.position.set(x, y, z);
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78563E, roughness: 0.92 });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.72, side: THREE.DoubleSide });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.30, 6.2, 8), trunkMat);
      trunk.position.y = 3.1; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.2, 4), leafMat);
        frond.position.set(Math.cos(ang) * 1.35, 6.1, Math.sin(ang) * 1.35);
        frond.rotation.z = -Math.PI / 2.6;
        frond.rotation.y = -ang;
        frond.castShadow = true;
        g.add(frond);
      }
      scene.add(g);
      K.Physics.addStaticCircle(x, z, 0.38);
    },

    addRiverfrontLamp(scene, x, y, z) {
      const g = new THREE.Group(); g.position.set(x, y, z);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.10, 5.2, 8),
        new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.8, roughness: 0.3 })
      );
      pole.position.y = 2.6; g.add(pole);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0xE0F2FE }));
      bulb.position.y = 5.25; g.add(bulb);
      const halo = K.Textures.createGlowSprite('#38BDF8');
      halo.scale.set(4.2, 4.2, 1); halo.position.y = 5.25; g.add(halo);
      this.lampHalos.push(halo);
      scene.add(g);
    },

    // =====================================================================
    // ARCHITECTURALLY FAITHFUL ATAL FOOT OVERBRIDGE (ATAL BRIDGE)
    // =====================================================================
    buildAtalFootOverbridge(scene) {
      const T = K.Textures;
      const g = new THREE.Group();
      scene.add(g);

      const whiteSteel = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.25, metalness: 0.65 });
      const darkSteel = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.72 });
      const concreteMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.82 });

      // Warm Architectural Timber-Finish Central Promenade Texture
      const woodDeckTex = T.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#8B5A3C'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(30, 15, 8, 0.32)'; ctx.lineWidth = 2;
        for (let y = 0; y < H; y += 16) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        ctx.fillStyle = '#D1D5DB';
        ctx.fillRect(0, 0, W, 18); ctx.fillRect(0, H - 18, W, 18);
      });
      woodDeckTex.wrapS = woodDeckTex.wrapT = THREE.RepeatWrapping;
      woodDeckTex.repeat.set(1, 2);
      const deckMat = new THREE.MeshStandardMaterial({ map: woodDeckTex, roughness: 0.68 });

      // Tempered Transparent Blue-Green Glass Floor Panels (Real Atal Bridge Signature!)
      const glassFloorMat = new THREE.MeshStandardMaterial({
        color: 0x38BDF8,
        roughness: 0.06,
        metalness: 0.75,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide
      });
      const glassRailMat = new THREE.MeshStandardMaterial({
        color: 0xBAE6FD,
        roughness: 0.08,
        metalness: 0.82,
        transparent: true,
        opacity: 0.42
      });

      // Vibrant Uttarayan Kite Tensile Fabric Membrane Palette
      const kiteColors = [0xF97316, 0xEC4899, 0x06B6D4, 0xFACC15, 0x3B82F6, 0x10B981];

      // Build 32 Smoothly Arched Deck Segments + 28 Sculpted Kite Steel Space-Frame Ribs!
      const N = 32;
      const xStart = ATAL_CX - ATAL_HALF_SPAN;
      const xEnd = ATAL_CX + ATAL_HALF_SPAN;
      const dx = (xEnd - xStart) / N;

      for (let i = 0; i < N; i++) {
        const x0 = xStart + i * dx;
        const x1 = x0 + dx;
        const xm = (x0 + x1) * 0.5;
        const b0 = this.getAtalHeightAndSlope(x0);
        const b1 = this.getAtalHeightAndSlope(x1);
        const bm = this.getAtalHeightAndSlope(xm);
        const hw = this.getAtalHalfWidth(xm);
        const segLen = Math.hypot(dx, b1.y - b0.y) + 0.14;
        const tiltZ = Math.atan2(b1.y - b0.y, dx);

        const segGrp = new THREE.Group();
        segGrp.position.set(xm, bm.y, ATAL_Z);
        segGrp.rotation.z = tiltZ;

        // Is this segment in the central glass-floor viewing zone?
        const isGlassZone = Math.abs(xm - ATAL_CX) < 38;
        const centerWalkW = isGlassZone ? (hw * 2 - 4.8) : (hw * 2);

        // Central Timber & Granite Deck
        const deck = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.34, centerWalkW), deckMat);
        deck.position.y = -0.17; deck.receiveShadow = true; deck.castShadow = true;
        segGrp.add(deck);

        // Structural Steel Box Girder Spine Underneath Deck
        const girder = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.72, hw * 1.15), darkSteel);
        girder.position.y = -0.68; segGrp.add(girder);

        // Transparent Glass-Floor Viewing Strips along North & South Edges of Central Span!
        if (isGlassZone) {
          [-1, 1].forEach((side) => {
            const gz = side * (centerWalkW * 0.5 + 1.15);
            const gPane = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.12, 0.14, 2.25), glassFloorMat);
            gPane.position.set(0, -0.07, gz);
            segGrp.add(gPane);
            // White structural steel mullions framing each glass panel
            const frame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 2.3), whiteSteel);
            frame.position.set(0, -0.09, gz); segGrp.add(frame);
          });
        }

        // Tempered Glass + Brushed Steel Handrails along both edges
        [-hw + 0.12, hw - 0.12].forEach((rz) => {
          const rGlass = new THREE.Mesh(new THREE.BoxGeometry(segLen, 1.05, 0.08), glassRailMat);
          rGlass.position.set(0, 0.55, rz); segGrp.add(rGlass);
          const rTop = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.05, 0.08, 0.14), whiteSteel);
          rTop.position.set(0, 1.10, rz); segGrp.add(rTop);
        });

        // Under-deck LED Accent Strip (syncs with Live LED Show!)
        [-hw + 0.3, hw - 0.3].forEach((lz) => {
          const ledMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
          const led = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.14, 0.14), ledMat);
          led.position.set(0, -0.34, lz);
          segGrp.add(led);
          this.atalLedMeshes.push({ mat: ledMat, idx: i });
        });

        g.add(segGrp);

        // === ICONIC ATAL BRIDGE SCULPTED KITE-TRUSS STEEL RIBS (segments 2..29) ===
        if (i >= 2 && i <= N - 3) {
          const u = (xm - ATAL_CX) / ATAL_HALF_SPAN;
          // Organic undulating kite-wave height profile matching the real Atal Bridge silhouette!
          const archH = 5.2 + 3.8 * Math.cos(u * Math.PI * 0.5) + Math.sin(i * 0.72) * 1.45;
          const ribGrp = new THREE.Group();
          ribGrp.position.set(xm, bm.y, ATAL_Z);

          // Left & Right Inclined Angular Steel Truss Legs (V-kite frame)
          const leanX = Math.sin(i * 0.65) * 1.35;
          const topHalfW = hw * 0.72 + Math.cos(i * 0.55) * 0.85;

          const makeTube = (a, b, rad, mat) => {
            const dir = new THREE.Vector3().subVectors(b, a);
            const len = dir.length();
            const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 6), mat);
            m.position.copy(a).add(b).multiplyScalar(0.5);
            m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
            m.castShadow = true;
            return m;
          };

          const pBL = new THREE.Vector3(0, -0.2, -hw);
          const pBR = new THREE.Vector3(0, -0.2, hw);
          const pML = new THREE.Vector3(leanX * 0.4, archH * 0.56, -hw - 1.05);
          const pMR = new THREE.Vector3(-leanX * 0.4, archH * 0.56, hw + 1.05);
          const pTL = new THREE.Vector3(leanX, archH, -topHalfW * 0.55);
          const pTR = new THREE.Vector3(-leanX, archH, topHalfW * 0.55);
          const pPeak = new THREE.Vector3(0, archH + 1.35, Math.sin(i * 0.9) * 1.4);

          ribGrp.add(
            makeTube(pBL, pML, 0.24, whiteSteel),
            makeTube(pML, pTL, 0.22, whiteSteel),
            makeTube(pBR, pMR, 0.24, whiteSteel),
            makeTube(pMR, pTR, 0.22, whiteSteel),
            makeTube(pTL, pPeak, 0.20, whiteSteel),
            makeTube(pTR, pPeak, 0.20, whiteSteel),
            makeTube(pTL, pTR, 0.16, whiteSteel)
          );

          // Glowing LED Strip embedded along each steel rib crest!
          const ribLedMat = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
          ribGrp.add(makeTube(pML, pTL, 0.09, ribLedMat));
          ribGrp.add(makeTube(pMR, pTR, 0.09, ribLedMat));
          this.atalLedMeshes.push({ mat: ribLedMat, idx: i });

          // Vibrant Colorful Kite-Inspired Translucent Shade Canopy Panels!
          if (i % 2 === 0 && i >= 4 && i <= N - 5) {
            const col = kiteColors[(i / 2) % kiteColors.length];
            const sailMat = new THREE.MeshStandardMaterial({
              color: col,
              emissive: col,
              emissiveIntensity: 0.16,
              roughness: 0.45,
              transparent: true,
              opacity: 0.78,
              side: THREE.DoubleSide
            });
            const sail = new THREE.Mesh(new THREE.PlaneGeometry(dx * 2.15, hw * 1.15), sailMat);
            sail.position.set(0, archH - 0.15, (i % 4 === 0 ? -1.1 : 1.1));
            sail.rotation.x = Math.PI / 2 + (i % 4 === 0 ? 0.18 : -0.18);
            sail.rotation.y = (i % 4 === 0 ? 0.12 : -0.12);
            ribGrp.add(sail);
          }

          g.add(ribGrp);
        }
      }

      // Twin Sculptural Concrete River Piers Supporting Atal Bridge in Sabarmati River
      [-316, -384].forEach((px) => {
        const pH = this.getAtalHeightAndSlope(px).y - RIVER_BED_Y - 0.5;
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.7, pH, 14), concreteMat);
        pier.position.set(px, RIVER_BED_Y + pH * 0.5, ATAL_Z);
        pier.castShadow = true; pier.receiveShadow = true;
        g.add(pier);

      });

      // Iconic Illuminated Entrance Portal Arch Boards on East & West Plazas
      [
        { x: -253, rotY: Math.PI / 2 },
        { x: -447, rotY: -Math.PI / 2 }
      ].forEach((ep) => {
        const board = T.createShopBoard('ATAL FOOT OVERBRIDGE', 'અટલ બ્રિજ · SABARMATI RIVERFRONT', '#0B1324', '#38BDF8', 11.2, 2.0);
        board.position.set(ep.x, 5.4, ATAL_Z);
        board.rotation.y = ep.rotY;
        g.add(board);
      });
    },

    // =====================================================================
    // GANDHI–RIVERFRONT ARCH ROAD BRIDGE (z = 146, Connects East & West Drives)
    // =====================================================================
    buildGandhiRoadBridge(scene) {
      const T = K.Textures;
      const g = new THREE.Group();
      scene.add(g);

      const asphaltTex = T.createAsphaltTexture();
      asphaltTex.wrapS = asphaltTex.wrapT = THREE.RepeatWrapping;
      asphaltTex.repeat.set(1, 2);
      const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.76 });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.65, roughness: 0.3 });
      const railMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.45, metalness: 0.4 });
      const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.85 });

      const N = 24;
      const xStart = ATAL_CX - ROAD_BR_HALF_SPAN;
      const dx = (ROAD_BR_HALF_SPAN * 2) / N;

      for (let i = 0; i < N; i++) {
        const x0 = xStart + i * dx, x1 = x0 + dx, xm = (x0 + x1) * 0.5;
        const b0 = this.getRoadBridgeHeightAndSlope(x0);
        const b1 = this.getRoadBridgeHeightAndSlope(x1);
        const bm = this.getRoadBridgeHeightAndSlope(xm);
        const segLen = Math.hypot(dx, b1.y - b0.y) + 0.16;
        const tiltZ = Math.atan2(b1.y - b0.y, dx);

        const seg = new THREE.Group();
        seg.position.set(xm, bm.y, ROAD_BR_Z);
        seg.rotation.z = tiltZ;

        const deck = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.45, ROAD_BR_HALF_W * 2), roadMat);
        deck.position.y = -0.22; deck.receiveShadow = true; deck.castShadow = true;
        seg.add(deck);

        [-ROAD_BR_HALF_W + 0.2, ROAD_BR_HALF_W - 0.2].forEach((rz) => {
          const guard = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.95, 0.28), concreteMat);
          guard.position.set(0, 0.48, rz); seg.add(guard);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.10, 0.34), railMat);
          cap.position.set(0, 0.98, rz); seg.add(cap);
        });

        // Clean White Steel Arch Overhead Ribs along center river span
        if (i >= 4 && i <= N - 5 && i % 2 === 0) {
          const u = (xm - ATAL_CX) / 68;
          const h = 4.6 + Math.max(0, Math.cos(u * Math.PI * 0.5)) * 4.2;
          [-ROAD_BR_HALF_W, ROAD_BR_HALF_W].forEach((az) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, h, 8), steelMat);
            post.position.set(0, h * 0.5, az); seg.add(post);
          });
          const cross = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, ROAD_BR_HALF_W * 2), steelMat);
          cross.position.set(0, h, 0); seg.add(cross);
        }

        g.add(seg);
      }

      // River Piers under Road Bridge
      [-316, -384].forEach((px) => {
        const pH = this.getRoadBridgeHeightAndSlope(px).y - RIVER_BED_Y - 0.5;
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.4, pH, 12), concreteMat);
        pier.position.set(px, RIVER_BED_Y + pH * 0.5, ROAD_BR_Z);
        g.add(pier);

      });
    },

    // =====================================================================
    // WEST BANK: SABARMATI FLOWER PARK, EVENT CENTRE & "I ♥ AMDAVAD" SIGN
    // =====================================================================
    buildFlowerParkAndWestBank(scene) {
      const T = K.Textures;
      const g = new THREE.Group();
      scene.add(g);

      // Lush Green Lawn Plaza (x ∈ [-512, -472], z ∈ [-56, 102])
      const lawn = new THREE.Mesh(
        new THREE.BoxGeometry(42, 0.16, 156),
        new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.92 })
      );
      lawn.position.set(-492, 0.06, 22); lawn.receiveShadow = true; g.add(lawn);

      // Vibrant Geometric Flower Ribbons (Marigold, Pink Rose, Purple Lavender, Sunflowers)
      const flowerCols = [0xF97316, 0xEC4899, 0xA855F7, 0xFACC15, 0xEF4444];
      for (let i = 0; i < 10; i++) {
        const fz = -44 + i * 14.5;
        const bed = new THREE.Mesh(
          new THREE.BoxGeometry(24, 0.36, 4.2),
          new THREE.MeshStandardMaterial({ color: flowerCols[i % flowerCols.length], roughness: 0.72 })
        );
        bed.position.set(-492, 0.24, fz); bed.castShadow = true; g.add(bed);
      }

      // Glowing Floral Tunnel Arches along Flower Park Walkway
      [-10, 8, 26, 44].forEach((az, idx) => {
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(4.2, 0.34, 8, 22, Math.PI),
          new THREE.MeshStandardMaterial({ color: flowerCols[idx % flowerCols.length], emissive: flowerCols[idx % flowerCols.length], emissiveIntensity: 0.25 })
        );
        arch.position.set(-476, 0.2, az);
        arch.rotation.y = Math.PI / 2;
        g.add(arch);
      });

      const parkBoard = T.createShopBoard('SABARMATI FLOWER PARK', 'ફ્લાવર પાર્ક · RIVERFRONT WEST', '#1E1024', '#F472B6', 14, 2.4);
      parkBoard.position.set(-471, 6.2, 22);
      parkBoard.rotation.y = Math.PI / 2;
      g.add(parkBoard);

      // Iconic Illuminated "I ♥ AMDAVAD" Waterfront Sign on West Upper Promenade facing Atal Bridge!
      const signBoard = T.createShopBoard('I ♥ AMDAVAD', 'SABARMATI RIVERFRONT · HERITAGE CITY', '#090D16', '#F43F5E', 13.5, 2.8);
      signBoard.position.set(-440, 2.6, -24);
      signBoard.rotation.y = Math.PI / 2;
      g.add(signBoard);

      // Riverfront Event Centre Pavilion (North-West)
      const evTex = T.createOldCityBuildingTexture('#334155', '#0EA5E9', '#BAE6FD');
      const evHall = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 34), new THREE.MeshStandardMaterial({ map: evTex, roughness: 0.65 }));
      evHall.position.set(-494, 6, -116); evHall.castShadow = true; evHall.receiveShadow = true; g.add(evHall);
      const evSign = T.createShopBoard('RIVERFRONT EVENT CENTRE', 'સાબરમતી રિવરફ્રન્ટ ઇવેન્ટ સેન્ટર', '#0F172A', '#38BDF8', 15, 2.4);
      evSign.position.set(-479.8, 7.6, -116); evSign.rotation.y = Math.PI / 2; g.add(evSign);
      K.Physics.addStaticBox(-494, -116, 28, 34);
    },

    // =====================================================================
    // BOATING JETTIES, DRIVABLE RIVER CRUISE, JET SKI, SPEEDBOAT & E-BUGGY
    // =====================================================================
    buildBoatingJettiesAndVehicles(scene) {
      const T = K.Textures;
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350F, roughness: 0.85 });
      const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 });

      // East & West Wooden Marina Piers protruding into Sabarmati River at z = 82
      [
        { x: -286, signX: -278, rotY: Math.PI / 2, title: 'SABARMATI BOATING JETTY (EAST)' },
        { x: -414, signX: -422, rotY: -Math.PI / 2, title: 'FLOWER PARK BOATING PIER (WEST)' }
      ].forEach((jp) => {
        const deck = new THREE.Mesh(new THREE.BoxGeometry(10, 0.32, 16), woodMat);
        deck.position.set(jp.x, LOWER_Y - 0.12, 82); deck.castShadow = true; deck.receiveShadow = true;
        scene.add(deck);
        [-4.2, 4.2].forEach((ox) => {
          [-7.2, 7.2].forEach((oz) => {
            const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.6, 8), postMat);
            p.position.set(jp.x + ox, LOWER_Y - 1.6, 82 + oz); scene.add(p);
          });
        });
        const sign = T.createShopBoard(jp.title, 'JET SKI · SPEEDBOAT · RIVER CRUISE [E]', '#082F49', '#22D3EE', 9.5, 1.6);
        sign.position.set(jp.signX, LOWER_Y + 3.6, 82); sign.rotation.y = jp.rotY;
        scene.add(sign);
      });

      // Spawn Live Watercraft Directly in the Sabarmati River Marina (Always Drivable!)
      if (K.Flood) {
        const jet = K.Flood.createWatercraft('Jet Ski', -296, 86, 0x06B6D4);
        jet.position.y = RIVER_WATER_BASE;
        const boat = K.Flood.createWatercraft('Speedboat', -302, 74, 0xEF4444);
        boat.position.y = RIVER_WATER_BASE;
        // Second Jet Ski docked on West Flower Park Pier
        const jetW = K.Flood.createWatercraft('Jet Ski', -404, 82, 0xFACC15);
        jetW.position.y = RIVER_WATER_BASE;
      }

      // Spawn Iconic Drivable SABARMATI RIVER CRUISE BOAT (Auto-sails smoothly under Atal Bridge until boarded!)
      const cruiseMesh = K.Vehicles.buildRiverCruiseMesh();
      cruiseMesh.position.set(-350, RIVER_WATER_BASE, -60);
      scene.add(cruiseMesh);
      this.cruiseBoat = {
        type: 'River Cruise',
        label: 'Akshar Sabarmati River Cruise',
        isWatercraft: true,
        isCruise: true,
        color: 0xF8FAFC,
        mesh: cruiseMesh,
        position: new THREE.Vector3(-350, RIVER_WATER_BASE, -60),
        vel: new THREE.Vector3(),
        vy: 0, pitch: 0, roll: 0, suspY: 0, suspVel: 0,
        rotationY: 0, steerAngle: 0,
        maxSpeed: 22, accel: 12, mass: 9500,
        hullHalfL: 5.4, hullHalfW: 2.1, draftOffset: 0.42,
        hullCircles: [{ x: 0, z: 3.6, r: 2.2 }, { x: 0, z: 0, r: 2.2 }, { x: 0, z: -3.6, r: 2.2 }],
        driverSeat: new THREE.Vector3(0, 3.65, 2.75),
        catSeat: new THREE.Vector3(0.8, 3.72, 2.9),
        friendSeats: [new THREE.Vector3(-1.0, 3.55, 1.4), new THREE.Vector3(1.0, 3.55, 1.4)],
        isDrifting: false, flatTires: false, lightsOn: true, wasAirborne: false,
        autoCruiseDir: 1,
        wheels: cruiseMesh.userData.wheels, frontWheelPivots: cruiseMesh.userData.frontWheelPivots,
        headlights: cruiseMesh.userData.headlights, brakeLights: cruiseMesh.userData.brakeLights,
        lightBeams: cruiseMesh.userData.lightBeams
      };
      K.Player.vehicles.push(this.cruiseBoat);

      // Spawn Riverfront Land Rides (Electric Buggy + Riverfront Supercar + West Scooter)
      const buggyMesh = K.Vehicles.buildRiverfrontBuggyMesh(0x10B981);
      buggyMesh.position.set(-250, 0, 12);
      scene.add(buggyMesh);
      K.Player.vehicles.push({
        type: 'Riverfront Buggy', label: 'Sabarmati Eco E-Buggy', color: 0x10B981, mesh: buggyMesh,
        position: new THREE.Vector3(-250, 0, 12), vel: new THREE.Vector3(), vy: 0, suspY: 0, suspVel: 0,
        rotationY: -Math.PI / 2, steerAngle: 0, maxSpeed: 24, accel: 20, mass: 480,
        hullCircles: [{ x: 0, z: 0.9, r: 0.85 }, { x: 0, z: -0.9, r: 0.85 }],
        driverSeat: new THREE.Vector3(-0.36, 0.82, -0.02), catSeat: new THREE.Vector3(0.36, 0.86, 0.35),
        friendSeats: [new THREE.Vector3(0.36, 0.82, -0.02), new THREE.Vector3(0, 0.82, -0.95)],
        isDrifting: false, flatTires: false, lightsOn: true,
        wheels: buggyMesh.userData.wheels, frontWheelPivots: buggyMesh.userData.frontWheelPivots,
        headlights: buggyMesh.userData.headlights, brakeLights: buggyMesh.userData.brakeLights,
        lightBeams: buggyMesh.userData.lightBeams
      });

      // Parked Luxury Sports Car & Scooter on West Flower Park Boulevard
      K.Player.addVehicleSpec({
        type: 'Sports Car', label: 'Riverfront West GT', x: -456, z: 12, color: 0x38BDF8, maxSpeed: 36, accel: 29, mass: 1150,
        hullCircles: [{ x: 0, z: 1.35, r: 1.05 }, { x: 0, z: 0, r: 1.08 }, { x: 0, z: -1.35, r: 1.05 }],
        driverSeat: new THREE.Vector3(-0.46, 0.56, -0.05), catSeat: new THREE.Vector3(0.46, 0.62, 0.42),
        friendSeats: [new THREE.Vector3(0.46, 0.56, -0.05), new THREE.Vector3(0, 0.56, -0.85)]
      });
    },

    // =====================================================================
    // UNIQUE OUT-OF-THE-BOX FEATURES:
    // 1. LIVE ATAL BRIDGE LED LIGHT SHOW CONTROLLER
    // 2. SABARMATI MUSICAL FOUNTAIN + SKY LANTERN + UTTARAYAN KITE SHOW
    // =====================================================================
    cycleLEDMode() {
      this.ledModeIndex = (this.ledModeIndex + 1) % LED_MODES.length;
      const m = LED_MODES[this.ledModeIndex];
      K.AudioFX.fountainChime();
      K.UI.showToast(`Atal Bridge LED Show: ${m.name}!`);
      const lbl = document.getElementById('atal-led-label');
      if (lbl) lbl.textContent = m.name;
    },

    buildUttarayanKites(scene) {
      const colors = [0xF97316, 0xEC4899, 0x06B6D4, 0xFACC15, 0x22C55E, 0xA855F7];
      for (let i = 0; i < 10; i++) {
        const kg = new THREE.Group();
        const diamond = new THREE.Mesh(
          new THREE.PlaneGeometry(1.15, 1.15),
          new THREE.MeshBasicMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide })
        );
        diamond.rotation.z = Math.PI / 4;
        const tail = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 0.85, 3),
          new THREE.MeshBasicMaterial({ color: colors[(i + 2) % colors.length] })
        );
        tail.position.y = -1.1; tail.rotation.x = Math.PI;
        kg.add(diamond, tail);
        const homeX = -415 + (i * 14);
        const homeY = 16 + (i % 3) * 4.5;
        const homeZ = ATAL_Z + (i % 2 === 0 ? -10 : 10);
        kg.position.set(homeX, homeY, homeZ);
        scene.add(kg);
        this.kites.push({ mesh: kg, homeX, homeY, homeZ, phase: i * 0.9 });
      }
    },

    triggerFountainAndKiteShow() {
      this.fountainActive = true;
      this.fountainTimer = 18.0;
      K.AudioFX.fountainChime();

      // Launch glowing warm Amdavad Sky Lanterns rising over Atal Bridge!
      for (let i = 0; i < 14; i++) {
        const lMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.22, 0.56, 8),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xFDBA74 : 0xFEF08A })
        );
        lMesh.position.set(-410 + Math.random() * 120, 4.5 + Math.random() * 3, ATAL_Z + (Math.random() - 0.5) * 32);
        this.scene.add(lMesh);
        this.lanterns.push({ mesh: lMesh, vy: 1.8 + Math.random() * 1.4, phase: Math.random() * 6, life: 16 });
      }
      K.UI.showToast('SABARMATI MUSICAL FOUNTAIN & UTTARAYAN SKY-LANTERN SHOW LIVE ON ATAL BRIDGE!');
    },

    update(dt, t, isNight, waterTick = true) {
      this.time = t;

      // 1. Animate Live Sabarmati River Water Mesh (Always Active, Rises seamlessly during Flood Mode!)
      if (this.riverMesh) {
        const floodLvl = K.Flood ? K.Flood.waterLevel : 0;
        const wl = Math.max(RIVER_WATER_BASE, floodLvl);
        // If full city floodwater covers the river cleanly, lift river mesh flush with flood
        this.riverMesh.visible = floodLvl < 0.08;
        if (this.riverMesh.visible) {
          this.riverMat.color.setHex(isNight ? 0x0B4F6C : 0x1A8FB0);
          this.riverMat.map.offset.x = (t * 0.014) % 1;
          this.riverMat.map.offset.y = (t * 0.042) % 1;
          if (waterTick && (!K.Perf || K.Perf.withinLOD(-350, K.Player.position.z, K.Player.position, 2.2))) {
            const posAttr = this.riverGeo.attributes.position;
            const arr = posAttr.array;
            const base = this.riverBaseVerts;
            const amp = (K.Weather && K.Weather.modeIndex === 2) ? 0.24 : 0.14;
            for (let i = 0; i < arr.length; i += 3) {
              const vx = base[i] - 350;
              const vz = base[i + 2] + 20;
              arr[i + 1] = wl + amp * (Math.sin(vx * 0.09 + vz * 0.06 + t * 2.1) * 0.6 + Math.cos(vz * 0.11 - t * 1.8) * 0.4);
            }
            posAttr.needsUpdate = true;
          }
        }
      }

      // 2. Animate Atal Bridge Dynamic RGB LED Light Show!
      const mode = LED_MODES[this.ledModeIndex];
      const cols = mode.colors;
      for (let i = 0; i < this.atalLedMeshes.length; i++) {
        const item = this.atalLedMeshes[i];
        const ci = Math.floor((item.idx * 0.35 + t * 1.6) % cols.length);
        item.mat.color.setHex(cols[ci < 0 ? 0 : ci]);
      }

      // 3. Toggle Riverfront Night Lamp Halos
      for (let i = 0; i < this.lampHalos.length; i++) {
        this.lampHalos[i].visible = isNight;
      }

      // 4. Autonomous Sabarmati River Cruise Sailing Gracefully Under Atal Bridge!
      if (this.cruiseBoat && K.Player.currentVehicle !== this.cruiseBoat) {
        const cb = this.cruiseBoat;
        const riverY = K.Flood ? K.Flood.getWaveHeight(cb.position.x, cb.position.z) : RIVER_WATER_BASE;
        cb.position.z += cb.autoCruiseDir * 4.8 * dt;
        if (cb.position.z > 190) cb.autoCruiseDir = -1;
        if (cb.position.z < -150) cb.autoCruiseDir = 1;
        cb.rotationY = cb.autoCruiseDir > 0 ? 0 : Math.PI;
        cb.position.y = riverY - 0.38;
        cb.pitch = Math.sin(t * 1.6) * 0.025;
        cb.roll = Math.cos(t * 1.3) * 0.03;
      }

      // 5. Dancing Uttarayan Kites in the Riverfront Breeze
      for (let i = 0; i < this.kites.length; i++) {
        const k = this.kites[i];
        const boost = this.fountainActive ? 2.1 : 1.0;
        k.mesh.position.set(
          k.homeX + Math.sin(t * 0.9 * boost + k.phase) * 3.8,
          k.homeY + Math.cos(t * 1.3 * boost + k.phase) * 2.2,
          k.homeZ + Math.sin(t * 0.7 + k.phase) * 2.8
        );
        k.mesh.rotation.y = Math.sin(t * 1.1 + k.phase) * 0.55;
        k.mesh.rotation.x = Math.cos(t * 1.4 + k.phase) * 0.25;
      }

      // 6. Live Sabarmati Musical Fountain Water-Jet Arcs & Sky Lanterns!
      if (this.fountainActive) {
        this.fountainTimer -= dt;
        if (Math.random() < 0.85 && this.fountainJets.length < 95) {
          const side = Math.random() > 0.5 ? 1 : -1;
          const jx = -405 + Math.random() * 110;
          const jz = ATAL_Z + side * (16 + Math.random() * 10);
          const wy = K.Flood ? K.Flood.getWaveHeight(jx, jz) : RIVER_WATER_BASE;
          const jCol = cols[Math.floor(Math.random() * cols.length)];
          const fGeo = K.Perf ? K.Perf.getGeo('fJetGeo', () => new THREE.SphereGeometry(0.23, 5, 5)) : new THREE.SphereGeometry(0.23, 5, 5);
          const fMat = K.Perf ? K.Perf.getMat(`fJet_${jCol}`, () => new THREE.MeshBasicMaterial({ color: jCol, transparent: true, opacity: 0.84, depthWrite: false })) : new THREE.MeshBasicMaterial({ color: jCol, transparent: true, opacity: 0.84 });
          const drop = new THREE.Mesh(fGeo, fMat);
          drop.position.set(jx, wy + 0.2, jz);
          this.scene.add(drop);
          this.fountainJets.push({
            mesh: drop,
            vel: new THREE.Vector3((Math.random() - 0.5) * 2.5, 11.5 + Math.sin(t * 4 + jx * 0.1) * 4.5, -side * 3.2),
            life: 1.35
          });
        }
        if (this.fountainTimer <= 0) this.fountainActive = false;
      }

      for (let i = this.fountainJets.length - 1; i >= 0; i--) {
        const fj = this.fountainJets[i];
        fj.life -= dt;
        fj.vel.y -= 17 * dt;
        fj.mesh.position.addScaledVector(fj.vel, dt);
        fj.mesh.scale.setScalar(Math.max(0.1, fj.life * 0.8));
        if (fj.life <= 0 || fj.mesh.position.y < RIVER_WATER_BASE - 0.2) {
          this.scene.remove(fj.mesh);
          this.fountainJets.splice(i, 1);
        }
      }

      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const lt = this.lanterns[i];
        lt.life -= dt;
        lt.mesh.position.y += lt.vy * dt;
        lt.mesh.position.x += Math.sin(t + lt.phase) * 0.8 * dt;
        if (lt.life <= 0) {
          if (K.Perf) K.Perf.disposeObject(lt.mesh); else this.scene.remove(lt.mesh);
          this.lanterns.splice(i, 1);
        }
      }
    }
  };

  K.Riverfront = Riverfront;
})(window.KALUPUR);
