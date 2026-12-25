# Pol Wars

A game by **Zyrac Software** (black and orange brand) · [zyrac.in](https://zyrac.in) · Instagram [@zyrac___](https://www.instagram.com/zyrac___)

A side-view jetpack shooter for 1 to 6 players, with arenas inspired by Kalupur, Ahmedabad. It runs in the browser with no build step and no server code.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole game: menu, styles and code |
| `sw.js` | Caches the game for offline use |
| `README.md` | This guide |

## Upload (hosting)

Keep `index.html` and `sw.js` in the same folder.

**Netlify:** sign in, choose to deploy manually, and drag in the unzipped folder.

**GitHub Pages:** create a repository, upload the files to its root, then open Settings > Pages and publish from the main branch.

Share the `https://` address it gives you. After an update, upload the new files and ask everyone to reload.

**Local testing:** run `python -m http.server 8000` in the folder and open `http://localhost:8000`. Offline mode and caching need HTTPS on other devices.

## Playing

1. The menu has three tabs: **Play** (name, suit, gun, area, weather, time, bots), **Friends** (host, join, offline) and **Controls** (phone control settings).
2. **New players:** tap **30-second practice**. **New players:** tap **30-second practice**. **Solo:** tap **Start match**.
3. **With friends:** the host taps **Host a room** and shares the link, QR code or room code. Friends tap **Join room**. The host then taps **Start match**.

### Find players online

Open **Friends > Find players online**. Everyone who is searching at the same moment is matched into one lobby (up to 6). When a second real player joins, a 10-second countdown starts the match. Only real people are matched. If nobody else is searching, tap **Play with AI opponents**: those are always named with "AI" (Jalebi AI, Dhokla AI, Fafda AI) and marked AI on the scoreboard. Your country code (from your phone's language setting) is shown to other players; you can turn it off in Controls. This needs internet and the free public PeerJS service, and it only finds people who press the button around the same time you do.

### Offline hotspot (no internet)

1. While online, everyone opens the hosted page once.
2. Connect all devices to one hotspot.
3. Host: **Host: make offer**, and send the text to a friend (Quick Share, Bluetooth or similar).
4. Friend: paste it, tap **Friend: make reply**, and send the reply back.
5. Host: paste the reply and tap **Lock in reply**. Repeat for each friend, then start.

## Controls

| Action | Computer | Phone |
|---|---|---|
| Move / fly | A, D / W, Space, right-click | Left stick (up to fly) |
| Aim / shoot | Mouse / left-click | Right stick (push far to fire) |
| Punch / kick | F / V | ✊ / 🦶 |
| Grenade | G | 💣 |
| Reload / swap gun | R / Q | ⟳ / tap the gun panel |
| Zoom | Z | 1× button |
| Scores | hold Tab | ☰ |
| Emotes | 1, 2, 3 | ☺ |
| Rematch (host) | Enter | tap the scoreboard |

**Phone controls:** sticks stay fixed in their place (you can switch on floating sticks, which move to where you touch, in Controls). Menu > Phone controls > **Move and resize buttons** lets you drag any button or stick, resize each one with the slider, and saves your layout on that phone. You can also change overall size, see-through level, auto-aim, left-handed mode and performance mode.

## Finding yourself

The camera follows your soldier. An orange **YOU** tag with your name floats above your head, and every other player shows a white name tag.

## Rules

- Most kills when time runs out wins. Blowing yourself up costs a point.
- 100 health. It slowly returns after 5 seconds without damage.
- Respawn takes 3 seconds, followed by a 2.5 second shield that ends if you shoot.
- Headshots do 1.5× damage. Shotgun, SMG and Minigun shots weaken with distance.
- Pickups return after 12 seconds, premium guns (gold) after 20.
- **Mystery Dabba:** open the pink tiffin box for 10 seconds of Jalebi Rush, Balloon Float, Chai Power or Undhiyu Giant.
- **Accuracy:** guns are tightest when you stand still; sustained fire, running and flying widen the spread (shown by the aim lines).
- **Rickshaw raid:** every so often an auto-rickshaw honks and charges down the street. Fly up, or get launched. It does no damage.
- Red barrels explode. Crates break. Both come back.
- **Monsoon:** slippery ledges, a rising flood and weaker jetpacks.

| Gun | Damage | Magazine |
|---|---|---|
| Rifle | 14 | 30 |
| Shotgun | 11 × 7 pellets | 6 |
| Sniper | 70 | 5 |
| SMGs | 8 | 50 |
| Pistol | 18 | 12 |
| Magnum ★ | 45 | 6 |
| Minigun ★ | 9 | 120 |
| Rocket ★ | 90 + blast | 3 |
| Railgun ★ | 85 | 4 |

## Troubleshooting

| Problem | Try |
|---|---|
| "Error:" on the menu or blank screen | Check the internet connection and reload |
| Cannot join | Check the code, reload both devices, try the same Wi-Fi |
| Game freezes for everyone | The host must keep the game open on screen |
| No sound | Tap the screen once; check the iPhone silent switch |
| Old version still shows | Reload twice, or clear the site data |
| Slow on a phone | Turn on performance mode |

## Limitations

- Tested in headless Chromium with simulated phones (six phone and tablet sizes, two-thumb touch, menu tabs, results screen, portrait pause, practice mode, all seven maps in monsoon, room-code and offline multiplayer, drop and rejoin). **Not tested on real phones, real networks, iPhone Safari or the public PeerJS service.** Sound has not been listened to.
- Room codes need the internet and the free public PeerJS service. Some mobile or office networks block direct connections.
- The host runs the game and is trusted: there is no cheat protection, and the match ends if the host leaves.
- Offline players do not rejoin automatically. The offline cache can be cleared by the browser.
- iPhones may not allow automatic fullscreen or landscape lock.
- Area maps are inspired by Kalupur's places. They are not accurate street maps.
- Not built from the original request: Bootstrap interface, separate source modules, 3D avatar preview, helmet and flame choices.

## For developers

**Libraries (from CDNs):** Three.js 0.187.0, PeerJS 1.5.5, qrcodejs 1.0.0. Sounds are generated with the Web Audio API, and models are built from code.

**Where things live in `index.html`:**

| Name | Role |
|---|---|
| `W` | Gun stats: name, delay, damage, speed, spread, pellets, magazine, reload |
| `AREAS`, `setMap()` | Areas, platform layouts `[x, y, width]`, sky colours |
| `step()` | Physics and rules (host or solo only) |
| `hurt()`, `explode()` | Damage, kills and blasts |
| `think()` | Bot behaviour |
| `accept()`, `attach()`, `wrap()` | Host, client and offline connections |
| `emit()`, `audio()` | Synced sound and effect events |
| `frame()` | Input, networking and drawing |

**Networking:** the host simulates everything. Clients send input about 30 times a second, and the host sends the game state about 25 times a second. Anything friends must see has to be included in the host's `send` call and in the client's data handler.

**Adding a gun:** add a row to `W`, and matching entries to the recoil list, the bullet-drop list and `GUN` (sound).

**Adding an area:** add it to `AREAS`, the layouts in `setMap()`, the sky colours and the menu. Use at least 6 ledges, and leave at least 3 units of height between overlapping ones.
