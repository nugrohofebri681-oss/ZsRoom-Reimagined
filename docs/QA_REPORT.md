# P0-A review • 2026-11-28

| Front-view measurement | Zila | Zs |
|---|---:|---:|
| Source sheet px | 1199 × 1312 | 1536 × 1024 |
| Visible source height px after matte cleanup | 602 | 473 |
| Raw height spread across all six views | 1.16% | 1.48% |
| Registered front bounds, width × height px | 62 × 155 | 57 × 160 |
| Estimated shoulder width in review frame px | 31.7 | 37.9 |
| Crown-to-chin head count in candidate | 3.76 | 3.88 |
| Crown-to-chin head count in displayed reference, estimated | 3.46 | 3.82 |
| Printed head count in reference | 4.6 | 4.7 |

**Technical PASS.** Twelve RGBA frames pass the dimensions, transparent bounds, baseline, pivot and width checks. The relative height is 1.032258. The provisional within-turn mean RGB screen passed for both. A shifted frame and a missing frame in a scratch copy triggered the expected failures. See [machine results](../qa/validation.json), [standing comparison](../qa/standing-scale.png) and [directional comparison](../qa/turnarounds.png).

**Artistic REVIEW.** Zila's second candidate restores the exposed light blouse and button-front skirt. The long hair spreads wider around the shoulders, the cardigan has more prominent patch pockets, and the bow sits higher in profile than the reference suggests. Her head occupies a smaller share of total height than in the displayed reference. Zs keeps his pale hood, navy jacket and cargo-pocket placement; his front face reads more symmetrical and the hairstyle more evenly rounded. The source illustrations differ slightly in line texture. Check both full sheets at natural size. Owner approval is pending.

**Rejected.** Zila attempt 01 introduced a dark waistcoat-like layer and lost the front skirt buttons. Preserve only as rejection evidence. The correction was conditioned on the original reference.

Exact original image bytes remain outstanding. Head/chin and shoulder landmarks are estimates, influenced by hair and clothing. Size QA does not adjudicate facial likeness, exact palette matching or suitability for motion. Only neutral standing directions were tested.

## P0-B + P1 verification

The twelve P0-A standing frames pass the original validator. The owner accepted their measured proportions. Four directions × four walk frames per actor give 32 walking frames. Each actor has 12 additional pose frames, including a two-frame leftward run. Idle uses the original directional sheets. The world-view cat has six frames covering five states.

The 1536 × 1024 room passes the asset validator. All 32 interaction approaches belong to the spawn's connected free-floor component after subtracting blocking footprints. All eight foreground masks match the underlying decoded runtime RGB pixel for pixel at their declared origins. The 2× motion atlas rectangles and pivots agree with the canonical records. All six activity WebPs decode at scene resolution. These checks cover data and compositing; gameplay behavior and device performance require the engine integration.

Both actors were visually inspected at the door, wardrobe, desk, chair and bed. Pose proofs show the chair slats crossing the seated torso, legs hanging over the front of the bed, and the blanket hiding the feet of the sleeping actor. The chair is pulled out, so the world-view seated hands rest below the keyboard. The immersive desk view handles laptop interaction. The alternate angles preserve major furnishings and motifs. Small decoration placement, light and curtain details vary. An early bedtime view duplicated the bed in the distance; the delivered close shot removes that ambiguity. The cat activity was corrected to match the sprite's maroon bow and bell.

[Both actors in the room](../art/scenes/W01/home/bedroom/qa/occupied.jpg) · [Zila poses](../art/scenes/W01/home/bedroom/qa/poses-zila.jpg) · [Zs poses](../art/scenes/W01/home/bedroom/qa/poses-zs.jpg) · [Navigation proof](../art/scenes/W01/home/bedroom/qa/navigation.jpg) · [Technical results](../art/scenes/W01/home/bedroom/qa/validation.json)
