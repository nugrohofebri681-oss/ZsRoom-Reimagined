# OG Baseline Audit — ZsRoom (Zila's World)

Batch 00 · OG Foundation · audited 2026-11-29

## 1. Provenance

| Item | Value |
|---|---|
| Source repository | `nugrohofebri681-oss/ZsRoom` (read-only, never modified) |
| Source `main` HEAD | `f9785bf316a205d02bfc76f54b97218ebfdd0354` ("Add files via upload", 2026-11-04 11:26:24 +0700) |
| Live game | https://nugrohofebri681-oss.github.io/ZsRoom/ |
| Live `Last-Modified` | Wed, 04 Nov 2026 04:27:00 GMT (= 11:27 +0700, one minute after `f9785bf`) |
| Deployed-vs-source check | **250 / 250 tracked files byte-identical** (every file in `f9785bf` except dotfiles was fetched from Pages and compared with `cmp`; 0 diffs, 0 missing). `.nojekyll` is empty and was not compared. |
| Baseline branch | `og-baseline` in `ZsRoom-Reimagined` = **the exact commit `f9785bf`** (full original history preserved, no rewrite, no squash) |
| Dev branch | `reimagined/og-hybrid` = `f9785bf` + Batch 00 docs/QA only |
| Tracked files | 251 files, 38.4 MB (197 webp, 16 png, 3 svg, 1 mp4, 11 HTML letters, 9 `.gitkeep`) |

Pre-existing target branches (`main`, `art/p0-a-character-foundation`, `art/p0b-p1-hero-bedroom`, `batch-01-luxury-residence`) were left untouched. No force-push was used.

**Conclusion:** `f9785bf` is the revision currently deployed. The baseline is a verified duplicate.

## 2. Technical shape

- **Stack:** vanilla HTML/CSS/JS + Canvas 2D. No build step, no framework, no bundler. Served as static files (GitHub Pages, `.nojekyll`).
- **Entry:** `index.html` (294 KB, ~2,000 lines, most of it minified one-line blocks) + `bromo.js`/`bromo.css`, `motion.js`, `motion.json`, `navigation.js`. `bali.html` is a separate page loaded in a full-screen iframe.
- **Logical resolution:** a single `<canvas id="game">` at **1536 × 1024** (3:2). Bali uses 960 × 640 inside its own page. A late `zilaConfigureCanvas()` patch renders the backing store at up to 2× for HiDPI while keeping the logical coordinates.
- **PWA:** `manifest.webmanifest`, icons, and a pass-through `sw.js` (network-first, no offline cache).
- **Architecture pattern: monkey-patch chain.** Each feature layer captures the previous global function and replaces it, e.g. `const jOldBlocked=blocked; blocked=function(x,y){return currentMap==='jogja'?jBlocked(x,y):jOldBlocked(x,y)}`. Counts at baseline: `interact` ×11, `render` ×8, `update` ×9, `blocked` ×6, `nearest` ×7, `drawPlayer` ×4, `chooseTravel` ×4. Dispatch is by the global string `currentMap`.

## 3. Maps and artwork

Every playable map is **one complete illustrated scene** (a single full-frame image). Furniture, architecture and decor are already baked in, which is the OG+ Hybrid HD2D principle.

| Map id | Name | Background | Size | Notes |
|---|---|---|---|---|
| `room` | Kamar Zila | `assets/kamar/latar-kamar.webp` | 1536×1024, 1.75 MB | Hub. **The side HUD panels (profile, status bars, clock, task, notes, music player, hotbar, mini-map) are painted into the background** and are not interactive. |
| `mixue` | Mixue | `assets/mixue/latar-mixue.webp` | 1536×1024, 0.43 MB | HTML side HUD (mood, to-do, inventory slots, dialogue log) over the canvas |
| `dimsum` | D'mentai | `assets/dimsum/latar-dmentai.webp` | 1536×1024, 1.24 MB | Cashier/POS mini-game, NPC customers and diners |
| `jogja` | Jogja · ketemu Febri | `assets/jogja/latar-jogja.webp` | 1536×1024, 2.22 MB | VN intro (Aceh→Jawa flight), Febri follower, NPCs, photo booth |
| `sabang` | Sabang · ke pantai | `assets/sabang/latar-sabang.webp` + `kedatangan-aceh.webp` | 1536×1024, 2.40 MB | VN intro (flight + boat), beach outfit sprites |
| `bromo` | Bromo · sunrise | `assets/bromo/map.webp` (+ `road.webp`) | 1536×1024, 0.56 MB | Packing mini-game, 3 couple outfit sets, sunrise grade, footprints |
| `bali` | Bali · 3 stops | `assets/bali/{sanur,ubud,uluwatu}.webp` | 1440×960 each | Separate page in an iframe, three sub-maps, stamp book, postcards |

Supporting illustrated stills (1200×800): 17 "spot" event scenes (`spot-*.webp`), 6 Bromo couple photos, 8 Jogja/Sabang photo-booth cards (768×512), 6 Bali postcards (1440×960), `jogja/duduk-berdua.webp` (seated couple scene).
`assets/bali/*.svg` (3 files) are unused leftover vector sources. They are not referenced by code and should not be deleted without confirmation.

## 4. Characters, sprites and animation

Six sprite pipelines coexist, at different scales:

| Pipeline | Files | Native size | Drawn at | Used by |
|---|---|---|---|---|
| Zila classic walk | `bersama/zila-klasik-{dir}-{1..4}.png` | ~66×95 px, 4 frames × 4 dirs | 1:1 (95 px) | Room default outfit |
| Zila travel walk | `bersama/zila-jalan-{dir}-{1..3}.webp` | ~250×330 | scaled | Mixue / D'mentai / Jogja |
| Zila beach walk | `sabang/zila-pantai-{dir}-{1..3}.webp` | ~280×340 | scaled | Sabang |
| Walk atlases (`motion.json`) | 13 atlases (`walk-room-*`, `walk-bromo-*`, `walk-febri`, `walk-{sanur,ubud,uluwatu}`) | 1774×887 or 1254×1254 | 95–100 px | Room outfits, Bromo, Febri, Bali; drawn by `Motion.draw`, **distance-phased** (step every 10 px) |
| Directional stills | `kamar/lemari-aktivitas-{outfit}-{dir}`, `bromo/{set}-{z,f}-{dir}`, `bali/{loc}-{z,f}-{dir}` | 320–440 px tall | scaled | Fallback/idle poses per outfit |
| Sheets | `bersama/sprite-febri.webp` (1254²), `bersama/sprite-npc.webp` (1536×1024), `dimsum/npc-memesan-belakang.webp` | rect-sliced | scaled | Febri, NPCs, diners |

Pose and interaction art: `kamar/interaksi-{desk,vanity,bed}.webp` (Zila seated/lying, composited at fixed coords), `bersama/aksi-zila-*` and `sabang/aksi-pantai-*` (drink, eat, pack, seated, stretch, wave), `kamar/lemari-aktivitas-{cat,scroll,sleep}-{0,1}` (2-frame loops).
**Wardrobe outfits (8):** original (pink), maroon, brown, black, white, blue, cream, casual. Saved in `zila-lemari-v1`.

Observations:
- Character art is consistent in **design** (same Zila and Febri) but inconsistent in **pixel density**. The 95 px classic sprite is true pixel art; travel sprites are downscaled painterly-pixel art. This is the main HD-2D unification problem.
- Walk animation is 2 to 4 frames and distance-phased. It reads well, but there is no idle breathing and no run cycle (run only speeds up the walk ×1.55).

## 5. Controls

| Input | Behaviour |
|---|---|
| Keyboard | WASD / arrows move; Shift runs (×1.55); E / Space interact or advance dialogue; Esc closes menus |
| Click / tap to walk (`navigation.js`) | BFS grid path (18 px cells, ≤13k nodes) using the map's `blocked()`; tapping an object walks to a free tile beside it and auto-interacts. Cancelled by any key press, map change or modal. |
| Touch (`pointer:coarse` / narrow screens) | 150 px virtual joystick (pointer-capture), RUN button, round **A** interact button, "Aktivitas ✦" activity menu. Portrait shows a "lebih nyaman kalau HP diputar landscape" banner and letterboxes the 3:2 canvas. |
| Bali page | Its own keyboard/tap handler, Interact/Camera/Book buttons; in narrow portrait it **pans the canvas horizontally** to follow Zila (`--pan` CSS var, exponential smoothing). |

## 6. Camera and movement

- **No world camera.** Each map is exactly one screen. The canvas is scaled with `object-fit: contain` and letterboxed. The only camera behaviour is the Bali portrait pan.
- Movement is axis-separated (`x` then `y`), so the player slides along walls. Diagonal movement is normalised by ×0.707. Speed is 165 px/s (room), with `dt` clamped at 33 ms.
- Followers: Febri follows via a trail buffer in Jogja, Sabang, Bromo and Bali.

## 7. Collision

- **Axis-aligned rectangles only.** There are no polygons.
  - Room: feet box 34×22 against a walkable rectangle (211–1326 × 180–849) + 13 furniture rects + a door opening exception.
  - Mixue, D'mentai, Jogja, Sabang, Bromo: per-map walkable bounds + `*Solids` rect lists + NPC circles/boxes.
- Hand-tuned coordinates are hard-coded inline in `index.html`. There is no data file and no debug overlay.
- The art has no foreground/occlusion layer, so Zila is always drawn on top of the background. She cannot walk *behind* a plant, counter or table edge, which is why collision rects are padded generously.

## 8. Interactions

- Room: bed (sleep menu, call Febri), nightstand, window, vanity (makeup mini-game: 12 tools with individual art in `kamar/makeup-*.webp`, face canvas), wardrobe (outfit picker with preview), mirror, desk (**ZILA-PC** laptop with 10 letter apps in `surat/*.html`, opened in an iframe, plus `special-delivery-video.mp4`), bookshelf, cat (Oyen), cat bed, table, door (travel menu).
- Mixue: order menu (3 items with art), carry-item badge, eat overlay, selfie.
- D'mentai: POS cashier loop, orders and revenue (saved), NPC customers and diners.
- Jogja / Sabang: VN story with choices, log and pause/skip, NPC talk, snack, bench, photo booth (4 poses) with PNG export, "Waktu kita" menu (hug, hold hands, sit, quiz, sunset, topics, ocean audio).
- Bromo: packing mini-game, jeep, drink, sand, sunrise, photo, hug; journal of 6 moments.
- Bali: kite / irrigation / sunset activities, stamp book (3), postcard studio.
- Global: "Aktivitas ✦" pose menu (drink, eat, pack, seated, wave, stretch), interaction prompt badge "A" above the nearest object.

## 9. Inventory

**There is no real inventory system.** What exists:
- The painted hotbar (10 slots + phone, book, drink, camera, headphones icons) in the room background. It is decorative and not interactive.
- Mixue's HTML "INVENTORY" panel and the `mixueCarry` badge, which only display the drink being carried.
- Outfits (wardrobe) and photos/stamps act as collections, stored per feature.

## 10. Map transitions

- **Hub-and-spoke:** the room door or a map's `exit` object opens the travel menu ("Mau ke mana, Zila?"), which lists every destination except the current one.
- `chooseTravel()` runs a CSS motor "OTW" overlay (about 3.5 s) and then swaps `currentMap`. Jogja, Sabang and Bromo first run a VN/flight/boat/jeep sequence (skippable), and returning also plays a farewell story. Bali opens `bali.html` in an iframe and returns via `postMessage('bali:room')`.
- Spawn points are hard-coded (room return at 755,740; maps at about 768–770, 900–925).

## 11. Persistence

`localStorage` keys: `zila-lemari-v1`, `zila-dimsum-v1`, `zila-jogja-v1`, `zila-sabang-v1`, `zila-bromo-v1`, `zila-febri-together-v1`, `zila-dialogue-edition`, `zilas-world-bali-v1`, `bali-foto-v2`. All reads are wrapped in try/catch. There is no global save slot or reset.

## 12. Audio

There are no music or SFX files. Audio comes only from WebAudio-synthesised noise (ocean/wind) behind an opt-in button, plus the one MP4 in the letters. The room's "morning lo-fi" player is painted art.

## 13. Performance (measured, headless Chromium, local server)

- **Initial load: 103 requests, 13.46 MB**, all fetched eagerly at boot, including the backgrounds of maps the player has not opened (Sabang 3.1 MB, Jogja 3.0 MB, D'mentai 1.7 MB). Bromo and Bali load lazily.
- Largest images: `latar-sabang` 2.46 MB, `latar-jogja` 2.28 MB, `latar-kamar` 1.79 MB, `latar-dmentai` 1.27 MB.
- JS heap after boot is about 10 MB. Frame loop is a single `requestAnimationFrame`. Each frame redraws the full 1536×1024 background, up to 2× on HiDPI. On low-end phones this is fill-rate bound.
- `index.html` is 294 KB of inline CSS/JS. Parse cost is acceptable, but maintainability is poor: one file, many patch layers, global state.
- The service worker does no caching, so revisits rely on the HTTP cache only.

## 14. Browser verification (Batch 00)

Run against the duplicated files on `reimagined/og-hybrid` (identical to `og-baseline` apart from the added docs), served by `python3 -m http.server`, Playwright + Chromium. Scripts are in `qa/batch-00/`.

| Test | Result |
|---|---|
| Boot, console errors, HTTP ≥400, failed requests | ✅ 0 / 0 / 0 |
| Keyboard walk (left 0.6 s → x 780→678) | ✅ |
| Wall collision (hold up 3 s → stops at y=387, bottom edge of the vanity rect) | ✅ |
| Click-to-walk + auto-interact: cat, wardrobe (8-outfit picker shown) | ✅ |
| Door → travel menu lists 6 destinations | ✅ |
| Room → Mixue → Room (walk test inside) | ✅ |
| Room → D'mentai → Room | ✅ |
| Room → Jogja (VN, skip) → walk → farewell VN → Room | ✅ |
| Room → Sabang (VN, skip) → walk → farewell VN → Room | ✅ |
| Room → Bromo (story, packing mini-game) → walk → Room | ✅ |
| Room → Bali iframe → walk → route to Ubud → back to Room (iframe removed) | ✅ |
| Laptop opens; all 10 letter pages return 200; "Dear Zila" renders in iframe | ✅ |
| Vanity → makeup mini-game (12 tools, face canvas) | ✅ |
| Mobile iPhone 13 landscape + portrait: touch UI visible, joystick drag moves Zila (x 780→593), tap-to-walk to cat opens dialog | ✅ |

Not covered by automation: audio playback by ear, photo PNG download, every VN branch and choice, long-session memory, real-device Safari.

## 15. Preserve / Improve / Refactor

**Preserve (identity, do not change):**
- All map illustrations and their palettes; Zila, Febri and NPC designs; outfit set; the letters/PC content and tone; the Indonesian dialogue voice.
- Hub-and-spoke travel, the motor OTW transition, VN story sequences, the mini-games (makeup, POS, packing, photo booth, Bali stamps).
- Click/tap-to-walk + joystick + A button control scheme; existing save keys (migrate, never wipe).

**Improve (same art, better execution):**
- Lazy-load map assets per destination (initial payload 13.5 MB → room-only, about 4–5 MB).
- Foreground masks so Zila can walk behind tall foreground objects; tighter collision as a result.
- Collision polygons instead of padded rects; a debug overlay (`?debug=1`).
- Make the painted room HUD real: a functional hotbar/inventory, clock and status that match the painted frames, as overlays aligned to the existing art.
- Unify character render scale/density across maps (one target height per camera, consistent filtering).
- Idle and run animation frames; door open/close states.
- A real service-worker cache for offline/PWA use.

**Refactor (engine, no migration):**
- Replace the monkey-patch chain with a small map registry: `{id, bg, spawn, walkable, solids/polygons, hotspots, foreground, onEnter, onExit, update, draw}`, with `currentMap` dispatch in one place.
- Move coordinates into per-map JSON (`maps/<id>.json`) to make hotspots and polygons data-driven.
- Split `index.html` into modules (still static files, no bundler required).
- Unify storage into one versioned save object with a migrator from the 9 legacy keys.
- Bring Bali into the main canvas runtime later; keep the iframe until parity is proven.
