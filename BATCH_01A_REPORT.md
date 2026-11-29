# Batch 01A Report — Engine & Expandable World Foundation

Branch `claude/batch-01a-engine`, from `reimagined/og-hybrid` (`9bc3b9c`). `og-baseline` was not modified and nothing was merged.
Design: `ENGINE_ARCHITECTURE.md`. Contract for Codex: `MAP_ASSET_CONTRACT.md`. Tests: `qa/batch-01a/` (raw logs in `logs/`, captures in `screenshots/`).

## What was built

| # | Requirement | Implementation |
|---|---|---|
| 1 | Central map registry, data-driven descriptors | `engine/zw-registry.js`, `maps/index.json`, `maps/<id>.json` for all 7 OG maps + dev world |
| 2 | World coordinates independent of screen | world units = plate px; `Camera.worldToScreen/screenToWorld`; pointer input converted through the camera |
| 3 | Smooth follow camera (Stardew-like) | dead zone, look-ahead, exponential smoothing, pixel snapping (`engine/zw-camera.js`) |
| 4 | Configurable zoom, wider default framing | per-map `zoom.default/mobile`, min/max; dev keys `+ − 0` and mouse wheel; saved per map |
| 5 | Camera bounds, mobile-responsive viewport | clamped to `bounds`, centred when the map is smaller; world maps fill any aspect ratio (601×1024 portrait, 2246×1024 landscape) |
| 6 | Polygon collision, walkable areas, stand points | rect/polygon `walkable` / `passages` / `blockers`; A* tap-to-walk; hotspot `stand` points |
| 7 | Y-sorting, foreground occlusion from artwork | actors and foreground pieces sorted by y/baseline; `plate-cut` masks taken from the plate itself (no new files) or `fg-*.webp` cut-outs |
| 8 | Invisible hotspots, extensible handlers | `engine/zw-interactions.js`: inspect, npc, door, wardrobe, mirror, makeup, computer, bed, seat, cooking, pickup, minigame + `register()` / `registerMinigame()` |
| 9 | Lazy loading of art, audio, characters | `engine/asset-gate.js` (OG maps) + `engine/zw-assets.js` (world maps, incl. audio and character sheets) |
| 10 | Versioned unified save, non-destructive migration | `zila-save-v2` (`engine/zw-save.js`), snapshot of the 9 OG keys, `restoreLegacy()` |
| 11 | Debug visualisation | `?debug=1` / F2: walkable, blockers, passages, hotspots, stand points, spawns, foreground baselines, camera bounds, dead zone, feet box, info panel; also on OG maps |
| 12 | Functional responsive HUD separate from art | `engine/zw-hud.js`: location, game clock, 8-slot hotbar (use/eat), bag dialog; touch layout keeps clear of the joystick and A/RUN |

The reusable interaction foundation covers wardrobe/outfits, makeup, beds and seating, the computer, cooking/food, doors (including state overlays), NPC conversations, inventory/collectibles and a minigame registry. The OG interactions are unchanged and still run on the OG maps.

## Acceptance criteria — actual results

| Criterion | Result | Evidence |
|---|---|---|
| Batch 00 regression green | ✅ All Batch 00 scripts pass on this build: boot/walk/collision, room interactions, Mixue/D'mentai/Jogja/Sabang round trips, Bromo + Bali round trips, mobile touch, laptop (10 letters 200), makeup. 0 page errors, 0 failed requests. | `logs/batch-00-regression.txt` |
| OG maps and stories functional | ✅ As above; Jogja/Sabang VN intro + farewell, Bromo packing story, Bali iframe all complete | same |
| OG maps visually unchanged | ✅ Pixel diff vs `og-baseline`: room, Mixue, D'mentai, Jogja, Sabang **0 differing pixels** (an earlier run showed 68 px in Mixue: its real-time HUD clock changed minute) | `logs/03-visual-parity.txt` |
| OG collision preserved | ✅ Room and Mixue now run on JSON data: **0 mismatches in 4,726,275 positions each** | `logs/01-collision-equivalence.txt` |
| Mobile joystick, RUN, interaction buttons | ✅ OG maps: joystick moves Zila, tap-to-walk opens the cat dialog (landscape + portrait). World map: joystick dx ≈ 200, tap-to-walk, A button opens NPC dialog in both orientations | `logs/batch-00-regression.txt`, `logs/02-dev-world.txt` |
| Smooth camera in a world larger than the viewport | ✅ 3072×2048 dev world: holding → for 2.4 s moved the camera 770 → 975 with per-80 ms steps 0, 1.5, 6.8, 10.1 … 14.3 … 8.6, 3.3, 1.2, 0 (eases in/out, monotonic, max 14.3 units); all 4 corners clamp exactly to bounds | `logs/02-dev-world.txt`, `screenshots/world-*.webp` |
| Initial payload ≤ 5 MB without degrading art | ✅ **13.46 MB → 4.68 MB** (103 → 117 requests; the extra requests are small engine/JSON files). Same files, same quality. Unvisited maps are never downloaded | `logs/06-boot-payload.txt`, `logs/04-lazy-loading.txt` |
| No changes to original artwork | ✅ `git diff og-baseline -- assets surat bali.html bromo.* motion.* navigation.js sw.js manifest.webmanifest` is empty. `index.html` gains 14 lines of script/link tags only |  |
| No placeholder art in the normal game | ✅ The dev world (made only of existing plates) and the debug overlay appear only with `?dev=1` / `?debug=1` |  |
| Test results and screenshots recorded | ✅ `qa/batch-01a/logs/`, `qa/batch-01a/screenshots/` |  |
| Roadmap updated (house, Batuphat, Lhokseumawe, future cities) | ✅ `GAMEPLAY_ROADMAP.md` |  |

Other verified behaviour:
- **Occlusion:** Zila is partly hidden behind the Malioboro lamp when above its baseline and drawn over it when in front (`screenshots/occlusion-behind-vs-front.webp`).
- **Interactions on the world map:** cooking gives an item, pickup is remembered (`once`), the laptop opens and closing it keeps Zila in place, the OG wardrobe opens, an unknown minigame reports cleanly, and the door opens the travel menu and returns to the OG room with the 1536×1024 canvas restored.
- **Save:** an existing OG player's 9 keys are copied into `zila-save-v2` unchanged; OG features still read them (outfit, D'mentai orders, Bromo outfit); later OG writes are mirrored; a deleted key is restored by `restoreLegacy()`; no re-migration on a second open.
- **State overlay:** switching a runtime test overlay to `open` changes the rendered pixels; an invalid state is rejected.
- **Validator:** `node tools/validate-map.js maps/*.json` → OK (one expected warning: the dev world's reused OG plates total 7.1 MB, above the 3 MB guidance for new maps).

## Remaining blockers and open items

1. **No real-device Safari/iOS run.** Everything was tested in headless Chromium, including iPhone 13 emulation. The asset gate overrides `HTMLImageElement.prototype.src`, which is standard but must be confirmed on iOS Safari (Batch 01B). `?lazy=0` turns the gate off as a fallback.
2. **D'mentai, Jogja, Sabang and Bromo collision** still runs on the OG code (point-based with padding). Converting it to data is planned for Batch 01B, using the same equivalence test.
3. **No new artwork exists yet**, by design. The camera, chunked plates and occlusion are shown with the dev world built from existing plates. The first real large map arrives with Codex's house art.
4. **Pose art for `bed`/`seat` on world maps** and **door overlay art** come with the house batch; the handlers and renderer are ready.
5. **No playable preview deployed.** GitHub Pages settings can't be reached from this environment. Enabling Pages on this branch (or merging later) would publish it; `index.html?dev=1` shows the dev world.
6. The dev world reuses the OG room plate, whose painted HUD frames appear in that quadrant. This is acceptable for a dev-only scene and does not affect the normal game.
