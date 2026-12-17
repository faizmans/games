# GTA 6: Kalupur v8 — Realistic 360° Street View, Biomechanical Walking & Sabarmati Riverfront

Fully modularized 3D open-world game spanning **Kalupur Old City, Manek Chowk, Sabarmati Riverfront (East & West), Atal Foot Overbridge, and Riverfront Flower Park**, with separated HTML, CSS, and **21 clean JavaScript modules**—fully responsive for Desktop and Mobile Portrait/Landscape play!

## What's New in v8 — Realistic Street View (`js/streetview.js`) & Biomechanical Walking (`js/characters.js`)
1. **Hyper-Realistic & Accurate 360° Ahmedabad Street View (`G` / Street View Button):**
   - **Real-World Ahmedabad GPS Telemetry:** Live WGS84 Latitude/Longitude (`23.0268° N, 72.5968° E` at Kalupur Tower → `23.0169° N, 72.5762° E` on Atal Bridge), live elevation (`m ASL`), Road Name, Area & Pin Code (`380001` / `380009`).
   - **Zero-Clipping First-Person Body & Full Vertical Look (`-66°` up to `+68°` down):** Automatically hides the player's own head in Street View so you can look straight up at Kalupur Tower's clock face or straight down through Atal Bridge's transparent glass floor at boats sailing underneath!
   - **Synchronized Head-Bob, Sway & Vehicle Cockpits:** First-person camera bobs and sways organically in sync with your character's real gait cycle—and shifts cleanly into per-vehicle driver cockpit eye height inside Scooters, Auto-Rickshaws, Cars, AMTS Buses, Speedboats, River Cruises, and the Express Train!
   - **Google Street View Ground Navigation Chevrons & Tap/Click-to-Walk:** Glowing 3D chevrons project along the street ahead; click or tap anywhere on the road/bridge to walk naturally to that spot (or use WASD / mobile joystick anytime).
   - **360° Live Compass, Sightline Landmark Distance & Optical Lens Zoom (`1.0x – 2.6x`):** Real-time degree bearing (`000° – 359°`), automatic distance callout to whichever landmark you are looking at, smooth optical zoom (`+` / `−` / wheel / pinch), and `◀ / ▶` Panorama Jump across 8 iconic Ahmedabad spots!
2. **Biomechanical Realistic Character Walking & Footsteps (`js/characters.js` + `js/audio.js`):**
   - **Articulated Pelvis, Counter-Twisting Upper Torso & Ankle/Foot Pivots:** Characters now exhibit authentic hip twist vs. chest counter-rotation, subtle lateral weight shift, gaze-stabilized heads, asymmetric swing vs. stance knee flexion, and true heel-strike/toe-off ankle articulation.
   - **Smooth Speed-Blended Walk → Jog → Sprint, Turn Banking & Slope Adaptation:** Organic start/stop acceleration, athletic forward lean when sprinting, banking lean into turns, uphill/downhill stride adaptation on Atal Bridge & Riverfront ramps, natural airborne jump pose, and soft knee-bend landing compression.
   - **Phase-Locked Surface-Aware Footstep Audio:** Synthesizes distinct heel-toe footsteps locked to exact left/right foot strikes for **Asphalt**, **Atal Bridge Timber/Glass Deck**, **Sandstone Promenades**, and **Wet/Flooded Streets** (with subtle water/dust puffs!).
   - Also fixed v7 static-circle physics check, Full Map river rendering, and traffic bridge elevation hugging so every system runs cleanly with zero console errors.

## Modular Structure (21 JS Modules)
```text
gta6-kalupur-v8/
├── index.html
├── css/style.css
├── models/player.glb
└── js/
    ├── config.js       ├── textures.js     ├── audio.js        ├── physics.js
    ├── weather.js      ├── flood.js        ├── vehicles.js     ├── map.js
    ├── riverfront.js   ├── streetview.js   ├── businesses.js   ├── combat.js
    ├── police.js       ├── characters.js   ├── anime.js        ├── superheroes.js
    ├── traffic.js      ├── missions.js     ├── multiplayer.js  ├── ui.js
    └── main.js
```

## How to Run
- **Desktop:** Unzip `gta6-kalupur-v8.zip` and double-click `gta6-kalupur-v8/index.html` (or serve via VS Code Live Server / `python -m http.server 8000`).
- **Mobile / GitHub Pages:** Upload the contents of `gta6-kalupur-v8/` to GitHub Pages for full portrait & landscape mobile touch controls and 2-player WebRTC co-op.
