# Gameplay Roadmap — ZsRoom Reimagined

The baseline is `og-baseline` = `f9785bf` (verified identical to the live game). All work happens on `reimagined/og-hybrid` or branches cut from it. Every batch must keep every baseline feature in `OG_BASELINE_AUDIT.md §14` passing.

## Batch 00 — OG Foundation ✅ (this batch)
- Duplicate and verify the original; create `og-baseline` and `reimagined/og-hybrid`.
- Audit; art direction; roadmap; asset requirements; browser smoke tests (`qa/batch-00/`).
- No new art and no gameplay changes.

## Batch 01 — Engine groundwork (no visual change)
Goal: make the OG+ Hybrid layers possible without changing how the game looks or plays.
1. **Map registry**: wrap each existing map (`room`, `mixue`, `dimsum`, `jogja`, `sabang`, `bromo`) in one descriptor object; route `blocked/nearest/interact/update/render` through a single dispatcher. The old functions stay as the implementation, so this is a wrapper and not a rewrite.
2. **Map data files**: move hard-coded rects, hotspots and spawns into `maps/<id>.json` without changing values (byte-for-byte identical behaviour).
3. **Debug overlay** `?debug=1`: draw walkable bounds, solids, hotspots and feet box.
4. **Polygon collision** support (point-in-polygon on the feet box corners) alongside rects; convert the room first.
5. **Y-sorted draw list + foreground mask layer** support (empty at first).
6. **Lazy asset loading per map**, with a loading state on the OTW transition. Target initial payload ≤ 5 MB.
7. **Save unification**: a versioned `zila-save-v2` with a migrator that reads all 9 legacy keys (non-destructive: legacy keys are kept).
8. Extend `qa/batch-00` into a regression suite that runs on every batch.

Exit criteria: smoke suite green, screenshots pixel-identical to baseline at load (except the debug flag), initial payload measured.

## Batch 02 — Room HD2D pass (first visible change)
- Foreground masks for the room plate (desk chair, bed foot, plants, coffee table, door frame); collision tightened via polygons.
- Door open/closed state overlay and its animation into the travel menu.
- Lamp/window light overlays plus time-of-day grade tied to the painted clock.
- **Functional room HUD**: real hotbar/inventory, clock and status aligned exactly over the painted frames (the plate is unchanged; the HTML/canvas sits on top).

## Batch 03 — Inventory and customization
- One inventory model (items, quantities, sources), shown in the hotbar.
- Wardrobe paper-doll: clothes, bags and accessories as individual items layered on existing outfit bases; existing 8 outfits remain selectable.
- Mixue/D'mentai purchases enter the inventory; the "carry" badge reads from it.
- Makeup table: cosmetics as owned items; existing mini-game kept.

## Batch 04 — Travel maps HD2D pass
- Foreground masks and polygons for Mixue, D'mentai, Jogja, Sabang and Bromo.
- Character density unification per `ART_DIRECTION.md §5`.
- Ambient motion overlays (steam, water, lanterns) behind reduced-motion.

## Batch 05 — Bali integration and polish
- Port Bali into the main runtime once parity tests exist; until then keep the iframe.
- Real service-worker caching (offline PWA), audio pass (optional music/SFX files), accessibility review.

## Candidate new gameplay (after Batch 03, needs approval)
- Kitchen/cooking interaction in the room or a new home area (ingredients and utensils as individual assets).
- Computer apps beyond letters (e.g. photo gallery from the Bromo, Bali and Jogja albums).
- Daily routine loop tied to the clock and status bars.

## Guardrails
- No engine migration. Stay on Canvas 2D and static files.
- No redesign of characters and no replacement of plates.
- No force-push; the baseline branch is never committed to.
- Each batch reports commit hashes, test results and before/after screenshots.
