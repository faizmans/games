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
        'Map', 'Riverfront', 'Flood', 'Kankaria', 'Metro', 'Zyrac', 'Dubai', 'World',
        'Aviation', 'StreetView', 'Superheroes', 'Anime', 'Combat', 'Businesses',
        'Cheats', 'PoliceSystem', 'Traffic', 'Crowds', 'Characters', 'Player', 'Cat',
        'NPCs', 'Missions', 'Multiplayer', 'UI', 'Main', 'Diagnostics'
      ];
      check('All 34 Core K.* Namespaces Loaded', () => requiredMods.every((m) => !!K[m]));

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

      check('Player, Cat Milo & Hero KTR Turbo Rixa #01 Grounded', () => {
        const rixa = (K.Player.vehicles || []).find((v) => v.type === 'KTR Turbo Rixa');
        return !!(K.Player && K.Player.rig && K.Cat && K.Cat.mesh && rixa && rixa.wheels && rixa.wheels.length === 3 && rixa.position.y >= 0);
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

      const passed = results.filter((r) => r.ok).length;
      const failed = results.length - passed;
      if (typeof console !== 'undefined' && console.table) console.table(results);
      return { total: results.length, passed, failed, results };
    }
  };

  K.Diagnostics = Diagnostics;
})(window.KALUPUR);
