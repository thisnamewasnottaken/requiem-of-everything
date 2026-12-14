# System design

Start at the [generated architecture index](generated/index.md) to pick a topic or open the [human-readable arc42 architecture](generated/arc42.md), including its [data architecture](generated/arc42.md#data-architecture). The [FINOS CALM model](current-state.calm.json) drives the topology, views and index. Arc42 also draws from the shipped datasets, the ADR index and its [template](templates/arc42.md). This page gives supporting build and implementation notes; see the [constitution](../../.specify/memory/constitution.md) for accepted product decisions.

## Required deployment boundary

- **H1 — Deployment:** [ADR-0006](../adr/0006-require-static-delivery-on-github-pages.md) requires a site served through GitHub Pages as static files, with application logic running in the browser and no operated application server.
- **H2 — Data and services:** [ADR-0007](../adr/0007-keep-core-bundled-and-user-services-user-owned.md) requires repository-bundled data for the full core journey. Requiem does not store user data or host inference. If added, login or saved state must use user-owned storage, and AI inference must use the visitor's own provider or key.
- **H3 — Version retention:** [ADR-0010](../adr/0010-retain-rebuilds-at-versioned-legacy-routes.md) requires each rebuild to preserve the outgoing experience at `/legacy/vN/` relative to the deployment base. Keep deployed versions live until repository or GitHub Pages limits become material; retire the oldest deployed version via ADR and preserve its source in a tagged release.

The CALM model's `metadata.accepted-constraints` records H1–H3 against the `pages` node. The rest of the topology below describes the shipped reference, not a mandated framework, build tool, or route map.

## Build, deployment and runtime boundaries

| Boundary | Current sources | Behavior and verification |
| --- | --- | --- |
| Static origin | [Vite configuration](../../vite.config.ts), [Pages workflow](../../.github/workflows/deploy.yml) | Vite copies `public/` without transformation and builds [the V1 entry](../../legacy/v1/index.html) and `src/` as bundled assets. Pages serves one `dist/` artifact. `VITE_BASE_PATH` configures the origin-relative deployment prefix, default `/`. No Pages server logic is used by the product. The Playwright suite exercises a non-root prefix. |
| Browser: V2 | [Home](../../public/index.html), [Variations Through Time](../../public/river.html), [Concert Hall](../../public/hall.html), [Lexicon](../../public/terms.html), [shared modules](../../public/common/) | Independent HTML documents, relative links and assets, shared classic JS and CSS. `public/v2/` aliases forward to the current pages, preserving query and hash. The [V2 spec](../specs/features/rebuild-v2.md) describes page URLs and interaction state. |
| Browser: V1 | [Legacy source](../../src/), [V1 architecture and historical ADRs](../history/v1-architecture.md) | React owns rendering; D3 calculates scales and positions; Zustand stores viewport, selection, filters and comparison. Data hooks expose static JSON. V1 and V2 have independent rendering and content pipelines. |
| Same-origin storage | [V2 locale runtime](../../public/common/i18n.js), [V1 i18n](../../src/i18n/index.ts) | `i18nextLng` is shared between sites. V2 also stores `roe-sound` for Home/River/Hall and a separate dismissal preference for the graphics notice. Lexicon demos do not use the shared sound setting. |
| External resources | [V2 shared CSS](../../public/common/style.css), [sound](../../public/common/sound.js), [Spotify embed](../../public/common/spotify-embed.js), [V1 Wikipedia service](../../src/services/WikipediaService.ts) | Browsers may request Google Fonts and MusyngKite patches. Spotify embeds load on demand and have search links as a fallback. V1 links out to Wikipedia but does not call its REST helper from the UI. Its AI wrapper is unused and is not a deployed backend. |

## V2 flows and invariants in the shipped reference

- **Navigation:** Home hands off to the other pages. On those pages the sigil shows Home and sibling destinations; the compact menu is keyboard dismissible. Linked states are parsed by each page. Validate IDs against own properties before selecting data, escape dynamic markup with `ROE_HTML.esc`, and keep published URL IDs independent of display text.
- **Rendering:** Home tries WebGL 2, then WebGL 1, then a CSS scene; blank frames and context failure have fallbacks. River draws the timeline in Canvas 2D; Hall and Lexicon use projected scenes rendered with Canvas 2D, with HTML controls and detail cards. `ROE_CANVAS` is the shared Firefox compatibility layer. The current portrait prompt and compact layouts are documented in the V2 spec and [UI checklist](../../CONTRIBUTING.md#ui-acceptance-checklist).
- **Data and locale flow:** `public/common/` holds V2 musical content and stable IDs. Geography matches the canonical English nationality key rather than translated labels. The locale builder turns four locale-source trees into scripts; English defaults live in the runtime and page markup. V1 consumes `src/data/` and `public/locales/` independently; see [V1 data schema](../../DATA_SCHEMA.md). Changes to facts shared by both datasets need explicit reconciliation.
- **Audio:** Pages use the shared Web Audio engine. Hall prefers repository samples indexed by [the sample manifest](../../public/samples/manifest.json); unavailable patches can use the hosted soundfont. Muting Home/River/Hall stops active and pending voices and tails; closing or changing a Lexicon card stops its demo.

## Change and review this model

Use [the ADR process](../adr/README.md) for decisions. Update the model when topology, runtime ownership, external edges or build boundaries change. Keep topic IDs and referenced CALM IDs stable if their meaning is unchanged. Run `npm run architecture:generate` after changing the model, [templates](templates/), ADR summaries or a dataset shape or count shown in arc42. Commit the regenerated files and use `npm run architecture:check` to verify the model and detect drift. Do not edit `generated/` by hand. Use the [rebuild spec](../../specs/001-clean-room-rebuild/spec.md) and feature specs for behavior and acceptance; validated diagrams do not attest to runtime conformity or product completeness.
