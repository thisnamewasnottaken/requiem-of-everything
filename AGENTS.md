# Agent instructions

## Reading order

1. Read the [constitution](.specify/memory/constitution.md) for accepted outcomes and constraints.
2. Open the [generated architecture index](docs/architecture/generated/index.md). Pick the affected topic; follow its stable CALM IDs and open the [C4 views](docs/architecture/generated/arc42.md) only when needed.
3. Read the relevant spec. For a clean-room rebuild, start with the [rebuild spec](specs/001-clean-room-rebuild/spec.md). For a feature, use the [Spec Kit workflow](.specify/README.md); existing product specs remain the reference for shipped behavior.
4. Read the linked [decision records](docs/adr/README.md) and check their status. Ask the owner about unresolved outcomes or boundaries; the current implementation is not a rebuild mandate.
5. Update the spec before opening or editing the affected implementation. Follow the [contributor workflow](CONTRIBUTING.md#workflow) and consult the [implementation notes](docs/architecture/implementation-notes.md) for the current code.

Record architecture-sensitive changes in a [numbered ADR](docs/adr/README.md), and keep the model, design and acceptance scenarios aligned. Do not infer an accepted implementation decision from a proposed ADR.

Always consider desktop, tablet, and phone layouts and both touch and keyboard input when planning, implementing, and reviewing changes.

For every UI change, verify the affected experience at desktop, tablet, and phone widths using the affected UI's existing breakpoints. Check touch targets and applicable gestures, and make sure essential actions don't require hover. Check logical keyboard focus order, visible focus, and affected keyboard shortcuts. Record what you verified in the PR and include relevant tests or screenshots.

See the [contributor acceptance checklist](CONTRIBUTING.md#ui-acceptance-checklist).
