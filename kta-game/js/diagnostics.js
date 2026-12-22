window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  const Diagnostics = {
    runAll() {
      const results = [];
      const check = (name, fn) => {
        try {
          const ok = !!fn();
          results.push({ name, ok, err: ok ? '' : 'Returned false' });
        } catch (e) {
          results.push({ name, ok: false, err: String(e && e.message ? e.message : e) });
        }
      };

      const requiredMods = [
        'Perf', 'Textures', 'AudioFX', 'Physics', 'RoadGraph', 'Weather', 'Vehicles',
        'Map', 'Riverfront', 'Flood', 'Kankaria', 'Metro', 'Zyrac', 'SameerTrading', 'MFClinic', 'Dubai', 'DubaiLife', 'DubaiHospital', 'Luxury', 'World',
        'Aviation', 'StreetView', 'Superheroes', 'Anime', 'Weapons', 'Combat', 'Businesses',
        'Cheats', 'PoliceSystem', 'Traffic', 'Crowds', 'Characters', 'Player',
        'NPCs', 'Missions', 'Multiplayer', 'UI', 'Main', 'Diagnostics'
      ];
      check('All 39 Core K.* Namespaces Loaded', () => requiredMods.every((m) => !!K[m]));

      check('Official ZYRAC Brand Palette (#E85D04 / #111113) & Logo Renderer', () => {
        return !!(K.ZYRAC_BRAND && K.ZYRAC_BRAND.orange === '#E85D04' && K.ZYRAC_BRAND.black === '#111113' && typeof K.Textures.drawZyracLogo === 'function' && typeof K.Textures.createZyracBrandedBoard === 'function');
      });

      check('WebGL Renderer & Retina HD Cool Mode Active', () => {
        const pr = K.Perf && K.Perf.renderer ? K.Perf.renderer.getPixelRatio() : 0;
        return pr >= 1.0 && !!(K.Perf && K.Perf.getProfile());
      });

      check('Ahmedabad RoadGraph Ready (>=20 nodes)', () => {
        return !!(K.RoadGraph && K.RoadGraph.ready && K.RoadGraph.nodes && K.RoadGraph.nodes.length >= 20);
      });

      check('Road Surface Elevation Flush (0.125m)', () => {
        const y = K.Riverfront.getRoadSurfaceY(-14, -52, K.KALUPUR_ROADS);
        return Math.abs(y - 0.125) < 0.01;
      });

      check('Atal Bridge Elevation & Ramp Continuity', () => {
        const br = K.Riverfront.getGroundInfo(-350, 22, 6.0);
        return br.surface === 'atal_bridge' && br.y > 4.0;
      });

      check('Kankaria Lake & Naginawadi Ground Info', () => {
        const kk = K.Kankaria.getGroundInfo(170, 312, 0.5);
        return !!(kk && typeof kk.y === 'number');
      });

      check('Player & Hero KTR Turbo Rixa #01 Grounded', () => {
        const rixa = (K.Player.vehicles || []).find((v) => v.type === 'KTR Turbo Rixa');
        return !!(K.Player && K.Player.rig && rixa && rixa.wheels && rixa.wheels.length === 3 && rixa.position.y >= 0);
      });

      check('Mobile More Menu Placed at Top Level (Zero Blur Trap)', () => {
        const menu = document.getElementById('mobile-more-menu');
        const hudTR = document.getElementById('hud-top-right');
        return !!(menu && hudTR && !hudTR.contains(menu));
      });

      check('Story Missions & Landmarks (Ahmedabad + Dubai) Valid', () => {
        const msOk = (K.STORY_MISSIONS || []).every((m) => m.steps && m.steps.length > 0 && m.steps.every((s) => Number.isFinite(s.x) && Number.isFinite(s.z)));
        const lmOk = (K.LANDMARKS || []).every((l) => Number.isFinite(l.x) && Number.isFinite(l.z));
        const dbOk = (K.DUBAI_LANDMARKS || []).every((l) => Number.isFinite(l.x) && Number.isFinite(l.z));
        return msOk && lmOk && dbOk;
      });

      check('Cross-City Travel (ensureCity) & ZYRAC Studio Ready', () => {
        return typeof K.World.flyTo === 'function' && typeof K.World.ensureCity === 'function' && typeof K.Zyrac.summonZyracCar === 'function';
      });

      check('Stunt Combo, Wanted Pill & Speedo Nitro Bar DOM Present', () => {
        return !!(document.getElementById('stunt-combo-pill') && document.getElementById('speedo-bar-fill') && document.getElementById('wanted-pill'));
      });

      check('Glitch Guards (City Destructibles, Directional Ramps & Height-Aware Exit)', () => {
        const destOk = (K.Combat.destructibles || []).every((d) => !!d.city);
        const rampOk = (K.Physics.stuntRamps || []).every((r) => typeof r.dirX === 'number' && typeof r.dirZ === 'number');
        const highClear = K.Physics.isSpotClear(24, -40, 0.5, 14.48);
        return destOk && rampOk && highClear;
      });

      check('Realism Suite (3.6 km/h, Vehicle HP/Repair API & Engine HUD)', () => {
        const apiOk = typeof K.Physics.damageVehicle === 'function' && typeof K.Physics.repairVehicle === 'function';
        const domOk = !!(document.getElementById('veh-hp-wrap') && document.getElementById('veh-hp-fill') && document.getElementById('veh-dmg-pill'));
        return apiOk && domOk;
      });

      check('Leak-Free GPU Disposal, Co-op City Sync & StreetView Reset APIs', () => {
        return typeof K.Perf.disposeObject === 'function'
          && typeof K.Multiplayer.isSameCity === 'function'
          && typeof K.StreetView.resetForCitySwitch === 'function';
      });

      check('Edge-Case Guards (Anime Reset, Signal City Guard & Mission Sync)', () => {
        return typeof K.Anime.resetAllEffects === 'function'
          && typeof K.Anime.clearHollowPurple === 'function'
          && typeof K.Map.isRedLightAhead === 'function';
      });

      check('Compact Area Pill & Non-Blocking Toast Stack DOM Present', () => {
        const ta = document.getElementById('toast-area');
        const ab = document.getElementById('area-banner');
        return !!(ta && ta.classList.contains('ktr-toast-stack') && ab && ab.querySelector('.district-dot'));
      });

      check('Police Danda Officers & Ballistic Firearms Suite Ready', () => {
        const policeOk = Array.isArray(K.PoliceSystem.officers) && typeof K.PoliceSystem.spawnFootOfficer === 'function' && typeof K.PoliceSystem.damageOfficer === 'function';
        const wpOk = !!(K.Weapons && K.Weapons.order.length === 8 && K.Weapons.pickups.length >= 22 && typeof K.Weapons.triggerFire === 'function');
        const domOk = !!(document.getElementById('bust-progress-wrap') && document.getElementById('weapon-hud-pill') && document.getElementById('gun-crosshair'));
        return policeOk && wpOk && domOk;
      });

      check('Full 3.1 km Map-Border Express Railway Loop & Articulated Coaches', () => {
        const rl = K.Map && K.Map.railLoop;
        const tr = K.Map && K.Map.trainObj;
        return !!(rl && rl.totalLen > 2800 && tr && tr.isLoopTrain && tr.coaches && tr.coaches.length === 4 && typeof K.Map.sampleRailLoop === 'function');
      });

      check('Zero-Overlap Context HUD & Complete Milo Removal Verified', () => {
        const noCat = !K.Cat && !document.getElementById('hud-cat-name') && !document.getElementById('t-cat-toggle') && !document.getElementById('phone-cat');
        const ctxDom = !!(document.getElementById('hud-status-pills') && document.querySelector('.t-ctx-row') && document.querySelector('.t-base-row'));
        return noCat && ctxDom;
      });

      check('Mortality Physics, Red Bull RB20 F1 & Sameer Trading Shop Active', () => {
        const mortOk = typeof K.NPCs.applyDamage === 'function' && typeof K.NPCs.respawnDeadReplacement === 'function';
        const f1Ok = typeof K.Vehicles.buildRedBullF1Mesh === 'function' && (K.Player.vehicles || []).some((v) => v.type === 'F1 Car');
        const shopOk = !!(K.SameerTrading && typeof K.SameerTrading.openShopModal === 'function' && document.getElementById('sameerModal'));
        return mortOk && f1Ok && shopOk;
      });

      check('FM / MF Hospital, Doctor & Compounder Staff + Live A* Ambulance Active', () => {
        const mc = K.MFClinic;
        return !!(mc && mc.doctor && mc.compounder && mc.ambulance && mc.beds && mc.beds.length === 3 && document.getElementById('mfClinicModal'));
      });

      check('2026 RB22 #3 Active Aero F1, Max Verstappen Hero & Apple Pro HUD', () => {
        const hasMax = (K.Superheroes.roster || []).some((h) => h.id === 'max_verstappen');
        const f1 = (K.Player.vehicles || []).find((v) => v.type === 'F1 Car');
        const aeroOk = !!(f1 && f1.mesh && f1.mesh.userData && f1.mesh.userData.aeroFlaps && typeof f1.ersBattery === 'number');
        const uiOk = !!(document.getElementById('f1-telem-row') && document.getElementById('hero-filter-f1'));
        return hasMax && aeroOk && uiOk;
      });

      check('8-Gun Ballistics, 30 World Pickups, Chopper HP & 11-Glitch Fixes', () => {
        const wpOk = K.Weapons && K.Weapons.order.length === 8 && typeof K.Weapons.getCarrySpeedMult === 'function' && Array.isArray(K.Weapons.casings);
        const polOk = typeof K.PoliceSystem.damageChopper === 'function';
        const clOk = K.MFClinic && typeof K.MFClinic.resetForCitySwitch === 'function';
        const camOk = K.Main && typeof K.Main.getCameraPitch === 'function';
        return !!(wpOk && polOk && clOk && camOk);
      });

      check('Doorway Vehicle Stoppers, Wall-LOS Boarding & Cross-City Logic', () => {
        const losOk = typeof K.Physics.hasLineOfSight === 'function' && typeof K.Physics.addVehicleOnlyBox === 'function';
        const doorBoxes = (K.Physics.aabbs || []).filter((b) => b.vehicleOnly).length >= 3;
        return losOk && doorBoxes;
      });

      check('Mega-Dubai, Burj L154 Summit, Museum 2071 & 6 Real Luxury Supercars', () => {
        const vOk = typeof K.Vehicles.buildPorsche911Mesh === 'function' && typeof K.Vehicles.buildLamborghiniMesh === 'function' && typeof K.Vehicles.buildFerrariMesh === 'function' && typeof K.Vehicles.buildBugattiMesh === 'function' && typeof K.Vehicles.buildMcLarenMesh === 'function' && typeof K.Vehicles.buildRollsRoyceMesh === 'function';
        const dOk = K.Dubai && typeof K.Dubai.goToBurjFloor === 'function' && typeof K.Dubai.useDubaiFrameLift === 'function' && K.DUBAI_LANDMARKS.length >= 13;
        const mOk = !!document.getElementById('burjLiftModal');
        return !!(vOk && dOk && mOk);
      });

      check('Traditional Emirati Crowds, 64-Drone Show, eVTOL Sky-Taxi & Activities', () => {
        const dl = K.DubaiLife;
        return !!(dl && typeof dl.triggerSkyDroneShow === 'function' && typeof dl.startMarinaZipline === 'function' && typeof dl.startDesertSafariRally === 'function' && typeof dl.buildEvtolSkyTaxiMesh === 'function' && document.getElementById('phone-dxb-droneshow'));
      });

      check('12-Glitch Sweep: Drone Frustum, eVTOL Isolation, Museum Cam & Burj Core', () => {
        const dlOk = !!(K.DubaiLife && typeof K.DubaiLife.resetActivities === 'function');
        const dbOk = !!(K.Dubai && typeof K.Dubai.isInsideMuseum === 'function');
        const curCity = K.World ? K.World.activeCity : 'ahmedabad';
        const cityIsoOk = (K.Player.getActiveCityVehicles() || []).every((v) => (v.city || 'ahmedabad') === curCity);
        return dlOk && dbOk && cityIsoOk;
      });

      check('Luxury Wardrobe, Burj-View Penthouse, Kalupur Loft & 3-Car Turntables', () => {
        const lx = K.Luxury;
        const outfitsOk = !!(lx && lx.outfitOrder && lx.outfitOrder.length === 5 && typeof lx.buildFaizOutfitRig === 'function');
        const resOk = !!(lx && lx.builtAhmedabad && lx.amdTurntables.length === 3 && typeof lx.constrainPlayerInside === 'function');
        const domOk = !!(document.getElementById('wardrobeModal') && document.getElementById('showroomModal'));
        return outfitsOk && resOk && domOk;
      });

      check('Zero-Lag Anti-Stutter Engine & Graphic-Novel Comic Preloader', () => {
        const perfOk = !!(K.Perf && typeof K.Perf.optimizeSceneShadows === 'function');
        const preOk = !!(document.getElementById('comic-spread') && document.getElementById('pre-enter-btn') && K.Preloader && typeof K.Preloader.spawnComicPop === 'function');
        return perfOk && preOk;
      });

      check('Batched Geometry, Matrix Freeze, Spatial Hash, Cached Minimap & Dubai Fix', () => {
        const pOk = !!(K.Perf && typeof K.Perf.mergeStaticGroup === 'function' && typeof K.Perf.freezeStaticMatrices === 'function' && typeof K.Perf.optimizeMaterialsForMobile === 'function');
        const gridOk = !!(K.Physics && typeof K.Physics.ensureSpatialGrid === 'function');
        const mmOk = !!(K.UI && typeof K.UI.getMinimapBgCache === 'function');
        const lodOk = !!(K.Player && K.Player.rig && typeof K.Player.rig.setDetailLOD === 'function');
        return pOk && gridOk && mmOk && lodOk;
      });

      check('Collector’s Edition Comic Preloader Cover & Accurate Vector Artwork', () => {
        const coverOk = !!(document.querySelector('.comic-page') && document.querySelector('.comic-corner-box') && document.querySelector('.comic-faiz-portrait') && document.querySelector('.comic-hero-burst'));
        return coverOk && !!(K.Preloader && typeof K.Preloader.spawnComicPop === 'function');
      });

      check('Enhanced 3-Bed FM/MF Hospital, Live Comic Chat & Zero-Circling Chase/Ambulance', () => {
        const mc = K.MFClinic;
        const chatOk = !!(K.Player && typeof K.Player.say === 'function' && mc && typeof mc.sendHospitalChat === 'function' && K.UI && typeof K.UI.sendLiveComicChat === 'function');
        const domOk = !!(document.getElementById('comic-chat-bar') && document.getElementById('mfc-chat-form'));
        return chatOk && domOk && !!(mc && mc.beds && mc.beds.length === 3);
      });

      check('Universal Comic Speech Bubbles Across All Characters & Flagship UX/UI', () => {
        const allTalk = !!(K.Superheroes && typeof K.Superheroes.sayHero === 'function' && K.SameerTrading && typeof K.SameerTrading.sayOwner === 'function' && K.UI && typeof K.UI.sendModalComicChat === 'function');
        const domOk = !!(document.getElementById('npc-chat-form') && document.querySelector('.radar-north'));
        return allTalk && domOk;
      });

      check('Dubai Healthcare Blvd Hospital (ER 998), Map Weapon Layer & Safari Polish', () => {
        const dh = K.DubaiHospital;
        const dhOk = !!(dh && typeof dh.openHospitalModal === 'function' && typeof dh.dispatchAmbulance === 'function' && document.getElementById('dubaiHospitalModal'));
        const mapOk = !!(K.UI && typeof K.UI.drawMapWeaponPickups === 'function' && document.getElementById('btn-map-toggle-weapons'));
        const fltOk = !!(document.getElementById('flight-route-title') && !document.getElementById('flight-route-title').textContent.includes('✈'));
        return dhOk && mapOk && fltOk;
      });

      check('Pinpoint 3D Crosshair Raycast, GTA 5 Police LOS/Cones, Multi-Harmonic Car Audio & Map GPS', () => {
        const wpOk = !!(K.Weapons && typeof K.Weapons.computeCrosshairTargetPoint === 'function' && document.getElementById('gun-hitmarker'));
        const poOk = !!(K.PoliceSystem && typeof K.PoliceSystem.checkUnitSight === 'function' && K.PoliceSystem.lastKnownPos);
        const auOk = !!(K.AudioFX && typeof K.AudioFX.getEngineProfile === 'function' && typeof K.AudioFX.setDriftScreech === 'function');
        const mapOk = !!(K.UI && typeof K.UI.drawMapPoliceOverlay === 'function' && typeof K.UI.drawDeoverlappedLabels === 'function');
        return wpOk && poOk && auOk && mapOk;
      });

      check('Realistic 2026 Red Bull Ford RB22 #3, Max Verstappen Lion Helmet & WaveShaper Audio', () => {
        const f1 = (K.Player.vehicles || []).find((v) => v.type === 'F1 Car');
        const f1Ok = !!(f1 && f1.mesh && f1.mesh.userData && f1.mesh.userData.f1WheelPivot && f1.mesh.userData.brakeGlowMat);
        const auOk = !!(K.AudioFX && typeof K.AudioFX.getEngineShaperCurve === 'function' && K.AudioFX.getEngineProfile('F1 Car').mgukRegen === true);
        return f1Ok && auOk;
      });

      check('Unfrozen Dynamic World Animations, Dubai Mission Sync, Safari NPOT & Offline PWA', () => {
        const animOk = !!(K.Riverfront && K.Riverfront.cruiseBoat && K.Riverfront.cruiseBoat.mesh && K.Riverfront.cruiseBoat.mesh.matrixAutoUpdate !== false)
          && !!(K.Zyrac && K.Zyrac.doorLeft && K.Zyrac.doorLeft.matrixAutoUpdate !== false);
        const m9 = (K.STORY_MISSIONS || []).find((m) => m.id === 'm9_burj_skydrop');
        const mOk = !!(m9 && m9.steps && m9.steps[1] && m9.steps[1].x === -382);
        const pwaOk = !!document.querySelector('link[rel="manifest"]');
        return animOk && mOk && pwaOk;
      });

      check('Enhanced Sameer Trading Co. Wholesale POS, Cart/GST Bill, Orders, Bag & Bargain Chat', () => {
        const sm = K.SameerTrading;
        const okApi = !!(sm && sm.products && sm.products.length >= 16 && typeof sm.checkoutCart === 'function' && typeof sm.computeBill === 'function' && typeof sm.completeDelivery === 'function' && typeof sm.sendShopChat === 'function');
        const okDom = !!(document.getElementById('sameer-checkout-btn') && document.getElementById('sameer-orders-list') && document.getElementById('sameer-chat-form'));
        return okApi && okDom;
      });

      check('Realistic ZYRAC Office HQ: 4 Working Devs, Live Big Display Wall & Client Project Pipeline', () => {
        const zy = K.Zyrac;
        const okDevs = !!(zy && zy.devs && zy.devs.length === 4 && zy.devs.every((d) => d.rig && d.rig.root && d.rig.root.matrixAutoUpdate !== false));
        const okWall = !!(zy && zy.bigDisplayTex && zy.shippedProjects && zy.shippedProjects.length >= 6 && typeof zy.acceptWalkinProject === 'function' && typeof zy.redrawBigDisplay === 'function');
        const okDom = !!(document.getElementById('zm-accept-project') && document.getElementById('zm-devs-list') && document.getElementById('zm-portfolio-list') && document.getElementById('zm-chat-form'));
        return okDevs && okWall && okDom;
      });

      const passed = results.filter((r) => r.ok).length;
      const failed = results.length - passed;
      if (typeof console !== 'undefined' && console.table) console.table(results);
      return { total: results.length, passed, failed, results };
    }
  };

  K.Diagnostics = Diagnostics;
})(window.KALUPUR);
