# Batch register • 2026-11-28

| Identifier | Version | Status | Source or location |
|---|---|---|---|
| REF-CHAR-WORLD-001 | 1.0 | APPROVED reference, original bytes pending | art/reference/approved/reference.json |
| CHAR-ZILA-DEFAULT-TURN-001 | review-v1, attempt 02 | REVIEW | art/characters/zila/review-v1/ |
| CHAR-ZS-DEFAULT-TURN-001 | review-v1, attempt 01 | REVIEW | art/characters/zs/review-v1/ |
| CHAR-ZILA-DEFAULT-REJECT-001 | attempt 01 | REJECTED | art/reference/rejected/zila-attempt-01.png |

The three source generations use the original conversation reference. Each review directory contains the untouched generated sheet, provenance, measured crop coordinates and six neutral directions. Derived frame identifiers use character ID + version + direction. See qa/files.json for file-level fingerprints and dimensions.

## P0-B acceptance

The owner accepted CHAR-ZILA-DEFAULT-TURN-001 attempt 02 and CHAR-ZS-DEFAULT-TURN-001 attempt 01. The earlier table records P0-A review history. The baseline freeze is recorded in art/characters/baseline.json.

| Production family | Version | Entry point |
|---|---|---|
| Zila and Zs default motion | 1 | art/characters/{zila,zs}/motion-v1/motion.json and density-2x.json |
| Orange-and-white cat | 1 | art/animals/cat/cat.json |
| World 01 preliminary atlas | 1 | art/worlds/W01/layout.json |
| Bedroom background, masks and activity illustrations | 1 | art/scenes/W01/home/bedroom/scene.json |
| Integration geometry and interactions | 1 | navigation.json, interactions.json and anchors.json beside scene.json |
| P0-B + P1 file inventory | 1 | qa/production-files.json |

The inventory records source and runtime image dimensions, mode, bytes and SHA-256. Activity WebPs are on-demand runtime versions. Their full-resolution PNG sources are in activities/source. The map's labeled proof identifies the fictional destinations.
