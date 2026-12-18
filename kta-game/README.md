# Kalupur Theft Rixa (v29) · Compact Non-Blocking HUD Notifications Edition · By ZYRAC (@zyrac__)

> **LEGAL & ENTERTAINMENT DISCLAIMER (FOR PLAY & ENTERTAINMENT ONLY)**
> **Kalupur Theft Rixa** is a purely fictional indie 3D browser sandbox created by **ZYRAC (`zyrac.in` / `@zyrac__`)** strictly for fun, creative play, and entertainment purposes only.

## What's New in Kalupur Theft Rixa v29
1. **Compact Single-Line Area Change Pill (`#area-banner`):**
   - Replaced the tall multi-line district text overlay with a slim, single-line pill (`~24px` tall) featuring a glowing ZYRAC orange location dot, ellipsis truncation, `pointer-events: none`, and a crisp `1.9s` auto-fade.
2. **Ultra-Compact Deduplicating Toast Stack (`#toast-area` & `js/ui.js`):**
   - Replaced bulky 350px Bootstrap `.toast` cards with razor-slim `.ktr-toast` pills (`border-left: 3px solid #E85D04`, 2-line clamp, tap-to-dismiss, `2.4s` mobile / `2.8s` desktop auto-fade).
   - Enforces a strict cap (**1 active toast on mobile**, **2 on desktop**) with automatic message deduplication so alerts never pile down the center of the gameplay viewport.
   - Coordinates vertically with `#area-banner` (`body.area-banner-open`) and 360° Street View (`body.streetview-active`) across desktop, mobile portrait, and mobile landscape layouts so nothing collides or blocks your view of the road.

## What's New in Kalupur Theft Rixa v28 (Final 12 Edge-Case Glitches Fixed)
1. **Cross-City & Transition Polish (`js/map.js`, `js/dubai.js`, `js/anime.js`, `js/missions.js`, `js/main.js`):**
   - `K.Map.isRedLightAhead()` returns `false` in Dubai so Sheikh Zayed Road traffic never stops for invisible Ahmedabad traffic signals.
   - Flying to Dubai instantly resets `K.Flood.waterLevel = 0`, hides the flood mesh, and stops wave audio (zero 5-second floating car bleed).
   - Added `K.Anime.resetAllEffects()` and `clearHollowPurple()`, automatically invoked on flight so Gojo's Domain Expansion, Hollow Purple, Kamehameha, and Naruto clones never leak across cities.
   - Mission timers pause automatically during flights, modals, and busted/wasted screens, and checkpoints only evaluate in the mission's target city.
   - Blocked keyboard hotkeys in `isInputBlocked()` during active flight transitions.
2. **Vehicle, Patrol & Memory Cleanliness (`js/characters.js`, `js/police.js`, `js/zyrac.js`):**
   - Ant-Man Giant/Tiny scaling automatically resets to `1.0×` when boarding any vehicle (eliminating roof clipping).
   - `enforceSpawnedVehicleCap()` now uses `K.Perf.disposeObject()` so evicting a 6th spawned vehicle never disposes shared textures/materials.
   - Getting busted inside a stolen KTR Patrol cruiser exits the vehicle *before* `clearWanted()`, preventing orphaned ghost cruisers.
   - Hijacked NPC drivers, ejected patrol cops, and departing ZYRAC walk-in clients now dispose VRAM cleanly via `K.Perf.disposeObject()`.
3. **Audio, Drone & UI Hygiene (`js/audio.js`, `js/combat.js`, `js/ui.js`, `index.html`):**
   - Amdavad Street Radio skips oscillator creation whenever muted, paused, or backgrounded (saving mobile battery).
   - Mini-Drone launch blocks underground Metro tunnels and ZYRAC Studio interiors so the camera never clips inside ceilings, with city-aware launch toasts.
   - Cleared `activeGig` on city flights, gated gig completion to Ahmedabad, and fixed the initial `#phone-missions-progress` badge (`0 / 10`).

## What's New in Kalupur Theft Rixa v27 (All 14 Deep-Audit Glitches Fixed)
1. **Zero-Leak Mobile GPU Memory Management (`js/perf.js`, `js/textures.js`, `js/anime.js`, `js/combat.js`, `js/superheroes.js`, `js/physics.js`, `js/police.js`, `js/characters.js`, `js/riverfront.js`):**
   - Added `K.Perf.disposeObject()` with `_ktrShared` caching tags so every ephemeral Three.js geometry, material, and non-cached canvas texture (Anime Kamehameha/Hollow Purple/clones/smokes, Firecrackers/sparks/debris, Superhero beams/rings/badges/speech sprites, Police cruisers/roadblocks/choppers, Cat hearts/bowls/balls, Cash drops, and Atal lanterns) frees GPU VRAM cleanly without ever touching shared caches — keeping long iPhone Safari sessions rock-solid.
2. **Complete Ahmedabad ↔ Dubai Isolation (`js/characters.js`, `js/ui.js`, `js/superheroes.js`, `js/anime.js`, `js/dubai.js`, `js/flood.js`):**
   - Hangout NPCs and Hero Squad reparent to `ahmedabadRoot` (never global `scene`), stand on true road height (`getGroundInfo()`), and hangouts clear cleanly on flight.
   - All Ahmedabad-only phone/drawer teleports (`Atal Bridge`, `Kankaria Lake`, `Boat Race`, `Profile Home`, Empire/Locals/Gigs/Unlocks GPS) switch cities cleanly via `K.World.ensureCity()`, while LED/Fountain buttons automatically trigger **Burj Khalifa LEDs** and **The Dubai Fountain** when in Dubai.
   - Superhero `applyAreaImpact()` and Gojo's Hollow Purple now affect active-city vehicles and `K.Dubai.citizens` instead of hidden Kalupur entities.
3. **Physics, Patrol, Companion, Race & Co-op Fixes (`js/aviation.js`, `js/police.js`, `js/characters.js`, `js/multiplayer.js`, `js/streetview.js`):**
   - `summonHelicopter()` blocks underground Metro & ZYRAC Studio spawns, resolves wall collisions, and syncs `heli.city`.
   - Wrecked `0%` HP KTR Patrol cruisers now smoke, stall, and can no longer bust you.
   - Cat Milo stays flush on road/bridge elevation while fetching the ball, and `callToPlayer()` cleans up any ball/bowl across flights.
   - `K.Player.teleport()` cleanly exits skydiving and superhero flight states.
   - 2-Player Co-op now syncs `city` in every packet, hides remote meshes across mismatched cities, and flies you to your friend's city on **Teleport to Friend**.
   - Active Kankaria Go-Kart races, Flood Boat races, and Street View autopilot/panorama indices reset cleanly on flight or busted.

## What's New in Kalupur Theft Rixa v26
1. **True `3.6 km/h` Speedometer & Physics Math (`js/ui.js`, `js/characters.js`):**
   - Replaced the legacy `× 2.4` factor with true physical `1 m/s = 3.6 km/h` across the speedometer, speedometer nitro progress bar, multiplayer passenger readout, and high-speed Near-Miss stunt badges (Scooter `~83 km/h`, KTR Turbo Rixa `~104–133 km/h`, ZYRAC Edition GT `~166–212 km/h`).
2. **Vehicle Engine Health, Progressive Smoke & Full Repairs (`js/physics.js`, `js/characters.js`, `js/ui.js`, `js/cheats.js`, `js/zyrac.js`, `index.html`, `css/style.css`):**
   - High-speed wall crashes (`>8.5 m/s`) and car collisions (`>6.5 m/s`) now deal realistic mass-weighted chassis damage via `K.Physics.damageVehicle()` (respecting `BAGUVIX` / `ZYRACFREE` God Mode and heavier vehicle armor on AMTS Bus, Luxury SUV & Patrol Cruisers).
   - **Progressive Smoke & Limp Mode:** Light grey smoke below `65%` HP, thick dark smoke + orange sparks + `72%` power below `35%`, and engine stall (`0%` HP) with fiery black smoke and `16%` limp crawl so you never get permanently stranded. Smoke rises accurately from the rear engine hatch on Rixas and front hood on cars, using pooled particles for zero extra phone heat.
   - **Live Engine HUD & Full Repair:** Added a color-shifting `ENG` health bar + `SMOKING / CRITICAL / STALLED` badge inside `#speedometer-card`. Repair anywhere via **Imtiaz's Garage** (FREE), **AmdavadOS Phone** (`₹60`), or cheats (`HESOYAM` / `ZYRACFREE`).
3. **Hybrid A* Road + Off-Road Patrol Pursuit (`js/police.js`):**
   - KTR Patrol cruisers now leave asphalt curbs to chase wanted players across Kankaria park grass, Sabarmati promenades, plazas, and Dubai sand whenever the target is off-road within `58m` on dry ground.
   - Equipped with dual-whisker obstacle & water-edge avoidance, stuck-recovery reverse-and-turn maneuvers, realistic `74%` off-road chase speed, rear tire dust plumes, and smooth re-entry onto A* road routing once you return to the streets.

## What's New in Kalupur Theft Rixa v25 (All 6 Real Code Glitches Fixed)
1. **City-Isolated Combat Destructibles (`js/combat.js`):** Parented Ahmedabad roadside stalls and glass storefronts under `ahmedabadRoot`, tagged them with `city: 'ahmedabad'`, and gated `checkSmashRadius()` by active city so Dubai never inherits phantom Ahmedabad stalls or out-of-thin-air cash drops.
2. **City-Gated Imtiaz's Garage Auto-Repair (`js/characters.js`):** Restricted Imtiaz's free flat-tire patch zone `(-206, 58)` strictly to Ahmedabad (`activeCity === 'ahmedabad'`) so it never fires over Dubai's ocean/Palm coordinates.
3. **Zero Cross-City Buoyancy Bleed (`js/flood.js`):** Filtered both dry-river and monsoon-flood `K.Player.vehicles` buoyancy loops by `(v.city || 'ahmedabad') !== activeCity` so parked Ahmedabad rides never get tested against Dubai's Gulf wave height.
4. **Directional, Zero-Dip Stunt Ramps (`js/map.js`, `js/characters.js`):** Stored uphill unit vectors `(dirX, dirZ)` on every ramp, required forward motion (`fwdVel > 6.5`) aligned with the ramp (`dot >= 0.45`), launched cleanly above the `0.125m` road surface (eliminating the 1-frame asphalt dip), and added a `0.55s` launch cooldown.
5. **Height-Aware & Ledge-Safe Vehicle / Helicopter Exits (`js/physics.js`, `js/characters.js`):** Upgraded `K.Physics.isSpotClear(x, z, r, y)` to honor `maxY` elevation and underground bounds, and added 4-direction ground-continuity checks when stepping out of cars or a landed helicopter so you never clip into walls or drop off narrow rooftops.
6. **Instant Tactile Preloader Switch Audio (`js/preloader.js`):** Unlocked Web Audio on the very first direct tap of `WIPER`, windshield glass, or `COOL / HD / ULTRA` rockers (while keeping the automatic welcome wiper sweep silent).

## What's New in Kalupur Theft Rixa v24
1. **Bespoke KTR-01 Rixa Cockpit & Digital Auto Fare Meter Preloader (`index.html`, `css/style.css`, `js/preloader.js`):**
   - **Live 1st-Person Perspective Windshield:** Look straight down Kalupur Road toward Kalupur Clock Tower, Atal Bridge, and Burj Khalifa through a matte rubber windshield gasket with pointer parallax, real **pendulum-physics rearview mirror & hanging ZYRAC charm**, and an **interactive Bajaj RE windshield wiper** that wipes mist droplets off the glass on tap.
   - **Authentic Digital Auto-Rickshaw Fare Meter:** Custom SVG **7-segment LED numeric display** (`000` → `100`), **20 discrete hardware LED bar segments**, and a **physical mechanical `FOR HIRE` metal flag** that drops 90° down to `HIRED` the moment the world finishes loading.
   - **Machined Industrial Dashboard Deck:** Styled in official ZYRAC **Matte Black (`#111113`), Vivid Orange (`#E85D04`), and Crisp White (`#FFFFFF`)** with corner screw rivets, a **3-way Thermal Mode Rocker Switch Bank (`COOL` · `HD` · `ULTRA`)** with pinhole LEDs, working **`WIPER`** and **`HORN`** dashboard keys (flashes headlights + honks real rixa horn + swings the mirror charm!), and a **Push-to-Start Engine Ignition Switch** that splits the windshield UP and dashboard DOWN directly into the 3D street.

## What's New in Kalupur Theft Rixa v23
1. **Official ZYRAC Logo & Brand Color System Across Every Promotion (`assets/zyrac-logo.png`, `js/textures.js`, `js/zyrac.js`, `js/aviation.js`, `js/dubai.js`, `js/vehicles.js`, `index.html`, `css/style.css`):**
   - Embedded the official ZYRAC 3-band geometric Z logo (`assets/zyrac-logo.png`) as browser favicon, preloader badge, desktop brand pill, AmdavadOS phone header/card, mobile menu showcase button, flight boarding header, and ZYRAC Showcase Modal.
   - Built an exact vector canvas renderer (`K.Textures.drawZyracLogo` + `K.Textures.createZyracBrandedBoard`) matching the official **Jet Black (`#111113`) + Vivid ZYRAC Orange (`#E85D04`) + Crisp White (`#FFFFFF`)** palette across every 3D billboard, ZYRAC HQ Tower & interior, rooftop helipad & rotating logo cube, ZYRAC Air-1 Chopper, ZYRAC Edition GT hood & doors (Signature Black & Orange default livery!), digital kiosks, street banners, sky blimp, river yacht, delivery drones, AMTS bus ads, Rixa rear boards, Dubai Hub Tower, Burj Khalifa ZYRAC LED show, and Dubai Metro ads.
2. **All 8 Cross-City & Runtime Bugs Fixed:**
   - Dubai WASTED respawn discharges at Burj Khalifa Medical Plaza instead of Ahmedabad Civil Hospital coordinates.
   - `summonZyracCar()` (`ZYRACFREE` / menu) reparents ZYRAC Edition GT cleanly into the active city root (`dubaiRoot` or `ahmedabadRoot`).
   - Dubai Haboob Sandstorms keep `Weather.isWet()` off (no desert wipers), spray golden sand tire plumes (`0xE2B87A`), and reset `#lightning-flash` cleanly.
   - All cross-city teleports (`ZYRAC HQ`, `Kankaria Lake`, `Blue Metro / Dubai Metro`, `Rooftop Helipad`, `Missions`) safely switch realms via `K.World.ensureCity()` and instant `onArrive` callbacks (works even when tapping **Skip Flight**).
   - Fixed Dubai Super Yacht spawning, Dubai on-foot citizen combat, Dubai vehicle spawn boundaries, and Ahmedabad reward-car pinning.
3. **Top-Rated Driving Feel + Built-In Self-Test Suite (`js/diagnostics.js`):**
   - Added live **Stunt, Drift & Near-Miss Combo Engine** (`CLEAN DRIFT`, `BIG AIR STUNT`, `NEAR MISS`) with cash rewards, animated `#stunt-combo-pill`, chimes, and mobile haptic taps.
   - Added **Dynamic Speed-Sensitive FOV** (`58° → 69°`) and live glowing speedometer progress bar (`#speedo-bar-fill`).
   - Type cheat `TESTALL` (or run `KALUPUR.Diagnostics.runAll()` in browser console) to run live automated verification across all 34 namespaces, ZYRAC branding, physics, roads, and UI.

## What's New in Kalupur Theft Rixa v22
1. **Fixed Mobile "More Tools" Menu Stacking & HUD Layout (`index.html`, `css/style.css`, `js/ui.js`):**
   - Moved `#mobile-more-menu` out of `#hud-top-right` to top-level (`z-index: 64`, above `#mobile-sheet-backdrop` at `z-index: 54`) so the Quick Menu opens crystal-clear, unblurred, and 100% clickable on iPhone & Android.
   - Fixed `#wanted-pill` right-edge clipping on portrait phones (`Free [0]` stays fully visible) and arranged the 6 driving utility pills into a compact 2×3 grid cleanly above the pedals.
2. **Crisp High-Resolution Visuals + Zero-Heat Phone Engine (`js/perf.js`, `js/main.js`, `js/textures.js`):**
   - Upgraded `Smooth Cool` mode to sharp Retina HD (`maxDpr: 1.75`, min `1.35` on HiDPI phones, `antialias: true`, `PCFSoftShadowMap`, `1024px` shadows on a tight `±34m` frustum, `4x` mobile texture anisotropy).
   - Eliminates phone heating via steady `30 FPS` pacing, `shadowInterval: 3` (10 shadow draws/sec instead of 60), `12 FPS` idle thermal nap (`>3.5s`), `8 FPS` cool-down while menus/modals are open, `preserveDrawingBuffer: false`, and removing GPU-heavy `backdrop-filter` blur on mobile overlays.
3. **Accurate Ground-Level & 3-Wheeler Physics (`js/riverfront.js`, `js/dubai.js`, `js/vehicles.js`, `js/characters.js`, `js/police.js`):**
   - Added road & sidewalk surface height detection (`y = 0.125m`) so tires, pedestrians, and parked rides sit flush on asphalt instead of sinking.
   - Fixed Rixa rear wheel-well clearance (trimmed side sills & raised rear quarter panels so both rear tires spin cleanly under the arch flares) and added a grounded chassis contact shadow.
   - Corrected true wheel rolling speed (`fwdVel * dt / wheelRadius`), clamped vertical suspension travel (`[-0.02, 0.18]`), and fixed patrol cruiser ground clamping.
4. **Full-Bleed Game Splash Preloader (`index.html`, `css/style.css`, `js/preloader.js`):**
   - Replaced the tech/CAD layout with a full-screen animated sunset skyline (Kalupur Tower, glowing Atal Bridge, Burj Khalifa, and cruising KTR Rixa), bold game title, thermal quality selector, and zero-overlap mobile dock.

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
