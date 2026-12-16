# Keep development assets outside public

## Status

Proposed

## Context and problem statement

[ADR-0017](0017-limit-pages-published-files.md) introduced a custom Vite copier and an allowlist to publish only runtime assets. Keeping tools and source data next to runtime files made the build responsible for distinguishing them. The GitHub Pages artifact must remain static ([ADR-0006](0006-require-static-delivery-on-github-pages.md)) and continue to serve registered legacy editions ([ADR-0010](0010-retain-rebuilds-at-versioned-legacy-routes.md)).

## Considered options

- Keep the custom allowlist and update it each time the runtime adds a top-level asset.
- Use Vite's defaults with a runtime-only public directory.

## Decision outcome

Move build and validation tooling to `tools/`, V2 locale sources to `locales-src/`, and non-runtime icon explorations to `tools/icons/`. Use Vite's default copying for everything in `public/`, including the generated V2 locale bundles, V1's runtime JSON, and the `/v2/` compatibility redirects. Keep the existing manifest-driven packaging for legacy editions and the Pages workflow unchanged.

The Pages check verifies registered and retired routes, known required runtime paths and that the public tree stays free of the relocated directories. Newly added runtime assets need no copier configuration. See the [V2 spec](../specs/features/rebuild-v2.md) and the [static origin model](../architecture/generated/arc42.md#7-deployment-view).

## Consequences

- Local maintenance commands and documentation use the new locations. Browser asset URLs do not change.
- Contributors must keep all non-runtime files out of `public/`. When promoting or retiring an edition, move or remove edition-specific runtime files rather than relying on manifest-dependent public copying.
