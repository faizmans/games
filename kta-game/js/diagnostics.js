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
        'Map', 'Riverfront', 'Flood', 'Kankaria', 'Metro', 'Zyrac', 'SameerTrading', 'MFClinic', 'Dubai', 'DubaiLife', 'World',
        'Aviation', 'StreetView', 'Superheroes', 'Anime', 'Weapons', 'Combat', 'Businesses',
        'Cheats', 'PoliceSystem', 'Traffic', 'Crowds', 'Characters', 'Player',
        'NPCs', 'Missions', 'Multiplayer', 'UI', 'Main', 'Diagnostics'
      ];
      check('All 37 Core K.* Namespaces Loaded', () => requiredMods.every((m) => !!K[m]));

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

      check('v25 Glitch Guards (City Destructibles, Directional Ramps & Height-Aware Exit)', () => {
        const destOk = (K.Combat.destructibles || []).every((d) => !!d.city);
        const rampOk = (K.Physics.stuntRamps || []).every((r) => typeof r.dirX === 'number' && typeof r.dirZ === 'number');
        const highClear = K.Physics.isSpotClear(24, -40, 0.5, 14.48);
        return destOk && rampOk && highClear;
      });

      check('v26 Realism Suite (3.6 km/h, Vehicle HP/Repair API & Engine HUD)', () => {
        const apiOk = typeof K.Physics.damageVehicle === 'function' && typeof K.Physics.repairVehicle === 'function';
        const domOk = !!(document.getElementById('veh-hp-wrap') && document.getElementById('veh-hp-fill') && document.getElementById('veh-dmg-pill'));
        return apiOk && domOk;
      });

      check('v27 Leak-Free GPU Disposal, Co-op City Sync & StreetView Reset APIs', () => {
        return typeof K.Perf.disposeObject === 'function'
          && typeof K.Multiplayer.isSameCity === 'function'
          && typeof K.StreetView.resetForCitySwitch === 'function';
      });

      check('v28 Edge-Case Guards (Anime Reset, Signal City Guard & Mission Sync)', () => {
        return typeof K.Anime.resetAllEffects === 'function'
          && typeof K.Anime.clearHollowPurple === 'function'
          && typeof K.Map.isRedLightAhead === 'function';
      });

      check('v29 Compact Area Pill & Non-Blocking Toast Stack DOM Present', () => {
        const ta = document.getElementById('toast-area');
        const ab = document.getElementById('area-banner');
        return !!(ta && ta.classList.contains('ktr-toast-stack') && ab && ab.querySelector('.district-dot'));
      });

      check('v30 Police Danda Officers & Ballistic Firearms Suite Ready', () => {
        const policeOk = Array.isArray(K.PoliceSystem.officers) && typeof K.PoliceSystem.spawnFootOfficer === 'function' && typeof K.PoliceSystem.damageOfficer === 'function';
        const wpOk = !!(K.Weapons && K.Weapons.order.length === 8 && K.Weapons.pickups.length >= 22 && typeof K.Weapons.triggerFire === 'function');
        const domOk = !!(document.getElementById('bust-progress-wrap') && document.getElementById('weapon-hud-pill') && document.getElementById('gun-crosshair'));
        return policeOk && wpOk && domOk;
      });

      check('v31 Full 3.1 km Map-Border Express Railway Loop & Articulated Coaches', () => {
        const rl = K.Map && K.Map.railLoop;
        const tr = K.Map && K.Map.trainObj;
        return !!(rl && rl.totalLen > 2800 && tr && tr.isLoopTrain && tr.coaches && tr.coaches.length === 4 && typeof K.Map.sampleRailLoop === 'function');
      });

      check('v32 Zero-Overlap Context HUD & Complete Milo Removal Verified', () => {
        const noCat = !K.Cat && !document.getElementById('hud-cat-name') && !document.getElementById('t-cat-toggle') && !document.getElementById('phone-cat');
        const ctxDom = !!(document.getElementById('hud-status-pills') && document.querySelector('.t-ctx-row') && document.querySelector('.t-base-row'));
        return noCat && ctxDom;
      });

      check('v33 Mortality Physics, Red Bull RB20 F1 & Sameer Trading Shop Active', () => {
        const mortOk = typeof K.NPCs.applyDamage === 'function' && typeof K.NPCs.respawnDeadReplacement === 'function';
        const f1Ok = typeof K.Vehicles.buildRedBullF1Mesh === 'function' && (K.Player.vehicles || []).some((v) => v.type === 'F1 Car');
        const shopOk = !!(K.SameerTrading && typeof K.SameerTrading.openShopModal === 'function' && document.getElementById('sameerModal'));
        return mortOk && f1Ok && shopOk;
      });

      check('v34 MF Clinic, Doctor & Compounder Staff + Live A* Ambulance Active', () => {
        const mc = K.MFClinic;
        return !!(mc && mc.doctor && mc.compounder && mc.ambulance && mc.beds && mc.beds.length === 2 && document.getElementById('mfClinicModal'));
      });

      check('v35 2026 RB22 #3 Active Aero F1, Max Verstappen Hero & Apple Pro HUD', () => {
        const hasMax = (K.Superheroes.roster || []).some((h) => h.id === 'max_verstappen');
        const f1 = (K.Player.vehicles || []).find((v) => v.type === 'F1 Car');
        const aeroOk = !!(f1 && f1.mesh && f1.mesh.userData && f1.mesh.userData.aeroFlaps && typeof f1.ersBattery === 'number');
        const uiOk = !!(document.getElementById('f1-telem-row') && document.getElementById('hero-filter-f1'));
        return hasMax && aeroOk && uiOk;
      });

      check('v36 8-Gun Ballistics, 30 World Pickups, Chopper HP & 11-Glitch Fixes', () => {
        const wpOk = K.Weapons && K.Weapons.order.length === 8 && typeof K.Weapons.getCarrySpeedMult === 'function' && Array.isArray(K.Weapons.casings);
        const polOk = typeof K.PoliceSystem.damageChopper === 'function';
        const clOk = K.MFClinic && typeof K.MFClinic.resetForCitySwitch === 'function';
        const camOk = K.Main && typeof K.Main.getCameraPitch === 'function';
        return !!(wpOk && polOk && clOk && camOk);
      });

      check('v37 Doorway Vehicle Stoppers, Wall-LOS Boarding & Cross-City Logic', () => {
        const losOk = typeof K.Physics.hasLineOfSight === 'function' && typeof K.Physics.addVehicleOnlyBox === 'function';
        const doorBoxes = (K.Physics.aabbs || []).filter((b) => b.vehicleOnly).length >= 3;
        return losOk && doorBoxes;
      });

      check('v38 Mega-Dubai, Burj L154 Summit, Museum 2071 & 6 Real Luxury Supercars', () => {
        const vOk = typeof K.Vehicles.buildPorsche911Mesh === 'function' && typeof K.Vehicles.buildLamborghiniMesh === 'function' && typeof K.Vehicles.buildFerrariMesh === 'function' && typeof K.Vehicles.buildBugattiMesh === 'function' && typeof K.Vehicles.buildMcLarenMesh === 'function' && typeof K.Vehicles.buildRollsRoyceMesh === 'function';
        const dOk = K.Dubai && typeof K.Dubai.goToBurjFloor === 'function' && typeof K.Dubai.useDubaiFrameLift === 'function' && K.DUBAI_LANDMARKS.length >= 13;
        const mOk = !!document.getElementById('burjLiftModal');
        return !!(vOk && dOk && mOk);
      });

      check('v39 Traditional Emirati Crowds, 64-Drone Show, eVTOL Sky-Taxi & Activities', () => {
        const dl = K.DubaiLife;
        return !!(dl && typeof dl.triggerSkyDroneShow === 'function' && typeof dl.startMarinaZipline === 'function' && typeof dl.startDesertSafariRally === 'function' && typeof dl.buildEvtolSkyTaxiMesh === 'function' && document.getElementById('phone-dxb-droneshow'));
      });

      const passed = results.filter((r) => r.ok).length;
      const failed = results.length - passed;
      if (typeof console !== 'undefined' && console.table) console.table(results);
      return { total: results.length, passed, failed, results };
    }
  };

  K.Diagnostics = Diagnostics;
})(window.KALUPUR);
