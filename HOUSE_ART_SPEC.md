# House art specification

The active design is the [single-bedroom house](HOUSE_SINGLE_BEDROOM.md). The Batch 01B through 01B.2 sections below record earlier artwork and decisions. The former two-bedroom briefs are historical.

## Original bedroom

The [original full frame](assets/kamar/latar-kamar.webp) is the byte-identical 1536 × 1024 WebP from `og-baseline` (`f9785bf316a205d02bfc76f54b97218ebfdd0354`) and matches the [playable release](https://nugrohofebri681-oss.github.io/ZsRoom/). SHA-256 is `6b63912f03eb60a162ec3333583f0e5b533a3f72ac7909d90fbf55650d55fafc`.

The [playable-area crop](art/batch-01b/bedroom-playable.png) is 1146 × 873 RGBA. Its half-open source bounds are `(184, 12, 1330, 885)`. The notes panel overlays the far left edge, so source rectangle `(184, 697, 211, 862)` is transparent in the crop. The PNG keeps decoded pixels at 1:1. The original rug retouch, cats, heart marker, and diegetic lettering are visible in the reference.

- Camera is an elevated frontal cutaway. Rear and floor edges read almost horizontal. Furniture shows frontal faces and tops. The low foreground sill keeps the floor readable.
- Cocoa wood, dusty rose textiles, and plum shadows dominate. Amber lamps and fairy lights warm the edges, with a deep indigo city window and lavender mirror highlights.
- The bed is about 200 px wide and 310 px deep in projection. The vanity is about 210 px wide and the wardrobe about 240 px. Most large furniture hugs the perimeter, leaving a broad central rug.
- The classic Zila walk sprite under `assets/bersama/zila-klasik-down-1.png` is drawn at about 95 px tall. At equivalent zoom, preserve the relationship among her height, door openings, seats, and furniture. Leave more clear floor by enlarging the world footprint.

## Proposed layout

A roughly 11 × 9 m single-storey residential footprint with a shallow front terrace. Diagram orientation follows the camera. Column widths are schematic.

```text
                              BACK / TOP
 +----------------+---------+-----------------+-------------+
 | Zila bedroom   | Bath    | Second bedroom  | Kitchen     |
 |       D        |    D    |        D        |    D      O |
 +-------+--------+----+----+--------+--------+----+--------+
 |                    Continuous cross-hall                |
 +------ O ----------- O ------------ O ----------- O -----+
 | Guest living   | Entry       | Family room  O  Dining  O|
 +----------------+------ D -----+--------------------------+
                   Small terrace
                              FRONT / BOTTOM
```

`D` marks a door with a visible clear threshold and `O` an open connection. The far-right openings connect kitchen and dining. The entry connects to the hall, guest living and family room through the hall. The family room also opens to dining. Both bedrooms and the bath have separate access from the hall. Reserve around 1.2 m for the hall and busy dining circulation, and around 0.9 m for doorway clear widths as drawing targets. Keep door leaves, chair backs, and stools out of the passage centerline.

### Illustration

Draw one continuous background with all architecture, static furnishings and decorations. Use the reference's textured outlines, worn timber, soft pools of light, and fabric detail. Concentrate the dusty rose in Zila's room and carry warm cream, sage and honey into the shared rooms. Keep framing and foreground wall cut heights consistent across the entire house. The map should be free of interface elements, lettering, and baked characters. Keep clear walking lanes and readable openings visible at reduced zoom. Target a 4096–6144 px long edge for a future approved master when native detail supports it.

### Generation prompt

[Exact V1 ImageGen prompt](art/batch-01b.1/prompts/v1.txt).

## Artwork review

[Open the full house concept](art/batch-01b/house-concept.png) or [compare the three views at a glance](art/batch-01b/art-comparison.webp).

![Original full frame, native-scale crop, and generated house concept](art/batch-01b/art-comparison.webp)

ImageGen produced a native 1536 × 1024 PNG with the bedroom crop as its visual reference. This is an artwork review concept. The 4096–6144 px production master remains pending. The comparison downscales the three images for display.

The concept carries over frontal furniture, rose bedroom textiles, the lit vanity and the warm lamps against blue windows. All proposed rooms are present in one illustration, along with the front terrace and cross-hall. The enlarged footprint makes bedroom furniture smaller in the full-house view. Use the original 66 × 95 sprite frame for scale checks at room zoom in production.

Before production, add a visibly passable threshold from the cross-hall to the guest living room, open or reposition the family-room threshold currently behind the TV cabinet, and check chair clearances at the dining table at sprite scale. The entrance is pictured with its door closed. Confirm how its threshold will read in the approved art. Pause here for composition and layout approval.

## Batch 01B.1 · Expanded footprint

The V1 artwork remains available at its original path and as [house-concept-v1.png](art/batch-01b.1/house-concept-v1.png). The approved art direction carries forward into three camera studies. The shared target footprint increases from roughly 11 × 9 m to 12.8 × 10.4 m including the terrace. Room widths and depths increase around human-sized furniture. The whole house is visible in review art. Future play frames only the nearby environment in a scrolling viewport.

```text
BACK
[Zila bedroom]   [Bath]        [Second bedroom]   [Kitchen]
       door        door              door            opening
==================== continuous cross-hall =================
      opening     opening           opening          opening
[Guest living]  [Vestibule]    [Family room] <--> [Dining]
                   open door                       ^ Kitchen
                 [Terrace]
FRONT
```

Keep the cross-hall about 1.4 m clear, main openings about 1 m clear and kitchen prep and dining approaches about 1.2 m clear as design targets. Maintain the normal-size bed and seats while moving fixtures to room edges. Move the TV to the front of the family room and leave its back opening and eastern connection clear. Front terrace access should read through the threshold to the entry and the cross-hall. The rear rooms need distinct access gaps. Confirm that the hall and thresholds provide passing space at character scale.

The OG composition uses near-parallel horizontal edges, upright furniture façades and a low front cutaway, with deep floor areas and layered wall props. Indigo city views, amber bulbs, rose fabrics, timber grain, photo collages and books give the bedroom its character. Preserve those details at equivalent room zoom. Use quieter furnishings in shared rooms so floors and doorways read clearly.

Layer A is one illustration of all static elements. Extract Layer B occlusion masks from the approved pixels where foreground objects cross character paths. Defer Layer C state artwork and Layer D individual gameplay items until the composition is approved. See the [camera exploration](HOUSE_CAMERA_EXPLORATION.md), [scale validation](HOUSE_SCALE_VALIDATION.md) and [artwork review](HOUSE_ART_REVIEW.md).

## Batch 01B.2 · Perspective reset

The Batch 01B.1 house studies are archived as review references following user feedback. The current checkpoint is three original bedrooms with a steeper floor-first RPG camera. The [updated art-direction proposal](HOUSE_RPG_ART_DIRECTION.md) records the comparison, scale review and recommended direction for approval.
