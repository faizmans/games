# Tiny Planet Delivery

A 3D postman game on a tiny spherical planet. Plain HTML + CSS + JavaScript + Three.js (r128, included in lib/).

## Run it
- Quick: double-click `index.html`.
- Recommended (some browsers restrict local files): in this folder run
  `python3 -m http.server 8000` and open http://localhost:8000
- Phones: host the folder on any static host (GitHub Pages, Netlify, Vercel) and open the link.

## Controls
- Phone: drag the left side to run, tap the right side to jump, hold it in the air to glide.
- Desktop: WASD / arrow keys to run, Space to jump, hold Space in the air to glide.

## Files
- `index.html`  page shell and HUD markup
- `css/style.css`  postal-theme styling
- `js/game.js`  all game code (physics, levels, UI, saves)
- `lib/three.min.js`  Three.js r128

## Notes
- Progress, coins, outfits and settings are saved in the browser (localStorage).
- Fonts (Bowlby One, Special Elite) load from Google Fonts; the game falls back to system fonts offline.
- Bootstrap is not used; the UI is custom CSS. You can add Bootstrap by linking it in index.html.
