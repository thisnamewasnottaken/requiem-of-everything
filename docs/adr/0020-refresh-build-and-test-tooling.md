# Refresh build and test tooling

## Status

Proposed

## Context and problem statement

Dependabot proposed updates for Playwright, Testing Library, two transitive dependencies, the CALM CLI, and the GitHub Actions that run repository checks and deploy Pages. The lockfile and workflows are guarded because they determine how contributors verify and publish the site. Before this refresh, the architecture, browser and Pages workflows used Node.js 20. CALM CLI 1.75.0 no longer supports Node.js 20 and requires at least Node.js 22.18.0 on the 22.x line.

## Considered options

Keep Node.js 20 and defer the CALM CLI update, retaining its old `glob` dependency, or update the CI runtime within the supported Node.js 22 line and apply all six dependency updates.

## Decision outcome

Refresh the build and test dependencies and GitHub Actions, and use Node.js 22 for the architecture, browser and Pages workflows so they share a runtime supported by the updated CALM CLI. The application still runs in the browser; the update does not change the static GitHub Pages delivery boundary in [ADR-0006](0006-require-static-delivery-on-github-pages.md), the edition routes or the form-factor matrix in [ADR-0016](0016-drive-build-and-browser-checks-from-version-manifest.md).

## Consequences

CI uses Node.js 22. Before installing dependencies or generating architecture documentation, use Node.js 24 LTS (recommended) or Node.js 22.18.0 or later on the 22.x line, as documented in [Getting started](../../CONTRIBUTING.md#getting-started). The architecture and browser checks verify generation, packaging and routing; the Pages workflow verifies publishing after merge.
