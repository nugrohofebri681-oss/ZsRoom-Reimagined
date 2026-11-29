#!/usr/bin/env bash
# Runs every regression and engine test against this checkout.
# Needs: python3, node, playwright (+ Chromium). Visual parity also needs the
# og-baseline branch checked out at $BASELINE_DIR (default ../og-baseline-wt):
#   git worktree add ../og-baseline-wt og-baseline
set -u
cd "$(dirname "$0")/.."
OUT=${OUT:-/tmp/zs-qa}; BASELINE_DIR=${BASELINE_DIR:-../og-baseline-wt}
mkdir -p "$OUT/shots"
python3 -m http.server 8765 >/dev/null 2>&1 & S1=$!
[ -d "$BASELINE_DIR" ] && (cd "$BASELINE_DIR" && python3 -m http.server 8766 >/dev/null 2>&1) & S2=$!
trap 'kill $S1 $S2 2>/dev/null' EXIT
sleep 1
run(){ echo "=== $*"; timeout 900 node "$@" 2>&1 | grep -vE '^\s+(\[|-|at )|Call log'; }
# Batch 00 regression (OG gameplay)
run qa/batch-00/01-boot-walk-collision.js "$OUT"
run qa/batch-00/02-room-interactions.js "$OUT"
run qa/batch-00/03-travel-mixue-dimsum-jogja-sabang.js "$OUT" mixue,dimsum,jogja,sabang
run qa/batch-00/04-travel-bromo-bali.js "$OUT"
run qa/batch-00/05-mobile-touch.js "$OUT"
run qa/batch-00/07-laptop-makeup.js "$OUT"
# Batch 01A engine
run qa/batch-01a/01-collision-equivalence.js
run qa/batch-01a/02-dev-world-camera-interactions-mobile.js "$OUT/shots"
[ -d "$BASELINE_DIR" ] && run qa/batch-01a/03-visual-parity-og-maps.js "$OUT/shots"
run qa/batch-01a/04-lazy-loading.js
run qa/batch-01a/05-save-migration.js
run qa/batch-01a/06-boot-payload.js | head -4
node tools/validate-map.js maps/*.json | tail -1
run qa/batch-01a/07-state-overlay.js
