# Requiem of Everything Constitution

**Status: owner interview in progress.** This page is the starting point for a future clean-room rebuild. Follow the accepted product outcomes and explicit architecture constraints. Do not infer other constraints from the [system design](../../docs/architecture/README.md) or its description of the shipped reference.

## First principles

### P1 — Make classical music approachable through relationships (Accepted)

> Requiem was created to make classical music approachable by showing the complex relationships among composers, time, major events, works and orchestration. It starts at a high level and supports progressive exploration as each answer creates deeper questions. Time is the stable organizing dimension; orchestra views ground a point in time and support comparisons across eras and composers.

Recorded from the owner interview in [ADR-0002](../../docs/adr/0002-organize-progressive-exploration-around-time.md). Disconnected encyclopedic entries or orchestra views without historical context do not satisfy this principle.

### P2 — Stage discoveries that reveal the evidence (Accepted)

> Requiem began from a discussion of Verdi's Requiem, especially Dies Irae, and how Verdi treated it differently from other requiems. The product should stage classical music as surprising, interactive discovery with that sense of showmanship, rather than a textbook procession through famous composers. Spectacle must reveal relationships and evidence, never obscure them.

The owner clarified the problem behind that discussion:

> Yes, it started with Verdi's Dies Irae as a discussion point. The bigger story is that there were no real good resources to show visually what was going on at the same time, and how it was different from other requiems or works at the same time or even THAT it was different from Verdi's other works and really an odd choice to tackle a requiem based on his previous works. The additional challenge was making this accessible to people unfamiliar with classical music and rich enough for people who have deep knowledge at the same time.

Make the historical context and musical contrasts visible. Let newcomers understand why a choice stands out without prior knowledge, while knowledgeable listeners can follow the same comparison into its details and evidence. See [ADR-0008](../../docs/adr/0008-use-showmanship-to-reveal-relationships.md) and the [derived acceptance criteria](../../specs/001-clean-room-rebuild/spec.md#outcomes-and-invariants). The Verdi example does not mandate a particular opening, visual effect or audio asset.

### P3 — Put exploration before instruction (Accepted)

> Requiem is exploration-first. Guidance should appear contextually around what the visitor is touching, teach the next possible action, and recede rather than force a prescribed tour.

Recorded in [ADR-0009](../../docs/adr/0009-provide-contextual-guidance-without-a-required-tour.md). See the [derived acceptance criteria](../../specs/001-clean-room-rebuild/spec.md#outcomes-and-invariants).

## Visual identity and motion

### D1 — Make the visual identity tactile, atmospheric and grounded (Accepted)

Use layered natural textures, a warm earth-led palette and restrained cool accents for depth. Convey historical weight and cinematic scale with an original identity that does not borrow another franchise's imagery, typography or branding.

### D2 — Give motion weight and occasion (Accepted)

Give controls immediate feedback. Use slower cinematic transitions only for major shifts in time, place or musical context. Provide a reduced-motion equivalent for every motion treatment.

Record concrete colors, typography and motion values in a [versioned design input pack](../../docs/design-input-pack/v1/README.md), not in this constitution. See [ADR-0013](../../docs/adr/0013-enforce-source-isolation-and-set-design-principles.md).

## Product outcomes

### O1 — First two minutes: an evolving movement (Accepted)

> Visitors should realize classical music is an evolving historical movement shaped across time and geography, not a fixed genre from one period like '80s music'.

The two-minute target and takeaway are settled; how to measure comprehension and what device/input and audience guarantees apply are still open. See the [derived invariants and candidate acceptance scenarios](../../specs/001-clean-room-rebuild/spec.md#outcomes-and-invariants).

## Editorial scope

### S1 — Western classical music, bounded by tradition rather than dates (Accepted)

> Requiem is primarily for Western classical music at present. Its boundary should be the type or tradition of music, not fixed start or end dates. Treat Western classical as the current editorial scope rather than a permanent technical constraint; the data model should preserve tradition and geography so connected traditions can be added later without a rewrite.

Recorded in [ADR-0003](../../docs/adr/0003-separate-editorial-scope-from-data-model.md). Extensibility does not commit the project to publishing other traditions now.

### S2 — Keep the living classical tradition at the center (Accepted)

> The core experience remains the living Western classical tradition. Film, game and similar music that descends from it belongs in a clearly labeled “influenced by classical” domain, with a deliberate visual transition and separate density or filtering rules so the larger modern corpus cannot crowd out classical music.

See [ADR-0004](../../docs/adr/0004-separate-influenced-works-and-record-evidence.md) and the [derived rebuild invariants](../../specs/001-clean-room-rebuild/spec.md#outcomes-and-invariants). A recent work is not outside the core solely because of its date (S1).

## Evidence and reuse rights

### E1 — Cite influence and track reuse rights separately (Accepted)

> Influence claims must cite at least an open public editorial source such as Wikipedia or Grokipedia. The product constitution must also separate factual citation from reuse rights, especially for modern derivative works.

See [ADR-0004](../../docs/adr/0004-separate-influenced-works-and-record-evidence.md).

### E2 — Gate modern descendant media on reuse rights (Accepted)

> Modern descendants may show factual metadata, relationships and source links. Audio, score excerpts, lyrics and artwork require public-domain status or explicit licensing. Tooling must block violations visibly, explain why content is omitted, and name the evidence or licence needed to unblock it so agents and users do not mistake the guardrail for a development failure.

See [ADR-0005](../../docs/adr/0005-gate-modern-descendant-media-on-reuse-rights.md). The gate is an accepted rebuild requirement, not a claim that the shipped site already enforces it.

## Architecture constraints

### H1 — Ship a static site on GitHub Pages (Accepted)

> Requiem must be hosted through GitHub Pages because the owner has no application infrastructure. Treat static client-side delivery with no operated server as a core constraint.

See [ADR-0006](../../docs/adr/0006-require-static-delivery-on-github-pages.md) and the [system design](../../docs/architecture/README.md#required-deployment-boundary). This does not mandate the current framework, data pipeline or route layout.

### H2 — Bundle the core; don't host user data or inference (Accepted)

> Requiem stores no user data and provides no hosted inference. The core journey uses repository-bundled data. Future login or saved-state features must store data in user-owned systems such as their Google account, never Requiem hosting. Future AI features may provide tooling, but inference must use a user-supplied provider or key.

See [ADR-0007](../../docs/adr/0007-keep-core-bundled-and-user-services-user-owned.md). This sets a boundary for potential enhancements; it does not require adding accounts, saved state or AI.

### H3 — Keep earlier rebuilds available for comparison (Accepted)

> Each rebuild should preserve the previous experience at `/legacy/vN/` so visitors can compare how different model generations interpreted the same constitution. Default retirement rule: keep versions live until repository or GitHub Pages limits become material, then retire the oldest deployed version through an ADR while preserving its source in a tagged release.

See [ADR-0010](../../docs/adr/0010-retain-rebuilds-at-versioned-legacy-routes.md) and the [rebuild handoff steps](../../specs/001-clean-room-rebuild/spec.md).

## Rebuild acceptance

### A1 — Require comparison and maintainer approval for major rebuilds (Accepted)

> A major rebuild requires a before-and-after artifact and maintainer approval. Automated tests support the decision but cannot approve a major rebuild alone because the interface may be fundamentally reinterpreted while preserving outcomes. Minor fixes and additions use focused tests and review without the full comparison artifact.

See [ADR-0011](../../docs/adr/0011-require-maintainer-approval-for-major-rebuilds.md) and the [rebuild acceptance procedure](../../specs/001-clean-room-rebuild/spec.md#rebuild-acceptance).

### A2 — Withhold previous source until the first candidate (Accepted)

During a major rebuild, withhold the previous implementation source until the first candidate exists. After that, agents may inspect it only for compatibility fixes.

See [ADR-0013](../../docs/adr/0013-enforce-source-isolation-and-set-design-principles.md) and the [rebuild plan](../../specs/001-clean-room-rebuild/plan.md#source-access).

## Non-goals

Pending. Record exclusions and the reason for each; distinguish “not in this rebuild” from “must never be required.”

## From interview to specification

Record confirmed answers here; leave unresolved questions in the [interview queue](../../docs/architecture/open-questions.md). Update the affected specs and acceptance criteria before coding. Make an explicit [ADR](../../docs/adr/README.md) for an architectural commitment or a change to a settled baseline; a technology appearing in a current-state diagram does not make it mandatory. If a missing answer would change what users get or how an architecture boundary works, ask the owner before selecting a default.


**Version**: 1.2.1
