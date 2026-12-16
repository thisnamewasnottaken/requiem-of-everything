# Generate V2 English UI copy from one catalog

## Status

Proposed

## Context and problem statement

V2 validation reads the English UI catalog, but the browser reads a hand-maintained copy of the same text. The copies can drift. The [V2 feature spec](../specs/features/rebuild-v2.md#data-and-translations) requires the same locale experience on GitHub Pages and from local files.

## Considered options

1. Keep both copies and validate that they match. This detects drift but leaves two files to edit.
2. Fetch the source JSON at runtime. This would publish an authoring file and depend on browser fetch behavior that does not work reliably for local files.
3. Generate an English browser script alongside the translated scripts, and include needed English UI defaults separately from translated values so their lookup priority is preserved.

## Decision outcome

Choose option 3. The [English UI JSON](../../public/locales-src/en-GB/ui.json) is the authoritative catalog. Build all V2 locales as classic scripts so the browser can keep loading only the selected locale and use English defaults without another request. There is no change to the static delivery boundary in [ADR-0006](0006-require-static-delivery-on-github-pages.md), the Pages asset allowlist, or V1.

## Consequences

Regenerate and commit locale scripts after editing their sources. Keep the source JSON out of the Pages artifact and verify runtime translation and bundle parity in tests.
