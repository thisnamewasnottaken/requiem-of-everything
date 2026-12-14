# Feature: <name>

- **Status:** Proposed / Reference behavior / Accepted for rebuild
- **Scope:** V2 / V1 / shared
- **Traceability:** First-principle or outcome IDs, related specs and ADRs

## Outcomes and non-goals

Who benefits, what they need to accomplish, what is deliberately out of scope.

## Observable behavior

Give entry points and deep links, preconditions, state transitions, inputs and outputs, defaults, navigation and recovery. Define data IDs, units, accepted inputs, defaults and fallback behavior. Reference supplied datasets, licensed assets and reference views by path. Explicitly separate outcome requirements from current implementation details.

## Constraints and invariants

State what must remain true across refresh, navigation, locale changes and failures. Link the accepted ADR for any mandated architecture choice. Identify optional dependencies, permissions, privacy, accessibility and performance expectations, or label them not applicable with a reason.

## Acceptance scenarios

Write Given/When/Then cases with fixture IDs and evidence (automated test or manual review). Cover happy path, edge cases and degraded operation. For UI, record desktop, tablet and phone with applicable orientations and breakpoints; cover touch, mouse, keyboard/focus, reduced motion and locale-sensitive layout as applicable. State why an omitted class or input is not applicable.

## Open decisions

Link unresolved items in [the interview queue](../architecture/open-questions.md). Do not assume an answer that changes expected outcomes or architectural boundaries.
