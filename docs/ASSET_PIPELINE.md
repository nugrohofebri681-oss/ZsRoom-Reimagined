# Reproduce the proof

Python, Pillow, NumPy, SciPy and ImageMagick were available. Native image generation accepted the conversation reference and returned RGBA turnaround sheets. Reference-conditioned generation and transparent output were exercised; the native tool also advertises editing. A dedicated masked-inpainting interface was not verified. OpenCV was unavailable in the active Python runtime. No external paid API was used.

From the repository root, run these commands in order with Python 3, Pillow, NumPy and SciPy installed.

```sh
python tools/build_review.py
python tools/validate.py > qa/validation.json
```

Keep the lossless source sheet for each character. Split on the known 3 × 2 cells, retain the main connected alpha component above 8/255, trim, scale uniformly to the assigned visible height and anchor at the midpoint of the supporting shoe pixels. Store bounds as left/top inclusive and right/bottom exclusive. Runtime candidates use lossless optimized RGBA PNG. Source and runtime bytes, dimensions and hashes are recorded in qa/files.json.

Technical PASS requires all expected views, frame dimensions, height and baseline, foot-contact midpoint within 2 px, width within 2 px of proportional reduction, transparent margins and correct pair ratio. A mean RGB channel deviation above 24 from the front view requires visual palette review; this rough test is sensitive to the amount of hair or clothing visible. Use the front hair crown and hand-inspected lower chin for head count. Shoulder measurements estimate the outer clothed shoulder span. Keep reference records append-only, retain source SHA-256 digests, and use a new version directory on revision. Approval requires owner review of the actual sheets.

## P0-B and bedroom

The walking and pose source sheets were generated against each actor's accepted turnaround. Principal connected alpha components provide isolated figures. Four phases share a single scale per walking direction; body-centered pivots and shoe-contact markers are stored per frame. The pose library uses crown-to-chin measurements to register anatomy across bent, seated and horizontal poses. Runtime atlases contain rectangular frame and pivot records. Each character also has 2× samples built from the full source figures for the full-resolution scene.

All six closeups were conditioned on the bedroom. A second cat pass used the room activity and cat sprite reference together. The final reading and window views use tighter compositions for activity clarity. Scene masks preserve decoded WebP RGB under their alpha coverage. Validate using tools/validate_bedroom.py and render a seated or sleeping proof with tools/preview_bedroom.py.
