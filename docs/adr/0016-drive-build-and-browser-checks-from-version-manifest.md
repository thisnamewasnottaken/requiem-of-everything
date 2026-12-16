# Drive packaging, retirement, and PR browser checks from a version manifest

## Status

Proposed

## Context and problem statement

[ADR-0010](0010-retain-rebuilds-at-versioned-legacy-routes.md) requires each rebuild to take over the site root while preserving earlier editions at `/legacy/vN/`, and retiring the oldest deployed edition only through an ADR and a tagged source release. [ADR-0015](0015-complete-the-owner-interview.md) requires coverage across desktop, tablet, and phone form factors and project-subpath deployment. Previously, `vite.config.ts` hardcoded `legacy/v1/index.html`, Playwright tests hardcoded individual edition routes, GitHub Pages packaging did not validate the edition list, and no pull-request workflow built and verified all deployed versions in a real browser.

## Considered options

1. **Maintain separate edition lists across `vite.config.ts`, Pages packaging, retirement docs, and Playwright specs.** Simple for two editions, but every rebuild or retirement requires coordinated edits across build config, workflow YAML, and test files, risking unbuilt legacy routes, stale retired files, or missed form factors.
2. **Maintain a single repository-root `versions.json` manifest as the edition list for packaging, retirement, and browser checks.** One declarative manifest registers the current edition (`/`), every deployed `/legacy/vN/` route, any `retired` editions (with git tag, ADR link, and reason), and the required form-factor matrix. Packaging (`vite.config.ts` and `deploy.yml`), validation (`versions:check` / `versions:check:dist`), and Playwright browser checks all derive from `versions.json`.

## Decision outcome

Adopt option 2:

- Store the single edition list (`current`, `versions`, `retired`) and form-factor matrix in [`versions.json`](../../versions.json), validated and managed by [`.github/scripts/versions-manifest.mjs`](../../.github/scripts/versions-manifest.mjs) and its unit tests.
- Derive Vite's `build.rollupOptions.input` (`vite-entry` editions), static directory packaging (`static-dir` editions copied into `dist/<route>/` and served in dev), and dev-server directory-index routes from `versions.json` in [`vite.config.ts`](../../vite.config.ts).
- Validate `versions.json` before build (`npm run versions:check`) and verify `dist/` outputs after build (`npm run versions:check:dist`) in both [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) (Pages packaging) and [`.github/workflows/browser-check.yml`](../../.github/workflows/browser-check.yml) (PR browser check).
- Drive [`e2e/version-matrix.spec.ts`](../../e2e/version-matrix.spec.ts) from `versions.json` so every registered edition (`current` plus every `/legacy/vN/`) is verified across desktop, tablet (landscape and portrait), and phone (landscape and portrait) under the `/requiem-of-everything/` project subpath.
- Enforce [ADR-0010](0010-retain-rebuilds-at-versioned-legacy-routes.md) retirement rules in `versions-manifest.mjs` (`retireVersion` / `--retire`): only the oldest deployed legacy edition can be retired, it must record a git tag, numbered ADR path, and reason in `retired`, and `versions:check` / `versions:check:dist` reject leftover `legacy/vN/` files on disk or in `dist/`.
- Guard `versions.json`, `.github/workflows/browser-check.yml`, and `.github/scripts/versions-manifest*` in `.github/scripts/architecture-guard.mjs`.

Runtime hosting boundaries (static GitHub Pages delivery, bundled core data, and version retention) remain unchanged.

## Consequences

- Promoting a new edition (`v3`, `v4`, ...) updates `versions.json` (demoting the outgoing edition to `/legacy/vN/` as `vite-entry` or `static-dir` and registering the new `current` at `/`), and Vite packaging, Pages verification, dist checks, and cross-form-factor browser checks scale automatically.
- Retiring the oldest legacy edition follows one repeatable flow: tag the source release, record the retirement ADR, run `node .github/scripts/versions-manifest.mjs --retire <vN> --tag <tag> --adr <adr> --reason "<reason>"`, remove `legacy/<vN>/` (and its build source if no longer used), and verify with `npm run versions:check`, `npm run build`, `npm run versions:check:dist`, and `npm run test:e2e`.
- Repository administrators should add **Browser check** to branch protection or rulesets on `main` to make it a required PR status check; the workflow file alone does not modify GitHub rulesets.
- Pull-request CI runs Chromium via Playwright, adding roughly 1–2 minutes to PR checks in exchange for catching broken builds, subpath asset errors, and form-factor regressions before merge.
