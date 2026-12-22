# Rickshaw Rush: Ahmedabad

A mobile-first 3D open-world auto-rickshaw driving game set on a compact 1:4 scale map of Ahmedabad, built as a single self-contained `index.html` using Three.js r128.

## Quick Start in GitHub Codespaces

1. Unzip this folder into your GitHub Codespace workspace (or drag-and-drop `rickshaw-rush-ahmedabad/` into VS Code Explorer).
2. Run a local static server from the terminal:
   ```bash
   cd rickshaw-rush-ahmedabad
   python3 -m http.server 8000
   ```
   *(Or right-click `index.html` and click **Open with Live Server** if you have the Live Server extension installed.)*
3. Click **Open in Browser** on the forwarded port `8000` (and set port visibility to **Public** if you want to test directly on your phone!).

## Controls
- **Mobile / Touch**: Left thumb = Left / Right steer, Right thumb = Gas / Brake.
- **Desktop / Keyboard**: `W A S D` or `Arrow Keys` to drive, `Space` to brake.

## Highlights
- **Real Ahmedabad Geography (1:4 scale)**: Sabarmati River, 10 bridges in real N-to-S order (Indira, Subhash CLOSED, Dadhichi, Gandhi, Nehru, Ellis, Atal Pedestrian-Only, Sardar, Ambedkar, SP Ring Road), and 16 recognizable landmarks.
- **120 Hz Three-Wheeler Physics**: Pacejka slip-angle tyres, friction circle, 4-speed auto gearbox, weak drum brakes, load transfer, and real tipping-axis rollover physics.
- **Zero External Assets**: Procedural HTML5 Canvas textures and primitive-built 3D geometry (~1,300 buildings merged into a single mesh).
