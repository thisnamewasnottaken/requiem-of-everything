# Separate influenced works and record evidence

## Status

Accepted

## Context and problem statement

[ADR-0003](0003-separate-editorial-scope-from-data-model.md) keeps the data model extensible beyond the core corpus. Modern descendants can illuminate the classical tradition's influence, but their volume can obscure that tradition. A factual claim about influence also answers a different question than permission to reproduce audio, a score, lyrics or artwork.

## Considered options

A combined catalog would make links direct but could let the larger corpus dominate discovery. Excluding descendants entirely would protect the core but hide those links. A separate, visibly marked domain preserves the links without treating both corpora as one.

## Decision outcome

Keep the living Western classical tradition at the center and put film, game and similar works that descend from it in a clearly labeled “influenced by classical” domain, with a deliberate visual transition and separate density or filtering rules ([S2](../../.specify/memory/constitution.md#editorial-scope)). Cite at least one open public editorial source per influence claim and record rights separately from factual citations ([E1](../../.specify/memory/constitution.md#evidence-and-reuse-rights)).

## Consequences

The rebuild's data contract must distinguish the domains, store a source URL for each influence claim, and represent reuse rights independently. Review the [acceptance invariants](../../specs/001-clean-room-rebuild/spec.md#outcomes-and-invariants) with both corpora present. This decision does not specify implementation or UI design. The later [ADR-0005](0005-gate-modern-descendant-media-on-reuse-rights.md) establishes the publication policy for modern descendant media.
