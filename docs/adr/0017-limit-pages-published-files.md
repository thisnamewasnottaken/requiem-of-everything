# Limit GitHub Pages published files to runtime site assets

## Status

Proposed

This records the previous implementation. See [ADR-0021](0021-keep-development-assets-outside-public.md) for the replacement.

## Context and problem statement

Vite's default `build.copyPublicDir: true` copies the entire `public/` directory into `dist/` during `npm run build`, and [the Pages workflow](../../.github/workflows/deploy.yml) uploads `dist/` directly to GitHub Pages. Because `public/` also contains repository-only maintenance tooling (`public/tools/`), V2 locale source trees (`public/locales-src/`), and icon exploration files (`public/icons/`), those non-runtime files are currently published to the public site alongside runtime assets.

This affects the static deployment boundary (`pages`) established in [ADR-0006](0006-require-static-delivery-on-github-pages.md) and described in the [V2 feature spec](../specs/features/rebuild-v2.md).

## Considered options

1. **Move `public/tools/` and `public/locales-src/` out of `public/`.** Avoids Vite copying them, but breaks existing repository scripts, documentation links, and workflows that expect `public/tools/` and `public/locales-src/` in place.
2. **Delete excluded directories after `vite build`.** Keeps paths intact, but relies on a denylist that can silently leak future non-runtime files added under `public/`.
3. **Disable `copyPublicDir` and copy an explicit allowlist of runtime site assets into `dist/`.** Keeps `public/tools/` and `public/locales-src/` untouched for repository workflows, ensures only runtime site assets ship to GitHub Pages, and makes unexpected additions fail verification rather than publish silently.

## Decision outcome

Choose option 3. Disable `build.copyPublicDir` in [`vite.config.ts`](../../vite.config.ts). During production builds, copy the full allowlist of runtime `public/` assets (`index.html`, `river.html`, `hall.html`, `terms.html`, `icon.svg`, `favicon.svg`, `common/`, `locales/`, `samples/`, `v2/`) when [`versions.json`](../../versions.json) registers a `public-static` edition. Without one, copy `public/locales/` only if V1 is still deployed, and copy the `/v2/` redirect files if `public/v2/` exists. Leave `public/tools/`, `public/locales-src/` and `public/icons/` in the repository for maintenance.

Before uploading the artifact, [the Pages workflow](../../.github/workflows/deploy.yml) runs `npm run pages:check` to verify that registered edition routes exist in `dist/`, retired edition directories are absent, and excluded repository-only entries are not present at the artifact root. When a `public-static` edition is registered, the check also requires the expected `public/` runtime assets, rejects unexpected top-level entries, and verifies that `public/tools/` and `public/locales-src/` remain in the repository. Without a `public-static` edition, the check requires `dist/locales/en-GB/translation.json` if V1 is deployed and `dist/v2/index.html` if `public/v2/` exists.

## Consequences

- **Gains:** Only runtime site assets are published to GitHub Pages; repository scripts and locale sources stay at their documented paths; accidental leakage of new non-runtime files under `public/` is prevented by default.
- **Downsides:** Adding a new top-level runtime asset under `public/` requires adding it to the allowlist in [`.github/scripts/pages-dist.mjs`](../../.github/scripts/pages-dist.mjs).
- **Verification:** Run `npm run build && npm run pages:check`, the unit tests in `.github/scripts/pages-dist.test.mjs`, and the existing V2/V1 checks (`public/tools/check-*.mjs`, `npm run test:run`, and Playwright routing checks).
