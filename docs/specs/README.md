# Specifications and shipped references

Use [Spec Kit](../../.specify/README.md) for new feature specs and the [clean-room rebuild spec](../../specs/001-clean-room-rebuild/spec.md) for the next major rebuild. The [constitution](../../.specify/memory/constitution.md) and accepted [ADRs](../adr/README.md) define what must carry forward.

The [V2 feature spec](features/rebuild-v2.md) documents the current edition. It is a reference for maintaining V2, not a prescription for a successor.

## Legacy V1 maintenance

The [component specs](components/) and the V1 feature specs for [i18n](features/i18n.md), [timeline navigation](features/timeline-navigation.md), [walkthrough](features/walkthrough.md), and [Wikipedia](features/wikipedia-integration.md) describe the retained React app at `/legacy/v1/`. Use them for V1 maintenance. They do not prescribe a future rebuild's UI, timeline bounds, walkthrough, or technology. The older [V1 project specification](../history/PROJECT_SPEC.md) is archived separately.
