# Gameplay Roadmap — ZsRoom Reimagined

**Direction (updated in Batch 01A):** grow ZsRoom OG into a larger premium HD-2D **life-simulation world**, not just polish the fixed-screen maps. The OG identity, characters, maps and stories stay and remain playable. New places are added as illustrated plates on the same Canvas 2D engine, with a follow camera, larger maps and real interactions.

Baseline: `og-baseline` = `f9785bf` (verified identical to the live game; never modified). Every batch keeps the Batch 00 regression suite green and the OG maps pixel-identical (`qa/run-all.sh`).

## World structure

```
World
 ├─ Home region ............ Kamar Zila (OG) → expanded house (rooms, floors, yard)
 ├─ Batuphat ............... streets, market, shops, beach
 ├─ Lhokseumawe ............ city centre, campus/office, cafés, reservoir/park
 ├─ OG destinations ........ Mixue, D'mentai, Jogja, Sabang, Bromo, Bali (kept as they are)
 └─ Future cities .......... added region by region on the same contract
```

- A **region** is a set of world maps joined by `door` hotspots (spawns are named entry points). Long-distance travel keeps the OG travel menu and motor/flight transitions.
- One map ≤ 16.7 MP decoded. Larger areas are split into several maps.
- All maps follow `MAP_ASSET_CONTRACT.md` and load lazily, so the initial payload stays ≤ 5 MB however big the world grows.

## Batch 00 — OG Foundation ✅
Duplicate, verify and audit the original; art direction; Batch 00 regression tests.

## Batch 01A — Engine & expandable world foundation ✅
Map registry and descriptors; world coordinates; follow camera (dead zone, look-ahead, smoothing, zoom, bounds); responsive viewport; polygon collision, walkable areas and stand points; y-sorting with plate-derived foreground masks; state overlays; hotspot interaction handlers (wardrobe, makeup, bed/seat, computer, cooking, door, NPC, pickup, minigame); lazy loading (13.46 → 4.68 MB); `zila-save-v2` with non-destructive migration; inventory; HTML HUD; debug overlay; dev test world; `MAP_ASSET_CONTRACT.md` and validator. Details: `ENGINE_ARCHITECTURE.md`, `BATCH_01A_REPORT.md`.

## Batch 01B — Engine hardening (parallel to house art)
- Convert D'mentai, Jogja, Sabang and Bromo collision to data, with equivalence tests like the room's and Mixue's.
- Real-device Safari/iOS and Android checks (touch, memory, decode limits); fix whatever they show.
- Seated/lying pose system for `bed`/`seat` hotspots, using existing interaction art (`interaksi-*`, `aksi-*`).
- Door state overlays with the first real door art; map-to-map door transitions (fade, spawn).
- Audio manager (ambience per map, lazy, respects mute and reduced-motion settings).
- Save UI: export/import, reset with confirmation.

## Batch 02 — Expanded house (first new world map) · art by Codex
- Integrate Codex's house plates as world maps: Zila's room (OG art kept as the bedroom), corridor, living room, kitchen, bathroom, terrace/yard; floors joined by stairs/doors.
- Foreground masks for tall furniture; collision polygons; hotspots for wardrobe, makeup table, bed, desk/PC, kitchen.
- The OG room stays reachable exactly as it is; the house links to it through a door.
- Acceptance: contract validator clean, ≤ 3 MB plates per map, camera follow, mobile controls, regression green.

## Batch 03 — Life-sim systems
- **Inventory** UI on the HUD hotbar plus the bag (foundation exists); item sources and uses.
- **Wardrobe customisation**: clothes, bags and accessories as items with paper-doll layers on the existing outfit bases (8 OG outfits stay selectable).
- **Makeup table**: cosmetics as owned items; the OG makeup studio reused.
- **Kitchen / cooking**: ingredients, recipes, utensils (cooking handler exists); eating uses the existing `eat` gesture art.
- **Computer**: the OG letters plus new apps (photo album from the Bromo/Bali/Jogja photos, notes).
- Day clock and routine (the HUD clock exists), mood/energy matching the painted status bars.

## Batch 04 — Batuphat
- Region maps: main street, traditional market, shops, coastline.
- NPCs with conversations (npc handler), shop interactions (buy → inventory), collectibles.
- Travel: from the house by motorbike (OG motor transition).

## Batch 05 — Lhokseumawe
- City centre, campus/work places, cafés, reservoir/park; larger multi-map region.
- Story beats for Zila and Febri, minigames via `ZW.interactions.registerMinigame`.

## Batch 06+ — Future cities and polish
- Further Aceh cities and destinations added region by region (e.g. Banda Aceh), each on the same contract and loader.
- Optional port of Bali into the main runtime once parity tests exist.
- Offline PWA caching, accessibility pass, performance budget per region.

## Guardrails (all batches)
- No engine migration unless there is a real technical blocker; Canvas 2D + static files.
- No redesign of original characters; no replacement of OG plates; no placeholder art in the playable game (dev scenes only behind `?dev=1`).
- Architecture and furniture painted into plates; separate assets only for interaction, animation, customisation, inventory and gameplay.
- No force-push; `og-baseline` is never committed to; each batch reports commits, test results and screenshots.
