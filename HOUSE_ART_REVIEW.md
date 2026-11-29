# Batch 01B.1 · Artwork review

[Original bedroom and V1 comparison](art/batch-01b/art-comparison.webp) · [Preserved V1](art/batch-01b.1/house-concept-v1.png) · [Full-house camera comparison](art/batch-01b.1/comparison-full-house.webp) · [Scale validation](HOUSE_SCALE_VALIDATION.md)

The candidates retain the recognizable rear bedroom composition, lamp-lit timber, rose fabric and indigo windows. The expanded plan gives the shared rooms their own floor area, and the front terrace connects to the entry. Each render contains all requested rooms, fixed furniture, and architectural details in a single image. Characters appear only on the scale-review sheets.

## Candidate results

| Study | Native PNG | Visual and circulation evaluation |
| --- | --- | --- |
| A · OG | 1391 × 1131 | Strongest emphasis on frontal furniture and window detail. The guest hall opening reads as a window wall behind the sofa, so the guest room lacks a reliable entrance. The family TV is clear of the hall opening. The dining shortcut passes a short wall return. |
| B · Balanced | 1392 × 1130 | Distinct room thresholds and a readable continuous hall. The guest threshold opens onto the back of the sofa, with a plant reducing the right-hand bypass. The family hall opening is clear. The dining passage and kitchen prep lane are visible, with clearance beside the sideboard still to verify. |
| C · Exploration | 1391 × 1131 | Best view of the family entry, dining connection and central routes at the shared crop scale. The kitchen and second bedroom have clear central floor. The guest threshold is visible and wider than B's, though the sofa, end table and plant should move to open a continuous side aisle. |

All three show Zila’s room, the second bedroom, bathroom, guest lounge, family room, kitchen, dining area, hall, entry and terrace. Each has a visible open entry and recognizable access to the rear rooms. A is the only candidate with a visibly unresolved room threshold. In B and C, the guest entry is distinguishable but the route into the seating area remains uncertain. All three place the TV outside the family hall mouth, but the screen appears to face the cutaway rather than the seats. Rotate it toward the sofa during composition refinement without returning it to the hall opening. Inspect narrow areas around dining chair backs, sideboards and the kitchen fridge before approving interaction anchors.

## Recommendation

Advance **Candidate C · Exploration** for user approval. Its rendered door gaps, hall and family-to-dining path are the easiest to trace at the shared character scale. It retains the original bedroom furniture profiles and detailed fabrics, with enough visible floor around the character to anticipate turns in a scrolling mobile viewport. That combination also suits pedestrian paths, storefront entrances and larger interiors. B is a good alternative if the furnishing detail and closer framing are preferred. The angle difference in these renders is too small to validate a precise camera setting. The recommendation reflects the composition and local views actually produced. Final selection remains pending.

## Production capability

ImageGen generated the full scene in one pass for each camera using the same two image references. The candidate PNGs preserve the native generated files. Review sheets use Pillow to add labels and arrange small copies of the full scenes or native-scale viewport crops. Only the sprite is resized in the viewport crops. See [camera exploration](HOUSE_CAMERA_EXPLORATION.md) for the exact prompts. Generated furniture positions and projected angles retain some variation. Collision, occlusion and mobile behavior need to be checked in the engine once there is approved artwork.

After approval, use the chosen full scene as the composition reference and lock doorway and furniture geometry before testing native regional refinement or outpainting. Keep overlap between neighboring regions and compare seam lighting, floorboard alignment, edge detail and sprite scale in local views. Evaluate a true-detail 4096–6144 px long-edge master only after those checks. Stop this batch at the camera and composition decision.
