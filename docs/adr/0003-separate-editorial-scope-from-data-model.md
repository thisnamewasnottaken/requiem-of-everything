# Separate editorial scope from the data model

## Status

Accepted

## Context and problem statement

The project needs a clear editorial boundary while leaving room to represent musical relationships across time, place and connected traditions.

## Considered options

A date window is simple to communicate, but confuses today's corpus with what belongs to the musical tradition. A Western-only schema likewise confuses the initial editorial scope with what future records can represent.

## Decision outcome

Follow the owner's [S1 scope decision](../../.specify/memory/constitution.md#s1--western-classical-music-bounded-by-tradition-rather-than-dates-accepted). Focus editorial coverage on Western classical music without fixed start or end dates. Preserve tradition and geography in the data model so adding connected traditions does not require a rewrite.

## Consequences

Existing date ranges and datasets are historical reference, not permitted-value bounds. Future acceptance should verify representability outside the current corpus and date range. Entity schema, taxonomies, storage and inclusion criteria for future additions remain open.
