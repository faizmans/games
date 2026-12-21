# Kalupur Theft Rixa · Collector's Edition Comic-Book Preloader & Ultra-Smooth Engine · By ZYRAC (@zyrac__)

> **LEGAL & ENTERTAINMENT DISCLAIMER (FOR PLAY & ENTERTAINMENT ONLY)**
> **Kalupur Theft Rixa** is a purely fictional indie 3D browser sandbox created by **ZYRAC (`zyrac.in` / `@zyrac__`)** strictly for fun, creative play, and entertainment purposes only.

## What's New in Kalupur Theft Rixa v44
1. **Enhanced Collector's Edition GTA / Graphic-Novel Comic Preloader (`index.html`, `css/style.css`, `js/preloader.js`):**
   - **Newsprint Cream Comic Page Frame & Classic Corner Issue Box:** Authentic collector's issue corner box (`ZYRAC` · official logo · `#44 · GJ-01`), bold `Bangers` extruded title wordmark (`KALUPUR THEFT RIXA`), and tilted `@zyrac__` creator stamp.
   - **Accurate 3-Panel Vector Comic Artwork:**
     - **Panel 1 (Ahmedabad Hero):** Accurate 3/4 perspective **Bajaj RE-style KTR Turbo Rixa #01** (single central front wheel, curved mudguard, panoramic windshield with wiper, round headlamp beam, `GJ-01` plate, drift smoke) drifting past an accurate domed **Kalupur Tower (Panchpatti)** clock tower, pol balconies, and flying Uttarayan kites, accented with a 14-point jagged **`SKRRRT!`** SVG starburst.
     - **Panel 2 (Mega-Dubai):** Accurate stepped Y-wing **Burj Khalifa**, tilted stainless **Museum of the Future**, **Burj Al Arab** sail silhouette, 64-drone dots, fireworks, and a detailed **2026 Red Bull RB22 #3 F1 Car** with carbon Halo and Pirelli red-ring slicks.
     - **Panel 3 (Boss Briefing):** Cel-shaded GTA box-art portrait of **Faiz** in tailored obsidian jacket & sunset aviator shades paired with a tailed comic speech bubble.
   - **Interactive Polish:** Layered desktop pointer parallax, jagged SVG starburst tap pops (`SKRRRT! / VROOM! / TURBO! / DRS OPEN! / MARHABA! / KAI PO CHE!`), animated racing-stripe progress bar, `SMOOTH / HD / ULTRA` comic switches, and `?v=44` cache-busting across all 38 assets.

## What's New in Kalupur Theft Rixa v43
1. **Fixed Critical Dubai Build Crash & Stale Browser Cache (`js/dubai.js`, `js/ui.js`, `index.html`):**
   - **Fixed `TypeError: THREE.CapsuleGeometry is not a constructor`** inside `Dubai.buildMuseumOfTheFutureAndSkyline()` (Three.js r128 lacks `CapsuleGeometry`, and `new THREE.CapsuleGeometry ? ...` threw halfway through `Dubai.build()`, halting Burj Al Arab, Dubai Frame, Atlantis, all 6 luxury supercars, Emirati crowds, 64-Drone Show, eVTOL Sky-Taxi, and Burj-View Penthouse!). Replaced with an r128-safe sculpted capsule + dome caps and wrapped every Dubai build step cleanly.
   - Updated the Dubai circular minimap to render the full Mega-Dubai peninsula (Burj Al Arab Island, Zabeel Park / Dubai Frame, Atlantis Crescent, Al Qudra Dunes) and added `?v=43` cache-busting to CSS and all 37 JS scripts so phones load the fresh build immediately.
2. **All 6 Zero-Removal Smoothness Optimizations (Zero Objects or Functions Removed!):**
   - **Static Geometry Merging (`K.Perf.mergeStaticGroup` in `js/perf.js`, `js/map.js`):** Batched road sidewalks, AMC kerbstones, and the 3.11 km border railway loop into merged draw calls per material — eliminating per-segment texture cloning.
   - **Static Matrix Freezing (`K.Perf.freezeStaticMatrices` in `js/perf.js`, `js/main.js`, `js/dubai.js`):** Froze stationary architecture matrices (`matrixAutoUpdate = false`) across both Ahmedabad and Dubai while keeping every moving vehicle, citizen, train, drone, and turntable dynamic.
   - **Human Rig Material Pooling (`js/characters.js`):** Pooled all 12 per-person human rig materials via `K.Perf.getMat()`, collapsing ~2,800 duplicate material instances down to ~35 shared materials.
   - **Mobile Matte PBR → Fast Lambert + Smart IBL (`K.Perf.optimizeMaterialsForMobile` in `js/perf.js`):** Automatically swaps matte non-metallic materials (`roughness >= 0.70`, `metalness <= 0.18`) to fast `MeshLambertMaterial` on mobile while preserving glossy PBR on supercars, F1, glass towers, Burj Khalifa, and water.
   - **Two-Stage Human Detail LOD (`js/characters.js`, `js/crowds.js`, `js/superheroes.js`, `js/dubai.js`):** Hides 16 microscopic facial/accessory sub-meshes past `22m` (`setDetailLOD(dSq < 484)`), cutting mid-range pedestrian draw calls from **29 → 13** while preserving full blinking eyes up close.
   - **`32m × 32m` Spatial Hash Grid (`js/physics.js`) + Offscreen Cached Minimap (`js/ui.js`):** Upgraded `resolveCircleWorld()` and `isSpotClear()` to `O(1)` cell lookups and baked static minimap layers onto offscreen canvases for 1-blit radar rendering.

## What's New in Kalupur Theft Rixa v42
1. **Zero-Removal Smoothness & Anti-Lag Overhaul (100% of Functions & Objects Preserved!) (`js/physics.js`, `js/perf.js`, `js/main.js`, `js/characters.js`, `js/superheroes.js`, `js/traffic.js`, `js/dubai.js`):**
   - **Zero-Allocation Broad-Phase Physics (`js/physics.js`):** Replaced per-frame `.map()` vehicle-circle allocations with pooled in-place `v._wc` buffers, added fast AABB distance rejection before vehicle-vs-vehicle and vehicle-vs-human collision tests (~98% fewer distant math checks), and skipped wall substeps for stationary parked cars (~85% less idle CPU work).
   - **Zero-Allocation `animate()` Loop & Cached Modals (`js/main.js`, `js/perf.js`):** Eliminated per-frame `.concat()` arrays, `new THREE.Vector3()` camera allocations, and `document.querySelectorAll('.modal.show')` DOM polling to kill mobile GC micro-stutters.
   - **~70% Fewer GPU Shadow Draw Calls (`js/perf.js`, `js/main.js`, `js/dubai.js`):** Added `K.Perf.optimizeSceneShadows()` to prune shadow-casting only on sub-0.55m micro-meshes (human limbs, hands, shoes, tiny props) while keeping full building/vehicle shadows, disabled expensive mobile 4x MSAA + 9-tap soft shadow overhead, and tuned `SMOOTH COOL` mode (`45 FPS` cap, `1.25x` max DPR, `512px` tight shadow frustum).
   - **Smart Distance Visibility Culling (`js/characters.js`, `js/superheroes.js`, `js/traffic.js`):** Hides distant named NPCs, ambient pedestrians, world heroes, traffic meshes, and parked cars beyond `lodDist` (zero objects removed — every single entity appears seamlessly as you approach!).
2. **Bold GTA / Graphic-Novel Comic-Book Preloading Screen (`index.html`, `js/preloader.js`, `css/style.css`):**
   - Replaced the old cockpit preloader with a sharp, heavy-inked 3-panel **Graphic-Novel Comic Cover** featuring custom SVG vector comic illustrations of **KTR Turbo Rixa #01 drifting past Kalupur Tower**, **Red Bull RB22 #3 F1 & Burj Khalifa / Museum of the Future**, **Faiz / ZYRAC Studio speech-bubble tips**, Ben-Day halftones, interactive tap-anywhere **`VROOM! / SKRRRT! / TURBO!`** comic burst pops, slanted diagonal halftone progress bar, 3-way `SMOOTH / HD / ULTRA` switches, and a tactile **`PLAY NOW · ENTER CITY →`** comic button.

## What's New in Kalupur Theft Rixa v41
1. **Walkable Luxury Wardrobe & Outfits on Main Character Faiz (`js/luxury.js`, `js/characters.js`, `index.html`, `js/ui.js`):**
   - Unlock and wear 4 bespoke 3D luxury outfits directly on **Faiz** (without swapping away to a hero slot), saved automatically to `localStorage`:
     - **Emirati Kandura & Ghutra (`₹350`):** Crisp white ankle-length Kandura with collar tarboosh & gold pin, pure white Ghutra drape, and jet-black double-cord Agal.
     - **Classic Mafia Suit (`₹450`):** Tailored charcoal pinstripe double-breasted jacket, white collar, crimson silk tie, red lapel rose, and classic black Fedora with crimson hatband.
     - **Luxury Streetwear (`₹300`):** Layered obsidian bomber overcoat over crisp white linen tee, straight denim, gold chain, aviator shades, and red/white high-top sneakers.
     - **2026 F1 Race Suit `#3` (`₹500`):** Oracle Red Bull Racing navy/crimson/yellow fireproof suit (`FAIZ #3`), carbon HANS collar, and team racing cap.
   - Accessible physically at the illuminated 4-mannequin **Wardrobe Alcove** inside both residences (`[T] / ACT`) or anytime from **Phone → Gear → Wardrobe**.
2. **Buyable Burj-View Sky Penthouse (Dubai) & Kalupur Tower Rooftop Loft (Ahmedabad) (`js/luxury.js`, `js/dubai.js`, `js/riverfront.js`, `js/main.js`, `js/config.js`):**
   - **Burj-View Sky Penthouse (`46, 102`, `y = 58m`, `₹1,200`):** Panoramic glass-walled Downtown Dubai penthouse facing straight across **Burj Fountain Lake**, the **64-Drone Sky Show**, and the full **238m Burj Khalifa**, plus a landable **63.8m private rooftop helipad**!
   - **Kalupur Tower Rooftop Loft (`-48, -56`, `y = 18m`, `₹800`):** Heritage sandstone tower topped with a modern glass rooftop loft overlooking **Kalupur Tower**, plus a landable **23.4m rooftop helipad**!
   - **Inside Both Residences:**
     - **3-Car Illuminated Rotating Showroom Turntables:** Live spinning display of your 3 favorite supercars/vehicles — swap any slot live (`#showroomModal`) or tap **Drive Out** to drop straight onto the street in the driver's seat!
     - **Walkable Wardrobe Alcove** with 4 physical 3D outfit mannequins.
     - **Tactical Weapon Rack:** Instant free 100% max-ammo restock across all owned guns (and complimentary Pistol + Deagle if unarmed).
     - **Instant Cash Safe:** Withdraw your Empire Vault cash + claim a VIP Residence Safe Dividend (`+₹750` every 90s).
   - **Accurate Interior Physics & Dynamic Camera:** Glass perimeter wall containment, physical circular turntable collision avoidance, police chopper/officer shelter, indoor spawn guards, and dynamic height-aware indoor ceiling camera clamping (`[floorY + 0.65, ceilY - 0.55]`).

## What's New in Kalupur Theft Rixa v40
Fixed all 12 audited Mega-Dubai, cross-city, rendering, camera, and physics glitches:
1. **64-Drone Sky Show Never Disappears (`js/dubai-life.js`):** Set `frustumCulled = false` on the `THREE.InstancedMesh` so all 64 glowing drones remain visible from every camera angle over Burj Lake.
2. **Zero Cross-City Ghost eVTOL Leaks (`js/characters.js`, `js/aviation.js`):** Strict city filtering in `getActiveCityVehicles()` + explicit `city` tagging on ZYRAC Air-1 so Dubai Sky-Taxis never leak into Ahmedabad.
3. **Working eVTOL Rotors, Quiet Electric Flight & Leak-Free Eviction (`js/aviation.js`, `js/characters.js`):** All 6 electric rotors now spin and auto-settle after bailout in both Ahmedabad and Dubai, quiet eVTOLs skip loud chopper thump audio, and vehicle-cap eviction cleanly removes disposed Sky-Taxis from `evtolList`.
4. **Dubai Citizens & Emiratis Stay on Safe Ground (`js/dubai.js`, `js/dubai-life.js`):** Relocated overlapping Palm Causeway and Burj Fountain crowd hubs and added real `K.Physics.resolveCircleWorld()`, Gulf sea, and Burj Fountain Lake checks to Dubai pedestrian AI.
5. **Solid Burj Khalifa Central Spire Core (`js/dubai.js`):** Added stepped inner core colliders (`r = 4.4m` up to `158m`, `r = 2.8m` up to `240m`) so players walk around the glass observation ring on Levels 124, 148, and 154 instead of clipping through the center spire.
6. **Museum of the Future Indoor Camera & Spawn Guards (`js/dubai.js`, `js/main.js`, `js/characters.js`, `js/aviation.js`, `js/combat.js`, `js/police.js`):** Added `K.Dubai.isInsideMuseum()` for smooth indoor ceiling clamping, spotlight shelter, and blocking indoor vehicle/drone/heli spawns.
7. **Updated Relocated Dubai Weapon Pickups — 32 Global Pickups (`js/weapons.js`):** Re-aligned DXB Terminal 3, Deira Gold Souk, Al Qudra Safari Camp, and Atlantis Palm Arch weapon spots and added new pickups at **Burj Al Arab Island** and **Dubai Frame Plaza**.
8. **Physical Colliders on Marina Zipline Tower & Al Qudra Safari Camp (`js/dubai-life.js`):** Added static colliders on the steel zipline tower and campfire pit plus a vehicle-only barrier around the Bedouin Majlis tent.
9. **Accurate Rolls-Royce Cullinan Traffic Seating (`js/dubai.js`):** Fixed SUV seat height (`y = 0.96`) so traffic Rolls-Royce drivers sit cleanly behind the wheel.
10. **Clean Zipline Weapon/Police Guards & Wasted/Busted Reset (`js/dubai-life.js`, `js/weapons.js`, `js/police.js`, `js/combat.js`):** Blocked gunfire, reloads, pickups, and police arrests mid-zipline, hid weapon HUD while zipping, and added `K.DubaiLife.resetActivities()` for WASTED/BUSTED cleanup.
11. **Clean City Flight Teardown (`js/dubai.js`, `js/dubai-life.js`):** Closing `#burjLiftModal` and disposing mid-air firework rockets/sparks when flying back to Ahmedabad.
12. **Aligned Dubai Metro Airport Station & Clear Cross-Road Piers (`js/dubai.js`):** Extended the elevated Red Line viaduct to `z = -285..265`, aligned `DXB Airport Metro` to `z = -235`, and cleared concrete piers from all v38 cross-roads (`-235`, `-185`, `-10`, `165`).

## What's New in Kalupur Theft Rixa v39
1. **56+ Traditional Emirati Citizens Across 9 Dubai Hubs (`js/dubai-life.js`, `js/dubai.js`):**
   - Authentic 3D Emirati attire across Burj Khalifa Plaza, The Dubai Mall, Museum of the Future, Dubai Frame, Burj Al Arab, Atlantis Palm, Dubai Marina, Deira Gold Souk, and Al Qudra Desert Camp:
     - **Emirati Men** in ankle-length crisp white/cream **Kandura (Thobe)** robes with collar tarboosh, pure-white **Ghutra** or red-and-white checkered **Shemagh**, jet-black double-cord **Agal**, and 24K gold-trimmed ceremonial **Bisht** cloaks on VIPs.
     - **Emirati Women** in flowing ankle-length **Black Abayas** with metallic gold/pearl trim and matching **Shayla** headscarves.
   - Friendly ambient Emirati chatter (*"Marhaba habibi!"*, *"Try the Marina Zipline!"*, *"Catch the Sky Drone Show tonight!"*) and accurate rolling-dune footing at Al Qudra.
2. **4 New Interactive Dubai Activities (`js/dubai-life.js`, `js/config.js`, `js/ui.js`):**
   - **XLine Dubai Marina Zipline (`-92, 160`):** Press `T / ACT` to clip into the harness and soar 165m down the steel cable at `78 km/h` over Dubai Marina water & yachts (`+₹350`).
   - **Al Qudra Bedouin Desert Safari Camp & 6-Ring Dune Rally (`415, 215`):** Visit the Bedouin Majlis tent, Persian carpets, and crackling campfire to drink **Arabic Qahwa** (`+60 HP / +50 Armor`) and launch a **6-Checkpoint Desert Dune Rally (`+₹650`)**!
   - **Sheikh Zayed Road (E11) Supercar Speed-Trap Gantries (`12, -158` & `12, 118`):** Blast past overhead speed radars at `150–240+ km/h` in your Bugatti/Lambo/Ferrari/RB22 F1 to set personal speed records and earn up to **`+₹600`** per pass!
   - **Burj Al Arab 66m Cantilevered Helipad Touchdown (`+₹600`):** Land smoothly on Burj Al Arab's iconic circular rooftop helipad in ZYRAC Air-1 or the new Dubai Sky-Taxi!
3. **3 Unforgettable Showstopper Surprises (`js/dubai-life.js`, `js/characters.js`, `js/audio.js`, `index.html`):**
   - **64-Drone Synchronized 3D Sky Light Show & Burj Khalifa Fireworks:** One-draw-call `THREE.InstancedMesh` drone swarm morphing above Burj Lake between **ZYRAC Global Z Emblem**, **Arabian Golden Falcon**, **Crescent Moon & Star**, and **Grand Prix F1 Silhouette** alongside ballistic multi-color fireworks shells! Trigger anytime from **Phone → Travel** or auto-runs at Night!
   - **Flyable Dubai eVTOL 6-Rotor Electric Sky-Taxi:** Parked outside **Museum of the Future (`-10, -144`)** and **The Dubai Mall (`134, -12`)** (and spawnable in **Phone → Garage**) — board `[E]` and fly silently between Burj Khalifa Level 154, Dubai Frame's 84m bridge, and Burj Al Arab's helipad!
   - **Soaring 3D Arabian Golden Falcon:** Animated winged Golden Falcon circling above Downtown Burj Khalifa and the Al Qudra Desert Camp.

## What's New in Kalupur Theft Rixa v38
1. **Mega-Expanded Dubai Map (`1,080m × 880m`) & 1,400m Clear Skyline Visibility (`js/config.js`, `js/dubai.js`, `js/main.js`, `js/perf.js`, `js/aviation.js`, `js/superheroes.js`, `js/ui.js`):**
   - Expanded Dubai peninsula (`x ∈ [-520, 560]`, `z ∈ [-440, 440]`), extended Sheikh Zayed Road (`E11`), added **Zabeel Park & Dubai Frame Blvd**, **Jumeirah Beach & Burj Al Arab Causeway**, **Al Qudra Desert Highway**, and expanded **Palm Jumeirah & Atlantis Crescent**.
   - Enlarged sky dome to `1,350m`, raised Dubai camera far clip to `1,400m`, reduced Dubai atmospheric fog (`0.00058`), unlocked smooth upward camera tilt (`cameraPitch` down to `-0.88` with automatic ground-floor collision clamp) so you can gaze straight up to the top of Burj Khalifa from street level, and raised Dubai Helicopter (`310m`) and Hero Flight (`290m`) ceilings above the spire!
2. **Exact Realistic 238m Burj Khalifa — Go All the Way to the Top (`js/dubai.js`, `index.html`, `js/ui.js`):**
   - Rebuilt with authentic Y-shaped Hymenocallis 6-setback spiral wings, reflective silver-blue aluminum curtain wall with vertical mullions & mechanical bands, programmable LED light show, and a 40m telescopic stainless spire reaching `238m` with blinking aviation strobe.
   - Features **3 walkable real observation decks** (**Level 124/125 At The Top `128m`**, **Level 148 SKY Deck `160m`**, and **Level 154 The Lounge Summit `198m`**) with panoramic glass balustrades, telescopes, BASE-jump parachute ring, and an interactive **Burj Khalifa High-Speed Lift Modal (`#burjLiftModal`)**!
3. **Exact Realistic Museum of the Future + New Famous Real Dubai Landmarks (`js/dubai.js`, `js/config.js`):**
   - **Museum of the Future (`-42, -128`):** Terraced green mound, tilted brushed stainless-steel torus clad in 1,024-panel diagrid and illuminated **Arabic calligraphy windows**, plus a **walkable futuristic ground atrium** featuring a rotating holographic 2071 Earth, DNA vault pillar, OSS Hope Space Capsule, and interactive `[T]` 2071 tour.
   - **Burj Al Arab Jumeirah (`-295, -185`):** Private Gulf island + guardrailed causeway bridge, billowing white sail hotel with steel diagrid exoskeleton, and landable **66m cantilevered rooftop Helipad**.
   - **Dubai Frame (`125, -345`):** 92m 24K-gold filigree picture frame in Zabeel Park with a walkable **84m Glass Sky-Bridge** and working lift `[T]`.
   - **The Dubai Mall (`164, 18`) & Atlantis, The Palm (`-432, -10`):** Fashion Avenue grand facade with Supercar Valet Plaza and expanded coral-pink Atlantis Royal Arch resort.
4. **6 Brand-New Real Luxury & Sports Supercars (`js/vehicles.js`, `js/characters.js`, `js/audio.js`, `js/streetview.js`, `js/multiplayer.js`, `js/dubai.js`, `index.html`):**
   - **Porsche 911 GT3 RS** (Weissach carbon hood/roof, round oval headlights, swan-neck GT3 wing, flat-6 scream), **Lamborghini Aventador SVJ** (wedge silhouette, Y-DRLs, V12 engine louvers), **Ferrari SF90 Stradale** (Rosso Corsa, quad tail lights, yellow fender shields), **Bugatti Chiron Super Sport** (two-tone blue/carbon, horseshoe grille, chrome C-line, W16 top speed), **McLaren 720S** (Papaya Spark, eye-socket LEDs, active wing), and **Rolls-Royce Cullinan VIP** (Obsidian & Champagne Gold, chrome Pantheon grille, Spirit of Ecstasy, quiet V12 glide).
   - Parked across Dubai Mall Valet, Burj Khalifa, Burj Al Arab, Museum of the Future, Dubai Frame, and Atlantis, cruising Sheikh Zayed Rd as RHD traffic, and spawnable anytime in **Phone → Garage**!

## What's New in Kalupur Theft Rixa v37
Fixed all 10 deep-audit world-logic, cross-city, interior, water, and combat glitches:
1. **No Ghost Ahmedabad Prompts in Dubai (`js/ui.js`):** Gated `nearMinaret`, `nearManek`, `nearHosp`, and `nearAtalCenter` with `!inDxb` so Ahmedabad landmark prompts never appear over Dubai streets.
2. **Dead & Hospitalized Locals Cannot Talk or Hang Out (`js/characters.js`):** Blocked `NPCs.findNearest()`, `NPCs.say()`, and `NPCs.toggleHangout()` on dead, ambulance-loaded, or clinic-bed locals, and automatically drop killed friends from `hangoutIds`.
3. **Accurate MF Clinic Ambulance & Post-Clinic Shopper Pathing (`js/clinic.js`, `js/sameer.js`):** Ambulance skips elevated rooftop/bridge targets (`y > 2.2m`) and walled interiors (no pulling stretchers through walls), and discharged Sameer Trading shoppers walk cleanly down Kalupur street instead of clipping back through buildings.
4. **Vehicle-Only Doorway Barriers for All Walkable Interiors (`js/physics.js`, `js/clinic.js`, `js/sameer.js`, `js/zyrac.js`):** Added `K.Physics.addVehicleOnlyBox()` across the open glass doorways of MF Clinic, Sameer Trading, and ZYRAC Studio — cars, buses, F1, and rixas are physically blocked at the threshold while players, NPCs, and bullets pass freely.
5. **Wall Line-of-Sight Check on Vehicle Boarding (`js/physics.js`, `js/characters.js`):** Added `K.Physics.hasLineOfSight()` so you can no longer teleport through solid building walls or windows to board a car parked outside.
6. **Destroyed 0% HP Traffic Wrecks Stay Un-Drivable (`js/characters.js`):** `findNearestVehicle()` skips `v.isTraffic && (v.wrecked || v.hp <= 0)` wrecks.
7. **No Underwater Shooting, Reloading, or Bat Swings (`js/weapons.js`, `js/characters.js`):** Blocked gunfire, reloading, and melee swings while `Player.isSwimming` and hid held guns/crosshair/ammo pill underwater.
8. **Instant Crosshair & Gun HUD Sync on Skydive, Flight & Swimming (`js/aviation.js`, `js/superheroes.js`, `js/characters.js`):** Automatically hides weapon HUD and clears `touchInput.fire` on every state transition.
9. **Fair Foot-Officer Patrol Boundaries (`js/police.js`):** Foot patrol officers cannot whack or arrest you while swimming, flying, skydiving, or inside a helicopter/train.
10. **Clean Shopper Speech Cleanup & Accurate Gun Carry Weight (`js/sameer.js`, `js/characters.js`):** Dead shoppers immediately clear lingering speech sprites and refuse new dialogue, and heavy gun carry penalties only apply on foot (not while swimming, skydiving, or flying).

## What's New in Kalupur Theft Rixa v36
1. **Expanded 8-Firearm Tactical Arsenal & 30 World Pickups Across Ahmedabad & Dubai (`js/weapons.js`, `js/audio.js`, `js/main.js`, `js/cheats.js`):**
   - Added 3 brand-new 3D firearms (**Desert Eagle .50 AE `[4]`**, **M4A1 Tactical Carbine `[7]`**, and **M249 SAW LMG `[-]`**) alongside Pistol `[3]`, Shotgun `[5]`, MP5 SMG `[6]`, AK-47 `[8]`, and M24 Sniper `[=]` (cycle with `[` / `]` or Mobile `GUN`, unlock all 8 with `UZUMYMW` / `GUNS`).
   - Placed **30 glowing weapon pickups** across every single district: 22 across Ahmedabad (Kalupur Tower, MF Clinic Lane, Sameer Trading Alley, ZYRAC HQ & Rooftop, Darwaza, SVPI Airport, Tankshal, Mandir, Manek Chowk, Panchkuva, Sindhi Market, Ahmedabad Jn, Jhulta Minara, Chokha Market, Civil Hospital, Sabarmati East & Flower Park, Atal Bridge, Kankaria Lake & Go-Karts) + 8 across Dubai (DXB T3, Deira Gold Souk, Museum of the Future, Dubai Marina, Burj Khalifa, ZYRAC Dubai Hub, Desert Dunes, Palm Jumeirah).
2. **Physics-Accurate Ballistics & Weapon Feel (`js/weapons.js`, `js/characters.js`, `js/police.js`):**
   - Added true **Earth gravity (`-9.81 m/s²`)**, **aerodynamic drag**, **distance damage falloff**, **movement/airborne bloom**, **weapon carry weight**, **bouncing 3D brass shell casings**, **physical impulse onto street props**, and **3D vertical `cameraPitch` aiming** with pitch-aligned arm elevation — you can now shoot down the **4★ Police Helicopter** (`220 HP`, `+₹250` bounty) or snipe from rooftops and Atal Bridge accurately!
3. **All 11 Deep-Audit Glitches Fixed (`js/physics.js`, `js/clinic.js`, `js/sameer.js`, `js/police.js`, `js/traffic.js`, `js/characters.js`, `js/aviation.js`, `js/combat.js`, `js/dubai.js`, `js/main.js`, `css/style.css`):**
   - MF Clinic Ambulance no longer runs over pedestrians or permanently wrecks, and bullets now physically collide with it.
   - Killed Sameer Trading shoppers despawn cleanly out of sight instead of reviving on the shop floor; killed patrol officers stay flat (`isDead = true`) instead of standing up before despawning.
   - Blocked vehicle, helicopter, and Mini-Drone spawns (and police chopper spotlight) inside MF Clinic and Sameer Trading.
   - Destroyed `0%` HP traffic cars now smoke, stall to a stop, and respawn out of sight instead of driving forever.
   - Gun crosshair/ammo HUD hide immediately on vehicle entry, `touchInput.fire` clears cleanly on exit/wasted/busted/flight, shooting is blocked while skydiving/flying, pickups require being on foot, and Street View click-to-walk no longer fires equipped guns.
   - Fixed portrait mobile driving HUD overlap by anchoring `#speedometer-card` cleanly above the left steering pad (`body.driving-mode`), cleaned up flight teardown for modals/ambulance/reload, and added iOS Safari `webglcontextlost` / `webglcontextrestored` recovery.

## What's New in Kalupur Theft Rixa v35
1. **Real 2026 Oracle Red Bull Racing RB22 (#3 Max Verstappen · Red Bull Ford) (`js/vehicles.js`, `js/characters.js`, `js/audio.js`, `js/ui.js`):**
   - Built to real **2026 FIA F1 specifications**: glossy Red Bull Blue & exposed jacquard carbon weave livery, `#3` nose/sidepod graphics, **Red Bull Ford** branding, `770 kg` agile chassis, **18-inch Pirelli P-Zero red soft slicks**, carbon Halo + cockpit steering screen, and lateral FIA ERS safety LEDs.
   - **True Active Aerodynamics & 350 kW ERS Physics:** Front and rear wing flaps physically pivot open flat in **Straight Mode** (`ERS` / `Shift`) and snap into high-downforce **Corner Mode** when turning or braking. Includes speed-squared ($v^2$) aerodynamic downforce, carbon-ceramic brakes with kinetic **ERS battery regeneration (`0–100%`)** + flashing rear harvest LED, an **8-speed sequential F1 gearbox (`G1–G8`, `N`, `R`)** with screaming shift audio, and a compact **F1 Telemetry Strip** inside `#speedometer-card`.
2. **Playable Max Verstappen (#3) Hero Avatar (`js/superheroes.js`, `js/ui.js`, `index.html`):**
   - Meet Max Verstappen right beside his **RB22 #3** at Kalupur Tower Chowk `(-20.2, -55.2)` or select him anytime from **Phone → Heroes → F1 (1)**.
   - Custom 3D **2026 Oracle Red Bull Racing suit** (`#3` chest/back print, red side piping, yellow shoulder flashes, HANS collar) and sculpted **2026 Verstappen helmet** (white/blue/red shell, gold Lion crown, iridescent gold visor).
   - Active ability **`[Z]` (`Summon RB22 #3`)** summons his repaired, `100% ERS` RB22 right beside him, plus driving any vehicle as Max grants sharper apex grip and faster ERS regen.
3. **Apple Pro Dark UX/UI Redesign & Zero-Overlap Layout (`index.html`, `css/style.css`, `js/perf.js`, `js/ui.js`):**
   - Eliminated sloppy neon/rainbow inline styling and emoji clutter (`❄`, `🛡`, `★`, `⚡`) across the HUD and mobile drawer in favor of a disciplined **Apple Pro Dark** surface system (`#141519`, `1px` hairlines, tabular numerals, pure obsidian + white + `#E85D04` ZYRAC orange + Apple semantic status hues).
   - Locked a mathematically collision-free 3-row mobile HUD grid (Top-Left/Top-Right → Symmetrical Minimap & Speedometer → Compact Area Pill & Single Toast Stack below both) so zero buttons or notifications ever overlap.
4. **Realism & Physics Glitch Fixes (`js/main.js`, `js/clinic.js`, `js/sameer.js`, `js/weapons.js`):**
   - Added `MFClinic.ambulance` (`2,800 kg` hull) to live vehicle physics so cars and players collide solidly with the ambulance instead of passing through it.
   - Wired `SameerTrading.shoppers` into live melee, gunshot, vehicle impact, mortality, and MF Clinic ambulance rescue pools.

## What's New in Kalupur Theft Rixa v34
1. **MF Clinic — Walkable 24×7 Emergency Clinic Near Kalupur Tower (`js/clinic.js`, `js/config.js`, `js/map.js`, `js/ui.js`, `js/main.js`, `index.html`):**
   - Placed directly near **Kalupur Tower** at **`(2, -40)`** facing Kalupur Tower Roundabout with a glowing red cross, open North glass storefront, indoor ceiling camera clamp, dedicated marked **Ambulance Bay**, **2 Hospital Treatment Beds** with IV drip stands and live ECG monitors, consultation desk, and pharmacy counter.
   - **Two Interactive Female Staff Members:**
     - **Doctor:** Plus-size/heavier female build wearing a crisp white doctor coat over teal scrubs, red cross pocket badge, hair bun, and 3D stethoscope around her neck.
     - **Compounder:** Slim/thin female build wearing **all-black clothes** (jet-black kurta, trousers, and scarf) with a ponytail, carrying a stainless steel medical tray with saline vial and syringe.
   - Walk inside MF Clinic anytime and press **`T` / `ACT`** to talk to the Doctor or Compounder, receive medical checkups/first-aid, inspect live ward bed progress, or dispatch the ambulance on demand.
2. **Accurate Road-Graph Emergency Ambulance Dispatch & Live In-Clinic Treatment (`js/clinic.js`, `js/audio.js`, `js/characters.js`, `js/crowds.js`, `js/combat.js`):**
   - Whenever any citizen is injured or downed in Ahmedabad, the 3D **MF Clinic Emergency Ambulance** (with flashing red/blue lightbar, hi-lo 108 siren, rotating wheels, and hinged opening rear doors) automatically routes via **A* RoadGraph** to the patient, opens its rear doors to load them onto a stretcher, drives back to the MF Clinic bay, and transfers them onto **Bed #1 or Bed #2**.
   - Walk inside MF Clinic to watch the **Doctor** examine the patient on the bed while the **Compounder** fetches medicine from the pharmacy shelf and administers drips, tracked by a live 3D `TREATING 0% → 100%` bar above the bed. At 100%, the recovered citizen gets off the bed and walks back out through the clinic doors into Kalupur!
   - Live ambulance position is shown on both the circular minimap and full map, and Ahmedabad WASTED respawns now discharge directly at MF Clinic.

## What's New in Kalupur Theft Rixa v33
1. **Realistic Mortality Physics — Killed People Stay Down (`js/characters.js`, `js/weapons.js`, `js/physics.js`, `js/crowds.js`, `js/dubai.js`, `js/superheroes.js`):**
   - Added unified `K.NPCs.applyDamage()` with real HP (`100`) and `isDead` state across all Kalupur locals, ambient pedestrians, crowd citizens, and Dubai citizens.
   - Non-lethal light punches knock people down briefly before they recover and flee in panic. Lethal kills (gunshots, headshots, heavy bat strikes, high-speed car impacts > 13 m/s, or lethal powers) keep the body flat and lifeless on the ground (no magical stand-up resurrection!), clearing and spawning a fresh replacement pedestrian only once you leave the area (`> 28m` away after `18s`).
2. **Red Bull Racing Themed Formula 1 Car (`js/vehicles.js`, `js/characters.js`, `js/audio.js`, `js/streetview.js`, `js/multiplayer.js`, `index.html`):**
   - Built `Red Bull RB20 F1` (`buildRedBullF1Mesh()`) in matte midnight navy (`#0B132B`), crimson red (`#DC2626`), and racing yellow (`#FACC15`) with tapered needle nose, multi-element front wing, sculpted sidepods with `RB20` livery, carbon Halo cockpit safety ring, airbox + T-cam, rear DRS wing, rain-light LED, exposed carbon wishbones, and Pirelli P-Zero red-ring slick tires.
   - Engineered authentic F1 high-downforce cornering grip, flat `0.022` body roll, `~209 km/h` cruising (`~268 km/h` DRS/NITRO), screaming high-rev F1 engine synth, parked right at **Kalupur Tower Chowk `(-22.5, -56.5)`** and spawnable anytime from **AmdavadOS Phone → Garage**.
3. **More Realistic Buildings & Vehicles (`js/textures.js`, `js/map.js`, `js/vehicles.js`):**
   - Upgraded Old City facades to crisp `512×512` weathered stucco/masonry textures with recessed multi-pane windows, interior Venetian blinds, glass reflections, concrete chajja sills, dual corrugated steel shop shutters with lock plates/handles, and rooftop staircase penthouses.
   - Upgraded vehicle wheels with brake calipers, cross spokes, and hub caps, plus added grounded contact shadows and aerodynamic aero vents/diffusers across cars.
4. **Sameer Trading Co. — Walkable Wholesale Bakery & Cake Raw Materials Shop (`js/sameer.js`, `js/config.js`, `js/map.js`, `js/ui.js`, `js/main.js`, `index.html`):**
   - Placed directly beside **Attarwala Complex** at **`(-46, -86)`** with hollow walkable perimeter colliders, open South glass entrance, indoor camera ceiling clamp, and shelves stocked with **Whipping Cream cartons**, **Dark/Milk Compound Chocolate slabs**, **Cake Premix sacks**, **Gold Cake Boards & Window Cake Boxes**, **Fondant tubs**, and **Gel Food Colors & Rainbow Sprinkles** plus shopkeeper **Sameer Bhai** at the billing counter.
   - Autonomous bakery customers (*Bushra*, *Gargi*, *Rameshbhai*, *Amina Ben*, *Kaushal*, *Farhan*) physically walk in from Kalupur street, browse raw material shelves with authentic Hinglish dialogue, carry bags to the billing counter, pay Sameer Bhai (`+₹` live cash pop & shop revenue tracker), and walk back out onto the street!
   - Walk inside and press **`T` / `ACT`** to open the **Sameer Trading Wholesale Store** (`#sameerModal`), buy 8 real bakery raw materials (restoring HP/Armor), and launch a **Wholesale Bakery Supply Delivery to Manek Chowk** for profit!

## What's New in Kalupur Theft Rixa v32
1. **Complete Removal of Milo / Cat Companion (`index.html`, `js/characters.js`, `js/ui.js`, `js/audio.js`, `js/main.js`, `js/physics.js`):**
   - Removed the 3D cat mesh, companion AI, pet/feed/ball/purr/meow sounds and hotkeys (`P/F/B`), mobile `MILO`/`PET`/`FEED`/`BALL` buttons, AmdavadOS `Cat` tab, profile cat fields, and `#hud-top-left` cat row — making the top-left HUD far slimmer and cleaner.
2. **Zero-Overlap HUD & Context-Aware "Show Only Needed Buttons" Layout (`index.html`, `css/style.css`, `js/ui.js`, `js/weapons.js`):**
   - **Fixed Top-Left Badge Overflow & Minimap Collision:** Wrapped all status pills (`FPS`, `NO PATROL`, `GOD`, `HERO`, `CO-OP`) cleanly inside `#hud-status-pills` with `overflow: hidden` and positioned the circular minimap cleanly below `#hud-top-left` with clear breathing room.
   - **Context-Only On-Foot Controls:** `RIDE` appears **only** when near a boardable vehicle/train/friend's ride; `ACT` appears **only** when near an NPC/landmark trigger; `GUN` appears **only** after picking up a firearm; `RLD` appears **only** when magazine is not full; `POWER` / `FORM` / `CHUTE` / `LAND ↓` appear **only** when their hero or skydiving state is active. Exploring open streets leaves just 2 clean buttons (`JUMP` + `HIT`) on the right and the joystick + `SPRINT` on the left.
   - **Strict Non-Colliding Left/Right Zones & Elevated Action Prompt:** Constrained `#touch-foot-left` (`max-width: 132px`) and `#touch-foot-right` (`max-width: 146px`) so utility pills can never cross over `SPRINT`, moved `Recenter Cam` into the Quick Menu (plus double-tap screen), and raised `.action-prompt` to `bottom: calc(206px + var(--safe-bottom))` cleanly above all bottom controls.

## What's New in Kalupur Theft Rixa v31
1. **Full 360° Map-Border Express Railway Loop (`js/config.js`, `js/map.js`, `js/riverfront.js`):**
   - Replaced the short dead-end straight yard track with a continuous **3.11 km closed railway loop** wrapping around the entire playable Ahmedabad map boundary: **Ahmedabad Junction Platform 1 → North Border & North Sabarmati Steel Truss Rail Bridge → West Riverfront Flower Park Halt → South Sabarmati Steel Truss Rail Bridge → Manek Chowk South Halt → Kankaria Lake Outer Rim & Kankaria Express Halt → East Go-Kart Border → back into Ahmedabad Junction Platform 1!**
   - Built with tiled ballast + timber sleeper textures, twin raised metallic rails, OHE masts, **2 elevated red steel truss bridges (+2.85m)** across the Sabarmati River (walkable deck + boats pass underneath!), and **3 new border halt stations** — zero extra mobile heat.
2. **Articulated 5-Car WAP-7 Border Express Train & Physics (`js/vehicles.js`, `js/characters.js`, `js/main.js`, `js/streetview.js`, `js/ui.js`):**
   - All **4 LHB passenger coaches** now articulate independently along the curved railway spline (`s - c * 17.6`) with real curve yaw and bridge ramp pitch — zero stiff corner clipping!
   - Drive endlessly **forward or reverse** around the whole map border (up to `~175 km/h` on NITRO), sweep obstructing traffic off the rails with real train momentum, board from the locomotive or any coach, exit safely anywhere along the loop, enjoy smooth curve-following camera & forward cab Street View, and track the live rail loop + rotating train icon on both minimap and full map!

## What's New in Kalupur Theft Rixa v30
1. **Upgraded Fast & Accurate KTR Patrol + On-Foot *Danda* (Lathi) Officers (`js/police.js`, `js/audio.js`, `js/characters.js`):**
   - **Closer Spawns & Lead-Target Intercepts:** Patrol cruisers now spawn `22m–68m` away (instead of `145m`), scale up faster (`1★→1`, `2★→2`, `3★+→3` cruisers), predict moving player velocity (`player.pos + player.vel * leadTime`), accelerate sharply (`dt * 7.2`, top speed `33 m/s`), and perform real cut-off/PIT intercepts with spring-damper body roll instead of braking early.
   - **On-Foot KTR Officers with 3D Wooden *Danda* (Lathi):** Cruisers automatically deploy sprinting patrol officers (`6.1–6.8 m/s`, faster than walking!) carrying a visible 3D tapered wooden *danda* with brass tip. Officers swing their danda within `2.25m`, dealing HP/armor damage, knockback impulse, wood-whack sound (`K.AudioFX.dandaWhack()`), and a `0.65s` stagger slow. At `3★+`, armed patrol officers also fire telegraphed suppression shots that respect building and car cover.
   - **Live `BUSTING %` Arrest Bar & Fight-Back Physics:** Getting cornered, danda-staggered, or pinned in a stopped vehicle fills the live red `#bust-progress-wrap` arrest bar in `~1.1–1.5s`. Fight back with fists, bat, vehicles, or firearms to knock officers down with full ragdoll physics and break the arrest!
2. **Pickupable 5-Gun Tactical Armory & Swept Ballistic Physics (`js/weapons.js`, `js/audio.js`, `js/ui.js`, `js/main.js`, `js/cheats.js`, `index.html`, `css/style.css`):**
   - **5 Distinct 3D Firearms:** **9mm Pistol (`3`)**, **12G Pump Shotgun (`4`, 6-pellet cone spread)**, **MP5 Compact SMG (`5`, full-auto)**, **AK-47 Assault Rifle (`6`, full-auto)**, and **M24 Bolt Sniper (`7`, ultra-high velocity)** — each with a custom 3D held model, barrel muzzle flash, recoil kick, magazine/reserve ammo, timed reload (`R` / `RLD`), and bespoke synthesized gunshot audio.
   - **16 Glowing World Pickups across Ahmedabad & Dubai:** Walk over glowing rotating weapon pickups (including a Pistol right at Kalupur Tower Chowk `(-9.5, -51.5)` and Shotgun nearby at `(-24, -45.5)`), use **AmdavadOS Phone → Street Armory GPS**, or type cheat `UZUMYMW` / `GUNS` to unlock all 5 guns instantly.
   - **True Swept-Segment Ballistics (Zero Tunneling):** Bullets fly with real muzzle velocity and gravity drop, colliding accurately via analytic 3D segment-AABB / segment-circle tests against **buildings & walls** (never shoot through cover!), **people & patrol officers** (1.75× headshot crits + ragdoll knockback + crowd panic + wanted stars), **vehicles** (engine damage + smoke + low-hit tire punctures!), and **destructible stalls/glass**.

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
