---
architecture: ../current-state.calm.json
---
<!-- Generated from CALM by Docify. Do not edit. Run npm run architecture:generate. -->
# Architecture index

Start with the [constitution](../../../.specify/memory/constitution.md). Pick the relevant topic, then read its spec and decision before inspecting code.

- [Human-readable architecture (arc42)](arc42.md) · [Data architecture](arc42.md#data-architecture) · [Runtime flows](arc42.md#6-runtime-view)
- [CALM model](../current-state.calm.json)
- [V2 design input pack](../../design-input-pack/v2/README.md) (shipped reference, not a rebuild mandate)
- [Decision index](../../adr/README.md)
- [Owner interview outcome (ADR-0015)](../../adr/0015-complete-the-owner-interview.md)

| Topic | CALM IDs | Read next |
| --- | --- | --- |
| `delivery` — Deployment and runtime boundaries: One static artifact serves the current site, compatibility pages and the original edition. | `pages`, `v2`, `v1`, `aliases` | [Spec](../../../specs/001-clean-room-rebuild/spec.md) · [ADR](../../../docs/adr/0006-require-static-delivery-on-github-pages.md) |
| `exploration` — Visitor exploration: Home leads into the timeline, orchestra and lexicon without a prescribed tour. | `visitor`, `v2`, `visitor-journey` | [Spec](../../../docs/specs/features/rebuild-v2.md) · [ADR](../../../docs/adr/0009-provide-contextual-guidance-without-a-required-tour.md) |
| `data` — Content and browser data: Bundled content supports the core; optional resources and browser preferences are separate. | `v2-content`, `v1-content`, `browser-storage`, `load-bundled-data` | [Spec](../../../docs/specs/features/rebuild-v2.md#data-and-translations) · [ADR](../../../docs/adr/0007-keep-core-bundled-and-user-services-user-owned.md) |
| `versions` — Legacy versions and compatibility links: The original edition is a separate app; /v2/ links redirect rather than serving a legacy app. | `v1`, `aliases`, `legacy-version-routing`, `v2-alias-routing` | [Spec](../../../specs/001-clean-room-rebuild/spec.md#requirements) · [ADR](../../../docs/adr/0010-retain-rebuilds-at-versioned-legacy-routes.md) |

The model describes the shipped reference. Only explicitly accepted constraints are normative.
