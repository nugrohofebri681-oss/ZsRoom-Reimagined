# Batch 01A tests

Run everything (Batch 00 regression plus these) with `qa/run-all.sh`. Raw output from the 2026-11-29 run is in `logs/`, and reference captures are in `screenshots/`.

| Script | Checks |
|---|---|
| `01-collision-equivalence.js` | Data-driven collision (`maps/room.json`, `maps/mixue.json`) equals the OG functions at every pixel + 2 sub-pixel offsets (4,726,275 positions per map) |
| `02-dev-world-camera-interactions-mobile.js` | `?dev=1` world: travel-menu entry, camera smoothness and dead zone, bounds clamping at 4 corners, zoom, occlusion behind/in front of a plate-cut foreground, debug view, hotspots (cooking, pickup, laptop, wardrobe, minigame, door), inventory and save, exit to the OG room, mobile landscape and portrait (responsive viewport, joystick, tap-to-walk, A button) |
| `03-visual-parity-og-maps.js` | OG maps rendered by `og-baseline` (port 8766) vs this build (port 8765), pixel diff with reduced motion |
| `04-lazy-loading.js` | Deferred art is not requested at boot, hover prefetches, choosing a destination loads it before arrival |
| `05-save-migration.js` | OG keys are snapshotted into `zila-save-v2`, never modified; mirroring; `restoreLegacy`; no re-migration |
| `06-boot-payload.js` | Total bytes and requests until the room is playable |
| `07-state-overlay.js` | Overlay state switching changes the rendered pixels; invalid states are rejected |
