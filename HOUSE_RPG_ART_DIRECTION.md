# Batch 01B.2 · Top-down RPG art direction proposal

The Batch 01B.1 camera studies were declined. Their house concepts remain available as a visual record. This checkpoint explores the bedroom first, with distinct layouts and rendering approaches. House production follows approval of the new perspective and art direction.

[Bedroom comparison](art/batch-01b.2/comparison-bedrooms.webp) · [OG and prior house comparison](art/batch-01b.2/comparison-og-and-house-studies.webp)

## Visual direction

Use a steep, north-aligned RPG camera and a consistent floor plane. Treat 65–75° from horizontal as a drawing target. The practical test is whether the floor and furniture tops dominate, walls read as short boundary bands, and the player can see the next bend or doorway at gameplay zoom. Maintain parallel plan axes. Use low wall or roof cutaways where they reveal the route. Keep facing edges readable enough to recognize wardrobe doors, vanity mirrors and bookshelves.

Preserve Zila’s identity through rose textiles, warm amber light, blue evening accents, personal photos, books and plants. Place detailed textures on horizontal surfaces and use small contact shadows to clarify furniture footprints. Keep high-contrast decoration off door thresholds and main movement lanes. The original room provides a color and atmosphere reference. The new layouts use freshly generated room geometry.

## Scene production

Illustrate architecture, static furniture, flooring, plants and wall decor together. Once approved, derive foreground masks from existing art where a sprite crosses a tall object's visible silhouette. Produce dynamic graphics only for changes such as doors, wardrobe state or screens, and individual artwork for actual gameplay items, inventory, collectibles, interactions and character animation. A single static scene anchors all of those layers.

## Scale and camera review

The source walk frame is [66 × 95 px](assets/bersama/zila-klasik-down-1.png). The camera sheets use it at that native size, at the feet anchors documented below. All comparisons within the same framing use equal crop dimensions and map pixels. Full-room boards scale each entire room for presentation. The standalone comparison strips show native-pixel crops. The separate review sprite has its original upright/front-facing projection and shading, so use the previews to assess where the higher environment camera exposes a mismatch. The mobile strip is a 20:9 composition test. Controls, collision, touch reach and character animation are outside this static test.

[Medium framing](art/batch-01b.2/comparison-medium.webp) · [Wide framing](art/batch-01b.2/comparison-wide.webp) · [Landscape mobile](art/batch-01b.2/comparison-mobile.webp)

## Future world

Carry the same north alignment, curb and doorway visibility, sprite-to-world scale, and short projected wall heights into the rest of the house. Batuphat and Lhokseumawe can use readable sidewalks and storefront entrances, with Unimal campus routes distinguished by vegetation and paving. Indomaret, malls, cafés and restaurants need legible aisle openings and counter fronts. Sabang, Yogyakarta, Bromo and Bali should carry local identity through ground materials, vegetation, rooflines and landmarks while preserving continuous routes. Test exterior façades with low occlusion in narrow gameplay views. The same perspective can support all those settings. This checkpoint reviews bedroom artwork only.

## Generation and production limits

Each bedroom was generated independently with ImageGen from text using an identical camera brief and a different composition and treatment. The candidate PNGs retain the native generated files. Review sheets use Pillow for contact sheets, unscaled crop extraction and a separate sprite composite. Full-scene thumbs use Lanczos reduction. The native artwork contains no sprite composite. The prompt target describes appearance, and the generated images do not expose calibrated camera angles.

After artwork approval, lock furniture and door scale against a representative character frame. A production master needs consistent scene-wide illumination, clean local detail and foreground masks at tested crossing points. Verify those at equal local zoom while expanding the selected direction to the house.

## Character scale and projection findings

On these native canvases, the 95 px frame looks small beside the beds and doors. The [scale sensitivity board](art/batch-01b.2/comparison-scale-sensitivity.webp) holds art, viewport, pose and feet placement constant. The second row uses a 106 × 152 px nearest-neighbor enlargement of the same sprite, a 1.6× test based on the approximate difference between OG and new projected bed lengths. The different views and bed shapes make this a coarse reference. It suggests the scene can retain more usable texture without forcing the original sprite to read as unusually small. Establish a common world unit before choosing a display scale.

The upright face-on Zila sprite remains readable against all three floors. Her pose reveals more face and less crown or shoulder-top surface than the steeper furniture. That mismatch is strongest in the most overhead regions. Display scale changes affect readability and proportions. A sprite angle decision requires later animation and occlusion review. The source sprite was preserved.

## Candidate review

| Artwork and native image size | Observed camera, navigation, and finish | Preview and prompt |
| --- | --- | --- |
| [A · Classic RPG](art/batch-01b.2/bedroom-classic.png), 1536 × 1024 | Broad center aisle leads from the bottom-center threshold to the bed and shelves, then around the left of the round rug to the vanity, or right to the desk. The side window and open floor read well. The north-facing furniture still has prominent vertical faces, especially the wardrobe. | [Full room and gameplay](art/batch-01b.2/gameplay-classic.webp) · [Prompt](art/batch-01b.2/prompts/classic.txt) |
| [B · Painterly RPG](art/batch-01b.2/bedroom-painterly.png), 1536 × 1024 | The offset entrance opens directly into a broad lane east of the rug. The bed runs left to right and the window bay and rich fabric make this the most atmospheric room. The bay and tall side furnishings expose more vertical surface than the central floor view would suggest. Shrink the bay’s visual height and check the narrow floor strip beside the wardrobe before adapting it to play. | [Full room and gameplay](art/batch-01b.2/gameplay-painterly.webp) · [Prompt](art/batch-01b.2/prompts/painterly.txt) |
| [C · Modern pixel-inspired RPG](art/batch-01b.2/bedroom-pixel.png), 1536 × 1024 | The low rear wall and window strip, broad furniture tops and crisp floor textures establish the steepest read. The lower-left threshold feeds the left aisle, then the rug and the bed aisle on the right. The bookshelf and desk chair approach meet at the west side. The open door leaf and bookshelf share a corner. The wardrobe remains readable by its upper surface and side edge. | [Full room and gameplay](art/batch-01b.2/gameplay-pixel.webp) · [Prompt](art/batch-01b.2/prompts/pixel.txt) |

All three include a bed, wardrobe, vanity with cosmetics, computer desk, bookshelf, plants, personal decorations, window and open entrance. Each has a continuous floor leading into the room. The artwork has no scene characters, HUD, labels, or interaction markers. These are visible checks. A doorway that reads as open in the illustration still needs walkable bounds and foreground treatment.

C was generated a second time after the first pass drew a tall back window and a forward-facing wardrobe. The selected C render uses a shallow window band and turns the tall cabinet faces sideways. The [first-pass prompt](art/batch-01b.2/prompts/pixel-first-pass.txt) is retained in the generation record. The final set contains three native bedroom images with no image enlargement.

| Candidate | Full and wide feet | Medium feet beside bed | Mobile feet near entrance |
| --- | --- | --- | --- |
| A | (705, 598) | (499, 475) | (749, 874) |
| B | (1002, 648) | (823, 430) | (1090, 893) |
| C | (793, 612) | (1110, 740) | (404, 899) |

## Recommendation

Advance **Candidate C · Modern pixel-inspired RPG** for approval. Its low rear wall, sideways wardrobe face and visible furniture tops make it the clearest break from the previous dollhouse view. The distinct woven textiles, amber pools and indigo floor accent give the room character while leaving the walking routes easy to read on a narrow screen. B is the strongest reference for softer materials and lighting, especially for cutscenes or close-up interactions.

Before expanding C into the house, check the entrance and bookshelf corner with the intended movement footprint. Keep the door leaf in view and move it clear of the approach if necessary. Decide whether that door will later change state, then plan a clean base and separate overlay if it does. Validate foreground ordering near the vanity stool, desk chair and bed footboard. Lock the world scale and confirm how the existing sprite reads in motion before settling on a production zoom. The perspective and composition remain pending user approval.
