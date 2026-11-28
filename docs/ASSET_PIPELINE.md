# Reproduce the proof

Python, Pillow, NumPy, SciPy and ImageMagick were available. Native image generation accepted the conversation reference and returned RGBA turnaround sheets. Reference-conditioned generation and transparent output were exercised; the native tool also advertises editing. A dedicated masked-inpainting interface was not verified. OpenCV was unavailable in the active Python runtime. No external paid API was used.

From the repository root, run these commands in order with Python 3, Pillow, NumPy and SciPy installed.

```sh
python tools/build_review.py
python tools/validate.py > qa/validation.json
```

Keep the lossless source sheet for each character. Split on the known 3 × 2 cells, retain the main connected alpha component above 8/255, trim, scale uniformly to the assigned visible height and anchor at the midpoint of the supporting shoe pixels. Store bounds as left/top inclusive and right/bottom exclusive. Runtime candidates use lossless optimized RGBA PNG. Source and runtime bytes, dimensions and hashes are recorded in qa/files.json.

Technical PASS requires all expected views, frame dimensions, height and baseline, foot-contact midpoint within 2 px, width within 2 px of proportional reduction, transparent margins and correct pair ratio. A mean RGB channel deviation above 24 from the front view requires visual palette review; this rough test is sensitive to the amount of hair or clothing visible. Use the front hair crown and hand-inspected lower chin for head count. Shoulder measurements estimate the outer clothed shoulder span. Keep reference records append-only, retain source SHA-256 digests, and use a new version directory on revision. Approval requires owner review of the actual sheets.
