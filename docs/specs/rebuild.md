# Clean-room rebuild brief

**Status: reference inventory and initial derived outcomes; detailed scope and acceptance pending the owner interview.** This is the input index for a future model, not a declaration that source-independent parity has already been achieved.

1. Read [first principles and outcomes](../principles/README.md). If a decision would change a user outcome or system boundary and the answer is not recorded, raise it in [open questions](../architecture/open-questions.md) before implementation.
2. Use the inventory below to prepare a fixed input pack of approved specs, data, assets, and independent acceptance tests. Use the [current-state design](../architecture/README.md) and CALM model as descriptive references. Apply only implementation constraints explicitly accepted for the rebuild. Do not resolve gaps by copying production implementation.
3. Before coding, trace each approved outcome to a [feature spec](feature-template.md), check that its data and dependency contracts can be implemented without reading current application code, and write or select acceptance tests. Resolve contradictions with the owner; do not silently promote old behavior or planned features to requirements.
4. Report acceptance against the test matrix and list any remaining deviations or coverage gaps. Keep a versioned input pack and repeat the same evaluation for each model.

## Outcomes and invariants

The following are derived from accepted owner [principles and outcomes](../principles/README.md), not additional owner decisions. Use them to design acceptance tests after the audience, scope and representative fixtures are settled.

| Source and derived outcome | Invariant | Candidate acceptance scenario |
| --- | --- | --- |
| O1 — See change across time and geography | Geography is a first-class dimension alongside time: the experience makes places and their relationships to historical change discoverable, not merely decorative or available only in deep detail. Time remains the stable organizing dimension (P1). | Given a first-time visitor, when they use the entry experience for up to two minutes, then they can explain that classical music evolved across periods and places and point to evidence in the experience. Timing start, fixtures and comprehension measure are open (Q1). |
| P1 — Discover relationships progressively | Detailed answers remain tied to the overview's historical frame. First contact does not require a composer, work or orchestration term to be known in advance. | Given a visitor at the overview, when they select a period and explore a composer and work, then they can see how those relate to major events or other composers in the same historical context. |
| P1 — Understand an orchestra in historical context | An orchestra view makes the point or period it represents clear; time remains a stable frame when moving between orchestra and history. | Given a composer or work in a known period, when the visitor opens a relevant orchestra view, then they can identify its historical context and how it relates to what they were exploring. |
| P1 — Compare orchestration across eras and composers | A comparison exposes comparable orchestration details and distinguishes changes across time or composers. It does not require a particular UI layout. | Given two approved historical examples, when a visitor inspects the respective orchestra views, then they can identify an orchestration difference and attribute it to the relevant example and period. |
| S1 — Keep editorial scope separate from representability | The data model preserves tradition and geography as explicit fields or relationships on relevant entities. Do not hard-code dates as inclusion or storage bounds. Western classical is the current editorial corpus, not the only tradition the data model can express. | Given approved Western classical fixtures outside the existing displayed date range, they remain representable, ingestible and discoverable. A connected-tradition test fixture can use the same contract without rewriting it; this is not a requirement to publish that fixture. |

## Shipped reference inventory

| Reference capabilities | Current evidence / candidate acceptance |
| --- | --- |
| Home: open the hall and navigate via destination halos; credits, votive, sound toggle, reduced-motion and graphics fallback | [V2 behavior](features/rebuild-v2.md), [routing and fallbacks](../../e2e/routing.spec.ts), [votive tests](../../e2e/home-votives.spec.ts) |
| Variations Through Time: pan and zoom, search composers, open life cards, explore historical events and geography, restore linked state | [V2 behavior](features/rebuild-v2.md), [composer selection](../../e2e/composer-names.spec.mjs), [bottom band and life layout](../../e2e/river-bottom-band.spec.mjs), [localized titles and links](../../e2e/variations-through-time.spec.ts) |
| Concert Hall: select era and signature-piece layouts, inspect instruments and composers, play samples, follow life links | [V2 behavior](features/rebuild-v2.md), [Hall data checks](../../public/tools/check-hall.mjs), [era-data checks](../../public/tools/check-instrument-eras.mjs), [localized life links](../../e2e/variations-through-time.spec.ts) |
| Lexicon: find terms, follow lit connections, play and stop Hear-it examples | [V2 behavior](features/rebuild-v2.md), [mouse, keyboard, touch and audio checks](../../e2e/lexicon-links.spec.ts) |
| Legacy reference: timeline and walkthrough, filtering/comparison, work and composer details, terms and orchestra | [V1 project spec](../../PROJECT_SPEC.md), [component specs](components/), [Vitest suites](../../src/__tests__/); rebuild scope remains open |
| Shared reference: five locales, cross-page navigation, static hosting below a subpath, alias state preservation, credential-free core | [V2 behavior](features/rebuild-v2.md), [routing](../../e2e/routing.spec.ts), [V1 data schema](../../DATA_SCHEMA.md); verify against the UI checklist as well as suite coverage |

The V2 spec and tests do not fully specify the content payloads or all interactions. In particular, settle Q2 and extract stable fixtures or portable schemas for data currently embedded in JavaScript before treating the input pack as self-sufficient. Set follow-up acceptance cases for locale coverage, Hall audio and remote-service failures, browser compatibility, and desktop/tablet/phone input and orientation coverage once outcomes are settled.
