# Asset Requirements — OG+ Hybrid HD2D

Batch 00 status: **no assets produced** (by design).

> **Batch 01A update:** the technical format for every new map and asset (sizes, coordinates, collision, hotspots, spawns, foreground masks, overlays, items) is now defined in `MAP_ASSET_CONTRACT.md`, which takes precedence over the file conventions below. The batch numbers in §3 follow the updated `GAMEPLAY_ROADMAP.md`: the expanded house is Batch 02 (art by Codex), and inventory and customisation are Batch 03. This file defines what *may* be produced in later batches and what already exists, so that mass production does not start before it is needed.

## 1. Existing assets (baseline inventory)

| Folder | Files | Contents |
|---|---|---|
| `assets/kamar/` | 53 | room plate; 3 interaction poses (desk/vanity/bed); 6 outfits × 4 directional stills; 6 room walk atlases; cat/scroll/sleep 2-frame loops; 12 makeup tool icons |
| `assets/bersama/` | 38 | Zila classic walk (16 PNG frames), Zila travel walk (12), 6 action poses, Febri sheet + walk atlas, NPC sheet |
| `assets/mixue/` | 5 | plate + 3 menu items |
| `assets/dimsum/` | 3 | plate + seated/ordering NPC sheet |
| `assets/jogja/` | 11 | plate, seated couple scene, 4 photo-booth cards, 4 spot scenes |
| `assets/sabang/` | 29 | plate, arrival scene, beach walk (12), 6 beach action poses, 4 photo cards, 4 spot scenes |
| `assets/bromo/` | 40 | plate, road, 3 outfit sets × 2 people × 4 dirs, 3 walk atlases, 6 couple photos, 4 spot scenes |
| `assets/bali/` | 45 | 3 plates, 3 × 2 people × 4 dir stills, 3 walk atlases, 6 postcards, 5 spot scenes, 3 unused SVGs |
| `assets/media-surat/` | 2 | letter video (mp4) |
| `surat/` | 11 | 10 letter/app HTML pages |

All of these are **locked originals**. Edits must be new files, never overwrites.

## 2. Asset classes and when they are allowed

| Class | Allowed when | Source | Spec |
|---|---|---|---|
| **Foreground mask** `fg-*` | an actor must pass behind part of a plate | cut from the plate (no repaint) | WebP with alpha, same scale as plate, records crop rect + depth line y |
| **State overlay** `ov-*-<state>` | the object visibly changes (door, lamp, curtain, drawer) | painted to match plate, registered to exact plate coords | WebP alpha; frames listed in map JSON |
| **Item** `item-*` | used in inventory, customization, cooking, eating or carrying | new art in the plate's style | 128 px icon + in-world sprite at the map's display scale |
| **Character frames** | a new animation or pose is required | derived from the existing outfit atlas | atlas + `motion.json`-style rects; same display height as the map |
| **Ambient FX** | adds life without changing composition | small sprites or procedural | must respect `prefers-reduced-motion` |
| **UI** | HUD or menus | HTML/CSS first; bitmaps only for frames matching painted HUD | aligned to plate HUD frames |
| ~~Modular furniture/architecture~~ | **not allowed** | n/a | furniture stays in the plate |
| ~~New map plates~~ | **not in Batch 00/01** | n/a | requires explicit approval |

## 3. Planned requirements (not yet approved for production)

### Batch 01: none
Engine-only. Data files (`maps/*.json`) are not art.

### Batch 02: Room (first art batch, small)
| ID | Asset | Class | Why |
|---|---|---|---|
| R-FG-01..05 | desk chair front, bed footboard, front plants ×2, coffee table front | fg (plate cut) | walk-behind |
| R-FG-06 | door frame | fg (plate cut) | exit animation |
| R-OV-01 | door open frames (2–3) | state overlay | door animation |
| R-OV-02 | lamp/nightstand light pool on/off | state overlay | light state |
| R-UI-01 | hotbar slot highlight / item icons for the existing 5 painted icons | UI | functional hotbar |

### Batch 03: Inventory and customization
| ID | Asset | Class |
|---|---|---|
| W-ITEM-* | clothes, bags, accessories (initial set ≤ 12) | item + paper-doll layers |
| M-ITEM-* | cosmetics (reuse the 12 existing `makeup-*` icons first) | item |
| F-ITEM-* | Mixue (3 existing) and D'mentai menu items | item |

### Batch 04: Travel maps
Foreground masks per map (estimated 3–6 each) and ambient FX. Character density fixes come from existing atlases.

### Future (needs a new design decision)
Kitchen: ingredients, dishes, utensils (item class). Computer apps: UI only.

## 4. Acceptance checklist for any new asset
- [ ] Justified by a row above (interaction, animation, customization, inventory or gameplay).
- [ ] Matches the plate's palette, outline and pixel density at display scale.
- [ ] Characters unchanged in design; derived from existing frames.
- [ ] Registered in the map JSON (coords, depth, state) and listed here with its source.
- [ ] WebP, alpha where needed, size budget: fg/ov ≤ 150 KB each, items ≤ 30 KB.
- [ ] Baseline smoke suite still green; before/after screenshots attached.
