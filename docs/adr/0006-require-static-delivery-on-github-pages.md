# Require static delivery on GitHub Pages

## Status

Accepted

## Context and problem statement

The owner has no application infrastructure to operate. The rebuild needs a deployment and runtime boundary that reflects that constraint.

## Considered options

A server-backed application would require operating application infrastructure. Another static host could avoid operating a server, but would not meet the owner's GitHub Pages requirement.

## Decision outcome

Follow [H1](../principles/README.md#architecture-constraints): publish the application through GitHub Pages as static files, with application runtime logic in the browser. Do not require an operated application server or server-side runtime. Build-time generation does not change this runtime boundary.

## Consequences

Verify the rebuild's deployable artifact and browser runtime against the [system design](../architecture/README.md#required-deployment-boundary) and [acceptance criteria](../specs/rebuild.md#outcomes-and-invariants). The framework, build tooling and deployment prefix are not decided here. Whether accounts, AI and external data must be optional for the full educational journey remains [open](../architecture/open-questions.md).
