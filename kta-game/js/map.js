window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const KalupurMap = {
    lampHalos: [],
    shopGlows: [],
    trafficSignals: [],
    roadMaterials: [],
    catEyeMat: null,
    pigeons: [],
    dogs: [],
    clockHands: [],
    templeFlag: null,
    minarets: [],
    minaretShakeTimer: 0,
    trainObj: null,
    waypointGroup: null,
    activeWaypoint: null,

    build(scene) {
      this.lampHalos = [];
      this.shopGlows = [];
      this.trafficSignals = [];
      this.roadMaterials = [];
      this.clockHands = [];
      this.minarets = [];
      this.minaretShakeTimer = 0;

      const T = K.Textures;
      const Physics = K.Physics;

      const gPbr = T.createGroundPBRMaps('#35312D', 'rgba(220,205,186,0.045)', 'amd_city');
      const addGroundSlab = (xMin, xMax, zMin, zMax) => {
        const w = xMax - xMin, d = zMax - zMin;
        const rx = Math.max(1, Math.round(w / 24)), rz = Math.max(1, Math.round(d / 24));
        const tx = gPbr.map.clone(); tx.needsUpdate = true; tx.repeat.set(rx, rz);
        const rtx = gPbr.roughnessMap.clone(); rtx.needsUpdate = true; rtx.repeat.set(rx, rz);
        const btx = gPbr.bumpMap.clone(); btx.needsUpdate = true; btx.repeat.set(rx, rz);
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({
          map: tx, roughnessMap: rtx, bumpMap: btx, bumpScale: 0.035, roughness: 0.92, metalness: 0.04, envMapIntensity: 0.85
        }));
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set((xMin + xMax) * 0.5, 0, (zMin + zMax) * 0.5);
        mesh.receiveShadow = true;
        scene.add(mesh);
      };
      addGroundSlab(-266, 192, -260, 500);  // Full Kalupur Old City + Manek Chowk + Station + West Kankaria Approach
      addGroundSlab(192,  520, -260, 230);  // North-East Kalupur & SVPI Airport Corridor
      addGroundSlab(356,  520,  230, 500);  // East Kankaria & Go-Karting Arena Surround
      addGroundSlab(192,  356,  394, 500);  // South Kankaria Lakefront Surround

      this.buildRedLineBoundary(scene);
      this.buildKalupurRoads(scene);
      this.buildKalupurTower(scene, -6, -68);
      this.buildAttarwalaChamber(scene, -28, -86);
      this.buildKalupurDarwaza(scene, 149, -100);
      this.buildSvpiAirportGate(scene, 166, -146);
      this.buildAhmedabadTrafficSignals(scene);
      this.buildOldCityTreesAndLaris(scene);
      this.buildSwaminarayanMandir(scene, -146, -86);
      this.buildBorderRailwayLoop(scene);
      this.buildKalupurRailwayStation(scene, 204, 48);
      this.buildJhultaMinara(scene, 186, 168);
      this.buildSindhiMarket(scene, 146, 108);
      this.buildChokhaAndShakMarket(scene, -64, -158);
      this.buildPanchkuvaDarwaza(scene, 76, 122);
      this.buildTankshalCityMarket(scene, -76, 84);
      this.buildHotelsAndBlocks(scene);
      this.buildParkedTwoWheelers(scene);
      this.buildDadaHarirStepwell(scene, -114, -110);
      this.buildHeritageFountainCircle(scene, -148, 34);
      this.buildImtiazGarage(scene, -198, 58);
      this.buildCivilHospitalOutpost(scene, -178, -124);
      this.buildChabutra(scene, 30, -82);
      this.buildOverheadUtilityWires(scene);
      this.buildStreetClutterAndProps(scene);
      this.buildPigeonsAndDogs(scene);
      this.buildWaypointBeam(scene);
    },

    setWetRoadSheen(rainRate) {
      const rough = rainRate > 0.8 ? 0.24 : rainRate > 0 ? 0.40 : 0.86;
      const metal = rainRate > 0.8 ? 0.38 : rainRate > 0 ? 0.22 : 0.06;
      const envI  = rainRate > 0.8 ? 1.85 : rainRate > 0 ? 1.45 : 1.05;
      for (let i = 0; i < this.roadMaterials.length; i++) {
        this.roadMaterials[i].roughness = rough;
        this.roadMaterials[i].metalness = metal;
        this.roadMaterials[i].envMapIntensity = envI;
      }
    },

    buildRedLineBoundary(scene) {
      const pts = K.KALUPUR_MAP_BORDER.map((p) => new THREE.Vector3(p.x, 0.24, p.z));
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(
        geo,
        new THREE.LineDashedMaterial({ color: 0xEF4444, dashSize: 3.2, gapSize: 1.8 })
      );
      line.computeLineDistances();
      scene.add(line);
    },

    buildKalupurRoads(scene) {
      const T = K.Textures;
      const swBaseTex = T.createSidewalkTexture();
      swBaseTex.wrapS = swBaseTex.wrapT = THREE.RepeatWrapping;
      const kerbBaseTex = T.createKerbTexture();
      kerbBaseTex.wrapS = kerbBaseTex.wrapT = THREE.RepeatWrapping;
      const swPbr = T.createSidewalkPBRMaps();
      const sharedSwMat = new THREE.MeshStandardMaterial({
        map: swBaseTex, roughnessMap: swPbr.roughnessMap, bumpMap: swPbr.bumpMap,
        bumpScale: 0.04, roughness: 0.88, metalness: 0.04, envMapIntensity: 0.9
      });
      const sharedKerbMat = new THREE.MeshStandardMaterial({ map: kerbBaseTex, roughness: 0.72 });
      const staticRoadBatch = new THREE.Group();
      scene.add(staticRoadBatch);
      const scaleGeoUV = (geo, sx, sy) => {
        const uv = geo.attributes && geo.attributes.uv;
        if (!uv) return geo;
        for (let u = 0; u < uv.count; u++) uv.setXY(u, uv.getX(u) * sx, uv.getY(u) * sy);
        return geo;
      };
      const junctionTex = T.createJunctionTexture();
      const arrowStraightTex = T.createRoadArrowTexture('straight');
      const arrowTurnTex = T.createRoadArrowTexture('turn');

      const jAspPbr = T.createAsphaltPBRMaps('city');
      const junctionMat = new THREE.MeshStandardMaterial({
        map: junctionTex, roughnessMap: jAspPbr.roughnessMap, bumpMap: jAspPbr.bumpMap,
        bumpScale: 0.032, roughness: 0.86, metalness: 0.06, envMapIntensity: 1.10,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      });
      this.roadMaterials.push(junctionMat);

      const manholeMat = new THREE.MeshStandardMaterial({ color: 0x262932, metalness: 0.72, roughness: 0.42 });
      const grateMat = new THREE.MeshStandardMaterial({ color: 0x1F242D, metalness: 0.80, roughness: 0.35 });
      const stopBarMat = new THREE.MeshBasicMaterial({ color: 0xE2E8F0, transparent: true, opacity: 0.84, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      const arrowStraightMat = new THREE.MeshBasicMaterial({ map: arrowStraightTex, transparent: true, opacity: 0.76, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      const arrowTurnMat = new THREE.MeshBasicMaterial({ map: arrowTurnTex, transparent: true, opacity: 0.76, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      const catEyeMat = new THREE.MeshBasicMaterial({ color: 0xFACC15 });
      this.catEyeMat = catEyeMat;

      let segCounter = 0;

      // TRUE GRAPH-DRIVEN ROAD SEGMENT BUILDER (Trimmed cleanly to junction discs -> ZERO overlap, ZERO Z-fighting!)
      const buildGraphEdge = (x1, z1, x2, z2, width, style, hasDivider, jRadA = 0, jRadB = 0) => {
        const dx = x2 - x1, dz = z2 - z1;
        const fullLen = Math.hypot(dx, dz);
        if (fullLen < 1.0) return;
        const ang = Math.atan2(dx, dz);
        const fx = dx / fullLen, fz = dz / fullLen;
        const rx = fz, rz = -fx;
        segCounter++;

        // Strict Zero-Blink Elevation Stack (Ground 0.00 < Sidewalk 0.060 < Apron 0.068 < Asphalt 0.125 [-1] < Junction 0.146 [-2] < Markings 0.165 [-3])
        const yRoad = 0.125;

        // Straight colinear joins (jRad === 0) meet edge-to-edge cleanly (+0.08m seal); true intersections tuck cleanly under jDisc!
        const aTrim = jRadA > 0 ? Math.min(fullLen * 0.44, Math.max(0, jRadA - 1.25)) : -0.04;
        const bTrim = jRadB > 0 ? Math.min(fullLen * 0.44, Math.max(0, jRadB - 1.25)) : -0.04;
        const aspLen = Math.max(1.2, fullLen - aTrim - bTrim);
        const aspMidOff = (aTrim - bTrim) * 0.5;
        const amx = (x1 + x2) * 0.5 + fx * aspMidOff;
        const amz = (z1 + z2) * 0.5 + fz * aspMidOff;

        const swTrimA = jRadA > 0 ? Math.min(fullLen * 0.46, jRadA + 0.25) : -0.04;
        const swTrimB = jRadB > 0 ? Math.min(fullLen * 0.46, jRadB + 0.25) : -0.04;
        const swLen = fullLen - swTrimA - swTrimB;
        const swMidOff = (swTrimA - swTrimB) * 0.5;
        const smx = (x1 + x2) * 0.5 + fx * swMidOff;
        const smz = (z1 + z2) * 0.5 + fz * swMidOff;

        // 1. Concrete Paving Slab Sidewalk Base (top strictly at y = 0.060m — +8mm clear below swApron!)
        if (swLen > 1.5) {
          const swGeo = scaleGeoUV(
            new THREE.BoxGeometry(width + 3.4, 0.12, swLen),
            Math.max(2, Math.round((width + 3.4) / 3.5)),
            Math.max(1, Math.round(swLen / 5.5))
          );
          const sw = new THREE.Mesh(swGeo, sharedSwMat);
          sw.position.set(smx, 0.0, smz);
          sw.rotation.y = ang;
          sw.receiveShadow = true;
          staticRoadBatch.add(sw);
        }

        // 2. Raised Ahmedabad AMC Alternating Black-and-White Painted Kerbstones (strictly between junctions!)
        const kerbLen = swLen - 1.6;
        if (style !== 'roundabout' && kerbLen > 3.5) {
          const kRep = Math.max(2, Math.round(kerbLen / 8));
          [-1, 1].forEach((side) => {
            const kerbEdge = new THREE.Mesh(scaleGeoUV(new THREE.BoxGeometry(0.32, 0.14, kerbLen), 1, kRep), sharedKerbMat);
            kerbEdge.position.set(smx + rx * side * (width * 0.5 + 0.16), 0.115, smz + rz * side * (width * 0.5 + 0.16));
            kerbEdge.rotation.y = ang;
            kerbEdge.receiveShadow = true;
            staticRoadBatch.add(kerbEdge);
          });
        }

        // 3. Multi-Tier Photorealistic PBR Asphalt Surface (Roughness + Micro-Bump + Hardware polygonOffset -1!)
        const tex = T.createAsphaltTexture(style);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        const repY = Math.max(1.2, Math.round(aspLen / (style === 'arterial' ? 14 : 12)));
        tex.repeat.set(1, repY);
        const aspPbr = T.createAsphaltPBRMaps(style);
        const rMap = aspPbr.roughnessMap.clone(); rMap.needsUpdate = true; rMap.repeat.set(1, repY);
        const bMap = aspPbr.bumpMap.clone(); bMap.needsUpdate = true; bMap.repeat.set(1, repY);
        const rMat = new THREE.MeshStandardMaterial({
          map: tex, roughnessMap: rMap, bumpMap: bMap, bumpScale: 0.035,
          roughness: 0.86, metalness: 0.06, envMapIntensity: 1.12,
          polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
        });
        this.roadMaterials.push(rMat);
        const road = new THREE.Mesh(new THREE.PlaneGeometry(width, aspLen), rMat);
        road.rotation.x = -Math.PI / 2;
        road.rotation.z = -ang;
        road.position.set(amx, yRoad, amz);
        road.receiveShadow = true;
        scene.add(road);

        // 4. Painted White Directional Lane Arrows on Clean Mid-Block Stretches
        if ((style === 'arterial' || style === 'city') && swLen > 24) {
          const laneOff = Math.min(3.3, width * 0.25);
          const aMat = (segCounter % 3 === 0) ? arrowTurnMat : arrowStraightMat;
          const arr1 = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 3.8), aMat);
          arr1.rotation.x = -Math.PI / 2; arr1.rotation.z = -ang + Math.PI;
          arr1.position.set(smx + rx * laneOff + fx * (swLen * 0.16), 0.162, smz + rz * laneOff + fz * (swLen * 0.16));
          scene.add(arr1);
          const arr2 = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 3.8), arrowStraightMat);
          arr2.rotation.x = -Math.PI / 2; arr2.rotation.z = -ang;
          arr2.position.set(smx - rx * laneOff - fx * (swLen * 0.16), 0.162, smz - rz * laneOff - fz * (swLen * 0.16));
          scene.add(arr2);
        }

        // 5. Realistic Manhole Covers, Storm-Drain Grates & Cat's-Eye Studs
        if (swLen > 22 && style !== 'roundabout') {
          const mh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.025, 12), manholeMat);
          mh.position.set(smx + rx * (width * 0.18), 0.145, smz + rz * (width * 0.18));
          scene.add(mh);

          [-1, 1].forEach((side) => {
            const grate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.025, 0.85), grateMat);
            grate.position.set(smx + rx * side * (width * 0.44), 0.145, smz + rz * side * (width * 0.44));
            grate.rotation.y = ang;
            scene.add(grate);
          });

          if (style === 'arterial' && !hasDivider) {
            const studCount = Math.min(5, Math.floor(swLen / 16));
            for (let sc = 1; sc <= studCount; sc++) {
              const frac = sc / (studCount + 1) - 0.5;
              const stud = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.16), catEyeMat);
              stud.position.set(smx + fx * (swLen * frac), 0.155, smz + fz * (swLen * frac));
              scene.add(stud);
            }
          }
        }

        // 5B. Janmarg BRTS Dedicated Corridor Low Steel Guard Fences (Strictly Outside Intersections!)
        const fenceLen = swLen - 14.0;
        if (style === 'brts' && fenceLen > 10) {
          const brtsFenceMat = K.Perf ? K.Perf.getMat('brtsFenceMat', () => new THREE.MeshStandardMaterial({ color: 0x0284C7, metalness: 0.72, roughness: 0.34 })) : new THREE.MeshStandardMaterial({ color: 0x0284C7, metalness: 0.72 });
          const brtsPostMat = K.Perf ? K.Perf.getMat('brtsPostMat', () => new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.78, roughness: 0.28 })) : new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.78 });
          [-1, 1].forEach((side) => {
            const fOff = side * (width * 0.165);
            const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, fenceLen), brtsFenceMat);
            railTop.position.set(smx + rx * fOff, 0.76, smz + rz * fOff); railTop.rotation.y = ang;
            const railMid = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, fenceLen), brtsPostMat);
            railMid.position.set(smx + rx * fOff, 0.44, smz + rz * fOff); railMid.rotation.y = ang;
            staticRoadBatch.add(railTop, railMid);
          });
        }

        // 6. Central Raised Median Divider Strictly Clear of All Intersections!
        const medLen = swLen - 9.0;
        if (hasDivider && medLen > 12) {
          const divTex = T.makeCanvasTexture(32, 256, (ctx, W, H) => {
            for (let y = 0; y < H; y += 32) {
              ctx.fillStyle = (y / 32) % 2 === 0 ? '#EAB308' : '#18181B';
              ctx.fillRect(0, y, W, 32);
            }
          }, 'median_kerb_v17');
          const dClone = divTex.clone(); dClone.needsUpdate = true;
          dClone.wrapS = dClone.wrapT = THREE.RepeatWrapping;
          dClone.repeat.set(1, Math.max(2, Math.round(medLen / 12)));
          const kerb = new THREE.Mesh(
            new THREE.BoxGeometry(0.72, 0.34, medLen),
            new THREE.MeshStandardMaterial({ map: dClone, roughness: 0.68 })
          );
          kerb.position.set(smx, 0.28, smz);
          kerb.rotation.y = ang;
          kerb.castShadow = true;
          scene.add(kerb);

          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.56, medLen - 0.6),
            new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.38 })
          );
          rail.position.set(smx, 0.66, smz);
          rail.rotation.y = ang;
          scene.add(rail);

          [-0.48, 0.48].forEach((endF) => {
            const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.78, 8), catEyeMat);
            bol.position.set(smx + fx * medLen * endF, 0.45, smz + fz * medLen * endF);
            scene.add(bol);
          });
        }
      };

      // Render 100% of Ahmedabad Streets Directly from Split K.RoadGraph.edges (ZERO Overlapping Segments!)
      if (K.RoadGraph && K.RoadGraph.ready && K.RoadGraph.edges.length > 0) {
        K.RoadGraph.edges.forEach((e) => {
          if (e.isBridge || e.isRoundabout) return;
          const nA = K.RoadGraph.nodes[e.a], nB = K.RoadGraph.nodes[e.b];
          const inRbA = nA && Math.hypot(nA.x + 6, nA.z + 68) < 13.5;
          const inRbB = nB && Math.hypot(nB.x + 6, nB.z + 68) < 13.5;
          const rA = inRbA ? 4.8 : (nA ? (nA.junctionRadius || 0) : 0);
          const rB = inRbB ? 4.8 : (nB ? (nB.junctionRadius || 0) : 0);
          buildGraphEdge(e.ax, e.az, e.bx, e.bz, e.width, e.style || 'city', !!e.divider, rA, rB);
        });
      }

      if (K.Perf && K.Perf.mergeStaticGroup) K.Perf.mergeStaticGroup(staticRoadBatch);

      // 7. SEAMLESS CIRCULAR ASPHALT JUNCTION APRONS AT EVERY INTERSECTION NODE (Eliminates Sharp Jagged Road Seams!)
      if (K.RoadGraph && K.RoadGraph.junctions) {
        K.RoadGraph.junctions.forEach((jn) => {
          // Skip Kalupur Tower inner circle (we build dedicated Roundabout Ring below!)
          if (Math.hypot(jn.x + 6, jn.z + 68) < 13) return;
          const jDisc = new THREE.Mesh(new THREE.CircleGeometry(jn.radius + 0.45, 28), junctionMat);
          jDisc.rotation.x = -Math.PI / 2;
          jDisc.position.set(jn.x, 0.146, jn.z);
          jDisc.receiveShadow = true;
          scene.add(jDisc);

          // Outer sidewalk apron curb ring cleanly +8mm above sidewalk slab (y = 0.068m -> ZERO Z-fighting!)
          const swApron = new THREE.Mesh(
            new THREE.CircleGeometry(jn.radius + 1.95, 28),
            sharedSwMat
          );
          swApron.rotation.x = -Math.PI / 2;
          swApron.position.set(jn.x, 0.068, jn.z);
          swApron.receiveShadow = true;
          scene.add(swApron);
        });
      }

      // 8. AUTHENTIC KALUPUR TOWER ROUNDABOUT (Smooth Circular Sidewalk Apron + Asphalt Ring + Crisp Dashed Lane Ring!)
      const rbOuterSw = new THREE.Mesh(new THREE.RingGeometry(16.0, 18.8, 48), sharedSwMat);
      rbOuterSw.rotation.x = -Math.PI / 2;
      rbOuterSw.position.set(-6, 0.068, -68);
      rbOuterSw.receiveShadow = true;
      scene.add(rbOuterSw);

      const rbRing = new THREE.Mesh(new THREE.RingGeometry(5.2, 16.4, 48), junctionMat);
      rbRing.rotation.x = -Math.PI / 2;
      rbRing.position.set(-6, 0.146, -68);
      rbRing.receiveShadow = true;
      scene.add(rbRing);

      const rbLaneDash = new THREE.Mesh(
        new THREE.RingGeometry(10.55, 10.88, 48),
        new THREE.MeshBasicMaterial({ color: 0xF1F5F9, transparent: true, opacity: 0.76, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })
      );
      rbLaneDash.rotation.x = -Math.PI / 2;
      rbLaneDash.position.set(-6, 0.162, -68);
      scene.add(rbLaneDash);

      if (K.Cinematic && K.Cinematic.buildWetRoadOverlay) K.Cinematic.buildWetRoadOverlay('ahmedabad', scene);

      const rbIslandKerb = new THREE.Mesh(
        new THREE.TorusGeometry(5.25, 0.26, 8, 32),
        new THREE.MeshStandardMaterial({ color: 0xD95D39, roughness: 0.65 })
      );
      rbIslandKerb.rotation.x = Math.PI / 2;
      rbIslandKerb.position.set(-6, 0.24, -68);
      scene.add(rbIslandKerb);

      // 9. Crisp Thermoplastic Zebra Crossings + White STOP Lines (y = 0.146 -> 100% visible above junctions!)
      const addZebra = (x, z, rotY, w = 11) => {
        const g = new THREE.Group();
        g.position.set(x, 0.164, z);
        g.rotation.y = rotY;
        const stripMat = new THREE.MeshBasicMaterial({ color: 0xF1F5F9, transparent: true, opacity: 0.86, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
        for (let sx = -w / 2 + 0.6; sx < w / 2; sx += 1.35) {
          const s = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 2.9), stripMat);
          s.rotation.x = -Math.PI / 2;
          s.position.x = sx;
          g.add(s);
        }
        const stopLine = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, 0.36), stopBarMat);
        stopLine.rotation.x = -Math.PI / 2;
        stopLine.position.z = 2.25;
        g.add(stopLine);
        scene.add(g);
      };
      addZebra(174, 2, 0, 15);
      addZebra(174, 30, 0, 15);
      addZebra(160, 16, Math.PI / 2, 12);
      addZebra(-49, -16, 0.68, 10);
      addZebra(-44, 145, 0, 10);
      addZebra(-18, -55, 0.68, 9.5);
      addZebra(62, 123, Math.PI / 2 - 0.08, 11);
      addZebra(-244, 132, 0, 14);
      addZebra(-244, 36, 0, 14);
      addZebra(-462, 132, 0, 14);

      // 100% Sidewalk-Aligned AMTS / BRTS Bus Shelters (ZERO Asphalt Overlap!)
      this.buildAMTSBusShelter(scene, 131, -104, Math.PI / 2 + 0.25, 'KALUPUR BRTS / AMTS');
      this.buildAMTSBusShelter(scene, 148, -50, Math.PI / 2 + 0.25, 'KALUPUR STATION RD');
      this.buildAMTSBusShelter(scene, 188, -42, -Math.PI / 2 + 0.2, 'AHMEDABAD JN BAY');
      this.buildAMTSBusShelter(scene, 138, 84, Math.PI * 0.75, 'REID RD · REVDI BAZAR');
      this.buildAMTSBusShelter(scene, 95, 124, -Math.PI / 4, 'PANCHKUVA DARWAZA');

      // Dedicated Fenced Janmarg BRTS Central-Island Bus Shelters (Along 17.5m BRTS Corridors!)
      const brtsList = (K.MapData && K.MapData.data && K.MapData.data.brtsStations) ? K.MapData.data.brtsStations : [];
      brtsList.forEach((st) => this.buildBRTSStation(scene, st));

      // 100% Sidewalk-Aligned Bilingual Street Name Signs (ZERO Asphalt Overlap!)
      this.addStreetSign(scene, 162, 26, 'KALUPUR RD · કાલુપુર રોડ');
      this.addStreetSign(scene, -79, 4, 'TANKSHAL RD · ટંકશાળ રોડ');
      this.addStreetSign(scene, -18, 120, 'GANDHI RD · ગાંધી રોડ');
      this.addStreetSign(scene, -28, -94, 'PANCHPATTI · CHOKHA BAZAR');
      this.addStreetSign(scene, 116, 74, 'REID RD / SINDHI MARKET');
      this.addStreetSign(scene, 152, 176, 'JHULTA MINARA RD');
      this.addStreetSign(scene, -202, 28, 'JAYANTI DALAL RD');
      this.addStreetSign(scene, -233, 134, 'RIVERFRONT EAST · GANDHI BRIDGE');

      // Warm Old City Heritage Street Lamps along Major Kalupur Arterials (Strictly on Sidewalks!)
      const lampPoleM = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.82, roughness: 0.28 });
      const lampBulbM = new THREE.MeshBasicMaterial({ color: 0xFEF08A });
      const addOldCityLamp = (lx, lz, rotY) => {
        const lg = new THREE.Group(); lg.position.set(lx, 0, lz); lg.rotation.y = rotY;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.2, 7), lampPoleM); p.position.y = 3.1; lg.add(p);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.10, 0.10), lampPoleM); arm.position.set(0.7, 6.1, 0); lg.add(arm);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), lampBulbM); b.position.set(1.4, 6.0, 0); lg.add(b);
        const h = T.createGlowSprite('#FDE68A'); h.scale.set(4.5, 4.5, 1); h.position.set(1.4, 6.0, 0); lg.add(h);
        this.shopGlows.push(h);
        scene.add(lg);
      };
      [
        [145, -72, 0], [186, -26, Math.PI], [186, 42, Math.PI], [164, 84, 0],
        [-112, -22, Math.PI / 2], [20, 12, -Math.PI / 2], [86, 20, -Math.PI / 2],
        [-115, 127, Math.PI / 2], [18, 138, -Math.PI / 2], [-42, -46, 0], [42, -98, 0]
      ].forEach(([lx, lz, r]) => addOldCityLamp(lx, lz, r));

      this.buildSpeedBreaker(scene, 175, 48, 0, 14, 1.3);
      this.buildSpeedBreaker(scene, 18, 0, Math.PI / 2 - 0.14, 11, 1.3);
      this.buildSpeedBreaker(scene, -112, -8, Math.PI / 2 - 0.08, 11, 1.3);
      this.buildSpeedBreaker(scene, -30, 130, Math.PI / 2 - 0.08, 11, 1.3);

      this.buildStuntRamp(scene, 168, -10, 0, 2.3, 4.0, 1.6);
      this.buildStuntRamp(scene, -106, 56, 0.7, 2.3, 4.0, 1.5);

      for (let z = -110; z <= 155; z += 44) this.addStreetLamp(scene, 163, z);
      for (let x = -195; x <= 145; x += 48) {
        this.addStreetLamp(scene, x, 10);
        this.addStreetLamp(scene, x, 120);
      }
    },

    buildSpeedBreaker(scene, x, z, rotY, width, length) {
      // Multi-Bar Thermoplastic Yellow/Black Ahmedabad Speed Breaker + Advance Rumble Strips!
      const tex = K.Textures.makeCanvasTexture(128, 32, (ctx, W, H) => {
        for (let ix = 0; ix < W; ix += 16) {
          ctx.fillStyle = (ix / 16) % 2 === 0 ? '#FACC15' : '#18181B';
          ctx.fillRect(ix, 0, 16, H);
        }
      }, 'amd_speedbreaker_v70');
      const g = new THREE.Group(); g.position.set(x, 0.135, z); g.rotation.y = rotY;
      const bump = new THREE.Mesh(new THREE.BoxGeometry(width, 0.15, length), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 }));
      bump.receiveShadow = true; g.add(bump);
      const rumMat = new THREE.MeshBasicMaterial({ color: 0xFACC15 });
      [-1.55, 1.55].forEach((rz) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.04, 0.24), rumMat);
        strip.position.set(0, 0.02, rz); g.add(strip);
      });
      scene.add(g);
      K.Physics.speedBreakers.push({ x, z, radius: Math.max(width, length) * 0.52 });
    },

    // Authentic Ahmedabad Central-Island Fenced Janmarg BRTS Bus Station!
    buildBRTSStation(scene, st) {
      const g = new THREE.Group(); g.position.set(st.x, 0.13, st.z); g.rotation.y = st.rotY || 0;
      const platMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.72 });
      const blueSteel = new THREE.MeshStandardMaterial({ color: 0x0369A1, metalness: 0.75, roughness: 0.28 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.65 });
      const orangeTrim = new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.32 });

      // Compact 2.1m Central Island Boarding Platform (Leaves 7.7m clear road on BOTH sides!)
      const plat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 12.6), platMat);
      plat.position.y = 0.21; plat.receiveShadow = true; g.add(plat);
      // Curved Sleek Blue/White Roof Canopy + Steel Columns
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 13.0), blueSteel);
      roof.position.y = 3.25; roof.castShadow = true; g.add(roof);
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.14, 13.06), orangeTrim);
      fascia.position.y = 3.12; g.add(fascia);
      [-5.6, -1.8, 1.8, 5.6].forEach((pz) => {
        [-0.92, 0.92].forEach((px) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.9, 8), blueSteel);
          col.position.set(px, 1.78, pz); g.add(col);
        });
      });
      // Fenced Glass Sliding Boarding Doors & Safety Railings along Both Sides
      [-0.98, 0.98].forEach((gx) => {
        const glassWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.7, 9.6), glassMat);
        glassWall.position.set(gx, 1.25, 0); g.add(glassWall);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 12.2), blueSteel);
        rail.position.set(gx, 1.05, 0); g.add(rail);
      });
      // Glowing Bilingual JANMARG BRTS LED Boards (Front, Back & Both Sides)
      const boardF = K.Textures.createShopBoard(st.name, st.gu, '#090D16', '#38BDF8', 2.4, 0.62);
      boardF.position.set(0, 3.62, 6.52); g.add(boardF);
      const boardB = boardF.clone(); boardB.position.z = -6.52; boardB.rotation.y = Math.PI; g.add(boardB);
      const glow = K.Textures.createGlowSprite('#38BDF8');
      glow.scale.set(4.5, 2.8, 1); glow.position.set(0, 2.8, 0); g.add(glow);
      this.shopGlows.push(glow);
      scene.add(g);
      K.Physics.addStaticBox(st.x, st.z, 2.1, 12.4, 3.4);
    },

    buildStuntRamp(scene, x, z, rotY, w, l, h) {
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, l), new THREE.MeshStandardMaterial({ color: 0xE29B47, roughness: 0.55, metalness: 0.35 }));
      ramp.position.set(x, h * 0.42, z); ramp.rotation.set(-0.34, rotY, 0, 'YXZ'); ramp.castShadow = true; scene.add(ramp);
      K.Physics.stuntRamps.push({ x, z, radius: Math.max(w, l) * 0.65, launchVy: 9.2, dirX: Math.sin(rotY), dirZ: Math.cos(rotY) });
    },

    addStreetLamp(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.8, 8), new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.75, roughness: 0.35 }));
      pole.position.y = 3.4; pole.castShadow = true; g.add(pole);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0xFDE68A }));
      bulb.position.set(0, 6.85, 0); g.add(bulb);
      const halo = K.Textures.createGlowSprite('#FDE047');
      halo.position.set(0, 6.85, 0); g.add(halo);
      this.lampHalos.push(halo);
      scene.add(g);
      K.Physics.addStaticCircle(x, z, 0.24);
    },

    buildAMTSBusShelter(scene, x, z, rotY, label) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x1D4ED8, roughness: 0.4, metalness: 0.65 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.5, metalness: 0.4 });
      const benchMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.5, metalness: 0.5 });
      const back = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.5, 0.12), steelMat); back.position.set(0, 1.35, -0.75); back.castShadow = true; g.add(back);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 1.9), roofMat); roof.position.set(0, 2.65, 0); roof.castShadow = true; g.add(roof);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.55), benchMat); bench.position.set(0, 0.52, -0.35); g.add(bench);
      [-2.0, 2.0].forEach((px) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), steelMat); p.position.set(px, 1.3, 0.75); g.add(p); });
      const board = K.Textures.createShopBoard(label, 'AMTS બસ સ્ટોપ', '#1E3A8A', '#FACC15', 4.2, 0.75);
      board.position.set(0, 2.95, 0.92); g.add(board);
      scene.add(g); K.Physics.addStaticCircle(x, z, 1.5);
    },

    addStreetSign(scene, x, z, text) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 8), new THREE.MeshStandardMaterial({ color: 0x64748B, metalness: 0.7, roughness: 0.4 }));
      pole.position.y = 1.7; g.add(pole);
      const plate = K.Textures.createShopBoard(text, '', '#1D4ED8', '#FFFFFF', 3.4, 0.65);
      plate.position.set(0, 3.3, 0.08); g.add(plate);
      const plateBack = plate.clone(); plateBack.position.set(0, 3.3, -0.08); plateBack.rotation.y = Math.PI; g.add(plateBack);
      scene.add(g); K.Physics.addStaticCircle(x, z, 0.18);
    },

    // NEW LANDMARK 1: Jhulta Minara (Sidi Bashir Mosque) with Interactive Shaking Minarets
    buildJhultaMinara(scene, x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const stoneMat = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#C28D5B'), roughness: 0.85 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x8F562C, roughness: 0.8 });

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(20, 0.6, 26), new THREE.MeshStandardMaterial({ color: 0x9C8978, roughness: 0.88 }));
      plinth.position.y = 0.3; plinth.receiveShadow = true; g.add(plinth);

      // Connecting carved sandstone arch bridge between the twin shaking minarets
      const archWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.6, 10), stoneMat);
      archWall.position.set(0, 4.4, 0); archWall.castShadow = true; g.add(archWall);

      [-6.5, 6.5].forEach((mz, idx) => {
        const pivot = new THREE.Group();
        pivot.position.set(0, 0.6, mz);

        const base = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, 5.5, 12), stoneMat);
        base.position.y = 2.75; base.castShadow = true; pivot.add(base);

        // 3 carved cantilevered balconies
        [5.6, 11.2, 16.8].forEach((by, bIdx) => {
          const r = 2.4 - bIdx * 0.25;
          const balc = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.55, r + 0.35, 0.65, 14), trimMat);
          balc.position.y = by; balc.castShadow = true; pivot.add(balc);
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.18, r, 5.0, 12), stoneMat);
          shaft.position.y = by + 2.7; shaft.castShadow = true; pivot.add(shaft);
        });

        const dome = new THREE.Mesh(new THREE.SphereGeometry(1.65, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), trimMat);
        dome.position.y = 22.0; dome.castShadow = true; pivot.add(dome);

        g.add(pivot);
        this.minarets.push({ pivot, phase: idx * 0.55 });
        K.Physics.addStaticCircle(x, z + mz, 2.8);
      });

      const board = K.Textures.createShopBoard('JHULTA MINARA · SIDI BASHIR', 'ઝૂલતા મિનારા · SHAKING MINARETS', '#1E150F', '#F59E0B', 13, 2.3);
      board.position.set(-10.2, 6.2, 0);
      board.rotation.y = -Math.PI / 2;
      g.add(board);

      scene.add(g);
      K.Physics.addStaticBox(x, z, 3.6, 10.5);
    },

    triggerMinaretShake() {
      this.minaretShakeTimer = 7.5;
      K.UI.showToast('Jhulta Minara resonating! Watch the twin sandstone minarets sway together!');
    },

    // NEW LANDMARK 2: Sindhi Market (off Revdi Bazar)
    buildSindhiMarket(scene, x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const tex = K.Textures.createOldCityBuildingTexture('#3B2F4A', '#DB2777', '#FDE68A');

      [-9.5, 9.5].forEach((dz) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(26, 11, 7.5), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 }));
        wing.position.set(0, 5.5, dz); wing.castShadow = true; wing.receiveShadow = true; g.add(wing);
        K.Physics.addStaticBox(x, z + dz, 26, 7.5);
      });

      // Colorful Overhead Bazaar Fabric Canopies
      const canopyColors = [0xEC4899, 0xF59E0B, 0x06B6D4, 0xA855F7];
      for (let cx = -10; cx <= 10; cx += 5) {
        const cloth = new THREE.Mesh(
          new THREE.PlaneGeometry(4.6, 12),
          new THREE.MeshStandardMaterial({ color: canopyColors[Math.abs(cx / 5) % 4], roughness: 0.85, side: THREE.DoubleSide })
        );
        cloth.rotation.x = Math.PI / 2;
        cloth.position.set(cx, 5.2, 0);
        g.add(cloth);
      }

      const archSign = K.Textures.createShopBoard('SINDHI MARKET · REVDI BAZAR', 'સિંધી માર્કેટ · કાપડ અને સાડી બજાર', '#1F1024', '#FB7185', 11.5, 2.2);
      archSign.position.set(-13.2, 7.2, 0);
      archSign.rotation.y = -Math.PI / 2;
      g.add(archSign);

      scene.add(g);
    },

    // NEW LANDMARK 3: Kalupur Chokha Bazar & Shak Market (North Hub)
    buildChokhaAndShakMarket(scene, x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const bazarTex = K.Textures.createOldCityBuildingTexture('#3F3F36', '#15803D', '#FEF08A');

      const hall = new THREE.Mesh(new THREE.BoxGeometry(44, 10.5, 13), new THREE.MeshStandardMaterial({ map: bazarTex, roughness: 0.78 }));
      hall.position.set(0, 5.25, -10); hall.castShadow = true; hall.receiveShadow = true; g.add(hall);
      K.Physics.addStaticBox(x, z - 10, 44, 13);

      // Green Vegetable Market Shed Roof & Rice Sacks (Chokha Bazar)
      const shed = new THREE.Mesh(new THREE.BoxGeometry(38, 0.35, 9), new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.65 }));
      shed.position.set(0, 4.4, 0.5); shed.castShadow = true; g.add(shed);

      const sackMat = new THREE.MeshStandardMaterial({ color: 0xD6C3A5, roughness: 0.92 });
      const vegColors = [0x22C55E, 0xEF4444, 0xF97316, 0xEAB308];
      for (let i = 0; i < 8; i++) {
        const sx = -15 + i * 4.2;
        const sack = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 1.05, 10), i < 4 ? sackMat : new THREE.MeshStandardMaterial({ color: vegColors[i % 4], roughness: 0.75 }));
        sack.position.set(sx, 0.62, -1.8);
        sack.castShadow = true;
        g.add(sack);
        K.Physics.props.push({ mesh: sack, pos: new THREE.Vector3(x + sx, 0.62, z - 1.8), vel: new THREE.Vector3(), r: 0.58, spin: 0 });
      }

      const sign = K.Textures.createShopBoard('KALUPUR CHOKHA & SHAK MARKET', 'કાલુપુર ચોખા બજાર · શાક માર્કેટ', '#0F2217', '#4ADE80', 16, 2.6);
      sign.position.set(0, 7.6, -3.2);
      g.add(sign);

      scene.add(g);
    },

    // =========================================================================
    // FULL 360° MAP-BORDER EXPRESS RAILWAY LOOP (3.11 KM + 2 SABARMATI BRIDGES!)
    // =========================================================================
    getRailBridgeHeight(x, z) {
      // Elevated Steel Truss Bridges over Sabarmati River at North (z=-176) & South (z=232) crossings!
      const onNorthRiver = Math.abs(z + 176) < 12;
      const onSouthRiver = Math.abs(z - 232) < 12;
      if (!onNorthRiver && !onSouthRiver) return 0.08;
      if (x >= -426 && x <= -274) return 2.85;
      if (x > -274 && x < -244) {
        const f = (x - (-244)) / (-274 - (-244));
        return 0.08 + 2.77 * 0.5 * (1 - Math.cos(f * Math.PI));
      }
      if (x < -426 && x > -456) {
        const f = (x - (-456)) / (-426 - (-456));
        return 0.08 + 2.77 * 0.5 * (1 - Math.cos(f * Math.PI));
      }
      return 0.08;
    },

    buildBorderRailwayLoop(scene) {
      const corners = K.BORDER_RAIL_CORNERS || [
        { x: 217, z: -176 }, { x: -504, z: -176 }, { x: -504, z: 232 }, { x: 128, z: 232 },
        { x: 128, z: 446 }, { x: 456, z: 446 }, { x: 456, z: 172 }, { x: 217, z: 172 }
      ];

      // 1. Build Smooth Rounded-Corner Closed Polyline (18m fillet radius at every bend!)
      const rawPts = [];
      const radius = 18.0;
      const arcSteps = 8;
      const n = corners.length;
      for (let i = 0; i < n; i++) {
        const prev = corners[(i - 1 + n) % n];
        const cur = corners[i];
        const nxt = corners[(i + 1) % n];
        const v1x = prev.x - cur.x, v1z = prev.z - cur.z;
        const v2x = nxt.x - cur.x, v2z = nxt.z - cur.z;
        const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
        const r = Math.min(radius, l1 * 0.35, l2 * 0.35);
        const ax = cur.x + (v1x / l1) * r, az = cur.z + (v1z / l1) * r;
        const bx = cur.x + (v2x / l2) * r, bz = cur.z + (v2z / l2) * r;
        for (let s = 0; s <= arcSteps; s++) {
          const t = s / arcSteps, mt = 1 - t;
          const qx = mt * mt * ax + 2 * mt * t * cur.x + t * t * bx;
          const qz = mt * mt * az + 2 * mt * t * cur.z + t * t * bz;
          rawPts.push({ x: qx, z: qz });
        }
      }

      // Subdivide straight stretches over river bridges (~10m steps) so track hugs bridge ramps smoothly!
      const pts = [];
      for (let i = 0; i < rawPts.length; i++) {
        const a = rawPts[i], b = rawPts[(i + 1) % rawPts.length];
        const segLen = Math.hypot(b.x - a.x, b.z - a.z);
        if (segLen < 0.25) continue;
        const isRiverEdge = (Math.abs(a.z + 176) < 12 && Math.abs(b.z + 176) < 12) || (Math.abs(a.z - 232) < 12 && Math.abs(b.z - 232) < 12);
        const stepSize = isRiverEdge ? 10 : 48;
        const subs = Math.max(1, Math.ceil(segLen / stepSize));
        for (let k = 0; k < subs; k++) {
          const f = k / subs;
          const px = a.x + (b.x - a.x) * f;
          const pz = a.z + (b.z - a.z) * f;
          pts.push({ x: px, y: this.getRailBridgeHeight(px, pz), z: pz });
        }
      }

      const cumDist = [0];
      let totalLen = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        totalLen += Math.hypot(b.x - a.x, b.z - a.z);
        cumDist.push(totalLen);
      }

      this.railLoop = { pts, cumDist, totalLen };

      // 2. Render Crisp Ballast + Timber Sleeper Trackbed + Twin Steel Rails (Pooled Materials -> Zero Phone Heat!)
      const ballastBaseTex = K.Textures.makeCanvasTexture(128, 128, (ctx, W, H) => {
        ctx.fillStyle = '#3B3632';
        ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 240; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#4D4742' : '#2C2825';
          ctx.fillRect((i * 37) % W, (i * 53) % H, 3, 3);
        }
        for (let y = 8; y < H; y += 32) {
          ctx.fillStyle = '#5C3A21';
          ctx.fillRect(10, y, W - 20, 11);
          ctx.fillStyle = '#94A3B8';
          ctx.fillRect(26, y + 2, 10, 7);
          ctx.fillRect(W - 36, y + 2, 10, 7);
        }
      }, 'rail_ballast_sleeper_tex');
      ballastBaseTex.wrapS = ballastBaseTex.wrapT = THREE.RepeatWrapping;

      const railSteelMat = K.Perf ? K.Perf.getMat('railSteelMat', () => new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.88, roughness: 0.22 })) : new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.88, roughness: 0.22 });
      const oheMastMat = K.Perf ? K.Perf.getMat('railOheMat', () => new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.36 })) : new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.36 });
      const oheGeo = new THREE.BoxGeometry(0.24, 7.6, 0.24);
      const oheArmGeo = new THREE.BoxGeometry(3.2, 0.16, 0.16);

      const sharedBallastMat = new THREE.MeshStandardMaterial({ map: ballastBaseTex, roughness: 0.90 });
      const railBatch = new THREE.Group();
      scene.add(railBatch);

      let mastAccum = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        const horiz = Math.hypot(dx, dz);
        const len3 = Math.hypot(horiz, dy);
        if (horiz < 0.2) continue;

        const mx = (a.x + b.x) * 0.5, my = (a.y + b.y) * 0.5, mz = (a.z + b.z) * 0.5;
        const yaw = Math.atan2(dx, dz);
        const pitch = -Math.atan2(dy, horiz);

        const segGrp = new THREE.Group();
        segGrp.position.set(mx, my, mz);
        segGrp.rotation.set(pitch, yaw, 0, 'YXZ');

        const bedGeo = new THREE.BoxGeometry(4.6, 0.20, len3 + 0.35);
        const repZ = Math.max(1, Math.round(len3 / 3.2));
        const bUv = bedGeo.attributes && bedGeo.attributes.uv;
        if (bUv) { for (let u = 0; u < bUv.count; u++) bUv.setY(u, bUv.getY(u) * repZ); }
        const bed = new THREE.Mesh(bedGeo, sharedBallastMat);
        bed.position.y = 0.04;
        bed.receiveShadow = true;
        segGrp.add(bed);

        [-1.35, 1.35].forEach((rx) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, len3 + 0.35), railSteelMat);
          rail.position.set(rx, 0.20, 0);
          segGrp.add(rail);
        });
        railBatch.add(segGrp);

        mastAccum += horiz;
        if (mastAccum >= 68) {
          mastAccum = 0;
          const insideMainStn = Math.abs(mx - 217) < 8 && mz > -40 && mz < 130;
          if (!insideMainStn) {
            const mast = new THREE.Mesh(oheGeo, oheMastMat);
            mast.position.set(mx + Math.cos(yaw) * 2.8, my + 3.8, mz - Math.sin(yaw) * 2.8);
            const arm = new THREE.Mesh(oheArmGeo, oheMastMat);
            arm.position.set(mx + Math.cos(yaw) * 1.3, my + 7.2, mz - Math.sin(yaw) * 1.3);
            arm.rotation.y = yaw;
            railBatch.add(mast, arm);
          }
        }
      }
      if (K.Perf && K.Perf.mergeStaticGroup) K.Perf.mergeStaticGroup(railBatch);

      // 3. Build 2 Iconic Sabarmati River Steel Truss Railway Bridges (North z=-176 & South z=232!)
      const bridgeDeckMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.35 });
      const trussMat = new THREE.MeshStandardMaterial({ color: 0xB91C1C, roughness: 0.45, metalness: 0.65 });
      const pierMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.84 });

      [-176, 232].forEach((bz) => {
        const bGrp = new THREE.Group();
        bGrp.position.set(-350, 0, bz);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(156, 0.65, 7.6), bridgeDeckMat);
        deck.position.y = 2.48; deck.receiveShadow = true; bGrp.add(deck);

        [-64, -32, 0, 32, 64].forEach((px) => {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 7.2, 6.2), pierMat);
          pier.position.set(px, -1.1, 0); bGrp.add(pier);
        });

        [-3.55, 3.55].forEach((tz) => {
          const topChord = new THREE.Mesh(new THREE.BoxGeometry(156, 0.32, 0.32), trussMat);
          topChord.position.set(0, 7.4, tz); bGrp.add(topChord);
          for (let px = -72; px <= 72; px += 12) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.8, 0.28), trussMat);
            post.position.set(px, 5.0, tz); bGrp.add(post);
            if (px < 72) {
              const diag = new THREE.Mesh(new THREE.BoxGeometry(0.22, 6.4, 0.22), trussMat);
              diag.position.set(px + 6, 5.0, tz);
              diag.rotation.z = (px / 12) % 2 === 0 ? 0.65 : -0.65;
              bGrp.add(diag);
            }
          }
        });
        for (let px = -72; px <= 72; px += 24) {
          const tie = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 7.4), trussMat);
          tie.position.set(px, 7.4, 0); bGrp.add(tie);
        }
        const brSign = K.Textures.createShopBoard('SABARMATI RAIL BRIDGE', 'AHMEDABAD BORDER EXPRESS', '#111113', '#E85D04', 8.5, 1.35);
        brSign.position.set(78.2, 6.6, 0); brSign.rotation.y = Math.PI / 2; bGrp.add(brSign);
        scene.add(bGrp);
      });

      // 4. Build 3 Scenic Border Halt Platforms (Flower Park West, Manek Chowk South, Kankaria Lake South!)
      const haltDeckMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.85 });
      const haltRoofMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, metalness: 0.55, roughness: 0.45 });
      (K.BORDER_RAIL_STATIONS || []).forEach((st) => {
        const sg = new THREE.Group();
        sg.position.set(st.x, 0, st.z);
        sg.rotation.y = st.rotY || 0;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(36, 0.55, 5.4), haltDeckMat);
        deck.position.y = 0.28; deck.receiveShadow = true; sg.add(deck);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(24, 0.26, 4.6), haltRoofMat);
        roof.position.y = 4.5; sg.add(roof);
        [-10, 0, 10].forEach((px) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8), oheMastMat);
          col.position.set(px, 2.35, -1.6); sg.add(col);
        });
        const board = K.Textures.createShopBoard(st.name, st.sub, '#111113', '#E85D04', 9.2, 1.5);
        board.position.set(0, 3.6, 2.1); sg.add(board);
        scene.add(sg);
      });
    },

    // Sample Exact Smooth Position, Elevation, Yaw & Pitch along the 3.11 km Closed Border Railway Loop!
    sampleRailLoop(s) {
      const rl = this.railLoop;
      if (!rl || !rl.totalLen) return { x: 217, y: 0.08, z: 48, yaw: Math.PI, pitch: 0, dx: 0, dz: -1 };
      const total = rl.totalLen;
      const d = ((s % total) + total) % total;
      let lo = 0, hi = rl.pts.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (rl.cumDist[mid] <= d) lo = mid;
        else hi = mid - 1;
      }
      const a = rl.pts[lo];
      const b = rl.pts[(lo + 1) % rl.pts.length];
      const segLen = Math.max(0.0001, rl.cumDist[lo + 1] - rl.cumDist[lo]);
      const f = Math.max(0, Math.min(1, (d - rl.cumDist[lo]) / segLen));
      const x = a.x + (b.x - a.x) * f;
      const y = a.y + (b.y - a.y) * f;
      const z = a.z + (b.z - a.z) * f;
      const dx = (b.x - a.x) / segLen;
      const dy = (b.y - a.y) / segLen;
      const dz = (b.z - a.z) / segLen;
      return { x, y, z, yaw: Math.atan2(dx, dz), pitch: -Math.atan2(dy, 1.0), dx, dz };
    },

    findNearestRailS(tx, tz) {
      const rl = this.railLoop;
      if (!rl) return 0;
      let bestS = 0, bestD = Infinity;
      for (let i = 0; i < rl.pts.length; i++) {
        const a = rl.pts[i], b = rl.pts[(i + 1) % rl.pts.length];
        const abx = b.x - a.x, abz = b.z - a.z;
        const l2 = abx * abx + abz * abz || 1;
        const f = Math.max(0, Math.min(1, ((tx - a.x) * abx + (tz - a.z) * abz) / l2));
        const px = a.x + abx * f, pz = a.z + abz * f;
        const d = Math.hypot(tx - px, tz - pz);
        if (d < bestD) {
          bestD = d;
          bestS = rl.cumDist[i] + Math.sqrt(l2) * f;
        }
      }
      return bestS;
    },

    positionExpressTrain(s) {
      const tr = this.trainObj;
      if (!tr || !this.railLoop) return;
      const total = this.railLoop.totalLen;
      tr.railS = ((s % total) + total) % total;

      // Position WAP-7 Locomotive cleanly on the steel rails
      const head = this.sampleRailLoop(tr.railS);
      tr.position.set(head.x, head.y, head.z);
      tr.rotationY = head.yaw;
      tr.mesh.position.set(head.x, head.y, head.z);
      tr.mesh.rotation.set(head.pitch, head.yaw, 0, 'YXZ');

      // Independently articulate all 4 LHB coaches along the exact curved spline behind the loco!
      if (tr.coaches && tr.coaches.length) {
        for (let c = 0; c < tr.coaches.length; c++) {
          const cs = this.sampleRailLoop(tr.railS - (c + 1) * 17.6);
          const cm = tr.coaches[c];
          cm.position.set(cs.x, cs.y, cs.z);
          cm.rotation.set(cs.pitch, cs.yaw, 0, 'YXZ');
        }
      }
    },

    // Ahmedabad Junction Railway Station + Accessible Platform 1 + Drivable Border Loop Express Train
    buildKalupurRailwayStation(scene, x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const redBrick = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#A3422D'), roughness: 0.84 });
      const buffTrim = new THREE.MeshStandardMaterial({ color: 0xE5D3B3, roughness: 0.78 });
      const shedMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.55, roughness: 0.5 });

      // North & South station wings with open central concourse gap so players walk onto Platform 1!
      const wingN = new THREE.Mesh(new THREE.BoxGeometry(11, 14, 50), redBrick);
      wingN.position.set(-2, 7, -36); wingN.castShadow = true; wingN.receiveShadow = true; g.add(wingN);
      const wingS = new THREE.Mesh(new THREE.BoxGeometry(11, 14, 48), redBrick);
      wingS.position.set(-2, 7, 36); wingS.castShadow = true; wingS.receiveShadow = true; g.add(wingS);

      // Concourse overhead arch spanning the Platform 1 walk-through entrance
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(11.4, 5.5, 24), redBrick);
      bridge.position.set(-2, 11.2, 0); bridge.castShadow = true; g.add(bridge);

      [-46, -20, 0, 20, 46].forEach((dz, idx) => {
        const towerH = idx === 2 ? 24 : 19;
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, towerH, 12), redBrick);
        tower.position.set(-7.6, towerH / 2, dz); tower.castShadow = true; g.add(tower);
        const cupola = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), buffTrim);
        cupola.position.set(-7.6, towerH, dz); g.add(cupola);
      });

      const sign = K.Textures.createShopBoard('AHMEDABAD JUNCTION · PLATFORM 1', 'અમદાવાદ જંક્શન · DRIVE EXPRESS TRAIN', '#111827', '#60A5FA', 18, 3.0);
      sign.position.set(-8.0, 11.8, 0); sign.rotation.y = -Math.PI / 2; g.add(sign);

      // Platform 1 Concrete Boarding Deck
      const platDeck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.55, 165), new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.85 }));
      platDeck.position.set(6.5, 0.28, -4); platDeck.receiveShadow = true; g.add(platDeck);

      const platShed = new THREE.Mesh(new THREE.BoxGeometry(11, 0.35, 150), shedMat);
      platShed.position.set(11.5, 7.6, -4); g.add(platShed);

      // Multi-Track Eastern Rail Yard
      const railMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.85, roughness: 0.25 });
      const oheMat = new THREE.MeshStandardMaterial({ color: 0x64748B, metalness: 0.75, roughness: 0.35 });
      [11.4, 14.6, 18.8, 22.0, 26.2, 29.4].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 410), railMat);
        rail.position.set(rx, 0.14, -10); g.add(rail);
      });

      for (let oz = -180; oz <= 150; oz += 45) {
        const gantry = new THREE.Mesh(new THREE.BoxGeometry(22, 0.28, 0.28), oheMat);
        gantry.position.set(20.5, 8.2, oz); g.add(gantry);
        [10.2, 30.8].forEach((gx) => {
          const mast = new THREE.Mesh(new THREE.BoxGeometry(0.32, 8.4, 0.32), oheMat);
          mast.position.set(gx, 4.2, oz); g.add(mast);
        });
      }

      // Drivable Articulated WAP-7 Border Express Train on Track 1 (world x = 217, z = 48 -> Full 3.11 km Border Loop!)
      const trainMesh = K.Vehicles.buildExpressTrainMesh({ articulated: true });
      scene.add(trainMesh);
      const coaches = (trainMesh.userData && trainMesh.userData.coaches) ? trainMesh.userData.coaches : [];
      coaches.forEach((cm) => scene.add(cm));

      const startS = this.findNearestRailS(x + 13, z);
      this.trainObj = {
        type: 'Express Train',
        label: 'Ahmedabad Border Express (WAP-7)',
        city: 'ahmedabad',
        isTrain: true,
        isLoopTrain: true,
        railS: startS,
        railSpeed: 0,
        mesh: trainMesh,
        coaches,
        position: new THREE.Vector3(x + 13, 0.08, z),
        vel: new THREE.Vector3(),
        vy: 0,
        suspY: 0,
        suspVel: 0,
        rotationY: Math.PI,
        steerAngle: 0,
        maxSpeed: 38,
        accel: 16,
        mass: 50000,
        isDrifting: false,
        flatTires: false,
        lightsOn: true,
        autoCruiseSpeed: 10,
        hullCircles: [{ x: 0, z: 5.5, r: 2.2 }, { x: 0, z: 0, r: 2.2 }, { x: 0, z: -5.5, r: 2.2 }],
        driverSeat: new THREE.Vector3(0, 2.35, 5.6),
        catSeat: new THREE.Vector3(0.65, 2.45, 5.0),
        friendSeats: [new THREE.Vector3(-0.65, 2.35, 5.0), new THREE.Vector3(0, 2.35, 4.2)],
        wheels: trainMesh.userData.wheels,
        frontWheelPivots: trainMesh.userData.frontWheelPivots,
        headlights: trainMesh.userData.headlights,
        brakeLights: trainMesh.userData.brakeLights,
        lightBeams: trainMesh.userData.lightBeams
      };
      this.positionExpressTrain(startS);

      scene.add(g);
      // Colliders only on North/South station wings so Platform 1 concourse is completely walkable!
      K.Physics.addStaticBox(x - 2, z - 36, 11, 50);
      K.Physics.addStaticBox(x - 2, z + 36, 11, 48);
    },


    buildCivilHospitalOutpost(scene, x, z) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.72 });
      const redMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.4 });
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(18, 10, 14), wallMat);
      bldg.position.set(0, 5, -8); bldg.castShadow = true; bldg.receiveShadow = true; g.add(bldg);

      // Glowing Red Medical Cross
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.25), redMat);
      crossH.position.set(0, 7.6, -0.8);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.4, 0.25), redMat);
      crossV.position.set(0, 7.6, -0.8);
      g.add(crossH, crossV);

      const board = K.Textures.createShopBoard('CIVIL HOSPITAL OUTPOST', 'સિવિલ હોસ્પિટલ · HEAL & ARMOR [T]', '#1E1B1B', '#EF4444', 14, 2.2);
      board.position.set(0, 4.4, -0.75);
      g.add(board);

      const healRing = new THREE.Mesh(
        new THREE.RingGeometry(2.6, 3.4, 24),
        new THREE.MeshBasicMaterial({ color: 0x22C55E, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      healRing.rotation.x = -Math.PI / 2;
      healRing.position.set(0, 0.145, 5);
      g.add(healRing);

      scene.add(g);
      K.Physics.addStaticBox(x, z - 8, 18, 14);
    },

    buildImtiazGarage(scene, x, z) {
      const bay = new THREE.Mesh(
        new THREE.RingGeometry(2.6, 3.4, 24),
        new THREE.MeshBasicMaterial({ color: 0xFACC15, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
      );
      bay.rotation.x = -Math.PI / 2;
      bay.position.set(x - 3, 0.14, z);
      scene.add(bay);
      const board = K.Textures.createShopBoard("IMTIAZ'S GARAGE · FREE TIRE FIX", 'ઇમ્તિયાઝ ગેરેજ · ટાયર પંચર', '#111827', '#FACC15', 6.4, 1.35);
      board.position.set(x + 6, 4.2, z);
      board.rotation.y = -Math.PI / 2;
      scene.add(board);
    },

    buildKalupurTower(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const buffStone = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#C9A679'), roughness: 0.84 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0xF3EDE2, roughness: 0.75 });
      const quoinMat = new THREE.MeshStandardMaterial({ color: 0x9F5838, roughness: 0.82 });
      const archDark = new THREE.MeshStandardMaterial({ color: 0x1F1A17, roughness: 0.9 });

      const island = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.1, 0.36, 20), new THREE.MeshStandardMaterial({ color: 0x78716C, roughness: 0.9 }));
      island.position.y = 0.18; island.receiveShadow = true; g.add(island);

      [
        { y: 2.3, w: 5.4, h: 4.2 }, { y: 6.5, w: 4.8, h: 4.2 },
        { y: 10.6, w: 4.3, h: 4.0 }, { y: 14.8, w: 4.6, h: 4.4 }
      ].forEach((tr, idx) => {
        const block = new THREE.Mesh(new THREE.BoxGeometry(tr.w, tr.h, tr.w), buffStone);
        block.position.y = tr.y; block.castShadow = true; block.receiveShadow = true; g.add(block);
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(tr.w + 0.45, 0.28, tr.w + 0.45), trimMat);
        cornice.position.y = tr.y + tr.h / 2; g.add(cornice);
        const hw = tr.w / 2;
        [[-hw, -hw], [hw, -hw], [-hw, hw], [hw, hw]].forEach(([cx, cz]) => {
          const q = new THREE.Mesh(new THREE.BoxGeometry(0.42, tr.h, 0.42), quoinMat);
          q.position.set(cx, tr.y, cz); g.add(q);
        });
        if (idx < 3) {
          [[0, hw + 0.04, 0], [0, -hw - 0.04, Math.PI], [hw + 0.04, 0, Math.PI / 2], [-hw - 0.04, 0, -Math.PI / 2]].forEach(([wx, wz, ry]) => {
            const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.9), archDark);
            win.position.set(wx, tr.y, wz); win.rotation.y = ry; g.add(win);
          });
        }
      });

      const clockTex = K.Textures.makeCanvasTexture(256, 256, (ctx, W, H) => {
        ctx.fillStyle = '#FFFDF5'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 116, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#78350F'; ctx.lineWidth = 12; ctx.stroke();
        ctx.fillStyle = '#1C1917';
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(W / 2 + Math.sin(a) * 90, H / 2 - Math.cos(a) * 90, i % 3 === 0 ? 7 : 4, 0, Math.PI * 2); ctx.fill();
        }
      });
      const clockMat = new THREE.MeshBasicMaterial({ map: clockTex });
      const handMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
      [[0, 14.8, 2.34, 0], [0, 14.8, -2.34, Math.PI], [2.34, 14.8, 0, Math.PI / 2], [-2.34, 14.8, 0, -Math.PI / 2]].forEach((f) => {
        const dialGrp = new THREE.Group(); dialGrp.position.set(f[0], f[1], f[2]); dialGrp.rotation.y = f[3];
        dialGrp.add(new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.1), clockMat));
        const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.04), handMat); minHand.position.set(0, 0.42, 0.03);
        const minPivot = new THREE.Group(); minPivot.add(minHand); dialGrp.add(minPivot);
        const hrHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.04), handMat); hrHand.position.set(0, 0.28, 0.04);
        const hrPivot = new THREE.Group(); hrPivot.rotation.z = -1.1; hrPivot.add(hrHand); dialGrp.add(hrPivot);
        this.clockHands.push({ minPivot, hrPivot });
        g.add(dialGrp);
      });

      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 5.2, 4), new THREE.MeshStandardMaterial({ color: 0x7C2D12, roughness: 0.65 }));
      roof.position.y = 19.6; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2.2, 8), trimMat); spire.position.y = 23.0; g.add(spire);
      const sign = K.Textures.createShopBoard('KALUPUR TOWER · EST. 1925', 'કાલુપુર ટાવર', '#161821', '#E29B47', 6.2, 1.55);
      sign.position.set(0, 4.2, 2.85); g.add(sign);

      scene.add(g); K.Physics.addStaticBox(x, z, 6.2, 6.2);
    },

    buildSwaminarayanMandir(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const teakWood = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#9E4A24'), roughness: 0.78 });
      const paintedYellow = new THREE.MeshStandardMaterial({ color: 0xF5C35B, roughness: 0.65 });
      const paintedRed = new THREE.MeshStandardMaterial({ color: 0xB91C1C, roughness: 0.68 });
      const paintedTeal = new THREE.MeshStandardMaterial({ color: 0x0F766E, roughness: 0.65 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.75, roughness: 0.25 });

      const courtyard = new THREE.Mesh(new THREE.BoxGeometry(36, 0.48, 28), new THREE.MeshStandardMaterial({ color: 0xEAE0D0, roughness: 0.78 }));
      courtyard.position.y = 0.24; courtyard.receiveShadow = true; g.add(courtyard);
      const hall = new THREE.Mesh(new THREE.BoxGeometry(28, 9.2, 14), paintedYellow);
      hall.position.set(0, 5.1, -5); hall.castShadow = true; hall.receiveShadow = true; g.add(hall);
      for (let px = -11; px <= 11; px += 3.6) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 6.2, 10), teakWood);
        col.position.set(px, 3.6, 2.6); col.castShadow = true; g.add(col);
      }
      const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(26, 0.9, 3.2), paintedRed);
      porticoRoof.position.set(0, 6.9, 2.4); porticoRoof.castShadow = true; g.add(porticoRoof);

      [-8.2, 0, 8.2].forEach((dx, idx) => {
        const isCenter = idx === 1, shH = isCenter ? 10.5 : 7.4, shR = isCenter ? 4.2 : 3.2;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(shR * 0.78, shR, shH * 0.55, 12), paintedYellow);
        base.position.set(dx, 9.7 + shH * 0.27, -5); base.castShadow = true; g.add(base);
        const top = new THREE.Mesh(new THREE.ConeGeometry(shR * 0.78, shH * 0.52, 12), paintedRed);
        top.position.set(dx, 9.7 + shH * 0.78, -5); top.castShadow = true; g.add(top);
        const kalash = new THREE.Mesh(new THREE.SphereGeometry(isCenter ? 0.65 : 0.48, 12, 10), goldMat);
        kalash.position.set(dx, 9.7 + shH + 0.45, -5); g.add(kalash);
        if (isCenter) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.8, 6), goldMat);
          pole.position.set(0, 9.7 + shH + 2.4, -5); g.add(pole);
          const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ color: 0xF97316, side: THREE.DoubleSide }));
          flag.position.set(1.3, 9.7 + shH + 3.6, -5); this.templeFlag = flag; g.add(flag);
        }
      });

      [-4.2, 4.2].forEach((gx) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(3.6, 7.6, 4.2), paintedYellow);
        pier.position.set(gx, 4.1, 12.5); pier.castShadow = true; g.add(pier);
        const chhatri = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), paintedTeal);
        chhatri.position.set(gx, 8.8, 12.5); g.add(chhatri);
      });
      const gateArch = new THREE.Mesh(new THREE.BoxGeometry(12.2, 2.4, 4.4), paintedRed);
      gateArch.position.set(0, 7.8, 12.5); gateArch.castShadow = true; g.add(gateArch);
      const sign = K.Textures.createShopBoard('SHREE SWAMINARAYAN MANDIR KALUPUR', 'શ્રી સ્વામિનારાયણ મંદિર કાલુપુર · 1822', '#23140D', '#F5B041', 14.5, 2.5);
      sign.position.set(0, 9.6, 14.9); g.add(sign);

      scene.add(g);
      K.Physics.addStaticBox(x, z - 5, 28, 15);
      K.Physics.addStaticBox(x - 4.2, z + 12.5, 3.6, 4.2);
      K.Physics.addStaticBox(x + 4.2, z + 12.5, 3.6, 4.2);
    },

    buildPanchkuvaDarwaza(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const stoneMat = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#B87D4E'), roughness: 0.88 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x8C522B, roughness: 0.85 });
      [-12.6, -8.8, 8.8, 12.6].forEach((pz) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(4.4, 10.2, 2.0), stoneMat);
        pier.position.set(0, 5.1, pz); pier.castShadow = true; pier.receiveShadow = true; g.add(pier);
        K.Physics.addStaticBox(x, z + pz, 4.4, 2.0);
      });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.4, 26.8), stoneMat);
      lintel.position.set(0, 11.4, 0); lintel.castShadow = true; g.add(lintel);
      for (let mz = -12.0; mz <= 12.0; mz += 2.4) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 1.3), trimMat);
        merlon.position.set(0, 13.6, mz); merlon.castShadow = true; g.add(merlon);
      }
      const signW = K.Textures.createShopBoard('PANCHKUVA DARWAZA · 1871', 'પાંચકુવા દરવાજા', '#1E1610', '#E29B47', 11.5, 2.1);
      signW.position.set(-2.6, 11.4, 0); signW.rotation.y = -Math.PI / 2; g.add(signW);
      const signE = signW.clone(); signE.position.set(2.6, 11.4, 0); signE.rotation.y = Math.PI / 2; g.add(signE);
      scene.add(g);
    },

    buildTankshalCityMarket(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const marketTex = K.Textures.createOldCityBuildingTexture('#334155', '#0284C7', '#FDE68A');
      const mainHall = new THREE.Mesh(new THREE.BoxGeometry(38, 13.5, 24), new THREE.MeshStandardMaterial({ map: marketTex, roughness: 0.68 }));
      mainHall.position.y = 6.75; mainHall.castShadow = true; mainHall.receiveShadow = true; g.add(mainHall);
      const awning = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 22), new THREE.MeshStandardMaterial({ color: 0x0284C7, roughness: 0.55, metalness: 0.35 }));
      awning.position.set(-20.4, 3.8, 0); awning.rotation.z = 0.25; awning.castShadow = true; g.add(awning);
      const sign = K.Textures.createShopBoard('TANKSHAL CITY MARKET', 'હોલસેલ કાપડ બજાર · ટંકશાળ', '#0F172A', '#38BDF8', 15, 2.7);
      sign.position.set(-19.2, 8.8, 0); sign.rotation.y = -Math.PI / 2; g.add(sign);
      scene.add(g); K.Physics.addStaticBox(x, z, 38, 24);
    },

    buildHotelsAndBlocks(scene) {
      // Load Structured Ahmedabad Commercial Complexes, Shopfronts & Pol Havelis directly from K.MapData!
      const buildings = (K.MapData && K.MapData.data && K.MapData.data.buildings) ? K.MapData.data.buildings : [];

      const woodMat = new THREE.MeshStandardMaterial({ color: 0x4A2811, roughness: 0.85 });
      const acMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.5, metalness: 0.3 });
      const tankMat = new THREE.MeshStandardMaterial({ color: 0x111319, roughness: 0.65 });
      const awningColors = [0x0369A1, 0x15803D, 0xB45309, 0x991B1B];

      buildings.forEach((b, idx) => {
        const g = new THREE.Group(); g.position.set(b.x, 0, b.z);
        const tex = (b.pol && K.Textures.createPolHaveliTexture)
          ? K.Textures.createPolHaveliTexture(b.wall, '#4A2811')
          : K.Textures.createOldCityBuildingTexture(b.wall, b.shut, '#FDE68A');
        const bPbr = K.Textures.createBuildingPBRMaps();
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), new THREE.MeshStandardMaterial({
          map: tex, roughnessMap: bPbr.roughnessMap, bumpMap: bPbr.bumpMap, bumpScale: 0.065,
          roughness: 0.92, metalness: 0.08, envMapIntensity: 1.25
        }));
        mesh.position.y = b.h / 2; mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);

        // Realistic Old City Architectural Depth: Sidewalk Otla Plinth, Floor Cornices, Parapet Wall & Solar Panel!
        const trimM = K.Perf ? K.Perf.getMat('bldgTrim', () => new THREE.MeshStandardMaterial({ color: 0xD6C7B2, roughness: 0.82 })) : new THREE.MeshStandardMaterial({ color: 0xD6C7B2, roughness: 0.82 });
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.7, 0.36, b.d + 0.7), trimM);
        plinth.position.y = 0.18; plinth.receiveShadow = true; g.add(plinth);
        for (let fy = 4.2; fy < b.h - 0.5; fy += 4.0) {
          const ledge = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.45, 0.24, b.d + 0.45), trimM);
          ledge.position.y = fy; g.add(ledge);
        }
        const parapet = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.55, 0.95, b.d + 0.55), trimM);
        parapet.position.y = b.h + 0.45; parapet.castShadow = true; g.add(parapet);
        const mumty = new THREE.Mesh(new THREE.BoxGeometry(Math.min(4.2, b.w * 0.28), 2.3, Math.min(3.6, b.d * 0.28)), trimM);
        mumty.position.set(-b.w * 0.22, b.h + 1.55, -b.d * 0.18); g.add(mumty);

        // Overhead Sintex Water Tank + Rooftop Solar Array
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.5, 12), tankMat);
        tank.position.set(b.w * 0.25, b.h + 1.45, -b.d * 0.2); g.add(tank);
        if (idx % 2 === 0) {
          const solar = new THREE.Mesh(
            new THREE.BoxGeometry(Math.min(4.8, b.w * 0.32), 0.12, 2.4),
            K.Perf ? K.Perf.getMat('solarMat', () => new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.85, roughness: 0.18 })) : new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.85, roughness: 0.18 })
          );
          solar.position.set(-b.w * 0.2, b.h + 1.25, 0); solar.rotation.x = 0.28; g.add(solar);
        }

        const awnMat = new THREE.MeshStandardMaterial({ color: awningColors[idx % awningColors.length], roughness: 0.55, metalness: 0.3 });
        const isZFace = b.face === 'S' || b.face === 'N';
        const signDir = (b.face === 'S' || b.face === 'E') ? 1 : -1;

        if (isZFace) {
          const awn = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.88, 0.14, 1.8), awnMat);
          awn.position.set(0, 3.6, signDir * (b.d / 2 + 0.85)); awn.rotation.x = signDir * 0.22; g.add(awn);
          for (let ax = -b.w * 0.3; ax <= b.w * 0.3; ax += b.w * 0.3) {
            const ac = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.45), acMat);
            ac.position.set(ax, 7.6, signDir * (b.d / 2 + 0.24)); g.add(ac);
          }
          if (b.pol) {
            const jhW = b.w * 0.56;
            const jh = new THREE.Mesh(new THREE.BoxGeometry(jhW, 2.4, 1.45), woodMat);
            jh.position.set(0, 7.3, signDir * (b.d / 2 + 0.72)); jh.castShadow = true; g.add(jh);
            const chhajja = new THREE.Mesh(new THREE.BoxGeometry(jhW + 0.5, 0.16, 1.85), trimM);
            chhajja.position.set(0, 8.65, signDir * (b.d / 2 + 0.85)); chhajja.rotation.x = signDir * 0.18; g.add(chhajja);
            [-jhW * 0.4, 0, jhW * 0.4].forEach((bx) => {
              const brk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.85, 1.1), woodMat);
              brk.position.set(bx, 5.75, signDir * (b.d / 2 + 0.48)); brk.rotation.x = -signDir * 0.45; g.add(brk);
            });
          }
          // Warm ground-floor Old City shopfront glow at dusk & night!
          const sg = K.Textures.createGlowSprite('#FDE68A');
          sg.scale.set(5.2, 3.2, 1);
          sg.position.set(0, 2.3, signDir * (b.d / 2 + 0.7));
          g.add(sg);
          this.shopGlows.push(sg);
        } else {
          const awn = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, b.d * 0.88), awnMat);
          awn.position.set(signDir * (b.w / 2 + 0.85), 3.6, 0); awn.rotation.z = -signDir * 0.22; g.add(awn);
        }

        const board = K.Textures.createShopBoard(b.label, b.gu, '#111319', b.col, Math.min((isZFace ? b.w : b.d) * 0.80, 12.4), 2.1);
        if (b.face === 'S') board.position.set(0, 5.2, b.d / 2 + 0.18);
        else if (b.face === 'N') { board.position.set(0, 5.2, -b.d / 2 - 0.18); board.rotation.y = Math.PI; }
        else if (b.face === 'E') { board.position.set(b.w / 2 + 0.18, 5.2, 0); board.rotation.y = Math.PI / 2; }
        else { board.position.set(-b.w / 2 - 0.18, 5.2, 0); board.rotation.y = -Math.PI / 2; }
        g.add(board);
        // Glowing LED Shopfront Halo at Night for Shops (Kitli, Farsan, Medical, Mobile, Pan, Fast Food, Textile!)
        if (b.ledGlow) {
          const ledHalo = K.Textures.createGlowSprite(b.col || '#FACC15');
          ledHalo.scale.set(6.4, 3.0, 1);
          ledHalo.position.copy(board.position).add(new THREE.Vector3(
            b.face === 'E' ? 0.6 : b.face === 'W' ? -0.6 : 0,
            0,
            b.face === 'S' ? 0.6 : b.face === 'N' ? -0.6 : 0
          ));
          g.add(ledHalo);
          this.shopGlows.push(ledHalo);
        }

        scene.add(g); K.Physics.addStaticBox(b.x, b.z, b.w, b.d);
      });
    },

    // Parked Activa-Style Scooters & Commuter Motorcycles Neatly Outside Ahmedabad Shops!
    buildParkedTwoWheelers(scene) {
      const clusters = (K.MapData && K.MapData.data && K.MapData.data.parkedTwoWheelers) ? K.MapData.data.parkedTwoWheelers : [];
      const colors = [0xF8FAFC, 0x94A3B8, 0x0EA5E9, 0x991B1B, 0x1E293B];
      const darkMat = K.Perf ? K.Perf.getMat('parkedSeat', () => new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 })) : new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
      const chromeMat = K.Perf ? K.Perf.getMat('parkedChr', () => new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.8, roughness: 0.25 })) : new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.8 });

      clusters.forEach((cl, ci) => {
        for (let i = 0; i < (cl.count || 3); i++) {
          const sx = cl.x + (i - 1) * 1.45;
          const sz = cl.z;
          const isMoto = (i + ci) % 3 === 2;
          const col = colors[(ci + i) % colors.length];
          const pMat = K.Perf ? K.Perf.getMat(`pkBike_${col}`, () => new THREE.MeshStandardMaterial({ color: col, roughness: 0.28, metalness: 0.45 })) : new THREE.MeshStandardMaterial({ color: col, roughness: 0.28 });
          const bg = new THREE.Group();
          bg.position.set(sx, 0.08, sz);
          bg.rotation.y = (cl.rotY || 0) + (i - 1) * 0.14;
          bg.rotation.z = 0.09; // Natural side-stand lean!

          // Wheels
          [-0.52, 0.56].forEach((wz) => {
            const w = new THREE.Mesh(new THREE.CylinderGeometry(isMoto ? 0.28 : 0.22, isMoto ? 0.28 : 0.22, 0.14, 10), darkMat);
            w.rotation.z = Math.PI / 2; w.position.set(0, isMoto ? 0.28 : 0.22, wz); bg.add(w);
          });
          if (isMoto) {
            const tank = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.56), pMat);
            tank.position.set(0, 0.78, 0.16); bg.add(tank);
            const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.74), darkMat);
            seat.position.set(0, 0.70, -0.34); bg.add(seat);
          } else {
            // Classic Honda Activa-Style Scooter Silhouette!
            const rear = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.78), pMat);
            rear.position.set(0, 0.48, -0.26); bg.add(rear);
            const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.72), darkMat);
            seat.position.set(0, 0.72, -0.28); bg.add(seat);
            const apron = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.20), pMat);
            apron.position.set(0, 0.64, 0.50); apron.rotation.x = -0.18; bg.add(apron);
          }
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 6), chromeMat);
          bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.02, 0.42); bg.add(bar);
          scene.add(bg);
        }
      });
    },

    // Iconic Ahmedabad Heritage Stepwell (Dada Harir / Adalaj-Inspired Sunken Vav Pavilion!)
    buildDadaHarirStepwell(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const stoneMat = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#C28D5B'), roughness: 0.84 });
      const darkStone = new THREE.MeshStandardMaterial({ color: 0x784B2A, roughness: 0.86 });
      const waterMat = new THREE.MeshStandardMaterial({ color: 0x0E7490, roughness: 0.14, metalness: 0.62 });

      // Outer Carved Parapet Enclosure + Stepped Entrance Pavilion
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.6, 17.6), stoneMat);
      plinth.position.y = 0.3; plinth.receiveShadow = true; g.add(plinth);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 12.2), waterMat);
      pool.rotation.x = -Math.PI / 2; pool.position.y = 0.62; g.add(pool);

      // Stepped Descending Sandstone Galleries on Both Sides
      [-5.4, 5.4].forEach((sx) => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 16.8), stoneMat);
        wall.position.set(sx, 1.4, 0); wall.castShadow = true; g.add(wall);
      });
      // Triple-Bay Carved Pillared Pavilion Arches Spanning the Stepwell
      [-5.2, 0, 5.2].forEach((pz) => {
        [-3.6, 0, 3.6].forEach((px) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.4, 8), darkStone);
          col.position.set(px, 2.5, pz); col.castShadow = true; g.add(col);
        });
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.85, 1.6), stoneMat);
        lintel.position.set(0, 4.9, pz); lintel.castShadow = true; g.add(lintel);
      });
      // Octagonal Heritage Chhatri Dome Crown at North Well Shaft
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), stoneMat);
      dome.position.set(0, 5.3, -5.2); dome.castShadow = true; g.add(dome);
      const sign = K.Textures.createShopBoard('HERITAGE VAV · STEPWELL', 'અમદાવાદ ઐતિહાસિક વાવ · EST. 1499', '#1A130D', '#F59E0B', 9.2, 1.5);
      sign.position.set(0, 5.4, 6.2); g.add(sign);

      scene.add(g);
      K.Physics.addStaticBox(x, z, 13.6, 17.6, 6.5);
    },

    // Iconic Ahmedabad Heritage Fountain & Statue Monument Circle (Ashram–Relief Plaza!)
    buildHeritageFountainCircle(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const stoneMat = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#D4B595'), roughness: 0.78 });
      const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xB47B38, metalness: 0.85, roughness: 0.25 });
      const waterMat = new THREE.MeshStandardMaterial({ color: 0x0EA5E9, roughness: 0.10, metalness: 0.55, transparent: true, opacity: 0.86 });

      const basin = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.0, 0.75, 24), stoneMat);
      basin.position.y = 0.38; basin.receiveShadow = true; g.add(basin);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(5.0, 24), waterMat);
      pool.rotation.x = -Math.PI / 2; pool.position.y = 0.78; g.add(pool);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.9, 2.8, 12), stoneMat);
      ped.position.y = 1.8; ped.castShadow = true; g.add(ped);
      // Stylized Bronze Heritage Monument Figure + Glowing Water Jets
      const statue = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 2.2, 10), bronzeMat);
      statue.position.y = 4.2; statue.castShadow = true; g.add(statue);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), bronzeMat);
      head.position.y = 5.55; g.add(head);
      const jet = new THREE.Mesh(
        new THREE.ConeGeometry(1.8, 2.4, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
      );
      jet.position.y = 2.0; jet.rotation.x = Math.PI; g.add(jet);
      const halo = K.Textures.createGlowSprite('#38BDF8');
      halo.scale.set(6.0, 6.0, 1); halo.position.y = 2.6; g.add(halo);
      this.shopGlows.push(halo);
      scene.add(g);
      K.Physics.addStaticCircle(x, z, 6.0);
    },

    // REAL KALUPUR LANDMARK: Attarwala Chamber (Historic Commercial Arcade Opposite Kalupur Tower!)
    buildAttarwalaChamber(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const stoneMat = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#C4A17A'), roughness: 0.82 });
      const facadeTex = K.Textures.createOldCityBuildingTexture('#6E5B4B', '#9A3412', '#FDE68A');
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x4A2811, roughness: 0.82 });

      const main = new THREE.Mesh(new THREE.BoxGeometry(17, 13.5, 11.5), new THREE.MeshStandardMaterial({ map: facadeTex, roughness: 0.74 }));
      main.position.y = 6.75; main.castShadow = true; main.receiveShadow = true; g.add(main);

      // Ground-floor Arched Verandah Colonnade facing Kalupur Tower (South-East)
      for (let cx = -6.8; cx <= 6.8; cx += 3.4) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.2, 10), stoneMat);
        col.position.set(cx, 2.1, 6.2); col.castShadow = true; g.add(col);
      }
      const arcadeSlab = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.55, 2.4), stoneMat);
      arcadeSlab.position.set(0, 4.45, 5.8); arcadeSlab.castShadow = true; g.add(arcadeSlab);

      // Carved Upper Balcony + Heritage Parapet Crown
      const balc = new THREE.Mesh(new THREE.BoxGeometry(14.5, 1.1, 1.3), woodMat);
      balc.position.set(0, 8.8, 6.1); balc.castShadow = true; g.add(balc);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(17.6, 1.1, 12.1), stoneMat);
      crown.position.y = 14.0; g.add(crown);

      const board = K.Textures.createShopBoard('ATTARWALA CHAMBER · OPP. TOWER', 'અત્તરવાલા ચેમ્બર · KALUPUR', '#1A130D', '#F59E0B', 13.5, 2.2);
      board.position.set(0, 5.8, 6.2); g.add(board);

      scene.add(g);
      K.Physics.addStaticBox(x, z, 17.5, 12.8);
    },

    // REAL KALUPUR LANDMARK: Kalupur Darwaza (1411 / 19th-c. Sultanate Triple-Arch City Gate!)
    buildKalupurDarwaza(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      g.rotation.y = 0.24; // Aligned naturally with North Kalupur Rd!
      const stoneMat = new THREE.MeshStandardMaterial({ map: K.Textures.createSandstoneTexture('#B87B4C'), roughness: 0.86 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x8A4E27, roughness: 0.82 });

      // Twin Semi-Circular Sandstone Bastions cleanly flanking BOTH sidewalks of 16m Kalupur Rd!
      [-11.8, 11.8].forEach((bx) => {
        const bastion = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 11.4, 12), stoneMat);
        bastion.position.set(bx, 5.7, 0); bastion.castShadow = true; bastion.receiveShadow = true; g.add(bastion);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.7, 0.8, 12), trimMat);
        cap.position.set(bx, 11.8, 0); g.add(cap);
        const wx = x + bx * Math.cos(0.24), wz = z - bx * Math.sin(0.24);
        K.Physics.addStaticCircle(wx, wz, 2.8);
      });

      const lintel = new THREE.Mesh(new THREE.BoxGeometry(23.8, 3.6, 4.8), stoneMat);
      lintel.position.set(0, 10.2, 0); lintel.castShadow = true; g.add(lintel);
      for (let mx = -11.2; mx <= 11.2; mx += 2.8) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 5.0), trimMat);
        merlon.position.set(mx, 12.6, 0); g.add(merlon);
      }

      const signS = K.Textures.createShopBoard('KALUPUR DARWAZA · EST. 1411', 'કાલુપુર દરવાજા · HERITAGE GATE', '#1E150F', '#E29B47', 12.5, 2.2);
      signS.position.set(0, 10.3, 2.55); g.add(signS);
      const signN = signS.clone(); signN.position.set(0, 10.3, -2.55); signN.rotation.y = Math.PI; g.add(signN);
      scene.add(g);
    },

    // REAL WORKING AHMEDABAD TRAFFIC SIGNALS (Red / Amber / Green) AT MAJOR INTERSECTIONS!
    buildAhmedabadTrafficSignals(scene) {
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
      const boxMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.5 });

      const junctions = [
        {
          name: 'Kalupur Rd × Relief Link', x: 174, z: 16, phaseOffset: 0,
          posts: [
            { ox: -11.2, oz: -10.2, rotY: 0, axis: 'ns' },
            { ox: 11.2,  oz: 10.2,  rotY: Math.PI, axis: 'ns' },
            { ox: 11.2,  oz: -10.2, rotY: -Math.PI / 2, axis: 'ew' },
            { ox: -11.2, oz: 10.2,  rotY: Math.PI / 2, axis: 'ew' }
          ]
        },
        {
          // Diagonal Tankshal Rd × Central Spine: place all 4 posts cleanly in open sidewalk wedges!
          name: 'Tankshal Junction', x: -56, z: -8, phaseOffset: 7,
          posts: [
            { ox: -16.0, oz: -16.0, rotY: 0, axis: 'ns' },
            { ox: 14.0,  oz: 9.0,   rotY: Math.PI, axis: 'ns' },
            { ox: 2.0,   oz: -22.0, rotY: -Math.PI / 2, axis: 'ew' },
            { ox: 4.0,   oz: 10.0,  rotY: Math.PI / 2, axis: 'ew' }
          ]
        },
        {
          name: 'Gandhi Rd × Manek Chowk', x: -44, z: 132, phaseOffset: 13,
          posts: [
            { ox: -9.8, oz: -9.8, rotY: 0, axis: 'ns' },
            { ox: 9.8,  oz: 9.8,  rotY: Math.PI, axis: 'ns' },
            { ox: 9.8,  oz: -9.8, rotY: -Math.PI / 2, axis: 'ew' },
            { ox: -9.8, oz: 9.8,  rotY: Math.PI / 2, axis: 'ew' }
          ]
        }
      ];

      junctions.forEach((jn) => {
        const sig = { ...jn, nsState: 'green', ewState: 'red', lamps: [] };
        jn.posts.forEach((p) => {
          const g = new THREE.Group();
          g.position.set(jn.x + p.ox, 0, jn.z + p.oz);
          g.rotation.y = p.rotY;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.6, 8), poleMat);
          post.position.y = 2.8; g.add(post);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), poleMat);
          arm.position.set(1.1, 5.3, 0); g.add(arm);
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.25, 0.36), boxMat);
          head.position.set(2.0, 5.2, 0); g.add(head);

          const rMat = new THREE.MeshBasicMaterial({ color: 0x450A0A });
          const yMat = new THREE.MeshBasicMaterial({ color: 0x422006 });
          const gMat = new THREE.MeshBasicMaterial({ color: 0x052E16 });
          [
            { y: 5.56, m: rMat }, { y: 5.20, m: yMat }, { y: 4.84, m: gMat }
          ].forEach((b) => {
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), b.m);
            bulb.position.set(2.0, b.y, 0.18); g.add(bulb);
          });
          sig.lamps.push({ axis: p.axis, rMat, yMat, gMat });
          scene.add(g);
          K.Physics.addStaticCircle(jn.x + p.ox, jn.z + p.oz, 0.22);
        });
        this.trafficSignals.push(sig);
      });
    },

    // Public Signal Query for Accurate Traffic Vehicle Red-Light Stopping!
    isRedLightAhead(x, z, fx, fz) {
      if (K.World && K.World.isDubai()) return false;
      for (let i = 0; i < this.trafficSignals.length; i++) {
        const s = this.trafficSignals[i];
        const dx = s.x - x, dz = s.z - z;
        const dist = Math.hypot(dx, dz);
        if (dist > 7.5 && dist < 19.0) {
          const approaching = (dx * fx + dz * fz) / dist;
          if (approaching > 0.72) {
            const movingNS = Math.abs(fz) >= Math.abs(fx);
            const state = movingNS ? s.nsState : s.ewState;
            if (state === 'red' || state === 'yellow') return true;
          }
        }
      }
      return false;
    },

    // Authentic Old City Neem Shade Trees & Roadside Farsan/Chai Laris (Handcarts)!
    buildOldCityTreesAndLaris(scene) {
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5C4033, roughness: 0.92 });
      const canopyMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
      const neemSpots = [
        [-28, -56], [-142, -46], [34, -26], [148, -36], [158, 66],
        [-128, 122], [14, 114], [108, 134], [-94, -152], [-34, -116]
      ];
      neemSpots.forEach(([tx, tz]) => {
        if (!K.Physics.isSpotClear(tx, tz, 1.2)) return;
        const tg = new THREE.Group(); tg.position.set(tx, 0, tz);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 3.6, 8), trunkMat);
        trunk.position.y = 1.8; trunk.castShadow = true; tg.add(trunk);
        const cr1 = new THREE.Mesh(new THREE.SphereGeometry(2.3, 10, 8), canopyMat);
        cr1.scale.set(1.2, 0.85, 1.15); cr1.position.set(0, 4.6, 0); cr1.castShadow = true; tg.add(cr1);
        const cr2 = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 6), canopyMat);
        cr2.position.set(1.1, 4.1, 0.8); tg.add(cr2);
        scene.add(tg);
        K.Physics.addStaticCircle(tx, tz, 0.42);
      });

      // Iconic Spreading Ahmedabad Banyan Trees (Aerial Prop Roots + Sandstone Otla Platform!)
      const banyanSpots = [
        [-231, -52], [-126, -78], [72, -126], [142, 148], [-136, 122]
      ];
      const otlaMat = new THREE.MeshStandardMaterial({ color: 0xC29B74, roughness: 0.85 });
      const banyanLeafMat = new THREE.MeshStandardMaterial({ color: 0x14532D, roughness: 0.84 });
      banyanSpots.forEach(([bx, bz]) => {
        if (!K.Physics.isSpotClear(bx, bz, 1.8)) return;
        const bg = new THREE.Group(); bg.position.set(bx, 0, bz);
        const otla = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.85, 0.55, 10), otlaMat);
        otla.position.y = 0.28; otla.receiveShadow = true; bg.add(otla);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 4.2, 10), trunkMat);
        trunk.position.y = 2.2; trunk.castShadow = true; bg.add(trunk);
        // Hanging Banyan Aerial Prop Roots
        for (let r = 0; r < 5; r++) {
          const a = (r / 5) * Math.PI * 2;
          const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 6), trunkMat);
          prop.position.set(Math.cos(a) * 1.15, 2.0, Math.sin(a) * 1.15);
          bg.add(prop);
        }
        [[0, 5.2, 0, 3.2], [-1.9, 4.6, 0.9, 2.1], [1.9, 4.7, -0.8, 2.2], [0.4, 4.5, 1.8, 2.0]].forEach(([cx, cy, cz, rad]) => {
          const lobe = new THREE.Mesh(new THREE.SphereGeometry(rad, 10, 8), banyanLeafMat);
          lobe.scale.set(1.15, 0.72, 1.15); lobe.position.set(cx, cy, cz); lobe.castShadow = true; bg.add(lobe);
        });
        scene.add(bg);
        K.Physics.addStaticCircle(bx, bz, 1.65);
      });

      // Roadside Ahmedabad Street Food Laaris & Kitlis (Driven from K.MapData.data.stalls!)
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.82 });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.7, roughness: 0.3 });
      const lariSpots = (K.MapData && K.MapData.data && K.MapData.data.stalls) ? K.MapData.data.stalls : [];
      lariSpots.forEach((ls) => {
        if (!K.Physics.isSpotClear(ls.x, ls.z, 1.6)) return;
        const lg = new THREE.Group(); lg.position.set(ls.x, 0, ls.z); lg.rotation.y = ls.rotY;
        const bed = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.36, 1.35), woodMat); bed.position.y = 0.88; bed.castShadow = true; lg.add(bed);
        const glassCase = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 0.65, 0.85),
          new THREE.MeshStandardMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.45, roughness: 0.1 })
        );
        glassCase.position.set(0, 1.38, 0); lg.add(glassCase);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 6), steelMat); pole.position.y = 1.9; lg.add(pole);
        const umb = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.55, 8), new THREE.MeshStandardMaterial({ color: ls.col, roughness: 0.65 }));
        umb.position.y = 3.05; umb.castShadow = true; lg.add(umb);
        const brd = K.Textures.createShopBoard(ls.label, ls.sub || 'FRESH · ₹20', '#111319', ls.col, 2.3, 0.50);
        brd.position.set(0, 0.88, 0.70); lg.add(brd);
        const lGlow = K.Textures.createGlowSprite(ls.col || '#FDE68A');
        lGlow.scale.set(3.2, 2.4, 1); lGlow.position.set(0, 2.1, 0); lg.add(lGlow);
        this.shopGlows.push(lGlow);
        scene.add(lg);
        K.Physics.addStaticBox(ls.x, ls.z, 2.4, 1.5);
      });
    },

    buildChabutra(scene, x, z) {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      const stone = new THREE.MeshStandardMaterial({ color: 0xD4B595, roughness: 0.82 });
      const wood = new THREE.MeshStandardMaterial({ color: 0x8C3B2B, roughness: 0.75 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 1.0, 8), stone); base.position.y = 0.5; base.castShadow = true; g.add(base);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 4.4, 8), stone); pillar.position.y = 3.1; pillar.castShadow = true; g.add(pillar);
      const house = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.95, 1.4, 8), wood); house.position.y = 5.9; house.castShadow = true; g.add(house);
      const dome = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 8), stone); dome.position.y = 7.4; dome.castShadow = true; g.add(dome);
      scene.add(g); K.Physics.addStaticCircle(x, z, 1.35);
    },

    buildOverheadUtilityWires(scene) {
      const wireMat = new THREE.LineBasicMaterial({ color: 0x18181B, transparent: true, opacity: 0.72 });
      [
        [[-158, 7.2, -16], [-156, 7.2, 8]], [[-82, 7.5, -24], [-76, 7.5, 8]],
        [[50, 7.5, -8], [46, 7.5, 22]], [[-16, 7.0, 105], [-16, 7.0, 140]],
        [[32, 7.0, 104], [32, 7.0, 138]], [[-92, 6.8, -74], [-40, 6.8, -68]],
        [[46, 6.8, -56], [102, 6.8, -46]], [[-108, 7.2, 56], [-86, 7.2, 72]]
      ].forEach(([a, b]) => {
        for (let k = 0; k < 2; k++) {
          const pts = [], sag = 0.85 + k * 0.45;
          for (let i = 0; i <= 10; i++) {
            const t = i / 10;
            pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t));
          }
          scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
        }
      });
    },

    buildStreetClutterAndProps(scene) {
      const crateMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.85 });
      const coneMat = new THREE.MeshStandardMaterial({ color: 0xD95D39, roughness: 0.5 });
      const canMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.82, roughness: 0.25 });
      const fruitMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.5 });

      for (let i = 0; i < 10; i++) {
        const cx = -100 + (i % 5) * 1.6, cz = 78 + Math.floor(i / 5) * 1.6;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), crateMat);
        m.position.set(cx, 0.55, cz); m.castShadow = true; scene.add(m);
        K.Physics.props.push({ mesh: m, pos: new THREE.Vector3(cx, 0.55, cz), vel: new THREE.Vector3(), r: 0.55, spin: 0 });
      }
      for (let i = 0; i < 8; i++) {
        const kx = 186.5 + (i % 2) * 1.2, kz = -16 + i * 6.5;
        const m = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 10), coneMat);
        m.position.set(kx, 0.5, kz); m.castShadow = true; scene.add(m);
        K.Physics.props.push({ mesh: m, pos: new THREE.Vector3(kx, 0.5, kz), vel: new THREE.Vector3(), r: 0.35, spin: 0 });
      }
      for (let i = 0; i < 6; i++) {
        const mx = -23 + (i % 3) * 0.9, mz = -57 + Math.floor(i / 3) * 0.9;
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.72, 12), canMat);
        m.position.set(mx, 0.44, mz); m.castShadow = true; scene.add(m);
        K.Physics.props.push({ mesh: m, pos: new THREE.Vector3(mx, 0.44, mz), vel: new THREE.Vector3(), r: 0.3, spin: 0 });
      }
      for (let i = 0; i < 6; i++) {
        const fx = 58 + (i % 3) * 0.7, fz = 113 + Math.floor(i / 3) * 0.7;
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), fruitMat);
        m.position.set(fx, 0.32, fz); m.castShadow = true; scene.add(m);
        K.Physics.props.push({ mesh: m, pos: new THREE.Vector3(fx, 0.32, fz), vel: new THREE.Vector3(), r: 0.26, spin: 0 });
      }

      const lari = new THREE.Group(); lari.position.set(-22, 0, -62);
      const cartBed = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 1.4), crateMat); cartBed.position.y = 0.85; cartBed.castShadow = true; lari.add(cartBed);
      const ket = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0xD97706, metalness: 0.7, roughness: 0.3 }));
      ket.position.set(-0.5, 1.25, 0); lari.add(ket);
      scene.add(lari); K.Physics.addStaticBox(-22, -62, 2.5, 1.5);
    },

    buildPigeonsAndDogs(scene) {
      this.pigeons = [];
      const pMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.7 });
      const wingMat = new THREE.MeshStandardMaterial({ color: 0x64748B, roughness: 0.7 });
      [
        { x: 28, z: -80 }, { x: 31, z: -81 }, { x: 29, z: -83 }, { x: 32, z: -82 },
        { x: -144, z: -64 }, { x: -142, z: -65 }, { x: -145, z: -63 }, { x: -141, z: -63 },
        { x: 170, z: 164 }, { x: 172, z: 170 }, { x: -10, z: -56 }, { x: 184, z: 62 }
      ].forEach((sp, idx) => {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), pMat); body.scale.set(0.85, 0.9, 1.45); body.position.y = 0.14; g.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), pMat); head.position.set(0, 0.24, 0.14); g.add(head);
        const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.16), wingMat); wingL.position.set(-0.14, 0.17, 0);
        const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.16), wingMat); wingR.position.set(0.14, 0.17, 0);
        g.add(wingL, wingR); g.position.set(sp.x, 0.12, sp.z); scene.add(g);
        this.pigeons.push({
          mesh: g, wingL, wingR, home: new THREE.Vector3(sp.x, 0.12, sp.z), pos: new THREE.Vector3(sp.x, 0.12, sp.z),
          flyTimer: 0, orbitCenter: new THREE.Vector3(sp.x, 0, sp.z), orbitAngle: idx * 0.7,
          orbitRadius: 12 + (idx % 4) * 3.5, orbitHeight: 7.5 + (idx % 3) * 2.2, orbitDir: idx % 2 === 0 ? 1 : -1, phase: idx * 1.1
        });
      });

      this.dogs = [];
      const dogMat = new THREE.MeshStandardMaterial({ color: 0xB45309, roughness: 0.85 });
      [{ x: -18, z: -50 }, { x: 180, z: 52 }].forEach((dp) => {
        const dg = new THREE.Group();
        const dBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.56), dogMat); dBody.position.y = 0.28; dBody.castShadow = true;
        const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), dogMat); dHead.position.set(0, 0.44, 0.30); dHead.castShadow = true;
        dg.add(dBody, dHead); dg.position.set(dp.x, 0, dp.z); scene.add(dg);
        this.dogs.push({ mesh: dg, home: new THREE.Vector3(dp.x, 0, dp.z), angle: 0 });
      });
    },

    scatterPigeons(origin, radius = 14) {
      this.pigeons.forEach((p) => {
        if (p.pos.distanceTo(origin) < radius && p.flyTimer <= 0) {
          p.flyTimer = 8.5 + Math.random() * 4.5;
          p.orbitCenter.set(p.home.x, 0, p.home.z);
          p.orbitAngle = Math.atan2(p.pos.z - p.orbitCenter.z, p.pos.x - p.orbitCenter.x);
        }
      });
    },


    // SVPI Airport Express Departure Gate (NE Kalupur — Fly Direct AMD -> DXB!)
    buildSvpiAirportGate(scene, x, z) {
      const T = K.Textures;
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.12, metalness: 0.85, transparent: true, opacity: 0.48 });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, metalness: 0.82, roughness: 0.25 });
      const greenGlow = new THREE.MeshBasicMaterial({ color: 0x4ADE80 });

      const kiosk = new THREE.Mesh(new THREE.BoxGeometry(14, 7.2, 7.5), glassMat);
      kiosk.position.set(4, 3.6, 0); kiosk.castShadow = true; g.add(kiosk);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(17, 0.35, 10.5), steelMat);
      canopy.position.set(2.5, 7.3, 0); canopy.castShadow = true; g.add(canopy);
      const ledTrim = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.14, 10.7), greenGlow);
      ledTrim.position.set(2.5, 7.1, 0); g.add(ledTrim);

      const board = T.createShopBoard('AMD → DXB · FLY TO DUBAI', 'SVPI AIRPORT EXPRESS GATE · PRESS T', '#090D16', '#4ADE80', 14.5, 2.3);
      board.position.set(-3.2, 5.2, 0); board.rotation.y = -Math.PI / 2; g.add(board);

      const gateRing = new THREE.Mesh(
        new THREE.RingGeometry(2.4, 3.2, 24),
        new THREE.MeshBasicMaterial({ color: 0x4ADE80, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
      );
      gateRing.rotation.x = -Math.PI / 2; gateRing.position.set(-10, 0.16, 0); g.add(gateRing);

      scene.add(g);
      K.Physics.addStaticBox(x + 4, z, 14, 7.5);
    },

    buildWaypointBeam(scene) {
      const g = new THREE.Group();
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 90, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xE29B47, transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
      beam.position.y = 45; g.add(beam);
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.7, 28), new THREE.MeshBasicMaterial({ color: 0xD95D39, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.28; g.add(ring);
      g.visible = false; this.waypointGroup = g; scene.add(g);
    },

    setWaypoint(name, x, z) {
      this.activeWaypoint = { name, x, z };
      this.waypointGroup.position.set(x, 0, z);
      this.waypointGroup.visible = true;
    },

    clearWaypoint() {
      this.activeWaypoint = null;
      this.waypointGroup.visible = false;
    },

    getAreaName(x, z) {
      if (K.World && K.World.isDubai() && K.Dubai) return K.Dubai.getAreaName(x, z);
      if (K.Metro && K.Metro.isPlayerUnderground()) {
        return `Underground ${K.Metro.getNearestStationName(z)} · Blue Line`;
      }
      if (K.Zyrac && K.Player.position.y > 12.2 && K.Zyrac.getRooftopInfo(x, z, K.Player.position.y)) {
        return 'ZYRAC HQ Rooftop Helipad · Air-1';
      }
      if (K.Zyrac && K.Zyrac.isInsideStudio(K.Player.position)) {
        return 'ZYRAC Software Studio & AI Lab Interior';
      }
      if (K.SameerTrading && K.SameerTrading.isInsideShop(K.Player.position)) {
        return 'Sameer Trading Co. · Bakery Raw Materials';
      }
      if (K.MFClinic && K.MFClinic.isInsideClinic(K.Player.position)) {
        return 'FM / MF Hospital · 3-Bed Emergency Ward';
      }
      if (K.Luxury) {
        const inRes = K.Luxury.isInsideResidence(K.Player.position);
        if (inRes) return inRes.name;
      }
      if (K.Kankaria) {
        const ka = K.Kankaria.getAreaName(x, z);
        if (ka) return ka;
      }
      let closest = null, minDist = Infinity;
      for (const lm of K.LANDMARKS) {
        const d = Math.hypot(x - lm.x, z - lm.z);
        if (d < minDist) { minDist = d; closest = lm; }
      }
      if (minDist < 42) return closest.area;
      if (x > 152) return 'Kalupur Rd · Ahmedabad Jn';
      if (z > 106) return 'Gandhi Rd · Old City';
      if (x < -434) return 'Sabarmati Riverfront · West Bank';
      if (x <= -282 && x >= -418) return Math.abs(z - 22) < 16 ? 'Atal Bridge · Sabarmati Riverfront' : 'Sabarmati River Waterway';
      if (x < -224) return 'Sabarmati Riverfront · East Promenade';
      if (x < -190) return 'Jayanti Dalal Rd';
      return 'Tankshal Rd · Kalupur';
    },

    getNearestRoadName(x, z) {
      if (K.World && K.World.isDubai() && K.Dubai) return K.Dubai.getNearestRoadName(x, z);
      let bestName = 'Kalupur Old City', bestDist = Infinity;
      for (const rd of K.KALUPUR_ROADS) {
        for (let i = 0; i < rd.pts.length - 1; i++) {
          const [ax, az] = rd.pts[i], [bx, bz] = rd.pts[i + 1];
          const abx = bx - ax, abz = bz - az, lenSq = abx * abx + abz * abz || 1;
          const t = Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / lenSq));
          const d = Math.hypot(x - (ax + t * abx), z - (az + t * abz));
          if (d < bestDist) { bestDist = d; bestName = rd.name; }
        }
      }
      return bestName;
    },

    update(dt, t, isNight) {
      // Express Train Auto-Cruise when Player is NOT driving it
      if (this.trainObj) {
        const tr = this.trainObj;
        if (K.Player.currentVehicle !== tr) {
          tr.position.z -= tr.autoCruiseSpeed * dt;
          if (tr.position.z < -170) tr.position.z = 160;
          tr.mesh.position.copy(tr.position);
        }
        if (tr.lightBeams) tr.lightBeams.forEach((b) => (b.visible = isNight && tr.lightsOn));
      }

      // Jhulta Minara Resonant Shaking Animation
      if (this.minaretShakeTimer > 0) this.minaretShakeTimer = Math.max(0, this.minaretShakeTimer - dt);
      const swayAmp = this.minaretShakeTimer > 0 ? 0.048 * Math.min(1, this.minaretShakeTimer / 2) : 0.008;
      for (let i = 0; i < this.minarets.length; i++) {
        const mn = this.minarets[i];
        mn.pivot.rotation.z = Math.sin(t * 4.2 - mn.phase) * swayAmp;
        mn.pivot.rotation.x = Math.cos(t * 3.1 - mn.phase) * swayAmp * 0.45;
      }

      if (this.templeFlag) this.templeFlag.rotation.y = Math.sin(t * 3.8) * 0.25;
      for (const ch of this.clockHands) {
        ch.minPivot.rotation.z = -t * 0.12;
        ch.hrPivot.rotation.z = -1.1 - t * 0.01;
      }
      if (this.waypointGroup && this.waypointGroup.visible) this.waypointGroup.rotation.y = t * 1.4;
      if (this.trainObj && this.trainObj.lightBeams) {
        this.trainObj.lightBeams.forEach((b) => (b.visible = isNight && this.trainObj.lightsOn));
      }
      for (let i = 0; i < this.lampHalos.length; i++) this.lampHalos[i].visible = isNight;
      if (this.catEyeMat) this.catEyeMat.color.setHex(isNight ? 0xFDE047 : 0xB45309);
      for (let i = 0; i < this.shopGlows.length; i++) this.shopGlows[i].visible = isNight || (K.Main && K.Main.isNightOrGolden());

      // Cycle Real Ahmedabad Intersection Traffic Signals (18-second cycle: 7s Green, 2s Yellow, 9s Red)
      for (let i = 0; i < this.trafficSignals.length; i++) {
        const s = this.trafficSignals[i];
        const cyc = (t + s.phaseOffset) % 18.0;
        s.nsState = cyc < 7.0 ? 'green' : cyc < 9.0 ? 'yellow' : 'red';
        s.ewState = cyc < 9.0 ? 'red' : cyc < 16.0 ? 'green' : 'yellow';
        for (let j = 0; j < s.lamps.length; j++) {
          const lm = s.lamps[j];
          const st = lm.axis === 'ns' ? s.nsState : s.ewState;
          lm.rMat.color.setHex(st === 'red' ? 0xFF2222 : 0x350A0A);
          lm.yMat.color.setHex(st === 'yellow' ? 0xFACC15 : 0x3A2006);
          lm.gMat.color.setHex(st === 'green' ? 0x22C55E : 0x052E16);
        }
      }

      for (let i = 0; i < this.pigeons.length; i++) {
        const p = this.pigeons[i];
        if (p.flyTimer > 0) {
          p.flyTimer -= dt;
          const angSpeed = (4.8 / p.orbitRadius) * p.orbitDir;
          p.orbitAngle += angSpeed * dt;
          const targetX = p.orbitCenter.x + Math.cos(p.orbitAngle) * p.orbitRadius;
          const targetZ = p.orbitCenter.z + Math.sin(p.orbitAngle) * p.orbitRadius;
          const targetY = p.flyTimer > 1.8
            ? p.orbitHeight + Math.sin(t * 1.4 + p.phase) * 0.7
            : p.home.y + (p.flyTimer / 1.8) * (p.orbitHeight - p.home.y);
          const dx = targetX - p.pos.x, dy = targetY - p.pos.y, dz = targetZ - p.pos.z;
          p.pos.x += dx * Math.min(1, dt * 2.6);
          p.pos.y += dy * Math.min(1, dt * 2.2);
          p.pos.z += dz * Math.min(1, dt * 2.6);
          p.mesh.rotation.y = Math.atan2(dx, dz);
          p.mesh.rotation.z = -p.orbitDir * 0.24;
          p.mesh.rotation.x = Math.max(-0.25, Math.min(0.25, -dy * 0.12));
          const glideWindow = Math.sin(t * 1.8 + p.phase) > 0.45 && p.flyTimer < 6.5;
          const flap = glideWindow ? 0.08 : Math.sin(t * 11.5 + p.phase) * 0.52;
          p.wingL.rotation.z = flap; p.wingR.rotation.z = -flap;
        } else {
          p.pos.x += (p.home.x - p.pos.x) * Math.min(1, dt * 2.2);
          p.pos.z += (p.home.z - p.pos.z) * Math.min(1, dt * 2.2);
          p.pos.y = p.home.y + Math.abs(Math.sin(t * 3.5 + p.phase)) * 0.025;
          p.mesh.rotation.set(0, p.mesh.rotation.y, 0);
          p.wingL.rotation.z = 0; p.wingR.rotation.z = 0;
        }
        p.mesh.position.copy(p.pos);
      }

      for (let i = 0; i < this.dogs.length; i++) {
        const d = this.dogs[i];
        d.angle += dt * 0.55;
        d.mesh.position.x = d.home.x + Math.cos(d.angle) * 2.4;
        d.mesh.position.z = d.home.z + Math.sin(d.angle) * 2.4;
        d.mesh.rotation.y = -d.angle;
      }
    }
  };

  K.Map = KalupurMap;
})(window.KALUPUR);
