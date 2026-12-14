# Retain rebuilds at versioned legacy routes

## Status

Accepted

## Context and problem statement

Requiem is intentionally rebuilt by successive model generations. Visitors need to compare the resulting experiences while the project stays within repository and GitHub Pages limits.

## Considered options

Replacing each experience in place makes earlier interpretations unavailable to visitors. Keeping every version live indefinitely makes comparison easy but can exceed hosting or repository limits. Versioned routes plus explicit retirement preserve live comparison while allowing the project to respond to limits.

## Decision outcome

Follow [H3](../../.specify/memory/constitution.md#h3--keep-earlier-rebuilds-available-for-comparison-accepted). Each new rebuild takes over the application root and preserves the outgoing experience at its numbered `/legacy/vN/` route relative to the deployment base. Keep versions live by default until repository or GitHub Pages limits are material. Before retiring the oldest deployed version, record the decision and its reason in an ADR and preserve that version's source in a tagged release.

## Consequences

The [rebuild handoff](../../specs/001-clean-room-rebuild/spec.md) includes publishing and verifying the outgoing version as well as the replacement. The deployed version paths are distinct from historical aliases such as `/v2/`. The retirement ADR should document the material constraint, affected version, and source tag; the threshold and handling of retired URLs are not decided here.
