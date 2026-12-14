# Require static delivery on GitHub Pages

## Status

Accepted

## Context and problem statement

The owner has no application infrastructure to operate. The rebuild needs a deployment and runtime boundary that reflects that constraint.

## Considered options

A server-backed application would require operating application infrastructure. Another static host could avoid operating a server, but would not meet the owner's GitHub Pages requirement.

## Decision outcome

Follow [H1](../../.specify/memory/constitution.md#architecture-constraints): publish the application through GitHub Pages as static files, with application runtime logic in the browser. Do not require an operated application server or server-side runtime. Build-time generation does not change this runtime boundary.

## Consequences

Verify the rebuild's deployable artifact and browser runtime against the [system design](../architecture/README.md#required-deployment-boundary) and [acceptance criteria](../../specs/001-clean-room-rebuild/spec.md#outcomes-and-invariants). The framework, build tooling and deployment prefix are not decided here. [ADR-0007](0007-keep-core-bundled-and-user-services-user-owned.md) sets the additional data and service boundaries.
