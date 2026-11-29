# Batch 00 baseline smoke tests

These Playwright scripts verified the duplicated OG game (results are in `OG_BASELINE_AUDIT.md §14`). They only read the game and never modify it.

```bash
# from the repository root
python3 -m http.server 8765 &
mkdir -p /tmp/zs-qa/shots
node qa/batch-00/01-boot-walk-collision.js /tmp/zs-qa
node qa/batch-00/02-room-interactions.js /tmp/zs-qa
node qa/batch-00/03-travel-mixue-dimsum-jogja-sabang.js /tmp/zs-qa mixue,dimsum,jogja,sabang
node qa/batch-00/04-travel-bromo-bali.js /tmp/zs-qa
node qa/batch-00/05-mobile-touch.js /tmp/zs-qa
node qa/batch-00/06-load-payload.js
node qa/batch-00/07-laptop-makeup.js /tmp/zs-qa
```

Requires `playwright` with Chromium. The first argument is the output folder; screenshots are written to `<dir>/shots/`. Each script prints state transitions and ends with `errors [] fails []` when clean. The story maps (Jogja, Sabang) take about 80 s per round trip because the harness waits through the travel animation.

`screenshots/` holds the reference captures from the 2026-11-29 run.
