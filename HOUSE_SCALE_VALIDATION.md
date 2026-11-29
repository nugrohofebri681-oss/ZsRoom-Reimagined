# Batch 01B.1 · Character scale and viewport validation

The original walk frame [zila-klasik-down-1.png](assets/bersama/zila-klasik-down-1.png) is 66 × 95 px and displays at about 95 px tall in the OG room. The OG bed is about 200 px wide in projection. The house studies depict that recognizable bed at a smaller whole-map scale. We use one common preview scale across the candidates based on that width relationship.

The preview keeps the original pose and aspect ratio, with nearest-neighbor sprite resampling. Each image uses the same 480 × 300 map-pixel viewport at 1:1 and a single preview sprite. The original sprite touches the selected point with its feet. Viewports near the perimeter are clamped to the map edge. This visual check uses still images, so it cannot establish collision, passing distance during movement, frame pacing, or usable target sizes on specific phones.

| View | Artwork |
| --- | --- |
| Candidate A · seven room views | [Scale preview](art/batch-01b.1/scale-a-og.webp) |
| Candidate B · seven room views | [Scale preview](art/batch-01b.1/scale-b-balanced.webp) |
| Candidate C · seven room views | [Scale preview](art/batch-01b.1/scale-c-exploration.webp) |
| Same viewport across all candidates | [Shared rooms](art/batch-01b.1/comparison-shared-rooms.webp) · [Bedroom, hall and terrace](art/batch-01b.1/comparison-private-and-hall.webp) |

Use equivalent camera zoom for all three candidates. Read the hallway in terms of side-by-side feet space, the seats and bed by adjacent standing space, the worktops by height and clear approach, and the windows and wardrobe by their relation to the upper body. Door gaps and nearby furniture should remain legible in the landscape viewport even when the rest of the house is offscreen. For a future narrow viewport, follow the character and retain room to see the next turn.

## Observed proportions

The generated Zila bed is roughly 120–130 px wide across A–C, compared with about 200 px in the original. Applying that ratio to the 95 px original sprite gives a reference range of 57–62 px. A shared 42 × 61 px review frame keeps the sprite directly comparable. The baseline 34 × 22 px collision footprint would be roughly 22 × 14 px at that ratio. This is a visual yardstick. It does not set the new engine's collision dimensions.

In all three bedroom crops Zila reads at a similar scale against the desk chair and rug. The standing height also reads consistently beside dining chairs and kitchen worktops. The common crop shows one to two nearby room edges rather than the whole building. The kitchen aisle and center hall have clear standing areas in each view. Fixture access near the fridge, dining chair backs, guest sofa ends, and the dressing mirror still needs a route check after the composition is fixed. Candidate A's guest room sample stands inside the room even though its direct hall entry is visually blocked.

| Sample | A feet (x, y) | B feet (x, y) | C feet (x, y) |
| --- | --- | --- | --- |
| Zila bedroom | 365, 410 | 352, 398 | 342, 390 |
| Guest living | 345, 948 | 303, 653 | 272, 650 |
| Family room | 860, 687 | 887, 661 | 870, 671 |
| Kitchen | 1170, 423 | 1167, 420 | 1163, 418 |
| Cross-hall | 664, 582 | 660, 543 | 657, 554 |
| Dining | 1049, 819 | 1050, 783 | 1043, 771 |
| Terrace | 585, 1095 | 604, 1096 | 599, 1091 |
