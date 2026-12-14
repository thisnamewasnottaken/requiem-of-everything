# Agent instructions

## Reading order

1. Read the [constitution](.specify/memory/constitution.md) for accepted outcomes and constraints.
2. Open the [generated architecture index](docs/architecture/generated/index.md). Pick the affected topic; follow its stable CALM IDs and consult the [arc42 architecture](docs/architecture/generated/arc42.md) or its [data architecture](docs/architecture/generated/arc42.md#data-architecture) as needed.
3. Read the relevant spec. For a clean-room rebuild, start with the [rebuild spec](specs/001-clean-room-rebuild/spec.md). For a feature, use the [Spec Kit workflow](.specify/README.md); use the [edition-specific specs](docs/specs/README.md) for shipped behavior, not as rebuild mandates.
4. Read the linked [decision records](docs/adr/README.md) and check their status. [ADR-0015](docs/adr/0015-complete-the-owner-interview.md) closes the owner interview. Ask the owner about newly discovered uncertainties; the current implementation is not a rebuild mandate.
5. Update the spec before editing implementation. For maintenance, follow the [contributor workflow](CONTRIBUTING.md#workflow), then use the [code map](ARCHITECTURE.md) and [implementation notes](docs/architecture/implementation-notes.md) to locate the code. For a major rebuild, follow the [source-access rules](specs/001-clean-room-rebuild/plan.md#source-access) instead: previous source is withheld until a first candidate exists and may then be inspected only for compatibility fixes.

Record architecture-sensitive changes in a [numbered ADR](docs/adr/README.md), and keep the model, design and acceptance scenarios aligned. Do not infer an accepted implementation decision from a proposed ADR.

For V2 design maintenance, consult the [shipped design input pack](docs/design-input-pack/v2/README.md). For a rebuild, follow its source-isolation guidance rather than following source links or treating the current design as mandatory.

Always consider desktop, tablet, and phone layouts and both touch and keyboard input when planning, implementing, and reviewing changes.

For every UI change, verify the affected experience at desktop, tablet, and phone widths using the affected UI's existing breakpoints. Check touch targets and applicable gestures, and make sure essential actions don't require hover. Check logical keyboard focus order, visible focus, and affected keyboard shortcuts. Record what you verified in the PR and include relevant tests or screenshots.

See the [contributor acceptance checklist](CONTRIBUTING.md#ui-acceptance-checklist).
