# Engine Architecture — ZW 01A

ZsRoom Reimagined still runs on the original Canvas 2D engine, with no migration and no build step. Batch 01A adds a small engine layer (`engine/`, about 1,500 lines) that wraps the OG code instead of rewriting it, and runs new **world maps** of any size.

```
index.html (OG, unchanged apart from 14 lines of <script>/<link> tags)
 ├─ <head>  engine/asset-gate.js      holds OG map art until the destination is chosen
 ├─ OG scripts (room, Mixue, D'mentai, Jogja, Sabang, Bromo, Bali iframe, motion.js, navigation.js)
 └─ engine/ (after navigation.js, in this order)
     zw-core.js          namespace, flags, events, geometry, polygon collision, A* pathfinding
     zw-camera.js        follow camera: dead zone, look-ahead, exponential smoothing, zoom, bounds
     zw-save.js          zila-save-v2, non-destructive legacy migration, inventory
     zw-assets.js        per-map lazy loading (images, audio, character sheets, gate groups)
     zw-registry.js      maps/index.json → maps/<id>.json descriptors; data/items.json
     zw-interactions.js  hotspot handlers by type, minigame registry
     zw-world.js         world runtime + the single outer layer over the OG function chain
     zw-hud.js           functional HTML HUD (location, clock, hotbar, bag) for world maps
     zw-debug.js         ?debug=1 / F2 overlay
     zw-boot.js          loads the registry
```

## How it coexists with the OG engine

The OG code is a chain of global functions, each feature wrapping the previous one (`render`, `update`, `blocked`, `nearest`, `interact`, `dsSwitch`, `chooseTravel`, `runMotorTransition`). `zw-world.js` captures the finished chain once and installs **one** outer layer:

| Function | OG map | World map |
|---|---|---|
| `render` | OG render (+ debug overlay when on) | engine render: camera, chunks, y-sort, foreground, prompt, dialog |
| `update` | OG update | engine movement, routes, camera, clock |
| `blocked` | data collision for `room`/`mixue` (maps/*.json, proven identical), else OG | polygon collision + NPC solids |
| `nearest` / `interact` | OG | hotspots → `ZW.interactions` |
| `dsSwitch` | releases the map's art, then OG | `ZW.world.enter(id)` |
| `chooseTravel` / `runMotorTransition` | release the art on choice; the motor transition waits for it | same, for world maps |

Leaving a world map through any OG path (travel menu → room) is detected on the next `update`; the canvas returns to 1536×1024 and the HUD hides.

## Coordinates, camera and viewport

- **World units = plate pixels.** Descriptors are in world units. Plates can be any size and are split into chunks ≤ 4096².
- **Viewport:** logical height 1024. Width follows the canvas element's real aspect ratio on world maps (1536 on desktop, 601 in iPhone portrait, 2246 in landscape), so phones are filled instead of letterboxed. The backing store is at most 2× for HiDPI.
- **Camera:** centre-based with a dead zone (18% × 16% of the visible area), look-ahead of 48 units in the walking direction, frame-rate-independent smoothing (`1 − e^(−6·dt)`), zoom smoothing, clamping to `bounds`, and centring when the map is smaller than the view. Positions snap to device pixels to avoid shimmer. The default zoom is 1 (desktop) and 1.25 (touch). In dev/debug mode `+`/`-`/`0` and the mouse wheel change zoom, and the zoom is saved per map.
- OG maps keep their fixed full-screen camera: they *are* world maps whose size equals the viewport.

## Collision and movement

Feet box 34×22 at (−17, −19) from the anchor. Rules: the box must be inside a `walkable` shape; being strictly inside a `passage` frees it; overlapping a `blocker` blocks it. Shapes are rects or polygons. Movement is axis-separated, so the player slides along walls. Click/tap-to-walk uses 8-direction A* (16-unit cells, corner-cutting prevented) with line-of-sight smoothing.

## Rendering order (world maps)

1. Background colour, then the visible part of each plate chunk (source-rect clipped).
2. Y-sorted draw list: player (feet y), NPCs (feet y), foreground pieces (`baseline`). Plate-cut foregrounds are pre-rendered once per map into offscreen canvases.
3. Tap feedback, debug world layer.
4. Screen space: interaction prompt, dialog (top on touch devices, bottom on desktop), debug panel. The HTML HUD sits above the canvas.

The player is drawn by the OG `drawPlayer` chain, so outfits, gestures and the walk atlases behave exactly as on OG maps.

## Interactions

Hotspots are invisible shapes with a `type`. Tapping one walks the player to its `stand` point; E or the A button runs the nearest one in reach. Handlers: `inspect`, `npc`, `door`, `wardrobe`, `mirror`, `makeup`, `computer`, `bed`, `seat`, `cooking`, `pickup`, `minigame`. OG UIs are reused: wardrobe and mirror via `lOpen` in a room context, makeup via `startMakeup`, the laptop via `openLaptop` (its close no longer teleports Zila on world maps), and doors via the OG travel menu. Extend with `ZW.interactions.register(type, handler)` and `ZW.interactions.registerMinigame(id, {start})`.

## Lazy loading

- `asset-gate.js` intercepts `HTMLImageElement.prototype.src` for eight known OG map files (Mixue, D'mentai, Jogja, Sabang backgrounds and sheets). Until their group is released, `complete` is false and `decode()` waits, so the OG readiness checks behave as they would on a slow network.
- A group is released when its destination is hovered, focused or touched in the travel menu, or chosen. The motor transition does not swap maps until the images have loaded, with a 20-second safety timeout and a loading pill after 250 ms.
- World maps load everything in their descriptor on entry. Bromo and Bali were already lazy in the OG code.
- `?lazy=0` disables the gate for comparison.
- Result: initial payload **13.46 MB → 4.68 MB** (117 requests), with no artwork file changed.

## Save

`zila-save-v2` holds `{version, legacy:{9 OG keys snapshot}, world, positions, inventory, flags, clock, settings}`. On first run the OG keys are copied in. They are never deleted or rewritten, and OG features keep using them. Each persist (map exit, 30 s interval, tab hidden, page hide) refreshes the snapshot. `ZW.save.restoreLegacy()` writes back only keys that are missing. A `MIGRATIONS` table handles future versions.

## Debug and dev

- `?debug=1` turns the overlay on. `?dev=1` adds the dev-only travel destination **DEV · Dunia uji kamera**, a 3072×2048 world composed from four existing plates (Jogja, Sabang, Bromo, room) with no new art. F2 or the backtick key toggles the overlay in either mode.
- `?collision=legacy` forces the OG collision functions for comparison.
- `node tools/validate-map.js maps/<id>.json` checks a descriptor against `MAP_ASSET_CONTRACT.md`.

## Known limits (for Batch 01B+)

- Jogja, Sabang, D'mentai and Bromo still use their OG point-based collision code. Their descriptors expose it to the debug overlay. Converting them is a data task, validated with `01-collision-equivalence.js`.
- On OG maps the canvas keeps its 3:2 letterbox, which is required for their fixed art. Only world maps fill the screen.
- State overlays (§9 of the contract) are rendered and the door hook is wired. No map ships overlay art yet; the renderer is checked with a test overlay injected at runtime (`qa/batch-01a/07-state-overlay.js`).
- Seated/lying pose art on world maps comes with the house batch; `bed` and `seat` currently emit a `rest` event and dialog.
- Tested in Chromium (desktop and mobile emulation). Real-device Safari still needs checking.
