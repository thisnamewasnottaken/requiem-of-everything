# Enforce source isolation and set design principles for rebuilds

## Status

Accepted

## Context and problem statement

Major rebuilds should show an independent interpretation of the same constitution, yet they may need to repair compatibility with earlier versions. The design must carry a recognizable mood and sense of occasion without fixing the current interface or borrowing a franchise's identity.

## Considered options

Giving agents previous source at the start would invite imitation. Keeping it withheld after the first candidate would remove a useful reference for compatibility fixes. Freezing the shipped styles in the constitution would also tie future designs to a particular implementation; keeping no concrete design inputs would make independent reviews harder to reproduce.

## Decision outcome

Follow [A2](../../.specify/memory/constitution.md#a2--withhold-previous-source-until-the-first-candidate-accepted): withhold previous implementation source until the first candidate exists, then allow inspection only for compatibility fixes. Apply the constitution's [visual identity and motion principles](../../.specify/memory/constitution.md#visual-identity-and-motion). Keep concrete values in a versioned design input pack, separate from the principles.

## Consequences

The rebuild plan separates pre-candidate inputs from the compatibility pass. Design review checks the accepted visual character, immediate feedback, appropriate use of cinematic transitions and an equivalent for every motion treatment when reduced motion is enabled. The first [design input pack](../../docs/design-input-pack/v2/README.md) records shipped examples for review; it does not approve those values or claim conformance.

The owner clarified that the design principle should stand on its own without naming a reference work. The constitution and rebuild spec describe Requiem's original identity directly.
