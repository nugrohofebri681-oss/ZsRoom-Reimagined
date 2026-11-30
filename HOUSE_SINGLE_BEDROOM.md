# Zila’s single-bedroom house

The [warm interior revision](art/single-bedroom-house-warm/README.md) is the current artwork for review and future handoff. The original plate linked below records the preceding palette.

The current room program has one bedroom, Zila’s, and one bathroom. The rest of the footprint goes to the guest living room, family room, kitchen, dining area, circulation, front terrace, and garden. The [top-down RPG bedroom](art/batch-01b.2/bedroom-pixel.png) guided the camera, materials, and warmth of the complete house.

[Native source PNG](art/single-bedroom-house/house-source.png) · [WebP plate](art/single-bedroom-house/plate-0-0.webp) · [Art comparison](art/single-bedroom-house/art-comparison.webp) · [Zila scale preview](art/single-bedroom-house/scale-preview.webp) · [Generation prompt](art/single-bedroom-house/generation-prompt.txt)

## Scene construction

The source is a complete illustrated scene with static furniture, architecture, rugs, plants, and decorative objects drawn in place. The plate follows the north-up, steep top-down camera from the bedroom study. Low partition bands keep thresholds and nearby floors visible. The rose textiles, warm pools of light and timber detail identify Zila's home in the expanded layout.

## Circulation and interactions

The terrace leads to the vestibule and cross-hall. The cross-hall serves Zila’s bedroom, bathroom and shared rooms. Kitchen, dining and family function as a shared route at the east end. Furniture approaches should come from the clear side of each object, with feet clear of its actual floor footprint.

| Area | Approach landmarks and foreground candidates |
| --- | --- |
| Zila’s bedroom | Bed from its open side, wardrobe and vanity from their clear fronts, computer from beside the chair, bookshelf from its exposed face. Check the bed footboard, wardrobe, shelving and vanity stool for overlap. |
| Guest living | Follow the hall opening to the clear edge of the seating group. Use separate approach points for the sofa and chairs. |
| Family room | Approach seats and television from the interior, away from the main passage. Check sofa backs, console, plants and table edge for overlap. |
| Kitchen and dining | Put sink, range, worktop and fridge anchors along the clear kitchen aisle. Approach dining seats from outside the chair ring and keep the through lane clear. |
| Hall, bath, terrace and garden | Keep feet anchors inside each threshold on both sides. Use the open side of any window for inspection. Review door jambs, wall ends and plants for foreground extraction. |

## Engine handoff

Claude’s [map asset contract](https://github.com/nugrohofebri681-oss/ZsRoom-Reimagined/blob/7ef22e09122b264254520d3c1ca779850acdd305/MAP_ASSET_CONTRACT.md) defines 1× coordinates from the plate’s top-left, a 95-unit sprite, a 34 × 22 feet box, 60-unit door openings and 48-unit clear circulation gaps. The scale preview places the original 66 × 95 walk frame on the plate at native size in matching 480 × 280 crops. Use it as a visual check for route width, approach positions and relative proportions. Runtime route connectivity, movement, occlusion, and camera framing remain untested.

This package supplies the PNG source and a WebP plate at quality 92. The WebP keeps the same pixel dimensions and is a single chunk for handoff. It has no map registration. The map descriptor, collision, foreground masks, changing door and furniture states, and interactive item art belong to engine integration or later content work.

## Artwork validation

The final image shows one bedroom and one bed, a bath, a wide east–west hall, both living areas, a roomy kitchen, four-seat dining, a central front passage, a paved terrace and a planted garden. The kitchen and dining share the unobstructed east end of the hall. The family room has a wide north entrance with the television and sofa on opposite side walls, and the guest living entrance opens toward its seating group. The illustration was checked for baked interface, room labels, markers, and characters.

Approximate source-pixel threshold centers are (360, 423) for the bedroom, (798, 421) for the bath, (1215, 423) for the kitchen, (312, 548) for guest living, (900, 547) for family, and (615, 844) for the terrace. The bedroom, bath, kitchen, and guest thresholds each show roughly 75–90 px of open width. The family hall opening is roughly 140 px wide. The side shortcut from family to dining near (1108, 626) has only about 45 px between the wall returns. Use the hall as the primary route and widen or validate the shortcut before treating it as a contract-compliant passage.

The two ImageGen passes produced a 1536 × 1024 native illustration. The second pass cleared the family room’s hall entrance and added its side connection. The final source PNG keeps the native generated dimensions, and the single WebP plate is about 0.56 MB. The 4096–6144 px detail target remains open. The scale preview shows that Zila’s original sprite reads large beside the bed and dining chairs at the current map scale. Set a consistent world scale and verify collision clearances when preparing a larger scrolling plate.
