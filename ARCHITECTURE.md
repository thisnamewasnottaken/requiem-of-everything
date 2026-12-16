# Architecture — Requiem of Everything

This is a code map for maintaining the two shipped editions. Use the [generated architecture index](docs/architecture/generated/index.md) to find specs, model elements, and decisions, and [arc42](docs/architecture/generated/arc42.md) for design rationale and runtime diagrams.

## Where to start

| Area | Entry points |
| --- | --- |
| Static V2 | [Home](public/index.html), [Variations Through Time](public/river.html), [Concert Hall](public/hall.html), and [Lexicon](public/terms.html) each own their scene and page interactions. [`public/common/`](public/common/) holds shared content, styles, audio, and locale utilities. |
| V2 content and localization | [`public/common/data.js`](public/common/data.js) is the core snapshot. [`locales-src/`](locales-src/) feeds the [locale builder](tools/build-locales.mjs). See [DATA_SCHEMA.md](DATA_SCHEMA.md) for record shapes and relationships. |
| React V1 | [`legacy/v1/index.html`](legacy/v1/index.html) loads [`src/main.tsx`](src/main.tsx) and [`src/App.tsx`](src/App.tsx). [`src/hooks/useData.ts`](src/hooks/useData.ts) combines [`src/data/`](src/data/) with [`public/locales/`](public/locales/). |
| Delivery and checks | [`versions.json`](versions.json) registers the current edition and every `/legacy/vN/` route; [`vite.config.ts`](vite.config.ts) reads its build inputs from it and uses Vite's default copying for the runtime-only `public/` directory. The [Pages workflow](.github/workflows/deploy.yml) verifies and publishes the artifact, and the [Browser check workflow](.github/workflows/browser-check.yml) builds and verifies every registered version across form factors on PRs. Browser tests live in [`e2e/`](e2e/). |

## Invariants to keep in view

- V2 ships at the deployment root and React V1 at `/legacy/v1/`. Preserve project-subpath support and published links per [ADR-0015](docs/adr/0015-complete-the-owner-interview.md).
- The core journey uses bundled data and does not require an operated application server, account, or API key.
- The editions have independent data and locale inputs. A factual correction in one does not automatically reach the other.
