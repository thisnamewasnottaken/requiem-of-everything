# Record audio sample provenance and licence evidence in the sample manifest

## Status

Proposed

## Context and problem statement

`public/samples/manifest.json` previously recorded only playback metadata (`layers`, `attack`, `release`) for the 377 bundled Hall MP3 files, while `public/tools/build-hall-samples.py` fetched upstream audio from floating `master` branches. Without per-file provenance and licence evidence, maintainers could not verify which upstream commit and licence covered each bundled file or identify unresolved rights gaps (such as `peastman/sso` `Chorus/` and the hosted `MusyngKite` fallback).

Editing `public/samples/manifest.json`, `public/tools/`, and `docs/architecture/templates/arc42.md` triggers the architecture guard, so this record documents the explicit disposition.

## Considered options

1. **Keep licence notes only in `CREDITS.md`:** Low churn, but does not link individual bundled files to pinned upstream paths or allow automated drift checks.
2. **Add a separate sidecar manifest file:** Avoids modifying `public/samples/manifest.json`, but splits playback inventory from provenance and makes it easier for the two files to drift.
3. **Add backward-compatible per-patch `provenance` blocks inside `public/samples/manifest.json`, pin upstream commits in `public/tools/build-hall-samples.py`, and add `public/tools/check-samples.mjs`:** Keeps playback keys (`layers`, `attack`, `release`) unchanged for `public/common/sound.js` and `architecture:generate`, links every bundled MP3 to its pinned upstream path and evidence URLs, records unresolved rights explicitly without guessing, and validates coverage offline.

## Decision outcome

Choose option 3. No deployment, runtime, product scope, or CALM topology boundary changes: static delivery on GitHub Pages (ADR-0006) and bundled core data (ADR-0007) remain intact, and `public/common/sound.js` continues reading `layers`, `attack`, and `release` unchanged.

Every patch in `public/samples/manifest.json` now carries a `provenance` object with pinned upstream repository, branch, commit SHA, upstream version, declared licence, `licenseStatus` (`verified`, `partial`, or `unresolved`), evidence links, explicit `unresolved` notes where rights or upstream licence records are incomplete, and a `files` map from each bundled MP3 URL to its pinned upstream path and blob URL. [`docs/sample-licences.md`](../sample-licences.md) and [`CREDITS.md`](../../CREDITS.md) summarize the verified evidence and unresolved items (including the runtime `MusyngKite` fallback).

The CALM `v2-content` node describes the Hall samples as bundled third-party audio: they are distributed with the site, not authored by the project. This description does not change the node's ownership, relationships, or deployment boundary.

The [standalone audition](../audio-sample-audition.md) records candidate provenance in [per-file attribution](../../public/samples/audition/ATTRIBUTION.txt) instead of registering the candidates as Hall patches. The Hall builder preserves the audition subtree when removing stale Hall samples. The audition reuses the existing static delivery boundary and does not change the Hall manifest, production audio engine, or CALM relationships.

## Consequences

- **Gains:** Every bundled Concert Hall MP3 file is traceable to an exact upstream commit and licence record; unresolved rights (`peastman/sso` `choir`/`oohs`, `harpsichord`/`celesta` repo-vs-instrument licence discrepancy, and `MusyngKite` runtime fallback) are explicitly surfaced rather than assumed.
- **Downsides:** `public/samples/manifest.json` grows from ~21 KiB to ~169 KiB uncompressed (downloaded once when opening Concert Hall); future sample updates must keep provenance in sync.
- **Verification:** Run `node public/tools/check-samples.mjs`, `npm run architecture:check`, and `npm run architecture:guard -- origin/main HEAD`.
