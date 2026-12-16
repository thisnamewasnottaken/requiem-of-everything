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
- Drive [`e2e/version-matrix.spec.ts`](../../e2e/version-matrix.spec.ts) from `versions.json` so every deployed edition's registered routes are verified across desktop, tablet (landscape and portrait), and phone (landscape and portrait) under the `/requiem-of-everything/` project subpath. Each deployed edition must register its landing route (`path: ""`).
- Support [ADR-0010](0010-retain-rebuilds-at-versioned-legacy-routes.md) retirement in `versions-manifest.mjs` (`retireVersion` / `--retire`): the command only allows retirement of the oldest deployed legacy edition and records its source tag, numbered ADR path and reason in `retired`. `--retire`, `versions:check` and `versions:check:dist` verify that recorded Git tags exist; the Browser check and Pages workflows fetch full history and tags so they can validate tags on older commits. The two check commands also require the ADR file and reject leftover `legacy/vN/` paths in the source tree; `versions:check:dist` rejects them in the build as well. Maintainers must still preserve the correct source in a tagged release and record the material limit in the ADR.
- The [path-based ADR guard](../../CONTRIBUTING.md#architecture-review) checks `versions.json` and `.github/scripts/versions-manifest.mjs`. Changes to the Browser check workflow or the manifest tests do not trigger it on their own.

Runtime hosting boundaries (static GitHub Pages delivery, bundled core data, and version retention) remain unchanged.

## Consequences

- Promoting a new edition (`v3`, `v4`, ...) updates `versions.json` (demoting the outgoing edition to `/legacy/vN/` as `vite-entry` or `static-dir` and registering the new `current` at `/`), and Vite packaging, Pages verification, dist checks, and cross-form-factor browser checks scale automatically.
- Follow the [contributor retirement procedure](../../CONTRIBUTING.md#promoting-or-retiring-an-edition) to tag the source release, record the retirement ADR, update the manifest, remove the retired files, and update explicit browser expectations for that edition before verifying the build, Pages artifact and Playwright suite.
- Repository administrators should add **Browser check** to branch protection or rulesets on `main` to make it a required PR status check; the workflow file alone does not modify GitHub rulesets.
- Pull-request CI runs Chromium via Playwright with one worker. This adds build and browser-test time to catch broken builds, subpath asset errors, and form-factor regressions before merge.
