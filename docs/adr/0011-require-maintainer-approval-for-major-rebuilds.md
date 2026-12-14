# Require maintainer approval for major rebuilds

## Status

Accepted

## Context and problem statement

A major rebuild can fundamentally reinterpret the interface while preserving the product outcomes. Automated checks can provide evidence about those outcomes but cannot determine on their own whether the new interpretation delivers them.

## Considered options

Test-only acceptance would make a passing suite the final authority even when its coverage cannot evaluate the new interface. Requiring a full comparison for every change would impose the same review burden on minor fixes and additions.

## Decision outcome

Follow [A1](../../.specify/memory/constitution.md#a1--require-comparison-and-maintainer-approval-for-major-rebuilds-accepted). Require a before-and-after artifact and maintainer approval for every major rebuild. Automated tests inform the approval decision but do not substitute for it. Minor fixes and additions use focused tests and review without the full comparison artifact.

## Consequences

Maintainers assess whether the new experience preserves the accepted outcomes, not whether it reproduces the previous interface. Use the [rebuild brief](../../specs/001-clean-room-rebuild/spec.md#rebuild-acceptance) to submit the comparison and test evidence; the exact artifact format and evaluation protocol remain open.

**Later clarification:** [ADR-0015](0015-complete-the-owner-interview.md) settles the evidence format and evaluation baseline. Use the [rebuild acceptance procedure](../../specs/001-clean-room-rebuild/spec.md#rebuild-acceptance); the requirement for explicit maintainer approval is unchanged.
