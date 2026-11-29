# Map & Asset Contract — ZsRoom Reimagined

**Contract version 1** · engine `ZW 01A` · applies to every new map (expanded house, Batuphat, Lhokseumawe, future cities).
Audience: artists and Codex producing plates and assets; engine developers consuming them.
A worked example is in `maps/dev-world.json`. Validate any map with `node tools/validate-map.js maps/<id>.json`.

---

## 1. What a map is

A map is **one complete illustrated scene (a plate)**, plus a **JSON descriptor** that holds the invisible data the engine needs. The plate may be split into **chunks**.

```
assets/<map-id>/plate-<col>-<row>.webp   plate chunks (or a single plate-0-0.webp)
assets/<map-id>/fg-<name>.webp           optional foreground cut-outs (see §8)
assets/<map-id>/ov-<name>-<state>.webp   optional state overlays (see §9)
assets/<map-id>/item-<name>.webp         interactable / inventory items (see §11)
maps/<map-id>.json                       descriptor (this contract)
maps/index.json                          add the id here to register the map
```

- Architecture, furniture and static decoration are **painted into the plate**. Do not deliver them as separate sprites.
- Separate files exist only for things that move, change state, can be picked up, customised or used in gameplay, or that must cover the player (foreground).
- **No UI is painted into a plate.** HUD, prompts and menus are engine HTML. The OG room's painted HUD is a legacy exception.
- `map-id`: lowercase kebab-case, ASCII, e.g. `rumah-lantai-1`, `batuphat-pasar`, `lhokseumawe-waduk`.

## 2. Images

| Property | Requirement |
|---|---|
| Format | **WebP**. Plates: lossy, quality 85–92. Foregrounds, overlays, sprites, items: lossless or lossy **with alpha**. PNG is accepted as a hand-off source only. |
| Colour | sRGB, 8-bit. No embedded colour profiles other than sRGB. |
| Plate size | **Any** width/height. Maps are not assumed to be 1536×1024. |
| Chunk size | Recommended **2048×2048** or smaller. Hard maximum **4096×4096** (mobile GPU texture limit). Chunks tile the plate edge-to-edge with no gaps or overlap. |
| Memory budget | Decoded pixels per map ≤ **16.7 MP** (about 64 MB RGBA), e.g. 4096×4096 or 5760×2880. Larger worlds are split into several maps joined by doors. |
| Download budget | Plate chunks per map ≤ **3 MB** total (recommended); single chunk ≤ 1.5 MB. Maps load lazily, only when entered. |
| Pixel scale | Author at **1×**: one plate pixel = one world unit. A 2× master may be delivered, but the descriptor declares chunk `w/h` in world units and the engine downsamples. |
| Style | Must match the OG identity (see `ART_DIRECTION.md`): ¾ top-down, warm palette, outline weight and pixel density as in the OG plates. |

## 3. World coordinate system

- Origin is the **top-left of the plate**. +x points right, +y points down. **1 unit = 1 plate pixel at 1×.**
- Every coordinate in the descriptor (collision, hotspots, spawns, baselines, characters) is a **world coordinate**. Integers are preferred.
- An actor's position is its **feet anchor**: the point on the floor between the feet.
- The **camera** shows a logical viewport 1024 units tall. Its width follows the screen's aspect ratio: 1536 on desktop (3:2), about 600 on a portrait phone, about 2250 on a landscape phone. Zoom divides that (zoom 1.25 shows 80%). Design plates so that any 600–2250 × 820–1024 window around the player reads well.
- Maps smaller than the viewport are centred, which is how the OG fixed-screen maps behave.

## 4. Character scale

| Thing | World units |
|---|---|
| Zila / Febri / NPC display height (feet to top of hair) | **95** (descriptor `character.height`; must match the OG room) |
| Sprite draw box | x − w/2 … x + w/2, y − 88 … y + 7 |
| Feet collision box | 34 × 22, offset (−17, −19) from the anchor |
| Walking speed | 165 units/s (run × 1.55) |
| Door opening (walkable gap) | ≥ 60 wide; door art about 150–170 tall |
| Corridor / gap between furniture | ≥ 48 walkable |
| Table top height | about 40–45; chair seat about 30–35; bed about 35–40 |
| Interaction reach | 70 from the feet anchor to the hotspot shape (per-hotspot `reach`) |

Characters are never redesigned. New frames are derived from the existing atlases (`motion.json`, `assets/bersama/*`).

## 5. Descriptor (top level)

```jsonc
{
  "id": "rumah-lantai-1",
  "name": "Rumah · Lantai 1",          // shown in the HUD
  "kind": "world",                    // "world" for every new map
  "contract": 1,
  "size": { "w": 3840, "h": 2560 },   // world units = plate pixels at 1×
  "plate": {
    "background": "#08060d",          // colour outside the plate
    "chunks": [ { "id": "0-0", "src": "assets/rumah-lantai-1/plate-0-0.webp", "x": 0, "y": 0, "w": 2048, "h": 2048 } /* … */ ]
  },
  "camera": { "mode": "follow", "zoom": { "default": 1, "mobile": 1.25 }, "minZoom": 0.6, "maxZoom": 2.5,
              "bounds": [0, 0, 3840, 2560], "deadzone": { "w": 0.18, "h": 0.16 }, "lerp": 6, "lookAhead": 48 },
  "character": { "height": 95, "speed": 165 },
  "collision": { /* §6 */ },
  "spawns": { /* §7 */ },
  "hotspots": [ /* §10 */ ],
  "foreground": [ /* §8 */ ],
  "overlays": [ /* §9 */ ],
  "characters": [ /* §11 */ ],
  "travel": { "name": "Rumah", "icon": "🏠", "desc": "…", "message": "Pulang ke rumah" },
  "assets": { "images": [], "audio": ["assets/rumah-lantai-1/ambience.m4a"] }
}
```

`camera.mode`: `"follow"` (default for world maps) or `"fixed"`. `camera.bounds` defaults to the full map.

## 6. Collision

```jsonc
"collision": {
  "mode": "data",
  "feet": { "ox": -17, "oy": -19, "w": 34, "h": 22 },
  "walkable": [ shape, … ],   // the feet box must be fully inside at least one
  "passages": [ shape, … ],   // feet box strictly inside one → free (ignores blockers); use for doorways
  "blockers": [ shape, … ]    // feet box overlapping any → blocked
}
```

A **shape** is either a rectangle `{"x":…, "y":…, "w":…, "h":…}` or a polygon `{"poly": [[x,y], [x,y], …]}`. Both may carry `"id"` and `"note"`.

- Polygons: simple (not self-intersecting), 3–64 vertices, either winding, integer coordinates.
- Walkable areas may overlap. Where two meet, the overlap must be at least 40 units deep so the feet box can cross.
- Outline the **floor footprint** of objects (where legs and bases touch the floor), not their painted silhouette. Tall objects get a footprint blocker plus a foreground mask (§8).
- The OG room and Mixue run on this exact format (`maps/room.json`, `maps/mixue.json`), verified equal to the OG code at 4.7 million positions.

## 7. Spawns

```jsonc
"spawns": {
  "default":    { "x": 770,  "y": 700,  "dir": "down" },   // required
  "from-street": { "x": 1920, "y": 2480, "dir": "up" }       // named entry points used by doors
}
```

`dir` is one of `up`, `down`, `left`, `right`. Each spawn's feet box must be walkable. The engine also stores a `resume` position per map in the save.

## 8. Foreground masks and depth sorting

Actors (player, NPCs) and foreground pieces are drawn in ascending **y-order**: actors by their feet anchor y, foreground by its `baseline`.

- **Actor y < baseline** means the actor is behind: the foreground piece is drawn over them.
- **Actor y ≥ baseline** means the actor is in front.
- `baseline` = the world y where the object's front edge meets the floor.

Two ways to declare a foreground piece:

```jsonc
// A. Cut from the plate at load time. No extra file; the shapes must hug the object's silhouette.
{ "id": "lamp", "mode": "plate-cut", "baseline": 478,
  "shapes": [ {"x":957,"y":287,"w":23,"h":191}, {"poly":[[920,287],[1020,287],[1020,342],[920,342]]} ] }

// B. A delivered cut-out file (preferred for organic silhouettes: plants, trees, chairs).
{ "id": "monstera", "src": "assets/rumah-lantai-1/fg-monstera.webp", "x": 1312, "y": 604, "w": 148, "h": 210, "baseline": 806 }
```

Rules for `fg-*.webp` files:
- They are **pixel-exact crops of the plate** (same pixels, same position) with alpha 0 everywhere outside the object. Never repaint.
- Trim to the object's bounding box; `x,y` is the crop's top-left in world units.
- Contain no floor pixels. Soft edges are allowed only on the object's own outline.
- One piece per occluding object. Group only objects that share a baseline.
- Only objects tall enough to cover a 95-unit character need a mask: wardrobes, shelves, plants, lamp posts, counters' front faces, door frames, trees.

## 9. State overlays (doors, lamps, curtains)

```jsonc
{ "id": "front-door", "baseline": 1240, "state": "closed",
  "states": { "closed": { "src": "assets/rumah-lantai-1/ov-front-door-closed.webp", "x": 1880, "y": 1080 },
              "open":   { "src": "assets/rumah-lantai-1/ov-front-door-open.webp",   "x": 1880, "y": 1080 } } }
```

Overlays are pixel-registered to the plate, WebP with alpha, and sorted with actors by `baseline`. The closed state may be identical to the plate (then omit its `src`). Batch 01A renders overlays (y-sorted with actors) and exposes `ZW.world.setOverlayState(id, state)`. A `door` hotspot with `"data": {"overlay": "front-door"}` shows the `open` state for 350 ms before the transition, then returns it to `closed`.

## 10. Hotspots (invisible interaction areas)

```jsonc
{ "id": "wardrobe", "type": "wardrobe",
  "shape": { "x": 2540, "y": 1188, "w": 255, "h": 218 },   // rect or {"poly":[…]}; covers the object in the plate
  "stand": { "x": 2666, "y": 1434, "dir": "up" },         // walkable point the player walks to, and the facing
  "reach": 70,                                            // optional
  "data": { … } }                                         // type-specific
```

Clicking or tapping the shape walks the player to `stand` and runs the handler. Pressing E or the A button runs the nearest hotspot within `reach`.

| `type` | `data` | Behaviour (Batch 01A) |
|---|---|---|
| `inspect` | `lines[]` | dialog |
| `npc` | `name`, `lines[]` | conversation |
| `door` | `to` (map id) + `spawn`, or `travelMenu: true` | map transition or OG travel menu |
| `wardrobe` | — | OG wardrobe / outfit UI |
| `mirror` | — | OG mirror UI |
| `makeup` | — | OG makeup scene |
| `computer` | — | OG ZILA-PC laptop (letters and apps) |
| `bed` / `seat` | `lines[]` | rest event + dialog (pose art comes later) |
| `cooking` | `needs[]` (item ids), `gives` (item id), `lines[]`, `missingLines[]` | consumes ingredients, gives the dish |
| `pickup` | `gives`, `qty`, `once`, `lines[]` | adds to the inventory; `once` is remembered in the save |
| `minigame` | `minigame` (id) | starts a registered minigame (`ZW.interactions.registerMinigame`) |

New types are added in code with `ZW.interactions.register(type, handler)`. Artists only choose `type` and fill `data`.

## 11. Characters, items and other interaction assets

**NPCs / characters on a map**

```jsonc
{ "id": "bu-sari", "name": "Bu Sari", "sheet": "assets/bersama/sprite-npc.webp", "rect": [1113, 26, 273, 474],
  "height": 95, "x": 452, "y": 560, "solid": { "w": 56, "h": 38 } }
```

`rect` is the source rectangle in the sheet (feet at its bottom edge). `solid` makes the NPC block the player.

**Items** are registered in `data/items.json`:

```jsonc
{ "id": "nasi-goreng", "name": "Nasi goreng", "category": "food", "icon": "assets/items/item-nasi-goreng.webp" }
```

- Icon: WebP with alpha, 128×128 canvas, object centred with 8 px padding, drawn in the plate's style.
- Categories: `food`, `ingredient`, `cosmetic`, `clothing`, `accessory`, `bag`, `collectible`, `tool`.
- Clothing, bags and accessories for the wardrobe additionally need paper-doll layers. Their spec arrives with the wardrobe batch; until then, deliver icons only.

**Audio**: `.m4a` (AAC) or `.mp3`, 44.1 kHz, loudness about −16 LUFS for ambience, listed in `assets.audio`. It loads with the map, never at boot.

## 12. Loading

Everything a world map lists (chunks, `fg`, overlays, character sheets, audio) is downloaded **when the map is entered**, or prefetched when the player hovers or taps its destination. Nothing from a new map may be referenced by `index.html` or loaded at boot. The initial payload budget is **≤ 5 MB** (currently 4.68 MB).

## 13. Delivery checklist

- [ ] Plate chunks ≤ 4096² (recommended 2048²), tile exactly, sum ≤ 3 MB, sRGB WebP.
- [ ] No UI or text painted into the plate (signage inside the world is fine).
- [ ] `maps/<id>.json` passes `node tools/validate-map.js maps/<id>.json`.
- [ ] Every spawn and hotspot `stand` is walkable; walkable areas connect where intended.
- [ ] Foreground pieces exist for every object a character can walk behind, with correct baselines.
- [ ] Character scale is checked: put Zila (95 units) next to doors and furniture in a mock-up.
- [ ] New items have 128² icons and entries in `data/items.json`.
- [ ] The map is in `maps/index.json` and has a `travel` entry, or a door leads to it.
