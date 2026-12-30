window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  // =========================================================================
  // STRUCTURED REAL-WORLD AHMEDABAD MAP DATA SCHEMA (roads, intersections,
  // BRTS corridors, Pol lanes, commercial buildings, shop labels, stalls,
  // parked two-wheelers & OpenStreetMap Overpass API live loader!)
  // =========================================================================
  const OSM_PRESETS = {
    kalupur: {
      id: 'kalupur',
      name: 'Kalupur Old City & Station Rd',
      centerLat: 23.0285,
      centerLon: 72.6005,
      radiusM: 420
    },
    cg_road: {
      id: 'cg_road',
      name: 'CG Road · Navrangpura',
      centerLat: 23.0300,
      centerLon: 72.5598,
      radiusM: 420
    },
    sg_highway: {
      id: 'sg_highway',
      name: 'SG Highway · Prahladnagar',
      centerLat: 23.0125,
      centerLon: 72.5078,
      radiusM: 480
    },
    ashram_road: {
      id: 'ashram_road',
      name: 'Ashram Road & Riverfront',
      centerLat: 23.0322,
      centerLon: 72.5706,
      radiusM: 420
    },
    manek_chowk: {
      id: 'manek_chowk',
      name: 'Manek Chowk · Teen Darwaza',
      centerLat: 23.0235,
      centerLon: 72.5892,
      radiusM: 380
    }
  };

  // Authentic Ahmedabad Commercial Blocks, Shops & Pol Havelis (All 7 Key Shop Types + Gujarati/English LED Boards!)
  const AHMEDABAD_BUILDINGS = [
    { x: -158, z: -22,  w: 16, h: 13, d: 11, wall: '#4338CA', shut: '#64748B', label: 'SUNSHINE DORMITORY',           gu: 'સનશાઇન ડોર્મિટરી',                  col: '#A78BFA', face: 'S', category: 'hotel' },
    { x: -82,  z: -32,  w: 16, h: 15, d: 12, wall: '#E2E8F0', shut: '#059669', label: 'SHREEJI 24x7 MEDICAL STORE',   gu: 'શ્રીજી મેડિકલ સ્ટોર · કેમિસ્ટ',       col: '#4ADE80', face: 'S', category: 'medical',  ledGlow: true },
    { x: 4,    z: -22,  w: 14, h: 13, d: 11, wall: '#57534E', shut: '#EA580C', label: 'CHAI & MASKABUN KITLI',        gu: 'રાજુ કાકા ચા અને મસ્કાબન કીટલી',      col: '#FACC15', face: 'S', category: 'kitli',    ledGlow: true },
    { x: 50,   z: -16,  w: 18, h: 15, d: 12, wall: '#1E3A5F', shut: '#0284C7', label: 'AMDAVAD MOBILE REPAIR',        gu: 'અમદાવાદ મોબાઈલ રિપેર & એક્સેસરીઝ',    col: '#38BDF8', face: 'S', category: 'mobile',   ledGlow: true },
    { x: 176,  z: -104, w: 14, h: 15, d: 14, wall: '#475569', shut: '#DB2777', label: 'HOTEL SAGAR INN · KALUPUR',    gu: 'હોટેલ સાગર ઇન · કાલુપુર',             col: '#F472B6', face: 'W', category: 'hotel' },
    { x: -178, z: 62,   w: 26, h: 13, d: 30, wall: '#7C4D3A', shut: '#B45309', label: 'JAYANTI DALAL TEXTILE MARKET', gu: 'જયંતી દલાલ કાપડ માર્કેટ',             col: '#E29B47', face: 'E', category: 'textile',  pol: true },
    { x: -16,  z: 48,   w: 26, h: 14, d: 24, wall: '#6D4C3D', shut: '#15803D', label: 'KALUPUR TEXTILE & KAPAD HUB',  gu: 'કાલુપુર કાપડ અને સાડી માર્કેટ',       col: '#4ADE80', face: 'N', category: 'textile',  pol: true, ledGlow: true },
    { x: 36,   z: 46,   w: 26, h: 15, d: 24, wall: '#44403C', shut: '#0369A1', label: 'REVDI BAZAR TEXTILE COMPLEX',  gu: 'રેવડી બજાર ટેક્સટાઇલ કોમ્પ્લેક્સ',     col: '#38BDF8', face: 'N', category: 'textile',  ledGlow: true },
    { x: 86,   z: 46,   w: 22, h: 15, d: 22, wall: '#334155', shut: '#D97706', label: 'HOTEL GITANJALI · CG PLAZA',   gu: 'હોટેલ ગીતાંજલિ · કમર્શિયલ પ્લાઝા',    col: '#F59E0B', face: 'N', category: 'hotel' },
    { x: -14,  z: 96,   w: 28, h: 13, d: 18, wall: '#5C3A28', shut: '#B91C1C', label: 'DAS FARSAN & KHAMAN HOUSE',    gu: 'દાસ ખમણ અને ફરસાણ હાઉસ · ગાંધી રોડ',  col: '#FACC15', face: 'S', category: 'farsan',   ledGlow: true },
    { x: 32,   z: 94,   w: 22, h: 14, d: 18, wall: '#475569', shut: '#DC2626', label: 'AMDAVAD FAST FOOD CORNER',     gu: 'અમદાવાદ ફાસ્ટ ફૂડ · દાબેલી & વડાપાંવ', col: '#FB7185', face: 'S', category: 'fastfood', pol: true, ledGlow: true },
    { x: 148,  z: 34,   w: 15, h: 14, d: 13, wall: '#3F3F46', shut: '#CA8A04', label: 'PANCHKUVA CYCLE & HARDWARE',   gu: 'પાંચકુવા સાયકલ માર્કેટ',              col: '#EAB308', face: 'N', category: 'market' },
    { x: -92,  z: -84,  w: 24, h: 12, d: 18, wall: '#8B4A32', shut: '#9A3412', label: 'PANCHPATTI POL HAVELI',        gu: 'પાંચપટ્ટી ઐતિહાસિક પોળ હવેલી',        col: '#F5B041', face: 'S', category: 'pol',      pol: true },
    { x: 46,   z: -64,  w: 22, h: 12, d: 16, wall: '#7C4430', shut: '#B45309', label: 'MOTI BALUCHWAD POL HAVELI',    gu: 'મોતી બલુચવાડ પોળ · કોતરણી',           col: '#4ADE80', face: 'W', category: 'pol',      pol: true },
    { x: 102,  z: -54,  w: 24, h: 14, d: 18, wall: '#2B3440', shut: '#16A34A', label: 'GUJARAT PAN PARLOUR & SODA',   gu: 'ગુજરાત પાન પાર્લર · મસાલા પાન & સોડા', col: '#2DD4BF', face: 'S', category: 'pan',      ledGlow: true },
    { x: 102,  z: -86,  w: 18, h: 13, d: 14, wall: '#6B3B2A', shut: '#D95D39', label: 'KHADIA POL WOOD CARVINGS',     gu: 'ખાડિયા પોળ હેરિટેજ હવેલી',            col: '#E29B47', face: 'N', category: 'pol',      pol: true }
  ];

  // Key Ahmedabad Intersections (Char Rasta & Roundabout Circles)
  const AHMEDABAD_INTERSECTIONS = [
    { id: 'kalupur_tower_circle', name: 'Kalupur Tower Circle',       x: -6,   z: -68,  kind: 'roundabout', feature: 'Clock Tower & Fountain' },
    { id: 'kalupur_char_rasta',   name: 'Kalupur Station Char Rasta', x: 174,  z: 16,   kind: 'char_rasta', signal: true },
    { id: 'tankshal_char_rasta',  name: 'Tankshal Char Rasta',        x: -56,  z: -8,   kind: 'char_rasta', signal: true },
    { id: 'manek_char_rasta',     name: 'Manek Chowk Char Rasta',     x: -44,  z: 132,  kind: 'char_rasta', signal: true },
    { id: 'panchkuva_char_rasta', name: 'Panchkuva Darwaza Cross',    x: 76,   z: 122,  kind: 'char_rasta', signal: false },
    { id: 'ashram_circle',        name: 'Ashram–Riverfront Plaza',    x: -148, z: 34,   kind: 'plaza',      feature: 'Heritage Fountain & Statue' }
  ];

  // Roadside Street-Food Laaris & Kitlis (verified sidewalk clear!)
  const AHMEDABAD_STALLS = [
    { x: 162, z: 34,  label: 'KALUPUR KHAMAN & FAFDA',  sub: 'ગરમાગરમ ફાફડા · ₹20', col: '#F59E0B', rotY: -Math.PI / 2 },
    { x: -72, z: 120, label: 'GANDHI RD MASKABUN KITLI', sub: 'ચા અને મસ્કાબન · ₹25', col: '#EF4444', rotY: 0 },
    { x: -96, z: 54,  label: 'TANKSHAL CUTTING CHAI',    sub: 'અદરક કટિંગ ચા · ₹15',  col: '#38BDF8', rotY: 0.7 },
    { x: -12, z: 116, label: 'KUTCHI DABELI & VADAPAV',  sub: 'દાબેલી & વડાપાંવ · ₹20', col: '#F97316', rotY: 0 },
    { x: 48,  z: 112, label: 'AMDAVAD PANI PURI LAARI',  sub: 'ચટપટી પાણીપુરી · ₹20', col: '#22C55E', rotY: 0 }
  ];

  // Parked Two-Wheeler Clusters Outside Shops (Activa-style Scooters & Motorcycles, verified off-road!)
  const PARKED_TWO_WHEELERS = [
    { x: 4,   z: -14.5, count: 3, rotY: 0.25 },
    { x: -14, z: 108.5, count: 4, rotY: -0.2 },
    { x: 50,  z: -8.0,  count: 3, rotY: 0.15 },
    { x: -82, z: -23.5, count: 3, rotY: -0.3 },
    { x: 102, z: -42.5, count: 3, rotY: 0.2 },
    { x: -16, z: 33.5,  count: 4, rotY: Math.PI + 0.15 },
    { x: 32,  z: 106.5, count: 3, rotY: -0.15 },
    { x: 36,  z: 31.5,  count: 3, rotY: Math.PI - 0.2 }
  ];

  // Dedicated Janmarg BRTS Central-Island Fenced Stations (Placed strictly along 17.5m BRTS corridors!)
  const BRTS_STATIONS = [
    { id: 'brts_kalupur_stn', name: 'JANMARG BRTS · KALUPUR STN', gu: 'જનમાર્ગ બીઆરટીએસ · કાલુપુર સ્ટેશન', x: 175.0, z: 54.0,  rotY: 0.03 },
    { id: 'brts_kalupur_drw', name: 'JANMARG BRTS · KALUPUR GATE', gu: 'જનમાર્ગ બીઆરટીએસ · કાલુપુર દરવાજા', x: 162.0, z: -49.0, rotY: 0.25 },
    { id: 'brts_ashram_rd',   name: 'JANMARG BRTS · ASHRAM RD',   gu: 'જનમાર્ગ બીઆરટીએસ · આશ્રમ રોડ',     x: -462.0, z: -18.0, rotY: 0.0 }
  ];

  const MapData = {
    presets: OSM_PRESETS,
    osmOverlay: null, // Holds live fetched OpenStreetMap data for fullmap preview / export!
    osmStatus: 'Ready (Built-in Kalupur Ahmedabad MapData)',

    // Clean Exportable Structured `mapData` Object!
    data: {
      meta: {
        city: 'Ahmedabad',
        state: 'Gujarat',
        country: 'India',
        rtoCode: 'GJ-01',
        centerLat: 23.0285,
        centerLon: 72.6005,
        source: 'curated-kalupur-v70'
      },
      roads: K.KALUPUR_ROADS || [],
      intersections: AHMEDABAD_INTERSECTIONS,
      brtsStations: BRTS_STATIONS,
      buildings: AHMEDABAD_BUILDINGS,
      stalls: AHMEDABAD_STALLS,
      parkedTwoWheelers: PARKED_TWO_WHEELERS,
      landmarks: K.LANDMARKS || []
    },

    syncRefs() {
      this.data.roads = K.KALUPUR_ROADS || [];
      this.data.landmarks = K.LANDMARKS || [];
      if (typeof window !== 'undefined') window.mapData = this.data;
    },

    // Convert (lat, lon) -> local game meters (x = East, z = South) around center
    latLonToLocal(lat, lon, cLat, cLon) {
      const mPerDegLat = 111320;
      const mPerDegLon = 111320 * Math.cos((cLat * Math.PI) / 180);
      return {
        x: (lon - cLon) * mPerDegLon,
        z: -(lat - cLat) * mPerDegLat
      };
    },

    // Parse raw OpenStreetMap Overpass API JSON into our exact structured `mapData` format!
    parseOverpassJSON(osmJson, centerLat, centerLon, label = 'OSM Ahmedabad') {
      const nodesById = {};
      const elems = (osmJson && Array.isArray(osmJson.elements)) ? osmJson.elements : [];
      for (let i = 0; i < elems.length; i++) {
        const el = elems[i];
        if (el.type === 'node' && typeof el.lat === 'number' && typeof el.lon === 'number') {
          nodesById[el.id] = this.latLonToLocal(el.lat, el.lon, centerLat, centerLon);
        }
      }

      const roads = [];
      const buildings = [];
      const shops = [];

      for (let i = 0; i < elems.length; i++) {
        const el = elems[i];
        const tags = el.tags || {};

        if (el.type === 'way' && Array.isArray(el.nodes) && el.nodes.length >= 2) {
          const pts = [];
          for (let k = 0; k < el.nodes.length; k++) {
            const np = nodesById[el.nodes[k]];
            if (np) pts.push([Number(np.x.toFixed(1)), Number(np.z.toFixed(1))]);
          }
          if (pts.length < 2) continue;

          if (tags.highway) {
            const hw = tags.highway;
            const isBrts = !!(tags.busway || (tags.name && /brts|janmarg/i.test(tags.name)));
            const isArterial = ['trunk', 'primary', 'secondary'].includes(hw);
            const isPol = ['living_street', 'service', 'footway', 'pedestrian'].includes(hw);
            roads.push({
              name: tags.name || `${hw.toUpperCase()} Rd`,
              style: isBrts ? 'brts' : isArterial ? 'arterial' : isPol ? 'pol_lane' : 'city',
              width: isBrts ? 17.5 : isArterial ? 14.0 : isPol ? 6.8 : 10.0,
              brts: isBrts,
              divider: isArterial,
              pts
            });
          } else if (tags.building) {
            let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
            pts.forEach(([px, pz]) => {
              if (px < minX) minX = px; if (px > maxX) maxX = px;
              if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
            });
            const w = Math.max(4, Math.min(48, maxX - minX));
            const d = Math.max(4, Math.min(48, maxZ - minZ));
            buildings.push({
              x: Number(((minX + maxX) * 0.5).toFixed(1)),
              z: Number(((minZ + maxZ) * 0.5).toFixed(1)),
              w: Number(w.toFixed(1)),
              d: Number(d.toFixed(1)),
              h: tags['building:levels'] ? Math.min(32, parseInt(tags['building:levels'], 10) * 3.5) : 12,
              label: tags.name || tags.shop || tags.amenity || 'Ahmedabad Block',
              category: tags.shop || tags.amenity || 'building'
            });
          }
        } else if (el.type === 'node' && (tags.shop || tags.amenity) && tags.name) {
          const lp = this.latLonToLocal(el.lat, el.lon, centerLat, centerLon);
          shops.push({
            x: Number(lp.x.toFixed(1)),
            z: Number(lp.z.toFixed(1)),
            label: tags.name,
            category: tags.shop || tags.amenity
          });
        }
      }

      return {
        meta: { city: 'Ahmedabad', state: 'Gujarat', area: label, centerLat, centerLon, source: 'openstreetmap-overpass' },
        roads,
        buildings,
        shops
      };
    },

    // Optional Real OpenStreetMap (Overpass API) Live Fetcher with Timeout & Offline Resilience!
    async loadFromOverpass(presetKeyOrBbox = 'kalupur') {
      const preset = OSM_PRESETS[presetKeyOrBbox] || OSM_PRESETS.kalupur;
      const cLat = preset.centerLat, cLon = preset.centerLon;
      const dLat = (preset.radiusM || 400) / 111320;
      const dLon = (preset.radiusM || 400) / (111320 * Math.cos((cLat * Math.PI) / 180));
      const south = (cLat - dLat).toFixed(5), north = (cLat + dLat).toFixed(5);
      const west = (cLon - dLon).toFixed(5), east = (cLon + dLon).toFixed(5);
      const bbox = (typeof presetKeyOrBbox === 'string' && presetKeyOrBbox.includes(','))
        ? presetKeyOrBbox.trim()
        : `${south},${west},${north},${east}`;

      const query = `[out:json][timeout:14];(way["highway"~"trunk|primary|secondary|tertiary|residential|unclassified|living_street"](${bbox});way["building"](${bbox});node["shop"]["name"](${bbox});node["amenity"~"cafe|restaurant|pharmacy|bank|fuel|bus_station"](${bbox}););out body;>;out skel qt;`;
      const url = 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query);

      this.osmStatus = `Fetching live OpenStreetMap data for ${preset.name}...`;
      this.syncOsmUI();

      try {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const tid = ctrl ? setTimeout(() => ctrl.abort(), 11000) : null;
        const resp = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
        if (tid) clearTimeout(tid);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const json = await resp.json();
        const parsed = this.parseOverpassJSON(json, cLat, cLon, preset.name);
        if (!parsed.roads.length) throw new Error('No roads returned for bbox');

        this.osmOverlay = parsed;
        this.osmStatus = `Loaded OSM: ${preset.name} (${parsed.roads.length} roads, ${parsed.buildings.length} buildings, ${parsed.shops.length} shops)`;
        this.syncOsmUI();
        if (K.UI) {
          K.UI.renderFullMap();
          K.UI.showToast(`Live OSM Loaded: ${preset.name} — ${parsed.roads.length} roads & ${parsed.buildings.length} buildings!`);
        }
        return parsed;
      } catch (err) {
        console.warn('[MapData] Overpass API fallback (using built-in Ahmedabad mapData):', err);
        this.osmStatus = `Offline/Rate-limited (${err.message || 'network'}) — using built-in Kalupur MapData`;
        this.syncOsmUI();
        if (K.UI) K.UI.showToast('Overpass API offline/busy — built-in Ahmedabad MapData stays active!');
        return null;
      }
    },

    clearOsmOverlay() {
      this.osmOverlay = null;
      this.osmStatus = 'Active: Built-in Authentic Kalupur Ahmedabad MapData';
      this.syncOsmUI();
      if (K.UI) K.UI.renderFullMap();
    },

    exportJSON() {
      this.syncRefs();
      const payload = this.osmOverlay || this.data;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = this.osmOverlay ? 'ahmedabad-osm-mapdata.json' : 'ahmedabad-kalupur-mapdata.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      if (K.UI) K.UI.showToast('Exported structured Ahmedabad mapData JSON!');
    },

    syncOsmUI() {
      const el = document.getElementById('map-osm-status');
      if (el) el.textContent = this.osmStatus;
    }
  };

  MapData.syncRefs();
  K.MapData = MapData;
})(window.KALUPUR);
