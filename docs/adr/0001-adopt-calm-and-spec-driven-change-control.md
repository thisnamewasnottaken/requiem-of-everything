# Adopt CALM and spec-driven change control

## Status

Superseded

Superseded by [ADR-0012](0012-adopt-spec-kit-and-generated-architecture-views.md), which retains CALM and MADR and adopts Spec Kit and generated architecture views.

## Context and problem statement

The repository already uses Markdown specs and embedded V1 decisions. It now needs a machine-checkable description of two browser experiences, traceable decisions, and inputs that future models can use to rebuild against stable outcomes. Preserve the existing specs and keep product requirements separate from the current implementation. The tooling should work from versioned files, without a hosted architecture service.

## Considered options

| Option | Strength | Trade-off for this repository |
| --- | --- | --- |
| [FINOS CALM](https://calm.finos.org/) | Open, versioned JSON specification for architecture topology, relationships and optional patterns; official CLI checks schema and references. | JSON is wordier than a diagram DSL; CALM alone cannot specify interaction or prove conformance. |
| [Structurizr DSL / C4](https://docs.structurizr.com/dsl) | Concise, established context/container/component vocabulary with multiple views of a model. | Strong choice if diagrams are the main output; this project prioritizes a portable data model and later pattern validation over a view workspace. |
| [LikeC4](https://likec4.dev/) | Typed model and diagrams in an approachable DSL, with a browser explorer. | A good fit for interactive architecture navigation; the explorer and DSL add a layer not needed to review this small topology. |
| [arc42](https://arc42.org/) + [MADR](https://adr.github.io/madr/) | Strong human-readable design structure and durable choices. | Markdown alone cannot validate relationships. MADR complements a typed model rather than replacing one. |
| [GitHub Spec Kit](https://github.com/github/spec-kit) / [OpenAPI](https://www.openapis.org/) | Spec Kit scaffolds specification, planning and tasks; OpenAPI is well suited to owned HTTP contracts. | Existing Markdown specs already fit the review workflow; an additional agent workflow adds maintenance. An HTTP contract format would not model this mostly client-side product. |

## Decision outcome

Use CALM 1.2 JSON and a lockfile-pinned official CLI to validate the [current-state topology](../architecture/current-state.calm.json), thin [MADR records](README.md) for decisions, and the existing Markdown specs with a [feature template](../../.specify/templates/spec-template.md) and [rebuild brief](../../specs/001-clean-room-rebuild/spec.md). Use a PR check and human review to require a decision record for architecture-sensitive changes. Keep the [first principles](../../.specify/memory/constitution.md) distinct from descriptive designs; this decision adopts tooling, not the current stack or a commitment that V1 or V2 must be rebuilt as implemented.

## Consequences

- The model, specs and implementation must be reviewed together when boundaries change. CALM validation checks the model's shape and references, not whether code conforms to the model. The PR check checks for a decision record, not whether its reasoning is sound.
- The CLI is a development dependency only. No diagram server, new production dependency, or deployment change is needed.
- We can add CALM pattern constraints only after the owner approves the underlying architecture decisions. Coverage of product outcomes remains the job of acceptance scenarios and tests.
