# Kalupur Theft Rixa (v21) · Kalupur ↔ Dubai Edition · By ZYRAC (@zyrac__)

> **LEGAL & ENTERTAINMENT DISCLAIMER (FOR PLAY & ENTERTAINMENT ONLY)**
> **Kalupur Theft Rixa** is a purely fictional indie 3D browser sandbox created by **ZYRAC (`zyrac.in` / `@zyrac__`)** strictly for fun, creative play, and entertainment purposes only.
> - **KTR Rixa Patrol** and **KTR Dubai Super-Patrol** are 100% fictional in-game patrol units designed for arcade chase gameplay and do **not** represent Gujarat Police, Dubai Police, or any real-world law-enforcement or government authority.
> - All landmarks, characters, dialogues, chases, and stunts are creative fiction — please follow all real-world traffic laws and drive safely.

## What's New in Kalupur Theft Rixa v21 — Kalupur ↔ Dubai + Anti-Heat Mobile Engine
1. **Direct Flight from Kalupur (AMD) to Dubai (DXB) (`js/dubai.js` + `js/ui.js`):**
   - Fly between Ahmedabad and Dubai via the **SVPI Airport Express Gate** (NE Kalupur), **Top Toolbar (`Fly Dubai`)**, **Mobile Menu**, or **AmdavadOS → Travel** tab.
   - **Air-Cargo Your KTR Turbo Rixa #01:** Toggle Air-Cargo to ship your iconic Kalupur Rixa right into DXB Terminal 3 and drift it down Sheikh Zayed Road past Burj Khalifa.
   - **Dual Currency:** Automatically displays `AED` alongside `₹` (`1 AED = ₹25`) while exploring Dubai.
2. **Authentic Dubai Peninsula, Landmarks & Accurate Physics (`js/dubai.js`, `js/roadgraph.js`, `js/physics.js`):**
   - **Burj Khalifa & 142m Sky-Deck:** Tiered Y-shaped tower with 4 live LED light shows (`UAE Heritage`, `Tiranga Tribute`, `24K Gold`, `ZYRAC Global` via `I`), **The Dubai Fountain** musical water-jet show, and the **At The Top Lift (`T`)** for Uttarayan Kite Parachute base-jumping.
   - **Right-Hand Drive (RHD) Traffic Flip:** Automatically flips lane offsets inside `K.RoadGraph` from Indian LHD in Kalupur to authentic UAE RHD in Dubai across 10 autonomous Dubai vehicles.
   - **Iconic Dubai Destinations:** 6-lane **Sheikh Zayed Road (E11)**, **Museum of the Future**, **ZYRAC Global Dubai Hub**, **Elevated Dubai Metro Red Line Viaduct (`y = 7.5m`)** with drivable 3-car Metro train, **Palm Jumeirah** & drive-through **Crescent Arch Resort**, **Dubai Marina + JBR Beach + rotating Ain Wheel** with drivable Superyacht/Jet Ski/Speedboat, **Deira Gold Souk & Karak Chai (`AED 5 / ₹125`)**, **DXB Terminal 3**, and rolling **Arabian Desert Rim Dunes**.
   - **4 New Dubai Vehicles & Surface Physics:** `Dubai Taxi`, `Luxury SUV`, `Desert Buggy` (sand-traction bonus on JBR Beach & Desert Dunes), and fictional `KTR Dubai Super-Patrol` cruisers, plus **Haboob Sandstorm** weather (`U`), calibrated Dubai WGS84 GPS in Street View (`G`), 3 Dubai Story Missions, and 2 Dubai passive-income Empire businesses.
3. **Long-Play Anti-Heat Mobile Thermal Engine (`js/perf.js`, `js/main.js`):**
   - **Dual-Realm Isolation & Lazy Compilation:** Dubai is built on-demand on first flight (zero startup lag), and only the active city renders or runs physics/AI (`0` draw calls for the inactive city).
   - **Manual Shadow-Pass Throttling:** Renders shadows every 2nd frame while moving in `Cool` mode and skips shadow passes completely when idle or browsing modals.
   - **Idle Thermal Nap & Adaptive Auto-Governor:** Drops frame rate to `18 FPS` when stationary (`> 4.2s`) on mobile and `12 FPS` in modals, automatically trims DPR / pauses shadows (`ECO ❄`) if sustained frame drops occur so phones stay cool during long sessions.

## What's New in Kalupur Theft Rixa v20 — Realistic Ahmedabad Rixa Overhaul
1. **Anatomically Faithful 3D Bajaj RE-Style Rixa (`js/vehicles.js`):**
   - Rebuilt both the hero **`KTR Turbo Rixa #01`** and every roaming **Ahmedabad CNG Auto-Rickshaw** from the ground up with a sculpted tapered front nose shield, recessed air vents, chrome front/rear bumpers, arched domed canopy roof with rear vinyl peep-window, curved rear wheel-arch flares, mudflaps, open-sided passenger entry with tubular chrome safety rails, ribbed rear engine cooling louvers, and authentic green diamond `CNG` + `GJ-01` plates.
2. **Interactive Cockpit Interior (3rd-Person & Street View):**
   - Added a **live-turning T-handlebar steering assembly** linked to the steerable front fork & curved mudguard, **glowing digital fare meter (`₹25.00`)**, dashboard speedometer pod, side-view wing mirrors, **rain-activated windshield wiper** (sweeps automatically in Monsoon/Storm), **inertia-driven hanging cockpit charm**, quilted driver saddle, and tufted rear passenger bench with proper seated ergonomics (hands on bars, heads cleanly under the arched canopy).
3. **True 3-Wheeler Delta-Triangle Physics (`js/characters.js`):**
   - Implemented genuine 3-wheel ground-height sampling (1 front fork wheel + 2 rear axle wheels) for bridge/ramp pitch and roll, razor-sharp bazaar U-turn agility, realistic 3-wheeler cornering roll, subtle engine idle vibration thrum, and cyan turbo exhaust puffs on Nitro boost for `KTR Turbo Rixa #01`.

## Previous Updates (v19)
1. **Privacy Cleanup:** Removed personal phone number from all UI tickers, modals, and 3D city billboards (replaced with `zyrac.in` & `@zyrac__`).
2. **Hero Starter `KTR Turbo Rixa #01`:** Parked right beside your Kalupur Tower spawn with bespoke obsidian-emerald-gold styling, spoiler, twin turbo exhausts, tuned 3-wheeler physics, and available in the Instant Spawner.
3. **Capped Vehicle Spawner (Max 5):** Automatically cleans up and disposes the oldest spawned ride beyond 5 active spawns, preventing mobile draw-call lag and overheating, plus blocks spawning road cars underground or inside ZYRAC Studio.
4. **Master Audio Mute Toggle:** One-tap `Sound / Muted` toggle in the top toolbar & Mobile Quick Menu backed by a master WebAudio `GainNode` (silences engine RPM, sirens, rain, waves, footsteps, and radio instantly and persists across reloads).
5. **Safe 2-Tap Reset Progress:** Built directly into **AmdavadOS → Gear** so players can restart cleanly without clearing browser data.
6. **Accurate 3D Physics Fixes:** Added vertical height (`y`) & shelter checks to KTR Patrol busts, spike strips, helicopter spotlights, and speed breakers so elevated bridges, helicopters, and the underground Blue Line Metro behave accurately.

## Previous Updates (v18)
1. **Official Brand Identity — `Kalupur Theft Rixa` (KTR):**
   - Fully rebranded across the browser title, ZYRAC Architectural Blueprint Preloader, AmdavadOS smartphone, cheat engine (`KTR Cheat Engine`), WebRTC co-op room codes, snapshot exports, and local save storage (automatically migrates any previous v17 save).
2. **Fictional Chase Force — `KTR Rixa Patrol`:**
   - Replaced all real-world police references with **KTR Rixa Patrol (Unit 99 · Fictional)** across 3D cruiser liveries, roadblock barricades, helicopter air patrol (`KTR Air Patrol`), missions, HUD badges (`No Patrol` / `Free Patrol`), and cheat codes (`AEZAKMI`, `NOPATROL`, `FREEPATROL`, `KTRFREE`).
3. **Always-Visible Entertainment Disclaimer:**
   - Added a clear **For Play & Entertainment Only** disclaimer banner right on the Preloader, plus an interactive **Entertainment & Legal Notice Modal** accessible from the Preloader, Mobile Quick Menu, AmdavadOS Phone, and ZYRAC Studio Showcase.
4. **Includes All v17 Road & Smart AI Features:**
   - AAA multi-tier asphalt roads, raised AMC kerbstones, Kalupur Tower Roundabout, seamless intersection aprons, 65-node connected `K.RoadGraph`, road-locked autonomous traffic, road-locked A* `KTR Rixa Patrol` pursuit, and full off-road freedom for the player.
