# Agent instructions

Read the [contributor workflow](CONTRIBUTING.md#workflow) and update the relevant spec before code. For a clean-room rebuild start with the [first principles](docs/principles/README.md) and [rebuild brief](docs/specs/rebuild.md). Follow explicitly accepted constraints and ask the owner about unresolved outcomes or system boundaries; do not treat the current implementation as a mandate.

Record architecture-sensitive changes in a [numbered ADR](docs/adr/README.md), and keep the model, design and acceptance scenarios aligned. Do not infer an accepted implementation decision from a proposed ADR.

Always consider desktop, tablet, and phone layouts and both touch and keyboard input when planning, implementing, and reviewing changes.

For every UI change, verify the affected experience at desktop, tablet, and phone widths using the affected UI's existing breakpoints. Check touch targets and applicable gestures, and make sure essential actions don't require hover. Check logical keyboard focus order, visible focus, and affected keyboard shortcuts. Record what you verified in the PR and include relevant tests or screenshots.

See the [contributor acceptance checklist](CONTRIBUTING.md#ui-acceptance-checklist).
