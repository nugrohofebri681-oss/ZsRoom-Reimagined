# Art Direction — OG+ Hybrid HD2D

Status: **adopted for Batch 01 onward**. Batch 00 produced no new art.

## 1. Principle

> Keep the original. Add depth, not replacements.

The original ZsRoom look is the brand: warm, dense, cosy pixel-painted scenes in a ¾ top-down view, with pink/maroon interiors, lantern-gold evenings and saturated travel postcards, plus chibi Zila and Febri. OG+ Hybrid HD2D keeps every one of these and adds HD-2D *presentation* on top: layering, light, depth and motion. It does not change the illustration style.

## 2. Scene model: illustrated plates, not tile kits

Each map is one **complete illustrated scene (a "plate")**. Architecture, furniture, decor and environmental objects are painted into the plate. Every existing `latar-*.webp` / `map.webp` is already a plate and stays canonical.

A scene is assembled from these layers, back to front:

| # | Layer | Source | Notes |
|---|---|---|---|
| 0 | **Base plate** | existing background art | Never re-drawn in Batch 01. 1536×1024 logical. |
| 1 | Ambient overlays | optional, small | Light pools, window glow, steam, water shimmer, as additive/alpha sprites or canvas gradients |
| 2 | Actors | character sprites | Y-sorted with layer 3 |
| 3 | **Foreground masks** | cut-outs *derived from the plate* | Pixels of the plate that must cover the actor (plant fronts, counter fronts, table tops, door frames). Same pixels, cut and alpha-masked, so they add no new art. |
| 4 | Selective state overlays | individual assets | Only where the object changes state (door open, lamp on, item taken) |
| 5 | Post / grade | canvas | Time-of-day tint, vignette, bloom-ish glow (already used in Bromo/Uluwatu) |
| 6 | UI | HTML | HUD, dialogue, menus |

Invisible data (no art) lives alongside the plate:
- **Collision polygons** for the walkable area and blockers.
- **Interaction hotspots**: invisible polygons/rects with an id, prompt anchor and stand-point.
- **Depth lines** (y-sort thresholds) for each foreground mask.

## 3. What gets an individual asset

An object is produced as a separate asset **only if it is required for real interaction, animation, customization, inventory or gameplay**:

| Area | Individual assets | Stays baked in the plate |
|---|---|---|
| Wardrobe | clothes, bags, accessories (inventory/outfit items, paper-doll layers) | the wardrobe cabinet, hangers, shelves |
| Makeup table | each cosmetic and tool (12 already exist: `kamar/makeup-*.webp`) | the vanity, mirror frame, lights |
| Kitchen / food maps | ingredients, dishes, utensils that are picked, cooked or served | counters, ovens, shelving |
| Computer | app icons/windows (HTML) | the desk, laptop body |
| Doors | open / closed (and in-between) frames as a state overlay | the wall and frame |
| Characters | all sprites and animations | n/a |
| Mixue / D'mentai | menu items carried or eaten (3 Mixue items exist) | shop interior |

**Do not** rebuild beds, shelves, plants, rugs, walls or windows as modular pieces. If an item only needs to *hide* the player, it becomes a **foreground mask cut from the plate**, not a new asset.

## 4. Identity rules (hard constraints)

1. Original characters are not redesigned. Zila's face, hair (long brown with pink bows), proportions and outfit designs and Febri's design are locked. New frames must be traced or derived from existing frames.
2. Palettes stay per map: Room is rose/maroon/wood with warm lamp light; Mixue is candy pink/white; D'mentai is red/wood/lantern; Jogja is dusk gold/terracotta; Sabang is turquoise/sand; Bromo is pre-dawn violet to gold; Bali uses the per-stop palettes.
3. Perspective stays ¾ top-down at the existing camera angle. Do not convert scenes to side-view or true isometric.
4. Outlines and shading follow the plate. New overlays must match the plate's pixel density at its display scale.
5. No placeholder geometry ships. Debug rectangles exist only behind `?debug=1`.
6. Text stays in Indonesian, with the existing casual tone.

## 5. Character scale and density (unification target)

At baseline, Zila appears at different densities (true 95 px pixel art in the room, downscaled 330 px painterly sprites elsewhere). The target is:
- One **display height per map** documented in the map's data (room 95 px, travel maps about 95–100 px today).
- Prefer sprites whose source resolution is an integer multiple of the display height (1× or 2×/3× downsample) to avoid shimmer.
- Do not mix nearest-neighbour and smooth filtering on the same character within one map.
- When new frames are needed, derive them from the existing atlas of that outfit/map.

## 6. HD-2D presentation features (allowed)

- Y-sorted actors with plate-derived foreground masks (walk behind counters, plants and door frames).
- Soft contact shadows (already present as an ellipse).
- Light overlays: lamp pools, neon glow, sunrise/sunset grading (Bromo and Uluwatu already do this).
- Subtle ambient motion: steam, curtains, water shimmer, fireflies (Bali already has light motes), always gated by `prefers-reduced-motion`.
- Optional gentle depth-of-field or vignette on UI-heavy moments only.

Not allowed: 3D engine migration, re-painting plates in a new style, parallax that breaks the single-plate composition, or AI-regenerated versions of the existing characters.

## 7. File conventions (for Batch 01+)

```
assets/<map>/latar-<map>.webp           base plate (existing, unchanged)
assets/<map>/fg-<name>.webp             foreground mask cut from the plate
assets/<map>/ov-<name>[-<state>].webp   state overlay (door-open, lamp-on)
assets/<map>/item-<name>.webp           interactable/inventory item
maps/<map>.json                         polygons, hotspots, depth lines, spawns
```

Each new asset records its source (plate crop rect or source sprite) in `ASSET_REQUIREMENTS.md`.
