# Expand the bundled Requiem and Irish corpus

## Status

Proposed

## Context and problem statement

[#103](https://github.com/thisnamewasnottaken/requiem-of-everything/issues/103) expands the core classical corpus in V1 and V2. The V2 data and life-arc modules are guarded even when the content changes do not change an architectural boundary.

## Decision outcome

Extend the existing edition-specific bundled catalogs and locale overlays using matching IDs. Use the existing V2 life-arc and geographic-lane model for the new composers. Keep citations in the existing editorial links and fact-check log; do not ship third-party audio, scores or portraits for these additions. A bibliographic work need not have a Spotify mapping to be displayed.

## Consequences

This is a guarded content change, not a change to the data schema, CALM boundaries, data ownership, runtime dependencies or GitHub Pages deployment. Both editions remain static and the addition is usable offline once the site is loaded. Edits still require updating the two catalogs and their locale sources separately; the generated architecture inventory records the resulting counts.
