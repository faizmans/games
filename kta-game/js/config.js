window.KALUPUR = window.KALUPUR || {};

(function (K) {
  'use strict';

  K.IS_MOBILE =
    window.matchMedia('(max-width: 900px)').matches ||
    window.matchMedia('(pointer: coarse)').matches ||
    ('ontouchstart' in window);

  K.STORAGE_KEY = 'kalupur_theft_rixa_v18';
  K.LEGACY_STORAGE_KEY = 'gta6_kalupur_faiz_v17';

  // Expanded Playable Perimeter: includes Manek Chowk (south of Gandhi Rd), Civil Hospital Outpost (NW), Chokha/Shak Market (N), Jhulta Minara (SE) & Rail Yard (E)
  K.KALUPUR_POLYGON = [
    { x: -518, z: 242 },
    { x: -518, z: -186 },
    { x: 238, z: -186 },
    { x: 238, z: 160 },
    { x: 468, z: 160 },
    { x: 468, z: 458 },
    { x: 118, z: 458 },
    { x: 118, z: 242 },
    { x: -518, z: 242 }
  ];

  // Full 360° Perimeter Express Railway Loop (3.11 km around the ENTIRE playable Ahmedabad boundary!)
  // Counter-Clockwise order: Ahmedabad Jn Platform 1 (North) -> North Sabarmati Bridge -> West Flower Park ->
  // South Sabarmati Bridge -> Manek Chowk South -> Kankaria Lake Outer Rim -> Go-Kart East -> Ahmedabad Jn!
  K.BORDER_RAIL_CORNERS = [
    { x: 217, z: -176 },  // NE Corner (past SVPI Airport Gate)
    { x: -504, z: -176 }, // NW Corner (past North Sabarmati Rail Bridge)
    { x: -504, z: 232 },  // SW Corner (past Flower Park West Halt)
    { x: 128, z: 232 },   // South-Central Bend (past South Sabarmati Bridge & Manek Chowk Halt)
    { x: 128, z: 446 },   // Kankaria SW Corner (outside Balvatika)
    { x: 456, z: 446 },   // Kankaria SE Corner (past Kankaria Lake Halt)
    { x: 456, z: 172 },   // Kankaria NE Corner (east of Go-Kart Arena)
    { x: 217, z: 172 }    // East Rail Yard Rejoin -> Ahmedabad Jn Platform 1
  ];

  K.BORDER_RAIL_STATIONS = [
    { name: 'SABARMATI WEST HALT', sub: 'FLOWER PARK · BORDER EXPRESS', x: -498.5, z: 22, rotY: Math.PI / 2 },
    { name: 'MANEK CHOWK SOUTH HALT', sub: 'OLD CITY · BORDER EXPRESS', x: -44, z: 226.5, rotY: Math.PI },
    { name: 'KANKARIA LAKE EXPRESS HALT', sub: 'LAKEFRONT · BORDER EXPRESS', x: 274, z: 440.5, rotY: Math.PI }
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
    { name: 'Kalupur Station Rd · Janmarg BRTS', style: 'brts', width: 17.5, brts: true, divider: false, pts: [[134, -142], [144, -118], [156, -72], [168, -26], [174, 16], [176, 84], [166, 168]] },
    { name: 'CG Road · Relief Central Spine', style: 'arterial', width: 13, divider: true, pts: [[-244, 22], [-212, 18], [-156, -4], [-66, -12], [44, 4], [124, 14], [174, 16]] },
    { name: 'Tankshal Rd', style: 'city', width: 11.5, pts: [[-212, 146], [-182, 142], [-116, 66], [-56, -8], [-13.5, -60.5]] },
    { name: 'Kalupur Tower Roundabout', style: 'roundabout', width: 9.5, isRoundabout: true, pts: [[4.6, -68], [1.5, -60.5], [-6, -57.4], [-13.5, -60.5], [-16.6, -68], [-13.5, -75.5], [-6, -78.6], [1.5, -75.5], [4.6, -68]] },
    { name: 'Tankshal Rd East', style: 'city', width: 11.5, pts: [[4.6, -68], [88, -110], [144, -118]] },
    { name: 'Gandhi Rd', style: 'arterial', width: 13, pts: [[-244, 146], [-212, 146], [-115, 137], [-44, 132], [-4, 128], [76, 122]] },
    { name: 'Manek Chowk Plaza Loop', style: 'city', width: 11, pts: [[-84, 135], [-84, 184], [-72, 196], [-44, 196], [-16, 196], [-4, 184], [-4, 128]] },
    { name: 'Manek Chowk Center Ave', style: 'city', width: 11, pts: [[-44, 132], [-44, 196]] },
    { name: 'Reid Rd', style: 'city', width: 11, pts: [[76, 122], [124, 82], [176, 40]] },
    { name: 'Revdi Bazar Rd', style: 'city', width: 9.5, pts: [[120, 152], [124, 82], [124, 14]] },
    { name: 'Sindhi Market Lane', style: 'lane', width: 8.5, pts: [[124, 108], [176, 108]] },
    { name: 'Jhulta Minara Rd · Sarangpur Link', style: 'city', width: 11, pts: [[120, 152], [166, 168]] },
    { name: 'Panchpatti · Chokha Bazar Rd', style: 'city', width: 9.5, pts: [[-6, -78.6], [-6, -96], [-32, -142]] },
    { name: 'North Kalupur Ring Rd', style: 'city', width: 10.5, pts: [[-244, -106], [-178, -106], [-92, -142], [-32, -142], [18, -142], [94, -142], [134, -142]] },
    { name: 'Moti Baluchwad Rd', style: 'lane', width: 9.0, pts: [[1.5, -75.5], [18, -142]] },
    { name: 'Pole Rd', style: 'lane', width: 9.0, pts: [[94, -142], [110, -113]] },
    { name: 'Swaminarayan Mandir Rd', style: 'city', width: 9.5, pts: [[-178, -106], [-174, -74], [-160, -62], [-144, -62], [-128, -42], [-124, -6]] },
    { name: 'Jayanti Dalal Rd', style: 'city', width: 10.5, pts: [[-212, 146], [-212, 18], [-212, -106]] },
    { name: 'Riverfront East Drive', style: 'arterial', width: 15, divider: true, pts: [[-244, -172], [-244, -106], [-244, 22], [-244, 146], [-244, 210]] },
    { name: 'Ashram Rd · Riverfront West BRTS', style: 'brts', width: 17.5, brts: true, divider: false, pts: [[-462, -172], [-462, -60], [-462, 22], [-462, 146], [-462, 210]] },
    { name: 'Gandhi–Riverfront Arch Bridge', style: 'bridge', width: 14.5, isBridge: true, pts: [[-244, 146], [-462, 146]] },
    { name: 'Kankaria Lake Link Rd', style: 'city', width: 12.5, pts: [[166, 168], [176, 224], [174, 266], [170, 312]] },
    { name: 'Khadia Heritage Pol Lane', style: 'pol_lane', width: 6.8, pts: [[68, -100], [72, -64], [78, -28], [86, 10]] },
    { name: 'Doshivada Ni Pol Lane', style: 'pol_lane', width: 6.8, pts: [[-116, 66], [-94, 42], [-66, 22], [-56, -8]] }
  ];

  K.LANDMARKS = [
    { id: 'metro_kalupur', name: 'Ahmedabad Metro (Kalupur Blue Line)', area: 'Kalupur Metro Portal · Blue Line', x: 184, z: 88, spawnX: 184, spawnZ: 82, color: '#38BDF8', desc: 'Walk down glowing escalators into Underground Blue Line Metro (Shahpur ↔ Gheekanta ↔ Kalupur ↔ Kankaria East)!' },
    { id: 'kankaria', name: 'Kankaria Lake & Naginawadi Island', area: 'Kankaria Lakefront · Naginawadi', x: 274, z: 312, spawnX: 170, spawnZ: 312, color: '#06B6D4', desc: 'Circular lakefront, Naginawadi bridge, drivable Atal Express mini-train, Balvatika Glass Tower & Go-Karts!' },
    { id: 'balvatika', name: 'Balvatika Glass Tower', area: 'Balvatika Glass Tower · Kankaria', x: 166, z: 376, spawnX: 184, spawnZ: 368, color: '#F472B6', desc: 'Illuminated glass observation tower on Kankaria Lake SW rim' },
    { id: 'gokart', name: 'Kankaria Go-Karting Arena', area: 'Kankaria Go-Karting Arena', x: 408, z: 282, spawnX: 374, spawnZ: 282, color: '#F97316', desc: 'Drivable ZYRAC Turbo Go-Karts & 3-Lap Time Trial (+₹500)!' },
    { id: 'amd_airport', name: 'SVPI Airport Express Gate (Fly to Dubai!)', area: 'SVPI Airport Gate · AMD → DXB', x: 166, z: -146, spawnX: 152, spawnZ: -146, color: '#4ADE80', desc: 'Board a direct flight from Kalupur (AMD) to Dubai (DXB) & Air-Cargo your KTR Turbo Rixa [T]!' },
    { id: 'mf_clinic', name: 'FM / MF Hospital (Doctor, Compounder & 108 Ambulance)', area: 'FM / MF Hospital · Near Kalupur Tower', x: -4, z: -40, spawnX: -4, spawnZ: -49, color: '#22C55E', desc: 'Walkable 24×7 enhanced hospital near Kalupur Tower — 3 ICU beds, female Doctor & black-outfit Compounder, live comic chat & 108 Ambulance rescue!' },
    { id: 'kalupur_loft', name: 'Kalupur Tower Rooftop Loft (Buyable)', area: 'Kalupur Tower Rooftop Loft', x: -48, z: -56, spawnX: -48, spawnZ: -45, color: '#D4AF37', desc: 'Buyable glass rooftop loft overlooking Kalupur Tower — 3-Car Rotating Turntable, Luxury Wardrobe, Weapon Rack & Safe [T]!' },
    { id: 'zyrac', name: 'ZYRAC Software HQ (by Faiz)', area: 'ZYRAC Studio & AI Lab · Kalupur', x: 44, z: -40, spawnX: 31, spawnZ: -36, color: '#38BDF8', desc: 'Software firm by Faiz (zyrac.in) — press T to ship Client Sprints (+₹300) & drive ZYRAC Edition GT!' },
    { id: 'atal', name: 'Atal Foot Overbridge', area: 'Atal Bridge · Sabarmati Riverfront', x: -350, z: 22, spawnX: -252, spawnZ: 22, color: '#38BDF8', desc: 'Iconic kite-truss glass-floor bridge — press T for Fountain & Kite Show, L for LED Modes!' },
    { id: 'riverfront_east', name: 'Sabarmati Riverfront East', area: 'Sabarmati Riverfront · East Promenade', x: -252, z: 22, spawnX: -244, spawnZ: 22, color: '#06B6D4', desc: 'Two-tier riverside promenade, palm boulevard & Marina Jetty' },
    { id: 'flower_park', name: 'Riverfront Flower Park (West)', area: 'Sabarmati Flower Park · West Bank', x: -486, z: 22, spawnX: -460, spawnZ: 22, color: '#F472B6', desc: 'Vibrant floral arches, West Drive & I ♥ AMDAVAD waterfront plaza' },
    { id: 'marina', name: 'Sabarmati Boating Jetty', area: 'Sabarmati Riverfront · Boating Jetty', x: -276, z: 82, spawnX: -274, spawnZ: 82, color: '#22D3EE', desc: 'Board Jet Skis, Speedboats & the Sabarmati River Cruise!' },
    { id: 'tower', name: 'Kalupur Tower', area: 'Kalupur Tower · Panchpatti', x: -6, z: -68, spawnX: -14, spawnZ: -54, color: '#E29B47', desc: '1925 Victorian clock tower & unlockable rides bay' },
    { id: 'attarwala', name: 'Attarwala Chamber (Opp. Tower)', area: 'Attarwala Chamber · Kalupur Tower', x: -28, z: -84, spawnX: -18, spawnZ: -74, color: '#F59E0B', desc: 'Historic Kalupur arcade & wholesale chambers opposite Kalupur Tower' },
    { id: 'sameer_trading', name: 'Sameer Trading (Bakery Raw Materials)', area: 'Sameer Trading Co. · Beside Attarwala', x: -46, z: -86, spawnX: -46, spawnZ: -77, color: '#F97316', desc: 'Walkable wholesale bakery & cake raw materials shop beside Attarwala Complex — buy Compound Chocolate, Whipping Cream, Premixes & Fondant!' },
    { id: 'kalupur_darwaza', name: 'Kalupur Darwaza (North Gate)', area: 'Kalupur Darwaza · Kalupur Rd', x: 145, z: -112, spawnX: 148, spawnZ: -94, color: '#D95D39', desc: 'Historic Sultanate triple-arch sandstone city gate on Kalupur Rd' },
    { id: 'manek', name: 'Manek Chowk Night Market', area: 'Manek Chowk · Night Food Plaza', x: -44, z: 196, spawnX: -44, spawnZ: 174, color: '#F97316', desc: 'Pav Bhaji, Dosa & Kulfi stalls — eat [T] to restore HP & Armor!' },
    { id: 'hospital', name: 'Civil Hospital Outpost', area: 'Civil Hospital Relief Outpost', x: -178, z: -124, spawnX: -168, spawnZ: -112, color: '#EF4444', desc: 'Medical bay & respawn gate — press T to Heal / Buy Armor' },
    { id: 'mandir', name: 'Shree Swaminarayan Mandir', area: 'Swaminarayan Mandir Kalupur', x: -146, z: -86, spawnX: -142, spawnZ: -58, color: '#F5B041', desc: '1822 painted Burma-teak & sandstone heritage temple' },
    { id: 'station', name: 'Ahmedabad Junction (Drivable Train)', area: 'Kalupur Railway Station · Platform 1', x: 204, z: 48, spawnX: 192, spawnZ: 52, color: '#60A5FA', desc: 'Board the WAP-7 Express Train on Platform 1 & drive the full 3.1 km map-border railway loop!' },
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
    'ZYRAC Software HQ': { x: 31, z: -36 },
    'Kankaria Lake': { x: 170, z: 312 },
    'Kankaria Go-Karts': { x: 374, z: 282 },
    'Ahmedabad Metro': { x: 184, z: 82 },
    'Kalupur Tower': { x: -14, z: -54 },
    'FM / MF Hospital (Kalupur Tower)': { x: -4, z: -49 },
    'Sameer Trading (Bakery)': { x: -46, z: -77 },
    'Kalupur Rooftop Loft': { x: -48, z: -45 },
    'Atal Bridge': { x: -252, z: 22 },
    'Sabarmati Riverfront': { x: -244, z: 42 },
    'Flower Park (West)': { x: -460, z: 22 },
    'Manek Chowk': { x: -44, z: 174 },
    'Swaminarayan Mandir': { x: -142, z: -58 },
    'Tankshal Market': { x: -106, z: 74 },
    'Panchkuva Darwaza': { x: 54, z: 124 },
    'Jhulta Minara': { x: 166, z: 168 },
    'Civil Hospital': { x: -168, z: -112 },
    'SVPI Airport Gate': { x: 152, z: -146 }
  };

  K.BUSINESS_CATALOG = [
    { id: 'zyrac_studio', name: 'ZYRAC Software Firm & AI Lab', area: 'ZYRAC HQ (by Faiz)', x: 44, z: -40, buyCost: 900, upgradeBase: 750, incomeBase: 165, desc: 'Custom Websites, Apps, SaaS & AI Lab by ZYRAC (zyrac.in)' },
    { id: 'chai_stall', name: "Raju Kaka's Chai & Maskabun", area: 'Kalupur Tower', x: -16, z: -64, buyCost: 400, upgradeBase: 350, incomeBase: 45, desc: 'Steady morning & midnight cutting-chai profits' },
    { id: 'manek_food', name: 'Manek Chowk Pav Bhaji & Dosa', area: 'Manek Chowk Plaza', x: -44, z: 198, buyCost: 750, upgradeBase: 600, incomeBase: 90, desc: '2x bonus payout during Night & Golden Hour!' },
    { id: 'sindhi_saree', name: 'Sindhi Market Saree Emporium', area: 'Sindhi Market', x: 146, z: 108, buyCost: 1100, upgradeBase: 850, incomeBase: 135, desc: 'Bridal & handloom textile showroom off Revdi Bazar' },
    { id: 'chokha_depot', name: 'Chokha Bazar Grain Depot', area: 'Chokha & Shak Market', x: -64, z: -158, buyCost: 1600, upgradeBase: 1100, incomeBase: 195, desc: 'Wholesale rice & spice supply hub for Old City' },
    { id: 'parcel_fleet', name: 'Kalupur Station Parcel Fleet', area: 'Ahmedabad Junction', x: 186, z: 48, buyCost: 2200, upgradeBase: 1500, incomeBase: 280, desc: 'Express rail cargo & tempo logistics empire' },
    { id: 'river_cruise', name: 'Sabarmati River Cruise & Jetty', area: 'Atal Bridge Marina', x: -274, z: 82, buyCost: 1850, upgradeBase: 1200, incomeBase: 245, desc: '2x sunset & night cruise ticket earnings under Atal Bridge!' },
    { id: 'deira_karak', name: 'Deira Karak Chai & Shawarma Lounge', area: 'Dubai · Deira Gold Souk', x: 225, z: -40, city: 'dubai', buyCost: 1400, upgradeBase: 950, incomeBase: 220, desc: 'Earns steady AED/₹ passive profits in Dubai even while you roam Kalupur!' },
    { id: 'dubai_yacht', name: 'Dubai Marina Superyacht Charter', area: 'Dubai · Marina Pier', x: -155, z: 175, city: 'dubai', buyCost: 2800, upgradeBase: 1800, incomeBase: 410, desc: '2x VIP tourist payouts at Sunset & Night in Dubai Marina!' }
  ];

  K.HANGOUT_ACTIVITIES = [
    { title: 'Code & Chai at ZYRAC HQ', spot: 'ZYRAC Studio (by Faiz)', x: 31, z: -36 },
    { title: 'Walk Atal Bridge Glass Deck', spot: 'Atal Bridge Center', x: -350, z: 22 },
    { title: 'Sabarmati Riverfront Boat Ride', spot: 'Boating Jetty', x: -274, z: 82 },
    { title: 'Midnight Pav Bhaji & Kulfi', spot: 'Manek Chowk', x: -44, z: 190 },
    { title: 'Cutting Chai & Maskabun', spot: 'Kalupur Tower', x: -13, z: -58 },
    { title: 'Shake the Twin Minarets', spot: 'Jhulta Minara', x: 168, z: 168 },
    { title: 'Drive the Express Train!', spot: 'Ahmedabad Jn Platform 1', x: 196, z: 50 }
  ];

  K.GIGS = [
    { id: 'zyrac_pitch', title: 'ZYRAC Client Website Demo Run', sub: 'Pitch a custom-coded website from ZYRAC HQ to Tankshal Market', x: -104, z: 72, reward: 250 },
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
      title: '2. Outrun the 4★ KTR Patrol Squad',
      desc: 'Trigger a 4★ KTR Rixa Patrol heat wave with Roadblocks & Air Chopper, then reach Imtiaz’s Garage to lose them!',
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
    ,{
      id: 'm7_zyrac_launch',
      title: '7. ZYRAC Client Launch Sprint',
      desc: 'Start at ZYRAC HQ (by Faiz), collect a boutique brief at Tankshal Market, pitch a live demo at Manek Chowk, and ship back at ZYRAC Studio!',
      timeLimit: 130,
      reward: 900,
      steps: [
        { label: 'Pick up client specs at Tankshal City Market', x: -106, z: 74, radius: 12 },
        { label: 'Present live custom website demo at Manek Chowk', x: -44, z: 186, radius: 13 },
        { label: 'Deploy live release back at ZYRAC Software HQ', x: 31, z: -36, radius: 14 }
      ]
    },
    {
      id: 'm8_dxb_rixa',
      city: 'dubai',
      title: '8. [Dubai] Kalupur Rixa on Sheikh Zayed Rd',
      desc: 'Cruise from DXB Terminal 3 down Sheikh Zayed Road past Museum of the Future to Burj Khalifa Fountain Plaza!',
      timeLimit: 130,
      reward: 800,
      steps: [
        { label: 'Pass Museum of the Future on Sheikh Zayed Rd', x: -12, z: -128, radius: 18 },
        { label: 'Arrive at Burj Khalifa & Dubai Fountain Plaza', x: 46, z: 18, radius: 16 }
      ]
    },
    {
      id: 'm9_burj_skydrop',
      city: 'dubai',
      title: '9. [Dubai] Burj Sky-Drop to Palm Jumeirah',
      desc: 'Take the At The Top Lift [T] at Burj Khalifa, base-jump with your Uttarayan Kite Parachute, and reach Palm Crescent Arch!',
      timeLimit: 150,
      reward: 950,
      steps: [
        { label: 'Ride the Burj Khalifa Sky-Deck Lift [T]', x: 58, z: 4, radius: 16 },
        { label: 'Touch down at Atlantis Palm Crescent Arch', x: -382, z: -10, radius: 26 }
      ]
    },
    {
      id: 'm10_szr_escape',
      city: 'dubai',
      title: '10. [Dubai] Gold Souk to Marina Supercar Dash',
      desc: 'Grab a 3★ KTR Dubai Super-Patrol pursuit at Deira Gold Souk and outrun them down SZR to Dubai Marina Pier!',
      timeLimit: 135,
      reward: 1100,
      onStartCrime: 3,
      steps: [
        { label: 'Blaze past Deira Gold Souk & SZR under 3★ pursuit', x: 135, z: 70, radius: 20 },
        { label: 'Escape to Dubai Marina Pier & JBR Beachfront', x: -105, z: 175, radius: 18, clearWantedOnComplete: true }
      ]
    }
  ];

  K.TIME_MODES = [
    { name: 'Golden Hour', icon: 'bi-sunset', clock: '18:15', skyTop: '#1E2538', skyBot: '#D97B43', fog: 0x3A2622, sunCol: 0xFFB074, sunInt: 1.45, hemiSky: 0xF59E6C, hemiGnd: 0x22201E, hemiInt: 0.72, sunOff: new THREE.Vector3(-75, 52, 55), isNight: false },
    { name: 'Night', icon: 'bi-moon-stars', clock: '22:40', skyTop: '#070910', skyBot: '#181E2E', fog: 0x0C0E14, sunCol: 0x7DD3FC, sunInt: 0.45, hemiSky: 0x334155, hemiGnd: 0x0A0B0E, hemiInt: 0.52, sunOff: new THREE.Vector3(55, 70, -45), isNight: true },
    { name: 'Morning', icon: 'bi-sun', clock: '09:30', skyTop: '#1D4ED8', skyBot: '#BAE6FD', fog: 0xCBD5E1, sunCol: 0xFFFBEB, sunInt: 1.55, hemiSky: 0xE0F2FE, hemiGnd: 0x3F3D3A, hemiInt: 0.78, sunOff: new THREE.Vector3(-50, 105, 40), isNight: false }
  ];

  K.AED_RATE = 25; // Dec 2026 live rate (~₹25.1 per 1 AED)

  // Expanded Mega-Dubai Coastal Peninsula Playable Perimeter (1,080m x 880m!)
  K.DUBAI_POLYGON = [
    { x: -520, z: -440 },
    { x: 560, z: -440 },
    { x: 560, z: 440 },
    { x: -520, z: 440 },
    { x: -520, z: -440 }
  ];

  // Expanded Authentic Dubai Right-Hand Drive (RHD) Highway & Causeway Network
  K.DUBAI_ROADS = [
    { name: 'Sheikh Zayed Rd (E11)', style: 'arterial', width: 24, divider: true, pts: [[12, -405], [12, -310], [12, -235], [12, -185], [12, -128], [12, -60], [12, -10], [12, 70], [12, 165], [12, 265], [12, 355], [12, 405]] },
    { name: 'Downtown Burj Blvd North', style: 'city', width: 15, pts: [[12, -60], [135, -60], [240, -60]] },
    { name: 'Downtown Burj Blvd East', style: 'city', width: 15, pts: [[135, -60], [135, 70]] },
    { name: 'Downtown Burj Blvd South', style: 'city', width: 15, pts: [[135, 70], [12, 70]] },
    { name: 'Zabeel Park & Dubai Frame Blvd', style: 'arterial', width: 15, divider: true, pts: [[12, -310], [125, -310], [240, -310], [240, -235]] },
    { name: 'Jumeirah Beach & Burj Al Arab Causeway', style: 'arterial', width: 15, divider: true, pts: [[12, -185], [-105, -185], [-265, -185]] },
    { name: 'Palm Jumeirah Trunk Causeway', style: 'arterial', width: 16, divider: true, pts: [[12, -10], [-105, -10], [-390, -10]] },
    { name: 'Palm Crescent Arch Rd', style: 'city', width: 13, pts: [[-390, -118], [-390, -10], [-390, 98]] },
    { name: 'JBR Beach & Dubai Marina Walk', style: 'city', width: 14, pts: [[-105, -185], [-105, -10], [-105, 165], [-105, 340], [12, 340]] },
    { name: 'Dubai Marina Link Rd', style: 'city', width: 13, pts: [[12, 165], [-105, 165]] },
    { name: 'DXB Airport Express Rd', style: 'arterial', width: 17, divider: true, pts: [[12, -235], [135, -235], [240, -235], [300, -235]] },
    { name: 'Deira Gold Souk & Creek Rd', style: 'city', width: 13, pts: [[240, -235], [240, -60], [240, 70], [240, 165], [135, 165], [12, 165]] },
    { name: 'Downtown–Deira Connector', style: 'city', width: 13, pts: [[135, 70], [240, 70]] },
    { name: 'Al Qudra Desert Highway', style: 'arterial', width: 15, divider: true, pts: [[12, 265], [240, 265], [440, 265]] }
  ];

  K.DUBAI_LANDMARKS = [
    { id: 'dxb_burj', name: 'Burj Khalifa · Levels 124 / 148 / 154', area: 'Downtown Dubai · Burj Khalifa', x: 88, z: 4, spawnX: 54, spawnZ: 4, color: '#38BDF8', desc: 'World’s tallest tower (828m scale) — ride high-speed lift all the way to Level 154 Summit [T] & BASE-jump, [I] for LED Show!' },
    { id: 'dxb_penthouse', name: 'Burj-View Sky Penthouse (Buyable)', area: 'Downtown Dubai · Burj-View Penthouse', x: 46, z: 102, spawnX: 46, spawnZ: 88, color: '#D4AF37', desc: 'Buyable 58m glass-walled sky penthouse overlooking Burj Khalifa — 3-Car Turntable, Luxury Wardrobe, Weapon Rack & Safe [T]!' },
    { id: 'dxb_mall', name: 'The Dubai Mall & Supercar Valet', area: 'Downtown Dubai · The Dubai Mall', x: 162, z: 18, spawnX: 135, spawnZ: 18, color: '#F59E0B', desc: 'Fashion Avenue grand facade & luxury valet lined with Porsche, Lamborghini, Ferrari, Bugatti & Rolls-Royce!' },
    { id: 'dxb_fountain', name: 'Dubai Fountain & Burj Lake', area: 'Downtown Dubai · Fountain Lake', x: 52, z: 34, spawnX: 34, spawnZ: 34, color: '#22D3EE', desc: 'Choreographed musical water-jet show at the foot of Burj Khalifa — press T to launch!' },
    { id: 'dxb_motf', name: 'Museum of the Future (Walkable 2071)', area: 'Sheikh Zayed Rd · Museum of the Future', x: -42, z: -128, spawnX: -14, spawnZ: -128, color: '#E2E8F0', desc: 'Exact brushed-steel Arabic calligraphy torus on green mound — walk inside the 2071 holographic atrium [T]!' },
    { id: 'dxb_baa', name: 'Burj Al Arab Jumeirah & Helipad', area: 'Jumeirah Island · Burj Al Arab', x: -295, z: -185, spawnX: -252, spawnZ: -185, color: '#38BDF8', desc: 'Iconic sail-shaped 7-star island hotel with Gulf causeway & landable 66m rooftop Helipad!' },
    { id: 'dxb_frame', name: 'Dubai Frame (84m Glass Sky-Bridge)', area: 'Zabeel Park · Dubai Frame', x: 125, z: -345, spawnX: 125, spawnZ: -318, color: '#FACC15', desc: 'Monumental 24K-gold picture frame — press T to ride the lift up to the walkable Glass Sky-Bridge!' },
    { id: 'dxb_palm', name: 'Palm Jumeirah & Atlantis The Palm', area: 'Palm Jumeirah · Atlantis Crescent', x: -428, z: -10, spawnX: -378, spawnZ: -10, color: '#FB7185', desc: 'Sweeping Arabian Gulf causeway, luxury villa fronds & coral-pink Atlantis Royal Arch resort!' },
    { id: 'dxb_marina', name: 'Dubai Marina, JBR Beach & Ain Wheel', area: 'Dubai Marina · JBR Beachfront', x: -165, z: 210, spawnX: -105, spawnZ: 210, color: '#F472B6', desc: 'Golden sand beach, giant Ain Dubai Wheel & Marina Pier with Superyacht, Jet Ski & Speedboat!' },
    { id: 'dxb_zyrac', name: 'ZYRAC Global · Dubai Hub', area: 'ZYRAC Global · Sheikh Zayed Rd', x: -34, z: 48, spawnX: -12, spawnZ: 48, color: '#E85D04', desc: 'ZYRAC Software Engineering Studio international showcase on SZR (zyrac.in · @zyrac__)' },
    { id: 'dxb_hospital', name: 'Dubai Healthcare Blvd Hospital (ER 998)', area: 'Dubai Healthcare Blvd · ER 998', x: 186, z: -80, spawnX: 186, spawnZ: -69, color: '#22C55E', desc: 'Walkable 24×7 Dubai emergency hospital — Dr. Nadia, Paramedic Tariq, 2 live ICU beds, comic chat & rescuing 998 Ambulance!' },
    { id: 'dxb_souk', name: 'Deira Gold Souk & Karak Chai', area: 'Deira Gold Souk · Old Dubai', x: 256, z: -40, spawnX: 234, spawnZ: -40, color: '#FACC15', desc: '24K gold arcades & hot Karak Chai / Shawarma (AED 5 / ₹125 to restore HP & Armor)!' },
    { id: 'dxb_airport', name: 'DXB Terminal 3 (Fly to Kalupur)', area: 'DXB Airport · Terminal 3', x: 265, z: -235, spawnX: 245, spawnZ: -235, color: '#4ADE80', desc: 'International arrivals, KTR Rixa Air-Cargo Bay & Free Return Flight to Kalupur [T]!' },
    { id: 'dxb_metro', name: 'Dubai Metro (Red Line Elevated)', area: 'Burj Khalifa / SZR Metro Viaduct', x: -12, z: 0, spawnX: -4, spawnZ: 0, color: '#EF4444', desc: 'Walk up the glowing ramp onto the elevated Red Line viaduct to drive the 3-Car Dubai Metro!' },
    { id: 'dxb_zipline', name: 'XLine Dubai Marina Zipline', area: 'Dubai Marina · XLine Zipline Tower', x: -92, z: 160, spawnX: -92, spawnZ: 152, color: '#E85D04', desc: 'Fly 165m down the steel cable over Dubai Marina water & yachts at 78 km/h (+₹350) [T]!' },
    { id: 'dxb_camp', name: 'Al Qudra Bedouin Desert Safari Camp', area: 'Al Qudra · Bedouin Majlis Camp', x: 415, z: 215, spawnX: 415, spawnZ: 228, color: '#FACC15', desc: 'Drink Arabic Qahwa (+60 HP/+50 Armor) & launch the 6-Ring Desert Dune Rally (+₹650) [T]!' },
    { id: 'dxb_dunes', name: 'Al Qudra Arabian Desert Dunes', area: 'Al Qudra Desert Safari Dunes', x: 430, z: 180, spawnX: 390, spawnZ: 255, color: '#F97316', desc: 'Vast golden rolling desert dunes along Al Qudra Highway — push supercars & buggies off-road!' }
  ];

  K.DUBAI_SPAWN_POINTS = {
    'DXB Terminal 3': { x: 245, z: -235 },
    'Burj Khalifa': { x: 54, z: 4 },
    'Burj-View Penthouse': { x: 46, z: 88 },
    'Dubai Mall': { x: 135, z: 18 },
    'Burj Al Arab': { x: -252, z: -185 },
    'Dubai Frame': { x: 125, z: -318 },
    'Museum of the Future': { x: -14, z: -128 },
    'Palm Jumeirah': { x: -378, z: -10 },
    'Dubai Marina': { x: -105, z: 210 },
    'Deira Gold Souk': { x: 234, z: -40 },
    'Dubai Hospital': { x: 186, z: -69 },
    'Marina Zipline': { x: -92, z: 152 },
    'Al Qudra Safari Camp': { x: 415, z: 228 }
  };
})(window.KALUPUR);
