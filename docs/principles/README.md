# First principles and product outcomes

**Status: owner interview in progress.** This page is the starting point for a future clean-room rebuild. Accepted product principles guide the rebuild; they do not authorize implementation constraints. The [current-state design](../architecture/README.md) and existing specs describe the shipped reference, not requirements for a successor.

## First principles

### P1 — Make classical music approachable through relationships (Accepted)

> Requiem was created to make classical music approachable by showing the complex relationships among composers, time, major events, works and orchestration. It starts at a high level and supports progressive exploration as each answer creates deeper questions. Time is the stable organizing dimension; orchestra views ground a point in time and support comparisons across eras and composers.

Recorded from the owner interview in [ADR-0002](../adr/0002-organize-progressive-exploration-around-time.md). Disconnected encyclopedic entries or orchestra views without historical context do not satisfy this principle.

## Product outcomes

### O1 — First two minutes: an evolving movement (Accepted)

> Visitors should realize classical music is an evolving historical movement shaped across time and geography, not a fixed genre from one period like '80s music'.

The two-minute target and takeaway are settled; how to measure comprehension and what device/input and audience guarantees apply are still open. See the [derived invariants and candidate acceptance scenarios](../specs/rebuild.md#outcomes-and-invariants).

## Editorial scope

### S1 — Western classical music, bounded by tradition rather than dates (Accepted)

> Requiem is primarily for Western classical music at present. Its boundary should be the type or tradition of music, not fixed start or end dates. Treat Western classical as the current editorial scope rather than a permanent technical constraint; the data model should preserve tradition and geography so connected traditions can be added later without a rewrite.

Recorded in [ADR-0003](../adr/0003-separate-editorial-scope-from-data-model.md). Extensibility does not commit the project to publishing other traditions now.

### S2 — Keep the living classical tradition at the center (Accepted)

> The core experience remains the living Western classical tradition. Film, game and similar music that descends from it belongs in a clearly labeled “influenced by classical” domain, with a deliberate visual transition and separate density or filtering rules so the larger modern corpus cannot crowd out classical music.

See [ADR-0004](../adr/0004-separate-influenced-works-and-record-evidence.md) and the [derived rebuild invariants](../specs/rebuild.md#outcomes-and-invariants). A recent work is not outside the core solely because of its date (S1).

## Evidence and reuse rights

### E1 — Cite influence and track reuse rights separately (Accepted)

> Influence claims must cite at least an open public editorial source such as Wikipedia or Grokipedia. The product constitution must also separate factual citation from reuse rights, especially for modern derivative works.

See [ADR-0004](../adr/0004-separate-influenced-works-and-record-evidence.md). The [publication policy for modern descendants](../architecture/open-questions.md) is not yet settled.

## Non-goals

Pending. Record exclusions and the reason for each; distinguish “not in this rebuild” from “must never be required.”

## From interview to specification

Record confirmed answers here; leave unresolved questions in the [interview queue](../architecture/open-questions.md). Update the affected specs and acceptance criteria before coding. Make an explicit [ADR](../adr/README.md) for an architectural commitment or a change to a settled baseline; a technology appearing in a current-state diagram does not make it mandatory. If a missing answer would change what users get or how an architecture boundary works, ask the owner before selecting a default.
