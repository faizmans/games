window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  function buildDetailedVehicleMesh(type, colorHex) {
    const g = new THREE.Group();
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.78, roughness: 0.26 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xFEF9C3 });
    const blMat = new THREE.MeshBasicMaterial({ color: 0x7F1D1D });
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xFEF9C3, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });
    const wheels = [], frontWheelPivots = [], headlights = [], brakeLights = [], lightBeams = [];

    function buildWheel(r, w) {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 16), tireMat);
      tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.58, r * 0.58, w + 0.02, 10), rimMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim);
      return wg;
    }

    function addGroundBeam(zStart, width) {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(width, 9.5), beamMat);
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(0, 0.145, zStart + 4.8);
      beam.visible = false;
      g.add(beam);
      lightBeams.push(beam);
    }

    if (type === 'Scooter') {
      const paint = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.45 });
      const floor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 1.45), tireMat);
      floor.position.set(0, 0.34, 0.05); floor.castShadow = true; g.add(floor);
      const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.88), paint);
      rearBody.position.set(0, 0.58, -0.32); rearBody.castShadow = true; g.add(rearBody);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.82), tireMat);
      seat.position.set(0, 0.85, -0.34); g.add(seat);
      const apron = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.26), paint);
      apron.position.set(0, 0.76, 0.58); apron.rotation.x = -0.18; apron.castShadow = true; g.add(apron);
      const headUnit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.28), paint);
      headUnit.position.set(0, 1.18, 0.48); g.add(headUnit);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.76, 8), rimMat);
      handle.rotation.z = Math.PI / 2; handle.position.set(0, 1.16, 0.44); g.add(handle);

      const fPivot = new THREE.Group(); fPivot.position.set(0, 0.26, 0.64);
      const fw = buildWheel(0.26, 0.16); fPivot.add(fw); g.add(fPivot);
      wheels.push(fw); frontWheelPivots.push(fPivot);
      const rw = buildWheel(0.26, 0.18); rw.position.set(0, 0.26, -0.58); g.add(rw); wheels.push(rw);

      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), hlMat.clone());
      hl.position.set(0, 1.18, 0.63); g.add(hl); headlights.push(hl);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.06), blMat.clone());
      bl.position.set(0, 0.72, -0.77); g.add(bl); brakeLights.push(bl);
      addGroundBeam(0.7, 1.8);
    } else if (type === 'Superbike') {
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x0F1117, roughness: 0.2, metalness: 0.78 });
      const goldTrim = new THREE.MeshStandardMaterial({ color: colorHex || 0xE29B47, roughness: 0.22, metalness: 0.82 });
      const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 1.48), darkMat);
      fairing.position.set(0, 0.74, 0.22); fairing.castShadow = true; g.add(fairing);
      const tank = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.28, 0.62), goldTrim);
      tank.position.set(0, 1.02, 0.18); tank.castShadow = true; g.add(tank);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.42), new THREE.MeshStandardMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.6, roughness: 0.1 }));
      visor.position.set(0, 1.12, 0.72); visor.rotation.x = 0.55; g.add(visor);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.75), goldTrim);
      tail.position.set(0, 0.92, -0.58); tail.rotation.x = 0.22; g.add(tail);
      [-0.24, 0.24].forEach((ex) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.72, 10), rimMat);
        pipe.rotation.x = Math.PI / 2 - 0.18; pipe.position.set(ex, 0.52, -0.55); g.add(pipe);
      });
      const fPivot = new THREE.Group(); fPivot.position.set(0, 0.32, 0.82);
      const fw = buildWheel(0.32, 0.18); fPivot.add(fw); g.add(fPivot);
      wheels.push(fw); frontWheelPivots.push(fPivot);
      const rw = buildWheel(0.32, 0.24); rw.position.set(0, 0.32, -0.72); g.add(rw); wheels.push(rw);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.10, 0.08), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
      hl.position.set(0, 0.94, 0.98); g.add(hl); headlights.push(hl);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.06), blMat.clone());
      bl.position.set(0, 0.98, -0.96); g.add(bl); brakeLights.push(bl);
      addGroundBeam(1.0, 2.4);
    } else if (type === 'Hypercar') {
      const carbon = new THREE.MeshStandardMaterial({ color: 0x11131A, roughness: 0.16, metalness: 0.82 });
      const goldPaint = new THREE.MeshStandardMaterial({ color: colorHex || 0xE29B47, roughness: 0.12, metalness: 0.88, envMapIntensity: 1.45 });
      const glass = new THREE.MeshStandardMaterial({ color: 0x090D16, roughness: 0.08, metalness: 0.92 });
      const lower = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.44, 4.35), goldPaint);
      lower.position.y = 0.44; lower.castShadow = true; g.add(lower);
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.10, 4.45), carbon);
      splitter.position.y = 0.22; g.add(splitter);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.42, 1.92), glass);
      canopy.position.set(0, 0.86, -0.15); canopy.castShadow = true; g.add(canopy);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.06, 0.42), carbon);
      wing.position.set(0, 1.04, -2.02); wing.castShadow = true; g.add(wing);
      const cyanStrip = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
      cyanStrip.position.set(0, 0.56, 2.19); g.add(cyanStrip); headlights.push(cyanStrip);
      const tailStrip = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.08, 0.06), blMat.clone());
      tailStrip.position.set(0, 0.60, -2.19); g.add(tailStrip); brakeLights.push(tailStrip);
      [[-1.02, 1.34, true], [1.02, 1.34, true], [-1.02, -1.34, false], [1.02, -1.34, false]].forEach((wp) => {
        const pivot = new THREE.Group(); pivot.position.set(wp[0], 0.34, wp[1]);
        const wm = buildWheel(0.34, 0.30); pivot.add(wm); g.add(pivot);
        wheels.push(wm); if (wp[2]) frontWheelPivots.push(pivot);
      });
      addGroundBeam(2.2, 3.8);
    } else if (type === 'Auto-Rickshaw') {
      return buildAuthenticRixaMesh({ isTurbo: false, colorHex });
    } else if (type === 'Dubai Taxi') {
      return buildDubaiTaxiMesh();
    } else if (type === 'Luxury SUV') {
      return buildLuxurySuvMesh(colorHex);
    } else if (type === 'Desert Buggy') {
      return buildDesertBuggyMesh(colorHex);
    } else if (type === 'Dubai Super Patrol') {
      return buildDubaiPoliceMesh();
    } else if (type === 'Mini Tempo') {
      const cabPaint = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.4 });
      const cargoMat = new THREE.MeshStandardMaterial({ color: 0xE5E7EB, roughness: 0.7 });
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.38, 1.35), cabPaint);
      cab.position.set(0, 1.05, 1.05); cab.castShadow = true; g.add(cab);
      const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.48, 2.35), cargoMat);
      cargo.position.set(0, 1.12, -0.82); cargo.castShadow = true; g.add(cargo);
      [[-0.86, 1.15, true], [0.86, 1.15, true], [-0.86, -1.15, false], [0.86, -1.15, false]].forEach((wp) => {
        const pivot = new THREE.Group(); pivot.position.set(wp[0], 0.34, wp[1]);
        const wm = buildWheel(0.34, 0.24); pivot.add(wm); g.add(pivot);
        wheels.push(wm); if (wp[2]) frontWheelPivots.push(pivot);
      });
      [-0.65, 0.65].forEach((hx) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), hlMat.clone());
        hl.position.set(hx, 0.78, 1.80); g.add(hl); headlights.push(hl);
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.08), blMat.clone());
        bl.position.set(hx, 0.66, -1.88); g.add(bl); brakeLights.push(bl);
      });
      addGroundBeam(1.8, 2.8);
    } else if (type === 'AMTS Bus') {
      const redMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.35, metalness: 0.35 });
      const creamMat = new THREE.MeshStandardMaterial({ color: 0xFEF3C7, roughness: 0.4 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.15, metalness: 0.85 });
      const lower = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.25, 6.8), redMat);
      lower.position.y = 1.05; lower.castShadow = true; g.add(lower);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(2.32, 1.15, 6.72), creamMat);
      upper.position.y = 2.25; upper.castShadow = true; g.add(upper);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.72, 5.8), glassMat);
      winBand.position.y = 2.22; g.add(winBand);
      const routeBoard = K.Textures.createShopBoard('AMTS · KALUPUR STN', 'અમદાવાદ મ્યુ. ટ્રાન્સપોર્ટ', '#111827', '#FACC15', 1.8, 0.42);
      routeBoard.position.set(0, 2.75, 3.42); g.add(routeBoard);
      const busAdR = K.Textures.createZyracBrandedBoard('ZYRAC · SOFTWARE BY FAIZ', 'WEBSITES · APPS · AI LAB · zyrac.in', 4.6, 0.80);
      busAdR.position.set(1.20, 1.24, 0); busAdR.rotation.y = Math.PI / 2; g.add(busAdR);
      const busAdL = busAdR.clone(); busAdL.position.x = -1.20; busAdL.rotation.y = -Math.PI / 2; g.add(busAdL);
      [[-1.15, 2.05, true], [1.15, 2.05, true], [-1.15, -2.05, false], [1.15, -2.05, false]].forEach((wp) => {
        const pivot = new THREE.Group(); pivot.position.set(wp[0], 0.44, wp[1]);
        const wm = buildWheel(0.44, 0.32); pivot.add(wm); g.add(pivot);
        wheels.push(wm); if (wp[2]) frontWheelPivots.push(pivot);
      });
      [-0.78, 0.78].forEach((hx) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.08), hlMat.clone());
        hl.position.set(hx, 0.86, 3.42); g.add(hl); headlights.push(hl);
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.08), blMat.clone());
        bl.position.set(hx, 0.86, -3.42); g.add(bl); brakeLights.push(bl);
      });
    } else {
      const paint = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.14, metalness: 0.74, envMapIntensity: 1.35 });
      const glass = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.12, metalness: 0.88 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.56, 3.92), paint);
      chassis.position.y = 0.54; chassis.castShadow = true; g.add(chassis);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.48, 1.86), glass);
      cabin.position.set(0, 1.04, -0.16); cabin.castShadow = true; g.add(cabin);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 1.56), paint);
      roof.position.set(0, 1.30, -0.18); g.add(roof);
      // Realistic Side Mirrors, Chrome Front Grille, Twin Exhausts & GJ-01 Plate!
      [-1.02, 1.02].forEach((mx) => {
        const mir = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.14), paint);
        mir.position.set(mx, 0.94, 0.56); g.add(mir);
      });
      const grille = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.06), rimMat);
      grille.position.set(0, 0.44, 1.98); g.add(grille);
      [-0.52, 0.52].forEach((ex) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 8), rimMat);
        pipe.rotation.x = Math.PI / 2; pipe.position.set(ex, 0.30, -2.0); g.add(pipe);
      });
      if (K.Textures.createLicensePlate) {
        const plateR = K.Textures.createLicensePlate('GJ-01 ZR 786', false);
        plateR.position.set(0, 0.44, -1.98); plateR.rotation.y = Math.PI; g.add(plateR);
        const plateF = K.Textures.createLicensePlate('GJ-01 ZR 786', false);
        plateF.position.set(0, 0.34, 1.99); g.add(plateF);
      }
      [[-0.96, 1.24, true], [0.96, 1.24, true], [-0.96, -1.24, false], [0.96, -1.24, false]].forEach((wp) => {
        const pivot = new THREE.Group(); pivot.position.set(wp[0], 0.34, wp[1]);
        const wm = buildWheel(0.34, 0.26); pivot.add(wm); g.add(pivot);
        wheels.push(wm); if (wp[2]) frontWheelPivots.push(pivot);
      });
      [-0.64, 0.64].forEach((hx) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), hlMat.clone());
        hl.position.set(hx, 0.64, 1.98); g.add(hl); headlights.push(hl);
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.08), blMat.clone());
        bl.position.set(hx, 0.66, -1.98); g.add(bl); brakeLights.push(bl);
      });
      addGroundBeam(2.0, 3.2);
    }

    g.userData = { wheels, frontWheelPivots, headlights, brakeLights, lightBeams };
    return g;
  }

  function buildPoliceInterceptorMesh() {
    const g = new THREE.Group();
    const blackBody = new THREE.MeshStandardMaterial({ color: 0x0B0D12, roughness: 0.13, metalness: 0.78, envMapIntensity: 1.35 });
    const whiteDoor = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.24, metalness: 0.35 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.45, metalness: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x090D16, roughness: 0.1, metalness: 0.9 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.2, metalness: 0.9 });
    const redCalMat = new THREE.MeshBasicMaterial({ color: 0xEF4444 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xE0F2FE });
    const blMat = new THREE.MeshBasicMaterial({ color: 0xDC2626 });

    const wheels = [], frontWheelPivots = [], headlights = [], brakeLights = [], lightBeams = [];

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.58, 4.18), blackBody);
    chassis.position.y = 0.56; chassis.castShadow = true; g.add(chassis);
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.48, 1.72), whiteDoor);
    doorPanel.position.set(0, 0.58, -0.05); g.add(doorPanel);
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.95), carbonMat);
    scoop.position.set(0, 0.90, 1.05); g.add(scoop);
    const bullBar = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.44, 0.18), chromeMat);
    bullBar.position.set(0, 0.58, 2.16); bullBar.castShadow = true; g.add(bullBar);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.52, 1.96), glassMat);
    cabin.position.set(0, 1.08, -0.18); cabin.castShadow = true; g.add(cabin);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.08, 1.62), whiteDoor);
    roof.position.set(0, 1.36, -0.20); g.add(roof);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.07, 0.34), carbonMat);
    wing.position.set(0, 1.14, -1.94); wing.castShadow = true; g.add(wing);
    [-0.68, 0.68].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.22), carbonMat);
      strut.position.set(sx, 0.98, -1.92); g.add(strut);
    });

    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 0.26), carbonMat);
    barBase.position.set(0, 1.43, -0.14); g.add(barBase);
    const redBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.22), new THREE.MeshBasicMaterial({ color: 0xEF4444 }));
    redBeacon.position.set(-0.32, 1.50, -0.14);
    const blueBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.22), new THREE.MeshBasicMaterial({ color: 0x3B82F6 }));
    blueBeacon.position.set(0.32, 1.50, -0.14);
    g.add(redBeacon, blueBeacon);

    const redHalo = K.Textures.createGlowSprite('#EF4444');
    redHalo.scale.set(3.4, 3.4, 1); redHalo.position.set(-0.38, 1.65, -0.14);
    const blueHalo = K.Textures.createGlowSprite('#3B82F6');
    blueHalo.scale.set(3.4, 3.4, 1); blueHalo.position.set(0.38, 1.65, -0.14);
    g.add(redHalo, blueHalo);

    const sideDecal = K.Textures.createShopBoard('KTR RIXA PATROL', 'UNIT 99 · FICTIONAL', '#0B0D12', '#38BDF8', 1.48, 0.36);
    sideDecal.position.set(1.02, 0.58, -0.05); sideDecal.rotation.y = Math.PI / 2; g.add(sideDecal);
    const sideDecalL = sideDecal.clone();
    sideDecalL.position.set(-1.02, 0.58, -0.05); sideDecalL.rotation.y = -Math.PI / 2; g.add(sideDecalL);

    [[-0.98, 1.32, true], [0.98, 1.32, true], [-0.98, -1.32, false], [0.98, -1.32, false]].forEach((wp) => {
      const pivot = new THREE.Group(); pivot.position.set(wp[0], 0.36, wp[1]);
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 16), new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 }));
      tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.30, 10), chromeMat);
      rim.rotation.z = Math.PI / 2;
      const cal = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.14, 0.14), redCalMat);
      wg.add(tire, rim, cal); pivot.add(wg); g.add(pivot);
      wheels.push(wg); if (wp[2]) frontWheelPivots.push(pivot);
    });

    [-0.66, 0.66].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.13, 0.08), hlMat.clone());
      hl.position.set(hx, 0.66, 2.10); g.add(hl); headlights.push(hl);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.08), blMat.clone());
      bl.position.set(hx, 0.68, -2.10); g.add(bl); brakeLights.push(bl);
    });

    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 10.5),
      new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.145, 7.2); beam.visible = false;
    g.add(beam); lightBeams.push(beam);

    g.userData = { wheels, frontWheelPivots, headlights, brakeLights, lightBeams, redBeacon, blueBeacon, redHalo, blueHalo };
    return g;
  }

  function buildPoliceChopperMesh() {
    const g = new THREE.Group();
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.25, metalness: 0.7 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.3 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.1, metalness: 0.9, transparent: true, opacity: 0.72 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.85, roughness: 0.25 });

    const fuse = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.55, 4.4), darkMat);
    fuse.castShadow = true; g.add(fuse);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.36, 4.2), whiteMat);
    stripe.position.y = -0.15; g.add(stripe);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 12), glassMat);
    nose.scale.set(0.95, 0.72, 1.25); nose.position.set(0, 0.05, 2.1); g.add(nose);
    const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 4.8), darkMat);
    tailBoom.position.set(0, 0.18, -4.4); g.add(tailBoom);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.65, 0.95), whiteMat);
    fin.position.set(0, 0.65, -6.6); g.add(fin);

    [-0.95, 0.95].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8), steelMat);
      skid.rotation.x = Math.PI / 2; skid.position.set(sx, -1.18, 0.1); g.add(skid);
    });

    const mainRotor = new THREE.Group(); mainRotor.position.set(0, 1.22, 0.1);
    mainRotor.add(new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.06, 0.28), steelMat));
    mainRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 9.2), steelMat));
    g.add(mainRotor);

    const tailRotor = new THREE.Group(); tailRotor.position.set(0.26, 0.75, -6.6);
    tailRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.55, 0.16), steelMat));
    g.add(tailRotor);

    const redStrobe = K.Textures.createGlowSprite('#EF4444');
    redStrobe.scale.set(3.8, 3.8, 1); redStrobe.position.set(-1.15, -0.2, 0.4);
    const blueStrobe = K.Textures.createGlowSprite('#3B82F6');
    blueStrobe.scale.set(3.8, 3.8, 1); blueStrobe.position.set(1.15, -0.2, 0.4);
    g.add(redStrobe, blueStrobe);

    g.userData = { mainRotor, tailRotor, redStrobe, blueStrobe };
    return g;
  }

  function buildExpressTrainMesh() {
    const train = new THREE.Group();
    const locoMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.3, metalness: 0.32 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.4 });
    const cabGlass = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.1, metalness: 0.9 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xFEF08A });

    const loco = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.8, 15.0), locoMat);
    loco.position.y = 2.1; loco.castShadow = true; train.add(loco);
    const locoStripe = new THREE.Mesh(new THREE.BoxGeometry(3.06, 0.65, 15.1), stripeMat);
    locoStripe.position.y = 1.9; train.add(locoStripe);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.95, 0.14), cabGlass);
    windshield.position.set(0, 2.85, -7.52); train.add(windshield);
    const windshieldS = windshield.clone();
    windshieldS.position.set(0, 2.85, 7.52); train.add(windshieldS);

    const namePlate = K.Textures.createShopBoard('WAP-7 · AHMEDABAD EXPRESS', 'પશ્ચિમ રેલ્વે · WESTERN RAILWAY', '#111827', '#FACC15', 7.2, 1.0);
    namePlate.position.set(-1.54, 2.75, 0); namePlate.rotation.y = -Math.PI / 2; train.add(namePlate);

    const hlN = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.12), hlMat.clone());
    hlN.position.set(0, 3.5, -7.56); train.add(hlN);
    const hlS = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.12), hlMat.clone());
    hlS.position.set(0, 3.5, 7.56); train.add(hlS);

    const beamN = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 22),
      new THREE.MeshBasicMaterial({ color: 0xFEF9C3, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
    );
    beamN.rotation.x = -Math.PI / 2; beamN.position.set(0, 0.18, -18.5);
    train.add(beamN);

    for (let c = 1; c <= 4; c++) {
      const coach = new THREE.Mesh(
        new THREE.BoxGeometry(2.86, 3.55, 16.5),
        new THREE.MeshStandardMaterial({ color: c % 2 === 0 ? 0x1D4ED8 : 0xB91C1C, roughness: 0.45 })
      );
      coach.position.set(0, 1.98, c * 17.6);
      coach.castShadow = true;
      train.add(coach);
    }

    train.userData = {
      wheels: [],
      frontWheelPivots: [],
      headlights: [hlN, hlS],
      brakeLights: [],
      lightBeams: [beamN]
    };
    return train;
  }


  function buildJetSkiMesh(colorHex = 0x06B6D4) {
    const g = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.22, metalness: 0.55 });
    const deckMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.24, metalness: 0.5 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.28, metalness: 0.6 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.85 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.9, roughness: 0.2 });

    // Sculpted V-Hull + Tapered Bow
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.34, 2.55), hullMat);
    hull.position.set(0, 0.24, 0); hull.castShadow = true; g.add(hull);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.95, 4), deckMat);
    bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4;
    bow.scale.set(1.15, 1, 0.45); bow.position.set(0, 0.38, 1.56); bow.castShadow = true; g.add(bow);

    // Top Deck & Side Stripes
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.24, 2.25), deckMat);
    deck.position.set(0, 0.48, 0.06); deck.castShadow = true; g.add(deck);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 2.1), accentMat);
    stripe.position.set(0, 0.44, 0.04); g.add(stripe);

    // Sculpted Riding Saddle & Steering Cowling
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 1.18), seatMat);
    seat.position.set(0, 0.68, -0.35); g.add(seat);
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.68), deckMat);
    cowl.position.set(0, 0.72, 0.62); cowl.rotation.x = -0.3; g.add(cowl);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 8), chromeMat);
    handle.rotation.z = Math.PI / 2; handle.position.set(0, 0.92, 0.48); g.add(handle);

    // Rear Waterjet Nozzle
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.28, 10), chromeMat);
    nozzle.rotation.x = Math.PI / 2; nozzle.position.set(0, 0.26, -1.36); g.add(nozzle);

    // Bow LED Headlight + Night Water Beam
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.08), new THREE.MeshBasicMaterial({ color: 0xE0F2FE }));
    hl.position.set(0, 0.68, 1.05); g.add(hl);
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 11),
      new THREE.MeshBasicMaterial({ color: 0xBAE6FD, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.18, 6.8); beam.visible = false;
    g.add(beam);

    g.userData = { wheels: [], frontWheelPivots: [], headlights: [hl], brakeLights: [], lightBeams: [beam] };
    return g;
  }

  function buildSpeedboatMesh(colorHex = 0xEF4444) {
    const g = new THREE.Group();
    const whiteHull = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.2, metalness: 0.35 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.24, metalness: 0.55 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.65 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0EA5E9, roughness: 0.08, metalness: 0.9, transparent: true, opacity: 0.58 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.9, roughness: 0.18 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0xE29B47, roughness: 0.72 });

    // Deep-V Hull + Sleek Pointed Bow
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.72, 4.7), whiteHull);
    hull.position.set(0, 0.42, -0.15); hull.castShadow = true; g.add(hull);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(1.56, 2.05, 4), whiteHull);
    bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4;
    bow.scale.set(1.02, 1, 0.42); bow.position.set(0, 0.48, 3.16); bow.castShadow = true; g.add(bow);

    // Racing Side Hull Accent Stripe
    const accent = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.22, 4.55), stripeMat);
    accent.position.set(0, 0.54, -0.1); g.add(accent);

    // Cockpit Recessed Deck, Seats & Steering Wheel
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 3.1), deckMat);
    floor.position.set(0, 0.48, -0.55); g.add(floor);
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.55, 0.85), deckMat);
    dash.position.set(0, 0.82, 0.82); g.add(dash);
    const frontDeck = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.20, 1.55), stripeMat);
    frontDeck.position.set(0, 0.82, 1.68); g.add(frontDeck);

    // Wrap-around Tinted Windshield
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.48, 0.10), glassMat);
    wind.position.set(0, 1.24, 0.98); wind.rotation.x = -0.45; g.add(wind);
    [-0.92, 0.92].forEach((sx) => {
      const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.95), glassMat);
      sideW.position.set(sx, 1.18, 0.52); g.add(sideW);
    });

    // Captain & Passenger Seats + Rear Lounge Bench
    [-0.48, 0.48].forEach((sx) => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.62), seatMat);
      s.position.set(sx, 0.72, -0.05); g.add(s);
    });
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.44, 0.68), seatMat);
    bench.position.set(0, 0.72, -1.52); g.add(bench);

    // Twin Outboard V8 Marine Engines at Stern
    [-0.44, 0.44].forEach((mx) => {
      const eng = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.88, 0.48), deckMat);
      eng.position.set(mx, 0.64, -2.62); eng.castShadow = true; g.add(eng);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.50), stripeMat);
      cap.position.set(mx, 1.02, -2.62); g.add(cap);
    });

    // Marine Navigation Lights (Red Port / Green Starboard) + Bow Spotlight
    const portL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xEF4444 }));
    portL.position.set(-1.05, 0.88, 1.6);
    const stbdL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22C55E }));
    stbdL.position.set(1.05, 0.88, 1.6);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.10), new THREE.MeshBasicMaterial({ color: 0xFEF9C3 }));
    hl.position.set(0, 0.92, 2.48);
    g.add(portL, stbdL, hl);

    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 16),
      new THREE.MeshBasicMaterial({ color: 0xFEF9C3, transparent: true, opacity: 0.15, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.22, 10.2); beam.visible = false;
    g.add(beam);

    g.userData = { wheels: [], frontWheelPivots: [], headlights: [hl], brakeLights: [], lightBeams: [beam] };
    return g;
  }


  function buildRiverfrontBuggyMesh(colorHex = 0x10B981) {
    const g = new THREE.Group();
    const paint = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.4 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.35 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.85 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85, roughness: 0.2 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xFEF9C3 });
    const blMat = new THREE.MeshBasicMaterial({ color: 0x7F1D1D });
    const wheels = [], frontWheelPivots = [], headlights = [], brakeLights = [], lightBeams = [];

    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.22, 2.95), paint);
    floor.position.set(0, 0.38, 0); floor.castShadow = true; g.add(floor);
    const frontHood = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 0.92), paint);
    frontHood.position.set(0, 0.64, 1.02); frontHood.castShadow = true; g.add(frontHood);
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.34, 0.42), seatMat);
    dash.position.set(0, 0.96, 0.62); g.add(dash);
    const seat1 = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.22, 0.54), whiteMat);
    seat1.position.set(0, 0.68, -0.02); g.add(seat1);
    const seat2 = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.22, 0.54), whiteMat);
    seat2.position.set(0, 0.68, -0.95); g.add(seat2);

    [[-0.68, 0.72], [0.68, 0.72], [-0.68, -1.25], [0.68, -1.25]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.38, 8), chromeMat);
      p.position.set(px, 1.34, pz); g.add(p);
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.10, 2.38), whiteMat);
    canopy.position.set(0, 2.04, -0.25); canopy.castShadow = true; g.add(canopy);

    const sign = K.Textures.createShopBoard('SABARMATI E-BUGGY', 'RIVERFRONT ECO SHUTTLE', '#064E3B', '#6EE7B7', 1.32, 0.28);
    sign.position.set(0, 2.18, 0.95); g.add(sign);

    [[-0.76, 1.02, true], [0.76, 1.02, true], [-0.76, -1.02, false], [0.76, -1.02, false]].forEach((wp) => {
      const pivot = new THREE.Group(); pivot.position.set(wp[0], 0.28, wp[1]);
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.20, 14), tireMat);
      tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 10), chromeMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim); pivot.add(wg); g.add(pivot);
      wheels.push(wg); if (wp[2]) frontWheelPivots.push(pivot);
    });

    [-0.5, 0.5].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.06), hlMat.clone());
      hl.position.set(hx, 0.72, 1.50); g.add(hl); headlights.push(hl);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.06), blMat.clone());
      bl.position.set(hx, 0.62, -1.49); g.add(bl); brakeLights.push(bl);
    });
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 9.5),
      new THREE.MeshBasicMaterial({ color: 0xFEF9C3, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.145, 6.2); beam.visible = false;
    g.add(beam); lightBeams.push(beam);

    g.userData = { wheels, frontWheelPivots, headlights, brakeLights, lightBeams };
    return g;
  }

  function buildRiverCruiseMesh() {
    const g = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.22, metalness: 0.3 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.35, metalness: 0.5 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.28, metalness: 0.7 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.1, metalness: 0.85, transparent: true, opacity: 0.55 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.78 });

    // Wide Catamaran / Cruise Hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 11.4), hullMat);
    hull.position.set(0, 0.58, 0); hull.castShadow = true; g.add(hull);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(3.1, 3.2, 4), hullMat);
    bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4;
    bow.scale.set(1.0, 1.0, 0.42); bow.position.set(0, 0.66, 7.25); bow.castShadow = true; g.add(bow);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.26, 11.3), goldMat);
    stripe.position.set(0, 0.85, 0); g.add(stripe);

    // Lower Glass Dining Cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.75, 7.6), glassMat);
    cabin.position.set(0, 2.02, -0.4); g.add(cabin);
    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 8.8), woodMat);
    upperDeck.position.set(0, 2.98, -0.4); upperDeck.castShadow = true; g.add(upperDeck);

    // Upper Open-Air Sky Lounge & Illuminated Banner
    const railMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.85, roughness: 0.2 });
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 8.6), railMat); railL.position.set(-2.05, 3.45, -0.4);
    const railR = railL.clone(); railR.position.x = 2.05;
    const helm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.9), navyMat); helm.position.set(0, 3.55, 3.2);
    g.add(railL, railR, helm);

    // Warm Golden Cruise Deck String Bulbs
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xFEF08A });
    for (let bz = -4.2; bz <= 3.6; bz += 1.3) {
      [-2.05, 2.05].forEach((bx) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), bulbMat);
        b.position.set(bx, 3.92, bz); g.add(b);
      });
    }

    const bannerL = K.Textures.createShopBoard('SABARMATI RIVER CRUISE', 'અક્ષર રિવર ક્રૂઝ · AMDAVAD', '#0F172A', '#FACC15', 6.8, 0.95);
    bannerL.position.set(-2.22, 2.25, -0.4); bannerL.rotation.y = -Math.PI / 2; g.add(bannerL);
    const bannerR = bannerL.clone(); bannerR.position.x = 2.22; bannerR.rotation.y = Math.PI / 2; g.add(bannerR);

    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.14), new THREE.MeshBasicMaterial({ color: 0xFEF9C3 }));
    hl.position.set(0, 1.35, 5.75); g.add(hl);
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(6.5, 24),
      new THREE.MeshBasicMaterial({ color: 0xFEF9C3, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.25, 17.8); beam.visible = false;
    g.add(beam);

    g.userData = { wheels: [], frontWheelPivots: [], headlights: [hl], brakeLights: [], lightBeams: [beam] };
    return g;
  }


  // =========================================================================
  // ANATOMICALLY ACCURATE AHMEDABAD BAJAJ-RE STYLE 3-WHEELER RIXA BUILDER
  // Shared by both Classic Green/Yellow CNG Rixas & Hero KTR Turbo Rixa #01!
  // =========================================================================
  function buildAuthenticRixaMesh(opts = {}) {
    const isTurbo = !!opts.isTurbo;
    const g = new THREE.Group();

    const lowerCol = isTurbo ? 0x059669 : 0x15803D;
    const upperCol = isTurbo ? 0xE29B47 : (opts.colorHex || 0xFACC15);
    const roofCol  = isTurbo ? 0x11151E : 0x17181D;

    const lowerPaint = new THREE.MeshStandardMaterial({
      color: lowerCol, roughness: isTurbo ? 0.20 : 0.32, metalness: isTurbo ? 0.52 : 0.34, envMapIntensity: 1.3
    });
    const upperPaint = new THREE.MeshStandardMaterial({
      color: upperCol, roughness: isTurbo ? 0.18 : 0.30, metalness: isTurbo ? 0.72 : 0.28, envMapIntensity: 1.35
    });
    const canopyMat = new THREE.MeshStandardMaterial({
      color: roofCol, roughness: isTurbo ? 0.36 : 0.86, metalness: isTurbo ? 0.42 : 0.08
    });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.45, metalness: 0.62 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.90 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.92, roughness: 0.16 });
    const alloyMat  = new THREE.MeshStandardMaterial({ color: isTurbo ? 0xE29B47 : 0xCBD5E1, metalness: 0.85, roughness: 0.22 });
    const seatMat   = new THREE.MeshStandardMaterial({ color: isTurbo ? 0x18181B : 0x291E18, roughness: 0.76 });
    const seatPipe  = new THREE.MeshStandardMaterial({ color: isTurbo ? 0x38BDF8 : 0xD97706, roughness: 0.55 });
    const windGlass = new THREE.MeshStandardMaterial({
      color: isTurbo ? 0x7DD3FC : 0xCFE8FA, transparent: true, opacity: 0.32, roughness: 0.06, metalness: 0.85
    });
    const hlMat     = new THREE.MeshBasicMaterial({ color: isTurbo ? 0xE0F2FE : 0xFEF9C3 });
    const blMat     = new THREE.MeshBasicMaterial({ color: 0x7F1D1D });
    const amberMat  = new THREE.MeshBasicMaterial({ color: 0xF59E0B });
    const cyanGlow  = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });
    const beamMat   = new THREE.MeshBasicMaterial({
      color: isTurbo ? 0xE0F2FE : 0xFEF9C3, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide
    });

    const wheels = [], frontWheelPivots = [], headlights = [], brakeLights = [], lightBeams = [];

    // Detailed Multi-Spoke Rixa Wheel (8-inch classic steel/hubcap or 5-spoke gold sport alloy!)
    function buildRixaWheel(r, w) {
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 18), rubberMat);
      tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const sidewall = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, w * 0.24, 6, 16), rubberMat);
      sidewall.rotation.y = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.60, r * 0.60, w + 0.02, 14), alloyMat);
      rim.rotation.z = Math.PI / 2;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.24, r * 0.24, w + 0.045, 10), chromeMat);
      hub.rotation.z = Math.PI / 2;
      wg.add(tire, rim, hub);
      // 5 crisp spokes on both faces
      for (let s = 0; s < 5; s++) {
        const a = (s / 5) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(w + 0.032, r * 0.96, 0.036), isTurbo ? alloyMat : darkMetal);
        spoke.rotation.x = a;
        wg.add(spoke);
      }
      if (isTurbo) {
        const cal = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.10, 0.10), new THREE.MeshBasicMaterial({ color: 0xEF4444 }));
        cal.position.set(0, 0.06, 0.06);
        wg.add(cal);
      }
      return wg;
    }

    // -----------------------------------------------------------------------
    // 1. UNDERCARRIAGE CHASSIS, FLOORBOARD & STEP-IN FOOTWELL
    // -----------------------------------------------------------------------
    const chassisRail = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.10, 2.22), darkMetal);
    chassisRail.position.set(0, 0.28, -0.02); g.add(chassisRail);

    // Textured Black Rubber Floor Mat Deck (open step-in!)
    const floorMatMesh = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 2.02), rubberMat);
    floorMatMesh.position.set(0, 0.35, -0.04); floorMatMesh.receiveShadow = true; g.add(floorMatMesh);

    // Grounded Contact Shadow Disc under Rixa (stays crisp even when real-time shadows rest in Cool mode!)
    const cShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.78, 2.86),
      new THREE.MeshBasicMaterial({ color: 0x05070B, transparent: true, opacity: 0.44, depthWrite: false })
    );
    cShadow.rotation.x = -Math.PI / 2;
    cShadow.position.set(0, 0.015, 0.04);
    g.add(cShadow);

    // Sculpted Lower Rocker Sill / Side Skirts ending cleanly in front of the rear wheel-well!
    [-0.73, 0.73].forEach((sx) => {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 1.14), isTurbo ? darkMetal : lowerPaint);
      sill.position.set(sx, 0.40, 0.12); sill.castShadow = true; g.add(sill);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.042, 1.10), isTurbo ? cyanGlow : chromeMat);
      trim.position.set(sx + Math.sign(sx) * 0.048, 0.41, 0.12); g.add(trim);
    });

    // Rear Differential Axle & Coil Spring Shocks under rear deck
    const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.38, 8), darkMetal);
    rearAxle.rotation.z = Math.PI / 2; rearAxle.position.set(0, 0.28, -0.84); g.add(rearAxle);
    [-0.56, 0.56].forEach((sx) => {
      const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.38, 8), isTurbo ? upperPaint : chromeMat);
      shock.position.set(sx, 0.44, -0.84); shock.rotation.z = sx > 0 ? 0.14 : -0.14; g.add(shock);
    });

    // -----------------------------------------------------------------------
    // 2. ICONIC TAPERED BAJAJ-RE FRONT NOSE SHIELD, GRILLE & HEADLIGHT COWL
    // -----------------------------------------------------------------------
    // Sculpted Tapered Front Apron (narrower at nose, curving back smoothly to driver cowl)
    const noseLower = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.44, 0.52), lowerPaint);
    noseLower.position.set(0, 0.56, 1.04); noseLower.rotation.x = -0.12; noseLower.castShadow = true; g.add(noseLower);

    // Tapered Upper Yellow/Gold Cowl with sculpted central crease
    const noseUpper = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.40, 0.58), upperPaint);
    noseUpper.position.set(0, 0.94, 0.96); noseUpper.rotation.x = -0.22; noseUpper.castShadow = true; g.add(noseUpper);

    // Rounded Side Cheeks bridging Front Cowl to Side Sills!
    [-0.60, 0.60].forEach((sx) => {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.62), lowerPaint);
      cheek.position.set(sx, 0.72, 0.86); cheek.rotation.y = sx > 0 ? 0.22 : -0.22; cheek.castShadow = true; g.add(cheek);
      const cheekTop = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.22, 0.58), upperPaint);
      cheekTop.position.set(sx, 1.04, 0.84); cheekTop.rotation.y = sx > 0 ? 0.22 : -0.22; g.add(cheekTop);
    });

    // Front Nose Center Chrome/Gold Ridge + Recessed Horizontal Air Vent Slats
    const centerCrease = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.64, 0.08), upperPaint);
    centerCrease.position.set(0, 0.84, 1.29); centerCrease.rotation.x = -0.18; g.add(centerCrease);
    for (let vy = 0; vy < 3; vy++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.032, 0.04), darkMetal);
      slat.position.set(0, 0.70 + vy * 0.065, 1.30 - vy * 0.012); g.add(slat);
    }

    // Iconic Front Chrome Bumper Bar + Rubber Corner Overriders!
    const frontBumper = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 1.22, 10), isTurbo ? darkMetal : chromeMat);
    frontBumper.rotation.z = Math.PI / 2; frontBumper.position.set(0, 0.42, 1.36); g.add(frontBumper);
    [-0.56, 0.56].forEach((bx) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.10), rubberMat);
      cap.position.set(bx, 0.42, 1.37); g.add(cap);
    });

    // Twin Authentic Bajaj RE Headlights + Amber Side Turn Indicators!
    [-0.38, 0.38].forEach((hx) => {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.08), darkMetal);
      housing.position.set(hx, 0.86, 1.25); g.add(housing);
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.11, 0.04), hlMat.clone());
      lens.position.set(hx, 0.86, 1.295); g.add(lens); headlights.push(lens);
      if (isTurbo) {
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 14), cyanGlow);
        halo.position.set(hx, 0.86, 1.33); g.add(halo);
      }
      // Corner Amber Turn Indicator
      const ind = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.06), amberMat);
      ind.position.set(hx + Math.sign(hx) * 0.16, 0.86, 1.24);
      ind.rotation.y = Math.sign(hx) * 0.35; g.add(ind);
    });

    // Front License Plate & Classic Emblem Badge
    if (K.Textures.createLicensePlate) {
      const fp = K.Textures.createLicensePlate(isTurbo ? 'GJ-01 KR 0001' : 'GJ-01 AU 4021', true);
      fp.position.set(0, 0.54, 1.33); g.add(fp);
    }

    // -----------------------------------------------------------------------
    // 3. STEERABLE FRONT FORK, CURVED FENDER & SINGLE FRONT WHEEL!
    // -----------------------------------------------------------------------
    const fPivot = new THREE.Group();
    fPivot.position.set(0, 0.28, 1.12);
    const fw = buildRixaWheel(0.28, 0.19);
    fPivot.add(fw);
    // Front Steering Fork Strut + Curved Mudguard Arch rotating WITH the front wheel!
    const forkTube = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.56, 8), chromeMat);
    forkTube.position.set(0, 0.30, -0.04); forkTube.rotation.x = -0.18; fPivot.add(forkTube);
    const fenderGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14, 1, true, -Math.PI * 0.44, Math.PI * 0.88);
    fenderGeo.rotateZ(Math.PI / 2);
    fenderGeo.rotateX(-Math.PI / 2);
    const frontFender = new THREE.Mesh(fenderGeo, isTurbo ? upperPaint : lowerPaint);
    frontFender.position.set(0, 0.02, 0);
    frontFender.material = frontFender.material.clone();
    frontFender.material.side = THREE.DoubleSide;
    fPivot.add(frontFender);
    g.add(fPivot);
    wheels.push(fw);
    frontWheelPivots.push(fPivot);

    // -----------------------------------------------------------------------
    // 4. WRAPAROUND WINDSHIELD FRAME, WORKING WIPER & SIDE WING MIRRORS
    // -----------------------------------------------------------------------
    const wsGrp = new THREE.Group();
    wsGrp.position.set(0, 1.44, 0.80);
    wsGrp.rotation.x = -0.18;

    const glassPane = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.64, 0.04), windGlass);
    wsGrp.add(glassPane);
    // Outer painted Bajaj RE windshield frame + thick black rubber gasket
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.09, 0.09), upperPaint); frameTop.position.y = 0.35;
    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.08, 0.09), upperPaint); frameBot.position.y = -0.34;
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.09), upperPaint); pillarL.position.x = -0.61;
    const pillarR = pillarL.clone(); pillarR.position.x = 0.61;
    const gasketL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.66, 0.06), rubberMat); gasketL.position.x = -0.57;
    const gasketR = gasketL.clone(); gasketR.position.x = 0.57;
    wsGrp.add(frameTop, frameBot, pillarL, pillarR, gasketL, gasketR);

    // Real Single Animated Windshield Wiper mounted at bottom center!
    const wiperPivot = new THREE.Group();
    wiperPivot.position.set(0, -0.31, 0.055);
    const wiperArm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.46, 0.02), darkMetal);
    wiperArm.position.y = 0.22;
    const wiperBlade = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.32, 0.024), rubberMat);
    wiperBlade.position.set(0, 0.34, -0.01);
    wiperPivot.add(wiperArm, wiperBlade);
    wsGrp.add(wiperPivot);

    // Side-View Wing Mirrors on Both A-Pillars!
    [-0.66, 0.66].forEach((mx) => {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.20, 6), darkMetal);
      stalk.rotation.z = Math.PI / 2; stalk.position.set(mx + Math.sign(mx) * 0.09, -0.10, 0.04);
      const mirCase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.04), darkMetal);
      mirCase.position.set(mx + Math.sign(mx) * 0.19, -0.08, 0.04);
      const mirFace = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.085), chromeMat);
      mirFace.position.set(mx + Math.sign(mx) * 0.19, -0.08, 0.018); mirFace.rotation.y = Math.PI;
      wsGrp.add(stalk, mirCase, mirFace);
    });

    // Swinging Kalupur Cockpit Hanging Tassel / Good-Luck Mirror Charm!
    const charmPivot = new THREE.Group();
    charmPivot.position.set(0, 0.28, -0.06);
    const stringM = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.13, 5), chromeMat);
    stringM.position.y = -0.065;
    const charmOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.042, 0),
      new THREE.MeshBasicMaterial({ color: isTurbo ? 0x38BDF8 : 0xF97316 })
    );
    charmOrb.position.y = -0.14;
    charmPivot.add(stringM, charmOrb);
    wsGrp.add(charmPivot);

    g.add(wsGrp);

    // -----------------------------------------------------------------------
    // 5. OPEN-SIDED CABIN, REAR QUARTER PANELS, WHEEL ARCHES & ENGINE HATCH
    // -----------------------------------------------------------------------
    // Rear Quarter Side Panels cleared above rear wheel arch (zero clipping through rear tires!)
    [-0.72, 0.72].forEach((sx) => {
      const rearSideLower = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.36, 0.88), lowerPaint);
      rearSideLower.position.set(sx - Math.sign(sx) * 0.03, 0.80, -0.82); rearSideLower.castShadow = true; g.add(rearSideLower);
      const rearSideBelt = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.14, 0.92), upperPaint);
      rearSideBelt.position.set(sx, 1.02, -0.82); g.add(rearSideBelt);

      // Curved Rear Wheel-Arch Flare!
      const archFlare = new THREE.Mesh(
        new THREE.TorusGeometry(0.34, 0.048, 8, 16, Math.PI),
        isTurbo ? upperPaint : rubberMat
      );
      archFlare.rotation.y = Math.PI / 2;
      archFlare.position.set(sx + Math.sign(sx) * 0.05, 0.34, -0.84);
      g.add(archFlare);

      // Authentic Rear Mudflaps hanging behind both rear wheels!
      const mudflap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.03), rubberMat);
      mudflap.position.set(sx - Math.sign(sx) * 0.04, 0.22, -1.16);
      mudflap.rotation.x = 0.18; g.add(mudflap);

      // Curved Chrome Passenger Entry Grab-Bar & Half-Door Safety Rail!
      const grabCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.42, 0.52),
        new THREE.Vector3(sx, 0.82, 0.44),
        new THREE.Vector3(sx, 0.84, -0.36),
        new THREE.Vector3(sx, 0.46, -0.38)
      ]);
      const grabBar = new THREE.Mesh(new THREE.TubeGeometry(grabCurve, 12, 0.022, 6, false), isTurbo ? upperPaint : chromeMat);
      g.add(grabBar);
    });

    // Rear Bulkhead Engine Compartment Box + Horizontal Louver Cooling Vents!
    const rearPanel = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.72, 0.32), lowerPaint);
    rearPanel.position.set(0, 0.68, -1.14); rearPanel.castShadow = true; g.add(rearPanel);
    const rearBelt = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.16, 0.34), upperPaint);
    rearBelt.position.set(0, 1.08, -1.14); g.add(rearBelt);

    // Ribbed Rear Engine Cooling Louvers
    for (let lv = 0; lv < 4; lv++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.032, 0.04), darkMetal);
      vent.position.set(0, 0.56 + lv * 0.075, -1.31); g.add(vent);
    }

    // Rear Tubular Steel Bumper + Taillights + Reverse/Indicator Pods + CNG Sticker + License Plate
    const rearBumper = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.54, 10), isTurbo ? darkMetal : chromeMat);
    rearBumper.rotation.z = Math.PI / 2; rearBumper.position.set(0, 0.36, -1.34); g.add(rearBumper);

    [-0.58, 0.58].forEach((bx) => {
      const tlFrame = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.07), darkMetal);
      tlFrame.position.set(bx, 0.74, -1.30); g.add(tlFrame);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.04), blMat.clone());
      bl.position.set(bx - Math.sign(bx) * 0.04, 0.74, -1.33); g.add(bl); brakeLights.push(bl);
      const rInd = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.095, 0.04), amberMat);
      rInd.position.set(bx + Math.sign(bx) * 0.07, 0.74, -1.33); g.add(rInd);
    });

    if (K.Textures.createLicensePlate) {
      const rp = K.Textures.createLicensePlate(isTurbo ? 'GJ-01 KR 0001' : 'GJ-01 AU 4021', true);
      rp.position.set(0, 0.44, -1.32); rp.rotation.y = Math.PI; g.add(rp);
    }

    // Authentic Green Diamond CNG Sticker on Back-Left + Subtle Rear Branding Board
    const cngTex = K.Textures.makeCanvasTexture(96, 96, (ctx, W, H) => {
      ctx.fillStyle = '#15803D';
      ctx.beginPath(); ctx.moveTo(W/2, 6); ctx.lineTo(W-6, H/2); ctx.lineTo(W/2, H-6); ctx.lineTo(6, H/2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 26px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CNG', W/2, H/2 + 1);
    }, 'rixa_cng_badge');
    const cngSticker = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({ map: cngTex, transparent: true }));
    cngSticker.position.set(-0.56, 0.94, -1.315); cngSticker.rotation.y = Math.PI; g.add(cngSticker);

    // Exhaust Pipe(s): Single Classic Silencer on Street Rixa OR Twin Chrome Turbo Pipes on KTR Turbo Rixa!
    if (isTurbo) {
      [-0.44, 0.44].forEach((ex) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.46, 10), chromeMat);
        pipe.rotation.x = Math.PI / 2; pipe.position.set(ex, 0.28, -1.36); g.add(pipe);
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.08, 10), cyanGlow);
        tip.rotation.x = Math.PI / 2; tip.position.set(ex, 0.28, -1.58); g.add(tip);
      });
    } else {
      const silencer = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.42, 8), darkMetal);
      silencer.rotation.x = Math.PI / 2; silencer.position.set(-0.46, 0.26, -1.26); g.add(silencer);
    }

    // Two Rear Wheels (cleanly spaced outside chassis rail, fully visible under wheel-arch flares!)
    [-0.71, 0.71].forEach((rx) => {
      const rw = buildRixaWheel(0.28, 0.22);
      rw.position.set(rx, 0.28, -0.84);
      g.add(rw);
      wheels.push(rw);
    });

    // -----------------------------------------------------------------------
    // 6. AUTHENTIC DOMED CANVAS / CARBON CANOPY WITH ARCHED RIBS & PEEP WINDOW
    // -----------------------------------------------------------------------
    // 4 Sleek Tubular Steel Roof Support Pillars
    [[-0.64, 0.64], [0.64, 0.64], [-0.66, -1.04], [0.66, -1.04]].forEach(([px, pz], idx) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.94, 8), isTurbo ? upperPaint : darkMetal);
      p.position.set(px, 1.50, pz);
      if (idx < 2) p.rotation.x = -0.14;
      g.add(p);
    });

    // Arched Domed Canopy Roof (Real Cylindrical Vault — NOT a flat plank!)
    const canopyLen = 2.08;
    const roofVaultGeo = new THREE.CylinderGeometry(0.84, 0.84, canopyLen, 16, 1, true, -Math.PI * 0.34, Math.PI * 0.68);
    roofVaultGeo.rotateX(-Math.PI / 2);
    const roofVaultMat = canopyMat.clone();
    roofVaultMat.side = THREE.DoubleSide;
    const roofVault = new THREE.Mesh(roofVaultGeo, roofVaultMat);
    roofVault.scale.set(0.96, 0.42, 1.0);
    roofVault.position.set(0, 1.76, -0.22);
    roofVault.castShadow = true;
    g.add(roofVault);

    // Side Valance Canvas Trim Flaps along Left & Right Roof Eaves
    [-0.73, 0.73].forEach((sx) => {
      const valance = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, canopyLen), canopyMat);
      valance.position.set(sx, 1.94, -0.22); g.add(valance);
      if (isTurbo) {
        const ledTrim = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.042, canopyLen + 0.04), cyanGlow);
        ledTrim.position.set(sx, 1.88, -0.22); g.add(ledTrim);
      }
    });

    // Sloped Front Brow Visor above Windshield
    const browVisor = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.09, 0.32), isTurbo ? upperPaint : canopyMat);
    browVisor.position.set(0, 1.96, 0.82); browVisor.rotation.x = 0.24; g.add(browVisor);

    // Rear Canvas Hood Flap + Authentic Clear Vinyl Rear Peep-Window!
    const rearCanvas = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.90, 0.08), canopyMat);
    rearCanvas.position.set(0, 1.54, -1.24); rearCanvas.rotation.x = 0.08; rearCanvas.castShadow = true; g.add(rearCanvas);
    const peepWin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.28, 0.10), windGlass);
    peepWin.position.set(0, 1.72, -1.23); peepWin.rotation.x = 0.08; g.add(peepWin);

    // Rear ZYRAC / KTR Signage Plaque neatly under Peep-Window
    const backBoard = isTurbo
      ? K.Textures.createZyracBrandedBoard('KTR TURBO RIXA #01', 'BY ZYRAC · @zyrac__', 1.24, 0.34)
      : K.Textures.createZyracBrandedBoard('HORN OK · ZYRAC', 'zyrac.in · KALUPUR', 1.18, 0.30);
    backBoard.position.set(0, 1.34, -1.29); backBoard.rotation.y = Math.PI; g.add(backBoard);

    // -----------------------------------------------------------------------
    // 7. REAL COCKPIT: TURNING T-HANDLEBAR, DIGITAL FARE METER & TUFTED SEATS
    // -----------------------------------------------------------------------
    // Inner Dashboard Console + Key Switch + Glove Shelf
    const dashBoard = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.22, 0.34), darkMetal);
    dashBoard.position.set(0, 0.96, 0.72); g.add(dashBoard);

    // Speedometer Gauge Pod in Center of Dashboard
    const gaugeTex = K.Textures.makeCanvasTexture(128, 64, (ctx, W, H) => {
      ctx.fillStyle = '#090D16'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = isTurbo ? '#38BDF8' : '#E29B47'; ctx.lineWidth = 4; ctx.strokeRect(3, 3, W-6, H-6);
      ctx.beginPath(); ctx.arc(36, 36, 20, Math.PI, 0); ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 16px "JetBrains Mono", monospace';
      ctx.fillText(isTurbo ? 'TURBO' : 'CNG OK', 64, 38);
    }, isTurbo ? 'rixa_dash_turbo' : 'rixa_dash_std');
    const gaugePod = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.13), new THREE.MeshBasicMaterial({ map: gaugeTex }));
    gaugePod.position.set(0, 1.07, 0.54); gaugePod.rotation.set(-0.35, Math.PI, 0, 'YXZ'); g.add(gaugePod);

    // AUTHENTIC GLOWING DIGITAL FARE METER (Mounted on Left/Right Dash Pillar!)
    const meterGrp = new THREE.Group();
    meterGrp.position.set(-0.46, 1.09, 0.60);
    meterGrp.rotation.y = 0.32;
    const meterBox = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.10), darkMetal);
    meterGrp.add(meterBox);
    const meterTex = K.Textures.makeCanvasTexture(128, 64, (ctx, W, H) => {
      ctx.fillStyle = '#070A0F'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, W-4, H-4);
      ctx.fillStyle = '#22C55E'; ctx.font = 'bold 26px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('₹25.00', W/2, 26);
      ctx.fillStyle = '#EF4444'; ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillText(isTurbo ? 'KTR HIRED' : 'FOR HIRE', W/2, 50);
    }, isTurbo ? 'rixa_meter_turbo' : 'rixa_meter_std');
    const meterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.11), new THREE.MeshBasicMaterial({ map: meterTex }));
    meterFace.position.set(0, 0, -0.052); meterFace.rotation.y = Math.PI;
    meterGrp.add(meterFace);
    g.add(meterGrp);

    // REAL TURNING T-HANDLEBAR STEERING ASSEMBLY (Spins cleanly on true tilted steering column!)
    const steerColGrp = new THREE.Group();
    steerColGrp.position.set(0, 0.98, 0.64);
    steerColGrp.rotation.x = -0.24;
    const handlebarPivot = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.34, 8), chromeMat);
    stem.position.y = -0.04; handlebarPivot.add(stem);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 8), chromeMat);
    bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.13, -0.04); handlebarPivot.add(bar);
    [-0.28, 0.28].forEach((gx) => {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.15, 8), rubberMat);
      grip.rotation.z = Math.PI / 2; grip.position.set(gx, 0.13, -0.04); handlebarPivot.add(grip);
    });
    steerColGrp.add(handlebarPivot);
    g.add(steerColGrp);

    // Quilted Driver Saddle + Partition Backrest + Passenger Grab Rail!
    const dCushion = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.44), seatMat);
    dCushion.position.set(0, 0.74, 0.22); g.add(dCushion);
    const dBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.42, 0.11), seatMat);
    dBack.position.set(0, 0.98, -0.02); dBack.rotation.x = -0.14; g.add(dBack);
    const dPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 8), chromeMat);
    dPipe.rotation.z = Math.PI / 2; dPipe.position.set(0, 1.22, -0.06); g.add(dPipe);

    // Plush Tufted Rear Passenger Bench + Padded Backrest + Piping!
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.34, 0.52), lowerPaint);
    pBase.position.set(0, 0.54, -0.62); g.add(pBase);
    const pCushion = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.16, 0.54), seatMat);
    pCushion.position.set(0, 0.76, -0.60); g.add(pCushion);
    const pBack = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.54, 0.14), seatMat);
    pBack.position.set(0, 1.06, -0.92); pBack.rotation.x = -0.16; g.add(pBack);
    const pTrim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.04, 0.04), seatPipe);
    pTrim.position.set(0, 0.84, -0.33); g.add(pTrim);

    // -----------------------------------------------------------------------
    // 8. HERO KTR TURBO RIXA #01 EXCLUSIVES (ROOF WING, SIDE BADGES, UNDERGLOW)
    // -----------------------------------------------------------------------
    if (isTurbo) {
      const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.065, 0.32), upperPaint);
      spoiler.position.set(0, 2.24, -1.16); spoiler.rotation.x = 0.16; spoiler.castShadow = true; g.add(spoiler);
      [-0.56, 0.56].forEach((sx) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.16), darkMetal);
        strut.position.set(sx, 2.11, -1.12); g.add(strut);
      });
      const sideBadgeR = K.Textures.createShopBoard('KTR TURBO #01', 'KALUPUR THEFT RIXA', '#090D16', '#38BDF8', 0.82, 0.24);
      sideBadgeR.position.set(0.80, 0.72, -0.82); sideBadgeR.rotation.y = Math.PI / 2; g.add(sideBadgeR);
      const sideBadgeL = sideBadgeR.clone();
      sideBadgeL.position.set(-0.80, 0.72, -0.82); sideBadgeL.rotation.y = -Math.PI / 2; g.add(sideBadgeL);

      const underGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.85, 2.75),
        new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
      );
      underGlow.rotation.x = -Math.PI / 2; underGlow.position.y = 0.14; g.add(underGlow);
    }

    // Night Headlight Ground Cone
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(isTurbo ? 2.9 : 2.4, isTurbo ? 11.0 : 9.5), beamMat);
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.145, 6.5); beam.visible = false;
    g.add(beam); lightBeams.push(beam);

    g.userData = {
      wheels, frontWheelPivots, headlights, brakeLights, lightBeams,
      handlebarPivot, wiperPivot, charmPivot, isRixa: true
    };
    return g;
  }

  function buildKtrTurboRixaMesh() {
    return buildAuthenticRixaMesh({ isTurbo: true });
  }

  // =========================================================================
  // AUTHENTIC DUBAI VEHICLE FLEET (Dubai Taxi, VIP Luxury SUV, Desert Buggy, KTR Dubai Super-Patrol)
  // =========================================================================
  function buildDubaiTaxiMesh() {
    const g = new THREE.Group();
    const creamPaint = new THREE.MeshStandardMaterial({ color: 0xF3E6C8, roughness: 0.22, metalness: 0.35, envMapIntensity: 1.25 });
    const redRoof = new THREE.MeshStandardMaterial({ color: 0xDC2626, roughness: 0.25, metalness: 0.4 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.10, metalness: 0.9 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.88, roughness: 0.2 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xFEF9C3 });
    const blMat = new THREE.MeshBasicMaterial({ color: 0x7F1D1D });
    const wheels = [], frontWheelPivots = [], headlights = [], brakeLights = [], lightBeams = [];

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.56, 4.10), creamPaint);
    chassis.position.y = 0.54; chassis.castShadow = true; g.add(chassis);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.52, 2.02), glass);
    cabin.position.set(0, 1.06, -0.10); cabin.castShadow = true; g.add(cabin);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.10, 1.72), redRoof);
    roof.position.set(0, 1.35, -0.10); g.add(roof);
    // Iconic Yellow Glowing Dubai TAXI Roof Sign
    const taxiPod = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.22), new THREE.MeshBasicMaterial({ color: 0xFACC15 }));
    taxiPod.position.set(0, 1.48, 0.10); g.add(taxiPod);

    const doorR = K.Textures.createShopBoard('DUBAI TAXI · RTA', 'دبي تاكسي · AED METER', '#F3E6C8', '#DC2626', 1.45, 0.34);
    doorR.position.set(0.96, 0.56, 0); doorR.rotation.y = Math.PI / 2; g.add(doorR);
    const doorL = doorR.clone(); doorL.position.x = -0.96; doorL.rotation.y = -Math.PI / 2; g.add(doorL);

    if (K.Textures.createLicensePlate) {
      const rp = K.Textures.createLicensePlate('DXB · T 4821', false);
      rp.position.set(0, 0.44, -2.06); rp.rotation.y = Math.PI; g.add(rp);
      const fp = K.Textures.createLicensePlate('DXB · T 4821', false);
      fp.position.set(0, 0.36, 2.06); g.add(fp);
    }

    [[-0.95, 1.30, true], [0.95, 1.30, true], [-0.95, -1.30, false], [0.95, -1.30, false]].forEach((wp) => {
      const piv = new THREE.Group(); piv.position.set(wp[0], 0.34, wp[1]);
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 14), tireMat);
      tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.27, 10), chrome);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim); piv.add(wg); g.add(piv);
      wheels.push(wg); if (wp[2]) frontWheelPivots.push(piv);
    });
    [-0.64, 0.64].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), hlMat.clone());
      hl.position.set(hx, 0.62, 2.06); g.add(hl); headlights.push(hl);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.08), blMat.clone());
      bl.position.set(hx, 0.64, -2.06); g.add(bl); brakeLights.push(bl);
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 10.5), new THREE.MeshBasicMaterial({ color: 0xFEF9C3, transparent: true, opacity: 0.15, depthWrite: false, side: THREE.DoubleSide }));
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.145, 7.0); beam.visible = false;
    g.add(beam); lightBeams.push(beam);
    g.userData = { wheels, frontWheelPivots, headlights, brakeLights, lightBeams };
    return g;
  }

  function buildLuxurySuvMesh(colorHex = 0x111318) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.18, metalness: 0.72, envMapIntensity: 1.4 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.92, roughness: 0.16 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x090D16, roughness: 0.08, metalness: 0.92 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xE29B47, metalness: 0.82, roughness: 0.22 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xE0F2FE });
    const blMat = new THREE.MeshBasicMaterial({ color: 0x7F1D1D });
    const wheels = [], frontWheelPivots = [], headlights = [], brakeLights = [], lightBeams = [];

    // Boxy VIP G-Class Silhouette
    const lower = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.72, 4.42), bodyMat);
    lower.position.y = 0.74; lower.castShadow = true; g.add(lower);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.86, 2.75), bodyMat);
    cabin.position.set(0, 1.50, -0.52); cabin.castShadow = true; g.add(cabin);
    const winSide = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.56, 2.48), glass);
    winSide.position.set(0, 1.52, -0.52); g.add(winSide);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.58, 0.08), glass);
    wind.position.set(0, 1.52, 0.86); wind.rotation.x = -0.14; g.add(wind);

    // Chrome Slatted Grille + Side Running Boards + Tailgate Spare Wheel Case!
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.34, 0.08), chrome);
    grille.position.set(0, 0.82, 2.22); g.add(grille);
    [-1.10, 1.10].forEach((sx) => {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 2.2), chrome);
      board.position.set(sx, 0.42, -0.05); g.add(board);
    });
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16), bodyMat);
    spare.rotation.x = Math.PI / 2; spare.position.set(0, 1.06, -2.30); spare.castShadow = true; g.add(spare);
    const spareRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.03, 8, 18), chrome);
    spareRing.position.set(0, 1.06, -2.42); g.add(spareRing);

    if (K.Textures.createLicensePlate) {
      const rp = K.Textures.createLicensePlate('DXB · 777', false);
      rp.position.set(0, 0.50, -2.23); rp.rotation.y = Math.PI; g.add(rp);
      const fp = K.Textures.createLicensePlate('DXB · 777', false);
      fp.position.set(0, 0.48, 2.23); g.add(fp);
    }

    [[-1.06, 1.44, true], [1.06, 1.44, true], [-1.06, -1.44, false], [1.06, -1.44, false]].forEach((wp) => {
      const piv = new THREE.Group(); piv.position.set(wp[0], 0.42, wp[1]);
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.30, 16), tireMat);
      tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.32, 10), goldMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim); piv.add(wg); g.add(piv);
      wheels.push(wg); if (wp[2]) frontWheelPivots.push(piv);
    });
    [-0.76, 0.76].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), hlMat.clone());
      hl.rotation.x = Math.PI / 2; hl.position.set(hx, 0.82, 2.22); g.add(hl); headlights.push(hl);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), blMat.clone());
      bl.position.set(hx, 0.72, -2.23); g.add(bl); brakeLights.push(bl);
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 12.0), new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.145, 8.0); beam.visible = false;
    g.add(beam); lightBeams.push(beam);
    g.userData = { wheels, frontWheelPivots, headlights, brakeLights, lightBeams };
    return g;
  }

  function buildDesertBuggyMesh(colorHex = 0xF97316) {
    const g = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.55 });
    const cageMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.4, metalness: 0.75 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.92 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, metalness: 0.8, roughness: 0.25 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xFEF9C3 });
    const blMat = new THREE.MeshBasicMaterial({ color: 0x7F1D1D });
    const wheels = [], frontWheelPivots = [], headlights = [], brakeLights = [], lightBeams = [];

    const tub = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.34, 3.10), frameMat);
    tub.position.y = 0.56; tub.castShadow = true; g.add(tub);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.32, 0.95), frameMat);
    nose.position.set(0, 0.68, 1.35); nose.rotation.x = 0.22; g.add(nose);
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.85), cageMat);
    engine.position.set(0, 0.88, -1.25); g.add(engine);

    // Tubular Roll Cage & Roof Lightbar
    [[-0.68, 0.65], [0.68, 0.65], [-0.68, -0.95], [0.68, -0.95]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.05, 8), cageMat);
      p.position.set(px, 1.22, pz); g.add(p);
    });
    const roofBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, 1.65), cageMat);
    roofBar.position.set(0, 1.72, -0.15); g.add(roofBar);
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.10, 0.12), hlMat.clone());
    lightBar.position.set(0, 1.80, 0.64); g.add(lightBar); headlights.push(lightBar);

    [[-1.02, 1.18, true], [1.02, 1.18, true], [-1.06, -1.18, false], [1.06, -1.18, false]].forEach((wp) => {
      const piv = new THREE.Group(); piv.position.set(wp[0], 0.44, wp[1]);
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.36, 14), tireMat);
      tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.38, 10), rimMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim); piv.add(wg); g.add(piv);
      wheels.push(wg); if (wp[2]) frontWheelPivots.push(piv);
    });
    [-0.55, 0.55].forEach((bx) => {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), blMat.clone());
      bl.position.set(bx, 0.74, -1.68); g.add(bl); brakeLights.push(bl);
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 13.0), new THREE.MeshBasicMaterial({ color: 0xFEF9C3, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.145, 8.2); beam.visible = false;
    g.add(beam); lightBeams.push(beam);
    g.userData = { wheels, frontWheelPivots, headlights, brakeLights, lightBeams };
    return g;
  }

  function buildDubaiPoliceMesh() {
    // Fictional Emerald-Green & Pearl-White KTR Dubai Super-Patrol Interceptor!
    const g = new THREE.Group();
    const whiteBody = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.14, metalness: 0.65, envMapIntensity: 1.45 });
    const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.18, metalness: 0.62 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.7 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x090D16, roughness: 0.08, metalness: 0.92 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xE2E8F0, roughness: 0.18, metalness: 0.92 });
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xE0F2FE });
    const blMat = new THREE.MeshBasicMaterial({ color: 0xDC2626 });
    const wheels = [], frontWheelPivots = [], headlights = [], brakeLights = [], lightBeams = [];

    const lower = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.46, 4.38), whiteBody);
    lower.position.y = 0.46; lower.castShadow = true; g.add(lower);
    const greenStripe = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.22, 4.25), emeraldMat);
    greenStripe.position.set(0, 0.44, 0); g.add(greenStripe);
    const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 1.45), emeraldMat);
    hoodStripe.position.set(0, 0.70, 1.25); g.add(hoodStripe);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.44, 1.95), glassMat);
    cabin.position.set(0, 0.90, -0.15); cabin.castShadow = true; g.add(cabin);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.07, 0.38), carbonMat);
    wing.position.set(0, 1.06, -2.02); g.add(wing);

    const redBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.11, 0.22), new THREE.MeshBasicMaterial({ color: 0xEF4444 }));
    redBeacon.position.set(-0.32, 1.20, -0.14);
    const blueBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.11, 0.22), new THREE.MeshBasicMaterial({ color: 0x3B82F6 }));
    blueBeacon.position.set(0.32, 1.20, -0.14);
    g.add(redBeacon, blueBeacon);

    const redHalo = K.Textures.createGlowSprite('#EF4444');
    redHalo.scale.set(3.4, 3.4, 1); redHalo.position.set(-0.38, 1.38, -0.14);
    const blueHalo = K.Textures.createGlowSprite('#3B82F6');
    blueHalo.scale.set(3.4, 3.4, 1); blueHalo.position.set(0.38, 1.38, -0.14);
    g.add(redHalo, blueHalo);

    const sideDecal = K.Textures.createShopBoard('KTR DUBAI PATROL', 'SUPER-UNIT · FICTIONAL', '#064E3B', '#F8FAFC', 1.62, 0.34);
    sideDecal.position.set(1.06, 0.46, -0.05); sideDecal.rotation.y = Math.PI / 2; g.add(sideDecal);
    const sideDecalL = sideDecal.clone(); sideDecalL.position.x = -1.06; sideDecalL.rotation.y = -Math.PI / 2; g.add(sideDecalL);

    [[-1.02, 1.36, true], [1.02, 1.36, true], [-1.02, -1.36, false], [1.02, -1.36, false]].forEach((wp) => {
      const piv = new THREE.Group(); piv.position.set(wp[0], 0.34, wp[1]);
      const wg = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.30, 14), new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 }));
      tire.rotation.z = Math.PI / 2; tire.castShadow = true;
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.32, 10), chromeMat);
      rim.rotation.z = Math.PI / 2;
      wg.add(tire, rim); piv.add(wg); g.add(piv);
      wheels.push(wg); if (wp[2]) frontWheelPivots.push(piv);
    });
    [-0.68, 0.68].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.10, 0.08), hlMat.clone());
      hl.position.set(hx, 0.56, 2.20); g.add(hl); headlights.push(hl);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.08), blMat.clone());
      bl.position.set(hx, 0.58, -2.20); g.add(bl); brakeLights.push(bl);
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 12.0), new THREE.MeshBasicMaterial({ color: 0xE0F2FE, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
    beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.145, 7.6); beam.visible = false;
    g.add(beam); lightBeams.push(beam);

    g.userData = { wheels, frontWheelPivots, headlights, brakeLights, lightBeams, redBeacon, blueBeacon, redHalo, blueHalo };
    return g;
  }

  K.Vehicles = {
    buildDetailedVehicleMesh,
    buildAuthenticRixaMesh,
    buildKtrTurboRixaMesh,
    buildPoliceInterceptorMesh,
    buildPoliceChopperMesh,
    buildExpressTrainMesh,
    buildJetSkiMesh,
    buildSpeedboatMesh,
    buildRiverfrontBuggyMesh,
    buildRiverCruiseMesh,
    buildDubaiTaxiMesh,
    buildLuxurySuvMesh,
    buildDesertBuggyMesh,
    buildDubaiPoliceMesh
  };
})(window.KALUPUR);
