window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  K.IS_MOBILE =
    window.matchMedia('(max-width: 900px)').matches ||
    window.matchMedia('(pointer: coarse)').matches ||
    ('ontouchstart' in window);

  K.STORAGE_KEY = 'gta6_kalupur_faiz_v8';

  // Expanded Playable Perimeter: includes Manek Chowk (south of Gandhi Rd), Civil Hospital Outpost (NW), Chokha/Shak Market (N), Jhulta Minara (SE) & Rail Yard (E)
  K.KALUPUR_POLYGON = [
    { x: -518, z: 242 },
    { x: -518, z: -186 },
    { x: 232, z: -186 },
    { x: 232, z: 204 },
    { x: 112, z: 242 },
    { x: -518, z: 242 }
  ];

  // Visual Google Maps Red-Dotted Boundary (extended south around Manek Chowk)
  K.KALUPUR_MAP_BORDER = [
    { x: -212, z: 148 }, { x: -212, z: 18 }, { x: -198, z: -138 }, { x: -94, z: -174 },
    { x: -28, z: -176 }, { x: -24, z: -84 }, { x: -10, z: -112 }, { x: 18, z: -144 },
    { x: 52, z: -118 }, { x: 94, z: -126 }, { x: 108, z: -110 }, { x: 144, z: -116 },
    { x: 154, z: -146 }, { x: 204, z: -146 }, { x: 204, z: 186 }, { x: 148, z: 186 },
    { x: 120, z: 144 }, { x: 76, z: 124 }, { x: 42, z: 144 }, { x: 24, z: 228 },
    { x: -104, z: 228 }, { x: -108, z: 144 }, { x: -212, z: 148 }
  ];

  K.KALUPUR_ROADS = [
    { name: 'Kalupur Rd', width: 17, divider: true, pts: [[134, -158], [152, -88], [168, -26], [174, 16], [176, 84], [166, 168]] },
    { name: 'Central Spine · Relief Link', width: 13, pts: [[-212, 18], [-156, -4], [-66, -12], [44, 4], [174, 16]] },
    { name: 'Tankshal Rd', width: 11.5, pts: [[-182, 142], [-116, 66], [-56, -8], [-6, -68], [88, -110], [142, -118]] },
    { name: 'Gandhi Rd', width: 13, pts: [[-212, 146], [-115, 137], [-44, 132], [-15, 129], [76, 122]] },
    { name: 'Manek Chowk Plaza Rd', width: 12, pts: [[-44, 132], [-44, 196]] },
    { name: 'Manek Chowk Night Bazaar Loop', width: 10, pts: [[-84, 196], [-44, 196], [-4, 196]] },
    { name: 'Reid Rd', width: 11, pts: [[76, 122], [124, 82], [176, 40]] },
    { name: 'Revdi Bazar Rd', width: 9.5, pts: [[120, 152], [124, 82], [124, 14]] },
    { name: 'Sindhi Market Lane', width: 8.5, pts: [[124, 108], [170, 108]] },
    { name: 'Jhulta Minara Rd · Sarangpur Link', width: 11, pts: [[120, 152], [168, 168], [192, 168]] },
    { name: 'Panchpatti · Chokha Bazar Rd', width: 9.5, pts: [[-62, -166], [-58, -144], [-6, -68]] },
    { name: 'Shak Market Loop', width: 9.5, pts: [[-92, -156], [-32, -156]] },
    { name: 'Civil Hospital Relief Lane', width: 9.5, pts: [[-178, -124], [-144, -62]] },
    { name: 'Moti Baluchwad Rd', width: 8.5, pts: [[-6, -68], [18, -138]] },
    { name: 'Pole Rd', width: 9, pts: [[94, -144], [110, -112], [144, -118]] },
    { name: 'Jayanti Dalal Rd', width: 10, pts: [[-212, 146], [-212, 18]] },
    { name: 'Swaminarayan Mandir Lane', width: 7.5, pts: [[-144, -62], [-128, -42], [-124, -6]] },
    { name: 'Riverfront East Drive', width: 16, divider: true, pts: [[-244, -172], [-244, -60], [-244, 22], [-244, 146], [-244, 220]] },
    { name: 'Riverfront West Drive', width: 16, divider: true, pts: [[-462, -172], [-462, -60], [-462, 22], [-462, 146], [-462, 220]] },
    { name: 'Relief–Atal Bridge Link', width: 13, pts: [[-244, 22], [-212, 18]] },
    { name: 'Gandhi Rd–Riverfront Link', width: 13, pts: [[-244, 146], [-212, 146]] },
    { name: 'Shahpur–Riverfront North Link', width: 11, pts: [[-244, -124], [-178, -124]] }
  ];

  K.LANDMARKS = [
    { id: 'atal', name: 'Atal Foot Overbridge', area: 'Atal Bridge · Sabarmati Riverfront', x: -350, z: 22, spawnX: -252, spawnZ: 22, color: '#38BDF8', desc: 'Iconic kite-truss glass-floor bridge — press T for Fountain & Kite Show, L for LED Modes!' },
    { id: 'riverfront_east', name: 'Sabarmati Riverfront East', area: 'Sabarmati Riverfront · East Promenade', x: -252, z: 22, spawnX: -244, spawnZ: 22, color: '#06B6D4', desc: 'Two-tier riverside promenade, palm boulevard & Marina Jetty' },
    { id: 'flower_park', name: 'Riverfront Flower Park (West)', area: 'Sabarmati Flower Park · West Bank', x: -486, z: 22, spawnX: -460, spawnZ: 22, color: '#F472B6', desc: 'Vibrant floral arches, West Drive & I ♥ AMDAVAD waterfront plaza' },
    { id: 'marina', name: 'Sabarmati Boating Jetty', area: 'Sabarmati Riverfront · Boating Jetty', x: -276, z: 82, spawnX: -274, spawnZ: 82, color: '#22D3EE', desc: 'Board Jet Skis, Speedboats & the Sabarmati River Cruise!' },
    { id: 'tower', name: 'Kalupur Tower', area: 'Kalupur Tower · Panchpatti', x: -6, z: -68, spawnX: -14, spawnZ: -54, color: '#E29B47', desc: '1925 Victorian clock tower & unlockable rides bay' },
    { id: 'manek', name: 'Manek Chowk Night Market', area: 'Manek Chowk · Night Food Plaza', x: -44, z: 196, spawnX: -44, spawnZ: 174, color: '#F97316', desc: 'Pav Bhaji, Dosa & Kulfi stalls — eat [T] to restore HP & Armor!' },
    { id: 'hospital', name: 'Civil Hospital Outpost', area: 'Civil Hospital Relief Outpost', x: -178, z: -124, spawnX: -168, spawnZ: -112, color: '#EF4444', desc: 'Medical bay & respawn gate — press T to Heal / Buy Armor' },
    { id: 'mandir', name: 'Shree Swaminarayan Mandir', area: 'Swaminarayan Mandir Kalupur', x: -146, z: -86, spawnX: -142, spawnZ: -58, color: '#F5B041', desc: '1822 painted Burma-teak & sandstone heritage temple' },
    { id: 'station', name: 'Ahmedabad Junction (Drivable Train)', area: 'Kalupur Railway Station · Platform 1', x: 204, z: 48, spawnX: 192, spawnZ: 52, color: '#60A5FA', desc: 'Walk onto Platform 1 to board & drive the Express Train!' },
    { id: 'jhulta', name: 'Jhulta Minara (Sidi Bashir)', area: 'Jhulta Minara · Sidi Bashir', x: 186, z: 168, spawnX: 166, spawnZ: 168, color: '#F59E0B', desc: '1452 twin shaking sandstone minarets — press T to shake!' },
    { id: 'sindhi', name: 'Sindhi Market', area: 'Sindhi Market · Revdi Bazar', x: 146, z: 108, spawnX: 136, spawnZ: 108, color: '#FB7185', desc: 'Vibrant cloth & textile lanes right off Revdi Bazar' },
    { id: 'chokha', name: 'Kalupur Chokha & Shak Market', area: 'Kalupur Chokha & Shak Market', x: -64, z: -158, spawnX: -62, spawnZ: -142, color: '#4ADE80', desc: 'Wholesale grain, rice sacks & fresh vegetable bazaar' },
    { id: 'darwaza', name: 'Panchkuva Darwaza', area: 'Panchkuva Darwaza', x: 76, z: 122, spawnX: 54, spawnZ: 124, color: '#D95D39', desc: '1871 triple pointed-arch city gate & cycle market' },
    { id: 'tankshal', name: 'Tankshal City Market', area: 'Tankshal City Market', x: -76, z: 84, spawnX: -106, spawnZ: 74, color: '#38BDF8', desc: 'Wholesale textile & cloth market on Tankshal Rd' },
    { id: 'gitanjali', name: 'Hotel Gitanjali', area: 'Tankshal Junction', x: -82, z: -32, spawnX: -72, spawnZ: -14, color: '#F472B6', desc: 'Central crossroads at Tankshal Rd & Spine' },
    { id: 'sagar', name: 'Hotel Sagar Inn', area: 'Station Link · Kalupur', x: 50, z: -16, spawnX: 48, spawnZ: 0, color: '#FB7185', desc: 'Hotel & shuttered bazaar near Station Link Rd' },
    { id: 'pol', name: 'Moti Baluchwad Pol & Chabutra', area: 'Moti Baluchwad Pol', x: 34, z: -80, spawnX: 28, spawnZ: -74, color: '#4ADE80', desc: 'Carved wooden jharokhas & heritage chabutra' },
    { id: 'garage', name: "Imtiaz's Garage (Free Tire Fix)", area: 'Jayanti Dalal Rd · Garage', x: -204, z: 58, spawnX: -206, spawnZ: 58, color: '#FACC15', desc: 'Pull in to patch flat tires for free' }
  ];

  K.SPAWN_POINTS = {
    'Kalupur Tower': { x: -14, z: -54 },
    'Atal Bridge': { x: -252, z: 22 },
    'Sabarmati Riverfront': { x: -244, z: 42 },
    'Flower Park (West)': { x: -460, z: 22 },
    'Manek Chowk': { x: -44, z: 174 },
    'Swaminarayan Mandir': { x: -142, z: -58 },
    'Tankshal Market': { x: -106, z: 74 },
    'Panchkuva Darwaza': { x: 54, z: 124 },
    'Jhulta Minara': { x: 166, z: 168 },
    'Civil Hospital': { x: -168, z: -112 }
  };

  K.BUSINESS_CATALOG = [
    { id: 'chai_stall', name: "Raju Kaka's Chai & Maskabun", area: 'Kalupur Tower', x: -16, z: -64, buyCost: 400, upgradeBase: 350, incomeBase: 45, desc: 'Steady morning & midnight cutting-chai profits' },
    { id: 'manek_food', name: 'Manek Chowk Pav Bhaji & Dosa', area: 'Manek Chowk Plaza', x: -44, z: 198, buyCost: 750, upgradeBase: 600, incomeBase: 90, desc: '2x bonus payout during Night & Golden Hour!' },
    { id: 'sindhi_saree', name: 'Sindhi Market Saree Emporium', area: 'Sindhi Market', x: 146, z: 108, buyCost: 1100, upgradeBase: 850, incomeBase: 135, desc: 'Bridal & handloom textile showroom off Revdi Bazar' },
    { id: 'chokha_depot', name: 'Chokha Bazar Grain Depot', area: 'Chokha & Shak Market', x: -64, z: -158, buyCost: 1600, upgradeBase: 1100, incomeBase: 195, desc: 'Wholesale rice & spice supply hub for Old City' },
    { id: 'parcel_fleet', name: 'Kalupur Station Parcel Fleet', area: 'Ahmedabad Junction', x: 186, z: 48, buyCost: 2200, upgradeBase: 1500, incomeBase: 280, desc: 'Express rail cargo & tempo logistics empire' },
    { id: 'river_cruise', name: 'Sabarmati River Cruise & Jetty', area: 'Atal Bridge Marina', x: -274, z: 82, buyCost: 1850, upgradeBase: 1200, incomeBase: 245, desc: '2x sunset & night cruise ticket earnings under Atal Bridge!' }
  ];

  K.HANGOUT_ACTIVITIES = [
    { title: 'Walk Atal Bridge Glass Deck', spot: 'Atal Bridge Center', x: -350, z: 22 },
    { title: 'Sabarmati Riverfront Boat Ride', spot: 'Boating Jetty', x: -274, z: 82 },
    { title: 'Midnight Pav Bhaji & Kulfi', spot: 'Manek Chowk', x: -44, z: 190 },
    { title: 'Cutting Chai & Maskabun', spot: 'Kalupur Tower', x: -13, z: -58 },
    { title: 'Shake the Twin Minarets', spot: 'Jhulta Minara', x: 168, z: 168 },
    { title: 'Drive the Express Train!', spot: 'Ahmedabad Jn Platform 1', x: 196, z: 50 }
  ];

  K.GIGS = [
    { id: 'atal_cruise', title: 'Atal Bridge & Flower Park Cruise', sub: 'Cross Atal Bridge to Sabarmati Flower Park West', x: -460, z: 22, reward: 220 },
    { id: 'manek_feast', title: 'Manek Chowk Late-Night Feast Run', sub: 'Deliver butter boxes south of Gandhi Rd', x: -44, z: 188, reward: 165 },
    { id: 'station_drop', title: 'Kalupur Station Express Drop', sub: 'Reach Ahmedabad Junction Forecourt', x: 184, z: 56, reward: 140 },
    { id: 'sindhi_parcel', title: 'Sindhi Market Saree Drop', sub: 'Deliver cloth bundle off Revdi Bazar', x: 142, z: 108, reward: 150 },
    { id: 'chokha_sack', title: 'Chokha Bazar Grain Run', sub: 'Reach Kalupur Chokha & Shak Market', x: -62, z: -148, reward: 160 },
    { id: 'jhulta_visit', title: 'Jhulta Minara Heritage Spin', sub: 'Cruise down to Sidi Bashir Mosque', x: 168, z: 168, reward: 170 }
  ];

  K.STORY_MISSIONS = [
    {
      id: 'm1_station',
      title: '1. Station Express Delivery',
      desc: 'Collect wholesale textiles at Tankshal Market and sprint to Ahmedabad Jn Platform 1 before the whistle!',
      timeLimit: 95,
      reward: 350,
      steps: [
        { label: 'Pick up cloth crates at Tankshal City Market', x: -106, z: 74, radius: 11 },
        { label: 'Deliver cargo to Ahmedabad Junction Forecourt', x: 188, z: 52, radius: 12 }
      ]
    },
    {
      id: 'm2_pcr_chase',
      title: '2. Outrun the 4★ PCR Squad',
      desc: 'Trigger a 4★ Gujarat Police heat wave with Roadblocks & Chopper, then reach Imtiaz’s Garage to lose them!',
      timeLimit: 125,
      reward: 600,
      onStartCrime: 4,
      steps: [
        { label: 'Break through Kalupur Rd under 4★ pursuit', x: 170, z: 22, radius: 14 },
        { label: 'Escape to Imtiaz’s Garage on Jayanti Dalal Rd', x: -206, z: 58, radius: 12, clearWantedOnComplete: true }
      ]
    },
    {
      id: 'm3_vip_escort',
      title: '3. VIP Escort to Mandir',
      desc: 'Pick up a visiting dignitary outside Hotel Sagar Inn and escort them safely to Shree Swaminarayan Mandir.',
      timeLimit: 105,
      reward: 500,
      steps: [
        { label: 'Pick up VIP outside Hotel Sagar Inn', x: 48, z: 0, radius: 11 },
        { label: 'Escort VIP to Shree Swaminarayan Mandir', x: -142, z: -58, radius: 13 }
      ]
    },
    {
      id: 'm4_bazar_rush',
      title: '4. Chokha to Manek Chowk Rush',
      desc: 'Grab fresh butter & spices at Chokha & Shak Market, swing past Sindhi Market, and deliver to Manek Chowk!',
      timeLimit: 125,
      reward: 540,
      steps: [
        { label: 'Collect spice sacks at Chokha & Shak Market', x: -62, z: -146, radius: 12 },
        { label: 'Pick up boxes at Sindhi Market (Revdi Bazar)', x: 138, z: 108, radius: 12 },
        { label: 'Deliver to Manek Chowk Night Market Plaza', x: -44, z: 188, radius: 13 }
      ]
    },
    {
      id: 'm5_train_heist',
      title: '5. Jhulta Minara Express Run',
      desc: 'Inspect the shaking minarets at Jhulta Minara, race to Platform 1, and drive the Express Train north!',
      timeLimit: 140,
      reward: 850,
      steps: [
        { label: 'Inspect Jhulta Minara (Sidi Bashir Mosque)', x: 168, z: 168, radius: 13 },
        { label: 'Board the Express Train on Ahmedabad Jn Platform 1', x: 204, z: 48, radius: 18, requireTrain: true },
        { label: 'Drive the Express Train north past North Signal', x: 217, z: -110, radius: 22, requireTrain: true }
      ]
    },
    {
      id: 'm6_atal_grand',
      title: '6. Atal Bridge Riverfront Grand Tour',
      desc: 'Race from Kalupur Tower onto Riverfront East Drive, cross Atal Bridge glass deck to Flower Park, then launch a boat at the Jetty!',
      timeLimit: 135,
      reward: 950,
      steps: [
        { label: 'Drive across Atal Bridge center glass viewing deck', x: -350, z: 22, radius: 13 },
        { label: 'Reach Riverfront Flower Park on West Bank', x: -462, z: 22, radius: 14 },
        { label: 'Cross Gandhi-Riverfront Bridge to Boating Jetty', x: -274, z: 82, radius: 16 }
      ]
    }
  ];

  K.TIME_MODES = [
    { name: 'Golden Hour', icon: 'bi-sunset', clock: '18:15', skyTop: '#1E2538', skyBot: '#D97B43', fog: 0x3A2622, sunCol: 0xFFB074, sunInt: 1.45, hemiSky: 0xF59E6C, hemiGnd: 0x22201E, hemiInt: 0.72, sunOff: new THREE.Vector3(-75, 52, 55), isNight: false },
    { name: 'Night', icon: 'bi-moon-stars', clock: '22:40', skyTop: '#070910', skyBot: '#181E2E', fog: 0x0C0E14, sunCol: 0x7DD3FC, sunInt: 0.45, hemiSky: 0x334155, hemiGnd: 0x0A0B0E, hemiInt: 0.52, sunOff: new THREE.Vector3(55, 70, -45), isNight: true },
    { name: 'Morning', icon: 'bi-sun', clock: '09:30', skyTop: '#1D4ED8', skyBot: '#BAE6FD', fog: 0xCBD5E1, sunCol: 0xFFFBEB, sunInt: 1.55, hemiSky: 0xE0F2FE, hemiGnd: 0x3F3D3A, hemiInt: 0.78, sunOff: new THREE.Vector3(-50, 105, 40), isNight: false }
  ];
})(window.KALUPUR);
