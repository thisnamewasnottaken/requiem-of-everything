# Provide contextual guidance without a required tour

## Status

Accepted

## Context and problem statement

Requiem supports progressive exploration. Visitors need to learn what they can do next without giving up control over what they explore or in which order.

## Considered options

A prescribed tour sequences the material but interrupts a visitor who already has a question. No guidance leaves visitors to discover interactions unaided. Contextual guidance can teach the next action while leaving the path open.

## Decision outcome

Follow [P3](../../.specify/memory/constitution.md#p3--put-exploration-before-instruction-accepted). Show guidance around what the visitor is interacting with, teach a possible next action, and let the guidance recede rather than requiring a prescribed tour.

## Consequences

Verify guidance using the [derived rebuild criteria](../../specs/001-clean-room-rebuild/spec.md#outcomes-and-invariants), including independent exploration and applicable touch and keyboard inputs. This decision does not prescribe a tooltip, overlay, or other implementation. The shipped V1 walkthrough remains a historical reference, not a rebuild requirement.
