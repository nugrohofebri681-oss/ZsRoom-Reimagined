# Batch 01B.1 · Camera exploration

The studies use the same two image references, [native bedroom crop](art/batch-01b/bedroom-playable.png) and [V1 house](art/batch-01b/house-concept.png), with one shared layout and furniture brief and one camera instruction per generation. The angle values describe visual targets. Estimate the achieved difference from visible floor depth, furniture tops, cabinet fronts, and near-wall projection. The images do not provide camera calibration. Room geometry, individual props, and framing can drift between generations even with the same reference and shared instructions.

| Candidate | Camera target | Full artwork | Exact prompt |
| --- | --- | --- | --- |
| A · OG | About 35°, elevated frontal with strong furniture faces | [Artwork](art/batch-01b.1/house-candidate-a-og.png) | [A](art/batch-01b.1/prompts/a-og.txt) |
| B · Balanced | About 45°, frontal with more visible floor and furniture tops | [Artwork](art/batch-01b.1/house-candidate-b-balanced.png) | [B](art/batch-01b.1/prompts/b-balanced.txt) |
| C · Exploration | About 55°, higher frontal three-quarter for path legibility | [Artwork](art/batch-01b.1/house-candidate-c-exploration.png) | [C](art/batch-01b.1/prompts/c-exploration.txt) |

[Full-house comparison](art/batch-01b.1/comparison-full-house.webp) · [Shared room viewports](art/batch-01b.1/comparison-shared-rooms.webp) · [Bedroom, hall and terrace viewports](art/batch-01b.1/comparison-private-and-hall.webp) · [Original bedroom, crop and V1](art/batch-01b/art-comparison.webp)

## Future map compatibility

| Setting | A · OG | B · Balanced | C · Exploration |
| --- | --- | --- | --- |
| Residential streets and city districts | Rich building fronts and shop windows. Low foreground walls and wide sidewalk cutaways would help show entrances and passing lanes. | Good visibility for pedestrian routes, curb transitions, intersections and accessible shop entrances while preserving recognizable fronts. | Greater road and sidewalk legibility for NPCs. Lower façades reveal routes but reduce space for storefront details. |
| Shops, malls and university | Intimate room detail suits cafés, restaurants, small stores and interior venues. Aisles behind fixtures require careful art composition. | Preserves counter and façade detail with more room to show routes between classrooms, vendors and mall entrances. | Good for atriums, university paths and large interiors. Use distinct floor materials and landmark silhouettes to orient players. |
| Parks, beaches and travel destinations | Strong atmosphere from vertical elements, plant silhouettes and views. Paths behind scenery need generous framing. | Balances foliage, coastal landmarks and visible walkable routes at follow-camera zoom. | Clear route network through parks, beaches and trail systems. Ground patterns and landmarks carry more of the scene identity. |

Use the same character scale conventions and frontal orientation in future scenes. Review outdoor access points as walkable routes at local zoom. This batch includes perspective guidance for future destinations.

The full-house board sets each panel to the same 600 px image width and preserves its native aspect ratio. For judgments about sprite size and furniture relationships, use the viewport boards, which retain equal map-pixel scale. Full-scene framing and observed changes in wall placement affect how much floor appears in each panel.

## Observed perspective

A keeps the strongest original bedroom cues, including the tall furniture fronts and the guest lounge's full curtain and window treatment. B opens up the guest approach and leaves the cross-hall easy to trace, with the cabinetry and upholstery detail still legible. C shows the clearest continuous floor through the hall, family opening and dining connection. C also gives a broader view around the family room and shows more path context around the terrace at the same local zoom. The three outputs stay visually frontal. Their achieved elevation differences are modest and partly confounded by changes in furniture placement, wall cuts, and floor proportions. The renders cannot establish an exact 35° → 45° → 55° change.
