# Zila’s bedroom • World 01

Start with scene.json. Load world.webp and the current actor’s runtime atlases. Keep the PNG source and files ending in -source.png outside the mobile preload. Load a single activity WebP on demand. Each activity has a fixed alternate camera and can serve either protagonist.

## Drawing and movement

1. Draw the room at its intrinsic 1536 × 1024 size. Use image-space coordinates from top left for every scene file. Scale the entire composed scene together for the viewport.
2. Place the actor’s ground pivot at navigation.spawn. For free movement use the connected walkable polygon minus blocking footprints. These polygons describe allowed **foot positions**. Do not subtract the actor's full visual width from them. The room has no scheduled NPC traffic. scene.cat_zone supplies the cat’s route and petting station.
3. Draw a frame at 2.20 scene pixels per canonical actor pixel. A Zila standing frame occupies 341 scene pixels; Zs occupies 352. Atlas rectangles are x, y, width, height. Pivots are local to each rectangle. Walking uses a torso-centered ground pivot and a separate support-foot marker. The four directions each have four 150 ms frames. Coordinate movement speed with animation playback during engine tuning.
4. Resolve a selected interaction from interactions.json. Walk to approach, face the object, then use the named pose and snap its local pivot to the anchor if present. Interactions with idle use the appropriate frozen standing direction. For reading on the bed, the bed-seat anchor position can support a selected seated reading pose; retain its own frame pivot. The desk hub uses the rear-facing chair pose. The closer desk illustration takes over for laptop use. The portable laptop pose includes its own device.
5. For a pillow anchor, mirror horizontally, transform the pivot, then rotate 30° counterclockwise about that pivot. Draw each conditional mask at its intrinsic origin in the order specified. The registered RGB comes from the decoded world.webp. The chair-back layer includes separate slats and transparent gaps. Enable trunk, fern and jamb layers only while the actor passes behind the corresponding object.
6. The door requests W01.home.hall. That destination is reserved for the home expansion. Keep the actor in the bedroom until it is installed. Hotspot states and desk options are identifiers for Claude to implement. The current artwork provides a daytime background; a state identifier does not imply an alternate lamp, curtain or drawer image.

## Proof and verification

From the repository root run:

```sh
python tools/validate.py
python tools/validate_bedroom.py
python tools/preview_bedroom.py zila desk-seat /tmp/desk.png
python tools/preview_bedroom.py zs pillow /tmp/sleep.png
```

The QA folder includes furniture scale studies for both actors, their seated and sleeping proofs, a numbered navigation overlay and the six activity previews. The list order in interactions.json matches the overlay numbering.

For the full-resolution room, prefer density-2x.json in each motion-v1 library. Its standing, walking and pose atlases sample the original source silhouettes at twice canonical density. Multiply the HD rectangles' local pivots and pixel size by 2.20 / 2 = 1.10 when drawing. The 1× atlases remain available for reduced viewports. A faint, soft contact ellipse under standing feet helps ground a composited sprite.
