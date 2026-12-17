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
      const goldPaint = new THREE.MeshStandardMaterial({ color: colorHex || 0xE29B47, roughness: 0.18, metalness: 0.85 });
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
      const greenPaint = new THREE.MeshStandardMaterial({ color: 0x15803D, roughness: 0.36, metalness: 0.32 });
      const yellowPaint = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.38, metalness: 0.28 });
      const canopyMat = new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.88 });

      const tub = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 2.35), greenPaint);
      tub.position.set(0, 0.52, -0.05); tub.castShadow = true; g.add(tub);
      const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.66, 0.68), yellowPaint);
      cowl.position.set(0, 0.76, 0.92); cowl.castShadow = true; g.add(cowl);
      const glassFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.62, 0.08), new THREE.MeshStandardMaterial({ color: 0x93C5FD, transparent: true, opacity: 0.38, roughness: 0.1 }));
      glassFrame.position.set(0, 1.38, 0.76); glassFrame.rotation.x = -0.16; g.add(glassFrame);
      [[-0.68, 0.68], [0.68, 0.68], [-0.68, -1.08], [0.68, -1.08]].forEach(([px, pz]) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.15, 8), rimMat);
        p.position.set(px, 1.35, pz); g.add(p);
      });
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.18, 2.02), canopyMat);
      roof.position.set(0, 1.94, -0.2); roof.castShadow = true; g.add(roof);
      const driverSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.44), tireMat);
      driverSeat.position.set(0, 0.72, 0.35); g.add(driverSeat);
      const passSeat = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 0.52), tireMat);
      passSeat.position.set(0, 0.68, -0.62); g.add(passSeat);

      const fPivot = new THREE.Group(); fPivot.position.set(0, 0.28, 1.05);
      const fw = buildWheel(0.28, 0.2); fPivot.add(fw); g.add(fPivot);
      wheels.push(fw); frontWheelPivots.push(fPivot);
      [-0.66, 0.66].forEach((rx) => {
        const rw = buildWheel(0.28, 0.22); rw.position.set(rx, 0.28, -0.82); g.add(rw); wheels.push(rw);
      });
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), hlMat.clone());
      hl.position.set(0, 0.76, 1.28); g.add(hl); headlights.push(hl);
      [-0.56, 0.56].forEach((bx) => {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.06), blMat.clone());
        bl.position.set(bx, 0.64, -1.24); g.add(bl); brakeLights.push(bl);
      });
      addGroundBeam(1.3, 2.3);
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
      const paint = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.22, metalness: 0.65 });
      const glass = new THREE.MeshStandardMaterial({ color: 0x0F172A, roughness: 0.12, metalness: 0.88 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.56, 3.92), paint);
      chassis.position.y = 0.54; chassis.castShadow = true; g.add(chassis);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.48, 1.86), glass);
      cabin.position.set(0, 1.04, -0.16); cabin.castShadow = true; g.add(cabin);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 1.56), paint);
      roof.position.set(0, 1.30, -0.18); g.add(roof);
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
    const blackBody = new THREE.MeshStandardMaterial({ color: 0x0B0D12, roughness: 0.18, metalness: 0.72 });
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

    const sideDecal = K.Textures.createShopBoard('GUJARAT POLICE', 'DIAL 112 · PCR', '#0B0D12', '#3B82F6', 1.48, 0.36);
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

  K.Vehicles = {
    buildDetailedVehicleMesh,
    buildPoliceInterceptorMesh,
    buildPoliceChopperMesh,
    buildExpressTrainMesh,
    buildJetSkiMesh,
    buildSpeedboatMesh,
    buildRiverfrontBuggyMesh,
    buildRiverCruiseMesh
  };
})(window.KALUPUR);
